# Báo cáo kiểm thử — SmartAttend SATD Deep waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-16T04:06:31.130Z
- **Tài khoản:** adm***
- **Run ID:** `satd-waves-2026-12-16T04-06-30`
- **Ghi chú:** waves=all; SKIP_CLEANUP=true

- **Tiến độ:** 268 case · PASS 203 · FAIL 27 · BLOCKED 24 · NOT_TEST 14
- **SKIP_CLEANUP:** true — giữ bản ghi `QA-AUTOTEST*` trên stag để QA quan sát
- **Thời điểm:** 2026-12-16T04:06:31.653Z → 2026-12-16T04:26:13.197Z

## Theo wave
### W1 — Auth + Dashboard
PASS 17 · FAIL 17 · BLOCKED 2 · NOT_TEST 1

### W2 — Trường + Năm học/khối/lớp
PASS 47 · FAIL 2 · BLOCKED 4 · NOT_TEST 5

### W3 — Thời gian ĐD + Học sinh
PASS 50 · FAIL 4 · BLOCKED 9 · NOT_TEST 3

### W4 — Thiết bị + Khu vực
PASS 39 · FAIL 2 · BLOCKED 4 · NOT_TEST 5

### W5 — Giám sát + Báo cáo
PASS 50 · FAIL 2 · BLOCKED 4 · NOT_TEST 0

### W6 — META
PASS 0 · FAIL 0 · BLOCKED 1 · NOT_TEST 0

## FAIL
### SATD_001 [P0-1] — Mở landing — hiện Đăng nhập (local) và Đăng nhập VNeID
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_001\SATD_001__assert.png; C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_001\SATD_001__fail.png

### SATD_002 [P0-1] — Bấm Đăng nhập — mở form SSO UserNameOrEmail + Password
- page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_002\SATD_002__fail.png

### SATD_005 [P0-1] — SSO thất bại khi bỏ trống tên đăng nhập (có mật khẩu thăm dò)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_005\SATD_005__fail.png

### SATD_006 [P0-1] — SSO thất bại khi bỏ trống mật khẩu (username admin_A)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_006\SATD_006__fail.png

### SATD_007 [P0-1] — SSO thất bại khi tài khoản không tồn tại QA-NO-USER-UI
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_007\SATD_007__fail.png

### SATD_008 [P0-1] — Presence checkbox Ghi nhớ đăng nhập và link Quên mật khẩu
- presence=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_008\SATD_008__assert.png

### SATD_013 [P0-1] — SSO — nhãn UserNameOrEmail / Password có dấu * thống nhất
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_013\SATD_013__assert.png

### SATD_014 [P0-1] — SSO sai MK — thông báo lỗi tiếng Việt, không bị che
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_014\SATD_014__assert.png

### SATD_015 [P0-1] — SSO username có khoảng trắng đầu/cuối + MK đúng — trim rồi vào app hoặc báo rõ
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_015\SATD_015__assert.png

### SATD_016 [P0-1] — SSO — tick/bỏ tick Ghi nhớ đăng nhập trước khi login
- presence=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_016\SATD_016__assert.png

### SATD_019 [P0-1] — SSO — Enter trong ô Password kích hoạt Đăng nhập
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_019\SATD_019__assert.png

### SATD_020 [P0-1] — SSO username chuỗi thăm dò `<script>` / `' OR 1=1` — không vào app, không lộ stack
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_020\SATD_020__assert.png

### SATD_021 [P0-1] — SSO — nút hiện/ẩn mật khẩu nếu UI có
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_021\SATD_021__assert.png; C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_021\SATD_021__fail.png

### SATD_022 [P0-1] — Mở /dashboard khi chưa login — chuyển SSO / landing
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_022\SATD_022__assert.png

### SATD_023 [P0-1] — SSO — bấm Quên mật khẩu: mở form/trang hướng dẫn (không hoàn tất gửi mail thật)
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_023\SATD_023__assert.png

### SATD_024 [P0-1] — Sau idle lâu / xoá cookie phiên — mở /dashboard yêu cầu login lại
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_024\SATD_024__assert.png

### SATD_036 [P0-2] — Dashboard — khi không có số liệu: empty/0 rõ, không lỗi kỹ thuật
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_036\SATD_036__assert.png

### SATD_085 [P0-4] — Năm học — thêm QA-AUTOTEST-NH-* thành công rồi dọn
- không thấy QA-AUTOTEST-NH-1797394584940 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_085\SATD_085__assert.png

### SATD_086 [P0-4] — Năm học — sửa QA-AUTOTEST-NH-* rồi dọn
- pre QA-AUTOTEST-NH-1797394598316 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_086\SATD_086__fail.png

### SATD_113 [P0-5] — Thời gian điểm danh — thêm QA-AUTOTEST-CA-* thành công rồi dọn
- không thấy QA-AUTOTEST-CA-1797394804134 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_113\SATD_113__assert.png

### SATD_114 [P0-5] — Thời gian điểm danh — sửa bản ghi QA-AUTOTEST-CA-* vừa tạo trong case
- pre QA-AUTOTEST-CA-1797394817476 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_114\SATD_114__fail.png

### SATD_126 [P0-6] — Học sinh — phân trang / số dòng mỗi trang nếu UI có
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_126\SATD_126__assert.png

### SATD_142 [P0-6] — Học sinh — thêm QA-AUTOTEST-HS-* thành công rồi dọn
- không thấy QA-AUTOTEST-HS-1797394877019 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_142\SATD_142__assert.png

### SATD_180 [P0-7] — Thiết bị — thêm QA-AUTOTEST-TB-* thành công rồi dọn
- không thấy QA-AUTOTEST-TB-1797394961067 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_180\SATD_180__assert.png

### SATD_181 [P0-7] — Thiết bị — sửa bản ghi QA-AUTOTEST-TB-* vừa tạo trong case
- pre QA-AUTOTEST-TB-1797394974603 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_181\SATD_181__fail.png

### SATD_243 [P0-10] — Lịch sử ĐD — đến ngày trước từ ngày
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_243\SATD_243__assert.png

### SATD_262 [P0-11] — Điểm danh theo buổi — Calendar đóng bằng Esc hoặc click ngoài
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T04-06-30\evidence\SATD_262\SATD_262__assert.png

## BLOCKED (gom nguyên nhân)
### cause ENV — 1 case
SATD_004: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================

### cause TOOL — 1 case
SATD_018: Không tìm thấy Đăng xuất trên UI

### cause SPEC — 8 case
SATD_054: BVA thiếu ngưỡng (Q-SA-07…)
SATD_081: BVA thiếu ngưỡng (Q-SA-07…)
SATD_112: BVA thiếu ngưỡng (Q-SA-07…)
SATD_123: BVA thiếu ngưỡng (Q-SA-07…)
SATD_141: BVA thiếu ngưỡng (Q-SA-07…)
SATD_178: BVA thiếu ngưỡng (Q-SA-07…)
SATD_203: BVA thiếu ngưỡng (Q-SA-07…)
SATD_264: BVA thiếu ngưỡng (Q-SA-07…)

### cause DATA — 10 case
SATD_061: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATD_093: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATD_119: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATD_148: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATD_155: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
SATD_156: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
SATD_187: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
SATD_210: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATD_226: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
SATD_268: Thiếu file mẫu Nhập Excel đã chốt cho môi trường

### cause FEATURE — 4 case
SATD_143: Không Thêm để tạo pre
SATD_144: Không Thêm để tạo pre
SATD_239: Không Thêm mới
SATD_260: Không Thêm mới

## PASS (ID)
SATD_003, SATD_010, SATD_011, SATD_012, SATD_017, SATD_025, SATD_026, SATD_027, SATD_028, SATD_029, SATD_030, SATD_031, SATD_032, SATD_033, SATD_034, SATD_035, SATD_037, SATD_038, SATD_039, SATD_040, SATD_041, SATD_042, SATD_043, SATD_044, SATD_045, SATD_046, SATD_047, SATD_048, SATD_049, SATD_050, SATD_051, SATD_052, SATD_053, SATD_055, SATD_056, SATD_059, SATD_060, SATD_062, SATD_063, SATD_064, SATD_065, SATD_066, SATD_067, SATD_068, SATD_069, SATD_070, SATD_071, SATD_072, SATD_073, SATD_074, SATD_075, SATD_076, SATD_077, SATD_078, SATD_079, SATD_080, SATD_082, SATD_088, SATD_089, SATD_090, SATD_091, SATD_092, SATD_094, SATD_095, SATD_096, SATD_097, SATD_098, SATD_099, SATD_100, SATD_101, SATD_102, SATD_103, SATD_104, SATD_105, SATD_106, SATD_107, SATD_108, SATD_109, SATD_110, SATD_111, SATD_117, SATD_118, SATD_120, SATD_121, SATD_122, SATD_124, SATD_125, SATD_127, SATD_128, SATD_129, SATD_130, SATD_131, SATD_132, SATD_133, SATD_134, SATD_135, SATD_136, SATD_137, SATD_138, SATD_139, SATD_140, SATD_146, SATD_147, SATD_149, SATD_150, SATD_151, SATD_152, SATD_153, SATD_154, SATD_157, SATD_158, SATD_159, SATD_160, SATD_161, SATD_162, SATD_163, SATD_164, SATD_165, SATD_166, SATD_167, SATD_168, SATD_169, SATD_170, SATD_171, SATD_172, SATD_173, SATD_174, SATD_175, SATD_176, SATD_177, SATD_179, SATD_184, SATD_185, SATD_186, SATD_189, SATD_190, SATD_191, SATD_192, SATD_193, SATD_194, SATD_195, SATD_196, SATD_197, SATD_198, SATD_199, SATD_200, SATD_201, SATD_202, SATD_204, SATD_205, SATD_208, SATD_209, SATD_211, SATD_212, SATD_213, SATD_214, SATD_215, SATD_216, SATD_217, SATD_218, SATD_219, SATD_220, SATD_221, SATD_222, SATD_223, SATD_224, SATD_225, SATD_227, SATD_228, SATD_229, SATD_230, SATD_231, SATD_232, SATD_233, SATD_234, SATD_235, SATD_236, SATD_237, SATD_238, SATD_240, SATD_241, SATD_242, SATD_244, SATD_245, SATD_246, SATD_247, SATD_248, SATD_249, SATD_250, SATD_251, SATD_252, SATD_253, SATD_254, SATD_255, SATD_256, SATD_257, SATD_258, SATD_259, SATD_261, SATD_263, SATD_265, SATD_266, SATD_267

## NOT_TEST (ID)
SATD_009, SATD_057, SATD_058, SATD_083, SATD_084, SATD_087, SATD_115, SATD_116, SATD_145, SATD_182, SATD_183, SATD_188, SATD_206, SATD_207

## Dọn dẹp
- **SKIP_CLEANUP** (user): không xóa sau CRUD, không sweeper — lọc `QA-AUTOTEST` trên UI để quan sát.