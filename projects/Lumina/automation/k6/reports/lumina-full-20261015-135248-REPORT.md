# Báo cáo full workflow performance Lumina

URL: https://lumina.qctechnology.vn · Frontend: /entry/js/index-DCHjkzIq.js · Backend version: chưa biết.

Thời điểm UTC: 2026-10-15T06:52:54.985Z → 2026-10-15T06:58:16.150Z · Tài khoản: user_1 · Một token dùng chung.

Run ID: lumina-full-20261015-135248

**Kết quả: BLOCKED. Tải 6 VUs chưa bắt đầu vì canary không hoàn tất. Không có P95, RPS hoặc tỷ lệ lỗi pha tải để báo cáo.**

| Bước | Quan sát |
|---|---|
| Self-test | k6 24/24; measurement-integrity 29/29 |
| Đúng hệ, đăng nhập | Build khớp; users/me HTTP 200/code 0 |
| Upload TXT tổng hợp | HTTP 200/code 0; 889.27 ms |
| Xử lý tài liệu | DONE, progress 1; khoảng 10.26 giây sau response ingest |
| Trợ lý/session | Đã tạo; xác minh gắn đúng dataset |
| AI chat | Timeout 300000.13 ms; status 0/error_code 1050; chưa xác minh đáp án/lưu hội thoại |
| Cleanup ban đầu | 4 request HTTP 401; script báo CLEANUP_FAILED |
| Phục hồi | Token mới, dừng AI, xoá session/trợ lý/dataset; đọc lại còn 0 dataset và 0 trợ lý của RUN_ID |

Phạm vi yêu cầu: full workflow upload → ingest → DONE → tạo trợ lý → session → AI SSE → xác minh lưu → cleanup. Lịch tải dự kiến 0→6 VUs/30 giây, giữ 5 phút, giảm 30 giây; sáu luồng của cùng danh tính, không phải sáu người dùng độc lập. Cổng canary chặn toàn bộ pha tải theo E-01/E-03 và quy trình run-tc Phase 0.5.

Nhãn sơ bộ: **Unknown** cho nguyên nhân timeout/401. Giới hạn chờ 300 giây là giới hạn vận hành, không phải SLA. EXPECTED_SSE là nhãn decoder sau transport timeout, không chứng minh server trả sai Content-Type. Không đủ căn cứ kết luận hết hạn token, lỗi worker, lỗi AI hoặc bug sản phẩm. Không retry và không tạo ticket. Thiếu SLA được theo dõi tại Q-LUM-20; chính sách token tại Q-LUM-21.

Đối chứng: lượt cũ bị kẹt RUNNING; lần này chính document ID mới đã DONE trước khi gọi AI. Không suy ra toàn bộ pipeline đã phục hồi hoặc so sánh các số đo này với bài GET 6 VUs trước đây. TTFT chưa đo.

Dev cần đối chiếu log chat/inference và auth trong khoảng 13:53–13:58 ngày 15/10/2026 (UTC+7), kiểm tra TTL/thu hồi token và lý do SSE chưa hoàn tất. Xác minh lại canary trọn luồng trước khi mở tải.

## Bằng chứng

- [Báo cáo JSON](lumina-full-20261015-135248-summary.json)
- [Log sự kiện](lumina-full-20261015-135248-events.log)
- [Raw k6](lumina-full-20261015-135248-raw.json)
- [Summary k6 gốc](lumina-full-20261015-135248.json)
- [Phục hồi session/trợ lý](lumina-full-20261015-135248-recovery.json)
- [Xác minh cleanup](lumina-full-20261015-135248-cleanup.json)
- [Cấu hình lượt chạy](lumina-full-20261015-135248-config.json)

Summary gốc giữ nguyên CLEANUP_FAILED để truy vết. Báo cáo này bổ sung bằng chứng phục hồi sau lượt chạy. Thời điểm bắt đầu lấy từ event fingerprint; handleSummary có context riêng nên thời điểm started trong summary gốc không dùng làm thời điểm bắt đầu thực tế. Không dùng http_* của canary làm số liệu tải.
