# Security lane — 2026-12-03

QA gọi tên lane `security` · `HKG_LANE_SECURITY=1` · orchestrator `run-security-not-test.js`  
Đối soát sổ: `results/RUN-STATUS.*` + `EXECUTION-REGISTRY.json` (apply thủ công `apply-status-from-runs.cjs`)

## A. Handler sẵn (SEC-LANE-20261028)

Batch: `results/security-lane-2026-12-03T03-53-22` · 20 case

| Verdict | Count | IDs |
|---|---:|---|
| PASS | 15 | DSP_86, KL_91, MP_83/84, PLQ_117/118, PLB_34/72/73, PLP_59/60, SDC_118, TVT_102/103/104 |
| FAIL | 3 | **DSP_85** (#8931 L-185), **PLP_62**, **PLP_63** (L-121) |
| BLOCKED | 1 | SDC_119 (TOOL locator) |
| OBSERVED | 1 | TVT_107 |

## B. Handler bổ sung (SEC-LANE-REST)

Batch: `results/security-lane-rest-2026-12-03T04-32-45` · 105 case  
Runner: `run-security-lane-rest.js` · job orchestrator `SEC-LANE-REST`

| Verdict | Count |
|---|---:|
| PASS | 47 |
| FAIL | 9 |
| BLOCKED | 30 |
| OBSERVED | 19 |

FAIL đã log: #8934–#8939 · L-188–L-193 (SDC_11, DN_45, TVT_106, DBP_79, PQ_47–50, MP_88). Chi tiết `SECURITY-RUN-REST-20261203.md`.

## Excel / sổ

- Cột K/L workbook `testcase_HKG.xlsx` đã align theo RUN-STATUS.
- `RUN-STATUS.json` / `.csv` / `.md` · `CURRENT-RESULTS.*` · `STATUS-SYNC-AUDIT.json` cập nhật 03/12.
