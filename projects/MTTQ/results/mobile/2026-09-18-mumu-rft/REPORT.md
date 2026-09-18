# App MuMu APK mới — probe 2026-09-18

## Dấu vân tay môi trường

| | |
|---|---|
| **App** | `caobang.langnghedannoi` · versionName **1.0.2** · versionCode **4** |
| **Cài/cập nhật** | **2026-09-18 10:46:44** (cài mới hôm nay) |
| **Máy** | MuMu `127.0.0.1:16384` |
| **Backend** | `ubmattran-caobang.ddns.net` |
| **TK đo** | alias `dan_A` (`QA-AUTOTEST-dan-A`) — đã seed địa chỉ + đối tượng «Cử tri» |
| **So bản 17/09** | trước = versionCode **8541** · hôm nay = **4** (cùng `1.0.2`, build khác) |
| **Loại đo** | Guest + sau login · **không** submit kiến nghị mới |
| **Rule** | Excel STT app + **D-RFT-93** (autofill + SĐT chỉ đọc) |

## Kết luận ngắn

**Chưa đạt hết yêu cầu.** Autofill (họ tên · SĐT · email · địa chỉ) trên form gửi **đã có**. **SĐT vẫn sửa được** trên form — lệch D-RFT-93 (cùng lỗi Web). Login bằng **SĐT bị từ chối** (`Invalid username or password!`); login bằng **username** thì vào được. Phụ đề ô Gửi sau login vẫn «Cần tài khoản đã đăng nhập».

---

## Bảng đạt / chưa đạt theo STT

| STT | Yêu cầu (rút) | Kết quả | Ghi chú |
|---|---|---|---|
| **1** | Shell: tin · dashboard · gửi · hồ sơ · DS KN | **ĐẠT** | Home 4 tab + DS có HS (`m18_01`, `m18_08`) |
| **2** | ĐN/ĐK + OTP khi ĐK | **MỘT PHẦN** | Có ĐN + ĐK. Login **username OK**; login **SĐT FAIL**. Copy «nhân sự / nội bộ» còn. OTP SMS **chưa đo** |
| **3** | Sửa TT cá nhân; đổi SĐT → OTP | **MỘT PHẦN** | Profile có Họ/SĐT/Email/Địa chỉ/Đối tượng + Lưu (`m18_06`). Đổi SĐT→OTP **chưa đo** |
| **4** | Chỉ gửi khi ĐK/ĐN; autofill | **MỘT PHẦN** | Autofill **đủ 4 field** PASS. **SĐT không chỉ đọc** → FAIL D-RFT-93. Copy «Cần tài khoản…» còn sau login |
| **5** | Field đối tượng trên form gửi | **ĐẠT** | Có trên form (`m18_10`) |
| **8** | Đối tượng trên hồ sơ CN | **ĐẠT** | Có (`m18_06`) |
| **9** | Cảnh báo 5 ý | **ĐẠT** | Có khối Lưu ý (`m18_10`) |
| **16** | Ảnh + video đính kèm | **MỘT PHẦN** | «Chọn tệp minh chứng (0/5)» (`m18_14`) — chưa chọn file thật |

STT 6·7·10–15 = **N/A app** (web/nội bộ).

### Tóm tắt đếm (chỉ STT đo được trên app)

| | STT |
|---|---|
| **ĐẠT** | 1 · 5 · 8 · 9 |
| **MỘT PHẦN** | 2 · 3 · 4 · 16 |
| **FAIL cứng (D-RFT-93)** | SĐT trên form gửi vẫn sửa được |

---

## Chi tiết D-RFT-93

| Kiểm | Kết quả | Bằng chứng |
|---|---|---|
| Autofill họ tên | **PASS** | `QA Autofill DanA` |
| Autofill SĐT | **PASS** | `0900777666` |
| Autofill email | **PASS** | `…@example.com` |
| Autofill địa chỉ | **PASS** | khớp prefill seed |
| SĐT chỉ đọc | **FAIL** | `enabled=true` · gõ đổi `0900777666` → `0900333444` (`m18_11_phone_edit`) |

Cùng triệu chứng Web UAT (`results/lang-nghe-rft/2026-09-18-drft93/`).

---

## Evidence chính

| File | Màn |
|---|---|
| `evidence/m18_01_home.png` | Home guest |
| `evidence/m18_02_login.png` | ĐN (nhãn nội bộ) |
| `evidence/m18_04_after_login.png` | Login SĐT → lỗi |
| `evidence/m18_04b_after_login_user.png` | Login username OK |
| `evidence/m18_06_profile.png` | Hồ sơ CN |
| `evidence/m18_08_petitions.png` | DS kiến nghị |
| `evidence/m18_10_form.png` | Form + autofill + cảnh báo |
| `evidence/m18_11_phone_edit.png` | Sau thử sửa SĐT |
| `evidence/m18_14_step3.png` | Chọn tệp minh chứng |
| `probe.json` | Log đầy đủ |

## Việc còn mở

1. **SĐT chỉ đọc trên form** (Web + App) — Potential Application Bug · chờ QA xác nhận log.
2. App login bằng SĐT không nhận `dan_A` (username được) — có phải chỉ login username/email?
3. Copy «Cần tài khoản đã đăng nhập» / «nhân sự nội bộ» — Q-MTTQ-82.
4. OTP SMS khi ĐK / đổi SĐT — BLOCKED môi trường (không gửi SMS UAT).
