// Jordan Missing #29–#36 — bổ sung 2026-08-28 (QA yêu cầu sau lượt shell)
// HKG_SM_87 … HKG_SM_94

const { PRE_ACC, PRE_WEB, PRE_MEETINGS, CHUA_BUILD, DON_QA, depends } = require('./_chung');

module.exports = [
  // ══════════════ UC-24 Missing Jordan — vòng đời & ủy quyền nâng ══════════════
  {
    group: 'UC-24 Missing Jordan › [ST] Sửa sau công bố',
    id: 'HKG_SM_87',
    caseName: '[Web] Sửa phiên đã Công bố — trạng thái quay Chờ duyệt (README §4.1)',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- `admin_A` · phiên QA-AUTOTEST-suaCB-… ở **Công bố** (sau SM_67 hoặc admin công bố riêng)\n' +
      '- `quan_ly` có quyền QL lịch đơn vị (Q-HKG-17)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập `admin_A` · mở modal **Chỉnh sửa** phiên QA-AUTOTEST-suaCB…\n' +
      '2. Sửa field tối thiểu (vd tiêu đề thêm hậu tố QA-AUTOTEST-sua)\n' +
      '3. **Lưu** / **Hoàn thành** theo UI\n' +
      '4. Đọc badge/cột Trạng thái trên list\n' +
      '5. Đăng nhập `quan_ly` — xác minh phiên xuất hiện **Chờ duyệt** (hoặc queue duyệt tương đương)',
    expectedResult:
      '3–4. Sau sửa phiên đã Công bố, trạng thái **Chờ duyệt** (không còn Công bố cho tới khi duyệt lại).\n' +
      '5. QL lịch thấy phiên chờ duyệt.\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-24 Missing Jordan › [ST] Chuyển trạng thái ✗',
    id: 'HKG_SM_88',
    caseName: '[Web] Không bắt đầu phiên khi chưa Công bố — Bản nháp / Chờ duyệt',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Phiên QA-AUTOTEST-khongbatdau-… ở **Bản nháp** hoặc **Chờ duyệt** (không Công bố)\n' +
      '- `chu_tri` hoặc `thu_ky` được gán trên phiên\n' +
      `${PRE_MEETINGS}`,
    steps:
      '1. Đăng nhập `chu_tri` (hoặc `thu_ky`)\n' +
      '2. Thử vào phiên QA-AUTOTEST-khongbatdau… (nếu UI cho mở)\n' +
      '3. Tìm nút **Bắt đầu phiên họp**\n' +
      '4. Nếu thấy nút — thử bấm; nếu không thấy — ghi trạng thái nút',
    expectedResult:
      '4. **Không** chuyển sang **Đang diễn ra** từ Bản nháp/Chờ duyệt — nút ẩn/disabled hoặc thao tác bị từ chối + thông báo.\n' +
      'Badge phiên vẫn Bản nháp/Chờ duyệt.\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-24 Missing Jordan › [ST] Ủy quyền đa nguồn',
    id: 'HKG_SM_89',
    caseName: '[Web] Nhận ủy quyền từ hai nguồn — đồng ý một nguồn hủy nguồn còn lại (README §4.3)',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Cần **3 alias**: A và B (người ủy quyền) + C (người nhận) — Q-HKG-01\n' +
      '- Cùng phiên QA-AUTOTEST-uq-da-… · A và B đều ủy quyền cho C (chưa đồng ý)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. A ủy quyền cho C (màn chờ phiên → **Ủy quyền thay mặt**)\n' +
      '2. B ủy quyền cho C trên **cùng phiên**\n' +
      '3. Đăng nhập C — mở danh sách ủy quyền chờ\n' +
      '4. **Đồng ý** ủy quyền từ A\n' +
      '5. Kiểm lại danh sách — ủy quyền từ B\n' +
      '6. Mở lịch cá nhân C (nếu truy cập được) — số sự kiện phiên',
    expectedResult:
      '4. Ủy quyền A → đã đồng ý.\n' +
      '5. Ủy quyền từ B **bị hủy/tự huỷ** hoặc không còn treo «chờ đồng ý» (README §4.3).\n' +
      '6. Lịch C chỉ phản ánh một nguồn ủy quyền đã chấp nhận.\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-24 Missing Jordan › [ST] Hủy ủy quyền',
    id: 'HKG_SM_90',
    caseName: '[Web] Người ủy quyền huỷ ủy quyền đã gửi — người nhận mất phiên trên lịch',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      `${depends('HKG_SM_59', 'đã tạo ủy quyền chờ đồng ý — hoặc tạo mới trên phiên QA-AUTOTEST-uq-huy-…')}\n` +
      '- Người nhận **chưa** đồng ý\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập người nhận — ghi phiên có/không trên lịch trước huỷ (nếu UI hiện khi chờ)\n' +
      '2. Đăng nhập `thanh_vien` (người ủy quyền)\n' +
      '3. Mở màn chờ phiên (nơi đã tạo ủy quyền qua **Ủy quyền thay mặt**) → **Huỷ** ủy quyền đã gửi\n' +
      '4. Đăng nhập lại người nhận\n' +
      '5. Kiểm thông báo + lịch/danh sách ủy quyền',
    expectedResult:
      '3. Huỷ thành công; không còn treo «chờ đồng ý».\n' +
      '4–5. Người nhận có thông báo huỷ (nếu hệ gửi) · phiên **không** còn trên lịch cá nhân như được ủy quyền (README §4.3).\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-24 Missing Jordan › [EG] Biên quyền Quản trị phiên',
    id: 'HKG_SM_91',
    caseName: '[Web] Thành viên thường không mở được Quản trị phiên trên grid',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- `thanh_vien` được mời phiên QA-AUTOTEST-uq-da-… hoặc fixture read-only (không vai quản trị)\n' +
      '- Thử lối vào `/admin/meetings` nếu bị AccessDenied → dùng màn chờ/deep link (Q-HKG-18)',
    steps:
      '1. Đăng nhập `thanh_vien`\n' +
      '2. Thử mở `/admin/meetings` — nếu AccessDenied, ghi BLOCKED bước grid và thử từ màn phiên user được phép\n' +
      '3. Tìm nút **Quản trị** trên dòng phiên hoặc trong phiên\n' +
      '4. Nếu thấy — thử mở tab **Tài liệu** quản trị và thao tác sửa',
    expectedResult:
      '3. **Không** có nút Quản trị, HOẶC mở bị **AccessDenied** / 403.\n' +
      '4. Không sửa được tài liệu/thành phần ở mức quản trị phiên.\n' +
      'AccessDenied `/admin/meetings` toàn trang → BLOCKED Environment (Q-HKG-18), không Failed nghiệp vụ nếu không quan sát được grid.',
  },
  {
    group: 'UC-24 Missing Jordan › [EP] Hủy phiên + thông báo',
    id: 'HKG_SM_92',
    caseName: '[Web] Hủy phiên Công bố — thành phần nhận thông báo (README §4.1)',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Phiên QA-AUTOTEST-huyTB-… **Công bố** · có `thanh_vien` trong thành phần\n' +
      '- `admin_A` có quyền hủy\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập `thanh_vien` — ghi số thông báo/chuông trước hủy\n' +
      '2. Đăng nhập `admin_A` · **Hủy phiên họp** QA-AUTOTEST-huyTB…\n' +
      '3. Đăng nhập lại `thanh_vien`\n' +
      '4. Mở chuông — tìm thông báo liên quan phiên vừa hủy',
    expectedResult:
      '2. Phiên **Đã hủy** (D-09).\n' +
      '4. Có thông báo mới về hủy phiên (tiêu đề/loại [Hủy] hoặc tương đương — ghi đúng UI).\n' +
      'Không có TB → ghi nhận + **Blocked** nếu spec bắt buộc (README ghi «cần gửi thông báo») — không Failed oan nếu chưa chốt Dev.\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-24 Missing Jordan › [EP] Giấy mời người dự',
    id: 'HKG_SM_93',
    caseName: '[Web] Thành phần xem giấy mời trên màn chờ phiên đã công bố',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Phiên QA-AUTOTEST-giaymoi-xem-… **Công bố** · có **giấy mời** gắn (admin tạo trước — tham chiếu SM_76)\n' +
      '- `thanh_vien` được mời\n' +
      `${PRE_MEETINGS}`,
    steps:
      '1. Đăng nhập `thanh_vien`\n' +
      '2. Mở màn **chờ phiên** / chi tiết phiên QA-AUTOTEST-giaymoi-xem…\n' +
      '3. Tìm mục **Giấy mời** (tab/section/link)\n' +
      '4. Mở/preview giấy mời',
    expectedResult:
      '3–4. Thấy giấy mời đã cấu hình; mở preview hoặc tải được (không 403/404).\n' +
      'Không có mục giấy mời → Blocked (thiếu data) + ảnh.\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-24 Missing Jordan › [EP] Chỉ định vắng mặt',
    id: 'HKG_SM_94',
    caseName: '[Web] Chủ trì/Thư ký chỉ định vắng mặt cho thành phần — điểm danh hiện ✗',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Phiên QA-AUTOTEST-vang-… **Đang diễn ra**\n' +
      '- `chu_tri` hoặc `thu_ky` · `thanh_vien` trong phiên · chưa báo vắng\n' +
      `${PRE_MEETINGS}`,
    steps:
      '1. Đăng nhập `chu_tri` (hoặc `thu_ky`)\n' +
      '2. Mở **Điểm danh** / danh sách thành phần (Web: icon **Thành phần tham dự** trên thanh công cụ đáy phòng họp)\n' +
      '3. Chọn `thanh_vien` → thao tác **Báo vắng** / **Vắng mặt** / điểm danh hộ vắng (đúng nút UI)\n' +
      '4. Đăng nhập `thanh_vien` — xem trạng thái điểm danh/tham dự\n' +
      '5. Khác SM_41: case này do **điều hành chỉ định**, không phải user tự báo vắng',
    expectedResult:
      '3. Danh sách điểm danh hiện `thanh_vien` **Vắng mặt** (✗/nhãn tương đương README §4.4).\n' +
      '4. User thấy trạng thái vắng trên UI của họ.\n' +
      'Không có control chỉ định vắng → Blocked + ảnh.',
  },
];
