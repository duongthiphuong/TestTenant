# Smoke TL D-102 2026-11-18T10-36-13

- URL: https://imeeting.ddns.net
- Alias: admin_A (docs/account.md)
- Bundle: https://imeeting.ddns.net/assets/app-C_vlHzy9.js
- Self-test: ĐẠT 29/29

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_103 | BLOCKED | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last()
    - locator resolved to <button id="Lưu" type="button" class="ant-btn css-1y106cm css-var-r0 ant-btn-default ant-btn-color-primary ant-btn-variant-filled">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap ant-modal-centered">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="ant-modal-wrap ant-modal-centered">…</div> from <div>…</div> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    46 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div class="ant-modal-wrap ant-modal-centered">…</div> from <div>…</div> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms
 |
| HKG_TLC_121 | PASS | Không thấy chủ đề/hạn/công khai/chuẩn bị sau CB |
| HKG_TLT_110 | BLOCKED | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first()
 |
| HKG_TLT_111 | BLOCKED | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first()
 |
| HKG_TLC_117 | BLOCKED | locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first()
 |

## Cleanup
```json
[]
```