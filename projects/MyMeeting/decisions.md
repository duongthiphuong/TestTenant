# Quyết định đã chốt — MyMeeting (Bóc băng cuộc họp)

Nghiệp vụ / kỹ thuật **đã được người xác nhận** nhưng chưa (hoặc chưa đủ) trong tài liệu nguồn.
Agent bắt buộc đọc file này trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`, không phải ở đây.

Ngày ghi dạng tuyệt đối — file này sống lâu hơn trí nhớ người viết ra nó.

---

### D-01 · Phạm vi đợt test đầu là TÍCH HỢP, không phải chất lượng AI
- **Chốt:** 2026-08-19 · PO (qua QA)
- **Kết luận:** đợt này test việc nhúng **phiên họp trực tuyến · chi tiết bóc băng · cấu hình** của
  MyMeeting vào **hệ Họp không giấy của khách**.
- **Làm rõ 2026-08-19 (sửa hiểu nhầm ban đầu):** hệ đó là của **bên thứ ba, đơn vị khác phát triển**,
  **không phải** `projects/HKG` (eCabinet) trong kho này. Hai dự án chỉ trùng tên gọi nghiệp vụ.
  **Không được** mượn tài liệu/vai trò/vòng đời phiên họp của `projects/HKG` áp sang đây (`K-01`).
- **Hệ quả:** transcript sai chữ **không phải mục tiêu đợt này**. Vẫn ghi lại quan sát để làm mốc
  so sánh, nhưng không chấm đạt/không đạt (`K-01`).

### D-02 · Chất lượng AI test lại SAU khi train xong model
- **Chốt:** 2026-08-19 · PO (qua QA)
- **Kết luận:** kế hoạch là test tích hợp trước → bên phát triển train lại model AI → **model xong
  mới test lại chất lượng**. Chất lượng hiện tại được PO đánh giá "khá ổn/khá đạt".
- **Hệ quả:** mọi số đo chất lượng lấy trong đợt này chỉ có giá trị **làm mốc**, và chỉ so sánh
  được với đợt sau nếu báo cáo có ghi **phiên bản model** (`E-02`) — xem `pending/` Q-MYM-19.
- **Lưu ý khi đổi:** ngưỡng chất lượng vẫn **chưa ai chốt** (Q-MYM-09). Có model mới mà vẫn chưa có
  ngưỡng thì đợt sau lặp lại đúng thế bí này.

### D-06 · `user_QC` là quản trị tenant, không phải người dùng thường
- **Chốt:** 2026-08-19 · QA đo trực tiếp (`GET :8443/api/permissions/user-permissions`)
- **Kết luận:** tài khoản đang có mang **62 quyền**, gồm quản lý người dùng của tenant và đủ 18 quyền
  `STTBusiness.*` (danh sách đầy đủ ở `API-MAP.md` §7.3). **Không có** quyền `finetune/*`, `admin/*` —
  khớp với việc các endpoint đó trả `403`.
- **Hệ quả cho việc test:** mọi case chạy bằng tài khoản này đều là **"người có quyền"**. Chưa chứng
  minh được chiều ngược lại — cần tài khoản ít quyền hơn (`pending/` Q-MYM-06). Đừng đọc "PASS" ở đây
  thành "phân quyền đúng".

### D-05 · Đã đăng nhập được — mật khẩu ban đầu bị sai
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** mật khẩu đúng có thêm ký tự cuối; đã cập nhật `account.md` (gitignore). Đăng nhập
  thành công vào `https://mymeeting.vn/dashboard`, tenant hiển thị **"QC Tech Meeting Note"**,
  31 task trong tenant. Đóng câu hỏi Q-MYM-23.
- **Còn lại từ câu hỏi đó, KHÔNG đóng:** đăng nhập sai thì hệ thống **không hiện thông báo lỗi nào** —
  chuyển sang `defects/BUG-LIST.md` phần ứng viên bug (#4).
- **Dò được luôn:** SPA gọi endpoint sản phẩm qua `https://mymeeting.vn/api/v2/…` (cổng 443), còn
  thông báo thì gọi thẳng `:8443/api/notifications/…`. Tức bộ **`v2`** là bộ đang sống — liên quan
  Q-MYM-25.

### D-04 · Bộ audio test KHÔNG lên git — vì GitHub chặn, không phải vì chọn
- **Chốt:** 2026-08-19 · QA
- **Diễn biến:** ban đầu chốt là commit hết vào git. Đã thử: commit `e8b4543` thêm 9 file (2,7 GB),
  push **treo rồi timeout**. Nguyên nhân: **GitHub từ chối cứng mọi file > 100 MB** — bộ này có
  6 file vượt (`hopgoccv.aup3` 1,8 GB · `full.mp3` 204 MB · file Điện Biên 125 MB ·
  `hoptiendo_12062026.mp3` 127 MB · `team phát triển…` 104 MB · `hoptiendo_20260723.mp3` 103 MB).
- **Kết luận:** gỡ commit đó, đưa vào `.gitignore`:
  `projects/MyMeeting/Audio_data_test/Audios/` và thư mục `Video quay màn hình meeting/`.
  File **vẫn nằm nguyên trên máy**, chỉ không lên git.
- **Thay thế:** `Audio_data_test/README.md` giữ manifest đầy đủ — tên file, dung lượng, bitrate,
  sample rate, thời lượng ước tính, và file nào đã từng chạy trên prod.
- **Đường khác đã cân nhắc và bỏ:** Git LFS (đã cài 3.7.1) — gói miễn phí GitHub chỉ 1 GB
  storage + 1 GB băng thông/tháng, 2,7 GB phải mua thêm data pack và mỗi lần clone tải 2,7 GB.
- **Hệ quả tốt ngoài ý muốn:** không còn rủi ro phải viết lại lịch sử git nếu PO trả lời là
  **không được lưu ghi âm họp thật** (`pending/` Q-MYM-16 vẫn treo).

### D-03 · Tài khoản test MyMeeting đã có
- **Chốt:** 2026-08-19 · PO cấp
- **Kết luận:** có một tài khoản dùng được trên `https://mymeeting.vn/`, lưu trong `account.md`
  (đã `.gitignore`). Trong mọi file kết quả gọi là **`user_QC`** (`D-04`).
- **Còn thiếu:** tài khoản thứ hai khác chủ sở hữu (để kiểm truy cập chéo) và tài khoản phía **hệ
  khách** — xem `pending/` Q-MYM-05, Q-MYM-06.
