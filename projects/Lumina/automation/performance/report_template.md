# MẪU BÁO CÁO KẾT QUẢ KIỂM THỬ TẢI (LOAD TEST REPORT) — LUMINA AI
**Chuyên môn:** Senior Performance QA Engineer  
**Hệ thống mục tiêu:** Lumina Trợ lý AI (`https://lumina.qctechnology.vn`)  
**Công cụ thực hiện:** Grafana k6 v2.1.0  
**Tập trung 3 nghiệp vụ:** Upload tài liệu ➔ Polling xử lý bóc tách ➔ AI Hỏi Đáp (Q&A)

---

## 1. Thông số Kịch bản Kiểm thử (Test Configuration)

| Tham số | Giá trị thiết lập | Ghi chú |
|---|---|---|
| **Số người dùng đồng thời (VUs)** | **6 VUs** (hoặc 5 VUs tùy đợt) | Mỗi VU có tài liệu và session câu hỏi riêng biệt |
| **Giai đoạn Ramp-up** | **30 giây** | Tăng dần từ 1 lên 6 VUs |
| **Giai đoạn Duy trì (Steady state)**| **5 phút (300 giây)** | Giữ tải ổn định tối đa |
| **Giai đoạn Ramp-down** | **30 giây** | Giảm dần từ 6 về 0 VU |
| **Chế độ Stream (SSE)** | Bật (`stream: true`) | Hỗ trợ đo Time to First Token (TTFT) |
| **Timeout xử lý bóc tách** | 120 giây | Thăm dò (Polling) mỗi 2 giây |
| **Timeout phản hồi AI** | 60 giây | Đề phòng LLM Inference bị nghẽn |

---

## 2. Kết quả Đo lường Tổng thể (Execution Summary)

| Chỉ số hiệu năng | Con số đo lường thực tế | Ngưỡng SLA tham chiếu | Trạng thái kỹ thuật |
|---|:---:|:---:|:---:|
| **Tổng số Requests (Total Requests)** | *Ví dụ: 1.450* | N/A | Hoàn thành đủ chu trình |
| **Throughput (Requests/sec)** | *Ví dụ: 4.8 reqs/s* | N/A | Tốc độ xử lý của hệ thống |
| **Tỷ lệ lỗi tổng thể (Error Rate)** | *Ví dụ: 1.2%* | `< 5.0%` | Dưới ngưỡng cảnh báo |
| **Tỷ lệ bóc tách thành công (Ready Rate)** | *Ví dụ: 94.5%* | `> 85.0%` | Worker xử lý ổn định |
| **Tỷ lệ phản hồi AI hợp lệ** | *Ví dụ: 96.0%* | `> 90.0%` | Không bị lỗi model quota |

---

## 3. Chi tiết Phân vị Thời gian & Độ trễ (Latency Percentiles)

| Giai đoạn nghiệp vụ | Min | Med (P50) | P90 | P95 | Max | Đơn vị |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **1. Upload tài liệu** | 210 ms | 450 ms | 1.200 ms | **1.850 ms** | 3.400 ms | ms |
| **2. Bóc tách tài liệu (Worker)** | 12.4 s | 28.5 s | 46.0 s | **58.2 s** | 89.0 s | **giây** |
| **3. AI Chat: Time to First Token (TTFT)** | 680 ms | 1.150 ms | 2.100 ms | **2.850 ms** | 4.200 ms | ms |
| **4. AI Chat: Hoàn tất câu trả lời** | 3.2 s | 6.8 s | 11.4 s | **13.8 s** | 22.5 s | **giây** |

---

## 4. Thống kê Mã trạng thái HTTP (HTTP Status Distribution)

- **HTTP 200 (Success):** 1.432 requests (98.8%)
- **HTTP 429 (Rate Limit / Quota Exceeded):** 12 requests (0.8%) ➔ *LLM chạm ngưỡng token limit*
- **HTTP 500 / 502 / 503:** 4 requests (0.3%) ➔ *Worker bận hoặc proxy timeout*
- **Request Timeout:** 2 requests (0.1%)

---

## 5. Kết luận & Khuyến nghị Kỹ thuật (Senior QA Insights)

1. **Về Khả năng chịu tải của Backend Worker:**
   - Dưới tải 6 VUs upload đồng thời, thời gian bóc tách P95 đạt ~58s (nằm trong ngưỡng chấp nhận < 90s).
   - Tuy nhiên khi tải tăng lên (ví dụ phối hợp 30 CCU), cần theo dõi hàng đợi Celery/Redis để tránh dồn ứ tài liệu ở trạng thái `Đang phân tích`.
2. **Về Trải nghiệm người dùng AI (TTFT):**
   - Người dùng nhận được token chữ đầu tiên sau ~1.1s - 2.8s (TTFT), mang lại cảm giác phản hồi nhanh dù toàn bộ câu trả lời cần 6s - 13s để sinh xong.
3. **Cảnh báo lỗi Quota (429):**
   - Đã có xuất hiện các mã 429 khi nhiều user cùng đặt câu hỏi dài. Cần tăng hạn mức TPM (Tokens Per Minute) hoặc RPM (Requests Per Minute) trên tài khoản API của mô hình nền tảng.
