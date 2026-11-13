'use strict';
/**
 * Sheet «Công cụ - SL lĩnh vực» — file Số liệu* + Lĩnh vực* (+ yêu cầu) + EG/ST/NEG.
 * node projects/Lumina/testcases/_gen-csl-so-lieu-lv.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-sl-linh-vuc.json');
const SHEET = 'Công cụ - SL lĩnh vực';
const DOMAINS = ['Giáo dục', 'Y tế', 'Nông nghiệp', 'Giao thông'];

const PRE =
  'Đăng nhập user. File CC-SO-LIEU-01.xlsx (Số liệu*). Lĩnh vực* bắt buộc. PASTE-SLVL-01 tuỳ chọn. D-06 chờ quét. Tiền tố QA-AUTOTEST-CC-SLVL. K-01/Q-LUM-33.';

const cases = [];
let n = 0;
const id = () => `CSL_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-15 PT số liệu lĩnh vực › [EG] Mở tool',
  id: id(),
  ref: 'UC-15',
  caseName: 'Mở «Phân tích số liệu lĩnh vực phụ trách» — Số liệu* + Lĩnh vực* + CTA Phân tích',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=phan-tich-so-lieu-linh-vuc',
  steps: '1. /cong-cu → Phân tích số liệu lĩnh vực phụ trách.\n2. Quan sát form.',
  expectedResult: 'Form đủ control. File bắt buộc. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-15 PT số liệu lĩnh vực › [EG] Mở tool',
  id: id(),
  ref: 'UC-15',
  caseName: 'Mặc định — chưa file/lĩnh vực, kết quả trống',
  priority: 'P1',
  prerequisites: 'Đã mở CSL_01.',
  testData: 'Không nhập',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.',
  expectedResult: '«Chưa có kết quả».',
  technique: 'CL',
  coverage: 'Happy path',
});

const G = 'UC-15 PT số liệu lĩnh vực › [DT] File × Lĩnh vực (đủ 4)';
for (const domain of DOMAINS) {
  push({
    group: G,
    id: id(),
    ref: 'UC-15 DT',
    caseName: `Phân tích CC-SO-LIEU-01 — lĩnh vực «${domain}» + PASTE-SLVL-01`,
    priority: domain === 'Giáo dục' ? 'P0' : 'P1',
    prerequisites: PRE,
    testData: `File CC-SO-LIEU-01.xlsx. Lĩnh vực=${domain}. Yêu cầu=PASTE-SLVL-01.`,
    steps: [
      '1. Mở tool.',
      '2. Upload CC-SO-LIEU-01.xlsx; chờ quét.',
      `3. Lĩnh vực: «${domain}».`,
      '4. Dán PASTE-SLVL-01 vào Yêu cầu phân tích.',
      '5. Bấm «Phân tích».',
    ].join('\n'),
    expectedResult: `CTA chạy; có kết quả. Lĩnh vực «${domain}». [PENDING Q-LUM-33].`,
    technique: 'DT',
    coverage: 'Combination',
  });
}

push({
  group: 'UC-15 PT số liệu lĩnh vực › [ST] Lịch sử',
  id: id(),
  ref: 'UC-15 CCH',
  caseName: 'Lịch sử sau một lần phân tích thành công',
  priority: 'P0',
  prerequisites: 'Đã có 1 lần DT thành công.',
  testData: 'CC-SO-LIEU-01; Lĩnh vực Giáo dục',
  steps: '1. Chạy một lần Phân tích.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-15 PT số liệu lĩnh vực › [EG] Negative thiếu file',
  id: id(),
  ref: 'UC-15 NEG',
  caseName: 'Bấm Phân tích khi chưa chọn Số liệu*',
  priority: 'P1',
  prerequisites: 'Mở tool; có lĩnh vực; không file.',
  testData: 'Lĩnh vực=Giáo dục; không file',
  steps: '1. Điền Lĩnh vực.\n2. Không upload.\n3. Bấm Phân tích.',
  expectedResult: 'Không chạy thành công thiếu file.',
  technique: 'EG',
  coverage: 'Negative',
});

push({
  group: 'UC-15 PT số liệu lĩnh vực › [EG] Negative thiếu lĩnh vực',
  id: id(),
  ref: 'UC-15 NEG',
  caseName: 'Bấm Phân tích khi có file nhưng chưa Lĩnh vực*',
  priority: 'P1',
  prerequisites: 'Mở tool; có file; trống lĩnh vực.',
  testData: 'CC-SO-LIEU-01; không lĩnh vực',
  steps: '1. Upload file; chờ quét.\n2. Để trống Lĩnh vực.\n3. Bấm Phân tích.',
  expectedResult: 'Không chạy thành công thiếu lĩnh vực*.',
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
    if (String(row.getCell(1).value || '').includes('SL lĩnh vực')) {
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
      'Module P - Công cụ · SL lĩnh vực',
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
