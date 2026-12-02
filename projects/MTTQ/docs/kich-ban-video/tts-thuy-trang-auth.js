'use strict';
/**
 * TTS Thùy Trang dùng everai-auth.json (không cần EVERAI_EMAIL).
 * Usage: node tts-thuy-trang-auth.js segments-ho-so-kien-nghi.json
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { createRequire } = require('module');
const { chromium } = createRequire(path.join(__dirname, '../../automation/playwright/package.json'))('playwright');

const OUT = path.join(__dirname, 'output');
const AUTH = path.join(__dirname, '../../../Lumina/automation/_video-tools/everai-auth.json');
const SEG_FILE = process.argv[2];
if (!SEG_FILE) {
  console.error('Usage: node tts-thuy-trang-auth.js <segments-xxx.json>');
  process.exit(1);
}
if (!fs.existsSync(AUTH)) {
  console.error('Thiếu everai-auth.json — chạy wait-everai-real-chrome ở Lumina/_video-tools');
  process.exit(1);
}
const SEGMENTS = JSON.parse(fs.readFileSync(path.resolve(__dirname, SEG_FILE), 'utf8'));
const PREFIX = path.basename(SEG_FILE, '.json').replace(/^segments-/, '');
fs.mkdirSync(OUT, { recursive: true });

function isGoodMp3(buf) {
  if (!buf || buf.length < 1000) return false;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true;
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  return false;
}
function ffprobeDuration(file) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nk=1:nw=1', file],
    { encoding: 'utf8' },
  );
  return Number(out.trim()) || 0;
}

async function selectThuyTrang(page) {
  for (let i = 1; i <= 6; i++) {
    await page.evaluate(() => {
      try {
        if (typeof setSpeakerId === 'function') {
          setSpeakerId('speakervi_female_thuytrang_mb', 'vi_female_thuytrang_mb');
          return;
        }
      } catch (_) {}
      const name = [...document.querySelectorAll('.speaker-name')].find((e) =>
        /^Thùy Trang$/i.test((e.textContent || '').trim()),
      );
      if (!name) return;
      (name.closest('.speaker-element') || name).click();
    });
    await page.waitForTimeout(1000);
    const ok = await page.evaluate(() => /Thùy Trang/i.test(document.body.innerText.slice(0, 400)));
    console.log('select Thùy Trang', i, ok);
    if (ok) return;
  }
  throw new Error('Chưa chọn được Thùy Trang');
}

async function dismissSwal(page) {
  for (let i = 0; i < 3; i++) {
    const swal = page.locator('.swal2-container');
    if (!(await swal.count()) || !(await swal.first().isVisible().catch(() => false))) break;
    await page.locator('.swal2-confirm, .swal2-close, button:has-text("OK"), button:has-text("Đóng")').first().click({ force: true }).catch(() => {});
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(400);
  }
}

async function fillText(page, text) {
  await dismissSwal(page);
  if (await page.locator('#inputText').count()) {
    await page.fill('#inputText', text);
    return;
  }
  const input = page.locator('[contenteditable="true"], textarea').first();
  await input.click({ timeout: 10000, force: true });
  await page.keyboard.press('Control+A');
  await page.keyboard.insertText(text);
}

async function createAndDownload(page, context, outFile, text) {
  await dismissSwal(page);
  await page.evaluate(() => {
    try {
      if (typeof setSpeakerId === 'function') setSpeakerId('speakervi_female_thuytrang_mb', 'vi_female_thuytrang_mb');
    } catch (_) {}
  });
  const csrf =
    (await page.locator('input[name=csrfmiddlewaretoken]').inputValue().catch(() => '')) ||
    (await page.evaluate(() => {
      const m = document.cookie.match(/csrftoken=([^;]+)/);
      return m ? m[1] : '';
    }));
  const create = await context.request.post('https://www.everai.vn/text-to-speech/create-request', {
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': csrf,
      'X-Requested-With': 'XMLHttpRequest',
      Referer: 'https://www.everai.vn/text-to-speech',
      Origin: 'https://www.everai.vn',
    },
    data: {
      input_text: text,
      audio_type: 'mp3',
      speed: '1.0',
      pitch: '1.0',
      volume: '100',
      bitrate: '128 kbps',
      speaker_id: 'vi_female_thuytrang_mb',
    },
  });
  const raw = await create.text();
  let j = null;
  try {
    j = JSON.parse(raw);
  } catch (_) {}
  const requestId = j?.request_id || j?.result?.request_id;
  if (!requestId) throw new Error('create-request fail: ' + raw.slice(0, 200));
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(1500);
    const st = await context.request.get(
      `https://www.everai.vn/text-to-speech/get-request?request_id=${requestId}`,
    );
    const txt = await st.text();
    let pj = null;
    try {
      pj = JSON.parse(txt);
    } catch (_) {}
    const url =
      pj?.audio_link ||
      pj?.result?.audio_link ||
      pj?.download_url ||
      (i >= 2 ? `https://www.everai.vn/text-to-speech/download?request_id=${requestId}` : null);
    if (i % 4 === 0) console.log('poll', i, txt.slice(0, 160));
    if (!url) continue;
    const dl = await context.request.get(url);
    const buf = Buffer.from(await dl.body());
    if (isGoodMp3(buf)) {
      fs.writeFileSync(outFile, buf);
      return;
    }
  }
  throw new Error('TTS timeout ' + outFile + ' rid=' + requestId);
}

(async () => {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    storageState: AUTH,
    acceptDownloads: true,
    locale: 'vi-VN',
    viewport: { width: 1400, height: 900 },
  });
  const page = await context.newPage();
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2500);
  // probe auth
  const body = await page.locator('body').innerText();
  if (/đăng nhập|login/i.test(body.slice(0, 200)) && !/Thùy Trang|Free|TẠO AUDIO/i.test(body)) {
    throw new Error('everai-auth hết hạn — cần login lại Chrome CDP');
  }
  await selectThuyTrang(page);
  console.log('CONFIRMED speaker attempt done');

  const meta = [];
  let prevHash = null;
  for (const seg of SEGMENTS) {
    const outFile = path.join(OUT, `${PREFIX}-${seg.id}.mp3`);
    console.log('===', seg.id, seg.text.slice(0, 40));
    if (fs.existsSync(outFile) && isGoodMp3(fs.readFileSync(outFile))) {
      const buf = fs.readFileSync(outFile);
      const hash = require('crypto').createHash('sha1').update(buf).digest('hex');
      if (prevHash && hash === prevHash) {
        console.warn('reuse file trùng hash — xóa và TTS lại', seg.id);
        fs.unlinkSync(outFile);
      } else {
        const duration = ffprobeDuration(outFile);
        meta.push({ ...seg, file: outFile, duration });
        prevHash = hash;
        console.log('reuse', duration.toFixed(2));
        continue;
      }
    }
    await dismissSwal(page);
    await selectThuyTrang(page);
    let okDup = false;
    for (let attempt = 1; attempt <= 3 && !okDup; attempt++) {
      const text = seg.text + (attempt > 1 ? ' ' : '');
      if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
      await createAndDownload(page, context, outFile, text);
      const buf = fs.readFileSync(outFile);
      const hash = require('crypto').createHash('sha1').update(buf).digest('hex');
      if (prevHash && hash === prevHash) {
        console.warn(`WARN ${seg.id} trùng hash — thử lại ${attempt}/3`);
        continue;
      }
      okDup = true;
      prevHash = hash;
      const duration = ffprobeDuration(outFile);
      meta.push({ ...seg, file: outFile, duration });
      console.log('ok', duration.toFixed(2));
    }
    if (!okDup) throw new Error(`TTS ${seg.id} trùng file sau 3 lần`);
    await page.waitForTimeout(400);
  }
  fs.writeFileSync(path.join(OUT, `${PREFIX}-segments-meta.json`), JSON.stringify(meta, null, 2));
  const list = path.join(OUT, `${PREFIX}-concat.txt`);
  fs.writeFileSync(list, meta.map((m) => `file '${m.file.replace(/\\/g, '/')}'`).join('\n'));
  const full = path.join(OUT, `${PREFIX}-loi-thoai-thuy-trang.mp3`);
  execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', full], { stdio: 'inherit' });
  console.log('DONE', full, 'total', meta.reduce((s, m) => s + m.duration, 0).toFixed(2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
