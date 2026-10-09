## Sheet 01 · Đăng nhập (`HKG_DN_`)

Nguồn: spec iMeeting không có mục đăng nhập web → dựng từ `IMPACT-iMeeting-20261006.md` (§1 luồng landing → `/auth/login` OIDC → `/admin`, §3 lỗi đã thấy, §5.1 quyền theo vai trò), khảo sát wave 6 §6 (menu theo vai trò, Observed KS 2026-10-08), selector form trong `survey-wave6.js`, Figma mobile (chỉ tham khảo), checklist control (mục 1, 2.11, 19), D-13, D-22. Khảo sát wave 7 chạy 2026-10-09 (`results/survey-wave7-2026-10-09T08-33-21/BAO-CAO-KHAO-SAT.md` §2–3, lượt 2 `…T09-32-44`) → nhãn form đăng nhập, liên kết «Not a member yet? Đăng ký», màn «Forgot password?», thông báo lỗi, menu 6 alias ghi [Observed KS 2026-10-09]; landing và nút «Đăng xuất» vẫn «chưa quan sát» (R-75). Nhãn tiếng Anh lẫn tiếng Việt: chấm chính tả phần tiếng Việt, phần tiếng Anh ghi «giao diện không Việt hóa» (D-29, Q-HKG-230).

Cổng 2 — QA ủy quyền (D-30): blueprint áp thẳng, đề xuất GỘP / BỎ đã áp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Ẩn danh vào `/` thấy landing «Họp thông minh - iMeeting», bấm «Đăng nhập» sang trang đăng nhập OIDC (`/auth/login`) | IMPACT §1 |
| BR-02 | Mọi route `/admin…` khi chưa đăng nhập → về trang đăng nhập, không trả dữ liệu | IMPACT §1; HKG_DSP_07 |
| BR-03 | Đăng nhập đúng → `/admin` Trang chủ; menu theo vai trò: `admin_A` có thêm «QL lịch đơn vị», vai trò khác có menu chung | Khảo sát wave 6 §6; IMPACT §5.1 |
| BR-04 | Sai thông tin → báo lỗi, ở lại trang đăng nhập ([Observed KS 2026-10-09] «Invalid username or password!» — tiếng Anh; bỏ trống ô: «Trường User name or email address là bắt buộc.» / «Trường Password là bắt buộc.»; ngôn ngữ chưa chốt) | IMPACT §3; Q-HKG-230 |
| BR-05 | Đăng xuất → hết quyền truy cập; Back / gõ lại URL / request cũ không lấy được dữ liệu | Checklist 19; Q-HKG-236 |
| BR-06 | Khóa sau N lần sai — chưa có N | Q-HKG-40 (PENDING) |
| BR-07 | Hết phiên khi để yên — chưa có thời gian | Q-HKG-39 (PENDING) |
| BR-08 | Quên mật khẩu: trang «Forgot password?» (`/Account/ForgotPassword`) gửi liên kết đặt lại qua email, ô `Email` ([Observed KS 2026-10-09]); nếu thư thật có mã xác thực thì 4 hoặc 6 số đều chấp nhận | D-13; Q-HKG-231 |
| BR-09 | 7 tài khoản seed dùng email giả miền `qa-autotest.local`; không thử sai mật khẩu trên alias thật | D-22; R-16 |

Bảng quyết định — vai trò × menu sau đăng nhập:

| Alias | Vào `/admin` | «QL lịch đơn vị» | Menu chung | Lá |
|---|---|---|---|---|
| `admin_A` | ✓ | ✓ (Observed) | ✓ | HKG_DN_31 |
| `thanh_vien` | ✓ | ✗ ([Observed KS 2026-10-09], khớp IMPACT §5.1) | ✓ | HKG_DN_32 |
| `chu_tri` | ✓ | ✗ (Observed) | ✓ | HKG_DN_33 |
| `quan_ly` | ✓ | ✗ ([Observed KS 2026-10-09]; có thêm Loại phiên họp, Phòng họp, Lịch họp đơn vị, Phiếu lấy ý kiến) | ✓ | HKG_DN_34 |
| `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` | ✓ | ✗ ([Observed KS 2026-10-09]) | ✓ | HKG_DN_35 |

### Cây

{{TREE}}

### Ma trận kỹ thuật

{{TECH}}

### Bảng happy path

| Luồng | Lá |
|---|---|
| Landing → trang đăng nhập | HKG_DN_01 |
| Form đầy đủ control | HKG_DN_07 |
| `admin_A` đăng nhập → Trang chủ → đăng xuất | HKG_DN_31 |
| Vai trò thường (`thanh_vien`) đăng nhập → đăng xuất | HKG_DN_32 |
| Đăng xuất | HKG_DN_40 |
| Mở màn quên mật khẩu | HKG_DN_47 |

### Ma trận control

| Control | Lá |
|---|---|
| Landing, nút «Đăng nhập» | HKG_DN_01–03 |
| Form (bố cục, mặc định, Tab, chính tả, zoom) | HKG_DN_07–10 |
| Ô tên đăng nhập | HKG_DN_13–22, 57, 59 |
| Ô mật khẩu + icon mắt | HKG_DN_23–27, 58 |
| Nút «Đăng nhập» / Enter / nhấp đúp | HKG_DN_28–30 |
| Ô «Ghi nhớ», liên kết đăng ký | HKG_DN_12, 11 |
| Liên kết «Quên mật khẩu?» + màn quên mật khẩu | HKG_DN_47–52 |
| Menu tài khoản › «Đăng xuất» | HKG_DN_40–44 |
| Phiên / token / tham số chuyển hướng | HKG_DN_04–06, 36–39, 45–46, 53–56, 60 |

### Ranh giới với sheet khác

- Route riêng khi chưa đăng nhập đã phủ: HKG_DSP_07 (`/admin/meetings`), HKG_MC_15, HKG_DHP_101, HKG_QTP_100, HKG_MP_86, HKG_TVT_04 — sheet này chỉ giữ `/admin` (HKG_DN_04) và `/admin/scheduler` (HKG_DN_05, kiểm quay lại trang).
- Đăng xuất ở tab khác trên màn nghiệp vụ: HKG_DSP_87 (Phiên họp), HKG_MC_94 (màn chờ); hết phiên ở Thư viện: HKG_TVT_110.
- Trang trắng khi người không quyền mở route admin → sheet Phân quyền tổng (`HKG_PQ_`).
- Nội dung widget Trang chủ sau đăng nhập → sheet Trang chủ (`HKG_TCH_`).

### Đề xuất GỘP / BỎ

- GỘP: bốn alias `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` vào một lá HKG_DN_35 (cùng menu chung, khác biệt quyền đã phủ ở sheet nghiệp vụ).
- GỘP: mã OTP sai vào trọn luồng HKG_DN_51 (cùng tiên quyết hộp thư test).
- BỎ: XSS `<img onerror>` ở ô tên — trùng mục đích HKG_DN_59 (R-63).
- BỎ: header bảo mật / clickjacking của trang đăng nhập — để lane security chung, không riêng sheet.

### Ngoài phạm vi

- Đăng nhập trên APK mobile — checklist riêng (D-07).
- Vai trò chưa có tài khoản (khách mời, quản trị cuộc họp, chuẩn bị tài liệu) — Q-HKG-01.
- Đổi mật khẩu / «Tài khoản của tôi» (`/Account/Manage` đang 500 — IMPACT §3).
- Dò mật khẩu hàng loạt / tải nặng lên form đăng nhập — cần đồng ý rõ ràng, không thuộc batch chức năng.
