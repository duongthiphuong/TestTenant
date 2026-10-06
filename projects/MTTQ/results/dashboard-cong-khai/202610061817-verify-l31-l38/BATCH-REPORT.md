# Recheck L-31 (#8116) · L-38 (#8189) — 202610061817

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/ (HTTP 200, tiêu đề «L&#x1EAF;ng nghe d&#xE2;n n&#xF3;i») — cùng hệ với lượt gốc (ui-sweep 2026-09-21, 2026-10-02-run2-qdqa)
- Commit kho kiểm thử: 1e263cb · Thời điểm: 2026-10-06T11:17:49.201Z → 2026-10-06T11:19:27.361Z
- Tài khoản: không đăng nhập · Chromium headless · chỉ đọc, không tạo dữ liệu
- Self-test: 3/3 · Vệ sinh: SẠCH

## Kết luận
- L-31: **VERIFIED (PASS 3/3)**
- L-38: **VERIFIED (PASS 3/3)**

## Từng lần chạy
- PUB01_095 lần 1 · Passed: chứng nhân · Giáo dục – Đào tạo: tổng 28, lệch 0 · evidence/PUB01_095__chung-nhan.png
- PUB01_167 lần 1 · Passed: chứng nhân · Xã Bảo Lâm: tổng 19, lệch 0 · evidence/PUB01_167__chung-nhan.png
- L-31 lần 1 · Passed: 7 option: Tất cả · Phân loại / chuyển xử lý · Đang xử lý · Chờ gửi đánh giá · Đang đánh giá · Đã xử lý, chờ công khai · Đã công khai kết quả · lặp: không · evidence/L-31__lan1.png
- L-38 lần 1 · Passed: Lọc Phường Thục Phán: tổng 26 (02/10: 67), hồ sơ địa bàn khác/trống 0 · 6 hồ sơ lệch 02/10 còn trong kết quả: 0 · tổ hợp: Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới: tổng 1, địa bàn khác 0 ; Đang xử lý: tổng 13, địa bàn khác 0 ; Đã xử lý, chờ công khai: tổng 7, địa bàn khác 0 · evidence/L-38__lan1.png
- L-31 lần 2 · Passed: 7 option: Tất cả · Phân loại / chuyển xử lý · Đang xử lý · Chờ gửi đánh giá · Đang đánh giá · Đã xử lý, chờ công khai · Đã công khai kết quả · lặp: không · evidence/L-31__lan2.png
- L-38 lần 2 · Passed: Lọc Phường Thục Phán: tổng 26 (02/10: 67), hồ sơ địa bàn khác/trống 0 · 6 hồ sơ lệch 02/10 còn trong kết quả: 0 · tổ hợp: Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới: tổng 1, địa bàn khác 0 ; Đang xử lý: tổng 13, địa bàn khác 0 ; Đã xử lý, chờ công khai: tổng 7, địa bàn khác 0 · evidence/L-38__lan2.png
- L-31 lần 3 · Passed: 7 option: Tất cả · Phân loại / chuyển xử lý · Đang xử lý · Chờ gửi đánh giá · Đang đánh giá · Đã xử lý, chờ công khai · Đã công khai kết quả · lặp: không · evidence/L-31__lan3.png
- L-38 lần 3 · Passed: Lọc Phường Thục Phán: tổng 26 (02/10: 67), hồ sơ địa bàn khác/trống 0 · 6 hồ sơ lệch 02/10 còn trong kết quả: 0 · tổ hợp: Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới: tổng 1, địa bàn khác 0 ; Đang xử lý: tổng 13, địa bàn khác 0 ; Đã xử lý, chờ công khai: tổng 7, địa bàn khác 0 · evidence/L-38__lan3.png

## Đối chứng (E-04)
- L-38 tổng giảm 67 → 26: đếm độc lập toàn bộ 655/655 hồ sơ công khai (API, không qua bộ lọc) có đúng 26 hồ sơ địa bàn «Phường Thục Phán» (02/10: 61/688) → dữ liệu UAT đã đổi; bộ lọc trả đúng bằng dữ liệu gốc.
- 6 hồ sơ lệch hôm 02/10 vẫn còn công khai, địa bàn vẫn trống (tổng 7 hồ sơ trống địa bàn), nhưng không còn lọt vào kết quả lọc Thục Phán → fix có thật, không phải do hồ sơ lệch biến mất.
- Bổ sung 18:41: con số 26 / 7 ở trên được đếm bằng một lượt phân trang không lọc — sau đó phát hiện phân trang API lặp + sót hồ sơ trùng ngày tiếp nhận. Đếm lại trên dữ liệu gốc đủ 655/655 mã khác nhau (`202610061836-regression-l31-l38/`): Thục Phán **26**, trống địa bàn **7** → kết luận trên giữ nguyên.
- L-31: 7 option không lặp, khớp lượt PUB01_121 hôm nay (`202610061747-nhom-c`).
