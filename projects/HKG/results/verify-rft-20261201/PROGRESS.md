# Verify Ready For Test — 01/12/2026

**Query:** `97f0f09e-3aec-43d0-a839-7dc484fc1b95` · AssignedTo Phuong · Priority 2  
**Hệ:** `https://imeeting.ddns.net` (UI) · API `https://hopkhonggiay.ddns.net`

---

## Bảng kết luận

| ADO | Case gốc | Chứng nhân | Kết luận | ADO state |
|---|---|---|---|---|
| [#8523](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8523) | PLP_62 · PLP_63 | PLQ_117 · PLP_59 · PLP_60 **PASS** | **REOPEN** | → **To Do** |
| [#8765](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8765) | HKG_UQ_BLOCK_A M1+M2 | Start+vote không ủy **PASS** | **REOPEN** | → **To Do** |

Không regression — cả hai **REOPEN**.

---

## #8523 — Survey authz chưa XN tham gia

**Evidence:** `results/security-lane-2026-12-01T08-47-29`

| ID | Kết quả | Actual |
|---|---|---|
| HKG_PLQ_117 | PASS | HTTP 403 |
| HKG_PLP_59 | PASS | HTTP 403 |
| HKG_PLP_60 | PASS | HTTP 403 |
| HKG_PLP_62 | **FAIL** | HTTP **200** (chu_tri chưa XN) |
| HKG_PLP_63 | **FAIL** | HTTP **200** (thanh_vien chưa XN) |

Đối chiếu 26/11: **giống**. Fix `f6d3253be` chưa ăn nhánh chưa xác nhận tham gia.

---

## #8765 — Sau ủy quyền A vẫn thao tác

**Evidence:** `results/wave3-uq-a-vote-chair-2026-12-01T09-03-25` · log `run2-8765.log`

| Nhánh | Setup | Kết quả | Actual |
|---|---|---|---|
| WITNESS | — | PASS | Start 200/st=2 · TV vote 200 |
| M1 A=thanh_vien | delegates=1 · B Đồng ý | **FAIL** | A vote **200** · A MeetingEvent **200** (kỳ vọng 403) |
| M2 A=chu_tri | delegates=1 · B Đồng ý | **FAIL** | A Start **200**/st=2 · A End **200**/st=3 (kỳ vọng 403) |

Đối chiếu 25/11: **giống**. Fix `4ee007733` chưa ăn / chưa deploy.
