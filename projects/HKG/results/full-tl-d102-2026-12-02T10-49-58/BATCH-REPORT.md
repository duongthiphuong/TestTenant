# Full TL D-102 2026-12-02T10-49-58

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-CSnCzPtx.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 12 · PASS 2 · FAIL 2 · BLOCKED 8

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_103 | FAIL | Tài liệu chung, mở được Cấu hình nhóm, Đồng bộ trong Cấu hình |
| HKG_TLC_115 | BLOCKED | Thiếu fixture C:\Users\menhd\Downloads\Phuong_QC\TestTenant\shared\upload-fixtures\data\valid\valid_pdf_1KB.pdf |
| HKG_TLC_117 | PASS | Thấy ô người duyệt; khóa=null |
| HKG_TLC_118 | BLOCKED | Thiếu fixture PDF |
| HKG_TLC_119 | BLOCKED | Thiếu fixture PDF |
| HKG_TLC_121 | PASS | Không thấy chủ đề/hạn/công khai/chuẩn bị sau CB |
| HKG_TLC_138 | BLOCKED | locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-drawer input:visible, .ant-modal input:visible, [class*="drawer"] input:visible').or(locator('label, .ant-form-item-label').filter({ hasText: /Tên nhóm/ }).locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]//input')).or(locator('input[placeholder*="tên" i], input[placeholder*="Tên"]')).first()
    - locator resolved to <input value="" type="text" class="ant-input css-1y106cm" placeholder="Tìm kiếm theo tên giấy mời..."/>
    - fill("")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not visible
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not visible
    - retrying fill action
      - waiting 100ms
    53 × waiting for element to be visible, enabled and editable
       - element is not visible
     - retrying fill action
       - waiting 500ms
 |
| HKG_TLT_108 | BLOCKED | locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last()
 |
| HKG_TLT_109 | BLOCKED | locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last()
 |
| HKG_TLT_110 | FAIL | Không thấy nhãn |
| HKG_TLT_111 | BLOCKED | locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-drawer input:visible, .ant-modal input:visible, [class*="drawer"] input:visible').or(locator('label, .ant-form-item-label').filter({ hasText: /Tên nhóm/ }).locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]//input')).or(locator('input[placeholder*="tên" i], input[placeholder*="Tên"]')).first()
    - locator resolved to <input value="" type="text" class="ant-input css-1y106cm" placeholder="Tìm kiếm theo tên giấy mời..."/>
    - fill("")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not visible
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not visible
    - retrying fill action
      - waiting 100ms
    53 × waiting for element to be visible, enabled and editable
       - element is not visible
     - retrying fill action
       - waiting 500ms
 |
| HKG_TLC_116 | BLOCKED | Cần upload đa vai trò thanh_vien + chu_tri · locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-form-item, div').filter({ hasText: /Cá nhân\/ Đơn vị chuẩn bị/chuẩn bị/ }).first().locator('.ant-select').first()
    - locator resolved to <div class="ant-select ant-select-outlined meeting-config-info-field css-var-r0 ant-select-css-var css-1y106cm ant-select-single ant-select-show-arrow ant-select-show-search">…</div>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
      - waiting 100ms
    51 × waiting for element to be visible, enabled and stable
       - element is not visible
     - retrying click action
       - waiting 500ms
 |

## Cleanup
```json
[]
```