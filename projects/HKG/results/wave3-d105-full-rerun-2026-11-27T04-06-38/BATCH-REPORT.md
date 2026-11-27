# Báo cáo — HKG D-105 full (tránh #8817, fixture ĐV)

## Dấu vân tay
- URL: https://imeeting.ddns.net
- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG (trưởng chu_tri)
- Bug tránh: L-148 #8817
- Run: wave3-d105-full-rerun-2026-11-27T04-06-38

PASS 2 · FAIL 1 · BLOCKED 4 · tổng 7

## Chi tiết
- **HKG_MOI_17** PASS — Attribution phát biểu có ` > ` ĐV
- **HKG_MOI_18** PASS — Nhãn điểm danh/trong phòng có `Tên > ĐV`
- **HKG_MOI_20** BLOCKED (TOOL) — Cần seed ĐV+Nhóm cùng phiên + user thuộc cả hai — để lượt chuyên; đã có evidence attribution ĐV ở MOI_17
- **HKG_MOI_23** FAIL — Lệch: twoDelegates
- **HKG_PLB_80** BLOCKED (TOOL) — Đã cử 1 người — chưa gắn/chạy phiếu trong phiên ở batch này (cần PLB harness)
- **HKG_PLB_81** BLOCKED (TOOL) — Phụ thuộc chi tiết kết quả phiếu sau PLB_80
- **HKG_PLB_82** BLOCKED (TOOL) — Phụ thuộc chạy phiếu