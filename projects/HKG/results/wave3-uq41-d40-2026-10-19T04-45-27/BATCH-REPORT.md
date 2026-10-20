> INVALIDATED: lỗi dụng cụ coi click Lưu là lưu thành công. Cấm dùng verdict cũ; cleanup đã đọc lại 0.

# Chạy lại #12 — Ủy quyền, D-40 N5.2

Môi trường: https://hopkhonggiay.ddns.net · bundle https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · 2026-10-19T04:45:27.120Z → 2026-10-19T04:47:16.950Z · alias admin_A, thanh_vien, ho_tro, nguoi_uy_quyen.

## HKG_UQ_41_CHUA_XAC_NHAN — FAIL

Mong đợi: A và C ủy quyền B khi B chưa xác nhận: cho phép C gửi, không cảnh báo bận.

Thực tế: CHUA_XAC_NHAN · C chọn được B=true · bấm Lưu=true · cảnh báo bận=false · khối người tham dự=Thông tin người tham dự Người tham dự QA-AUTOTEST Hỗ trợ Trạng thái tham gia Chưa phản hồi Xác nhận tham gia Ủy quyền thay mặt Báo vắng 

Bằng chứng: evidence\HKG_UQ_41_CHUA_XAC_NHAN\A-uy-quyen-B-truoc-chon.png · evidence\HKG_UQ_41_CHUA_XAC_NHAN\A-uy-quyen-B-sau-chon.png · evidence\HKG_UQ_41_CHUA_XAC_NHAN\A-uy-quyen-B-sau-luu.png · evidence\HKG_UQ_41_CHUA_XAC_NHAN\C-uy-quyen-B-truoc-chon.png · evidence\HKG_UQ_41_CHUA_XAC_NHAN\C-uy-quyen-B-sau-chon.png · evidence\HKG_UQ_41_CHUA_XAC_NHAN\C-uy-quyen-B-sau-luu.png
## HKG_UQ_41_DA_XAC_NHAN — BLOCKED

Mong đợi: B đã xác nhận thay A: C ủy quyền B phải có cảnh báo bận.

Thực tế: Không mở được ủy quyền của A từ lịch

Bằng chứng: evidence\HKG_UQ_41_DA_XAC_NHAN\A-uy-quyen-B-truoc-chon.png · evidence\HKG_UQ_41_DA_XAC_NHAN\A-uy-quyen-B-sau-chon.png · evidence\HKG_UQ_41_DA_XAC_NHAN\A-uy-quyen-B-sau-luu.png

Dọn dữ liệu: QA-AUTOTEST UQ41D40_CHUA_XAC_NHAN_C 202610191145: đọc lại 0; QA-AUTOTEST UQ41D40_CHUA_XAC_NHAN_A 202610191145: đọc lại 0; QA-AUTOTEST UQ41D40_DA_XAC_NHAN_C 202610191145: đọc lại 0; QA-AUTOTEST UQ41D40_DA_XAC_NHAN_A 202610191145: đọc lại 0

Giới hạn: kiểm hai phiên trùng thời gian ngày mai; không dùng phép đo cũ về tự hủy ủy quyền cùng phiên; không thay testcase/workbook. Không tạo ticket trước QA xác nhận.
Bài học: cần xác nhận B đã nhận thay A trước khi đánh giá cảnh báo bận.