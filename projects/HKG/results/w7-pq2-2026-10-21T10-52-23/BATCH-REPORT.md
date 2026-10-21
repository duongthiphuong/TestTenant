# Báo cáo wave 7 · Phân quyền tổng (lượt bổ sung)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · Run ID 202610211752 · 2026-10-21T10:52:23.438Z → 2026-10-21T10:53:36.961Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, ho_tro, thanh_vien, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui(+api đọc) · security: KHÔNG chạy (chưa gọi tên lane trong lượt)
- Tiến độ: 1 case · PASS 0 · FAIL 1 · RECORDED 0 · BLOCKED 0 · NOT_RUN 0
- Dọn: (không tạo phiên)

## FAIL
### HKG_PQ_17
- Phiên họp → /admin/meetings; tiêu đề «Danh sách phiên họp»; Lịch họp cá nhân → /admin/meetings/scheduler; tiêu đề «Quản lý lịch cá nhân»; Phiếu lấy ý kiến → /admin/votings/surveys; tiêu đề «Danh sách phiếu lấy ý kiến»; Phiếu của tôi → /admin/votings/my; tiêu đề «Phiếu của tôi»; Thư viện tài liệu → /admin/document-library; tiêu đề «Thư viện tài liệu»; mục không có trong menu: /admin/votings → /admin/votings; dòng=10, Thêm=1, HTTP dữ liệu: [200]; chữ « QA-AUTOTEST Chủ trì<email> 99+ Danh sách mẫu phiếu Thêm mới Người tạo Xóa bộ lọ»; /admin/meetings/types → /auth/unauthorized (unauthorized); dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ «iMeeting ! Không đủ quyền truy cập Tài khoản của bạn đã đăng nhập nhưng chưa đượ»
- Bằng chứng: evidence/HKG_PQ_17/HKG_PQ_17__votings.png · evidence/HKG_PQ_17/HKG_PQ_17__types.png
