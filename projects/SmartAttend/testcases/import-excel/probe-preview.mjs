/**
 * Probe import preview + catalog values. Mutates only a QA-AUTOTEST canary then deletes if created.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(__dirname, 'discover-20261222');
const SCHOOL = '82883322';

function loadCred() {
  const line = fs.readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: parts[1], pass: parts[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });
  await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').fill(user);
  await page.locator('#AuthLoginPassword, input[name="LoginInput.Password"]').fill(pass);
  const localBtn = page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ });
  if (await localBtn.count()) await localBtn.first().click();
  else await page.locator('button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/, { timeout: 60000 });
  await page.waitForTimeout(1000);
}

async function selectSchool(page, code) {
  const scope = page.locator('.ant-select:visible').first();
  if (!(await scope.count())) return false;
  const current = (await scope.innerText().catch(() => '')) || '';
  if (current.includes(code)) return true;
  await scope.click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option-content')
    .filter({ hasText: code }).first();
  if (await opt.count()) {
    await opt.click();
    await page.waitForTimeout(1000);
    return true;
  }
  await page.keyboard.press('Escape');
  return false;
}

function writeHsFile(fp, rows) {
  const headers = ['Mã học sinh', 'Họ tên', 'Năm sinh', 'Mã trường', 'Năm học', 'Khối', 'Lớp', 'Mã CSDLN'];
  const aoa = [headers, ...rows];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'Học sinh');
  XLSX.writeFile(wb, fp);
}

async function dumpTable(page) {
  return page.evaluate(() => {
    const headers = [...document.querySelectorAll('.ant-table-thead th')].map((th) => (th.innerText || '').replace(/\s+/g, ' ').trim());
    const rows = [...document.querySelectorAll('.ant-table-tbody tr')].slice(0, 15).map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => (td.innerText || '').replace(/\s+/g, ' ').trim()),
    );
    return { headers, rows, pager: (document.body.innerText.match(/Tổng\s+\d+|Hiển thị[^\n]+/) || [])[0] || '' };
  });
}

async function main() {
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await login(page, user, pass);

  const catalog = {};

  await page.goto(BASE + '/khai-bao/danh-muc', { waitUntil: 'networkidle', timeout: 60000 });
  await selectSchool(page, SCHOOL);
  await page.waitForTimeout(800);
  catalog.namHoc = await dumpTable(page);
  await page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: 'Khối' }).first().click();
  await page.waitForTimeout(800);
  catalog.khoi = await dumpTable(page);
  await page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: 'Lớp' }).first().click();
  await page.waitForTimeout(800);
  catalog.lop = await dumpTable(page);

  await page.goto(BASE + '/thiet-lap/truong', { waitUntil: 'networkidle', timeout: 60000 });
  catalog.truong = await dumpTable(page);

  await page.goto(BASE + '/khai-bao/khuon-mat', { waitUntil: 'networkidle', timeout: 60000 });
  await selectSchool(page, SCHOOL);
  catalog.hocSinh = await dumpTable(page);

  // class dropdown options
  await page.locator('button:visible').filter({ hasText: 'Thêm mới' }).first().click();
  await page.waitForTimeout(600);
  const lopSelect = page.locator('.ant-modal .ant-select').filter({ hasText: /Chọn lớp|Lớp/ }).last();
  // click Lớp select by label
  await page.locator('.ant-modal .ant-form-item').filter({ hasText: 'Lớp' }).locator('.ant-select').click();
  await page.waitForTimeout(500);
  catalog.lopOptions = await page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option-content').allInnerTexts();
  await page.keyboard.press('Escape');
  await page.locator('.ant-modal button').filter({ hasText: 'Hủy' }).click().catch(() => {});

  const canary = path.join(OUT, 'canary-hs.xlsx');
  writeHsFile(canary, [['QA-AUTOTEST-HS-CANARY', 'QA AUTOTEST Canary', '2012', SCHOOL, '2026-2027', '', 'Lớp 12D2', '']]);

  await page.locator('button:visible').filter({ hasText: 'Nhập Excel' }).first().click();
  await page.waitForTimeout(600);
  const fileInput = page.locator('input[type=file]');
  catalog.fileInputCount = await fileInput.count();
  catalog.fileAccept = catalog.fileInputCount ? await fileInput.first().getAttribute('accept') : null;
  await fileInput.first().setInputFiles(canary);
  await page.waitForTimeout(2500);
  catalog.previewText = await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.ant-modal, [role=dialog]')].find((d) => d.offsetParent);
    return dlg ? (dlg.innerText || '').slice(0, 4000) : document.body.innerText.slice(0, 2000);
  });
  catalog.previewButtons = await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.ant-modal, [role=dialog]')].find((d) => d.offsetParent);
    return dlg ? [...dlg.querySelectorAll('button')].map((b) => (b.innerText || '').trim()) : [];
  });
  await page.screenshot({ path: path.join(OUT, 'canary-preview.png'), fullPage: true });

  // invalid preview
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const bad = path.join(OUT, 'canary-hs-bad.xlsx');
  writeHsFile(bad, [['', '', 'abc', '00000000', '', '', '', '']]);
  await page.locator('button:visible').filter({ hasText: 'Nhập Excel' }).first().click();
  await page.waitForTimeout(500);
  await page.locator('input[type=file]').first().setInputFiles(bad);
  await page.waitForTimeout(2500);
  catalog.badPreviewText = await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.ant-modal, [role=dialog]')].find((d) => d.offsetParent);
    return dlg ? (dlg.innerText || '').slice(0, 4000) : document.body.innerText.slice(0, 2000);
  });
  await page.screenshot({ path: path.join(OUT, 'canary-bad-preview.png'), fullPage: true });

  fs.writeFileSync(path.join(OUT, 'catalog.json'), JSON.stringify(catalog, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    namHoc: catalog.namHoc,
    khoi: catalog.khoi,
    lop: catalog.lop,
    lopOptions: catalog.lopOptions,
    fileAccept: catalog.fileAccept,
    previewButtons: catalog.previewButtons,
    preview: catalog.previewText,
    bad: catalog.badPreviewText,
  }, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
