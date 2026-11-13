'use strict';
/**
 * Sheet «Công cụ - Chính tả NĐ30» — 3 toggle boolean × {paste,file} = 16 DT + EG/ST/NEG.
 * node projects/Lumina/testcases/_gen-cck-chinh-ta.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-chinh-ta.json');
const SHEET = 'Công cụ - Chính tả NĐ30';

const TOGGLES = [
  { spelling: true, nd30: true, export: false },
  { spelling: true, nd30: true, export: true },
  { spelling: true, nd30: false, export: false },
  { spelling: true, nd30: false, export: true },
  { spelling: false, nd30: true, export: false },
  { spelling: false, nd30: true, export: true },
  { spelling: false, nd30: false, export: false },
  { spelling: false, nd30: false, export: true },
];

const PRE =
  'Đăng nhập user. PASTE-CHINHTA-01.txt + CC-CV-01.docx. D-06 nếu upload. Tiền tố QA-AUTOTEST-CC-CHINHTA. Không chấm đúng/sai pháp lý NĐ 30 từ trí nhớ — chỉ quan sát tool chạy + artifact (K-01).';

const cases = [];
let n = 0;
const id = () => `CCK_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

const labelT = (t) =>
  `chính tả=${t.spelling ? 'Bật' : 'Tắt'} · NĐ30=${t.nd30 ? 'Bật' : 'Tắt'} · xuất file=${t.export ? 'Bật' : 'Tắt'}`;

push({
  group: 'UC-05 Kiểm tra chính tả/thể thức › [EG] Mở tool',
  id: id(),
  ref: 'UC-05',
  caseName: 'Mở «Kiểm tra chính tả, thể thức văn bản» — nguồn tệp/dán + 3 toggle + CTA Kiểm tra',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=kiem-tra-chinh-ta-the-thuc',
  steps: '1. /cong-cu → Kiểm tra chính tả, thể thức văn bản.\n2. Quan sát Chọn tệp/Dán văn bản, 3 toggle, CTA Kiểm tra, Lịch sử.',
  expectedResult: 'Form đủ control. Mặc định quan sát: chính tả Bật, NĐ30 Bật, xuất file Tắt (theo schema).',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-05 Kiểm tra chính tả/thể thức › [EG] Mở tool',
  id: id(),
  ref: 'UC-05',
  caseName: 'Trạng thái mặc định 3 toggle và vùng kết quả trống',
  priority: 'P1',
  prerequisites: 'Đã mở CCK_01.',
  testData: 'Không nguồn',
  steps: '1. Làm mới tool.\n2. Ghi nhận Bật/Tắt từng toggle và kết quả.',
  expectedResult: 'Kết quả «Chưa có kết quả». Toggle mặc định khớp schema (true/true/false) — chép UI nếu khác.',
  technique: 'CL',
  coverage: 'Happy path',
});

for (const src of ['paste', 'file']) {
  const G = `UC-05 Kiểm tra chính tả/thể thức › [DT] Nguồn ${src} × 3 toggle (đủ 8)`;
  for (const t of TOGGLES) {
    const pivot = t.spelling && t.nd30 && !t.export;
    push({
      group: G,
      id: id(),
      ref: 'UC-05 DT',
      caseName: `Kiểm tra từ ${src === 'paste' ? 'PASTE-CHINHTA-01' : 'CC-CV-01.docx'} — ${labelT(t)}`,
      priority: pivot ? 'P0' : 'P1',
      prerequisites: PRE,
      testData:
        src === 'paste'
          ? `Paste PASTE-CHINHTA-01.txt. ${labelT(t)}`
          : `File CC-CV-01.docx (chờ quét D-06). ${labelT(t)}`,
      steps: [
        '1. Mở tool.',
        src === 'paste'
          ? '2. Tab Dán văn bản — dán PASTE-CHINHTA-01.txt.'
          : '2. Tab Chọn tệp — upload CC-CV-01.docx; chờ quét xong.',
        `3. Đặt toggle: ${labelT(t)}.`,
        '4. Bấm «Kiểm tra». Lưu artifact (và file tải nếu xuất Bật).',
      ].join('\n'),
      expectedResult: [
        'CTA chạy; có kết quả trên UI (không còn «Chưa có kết quả»), trừ khi cả 2 check Tắt và hệ thống báo không có việc — ghi nhận.',
        t.export ? 'Có tín hiệu xuất/tải file Word đã sửa (hoặc nút tải) — ghi nhận.' : 'Không bắt buộc có file xuất.',
        'Không chấm «đúng NĐ 30» từ trí nhớ (K-01). Thu artifact nội dung báo cáo lỗi/đề xuất.',
        '[PENDING Q-LUM-33] nếu sau này có rubric chất lượng.',
      ].join('\n'),
      technique: 'DT',
      coverage: 'Combination',
    });
  }
}

push({
  group: 'UC-05 Kiểm tra chính tả/thể thức › [ST] Lịch sử',
  id: id(),
  ref: 'UC-05 CCH',
  caseName: 'Lịch sử sau một lần kiểm tra thành công (mặc định toggle)',
  priority: 'P0',
  prerequisites: 'Đã chạy 1 DT thành công trong batch.',
  testData: 'PASTE-CHINHTA-01; chính tả Bật; NĐ30 Bật; xuất Tắt',
  steps: '1. Chạy một lần Kiểm tra.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-05 Kiểm tra chính tả/thể thức › [EG] Negative',
  id: id(),
  ref: 'UC-05 NEG',
  caseName: 'Bấm Kiểm tra khi chưa chọn tệp và chưa dán văn bản',
  priority: 'P1',
  prerequisites: 'Mở tool; không nguồn.',
  testData: 'Rỗng',
  steps: '1. Không nguồn.\n2. Bấm Kiểm tra.\n3. Chép thông báo.',
  expectedResult: '[ASSUMPTION] Không sinh báo cáo giả: validation hoặc CTA chặn. Chép nguyên văn.',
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
    if (String(row.getCell(1).value || '').includes('Chính tả')) {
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
      'Module F - Công cụ · Chính tả NĐ30',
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
