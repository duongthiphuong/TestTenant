# Verify #8931 — REOPEN

**ADO:** [#8931](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8931)
**Title:** [Phiên họp] thanh_vien OData Meetings lộ phiên Bản nháp không mời (IDOR)
**Priority:** P2 · Ready For Test · Assigned Phuong
**Môi trường:** `https://imeeting.ddns.net` · bundle `app-CZGmFnbk.js`
**Ngày verify:** 2026-12-21 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN**

**Witness cùng lane:** PLQ_117 **PASS**
**Case gốc:** HKG_DSP_85 **FAIL** — HTTP 200 · lộ tiêu đề phiên=true
**Evidence:** `security-lane-2026-12-21T05-08-44`
**So 18/12:** GIỐNG.

## Đề xuất

Không Done. Giữ Ready For Test. Không đóng ADO. Regression chỉ chạy khi QA chọn scope — batch này **0 VERIFIED**.
