# Báo cáo — HKG D-105b gap P0 (MOI_30…37)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG (trưởng chu_tri)
- Tài khoản: admin_A · chu_tri · thanh_vien · …
- Thời điểm: 2026-11-27T06:22:53Z → 06:31:02Z
- Run: wave3-d105-moi-gap-p0-2026-11-27T06-22-53
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29
- Vệ sinh dữ liệu: SẠCH · sweepSauCung: 0

PASS 7 · FAIL 0 · BLOCKED 1 · tổng 8

## Chi tiết
- **HKG_MOI_31** PASS — Chỉ mời ĐV, chưa cử → A không lịch / không bản ghi user
- **HKG_MOI_30** PASS — Mời X+Y không cử → A tham dự qua nhóm (lịch + 1 nested)
- **HKG_MOI_35** BLOCKED (ENV) — Không Bắt đầu được (status=4)
- **HKG_MOI_32** PASS — Chỉ mời Y → A có lịch qua nhóm; không bản ghi ĐV
- **HKG_MOI_33** PASS — Mời Y+Z → A thuộc cả hai nhóm; không nhân bản flat user
- **HKG_MOI_34** PASS — X+Y+Z → A có lịch + đủ 2 nhóm + ĐV trên API
- **HKG_MOI_36** PASS — Chỉ mời X + cử A → có lịch; không nguồn Nhóm Y
- **HKG_MOI_37** PASS — Mời X+Y không cử A → A vẫn lịch qua Y

## Dọn dẹp
- Meetings/groups theo RUN_ID: đã drop · sweepSauCung 0
