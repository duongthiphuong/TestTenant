# Full TL D-102 2026-12-03T04-15-39

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 6 · PASS 2 · FAIL 0 · BLOCKED 4

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_115 | PASS | File Đã duyệt trong nhóm gốc |
| HKG_TLC_118 | BLOCKED | TOOL: form nội dung không có ô Tiêu đề editable |
| HKG_TLC_119 | BLOCKED | TOOL: form nội dung không có ô Tiêu đề editable |
| HKG_TLT_108 | PASS | File vào nhóm gốc |
| HKG_TLT_128 | BLOCKED | TOOL: form nội dung không có ô Tiêu đề editable |
| HKG_TLC_116 | BLOCKED | Cần upload đa vai trò thanh_vien + chu_tri · locator.click: Element is not visible
Call log:
  - waiting for locator('.ant-form-item, .ant-drawer:visible .ant-form-item, .ant-modal:visible .ant-form-item, div').filter({ hasText: /Cá nhân\/ Đơn vị chuẩn bị/chuẩn bị/ }).first().locator('.ant-select').first()
    - locator resolved to <div class="ant-select ant-select-outlined meeting-config-info-field css-var-r0 ant-select-css-var css-1y106cm ant-select-single ant-select-allow-clear ant-select-show-arrow ant-select-show-search">…</div>
  - attempting click action
    - scrolling into view if needed
 |

## Cleanup
```json
[
  {
    "id": "4a4c253a-127d-a292-0adc-04c81cad4633",
    "title": "QA-AUTOTEST TLC_115 202612030415",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204",
      "deletes:403",
      "cancel:403",
      "deletes:403",
      "deletes:403",
      "cancel:403",
      "deletes:403"
    ],
    "left": 1
  },
  {
    "id": "4b4c253a-ae30-5e63-3178-dee9b221696f",
    "title": "QA-AUTOTEST TLC_118 202612030415",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204",
      "deletes:403",
      "cancel:403",
      "deletes:403",
      "deletes:403",
      "cancel:403",
      "deletes:403"
    ],
    "left": 1
  },
  {
    "id": "4c4c253a-7d09-d1e1-d0eb-9edd66775c3d",
    "title": "QA-AUTOTEST TLC_119 202612030415",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204",
      "deletes:403",
      "cancel:403",
      "deletes:403",
      "deletes:403",
      "cancel:403",
      "deletes:403"
    ],
    "left": 0
  },
  {
    "id": "4c4c253a-db82-444a-ca6b-9ea35bc394a0",
    "title": "QA-AUTOTEST TLT_108 202612030415",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "4d4c253a-bb29-5505-b810-342a5b4e743c",
    "title": "QA-AUTOTEST TLT_128 202612030415",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204",
      "deletes:403",
      "cancel:403",
      "deletes:403",
      "deletes:403",
      "cancel:403",
      "deletes:403"
    ],
    "left": 1
  },
  {
    "residual": true,
    "title": "QA-AUTOTEST TLT_128 202612030415",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```