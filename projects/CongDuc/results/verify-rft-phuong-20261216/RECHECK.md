# Recheck RFT assign Phuong — CongDuc 2026-12-16

- **Env:** UAT `https://congduclangson.ddns.net/denkycung`
- **Alias:** `host_admin`
- **Scope:** 14 Ready For Test assign **Phuong** (loại #9237 Tuan Huy)
- **Chứng nhân:** Admin Dashboard **PASS** · QL công đức **PASS**
- **Script:** `verify-phuong-rft-14.mjs` · bằng chứng `evidence/` · `report.json`

## Tổng hợp

| ADO | Case | Verdict | 3 lần |
|---|---|---|---|
| **#9193** | MANUAL-9193 | **VERIFIED** | 3/3 PASS — ảnh Tin tức không broken |
| **#9195** | MANUAL-9195 | **BLOCKED** | 3/3 — không mở được form nút Đăng/Xóa/Lưu phản hồi |
| **#9196** | MANUAL-L-83 | **BLOCKED** | 3/3 — không có dòng «Ẩn danh» trên danh sách (cần seed) |
| **#9216** | MANUAL-9216 | **REOPEN** | 3/3 FAIL — vẫn còn filter **Kỳ/Quý** trên luồng Bia / Xem tất cả |
| **#9217** | MANUAL-9217 | **VERIFIED** | 3/3 PASS — cột «Số tiền thu / chi» (đã gộp) |
| **#9218** | MANUAL-9218 | **VERIFIED** | 3/3 PASS — mặc định Quý IV / 2026 |
| **#9220** | MANUAL-9220 | **VERIFIED** | 3/3 PASS — có phân trang / số dòng |
| **#9222** | MANUAL-9222 | **BLOCKED** | 3/3 — không có bình luận chờ / nút Duyệt |
| **#9223** | MANUAL-9223 | **VERIFIED** | 3/3 PASS — validation tiếng Việt, không còn EN |
| **#9224** | MANUAL-9224 | **VERIFIED** | 3/3 PASS — có nút «Lọc» |
| **#9227** | MANUAL-9227 | **VERIFIED** | 3/3 PASS — Có «Chỉ đường» + map; không còn cặp Danh bạ/Bản đồ sai |
| **#9238** | MANUAL-L-107 | **BLOCKED** | 3/3 — chưa tới sau CK thành công (cần mock Pay) |
| **#9246** | MANUAL-L-110 | **BLOCKED** | 3/3 — không bắt được khối hướng dẫn trên form lập BB |
| **#9250** | MANUAL-L-112 | **VERIFIED** | 3/3 PASS — validation fail không còn banner «đã gửi» |

**Đếm:** VERIFIED **8** · REOPEN **1** · BLOCKED **5**

## Chi tiết ngắn

### VERIFIED (chờ regression rồi mới đóng ADO / xoá BUG-LIST)
- #9193 · #9217 · #9218 · #9220 · #9223 · #9224 · #9227 · #9250

### REOPEN
- **#9216:** Kỳ vọng bỏ filter tháng/kỳ/năm trên Bia; thực tế sau «Xem tất cả» vẫn còn select **Kỳ: Quý…**

### BLOCKED (chưa kết luận fix)
- **#9195:** Cần dữ liệu/bước mở đúng popup trả lời bình luận
- **#9196:** Cần seed bản ghi Ẩn danh rồi đo lại ngôi sao (lượt 15/12 từng VERIFIED khi có seed)
- **#9222:** Cần bình luận ở trạng thái chờ duyệt
- **#9238:** Cần mock VietinBank Pay / hoàn tất CK
- **#9246:** Cần mở đúng form «Lập biên bản đối soát» (probe cũ từng thấy text hướng dẫn)

---

## ĐỀ XUẤT SCOPE REGRESSION — chỉ ticket VERIFIED · chờ QA chọn (`H-03`)

### Vòng 1 (gần)
| ADO | Case đề xuất | Lý do |
|---|---|---|
| #9193 | Mở chi tiết 1 tin có ảnh | Ảnh list OK ≠ ảnh detail OK |
| #9217+#9218 | Đổi Quý khác rồi F5 | Mặc định + cột gộp không regress |
| #9220+#9224 | Đổi page size + bấm Lọc chuyên mục | Pager/Lọc cùng màn Tin tức |
| #9223 | Tạo tin đủ trường hợp lệ | Validation EN hết ≠ happy path tạo được |
| #9227 | Trang chủ khối Bản đồ di tích | Ngoài `/ban-do` |
| #9250 | Gửi bình luận thành công 1 lần (captcha đúng) | Chỉ đo được nhánh fail |

### Vòng 2
- Tin tức: tạo/sửa/ẩn bài · Bình luận duyệt (khi có data)  
- Công khai: Bia lưu danh popup tra cứu (liên quan #9216 khi fix)

QA chọn: **`tất cả`** (2026-12-16).

### Regression (đã chạy)
Xem `../regression-rft-phuong-20261216/REGRESSION.md` — **sản phẩm sạch** (2 FAIL dụng cụ đã đối chứng lại PASS).  
Đã đóng ADO Done: #9193 #9217 #9218 #9220 #9223 #9224 #9227 #9250.
