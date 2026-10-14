# Báo cáo wave 7 · Phân quyền tổng (lượt bổ sung)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · Run ID 202610141504 · 2026-10-14T08:04:21.369Z → 2026-10-14T08:10:43.771Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, ho_tro, thanh_vien, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui(+api đọc) · security: KHÔNG chạy (chưa gọi tên lane trong lượt)
- Tiến độ: 49 case · PASS 7 · FAIL 1 · RECORDED 1 · BLOCKED 5 · NOT_RUN 35
- Cổng dụng cụ đo: ĐẠT — `shared/measurement-integrity/selftest.js` 29/29, chạy trước batch
- Vệ sinh dữ liệu: SẠCH (summary các case đã đo khác nhau; HKG_PQ_19/20/21 trùng chữ vì cùng lý do BLOCKED ghi sẵn, không phải đọc lại DOM)
- Dọn trong lượt: QA-AUTOTEST PQ_18 <RUN_ID>: sạch; QA-AUTOTEST PQ_60 <RUN_ID>: sạch; QA-AUTOTEST PQ_67 <RUN_ID>: sạch
- Đọc lại sau lượt (OData `startswith` đúng 3 tiêu đề PQ_18 / PQ_60 / PQ_67): 0 / 0 / 0. Cùng chuỗi RUN_ID còn phiên `QA-AUTOTEST LH_*` của agent khác (cùng phút sinh mã) — không xóa

## FAIL
### HKG_PQ_17
- Phiên họp → /admin/meetings; tiêu đề «Danh sách phiên họp»; Lịch họp cá nhân → /admin/meetings/scheduler; tiêu đề «Quản lý lịch cá nhân»; Phiếu lấy ý kiến → /admin/votings/surveys; tiêu đề «Danh sách phiếu lấy ý kiến»; Phiếu của tôi → /admin/votings/my; tiêu đề «Phiếu của tôi»; Thư viện tài liệu → /admin/document-library; tiêu đề «Thư viện tài liệu»; mục không có trong menu: /admin/votings → /admin/votings; dòng=6, Thêm=1, HTTP dữ liệu: [200]; chữ « QA-AUTOTEST Chủ trì <email> 99+ Danh sách mẫu phiếu Thêm mới Người tạo Xóa bộ l»; /admin/meetings/types → /auth/unauthorized (unauthorized); dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ «Meeting · FE ! Không đủ quyền truy cập Tài khoản của bạn đã đăng nhập nhưng chưa»
- Bằng chứng: evidence/HKG_PQ_17/HKG_PQ_17__votings.png · evidence/HKG_PQ_17/HKG_PQ_17__types.png

## BLOCKED
### HKG_PQ_19 · ENV
- Cần phiên «Đang diễn ra» (ho_tro / thu_ky / thanh_vien vào phòng) — bắt đầu phiên để lại rác không xóa được (Q-HKG-106: chỉ phiên Công bố xóa được); chờ QA đồng ý để lại phiên QA-AUTOTEST sau khi chạy. Theo TC L-02: phiên còn «Công bố» → Blocked.

### HKG_PQ_20 · ENV
- Cần phiên «Đang diễn ra» (ho_tro / thu_ky / thanh_vien vào phòng) — bắt đầu phiên để lại rác không xóa được (Q-HKG-106: chỉ phiên Công bố xóa được); chờ QA đồng ý để lại phiên QA-AUTOTEST sau khi chạy. Theo TC L-02: phiên còn «Công bố» → Blocked.

### HKG_PQ_21 · ENV
- Cần phiên «Đang diễn ra» (ho_tro / thu_ky / thanh_vien vào phòng) — bắt đầu phiên để lại rác không xóa được (Q-HKG-106: chỉ phiên Công bố xóa được); chờ QA đồng ý để lại phiên QA-AUTOTEST sau khi chạy. Theo TC L-02: phiên còn «Công bố» → Blocked.

### HKG_PQ_22 · ACCOUNT
- Chưa có tài khoản gán quyền Người quản trị cuộc họp (UpdateSuper) — không bịa tài khoản (K-01).

### HKG_PQ_61 · TOOL
- Chưa dựng được tiên quyết «thanh_vien vừa Người tham gia vừa Người chuẩn bị tài liệu vừa Người duyệt chủ đề CĐ1»: đường chọn người chuẩn bị/duyệt là UI tab Nội dung, chưa có endpoint đã xác nhận để seed bằng API — chưa tự động hóa UI lượt này.

## RECORDED
### HKG_PQ_18
- ho_tro ở MÀN CHỜ phiên Công bố: nút [Xác nhận tham gia | Ủy quyền thay mặt | Báo vắng]; vế «trong phòng» (điểm danh cá nhân) KHÔNG chạy: cần phiên Đang diễn ra — để lại phiên không xóa được (Q-HKG-106), chờ QA đồng ý; ma trận ba sheet chép nguyên văn
- Bằng chứng: evidence/HKG_PQ_18/HKG_PQ_18__man-cho.png

## NOT_RUN
### HKG_PQ_64
- chưa viết kịch bản: cần luồng ủy quyền thanh_vien → nguoi_uy_quyen + người nhận Đồng ý qua UI nhiều bước (w3-kit k.delegateTo) — chưa gắn vào runner lượt này

### HKG_PQ_14
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_15
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_28
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_29
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_30
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_31
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_32
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_33
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_36
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_37
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_38
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_39
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_40
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_41
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_42
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_43
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_44
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_45
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_46
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_47
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_48
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_49
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_50
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_51
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_52
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_53
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_54
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_55
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_62
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_63
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_65
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_66
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_PQ_58
- đổi vai trò / vô hiệu hóa tài khoản ĐANG dùng chung trên stag có thể khóa tài khoản test của người khác (alias dùng chung) — không chạy khi chưa có tài khoản riêng và chưa được QA đồng ý

### HKG_PQ_59
- đổi vai trò / vô hiệu hóa tài khoản ĐANG dùng chung trên stag có thể khóa tài khoản test của người khác (alias dùng chung) — không chạy khi chưa có tài khoản riêng và chưa được QA đồng ý

## PASS
### HKG_PQ_08
- nguoi_duyet_tl: /admin/votings → /auth/unauthorized (unauthorized); dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ «Meeting · FE ! Không đủ quyền truy cập Tài khoản của bạn đã đăng nhập nhưng chưa» || nguoi_duyet_tl: /admin/votings/surveys → /auth/unauthorized (unauthorized); dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ «Meeting · FE ! Không đủ quyền truy cập Tài khoản của bạn đã đăng nhập nhưng chưa» || nguoi_duyet_tl: /admin/votings/my → /admin/votings/my; dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ « QA-AUTOTEST Người duyệt TL <email> 99+ Phiếu của tôi Trạng thái Tìm kiếm nâng c» || nguoi_uy_quyen: /admin/votings → /auth/unauthorized (unauthorized); dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ «Meeting · FE ! Không đủ quyền truy cập Tài khoản của bạn đã đăng nhập nhưng chưa» || nguoi_uy_quyen: /admin/votings/surveys → /auth/unauthorized (unauthorized); dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ «Meeting · FE ! Không đủ quyền truy cập Tài khoản của bạn đã đăng nhập nhưng chưa» || nguoi_uy_quyen: /admin/votings/my → /admin/votings/my; dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ « QA-AUTOTEST Người được ủy quyền <email> 86 Phiếu của tôi Trạng thái Tìm kiếm nâ» (quyền Mẫu phiếu — Q-HKG-167 chưa chấm)
- Bằng chứng: evidence/HKG_PQ_08/HKG_PQ_08__nguoi_duyet_tldmin_votings.png · evidence/HKG_PQ_08/HKG_PQ_08__nguoi_duyet_tlings_surveys.png · evidence/HKG_PQ_08/HKG_PQ_08__nguoi_duyet_tln_votings_my.png

### HKG_PQ_09
- menu: Trang chủ · Quản lý phiên họp · Phiên họp · Loại phiên họp · Phòng họp · Lịch họp cá nhân · Lịch họp đơn vị · Quản lý phiếu · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện tài liệu · Biểu mẫu · Tải ứng dụng; /admin/votings → /auth/unauthorized (unauthorized); dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ «Meeting · FE ! Không đủ quyền truy cập Tài khoản của bạn đã đăng nhập nhưng chưa»; /admin/votings/surveys → /admin/votings/surveys; dòng=10, Thêm=1, HTTP dữ liệu: [200]; chữ « QA-AUTOTEST Quản lý lịch <email> 99+ Danh sách phiếu lấy ý kiến Thêm mới Trạng »; nút trên /surveys: [Đăng xuất | Đóng menu | Thông báo | Làm mới | Thêm mới | Tìm kiếm nâng cao | Xem kết quả | Xem | Sao chép | Xem kết quả | Xem | Sao chép | Xem kết quả | Xem | Sao chép | Xem kết quả | Xem | Sao chép | Chạy phiếu | Sao chép | Sửa | Chạy phiếu | Sao chép | Sửa | Chạy phiếu | Sao chép | Sửa | Chạy phiếu | Sao chép | Sửa | Sao chép | Sửa | Sao chép | Sửa]; nút dòng: [Xem kết quả,Xem,Sao chép] (quyền Mẫu phiếu/Phiếu lấy ý kiến của quan_ly — Q-HKG-167 chưa chấm)
- Bằng chứng: evidence/HKG_PQ_09/HKG_PQ_09__votings.png · evidence/HKG_PQ_09/HKG_PQ_09__surveys.png

### HKG_PQ_10
- Bảng kiểu chặn thanh_vien: /admin/meetings/types → unauthorized | /admin/meetings/rooms → unauthorized | /admin/meetings/guests → unauthorized | /admin/organization-unit-calendar-managers → unauthorized | /admin/votings → unauthorized | /admin/votings/surveys → unauthorized | /admin/meetings/scheduler-organization → unauthorized | /admin/route-khong-co-trong-menu-202610141504 → TRANG TRẮNG; lộ dữ liệu/Thêm mới: []; trang trắng: [/admin/route-khong-co-trong-menu-202610141504] (kiểu chặn chép nguyên văn — Q-HKG-67)
- Bằng chứng: evidence/HKG_PQ_10/HKG_PQ_10___admin_meetings_types.png · evidence/HKG_PQ_10/HKG_PQ_10___admin_meetings_rooms.png · evidence/HKG_PQ_10/HKG_PQ_10___admin_meetings_guests.png · evidence/HKG_PQ_10/HKG_PQ_10__n_unit_calendar_managers.png

### HKG_PQ_11
- URL /auth/unauthorized; tiêu đề tab «Họp thông minh - iMeeting»; tiêu đề trang Không đủ quyền truy cập; nút: Về trang chủ | Thử đăng nhập lại; bấm nút quay lại → /admin; F5 vẫn ở trang=true; chữ «Meeting · FE ! Không đủ quyền truy cập Tài khoản của bạn đã đăng nhập nhưng chưa được cấp quyền cho khu vực này. Về tran» (chính tả đọc bằng người)
- Bằng chứng: evidence/HKG_PQ_11/HKG_PQ_11__unauthorized.png

### HKG_PQ_13
- admin_A: /admin/khong-co-202610141504 → /admin/khong-co-202610141504; dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ «Not found»; thanh_vien /admin/…: /admin/khong-co-202610141504 → /admin/khong-co-202610141504; dòng=0, Thêm=0, HTTP dữ liệu: [200]; chữ «Not found»; thanh_vien /… ngoài admin: /khong-co-202610141504 → /khong-co-202610141504; dòng=0, Thêm=0, HTTP dữ liệu: [không có request]; chữ «» (không 5xx/stack trace/đường dẫn máy chủ=true; trang trắng không tính lỗi — kiểu hiển thị chép nguyên văn)
- Bằng chứng: evidence/HKG_PQ_13/HKG_PQ_13__admin.png · evidence/HKG_PQ_13/HKG_PQ_13__tv-admin.png · evidence/HKG_PQ_13/HKG_PQ_13__tv-goc.png

### HKG_PQ_60
- API cho tạo phiên với chu_tri ở cả Chủ trì và Người tham gia (HTTP 200); màn chờ chu_tri: nút [Xác nhận tham gia | Ủy quyền thay mặt | Báo vắng] (không nhân đôi=true); số lần «QA-AUTOTEST Chủ trì» trên màn=3; bộ đếm «» (Q-HKG-118 chưa chấm); sau Xác nhận: trạng thái «Tham gia» (Q-HKG-80 chưa chấm)
- Bằng chứng: evidence/HKG_PQ_60/HKG_PQ_60__man-cho.png · evidence/HKG_PQ_60/HKG_PQ_60__sau-xac-nhan.png

### HKG_PQ_67
- đối chứng chu_tri thấy tiêu đề=true; nguoi_duyet_tl: URL /admin/meetings/scheduler; thấy tiêu đề phiên=false; HTTP dữ liệu [200,302]; spinner sau 5s=false; nguoi_uy_quyen: URL /admin/meetings/scheduler; thấy tiêu đề phiên=false; HTTP dữ liệu [200,302]; spinner sau 5s=false
- Bằng chứng: evidence/HKG_PQ_67/HKG_PQ_67__doi-chung-chu-tri.png · evidence/HKG_PQ_67/HKG_PQ_67__nguoi_duyet_tl.png · evidence/HKG_PQ_67/HKG_PQ_67__nguoi_uy_quyen.png

## Dọn dẹp
- Đã dọn 3 phiên của lượt (PQ_18, PQ_60, PQ_67): mỗi phiên `deletes` 403 → `cancel` 200 → `deletes` 204, đọc lại `left=0`.
- Đọc lại độc lập sau khi script thoát: 3 tiêu đề trên còn 0.
- Không đụng phiên `QA-AUTOTEST LH_*` cùng RUN_ID.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | `chu_tri` có mục menu «Mẫu phiếu»; mở `/admin/votings` thấy «Danh sách mẫu phiếu», nút «Thêm mới», lưới 6 dòng, icon sao chép / sửa / xóa. TC kỳ vọng mục không có trong menu và route bị «Không đủ quyền» (Observed 2026-10-08). | HKG_PQ_17 — Potential Failure, chưa log bug | chưa |
| L2 | `quan_ly` ở «Phiếu lấy ý kiến» có «Thêm mới», «Xem kết quả», «Xem», «Sao chép», «Chạy phiếu», «Sửa» (không phải mọi dòng đều có «Chạy phiếu» / «Sửa») | HKG_PQ_09 — đã ghi nhận, Q-HKG-167 chưa chấm | chưa |
| L3 | Trang «Không đủ quyền truy cập» có nút «Về trang chủ» và «Thử đăng nhập lại»; bấm nút đầu đưa về `/admin`; F5 vẫn ở `/auth/unauthorized` | HKG_PQ_11 | chưa |
| L4 | Route không tồn tại dưới `/admin` hiện chữ «Not found» (script gắn nhãn TRANG TRẮNG vì chữ ngắn hơn 30 ký tự). Route ngoài `/admin` gần như trắng, không có request api/odata | HKG_PQ_10 · HKG_PQ_13 | chưa |
