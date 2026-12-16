# FLOW26 wave P0 — 202612161136

- URL: https://ubmattran-caobang.ddns.net
- Tài khoản: admin + QA-AT-* (alias)
- PASS 4 · FAIL 1 · BLOCKED 5

| ID | Status | Ghi chú |
|---|---|---|
| FLOW26_01 | PASS | holder=Ủy ban MTTQ Việt Nam Phường Thục Phán step=B2 process=QT_XA code=KN-20261216-7DB2D110 |
| FLOW26_02 | FAIL | before=Ủy ban MTTQ Việt Nam Phường Thục Phán → after=undefined act=undefined view 404 Không có thực thể nào Petition với |
| FLOW26_06 | PASS | holder=Ủy ban MTTQ Việt Nam Phường Thục Phán hdndView=404 actions=0 forward=none |
| FLOW26_08 | BLOCKED | holder=Ban dân chủ MTTQ tỉnh Cao Bằng step=B1 · khớp draft QT_TINH B1 Ban — Q-188 BLOCKED ENV/SPEC (không Failed) |
| FLOW26_73 | PASS | đo holder thật: khớp draft B1 Ban · Ban dân chủ MTTQ tỉnh Cao Bằng · step=B1 · primaryOptionsOnForm=189 |
| OBS-L97 | PASS | CreateManual cấp TINH: 189 option Đơn vị xử lý chính trên HTML form (L-97 thiếu đơn vị — đếm option server-render) |
| FLOW26_15 | BLOCKED | thiếu QA-AUTOTEST-ban-tinh |
| FLOW26_18 | BLOCKED | thiếu QA-AT-mttq-tinh · Q-186 |
| FLOW26_71 | BLOCKED | Cổng dân / CAPTCHA — BLOCKED ENV theo Jordan #9; cần chạy tay hoặc session dân |
| FLOW26_72 | BLOCKED | Cổng dân cấp tỉnh / CAPTCHA — BLOCKED ENV |

## Cleanup

Lần 1 (DELETE) → 403. Retry `POST …/soft-delete` + reason → **204, isDeleted=true, remain=0** (`CLEANUP-RETRY.json`).

| id | mã HS |
|---|---|
| 3a258f50-84e2-59ad-672e-8030ab394389 | KN-20261216-7DB2D110 |
| 3a258f50-8966-7c82-d56f-087b4c97da5e | KN-20261216-0013AD48 |
| 3a258f50-8dbd-9b76-5e23-25d94b4383b9 | KN-20261216-43BC7BC9 |
| 3a258f50-9100-17b5-ea1c-131d2ae1b172 | KN-20261216-B5978EDF |
