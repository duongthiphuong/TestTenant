# TÀI LIỆU KỊCH BẢN KIỂM THỬ HIỆU NĂNG PORTAL
**(PERFORMANCE TEST SCENARIOS)**

**Dự án:** Cổng thông tin điện tử ngành Giáo dục Lạng Sơn (Portal / ETP)  
**Tiêu chuẩn áp dụng:**  
- Quy định đánh giá hiệu năng số `QT.VTS.TNKH.16.1.1` (Viettel Solutions)
- Tiêu chuẩn quản lý chất lượng `TC.VTS.QLCL.01`
- QA Automation Framework Rules (`K-01..K-06, E-01..E-05, D-01..D-04, H-01..H-04`)  
**Ngày lập:** 20/10/2026  
**Phiên bản:** 1.1 (Cập nhật theo xác nhận của Quản lý dự án)  
**Trạng thái chung:** 🟢 **ĐÃ XÁC NHẬN MÔ HÌNH VÀ THÔNG SỐ — SẴN SÀNG CHỜ LỆNH THỰC THI**

---

## 1. NGUYÊN TẮC THIẾT KẾ KỊCH BẢN

1. **Phân biệt rành mạch Kịch bản nghiệp vụ (Business Flow) và Kịch bản tải (Load Profile):**
   - Một kịch bản nghiệp vụ sẽ được áp dụng các mức tải khác nhau: Smoke (1 VU xác minh tính toàn vẹn), Baseline (10 - 50 VU), Target Load (300 VU), và Stress (tìm điểm gãy).
2. **Tuân thủ quy tắc Dữ liệu (`D-01` & `D-02`):**
   - Mọi dữ liệu phát sinh trong quá trình kiểm thử tải bắt buộc mang tiền tố `[QA-AUTOTEST]` hoặc `LoadTest`.
   - Mỗi kịch bản tạo/sửa dữ liệu đều phải đi kèm kịch bản dọn dẹp (Cleanup Script) tương ứng để đảm bảo trạng thái môi trường sạch sẽ sau khi test.
3. **Tuân thủ quy tắc Đo lường (`E-01` & `E-03`):**
   - Request đo lường bắt buộc gắn nhãn (`tags: { name: '<Bước>', tenant: '<key>' }`).
   - Kiểm tra mã phản hồi và nội dung payload trả về (không chỉ kiểm tra status code 200/302).

---

## 2. DANH MỤC KỊCH BẢN KIỂM THỬ THEO NHÓM CHỨC NĂNG

---

### NHÓM 1: QUẢN TRỊ NỘI DUNG (CONTENT MANAGEMENT)

#### Kịch bản PTS-CNT-01: Kiểm thử tải luồng Đăng bài viết tin tức mới
- **Test Case ID:** `PTS-CNT-01`
- **Tên chức năng:** Soạn thảo và đăng mới bài viết tin tức (`TinTuc/Create` & `Save`).
- **Mục tiêu:** Đánh giá năng lực của hệ thống xử lý đồng thời nhiều cán bộ quản trị tạo và xuất bản bài viết tin tức kèm chuyên mục, tóm tắt và nội dung định dạng HTML.
- **Tiền điều kiện:**
  - Môi trường test hoạt động bình thường (`https://qc-test.qchub.vn`).
  - Tài khoản quản trị (`quantriqc`) có quyền biên tập và xuất bản tin tức.
  - Tồn tại ít nhất 1 chuyên mục tin tức hợp lệ trên hệ thống (`4etp40ttskthongbao00001`).
- **Dữ liệu test:**
  - Tiêu đề: `[QA-AUTOTEST] Tin tuc LoadTest-VU{__VU}-iter{__ITER}-{timestamp}`
  - Tóm tắt: `<p>Tom tat bai viet LoadTest-VU{__VU}...</p>`
  - Nội dung: `<p>Noi dung bai viet kiem thu tai LoadTest-VU{__VU}...</p>`
  - Chuyên mục: `4etp40ttskthongbao00001` (Thông báo)
  - Trạng thái hiển thị: `visible`, `NgayXuatBan`: Thời gian hiện tại.
- **Các bước nghiệp vụ:**
  1. `GET /Login?returnurl=%2FAdmin`: Tải trang đăng nhập, trích xuất `__RequestVerificationToken`.
  2. `POST /Login?returnurl=%2FAdmin`: Đăng nhập hệ thống với tài khoản quản trị.
  3. `GET /Admin/EducationTrainingPortal/TinTuc/Create`: Mở form soạn thảo tin tức, lấy token form `__RequestVerificationToken`.
  4. `POST /Admin/EducationTrainingPortal/TinTuc/Save`: Submit multipart/form-data tạo mới bài viết.
  5. Đánh giá phản hồi và thời gian hoàn thành thao tác.
  6. Nghỉ (think time) 1 - 2 giây trước iteration tiếp theo.
- **API / Endpoint liên quan:**
  - `POST /Login?returnurl=%2FAdmin`
  - `GET /Admin/EducationTrainingPortal/TinTuc/Create`
  - `POST /Admin/EducationTrainingPortal/TinTuc/Save`
- **Scripts hiện có có thể sử dụng:**
  - Script tạo tải: `projects/Portal/perf/tao-tin-tuc/script/create-news.js`
  - Script dọn dẹp đi kèm: `projects/Portal/perf/tao-tin-tuc/script/cleanup-news.js`
- **Cấu hình tải dự kiến:**
  - **Mức 1 (Smoke):** 1 VU, 1 iteration (xác thực toàn vẹn luồng).
  - **Mức 2 (Baseline):** 30 CCU trong 3 phút.
  - **Mức 3 (Target Load):** 60 - 300 CCU; Ramp-up 1m lên 30% -> 2m lên 100% -> Hold 5m -> Ramp down 1m.
- **Metrics cần thu thập:**
  - `http_req_duration{name:SaveTinTuc}`: p90, p95, p99.
  - `http_req_duration{name:Login}`: p90, p95.
  - `http_req_failed`: Tỷ lệ lỗi HTTP.
  - Throughput (tổng số bài viết tạo thành công / phút).
- **Kết quả mong đợi:**
  - 100% request `SaveTinTuc` trả về HTTP 302 Redirect về `/Admin/EducationTrainingPortal/TinTuc/Edit/{id}`.
  - Không bị chuyển hướng về `/Error/403` hoặc gặp lỗi 500 Internal Server Error.
- **Điều kiện Pass / Fail:**
  - **PASS:** Tỷ lệ lỗi `http_req_failed < 5%`, thời gian lưu bài viết `p95 < 3.0s` (hoặc theo SLA phê duyệt).
  - **FAIL:** Tỷ lệ lỗi `>= 5%` hoặc `p95 >= 3.0s`.
- **Trạng thái chuẩn bị:** 🟢 **Ready for review**

---

#### Kịch bản PTS-CNT-02: Kiểm thử tải Tìm kiếm và Lọc danh sách bài viết trong Quản trị
- **Test Case ID:** `PTS-CNT-02`
- **Tên chức năng:** Tìm kiếm và phân trang danh sách tin bài (`TinTuc/Index`).
- **Mục tiêu:** Đo lường hiệu năng truy vấn cơ sở dữ liệu và khả năng render trang danh sách tin tức khi nhiều quản trị viên cùng truy cập, lọc theo từ khóa và phân trang.
- **Tiền điều kiện:**
  - Hệ thống đã có sẵn tối thiểu 100 bài viết trong cơ sở dữ liệu.
  - Tài khoản quản trị đã đăng nhập.
- **Dữ liệu test:**
  - Từ khóa tìm kiếm: Ngẫu nhiên các từ khóa phổ biến (`tin tức`, `thông báo`, `giáo dục`, `hội nghị`, `QA-AUTOTEST`).
  - Số trang: Page 1, Page 2, Page 3.
  - `pageSize`: 20 bài / trang.
- **Các bước nghiệp vụ:**
  1. Đăng nhập hệ thống.
  2. Gửi request `GET /Admin/EducationTrainingPortal/TinTuc?ten={keyword}&sort=newest&page={page}&pageSize=20`.
  3. Kiểm tra mã phản hồi HTTP 200 và nội dung HTML trả về danh sách bài viết.
- **API / Endpoint liên quan:**
  - `GET /Admin/EducationTrainingPortal/TinTuc`
- **Scripts hiện có có thể sử dụng:**
  - Chưa có script độc lập riêng (hiện logic `GET danh sách tin bài` đang được dùng trong `cleanup-news.js`).
  - *Đề xuất:* Tái sử dụng logic query từ `cleanup-news.js` để đóng gói thành script đọc tải quản trị.
- **Cấu hình tải dự kiến:**
  - **Smoke:** 1 VU, 1 iter.
  - **Load:** 50 - 100 CCU, duy trì trong 5 phút.
- **Metrics cần thu thập:**
  - `http_req_duration{name:SearchTinTuc}`: p90, p95.
  - `http_req_failed`: Tỷ lệ lỗi.
- **Kết quả mong đợi:** Mã HTTP 200, thời gian load trang `p95 < 2.0s`.
- **Trạng thái chuẩn bị:** 🟡 **Need information** (Cần xác nhận có cần bổ sung script đo riêng cho thao tác tìm kiếm quản trị hay chỉ tập trung tạo bài).

---

### NHÓM 2: CẤU HÌNH HỆ THỐNG (SYSTEM CONFIGURATION)

#### Kịch bản PTS-CFG-01: Kiểm thử tải Cấu hình giao diện SiteLayout trong Admin
- **Test Case ID:** `PTS-CFG-01`
- **Tên chức năng:** Cấu hình SiteLayout toàn cổng (`Admin/EducationTrainingPortal/Pages/SiteLayout`).
- **Mục tiêu:** Đánh giá khả năng xử lý của hệ thống khi nhiều quản trị viên truy cập trang cấu hình giao diện tổng thể và cập nhật các thông số nhận diện thương hiệu cổng.
- **Tiền điều kiện:**
  - Môi trường test hoạt động (`https://qc-test.qchub.vn`).
  - Tài khoản `quantriqc` có quyền truy cập menu Cấu hình giao diện.
- **Dữ liệu test:**
  - Thông số cập nhật: `SiteTitle`, `PortalTagline`, `ShowHeaderSearch`, `ShowTicker`, `FooterCopyright`.
  - Dữ liệu hoàn nguyên: Script tự động lưu giữ giá trị nguyên bản trước khi sửa và revert lại sau khi test.
- **Các bước nghiệp vụ:**
  1. `POST /Login`: Đăng nhập trang Admin.
  2. `GET /Admin/EducationTrainingPortal/Pages/SiteLayout?admin=...`: Tải trang cấu hình, parse toàn bộ các trường `input`, `textarea`, `checkbox` và token `__RequestVerificationToken`.
  3. `POST /Admin/EducationTrainingPortal/Pages/SiteLayout`: Gửi payload multipart/form-data cập nhật thông số mới.
  4. `POST /Admin/EducationTrainingPortal/Pages/SiteLayout` (Revert): Gửi lại payload với các giá trị nguyên bản ban đầu.
- **API / Endpoint liên quan:**
  - `GET /Admin/EducationTrainingPortal/Pages/SiteLayout`
  - `POST /Admin/EducationTrainingPortal/Pages/SiteLayout`
- **Scripts hiện có có thể sử dụng:**
  - `projects/Portal/perf/cau-hinh-widget/script/config-admin-sitelayout.js`
- **Cấu hình tải dự kiến:**
  - **Mức 1 (Smoke):** 1 VU, 1 iter (Đã từng nghiệm thu đạt 100%).
  - **Mức 2 (Load 30 CCU):** Tải vừa phải phù hợp với tính chất chức năng cấu hình hệ thống (không bao giờ có 300 admin cùng sửa 1 cổng cùng một giây trong thực tế).
  - **Mức 3 (Load Stress 300 CCU):** Thử nghiệm áp lực cao (Lưu ý: Đã từng chạy thử ngày 19/10/2026 và ghi nhận race condition / timeout do 300 VU đè lên 1 bản ghi cấu hình duy nhất).
- **Metrics cần thu thập:**
  - `admin_view_sitelayout_duration`: p90, p95.
  - `admin_save_sitelayout_duration`: p90, p95.
  - `admin_revert_sitelayout_duration`: p90, p95.
  - `admin_sitelayout_error_rate`: Tỷ lệ lỗi.
- **Kết quả mong đợi:** HTTP 200/302, các trường dữ liệu được cập nhật chính xác và hoàn nguyên thành công về giá trị ban đầu.
- **Điều kiện Pass / Fail:**
  - **PASS:** Tỷ lệ lỗi `< 5%`, thời gian lưu `p95 < 4.0s` (hoặc theo SLA phê duyệt).
  - **FAIL:** Tỷ lệ lỗi `>= 5%`, không hoàn nguyên được dữ liệu gốc.
- **Trạng thái chuẩn bị:** 🟢 **Ready for review** *(Cần lưu ý khuyến nghị giảm CCU của kịch bản này xuống mức thực tế 20 - 50 CCU thay vì 300 CCU để tránh race condition vô nghĩa trên 1 tenant)*.

---

### NHÓM 3: CHỈNH SỬA GIAO DIỆN & WIDGET (FLOW WIDGET)

#### Kịch bản PTS-WDG-01: Kiểm thử tải Lấy cấu trúc Snapshot và Lưu nháp Widget Trang chủ
- **Test Case ID:** `PTS-WDG-01`
- **Tên chức năng:** Chỉnh sửa Widget & Layout trực quan trên trang chủ (`Portal Flow Widget`).
- **Mục tiêu:** Đo lường năng lực phục vụ của API Portal Flow Widget khi quản trị viên bật chế độ biên tập giao diện trực tiếp trên trang chủ (`/?flowEdit=1`), tải snapshot layout và lưu các thay đổi vào bản nháp (`publish: false`).
- **Tiền điều kiện:**
  - Môi trường Staging hoạt động bình thường (`https://qc-test.qchub.vn`).
  - Trang chủ có cấu hình widget hợp lệ (`PAGE_ID = 4etp00001homepage0000001`).
- **Dữ liệu test:**
  - Query parameter: `flowEdit=1`.
  - Payload snapshot: `{ pageId: "...", layout: [...], widgets: [...], publish: false }`.
  - Tag nhận dạng thay đổi: `LoadTest-VU{__VU}-iter{__ITER}-{timestamp}`.
- **Các bước nghiệp vụ:**
  1. `POST /Login`: Đăng nhập vào hệ thống.
  2. `GET /?flowEdit=1`: Tải trang chủ ở chế độ chỉnh sửa, trích xuất token `__RequestVerificationToken`.
  3. `GET /api/portal-flow-widget/snapshot?pageId=...`: Lấy thông tin cây widget và layout trang chủ hiện tại.
  4. Điều chỉnh ngẫu nhiên thông số hiển thị widget (mô phỏng thao tác kéo thả/sửa thuộc tính).
  5. `POST /api/portal-flow-widget/snapshot`: Gửi JSON payload lưu bản nháp (`publish: false`).
  6. Kiểm tra phản hồi HTTP 200.
- **API / Endpoint liên quan:**
  - `GET /?flowEdit=1`
  - `GET /api/portal-flow-widget/snapshot?pageId=...`
  - `POST /api/portal-flow-widget/snapshot`
- **Scripts hiện có có thể sử dụng:**
  - Script tạo tải: `projects/Portal/perf/cau-hinh-widget/script/config-widget.js` (với `SAVE_ACTION=draft`)
  - Script dọn dẹp: `projects/Portal/perf/cau-hinh-widget/script/cleanup-widget.js`
- **Cấu hình tải dự kiến:**
  - **Smoke:** 1 VU, 1 iter.
  - **Load Target:** 50 - 100 CCU, ramp-up 2m, hold 5m, ramp-down 1m.
  - **Load Stress:** 300 CCU (như cấu hình mặc định trong script hiện tại).
- **Metrics cần thu thập:**
  - `http_req_duration{name:GetSnapshot}`: p90, p95.
  - `http_req_duration{name:SaveWidgetSnapshot}`: p90, p95.
  - `http_req_failed`: Tỷ lệ lỗi kết nối/HTTP.
- **Kết quả mong đợi:** HTTP 200, dữ liệu snapshot trả về cấu trúc hợp lệ, thời gian lưu snapshot `p95 < 3.0s`.
- **Điều kiện Pass / Fail:**
  - **PASS:** Tỷ lệ lỗi `< 5%`, `p95 SaveWidgetSnapshot < 3.0s`.
  - **FAIL:** Tỷ lệ lỗi `>= 5%` hoặc xuất hiện lỗi kết nối (`status: 0`).
- **Trạng thái chuẩn bị:** 🟢 **Ready for review**

---

#### Kịch bản PTS-WDG-02: Kiểm thử tải Phát hành cấu hình Widget Trang chủ (Lưu hẳn)
- **Test Case ID:** `PTS-WDG-02`
- **Tên chức năng:** Phát hành (Publish) cấu hình widget trang chủ ra cổng công khai.
- **Mục tiêu:** Đo lường hiệu năng khi quản trị viên bấm nút checkmark màu xanh trên thanh công cụ widget để xuất bản toàn bộ bản nháp ra trang công khai (`publish: true`).
- **Tiền điều kiện:** Tương tự `PTS-WDG-01`.
- **Dữ liệu test:** Payload snapshot có cờ `publish: true`.
- **Các bước nghiệp vụ:** Tương tự `PTS-WDG-01` nhưng gửi `publish: true`.
- **Scripts hiện có có thể sử dụng:**
  - `projects/Portal/perf/cau-hinh-widget/script/config-widget.js` (chạy với env `-e SAVE_ACTION=publish`).
- **Cấu hình tải dự kiến:**
  - Mức tải nhỏ: 10 - 30 CCU (Thao tác phát hành toàn bộ giao diện trang chủ là hành vi nhạy cảm, không diễn ra với mật độ hàng trăm người cùng phát hành 1 lúc).
- **Rủi ro & Biện pháp an toàn:** Thao tác này ghi đè lên giao diện hiển thị cho người dùng ngoài internet. Sau khi test xong, bắt buộc phải có bước khôi phục layout chuẩn.
- **Trạng thái chuẩn bị:** 🟢 **Ready for review**

---

### NHÓM 4: CÁC CHỨC NĂNG KHÁC ĐÃ CÓ TRONG DỰ ÁN

#### Kịch bản PTS-PUB-01: Kiểm thử tải Đọc tin tức công khai (Tải nền hệ thống)
- **Test Case ID:** `PTS-PUB-01`
- **Tên chức năng:** Xem chi tiết bài viết tin tức công khai (`/bai-viet/{slug-id}`).
- **Mục tiêu:** Đo lường năng lực phục vụ lưu lượng truy cập lớn của độc giả đọc tin tức (không đăng nhập, thao tác GET thuần túy, có hỗ trợ cache).
- **Tiền điều kiện:** Danh sách 10 URL bài viết trong script còn tồn tại và truy cập được trên môi trường test (`qc-test.qchub.vn`).
- **Dữ liệu test:** Mảng các URLs bài viết công khai.
- **Các bước nghiệp vụ:**
  1. VU chọn ngẫu nhiên 1 trong 10 URL bài viết.
  2. Gửi request `GET /bai-viet/...`.
  3. Kiểm tra HTTP Status 200.
  4. Nghỉ ngẫu nhiên 2 - 5 giây (mô phỏng thời gian đọc bài của độc giả).
- **API / Endpoint liên quan:** `GET /bai-viet/...`
- **Scripts hiện có có thể sử dụng:**
  - `projects/Portal/perf/xem-tin-tuc/script/read-news.js`
- **Cấu hình tải dự kiến:**
  - Ramp-up 1m lên 600 VU -> Duy trì tải 600 VU trong 30 phút -> Ramp-down 1m.
- **Metrics cần thu thập:**
  - `http_req_duration`: p90, p95, p99.
  - `http_req_failed`: Tỷ lệ lỗi.
  - Request Throughput (Req/s).
- **Kết quả mong đợi:** 100% trả về 200 OK, `p95 < 2.0s`.
- **Trạng thái chuẩn bị:** 🟡 **Need information** (Cần rà soát lại tính hợp lệ của 10 URLs trong script và bổ sung thresholds k6).

---

#### Kịch bản PTS-TKB-01: Kiểm thử tải Xử lý Tính toán Thời khóa biểu bất đồng bộ (CPU-bound)
- **Test Case ID:** `PTS-TKB-01`
- **Tên chức năng:** Khởi tạo và sắp xếp Thời khóa biểu tự động đa trường (`Schedule/Generate`).
- **Mục tiêu:** Đo lường năng lực của hàng đợi (Queue) và năng lực tính toán CPU của máy chủ khi nhiều trường cùng kích hoạt thuật toán sinh TKB.
- **Tiền điều kiện:**
  - Đã có dữ liệu phân công giảng dạy, lớp, môn học của các trường.
  - Có biến môi trường `TKB_CONFIG_ID` được dev migrate thành công.
- **API / Endpoint liên quan:**
  - SSO Login
  - `POST /Admin/EducationTrainingPortal/Schedule/Preflight`
  - `POST /Admin/EducationTrainingPortal/Schedule/Generate`
  - `GET /Admin/EducationTrainingPortal/Schedule/JobStatus/{jobId}` (polling định kỳ 5s)
- **Scripts hiện có có thể sử dụng:**
  - `projects/Portal/perf/tao-tkb/script/create-tkb.js`
- **Cấu hình tải dự kiến:** Multi-tenant 631 trường (1 VU = 1 tenant).
- **Trạng thái chuẩn bị:** 🔴 **Blocked / Pending Data** *(User đã xác nhận: Chưa có dữ liệu `TKB_CONFIG_ID`, sẽ cung cấp sau. Chưa thực thi kịch bản này).*

---

#### Kịch bản PTS-AI-01: Kiểm thử tải Submit yêu cầu Phân tích Đề thi AI (EdTech eTest)
- **Test Case ID:** `PTS-AI-01`
- **Tên chức năng:** Tạo đề thi thông minh bằng AI từ file đính kèm (`exam-bank-analysis`).
- **Mục tiêu:** Đo lường năng lực tiếp nhận yêu cầu phân tích đề thi qua API EdTech trung tâm (`eserver.qchub.vn`).
- **Tiền điều kiện:** Tài khoản có quyền kết nối eTest, tính năng AI khả dụng (`isAvailable = true`).
- **API / Endpoint liên quan:**
  - OAuth2 PKCE qua `auth.qchub.vn`
  - `POST /api/app/fe-auth/sso-token-exchange`
  - `GET /api/app/exam-bank-analysis/availability`
  - `POST /api/app/exam-bank-analysis/request`
- **Scripts hiện có có thể sử dụng:**
  - Script tạo: `projects/Portal/perf/tao-de-thi-ai/script/create-exam-ai.js`
  - Script dọn dẹp: `projects/Portal/perf/tao-de-thi-ai/script/cleanup-exam-ai.js`
- **Cấu hình tải dự kiến:**
  - Smoke: 1 VU.
  - Load: Giới hạn 10 - 30 CCU (tránh cạn kiệt quota AI của đơn vị).
- **Trạng thái chuẩn bị:** 🔴 **Blocked / Pending Quota** *(User đã xác nhận: Chưa có thông tin Quota AI, sẽ cung cấp sau. Chưa thực thi kịch bản này).*

---

### NHÓM 5: KỊCH BẢN TẢI HỖN HỢP ĐỒNG THỜI (MIXED CONCURRENT WORKLOAD)
*(Tuân thủ Mục 3 Phụ lục 5.1 Quy định `QT.VTS.TNKH.16.1.1`)*

#### Kịch bản PTS-MIX-01: Kiểm thử tải Tổng thể Đồng thời Toàn Cổng (End-to-End Mixed Load)
- **Test Case ID:** `PTS-MIX-01`
- **Tên chức năng:** Mô phỏng đồng thời các phân hệ thường xuyên sử dụng theo tỷ lệ % CCU:
  - 60% VU: Đọc tin tức công khai (`PTS-PUB-01`)
  - 20% VU: Quản trị tạo & lưu bài viết (`PTS-CNT-01`)
  - 10% VU: Chỉnh sửa và lưu nháp Widget (`PTS-WDG-01`)
  - 10% VU: Cấu hình thông số SiteLayout Admin (`PTS-CFG-01`)
- **Mục tiêu:** Đo lường hiệu năng thực tế của toàn bộ nền tảng Portal khi vừa có lưu lượng độc giả đọc tin vừa có cán bộ biên tập và quản trị viên thực hiện cấu hình giao diện cùng một thời điểm.
- **Cấu hình tải dự kiến:**
  - Tổng số VU: 300 CCU (hoặc con số do PM chốt).
  - Phân bổ k6 Scenarios bằng executor `ramping-vus`:
    + Scenario `public_read`: 180 VU
    + Scenario `content_admin`: 60 VU
    + Scenario `widget_edit`: 30 VU
    + Scenario `sitelayout_admin`: 30 VU
  - Ramp-up: 3 phút; Giữ đỉnh: 10 phút; Ramp-down: 2 phút.
- **Tiêu chí đánh giá:**
  - `http_req_failed`: `< 3%` trên toàn hệ thống.
  - Thời gian xử lý từng phân hệ thỏa mãn SLA riêng.
  - Không xảy ra nghẽn dịch vụ SSO hoặc nghẽn connection pool cơ sở dữ liệu.
- **Trạng thái chuẩn bị:** 🟢 **Ready for review** (Cấu trúc kịch bản đã sẵn sàng, chờ tích hợp các script con).
