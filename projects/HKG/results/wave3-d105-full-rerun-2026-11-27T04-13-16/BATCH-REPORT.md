# Báo cáo — HKG D-105 full (tránh #8817, fixture ĐV)

## Dấu vân tay
- URL: https://imeeting.ddns.net
- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG (trưởng chu_tri)
- Bug tránh: L-148 #8817
- Run: wave3-d105-full-rerun-2026-11-27T04-13-16

PASS 0 · FAIL 0 · BLOCKED 4 · tổng 4

## Chi tiết
- **HKG_MOI_23** BLOCKED (TOOL) — Cử ≥2 cần «Ủy quyền đại diện đơn vị»; deep-link ĐV không mở. «Ủy quyền thay mặt cá nhân» chỉ giữ 1 người (probe 27/11).
- **HKG_PLB_80** BLOCKED (TOOL) — Đã cử 1 (cá nhân max 1) — chưa gắn/chạy phiếu; cần UI ủy quyền ĐV + PLB harness
- **HKG_PLB_81** BLOCKED (TOOL) — Phụ thuộc chi tiết kết quả phiếu sau PLB_80
- **HKG_PLB_82** BLOCKED (TOOL) — Phụ thuộc chạy phiếu