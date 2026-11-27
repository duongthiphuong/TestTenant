# Báo cáo — HKG D-105b gap P1 (MOI_38…56)

## Dấu vân tay
- URL: https://imeeting.ddns.net
- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG
- Run: wave3-d105-moi-gap-p1-rerun-2026-11-27T08-06-36

PASS 3 · FAIL 3 · BLOCKED 4 · tổng 10

## Chi tiết
- **HKG_MOI_40** FAIL — Lệch: noOutsider
- **HKG_MOI_38** BLOCKED (TOOL) — Chỉ cử được 0/2 — UI «Ủy quyền thay mặt cá nhân» (max 1); thiếu «Ủy quyền đại diện đơn vị» để đo đổi B→C
- **HKG_MOI_44** FAIL — Lệch: truongKhongMacDinh
- **HKG_MOI_45** PASS — Trưởng ∈ subset Nhóm → có TB/lịch (tư cách TV nhóm)
- **HKG_MOI_43** PASS — Gỡ A khỏi Nhóm Y — A vẫn lịch qua nguồn ĐV X
- **HKG_MOI_46** PASS — Thêm B vào Nhóm sau Công bố → B không tự có lịch (MOI-BR02)
- **HKG_MOI_47** FAIL — Lệch: afterGone
- **HKG_MOI_48** BLOCKED (TOOL) — Gỡ TV khỏi fixture ĐV dùng chung rủi ro D-01; cần ĐV QA riêng + UI Jordan #9 (chặn gỡ khi đang cử) — chưa dựng fixture throwaway
- **HKG_MOI_41** BLOCKED (TOOL) — Cần harness UI «Sửa thành phần phiên» (thêm/gỡ nguồn Nhóm sau Công bố) — chưa có trong runner; API create-and-approve không đủ
- **HKG_MOI_42** BLOCKED (TOOL) — Cần harness UI «Sửa thành phần phiên» (thêm/gỡ nguồn Nhóm sau Công bố) — chưa có trong runner; API create-and-approve không đủ