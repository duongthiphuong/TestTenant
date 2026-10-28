/**
 * Giữ ảnh 12 trước đó (layout + blur speakers/tóm tắt).
 * Chỉ thay vùng panel «Trợ lý ảo» bằng bản chat RÕ (không chụp lại cả màn).
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = __dirname;
const DIR = path.join(BASE, '_shots', 'blur');
const PREV = path.join(DIR, '12-assistant.prev.png'); // từ image13 trong doc trước
const CLEAR = path.join(DIR, '12-assistant.recapture.png'); // bản chat rõ vừa chụp
const OUT = path.join(DIR, '12-assistant.png');

async function main() {
  if (!fs.existsSync(PREV)) throw new Error('missing prev: ' + PREV);
  if (!fs.existsSync(CLEAR)) throw new Error('missing clear: ' + CLEAR);

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  // Dò vùng «TRỢ LÝ ẢO» trên ảnh clear bằng OCR-ish màu / text qua canvas + heuristic từ layout đã biết
  // Panel phải ~ left 1564, w 340; chat nằm nửa dưới vùng phải.
  const result = await page.evaluate(
    async ({ prevB64, clearB64 }) => {
      function load(b64) {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = 'data:image/png;base64,' + b64;
        });
      }
      const prev = await load(prevB64);
      const clear = await load(clearB64);
      const w = prev.width;
      const h = prev.height;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(prev, 0, 0);

      // Vùng panel phải (theo DOM probe trước): left ~1564/1920, top chat dưới speakers
      // Scale theo kích thước ảnh thực
      const sx = w / 1920;
      const sy = h / 1080;
      // Speakers kết thúc ~733; footer input ~1000; chat body
      const left = Math.round(1560 * sx);
      const top = Math.round(730 * sy);
      const width = Math.round(360 * sx);
      const height = Math.round(310 * sy);

      // copy từ clear → prev đúng vùng
      ctx.drawImage(clear, left, top, width, height, left, top, width, height);

      // nếu clear có header «TRỢ LÝ ẢO» cao hơn một chút — lấy thêm dải title
      const titleTop = Math.round(700 * sy);
      const titleH = Math.round(40 * sy);
      ctx.drawImage(clear, left, titleTop, width, titleH, left, titleTop, width, titleH);

      return {
        dataUrl: c.toDataURL('image/png'),
        box: { left, top, width, height, w, h },
      };
    },
    {
      prevB64: fs.readFileSync(PREV).toString('base64'),
      clearB64: fs.readFileSync(CLEAR).toString('base64'),
    }
  );

  const b64 = result.dataUrl.replace(/^data:image\/png;base64,/, '');
  fs.writeFileSync(OUT, Buffer.from(b64, 'base64'));
  console.log('Wrote', OUT, 'bytes', fs.statSync(OUT).size, result.box);
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
