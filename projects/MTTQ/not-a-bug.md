# Không phải bug — MTTQ Cao Bằng

FAIL đã được QA kết luận không phải lỗi sản phẩm, kèm lý do (`K-03`).

Mục không ghi **lý do** là mục vô dụng cho lần sau.

---

## Lắng nghe dân nói · form guest / ẩn danh (`LN_215` · `LN_220` · từng gắn L-20)

**Chốt QA:** Phuong, 2026-09-16 — **không log bug** · luật nghiệp vụ = **D-RFT-92** (`decisions.md`).

### Luồng đúng (đã chốt)

1. Người dùng muốn gửi kiến nghị → **bắt buộc đăng ký / đăng nhập**.
2. Sau khi đăng nhập → vẫn được chọn **gửi ẩn danh**.
3. Ẩn danh **chỉ che phía công khai** (tra cứu / trang chủ công khai): Người gửi = «Ẩn danh».
4. **Admin / nội bộ vẫn thấy** đủ họ tên, SĐT, email, địa chỉ (+ nhãn Ẩn danh).

### Đối chứng UAT

`results/lang-nghe-rft/2026-09-16-an-danh/` — guest bị chặn gửi; login còn checkbox ẩn danh; admin thấy PII; tra cứu công khai che PII.

### Vì sao `LN_215`/`LN_220` không vào sổ bug

- Guest **không gửi được** (`guestSent=false`) → nghiệp vụ «bắt ĐK» đã đúng.
- Form/control còn hiện khi chưa login = lệch UI cosmetic so với “chỉ hiện sau ĐN”, **không mở đường gửi thật**.
- Ẩn danh sau login = **đúng D-RFT-92**, không Failed.
