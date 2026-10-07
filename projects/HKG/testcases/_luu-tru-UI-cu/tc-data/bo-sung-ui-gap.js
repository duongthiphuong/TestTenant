// Bộ TC bổ sung sau quét UI gap 2026-08-28 — HKG_SM_59 … HKG_SM_77
// Đã sửa theo Jordan review 2026-08-28 (QA chọn «tất cả» #1–#45, trừ Missing #29–#36).

const {
  PRE_ACC,
  PRE_WEB,
  PRE_SCHEDULER,
  PRE_MEETINGS,
  CHUA_BUILD,
  DON_QA,
  fixture,
  depends,
} = require('./_chung');

module.exports = [
  // ══════════════ UC-15 Ủy quyền (menu + luồng đầy đủ) ══════════════
  {
    group: 'UC-15 Ủy quyền tham dự phiên › [EP] Tạo ủy quyền',
    id: 'HKG_SM_59',
    caseName: '[Web] Người tham dự tạo ủy quyền cho phiên họp từ màn chờ (Ủy quyền thay mặt)',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Alias `thanh_vien` (người ủy quyền) và alias **người nhận ủy quyền riêng** (Q-HKG-01 — không dùng `chu_tri`/`thu_ky` trên cùng phiên)\n' +
      '- Phiên QA-AUTOTEST-uyquyen-YYYYMMDD ở trạng thái **Công bố**; `thanh_vien` được mời\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập `thanh_vien`\n' +
      '2. Mở màn chờ phiên (Trang chủ/Lịch → panel chi tiết) → nút **Ủy quyền thay mặt** (hệ iMeeting không còn menu Ủy quyền ở header/sidebar)\n' +
      '3. Chọn phiên QA-AUTOTEST-uyquyen…\n' +
      '4. Chọn người nhận ủy quyền (alias đã chuẩn bị)\n' +
      '5. Gửi / Lưu ủy quyền\n' +
      '6. Chụp evidence: tên phiên + alias người nhận + trạng thái «chờ đồng ý» (hoặc đúng nhãn UI tương đương trên màn ủy quyền)',
    expectedResult:
      '5. Hệ thống ghi nhận ủy quyền; danh sách ủy quyền hiển thị bản ghi mới ở trạng thái **chờ người nhận xử lý** (chưa «đã đồng ý»).\n' +
      '6. Evidence có đủ ba thứ: tên phiên · alias người nhận · trạng thái chờ.\n' +
      `${DON_QA} (huỷ ủy quyền nếu UI có)`,
  },
  {
    group: 'UC-15 Ủy quyền tham dự phiên › [ST] Đồng ý / từ chối',
    id: 'HKG_SM_60',
    caseName: '[Web] Người nhận ủy quyền đồng ý — được xác nhận tham dự thay người ủy quyền',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      `${depends('HKG_SM_59', 'cùng phiên QA-AUTOTEST-uyquyen… + cùng cặp user')}\n` +
      '- Nếu SM_59 Blocked → case này Blocked\n' +
      `${PRE_MEETINGS}`,
    steps:
      '1. Đăng nhập người nhận ủy quyền\n' +
      '2. Mở thông báo / menu Ủy quyền — tìm yêu cầu chờ xử lý\n' +
      '3. Chọn **Đồng ý**\n' +
      '4. Mở phiên QA-AUTOTEST-uyquyen… (lối vào theo Q-HKG-18)\n' +
      '5. Quan sát trạng thái tham dự / legend «Được ủy quyền» nếu có\n' +
      '6. Đăng nhập lại `thanh_vien` (người ủy quyền) — mở cùng phiên\n' +
      '7. Nếu có phiếu **Đang biểu quyết** trên phiên: thử biểu quyết; nếu không có phiếu — ghi chú và kiểm tra trạng thái tham dự không còn quyền như người dự gốc',
    expectedResult:
      '3. Ủy quyền chuyển sang **đã đồng ý** (không còn «chờ đồng ý»).\n' +
      '4–5. Người nhận thấy phiên và trạng thái tham dự/legend phản ánh **đi thay** người ủy quyền.\n' +
      '7. `thanh_vien` **không** biểu quyết được / không còn quyền vote trên phiên đó (đối chiếu `HKG_SM_42`).\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-15 Ủy quyền tham dự phiên › [ST] Đồng ý / từ chối',
    id: 'HKG_SM_61',
    caseName: '[Web] Người nhận ủy quyền từ chối — người ủy quyền giữ quyền tham dự',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Phiên QA-AUTOTEST-uyquyen-khac-… **khác** phiên SM_59/60 (hoặc huỷ ủy quyền cũ trước)\n' +
      '- `thanh_vien` ủy quyền cho alias người nhận (Q-HKG-01); người nhận **chưa** đồng ý\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập alias người nhận ủy quyền\n' +
      '2. Mở yêu cầu ủy quyền\n' +
      '3. Chọn **Từ chối**\n' +
      '4. Đăng nhập lại `thanh_vien`\n' +
      '5. Kiểm trạng thái tham dự / quyền trên cùng phiên\n' +
      '6. Mở lịch cá nhân (nếu truy cập được) — xác nhận sự kiện phiên vẫn gắn với `thanh_vien`, không chuyển sang người từ chối (README §4.3)',
    expectedResult:
      '3. Ủy quyền **bị từ chối**; không còn treo «chờ đồng ý».\n' +
      '5. `thanh_vien` vẫn là người tham dự gốc (có thể xác nhận tham dự / biểu quyết nếu đủ điều kiện khác).\n' +
      '6. Lịch của người từ chối **không** hiển thị phiên như người được ủy quyền (nếu mở được lịch — ghi evidence; nếu AccessDenied lịch → bỏ bước 6, ghi chú).\n' +
      `${DON_QA}`,
  },

  // ══════════════ UC-16 Thư ký ══════════════
  {
    group: 'UC-16 Vai trò Thư ký › [ST] Điều hành phiên',
    id: 'HKG_SM_62',
    caseName: '[Web] Thư ký (vai gán trên phiên) được bắt đầu phiên — phân quyền khác SM_08',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Phiên QA-AUTOTEST-thuky-YYYYMMDD · **Chỉ** `thu_ky` được gán vai **Thư ký** (không dùng fixture `QA-AUTOTEST-FIX-QC`)\n' +
      '- Phiên **Công bố** · chưa bắt đầu\n' +
      `${PRE_MEETINGS}\n` +
      `${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập `thu_ky` (không dùng `chu_tri`)\n' +
      '2. Vào phiên QA-AUTOTEST-thuky… qua lối vào Q-HKG-18 (Web: mở phiên từ Trang chủ (thẻ phiên) hoặc Lịch họp cá nhân → **Xác nhận tham gia** (nếu chưa) → **Tham gia phiên họp**)\n' +
      '3. Nhấn **Bắt đầu phiên họp**\n' +
      '4. Quan sát badge/trạng thái phiên',
    expectedResult:
      '3–4. Phiên chuyển sang đang họp; badge **«Đang diễn ra»** (D-08). Evidence: badge + URL/màn hình.\n' +
      'Khác SM_08: case này chứng minh **Thư ký** được bắt đầu khi được gán vai, không phải Chủ trì.\n' +
      `${DON_QA} (kết thúc/huỷ phiên QA-AUTOTEST-thuky… sau case)`,
  },
  {
    group: 'UC-16 Vai trò Thư ký › [EP] Điểm danh hộ',
    id: 'HKG_SM_63',
    caseName: '[Web] Thư ký điểm danh hộ thành phần — trạng thái có mặt cập nhật trên danh sách',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      `${depends('HKG_SM_62', 'phiên QA-AUTOTEST-thuky… đang diễn ra')}\n` +
      '- Nếu SM_62 Blocked → case này Blocked\n' +
      '- Có ≥1 thành phần chưa điểm danh (vd `thanh_vien`)\n' +
      `${PRE_MEETINGS}`,
    steps:
      '1. Đăng nhập `thu_ky`\n' +
      '2. Mở **Điểm danh** / danh sách thành phần trên phiên QA-AUTOTEST-thuky… (Web: icon **Thành phần tham dự** trên thanh công cụ đáy phòng họp)\n' +
      '3. Chọn một thành phần chưa có mặt → **Xác nhận có mặt** (điểm danh hộ)\n' +
      '4. Đăng nhập user vừa được điểm danh hộ — mở cùng phiên (Q-HKG-18)\n' +
      '5. Nếu bước 4 AccessDenied / không vào được phiên → ghi **BLOCKED** (Environment Issue), không chấm Failed nghiệp vụ cho bước 3',
    expectedResult:
      '3. Danh sách điểm danh hiển thị thành phần đó **đã có mặt** (icon/chữ theo UI).\n' +
      '4. User được điểm danh hộ thấy trạng thái **đã xác nhận / có mặt** trên UI của họ.\n' +
      '5. Nếu BLOCKED ở bước 4: vẫn giữ evidence bước 3; không ghi Passed toàn case.',
  },

  // ══════════════ UC-17 Vai trò Hỗ trợ ══════════════
  {
    group: 'UC-17 Vai trò Hỗ trợ › [EP] Xem trong phiên',
    id: 'HKG_SM_64',
    caseName: '[Web] Hỗ trợ xem được điểm danh và tài liệu phiên đã duyệt',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '0. Admin/`admin_A` mở modal cấu hình phiên QA-AUTOTEST-hotro-… — xác minh `ho_tro` nằm nhóm **Hỗ trợ** (không chỉ Người tham gia). Sai nhóm → **BLOCKED** Data Issue, không chạy bước test\n' +
      '- Phiên **Công bố** hoặc **Đang diễn ra** · có ≥1 tài liệu phiên **đã duyệt**\n' +
      `${PRE_MEETINGS}`,
    steps:
      '1. Đăng nhập `ho_tro`\n' +
      '2. Vào phiên QA-AUTOTEST-hotro… (ưu tiên `/admin/meetings` — không bắt buộc `/admin/scheduler`)\n' +
      '3. Mở **Điểm danh** — quan sát danh sách (read-only cũng Passed) (Web: panel **Thành phần tham dự** — counter Tổng / Đã điểm danh / Vắng mặt / Chưa điểm danh)\n' +
      '4. Mở **Tài liệu** — tab tài liệu phiên họp (Web: icon **Tài liệu** trên thanh công cụ đáy phòng họp)',
    expectedResult:
      '3. Thấy danh sách thành phần / trạng thái điểm danh; **không** bắt buộc có nút sửa điểm danh hộ.\n' +
      '4. Thấy ≥1 tài liệu trạng thái đã duyệt; mở preview được hoặc thấy tên file.\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-17 Vai trò Hỗ trợ › [EG] Không sửa tài liệu cuộc họp',
    id: 'HKG_SM_65',
    caseName: '[Web] Hỗ trợ không thêm hoặc sửa tài liệu cuộc họp',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '0. Cùng phiên QA-AUTOTEST-hotro… — xác minh `ho_tro` ở nhóm **Hỗ trợ** (bước 0 như SM_64)\n' +
      '- Phiên đang diễn ra hoặc đã công bố\n' +
      `${PRE_MEETINGS}\n` +
      '- README §2: Hỗ trợ **không** thêm/sửa tài liệu cuộc họp',
    steps:
      '1. Đăng nhập `ho_tro` · vào phiên QA-AUTOTEST-hotro…\n' +
      '2. Mở mục **Tài liệu**\n' +
      '3. Tìm nút **Thêm** / **Tải lên** / **Sửa** trên tài liệu **phiên họp** (tab cuộc họp, không phải tài liệu cá nhân)\n' +
      '4. Nếu thấy nút, thử mở form tối thiểu (huỷ trước khi lưu nếu được)',
    expectedResult:
      '3. **Không** có nút thêm/sửa tài liệu cuộc họp, HOẶC thao tác bị từ chối (403/toast/ẩn nút).\n' +
      '4. Không tạo được tài liệu phiên họp mới dưới vai Hỗ trợ.\n' +
      'Nếu UI cho phép lưu tài liệu cuộc họp → **Failed** (lệch README §2) + ảnh.',
  },

  // ══════════════ UC-18 Vòng đời phiên (gửi duyệt / duyệt / hủy) ══════════════
  {
    group: 'UC-18 Vòng đời phiên (Web) › [ST] Gửi duyệt và duyệt',
    id: 'HKG_SM_66',
    caseName: '[Web] Gửi duyệt phiên nháp QA-AUTOTEST — trạng thái chuyển «Chờ duyệt»',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Alias `admin_A` (hoặc người tạo có quyền tạo/sửa phiên)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập `admin_A`\n' +
      '2. Sao chép phiên mẫu → đặt tiêu đề **QA-AUTOTEST-duyet-YYYYMMDD** · trạng thái **Bản nháp**\n' +
      '3. Mở modal sửa phiên QA-AUTOTEST-duyet…\n' +
      '4. Hoàn tất field bắt buộc tối thiểu (tham chiếu `HKG_SM_53`)\n' +
      '5. Nhấn **Gửi duyệt** / **Hoàn thành** (đúng nút UI trên build)\n' +
      '6. Mở lại danh sách phiên — đọc cột/badge Trạng thái',
    expectedResult:
      '5–6. Trạng thái = **Chờ duyệt** (badge D-08).\n' +
      `${fixture('DUYET1', 'HKG_SM_66', 'HKG_SM_67')}`,
  },
  {
    group: 'UC-18 Vòng đời phiên (Web) › [ST] Gửi duyệt và duyệt',
    id: 'HKG_SM_67',
    caseName: '[Web] Quản lý lịch đơn vị duyệt phiên — trạng thái «Công bố»',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '0. Đăng nhập `quan_ly` — mở **Quản lý lịch họp đơn vị** (hoặc danh sách chờ duyệt). Không thấy menu/quyền → **BLOCKED** (Q-HKG-17), không Failed nghiệp vụ\n' +
      `${depends('HKG_SM_66', 'fixture DUYET1 ở Chờ duyệt')}\n` +
      '- Nếu SM_66 Blocked → Blocked\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. (Đã xác minh quyền ở bước 0)\n' +
      '2. Tìm phiên QA-AUTOTEST-duyet… (DUYET1)\n' +
      '3. Nhấn **Duyệt** / **Công bố** (đúng nút UI)\n' +
      '4. Đọc trạng thái trên list',
    expectedResult:
      '3–4. Trạng thái chuyển **Công bố** (badge D-08).\n' +
      'Không assert thông báo/chuông ở case này — để `HKG_SM_72`.\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-18 Vòng đời phiên (Web) › [ST] Từ chối duyệt',
    id: 'HKG_SM_68',
    caseName: '[Web] QL lịch đơn vị từ chối phiên — quay về sửa và gửi duyệt lại',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '0. `quan_ly` có quyền QL lịch đơn vị (Q-HKG-17 — bước 0 như SM_67)\n' +
      '- Phiên QA-AUTOTEST-tuchoi-… ở **Chờ duyệt** (tạo riêng, không dùng DUYET1 đã duyệt ở SM_67)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập `quan_ly`\n' +
      '2. Mở phiên QA-AUTOTEST-tuchoi…\n' +
      '3. Chọn **Từ chối** · nhập lý do QA-AUTOTEST từ chối duyệt\n' +
      '4. Đăng nhập `admin_A` (người tạo)\n' +
      '5. Mở lại phiên — ghi trạng thái (**Bản nháp** hoặc **Bị từ chối** — đúng nhãn UI)\n' +
      '6. Sửa tối thiểu (nếu UI cho phép) → nhấn **Gửi duyệt** lại\n' +
      '7. Đọc trạng thái sau bước 6',
    expectedResult:
      '3. Phiên không còn **Chờ duyệt**.\n' +
      '5. Người tạo **sửa được** phiên.\n' +
      '6–7. **Gửi duyệt lại** thành công → trạng thái quay **Chờ duyệt**.\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-18 Vòng đời phiên (Web) › [ST] Hủy phiên',
    id: 'HKG_SM_69',
    caseName: '[Web] Hủy phiên họp từ modal cấu hình — trạng thái «Đã hủy» (D-09)',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- `admin_A` có quyền **Hủy phiên họp**\n' +
      '- Phiên QA-AUTOTEST-huy-… ở **Bản nháp** (tạo riêng cho case hủy)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Mở modal sửa phiên QA-AUTOTEST-huy…\n' +
      '2. Nhấn **Hủy phiên họp**\n' +
      '3. Xác nhận popup nếu có\n' +
      '4. Tìm phiên trên list — đọc trạng thái\n' +
      '5. Thử **Chỉnh sửa** lại phiên đã hủy',
    expectedResult:
      '4. Trạng thái **Đã hủy** (D-09).\n' +
      '5. **Không** sửa/khôi phục được — nút sửa ẩn hoặc thao tác bị từ chối.\n' +
      `${DON_QA}`,
  },

  // ══════════════ UC-19 Phản hồi trên lịch & thông báo ══════════════
  {
    group: 'UC-19 Lịch cá nhân & thông báo › [CL] Chế độ xem lịch Web',
    id: 'HKG_SM_70',
    caseName: '[Web] Đổi chế độ xem lịch cá nhân trên /admin/scheduler (5 chế độ probe)',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- User có quyền **Quản lý lịch họp cá nhân** (`MeetingManage.MANAGER_PERSONAL_SCHEDULE`)\n' +
      '- Nếu AccessDenied `/admin/scheduler` → Blocked\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Mở `/admin/scheduler`\n' +
      '2. Chọn xem **Tuần** — chụp khung thời gian\n' +
      '3. Chọn xem **Ngày** — chụp khung\n' +
      '4. Chọn xem **Tháng** — chụp khung\n' +
      '5. Chọn xem **Năm** (nếu có trên UI)\n' +
      '6. Chọn **Chương trình nghị sự** / agenda (nếu có trên UI)\n' +
      '7. Quan sát sự kiện phiên trong khoảng đang xem',
    expectedResult:
      '2–6. Mỗi chế độ có trên UI đổi khung hiển thị đúng; không crash/5xx.\n' +
      'Chế độ không có trên build → ghi **Not test** + ảnh menu, không Fail.\n' +
      '7. Phiên được mời hiện hoặc empty state rõ trong khoảng đang xem.',
  },
  {
    group: 'UC-19 Lịch cá nhân & thông báo › [EP] Phản hồi tham dự trên lịch',
    id: 'HKG_SM_71',
    caseName: '[Web] Xác nhận tham gia trên lịch cá nhân — legend đổi sang «Tham gia»',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- `thanh_vien` được mời phiên QA-AUTOTEST-lich-… (tương lai) · **chưa** phản hồi\n' +
      '- Khác `HKG_SM_40`: SM_40 = màn **chờ phiên**; case này = **lịch** `/admin/scheduler` (hoặc widget lịch trang chủ cùng legend)\n' +
      `${PRE_SCHEDULER}`,
    steps:
      '1. Mở lịch — ghi legend trước (Chưa phản hồi / Vắng mặt / Tham gia)\n' +
      '2. Mở phiên QA-AUTOTEST-lich… từ lịch → **Xác nhận tham gia**\n' +
      '3. Quay lại lịch cùng phiên\n' +
      '4. Chụp màu/chú thích sự kiện',
    expectedResult:
      '2. Xác nhận thành công (toast/trạng thái trên màn phiên).\n' +
      '3–4. Sự kiện trên lịch **không** còn «Chưa phản hồi»; hiển thị trạng thái **Tham gia** (legend UI).\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-19 Lịch cá nhân & thông báo › [EP] Thông báo mời',
    id: 'HKG_SM_72',
    caseName: '[Web] Thông báo mời phiên họp trên chuông — mở được chi tiết phiên',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      `${depends('HKG_SM_67', 'phiên DUYET1 vừa Công bố — user được mời trong fixture')}\n` +
      '- Hoặc: `admin_A` công bố phiên QA-AUTOTEST-tb-… có `thanh_vien`/`chu_tri` — không dùng fixture `QA-AUTOTEST-FIX-QC`\n' +
      `${PRE_MEETINGS}`,
    steps:
      '1. Đăng nhập user được mời (vd `thanh_vien`)\n' +
      '2. Mở **chuông thông báo**\n' +
      '3. Tìm dòng **[Mời]** chứa tên phiên QA-AUTOTEST\n' +
      '4. Click thông báo\n' +
      '5. Ghi URL và màn hình đích (Q-HKG-20)',
    expectedResult:
      '3. Có thông báo mời (tiêu đề phiên + thời gian).\n' +
      '4–5. Mở được màn chi tiết/chờ phiên hoặc lịch — **không** AccessDenied nếu user đã được mời đúng vai.\n' +
      'AccessDenied sau click → **Blocked** (quyền/deep link — Q-HKG-20) hoặc **Failed** nếu deep link hỏng — phân loại kèm ảnh.',
  },

  // ══════════════ UC-20 Quản trị phiên (nút Quản trị) ══════════════
  {
    group: 'UC-20 Quản trị phiên (Web) › [EP] Tab quản trị',
    id: 'HKG_SM_73',
    caseName: '[Web] Mở Quản trị phiên — tab Thành phần khớp tên hiển thị fixture QA-AUTOTEST-FIX-QC',
    priority: 'High',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- `admin_A`\n' +
      '- Fixture read-only **`QA-AUTOTEST-FIX-QC`** trên `/admin/meetings` (case này không đổi trạng thái phiên — README mục fixture)\n' +
      '- Chuẩn bị bảng đối chiếu alias → **tên hiển thị** trên UI (vd `chu_tri` → «QA chủ trì») trước khi assert',
    steps:
      '1. Mở `/admin/meetings` · tìm QA-AUTOTEST-FIX-QC\n' +
      '2. Nhấn nút **Quản trị** (biểu tượng bánh răng) ở cột Hành động trên dòng phiên\n' +
      '3. Ghi URL — xác minh có tham số `administrationMeetingId=` của đúng phiên\n' +
      '4. Chọn tab **Thành phần tham dự**\n' +
      '5. Đối chiếu chip/tên hiển thị với bảng alias → tên (bước tiên quyết)',
    expectedResult:
      '2–3. Panel Quản trị mở được (tiêu đề = tên phiên + badge trạng thái); URL/tham số phản ánh đúng phiên QA-AUTOTEST-FIX-QC.\n' +
      '4–5. Tab hiển thị đủ thành phần fixture theo **tên hiển thị** đã chuẩn bị; ghi counter **Tổng / Tham gia / Vắng mặt / Chưa phản hồi** đo được.\n' +
      'Thiếu thành phần so với fixture → **BLOCKED** (thiếu dữ liệu fixture / Q-HKG-01), không ghi Failed nghiệp vụ.',
  },
  {
    group: 'UC-20 Quản trị phiên (Web) › [EP] Tab quản trị',
    id: 'HKG_SM_74',
    caseName: '[Web] Tab Quản trị — Tài liệu và Phiếu biểu quyết load danh sách (smoke)',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- `admin_A` · mở **Quản trị** fixture read-only **`QA-AUTOTEST-FIX-QC`** (không sửa phiên)\n' +
      '- Ghi nhận số dòng tài liệu/phiếu **đo được** — không assert ngưỡng số nếu spec chưa chốt',
    steps:
      '1. `/admin/meetings` · nút **Quản trị** (bánh răng) trên dòng phiên QA-AUTOTEST-FIX-QC\n' +
      '2. Chọn tab **Tài liệu** — đợi load xong\n' +
      '3. Chọn tab **Phiếu biểu quyết** — đợi load xong\n' +
      '4. Ghi số dòng hoặc empty state + ảnh mỗi tab',
    expectedResult:
      '2. Tab Tài liệu: HTTP/UI load thành công — có danh sách file **hoặc** empty state có nhãn rõ; **không** 5xx/ spinner vô hạn. Ghi counter **Tổng / Đã duyệt / Từ chối / Chờ duyệt** đo được.\n' +
      '3. Tab Phiếu biểu quyết: tương tự.\n' +
      '4. Evidence ghi số dòng đo được (có thể = 0).',
  },

  // ══════════════ UC-21 Diễn biến — chỉ định phát biểu ══════════════
  {
    group: 'UC-21 Diễn biến — chỉ định phát biểu › [EP] Chủ trì chỉ định',
    id: 'HKG_SM_75',
    caseName: '[Web] Chủ trì chỉ định phát biểu trực tiếp cho thành phần (không qua đăng ký)',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- Phiên QA-AUTOTEST-dienbien-… **Đang diễn ra** (admin bắt đầu hoặc sau SM_62 trên phiên riêng)\n' +
      '- `chu_tri` và `thanh_vien` trong cùng phiên\n' +
      `${PRE_MEETINGS}\n` +
      '- UI có nút **Chỉ định phát biểu** (README §4 · Q-HKG-16)',
    steps:
      '1. Đăng nhập `chu_tri` · mở Diễn biến trên QA-AUTOTEST-dienbien…\n' +
      '2. Chọn **Chỉ định phát biểu**\n' +
      '3. Chọn `thanh_vien` làm người phát biểu\n' +
      '4. Xác nhận\n' +
      '5. Đăng nhập `thanh_vien` — xem Diễn biến',
    expectedResult:
      '4. Feed/danh sách phát biểu hiện `thanh_vien` ở trạng thái **được/đang phát biểu** (đúng nhãn UI).\n' +
      '5. Thành viên thấy trạng thái phát biểu của mình khớp bước 4.\n' +
      'Không có control trên build → **Blocked** + ảnh (Q-HKG-16).\n' +
      `${DON_QA}`,
  },

  // ══════════════ UC-22 Cấu hình phiên — giấy mời / gắn phiếu (smoke) ══════════════
  {
    group: 'UC-22 Cấu hình phiên (smoke Web) › [EP] Giấy mời',
    id: 'HKG_SM_76',
    caseName: '[Web] Modal sửa phiên — tạo mới giấy mời QA-AUTOTEST và lưu nháp',
    priority: 'Low',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- `admin_A` · phiên QA-AUTOTEST-giaymoi-… **Bản nháp**\n' +
      '- Case này chỉ **Tạo mới giấy mời** — luồng **Tải lên** file tách case khác nếu cần\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Mở **Chỉnh sửa** phiên QA-AUTOTEST-giaymoi…\n' +
      '2. Chọn **Tạo mới giấy mời** (không dùng Tải lên trong case này)\n' +
      '3. Nhập tiêu đề QA-AUTOTEST giấy mời\n' +
      '4. **Lưu nháp** phiên\n' +
      '5. Mở lại modal — kiểm giấy mời còn gắn và tiêu đề khớp bước 3',
    expectedResult:
      '4. Lưu thành công (toast/không lỗi).\n' +
      '5. Giấy mời hiển thị lại với **cùng tiêu đề** bước 3.\n' +
      'Nếu build không có «Tạo mới» mà chỉ «Tải lên» → Blocked (Q-HKG-16 phần giấy mời) + ảnh.\n' +
      `${DON_QA}`,
  },
  {
    group: 'UC-22 Cấu hình phiên (smoke Web) › [EP] Gắn phiếu trong cấu hình',
    id: 'HKG_SM_77',
    caseName: '[Web] Modal sửa phiên — gắn phiếu từ danh sách vào nội dung phiên',
    priority: 'Medium',
    prerequisites:
      `${PRE_ACC}\n` +
      `${PRE_WEB}\n` +
      '- `admin_A` · có ≥1 phiếu master trạng thái **Hoạt động** hoặc **Bản nháp** (D-10 — ghi đúng nhãn UI, không dùng «Hoàn thành»)\n' +
      '- Phiên QA-AUTOTEST-phieu-… **Bản nháp** (chỉ gắn link phiếu — **không** xoá phiếu master dùng chung)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Mở sửa phiên QA-AUTOTEST-phieu…\n' +
      '2. Chọn **Chọn từ danh sách phiếu** / **Thêm phiếu lấy ý kiến**\n' +
      '3. Chọn một phiếu có sẵn (ghi tên phiếu vào evidence)\n' +
      '4. **Lưu nháp**\n' +
      '5. Mở **Quản trị** → tab **Phiếu biểu quyết**',
    expectedResult:
      '4. Lưu thành công.\n' +
      '5. Phiếu vừa gắn xuất hiện trong tab Quản trị (hoặc trong modal sửa) — **cùng tên** bước 3.\n' +
      `${DON_QA} (chỉ huỷ/xoá **liên kết** trên phiên QA-AUTOTEST-phieu… — không xoá phiếu master dùng chung)`,
  },
];
