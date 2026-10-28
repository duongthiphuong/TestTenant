/**
 * Chỉ sửa 2 ảnh — selector đúng theo DOM thật:
 * - 07: .task-result-speakers-scroll (panel phát biểu phải; nội dung nằm trong button)
 * - 05a: .task-board-column--done .task-board-card (list cột Hoàn thành)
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
    // email header
    document.querySelectorAll('body *').forEach((el) => {
      if (el.children?.length) return;
      const t = (el.textContent || '').trim();
      if (/@[a-z0-9.-]+\.[a-z]{2,}/i.test(t) && t.length < 90) soft(el, 6);
    });
    // tóm tắt / quyết định bên trái
    document.querySelectorAll('main p, main li').forEach((el) => {
      if (el.closest('aside, nav, button, .ant-btn, .task-result-speakers-scroll, .live-ws-zone--right')) return;
      el.querySelectorAll('*').forEach((ch) => {
        if (ch.closest('button, .ant-btn')) return;
        if (ch.children?.length) return;
        if ((ch.textContent || '').trim().length > 1) soft(ch, 5);
      });
      if (!el.children?.length && (el.textContent || '').trim().length > 1) soft(el, 5);
    });
  });
}

async function blurRightSpeechPanel(page) {
  const n = await page.evaluate(() => {
    const soft = (el, px = 4.5) => {
      if (!el) return;
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
    };
    // Toàn bộ danh sách phát biểu (kể cả text trong button)
    const scroll = document.querySelector('.task-result-speakers-scroll');
    if (scroll) {
      soft(scroll, 4.5);
      return { ok: true, via: 'task-result-speakers-scroll', h: Math.round(scroll.getBoundingClientRect().height) };
    }
    const body = document.querySelector('.live-ws-panel__body');
    if (body) {
      soft(body, 4.5);
      return { ok: true, via: 'live-ws-panel__body' };
    }
    return { ok: false };
  });
  console.log('blurRight', n);
}

async function blurCompletedColumn(page) {
  const n = await page.evaluate(() => {
    const soft = (el, px = 4.5) => {
      if (!el || el.dataset.qaBlur) return;
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
    };
    const col = document.querySelector('.task-board-column--done');
    if (!col) return { ok: false, cards: 0 };
    const cards = [...col.querySelectorAll('.task-board-card')];
    for (const card of cards) {
      // mờ tiêu đề + meta; giữ badge trạng thái
      card.querySelectorAll('.task-board-card-title, .task-board-card-meta, .task-board-card-org, .task-board-card-user, .task-board-card-time').forEach((el) => soft(el, 4.5));
      // fallback: mọi text leaf trừ badge
      card.querySelectorAll('*').forEach((ch) => {
        if (ch.closest('.task-board-status-badge')) return;
        if (ch.children?.length) return;
        const t = (ch.textContent || '').trim();
        if (!t || /^Hoàn thành$/i.test(t)) return;
        soft(ch, 4.5);
      });
    }
    return { ok: true, cards: cards.length };
  });
  console.log('blurDoneCol', n);
}

async function clearBlur(page) {
  await page.evaluate(() => {
    document.querySelectorAll('[data-qa-blur]').forEach((el) => {
      el.style.filter = '';
      delete el.dataset.qaBlur;
    });
  });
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
    await page.getByText(/Nội dung tóm tắt|Các quyết định/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 400);
    await softBlurCommon(page);
    await blurRightSpeechPanel(page);
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(DIR, '07-summary.png'), fullPage: false });
    console.log('SHOT 07-summary.png');
    await clearBlur(page);

    await page.goto('https://mymeeting.vn/task-board', { waitUntil: 'domcontentloaded' });
    await settle(page, 2000);
    await softBlurCommon(page);
    await blurCompletedColumn(page);
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(DIR, '05a-task-board.png'), fullPage: false });
    fs.copyFileSync(path.join(DIR, '05a-task-board.png'), path.join(DIR, '05-ops.png'));
    console.log('SHOT 05a-task-board.png');
    await clearBlur(page);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
