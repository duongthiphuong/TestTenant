# Phân loại thất bại — methods-hth-rescore-2026-12-24T08-53-30

## Dấu vân tay môi trường
- URL đã bắn vào: `https://i-attendance.ddns.net/sgddtlangson` + `https://qc-gialap.ddns.net/Terminals`
- Commit: `ae0aa54` (nhánh `main`) — cây làm việc bẩn
- Thời điểm: 2026-12-24T08:53:30Z → 2026-12-24T08:54:37Z
- Tài khoản: `admin_A` · giả lập `terminal_sim_A`
- Trường: `91828678` hthvietteltest

```
========================================
PHÂN LOẠI THẤT BẠI
========================================
Lượt punch gốc: methods-hth-2026-12-24T08-46-07  → INVALIDATED (không trích số)
Lượt chấm lại:  methods-hth-rescore-2026-12-24T08-53-30
Tổng FAIL:    2   Đã gộp thành: 1 pattern
Phép đo:      HỢP LỆ trên lượt chấm lại (đọc lịch sử + log máy + ADMS)
========================================
```

## Phase 0
- Self-test 29/29 trước lượt punch.
- Lượt punch gốc INVALIDATED vì bộ đọc toast khớp nhầm nhãn «Từ chối mọi lệnh từ server». Không dùng PASS/FAIL của lượt đó.
- Chấm lại: MF01/MF02 lịch sử có hàng; MV01/MP01 lịch sử trống — hai nhóm khác nhau, không INVALIDATED.

## PATTERN 1 — PIN 1001 chấm ngày tương lai: máy ghi + ADMS 200, lịch sử web trống

- **Nhãn:** DATA ISSUE (kèm câu hỏi mapping)
- **Ảnh hưởng:** MV02, MF03; MP02 cùng pattern nhưng OBS vì spec chưa chốt mật khẩu
- **Expected dùng để chấm:** lượt được máy nhận thì phải thấy trên `/bao-cao/diem-danh` của trường (cùng cách PIN 1000 đã vào)
- **Actual:**
  - Máy: `9477` PIN 1001 · 2027-04-01 06:35:00 · Vân tay · đẩy 15:47:39
  - Máy: `9478` PIN 1001 · 2027-04-02 06:35:00 · Khuôn mặt · đẩy 15:48:59
  - ADMS ATTLOG → 200 lúc 15:47:39 và 15:48:59
  - Lịch sử 01/04 và 02/04: Không tìm thấy (đọc lúc punch và đọc lại ~7 phút sau)
  - Định danh chưa ánh xạ: trống
  - Danh sách 81 HS: không có PIN 1001, không có mã `HS61840204`
  - Đối chứng cùng buổi: PIN 1000 mặt ngày 29–30/03/2027 **có** trên lịch sử
  - Đối chứng cùng ngày: lịch sử 24/12 **có** hàng `HS61840204` · Vân tay · 14:46:16, nhưng mã này không nằm trong 81 HS; KPI «Đã điểm danh» vẫn = 1
- **Đã loại trừ:**
  - Environment Issue: máy Online, PIN 1000 cùng máy cùng khoảng giờ vào lịch sử
  - Automation Issue lượt chấm lại: bộ lọc ngày khớp, đọc 2 lần vẫn trống
  - Application Bug: chưa gán — chưa có hồ sơ HS web cho PIN 1001; chưa chốt kỳ vọng khi PIN chỉ đăng ký trên máy
- **Đề xuất:** QA kiểm tra mapping PIN 1001 ↔ `HS61840204`. Chưa log ticket (`H-02`).
