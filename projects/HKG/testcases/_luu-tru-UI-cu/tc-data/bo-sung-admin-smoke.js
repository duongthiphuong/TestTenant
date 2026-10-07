// Admin module smoke — probe nav admin_A 2026-08-28
// HKG_SM_95 … HKG_SM_105 — chỉ mở list/màn, không CRUD hàng loạt (INVENTORY-reuse-pass)

const { PRE_ACC, PRE_WEB, CHUA_BUILD } = require('./_chung');

const PRE_ADMIN =
  '- `admin_A` (admin hệ thống) — có menu sidebar admin\n' +
  '- Nếu AccessDenied module → BLOCKED (quyền), không Failed';

function adminSmoke(group, id, caseName, priority, menuLabel, urlHint, expectedDetail) {
  return {
    group,
    id,
    caseName,
    priority,
    prerequisites: `${PRE_ACC}\n${PRE_WEB}\n${PRE_ADMIN}\n${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập `admin_A`\n' +
      '2. Mở menu **' +
      menuLabel +
      '**' +
      (urlHint ? ' (hoặc ' + urlHint + ')' : '') +
      '\n' +
      '3. Đợi load xong — ghi tiêu đề trang + URL\n' +
      '4. Quan sát grid/list hoặc empty state — chụp ảnh',
    expectedResult:
      '2–3. Màn mở được; **không** 404/5xx/AccessDenied.\n' +
      '4. ' +
      expectedDetail +
      '\nKhông assert số bản ghi cụ thể — ghi số đo được.',
  };
}

module.exports = [
  adminSmoke(
    'UC-25 Admin smoke (Web) › [EP] Quản lý phiên họp',
    'HKG_SM_95',
    '[Web] Quản lý loại phiên họp — danh sách load',
    'Low',
    'Quản lý phiên họp › Loại phiên họp',
    '`/admin/meeting-types`',
    'Grid/list loại phiên hiển thị hoặc empty state rõ.'
  ),
  adminSmoke(
    'UC-25 Admin smoke (Web) › [EP] Quản lý phiên họp',
    'HKG_SM_96',
    '[Web] Quản lý phòng họp — danh sách load',
    'Low',
    'Quản lý phiên họp › Phòng họp',
    '`/admin/meeting-rooms`',
    'Grid phòng họp hiển thị hoặc empty state rõ.'
  ),
  adminSmoke(
    'UC-25 Admin smoke (Web) › [EP] Quản lý phiên họp',
    'HKG_SM_97',
    '[Web] Quản lý khách mời — danh sách load',
    'Medium',
    'Quản lý phiên họp › Khách mời',
    '`/admin/meeting-guests`',
    'Grid khách mời hiển thị hoặc empty state rõ.'
  ),
  adminSmoke(
    'UC-25 Admin smoke (Web) › [EP] Phiếu biểu quyết',
    'HKG_SM_98',
    '[Web] Quản lý mẫu phiếu — danh sách load',
    'Low',
    'Quản lý phiếu › Mẫu phiếu',
    '`/admin/votings`',
    'Grid mẫu phiếu hiển thị hoặc empty state rõ.'
  ),
  adminSmoke(
    'UC-25 Admin smoke (Web) › [EP] Phiếu biểu quyết',
    'HKG_SM_99',
    '[Web] Quản lý phiếu biểu quyết — danh sách load',
    'Medium',
    'Quản lý phiếu › Phiếu lấy ý kiến',
    '`/admin/surveys` — tiêu đề «Danh sách phiếu lấy ý kiến»',
    'Grid phiếu hiển thị; ghi nhận cột trạng thái (D-10) nếu có.'
  ),
  adminSmoke(
    'UC-25 Admin smoke (Web) › [EP] Thư viện & biểu mẫu',
    'HKG_SM_100',
    '[Web] Thư viện tài liệu — màn danh sách load',
    'Medium',
    'Thư viện tài liệu',
    '`/admin/document-library`',
    'Danh sách thư mục/file hoặc empty state rõ.'
  ),
  adminSmoke(
    'UC-25 Admin smoke (Web) › [EP] Thư viện & biểu mẫu',
    'HKG_SM_101',
    '[Web] Cấu hình biểu mẫu / Biểu mẫu điện tử — màn load',
    'Low',
    'Cấu hình biểu mẫu',
    'hoặc Biểu mẫu điện tử',
    'Màn cấu hình/biểu mẫu hiển thị; không crash.'
  ),
  {
    group: 'UC-25 Admin smoke (Web) › [EP] Hệ thống',
    id: 'HKG_SM_102',
    caseName: '[Web] Quản lý người dùng — danh sách load (smoke, không sửa)',
    priority: 'Medium',
    prerequisites: `${PRE_ACC}\n${PRE_WEB}\n${PRE_ADMIN}\n${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập `admin_A`\n' +
      '2. Mở menu **Người dùng** (Hệ thống)\n' +
      '3. Ghi URL + tiêu đề\n' +
      '4. Quan sát grid — **không** tạo/sửa/xoá user trong case smoke',
    expectedResult:
      '2–4. Grid người dùng load; không 404/5xx.\nGhi số dòng quan sát — không ghi email/mật khẩu vào evidence.',
  },
  adminSmoke(
    'UC-25 Admin smoke (Web) › [EP] Hệ thống',
    'HKG_SM_103',
    '[Web] Cơ cấu tổ chức — cây đơn vị load',
    'Medium',
    'Cơ cấu tổ chức',
    '',
    'Cây/list đơn vị hiển thị hoặc empty state rõ.'
  ),
  {
    group: 'UC-25 Admin smoke (Web) › [EP] Hệ thống',
    id: 'HKG_SM_104',
    caseName: '[Web] Cập nhật APK — màn quản trị APK mở được',
    priority: 'Low',
    prerequisites: `${PRE_ACC}\n${PRE_WEB}\n${PRE_ADMIN}\n${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập `admin_A`\n' +
      '2. Mở menu **Cập nhật APK**\n' +
      '3. Ghi URL + form/upload hiển thị',
    expectedResult:
      '2–3. Màn Cập nhật APK mở được; có control upload hoặc danh sách phiên bản — không 404.',
  },
  adminSmoke(
    'UC-25 Admin smoke (Web) › [EP] Hệ thống',
    'HKG_SM_105',
    '[Web] Nhật ký bảo mật — danh sách log load',
    'Low',
    'Nhật ký bảo mật',
    '',
    'Grid log hiển thị hoặc empty state; không 5xx.'
  ),
];
