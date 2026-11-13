'use strict';
/** Sheet «Công cụ - Quyết định» — Loại(6)×PC(5) + HL(4) + EG/ST/NEG */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-quyet-dinh.json');
const SHEET = 'Công cụ - Quyết định';
const LOAI = ['Tự động', 'Về nhân sự', 'Về tổ chức', 'Tài chính - ngân sách', 'Xử lý công việc', 'Khác'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const HL = ['Tự động', 'Kể từ ngày ký', 'Từ ngày cụ thể', 'Khác'];
const PRE = 'Đăng nhập user. PASTE-QUYETDINH-01. Cơ quan/Số mẫu. Tiền tố QA-AUTOTEST-CC-QUYETDINH. K-01/Q-LUM-33.';
const cases = []; let n = 0;
const id = () => `CQD_${String(++n).padStart(2, '0')}`;
const push = (r) => cases.push({ ...r, resultDev: '', actualResult: '' });
push({ group: 'UC-21 Soạn QĐ › [EG] Mở tool', id: id(), ref: 'UC-21', caseName: 'Mở «Soạn Quyết định» — nội dung* + loại + HL + PC + CTA', priority: 'P0', prerequisites: PRE, testData: 'seed_key=soan-quyet-dinh', steps: '1. /cong-cu → Soạn Quyết định.\n2. Quan sát form.', expectedResult: 'Form đủ control. Không 404.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-21 Soạn QĐ › [EG] Mở tool', id: id(), ref: 'UC-21', caseName: 'Mặc định — chưa nội dung, kết quả trống', priority: 'P1', prerequisites: 'Đã mở CQD_01.', testData: 'Không nhập', steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả».', technique: 'CL', coverage: 'Happy path' });
for (const loai of LOAI) for (const style of STYLE) {
  push({
    group: 'UC-21 Soạn QĐ › [DT] Loại × PC (HL=Tự động)', id: id(), ref: 'UC-21 DT',
    caseName: `QĐ PASTE — loại «${loai}» · PC «${style}»`,
    priority: loai === 'Tự động' && style === 'Tự động' ? 'P0' : 'P1', prerequisites: PRE,
    testData: `Nội dung=PASTE-QUYETDINH-01. Loại=${loai}; PC=${style}; HL=Tự động.`,
    steps: ['1. Mở tool.', '2. Dán PASTE-QUYETDINH-01; điền cơ quan/số mẫu.', `3. Loại: «${loai}».`, '4. HL: Tự động.', `5. PC: «${style}».`, '6. Bấm Soạn quyết định.'].join('\n'),
    expectedResult: `Có kết quả. Loại «${loai}», PC «${style}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
for (const hl of HL) {
  push({
    group: 'UC-21 Soạn QĐ › [DT] Hiệu lực (đủ 4; Loại/PC mặc định)', id: id(), ref: 'UC-21 DT-HL',
    caseName: `QĐ — hiệu lực «${hl}»`,
    priority: 'P1', prerequisites: PRE,
    testData: `PASTE-QUYETDINH-01. HL=${hl}. Loại/PC=Tự động. Ngày hiệu lực nếu cần.`,
    steps: ['1. Mở tool.', '2. Dán nội dung mẫu.', `3. HL: «${hl}».`, hl === 'Từ ngày cụ thể' ? '4. Ngày hiệu lực: 01/01/2027.' : '4. (bỏ qua ngày nếu không cần).', '5. Bấm Soạn quyết định.'].join('\n'),
    expectedResult: `Có kết quả. HL «${hl}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
push({ group: 'UC-21 Soạn QĐ › [ST] Lịch sử', id: id(), ref: 'UC-21 CCH', caseName: 'Lịch sử sau một lần soạn QĐ thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'PASTE-QUYETDINH; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-21 Soạn QĐ › [EG] Negative', id: id(), ref: 'UC-21 NEG', caseName: 'Bấm Soạn quyết định khi chưa nhập Nội dung*', priority: 'P1', prerequisites: 'Mở tool; trống nội dung.', testData: 'Không nội dung', steps: '1. Không nhập.\n2. Bấm Soạn quyết định.', expectedResult: 'Không chạy thành công thiếu nội dung*.', technique: 'EG', coverage: 'Negative' });
fs.writeFileSync(DRAFT, JSON.stringify({ sheet: SHEET, count: cases.length, cases }, null, 2));
(async () => {
  const wb = new ExcelJS.Workbook(); await wb.xlsx.readFile(XLSX);
  let ws = wb.getWorksheet(SHEET); if (ws) wb.removeWorksheet(ws.id); ws = wb.addWorksheet(SHEET);
  ws.addRow(['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế']);
  ws.getRow(1).font = { bold: true }; let last = null;
  for (const c of cases) {
    if (c.group !== last) { const gr = ws.addRow([c.group]); ws.mergeCells(gr.number, 1, gr.number, 12); gr.font = { bold: true, color: { argb: 'FFFFFFFF' } }; gr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } }; last = c.group; }
    ws.addRow([c.id, c.ref, c.caseName, c.priority, c.prerequisites, c.testData, c.steps, c.expectedResult, c.technique, c.coverage, '', '']).alignment = { wrapText: true, vertical: 'top' };
  }
  [12, 14, 48, 10, 36, 32, 48, 48, 10, 16, 14, 28].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  const tong = wb.getWorksheet('Tổng quan'); let found = false; let totalRow;
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes('Quyết định')) { found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = ['Module V - Công cụ · Quyết định', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
