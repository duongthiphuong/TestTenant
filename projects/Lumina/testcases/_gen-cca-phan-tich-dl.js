'use strict';
/**
 * Sheet «Công cụ - Phân tích DL» — file bắt buộc × Định dạng (4) × Biểu đồ (3) = 12 DT + EG/ST/NEG.
 * Không có paste (attachment required, không or_text_key).
 * node projects/Lumina/testcases/_gen-cca-phan-tich-dl.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-phan-tich-dl.json');
const SHEET = 'Công cụ - Phân tích DL';

const FMT = ['Tự động', 'Danh sách', 'Bảng', 'Đoạn văn'];
const CHART = ['Tự động', 'Có', 'Không'];

const PRE =
  'Đăng nhập user. File CC-SO-LIEU-01.xlsx (ưu tiên) hoặc .csv. Attachment bắt buộc (max 3, .xlsx/.csv/.pdf) — không paste. D-06 chờ quét. Tiền tố QA-AUTOTEST-CC-PHANTICH. K-01/Q-LUM-33 không chấm % chất lượng.';

const cases = [];
let n = 0;
const id = () => `CCA_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-08 Phân tích dữ liệu › [EG] Mở tool',
  id: id(),
  ref: 'UC-08',
  caseName: 'Mở «Phân tích dữ liệu & tạo báo cáo» — upload bắt buộc + yêu cầu + định dạng + biểu đồ + CTA Phân tích',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=phan-tich-du-lieu-bao-cao',
  steps: '1. /cong-cu → Phân tích dữ liệu & tạo báo cáo.\n2. Quan sát vùng DỮ LIỆU (bắt buộc), Yêu cầu phân tích, Định dạng (4), Mô tả biểu đồ (3), CTA Phân tích, Lịch sử.',
  expectedResult: 'Form đủ control. Không tab Dán văn bản (schema không or_text_key). Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-08 Phân tích dữ liệu › [EG] Mở tool',
  id: id(),
  ref: 'UC-08',
  caseName: 'Mặc định form — chưa file, kết quả trống, select Tự động',
  priority: 'P1',
  prerequisites: 'Đã mở CCA_01.',
  testData: 'Không file',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định Định dạng / Biểu đồ và vùng kết quả.',
  expectedResult: '«Chưa có kết quả». Mặc định thường Tự động ×2 — chép UI nếu khác.',
  technique: 'CL',
  coverage: 'Happy path',
});

const G = 'UC-08 Phân tích dữ liệu › [DT] File × Định dạng × Biểu đồ (đủ 12)';
for (const fmt of FMT) {
  for (const chart of CHART) {
    const pivot = fmt === 'Tự động' && chart === 'Tự động';
    push({
      group: G,
      id: id(),
      ref: 'UC-08 DT',
      caseName: `Phân tích CC-SO-LIEU-01.xlsx — định dạng «${fmt}» · biểu đồ «${chart}»`,
      priority: pivot ? 'P0' : 'P1',
      prerequisites: PRE,
      testData: `File CC-SO-LIEU-01.xlsx (D-06). Định dạng=${fmt}; Biểu đồ=${chart}. Yêu cầu: «Tóm tắt số liệu và nhận xét xu hướng» (tuỳ chọn).`,
      steps: [
        '1. Mở tool.',
        '2. Upload CC-SO-LIEU-01.xlsx (click dropzone — không có nút Chọn tệp); chờ quét xong.',
        '3. (Tuỳ chọn) nhập yêu cầu phân tích ngắn.',
        `4. Định dạng kết quả: «${fmt}».`,
        `5. Mô tả biểu đồ: «${chart}».`,
        '6. Bấm «Phân tích». Lưu artifact.',
      ].join('\n'),
      expectedResult: [
        'CTA chạy; có kết quả (không còn «Chưa có kết quả»).',
        `Cấu hình vẫn hiện «${fmt}», «${chart}».`,
        '[PENDING Q-LUM-33] Không chấm % chất lượng — thu artifact.',
      ].join('\n'),
      technique: 'DT',
      coverage: 'Combination',
    });
  }
}

push({
  group: 'UC-08 Phân tích dữ liệu › [EG] File Word bảng',
  id: id(),
  ref: 'UC-08 EG',
  caseName: 'Phân tích với CC-BANG-01.docx nếu UI/API chấp nhận (accept ghi .xlsx/.csv/.pdf — ghi nhận chặn hoặc chạy)',
  priority: 'P2',
  prerequisites: PRE,
  testData: 'CC-BANG-01.docx — accept UI liệt kê .xlsx/.csv/.pdf',
  steps: '1. Thử upload CC-BANG-01.docx.\n2. Ghi nhận chấp nhận/từ chối.\n3. Nếu chấp nhận: mặc định auto → Phân tích.',
  expectedResult: 'Hoặc chặn đúng accept, hoặc chạy được — chép nguyên văn. Không bịa MIME.',
  technique: 'EG',
  coverage: 'Boundary',
});

push({
  group: 'UC-08 Phân tích dữ liệu › [ST] Lịch sử',
  id: id(),
  ref: 'UC-08 CCH',
  caseName: 'Lịch sử sau một lần phân tích thành công (auto × auto)',
  priority: 'P0',
  prerequisites: 'Đã chạy 1 DT thành công.',
  testData: 'CC-SO-LIEU-01.csv; Tự động × Tự động',
  steps: '1. Chạy một lần Phân tích.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-08 Phân tích dữ liệu › [EG] Negative',
  id: id(),
  ref: 'UC-08 NEG',
  caseName: 'Bấm Phân tích khi chưa chọn tệp',
  priority: 'P1',
  prerequisites: 'Mở tool; không file.',
  testData: 'Rỗng',
  steps: '1. Không file.\n2. Bấm Phân tích.\n3. Chép thông báo.',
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
    if (String(row.getCell(1).value || '').includes('Phân tích DL')) {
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
      'Module I - Công cụ · Phân tích DL',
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
