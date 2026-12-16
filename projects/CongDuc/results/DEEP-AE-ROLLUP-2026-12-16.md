# Rollup Deep A–E — CongDuc 2026-12-16

## Gen + Jordan
- Blueprint: `testcases/blueprint_deep-main-AE_20261216.md`
- Gen: **+102** case (+ Jordan tách → ~107 ID chạy được)
- Jordan: `testcases/jordan-deep-AE_20261216.md`

## Chạy (deep smoke)

| Đợt | PASS | FAIL | BLOCKED | Thư mục |
|-----|-----:|-----:|--------:|---------|
| P0 smoke | 19 | 7 | 0 | `run-deep-p0-smoke-2026-12-16` |
| P0 continue (recheck 500 + unrun) | 29 | 6 | 0 | `run-deep-p0-continue-2026-12-16` |
| P0 supplement | 11→12 | 0 | 0 | `run-deep-p0-supplement-2026-12-16` |
| P1 | 43 | 0 | 0 | `run-deep-p1-2026-12-16` |
| P2 | 12 | 0 | 0 | `run-deep-p2-2026-12-16` |

**Excel:** cột L «Kết quả thực tế» + sheet Report đã ghi **107 case** deep (P0 54 · P1 42 · P2 11) — pending **0**.

## Lưu ý
- Runner = smoke (mở/filter/validate nhẹ), chưa thay manual đủ bước nghiệp vụ.
- Recheck 500 lần đầu → PASS khi UAT ổn / đúng path (`/cong-duc`, `/bang-vang`, `/Admin/Merit/CongDuc/Kho`).

## Đã xong phạm vi deep A–E theo ưu tiên
Không còn P3 trong batch deep này.
