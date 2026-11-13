'use strict';
/** Sheet «Công cụ - Bài phát biểu» — Loại(5)×PC(5)×Độ dài(4)=100 + EG/ST/NEG */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-phat-bieu.json');
const SHEET = 'Công cụ - Bài phát biểu';
const LOAI = ['Tự động', 'Khai mạc', 'Bế mạc', 'Dẫn chương trình', 'Chỉ đạo'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];
const PRE = 'Đăng nhập user. PASTE-PHATBIEU-01 vào Dịp/chủ đề*. Attachment tắt. Tiền tố QA-AUTOTEST-CC-PHATBIEU. K-01/Q-LUM-33.';
const cases = [];
let n = 0;
const id = () => `CPB_${String(++n).padStart(3, '0')}`;
const push = (row) => cases.push({ ...row, resultDev: '', actualResult: '' });
push({ group: 'UC-19 Soạn bài PB › [EG] Mở tool', id: id(), ref: 'UC-19', caseName: 'Mở «Soạn bài phát biểu» — chủ đề* + Loại + PC + Độ dài + CTA Soạn bài', priority: 'P0', prerequisites: PRE, testData: 'seed_key=soan-bai-phat-bieu', steps: '1. /cong-cu → Soạn bài phát biểu.\n2. Quan sát form.', expectedResult: 'Form đủ control. Không 404.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-19 Soạn bài PB › [EG] Mở tool', id: id(), ref: 'UC-19', caseName: 'Mặc định — chưa chủ đề, kết quả trống', priority: 'P1', prerequisites: 'Đã mở CPB_001.', testData: 'Không nhập', steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả».', technique: 'CL', coverage: 'Happy path' });
const G = 'UC-19 Soạn bài PB › [DT] Loại × PC × Độ dài (đủ 100)';
for (const loai of LOAI) for (const style of STYLE) for (const len of LEN) {
  push({
    group: G, id: id(), ref: 'UC-19 DT',
    caseName: `Soạn từ PASTE-PHATBIEU — loại «${loai}» · PC «${style}» · ĐD «${len}»`,
    priority: loai === 'Tự động' && style === 'Tự động' && len === 'Tự động' ? 'P0' : 'P1',
    prerequisites: PRE,
    testData: `Chủ đề=PASTE-PHATBIEU-01. Loại=${loai}; PC=${style}; ĐD=${len}.`,
    steps: ['1. Mở tool.', '2. Dán PASTE-PHATBIEU-01.', `3. Loại: «${loai}».`, `4. Phong cách: «${style}».`, `5. Độ dài: «${len}».`, '6. Bấm «Soạn bài».'].join('\n'),
    expectedResult: `Có kết quả. Loại «${loai}», PC «${style}», ĐD «${len}». [PENDING Q-LUM-33].`,
    technique: 'DT', coverage: 'Combination',
  });
}
push({ group: 'UC-19 Soạn bài PB › [ST] Lịch sử', id: id(), ref: 'UC-19 CCH', caseName: 'Lịch sử sau một lần soạn bài thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'PASTE-PHATBIEU; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-19 Soạn bài PB › [EG] Negative', id: id(), ref: 'UC-19 NEG', caseName: 'Bấm Soạn bài khi chưa nhập Dịp/chủ đề*', priority: 'P1', prerequisites: 'Mở tool; trống chủ đề.', testData: 'Không chủ đề', steps: '1. Không nhập.\n2. Bấm Soạn bài.', expectedResult: 'Không chạy thành công thiếu chủ đề*.', technique: 'EG', coverage: 'Negative' });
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
    if (String(row.getCell(1).value || '').includes('Bài phát biểu')) {
      found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)';
    }
  });
  if (!found) {
    let totalRow;
    tong.eachRow((row, i) => { if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
    const line = ['Module T - Công cụ · Bài phát biểu', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me'];
    if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line);
  }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
