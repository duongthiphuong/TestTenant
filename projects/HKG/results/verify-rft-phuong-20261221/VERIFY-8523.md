# Verify #8523 — REOPEN

**ADO:** [#8523](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8523)
**Title:** [Phiếu] API survey thiếu chặn quyền tạo/gửi/publish/run
**Priority:** P2 · Ready For Test · Assigned Phuong
**Môi trường:** `https://imeeting.ddns.net` · bundle `app-CZGmFnbk.js`
**Ngày verify:** 2026-12-21 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN**

**Witness:** PLQ_117, PLB_34/72/73, PLP_59/60 **PASS** (HTTP 403)
**Case gốc:** PLP_62 **FAIL** HTTP 200 · PLP_63 **FAIL** HTTP 200
**Evidence:** `security-lane-2026-12-21T05-08-44`
**So 18/12:** GIỐNG — nhánh chưa xác nhận tham gia vẫn HTTP 200.

## Đề xuất

Không Done. Giữ Ready For Test. Không đóng ADO. Regression chỉ chạy khi QA chọn scope — batch này **0 VERIFIED**.
