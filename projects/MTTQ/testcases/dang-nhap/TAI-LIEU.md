# Tài liệu test case — testcases/dang-nhap

> Gộp tự động ngày 22/12/2026 từ 2 file .md cũ (sắp theo thời gian). Tiêu đề mỗi mục là đường dẫn file gốc.


---

## testcases/dang-nhap/blueprint_dang-nhap-checklist_20261001.md

## Blueprint v2 — Đăng nhập quản trị MTTQ (áp checklist control)

Ngày: 2026-10-01 · prefix `DN` · mode manual · **ĐÃ DUYỆT** (Phuong, 2026-10-01, nguyên trạng, làm lại cả bộ). Sau review Jordan, QA chọn «tất cả»: bộ cuối là **100 TC** (xem mục «Thay đổi sau review» ở cuối file). Cây bên dưới là bản đã duyệt ban đầu (88 TC).

Nguồn: `references/checklist_case_theo_loai_control.md` (giữ nguyên toàn bộ mục của control có trên màn) + bộ 24 TC đã duyệt `DN_01–DN_24` (giữ nguyên, không sinh lại theo `K-06`).

**Control trên màn (QA xác nhận): chỉ 3 yếu tố** — ô Tên đăng nhập, ô Mật khẩu, nút Đăng nhập. Không có link, checkbox hay nút hiện/ẩn mật khẩu. Ô Tên đăng nhập nhận một trong ba dạng: username, email, số điện thoại.

Không có tài liệu đặc tả đăng nhập. Chưa soi được giao diện thật (máy chạy không vào được site, quá 20 giây). Quy chuẩn trường thông tin chung: **không dùng** (chưa được yêu cầu). Ngưỡng thiếu thì `⚠0`.

Kỳ vọng chung cho các dạng định danh sai định dạng (email, SĐT): không đăng nhập được và có thông báo lỗi. Chữ thông báo chờ Q4 và Q14, nên chỉ ghi nhận, không chấm đúng/sai nội dung.

### Cây

```
FEATURE: Đăng nhập quản trị MTTQ     prefix DN     24 TC cũ giữ nguyên + 64 TC mới (DN_25–DN_88) + 1 charter
│
├─ Control: Tên đăng nhập (username | email | SĐT) · Mật khẩu · Nút Đăng nhập
│
├─ §1  Giao diện chung ........................................... 4 mới + 2 cũ (DN_22, DN_23)
│   ├─ Shift+Tab đi ngược đúng thứ tự .......................... DN_25  P2
│   ├─ Phóng to/thu nhỏ trình duyệt, zoom 200% ................. DN_26  P2
│   ├─ Bố cục, font, chính tả nhãn, ô cùng kích thước ......... DN_27  P2
│   ├─ Tiêu đề tab, tiêu đề màn, favicon ....................... DN_28  P3
│   └─ ⚠0 Responsive · ⚠0 Trình duyệt hỗ trợ · ⚠0 Accessibility ... Q7
│
├─ §2.1 Tên đăng nhập — bộ chung ............................... 10 mới + 8 cũ (DN_02–04, 11–16)
│   ├─ Ký tự đặc biệt (`# $ % ^ * ~ / \ , | ; : ( ) { } [ ] = ? ! _ -`, `--`, `/*`, `{{ }}`, `${ }`, `%00`) . DN_29  P1
│   ├─ Gõ bằng bộ gõ Telex / VNI ............................... DN_30  P2
│   ├─ Khoảng trắng đặc biệt (NBSP, zero-width, full-width) .... DN_31  P2
│   ├─ Chuỗi dễ hiểu nhầm (`null`, `undefined`, `NaN`, `0`) .... DN_32  P2
│   ├─ Tên có dấu nháy / gạch nối (`O'Brien`, `Anh-Tuấn`) ...... DN_33  P1
│   ├─ Dán Ctrl+V, kéo-thả, Undo, tự điền của trình duyệt ...... DN_34  P2
│   ├─ Bỏ kiểm tra giao diện (DevTools / gọi thẳng API) ........ DN_35  P1
│   ├─ Chữ có dấu dạng NFC so với NFD .......................... DN_36  P2
│   ├─ Xuống dòng, tab trong ô một dòng ........................ DN_37  P3
│   ├─ Thông báo lỗi: highlight, focus, tiếng Việt, không tiếng Anh DN_38  P1
│   └─ ⚠0 Min / max length (6 biên) · ⚠0 dán vượt max ......... Q2
│
├─ §2.3 Tên đăng nhập bằng EMAIL ............................... 14 mới
│   ├─ Email hợp lệ + mật khẩu đúng → vào được ................. DN_39  P0   (cần Q11)
│   ├─ Thiếu `@` (`trang.gmail.com`) ........................... DN_40  P1
│   ├─ Nhiều dấu `@` (`a@@b.com`) .............................. DN_41  P2
│   ├─ Thiếu phần tên (`@gmail.com`) ........................... DN_42  P2
│   ├─ Tên miền không có `.` (`trang@gmail`) ................... DN_43  P1
│   ├─ Thiếu đuôi (`trang@gmail.`) ............................. DN_44  P2
│   ├─ Khoảng trắng ở giữa (`tr ang@gmail.com`) ................ DN_45  P2
│   ├─ Ký tự đặc biệt phần tên (`$trang@gmail.com`) ............ DN_46  P2
│   ├─ Dấu `.` ở đầu phần tên (`.a@x.com`) ..................... DN_47  P3   (kỳ vọng ⚠ Q12)
│   ├─ Hai dấu `.` liên tiếp (`a..b@x.com`) .................... DN_48  P3   (kỳ vọng ⚠ Q12)
│   ├─ Có dấu tiếng Việt trong email ........................... DN_49  P2
│   ├─ Viết hoa / thường (`Trang@Gmail.com`) ................... DN_50  P1   (kỳ vọng ⚠ Q12)
│   ├─ Email đúng định dạng nhưng chưa có tài khoản ............ DN_51  P1
│   ├─ Khoảng trắng đầu / cuối email ........................... DN_52  P2
│   └─ ⚠0 Phần tên quá 64 ký tự, tổng quá 254 ký tự, `+tag`, min/max ... Q2, Q12
│
├─ §2.4 Tên đăng nhập bằng SỐ ĐIỆN THOẠI ....................... 12 mới
│   ├─ `0…` hợp lệ + mật khẩu đúng → vào được ................. DN_53  P0   (cần Q11)
│   ├─ `+84…` hợp lệ ........................................... DN_54  P1   (kỳ vọng ⚠ Q13)
│   ├─ Số đúng định dạng nhưng chưa có tài khoản ............... DN_55  P1
│   ├─ Số âm (`-0123456789`) ................................... DN_56  P2
│   ├─ Lẫn chữ (`09123abc78`) .................................. DN_57  P2
│   ├─ Số thập phân (`2,5`) .................................... DN_58  P3
│   ├─ Khoảng trắng ở giữa ..................................... DN_59  P2
│   ├─ Dấu `+` ở giữa (`09+12345678`) .......................... DN_60  P2
│   ├─ Dấu `+` ở cuối (`0912345678+`) .......................... DN_61  P2
│   ├─ Hai dấu `+` (`++84…`) ................................... DN_62  P2
│   ├─ Ký tự đặc biệt khác (`#`) ............................... DN_63  P2
│   ├─ Khoảng trắng đầu / cuối số ............................. DN_64  P2
│   └─ ⚠0 Min / max, đầu số hợp lệ, số `0` đầu khi xuất file ... Q2, Q13
│
├─ [DT] Ba dạng định danh ....................................... 2 mới + 3 cũ (DN_08–10)
│   ├─ Cùng tài khoản vào bằng username, email, SĐT: cùng vào đúng tài khoản, cùng menu . DN_65  P0   (cần Q11)
│   ├─ Sai mật khẩu với từng dạng: cùng một thông báo, không lộ dạng nào tồn tại ......... DN_66  P1
│   └─ ⚠0 Định danh trùng giữa hai tài khoản (username của A = email hay SĐT của B) .. Q15
│
├─ §2.11 Mật khẩu (textbox) .................................... 4 mới + 6 cũ (DN_05–07, 13, 16, 21)
│   ├─ Copy từ ô không lấy được giá trị dạng rõ ................ DN_67  P1
│   ├─ Ký tự đặc biệt, Unicode, dấu nháy trong mật khẩu ........ DN_68  P1
│   ├─ Mật khẩu không xuất hiện ở phản hồi, mã nguồn, log ...... DN_69  P0
│   ├─ Gửi bằng POST, mật khẩu không nằm trên URL .............. DN_70  P0
│   └─ ⚠0 Dán vào ô · ⚠0 Cắt khoảng trắng đầu/cuối · ⚠0 Autocomplete · ⚠0 Min/max ... Q8, Q2
│   (bỏ, xin duyệt: nút hiện/ẩn, quy tắc độ mạnh, nhập lại mật khẩu, mật khẩu mới ≠ cũ)
│
├─ §13.1 Nút Đăng nhập ......................................... 4 mới + 2 cũ (DN_20, DN_22)
│   ├─ Nhãn, enable, hover, focus, tooltip ..................... DN_71  P2
│   ├─ Mất mạng / server lỗi: báo lỗi, không treo, giữ dữ liệu . DN_72  P1
│   ├─ Hai yêu cầu đồng thời (kiểm bằng API) ................... DN_73  P1
│   └─ Trạng thái đang xử lý (spinner, nút khóa) ............... DN_74  P2
│
├─ [ST] Phiên đăng nhập ......................................... 2 mới + 3 cũ (DN_17–19)
│   ├─ Đã đăng nhập mà mở lại trang Đăng nhập .................. DN_75  P1
│   ├─ Đăng xuất ở tab khác rồi thao tác ở tab này ............. DN_76  P1
│   ├─ ⚠0 Hết phiên ............................................ Q9
│   └─ ⚠0 Hai nơi cùng tài khoản ............................... Q10
│
├─ §19 An toàn thông tin ........................................ 12 mới + 2 cũ (DN_13, DN_14)
│   ├─ XSS: mã hóa percent-encoding và hai lần ................. DN_77  P1
│   ├─ XSS: thoát khỏi thuộc tính khi tên được in lại sau lỗi .. DN_78  P1
│   ├─ XSS: thuộc tính sự kiện, `javascript:`, `<iframe>` ....... DN_79  P1
│   ├─ SQLi mù: `' AND 1=1--` so với `' AND 1=2--` ............. DN_80  P1
│   ├─ SQLi theo thời gian (có giới hạn) ....................... DN_81  P1
│   ├─ Nhập riêng `'` hoặc `"` không lộ lỗi SQL ................ DN_82  P1
│   ├─ CSRF: form đăng nhập có token hợp lệ .................... DN_83  P1
│   ├─ Chuyển hướng ngoài miền qua tham số returnUrl ........... DN_84  P1
│   ├─ Cờ cookie HttpOnly / Secure / SameSite .................. DN_85  P1
│   ├─ Token phiên mới sau đăng nhập ........................... DN_86  P1
│   ├─ Sau đăng xuất, cookie cũ không dùng lại được ............ DN_87  P0
│   ├─ Header bảo mật, clickjacking, lộ phiên bản / stack trace . DN_88  P2
│   └─ ⚠0 Khóa tài khoản sau nhiều lần sai ..................... Q1
│   (SQLi kiểu Select: chỉ làm ở màn có đủ bước và kết quả, màn đăng nhập không đủ, nên không đưa vào)
│
├─ [AUTHZ] Vai trò sau đăng nhập ................................ 1 cũ (DN_24)
│   └─ ⚠0 Tài khoản bị khóa / vô hiệu (2 TC BLOCKED) ........... Q3
│
└─ [ET] Charter ET-01 (giữ nguyên) · 30 phút

(bỏ, xin duyệt) các case lưu bản ghi của §2.1: «Lưu thành công», «mở lại / F5 thấy giá trị đã lưu»,
«unique», «mã sinh tự động», «màn Sửa»; §6 checkbox, §12 link, §14 popup, §15 lưới, §16 workflow,
§17 màn xem, §18 CRUD, §10 upload, §11 rich text, §5 date: màn đăng nhập không có.
```

Tổng: 24 TC cũ giữ nguyên + 64 TC mới (DN_25–DN_88) = 88 TC, 1 charter. Các nhánh `⚠0` chưa tính vào 88 và sẽ sinh khi câu hỏi có trả lời.

Mỗi TC chỉ chứa một giá trị không hợp lệ (nhánh email, SĐT mỗi dòng một TC).

### Chỗ hở — cần quyết trước khi gen

| Mã | Câu hỏi | Ảnh hưởng | Hỏi ai |
|---|---|---|---|
| Q1 | Khóa tài khoản sau mấy lần sai? | 3 TC biên khóa, không sinh | BA / Dev |
| Q2 | Độ dài tối thiểu và tối đa của username, email, SĐT, mật khẩu? | 6 TC biên mỗi loại + 2 TC dán vượt max + 2 TC độ dài email, không sinh | BA / Dev |
| Q3 | Có tài khoản khóa / vô hiệu để test không? | 2 TC BLOCKED | BA / QA lead |
| Q4 | Chữ báo khi để trống tên hoặc mật khẩu? | DN_03, 04, 06, 07 chỉ ghi nhận | BA / Dev |
| Q5 | Menu đúng của cán bộ xã? | DN_24 chỉ ghi nhận | BA |
| ~~Q6~~ | ~~Trang đăng nhập có Quên mật khẩu, Ghi nhớ, Hiện / ẩn mật khẩu không?~~ **Đã chốt (QA):** chỉ 3 yếu tố | — | — |
| Q7 | Có yêu cầu responsive, danh sách trình duyệt, accessibility? | 3 TC `⚠0` | BA |
| Q8 | Mật khẩu: cho dán không? Có cắt khoảng trắng đầu / cuối không? Autocomplete? | 3 TC `⚠0` | BA / Dev |
| Q9 | Thời gian hết phiên? | 1 TC `⚠0` | BA / Dev |
| Q10 | Cùng tài khoản đăng nhập hai nơi: cho phép hay đá phiên cũ? | 1 TC `⚠0` | BA |
| Q11 | Có tài khoản test có đủ username, email, SĐT không (ghi alias, không ghi giá trị thật vào repo)? | DN_39, 53, 54, 65 → BLOCKED nếu thiếu | QA lead |
| Q12 | Email: phân biệt hoa / thường không? Chấp nhận `+tag`, dấu `.` đầu và liên tiếp không? | DN_47, 48, 50 chỉ ghi nhận; 1 TC `+tag` `⚠0` | BA / Dev |
| Q13 | SĐT: đầu số nào hợp lệ? Chấp nhận cả `0…` và `+84…` không? | DN_54 chỉ ghi nhận; 1 TC đầu số `⚠0` | BA / Dev |
| Q14 | Định danh sai định dạng (email, SĐT) thì báo thông báo gì: cùng thông báo sai tài khoản / mật khẩu, hay báo sai định dạng? | DN_40–52, 56–64 chỉ ghi nhận nội dung | BA / Dev |
| Q15 | Hai tài khoản trùng định danh (username của A là email hay SĐT của B) thì vào tài khoản nào? | 1 TC `⚠0` | BA / Dev |
| Q16 | Form đăng nhập có chống CSRF (token) không? Chính sách header bảo mật (`X-Frame-Options` / CSP `frame-ancestors`, `Server`, `X-Powered-By`)? Giá trị SameSite chuẩn (Lax hay Strict)? | DN_83, 85, 88 chỉ ghi nhận | BA / Dev |
| Q17 | Tiêu đề tab và tiêu đề màn đăng nhập đúng là gì? | DN_28 chỉ ghi nhận | BA |
| Q18 | Hệ quản trị cơ sở dữ liệu là gì (SQL Server, PostgreSQL, MySQL)? | DN_81: chọn payload gây trễ | Dev |
| Q19 | Có truy cập được log máy chủ và cơ sở dữ liệu để kiểm mật khẩu không bị ghi log, lưu băm không? | DN_69 phần log / băm chưa chấm | Dev |

Q1–Q5 lấy từ `questions_dang-nhap_20261001.md` (giữ mã). Q6 đã đóng, mã không dùng lại. Q7–Q15 mới.

README MTTQ dòng 205 ghi có link `Đăng ký` ngay trang đăng nhập admin, mâu thuẫn với «chỉ 3 yếu tố». Chưa sửa README: cần QA cho biết trang đăng nhập này có phải trang `/admin/Account/Login` không, rồi mới sửa (`K-03`).

### Ghi chú chạy

- Nhóm ATTT (§19) chỉ **sinh** case. Chạy lane `security` khi QA gọi tên trong lượt yêu cầu, không chạy trên prod, payload không phá hủy.
- Case tạo dữ liệu: không có (đăng nhập không tạo bản ghi). Không cần dọn `QA-AUTOTEST`.
- Username, email, SĐT, mật khẩu dùng alias lấy từ `account.md`, không ghi giá trị thật vào sheet hay repo.

### Thay đổi sau review (Jordan 6/10, QA chọn «tất cả», 2026-10-01)

Bộ cuối: **100 TC** = 24 TC cũ làm lại + 76 TC mới (`DN_25–DN_100`), 1 charter. Đã áp 57 mục:

- **Tài khoản test riêng** `<TK_test_sai_mk>` thay `admin` cho mọi case sai mật khẩu (DN_05, 66, 68, 69, 70, 93), kèm tiên quyết «chỉ chạy khi Q1 đã có đáp án» và dòng dừng batch nếu hiện thông báo khóa.
- **DN_08, DN_10** dùng lại kết quả DN_05, DN_02 thay vì gửi thêm yêu cầu sai. **DN_65** dùng lại kết quả DN_01, 39, 53.
- **DN_74** (Slow 3G) bỏ vì trùng DN_20 và vi phạm R-03: hành vi quan sát spinner/khóa nút gộp vào DN_20. ID `DN_74` dùng lại cho case Enter ở ô tên đăng nhập (chưa chạy lần nào nên không ảnh hưởng truy vết).
- **DN_72** (mất mạng) giữ theo đề xuất Jordan nhưng chỉ ghi nhận (ASSUMPTION), không chấm Failed. QA có thể bỏ nhánh này theo R-03.
- 13 TC phát sinh, thêm theo lựa chọn «tất cả»: `DN_89–DN_100` (GET thay POST, XSS qua URL/fragment, ReturnUrl nội bộ, script lồng nhau, mật khẩu hoa/thường, token không nằm trên URL, trường ẩn, http→https, để trống cả hai ô, true/-1/ký tự điều khiển, trang 404, thông báo tự ẩn). Case Enter nhận ID `DN_74`.
- Bổ sung câu hỏi Q16–Q19 (bảng trên). Nhóm `[AUTHZ]` (DN_24) chuyển xuống cuối.
- Cột Kỹ thuật các case checklist ô tên/mật khẩu đổi sang `CL` cho khớp dòng nhóm; Coverage Category DN_85, 86, 88 đổi `Business rule`.

**Đã cân nhắc và bỏ qua:** không có (QA chọn tất cả).

**Chưa quyết, chờ QA:** README MTTQ dòng 205 (link Đăng ký) mâu thuẫn «chỉ 3 yếu tố»; Q14 nếu trả lời «không kiểm định dạng» thì 18 TC email/SĐT sai định dạng cùng lớp với DN_02, cần quyết gộp theo R-13.


---

## testcases/dang-nhap/blueprint_dang-nhap_20261001.md

## Blueprint — Đăng nhập quản trị MTTQ

Ngày: 2026-10-01 · prefix `DN` · 24 TC + 1 charter · **Đã duyệt** (QA gõ `ok`, nguyên trạng) · Bỏ qua bước agent review theo yêu cầu QA.

Hệ thống: `https://ubmattran-caobang.ddns.net/admin/Account/Login` (UAT Cao Bằng). Không có tài liệu đặc tả đăng nhập; chữ báo lỗi đo từ localization.

```
UC-01 Đăng nhập .............................................. 24 TC
├─ [EP]    Tên đăng nhập ........................ DN_01–04
├─ [EP]    Mật khẩu ............................. DN_05–07
├─ [DT]    Tên × Mật khẩu ....................... DN_08–10
├─ [EG]    Đoán lỗi ............................. DN_11–16
├─ [ST]    Phiên đăng nhập ...................... DN_17–20
├─ [CL]    Giao diện ............................ DN_21–23
├─ [AUTHZ] Vai trò sau đăng nhập ................ DN_24
└─ [ET]    Charter ET-01
```

`[BVA]` là `⚠0`: thiếu ngưỡng khóa tài khoản và độ dài. Xem `questions_dang-nhap_20261001.md` (Q1, Q2).

### Charter ET-01 — Soi màn đăng nhập và đăng xuất

- **Khám phá:** trang đăng nhập, đăng xuất, và các liên kết quanh form
- **Bằng:** trình duyệt thật, cả cửa sổ ẩn danh, thu nhỏ cửa sổ, đổi ngôn ngữ trình duyệt
- **Để phát hiện:** control chưa có trong case (quên mật khẩu, nhớ đăng nhập, hiện mật khẩu), lệch chữ, vỡ bố cục
- **Timebox:** 30 phút
- **Không đụng:** tạo hay xóa tài khoản, thử khóa tài khoản khi chưa có Q1
