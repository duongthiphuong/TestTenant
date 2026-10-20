# Chạy lại #12 — Ủy quyền, D-40 N5.2

Môi trường: https://hopkhonggiay.ddns.net · bundle https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · 2026-10-19T04:52:44.322Z → 2026-10-19T04:54:16.755Z · alias admin_A, thanh_vien, ho_tro, nguoi_uy_quyen.

## HKG_UQ_41_CHUA_XAC_NHAN — BLOCKED

Mong đợi: A và C ủy quyền B khi B chưa xác nhận: cho phép C gửi, không cảnh báo bận.

Thực tế: Không có đối chứng B rảnh trước xác nhận

Bằng chứng: evidence\HKG_UQ_41_CHUA_XAC_NHAN\A-uy-quyen-B-truoc-chon.png · evidence\HKG_UQ_41_CHUA_XAC_NHAN\A-uy-quyen-B-sau-chon.png · evidence\HKG_UQ_41_CHUA_XAC_NHAN\A-uy-quyen-B-sau-luu.png
## HKG_UQ_41_DA_XAC_NHAN — BLOCKED

Mong đợi: B đã xác nhận thay A: C ủy quyền B phải có cảnh báo bận.

Thực tế: Không có đối chứng B rảnh trước xác nhận

Bằng chứng: evidence\HKG_UQ_41_DA_XAC_NHAN\A-uy-quyen-B-truoc-chon.png · evidence\HKG_UQ_41_DA_XAC_NHAN\A-uy-quyen-B-sau-chon.png · evidence\HKG_UQ_41_DA_XAC_NHAN\A-uy-quyen-B-sau-luu.png

Dọn dữ liệu: QA-AUTOTEST UQ41D40_CHUA_XAC_NHAN_C 202610191152: đọc lại 0; QA-AUTOTEST UQ41D40_CHUA_XAC_NHAN_A 202610191152: đọc lại 0; QA-AUTOTEST UQ41D40_DA_XAC_NHAN_C 202610191152: đọc lại 0; QA-AUTOTEST UQ41D40_DA_XAC_NHAN_A 202610191152: đọc lại 0

Giới hạn: kiểm hai phiên trùng thời gian ngày mai; không dùng phép đo cũ về tự hủy ủy quyền cùng phiên; không thay testcase/workbook. Không tạo ticket trước QA xác nhận.
Bài học: cần xác nhận B đã nhận thay A trước khi đánh giá cảnh báo bận.

## Phân loại sau đối chiếu bằng chứng

#12: BLOCKED (ENV: API tiền đề lỗi). Cả hai nhánh chưa tới bước C ủy quyền B. A chọn B từ UI và bấm Lưu; POST /api/meeting/{id}/delegate trả HTTP 500 với thông báo lỗi nội bộ, toast Lưu thông tin ủy quyền thất bại. API đọc lại không có ủy quyền. Nhãn E-05 cho lỗi chặn: Unknown; chưa loại trừ ảnh hưởng fixture dựng bằng API. Không gắn Application Bug cho hành vi cảnh báo bận chưa được đo; chưa tạo ADO.

## Quét cuối

202610191145: HTTP 200, còn 0
202610191149: HTTP 200, còn 0
202610191152: HTTP 200, còn 0

## Bài học dụng cụ

Bấm Lưu không chứng minh đã lưu; phải đối chiếu toast, response và trạng thái đã lưu. Lượt 04:45 đã INVALIDATED; lượt 04:49 BLOCKED TOOL. Không trích verdict từ hai lượt đó. D-40 cần hai phiên trùng giờ, B chưa được mời vào phiên của C, và phải chứng minh đã nhận thay A trước khi kiểm cảnh báo. Không sửa testcase hoặc verdict workbook khi chưa duyệt scope.
