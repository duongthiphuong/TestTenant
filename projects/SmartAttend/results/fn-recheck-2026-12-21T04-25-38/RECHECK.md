# Recheck danh sách chức năng — SmartAttend

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `2a21980` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T04:25:39.374Z
- **Tài khoản:** adm***
- **Run ID:** `fn-recheck-2026-12-21T04-25-38`
- **Ghi chú:** recheck fn-list FAIL/BLOCKED

Nguồn recheck: `fn-list-2026-12-21T04-19-11`

```json
{
  "vt": {
    "urlThucTe": "https://i-attendance.ddns.net/sgddtlangson",
    "commit": "2a21980",
    "nhanh": "main",
    "banCay": true,
    "taiKhoan": "adm***",
    "thoiDiem": "2026-12-21T04:25:39.374Z",
    "runId": "fn-recheck-2026-12-21T04-25-38",
    "ghiChu": "recheck fn-list FAIL/BLOCKED"
  },
  "checks": {
    "B03C": {
      "found": true,
      "sample": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH Học sinh 0% Nghỉ phép, bỏ tiết Thẻ RFID Định danh chưa ánh xạ Giám sát nhập dữ liệu Sao lưu, khôi phục GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-recheck-2026-12-21T04-25-38\\evidence\\B03C-tim.png"
    },
    "B15": {
      "url": "https://i-attendance.ddns.net/sgddtlangson/ket-noi/nhat-ky",
      "h1": true,
      "sample": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ Các kết nối Nhật ký đồng bộ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 3/3 đang kết nối Đang nhận 3 admin@gmail.com Đi",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-recheck-2026-12-21T04-25-38\\evidence\\B15-nhat-ky.png"
    },
    "B04Q": {
      "url": "https://i-attendance.ddns.net/sgddtlangson/ket-noi/nhat-ky",
      "sample": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ Các kết nối Nhật ký đồng bộ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 3/3 đang kết nối Đang nhận 3 admin@gmail.com Đi",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-recheck-2026-12-21T04-25-38\\evidence\\B04-nguoi-dung.png"
    },
    "A03": {
      "iconCount": 5,
      "hasRemote": true,
      "sample": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ Khai báo, cấu hình thiết bị Khu vực điểm danh Đồng bộ giữa thiết bị Giám sát thiết bị GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 3/3 đang kết nối Đang nhận 3 admin@gmail.com Thiết bị Khai báo và cấu",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-recheck-2026-12-21T04-25-38\\evidence\\A03-detail.png"
    },
    "B06D": {
      "downloadName": "sao-luu-khuon-mat.zip_2026-12-21-112613.xlsx",
      "respInfo": {
        "status": 200,
        "url": "https://attendance-api.ddns.net/api/app/face-archive/export",
        "ctype": "application/json; charset=utf-8"
      },
      "sample": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH Học sinh 0% Nghỉ phép, bỏ tiết Thẻ RFID Định danh chưa ánh xạ Giám sát nhập dữ liệu Sao lưu, khôi phục GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI V",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-recheck-2026-12-21T04-25-38\\evidence\\B06D-sau-tai.png"
    },
    "SA001": {
      "saved": true,
      "sample": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớp Thời gian điểm danh Lịch học, ngày nghỉ HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-recheck-2026-12-21T04-25-38\\evidence\\SA001-sau-luu.png"
    },
    "NP": {
      "ok": false,
      "sample": "",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-recheck-2026-12-21T04-25-38\\evidence\\NP.png"
    },
    "GS": {
      "ok": true,
      "sample": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT Giám sát sĩ số Địa chỉ nhận cảnh báo BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 -",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-recheck-2026-12-21T04-25-38\\evidence\\GS.png"
    }
  },
  "cleanup": {
    "hsGone": true,
    "hsShot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-recheck-2026-12-21T04-25-38\\evidence\\B03C-sau-xoa.png",
    "holidayGone": false
  },
  "error": "page.evaluate: Execution context was destroyed, most likely because of a navigation\n    at text (C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\automation\\recheck-fn-list.mjs:62:15)\n    at C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\automation\\recheck-fn-list.mjs:233:13"
}
```