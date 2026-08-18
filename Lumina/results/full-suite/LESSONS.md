# Bài học — Lumina OCR 2026-08-13

## L1 — Tạo dataset tự sinh trợ lý
Mỗi `POST /api/v1/datasets` sinh thêm chat `Trợ lý AI <tên bộ>`. Runner lại tạo `QA-AUTOTEST-OCR-auto-<slug>` → mỗi nhóm 2 trợ lý. Lần sau: tìm trợ lý hệ thống theo tên dataset rồi tái sử dụng.

## L2 — DONE nhưng 0 chunk (BLR-20)
Ảnh mờ cực đại: `run=DONE`, `progress=1`, `chunk_count=0`. Đúng anti-pattern ING-009. Nên có case riêng cho ngưỡng gãy nhóm mờ, không gộp với «OCR ổn».

## L3 — 5 file nhẹ nhất theo byte
`pickLightFiles` sort theo size → hay trúng mẫu khó (IMG-20, BLR-20). README: STT 01 dễ → 20 khó. Muốn đo năng lực điển hình thì lấy 01–05; muốn ngưỡng gãy thì lấy cuối thang.

## L4 — PRT không phải OCR
PDF có lớp text. PRT-03 CER 0%; PRT-09/13/14/04 lệch nhiều → nghi bóc tách/chunk, sửa tầng này trước khi đổ lỗi OCR.

## L5 — Bảng
5/5 TBL CER > 50%. Ưu tiên bug bóc tách bảng hơn OCR chữ.

## L6 — Dataset OCR-IMG xóa rồi vẫn còn trợ lý
`DELETE /api/v1/datasets {ids}` không xóa chat auto. Phải `DELETE /api/v1/chats/{id}` (đã dọn 2 chat IMG trong sweeper).
