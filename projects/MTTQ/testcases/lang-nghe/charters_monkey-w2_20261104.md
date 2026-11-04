# Charter ET — Monkey wave 2 (2026-11-04)

## ET-MONKEY-02 · Thông luồng STT 18 + đo sạch (LN_261…275)

- **Khám phá:** seed CreateManual + dân Web · đọc holder · Ban tỉnh mở/API/nút · âm MTTQ/Ban xã @B1 · list fuzz · tra cứu dương · deep Ban · **ST ✗ MTTQ tại B1** · **chuyển 1 bước → MTTQ** · deep MTTQ · soft-delete + tick đã xoá
- **Bằng:** Web UAT; mark `QA-AUTOTEST-MONKEY2-` / `MONKEY2-DAN-`; alias `admin` · `ban_tinh` · `mttq_xa` · `dan_A` · `ban_xa` (nếu còn)
- **Để phát hiện:** AccessDenied Ban tỉnh khi đang giữ; Pass giả vì HTTP 200+redirect; CreateManual vs dân lệch holder; MTTQ chuyển trái bước B1; chuyển xong MTTQ không mở; crash deep click; cleanup sót
- **Timebox:** 45 phút (hoặc `node projects/MTTQ/testcases/_run-monkey-w2-cases.mjs`)
- **Thứ tự cứng:** LN_267/268/272 (quan sát + ST ✗) **trước** LN_273 chuyển
- **Không đụng:** HS công dân thật · lane security payload · full chuỗi sau MTTQ · App native
- **Cleanup:** LN_275 bắt buộc trước khi báo xong batch (trừ `SKIP_CLEANUP` trong lượt)
