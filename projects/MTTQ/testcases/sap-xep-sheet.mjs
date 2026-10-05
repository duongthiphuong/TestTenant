/**
 * Xếp sheet: màn chính trước, màn phụ sau, từ công khai vào quản trị.
 * Không ghi đè testcase.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'testcase_MTTQ.xlsx');
const BASE = 'https://ubmattran-caobang.ddns.net';

const MODULES = [
  ['Dashboard công khai', '/'],
  ['Gửi kiến nghị', '/gui-phan-anh'],
  ['Tra cứu hồ sơ', '/tra-cuu'],
  ['Tin tức', '/tin-tuc'],
  ['Hướng dẫn sử dụng', '/huong-dan'],
  ['Đăng ký tài khoản', '/admin/Account/Register'],
  ['Đăng nhập', '/admin/Account/Login'],
  ['Dashboard tổng quan', '/admin/Home'],
  ['Hồ sơ kiến nghị', '/admin/Petitions'],
  ['Chi tiết hồ sơ', '/admin/Petitions/Detail'],
  ['Báo cáo', '/admin/Reports'],
  ['Thông báo', '/admin/Notifications'],
  ['Đăng bài', '/admin/Cms/BlogPosts'],
  ['Lĩnh vực', '/admin/Catalog/PetitionCategories'],
  ['Nhóm lĩnh vực', '/admin/Catalog/PetitionCategoryGroups'],
  ['Đối tượng', '/admin/Catalog/CitizenAudiences'],
  ['Tỉnh - TP', '/admin/Catalog/Provinces'],
  ['Xã - Phường', '/admin/Catalog/Wards'],
  ['Trạng thái', '/admin/Catalog/StatusConfigs'],
  ['Cấp đơn vị', '/admin/Catalog/UnitLevels'],
  ['Quy trình', '/admin/WorkflowConfig'],
  ['Hướng dẫn sử dụng quản trị', '/admin/UserGuides'],
  ['Đơn vị tổ chức', '/admin/Identity/OrganizationUnits'],
  ['phân quyền', '/admin/Identity/Roles'],
  ['Người dùng', '/admin/Identity/Users'],
  ['Loại claim', '/admin/Identity/ClaimTypes'],
  ['Nhật ký bảo mật', '/admin/Identity/SecurityLogs'],
  ['Thông tin trang', '/admin/Settings/SiteInfo'],
  ['Mẫu email', '/admin/Settings/EmailTemplates'],
  ['Cấu hình lọc trùng', '/admin/Catalog/DuplicateCheckSettings'],
  ['Quản lý thông báo', '/admin/NotificationManagement'],
  ['Yêu cầu xóa tài khoản', '/admin/AccountDeletionRequests'],
  ['Cấu hình Hub', '/admin/HubNotification/Config'],
  ['Kết nối Hub', '/admin/HubNotification/Connections'],
  ['Seed dữ liệu mẫu', '/admin/SeedTools'],
  ['Cập nhật APK', '/admin/download-app/publish'],
  ['Phiên bản app', '/admin/AppVersions'],
  ['Cài đặt', '/admin/SettingManagement'],
  ['Nhật ký kiểm tra', '/admin/AuditLogs'],
];

function link(p) {
  return p.startsWith('http') ? p : BASE + p;
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const list = wb.getWorksheet('Danh sách module');
const cu = list.rowCount;
if (cu > MODULES.length + 1) list.spliceRows(MODULES.length + 2, cu - MODULES.length - 1);
MODULES.forEach(([ten, pathName], i) => {
  const row = list.getRow(i + 2);
  row.getCell(1).value = i + 1;
  row.getCell(2).value = ten;
  row.getCell(3).value = link(pathName);
  row.commit();
});
const thuTuLocal = ['Tổng quan', 'Danh sách module', ...MODULES.map(([ten]) => ten)];
const co = new Set(thuTuLocal);
const conLai = wb.worksheets.map((ws) => ws.name).filter((n) => !co.has(n) && !n.startsWith('_'));
const an = wb.worksheets.map((ws) => ws.name).filter((n) => n.startsWith('_'));
[...thuTuLocal, ...conLai, ...an].forEach((name, i) => {
  const ws = wb.getWorksheet(name);
  if (ws) ws.orderNo = i;
});
await wb.xlsx.writeFile(XLSX);
console.log('local', MODULES.length);

const modules = MODULES.map(([ten, pathName]) => ({
  ten: ten === 'phân quyền' ? 'Phân quyền' : ten,
  link: link(pathName),
}));
const tao = await ghiSheet('datDanhSachModule', { xoa: [], modules });
console.log('datDanhSachModule', JSON.stringify(tao));
const tenSheet = ['Tổng quan', 'Danh sách module', ...modules.map((m) => m.ten)];
try {
  const xep = await ghiSheet('sapXepSheet', { ten: tenSheet });
  console.log('sapXepSheet', (xep.thuTu || []).join(' | '));
} catch (e) {
  console.log('sapXepSheet', e.message);
}
try {
  const tong = await ghiSheet('taoTongQuan', {});
  console.log('taoTongQuan', JSON.stringify({ ok: tong.ok, n: (tong.sheets || []).length, dau: (tong.sheets || []).slice(0, 12) }));
} catch (e) {
  console.log('taoTongQuan', e.message);
}
