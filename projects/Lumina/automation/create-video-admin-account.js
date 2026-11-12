'use strict';
/**
 * Tạo tài khoản quay video sạch (email + tên riêng, không dính data rác).
 * Ghi credentials vào account.md (gitignore) mục Video HD — không commit.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.LUMINA_EMAIL || 'quantriqctech@gmail.com';
const ADMIN_PASS = process.env.LUMINA_PASSWORD || '1q2w3E*';
const VIDEO_EMAIL = process.env.LUMINA_VIDEO_EMAIL || 'admin.video.hd@lumina.local';
const VIDEO_PASS = process.env.LUMINA_VIDEO_PASSWORD || 'VideoHd@2026';
const VIDEO_NAME = process.env.LUMINA_VIDEO_NAME || 'Admin Video';
const OUT = path.join(__dirname, '..', 'results', `video-admin-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
const ACCOUNT_MD = path.join(__dirname, '..', 'account.md');

fs.mkdirSync(OUT, { recursive: true });

async function login(page, email, password) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByTestId('auth-email').fill(email);
  await page.getByTestId('auth-password').fill(password);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 30000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(1500);
}

function upsertAccountMd() {
  const block = [
    '',
    'Video HD (quay hướng dẫn — tài khoản sạch):',
    `  Email: ${VIDEO_EMAIL}`,
    `  Password: ${VIDEO_PASS}`,
    `  Display name: ${VIDEO_NAME}`,
    `  Ghi chú: dùng cho produce video; không dùng tài khoản vận hành có lịch sử rác`,
    '',
  ].join('\n');
  let cur = '';
  if (fs.existsSync(ACCOUNT_MD)) cur = fs.readFileSync(ACCOUNT_MD, 'utf8');
  if (/Video HD \(quay hướng dẫn/i.test(cur)) {
    cur = cur.replace(/Video HD \(quay hướng dẫn[\s\S]*?(?=\n[A-Z]|\nBASE_URL|$)/i, block.trim() + '\n\n');
  } else {
    cur = cur.trimEnd() + '\n' + block;
  }
  fs.writeFileSync(ACCOUNT_MD, cur, 'utf8');
}

(async () => {
  console.log(`[E-02] Create video admin · ${BASE} · ${VIDEO_EMAIL}`);
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  const hits = [];
  page.on('request', (r) => {
    if (/\/api\/v1\/.*user/i.test(r.url()) && r.method() !== 'GET') {
      hits.push({ m: r.method(), u: r.url(), b: (r.postData() || '').slice(0, 600) });
    }
  });
  page.on('response', async (r) => {
    if (/\/api\/v1\/.*user/i.test(r.url()) && r.request().method() !== 'GET') {
      hits.push({ s: r.status(), u: r.url(), t: (await r.text().catch(() => '')).slice(0, 400) });
    }
  });

  await login(page, ADMIN_EMAIL, ADMIN_PASS);
  await page.goto(`${BASE}/settings/users`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);

  const search = page.getByPlaceholder(/Tìm theo email/i);
  await search.fill(VIDEO_EMAIL);
  await page.waitForTimeout(900);
  let existed = (await page.getByText(VIDEO_EMAIL, { exact: false }).count()) > 0;

  if (!existed) {
    await page.getByRole('button', { name: 'Thêm người dùng' }).first().click();
    const dlg = page.getByRole('dialog');
    await dlg.waitFor({ state: 'visible', timeout: 10000 });
    await page.locator('#create-email').fill(VIDEO_EMAIL);
    await page.locator('#create-nickname').fill(VIDEO_NAME);
    await page.locator('#create-password').fill(VIDEO_PASS);
    await page.locator('#create-confirm').fill(VIDEO_PASS);

    // Gán vai trò nếu UI cho phép
    const roleTab = dlg.getByText(/^Vai trò$/i).first();
    if (await roleTab.isVisible().catch(() => false)) {
      await roleTab.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(OUT, 'role-tab.png') });
      const roleText = await dlg.innerText();
      fs.writeFileSync(path.join(OUT, 'role-tab.txt'), roleText, 'utf8');
      const roleOpt = dlg.locator('label, button, div, span').filter({ hasText: /Admin|Quản trị viên|Administrator/i }).first();
      if (await roleOpt.isVisible().catch(() => false)) {
        await roleOpt.click({ force: true }).catch(() => null);
        const cb = roleOpt.locator('input[type=checkbox]').first();
        if (await cb.count()) await cb.check({ force: true }).catch(() => null);
      }
      await dlg.getByText(/^Thông tin$/i).first().click().catch(() => null);
    }

    await dlg.getByRole('button', { name: /^Tạo$/ }).click();
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, 'after-create.png'), fullPage: true });
    await search.fill(VIDEO_EMAIL);
    await page.waitForTimeout(900);
    existed = (await page.getByText(VIDEO_EMAIL, { exact: false }).count()) > 0;
  }

  // Verify login + UI sạch
  const ctx2 = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const p2 = await ctx2.newPage();
  await login(p2, VIDEO_EMAIL, VIDEO_PASS);
  await p2.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded' });
  await p2.waitForTimeout(1200);
  await p2.screenshot({ path: path.join(OUT, 'login-home.png'), fullPage: true });
  const homeText = await p2.locator('body').innerText();
  await p2.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded' });
  await p2.waitForTimeout(1200);
  await p2.screenshot({ path: path.join(OUT, 'nhom.png'), fullPage: true });
  const nhomText = await p2.locator('body').innerText();

  const report = {
    base: BASE,
    at: new Date().toISOString(),
    email: VIDEO_EMAIL,
    displayName: VIDEO_NAME,
    createdOrExists: existed,
    loginOk: /Admin Video|Trợ lý AI|Nhóm/i.test(homeText) && !/sai mật khẩu|không đúng|invalid/i.test(homeText),
    hasNhomMenu: /Nhóm/.test(nhomText),
    junkVisible: /QC Technology|quantriqctech|Nguyễn Văn Thành Đạt/i.test(homeText + nhomText),
    hits,
  };
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  if (existed && report.loginOk) upsertAccountMd();

  fs.writeFileSync(
    path.join(OUT, 'REPORT.md'),
    [
      `# Tài khoản quay video`,
      ``,
      `- Email: \`${VIDEO_EMAIL}\``,
      `- Tên hiển thị: **${VIDEO_NAME}**`,
      `- Login OK: ${report.loginOk}`,
      `- Vào được Nhóm: ${report.hasNhomMenu}`,
      `- Thấy data rác cũ: ${report.junkVisible}`,
      `- Credentials ghi vào \`account.md\` (gitignore)`,
    ].join('\n'),
    'utf8',
  );

  console.log('RESULT', {
    existed,
    loginOk: report.loginOk,
    hasNhomMenu: report.hasNhomMenu,
    junkVisible: report.junkVisible,
    out: OUT,
  });
  await browser.close();
  if (!existed || !report.loginOk) process.exit(2);
})().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
