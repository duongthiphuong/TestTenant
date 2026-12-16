# Báo cáo kiểm thử — SmartAttend SATUI waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-15T12:04:21.859Z
- **Tài khoản:** adm***
- **Run ID:** `satui-waves-2026-12-15T12-04-21`
- **Ghi chú:** waves=W3

- **Tiến độ:** 44 case · PASS 31 · FAIL 7 · BLOCKED 5 · NOT_TEST 1
- **Thời điểm:** 2026-12-15T12:04:22.204Z → 2026-12-15T12:08:53.047Z

## Theo wave
### W3 — Học sinh
PASS 31 · FAIL 7 · BLOCKED 5 · NOT_TEST 1

## FAIL
### SATUI_064 [M07] — Học sinh (khai báo khuôn mặt) — sửa bản ghi QA-AUTOTEST-HS-01
- pre QA-AUTOTEST-HS-1797336281190 không có trên lưới
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-21\evidence\SATUI_064\SATUI_064__fail.png

### SATUI_077 [M08] — Định danh chưa ánh xạ — Back trình duyệt sau khi ở màn không gây 5xx
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-21\evidence\SATUI_077\SATUI_077__assert.png

### SATUI_216 [M08] — Định danh chưa ánh xạ — đủ cột Ảnh/PIN/Họ tên máy/Gợi ý/Trạng thái
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-21\evidence\SATUI_216\SATUI_216__assert.png

### SATUI_220 [M08] — Định danh chưa ánh xạ — không còn dòng: empty rõ
- h1=; ok=false; sample=
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-21\evidence\SATUI_220\SATUI_220__assert.png

### SATUI_080 [M09] — Nghỉ phép, bỏ tiết — thêm QA-AUTOTEST-NP-01 thành công
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):not([type=checkbox]):not([type=radio]):not([type=hidden])').first()
    - locator resolved to <input readonly value="" type="search" id="studentIds" role="combobox" unselectable="on" autocomplete="off" aria-required="true" aria-expanded="false" aria-haspopup="listbox" aria-autocomplete="list" aria-owns="studentIds_list" aria-controls="studentIds_list" class="ant-select-selection-search-input"/>
    - fill("QA-AUTOTEST-NP-1797336381035")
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

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-21\evidence\SATUI_080\SATUI_080__fail.png

### SATUI_082 [M09] — Nghỉ phép, bỏ tiết — sửa bản ghi QA-AUTOTEST-NP-01
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):not([type=checkbox]):not([type=radio]):not([type=hidden])').first()
    - locator resolved to <input readonly value="" type="search" id="studentIds" role="combobox" unselectable="on" autocomplete="off" aria-required="true" aria-expanded="false" aria-haspopup="listbox" aria-autocomplete="list" aria-owns="studentIds_list" aria-controls="studentIds_list" class="ant-select-selection-search-input"/>
    - fill("QA-AUTOTEST-NP-1797336418353")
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

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-21\evidence\SATUI_082\SATUI_082__fail.png

### SATUI_083 [M09] — Nghỉ phép, bỏ tiết — xóa bản ghi QA-AUTOTEST-NP tạo trong case (+ confirm)
- Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):not([type=checkbox]):not([type=radio]):not([type=hidden])').first()
    - locator resolved to <input readonly value="" type="search" id="studentIds" role="combobox" unselectable="on" autocomplete="off" aria-required="true" aria-expanded="false" aria-haspopup="listbox" aria-autocomplete="list" aria-owns="studentIds_list" aria-controls="studentIds_list" class="ant-select-selection-search-input"/>
    - fill("QA-AUTOTEST-NP-1797336450860")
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

- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-04-21\evidence\SATUI_083\SATUI_083__fail.png

## BLOCKED (gom nguyên nhân)
### cause DATA — 5 case
SATUI_062: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
SATUI_067: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_068: Thiếu file mẫu Nhập Excel đã chốt cho môi trường
SATUI_070: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này
SATUI_071: ★ HW / 2 máy — lab chưa đủ điều kiện trong batch này

## PASS (ID)
SATUI_058, SATUI_059, SATUI_060, SATUI_061, SATUI_063, SATUI_065, SATUI_066, SATUI_069, SATUI_072, SATUI_073, SATUI_074, SATUI_075, SATUI_076, SATUI_217, SATUI_218, SATUI_219, SATUI_078, SATUI_079, SATUI_081, SATUI_084, SATUI_221, SATUI_222, SATUI_223, SATUI_085, SATUI_086, SATUI_087, SATUI_088, SATUI_090, SATUI_224, SATUI_225, SATUI_226

## NOT_TEST (ID)
SATUI_089

## Dọn dẹp
- Prefix QA-AUTOTEST: case CRUD tự dọn sau case; sweeper cuối wave quét Trường/HS/NV nếu còn.