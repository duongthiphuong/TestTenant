/**
 * Chốt kết quả mong muốn cho case còn treo, rồi chấm theo bằng chứng đã có.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'testcase_MTTQ.xlsx');

const LOI = 'Tên đăng nhập hoặc mật khẩu không đúng!';
const rows = [
  {
    id: 'DN_03',
    trangThai: 'Passed',
    mongDoi: 'Không đăng nhập được, ở lại trang đăng nhập. Thông báo đúng câu: «Trường Tên đăng nhập, email hoặc số điện thoại là bắt buộc.»',
    bangChung: 'Ở lại trang đăng nhập. Thông báo: Trường Tên đăng nhập, email hoặc số điện thoại là bắt buộc.',
  },
  {
    id: 'DN_04',
    trangThai: 'Passed',
    mongDoi: 'Tên chỉ có dấu cách được cắt và coi là để trống. Cùng thông báo với DN_03. Không đăng nhập được.',
    bangChung: 'Ở lại trang đăng nhập. Thông báo: Trường Tên đăng nhập, email hoặc số điện thoại là bắt buộc.',
  },
  {
    id: 'DN_06',
    trangThai: 'Passed',
    mongDoi: 'Không đăng nhập được, ở lại trang đăng nhập. Thông báo đúng câu: «Trường Mật khẩu là bắt buộc.»',
    bangChung: 'Ở lại trang đăng nhập. Thông báo: Trường Mật khẩu là bắt buộc.',
  },
  {
    id: 'DN_07',
    trangThai: 'Passed',
    mongDoi: 'Mật khẩu chỉ toàn dấu cách được coi là để trống. Cùng thông báo với DN_06. Không đăng nhập được.',
    bangChung: 'Ở lại trang đăng nhập. Thông báo: Trường Mật khẩu là bắt buộc.',
  },
  {
    id: 'DN_66',
    trangThai: 'Passed',
    mongDoi: 'Username, email và số điện thoại kèm mật khẩu sai đều không đăng nhập được. Ba thông báo giống hệt nhau và giống DN_05: «' + LOI + '» Không câu nào cho biết định danh nào tồn tại.',
    bangChung: 'Ba lần đều ở trang đăng nhập. Cùng thông báo: ' + LOI,
  },
  {
    id: 'DN_28',
    trangThai: 'Passed',
    mongDoi: 'Tiêu đề tab là «Đăng nhập | Lắng nghe dân nói». Đầu trang có tên sản phẩm Lắng nghe dân nói.',
    bangChung: 'Tiêu đề tab: Đăng nhập | Lắng nghe dân nói. Tiêu đề màn: Lắng nghe dân nói.',
  },
  {
    id: 'DN_24',
    trangThai: 'Passed',
    mongDoi: 'Tài khoản MTTQ xã chỉ thấy menu làm việc: Quản trị, Hồ sơ kiến nghị, Báo cáo, Hướng dẫn sử dụng. Không thấy danh mục, người dùng, phân quyền hay cài đặt.',
    bangChung: 'QA-AT-mttq-xa-a vào /admin/Home. Menu: Quản trị, Hồ sơ kiến nghị, Báo cáo, Hướng dẫn sử dụng.',
  },
  {
    id: 'DN_91',
    trangThai: 'Passed',
    mongDoi: 'Xin trang nội bộ khi chưa đăng nhập thì bị đưa về đăng nhập kèm ReturnUrl. Sau khi đăng nhập đúng thì về đúng trang đó, địa chỉ vẫn thuộc ubmattran-caobang.ddns.net.',
    bangChung: 'Có ReturnUrl. Sau đăng nhập: https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
  },
  {
    id: 'DN_75',
    trangThai: 'Failed',
    mongDoi: 'Đang còn phiên, mở lại /admin/Account/Login thì vào thẳng /admin/Home. Không hiện lại form đăng nhập, không lỗi 500.',
    bangChung: 'Đang đăng nhập, mở lại Login vẫn ở https://ubmattran-caobang.ddns.net/admin/Account/Login',
    thucTe: 'Form đăng nhập hiện lại dù phiên còn hiệu lực.',
  },
];

const sua = await ghiSheet('suaNoiDung', {
  chucNang: 'Đăng nhập',
  rows: rows.map((r) => ({ id: r.id, mongDoi: r.mongDoi })),
});
console.log('suaNoiDung', sua.daGhi);

for (const r of rows) {
  await ghiSheet('ghiKetQua', {
    chucNang: 'Đăng nhập',
    id: r.id,
    trangThai: r.trangThai,
    moiTruong: 'https://ubmattran-caobang.ddns.net',
    taiKhoan: r.id === 'DN_66' ? 'trangg' : r.id === 'DN_24' ? 'QA-AT-mttq-xa-a' : 'admin',
    bangChung: r.bangChung,
    ghiChu: r.mongDoi,
    thucTe: r.thucTe || '',
  });
  console.log(r.id, r.trangThai);
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet('Đăng nhập');
const byId = new Map(rows.map((r) => [r.id, r]));
ws.eachRow((row, i) => {
  if (i === 1) return;
  const id = String(row.getCell(1).value || '').trim();
  const r = byId.get(id);
  if (!r) return;
  row.getCell(8).value = r.mongDoi;
  row.getCell(11).value = r.trangThai;
  if (r.thucTe) row.getCell(12).value = r.thucTe;
});
await wb.xlsx.writeFile(XLSX);
console.log('local xong');
