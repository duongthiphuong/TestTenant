'use strict';
/** Sheet «Công cụ - Chỉ tiêu VH-XH» — Kỳ(4) + EG/ST/NEG; file Số liệu* */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-chi-tieu-vhxh.json');
const SHEET = 'Công cụ - Chỉ tiêu VH-XH';
const KY = ['Tự động', 'Tháng', 'Quý', 'Năm'];
const PRE = 'Đăng nhập user. File Số liệu các năm* (CC-SO-LIEU-01.xlsx). PASTE yêu cầu tuỳ chọn. Tiền tố QA-AUTOTEST-CC-VHXH. K-01/Q-LUM-33. D-06.';
const cases = []; let n = 0;
const id = () => `CVH_${String(++n).padStart(2, '0')}`;
const push = (r) => cases.push({ ...r, resultDev: '', actualResult: '' });
push({ group: 'UC-27 Chỉ tiêu VH-XH › [EG] Mở tool', id: id(), ref: 'UC-27', caseName: 'Mở «Phân tích & đề xuất chỉ tiêu VH-XH» — file* + Yêu cầu + Kỳ + CTA', priority: 'P0', prerequisites: PRE, testData: 'seed_key=phan-tich-chi-tieu-vhxh', steps: '1. /cong-cu → tool.\n2. Quan sát form.', expectedResult: 'Form đủ control. File bắt buộc. Không 404.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-27 Chỉ tiêu VH-XH › [EG] Mở tool', id: id(), ref: 'UC-27', caseName: 'Mặc định — chưa file, kết quả trống', priority: 'P1', prerequisites: 'Đã mở CVH_01.', testData: 'Không nhập', steps: '1. Làm mới.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả».', technique: 'CL', coverage: 'Happy path' });
for (const ky of KY) {
  push({
    group: 'UC-27 Chỉ tiêu VH-XH › [DT] Kỳ (file)', id: id(), ref: 'UC-27 DT',
    caseName: `Phân tích file — kỳ «${ky}»`,
    priority: ky === 'Tự động' ? 'P0' : 'P1', prerequisites: PRE,
    testData: `File=CC-SO-LIEU-01.xlsx. Kỳ=${ky}.`,
    steps: ['1. Mở tool.', '2. Upload; đợi quét.', `3. Kỳ: «${ky}».`, '4. Bấm «Phân tích».'].join('\n'),
    expectedResult: `Có kết quả. Kỳ «${ky}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
push({ group: 'UC-27 Chỉ tiêu VH-XH › [ST] Lịch sử', id: id(), ref: 'UC-27 CCH', caseName: 'Lịch sử sau một lần phân tích thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'File; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-27 Chỉ tiêu VH-XH › [EG] Negative', id: id(), ref: 'UC-27 NEG', caseName: 'Bấm Phân tích khi chưa chọn file*', priority: 'P1', prerequisites: 'Mở tool; chưa file.', testData: 'Không file', steps: '1. Không upload.\n2. Bấm Phân tích.', expectedResult: 'Không chạy thành công thiếu file*.', technique: 'EG', coverage: 'Negative' });
fs.writeFileSync(DRAFT, JSON.stringify({ sheet: SHEET, count: cases.length, cases }, null, 2));
(async () => {
  const wb = new ExcelJS.Workbook(); await wb.xlsx.readFile(XLSX);
  let ws = wb.getWorksheet(SHEET); if (ws) wb.removeWorksheet(ws.id); ws = wb.addWorksheet(SHEET);
  ws.addRow(['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế']);
  ws.getRow(1).font = { bold: true }; let last = null;
  for (const c of cases) {
    if (c.group !== last) { const gr = ws.addRow([c.group]); ws.mergeCells(gr.number, 1, gr.number, 12); gr.font = { bold: true, color: { argb: 'FFFFFFFF' } }; gr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } }; last = c.group; }
    ws.addRow([c.id, c.ref, c.caseName, c.priority, c.prerequisites, c.testData, c.steps, c.expectedResult, c.technique, c.coverage, '', '']).alignment = { wrapText: true, vertical: 'top' };
  }
  [12, 14, 48, 10, 36, 32, 48, 48, 10, 16, 14, 28].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  const tong = wb.getWorksheet('Tổng quan'); let found = false; let totalRow;
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes('Chỉ tiêu VH-XH')) { found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = ['Module U - Công cụ · Chỉ tiêu VH-XH', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
