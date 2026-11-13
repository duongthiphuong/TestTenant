'use strict';
/** Sheet «Công cụ - FAQ» — Nhóm ĐT(6)×file|paste + Số câu BVA + EG/ST/NEG */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-faq.json');
const SHEET = 'Công cụ - FAQ';
const AUD = ['Tự động', 'Người dân', 'Doanh nghiệp', 'Cán bộ xã', 'Học sinh', 'Đơn vị nghiên cứu'];
const COUNTS = [3, 10, 50];
const PRE = 'Đăng nhập user. PASTE-FAQ-01 hoặc file tài liệu chính sách. Tiền tố QA-AUTOTEST-CC-FAQ. K-01/Q-LUM-33.';
const cases = []; let n = 0;
const id = () => `CFQ_${String(++n).padStart(2, '0')}`;
const push = (r) => cases.push({ ...r, resultDev: '', actualResult: '' });
push({ group: 'UC-24 FAQ › [EG] Mở tool', id: id(), ref: 'UC-24', caseName: 'Mở «Xây dựng FAQ giải đáp chính sách» — file|paste + Số câu + Nhóm ĐT + CTA', priority: 'P0', prerequisites: PRE, testData: 'seed_key=xay-dung-faq-chinh-sach', steps: '1. /cong-cu → FAQ.\n2. Quan sát form.', expectedResult: 'Form đủ control. Không 404.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-24 FAQ › [EG] Mở tool', id: id(), ref: 'UC-24', caseName: 'Mặc định — chưa nội dung, kết quả trống; Số câu mặc định 10', priority: 'P1', prerequisites: 'Đã mở CFQ_01.', testData: 'Không nhập', steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả».', technique: 'CL', coverage: 'Happy path' });
for (const aud of AUD) {
  push({
    group: 'UC-24 FAQ › [DT] Nhóm ĐT × paste', id: id(), ref: 'UC-24 DT-P',
    caseName: `FAQ PASTE — nhóm «${aud}» · Số câu 10`,
    priority: aud === 'Tự động' ? 'P0' : 'P1', prerequisites: PRE,
    testData: `Nội dung=PASTE-FAQ-01. Nhóm=${aud}; Số câu=10.`,
    steps: ['1. Mở tool.', '2. Tab Dán văn bản → PASTE-FAQ-01.', `3. Nhóm ĐT: «${aud}».`, '4. Số câu: 10.', '5. Bấm «Tạo FAQ».'].join('\n'),
    expectedResult: `Có kết quả. Nhóm «${aud}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
for (const count of COUNTS) {
  if (count === 10) continue;
  push({
    group: 'UC-24 FAQ › [DT] Số câu BVA (paste, nhóm Tự động)', id: id(), ref: 'UC-24 DT-C',
    caseName: `FAQ PASTE — Số câu ${count}`,
    priority: 'P1', prerequisites: PRE,
    testData: `PASTE-FAQ-01. Số câu=${count}. Nhóm=Tự động.`,
    steps: ['1. Mở tool.', '2. Dán PASTE-FAQ-01.', `3. Số câu: ${count}.`, '4. Bấm Tạo FAQ.'].join('\n'),
    expectedResult: `Có kết quả. Số câu ${count}. [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Boundary',
  });
}
push({ group: 'UC-24 FAQ › [DT] File tài liệu', id: id(), ref: 'UC-24 FILE', caseName: 'FAQ từ file tài liệu chính sách (Chọn tệp)', priority: 'P1', prerequisites: PRE, testData: 'File mẫu chính sách; nhóm Tự động; Số câu 10', steps: '1. Mở tool.\n2. Chọn tệp.\n3. Đợi quét xong (D-06).\n4. Bấm Tạo FAQ.', expectedResult: 'Có kết quả hoặc BLOCKED nếu thiếu file mẫu.', technique: 'DT', coverage: 'Combination' });
push({ group: 'UC-24 FAQ › [ST] Lịch sử', id: id(), ref: 'UC-24 CCH', caseName: 'Lịch sử sau một lần tạo FAQ thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'PASTE-FAQ; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-24 FAQ › [EG] Negative', id: id(), ref: 'UC-24 NEG', caseName: 'Bấm Tạo FAQ khi chưa có file và chưa dán nội dung', priority: 'P1', prerequisites: 'Mở tool; trống.', testData: 'Không nội dung', steps: '1. Không nhập/upload.\n2. Bấm Tạo FAQ.', expectedResult: 'Không chạy thành công thiếu đầu vào.', technique: 'EG', coverage: 'Negative' });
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
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes('FAQ')) { found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = ['Module U - Công cụ · FAQ', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
