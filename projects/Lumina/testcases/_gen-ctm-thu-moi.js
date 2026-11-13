'use strict';
/**
 * Sheet «Công cụ - Thư mời» — DT Loại×Phong cách×Định dạng (6×5×6=180)
 * + 4 case Thành phần (multiselect) + EG/ST/NEG.
 * node projects/Lumina/testcases/_gen-ctm-thu-moi.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-thu-moi.json');
const SHEET = 'Công cụ - Thư mời';

const EVENT = ['Tự động', 'Hội nghị', 'Cuộc họp', 'Hội thảo', 'Lễ kỷ niệm', 'Buổi làm việc'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const FMT = ['Tự động', 'Văn bản thể thức NĐ30', 'HD 05', 'Bảng tổng hợp', 'Email', 'Văn bản thông thường'];
const ATT = ['Nội bộ cơ quan', 'Lãnh đạo cấp trên', 'Đối tác / Khách mời', 'Người dân'];

const PRE =
  'Đăng nhập user. PASTE-THUMOI-01 vào Thông tin sự kiện*. Thời gian/Địa điểm mẫu. Attachment tắt. Tiền tố QA-AUTOTEST-CC-THUMOI. K-01/Q-LUM-33.';

const cases = [];
let n = 0;
const id = () => `CTM_${String(++n).padStart(3, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });

push({
  group: 'UC-13 Soạn thư mời › [EG] Mở tool',
  id: id(),
  ref: 'UC-13',
  caseName: 'Mở «Soạn thư mời» — sự kiện* + thời gian + địa điểm + loại + thành phần + phong cách + định dạng + CTA',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=soan-thu-moi',
  steps: '1. /cong-cu → Soạn thư mời.\n2. Quan sát đủ control form và CTA Soạn thư mời.',
  expectedResult: 'Form đủ control. Attachment enabled=false. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});

push({
  group: 'UC-13 Soạn thư mời › [EG] Mở tool',
  id: id(),
  ref: 'UC-13',
  caseName: 'Mặc định — chưa sự kiện, kết quả trống',
  priority: 'P1',
  prerequisites: 'Đã mở CTM_001.',
  testData: 'Không nhập',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định Loại/Thành phần/Phong cách/Định dạng.',
  expectedResult: '«Chưa có kết quả». Mặc định: Loại Tự động; Thành phần Nội bộ; Phong cách/Định dạng Tự động — chép UI nếu khác.',
  technique: 'CL',
  coverage: 'Happy path',
});

const G = 'UC-13 Soạn thư mời › [DT] Loại × Phong cách × Định dạng (đủ 180; Thành phần=Nội bộ)';
for (const ev of EVENT) {
  for (const style of STYLE) {
    for (const fmt of FMT) {
      const pivot = ev === 'Tự động' && style === 'Tự động' && fmt === 'Tự động';
      push({
        group: G,
        id: id(),
        ref: 'UC-13 DT',
        caseName: `Thư mời PASTE-THUMOI — loại «${ev}» · PC «${style}» · ĐF «${fmt}»`,
        priority: pivot ? 'P0' : 'P1',
        prerequisites: PRE,
        testData: `Sự kiện=PASTE-THUMOI-01. Thời gian=08h30 25/11/2026. Địa điểm=Hội trường A. Thành phần=Nội bộ cơ quan. Loại=${ev}; PC=${style}; ĐF=${fmt}.`,
        steps: [
          '1. Mở tool.',
          '2. Dán PASTE-THUMOI-01 vào Thông tin sự kiện*.',
          '3. Thời gian: 08h30 ngày 25/11/2026. Địa điểm: Hội trường A.',
          '4. Thành phần: Nội bộ cơ quan.',
          `5. Loại sự kiện: «${ev}».`,
          `6. Phong cách: «${style}».`,
          `7. Định dạng: «${fmt}».`,
          '8. Bấm «Soạn thư mời». Lưu artifact.',
        ].join('\n'),
        expectedResult: [
          'CTA chạy; có kết quả.',
          `Loại «${ev}», PC «${style}», ĐF «${fmt}» vẫn hiện.`,
          '[PENDING Q-LUM-33] Thu artifact.',
        ].join('\n'),
        technique: 'DT',
        coverage: 'Combination',
      });
    }
  }
}

const G2 = 'UC-13 Soạn thư mời › [DT] Thành phần tham dự (đủ 4; còn lại mặc định)';
for (const att of ATT) {
  push({
    group: G2,
    id: id(),
    ref: 'UC-13 DT-ATT',
    caseName: `Thư mời — thành phần «${att}» (loại/PC/ĐF mặc định)`,
    priority: 'P1',
    prerequisites: PRE,
    testData: `Sự kiện=PASTE-THUMOI-01. Thành phần=${att}. Loại/PC/ĐF=Tự động.`,
    steps: [
      '1. Mở tool.',
      '2. Dán PASTE-THUMOI-01; điền thời gian/địa điểm mẫu.',
      `3. Thành phần tham dự: «${att}» (bỏ chọn mặc định nếu cần).`,
      '4. Loại/PC/ĐF: Tự động.',
      '5. Bấm Soạn thư mời.',
    ].join('\n'),
    expectedResult: `Chạy được; thành phần «${att}» được áp. [PENDING Q-LUM-33].`,
    technique: 'DT',
    coverage: 'Combination',
  });
}

push({
  group: 'UC-13 Soạn thư mời › [ST] Lịch sử',
  id: id(),
  ref: 'UC-13 CCH',
  caseName: 'Lịch sử sau một lần soạn thư mời thành công',
  priority: 'P0',
  prerequisites: 'Đã có 1 lần DT thành công.',
  testData: 'PASTE-THUMOI; mặc định',
  steps: '1. Chạy một lần Soạn thư mời.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});

push({
  group: 'UC-13 Soạn thư mời › [EG] Negative',
  id: id(),
  ref: 'UC-13 NEG',
  caseName: 'Bấm Soạn thư mời khi chưa nhập Thông tin sự kiện*',
  priority: 'P1',
  prerequisites: 'Mở tool; để trống sự kiện.',
  testData: 'Không sự kiện',
  steps: '1. Không nhập sự kiện*.\n2. Bấm Soạn thư mời. Chép thông báo.',
  expectedResult: 'Không chạy thành công thiếu sự kiện*: validation / CTA chặn.',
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
    if (String(row.getCell(1).value || '').includes('Thư mời')) {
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
      'Module N - Công cụ · Thư mời',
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
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length, first: cases[0].id, last: cases[cases.length - 1].id }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
