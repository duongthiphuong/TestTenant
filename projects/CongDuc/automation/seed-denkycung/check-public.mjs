import { chromium } from 'playwright';

const BASE = 'https://congduclangson.ddns.net/denkycung';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });

for (const u of ['/', '/bang-vang', '/cong-khai-thu-chi', '/tin-tuc', '/tin-tuc/le-hoi']) {
  await page.goto(BASE + u, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(500);
  const info = await page.evaluate(() => {
    const main = document.querySelector('main') || document.body;
    const text = main.innerText.replace(/\s+/g, ' ').trim();
    return {
      title: document.title,
      len: text.length,
      hasMinh: text.includes('Nguyễn Văn Minh'),
      hasXuLang: text.includes('Xứ Lạng'),
      hasLeHoi: text.includes('Tả Phủ'),
      hasHauCung: text.includes('Hậu Cung'),
      sample: text.slice(0, 500),
    };
  });
  console.log(`\n=== PUBLIC ${u} ===`);
  console.log(JSON.stringify(info, null, 2));
}

await browser.close();
