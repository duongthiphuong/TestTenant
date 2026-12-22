import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
export const SCHOOL = '82883322';

export const SCREENS = {
  M03: { name: 'Trường học', path: '/thiet-lap/truong', tab: null, scoped: false },
  M05: { name: 'Khu vực điểm danh', path: '/thiet-lap/khu-vuc', tab: null, scoped: true },
  M07: { name: 'Học sinh', path: '/khai-bao/khuon-mat', tab: null, scoped: true },
  'M22-NH': { name: 'Năm học', path: '/khai-bao/danh-muc', tab: 'Năm học', scoped: true },
  'M22-KH': { name: 'Khối', path: '/khai-bao/danh-muc', tab: 'Khối', scoped: true },
  'M22-LOP': { name: 'Lớp', path: '/khai-bao/danh-muc', tab: 'Lớp', scoped: true },
  M23: { name: 'Thời gian điểm danh', path: '/thiet-lap/ca', tab: null, scoped: true },
  M24: { name: 'Ngày nghỉ', path: '/thiet-lap/lich-hoc', tab: 'Ngày nghỉ', scoped: true },
  M25: { name: 'Giáo viên/ nhân viên', path: '/khai-bao/nhan-vien', tab: null, scoped: true },
};

export function loadCred() {
  const line = fs.readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: parts[1], pass: parts[2] };
}

export async function login(page) {
  const { user, pass } = loadCred();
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

export async function selectSchool(page) {
  const scope = page.locator('header .ant-select, .ant-layout-header .ant-select, .ant-select:visible').first();
  if (!(await scope.count())) return;
  const current = (await scope.innerText().catch(() => '')) || '';
  if (current.includes(SCHOOL)) return;
  await scope.click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option-content')
    .filter({ hasText: SCHOOL }).first();
  if (await opt.count()) {
    await opt.click();
    await page.waitForTimeout(900);
  } else {
    await page.keyboard.press('Escape');
  }
}

export async function waitTableIdle(page) {
  await page.waitForTimeout(500);
  await page.locator('.ant-spin-spinning').first().waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(300);
}

export async function gotoScreen(page, id) {
  const s = SCREENS[id];
  await page.goto(BASE + s.path, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(900);
  if (s.scoped) await selectSchool(page);
  if (s.tab) {
    await page.getByRole('tab', { name: s.tab }).first().click();
    await page.waitForTimeout(800);
  }
  await waitTableIdle(page);
}

export async function closeModal(page) {
  const huy = page.locator('.ant-modal button:visible, [role=dialog] button:visible').filter({ hasText: /^Hủy$/ });
  if (await huy.count()) await huy.first().click().catch(() => {});
  else await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(400);
}

/** Lưới đang hiển thị ở tab/màn hiện tại (bảng visible cuối cùng). */
export async function readGrid(page) {
  return page.evaluate(() => {
    const tables = [...document.querySelectorAll('.ant-table')].filter((t) => t.offsetParent);
    const t = tables[tables.length - 1];
    if (!t) return { headers: [], rows: [], pager: '' };
    const headers = [...t.querySelectorAll('thead th')].map((th) => (th.innerText || '').trim());
    const rows = [...t.querySelectorAll('tbody tr.ant-table-row')].map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => (td.innerText || '').replace(/\s+/g, ' ').trim()));
    const pagerEl = [...document.querySelectorAll('.ant-pagination')].find((p) => p.offsetParent);
    const totalEl = [...document.querySelectorAll('.ant-pagination-total-text, [class*=total]')].find((p) => p.offsetParent);
    return { headers, rows, pager: (totalEl?.innerText || pagerEl?.innerText || '').replace(/\s+/g, ' ').trim() };
  });
}

export async function exportExcel(page, outPath) {
  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 30000 }),
    page.locator('button:visible').filter({ hasText: /Xuất Excel/i }).first().click(),
  ]);
  await dl.saveAs(outPath);
  return { file: outPath, suggested: dl.suggestedFilename() };
}

export function readXlsx(fp) {
  const wb = XLSX.readFile(fp, { cellStyles: true, cellNF: true, cellDates: false });
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false });
  const rawCells = {};
  for (const [addr, c] of Object.entries(ws)) {
    if (addr.startsWith('!')) continue;
    rawCells[addr] = { t: c.t, v: c.v, w: c.w, z: c.z };
  }
  return {
    sheets: wb.SheetNames,
    sheetName,
    headers: (matrix[0] || []).map((h) => String(h).trim()),
    rows: matrix.slice(1).filter((r) => r.some((v) => String(v).trim() !== '')),
    rawCells,
  };
}

export async function uploadAndPreview(page, filePath) {
  await page.locator('button:visible').filter({ hasText: /Nhập Excel/i }).first().click();
  await page.waitForTimeout(600);
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser', { timeout: 10000 }).catch(() => null),
    page.locator('.ant-modal button:visible').filter({ hasText: /Chọn file/i }).first().click().catch(() => {}),
  ]);
  if (chooser) await chooser.setFiles(filePath);
  else await page.locator('.ant-modal input[type=file], input[type=file]').first().setInputFiles(filePath);
  await page.locator('.ant-modal').filter({ hasText: 'Tổng số dòng' }).first().waitFor({ timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  const text = await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.ant-modal, [role=dialog]')].find((d) => d.offsetParent);
    return dlg ? dlg.innerText || '' : '';
  });
  const num = (label) => {
    const m = text.replace(/\n/g, ' ').match(new RegExp(label + '\\s*(\\d+)', 'i'));
    return m ? Number(m[1]) : null;
  };
  return {
    text,
    preview: { total: num('Tổng số dòng'), add: num('Thêm mới'), update: num('Cập nhật'), unchanged: num('Không đổi'), error: num('Lỗi') },
  };
}

export async function confirmImport(page) {
  const btn = page.locator('.ant-modal button:visible').filter({ hasText: /Nhập \d+ dòng|Nhập dữ liệu/i }).first();
  if (!(await btn.count()) || (await btn.isDisabled())) return false;
  await btn.click();
  await page.waitForTimeout(2500);
  await closeModal(page);
  return true;
}

export async function searchList(page, keyword) {
  const box = page.locator('input[placeholder*="Mã"], input[placeholder*="Tên"], input[placeholder*="tìm" i]').first();
  if (await box.count()) {
    await box.fill(keyword);
    const btn = page.locator('button:visible').filter({ hasText: /Tìm kiếm|^Lọc$/ }).first();
    if (await btn.count()) await btn.click();
    else await box.press('Enter');
    await waitTableIdle(page);
    await page.waitForTimeout(600);
  }
  return readGrid(page);
}

export async function clearSearch(page) {
  const btn = page.locator('button:visible').filter({ hasText: /Xóa lọc/ }).first();
  if (await btn.count()) {
    await btn.click();
    await waitTableIdle(page);
  }
}

/** Xóa mọi dòng chứa keyword trên lưới hiện tại; trả số dòng còn lại sau khi đọc lại. */
export async function deleteRows(page, keyword, { search = true } = {}) {
  if (search) await searchList(page, keyword);
  for (let i = 0; i < 30; i++) {
    const row = page.locator('.ant-table-tbody tr.ant-table-row:visible').filter({ hasText: keyword }).first();
    if (!(await row.count())) break;
    const icon = row.locator('.anticon-delete').first();
    if (await icon.count()) await icon.click();
    else await row.locator('button').last().click();
    await page.waitForTimeout(400);
    const ok = page.locator('.ant-modal button:visible, .ant-popconfirm button:visible, .ant-popover button:visible')
      .filter({ hasText: /^Xóa|Đồng ý|OK|Xác nhận/i }).last();
    if (await ok.count()) await ok.click();
    await page.waitForTimeout(900);
    await waitTableIdle(page);
  }
  const after = search ? await searchList(page, keyword) : await readGrid(page);
  return after.rows.filter((r) => r.join(' ').includes(keyword)).length;
}
