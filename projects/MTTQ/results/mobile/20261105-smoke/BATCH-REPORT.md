# Smoke Android MuMu — 2026-11-05

**URL backend:** `https://ubmattran-caobang.ddns.net/`  
**App:** `caobang.langnghedannoi` · **v1.0.2** (versionCode **8694**, cập nhật 2026-11-05 10:44)  
**Máy:** MuMu `127.0.0.1:16384` · 720×1280  
**Tài khoản (alias):** `citizen_A` (`qa`) — sau khi Đăng xuất `admin`  
**Phạm vi:** `D-RFT-84` phía dân · map HS-10 mục 01–03 · TEST_CHECKLIST Nhóm 1  
**Bằng chứng:** `evidence/` · script `testcases/_run-smoke-android-mumu.mjs`

---

## Kết quả

| Case | Map checklist | Kết quả | Ghi chú |
|---|---|---|---|
| `A_LOGIN` | HS-10.04 / STT2 | **PASS** | Logout confirm «Đăng xuất» → login `citizen_A` |
| `A_HOME` | STT1 shell | **PASS** | Tra cứu nhanh · Gửi KN · Tin nổi bật · 4 tab |
| `A_NEWS` | STT1 tin | **PASS** | Danh sách tin có bài + ngày |
| `A_GUI` | HS-10.01 · TC §1.2 | **PASS** | Gửi ẩn danh + CAPTCHA `2RR3V` (content-desc cạnh ô) → **`KN-20261105-1D870D4E`** |
| `A_LOOKUP` | HS-10.02 · TC §1.7 | **PASS** | Tra cứu mã vừa gửi → Chi tiết «Đang xử lý» · Người gửi «Ẩn danh» |

**Failed:** 0 · **Blocked:** 0 (sau vòng hoàn thiện CAPTCHA/Gửi)

---

## CAPTCHA trên app

Giống web: mã nằm **cạnh** ô nhập — trên Flutter hiện trong `content-desc` của `View` (vd `2RR3V`), không cần OCR nếu dump hierarchy sau khi scroll tới khối «Mã xác minh *».

| Bước | Việc |
|---|---|
| 1 | Wizard 3 bước: người gửi → nội dung → xác nhận + CAPTCHA |
| 2 | `dump` → tìm node `^[A-Za-z0-9]{4,8}$` gần «Mã xác minh» |
| 3 | Điền `EditText` · bấm **Gửi kiến nghị** (cần scroll nếu nút dưới fold) |

---

## Cleanup (`D-01`)

| | |
|---|---|
| Hồ sơ | `KN-20261105-1D870D4E` |
| Hủy tiếp nhận | Ban tỉnh · verify CANCELLED |
| Queue | `[]` |

---

## Bài học (LESSONS)

1. Session sẵn trên MuMu có thể là **`admin`** — bắt buộc Đăng xuất + dialog xác nhận trước smoke dân.
2. `adb input text` **không** gõ được tiếng Việt — nội dung smoke dùng ASCII + prefix `QA-AUTOTEST-APP-`.
3. Lượt 1 script dừng sớm vì chưa scroll tới CAPTCHA / chưa bấm confirm logout — đã hoàn thiện tay + ghi lại.
4. App vẫn cho **gửi ẩn danh** + CAPTCHA (lệch D-06 web) — `Q-MTTQ-82` còn mở; smoke ghi đúng hành vi app hiện tại, không chấm theo D-06.
