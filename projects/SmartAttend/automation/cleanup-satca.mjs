/** Dọn QA-AUTOTEST-CA-* trên /thiet-lap/ca — quét từng trường trong topbar. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', `cleanup-satca-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: p[1], pass: p[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  await page.waitForURL(/authserver-qctech/i, { timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function dismissOverlays(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.evaluate(() => {
    document.querySelectorAll('.ant-select-dropdown').forEach((el) => el.remove());
  }).catch(() => {});
}

async function listSchoolOptions(page) {
  const top = page.locator('.ant-layout-header .ant-select, .ant-pro-global-header .ant-select, header .ant-select').first();
  const sel = (await top.isVisible().catch(() => false)) ? top : page.locator('.ant-select').first();
  await sel.click();
  await page.waitForTimeout(500);
  const opts = page.locator('.ant-select-dropdown:visible .ant-select-item-option');
  const n = await opts.count();
  const labels = [];
  for (let i = 0; i < n; i++) {
    const t = (await opts.nth(i).innerText()).replace(/\s+/g, ' ').trim();
    if (t && !/Tất cả/i.test(t)) labels.push(t);
  }
  await page.keyboard.press('Escape').catch(() => {});
  return labels;
}

async function pickSchool(page, label) {
  await dismissOverlays(page);
  const top = page.locator('.ant-layout-header .ant-select, .ant-pro-global-header .ant-select, header .ant-select').first();
  const sel = (await top.isVisible().catch(() => false)) ? top : page.locator('.ant-select').first();
  await sel.click({ force: true });
  await page.waitForTimeout(500);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: label }).first();
  if (!(await opt.isVisible({ timeout: 5000 }).catch(() => false))) {
    // gõ lọc nếu dropdown dài
    const inp = page.locator('.ant-select-dropdown:visible input, .ant-select-focused input').first();
    if (await inp.isVisible().catch(() => false)) {
      await inp.fill(label.slice(0, 20));
      await page.waitForTimeout(400);
    }
  }
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: label }).first()
    .click({ force: true, timeout: 10000 });
  await page.waitForTimeout(1000);
}

async function deleteInCurrentScope(page, deleted, failed) {
  const search = page.getByPlaceholder(/Tìm|tìm kiếm/i).first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill('QA-AUTOTEST-CA');
    await page.locator('button').filter({ hasText: /Tìm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1000);
  }
  for (let round = 0; round < 25; round++) {
    await dismissOverlays(page);
    const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-CA/ }).first();
    if (!(await row.isVisible().catch(() => false))) break;
    const label = (await row.innerText()).replace(/\s+/g, ' ').trim().slice(0, 100);
    const before = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-CA/ }).count();
    await row.locator('button[aria-label="Xóa"]').first().click({ force: true });
    await page.waitForTimeout(500);
    const ok = page.locator('.ant-popconfirm button, .ant-popover-buttons button')
      .filter({ hasText: /Đồng ý|Xác nhận|OK|Yes|Xóa/i }).last();
    if (await ok.isVisible().catch(() => false)) await ok.click({ force: true });
    else await page.getByRole('button', { name: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click({ force: true }).catch(() => {});
    await page.waitForTimeout(1400);
    const after = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-CA/ }).count();
    if (after >= before) {
      failed.push(label);
      console.log('FAIL_SAME_COUNT', label, before, after);
      if (failed.filter((x) => x === label).length >= 2) break;
      continue;
    }
    deleted.push(label);
    console.log('deleted', label, `${before}->${after}`);
  }
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } })).newPage();
await login(page, cred.user, cred.pass);
await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
if (!/thiet-lap\/ca/i.test(page.url())) {
  console.error('NAV_FAIL', page.url());
  process.exit(2);
}

const schools = await listSchoolOptions(page);
console.log('schools', schools);
const deleted = [];
const failed = [];
await page.screenshot({ path: path.join(OUT, 'before.png') });

for (const school of schools) {
  console.log('scope', school);
  try {
    await pickSchool(page, school);
  } catch (e) {
    console.warn('skip_scope', school, e.message.slice(0, 80));
    await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(1200);
    continue;
  }
  await dismissOverlays(page);
  await deleteInCurrentScope(page, deleted, failed);
}

await page.screenshot({ path: path.join(OUT, 'after.png') });
let remain = 0;
for (const school of schools) {
  try {
    await pickSchool(page, school);
  } catch {
    continue;
  }
  const search = page.getByPlaceholder(/Tìm|tìm kiếm/i).first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill('QA-AUTOTEST-CA');
    await page.locator('button').filter({ hasText: /Tìm/i }).first().click().catch(() => {});
    await page.waitForTimeout(800);
  }
  remain += await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-CA/ }).count();
}

const summary = { deleted: deleted.length, remain, failed: failed.length, schools, samples: deleted.slice(0, 15), out: OUT };
fs.writeFileSync(path.join(OUT, 'CLEANUP.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
await browser.close();
process.exit(remain > 0 ? 1 : 0);
