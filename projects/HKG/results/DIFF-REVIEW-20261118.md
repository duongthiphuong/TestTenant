# Rà soát thay đổi HKG — 2026-11-18

## Dấu vân tay môi trường (E-02)

| | |
|---|---|
| URL dự kiến (README/account.md) | `https://imeeting.ddns.net` |
| URL script cũ (testproject.yml / w3-lib) | `https://hopkhonggiay.ddns.net` — **`/auth/login` = 404** |
| URL thực tế vào được | `https://imeeting.ddns.net` → OIDC `hopkhonggiay…/Account/Login` → `/admin` |
| Alias | `admin_A` (credential **docs/account.md**; `account.md` gốc SSO báo sai mật khẩu) |
| Bundle | `https://imeeting.ddns.net/assets/app-CCIf4sMQ.js` |
| Bundle ENV-GATE 30/10 | `hopkhonggiay…/assets/app-p79UlQF6.js` |
| Tenant UI login | hiện chữ `imeeting` trên form SSO |
| Mode | **read-only** — mở form/tab, **không Lưu / không tạo bản ghi** |
| Evidence | `results/diff-scan-imeeting-2026-11-18T09-27-12/` · `results/diff-deep-docs-2026-11-18T09-29-10/` |

**Baseline đối chiếu (không bịa UI cũ):** README §3–§4.2 · `nghiep-vu-tai-lieu-phien-hop-update22_10_26.md` · `D-78` · route `D-36` · ENV-GATE 30/10 · menu/form đã chạy QA trước đó.

**Giới hạn lượt này:** không vào được phiên đang diễn ra / màn chờ / ủy quyền / điểm danh vì OData Meetings trả **0 phiên**. Không chạy mutation. Không kết luận bug nghiệp vụ khi thiếu expected đã chốt.

---

## Bảng thay đổi

| STT | Module | Chức năng | Phiên bản cũ (baseline tài liệu/QA) | Hiện tại (đo 18/11) | Loại | Đánh giá |
|---|---|---|---|---|---|---|
| 1 | Môi trường | Entry URL / đăng nhập | QA chạy trên `hopkhonggiay.ddns.net` (D-77, ENV-GATE 30/10); README cũng ghi `imeeting.ddns.net` | `hopkhonggiay…/auth/login` → **404**; vào app qua **`imeeting.ddns.net`** | CHANGE | Cần cập nhật `testproject.yml` / `w3-lib` + regression cổng đăng nhập |
| 2 | Môi trường | Bundle FE | `app-p79UlQF6.js` (30/10) | `app-CCIf4sMQ.js` | CHANGE | Cần smoke lại selector/automation |
| 3 | Môi trường | Credential `admin_A` | Hai file account lệch nhau | `account.md` gốc **sai mật khẩu SSO**; `docs/account.md` **OK**; `chu_tri` OK từ `account.md` | BUG / CHANGE | Đồng bộ secret cục bộ; không commit |
| 4 | Tài liệu phiên | Cấu trúc tài liệu | Cây **Chủ đề** → file (README §4.2 cũ) | Cây **Nhóm** → file; có **Tài liệu chung**; **Tự động duyệt tài liệu** (mặc định bật) | CHANGE | Khớp D-78; regression TLC/TLT/QTP + phân quyền nhóm |
| 5 | Tài liệu phiên | Thêm chủ đề / hạn truy cập / công khai / chuẩn bị sau công bố | Có trên mô hình cũ | **Không thấy** trên tab Tài liệu + Cấu hình nâng cao (probe) | REMOVE | Xác nhận D-78; case còn assert mục này phải retire/sửa |
| 6 | Tài liệu phiên | Nhóm tài liệu / Tài liệu chung | Spec mới 22/10; QA chốt D-78 | UI có **Nhóm tài liệu**, **Tài liệu chung**, nút thêm nhóm | NEW/CHANGE | Kiểm tạo/đổi tên/xóa nhóm, đồng bộ, upload |
| 7 | Tạo phiên | Form tạo mới | Form modal/collapse (survey cũ) | **Full-page** 6 tab: Thông tin · Nội dung · Tài liệu · Phiếu · Sơ đồ · Xem trước; nút Lưu / Gửi Duyệt / **Công bố** / Đóng | UI / CHANGE | Regression TSP/VDP + layout mới |
| 8 | Tạo phiên | Cấu hình nâng cao | Có thể gồm công tắc chuẩn bị TL sau công bố | Chỉ thấy **Giấy mời** + **Gửi Email thông báo** khi công bố | CHANGE / REMOVE | Kiểm thông báo; xác nhận hết công tắc cũ |
| 9 | Menu | Lịch | Có lịch cá nhân + lịch đơn vị (README §3) | Menu: **Lịch họp của tôi** (`/admin/meetings/scheduler`). Route `/admin/meetings/scheduler-organization` vẫn mở được nhưng **không thấy trên menu** | CHANGE / UNKNOWN | Hỏi BA: lịch đơn vị còn trong phạm vi không |
| 10 | Menu | QL lịch đơn vị | Route `/admin/organization-unit-calendar-managers` (D-36) | **Not found** | REMOVE / UNKNOWN | Hỏi đã chuyển chỗ hay bỏ |
| 11 | Menu | Tải ứng dụng | `/admin/download-app` (D-36) | **Not found** | REMOVE / UNKNOWN | Hỏi còn APK download trong app không |
| 12 | Phiếu | Route phiếu | Từng có path dưới meetings + votings (lịch sử TC) | Phiếu sống ở **`/admin/votings`**, `/votings/surveys`, `/votings/my`. Path `/admin/meetings/opinion-tickets*` → **Not found** | CHANGE | Cập nhật TC/automation path |
| 13 | Thư viện | Route thư viện | `/admin/document-library` và biến thể meetings | **`/admin/document-library` OK**; `/admin/meetings/document-library` → Not found | CHANGE | Giữ path root |
| 14 | Thư viện | Thao tác | CRUD thư viện | Có: Thư mục mới · Tải lên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ | OBS | Smoke quyền thư viện |
| 15 | Quản trị HT | Identity | Users/Roles/OU… | Menu **Quản trị hệ thống**: Người dùng · Vai trò · Đơn vị · Nhóm tổng hợp · Biểu mẫu · Thông tin tenant | OBS / UNKNOWN | So với trước: «Biểu mẫu» / «Nhóm tổng hợp» — chưa có baseline đủ để chốt NEW |
| 16 | Dữ liệu | Danh sách phiên | Trước có fixture QA-AUTOTEST-FIX-* | OData Meetings **count=0** — không còn phiên để soi trong-phiên | CHANGE / UNKNOWN | Hỏi DB reset? Cần seed lại fixture trước regression trong phòng |
| 17 | Trong phiên / Màn chờ / Ủy quyền / Điểm danh | Luồng runtime | Đã có bộ TC wave 2–7 | **Chưa đo được** (không có phiên) | UNKNOWN | Blocked cho tới khi có dữ liệu / được phép seed |

---

## Tổng kết

| Mục | Số / Nội dung |
|---|---|
| Module đã mở trên UI | **16 path** khảo sát + **15 href menu** đi theo sidebar |
| Module/menu còn dùng rõ | Trang chủ · Phiên họp · Loại · Phòng · Khách mời · Lịch của tôi · Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện · Identity |
| NEW / CHANGE nghiệp vụ rõ | Nhóm tài liệu + Tài liệu chung + Tự động duyệt; form tạo phiên 6 tab; entry URL imeeting; bundle mới |
| REMOVE / không còn thấy | Chủ đề / Hạn truy cập / Công khai TL / Chuẩn bị sau công bố; route opinion dưới meetings; library dưới meetings; download-app; cal-managers (not found) |
| BUG đo được (môi trường/tooling) | `account.md` gốc admin sai SSO; runner còn trỏ `hopkhonggiay/auth/login` 404 |
| Cần Regression ưu tiên | Đăng nhập/OIDC · CRUD danh mục · **Tài liệu theo nhóm (D-78)** · Form tạo/sửa phiên tab mới · Phiếu `/admin/votings/*` · Thư viện |
| Chưa xác minh | Trong phiên · màn chờ · ủy quyền · điểm danh · lịch đơn vị trên menu · phân quyền đủ 10 vai trò · mobile APK |

## Câu hỏi cần Phuong / BA chốt

1. Target chính thức từ nay là **`imeeting.ddns.net`** — được phép sửa `testproject.yml` + `w3-lib` và đồng bộ `account.md` (admin) theo bản docs không?
2. DB phiên **0 record** là reset có chủ đích sau deploy không? Được seed lại fixture `QA-AUTOTEST-FIX-*` không?
3. **Lịch đơn vị**, **QL lịch đơn vị**, **Tải ứng dụng** — bỏ hẳn, ẩn menu, hay đổi chỗ?
4. Ngoài gói **nhóm tài liệu**, đợt dev này còn changelog module nào nữa không?

## Việc chưa làm (cố ý)

- Không Lưu / không tạo phiên (theo yêu cầu không ảnh hưởng môi trường).
- Không log bug ADO (H-02) — các mục BUG ở trên là phát hiện môi trường/tooling, chờ QA xác nhận.
- Chưa sửa README §4.2 trong lượt này — chờ câu trả lời (1).

---

## Bổ sung: đối chiếu `nghiep-vu-tai-lieu-phien-hop-update22_10_26.md` ↔ UI 18/11

Nguồn UI: tab **Tài liệu** form *Tạo mới phiên họp* (không Lưu) · `results/diff-deep-docs-2026-11-18T09-29-10/tab-tailieu.png` · `DEEP.json`.  
Chưa mở popup cấu hình từng nhóm · chưa thêm nội dung · chưa vào Quản trị / màn chờ / mobile (DB 0 phiên).

### Ký hiệu

| Ký hiệu | Nghĩa |
|---|---|
| KHỚP | Spec yêu cầu và UI đã thấy |
| LỆCH | Spec nói A, UI thấy khác hoặc thiếu trên đúng chỗ spec mô tả |
| CHƯA ĐO | Spec có, lượt này chưa thao tác tới chỗ đó |
| ĐÚNG VẮNG | Spec bảo bỏ; UI cũng không còn — khớp |

### Bảng đối chiếu

| # | Mục trong file 22/10 | Spec | UI đo được | Kết luận |
|---|---|---|---|---|
| A1 | Bỏ tầng **Chủ đề** / Thêm chủ đề | Không còn | Không thấy «Chủ đề», «Thêm chủ đề» | **ĐÚNG VẮNG** |
| A2 | Bỏ **Hạn truy cập** | Không còn | Không thấy | **ĐÚNG VẮNG** |
| A3 | Bỏ **Công khai / Không công khai** | Không còn | Không thấy | **ĐÚNG VẮNG** |
| A4 | Bỏ **Chuẩn bị tài liệu sau khi công bố** (cấu hình nâng cao) | Không còn | Cấu hình nâng cao chỉ còn Giấy mời + Gửi Email thông báo | **ĐÚNG VẮNG** |
| A5 | Cây **Phiên → Nhóm → File** | Có | Có «Nhóm tài liệu», «Danh sách nhóm», «Tài liệu chung» dưới «Phiên họp» | **KHỚP** |
| A6 | Nhóm gốc **Tài liệu chung** tạo sẵn khi tạo phiên | Có ngay | Form nháp đã có «Tài liệu chung» · 1 nhóm · 0 tài liệu | **KHỚP** |
| A7 | Công tắc **Tự động duyệt** cấp phiên | Có trên tab TL phiên | Có «Tự động duyệt tài liệu» · **Đang bật** mặc định | **KHỚP** (chưa đo tắt → Chờ duyệt) |
| A8 | Thêm file vào nhóm gốc / thư viện cá nhân | Có | Empty state: «Tải tệp từ máy tính hoặc chọn… thư viện cá nhân» | **KHỚP** (chưa upload thật) |
| A9 | Nút **Thêm nhóm tài liệu** (chữ) | Có nhãn/nút thêm nhóm | Text DOM **không** có chuỗi «Thêm nhóm tài liệu»; ảnh có nút **«+»** cạnh «Nhóm tài liệu» | **LỆCH nhãn / CHƯA ĐO** — chưa bấm «+» để xác nhận tạo nhóm |
| A10 | **Người duyệt tài liệu chung** trên tab TL phiên | Có ô khai báo | **Không thấy** trên tab Tài liệu đang mở | **LỆCH hoặc ẩn chỗ khác** — cần hỏi / đào thêm |
| A11 | **Cá nhân / đơn vị chuẩn bị** (chung phiên) | Có | **Không thấy** trên tab Tài liệu | **LỆCH hoặc ẩn chỗ khác** |
| A12 | Công tắc **Đồng bộ từ phiên họp** trên nhóm (mặc định bật) | Có khi cấu hình nhóm | **Không thấy** trên view mặc định nhóm gốc | **CHƯA ĐO** — có thể nằm trong cấu hình nhóm (chưa mở) |
| A13 | **Người truy cập** khi đồng bộ tắt | Có | Không thấy trên view mặc định | **CHƯA ĐO** |
| A14 | Chuẩn bị / quyền **cấp nhóm** | Có | Không thấy | **CHƯA ĐO** |
| A15 | Tài liệu **nội dung** độc lập + nhóm gốc riêng khi tạo ND | Có | Tab «Nội dung phiên họp» chỉ placeholder «Không bắt buộc – có thể bổ sung sau» — **chưa có ND** nên chưa có TL nội dung | **CHƯA ĐO** (cần thêm ND, có thể phải Lưu) |
| A16 | Tự động duyệt **riêng từng nội dung** | Có | Chưa có ND | **CHƯA ĐO** |
| A17 | Đổi tên / không xóa nhóm gốc | Được đổi tên; không xóa | Chưa thao tác | **CHƯA ĐO** |
| A18 | Xóa nhóm user → xóa file, không chuyển về gốc | Có | Chưa tạo nhóm phụ | **CHƯA ĐO** |
| A19 | Trùng tên nhóm trong cùng phạm vi | Chặn | Chưa tạo | **CHƯA ĐO** |
| A20 | Quản trị phiên — cây Nhóm→File, duyệt/từ chối, thống kê | Có | Không vào được (0 phiên) | **CHƯA ĐO** |
| A21 | Màn chờ / Tham dự / Mobile — chỉ nhóm được xem + file đã duyệt | Có | Chưa đo | **CHƯA ĐO** |
| A22 | Tài liệu cá nhân gửi duyệt chọn **nhóm** (không chủ đề) | Có | Chưa đo | **CHƯA ĐO** |
| A23 | Upload được ở nháp / chờ duyệt / công bố / đang họp | Có | Chưa upload | **CHƯA ĐO** |
| A24 | Thông báo duyệt/chuẩn bị trước & sau công bố | Có | Chưa đo | **CHƯA ĐO** |

### Tóm tắt so với file 22/10

| Nhóm | Kết quả |
|---|---|
| Phần **đã lược bỏ** (chủ đề, hạn, công khai, chuẩn bị sau CB) | UI **khớp** — không còn |
| Lõi cây **Nhóm / Tài liệu chung / Tự động duyệt phiên** | UI **khớp** hướng spec |
| Khai báo quyền trên tab TL phiên (duyệt chung, chuẩn bị chung) | Spec có · **UI form tạo mới chưa thấy** → lệch hoặc dời chỗ |
| Cấu hình từng nhóm (đồng bộ, người truy cập, chuẩn bị nhóm) | **Chưa mở** — không kết luận thiếu |
| Tài liệu theo **nội dung** + mọi màn sau công bố / trong phòng | **Chưa đo** (thiếu ND / thiếu phiên) |

### Điểm cần hỏi thêm (chỉ phần tài liệu)

1. **Người duyệt tài liệu chung** và **người chuẩn bị chung** — còn trên tab Tài liệu phiên không, hay đã chuyển sang «Chi tiết thành phần» / chỗ khác?
2. Nút thêm nhóm chỉ còn icon **«+»** (không chữ «Thêm nhóm tài liệu») — chấp nhận theo UI mới?
3. Cho phép **Lưu nháp + thêm 1 nội dung** (prefix `QA-AUTOTEST`, dọn sau) để đo TL cấp nội dung và cấu hình nhóm không?
