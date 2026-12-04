# HKG Not-test run — trừ Nhắn tin — cập nhật 2026-12-03

## Phạm vi

| Nhóm | Số |
|---|---:|
| Not test trong workbook (trừ sheet Nhắn tin & Hỗ trợ) | 215 |
| Lane security / R-43 | 105 (đã chạy lane riêng 03/12) |
| Chức năng còn lại | 110 |
| Có handler → chia lô | 42 |
| Chưa handler | 68 |

## Lô gốc 02/12

| Lô | Runner | Kết quả |
|---|---|---|
| B01 | `run-full-tl-d102.cjs` | PASS 2 · FAIL 2 · BLOCKED 8 |
| B02 | `run-full-tl-d102.cjs` | BLOCKED 10 |
| B03–B04 | `run-w5-plp.js` | BLOCKED 20 (form/locator) |

## Rerun locator 03/12

| Bước | Evidence | Kết quả nổi bật |
|---|---|---|
| B01–B02 sau locator nhóm/`Lưu nháp` | `full-tl-d102-2026-12-03T02-44-20` · `…T02-56-29` | B01 PASS4 FAIL2 BLOCKED6 · B02 PASS2 FAIL6 BLOCKED2 |
| API create + Nội dung +`+`/textarea | `…T04-15-59` · `…T04-25-42` | TLT_108 PASS · TLC_118/119 PASS · TLC_115 FAIL (#8932) · TLT_128 FAIL ảo→Passed |
| PLP nút `+` aria-label | `w5-plp-2026-12-03T04-20-11` | PLP_26 FAIL gắn phiếu (#8933) · PLP_03/19 còn BLOCKED ENV/TOOL |

## Excel / sổ (03/12 · sync `2026-12-03T05:10:13Z`)

**Passed (QA chốt / đo thật):** TLT_112 (N-26), TLT_113, TLT_116, TLT_120, TLT_128 · TLT_108 · TLC_118 · TLC_119  

**Failed (đã log):** TLC_103/TLT_110 [#8920] · TLT_115/119 [#8724] · TLC_115 [#8932] · PLP_26 [#8933]

**Blocked (rerun):** PLP_03 · PLP_19 · TLC_116

Đã đồng bộ: `results/RUN-STATUS.json` · `EXECUTION-REGISTRY.json` · `testcase_HKG.xlsx` cột K/L · sheet Tổng quan.  
Chi tiết triage: `rerun-locator-20261203/FAIL-BLOCKED-TRIAGE.md` · ADO: `ADO-LOG-TLC103-TLT110.json` · `rerun-locator-20261203/ADO-LOG-TLC115-PLP26.json`

## Handler D-102 rest 03/12

Đã viết / gắn handler cho **50** case trước ghi «Chưa có handler»:

| Nhóm | ID | Runner |
|---|---|---|
| TLC | 123, 127–137 | `run-full-tl-d102.cjs` |
| TLT | 117–118, 121, 123–125, 127, 129–134 | `run-full-tl-d102.cjs` |
| TLP | 145–161 | `run-full-tl-d102.cjs` + `d102-handlers-tlp-gcn.cjs` |
| GCN | 119–125 | `run-full-tl-d102.cjs` + `d102-handlers-tlp-gcn.cjs` |
| TSP | 164 | `run-w2-tsp-rest.js` |

Lô mới (sau rebuild): **B01–B04** full-tl · **B07** TSP_164. Chi tiết lệnh: `BATCHES.md`.

## Kết quả chạy 03/12 (~40 phút)

Evidence: `d102-rest-run-20261203/SUMMARY.md` · `full-tl-d102-2026-12-03T07-25-57` … `T07-55-47` · `w2-tsp-rest-2026-12-03T08-06-15`

| Lô | PASS | FAIL | BLOCKED |
|---|---:|---:|---:|
| B01 TLC | 0 | 7 | 5 |
| B02 TLT | 0 | 4 | 8 |
| B03 TLT+TLP | 0 | 2 | 10 |
| B04 TLP+GCN | 0 | 1 | 12 |
| B07 TSP_164 | 1 | 0 | 0 |
| **Tổng** | **1** | **14** | **35** |

PASS duy nhất: `HKG_TSP_164`. Triage: `d102-rest-run-20261203/TRIAGE.md`.

**Log sản phẩm (03/12):** L-204 #8955 TLP_148 · L-205 #8956 GCN_119 · L-206 #8957 TLT_118 · L-207 #8958 TLT_132. Comment #8724 (nhãn «Người soạn thảo nhóm» — không ticket mới cho FAIL chuẩn bị).

## Việc còn lại

1. Sửa locator handler (`soạn thảo` / tab Nội dung / seed giờ) rồi rerun cụm TOOL.
2. Dev: #8955–#8958 (+ theo dõi #8932 file mất).
3. PLP_03 / TLC_116 — #8933 · #8724.
