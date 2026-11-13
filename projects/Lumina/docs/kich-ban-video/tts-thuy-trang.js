'use strict';
/**
 * TTS từng đoạn bằng Thùy Trang (nữ · miền Bắc) trên EverAI.
 * Usage: node tts-thuy-trang.js segments-cong-cu.json
 * Env: EVERAI_EMAIL / EVERAI_PASSWORD
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const { ffprobeDuration } = require('./record-helpers');

const OUT = path.join(__dirname, 'output');
const SEG_FILE = process.argv[2];
if (!SEG_FILE) {
  console.error('Usage: node tts-thuy-trang.js <segments-xxx.json>');
  process.exit(1);
}
const SEGMENTS = JSON.parse(fs.readFileSync(path.resolve(__dirname, SEG_FILE), 'utf8'));
const EMAIL = process.env.EVERAI_EMAIL;
const PASSWORD = process.env.EVERAI_PASSWORD;
if (!EMAIL || !PASSWORD) {
  console.error('Thiếu EVERAI_EMAIL / EVERAI_PASSWORD');
  process.exit(1);
}
const PREFIX = path.basename(SEG_FILE, '.json').replace(/^segments-/, '');
fs.mkdirSync(OUT, { recursive: true });

function isGoodMp3(buf) {
  if (!buf || buf.length < 1000) return false;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true;
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  return false;
}

async function selectThuyTrang(page) {
  for (let i = 1; i <= 6; i++) {
    // Click đúng .speaker-name Thùy Trang → parent .speaker-element (đã probe OK)
    await page.evaluate(() => {
      const name = [...document.querySelectorAll('.speaker-name')].find((e) =>
        /^Thùy Trang$/i.test((e.textContent || '').trim())
      );
      if (!name) return false;
      const card = name.closest('.speaker-element') || name.parentElement || name;
      card.click();
      return true;
    });
    await page.waitForTimeout(1200);
    const state = await page.evaluate(() => {
      const top = document.body.innerText.slice(0, 280);
      // Profile chọn hiện ngay sau Free / username: "Thùy Trang\nNói chuyện"
      const m = top.match(/(?:Free\n)([\s\S]{0,120})/);
      const block = m ? m[1] : top;
      return {
        block: block.slice(0, 120).replace(/\n/g, ' | '),
        isThuy: /^Thùy Trang\b/m.test(block) || /Thùy Trang\nNói chuyện/i.test(top),
        stillLeDuc: /^Lê Đức\b/m.test(block) || /Lê Đức\nKể chuyện/i.test(top),
      };
    });
    console.log('select Thùy Trang attempt', i, state);
    await page.screenshot({ path: path.join(OUT, `CONFIRM-thuy-${PREFIX}-${i}.png`), fullPage: true });
    if (state.isThuy && !state.stillLeDuc) {
      console.log('CONFIRMED Thùy Trang (nữ · miền Bắc)');
      return;
    }
  }
  throw new Error('Chưa chọn được Thùy Trang — abort');
}

async function fillText(page, text) {
  const editable = page.locator('[contenteditable="true"]').first();
  if (await editable.count()) {
    await editable.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.insertText(text);
    return;
  }
  const ta = page.locator('textarea').first();
  if (await ta.count()) {
    await ta.fill(text);
    return;
  }
  await page.getByText(/Thêm văn bản tại đây/i).click();
  await page.keyboard.insertText(text);
}

async function createAndDownload(page, outFile) {
  await page.getByRole('button', { name: /TẠO AUDIO/i }).first().click();
  for (let i = 0; i < 90; i++) {
    await page.waitForTimeout(2000);
    const dl = page
      .locator('[download], [title*="Tải"], [aria-label*="Tải"]')
      .or(page.getByRole('button', { name: /Tải|Download/i }))
      .or(page.getByRole('link', { name: /Tải|Download/i }))
      .first();
    if (await dl.count()) {
      try {
        const [download] = await Promise.all([page.waitForEvent('download', { timeout: 25000 }), dl.click()]);
        await download.saveAs(outFile);
        if (isGoodMp3(fs.readFileSync(outFile))) return;
      } catch (_) {}
    }
    const url = await page.evaluate(() => {
      const a = document.querySelector('audio');
      return a && a.src;
    });
    if (url && /\.mp3/i.test(url)) {
      const buf = Buffer.from(await (await page.request.get(url)).body());
      if (isGoodMp3(buf)) {
        fs.writeFileSync(outFile, buf);
        return;
      }
    }
  }
  await page.screenshot({ path: path.join(OUT, `tts-fail-${PREFIX}.png`), fullPage: true });
  throw new Error('Không tải được ' + outFile);
}

(async () => {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await (
    await browser.newContext({ acceptDownloads: true, locale: 'vi-VN', viewport: { width: 1440, height: 900 } })
  ).newPage();

  await page.goto('https://www.everai.vn/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#id_login').fill(EMAIL);
  await page.locator('#id_password').fill(PASSWORD);
  await page.getByRole('button', { name: /^Đăng nhập$/i }).click();
  await page.waitForTimeout(4000);
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  await selectThuyTrang(page);

  const meta = [];
  const forceIds = new Set(
    String(process.env.TTS_FORCE_IDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
  let prevHash = null;
  for (let i = 0; i < SEGMENTS.length; i++) {
    const seg = SEGMENTS[i];
    console.log(`\n=== ${PREFIX} ${seg.id} ===`);
    const outFile = path.join(OUT, `${PREFIX}-${seg.id}.mp3`);
    const canReuse =
      !forceIds.has(seg.id) && fs.existsSync(outFile) && isGoodMp3(fs.readFileSync(outFile));
    if (canReuse) {
      const buf = fs.readFileSync(outFile);
      const duration = ffprobeDuration(outFile);
      const hash = require('crypto').createHash('sha1').update(buf).digest('hex');
      console.log('reuse', outFile, duration.toFixed(2), 's');
      meta.push({ ...seg, file: outFile, duration });
      prevHash = hash;
      continue;
    }
    if (i === 0 || i % 5 === 0 || forceIds.has(seg.id)) await selectThuyTrang(page);
    // Xóa audio cũ trên form — tránh tải nhầm file đoạn trước
    await fillText(page, ' ');
    await page.waitForTimeout(300);
    await fillText(page, seg.text);
    await page.waitForTimeout(500);
    let okDup = false;
    for (let attempt = 1; attempt <= 3 && !okDup; attempt++) {
      if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
      await createAndDownload(page, outFile);
      const buf = fs.readFileSync(outFile);
      const hash = require('crypto').createHash('sha1').update(buf).digest('hex');
      if (prevHash && hash === prevHash) {
        console.warn(`WARN ${seg.id} trùng hash đoạn trước — thử lại ${attempt}/3`);
        await fillText(page, seg.text + ' ');
        await page.waitForTimeout(800);
        continue;
      }
      okDup = true;
      prevHash = hash;
      const duration = ffprobeDuration(outFile);
      console.log('ok', outFile, duration.toFixed(2), 's');
      meta.push({ ...seg, file: outFile, duration });
    }
    if (!okDup) throw new Error(`TTS ${seg.id} bị trùng file đoạn trước sau 3 lần`);
    await page.waitForTimeout(1200);
  }

  const list = path.join(OUT, `${PREFIX}-concat.txt`);
  fs.writeFileSync(list, meta.map((m) => `file '${m.file.replace(/\\/g, '/')}'`).join('\n'));
  const full = path.join(OUT, `${PREFIX}-loi-thoai-thuy-trang.mp3`);
  execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', full], { stdio: 'inherit' });
  fs.writeFileSync(path.join(OUT, `${PREFIX}-segments-meta.json`), JSON.stringify(meta, null, 2));
  console.log('DONE', full, 'total', meta.reduce((s, m) => s + m.duration, 0).toFixed(2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
