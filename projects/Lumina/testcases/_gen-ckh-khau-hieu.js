'use strict';
/** Sheet «Công cụ - Khẩu hiệu» — Phong cách(4)×Số lượng BVA(1/10/30) + EG/ST/NEG */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-khau-hieu.json');
const SHEET = 'Công cụ - Khẩu hiệu';
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Sáng tạo'];
const COUNTS = [1, 10, 30];
const PRE = 'Đăng nhập user. PASTE-KHAUHIEU-01 vào Chủ đề*. Không file (attachment tắt). Tiền tố QA-AUTOTEST-CC-KHAUHIEU. K-01/Q-LUM-33.';
const cases = [];
let n = 0;
const id = () => `CKH_${String(++n).padStart(2, '0')}`;
const push = (r) => cases.push({ ...r, resultDev: '', actualResult: '' });
push({ group: 'UC-22 Khẩu hiệu › [EG] Mở tool', id: id(), ref: 'UC-22', caseName: 'Mở «Tạo khẩu hiệu/thông điệp phong trào» — Chủ đề* + Số lượng + Phong cách + CTA', priority: 'P0', prerequisites: PRE, testData: 'seed_key=tao-khau-hieu', steps: '1. /cong-cu → Tạo khẩu hiệu.\n2. Quan sát form.', expectedResult: 'Form đủ control. Không 404. Không vùng upload.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-22 Khẩu hiệu › [EG] Mở tool', id: id(), ref: 'UC-22', caseName: 'Mặc định — chưa chủ đề, kết quả trống; Số lượng mặc định 10', priority: 'P1', prerequisites: 'Đã mở CKH_01.', testData: 'Không nhập', steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả». Số lượng=10 (nếu hiện).', technique: 'CL', coverage: 'Happy path' });
for (const style of STYLE) for (const count of COUNTS) {
  push({
    group: 'UC-22 Khẩu hiệu › [DT] Phong cách × Số lượng BVA', id: id(), ref: 'UC-22 DT',
    caseName: `Khẩu hiệu PASTE — PC «${style}» · SL ${count}`,
    priority: style === 'Tự động' && count === 10 ? 'P0' : 'P1', prerequisites: PRE,
    testData: `Chủ đề=PASTE-KHAUHIEU-01. Phong cách=${style}; Số lượng=${count}.`,
    steps: ['1. Mở tool.', '2. Dán PASTE-KHAUHIEU-01 vào Chủ đề*.', `3. Số lượng: ${count}.`, `4. Phong cách: «${style}».`, '5. Bấm «Tạo khẩu hiệu».'].join('\n'),
    expectedResult: `Có kết quả. PC «${style}», SL ${count}. [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
push({ group: 'UC-22 Khẩu hiệu › [ST] Lịch sử', id: id(), ref: 'UC-22 CCH', caseName: 'Lịch sử sau một lần tạo khẩu hiệu thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'PASTE-KHAUHIEU; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-22 Khẩu hiệu › [EG] Negative', id: id(), ref: 'UC-22 NEG', caseName: 'Bấm Tạo khẩu hiệu khi chưa nhập Chủ đề*', priority: 'P1', prerequisites: 'Mở tool; trống Chủ đề.', testData: 'Không chủ đề', steps: '1. Không nhập.\n2. Bấm Tạo khẩu hiệu.', expectedResult: 'Không chạy thành công thiếu Chủ đề*.', technique: 'EG', coverage: 'Negative' });
fs.writeFileSync(DRAFT, JSON.stringify({ sheet: SHEET, count: cases.length, cases }, null, 2));
(async () => {
  const wb = new ExcelJS.Workbook(); await wb.xlsx.readFile(XLSX);
  let ws = wb.getWorksheet(SHEET); if (ws) wb.removeWorksheet(ws.id); ws = wb.addWorksheet(SHEET);
  ws.addRow(['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế']);
  ws.getRow(1).font = { bold: true };
  let last = null;
  for (const c of cases) {
    if (c.group !== last) { const gr = ws.addRow([c.group]); ws.mergeCells(gr.number, 1, gr.number, 12); gr.font = { bold: true, color: { argb: 'FFFFFFFF' } }; gr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } }; last = c.group; }
    ws.addRow([c.id, c.ref, c.caseName, c.priority, c.prerequisites, c.testData, c.steps, c.expectedResult, c.technique, c.coverage, '', '']).alignment = { wrapText: true, vertical: 'top' };
  }
  [12, 14, 48, 10, 36, 32, 48, 48, 10, 16, 14, 28].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  const tong = wb.getWorksheet('Tổng quan'); let found = false; let totalRow;
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes('Khẩu hiệu')) { found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = ['Module U - Công cụ · Khẩu hiệu', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
