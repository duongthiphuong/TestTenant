// Hằng số và mẫu câu dùng chung cho bộ TC «Lắng nghe dân nói»
// Sửa ở đây thì cả hai file cong-dan.js và noi-bo.js đổi theo — tránh mỗi chỗ viết một kiểu.

// Cổng môi trường: design sửa 25/08, UAT có thể chưa build màn theo bản mới.
const CHUA_BUILD =
  '- Design «Lắng nghe dân nói» sửa 25/08 — UAT có thể chưa build màn này.\n' +
  '  Màn/chức năng không tồn tại → ghi BLOCKED (chưa build), TUYỆT ĐỐI không ghi Failed (E-04)';

// Phân biệt BLOCKED chưa build vs Failed thiếu control trên màn đã có (Jordan #5 · QA 2026-09-15).
const PHAN_BIET_BLOCKED =
  '- Phân biệt chấm: (a) màn/menu chứa chức năng KHÔNG tồn tại (404/không có menu) → BLOCKED «chưa build»;\n' +
  '  (b) màn TỒN TẠI nhưng thiếu control/nội dung theo RFT → Failed kèm ảnh chứng minh màn đã build;\n' +
  '  (c) AccessDenied → BLOCKED quyền, ghi alias đã dùng';
// D-02: hệ MTTQ có xoá mềm — không tick cờ hiển thị đã xoá thì tưởng sạch mà chưa sạch.
const don = (gi) =>
  `★ Sau case: dọn ${gi} → mở lại danh sách, tick cờ «hiển thị đã xoá/thu hồi» + bấm Lọc, ` +
  'xác nhận đã mất khỏi cả hai chế độ xem (D-01/D-02). ' +
  'Dọn thất bại → ghi CLEANUP_FAILED + cảnh báo môi trường, không nuốt lỗi';

// D-04: mọi số điện thoại / mật khẩu / email đều đi qua alias, tra `account.md`.
const TK_DAN = '- Tài khoản người dân test (alias `dan_A`, mật khẩu tra `account.md`)';
const TK_BAN =
  '- Tài khoản Ban dân chủ giám sát và phản biện xã hội MTTQ xã (alias `ban_xa`, mật khẩu tra `account.md`)';
const TK_MTTQ = '- Tài khoản MTTQ xã (alias `mttq_xa`)';

// R-01 có thật nhưng còn treo chuyện có áp cho luồng mới không → trích kèm cảnh báo.
const R01 =
  '- Quy tắc R-01 (`docs/phanquyen/nghiep-vu.md` §1): đơn vị đã chuyển hồ sơ đi vẫn xem được toàn bộ\n' +
  '  vòng đời, chỉ mất quyền xử lý — hiện thực bằng bộ lọc «Chế độ xem»\n' +
  '- R-01 còn áp cho luồng «Lắng nghe dân nói» hay không thuộc câu hỏi M-18 (REVIEW-BA-CONFIRM §B,\n' +
  '  còn treo). Hành vi khác R-01 → ghi nhận kèm trích M-18, không tự chấm Failed';

// Fixture trong-batch: chuỗi TC dùng chung một hồ sơ, chỉ dọn ở case đóng chuỗi (D-01 ngoại lệ).
const fixture = (ten, tu, den) =>
  `- Hồ sơ fixture trong-batch «QA-AUTOTEST-${ten}-<timestamp>», dùng chung cho ${tu}…${den}.\n` +
  '  KHÔNG dọn giữa chuỗi; chỉ dọn ở case đóng chuỗi (D-01 ngoại lệ fixture có cơ chế)';

const donChuoi = (ten) =>
  `★ Sau case: dọn toàn bộ hồ sơ fixture «QA-AUTOTEST-${ten}-<timestamp>» của chuỗi này → mở lại ` +
  'danh sách, tick cờ «hiển thị đã xoá/thu hồi» + bấm Lọc, xác nhận đã mất (D-01/D-02). ' +
  'Dọn thất bại → ghi CLEANUP_FAILED + cảnh báo môi trường';

module.exports = { CHUA_BUILD, PHAN_BIET_BLOCKED, don, donChuoi, fixture, TK_DAN, TK_BAN, TK_MTTQ, R01 };
