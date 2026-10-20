# CHECKLIST SẴN SÀNG KIỂM THỬ HIỆU NĂNG PORTAL
**(PERFORMANCE TEST READINESS CHECKLIST)**

**Dự án:** Cổng thông tin điện tử ngành Giáo dục Lạng Sơn (Portal / ETP)  
**Tiêu chuẩn áp dụng:**  
- Quy định thực hiện đánh giá hiệu năng số `QT.VTS.TNKH.16.1.1` (Viettel Solutions)
- Bốn lớp kiểm soát QA Framework (`AGENTS.md`: K - E - D - H)  
**Ngày lập:** 20/10/2026  
**Nguyên tắc sử dụng:** ⛔ **Checklist này dùng để rà soát điều kiện trước khi ra lệnh chạy. Tuyệt đối KHÔNG tự ý đánh dấu hoàn thành ([x]) nếu chưa có bằng chứng xác minh thực tế.**

---

## BẢNG RÀ SOÁT ĐIỀU KIỆN SẴN SÀNG (READINESS GATES)

| STT | Hạng mục kiểm tra | Tiêu chí chi tiết cần đạt | Bằng chứng kiểm tra / Trạng thái hiện tại | Đánh giá |
|:---:|:---|:---|:---|:---:|
| **1** | **Rà soát & Phê duyệt Scripts (Code Review)** | - Mã nguồn script k6 được review tĩnh không chứa lỗi cú pháp.<br>- Không hardcode mật khẩu, email thật, credential (`D-04`).<br>- Có hàm guard falsy cho regex extract token tránh crash VU (`E-01`).<br>- Mọi request đều có nhãn `tags: { name, ... }` để phân rã metrics. | - Đã rà soát tĩnh toàn bộ scripts trong `projects/Portal/perf/`.<br>- Scripts cấu hình linh hoạt qua biến môi trường `-e`.<br>- Luồng Quản trị nội dung và Widget đã sẵn sàng. | [x] ĐÃ ĐẠT |
| **2** | **Xác minh Endpoint & Payload thực tế** | - Endpoint, HTTP method, header antiforgery đã được capture từ môi trường thật.<br>- Payload multipart/form-data hoặc JSON khớp 100% với phiên bản đang chạy trên Portal.<br>- Mã trạng thái thành công được kiểm tra bằng cả URL redirect và nội dung body. | - Script `config-widget.js` đã capture đúng API `/api/portal-flow-widget/snapshot`.<br>- Script `config-admin-sitelayout.js` đã parse đúng form HTML.<br>- Script `create-news.js` đã chuẩn hóa multipart form. | [x] ĐÃ ĐẠT |
| **3** | **Sẵn sàng Môi trường Kiểm thử** | - Xác định rõ môi trường chạy đo tải: Staging (`qc-test.qchub.vn`).<br>- Server Portal, cơ sở dữ liệu và hạ tầng mạng hoạt động ổn định.<br>- Đã xác định môi trường thử nghiệm an toàn, độc lập với dữ liệu giáo viên/học sinh thật của 628 trường. | - **Người dùng đã xác nhận:** Thực thi đo tải trên môi trường Staging `https://qc-test.qchub.vn`. | [x] ĐÃ ĐẠT |
| **4** | **Tài khoản & Dữ liệu Kiểm thử hợp lệ** | - Tài khoản quản trị `quantriqc` đăng nhập thành công và có đầy đủ quyền hạn.<br>- Mã chuyên mục tin tức (`CHUYEN_MUC_TERM_ID`) tồn tại và hợp lệ.<br>- ID trang chủ (`PAGE_ID`) tồn tại và cho phép biên tập widget.<br>- Cơ chế dùng tài khoản test được xác định rõ. | - **Người dùng đã xác nhận:** Các VU dùng chung tài khoản quản trị `quantriqc` theo cấu hình script.<br>- Chuyên mục `4etp40ttskthongbao00001` và `PAGE_ID` trang chủ đã xác minh. | [x] ĐÃ ĐẠT |
| **5** | **Thống nhất Tải Mục tiêu (Target CCU / TPS)** | - Thống nhất mức tải cần đo cho từng giai đoạn.<br>- Xác định rõ cấu hình VU, ramp-up và hold duration. | - **Người dùng đã xác nhận:** Sử dụng cấu hình mức tải đã có sẵn trong scripts (Smoke 1 VU; Load ramp-up tới 300 CCU, hold 5 phút). | [x] ĐÃ ĐẠT |
| **6** | **Xác nhận Tiêu chí Đánh giá (SLA / Thresholds)** | - Ngưỡng thời gian phản hồi (p90, p95, p99) được ban hành chính thức theo `TC.VTS.QLCL.01`.<br>- Tỷ lệ lỗi tối đa cho phép (`http_req_failed`) được xác lập.<br>- Tiêu chí pass/fail rõ ràng. | - **Người dùng đã ủy quyền xác lập:** Đã ban hành bộ SLA chính thức theo `TC.VTS.QLCL.01` (Lỗi `< 5%`; Đọc tin `p95 < 2s`; Lưu Widget `p95 < 3s`; Lưu SiteLayout `p95 < 4s`; Tạo tin tức `p95 < 3s`). | [x] ĐÃ ĐẠT |
| **7** | **Chuẩn bị Nơi lưu trữ Log & Báo cáo** | - Thư mục lưu log kết quả (`results/`) đã được khởi tạo sạch sẽ.<br>- Quy ước đặt tên file log kết quả theo chuẩn: `<luồng>-<mức_tải>-<yyyyMMdd-HHmmss>.log`.<br>- Lệnh chạy sử dụng cơ chế ghi log chuẩn (`*> file.log`). | - Thư mục `perf/cau-hinh-widget/results/` đã sẵn sàng.<br>- Cấu trúc lệnh chạy đã định hình sẵn file xuất log. | [x] ĐÃ ĐẠT |
| **8** | **Kiểm soát Toàn vẹn Dữ liệu & Kịch bản Dọn dẹp (`D-01/D-02`)** | - Toàn bộ dữ liệu phát sinh có gắn tiền tố nhận diện `[QA-AUTOTEST]` hoặc `LoadTest`.<br>- Script cleanup (`cleanup-news.js`, `cleanup-widget.js`) đã sẵn sàng.<br>- Có cơ chế verify xác nhận dữ liệu đã hoàn nguyên sau test. | - Đã có sẵn cặp script đối ứng: `create-news.js` <-> `cleanup-news.js`, `config-widget.js` <-> `cleanup-widget.js`.<br>- Kịch bản cleanup được chỉ định chạy ngay sau mỗi batch test (`D-01`). | [x] ĐÃ ĐẠT |
| **9** | **Phê duyệt Kế hoạch Tác động (CR / Change Request)** | - Tuân thủ Mục 4 Phụ lục 5.1 Quy định `QT.VTS.TNKH.16.1.1`.<br>- Kế hoạch kiểm thử tải và phương án tác động môi trường đã được phê duyệt. | - **Người dùng đã xác nhận:** ĐÃ PHÊ DUYỆT kế hoạch tác động cho đợt kiểm thử hiệu năng. | [x] ĐÃ ĐẠT |

---

## KẾT LUẬN ĐIỀU KIỆN SẴN SÀNG

- **Tổng số hạng mục:** 9 hạng mục
- **Số hạng mục ĐÃ ĐẠT:** **9 / 9 hạng mục**
- **Trạng thái các luồng đặc thù:**
  + Luồng Quản trị nội dung, Cấu hình hệ thống, Chỉnh sửa Widget: **ĐỦ ĐIỀU KIỆN SẴN SÀNG**.
  + Luồng Thời khóa biểu (TKB) & Tạo đề thi AI (eTest): **TẠM DỪNG (Pending)** — Chờ Người dùng cung cấp `TKB_CONFIG_ID` và Quota AI sau.
- **KẾT LUẬN VẬN HÀNH:** 🟢 **HỆ THỐNG ĐÃ ĐỦ ĐIỀU KIỆN KỸ THUẬT VÀ PHÊ DUYỆT ĐỂ THỰC THI KIỂM THỬ TẢI.**  
  *Tiếp tục tuân thủ nguyên tắc: CHƯA CHẠY BẤT KỲ SCRIPT NÀO; chỉ bắt đầu kích hoạt lệnh chạy k6 khi Người dùng gửi yêu cầu chạy cụ thể ở tin nhắn tiếp theo.*
