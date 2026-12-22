## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-22T02:52:25.541Z
- **Tài khoản:** adm***
- **Run ID:** `satck13-gialap-user-2026-12-22T02-49-20`
- **Ghi chú:** SATCK_13 tạo người dùng trên giả lập rồi gán PIN sang web · không đụng máy seed



# SATCK_13 — tạo người dùng trên giả lập rồi gán PIN sang web

- Cổng môi trường: {"httpWeb":200,"httpTerm":302,"dashboard":true,"hasTrang":true,"hasOther":true,"schoolSnippet":"Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớp Thời gian điểm danh Lịch học, ngày nghỉ HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học Tất cả các trường (6) 4/14 đang kết nối · 10 ngoại tuyến Đang nhận 33 admin@gmail.com Trường học Trường học trong phạm vi quản lý. Xuất Excel Nhập Excel Thêm mới Bộ lọc Tất cả trạng thái Cột (5/5) Tìm kiếm Xóa lọc MÃ "}
- **SATCK_13:** BLOCKED — locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.modal.show, [role=dialog].modal, [role=dialog]').filter({ hasText: 'Thêm người dùng trên máy' }).last().locator('button').filter({ hasText: /^Lưu$/ }).first()


## Cleanup
```json
{
  "hsOther": {
    "deleted": 1,
    "remain": 0
  },
  "tbTrang": {
    "deleted": 0,
    "remain": 0
  },
  "tbRemain": [],
  "pinRemain": [],
  "machines": {
    "deleted": 1,
    "remain": false
  }
}
```
