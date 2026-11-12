'use strict';
/**
 * Mở cửa sổ EverAI riêng. Bạn đăng nhập TRÊN CỬA SỔ NÀY.
 * Khi create-request thành công → lưu everai-auth.json và thoát.
 * Chịu được Google OAuth (popup / chuyển trang / đóng tạm thời).
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const STATE = path.join(__dirname, 'everai-auth.json');
const PROFILE = path.join(__dirname, 'everai-profile-login');
const WAIT_MS = 20 * 60 * 1000;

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
  return { status: res.status(), j, raw: raw.slice(0, 240) };
}

function pickPage(context) {
  const pages = context.pages().filter((p) => !p.isClosed());
  if (!pages.length) return null;
  // Ưu tiên trang EverAI đã login TTS
  const tts = pages.find((p) => /everai\.vn\/text-to-speech/i.test(p.url()) && !/login/i.test(p.url()));
  if (tts) return tts;
  const everai = pages.find((p) => /everai\.vn/i.test(p.url()));
  if (everai) return everai;
  return pages[0];
}

(async () => {
  fs.mkdirSync(PROFILE, { recursive: true });
  let context;
  try {
    context = await chromium.launchPersistentContext(PROFILE, {
      headless: false,
      channel: 'chrome',
      ignoreHTTPSErrors: true,
      viewport: { width: 1280, height: 900 },
    });
  } catch {
    context = await chromium.launchPersistentContext(PROFILE, {
      headless: false,
      ignoreHTTPSErrors: true,
      viewport: { width: 1280, height: 900 },
    });
  }

  context.setDefaultTimeout(120000);
  context.on('page', (p) => {
    console.log('NEW_PAGE', p.url());
  });

  let page = pickPage(context) || (await context.newPage());
  try {
    await page.goto('https://www.everai.vn/login?next=/text-to-speech', {
      waitUntil: 'domcontentloaded',
      timeout: 90000,
    });
  } catch (e) {
    console.log('GOTO_WARN', e.message);
  }

  console.log('============================================================');
  console.log('Hãy ĐĂNG NHẬP EverAI trên cửa sổ trình duyệt vừa mở.');
  console.log('Email/mật khẩu hoặc Google đều được — giữ cửa sổ tool, đừng đóng.');
  console.log('Sau khi vào được trang text-to-speech, nhắn «xong» cũng được.');
  console.log('Mình tự kiểm tra mỗi vài giây (tối đa 20 phút).');
  console.log('============================================================');

  const deadline = Date.now() + WAIT_MS;
  while (Date.now() < deadline) {
    try {
      page = pickPage(context);
      if (!page) {
        console.log('NO_PAGE — mở lại login');
        page = await context.newPage();
        await page.goto('https://www.everai.vn/login?next=/text-to-speech', {
          waitUntil: 'domcontentloaded',
          timeout: 90000,
        });
      }

      const url = page.url();
      console.log('URL', url.slice(0, 120));

      if (/everai\.vn\/text-to-speech/i.test(url) && !/login/i.test(url)) {
        const p = await probe(page);
        console.log('PROBE', p.status, p.raw);
        if (p.j && p.j.status === 1 && p.j.result?.request_id) {
          await context.storageState({ path: STATE });
          console.log('SUCCESS saved', STATE);
          await context.close();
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

  console.log('TIMEOUT — chưa nhận được phiên đăng nhập EverAI');
  await context.close().catch(() => null);
  process.exit(2);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
