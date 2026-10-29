import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require('exceljs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const XLSX = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
const DECISIONS = path.join(repo, 'projects/MTTQ/decisions.md');

const id = 'INT02_385';
const note = 'QA chốt 26/10 (D-34): Case kiểm tra phím Tab / Accessibility cho nút Xóa file cho phép Skipped trong đợt này.';

// 1. Ghi nhận vào decisions.md
console.log('1. Cập nhật decisions.md...');
let dec = fs.readFileSync(DECISIONS, 'utf8');
if (!dec.includes('D-34 · Cho phép Skipped case phím Tab (INT02_385)')) {
  const d34Text = `\n### D-34 · Cho phép Skipped case phím Tab / Accessibility (INT02_385) (2026-10-26)
- **Chốt:** 2026-10-26 · QA xác nhận theo yêu cầu nghiệm thu
- **Kết luận:** Testcase \`INT02_385\` (Nút «Xóa» cạnh file thao tác được bằng bàn phím / phím Tab) được chuyển sang **Skipped** trong đợt nghiệm thu này theo quyết định của QA.
- **Ảnh hưởng:** Sheet «phân quyền» dòng INT02_385 chuyển sang Skipped; Fail giảm 1.
`;
  dec = dec.trimEnd() + '\n' + d34Text;
  fs.writeFileSync(DECISIONS, dec, 'utf8');
  console.log('  Đã thêm D-34 vào decisions.md.');
} else {
  console.log('  D-34 đã tồn tại.');
}

// 2. Cập nhật file Excel testcase_MTTQ.xlsx
console.log('2. Cập nhật Excel testcase_MTTQ.xlsx...');
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet('phân quyền');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

ws.eachRow((row) => {
  if (txt(row.getCell(1).value).trim() === id) {
    row.getCell(11).value = 'Skipped';
    row.getCell(12).value = note;
  }
});
await wb.xlsx.writeFile(XLSX);
console.log('  Đã lưu testcase_MTTQ.xlsx.');

// 3. Cập nhật Google Sheet tab phân quyền
console.log('3. Cập nhật Google Sheet...');
const resSheet = await ghiSheet('ghiTheoKhoa', {
  chucNang: 'phân quyền',
  cotKhoa: 1,
  rows: [
    {
      khoa: id,
      giaTri: { 11: 'Skipped', 12: note }
    }
  ]
});
console.log('  Kết quả ghiTheoKhoa:', JSON.stringify(resSheet));

// 4. Lấy lại tổng quan Sheet sau cập nhật
console.log('4. Lấy lại tổng quan Sheet sau cập nhật...');
const xem = await ghiSheet('xemSheet', { chucNang: 'phân quyền' });
console.log('====================================================');
console.log('TỔNG QUAN SHEET SAU KHI SKIPPED INT02_385:');
console.log(JSON.stringify(xem.dem, null, 2));
console.log('====================================================');
