const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const BASE = __dirname;
const BLUR = path.join(BASE, '_shots', 'blur');

function readAccount() {
  const t = fs.readFileSync(path.join(BASE, 'account.md'), 'utf8');
  return {
    email: (t.match(/`user_QC`\s*\|\s*`([^`]+)`/) || [])[1],
    pass: (t.match(/\*\*Mật khẩu:\*\*\s*`([^`]+)`/) || t.match(/Mật khẩu:\s*`([^`]+)`/) || [])[1],
  };
}

async function blur(page) {
  await page.evaluate(() => {
    const keep = (el) =>
      !!(el?.closest?.('aside, nav, [class*="sidebar" i], [role="navigation"], button, [role="button"], label'));
    const b = (el, px = 5) => {
      if (!el || keep(el)) return;
      el.style.filter = `blur(${px}px)`;
    };
    document.querySelectorAll('header *').forEach((el) => {
      if (/@/.test(el.textContent || '')) b(el, 8);
    });
    document.querySelectorAll('main p, main li, main td, textarea, [contenteditable], canvas, audio').forEach((el) => {
      if ((el.innerText || el.value || '').length > 6) b(el, 5);
    });
    // blur agenda item titles on KB page
    document.querySelectorAll('main [class*="collapse" i] *, main .ant-collapse-header').forEach((el) => {
      if ((el.innerText || '').length > 4 && !/^Build|^Tải|^Về|^Sửa/i.test(el.innerText || '')) b(el, 5);
    });
  });
}

async function shot(page, file) {
  await blur(page);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(BLUR, file), fullPage: false });
  console.log('SHOT', file, page.url());
}

(async () => {
  const cred = readAccount();
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();
  await page.goto('https://mymeeting.vn/');
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: /Dùng thử ngay/i }).click();
  await page.waitForURL(/Account\/Login/);
  await page.fill('#LoginInput_UserNameOrEmailAddress', cred.email);
  await page.fill('#LoginInput_Password', cred.pass);
  await page.getByRole('button', { name: /Đăng nhập/i }).click();
  await page.waitForURL(/mymeeting\.vn(?!:8443)/, { timeout: 90000 });
  await page.waitForTimeout(2000);

  const task = 'https://mymeeting.vn/tasks/e845a402-1b2a-8658-1d24-3a246afbabcb';
  await page.goto(task, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');

  // 07 summary — scroll to tóm tắt
  await page.getByText(/Nội dung tóm tắt|Các quyết định/i).first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await shot(page, '07-summary.png');

  // 08 speakers
  await page.getByText(/NGƯỜI PHÁT BIỂU/i).first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await shot(page, '08-speakers-detail.png');

  // 09 transcript
  await page.getByText(/ĐOẠN 1/i).first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await shot(page, '09-transcript.png');

  // 10 player
  const canvas = page.locator('canvas').first();
  if (await canvas.count()) {
    await canvas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await shot(page, '10-player.png');
  } else fs.copyFileSync(path.join(BLUR, '09-transcript.png'), path.join(BLUR, '10-player.png'));

  // 11 minutes button area (top) — scroll top
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('button[aria-label="Tạo biên bản Word"]').scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(300);
  await page.locator('button[aria-label="Tạo biên bản Word"]').click({ force: true });
  await page.waitForTimeout(1500);
  await shot(page, '11-minutes.png');
  await page.keyboard.press('Escape');

  // 12 assistant
  await page.getByRole('button', { name: /Trợ lý ảo/i }).click({ force: true });
  await page.waitForTimeout(1500);
  await shot(page, '12-assistant.png');
  await page.keyboard.press('Escape');

  // 24 info
  await page.getByRole('button', { name: /Thông tin/i }).click({ force: true });
  await page.waitForTimeout(1200);
  await shot(page, '24-meeting.png');
  await page.keyboard.press('Escape');

  // 25 review + 17 kb
  await page.getByRole('button', { name: /Nội dung KB/i }).click({ force: true });
  await page.waitForTimeout(2000);
  await shot(page, '25-review.png');
  await shot(page, '17-kb.png');

  // 23 session detail
  await page.goto('https://mymeeting.vn/sessions/6a444038-0313-8845-8203-3a246b1612e0', {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForTimeout(3000);
  console.log('sess url', page.url());
  await shot(page, '23-live.png');

  // 18: không có tab — giữ ảnh bảo trì kèm ghi chú trong doc; copy từ maintenance nếu 18 trùng
  // re-shot maintenance labeled note later in doc builder

  await browser.close();
  // hash check
  const crypto = require('crypto');
  const files = fs.readdirSync(BLUR).filter((f) => f.endsWith('.png'));
  const map = {};
  for (const f of files) {
    const h = crypto.createHash('md5').update(fs.readFileSync(path.join(BLUR, f))).digest('hex');
    (map[h] = map[h] || []).push(f);
  }
  console.log(
    'DUPS',
    Object.values(map)
      .filter((a) => a.length > 1)
      .map((a) => a.join(', '))
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
