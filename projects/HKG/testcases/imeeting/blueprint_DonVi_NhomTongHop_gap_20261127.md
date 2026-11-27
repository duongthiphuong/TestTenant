# Blueprint gia tăng — Gap checklist ĐV/Nhóm (D-105b)

> `gen-testcase` mode **manual** · Morgan · 2026-11-27  
> QA Phuong: **«gen luôn»** — duyệt gen gap từ CASE-LIST (không chờ vòng blueprint riêng).  
> Rule: `decisions.md` **D-105** + **D-105b**.  
> Không regenerate sheet Đơn vị / Nhóm tổng hợp — chỉ **gia tăng** sheet `Mời ĐV-Nhóm`.

## 0. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Gap G1–G16 (CASE-LIST 26/11) → `HKG_MOI_30…56` | CRUD ĐV/NTG đã có (`DV_*`, `NTG_*`) |
| Ma trận §I.5 + một bản ghi + vòng đời nguồn | Gen lại MOI_01…29 |
| Fixture A–E trong tiên quyết case | Seed DB cố định ngoài `QA-AUTOTEST` |

## 1. Cây scope (ASCII)

```
Mời ĐV-Nhóm (gia tăng)
├─ UC-07 Ma trận nguồn ĐV×Nhóm [DT] ........ MOI_30…33  P0
├─ UC-08 Một bản ghi · hiển thị nguồn [EP] . MOI_34…37  P0
├─ UC-09 Vòng đời phân công / nguồn [ST] ... MOI_38…43  P1
├─ UC-10 Trưởng vs Nhóm · membership [EP] .. MOI_44…48  P1
└─ UC-11 TB đổi/hủy · biên bản · toàn vẹn .. MOI_49…56  P2
```

## 2. Checklist control

Không mở control CRUD mới. Giữ workflow mời → TB → phân công → attribution đã có ở blueprint D-105.  
MOI_46 (thêm TV sau mời): **ghi nhận** nếu spec chưa chốt nhánh (K-01).

## 3. Output

- `tc-data/moi-b.js` → nối sheet `Mời ĐV-Nhóm` trong `testcase_HKG.xlsx`
- Jordan review: `JORDAN-REVIEW_DonVi_NhomTongHop_gap_20261127.md`
