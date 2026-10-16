# Báo cáo phần workflow còn lại — Lumina, 2026-10-15

Target: https://lumina.qctechnology.vn · Frontend: /entry/js/index-DCHjkzIq.js · Backend version: chưa biết · Account alias: user_1.

Thời điểm: bài AI 2026-10-15 13:06–13:11 UTC+7; recovery 13:15; PDF mới 13:17–13:23 UTC+7. Một token chung trong mỗi lượt; không chấm SLA.

| Phần | Đã quan sát | Giới hạn |
|---|---|---|
| Trợ lý + gắn dataset | Canary và 6 VUs tạo trợ lý, GET đối chiếu gắn đúng fixture tổng hợp DONE | Không dùng tài liệu upload mới |
| Session | Canary và 6 VUs tạo session riêng | Không phải sáu danh tính độc lập |
| AI/SSE canary | 41,75 giây; đủ final/terminal; dữ kiện khớp ground truth; session lưu khớp | Một luồng |
| AI dưới 6 VUs | Một stream hoàn tất sau 261,46 giây, dữ kiện tham chiếu khớp | GET xác minh sau đó 401; tải bị ngắt trước đủ lịch, không kết luận P95 đại diện |
| Upload PDF mới | HTTP 200, ingest HTTP 200; tiến độ tới 80% | Vẫn RUNNING/chunkCount 0 khi hết 300 giây; chưa chạy tới chat bằng tài liệu mới |
| Cleanup | Dừng/xoá 6 trợ lý/session bằng token mới; xoá dataset PDF và đọc lại | Không còn tài nguyên mới; fixture A/B nguyên 60 tài liệu DONE |

## Phân loại

- Token bị từ chối: **Unknown**, Q-LUM-21. Không đủ căn cứ gọi hết hạn hoặc bug auth; cần log/policy token.
- Xử lý tài liệu mới chưa xong: **Unknown**, Q-LUM-19. Timeout 300 giây là giới hạn vận hành, không phải SLA. PDF tiến xa hơn TXT nhưng không tới DONE; không gộp thành cùng một nguyên nhân khi chưa có log worker.
- Không tạo bug ticket. Không tự kết luận PASS/FAIL hiệu năng.

## Bằng chứng

- [AI canary + bài tải bị ngắt](lumina-chat-20261015060603861-68a548-REPORT.md)
- [JSON AI](lumina-chat-20261015060603861-68a548-summary.json)
- [Cleanup/recovery AI](lumina-chat-20261015060603861-68a548-recovery.json)
- [PDF mới](lumina-pdf-20261015061750964-2357b9-REPORT.md)
- [JSON PDF và timeline HTTP/trạng thái](lumina-pdf-20261015061750964-2357b9.json)

Nhật ký dataset_config.hasEmbeddingModel trong JSON PDF chỉ kiểm field legacy embd_id; chưa đối chiếu toàn bộ tên field mới, không dùng cờ này để kết luận thiếu cấu hình model.

Snapshot load-full-pdf.js/pdf-fixtures.json mới được inspect, chưa thực thi bài tải PDF 6 VUs. Không ghi lượt chuẩn bị thành kết quả đã chạy.
