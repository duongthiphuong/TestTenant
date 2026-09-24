# Regression L-13 · #8097 — scope tất cả — **REGRESSION_HAS_FAIL** (+ recheck gốc REOPEN)

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-09-24 ~10:46–10:55 ICT |
| Scope | vòng 1+2+3 (QA chọn tất cả) |
| Recheck gốc | **REOPEN** — `KN-20260917-C92DEF9B` thiếu toggle PASS 0/3 (`REPORT-GOC.md`) |

## Vòng 1 — case PQ

| ID | Kết quả | Ghi chú |
|---|---|---|
| PQ-01.2 | **FAIL** | L-30: ma trận ADMIN_SUPER thiếu 3/3 quyền Hủy / Công khai / Chuyển QT |
| PQ-06.7 | **PASS** | 4 tài khoản không giữ → chỉ đọc |
| PQ-06.10 | **FAIL** | Luật C: super admin thiếu toggle trên 31 HS fixture (gồm HS gốc Ban `C92DEF9B`) |
| PQ-06.8 | **BLOCKED** | Không HS fixture đang «Đang xử lý» của `QA-AT-mttq-tinh` |

## Vòng 2 — toggle `admin` @ MTTQ / UBND (HS mới)

| MTTQ | **PASS** | `KN-20260923-8F38996A` · có toggle + bật/tắt |
| UBND | **PASS** | `KN-20260922-0ED0B030` · có toggle + bật/tắt |

> Lệch với fixture cũ `KN-20260917-5AA5B919` (UBND xã): `admin` cũng **không** có toggle — PQ-06.10 bắt đúng.

## Vòng 3 — Ban

| HS gốc `C92DEF9B` (Ban) | **FAIL** ×3 | Có chữ «Công khai hồ sơ · Không công khai», **không** `VisibilityPublicToggle` |
| HS mới `01A56FAE` (Ban tỉnh) | **PASS** | Có toggle + bật/tắt |

## Kết luận (H-03 / H-04)

- **Không đóng L-13.** Recheck đúng HS gốc → **REOPEN**.
- Lượt «VERIFIED» trước đó đo nhầm HS `01A56FAE` (không phải case gốc) → **huỷ**.
- Regression: PQ-06.7 PASS; PQ-01.2 / PQ-06.10 FAIL (liên quan L-30 + luật C còn rộng).
- **Giữ L-13** trong `BUG-LIST.md`; comment ADO #8097 kèm bằng chứng mới.

### Khác gì lần phát hiện gốc?

| | Trước (log bug) | Recheck 24/09 |
|---|---|---|
| `C92DEF9B` | thiếu toggle | **vẫn thiếu toggle** (giống) |
| Ban tỉnh HS mới | — | có toggle (lệch / fix dở?) |
| MTTQ/UBND tỉnh gần đây | — | admin bật/tắt được |
