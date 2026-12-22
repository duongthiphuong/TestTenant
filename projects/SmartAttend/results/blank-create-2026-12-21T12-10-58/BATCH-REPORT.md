## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T12:26:39.257Z
- **Tài khoản:** adm***
- **Run ID:** `blank-create-2026-12-21T12-10-58`
- **Ghi chú:** TERM=https://qc-gialap.ddns.net/Terminals; school=00000000; other=24326016; tạo fixture SATCK_13/52 + thử S05



# Tạo fixture rồi chạy SATCK_13 · SATCK_52 · S05

- Cổng môi trường: {"httpWeb":200,"httpTerm":302,"dashboard":true,"hasTrang":true,"hasOther":true,"schoolSnippet":"Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớp Thời gian điểm danh Lịch học, ngày nghỉ HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học Tất cả các trường (6) 4/14 đang kết nối · 10 ngoại tuyến Đang nhận 33 admin@gmail.com Trường học Trường học trong phạm vi quản lý. Xuất Excel Nhập Excel Thêm mới Bộ lọc Tất cả trạng thái Cột (5/5) Tìm kiếm Xóa lọc MÃ "}
- **SATCK_13:** NOT TEST — HS trường khác CKO55076588 đã tạo. PIN 75510961171 lên chưa ánh xạ. Dropdown gán không hiện HS trường khác khi đang chọn 00000000. options=(trống). empty=HS33506982 — Học sinh nghỉ học | HS31195213 — Lý Huyền Trang | HS32576365 — nd 2001 | HS89422569 — Nguyễn Văn A
- **SATCK_52:** NOT TEST — Tạo TB phụ Trường 1 CK5255076588, không đụng TB seed. Map HS CKH55076588 PIN 75523889424 trên TB Trang. Chấm Vào 09:05 trên TB Trường 1: giả lập «Đã ghi lượt». Lịch sử Trang chỉ còn hàng map 03:00 Ngoài ca, không có 09:05. Lịch sử Trường 1 không có HS Trang. Chưa tái hiện đủ «thiếu TB hợp lệ» vì TB seed Trang vẫn kết nối.
- **S05:** NOT TEST — Tạo được NV NV55076588. Map PIN 75569749387. Chấm Vào 07:20 ngày 21/01/2027. Chụp lại tab Giáo viên/nhân viên: 1 hàng Hành chính sáng · Sáng · Muộn · Vào · 07:20:00. Expected đề xuất — không chấm Pass/Fail.

## Cleanup
```json
{
  "hsTrang": {
    "deleted": 1,
    "remain": 0
  },
  "hsOther": {
    "deleted": 1,
    "remain": 0
  },
  "nv": {
    "deleted": 1,
    "remain": 0
  },
  "tbTrang": {
    "deleted": 0,
    "remain": 0
  },
  "tbOther": {
    "deleted": 0,
    "remain": 0
  },
  "tbRemain": [],
  "unmap": {
    "deleted": 0,
    "remain": 0
  },
  "machines": {
    "deleted": 4,
    "remain": false
  }
}
```
