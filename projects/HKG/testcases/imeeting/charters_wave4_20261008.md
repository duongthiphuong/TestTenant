# Charter Exploratory — wave 4 (Tài liệu: Chủ đề & duyệt · Tệp & nhóm · Quản trị phiên · Trong phiên · Ghi chú & Tài liệu cá nhân)

> Lấy từ blueprint wave 4 §12 (`blueprint_wave4_TaiLieu_20261007.md`), khảo sát UI 2026-10-08 (`results/survey-wave4-2026-10-08T04-29-23/BAO-CAO-KHAO-SAT.md`) và review Jordan W4 (`JORDAN-REVIEW_wave4_20261008.md`), viết theo định dạng SBTM (`techniques.md`). Dữ liệu tạo mới mang tiền tố `QA-AUTOTEST ET-W4-<mã> <RUN_ID>` (hậu tố, nếu có, đứng sau `<RUN_ID>` — R-54) và phải dọn hết khi kết thúc phiên (D-01/D-02): phiên theo `SC` / `SC3_CHAY`, **Tài liệu cá nhân và Thư viện cá nhân theo `DON_CN` / `DON_TV`** (`tc-data/_w4.js`) — không mất theo phiên; còn sót → `CLEANUP_FAILED`, không xóa phiên trước khi báo QA.
>
> Tài khoản dùng alias (D-04). Biết trước khi chạy: **tài liệu tải ở form phiên Công bố mất sau Lưu** (FAIL tiềm năng, chưa log bug — đừng tính là phát hiện mới); **L-01** Duyệt / Từ chối không tác dụng; **L-02** Bắt đầu phiên không chạy nên `thanh_vien` chưa vào được phòng — charter cần phòng họp dùng `chu_tri` trên phiên Công bố. API xác thực bằng header `Authorization: Bearer`.

## ET-W4-TLC · Tab Tài liệu form phiên — chủ đề, người duyệt, chuẩn bị, truy cập, công tắc · 30 phút
- **Khám phá:** tab «Tài liệu» của form «Thêm mới / Cập nhật phiên họp»: «Thêm chủ đề» (tên mặc định «Chủ đề chưa đặt tên»), «Tự động duyệt», «Người duyệt tài liệu của chủ đề», «Cá nhân/ Đơn vị chuẩn bị», «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu», «Đồng bộ từ phiên họp»
- **Bằng cách:** `admin_A` dựng phiên `QA-AUTOTEST ET-W4-TLC <RUN_ID>` → bật / tắt Tự động duyệt và Đồng bộ theo nhiều thứ tự, chuyển tab giữa chừng rồi quay lại → Lưu, mở lại so sánh → đổi người duyệt sau khi đã có tài liệu Chờ duyệt (ý tưởng phát sinh lúc sinh case, chưa thành TC) → hai chủ đề cùng tên mặc định
- **Để phát hiện:** tài liệu «lọt» trạng thái, người truy cập không đồng bộ, dữ liệu mất khi chuyển tab / mở lại, nhãn lệch spec, chủ đề trùng tên lưu được
- **Không đụng:** duyệt thật ở panel (thuộc ET-W4-QTP), lane security

## ET-W4-TLT · Upload, nhóm, hạn truy cập trong form phiên · 30 phút
- **Khám phá:** popup «Thêm tài liệu» (vùng kéo thả, «Chọn từ thư viện tài liệu», khối «File chờ xác nhận»), popup «Nhóm tài liệu», nút hàng «Đổi tên · Xem file · Thêm hành động», «Hạn truy cập»
- **Bằng cách:** kéo thả file từ hệ điều hành, upload khi đang đổi chủ đề, Đóng form khi đã gắn file (ý tưởng phát sinh), đổi Hạn truy cập sau Công bố; DevTools Network (R-17) xem `POST /api/FileTopics/uploadAttachmentBlob` và `PUT /api/meeting-config/<id>` để tìm vì sao file mất sau Lưu (đối chiếu Bản nháp với Công bố); thử polyglot JPG và file nội dung HTML mang đuôi `.pdf` (ý tưởng phát sinh, dữ liệu thăm dò K-02)
- **Để phát hiện:** 5xx / stack trace khi file bị chặn, nút bị overlay che, file mồ côi trong thư viện sau khi xóa, body `PUT` thiếu danh sách file, file độc hại lọt qua kiểm đuôi
- **Không đụng:** file > 100MB lên server dùng chung, comment PDF, lane security (polyglot chỉ quan sát nhận / chặn ở UI)

## ET-W4-QTP · Panel Quản trị (3 tab) — vòng duyệt và bộ đếm · 60 phút
- **Khám phá:** panel Quản trị `/admin/meetings?administrationMeetingId=…` của `chu_tri` trên `QA-AUTOTEST ET-W4-QTP <RUN_ID>`: tab Tài liệu (thanh công cụ «Duyệt · Từ chối», «Lọc theo thành phần chuẩn bị», bộ đếm), tab Thành phần (bộ đếm «Tham gia / Vắng mặt / Chưa phản hồi»), tab Phiếu
- **Bằng cách:** đổi vai trò liên tục khi tài liệu đi qua Chờ duyệt → Đã duyệt / Bị từ chối → duyệt lại / xóa; mở song song panel và màn chờ / phòng của người khác; lọc + tìm rồi duyệt hàng loạt trên tập đang lọc; thử gửi duyệt từ «Tài liệu cá nhân» rồi soi panel (ý tưởng phát sinh)
- **Để phát hiện:** bộ đếm lệch số dòng, dòng ma (L-01), duyệt hàng loạt ăn dòng bị lọc ẩn, tài liệu Chờ duyệt / Bị từ chối lộ ra người dự, panel thiếu ô tìm theo tiêu đề (ghi lại để hỏi BA)
- **Không đụng:** tab Phiếu (wave 5), Bắt đầu / Kết thúc phiên, fixture `QA-AUTOTEST-FIX-QC*`

## ET-W4-TLP · Panel Tài liệu trong phòng + mục tài liệu ở màn chờ · 45 phút
- **Khám phá:** panel Tài liệu trong phòng (tab «Phiên họp / Cá nhân», «Thêm chủ đề», «Thêm hành động») và mục «Tài liệu phiên họp» ở màn chờ
- **Bằng cách:** `chu_tri` vào phòng khi phiên còn Công bố (Observed) cùng `thanh_vien` ở màn chờ; đổi trạng thái tài liệu khi bên kia đang mở panel; trình xem X / Esc / bấm ngoài / < >; đổi kích thước cửa sổ khi panel mở; nếu L-02 đã được sửa thì lặp lại với `thanh_vien` trong phòng
- **Để phát hiện:** panel không làm mới, trình xem treo, control bị overlay che, chữ khác report, tài liệu chưa duyệt lộ ra người xem
- **Không đụng:** lane security, tải nặng

## ET-W4-GCN · Tài liệu cá nhân, Ghi chú trong phòng và màn chờ · 45 phút
- **Khám phá:** Tài liệu cá nhân (màn chờ «Tài liệu cá nhân», trong phòng tab «Cá nhân»), panel Ghi chú («Gửi ghi chú»)
- **Bằng cách:** tìm lối vào Tài liệu cá nhân thật ở `thanh_vien` (Q-HKG-165); mở 2 tab cùng phòng rồi sửa ghi chú ở một tab; chú thích PDF rồi xóa tài liệu gốc; tìm với từ khóa «CNx» (ý tưởng phát sinh); tạo nhóm «Nhóm tài liệu mới» rồi kiểm có dọn được theo tên thật không
- **Để phát hiện:** ghi chú lệch giữa hai tab, ghi chú mồ côi, tài liệu cá nhân lệch trạng thái với phiên, nhóm không tiền tố không dọn được
- **Không đụng:** lane security, dữ liệu không có tiền tố `QA-AUTOTEST`

---

## Phiếu phiên (điền khi chạy)

| Charter | Ngày | Tester | Thời lượng thực tế | Đã làm | Phát hiện (bug / câu hỏi) | Dữ liệu đã dọn |
|---|---|---|---|---|---|---|
| ET-W4-TLC | | | | | | |
| ET-W4-TLT | | | | | | |
| ET-W4-QTP | | | | | | |
| ET-W4-TLP | | | | | | |
| ET-W4-GCN | | | | | | |

Mỗi charter: dọn phiên, Tài liệu cá nhân và file thư viện ngay sau session (D-01, D-02); phát hiện mới ghi thành TC đề xuất vào CASE-LIST + LESSONS.
