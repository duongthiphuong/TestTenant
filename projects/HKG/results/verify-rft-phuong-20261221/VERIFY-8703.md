# Verify #8703 — REOPEN

**ADO:** [#8703](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8703)
**Title:** [HKG][App] UI lịch/Phiên họp lệch Revamp mobile (nav, card, filter, FAB)
**Priority:** P2 · Ready For Test · Assigned Phuong
**Môi trường:** `https://imeeting.ddns.net` · bundle `app-CZGmFnbk.js`
**Ngày verify:** 2026-12-21 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN**

**Case gốc:** MuMu `com.qc.meeting_management_mobile` · alias admin_A
**Runs:** ảnh ×3 cùng nav 5 tab · login dump `old5=true` `nav4=false` `headerLich=false`
**Actual:** Trang chủ / Thông báo / Phiên họp / Thư viện / Cá nhân; không header «Lịch phiên họp»; không tab Tài liệu Revamp.
**Evidence:** `evidence-8703-2026-12-21T07-52-37/` · `evidence-8703-login-2026-12-21T07-54-48/`
**So 08/12:** GIỐNG.

## Đề xuất

Không Done. Giữ Ready For Test. Không đóng ADO. Regression chỉ chạy khi QA chọn scope — batch này **0 VERIFIED**.
