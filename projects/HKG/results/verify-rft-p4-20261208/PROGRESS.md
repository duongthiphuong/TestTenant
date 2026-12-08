# Verify RFT · Priority 4 · Assigned Phuong — 2026-12-08

**Query:** [IMeeting - ListBug](https://dev.azure.com/bpn25106/eCabinet/_queries/query/97f0f09e-3aec-43d0-a839-7dc484fc1b95/)  
**Filter:** Assigned Phuong · Ready For Test · **Priority 4** → **15 bug**  
**Hệ:** `https://imeeting.ddns.net`  
**Snapshot:** `QUERY-SNAPSHOT.json` · `INVENTORY.json`

| ADO | L | Case gốc | Runner gợi ý | Verdict | Ghi chú |
|---|---|---|---|---|---|
| #4280 | — | (không) | — | **BLOCKED** | MISSING BUG-LIST · Phase 0 |
| #4702 | — | (không) | — | **BLOCKED** | MISSING BUG-LIST · Phase 0 |
| #4727 | — | (không) | — | **BLOCKED** | MISSING BUG-LIST · Phase 0 |
| #4728 | — | (không) | — | **BLOCKED** | MISSING BUG-LIST · Phase 0 |
| #4758 | — | (không) | — | **BLOCKED** | MISSING BUG-LIST · Phase 0 |
| #7988 | L-130 | (không Case ID) | — | **BLOCKED** | Phase 0 thiếu case gốc |
| #8001 | L-133 | (không Case ID) | — | **BLOCKED** | Phase 0 thiếu case gốc |
| #8003 | L-134 | (không Case ID) | — | **BLOCKED** | Phase 0 thiếu case gốc |
| #8005 | L-43 | HKG_TSP_164 | run-w2-tsp-rest.js | **VERIFIED** | witness TSP_156 · gốc PASS 3/3 · VERIFY-BATCH/#8005 |
| #8441 | L-75 | HKG_TVT_20 | run-wave6-tvt-p2.js | **VERIFIED** | witness TVT_02 · gốc PASS 3/3 + layout probe · VERIFY-BATCH/#8441 |
| #8512 | L-110 | HKG_MP_66 | probe-mp66.cjs | **REOPEN** | toast vẫn dưới ant-modal-wrap · probe-mp66-2026-12-08T04-38-01 |
| #8520 | L-118 | HKG_DN_17 | probe-dn17.cjs | **VERIFIED** | PASS 3/3 + witness DN_29 · probe-dn17-2026-12-08T04-34-43 |
| #8797 | L-164 | HKG_LT_8797 | probe-lt-p4-8797-8798-8889.cjs | **REOPEN** | overlap Chèn bảng + siêu liên kết · VERIFY-BATCH/#8797 |
| #8798 | L-165 | HKG_LT_8798 | probe-lt-p4-8797-8798-8889.cjs | **VERIFIED** | PASS 3/3 no undefined · VERIFY-BATCH/#8798 |
| #8889 | L-182 | HKG_LT_8889 | probe-lt-p4-8797-8798-8889.cjs | **VERIFIED** | PASS 3/3 title≠label · VERIFY-BATCH/#8889 |

## Luật verify-bug

Witness → case gốc → ×3 nếu PASS · không đóng ADO · không regression (chờ QA) · ghi vào `VERIFY-BATCH.md|.json` (gộp theo batch, không tách file từng ADO)

## Tổng kết 08/12/2026

| Verdict | Count | IDs |
|---|---|---|
| **VERIFIED** | 5 | #8005 #8441 #8520 #8798 #8889 |
| **REOPEN** | 2 | #8512 #8797 |
| **BLOCKED** | 8 | #4280 #4702 #4727 #4728 #4758 #7988 #8001 #8003 |

## Closeout QA 08/12/2026

QA Done · bỏ regression · `closeout-verified.mjs` → `CLOSEOUT-VERIFIED.json`

| ADO | L | Case | BUG-LIST |
|---|---|---|---|
| #8005 (+ #8367) | L-43 | HKG_TSP_164 | **xoá** |
| #8441 | L-75 | HKG_TVT_20 | **xoá** |
| #8520 | L-118 | HKG_DN_17 | **xoá** |
| #8798 | L-165 | HKG_LT_8798 | **xoá** |
| #8889 | L-182 | HKG_LT_8889 | **xoá** |

Giữ L-74/#8424 (VERIFIED cũ, không thuộc batch P4 closeout này).

## Batch LT giấy mời / ủy quyền — 2026-12-08 Devon

Witness: StartMeeting + join PASS · `probe-lt-p4-2026-12-08T04-35-27`  
Probe: `probe-lt-p4-8797-8798-8889.cjs`

| ADO | Verdict | Evidence |
|---|---|---|
| #8797 | REOPEN | `VERIFY-BATCH` (#8797) · `probe-lt-p4-2026-12-08T04-46-51` |
| #8798 | VERIFIED | `VERIFY-BATCH` (#8798) · `04-49-06` + x3 `04-50-48` |
| #8889 | VERIFIED | `VERIFY-BATCH` (#8889) · `04-35-27` · x3 `04-50-48` · remount `04-54-56` |
