'use strict';
/** Sheet «Công cụ - TH KT-XH» — file* × Kỳ(4) × Độ dài(4) + EG/ST/NEG */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-th-ktxh.json');
const SHEET = 'Công cụ - TH KT-XH';
const PERIOD = ['Tự động', 'Tháng', 'Quý', 'Năm'];
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];
const PRE =
  'Đăng nhập user. File CC-SO-LIEU-01.xlsx (Nguồn số liệu*). D-06 chờ quét. Tiền tố QA-AUTOTEST-CC-THKTXH. K-01/Q-LUM-33.';
const cases = [];
let n = 0;
const id = () => `CTK_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-16 PT tình hình KT-XH › [EG] Mở tool',
  id: id(),
  ref: 'UC-16',
  caseName: 'Mở «Phân tích tình hình kinh tế - xã hội» — Nguồn số liệu* + Kỳ + Độ dài + CTA Phân tích',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=phan-tich-tinh-hinh-ktxh',
  steps: '1. /cong-cu → Phân tích tình hình KT-XH.\n2. Quan sát form.',
  expectedResult: 'Form đủ control. File bắt buộc. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});
push({
  group: 'UC-16 PT tình hình KT-XH › [EG] Mở tool',
  id: id(),
  ref: 'UC-16',
  caseName: 'Mặc định — chưa file, kết quả trống',
  priority: 'P1',
  prerequisites: 'Đã mở CTK_01.',
  testData: 'Không file',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định Kỳ/Độ dài.',
  expectedResult: '«Chưa có kết quả». Kỳ/Độ dài mặc định Tự động.',
  technique: 'CL',
  coverage: 'Happy path',
});
const G = 'UC-16 PT tình hình KT-XH › [DT] File × Kỳ × Độ dài (đủ 16)';
for (const period of PERIOD) {
  for (const len of LEN) {
    push({
      group: G,
      id: id(),
      ref: 'UC-16 DT',
      caseName: `Phân tích CC-SO-LIEU-01 — kỳ «${period}» · độ dài «${len}»`,
      priority: period === 'Tự động' && len === 'Tự động' ? 'P0' : 'P1',
      prerequisites: PRE,
      testData: `File CC-SO-LIEU-01.xlsx. Kỳ=${period}; Độ dài=${len}.`,
      steps: [
        '1. Mở tool.',
        '2. Upload CC-SO-LIEU-01.xlsx; chờ quét.',
        `3. Kỳ: «${period}».`,
        `4. Độ dài: «${len}».`,
        '5. Bấm «Phân tích».',
      ].join('\n'),
      expectedResult: `CTA chạy; có kết quả. Kỳ «${period}», Độ dài «${len}». [PENDING Q-LUM-33].`,
      technique: 'DT',
      coverage: 'Combination',
    });
  }
}
push({
  group: 'UC-16 PT tình hình KT-XH › [ST] Lịch sử',
  id: id(),
  ref: 'UC-16 CCH',
  caseName: 'Lịch sử sau một lần phân tích thành công',
  priority: 'P0',
  prerequisites: 'Đã có 1 lần DT thành công.',
  testData: 'CC-SO-LIEU-01; Kỳ/Độ dài Tự động',
  steps: '1. Chạy một lần.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});
push({
  group: 'UC-16 PT tình hình KT-XH › [EG] Negative',
  id: id(),
  ref: 'UC-16 NEG',
  caseName: 'Bấm Phân tích khi chưa chọn Nguồn số liệu*',
  priority: 'P1',
  prerequisites: 'Mở tool; không file.',
  testData: 'Không file',
  steps: '1. Không upload.\n2. Bấm Phân tích.',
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
    if (String(row.getCell(1).value || '').includes('TH KT-XH')) {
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
      'Module Q - Công cụ · TH KT-XH',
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
