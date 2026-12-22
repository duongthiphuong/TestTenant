# Verify #8495 — REOPEN

**ADO:** [#8495](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8495)
**Title:** [Phòng họp] Tới giờ kết thúc mà nội dung không tự kết thúc
**Priority:** P3 · To Do · Assigned Phuong
**Môi trường:** `https://imeeting.ddns.net` · bundle `app-CZGmFnbk.js`
**Ngày verify:** 2026-12-21 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN**

Case gốc `HKG_DHP_28`: sau giờ kết thúc cấu hình, status phiên=3, trạng thái nội dung vẫn `[2]`.
Kỳ vọng ticket: phiên và nội dung tự kết thúc. FAIL → REOPEN theo QA.

Witness `HKG_DHP_20` FAIL (không cảnh báo 10/5/1) không đổi kết luận case gốc.

**Evidence:** `wave3-dh-timer-2026-12-21T06-19-14`

ADO: đã comment và chuyển To Do.

## Đề xuất

Không Done.
