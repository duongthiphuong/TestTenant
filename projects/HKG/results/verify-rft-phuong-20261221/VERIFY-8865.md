# Verify #8865 — REOPEN

**ADO:** [#8865](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8865)
**Title:** [Phiên họp] Tạo thư mục Cá nhân khi phiên đang diễn ra — API 500
**Priority:** P2 · Ready For Test · Assigned Phuong
**Môi trường:** `https://imeeting.ddns.net` · bundle `app-CZGmFnbk.js`
**Ngày verify:** 2026-12-21 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN**

**Witness Start:** HTTP 0 (cùng lỗi đo 18/12). Các case cùng ngày khác StartMeeting HTTP 200.
**Case gốc:** HKG_LT_8865 **FAIL** ×2 hôm nay — POST folders HTTP **500** `An internal error occurred during your request!`
**Evidence:** `probe-lt-8865-2026-12-21T05-33-06` · `probe-lt-8865-2026-12-21T07-53-11`
**So 18/12:** GIỐNG (500).

## Đề xuất

Không Done. Giữ Ready For Test. Không đóng ADO. Regression chỉ chạy khi QA chọn scope — batch này **0 VERIFIED**.
