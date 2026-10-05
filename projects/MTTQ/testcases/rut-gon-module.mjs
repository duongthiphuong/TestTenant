/**
 * Rút sheet «Màn hình UAT» còn danh sách module: tên + URL.
 * Thêm sheet «Quản trị» — mỗi mục menu một dòng, không đoạn mô tả.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'testcase_MTTQ.xlsx');

const TEN = {
  MH_001: 'Trang chủ',
  MH_002: 'Gửi kiến nghị',
  MH_003: 'Tra cứu hồ sơ',
  MH_004: 'Tin tức',
  MH_005: 'Chi tiết tin',
  MH_006: 'Hướng dẫn sử dụng',
  MH_007: 'Chi tiết hồ sơ công khai',
  MH_008: 'Chính sách bảo mật',
  MH_009: 'Điều khoản dịch vụ',
  MH_010: 'Tải ứng dụng',
  MH_011: 'Xóa tài khoản',
  MH_012: 'Đăng nhập',
  MH_013: 'Đăng ký',
  MH_014: 'Quên mật khẩu',
  MH_015: 'Menu Quản trị',
  MH_016: 'Tổng quan',
  MH_017: 'Hồ sơ kiến nghị',
  MH_018: 'Thêm hồ sơ thủ công',
  MH_019: 'Nhập hồ sơ từ Excel',
  MH_020: 'Chi tiết hồ sơ',
  MH_021: 'Báo cáo',
  MH_022: 'Tự lập báo cáo',
  MH_023: 'Chi tiết báo cáo',
  MH_024: 'Thông báo',
  MH_025: 'Quản lý thông báo',
  MH_026: 'Lĩnh vực',
  MH_027: 'Nhóm lĩnh vực',
  MH_028: 'Đối tượng',
  MH_029: 'Tỉnh/TP',
  MH_030: 'Xã/Phường',
  MH_031: 'Trạng thái',
  MH_032: 'Cấp đơn vị',
  MH_033: 'Cấu hình lọc trùng',
  MH_034: 'Cấu hình quy trình',
  MH_035: 'Quy trình cấp tỉnh',
  MH_036: 'Quy trình cấp xã',
  MH_037: 'Đơn vị tổ chức',
  MH_038: 'Vai trò',
  MH_039: 'Người dùng',
  MH_040: 'Loại claim',
  MH_041: 'Nhật ký bảo mật',
  MH_042: 'Tài khoản của tôi',
  MH_043: 'Nhật ký bảo mật của tôi',
  MH_044: 'Phiên đăng nhập',
  MH_045: 'Đăng nhập bên ngoài',
  MH_046: 'Thông tin trang',
  MH_047: 'Mẫu email',
  MH_048: 'Yêu cầu xóa tài khoản',
  MH_049: 'Cấu hình Hub',
  MH_050: 'Kết nối Hub',
  MH_051: 'Chi tiết kết nối Hub',
  MH_052: 'Seed dữ liệu mẫu',
  MH_053: 'Cập nhật APK',
  MH_054: 'Phiên bản app',
  MH_055: 'Cài đặt',
  MH_056: 'Nhật ký kiểm tra',
  MH_057: 'Đăng bài',
  MH_058: 'Hướng dẫn sử dụng quản trị',
};

const QUAN_TRI = [
  ['QT_01', '/admin/Identity/OrganizationUnits', 'Đơn vị tổ chức'],
  ['QT_02', '/admin/Identity/Roles', 'Vai trò'],
  ['QT_03', '/admin/Identity/Users', 'Người dùng'],
  ['QT_04', '/admin/Identity/ClaimTypes', 'Loại claim'],
  ['QT_05', '/admin/Identity/SecurityLogs', 'Nhật ký bảo mật'],
  ['QT_06', '/admin/Settings/SiteInfo', 'Thông tin trang'],
  ['QT_07', '/admin/Settings/EmailTemplates', 'Mẫu email'],
  ['QT_08', '/admin/Catalog/DuplicateCheckSettings', 'Cấu hình lọc trùng'],
  ['QT_09', '/admin/NotificationManagement', 'Quản lý thông báo'],
  ['QT_10', '/admin/AccountDeletionRequests', 'Yêu cầu xóa tài khoản'],
  ['QT_11', '/admin/HubNotification/Config', 'Cấu hình Hub'],
  ['QT_12', '/admin/HubNotification/Connections', 'Kết nối Hub'],
  ['QT_13', '/admin/SeedTools', 'Seed dữ liệu mẫu'],
  ['QT_14', '/admin/download-app/publish', 'Cập nhật APK'],
  ['QT_15', '/admin/AppVersions', 'Phiên bản app'],
  ['QT_16', '/admin/SettingManagement', 'Cài đặt'],
  ['QT_17', '/admin/AuditLogs', 'Nhật ký kiểm tra'],
];

function ngan(id, url, ten) {
  return {
    id,
    ref: url,
    ten,
    uuTien: 'P1',
    tienQuyet: 'Đăng nhập admin',
    testData: url,
    buoc: 'Mở từ menu Quản trị.',
    mongDoi: 'Màn mở được.',
    kyThuat: 'CL',
    coverage: 'Module',
  };
}

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  return String(v);
}

async function local() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet('Màn hình UAT');
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value).trim();
    if (!TEN[id]) return;
    row.getCell(3).value = TEN[id];
    row.getCell(5).value = '';
    row.getCell(6).value = textOf(row.getCell(2).value).trim();
    row.getCell(7).value = 'Mở màn.';
    row.getCell(8).value = 'Màn mở được.';
  });

  let qt = wb.getWorksheet('Quản trị');
  if (qt) wb.removeWorksheet(qt.id);
  qt = wb.addWorksheet('Quản trị');
  const headers = ['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế'];
  qt.addRow(headers);
  qt.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  qt.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  for (const [id, url, ten] of QUAN_TRI) {
    const r = ngan(id, url, ten);
    qt.addRow([r.id, r.ref, r.ten, r.uuTien, r.tienQuyet, r.testData, r.buoc, r.mongDoi, r.kyThuat, r.coverage, '', '']);
  }
  qt.views = [{ state: 'frozen', ySplit: 1 }];

  const ov = wb.getWorksheet('Tổng quan');
  let co = false;
  ov.eachRow((row) => { if (textOf(row.getCell(1).value).trim() === 'Quản trị') co = true; });
  if (!co) {
    const n = 10;
    ov.spliceRows(n, 0, []);
    ov.getCell(n, 1).value = 'Quản trị';
    ov.getCell(n, 2).value = { formula: `COUNTIF('Quản trị'!A2:A2000,"*_*")` };
    ov.getCell(n, 3).value = { formula: `COUNTIF('Quản trị'!K2:K2000,"Passed")` };
    ov.getCell(n, 4).value = { formula: `COUNTIF('Quản trị'!K2:K2000,"Failed")` };
    ov.getCell(n, 5).value = { formula: `COUNTIF('Quản trị'!K2:K2000,"Blocked")` };
    ov.getCell(n, 6).value = { formula: `B${n}-C${n}-D${n}-E${n}` };
    ov.getCell(n, 7).value = { formula: `IF(B${n}=0,0,C${n}/B${n})` };
    ov.getCell(n, 8).value = { formula: `IF(COUNTIF(Report!D2:D2000,A${n})=0,"",MAXIFS(Report!A2:A2000,Report!D2:D2000,A${n}))` };
  }
  await wb.xlsx.writeFile(XLSX);
}

async function google() {
  const sua = Object.entries(TEN).map(([id, ten]) => ({
    id,
    ten,
    tienQuyet: '',
    testData: '',
    buoc: 'Mở màn.',
    mongDoi: 'Màn mở được.',
  }));
  for (let i = 0; i < sua.length; i += 15) {
    const res = await ghiSheet('suaNoiDung', { chucNang: 'Màn hình UAT', rows: sua.slice(i, i + 15) });
    console.log('sửa Màn hình UAT', res.daGhi);
  }
  const rows = QUAN_TRI.map(([id, url, ten]) => ngan(id, url, ten));
  const tao = await ghiSheet('taoSheetChucNang', { chucNang: 'Quản trị', rows });
  console.log('Quản trị', JSON.stringify(tao));
}

await local();
console.log('Đã rút workbook local');
await google();
