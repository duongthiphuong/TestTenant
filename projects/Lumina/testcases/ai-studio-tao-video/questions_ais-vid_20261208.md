# Câu hỏi Dev/PO — AIS-VID Tạo video (2026-12-08)

Nguồn: Bước 0 `[KHÔNG TÌM THẤY]` / `[MÂU THUẪN]` · ảnh hưởng TC.

| Mức | Câu hỏi | Case ảnh hưởng |
|---|---|---|
| P0 | Assert hạn mức: theo **giây** UI, theo **lượt** API (`remaining_day`), hay cả hai? Hết một phía thì chặn thế nào? | QUOTA-001..003, QUOTA-002 |
| P0 | Kiểm duyệt video: rule từ chối + copy + có trừ giây/lượt không? | SAFE-001..006 |
| P0 | IDOR: user khác GET `/videos/{id}` hoặc content → status? | PERF-004, HIST |
| P1 | D-09 #6 «prompt không giới hạn» vs DOM `maxLength=10000` — cái nào đúng? API có cắt? | VAL-004, VAL-005 |
| P1 | D-09 #8 «chưa giới hạn dung lượng» vs locale 10MB ảnh / 50MB MP4 — cập nhật D-09? | VAL-006, VAL-007 |
| P1 | `input multiple=true` nhưng locale max 1 — chọn 2 file thì sao? | VAL-009 |
| P1 | Reset quota ngày/tháng theo timezone nào? | QUOTA-010 |
| P1 | Timeout provider (giây) và SLA T1/T2? | STATE-004, PERF-001 |
| P1 | Hai tab Gửi cùng lúc: serialize hay multi-job? | STATE-010 |
| P2 | Soft vs hard delete video? | HIST-008 |
| P2 | Tạo slide: còn PENDING hay đã GA? (brief vs UI 2026-12-08) | SLIDE-001..005 |
| P2 | Placeholder mô tả: lấy UI hay locale? | SPEC-009 |
