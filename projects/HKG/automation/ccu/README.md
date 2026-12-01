# HKG CCU — 10 VU, script tách kịch bản

Target: `https://imeeting-qc.qchub.vn` (`env: product-qc`, **không** `prod`).

Admin seed: alias `quantri` trong `projects/HKG/account.md` (gitignore).  
Pool VU: `qa-ccu-01`…`qa-ccu-10` → `ccu-secrets.local.json` (gitignore).

## Luật chạy

- Chỉ **1 scenario** tại một thời điểm (`run.cjs --scenario …` hoặc `--all` tuần tự).
- Load thật cần `--run` + `loadAllowed` + cửa sổ `approvedWindow*` trong `config.json`.
- Không có SLA CCU → báo cáo **OBSERVATION** (p50/p95/error-rate), không tự chấm PASS/FAIL ngưỡng.
- Prefix dữ liệu: `QA-AUTOTEST-CCU` — cleanup sau từng scenario.

## Lệnh

```powershell
cd projects/HKG/automation/ccu
node selftest.cjs
node selftest.cjs --live
node seed-ccu-users.js
node run.cjs --scenario 01-login-lich --run --ramp
node run.cjs --all --run --ramp
node seed-ccu-users.js --purge
```

Ramp mặc định: VU **1 → 10 → 25 → 50 → 80**. Một mức: `--vus 80` (không `--ramp`).

## Scenario

| ID | File | Nội dung |
|---|---|---|
| 01 | `scenarios/01-login-lich.js` | Đăng nhập + mở lịch/phiên |
| 02 | `scenarios/02-vao-phong.js` | Vào phòng đang diễn ra |
| 03 | `scenarios/03-bieu-quyet.js` | Biểu quyết đồng thời |
| 04 | `scenarios/04-mo-tai-lieu.js` | Mở/tải cùng tài liệu |
| 05 | `scenarios/05-nhieu-phien.js` | Nhiều phiên, khác phòng |
| 06 | `scenarios/06-phat-bieu.js` | Phát biểu đồng thời |
| 07 | `scenarios/07-ghi-chu.js` | Ghi chú đồng thời |

Kết quả: `projects/HKG/results/ccu-<scenario>-<stamp>/RESULT.md`.  
Tổng hợp đợt 2026-12-01: `projects/HKG/results/TONG-HOP-CCU-2026-12-01.md`.

## Fixture giữ lâu

| Fixture | Mục đích | Chịu trách nhiệm | Cờ dọn |
|---|---|---|---|
| `qa-ccu-01`…`qa-ccu-80` (`QA-AUTOTEST-CCU-*`) | pool CCU xoay ramp | QA HKG | `node seed-ccu-users.js --purge` |

API origin thực tế trên product-qc: `https://imeeting.qchub.vn` (UI `imeeting-qc`).
