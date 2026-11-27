# Báo cáo — HKG D-105 full (tránh #8817, fixture ĐV)

## Dấu vân tay
- URL: https://imeeting.ddns.net
- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG (trưởng chu_tri)
- Bug tránh: L-148 #8817
- Run: wave3-d105-full-2026-11-27T06-04-31

PASS 22 · FAIL 1 · BLOCKED 19 · tổng 42

> **⚠ INVALIDATED (E-04 / D-107):** `HKG_NTG_02` PASS ở lượt này **không được trích**.
> Nguyên nhân: (1) map nhầm #8828 vào NTG_02 (TC P3 bố cục; case đúng = NTG_01/12/44);
> (2) đếm `tr` gồm hàng placeholder «Trống» → `rows>0` ảo.
> Probe 27/11 13:43: API có nhóm · UI `Trống` · filter «Chọn thành phần» chưa chọn gì → khớp manual FAIL #8828.

## Chi tiết
- **HKG_NTG_02** ~~PASS~~ **INVALIDATED** — List nhóm hiện được với filter mặc định
- **HKG_NTG_03** BLOCKED (TOOL) — Đã thấy cột Mã/Tên/Thành phần; chưa đo Tab/Shift+Tab theo đúng TC — không PASS nông (D-106)
- **HKG_NTG_05** PASS — Lọc không khớp → empty state
- **HKG_NTG_15** BLOCKED (TOOL) — TC yêu cầu form UI (mã tùy chọn + TV bắt buộc). Runner API/seed không được PASS (D-106). L-150/152 còn mở.
- **HKG_NTG_29** BLOCKED (TOOL) — TC = xóa nhóm đang được phiên mời. Batch cũ map sai «có mã» → INVALIDATED. Chưa dựng UI đúng bước → không PASS (D-106).
- **HKG_MOI_01** PASS — API mời ĐV: có bản ghi Đơn vị, không expand TV (tương đương không dropdown TV)
- **HKG_MOI_02** PASS — Sửa/giữ thành phần ĐV vẫn chỉ là bản ghi đơn vị
- **HKG_MOI_03** PASS — Trưởng có tín hiệu TB/lịch; TV chưa cử không TB
- **HKG_MOI_04** PASS — Lịch cá nhân trưởng có; TV chưa cử không
- **HKG_MOI_05** PASS — Lịch họp đơn vị / trưởng thấy phiên
- **HKG_MOI_25** PASS — Lời mời ĐV tới trưởng, không mặc định quan_ly
- **HKG_MOI_06** PASS — Phân công ≥1–2 TV qua luồng ủy quyền
- **HKG_UQ_88** PASS — UQ ĐV: chọn nhiều TV được
- **HKG_MOI_07** PASS — A có lịch/TB sau phân công
- **HKG_MOI_08** PASS — C chưa cử: không lịch / chặn chờ
- **HKG_UQ_91** PASS — TV chưa cử bị chặn màn chờ
- **HKG_MOI_09** PASS — Trưởng phân công A — A đi được (trưởng điều phối)
- **HKG_MOI_10** PASS — Trưởng tự phân công mình → có lịch
- **HKG_MOI_12** BLOCKED (FEATURE) — TC UI: dropdown chọn TV nhóm khi mời. Chưa đo UI — L-154 #8829. Cấm PASS bằng API NewAttendees (D-106).
- **HKG_MOI_13** BLOCKED (FEATURE) — TC UI: subset 2 TV qua dropdown. Phụ thuộc L-154 #8829 — không PASS API (D-106).
- **HKG_MOI_15** BLOCKED (FEATURE) — TC: lịch theo subset sau mời UI. Phụ thuộc L-154 — không PASS lịch từ seed API (D-106).
- **HKG_MOI_16** BLOCKED (TOOL) — TC: UI mời nhóm không có field trưởng. Cần mở form phiên — chưa đo UI (D-106).
- **HKG_MOI_14** FAIL — Cho phép lưu lời mời nhóm khi chưa chọn thành viên (L-149 #8824)
- **HKG_MOI_17** PASS — Attribution phát biểu có ` > ` ĐV
- **HKG_MOI_18** PASS — Nhãn điểm danh/trong phòng có `Tên > ĐV`
- **HKG_MOI_20** BLOCKED (TOOL) — Cần seed ĐV+Nhóm cùng phiên + user thuộc cả hai — để lượt chuyên; đã có evidence attribution ĐV ở MOI_17
- **HKG_MOI_19** PASS — Attribution nhóm có dấu ` > `
- **HKG_MOI_23** BLOCKED (TOOL) — Cử ≥2 cần «Ủy quyền đại diện đơn vị»; deep-link ĐV không mở. «Ủy quyền thay mặt cá nhân» chỉ giữ 1 người (probe 27/11).
- **HKG_PLB_80** BLOCKED (TOOL) — Đã cử 1 (cá nhân max 1) — chưa gắn/chạy phiếu; cần UI ủy quyền ĐV + PLB harness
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