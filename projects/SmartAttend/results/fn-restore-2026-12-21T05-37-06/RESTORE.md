# Restore + lọc + đồng bộ

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T05:37:07.344Z
- **Tài khoản:** adm***
- **Run ID:** `fn-restore-2026-12-21T05-37-06`
- **Ghi chú:** tạo mặt FN2 + restore + lọc lớp



```json
{
  "error": "locator.click: Timeout 30000ms exceeded.\nCall log:\n  - waiting for locator('.ant-select-dropdown:visible .ant-select-item-option').first()\n\n    at C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\automation\\restore-filters-fn2.mjs:253:86",
  "steps": {
    "B21a": {
      "text": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO Lịch sử điểm danh Điểm danh theo buổi Hoạt động thiết bị Báo cáo đã lưu Lập lịch báo cáo KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 3/3 đang kết nối Đang nhận 12 ***@*** BÁO CÁO Lịch sử điểm danh Nhật ký nhận diện tại thiết bị của trường. Đang nhận điểm danh Xuất báo cáo Tổng học sinh 16 Có khuôn mặt 0 Đã điểm danh 44 Bộ lọc Kết quả Ca Mã học sinh Họ tên Ca Buổi Kết quả Sự kiện Phương thức Hướng Thời gian Lớp Trường Thiết bị Năm sinh + 13 ... Tìm kiếm Xóa lọc MÃ HỌC SINH HỌ TÊN CA BUỔI KẾT QUẢ SỰ KIỆN PHƯƠNG THỨC HƯỚNG THỜI GIAN LỚP TRƯỜNG THIẾT BỊ NĂM SINH Mã học sinh Họ tên Ca Buổi Kết quả Sự kiện Phương thức Hướng Thời gian Lớp Trường Thiết bị Năm sinh CK31234692 QA-AUTOTEST-CK-HS-SATCK",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-restore-2026-12-21T05-37-06\\evidence\\B21-truoc.png"
    },
    "B21": {
      "opts": [],
      "text": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO Lịch sử điểm danh Điểm danh theo buổi Hoạt động thiết bị Báo cáo đã lưu Lập lịch báo cáo KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 3/3 đang kết nối Đang nhận 12 ***@*** BÁO CÁO Lịch sử điểm danh Nhật ký nhận diện tại thiết bị của trường. Đang nhận điểm danh Xuất báo cáo Tổng học sinh 16 Có khuôn mặt 0 Đã điểm danh 44 Bộ lọc Kết quả Ca Mã học sinh Họ tên Ca Buổi Kết quả Sự kiện Phương thức Hướng Thời gian Lớp Trường Thiết bị Năm sinh + 13 ... Tìm kiếm Xóa lọc MÃ HỌC SINH HỌ TÊN CA BUỔI KẾT QUẢ SỰ KIỆN PHƯƠNG THỨC HƯỚNG THỜI GIAN LỚP TRƯỜNG THIẾT BỊ NĂM SINH Mã học sinh Họ tên Ca Buổi Kết quả Sự kiện Phương thức Hướng Thời gian Lớp Trường Thiết bị Năm sinh CK31234692 QA-AUTOTEST-CK-HS-SATCK",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-restore-2026-12-21T05-37-06\\evidence\\B21-sau.png"
    },
    "B07pre": {
      "text": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH Học sinh 0% Nghỉ phép, bỏ tiết Thẻ RFID Định danh chưa ánh xạ Giám sát nhập dữ liệu Sao lưu, khôi phục GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 3/3 đang kết nối Đang nhận 12 ***@*** HỌC SINH Giám sát nhập dữ liệu Tiến độ khai báo học sinh, khuôn mặt, thẻ và đồng bộ xuống máy. Học sinh 17 Có khuôn mặt 0 0% Chờ đưa xuống thiết bị 0 Đưa xuống lỗi 0 Trường Lớp Học sinh Khuôn mặt Thẻ Vân tay Chờ đưa xuống máy Đưa xuống lỗi Định danh chưa ánh xạ Lần nhập gần nhất + 9 ... TRƯỜNG LỚP HỌC SINH KHUÔN MẶT THẺ VÂN TAY CHỜ ĐƯA XUỐNG MÁY ĐƯA XUỐNG LỖI ĐỊNH DANH CHƯA ÁNH XẠ LẦN NHẬP GẦN NHẤT Trường Lớp Học sinh Khuôn mặt Thẻ Vân tay Chờ đưa xuống máy Đưa xuống lỗi Định danh chưa ánh xạ Lần nhập gần nhấ",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-restore-2026-12-21T05-37-06\\evidence\\B07-truoc.png"
    },
    "SYNC0": {
      "headerSchool": "Phạm vi trường học\n00000000 - Trường học của Trang\n3/3 đang kết nối\nĐang nhận\n12\n***@***",
      "srcVisible": true,
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-restore-2026-12-21T05-37-06\\evidence\\SYNC0-opts.png",
      "srcOpts": [
        "Trường học của Trang - ZKTeco - 123 · Trường học của Trang",
        "Trường học của Trang - ZKTeco - 6283620584 · Trường học của Trang",
        "Trường học của Trang - ZKTeco - CK7830393055 · Trường học của Trang"
      ]
    },
    "SYNC1": {
      "enabled": false,
      "note": "Không bấm Chuyển dữ liệu — chờ QA",
      "text": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ Khai báo, cấu hình thiết bị Khu vực điểm danh Đồng bộ giữa thiết bị Giám sát thiết bị GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 3/3 đang kết nối Đang nhận 12 ***@*** THIẾT BỊ Đồng bộ giữa thiết bị Chuyển khuôn mặt, thẻ, vân tay sang máy khác cùng trường. 1. Thiết bị nguồn Trường học của Trang - ZKTeco - 123 · Trường học của Trang Trường học của Trang - ZKTeco - 123 · Trường học của Trang Học sinh trên máy 0 Có khuôn mặt 0 Có thẻ 0 Có vân tay 0 2. Thiết bị nhận Trường học của Trang - ZKTeco - 6283620584 Đang kết nối Trường học của Trang - ZKTeco - CK7830393055 Đang kết nối Chuyển dữ liệu",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-restore-2026-12-21T05-37-06\\evidence\\SYNC1.png"
    }
  },
  "cleanup": {
    "hsRemain": 0,
    "hsShot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-restore-2026-12-21T05-37-06\\evidence\\SWEEP-hs.png",
    "hsText": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH Học sinh 0% Nghỉ phép, bỏ tiết Thẻ RFID Định danh chưa ánh xạ Giám sát nhập dữ liệu Sao lưu, khôi phục GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 3/3 đang kết nối Đang nhận 12 ***@*** HỌC SINH Học sinh Khai báo khuôn mặt. Ảnh chỉ hiện khi có quyền xem. Thêm mới Xuất Excel Nhập Excel Nhận diện thử Tổng 17 Có khuôn mặt 0 Chưa có 17 Bộ lọc Tất cả lớp Tất cả khuôn mặt Tất cả trạng thái Mã học sinh Họ tên PIN trên máy Họ tên trên máy Thẻ trên máy Năm sinh Lớp Khuôn mặt Trạng thái Máy đồng bộ Mã CSDLN Cập nhật + 12 ... Tìm kiếm Xóa lọc MÃ HỌC SINH HỌ TÊN PIN TRÊN MÁY HỌ TÊN TRÊN MÁY THẺ TRÊN MÁY NĂM SINH LỚP KHUÔN MẶT TRẠNG THÁI MÁY ĐỒNG BỘ MÃ CSDLN CẬP NHẬT Mã học sinh Họ tên PIN trên máy Họ tê"
  }
}
```
