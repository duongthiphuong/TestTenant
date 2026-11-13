'use strict';
/**
 * Sheet «Công cụ - Góp ý CS» — file bắt buộc × Nguyên tắc (4) + EG/ST/NEG.
 * node projects/Lumina/testcases/_gen-cgy-gop-y.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-gop-y.json');
const SHEET = 'Công cụ - Góp ý CS';

const PRINCIPLE = ['Tự động', 'Pháp lý', 'Khả thi', 'Công bằng'];

const PRE =
  'Đăng nhập user. File CC-CV-01.docx (dự thảo). Attachment bắt buộc — không paste. D-06 chờ quét. PASTE-GOPY-01.txt cho ô góc nhìn (tuỳ chọn). Tiền tố QA-AUTOTEST-CC-GOPY. K-01/Q-LUM-33.';

const cases = [];
let n = 0;
const id = () => `CGY_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-10 Viết góp ý CS › [EG] Mở tool',
  id: id(),
  ref: 'UC-10',
  caseName: 'Mở «Viết góp ý cho chính sách dự thảo» — upload dự thảo* + góc nhìn + nguyên tắc + CTA Soạn góp ý',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=viet-gop-y-chinh-sach',
  steps: '1. /cong-cu → Viết góp ý cho chính sách dự thảo.\n2. Quan sát DỰ THẢO (bắt buộc), Góc nhìn, Nguyên tắc (4), CTA Soạn góp ý, Lịch sử.',
  expectedResult: 'Form đủ control. Không tab Dán văn bản cho dự thảo. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-10 Viết góp ý CS › [EG] Mở tool',
  id: id(),
  ref: 'UC-10',
  caseName: 'Mặc định — chưa file, kết quả trống, nguyên tắc Tự động',
  priority: 'P1',
  prerequisites: 'Đã mở CGY_01.',
  testData: 'Không file',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định Nguyên tắc và vùng kết quả.',
  expectedResult: '«Chưa có kết quả». Nguyên tắc mặc định Tự động — chép UI nếu khác.',
  technique: 'CL',
  coverage: 'Happy path',
});

const G = 'UC-10 Viết góp ý CS › [DT] File × Nguyên tắc (đủ 4)';
for (const p of PRINCIPLE) {
  push({
    group: G,
    id: id(),
    ref: 'UC-10 DT',
    caseName: `Soạn góp ý từ CC-CV-01.docx — nguyên tắc «${p}» + góc nhìn PASTE-GOPY-01`,
    priority: p === 'Tự động' ? 'P0' : 'P1',
    prerequisites: PRE,
    testData: `File CC-CV-01.docx (D-06). Nguyên tắc=${p}. Góc nhìn = PASTE-GOPY-01.txt`,
    steps: [
      '1. Mở tool.',
      '2. Upload CC-CV-01.docx (dropzone); chờ quét xong.',
      '3. Dán PASTE-GOPY-01 vào Góc nhìn / yêu cầu.',
      `4. Nguyên tắc: «${p}».`,
      '5. Bấm «Soạn góp ý». Lưu artifact.',
    ].join('\n'),
    expectedResult: [
      'CTA chạy; có kết quả (không còn «Chưa có kết quả»).',
      `Nguyên tắc vẫn hiện «${p}».`,
      '[PENDING Q-LUM-33] Không chấm % chất lượng — thu artifact.',
    ].join('\n'),
    technique: 'DT',
    coverage: 'Combination',
  });
}

push({
  group: 'UC-10 Viết góp ý CS › [ST] Lịch sử',
  id: id(),
  ref: 'UC-10 CCH',
  caseName: 'Lịch sử sau một lần soạn góp ý thành công (Tự động)',
  priority: 'P0',
  prerequisites: 'Đã chạy 1 DT thành công.',
  testData: 'CC-CV-01.docx; nguyên tắc Tự động',
  steps: '1. Chạy một lần Soạn góp ý.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-10 Viết góp ý CS › [EG] Negative',
  id: id(),
  ref: 'UC-10 NEG',
  caseName: 'Bấm Soạn góp ý khi chưa chọn tệp dự thảo',
  priority: 'P1',
  prerequisites: 'Mở tool; không file.',
  testData: 'Rỗng',
  steps: '1. Không file.\n2. Bấm Soạn góp ý.\n3. Chép thông báo.',
  expectedResult: '[ASSUMPTION] Không sinh góp ý giả: validation hoặc CTA chặn. Chép nguyên văn.',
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
    if (String(row.getCell(1).value || '').includes('Góp ý')) {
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
      'Module K - Công cụ · Góp ý CS',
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
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length, first: cases[0].id, last: cases.at(-1).id }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
