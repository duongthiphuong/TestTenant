import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '00000000';
const OUT = path.join(ROOT, 'results', 'remeasure-v10-2026-12-21T10-28-17', 'evidence', 'V10');
const CODE = 'MS48944520';
const WANT = '02/12/2026';

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2] };
}

async function setDate(page, placeholder, want) {
  const inp = page.locator(`input[placeholder="${placeholder}"]`).first();
  for (let i = 0; i < 4; i++) {
    await inp.click({ force: true });
    await inp.fill('');
    await inp.fill(want);
    await inp.press('Enter').catch(() => {});
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(300);
    const val = await inp.inputValue();
    if (val.includes(want)) return val;
  }
  return inp.inputValue();
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1920, height: 1080 } });
await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
await page.waitForTimeout(600);
if (!/dashboard/i.test(page.url()) || !(await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

await page.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
if (await top.isVisible().catch(() => false)) {
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (!cur.includes(SCHOOL)) {
    await top.click();
    await page.waitForTimeout(350);
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
    await page.waitForTimeout(800);
  }
}

const startVal = await setDate(page, 'Ngày bắt đầu', WANT);
const endVal = await setDate(page, 'Ngày kết thúc', WANT);
const f = page.locator('input[placeholder*="Tìm"], input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
await f.fill(CODE);
await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
await page.waitForTimeout(1800);
await page.locator('.ant-table-content, .ant-table-body, .ant-table').evaluateAll((els) => {
  for (const el of els) el.scrollLeft = el.scrollWidth;
}).catch(() => {});
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(OUT, 'V10__history-times.png') });
const row = (await page.locator('.ant-table-tbody .ant-table-row').allInnerTexts())
  .map((t) => t.replace(/\s+/g, ' ').trim())
  .filter((t) => t.includes(CODE));
const dates = { start: startVal, end: endVal, startNow: await page.locator('input[placeholder="Ngày bắt đầu"]').inputValue(), endNow: await page.locator('input[placeholder="Ngày kết thúc"]').inputValue() };

await page.goto(`${BASE}/khai-bao/hoc-sinh`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const hsSearch = page.locator('input[placeholder*="Tìm"], input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
await hsSearch.fill('QA-AUTOTEST-MS');
await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
await page.waitForTimeout(1500);
const hsRows = (await page.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
await page.screenshot({ path: path.join(OUT, 'V10__cleanup-hs.png') });

await page.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const unmapText = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const leftover = {
  hsQa: hsRows.filter((t) => /QA-AUTOTEST-MS|MS48944520/.test(t)),
  unmapHasPin: unmapText.includes('74898653374'),
  unmapHasPrefix: unmapText.includes('QA-AUTOTEST-MS'),
};

const out = { dates, row, leftover, text: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400) };
fs.writeFileSync(path.join(OUT, 'history-times.json'), JSON.stringify({ dates, row, leftover }, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
if (!dates.startNow.includes(WANT) || !dates.endNow.includes(WANT)) process.exit(2);
if (!row.some((r) => r.includes('12:00:00') && /Muộn/.test(r))) process.exit(3);
if (leftover.hsQa.length || leftover.unmapHasPin) process.exit(4);
