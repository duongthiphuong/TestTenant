# Smoke TL D-102 2026-11-18T10-43-35

- URL: https://imeeting.ddns.net
- Alias: admin_A (docs/account.md)
- Bundle: https://imeeting.ddns.net/assets/app-DYkYsf_I.js
- Self-test: ĐẠT 29/29

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_103 | PASS | Có Tài liệu chung, không chủ đề, có Đồng bộ |
| HKG_TLC_121 | PASS | Không thấy chủ đề/hạn/công khai/chuẩn bị sau CB |
| HKG_TLT_110 | PASS | Không có nút xóa trên nhóm gốc |
| HKG_TLT_111 | BLOCKED | locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal input, .ant-drawer input, input[placeholder*="tên" i]').last()
    - locator resolved to <input readonly value="" disabled id=":r5d:" type="text" role="combobox" aria-expanded="false" aria-haspopup="listbox" class="ant-select-input" aria-autocomplete="list" autocomplete="new-password"/>
    - fill("QA-AUTOTEST TLT_111 202611181043 Mat")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not enabled
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not enabled
    - retrying fill action
      - waiting 100ms
    54 × waiting for element to be visible, enabled and editable
       - element is not enabled
     - retrying fill action
       - waiting 500ms
 |
| HKG_TLC_117 | PASS | Thấy control người duyệt trên tab/cfg nhóm |

## Cleanup
```json
[]
```