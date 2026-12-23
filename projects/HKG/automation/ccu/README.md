# HKG CCU — script tách kịch bản

Target: `https://imeeting-qc.qchub.vn` (`env: product-qc`, **không** `prod`).

Admin seed: alias `quantri` trong `projects/HKG/account.md` (gitignore).  
Pool VU: `qa-ccu-01`…`qa-ccu-450` → `ccu-secrets.local.json` (gitignore).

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
node run.cjs --scenario 02-vao-phong --run --ramp
node run.cjs --scenario 05-nhieu-phien --run --vus 80 --meetings 20
node run.cjs --all --run --ramp
node seed-ccu-users.js --purge
```

Ramp / ceiling: chỉnh `rampSteps` + `userCount` trong `config.json`, rồi `node run.cjs --scenario 02-vao-phong --run --ramp`.  
Ceiling lần lượt: `node find-all-ceilings.cjs --run --from 180 --step 30 --max 300 --skip 02-vao-phong`.

Bậc nhiều phiên (scenario 05): `--meetings 10|20|30` (VU cố định, ví dụ `--vus 80`).  
Tìm điểm gãy số phiên: `node find-meeting-ceiling.cjs --run --vus 80 --from 40 --step 10 --max 150`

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

**Báo cáo đọc:** `projects/HKG/results/TONG-HOP-CCU.md` (một file).  
Bằng chứng thô từng lần chạy: `projects/HKG/results/ccu-<scenario>-<stamp>/` — không cần mở trừ khi đối chứng.

## Fixture giữ lâu

| Fixture | Mục đích | Chịu trách nhiệm | Cờ dọn |
|---|---|---|---|
| `qa-ccu-01`…`qa-ccu-450` (`QA-AUTOTEST-CCU-*`) | pool CCU xoay ramp / ceiling | QA HKG | `node seed-ccu-users.js --purge` |

**23/12/2026:** pool đã **xóa hết** (450 → 0, đếm lại bằng `node count-ccu-users.cjs`; bằng chứng `results/ccu-purge-20261223/`). Muốn đo CCU tiếp phải seed lại.
⚠ **Chưa sạch hẳn:** danh bạ `/odata/ObjectAssigns` còn 300 mục CCU (`isNotActive=true`), vẫn hiện trong ô chọn Chủ trì; còn 5 phiếu `QA-AUTOTEST-CCU Phiếu`. Chi tiết `results/ccu-purge-20261223/leftover.json`.

API origin thực tế trên product-qc: `https://imeeting.qchub.vn` (UI `imeeting-qc`).
