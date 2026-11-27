# Báo cáo — siết harness B + rerun C · 27/11/2026 ~15:00

## A — chờ #8817
`DV_17` / `DV_19` / `DV_08` / `DV_22` (picker trưởng) — không đụng.

## B — harness đã sửa + kết quả

| Case | Trước | Nay | Ghi chú |
|---|---|---|---|
| `NTG_06` | BLOCKED TOOL (drawer) | **PASS** | Picker TV = drawer · nút «Thêm» |
| `NTG_16` | FAIL (sai cột) → PASS | **PASS** | Đọc ô số TV đúng |
| `NTG_27` | FAIL → PASS | **PASS** | Thêm TV lúc sửa + cột số |
| `NTG_28` | BLOCKED → PASS | **PASS** | Xóa nhóm OK |
| `DV_22` | BLOCKED no-add-btn | **BLOCKED FEATURE** | Có nút «Thêm thành viên»; picker TV + thiếu trưởng → #8817 |
| `MOI_38` | treo/BLOCKED | **BLOCKED TOOL** | Chỉ UI «Ủy quyền thay mặt cá nhân» (max 1) |
| `MOI_40` | FAIL đo sai | **FAIL sản phẩm** | #8832 — cử được người ngoài ĐV |
| `MOI_41`/`42` | stub | **BLOCKED TOOL** | Cần UI sửa thành phần phiên |
| `MOI_43` | stub | **PASS** | Gỡ A khỏi nhóm; còn lịch qua ĐV |
| `MOI_46` | stub | **PASS** | Thêm B sau Công bố không tự vào |
| `MOI_47` | stub | **FAIL sản phẩm** | #8834 — gỡ khỏi nhóm vẫn còn lịch |
| `MOI_48` | stub | **BLOCKED TOOL** | Không đụng fixture ĐV dùng chung |

## C — ENV (site lên lại)

| Case | Kết quả |
|---|---|
| `MOI_44` | **FAIL** #8833 — trưởng không ∈ nhóm vẫn có lịch/TB |
| `MOI_45` | **PASS** — trưởng ∈ subset → có lịch/TB |

Cleanup P1: `sweepSauCung: 0`.

## Bug mới log

| L | ADO | Case |
|---|---|---|
| L-158 | #8832 | MOI_40 |
| L-159 | #8833 | MOI_44 |
| L-160 | #8834 | MOI_47 |
