# Báo cáo kiểm thử — SmartAttend SATUI waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-15T11:47:11.061Z
- **Tài khoản:** adm***
- **Run ID:** `satui-waves-2026-12-15T11-47-10`
- **Ghi chú:** waves=W1

- **Tiến độ:** 20 case · PASS 11 · FAIL 6 · BLOCKED 1 · NOT_TEST 2
- **Thời điểm:** 2026-12-15T11:47:11.335Z → 2026-12-15T11:53:18.787Z

## Theo wave
### W1 — Auth + Dashboard
PASS 11 · FAIL 6 · BLOCKED 1 · NOT_TEST 2

## FAIL
### SATUI_002 [M01] — Bấm Đăng nhập — mở form SSO local (UserNameOrEmail + Password)
- url=https://i-attendance.ddns.net/sgddtlangson; ssoForm=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-47-10\evidence\SATUI_002\SATUI_002__assert.png

### SATUI_004 [M01] — SSO thất bại khi mật khẩu sai (username đúng admin_A)
- Exception: page.waitForURL: Timeout 60000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/auth/login"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/dashboard"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/dashboard"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-47-10\evidence\SATUI_004\SATUI_004__fail.png

### SATUI_005 [M01] — SSO thất bại khi bỏ trống tên đăng nhập (có mật khẩu thăm dò)
- Exception: page.waitForURL: Timeout 60000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/auth/login"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/dashboard"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/dashboard"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-47-10\evidence\SATUI_005\SATUI_005__fail.png

### SATUI_006 [M01] — SSO thất bại khi bỏ trống mật khẩu (username admin_A)
- Exception: page.waitForURL: Timeout 60000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/auth/login"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/dashboard"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/dashboard"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-47-10\evidence\SATUI_006\SATUI_006__fail.png

### SATUI_007 [M01] — SSO thất bại khi tài khoản không tồn tại QA-NO-USER-UI
- Exception: page.waitForURL: Timeout 60000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/auth/login"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/dashboard"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/dashboard"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-47-10\evidence\SATUI_007\SATUI_007__fail.png

### SATUI_008 [M01] — Presence checkbox Ghi nhớ đăng nhập và link Quên mật khẩu
- Exception: page.waitForURL: Timeout 60000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/auth/login"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/dashboard"
  navigated to "https://i-attendance.ddns.net/sgddtlangson/dashboard"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-47-10\evidence\SATUI_008\SATUI_008__fail.png

## BLOCKED (gom nguyên nhân)
### cause TOOL — 1 case
SATUI_010: Không tìm thấy Đăng xuất trên UI

## PASS (ID)
SATUI_003, SATUI_011, SATUI_012, SATUI_013, SATUI_014, SATUI_015, SATUI_016, SATUI_017, SATUI_018, SATUI_019, SATUI_020

## NOT_TEST (ID)
SATUI_001, SATUI_009

## Dọn dẹp
- Prefix QA-AUTOTEST: case CRUD tự dọn sau case; sweeper cuối wave quét Trường/HS/NV nếu còn.