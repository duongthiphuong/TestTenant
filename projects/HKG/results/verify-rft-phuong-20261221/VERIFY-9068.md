# Verify #9068 — REOPEN

**ADO:** [#9068](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9068)
**Title:** [Màn chờ/Ủy quyền] Hai tab đổi bản ghi không yêu cầu tải lại
**Priority:** P3 · Ready For Test · Assigned Phuong
**Môi trường:** `https://imeeting.ddns.net` · bundle `app-CZGmFnbk.js`
**Ngày verify:** 2026-12-21 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN**

**Cases:** HKG_MC_93 · HKG_UQ_77 (runner RECORDED; chấm theo BUG-LIST D-96)
**MC_93:** toast tab 2 «không»; tab 2 vẫn Xác nhận sau Báo vắng tab 1
**UQ_77:** tab 2 vẫn Xác nhận / Chỉnh sửa người thay mặt; không toast reload
**Evidence:** `wave3-mc-low-rerun-2026-12-21T06-17-04` · `wave3-uq-rerun-2026-12-21T06-17-43`
**So 18/12:** GIỐNG.

## Đề xuất

Không Done. Giữ Ready For Test. Không đóng ADO. Regression chỉ chạy khi QA chọn scope — batch này **0 VERIFIED**.
