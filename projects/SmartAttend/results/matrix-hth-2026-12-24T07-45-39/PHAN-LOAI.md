# Phân loại thất bại — matrix-hth-2026-12-24T07-45-39

## Dấu vân tay môi trường
- URL đã bắn vào: `https://i-attendance.ddns.net/sgddtlangson` + `https://qc-gialap.ddns.net/Terminals`
- Commit: `ae0aa54` (nhánh `main`) — cây làm việc bẩn
- Thời điểm đo: 2026-12-24T07:45:39Z → 2026-12-24T08:01:25Z
- Chấm lại: 2026-12-24 · QA (Phuong) nhắc rule first-in last-out
- Tài khoản: `admin_A` · giả lập `terminal_sim_A`
- Trường: `91828678` hthvietteltest · HS sẵn có PIN `1000` · mặt

```
========================================
PHÂN LOẠI THẤT BẠI
========================================
Lượt chạy:    matrix-hth-2026-12-24T07-45-39
Nguồn:        RESULTS.json (đo gốc) + chấm lại theo D-14
Tổng FAIL gốc: 6   Chấm lại: 0 FAIL
Phép đo:      HỢP LỆ (nhãn lịch sử giữ nguyên; sai ở expected)
========================================
```

## Chấm lại 24/12 — Testcase Issue

Lượt gốc chấm M02, M03, M04, Q07, Q08, Q09 theo file test (`Ra` = Về sớm / Đúng giờ). QA đã chốt first-in last-out từ 21/12: lượt ngoài ca không tính lần đầu của ca; lần đầu trong ca là first-in. Xem `decisions.md` D-14.

Ca trường: 06:30–11:30 · muộn 07:15 · về sớm 10:45.

| ID | Thực tế đo được | Expected D-14 | Chấm lại |
|---|---|---|---|
| M02 | 06:20 Ngoài ca · 06:35 Đúng giờ | 06:20 ngoài ca không tính; 06:35 lần đầu trong ca → Đúng giờ | PASS |
| M03 | 06:20 Ngoài ca · 09:00 Muộn | 09:00 lần đầu trong ca sau 07:15 → Muộn | PASS |
| M04 | 06:20 Ngoài ca · 11:15 Muộn | 11:15 lần đầu trong ca sau 07:15 → Muộn | PASS |
| Q07 | chỉ 06:35 Đúng giờ | 06:35 lần đầu trong ca trước 07:15 → Đúng giờ | PASS |
| Q08 | chỉ 09:00 Muộn | 09:00 lần đầu trong ca sau 07:15 → Muộn | PASS |
| Q09 | chỉ 11:15 Muộn | 11:15 lần đầu trong ca sau 07:15 → Muộn | PASS |

- **Nhãn:** Testcase Issue
- **Không phải bug sản phẩm.** Không log ticket (`H-02`).
- Bằng chứng đo gốc giữ nguyên trong `evidence/M02` … `evidence/Q09`.

## BLOCKED
- **S05** · DATA · trường không có giáo viên/nhân viên (`Tổng 0`). Evidence: `results/probe-hth-close-2026-12-24T08-04-32/nv.png`
