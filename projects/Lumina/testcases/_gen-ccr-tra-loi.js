'use strict';
/**
 * Sheet «Công cụ - Trả lời CV» — file Công văn đến* bắt buộc + Phong cách×Độ dài (5×4=20).
 * node projects/Lumina/testcases/_gen-ccr-tra-loi.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-tra-loi.json');
const SHEET = 'Công cụ - Trả lời CV';

const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];
const PRE =
  'Đăng nhập user. File testdata/cong-cu/CC-CV-01.docx (công văn đến*) + PASTE-TRALOI-01.txt. D-06 chờ quét xong. Tiền tố QA-AUTOTEST-CC-TRALOI-<RUN_ID>.';

const cases = [];
let n = 0;
const nextId = () => `CCR_${String(++n).padStart(2, '0')}`;
function push(row) {
  cases.push({ ...row, resultDev: '', actualResult: '' });
}

push({
  group: 'UC-04 Soạn trả lời công văn › [EG] Mở tool',
  id: nextId(),
  ref: 'UC-04',
  caseName: 'Mở «Soạn trả lời công văn» — Công văn đến* + ý kiến + phong cách + độ dài',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=soan-tra-loi-cong-van',
  steps: '1. /cong-cu → Soạn trả lời công văn.\n2. Quan sát control: Công văn đến*, Ý kiến/hướng trả lời, Phong cách, Độ dài, CTA «Soạn trả lời», Lịch sử.',
  expectedResult: 'Form đủ control; attachment required=true. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-04 Soạn trả lời công văn › [EG] Mở tool',
  id: nextId(),
  ref: 'UC-04',
  caseName: 'Mặc định — chưa chọn công văn đến, kết quả trống',
  priority: 'P1',
  prerequisites: 'Đã mở tool CCR_01.',
  testData: 'Không file',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định phong cách/độ dài và CTA.',
  expectedResult: 'Kết quả «Chưa có kết quả». Select mặc định thường «Tự động».',
  technique: 'CL',
  coverage: 'Happy path',
});

const GDT = 'UC-04 Soạn trả lời công văn › [DT] File đến* + ý kiến × Phong cách × Độ dài (đủ 20)';
for (const style of STYLE) {
  for (const len of LEN) {
    const pivot = style === 'Tự động' && len === 'Tự động';
    push({
      group: GDT,
      id: nextId(),
      ref: 'UC-04 DT',
      caseName: `Trả lời từ CC-CV-01.docx + PASTE-TRALOI — phong cách «${style}» · độ dài «${len}»`,
      priority: pivot ? 'P0' : 'P1',
      prerequisites: PRE,
      testData: `File CC-CV-01.docx (bắt buộc). Ý kiến=PASTE-TRALOI-01.txt. Phong cách=${style}; Độ dài=${len}.`,
      steps: [
        '1. Mở Soạn trả lời công văn.',
        '2. Upload CC-CV-01.docx vào «Công văn đến».',
        '3. Chờ quét xong (D-06).',
        '4. Dán PASTE-TRALOI-01.txt vào «Ý kiến / hướng trả lời».',
        `5. Phong cách: «${style}».`,
        `6. Độ dài: «${len}».`,
        '7. Bấm «Soạn trả lời». Lưu artifact.',
      ].join('\n'),
      expectedResult: [
        'Chạy được sau quét; kết quả hiện.',
        `Cấu hình: phong cách «${style}», độ dài «${len}».`,
        '[PENDING Q-LUM-33] Thu artifact — không chấm % chất lượng.',
      ].join('\n'),
      technique: 'DT',
      coverage: 'Combination',
    });
  }
}

push({
  group: 'UC-04 Soạn trả lời công văn › [EG] Biến thể ý kiến trống',
  id: nextId(),
  ref: 'UC-04',
  caseName: 'Trả lời chỉ với file đến* — để trống Ý kiến (auto/auto)',
  priority: 'P1',
  prerequisites: PRE,
  testData: 'CC-CV-01.docx; ý kiến rỗng; phong cách Tự động; độ dài Tự động',
  steps: [
    '1. Upload CC-CV-01.docx; chờ quét.',
    '2. Để trống Ý kiến.',
    '3. Tự động / Tự động → Soạn trả lời.',
  ].join('\n'),
  expectedResult: 'Vẫn chạy được nếu hệ thống không bắt buộc ý kiến (schema required=false). Có kết quả hoặc validation — ghi nhận.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-04 Soạn trả lời công văn › [ST] Lịch sử',
  id: nextId(),
  ref: 'UC-04 CCH',
  caseName: 'Lịch sử sau một lần soạn trả lời thành công',
  priority: 'P0',
  prerequisites: 'Đã có 1 lần chạy DT thành công trong batch (R-38).',
  testData: 'CC-CV-01 + PASTE-TRALOI; Trang trọng · Vừa',
  steps: '1. Chạy một lần Soạn trả lời.\n2. Mở Lịch sử → mục mới.',
  expectedResult: 'Có mục lịch sử mới khớp lần chạy.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-04 Soạn trả lời công văn › [EG] Negative',
  id: nextId(),
  ref: 'UC-04 NEG',
  caseName: 'Bấm Soạn trả lời khi chưa chọn Công văn đến*',
  priority: 'P1',
  prerequisites: 'Mở tool; không upload file.',
  testData: 'Không file; có/không ý kiến',
  steps: '1. Không chọn tệp.\n2. Có thể dán ý kiến.\n3. Bấm Soạn trả lời. Chép thông báo.',
  expectedResult: 'Không chạy thành công thiếu file bắt buộc: validation / CTA chặn. Chép nguyên văn. [ASSUMPTION]',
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
    if (String(row.getCell(1).value || '').includes('Trả lời')) {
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
      'Module E - Công cụ · Trả lời CV',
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
