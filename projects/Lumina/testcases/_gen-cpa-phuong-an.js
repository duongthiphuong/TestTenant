'use strict';
/**
 * Sheet «Công cụ - PA KT-XH» — Phạm vi(4) × {paste,file} + EG/ST/NEG.
 * node projects/Lumina/testcases/_gen-cpa-phuong-an.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-pa-ktxh.json');
const SHEET = 'Công cụ - PA KT-XH';
const SCOPE = ['Tự động', 'Xã', 'Huyện', 'Tỉnh'];
const PRE =
  'Đăng nhập user. PASTE-PAKT-01 (chỉ tiêu*). File CC-SO-LIEU-01.xlsx tuỳ chọn. D-06 nếu upload. Tiền tố QA-AUTOTEST-CC-PAKT. K-01/Q-LUM-33.';

const cases = [];
let n = 0;
const id = () => `CPA_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-14 Lập PA KT-XH › [EG] Mở tool',
  id: id(),
  ref: 'UC-14',
  caseName: 'Mở «Lập phương án phát triển KT-XH» — Số liệu tuỳ chọn + Chỉ tiêu* + Phạm vi + CTA',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=lap-phuong-an-ktxh',
  steps: '1. /cong-cu → Lập phương án phát triển KT-XH.\n2. Quan sát form.',
  expectedResult: 'Form đủ control. Attachment optional. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-14 Lập PA KT-XH › [EG] Mở tool',
  id: id(),
  ref: 'UC-14',
  caseName: 'Mặc định — chưa chỉ tiêu, kết quả trống, Phạm vi Tự động',
  priority: 'P1',
  prerequisites: 'Đã mở CPA_01.',
  testData: 'Không nhập',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.',
  expectedResult: '«Chưa có kết quả». Phạm vi mặc định Tự động.',
  technique: 'CL',
  coverage: 'Happy path',
});

const Gp = 'UC-14 Lập PA KT-XH › [DT] Paste × Phạm vi (đủ 4)';
for (const scope of SCOPE) {
  push({
    group: Gp,
    id: id(),
    ref: 'UC-14 DT',
    caseName: `Lập PA từ PASTE-PAKT-01 — phạm vi «${scope}» (không file)`,
    priority: scope === 'Tự động' ? 'P0' : 'P1',
    prerequisites: PRE,
    testData: `Chỉ tiêu=PASTE-PAKT-01. Phạm vi=${scope}. Không file.`,
    steps: [
      '1. Mở tool.',
      '2. Dán PASTE-PAKT-01 vào Chỉ tiêu/nhiệm vụ*.',
      `3. Phạm vi: «${scope}».`,
      '4. Bấm «Lập phương án». Lưu artifact.',
    ].join('\n'),
    expectedResult: `CTA chạy; có kết quả. Phạm vi «${scope}». [PENDING Q-LUM-33].`,
    technique: 'DT',
    coverage: 'Combination',
  });
}

const Gf = 'UC-14 Lập PA KT-XH › [DT] File × Phạm vi (đủ 4)';
for (const scope of SCOPE) {
  push({
    group: Gf,
    id: id(),
    ref: 'UC-14 DT',
    caseName: `Lập PA kèm CC-SO-LIEU-01.xlsx — phạm vi «${scope}»`,
    priority: 'P1',
    prerequisites: PRE,
    testData: `File CC-SO-LIEU-01.xlsx + PASTE-PAKT-01. Phạm vi=${scope}.`,
    steps: [
      '1. Mở tool.',
      '2. Upload CC-SO-LIEU-01.xlsx; chờ quét.',
      '3. Dán PASTE-PAKT-01.',
      `4. Phạm vi: «${scope}».`,
      '5. Bấm «Lập phương án».',
    ].join('\n'),
    expectedResult: `CTA chạy; có kết quả. Phạm vi «${scope}». [PENDING Q-LUM-33].`,
    technique: 'DT',
    coverage: 'Combination',
  });
}

push({
  group: 'UC-14 Lập PA KT-XH › [ST] Lịch sử',
  id: id(),
  ref: 'UC-14 CCH',
  caseName: 'Lịch sử sau một lần lập phương án thành công',
  priority: 'P0',
  prerequisites: 'Đã có 1 lần DT thành công.',
  testData: 'PASTE-PAKT; Phạm vi Tự động',
  steps: '1. Chạy một lần.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-14 Lập PA KT-XH › [EG] Negative',
  id: id(),
  ref: 'UC-14 NEG',
  caseName: 'Bấm Lập phương án khi chưa nhập Chỉ tiêu*',
  priority: 'P1',
  prerequisites: 'Mở tool; để trống chỉ tiêu.',
  testData: 'Không chỉ tiêu',
  steps: '1. Không nhập Chỉ tiêu*.\n2. Bấm Lập phương án. Chép thông báo.',
  expectedResult: 'Không chạy thành công thiếu chỉ tiêu*.',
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
    if (String(row.getCell(1).value || '').includes('PA KT-XH')) {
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
      'Module O - Công cụ · PA KT-XH',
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
