# Tóm tắt D-105 — 2026-11-26 (sau L-148)

## Dấu vân tay
- URL: `https://imeeting.ddns.net`
- Alias: `admin_A`
- Bug: **L-148 / ADO #8817** — popup Thêm thành viên ĐV thiếu bắt buộc chọn trưởng
- Evidence bug: `../probe-add-member-head2-2026-11-26T11-26-09/`
- Batch: `d105-continue-2026-11-26T11-38-38` (+ re-run NTG `…11-39-56`, `…11-40-44`)

## Kết quả chốt

| ID | Kết quả | Ghi chú |
|---|---|---|
| HKG_DV_07 | PASS | 4 tab |
| HKG_DV_20 | **FAIL** | #8817 — popup không có control trưởng |
| HKG_NTG_01 | PASS | Danh sách 5 cột |
| HKG_NTG_14 | PASS | Mã tự sinh (API) |
| HKG_NTG_06 | PASS | Hàng 5 cột + 1 TV |
| HKG_NTG_16 | PASS | Có TV · không «trưởng nhóm» |
| HKG_NTG_27 | BLOCKED TOOL | PUT members HTTP 0; drawer UI mask |
| HKG_NTG_28 | PASS | Xóa nhóm sạch |
| HKG_MOI_01 · MOI_12 | BLOCKED TOOL | Chưa bắt được control mời ĐV/Nhóm trên form tạo phiên |
| MOI_03…25 · UQ_88/89/91 · PLB_80 | BLOCKED FEATURE | Phụ thuộc gán trưởng qua popup — chờ #8817 |

## Đã làm
1. Log ADO #8817 + BUG-LIST L-148
2. Siết TC `dv.js` / `dv-b.js` / `moi.js` + xuất lại `testcase_HKG.xlsx` (2705 TC)
3. Cập nhật `decisions.md` D-105 + `learnings.md`

## Việc còn lại (QA)
- Assign / Severity #8817 trên ADO
- Sau fix #8817: recheck DV_20 + mở khóa MOI/UQ/PLB P0
- Probe sâu form mời ĐV/Nhóm trên tab Thành phần phiên (MOI_01/12)
