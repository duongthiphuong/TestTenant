# Tái hiện 403 — Toàn sở / Tất cả các trường

- **URL:** `https://i-attendance.ddns.net/sgddtlangson`
- **Alias:** admin_A
- **has403 (bất kỳ case):** **false**

## A · Topbar «Tất cả các trường» + Lưu ngày nghỉ
- Scope: Tất cả các trường (10) Tất cả các trường (10)
- has403: false
- toast: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('.ant-form-item').filter({ has: locator('.ant-select') }).nth(2).locator('.ant-select')

- validation: 
- Selects: []
- HTTP 401 POST https://attendance-api.ddns.net/hubs/attendance/negotiate?__tenant=3a25858e-d044-4638-d76f-e1f1142f5717&negotiateVersion=1

## B · Trường cụ thể + ưu tiên option Toàn sở trên form
- has403: false
- toast: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('.ant-form-item').filter({ has: locator('.ant-select') }).nth(2).locator('.ant-select')

- Selects: []
- HTTP 401 POST https://attendance-api.ddns.net/hubs/attendance/negotiate?__tenant=3a25858e-d044-4638-d76f-e1f1142f5717&negotiateVersion=1

## C · Nghỉ phép + Tất cả
- Scope: Tất cả các trường (10) Tất cả các trường (10)
- has403: false
- toast/val:  / locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('button').filter({ hasText: /Thêm đơn|Thêm mới|Thêm/i }).first()
    - locator resolved to <button disabled type="button" class="ant-btn css-wsfbgt ant-btn-primary ant-btn-color-primary ant-btn-variant-solid">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    18 × waiting for element to be visible, enabled and stable
       - element is not enabled
     - retrying click action
       - waiting 500ms

- Selects: []
- HTTP 401 POST https://attendance-api.ddns.net/hubs/attendance/negotiate?__tenant=3a25858e-d044-4638-d76f-e1f1142f5717&negotiateVersion=1

Evidence: `C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\repro-403-toan-so-2026-12-16T08-00-10/evidence/`