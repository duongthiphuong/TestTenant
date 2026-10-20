# KẾ HOẠCH KIỂM THỬ HIỆU NĂNG HỆ THỐNG PORTAL
**(PERFORMANCE TEST PLAN)**

**Dự án:** Cổng thông tin điện tử ngành Giáo dục Lạng Sơn (Portal / ETP)  
**Căn cứ pháp lý & Quy định áp dụng:**  
- Quy định thực hiện đánh giá hiệu năng số `QT.VTS.TNKH.16.1.1` (Phụ lục 5.1 - Viettel Solutions)
- Tiêu chuẩn quản lý chất lượng phần mềm `TC.VTS.QLCL.01` của Tập đoàn Công nghiệp - Viễn thông Quân đội
- Bốn lớp kiểm soát QA Automation Framework (`K - Knowledge, E - Execution Integrity, D - Data Integrity, H - Human Decision`)  
**Ngày lập:** 20/10/2026  
**Phiên bản:** 1.1 (Cập nhật theo xác nhận của Quản lý dự án)  
**Trạng thái phê duyệt:** 🟢 **ĐÃ PHÊ DUYỆT MỤC TIÊU & MÔI TRƯỜNG — SẴN SÀNG CHỜ LỆNH THỰC THI**

---

## 1. MỤC TIÊU VÀ PHẠM VI KIỂM THỬ

### 1.1. Mục tiêu kiểm thử (Test Objectives)
Căn cứ theo Mục 1 và Mục 3 của Quy định `QT.VTS.TNKH.16.1.1`, đợt kiểm thử hiệu năng này hướng tới các mục tiêu:
1. **Đánh giá năng lực đáp ứng tải trước triển khai / nâng cấp:** Xác định khả năng chịu tải của hệ thống Portal đối với các chức năng thường xuyên sử dụng ở mức tải thông thường và mức tải đỉnh (Peak Load).
2. **Xác định thời gian phản hồi (Response Time):** Đo lường thời gian phản hồi của người dùng ở các phân vị p90, p95, p99 đối với các thao tác đọc dữ liệu và ghi dữ liệu (cấu hình, xuất bản nội dung).
3. **Phát hiện điểm nghẽn hiệu năng (Bottlenecks):** Tìm kiếm các điểm gãy, hiện tượng nghẽn tài nguyên CPU/RAM, bế tắc cơ sở dữ liệu (Database Deadlock/Lock contention), tràn bộ đệm kết nối (Connection Pool Exhaustion) hoặc suy sụp dịch vụ SSO dùng chung khi có nhiều phiên đồng thời.
4. **Đánh giá mức độ ổn định và tiêu hao tài nguyên:** Giám sát tỷ lệ lỗi (Error Rate) và mức độ sử dụng tài nguyên máy chủ (CPU, Memory, Disk I/O, Network) theo tiêu chuẩn Viettel Solutions.
5. **Cung cấp cơ sở định cỡ hệ thống (Capacity Sizing):** Đưa ra dữ liệu định lượng phục vụ công tác quy hoạch hạ tầng phần cứng hoặc mở rộng tài nguyên (Scale-up / Scale-out).

### 1.2. Phạm vi kiểm thử (Scope of Testing)

#### A. Trong phạm vi (In-Scope)
Tập trung vào 3 nhóm chức năng thường xuyên sử dụng theo đúng yêu cầu khách hàng và danh mục tính năng Portal (`Danh_Muc_chuc_nang_CongTT_GD_LSN.md`):
1. **Quản trị nội dung (Content Management):**
   - Đăng nhập tài khoản quản trị.
   - Tạo mới và lưu bài viết tin tức / thông báo kèm chuyên mục và tóm tắt.
   - Tìm kiếm và tải danh sách tin bài.
2. **Cấu hình hệ thống (System Configuration):**
   - Tải form cấu hình giao diện SiteLayout trong Admin.
   - Cập nhật thông số toàn cổng (Tiêu đề cổng, tagline, bật/tắt ô tìm kiếm, bật/tắt tin nổi bật, thông tin bản quyền chân trang).
3. **Chỉnh sửa giao diện & Widget (Layout & Flow Widget):**
   - Tải trang chủ ở chế độ chỉnh sửa giao diện (`/?flowEdit=1`).
   - Lấy cấu trúc snapshot layout hiện tại của trang chủ.
   - Lưu cấu hình thay đổi widget ở chế độ Lưu nháp (`draft`) và chế độ Phát hành (`publish`).
4. **Đọc dữ liệu công khai (Public Read - Tải nền):**
   - Người dùng công khai truy cập đọc các bài viết tin tức trên cổng thông tin để làm tải nền mô phỏng môi trường thực tế.

#### B. Ngoài phạm vi ở giai đoạn này (Out-of-Scope)
- Không kiểm thử tải cho các phân hệ chưa có yêu cầu đo lường đợt này: Đề tài khoa học, Quản lý nhân sự, Quản trị nhuận bút, Quản trị tin thư email, Sắp xếp TKB (do chưa có `TKB_CONFIG_ID`).
- Không kiểm thử tấn công bảo mật/DDoS (tuân thủ luật cứng của dự án Portal và `AGENTS.md`).
- Không kiểm thử các liên kết chuyển hướng ra ngoài hệ thống (tránh dội tải lên các cổng quốc gia, Bộ GD&ĐT, DVC, SMAS).

---

## 2. ĐỐI TƯỢNG VÀ MÔI TRƯỜNG KIỂM THỬ

Căn cứ Mục 2 Quy định `QT.VTS.TNKH.16.1.1` về quy định môi trường đánh giá hiệu năng:

| Thông số | Môi trường Staging / Pre-prod (Ưu tiên số 1) | Môi trường Production (Thận trọng cao độ) |
|---|---|---|
| **Domain mục tiêu** | `https://qc-test.qchub.vn` | `*.langson.edu.vn` (628 cổng trường học) |
| **Bản chất môi trường** | Môi trường Test/Staging độc lập | **Hệ thống thật ĐANG VẬN HÀNH THẬT** của ngành GD Lạng Sơn |
| **Cơ chế đăng nhập** | Direct Form Login (`/Login?returnurl=%2FAdmin`) | Central SSO OpenID Connect (`auth.qchub.vn`) |
| **Quy định tác động** | Đo kiểm nội bộ, cần dọn dẹp sạch dữ liệu sau test (`D-01`) | **Bắt buộc:** Đánh giá rủi ro, xin ý kiến Ban Giám đốc & Khách hàng, ký Kế hoạch tác động / Tạo CR, chỉ test tại khung giờ thấp điểm (đêm từ 23h - 05h). |
| **Cơ chế nội suy (nếu có)** | Áp dụng nội suy nếu tài nguyên test nhỏ hơn Prod theo Mục 2 Phụ lục 5.1 | Không áp dụng nội suy |
| **Tài khoản test** | `quantriqc` | `quantri` (dùng chung các tenant) |

> [!IMPORTANT]
> **Khuyến nghị:** Toàn bộ các lượt đo tải ban đầu và tìm điểm gãy bắt buộc thực hiện trên môi trường `https://qc-test.qchub.vn`. Chỉ chuyển sang môi trường Production khi có văn bản phê duyệt Kế hoạch tác động (CR) có chữ ký của Lãnh đạo theo đúng Mục 2 & Mục 4 của `QT.VTS.TNKH.16.1.1`.

---

## 3. CÁC LOẠI HÌNH KIỂM THỬ ÁP DỤNG

Theo thông lệ kiểm thử hiệu năng và tiêu chuẩn k6:

```
                  [STRESS TEST]
            (Tìm điểm gãy > 300 CCU)
                     ▲
                     │
           [LOAD TEST - BÌNH THƯỜNG]
            (Duy trì 300 CCU trong 5-15m)
                     ▲
                     │
         [SMOKE TEST - 1 VU / 1 iter]
         (Kiểm tra toàn vẹn script & API)
```

1. **Smoke Test (Kiểm thử chức năng kịch bản):**
   - **Mục tiêu:** Kiểm tra cú pháp script k6, xác thực phiên đăng nhập, lấy đúng token chống giả mạo (`RequestVerificationToken`), trích xuất payload và kiểm tra tính năng cleanup.
   - **Tải:** 1 VU, 1 iteration.
   - **Thời gian:** < 2 phút.
   - **Điều kiện:** Bắt buộc 100% checks PASS trước khi được kích hoạt bất kỳ bài đo tải nào (`E-01`).

2. **Load Test (Kiểm thử tải mục tiêu):**
   - **Mục tiêu:** Đánh giá hệ thống khi chịu mức tải danh định được thiết kế (300 CCU hoặc theo SLA).
   - **Tải:** Tăng dần từ 0 lên 30% -> 100% tải mục tiêu (ví dụ 300 CCU) -> Giữ ổn định (Hold Duration) 5 đến 15 phút -> Giảm tải về 0.
   - **Thời gian:** 10 – 20 phút/lượt.

3. **Stress Test (Kiểm thử quá tải / Tìm điểm giới hạn):**
   - **Mục tiêu:** Tăng tải vượt ngưỡng danh định (400, 500, 600 CCU...) theo từng bước (Step-up) để xác định điểm gãy (breaking point) của hệ thống và khả năng tự hồi phục sau khi hạ tải.
   - **Thời gian:** 30 phút.

4. **Endurance / Soak Test (Kiểm thử độ bền bỉ - Dự kiến giai đoạn sau):**
   - **Mục tiêu:** Duy trì mức tải trung bình (~150 - 200 CCU) liên tục trong thời gian dài (2 - 4 giờ) để phát hiện rò rỉ bộ nhớ (Memory Leak), nghẽn kết nối database mở lâu không đóng.
   - **Thời gian:** 2h - 4h (Chỉ thực hiện khi có yêu cầu đặc thù và được phê duyệt hạ tầng).

---

## 4. PHƯƠNG PHÁP THIẾT KẾ MÔ HÌNH TẢI (WORKLOAD MODELING)

Căn cứ quy định tại **Mục 3 Phụ lục 5.1 (`QT.VTS.TNKH.16.1.1`)**:
> *"ĐVYC cần đưa ra kịch bản test đồng thời các chức năng thường xuyên sử dụng của hệ thống với tỷ lệ CCU (tính theo %) cho từng chức năng."*

Mô hình phân bổ tải hỗn hợp đồng thời (Mixed Workload) được đề xuất phân bổ như sau:

| STT | Nhóm chức năng | Tỷ lệ phân bổ CCU (%) | Số CCU (Giả định tổng 300 CCU) | Mục tiêu mô phỏng nghiệp vụ | Kịch bản / Script tương ứng |
|:---:|:---|:---:|:---:|:---|:---|
| 1 | **Xem tin tức công khai (Public Read)** | **60%** | **180 CCU** | Mô phỏng lưu lượng phụ huynh, học sinh và giáo viên đọc tin tức, thông báo trên cổng thông tin | `xem-tin-tuc/script/read-news.js` |
| 2 | **Quản trị nội dung (Tạo & Xuất bản tin)** | **20%** | **60 CCU** | Mô phỏng cán bộ phụ trách cổng tại các đơn vị soạn thảo và đăng tải tin bài lên hệ thống | `tao-tin-tuc/script/create-news.js` |
| 3 | **Chỉnh sửa giao diện & Widget (FlowWidget)** | **10%** | **30 CCU** | Mô phỏng quản trị viên tùy biến giao diện khối widget, lưu nháp hoặc phát hành trang chủ | `cau-hinh-widget/script/config-widget.js` |
| 4 | **Cấu hình hệ thống (Admin SiteLayout)** | **10%** | **30 CCU** | Mô phỏng quản trị viên cấu hình tiêu đề cổng, thông tin chung, ticker, search, footer | `cau-hinh-widget/script/config-admin-sitelayout.js` |
| **Tổng** | **Toàn hệ thống Portal** | **100%** | **300 CCU** *(TBD)* | **Mô hình kiểm thử đồng thời đa phân hệ thực tế** | **Kịch bản hỗn hợp k6** |

*(Ghi chú: Mức tổng 300 CCU là con số cấu hình mặc định trong các script hiện tại. Con số chính thức sẽ được điều chỉnh theo phê duyệt của Quản lý dự án / Khách hàng).*

---

## 5. CÁC CHỈ SỐ THEO DÕI VÀ TIÊU CHÍ ĐÁNH GIÁ (SLA & METRICS)

Căn cứ tiêu chuẩn kỹ thuật `TC.VTS.QLCL.01` và thực tiễn kiểm thử hiệu năng k6, các chỉ số đo lường bao gồm:

### 5.1. Các chỉ số phía Ứng dụng & Mạng (Client/k6 Side) — Bộ SLA Chính thức Áp dụng

Theo quyết định chốt ngày 20/10/2026, các tiêu chí đánh giá hiệu năng chính thức áp dụng căn cứ theo tiêu chuẩn `TC.VTS.QLCL.01` của Viettel Solutions và kinh nghiệm thực chiến đo kiểm Portal:

| Chỉ số | Định nghĩa | Ngưỡng cam kết (SLA Chính thức) | Cơ sở áp dụng |
|---|---|:---:|:---|
| **Tỷ lệ yêu cầu lỗi (`http_req_failed`)** | Tỷ lệ phần trăm request HTTP thất bại (mã 4xx, 5xx, timeout, status 0) | **`< 1.0%`** (với đọc công khai)<br>**`< 5.0%`** (với ghi/tải đỉnh 300 CCU) | Chuẩn `TC.VTS.QLCL.01` |
| **Thời gian đọc tin tức (`GET /bai-viet/…`)** | Thời gian phản hồi trang đọc công khai | **`p(90) < 1.5s`**<br>**`p(95) < 2.0s`**<br>**`p(99) < 3.0s`** | Chuẩn cổng thông tin web |
| **Thời gian lấy Snapshot Widget (`GET snapshot`)** | Thời gian lấy dữ liệu layout trang chủ | **`p(90) < 1.5s`**<br>**`p(95) < 2.0s`** | Baseline API nội bộ |
| **Thời gian Lưu Widget (`POST snapshot`)** | Thời gian xử lý ghi bản nháp widget | **`p(90) < 2.0s`**<br>**`p(95) < 3.0s`** | Giới hạn xử lý JSON Layout |
| **Thời gian Lưu SiteLayout (`POST SiteLayout`)** | Thời gian lưu cấu hình giao diện Admin | **`p(90) < 2.5s`**<br>**`p(95) < 4.0s`** | Xử lý đa trường multipart/form |
| **Thời gian Tạo bài viết (`POST TinTuc/Save`)** | Thời gian upload multipart tạo bài viết | **`p(90) < 2.5s`**<br>**`p(95) < 3.0s`** | Thao tác ghi CSDL và lưu file |
| **Thời gian Đăng nhập (`Login`)** | Thời gian thực hiện phiên xác thực | **`p(90) < 1.5s`**<br>**`p(95) < 2.0s`** | Form login trực tiếp Staging |
| **Thông lượng (Throughput / TPS)** | Số lượng giao dịch hoàn thành trên một giây | Ghi nhận con số đo được thực tế | Theo năng lực xử lý máy chủ |

### 5.2. Các chỉ số phía Hạ tầng Máy chủ (Server Side Monitoring)
*(Áp dụng nếu đơn vị vận hành kỹ thuật cung cấp quyền giám sát máy chủ)*:
- **CPU Utilization:** Mức sử dụng CPU trung bình toàn hệ thống `< 75%`, đỉnh không duy trì quá 85%.
- **Memory Utilization:** Mức chiếm dụng RAM `< 80%`, không có hiện tượng tăng tuyến tính không hạ (Memory Leak).
- **Disk I/O & Database Locks:** Không xảy ra tình trạng Disk I/O bão hòa (Disk Queue Length cao) hoặc Database deadlock kéo dài.
- **Network Bandwidth:** Băng thông mạng không bị thắt cổ chai (> 90% dung lượng card mạng).

---

## 6. ĐIỀU KIỆN DỪNG TEST KHẨN CẤP (ABORT CRITERIA) VÀ QUẢN TRỊ RỦI RO

### 6.1. Điều kiện dừng test ngay lập tức (Kill Switch)
Lượt chạy test tải phải được **dừng khẩn cấp ngay lập tức** khi xuất hiện một trong các điều kiện sau:
1. **Tỷ lệ lỗi tăng đột biến:** Tỷ lệ lỗi HTTP (`http_req_failed`) vượt quá `15%` liên tục trong 1 phút.
2. **Hệ thống mất khả năng phản hồi:** Toàn bộ các request trả về timeout hoặc mã lỗi 502/503/504 kéo dài trên 30 giây.
3. **Quá tải tài nguyên máy chủ:** CPU hoặc RAM máy chủ ứng dụng / máy chủ cơ sở dữ liệu duy trì ở mức `100%` trên 2 phút mà không hạ.
4. **Ảnh hưởng tới người dùng thật (nếu chạy trên Prod):** Có cảnh báo từ Trung tâm Vận hành khai thác (NOC/VHKT) hoặc khách hàng về việc gián đoạn dịch vụ của người dùng cuối.
5. **Lỗi toàn vẹn dữ liệu (`D-01/D-02`):** Phát hiện script gây sai lệch dữ liệu gốc trên diện rộng mà kịch bản cleanup không thể hoàn nguyên.

### 6.2. Phân tích ma trận rủi ro và biện pháp giảm thiểu

| STT | Rủi ro tiềm ẩn | Mức độ | Biện pháp giảm thiểu & Kiểm soát |
|:---:|:---|:---:|:---|
| 1 | **Xung đột ghi đè cấu hình (Race Condition):** Hàng trăm VU cùng sửa và lưu một bản ghi cấu hình SiteLayout hoặc Widget duy nhất | **CAO** | - Lưu giá trị gốc trước khi chạy test.<br>- Thực hiện chạy `cleanup-widget.js` hoặc khôi phục giao diện ngay sau test.<br>- Khuyến nghị phân tách các VU thao tác trên các đối tượng/trang khác nhau nếu có thể. |
| 2 | **Nghẽn dịch vụ Xác thực tập trung (SSO 502):** Đẩy đồng thời hàng trăm lượt đăng nhập làm quá tải máy chủ SSO | **CAO** | - Áp dụng cơ chế ramp-up tăng dần (30% -> 100%).<br>- Chia tải theo lô (Batch) như bài học thực tế đã ghi nhận trong `PROMPT-load-test.md`.<br>- Tăng timeout đăng nhập lên phù hợp khi tải cao. |
| 3 | **Phát sinh rác dữ liệu trên hệ thống live:** Hàng trăm bài viết tin tức test bị tồn đọng công khai | **CAO** | - Toàn bộ dữ liệu tạo ra bắt buộc mang tiền tố `[QA-AUTOTEST]` hoặc `LoadTest`.<br>- Chạy script `cleanup-news.js` ngay sau khi kết thúc lượt chạy (`D-01`).<br>- Verify kết quả xóa đã sạch 100% (`D-02`). |
| 4 | **Sập kết nối mạng máy test (Socket Exhaustion):** Máy chạy k6 bị cạn port hoặc RAM khi mở quá nhiều kết nối | **TRUNG BÌNH** | - Sử dụng tùy chọn connection reuse của k6.<br>- Chạy k6 trên máy trạm có cấu hình tối thiểu 8 Core CPU, 16GB RAM. |

---

## 7. QUY TRÌNH THỦ TỤC VÀ PHÊ DUYỆT (GOVERNANCE)

Căn cứ **Mục 4 Phụ lục 5.1 (`QT.VTS.TNKH.16.1.1`)** về phân công trách nhiệm:

```
[1. Chuẩn bị Kế hoạch & Kịch bản] (Tester/BP Đánh giá)
                 │
                 ▼
[2. Thẩm định & Xác nhận Chỉ tiêu SLA/CCU] (ĐVYC / PM / Khách hàng)
                 │
                 ▼
[3. Xin phê duyệt CR & Kế hoạch tác động] (ĐVYC / Lãnh đạo phê duyệt)
                 │
                 ▼
[4. Rà soát Checklist Sẵn sàng] (BP Đánh giá & VHKT)
                 │
                 ▼
[5. Thực thi Kiểm thử Tải & Báo cáo kết quả] (BP Đánh giá)
```

- **Đơn vị yêu cầu (ĐVYC / Quản lý dự án):** Chịu trách nhiệm cung cấp thông tin mô hình triển khai, số lượng CCU/TPS cao điểm, xác nhận SLA và phê duyệt Kế hoạch tác động / CR.
- **Bộ phận Đánh giá hiệu năng (Tester / Performance Engineer):** Chịu trách nhiệm xây dựng kịch bản, chuẩn bị script k6, thực thi đo lường theo đúng quy trình và xuất báo cáo minh bạch.
- **Bộ phận Vận hành khai thác (VHKT) / Hạ tầng:** Chịu trách nhiệm hỗ trợ giám sát tài nguyên máy chủ và phối hợp xử lý sự cố trong quá trình kiểm thử.
