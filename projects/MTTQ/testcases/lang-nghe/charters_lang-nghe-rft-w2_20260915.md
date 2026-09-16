# Charter ET — RFT wave 2 (STT 4·8·12·14·15)

## ET-W2-01 · Form gửi guest + login + profile đối tượng
- **Khám phá:** đường gửi không cần TK, autofill, profile «Đối tượng»
- **Bằng:** Web UAT, dan_A
- **Để phát hiện:** còn ẩn danh/CAPTCHA, thiếu autofill, profile không lưu
- **Timebox:** 45 phút
- **Không đụng:** App, lane security, TK công dân thật

## ET-W2-02 · Đánh giá ngành dọc đạt/không đạt
- **Khám phá:** sau hoàn thành trả lời → cấp thẩm quyền
- **Bằng:** HS QA-AUTOTEST-W2-DG, TK tỉnh/xã
- **Để phát hiện:** thiếu luồng, Không đạt không trả lại, đánh giá chéo ngành
- **Timebox:** 60 phút
- **Không đụng:** HS dân thật

## ET-W2-03 · Chuyển xã ↔ xã
- **Khám phá:** MTTQ/HĐND/UBND xã A→B
- **Bằng:** 2 đơn vị test cùng loại
- **Để phát hiện:** chuyển khác loại, hạn trống, thiếu log tên xã
- **Timebox:** 45 phút
- **Không đụng:** chuyển nhầm đơn vị thật không hoàn tác được

## ET-MONKEY-01 · Monkey + data tự tạo (LN_243…248)
- **Khám phá:** tra cứu fuzz · tin tức Search rỗng · Ban vs MTTQ cùng HS xã · form dân CAPTCHA/ward · deep click read-only
- **Bằng:** Web UAT headless; fixture `QA-AUTOTEST-MONKEY-` cấp XA Đình Phong; alias Ban/MTTQ/dân test
- **Để phát hiện:** 500/stack trên tra cứu; Ban 404 trong khi MTTQ mở được (L-24); crash sau «Xem thêm/Lịch sử»
- **Timebox:** 30 phút (hoặc `node testcases/_run-monkey-cases.mjs`)
- **Không đụng:** Gửi/Lưu/Phân loại/Chuyển; HS dân thật; lane security payload độc hại
