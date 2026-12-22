## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T11:31:26.337Z
- **Tài khoản:** adm***
- **Run ID:** `blank-create-2026-12-21T11-17-22`
- **Ghi chú:** TERM=https://qc-gialap.ddns.net/Terminals; school=00000000; other=24326016; tạo fixture SATCK_13/52 + thử S05



# Tạo fixture rồi chạy SATCK_13 · SATCK_52 · S05

- Cổng môi trường: {"httpWeb":200,"httpTerm":302,"dashboard":true,"hasTrang":true,"hasOther":true,"schoolSnippet":"Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớp Thời gian điểm danh Lịch học, ngày nghỉ HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học Tất cả các trường (6) 4/14 đang kết nối · 10 ngoại tuyến Đang nhận 33 admin@gmail.com Trường học Trường học trong phạm vi quản lý. Xuất Excel Nhập Excel Thêm mới Bộ lọc Tất cả trạng thái Cột (5/5) Tìm kiếm Xóa lọc MÃ "}
- **SATCK_13:** NOT TEST — HS trường khác CKO51856328 đã tạo. PIN 75188964554 lên chưa ánh xạ. Dropdown gán không hiện HS trường khác khi đang chọn 00000000. options=(trống). empty=HS33506982 — Học sinh nghỉ học | HS31195213 — Lý Huyền Trang | HS32576365 — nd 2001 | HS89422569 — Nguyễn Văn A
- **SATCK_52:** BLOCKED — TB phụ trường 24326016 serial=CK5251856328 kết nối=true. PIN 75198478934 chưa gán được sang HS Trang CKH51856328. map={"optionVisible":false,"opts":[],"empty":["2612500081 — bán trú 1","2611364621 — Bích 15102026","2612492601 — điểm danh bán trú 2","2612492641 — điểm danh thường 2","HS16167408 — Nguyễn Văn A","HS75443677 — Nguyễn Văn B","CKO51856328 — QA-AUTOTEST-CK-HS-OTHER-51856328","2611364581 — test2 test2"],"still":true,"other":{"optionVisible":false,"opts":[]}}. Chưa chấm vì chưa đo được chấm của HS đã map trên TB trường khác.
- **S05:** NOT TEST — Tạo được NV NV51856328. Chấm Vào 07:20:00 ngày 21/01/2027. Map NV: option=true stillUnmapped=false opts=NV51856328 — QA-AUTOTEST-CK-NV-S05-51856328 (GV/NV). Lịch sử GV=(trống). Expected đề xuất — không chấm Pass/Fail.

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
    "deleted": 3,
    "remain": false
  }
}
```
