/**
 * Dọn SATCK: máy giả lập QA-AUTOTEST-CK / serial CK* + TB/ca/HS/PIN web cùng prefix.
 * Không đụng SenseFace 1/2, serial 123, hay ca/HS sẵn có của trường.
 * node projects/SmartAttend/automation/cleanup-satck.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '00000000';
const OUT = path.join(ROOT, 'results', `cleanup-satck-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}

async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(600);
  if (/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return;
  await top.click();
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
}

async function loginTerm(page, key) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(page.url())) {
    await page.locator('#Key').fill(key);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await page.waitForTimeout(1200);
}

async function listQaTerm(page) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  return page.evaluate(() => [...document.querySelectorAll('table tbody tr')]
    .map((tr) => tr.innerText.replace(/\s+/g, ' ').trim())
    .filter((t) => /QA-AUTOTEST-CK/i.test(t)));
}

async function deleteQaMachines(page) {
  const deleted = [];
  for (let i = 0; i < 15; i++) {
    const left = await listQaTerm(page);
    if (!left.length) break;
    const link = page.locator('a').filter({ hasText: /QA-AUTOTEST-CK/ }).first();
    if (!(await link.isVisible().catch(() => false))) break;
    const name = (await link.innerText()).trim();
    await link.click();
    await page.waitForTimeout(1000);
    await page.locator('button.dropdown-toggle').last().click();
    await page.waitForTimeout(400);
    const del = page.locator('.dropdown-item, a, button').filter({ hasText: /^Xóa máy$/ }).first();
    await del.click();
    await page.waitForTimeout(400);
    const conf = page.locator('.modal.show button, button.btn-danger, button').filter({ hasText: /Xóa|Đồng ý|OK|Xác nhận/i }).last();
    if (await conf.isVisible().catch(() => false)) await conf.click();
    await page.waitForTimeout(1500);
    deleted.push(name);
  }
  return { deleted, remain: await listQaTerm(page) };
}

async function searchPrefix(page, prefix) {
  const search = page.locator('.ant-pro-table-search input, form input[placeholder*="Tìm"], input[placeholder*="Mã"], input[placeholder*="Tìm"]').first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill(prefix);
    await page.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1000);
  }
}

async function sweepWebList(page, url, prefix) {
  await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await pickSchool(page);
  const deleted = [];
  for (let i = 0; i < 40; i++) {
    await searchPrefix(page, prefix);
    const row = page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: prefix }).first();
    if (!(await row.isVisible().catch(() => false))) break;
    const label = (await row.innerText()).replace(/\s+/g, ' ').slice(0, 90);
    const delBtn = row.locator('button[aria-label="Xóa"]').first();
    if (await delBtn.isVisible().catch(() => false)) await delBtn.click({ force: true });
    else await row.locator('button').last().click({ force: true });
    await page.waitForTimeout(400);
    await page.locator('.ant-popconfirm button, .ant-popover button, .ant-modal button')
      .filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa|Gán/i }).last().click({ force: true }).catch(() => {});
    await page.waitForTimeout(1200);
    deleted.push(label);
  }
  await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await pickSchool(page);
  await searchPrefix(page, prefix);
  const remain = await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: prefix }).count();
  return { deleted, remain };
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const web = await ctx.newPage();
const term = await ctx.newPage();
const report = {};

try {
  await loginTerm(term, cred.termKey);
  report.term = await deleteQaMachines(term);
  await term.screenshot({ path: path.join(OUT, 'term-after.png') });

  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);
  report.unmap = await sweepWebList(web, '/khai-bao/chua-anh-xa', 'CK');
  report.hs = await sweepWebList(web, '/khai-bao/khuon-mat', 'QA-AUTOTEST-CK');
  report.ca = await sweepWebList(web, '/thiet-lap/ca', 'QA-AUTOTEST-CK');
  report.tb = await sweepWebList(web, '/thiet-lap/thiet-bi', 'QA-AUTOTEST-CK');
  report.tbSerial = { deleted: [], remain: 0 };
  for (let i = 0; i < 20; i++) {
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1500);
    await pickSchool(web);
    const rows = web.locator('.ant-table-tbody .ant-table-row');
    const n = await rows.count();
    let hit = null;
    let label = '';
    for (let r = 0; r < n; r++) {
      const txt = (await rows.nth(r).innerText()).replace(/\s+/g, ' ');
      if (/\bCK\d{10}\b/.test(txt) || /QA-AUTOTEST-CK/.test(txt)) { hit = rows.nth(r); label = txt.slice(0, 90); break; }
    }
    if (!hit) break;
    const delBtn = hit.locator('button[aria-label="Xóa"]').first();
    if (await delBtn.isVisible().catch(() => false)) await delBtn.click({ force: true });
    else await hit.locator('button').last().click({ force: true });
    await web.waitForTimeout(400);
    await web.locator('.ant-popconfirm button, .ant-popover button, .ant-modal button')
      .filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click({ force: true }).catch(() => {});
    await web.waitForTimeout(1200);
    report.tbSerial.deleted.push(label);
  }
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1500);
  await pickSchool(web);
  const left = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .filter((t) => /\bCK\d{10}\b/.test(t) || /QA-AUTOTEST-CK/.test(t));
  report.tbSerial.remain = left.length;
  await web.screenshot({ path: path.join(OUT, 'web-tb-after.png') });
} catch (e) {
  report.error = String(e.stack || e);
  console.error(report.error);
}

fs.writeFileSync(path.join(OUT, 'CLEANUP.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ out: OUT, report }, null, 2));
await browser.close();
const remain = (report.term?.remain || []).length
  + (report.hs?.remain || 0) + (report.ca?.remain || 0) + (report.tb?.remain || 0)
  + (report.tbSerial?.remain || 0);
if (remain) process.exitCode = 2;
