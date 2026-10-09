# Báo cáo khảo sát UI — wave 7 (Đăng nhập · Trang chủ · Lịch họp · Nhắn tin & Hỗ trợ · Phân quyền tổng)

> **Dấu vân tay môi trường (E-02):** URL `https://hopkhonggiay.ddns.net` · bundle `assets/app-ByPqDl1K.js` · 2026-10-09 15:33 (UTC+7) · tài khoản: 8 alias (`admin_A`, `chu_tri`, `thu_ky`, `thanh_vien`, `ho_tro`, `quan_ly`, `nguoi_duyet_tl`, `nguoi_uy_quyen`) · script `projects/HKG/survey-wave7.js` · dữ liệu thô `RESULT.json` + 40 ảnh `shots/`.
>
> Chế độ dò — **không chấm PASS/FAIL**. Dữ liệu tạo: một phiên `QA-AUTOTEST W7KS 202610091533` (Công bố qua API, D-25). **Dọn (D-01, D-02):** hủy 200, xóa 204, đọc lại còn 0 phiên. Tin nhắn / yêu cầu hỗ trợ không gửi được (xem §5), nên không có dữ liệu tin nhắn cần dọn.
> Tên đăng nhập sai chỉ dùng `qa_khong_ton_tai_202610091533`; không nhập sai mật khẩu tài khoản thật.

## 1. Kết luận ngắn — có phải sửa test case không?

**Phải sửa sheet «Nhắn tin & Hỗ trợ»** (Nhắn tin chưa phát triển; `ho_tro` không vào được phòng — §5). **Các sheet còn lại không có TC nào sai tới mức phải sửa ngay.** Các TC wave 7 vốn đã viết dè dặt (ghi nhận, nhánh `NHAN_KHAC`, "trang trắng / unauthorized" cùng được chấp nhận), và khảo sát không đảo kỳ vọng nào đã chấm Pass/Fail.
Có **cập nhật gia tăng được khuyến nghị** (K-06): chuyển nhãn từ «chưa quan sát» sang `[Observed KS 2026-10-09]`, thu hẹp PENDING và sửa một nhận định sai trong IMPACT. Danh sách ở §6. **Chưa sửa gì** — K-06 cần QA duyệt phạm vi.

## 2. Đăng nhập (khách)

| Quan sát | Chi tiết |
|---|---|
| Vào `/admin` khi chưa đăng nhập | chuyển `/Account/Login?ReturnUrl=/connect/authorize?client_id=MeetingsManagement_FE…` (OpenIddict) |
| Form | tiêu đề «Đăng nhập»; ô tên `LoginInput.UserNameOrEmailAddress` (placeholder **`<email>`**, maxlength 256); ô mật khẩu (placeholder **`Password`**, maxlength 128, `type=password`, icon mắt đổi sang `type=text`); checkbox «Remember me» (`RememberMe`); nút «Đăng nhập» |
| Liên kết tự đăng ký | **có**: «Not a member yet? Đăng ký» (→ `/Account/Register?returnUrl=…`) — chữ **tiếng Anh** lẫn tiếng Việt |
| Bỏ trống rồi bấm «Đăng nhập» | (lượt 2) **«Trường User name or email address là bắt buộc.»**, **«Trường Password là bắt buộc.»** |
| Tên không tồn tại + mật khẩu sai | (lượt 2) **«Invalid username or password!»** (có nút «Close») |
| Quên mật khẩu | `/Account/ForgotPassword`: tiêu đề **«Forgot password?»**, đoạn mô tả **tiếng Anh** («A password reset link will be sent to your email…»), ô `Email` (type=email, maxlength 256), nút «Gửi», liên kết «Đăng nhập». **Gửi liên kết đặt lại qua email** (không phải OTP) |
| Sau đăng nhập đúng | cả 8 alias vào `/admin` |

## 3. Trang chủ và menu

- **Bố cục `/admin`:** lời chào «Chào buổi chiều, <tên hiển thị>» · «Hôm nay bạn có N phiên họp cần tham dự.» · ô thống kê «Lịch cá nhân»: «Hôm nay N phiên họp» / «Tuần này N phiên họp» / «Đang diễn ra N phiên họp» · khối «Phiên họp hôm nay — Các cuộc họp diễn ra trong ngày — Xem tất cả» (thẻ: giờ bắt đầu, giờ kết thúc, **trạng thái «Công bố»**, tiêu đề, phòng) · «Phiên họp sắp tới — Các cuộc họp trong những ngày tới — Xem tất cả» (rỗng: «Không có phiên họp sắp tới») · «Lối tắt — Truy cập nhanh các chức năng chính» (Lịch cá nhân, Danh sách phiên họp…).
- **Chuông «Thông báo» tồn tại** ở thanh đầu trang kèm **số chưa đọc** (khi chụp: `thanh_vien` 63, `ho_tro` 50 — số nguyên, chưa thấy «9+»). Nội dung danh sách chuông chưa mở xem.
- **Ô «Đang diễn ra N phiên họp» ghi 2 trong khi cả hai thẻ phiên hôm nay có trạng thái «Công bố»** — số liệu thống kê và trạng thái thẻ có vẻ không cùng định nghĩa. **Nghi vấn**, chuyển QA phân loại (chưa kết luận lỗi).
- **Menu trái theo vai trò** (mọi alias đều có «Tải ứng dụng» và «Thông báo»):

| Alias | Mục menu |
|---|---|
| `admin_A` | Trang chủ · Phiên họp · Loại phiên họp · Phòng họp · Khách mời · Lịch họp cá nhân · Lịch họp đơn vị · Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện tài liệu · QL lịch đơn vị · Tải ứng dụng |
| `quan_ly` | Trang chủ · Phiên họp · Loại phiên họp · Phòng họp · Lịch họp cá nhân · Lịch họp đơn vị · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện tài liệu · Tải ứng dụng |
| `chu_tri` | Trang chủ · Phiên họp · Lịch họp cá nhân · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện tài liệu · Tải ứng dụng |
| `thu_ky`, `thanh_vien`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` | Trang chủ · Phiên họp · Lịch họp cá nhân · Phiếu của tôi · Thư viện tài liệu · Tải ứng dụng |

  Không có alias nào ngoài `admin_A` thấy «QL lịch đơn vị»; **`quan_ly` có «Lịch họp đơn vị» nhưng không có «QL lịch đơn vị»** (và bị chặn route đó). Menu `thanh_vien` đã có Observed.

## 4. Lịch họp

- Thanh công cụ lịch **tiếng Anh**: `Previous`, `Next`, `Today`, `Day`, `Week`, `Month`, `Year`, `Agenda`. Nhãn khoảng ngày kiểu «04 - 10 Tháng 10 2026» (tháng tiếng Việt) → **tuần bắt đầu Chủ nhật** (04/10/2026 là Chủ nhật).
- Tiêu đề màn «Quản lý lịch cá nhân». Chế độ Year: các ô sự kiện rỗng (chưa thấy dấu hiệu phiên).
- Bấm sự kiện → popup: tiêu đề, trạng thái cá nhân («Tham gia» / «Chưa phản hồi»), THỜI GIAN (`09/10/2026 • 11:38 - 15:38`), ĐỊA ĐIỂM / PHÒNG HỌP, LOẠI CUỘC HỌP, nút «Quản trị», «Chi tiết». Nhấp đúp ô trống: không có phản ứng.
- `admin_A` thấy nhiều sự kiện của người khác trên lịch cá nhân (lịch demo `[DEMO-5]…`); `chu_tri` chỉ thấy phiên của mình (nhiều dòng lặp trong Month vì phiên nhiều ngày).
- `/admin/organization-unit-calendar-managers` (`admin_A`): tiêu đề «Người quản lý lịch đơn vị», «Đơn vị», «Chọn đơn vị» — màn gần như trống tới khi chọn đơn vị (chưa khảo sát bước chọn).
- Menu «Lịch họp đơn vị» không lấy được `href` (`lichDonViHref` null) — chưa vào được màn lịch đơn vị.

## 5. Nhắn tin & Hỗ trợ — kết quả hai lượt

Lượt 1 (thư mục này) và **lượt 2** (`../survey-wave7-2026-10-09T09-32-44/`, 16:32, sau khi sửa script bắt toast; hai lượt giữa bị server timeout → đã đánh dấu `INVALIDATED.txt`).

- **Nhắn tin (icon «Trò chuyện», `aria-label=message`) — chưa phát triển:** lượt 1 bấm icon → toast góc trên **«Tính năng đang phát triển»**, không mở panel (ảnh `shots/37-chu_tri-nhan-tin-mo.png`). Lượt 2 thanh công cụ của `chu_tri`, `thu_ky` **không còn icon `message`** (chỉ `customer-service`) — chưa giải thích được (ẩn theo cờ / theo thời điểm?), ghi **chưa kết luận**. Dù vậy bằng chứng lượt 1 đủ để các case Nhắn tin không thể chạy được như viết.
- **Hỗ trợ (icon headset, `customer-service`) — có panel:** tiêu đề «Hỗ trợ», bốn tab lọc **«Tất cả (0)» · «Chưa xử lý (0)» · «Đang xử lý (0)» · «Đã hoàn thành (0)»**, trạng thái rỗng **«Chưa có yêu cầu hỗ trợ»**. `chu_tri` (Chủ trì) **không có nút tạo yêu cầu** (không tìm thấy «Thêm yêu cầu / Gửi yêu cầu / Thêm mới») — panel dạng danh sách xử lý.
- **`ho_tro` không vào được phòng** (cả hai lượt): chỉ thấy màn chờ (Thông tin · Nội dung · Tài liệu phiên họp · Phiếu lấy ý kiến · Thành phần tham dự · Tài liệu cá nhân · «Ủy quyền thay mặt» · «Báo vắng» · «Tham gia phiên họp»), thanh công cụ đáy chỉ có «logout». Phiên đang «Công bố» (L-02 — «Bắt đầu» không đổi trạng thái); `chu_tri`, `thu_ky` vào được, `ho_tro` không.
- Hộp «Rời phiên họp»: «Bạn có chắc chắn muốn rời <tên phiên>?» · nút «Hủy» · «Xác nhận».
- Không ai gửi được tin nhắn / tạo yêu cầu hỗ trợ → **không có dữ liệu tin nhắn / yêu cầu cần dọn**; phiên khảo sát hủy 200, xóa 204, còn 0 (D-01, D-02).
- **Thông báo đăng nhập (lượt 2):** bỏ trống cả hai ô → **«Trường User name or email address là bắt buộc.»** và **«Trường Password là bắt buộc.»**; tên không tồn tại → **«Invalid username or password!»** (tiếng Anh, ABP mặc định).

## 6. Phân quyền — ma trận route (chỉ UI)

Route bị chặn: **chuyển sang `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập»** — với mọi alias ngoài `admin_A` (không thấy trang trắng ở lượt này).

| Route | admin_A | quan_ly | chu_tri | thu_ky · thanh_vien · ho_tro · nguoi_duyet_tl · nguoi_uy_quyen |
|---|---|---|---|---|
| `/admin/meetings` | mở | mở | mở | mở |
| `/admin/meeting-types`, `/admin/meeting-rooms` | mở | mở | chặn | chặn |
| `/admin/meeting-guests` | mở | chặn | chặn | chặn |
| `/admin/votings` (Mẫu phiếu) | mở | chặn | chặn | chặn |
| `/admin/surveys` (Phiếu lấy ý kiến) | mở | mở | mở | chặn |
| `/admin/scheduler` | mở | mở | mở | mở |
| `/admin/document-library` | mở | mở | mở | mở |
| `/admin/organization-unit-calendar-managers` | mở (gần trống) | chặn | chặn | chặn |

Nút trên danh sách phiên: `admin_A` có «Thêm mới · Xóa · Tìm kiếm nâng cao»; các vai trò khác thấy «Xóa · Tìm kiếm nâng cao» (không «Thêm mới»). Nút «Xóa» hiện với `chu_tri` — **chưa biết xóa được hay bị chặn ở API** (chưa thử).

## 7. Tác động lên test case (đề xuất — chờ QA duyệt, K-06)

| # | Phát hiện | TC bị ảnh hưởng | Đề xuất | Mức |
|---|---|---|---|---|
| 1 | IMPACT §5.1 ghi «màn quản trị của người không có quyền hiện trang trắng»; lượt này mọi route cấm chuyển `/auth/unauthorized` | LH_59, LH_76 (câu «trang trắng… FAIL tiềm năng IMPACT §5.3»), PQ_10 (bước 2 dòng «IMPACT §5.1: trang trắng»), PQ_01–07, PQ_24, PQ_27 | Thêm Observed `/auth/unauthorized` + «Không đủ quyền truy cập»; bỏ "FAIL tiềm năng trang trắng" cho các route đã quan sát; vẫn giữ nhánh trang trắng cho route chưa quét. **Cần QA xác nhận IMPACT có thể là UI trước khi sửa, hay do khác bundle** | Nên |
| 2 | Menu `thanh_vien`, `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen`, `quan_ly` đã Observed | DN_32, 33, 34, 35, 44; TCH_09–13 | Gắn `[Observed KS 2026-10-09]`; không đổi kỳ vọng | Nên |
| 3 | Chuông thông báo có huy hiệu số, số nguyên (63 / 50) | TCH_17–26, 28 (nhánh `PRE_N0`, «chưa quan sát») | Gắn Observed cho sự tồn tại chuông + số; **N0 đang lớn** → case đo "tăng đúng 1" cần dọn thông báo hoặc dùng alias sạch (`nguoi_duyet_tl` rỗng) | Nên |
| 4 | Trang chủ: lời chào, ô thống kê, «Phiên họp hôm nay / sắp tới», «Lối tắt» | TCH_01, 08, 09, 29 (khối ngoài thẻ, Q-HKG-237) | Thu hẹp PENDING Q-HKG-237 (đã thấy các khối); thêm lá/ghi chú cho ô thống kê «Đang diễn ra» ≠ trạng thái thẻ (nghi vấn §3) | Nên |
| 5 | Có liên kết tự đăng ký «Not a member yet? Đăng ký» (Anh/Việt lẫn) | DN_11 (PENDING Q-HKG-234) | Ghi chữ thật vào evidence; Q-HKG-234 đã trả lời được phần "có" — vẫn hỏi "có được phép tự đăng ký trên hệ thống nhà nước không" | Nên |
| 6 | Quên mật khẩu: gửi **liên kết** qua email (không OTP), chữ tiếng Anh | DN_47–52 (PENDING Q-HKG-231) | Ghi Observed; sửa lời hỏi Q-HKG-231 (không còn hỏi OTP hay liên kết) | Nên |
| 7 | Nhãn đăng nhập: placeholder `<email>` / `Password`, «Remember me» tiếng Anh | DN_07, 09, 24 | Ghi Observed; chấm theo D-29/Q-HKG-230(e) (Việt hóa) | Nên |
| 8 | Thanh công cụ lịch tiếng Anh; tuần bắt đầu Chủ nhật; định dạng khoảng ngày «04 - 10 Tháng 10 2026» | LH_04 (khẳng định), LH_20, LH_21 | Gắn Observed (LH_04 thành bằng chứng Failed chờ QA — H-02 *không tự log*) | Nên |
| 9 | Popup sự kiện có Quản trị / Chi tiết | LH_44, LH_45 | Gắn Observed nhãn | Nên |
| 10 | Nhắn tin: toast «Tính năng đang phát triển» (lượt 1); Hỗ trợ: panel + 4 tab + «Chưa có yêu cầu hỗ trợ»; `ho_tro` không vào được phòng | NTH_01–62 | Case Nhắn tin → Blocked «tính năng chưa phát triển»; gắn Observed nhãn Hỗ trợ; case `ho_tro` dùng panel → Blocked (không vào phòng) | **Phải sửa** |
| 12 | Chữ thông báo đăng nhập: tiếng Anh «Invalid username or password!», «Trường … là bắt buộc.» | DN_13–16, 25, 54, 58 | Ghi Observed; chấm D-29 / Q-HKG-230 | Nên |
| 11 | `quan_ly` bị chặn `/meeting-guests`, `/organization-unit-calendar-managers` | PQ_xx (hàng quan_ly) | Ghi Observed khi rà ma trận | Nên |

## 8. Việc tiếp theo

1. QA đã duyệt áp §7 ("ok làm đi", 2026-10-09) — Morgan áp gia tăng (K-06), ID giữ nguyên.
2. Hỏi BA/Dev: icon «Trò chuyện» có còn trong phạm vi không, hay ẩn theo cờ tính năng; `ho_tro` có được vào phòng khi phiên «Công bố» không.
3. Kiểm IMPACT §5.1 (trang trắng vs `/auth/unauthorized`).
