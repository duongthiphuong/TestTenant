'use strict';
/** Sheet «Công cụ - Thư đối ngoại» — Loại(6)×PC(5)×Định dạng(6)=180 + EG/ST/NEG */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-thu-dn.json');
const SHEET = 'Công cụ - Thư đối ngoại';
const LOAI = ['Tự động', 'Mời', 'Cảm ơn', 'Công tác', 'Chúc mừng', 'Khác'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const FMT = ['Tự động', 'Văn bản thể thức NĐ30', 'HD 05', 'Bảng tổng hợp', 'Email', 'Văn bản thông thường'];
const PRE = 'Đăng nhập user. PASTE-THUDN-01. Attachment tắt. Tiền tố QA-AUTOTEST-CC-THUDN. K-01/Q-LUM-33.';
const cases = []; let n = 0;
const id = () => `CDN_${String(++n).padStart(3, '0')}`;
const push = (r) => cases.push({ ...r, resultDev: '', actualResult: '' });
push({ group: 'UC-22 Soạn thư ĐN › [EG] Mở tool', id: id(), ref: 'UC-22', caseName: 'Mở «Soạn thư đối ngoại & hợp tác» — nội dung* + loại + PC + ĐF + CTA', priority: 'P0', prerequisites: PRE, testData: 'seed_key=soan-thu-doi-ngoai', steps: '1. /cong-cu → Soạn thư đối ngoại.\n2. Quan sát form.', expectedResult: 'Form đủ control. Không 404.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-22 Soạn thư ĐN › [EG] Mở tool', id: id(), ref: 'UC-22', caseName: 'Mặc định — chưa nội dung, kết quả trống', priority: 'P1', prerequisites: 'Đã mở CDN_001.', testData: 'Không nhập', steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả».', technique: 'CL', coverage: 'Happy path' });
for (const loai of LOAI) for (const style of STYLE) for (const fmt of FMT) {
  push({
    group: 'UC-22 Soạn thư ĐN › [DT] Loại × PC × ĐF (đủ 180)', id: id(), ref: 'UC-22 DT',
    caseName: `Thư ĐN PASTE — loại «${loai}» · PC «${style}» · ĐF «${fmt}»`,
    priority: loai === 'Tự động' && style === 'Tự động' && fmt === 'Tự động' ? 'P0' : 'P1', prerequisites: PRE,
    testData: `Nội dung=PASTE-THUDN-01. Loại=${loai}; PC=${style}; ĐF=${fmt}.`,
    steps: ['1. Mở tool.', '2. Dán PASTE-THUDN-01.', `3. Loại thư: «${loai}».`, `4. Phong cách: «${style}».`, `5. Định dạng: «${fmt}».`, '6. Bấm «Soạn thư».'].join('\n'),
    expectedResult: `Có kết quả. Loại «${loai}», PC «${style}», ĐF «${fmt}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
push({ group: 'UC-22 Soạn thư ĐN › [ST] Lịch sử', id: id(), ref: 'UC-22 CCH', caseName: 'Lịch sử sau một lần soạn thư thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'PASTE-THUDN; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-22 Soạn thư ĐN › [EG] Negative', id: id(), ref: 'UC-22 NEG', caseName: 'Bấm Soạn thư khi chưa nhập Nội dung*', priority: 'P1', prerequisites: 'Mở tool; trống nội dung.', testData: 'Không nội dung', steps: '1. Không nhập.\n2. Bấm Soạn thư.', expectedResult: 'Không chạy thành công thiếu nội dung*.', technique: 'EG', coverage: 'Negative' });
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
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes('Thư đối ngoại')) { found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = ['Module W - Công cụ · Thư đối ngoại', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
