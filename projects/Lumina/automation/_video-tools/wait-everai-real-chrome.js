'use strict';
/**
 * Google chặn Playwright → mở Chrome THẬT (remote debugging).
 * Bạn đăng nhập Google/EverAI trên cửa sổ Chrome đó.
 * Script gắn CDP, probe TTS, lưu everai-auth.json.
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

const STATE = path.join(__dirname, 'everai-auth.json');
const PROFILE = process.env.EVERAI_CHROME_UD
  ? path.resolve(process.env.EVERAI_CHROME_UD)
  : path.join(__dirname, 'everai-chrome-ud');
const PORT = Number(process.env.EVERAI_CDP_PORT || 9333);
const WAIT_MS = 20 * 60 * 1000;

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('Không tìm thấy chrome.exe');
}

function waitPort(port, timeoutMs = 30000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tryOnce = () => {
      const req = http.get({ host: '127.0.0.1', port, path: '/json/version', timeout: 1500 }, (res) => {
        res.resume();
        resolve();
      });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) reject(new Error('Chrome debug port timeout'));
        else setTimeout(tryOnce, 500);
      });
    };
    tryOnce();
  });
}

async function probe(page) {
  const csrf = await page.locator('input[name=csrfmiddlewaretoken]').inputValue().catch(() => '');
  const res = await page.request.post('https://www.everai.vn/text-to-speech/create-request', {
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': csrf,
      'X-Requested-With': 'XMLHttpRequest',
      Referer: 'https://www.everai.vn/text-to-speech',
      Origin: 'https://www.everai.vn',
    },
    data: {
      input_text: 'Xin chào kiểm tra phiên.',
      audio_type: 'mp3',
      speed: '1.0',
      pitch: '1.0',
      volume: '100',
      bitrate: '128 kbps',
      speaker_id: 'vi_female_thuytrang_mb',
    },
  });
  const raw = await res.text();
  let j = null;
  try {
    j = JSON.parse(raw);
  } catch {}
  return { status: res.status(), j, raw: raw.slice(0, 280) };
}

(async () => {
  fs.mkdirSync(PROFILE, { recursive: true });
  const chromePath = findChrome();
  console.log('CHROME', chromePath);

  const child = spawn(
    chromePath,
    [
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${PROFILE}`,
      '--no-first-run',
      '--no-default-browser-check',
      'https://www.everai.vn/login?next=/text-to-speech',
    ],
    { detached: true, stdio: 'ignore' },
  );
  child.unref();
  console.log('Launched Chrome pid', child.pid);

  await waitPort(PORT);
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`);
  const context = browser.contexts()[0] || (await browser.newContext());

  console.log('============================================================');
  console.log('Đây là Chrome THẬT — Google không chặn.');
  console.log('Trên cửa sổ Chrome vừa mở: đăng nhập EverAI (Google OK).');
  console.log('Đợi vào trang text-to-speech rồi giữ cửa sổ. Nhắn «xong» cũng được.');
  console.log('============================================================');

  const deadline = Date.now() + WAIT_MS;
  while (Date.now() < deadline) {
    try {
      const pages = context.pages();
      let page =
        pages.find((p) => /everai\.vn\/text-to-speech/i.test(p.url()) && !/login/i.test(p.url())) ||
        pages.find((p) => /everai\.vn/i.test(p.url())) ||
        pages[0];
      if (!page) {
        page = await context.newPage();
        await page.goto('https://www.everai.vn/login?next=/text-to-speech', {
          waitUntil: 'domcontentloaded',
        });
      }
      const url = page.url();
      console.log('URL', url.slice(0, 140));

      if (/everai\.vn\/text-to-speech/i.test(url) && !/login/i.test(url)) {
        const p = await probe(page);
        console.log('PROBE', p.status, p.raw);
        if (p.j && p.j.status === 1 && p.j.result?.request_id) {
          await context.storageState({ path: STATE });
          console.log('SUCCESS saved', STATE);
          // Không đóng Chrome của user — chỉ disconnect
          await browser.close().catch(() => null);
          process.exit(0);
        }
      } else if (/everai\.vn/i.test(url) && !/login|accounts\.google/i.test(url)) {
        await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' }).catch(() => null);
      }
    } catch (e) {
      console.log('LOOP_WARN', e.message);
    }
    await new Promise((r) => setTimeout(r, 5000));
  }

  console.log('TIMEOUT — chưa nhận phiên EverAI');
  await browser.close().catch(() => null);
  process.exit(2);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
