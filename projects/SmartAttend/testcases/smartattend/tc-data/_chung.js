/** Hằng số / câu lặp — SmartAttend SAT (tiếng Việt có dấu) */
'use strict';

const BASE_URL = 'https://i-attendance.ddns.net/sgddtlangson';
const ALIAS = 'admin_A';

const PRE_LOGIN = [
  `- Đăng nhập bằng alias \`${ALIAS}\` (xem \`account.md\`, không ghi mật khẩu vào báo cáo)`,
  `- BASE_URL: \`${BASE_URL}\` (môi trường giả lập — D-02)`,
].join('\n');

const PRE_HW = [
  '- Có ≥1 máy điểm danh lab hỗ trợ **khuôn mặt** và **vân tay** (D-03)',
  '- Máy đã gắn/đăng ký được trên hệ (hoặc sẵn sàng khai báo trong case)',
].join('\n');

const PRE_HW2 = [
  '- Có **2** máy điểm danh lab (face + vân tay) online cùng lúc (D-03)',
  '- Nếu chỉ có 1 máy → ghi **Blocked**, không Failed',
].join('\n');

const CLEAN = (doiTuong) =>
  `★ Sau case: xóa/thu hồi bản ghi ${doiTuong} tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.`;

const PENDING = (q, text) =>
  `⚠ Không Pass phần nhãn/PENDING. [PENDING ${q}] ${text} — ghi nhận hành vi thực tế; lệch spec đã chốt → mở câu hỏi, không tự chấm Failed.`;

module.exports = {
  BASE_URL,
  ALIAS,
  PRE_LOGIN,
  PRE_HW,
  PRE_HW2,
  CLEAN,
  PENDING,
};
