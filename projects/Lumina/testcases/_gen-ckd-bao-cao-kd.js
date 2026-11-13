'use strict';
/**
 * Sheet «Công cụ - BC Kinh doanh» — file Số liệu* × Kỳ(4) × Trọng tâm(4) + EG/ST/NEG.
 * node projects/Lumina/testcases/_gen-ckd-bao-cao-kd.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-bc-kd.json');
const SHEET = 'Công cụ - BC Kinh doanh';

const PERIOD = ['Tự động', 'Tháng', 'Quý', 'Năm'];
const FOCUS = ['Tự động', 'Tình hình kinh doanh', 'Hộ kinh doanh', 'An toàn thực phẩm'];

const PRE =
  'Đăng nhập user. File CC-SO-LIEU-01.xlsx (Số liệu*). D-06 chờ quét. PASTE-BCKD-01 cho ghi chú tuỳ chọn. Tiền tố QA-AUTOTEST-CC-BCKD. K-01/Q-LUM-33.';

const cases = [];
let n = 0;
const id = () => `CKD_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-12 BC tình hình KD › [EG] Mở tool',
  id: id(),
  ref: 'UC-12',
  caseName: 'Mở «Báo cáo tình hình kinh doanh» — Số liệu* + Kỳ + Trọng tâm + CTA Soạn báo cáo',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=bao-cao-tinh-hinh-kinh-doanh',
  steps: '1. /cong-cu → Báo cáo tình hình kinh doanh.\n2. Quan sát SỐ LIỆU (bắt buộc), Kỳ, Trọng tâm, Yêu cầu/ghi chú, CTA.',
  expectedResult: 'Form đủ control. Attachment required. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-12 BC tình hình KD › [EG] Mở tool',
  id: id(),
  ref: 'UC-12',
  caseName: 'Mặc định — chưa file, kết quả trống, Kỳ/Trọng tâm Tự động',
  priority: 'P1',
  prerequisites: 'Đã mở CKD_01.',
  testData: 'Không file',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định và vùng kết quả.',
  expectedResult: '«Chưa có kết quả». Kỳ/Trọng tâm mặc định Tự động — chép UI nếu khác.',
  technique: 'CL',
  coverage: 'Happy path',
});

const G = 'UC-12 BC tình hình KD › [DT] File × Kỳ × Trọng tâm (đủ 16)';
for (const period of PERIOD) {
  for (const focus of FOCUS) {
    const pivot = period === 'Tự động' && focus === 'Tự động';
    push({
      group: G,
      id: id(),
      ref: 'UC-12 DT',
      caseName: `Soạn BC từ CC-SO-LIEU-01.xlsx — kỳ «${period}» · trọng tâm «${focus}»`,
      priority: pivot ? 'P0' : 'P1',
      prerequisites: PRE,
      testData: `File CC-SO-LIEU-01.xlsx. Kỳ=${period}; Trọng tâm=${focus}. Ghi chú=PASTE-BCKD-01.`,
      steps: [
        '1. Mở tool.',
        '2. Upload CC-SO-LIEU-01.xlsx; chờ quét xong.',
        '3. Dán PASTE-BCKD-01 vào Yêu cầu/ghi chú (tuỳ chọn).',
        `4. Kỳ: «${period}».`,
        `5. Trọng tâm: «${focus}».`,
        '6. Bấm «Soạn báo cáo». Lưu artifact.',
      ].join('\n'),
      expectedResult: [
        'CTA chạy; có kết quả.',
        `Kỳ «${period}», Trọng tâm «${focus}» vẫn hiện.`,
        '[PENDING Q-LUM-33] Thu artifact, không chấm %.',
      ].join('\n'),
      technique: 'DT',
      coverage: 'Combination',
    });
  }
}

push({
  group: 'UC-12 BC tình hình KD › [ST] Lịch sử',
  id: id(),
  ref: 'UC-12 CCH',
  caseName: 'Lịch sử sau một lần soạn báo cáo thành công',
  priority: 'P0',
  prerequisites: 'Đã có 1 lần DT thành công.',
  testData: 'CC-SO-LIEU-01; Kỳ Tự động · Trọng tâm Tự động',
  steps: '1. Chạy một lần Soạn báo cáo.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới khớp lần chạy.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-12 BC tình hình KD › [EG] Negative',
  id: id(),
  ref: 'UC-12 NEG',
  caseName: 'Bấm Soạn báo cáo khi chưa chọn Số liệu*',
  priority: 'P1',
  prerequisites: 'Mở tool; không upload.',
  testData: 'Không file',
  steps: '1. Không chọn tệp.\n2. Bấm Soạn báo cáo. Chép thông báo.',
  expectedResult: 'Không chạy thành công thiếu file: validation / CTA chặn.',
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
    if (String(row.getCell(1).value || '').includes('BC Kinh doanh') || String(row.getCell(1).value || '').includes('Kinh doanh')) {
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
      'Module M - Công cụ · BC Kinh doanh',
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
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length, ids: cases.map((c) => c.id) }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
