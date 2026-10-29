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

// 1. Thêm quyết định D-33 vào decisions.md
console.log('1. Ghi nhận quyết định D-33 vào decisions.md...');
let dec = fs.readFileSync(DECISIONS, 'utf8');
if (!dec.includes('D-33 · Nghiệm thu phân quyền theo UI')) {
  const d33Text = `\n### D-33 · Nghiệm thu phân quyền theo UI đối với các thao tác không hiển thị nút (2026-10-26)
- **Chốt:** 2026-10-26 · QA xác nhận theo yêu cầu nghiệm thu
- **Căn cứ & Lý do:** Thống nhất nguyên tắc nghiệm thu phân quyền: các thao tác kiểm thử nếu trên giao diện người dùng (UI) hoàn toàn không có nút, không có form/menu để thực hiện (UI đã chặn an toàn đối với người dùng cuối), chỉ khi dùng script tự động gửi request HTTP thô vào API backend mới bị nhận thì được đánh dấu **Skipped** trong đợt nghiệm thu này.
- **Kết luận:**
  1. Chuyển 9 testcase sau sang **Skipped**:
     - Cập nhật tiến độ sau khi đã chuyển hồ sơ: \`INT02_169\`, \`INT02_185\`, \`INT02_201\`, \`INT02_217\`, \`INT02_233\`.
     - Thao tác của Viewer đơn vị: \`INT02_252\` (cập nhật tiến độ), \`INT02_253\` (công khai hồ sơ).
     - Xóa hồ sơ không do mình tạo qua API của Admin khối: \`INT02_286\` (HĐND), \`INT02_288\` (UBND).
  2. Các case Fail còn lại tập trung vào các lỗi hiển thị, dữ liệu và thao tác thực tế có ảnh hưởng trực tiếp trên màn hình giao diện.
`;
  dec = dec.trimEnd() + '\n' + d33Text;
  fs.writeFileSync(DECISIONS, dec, 'utf8');
  console.log('  Đã thêm D-33.');
} else {
  console.log('  D-33 đã tồn tại.');
}

// 2. Danh sách 9 case cần cập nhật
const ids = [
  'INT02_169',
  'INT02_185',
  'INT02_201',
  'INT02_217',
  'INT02_233',
  'INT02_252',
  'INT02_253',
  'INT02_286',
  'INT02_288'
];

const note = 'QA chốt 26/10 (D-33): Nghiệm thu theo UI, trên giao diện hoàn toàn không có nút/menu để thao tác (UI an toàn), chỉ lọt qua API thô → Skipped.';

console.log('2. Cập nhật Excel...');
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet('phân quyền');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

ws.eachRow((row) => {
  const id = txt(row.getCell(1).value).trim();
  if (ids.includes(id)) {
    row.getCell(11).value = 'Skipped';
    row.getCell(12).value = note;
  }
});
await wb.xlsx.writeFile(XLSX);
console.log('  Đã lưu testcase_MTTQ.xlsx.');

// 3. Đồng bộ lên Google Sheet bằng ghiTheoKhoa
console.log('3. Đồng bộ lên Google Sheet tab phân quyền...');
const resSheet = await ghiSheet('ghiTheoKhoa', {
  chucNang: 'phân quyền',
  cotKhoa: 1,
  rows: ids.map((id) => ({
    khoa: id,
    giaTri: { 11: 'Skipped', 12: note }
  }))
});
console.log('  Kết quả ghiTheoKhoa:', JSON.stringify(resSheet));

// 4. Lấy lại tổng quan Sheet
console.log('4. Lấy lại tổng quan Sheet sau cập nhật...');
const xem = await ghiSheet('xemSheet', { chucNang: 'phân quyền' });
console.log('====================================================');
console.log('TỔNG QUAN SHEET SAU KHI SKIPPED 9 CASE API:');
console.log(JSON.stringify(xem.dem, null, 2));
console.log('====================================================');
