// Bộ TC «Lắng nghe dân nói» — RFT 23/09 delta STT 18·19 + regress 15, LN_249 … LN_260
// Blueprint: blueprint_lang-nghe-rft-20260923.md · QA implement plan 2026-09-23
// Chỗ hở Q-97…99: đo thực tế; thiếu TK/đích import → BLOCKED; lệch STT 18 vs build → FAIL có bằng chứng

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
  '- Chỉ Web (D-RFT-84). App native ngoài phạm vi đợt này\n' +
  `${PHAN_BIET_BLOCKED}`;

const DO_KHONG_SUY =
  '- Không suy diễn ngưỡng; thiếu data nghiệp vụ / alias → BLOCKED\n' +
  '- Kỳ vọng bước 1 theo Excel STT 18 (Ban DC TỈNH). Lệch sheet mẫu / STT 15 cũ → ghi nhận + Q-97, không xoá TC cũ trong lượt này';

const TK_BAN_TINH =
  '- Tài khoản Ban dân chủ GS&PBXH MTTQ **tỉnh** (alias `ban_tinh` / `QA-AUTOTEST-ban-tinh`, mật khẩu tra `account.md`)';

module.exports = [
  // ─── UC-01 STT 18 ───────────────────────────────────────────
  {
    group: 'UC-01 Bước 1 = Ban DC TỈNH (Excel STT 18) › [ST] Chuyển hợp lệ',
    id: 'LN_249',
    caseName: 'KN dân cấp xã → hàng đợi Ban DC TỈNH (không Ban xã) (STT 18)',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${TK_BAN_TINH}\n${TK_BAN}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      `${fixture('RFT23-S18', 'LN_249', 'LN_254')}\n` +
      '- Thiếu alias ban_tinh → BLOCKED\n' +
      `- Q-MTTQ-97 còn mở: nếu build vẫn đưa Ban xã → Failed theo STT 18 + ghi Q-97\n${CHUA_BUILD}`,
    steps:
      '1. Dân gửi kiến nghị địa bàn cấp xã (vd Xã Đình Phong), nội dung QA-AUTOTEST-RFT23-S18-XA-\n' +
      '2. Login Ban DC TỈNH → tìm HS trên Processing / hàng đợi Ban\n' +
      '3. Login Ban DC xã cùng địa bàn → kiểm có thấy HS ở bước tiếp nhận đầu không\n' +
      '4. Chụp URL + giai đoạn / đơn vị đang xử lý / khối Ban',
    expectedResult:
      '2. Ban DC TỈNH thấy HS cần tiếp nhận/biên soạn (bước 1)\n' +
      '3. Ban DC xã KHÔNG phải đơn vị đang giữ bước tiếp nhận đầu (hoặc không thấy HS ở queue Ban xã)\n' +
      '   - HS vào Ban xã làm bước 1: Failed theo STT 18\n' +
      '   - Thiếu TK Ban tỉnh/xã: BLOCKED',
  },
  {
    group: 'UC-01 Bước 1 = Ban DC TỈNH (Excel STT 18) › [ST] Chuyển hợp lệ',
    id: 'LN_250',
    caseName: 'KN dân cấp tỉnh → Ban DC TỈNH (STT 18)',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${TK_BAN_TINH}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      `- Cùng đợt fixture RFT23-S18 hoặc HS mới QA-AUTOTEST-RFT23-S18-TINH-\n` +
      `- Nếu không chọn được cấp tỉnh trên form → BLOCKED\n${CHUA_BUILD}`,
    steps:
      '1. Dân gửi KN gắn cấp/địa bàn tỉnh (theo UI), nội dung QA-AUTOTEST-RFT23-S18-TINH-\n' +
      '2. Login Ban DC TỈNH → mở chi tiết HS\n' +
      '3. Ghi giai đoạn / đơn vị đang xử lý',
    expectedResult:
      '2–3. Bước đầu là Ban DC GS&PBXH cấp tỉnh; Ban thấy và mở được HS\n' +
      '   - Nhảy thẳng MTTQ tỉnh bỏ Ban: Failed',
  },
  {
    group: 'UC-01 Bước 1 = Ban DC TỈNH (Excel STT 18) › [ST] Chuyển hợp lệ',
    id: 'LN_251',
    caseName: 'Ban DC TỈNH biên soạn xong → gửi MTTQ tỉnh hoặc MTTQ xã',
    priority: 'High',
    prerequisites:
      `${TK_BAN_TINH}\n${TK_MTTQ}\n${WEB_ONLY}\n` +
      '- Nếu LN_249 hoặc LN_250 Failed/Blocked → Blocked (E-05)\n' +
      '- Cổng UI: sau Gửi/Chuyển phải bấm Xác nhận trên modal nếu có (learnings Ban)\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Ban DC TỈNH: Tiếp nhận (nếu cần) → biên soạn → chọn gửi MTTQ tỉnh hoặc MTTQ xã theo UI\n' +
      '2. Xác nhận modal nếu có\n' +
      '3. Login MTTQ đích → VERIFY HS ở bước phân loại/tiếp nhận MTTQ\n' +
      '4. Chụp lịch sử chuyển',
    expectedResult:
      '3–4. MTTQ đích nhận HS; log có Ban DC tỉnh → MTTQ; giai đoạn khớp\n' +
      '   - Ban xong mà MTTQ không thấy: Failed',
  },
  {
    group: 'UC-01 Bước 1 = Ban DC TỈNH (Excel STT 18) › [ST] Chuyển không hợp lệ',
    id: 'LN_252',
    caseName: '✗ Ban DC xã không còn là bước tiếp nhận đầu với KN dân xã (đo STT 18)',
    priority: 'High',
    prerequisites:
      `${TK_BAN}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Dùng HS vừa gửi cấp xã trong fixture RFT23-S18 (LN_249)\n' +
      '- Nếu LN_249 Blocked → Blocked\n' +
      `- Q-97: nếu BA chốt Ban xã vẫn hợp lệ → chuyển not-a-bug, không Failed\n${CHUA_BUILD}`,
    steps:
      '1. Login Ban DC xã\n' +
      '2. Tìm HS QA-AUTOTEST-RFT23-S18-XA- vừa gửi\n' +
      '3. Ghi: thấy/không · đơn vị đang xử lý trên chi tiết (admin đối chứng nếu cần)\n' +
      '4. Chụp',
    expectedResult:
      '2–3. Theo STT 18: Ban xã không giữ bước tiếp nhận đầu → không thấy trong queue Ban xã / đơn vị đang xử lý ≠ Ban xã\n' +
      '   - Ban xã vẫn là holder bước 1: Failed (trừ khi Q-97 chốt ngược)',
  },
  {
    group: 'UC-01 Bước 1 = Ban DC TỈNH (Excel STT 18) › [EG] CreateManual tách STT 19',
    id: 'LN_253',
    caseName: 'CreateManual (không import): quan sát bước đầu có/không qua Ban DC',
    priority: 'Medium',
    prerequisites:
      `- Tài khoản admin hoặc MTTQ có CreateManual\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- STT 18 nói «khi nhận được kiến nghị» — CreateManual có thể khác Import (STT 19)\n' +
      '- Chỉ đo, không Failed oan nếu CreateManual cố ý bỏ Ban\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. CreateManual HS QA-AUTOTEST-RFT23-CM- cấp xã Đình Phong\n' +
      '2. Đọc bước hiện tại / đơn vị đang xử lý / lịch sử\n' +
      '3. Chụp\n' +
      '4. ★ Dọn HS CreateManual này ngay sau case (không giữ trong fixture S18)',
    expectedResult:
      '2–3. Ghi nhận bước đầu thực tế (Ban DC tỉnh / MTTQ / khác) + ảnh — không suy luật\n' +
      '   - Lệch STT 18 rõ trên KN dân nhưng CreateManual khác: ghi nhận, mở Q nếu cần\n' +
      `4. ${don('HS QA-AUTOTEST-RFT23-CM-')}`,
  },
  {
    group: 'UC-01 Bước 1 = Ban DC TỈNH (Excel STT 18) › [CL] Presence queue Ban DC TỈNH',
    id: 'LN_254',
    caseName: 'Ban DC TỈNH thấy control tiếp nhận/biên soạn/chuyển trên HS bước 1',
    priority: 'Medium',
    prerequisites:
      `${TK_BAN_TINH}\n${WEB_ONLY}\n` +
      '- HS fixture RFT23-S18 còn ở Ban DC tỉnh\n' +
      '- Nếu LN_249 Failed/Blocked → Blocked\n' +
      '- Case đóng chuỗi S18 nếu không chạy tiếp UC-02 trên cùng HS: dọn ở đây; nếu UC-02 dùng HS khác thì dọn S18 ở LN_254\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Ban DC TỈNH mở chi tiết HS bước 1\n' +
      '2. Inventory nút: Tiếp nhận · biên soạn/lưu · chuyển/gửi MTTQ\n' +
      '3. Chụp\n' +
      '4. ★ Dọn toàn bộ fixture RFT23-S18 (chuỗi UC-01)',
    expectedResult:
      '2. Có đủ control để làm bước Ban (không 404)\n' +
      '   - Màn tồn tại nhưng thiếu toàn bộ nút xử lý: Failed\n' +
      '   - AccessDenied: BLOCKED quyền\n' +
      `4. ${donChuoi('RFT23-S18')}`,
  },

  // ─── UC-02 STT 19 ───────────────────────────────────────────
  {
    group: 'UC-02 Import bỏ qua Ban DC (Excel STT 19) › [ST] Chuyển hợp lệ',
    id: 'LN_255',
    caseName: 'Import Excel → HS không vào queue Ban DC (STT 19)',
    priority: 'High',
    prerequisites:
      `- Tài khoản có quyền Import hồ sơ (admin / alias import)\n${TK_BAN_TINH}\n${TK_BAN}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      `${fixture('RFT23-IMP', 'LN_255', 'LN_258')}\n` +
      '- File import mẫu môi trường test; nội dung gắn QA-AUTOTEST-RFT23-IMP-\n' +
      `- Q-MTTQ-98: đích bước sau Ban chưa chốt — case này chỉ chấm «không ở Ban»\n${CHUA_BUILD}`,
    steps:
      '1. Import file tạo ≥1 HS QA-AUTOTEST-RFT23-IMP-\n' +
      '2. Ghi mã HS vừa import\n' +
      '3. Login Ban DC TỈNH và Ban DC xã → tìm HS trong queue Ban\n' +
      '4. Admin/MTTQ: mở chi tiết → ghi bước hiện tại / đơn vị đang xử lý\n' +
      '5. Chụp',
    expectedResult:
      '3. Ban DC (tỉnh và xã) KHÔNG thấy HS ở hàng đợi Ban như bước bắt buộc\n' +
      '4. Bước hiện tại ≠ Ban DC GS&PBXH (ghi rõ bước thực tế cho Q-98)\n' +
      '   - Import vẫn vào Ban: Failed theo STT 19\n' +
      '   - Không có chức năng Import / không tạo được file: BLOCKED',
  },
  {
    group: 'UC-02 Import bỏ qua Ban DC (Excel STT 19) › [ST] Chuyển hợp lệ',
    id: 'LN_256',
    caseName: 'Import → bước tiếp theo sau khi bỏ Ban (đo + ghi nhận)',
    priority: 'High',
    prerequisites:
      `${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Nếu LN_255 Failed/Blocked → Blocked\n' +
      '- Không Failed chỉ vì bước đích khác giả định khi Q-98 chưa chốt\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Trên HS vừa import: đọc giai đoạn · đơn vị đang xử lý · lịch sử\n' +
      '2. Đối chiếu với quy trình cấu hình (MTTQ tỉnh/xã…)\n' +
      '3. Chụp + ghi JSON evidence',
    expectedResult:
      '1–2. Có bước nghiệp vụ hợp lệ sau import (không kẹt «không bước»); không 5xx\n' +
      '   - Bước đích chưa khớp tài liệu: BLOCKED + Q-98 (không Failed oan)\n' +
      '   - HS không mở được / 500: Failed',
  },
  {
    group: 'UC-02 Import bỏ qua Ban DC (Excel STT 19) › [DT] Import vs gửi dân',
    id: 'LN_257',
    caseName: 'Cùng địa bàn: gửi dân qua Ban DC TỈNH; Import bỏ Ban',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${TK_BAN_TINH}\n${WEB_ONLY}\n` +
      '- Cần 1 HS dân (có thể tạo mới QA-AUTOTEST-RFT23-IMP-DAN-) + 1 HS import cùng địa bàn\n' +
      '- Nếu LN_255 Blocked → Blocked\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Dân gửi HS cùng địa bàn xã với file import\n' +
      '2. Đối chiếu: HS dân có ở Ban DC TỈNH? HS import có ở Ban không?\n' +
      '3. Bảng 2 cột evidence\n' +
      '4. ★ Dọn HS dân phụ nếu không thuộc fixture IMP',
    expectedResult:
      '2–3. Hai đường khác bước: dân → Ban DC TỈNH (STT 18); import → không Ban (STT 19)\n' +
      '   - Hai đường cùng vào Ban hoặc cùng bỏ Ban: Failed (lệch STT 18/19)\n' +
      `4. ${don('HS QA-AUTOTEST-RFT23-IMP-DAN-')}`,
  },
  {
    group: 'UC-02 Import bỏ qua Ban DC (Excel STT 19) › [EG] Đoán lỗi',
    id: 'LN_258',
    caseName: 'Import file lỗi/probe — không 5xx; không suy ngưỡng dung lượng',
    priority: 'Medium',
    prerequisites:
      `${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      '- Payload thăm dò: file không phải Excel / Excel hỏng / sheet trống (K-02)\n' +
      '- Case đóng chuỗi RFT23-IMP\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Thử import lần lượt: (a) file .txt đổi đuôi (b) xlsx hỏng/cắt byte (c) sheet trống nếu UI cho\n' +
      '2. Ghi thông báo / HTTP / không crash\n' +
      '3. ★ Dọn fixture RFT23-IMP (mọi HS import thành công trong chuỗi)',
    expectedResult:
      '1–2. Không 500/stack trên UI; có thông báo lỗi hoặc từ chối rõ\n' +
      '   - 500/stack: Failed\n' +
      '   - Không có nút Import: BLOCKED\n' +
      `3. ${donChuoi('RFT23-IMP')}`,
  },

  // ─── UC-03 Regression STT 15 ─────────────────────────────────
  {
    group: 'UC-03 Regression STT 15 dưới luật STT 18 › [ST] Recheck',
    id: 'LN_259',
    caseName: 'Recheck LN_239: dân gửi → queue Ban — đối chiếu Ban xã vs Ban TỈNH (STT 18)',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${TK_BAN}\n${TK_BAN_TINH}\n${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      `${fixture('RFT23-REG15', 'LN_259', 'LN_260')}\n` +
      '- Kỳ vọng chạy theo STT 18; LN_239 cũ có thể obsolete\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Dân gửi QA-AUTOTEST-RFT23-REG15-\n' +
      '2. Kiểm queue Ban xã và Ban tỉnh\n' +
      '3. Chụp cả hai phiên',
    expectedResult:
      '2–3. Theo STT 18: Ban TỈNH thấy; Ban xã không giữ bước 1\n' +
      '   - Khớp LN_239 cũ (chỉ Ban xã): Failed theo STT 18 + ghi candidate obsolete LN_239\n' +
      '   - Thiếu TK: BLOCKED',
  },
  {
    group: 'UC-03 Regression STT 15 dưới luật STT 18 › [ST] Recheck',
    id: 'LN_260',
    caseName: 'Recheck LN_240: sau Ban (TỈNH) biên soạn → MTTQ nhận phân loại',
    priority: 'High',
    prerequisites:
      `${TK_BAN_TINH}\n${TK_MTTQ}\n${WEB_ONLY}\n` +
      '- Nếu LN_259 Failed/Blocked → Blocked\n' +
      '- Case đóng chuỗi REG15\n' +
      `${CHUA_BUILD}`,
    steps:
      '1. Ban DC TỈNH: biên soạn → chuyển MTTQ (Xác nhận modal nếu có)\n' +
      '2. MTTQ nhận phân loại\n' +
      '3. ★ Dọn fixture RFT23-REG15',
    expectedResult:
      '2. MTTQ thấy HS phân loại — cùng bất biến LN_240 nhưng holder Ban = TỈNH\n' +
      `3. ${donChuoi('RFT23-REG15')}`,
  },
];
