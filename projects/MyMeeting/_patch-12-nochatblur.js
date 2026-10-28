/**
 * Chụp lại 12 — mở Trợ lý ảo, KHÔNG che nội dung chat.
 * Chỉ mờ email header nếu có.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = __dirname;
const DIR = path.join(BASE, '_shots', 'blur');
const TASK = 'https://mymeeting.vn/tasks/e845a402-1b2a-8658-1d24-3a246afbabcb';

function readAccount() {
  const t = fs.readFileSync(path.join(BASE, 'account.md'), 'utf8');
  return {
    email: (t.match(/`user_QC`\s*\|\s*`([^`]+)`/) || [])[1],
    pass: (t.match(/\*\*Mật khẩu:\*\*\s*`([^`]+)`/) || t.match(/Mật khẩu:\s*`([^`]+)`/) || [])[1],
  };
}

async function settle(page, ms = 900) {
  await page.waitForTimeout(ms);
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
}

async function login(page, cred) {
  await page.goto('https://mymeeting.vn/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(page, 700);
  await page.getByRole('button', { name: /Dùng thử ngay/i }).click();
  await page.waitForURL(/Account\/Login/i, { timeout: 30000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', cred.email);
  await page.fill('#LoginInput_Password', cred.pass);
  await page.getByRole('button', { name: /Đăng nhập/i }).click();
  await page.waitForURL(/mymeeting\.vn(?!:8443)/, { timeout: 90000 });
  await settle(page, 2200);
}

async function main() {
  const cred = readAccount();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    locale: 'vi-VN',
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    extraHTTPHeaders: { 'Accept-Language': 'vi-VN,vi;q=0.9' },
  });
  await context.addCookies([
    { name: '.AspNetCore.Culture', value: 'c=vi|uic=vi', domain: 'mymeeting.vn', path: '/' },
  ]);
  const page = await context.newPage();
  page.setDefaultTimeout(20000);

  try {
    await login(page, cred);
    await page.goto(TASK, { waitUntil: 'domcontentloaded' });
    await settle(page, 2200);
    for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');
    await page.mouse.move(10, 10);

    // mờ nhẹ tóm tắt trái (giữ layout), KHÔNG đụng panel phải / chat
    await page.evaluate(() => {
      document.querySelectorAll('[data-qa-blur]').forEach((el) => {
        el.style.filter = '';
        delete el.dataset.qaBlur;
      });
      const soft = (el, px) => {
        if (!el || el.dataset.qaBlur) return;
        if (el.closest('.live-ws-zone--right, .task-result-speakers-scroll, .live-ws-panel, aside, nav, button, .ant-btn'))
          return;
        el.dataset.qaBlur = '1';
        el.style.filter = `blur(${px}px)`;
      };
      document.querySelectorAll('body *').forEach((el) => {
        if (el.children?.length) return;
        const t = (el.textContent || '').trim();
        if (/@[a-z0-9.-]+\.[a-z]{2,}/i.test(t) && t.length < 90) soft(el, 6);
      });
      document.querySelectorAll('main p, main li').forEach((el) => {
        if (el.closest('.live-ws-zone--right, .task-result-speakers-scroll, .live-ws-panel')) return;
        el.querySelectorAll('*').forEach((ch) => {
          if (ch.closest('button, .ant-btn, .live-ws-zone--right')) return;
          if (ch.children?.length) return;
          if ((ch.textContent || '').trim().length > 1) soft(ch, 5);
        });
      });
    });

    await page.getByRole('button', { name: /Trợ lý ảo/i }).click({ force: true });
    await settle(page, 1200);
    await page.mouse.move(10, 10);
    await settle(page, 400);

    // đảm bảo không còn blur trên panel phải / chat
    await page.evaluate(() => {
      document
        .querySelectorAll(
          '.live-ws-zone--right, .live-ws-zone--right *, .task-result-speakers-scroll, .task-result-speakers-scroll *, .live-ws-panel, .live-ws-panel *'
        )
        .forEach((el) => {
          if (el.dataset?.qaBlur || (el.style && el.style.filter)) {
            el.style.filter = '';
            delete el.dataset.qaBlur;
          }
        });
    });

    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(DIR, '12-assistant.png'), fullPage: false });
    console.log('SHOT 12-assistant.png (chat KHÔNG che)');
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
