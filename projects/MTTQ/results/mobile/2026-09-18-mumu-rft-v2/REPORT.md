# App MuMu APK cập nhật chiều — 2026-09-18 v2

## Dấu vân tay môi trường (E-02)

| | |
|---|---|
| **App** | `caobang.langnghedannoi` · versionName **1.0.2** · versionCode **4** |
| **Cài/cập nhật** | **2026-09-18 14:07:21** (cài mới chiều) |
| **Máy** | MuMu `127.0.0.1:16384` · landscape ~1600×900 |
| **Backend** | `ubmattran-caobang.ddns.net` |
| **TK đo** | alias `dan_A` (`QA-AUTOTEST-dan-A`) |
| **So bản sáng** | cùng versionCode **4** · lastUpdate sáng 10:46 → chiều **14:07** |
| **Rule** | Excel STT phía app (D-RFT-84) + **D-RFT-93** |
| **Scope** | Trang công khai dân — **không** đo quản trị (D-RFT-84) |

> Lượt probe UTF-8 hỏng đầu chiều → `INVALIDATED.md` (E-04). Số dưới đây từ lượt hợp lệ + remeasure.

## Kết luận ngắn

**Cải thiện rõ so với sáng:** **SĐT trên form gửi đã chỉ đọc** (D-RFT-93 **PASS** trên app — hiện text, không EditText). Autofill đủ họ tên · SĐT · email · địa chỉ · đối tượng «Nông dân». Form gửi mở được sau login username.

**Còn lệch:** Login bằng **SĐT vẫn FAIL**; copy login «nhân sự / nội bộ» còn; OTP SMS chưa đo.

---

## Bảng đạt / chưa đạt theo STT (phía app)

| STT | Yêu cầu (rút) | Sáng 10:46 | **Chiều 14:07** | Ghi chú |
|---|---|---|---|---|
| **1** | Shell: tin · dashboard · gửi · hồ sơ · DS KN | ĐẠT | **ĐẠT** | Home 4 tab + Tra cứu; DS qua «Kiến nghị của tôi» |
| **2** | ĐN/ĐK + OTP khi ĐK | MỘT PHẦN | **MỘT PHẦN** | Username **PASS**; SĐT **FAIL** (`Invalid username or password!`); copy nội bộ còn; OTP **chưa đo** |
| **3** | Sửa TT cá nhân; đổi SĐT→OTP | MỘT PHẦN | **ĐẠT** (phần có) | Hồ sơ cá nhân: tên · SĐT · email · địa chỉ · đối tượng · Lưu (`ls_profile_detail`). Đổi SĐT→OTP **chưa đo** |
| **4** | Chỉ gửi khi ĐK/ĐN; autofill | MỘT PHẦN | **ĐẠT** | Autofill đủ; **SĐT chỉ đọc PASS** (D-RFT-93). Guest cần ĐN. |
| **5** | Field đối tượng trên form gửi | ĐẠT | **ĐẠT** | `* Bạn thuộc đối tượng` · «Nông dân» (`ff_scroll`) |
| **8** | Đối tượng trên hồ sơ CN | ĐẠT | **ĐẠT** | Có trên Hồ sơ cá nhân |
| **9** | Cảnh báo 5 ý | ĐẠT | **ĐẠT** | Khối Lưu ý trên form |
| **16** | Ảnh + video đính kèm | MỘT PHẦN | **ĐẠT** | Chọn thật **jpg + mp4** → UI `(2/5)`; file `…-anh.jpg` · `…-clip.mp4` (`evidence-upload/fn_files.png`). |

STT **6·7·10–15** = **N/A app** (web/nội bộ — D-RFT-84).

### Tóm tắt đếm (STT đo được trên app)

| | STT |
|---|---|
| **ĐẠT** | **1 · 3 · 4 · 5 · 8 · 9 · 16** |
| **MỘT PHẦN** | **2** |
| **FAIL cứng** | *(không còn D-RFT-93 trên app)* |

---

## Chi tiết D-RFT-93 (app)

| Kiểm | Sáng | **Chiều** | Bằng chứng |
|---|---|---|---|
| Autofill họ tên | PASS | **PASS** | `QA Autofill DanA` |
| Autofill SĐT | PASS | **PASS** | `0900777666` |
| Autofill email | PASS | **PASS** | `…@example.com` |
| Autofill địa chỉ | PASS | **PASS** | seed Hop Giang (`ff_scroll`) |
| **SĐT chỉ đọc** | **FAIL** (sửa được) | **PASS** | Không còn EditText SĐT — hiện text (`m18_10` / phone-readonly) |

---

## Evidence chính

| File | Màn |
|---|---|
| `evidence/m18_01_home.png` | Home guest |
| `evidence/m18_02_login.png` | ĐN (nhãn nội bộ) |
| `evidence/m18_04_after_login.png` | Login SĐT → lỗi |
| `evidence/m18_04b_after_login_user.png` | Login username OK |
| `evidence/m18_10_form.png` | Form + autofill + cảnh báo |
| `evidence/ff_scroll.png` | Form sau scroll: địa chỉ + đối tượng |
| `evidence/ls_profile_detail.png` | Hồ sơ cá nhân đủ field |
| `evidence/m18_14_step3.png` | Chọn tệp minh chứng |
| `probe.json` · `remeasure-ls.json` · `form-scroll.json` | Log |

## Việc còn mở

1. App login bằng **SĐT** không nhận `dan_A` (username được) — có đúng chỉ username/email?
2. Copy «ứng dụng nội bộ / nhân sự» trên màn ĐN dân — Q-MTTQ-82.
3. OTP SMS khi ĐK / đổi SĐT — BLOCKED môi trường.
4. ~~STT 16: chọn file ảnh/video thật trên MuMu~~ → **PASS** chiều 18/09 (`UPLOAD-STT16.md`). Nút «Gửi kiến nghị» ở bước xác nhận chưa chuyển màn sau tap (cần theo dõi riêng).
