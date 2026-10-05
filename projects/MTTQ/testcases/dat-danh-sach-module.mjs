/**
 * Một sheet «Danh sách module» (STT, Tên module, Đường link).
 * Mỗi tên module là một sheet testcase. Sheet đã có case thì giữ nguyên.
 * Xoá «Màn hình UAT» và «Quản trị».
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
  ['phân quyền', '/admin/Identity/Roles', 'Phân quyền'],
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

const XOA = [
  'Chi tiết tin',
  'Chi tiết hồ sơ công khai',
  'Chính sách bảo mật',
  'Điều khoản dịch vụ',
  'Tải ứng dụng',
  'Xóa tài khoản',
  'Đăng ký',
  'Đăng ký ',
  'Quên mật khẩu',
  'Thêm hồ sơ thủ công',
  'Nhập hồ sơ từ Excel',
  'Tự lập báo cáo',
  'Chi tiết báo cáo',
  'Quy trình cấp tỉnh',
  'Quy trình cấp xã',
  'Chi tiết kết nối Hub',
  'Tài khoản của tôi',
  'Nhật ký bảo mật của tôi',
  'Phiên đăng nhập',
  'Đăng nhập bên ngoài',
  'Trang chủ',
  'Vai trò',
  'Cấu hình quy trình',
  'PUB-01 Dashboard công khai',
  '_bo_qua',
];

const HEADERS = ['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế'];

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  if (typeof v === 'object' && v.text) return String(v.text);
  return String(v);
}

function link(path) {
  return path.startsWith('http') ? path : BASE + path;
}

for (const [ten] of MODULES) {
  if (ten.length > 31 || /[\\/?*[\]:]/.test(ten)) throw new Error('Tên sheet không hợp lệ: ' + ten + ' (' + ten.length + ')');
}

function congThuc(ws, n, ten) {
  const q = `'${ten.replace(/'/g, "''")}'`;
  ws.getCell(n, 1).value = ten;
  ws.getCell(n, 2).value = { formula: `COUNTIF(${q}!A2:A2000,"*_*")` };
  ws.getCell(n, 3).value = { formula: `COUNTIF(${q}!K2:K2000,"Passed")` };
  ws.getCell(n, 4).value = { formula: `COUNTIF(${q}!K2:K2000,"Failed")` };
  ws.getCell(n, 5).value = { formula: `COUNTIF(${q}!K2:K2000,"Blocked")` };
  ws.getCell(n, 6).value = { formula: `B${n}-C${n}-D${n}-E${n}` };
  ws.getCell(n, 7).value = { formula: `IF(B${n}=0,0,C${n}/B${n})` };
  ws.getCell(n, 8).value = { formula: `IF(COUNTIF(Report!D2:D2000,A${n})=0,"",MAXIFS(Report!A2:A2000,Report!D2:D2000,A${n}))` };
}

async function local() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  for (const name of ['Màn hình UAT', 'Quản trị', 'Danh sách module', ...XOA]) {
    const ws = wb.getWorksheet(name);
    if (!ws) continue;
    if (XOA.includes(name) && ws.rowCount > 1 && textOf(ws.getRow(2).getCell(1).value)) continue;
    wb.removeWorksheet(ws.id);
  }
  const list = wb.addWorksheet('Danh sách module', { properties: {} });
  list.addRow(['STT', 'Tên module', 'Đường link']);
  list.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  list.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  MODULES.forEach(([ten, pathName], i) => list.addRow([i + 1, ten, link(pathName)]));
  list.views = [{ state: 'frozen', ySplit: 1 }];
  list.getColumn(1).width = 8;
  list.getColumn(2).width = 36;
  list.getColumn(3).width = 62;

  let tao = 0;
  for (const [ten] of MODULES) {
    if (wb.getWorksheet(ten)) continue;
    const ws = wb.addWorksheet(ten);
    ws.addRow(HEADERS);
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    tao++;
  }

  const ov = wb.getWorksheet('Tổng quan');
  let noteRow = 0;
  ov.eachRow((row, i) => {
    if (textOf(row.getCell(1).value).startsWith('Thêm chức năng mới')) noteRow = i;
  });
  if (!noteRow) throw new Error('Không thấy dòng hướng dẫn trên Tổng quan');
  const note = textOf(ov.getRow(noteRow).getCell(1).value);
  ov.spliceRows(4, noteRow - 4, ...Array.from({ length: MODULES.length }, () => []));
  MODULES.forEach(([ten], i) => congThuc(ov, 4 + i, ten));
  ov.getCell(4 + MODULES.length, 1).value = note;
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ local: true, modules: MODULES.length, sheetMoi: tao }));
}

await local();
try {
  const tao = await ghiSheet('datDanhSachModule', {
    xoa: XOA,
    modules: MODULES.map(([ten, pathName, tenGoogle]) => ({ ten: tenGoogle || ten, link: link(pathName) })),
  });
  console.log('datDanhSachModule', JSON.stringify(tao));
  try {
    const tong = await ghiSheet('taoTongQuan', {});
    console.log('taoTongQuan', JSON.stringify({ ok: tong.ok, n: (tong.sheets || []).length }));
  } catch (e) {
    console.log('taoTongQuan da chay, doi soat:', e.message);
  }
} catch (e) {
  console.error('GOOGLE', e.message);
  process.exitCode = 2;
}
