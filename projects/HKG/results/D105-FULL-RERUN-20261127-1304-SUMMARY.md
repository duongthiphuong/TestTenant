# Báo cáo tổng — HKG Đơn vị / Nhóm (rerun 27/11/2026 ~13:04)

## Dấu vân tay môi trường
- URL đã bắn vào: `https://imeeting.ddns.net` (đúng `testproject.yml` · stag · tenant imeeting)
- Fixture ĐV: `QA-AUTOTEST Đơn vị test HKG` (trưởng `chu_tri`)
- Tài khoản: alias `admin_A` + các vai trò seed
- Cổng dụng cụ đo: **ĐẠT** — `measurement-integrity` 29/29
- Cổng môi trường: **ĐẠT** — HTTP 200 · login · canary OU · fixture có
- Vệ sinh dữ liệu: **SẠCH** · `sweepSauCung: 0` cả hai batch

| Batch | Runner | Run folder | Kết quả |
|---|---|---|---|
| D-105 full | `run-d105-full.js` | `results/wave3-d105-full-2026-11-27T06-04-31` | **PASS 22 · FAIL 1 · BLOCKED 19** (42) |
| D-105b gap P0 | `run-d105-moi-gap-p0.js` | `results/wave3-d105-moi-gap-p0-2026-11-27T06-22-53` | **PASS 7 · FAIL 0 · BLOCKED 1** (8) |

**Tổng hai runner:** PASS 29 · FAIL 1 · BLOCKED 20 · **50 case đã chấm**

> Phạm vi automation: case đã có trong `run-d105-full.js` + `run-d105-moi-gap-p0.js`. Sheet đầy đủ DV_01…38 / NTG_01…31 / MOI_01…56 chưa phủ hết bằng runner — phần còn lại vẫn manual / chờ harness UI.

## FAIL (Application Bug đã biết)

| ID | Bug | Ghi chú |
|---|---|---|
| `HKG_MOI_14` | L-149 #8824 | Vẫn lưu được lời mời nhóm khi 0 TV |

## Đối chứng so với lượt trước (`E-04`)

| ID | Trước | Nay | Giải thích |
|---|---|---|---|
| `HKG_NTG_02` | FAIL L-153 (list trống) | **PASS** (`rows>0`) | List mặc định hiện được trên lượt này — không kết luận L-153 đã đóng; cần recheck riêng #8828 |
| `HKG_MOI_19` | (có lúc BLOCKED ENV) | **PASS** | Bắt đầu phiên + attribution nhóm OK |
| Gap MOI_30…37 | 7 PASS · 1 BLOCKED | **giống** (MOI_35 vẫn ENV status=4) | Ổn định |

## BLOCKED — gom pattern

| Nguyên nhân | Case | Việc cần |
|---|---|---|
| **FEATURE** L-148 #8817 | DV_08·10·17·19·20·22 | Dev fix popup gán trưởng |
| **FEATURE** L-154 #8829 | MOI_12·13·15 | Dev fix dropdown TV khi mời nhóm |
| **TOOL** (chưa đo đúng TC / D-106) | NTG_03·15·29 · MOI_16·20·23 · PLB_80–82 | Harness UI / phiếu |
| **DATA** | MOI_11 | ĐV QA riêng (không đụng fixture) |
| **ENV** | MOI_35 | Bắt đầu phiên live status=4 |

## PASS tin được (rút gọn)

- NTG: `02` · `05`
- MOI mời ĐV / phân công: `01…10` · `17` · `18` · `19` · `25` · `27`
- UQ: `88` · `89` · `91`
- DV đọc fixture: `16` · `18`
- Gap P0: `30…34` · `36` · `37`

## Dọn dẹp
- Meeting theo RUN: **0** sót (`sweepSauCung: 0`)
- Nhóm: runner gọi sai `DELETE /api/group-general/{id}` → FETCH_ERR (CORS) — **CLEANUP_FAILED** tạm thời
- Endpoint đúng (bắt từ SPA): `DELETE /api/group-general?id={id}` → 204
- Đã dọn tay 5 nhóm sót (`MOI_14` · `MOI_19` · `MOI_FX_Y` · `MOI_FX_Z` · `probe-del`) — verify **0**
- Đã sửa `run-d105-full.js` + `run-d105-moi-gap-p0.js` (L-156)

## Bài học
| # | Quan sát | Hành động |
|---|---|---|
| L-156 | Xóa nhóm API phải `?id=` | Sửa runner cleanup |
| L-157 | `NTG_02` PASS lần này (list có dòng) dù L-153/#8828 còn mở | Không đóng bug; recheck riêng |

## Không chạy trong lượt này
- `run-d105-dv-ntg-p0.js` (CRUD UI ĐV/NTG — phần lớn dính #8817 / trùng BLOCKED FEATURE của full)
- MOI_38…56 (P1/P2 gap — chưa có runner batch)
- Lane security (user không gọi tên trong lượt này)
