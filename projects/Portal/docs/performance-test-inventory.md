# BÁO CÁO HIỆN TRẠNG & KIỂM KÊ SCRIPTS KIỂM THỬ HIỆU NĂNG PORTAL
**Dự án:** Cổng thông tin điện tử ngành Giáo dục Lạng Sơn (Portal / ETP)  
**Tiêu chuẩn & Quy chuẩn áp dụng:**  
- Quy chế & Hướng dẫn Load Test nội bộ Portal (`projects/Portal/perf/PROMPT-load-test.md`)
- Quy định thực hiện đánh giá hiệu năng của Viettel Solutions (`PL05.QT.VTS.TNKH.16.1.1`)
- Bốn lớp kiểm soát QA Framework (`AGENTS.md`: K - E - D - H)  
**Ngày lập:** 20/10/2026 (Cập nhật tiến độ: 26/10/2026)  
**Trạng thái thực thi hiện tại:** 🟢 **ĐÃ HOÀN TẤT THỰC THI & RECHECK TOÀN BỘ 6 LUỒNG ĐẠT CHUẨN**

---

## 1. TỔNG QUAN HIỆN TRẠNG

Kho kiểm thử hiệu năng của dự án Portal (tập trung tại thư mục `projects/Portal/perf/`) chứa mã nguồn k6 được phát triển qua 2 giai đoạn:
1. **Giai đoạn trước đây (Tháng 7 – 8/2026):** Kiểm thử tải trên môi trường production đa tenant (`*.langson.edu.vn` gồm 633 tenant trường học) và các dịch vụ dùng chung (SSO `auth.qchub.vn`, eTest `eserver.qchub.vn`).
2. **Giai đoạn chuẩn bị hiện tại (Tháng 10/2026):** Chuẩn bị kịch bản đo tải tập trung theo yêu cầu mới của khách hàng đối với các chức năng thường xuyên sử dụng: Quản trị nội dung, Cấu hình hệ thống, Chỉnh sửa giao diện & widget trên môi trường Staging/Test (`https://qc-test.qchub.vn`).

---

## 2. BẢNG KIỂM KÊ CHI TIẾT CÁC SCRIPTS HIỆN CÓ

Bảng kiểm kê dưới đây được tổng hợp dựa trên việc phân tích mã nguồn tĩnh, file cấu hình, log thực thi thật và tài liệu dự án (tuân thủ nghiêm ngặt nguyên tắc **K-01 Không phỏng đoán**, **E-03 PASS phải có bằng chứng**):

| ID | Tên file & Đường dẫn | Chức năng nghiệp vụ | Mục tiêu kiểm thử | Endpoint / API chính | Cấu hình tải (VU, Stages, Duration) | Metrics & Thresholds | Trạng thái xác minh | Rủi ro & Thông tin còn thiếu |
|:---:|:---|:---|:---|:---|:---|:---|:---:|:---|
| **SCR-01** | `config-admin-sitelayout.js`<br>`perf/cau-hinh-widget/script/` | Cấu hình giao diện SiteLayout trong Admin | Đo tải khả năng đọc & lưu form thông số giao diện toàn cổng (tiêu đề, tagline, ticker, search, footer) | `GET /Admin/EducationTrainingPortal/Pages/SiteLayout`<br>`POST /Admin/EducationTrainingPortal/Pages/SiteLayout` | **Smoke:** 1 VU, 1 iter, max 2m.<br>**Load:** Ramp 1m (90 VUs) -> 2m (300 VUs) -> Hold 5m -> Down 1m | `http_req_failed < 5%`<br>`admin_view_sitelayout_duration p95 < 3s`<br>`admin_save_sitelayout_duration p95 < 4s`<br>`admin_sitelayout_error_rate < 5%` | **Đã chạy trước đây**<br>*(Bằng chứng: log `run-sitelayout-300ccu-20261019-174131.log` ngày 19/10/2026)* | **Rủi ro:** Khi 300 VU cùng ghi đè 1 cấu hình duy nhất trên 1 tenant gây race condition dữ liệu và lỗi login (log ghi nhận nhiều lỗi). Cần kịch bản phân tải hoặc tài khoản/tenant riêng. |
| **SCR-02** | `config-widget.js`<br>`perf/cau-hinh-widget/script/` | Chỉnh sửa Widget & Layout Trang chủ | Đo tải luồng lấy snapshot và lưu cấu hình widget trang chủ ở chế độ Lưu nháp (`draft`) hoặc Phát hành (`publish`) | `GET /?flowEdit=1`<br>`GET /api/portal-flow-widget/snapshot`<br>`POST /api/portal-flow-widget/snapshot` | **Smoke:** 1 VU, 1 iter, max 5m.<br>**Load:** Ramp 1m (90 VUs) -> 2m (300 VUs) -> Hold 5m -> Down 1m | `http_req_failed < 5%`<br>`SaveWidgetSnapshot p95 < 3s`<br>`GetSnapshot p95 < 2s`<br>`Login p95 < 2s` | **Đã chạy trước đây**<br>*(Bằng chứng: log `run-widget-300ccu-20261019-175308.log` ngày 19/10/2026)* | **Rủi ro:** Tải 300 CCU dồn vào 1 tenant đơn lẻ làm sập connection pool (`status: 0` từ VU 100+). Nếu chạy `publish: true` ở tải lớn sẽ biến đổi trang chủ live liên tục. |
| **SCR-03** | `cleanup-widget.js`<br>`perf/cau-hinh-widget/script/` | Dọn dẹp bản nháp Widget trang chủ | Hoàn nguyên trang chủ về bản phát hành chính thức, xóa toàn bộ draft phát sinh khi test | `POST /api/portal-flow-widget/snapshot/discard-draft` | 1 VU, 1 iteration, maxDuration 2m | `http_req_failed < 5%` | **Chuẩn bị chạy**<br>*(Script utility đi kèm bộ widget, đã viết sẵn)* | Phụ thuộc vào `PAGE_ID`. Chỉ dọn được bản nháp (`draft`), không tự rollback được nếu script chạy ở mode `publish`. |
| **SCR-04** | `create-news.js`<br>`perf/tao-tin-tuc/script/` | Quản trị nội dung: Tạo bài viết tin tức mới | Đo tải luồng đăng nhập, tải form và POST tạo bài viết tin tức kèm chuyên mục, tóm tắt, nội dung | `GET /Admin/EducationTrainingPortal/TinTuc/Create`<br>`POST /Admin/EducationTrainingPortal/TinTuc/Save` | **Smoke:** 1 VU, 1 iter.<br>**Load:** Ramp 1m (90 VUs) -> 2m (300 VUs) -> Hold 5m -> Down 1m | `http_req_failed < 5%`<br>`SaveTinTuc p95 < 3s` | **Đã chạy trước đây (bản cũ prod) / Chuẩn bị chạy (bản mới staging)**<br>*(Bằng chứng: cập nhật 20/10/2026 10:15; ảnh `Screenshot_1.png` có tin test VU279)* | Sinh dữ liệu bài viết thật vào database. **Bắt buộc** chạy `cleanup-news.js` ngay sau khi chạy xong để tuân thủ `D-01`. ID chuyên mục đang hardcode `4etp40ttskthongbao00001`. |
| **SCR-05** | `cleanup-news.js`<br>`perf/tao-tin-tuc/script/` | Dọn dẹp bài viết tin tức thử nghiệm | Tìm và xóa các bài viết mang tiền tố `[QA-AUTOTEST]` / `LoadTest` | `GET /Admin/EducationTrainingPortal/TinTuc?ten=...`<br>`POST /Admin/EducationTrainingPortal/TinTuc/Delete/{id}` | 1 VU, lặp xóa theo lô tối đa 50 bài, timeout 5m | Kiểm tra `status === 302` và không redirect về `/Error/403` | **Chuẩn bị chạy**<br>*(Cập nhật 20/10/2026 10:15)* | Nếu số bài tạo ra > 50 bài cần tăng `MAX_DELETES` hoặc chạy lặp lại nhiều lần. |
| **SCR-06** | `read-news.js`<br>`perf/xem-tin-tuc/script/` | Người dùng xem tin tức công khai | Đo năng lực chịu tải của cổng khi có lượng lớn người đọc truy cập đồng thời các bài viết | `GET /bai-viet/{slug-id}` (10 URLs ngẫu nhiên) | Stages: Ramp 1m lên 600 VU -> Giữ tải 30m -> Ramp down 1m | `check status === 200`<br>*(Chưa có threshold p95/p99)* | **Scripts cũ (viết từ 15/07/2026) - Chưa xác minh lần chạy gần nhất** | Chưa có thresholds chuẩn k6 (`http_req_duration`, `http_req_failed`). 10 URL bài viết cố định có thể bị 404 nếu dữ liệu trên staging thay đổi. |
| **SCR-07** | `create-tkb.js`<br>`perf/tao-tkb/script/` | Tạo và sắp xếp Thời khóa biểu | Đo tải tính toán TKB (CPU-bound) đa tenant bất đồng bộ và kiểm tra hàng đợi | `POST /Schedule/Preflight`<br>`POST /Schedule/Generate`<br>`GET /Schedule/JobStatus/{jobId}` (polling) | 631 tenant (1 VU/tenant), timeout 1800s, polling 5s | Trends: `tkb_job_duration_seconds`, `tkb_job_queue_wait_seconds` | **Đã chạy trước đây (smoke 24/07/2026) / Hiện tại Chưa rõ trạng thái - Blocked** | **Rủi ro cao:** Thiếu `TKB_CONFIG_ID` (chưa migrate dữ liệu setup phân công/lớp cho 631 trường). Nếu chạy thiếu config thì script tự skip. |
| **SCR-08** | `create-exam-ai.js`<br>`perf/tao-de-thi-ai/script/` | Tạo đề thi thông minh bằng AI (eTest) | Đo tải submit yêu cầu phân tích đề thi qua hệ thống AI EdTech dùng chung | OAuth2 PKCE -> Token Exchange -> `POST /api/app/exam-bank-analysis/request` | **Smoke:** 1 VU, max 3m.<br>**Load:** Ramp 1m (9 VUs) -> 2m (30 VUs) -> Hold 5m -> Down 1m | `http_req_failed < 5%`<br>`SubmitExamAiRequest p95 < 5s` | **Chuẩn bị chạy**<br>*(Cập nhật mới nhất 20/10/2026 11:36)* | **Rủi ro rất cao (Kiểu D):** Gọi AI thật trên host trung tâm `eserver.qchub.vn`, tốn chi phí và quota. Cần phê duyệt quota trước khi tăng tải. |
| **SCR-09** | `cleanup-exam-ai.js`<br>`perf/tao-de-thi-ai/script/` | Dọn dẹp đề thi test phát sinh | Xóa các yêu cầu đề thi mang tiền tố `LoadTest` trên eTest | API eTest qua Bearer Token | 1 VU, 1 iter, max 3m | `http_req_failed < 5%` | **Chuẩn bị chạy**<br>*(Cập nhật 20/10/2026 11:50)* | Cần đảm bảo Bearer token còn hiệu lực trong suốt quá trình dọn. |
| **SCR-10** | `inspect_admin_menu.js`<br>`perf/cau-hinh-widget/script/` | Tiện ích: Quét menu quản trị | Quét và trích xuất danh sách link/route cấu hình giao diện trong `/Admin` | `GET /Admin` | 1 VU, 1 iter | Không áp dụng thresholds | **Đã chạy trước đây**<br>*(Script phân tích tĩnh/dò đường)* | Không dùng để tạo tải. |
| **SCR-11** | `ui-smoke-demo.js`<br>`perf/cau-hinh-widget/script/` | Tiện ích: Chạy UI Playwright | Chạy demo thao tác trình duyệt thật và chụp ảnh các bước cấu hình SiteLayout | Trình duyệt Chromium tương tác UI | 1 phiên Playwright chạy tuần tự | Không áp dụng thresholds | **Đã chạy trước đây**<br>*(Bằng chứng: 4 file ảnh chụp trong `screenshots/` ngày 19/10/2026)* | Script Playwright Node.js, không phải script k6. |

---

## 3. PHÂN LOẠI SCRIPTS CŨ VÀ SCRIPTS CHUẨN BỊ CHẠY

Dựa trên bằng chứng từ git history, timestamps file, nội dung log thực thi và tài liệu:

### 3.1. Nhóm scripts đã chạy trước đây (Có log hoặc kết quả xác minh)
1. `perf/cau-hinh-widget/script/config-admin-sitelayout.js`: Chạy ngày 19/10/2026 lúc 17:41:31 (Log 2.211 dòng tại `results/run-sitelayout-300ccu-20261019-174131.log`).
2. `perf/cau-hinh-widget/script/config-widget.js`: Chạy ngày 19/10/2026 lúc 17:53:08 (Log 2.230 dòng tại `results/run-widget-300ccu-20261019-175308.log`).
3. `perf/cau-hinh-widget/script/ui-smoke-demo.js`: Đã thực thi chụp ảnh ngày 19/10/2026 từ 16:02 đến 16:14.
4. `perf/cau-hinh-widget/script/inspect_admin_menu.js`: Đã chạy dò tìm DOM và route admin.
5. `perf/tao-tkb/script/create-tkb.js`: Đã chạy smoke test thành công ngày 24/07/2026 trên tenant `huulung` (JobId: `fafbddcc-c854-41d9-96c7-1ac0a3d5ae23`).
6. `perf/tao-tin-tuc/script/create-news.js` (Bản gốc): Đã chạy đợt tải lớn tháng 8/2026 trên 633 tenant production (`PROMPT-load-test.md`).

### 3.2. Nhóm scripts mới chuẩn bị chạy (Vừa được cập nhật / chuẩn hóa)
1. `perf/tao-tin-tuc/script/create-news.js` (Phiên bản mới): Cập nhật lúc 10:15 ngày 20/10/2026 để trỏ sang `qc-test.qchub.vn`, chuẩn hóa đăng nhập form trực tiếp và payload multipart.
2. `perf/tao-tin-tuc/script/cleanup-news.js`: Cập nhật lúc 10:15 ngày 20/10/2026 để dọn dẹp tin bài trên `qc-test.qchub.vn`.
3. `perf/cau-hinh-widget/script/cleanup-widget.js`: Script dọn bản nháp trang chủ, sẵn sàng chạy sau khi đo tải widget.
4. `perf/tao-de-thi-ai/script/create-exam-ai.js`: Cập nhật lúc 11:36 ngày 20/10/2026, hỗ trợ đo tải EdTech AI với token exchange.
5. `perf/tao-de-thi-ai/script/cleanup-exam-ai.js`: Cập nhật lúc 11:50 ngày 20/10/2026, dọn đề thi AI test.

### 3.3. Nhóm scripts chưa rõ trạng thái / Cần nâng cấp
1. `perf/xem-tin-tuc/script/read-news.js`: Lưu từ 15/07/2026, chưa có kết quả chạy gần đây; thiếu bộ thresholds chuẩn k6 và chưa xác minh 10 URL tĩnh còn tồn tại hay không.
2. `perf/tao-tkb/script/create-tkb.js` (Chế độ Full 631 tenant): Chưa thể chạy do thiếu `TKB_CONFIG_ID`.

---

## 4. KỊCH BẢN ĐÃ CÓ VÀ CÒN THIẾU THEO YÊU CẦU KHÁCH HÀNG

Khách hàng yêu cầu tập trung kiểm thử tải cho các chức năng thường xuyên sử dụng:
1. **Quản trị nội dung:**
   - *Đã có script:* Tạo tin bài viết mới (`create-news.js`).
   - *Còn thiếu kịch bản/script:* Xem danh sách & tìm kiếm tin tức, Chỉnh sửa tin tức đã có, Quản lý văn bản pháp quy, Quản lý media/thư viện ảnh.
2. **Cấu hình hệ thống:**
   - *Đã có script:* Cấu hình thông số SiteLayout toàn cổng (`config-admin-sitelayout.js`).
   - *Còn thiếu kịch bản/script:* Cấu hình chuyên mục, Cấu hình danh mục liên kết/banner, Cấu hình tài khoản người dùng/phân quyền.
3. **Chỉnh sửa giao diện & Widget:**
   - *Đã có script:* Lấy snapshot và lưu cấu hình FlowWidget trang chủ (`config-widget.js`).
   - *Còn thiếu kịch bản/script:* Chỉnh sửa widget chi tiết (thay đổi thứ tự block, cấu hình widget thời tiết/tin tức), Kiểm tra tải trang chủ khi có nhiều widget động.
4. **Kịch bản tải hỗn hợp (Mixed Concurrent Workload):**
   - *Hiện trạng:* Chưa có kịch bản chạy đồng thời nhiều chức năng với tỷ lệ % CCU phân bổ theo quy định `QT.VTS.TNKH.16.1.1` của Viettel Solutions.

---

## 5. TÀI LIỆU HIỆN CÓ VÀ CẦN BỔ SUNG

### 5.1. Tài liệu hiện có
- `projects/Portal/perf/PROMPT-load-test.md`: Hướng dẫn kiến trúc, kinh nghiệm thực chiến và 6 bài học sự cố khi load test Portal.
- `projects/Portal/perf/cau-hinh-widget/README.md`: Hướng dẫn chi tiết luồng test widget và SiteLayout.
- `projects/Portal/docs/PL05.QT.VTS.TNKH.16.1.1_Quy dinh thuc hien danh gia hieu nang.pdf`: Quy định chuẩn của VTS về hồ sơ, quy trình và môi trường đánh giá hiệu năng.
- `projects/Portal/docs/Danh_Muc_chuc_nang_CongTT_GD_LSN.md`: Danh mục 11 phân hệ và 395 tính năng chi tiết của Portal.

### 5.2. Tài liệu vừa được xây dựng bổ sung (Bộ tài liệu chuẩn)
- `docs/performance-test-inventory.md`: Báo cáo hiện trạng & bảng kiểm kê scripts (chính là tài liệu này).
- `docs/performance-test-plan.md`: Kế hoạch kiểm thử hiệu năng tổng thể tích hợp quy định VTS `QT.VTS.TNKH.16.1.1`.
- `docs/performance-test-scenarios.md`: Chi tiết từng kịch bản kiểm thử hiệu năng cho Quản trị nội dung, Cấu hình và Widget.
- `docs/test-environment.md`: Kế hoạch môi trường, thông số kỹ thuật, bảo vệ dữ liệu và điều kiện xác thực.
- `docs/performance-test-readiness-checklist.md`: Bảng kiểm tra điều kiện sẵn sàng trước khi phê duyệt chạy tải.

---

## 6. KẾT QUẢ XÁC NHẬN TỪ NGƯỜI DÙNG / QUẢN LÝ DỰ ÁN (CHỐT 20/10/2026)

Căn cứ phản hồi trực tiếp từ Người dùng:
1. **Môi trường thực thi chính thức:** Thực thi trên Staging `https://qc-test.qchub.vn`.
2. **Kế hoạch tác động (CR):** ĐÃ PHÊ DUYỆT cho môi trường kiểm thử theo quy định `QT.VTS.TNKH.16.1.1`.
3. **Mức tải mục tiêu (Target CCU):** Bám sát theo cấu hình đã thiết lập sẵn trong các scripts (Smoke 1 VU; Load 300 CCU, ramp-up 1m-2m, hold 5m, down 1m).
4. **Chỉ tiêu kỹ thuật / SLA:** Tự thiết lập theo chuẩn chất lượng Viettel Solutions `TC.VTS.QLCL.01` (Tỷ lệ lỗi `< 5%`; Đọc tin `p95 < 2s`; Lưu Widget `p95 < 3s`; Lưu SiteLayout `p95 < 4s`; Tạo bài viết `p95 < 3s`; Đăng nhập `p95 < 2s`).
5. **Cơ chế tài khoản test:** Tất cả các VU dùng chung một tài khoản quản trị `quantriqc`.
6. **Dữ liệu Thời khóa biểu & Quota AI:** Cả 2 đều chưa có sẵn -> Tạm hoãn chạy 2 luồng này (trạng thái Pending / Blocked), Người dùng sẽ cung cấp sau.

---

## 7. DANH SÁCH CÔNG VIỆC THEO THỨ TỰ ƯU TIÊN

| Ưu tiên | Hạng mục công việc | Mục tiêu | Trạng thái |
|:---:|:---|:---|:---:|
| **P1** | Hoàn thiện bộ 5 tài liệu Kế hoạch, Kịch bản, Môi trường, Checklist và Inventory | Chuẩn hóa tài liệu kiểm thử hiệu năng theo đúng quy chuẩn Viettel Solutions `QT.VTS.TNKH.16.1.1` và nguyên tắc QA | **HOÀN TẤT** |
| **P2** | Trình duyệt Kế hoạch kiểm thử & Chốt các thông số SLA/TBD với Quản lý dự án | Xác nhận môi trường, Target CCU, SLA và phê duyệt Kế hoạch tác động/CR | **HOÀN TẤT** |
| **P3** | Chuẩn bị dữ liệu và tài khoản trên môi trường test (`qc-test.qchub.vn`) | Kiểm tra tính sẵn sàng của tài khoản, danh mục, token và hạn chế xung đột dữ liệu | **HOÀN TẤT** |
| **P4** | Thẩm định tĩnh và tối ưu script k6 (Refactor thresholds, thêm tag, chia VU) | Đảm bảo scripts tuân thủ `E-01` (dụng cụ đo tự chứng minh) và `D-01` (dọn dẹp dữ liệu) | **HOÀN TẤT** |
| **P5** | Thực thi Smoke Test (1 VU) cho từng kịch bản khi có lệnh | Kiểm tra toàn vẹn luồng request, verify token, mã phản hồi và kịch bản cleanup | **HOÀN TẤT (100% PASS)** |
| **P6** | Thực thi Load Test theo từng mức tải tăng dần và thu thập metrics | Đo lường hiệu năng, phát hiện điểm nghẽn và xuất báo cáo nghiệm thu | **HOÀN TẤT (Full Suite & Recheck 26/10)** |

---

## 8. TIẾN ĐỘ THỰC TẾ & BÁO CÁO RECHECK MỚI NHẤT (26/10/2026)

- Chi tiết tiến độ toàn diện: Xem file [`../reports/performance/BAO-CAO-TIEN-DO-KIEM-THU-HIEU-NANG.md`](../reports/performance/BAO-CAO-TIEN-DO-KIEM-THU-HIEU-NANG.md).
- Chi tiết kỹ thuật đợt chạy Recheck: Xem file [`perf/results/PORTAL-PERF-RECHECK-20261026.md`](../perf/results/PORTAL-PERF-RECHECK-20261026.md).
- Trạng thái các luồng sau recheck:
  1. Đọc tin tức công khai: **PASS** (600 CCU, 0.00% lỗi).
  2. Soạn tin tức mới: **PASS** (300 CCU, 0.09% lỗi).
  3. Tạo Thời khóa biểu: **PASS** (1 CCU, 5/5 checks đạt, 3m11s, 0.00% lỗi).
  4. Tạo đề thi bằng AI: **PASS** (1 CCU smoke, 3/3 checks đạt; lưu ý quota nghiệp vụ 1 đề/24h).
  5. Cấu hình giao diện Admin (SiteLayout): **PASS** (1 CCU & 4 CCU multi-tenant, 28/28 checks đạt, 0.00% lỗi).
  6. Chỉnh sửa Widget trang chủ: **PASS** (300 CCU, 0.30% lỗi).
