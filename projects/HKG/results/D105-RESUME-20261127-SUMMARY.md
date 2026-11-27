# Báo cáo — resume sau session bị dừng · 27/11/2026 ~14:00

## Vì sao session trước dừng

Session [001c1e5b](001c1e5b-2d8d-4441-9697-491ef4fcd090) đang chạy `run-d105-dv-ntg-p0.js` thì **crash uncaught** (không phải người dừng tay):

1. `HKG_DV_08` / `HKG_DV_10` mở modal «Chọn trưởng đơn vị» — Lưu disabled (#8817) hoặc không chọn được «QA-AUTOTEST Chủ trì»
2. Modal không đóng → case sau (`DV_16`) click tab bị overlay chặn → `TimeoutError` → **cả batch chết** (helper `caseRun` có sẵn nhưng chưa gắn)

Đồng thời #8828 đã được recheck đúng FAIL (`NTG_01`/`NTG_12` trên full) trước khi crash.

## Đã làm nốt trong lượt này

| Batch | Runner | Kết quả | Thư mục |
|---|---|---|---|
| DV/NTG P0 | `run-d105-dv-ntg-p0.js` | **PASS 5 · FAIL 3 · BLOCKED 7** (15) | `results/d105-dv-ntg-p0-2026-11-27T07-00-57` |
| MOI gap P1 (partial) | `run-d105-moi-gap-p1.js` | MOI_39 PASS · MOI_40 FAIL | `results/wave3-d105-moi-gap-p1-2026-11-27T07-07-25` |
| MOI gap P1 remainder | same + ONLY | **0 PASS · 0 FAIL · 17 BLOCKED** | `results/wave3-d105-moi-gap-p1-rerun-2026-11-27T07-21-27` |

Siết runner: `dismissOverlays` / `tab` force · `caseRun`/`sectionRun` bọc mọi case · MOI_38 không treo `waitClick` vô hạn.

## FAIL đáng chú ý

| ID | Ghi chú |
|---|---|
| `HKG_NTG_01` | Filter mặc định trống + list 0 · **L-153 #8828** (khớp manual) |
| `HKG_DV_08` | Tạo ĐV OK nhưng không gắn được trưởng · #8817 / DATA picker |
| `HKG_NTG_14` | Lưu thành công nhưng cột mã trống trên list |
| `HKG_MOI_40` | Drawer cử không hiện TV thuộc ĐV (`hasInOu=false`) |

## BLOCKED (pattern)

- **FEATURE #8817:** DV_17 · DV_19
- **TOOL UI:** DV_22 (không thấy Thêm TV) · NTG_06/16/27/28 (modal Lưu treo) · MOI_38 (cử 0/2)
- **TOOL chưa harness:** MOI_41…48 · MOI_49…56 (P2)
- **ENV login timeout:** MOI_44/45 (site timeout giữa batch)

## Cleanup

- Sau MOI P1 remainder: `CLEANUP_FAILED` HTTP 0 (site).
- Lượt quét lại `202611271400` / `407` / `421`: **login `imeeting.ddns.net` timeout** — chưa verify sạch được tại thời điểm báo cáo.
- Cần chạy lại khi site lên: `node projects/HKG/_cleanup-d105-resume.cjs 202611271400 202611271407 202611271421`

## #8828

Không còn PASS nông. `NTG_01` **FAIL** đúng bug; `NTG_12` PASS lần này vì `apiN=0` (không chứng minh AND khi có dữ liệu — đối chiếu lại khi API/list có nhóm).
