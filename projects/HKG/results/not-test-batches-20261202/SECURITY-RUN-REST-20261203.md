# Security lane REST — 03/12/2026

Runner: `projects/HKG/run-security-lane-rest.js` · `HKG_LANE_SECURITY=1`  
OUT: `results/security-lane-rest-2026-12-03T04-32-45`

| Status | N | Ghi chú |
|--------|---|---------|
| PASS | 47 | IDOR/API chặn chính (LPH/PH/KM/TSP/MP/PL*/VDP/MC/UQ/GME/PQ UI/KL/QTP…) |
| FAIL | 9 | MP_88→#8939 L-193 · SDC_11→#8934 L-188 · DN_45→#8935 L-189 · TVT_106→#8936 L-190 · DBP_79→#8937 L-191 · PQ_47–50→#8938 L-192 |
| BLOCKED | 30 | TOOL stub XSS/UI + PQ capture cURL + DN login locator + DATA PQ_53 |
| OBSERVED | 19 | XSS cần UI confirm; LH calendar scope; PQ enumeration ghi nhận |

Excel: cột K/L cập nhật 105 ID (`write-excel.cjs`).
Orchestrator: job `SEC-LANE-REST` gắn vào `run-security-not-test.js`.

## Rerun gỡ BLOCKED — 03/12 buổi chiều

Sửa `run-security-lane-rest.js` + seed alias `tk_qa` (`QA_tkqa`) · OUT: `security-lane-rest-2026-12-03T07-28-31` · `…T07-35-43` · `…T07-37-19` · sync sổ `2026-12-03T07:38:38Z`.

| Trước (30 BLOCKED) | Sau |
|---|---|
| PASS | **25** |
| FAIL | **4** — PQ_28 (gỡ TV vẫn đọc cfg/docs), PQ_37 (roll-call TV=200), PQ_62/63 (topics leak) |
| OBSERVED | **1** — PQ_30 (cancel API 404; confirm sau hủy=200) |
| BLOCKED còn | **0** |

Harness: DN ABP `LoginInput.*` · XSS create+list theo kind · PQ điều hành API · PLQ_122 seed+PUT title dài · PQ_53 mass-assignment trên `tk_qa`.

**Log FAIL (ADO):** PQ_28 → [#8944](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8944) L-195 · PQ_37 → [#8945](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8945) L-196 · PQ_62/63 → [#8946](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8946) L-197.

**PQ_30:** harness sửa — seed phiên riêng + UI «Hủy phiên họp» + lý do → Status=CANCELLED; replay `attend-meeting`. Chốt security: 4xx=PASS, 2xx/5xx=FAIL. Đo `…T08-00-43` → **FAIL** (`replay=200`) → log ADO (xem ADO-LOG-PQ30.json).
