# Đo CreateManual — ngày tương lai trên hồ sơ đã giải quyết

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- URL dự kiến: https://ubmattran-caobang.ddns.net
- Thời điểm đo sạch (HTTP): 2026-12-15T06:37:34.706Z → 2026-12-15T06:37:45.183Z
- Tài khoản: admin

## Quan sát form
CreateManual **không có** ô «Ngày nộp kết quả» khi chọn «Đã giải quyết tại xã/phường».
Có ô «Ngày tiếp nhận» (`Input.ReceivedAt` / `cvReceivedAt`). API `processingResults[].submittedAt` bằng ngày tiếp nhận.

## Kết quả đo sạch (HTTP)
- Tình trạng «Đã giải quyết tại xã/phường», ReceivedAt = **2026-12-31**, có nội dung kết quả, đơn vị MTTQ Phường Thục Phán.
- Lưu được `KN-20261215-D933CF5C` · `PUBLIC_DONE` «Đã xử lý, chờ công khai» · B5M.
- API: `receivedAt=2026-12-31T00:00:00Z` · `submittedAt=2026-12-31T00:00:00Z`.
- Dọn marker `CM-FUTURE-HTTP`: remain=0.
- QA: không đúng → **L-96** / ADO #9259.

## Bằng chứng
- `REPORT-FUTURE-HTTP.md` · `petition-api-future-http.json` · `07-chi-tiet-future-http.png` · `payload-future-http.json`

## Lượt thử trước (không dùng làm số liệu ngày nộp)
- Lượt HTTP đầu set ReceivedAt=2026-04-10 (không phải tương lai) — chỉ chứng minh tạo được hồ sơ đã giải quyết.
- Lượt UI lẫn field → HTTP 400 — không trích làm bằng chứng PASS/FAIL ngày.
