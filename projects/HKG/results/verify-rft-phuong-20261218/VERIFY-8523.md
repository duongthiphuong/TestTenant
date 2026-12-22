# Verify #8523 — REOPEN

**ADO:** [#8523](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8523)  
**BUG-LIST:** L-121 · Case `HKG_PLP_62`, `HKG_PLP_63`  
**Title:** [Phiếu] API survey thiếu chặn quyền tạo/gửi/publish/run  
**Môi trường:** `https://imeeting.ddns.net`  
**Ngày verify:** 2026-12-18 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (HTTP 200).

Giống recheck 07/12: PLP_62/63 vẫn HTTP 200 khi chu_tri chưa XN tham gia; fix chưa chạm nhánh này.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | PLQ_117, PLB_34/72/73, PLP_59/60 | **PASS** (403) | `security-lane-2026-12-18T08-10-04` |
| Gốc | PLP_62 | **FAIL** HTTP 200 | `security-lane-2026-12-18T08-12-34` |
| Gốc | PLP_63 | **FAIL** HTTP 200 | `security-lane-2026-12-18T08-12-34` |

**So prior:** GIỐNG — HTTP 200 cả hai.

## Đề xuất

Không Done. Giữ RFT / reopen cho dev. Không đóng ADO.
