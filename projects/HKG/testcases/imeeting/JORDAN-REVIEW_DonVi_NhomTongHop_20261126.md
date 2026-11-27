# Jordan review — Đơn vị · Nhóm tổng hợp · Mời ĐV-Nhóm (2026-11-26)

Blueprint đã duyệt: QA «gen hết».  
**Phase 6:** QA chọn **`tất cả`** 2026-11-26 → Morgan đã sửa.

## Đã sửa

| # | TC-ID / phạm vi | Trước | Sau |
|---|---|---|---|
| 1 | Checklist DV/NTG | Thiếu case UI kiểu KM | Thêm `dv-b.js` DV_30–38 · `ntg-b.js` NTG_32–41 |
| 2 | DV_10 · DV_19 | Toast hard ý / thiếu bước | Khảo sát UI + chép nguyên văn toast, không hard-code |
| 3 | DV_20 | Giả định nút Thêm TV | Bước đọc nút thật; không nút → Blocked |
| 4 | MOI P0 | Tiên quyết dài dễ Blocked | Khối «Dựng nhanh ĐV/Nhóm» đầu case |
| 5 | MOI_17…24 | Thiếu Bắt đầu phiên | `PRE_BD` + Blocked nếu không Bắt đầu (L-02) |
| 6 | UQ/PLB cũ | R-34 đại diện 1 phiếu | Siết `PLB_68`, `UQ_52/53`, `quy-chuan` 181 → D-105 |
| 12 | Charter | Chưa có | `charters_DonVi_NhomTongHop_20261126.md` |
| 13 | Sắp xếp | Chưa có | `HKG_DV_38` |
| 14 | 2 ĐV + 1 nhóm | Chưa có | `HKG_MOI_29` |

## Giữ nguyên theo Jordan (Minor / OK)

| # | TC-ID | Lý do |
|---|---|---|
| 7 | NTG_12 | Exploratory — giữ |
| 8 | DV_15 · NTG_23 | Ghi nhận biên — giữ (K-01) |
| 9 | DV_29 · NTG_31 · MOI_28 | R-43 — giữ |
| 10 | Prefix NTG ≠ NTH | Đã ghi README |

## Đếm sau sửa

| Sheet | Số HKG_* |
|---|---:|
| Đơn vị | 38 (29+9) |
| Nhóm tổng hợp | 41 (31+10) |
| Mời ĐV-Nhóm | 29 (28+MOI_29) |
| UQ thêm D-105 | 5 |
| PLB thêm D-105 | 3 |
| **Tổng mới / siết liên quan** | **~116 lá** (+ siết PLB_68, UQ_52/53) |
