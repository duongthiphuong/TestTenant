# Câu hỏi Dev/PO — AIS-MUS (Tạo nhạc) · 2026-12-09

Nguồn: `step0_discover_AIS-MUS_20261209.md` · nhãn `[KHÔNG TÌM THẤY]` / `[MÂU THUẪN]`.

| Mức | Câu hỏi | Ảnh hưởng TC |
|---|---|---|
| P0 | Assert hạn mức theo `media_type=audio` (giây UI) hay cả `music` (lượt)? Hết một trong hai thì chặn thế nào? | QUOTA-001/002/008 |
| P0 | Ngắn / Chuẩn trừ bao nhiêu **giây** khi success? | FUNC-013…018 · QUOTA-003 · Qm6 |
| P0 | Kiểm duyệt: rule từ chối + copy nguyên văn + có trừ giây không? | SAFE-001…006 |
| P0 | `GET /api/v1/ai-studio/music` → `code=100` — bug hay sai cách gọi? | STATE-011 · HIST |
| P0 | IDOR: user khác `GET assets/{id}/content` audio → status? | SEC-003 |
| P1 | Ô «Lời bài hát» trong locale: bỏ / sắp ship / nhúng trong prompt? | FUNC-012 · C14 |
| P1 | Provider: Gemini (hint UI) hay `toys` (asset)? | SAFE-007 · FUNC-003 |
| P1 | `assets?media_type=music` trả lẫn video — intentional? | HIST-003 |
| P1 | Reset quota ngày/tháng theo timezone nào? | QUOTA-009 |
| P1 | Timeout provider (giây) / SLA? | STATE-003 · PERF-001 |
| P2 | Soft vs hard delete nhạc/session? | HIST-007 |
| P2 | Tạo slide: còn PENDING hay đã GA? | SLIDE-001…005 |
| P2 | Map exact FormData `vocals` / `length` / `genre` / `mood`? | FUNC-015 · J1 |

Khi chốt: cập nhật `decisions.md` + sửa expected các case gắn «Cần xác nhận» / BLOCKED.
