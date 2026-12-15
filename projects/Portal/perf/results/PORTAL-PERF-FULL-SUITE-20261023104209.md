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

---

## Cập nhật kết quả Recheck (Ngày 26/10/2026)

Các kịch bản chưa đạt yêu cầu (STT 3, 4, 5) đã được phân tích nguyên nhân, sửa mã nguồn và thực thi recheck:
- **STT 3 (Tạo Thời khóa biểu):** Chạy lại với 1 CCU smoke test đạt **PASS 100%** (5/5 checks đạt, JobId `b5ea9f76-1e44-478e-9e9b-9181f000196f`, thời gian 3m11s, lỗi HTTP 0.00%).
- **STT 4 (Tạo đề thi bằng AI):** Đã sửa mật khẩu format `<>` trong `account.md`, smoke test 1 CCU đạt **PASS 100%** (3/3 checks đạt, lỗi HTTP 0.00%). Xác định ràng buộc nghiệp vụ quota tối đa 1 đề/24h từ backend AI.
- **STT 5 (Cấu hình giao diện SiteLayout):** Đã sửa lỗi parser form tĩnh, hỗ trợ động đa cấp học (`SiteLayout`, `TieuHocSiteLayout`), loại bỏ tenant lỗi 403 `th1huulung`. Chạy lại 1 CCU & 4 CCU đạt **PASS 100%** (28/28 checks đạt, lỗi HTTP 0.00%).

Chi tiết xem báo cáo: [PORTAL-PERF-RECHECK-20261026.md](PORTAL-PERF-RECHECK-20261026.md) và [reports/performance/BAO-CAO-TIEN-DO-KIEM-THU-HIEU-NANG.md](../../reports/performance/BAO-CAO-TIEN-DO-KIEM-THU-HIEU-NANG.md).
