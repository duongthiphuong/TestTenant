# Báo cáo kiểm thử — SmartAttend SATUI waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-15T12:12:35.052Z
- **Tài khoản:** adm***
- **Run ID:** `satui-waves-2026-12-15T12-12-34`
- **Ghi chú:** waves=W6

- **Tiến độ:** 35 case · PASS 32 · FAIL 3 · BLOCKED 0 · NOT_TEST 0
- **Thời điểm:** 2026-12-15T12:12:35.274Z → 2026-12-15T12:15:25.360Z

## Theo wave
### W6 — Báo cáo
PASS 32 · FAIL 3 · BLOCKED 0 · NOT_TEST 0

## FAIL
### SATUI_119 [M16] — Mở Hoạt động thiết bị — H1 «Hoạt động thiết bị» và lưới/empty
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-12-34\evidence\SATUI_119\SATUI_119__assert.png

### SATUI_120 [M16] — Hoạt động thiết bị — Xóa lọc / Làm mới nếu có nút
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-12-34\evidence\SATUI_120\SATUI_120__fail.png

### SATUI_121 [M16] — Hoạt động thiết bị — lọc Ngày bắt đầu / Ngày kết thúc hợp lệ
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-12-34\evidence\SATUI_121\SATUI_121__fail.png

## PASS (ID)
SATUI_103, SATUI_104, SATUI_105, SATUI_106, SATUI_107, SATUI_108, SATUI_109, SATUI_110, SATUI_235, SATUI_236, SATUI_111, SATUI_112, SATUI_113, SATUI_114, SATUI_115, SATUI_116, SATUI_117, SATUI_118, SATUI_237, SATUI_238, SATUI_122, SATUI_123, SATUI_124, SATUI_239, SATUI_240, SATUI_125, SATUI_126, SATUI_127, SATUI_241, SATUI_242, SATUI_243, SATUI_244

## NOT_TEST (ID)
(không)

## Dọn dẹp
- Prefix QA-AUTOTEST: case CRUD tự dọn sau case; sweeper cuối wave quét Trường/HS/NV nếu còn.