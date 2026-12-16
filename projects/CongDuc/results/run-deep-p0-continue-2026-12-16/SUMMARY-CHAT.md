# P0 continue + supplement — 2026-12-16

## 1) Recheck FAIL 500/network (7/7 → PASS)

| ID | Lượt trước | Recheck |
|----|------------|---------|
| QT_56, QT_58 | HTTP 500 CongDuc | **PASS** |
| TCU_18, TCU_19 | 500 `/tim-kiem` | **PASS** (path `/bang-vang`) |
| TCQ_77 | HTTP 500 Thu | **PASS** |
| CD_34, CD_37 | 500 `#dt-cong-duc` | **PASS** (path `/cong-duc`) |

**still500 = 0**

## 2) Unrun P0 (27) — continue

`results/run-deep-p0-continue-2026-12-16/` · PASS 29 · FAIL 6 (gồm LOGIN)

FAIL tạm: QT_57 / TCQ_75 / DTN_19 (đá Login) · HVK_36–38 (sai path `/HienVat/Kho`)

## 3) Supplement (sửa Login + Kho + TN_CTV)

`results/run-deep-p0-supplement-2026-12-16/`

- Login kick QT_57, TCQ_75, DTN_19 → **PASS** (re-login mỗi case)
- Kho HVK_36–38 → **PASS** (path đúng `/Admin/Merit/CongDuc/Kho`)
- TN_CTV_45/47/48/53 → **PASS** (`/cong-duc`)
- TN_CTV_46 → **PASS** sau retry `/cong-duc`

## Ghi chú

- Deep runner = smoke/automation nhẹ (mở trang, filter, validation soft) — chưa thay manual đầy đủ bước nghiệp vụ.
- Sửa `loadCases` nhận ID `TN_CTV_*`.
