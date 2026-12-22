# Báo cáo kiểm thử — SmartAttend SATUI waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-15T11:53:50.479Z
- **Tài khoản:** adm***
- **Run ID:** `satui-waves-2026-12-15T11-53-50`
- **Ghi chú:** waves=W2

- **Tiến độ:** 72 case · PASS 45 · FAIL 15 · BLOCKED 12 · NOT_TEST 0
- **Thời điểm:** 2026-12-15T11:53:50.741Z → 2026-12-15T12:04:17.025Z

## Theo wave
### W2 — Danh mục
PASS 45 · FAIL 15 · BLOCKED 12 · NOT_TEST 0

## FAIL
### SATUI_021 [M03] — Mở Trường học — H1 «Trường học» và lưới/empty
- h1=Trường học; ok=false; sample=Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớ
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_021\SATUI_021__assert.png

### SATUI_026 [M03] — Trường học — thêm thất bại khi bỏ trống field bắt buộc đầu tiên
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_026\SATUI_026__fail.png

### SATUI_032 [M03] — Trường học — Back trình duyệt sau khi ở màn không gây 5xx
- h1=Trường học; ok=false; sample=Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớ
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_032\SATUI_032__assert.png

### SATUI_247 [M03] — Trường học — cột Trạng thái hiển thị được
- h1=Trường học; ok=false; sample=Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG Trường học Năm học, khối, lớ
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_247\SATUI_247__assert.png

### SATUI_130 [M22] — Năm học, khối, lớp — thêm QA-AUTOTEST-NH-01 thành công
- không thấy QA-AUTOTEST-NH-1797335888559 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_130\SATUI_130__assert.png

### SATUI_131 [M22] — Năm học, khối, lớp — thêm thất bại khi bỏ trống field bắt buộc đầu tiên
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_131\SATUI_131__fail.png

### SATUI_132 [M22] — Năm học, khối, lớp — sửa bản ghi QA-AUTOTEST-NH-01
- pre QA-AUTOTEST-NH-1797335932762 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_132\SATUI_132__fail.png

### SATUI_140 [M22] — Năm học, khối, lớp — tab «Khối»: thêm QA-AUTOTEST-KHOI-01 nếu có nút Thêm
- không thấy QA-AUTOTEST-NH-1797336014788 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_140\SATUI_140__assert.png

### SATUI_141 [M22] — Năm học, khối, lớp — tab «Lớp»: thêm QA-AUTOTEST-LOP-01 nếu có nút Thêm
- không thấy QA-AUTOTEST-NH-1797336028025 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_141\SATUI_141__assert.png

### SATUI_145 [M23] — Thời gian điểm danh — thêm QA-AUTOTEST-CA-01 thành công
- không thấy QA-AUTOTEST-CA-1797336076745 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_145\SATUI_145__assert.png

### SATUI_146 [M23] — Thời gian điểm danh — thêm thất bại khi bỏ trống field bắt buộc đầu tiên
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_146\SATUI_146__fail.png

### SATUI_147 [M23] — Thời gian điểm danh — sửa bản ghi QA-AUTOTEST-CA-01
- pre QA-AUTOTEST-CA-1797336121052 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_147\SATUI_147__fail.png

### SATUI_156 [M24] — Lịch học, ngày nghỉ — thêm QA-AUTOTEST-LH-01 thành công
- không thấy QA-AUTOTEST-LH-1797336172669 sau Lưu
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_156\SATUI_156__assert.png

### SATUI_158 [M24] — Lịch học, ngày nghỉ — sửa bản ghi QA-AUTOTEST-LH-01
- pre QA-AUTOTEST-LH-1797336226575 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_158\SATUI_158__fail.png

### SATUI_165 [M24] — Lịch học, ngày nghỉ — tab «Lịch học trong tuần»: sửa 1 ô thăm dò rồi hoàn tác
- pre QA-AUTOTEST-LH-1797336246500 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T11-53-50\evidence\SATUI_165\SATUI_165__fail.png

## BLOCKED (gom nguyên nhân)
### cause DATA — 10 case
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

### cause ENV — 2 case
SATUI_047: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================
SATUI_157: Không tới SSO: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================

## PASS (ID)
SATUI_022, SATUI_023, SATUI_024, SATUI_025, SATUI_027, SATUI_028, SATUI_029, SATUI_248, SATUI_044, SATUI_045, SATUI_046, SATUI_048, SATUI_049, SATUI_050, SATUI_053, SATUI_054, SATUI_055, SATUI_056, SATUI_057, SATUI_211, SATUI_212, SATUI_213, SATUI_214, SATUI_215, SATUI_128, SATUI_129, SATUI_133, SATUI_134, SATUI_137, SATUI_138, SATUI_139, SATUI_142, SATUI_143, SATUI_144, SATUI_148, SATUI_149, SATUI_152, SATUI_153, SATUI_154, SATUI_155, SATUI_159, SATUI_160, SATUI_163, SATUI_164, SATUI_166

## NOT_TEST (ID)
(không)

## Dọn dẹp
- Prefix QA-AUTOTEST: case CRUD tự dọn sau case; sweeper cuối wave quét Trường/HS/NV nếu còn.