# Verify #8485 — REOPEN

**ADO:** [#8485](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8485)
**Title:** [Màn chờ] Thông báo không kèm lý do vắng
**Priority:** P3 · To Do · Assigned Phuong
**Môi trường:** `https://imeeting.ddns.net` · bundle `app-CZGmFnbk.js`
**Ngày verify:** 2026-12-21 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN**

Chấm theo Expected ticket: «Chuông thông báo của người tạo phiên và của quản lý lịch đơn vị có lý do vắng.»

- Thành viên Báo vắng OK, lý do hiện trên màn chờ.
- Chuông `admin_A` có `[Báo vắng]` kèm `Lý do: QA-AUTOTEST 8485 ly do 202612211515`.
- Chuông `quan_ly` không có thông báo báo vắng, không có lý do.

Runner `HKG_MC_56` vẫn ghi BLOCKED/SPEC vì Q-HKG-109 cũ; ticket đã chốt expect nên không dùng SPEC.

**Evidence:** `probe-ticket-steps-2026-12-21T08-15-11`

ADO: đã comment và chuyển To Do.

## Đề xuất

Không Done.
