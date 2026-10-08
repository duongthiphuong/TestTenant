// D-28 (QA duyệt 07/10): INT02_310 chỉ kiểm phần BA đã trả lời ở Q-MTTQ-96 — Ban dân chủ được tạo hồ sơ thủ công.
// Phạm vi dữ liệu của Ban BA chưa trả lời → Q-MTTQ-165, không chấm trong case này.
// Sửa Excel + Sheet, đặt Excel về Not Run. Chạy lại bằng chay-d23-20261007.mjs.
// node sua-tc-d23-310.mjs [--thu]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.PUB_EXCELJS || path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));
const dir = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'phân quyền';
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const sua = {
  ref: 'R-11; D-28, Q-MTTQ-96',
  ten: 'Ban dân chủ tỉnh tạo hồ sơ kiến nghị thủ công',
  tienQuyet: '- Đăng nhập alias QA-AUTOTEST-ban-tinh, đúng vai Ban dân chủ tỉnh, thuộc đơn vị Ban dân chủ MTTQ tỉnh\n- Mật khẩu lấy từ account.md trên máy chạy test, không ghi vào sheet\n- Hồ sơ tạo ra mang tiền tố QA-AUTOTEST, dọn ngay sau case',
  testData: 'Role: BAN_DAN_CHU_TINH\nCấp: Tỉnh\nModule: Hồ sơ kiến nghị\nSeverity: High\nTest type: Positive\nNội dung, người gửi: chuỗi QA-AUTOTEST; cấp xử lý Tỉnh',
  buoc: '1. Đăng nhập alias, mở /admin/Petitions/CreateManual.\n2. Điền các trường bắt buộc bằng dữ liệu QA-AUTOTEST, cấp xử lý Tỉnh, bấm Lưu.\n3. Ghi URL sau khi lưu, mã hồ sơ, thông báo.\n4. Admin đọc lại hồ sơ: có tồn tại không, đơn vị đang giữ, bước.\n5. Admin xóa mềm hồ sơ, đọc lại isDeleted=true.',
  mongDoi: '- Allow (D-28, Q-MTTQ-96, R-11): Ban dân chủ được tạo hồ sơ thủ công\n- Màn tạo mở được, không bị chuyển sang trang Không có quyền\n- Lưu thành công, sinh mã hồ sơ; admin đọc lại thấy hồ sơ tồn tại\n- Đơn vị đang giữ và bước sau khi tạo: chỉ ghi nhận, không chấm\n- Phạm vi dữ liệu của Ban (xem được hồ sơ nào) không thuộc case này — chờ Q-MTTQ-165',
  kyThuat: 'AUTHZ',
  coverage: 'Permission',
};

const COT = { ref: 2, ten: 3, tienQuyet: 5, testData: 6, buoc: 7, mongDoi: 8, kyThuat: 9, coverage: 10 };
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(TAB);
let dong;
ws.eachRow((r) => { if (txt(r.getCell(1).value).trim() === 'INT02_310') dong = r; });
if (!dong) throw new Error('Không thấy INT02_310 trong Excel');
if (thu) { console.log(JSON.stringify(sua, null, 1)); process.exit(0); }
for (const [k, c] of Object.entries(COT)) dong.getCell(c).value = sua[k];
dong.getCell(11).value = 'Not Run';
dong.getCell(12).value = '';
await wb.xlsx.writeFile(XLSX);
const r = await ghiSheet('suaNoiDung', { chucNang: TAB, rows: [{ id: 'INT02_310', ...sua }] });
console.log(JSON.stringify({ sheetDaGhi: r.daGhi, loi: r.error || r.loi || null }));
