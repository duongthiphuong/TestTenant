'use strict';
/** Sheet «Công cụ - Website» — PC(5)×ĐD(4) + EG/ST/NEG */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-website.json');
const SHEET = 'Công cụ - Website';
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];
const PRE = 'Đăng nhập user. PASTE-WEBSITE-01 vào Nội dung*. Không file. Tiền tố QA-AUTOTEST-CC-WEBSITE. K-01/Q-LUM-33.';
const cases = []; let n = 0;
const id = () => `CWS_${String(++n).padStart(2, '0')}`;
const push = (r) => cases.push({ ...r, resultDev: '', actualResult: '' });
push({ group: 'UC-29 Website › [EG] Mở tool', id: id(), ref: 'UC-29', caseName: 'Mở «Viết bài đăng website» — Nội dung* + PC + ĐD + CTA', priority: 'P0', prerequisites: PRE, testData: 'seed_key=viet-bai-website', steps: '1. /cong-cu → tool.\n2. Quan sát form.', expectedResult: 'Form đủ control. Không 404.', technique: 'EG', coverage: 'Happy path' });
push({ group: 'UC-29 Website › [EG] Mở tool', id: id(), ref: 'UC-29', caseName: 'Mặc định — chưa nội dung, kết quả trống', priority: 'P1', prerequisites: 'Đã mở CWS_01.', testData: 'Không nhập', steps: '1. Làm mới.\n2. Ghi nhận mặc định.', expectedResult: '«Chưa có kết quả».', technique: 'CL', coverage: 'Happy path' });
for (const style of STYLE) for (const len of LEN) {
  push({
    group: 'UC-29 Website › [DT] Phong cách × Độ dài', id: id(), ref: 'UC-29 DT',
    caseName: `Website PASTE — PC «${style}» · ĐD «${len}»`,
    priority: style === 'Tự động' && len === 'Tự động' ? 'P0' : 'P1', prerequisites: PRE,
    testData: `Nội dung=PASTE-WEBSITE-01. PC=${style}; ĐD=${len}.`,
    steps: ['1. Mở tool.', '2. Dán PASTE-WEBSITE-01.', `3. PC: «${style}».`, `4. ĐD: «${len}».`, '5. Bấm «Viết bài».'].join('\n'),
    expectedResult: `Có kết quả. PC «${style}», ĐD «${len}». [PENDING Q-LUM-33].`, technique: 'DT', coverage: 'Combination',
  });
}
push({ group: 'UC-29 Website › [ST] Lịch sử', id: id(), ref: 'UC-29 CCH', caseName: 'Lịch sử sau một lần viết bài thành công', priority: 'P0', prerequisites: 'Đã có 1 lần DT thành công.', testData: 'PASTE-WEBSITE; mặc định', steps: '1. Chạy một lần.\n2. Mở Lịch sử.', expectedResult: 'Có mục lịch sử mới.', technique: 'ST', coverage: 'State transition' });
push({ group: 'UC-29 Website › [EG] Negative', id: id(), ref: 'UC-29 NEG', caseName: 'Bấm Viết bài khi chưa nhập Nội dung*', priority: 'P1', prerequisites: 'Mở tool; trống.', testData: 'Không nội dung', steps: '1. Không nhập.\n2. Bấm Viết bài.', expectedResult: 'Không chạy thành công thiếu nội dung*.', technique: 'EG', coverage: 'Negative' });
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
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes('Website')) { found = true; row.getCell(2).value = cases.length; row.getCell(6).value = cases.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = ['Module U - Công cụ · Website', cases.length, 0, 0, 0, cases.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
