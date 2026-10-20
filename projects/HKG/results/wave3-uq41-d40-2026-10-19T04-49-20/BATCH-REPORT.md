# Chạy lại #12 — Ủy quyền, D-40 N5.2

Môi trường: https://hopkhonggiay.ddns.net · bundle https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · 2026-10-19T04:49:20.582Z → 2026-10-19T04:50:50.476Z · alias admin_A, thanh_vien, ho_tro, nguoi_uy_quyen.

## HKG_UQ_41_CHUA_XAC_NHAN — BLOCKED

Mong đợi: A và C ủy quyền B khi B chưa xác nhận: cho phép C gửi, không cảnh báo bận.

Thực tế: listener is not defined

Bằng chứng: 
## HKG_UQ_41_DA_XAC_NHAN — BLOCKED

Mong đợi: B đã xác nhận thay A: C ủy quyền B phải có cảnh báo bận.

Thực tế: listener is not defined

Bằng chứng: 

Dọn dữ liệu: QA-AUTOTEST UQ41D40_CHUA_XAC_NHAN_C 202610191149: đọc lại 0; QA-AUTOTEST UQ41D40_CHUA_XAC_NHAN_A 202610191149: đọc lại 0; QA-AUTOTEST UQ41D40_DA_XAC_NHAN_C 202610191149: đọc lại 0; QA-AUTOTEST UQ41D40_DA_XAC_NHAN_A 202610191149: đọc lại 0

Giới hạn: kiểm hai phiên trùng thời gian ngày mai; không dùng phép đo cũ về tự hủy ủy quyền cùng phiên; không thay testcase/workbook. Không tạo ticket trước QA xác nhận.
Bài học: cần xác nhận B đã nhận thay A trước khi đánh giá cảnh báo bận.