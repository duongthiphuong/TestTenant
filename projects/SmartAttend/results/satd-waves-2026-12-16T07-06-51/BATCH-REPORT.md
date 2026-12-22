# Báo cáo kiểm thử — SmartAttend SATD Deep waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `056e129` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-16T07:06:52.120Z
- **Tài khoản:** adm***
- **Run ID:** `satd-waves-2026-12-16T07-06-51`
- **Ghi chú:** waves=W1; SKIP_CLEANUP=true

- **Tiến độ:** 20 case · PASS 4 · FAIL 14 · BLOCKED 1 · NOT_TEST 1
- **SKIP_CLEANUP:** true — giữ bản ghi `QA-AUTOTEST*` trên stag để QA quan sát
- **Thời điểm:** 2026-12-16T07:06:53.154Z → 2026-12-16T07:11:09.430Z

## Theo wave
### W1 — Auth + Dashboard
PASS 4 · FAIL 14 · BLOCKED 1 · NOT_TEST 1

## FAIL
### SATD_001 [P0-1] — Mở landing — hiện Đăng nhập (local) và Đăng nhập VNeID
- landing url=https://i-attendance.ddns.net/sgddtlangson; hasĐăngNhập=false; VNeID hint=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_001\SATD_001__assert.png

### SATD_002 [P0-1] — Bấm Đăng nhập — mở form SSO UserNameOrEmail + Password
- url=https://i-attendance.ddns.net/sgddtlangson/dashboard; authserver-qctech=false; form=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_002\SATD_002__assert.png

### SATD_004 [P0-1] — SSO thất bại khi mật khẩu sai (username đúng admin_A)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_004\SATD_004__fail.png

### SATD_005 [P0-1] — SSO thất bại khi bỏ trống tên đăng nhập (có mật khẩu thăm dò)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_005\SATD_005__fail.png

### SATD_006 [P0-1] — SSO thất bại khi bỏ trống mật khẩu (username admin_A)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_006\SATD_006__fail.png

### SATD_007 [P0-1] — SSO thất bại khi tài khoản không tồn tại QA-NO-USER-UI
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_007\SATD_007__fail.png

### SATD_010 [P0-1] — Đăng xuất từ app — về trạng thái chưa xác thực
- Exception: Landing không có nút «Đăng nhập» (local)
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_010\SATD_010__fail.png

### SATD_013 [P0-1] — SSO — nhãn UserNameOrEmail / Password có dấu * thống nhất
- Exception: Landing không có nút «Đăng nhập» (local)
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_013\SATD_013__fail.png

### SATD_014 [P0-1] — SSO sai MK — thông báo lỗi tiếng Việt, không bị che
- Exception: Landing không có nút «Đăng nhập» (local)
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_014\SATD_014__fail.png

### SATD_015 [P0-1] — SSO username có khoảng trắng đầu/cuối + MK đúng — trim rồi vào app hoặc báo rõ
- Exception: Landing không có nút «Đăng nhập» (local)
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_015\SATD_015__fail.png

### SATD_016 [P0-1] — SSO — tick/bỏ tick Ghi nhớ đăng nhập trước khi login
- Exception: Landing không có nút «Đăng nhập» (local)
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_016\SATD_016__fail.png

### SATD_018 [P0-1] — Sau Đăng xuất — Back hoặc gọi lại /dashboard không vào app
- Exception: Landing không có nút «Đăng nhập» (local)
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_018\SATD_018__assert.png; C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_018\SATD_018__fail.png

### SATD_019 [P0-1] — SSO — Enter trong ô Password kích hoạt Đăng nhập
- landing url=https://i-attendance.ddns.net/sgddtlangson; hasĐăngNhập=false; VNeID hint=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_019\SATD_019__assert.png

### SATD_020 [P0-1] — SSO username chuỗi thăm dò `<script>` / `' OR 1=1` — không vào app, không lộ stack
- landing url=https://i-attendance.ddns.net/sgddtlangson; hasĐăngNhập=false; VNeID hint=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T07-06-51\evidence\SATD_020\SATD_020__assert.png

## BLOCKED (gom nguyên nhân)
### cause ENV — 1 case
SATD_008: Landing không có nút «Đăng nhập» (local)

## PASS (ID)
SATD_003, SATD_011, SATD_012, SATD_017

## NOT_TEST (ID)
SATD_009

## Dọn dẹp
- **SKIP_CLEANUP** (user): không xóa sau CRUD, không sweeper — lọc `QA-AUTOTEST` trên UI để quan sát.