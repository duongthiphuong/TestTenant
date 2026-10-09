# Charter Exploratory — wave 7 (Đăng nhập · Trang chủ · Lịch họp · Nhắn tin & Hỗ trợ · Phân quyền tổng)

> Lấy từ blueprint wave 7 (`blueprint_wave7_DangNhap-TrangChu-Lich-NhanTin-PhanQuyen_20261008.md`) và review Jordan W7 (`JORDAN-REVIEW_wave7_20261009.md`), viết theo định dạng SBTM (`techniques.md`). QA ủy quyền bỏ cổng duyệt cho wave này (D-30). **Chưa có khảo sát UI riêng cho wave 7** — nhãn chưa quan sát được ghi trong TC kèm câu dự phòng; session đầu tiên của mỗi charter nên ghi lại nhãn thật để cập nhật gia tăng (K-06).
>
> **Cập nhật 09/10 sau khảo sát UI:** Nhắn tin chưa phát triển (toast «Tính năng đang phát triển») → ET-W7-NTH chỉ còn khám phá Hỗ trợ và ghi nhận Nhắn tin; `ho_tro` không vào được phòng «Công bố». Chuông thông báo có huy hiệu số lớn (50–68) — đo theo hiệu N1 − N0.
>
> Dữ liệu tạo mới mang tiền tố `QA-AUTOTEST ET-W7-<mã> <RUN_ID>` (hậu tố đứng sau `<RUN_ID>` — R-54) và phải dọn hết khi kết thúc session (D-01/D-02): phiên theo `DON_PHIEN` (`tc-data/_w7.js`), tin nhắn / yêu cầu hỗ trợ theo `nth-chung.js`, lịch đơn vị / dòng QL lịch theo `lh-chung.js`. Còn sót → `CLEANUP_FAILED`, báo QA.
>
> Tài khoản dùng alias (D-04). Biết trước khi chạy — **đừng tính là phát hiện mới**: **L-02** Bắt đầu phiên không đổi trạng thái; màn quản trị của người không có quyền hiện trang trắng, `/Account/Manage` trả 500 (IMPACT 2026-10-06 §3, §5); nhãn thanh công cụ lịch bằng tiếng Anh (HKG_LH_04); lệch 7 tiếng khi hiển thị giờ (xem HKG_TSP_77). Mở F12 › Network, tick «Preserve log» **trước** thao tác (R-17); phát lại request bằng «Copy as fetch» (R-72).
>
> **Cấm:** nhập sai mật khẩu trên tài khoản thật (nguy cơ khóa — chỉ dùng tên không tồn tại `qa_autotest_khong_ton_tai_<RUN_ID>`); gửi tin nhắn / yêu cầu hỗ trợ không mang tiền tố `QA-AUTOTEST`; Lưu phiên khi «Gửi Email» Bật; thêm / sửa / xóa lịch đơn vị không mang tiền tố; dán token / mật khẩu vào ảnh chụp bằng chứng (D-04); đổi vai trò 7 tài khoản seed (D-22); chạy lane `security` khi chưa gọi tên nó (R-43).

## ET-W7-DN · Đăng nhập — vào, ra, phiên · 30 phút
- **Khám phá:** `/auth/login`: ô tên đăng nhập, mật khẩu, nút Đăng nhập, «Quên mật khẩu?», thông báo lỗi; đăng xuất; mở lại URL được bảo vệ sau đăng xuất; Back / Forward quanh đăng nhập
- **Bằng cách:** đăng nhập bằng từng alias hợp lệ → đăng xuất → Back → F5 → mở thẳng URL quản trị (`/admin/scheduler`) → đăng nhập lại từ URL đó (returnUrl) → hai tab cùng một tài khoản, đăng xuất ở tab A rồi thao tác ở tab B → tên không tồn tại với chuỗi dài / emoji / `<script>` / khoảng trắng đầu cuối → bấm Đăng nhập khi Offline
- **Để phát hiện:** thông báo lộ tài khoản có tồn tại, chữ tiếng Anh, quay về sai trang sau đăng nhập, phiên cũ còn dùng được sau đăng xuất, Back hiện lại dữ liệu đã đăng xuất, chuỗi thăm dò gây lỗi 500
- **Không đụng:** mật khẩu thật nhập sai, khóa tài khoản, thời gian hết phiên (Q-HKG-39 chưa có số), lane security

## ET-W7-TCH · Trang chủ — thẻ phiên, chuông, menu · 30 phút
- **Khám phá:** Trang chủ theo 8 alias: khối thẻ phiên, chuông thông báo (huy hiệu số, danh sách, đã đọc), mục «Tải ứng dụng», menu người dùng, menu trái theo vai trò
- **Bằng cách:** `admin_A` dựng `QA-AUTOTEST ET-W7-TCH <RUN_ID> Phiên` Công bố có `chu_tri`, `thanh_vien` → từng alias mở Trang chủ, so thẻ phiên và số chuông → Hủy phiên → so lại → Xóa phiên → xem thông báo mồ côi → mở menu người dùng, vào «Thông tin tài khoản» → F5, Back, thu nhỏ cửa sổ
- **Để phát hiện:** thẻ phiên lệch quyền (xem HKG_VDP_09), số chuông lệch, thông báo trỏ tới phiên đã xóa, menu thừa / thiếu mục theo vai trò, `/Account/Manage` lỗi 500
- **Không đụng:** thông báo mobile, gửi Email mời, đọc dữ liệu phiên của người khác để chấm (chỉ ghi nhận)

## ET-W7-LH · Lịch họp — cá nhân, đơn vị, QL lịch · 45 phút
- **Khám phá:** `/admin/scheduler` (Today / Prev / Next, Month · Week · Day · Agenda, CHÚ THÍCH, màu theo trạng thái), `/admin/scheduler-organization`, `/admin/organization-unit-calendar-managers` (thêm / gỡ người QL)
- **Bằng cách:** `admin_A` dựng phiên Công bố hôm nay có `chu_tri`, `thanh_vien` → từng người xem lịch cá nhân ở bốn chế độ → bấm sự kiện, mở popup, đi tới phòng → sửa giờ phiên và xem lịch đổi → gỡ một thành viên khỏi phiên đã Công bố → xem lịch người đó → thêm / gỡ người QL lịch đơn vị bằng dòng `QA-AUTOTEST` rồi xem lịch đơn vị bằng tài khoản QL → mở URL QL lịch đơn vị bằng `thanh_vien`
- **Để phát hiện:** phiên hiện sai lịch người được mời, lệch giờ / múi giờ, màu sai trạng thái, sự kiện mồ côi sau gỡ / xóa, nhãn tiếng Anh, trang trắng cho người không có quyền, dòng QL lịch sót sau khi dọn
- **Không đụng:** sửa lịch đơn vị không mang tiền tố, dòng QL lịch do QA seed (D-26), kéo thả sự kiện khi Q-NEW chưa chốt (chỉ ghi nhận)

## ET-W7-NTH · Nhắn tin & Hỗ trợ trong phòng họp · 45 phút
- **Khám phá:** hai icon «message» và «customer-service» ở thanh công cụ đáy phòng họp; panel Nhắn tin (hội thoại, nhóm, ghim, thu hồi, sửa); panel Hỗ trợ (tạo yêu cầu, trạng thái, ghi chú)
- **Bằng cách:** `admin_A` dựng `QA-AUTOTEST ET-W7-NTH <RUN_ID> Phiên` Công bố → `chu_tri` vào phòng, gửi tin `QA-AUTOTEST ET-W7-NTH <RUN_ID> TN1` (chuỗi dài, emoji, `<script>`, liên kết) → mở ở cửa sổ thứ hai xem có tự hiện không F5 → thu hồi / sửa tin → tạo nhóm, đổi tên, rời nhóm → `ho_tro` mở panel Hỗ trợ, nhận / đóng yêu cầu `QA-AUTOTEST ET-W7-NTH <RUN_ID> HT1` → Offline giữa lúc gửi → xóa phiên và đọc lại
- **Để phát hiện:** tin / yêu cầu trắng lọt qua, XSS lưu trữ ở người xem khác, tin không đồng bộ giữa hai cửa sổ (Q-NEW realtime chưa chốt — chỉ ghi nhận), quyền xử lý yêu cầu sai vai trò, dữ liệu sót sau xóa phiên
- **Không đụng:** gửi tin / yêu cầu không có tiền tố, ngưỡng độ dài và tần suất (spec không ghi — ⊘0), lane security, phiên «Đang diễn ra» khi L-02 chưa sửa (Blocked)

## ET-W7-PQ · Phân quyền tổng — vai trò × route × nút × API · 45 phút
- **Khám phá:** ma trận 8 alias × các route quản trị (Loại phiên, Phòng họp, Khách mời, Phiên họp, Phiếu, Lịch, QL lịch) × nút Sửa / Xóa / Bắt đầu / Kết thúc × vai trò theo phiên (cùng một người là Chủ trì phiên A, Người tham gia phiên B)
- **Bằng cách:** từng alias mở trực tiếp URL từng route, ghi kiểu chặn (trang trắng / `/auth/unauthorized` / «Không đủ quyền truy cập» / 403 / 404) → xem Network có lộ dữ liệu khi UI trắng không → `admin_A` tạo bản ghi `QA-AUTOTEST ET-W7-PQ <RUN_ID> MAU` → alias không quyền phát lại request Sửa / Xóa bằng «Copy as fetch» (lane security, chỉ khi được gọi tên) → thêm / gỡ thành phần giữa chừng khi người đó đang trong phòng
- **Để phát hiện:** kiểu chặn không nhất quán cho cùng một người dùng (xem HKG_PQ_10, PQ_11), UI ẩn nhưng API vẫn 2xx, `Hỗ trợ` thấy nút thừa so với ma trận, quyền không thu hồi khi gỡ thành phần, dữ liệu lộ ở phản hồi lỗi
- **Không đụng:** đổi vai trò / vô hiệu hóa 7 tài khoản seed (D-22), tài khoản khách mời và người chuẩn bị tài liệu (chưa có — Q-HKG-01), lane security khi chưa gọi tên
