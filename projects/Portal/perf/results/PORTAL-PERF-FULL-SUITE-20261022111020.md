# Báo cáo tổng hợp kiểm thử hiệu năng Portal lần lượt 6 luồng

- **Thời điểm:** 2026-10-22T11:56:49.487Z
- **Self-test:** ĐẠT (29/29)
- **Môi trường:** `https://qc-test.qchub.vn` & `https://eserver.qchub.vn`

## Tổng hợp kết quả đo đạc

| STT | Luồng kiểm thử | Mục tiêu | Mức tải (CCU) | Thời gian chạy | Tổng Requests | P95 Duration | Tỷ lệ lỗi | Trạng thái |
|---|---|---|---|---:|---:|---:|---:|:---:|
| 1 | 1. Đọc tin tức công khai | https://qc-test.qchub.vn | 600 CCU (5 phút) | 309s | 23434 | 6.37s | 0.00% | **PASS** |
| 2 | 2. Soạn tin tức mới | https://qc-test.qchub.vn | 300 CCU (5 phút hold) | 570s | 4076 | 1m0s | 49.63% | **FAIL** |
| 3 | 3. Tạo Thời khóa biểu | https://qc-test.qchub.vn | 4 CCU | 186s | 272 | 212.88ms | 0.00% | **PASS** |
| 4 | 4. Tạo đề thi bằng AI | https://eserver.qchub.vn | 4 CCU | 301s | 2736 | 286.53ms | 12.42% | **FAIL** |
| 5 | 5. Cấu hình giao diện Admin (SiteLayout) | https://qc-test.qchub.vn | 300 CCU (5 phút hold) | 571s | 7199 | 56.46s | 33.79% | **FAIL** |
| 6 | 6. Chỉnh sửa Widget trang chủ (FlowWidget) | https://qc-test.qchub.vn | 300 CCU (5 phút hold) | 546s | 7939 | 30s | 50.00% | **FAIL** |

## Danh sách file log chi tiết

- **1. Đọc tin tức công khai:** [run-read-news-20261022111020.log](run-read-news-20261022111020.log)
- **2. Soạn tin tức mới:** [run-create-news-20261022111020.log](run-create-news-20261022111020.log)
- **3. Tạo Thời khóa biểu:** [run-create-tkb-qc-20261022111020.log](run-create-tkb-qc-20261022111020.log)
- **4. Tạo đề thi bằng AI:** [run-create-exam-ai-20261022111020.log](run-create-exam-ai-20261022111020.log)
- **5. Cấu hình giao diện Admin (SiteLayout):** [run-config-admin-sitelayout-20261022111020.log](run-config-admin-sitelayout-20261022111020.log)
- **6. Chỉnh sửa Widget trang chủ (FlowWidget):** [run-config-widget-20261022111020.log](run-config-widget-20261022111020.log)
