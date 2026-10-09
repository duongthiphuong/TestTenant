# Charter Exploratory — wave 6 (Giấy mời & Email · Sơ đồ chỗ ngồi · Kết luận · Thư viện tài liệu)

> Lấy từ blueprint wave 6 §9 (`blueprint_wave6_GiayMoi-SoDo-KetLuan-ThuVien_20261008.md`), khảo sát UI 2026-10-08 hai lượt (`results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md`) và review Jordan W6 (`JORDAN-REVIEW_wave6_20261008.md`), viết theo định dạng SBTM (`techniques.md`). QA ủy quyền bỏ cổng duyệt cho wave này (D-30). Dữ liệu tạo mới mang tiền tố `QA-AUTOTEST ET-W6-<mã> <RUN_ID>` (hậu tố đứng sau `<RUN_ID>` — R-54) và phải dọn hết khi kết thúc session (D-01/D-02): phiên theo `DON_PHIEN`, phòng họp tự tạo theo `DON_PHG` (`tc-data/sdc-chung.js`), kết luận theo `DON_KL` (`tc-data/kl-chung.js`), thư mục / tệp thư viện theo `DON_THU_VIEN` (`tc-data/_w6.js`) — giấy mời «Thêm vào thư viện cá nhân» cũng nằm ở đó. Còn sót → `CLEANUP_FAILED`, báo QA.
>
> Tài khoản dùng alias (D-04). Biết trước khi chạy — **đừng tính là phát hiện mới**: toast «Không thể tải danh sách biểu mẫu» khi mở tab Kết luận (HKG_KL_09); nhãn «Thư kí» sai chính tả ở sơ đồ (HKG_SDC_15, D-29); «Quản lý phòng họp» mở form «Thêm mới» (HKG_SDC_26); `thanh_vien` thấy «Duyệt» / «Hủy duyệt» ở Thư viện (HKG_TVT_03); màn chờ mở lần 2 không còn giấy mời (HKG_GME_93); nhãn trình soạn giấy mời tiếng Anh (HKG_GME_15); **L-02** Bắt đầu phiên không chạy. Mở F12 › Network, tick «Preserve log» **trước** thao tác (R-17); phát lại request bằng «Copy as fetch» (R-72).
>
> **Cấm:** Lưu phiên khi «Gửi Email» đang Bật (gửi mail thật — Q-HKG-25, Q-HKG-91); Lưu popup «Quản lý phòng họp» trên phòng dùng chung; xóa / đổi tên / chia sẻ tệp không mang tiền tố `QA-AUTOTEST`.

## ET-W6-GME · Giấy mời — trình soạn, tải lên, màn chờ · 45 phút
- **Khám phá:** khối «Giấy mời» ở form «Cập nhật phiên họp» (phiên Công bố): «Tạo mới giấy mời» (trình soạn, «Mở biểu mẫu», «Cập nhật thông tin», «Xuất PDF»), «Tải lên giấy mời» (modal, «File chờ xác nhận»), thao tác dòng (Sửa tên · Sửa · Thêm vào thư viện cá nhân · Xem · Tải xuống · Xóa); mục giấy mời ở màn chờ của `thanh_vien`
- **Bằng cách:** `admin_A` dựng `QA-AUTOTEST ET-W6-GME <RUN_ID> Phiên` Công bố → tạo 2 giấy mời (soạn + tải lên) → sửa nội dung một giấy mời rồi **Đóng form không Lưu**, mở lại xem còn không → «Thêm vào thư viện cá nhân» rồi xóa giấy mời ở phiên, xem bản ở thư viện còn không → `thanh_vien` mở màn chờ, F5, mở lần 2, mở ở tab khác → đổi tên giấy mời khi `thanh_vien` đang xem
- **Để phát hiện:** sửa nội dung có hiệu lực trước khi Lưu phiên (Q-HKG-192), bản thư viện bị xóa theo, màn chờ mất giấy mời, tên trùng / rỗng / chỉ khoảng trắng lọt qua, tệp `.ppt` / `.xls` lệch spec
- **Không đụng:** công tắc «Gửi Email» (không Lưu khi Bật), SMS, lane security

## ET-W6-SDC · Sơ đồ chỗ ngồi — xếp chỗ khi thành phần đổi · 45 phút
- **Khám phá:** tab «Sơ đồ chỗ ngồi» ở form phiên, popup «Sắp xếp chỗ ngồi» (thống kê Tổng / Đã xếp / Chưa xếp, «Chọn sơ đồ phòng họp», «Danh sách chưa xếp chỗ», ô tìm, bộ lọc vai trò), nút «Sơ đồ chỗ ngồi» ở panel Thành phần tham dự trong phòng
- **Bằng cách:** `admin_A` tạo phòng `QA-AUTOTEST ET-W6-SDC <RUN_ID> Phòng` có ảnh sơ đồ → dựng phiên dùng phòng đó, xếp đủ chỗ, Lưu → gỡ một thành phần khỏi phiên, thêm một người mới, đổi Địa điểm sang phòng khác rồi đổi lại → mở lại sơ đồ sau mỗi bước → kéo avatar ra mép ảnh / chồng lên nhau → đổi ảnh sơ đồ của phòng
- **Để phát hiện:** avatar mồ côi của người đã gỡ, thống kê lệch, mất chỗ đã xếp khi đổi ảnh / địa điểm (khách từng ghi Fail — HKG_SDC_93), người ủy quyền hiện sai (Q-HKG-203)
- **Không đụng:** phòng họp dùng chung (không Lưu popup Quản lý phòng họp), ảnh > 50MB lên server dùng chung

## ET-W6-KL · Kết luận trong phòng họp · 30 phút
- **Khám phá:** panel Điều hành › tab «Kết luận»: ô «Nhập kết luận...», select «Nội dung: …», ô «Tìm kiếm kết luận», «Tạo văn bản kết luận», thao tác dòng
- **Bằng cách:** `admin_A` dựng `QA-AUTOTEST ET-W6-KL <RUN_ID> Phiên` Công bố có ND1, ND2 → `chu_tri` vào phòng, tạo kết luận cho từng nội dung, đổi select nội dung qua lại khi đang gõ dở → `thu_ky` mở song song, sửa / xóa kết luận do `chu_tri` tạo → `thanh_vien`, `ho_tro` xem tab (Q-HKG-208) → tìm với ký tự đặc biệt, chuỗi dài
- **Để phát hiện:** kết luận gắn nhầm nội dung, chữ gõ dở bị mất / lẫn sang nội dung khác, người không có quyền sửa / xóa được, danh sách không đồng bộ giữa hai cửa sổ, toast lỗi biểu mẫu
- **Không đụng:** tạo công việc / giao việc (chưa ưu tiên), lane security

## ET-W6-TVT · Thư viện tài liệu — quyền và luồng chia sẻ · 45 phút
- **Khám phá:** `/admin/document-library` (Syncfusion FileManager): Thư viện cá nhân / dùng chung, Thư mục mới, Tải lên, Đổi tên, Xóa, Chia sẻ tài liệu, Đưa vào thư viện chung, Duyệt / Hủy duyệt, Chi tiết, tìm kiếm, cây trái
- **Bằng cách:** `admin_A` tạo thư mục `QA-AUTOTEST ET-W6-TVT <RUN_ID> TM`, tải lên 2–3 tệp mẫu (`shared/upload-fixtures`) → chia sẻ cho `thanh_vien` → «Đưa vào thư viện chung» → `thanh_vien` (cửa sổ ẩn danh) thử đổi tên / xóa / Duyệt tệp người khác → `admin_A` xóa bản gốc, xem bản chia sẻ / bản chung còn không → F5, Back giữa các thư mục
- **Để phát hiện:** người không phải chủ sửa / xóa / duyệt được (Q-HKG-210, 211), bản sao mồ côi sau khi xóa gốc, dialog báo «đã hủy» thay vì báo chặn, cây trái không điều hướng
- **Không đụng:** tệp / thư mục không mang tiền tố `QA-AUTOTEST`, tệp lớn hàng loạt lên server dùng chung, lane security

---

## Phiếu session (điền khi chạy)

| Charter | Ngày | Tester | Thời lượng thực tế | Đã làm | Phát hiện (bug / câu hỏi) | Dữ liệu đã dọn |
|---|---|---|---|---|---|---|
| ET-W6-GME | | | | | | |
| ET-W6-SDC | | | | | | |
| ET-W6-KL | | | | | | |
| ET-W6-TVT | | | | | | |

Mỗi charter: dọn phiên, phòng, kết luận và tệp thư viện ngay sau session (D-01, D-02); phát hiện mới ghi thành TC đề xuất vào CASE-LIST + LESSONS.
