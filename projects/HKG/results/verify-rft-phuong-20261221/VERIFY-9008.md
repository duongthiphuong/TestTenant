# Verify #9008 — REOPEN

**ADO:** [#9008](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9008)
**Title:** [Giấy mời] Sao chép phiên có giấy mời → không tạo bản sao / bản sao không có GM
**Priority:** P3 · To Do · Assigned Phuong
**Môi trường:** `https://imeeting.ddns.net` · bundle `app-CZGmFnbk.js`
**Ngày verify:** 2026-12-21 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN**

Script gốc `probe-d116-gme.js` / `HKG_GME_147` vẫn còn. Runner đó tìm `aria-label="Sao chép"` nên báo không thấy nút; UI hiện tại nút là `Copy`.

Chạy lại theo bước ticket: nguồn lưu GM.docx, bấm Copy, đặt tiêu đề bản sao, Công bố. Toast «Công bố phiên họp thất bại». OData không thấy bản sao.

**Evidence:** `probe-ticket-steps-2026-12-21T08-15-11` · `probe-ticket-retry-2026-12-21T08-22-00`

ADO: đã comment và chuyển To Do.

## Đề xuất

Không Done.
