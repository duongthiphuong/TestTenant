# Báo cáo tổng hợp kiểm thử hiệu năng Portal lần lượt 6 luồng

- **Thời điểm:** 2026-10-23T11:51:34.504Z
- **Self-test:** ĐẠT (29/29)
- **Môi trường:** 29 tenant Lạng Sơn, tài khoản `quantri`, chia đều 600 CCU đọc tin và 300 CCU soạn tin / giao diện / widget. TKB vẫn `https://qc-test.qchub.vn`. Đề thi AI vẫn `https://eserver.qchub.vn`.

## Tổng hợp kết quả đo đạc

| STT | Luồng kiểm thử | Mục tiêu | Mức tải (CCU) | Thời gian chạy | Tổng Requests | P95 Duration | Tỷ lệ lỗi | Trạng thái |
|---|---|---|---|---:|---:|---:|---:|:---:|
| 1 | 1. Đọc tin tức công khai | 29 tenant Lạng Sơn, chia đều | 600 CCU (5 phút) | 306s | 46232 | 1.13s | 0.00% | **PASS** |
| 2 | 2. Soạn tin tức mới | 29 tenant Lạng Sơn, chia đều | 300 CCU (5 phút hold) | 548s | 79195 | 14.55s | 0.09% | **PASS** |
| 3 | 3. Tạo Thời khóa biểu | https://qc-test.qchub.vn | 4 CCU | 5s | 8 | 3.58s | 0.00% | **PASS** |
| 4 | 4. Tạo đề thi bằng AI | https://eserver.qchub.vn | 4 CCU | 301s | 2752 | 279.06ms | 12.42% | **FAIL** |
| 5 | 5. Cấu hình giao diện Admin (SiteLayout) | 29 tenant Lạng Sơn, chia đều | 300 CCU (5 phút hold) | 550s | 45240 | 28.13s | 3.16% | **FAIL** |
| 6 | 6. Chỉnh sửa Widget trang chủ (FlowWidget) | 29 tenant Lạng Sơn, chia đều | 300 CCU (5 phút hold) | 549s | 92879 | 9.69s | 0.30% | **PASS** |

## Danh sách file log chi tiết

- **1. Đọc tin tức công khai:** [run-read-news-20261023104209.log](run-read-news-20261023104209.log)
- **2. Soạn tin tức mới:** [run-create-news-20261023104209.log](run-create-news-20261023104209.log)
- **3. Tạo Thời khóa biểu:** [run-create-tkb-qc-20261023104209.log](run-create-tkb-qc-20261023104209.log)
- **4. Tạo đề thi bằng AI:** [run-create-exam-ai-20261023104209.log](run-create-exam-ai-20261023104209.log)
- **5. Cấu hình giao diện Admin (SiteLayout):** [run-config-admin-sitelayout-20261023104209.log](run-config-admin-sitelayout-20261023104209.log)
- **6. Chỉnh sửa Widget trang chủ (FlowWidget):** [run-config-widget-20261023104209.log](run-config-widget-20261023104209.log)
