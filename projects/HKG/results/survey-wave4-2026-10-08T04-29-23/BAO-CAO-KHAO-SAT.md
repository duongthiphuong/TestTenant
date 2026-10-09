# Khảo sát UI wave 4 — Tài liệu phiên họp · 08/10/2026

| Dấu vân tay (E-02) | |
|---|---|
| URL | `https://hopkhonggiay.ddns.net` |
| Phiên bản | bundle `assets/app-ByPqDl1K.js` |
| Thời điểm | 2026-10-08 04:09 → 04:38 UTC (lượt 3, 4, 5) |
| Tài khoản (alias) | `admin_A`, `chu_tri`, `thanh_vien` |
| Script | `projects/HKG/survey-wave4.js` |
| Self-test dụng cụ đo | `shared/measurement-integrity/selftest.js` 29 đạt / 0 hỏng trước mỗi lượt |
| Dọn dữ liệu (D-01, D-02) | Mỗi lượt: `deletes` 403 → `cancel-request-publish` 200 → `deletes` 204 → đọc lại còn 0 phiên, Thư viện (`admin_A`, `thanh_vien`) còn 0 file `W4KS` → **sạch** |

**Lượt không dùng làm bằng chứng:** `survey-wave4-2026-10-08T03-51-09` và `…T03-59-29` có lỗi script
(bấm nhầm/không bấm được nút trong popup) — Automation Issue. Chỉ dùng phần trước chỗ lỗi.
Bằng chứng dưới đây lấy từ `…T04-09-24`, `…T04-19-33`, `…T04-29-23` (`RESULT.json`, `shots/`).

Đây là khảo sát, **không phải lượt chạy TC** — không chấm PASS/FAIL.

---

## 1. Đã quan sát được

### 1.1 Form «Cập nhật phiên họp» — tab Tài liệu (`admin_A`, phiên Công bố)

- Tab: «Thông tin phiên họp · Nội dung phiên họp · Tài liệu · Phiếu lấy ý kiến · Sơ đồ chỗ ngồi».
- **Có cấu trúc Chủ đề** (liên quan Q-HKG-148): «Người duyệt tài liệu chung», khối «Danh sách chủ đề»
  với ô «Từ khóa» (placeholder «Tìm kiếm theo tên chủ đề»), «Thêm chủ đề», «Sắp xếp chủ đề».
- Chủ đề mới tên mặc định «Chủ đề chưa đặt tên»; trong chủ đề có: công tắc «Đồng bộ từ phiên họp»
  (mặc định Bật) · «Cho phép đồng bộ» (Tắt) · «Tự động duyệt» (Bật); «Tên chủ đề *» + nút xóa;
  «Người duyệt tài liệu của chủ đề» (bị khóa khi Tự động duyệt Bật); «Cá nhân/ Đơn vị chuẩn bị»;
  «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu» (tự điền 4 thành phần); «Danh sách tài liệu» với
  «Thêm tài liệu», «Thêm nhóm tài liệu»; lưới «Tiêu đề · Thành phần chuẩn bị · Hạn truy cập · Hành động».
- Footer: «Lưu · Hủy phiên họp · Đóng». Đóng khi có thay đổi chưa lưu → hiện hộp xác nhận hủy thay
  đổi (liên quan Q-HKG-92).

### 1.2 Popup «Thêm tài liệu»

- Chữ trên popup: «Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào phiên họp.»;
  vùng kéo thả; danh sách đuôi «txt, doc, docx, xls, xlsx, pdf, jpg, jpeg, png, webp, svg, mov, mp3,
  mp4, pptx, ppt»; chữ **«Tối đa 50MB»**; nút «Chọn từ thư viện tài liệu»; «Hủy · Xác nhận».
- Sau khi chọn file: khối «File chờ xác nhận (1)», mỗi file có «Xem · Tải xuống».
- File 0 byte → toast «File rỗng, không thể tải lên».
- Xác nhận → file hiện trong lưới, cột Thành phần chuẩn bị = người tải; nút hàng: «Đổi tên · Xem file
  · Thêm hành động».
- Không có 2 lựa chọn «Tải lên từ thiết bị» / «Chọn từ thư viện tài liệu cá nhân» như spec UI cũ.

### 1.3 Popup «Nhóm tài liệu»

«Tên nhóm tài liệu *» · «Danh sách tài liệu» (Thêm tài liệu, lưới «Tiêu đề · Thành phần chuẩn bị ·
Hành động», «Chưa có tài liệu nào.») · «Hạn truy cập» · công tắc «Nhóm tài liệu không công khai» ·
«Cá nhân/ Đơn vị/ Nhóm truy cập» · «Đồng bộ từ chủ đề» · «Lưu · Hủy».

### 1.4 Màn chờ `thanh_vien`

- Menu trái: Thông tin · Nội dung · Tài liệu phiên họp · Phiếu lấy ý kiến · Thành phần tham dự · Tài liệu cá nhân.
- «Tài liệu phiên họp»: lưới «Tiêu đề · Hành động», cây Phiên › Chủ đề / Nội dung.
- «Tài liệu cá nhân»: bộ đếm «Tổng · Đã duyệt · Từ chối · Chờ duyệt», cột «Tiêu đề · Trạng thái ·
  Hành động», hàng chủ đề có nút «…» (Thêm hành động).
- «Xác nhận tham gia» → trạng thái «Tham gia» (`attend-meeting` 200). Khi phiên còn Công bố, nút
  «Tham gia phiên họp» **bị mờ**; mở thẳng URL `&join=1` cũng quay về màn chờ.

### 1.5 Panel Quản trị (`chu_tri`, `?administrationMeetingId=`)

Tab «Tài liệu · Phiếu biểu quyết · Thành phần tham dự». Tab Tài liệu: «Lọc theo thành phần chuẩn bị»,
bộ đếm Tổng / Đã duyệt / Từ chối / Chờ duyệt, nút «Duyệt · Từ chối» trên thanh công cụ, cột «Tiêu đề ·
Thành phần chuẩn bị · Hạn truy cập · Trạng thái · Hành động», cây Phiên › Chủ đề / Nội dung.
Tab Thành phần: bộ đếm Tham gia / Vắng mặt / Chưa phản hồi, cột «Người tham dự · Vai trò · Trạng thái».

### 1.6 Phòng họp `chu_tri` (phiên còn Công bố)

- `chu_tri` vào được phòng khi phiên chưa bắt đầu (URL `&join=1`).
- Thanh đáy 8 icon, **không tooltip**: Điều hành · Tài liệu · Ghi chú · Biểu quyết · Thành phần ·
  Nhắn tin · Hỗ trợ · Rời phòng — khớp blueprint §0.
- Panel Tài liệu: tab «Phiên họp / Cá nhân», bộ đếm Tổng / Đã duyệt / Từ chối / Chờ duyệt,
  «Thêm chủ đề», «Thêm hành động»; trang có `input[type=file] multiple`, không có `accept`.
- Panel Ghi chú: nút «Gửi ghi chú».
- Panel Thành phần: «Kết thúc điểm danh», «Lọc danh sách», **«Thêm thành phần tham dự»** (liên quan
  Q-HKG-113), «Sơ đồ chỗ ngồi», «Danh sách đăng ký phát biểu», «Danh sách thành phần tham dự».

---

## 2. Phát hiện cần QA xem — FAIL tiềm năng (E-05), chưa phải bug

**Tài liệu tải lên ở form Cập nhật phiên (phiên Công bố) không còn sau khi Lưu.** Lặp lại 3/3 lượt
(`…T04-09-24`, `…T04-19-33`, `…T04-29-23`):

1. Thêm chủ đề CĐ1 → Thêm tài liệu → chọn `QA-AUTOTEST W4KS TL1.pdf` → Xác nhận → file hiện trong lưới.
2. Lưu → `POST /api/FileTopics/uploadAttachmentBlob` 200, `PUT /api/meeting-config/<id>` 200, toast
   «Cập nhật phiên họp thành công».
3. Mở lại form: CĐ1 còn, lưới tài liệu «Chưa có tài liệu nào.»; `GET` cấu hình phiên:
   `documentTopics[0].files = []`. Panel Quản trị và màn chờ cũng không có file.

Chưa loại trừ: thao tác thật cần thêm bước (vd lưu chủ đề trước rồi mới thêm file), hoặc phiên
Công bố không cho thêm tài liệu từ form này. Nhãn đề xuất: `Unknown`, chờ QA tái hiện bằng tay
(headed) trên phiên Bản nháp và phiên Công bố. **Không tạo ticket** (H-02).

Ảnh hưởng: mọi lá cần «phiên có tài liệu» (TLT, QTP, TLP, GCN) sẽ không dựng được tiền điều kiện qua
form nếu đây là lỗi thật.

---

## 3. Chưa quan sát được — BLOCKED

| Nội dung | Lý do |
|---|---|
| Phiên Đang diễn ra; các panel trong phòng khi phiên đang chạy | Bấm «Bắt đầu phiên họp» (nút bật, hiện, bấm không lỗi) không sinh request HTTP, không hộp xác nhận, trạng thái vẫn Công bố. Wave trước cũng chưa có lượt bắt đầu thành công bằng automation; đã có L-02 / ADO #7982 «bắt đầu thất bại». Có thể lệnh đi qua kênh realtime mà script không bắt được — chưa kết luận |
| `thanh_vien` trong phòng (toolbar, panel Tài liệu / Ghi chú) | Phụ thuộc phiên đã bắt đầu |
| Tooltip / nội dung icon Biểu quyết, Nhắn tin, Hỗ trợ | Ngoài phạm vi wave 4, chỉ chụp ảnh |
| Hành vi file > 50MB | Không thử — ngưỡng chưa chốt (Q-HKG-26, §13: giữ ⚠0 TLT_17–19) |

---

## 4. Bài học cho script (luật 9)

- Ant Design bản này: popup là `[role=dialog].ant-modal` với `.ant-modal-container` (không có
  `.ant-modal-content`); tên truy cập của nút có icon bị dính aria-label của icon → lọc theo chữ hiển thị.
- Popup lồng trong form phiên: phải lọc thêm `hasNotText: 'Cập nhật phiên họp'` để không bấm nhầm Đóng.
- «Xác nhận tham gia» nằm ở mục Thông tin của màn chờ; đang ở mục khác thì nút bị ẩn.
- Read tool hiển thị sai dấu file UTF-8 tiếng Việt → đọc `_dump.txt` bằng grep.
