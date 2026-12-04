# Full TL D-102 2026-12-03T03-44-30

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 6 · PASS 0 · FAIL 0 · BLOCKED 6

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_115 | BLOCKED | Không lưu được phiên để đọc trạng thái file |
| HKG_TLC_118 | BLOCKED | Không lưu phiên |
| HKG_TLC_119 | BLOCKED | locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal input:visible, .ant-drawer input:visible, [role=dialog]:visible input:visible').first()
    - locator resolved to <input readonly size="12" autocomplete="off" value="03/12/2026" aria-invalid="false" placeholder="dd/mm/yyyy" id="frome44d5111-0661-35c1-12dd-5236719eef8e"/>
    - fill("ND1 QA")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
      - waiting 100ms
    52 × waiting for element to be visible, enabled and editable
       - element is not editable
     - retrying fill action
       - waiting 500ms
 |
| HKG_TLT_108 | BLOCKED | Không lưu phiên |
| HKG_TLT_128 | BLOCKED | locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal input:visible, .ant-drawer input:visible, [role=dialog]:visible input:visible').first()
    - locator resolved to <input readonly size="12" autocomplete="off" value="03/12/2026" aria-invalid="false" placeholder="dd/mm/yyyy" id="from980e0018-af06-cdb8-ae10-a5a492de64fb"/>
    - fill("ND1 QA")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
      - waiting 100ms
    52 × waiting for element to be visible, enabled and editable
       - element is not editable
     - retrying fill action
       - waiting 500ms
 |
| HKG_TLC_116 | BLOCKED | Cần upload đa vai trò thanh_vien + chu_tri · locator.click: Element is not visible
Call log:
  - waiting for locator('.ant-form-item, .ant-drawer:visible .ant-form-item, .ant-modal:visible .ant-form-item, div').filter({ hasText: /Cá nhân\/ Đơn vị chuẩn bị/chuẩn bị/ }).first().locator('.ant-select').first()
    - locator resolved to <div class="ant-select ant-select-outlined meeting-config-info-field css-var-r0 ant-select-css-var css-1y106cm ant-select-single ant-select-show-arrow ant-select-show-search">…</div>
  - attempting click action
    - scrolling into view if needed
 |

## Cleanup
```json
[]
```