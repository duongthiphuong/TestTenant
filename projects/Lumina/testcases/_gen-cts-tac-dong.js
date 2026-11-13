'use strict';
/**
 * Sheet «Công cụ - Tác động CS» — DT Khía cạnh × Độ dài × {paste,file} = 5×4×2 + EG/ST/NEG.
 * node projects/Lumina/testcases/_gen-cts-tac-dong.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-tac-dong.json');
const SHEET = 'Công cụ - Tác động CS';

const ASPECT = ['Tự động', 'Kinh tế', 'Xã hội', 'Văn hóa', 'Môi trường'];
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];

const PRE =
  'Đăng nhập user. PASTE-TACDONG-01.txt + CC-CV-01.docx. D-06 nếu upload. Tiền tố QA-AUTOTEST-CC-TACDONG. K-01/Q-LUM-33: không chấm % chất lượng phân tích — thu artifact.';

const cases = [];
let n = 0;
const id = () => `CTS_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-09 Phân tích tác động CS › [EG] Mở tool',
  id: id(),
  ref: 'UC-09',
  caseName: 'Mở «Phân tích tác động của chính sách» — nguồn tệp/dán + khía cạnh + độ dài + CTA Phân tích',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=phan-tich-tac-dong-chinh-sach',
  steps: '1. /cong-cu → Phân tích tác động của chính sách.\n2. Quan sát Chọn tệp/Dán văn bản, Khía cạnh (5), Độ dài (4), CTA Phân tích, Lịch sử.',
  expectedResult: 'Form đủ control theo schema. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-09 Phân tích tác động CS › [EG] Mở tool',
  id: id(),
  ref: 'UC-09',
  caseName: 'Mặc định form — kết quả trống, select Tự động',
  priority: 'P1',
  prerequisites: 'Đã mở CTS_01.',
  testData: 'Không nguồn',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định Khía cạnh / Độ dài và vùng kết quả.',
  expectedResult: '«Chưa có kết quả». Mặc định thường Tự động ×2 — chép UI nếu khác.',
  technique: 'CL',
  coverage: 'Happy path',
});

for (const src of ['paste', 'file']) {
  const G = `UC-09 Phân tích tác động CS › [DT] Nguồn ${src} × Khía cạnh × Độ dài (đủ 20)`;
  for (const aspect of ASPECT) {
    for (const len of LEN) {
      const pivot = aspect === 'Tự động' && len === 'Tự động';
      push({
        group: G,
        id: id(),
        ref: 'UC-09 DT',
        caseName: `Phân tích từ ${src === 'paste' ? 'PASTE-TACDONG-01' : 'CC-CV-01.docx'} — khía cạnh «${aspect}» · độ dài «${len}»`,
        priority: pivot ? 'P0' : 'P1',
        prerequisites: PRE,
        testData:
          src === 'paste'
            ? `Paste PASTE-TACDONG-01.txt. Khía cạnh=${aspect}; Độ dài=${len}`
            : `File CC-CV-01.docx (D-06). Khía cạnh=${aspect}; Độ dài=${len}`,
        steps: [
          '1. Mở tool.',
          src === 'paste'
            ? '2. Tab Dán văn bản — dán PASTE-TACDONG-01.txt.'
            : '2. Tab Chọn tệp — upload CC-CV-01.docx; chờ quét xong.',
          `3. Khía cạnh: «${aspect}».`,
          `4. Độ dài: «${len}».`,
          '5. Bấm «Phân tích». Lưu artifact.',
        ].join('\n'),
        expectedResult: [
          'CTA chạy; có kết quả (không còn «Chưa có kết quả»).',
          `Cấu hình vẫn hiện «${aspect}», «${len}».`,
          '[PENDING Q-LUM-33] Không chấm % chất lượng — thu artifact.',
        ].join('\n'),
        technique: 'DT',
        coverage: 'Combination',
      });
    }
  }
}

push({
  group: 'UC-09 Phân tích tác động CS › [ST] Lịch sử',
  id: id(),
  ref: 'UC-09 CCH',
  caseName: 'Lịch sử sau một lần phân tích thành công (auto × auto)',
  priority: 'P0',
  prerequisites: 'Đã chạy 1 DT thành công.',
  testData: 'PASTE-TACDONG-01; Tự động × Tự động',
  steps: '1. Chạy một lần Phân tích.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-09 Phân tích tác động CS › [EG] Negative',
  id: id(),
  ref: 'UC-09 NEG',
  caseName: 'Bấm Phân tích khi chưa chọn tệp và chưa dán văn bản',
  priority: 'P1',
  prerequisites: 'Mở tool; không nguồn.',
  testData: 'Rỗng',
  steps: '1. Không nguồn.\n2. Bấm Phân tích.\n3. Chép thông báo.',
  expectedResult: '[ASSUMPTION] Không sinh phân tích giả: validation hoặc CTA chặn. Chép nguyên văn.',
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
    if (String(row.getCell(1).value || '').includes('Tác động')) {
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
      'Module J - Công cụ · Tác động CS',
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
