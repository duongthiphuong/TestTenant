'use strict';
/** Sheet «Công cụ - BC công tác» — Độ dài(4)×Định dạng(4) + EG/ST/NEG */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-bc-cong-tac.json');
const SHEET = 'Công cụ - BC công tác';
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];
const FMT = ['Tự động', 'Danh sách', 'Bảng', 'Đoạn văn'];
const PRE = 'Đăng nhập user. PASTE-BCCI-01 vào Nội dung*. File nguồn tuỳ chọn. Tiền tố QA-AUTOTEST-CC-BCCI. K-01/Q-LUM-33.';
const cases = [];
let n = 0;
const id = () => `CBC_${String(++n).padStart(2, '0')}`;
const push = (r) => cases.push({ ...r, resultDev: '', actualResult: '' });
push({ group: 'UC-20 Soạn BC công tác › [EG] Mở tool', id: id(), ref: 'UC-20', caseName: 'Mở «Soạn báo cáo công tác» — Nội dung* + Độ dài + Định dạng + CTA', priority: 'P0', prerequisites: PRE, testData: 'seed_key=soan-bao-cao-cong-tac', steps: '1. /cong-cu → Soạn báo cáo công tác.\n2. Quan sát form.', expectedResult: 'Form đủ control. Không 404.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-20 Soạn BC công tác › [EG] Mở tool', id: id(), ref: 'UC-20', caseName: 'Mặc định — chưa nội dung, kết quả trống', priority: 'P1', prerequisites: 'Đã mở CBC_01.', testData: 'Không nhập', steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả».', technique: 'CL', coverage: 'Happy path' });
for (const len of LEN) for (const fmt of FMT) {
  push({
    group: 'UC-20 Soạn BC công tác › [DT] Độ dài × Định dạng (đủ 16)', id: id(), ref: 'UC-20 DT',
    caseName: `Soạn từ PASTE-BCCI — ĐD «${len}» · ĐF «${fmt}»`,
    priority: len === 'Tự động' && fmt === 'Tự động' ? 'P0' : 'P1', prerequisites: PRE,
    testData: `Nội dung=PASTE-BCCI-01. Độ dài=${len}; Định dạng=${fmt}.`,
    steps: ['1. Mở tool.', '2. Dán PASTE-BCCI-01.', `3. Độ dài: «${len}».`, `4. Định dạng: «${fmt}».`, '5. Bấm «Soạn báo cáo».'].join('\n'),
    expectedResult: `Có kết quả. ĐD «${len}», ĐF «${fmt}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
push({ group: 'UC-20 Soạn BC công tác › [ST] Lịch sử', id: id(), ref: 'UC-20 CCH', caseName: 'Lịch sử sau một lần soạn BC thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'PASTE-BCCI; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-20 Soạn BC công tác › [EG] Negative', id: id(), ref: 'UC-20 NEG', caseName: 'Bấm Soạn báo cáo khi chưa nhập Nội dung*', priority: 'P1', prerequisites: 'Mở tool; trống nội dung.', testData: 'Không nội dung', steps: '1. Không nhập.\n2. Bấm Soạn báo cáo.', expectedResult: 'Không chạy thành công thiếu nội dung*.', technique: 'EG', coverage: 'Negative' });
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
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes('BC công tác')) { found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = ['Module U - Công cụ · BC công tác', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
