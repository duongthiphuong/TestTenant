'use strict';
/**
 * Sheet «Công cụ - Biên dịch» — DT đủ Ngôn ngữ × Lĩnh vực × {paste,file} = 6×9×2 + EG/ST/NEG.
 * node projects/Lumina/testcases/_gen-ccd-bien-dich.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-bien-dich.json');
const SHEET = 'Công cụ - Biên dịch';

const LANG = ['Tiếng Việt', 'Tiếng Anh', 'Tiếng Trung', 'Tiếng Nhật', 'Tiếng Pháp', 'Tiếng Hàn'];
const DOMAIN = ['Tự động', 'Hành chính', 'Pháp lý', 'Kĩ thuật', 'Y tế', 'Giáo dục', 'Tài chính', 'Marketing', 'Khác'];

const PRE =
  'Đăng nhập user. PASTE-BIENDICH-01.txt + CC-CV-01.docx. D-06 nếu upload. Tiền tố QA-AUTOTEST-CC-BIENDICH. K-01/Q-LUM-33: không chấm % đúng bản dịch — thu artifact.';

const cases = [];
let n = 0;
const id = () => `CCD_${String(++n).padStart(3, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-07 Biên dịch tài liệu › [EG] Mở tool',
  id: id(),
  ref: 'UC-07',
  caseName: 'Mở «Biên dịch tài liệu» — nguồn tệp/dán + ngôn ngữ đầu ra* + lĩnh vực + CTA Biên dịch',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=bien-dich-van-ban',
  steps: '1. /cong-cu → Biên dịch tài liệu.\n2. Quan sát nguồn, 6 ngôn ngữ, 9 lĩnh vực, CTA Biên dịch, Lịch sử.',
  expectedResult: 'Form đủ control. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-07 Biên dịch tài liệu › [EG] Mở tool',
  id: id(),
  ref: 'UC-07',
  caseName: 'Mặc định — ngôn ngữ Tiếng Việt, lĩnh vực Tự động, chưa có bản dịch',
  priority: 'P1',
  prerequisites: 'Đã mở CCD_001.',
  testData: 'Không nguồn',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định ngôn ngữ/lĩnh vực và vùng kết quả.',
  expectedResult: '«Chưa có bản dịch» (hoặc tương đương). Mặc định schema: vi + auto — chép UI nếu khác.',
  technique: 'CL',
  coverage: 'Happy path',
});

for (const src of ['paste', 'file']) {
  const G = `UC-07 Biên dịch › [DT] Nguồn ${src} × Ngôn ngữ × Lĩnh vực (đủ 54)`;
  for (const lang of LANG) {
    for (const dom of DOMAIN) {
      const pivot = lang === 'Tiếng Anh' && dom === 'Hành chính';
      push({
        group: G,
        id: id(),
        ref: 'UC-07 DT',
        caseName: `Dịch từ ${src === 'paste' ? 'PASTE-BIENDICH-01' : 'CC-CV-01.docx'} → «${lang}» · lĩnh vực «${dom}»`,
        priority: pivot ? 'P0' : 'P1',
        prerequisites: PRE,
        testData:
          src === 'paste'
            ? `Paste PASTE-BIENDICH-01.txt. Ngôn ngữ=${lang}; Lĩnh vực=${dom}`
            : `File CC-CV-01.docx (D-06). Ngôn ngữ=${lang}; Lĩnh vực=${dom}`,
        steps: [
          '1. Mở tool.',
          src === 'paste'
            ? '2. Tab Dán văn bản — dán PASTE-BIENDICH-01.txt.'
            : '2. Tab Chọn tệp — upload CC-CV-01.docx; chờ quét xong.',
          `3. Ngôn ngữ đầu ra: «${lang}».`,
          `4. Lĩnh vực/Chuyên ngành: «${dom}».`,
          '5. Bấm «Biên dịch». Lưu artifact.',
        ].join('\n'),
        expectedResult: [
          'CTA chạy; có bản dịch (không còn «Chưa có bản dịch»).',
          `Cấu hình vẫn hiện «${lang}», «${dom}».`,
          '[PENDING Q-LUM-33] Không chấm đúng/sai bản dịch — thu artifact.',
        ].join('\n'),
        technique: 'DT',
        coverage: 'Combination',
      });
    }
  }
}

push({
  group: 'UC-07 Biên dịch › [ST] Lịch sử',
  id: id(),
  ref: 'UC-07 CCH',
  caseName: 'Lịch sử sau một lần biên dịch thành công (Anh · Hành chính)',
  priority: 'P0',
  prerequisites: 'Đã chạy 1 DT thành công.',
  testData: 'PASTE-BIENDICH-01; Tiếng Anh; Hành chính',
  steps: '1. Chạy một lần Biên dịch.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-07 Biên dịch › [EG] Negative',
  id: id(),
  ref: 'UC-07 NEG',
  caseName: 'Bấm Biên dịch khi chưa chọn tệp và chưa dán văn bản',
  priority: 'P1',
  prerequisites: 'Mở tool; không nguồn.',
  testData: 'Rỗng',
  steps: '1. Không nguồn.\n2. Bấm Biên dịch.\n3. Chép thông báo.',
  expectedResult: '[ASSUMPTION] Không sinh bản dịch giả: validation hoặc CTA chặn. Chép nguyên văn.',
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
    if (String(row.getCell(1).value || '').includes('Biên dịch')) {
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
      'Module H - Công cụ · Biên dịch',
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
