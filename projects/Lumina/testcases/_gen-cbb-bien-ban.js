'use strict';
/** Sheet «Công cụ - Biên bản» — ĐF(6)×PC(5) + ĐD(4) slice + EG/ST/NEG + file|paste */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-bien-ban.json');
const SHEET = 'Công cụ - Biên bản';
const FMT = ['Tự động', 'Văn bản thể thức NĐ30', 'HD 05', 'Bảng tổng hợp', 'Email', 'Văn bản thông thường'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];
const PRE = 'Đăng nhập user. PASTE-BIENBAN-01 vào Nội dung*. File Ghi chú tuỳ chọn. Tiền tố QA-AUTOTEST-CC-BIENBAN. K-01/Q-LUM-33.';
const cases = []; let n = 0;
const id = () => `CBB_${String(++n).padStart(2, '0')}`;
const push = (r) => cases.push({ ...r, resultDev: '', actualResult: '' });
push({ group: 'UC-23 Biên bản › [EG] Mở tool', id: id(), ref: 'UC-23', caseName: 'Mở «Viết biên bản họp» — Nội dung* + ĐF + PC + ĐD + CTA', priority: 'P0', prerequisites: PRE, testData: 'seed_key=viet-bien-ban-hop', steps: '1. /cong-cu → Viết biên bản họp.\n2. Quan sát form.', expectedResult: 'Form đủ control. Không 404.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-23 Biên bản › [EG] Mở tool', id: id(), ref: 'UC-23', caseName: 'Mặc định — chưa nội dung, kết quả trống', priority: 'P1', prerequisites: 'Đã mở CBB_01.', testData: 'Không nhập', steps: '1. Làm mới tool.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả».', technique: 'CL', coverage: 'Happy path' });
for (const fmt of FMT) for (const style of STYLE) {
  push({
    group: 'UC-23 Biên bản › [DT] Định dạng × PC (ĐD=Tự động, paste)', id: id(), ref: 'UC-23 DT',
    caseName: `Biên bản PASTE — ĐF «${fmt}» · PC «${style}»`,
    priority: fmt === 'Tự động' && style === 'Tự động' ? 'P0' : 'P1', prerequisites: PRE,
    testData: `Nội dung=PASTE-BIENBAN-01. ĐF=${fmt}; PC=${style}; ĐD=Tự động.`,
    steps: ['1. Mở tool.', '2. Dán PASTE-BIENBAN-01.', `3. ĐF: «${fmt}».`, `4. PC: «${style}».`, '5. ĐD: Tự động.', '6. Bấm «Tạo biên bản».'].join('\n'),
    expectedResult: `Có kết quả. ĐF «${fmt}», PC «${style}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
for (const len of LEN) {
  push({
    group: 'UC-23 Biên bản › [DT] Độ dài (đủ 4; ĐF/PC mặc định)', id: id(), ref: 'UC-23 DT-LEN',
    caseName: `Biên bản — độ dài «${len}»`,
    priority: 'P1', prerequisites: PRE,
    testData: `PASTE-BIENBAN-01. ĐD=${len}. ĐF/PC=Tự động.`,
    steps: ['1. Mở tool.', '2. Dán nội dung mẫu.', `3. ĐD: «${len}».`, '4. Bấm Tạo biên bản.'].join('\n'),
    expectedResult: `Có kết quả. ĐD «${len}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
push({ group: 'UC-23 Biên bản › [DT] File đính kèm', id: id(), ref: 'UC-23 FILE', caseName: 'Biên bản từ file Ghi chú (nếu có) + PASTE tối thiểu', priority: 'P1', prerequisites: PRE, testData: 'File mẫu + PASTE-BIENBAN-01 nếu form yêu cầu nội dung*', steps: '1. Mở tool.\n2. Upload file ghi chú (nếu có).\n3. Dán PASTE nếu Nội dung* còn trống.\n4. Chạy CTA.', expectedResult: 'Có kết quả hoặc BLOCKED nếu thiếu file mẫu shared.', technique: 'DT', coverage: 'Combination' });
push({ group: 'UC-23 Biên bản › [ST] Lịch sử', id: id(), ref: 'UC-23 CCH', caseName: 'Lịch sử sau một lần tạo biên bản thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'PASTE-BIENBAN; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-23 Biên bản › [EG] Negative', id: id(), ref: 'UC-23 NEG', caseName: 'Bấm Tạo biên bản khi chưa nhập Nội dung*', priority: 'P1', prerequisites: 'Mở tool; trống nội dung.', testData: 'Không nội dung', steps: '1. Không nhập.\n2. Bấm Tạo biên bản.', expectedResult: 'Không chạy thành công thiếu nội dung*.', technique: 'EG', coverage: 'Negative' });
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
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes('Biên bản')) { found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = ['Module U - Công cụ · Biên bản', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
