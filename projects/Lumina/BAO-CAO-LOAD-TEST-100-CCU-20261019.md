# BÁO CÁO KIỂM THỬ HIỆU NĂNG HỆ THỐNG LUMINA (LOAD TEST 100 CCU)

- **Môi trường kiểm thử:** `https://lumina.qctechnology.vn`
- **Thời gian thực hiện:** Ngày 19/10/2026 (11:41 – 11:51)
- **Công cụ kiểm thử:** k6 (Distributed Virtual Users)
- **Quy mô kiểm thử:** **100 Concurrent Users (CCU / VUs)**
- **Kịch bản tăng tải (Workload Model):**
  - **Ramp-up (Tăng tải dần):** 2 phút (từ 0 lên 100 VUs)
  - **Hold (Duy trì tải đỉnh):** 6 phút ở mức 100 VUs
  - **Ramp-down (Hạ tải):** 1 phút về 0
- **Phạm vi kiểm thử:** Full End-to-End Workflow (Tạo bộ dữ liệu → Đọc → Cập nhật đổi tên → Upload file PDF → Ingest/bóc tách tài liệu → Khởi tạo Trợ lý AI → Hỏi đáp AI qua SSE Stream → Dọn dẹp session/trợ lý và Xóa bộ dữ liệu).

---

## I. TÓM TẮT KẾT QUẢ CHÍNH (EXECUTIVE SUMMARY)

1. **Khả năng chịu tải tốt:** Hệ thống chịu tải thành công ở mức **100 CCU đồng thời**, xử lý liên tục **32.924 requests** với thông lượng đạt **60.63 req/s** trong suốt hơn 9 phút.
2. **Tỷ lệ thành công cực cao (99.89%):** Chỉ có 37 request lỗi nhỏ do timeout mạng ngắt kết nối (`0.11%`), **hoàn toàn không ghi nhận bất kỳ lỗi máy chủ nào (HTTP 500, 502, 503 = 0)**.
3. **Trợ lý AI phản hồi rất nhanh:** Thời gian phản hồi câu hỏi AI (P95) đạt **2.05 giây** (ngưỡng chấp nhận < 20s), không bị nghẽn rate limit (HTTP 429 = 0).
4. **Độ chính xác nội dung AI:** Đạt **98.8%** độ khớp với đáp án tham chiếu theo tài liệu upload.
5. **Dọn dẹp dữ liệu hoàn tất:** 100% dữ liệu phát sinh trong quá trình test đã được dọn sạch tự động ngay sau phiên chạy, không để lại dữ liệu rác trên môi trường.

---

## II. BẢNG CHỈ SỐ HIỆU NĂNG CHI TIẾT (KEY METRICS)

### 1. Tổng quan lưu lượng & Tải

| Chỉ số | Kết quả đo được | Ngưỡng tham chiếu | Đánh giá |
|---|---:|---:|:---:|
| **Tổng số request** | **32.924** | — | Quy mô tải lớn |
| **Request thành công** | **32.887** | — | **99.89%** |
| **Request thất bại** | **37** | — | **0.11%** |
| **Thông lượng (Throughput)** | **60.63 req/s** | — | Ổn định xuyên suốt |
| **Chu trình nghiệp vụ hoàn tất** | **1.173 chu trình** | — | Full workflow E2E |
| **Tỷ lệ lỗi chu trình** | **3.1%** (38/1.211) | < 5.0% | **Đạt** |

---

### 2. Thời gian đáp ứng từng giai đoạn (Latency Breakdown)

| Thao tác nghiệp vụ | Median (50%) | P90 | **P95 (Tiêu chuẩn)** | P99 | Ngưỡng tham chiếu | Đánh giá |
|---|---:|---:|---:|---:|---:|:---:|
| **1. Upload file PDF** | 114 ms | 212 ms | **290 ms** | 896 ms | 5.000 ms | **Rất nhanh** |
| **2. Xử lý Ingest tài liệu** | 27.5 s | 84.0 s | **88.2 s** | 91.9 s | 120 s | **Tốt dưới tải 100 CCU** |
| **3. Trợ lý AI phản hồi (SSE)** | 1.52 s | 1.92 s | **2.05 s** | 16.64 s | 20 s | **Rất nhanh** |
| **4. Toàn bộ chu trình E2E** | 30.4 s | 89.4 s | **93.9 s** | 109.6 s | — | Đạt |

---

### 3. Phân tích lỗi & Trạng thái hệ thống

| Mã trạng thái / Loại lỗi | Số lượng | Nguyên nhân & Phân tích |
|---|---:|---|
| **HTTP 500 / 502 / 503** | **0** | Backend, Nginx Gateway và Worker ổn định 100%, không bị crash. |
| **HTTP 429 (Rate Limit)** | **0** | Hệ thống điều phối quota LLM / Token tốt, không bị nghẽn API bên ngoài. |
| **HTTP 0 / Transport Timeout** | **32** | Xảy ra rải rác khi nhiều VUs cùng gửi lệnh xóa (delete) và đóng kết nối đồng thời ở tải đỉnh. Chiếm tỷ lệ rất nhỏ (0.09%). |
| **Processing Timeout** | **1** | Chỉ có 1 tài liệu bị chậm hàng đợi xử lý bóc tách quá thời gian chờ. |

---

## III. KẾT LUẬN & ĐỀ XUẤT

- **Kết luận:** Hệ thống Lumina phiên bản hiện tại đáp ứng **rất tốt mức tải 100 người dùng đồng thời (100 CCU)** ở mọi mắt xích: từ bóc tách tài liệu, quản lý dataset đến khả năng sinh câu trả lời của Trợ lý AI.
- **Khuyến nghị cho Dev Team:**
  - Tối ưu nhẹ luồng `DELETE /api/v1/datasets` ở database để tránh tình trạng khóa bảng hoặc nghẽn connection pool khi nhiều người dùng cùng dọn dẹp dữ liệu ở tải lớn.
  - Sẵn sàng năng lực hạ tầng cho các mốc tải thực tế tương đương 100 CCU.
