# TÓM TẮT HIỆU NĂNG LUMINA — LOAD TEST 100 CCU

> **Môi trường:** `https://lumina.qctechnology.vn` | **Quy mô:** 100 CCU | **Thời gian:** 19/10/2026  
> **Kịch bản:** Ramp-up 2m ➔ Giữ đỉnh 6m ➔ Ramp-down 1m (Full E2E: CRUD + Ingest PDF + Chat AI)

---

## 1. Mô hình tăng tải & Kết quả thực thi

```mermaid
graph LR
    A[0 CCU] -->|Tăng tải 2 phút| B[100 CCU Đỉnh]
    B -->|Duy trì ổn định 6 phút| C[100 CCU]
    C -->|Hạ tải 1 phút| D[0 CCU]
    
    style B fill:#2ecc71,stroke:#27ae60,stroke-width:2px,color:#fff
    style C fill:#2ecc71,stroke:#27ae60,stroke-width:2px,color:#fff
```

```mermaid
pie title Tỷ lệ thành công Request (Tổng 32.924 requests)
    "Thành công (99.89%)" : 32887
    "Lỗi kết nối / Timeout (0.11%)" : 37
```

---

## 2. So sánh độ trễ P95 thực tế vs Ngưỡng cho phép

```mermaid
xychart-beta
    title "Thời gian đáp ứng P95 so với Ngưỡng tham chiếu (Giây)"
    x-axis ["Upload PDF", "Xử lý Ingest", "AI Chat SSE"]
    y-axis "Thời gian (giây)" 0 --> 130
    bar [0.29, 88.2, 2.05]
    line [5.0, 120.0, 20.0]
```
*(Cột: Đo được thực tế | Đường line: Ngưỡng tối đa cho phép)*

---

## 3. Bảng chỉ số chính (Executive Summary)

| Hạng mục đo | Thực tế | Chuẩn cho phép | Trạng thái |
|---|---:|---:|:---:|
| **Thông lượng (Throughput)** | **60.63 req/s** | — | **Rất tốt** |
| **Tỷ lệ request lỗi** | **0.11%** (37/32.924) | < 5.0% | **Đạt** |
| **AI Chat phản hồi (P95)** | **2.05 s** | < 20.0 s | **Rất nhanh** |
| **Độ chính xác nội dung AI** | **98.8%** | > 95.0% | **Đạt** |
| **Lỗi hệ thống (500, 502, 503)** | **0** | 0 | **Tuyệt đối** |
| **Lỗi hạn mức AI (HTTP 429)** | **0** | 0 | **Không nghẽn** |
| **Dọn dẹp dữ liệu rác** | **100% sạch** | 100% | **Đạt chuẩn** |

---

## 4. Đánh giá nhanh

- **Hệ thống:** Vận hành bền bỉ ở mức 100 người dùng đồng thời, không lỗi máy chủ (0 crash).
- **Trợ lý AI:** Phản hồi mượt mà (~2s/câu hỏi), bám sát tài liệu đã tải lên.
- **Lưu ý cho Dev:** Tối ưu nhẹ cơ chế xóa đồng thời (`DELETE /api/v1/datasets`) ở database khi tải đỉnh.
