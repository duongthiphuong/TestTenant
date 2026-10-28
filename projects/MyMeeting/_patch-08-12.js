/**
 * Làm mờ nhẹ panel phải (trace phát biểu) giống 07 cho ảnh 08–12.
 * Ghi docx vào file *-updated.docx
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

async function softBlurCommon(page) {
  await page.evaluate(() => {
    document.querySelectorAll('[data-qa-blur]').forEach((el) => {
      el.style.filter = '';
      delete el.dataset.qaBlur;
    });
    const soft = (el, px) => {
      if (!el || el.dataset.qaBlur) return;
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
    };
    document.querySelectorAll('body *').forEach((el) => {
      if (el.children?.length) return;
      const t = (el.textContent || '').trim();
      if (/@[a-z0-9.-]+\.[a-z]{2,}/i.test(t) && t.length < 90) soft(el, 6);
    });
    document.querySelectorAll('main p, main li').forEach((el) => {
      if (el.closest('aside, nav, .task-result-speakers-scroll, .live-ws-zone--right, .ant-modal')) return;
      el.querySelectorAll('*').forEach((ch) => {
        if (ch.closest('button, .ant-btn')) return;
        if (ch.children?.length) return;
        if ((ch.textContent || '').trim().length > 1) soft(ch, 5);
      });
      if (!el.children?.length && (el.textContent || '').trim().length > 1) soft(el, 5);
    });
  });
}

/** Giống 07: mờ nhẹ danh sách phát biểu panel phải (kể cả text trong button) */
async function blurRightSpeechPanel(page) {
  const n = await page.evaluate(() => {
    const soft = (el, px = 4.5) => {
      if (!el) return;
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
    };
    const scroll = document.querySelector('.task-result-speakers-scroll');
    if (scroll) {
      soft(scroll, 4.5);
      return { ok: true, via: 'task-result-speakers-scroll' };
    }
    const body = document.querySelector('.live-ws-panel__body');
    if (body) {
      soft(body, 4.5);
      return { ok: true, via: 'live-ws-panel__body' };
    }
    // trợ lý ảo / chat panel
    const chat = document.querySelector(
      '[class*="assistant" i] [class*="message" i], [class*="chat" i], .live-ws-zone--right .live-ws-panel__body'
    );
    if (chat) {
      const zone = document.querySelector('.live-ws-zone--right');
      if (zone) {
        const panelBody = zone.querySelector('.live-ws-panel__body, .task-result-speakers-scroll, [class*="scroll"]');
        if (panelBody) soft(panelBody, 4.5);
        else soft(zone, 4.5);
        return { ok: true, via: 'live-ws-zone--right' };
      }
    }
    return { ok: false };
  });
  console.log('blurRight', n);
  return n;
}

async function clearBlur(page) {
  await page.evaluate(() => {
    document.querySelectorAll('[data-qa-blur]').forEach((el) => {
      el.style.filter = '';
      delete el.dataset.qaBlur;
    });
  });
}

async function shotBlurred(page, file) {
  await page.mouse.move(10, 10);
  await softBlurCommon(page);
  await blurRightSpeechPanel(page);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(DIR, file), fullPage: false });
  console.log('SHOT', file);
  await clearBlur(page);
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

    // 08 — khối người phát biểu (panel phải)
    await page.getByText(/NGƯỜI PHÁT BIỂU|Người phát biểu/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 400);
    await shotBlurred(page, '08-speakers-detail.png');

    // 09 — bản ghi hội thoại / ĐOẠN
    await page.getByText(/ĐOẠN\s*1/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 400);
    await shotBlurred(page, '09-transcript.png');

    // 10 — trình phát (cùng layout + panel phải)
    await shotBlurred(page, '10-player.png');

    // 11 — modal biên bản Word + nền đã mờ panel phải
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('button[aria-label="Tạo biên bản Word"]').click({ force: true }).catch(async () => {
      await page.getByRole('button', { name: /Tạo biên bản Word/i }).click({ force: true });
    });
    await settle(page, 900);
    await shotBlurred(page, '11-minutes.png');
    await page.keyboard.press('Escape');
    await settle(page, 300);

    // 12 — trợ lý ảo
    await page.getByRole('button', { name: /Trợ lý ảo/i }).click({ force: true });
    await settle(page, 1000);
    await page.mouse.move(10, 10);
    await settle(page, 300);
    // nếu panel chat có nội dung — mờ thêm
    await page.evaluate(() => {
      const soft = (el, px = 4.5) => {
        if (!el) return;
        el.dataset.qaBlur = '1';
        el.style.filter = `blur(${px}px)`;
      };
      document
        .querySelectorAll(
          '.live-ws-zone--right .task-result-speakers-scroll, .live-ws-zone--right .live-ws-panel__body, [class*="assistant" i] [class*="msg" i], [class*="chat-bubble" i]'
        )
        .forEach((el) => soft(el, 4.5));
    });
    await softBlurCommon(page);
    await blurRightSpeechPanel(page);
    // chat messages nếu có
    await page.evaluate(() => {
      const zone = document.querySelector('.live-ws-zone--right');
      if (!zone) return;
      zone.querySelectorAll('p, li, [class*="message" i], [class*="bubble" i]').forEach((el) => {
        if (el.closest('button.ant-btn')) return;
        if (!el.dataset.qaBlur) {
          el.dataset.qaBlur = '1';
          el.style.filter = 'blur(4.5px)';
        }
      });
    });
    await page.mouse.move(10, 10);
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(DIR, '12-assistant.png'), fullPage: false });
    console.log('SHOT 12-assistant.png');
    await clearBlur(page);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
