// Bộ TC shell/header — bổ sung sau re-check UI probe 2026-08-28
// HKG_SM_78 … HKG_SM_86 — control thấy trên probe nhưng lượt bổ sung UC-15…22 bỏ sót.

const { PRE_ACC, PRE_WEB, CHUA_BUILD, DON_QA } = require('./_chung');

module.exports = [
  // ══════════════ UC-23 Shell / header toàn cục ══════════════
  {
    group: 'UC-23 Shell & header (Web) › [EP] Ngôn ngữ',
    id: 'HKG_SM_78',
    caseName: '[Web] Toggle English / EN — khung điều hướng dịch; đổi lại Tiếng Việt / VI',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Đã đăng nhập (ưu tiên `thanh_vien` hoặc `chu_tri` — menu gọn; `admin_A` cũng được)\n' +
      '- Probe 2026-08-28: header có **English / EN** và **Tiếng Việt / VI** (URL `/Abp/Languages/Switch?…`)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Mở Trang chủ — ghi 3–5 nhãn menu/sidebar **trước** toggle (vd «Trang chủ», «Phiên họp», «Đăng xuất»)\n' +
      '2. Bấm **English / EN** (hoặc menu **Ngôn ngữ** → EN)\n' +
      '3. Quan sát cùng vị trí menu/header — ghi nhãn sau toggle\n' +
      '4. Mở một trang nghiệp vụ (vd Trang chủ hoặc Phiếu biểu quyết) — ghi nhãn tiêu đề trang + 1 cột bảng nếu có\n' +
      '5. Bấm **Tiếng Việt / VI** — xác minh nhãn bước 1 quay lại\n' +
      '6. Chụp evidence trước/sau EN',
    expectedResult:
      '2–3. Không crash/5xx/trắng trang; ít nhất **một** nhãn khung điều hướng đổi sang tiếng Anh (vd Home, Logout — ghi đúng chuỗi UI).\n' +
      '4. Ghi nhận phạm vi dịch: khung nav vs nội dung trang (nội dung vẫn VI không = Fail nếu chưa chốt spec — Q-HKG-21).\n' +
      '5. Nhãn menu quay về tiếng Việt như bước 1.\n' +
      'Không thấy toggle → **Blocked** + ảnh header.',
  },
  {
    group: 'UC-23 Shell & header (Web) › [EP] Giao diện sáng/tối',
    id: 'HKG_SM_79',
    caseName: '[Web] Đổi theme Sáng / Tối / Nửa tối — UI áp dụng, không crash',
    priority: 'Low',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Probe: menu **Giao diện** · **Sáng** · **Tối** · **Nửa tối**\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập · mở Trang chủ\n' +
      '2. Ghi màu nền/header hiện tại (sáng/tối)\n' +
      '3. Chọn **Tối** (hoặc mục tương ứng trong menu Giao diện)\n' +
      '4. Quan sát thay đổi theme — chụp ảnh\n' +
      '5. Chọn **Sáng**\n' +
      '6. (Tuỳ chọn) Chọn **Nửa tối** nếu có — ghi nhận',
    expectedResult:
      '3–4. Theme **Tối** áp dụng rõ (nền/sidebar/header đổi — ghi mô tả evidence).\n' +
      '5. Quay **Sáng** thành công.\n' +
      '6. Nửa tối: áp dụng hoặc Not test nếu không có trên build.\n' +
      'Không có menu theme → Blocked + ảnh.',
  },
  {
    group: 'UC-23 Shell & header (Web) › [ST] Đăng xuất',
    id: 'HKG_SM_80',
    caseName: '[Web] Đăng xuất — về màn login, session hết hiệu lực',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Alias bất kỳ (vd `thanh_vien`)',
    steps:
      '1. Đăng nhập · xác nhận vào Trang chủ\n' +
      '2. Mở menu user → **Đăng xuất**\n' +
      '3. Quan sát URL/màn hình\n' +
      '4. Thử mở trực tiếp `/admin/meetings` hoặc `/admin` (F5)\n' +
      '5. Chụp màn hình',
    expectedResult:
      '2–3. Về màn **Đăng nhập** (hoặc trang public tương đương); không còn menu user đã đăng nhập.\n' +
      '4. Truy cập trang nội bộ bị chuyển về login/AccessDenied — **không** vào được dữ liệu phiên cũ.',
  },
  {
    group: 'UC-23 Shell & header (Web) › [EP] Tài khoản',
    id: 'HKG_SM_81',
    caseName: '[Web] Mở Tài khoản của tôi — hiển thị thông tin user đang đăng nhập',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Đã đăng nhập `thanh_vien` (hoặc alias có menu **Tài khoản của tôi**)',
    steps:
      '1. Mở menu user\n' +
      '2. Chọn **Tài khoản của tôi**\n' +
      '3. Ghi URL + tiêu đề trang\n' +
      '4. Đối chiếu tên hiển thị / email (alias) với `account.md` — không ghi mật khẩu vào evidence',
    expectedResult:
      '2–3. Màn tài khoản mở được; không 404/5xx.\n' +
      '4. Thông tin khớp user đang đăng nhập (tên hiển thị hoặc email — ghi alias, không credential).',
  },
  {
    group: 'UC-23 Shell & header (Web) › [EP] Tải app',
    id: 'HKG_SM_82',
    caseName: '[Web] Tải ứng dụng — mở link/modal APK, không lỗi',
    priority: 'Low',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Probe: menu **Tải ứng dụng** trên sidebar/header',
    steps:
      '1. Đăng nhập\n' +
      '2. Bấm **Tải ứng dụng**\n' +
      '3. Ghi: popup · tab mới · hoặc trang tải — URL đích\n' +
      '4. Xác minh có liên kết/file APK hoặc hướng dẫn tải (không trang trống)',
    expectedResult:
      '2–4. Mở được luồng tải app; không 404/5xx.\n' +
      'Nếu chỉ hiện QR/link ngoài — Passed + ghi URL quan sát được.',
  },
  {
    group: 'UC-23 Shell & header (Web) › [EP] Thông báo',
    id: 'HKG_SM_83',
    caseName: '[Web] Chuông thông báo — mở danh sách, không crash (smoke shell)',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- User có ≥0 thông báo (probe admin: «99+»; `chu_tri`: «2») — 0 cũng Passed nếu empty state rõ\n' +
      '- Khác `HKG_SM_72`: case này chỉ smoke **mở list** chuông, không bắt buộc click [Mời]',
    steps:
      '1. Đăng nhập\n' +
      '2. Bấm icon **chuông** / số thông báo trên header\n' +
      '3. Quan sát dropdown/panel danh sách\n' +
      '4. (Tuỳ chọn) đóng panel — UI ổn định',
    expectedResult:
      '2–3. Panel mở được; hiện danh sách thông báo **hoặc** empty state có nhãn — không crash.\n' +
      'Ghi số lượng/badge quan sát được (không assert ngưỡng).',
  },
  {
    group: 'UC-23 Shell & header (Web) › [EP] Trang chủ dashboard',
    id: 'HKG_SM_84',
    caseName: '[Web] Trang chủ — widget Lịch cá nhân và phiên hôm nay hiển thị',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Đã đăng nhập user có widget trang chủ (probe: «Lịch cá nhân», «Phiên họp hôm nay», «Xem tất cả»)',
    steps:
      '1. Mở `/admin` (Trang chủ)\n' +
      '2. Tìm khối **Lịch cá nhân** — ghi số liệu Hôm nay / Tuần này / Đang diễn ra nếu có\n' +
      '3. Tìm khối **Phiên họp hôm nay** hoặc tương đương\n' +
      '4. Bấm **Xem tất cả** nếu có — ghi URL đích',
    expectedResult:
      '2–3. Widget load được (số liệu hoặc empty state rõ — vd «Không có phiên họp hôm nay»).\n' +
      '4. Điều hướng hợp lệ (lịch/danh sách) — không 404.',
  },
  {
    group: 'UC-23 Shell & header (Web) › [EP] Grid phiên họp',
    id: 'HKG_SM_85',
    caseName: '[Web] Sao chép phiên từ grid — tiêu đề trống (UC) · nhập tiêu đề → Bản nháp trên list',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- `admin_A` · truy cập `/admin/meetings`\n' +
      '- Có ≥1 phiên nguồn để sao chép (vd fixture `QA-AUTOTEST-REG-F01-life-20260828`)\n' +
      '- UC Sao chép: **copy tất cả trừ Tiêu đề và phiếu biểu quyết** (`UseCaseUyQuyen` · D-20)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Mở `/admin/meetings` · tìm phiên nguồn\n' +
      '2. Nhấn **Sao chép** trên dòng grid\n' +
      '3. Quan sát form: **Tiêu đề trống** (không mang tiêu đề nguồn); các field khác đã copy\n' +
      '4. Để trống tiêu đề → nhấn **Lưu** — ghi nhận hệ chặn\n' +
      '5. Nhập tiêu đề (tiền tố `QA-AUTOTEST-…`; **được phép trùng** tiêu đề nguồn — D-20) → **Lưu**\n' +
      '6. Tìm bản mới trên list → mở sửa → đọc badge trạng thái',
    expectedResult:
      '3. Tiêu đề **trống** — đúng UC (không phải bug).\n' +
      '4. **Không** lưu được khi thiếu tiêu đề.\n' +
      '5. Lưu thành công; bản mới hiện trên list (kể cả khi tiêu đề trùng nguồn).\n' +
      '6. Trạng thái **Bản nháp** (D-08) — không mang trạng thái nguồn (Công bố/…).\n' +
      `${DON_QA} (xoá bản sao QA-AUTOTEST vừa tạo; **không** xoá fixture nguồn)`,
  },
  {
    group: 'UC-23 Shell & header (Web) › [EG] Trang lỗi',
    id: 'HKG_SM_86',
    caseName: '[Web] Trang 404 — nút «Đi đến trang chủ» hoạt động',
    priority: 'Low',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Probe: URL lỗi hiện «404 Không tìm thấy trang» + nút **Đi đến trang chủ**',
    steps:
      '1. Đăng nhập\n' +
      '2. Mở URL không tồn tại (vd path probe `/polls` → 404 trên build hiện tại)\n' +
      '3. Xác minh thông báo 404\n' +
      '4. Bấm **Đi đến trang chủ**\n' +
      '5. Ghi URL sau click',
    expectedResult:
      '3. Hiện trang lỗi 404 (hoặc trang lỗi hệ thống tương đương).\n' +
      '4–5. Về **Trang chủ** `/admin` — không kẹt trang lỗi.',
  },
];
