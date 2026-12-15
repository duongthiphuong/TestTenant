# Recheck RFT assign Phuong — CongDuc 2026-12-15

- **Env:** UAT `https://congduclangson.ddns.net/denkycung` · Host `https://congduclangson.ddns.net/admin`
- **Alias:** `host_admin`
- **Scope:** Ready For Test · **chỉ assign Phuong** (loại #9237 Tuan Huy/dev)
- **Đã verify lượt trước:** #9133 · #9147 → VERIFIED
- **Chứng nhân:** Admin Dashboard PASS · QL công đức PASS

## Tổng hợp 7 ticket còn lại

| ADO | Case gốc | Kết luận | PASS/FAIL/BLOCKED |
|---|---|---|---|
| **#9211** | MANUAL-L-85 | **VERIFIED** | 3/3 PASS — nút «Lọc» đủ chữ, không bị ô ngày đè |
| **#9226** | MANUAL-L-97 | **VERIFIED** | 3/3 PASS — logo admin = public = login (`den-ky-cung-logo.png`) |
| **#9196** | MANUAL-L-83 | **VERIFIED** | 3/3 PASS (sau seed CTV Ẩn danh) — ngôi sao **disabled** trên dòng Ẩn danh |
| **#9198** | HT_02 | **REOPEN** | 3/3 FAIL — vẫn 2× «Cài đặt tài khoản», không có «Đổi mật khẩu» |
| **#9209** | MANUAL-L-84 | **REOPEN** | 3/3 FAIL — vẫn còn `confirm()` native (Chi 14, Thu 20, Kho 2, …) |
| **#9214** | MANUAL-L-86 | **REOPEN** | 3/3 FAIL — Thu/Chi **0** checkbox hàng loạt; CongDuc đã có checkbox (fix dở) |
| **#9238** | MANUAL-L-107 | **BLOCKED** | 3/3 — chưa tới trạng thái sau CK thành công (cần mock Pay / QR) |

Bằng chứng: `evidence/` · JSON: `report.json` · L83 rerun: `l83-rerun.json`

## Chi tiết ngắn

### VERIFIED
- **#9211:** `evidence/L85-PaymentEvents-run*.png`
- **#9226:** `evidence/L97-admin/public/login-run*.png` (Phuong từng reopen «vẫn bị + login» — nay khớp)
- **#9196:** seed `CD-20261215-313FDDC1D0B7C421` · `evidence/L83-rerun*.png`

### REOPEN — khác gì lần log
- **#9198:** Giống triệu chứng gốc — dropdown Host vẫn trùng nhãn (chưa đổi «Đổi mật khẩu»).
- **#9209:** Giống gốc — DOM vẫn `confirm(` trên 6 màn mục tiêu.
- **#9214:** Triệu chứng **đổi một phần**: Quản lý công đức đã có checkbox; **Thu/Chi vẫn thiếu** (đúng phạm vi mong muốn chính của ticket).

### BLOCKED
- **#9238:** Tạo CK + mở màn khách được, nhưng không hoàn tất thanh toán giả lập trong lượt này → không đo được «sau CK thành công». Cần chạy lại với mock VietinBank Pay.

## Cleanup
Phiếu seed/verify: `CD-20261215-313FDDC1D0B7C421` (+ các phiếu QA-AUTOTEST lượt trước) — cần dọn tay trên QL công đức / thu nếu còn.

---

## ĐỀ XUẤT SCOPE REGRESSION (chỉ bug VERIFIED) — chờ QA chọn

### #9211
Vòng 1: các màn filter khoảng ngày khác (QL công đức, Thu, Chi) — xác nhận không regression đè nút  
Vòng 2: bấm Lọc thật với khoảng ngày hợp lệ / đảo ngày

### #9226
Vòng 1: logo trên `/Login`, Dashboard tenant, trang chủ public  
Vòng 2: Host `/admin` branding (nếu trong scope)

### #9196
Vòng 1: bản ghi không ẩn danh — ngôi sao vẫn bật/tắt được  
Vòng 2: Bảng vàng không xuất hiện bản Ẩn danh sau khi cố tích

### #9133 / #9147 (đã VERIFIED trước)
Xem đề xuất trong `results/verify-rft-20261215/RECHECK.md`

QA chọn: `vòng 1` / `vòng 1+2` / `bỏ qua` / `chỉ #id…`
**Không tự chạy regression khi chưa chọn.**
