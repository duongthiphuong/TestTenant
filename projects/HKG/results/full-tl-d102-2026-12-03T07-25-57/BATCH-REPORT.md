# Full TL D-102 2026-12-03T07-25-57

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 12 · PASS 0 · FAIL 7 · BLOCKED 5

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_123 | FAIL | Người chuẩn bị chung: không thấy select chuẩn bị (D-102 → UI thiếu) |
| HKG_TLC_127 | FAIL | Người duyệt tài liệu chung: không thấy select Người duyệt tài liệu: locator.click: Element is not visible
Call log:
  - waiting for locator('.ant-form-item, .ant-drawer:visible .ant-form-item, .ant-modal:visible .ant-form-item, div').filter({ hasText: /Người duyệt tài liệu/ }).first().locator('.ant-select').first()
    - locator resolved to <div class="ant-select ant-select-outlined meeting-config-info-field css-var-r0 ant-select-css-var css-1y106cm ant-select-single ant-select-allow-clear ant-select-show-arrow ant-select-show-search">…</div>
  - attempting click action
    - scrolling into view if needed
 (D-102 → UI thiếu) |
| HKG_TLC_128 | FAIL | Người chuẩn bị chung: không thấy select chuẩn bị: locator.click: Element is not visible
Call log:
  - waiting for locator('.ant-form-item, .ant-drawer:visible .ant-form-item, .ant-modal:visible .ant-form-item, div').filter({ hasText: /chuẩn bị/ }).first().locator('.ant-select').first()
    - locator resolved to <div class="ant-select ant-select-outlined meeting-config-info-field css-var-r0 ant-select-css-var css-1y106cm ant-select-single ant-select-allow-clear ant-select-show-arrow ant-select-show-search">…</div>
  - attempting click action
    - scrolling into view if needed
 (D-102 → UI thiếu) |
| HKG_TLC_129 | BLOCKED | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-tabs-tab').filter({ hasText: /Nội dung/ }).first()
    - locator resolved to <div data-node-key="meeting-config-content" class="ant-tabs-tab ant-tabs-tab-active">…</div>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    39 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
 |
| HKG_TLC_130 | BLOCKED | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-tabs-tab').filter({ hasText: /Nội dung/ }).first()
    - locator resolved to <div data-node-key="meeting-config-content" class="ant-tabs-tab ant-tabs-tab-active">…</div>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    37 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
 |
| HKG_TLC_131 | BLOCKED | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-tabs-tab').filter({ hasText: /Nội dung/ }).first()
    - locator resolved to <div data-node-key="meeting-config-content" class="ant-tabs-tab ant-tabs-tab-active">…</div>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    40 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
 |
| HKG_TLC_132 | FAIL | Người duyệt tài liệu chung: không thấy select Người duyệt tài liệu: locator.click: Element is not visible
Call log:
  - waiting for locator('.ant-form-item, .ant-drawer:visible .ant-form-item, .ant-modal:visible .ant-form-item, div').filter({ hasText: /Người duyệt tài liệu/ }).first().locator('.ant-select').first()
    - locator resolved to <div class="ant-select ant-select-outlined meeting-config-info-field css-var-r0 ant-select-css-var css-1y106cm ant-select-single ant-select-allow-clear ant-select-show-arrow ant-select-show-search">…</div>
  - attempting click action
    - scrolling into view if needed
 (D-102 → UI thiếu) |
| HKG_TLC_133 | BLOCKED | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-tabs-tab').filter({ hasText: /Nội dung/ }).first()
    - locator resolved to <div data-node-key="meeting-config-content" class="ant-tabs-tab ant-tabs-tab-active">…</div>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    41 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
 |
| HKG_TLC_134 | FAIL | Người chuẩn bị chung: không thấy select chuẩn bị: locator.click: Element is not visible
Call log:
  - waiting for locator('.ant-form-item, .ant-drawer:visible .ant-form-item, .ant-modal:visible .ant-form-item, div').filter({ hasText: /chuẩn bị/ }).first().locator('.ant-select').first()
    - locator resolved to <div class="ant-select ant-select-outlined meeting-config-info-field css-var-r0 ant-select-css-var css-1y106cm ant-select-single ant-select-allow-clear ant-select-show-arrow ant-select-show-search">…</div>
  - attempting click action
    - scrolling into view if needed
 (D-102 → UI thiếu) |
| HKG_TLC_135 | BLOCKED | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-tabs-tab').filter({ hasText: /Nội dung/ }).first()
    - locator resolved to <div data-node-key="meeting-config-content" class="ant-tabs-tab ant-tabs-tab-active">…</div>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    38 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div class="ant-modal-wrap">…</div> from <div>…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
 |
| HKG_TLC_136 | FAIL | Người duyệt tài liệu chung: không thấy select Người duyệt tài liệu: locator.click: Element is not visible
Call log:
  - waiting for locator('.ant-form-item, .ant-drawer:visible .ant-form-item, .ant-modal:visible .ant-form-item, div').filter({ hasText: /Người duyệt tài liệu/ }).first().locator('.ant-select').first()
    - locator resolved to <div class="ant-select ant-select-outlined meeting-config-info-field css-var-r0 ant-select-css-var css-1y106cm ant-select-single ant-select-allow-clear ant-select-show-arrow ant-select-show-search">…</div>
  - attempting click action
    - scrolling into view if needed
 (D-102 → UI thiếu) |
| HKG_TLC_137 | FAIL | Đơn vị chuẩn bị «Phòng Công nghệ thông tin»: không thấy select chuẩn bị (D-102 → UI thiếu) |

## Cleanup
```json
[
  {
    "id": "f84c253a-0cb5-9e71-b94c-e744fa60b8b4",
    "title": "QA-AUTOTEST TLC_123 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "f94c253a-0e01-b3ea-0bd5-d3c319ca93ac",
    "title": "QA-AUTOTEST TLC_127 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "fa4c253a-2b3b-fa95-a4bb-b8644052ed0b",
    "title": "QA-AUTOTEST TLC_128 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "fb4c253a-1d73-c255-6583-00723989af50",
    "title": "QA-AUTOTEST TLC_129 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "fc4c253a-7049-0146-d934-deb99a034ef0",
    "title": "QA-AUTOTEST TLC_130 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "fd4c253a-8a3c-e5c9-279f-cba46a0243c0",
    "title": "QA-AUTOTEST TLC_131 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "fe4c253a-6f03-7609-530f-edd3f27273ed",
    "title": "QA-AUTOTEST TLC_132 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "ff4c253a-383d-56cb-a85b-f50aa7c68e4d",
    "title": "QA-AUTOTEST TLC_133 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "004d253a-1705-e968-48cb-94c3276a5d0f",
    "title": "QA-AUTOTEST TLC_134 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "014d253a-863d-097b-206d-a623b3e590af",
    "title": "QA-AUTOTEST TLC_135 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "024d253a-f014-87cf-0cc7-c0bd517136d9",
    "title": "QA-AUTOTEST TLC_136 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "034d253a-334f-2a95-dd52-b47a907363d1",
    "title": "QA-AUTOTEST TLC_137 202612030725",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```