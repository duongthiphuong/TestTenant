# Hướng Dẫn Grafana k6 Load Test — Hệ Thống AI Lumina (5–6 VUs / 30 CCU)
**Chuyên môn:** Senior Performance QA Engineer  
**Hệ thống kiểm thử:** Trợ lý AI Kho Tri Thức Nội Bộ Lumina (`https://lumina.qctechnology.vn`)  
**Công cụ thực thi:** Grafana k6 v2.1.0  
**Kịch bản duy nhất:** [load_test.js](file:///C:/Users/qctec/Downloads/QC/projects/Lumina/automation/performance/load_test.js) (Thực hiện trọn vẹn luồng liên hoàn của từng người dùng)

---

## 1. Chu Trình Kiểm Thử Liên Hoàn (End-to-End Workflow)

Toàn bộ quá trình kiểm thử được đóng gói trong **MỘT SCRIPT DUY NHẤT** (`load_test.js`). Mỗi Virtual User (VU) trong số 5–6 VUs sẽ thực hiện tuần tự từ đầu đến cuối một chu trình người dùng hoàn chỉnh:

```
[Virtual User i]
   │
   ├─► 1. Đăng nhập ───────────────► Gửi POST /api/v1/auth/login, lấy JWT Bearer Token.
   │
   ├─► 2. Phân vùng dữ liệu ────────► Tạo Dataset & Assistant riêng cho VU để tránh nhiễu dữ liệu.
   │
   ├─► 3. Upload tài liệu ──────────► Upload file riêng từ ma trận dữ liệu (Multipart Form).
   │                                  [Đo Upload Response Time]
   │
   ├─► 4. Kích hoạt bóc tách ───────► Gửi POST /api/v1/documents/ingest để bắt đầu xử lý.
   │
   ├─► 5. Polling trạng thái ───────► Lặp GET kiểm tra tiến trình mỗi 2 giây đến khi DONE.
   │                                  [Đo Document Processing Time & Khả năng chịu tải Worker]
   │
   └─► 6. AI Hỏi Đáp (Q&A) ─────────► Đặt câu hỏi liên quan trực tiếp đến tài liệu vừa upload.
                                      [Đo TTFT qua SSE Stream & Tổng thời gian AI trả lời]
```

---

## 2. Cấu Trúc Thư Mục Tinh Gọn

```
projects/Lumina/automation/performance/
├── load_test.js                    # ★ SCRIPT DUY NHẤT: Chạy trọn vẹn luồng liên hoàn bằng k6
├── chat-adapter.js                 # Adapter tương thích API Lumina Chat & Session
├── protocol.mjs                    # Hợp đồng API & giao thức tích hợp
├── config.json                     # Cấu hình tập trung (URL, VUs, Stage, Timeouts)
├── run_qa_node.bat                 # Trình khởi chạy 1-Click trên Windows
├── cleanup_testdata.js             # Dọn dẹp dữ liệu sau test (luật D-01/D-02)
├── auto_get_token.js               # Tiện ích tự động lấy token qua Playwright
├── report_template.md              # Mẫu báo cáo kết quả Markdown
├── report_template.json            # Mẫu báo cáo kết quả JSON
├── data/
│   ├── vu_workload_matrix.json     # Ma trận file & câu hỏi riêng biệt cho từng VU (1-6)
│   ├── doc_1_nhan_su.txt           # Tài liệu VU 1: Quy chế nhân sự & chính sách
│   ├── doc_2_cong_nghe.txt         # Tài liệu VU 2: Tiêu chuẩn Unit Test & CI/CD
│   ├── doc_3_tai_chinh.txt         # Tài liệu VU 3: Báo cáo tài chính & định mức chi phí
│   ├── doc_4_an_toan.txt           # Tài liệu VU 4: Quy định ATTT ISO 27001
│   ├── doc_5_van_hanh.txt          # Tài liệu VU 5: Hướng dẫn giám sát GPU & vận hành
│   ├── doc_6_du_an.txt             # Tài liệu VU 6: Kế hoạch quản trị dự án & SLA
│   ├── sample_doc.pdf              # File PDF mẫu
│   └── questions.json              # Ngân hàng câu hỏi bổ sung
└── reports/                        # Nơi lưu báo cáo thực thi các lần chạy k6
```

---

## 3. Cấu Hình Tải (Load Profile)

- **Số người dùng đồng thời (VUs):** Mặc định **6 VUs** (hỗ trợ điều chỉnh thành 5 VUs).
- **Phối hợp Team:** 5 bạn QA cùng chạy script này ➔ Tổng tải đạt **30 CCU** đồng thời.
- **Các giai đoạn tải (Stages):**
  - **Ramp-up (30s):** Tăng dần đều từ 1 lên 6 VUs.
  - **Steady State (5 phút):** Duy trì tải ổn định 6 VUs trong 5 phút.
  - **Ramp-down (30s):** Giảm tải an toàn về 0 VU.

---

## 4. Hướng Dẫn Chạy Bằng Lệnh CLI

Mở terminal tại thư mục `projects/Lumina/automation/performance/`:

```bash
# 1. Chạy chuẩn 6 VUs (30s ramp-up -> 5m duy trì -> 30s ramp-down):
k6 run load_test.js

# 2. Điều chỉnh xuống 5 VUs (khi cần giảm tải):
k6 run -e VUS=5 load_test.js

# 3. Chạy thử nghiệm nhanh (Smoke test 1 VU, 1 lần lặp):
k6 run --vus 1 --iterations 1 load_test.js

# 4. Khi team phối hợp 5 QA để đạt 30 CCU (mỗi QA gán index từ 1 đến 5):
k6 run -e QA_INDEX=1 load_test.js
```

---

## 5. Kết Quả Thu Được & Dọn Dẹp

- Sau khi chạy, k6 sẽ tự động xuất báo cáo chi tiết ra 2 file:
  - **`summary.md`**: Báo cáo Markdown tổng hợp P95, Throughput, mã HTTP (200, 429, 500, 502, 503).
  - **`summary.json`**: Báo cáo JSON chi tiết toàn bộ các metrics.
- Để dọn dẹp các dataset do k6 tạo ra sau buổi test (tuân thủ luật D-01 & D-02):
  ```bash
  node cleanup_testdata.js
  ```
