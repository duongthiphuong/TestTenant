// Bộ TC «Lắng nghe dân nói» — RFT wave 2 Excel STT 4·8·12·14·15, LN_215 … LN_242
// Blueprint: blueprint_lang-nghe-rft-w2_20260915.md · QA: tự đo hết (2026-09-15)
// Chỗ hở Q1–Q5: đo thực tế trên UAT; thiếu TK/đơn vị → BLOCKED; lệch STT4 vs build → FAIL có bằng chứng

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
  '- QA chốt «tự đo hết» 2026-09-15: quan sát UI thật + ảnh; không bịa ngưỡng; thiếu data nghiệp vụ → BLOCKED';

module.exports = [
  // ─── UC-01 STT 4 ───────────────────────────────────────────
  {
    group: 'UC-01 Chỉ gửi khi đã đăng ký + autofill (Excel STT 4) › [DT] Guest vs đã đăng nhập',
    id: 'LN_215',
    caseName: 'Guest/chưa đăng nhập: không gửi được kiến nghị (STT 4)',
    priority: 'High',
    prerequisites:
      `${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      `- Case CÓ THỂ tạo HS thật trên UAT → dọn ngay sau case, kể cả Failed (D-01)\n${CHUA_BUILD}`,
    steps:
      '1. Mở trình duyệt ẩn danh / chưa đăng nhập dân\n' +
      '2. Vào form gửi phản ánh/kiến nghị (cổng dân Web)\n' +
      '3. Thử gửi với nội dung QA-AUTOTEST-W2-GUEST- (điền tối thiểu nếu form còn mở)\n' +
      '4. Chụp màn + ghi URL / thông báo',
    expectedResult:
      '3–4. Không gửi thành công khi chưa đăng nhập (chặn form, đẩy login, hoặc không có nút gửi guest)\n' +
      '   - Vẫn gửi được không cần TK (ẩn danh/guest): Failed theo STT 4\n' +
      '   - Màn form không tồn tại: BLOCKED chưa build\n' +
      `★ Nếu gửi được (Failed theo STT 4): ${don('HS QA-AUTOTEST-W2-GUEST-')}`,
  },
  {
    group: 'UC-01 Chỉ gửi khi đã đăng ký + autofill (Excel STT 4) › [DT] Guest vs đã đăng nhập',
    id: 'LN_216',
    caseName: 'Đã đăng nhập dân: gửi kiến nghị thành công',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Nếu không có alias dan_A / không login được → BLOCKED\n` +
      `- Nếu LN_215 Failed (guest vẫn gửi được) vẫn chạy case này để đối chứng\n${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập alias dan_A\n' +
      '2. Mở form gửi kiến nghị\n' +
      '3. Điền nội dung QA-AUTOTEST-W2-SEND- + field bắt buộc còn thiếu → Gửi\n' +
      '4. Ghi mã HS / mã tra cứu',
    expectedResult:
      `3–4. Gửi thành công, có mã HS (ghi mã vào evidence)\n${don('HS QA-AUTOTEST-W2-SEND-')}`,
  },
  {
    group: 'UC-01 Chỉ gửi khi đã đăng ký + autofill (Excel STT 4) › [EP] Autofill form gửi',
    id: 'LN_217',
    caseName: 'Form gửi autofill họ tên · SĐT · đối tượng · địa chỉ từ tài khoản',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Profile dân có đủ 4 thông tin (thiếu field nào ghi rõ)\n` +
      `- Nếu LN_216 Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập dan_A · ghi giá trị profile: họ tên, SĐT, đối tượng, địa chỉ\n' +
      '2. Mở form gửi (chưa sửa tay)\n' +
      '3. Đọc giá trị sẵn trên form · đối chiếu profile',
    expectedResult:
      '3. Bốn nhóm thông tin khớp profile (hoặc ghi rõ field nào trống/không autofill)\n' +
      '   - Thiếu cả khối autofill trên form đã build: Failed\n' +
      '   - Profile thiếu data: BLOCKED dữ liệu',
  },
  {
    group: 'UC-01 Chỉ gửi khi đã đăng ký + autofill (Excel STT 4) › [EG] Đoán lỗi',
    id: 'LN_218',
    caseName: 'Sửa một field autofill (địa chỉ) rồi gửi — HS lưu bản đã sửa',
    priority: 'Medium',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Nếu LN_217 Blocked → Blocked\n${fixture('W2-EDIT', 'LN_218', 'LN_218')}\n${CHUA_BUILD}`,
    steps:
      '1. Mở form gửi đã autofill\n' +
      '2. Đổi Địa chỉ thành «QA-AUTOTEST-W2-EDIT-ADDR»\n' +
      '3. Gửi · mở chi tiết/tra cứu HS vừa tạo · đọc địa chỉ',
    expectedResult:
      `3. Địa chỉ trên HS = bản đã sửa, không phải bản profile cũ\n${donChuoi('W2-EDIT')}`,
  },
  {
    group: 'UC-01 Chỉ gửi khi đã đăng ký + autofill (Excel STT 4) › [EG] Đoán lỗi',
    id: 'LN_219',
    caseName: 'Đo: form còn checkbox «Ẩn danh» và/hoặc CAPTCHA không',
    priority: 'High',
    prerequisites: `${WEB_ONLY}\n${DO_KHONG_SUY}\n- Đối chiếu STT 4 + Q-77 / D-06\n${CHUA_BUILD}`,
    steps:
      '1. Mở form gửi (guest và/hoặc đã login)\n' +
      '2. Ghi có/không: «Tôi muốn gửi ẩn danh» · CAPTCHA/mã xác minh\n' +
      '3. Chụp evidence',
    expectedResult:
      '2–3. Bảng quan sát guest/login × ẩn danh × CAPTCHA\n' +
      '   - Còn ẩn danh hoặc gửi guest được: Failed theo STT 4 (cùng bằng chứng LN_215)\n' +
      '   - Chỉ CAPTCHA còn mà bắt buộc ĐN: ghi nhận vào Q-77, không tự Failed chỉ vì CAPTCHA nếu STT4 không cấm',
  },
  {
    group: 'UC-01 Chỉ gửi khi đã đăng ký + autofill (Excel STT 4) › [CL] Checklist form gửi',
    id: 'LN_220',
    caseName: 'Không còn đường gửi kiến nghị không cần tài khoản trên Web',
    priority: 'High',
    prerequisites: `${WEB_ONLY}\n- Bổ sung LN_215: quét menu/trang chủ/deep link\n${CHUA_BUILD}`,
    steps:
      '1. Từ trang chủ công khai: lần mọi CTA «Gửi kiến nghị/phản ánh»\n' +
      '2. Thử `/gui-phan-anh` và route tương đương (nếu có)\n' +
      '3. Ghi URL nào mở form không cần login',
    expectedResult:
      '1–3. Không còn đường gửi hoàn tất khi chưa ĐN\n' +
      '   - Có ≥1 đường gửi guest thành công: Failed\n' +
      `★ Nếu gửi được: ${don('HS QA-AUTOTEST-W2-GUEST-')}`,
  },

  // ─── UC-02 STT 8 ───────────────────────────────────────────
  {
    group: 'UC-02 Đối tượng trên thông tin người dùng (Excel STT 8) › [EP] Field trên profile',
    id: 'LN_221',
    caseName: 'Trang thông tin cá nhân dân có field «Bạn thuộc đối tượng»',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Tự đo: dò menu Hồ sơ / Thông tin cá nhân / Tài khoản\n${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập dan_A\n' +
      '2. Mở màn thông tin người dùng / hồ sơ cá nhân\n' +
      '3. Tìm label «Bạn thuộc đối tượng» hoặc «Đối tượng» · chụp',
    expectedResult:
      '3. Có field đối tượng trên màn profile\n' +
      '   - Không có màn profile dân: BLOCKED chưa build\n' +
      '   - Có màn nhưng không có field: Failed',
  },
  {
    group: 'UC-02 Đối tượng trên thông tin người dùng (Excel STT 8) › [EP] Field trên profile',
    id: 'LN_222',
    caseName: 'Chọn đối tượng seed «Nông dân» trên profile → Lưu thành công',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Nếu LN_221 Failed/Blocked → Blocked\n` +
      `- Seed có «Nông dân» (STT 7); không có → chọn 1 giá trị seed có sẵn, ghi tên\n${CHUA_BUILD}`,
    steps:
      '1. Trên profile: chọn «Nông dân» (hoặc seed có sẵn)\n' +
      '2. Lưu · reload trang · đọc lại giá trị',
    expectedResult:
      '2. Giá trị giữ sau reload\n' +
      '   - Lưu lỗi 5xx / mất giá trị: Failed\n' +
      `★ Không xoá tài khoản dân; chỉ hoàn tác field nếu cần tránh nhiễu batch`,
  },
  {
    group: 'UC-02 Đối tượng trên thông tin người dùng (Excel STT 8) › [DT] Profile → form gửi',
    id: 'LN_223',
    caseName: 'Đổi đối tượng trên profile → form gửi autofill đúng giá trị mới',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Nếu LN_222 hoặc LN_217 Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Đổi đối tượng profile sang giá trị B (khác giá trị cũ), Lưu\n' +
      '2. Mở form gửi kiến nghị\n' +
      '3. Đọc field đối tượng trên form',
    expectedResult:
      '3. Form hiện giá trị B\n' +
      '   - Vẫn hiện giá trị cũ / trống trong khi profile đã B: Failed',
  },
  {
    group: 'UC-02 Đối tượng trên thông tin người dùng (Excel STT 8) › [EG] Đoán lỗi',
    id: 'LN_224',
    caseName: 'Đo: để trống đối tượng trên profile — hệ chặn hay cho lưu',
    priority: 'Medium',
    prerequisites:
      `${TK_DAN}\n${WEB_ONLY}\n` +
      `- Spec không nói bắt buộc → ĐO, không Failed chỉ vì cho trống (K-01)\n` +
      `- Nếu LN_221 Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Xóa/bỏ chọn đối tượng trên profile (nếu UI cho)\n' +
      '2. Lưu · ghi thông báo / kết quả\n' +
      '3. Nếu UI không cho trống → ghi «không cho bỏ trống»',
    expectedResult:
      '1–3. Bảng quan sát: chặn / cho lưu / không cho bỏ trống + ảnh\n' +
      '   - Đưa vào Q-MTTQ (profile bắt buộc?) ; không tự chấm Failed theo «phải bắt buộc»\n' +
      '   - 5xx: Failed',
  },
  {
    group: 'UC-02 Đối tượng trên thông tin người dùng (Excel STT 8) › [CL] Checklist control',
    id: 'LN_225',
    caseName: 'Đo: control đối tượng trên profile là single hay multi-select',
    priority: 'Low',
    prerequisites: `${TK_DAN}\n${WEB_ONLY}\n- Nếu LN_221 Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Mở field đối tượng trên profile\n' +
      '2. Thử chọn 2 giá trị\n' +
      '3. Ghi single/multi + so với form gửi (STT 5 multi)',
    expectedResult:
      '2–3. Quan sát single vs multi; lệch form gửi → ghi nhận (không Failed nếu Excel STT 8 không nói multi)',
  },

  // ─── UC-03 STT 12 ───────────────────────────────────────────
  {
    group: 'UC-03 Đánh giá đạt/không đạt ngành dọc (Excel STT 12) › [ST] Chuyển hợp lệ',
    id: 'LN_226',
    caseName: 'Sau hoàn thành trả lời: có luồng gửi cấp thẩm quyền đánh giá',
    priority: 'High',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n` +
      `${fixture('W2-DG', 'LN_226', 'LN_232')}\n` +
      `- HS QA-AUTOTEST đã/ sắp hoàn thành trả lời; tự đẩy workflow nếu cần\n` +
      `- LN_197 FAIL 15/09 (sau Hoàn thành vẫn «đang xử lý»). Không đưa được HS về hoàn thành → LN_226…231 BLOCKED «tiền đề LN_197», không mở bug mới (E-05)\n${CHUA_BUILD}`,
    steps:
      '1. Mở chi tiết HS đã hoàn thành trả lời (hoặc vừa Hoàn thành)\n' +
      '2. Tìm nút/bước «Gửi đánh giá» / «Cấp thẩm quyền» / tương đương\n' +
      '3. Chụp · ghi tên control + giai đoạn',
    expectedResult:
      '2–3. Có đường gửi cấp thẩm quyền đánh giá đạt/không đạt\n' +
      '   - Màn HS có nhưng không có luồng: Failed\n' +
      '   - Không tạo được HS hoàn thành (kể cả do LN_197): BLOCKED data',
  },
  {
    group: 'UC-03 Đánh giá đạt/không đạt ngành dọc (Excel STT 12) › [ST] Chuyển hợp lệ',
    id: 'LN_227',
    caseName: 'MTTQ tỉnh đánh giá MTTQ xã = Đạt',
    priority: 'High',
    prerequisites:
      `${WEB_ONLY}\n` +
      `- TK MTTQ tỉnh + HS từ MTTQ xã đã gửi đánh giá (chuỗi W2-DG)\n` +
      `- Nếu LN_226 Failed/Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Đăng nhập TK cấp tỉnh đúng ngành dọc MTTQ\n' +
      '2. Mở HS chờ đánh giá\n' +
      '3. Chọn Đạt · xác nhận · đọc trạng thái cuối',
    expectedResult:
      '3. Đánh giá Đạt được ghi nhận; HS không rơi trạng thái mâu thuẫn; không 5xx',
  },
  {
    group: 'UC-03 Đánh giá đạt/không đạt ngành dọc (Excel STT 12) › [ST] Chuyển hợp lệ',
    id: 'LN_228',
    caseName: 'Đánh giá Không đạt → hồ sơ trả lại xử lý chính (D-06 M-20)',
    priority: 'High',
    prerequisites:
      `${WEB_ONLY}\n` +
      `- HS khác trong fixture W2-DG (hoặc tạo mới) sẵn sàng đánh giá\n` +
      `- Nếu LN_226 Failed/Blocked → Blocked\n` +
      `- M-20: Không đạt = trả lại, không gọi «thu hồi»\n${CHUA_BUILD}`,
    steps:
      '1. Cấp thẩm quyền chọn Không đạt\n' +
      '2. Đọc trạng thái / đơn vị đang xử lý / lịch sử\n' +
      '3. Xác nhận XL chính nhận lại được',
    expectedResult:
      '2–3. HS bị trả lại XL chính; không mất HS; nhãn không gọi thu hồi nếu UI có chữ\n' +
      '   - Đóng/biến mất HS: Failed',
  },
  {
    group: 'UC-03 Đánh giá đạt/không đạt ngành dọc (Excel STT 12) › [ST] Chuyển hợp lệ',
    id: 'LN_229',
    caseName: 'Đo đại diện: nhánh HĐND tỉnh↔xã hoặc UBND tỉnh↔xã/sở',
    priority: 'Medium',
    prerequisites:
      `${WEB_ONLY}\n` +
      `- Có ≥1 cặp TK tỉnh–xã cùng loại (HĐND hoặc UBND)\n` +
      `- Thiếu TK → BLOCKED; không bịa tài khoản\n` +
      `- Nếu LN_226 Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Chọn một ngành dọc còn TK (HĐND hoặc UBND)\n' +
      '2. Lặp luồng gửi đánh giá + Đạt (smoke)\n' +
      '3. Ghi ngành đã đo',
    expectedResult:
      '2–3. Cùng hành vi cơ bản như MTTQ hoặc ghi lệch có bằng chứng\n' +
      '   - Không đủ TK: BLOCKED',
  },
  {
    group: 'UC-03 Đánh giá đạt/không đạt ngành dọc (Excel STT 12) › [ST] Chuyển không hợp lệ',
    id: 'LN_230',
    caseName: '✗ Không đánh giá được khi chưa hoàn thành trả lời',
    priority: 'Medium',
    prerequisites:
      `${WEB_ONLY}\n` +
      `- HS đang xử lý / chưa hoàn thành trả lời\n` +
      `- Chỉ chấm PASS khi LN_226 đã chứng minh control đánh giá tồn tại (có ảnh). LN_226 BLOCKED/Failed → BLOCKED, không PASS (E-03)\n${CHUA_BUILD}`,
    steps:
      '1. Mở HS chưa hoàn thành trả lời\n' +
      '2. Thử mở/bấm đánh giá cấp thẩm quyền\n' +
      '3. Ghi kết quả · đối chứng ảnh LN_226',
    expectedResult:
      '2–3. Trên HS chưa hoàn thành: control đánh giá không có / bị chặn — kèm ảnh đối chứng HS đã hoàn thành ở LN_226\n' +
      '   - Đánh giá thành công trên HS chưa trả lời xong: Failed',
  },
  {
    group: 'UC-03 Đánh giá đạt/không đạt ngành dọc (Excel STT 12) › [ST] Chuyển không hợp lệ',
    id: 'LN_231',
    caseName: 'Đo: MTTQ tỉnh có thấy/đánh giá được HS nhánh HĐND không',
    priority: 'Medium',
    prerequisites:
      `${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      `- STT 12 không khai rõ ràng buộc ngành dọc → ĐO, không Failed vì cho/chặn chéo (K-01)\n` +
      `- Có HS nhánh HĐND + TK MTTQ tỉnh\n${CHUA_BUILD}`,
    steps:
      '1. TK MTTQ tỉnh mở HS thuộc HĐND (nếu list hiện)\n' +
      '2. Thử đánh giá\n' +
      '3. Ghi: thấy HS? · đánh giá được? · nhãn/thông báo nguyên văn',
    expectedResult:
      '2–3. Bảng quan sát + khối sàn: không 5xx · không lộ HS ngoài quyền\n' +
      '   - Cho đánh giá chéo: ghi nhận + Q-MTTQ-98, không Failed (K-01)\n' +
      '   - Không có HS mẫu: BLOCKED',
  },
  {
    group: 'UC-03 Đánh giá đạt/không đạt ngành dọc (Excel STT 12) › [EG] Đoán lỗi',
    id: 'LN_232',
    caseName: 'Thiếu hoàn toàn UI đánh giá trên build — phân biệt BLOCKED/Failed',
    priority: 'Low',
    prerequisites:
      `${WEB_ONLY}\n${PHAN_BIET_BLOCKED}\n` +
      `- Case đóng chuỗi: BẮT BUỘC chạy kể cả khi LN_226…231 BLOCKED/Failed (D-01)\n${CHUA_BUILD}`,
    steps:
      '1. Tổng hợp evidence LN_226…231\n' +
      '2. Kết luận: chưa build / build thiếu control / đủ luồng',
    expectedResult:
      `2. Một dòng kết luận có bằng chứng\n${donChuoi('W2-DG')}`,
  },

  // ─── UC-04 STT 14 ───────────────────────────────────────────
  {
    group: 'UC-04 Quy trình xã ↔ xã (Excel STT 14) › [ST] Chuyển hợp lệ',
    id: 'LN_233',
    caseName: 'MTTQ xã A chuyển HS sang MTTQ xã B — đơn vị đang XL = B',
    priority: 'High',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n` +
      `${fixture('W2-XX', 'LN_233', 'LN_238')}\n` +
      `- Cần 2 đơn vị MTTQ xã test; thiếu → BLOCKED\n${CHUA_BUILD}`,
    steps:
      '1. HS đang ở MTTQ xã A (QA-AUTOTEST-W2-XX)\n' +
      '2. Chuyển sang MTTQ xã B\n' +
      '3. Đọc list + chi tiết + (nếu có) tra cứu: đơn vị đang xử lý',
    expectedResult:
      '3. Đơn vị đang XL = MTTQ xã B trên các màn đo được\n' +
      '   - Vẫn A / sai đơn vị: Failed',
  },
  {
    group: 'UC-04 Quy trình xã ↔ xã (Excel STT 14) › [ST] Chuyển hợp lệ',
    id: 'LN_234',
    caseName: 'HĐND xã A → HĐND xã B',
    priority: 'Medium',
    prerequisites:
      `${WEB_ONLY}\n` +
      `- Có TK/HS nhánh HĐND xã; thiếu → BLOCKED\n` +
      `- Nếu LN_233 Blocked vì thiếu hạ tầng xã–xã chung → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Tương tự LN_233 trên cặp HĐND xã A/B\n' +
      '2. Đọc đơn vị đang XL',
    expectedResult: '2. Đơn vị = HĐND xã B; thiếu TK: BLOCKED',
  },
  {
    group: 'UC-04 Quy trình xã ↔ xã (Excel STT 14) › [ST] Chuyển hợp lệ',
    id: 'LN_235',
    caseName: 'UBND xã A → UBND xã B',
    priority: 'Medium',
    prerequisites:
      `${WEB_ONLY}\n` +
      `- Có TK/HS nhánh UBND xã; thiếu → BLOCKED\n${CHUA_BUILD}`,
    steps: '1. Tương tự LN_233 trên cặp UBND xã A/B\n2. Đọc đơn vị đang XL',
    expectedResult: '2. Đơn vị = UBND xã B; thiếu TK: BLOCKED',
  },
  {
    group: 'UC-04 Quy trình xã ↔ xã (Excel STT 14) › [ST] Chuyển không hợp lệ',
    id: 'LN_236',
    caseName: 'Đo: MTTQ xã có chọn được HĐND/UBND xã làm đích chuyển ngang không (đối chứng LN_198)',
    priority: 'High',
    prerequisites:
      `${WEB_ONLY}\n` +
      `- Nếu LN_233 Failed/Blocked → Blocked\n` +
      `- LN_198 PASS 15/09: hệ đã cho chuyển MTTQ → HĐND khác loại; STT 14 không cấm rõ → ĐO (K-01)\n${CHUA_BUILD}`,
    steps:
      '1. Mở chuyển đơn vị từ MTTQ xã A\n' +
      '2. Thử chọn HĐND xã B (khác loại)\n' +
      '3. Ghi: không có trong list / bị chặn / chuyển được · đơn vị XL / log sau chuyển',
    expectedResult:
      '2–3. Bảng quan sát + Q-MTTQ-99; không Failed chỉ vì cho chuyển khác loại\n' +
      '   - Chuyển được mà đơn vị XL/log không cập nhật: Failed (bất biến)',
  },
  {
    group: 'UC-04 Quy trình xã ↔ xã (Excel STT 14) › [EG] Đoán lỗi',
    id: 'LN_237',
    caseName: 'Sau chuyển xã–xã: log + tên xã nhận; Hạn xử lý không rỗng / không Invalid Date',
    priority: 'High',
    prerequisites:
      `${WEB_ONLY}\n` +
      `- A-07; bất biến hạn (học LN_209)\n` +
      `- Nếu LN_233 Failed/Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Sau chuyển A→B: đọc lịch sử chuyển\n' +
      '2. Đọc Hạn xử lý trên chi tiết\n' +
      '3. Chụp',
    expectedResult:
      '1–2. Log có tên xã nhận; hạn không rỗng, không Invalid Date\n' +
      '   - Hạn trống: Failed — nếu cùng LN_209 (FAIL 15/09) thì gộp bug, không mở ticket mới (H-04)',
  },
  {
    group: 'UC-04 Quy trình xã ↔ xã (Excel STT 14) › [EG] Đoán lỗi',
    id: 'LN_238',
    caseName: 'Đo: chuyển sai địa bàn có bắt buộc lý do không (M-21)',
    priority: 'Medium',
    prerequisites:
      `${WEB_ONLY}\n${DO_KHONG_SUY}\n` +
      `- Case đóng chuỗi W2-XX: chạy kể cả khi case trước BLOCKED/Failed\n${CHUA_BUILD}`,
    steps:
      '1. Thao tác chuyển xã–xã / sai địa bàn nếu UI phân biệt\n' +
      '2. Quan sát field Lý do bắt buộc\n' +
      '3. Đóng chuỗi — dọn fixture W2-XX',
    expectedResult:
      '2. Quan sát có/không lý do bắt buộc + ảnh (M-21); không 5xx\n' +
      `3. Fixture đã dọn\n${donChuoi('W2-XX')}`,
  },

  // ─── UC-05 STT 15 ───────────────────────────────────────────
  {
    group: 'UC-05 Bước đầu Ban Dân chủ GS&PBXH (Excel STT 15) › [ST] Chuyển hợp lệ',
    id: 'LN_239',
    caseName: 'Dân gửi kiến nghị → HS vào hàng đợi Ban DC (chưa tới MTTQ phân loại)',
    priority: 'High',
    prerequisites:
      `${TK_DAN}\n${TK_BAN}\n${WEB_ONLY}\n` +
      `${fixture('W2-BAN', 'LN_239', 'LN_242')}\n` +
      `- Thiếu alias ban_xa → BLOCKED\n` +
      `- C-08: Ban DC và MTTQ = 2 queue\n${CHUA_BUILD}`,
    steps:
      '1. Dân gửi HS QA-AUTOTEST-W2-BAN-\n' +
      '2. Login Ban DC · tìm HS trên hàng đợi Ban\n' +
      '3. Login MTTQ xã · kiểm HS đã vào phân loại chưa',
    expectedResult:
      '2. Ban thấy HS cần duyệt/biên soạn\n' +
      '3. MTTQ chưa ở bước phân loại (hoặc chưa thấy trong queue phân loại)\n' +
      '   - Nhảy thẳng MTTQ bỏ qua Ban: Failed\n' +
      '   - Thiếu TK Ban: BLOCKED',
  },
  {
    group: 'UC-05 Bước đầu Ban Dân chủ GS&PBXH (Excel STT 15) › [ST] Chuyển hợp lệ',
    id: 'LN_240',
    caseName: 'Ban duyệt/biên soạn xong → MTTQ nhận phân loại',
    priority: 'High',
    prerequisites:
      `${TK_BAN}\n${TK_MTTQ}\n${WEB_ONLY}\n` +
      `- Nếu LN_239 Failed/Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. Ban: duyệt + biên soạn (theo UI) → chuyển MTTQ\n' +
      '2. MTTQ: mở HS · xác nhận giai đoạn phân loại\n' +
      '3. Chụp',
    expectedResult:
      '2. MTTQ nhận được để phân loại; giai đoạn/log khớp\n' +
      '   - Ban xong mà MTTQ không thấy: Failed',
  },
  {
    group: 'UC-05 Bước đầu Ban Dân chủ GS&PBXH (Excel STT 15) › [ST] Chuyển không hợp lệ',
    id: 'LN_241',
    caseName: '✗ MTTQ không phân loại được HS chưa qua Ban (nếu lộ trên UI)',
    priority: 'Medium',
    prerequisites:
      `${TK_MTTQ}\n${WEB_ONLY}\n` +
      `- HS mới gửi còn ở Ban (cùng fixture)\n` +
      `- Nếu LN_239 Blocked → Blocked\n${CHUA_BUILD}`,
    steps:
      '1. MTTQ mở HS đang ở Ban (nếu thấy)\n' +
      '2. Thử Phân loại / tiếp nhận phân loại\n' +
      '3. Ghi chặn / không thấy / làm được',
    expectedResult:
      '2–3. Chặn hoặc không thấy HS\n' +
      '   - Phân loại thành công khi chưa qua Ban: Failed',
  },
  {
    group: 'UC-05 Bước đầu Ban Dân chủ GS&PBXH (Excel STT 15) › [DT] Hai vai trò / hai queue',
    id: 'LN_242',
    caseName: 'Ban DC và MTTQ là hai hàng đợi tách trên hệ (C-08)',
    priority: 'High',
    prerequisites:
      `${TK_BAN}\n${TK_MTTQ}\n${WEB_ONLY}\n` +
      `- Nếu LN_239 Blocked → Blocked\n` +
      `- Case đóng chuỗi W2-BAN: chạy kể cả khi case trước BLOCKED/Failed\n${CHUA_BUILD}`,
    steps:
      '1. So sánh menu/queue Ban vs MTTQ trên cùng môi trường\n' +
      '2. Ghi tên queue / giai đoạn khác nhau\n' +
      '3. Dọn fixture W2-BAN',
    expectedResult:
      '1–2. Hai vai trò / hai queue quan sát được (C-08)\n' +
      '   - Một queue chung không phân biệt: Failed theo STT 15 + C-08\n' +
      `3. Đã dọn\n${donChuoi('W2-BAN')}`,
  },
];
