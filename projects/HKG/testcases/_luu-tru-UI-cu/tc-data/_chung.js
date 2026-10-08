// Hằng số dùng chung — bổ sung TC HKG smoke (UC-15…22) + gen script 58 TC gốc
// URL thật lấy từ account.md / README §6 — không hardcode qctech cũ khi chạy.

const PRE_ACC =
  '- Có tài khoản test theo Q-HKG-01 (alias trong account.md gitignore — QA tự tạo; không ghi mật khẩu vào kết quả)\n' +
  '- Môi trường https://hopkhonggiay.ddns.net/ — đăng nhập qua `/auth/login` (nút «Đăng nhập» trên landing iMeeting); app nằm dưới `/admin/…` (hoặc app mobile trỏ cùng hệ)\n' +
  '- Thiếu tài khoản → ghi Blocked, không ghi Passed';

const PRE_WEB = '- Nền tảng: Web';

const PRE_SCHEDULER =
  '- User tham gia phiên cần vào được màn phiên (/admin/scheduler hoặc lối vào tương đương theo thiết kế). Web iMeeting: Trang chủ/Lịch → panel chi tiết → **Xác nhận tham gia** → **Tham gia phiên họp**\n' +
  '- Nếu AccessDenied /admin/scheduler dù đã được mời → thử lối vào khác (Q-HKG-18: /admin/meetings, thông báo, deep link) — vẫn không vào được → BLOCKED (Environment Issue), không Failed nghiệp vụ';

const PRE_MEETINGS =
  '- User vào phiên qua `/admin/meetings` hoặc deep link thông báo nếu `/admin/scheduler` bị chặn (Q-HKG-18)';

const CHUA_BUILD =
  '- Chưa build / chưa deploy tính năng → ghi Blocked + ảnh, không ghi Passed';

const DON_QA =
  '★ Sau case: xoá/thu hồi mọi bản ghi QA-AUTOTEST vừa tạo (tick «hiển thị đã xoá» + Lọc nếu UI có) — D-01/D-02\n' +
  '- Nếu trạng thái phiên không cho xoá (Đã công bố, Đang diễn ra, Đã hủy…) → ghi BLOCKED cleanup + cảnh báo môi trường; không nuốt lỗi';

function fixture(name, from, to) {
  return (
    '- Fixture `' +
    name +
    '` tạo trong-batch (tiêu đề/chuỗi QA-AUTOTEST) — dùng chung `' +
    from +
    '`…`' +
    to +
    '`\n' +
    '- Nếu `' +
    from +
    '` Failed/Blocked → case này Blocked'
  );
}

function depends(id, note) {
  return '- Phụ thuộc: `' + id + '`' + (note ? ' — ' + note : '');
}

module.exports = { PRE_ACC, PRE_WEB, PRE_SCHEDULER, PRE_MEETINGS, CHUA_BUILD, DON_QA, fixture, depends };
