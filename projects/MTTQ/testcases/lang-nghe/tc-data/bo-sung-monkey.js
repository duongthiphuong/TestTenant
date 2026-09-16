// Bộ TC «Lắng nghe dân nói» — Monkey / exploratory bổ sung MK-01…06 → LN_243 … LN_248
// Nguồn: results/lang-nghe-rft/2026-09-16-monkey-cases · script _run-monkey-cases.mjs
// QA: gom vào bộ chính 2026-09-16

const {
  CHUA_BUILD,
  PHAN_BIET_BLOCKED,
  don,
  donChuoi,
  fixture,
  TK_DAN,
  TK_BAN,
  TK_MTTQ,
} = require('./_chung');

const WEB_ONLY =
  '- Chỉ Web (D-RFT-84). App ngoài phạm vi đợt này\n' +
  `${PHAN_BIET_BLOCKED}`;

const DO_KHONG_SUY =
  '- Không suy diễn ngưỡng; payload fuzz là dữ liệu thăm dò tổng hợp (K-02) — bắt buộc sinh\n' +
  '- Không bấm Gửi/Lưu/Xóa/Phân loại/Chuyển khi case ghi «read-only» / «không gửi»';

module.exports = [
  // ─── UC-06 Monkey / exploratory ────────────────────────────
  {
    group: 'UC-06 Monkey exploratory (bổ sung 16/09) › [EG] Tra cứu âm tính / fuzz',
    id: 'LN_243',
    caseName: 'Tra cứu hồ sơ: payload biên không gây 500/stack (MK-01)',
    priority: 'Medium',
    prerequisites:
      `${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Cổng công khai `/tra-cuu` mở được (không cần login)\n' +
      '- Payload thăm dò: rỗng · mã không tồn tại · chuỗi dài · `<script>` · emoji (K-02)',
    steps:
      '1. Mở `/tra-cuu`\n' +
      '2. Lần lượt nhập và Tra cứu với: (a) rỗng (b) `QA-AUTOTEST-MONKEY-KHONG-TON-TAI` (c) 280 ký tự A (d) `<script>alert(1)</script>` (e) emoji + chữ\n' +
      '3. Sau mỗi lần: chụp / ghi URL + thông báo; không cần có kết quả HS',
    expectedResult:
      '2–3. Không 500 / Internal Server Error / StackTrace / NullReference trên UI\n' +
      '   - Có lỗi server trên bất kỳ payload: Failed\n' +
      '   - Trang không mở được: BLOCKED môi trường\n' +
      'Replay: `_run-monkey-cases.mjs` · MK-01',
  },
  {
    group: 'UC-06 Monkey exploratory (bổ sung 16/09) › [EG] Tin tức Search rỗng',
    id: 'LN_244',
    caseName: 'Tin tức `?Search=` rỗng: trang render, không crash (MK-02)',
    priority: 'Low',
    prerequisites:
      `${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Cổng `/tin-tuc` mở được',
    steps:
      '1. Mở `/tin-tuc?Search=` (Search rỗng trên query)\n' +
      '2. Quan sát nội dung trang + console nếu có\n' +
      '3. Chụp màn',
    expectedResult:
      '1–2. Trang render bình thường (có tiêu đề/tin hoặc empty state rõ); không 500/stack\n' +
      '   - Màn trắng / 500: Failed\n' +
      'Replay: `_run-monkey-cases.mjs` · MK-02',
  },
  {
    group: 'UC-06 Monkey exploratory (bổ sung 16/09) › [EG] Ban mở HS cùng xã (STT 15)',
    id: 'LN_245',
    caseName: 'Ban DC xã mở được chi tiết HS CreateManual cùng địa bàn (MK-03)',
    priority: 'High',
    prerequisites:
      `${TK_BAN}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      `${fixture('MONKEY', 'LN_245', 'LN_246')}\n` +
      '- Admin tạo HS CreateManual: cấp XA · địa bàn Xã Đình Phong · nội dung `QA-AUTOTEST-MONKEY-`\n' +
      '- Alias Ban: `QA-AUTOTEST-ban-xa` (OU Ban dân chủ MTTQ Xã Đình Phong)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Tạo HS fixture MONKEY cấp xã Đình Phong (ghi mã KN-…)\n' +
      '2. Login Ban DC xã → mở `/admin/Petitions/Detail/{id}` (và Workspace nếu có)\n' +
      '3. Chụp URL + nội dung (404 / AccessDenied / chi tiết)\n' +
      '4. Không dọn ở case này — dọn ở LN_246',
    expectedResult:
      '2–3. Ban mở được chi tiết HS thuộc địa bàn mình (200, thấy mã HS)\n' +
      '   - 404 / không tồn tại trong khi HS vừa tạo cùng xã: Failed (củng cố L-24)\n' +
      '   - Thiếu TK Ban / không tạo được HS: BLOCKED\n' +
      'Replay: `_run-monkey-cases.mjs` · MK-03',
  },
  {
    group: 'UC-06 Monkey exploratory (bổ sung 16/09) › [DT] Phạm vi Ban vs MTTQ (STT 15)',
    id: 'LN_246',
    caseName: 'Đối chiếu API/detail: Ban vs MTTQ trên cùng HS xã (MK-04)',
    priority: 'High',
    prerequisites:
      `${TK_BAN}\n${TK_MTTQ}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Cùng fixture MONKEY từ LN_245 (nếu LN_245 BLOCKED vì thiếu TK → BLOCKED)\n' +
      '- Case đóng chuỗi MONKEY: chạy kể cả khi LN_245 Failed\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Login Ban: GET API list Processing filter=mã HS + mở Detail\n' +
      '2. Login MTTQ xã cùng địa bàn: cùng API + Detail\n' +
      '3. Ghi totalCount / HTTP status / URL cuối\n' +
      '4. Dọn fixture MONKEY (DELETE API + verify cờ đã xoá)',
    expectedResult:
      '1–2. Ban và MTTQ cùng thấy HS (detail 200; API total ≥ 1 với filter mã) nếu STT 15 đã build đúng\n' +
      '   - Ban detail 404 / API 0 trong khi MTTQ detail 200 / API ≥1: Failed (L-22/L-24)\n' +
      `4. Đã dọn\n${donChuoi('MONKEY')}\n` +
      'Replay: `_run-monkey-cases.mjs` · MK-04',
  },
  {
    group: 'UC-06 Monkey exploratory (bổ sung 16/09) › [EG] Form dân CAPTCHA/ward (STT 4)',
    id: 'LN_247',
    caseName: 'Form gửi đã login: quan sát ward + CAPTCHA — không gửi (MK-05)',
    priority: 'Medium',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Alias dân test `QA-AUTOTEST-dan-A`\n' +
      '- Case quan sát control — KHÔNG bấm Gửi (tránh CAPTCHA / dữ liệu rác)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Login dân → mở `/gui-phan-anh`\n' +
      '2. Quan sát: có chọn xã/phường (ward) không; có CAPTCHA/mã xác minh không; còn form gửi không\n' +
      '3. Chụp màn — dừng, không Gửi',
    expectedResult:
      '2. Ghi nhận rõ: ward có/không · CAPTCHA có/không · form mở sau login\n' +
      '   - Vẫn hiện «cần đăng ký» khi đã login: Failed/Blocked theo LN_215–216\n' +
      '   - Có ward + CAPTCHA: Pass quan sát (automation gửi = BLOCKED kỹ thuật, không Failed sản phẩm)\n' +
      'Replay: `_run-monkey-cases.mjs` · MK-05',
  },
  {
    group: 'UC-06 Monkey exploratory (bổ sung 16/09) › [CL] Deep read-only chi tiết HS',
    id: 'LN_248',
    caseName: 'MTTQ: click an toàn trên chi tiết HS (Xem thêm / Lịch sử) — không crash (MK-06)',
    priority: 'Medium',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Có ≥1 HS MTTQ mở được Detail (tạo `QA-AUTOTEST-MONKEY-` hoặc dùng HS test khác rồi dọn)\n' +
      '- Blocklist: không bấm Phân loại / Chuyển / Tiếp nhận / Lưu / Gửi / Xóa\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Login MTTQ xã → mở Detail HS test\n' +
      '2. Click lần lượt control an toàn: «Xem thêm», «Lịch sử xử lý…», tab/đóng modal (Escape)\n' +
      '3. Quan sát không lỗi JS / banner lỗi / màn trắng\n' +
      '4. Dọn HS nếu tự tạo trong case',
    expectedResult:
      '2–3. ≥2 click an toàn không gây crash / «Something went wrong» / uncaught exception trên UI\n' +
      '   - Crash sau click an toàn: Failed\n' +
      '   - Không mở được Detail / không có control an toàn: BLOCKED\n' +
      `★ Nếu tự tạo HS: ${don('HS QA-AUTOTEST-MONKEY-')}\n` +
      'Replay: `_run-monkey-cases.mjs` · MK-06',
  },
];
