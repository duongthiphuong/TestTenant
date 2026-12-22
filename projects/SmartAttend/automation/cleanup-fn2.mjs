/** Dọn sót QA-AUTOTEST-FN2 / FN2HS trên trường 00000000. Không đụng fixture lịch sử. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN_ID = `fn-cleanup-fn2-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}

async function waitReady(page, minLen = 160) {
  for (let i = 0; i < 40; i++) {
    const spin = await page.locator('.ant-spin-spinning').count().catch(() => 0);
    const t = await pageText(page);
    if (spin === 0 && t.length >= minLen && !/Đang tải danh sách|^Đang tải/.test(t)) return t;
    await page.waitForTimeout(400);
  }
  return pageText(page);
}

async function waitKvTable(page) {
  await waitReady(page);
  await page.locator('.ant-table').first().waitFor({ timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(1800);
  for (let i = 0; i < 20; i++) {
    const t = await pageText(page);
    const rows = await page.locator('.ant-table-tbody tr').count().catch(() => 0);
    if (/QA-AUTOTEST-FN2/.test(t) || (/Chưa có khu vực/.test(t) && rows <= 1)) return t;
    await page.waitForTimeout(400);
  }
  return pageText(page);
}

async function gotoSafe(page, url) {
  for (let i = 0; i < 4; i++) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      return;
    } catch (e) {
      if (i === 3) throw e;
      await page.waitForTimeout(800);
    }
  }
}

async function login(page, cred) {
  await gotoSafe(page, `${BASE}/dashboard`).catch(() => {});
  await page.waitForTimeout(800);
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await gotoSafe(page, BASE);
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await gotoSafe(page, `${BASE}/dashboard`);
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes('00000000')) return;
  await top.click({ force: true });
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: '00000000' }).first().click({ force: true });
  await page.waitForTimeout(900);
}

async function confirmDelete(page) {
  const pop = page.locator('.ant-popconfirm:visible, .ant-popover:visible, .ant-modal:visible').last();
  const btn = pop.locator('button').filter({ hasText: /Xóa|Đồng ý|Xác nhận|OK|Có/i }).last();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click({ force: true });
    await page.waitForTimeout(1200);
    return true;
  }
  const any = page.locator('button').filter({ hasText: /^(Xóa|Đồng ý|Xác nhận)$/ }).last();
  if (await any.isVisible().catch(() => false)) {
    await any.click({ force: true });
    await page.waitForTimeout(1200);
    return true;
  }
  return false;
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'dọn FN2' });
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } })).newPage();
const report = { vt, hs: [], kv: [] };

await login(page, cred);
await pickSchool(page);

await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
await waitReady(page);
await pickSchool(page);
await waitReady(page);
for (let i = 0; i < 10; i++) {
  const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-FN2|FN2HS/ }).first();
  if (!(await row.isVisible().catch(() => false))) break;
  report.hs.push((await row.innerText()).replace(/\s+/g, ' ').slice(0, 80));
  await row.locator('button').last().click({ force: true });
  await page.waitForTimeout(400);
  await confirmDelete(page);
  await waitReady(page);
}
await page.screenshot({ path: path.join(EVID, 'hs.png') });
report.hsRemain = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: /QA-AUTOTEST-FN2|FN2HS/ }).count();

await page.goto(`${BASE}/thiet-lap/khu-vuc`, { waitUntil: 'domcontentloaded' });
await waitKvTable(page);
await pickSchool(page);
await waitKvTable(page);
for (let i = 0; i < 10; i++) {
  await waitKvTable(page);
  const row = page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2/ }).first();
  if (!(await row.isVisible().catch(() => false))) break;
  report.kv.push((await row.innerText()).replace(/\s+/g, ' ').slice(0, 80));
  const trash = row.locator('button').last();
  await trash.click({ force: true });
  await page.waitForTimeout(500);
  const confirmed = await confirmDelete(page);
  report.kvConfirm = report.kvConfirm || [];
  report.kvConfirm.push(confirmed);
  await page.goto(`${BASE}/thiet-lap/khu-vuc`, { waitUntil: 'domcontentloaded' });
  await waitKvTable(page);
  await pickSchool(page);
  await waitKvTable(page);
}
await waitKvTable(page);
await page.screenshot({ path: path.join(EVID, 'kv.png') });
report.kvRemain = await page.locator('.ant-table-tbody tr').filter({ hasText: /QA-AUTOTEST-FN2/ }).count();
report.kvText = (await pageText(page)).slice(0, 300);

await browser.close();
fs.writeFileSync(path.join(OUT, 'CLEANUP.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(OUT, 'CLEANUP.md'), `# Dọn FN2\n\n${khoiMarkdown(vt)}\n\n\`\`\`json\n${JSON.stringify(report, null, 2)}\n\`\`\`\n`);
console.log(JSON.stringify({ out: OUT, hsRemain: report.hsRemain, kvRemain: report.kvRemain, hs: report.hs, kv: report.kv }, null, 2));
if (report.hsRemain || report.kvRemain) process.exitCode = 2;
