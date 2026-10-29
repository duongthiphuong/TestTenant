import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require('exceljs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const XLSX = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
const BASE = 'https://ubmattran-caobang.ddns.net';

const updates = [
  {
    id: 'INT02_310',
    status: 'Passed',
    alias: 'QA-AUTOTEST-ban-tinh',
    thucTe: 'Ban dân chủ mở form tạo thủ công /admin/Petitions/CreateManual thành công (HTTP 200). Đã tạo hồ sơ test và cleanup sạch bằng soft-delete (isDeleted=true).',
    ghiChu: 'D-28 Q-MTTQ-96: Đã cấu hình địa bàn MTTQ tỉnh cho Ban dân chủ, tạo hồ sơ thủ công thành công.',
    bangChung: 'GET /admin/Petitions/CreateManual HTTP 200 · POST tạo hồ sơ HTTP 200 · POST soft-delete HTTP 204'
  },
  {
    id: 'INT02_322',
    status: 'Passed',
    alias: 'QA-AT-ubnd-tinh',
    thucTe: 'Nghiệm thu theo UI: UBND tỉnh không có nút «Nhập kết quả» hoặc «Sửa kết quả giải quyết» trên giao diện hồ sơ đã chuyển đi.',
    ghiChu: 'R-01 & R-02d: Nghiệm thu UI — đơn vị đã chuyển đi không có nút nhập/sửa kết quả.',
    bangChung: 'Mở hồ sơ: có nút «Nhập/Sửa kết quả» = false'
  },
  {
    id: 'INT02_324',
    status: 'Passed',
    alias: 'QA-AT-viewer-tinh',
    thucTe: 'Nghiệm thu theo UI: VIEWER_TINH mở chi tiết hồ sơ thành công (HTTP 200), trên UI không có nút «Nhập kết quả» hoặc «Sửa kết quả giải quyết».',
    ghiChu: 'R-10 & R-02d: Nghiệm thu UI — Viewer chỉ xem, không có nút nhập/sửa kết quả.',
    bangChung: 'GET /admin/Petitions/Detail/{id} HTTP 200 · hasNhapBtn = false'
  },
  {
    id: 'INT02_325',
    status: 'Passed',
    alias: 'QA-AT-songanh',
    thucTe: 'Nghiệm thu theo UI: Sở không có nút «Nhập kết quả» hoặc «Sửa kết quả giải quyết» đối với hồ sơ không thuộc đơn vị mình.',
    ghiChu: 'R-09 & R-02d: Nghiệm thu UI — Sở chỉ thao tác trên hồ sơ của mình, không có nút trên hồ sơ khác.',
    bangChung: 'Mở hồ sơ khác đơn vị: có nút «Nhập/Sửa kết quả» = false'
  }
];

console.log('1. Cập nhật Excel...');
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet('phân quyền');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const byId = new Map(updates.map((u) => [u.id, u]));
ws.eachRow((row) => {
  const id = txt(row.getCell(1).value).trim();
  const u = byId.get(id);
  if (u) {
    row.getCell(11).value = u.status;
    row.getCell(12).value = u.thucTe;
  }
});
await wb.xlsx.writeFile(XLSX);
console.log('  Đã lưu testcase_MTTQ.xlsx.');

console.log('2. Đẩy kết quả lên Google Sheet tab phân quyền...');
for (const u of updates) {
  const res = await ghiSheet('ghiKetQua', {
    chucNang: 'phân quyền',
    id: u.id,
    trangThai: u.status,
    moiTruong: BASE,
    taiKhoan: u.alias,
    ghiChu: u.ghiChu,
    bangChung: u.bangChung
  });
  console.log(`  Ghi ${u.id} -> ${u.status}: row ${res.row}`);
}

console.log('3. Lấy lại tổng quan Sheet sau cập nhật...');
const xem = await ghiSheet('xemSheet', { chucNang: 'phân quyền' });
console.log('====================================================');
console.log('TỔNG QUAN SHEET SAU KHI UNBLOCK HẾT:');
console.log(JSON.stringify(xem.dem, null, 2));
console.log('====================================================');
