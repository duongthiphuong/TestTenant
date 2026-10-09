# Báo cáo khảo sát UI wave 6 — Giấy mời & Email · Sơ đồ chỗ ngồi · Kết luận · Thư viện tài liệu

> Chế độ dò (không chấm PASS/FAIL). Script `projects/HKG/survey-wave6.js` (lượt 1) và `survey-wave6.js --lan2` (lượt 2).
> Nhãn trong báo cáo này là nguồn duy nhất cho tag `[Observed KS 2026-10-08]` ở blueprint / TC wave 6 (R-75).

## Dấu vân tay môi trường (E-02)

| Lượt | Thư mục kết quả | URL | Bundle | Thời điểm (UTC) | Tài khoản (alias) | Dọn |
|---|---|---|---|---|---|---|
| 1 | `results/survey-wave6-2026-10-08T11-42-46/` | `https://hopkhonggiay.ddns.net` | `assets/app-ByPqDl1K.js` | 2026-10-08 11:42 | `admin_A` · `chu_tri` · `thanh_vien` | phiên: deletes 403 → cancel 200 → deletes 204 · phiên còn 0 · thư viện còn 0 → **sạch** |
| 2 | `results/survey-wave6b-2026-10-08T11-58-32/` | như trên | như trên | 2026-10-08 11:58 | `admin_A` · `chu_tri` | phiên: deletes 403 → cancel 200 → deletes 204 · phiên còn 0 · thư viện còn 0 → **sạch** |

Dữ liệu tạo: phiên `QA-AUTOTEST W6KS <RUN>` (Công bố qua `POST /api/meeting-config/create-and-approve-publish`, D-25), 1 docx giấy mời, 1 PDF thăm dò thư viện — tất cả là dữ liệu thăm dò tự sinh (K-02). Email trong `RESULT.json` đã che `<email>` (D-04).

## 1. Giấy mời (form «Cập nhật phiên họp», tab «Thông tin phiên họp»)

| Điểm | Quan sát |
|---|---|
| Khối «Giấy mời» | nút **Tạo mới giấy mời** · **Tải lên giấy mời** · ô «Tìm kiếm theo tên giấy mời» · bảng cột **Tiêu đề · Hành động** · rỗng: «Không có hồ sơ để hiển thị» |
| Tạo mới giấy mời | mở **Syncfusion DocumentEditor** «Tạo mới giấy mời họp». Thanh công cụ: Open · **Mở biểu mẫu** · **Cập nhật thông tin** · Undo · Redo · Image · Table · Link · Bookmark · Table of Contents · Find · **Xuất** · **Xuất PDF**; có comment / track changes; font mặc định Calibri 11; chân: **Lưu · Hủy**. Nhãn công cụ tiếng Anh (Open, Undo…) |
| Lưu ở trình soạn | popup **«Thông tin giấy mời»**, trường **«Tên giấy mời \*»** (`savingFileName`). API `POST /api/MeetingInvitations/LoadSFDT` |
| Tải lên giấy mời | modal **«Thêm giấy mời»**: «Kéo file từ máy vào. Xem giấy mời hoặc Xác nhận sẽ tải lên máy chủ một lần…», danh sách đuôi **doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg**, «Tối đa 50MB», nút **«Chọn từ thư viện tài liệu»**, **Hủy · Xác nhận** |
| Đuôi sai | `.exe` → toast **«Không đúng định dạng cho phép: doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg»** (spec không có `ppt` → Spec mismatch) |
| Sau chọn docx | khối **«File chờ xác nhận (1)»**, mỗi file **Xem · Tải xuống · Xóa**. API `UploadFileTemp` |
| Dòng giấy mời sau Xác nhận | nút: **Sửa tên giấy mời · Sửa · Thêm vào thư viện cá nhân · Xem · Tải xuống · Xóa** |
| Lưu phiên | toast **«Cập nhật phiên họp thành công»**; mở lại form → giấy mời còn |
| Màn chờ `thanh_vien` | mục **«Giấy mời <tên file>»** với **Xem giấy mời · Tải giấy mời**. Lần mở thứ hai danh sách rỗng — chưa rõ do thời điểm hay lỗi (chưa kết luận) |

## 2. Cấu hình gửi Email

| Điểm | Quan sát |
|---|---|
| Khối «Cấu hình gửi Email» | công tắc **«Gửi Email»** — phiên dựng qua API với `EnableSendEmail=false` hiện **Tắt** (không phải bằng chứng cho mặc định của form Thêm mới — wave 2 ghi Bật) |
| «Chọn mẫu email» | **không hiện khi công tắc Tắt**. Lượt 2 không tìm được công tắc bằng bộ chọn tự động → **chưa quan sát** sidebar mẫu email, xem trước, trình soạn nội dung email |
| Không bấm Lưu khi bật Email | cố ý — tránh gửi mail thật; sau lượt 2 đọc lại API `enableSendEmail = false` |

## 3. Sơ đồ chỗ ngồi

| Điểm | Quan sát |
|---|---|
| Tab «Sơ đồ chỗ ngồi» (form Sửa) | nút **«Chọn sơ đồ phòng họp»** |
| Popup **«Sắp xếp chỗ ngồi»** | «Tổng: 4 \| Đã xếp chỗ: 0/4 \| Chưa xếp chỗ: 4/4» · «Chưa có sơ đồ nào được chọn» · «Chọn sơ đồ phòng họp» · **«Danh sách chưa xếp chỗ»** (Chọn tất cả) · **«Danh sách đã xếp chỗ»** (Bỏ chọn tất cả) · rỗng: «Tất cả các thành phần tham gia chưa được xếp chỗ» · ô «Tìm kiếm theo tên» · «Lọc theo vai trò» · **Lưu · Hủy** |
| Nhãn vai trò | **Chủ trì · Thư kí · Cá nhân tham gia · Người hỗ trợ** — nơi khác dùng «Thư ký» (không thống nhất chính tả) |
| Popup «Chọn sơ đồ phòng họp» | «**Phòng họp chưa được cấu hình sơ đồ**» + **Quản lý phòng họp** + **Xác nhận**. Phòng của phiên khảo sát (Phòng họp Hội đồng Nhân dân (Phòng 202)) chưa có sơ đồ |
| «Quản lý phòng họp» | mở form **«Thêm mới phòng họp»** (spec mô tả popup chỉnh sửa phòng hiện tại → Spec mismatch): Mã phòng họp (tự sinh `PH…`) · **Tên phòng \*** (maxlength 256; báo ngay «Tên phòng họp không được để trống») · Trạng thái «Hoạt động» (mờ) · Kinh độ / Vĩ độ (ô số có nút ±) · Sơ đồ phòng họp (`accept=".jpg, .jpeg, .png, .webp, .svg"`, «Kéo ảnh vào đây hoặc bấm để chọn», «Chọn từ thư viện tài liệu»). Khảo sát **không Lưu** (phòng là dữ liệu dùng chung) |
| Trong phòng (chu_tri) | panel Thành phần tham dự có nút **«Sơ đồ chỗ ngồi»** (lượt 1). Lượt 2 bấm nhầm icon → popup «Rời phiên họp» — **chưa quan sát** popup sơ đồ trong phòng |

## 4. Kết luận (phòng họp, chu_tri)

| Điểm | Quan sát |
|---|---|
| Panel Điều hành | khi phiên còn «Công bố» (L-02): tiêu đề phiên · nội dung «Chưa diễn ra» · **Bắt đầu phiên họp** · tab **Diễn biến · Kết luận** |
| Tab Kết luận (lượt 1) | nút **Lọc kết luận · Tạo văn bản kết luận · Tạo kết luận** · select «Chọn biểu mẫu văn bản kết luận» · select «Nội dung: <phiên>» · ô «Tìm kiếm kết luận» · textarea `inputConclusionContent` placeholder «Nhập kết luận...» |
| Toast | **«Không thể tải danh sách biểu mẫu»** khi mở tab — FAIL tiềm năng hoặc môi trường chưa có biểu mẫu (chưa phân loại) |
| Chưa quan sát | tạo / sửa / xóa kết luận, popup Tạo văn bản kết luận (lượt 2 không thấy textarea sau khi mở tab) |
| thanh_vien | không vào được phòng (chỉ màn chờ) vì phiên giữ «Công bố» (L-02) |

## 5. Thư viện tài liệu `/admin/document-library` (Syncfusion FileManager)

| Điểm | Quan sát |
|---|---|
| Màn | tiêu đề **«Thư viện tài liệu»** · cây **«Thư viện văn bản» › «Thư viện cá nhân» · «Thư viện dùng chung»** · cột **Tên tài liệu · Mô tả · Thời gian sửa đổi** · ô **«Tìm kiếm Thư viện văn bản»** · ô tick lưới |
| Thanh công cụ (không chọn dòng) | **Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu · Chi tiết** |
| Khi chọn dòng (lượt 1) | **Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu** |
| Ô tải lên | `accept=".doc, .docx, .xls, .xlsx, .txt, .ppt, .pptx, .pdf, .jpg, .png, .jpeg, .mp4, .mp3, .zip"`, **multiple** |
| Thư mục mới | dialog **«Thư mục»**, ô placeholder «Nhập tên thư mục của bạn», nút **«Tạo»**; trống → **«Tên tệp hoặc thư mục không được để trống.»**; tại gốc «Thư viện văn bản» → **«Không thể tạo thư mục mới tại đây. Vui lòng chọn thư mục khác để tạo thư mục mới!»** |
| Tải lên tại gốc | dialog «Tải lên tệp»: PDF → **«Đã hủy tải lên tệp»** (không có request tải lên) · `.exe` → **«Loại tệp không được phép»** |
| Tìm kiếm | không có kết quả → **«Không có kết quả» / «Thử với từ khóa khác»**, lưới hiện thêm cột **«Đường dẫn»** |
| Hai dòng gốc | «Thư viện cá nhân 08/10/2026 09:45» · «Thư viện dùng chung 30/09/2026 15:13» |
| thanh_vien | thấy cùng thanh công cụ, **kể cả Duyệt / Hủy duyệt** (câu hỏi quyền) |
| API ghi | `POST /api/DocumentLibrary/FileOperations` (mọi thao tác) |
| Chưa quan sát | vào được trong «Thư viện cá nhân» (bấm cây không đổi đường dẫn — cần nhấp đúp dòng), tạo thư mục / tải lên thành công, popup Đổi tên / Chia sẻ / Đưa vào chung / Duyệt / Chi tiết |

## 6. Khác (thấy khi khảo sát)

- Thanh công cụ đáy phòng họp (aria-label icon): logout · solution (Điều hành) · folder · form · inbox · team · message · customer-service · logout.
- Popup **«Rời phiên họp»**: «Bạn có chắc chắn muốn rời <tên phiên>?» · **Hủy · Xác nhận**.
- Lịch họp cá nhân (chu_tri): **«Quản lý lịch cá nhân»** — «Theo dõi và quản lý các cuộc họp cá nhân được mời tham dự hoặc nhận ủy quyền» · **CHÚ THÍCH: Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền** · Today · Day · Week · Month · Year · Agenda.
- Menu chu_tri: Trang chủ · Quản lý phiên họp (Phiên họp · Lịch họp cá nhân) · Quản lý phiếu · Thư viện tài liệu · Tải ứng dụng. Menu admin_A có thêm **«QL lịch đơn vị»**.

## 7. FAIL tiềm năng (chưa log — H-02, QA quyết)

1. Toast «Không thể tải danh sách biểu mẫu» khi mở tab Kết luận.
2. Nhãn «Thư kí» ở popup Sắp xếp chỗ ngồi (nơi khác «Thư ký») — chính tả (D-29).
3. «Quản lý phòng họp» trong popup chọn sơ đồ mở form **Thêm mới** phòng thay vì sửa phòng của phiên.
4. thanh_vien thấy nút Duyệt / Hủy duyệt ở Thư viện tài liệu (chưa thử bấm).
5. Danh sách giấy mời ở màn chờ thanh_vien rỗng ở lần mở thứ hai.
