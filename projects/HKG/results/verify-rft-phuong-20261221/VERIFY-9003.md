# Verify #9003 — REOPEN

**ADO:** [#9003](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9003)
**Title:** [Diễn biến] Tab đang sửa không được báo tải lại khi tab kia đã xóa diễn biến
**Priority:** P2 · Ready For Test · Assigned Phuong
**Môi trường:** `https://imeeting.ddns.net` · bundle `app-CZGmFnbk.js`
**Ngày verify:** 2026-12-21 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN**

**Witness:** HKG_DBP_61 **PASS**
**Case gốc:** HKG_DBP_81 **FAIL** — baoReload=false · thu_ky vẫn thấy · toast «không»
**Evidence:** `wave3-db-rerun-2026-12-21T05-58-15`
**So 18/12:** GIỐNG.

## Đề xuất

Không Done. Giữ Ready For Test. Không đóng ADO. Regression chỉ chạy khi QA chọn scope — batch này **0 VERIFIED**.
