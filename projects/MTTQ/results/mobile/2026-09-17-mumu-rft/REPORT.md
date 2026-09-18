# App MuMu bản mới vs Excel «Yêu cầu chỉnh sửa Lắng nghe dân nói» — 2026-09-17

## Dấu vân tay môi trường

| | |
|---|---|
| **App** | `caobang.langnghedannoi` · versionName **1.0.2** · versionCode **8541** |
| **Cài/cập nhật** | **2026-09-17 17:46:32** |
| **Máy** | MuMu `127.0.0.1:16384` · màn 900×1600 |
| **Backend** | `ubmattran-caobang.ddns.net` |
| **TK đo** | alias `QA-AUTOTEST-dan-mumu-43021193` (tạo admin API, không SMS) |
| **Loại đo** | Guest + sau login · **không** submit kiến nghị mới · **không** đổi SĐT/OTP |
| **Nguồn yêu cầu** | `docs/Yêu cầu chỉnh sửa Lắng nghe dân nói.xlsx` · `docs/RFT-EXCEL-2026-09-15.md` |

## Kết luận ngắn

Bản **8541** đã **đủ phần lớn STT phía app** khi đo với TK dân: shell, bắt login, hồ sơ + đối tượng, DS KN, form gửi (autofill, đối tượng, cảnh báo 5 ý, chọn tệp minh chứng). Còn lệch copy login «nội bộ», ĐK mở Chrome, OTP SMS chưa đo, và phụ đề ô Gửi sau login vẫn ghi «Cần tài khoản đã đăng nhập» (form vẫn mở được).

---

## Bảng đạt / chưa đạt theo STT Excel

| STT | Yêu cầu (rút) | Kết quả | Ghi chú / bằng chứng |
|---|---|---|---|
| **1** | Mobile: tin tức, dashboard/shell, gửi KN, hồ sơ CN, DS kiến nghị | **ĐẠT** | Home: Tra cứu nhanh · Tin nổi bật · 4 ô · nav 4 tab (`v3_01`, `v3_05`). Profile (`v3_06`). DS «Bạn chưa gửi kiến nghị nào» (`v3_08`). Form gửi (`v3_10`…`v3_14`) |
| **2** | ĐN/ĐK + xác minh OTP SMS khi ĐK | **MỘT PHẦN** | Có ĐN app + link «Đăng ký tài khoản» → Chrome Register. Form ĐK **không** hiện OTP trước submit (`create-dan` / `v2_07`). OTP SMS = **BLOCKED** (không submit SMS trên UAT). Login vẫn nhãn «nội bộ / nhân sự» |
| **3** | Sửa thông tin cá nhân; đổi SĐT → OTP | **MỘT PHẦN** | Có màn Hồ sơ CN: Họ/Tên/SĐT/Email/Địa chỉ/Đối tượng + «Lưu hồ sơ» (`v3_06`). **Chưa** đo đổi SĐT → OTP (không đổi dữ liệu thật) |
| **4** | Chỉ gửi khi đã ĐK/ĐN; autofill hồ sơ | **ĐẠT** | Guest: «Đăng nhập để gửi» → ĐN (`v2_*`). Sau login: form mở, autofill tên/SĐT/email (`v3_10`). Phụ đề ô Gửi sau login vẫn «Cần tài khoản đã đăng nhập» — lệch copy, không chặn mở form |
| **5** | Field «Bạn thuộc đối tượng» bắt buộc, multi, trên form gửi | **ĐẠT** | Form bước 1: `* Bạn thuộc đối tượng` · chọn được «Nông dân» (`v3_10`, `v3_12`, `v3_13`) |
| **6** | Không hiện đối tượng trên Dashboard | **N/A app** | Web/dashboard — D-RFT-84 |
| **7** | Danh mục đối tượng + seed | **N/A app** | Admin danh mục |
| **8** | Field đối tượng trên thông tin người dùng | **ĐẠT** | Profile: «Đối tượng / Chọn đối tượng» (`v3_06`). ĐK web cũng có field (`v2_07`) |
| **9** | Cảnh báo 5 ý trên form gửi | **ĐẠT** | Khối «Lưu ý khi gửi…» đủ 5 ý (`v3_10`) |
| **10** | Báo cáo 4 nhãn tiến độ | **N/A app** | Báo cáo tự lập (web) |
| **11** | Đang xử lý → thấy đơn vị | **N/A / BLOCKED** | Tra cứu UI có; không nhập mã HS thật |
| **12** | Sau trả lời → gửi cấp thẩm quyền | **N/A app** | Luồng nội bộ |
| **13** | Hồ sơ mẫu mọi luồng | **N/A app** | Đợi quy trình |
| **14** | Quy trình xã ↔ xã | **N/A app** | Web nội bộ |
| **15** | Bước đầu Ban Dân chủ… | **N/A app** | Web nội bộ |
| **16** | Video + ảnh đính kèm | **MỘT PHẦN** | Bước nội dung: «Chọn tệp minh chứng (0/5)» (`v3_14_step3`). **Chưa** chứng minh riêng MIME video vs ảnh (không chọn file thật) |

### Tóm tắt đếm (chỉ STT đo được trên app)

| | STT |
|---|---|
| **ĐẠT** | 1 · 4 · 5 · 8 · 9 |
| **MỘT PHẦN** | 2 · 3 · 16 |
| **N/A hoặc BLOCKED ngoài app** | 6 · 7 · 10–15 · 11 |

---

## So với guest-only (sáng cùng ngày)

| Điểm | Guest | Sau login (TK dân API) |
|---|---|---|
| STT 1 đủ 5 màn | Shell + redirect ĐN | **Đủ** profile + DS + form |
| STT 4 autofill | BLOCKED | **Có** tên/SĐT/email |
| STT 5 · 9 | BLOCKED | **Có** |
| STT 8 profile | BLOCKED | **Có** đối tượng |
| STT 16 | BLOCKED | Có «Chọn tệp minh chứng (0/5)» |

---

## Evidence chính

| File | Màn |
|---|---|
| `evidence/v3_01_home.png` | Home guest |
| `evidence/v3_04_after_login.png` | Home sau login (mất nút ĐN header) |
| `evidence/v3_06_profile.png` | Hồ sơ CN + Đối tượng |
| `evidence/v3_08_my_petitions.png` | DS kiến nghị trống |
| `evidence/v3_10_gui_form.png` | Form bước 1 + cảnh báo 5 ý + autofill + đối tượng |
| `evidence/v3_14_step3.png` | Bước nội dung + chọn tệp minh chứng |
| `probe-v3-loggedin.json` | Log check automation |
| `create-dan.json` | Alias TK tạo + bước Register (không OTP trước submit) |

## Việc còn mở / hỏi BA

1. Login app vẫn «Ứng dụng hỗ trợ xử lý hồ sơ nội bộ» / «Dành cho nhân sự…» trong khi ĐK dân mở Chrome — có đúng scope STT 2 không? (**Q-MTTQ-82**)
2. Sau login, phụ đề ô Gửi vẫn «Cần tài khoản đã đăng nhập» — lỗi copy hay thiếu quyền role dân? (16 role admin **không** có role «công dân»; TK đo tạo không gán role citizen)
3. OTP SMS khi ĐK / đổi SĐT — cần số thật hoặc môi trường mock để đo dứt điểm STT 2·3
4. STT 16: xác nhận «Chọn tệp minh chứng» có nhận **video** hay chỉ ảnh/PDF

## Cleanup

TK `QA-AUTOTEST-dan-mumu-*` — xoá qua admin API sau báo cáo (D-01).
