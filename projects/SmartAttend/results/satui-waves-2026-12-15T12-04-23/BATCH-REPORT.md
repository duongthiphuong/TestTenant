# Báo cáo kiểm thử — SmartAttend SATUI waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-15T12:04:24.194Z
- **Tài khoản:** adm***
- **Run ID:** `satui-waves-2026-12-15T12-04-23`
- **Ghi chú:** waves=W1

- **Tiến độ:** 20 case · PASS 12 · FAIL 5 · BLOCKED 2 · NOT_TEST 1
- **Thời điểm:** 2026-12-15T12:04:24.452Z → 2026-12-15T12:07:30.235Z

## Theo wave
### W1 — Auth + Dashboard
PASS 12 · FAIL 5 · BLOCKED 2 · NOT_TEST 1

## FAIL
### SATUI_001 [M01] — Mở landing SmartAttend — hiện Đăng nhập và Đăng nhập VNeID
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-23\evidence\SATUI_001\SATUI_001__assert.png

### SATUI_002 [M01] — Bấm Đăng nhập — mở form SSO local (UserNameOrEmail + Password)
- url=https://i-attendance.ddns.net/sgddtlangson/dashboard; ssoForm=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-23\evidence\SATUI_002\SATUI_002__assert.png

### SATUI_004 [M01] — SSO thất bại khi mật khẩu sai (username đúng admin_A)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-23\evidence\SATUI_004\SATUI_004__fail.png

### SATUI_005 [M01] — SSO thất bại khi bỏ trống tên đăng nhập (có mật khẩu thăm dò)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-23\evidence\SATUI_005\SATUI_005__fail.png

### SATUI_008 [M01] — Presence checkbox Ghi nhớ đăng nhập và link Quên mật khẩu
- presence=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-23\evidence\SATUI_008\SATUI_008__assert.png

## BLOCKED (gom nguyên nhân)
### cause ENV — 2 case
SATUI_006: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
SATUI_007: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================

## PASS (ID)
SATUI_003, SATUI_010, SATUI_011, SATUI_012, SATUI_013, SATUI_014, SATUI_015, SATUI_016, SATUI_017, SATUI_018, SATUI_019, SATUI_020

## NOT_TEST (ID)
SATUI_009

## Dọn dẹp
- Prefix QA-AUTOTEST: case CRUD tự dọn sau case; sweeper cuối wave quét Trường/HS/NV nếu còn.