# Báo cáo wave 7 · Trang chủ (case P2/P3 còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin · commit bddf120 · Run ID 202610141827 · 2026-10-14T11:27:37.788Z → 2026-10-14T11:35:07.845Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, ho_tro, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui · security: KHÔNG chạy
- Cổng dụng cụ đo: ĐẠT — ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (17 mẫu)
- Tiến độ: 17 case · PASS 7 · FAIL 4 · RECORDED 4 · BLOCKED 1 · NOT_RUN 1
- Dọn: đọc lại còn 0 phiên có RUN_ID. QA-AUTOTEST TCH_34 <RUN_ID>: sạch; QA-AUTOTEST TCH_21 Phiên 1 <RUN_ID>: sạch; QA-AUTOTEST TCH_21 Phiên 2 <RUN_ID>: sạch; QA-AUTOTEST TCH_23 <RUN_ID>: sạch; QA-AUTOTEST TCH_24 Phiên 1 <RUN_ID>: sạch; QA-AUTOTEST TCH_24 Phiên 2 <RUN_ID>: sạch; QA-AUTOTEST TCH_26 <RUN_ID>: sạch

## Giới hạn của phép đo này
- Không chạy HKG_TCH_27 (XSS). Không chấm số chuông. Không bấm «Bắt đầu phiên». Không đổi vai trò. Không xóa phiên của RUN_ID khác.

## FAIL
### HKG_TCH_13
- thu_ky: thừa mục cấm [Khách mời,Lịch họp đơn vị,Mẫu phiếu]; menu=[Trang chủ, Quản lý phiên họp, Phiên họp, Khách mời, Lịch họp cá nhân, Lịch họp đơn vị, Quản lý phiếu, Mẫu phiếu, Phiếu lấy ý kiến, Phiếu của tôi, Thư viện tài liệu, Biểu mẫu, Tải ứng dụng] || ho_tro: thừa mục cấm []; menu=[Trang chủ, Quản lý phiên họp, Phiên họp, Lịch họp cá nhân, Quản lý phiếu, Phiếu của tôi, Thư viện tài liệu, Tải ứng dụng] || nguoi_duyet_tl: thừa mục cấm []; menu=[Trang chủ, Quản lý phiên họp, Phiên họp, Lịch họp cá nhân, Quản lý phiếu, Phiếu của tôi, Thư viện tài liệu, Tải ứng dụng] || nguoi_uy_quyen: thừa mục cấm []; menu=[Trang chủ, Quản lý phiên họp, Phiên họp, Lịch họp cá nhân, Quản lý phiếu, Phiếu của tôi, Thư viện tài liệu, Tải ứng dụng]
- Nhãn: Potential Failure — cùng họ lỗi menu lộ mục quản trị (TCH_10); không tự log bug (H-02)
- Bằng chứng: evidence/HKG_TCH_13/HKG_TCH_13__thu_ky.png · evidence/HKG_TCH_13/HKG_TCH_13__ho_tro.png · evidence/HKG_TCH_13/HKG_TCH_13__nguoi_duyet_tl.png · evidence/HKG_TCH_13/HKG_TCH_13__nguoi_uy_quyen.png

### HKG_TCH_16
- menu người dùng: KHÔNG có; mục «Thông tin tài khoản»=false; /Account/Manage HTTP 500, URL /Account/Manage, chữ: «Trang chủ Phiếu biểu quyết Thư viện tài liệu Tải ứng dụng Quản trị My account My account 500 Lỗi máy chủ nội bộ C&#xF3; m&#x1ED9;t l&#x1ED7;i n&#x1ED9;i b&#x1ED» (không có mục → Blocked, Spec mismatch — R-75)
- Bằng chứng: evidence/HKG_TCH_16/HKG_TCH_16__menu.png · evidence/HKG_TCH_16/HKG_TCH_16__account-manage.png

### HKG_TCH_21
- sau «Đánh dấu tất cả đã đọc»: thông báo TCH_21 chứa RUN_ID đã đọc=0/2. unread tổng=2329 (không dùng để chấm). [số chuông/unread chỉ ghi nhận — môi trường có agent khác; chấm theo tiêu đề chứa RUN_ID]
- Bằng chứng: evidence/HKG_TCH_21/HKG_TCH_21__chuong.png · evidence/HKG_TCH_21/HKG_TCH_21__sau-danh-dau.png

### HKG_TCH_35
- từ /admin/meetings bấm logo/tên hệ thống → /admin/meetings
- Bằng chứng: evidence/HKG_TCH_35/HKG_TCH_35__sau-bam-logo.png

## BLOCKED
### HKG_TCH_15 · SPEC
- tên hiển thị «QA-AUTOTEST Chủ trì»=true (thẻ:  Quản lý phiên họp Quản lý phiếu Thư viện tài liệu Biểu mẫu Tải ứng dụng QA-AUTOTEST Chủ trì <email>); bấm thẻ người dùng không mở menu — chỉ có nút «Đăng xuất» riêng (Blocked, Spec mismatch, R-75)
- Bằng chứng: evidence/HKG_TCH_15/HKG_TCH_15__menu-nguoi-dung.png

## RECORDED
### HKG_TCH_26
- không F5, không reload: thông báo tiêu đề RUN_ID xuất hiện sau 5 giây; huy hiệu «» → «» (số chuông không dùng để chấm). [số chuông/unread chỉ ghi nhận — môi trường có agent khác; chấm theo tiêu đề chứa RUN_ID]
- Bằng chứng: evidence/HKG_TCH_26/HKG_TCH_26__sau-cho.png

### HKG_TCH_28
- bấm «Tải ứng dụng» → URL /admin/download-app; tab mới: null; tệp tải: []; chữ: «iMeeting Trang chủ Quản lý phiên họp Quản lý phiếu Thư viện tài liệu Biểu mẫu Tải ứng dụng QA-AUTOTEST Chủ trì <email> 4 Bản thử nghiệm Họp thông minh - iMeeting trên điện thoại Xem lịch họp, tài liệu»; không trắng trang/5xx=true
- Bằng chứng: evidence/HKG_TCH_28/HKG_TCH_28__sau-bam.png

### HKG_TCH_29
- tiêu đề tab «Họp thông minh - iMeeting»; nhãn menu: Trang chủ | Quản lý phiên họp | Quản lý phiếu | Thư viện tài liệu | Biểu mẫu | Tải ứng dụng; thứ tự Tab: ul:Trang chủ
Quản lý  → a:Trang chủ → a:Thư viện tài liệu → a:Tải ứng dụng → button:Đăng xuất → button:Đóng menu → button:Thông báo → a:Quản lý phiên họp → a:Lịch cá nhân → a:Hôm nay
7
phiên họ — chính tả/font đọc bằng người
- Bằng chứng: evidence/HKG_TCH_29/HKG_TCH_29__trang-chu.png

### HKG_TCH_31
- ghi nhận bố cục (Q-HKG-70 chưa chấm): {"800px":{"trànNgang":false,"menu":true,"chuông":true},"80%":{"trànNgang":false,"menu":true,"chuông":true},"200%":{"trànNgang":false,"menu":false,"chuông":true}}; không 5xx=true
- Bằng chứng: evidence/HKG_TCH_31/HKG_TCH_31__800px.png · evidence/HKG_TCH_31/HKG_TCH_31__80pct.png · evidence/HKG_TCH_31/HKG_TCH_31__200pct.png

## NOT_RUN
### HKG_TCH_27
- [XSS] tiêu đề phiên chứa payload: lane security chưa được gọi tên trong lượt này — không chạy

## PASS
### HKG_TCH_12
- quan_ly menu: Trang chủ · Quản lý phiên họp · Phiên họp · Loại phiên họp · Phòng họp · Lịch họp cá nhân · Lịch họp đơn vị · Quản lý phiếu · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện tài liệu · Biểu mẫu · Tải ứng dụng; «Lịch họp đơn vị»=true; «QL lịch đơn vị»=false
- Bằng chứng: evidence/HKG_TCH_12/HKG_TCH_12__menu.png

### HKG_TCH_14
- Trang chủ → /admin; tiêu đề «Trang chủ»; nổi bật «Trang chủ» || Phiên họp → /admin/meetings; tiêu đề «Trang chủ»; nổi bật «Phiên họp» || Loại phiên họp → /admin/meetings/types; tiêu đề «Trang chủ»; nổi bật «Loại phiên họp» || Phòng họp → /admin/meetings/rooms; tiêu đề «Trang chủ»; nổi bật «Phòng họp» || Khách mời → /admin/meetings/guests; tiêu đề «Trang chủ»; nổi bật «Khách mời» || Lịch họp cá nhân → /admin/meetings/scheduler; tiêu đề «Trang chủ»; nổi bật «Lịch họp cá nhân» || Lịch họp đơn vị → /admin/meetings/scheduler-organization; tiêu đề «Trang chủ»; nổi bật «Lịch họp đơn vị» || Mẫu phiếu → /admin/votings; tiêu đề «Trang chủ»; nổi bật «Mẫu phiếu» || Phiếu lấy ý kiến → /admin/votings/surveys; tiêu đề «Trang chủ»; nổi bật «Phiếu lấy ý kiến» || Phiếu của tôi → /admin/votings/my; tiêu đề «Trang chủ»; nổi bật «Phiếu của tôi» || Thư viện tài liệu → /admin/document-library; tiêu đề «Trang chủ»; nổi bật «Thư viện tài liệu» || QL lịch đơn vị → /admin/organization-unit-calendar-managers; tiêu đề «Trang chủ»; nổi bật «QL lịch đơn vị»
- Bằng chứng: evidence/HKG_TCH_14/HKG_TCH_14__cuoi.png

### HKG_TCH_23
- thông báo tiêu đề RUN_ID trước hủy=1; hủy HTTP 200; sau hủy cùng tiêu đề=2 (thêm thông báo hủy=true) — Q-HKG-238 chưa chấm; bấm → /admin/meetings/scheduler; không trắng trang/5xx=true
- Bằng chứng: evidence/HKG_TCH_23/HKG_TCH_23__sau-bam-thong-bao-cu.png

### HKG_TCH_24
- thông báo tiêu đề RUN_ID: phiên 1=1, phiên 2=1; hiện trong chuông đang mở=true/true. unread tổng=3 (không dùng để chấm). [số chuông/unread chỉ ghi nhận — môi trường có agent khác; chấm theo tiêu đề chứa RUN_ID]
- Bằng chứng: evidence/HKG_TCH_24/HKG_TCH_24__chuong.png

### HKG_TCH_25
- huy hiệu «(ẩn)»; unread=3; thông báo RUN_ID còn chưa đọc=3; nút đánh dấu tất cả=true
- Bằng chứng: evidence/HKG_TCH_25/HKG_TCH_25__chuong.png

### HKG_TCH_30
- sau F5 → /admin; menu trái=1; đầu trang trước/sau giống nhau=true
- Bằng chứng: evidence/HKG_TCH_30/HKG_TCH_30__sau-F5.png

### HKG_TCH_34
- phiên đã hủy+xóa (đọc lại còn 0); thông báo tiêu đề RUN_ID còn trong chuông=true; bấm → /admin/meetings/scheduler; 5xx=[]; không trắng trang=true
- Bằng chứng: evidence/HKG_TCH_34/HKG_TCH_34__sau-bam.png

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Menu trái admin có nhóm con phải mở trước khi bấm mục lá. | đã có trong bộ TCH | chưa |
| L2 | Mục «Tải ứng dụng» nằm ở menu trái, ngoài các thẻ lối tắt. | đã có trong bộ TCH | chưa |