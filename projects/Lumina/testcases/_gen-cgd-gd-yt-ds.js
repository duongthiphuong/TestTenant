'use strict';
/** Sheet «Công cụ - BC GD-YT-DS» — Lĩnh vực(4)×Kỳ(4) + EG/ST/NEG; file Số liệu* */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-gd-yt-ds.json');
const SHEET = 'Công cụ - BC GD-YT-DS';
const DOM = ['Tự động', 'Giáo dục', 'Y tế', 'Dân số'];
const KY = ['Tự động', 'Tháng', 'Quý', 'Năm'];
const PRE = 'Đăng nhập user. File Số liệu* (CC-SO-LIEU-01.xlsx). Tiền tố QA-AUTOTEST-CC-GDYTDS. K-01/Q-LUM-33. D-06.';
const cases = []; let n = 0;
const id = () => `CGD_${String(++n).padStart(2, '0')}`;
const push = (r) => cases.push({ ...r, resultDev: '', actualResult: '' });
push({ group: 'UC-26 BC GD-YT-DS › [EG] Mở tool', id: id(), ref: 'UC-26', caseName: 'Mở «Báo cáo tình hình giáo dục – y tế – dân số» — file* + Lĩnh vực + Kỳ + CTA', priority: 'P0', prerequisites: PRE, testData: 'seed_key=bao-cao-giao-duc-y-te-dan-so', steps: '1. /cong-cu → tool.\n2. Quan sát form.', expectedResult: 'Form đủ control. File bắt buộc. Không 404.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-26 BC GD-YT-DS › [EG] Mở tool', id: id(), ref: 'UC-26', caseName: 'Mặc định — chưa file, kết quả trống', priority: 'P1', prerequisites: 'Đã mở CGD_01.', testData: 'Không nhập', steps: '1. Làm mới.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả».', technique: 'CL', coverage: 'Happy path' });
for (const dom of DOM) for (const ky of KY) {
  push({
    group: 'UC-26 BC GD-YT-DS › [DT] Lĩnh vực × Kỳ', id: id(), ref: 'UC-26 DT',
    caseName: `BC file — lĩnh vực «${dom}» · kỳ «${ky}»`,
    priority: dom === 'Tự động' && ky === 'Tự động' ? 'P0' : 'P1', prerequisites: PRE,
    testData: `File=CC-SO-LIEU-01.xlsx. Lĩnh vực=${dom}; Kỳ=${ky}.`,
    steps: ['1. Mở tool.', '2. Upload; đợi quét.', `3. Lĩnh vực: «${dom}».`, `4. Kỳ: «${ky}».`, '5. Bấm «Soạn báo cáo».'].join('\n'),
    expectedResult: `Có kết quả. LV «${dom}», Kỳ «${ky}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
push({ group: 'UC-26 BC GD-YT-DS › [ST] Lịch sử', id: id(), ref: 'UC-26 CCH', caseName: 'Lịch sử sau một lần soạn BC thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'File; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-26 BC GD-YT-DS › [EG] Negative', id: id(), ref: 'UC-26 NEG', caseName: 'Bấm Soạn báo cáo khi chưa chọn file Số liệu*', priority: 'P1', prerequisites: 'Mở tool; chưa file.', testData: 'Không file', steps: '1. Không upload.\n2. Bấm Soạn báo cáo.', expectedResult: 'Không chạy thành công thiếu file*.', technique: 'EG', coverage: 'Negative' });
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
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes('BC GD-YT-DS')) { found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = ['Module U - Công cụ · BC GD-YT-DS', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
