# Verify RFT · Assigned Phuong · Ready For Test — 2026-12-18

**Query:** [IMeeting - ListBug](https://dev.azure.com/bpn25106/eCabinet/_queries/query/97f0f09e-3aec-43d0-a839-7dc484fc1b95/)  
**Filter:** Assigned Phuong · Ready For Test → **44 bug**  
**Env:** `https://imeeting.ddns.net`  
**Artifacts:** `INVENTORY.json` · `VERIFY-BATCH.json` · `VERIFY-*.md`

## Tổng (sau pending wave 18/12 — bỏ #9065 #9066)

| Verdict | Count | Ghi chú |
|---|---|---|
| **VERIFIED** | 3 | #8920 #8932 #8955 — chờ QA duyệt regression, **chưa Done** |
| **REOPEN** | 23 | vẫn FAIL vs expect |
| **BLOCKED** | 14 | thiếu case/probe/tool/env |
| **INVALIDATED** | 2 | #8503 #9017 — harness không đo được assertion gốc |
| **SKIPPED** | 2 | #9065 #9066 (user bỏ) |

### Pending wave (excl 9065/9066) — 18 bug

| Verdict | IDs |
|---|---|
| VERIFIED | #8955 |
| REOPEN | #8865 #8512 #9068 |
| BLOCKED | #8495 #8853 #8869 #9008 #9069 #8797 #4280 #4702 #4728 #4758 #7988 #8003 |
| INVALIDATED | #8503 #9017 |

## Done được chưa?

**Không** — VERIFIED cần QA chọn regression trước khi Done ADO.
