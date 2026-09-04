# CIRCUIT-BREAK — DiGo Wave 1 (Thất Khê) · 2026-09-03

## Nguyên nhân
**27/76 case là `[App]`** (`blockedCause: TOOL`) — một nguyên nhân duy nhất, chiếm **>30%** tổng số case.
Cộng thêm 8 case `[Web]` phụ thuộc bước `[App]` (`ACCOUNT` depBlocked).

Từ điểm này batch không còn đo thêm được về phần di động — chỉ lặp lại một phát hiện.

## Vì sao vẫn chạy tiếp
User chỉ đạo rõ **"cho chạy hết đi"** (2026-09-03). Theo `run-tc` Phase 7: ngoại lệ khi user nói rõ →
chạy tiếp phần không dính nguyên nhân, vẫn ghi file này để có dấu vết.

## Đã chạy được: phần `[Web]`/`[Both]` không phụ thuộc App
20/76 (PASS 14 · FAIL 1 · phần còn là mock/observed). Xem `BATCH-REPORT.md`.

## 35 case sẽ chạy được NGAY khi gỡ được 2 chặn

**Chặn 1 — app v1.0.1 cho tài khoản seed đăng nhập (Q-DIGO-25).**
**Chặn 2 — `/run-tc` nối được Appium, HOẶC chạy phần App qua `mobile-automation/` (bộ WDIO riêng).**

Gỡ xong → chạy:
- App thuần (27): W1_06, 09, 10, 13, 16, 16B, 19, 19B, 21, 22, 23, 24, 26, 27, 28, 35, 39, 47, 49,
  60, 61, 62, 64, 65, 68, 69, 70
- Web nối lại chuỗi (8): W1_11, 12, 14, 15, 17, 20, 29, 48

## Còn lại (không do App)
- W1_25 → cần cổng đồng ý QA/PO cho cảnh báo khẩn (SPEC)
- W1_30, 36, 44 → tính năng chưa có trên build (FEATURE) — hỏi BA/Dev
- W1_63 → cần chờ 15–30 phút thực (TOOL)
- W1_66 → cần seed ≥2 bản ghi cùng màn có filter (DATA) — làm được trong lượt sau
- W1_32, 34, 37, 40, 41, 42, 51, 52, 54, 55, 71, 73, 75 → runnable, hết thời lượng lượt 2026-09-03

## Đề xuất
1. Dev xử lý Q-DIGO-25 (acc seed login app) + BUG L-01 (crash Lịch trực, ~1 tuần chưa fix).
2. Lượt sau: chạy nốt 14 case Web còn lại trên Thất Khê + phần App qua `mobile-automation/`.
