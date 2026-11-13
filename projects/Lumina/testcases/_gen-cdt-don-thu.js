'use strict';
/** Sheet «Công cụ - Đơn thư» — Loại(5)×ĐF(5) + Lĩnh vực(9) slice + EG/ST/NEG; file bắt buộc */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-don-thu.json');
const SHEET = 'Công cụ - Đơn thư';
const LOAI = ['Tự động', 'Khiếu nại', 'Tố cáo', 'Kiến nghị', 'Phản ánh'];
const DOMAIN = ['Tự động', 'Hộ tịch', 'Đất đai', 'Xây dựng', 'Giáo dục', 'Y tế', 'Kinh doanh', 'Môi trường', 'An ninh'];
const FMT = ['Tự động', 'Danh sách', 'Văn bản kết quả giải quyết', 'Phiếu xử lý từng bước', 'Thư trả lời'];
const PRE = 'Đăng nhập user. File Đơn thư* (CC-CV-01.docx). PASTE-DONTHU-01 vào Thông tin thêm (tuỳ chọn). Tiền tố QA-AUTOTEST-CC-DONTHU. K-01/Q-LUM-33. D-06 wait scan.';
const cases = []; let n = 0;
const id = () => `CDT_${String(++n).padStart(2, '0')}`;
const push = (r) => cases.push({ ...r, resultDev: '', actualResult: '' });
push({ group: 'UC-25 Đơn thư › [EG] Mở tool', id: id(), ref: 'UC-25', caseName: 'Mở «Xử lý đơn thư khiếu nại» — file* + Loại + Lĩnh vực + ĐF + CTA', priority: 'P0', prerequisites: PRE, testData: 'seed_key=xu-ly-don-thu', steps: '1. /cong-cu → Xử lý đơn thư.\n2. Quan sát form.', expectedResult: 'Form đủ control. File Đơn thư bắt buộc. Không 404.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-25 Đơn thư › [EG] Mở tool', id: id(), ref: 'UC-25', caseName: 'Mặc định — chưa file, kết quả trống', priority: 'P1', prerequisites: 'Đã mở CDT_01.', testData: 'Không nhập', steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả».', technique: 'CL', coverage: 'Happy path' });
for (const loai of LOAI) for (const fmt of FMT) {
  push({
    group: 'UC-25 Đơn thư › [DT] Loại × ĐF (Lĩnh vực=Tự động, file)', id: id(), ref: 'UC-25 DT',
    caseName: `Đơn thư file — loại «${loai}» · ĐF «${fmt}»`,
    priority: loai === 'Tự động' && fmt === 'Tự động' ? 'P0' : 'P1', prerequisites: PRE,
    testData: `File=CC-CV-01.docx. Loại=${loai}; ĐF=${fmt}; Lĩnh vực=Tự động.`,
    steps: ['1. Mở tool.', '2. Upload file; đợi quét xong.', `3. Loại: «${loai}».`, '4. Lĩnh vực: Tự động.', `5. ĐF: «${fmt}».`, '6. Bấm «Xử lý».'].join('\n'),
    expectedResult: `Có kết quả. Loại «${loai}», ĐF «${fmt}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
for (const dom of DOMAIN) {
  push({
    group: 'UC-25 Đơn thư › [DT] Lĩnh vực (đủ 9; Loại/ĐF mặc định)', id: id(), ref: 'UC-25 DT-DOM',
    caseName: `Đơn thư — lĩnh vực «${dom}»`,
    priority: 'P1', prerequisites: PRE,
    testData: `File=CC-CV-01.docx. Lĩnh vực=${dom}. Loại/ĐF=Tự động.`,
    steps: ['1. Mở tool.', '2. Upload + quét.', `3. Lĩnh vực: «${dom}».`, '4. Bấm Xử lý.'].join('\n'),
    expectedResult: `Có kết quả. Lĩnh vực «${dom}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
push({ group: 'UC-25 Đơn thư › [ST] Lịch sử', id: id(), ref: 'UC-25 CCH', caseName: 'Lịch sử sau một lần xử lý thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'File; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-25 Đơn thư › [EG] Negative', id: id(), ref: 'UC-25 NEG', caseName: 'Bấm Xử lý khi chưa chọn file Đơn thư*', priority: 'P1', prerequisites: 'Mở tool; chưa file.', testData: 'Không file', steps: '1. Không upload.\n2. Bấm Xử lý.', expectedResult: 'Không chạy thành công thiếu file*.', technique: 'EG', coverage: 'Negative' });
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
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes('Đơn thư')) { found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = ['Module U - Công cụ · Đơn thư', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
