'use strict';
/**
 * Gắn Chrome CDP :9333 — chờ đăng nhập EverAI rồi lưu everai-auth.json
 */
const { chromium } = require('playwright');
const path = require('path');

const STATE = path.join(__dirname, 'everai-auth.json');
const PORT = process.env.EVERAI_CDP_PORT || '9333';
const WAIT_MS = 15 * 60 * 1000;

(async () => {
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`);
  const context = browser.contexts()[0];
  if (!context) throw new Error('Không có browser context trên CDP');

  let page = context.pages().find((p) => /everai\.vn/i.test(p.url())) || context.pages()[0];
  if (!page) page = await context.newPage();
  await page.bringToFront().catch(() => null);
  await page.goto('https://www.everai.vn/login?next=/text-to-speech', {
    waitUntil: 'domcontentloaded',
    timeout: 90000,
  });
  console.log('OPENED_LOGIN', page.url());
  console.log('Đăng nhập EverAI trên cửa sổ Chrome đang mở. Script sẽ tự lưu khi TTS chạy được.');

  const deadline = Date.now() + WAIT_MS;
  while (Date.now() < deadline) {
    const pages = context.pages();
    page =
      pages.find((p) => /everai\.vn\/text-to-speech/i.test(p.url()) && !/login/i.test(p.url())) ||
      pages.find((p) => /everai\.vn/i.test(p.url()) && !/login|accounts\.google/i.test(p.url())) ||
      page;
    const url = page.url();
    const body = await page
      .evaluate(() => (document.body && document.body.innerText ? document.body.innerText.slice(0, 500) : ''))
      .catch(() => '');
    console.log(
      'URL',
      url.slice(0, 120),
      'hasLogout',
      /Đăng xuất/i.test(body),
      'hasLogin',
      /Đăng nhập/i.test(body),
    );

    if (/confirm-email/i.test(url)) {
      console.log('NEED_EMAIL_CONFIRM — xác nhận email trong Gmail rồi quay lại EverAI');
    } else if (/everai\.vn\/text-to-speech/i.test(url) && !/login/i.test(url) && /Đăng xuất|MUA GÓI|Free|Basic|Premium/i.test(body)) {
      const create = await page.evaluate(async () => {
        const csrf =
          document.querySelector('input[name=csrfmiddlewaretoken]')?.value ||
          (document.cookie.match(/(?:^|; )csrftoken=([^;]+)/) || [])[1] ||
          '';
        const res = await fetch('/text-to-speech/create-request', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...(csrf ? { 'X-CSRFToken': decodeURIComponent(csrf) } : {}),
          },
          body: JSON.stringify({
            input_text: 'Xin chào kiểm tra phiên.',
            audio_type: 'mp3',
            speed: '1.0',
            pitch: '1.0',
            volume: '100',
            bitrate: '128 kbps',
            speaker_id: 'vi_female_thuytrang_mb',
          }),
        });
        return await res.text();
      });
      console.log('PROBE', create.slice(0, 300));
      let j = null;
      try {
        j = JSON.parse(create);
      } catch {}
      if (j && j.status === 1 && j.result?.request_id) {
        await context.storageState({ path: STATE });
        console.log('SUCCESS saved', STATE);
        await browser.close().catch(() => null);
        process.exit(0);
      }
      if (j && (j.error_code === 422 || /credit/i.test(String(j.error_message || '')))) {
        await context.storageState({ path: STATE });
        console.log('SAVED_BUT_NO_CREDIT', STATE);
        await browser.close().catch(() => null);
        process.exit(3);
      }
    } else if (/everai\.vn/i.test(url) && !/login|accounts\.google|confirm-email/i.test(url)) {
      await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' }).catch(() => null);
    }

    await new Promise((r) => setTimeout(r, 5000));
  }

  console.log('TIMEOUT — chưa login được EverAI');
  await browser.close().catch(() => null);
  process.exit(2);
})().catch((e) => {
  console.error('FATAL', e.message || e);
  process.exit(1);
});
