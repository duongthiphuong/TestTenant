# Báo cáo wave 7 · Trang chủ (case P2/P3 còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin · commit 32ffb85 · Run ID 202610261702 · 2026-10-26T10:02:47.949Z → 2026-10-26T10:04:36.529Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, ho_tro, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui · security: KHÔNG chạy
- Cổng dụng cụ đo: ĐẠT — ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (2 mẫu)
- Tiến độ: 2 case · PASS 0 · FAIL 1 · RECORDED 0 · BLOCKED 0 · NOT_RUN 1
- Dọn: đọc lại còn 0 phiên có RUN_ID. (không tạo phiên)

## Giới hạn của phép đo này
- Không chạy HKG_TCH_27 (XSS). Không chấm số chuông. Không bấm «Bắt đầu phiên». Không đổi vai trò. Không xóa phiên của RUN_ID khác.

## FAIL
### HKG_TCH_14
- Trang chủ → /admin; tiêu đề «Trang chủ»; nổi bật «Trang chủ» || Phiên họp → /admin/meetings; tiêu đề «Trang chủ»; nổi bật «Phiên họp» || Loại phiên họp → /admin/meetings/types; tiêu đề «Trang chủ»; nổi bật «Loại phiên họp» || Phòng họp → /admin/meetings/rooms; tiêu đề «Trang chủ»; nổi bật «Phòng họp» || Khách mời → /admin/meetings/guests; tiêu đề «Trang chủ»; nổi bật «Khách mời» || Lịch họp cá nhân: KHÔNG có mục || Lịch họp đơn vị: KHÔNG có mục || Mẫu phiếu → /admin/votings; tiêu đề «Trang chủ»; nổi bật «Mẫu phiếu» || Phiếu lấy ý kiến → /admin/votings/surveys; tiêu đề «Trang chủ»; nổi bật «Phiếu lấy ý kiến» || Phiếu của tôi → /admin/votings/my; tiêu đề «Trang chủ»; nổi bật «Phiếu của tôi» || Thư viện tài liệu → /admin/document-library; tiêu đề «Trang chủ»; nổi bật «Thư viện tài liệu» || QL lịch đơn vị → /admin/organization-unit-calendar-managers; tiêu đề «Trang chủ»; nổi bật «QL lịch đơn vị»
- Bằng chứng: evidence/HKG_TCH_14/HKG_TCH_14__cuoi.png

## NOT_RUN
### HKG_TCH_27
- [XSS] tiêu đề phiên chứa payload: lane security chưa được gọi tên trong lượt này — không chạy

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Menu trái admin có nhóm con phải mở trước khi bấm mục lá. | đã có trong bộ TCH | chưa |