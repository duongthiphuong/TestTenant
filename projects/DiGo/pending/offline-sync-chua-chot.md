# Offline / mất mạng — chờ QA confirm (2026-08-22)

**Trạng thái:** tạm **không** dùng D-12 làm spec kỹ thuật duy nhất. Chờ Phuong chốt sau khi đọc bản tóm tắt industry (outbox + idempotency).

## QA sẽ confirm sau

- [ ] Khung kỹ thuật: **outbox bền** + **Idempotency-Key** / `client_request_id` (1 lần bấm Gửi = 1 mã, retry giữ nguyên mã)
- [ ] Phân tách test: offline từ đầu · mất mạng khi soạn · **mất mạng khi đang gửi (in-flight)**
- [ ] Chống duplicate: assert **server** (cùng key → 1 bản), không chỉ «user đừng bấm lại»
- [ ] UI state: queued → syncing → synced / failed (chưa ACK thì chưa «thành công»)
- [ ] Timestamp D-18 giữ hay sửa theo Dev

## TC Wave 1 liên quan (chưa sửa đến khi confirm)

W1_22–24, W1_47, W1_65, W1_68–69

## Hỏi Dev khi confirm (→ có thể thành Q-DIGO-18)

1. Có mã request / idempotency server không?
2. Outbox lưu SQLite hay chỉ RAM?
3. Upload mất mạng: resume hay gửi lại whole file?

**Điền vào khi chốt:** `decisions.md` D-12 (viết lại) hoặc D-19 mới · `learnings.md` · cập nhật TC nếu cần
