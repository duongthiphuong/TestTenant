# KẾ HOẠCH MÔI TRƯỜNG KIỂM THỬ HIỆU NĂNG PORTAL
**(TEST ENVIRONMENT SPECIFICATION & READINESS PLAN)**

**Dự án:** Cổng thông tin điện tử ngành Giáo dục Lạng Sơn (Portal / ETP)  
**Căn cứ pháp lý & Quy định áp dụng:**  
- Mục 2 Phụ lục 5.1 Quy định đánh giá hiệu năng số `QT.VTS.TNKH.16.1.1` (Viettel Solutions)
- Quy tắc bảo vệ toàn vẹn dữ liệu và bảo mật (`D-01..D-04` trong `AGENTS.md`)  
**Ngày lập:** 20/10/2026  
**Trạng thái môi trường:** ⛔ **CHỈ KHẢO SÁT & CHUẨN BỊ - TUYỆT ĐỐI KHÔNG TỰ Ý THAY ĐỔI MÔI TRƯỜNG**

---

## 1. THÔNG TIN MÔI TRƯỜNG KIỂM THỬ

Hệ thống Portal có 2 môi trường hoạt động với các đặc tính kỹ thuật và mức độ rủi ro khác nhau. Căn cứ Mục 2 của `QT.VTS.TNKH.16.1.1`, việc lựa chọn môi trường phải tuân thủ nghiêm ngặt các quy định an toàn:

| Tiêu chí | Môi trường Staging / Pre-prod (Môi trường chỉ định đo tải) | Môi trường Production (Hệ thống thật 628 trường) |
|---|---|---|
| **URL Cổng Portal** | `https://qc-test.qchub.vn` | `*.langson.edu.vn` (628 subdomain các trường) |
| **URL Dịch vụ Xác thực** | Form trực tiếp tại `${BASE_URL}/Login` | Central SSO IdentityServer `https://auth.qchub.vn` |
| **URL Dịch vụ eTest / AI** | `https://qc-sgddt-langson.qchub.vn` | `{sub}-etest.qchub.vn` / `https://eserver.qchub.vn` |
| **Cấp độ môi trường** | Môi trường thử nghiệm độc lập | ⛔ **HỆ THỐNG ĐANG VẬN HÀNH THẬT** |
| **Dữ liệu trên môi trường** | Dữ liệu mẫu kiểm thử nội bộ | Dữ liệu thật của 628 trường, phụ huynh & học sinh |
| **Quy định tác động** | Cho phép kiểm thử tải theo kế hoạch | **BẮT BUỘC:** Ký Kế hoạch tác động (CR) có phê duyệt của Ban Giám đốc và Khách hàng; chỉ chạy vào khung giờ thấp điểm đêm muộn (23h00 - 05h00). |
| **Phương án nội suy** | Áp dụng nội suy nếu tài nguyên dải test nhỏ hơn thật (theo Phụ lục 5.1) | Không cần nội suy (đo trực tiếp trên dải thật) |

> [!WARNING]
> Mọi hoạt động kiểm thử tải ở giai đoạn hiện tại được **ưu tiên chỉ định trên môi trường `https://qc-test.qchub.vn`**. Tuyệt đối không trỏ script tạo tải lên `*.langson.edu.vn` khi chưa có phê duyệt CR chính thức bằng văn bản.

---

## 2. CÔNG CỤ VÀ PHIÊN BẢN KIỂM THỬ

1. **Công cụ sinh tải chính (Load Generator):**
   - **Tên công cụ:** Grafana k6 (Open source load testing tool).
   - **Đường dẫn cài đặt trên máy test:** `C:\Program Files\k6\k6.exe` (hoặc biến môi trường PATH hệ thống).
   - **Phiên bản:** k6 v0.48+ hoặc bản mới nhất tương thích.
   - **Khả năng:** Chạy k6 dạng script ES6, hỗ trợ `SharedArray`, metrics tùy biến (`Trend`, `Counter`, `Rate`), kịch bản đa luồng (`scenarios`), kiểm soát kết nối HTTP/1.1 và HTTP/2.
2. **Công cụ phụ trợ & Thẩm định UI:**
   - **Node.js:** v18.x / v20.x LTS.
   - **Playwright:** v1.40+ (dùng cho các kịch bản demo thao tác giao diện và chụp ảnh bằng chứng `ui-smoke-demo.js`).
   - **PowerShell:** v5.1 / PowerShell 7.

---

## 3. TÀI NGUYÊN MÁY TRẠM SINH TẢI (LOAD GENERATOR MACHINE)

Để đảm bảo kết quả đo lường phản ánh đúng năng lực của server Portal mà không bị nghẽn ở máy sinh tải (`E-01`), máy trạm sinh tải cần đáp ứng:
- **Hệ điều hành:** Windows 10/11 64-bit hoặc Linux Server.
- **CPU:** Tối thiểu 8 Cores (Khuyến nghị 16 Cores khi chạy từ 300 - 600 VU đồng thời).
- **RAM:** Tối thiểu 16 GB RAM (k6 sử dụng bộ nhớ cho SharedArray và các worker VU).
- **Network Interface Card (NIC):** 1 Gbps Ethernet kết nối ổn định, độ trễ mạng (Ping) tới server Portal `< 10ms`.
- **Cấu hình Socket OS:** Điều chỉnh tăng giới hạn File Descriptors / Ephemeral Ports trên Windows (`MaxUserPort = 65534`, `TcpTimedWaitDelay = 30`) để tránh hiện tượng cạn kiệt cổng kết nối (Socket Exhaustion) khi chạy nhiều VU.

---

## 4. TÀI KHOẢN VÀ PHÂN QUYỀN

### 4.1. Tài khoản trên môi trường Staging (`qc-test.qchub.vn`)
- **Tên đăng nhập (Username):** `quantriqc`
- **Mật khẩu (Password):** Được quản lý qua biến môi trường `QC_PASS` (Tuyệt đối không commit giá trị thật vào git repository theo luật cứng `D-04`).
- **Phân quyền đã xác minh:**
  + Quyền truy cập trang quản trị `/Admin`.
  + Quyền truy cập menu Cấu hình giao diện: `/Admin/EducationTrainingPortal/Pages/SiteLayout`.
  + Quyền quản lý và tạo bài viết tin tức: `/Admin/EducationTrainingPortal/TinTuc/Create`.
  + Quyền kích hoạt và lưu thay đổi widget trang chủ: `/?flowEdit=1` và API `/api/portal-flow-widget/snapshot`.

### 4.2. Tài khoản trên môi trường Production (`*.langson.edu.vn`)
- **Tên đăng nhập:** `quantri`
- **Cơ chế xác thực:** SSO trung tâm `auth.qchub.vn` phân quyền theo từng cấp học (MN, TH, THCS, THPT).

---

## 5. DỮ LIỆU TEST (TEST DATA)

1. **Dữ liệu cấu hình trang chủ (FlowWidget):**
   - Định danh trang chủ mặc định: `PAGE_ID = 4etp00001homepage0000001`.
   - Layout snapshot mẫu: Trích xuất trực tiếp từ API `GET /api/portal-flow-widget/snapshot`.
2. **Dữ liệu cấu hình SiteLayout:**
   - Các trường thông số: `SiteTitle`, `PortalTagline`, `ShowHeaderSearch`, `ShowTicker`, `FooterCopyright`.
   - Bắt buộc lưu giá trị gốc trước khi ghi đè để phục vụ khôi phục (`D-01/D-02`).
3. **Dữ liệu bài viết tin tức:**
   - Mã chuyên mục hợp lệ trên `qc-test.qchub.vn`: `CHUYEN_MUC_TERM_ID = 4etp40ttskthongbao00001` (Thông báo).
   - Tiêu đề tin bài mang tiền tố bắt buộc: `[QA-AUTOTEST] Tin tuc LoadTest-VU{__VU}-iter{__ITER}-{timestamp}`.
4. **Dữ liệu đọc tin tức công khai:**
   - Tập hợp 10 URLs bài viết tĩnh được định nghĩa trong `xem-tin-tuc/script/read-news.js`.
5. **Dữ liệu danh sách tenant (cho bài test multi-tenant nếu có):**
   - Danh sách 631 trường học tại `perf/shared-data/tenants.json`.

---

## 6. DANH MỤC BIẾN MÔI TRƯỜNG CẦN THIẾT

Khi thực thi k6, các biến môi trường sau được truyền qua tham số `-e <KEY>=<VALUE>`:

| Tên biến môi trường | Bắt buộc | Mặc định | Mục đích sử dụng |
|---|:---:|---|---|
| `QC_USER` | **Có** | `quantriqc` | Tên tài khoản đăng nhập quản trị |
| `QC_PASS` | **Có** | *(Không có)* | Mật khẩu tài khoản (truyền động, không hardcode) |
| `BASE_URL` / `TARGET_URL` | Không | `https://qc-test.qchub.vn` | Địa chỉ URL gốc của cổng Portal cần đo |
| `TEST_MODE` | Không | `smoke` | Chế độ chạy: `smoke` (1 VU) hoặc `load` (Ramp CCU) |
| `TARGET_CCU` | Không | `300` | Mức tải người dùng đồng thời tối đa ở chế độ `load` |
| `HOLD_DURATION` | Không | `5m` | Thời gian duy trì mức tải đỉnh |
| `SAVE_ACTION` | Không | `draft` | Cho script widget: `draft` (Lưu nháp) hoặc `publish` (Lưu hẳn) |
| `CHUYEN_MUC_TERM_ID` | Không | `4etp40ttskthongbao00001` | Mã định danh chuyên mục khi tạo tin bài |
| `PAGE_ID` | Không | `4etp00001homepage0000001` | ID trang chủ cần biên tập widget |
| `TITLE_FILTER` | Không | `QA-AUTOTEST` | Tiền tố từ khóa để script cleanup tìm và xóa bài viết test |

---

## 7. ĐIỀU KIỆN XÁC THỰC VÀ BẢO VỆ PHIÊN (SESSION MANAGEMENT)

1. **Cơ chế Direct Form Login trên `qc-test.qchub.vn`:**
   - Bước 1: `GET /Login?returnurl=%2FAdmin` -> Trích xuất `__RequestVerificationToken`.
   - Bước 2: `POST /Login?returnurl=%2FAdmin` kèm body: `LoginForm.UserName`, `LoginForm.Password`, `LoginForm.RememberMe=false` và token.
   - Bước 3: Đảm bảo k6 nhận cookie xác thực (`.AspNetCore.Identity.Application` hoặc tương đương) trong cookie jar và không bị redirect ngược lại trang login.
2. **Cơ chế Token chống giả mạo request (CSRF/Antiforgery Token):**
   - Đối với thao tác Form HTML: Bắt buộc lấy `__RequestVerificationToken` từ form HTML vừa tải.
   - Đối với thao tác API Ajax: Bắt buộc gửi kèm token trong header `RequestVerificationToken` hoặc body tương ứng.
   - Tuyệt đối không dùng token cũ giữa các iteration để tránh lỗi HTTP 400 Bad Request / Antiforgery Token Invalid.

---

## 8. BIỆN PHÁP TRÁNH XUNG ĐỘT DỮ LIỆU KHI NHIỀU VU CHẠY ĐỒNG THỜI

Khi hàng trăm VU cùng chạy đồng thời trên 1 tenant duy nhất (`qc-test.qchub.vn`), các nguy cơ xung đột dữ liệu là rất lớn:

1. **Đối với luồng Cấu hình SiteLayout (`config-admin-sitelayout.js`):**
   - *Vấn đề:* 300 VU cùng đọc 1 form, sửa giá trị khác nhau và cùng gửi POST lưu trong cùng 1 giây sẽ gây ra tình trạng khóa dòng/bảng (Row/Table Lock) và ghi đè giá trị của nhau (Race condition).
   - *Giải pháp:* Kịch bản này nên được cấu hình ở mức tải vừa phải (20 - 50 VU). Sau khi hoàn tất lượt test, chạy một lệnh hoàn nguyên độc lập để đưa cấu hình về trạng thái chuẩn đã được sao lưu.
2. **Đối với luồng Widget Trang chủ (`config-widget.js`):**
   - *Vấn đề:* Nhiều VU cùng sửa cây widget trên cùng 1 `pageId`.
   - *Giải pháp:* Mặc định **chỉ chạy ở chế độ Lưu nháp (`SAVE_ACTION=draft`)**. Sau khi kết thúc batch test, bắt buộc chạy `cleanup-widget.js` để gọi API `discard-draft`, hủy toàn bộ các bản nháp đang chờ và hoàn nguyên trang chủ về bản đã phát hành trước đó.
3. **Đối với luồng Tạo tin bài (`create-news.js`):**
   - *Vấn đề:* Sinh ra hàng nghìn bản ghi tin tức rác.
   - *Giải pháp:* Tiêu đề tin tức luôn gắn định danh duy nhất theo VU và timestamp: `[QA-AUTOTEST] Tin tuc LoadTest-VU${__VU}-iter${__ITER}-${Date.now()}`. Ngay sau khi chạy xong, kích hoạt `cleanup-news.js` để quét và xóa sạch theo tiền tố `QA-AUTOTEST`.

---

## 9. ĐIỀU KIỆN CẦN XÁC NHẬN TRƯỚC KHI THỰC THI (GATE CHECK)

Căn cứ Mục 2, 3, 4 của Quy định `QT.VTS.TNKH.16.1.1`:

1. **Xác nhận mục đích đánh giá:** Đánh giá trước triển khai hay đánh giá định cỡ hạ tầng hay KCS outsource?
2. **Phê duyệt Kế hoạch tác động (CR):**
   - Nếu thực hiện trên Production: Bắt buộc phải có Phiếu đăng ký / Kế hoạch tác động được Ban Giám đốc và Khách hàng ký duyệt.
   - Xác định khung giờ thực hiện (Khung giờ thấp điểm đêm muộn).
3. **Đầu mối phối hợp:**
   - Cán bộ ĐVYC (PM dự án).
   - Cán bộ BP Đánh giá hiệu năng.
   - Cán bộ Vận hành khai thác hệ thống (giám sát CPU/RAM máy chủ).
4. **Kế hoạch khôi phục khẩn cấp (Rollback Plan):** Đảm bảo cơ sở dữ liệu và mã nguồn Portal có bản sao lưu (Backup) gần nhất trước khi bắt đầu tạo tải nặng.
