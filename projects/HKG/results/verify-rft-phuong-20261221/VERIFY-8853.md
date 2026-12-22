# Verify #8853 — REOPEN

**ADO:** [#8853](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8853)
**Title:** [Phiên họp] Chọn loại gắn 3 thư ký — hệ thống mặc định chọn cả 3
**Priority:** P3 · To Do · Assigned Phuong
**Môi trường:** `https://imeeting.ddns.net` · bundle `app-CZGmFnbk.js`
**Ngày verify:** 2026-12-21 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN**

Case gốc `HKG_LT_8853` là log-tay, không có runner bền. Probe lean 08/12 đã dọn. Chiều nay chạy theo bước ticket:

1. Tạo loại phiên họp gắn 3 thư ký.
2. Tạo phiên, chọn loại đó.
3. Đọc ô Thư ký / mở picker.

Quan sát ×3: ô Thư ký để trống «Chọn Thư ký» (0), không tự gắn cả 3. Picker vẫn liệt kê toàn bộ người dùng, không giới hạn 3 người đã gắn trên loại. Kỳ vọng ticket: buộc chọn 1 trong 3.

**Evidence:** `probe-ticket-retry-2026-12-21T08-22-00` · `probe-8853-finish-2026-12-21T08-30-41` · `probe-8853-x3-2026-12-21T08-32-16`

ADO: đã comment và chuyển To Do.

## Đề xuất

Không Done.
