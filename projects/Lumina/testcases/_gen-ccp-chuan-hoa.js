'use strict';
/**
 * Sheet «Công cụ - Chuẩn hóa VP» — DT đủ Mức độ × Phong cách × {paste,file} = 4×5×2 + EG/ST/NEG.
 * node projects/Lumina/testcases/_gen-ccp-chuan-hoa.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-chuan-hoa.json');
const SHEET = 'Công cụ - Chuẩn hóa VP';

const MUC = ['Tự động', 'Nhẹ', 'Trung bình', 'Toàn diện'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];

const PRE =
  'Đăng nhập user. PASTE-CHUANHOA-01.txt + CC-CV-01.docx. D-06 nếu upload. Tiền tố QA-AUTOTEST-CC-CHUANHOA. K-01: không chấm % chất lượng văn phong — thu artifact (Q-LUM-33).';

const cases = [];
let n = 0;
const id = () => `CCP_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-06 Chuẩn hóa văn phong › [EG] Mở tool',
  id: id(),
  ref: 'UC-06',
  caseName: 'Mở «Chuẩn hóa văn phong hành chính» — nguồn tệp/dán + mức độ + phong cách + CTA Chuẩn hóa',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=chuan-hoa-van-phong',
  steps: '1. /cong-cu → Chuẩn hóa văn phong hành chính.\n2. Quan sát Chọn tệp/Dán văn bản, Mức độ chỉnh sửa (4), Phong cách (5), CTA Chuẩn hóa, Lịch sử.',
  expectedResult: 'Form đủ control theo schema. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-06 Chuẩn hóa văn phong › [EG] Mở tool',
  id: id(),
  ref: 'UC-06',
  caseName: 'Mặc định form — vùng kết quả trống, select mặc định Tự động',
  priority: 'P1',
  prerequisites: 'Đã mở CCP_01.',
  testData: 'Không nguồn',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định Mức độ / Phong cách và vùng kết quả.',
  expectedResult: 'Kết quả «Chưa có kết quả». Mặc định thường «Tự động» ×2 — chép UI nếu khác.',
  technique: 'CL',
  coverage: 'Happy path',
});

for (const src of ['paste', 'file']) {
  const G = `UC-06 Chuẩn hóa văn phong › [DT] Nguồn ${src} × Mức độ × Phong cách (đủ 20)`;
  for (const muc of MUC) {
    for (const style of STYLE) {
      const pivot = muc === 'Tự động' && style === 'Tự động';
      push({
        group: G,
        id: id(),
        ref: 'UC-06 DT',
        caseName: `Chuẩn hóa từ ${src === 'paste' ? 'PASTE-CHUANHOA-01' : 'CC-CV-01.docx'} — mức «${muc}» · phong cách «${style}»`,
        priority: pivot ? 'P0' : 'P1',
        prerequisites: PRE,
        testData:
          src === 'paste'
            ? `Paste PASTE-CHUANHOA-01.txt. Mức=${muc}; Phong cách=${style}`
            : `File CC-CV-01.docx (chờ quét D-06). Mức=${muc}; Phong cách=${style}`,
        steps: [
          '1. Mở tool.',
          src === 'paste'
            ? '2. Tab Dán văn bản — dán PASTE-CHUANHOA-01.txt.'
            : '2. Tab Chọn tệp — upload CC-CV-01.docx; chờ quét xong.',
          `3. Mức độ chỉnh sửa: «${muc}».`,
          `4. Phong cách: «${style}».`,
          '5. Bấm «Chuẩn hóa». Lưu artifact.',
        ].join('\n'),
        expectedResult: [
          'CTA chạy; có kết quả (không còn «Chưa có kết quả»).',
          `Cấu hình vẫn hiện mức «${muc}», phong cách «${style}».`,
          '[PENDING Q-LUM-33] Không chấm % chất lượng — thu artifact.',
        ].join('\n'),
        technique: 'DT',
        coverage: 'Combination',
      });
    }
  }
}

push({
  group: 'UC-06 Chuẩn hóa văn phong › [ST] Lịch sử',
  id: id(),
  ref: 'UC-06 CCH',
  caseName: 'Lịch sử sau một lần chuẩn hóa thành công (mặc định auto)',
  priority: 'P0',
  prerequisites: 'Đã chạy 1 DT thành công trong batch.',
  testData: 'PASTE-CHUANHOA-01; mức Tự động; phong cách Tự động',
  steps: '1. Chạy một lần Chuẩn hóa.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-06 Chuẩn hóa văn phong › [EG] Negative',
  id: id(),
  ref: 'UC-06 NEG',
  caseName: 'Bấm Chuẩn hóa khi chưa chọn tệp và chưa dán văn bản',
  priority: 'P1',
  prerequisites: 'Mở tool; không nguồn.',
  testData: 'Rỗng',
  steps: '1. Không nguồn.\n2. Bấm Chuẩn hóa.\n3. Chép thông báo.',
  expectedResult: '[ASSUMPTION] Không sinh văn bản giả: validation hoặc CTA chặn. Chép nguyên văn.',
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
    if (String(row.getCell(1).value || '').includes('Chuẩn hóa')) {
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
      'Module G - Công cụ · Chuẩn hóa VP',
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
