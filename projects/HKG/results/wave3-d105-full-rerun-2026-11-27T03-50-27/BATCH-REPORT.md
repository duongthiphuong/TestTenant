# Báo cáo — HKG D-105 full (tránh #8817, fixture ĐV)

## Dấu vân tay
- URL: https://imeeting.ddns.net
- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG (trưởng chu_tri)
- Bug tránh: L-148 #8817
- Run: wave3-d105-full-rerun-2026-11-27T03-50-27

PASS 9 · FAIL 1 · BLOCKED 13 · tổng 23

## Chi tiết
- **HKG_MOI_06** PASS — Phân công ≥1–2 TV qua luồng ủy quyền
- **HKG_UQ_88** PASS — UQ ĐV: chọn nhiều TV được
- **HKG_MOI_07** PASS — A có lịch/TB sau phân công
- **HKG_MOI_09** PASS — Trưởng phân công A — A đi được (trưởng điều phối)
- **HKG_MOI_10** PASS — Trưởng tự phân công mình → có lịch
- **HKG_MOI_17** BLOCKED (ENV) — Không Bắt đầu được phiên (status=4) — vế trong phòng Blocked
- **HKG_MOI_18** BLOCKED (ENV) — Không Bắt đầu được phiên (status=4) — vế trong phòng Blocked
- **HKG_MOI_20** BLOCKED (ENV) — Không Bắt đầu được phiên (status=4) — vế trong phòng Blocked
- **HKG_MOI_23** FAIL — Lệch: twoDelegates
- **HKG_PLB_80** BLOCKED (TOOL) — Đã cử 1 người — chưa gắn/chạy phiếu trong phiên ở batch này (cần PLB harness)
- **HKG_PLB_81** BLOCKED (TOOL) — Phụ thuộc chi tiết kết quả phiếu sau PLB_80
- **HKG_PLB_82** BLOCKED (TOOL) — Phụ thuộc chạy phiếu
- **HKG_UQ_89** PASS — quan_ly ≠ trưởng không mặc định lịch cá nhân lời mời ĐV
- **HKG_MOI_27** PASS — Chỉ mời cá nhân → không sự kiện lịch ĐV
- **HKG_DV_16** PASS — Fixture: Cấu hình có trưởng + Thay đổi
- **HKG_DV_18** PASS — Trưởng tab Cấu hình độc lập QL lịch
- **HKG_DV_08** BLOCKED (FEATURE) — Phụ thuộc gán/đổi trưởng qua popup Thêm TV — L-148 #8817 (không né)
- **HKG_DV_10** BLOCKED (FEATURE) — Phụ thuộc gán/đổi trưởng qua popup Thêm TV — L-148 #8817 (không né)
- **HKG_DV_17** BLOCKED (FEATURE) — Phụ thuộc gán/đổi trưởng qua popup Thêm TV — L-148 #8817 (không né)
- **HKG_DV_19** BLOCKED (FEATURE) — Phụ thuộc gán/đổi trưởng qua popup Thêm TV — L-148 #8817 (không né)
- **HKG_DV_20** BLOCKED (FEATURE) — Phụ thuộc gán/đổi trưởng qua popup Thêm TV — L-148 #8817 (không né)
- **HKG_DV_22** BLOCKED (FEATURE) — Phụ thuộc gán/đổi trưởng qua popup Thêm TV — L-148 #8817 (không né)
- **HKG_MOI_11** BLOCKED (DATA) — Đổi trưởng trên fixture dùng chung rủi ro — cần ĐV QA riêng; tạo ĐV mới + trưởng bị #8817