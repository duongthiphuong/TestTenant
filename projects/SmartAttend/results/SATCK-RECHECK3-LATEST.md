# Báo cáo kiểm thử — SmartAttend SATCK recheck3 (khung đêm + SATCK_26)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson + https://qc-gialap.ddns.net/Terminals`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T07:32:50.267Z
- **Tài khoản:** adm*** (`admin_A`)
- **Run ID chính:** `satck-recheck3-2026-12-21T06-58-12`
- **Run ID SATCK_26:** `satck-recheck3-2026-12-21T07-28-42`
- **Ghi chú:** seed 03:00/03:15/05:30/06:00 · lần chấm đầu = giờ case · trường 00000000 · alias terminal_sim_A

- **Tiến độ case đo nhãn:** PASS SATCK_22, SATCK_25, SATCK_26, SATCK_27, SATCK_41, SATCK_42, SATCK_62
- **Cổng dụng cụ đo:** ĐẠT — self-test 29/29
- **Cổng môi trường:** ĐẠT
- **SATCK_54:** chưa chạy lại trong ca đang mở (xem `SATCK-FAIL-CLASSIFY-2026-12-21.md`)

## FAIL
(không)

## BLOCKED
(không — SATCK_26 BLOCKED lần 1 vì dropdown gán; chạy lại PASS)

## PASS

| ID | Giờ đo | Nhãn | Evidence |
|---|---|---|---|
| SATCK_22 | 03:20 | Muộn · Vào · ca seed | `satck-recheck3-2026-12-21T06-58-12/evidence/SATCK_22/` |
| SATCK_25 | 03:14 | Đúng giờ · Vào · ca seed | `…/SATCK_25/` |
| SATCK_26 | 03:15 | Muộn · Vào · ca seed | `satck-recheck3-2026-12-21T07-28-42/evidence/SATCK_26/` |
| SATCK_27 | 03:16 | Muộn · Vào · ca seed | `…/SATCK_27/` |
| SATCK_41 | 03:20 + 05:45 | Muộn + Đúng giờ | `…/SATCK_41/` |
| SATCK_42 | 02:30 + 06:15 | Ngoài ca + Ngoài ca | `…/SATCK_42/` |
| SATCK_62 | 04:00 | Muộn · ca seed | `…/SATCK_62/` |

## Dọn dẹp
- Lượt `07-26-07 --cleanup-only`: máy QA đã xóa
- Lượt `07-28-42`: remain=0 HS/ca/TB/máy
