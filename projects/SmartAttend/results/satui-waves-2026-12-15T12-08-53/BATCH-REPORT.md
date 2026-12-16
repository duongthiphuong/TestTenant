# Báo cáo kiểm thử — SmartAttend SATUI waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-15T12:08:54.007Z
- **Tài khoản:** adm***
- **Run ID:** `satui-waves-2026-12-15T12-08-53`
- **Ghi chú:** waves=W4

- **Tiến độ:** 15 case · PASS 7 · FAIL 3 · BLOCKED 5 · NOT_TEST 0
- **Thời điểm:** 2026-12-15T12:08:54.225Z → 2026-12-15T12:10:14.600Z

## Theo wave
### W4 — Nhân viên
PASS 7 · FAIL 3 · BLOCKED 5 · NOT_TEST 0

## FAIL
### SATUI_169 [M25] — Nhân viên — tìm QA-AUTOTEST-ZZZ-NOHIT — không kết quả
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-08-53\evidence\SATUI_169\SATUI_169__fail.png

### SATUI_173 [M25] — Nhân viên — sửa bản ghi QA-AUTOTEST-NV-01
- pre QA-AUTOTEST-NV-1797336592309 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-08-53\evidence\SATUI_173\SATUI_173__fail.png

### SATUI_181 [M25] — Nhân viên — Back trình duyệt sau khi ở màn không gây 5xx
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-08-53\evidence\SATUI_181\SATUI_181__assert.png

## BLOCKED (gom nguyên nhân)
### cause DATA — 5 case
SATUI_171: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
SATUI_176: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_177: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_178: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
SATUI_179: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này

## PASS (ID)
SATUI_167, SATUI_168, SATUI_170, SATUI_172, SATUI_174, SATUI_175, SATUI_180

## NOT_TEST (ID)
(không)

## Dọn dẹp
- Prefix QA-AUTOTEST: case CRUD tự dọn sau case; sweeper cuối wave quét Trường/HS/NV nếu còn.