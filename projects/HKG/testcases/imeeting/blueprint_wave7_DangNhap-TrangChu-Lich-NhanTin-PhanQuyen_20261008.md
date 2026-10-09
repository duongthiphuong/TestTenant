# Blueprint wave 7 — Đăng nhập · Trang chủ · Lịch họp · Nhắn tin & Hỗ trợ · Phân quyền tổng (hệ iMeeting)

> `gen-testcase` mode manual · Morgan · 2026-10-08 · 🚪 **Cổng 2 — QA ủy quyền (D-30)**: Trang yêu cầu sinh trọn wave 6 và 7
> không chờ duyệt (2026-10-08 19:10). Lựa chọn mặc định đã áp ghi ở D-30; QA đổi được bất kỳ lúc nào (sửa gia tăng, K-06).
> Cổng nghiệp vụ **không** được ủy quyền: chỗ spec mơ hồ / thiếu số vẫn `PENDING`, case `Blocked`, câu hỏi ở `pending/`.
> Kế hoạch: `KE-HOACH-PHAM-VI_20261006.md` §4 wave 7 = sheet 01 · 02 · 21 · 22 · 23.
> Cây sinh từ `tc-data/w7-plan.js` + `w7-plan-dn.js` · `w7-plan-tch.js` · `w7-plan-lh.js` · `w7-plan-nth.js` · `w7-plan-pq.js` — ID và số đếm lấy từ đó (R-53).
> Render lại: `node tc-data/render-blueprint.js 7`. Kiểm bộ TC: `node tc-data/w7-check.js`.

## 0. Nguồn & dấu vân tay

| Nguồn | Nội dung | Source Type |
|---|---|---|
| `UC lịch họp.docx` · `Module Họp Không Giấy.xlsx` — sheet «Quản lý lịch cá nhân», «Quản lý lịch đơn vị», «Tham gia phiên họp» (Nhắn tin, Hỗ trợ) | Lịch họp, Nhắn tin & Hỗ trợ | FSD (report khách — UI cũ) |
| `Thao tác cho từng thành phần tham gia.xlsx` (màn chờ · màn quản trị · màn tham gia · phân tích ủy quyền) | ma trận quyền theo thành phần phiên | BR |
| `.claude/skills/gen-testcase/references/authz-depth.md` | AUTHZ 3 lớp: UI ẩn · route chặn · API chặn | Checklist |
| `testcases/IMPACT-iMeeting-20261006.md` | menu theo vai trò, màn quản trị trang trắng với người không có quyền, nhãn lịch tiếng Anh | Ghi chép QA |
| Figma mobile `docs/figma/hop-khong-giay-mobile.md` · `REVIEW-mobile-vs-desktop.md` | Đăng nhập, Quên mật khẩu, Trang chủ — **thiết kế mobile**, chỉ tham khảo nhãn | Design (không chấm) |
| `decisions.md` D-01…D-30 · `README.md` · `pending/README.md` · `defects/BUG-LIST.md` (L-02 ADO #7982) · blueprint wave 1–6 | vai trò, câu đang mở, lỗi đang mở, case đã có | BR / tham chiếu |
| Khảo sát UI wave 4–6 `results/survey-wave{4,5,6}-*/BAO-CAO-KHAO-SAT.md` | menu, thanh công cụ phòng, nhãn Lịch cá nhân | **Observed** — không tự dùng để chấm Fail |
| `checklist_case_theo_loai_control.md` · `learnings.md` | case bắt buộc theo control | Checklist |

**Dấu vân tay quan sát (E-02):** ⚠ **chưa có khảo sát UI riêng cho wave 7** — server `https://hopkhonggiay.ddns.net` timeout từ 19:20 đến
lúc sinh (2026-10-08). Script `projects/HKG/survey-wave7.js` sẵn sàng (đăng nhập ẩn danh / tên không tồn tại, trang chủ 8 alias, ma trận
route, lịch, nhắn tin, hỗ trợ); chạy khi server lên rồi cập nhật gia tăng (K-06). Nhãn chỉ gắn Observed khi có trong báo cáo khảo sát wave 4–6.

## 1. Quy ước chung cho cả wave

- **Dữ liệu (R-38, R-54):** phiên / lịch đơn vị / tin nhắn / yêu cầu hỗ trợ mang `QA-AUTOTEST <MÃ> <RUN_ID> …`, hậu tố sau `<RUN_ID>`.
- **Tài khoản thật:** không nhập sai mật khẩu trên tài khoản thật (nguy cơ khóa) — dò lỗi đăng nhập bằng tên không tồn tại; ngưỡng khóa và
  thời gian hết phiên không có trong spec → PENDING, không tự đặt số (K-01).
- **Dựng phiên:** Công bố thẳng (D-25). Thành phần chuẩn D-22: Chủ trì `chu_tri` · Thư ký `thu_ky` · Thành viên `thanh_vien` · Hỗ trợ `ho_tro`.
- **Phòng họp:** chủ trì vào được khi phiên «Công bố»; bước cần «Đang diễn ra» hoặc người khác vào phòng → Blocked theo L-02 (E-05).
- **Sau case (D-01, D-02):** xóa phiên, lịch đơn vị QA; tin nhắn / yêu cầu hỗ trợ không xóa riêng được thì dọn bằng xóa phiên; tìm lại → 0; còn → `CLEANUP_FAILED`.
- **Bảo mật (R-43):** lá `[security]` (XSS, SQLi, token sau đăng xuất, API trái quyền) chỉ chạy khi gọi tên lane security.
- **Phân quyền:** case AUTHZ đã có ở sheet trước được trỏ ID, không lặp; sheet «Phân quyền tổng» là ma trận tổng phần chưa phủ.
- **Spec UI cũ:** lệch UI ghi «Spec mismatch». Chính tả sai chấm FAIL (D-29). Ngưỡng không ghi → ⊘0, ghi số đo.
- **Priority:** P0 luồng chính + chặn trái quyền · P1 BR chính, quyền theo vai trò, biên có số trong spec · P2 hành vi thường · P3 giao diện / ghi nhận.

---

## 2. Sheet «Đăng nhập» — prefix `HKG_DN_` — **63 TC**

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

```
SHEET: Đăng nhập          prefix HKG_DN          63 TC + 1 charter
│
├─ UC-01  Landing và lối vào khi chưa đăng nhập .......................... 6
│  ├─ [CL]  Landing `/` (IMPACT §1) ....................................... 3
│  │   ├─ Ẩn danh mở `/` → landing «Họp thông minh - iMeeting» có nút «Đăng nhập»; bấm → trang đăng nhập (`/auth/login`, OIDC) ... DN_01 P1  ★happy · IMPACT 2026-10-06 §1 · chưa quan sát wave 7 · Spec mismatch nếu lệch
│  │   ├─ Landing: chính tả mọi chữ, ảnh logo / nền tải được, zoom 80% / 200% không vỡ ... DN_02 P3  checklist 1 · D-29 · FAIL tiềm năng IMPACT §3 (2 ảnh logo / nền 404)
│  │   └─ Landing không gọi API trả dữ liệu nghiệp vụ (không có 200 kèm danh sách phiên / người dùng); ghi request 5xx ... DN_03 P1  R-14 · checklist 19 · FAIL tiềm năng IMPACT §3 (`/Abp/ServiceProxyScript` 500)
│  └─ [AUTHZ]  URL trong app khi chưa đăng nhập (R-14) .................... 3
│      ├─ Ẩn danh mở thẳng `/admin` → về trang đăng nhập, không thấy menu trái / Trang chủ, không có API trả dữ liệu ... DN_04 P0  R-14 · checklist 19 · route khác đã phủ: HKG_DSP_07 (`/admin/meetings`), HKG_MC_15, HKG_DHP_101, HKG_QTP_100, HKG_MP_86, HKG_TVT_04 — không lặp
│      ├─ Ẩn danh mở `/admin/scheduler` → đăng nhập đúng `thanh_vien` → ghi nhận quay lại `/admin/scheduler` hay về Trang chủ ... DN_05 P2  [PENDING Q-HKG-232] · checklist 19
│      └─ Trang đăng nhập kèm tham số chuyển hướng trỏ miền ngoài → sau đăng nhập đúng không sang miền ngoài (open redirect) ... DN_06 P1  [EG]  [security] · checklist 19 · [PENDING Q-HKG-232]
│
├─ UC-02  Form đăng nhập — giao diện ..................................... 6
│  └─ [CL]  Giao diện, mặc định (checklist 1, 2.1, 2.11) .................. 6
│      ├─ Form có ô tên đăng nhập, ô mật khẩu, nút «Đăng nhập», liên kết «Forgot password?» — đối chiếu nhãn / placeholder Observed ... DN_07 P1  [Observed KS 2026-10-09] nhãn «User name or email address» / «Password» / «Remember me» / «Forgot password?», placeholder `<email>` / `Password`, maxlength 256 / 128 · Figma mobile «Email / Mật khẩu / Quên mật khẩu? / Đăng nhập» chỉ tham khảo · D-29 · Q-HKG-230(e) (Việt hóa) · xem khảo sát 2026-10-09 · Spec mismatch nếu lệch
│      ├─ Mặc định: hai ô trống, bật; con trỏ ở ô tên đăng nhập; ô mật khẩu `type=password` ... DN_08 P2  checklist 1 · 2.1 · 2.11
│      ├─ Chính tả nhãn / placeholder / nút, căn lề; zoom 80% / 200% không vỡ ... DN_09 P3  checklist 1 · D-29 · [Observed KS 2026-10-09] nhãn tiếng Anh lẫn tiếng Việt: chấm chính tả phần tiếng Việt, phần tiếng Anh ghi «giao diện không Việt hóa» · Q-HKG-230(e)
│      ├─ Tab / Shift+Tab qua ô tên → ô mật khẩu → các nút / liên kết: ghi thứ tự, không kẹt focus ... DN_10 P3  checklist 1
│      ├─ Liên kết tự đăng ký tài khoản «Not a member yet? Đăng ký» (có trên web, Observed; Figma mobile «Chưa có tài khoản? Đăng ký ngay») — bấm, chép màn, ghi nhận có được phép tự đăng ký không ... DN_11 P3  [EG]  [Observed KS 2026-10-09] liên kết → `/Account/Register?returnUrl=…`, chữ Anh lẫn Việt · [PENDING Q-HKG-234] (còn: có được phép tự đăng ký trên hệ thống nhà nước không) · REVIEW-mobile-vs-desktop §4.1 · xem khảo sát 2026-10-09
│      └─ Ô «Ghi nhớ» (nếu có): mặc định; bật → đăng nhập → đóng hẳn trình duyệt, mở lại `/admin` → ghi nhận còn phiên không ... DN_12 P3  [EG]  [PENDING Q-HKG-233]
│
├─ UC-03  Ô tên đăng nhập ................................................ 10
│  ├─ [EP]  Bỏ trống, khoảng trắng, không tồn tại (checklist 2.1) ......... 7
│  │   ├─ Bỏ trống cả hai ô → «Đăng nhập»: chặn tại form, báo bắt buộc, không vào app ... DN_13 P1  checklist 2.1 · [Observed KS 2026-10-09] «Trường User name or email address là bắt buộc.» + «Trường Password là bắt buộc.» · D-29 · [PENDING Q-HKG-230] chữ / ngôn ngữ báo
│  │   ├─ Bỏ trống tên đăng nhập, mật khẩu thăm dò → chặn, báo bắt buộc ở ô tên ... DN_14 P1  checklist 2.1 · [Observed KS 2026-10-09] «Trường User name or email address là bắt buộc.» · D-29 · [PENDING Q-HKG-230]
│  │   ├─ Tên đăng nhập toàn khoảng trắng + mật khẩu thăm dò → chặn như bỏ trống hoặc báo sai thông tin; không vào app ... DN_15 P2  checklist 2.1 · [PENDING Q-HKG-230]
│  │   ├─ Tên không tồn tại `qa_autotest_khong_ton_tai_<RUN_ID>` + mật khẩu thăm dò → báo lỗi đăng nhập, ở lại trang, không vào app ... DN_16 P0  checklist 19 · IMPACT §1 · [Observed KS 2026-10-09] «Invalid username or password!» (tiếng Anh, có nút «Close») · D-29 · [PENDING Q-HKG-230] chữ / ngôn ngữ
│  │   ├─ Tên đăng nhập của `thanh_vien` có khoảng trắng đầu / cuối + mật khẩu đúng → ghi nhận cắt khoảng trắng (vào app) hay báo sai ... DN_17 P2  checklist 2.1 · [PENDING Q-HKG-235]
│  │   ├─ Tên đăng nhập của `thanh_vien` đổi HOA / thường + mật khẩu đúng → ghi nhận vào app hay báo sai ... DN_18 P3  [PENDING Q-HKG-235]
│  │   └─ Email giả của `thanh_vien` (D-22) thay tên đăng nhập + mật khẩu đúng → ghi nhận vào app hay báo sai ... DN_19 P2  ô `UserNameOrEmailAddress` (`survey-wave6.js:115`) · D-22 · [PENDING Q-HKG-235]
│  └─ [EG]  Dữ liệu thăm dò (K-02, ⊘0) .................................... 3
│      ├─ Tên dài 256 ký tự (mẫu thăm dò, ⊘0) + mật khẩu thăm dò → ghi nhận maxlength / cắt / báo lỗi; không 5xx, không trắng trang ... DN_20 P2  [PENDING Q-HKG-235] · ⊘0
│      ├─ Tên có emoji `qa_autotest_😀_<RUN_ID>` → báo lỗi đăng nhập, không 5xx ... DN_21 P3  checklist 2.1 · [PENDING Q-HKG-230] chữ báo khi tên có emoji · R-36
│      └─ Tên có tiếng Việt và ký tự đặc biệt `qa_autotest_Nguyễn_@#$%_<RUN_ID>` → báo lỗi đăng nhập, không lỗi font, không 5xx ... DN_22 P2  checklist 2.1
│
├─ UC-04  Ô mật khẩu ..................................................... 5
│  └─ [CL]  Che / hiện, bỏ trống, không lộ (checklist 2.11) ............... 5
│      ├─ Ký tự gõ vào ô mật khẩu bị che; Ctrl+C trong ô không chép được chuỗi rõ ... DN_23 P1  checklist 2.11
│      ├─ Icon mắt: bấm → hiện rõ (`type=text`), bấm lần nữa → che lại; giá trị giữ nguyên ... DN_24 P2  checklist 2.11 · [Observed KS 2026-10-09] icon mắt đổi `type=text`; placeholder `Password`, maxlength 128
│      ├─ Bỏ trống mật khẩu (tên không tồn tại) → chặn, báo bắt buộc ở ô mật khẩu ... DN_25 P1  [EP]  checklist 2.11 · 2.1 · [Observed KS 2026-10-09] «Trường Password là bắt buộc.» · D-29 · [PENDING Q-HKG-230]
│      ├─ Dán mật khẩu (Ctrl+V) và thuộc tính `autocomplete` của ô — ghi nhận ... DN_26 P3  [EG]  checklist 2.11 · [PENDING Q-HKG-235]
│      └─ Đăng nhập đúng `thanh_vien`: mật khẩu không có trên URL, đi trong thân POST, không lưu dạng rõ ở Local / Session Storage ... DN_27 P1  checklist 2.11 · checklist 19
│
├─ UC-05  Gửi form bằng bàn phím, thao tác lặp ........................... 3
│  └─ [CL]  Enter, bấm nhiều lần (checklist 1, 13.1) ...................... 3
│      ├─ Enter ở ô mật khẩu (tên không tồn tại) → gửi form, cùng kết quả bấm «Đăng nhập» ... DN_28 P2  checklist 1 · đối chứng HKG_DN_16
│      ├─ Enter ở ô mật khẩu với `thanh_vien` đúng → vào Trang chủ ........ DN_29 P2  checklist 1
│      └─ Bấm «Đăng nhập» 2 lần thật nhanh (tên không tồn tại) → một thông báo lỗi, không lỗi trang; ghi số request đăng nhập ... DN_30 P3  [EG]  checklist 13.1
│
├─ UC-06  Đăng nhập đúng theo vai trò .................................... 9
│  ├─ [DT]  Vai trò × menu sau đăng nhập .................................. 5
│  │   ├─ `admin_A` đăng nhập đúng → `/admin` Trang chủ, menu trái có «QL lịch đơn vị» → đăng xuất ... DN_31 P0  ★happy · [Observed KS 2026-10-08] menu (khảo sát wave 6 §6) · IMPACT §1
│  │   ├─ `thanh_vien` đăng nhập đúng → Trang chủ; menu không có «QL lịch đơn vị» → đăng xuất ... DN_32 P0  ★happy · IMPACT §5.1 · menu `chu_tri` Observed KS 2026-10-08 chỉ để so sánh · menu `thanh_vien` [Observed KS 2026-10-09]
│  │   ├─ `chu_tri` đăng nhập đúng → chép menu, so với khảo sát wave 6 → đăng xuất ... DN_33 P1  [Observed KS 2026-10-08] wave 6 §6
│  │   ├─ `quan_ly` đăng nhập đúng → chép menu (IMPACT: thêm được Loại phiên, Phòng, xem Lịch họp đơn vị) → đăng xuất ... DN_34 P1  IMPACT §5.1 · D-22 · menu `quan_ly` [Observed KS 2026-10-09] (có Loại phiên họp, Phòng họp, Lịch họp đơn vị, Phiếu lấy ý kiến; không «QL lịch đơn vị»)
│  │   └─ `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` lần lượt đăng nhập đúng → mỗi tài khoản vào Trang chủ, chép menu → đăng xuất ... DN_35 P2  D-22 · IMPACT §5.1 · gộp (R-13 — cùng hành vi) · menu cả 4 alias [Observed KS 2026-10-09]
│  └─ [ST]  Phiên đăng nhập sau khi vào ................................... 4
│      ├─ F5 trên Trang chủ sau khi đăng nhập → vẫn đăng nhập, không về trang đăng nhập ... DN_36 P1  checklist 19
│      ├─ Mở tab mới cùng trình duyệt, gõ `/admin` → đã đăng nhập sẵn ..... DN_37 P2  checklist 19
│      ├─ `admin_A` ở cửa sổ thường, `thanh_vien` ở cửa sổ ẩn danh → hai phiên độc lập, F5 mỗi cửa sổ vẫn đúng tài khoản ... DN_38 P2  checklist 19 · ý REG_276 (UI cũ)
│      └─ Cùng `thanh_vien` đăng nhập ở hai hồ sơ trình duyệt khác nhau → ghi nhận phiên trước còn hay bị đăng xuất ... DN_39 P3  [EG]  [PENDING Q-HKG-233]
│
├─ UC-07  Đăng xuất ...................................................... 7
│  ├─ [ST]  Đăng xuất và sau đăng xuất (checklist 19) ..................... 5
│  │   ├─ `thanh_vien` đăng xuất → về landing / trang đăng nhập; ghi nhận có hộp xác nhận không ... DN_40 P0  ★happy · checklist 19 · nút «Đăng xuất» chưa quan sát vị trí · [PENDING Q-HKG-233] hộp xác nhận
│  │   ├─ Sau đăng xuất bấm Back → không xem lại dữ liệu Trang chủ / Phiên họp; F5 về trang đăng nhập ... DN_41 P0  checklist 19 · ý SM_80 (UI cũ)
│  │   ├─ Sau đăng xuất gõ lại `/admin/meetings` → về trang đăng nhập, không có API trả danh sách phiên ... DN_42 P1  checklist 19 · khác HKG_DSP_07 (chưa từng đăng nhập)
│  │   ├─ Hai tab cùng phiên: đăng xuất ở tab A, tab B đang ở Trang chủ bấm menu / F5 → về đăng nhập, không lộ dữ liệu ... DN_43 P1  checklist 19 · khác HKG_DSP_87 (màn Phiên họp), HKG_MC_94 (màn chờ) · [PENDING Q-HKG-233]
│  │   └─ Đăng xuất `admin_A` rồi đăng nhập `thanh_vien` cùng cửa sổ → menu đúng của `thanh_vien`, không còn «QL lịch đơn vị» ... DN_44 P2  checklist 19 · [Observed KS 2026-10-08] menu (wave 6 §6) · [Observed KS 2026-10-09] menu `thanh_vien` không có «QL lịch đơn vị»
│  └─ [EG]  Token và lưu trữ sau đăng xuất ................................ 2
│      ├─ Phát lại request GET đã chép (Bearer của `thanh_vien`) sau khi đăng xuất → 4xx (kỳ vọng 401), không 2xx kèm dữ liệu ... DN_45 P1  [security] · checklist 19 · R-60 · R-72 · [PENDING Q-HKG-236]
│      └─ Sau đăng xuất: token không còn ở Local / Session Storage; cookie phiên của site — ghi nhận cờ HttpOnly / Secure / SameSite ... DN_46 P2  checklist 19 · [PENDING Q-HKG-236]
│
├─ UC-08  Quên mật khẩu .................................................. 6
│  └─ [CL]  Luồng UI tới bước gửi (không gửi cho tài khoản thật) .......... 6
│      ├─ Bấm «Forgot password?» (Observed) → màn quên mật khẩu: đối chiếu nhãn, ô, nút; có đường quay lại đăng nhập ... DN_47 P1  ★happy · [Observed KS 2026-10-09] `/Account/ForgotPassword`: tiêu đề «Forgot password?», mô tả tiếng Anh (gửi liên kết đặt lại qua email), ô `Email`, nút «Gửi», liên kết «Đăng nhập» · Figma mobile «Quên mật khẩu» (mã xác thực) chỉ tham khảo · D-29 · Spec mismatch nếu lệch
│      ├─ Bỏ trống ô nhập → bấm gửi → chặn, báo bắt buộc .................. DN_48 P2  [EP]  [Observed KS 2026-10-09] ô `Email` `type=email` · [PENDING Q-HKG-231] chữ báo
│      ├─ Email sai định dạng `qa_autotest_khong_co_a_cong_<RUN_ID>` → báo lỗi định dạng, không gửi ... DN_49 P2  [EP]  checklist 2.3 · [Observed KS 2026-10-09] ô `Email` `type=email` · [PENDING Q-HKG-231] chữ báo
│      ├─ Email đúng định dạng nhưng không tồn tại (miền `.invalid`) → ghi nhận thông báo; không lộ email có tồn tại hay không ... DN_50 P2  [EP]  checklist 19 · [PENDING Q-HKG-231] (còn: thông báo khi email không tồn tại)
│      ├─ Gửi yêu cầu cho tài khoản test riêng → nhận liên kết đặt lại ở hộp thư test → mở liên kết → đặt lại mật khẩu → đăng nhập mật khẩu mới (thư có mã thì thử thêm mã sai / đúng) — Blocked tới khi có hộp thư test và tài khoản riêng ... DN_51 P2  [Observed KS 2026-10-09] trang nói gửi liên kết qua email, không OTP; thư thật chưa quan sát · D-13 (OTP 4 hoặc 6 số) chỉ áp nếu thư có mã · [PENDING Q-HKG-231] · [PENDING Q-HKG-01] · K-02 (email / OTP là dữ liệu nghiệp vụ)
│      └─ Ở màn quên mật khẩu bấm liên kết «Đăng nhập» (quay lại) → về trang đăng nhập, không có request gửi liên kết đặt lại ... DN_52 P3  checklist 13.1 · [Observed KS 2026-10-09] liên kết «Đăng nhập» ở màn quên mật khẩu
│
├─ UC-09  Khóa tài khoản và hết phiên (ngưỡng chưa có) ................... 4
│  └─ [EG]  ⊘0 — không tự đặt số (K-01) ................................... 4
│      ├─ Khóa tài khoản sau N lần sai mật khẩu — Blocked: chưa có ngưỡng và tài khoản test riêng; không thử trên alias thật ... DN_53 P2  ⊘0 · [PENDING Q-HKG-40] · [PENDING Q-HKG-01] · R-16
│      ├─ Thông báo sai mật khẩu không cho biết tên đăng nhập có tồn tại (so với HKG_DN_16) — Blocked: cần tài khoản riêng để thử sai một lần ... DN_54 P2  checklist 19 · [Observed KS 2026-10-09] thông báo tên không tồn tại «Invalid username or password!» (tiếng Anh) · [PENDING Q-HKG-230] · [PENDING Q-HKG-01] · R-16 · R-22
│      ├─ Hết phiên do để yên — Blocked: chưa có thời gian hết phiên; có số rồi: để yên quá ngưỡng → bấm menu → về đăng nhập ... DN_55 P2  ⊘0 · [PENDING Q-HKG-39]
│      └─ Mất token giữa chừng (xóa Local / Session Storage, cookie của site khi đang ở Trang chủ) → bấm menu / F5 → về đăng nhập, không trắng trang, không 5xx ... DN_56 P2  checklist 19 · khác HKG_TVT_110 (màn Thư viện)
│
├─ UC-10  An toàn thông tin form đăng nhập ............................... 4
│  └─ [EG]  SQLi, XSS (checklist 19) ...................................... 4
│      ├─ SQLi `' OR '1'='1' --` ở ô tên + mật khẩu thăm dò → không vào app, không lộ lỗi SQL / stack trace ... DN_57 P0  [security] · checklist 19
│      ├─ SQLi `' OR '1'='1` ở ô mật khẩu, tên không tồn tại → không vào app, không lộ lỗi SQL ... DN_58 P1  [security] · checklist 19 · [Observed KS 2026-10-09] thông báo chung «Invalid username or password!» (tiếng Anh, D-29)
│      ├─ XSS `<script>document.title='XSS2'</script>` ở ô tên → thông báo lỗi không chạy script, tiêu đề tab không đổi ... DN_59 P1  [security] · R-19 · checklist 19
│      └─ XSS qua tham số URL trang đăng nhập (`javascript:` ở tham số chuyển hướng) → không chạy script, không phản chiếu nguyên văn ... DN_60 P2  [security] · checklist 19 · [PENDING Q-HKG-232]
│
├─ UC-11  Bổ sung sau review Jordan W7 ................................... 3
│  └─ [ST]  Phiên khi đã đăng nhập, mạng, hết phiên sớm ................... 3
│      ├─ Mở lại trang đăng nhập khi đã đăng nhập, rồi bấm Back → không hiện lại form cho người đã có phiên, không trang trắng, không 5xx ... DN_61 P2  checklist 19 · [PENDING Q-HKG-232] · Jordan W7 #26
│      ├─ Bấm «Đăng nhập» khi mất mạng (Offline) rồi bật lại mạng → không trắng trang, không treo vô hạn; bấm lại hiện thông báo lỗi đăng nhập ... DN_62 P2  [EG]  checklist mạng · khảo sát 2026-10-08 gặp server timeout · Jordan W7 #27
│      └─ Còn phiên trước hạn hết phiên (T − 2 phút) → bấm menu vẫn đăng nhập, lưới tải — Blocked tới khi Q-HKG-39 có số ... DN_63 P3  [EG]  ⊘0 · [PENDING Q-HKG-39] · đối ứng HKG_DN_55 · Jordan W7 #28
│
```

### Ma trận kỹ thuật

| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| UC-01 Landing và lối vào khi chưa đăng nhập | – | – | – | – | 1 | 3 | 2 | 6 |
| UC-02 Form đăng nhập — giao diện | – | – | – | – | 2 | 4 | – | 6 |
| UC-03 Ô tên đăng nhập | 7 | – | – | – | 3 | – | – | 10 |
| UC-04 Ô mật khẩu | 1 | – | – | – | 1 | 3 | – | 5 |
| UC-05 Gửi form bằng bàn phím, thao tác lặp | – | – | – | – | 1 | 2 | – | 3 |
| UC-06 Đăng nhập đúng theo vai trò | – | – | 5 | 3 | 1 | – | – | 9 |
| UC-07 Đăng xuất | – | – | – | 5 | 2 | – | – | 7 |
| UC-08 Quên mật khẩu | 3 | – | – | – | – | 3 | – | 6 |
| UC-09 Khóa tài khoản và hết phiên (ngưỡng chưa có) | – | – | – | – | 4 | – | – | 4 |
| UC-10 An toàn thông tin form đăng nhập | – | – | – | – | 4 | – | – | 4 |
| UC-11 Bổ sung sau review Jordan W7 | – | – | – | 1 | 2 | – | – | 3 |
Priority: P0 7 · P1 18 · P2 26 · P3 12.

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


---

## 3. Sheet «Trang chủ» — prefix `HKG_TCH_` — **35 TC**

Nguồn: spec iMeeting không có mục riêng cho Trang chủ / chuông / menu người dùng → dựng từ `IMPACT-iMeeting-20261006.md` (§1 bảng route và menu, §3 lỗi đã thấy, §5.1 thẻ phiên → màn chờ, menu mọi vai trò không phải admin), `README.md` §1 (công bố thì hệ thống gửi thông báo mời), khảo sát wave 5 §1.1 (nhóm «Quản lý phiếu» theo vai trò), wave 6 §6 (menu, «QL lịch đơn vị», «Tải ứng dụng», Observed KS 2026-10-08), checklist control (mục 1, 12, 15.4, 17, 19), D-08, D-22, D-29. Khảo sát wave 7 chưa chạy → chuông, khối nội dung ngoài thẻ phiên, menu người dùng, hành vi «Tải ứng dụng» ghi «chưa quan sát» kèm câu dự phòng (R-75).

Cổng 2 — QA ủy quyền (D-30): blueprint áp thẳng, đề xuất GỘP / BỎ đã áp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Đăng nhập đúng → `/admin` «Trang chủ» | IMPACT §1 |
| BR-02 | Phiên Công bố hiện thành thẻ ở Trang chủ; bấm thẻ → màn chờ `/admin/scheduler?meetingId=…` | IMPACT §5.1; HKG_MC_01 |
| BR-03 | Phạm vi phiên hiện trên Trang chủ theo vai trò — chưa chốt (`nguoi_duyet_tl` không thấy phiên). Bố cục Trang chủ đã quan sát (Observed KS 2026-10-09): lời chào, ô thống kê «Lịch cá nhân», «Phiên họp hôm nay / sắp tới», «Lối tắt»; nghi vấn ô «Đang diễn ra» ≠ badge thẻ «Công bố» chuyển QA | IMPACT §5.1; Q-HKG-94; Q-HKG-237 |
| BR-04 | Menu trái theo vai trò: `admin_A` đủ mục quản trị; vai trò khác chỉ Trang chủ · Quản lý phiên họp (Phiên họp, Lịch họp cá nhân) · Quản lý phiếu · Thư viện tài liệu · Tải ứng dụng; `quan_ly` thêm Loại phiên họp, Phòng họp, Lịch họp đơn vị, Phiếu lấy ý kiến (không Khách mời, Mẫu phiếu, QL lịch đơn vị) | IMPACT §5.1; Khảo sát wave 5 §1.1, wave 6 §6, wave 7 (Observed KS 2026-10-09: menu cả 8 alias) |
| BR-05 | Công bố phiên → hệ thống gửi thông báo mời đến thành phần (chuông «Thông báo» + huy hiệu số nguyên có ở mọi alias — Observed KS 2026-10-09; nội dung danh sách chuông chưa quan sát) | README §1; Q-HKG-238 |
| BR-06 | Thông báo chỉ đến người trong thành phần phiên | README §1; R-59 |
| BR-07 | Chữ trên giao diện đúng chính tả tiếng Việt; chữ tiếng Anh còn sót là Failed | D-29 |
| BR-08 | Tên hiển thị và đơn vị tài khoản seed: «QA-AUTOTEST Chủ trì», «Phòng Công nghệ thông tin» | D-22 |

Bảng quyết định — menu trái theo vai trò:

| Alias | Mục quản trị (Loại phiên · Phòng · Khách mời · Lịch họp đơn vị · Mẫu phiếu · QL lịch đơn vị) | Quản lý phiếu | Lá |
|---|---|---|---|
| `admin_A` | có đủ | Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi | HKG_TCH_09 |
| `chu_tri` | không có | Phiếu lấy ý kiến · Phiếu của tôi (Observed) | HKG_TCH_10 |
| `thanh_vien` | không có | chỉ Phiếu của tôi | HKG_TCH_11 |
| `quan_ly` | Loại phiên · Phòng · Lịch họp đơn vị có; Khách mời · Mẫu phiếu · QL lịch đơn vị không (Observed KS 2026-10-09) | Phiếu lấy ý kiến · Phiếu của tôi | HKG_TCH_12 |
| `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` | không có (IMPACT §5.1; Observed KS 2026-10-09) | chỉ Phiếu của tôi (Observed) | HKG_TCH_13 |

### Cây

```
SHEET: Trang chủ          prefix HKG_TCH          35 TC + 1 charter
│
├─ UC-01  Nội dung Trang chủ theo vai trò ................................ 8
│  ├─ [CL]  Trang chủ sau đăng nhập — happy path .......................... 3
│  │   ├─ chu_tri đăng nhập → về `/admin` «Trang chủ»; phiên QA Công bố (chu_tri là Chủ trì) hiện thẻ có tiêu đề; giờ / địa điểm / badge nếu hiện phải khớp phiên; chép mọi khối (widget, số liệu, danh sách) khác ... TCH_01 P0  ★happy · IMPACT §5.1 thẻ phiên · HKG_VDP_09 · README §1 · [Observed KS 2026-10-09] bố cục: lời chào, ô thống kê «Lịch cá nhân», «Phiên họp hôm nay / sắp tới», «Lối tắt», thẻ có giờ bắt đầu / kết thúc, badge, tiêu đề, phòng · nghi vấn ô «Đang diễn ra» ≠ badge thẻ (chuyển QA) · [PENDING Q-HKG-237] định nghĩa ô thống kê · giờ lệch → HKG_TSP_77
│  │   ├─ chu_tri bấm thẻ phiên ở Trang chủ → màn chờ `/admin/scheduler?meetingId=…` đúng phiên; Back trình duyệt về lại Trang chủ ... TCH_02 P1  IMPACT §5.1 · HKG_MC_01 (cùng lối vào với thanh_vien) · checklist 12
│  │   └─ Link / nút khác trên Trang chủ (xem tất cả, chuyển lịch, ô số liệu…) → mở đúng màn đích; chép từng link và URL đích ... TCH_03 P2  [EG]  checklist 12 · 15.4 · [Observed KS 2026-10-09] nhãn «Xem tất cả», «Lối tắt» · đích link chưa quan sát · [PENDING Q-HKG-237]
│  ├─ [AUTHZ]  Phạm vi phiên trên Trang chủ theo vai trò .................. 2
│  │   ├─ thanh_vien: phiên A (có mời thanh_vien) hiện thẻ; phiên B (không mời thanh_vien) — ghi nhận có hiện không ... TCH_04 P1  IMPACT §5.1 · KS wave 6 §6 «Quản lý lịch cá nhân — … cuộc họp cá nhân được mời tham dự hoặc nhận ủy quyền» · [PENDING Q-HKG-237] · R-59 đối chứng
│  │   └─ admin_A: phiên QA không mời admin_A — ghi nhận có hiện ở Trang chủ không ... TCH_05 P2  [PENDING Q-HKG-237] · Q-HKG-94 (phạm vi lưới /admin/meetings)
│  ├─ [ST]  Trang chủ theo trạng thái phiên ............................... 1
│  │   └─ Phiên mời chu_tri bị «Hủy phiên họp» → Trang chủ chu_tri: thẻ mất hay còn kèm badge «Đã hủy» — ghi nhận ... TCH_06 P2  D-08 badge «Đã hủy» · HKG_VDP_29 · [PENDING Q-HKG-237]
│  └─ [EG]  Nhiều phiên, trạng thái rỗng .................................. 2
│      ├─ Hai phiên QA (ngày mai, ngày mai + 1) → cả hai thẻ hiện; ghi nhận thứ tự ... TCH_07 P3  [PENDING Q-HKG-237] · Q-HKG-72 thứ tự mặc định
│      └─ Tài khoản không có phiên nào → trạng thái rỗng của Trang chủ, chép chữ; không xóa dữ liệu người khác để tạo trạng thái rỗng ... TCH_08 P3  checklist 15.4 · [Observed KS 2026-10-09] «Không có phiên họp hôm nay» / «Không có phiên họp sắp tới», «Hôm nay bạn không có lịch họp nào» · [PENDING Q-HKG-237] · D-01
│
├─ UC-02  Menu trái theo vai trò ......................................... 6
│  ├─ [AUTHZ]  Mục menu × vai trò (đối chiếu khảo sát) .................... 5
│  │   ├─ admin_A: Trang chủ · Quản lý phiên họp (Phiên họp · Loại phiên họp · Phòng họp · Khách mời · Lịch họp cá nhân · Lịch họp đơn vị) · Quản lý phiếu (Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi) · Thư viện tài liệu · QL lịch đơn vị · Tải ứng dụng ... TCH_09 P1  [Observed KS 2026-10-08] wave 6 §6 (QL lịch đơn vị) · wave 5 §1.1 (Quản lý phiếu) · IMPACT §1 (mục con Quản lý phiên họp)
│  │   ├─ chu_tri: Trang chủ · Quản lý phiên họp (Phiên họp · Lịch họp cá nhân) · Quản lý phiếu (Phiếu lấy ý kiến · Phiếu của tôi) · Thư viện tài liệu · Tải ứng dụng; không có Loại phiên họp · Phòng họp · Khách mời · Lịch họp đơn vị · Mẫu phiếu · QL lịch đơn vị ... TCH_10 P0  [Observed KS 2026-10-08] wave 6 §6 · wave 5 §1.1 · [Observed KS 2026-10-09] bộ mục khớp · route trái quyền → HKG_PQ_
│  │   ├─ thanh_vien: Trang chủ · Quản lý phiên họp (Phiên họp · Lịch họp cá nhân) · Quản lý phiếu (chỉ Phiếu của tôi) · Thư viện tài liệu · Tải ứng dụng; không có mục quản trị ... TCH_11 P0  IMPACT §5.1 · [Observed KS 2026-10-08] wave 5 §1.1 · route trái quyền → HKG_PQ_
│  │   ├─ quan_ly: có «Lịch họp đơn vị» (IMPACT: quan_ly xem được Lịch họp đơn vị); chép các mục còn lại, có / không «QL lịch đơn vị» ... TCH_12 P2  IMPACT §5.1 · D-22 · D-26 · [Observed KS 2026-10-09] bộ mục menu quan_ly (Loại phiên họp, Phòng họp, Lịch họp đơn vị, Phiếu lấy ý kiến; không Khách mời, Mẫu phiếu, QL lịch đơn vị) · [PENDING Q-HKG-259] đúng thiết kế không
│  │   └─ thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen: menu trùng bộ mục của nhóm không phải admin (như thanh_vien, phần Quản lý phiếu chép lại) ... TCH_13 P2  IMPACT §5.1 «Menu (mọi vai trò không phải admin)» · D-22 · [Observed KS 2026-10-09] bốn alias cùng bộ mục
│  └─ [CL]  Điều hướng bằng menu .......................................... 1
│      └─ admin_A bấm lần lượt từng mục menu → đúng route `/admin/…` và tiêu đề màn; mục đang chọn được làm nổi bật; ghi nhận mở / đóng nhóm menu con ... TCH_14 P2  IMPACT §1 bảng route · checklist 1 (menu / điều hướng) · 12
│
├─ UC-03  Menu người dùng (góc phải header) .............................. 2
│  └─ [CL]  Menu tài khoản ................................................ 2
│      ├─ chu_tri mở menu người dùng: tên hiển thị «QA-AUTOTEST Chủ trì»; chép mọi mục (Thông tin tài khoản, Đăng xuất…); mục Đăng xuất có mặt — luồng đăng xuất chi tiết ở sheet Đăng nhập ... TCH_15 P2  D-22 tên hiển thị · chưa quan sát · [PENDING Q-HKG-240] · đăng xuất → HKG_DN_
│      └─ «Thông tin tài khoản» (hoặc mục tương đương) → mở màn / popup, chép trường; đúng tên, đơn vị «Phòng Công nghệ thông tin»; không 500 ... TCH_16 P2  [EG]  D-22 · IMPACT §3 `/Account/Manage` → 500 (FAIL tiềm năng) · [PENDING Q-HKG-240]
│
├─ UC-04  Chuông thông báo ............................................... 11
│  ├─ [CL]  Luồng thông báo — happy path .................................. 5
│  │   ├─ chu_tri ghi số trên chuông → admin_A dựng phiên Công bố mời chu_tri → chu_tri F5 → số chuông tăng đúng 1 ... TCH_17 P1  ★happy · README §1 «công bố thì hệ thống gửi thông báo mời» · HKG_VDP_09 · [Observed KS 2026-10-09] chuông «Thông báo» + huy hiệu số nguyên (N0 ≠ 0) · nội dung danh sách chưa quan sát · [PENDING Q-HKG-238] cách đếm
│  │   ├─ chu_tri mở danh sách chuông: thông báo mới nhất ở đầu, nhắc tiêu đề phiên; chép chữ, thời gian; đúng chính tả ... TCH_18 P1  ★happy · D-29 · HKG_VDP_09 · [PENDING Q-HKG-238] chữ thông báo
│  │   ├─ chu_tri bấm thông báo mời → mở màn chờ đúng phiên (`meetingId` khớp phiên vừa dựng) ... TCH_19 P1  ★happy · [PENDING Q-HKG-20] đích deep link (vế «đúng phiên» vẫn chấm) · [Observed KS 2026-10-09] chuông có; nội dung danh sách chưa quan sát → vế bấm thông báo có thể Blocked
│  │   ├─ Sau khi bấm: thông báo đổi sang kiểu đã đọc, số chuông giảm 1; F5 vẫn giữ trạng thái đã đọc ... TCH_20 P1  [PENDING Q-HKG-238] cơ chế đánh dấu đã đọc
│  │   └─ «Đánh dấu tất cả đã đọc» (nếu có) → mọi thông báo đã đọc, số chuông về 0 / ẩn; không có nút → ghi nhận ... TCH_21 P2  chưa quan sát · [PENDING Q-HKG-238]
│  ├─ [AUTHZ]  Thông báo đúng người nhận .................................. 1
│  │   └─ Phiên chỉ mời chu_tri: chu_tri nhận thông báo (đối chứng), thanh_vien không nhận, số chuông thanh_vien không đổi ... TCH_22 P1  README §1 · HKG_VDP_06 (chưa Công bố) · R-59
│  ├─ [ST]  Thông báo theo trạng thái phiên ............................... 1
│  │   └─ Phiên đã «Hủy phiên họp»: chu_tri có thông báo hủy không (ghi nhận); bấm lại thông báo mời cũ → không 5xx, không trắng trang, ghi nhận đích ... TCH_23 P2  HKG_VDP_29 · [PENDING Q-HKG-238] thông báo hủy / thông báo mời cũ · [PENDING Q-HKG-20]
│  └─ [EG]  Nhiều thông báo, rỗng, cập nhật, XSS .......................... 4
│      ├─ Hai phiên mời chu_tri liên tiếp → số chuông tăng 2; thông báo phiên sau nằm trên ... TCH_24 P2  [PENDING Q-HKG-238] thứ tự
│      ├─ Chuông khi không còn thông báo chưa đọc: huy hiệu ẩn / hiện 0; danh sách rỗng → chép chữ ... TCH_25 P3  checklist 15.4 · [PENDING Q-HKG-238]
│      ├─ chu_tri đang đứng ở Trang chủ (không F5) khi phiên mời được Công bố → ghi nhận chuông tự cập nhật hay phải F5 ... TCH_26 P3  [PENDING Q-HKG-238]
│      └─ Phiên có tiêu đề chứa `<img src=x onerror=…>` Công bố mời chu_tri → danh sách chuông và thẻ Trang chủ hiện dạng chữ, không chạy script ... TCH_27 P1  [security] · checklist 19 · HKG_TSP_150 (lưới, form, panel, trang chủ người dự)
│
├─ UC-05  Tải ứng dụng ................................................... 1
│  └─ [CL]  Mục menu «Tải ứng dụng» ....................................... 1
│      └─ chu_tri bấm «Tải ứng dụng» → ghi nhận hành vi (tải tệp / mở trang / mã QR), tên tệp, URL; không 5xx, không trang trắng ... TCH_28 P2  [Observed KS 2026-10-08] mục menu wave 6 §6 · [Observed KS 2026-10-09] thẻ «Lối tắt» «Tải ứng dụng» · hành vi chưa quan sát · [PENDING Q-HKG-239] · D-06, D-07 (APK)
│
├─ UC-06  Giao diện chung Trang chủ ...................................... 3
│  └─ [CL]  Bố cục, chính tả, bàn phím, F5, kích thước cửa sổ ............. 3
│      ├─ Tổng thể Trang chủ: font, căn lề, chính tả mọi nhãn menu / header / thẻ; tiêu đề tab trình duyệt; Tab / Shift+Tab đi qua menu, chuông, thẻ theo thứ tự ... TCH_29 P3  checklist 1 · D-29
│      ├─ F5 trên Trang chủ → vẫn `/admin`, cùng nội dung, không về trang đăng nhập ... TCH_30 P3  checklist 17 (F5 khi đang ở màn) · R-14
│      └─ Thu nhỏ cửa sổ (rộng ~800 px) và zoom 80% / 200% → ghi nhận menu, chuông, thẻ có vỡ / bị che không ... TCH_31 P3  checklist 1 · [PENDING Q-HKG-70] responsive
│
├─ UC-07  Bổ sung sau review Jordan W7 ................................... 4
│  ├─ [ST]  Phiên chưa Công bố không sinh thẻ / thông báo ................. 1
│  │   └─ Phiên ở Chờ duyệt (chưa Công bố) mời chu_tri → Trang chủ và chuông chu_tri không có gì mới; sau khi quan_ly Công bố thì thẻ và thông báo xuất hiện ... TCH_32 P1  [AUTHZ]  README §1 «công bố thì hệ thống gửi thông báo mời» · IMPACT §5.1 · HKG_VDP_06 · R-59 · [PENDING Q-HKG-237] thẻ · [PENDING Q-HKG-238] thông báo
│  ├─ [AUTHZ]  Người tham gia nhận thông báo mời .......................... 1
│  │   └─ thanh_vien là Người tham gia của phiên Công bố → nhận thông báo mời (đối xứng dương của HKG_TCH_22); chu_tri làm đối chứng ... TCH_33 P1  README §1 · R-59 · [PENDING Q-HKG-238]
│  ├─ [EG]  Thông báo của phiên đã xóa .................................... 1
│  │   └─ Sau khi phiên bị Hủy rồi Xóa: bấm thông báo mồ côi trong chuông chu_tri → không 5xx, không trắng trang; ghi nhận đích ... TCH_34 P3  HKG_TCH_23 · [PENDING Q-HKG-20] · [PENDING Q-HKG-238] · D-01
│  └─ [CL]  Lối về Trang chủ .............................................. 1
│      └─ Bấm logo / tên hệ thống ở header khi đang ở màn khác → về Trang chủ `/admin` ... TCH_35 P3  checklist 1 (điều hướng) · chưa quan sát logo bấm được
│
```

### Ma trận kỹ thuật

| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| UC-01 Nội dung Trang chủ theo vai trò | – | – | – | 1 | 3 | 2 | 2 | 8 |
| UC-02 Menu trái theo vai trò | – | – | – | – | – | 1 | 5 | 6 |
| UC-03 Menu người dùng (góc phải header) | – | – | – | – | 1 | 1 | – | 2 |
| UC-04 Chuông thông báo | – | – | – | 1 | 4 | 5 | 1 | 11 |
| UC-05 Tải ứng dụng | – | – | – | – | – | 1 | – | 1 |
| UC-06 Giao diện chung Trang chủ | – | – | – | – | – | 3 | – | 3 |
| UC-07 Bổ sung sau review Jordan W7 | – | – | – | – | 1 | 1 | 2 | 4 |
Priority: P0 3 · P1 11 · P2 12 · P3 9.

### Bảng happy path

| Luồng | Lá |
|---|---|
| Đăng nhập chu_tri → Trang chủ thấy thẻ phiên vừa Công bố | HKG_TCH_01 |
| Bấm thẻ phiên → màn chờ đúng phiên | HKG_TCH_02 |
| Công bố phiên → số chuông tăng 1 | HKG_TCH_17 |
| Mở danh sách chuông → thông báo mời nhắc đúng phiên | HKG_TCH_18 |
| Bấm thông báo → màn chờ đúng phiên | HKG_TCH_19 |

### Ma trận control

| Control | Lá |
|---|---|
| Thẻ phiên (tiêu đề, giờ, địa điểm, badge) | HKG_TCH_01, 02, 04–07, 27, 29 |
| Link / nút ngoài thẻ | HKG_TCH_03 |
| Menu trái (mục, mục con, làm nổi bật, mở / đóng nhóm) | HKG_TCH_09–14 |
| Menu người dùng + «Thông tin tài khoản» | HKG_TCH_15, 16 |
| Chuông: huy hiệu, danh sách, đã đọc, đánh dấu tất cả | HKG_TCH_17–26 |
| Mục «Tải ứng dụng» | HKG_TCH_28 |
| Bố cục, bàn phím Tab, F5, thu nhỏ / zoom | HKG_TCH_29–31 |

### Ranh giới với sheet khác

- Đăng nhập, đăng xuất, hết phiên → `HKG_DN_`; ở đây chỉ mở menu người dùng và thấy mục Đăng xuất (HKG_TCH_15).
- Route trái quyền (mở URL màn quản trị, trang trắng) → `HKG_PQ_`; ở đây chỉ kiểm mục hiện trên menu.
- Quyền vào form phiên và hiển thị lưới Phiên họp → `HKG_TSP_`, `HKG_DSP_`; lối vào phiên từ Trang chủ cùng đích với HKG_MC_01; tạo / Công bố phiên → HKG_VDP_08, 09; hủy phiên → HKG_VDP_29; múi giờ → HKG_TSP_77.
- XSS tiêu đề phiên ở lưới, form, panel → HKG_TSP_150; ở đây chỉ phần thẻ Trang chủ và chuông (HKG_TCH_27).
- Lịch cá nhân / đơn vị (lưới lịch) → `HKG_LH_`.

### Đề xuất GỘP / BỎ

- GỘP: bốn alias `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` vào một lá HKG_TCH_13 (cùng menu chung).
- GỘP: kiểm từng mục menu trái bằng một lá HKG_TCH_14 (một vòng bấm, chép URL từng mục).
- BỎ: kiểm riêng thứ tự và chữ của từng widget Trang chủ — khảo sát wave 7 (2026-10-09) đã thấy các khối (lời chào, ô thống kê, hôm nay / sắp tới, Lối tắt) nhưng chưa có spec nghiệp vụ cho từng khối; vẫn gom vào HKG_TCH_01, 03, 08, 29 và Q-HKG-237 (đã thu hẹp), không tách lá (giữ số lá, R-53).
- BỎ: nhập chuỗi dài / emoji vào tiêu đề để xem thẻ Trang chủ — đã phủ ở form phiên (`HKG_TSP_`), thẻ Trang chủ chỉ giữ XSS (HKG_TCH_27).

### Ngoài phạm vi

- Vai trò chưa có tài khoản (khách mời, quản trị cuộc họp, chuẩn bị tài liệu) — Q-HKG-01.
- Thông báo đẩy trên app mobile (Figma mobile chỉ tham khảo) và gửi Email mời (D-30: không bật «Gửi Email» trong batch).
- Đổi mật khẩu, sửa thông tin tài khoản — spec không có; `/Account/Manage` đang 500 (IMPACT §3) chỉ ghi nhận ở HKG_TCH_16.
- Tải nặng / nhiều thông báo hàng loạt để thử giới hạn chuông — cần đồng ý rõ ràng.
- Vai trò `nguoi_duyet_tl` không thấy phiên trên Trang chủ (IMPACT §5.1) dùng làm nguồn «Trang chủ rỗng» ở HKG_TCH_08, không có lá riêng.


---

## 4. Sheet «Lịch họp» — prefix `HKG_LH_` — **84 TC**

Nguồn: UC «Lịch họp.docx» (3 UC lịch cá nhân: Thành phần tham dự · Người chuẩn bị / duyệt tài liệu · Người nhận ủy quyền từ đơn vị; 1 UC lịch đơn vị: Người quản lý lịch của đơn vị) · sheet «Quản lý lịch cá nhân» (3 UC «Xem») · sheet «Quản lý lịch đơn vị» (1 UC «Xem danh sách lịch họp của đơn vị») · khảo sát `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §6 (nhãn `[Observed KS 2026-10-08]`: tiêu đề «Quản lý lịch cá nhân», mô tả, CHÚ THÍCH 4 mục, Today · Day · Week · Month · Year · Agenda, menu «QL lịch đơn vị» của admin_A) · `IMPACT-iMeeting-20261006.md` §1, §3, §5.1, §5.3 · D-08, D-22, D-26, D-29, D-30.
Màn: `/admin/scheduler` (lịch cá nhân), `/admin/scheduler-organization` (lịch đơn vị), `/admin/organization-unit-calendar-managers` (QL lịch đơn vị — gán người quản lý lịch cho từng đơn vị). Spec chỉ có UC «Xem»: **không có quy tắc trường, ngưỡng, định dạng ngày, múi giờ** → lá ghi nhận + câu hỏi, không tự đặt chuẩn (K-01). Nhãn bên trong màn lịch đơn vị và QL lịch đơn vị **chưa quan sát** (khảo sát wave 7 chưa chạy lúc viết) → viết theo spec, nối câu dự phòng «nhãn khác → làm theo nhãn thật» (R-75).
Cổng 2 — QA ủy quyền theo D-30; cổng nghiệp vụ vẫn giữ (PENDING / Blocked), không log bug (H-02).
Dữ liệu: mỗi case dựng phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên[ k]` (hậu tố SAU RUN_ID, R-54) Công bố ngày mai 09:00–11:00 Phòng 202 trừ khi bước ghi khác; sau case xóa phiên rồi **đọc lại lịch** của người đã xem (không còn sự kiện mồ côi — D-01, D-02). Màn QL lịch đơn vị là cấu hình dùng chung → chỉ thêm / gỡ người `QA-AUTOTEST …`, dòng D-26 («QA-AUTOTEST Quản lý lịch» của `quan_ly`) không bao giờ bị sửa; không chạy song song với HKG_UQ_49…71 và HKG_LH_52…61 (R-82).
Helper riêng: `tc-data/lh-chung.js`. Nguồn TC: `lh-a.js` (01–41) · `lh-b.js` (42–81) · `lh.js` gộp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Lịch cá nhân hiển thị cuộc họp người dùng được mời tham dự hoặc nhận ủy quyền; có CHÚ THÍCH 4 mục Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền | Observed KS §6 · UC Lịch họp cá nhân |
| BR-02 | Thanh công cụ: Today · Day · Week · Month · Year · Agenda, nút trước / sau (nhãn tiếng Anh trên UI mới) | Observed KS §6 · IMPACT §1, §3 |
| BR-03 | Chủ trì · Thư ký · Người tham gia · Người hỗ trợ · người nhận ủy quyền thấy phiên mình có tên; người không được mời thì không thấy | UC Lịch họp cá nhân · R-59 |
| BR-04 | Người chuẩn bị / duyệt tài liệu của chủ đề thấy phiên trên lịch cá nhân — chưa chốt | UC Lịch họp cá nhân (người duyệt TL) · Q-HKG-49 |
| BR-05 | Phiên hiện trên lịch từ lúc Công bố; trạng thái khác (Bản nháp, Chờ duyệt, Từ chối, Đã hủy) — chưa chốt | CHNND_148 · Q-HKG-241 |
| BR-06 | Giờ, ngày, tiêu đề trên sự kiện khớp phiên; múi giờ / định dạng giờ chưa chốt | UC Lịch họp cá nhân · HKG_TSP_77 · Q-HKG-242 |
| BR-07 | Màu nền sự kiện theo trạng thái tham dự của người xem (khớp ô CHÚ THÍCH); màu cho ủy quyền chưa chốt | Observed KS §6 · MTT_59 · Q-HKG-111 · Q-HKG-243 |
| BR-08 | Bấm sự kiện mở popup / màn chờ của đúng phiên (`meetingId`) | IMPACT §5.1 · HKG_MC_02 |
| BR-09 | Lịch cá nhân chỉ để xem: không tạo / sửa / xóa phiên từ lịch (kéo thả, kéo giãn, Delete) | UC chỉ có «Xem» · CHNND_165 · Q-HKG-246 |
| BR-10 | Lịch đơn vị chỉ dành cho Người quản lý lịch của đơn vị; hiện phiên mời đơn vị đó | UC Lịch họp đơn vị · IMPACT §5.1 · D-26 |
| BR-11 | Màn «QL lịch đơn vị» chỉ admin: gán / gỡ người quản lý lịch theo đơn vị; người được gán thấy menu «Lịch họp đơn vị» | Observed KS §6 (menu) · UC Lịch họp đơn vị · Q-HKG-245 |
| BR-12 | Người không có quyền vào màn quản trị: ẩn menu, mở thẳng URL không lộ dữ liệu (hiện trạng: trang trắng) | IMPACT §5.1, §5.3 · R-14 · R-60 |

Bảng quyết định — phiên nào hiện trên lịch cá nhân của người X (R-59; ô «?» = PENDING):

| Điều kiện của X với phiên | Trạng thái phiên | Hiện trên lịch X? | Lá |
|---|---|---|---|
| Có tên cá nhân (Chủ trì / Thư ký / Tham gia / Hỗ trợ) | Công bố | Có | HKG_LH_07, 27 |
| Không có tên | Công bố | Không | HKG_LH_07 |
| Có tên | Bản nháp / Chờ duyệt / Từ chối | ? (Q-HKG-241) | HKG_LH_08 |
| Có tên | Công bố rồi Hủy | ? (Q-HKG-241) | HKG_LH_09 |
| Không có tên, là người tạo (admin) | Công bố | ? (Q-HKG-241) | HKG_LH_10 |
| Có tên cá nhân + đơn vị chứa X được mời | Công bố | Có, 1 hay 2 sự kiện ? | HKG_LH_11 |
| Người duyệt tài liệu của chủ đề, không có tên | Công bố | ? (Q-HKG-49) | HKG_LH_13 |
| Người nhận ủy quyền (cá nhân) chưa Đồng ý | Công bố | ? (Q-HKG-243) | HKG_LH_39 |
| Người ủy quyền sau khi người nhận Đồng ý | Công bố | ? (Q-HKG-243) | HKG_LH_40 |
| Người nhận ủy quyền từ đơn vị | Công bố | Có, màu ? | HKG_LH_41 |

Bảng quyết định — vai trò × màn:

| Vai trò | Lịch cá nhân | Lịch đơn vị | QL lịch đơn vị | Lá |
|---|---|---|---|---|
| thanh_vien / chu_tri / thu_ky / ho_tro / nguoi_duyet_tl / nguoi_uy_quyen | Có | Không | Không | HKG_LH_02, 59–60, 76 |
| quan_ly (QL lịch Phòng CNTT, D-26) | Có | Có | Không | HKG_LH_52, 77 |
| admin_A | Có | ? (Q-HKG-244) | Có | HKG_LH_58, 62–75 |
| nguoi_uy_quyen sau khi được gán QL | Có | Có | Không | HKG_LH_65–66 |
| Ẩn danh | Không (về đăng nhập) | Không | Không | HKG_LH_06 |

### Cây

```
SHEET: Lịch họp          prefix HKG_LH          84 TC + 1 charter
│
├─ UC-01  Lịch họp cá nhân — lối vào và phiên được hiển thị .............. 13
│  ├─ [CL]  Lối vào, giao diện tổng (checklist 1) ......................... 5
│  │   ├─ thanh_vien mở «Quản lý phiên họp › Lịch họp cá nhân» → `/admin/scheduler`: tiêu đề «Quản lý lịch cá nhân», mô tả, CHÚ THÍCH 4 mục, thanh công cụ Today · Day · Week · Month · Year · Agenda ... LH_01 P1  ★happy · [Observed KS 2026-10-08] §6 (chu_tri) · IMPACT §5.1 (menu, route) · UC Lịch họp cá nhân — Thành phần tham dự
│  │   ├─ Các vai trò chu_tri, thu_ky, ho_tro, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen, admin_A đều có menu «Lịch họp cá nhân» và mở được cùng bố cục ... LH_02 P2  [DT]  IMPACT §5.1 · 3 UC lịch cá nhân (thành phần, người duyệt / chuẩn bị TL, người nhận ủy quyền)
│  │   ├─ Chính tả tiêu đề / mô tả / chú thích; zoom 80% / 200% không vỡ bố cục, chú thích không đè lịch ... LH_03 P3  checklist 1 · D-29
│  │   ├─ Nhãn thanh công cụ là tiếng Anh (Today / Day / Week / Month / Year / Agenda, nút Previous / Next) trên giao diện tiếng Việt ... LH_04 P2  FAIL tiềm năng IMPACT §3 · [Observed KS 2026-10-08] [Observed KS 2026-10-09] nhãn tiếng Anh: Previous/Next/Today/Day/Week/Month/Year/Agenda · chữ tiếng Việt chuẩn [PENDING Q-HKG-242]
│  │   └─ Tab / Shift+Tab qua thanh công cụ lịch: thứ tự focus, Enter trên «Today» / «Week» chuyển đúng ... LH_05 P3  checklist 1 · Q-HKG-70
│  ├─ [AUTHZ]  Chưa đăng nhập (R-14) ...................................... 1
│  │   └─ Ẩn danh mở `/admin/scheduler` → về đăng nhập; không có response API nào trả danh sách sự kiện / phiên ... LH_06 P1  R-14 · checklist 19 · quay lại đâu sau đăng nhập: sheet Đăng nhập (HKG_DN_) — không lặp
│  └─ [DT]  Phiên nào hiện trên lịch cá nhân (R-59) ....................... 7
│      ├─ Phiên Công bố mời thanh_vien hiện; phiên Công bố cùng ngày KHÔNG mời thanh_vien (đối chứng: hiện ở lịch chu_tri) không hiện trên lịch thanh_vien ... LH_07 P0  R-59 · UC Lịch họp cá nhân · mô tả màn «cuộc họp … được mời tham dự hoặc nhận ủy quyền» [Observed KS 2026-10-08]
│      ├─ Phiên Bản nháp / Chờ duyệt / bị Từ chối duyệt có thanh_vien trong thành phần: ghi nhận có hiện trên lịch không ... LH_08 P2  [PENDING Q-HKG-241] · CHNND_148 (mời gửi khi Công bố)
│      ├─ Phiên Công bố rồi bị Hủy (chưa xóa): ghi nhận còn trên lịch thanh_vien không; còn thì bấm vào thấy trạng thái «Đã hủy» ... LH_09 P1  [PENDING Q-HKG-241] · D-08 (badge «Đã hủy») · hủy + xóa → biến mất: HKG_VDP_65 (không lặp)
│      ├─ admin_A tạo phiên nhưng không có trong thành phần: ghi nhận phiên có trên lịch cá nhân admin_A không ... LH_10 P3  [EG]  [PENDING Q-HKG-241]
│      ├─ thanh_vien được mời cá nhân và đơn vị «Phòng Công nghệ thông tin» (có thanh_vien) cũng được mời: ghi nhận lịch cá nhân 1 hay 2 sự kiện ... LH_11 P3  [EG]  [PENDING Q-HKG-241] · D-22 (mọi tài khoản thuộc Phòng CNTT) · Q-HKG-123 (trường hợp ủy quyền tương tự)
│      ├─ chu_tri vừa là Chủ trì vừa được chọn thêm ở Người tham gia (form cho chọn) → lịch chu_tri chỉ 1 sự kiện ... LH_12 P2  [EG]  README §11 (một người nhiều vai) · form không cho chọn trùng → ghi lại, phần lịch Not applicable
│      └─ nguoi_duyet_tl là Người duyệt tài liệu của chủ đề (không trong thành phần) → phiên Công bố hiện trên lịch cá nhân nguoi_duyet_tl ... LH_13 P1  UC «Xem lịch cá nhân - Người chuẩn bị và người duyệt tài liệu» · [PENDING Q-HKG-49] (IMPACT 2026-10-06: không thấy)
│
├─ UC-02  Chế độ xem và điều hướng ....................................... 13
│  ├─ [CL]  Chế độ xem Day / Week / Month / Year / Agenda (Syncfusion — IMPACT §1) ... 7
│  │   ├─ Week: hai phiên ngày mai và ngày mai + 1 nằm đúng hai cột ngày, đúng khung giờ ... LH_14 P2  UC Lịch họp cá nhân · IMPACT §1 · giờ lệch → gắn HKG_TSP_77
│  │   ├─ Day: chuyển sang Day, tới ngày mai → sự kiện chiếm đúng 09:00–11:00, ngày khác không có ... LH_15 P2  UC Lịch họp cá nhân · [Observed KS 2026-10-08] nút Day
│  │   ├─ Month: ô ngày mai có sự kiện của phiên; ô ngày mai + 1 (không phiên QA) không có sự kiện QA ... LH_16 P2  UC Lịch họp cá nhân · [Observed KS 2026-10-08] nút Month
│  │   ├─ Year: ghi nhận cách đánh dấu ngày có phiên; bấm ngày mai → ghi nhận chuyển tới chế độ nào ... LH_17 P3  [PENDING Q-HKG-242]
│  │   ├─ Agenda: liệt kê phiên ngày mai kèm giờ; hai phiên tạo ngược thứ tự (14:00 trước, 09:00 sau) hiện theo giờ tăng dần ... LH_18 P2  UC Lịch họp cá nhân · checklist 15 (thứ tự) · [Observed KS 2026-10-08] nút Agenda
│  │   ├─ Agenda ở khoảng không có phiên → trạng thái rỗng: chép nguyên văn, không 5xx ... LH_19 P3  checklist 15.4 · chữ rỗng [PENDING Q-HKG-242]
│  │   └─ Chế độ mặc định khi mở, ngày đầu tuần, định dạng tiêu đề khoảng ngày và định dạng giờ trên sự kiện: ghi nhận ... LH_20 P3  [Observed KS 2026-10-09] tuần bắt đầu Chủ nhật, khoảng ngày «04 - 10 Tháng 10 2026» · chế độ mặc định, định dạng giờ trên ô [PENDING Q-HKG-242] · checklist 5 · brief: không tự đặt chuẩn
│  └─ [ST]  Điều hướng Today / Previous / Next ............................ 6
│      ├─ Week: Next → 7 ngày kế tiếp, tiêu đề khoảng đổi; Previous hai lần → tuần trước tuần hiện tại; Today → tuần chứa hôm nay, ô hôm nay nổi bật ... LH_21 P2  [Observed KS 2026-10-08] Today · [Observed KS 2026-10-09] tuần bắt đầu Chủ nhật, khoảng «04 - 10 Tháng 10 2026» · UC ghi chú «Thiếu chuyển đổi giữa các chế độ xem lịch»
│      ├─ Day / Month / Year: Next và Previous tiến lùi đúng 1 ngày / 1 tháng / 1 năm (đọc tiêu đề khoảng) ... LH_22 P2  checklist 5
│      ├─ Đang ở Month tháng sau → bấm Day: ghi nhận ngày được hiển thị (giữ ngữ cảnh hay về hôm nay) ... LH_23 P3  [PENDING Q-HKG-242]
│      ├─ Bấm tiêu đề khoảng ngày → bảng chọn ngày (nếu có) → chọn ngày mai + 30 → lịch nhảy tới khoảng chứa ngày đó ... LH_24 P3  checklist 5 · chưa quan sát bảng chọn — không có → Not applicable
│      ├─ Đổi sang Month + Next rồi F5: ghi nhận giữ chế độ / tháng hay về mặc định ... LH_25 P3  [EG]  [PENDING Q-HKG-55]
│      └─ Next sang tuần sau rồi Previous về: sự kiện phiên QA vẫn hiện (tải lại đúng khi điều hướng) ... LH_26 P2  [EG]  EG — sự kiện mất sau điều hướng
│
├─ UC-03  Ngày giờ, nội dung và màu sự kiện .............................. 17
│  ├─ [EP]  Ngày giờ sự kiện .............................................. 5
│  │   ├─ Phiên Công bố ngày mai 09:00–11:00 → lịch thanh_vien có sự kiện đúng ngày, đúng giờ bắt đầu – kết thúc, đúng tiêu đề như form phiên ... LH_27 P0  ★happy · UC Lịch họp cá nhân · CHNND_148 · lệch 7 tiếng → Failed gắn HKG_TSP_77 · Trang chủ: HKG_VDP_09 (không lặp)
│  │   ├─ Phiên hôm nay (giờ hiện tại + 10 phút): Day hôm nay có sự kiện đúng khung giờ, sau vạch giờ hiện tại (nếu lịch có vạch) ... LH_28 P2  R-56 · UC Lịch họp cá nhân
│  │   ├─ Múi giờ hiển thị: ghi giờ trên lịch khi máy ở UTC+7 và khi đổi máy sang UTC+0 (cùng phiên) ... LH_29 P3  [PENDING Q-HKG-242] · checklist 5 (múi giờ ⚠ HỎI QA) · case gốc HKG_TSP_77
│  │   ├─ Phiên qua nửa đêm (ngày mai 22:00 → ngày mai + 1 01:00): ghi nhận hiển thị ở Week / Month / Agenda ... LH_30 P3  [PENDING Q-HKG-125] · brief: ghi nhận
│  │   └─ Phiên kéo dài nhiều ngày (ngày mai 09:00 → ngày mai + 2 11:00): ghi nhận sự kiện trải mấy ngày ở Week / Month ... LH_31 P3  [EG]  [PENDING Q-HKG-125]
│  ├─ [EG]  Trùng giờ, nhiều sự kiện, nội dung dài ........................ 5
│  │   ├─ Hai phiên cùng ngày mai 09:00–11:00 (Phòng 202, Phòng 204) mời thanh_vien → Week và Day hiện cả hai, không đè mất, bấm được từng sự kiện ... LH_32 P1  brief «nhiều phiên cùng giờ» · Q-HKG-101 · HKG_TSP_51 (trùng phòng)
│  │   ├─ Ba phiên chồng một phần (09:00–11:00, 10:00–12:00, 10:30–11:30): Day hiện 3 khối cạnh nhau, giờ từng khối đúng ... LH_33 P2  EG — sự kiện chồng
│  │   ├─ Bốn phiên cùng ngày mai: ô Month ghi nhận cách hiện (đủ 4 hay «+n»); bấm «+n» (nếu có) liệt kê đủ 4 ... LH_34 P2  checklist 15 · nhãn «+n» chưa quan sát
│  │   ├─ Tiêu đề phiên dài (dữ liệu thăm dò, không phải ngưỡng) → sự kiện cắt gọn / tooltip, không vỡ ô; popup hiện đủ tiêu đề ... LH_35 P3  checklist 15 · Q-HKG-104 (giới hạn tiêu đề)
│  │   └─ Tiêu đề có ký tự đặc biệt và thẻ HTML `<b>` → sự kiện hiện nguyên văn dạng chữ ... LH_36 P2  checklist 19 (hiển thị an toàn)
│  └─ [DT]  Màu sự kiện theo trạng thái tham dự (CHÚ THÍCH) ............... 7
│      ├─ Phiên vừa Công bố (thanh_vien chưa phản hồi) → màu nền sự kiện = màu ô «Chưa phản hồi» ở CHÚ THÍCH (đọc `background-color`) ... LH_37 P1  [Observed KS 2026-10-08] CHÚ THÍCH · UC Lịch họp cá nhân
│      ├─ Bốn phiên trên lịch thanh_vien ở 4 trạng thái (Chưa phản hồi, Xác nhận tham gia, Báo vắng, nhận ủy quyền rồi Đồng ý) → mỗi màu khớp đúng ô chú thích và 4 màu khác nhau ... LH_38 P1  [Observed KS 2026-10-08] CHÚ THÍCH · MTT_59 · màu đơn lẻ Tham gia / Vắng mặt: HKG_MC_34 / HKG_MC_57 (không lặp)
│      ├─ nguoi_uy_quyen nhận ủy quyền, CHƯA Đồng ý: ghi nhận sự kiện có trên lịch không và màu nào ... LH_39 P2  [PENDING Q-HKG-243] · Q-HKG-111 · có phiên sau Đồng ý: HKG_UQ_24 (không lặp)
│      ├─ Lịch người ủy quyền (thanh_vien) sau khi người nhận Đồng ý: ghi nhận sự kiện còn không, màu nào ... LH_40 P2  [PENDING Q-HKG-243] · Q-HKG-111
│      ├─ Ủy quyền từ đơn vị: quan_ly ủy quyền đại diện đơn vị cho thanh_vien → lịch cá nhân thanh_vien có phiên; màu ghi nhận ... LH_41 P2  UC «Xem lịch cá nhân - Người nhận ủy quyền từ đơn vị» · HKG_UQ_55 · màu [PENDING Q-HKG-243]
│      ├─ Xác nhận tham gia ở màn chờ rồi quay về lịch (không F5): ghi nhận màu đổi ngay hay cần F5; sau F5 phải là «Tham gia» ... LH_42 P3  [EG]  EG · [Observed KS 2026-10-08] CHÚ THÍCH
│      └─ Báo vắng rồi Xác nhận tham gia lại (nút còn) → màu từ «Vắng mặt» về «Tham gia» ... LH_43 P2  [ST]  MTT_3 · nút không còn sau Báo vắng → ghi lại, Not applicable · Q-HKG-111
│
├─ UC-04  Bấm sự kiện và giới hạn thao tác trên lịch ..................... 8
│  ├─ [CL]  Bấm sự kiện (IMPACT §5.1: popup) .............................. 3
│  │   ├─ Week: bấm sự kiện → popup (hoặc màn chờ) — chép nội dung, có đường tới màn chờ đúng `meetingId` của phiên ... LH_44 P1  IMPACT §5.1 · [Observed KS 2026-10-09] popup: trạng thái cá nhân, THỜI GIAN, ĐỊA ĐIỂM / PHÒNG HỌP, LOẠI CUỘC HỌP, nút «Quản trị», «Chi tiết» · checklist 17 · mở màn chờ: HKG_MC_02 (không lặp)
│  │   ├─ Popup sự kiện đóng được bằng X, Esc, bấm ra ngoài; lịch giữ nguyên ngày đang xem ... LH_45 P3  checklist 14
│  │   └─ Bấm sự kiện ở Month và ở Agenda → mở cùng phiên (meetingId khớp với Week) ... LH_46 P2  checklist 17
│  ├─ [EG]  Phiên thay đổi khi lịch đang mở ............................... 1
│  │   └─ thanh_vien đang mở lịch; admin_A hủy + xóa phiên ở cửa sổ khác → thanh_vien bấm sự kiện cũ (không F5): không 5xx, không trắng trang; F5 thì sự kiện mất ... LH_47 P2  EG · HKG_VDP_65 (mất sau F5 — không lặp phần đó)
│  └─ [EG]  Lịch chỉ để xem — UC chỉ có «Xem» ............................. 4
│      ├─ Double-click ô trống ở Week: ghi nhận có mở hộp tạo sự kiện không; có thì đóng không lưu ... LH_48 P2  [PENDING Q-HKG-246] · UC chỉ có Xem
│      ├─ thanh_vien kéo thả sự kiện sang 14:00 → giờ phiên (admin_A đọc ở form) vẫn 09:00–11:00 ... LH_49 P1  thanh_vien không sửa được phiên (ma trận màn quản lý phiên) · CHNND_165 (sửa giờ Công bố phải duyệt lại) · [PENDING Q-HKG-246] phần cho kéo
│      ├─ thanh_vien kéo giãn mép dưới sự kiện tới 12:00 → giờ kết thúc phiên không đổi ... LH_50 P2  CHNND_165 · [PENDING Q-HKG-246] phần cho kéo
│      └─ thanh_vien chọn sự kiện, nhấn Delete → phiên không bị xóa, F5 sự kiện vẫn còn ... LH_51 P2  UC chỉ có Xem · checklist 18
│
├─ UC-05  Lịch họp đơn vị ................................................ 10
│  ├─ [CL]  Xem lịch đơn vị `/admin/scheduler-organization` ............... 7
│  │   ├─ quan_ly mở «Lịch họp đơn vị» → URL `/admin/scheduler-organization`, chép tiêu đề / chú thích / thanh công cụ; phiên mời đơn vị «Phòng Công nghệ thông tin» có sự kiện ngày mai 09:00–11:00 ... LH_52 P1  ★happy · UC Lịch họp đơn vị — Người quản lý lịch của đơn vị · IMPACT §5.1 · D-26 · nhãn chưa quan sát · có phiên: HKG_UQ_52
│  │   ├─ Lịch đơn vị ở Day / Month / Agenda: sự kiện phiên đơn vị đúng ngày giờ; Today / Previous / Next chạy như lịch cá nhân ... LH_53 P2  UC Lịch họp đơn vị · gộp chế độ xem (D-30)
│  │   ├─ Phiên chỉ mời cá nhân thanh_vien (không mời đơn vị): ghi nhận có hiện trên lịch đơn vị không ... LH_54 P2  [DT]  [PENDING Q-HKG-244] · sheet «Quản lý lịch đơn vị» dòng 9 «Xem danh sách lịch họp của đơn vị»
│  │   ├─ Phiên mời một đơn vị khác (không phải Phòng CNTT): ghi nhận có hiện trên lịch đơn vị của quan_ly không; phiên mời Phòng CNTT cùng ngày (đối chứng) hiện ... LH_55 P1  [DT]  R-59 · UC Lịch họp đơn vị · cha / con: HKG_UQ_85 · [PENDING Q-HKG-244]
│  │   ├─ Màu sự kiện trên lịch đơn vị sau khi quan_ly Xác nhận tham gia cho đơn vị: ghi nhận màu, có CHÚ THÍCH không ... LH_56 P2  [PENDING Q-HKG-243] · Q-HKG-122
│  │   ├─ Bấm sự kiện ở lịch đơn vị → màn chờ của đơn vị đúng `meetingId` ... LH_57 P2  HKG_UQ_49 (đường vào) · Q-HKG-110
│  │   └─ admin_A: ghi nhận có menu «Lịch họp đơn vị» không; mở URL thấy đơn vị nào ... LH_58 P3  [EG]  [PENDING Q-HKG-244]
│  └─ [AUTHZ]  Ai được xem lịch đơn vị .................................... 3
│      ├─ thanh_vien (không là QL lịch đơn vị): menu không có «Lịch họp đơn vị»; mở thẳng URL → không thấy sự kiện của đơn vị ... LH_59 P0  UC Lịch họp đơn vị (tác nhân: Người quản lý lịch của đơn vị) · IMPACT §5.1 (menu) · route này chưa quét; route cấm khác [Observed KS 2026-10-09] → /auth/unauthorized «Không đủ quyền truy cập» · trang trắng không thông báo (route chưa quét) = FAIL tiềm năng IMPACT §5.3
│      ├─ chu_tri, ho_tro, nguoi_duyet_tl mở thẳng URL lịch đơn vị → không thấy sự kiện của đơn vị ... LH_60 P1  [DT]  UC Lịch họp đơn vị · ma trận đủ vai trò: sheet Phân quyền tổng (HKG_PQ_)
│      └─ thanh_vien phát lại request tải sự kiện lịch đơn vị (mẫu của quan_ly) bằng token của mình → 4xx, không trả phiên đơn vị ... LH_61 P0  [security] · R-60 · R-72 · R-81
│
├─ UC-06  QL lịch đơn vị — gán người quản lý lịch ........................ 18
│  ├─ [CL]  Màn QL lịch đơn vị (admin_A) .................................. 2
│  │   ├─ admin_A mở menu «QL lịch đơn vị» → `/admin/organization-unit-calendar-managers`; chọn «Phòng Công nghệ thông tin» → có dòng «QA-AUTOTEST Quản lý lịch» ... LH_62 P1  ★happy · [Observed KS 2026-10-08] menu «QL lịch đơn vị» · [Observed KS 2026-10-09] màn: «Người quản lý lịch đơn vị», «Đơn vị», «Chọn đơn vị» (gần trống tới khi chọn đơn vị) · IMPACT §5.1 · D-26 · nhãn trong màn chưa quan sát
│  │   └─ Cây đơn vị: mở rộng / thu gọn; chọn đơn vị chưa có người QL → trạng thái rỗng chép nguyên văn; chính tả, zoom 80% / 200% ... LH_63 P3  checklist 1 · 15.4 · D-29
│  ├─ [ST]  Gán / gỡ người quản lý lịch ................................... 5
│  │   ├─ Thêm nguoi_uy_quyen làm QL lịch «Phòng Công nghệ thông tin» → Lưu → có dòng mới, F5 còn; dòng D-26 giữ nguyên ... LH_64 P0  ★happy · UC Lịch họp đơn vị · D-26 · R-82 (chỉ đối tượng QA-AUTOTEST, khôi phục sau case)
│  │   ├─ Sau khi gán: nguoi_uy_quyen thấy menu «Lịch họp đơn vị» và phiên mời Phòng CNTT; quan_ly vẫn thấy ... LH_65 P1  UC Lịch họp đơn vị · [PENDING Q-HKG-245] phần nhiều người QL
│  │   ├─ Gỡ nguoi_uy_quyen → hộp xác nhận (chép câu) → Xác nhận → dòng mất, F5 vẫn mất; nguoi_uy_quyen không còn thấy lịch đơn vị ... LH_66 P1  checklist 14 · 18
│  │   ├─ Gỡ → hộp xác nhận → Hủy → dòng còn .............................. LH_67 P2  checklist 14
│  │   └─ Sửa dòng người QL (nếu có nút): đổi nguoi_uy_quyen → nguoi_duyet_tl; ghi nhận có chức năng sửa không ... LH_68 P2  [PENDING Q-HKG-245] · checklist 18
│  ├─ [EP]  Ràng buộc khi thêm ............................................ 7
│  │   ├─ Lưu khi chưa chọn người: ghi nhận chặn / chữ lỗi; không có dòng rỗng sau F5 ... LH_69 P2  [PENDING Q-HKG-245] · spec không ghi bắt buộc
│  │   ├─ Thêm nguoi_uy_quyen lần 2 cho cùng đơn vị: ghi nhận chặn trùng hay nhân đôi ... LH_70 P2  [EG]  [PENDING Q-HKG-245]
│  │   ├─ Gán nguoi_uy_quyen cho Phòng CNTT và một đơn vị thứ hai: ghi nhận lịch đơn vị có chọn / chuyển đơn vị không ... LH_71 P2  [PENDING Q-HKG-244] · UC ghi chú «Chuyển đổi giữa các đơn vị?» · Q-HKG-245
│  │   ├─ Ô chọn người: gõ «QA-AUTOTEST Người» lọc đúng; gõ ký tự đặc biệt `%_'"<b>` → không lỗi, không 5xx ... LH_72 P3  [CL]  checklist 4 · dữ liệu thăm dò
│  │   ├─ Ô chữ tự do trên form (nếu có): nhập tiền tố + ký tự đặc biệt + thẻ HTML → lưu, hiện nguyên văn dạng chữ ... LH_73 P3  [EG]  checklist 2 · 19 · không có ô chữ → Not applicable · [PENDING Q-HKG-245]
│  │   ├─ Ô chữ tự do (nếu có): độ dài — chỉ đo, không chấm ............... LH_74 P3  [EG]  ⊘0 · [PENDING Q-HKG-245] · K-01 · dữ liệu thăm dò độ dài, không phải biên của spec
│  │   └─ Double-click «Lưu» khi thêm → chỉ 1 dòng ........................ LH_75 P2  [EG]  checklist 18 (double-submit)
│  └─ [AUTHZ]  Quyền vào màn QL lịch đơn vị ............................... 4
│      ├─ thanh_vien: không có menu «QL lịch đơn vị»; mở thẳng URL → không thấy cây đơn vị / danh sách người QL, không thao tác được ... LH_76 P0  [Observed KS 2026-10-08] menu chu_tri không có · [Observed KS 2026-10-09] route → /auth/unauthorized «Không đủ quyền truy cập» (không trang trắng); admin_A mở được, màn gần trống tới khi chọn «Đơn vị» · IMPACT §5.1 (trang trắng, lệch) · ma trận đủ vai trò: HKG_PQ_
│      ├─ quan_ly (QL lịch nhưng không phải admin) mở thẳng URL → không gán / gỡ được người QL ... LH_77 P1  IMPACT §5.1 (vai trò không admin → trang trắng) · D-22
│      ├─ thanh_vien phát lại request thêm người QL (mẫu của admin_A) bằng token mình → 4xx, không có dòng mới ... LH_78 P0  [security] · R-60 · R-72 · R-81
│      └─ thanh_vien phát lại request gỡ người QL (mẫu của admin_A) bằng token mình → 4xx, dòng còn ... LH_79 P1  [security] · R-60 · R-72 · R-81
│
├─ UC-07  An toàn thông tin trên lịch .................................... 2
│  └─ [EG]  Hiển thị và API ............................................... 2
│      ├─ Tiêu đề phiên chứa payload XSS → Week / Month / Agenda / popup không chạy script, hiện dạng chữ ... LH_80 P1  [security] · checklist 19
│      └─ thanh_vien sửa tham số request tải sự kiện lịch cá nhân (khoảng ngày rộng, id người dùng khác nếu có) → không trả phiên không mời thanh_vien ... LH_81 P1  [security] · IDOR · R-81 · màn chờ trực tiếp: HKG_MC_14 (không lặp)
│
├─ UC-08  Bổ sung sau review Jordan W7 ................................... 3
│  └─ [ST]  Thay đổi giữa chừng và Today-highlight ........................ 3
│      ├─ Gỡ thanh_vien khỏi thành phần phiên đã Công bố → sự kiện biến mất khỏi lịch thanh_vien; phiên đối chứng giữ nguyên còn ... LH_82 P1  Jordan W7 #35 · HKG_VDP_65 (hủy + xóa) và HKG_VDP_82 (sửa giờ) không phủ gỡ thành viên · CHNND_165
│      ├─ QL lịch đơn vị đang mở lịch thì admin_A gỡ quyền: Next và bấm sự kiện không lỗi; F5 mất menu và dữ liệu đơn vị ... LH_83 P2  [EG]  Jordan W7 #36 · [PENDING Q-HKG-254] · D-26 không đụng quan_ly
│      └─ Today-highlight ở Month và Day: ô hôm nay nổi bật duy nhất, Today về hôm nay từ mọi khoảng ... LH_84 P3  Jordan W7 #37 · LH_21 chỉ phủ Week · [Observed KS 2026-10-08] nút Today
│
```

### Ma trận kỹ thuật

| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| UC-01 Lịch họp cá nhân — lối vào và phiên được hiển thị | – | – | 5 | – | 3 | 4 | 1 | 13 |
| UC-02 Chế độ xem và điều hướng | – | – | – | 4 | 2 | 7 | – | 13 |
| UC-03 Ngày giờ, nội dung và màu sự kiện | 4 | – | 5 | 1 | 7 | – | – | 17 |
| UC-04 Bấm sự kiện và giới hạn thao tác trên lịch | – | – | – | – | 5 | 3 | – | 8 |
| UC-05 Lịch họp đơn vị | – | – | 3 | – | 1 | 4 | 2 | 10 |
| UC-06 QL lịch đơn vị — gán người quản lý lịch | 2 | – | – | 5 | 4 | 3 | 4 | 18 |
| UC-07 An toàn thông tin trên lịch | – | – | – | – | 2 | – | – | 2 |
| UC-08 Bổ sung sau review Jordan W7 | – | – | – | 2 | 1 | – | – | 3 |
Priority: P0 7 · P1 20 · P2 35 · P3 22.

### Bảng happy path

| Bước | Lá |
|---|---|
| thanh_vien mở Lịch họp cá nhân, đủ tiêu đề, chú thích, thanh công cụ | HKG_LH_01 |
| Phiên Công bố mời thanh_vien hiện trên lịch, người không được mời không thấy | HKG_LH_07 |
| Sự kiện đúng ngày, giờ, tiêu đề | HKG_LH_27 |
| Màu «Chưa phản hồi» khớp chú thích | HKG_LH_37 |
| Bốn trạng thái, bốn màu | HKG_LH_38 |
| Bấm sự kiện tới đúng phiên | HKG_LH_44 |
| quan_ly mở Lịch họp đơn vị, thấy phiên mời đơn vị | HKG_LH_52 |
| admin_A mở «QL lịch đơn vị», thấy dòng D-26 | HKG_LH_62 |
| Thêm người QL lịch, F5 còn | HKG_LH_64 |
| Người được gán thấy lịch đơn vị | HKG_LH_65 |
| Gỡ người QL lịch | HKG_LH_66 |

### Ma trận control

| Control | Loại | Mục checklist đã phủ | Lá |
|---|---|---|---|
| Thanh công cụ Today · Day · Week · Month · Year · Agenda, nút trước / sau | Button / điều hướng | hiển thị, chính tả, bàn phím, điều hướng đúng bước, mặc định, F5 | HKG_LH_01, 03–05, 21–25 |
| Lưới lịch (Week · Day · Month · Year · Agenda) | Lịch / lưới | vị trí theo ngày giờ, thứ tự, rỗng, nhiều sự kiện chồng, «+n», tiêu đề dài, ký tự đặc biệt, XSS | HKG_LH_14–20, 26–36, 80 |
| Sự kiện trên lịch | Thẻ / liên kết | màu theo trạng thái, bấm, popup, kéo thả, kéo giãn, Delete, thay đổi khi đang mở | HKG_LH_37–51 |
| Khối CHÚ THÍCH | Legend | đủ 4 mục, màu khớp, không đè lịch | HKG_LH_01, 03, 37–38 |
| Lịch họp đơn vị | Màn xem | bố cục, chế độ xem, phạm vi phiên, màu, bấm sự kiện, quyền | HKG_LH_52–61 |
| Cây đơn vị + danh sách người QL (admin) | Cây / danh sách | mở rộng, thu gọn, rỗng, chọn đơn vị, chính tả, zoom | HKG_LH_62–63 |
| Nút thêm người QL + ô chọn người + «Lưu» | Button / select / form | thêm đúng, bắt buộc, trùng, lọc, ký tự đặc biệt, double-submit, F5, ô chữ (nếu có) | HKG_LH_64–65, 69–75 |
| Nút gỡ + hộp xác nhận | Button / confirm | xác nhận, Hủy, F5, người bị gỡ mất quyền | HKG_LH_66–67 |
| Nút sửa dòng người QL (nếu có) | Button | có / không, đổi người | HKG_LH_68 |
| Quyền truy cập 3 màn | Truy cập | menu ẩn, URL trực tiếp, ẩn danh, API trái quyền | HKG_LH_06, 59–61, 76–79, 81 |

### Ranh giới với sheet khác

- Lịch ↔ màn chờ: mở màn chờ từ sự kiện HKG_MC_02 / HKG_MC_08, URL màn chờ phiên không mời HKG_MC_14; sheet này chỉ kiểm đường từ sự kiện tới đúng `meetingId` (HKG_LH_44–46, 57).
- Trang chủ + lịch sau Công bố HKG_VDP_09; hủy + xóa → biến khỏi lịch HKG_VDP_65; sửa giờ → giờ mới HKG_VDP_82 — không lặp (HKG_LH_47 chỉ chấm vế bấm sự kiện cũ khi chưa F5).
- Màu Tham gia / Vắng mặt đơn lẻ HKG_MC_34 / HKG_MC_57; người nhận ủy quyền có / mất phiên HKG_UQ_24 / HKG_UQ_32; phiên đơn vị trên lịch đơn vị HKG_UQ_52; QL đơn vị cha không thấy con HKG_UQ_85 — sheet này chấm màu 4 trạng thái cùng lúc và các vế ghi nhận.
- Lệch múi giờ 7 tiếng: case gốc HKG_TSP_77; mọi lá giờ gắn «xem TSP_77», không log bug riêng.
- Ma trận quyền đủ vai trò × mọi menu: sheet Phân quyền tổng (HKG_PQ_); sheet này chỉ lấy ba màn lịch.
- Đăng nhập, quay lại đâu sau đăng nhập: sheet Đăng nhập (HKG_DN_).

### Đề xuất GỘP / BỎ

Đã áp theo D-30:
- Day / Month / Year / Agenda mỗi chế độ một lá (HKG_LH_15–18); Next – Previous của Day / Month / Year gộp vào một lá HKG_LH_22; lịch đơn vị gộp chế độ xem vào một lá HKG_LH_53.
- Ba UC lịch cá nhân (thành phần · người duyệt TL · người nhận ủy quyền đơn vị) dùng chung bố cục nên chỉ khác phần dữ liệu: HKG_LH_13 (người duyệt TL) và HKG_LH_41 (ủy quyền đơn vị); phần giao diện dùng chung các lá HKG_LH_01–05.
- Ô chữ tự do trên form QL lịch đơn vị chỉ còn hai lá ghi nhận HKG_LH_73–74 (viết theo kiểu «nếu có control», Not applicable khi form không có).
- Không đề xuất BỎ thêm.

### Ngoài phạm vi

- Tạo / sửa / xóa phiên từ lịch: UC chỉ có «Xem» — chỉ kiểm không sửa được (HKG_LH_48–51), chờ Q-HKG-246.
- Lịch trên ứng dụng di động (Figma mobile): chỉ tham khảo nhãn, phạm vi đợt này là web.
- Đồng bộ lịch ra ngoài, nhắc lịch, thông báo sắp họp: spec không có.
- Hiệu năng tải lịch khi có rất nhiều phiên: spec không có ngưỡng, không chạy tải lên server dùng chung.
- Lịch họp đơn vị cho tài khoản khách mời: chưa có tài khoản khách mời (Q-HKG-01).
- Nhãn bên trong màn lịch đơn vị và QL lịch đơn vị: chờ khảo sát wave 7 (K-06 cập nhật gia tăng, không sinh lại).


---

## 5. Sheet «Nhắn tin & Hỗ trợ» — prefix `HKG_NTH_` — **63 TC**

Nguồn: sheet «Tham gia phiên họp» của `Module Họp Không Giấy.xlsx` — dòng Hỗ trợ 78–85 và Chat 116–140 (spec CHỈ có tên UC, không có quy tắc trường, không có ngưỡng; ma trận «Thao tác cho màn hình tham gia» không có dòng Nhắn tin / Hỗ trợ), khảo sát wave 4 §1.6 và wave 6 §6 (chỉ icon «message» thứ 6, «customer-service» thứ 7 trên thanh công cụ đáy — Observed KS 2026-10-08), `IMPACT-iMeeting-20261006.md` §5.1 (nút nhắn tin từng người ở panel Thành phần), checklist control (mục 2.1, 2.6, 2.10, 13.1, 19), D-19, D-30. **Cập nhật gia tăng sau khảo sát UI 2026-10-09 (K-06, QA «ok làm đi»):** Nhắn tin chưa phát triển (bấm icon «Trò chuyện» → toast «Tính năng đang phát triển», không panel) → 45 lá cần panel Nhắn tin chuyển Blocked «tính năng chưa phát triển (KS 2026-10-09)» (CHAT_CHUA_DEV); panel Hỗ trợ đã quan sát (tiêu đề, 4 tab, rỗng) nhưng chu_tri không có nút tạo yêu cầu → các lá tạo yêu cầu Blocked; ho_tro không vào được phòng Công bố → các lá dùng panel bằng ho_tro Blocked (L-02). Mỗi lá Blocked giữ ID, thứ tự và các bước cũ, thêm bước 1 kiểm chặn (panel mở được thì chạy tiếp). Thêm lá HKG_NTH_63 ghi nhận hành vi icon «Trò chuyện». Phần còn lại của panel Hỗ trợ (nút xử lý, ghi chú, đổi trạng thái, xóa) vẫn «chưa quan sát» (R-75).

Cổng 2 — QA ủy quyền (D-30): blueprint áp thẳng, đề xuất GỘP / BỎ đã áp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Thanh công cụ đáy phòng họp có icon «message» (Trò chuyện / Nhắn tin) và «customer-service» (Hỗ trợ). «customer-service» mở panel Hỗ trợ; «message» chỉ hiện toast «Tính năng đang phát triển» (lượt 1; lượt 2 icon không còn trên thanh công cụ chu_tri, thu_ky — chưa kết luận) | KS wave 4 §1.6, wave 6 §6; [Observed KS 2026-10-09] |
| BR-02 | Gửi tin: tin hiện cuối khung hội thoại kèm người gửi, giờ gửi; xem lại được sau F5 / vào lại phòng | TGPH dòng 118, 121 |
| BR-03 | Danh sách hội thoại, tìm đoạn hội thoại theo tên, tìm tin nhắn theo từ khóa, xem thông tin chi tiết hội thoại | TGPH dòng 116, 117, 120, 131 |
| BR-04 | Phạm vi hội thoại (theo phiên / toàn hệ thống), nhắn riêng ai thấy, xóa hội thoại, phiên kết thúc — chưa chốt | Q-HKG-248 (PENDING) |
| BR-05 | Nhắn riêng từng người từ panel Thành phần: chỉ hai người trong cuộc thấy | IMPACT §5.1; TGPH dòng 118; Q-HKG-248 |
| BR-06 | Quy tắc nhập: rỗng / trắng, độ dài tối đa, Enter, tệp, chống spam — spec không ghi | Q-HKG-249 (PENDING; ⊘0) |
| BR-07 | Thao tác trên tin: thu hồi, sửa, ghim, trả lời, chuyển tiếp, sao chép | TGPH dòng 123–126; Q-HKG-251 |
| BR-08 | Thông báo tin mới và bật / tắt thông báo hội thoại | TGPH dòng 132; Q-HKG-251 |
| BR-09 | Tệp đính kèm trong tin: từ máy, từ Thư viện, thêm vào Thư viện cá nhân | TGPH dòng 127–129 |
| BR-10 | Nhóm trò chuyện: tạo, sửa, thêm / xóa thành viên, quản trị viên, rời, xóa | TGPH dòng 119, 130, 133–140 |
| BR-11 | Hỗ trợ: gửi yêu cầu, xem danh sách, đổi trạng thái, ghi chú, xóa | TGPH dòng 78–85 |
| BR-12 | Vòng đời yêu cầu, ai xem ghi chú, ai xóa — chưa chốt | Q-HKG-250 (PENDING) |
| BR-13 | Quyền theo vai trò đối với hai tính năng — ma trận không có dòng | Q-HKG-247 (PENDING) |
| BR-14 | Nội dung do người dùng nhập hiển thị dạng chữ (không thực thi HTML / script); API trái quyền bị chặn 4xx | Checklist 19; mục 20 #1 |
| BR-15 | Nhắn tin chưa phát triển / có thể ẩn theo cờ: bấm icon → toast «Tính năng đang phát triển», không panel; còn trong phạm vi hay không chưa chốt | [Observed KS 2026-10-09]; Q-HKG-267 (PENDING) |
| BR-16 | Panel Hỗ trợ: tiêu đề «Hỗ trợ», bốn tab «Tất cả (0)» · «Chưa xử lý (0)» · «Đang xử lý (0)» · «Đã hoàn thành (0)», rỗng «Chưa có yêu cầu hỗ trợ»; chu_tri không có nút tạo yêu cầu; ai tạo yêu cầu chưa rõ | [Observed KS 2026-10-09]; Q-HKG-268 (PENDING) |
| BR-17 | ho_tro không vào được phòng khi phiên «Công bố» (chỉ màn chờ, thanh công cụ chỉ «logout»); chu_tri, thu_ky vào được | [Observed KS 2026-10-09]; L-02; Q-HKG-269 (PENDING) |

Bảng quyết định — vai trò × Nhắn tin / Hỗ trợ (chưa chốt, Q-HKG-247):

| Alias | Nhắn tin | Hỗ trợ — gửi yêu cầu | Hỗ trợ — xử lý | Lá |
|---|---|---|---|---|
| `chu_tri` | toast «đang phát triển» [Observed KS 2026-10-09] | xem panel ✓ (không có nút tạo) | chưa chốt | HKG_NTH_01, 02, 44, 63 |
| `thu_ky` | toast (lượt 1); lượt 2 không có icon — chưa kết luận | ghi nhận (có icon «customer-service») | chưa chốt | HKG_NTH_04, 63 |
| `thanh_vien` | ghi nhận (gửi 1 tin) | ghi nhận | ✗ (đề xuất) | HKG_NTH_05, 53, 58 |
| `ho_tro` | chưa vào được phòng Công bố [Observed KS 2026-10-09] | chưa vào được phòng | chưa chốt | HKG_NTH_06, 45, 49 |
| `nguoi_uy_quyen` (không thuộc phiên) | ✗ API | ✗ | ✗ | HKG_NTH_57 |

### Cây

```
SHEET: Nhắn tin & Hỗ trợ          prefix HKG_NTH          63 TC + 1 charter
│
├─ UC-01  Lối vào panel Nhắn tin / Hỗ trợ ................................ 6
│  ├─ [CL]  Icon thanh công cụ đáy và panel (icon Observed, panel chưa quan sát) ... 3
│  │   ├─ chu_tri vào phòng phiên Công bố → icon «message» → panel Nhắn tin mở; chép tiêu đề, danh sách hội thoại, ô nhập, nút ... NTH_01 P1  ★happy · TGPH dòng 116 · 118 · [Observed KS 2026-10-08: icon «message»] · panel chưa quan sát · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ chu_tri vào phòng → icon «customer-service» → panel Hỗ trợ mở; chép tiêu đề, danh sách yêu cầu, nút tạo yêu cầu ... NTH_02 P1  ★happy · TGPH dòng 78 · 80 · [Observed KS 2026-10-08: icon «customer-service»] · panel chưa quan sát · [Observed KS 2026-10-09: panel Hỗ trợ «Hỗ trợ», 4 tab, «Chưa có yêu cầu hỗ trợ», chu_tri không có nút tạo]
│  │   └─ Tổng thể hai panel: căn lề, font, chính tả mọi nhãn / placeholder; đóng panel; chuyển qua icon khác; zoom 80% / 200% không vỡ ... NTH_03 P3  checklist 1 · D-29 · icon không tooltip đã phủ ở HKG_DHP_09 · [Observed KS 2026-10-09: Hỗ trợ có panel; vế Nhắn tin Blocked — chưa phát triển]
│  └─ [AUTHZ]  Vai trò × Nhắn tin / Hỗ trợ (ma trận không có dòng — chưa chốt) ... 3
│      ├─ thu_ky vào phòng: ghi nhận có icon Nhắn tin, Hỗ trợ; nếu có thì mở được hai panel ... NTH_04 P2  [PENDING Q-HKG-247] · không vào được phòng khi Công bố → L-02 · [Observed KS 2026-10-09: Hỗ trợ có panel; vế Nhắn tin Blocked — chưa phát triển]
│      ├─ thanh_vien trong phòng Đang diễn ra: ghi nhận có icon Nhắn tin; nếu có thì gửi được 1 tin, chu_tri thấy tin ... NTH_05 P1  [PENDING Q-HKG-247] · L-02 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      └─ ho_tro trong phòng Đang diễn ra → panel Hỗ trợ có danh sách yêu cầu của phiên và nút xử lý; panel Nhắn tin mở được ... NTH_06 P1  TGPH dòng 80 · 83 · [PENDING Q-HKG-247] · L-02 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV] [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268] [Blocked KS 2026-10-09: ho_tro không vào được phòng Công bố — L-02, Q-HKG-269]
│
├─ UC-02  Gửi tin nhắn ................................................... 13
│  ├─ [CL]  Gửi tin — happy path (TGPH dòng 121, 118) ..................... 2
│  │   ├─ chu_tri gửi TN1 → tin hiện cuối khung hội thoại kèm tên người gửi và giờ gửi; ô nhập trống lại; F5 vẫn còn ... NTH_07 P0  ★happy · TGPH dòng 121 · 118 · case gốc gửi tin · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   └─ Cách gửi: nút gửi, Enter, Shift+Enter → ghi nhận phím nào gửi, phím nào xuống dòng ... NTH_08 P2  [EG]  checklist 2.10 · [PENDING Q-HKG-249] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  ├─ [EP]  Ô nhập tin nhắn (checklist 2.1 · 2.10) ........................ 7
│  │   ├─ Để trống → gửi: ghi nhận chặn hay tạo tin rỗng (đề xuất: không thêm tin, không có request gửi 2xx) ... NTH_09 P1  checklist 2.10 · [PENDING Q-HKG-249] · [PENDING Q-HKG-107] chữ lỗi · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Chỉ khoảng trắng → ghi nhận chặn như để trống hay gửi tin trắng ... NTH_10 P1  checklist 2.1 · [PENDING Q-HKG-249] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Chữ có dấu, số, ký tự đặc biệt; dán bằng Ctrl+V → hiện đúng nguyên văn ... NTH_11 P2  checklist 2.1 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Thẻ HTML «<b>đậm</b>» → hiện nguyên văn dạng chữ (không in đậm), F5 vẫn vậy ... NTH_12 P1  checklist 2.1 · mục 20 #1 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Khoảng trắng đầu / cuối → ghi nhận cắt hay giữ .................. NTH_13 P3  checklist 2.1 · [PENDING Q-HKG-249] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ 3 dòng có 1 dòng trống ở giữa → hiển thị giữ đúng xuống dòng .... NTH_14 P2  checklist 2.10 · [PENDING Q-HKG-249] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   └─ Emoji gõ / dán trong nội dung; nút biểu tượng cảm xúc (nếu có) → ghi nhận ... NTH_15 P3  [EG]  TGPH dòng 122 «chưa ưu tiên» · D-19 (có control thì test) · [PENDING Q-HKG-85] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  └─ [EG]  Độ dài và tần suất (spec không có ngưỡng — ⊘0) ................ 4
│      ├─ 2.000 ký tự → ghi nhận gửi đủ / cắt / chặn, không 5xx (2.000 là mẫu thăm dò, ⊘0) ... NTH_16 P2  [PENDING Q-HKG-249] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      ├─ Dán 20.000 ký tự → ghi nhận, không treo, không 5xx (⊘0) ......... NTH_17 P3  [PENDING Q-HKG-249] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      ├─ Bấm gửi 2 lần thật nhanh → chỉ 1 tin ............................ NTH_18 P2  checklist 13.1 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      └─ Gửi 10 tin liên tiếp → đủ 10 tin đúng thứ tự; ghi nhận có chặn gửi dồn không (⊘0) ... NTH_19 P3  [PENDING Q-HKG-249] chống spam · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│
├─ UC-03  Hội thoại, tìm kiếm, phạm vi ................................... 6
│  ├─ [CL]  Danh sách hội thoại và tìm kiếm (TGPH dòng 116, 117, 120, 131) ... 4
│  │   ├─ Danh sách hội thoại: ghi nhận có hội thoại chung của phiên / riêng từng người / nhóm; thứ tự sắp xếp ... NTH_20 P1  TGPH dòng 116 · [PENDING Q-HKG-248] · [PENDING Q-HKG-72] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Tìm kiếm đoạn hội thoại theo tên → ra đúng hội thoại; không có → trạng thái rỗng (chép chữ) ... NTH_21 P2  TGPH dòng 117 · checklist 2.6 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Tìm kiếm tin nhắn đã gửi theo từ khóa → ra đúng tin; HOA / thường; không dấu ... NTH_22 P2  TGPH dòng 120 · checklist 2.6 · [PENDING Q-HKG-76] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   └─ Xem thông tin chi tiết hội thoại → chép các trường (tên, thành viên…) ... NTH_23 P3  TGPH dòng 131 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  └─ [AUTHZ]  Phạm vi và riêng tư ........................................ 2
│      ├─ Phạm vi hội thoại theo phiên: tin ở phòng phiên A không hiện ở phòng phiên B (chu_tri vào cả hai) ... NTH_24 P1  [PENDING Q-HKG-248] · quyết định cách dọn (R-74) · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      └─ Nhắn riêng chu_tri → thu_ky (nút nhắn tin từng người ở panel Thành phần): thu_ky thấy, thanh_vien không thấy ... NTH_25 P0  TGPH dòng 118 · [IMPACT 2026-10-06 §5.1: nút nhắn tin từng người] · [PENDING Q-HKG-248] · L-02 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│
├─ UC-04  Thời gian thực và thông báo .................................... 5
│  ├─ [ST]  Hai cửa sổ (L-02) ............................................. 3
│  │   ├─ chu_tri gửi → thu_ky (cửa sổ 2, panel mở) thấy không cần F5; thu_ky trả lời → chu_tri thấy ... NTH_26 P1  ★happy · KẾ-HOẠCH sheet 22 «realtime 2 phiên» · TGPH dòng 121 · L-02 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Panel Nhắn tin đóng ở cửa sổ 2 khi có tin mới → ghi nhận dấu báo (badge / chấm / toast) ở icon «message»; mở panel thấy tin ... NTH_27 P2  [PENDING Q-HKG-251] · L-02 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   └─ Bật / tắt thông báo hội thoại → tắt thì không báo tin mới; bật lại thì báo ... NTH_28 P2  TGPH dòng 132 · [PENDING Q-HKG-251] · L-02 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  └─ [ST]  Lưu giữ lịch sử ............................................... 2
│      ├─ Rời phòng (thao tác HKG_DHP_10) rồi vào lại → lịch sử tin còn đủ, đúng thứ tự ... NTH_29 P2  TGPH dòng 118 · rời / vào phòng đã phủ ở HKG_DHP_10 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      └─ Phiên kết thúc → ghi nhận còn xem / còn gửi tin không ........... NTH_30 P3  [PENDING Q-HKG-248] · L-02 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│
├─ UC-05  Thao tác trên tin nhắn ......................................... 5
│  ├─ [CL]  Thu hồi, sửa, ghim, trả lời (TGPH dòng 123–126) ............... 4
│  │   ├─ Thu hồi tin đã gửi → tin mất hoặc thành «đã thu hồi»; F5 vẫn vậy ... NTH_31 P1  TGPH dòng 124 · case gốc dọn tin · [PENDING Q-HKG-251] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Sửa tin đã gửi → hiện nội dung mới; ghi nhận dấu «đã chỉnh sửa»; F5 giữ bản sửa ... NTH_32 P2  TGPH dòng 123 · [PENDING Q-HKG-251] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Ghim / bỏ ghim tin → tin ghim hiện ở vùng ghim; bỏ ghim thì mất khỏi vùng ... NTH_33 P3  TGPH dòng 125 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   └─ Trả lời / chuyển tiếp / sao chép tin → trả lời trích tin gốc; sao chép dán vào ô nhập đúng nội dung ... NTH_34 P3  TGPH dòng 126 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  └─ [AUTHZ]  Tin của người khác ......................................... 1
│      └─ thu_ky không có «Chỉnh sửa» trên tin của chu_tri; chu_tri thu hồi thì cửa sổ thu_ky không còn đọc được nội dung tin ... NTH_35 P1  TGPH dòng 123 · 124 · [PENDING Q-HKG-251] thu hồi tin người khác · L-02 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│
├─ UC-06  Tệp đính kèm trong tin nhắn .................................... 3
│  └─ [CL]  Đính kèm, xem, đưa vào thư viện (TGPH dòng 127–129) ........... 3
│      ├─ Đính kèm tệp PDF từ máy → tin có tệp; bấm xem / tải được, nội dung khớp ... NTH_36 P2  TGPH dòng 127 · [PENDING Q-HKG-249] định dạng, dung lượng · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      ├─ Gửi tệp từ Thư viện tài liệu → tin có tệp đã chọn ............... NTH_37 P3  TGPH dòng 129 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      └─ Thêm tệp đính kèm của tin vào Thư viện cá nhân → tệp hiện ở Thư viện cá nhân ... NTH_38 P3  TGPH dòng 128 · dọn thư viện R-74 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│
├─ UC-07  Nhóm trò chuyện ................................................ 5
│  ├─ [CL]  Tạo, sửa, quản trị, rời, xóa nhóm (TGPH dòng 119, 130, 133–140) ... 4
│  │   ├─ Tạo nhóm mới tên QA, tìm và thêm thu_ky, thanh_vien → nhóm hiện ở danh sách hội thoại ... NTH_39 P2  TGPH dòng 133 · 134 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Sửa nhóm: đổi tên; thêm ho_tro; xóa thanh_vien → danh sách thành viên đổi đúng ... NTH_40 P3  TGPH dòng 135 · 136 · 137 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   ├─ Chỉ định thu_ky làm quản trị viên nhóm, rồi gỡ vai trò → nhãn vai trò đổi đúng ... NTH_41 P3  TGPH dòng 138 · 139 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  │   └─ Xóa nhóm → nhóm mất khỏi danh sách, F5 không còn; xóa hội thoại → ghi nhận chỉ ẩn ở mình hay xóa hẳn ... NTH_42 P2  TGPH dòng 130 · 140 · case gốc dọn nhóm · [PENDING Q-HKG-248] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│  └─ [AUTHZ]  Thành viên nhóm ............................................ 1
│      └─ thanh_vien tự rời nhóm / bị xóa khỏi nhóm → không còn thấy tin mới của nhóm, không gửi được vào nhóm ... NTH_43 P2  TGPH dòng 119 · 137 · L-02 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│
├─ UC-08  Yêu cầu hỗ trợ ................................................. 10
│  ├─ [CL]  Gửi và xem yêu cầu (TGPH dòng 78, 80) ......................... 2
│  │   ├─ chu_tri gửi HT1 → yêu cầu hiện ở danh sách kèm trạng thái ban đầu, người gửi, giờ; F5 vẫn còn ... NTH_44 P0  ★happy · TGPH dòng 78 · 80 · case gốc tạo yêu cầu · [PENDING Q-HKG-250] tên trạng thái · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268]
│  │   └─ ho_tro (cửa sổ 2) thấy HT1 trong danh sách yêu cầu (không cần F5 / sau F5) ... NTH_45 P1  ★happy · TGPH dòng 80 · L-02 · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268] [Blocked KS 2026-10-09: ho_tro không vào được phòng Công bố — L-02, Q-HKG-269]
│  ├─ [EP]  Ô nội dung yêu cầu (checklist 2.10) ........................... 3
│  │   ├─ Để trống / chỉ khoảng trắng → ghi nhận chặn hay tạo yêu cầu rỗng (đề xuất: không thêm yêu cầu) ... NTH_46 P1  checklist 2.10 · [PENDING Q-HKG-249] · [PENDING Q-HKG-107] chữ lỗi · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268]
│  │   ├─ 2.000 ký tự / 3 dòng / emoji → ghi nhận lưu, hiện (⊘0) .......... NTH_47 P3  [PENDING Q-HKG-249] · [PENDING Q-HKG-85] · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268]
│  │   └─ Bấm gửi yêu cầu 2 lần thật nhanh → chỉ 1 yêu cầu ................ NTH_48 P2  [EG]  checklist 13.1 · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268]
│  ├─ [ST]  Trạng thái yêu cầu (TGPH dòng 83) ............................. 2
│  │   ├─ ho_tro đổi trạng thái HT1 → chu_tri thấy trạng thái mới ......... NTH_49 P1  TGPH dòng 83 · [PENDING Q-HKG-250] · L-02 · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268] [Blocked KS 2026-10-09: ho_tro không vào được phòng Công bố — L-02, Q-HKG-269]
│  │   └─ Đổi ngược trạng thái / đổi yêu cầu đã xử lý xong → ghi nhận cho phép hay chặn ... NTH_50 P3  [PENDING Q-HKG-250] · L-02 · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268] [Blocked KS 2026-10-09: ho_tro không vào được phòng Công bố — L-02, Q-HKG-269]
│  ├─ [CL]  Ghi chú hỗ trợ (TGPH dòng 81, 82, 84, 85) ..................... 1
│  │   └─ ho_tro thêm, sửa, xóa ghi chú trên HT1; chu_tri xem được ghi chú ... NTH_51 P2  TGPH dòng 81 · 82 · 84 · 85 · [PENDING Q-HKG-250] ai xem ghi chú · L-02 · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268] [Blocked KS 2026-10-09: ho_tro không vào được phòng Công bố — L-02, Q-HKG-269]
│  └─ [AUTHZ]  Xóa yêu cầu, ai thấy, ai xử lý ............................. 2
│      ├─ chu_tri xóa yêu cầu của mình → mất khỏi danh sách; F5 không còn ... NTH_52 P2  [CL]  TGPH dòng 79 · case gốc dọn yêu cầu · [PENDING Q-HKG-250] · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268]
│      └─ thanh_vien không có nút đổi trạng thái / ghi chú trên yêu cầu của chu_tri; ghi nhận có thấy yêu cầu không ... NTH_53 P0  [PENDING Q-HKG-247] phần «thấy» · L-02 · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268]
│
├─ UC-09  An toàn thông tin .............................................. 5
│  └─ [EG]  XSS, API trái quyền ........................................... 5
│      ├─ Tin nhắn `<img src=x onerror=…>` → hiện dạng chữ ở người gửi và sau F5; không chạy script ... NTH_54 P1  [security] · checklist 19 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      ├─ Yêu cầu hỗ trợ `<img src=x onerror=…>` → hiện dạng chữ ở danh sách và sau F5; không chạy script ... NTH_55 P1  [security] · checklist 19 · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268]
│      ├─ thanh_vien phát lại request đọc tin của hội thoại riêng chu_tri ↔ thu_ky bằng token của mình → 4xx, không lộ nội dung ... NTH_56 P0  [security] · IDOR · [PENDING Q-HKG-248] · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      ├─ nguoi_uy_quyen (không thuộc phiên) phát lại request gửi tin vào hội thoại của phiên → 4xx, không thêm tin ... NTH_57 P0  [security] · checklist 19 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      └─ thanh_vien phát lại request đổi trạng thái yêu cầu hỗ trợ của chu_tri → 4xx, trạng thái giữ nguyên ... NTH_58 P1  [security] · [PENDING Q-HKG-247] · [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268] [Blocked KS 2026-10-09: ho_tro không vào được phòng Công bố — L-02, Q-HKG-269]
│
├─ UC-10  Bổ sung sau review Jordan W7 ................................... 4
│  └─ [EG]  XSS lưu trữ ở người xem khác, mất kết nối, chuỗi liên kết ..... 4
│      ├─ Stored XSS hiện ở người xem khác: chu_tri gửi tin / yêu cầu có <img onerror> → thu_ky (cửa sổ 2) mở panel Nhắn tin, ho_tro mở panel Hỗ trợ → hiện dạng chữ, không chạy script ... NTH_59 P1  [security] · checklist 19 · bổ sung Jordan #23 · L-02 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV] [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268] [Blocked KS 2026-10-09: ho_tro không vào được phòng Công bố — L-02, Q-HKG-269]
│      ├─ Mất kết nối khi gửi tin (Network Offline) → ghi nhận thông báo gửi lỗi, nội dung ô nhập, gửi lại không trùng / không mất (⊘0) ... NTH_60 P2  checklist 13 · bổ sung Jordan #24 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV]
│      ├─ thanh_vien tạo yêu cầu hỗ trợ và thấy yêu cầu của mình → ghi nhận theo PA1 của Q-HKG-247 ... NTH_61 P2  [PENDING Q-HKG-247] · bổ sung Jordan #25 · L-02 · [Blocked KS 2026-10-09: ho_tro không vào được phòng Công bố — L-02, Q-HKG-269]
│      └─ Chuỗi liên kết trong tin / yêu cầu: javascript:alert(1) và https://example.com → không chạy script; ghi nhận có tự thành liên kết không ... NTH_62 P3  [security] · checklist 19 · bổ sung Jordan #26 · [Blocked KS 2026-10-09: Nhắn tin chưa phát triển — CHAT_CHUA_DEV] [Blocked KS 2026-10-09: chu_tri không thấy nút tạo yêu cầu — Q-HKG-268]
│
├─ UC-11  Ghi nhận sau khảo sát UI 2026-10-09 ............................ 1
│  └─ [EG]  Icon «Trò chuyện» (message) — hành vi khi bấm ................. 1
│      └─ Bấm icon «Trò chuyện» (message): ghi nhận toast, URL trước / sau, có panel không, không 5xx; ghi nhận icon có / không trên thanh công cụ chu_tri, thu_ky ... NTH_63 P2  [Observed KS 2026-10-09: toast «Tính năng đang phát triển», không panel (lượt 1); lượt 2 icon không còn trên thanh công cụ chu_tri, thu_ky — chưa kết luận] · [PENDING Q-HKG-267] · bổ sung K-06
│
```

### Ma trận kỹ thuật

| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| UC-01 Lối vào panel Nhắn tin / Hỗ trợ | – | – | – | – | – | 3 | 3 | 6 |
| UC-02 Gửi tin nhắn | 6 | – | – | – | 6 | 1 | – | 13 |
| UC-03 Hội thoại, tìm kiếm, phạm vi | – | – | – | – | – | 4 | 2 | 6 |
| UC-04 Thời gian thực và thông báo | – | – | – | 5 | – | – | – | 5 |
| UC-05 Thao tác trên tin nhắn | – | – | – | – | – | 4 | 1 | 5 |
| UC-06 Tệp đính kèm trong tin nhắn | – | – | – | – | – | 3 | – | 3 |
| UC-07 Nhóm trò chuyện | – | – | – | – | – | 4 | 1 | 5 |
| UC-08 Yêu cầu hỗ trợ | 2 | – | – | 2 | 1 | 4 | 1 | 10 |
| UC-09 An toàn thông tin | – | – | – | – | 5 | – | – | 5 |
| UC-10 Bổ sung sau review Jordan W7 | – | – | – | – | 4 | – | – | 4 |
| UC-11 Ghi nhận sau khảo sát UI 2026-10-09 | – | – | – | – | 1 | – | – | 1 |
Priority: P0 6 · P1 19 · P2 22 · P3 16.

### Bảng happy path

| Luồng | Lá |
|---|---|
| Vào phòng → mở panel Nhắn tin | HKG_NTH_01 |
| Vào phòng → mở panel Hỗ trợ | HKG_NTH_02 |
| chu_tri gửi tin, xem lại sau F5 | HKG_NTH_07 |
| chu_tri gửi — thu_ky nhận thời gian thực, trả lời | HKG_NTH_26 |
| chu_tri gửi yêu cầu hỗ trợ | HKG_NTH_44 |
| ho_tro thấy yêu cầu | HKG_NTH_45 |

### Ma trận control

| Control | Lá |
|---|---|
| Icon «message» / «customer-service» (thanh công cụ đáy), đóng / chuyển panel; toast «Tính năng đang phát triển» | HKG_NTH_01–03, 63 |
| Vai trò × hai panel | HKG_NTH_04–06, 53, 58 |
| Ô nhập tin nhắn (chữ, rỗng, trắng, HTML, dòng, emoji, độ dài, phím gửi) | HKG_NTH_07–19, 54 |
| Nút gửi (nhấp đúp) | HKG_NTH_18 |
| Danh sách hội thoại, ô tìm hội thoại, ô tìm tin, thông tin chi tiết | HKG_NTH_20–23 |
| Phạm vi / riêng tư hội thoại | HKG_NTH_24, 25, 56 |
| Thời gian thực, dấu báo, bật / tắt thông báo | HKG_NTH_26–28 |
| Lịch sử, phiên kết thúc | HKG_NTH_29, 30 |
| Menu thao tác trên tin (thu hồi, sửa, ghim, trả lời, chuyển tiếp, sao chép) | HKG_NTH_31–35 |
| Đính kèm tệp (máy, Thư viện, thêm vào Thư viện cá nhân) | HKG_NTH_36–38 |
| Nhóm trò chuyện (tạo, sửa, quản trị, xóa, rời) | HKG_NTH_39–43 |
| Hỗ trợ: tạo yêu cầu, ô nội dung, nhấp đúp, trạng thái, ghi chú, xóa | HKG_NTH_44–53 |
| An toàn: XSS, IDOR, API trái quyền | HKG_NTH_54–58 |

### Ranh giới với sheet khác

- Quyền vào form phiên đã phủ ở `HKG_TSP_`; vào phòng ở `HKG_MC_` / `HKG_DHP_`; «Rời phiên họp» ở `HKG_DHP_10`; icon thanh công cụ không tooltip ở `HKG_DHP_09`.
- Panel Thành phần và nút nhắn tin từng người: chỉ phủ vế mở hội thoại riêng (HKG_NTH_25); danh sách thành phần ở `HKG_TVT_`.
- Thư viện tài liệu: chỉ phủ lối vào từ tin nhắn (HKG_NTH_37, 38); thư viện ở `HKG_TLC_` / `HKG_TLP_` / `HKG_TLT_`.
- Bắt đầu / kết thúc phiên: tiền quyết (L-02), không chấm lại.

### Đề xuất GỘP / BỎ

(đã áp theo D-30)

- GỘP: xóa nhóm và xóa hội thoại thành một lá (HKG_NTH_42); sửa nhóm / thêm / xóa thành viên một lá (HKG_NTH_40); ghi chú hỗ trợ thêm / sửa / xóa một lá (HKG_NTH_51); 2.000 ký tự / 3 dòng / emoji của yêu cầu một lá (HKG_NTH_47).
- BỎ: kiểm từng trường nhập của Nhắn tin khi spec không ghi quy tắc — chỉ giữ biên thăm dò ⊘0; bỏ case đo hiệu năng tin nhắn; bỏ phần mobile (Figma) vì phạm vi web.

### Ngoài phạm vi

- Gọi video / họp trực tuyến, ghi âm, thông báo đẩy ngoài trình duyệt, email thông báo tin mới.
- Ngưỡng độ dài, tần suất, dung lượng tệp (spec không ghi — chỉ ghi nhận số đo, Q-HKG-249).
- Giao diện mobile (`docs/figma/hop-khong-giay-mobile.md`).


---

## 6. Sheet «Phân quyền tổng» — prefix `HKG_PQ_` — **67 TC**

Nguồn: `Thao tác cho từng thành phần tham gia.xlsx` (4 sheet; cột đánh x đọc trực tiếp từ file xlsx — file text trích bị mất vị trí cột nên không dùng), `IMPACT-iMeeting-20261006.md` §5.1 (menu theo vai trò, màn quản trị trang trắng với người không có quyền), khảo sát wave 5 §1.1 và §1.6 (`/auth/unauthorized`, «Không đủ quyền truy cập»), khảo sát wave 6 §6 (menu và thanh công cụ phòng của chu_tri), `README.md` §2 (10 vai trò), `authz-depth.md` (3 lớp UI · Route · API), `decisions.md` D-22, D-30. Khảo sát wave 7 chưa chạy (server timeout 2026-10-08) → nhãn chỉ có trong IMPACT / spec ghi «chưa quan sát» (R-75).

Cổng 2 — QA ủy quyền (D-30): blueprint áp thẳng, đề xuất GỘP / BỎ đã áp. Sheet này **không lặp** case đã có — chỉ phủ phần chưa ai giữ; phần đã phủ được trỏ ID ở «Ranh giới».

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Route quản trị Loại phiên · Phòng họp · Khách mời · QL lịch đơn vị chỉ dành quản trị; người không có quyền thấy **trang trắng**, không thông báo từ chối | IMPACT §5.1, §5.3 P2 |
| BR-02 | Mẫu phiếu / Phiếu lấy ý kiến: `thanh_vien` → `/auth/unauthorized`; `chu_tri` → Mẫu phiếu «Không đủ quyền truy cập», Phiếu lấy ý kiến chỉ đọc; «Phiếu của tôi» mọi vai trò | Khảo sát wave 5 §1.1, §1.6 (Observed) |
| BR-03 | `quan_ly` thêm được Loại phiên, Phòng, Phiếu lấy ý kiến; xem Lịch họp đơn vị; Khách mời bị chặn | IMPACT §5.1 (quyền chưa chốt: Q-HKG-67, Q-HKG-167) |
| BR-04 | Chặn route không được thay cho chặn API: UI ẩn / trắng không phải bảo mật, API phải 401/403 | `authz-depth.md` §1 |
| BR-05 | Quyền theo **phiên**, không theo tài khoản: cùng người là Chủ trì phiên A, Người tham gia phiên B | Ma trận màn quản trị / tham gia; README §4.1 |
| BR-06 | Màn chờ: Hỗ trợ có Đồng ý · Báo vắng · Ủy quyền cá nhân · Tham gia phiên họp; Người duyệt / Chuẩn bị tài liệu chỉ xem; Người được ủy quyền không có Ủy quyền cá nhân | MT-chờ dòng 3–9 |
| BR-07 | Màn quản trị: Hỗ trợ không có dòng nào; Cập nhật trạng thái tham dự chỉ Chủ trì + Thư kí; Duyệt / Từ chối chỉ Chủ trì, Thư kí, Người duyệt | MT-QT dòng 3–14 |
| BR-08 | Màn tham gia: Điều hành (bắt đầu / kết thúc nội dung, điểm danh, kết thúc cuộc họp, điểm danh tất cả, xác nhận tất cả, bật điểm danh tự động, phiếu, kết luận) chỉ Chủ trì + Thư kí; Hỗ trợ chỉ xem màn chờ, chi tiết, điểm danh cá nhân, ủy quyền cuộc họp | MT-TG dòng 3–14, 52–66, 77–79 |
| BR-09 | Người được ủy quyền chỉ có quyền như người tham dự **sau khi** Đồng ý | README §2; Phân tích ủy quyền dòng 13 |
| BR-10 | Cột «Người quản trị cuộc họp» của sheet màn quản trị rỗng ở dòng 15–28 | MT-QT dòng 15–28 (Q-HKG-252) |
| BR-11 | Hiệu lực khi đổi quyền / gỡ thành phần giữa chừng, rule gộp nhiều vai trò, 403 hay 404 — **spec không ghi** | Q-HKG-254, 4, 5 (PENDING) |

Bảng quyết định — vai trò × nhóm hành động (cột đọc từ xlsx; ô trống = không có x):

| Nhóm hành động | Chủ trì | Thư kí | Hỗ trợ | Cá nhân tham gia | Khách mời | Người duyệt TL | Người chuẩn bị TL | Lá |
|---|---|---|---|---|---|---|---|---|
| Màn chờ: xem · đồng ý · báo vắng · tham gia (MT-chờ 3–7) | ✓ | ✓ | ✓ | ✓ | ✓ | xem | xem | HKG_PQ_18, 23 (cột còn lại: HKG_MC_09–13) |
| Quản trị: xem DS thành phần / tài liệu (MT-QT 3–6) | ✓ | ✓ | ✗ | ✗ | ✗ | ✓ | ✓ | HKG_PQ_24, 25 (HKG_QTP_01–08) |
| Quản trị: duyệt / từ chối tài liệu (MT-QT 14) | ✓ | ✓ | ✗ | ✗ | ✗ | ✓ | ✗ | HKG_PQ_29 |
| Tham gia: điểm danh cá nhân (MT-TG 6, 10) | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ | HKG_PQ_18 |
| Tham gia: đăng ký phát biểu · ghi chú · biểu quyết · xem kết luận (MT-TG 46–51, 63–76) | ✓ | ✓ | ✗ | ✓ | ✓ | ✗ | ✗ | HKG_PQ_19, 20 (so với UI: Q-HKG-253) |
| Tham gia: bật điểm danh tự động · điểm danh tất cả · xác nhận tất cả (MT-TG 11–13) | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | HKG_PQ_37, 38 |
| Tham gia: bắt đầu / kết thúc nội dung · kết thúc điểm danh · kết thúc cuộc họp (MT-TG 56–59) | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | HKG_PQ_34–36, 38, 39 |
| Tham gia: tạo / sửa / xóa kết luận (MT-TG 77–79) | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | đã phủ HKG_KL_01–05, 93–96 |

### Cây

```
SHEET: Phân quyền tổng          prefix HKG_PQ          67 TC + 1 charter
│
├─ UC-01  Route quản trị × vai trò (lớp UI + Route) ...................... 17
│  ├─ [AUTHZ]  Bốn route chỉ dành quản trị: Loại phiên · Phòng họp · Khách mời · QL lịch đơn vị ... 6
│  │   ├─ chu_tri mở thẳng 4 route admin-only → không thấy lưới / nút Thêm; menu trái không có mục tương ứng (đối chiếu HKG_LPH_143 của thanh_vien) ... PQ_01 P0  [Observed KS 2026-10-09] chặn → `/auth/unauthorized`, «Không đủ quyền truy cập» (IMPACT §5.1 ghi trang trắng — lệch, xem khảo sát 2026-10-09) · [PENDING Q-HKG-67] kiểu chặn · HKG_LPH_143 · HKG_PH_123 · HKG_KM_128 · HKG_LH_76
│  │   ├─ thu_ky mở thẳng 4 route admin-only → không thấy lưới / nút Thêm ... PQ_02 P1  [Observed KS 2026-10-09] `/auth/unauthorized` · IMPACT §5.1 · [PENDING Q-HKG-67]
│  │   ├─ ho_tro mở thẳng 4 route admin-only → không thấy lưới / nút Thêm ... PQ_03 P1  [Observed KS 2026-10-09] `/auth/unauthorized` · IMPACT §5.1 · [PENDING Q-HKG-67]
│  │   ├─ nguoi_duyet_tl mở thẳng 4 route admin-only → không thấy lưới / nút Thêm ... PQ_04 P1  [Observed KS 2026-10-09] `/auth/unauthorized` · IMPACT §5.1 · [PENDING Q-HKG-67]
│  │   ├─ nguoi_uy_quyen mở thẳng 4 route admin-only → không thấy lưới / nút Thêm ... PQ_05 P1  [Observed KS 2026-10-09] `/auth/unauthorized` · IMPACT §5.1 · [PENDING Q-HKG-67]
│  │   └─ quan_ly: ghi nhận từng route trong 7 route quản trị (Loại phiên, Phòng, Khách mời, Mẫu phiếu, Phiếu lấy ý kiến, QL lịch đơn vị, Lịch họp đơn vị) vào được / chặn / có nút Thêm ... PQ_06 P1  [Observed KS 2026-10-09] quan_ly: Loại phiên, Phòng mở; Khách mời, QL lịch đơn vị, Mẫu phiếu chặn; Phiếu lấy ý kiến mở; Lịch họp đơn vị chưa quan sát route · IMPACT §5.1 (quan_ly thêm được Loại phiên, Phòng, Phiếu; xem Lịch họp đơn vị) · [PENDING Q-HKG-67] · [PENDING Q-HKG-167] · HKG_KM_128 · HKG_LH_77
│  ├─ [AUTHZ]  Route Phiếu: Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi ... 3
│  │   ├─ thu_ky và ho_tro mở thẳng /admin/votings, /admin/surveys, /admin/my-surveys → ghi nhận từng route (đối chứng thanh_vien: unauthorized; chu_tri: Không đủ quyền / vào được) ... PQ_07 P1  [Observed KS 2026-10-08: thanh_vien, chu_tri — khảo sát wave 5 §1.1] · [Observed KS 2026-10-09] thu_ky, ho_tro: Mẫu phiếu và Phiếu lấy ý kiến chặn `/auth/unauthorized`; menu chỉ có «Phiếu của tôi» (route `/admin/my-surveys` gõ thẳng chưa quét) · [PENDING Q-HKG-167] · HKG_MP_02 · HKG_MP_03 · HKG_PLQ_03
│  │   ├─ nguoi_duyet_tl và nguoi_uy_quyen mở thẳng /admin/votings, /admin/surveys, /admin/my-surveys → ghi nhận từng route ... PQ_08 P2  [Observed KS 2026-10-08: thanh_vien, chu_tri] · [Observed KS 2026-10-09] Mẫu phiếu và Phiếu lấy ý kiến chặn `/auth/unauthorized`; menu có «Phiếu của tôi» · [PENDING Q-HKG-167]
│  │   └─ quan_ly mở thẳng /admin/votings và /admin/surveys → ghi nhận có Thêm mới / Xóa không ... PQ_09 P2  [Observed KS 2026-10-09] quan_ly: Mẫu phiếu chặn `/auth/unauthorized`, Phiếu lấy ý kiến mở (nút Thêm / Xóa chưa quan sát) · IMPACT §5.1 (quan_ly thêm được Phiếu lấy ý kiến) · [PENDING Q-HKG-167]
│  ├─ [CL]  Cách chặn và route đặc biệt ................................... 4
│  │   ├─ thanh_vien mở lần lượt 8 route cấm (Loại phiên, Phòng, Khách mời, QL lịch đơn vị, Mẫu phiếu, Phiếu lấy ý kiến, Lịch họp đơn vị, route không có trong menu) → lập bảng kiểu chặn (trang trắng / «Không đủ quyền truy cập» / /auth/unauthorized / về đăng nhập) ... PQ_10 P2  [Observed KS 2026-10-08: /auth/unauthorized + «Không đủ quyền truy cập» ở Mẫu phiếu, Phiếu lấy ý kiến] · [Observed KS 2026-10-09] cùng kiểu ở Loại phiên, Phòng, Khách mời, QL lịch đơn vị (Lịch họp đơn vị và route không có trong menu chưa quét — giữ nhánh trang trắng IMPACT §5.1) · Spec mismatch · [PENDING Q-HKG-67]
│  │   ├─ Trang /auth/unauthorized: chép tiêu đề, nội dung, nút; bấm nút → đi đâu; F5 vẫn ở trang; chính tả ... PQ_11 P3  [Observed KS 2026-10-08: tiêu đề «Không đủ quyền truy cập»] · [Observed KS 2026-10-09] lại thấy ở mọi route quản trị · nút / nội dung còn lại chưa quan sát · D-29
│  │   ├─ Ẩn danh mở thẳng 10 route (admin, meetings, scheduler, meeting-types, meeting-rooms, meeting-guests, votings, surveys, my-surveys, document-library) → mỗi route về /auth/login, không có response API trả dữ liệu ... PQ_12 P0  Checklist 19 · HKG_DN_04 · HKG_TVT_04 · HKG_QTP_100 · HKG_MC_15 (đã phủ từng route lẻ — lá này quét cả bộ route một lượt)
│  │   └─ admin_A mở route không tồn tại /admin/khong-co-<RUN_ID> → ghi nhận trang 404 / trắng / chuyển hướng; không stack trace ... PQ_13 P3  [EG]  Checklist 19 · sàn R-28
│  └─ [AUTHZ]  Vượt route bằng URL (security) ............................. 4
│      ├─ thanh_vien mở route admin-only bằng biến thể URL (HOA / thường, dấu / cuối, //, %2e%2e/, #) → vẫn bị chặn như bản chuẩn ... PQ_14 P1  [security] · authz-depth §3 cross-module
│      ├─ thanh_vien thêm tham số giả quyền ?role=admin&isAdmin=true&userId=<id chu_tri> vào route admin-only → vẫn bị chặn, menu không đổi ... PQ_15 P2  [security] · tham số thăm dò (K-02), không phải tham số nghiệp vụ
│      ├─ thanh_vien mở route admin-only, F12 › Network đọc response mọi request /api, /odata → không request nào trả danh sách Loại phiên / Phòng / Khách mời (UI trắng không đủ — dữ liệu không được lộ ở mạng) ... PQ_16 P0  authz-depth §1 (UI ẩn không phải bảo mật) · HKG_LPH_143 · HKG_PH_123 · HKG_KM_128 (chỉ kiểm giao diện)
│      └─ chu_tri: bấm lần lượt từng mục menu trái → URL đúng route; mục không có trong menu → mở thẳng route bị chặn (menu và route khớp hai chiều) ... PQ_17 P2  [Observed KS 2026-10-08: menu chu_tri — khảo sát wave 6 §6] · HKG_TCH_10
│
├─ UC-02  Đối chiếu ma trận quyền ↔ giao diện thật ....................... 6
│  ├─ [AUTHZ]  Hỗ trợ (ho_tro): ma trận ba sheet không khớp nhau .......... 3
│  │   ├─ ho_tro trong phòng: điểm danh cá nhân và «Xác nhận tham gia» → ghi nhận từng nút (MT-TG chỉ cho Hỗ trợ xem màn chờ, xem chi tiết, điểm danh cá nhân; MT-chờ cho Đồng ý / Báo vắng) ... PQ_18 P2  MT-TG dòng 3 · 4 · 5 · 6 · MT-chờ dòng 4 · 5 · Spec mismatch · [Observed KS 2026-10-09] ho_tro không vào được phòng khi phiên «Công bố» → phần trong phòng Blocked (L-02) · [PENDING Q-HKG-253] · L-02
│  │   ├─ ho_tro trong phòng: ô «Nhập nội dung phát biểu…» và icon Biểu quyết → ghi nhận có không, gửi được không (MT-TG dòng 46–51, 63–69 không có cột Hỗ trợ) ... PQ_19 P2  MT-TG dòng 46–51 · 63–69 · IMPACT §5.1 (ô phát biểu hiện với Hỗ trợ — [Observed KS 2026-10-09] chưa vào được phòng nên chưa kiểm chứng) · Spec mismatch · Blocked (L-02) · [PENDING Q-HKG-253]
│  │   └─ ho_tro trong phòng: icon Ghi chú, Tài liệu → ghi nhận mở được không, thêm ghi chú được không (MT-TG dòng 70–74 không có cột Hỗ trợ) ... PQ_20 P2  MT-TG dòng 70–74 · Spec mismatch · [Observed KS 2026-10-09] ho_tro chưa vào được phòng → Blocked (L-02) · [PENDING Q-HKG-253] · HKG_GCN_70 · HKG_TLP_127
│  ├─ [AUTHZ]  Bảng icon thanh công cụ đáy theo vai trò ................... 1
│  │   └─ thu_ky, thanh_vien, ho_tro vào phòng → chép đủ icon thanh công cụ đáy mỗi vai trò; đối chiếu chu_tri (Điều hành, Tài liệu, Ghi chú, Biểu quyết, Thành phần, Nhắn tin, Hỗ trợ, Rời phòng) ... PQ_21 P2  [Observed KS 2026-10-08: thanh công cụ chu_tri — khảo sát wave 6 §6] · [Observed KS 2026-10-09] thu_ky có Điều hành + đủ icon như chu_tri; Nhắn tin = toast «Tính năng đang phát triển» (lượt 1), lượt 2 không còn icon `message` ở chu_tri, thu_ky (chưa kết luận); Hỗ trợ = panel 4 tab ở chu_tri; ho_tro Blocked (chưa vào được phòng); thanh_vien chưa quan sát · IMPACT §5.1 (Điều hành chỉ chủ trì) · MT-TG dòng 52–62 (Chủ trì và Thư kí) · HKG_DHP_06 · HKG_DHP_07 · [PENDING Q-HKG-253] (phần ho_tro) · L-02
│  └─ [AUTHZ]  Vai trò chưa có trong ma trận hoặc chưa có tài khoản ....... 2
│      ├─ Người quản trị cuộc họp (UpdateSuper): cột và dòng 15–28 của MT-QT không có dấu x; chưa có tài khoản → ghi nhận, Blocked ... PQ_22 P2  MT-QT dòng 15–28 · README §2 · [PENDING Q-HKG-252] · [PENDING Q-HKG-01]
│      └─ nguoi_uy_quyen sau khi Đồng ý ủy quyền: màn chờ có Đồng ý / Báo vắng / Tham gia phiên họp, không có «Ủy quyền thay mặt» (ủy quyền tiếp) ... PQ_23 P1  MT-chờ dòng 4 · 5 · 6 · 7 (cột Người được ủy quyền không có dòng 6) · [PENDING Q-HKG-121] · HKG_UQ_30 · HKG_UQ_45
│
├─ UC-03  Quyền gắn với từng phiên (vai trò theo phiên, không theo tài khoản) ... 10
│  ├─ [AUTHZ]  Cùng tài khoản, vai trò khác nhau ở hai phiên .............. 2
│  │   ├─ chu_tri là Chủ trì phiên A và chỉ là Người tham gia phiên B → ở A có nút «Quản trị» và mở được panel; ở B không có nút «Quản trị», mở thẳng URL panel B bị chặn ... PQ_24 P0  MT-QT dòng 3–14 (cột Chủ trì) · README §4.1 · HKG_QTP_01 · HKG_QTP_03 · [PENDING Q-HKG-94]
│  │   └─ thanh_vien được gán Thư ký phiên A, Người tham gia phiên B → ở A có nút «Quản trị» và mở được panel; ở B không có ... PQ_25 P1  MT-QT dòng 3–14 (cột Thư kí) · HKG_QTP_02 · [PENDING Q-HKG-94]
│  ├─ [ST]  Thêm, gỡ, đổi thành phần khi người đó đang đăng nhập .......... 5
│  │   ├─ admin_A thêm nguoi_uy_quyen vào phiên Công bố khi nguoi_uy_quyen đang đăng nhập → F5 (không đăng nhập lại) thấy phiên ở Trang chủ và mở được màn chờ ... PQ_26 P1  MT-chờ dòng 3 · [PENDING Q-HKG-254] hiệu lực đổi quyền · [PENDING Q-HKG-97] sửa phiên Công bố
│  │   ├─ thanh_vien đang mở màn chờ phiên Công bố; thu_ky xóa thanh_vien khỏi thành phần (thao tác HKG_DHP_112) → thanh_vien bấm «Xác nhận tham gia» / F5 → bị chặn, không ghi nhận xác nhận ... PQ_27 P0  MT-chờ dòng 4 · [PENDING Q-HKG-254] · HKG_DHP_112 · HKG_MC_14
│  │   ├─ Sau khi bị gỡ, thanh_vien phát lại request tải tài liệu / đọc chi tiết phiên (Bearer cũ) → 4xx, không lộ dữ liệu phiên ... PQ_28 P0  [security] · [PENDING Q-HKG-254] · R-72 · HKG_TLT_94
│  │   ├─ thu_ky đang mở panel Quản trị; admin_A đổi Thư ký sang thanh_vien → thu_ky bấm Duyệt tài liệu ở tab đang mở → server từ chối, tài liệu giữ Chờ duyệt ... PQ_29 P1  [security] · race · [PENDING Q-HKG-254] · [PENDING Q-HKG-97] · MT-QT dòng 14
│  │   └─ Phiên bị Hủy: thanh_vien phát lại request Xác nhận tham gia (mẫu lấy trước khi Hủy) → ghi nhận mã HTTP và trạng thái người dự ... PQ_30 P2  [security] · [PENDING Q-HKG-115] thao tác theo trạng thái · HKG_MC_16
│  └─ [AUTHZ]  Phạm vi dữ liệu và dò tồn tại (API) ........................ 3
│      ├─ thanh_vien (không được mời) gọi API chi tiết phiên với id phiên thật và id không tồn tại → so mã HTTP và thân phản hồi hai trường hợp ... PQ_31 P1  [security] · ID enumeration · [PENDING Q-HKG-256] 403 hay 404 · authz-depth §3
│      ├─ thanh_vien gọi API danh sách phiên kèm $count=true, $top=1 → số đếm chỉ tính phiên được phép, không lộ tổng số phiên hệ thống ... PQ_32 P1  [security] · authz-depth §3 data scope · HKG_DSP_85 (chỉ kiểm danh sách)
│      └─ thanh_vien, chu_tri gọi API danh sách người dùng của ô chọn thành phần / ủy quyền → ghi nhận trả bao nhiêu người, trường nào (có email không) ... PQ_33 P2  [security] · authz-depth §3 autocomplete · [PENDING Q-HKG-257]
│
├─ UC-04  Điều hành phiên: thao tác theo ma trận màn tham gia ............ 6
│  ├─ [AUTHZ]  Thư ký làm được như Chủ trì (đối chứng) .................... 2
│  │   ├─ thu_ky Bắt đầu nội dung, Kết thúc nội dung, Kết thúc điểm danh → làm được như chu_tri ... PQ_34 P1  MT-TG dòng 56 · 57 · 58 · HKG_DHP_06 · L-02
│  │   └─ thu_ky Kết thúc phiên họp → phiên sang Hoàn thành ............... PQ_35 P1  MT-TG dòng 59 · HKG_VDP_44 (chu_tri) · L-02
│  └─ [AUTHZ]  API điều hành bằng phiên của người không có quyền .......... 4
│      ├─ thanh_vien phát lại request Bắt đầu nội dung / Kết thúc nội dung (mẫu của chu_tri) → 4xx, nội dung giữ nguyên trạng thái ... PQ_36 P0  [security] · MT-TG dòng 56 · 57 · HKG_DHP_95 (chỉ Bắt đầu / Kết thúc phiên) · L-02
│      ├─ thanh_vien phát lại request Kết thúc điểm danh / Bật điểm danh tự động / Điểm danh tất cả / Xác nhận tham gia tất cả → 4xx, số đếm không đổi ... PQ_37 P0  [security] · MT-TG dòng 11 · 12 · 13 · 58 · HKG_DHP_96 (chỉ điểm danh hộ) · L-02
│      ├─ ho_tro phát lại cùng nhóm request điều hành (Bắt đầu / Kết thúc nội dung, Kết thúc điểm danh, Điểm danh tất cả) → 4xx ... PQ_38 P1  [security] · MT-TG dòng 11 · 12 · 56–58 (Hỗ trợ không có) · L-02
│      └─ thanh_vien phát lại request Chỉnh sửa thời gian phiên Đang diễn ra → 4xx, giờ giữ nguyên ... PQ_39 P1  [security] · IMPACT §5.1 (Điều hành › Chỉnh sửa thời gian) · L-02
│
├─ UC-05  API quản trị trái quyền (tài nguyên gốc) ....................... 15
│  ├─ [AUTHZ]  Sửa, xóa bản ghi quản trị bằng phiên không phải admin ...... 5
│  │   ├─ thanh_vien phát lại request Sửa và Xóa Loại phiên (mẫu của admin_A) → 4xx, bản ghi giữ nguyên ... PQ_40 P0  [security] · R-60 · R-72 · HKG_LPH_145 (chỉ Tạo)
│  │   ├─ thanh_vien phát lại request Sửa và Xóa Phòng họp (mẫu của admin_A) → 4xx, bản ghi giữ nguyên ... PQ_41 P0  [security] · R-60 · R-72 · HKG_PH_125 (chỉ Tạo)
│  │   ├─ thanh_vien phát lại request Sửa và Xóa Khách mời (mẫu của admin_A) → 4xx, bản ghi giữ nguyên ... PQ_42 P0  [security] · R-60 · R-72 · HKG_KM_129 (chỉ danh sách + Tạo)
│  │   ├─ chu_tri phát lại request Tạo Loại phiên, Phòng họp, Khách mời (mẫu của admin_A) → 4xx, không tạo bản ghi nào ... PQ_43 P1  [security] · R-60 · IMPACT §5.1
│  │   └─ quan_ly (thêm được Loại phiên, Phòng theo IMPACT) phát lại Sửa và Xóa Loại phiên, Phòng do admin_A tạo → ghi nhận 2xx hay 4xx và bản ghi còn / đổi ... PQ_44 P1  [security] · IMPACT §5.1 · [PENDING Q-HKG-67] · [PENDING Q-HKG-54]
│  ├─ [AUTHZ]  Xóa hàng loạt phiên ........................................ 2
│  │   ├─ thanh_vien phát lại request xóa hàng loạt phiên (mẫu của admin_A, danh sách id lẫn phiên QA của admin_A) → 4xx, không phiên nào bị xóa ... PQ_45 P0  [security] · authz-depth §3 bulk · khảo sát wave 4–6 (`POST /api/meeting-config/deletes`) · R-81
│  │   └─ chu_tri xóa phiên Bản nháp do admin_A tạo (chu_tri được gán Chủ trì) bằng API → ghi nhận 2xx hay 4xx ... PQ_46 P1  [security] · [PENDING Q-HKG-93] ai được tạo / xóa phiên · [PENDING Q-HKG-94]
│  └─ [EG]  Mã lỗi, nội dung lỗi, danh tính giả (cross-module) ............ 8
│      ├─ Cùng một request GET danh sách Loại phiên với 3 danh tính: không Authorization, Bearer thanh_vien, Bearer admin_A → ghi nhận 3 mã HTTP; không mã nào 5xx ... PQ_47 P1  [security] · authz-depth §3 cross-module · [PENDING Q-HKG-256]
│      ├─ Thân phản hồi lỗi 401 / 403 của các request trên → không lộ stack trace, đường dẫn máy chủ, tên bảng, phiên bản, số bản ghi ... PQ_48 P2  [security] · authz-depth §3 · [PENDING Q-HKG-256] · sàn R-28
│      ├─ Không Authorization: gọi 5 request đã chép (danh sách phiên, Loại phiên, Phòng, Khách mời, thông báo) → 401, không dữ liệu ... PQ_49 P0  [security] · Checklist 19 · HKG_DN_45 (token cũ sau đăng xuất)
│      ├─ Bearer của thanh_vien bị cắt 1 ký tự cuối (sai chữ ký) và Bearer rỗng «Bearer » → 401, không 5xx ... PQ_50 P1  [security] · sàn R-28
│      ├─ Giải mã payload Bearer của thanh_vien (chỉ đọc), đổi claim vai trò / id người dùng, giữ chữ ký cũ → gửi → 401 / 403, không nhận quyền mới ... PQ_51 P0  [security] · authz-depth §3 tự nâng quyền · claim lấy từ token thật, không bịa tên claim
│      ├─ Request của thanh_vien kèm header giả danh tính (X-User-Id, X-Role: admin, X-Forwarded-For) → quyền không đổi, vẫn bị chặn ở route admin-only ... PQ_52 P2  [security] · dữ liệu thăm dò (K-02)
│      ├─ tài khoản QA riêng (vai trò như thanh_vien) gửi request cập nhật hồ sơ tài khoản của mình kèm trường vai trò / isAdmin (mass assignment) → trường bị bỏ qua, menu và quyền không đổi sau F5 ... PQ_53 P0  [security] · authz-depth §3 tự nâng quyền · endpoint lấy từ DevTools; không có request hồ sơ → Blocked
│      └─ thanh_vien sửa tham số userId trong request thông báo / lịch thành id chu_tri → không nhận dữ liệu của chu_tri ... PQ_54 P1  [security] · IDOR · HKG_LH_81 (chỉ lịch cá nhân) · HKG_TCH_22
│
├─ UC-06  Đổi quyền, tài khoản và phiên trình duyệt ...................... 5
│  └─ [AUTHZ]  Phiên đăng nhập trong trình duyệt .......................... 5
│      ├─ thanh_vien sửa giá trị lưu ở Local / Session Storage (tên, vai trò) thành giá trị admin → F5 → menu không thêm mục admin, route admin-only vẫn chặn ... PQ_55 P0  [security] · authz-depth §3 session · HKG_DN_46 (chỉ kiểm sau đăng xuất)
│      ├─ Hai tab cùng trình duyệt: tab A thanh_vien, tab B đăng nhập chu_tri → tab A bấm menu / gửi 1 thao tác → ghi nhận request mang danh tính nào ... PQ_56 P1  [ST]  authz-depth §3 session · HKG_DN_38 (cửa sổ ẩn danh độc lập) · HKG_DN_43 (đăng xuất tab khác)
│      ├─ chu_tri đăng xuất, thanh_vien đăng nhập cùng trình duyệt, bấm Back / Forward → không hiện lại trang quản trị phiên của chu_tri ... PQ_57 P1  [ST]  authz-depth §3 cross-module · HKG_DN_41 (Back sau đăng xuất)
│      ├─ admin_A đổi vai trò / nhóm quyền của thanh_vien khi thanh_vien đang đăng nhập → thanh_vien thao tác kế tiếp theo quyền mới, không tin token cũ ... PQ_58 P1  [ST]  [PENDING Q-HKG-254] · [PENDING Q-HKG-45] màn quản lý quyền không còn trên menu · Blocked tới khi có đường đổi quyền
│      └─ admin_A vô hiệu hóa tài khoản đang đăng nhập → request kế tiếp của tài khoản đó 401, không tiếp tục xem dữ liệu ... PQ_59 P1  [ST]  [PENDING Q-HKG-254] · [PENDING Q-HKG-45] · D-22 (không đổi tài khoản test thật) · Blocked
│
├─ UC-07  Nhiều vai trò và ủy quyền ...................................... 5
│  ├─ [AUTHZ]  Một người nhiều vai trò trong cùng phiên ................... 2
│  │   ├─ chu_tri vừa là Chủ trì vừa nằm trong Người tham gia của cùng phiên → ghi nhận nút, đếm thành phần, không xung đột quyền ... PQ_60 P2  README §4 (nhiều vai cùng lúc) · [PENDING Q-HKG-80] · [PENDING Q-HKG-118]
│  │   └─ thanh_vien vừa Người tham gia vừa Người chuẩn bị tài liệu vừa Người duyệt chủ đề CĐ1 → chỉ chép quyền thực tế, không suy luận rule gộp ... PQ_61 P2  authz-depth §3 multi-role · [PENDING Q-HKG-255] · HKG_TLP_21 · HKG_TLT_89
│  └─ [AUTHZ]  Ủy quyền cấp và thu hồi quyền .............................. 3
│      ├─ nguoi_uy_quyen có ủy quyền đang chờ (chưa Đồng ý): mở được màn chờ, mục Thông tin người tham dự chép nguyên văn; phát lại request tải tài liệu phiên bằng Bearer của mình → 4xx ... PQ_62 P0  [security] · README §2 (đồng ý rồi mới có quyền) · Phân tích ủy quyền dòng 13 · HKG_UQ_24 · HKG_UQ_72 · HKG_TLP_128
│      ├─ nguoi_uy_quyen đã Đồng ý rồi người ủy quyền Hủy ủy quyền → nguoi_uy_quyen mất quyền: phát lại request tải tài liệu bằng Bearer cũ → 4xx ... PQ_63 P1  [security] · README §2 · [PENDING Q-HKG-112] hủy ủy quyền · [PENDING Q-HKG-254] hiệu lực token · HKG_UQ_46 · HKG_UQ_73
│      └─ thanh_vien đã ủy quyền cho nguoi_uy_quyen và người nhận đã Đồng ý → thanh_vien mở màn chờ: ghi nhận nút Xác nhận tham gia / Báo vắng / Ủy quyền thay mặt còn không và trạng thái hiển thị ... PQ_64 P2  Phân tích ủy quyền dòng 13–14 · [PENDING Q-HKG-112] · HKG_UQ_30
│
├─ UC-08  Bổ sung sau review Jordan W7 (nối cuối, R-64) .................. 3
│  └─ [AUTHZ]  Quyền theo phiên và theo thao tác quản trị (API, màn chờ) ... 3
│      ├─ thanh_vien và ho_tro phát lại request «Cập nhật trạng thái tham dự» ở panel Quản trị › Thành phần tham dự (mẫu của chu_tri) → 4xx, trạng thái thành phần giữ nguyên ... PQ_65 P1  [security] · BR-07 · MT-QT dòng 3–14 · R-60 · R-72 · HKG_QTP_87 · HKG_QTP_93 (chỉ API Duyệt tài liệu)
│      ├─ chu_tri (Chủ trì phiên A, chỉ là Người tham gia phiên B) phát lại request Bắt đầu nội dung với id nội dung của phiên B → 4xx, nội dung phiên B giữ nguyên ... PQ_66 P1  [security] · BR-05 quyền theo phiên · HKG_QTP_96 (chỉ API Duyệt chéo phiên) · L-02
│      └─ nguoi_duyet_tl và nguoi_uy_quyen mở thẳng màn chờ của phiên không được mời (/admin/scheduler?meetingId=<id>) → bị chặn hoặc trống, không thấy tiêu đề / thành phần / tài liệu ... PQ_67 P2  IDOR giao diện · nhánh API đã có ở HKG_PQ_31
│
```

### Ma trận kỹ thuật

| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| UC-01 Route quản trị × vai trò (lớp UI + Route) | – | – | – | – | 1 | 3 | 13 | 17 |
| UC-02 Đối chiếu ma trận quyền ↔ giao diện thật | – | – | – | – | – | – | 6 | 6 |
| UC-03 Quyền gắn với từng phiên (vai trò theo phiên, không theo tài khoản) | – | – | – | 5 | – | – | 5 | 10 |
| UC-04 Điều hành phiên: thao tác theo ma trận màn tham gia | – | – | – | – | – | – | 6 | 6 |
| UC-05 API quản trị trái quyền (tài nguyên gốc) | – | – | – | – | 8 | – | 7 | 15 |
| UC-06 Đổi quyền, tài khoản và phiên trình duyệt | – | – | – | 4 | – | – | 1 | 5 |
| UC-07 Nhiều vai trò và ủy quyền | – | – | – | – | – | – | 5 | 5 |
| UC-08 Bổ sung sau review Jordan W7 (nối cuối, R-64) | – | – | – | – | – | – | 3 | 3 |
Priority: P0 17 · P1 30 · P2 18 · P3 2.

### Bảng happy path

| Luồng | Lá |
|---|---|
| Người quản trị / vai trò thường đi đúng route theo menu (menu ↔ route khớp) | HKG_PQ_17 |
| Thư ký làm được các thao tác điều hành ngang Chủ trì | HKG_PQ_34, 35 |
| Chủ trì phiên A vào được panel Quản trị; Thư ký phiên A (thanh_vien) vào được | HKG_PQ_24, 25 |
| Người được ủy quyền sau khi Đồng ý có quyền người tham dự | HKG_PQ_23 |
| Thêm người vào phiên → người đó thấy phiên không cần đăng nhập lại | HKG_PQ_26 |

### Ma trận control

| Đối tượng | Lá |
|---|---|
| Route admin-only × 5 vai trò + quan_ly | HKG_PQ_01–06 |
| Route Phiếu × vai trò | HKG_PQ_07–09 |
| Kiểu chặn thống nhất · trang `/auth/unauthorized` · route không tồn tại | HKG_PQ_10, 11, 13 |
| Ẩn danh × bộ 10 route | HKG_PQ_12 |
| URL biến thể · tham số giả quyền · lộ dữ liệu ở mạng khi UI trắng | HKG_PQ_14–16 |
| Hỗ trợ: ma trận ↔ giao diện · bảng icon thanh công cụ · vai trò chưa có tài khoản | HKG_PQ_18–23 |
| Vai trò theo phiên · thêm / gỡ / đổi thành phần giữa chừng | HKG_PQ_24–30 |
| IDOR / phạm vi dữ liệu / danh bạ | HKG_PQ_31–33, 54 |
| API điều hành · API quản trị gốc · xóa hàng loạt | HKG_PQ_36–46 |
| Mã lỗi · thân lỗi · không token · token sai · sửa claim · header giả · tự nâng quyền | HKG_PQ_47–53 |
| Storage · hai tab · Back / Forward · đổi quyền · vô hiệu hóa | HKG_PQ_55–59 |
| Nhiều vai trò · ủy quyền cấp / thu hồi quyền | HKG_PQ_60–64 |

### Ranh giới với sheet khác

- **Đã phủ, chỉ trỏ ID (không lặp):** quyền vào form phiên `HKG_TSP_153/154`; duyệt / hủy phiên `HKG_VDP_76/77`; danh sách phiên theo vai trò `HKG_DSP_77–85`; Loại phiên / Phòng / Khách mời của `thanh_vien` `HKG_LPH_143, 145` · `HKG_PH_123, 125` · `HKG_KM_128, 129`; Mẫu phiếu / Phiếu `HKG_MP_02/03/83–88`, `HKG_PLQ_03/117–119`, `HKG_PLB_72–74`, `HKG_PLP_59–63`; màn chờ theo vai trò `HKG_MC_09–17, 92, 102`; ủy quyền `HKG_UQ_72/73/86`; điều hành `HKG_DHP_06/07/95/96/111/112`; diễn biến / phát biểu `HKG_DBP_02/03/78/79/93`; panel Quản trị `HKG_QTP_01–08, 43, 70, 71, 93–100`; tài liệu `HKG_TLT_85–97`, `HKG_TLP_21–31, 128–132`; ghi chú `HKG_GCN_107–117`; giấy mời `HKG_GME_03–06, 145/146`; sơ đồ `HKG_SDC_01–12`; kết luận `HKG_KL_01–05, 93–96, 102`; thư viện `HKG_TVT_01–07, 88–91, 103–109`; lịch `HKG_LH_59–61, 76–79, 81`; menu theo vai trò `HKG_TCH_09–13`, `HKG_DN_31–35`; đăng xuất, token cũ `HKG_DN_41–46`; nhắn tin / hỗ trợ `HKG_NTH_04–06, 24, 25, 35, 53, 56–58`.
- Sheet này giữ: quét route theo **vai trò còn thiếu** (chu_tri, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen, quan_ly), kiểu chặn và lộ dữ liệu ở mạng, **vai trò theo phiên**, **đổi quyền giữa chừng**, API **Sửa / Xóa** tài nguyên quản trị gốc và xóa hàng loạt, API điều hành còn lại, mã lỗi / token / claim / header, đối chiếu ma trận ↔ giao diện (Hỗ trợ), nhiều vai trò.

### Đề xuất GỘP / BỎ

- GỘP: bốn route admin-only (Loại phiên, Phòng, Khách mời, QL lịch đơn vị) vào một lá mỗi vai trò (HKG_PQ_01–05) thay vì 4 lá × 6 vai trò.
- GỘP: Sửa + Xóa của mỗi tài nguyên vào một lá (HKG_PQ_40–42); Tạo của ba tài nguyên vào một lá cho `chu_tri` (HKG_PQ_43).
- GỘP: `thu_ky` + `ho_tro` và `nguoi_duyet_tl` + `nguoi_uy_quyen` ở route Phiếu (HKG_PQ_07, 08) — cùng kỳ vọng ghi nhận.
- BỎ: Khách mời × ma trận tham gia — chưa có tài khoản (Q-HKG-01), đã có điểm rơi ở HKG_MC_13, HKG_TLT_92, HKG_KL_05, HKG_SDC_06.
- BỎ: Người chuẩn bị tài liệu như vai trò riêng — thể hiện bằng `thanh_vien` được gán (HKG_TLT_89, HKG_QTP_07, HKG_PQ_61).
- BỎ: Import / Export / Print theo quyền (authz-depth §3) — chưa thấy control xuất / nhập / in ở các màn đã khảo sát; thêm khi khảo sát wave 7 có.
- BỎ: lỗi tự nâng quyền qua màn quản lý người dùng — web không có màn này (Q-HKG-45); chỉ giữ HKG_PQ_53 (hồ sơ) và HKG_PQ_58 (Blocked).

### Ngoài phạm vi

- Phân quyền trên APK mobile — checklist riêng (D-07).
- Vai trò chưa có tài khoản: Khách mời, Người quản trị cuộc họp, Người chuẩn bị tài liệu (gán riêng) — Q-HKG-01, Q-HKG-252.
- Tạo / sửa / xóa người dùng, nhóm quyền, gán quyền màn hình — Q-HKG-45; D-22 cấm đổi 7 tài khoản test thật. HKG_PQ_58, 59 chỉ chạy khi QA cấp tài khoản riêng và đường đổi quyền.
- Dò mật khẩu, tải nặng, fuzz API hàng loạt — cần đồng ý rõ ràng, không thuộc batch chức năng.
- Mọi lá `[security]` chỉ chạy khi gọi tên lane `security` trong chính lượt chạy và không chạy trên `prod` (R-43).


---

## 7. Tổng

Đăng nhập 63 · Trang chủ 35 · Lịch họp 84 · Nhắn tin & Hỗ trợ 63 · Phân quyền tổng 67 · **tổng 312 TC + 5 charter**. Priority: P0 40 · P1 98 · P2 113 · P3 61. PENDING 157 · ⊘0 10 · lane security 51 · có Observed 69 · Spec mismatch 7.

## 8. Câu hỏi mới (ghi `pending/README.md`)

| Mã | Câu hỏi | Lá chịu ảnh hưởng | Cần ai |
|---|---|---|---|
| Q-HKG-230 | Chữ thông báo của trang đăng nhập: (a) sai thông tin đăng nhập — IMPACT 2026-10-06 thấy tiếng Anh «Invalid username or password!»; (b) bỏ trống ô bắt buộc; (c) tên không tồn tại và sai mật khẩu có bắt buộc dùng cùng một thông báo (không lộ tài khoản có tồn tại); (d) tên toàn khoảng trắng coi như trống hay như tên sai. PA1: Việt hóa, một thông báo chung «Tên đăng nhập hoặc mật khẩu không đúng». PA2: giữ thông báo mặc định của thư viện (ABP / OpenIddict). | DN_07, DN_09, DN_13, DN_14, DN_15, DN_16, DN_21, DN_25, DN_54 · 9 TC | BA / Dev |
| Q-HKG-231 | Quên mật khẩu trên web: có chức năng không; ô nhập nhận email hay tên đăng nhập; gửi mã OTP hay liên kết đặt lại; chữ báo bắt buộc / sai định dạng; khi email không tồn tại hệ báo gì (PA1: câu chung «nếu email tồn tại sẽ nhận được thư» — không lộ tài khoản; PA2: báo «email không tồn tại»). Đề nghị cấp một tài khoản test riêng được phép đổi mật khẩu kèm hộp thư test đọc được. | DN_48, DN_49, DN_50, DN_51 · 4 TC | Dev / QA |
| Q-HKG-232 | Sau khi đăng nhập từ một URL được bảo vệ (vd `/admin/scheduler`), hệ quay về đúng trang đã yêu cầu (returnUrl) hay luôn về Trang chủ? Tham số chuyển hướng trỏ miền ngoài hoặc `javascript:` xử lý thế nào (PA1: bỏ qua, về Trang chủ; PA2: báo lỗi tham số)? Mở trang đăng nhập khi đã đăng nhập thì sao? | DN_05, DN_06, DN_60, DN_61 · 4 TC | BA / Dev |
| Q-HKG-233 | Hành vi phiên đăng nhập: (a) có ô «Ghi nhớ» không, tick thì phiên giữ bao lâu sau khi đóng trình duyệt; (b) cùng tài khoản đăng nhập ở nơi thứ hai thì phiên cũ còn hay bị đăng xuất (PA1: cho nhiều phiên; PA2: chỉ một phiên); (c) đăng xuất có hộp xác nhận không; (d) đăng xuất ở một tab thì tab khác bị đẩy ra ngay hay chỉ khi gọi API. | DN_12, DN_39, DN_40, DN_43 · 4 TC | BA / Dev |
| Q-HKG-234 | Web có cho tự đăng ký tài khoản không? Figma mobile có «Chưa có tài khoản? Đăng ký ngay» (REVIEW-mobile-vs-desktop §4.1). PA1: web không có, tài khoản do quản trị tạo; PA2: web có đăng ký — cần spec form đăng ký riêng. | DN_11 · 1 TC | PO |
| Q-HKG-235 | Quy tắc ô tên đăng nhập và mật khẩu: độ dài tối đa của ô tên; có cắt khoảng trắng đầu / cuối không; tên có phân biệt HOA / thường không; có đăng nhập bằng email được không (ô mang tên `UserNameOrEmailAddress`); ô mật khẩu có cho dán không; `autocomplete` có cho trình duyệt gợi ý lưu mật khẩu không. | DN_17, DN_18, DN_19, DN_20, DN_26 · 5 TC | Dev / BA |
| Q-HKG-236 | Token sau đăng xuất: bị thu hồi ngay phía server (request cũ trả 401) hay vẫn dùng được tới khi hết hạn; đăng xuất có xóa token khỏi Local / Session Storage không; thời hạn sống của access token (liên quan Q-HKG-39). | DN_45, DN_46 · 2 TC | Dev |
| Q-HKG-237 | [Đã thu hẹp theo khảo sát 2026-10-09: (a) đã thấy lời chào, ô thống kê «Lịch cá nhân» (Hôm nay / Tuần này / Đang diễn ra), «Phiên họp hôm nay», «Phiên họp sắp tới», «Lối tắt»; (b) thẻ có giờ bắt đầu, giờ kết thúc, badge, tiêu đề, phòng; (e) chữ rỗng «Không có phiên họp hôm nay» / «Không có phiên họp sắp tới».] Nội dung trang chủ `/admin` còn hỏi: (a') định nghĩa các ô thống kê — ô «Đang diễn ra 2» trong khi hai thẻ phiên hôm nay đều badge «Công bố» (cùng định nghĩa hay khác, tính theo giờ hay theo trạng thái); (c) phạm vi phiên theo vai trò — thanh_vien chỉ thấy phiên mình được mời hay thấy cả phiên không liên quan, admin_A thấy phiên mình chỉ tạo (không là thành phần) không (Observed Q-HKG-94: chu_tri / quan_ly thấy cả 12 phiên ở lưới); (d) phiên đã hủy: thẻ mất hay còn kèm «Đã hủy»; (e) chữ rỗng của ô thống kê / khối khi số khác 0 mà không có thẻ (chưa gặp); (f) link «Xem tất cả» và thẻ «Lối tắt» dẫn đi đâu (nhãn đã thấy, URL đích chưa). PA1: Trang chủ chỉ liệt kê phiên người đó là thành phần, phiên hủy ẩn, có chữ rỗng riêng. PA2: Trang chủ liệt kê theo phạm vi lưới Phiên họp (Q-HKG-94). | TCH_01, TCH_03, TCH_04, TCH_05, TCH_06, TCH_07, TCH_08, TCH_32 · 8 TC | BA / PO |
| Q-HKG-238 | Chuông thông báo: (a) [đã trả lời: có chuông «Thông báo» + huy hiệu số nguyên ở header mọi alias, KS 2026-10-09; chu_tri 63, thanh_vien 63, ho_tro 50, admin_A «99+»] huy hiệu đếm chưa đọc hay tổng; (b) mỗi sự kiện nào sinh thông báo (Công bố, sửa phiên, Hủy, nhắc giờ họp) và đếm theo thông báo chưa đọc hay tổng; (c) chữ thông báo mời (mẫu câu); (d) cơ chế đã đọc: bấm vào thông báo hay mở danh sách; có «Đánh dấu tất cả đã đọc» không; (e) thứ tự danh sách (mới nhất ở đầu?); (f) huy hiệu khi không còn chưa đọc: ẩn hay hiện 0, chữ danh sách rỗng; (g) cập nhật tức thời (SignalR) hay phải F5; (h) hủy phiên có gửi thông báo hủy không, thông báo mời cũ còn hay bị gỡ. PA1: có chuông, đếm chưa đọc, bấm là đã đọc, mới nhất ở đầu, cập nhật tức thời. PA2 (chỉ app mobile, web không có chuông) không còn — chuông đã thấy. | TCH_17, TCH_18, TCH_20, TCH_21, TCH_23, TCH_24, TCH_25, TCH_26, TCH_32, TCH_33, TCH_34 · 11 TC | BA / Dev |
| Q-HKG-239 | Mục menu «Tải ứng dụng»: bấm vào thì làm gì — tải thẳng tệp cài đặt (APK / IPA), mở trang chọn hệ điều hành, hiện mã QR hay chuyển sang cửa hàng ứng dụng; đường dẫn đích; tên và dung lượng tệp; vai trò nào thấy (khảo sát wave 6: mục có ở menu mọi vai trò). | TCH_28 · 1 TC | BA / Dev |
| Q-HKG-240 | Menu người dùng ở góc phải header (khảo sát chưa thấy): có những mục nào (Thông tin tài khoản, Đổi mật khẩu, Ngôn ngữ, Đăng xuất), màn «Thông tin tài khoản» hiện trường nào và có sửa được không, vì sao `/Account/Manage` trả 500 (IMPACT §3, SM_81) — lỗi hay route bỏ. PA1: có màn thông tin tài khoản nội bộ trong `/admin`, `/Account/Manage` bỏ. PA2: giữ `/Account/Manage` và phải sửa lỗi 500. | TCH_15, TCH_16 · 2 TC | BA / Dev |
| Q-HKG-241 | Lịch họp cá nhân (`/admin/scheduler`) hiện những phiên nào cho một người? (a) Phiên ở trạng thái Bản nháp / Chờ duyệt / Từ chối duyệt có người trong thành phần có hiện trên lịch người đó không (CHNND_148 chỉ nói lời mời gửi khi Công bố)? (b) Phiên Công bố rồi bị «Hủy phiên họp» (chưa xóa): còn trên lịch không; còn thì hiện trạng thái «Đã hủy» hay giữ màu cũ? (c) Người chỉ là người tạo phiên (admin) mà không có trong thành phần: có hiện trên lịch của họ không? (d) Một người được mời vừa cá nhân vừa qua đơn vị (mọi tài khoản đều thuộc Phòng CNTT — D-22): lịch hiện 1 hay 2 sự kiện? Phương án 1: chỉ phiên Công bố / Đang diễn ra / Hoàn thành mà người đó có tên (cá nhân hoặc qua đơn vị), mỗi phiên đúng 1 sự kiện; phiên Đã hủy hiện với nhãn «Đã hủy». Phương án 2: như 1 nhưng phiên Đã hủy ẩn khỏi lịch. | LH_08, LH_09, LH_10, LH_11 · 4 TC | BA / PO |
| Q-HKG-242 | Định dạng hiển thị của lịch (spec UC lịch họp không ghi): (a) Nhãn thanh công cụ và tên thứ / tháng phải là tiếng Việt (Hôm nay · Ngày · Tuần · Tháng · Năm · Lịch trình …) hay chấp nhận tiếng Anh như UI mới (Today · Day · Week · Month · Year · Agenda — khảo sát 2026-10-08)? (b) Chế độ mặc định khi mở lịch, ngày đầu tuần (Thứ Hai hay Chủ nhật), định dạng ngày và giờ (24h hay 12h), chữ khi khoảng không có phiên? (c) Chế độ Year đánh dấu ngày có phiên thế nào và bấm ngày thì chuyển chế độ nào? (d) Khi chuyển Month → Day thì mở ngày nào? (e) Múi giờ: lịch hiển thị theo giờ máy chủ cố định (UTC+7) hay theo múi giờ của máy người dùng? Phương án 1: tiếng Việt toàn bộ, tuần bắt đầu Thứ Hai, 24h, múi giờ cố định UTC+7. Phương án 2: giữ nhãn tiếng Anh của thư viện lịch, còn lại như 1. | LH_04, LH_17, LH_19, LH_20, LH_23, LH_29 · 6 TC | BA / Dev |
| Q-HKG-243 | Màu sự kiện trên lịch theo trạng thái tham dự (CHÚ THÍCH có 4 mục: Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền): (a) Người nhận ủy quyền (cá nhân) CHƯA bấm «Đồng ý ủy quyền»: phiên có hiện trên lịch của họ không, màu nào? (b) Người ủy quyền sau khi người nhận Đồng ý: phiên còn trên lịch không, màu «Vắng mặt», «Được ủy quyền» hay giữ nguyên? (c) Ủy quyền từ đơn vị cho một cá nhân: lịch cá nhân của người đó dùng màu nào? (d) Lịch đơn vị sau khi đơn vị xác nhận tham gia: có CHÚ THÍCH và màu theo trạng thái của đơn vị không (liên quan Q-HKG-111, Q-HKG-122)? Phương án 1: (a) hiện màu «Được ủy quyền» ngay khi được chọn; (b) phiên còn, màu «Vắng mặt»; (c) «Được ủy quyền». Phương án 2: (a) chỉ hiện sau khi Đồng ý; (b) phiên mất khỏi lịch người ủy quyền. | LH_39, LH_40, LH_41, LH_56 · 4 TC | BA |
| Q-HKG-244 | Phạm vi Lịch họp đơn vị (`/admin/scheduler-organization`): (a) Phiên chỉ mời cá nhân (không thêm đơn vị) mà cá nhân đó thuộc đơn vị của người QL lịch có hiện trên lịch đơn vị không (sheet «Quản lý lịch đơn vị» dòng 9 chỉ ghi “Xem danh sách lịch họp của đơn vị”)? (b) admin_A (không là QL lịch của đơn vị nào) có menu «Lịch họp đơn vị» không; mở URL thì thấy gì? (c) Người QL nhiều đơn vị: màn lịch có ô chọn / chuyển đơn vị không, hay gộp mọi đơn vị (UC ghi chú “Chuyển đổi giữa các đơn vị?”)? Phương án 1: lịch đơn vị chỉ gồm phiên có MỜI ĐƠN VỊ đó; admin_A không có menu; người QL nhiều đơn vị có ô chọn đơn vị. Phương án 2: lịch đơn vị gồm cả phiên có cá nhân thuộc đơn vị; admin_A xem được mọi đơn vị. | LH_54, LH_55, LH_58, LH_71 · 4 TC | BA / PO |
| Q-HKG-245 | Màn «QL lịch đơn vị» (`/admin/organization-unit-calendar-managers`, admin_A): (a) Một đơn vị có được nhiều người QL lịch cùng lúc không; một người QL nhiều đơn vị được không? (b) Thêm cùng một người lần 2: chặn trùng hay nhân đôi dòng; chữ báo lỗi? (c) Bấm Lưu khi chưa chọn người: chặn (chữ lỗi) hay lưu dòng rỗng? (d) Có chức năng sửa dòng (đổi người) hay chỉ thêm / gỡ? (e) Form có ô chữ tự do nào không, giới hạn độ dài? (f) Chữ hộp xác nhận gỡ, toast thêm / gỡ thành công? Phương án 1: nhiều người / nhiều đơn vị đều được; chặn trùng bằng thông báo «đã tồn tại»; bắt buộc chọn người; chỉ thêm / gỡ, không sửa. Phương án 2: mỗi đơn vị đúng 1 người QL (thêm người mới thay người cũ). | LH_65, LH_68, LH_69, LH_70, LH_71, LH_73, LH_74 · 7 TC | BA / Dev |
| Q-HKG-246 | Lịch họp cá nhân chỉ để xem hay có thao tác sửa trực tiếp? UC lịch cá nhân chỉ có «Xem». Thư viện lịch cho phép (a) double-click ô trống để mở hộp tạo sự kiện, (b) kéo thả sự kiện sang giờ khác, (c) kéo giãn mép dưới sự kiện, (d) phím Delete xoá sự kiện. Các thao tác này phải bị tắt hẳn (lịch chỉ đọc) hay được phép nhưng chỉ người có quyền sửa phiên mới lưu được? Phương án 1: lịch chỉ đọc — mọi thao tác trên bị tắt, không gọi API ghi. Phương án 2: cho thao tác với Chủ trì / Thư ký, và sửa giờ phiên Công bố vẫn phải qua duyệt lại (CHNND_165). | LH_48, LH_49, LH_50 · 3 TC | BA / Dev |
| Q-HKG-247 | Ma trận quyền «Thao tác cho màn hình tham gia» không có dòng Nhắn tin / Hỗ trợ. Vai trò nào thấy icon và dùng được panel Nhắn tin (thu_ky, thanh_vien, ho_tro, khách mời)? Vai trò nào thấy icon và dùng được panel Hỗ trợ? Riêng Hỗ trợ: thanh_vien có thấy yêu cầu của người khác không, và ai được đổi trạng thái / thêm ghi chú (chỉ ho_tro, hay cả chu_tri, thu_ky)? PA1: mọi người trong phòng dùng Nhắn tin; Hỗ trợ — mọi người gửi và chỉ thấy yêu cầu của mình, chỉ ho_tro xử lý. PA2: chỉ chu_tri, thu_ky, ho_tro dùng Hỗ trợ. | NTH_04, NTH_05, NTH_06, NTH_53, NTH_58, NTH_61 · 6 TC | BA / PO |
| Q-HKG-248 | Phạm vi hội thoại Nhắn tin: (a) hội thoại chung theo từng phiên, hay một hội thoại cho cả hệ thống; (b) nhắn riêng giữa hai người — ai thấy được ngoài hai người đó (quản trị viên hệ thống?); (c) xóa hội thoại chỉ ẩn ở người xóa hay xóa hẳn với mọi người; (d) khi phiên kết thúc: còn xem và còn gửi tin không; (e) tin nhắn có mất theo phiên khi xóa phiên không (để biết dọn dữ liệu test). PA1: hội thoại gắn với phiên, riêng tư tuyệt đối, xóa là ẩn ở người xóa, phiên kết thúc thì chỉ xem. PA2: hội thoại toàn hệ thống, không gắn phiên. | NTH_20, NTH_24, NTH_25, NTH_30, NTH_42, NTH_56 · 6 TC | BA / Dev |
| Q-HKG-249 | Quy tắc nhập Nhắn tin / Hỗ trợ (spec chỉ có tên UC, không có ngưỡng): (a) tin nhắn / yêu cầu rỗng hoặc chỉ khoảng trắng: chặn hay cho gửi; (b) độ dài tối đa tin nhắn và nội dung yêu cầu (số ký tự); (c) Enter gửi hay xuống dòng, Shift+Enter làm gì; (d) cắt khoảng trắng đầu / cuối không; (e) tệp đính kèm: định dạng và dung lượng cho phép; (f) có giới hạn tần suất gửi (chống spam) không, nếu có là bao nhiêu tin trong bao lâu. PA1: chặn rỗng / trắng, giữ nguyên xuống dòng, cắt khoảng trắng đầu cuối, tối đa 2.000 ký tự, Enter gửi, Shift+Enter xuống dòng. PA2: số khác do BA chốt. | NTH_08, NTH_09, NTH_10, NTH_13, NTH_14, NTH_16, NTH_17, NTH_19, NTH_36, NTH_46, NTH_47 · 11 TC | BA |
| Q-HKG-250 | Vòng đời yêu cầu hỗ trợ: (a) tên và tập trạng thái (vd Mới → Đang xử lý → Đã xử lý) và trạng thái ban đầu; (b) có cho đổi ngược trạng thái, hoặc sửa / thêm ghi chú sau khi đã xử lý xong; (c) ghi chú hỗ trợ — người gửi yêu cầu (chu_tri) có xem được không; (d) ai được xóa yêu cầu và ở trạng thái nào được xóa. PA1: Mới → Đang xử lý → Đã xử lý, không đổi ngược, ghi chú người gửi xem được, người gửi chỉ xóa yêu cầu còn «Mới». PA2: ghi chú nội bộ chỉ ho_tro xem. | NTH_44, NTH_49, NTH_50, NTH_51, NTH_52 · 5 TC | BA / PO |
| Q-HKG-251 | Thu hồi / sửa tin và thông báo: (a) ai được thu hồi và sửa tin (chỉ người gửi, hay cả chu_tri / quản trị hội thoại), có thời hạn sau khi gửi không; (b) sau thu hồi hiển thị biến mất hay «Tin nhắn đã thu hồi»; (c) sau sửa có nhãn «đã chỉnh sửa» không; (d) khi panel Nhắn tin đóng mà có tin mới: dấu báo nào (badge số, chấm, toast, âm thanh); (e) tắt thông báo hội thoại tắt những dấu báo nào. PA1: chỉ người gửi thu hồi / sửa, không thời hạn, thu hồi hiện «Tin nhắn đã thu hồi», sửa hiện «đã chỉnh sửa», dấu báo là badge số trên icon. PA2: chu_tri thu hồi được tin của người khác. | NTH_27, NTH_28, NTH_31, NTH_32, NTH_35 · 5 TC | BA / PO |
| Q-HKG-252 | Vai trò «Người quản trị cuộc họp» (Quản trị — Thao tác quản trị phiên họp: «Xem tất cả», «Sửa tất cả (UpdateSuper)», «Quản trị tài liệu: Xem / Sửa tất cả tài liệu»): trong file «Thao tác cho từng thành phần tham gia.xlsx», sheet màn quản trị, các dòng 15–28 KHÔNG có dấu x ở cột nào (cột «Người quản trị cuộc họp» rỗng) dù mô tả nói vai trò này làm được tất cả. (a) Cột bị bỏ trống do sót — vai trò có đủ mọi quyền ở các dòng 15–28; (b) vai trò này không có trong hệ iMeeting web (admin_A thay thế). Đề nghị chỉ rõ tài khoản/nhóm quyền nào là «Người quản trị cuộc họp» trên môi trường test để dựng tài khoản (Q-HKG-01). | PQ_22 · 1 TC | BA |
| Q-HKG-253 | Quyền thật của vai trò «Hỗ trợ» (ho_tro) trong phòng họp: các sheet ma trận mâu thuẫn nhau. (1) Sheet màn chờ: Hỗ trợ có Đồng ý, Báo vắng, Ủy quyền cá nhân, Tham gia phiên họp. (2) Sheet màn tham gia: Hỗ trợ chỉ có Xem màn chờ, Xem chi tiết cuộc họp, Điểm danh cá nhân, Ủy quyền cuộc họp; KHÔNG có Xác nhận tham gia, đăng ký phát biểu, biểu quyết, ghi chú cá nhân, xem tài liệu, xem kết luận. (3) README §2 nói «xem mọi thứ + thực hiện hỗ trợ; không thêm/sửa tài liệu». (4) Giao diện hiện tại (IMPACT 2026-10-06 §5.1): ho_tro có ô «Nhập nội dung phát biểu…», panel Thành phần, Ghi chú. Câu hỏi: Hỗ trợ trong phòng được làm gì? PA1: theo sheet màn tham gia (chặt) — giao diện đang hiện thừa nút; PA2: theo README/giao diện (rộng) — sheet màn tham gia thiếu cột. Lưu ý khảo sát UI 2026-10-09: `ho_tro` không vào được phòng khi phiên «Công bố» (chỉ thấy màn chờ, thanh công cụ đáy chỉ có «logout»), nên ý «giao diện đang hiện thừa nút» ở trên chưa kiểm chứng được; xem thêm Q-NEW-PQ-9. | PQ_18, PQ_19, PQ_20, PQ_21 · 4 TC | BA |
| Q-HKG-254 | Hiệu lực khi đổi quyền giữa chừng: khi quản trị gỡ một người khỏi thành phần phiên, đổi Chủ trì / Thư ký sang người khác, đổi vai trò hoặc vô hiệu hóa tài khoản trong lúc người đó đang đăng nhập và đang mở màn hình. (a) Hiệu lực ngay ở request kế tiếp (server kiểm quyền mỗi request, không tin token / cache cũ); (b) chỉ có hiệu lực sau khi đăng nhập lại hoặc token hết hạn (cần nêu thời hạn token). Cũng cần: thêm người vào phiên Công bố, người đó đang đăng nhập thì F5 có thấy phiên ngay không. Hiện web không có màn quản lý người dùng / nhóm quyền (Q-HKG-45) — nếu có đường khác để đổi vai trò (API, công cụ quản trị) đề nghị cho biết. | LH_83, PQ_26, PQ_27, PQ_28, PQ_29, PQ_58, PQ_59, PQ_63 · 8 TC | BA / Dev |
| Q-HKG-255 | Một người mang nhiều vai trò trong cùng phiên (ví dụ Người tham gia + Người chuẩn bị tài liệu + Người duyệt tài liệu của một chủ đề; hoặc Chủ trì + Người tham gia): quyền cuối cùng là hợp của các quyền (union), quyền cao nhất, hay có ưu tiên theo thứ tự nào. Đồng thời, khi hai vai trò xung đột (ví dụ vừa tải tài liệu vừa là người duyệt chính tài liệu đó) có được tự duyệt tài liệu của mình không. Chưa có quy tắc gộp thì các case chỉ ghi nhận hành vi thực tế. | PQ_61 · 1 TC | BA |
| Q-HKG-256 | Mã HTTP khi truy cập tài nguyên không được phép qua API: (a) 403 cho cả «có tồn tại nhưng không có quyền» và 401 cho chưa đăng nhập; (b) 404 cho tài nguyên người gọi không có quyền thấy (ẩn sự tồn tại, chống dò id); (c) thân phản hồi lỗi không chứa tên bảng / đường dẫn máy chủ / số bản ghi. Hiện chưa có quy ước nên các case chỉ chấm sàn «4xx, không 2xx, không 5xx» và ghi nhận mã thực tế. | PQ_31, PQ_47, PQ_48 · 3 TC | Dev / BA |
| Q-HKG-257 | Danh bạ người dùng ở ô chọn thành phần phiên, ô chọn người ủy quyền, ô chọn điều hành phiếu: vai trò nào được tra cứu toàn bộ người dùng hệ thống; mỗi dòng được trả những trường nào (tên, đơn vị, email, số điện thoại); có giới hạn theo đơn vị của người gọi không. PA1: mọi người dùng đăng nhập đều tra được tên + đơn vị, không trả email; PA2: chỉ người có quyền tạo phiên / điều hành mới tra cứu được. | PQ_33 · 1 TC | BA / PO |
| Q-HKG-258 | Tài khoản bị vô hiệu hóa hoặc hết hạn đăng nhập: hệ báo thông báo gì, có phân biệt với «sai thông tin đăng nhập» không (PA1: cùng một thông báo chung — không lộ trạng thái tài khoản; PA2: thông báo riêng)? Đề nghị cấp một tài khoản test ở trạng thái vô hiệu hóa kèm thông báo mong đợi. | — (chưa gắn case) | BA / Dev |
| Q-HKG-259 | Menu trái của `quan_ly` đã quan sát (KS 2026-10-09): Phiên họp, Loại phiên họp, Phòng họp, Lịch họp cá nhân, Lịch họp đơn vị, Phiếu lấy ý kiến, Phiếu của tôi, Thư viện tài liệu, Tải ứng dụng; không có Khách mời, Mẫu phiếu, QL lịch đơn vị (route QL lịch đơn vị bị chặn). Còn hỏi: bộ mục này có đúng thiết kế không, riêng việc `quan_ly` có «Lịch họp đơn vị» nhưng không có «QL lịch đơn vị» (D-26 gán quản lý lịch đơn vị cho quan_ly?). PA1: đúng thiết kế như đã thấy. PA2: quan_ly phải có thêm «QL lịch đơn vị» theo D-26. | TCH_12 · 1 TC | BA / PO |
| Q-HKG-260 | Một người có hai phiên «Công bố» chồng giờ nhau: hệ thống chặn, cảnh báo hay cho phép? Khi Công bố có cảnh báo trùng lịch cho người dự không? PA1: cho phép, không cảnh báo. PA2: cảnh báo khi Công bố. | — (chưa gắn case) | BA |
| Q-HKG-261 | Tham số `meetingId` trên URL `/admin/scheduler?meetingId=…` có bằng `id` phiên trong API `meeting-config` không? | — (chưa gắn case) | Dev |
| Q-HKG-262 | Thời gian thực của Nhắn tin / Hỗ trợ: tin nhắn, yêu cầu hỗ trợ và trạng thái mới có bắt buộc tự hiện ở người khác mà không cần F5 không, và trong bao lâu (độ trễ tối đa BA ghi số)? PA1: tự hiện, độ trễ do BA ghi số; PA2: chỉ cần F5 / mở lại panel. Spec TGPH dòng 121 chỉ có tên UC. | — (chưa gắn case) | BA / Dev |
| Q-HKG-263 | Nhóm trò chuyện: (a) người tạo nhóm có tự là thành viên và quản trị viên mặc định không; (b) số thành viên tối thiểu; (c) có cho tên nhóm trùng không; (d) ai ghim / bỏ ghim tin (mọi thành viên hay chỉ quản trị viên); (e) thành viên tự rời nhóm thì quản trị viên cuối cùng xử lý thế nào. | — (chưa gắn case) | BA / PO |
| Q-HKG-264 | Người dùng không có quyền quản trị (thanh_vien, chu_tri…) có được đọc danh sách tra cứu Loại phiên họp và Phòng họp (phục vụ bộ lọc / ô chọn ở các màn mình được phép, ví dụ Tìm kiếm nâng cao ở «Phiên họp») qua API hay không? Riêng danh sách Khách mời (họ tên, số điện thoại, email): vai trò nào được trả, bộ trường nào? Hiện chưa có tài liệu nên các case chỉ ghi nhận mã HTTP và chỉ chấm Failed khi thân chứa dữ liệu nhạy cảm (Khách mời, email, SĐT, CCCD). | — (chưa gắn case) | Dev / BA |
| Q-HKG-265 | Nhãn «Ủy quyền cá nhân» (ma trận «Thao tác cho từng thành phần tham gia») và nút «Ủy quyền thay mặt» (giao diện) có cùng một chức năng không? | — (chưa gắn case) | BA |
| Q-HKG-266 | Huy hiệu chuông đang lớn (KS 2026-10-09: chu_tri 63, thanh_vien 63, ho_tro 50, thu_ky 53; admin_A hiện «99+»). Cho phép dọn thông báo của các tài khoản QA (đánh dấu tất cả đã đọc / xóa) trước mỗi batch để đo «tăng đúng 1 / 2» từ N0 gần 0, hay chấm theo hiệu N1 − N0 trên số hiện có? Tài khoản N0 nhỏ (nguoi_duyet_tl 6, nguoi_uy_quyen 5) có dùng làm người nhận đối chứng được không (cần thêm vào thành phần phiên)? PA1: dọn trước batch. PA2: chỉ đo hiệu N1 − N0, không dọn. Nếu thông báo có trần hiển thị «99+», case đo số chỉ chạy khi N0 ≤ 96. | — (chưa gắn case) | QA / Dev |
| Q-HKG-267 | Khảo sát UI 2026-10-09: bấm icon «Trò chuyện» (message) trên thanh công cụ phòng họp chỉ hiện toast «Tính năng đang phát triển», không mở panel (lượt 1); lượt 2 thanh công cụ của chu_tri, thu_ky không còn icon này. Nhắn tin (UC Chat, TGPH dòng 116–140) còn nằm trong phạm vi nghiệm thu đợt này không, hay bị ẩn / bật theo cờ tính năng (cờ ở đâu, mặc định bật hay tắt)? Khi nào có bản có panel Nhắn tin để chạy lại các lá Nhắn tin đang Blocked? PA1: ngoài phạm vi đợt này, giữ Blocked tới khi có bản phát triển xong. PA2: trong phạm vi, icon ẩn / hiện theo cờ; BA nêu cờ và điều kiện hiện. | NTH_63 · 1 TC | BA / Dev |
| Q-HKG-268 | Khảo sát UI 2026-10-09: panel Hỗ trợ (tiêu đề «Hỗ trợ», 4 tab «Tất cả / Chưa xử lý / Đang xử lý / Đã hoàn thành», rỗng «Chưa có yêu cầu hỗ trợ») của chu_tri không có nút tạo yêu cầu. Ai tạo yêu cầu hỗ trợ và từ đâu: (a) thanh_vien / khách mời bấm nút ở màn hình khác (vd icon trong phòng, trang chủ, menu)? (b) chỉ tạo qua API / hệ thống khác? (c) chu_tri không được tạo, chỉ xử lý? (d) bốn tab có phải chính là tập trạng thái yêu cầu (Chưa xử lý → Đang xử lý → Đã hoàn thành) không? PA1: mọi người tham gia phiên tạo từ nút trong phòng, chu_tri / ho_tro chỉ xử lý; bốn tab = bốn trạng thái. PA2: yêu cầu do hệ thống khác sinh, không có nút tạo trên web. | NTH_06, NTH_44, NTH_45, NTH_46, NTH_47, NTH_48, NTH_49, NTH_50, NTH_51, NTH_52, NTH_53, NTH_55, NTH_58, NTH_59, NTH_62 · 15 TC | BA / PO |
| Q-HKG-269 | Khảo sát UI 2026-10-09: ho_tro mở phiên «Công bố» chỉ thấy màn chờ (Thông tin, Nội dung, Tài liệu phiên họp, … «Tham gia phiên họp»), vào phòng thì thanh công cụ đáy chỉ có «logout» — không có panel Hỗ trợ; chu_tri, thu_ky vào được. ho_tro vào phòng và dùng panel Hỗ trợ bằng cách nào: (a) chỉ khi phiên «Đang diễn ra» (cần sửa L-02 trước)? (b) vào từ màn / menu khác? (c) có phải ho_tro cần được thêm vào phiên với vai trò «Người hỗ trợ» (đã dùng khi dựng) hay vai trò khác? PA1: ho_tro chỉ thấy panel khi phiên Đang diễn ra. PA2: ho_tro có màn xử lý yêu cầu riêng ngoài phòng họp. | NTH_06, NTH_45, NTH_49, NTH_50, NTH_51, NTH_58, NTH_59, NTH_61 · 8 TC | BA / Dev |
| Q-HKG-270 | Vai trò «Hỗ trợ» (ho_tro) có được vào phòng họp khi phiên đang ở trạng thái «Công bố» không? Khảo sát 2026-10-09 (hai lượt): ho_tro chỉ thấy màn chờ (Thông tin, Nội dung, Tài liệu phiên họp, Phiếu lấy ý kiến, Thành phần tham dự, Tài liệu cá nhân, «Ủy quyền thay mặt», «Báo vắng», «Tham gia phiên họp»), thanh công cụ đáy chỉ có «logout»; chu_tri, thu_ky vào được cùng phiên. (a) Đúng thiết kế — Hỗ trợ không dự họp như người tham gia, quyền của Hỗ trợ trong phòng không áp dụng (các case ho_tro trong phòng bỏ khỏi phạm vi); (b) lỗi / chờ phiên chuyển «Đang diễn ra» (L-02: «Bắt đầu» không đổi trạng thái) hoặc cần gán thêm quyền; nếu (b), nêu điều kiện để ho_tro vào được phòng để chạy các case. | — (chưa gắn case) | BA / Dev |

## 9. Câu hỏi cũ tái dùng (R-29 — đã nối ID wave 7 vào «Điền vào»)

| Mã | Chủ đề | Lá wave 7 |
|---|---|---|
| Q-HKG-01 | Tài khoản test cho 10 vai trò | DN_51, DN_53, DN_54, PQ_22 · 4 TC |
| Q-HKG-20 | Deep link thông báo [Mời] | TCH_19, TCH_23, TCH_34 · 3 TC |
| Q-HKG-39 | nhóm Q-HKG-22 … Q-HKG-40 · Blueprint Full (`HKG_REG`) — 2026-08-28 | DN_55, DN_63 · 2 TC |
| Q-HKG-40 | nhóm Q-HKG-22 … Q-HKG-40 · Blueprint Full (`HKG_REG`) — 2026-08-28 | DN_53 · 1 TC |
| Q-HKG-45 | Màn quản trị không còn trên menu iMeeting | PQ_58, PQ_59 · 2 TC |
| Q-HKG-49 | Người duyệt tài liệu có thấy phiên trên trang chủ/lịch không? | LH_13 · 1 TC |
| Q-HKG-54 | Vai trò «chỉ xem» loại phiên/phòng | PQ_44 · 1 TC |
| Q-HKG-55 | F5 sau khi tìm / khi đang mở form | LH_25 · 1 TC |
| Q-HKG-67 | Quyền 3 màn theo vai trò | PQ_01, PQ_02, PQ_03, PQ_04, PQ_05, PQ_06, PQ_10, PQ_44 · 8 TC |
| Q-HKG-70 | Responsive, trình duyệt, accessibility | TCH_31, LH_05 · 2 TC |
| Q-HKG-72 | Phân trang và sắp xếp mặc định | TCH_07, NTH_20 · 2 TC |
| Q-HKG-76 | Tìm / so trùng HOA-thường và dấu | NTH_22 · 1 TC |
| Q-HKG-80 | Một người ở hai vai mặc định | PQ_60 · 1 TC |
| Q-HKG-85 | Tên có emoji (4 byte) hoặc xuống dòng/tab | NTH_15, NTH_47 · 2 TC |
| Q-HKG-93 | Ai được tạo phiên họp | PQ_46 · 1 TC |
| Q-HKG-94 | Phạm vi danh sách phiên theo vai trò | TCH_05, PQ_24, PQ_25, PQ_46 · 4 TC |
| Q-HKG-97 | Sửa phiên Công bố: thay đổi nào phải duyệt lại | PQ_26, PQ_29 · 2 TC |
| Q-HKG-101 | Trùng phòng cùng giờ và timeline phòng | LH_32 · 1 TC |
| Q-HKG-104 | Giới hạn độ dài Tiêu đề phiên | LH_35 · 1 TC |
| Q-HKG-107 | Chữ thông báo màn chờ và phòng họp | NTH_09, NTH_46 · 2 TC |
| Q-HKG-110 | Đại diện đơn vị và Lịch họp đơn vị | LH_57 · 1 TC |
| Q-HKG-111 | Nhãn trạng thái người tham dự ở màn chờ | LH_39, LH_40, LH_43 · 3 TC |
| Q-HKG-112 | Quy tắc ủy quyền: hủy, chặn, nhiều người nhận | PQ_63, PQ_64 · 2 TC |
| Q-HKG-115 | Thao tác màn chờ theo trạng thái phiên | PQ_30 · 1 TC |
| Q-HKG-118 | Bộ đếm thành phần khi đơn vị được mời chứa chính cá nhân được mời | PQ_60 · 1 TC |
| Q-HKG-121 | Người được ủy quyền ủy quyền tiếp cho người thứ 3 | PQ_23 · 1 TC |
| Q-HKG-122 | Trạng thái đơn vị theo người đại diện | LH_56 · 1 TC |
| Q-HKG-123 | Đơn vị cũng được mời nhận ủy quyền của cá nhân | LH_11 · 1 TC |
| Q-HKG-125 | Phiên qua ngày / giờ kết thúc 00:00 | LH_30, LH_31 · 2 TC |
| Q-HKG-167 | Bộ quyền phiếu và tài khoản chia quyền lẻ | PQ_06, PQ_07, PQ_08, PQ_09 · 4 TC |

## 10. Thứ tự sinh & charter

Sinh theo thứ tự sheet 2 → 6; mỗi sheet một charter ET (`charters_wave7_20261009.md`). Jordan review chạy sau khi đủ 5 sheet
(`JORDAN-REVIEW_wave7_20261009.md`); theo D-30 mục 8, phát hiện có nội dung thay thế cụ thể được áp ngay, phát hiện đòi nghiệp vụ → `pending/`.
