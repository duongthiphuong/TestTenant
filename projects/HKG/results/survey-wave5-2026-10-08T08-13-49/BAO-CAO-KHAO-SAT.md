# Khảo sát UI wave 5 — Phiếu biểu quyết · 08/10/2026

| Dấu vân tay (E-02) | |
|---|---|
| URL | `https://hopkhonggiay.ddns.net` |
| Phiên bản | bundle `assets/app-ByPqDl1K.js` |
| Thời điểm | 2026-10-08 08:13 UTC (một lượt) |
| Tài khoản (alias) | `admin_A`, `chu_tri`, `thanh_vien` |
| Tag dữ liệu | `QA-AUTOTEST W5KS 202610081513` |
| Script | `projects/HKG/survey-wave5.js` |
| Self-test dụng cụ đo | **không chạy** trước lượt này — khảo sát chỉ chụp nhãn / nút / toast, không chấm điểm; mọi quan sát dưới đây là `Observed`, không dùng làm PASS |
| Dọn dữ liệu (D-01, D-02) | phiên: `deletes` 403 → `cancel-request-publish` 200 → `deletes` 204 · phiếu Đang biểu quyết: Kết thúc rồi Xóa · đọc lại còn 0 phiên, 0 phiếu (`/admin/surveys`), 0 mẫu (`/admin/votings`) → **sạch** |

Đây là khảo sát, **không phải lượt chạy TC** — không chấm PASS/FAIL. Bằng chứng: `RESULT.json` (mục
`steps`, `writes`, `notes`, `cleanup`) và `shots/1…66`.

---

## 1. Đã quan sát được

### 1.1 Quyền & menu «Quản lý phiếu»

| Alias | Menu | `/admin/votings` | `/admin/surveys` | «Phiếu của tôi» |
|---|---|---|---|---|
| `admin_A` | Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi | vào được | vào được | — |
| `chu_tri` | Phiếu lấy ý kiến · Phiếu của tôi | «Không đủ quyền truy cập» (ảnh 38) | vào được (ảnh 37) | `/admin/my-surveys` |
| `thanh_vien` | Phiếu của tôi | `/auth/unauthorized` (ảnh 34) | `/auth/unauthorized` (ảnh 33) | `/admin/my-surveys` |

### 1.2 Mẫu phiếu `/admin/votings` (ảnh 1–15)

- «Danh sách mẫu phiếu» · Làm mới · Thêm mới · Xóa mẫu phiếu đã chọn · Xóa bộ lọc · lọc Tìm theo tiêu đề
  / Người tạo / Thời gian sửa (Từ–Đến) · cột Tiêu đề · Người tạo · Thời gian tạo · Thời gian sửa · Hành động
  (Sao chép · Sửa · Xóa).
- Lưu form trống → toast «Vui lòng nhập đầy đủ thông tin».
- Lưu đúng → «Tạo mới mẫu phiếu biểu quyết thành công.» (`POST /api/voting` 200).
- Trùng tiêu đề → `POST /api/voting` 403, toast «Tạo mới mẫu phiếu biểu quyết thất bại. Tiêu đề đã tồn
  tại. Vui lòng kiểm tra lại!».
- Sửa mở «Cập nhật mẫu phiếu biểu quyết» (`?votingId=…`); Sao chép mở «Tạo mới mẫu phiếu biểu quyết».
- Xóa dùng popconfirm → «Xóa thành công» (spec MPLYK_77: «Đã xóa thành công»); danh sách trống hiện «Trống».

### 1.3 Phiếu `/admin/surveys` (ảnh 16–31)

- Cột thêm **Nơi sử dụng**: «Độc lập» hoặc «Phiên họp: …» (ảnh 61).
- Form «Tạo mới phiếu biểu quyết» + nhãn **Bản nháp** · công tắc «Cho phép xem thông tin biểu quyết» ·
  Mẫu phiếu (dropdown liệt kê cả mẫu và phiếu đã có) · Tiêu đề * · radio «Chọn thời gian biểu quyết»
  (giờ, phút) / «Chọn thời điểm kết thúc biểu quyết» (`DD/MM/YYYY HH:mm`) · Thành phần tham gia:
  «Tự động đồng bộ từ nơi sử dụng», Người điều hành *, Cá nhân/Đơn vị/Nhóm biểu quyết * · Tệp đính kèm
  («Chưa có tệp nào.», Thêm tài liệu) · Nội dung phiếu (Xóa nội dung phiếu) · Lưu nháp · Hoàn thành · Hủy (ảnh 18).
- Lưu nháp / Hoàn thành khi trống → lỗi dưới ô «Tiêu đề không được bỏ trống», «Người điều hành không
  được bỏ trống», «Người lấy biểu quyết không được bỏ trống» và toast **«Vui điền đầy đủ và chính xác
  thông tin phiếu biểu quyết trước khi lưu»** (thiếu chữ «lòng») (ảnh 19, 20).
- Hoàn thành → «Tạo phiếu biểu quyết thành công», form ở lại `?surveyId=…&command=Edit`, nhãn đổi
  **Hoạt động** (spec QLPLYK_98 gọi «Hoàn thành») (ảnh 25).
- Nút dòng theo trạng thái (người tạo `admin_A`):

| Trạng thái | Nút |
|---|---|
| Hoạt động · độc lập | Chạy phiếu · Sao chép · Sửa · Xóa |
| Đang biểu quyết | Xem kết quả · Sao chép · Sửa · Xóa |
| Kết thúc | Xem kết quả · Xem · Sao chép · Xóa |
| Đã công bố | Xem kết quả · Xem · Sao chép · Xóa |

- Chạy phiếu: **không có hộp xác nhận** → «Chạy phiếu thành công» (`PUT /api/survey/run/:id` 200).
- Xóa phiếu Đang biểu quyết → popconfirm → toast «Phiếu đang biểu quyết. Vui lòng thử lại khi phiếu đã
  kết thúc», phiếu còn (ảnh 30).
- Sửa phiếu Đang biểu quyết mở «Cập nhật phiếu biểu quyết» + nhãn Đang biểu quyết (ảnh 31).

### 1.4 Biểu quyết & kết quả (ảnh 40–51)

- `thanh_vien` ở «Phiếu của tôi»: «Tham gia biểu quyết» (`?command=Take`) → modal có gợi ý «Chọn phương
  án cho từng vấn đề, rồi bấm Gửi phiếu.» → Gửi phiếu (`POST /api/survey-response` 200, không hộp xác
  nhận) → nút đổi «Xem / sửa phiếu đã gửi».
- Modal «Kết quả phiếu biểu quyết»: Tổng thành phần · Đã biểu quyết 1/1 100% · Chưa biểu quyết 0/1 0% ·
  Tiêu đề · Thời gian bắt đầu · Thời gian biểu quyết · Người tạo · Người điều hành · «Cá nhân / Đơn vị /
  Nhóm lấy ý kiến» · «1/1 — 100.0%» · biểu đồ Cột / Tròn · Xem chi tiết · Đóng (ảnh 49). Xem chi tiết →
  «Xem chi tiết cá nhân/đơn vị/nhóm biểu quyết — Tổng: 1 · Đã biểu quyết 1/1 · Chưa biểu quyết 0/1» (ảnh 44).
- Kết thúc: **không hộp xác nhận** → «Đóng phiếu biểu quyết thành công» (`PUT /api/survey/close/:id` 200).
- Công bố: **không hộp xác nhận** → toast **«Công bố kết của của phiếu biểu quyết thành công»**
  (`PUT /api/survey/publish/:id` 200), nhãn **Đã công bố** (D-10 ghi «Công bố»).
- Sau Công bố, `thanh_vien`: «Xem kết quả» · «Xem phiếu đã gửi».

### 1.5 Phiếu trong phiên (ảnh 52–66)

- Phiên dựng bằng `POST /api/meeting-config/create-and-approve-publish` 200 (Công bố).
- Form «Cập nhật phiên họp» → tab «Phiếu lấy ý kiến»: Tìm kiếm · Tạo phiếu mới · Chọn từ danh sách phiếu
  · Thêm phiếu lấy ý kiến. Ngăn kéo «Chọn từ danh sách phiếu» có thẻ tick + Xác nhận · Hủy (ảnh 53;
  spec PBQCHPH_7 ghi nút «Đóng»).
- Tạo phiếu trong phiên: công tắc đổi tên **«Tự động đồng bộ từ Phiên họp»**; bật → Người điều hành =
  `QA-AUTOTEST Chủ trì`, `QA-AUTOTEST Thư ký`; người biểu quyết = `QA-AUTOTEST Thành viên`,
  **`QA-AUTOTEST Hỗ trợ`** (ảnh 56). Hoàn thành → «Tạo phiếu biểu quyết thành công»; Lưu phiên →
  «Cập nhật phiên họp thành công» (`PUT /api/meeting-config/:id` 200).
- `/admin/surveys` hiện phiếu với Nơi sử dụng «Phiên họp: …» (ảnh 61).
- Panel Quản trị → tab «Phiếu biểu quyết»: bảng theo phiên + bảng theo nội dung (ND1).
  - `chu_tri` **chưa xác nhận tham gia: dòng phiếu không có nút nào** (ảnh 62).
  - Sau `POST /api/meeting/:id/attend-meeting` 200: «Chạy phiếu» → `PUT /api/survey/run/:id` 200 khi
    phiên **còn Công bố** (chưa Bắt đầu) (ảnh 64, 65).
  - Phiếu Đang biểu quyết hiện cùng lúc ba nút **Đóng phiếu · Công bố · Xem kết quả** (ảnh 65).
- Màn chờ `thanh_vien` chưa xác nhận tham gia: mục «Phiếu lấy ý kiến» có phiếu Đang biểu quyết nhưng
  **không có nút** (ảnh 66).

### 1.6 Bổ sung từ `RESULT.json` (Jordan W5 #2, #64 — QA chọn 2026-10-08)

Các nhãn dưới đây đã có trong `RESULT.json` của chính lượt khảo sát này nhưng chưa được chép vào §1.1–§1.5.
Số trong ngoặc là chỉ số `steps[i]` (tên bước).

- **Quyền:** `thanh_vien` mở `/admin/surveys`, `/admin/votings` → `/auth/unauthorized`, tiêu đề trang
  «Không đủ quyền truy cập» (32 `trang-admin-surveys`, 33 `trang-admin-votings`). `chu_tri` ở `/admin/surveys`
  chỉ có «Làm mới · Tìm kiếm nâng cao», nút dòng chỉ «Xem» — không có Thêm mới / Xóa (36).
- **Form mẫu phiếu** (1 `mp-them-moi` … 12 `mp-sao-chep`): nút «Nhân bản · Xóa · Thêm vấn đề · Lưu · Hủy»; radio
  «Biểu quyết · Chọn 1 phương án · Chọn nhiều phương án»; loại Biểu quyết có 2 ô phương án khóa, placeholder
  «Phương án 1 / 2», giá trị «Đồng ý / Không đồng ý»; ô Tiêu đề `maxlength=256`; Lưu trống → dưới ô «Tiêu đề của
  mẫu không được để trống», «Nội dung biểu quyết không được để trống» (2); vấn đề Chọn 1 / Chọn nhiều trống phương án →
  «Nội dung phương án không được bỏ trống» (4, 5); nhãn vấn đề đổi thành «Vấn đề 1: <nội dung>» (3); Sao chép mở
  «Tạo mới mẫu phiếu biểu quyết» (12). Toast trùng tiêu đề chỉ quan sát ở luồng **Thêm mới** (9).
- **Popconfirm xóa:** mẫu «Xóa mẫu phiếu — Bạn có chắc chắn muốn xóa <tiêu đề>? Hủy · Xóa» (13); phiếu «Xóa phiếu —
  Bạn có chắc chắn muốn xóa <tiêu đề>? Hủy · Xóa» (28).
- **Lưới phiếu:** thanh công cụ «Làm mới · Thêm mới · Xóa · Tìm kiếm nâng cao» (15, 16); cột Nơi sử dụng có giá trị
  «Phiên họp / Nội dung: <tên nội dung>» trên dữ liệu có sẵn (15).
- **Tìm kiếm nâng cao** (16): thêm ô Người tạo (`creatorIds`), Nơi sử dụng (`useage`), Ngày tạo «Từ» – «Đến»
  (`createdTime`); hiện thêm nút «Xóa bộ lọc». Ô lọc Trạng thái (`statuses`) có ở lưới (15) — **chưa** quan sát chọn nhiều giá trị.
- **Form phiếu:** mở mới thì **không** radio thời gian nào được chọn, ô giờ / phút và ô thời điểm
  (`survey-datetime`, placeholder `DD/MM/YYYY HH:mm`) đều khóa (18); chọn radio thời điểm thì chỉ ô thời điểm mở (21);
  Lưu nháp trống có cả «Nội dung biểu quyết không được để trống» (18); ô Tiêu đề `maxlength=256` (17); thẻ đã chọn ở Người điều hành / người biểu quyết có «×» (21); bỏ
  trống thời điểm kết thúc → «Thời điểm kết thúc biểu quyết không được để trống» (21); thời lượng sai → «Thời gian biểu
  quyết không hợp lệ, vui lòng nhập số từ 1 đến 99999» (22); Lưu nháp trống → «Tiêu đề không được bỏ trống», «Người điều
  hành không được bỏ trống», «Người lấy biểu quyết…» (18); sửa phiếu Đang biểu quyết chỉ còn «Lưu · Hủy», không có
  Nhân bản / Thêm vấn đề (30).
- **Phiếu của tôi:** cột «Tiêu đề · Người tạo · Thời gian tạo · Nơi sử dụng · Vai trò · Trạng thái · Hành động»; Vai trò
  «Tham dự biểu quyết» (`thanh_vien`, 34) / «Điều hành» (`chu_tri`, 38); nút dòng `chu_tri` phiếu Đang biểu quyết
  «Xem kết quả · Xem phiếu» (38).
- **Modal Tham gia biểu quyết** (39, 40): «Thời gian bắt đầu biểu quyết», «Thời gian biểu quyết 1 giờ 0 phút»,
  «Thời gian còn lại 00:58:32» (đếm lùi), radio «Đồng ý · Không đồng ý», nút «Gửi phiếu · Hủy».
- **Xem chi tiết** (43): ô «Tìm theo tên người biểu quyết», «Lọc theo trạng thái», cột «STT · Người biểu quyết ·
  Trạng thái · Hành động», nút «Xem».
- **Tab phiếu ở form phiên** (51–57): tab «Nội dung phiên họp» (không phải «Nội dung»); lưới phiếu cột «Tiêu đề ·
  Người tạo · Thời gian tạo · Trạng thái · Hành động», nút dòng «Sao chép · Chỉnh sửa · Xóa» (57); thẻ ngăn kéo «Chọn từ
  danh sách phiếu» dạng «Thời gian chỉnh sửa: <ngày> - Người tạo: <tên>» (52).
- **Panel Quản trị / màn chờ** (61–65): tab «Phiếu biểu quyết» ở panel và mục menu «Phiếu lấy ý kiến» ở màn chờ đều có
  **hai bảng** cùng cột «Tiêu đề · Người tạo · Thời gian tạo · Trạng thái · Hành động» — bảng phiếu của phiên và bảng
  theo nội dung (ND1).

Vẫn **chưa** quan sát: góc nhìn `thanh_vien` / `chu_tri` với phiếu **Hoạt động**; nút biểu quyết ở màn chờ khi đã xác
nhận tham gia; toast của «Đóng phiếu» ở panel; khối phiếu bên trong nội dung ND1 ở form phiên.

## 2. Lệch spec / FAIL tiềm năng — chưa log bug (H-02, QA quyết)

| # | Quan sát | Spec | Ảnh / bằng chứng |
|---|---|---|---|
| 1 | Toast «Vui điền đầy đủ và chính xác thông tin…» thiếu «lòng» | QLPLYK_4 (đúng chính tả) | ảnh 19, 20 · `steps[18..19].toasts` |
| 2 | Toast «Công bố kết của của phiếu biểu quyết thành công» | QLPLYK_4 | `steps[47].toasts` |
| 3 | «Công bố» hiện ngay khi phiếu Đang biểu quyết (panel Quản trị) | TDHPBQ_19, QLPLYK_250: chỉ sau Kết thúc | ảnh 65 |
| 4 | Chưa xác nhận tham gia → ẩn hẳn nút, không cảnh báo | D-04 mục 3 · QLPLYK_240 · PLYKCT_57 · TDHPBQ_10 | ảnh 62, 66 · Q-HKG-184 |
| 5 | Người hỗ trợ nằm trong danh sách biểu quyết khi đồng bộ; Chủ trì, Thư ký vào «Người điều hành» | QLPLYK_74 «Người theo dõi» | ảnh 56 · Q-HKG-178 |
| 6 | Chạy / Kết thúc / Công bố không có hộp xác nhận | spec không nêu | `notes.plRunConfirm`, `endConfirm`, `pubConfirm` = null · Q-HKG-185 |
| 7 | Toast xóa mẫu «Xóa thành công» | MPLYK_77 «Đã xóa thành công» | ảnh 15 · Q-HKG-173 |

## 3. Chưa quan sát được

- Sau khi xóa phiên, dòng phiếu PGP ở `/admin/surveys` vẫn bắt đầu «Ph…» ở cột Nơi sử dụng
  (`cleanup.steps`) — chuỗi bị cắt nên **chưa xác nhận** phiếu đã về «Độc lập» (PBQCHPH_215).
- Phòng họp Đang diễn ra (L-02, ADO #7982), ủy quyền × phiếu, tài khoản chia quyền lẻ (Q-HKG-167),
  đơn vị / nhóm biểu quyết (Q-HKG-181), tệp đính kèm thật, tự kết thúc khi hết giờ.

## 4. Dùng cho

Blueprint `testcases/imeeting/blueprint_wave5_Phieu_20261008.md` — các lá gắn `[Observed KS 2026-10-08]`.
