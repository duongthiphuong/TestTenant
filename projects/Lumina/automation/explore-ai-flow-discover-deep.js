'use strict';
/**
 * Discover sâu: Danh mục tạo ảnh/nhạc, AI Studio, nút Internet, Công cụ.
 * Chỉ quan sát — không chấm PASS/FAIL, không tạo nội dung nặng nếu tránh được.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const ROOT = path.join(__dirname, '..');
const RUN_ID = `ai-flow-deep-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const email = (raw.match(/Admin:\s*\n\s*Email:\s*(\S+)/i) || [])[1];
  const password = (raw.match(/Admin:\s*\n\s*Email:.*\n\s*Password:\s*(\S+)/i) || [])[1];
  if (!email || !password) throw new Error('Thiếu Admin trong account.md');
  return { email, password, alias: 'admin' };
}

async function shot(page, name) {
  const p = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.basename(p);
}

async function bodySlice(page, n = 2000) {
  return page.evaluate((lim) => (document.body?.innerText || '').slice(0, lim), n);
}

async function clickNavText(page, text) {
  const loc = page.getByRole('link', { name: text, exact: false }).or(page.getByText(text, { exact: true })).first();
  if (await loc.count()) {
    await loc.click({ timeout: 8000 }).catch(() => null);
    await page.waitForTimeout(1500);
    return true;
  }
  return false;
}

(async () => {
  const acc = loadAccount();
  const log = [];
  const push = (m) => {
    console.log(m);
    log.push(m);
  };
  if (BASE !== TARGET_DU_KIEN) {
    console.log('DỪNG E-02');
    process.exit(2);
  }

  push(`# Discover sâu AI flows`);
  push(`- URL: ${BASE}`);
  push(`- alias: ${acc.alias}`);
  push(`- time: ${new Date().toISOString()}`);
  push(`- run: ${RUN_ID}`);
  push(``);

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await context.newPage();

  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByTestId('auth-email').fill(acc.email);
  await page.getByTestId('auth-password').fill(acc.password);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) {
    push('DỪNG login');
    fs.writeFileSync(path.join(OUT, 'DEEP-REPORT.md'), log.join('\n'), 'utf8');
    await browser.close();
    process.exit(1);
  }
  push('- Login OK');

  // --- Danh mục submenu ---
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  await clickNavText(page, 'Danh mục');
  await shot(page, '20_danh_muc_menu');
  push(`## Menu Danh mục`);
  push(`- URL: ${page.url()}`);
  push(`- body: ${JSON.stringify(await bodySlice(page, 1500))}`);

  const danhMucItems = [
    'Mẫu Word',
    'Thư viện câu lệnh mẫu',
    'Lĩnh vực',
    'Phong cách tạo ảnh',
    'Mẫu tạo ảnh',
    'Mẫu tạo nhạc',
    'Mẫu tạo video',
  ];
  for (const name of danhMucItems) {
    await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await page.waitForTimeout(600);
    // mở submenu nếu cần
    await page.getByText('Danh mục', { exact: true }).first().click().catch(() => null);
    await page.waitForTimeout(400);
    const item = page.getByText(name, { exact: true }).first();
    const exists = (await item.count()) > 0;
    push(`### Click «${name}» — tồn tại trong DOM: ${exists ? 'CÓ' : 'KHÔNG'}`);
    if (!exists) continue;
    await item.click({ timeout: 8000 }).catch((e) => push(`- click lỗi: ${e.message}`));
    await page.waitForTimeout(1500);
    const label = '21_' + name.replace(/\s+/g, '_').toLowerCase();
    await shot(page, label);
    push(`- URL: ${page.url()}`);
    push(`- ảnh: evidence/${label}.png`);
    push(`- body: ${JSON.stringify(await bodySlice(page, 1800))}`);
    // đếm hàng bảng nếu có
    const rows = await page.locator('table tbody tr, [class*="table"] tr').count().catch(() => 0);
    push(`- ~số hàng bảng: ${rows}`);
  }

  // --- AI Studio via sidebar ---
  push(`## AI Studio`);
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const studioClicked = await clickNavText(page, 'AI Studio');
  push(`- click AI Studio: ${studioClicked}`);
  await page.waitForTimeout(2000);
  await shot(page, '30_ai_studio');
  push(`- URL: ${page.url()}`);
  push(`- body: ${JSON.stringify(await bodySlice(page, 2500))}`);

  // thử các tab/card trong AI Studio
  const studioLabels = ['Tạo ảnh', 'Tạo video', 'Tạo nhạc', 'Ảnh', 'Video', 'Nhạc', 'Image', 'Video gen', 'Soạn thảo'];
  for (const t of studioLabels) {
    const el = page.getByText(t, { exact: false }).first();
    if ((await el.count()) > 0) {
      const visible = await el.isVisible().catch(() => false);
      push(`- thấy text «${t}» visible=${visible}`);
    }
  }

  // --- Công cụ ---
  push(`## Công cụ`);
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded' });
  await clickNavText(page, 'Công cụ');
  await page.waitForTimeout(1500);
  await shot(page, '40_cong_cu');
  push(`- URL: ${page.url()}`);
  push(`- body: ${JSON.stringify(await bodySlice(page, 2500))}`);

  // --- Chat: Internet toggle ---
  push(`## Nút Internet trên chat`);
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const asst = page.locator('a[href*="/tro-chuyen/"]').first();
  if (await asst.count()) await asst.click();
  await page.waitForTimeout(1500);
  await shot(page, '50_chat_before_internet');

  const inet = page.getByRole('button', { name: /Internet/i }).first();
  push(`- Nút Internet count: ${await inet.count()}`);
  if (await inet.count()) {
    const before = await inet.getAttribute('aria-pressed').catch(() => null);
    const clsBefore = await inet.getAttribute('class').catch(() => '');
    push(`- trước click: aria-pressed=${before} class=${clsBefore}`);
    await inet.click();
    await page.waitForTimeout(800);
    await shot(page, '51_internet_toggled');
    const after = await inet.getAttribute('aria-pressed').catch(() => null);
    const clsAfter = await inet.getAttribute('class').catch(() => '');
    push(`- sau click: aria-pressed=${after} class=${clsAfter}`);
    push(`- body sau toggle: ${JSON.stringify(await bodySlice(page, 1200))}`);

    // Không gửi prompt tìm web thật (tránh side-effect / cost) — chỉ ghi control.
    // Optional: hover tooltip
    await inet.hover().catch(() => null);
    await page.waitForTimeout(500);
    await shot(page, '52_internet_hover');
  }

  // Đính kèm tài liệu — mở dialog xem accept
  const attach = page.getByRole('button', { name: /Đính kèm tài liệu/i }).first();
  if (await attach.count()) {
    await attach.click().catch(() => null);
    await page.waitForTimeout(800);
    await shot(page, '53_attach_dialog');
    const fileInput = page.locator('input[type="file"]');
    const accepts = [];
    const n = await fileInput.count();
    for (let i = 0; i < n; i++) {
      accepts.push(await fileInput.nth(i).getAttribute('accept'));
    }
    push(`## Đính kèm`);
    push(`- số input file: ${n}; accept=${JSON.stringify(accepts)}`);
    await page.keyboard.press('Escape').catch(() => null);
  }

  push(``);
  push(`## Tóm tắt quan sát sâu`);
  push(`- Danh mục có mục liên quan ảnh/nhạc: xem từng section + ảnh evidence/21_*`);
  push(`- AI Studio: evidence/30_ai_studio.png`);
  push(`- Internet: evidence/51_internet_toggled.png`);
  push(`- Không gửi prompt tạo ảnh/video/web trong lượt này (tránh cost); chỉ map UI.`);

  fs.writeFileSync(path.join(OUT, 'DEEP-REPORT.md'), log.join('\n'), 'utf8');
  push(`Đã ghi results/${RUN_ID}/DEEP-REPORT.md`);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
