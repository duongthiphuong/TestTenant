# Smoke chức năng — bàn tiếp nhận công đức

**Nhãn:** OBSERVATION

## Dấu vân tay

- Product: https://congduc-qc.qchub.vn
- Entry: /tiep-nhan-cong-duc
- Sandbox: https://vietinbank-simulator.qchub.vn
- Client: Client mặc định (7e2a1c40-5b91-4d0e-8f33-2c6a9b1e4d70)
- Alias: host_admin_qc / vtb_sim_admin
- Time: 2026-12-04T04:02:43.905Z
- runId: 20261204040243-leg76o

## Cases

| ID | Tên | outcome | ok | chi tiết |
|---|---|---|---|---|
| ABORT |  | FAIL_ENV | false | locator.click: Element is not visible
Call log:
  - waiting for locator('input[type=checkbox]').first()
    - locator re |
| RESTORE-AUTOPAY |  | OK | true |  |

## Kết luận

BLOCKED/FAIL_ENV — không vào CCU ramp.
