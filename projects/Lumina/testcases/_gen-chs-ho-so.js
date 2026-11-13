'use strict';
/** Sheet «Công cụ - HS điều hành» — Loại BC(4) × {paste,file} + EG/ST/NEG */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-hs-dieu-hanh.json');
const SHEET = 'Công cụ - HS điều hành';
const TYPE = ['Tự động', 'Tổng hợp', 'Theo dõi', 'Lưu trữ'];
const PRE =
  'Đăng nhập user. PASTE-HSDH-01 hoặc CC-CV-01.docx (Hồ sơ — file|paste). D-06 nếu file. Tiền tố QA-AUTOTEST-CC-HSDH. K-01/Q-LUM-33.';
const cases = [];
let n = 0;
const id = () => `CHS_${String(++n).padStart(2, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });
push({
  group: 'UC-18 QL hồ sơ ĐH › [EG] Mở tool',
  id: id(),
  ref: 'UC-18',
  caseName: 'Mở «Quản lý hồ sơ điều hành» — tab Chọn tệp/Dán văn bản + Loại BC + CTA Tạo báo cáo',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'seed_key=quan-ly-ho-so-dieu-hanh',
  steps: '1. /cong-cu → Quản lý hồ sơ điều hành.\n2. Quan sát form.',
  expectedResult: 'Có tab Chọn tệp và Dán văn bản. Loại báo cáo 4 mức. Không 404.',
  technique: 'EG',
  coverage: 'Happy path',
});
push({
  group: 'UC-18 QL hồ sơ ĐH › [EG] Mở tool',
  id: id(),
  ref: 'UC-18',
  caseName: 'Mặc định — chưa nguồn, kết quả trống',
  priority: 'P1',
  prerequisites: 'Đã mở CHS_01.',
  testData: 'Không nguồn',
  steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.',
  expectedResult: '«Chưa có kết quả». Loại BC mặc định Tự động.',
  technique: 'CL',
  coverage: 'Happy path',
});
for (const t of TYPE) {
  push({
    group: 'UC-18 QL hồ sơ ĐH › [DT] Paste × Loại BC',
    id: id(),
    ref: 'UC-18 DT',
    caseName: `Tạo BC từ PASTE-HSDH-01 — loại «${t}»`,
    priority: t === 'Tự động' ? 'P0' : 'P1',
    prerequisites: PRE,
    testData: `Paste PASTE-HSDH-01. Loại=${t}.`,
    steps: ['1. Mở tool → tab Dán văn bản.', '2. Dán PASTE-HSDH-01.', `3. Loại báo cáo: «${t}».`, '4. Bấm «Tạo báo cáo».'].join('\n'),
    expectedResult: `Có kết quả. Loại «${t}». [PENDING Q-LUM-33].`,
    technique: 'DT',
    coverage: 'Combination',
  });
}
for (const t of TYPE) {
  push({
    group: 'UC-18 QL hồ sơ ĐH › [DT] File × Loại BC',
    id: id(),
    ref: 'UC-18 DT',
    caseName: `Tạo BC từ CC-CV-01.docx — loại «${t}»`,
    priority: 'P1',
    prerequisites: PRE,
    testData: `File CC-CV-01.docx. Loại=${t}.`,
    steps: ['1. Mở tool → tab Chọn tệp.', '2. Upload CC-CV-01.docx; chờ quét.', `3. Loại báo cáo: «${t}».`, '4. Bấm «Tạo báo cáo».'].join('\n'),
    expectedResult: `Có kết quả. Loại «${t}». [PENDING Q-LUM-33].`,
    technique: 'DT',
    coverage: 'Combination',
  });
}
push({
  group: 'UC-18 QL hồ sơ ĐH › [ST] Lịch sử',
  id: id(),
  ref: 'UC-18 CCH',
  caseName: 'Lịch sử sau một lần tạo báo cáo thành công',
  priority: 'P0',
  prerequisites: 'Đã có 1 lần DT thành công.',
  testData: 'PASTE-HSDH; Loại Tự động',
  steps: '1. Chạy một lần.\n2. Mở Lịch sử.',
  expectedResult: 'Có mục lịch sử mới.',
  technique: 'ST',
  coverage: 'State transition',
});
push({
  group: 'UC-18 QL hồ sơ ĐH › [EG] Negative',
  id: id(),
  ref: 'UC-18 NEG',
  caseName: 'Bấm Tạo báo cáo khi chưa có hồ sơ (file/paste)',
  priority: 'P1',
  prerequisites: 'Mở tool; không nguồn.',
  testData: 'Không nguồn',
  steps: '1. Không nhập/upload.\n2. Bấm Tạo báo cáo.',
  expectedResult: 'Không chạy thành công thiếu nguồn.',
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
  ws.addRow(['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế']);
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
    ws.addRow([c.id, c.ref, c.caseName, c.priority, c.prerequisites, c.testData, c.steps, c.expectedResult, c.technique, c.coverage, '', '']).alignment = { wrapText: true, vertical: 'top' };
  }
  [12, 14, 48, 10, 36, 32, 48, 48, 10, 16, 14, 28].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  const tong = wb.getWorksheet('Tổng quan');
  let found = false;
  tong.eachRow((row, i) => {
    if (i === 1) return;
    if (String(row.getCell(1).value || '').includes('HS điều hành')) {
      found = true;
      row.getCell(2).value = cases.length;
      row.getCell(6).value = cases.length;
      row.getCell(7).value = '0% (chưa chạy)';
    }
  });
  if (!found) {
    let totalRow;
    tong.eachRow((row, i) => { if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
    const line = ['Module S - Công cụ · HS điều hành', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me'];
    if (totalRow) tong.spliceRows(totalRow, 0, line);
    else tong.addRow(line);
  }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
