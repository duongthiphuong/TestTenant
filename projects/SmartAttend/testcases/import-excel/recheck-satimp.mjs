/**
 * Recheck SATIMP cases that were Blocked / false Failed / tab-miss, then cleanup QA-AUTOTEST leftovers.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import XLSX from 'xlsx';
import ExcelJS from 'exceljs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '82883322';
const DATA = path.join(__dirname, 'testdata-20261222');
const OUT = path.join(__dirname, '../../results/import-satimp-20261222');
const EVID = path.join(OUT, 'evidence');

function loadCred() {
  const line = fs.readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: parts[1], pass: parts[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').fill(user);
  await page.locator('#AuthLoginPassword, input[name="LoginInput.Password"]').fill(pass);
  const localBtn = page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ });
  if (await localBtn.count()) await localBtn.first().click();
  else await page.locator('button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/, { timeout: 60000 });
  await page.waitForTimeout(800);
}

async function selectSchool(page) {
  const scope = page.locator('.ant-select:visible').first();
  if (!(await scope.count())) return;
  const current = ((await scope.innerText().catch(() => '')) || '');
  if (current.includes(SCHOOL)) return;
  await scope.click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option-content')
    .filter({ hasText: SCHOOL }).first();
  if (await opt.count()) {
    await opt.click();
    await page.waitForTimeout(900);
  } else await page.keyboard.press('Escape');
}

async function closeModal(page) {
  const huy = page.locator('.ant-modal button:visible').filter({ hasText: /^Hủy$/ });
  if (await huy.count()) await huy.first().click().catch(() => {});
  else await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(400);
}

async function waitTable(page) {
  await page.waitForTimeout(1500);
  await page.locator('.ant-spin-spinning').waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
}

async function search(page, kw) {
  const box = page.locator('input[placeholder*="Mã"], input[placeholder*="Tên"], input[placeholder*="họ tên"]').first();
  if (await box.count()) {
    await box.fill('');
    await box.fill(kw);
    const btn = page.locator('button:visible').filter({ hasText: /Tìm kiếm/ }).first();
    if (await btn.count()) await btn.click();
    await waitTable(page);
  }
  return page.evaluate((k) => {
    const rows = [...document.querySelectorAll('.ant-table-tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim());
    return { rows, hits: rows.filter((r) => r.includes(k)), body: document.body.innerText.slice(0, 500) };
  }, kw);
}

async function deleteHits(page, kw) {
  let n = 0;
  for (let i = 0; i < 6; i++) {
    await closeModal(page);
    const row = page.locator('.ant-table-tbody tr').filter({ hasText: kw }).first();
    if (!(await row.count())) break;
    const icon = row.locator('button[aria-label*="Xóa"], .anticon-delete').first();
    if (!(await icon.count())) break;
    await icon.click({ force: true });
    await page.waitForTimeout(400);
    const ok = page.locator('.ant-modal button:visible, .ant-popconfirm button:visible, .ant-popover button:visible')
      .filter({ hasText: /Xóa|Đồng ý|Xác nhận|OK/i }).last();
    if (await ok.count()) await ok.click();
    await waitTable(page);
    n += 1;
  }
  return n;
}

function readTpl(fp) {
  const wb = XLSX.readFile(fp, { cellStyles: true });
  const dataName = wb.SheetNames.find((n) => !/hướng dẫn/i.test(n)) || wb.SheetNames[0];
  const ws = wb.Sheets[dataName];
  const headers = (XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })[0] || []).map((h) => String(h || '').trim()).filter(Boolean);
  const yellow = [];
  headers.forEach((h, i) => {
    const addr = XLSX.utils.encode_cell({ r: 0, c: i });
    const rgb = String(ws[addr]?.s?.fgColor?.rgb || '').toUpperCase();
    if (rgb.includes('FFF4CC')) yellow.push(h);
  });
  const guide = wb.SheetNames.find((n) => /hướng dẫn/i.test(n));
  const guideRows = guide ? XLSX.utils.sheet_to_json(wb.Sheets[guide], { header: 1, defval: '' }) : [];
  return { headers, yellow, guideRows, dataName };
}

async function openTab(page, tab) {
  await page.goto(BASE + '/khai-bao/danh-muc', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await selectSchool(page);
  await page.getByRole('tab', { name: tab }).click();
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: new RegExp(`Thêm ${tab.toLowerCase()}|Thêm ${tab}`, 'i') }).first()
    .waitFor({ timeout: 10000 }).catch(() => {});
}

async function uploadWaitPreview(page, file) {
  await page.locator('button:visible').filter({ hasText: /Nhập Excel/i }).first().click();
  await page.waitForTimeout(500);
  await page.locator('input[type=file]').first().setInputFiles(file);
  const start = Date.now();
  let text = '';
  while (Date.now() - start < 12000) {
    text = await page.evaluate(() => {
      const dlg = [...document.querySelectorAll('.ant-modal, [role=dialog]')].find((d) => d.offsetParent);
      return dlg ? (dlg.innerText || '') : '';
    });
    if (/Tổng số dòng|Lỗi|không hợp lệ|Thiếu/i.test(text)) break;
    await page.waitForTimeout(500);
  }
  return text;
}

async function main() {
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await login(page, user, pass);
  const rec = {};

  // SATIMP_06 recheck template Lớp
  await openTab(page, 'Lớp');
  await page.locator('button:visible').filter({ hasText: /Nhập Excel/i }).first().click();
  await page.waitForTimeout(400);
  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.locator('.ant-modal button:visible').filter({ hasText: /Tải file mẫu/i }).first().click(),
  ]);
  const lopTpl = path.join(EVID, 'SATIMP_06-recheck-mau.xlsx');
  await dl.saveAs(lopTpl);
  await closeModal(page);
  rec.satimp06 = readTpl(lopTpl);
  await page.screenshot({ path: path.join(EVID, 'SATIMP_06-recheck.png'), fullPage: true });

  // leftovers
  await page.goto(BASE + '/khai-bao/khuon-mat', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await selectSchool(page);
  rec.hsMin = await search(page, 'QA-AUTOTEST-HS-MIN');
  rec.hsKhoi = await search(page, 'QA-AUTOTEST-HS-KHOI');
  rec.hsAllQa = await search(page, 'QA-AUTOTEST');

  await page.goto(BASE + '/khai-bao/nhan-vien', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await selectSchool(page);
  rec.nvMin = await search(page, 'QA-AUTOTEST-NV-MIN');
  rec.nvUpsert = await search(page, 'QA-AUTOTEST-NV-UPSERT');
  rec.nvAbc = await search(page, 'QA-AUTOTEST-NV-ABC');

  await openTab(page, 'Khối');
  rec.khoi = await page.evaluate(() => [...document.querySelectorAll('.ant-table-tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()));

  await page.goto(BASE + '/thiet-lap/ca', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await selectSchool(page);
  rec.ca = await page.evaluate(() => [...document.querySelectorAll('.ant-table-tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()));

  // recheck năm học date abc with longer wait
  await openTab(page, 'Năm học');
  rec.nhAbc = await uploadWaitPreview(page, path.join(DATA, 'nh-date-abc.xlsx'));
  await page.screenshot({ path: path.join(EVID, 'SATIMP_23-recheck.png'), fullPage: true });
  await closeModal(page);

  await openTab(page, 'Khối');
  rec.khoiFk = await uploadWaitPreview(page, path.join(DATA, 'khoi-fk-year.xlsx'));
  await page.screenshot({ path: path.join(EVID, 'SATIMP_26-recheck.png'), fullPage: true });
  await closeModal(page);
  rec.khoiNeg = await uploadWaitPreview(page, path.join(DATA, 'khoi-order-neg.xlsx'));
  await page.screenshot({ path: path.join(EVID, 'SATIMP_27-recheck.png'), fullPage: true });
  await closeModal(page);

  // cleanup leftovers
  await page.goto(BASE + '/khai-bao/khuon-mat', { waitUntil: 'domcontentloaded' });
  await selectSchool(page);
  rec.delHs = await deleteHits(page, 'QA-AUTOTEST');
  await page.goto(BASE + '/khai-bao/nhan-vien', { waitUntil: 'domcontentloaded' });
  await selectSchool(page);
  rec.delNv = await deleteHits(page, 'QA-AUTOTEST');
  await openTab(page, 'Khối');
  rec.delKhoi99 = await deleteHits(page, 'Khối 99');
  rec.delKhoiQa = await deleteHits(page, 'QA-AUTOTEST');
  await page.goto(BASE + '/thiet-lap/ca', { waitUntil: 'domcontentloaded' });
  await selectSchool(page);
  rec.delCa = await deleteHits(page, 'QA-AUTOTEST');

  rec.after = {};
  await page.goto(BASE + '/khai-bao/khuon-mat', { waitUntil: 'domcontentloaded' });
  await selectSchool(page);
  rec.after.hs = await search(page, 'QA-AUTOTEST');
  await page.goto(BASE + '/khai-bao/nhan-vien', { waitUntil: 'domcontentloaded' });
  await selectSchool(page);
  rec.after.nv = await search(page, 'QA-AUTOTEST');

  fs.writeFileSync(path.join(OUT, 'recheck.json'), JSON.stringify(rec, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    satimp06: rec.satimp06,
    hsMin: rec.hsMin.hits,
    hsKhoi: rec.hsKhoi.hits,
    hsAllQa: rec.hsAllQa.hits,
    nvMin: rec.nvMin.hits,
    nvUpsert: rec.nvUpsert.hits,
    nvAbc: rec.nvAbc.hits,
    khoi: rec.khoi,
    ca: rec.ca,
    nhAbc: rec.nhAbc.slice(0, 500),
    khoiFk: rec.khoiFk.slice(0, 500),
    khoiNeg: rec.khoiNeg.slice(0, 500),
    del: { hs: rec.delHs, nv: rec.delNv, khoi99: rec.delKhoi99, khoiQa: rec.delKhoiQa, ca: rec.delCa },
    after: rec.after,
  }, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
