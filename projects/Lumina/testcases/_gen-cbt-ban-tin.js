'use strict';
/**
 * Sheet «Công cụ - Bản tin TB» — DT Kênh × Độ dài (5×4) + EG/ST/NEG.
 * Attachment API disabled — nội dung* bắt buộc (paste).
 * node projects/Lumina/testcases/_gen-cbt-ban-tin.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-ban-tin.json');
const SHEET = 'Công cụ - Bản tin TB';

const CHANNEL = ['Tự động', 'Website', 'Loa', 'Fanpage', 'Nội bộ'];
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];

const PRE =
  'Đăng nhập user. PASTE-BANTIN-01.txt vào Nội dung*. Attachment UI tắt (API enabled=false). Tiền tố QA-AUTOTEST-CC-BANTIN. K-01/Q-LUM-33 không chấm % chất lượng.';

const cases = [];
let n = 0;
const id = () => `CBT_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-11 Soạn bản tin/TB › [EG] Mở tool',
  id: id(),
  ref: 'UC-11',
  caseName: 'Mở «Soạn thảo bản tin, thông báo» — Nội dung* + Kênh (5) + Độ dài (4) + CTA Soạn thảo',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=soan-ban-tin-thong-bao',
  steps: '1. /cong-cu → Soạn thảo bản tin, thông báo.\n2. Quan sát form: Nội dung*, Kênh, Độ dài, CTA Soạn thảo, Lịch sử.',
  expectedResult: 'Form đủ control. Không bắt buộc upload (attachment enabled=false). Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-11 Soạn bản tin/TB › [EG] Mở tool',
  id: id(),
  ref: 'UC-11',
  caseName: 'Mặc định — chưa nội dung, kết quả trống, Kênh/Độ dài Tự động',
  priority: 'P1',
  prerequisites: 'Đã mở CBT_01.',
  testData: 'Không nhập',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định Kênh, Độ dài và vùng kết quả.',
  expectedResult: '«Chưa có kết quả». Kênh/Độ dài mặc định Tự động — chép UI nếu khác.',
  technique: 'CL',
  coverage: 'Happy path',
});

const G = 'UC-11 Soạn bản tin/TB › [DT] Nội dung* × Kênh × Độ dài (đủ 20)';
for (const ch of CHANNEL) {
  for (const len of LEN) {
    const pivot = ch === 'Tự động' && len === 'Tự động';
    push({
      group: G,
      id: id(),
      ref: 'UC-11 DT',
      caseName: `Soạn từ PASTE-BANTIN-01 — kênh «${ch}» · độ dài «${len}»`,
      priority: pivot ? 'P0' : 'P1',
      prerequisites: PRE,
      testData: `Nội dung = PASTE-BANTIN-01.txt. Kênh=${ch}; Độ dài=${len}.`,
      steps: [
        '1. Mở tool.',
        '2. Dán PASTE-BANTIN-01 vào Nội dung*.',
        `3. Kênh: «${ch}».`,
        `4. Độ dài: «${len}».`,
        '5. Bấm «Soạn thảo». Lưu artifact.',
      ].join('\n'),
      expectedResult: [
        'CTA chạy; có kết quả (không còn «Chưa có kết quả»).',
        `Kênh «${ch}», Độ dài «${len}» vẫn hiện.`,
        '[PENDING Q-LUM-33] Không chấm % chất lượng — thu artifact.',
      ].join('\n'),
      technique: 'DT',
      coverage: 'Combination',
    });
  }
}

push({
  group: 'UC-11 Soạn bản tin/TB › [ST] Lịch sử',
  id: id(),
  ref: 'UC-11 CCH',
  caseName: 'Lịch sử sau một lần soạn bản tin thành công',
  priority: 'P0',
  prerequisites: 'Đã có 1 lần DT thành công trong batch.',
  testData: 'PASTE-BANTIN-01; Kênh Tự động · Độ dài Vừa',
  steps: '1. Chạy một lần Soạn thảo.\n2. Mở Lịch sử → mục mới.',
  expectedResult: 'Có mục lịch sử mới khớp lần chạy.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-11 Soạn bản tin/TB › [EG] Negative',
  id: id(),
  ref: 'UC-11 NEG',
  caseName: 'Bấm Soạn thảo khi chưa nhập Nội dung*',
  priority: 'P1',
  prerequisites: 'Mở tool; để trống Nội dung.',
  testData: 'Không nội dung',
  steps: '1. Không nhập Nội dung*.\n2. Bấm Soạn thảo. Chép thông báo.',
  expectedResult: 'Không chạy thành công thiếu nội dung*: validation / CTA chặn. Chép nguyên văn.',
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
    if (String(row.getCell(1).value || '').includes('Bản tin')) {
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
      'Module L - Công cụ · Bản tin TB',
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
