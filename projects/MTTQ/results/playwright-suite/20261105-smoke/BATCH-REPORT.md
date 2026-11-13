# Smoke MTTQ — map checklist HS-10 / TEST_CHECKLIST_V4 / WAVES

**URL đã bắn vào:** `https://ubmattran-caobang.ddns.net/`  
**Thời điểm:** 2026-11-05 (~10:10–10:20 UTC+7)  
**Tài khoản (alias):** `admin` · `QA-AT-mttq-tinh` · `QA-AUTOTEST-ban-tinh` · `QA-AT-hdnd-tinh` · `QA-AT-ubnd-tinh` · `QA-AT-viewer-tinh` · `citizen_A`  
**Nguồn gạch:** `docs/TEST_CHECKLIST_V4.md` · `docs/HS-10_Checklist_nghiem_thu` · `docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` · `automation/playwright/WAVES.md`  
**Suite:** `projects/MTTQ/automation/playwright` · `MTTQ_ALLOW_CREATE=1`  
**Bằng chứng:** Playwright list reporter + `playwright-report/` · cleanup `cleanup-verify.json`

---

## Cổng

| Cổng | Kết quả |
|---|---|
| Manifest + `account.md` | ĐẠT |
| HTTP target / Login page | 200 |
| Auth setup 6 role | ĐẠT (sau khi đặt lại MK `QA-AT-mttq-tinh` + `QA-AUTOTEST-ban-tinh`) |
| Canary admin Home | ĐẠT (nằm trong A_DN_01 / A_TQ_01) |

---

## Kết quả suite

| | |
|---|---|
| Chạy | 31 (6 setup + 25 chromium) + bổ sung `A_GUI_02` |
| Passed | **31** (sau khi bổ sung gửi dân đọc CAPTCHA SVG) |
| Skipped | **0** |
| Failed | **0** |

---

## Map gạch HS-10 ↔ case smoke

| STT HS-10 | Nhóm tiêu chí | Case / quan sát | Kết luận |
|---|---|---|---|
| 01 | Người dân gửi kiến nghị | `A_GUI_01` · `A_GUI_02` (đọc SVG `#cvCaptchaImg` → `input#cvCaptcha`) → `KN-20261105-8EBFA9AC` | **PASS** (đã hủy tiếp nhận sau batch) |
| 02 | Tra cứu mã | `A_TR_01` | **PASS** |
| 03 | Dashboard công khai | `A_DC_01` | **PASS** (mở + thấy bảng; không đối chiếu DB) |
| 04 | Đăng nhập/phân quyền | `A_DN_*` · `A_PQ_01`…`05` | **PASS** smoke cổng (không đủ 12×API) |
| 05 | Nhập thủ công | `A_HS_02` | **PASS** |
| 06 | Cảnh báo nghi trùng | `A_NT_01` | **PASS** |
| 07 | Hủy hồ sơ nhập sai | `A_HUY_01` | **PASS** |
| 08–12 | Luồng B1→B2→UBND→duyệt | `A_CT_01` một chuyển bước Ban | **PASS mỏng** · chưa đủ full life-cycle |
| 13 | Báo cáo | `A_BC_01` | **PASS** mở list |
| 14 | Quản lý người dùng | `A_ND_01` | **PASS** Users + OU |
| 15–20 | Tệp / PII / audit / backup / perf / bàn giao | ngoài phạm vi daily smoke | **Không chạy** |

**TEST_CHECKLIST_V4:** Nhóm 1 MobileForm chỉ phủ gián tiếp qua cổng Web (`/gui-phan-anh`, `/tra-cuu`) — không đo Chrome mobile thật. Nhóm 2–3: dashboard + login + list hồ sơ + 1 bước Ban phủ bởi W0–W2/W5.

**CHINH-THUC modules smoke:** PUB-01/02/06 · INT-01/02(cổng)/03/05/06/07 · SYS-01 · RPT list · Catalog · WorkflowConfig read-only · tin tức/hướng dẫn.

---

## Cleanup (`D-01` / `D-02`)

Hủy tiếp nhận toàn bộ queue `cleanup-queue.json` (10 hồ sơ, gồm lượt 03/11 và 05/11) bằng `QA-AUTOTEST-ban-tinh`.

| Kết quả | Số |
|---|---|
| `cancelled` / `already_cancelled` | 10 / 10 |
| Còn trong queue | 0 |

Chi tiết: `cleanup-verify.json`.

---

## Ghi chú vận hành

1. Trước batch: `QA-AT-mttq-tinh` và `QA-AUTOTEST-ban-tinh` báo «Tên đăng nhập hoặc mật khẩu không đúng» với MK fixture chung → đặt lại bằng `PUT …/change-password` (admin) rồi auth xanh.
2. `A_GUI_02` đọc mã xác minh từ SVG base64 (cùng cách `run-gui-dang-nhap.mjs` `docMa()`); không dùng `getByLabel` vì khớp nhầm nút «Đổi mã xác minh».
3. Full quy trình B2→UBND→công khai (HS-10 mục 09–12) **chưa** nằm trong daily wave hiện tại.
4. **App Android** (cùng ngày): smoke MuMu `caobang.langnghedannoi` v1.0.2/8694 — báo cáo `results/mobile/20261105-smoke/BATCH-REPORT.md` (login citizen · gửi+CAPTCHA · tra cứu · tin).
