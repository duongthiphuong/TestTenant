'use strict';
/** Sheet «Công cụ - CT công tác» — file Kế hoạch* × Đầu ra(4) + EG/ST/NEG */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-ct-cong-tac.json');
const SHEET = 'Công cụ - CT công tác';
const OUT_TYPE = ['Tự động', 'Tổng hợp tiến độ', 'Cảnh báo chậm', 'Đề xuất điều phối'];
const PRE =
  'Đăng nhập user. File CC-CV-01.docx hoặc CC-SO-LIEU-01.xlsx (Kế hoạch*). D-06. Tiền tố QA-AUTOTEST-CC-CTCT. K-01/Q-LUM-33.';
const cases = [];
let n = 0;
const id = () => `CQC_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });
push({
  group: 'UC-17 QL chương trình CT › [EG] Mở tool',
  id: id(),
  ref: 'UC-17',
  caseName: 'Mở «Quản lý chương trình công tác» — Kế hoạch* + Đầu ra + CTA Tổng hợp',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=quan-ly-chuong-trinh-cong-tac',
  steps: '1. /cong-cu → Quản lý chương trình công tác.\n2. Quan sát form.',
  expectedResult: 'Form đủ control. File bắt buộc. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});
push({
  group: 'UC-17 QL chương trình CT › [EG] Mở tool',
  id: id(),
  ref: 'UC-17',
  caseName: 'Mặc định — chưa file, kết quả trống',
  priority: 'P1',
  prerequisites: 'Đã mở CQC_01.',
  testData: 'Không file',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định Đầu ra.',
  expectedResult: '«Chưa có kết quả». Đầu ra mặc định Tự động.',
  technique: 'CL',
  coverage: 'Happy path',
});
const G = 'UC-17 QL chương trình CT › [DT] File × Đầu ra (đủ 4)';
for (const out of OUT_TYPE) {
  push({
    group: G,
    id: id(),
    ref: 'UC-17 DT',
    caseName: `Tổng hợp từ CC-CV-01.docx — đầu ra «${out}»`,
    priority: out === 'Tự động' ? 'P0' : 'P1',
    prerequisites: PRE,
    testData: `File CC-CV-01.docx. Đầu ra=${out}.`,
    steps: ['1. Mở tool.', '2. Upload CC-CV-01.docx; chờ quét.', `3. Đầu ra: «${out}».`, '4. Bấm «Tổng hợp».'].join('\n'),
    expectedResult: `CTA chạy; có kết quả. Đầu ra «${out}». [PENDING Q-LUM-33].`,
    technique: 'DT',
    coverage: 'Combination',
  });
}
push({
  group: 'UC-17 QL chương trình CT › [ST] Lịch sử',
  id: id(),
  ref: 'UC-17 CCH',
  caseName: 'Lịch sử sau một lần tổng hợp thành công',
  priority: 'P0',
  prerequisites: 'Đã có 1 lần DT thành công.',
  testData: 'CC-CV-01; Đầu ra Tự động',
  steps: '1. Chạy một lần.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});
push({
  group: 'UC-17 QL chương trình CT › [EG] Negative',
  id: id(),
  ref: 'UC-17 NEG',
  caseName: 'Bấm Tổng hợp khi chưa chọn Kế hoạch*',
  priority: 'P1',
  prerequisites: 'Mở tool; không file.',
  testData: 'Không file',
  steps: '1. Không upload.\n2. Bấm Tổng hợp.',
  expectedResult: 'Không chạy thành công thiếu file.',
  technique: 'EG',
  coverage: 'Negative',
});
fs.writeFileSync(DRAFT, JSON.stringify({ sheet: SHEET, count: cases.length, cases }, null, 2));
(async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  let ws = wb.getWorksheet(SHEET);
  if (ws) wb.removeWorksheet(ws.id);
  ws = wb.addWorksheet(SHEET);
  ws.addRow([
    'ID',
    'Requirement / Rule Ref',
    'Tên Test Case (scenario)',
    'Độ ưu tiên',
    'Điều kiện tiên quyết',
    'Test Data',
    'Các bước thực hiện',
    'Kết quả mong đợi',
    'Kỹ thuật',
    'Coverage Category',
    'Kết quả Dev',
    'Kết quả thực tế',
  ]);
  ws.getRow(1).font = { bold: true };
  let last = null;
  for (const c of cases) {
    if (c.group !== last) {
      const gr = ws.addRow([c.group]);
      ws.mergeCells(gr.number, 1, gr.number, 12);
      gr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      gr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } };
      last = c.group;
    }
    const r = ws.addRow([
      c.id,
      c.ref,
      c.caseName,
      c.priority,
      c.prerequisites,
      c.testData,
      c.steps,
      c.expectedResult,
      c.technique,
      c.coverage,
      '',
      '',
    ]);
    r.alignment = { wrapText: true, vertical: 'top' };
  }
  [12, 14, 48, 10, 36, 32, 48, 48, 10, 16, 14, 28].forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });
  const tong = wb.getWorksheet('Tổng quan');
  let found = false;
  tong.eachRow((row, i) => {
    if (i === 1) return;
    if (String(row.getCell(1).value || '').includes('CT công tác')) {
      found = true;
      row.getCell(2).value = cases.length;
      row.getCell(6).value = cases.length;
      row.getCell(7).value = '0% (chưa chạy)';
    }
  });
  if (!found) {
    let totalRow;
    tong.eachRow((row, i) => {
      if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i;
    });
    const line = [
      'Module R - Công cụ · CT công tác',
      cases.length,
      0,
      0,
      0,
      cases.length,
      '0% (chưa chạy)',
      '[DT], [EG], [CL], [ST]',
      'UAT lumina-qctechnology.ddns.me',
    ];
    if (totalRow) tong.spliceRows(totalRow, 0, line);
    else tong.addRow(line);
  }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
