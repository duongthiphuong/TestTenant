# Báo cáo kiểm thử — SmartAttend SATD Deep waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-16T05:06:20.048Z
- **Tài khoản:** adm***
- **Run ID:** `satd-waves-2026-12-16T05-06-19`
- **Ghi chú:** waves=all; SKIP_CLEANUP=true

- **Tiến độ:** 268 case · PASS 197 · FAIL 27 · BLOCKED 34 · NOT_TEST 10
- **SKIP_CLEANUP:** true — giữ bản ghi `QA-AUTOTEST*` trên stag để QA quan sát
- **Thời điểm:** 2026-12-16T05:06:20.289Z → 2026-12-16T05:28:46.869Z

## Theo wave
### W1 — Auth + Dashboard
PASS 18 · FAIL 14 · BLOCKED 4 · NOT_TEST 1

### W2 — Trường + Năm học/khối/lớp
PASS 46 · FAIL 1 · BLOCKED 9 · NOT_TEST 2

### W3 — Thời gian ĐD + Học sinh
PASS 49 · FAIL 7 · BLOCKED 6 · NOT_TEST 4

### W4 — Thiết bị + Khu vực
PASS 35 · FAIL 2 · BLOCKED 10 · NOT_TEST 3

### W5 — Giám sát + Báo cáo
PASS 49 · FAIL 3 · BLOCKED 4 · NOT_TEST 0

### W6 — META
PASS 0 · FAIL 0 · BLOCKED 1 · NOT_TEST 0

## FAIL
### SATD_001 [P0-1] — Mở landing — hiện Đăng nhập (local) và Đăng nhập VNeID
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_001\SATD_001__assert.png

### SATD_002 [P0-1] — Bấm Đăng nhập — mở form SSO UserNameOrEmail + Password
- url=https://i-attendance.ddns.net/sgddtlangson/dashboard; ssoForm=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_002\SATD_002__assert.png

### SATD_004 [P0-1] — SSO thất bại khi mật khẩu sai (username đúng admin_A)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_004\SATD_004__fail.png

### SATD_008 [P0-1] — Presence checkbox Ghi nhớ đăng nhập và link Quên mật khẩu
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_008\SATD_008__assert.png; C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_008\SATD_008__fail.png

### SATD_013 [P0-1] — SSO — nhãn UserNameOrEmail / Password có dấu * thống nhất
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_013\SATD_013__assert.png

### SATD_014 [P0-1] — SSO sai MK — thông báo lỗi tiếng Việt, không bị che
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_014\SATD_014__assert.png

### SATD_015 [P0-1] — SSO username có khoảng trắng đầu/cuối + MK đúng — trim rồi vào app hoặc báo rõ
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_015\SATD_015__assert.png

### SATD_016 [P0-1] — SSO — tick/bỏ tick Ghi nhớ đăng nhập trước khi login
- presence=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_016\SATD_016__assert.png

### SATD_019 [P0-1] — SSO — Enter trong ô Password kích hoạt Đăng nhập
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_019\SATD_019__assert.png

### SATD_020 [P0-1] — SSO username chuỗi thăm dò `<script>` / `' OR 1=1` — không vào app, không lộ stack
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_020\SATD_020__assert.png

### SATD_021 [P0-1] — SSO — nút hiện/ẩn mật khẩu nếu UI có
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_021\SATD_021__assert.png

### SATD_022 [P0-1] — Mở /dashboard khi chưa login — chuyển SSO / landing
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_022\SATD_022__assert.png

### SATD_023 [P0-1] — SSO — bấm Quên mật khẩu: mở form/trang hướng dẫn (không hoàn tất gửi mail thật)
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_023\SATD_023__assert.png

### SATD_024 [P0-1] — Sau idle lâu / xoá cookie phiên — mở /dashboard yêu cầu login lại
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_024\SATD_024__assert.png

### SATD_058 [P0-3] — Trường học — hủy confirm xóa (nếu có popup) — bản ghi còn
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_058\SATD_058__fail.png

### SATD_113 [P0-5] — Thời gian điểm danh — thêm QA-AUTOTEST-CA-* thành công rồi dọn
- không thấy QA-AUTOTEST-CA-1797398426323 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_113\SATD_113__assert.png

### SATD_114 [P0-5] — Thời gian điểm danh — sửa bản ghi QA-AUTOTEST-CA-* vừa tạo trong case
- pre QA-AUTOTEST-CA-1797398439768 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_114\SATD_114__fail.png

### SATD_142 [P0-6] — Học sinh — thêm QA-AUTOTEST-HS-* thành công rồi dọn
- không thấy QA-AUTOTEST-HS-1797398499707 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_142\SATD_142__assert.png

### SATD_143 [P0-6] — Học sinh — sửa bản ghi QA-AUTOTEST-HS-* vừa tạo trong case
- pre QA-AUTOTEST-HS-1797398513075 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_143\SATD_143__fail.png

### SATD_149 [P0-6] — Học sinh — chọn Trường rồi Lớp enable và có option
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_149\SATD_149__assert.png

### SATD_150 [P0-6] — Học sinh — chưa chọn Trường thì Lớp disable / trống option
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_150\SATD_150__fail.png

### SATD_158 [P0-6] — Học sinh — cột Khuôn mặt / Trạng thái hiện trên lưới
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_158\SATD_158__assert.png

### SATD_180 [P0-7] — Thiết bị — thêm QA-AUTOTEST-TB-* thành công rồi dọn
- không thấy QA-AUTOTEST-TB-1797398637660 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_180\SATD_180__assert.png

### SATD_181 [P0-7] — Thiết bị — sửa bản ghi QA-AUTOTEST-TB-* vừa tạo trong case
- pre QA-AUTOTEST-TB-1797398651094 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_181\SATD_181__fail.png

### SATD_228 [P0-10] — Lịch sử điểm danh — phân trang / số dòng mỗi trang nếu UI có
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_228\SATD_228__assert.png

### SATD_229 [P0-10] — Lịch sử điểm danh — click tiêu đề cột sắp xếp (nếu UI có)
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_229\SATD_229__fail.png

### SATD_257 [P0-11] — Điểm danh theo buổi — Xóa lọc trả danh sách không lọc
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satd-waves-2026-12-16T05-06-19\evidence\SATD_257\SATD_257__fail.png

## BLOCKED (gom nguyên nhân)
### cause ENV — 3 case
SATD_005: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
SATD_006: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
SATD_007: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================

### cause TOOL — 3 case
SATD_018: Không tìm thấy Đăng xuất trên UI
SATD_092: Không bắt được download — nút có thể khác tên hoặc cần chọn phạm vi
SATD_209: Không bắt được download — nút có thể khác tên hoặc cần chọn phạm vi

### cause SPEC — 9 case
SATD_054: BVA/ngưỡng thiếu (Q-SA-07…11) — ghi nhận PENDING
SATD_081: BVA/ngưỡng thiếu (Q-SA-07…11) — ghi nhận PENDING
SATD_112: BVA/ngưỡng thiếu (Q-SA-07…11) — ghi nhận PENDING
SATD_120: BVA/ngưỡng thiếu (Q-SA-07…11) — ghi nhận PENDING
SATD_123: BVA/ngưỡng thiếu (Q-SA-07…11) — ghi nhận PENDING
SATD_141: BVA/ngưỡng thiếu (Q-SA-07…11) — ghi nhận PENDING
SATD_178: BVA/ngưỡng thiếu (Q-SA-07…11) — ghi nhận PENDING
SATD_203: BVA/ngưỡng thiếu (Q-SA-07…11) — ghi nhận PENDING
SATD_264: BVA/ngưỡng thiếu (Q-SA-07…11) — ghi nhận PENDING

### cause FEATURE — 14 case
SATD_057: Không Thêm để tạo pre
SATD_077: Không Thêm mới
SATD_078: Không Thêm mới
SATD_085: Không Thêm mới
SATD_086: Không Thêm để tạo pre
SATD_087: Không Thêm để tạo pre
SATD_199: Không Thêm mới
SATD_200: Không Thêm mới
SATD_204: Không Thêm mới
SATD_205: Không Thêm để tạo pre
SATD_206: Không Thêm để tạo pre
SATD_207: Không Thêm để tạo pre
SATD_239: Không Thêm mới
SATD_260: Không Thêm mới

### cause DATA — 5 case
SATD_155: ★ HW / máy lab — chưa đủ điều kiện trong batch này
SATD_156: ★ HW / máy lab — chưa đủ điều kiện trong batch này
SATD_187: ★ HW / máy lab — chưa đủ điều kiện trong batch này
SATD_226: ★ HW / máy lab — chưa đủ điều kiện trong batch này
SATD_268: Thiếu file mẫu Nhập Excel đã chốt (Q-UI-02)

## PASS (ID)
SATD_003, SATD_010, SATD_011, SATD_012, SATD_017, SATD_025, SATD_026, SATD_027, SATD_028, SATD_029, SATD_030, SATD_031, SATD_032, SATD_033, SATD_034, SATD_035, SATD_036, SATD_037, SATD_038, SATD_039, SATD_040, SATD_041, SATD_042, SATD_043, SATD_044, SATD_045, SATD_046, SATD_047, SATD_048, SATD_049, SATD_050, SATD_051, SATD_052, SATD_053, SATD_055, SATD_056, SATD_059, SATD_060, SATD_061, SATD_062, SATD_063, SATD_064, SATD_065, SATD_066, SATD_067, SATD_068, SATD_069, SATD_070, SATD_071, SATD_072, SATD_073, SATD_074, SATD_075, SATD_076, SATD_079, SATD_080, SATD_082, SATD_088, SATD_089, SATD_090, SATD_091, SATD_093, SATD_094, SATD_095, SATD_096, SATD_097, SATD_098, SATD_099, SATD_100, SATD_101, SATD_102, SATD_103, SATD_104, SATD_105, SATD_106, SATD_107, SATD_108, SATD_109, SATD_110, SATD_111, SATD_117, SATD_118, SATD_119, SATD_121, SATD_122, SATD_124, SATD_125, SATD_126, SATD_127, SATD_128, SATD_129, SATD_130, SATD_131, SATD_132, SATD_133, SATD_134, SATD_135, SATD_136, SATD_137, SATD_138, SATD_139, SATD_140, SATD_146, SATD_147, SATD_148, SATD_151, SATD_152, SATD_153, SATD_154, SATD_157, SATD_159, SATD_160, SATD_161, SATD_162, SATD_163, SATD_164, SATD_165, SATD_166, SATD_167, SATD_168, SATD_169, SATD_170, SATD_171, SATD_172, SATD_173, SATD_174, SATD_175, SATD_176, SATD_177, SATD_179, SATD_184, SATD_185, SATD_186, SATD_189, SATD_190, SATD_191, SATD_192, SATD_193, SATD_194, SATD_195, SATD_196, SATD_197, SATD_198, SATD_201, SATD_202, SATD_208, SATD_210, SATD_211, SATD_212, SATD_213, SATD_214, SATD_215, SATD_216, SATD_217, SATD_218, SATD_219, SATD_220, SATD_221, SATD_222, SATD_223, SATD_224, SATD_225, SATD_227, SATD_230, SATD_231, SATD_232, SATD_233, SATD_234, SATD_235, SATD_236, SATD_237, SATD_238, SATD_240, SATD_241, SATD_242, SATD_243, SATD_244, SATD_245, SATD_246, SATD_247, SATD_248, SATD_249, SATD_250, SATD_251, SATD_252, SATD_253, SATD_254, SATD_255, SATD_256, SATD_258, SATD_259, SATD_261, SATD_262, SATD_263, SATD_265, SATD_266, SATD_267

## NOT_TEST (ID)
SATD_009, SATD_083, SATD_084, SATD_115, SATD_116, SATD_144, SATD_145, SATD_182, SATD_183, SATD_188

## Dọn dẹp
- **SKIP_CLEANUP** (user): không xóa sau CRUD, không sweeper — lọc `QA-AUTOTEST` trên UI để quan sát.