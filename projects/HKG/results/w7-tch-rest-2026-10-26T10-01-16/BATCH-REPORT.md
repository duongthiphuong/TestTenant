# Báo cáo wave 7 · Trang chủ (case P2/P3 còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin · commit 32ffb85 · Run ID 202610261701 · 2026-10-26T10:01:16.353Z → 2026-10-26T10:01:39.309Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, ho_tro, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui · security: KHÔNG chạy
- Cổng dụng cụ đo: ĐẠT — ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (2 mẫu)
- Tiến độ: 2 case · PASS 0 · FAIL 1 · RECORDED 0 · BLOCKED 0 · NOT_RUN 1
- Dọn: đọc lại còn 0 phiên có RUN_ID. (không tạo phiên)

## Giới hạn của phép đo này
- Không chạy HKG_TCH_27 (XSS). Không chấm số chuông. Không bấm «Bắt đầu phiên». Không đổi vai trò. Không xóa phiên của RUN_ID khác.

## FAIL
### HKG_TCH_12
- quan_ly menu: Trang chủ · Quản lý phiên họp · Phiên họp · Loại phiên họp · Phòng họp · Lịch họp của tôi · Quản lý phiếu · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện tài liệu · Biểu mẫu · Tải ứng dụng; «Lịch họp đơn vị»=false; «QL lịch đơn vị»=false
- Bằng chứng: evidence/HKG_TCH_12/HKG_TCH_12__menu.png

## NOT_RUN
### HKG_TCH_27
- [XSS] tiêu đề phiên chứa payload: lane security chưa được gọi tên trong lượt này — không chạy

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Không thấy control mới ngoài các mục menu và chuông đã có trong HKG_TCH_* | — | chưa |