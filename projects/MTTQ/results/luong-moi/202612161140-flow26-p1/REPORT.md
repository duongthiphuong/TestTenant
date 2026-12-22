# FLOW26 wave P1 — 202612161140

- URL: https://ubmattran-caobang.ddns.net
- Login: {"MTTQ_XA":"QA-AT-mttq-phuong-thuc-phan","HDND_XA":"QA-AT-hdnd-phuong-thuc-phan","UBND_XA":"QA-AT-ubnd-phuong-thuc-phan"}
- PASS 10 · FAIL 2 · BLOCKED 17 · tổng 29

| ID | Status | Ghi chú |
|---|---|---|
| FLOW26_01 | PASS | holder=Ủy ban MTTQ Việt Nam Phường Thục Phán step=B2 code=KN-20261216-6455CFE0 |
| FLOW26_02 | PASS | Ủy ban MTTQ Việt Nam Phường Thục Phán → HĐND Phường Thục Phán act=B2_B3 |
| FLOW26_03 | FAIL | HĐND Phường Thục Phán → undefined act=undefined view 404 Không có thực thể nào Petition với id = 3a258f53-8e05 |
| FLOW26_04 | BLOCKED | chưa tới UBND (holder=HĐND Phường Thục Phán) |
| FLOW26_05 | BLOCKED | phụ thuộc 04 |
| FLOW26_06 | PASS | holder=Ủy ban MTTQ Việt Nam Phường Thục Phán view=404 forward=none |
| FLOW26_07 | PASS | holder=Ủy ban MTTQ Việt Nam Phường Thục Phán view=404 forward=none |
| FLOW26_08 | BLOCKED | Q-188 holder=Ban B1 (Ban dân chủ MTTQ tỉnh Cao Bằng) — BLOCKED ENV/SPEC |
| FLOW26_73 | PASS | nhánh=draft-B1-Ban · Ban dân chủ MTTQ tỉnh Cao Bằng · step=B1 · options=189 |
| OBS-L97 | PASS | HTML primary options=189 (L-97 có thể là lọc UI Syncfusion) |
| FLOW26_09 | BLOCKED | không login BAN · Q-189 |
| FLOW26_10 | BLOCKED | không session cho holder=Ban dân chủ MTTQ tỉnh Cao Bằng who=BAN |
| FLOW26_11 | BLOCKED | không login HDND_TINH |
| FLOW26_12 | BLOCKED | không login UBND_TINH |
| FLOW26_13 | BLOCKED | không login SO |
| FLOW26_14 | FAIL | E2E tỉnh cuối holder=Ban dân chủ MTTQ tỉnh Cao Bằng step=B1 status=NEW |
| FLOW26_15 | BLOCKED | holder=Ban dân chủ MTTQ tỉnh Cao Bằng ≠ MTTQ xã (Q-188) |
| FLOW26_16 | BLOCKED | không login HDND_TINH |
| FLOW26_17 | BLOCKED | không login SO |
| FLOW26_18 | BLOCKED | không login MTTQ_TINH Q-186 |
| FLOW26_19 | PASS | đúng chủ MTTQ view=200 fwd=B2_B3 |
| FLOW26_20 | PASS | sai chủ HĐND view=404 |
| FLOW26_21 | PASS | sai chủ UBND view=404 |
| FLOW26_37 | BLOCKED | no BAN |
| FLOW26_38 | BLOCKED | no HDND |
| FLOW26_42 | BLOCKED | no UBND |
| FLOW26_65 | PASS | ⚠ Observation Q-185: shortcut=Xử lý ngay · actions=Xử lý ngay; Chuyển HĐND; Hủy tiếp nhận; Chuyển xử lý chính |
| FLOW26_71 | BLOCKED | CAPTCHA cổng dân |
| FLOW26_72 | BLOCKED | CAPTCHA cổng dân |

## Cleanup
remain fail = 0
- KN-20261216-6455CFE0: ok=true
- KN-20261216-D943EFDB: ok=true
- KN-20261216-E2B56E7E: ok=true
- KN-20261216-33D4AF33: ok=true
- KN-20261216-7B1C6590: ok=true
- KN-20261216-23D91909: ok=true
- KN-20261216-69276AF9: ok=true
- KN-20261216-DB321940: ok=true
- KN-20261216-C288390F: ok=true
- KN-20261216-DB2A9610: ok=true
