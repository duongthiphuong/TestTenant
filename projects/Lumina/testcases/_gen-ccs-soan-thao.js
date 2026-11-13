'use strict';
/**
 * Sheet «Công cụ - Soạn thảo CV» — DT đủ Loại × Phong cách × Độ dài (7×5×4=140) + EG/ST/NEG.
 * Chạy: node projects/Lumina/testcases/_gen-ccs-soan-thao.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-soan-thao.json');
const SHEET = 'Công cụ - Soạn thảo CV';

const LOAI = ['Tự động', 'Thông báo', 'Đôn đốc', 'Hướng dẫn', 'Đề nghị', 'Báo cáo', 'Khác'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];

const PRE =
  'Đăng nhập user mở /cong-cu. Có PASTE-SOAN-01.txt (và CC-CV-01.docx nếu case đính kèm). Tiền tố QA-AUTOTEST-CC-SOAN-<RUN_ID>. D-06: nếu upload file tham chiếu thì chờ quét xong mới Soạn thảo.';

const cases = [];
let n = 0;
const nextId = () => `CCS_${String(++n).padStart(3, '0')}`;

function push(row) {
  cases.push({
    group: row.group,
    id: row.id,
    ref: row.ref,
    caseName: row.caseName,
    priority: row.priority,
    prerequisites: row.prerequisites,
    testData: row.testData,
    steps: row.steps,
    expectedResult: row.expectedResult,
    technique: row.technique,
    coverage: row.coverage,
    resultDev: '',
    actualResult: '',
  });
}

const G0 = 'UC-03 Soạn thảo công văn › [EG] Mở tool';
push({
  group: G0,
  id: nextId(),
  ref: 'UC-03',
  caseName: 'Mở «Soạn thảo công văn» — form nội dung* + loại + phong cách + độ dài + CTA Soạn thảo',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=soan-thao-cong-van',
  steps: [
    '1. Mở /cong-cu → Soạn thảo công văn.',
    '2. Quan sát: Tài liệu tham chiếu (tuỳ chọn), Nội dung/yêu cầu*, Loại công văn, Phong cách, Độ dài, CTA «Soạn thảo», Lịch sử.',
  ].join('\n'),
  expectedResult: 'Vào /cong-cu/{id}. Đủ control như trên. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: G0,
  id: nextId(),
  ref: 'UC-03',
  caseName: 'Mặc định form — chưa nhập nội dung, vùng kết quả trống',
  priority: 'P1',
  prerequisites: 'Đã mở tool (CCS_001).',
  testData: 'Không nhập nội dung',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định Loại/Phong cách/Độ dài và trạng thái CTA.',
  expectedResult: 'Thường mặc định «Tự động» cho 3 select. Kết quả «Chưa có kết quả». CTA: ghi nhận enabled/disabled khi thiếu nội dung*.',
  technique: 'CL',
  coverage: 'Happy path',
});

const G1 = 'UC-03 Soạn thảo công văn › [DT] Nội dung* × Loại × Phong cách × Độ dài (đủ 140)';
for (const loai of LOAI) {
  for (const style of STYLE) {
    for (const len of LEN) {
      const isPivot = loai === 'Tự động' && style === 'Tự động' && len === 'Tự động';
      push({
        group: G1,
        id: nextId(),
        ref: 'UC-03 DT',
        caseName: `Soạn thảo từ PASTE-SOAN-01 — loại «${loai}» · phong cách «${style}» · độ dài «${len}»`,
        priority: isPivot ? 'P0' : 'P1',
        prerequisites: PRE,
        testData: `Nội dung = toàn bộ PASTE-SOAN-01.txt. Loại=${loai}; Phong cách=${style}; Độ dài=${len}. Không đính kèm file (attachment optional). Tạo mới trong case.`,
        steps: [
          '1. Mở Soạn thảo công văn.',
          '2. Dán toàn bộ PASTE-SOAN-01.txt vào «Nội dung / yêu cầu*».',
          `3. Loại công văn: «${loai}».`,
          `4. Phong cách: «${style}».`,
          `5. Độ dài: «${len}».`,
          '6. Bấm «Soạn thảo». Chờ kết quả. Lưu artifact.',
        ].join('\n'),
        expectedResult: [
          'CTA chạy được; kết quả hiện (không còn «Chưa có kết quả»).',
          `Cấu hình vẫn hiện: loại «${loai}», phong cách «${style}», độ dài «${len}».`,
          len === 'Ngắn'
            ? 'Độ dài thiên ngắn hơn «Dài» trên cùng nội dung (R-22 nếu đối chiếu).'
            : len === 'Dài'
              ? 'Độ dài thiên dài hơn «Ngắn» trên cùng nội dung (R-22).'
              : 'Ghi nhận độ dài vào artifact.',
          '[PENDING Q-LUM-33] Không chấm % chất lượng nội dung đến khi có rubric — thu artifact.',
        ].join('\n'),
        technique: 'DT',
        coverage: 'Combination',
      });
    }
  }
}

const G2 = 'UC-03 Soạn thảo công văn › [EG] Đính kèm tài liệu tham chiếu (optional)';
push({
  group: G2,
  id: nextId(),
  ref: 'UC-03 ATT',
  caseName: 'Soạn thảo kèm file tham chiếu CC-CV-01.docx (chờ quét D-06) + mặc định auto',
  priority: 'P1',
  prerequisites: PRE,
  testData: 'File CC-CV-01.docx + PASTE-SOAN-01.txt; loại/phong cách/độ dài = Tự động',
  steps: [
    '1. Upload CC-CV-01.docx vào Tài liệu tham chiếu.',
    '2. Chờ quét xong (D-06).',
    '3. Dán PASTE-SOAN-01.txt.',
    '4. Giữ Tự động ×3 → Soạn thảo.',
  ].join('\n'),
  expectedResult: 'Chạy được sau quét; kết quả hiện; artifact. Q-LUM-33 chưa chấm %.',
  technique: 'EG',
  coverage: 'Happy path',
});

const G3 = 'UC-03 Soạn thảo công văn › [ST] Lịch sử';
push({
  group: G3,
  id: nextId(),
  ref: 'UC-03 CCH',
  caseName: 'Lịch sử ghi nhận sau một lần soạn thảo thành công',
  priority: 'P0',
  prerequisites: 'Đã chạy ít nhất 1 case DT thành công trong batch (hoặc chạy lại ngay). R-38 không dùng lịch sử có sẵn.',
  testData: 'PASTE-SOAN-01; loại Thông báo; phong cách Trang trọng; độ dài Vừa',
  steps: [
    '1. Chạy một lần Soạn thảo với cấu hình trên.',
    '2. Mở Lịch sử → mục mới nhất.',
  ].join('\n'),
  expectedResult: 'Có mục lịch sử mới khớp lần chạy.',
  technique: 'ST',
  coverage: 'State transition',
});

const G4 = 'UC-03 Soạn thảo công văn › [EG] Negative';
push({
  group: G4,
  id: nextId(),
  ref: 'UC-03 NEG',
  caseName: 'Bấm Soạn thảo khi để trống Nội dung / yêu cầu*',
  priority: 'P1',
  prerequisites: 'Mở tool; không nhập nội dung; không bắt buộc file.',
  testData: 'content rỗng',
  steps: '1. Xóa hết ô Nội dung/yêu cầu.\n2. Bấm Soạn thảo.\n3. Chép thông báo.',
  expectedResult:
    '[ASSUMPTION] Không sinh văn bản giả từ nội dung trống: validation/báo lỗi hoặc CTA không chạy. Chép nguyên văn.',
  technique: 'EG',
  coverage: 'Negative',
});

fs.writeFileSync(
  DRAFT,
  JSON.stringify({ sheet: SHEET, count: cases.length, generated_at: new Date().toISOString(), cases }, null, 2)
);

(async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  let ws = wb.getWorksheet(SHEET);
  if (ws) wb.removeWorksheet(ws.id);
  ws = wb.addWorksheet(SHEET);
  const headers = [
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
  ];
  ws.addRow(headers);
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
    if (String(row.getCell(1).value || '').includes('Soạn thảo')) {
      found = true;
      row.getCell(2).value = cases.length;
      row.getCell(6).value = cases.length;
      row.getCell(7).value = '0% (chưa chạy)';
    }
  });
  if (!found) {
    let totalRow = null;
    tong.eachRow((row, i) => {
      if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i;
    });
    const line = [
      'Module D - Công cụ · Soạn thảo CV',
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
  tong.eachRow((row) => {
    if (String(row.getCell(1).value || '').includes('TỔNG')) {
      row.getCell(2).value = 47 + 34 + 41 + cases.length;
    }
  });

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length, first: cases[0].id, last: cases[cases.length - 1].id }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
