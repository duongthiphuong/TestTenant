# Báo cáo kiểm thử — SmartAttend SATUI waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-15T17:32:46.289Z
- **Tài khoản:** adm***
- **Run ID:** `satui-waves-2026-12-15T17-32-45`
- **Ghi chú:** waves=all

- **Tiến độ:** 263 case · PASS 204 · FAIL 25 · BLOCKED 32 · NOT_TEST 2
- **Thời điểm:** 2026-12-15T17:32:47.482Z → 2026-12-15T17:55:43.554Z

## Theo wave
### W1 — Auth + Dashboard
PASS 12 · FAIL 4 · BLOCKED 3 · NOT_TEST 1

### W2 — Danh mục
PASS 53 · FAIL 9 · BLOCKED 10 · NOT_TEST 0

### W3 — Học sinh
PASS 33 · FAIL 5 · BLOCKED 5 · NOT_TEST 1

### W4 — Nhân viên
PASS 7 · FAIL 3 · BLOCKED 5 · NOT_TEST 0

### W5 — Thiết bị + Giám sát
PASS 47 · FAIL 1 · BLOCKED 5 · NOT_TEST 0

### W6 — Báo cáo
PASS 34 · FAIL 1 · BLOCKED 0 · NOT_TEST 0

### W7 — Kết nối + Meta + Trợ giúp
PASS 18 · FAIL 2 · BLOCKED 4 · NOT_TEST 0

## FAIL
### SATUI_001 [M01] — Mở landing SmartAttend — hiện Đăng nhập và Đăng nhập VNeID
- landing has login=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_001\SATUI_001__assert.png

### SATUI_002 [M01] — Bấm Đăng nhập — mở form SSO local (UserNameOrEmail + Password)
- url=https://i-attendance.ddns.net/sgddtlangson/dashboard; ssoForm=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_002\SATUI_002__assert.png

### SATUI_004 [M01] — SSO thất bại khi mật khẩu sai (username đúng admin_A)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_004\SATUI_004__fail.png

### SATUI_008 [M01] — Presence checkbox Ghi nhớ đăng nhập và link Quên mật khẩu
- presence=false
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_008\SATUI_008__assert.png

### SATUI_130 [M22] — Năm học, khối, lớp — thêm QA-AUTOTEST-NH-01 thành công
- không thấy QA-AUTOTEST-NH-1797356358120 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_130\SATUI_130__assert.png

### SATUI_132 [M22] — Năm học, khối, lớp — sửa bản ghi QA-AUTOTEST-NH-01
- pre QA-AUTOTEST-NH-1797356376402 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_132\SATUI_132__fail.png

### SATUI_140 [M22] — Năm học, khối, lớp — tab «Khối»: thêm QA-AUTOTEST-KHOI-01 nếu có nút Thêm
- không thấy QA-AUTOTEST-NH-1797356458472 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_140\SATUI_140__assert.png

### SATUI_141 [M22] — Năm học, khối, lớp — tab «Lớp»: thêm QA-AUTOTEST-LOP-01 nếu có nút Thêm
- không thấy QA-AUTOTEST-NH-1797356471854 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_141\SATUI_141__assert.png

### SATUI_145 [M23] — Thời gian điểm danh — thêm QA-AUTOTEST-CA-01 thành công
- không thấy QA-AUTOTEST-CA-1797356520362 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_145\SATUI_145__assert.png

### SATUI_147 [M23] — Thời gian điểm danh — sửa bản ghi QA-AUTOTEST-CA-01
- pre QA-AUTOTEST-CA-1797356538716 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_147\SATUI_147__fail.png

### SATUI_156 [M24] — Lịch học, ngày nghỉ — thêm QA-AUTOTEST-LH-01 thành công
- không thấy QA-AUTOTEST-LH-1797356590846 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_156\SATUI_156__assert.png

### SATUI_158 [M24] — Lịch học, ngày nghỉ — sửa bản ghi QA-AUTOTEST-LH-01
- pre QA-AUTOTEST-LH-1797356609101 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_158\SATUI_158__fail.png

### SATUI_165 [M24] — Lịch học, ngày nghỉ — tab «Lịch học trong tuần»: sửa 1 ô thăm dò rồi hoàn tác
- pre QA-AUTOTEST-LH-1797356629230 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_165\SATUI_165__fail.png

### SATUI_064 [M07] — Học sinh (khai báo khuôn mặt) — sửa bản ghi QA-AUTOTEST-HS-01
- pre QA-AUTOTEST-HS-1797356652667 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_064\SATUI_064__fail.png

### SATUI_077 [M08] — Định danh chưa ánh xạ — Back trình duyệt sau khi ở màn không gây 5xx
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_077\SATUI_077__assert.png

### SATUI_080 [M09] — Nghỉ phép, bỏ tiết — thêm QA-AUTOTEST-NP-01 thành công
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):not([type=checkbox]):not([type=radio]):not([type=hidden])').first()
    - locator resolved to <input readonly value="" type="search" id="studentIds" role="combobox" unselectable="on" autocomplete="off" aria-required="true" aria-expanded="false" aria-haspopup="listbox" aria-autocomplete="list" aria-owns="studentIds_list" aria-controls="studentIds_list" class="ant-select-selection-search-input"/>
    - fill("QA-AUTOTEST-NP-1797356751483")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
      - waiting 100ms
    59 × waiting for element to be visible, enabled and editable
       - element is not editable
     - retrying fill action
       - waiting 500ms

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_080\SATUI_080__fail.png

### SATUI_082 [M09] — Nghỉ phép, bỏ tiết — sửa bản ghi QA-AUTOTEST-NP-01
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):not([type=checkbox]):not([type=radio]):not([type=hidden])').first()
    - locator resolved to <input readonly value="" type="search" id="studentIds" role="combobox" unselectable="on" autocomplete="off" aria-required="true" aria-expanded="false" aria-haspopup="listbox" aria-autocomplete="list" aria-owns="studentIds_list" aria-controls="studentIds_list" class="ant-select-selection-search-input"/>
    - fill("QA-AUTOTEST-NP-1797356788661")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
      - waiting 100ms
    59 × waiting for element to be visible, enabled and editable
       - element is not editable
     - retrying fill action
       - waiting 500ms

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_082\SATUI_082__fail.png

### SATUI_083 [M09] — Nghỉ phép, bỏ tiết — xóa bản ghi QA-AUTOTEST-NP tạo trong case (+ confirm)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):not([type=checkbox]):not([type=radio]):not([type=hidden])').first()
    - locator resolved to <input readonly value="" type="search" id="studentIds" role="combobox" unselectable="on" autocomplete="off" aria-required="true" aria-expanded="false" aria-haspopup="listbox" aria-autocomplete="list" aria-owns="studentIds_list" aria-controls="studentIds_list" class="ant-select-selection-search-input"/>
    - fill("QA-AUTOTEST-NP-1797356821023")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
      - waiting 100ms
    59 × waiting for element to be visible, enabled and editable
       - element is not editable
     - retrying fill action
       - waiting 500ms

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_083\SATUI_083__fail.png

### SATUI_167 [M25] — Mở Nhân viên — H1 «Nhân viên» và lưới/empty
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_167\SATUI_167__fail.png

### SATUI_173 [M25] — Nhân viên — sửa bản ghi QA-AUTOTEST-NV-01
- pre QA-AUTOTEST-NV-1797356955716 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_173\SATUI_173__fail.png

### SATUI_181 [M25] — Nhân viên — Back trình duyệt sau khi ở màn không gây 5xx
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_181\SATUI_181__assert.png

### SATUI_039 [M04] — Thiết bị — sửa bản ghi QA-AUTOTEST-TB-01
- pre QA-AUTOTEST-TB-1797356988847 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_039\SATUI_039__fail.png

### SATUI_106 [M14] — Lịch sử điểm danh — Xóa lọc trả lại danh sách không lọc
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_106\SATUI_106__fail.png

### SATUI_195 [M18] — Mở Sao lưu, khôi phục — đủ nút tải/chọn file
- Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_195\SATUI_195__fail.png

### SATUI_185 [M26] — Các kết nối — thêm thất bại khi bỏ trống field bắt buộc đầu tiên
- validation errs=[]
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T17-32-45\evidence\SATUI_185\SATUI_185__assert.png

## BLOCKED (gom nguyên nhân)
### cause ENV — 3 case
SATUI_005: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
SATUI_006: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
SATUI_007: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================

### cause DATA — 27 case
SATUI_030: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_031: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_051: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_052: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_135: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_136: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_150: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_151: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_161: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_162: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_062: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
SATUI_067: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_068: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_070: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
SATUI_071: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
… và 12 case nữa

### cause FEATURE — 1 case
SATUI_192: Không Thêm mới

### cause TOOL — 1 case
SATUI_259: không có screens-meta M21

## PASS (ID)
SATUI_003, SATUI_010, SATUI_011, SATUI_012, SATUI_013, SATUI_014, SATUI_015, SATUI_016, SATUI_017, SATUI_018, SATUI_019, SATUI_020, SATUI_021, SATUI_022, SATUI_023, SATUI_024, SATUI_025, SATUI_026, SATUI_027, SATUI_028, SATUI_029, SATUI_032, SATUI_247, SATUI_248, SATUI_044, SATUI_045, SATUI_046, SATUI_047, SATUI_048, SATUI_049, SATUI_050, SATUI_053, SATUI_054, SATUI_055, SATUI_056, SATUI_057, SATUI_211, SATUI_212, SATUI_213, SATUI_214, SATUI_215, SATUI_128, SATUI_129, SATUI_131, SATUI_133, SATUI_134, SATUI_137, SATUI_138, SATUI_139, SATUI_142, SATUI_143, SATUI_144, SATUI_146, SATUI_148, SATUI_149, SATUI_152, SATUI_153, SATUI_154, SATUI_155, SATUI_157, SATUI_159, SATUI_160, SATUI_163, SATUI_164, SATUI_166, SATUI_058, SATUI_059, SATUI_060, SATUI_061, SATUI_063, SATUI_065, SATUI_066, SATUI_069, SATUI_072, SATUI_073, SATUI_074, SATUI_075, SATUI_076, SATUI_216, SATUI_217, SATUI_218, SATUI_219, SATUI_220, SATUI_078, SATUI_079, SATUI_081, SATUI_084, SATUI_221, SATUI_222, SATUI_223, SATUI_085, SATUI_086, SATUI_087, SATUI_088, SATUI_090, SATUI_224, SATUI_225, SATUI_226, SATUI_168, SATUI_169, SATUI_170, SATUI_172, SATUI_174, SATUI_175, SATUI_180, SATUI_033, SATUI_034, SATUI_035, SATUI_036, SATUI_038, SATUI_040, SATUI_041, SATUI_043, SATUI_245, SATUI_246, SATUI_091, SATUI_092, SATUI_093, SATUI_094, SATUI_095, SATUI_096, SATUI_098, SATUI_227, SATUI_228, SATUI_229, SATUI_230, SATUI_099, SATUI_100, SATUI_101, SATUI_102, SATUI_231, SATUI_232, SATUI_233, SATUI_234, SATUI_190, SATUI_191, SATUI_193, SATUI_194, SATUI_249, SATUI_250, SATUI_251, SATUI_252, SATUI_253, SATUI_203, SATUI_204, SATUI_206, SATUI_207, SATUI_208, SATUI_254, SATUI_255, SATUI_256, SATUI_257, SATUI_103, SATUI_104, SATUI_105, SATUI_107, SATUI_108, SATUI_109, SATUI_110, SATUI_235, SATUI_236, SATUI_111, SATUI_112, SATUI_113, SATUI_114, SATUI_115, SATUI_116, SATUI_117, SATUI_118, SATUI_237, SATUI_238, SATUI_119, SATUI_120, SATUI_121, SATUI_122, SATUI_123, SATUI_124, SATUI_239, SATUI_240, SATUI_125, SATUI_126, SATUI_127, SATUI_241, SATUI_242, SATUI_243, SATUI_244, SATUI_196, SATUI_197, SATUI_198, SATUI_199, SATUI_200, SATUI_201, SATUI_202, SATUI_209, SATUI_210, SATUI_258, SATUI_182, SATUI_183, SATUI_188, SATUI_189, SATUI_260, SATUI_261, SATUI_262, SATUI_263

## NOT_TEST (ID)
SATUI_009, SATUI_089

## Dọn dẹp
- Prefix QA-AUTOTEST: case CRUD tự dọn sau case; sweeper cuối wave quét Trường/HS/NV nếu còn.