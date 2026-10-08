# Charter Exploratory — wave 3 (Người tham dự: Màn chờ · Ủy quyền · Trong phiên — Điều hành, Diễn biến)

> Lấy từ blueprint wave 3 (`blueprint_wave3_ThamDu_20261007.md`) và review Jordan W3 (#26, #49 — `JORDAN-REVIEW_wave3_20261007.md`), viết theo định dạng SBTM (`techniques.md`). Dữ liệu tạo mới mang tiền tố `QA-AUTOTEST ET-W3-<mã> <RUN_ID>` (hậu tố, nếu có, đứng sau `<RUN_ID>` — R-54) và phải dọn hết khi kết thúc phiên (D-01/D-02). Phiên chưa Bắt đầu dọn theo `SC` trong `tc-data/_w2.js`; phiên đã Bắt đầu dọn theo `SC3_CHAY` trong `tc-data/_w3.js` (chủ trì «Kết thúc phiên họp» trước) — đường dọn phiên đã chạy **chưa được chứng minh — Q-HKG-106**.
>
> Tài khoản dùng alias (D-04). `quan_ly` là QL lịch «Phòng Công nghệ thông tin» theo D-26 — kiểm đã gán trước khi chạy ET-W3-UQ.

## ET-W3-MC · 3 vai trò đổi qua lại Xác nhận ↔ Báo vắng ↔ Ủy quyền, đối chiếu bộ đếm ở chủ trì · 30 phút
- **Khám phá:** màn chờ `/admin/scheduler?meetingId=…` khi `thanh_vien`, `thu_ky`, `ho_tro` đổi phản hồi qua lại nhiều lượt, trong lúc `chu_tri` đang mở mục Thành phần tham dự và popup chi tiết
- **Bằng cách:** dựng 1 phiên `QA-AUTOTEST ET-W3-MC <RUN_ID>` Công bố, có 2 nội dung và 1 đơn vị «Phòng Công nghệ thông tin» → 3 cửa sổ ẩn danh cho 3 vai, cửa sổ chính `chu_tri` → mỗi vai lần lượt Xác nhận → Báo vắng (có lý do) → Xác nhận lại → Ủy quyền rồi hủy ủy quyền; sau mỗi bước đọc bộ đếm, bộ lọc «Tham gia / Vắng mặt / Chưa phản hồi» và popup chi tiết ở `chu_tri` (Làm mới và không Làm mới); đối chiếu Lịch họp cá nhân của chính vai đó
- **Để phát hiện:** bộ đếm lệch danh sách, trạng thái cũ sau khi đổi, lý do vắng còn hiện sau khi Xác nhận lại, ủy quyền không bị hủy khi Xác nhận, lịch cá nhân không đổi theo, đơn vị bị tính theo đầu người
- **Không đụng:** phiên không mang tiền tố QA-AUTOTEST; không Bắt đầu phiên (màn chờ chỉ áp phiên Công bố)

## ET-W3-UQ · Chuỗi ủy quyền A → B → C, đổi / hủy giữa chừng, phiên chuyển Đang diễn ra · 40 phút
- **Khám phá:** panel «Ủy quyền thay mặt» và màn chờ của người nhận khi ủy quyền được tạo, đổi người nhận, hủy, Đồng ý / Từ chối theo nhiều thứ tự, kể cả khi phiên chuyển từ Công bố sang Đang diễn ra
- **Bằng cách:** dựng phiên `QA-AUTOTEST ET-W3-UQ <RUN_ID>` Công bố → `thanh_vien` ủy quyền cho `nguoi_uy_quyen` → người nhận ủy quyền tiếp cho người thứ ba (Q-HKG-121) → `thanh_vien` đổi người nhận / hủy khi người nhận đang mở popup Đồng ý → `chu_tri` Bắt đầu phiên giữa lúc ủy quyền còn chờ phản hồi; quan sát Lịch họp cá nhân và nút «Tham gia phiên họp» của từng người. Thêm hai hướng rút từ review Jordan W3: (1) **trạng thái đơn vị theo người đại diện** — đại diện đơn vị Xác nhận / Báo vắng / Ủy quyền rồi soi trạng thái đơn vị ở `chu_tri` và ở thành viên khác của đơn vị (Q-HKG-122); (2) **người nhận đang giữ vai khác trong cùng phiên** — ủy quyền cho `thu_ky` / `ho_tro` rồi xem vai nào thắng ở màn chờ và trong phòng
- **Để phát hiện:** ủy quyền vòng tròn hoặc nhiều tầng không bị chặn, người nhận vẫn vào phòng sau khi bị hủy, ủy quyền «treo» sau khi phiên Bắt đầu, một người mang hai vai, trạng thái đơn vị lệch giữa các màn, bộ đếm tính trùng
- **Không đụng:** cấu hình QL lịch đơn vị ngoài «Phòng Công nghệ thông tin» (D-26); không chạy khi chưa xác nhận `quan_ly` đã được gán

## ET-W3-DHP · Phiên 2 nội dung, 4 vai trò đồng thời: bắt đầu/kết thúc, gia hạn, điểm danh, thêm/xóa thành phần · 45 phút
- **Khám phá:** phòng họp khi `chu_tri`, `thu_ky`, `thanh_vien`, `ho_tro` thao tác cùng lúc trên panel Điều hành, Điểm danh và Thành phần
- **Bằng cách:** dựng phiên `QA-AUTOTEST ET-W3-DHP <RUN_ID>` có 2 nội dung, đủ 4 vai Xác nhận trước giờ bắt đầu (`XN_TRUOC`) → Bắt đầu phiên → bắt đầu / kết thúc nội dung theo thứ tự đảo → gia hạn phiên khi `quan_ly` đang có yêu cầu duyệt khác → điểm danh xen kẽ (chủ trì đánh dấu trong lúc thành viên rời / vào lại phòng) → thêm / xóa thành phần trong phòng rồi xem màn của người vừa bị xóa → kết thúc phiên khi nội dung còn đang chạy
- **Để phát hiện:** nút điều hành hiện sai vai, trạng thái nội dung lệch giữa các cửa sổ, giờ kết thúc mới không lan sang màn khác, điểm danh ghi đè im lặng, người bị xóa vẫn ở trong phòng, phiên kết thúc mà nội dung vẫn «Đang diễn ra»
- **Không đụng:** phiên Đang diễn ra của người khác; không dùng phiên dùng chung `QA-AUTOTEST DHP_UI <RUN_ID>` (nhóm case chỉ đọc giao diện)

## ET-W3-DBP · Diễn biến & phát biểu realtime giữa chu_tri, thu_ky và 2 thành viên (thêm/sửa/xóa/duyệt chéo) · 40 phút
- **Khám phá:** panel Diễn biến và luồng đăng ký phát biểu khi 4 người thao tác chéo nhau theo thời gian thực
- **Bằng cách:** dựng phiên `QA-AUTOTEST ET-W3-DBP <RUN_ID>` Đang diễn ra bằng `CHAY_XN` (`thanh_vien`, `nguoi_duyet_tl` là 2 thành viên) → `chu_tri` và `thu_ky` cùng thêm / sửa / xóa diễn biến của nhau (Q-HKG-127) → 2 thành viên đăng ký phát biểu cùng lúc, hủy rồi đăng ký lại → `chu_tri` duyệt một, `thu_ky` từ chối người kia → tìm diễn biến trong lúc người khác đang thêm → Trình chiếu ở cửa sổ thứ năm → kết thúc phiên rồi soi panel (Q-HKG-128)
- **Để phát hiện:** diễn biến không đẩy realtime hoặc nhân đôi, sửa / xóa ghi đè im lặng, duyệt chéo hai người cùng một đăng ký, thứ tự phát biểu sai, kết quả tìm cũ, panel còn sửa được sau khi kết thúc
- **Không đụng:** diễn biến hệ thống («Bắt đầu phiên họp» …) ngoài việc đọc; phiên dùng chung `QA-AUTOTEST DBP_UI <RUN_ID>`

---

## Phiếu phiên (điền khi chạy)

| Charter | Ngày | Tester | Thời lượng thực tế | Đã làm | Phát hiện (bug / câu hỏi) | Dữ liệu đã dọn |
|---|---|---|---|---|---|---|
| ET-W3-MC | | | | | | |
| ET-W3-UQ | | | | | | |
| ET-W3-DHP | | | | | | |
| ET-W3-DBP | | | | | | |
