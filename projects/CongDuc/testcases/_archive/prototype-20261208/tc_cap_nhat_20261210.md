# Test cases cập nhật toàn bộ dự án — CongDuc (`denkycung`, 2026-12-10)

> Cập nhật gia tăng (`K-06`) dựa trên kết quả quét trực tiếp toàn bộ hệ thống `https://congduclangson.ddns.net/denkycung` (Public + CTV + 71 menu Admin, 31 màn hình nghiệp vụ chính) và đối chiếu `defects/BUG-LIST.md` (`L-26`→`L-64`), `legal_refs/TT-04-2023-TT-BTC.md`, và lớp bù phủ `AUDIT-BU-PHU`.
> **Giữ nguyên 110 TC hiện có** trong `testcase_CongDuc.xlsx` cùng lịch sử `Report`. **Bổ sung mới: 123 TC** → tổng **233 TC** hoạt động.

---

## Sheet `Quan-tri-CongDuc` (bổ sung 18 TC: `QT_11` → `QT_28`)

### QT_11 — [Tổng quan công đức] Hiển thị đầy đủ 4 biểu đồ và số liệu tổng hợp
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Merit/CongDuc/Dashboard`
- Data: Tài khoản `host_admin` trên `denkycung`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Dashboard`
  2. Quan sát các khối thống kê và 4 biểu đồ (Công đức 6 tháng gần nhất, Tỷ trọng theo hình thức, Phân bổ theo mục đích công đức, Kênh tiếp nhận công đức)
- Expected: Trang mở HTTP 200, hiển thị đủ 4 biểu đồ và số liệu, không lỗi console/JS

### QT_12 — [Tổng quan công đức] Chuyển đổi bộ lọc hình thức và tiêu chí hiển thị biểu đồ
- Priority: P1 · Tech: ST · Coverage: Filter / Chart
- Ref: `/Admin/Merit/CongDuc/Dashboard`
- Data: Nút chuyển `Tiền mặt` / `Chuyển khoản` / `Hiện vật` và `Theo giá trị` / `Theo lượt`
- Steps:
  1. Trên Dashboard, lần lượt bấm chuyển đổi `Tiền mặt`, `Chuyển khoản`, `Hiện vật`
  2. Chuyển đổi giữa `Theo giá trị` và `Theo lượt`
- Expected: Biểu đồ và số liệu cập nhật tương ứng theo lựa chọn, không trắng biểu đồ hay lỗi JS

### QT_13 — [Tổng quan công đức] Các nút điều hướng nhanh mở đúng màn hình đích
- Priority: P1 · Tech: EP · Coverage: Navigation
- Ref: `/Admin/Merit/CongDuc/Dashboard`
- Data: Các nút `Quản lý công đức`, `Mở wizard tiếp nhận`, `+ Ghi nhận công đức`, `Xem hòm công đức`
- Steps:
  1. Lần lượt bấm từng nút điều hướng nhanh trên Dashboard
- Expected: Điều hướng đúng tới `/Admin/Merit/CongDuc/CongDuc`, `/tiep-nhan-cong-duc`, `/Admin/Merit/CongDuc/CongDuc/Edit`, `/Admin/Merit/CongDuc/HomCongDuc` (đều HTTP 200)

### QT_14 — [Quản lý công đức] Ghi nhận công đức mới (tiền mặt / chuyển khoản / hiện vật)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/CongDuc/Edit`
- Data: Người công đức `QA-AUTOTEST Nguyen Van A`, số tiền `100000`, hình thức Tiền mặt (cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/CongDuc` → bấm `Ghi nhận công đức`
  2. Nhập đầy đủ thông tin hợp lệ với tiền tố `QA-AUTOTEST` → bấm Lưu
  3. Quay lại danh sách tìm `QA-AUTOTEST Nguyen Van A`
- Expected: Lưu thành công, bản ghi mới xuất hiện trên danh sách với đúng thông tin và số tiền; tổng công đức được cập nhật

### QT_15 — [Quản lý công đức] Xem chi tiết và Sửa bản ghi công đức vừa tạo
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/CongDuc/View`, `/Edit`
- Data: Bản ghi `QA-AUTOTEST` mới tạo ở `QT_14`; sửa ghi chú thành `QA-AUTOTEST da sua`
- Steps:
  1. Bấm `Xem` trên bản ghi `QA-AUTOTEST` → kiểm tra toàn bộ trường hiển thị
  2. Bấm `Sửa`, cập nhật ghi chú → Lưu → F5 tải lại trang
- Expected: Màn Xem hiển thị đúng dữ liệu; sau khi Sửa & F5, thông tin mới được lưu bền vững

### QT_16 — [Quản lý công đức] Tìm kiếm theo tên, mã phiếu, mã giao dịch và lọc khoảng ngày hợp lệ
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Merit/CongDuc/CongDuc`
- Data: Từ khóa `QA-AUTOTEST`; khoảng ngày hợp lệ `fromDate <= toDate`
- Steps:
  1. Nhập từ khóa vào ô tìm kiếm (`Tên, mã phiếu, mã giao dịch…`) → bấm `Lọc`
  2. Chọn khoảng `fromDate` – `toDate` hợp lệ → bấm `Lọc`
- Expected: Danh sách trả đúng các bản ghi khớp từ khóa và nằm trong khoảng ngày đã chọn

### QT_17 — [Quản lý công đức] Bộ lọc ngày chặn chọn `fromDate > toDate`
- Priority: P1 · Tech: BVA / CL · Coverage: Validation (`L-52`, ADO #9139)
- Ref: Checklist Mục 4 (Date picker)
- Data: `fromDate = 2026-12-31`, `toDate = 2026-11-29`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/CongDuc`
  2. Chọn Từ ngày `31/12/2026`, Đến ngày `29/11/2026` → bấm `Lọc`
- Expected: Không cho phép chọn `fromDate > toDate` (ràng buộc min/max) hoặc báo lỗi validate tiếng Việt rõ ràng và chặn gửi lọc

### QT_18 — [Quản lý công đức] Lọc ngày biên `toDate=9999-12-31` không gây lỗi HTTP 500
- Priority: P0 · Tech: BVA / EG · Coverage: Edge case (`L-60`)
- Ref: Checklist Mục 4
- Data: URL `/Admin/Merit/CongDuc/CongDuc?toDate=9999-12-31` và `?fromDate=0001-01-01&toDate=9999-12-31`
- Steps:
  1. Truy cập `/Admin/Merit/CongDuc/CongDuc?toDate=9999-12-31`
  2. Truy cập `/Admin/Merit/CongDuc/CongDuc?fromDate=0001-01-01&toDate=9999-12-31`
- Expected: Hệ thống xử lý an toàn (lọc hợp lệ hoặc báo lỗi validate), tuyệt đối không trả HTTP 500

### QT_19 — [Quản lý công đức] Trường «Ngày nhận» hiển thị đúng múi giờ Việt Nam (UTC+7), không hiển thị giây/mili giây
- Priority: P1 · Tech: CL · Coverage: Format / Timezone (`L-53`, ADO #9140)
- Ref: `/Admin/Merit/CongDuc/CongDuc/Edit`
- Data: Mở form `+ Ghi nhận công đức`, kiểm tra giá trị mặc định `#ReceivedAt`
- Steps:
  1. Mở form `+ Ghi nhận công đức`
  2. Đối chiếu giá trị trường «Ngày nhận» với đồng hồ giờ Việt Nam (UTC+7) hiện tại
- Expected: Hiển thị đúng giờ Việt Nam UTC+7, định dạng tới giờ:phút, không chênh 7 tiếng và không lộ giây/mili giây

### QT_20 — [Quản lý công đức] Click biểu tượng sao (★/☆) cột Bảng vàng cập nhật tại chỗ, không reload toàn trang
- Priority: P1 · Tech: ST · Coverage: UX / AJAX (`L-58`, ADO #9146)
- Ref: `/Admin/Merit/CongDuc/CongDuc`
- Data: Bản ghi `QA-AUTOTEST` trong danh sách Quản lý công đức
- Steps:
  1. Mở `/Admin/Merit/CongDuc/CongDuc`, cuộn xuống giữa trang
  2. Bấm biểu tượng `★` hoặc `☆` ở cột Bảng vàng của bản ghi `QA-AUTOTEST`
- Expected: Trạng thái sao đổi tại chỗ bằng AJAX/fetch, giữ nguyên vị trí cuộn và bộ lọc, không reload toàn trang

### QT_21 — [Quản lý công đức & 6 màn danh sách] Cụm «Hiển thị số dòng / trang» đặt tại khu vực phân trang dưới bảng
- Priority: P2 · Tech: CL · Coverage: UI Layout (`L-54`, ADO #9141)
- Ref: Checklist Mục 15 (Lưới)
- Data: 7 màn: `CongDuc`, `BangVang`, `Thu`, `Chi`, `TaiKhoan`, `HienVat`, `DiemTiepNhan`
- Steps:
  1. Mở lần lượt 7 màn danh sách trên
  2. Quan sát vị trí dropdown chọn `pageSize` (số dòng/trang)
- Expected: Dropdown chọn số dòng/trang đặt ở khu vực phân trang phía dưới bảng, không đặt lẫn vào thanh bộ lọc phía trên

### QT_22 — [Hòm công đức] Mở trang và hiển thị đúng danh sách / thông tin hòm công đức
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Merit/CongDuc/HomCongDuc`
- Data: Tài khoản `host_admin`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/HomCongDuc`
  2. Kiểm tra danh sách hòm công đức, số liệu và nút quay lại `Tổng quan công đức`
- Expected: Trang mở HTTP 200, hiển thị đúng thông tin hòm công đức (hoặc empty state rõ ràng), nút điều hướng hoạt động bình thường

### QT_23 — [Bảng vàng công đức] Tạo bản ghi vinh danh mới (`QA-AUTOTEST`) và tìm kiếm theo tên / địa phương
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/BangVang/Create`
- Data: Tên `QA-AUTOTEST Gia Dinh A`, địa phương `Lạng Sơn`, số tiền `500000` (cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/BangVang` → bấm `Bản ghi vinh danh`
  2. Nhập đầy đủ thông tin hợp lệ → Lưu
  3. Quay lại danh sách, nhập `QA-AUTOTEST` vào ô tìm kiếm → bấm `Tìm`
- Expected: Tạo thành công, tìm kiếm trả đúng bản ghi vừa tạo; dữ liệu hiển thị đồng bộ ngoài `/bang-vang` nếu bật hiển thị

### QT_24 — [Bảng vàng công đức] Thay đổi và bấm «Lưu thứ hạng» giữ nguyên thứ tự sau khi F5
- Priority: P1 · Tech: ST · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/BangVang`
- Data: Thứ tự xếp hạng bản ghi trên Bảng vàng
- Steps:
  1. Thay đổi thứ tự xếp hạng một bản ghi → bấm `Lưu thứ hạng`
  2. Nhấn F5 tải lại trang và kiểm tra thứ tự ngoài `/bang-vang`
- Expected: Hệ thống lưu thành công (HTTP 2xx), thứ tự mới được giữ nguyên sau F5

### QT_25 — [Bảng vàng công đức] Tìm kiếm không có kết quả hiển thị empty state an toàn
- Priority: P2 · Tech: EP · Coverage: Negative
- Ref: `/Admin/Merit/CongDuc/BangVang`
- Data: Chuỗi `QA-KHONG-TON-TAI-999999`
- Steps:
  1. Nhập từ khóa không tồn tại vào ô tìm kiếm trên Bảng vàng → bấm `Tìm`
- Expected: Hiển thị trạng thái trống rõ ràng bằng tiếng Việt, không lỗi JS/500

### QT_26 — [Ghi nhận công đức] Bỏ trống các trường bắt buộc → chặn lưu và báo lỗi tiếng Việt
- Priority: P0 · Tech: CL · Coverage: Validation
- Ref: `/Admin/Merit/CongDuc/CongDuc/Edit` · Checklist Mục 21 & 23
- Data: Để trống tất cả trường bắt buộc
- Steps:
  1. Mở `/Admin/Merit/CongDuc/CongDuc/Edit`
  2. Không nhập dữ liệu bắt buộc → bấm Lưu
- Expected: Chặn lưu, hiển thị thông báo lỗi tiếng Việt tại từng trường bắt buộc; các trường bắt buộc có dấu `*`

### QT_27 — [Ghi nhận công đức] Nhập số tiền `<= 0` hoặc ký tự chữ → chặn lưu
- Priority: P0 · Tech: BVA · Coverage: Validation
- Ref: `/Admin/Merit/CongDuc/CongDuc/Edit` · Checklist Mục 2.6
- Data: Số tiền `0`, `-50000`, `abc`
- Steps:
  1. Mở form Ghi nhận công đức, chọn hình thức Tiền mặt
  2. Nhập lần lượt `0`, `-50000`, `abc` vào ô số tiền → bấm Lưu
- Expected: Không cho lưu số tiền không hợp lệ, hiển thị thông báo lỗi rõ ràng bằng tiếng Việt

### QT_28 — [Ghi nhận công đức] Dữ liệu thăm dò XSS `<script>` trong tên/ghi chú không thực thi mã độc
- Priority: P1 · Tech: EG · Coverage: Security (`K-02`)
- Ref: Checklist Mục 19
- Data: Tên `<script>alert(1)</script> QA-AUTOTEST` (cleanup sau test)
- Steps:
  1. Nhập chuỗi chứa thẻ `<script>` vào trường tên/ghi chú trên form Ghi nhận công đức → Lưu
  2. Mở danh sách Quản lý công đức và màn Xem chi tiết
- Expected: Chuỗi được encode/lọc an toàn, tuyệt đối không bật hộp thoại alert hoặc thực thi JS

---

## Sheet `Quan-tri-Thu-Chi-Quy` (28 TC: `TCQ_01` → `TCQ_28`)

### TCQ_01 — [Tổng quan thu chi] Hiển thị đủ biểu đồ và số liệu tổng hợp theo tháng
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Merit/CongDuc/ThuChi`
- Data: Tài khoản `host_admin`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/ThuChi`
  2. Quan sát 4 khối biểu đồ (Thu–chi 6 tháng gần nhất, Thu–chi theo quỹ, Cơ cấu nguồn thu, Cơ cấu chi theo hạng mục)
- Expected: Trang mở HTTP 200, hiển thị đủ biểu đồ và số liệu nhất quán với Quản lý thu / Quản lý chi

### TCQ_02 — [Tổng quan thu chi] Đổi bộ lọc tháng và nút điều hướng nhanh
- Priority: P1 · Tech: ST · Coverage: Filter / Navigation
- Ref: `/Admin/Merit/CongDuc/ThuChi`
- Data: Dropdown `month` (chọn tháng khác), nút `Quản lý thu`, `Quản lý chi`
- Steps:
  1. Chọn một tháng khác trong dropdown `month`
  2. Bấm nút `Quản lý thu` và `Quản lý chi`
- Expected: Số liệu cập nhật theo tháng được chọn; nút nhanh điều hướng đúng màn hình

### TCQ_03 — [Quản lý thu] Lập phiếu thu mới (`QA-AUTOTEST`) và kiểm tra tăng số dư quỹ tương ứng
- Priority: P0 · Tech: EP · Coverage: CRUD / Cross-module (`R-38`, D-08)
- Ref: `/Admin/Merit/CongDuc/Thu/Edit` · `Docs/NOTES-GEN-RUN.md`
- Data: Nội dung `QA-AUTOTEST Phieu thu`, quỹ `Quỹ tiền mặt`, số tiền `200000` (cleanup sau test)
- Steps:
  1. Ghi nhận số dư hiện tại của `Quỹ tiền mặt` tại `/Admin/Merit/CongDuc/Quy`
  2. Mở `/Admin/Merit/CongDuc/Thu` → bấm `Lập phiếu thu` → nhập dữ liệu hợp lệ → Lưu
  3. Kiểm tra lại danh sách Quản lý thu và số dư `Quỹ tiền mặt`
- Expected: Phiếu thu tạo thành công; số dư `Quỹ tiền mặt` tăng đúng `200.000`

### TCQ_04 — [Quản lý thu] Sửa và Xóa phiếu thu ở trạng thái chưa khóa
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/Thu`
- Data: Phiếu thu `QA-AUTOTEST` chưa khóa
- Steps:
  1. Mở `Sửa` phiếu thu `QA-AUTOTEST`, đổi nội dung → Lưu
  2. Bấm `Xóa` phiếu thu đó và xác nhận
- Expected: Cập nhật thành công; sau khi xóa bản ghi biến mất khỏi danh sách và số dư quỹ hoàn lại đúng

### TCQ_05 — [Quản lý thu] Khóa và Mở khóa phiếu thu hoạt động đúng vòng đời
- Priority: P0 · Tech: ST · Coverage: Workflow
- Ref: `/Admin/Merit/CongDuc/Thu`
- Data: Phiếu thu `QA-AUTOTEST` mới tạo
- Steps:
  1. Bấm `Khóa` trên phiếu thu `QA-AUTOTEST` → quan sát trạng thái và các nút hành động
  2. Bấm `Mở khóa` → quan sát lại
- Expected: Khi đã khóa, nút `Sửa`/`Xóa` bị ẩn hoặc vô hiệu hóa và chuyển thành `Xem`/`Mở khóa`; sau khi mở khóa có thể sửa/xóa lại bình thường

### TCQ_06 — [Quản lý thu] Xem phiếu thu đã khóa — mọi trường và tùy chọn số tiền phải disable
- Priority: P0 · Tech: ST / CL · Coverage: Workflow (`L-50`, ADO #9136)
- Ref: Checklist Mục 16 & 17
- Data: Phiếu thu ở trạng thái đã khóa
- Steps:
  1. Mở `Xem` một phiếu thu đã khóa
  2. Thử click chọn/thay đổi các mức số tiền và nhập vào các ô trường
- Expected: Chế độ chỉ xem; toàn bộ trường nhập và tùy chọn chọn số tiền đều disabled/read-only, không cho click thay đổi

### TCQ_07 — [Quản lý thu] Lọc theo quỹ, từ khóa, khoảng ngày hợp lệ và chặn `fromDate > toDate`
- Priority: P1 · Tech: EP / BVA · Coverage: Filter (`L-52`, ADO #9139)
- Ref: `/Admin/Merit/CongDuc/Thu`
- Data: `fundId`, từ khóa `QA-AUTOTEST`; bộ ngày lỗi `fromDate=2026-12-31`, `toDate=2026-11-29`
- Steps:
  1. Lọc theo từng quỹ, từ khóa và khoảng ngày hợp lệ
  2. Chọn `fromDate=31/12/2026` > `toDate=29/11/2026` → bấm `Lọc`
- Expected: Lọc hợp lệ trả đúng dữ liệu; trường hợp `fromDate > toDate` bị chặn hoặc báo lỗi validate tiếng Việt

### TCQ_08 — [Quản lý thu] Xuất Excel danh sách phiếu thu tải file hợp lệ
- Priority: P1 · Tech: EP · Coverage: Export
- Ref: `/Admin/Merit/CongDuc/Thu/ExportExcel` · Checklist Mục 13.3
- Data: Bộ lọc hiện tại trên Quản lý thu
- Steps:
  1. Bấm nút `Xuất Excel` trên màn Quản lý thu
  2. Kiểm tra file `.xlsx` tải về
- Expected: Trả HTTP 200, tải được file `.xlsx` mở bình thường, cột và số liệu khớp với danh sách đang lọc, tiếng Việt không lỗi font

### TCQ_09 — [Quản lý thu] Khối «Khớp giao dịch ngân hàng» hiển thị và xử lý khớp giao dịch
- Priority: P1 · Tech: EP · Coverage: Cross-module
- Ref: `/Admin/Merit/CongDuc/Thu`
- Data: Giao dịch chuyển khoản ngân hàng trên môi trường UAT
- Steps:
  1. Mở mục «Khớp giao dịch ngân hàng» trên màn Quản lý thu
  2. Quan sát danh sách giao dịch chưa khớp / đã khớp và thử thao tác khớp (nếu có giao dịch `QA-AUTOTEST`)
- Expected: Hiển thị rõ trạng thái khớp giao dịch ngân hàng, không lỗi 500/JS

### TCQ_10 — [Quản lý chi] Lập phiếu chi mới (`QA-AUTOTEST`) và validate trường bắt buộc / số tiền
- Priority: P0 · Tech: EP / CL · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/Chi/Edit`
- Data: Nội dung `QA-AUTOTEST Phieu chi`, số tiền `50000`, quỹ `Quỹ tiền mặt` (cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Chi` → bấm `Lập phiếu chi`
  2. Thử để trống trường bắt buộc hoặc nhập số tiền `<= 0` → bấm Lưu
  3. Nhập đầy đủ thông tin hợp lệ → bấm Lưu
- Expected: Chặn lưu khi thiếu trường/số tiền sai; lưu thành công với dữ liệu hợp lệ và xuất hiện trên danh sách

### TCQ_11 — [Quản lý chi] Nhập «Nội dung chi» và «Diễn giải chi tiết» dài vượt giới hạn — validate rõ, không lỗi 500
- Priority: P0 · Tech: BVA / CL · Coverage: Validation (`L-51`, ADO #9137)
- Ref: `/Admin/Merit/CongDuc/Chi/Edit` · Checklist Mục 22
- Data: Chuỗi 500–1000 ký tự cho Nội dung chi và Diễn giải chi tiết (`QA-AUTOTEST ...`)
- Steps:
  1. Mở form Lập phiếu chi
  2. Nhập chuỗi dài (500–1000 ký tự) vào Nội dung chi và Diễn giải chi tiết → bấm `Lưu & gửi duyệt`
- Expected: Có giới hạn ký tự và bộ đếm ký tự rõ ràng; chặn/báo lỗi validate thân thiện, tuyệt đối không trả HTTP 500

### TCQ_12 — [Quản lý chi] Duyệt phiếu chi — trừ số dư quỹ và đồng bộ lên Công khai thu – chi
- Priority: P0 · Tech: ST / DT · Coverage: Workflow / Cross-module (`L-18`)
- Ref: `/Admin/Merit/CongDuc/Chi`
- Data: Phiếu chi `QA-AUTOTEST` ở trạng thái chờ duyệt
- Steps:
  1. Ghi nhận số dư quỹ trước khi duyệt
  2. Bấm `Duyệt` trên phiếu chi `QA-AUTOTEST`
  3. Kiểm tra lại trạng thái phiếu, số dư quỹ và số liệu trên `/cong-khai-thu-chi`
- Expected: Phiếu chuyển trạng thái Đã duyệt, số dư quỹ giảm đúng số tiền chi, không lỗi 500

### TCQ_13 — [Quản lý chi] Mở khóa và Xóa phiếu chi chưa duyệt
- Priority: P1 · Tech: ST · Coverage: Workflow / CRUD
- Ref: `/Admin/Merit/CongDuc/Chi`
- Data: Phiếu chi `QA-AUTOTEST`
- Steps:
  1. Với phiếu chi đang khóa, thử bấm `Mở khóa`
  2. Với phiếu chi nháp/chưa duyệt `QA-AUTOTEST`, bấm `Xóa` và xác nhận
- Expected: Mở khóa chuyển trạng thái đúng quy định; Xóa xóa sạch bản ghi khỏi danh sách

### TCQ_14 — [Quản lý chi] Lọc theo quỹ, từ khóa, ngày hợp lệ và chặn `fromDate > toDate`
- Priority: P1 · Tech: EP / BVA · Coverage: Filter (`L-52`, ADO #9139)
- Ref: `/Admin/Merit/CongDuc/Chi`
- Data: `fundId`, từ khóa `QA-AUTOTEST`; ngày lỗi `fromDate=2026-12-31`, `toDate=2026-11-29`
- Steps:
  1. Lọc theo quỹ/từ khóa/ngày hợp lệ
  2. Chọn `fromDate > toDate` → bấm `Lọc`
- Expected: Lọc hợp lệ trả đúng bản ghi; `fromDate > toDate` bị chặn hoặc báo lỗi validate tiếng Việt

### TCQ_15 — [Quản lý chi] Xuất Excel danh sách phiếu chi tải file hợp lệ
- Priority: P1 · Tech: EP · Coverage: Export
- Ref: `/Admin/Merit/CongDuc/Chi/ExportExcel` · Checklist Mục 13.3
- Data: Danh sách Quản lý chi
- Steps:
  1. Bấm `Xuất Excel` trên màn Quản lý chi
- Expected: Tải được file `.xlsx` hợp lệ, đầy đủ cột và số liệu khớp bộ lọc, không lỗi font tiếng Việt

### TCQ_16 — [Quỹ] Hiển thị đúng 2 quỹ (Quỹ tiền mặt & Quỹ tiền gửi) và xuất Excel danh sách quỹ
- Priority: P0 · Tech: EP · Coverage: Business rule (`D-08`)
- Ref: `/Admin/Merit/CongDuc/Quy`
- Data: Màn `/Admin/Merit/CongDuc/Quy`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Quy`
  2. Kiểm tra danh sách quỹ hiển thị và bấm `Xuất Excel`
- Expected: Chỉ hiển thị 2 quỹ `Quỹ tiền mặt` và `Quỹ tiền gửi` (khớp D-08); file Excel xuất ra hợp lệ

### TCQ_17 — [Quỹ] Xem Sổ quỹ (Tiền mặt và Tiền gửi) hiển thị đúng lịch sử biến động số dư
- Priority: P0 · Tech: EP · Coverage: Calculation
- Ref: `/Admin/Merit/CongDuc/Quy/Detail/...`
- Data: Quỹ tiền mặt và Quỹ tiền gửi
- Steps:
  1. Bấm `Sổ quỹ` trên `Quỹ tiền mặt` và `Quỹ tiền gửi`
  2. Đối chiếu phát sinh Thu/Chi với số dư cuối kỳ
- Expected: Hiển thị đầy đủ bút toán phát sinh theo thời gian; số dư cuối = đầu kỳ + tổng thu − tổng chi

### TCQ_18 — [Quỹ] Nộp tiền mặt vào ngân hàng (TT 04 Điều 9.2) — giảm Quỹ tiền mặt, tăng Quỹ tiền gửi
- Priority: P0 · Tech: DT · Coverage: Legal / Calculation (`TT-04-2023-TT-BTC` Điều 9.2, D-08)
- Ref: `/Admin/Merit/CongDuc/Quy/Detail/...?op=deposit` · `Docs/NOTES-GEN-RUN.md`
- Data: Số tiền nộp `50000`, ghi chú `QA-AUTOTEST Nop NH` (hoàn tác / điều chỉnh lại sau test)
- Steps:
  1. Ghi nhận số dư `Quỹ tiền mặt` (A) và `Quỹ tiền gửi` (B)
  2. Trên `Quỹ tiền mặt`, bấm `Nộp vào NH` → nhập `50000` + ghi chú → Lưu
  3. Kiểm tra lại số dư 2 quỹ và bút toán trong Sổ quỹ
- Expected: `Quỹ tiền mặt` giảm đúng `50.000` (= A − 50.000), `Quỹ tiền gửi` tăng đúng `50.000` (= B + 50.000); tổng tiền toàn đơn vị không đổi

### TCQ_19 — [Quỹ] Ghi lãi ngân hàng trên Quỹ tiền gửi tăng đúng số dư tiền gửi
- Priority: P1 · Tech: EP · Coverage: Calculation
- Ref: `/Admin/Merit/CongDuc/Quy/Detail/...?op=interest`
- Data: Số tiền lãi `10000`, ghi chú `QA-AUTOTEST Lai NH`
- Steps:
  1. Ghi nhận số dư `Quỹ tiền gửi`
  2. Bấm `Ghi lãi NH` → nhập số tiền lãi và ghi chú → Lưu
- Expected: Lưu thành công, `Quỹ tiền gửi` tăng đúng `10.000`, bút toán ghi nhận trong Sổ quỹ tiền gửi

### TCQ_20 — [Quỹ] Điều chỉnh số dư quỹ có ghi nhận lý do và cập nhật Sổ quỹ
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/Quy/Detail/...?op=adjust`
- Data: Điều chỉnh +`10000` rồi −`10000`, lý do `QA-AUTOTEST Dieu chinh`
- Steps:
  1. Bấm `Điều chỉnh` trên quỹ → thử bỏ trống lý do → Lưu
  2. Nhập đầy đủ số tiền và lý do `QA-AUTOTEST Dieu chinh` → Lưu
- Expected: Bắt buộc có lý do điều chỉnh; sau khi lưu số dư và Sổ quỹ cập nhật đúng (trả lại số dư ban đầu sau test)

### TCQ_21 — [Quỹ] Mở «Quản lý STK» trên Quỹ tiền gửi hiển thị đúng thông tin tài khoản
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/Quy/Edit/...`
- Data: Quỹ tiền gửi Đền Kỳ Cùng
- Steps:
  1. Trên thẻ `Quỹ tiền gửi`, bấm `Quản lý STK`
  2. Kiểm tra thông tin ngân hàng, số tài khoản, tên chủ tài khoản
- Expected: Trang mở HTTP 200, hiển thị đúng thông tin STK hiện tại (không sửa phá cấu hình UAT)

### TCQ_22 — [Tài khoản nhận] Hiển thị đầy đủ danh sách tài khoản nhận công đức và phân trang
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Merit/CongDuc/TaiKhoan`
- Data: Màn `/Admin/Merit/CongDuc/TaiKhoan`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/TaiKhoan`
  2. Kiểm tra danh sách tài khoản/quỹ hiển thị và nút phân trang `‹` `›`
- Expected: Hiển thị đúng thông tin tài khoản nhận công đức của Đền Kỳ Cùng, không lỗi 500/JS

### TCQ_23 — [Đối soát két] Lập biên bản đối soát két hợp lệ và ghi vào lịch sử
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/Quy/DoiSoatKet`
- Data: Số tiền đếm bằng số dư sổ sách hiện tại, người chứng kiến `QA-AUTOTEST Chung kien`, ghi chú `QA-AUTOTEST Doi soat`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Quy/DoiSoatKet`
  2. Nhập số tiền đếm trong két, họ tên người chứng kiến, ghi chú → bấm `Ghi nhận đối soát`
  3. Kiểm tra bảng «Lịch sử gần đây»
- Expected: Ghi nhận thành công, biên bản mới xuất hiện ở đầu bảng «Lịch sử gần đây» với chênh lệch tính đúng (= thực đếm − sổ sách)

### TCQ_24 — [Đối soát két] Validate trường «Số tiền đếm trong két» khi bỏ trống, âm hoặc nhập chữ
- Priority: P1 · Tech: BVA / CL · Coverage: Validation (`L-19`)
- Ref: `/Admin/Merit/CongDuc/Quy/DoiSoatKet` · Checklist Mục 2.6
- Data: Rỗng, `-1000`, `abc`
- Steps:
  1. Trên màn Đối soát két, thử bỏ trống hoặc nhập `-1000`, `abc` vào «Số tiền đếm trong két» → bấm `Ghi nhận đối soát`
- Expected: Chặn gửi và báo lỗi validate tiếng Việt rõ ràng; nhãn trường bắt buộc có dấu `*`

### TCQ_25 — [Báo cáo tài chính] Lọc theo kỳ tài chính cập nhật đúng số dư và 4 biểu đồ
- Priority: P0 · Tech: EP · Coverage: Reporting
- Ref: `/Admin/Merit/CongDuc/BaoCao`
- Data: Dropdown `periodFilter` (chọn ít nhất 2 kỳ khác nhau)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/BaoCao`
  2. Đổi giá trị trong `periodFilter` và quan sát khối Luân chuyển số dư, Diễn biến số dư cuối kỳ, Diễn biến thu–chi theo tháng, Cơ cấu thu
- Expected: Toàn bộ số liệu và biểu đồ cập nhật khớp theo kỳ được chọn, không lỗi JS/500

### TCQ_26 — [Báo cáo tài chính] Xuất báo cáo PDF theo đúng kỳ đang lọc
- Priority: P0 · Tech: EP · Coverage: Export / Print
- Ref: `/Admin/Merit/CongDuc/BaoCao/Print` · Checklist Mục 22
- Data: Kỳ hiện tại trên `periodFilter`
- Steps:
  1. Bấm nút `Xuất báo cáo PDF` trên màn Báo cáo tài chính
  2. Kiểm tra bản in/PDF mở ra
- Expected: Trả HTTP 200, hiển thị/tải bản PDF đầy đủ tiêu đề, số liệu khớp màn hình, tiếng Việt có dấu không vỡ khung

### TCQ_27 — [Kỳ tài chính] Đóng kỳ tài chính — cập nhật trạng thái kỳ và đồng bộ Công khai thu – chi
- Priority: P0 · Tech: ST · Coverage: Workflow / Cross-module (`L-33`)
- Ref: `/Admin/Merit/CongDuc/KyTaiChinh`
- Data: Một kỳ tài chính đang mở (trả về trạng thái ban đầu bằng Mở lại sau khi test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/KyTaiChinh`, kiểm tra danh sách các kỳ
  2. Thực hiện `Đóng kỳ` trên một kỳ đang mở (có hộp thoại xác nhận)
  3. Mở `/cong-khai-thu-chi` đối chiếu kỳ đã chốt
- Expected: Kỳ chuyển trạng thái Đã đóng; số liệu kỳ đã chốt hiển thị khớp trên trang Công khai thu – chi

### TCQ_28 — [Kỳ tài chính] Mở lại kỳ tài chính đã đóng
- Priority: P1 · Tech: ST · Coverage: Workflow
- Ref: `/Admin/Merit/CongDuc/KyTaiChinh`
- Data: Kỳ tài chính vừa đóng ở `TCQ_27`
- Steps:
  1. Trên `/Admin/Merit/CongDuc/KyTaiChinh`, bấm `Mở lại` trên kỳ đã đóng
  2. F5 tải lại trang kiểm tra trạng thái
- Expected: Kỳ chuyển lại trạng thái Đang mở bền vững sau F5, cho phép ghi nhận/chỉnh sửa giao dịch thuộc kỳ

---

## Sheet `Quan-tri-Hien-Vat-Kho` (18 TC: `HVK_01` → `HVK_18`)

### HVK_01 — [Tổng quan hiện vật] Hiển thị biểu đồ nhập – xuất và tồn kho theo kho
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Merit/CongDuc/HienVat/TongQuan`
- Data: Tài khoản `host_admin`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/HienVat/TongQuan`
  2. Quan sát biểu đồ Nhập – xuất 6 tháng gần nhất, Nhập – xuất theo kho, và danh sách kho
- Expected: Trang mở HTTP 200, hiển thị đầy đủ biểu đồ và số liệu tồn kho, không lỗi console/JS

### HVK_02 — [Tổng quan hiện vật] Đổi bộ lọc tháng và nút điều hướng sang Loại hiện vật / Kho hiện vật
- Priority: P1 · Tech: ST · Coverage: Filter / Navigation
- Ref: `/Admin/Merit/CongDuc/HienVat/TongQuan`
- Data: Dropdown `month`, nút `Loại hiện vật`, `Kho hiện vật`
- Steps:
  1. Đổi tháng trong dropdown `month`
  2. Bấm nút `Loại hiện vật` và `Kho hiện vật`
- Expected: Biểu đồ cập nhật theo tháng; nút nhanh mở đúng màn đích

### HVK_03 — [Loại hiện vật] Thêm loại hiện vật mới (`QA-AUTOTEST`) thành công
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/HienVat/Edit`
- Data: Tên loại `QA-AUTOTEST Den tho`, đơn vị tính `Cái`, nhóm hiện vật (cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/HienVat` → bấm `+ Thêm loại hiện vật`
  2. Nhập đầy đủ thông tin hợp lệ → bấm Lưu
  3. Tìm kiếm `QA-AUTOTEST Den tho` trên danh sách
- Expected: Tạo mới thành công, hiển thị trên danh sách Loại hiện vật

### HVK_04 — [Loại hiện vật] Validate bỏ trống trường bắt buộc và kiểm tra dấu `*`
- Priority: P1 · Tech: CL · Coverage: Validation (`L-19`, ADO #9119)
- Ref: `/Admin/Merit/CongDuc/HienVat/Edit` · Checklist Mục 21
- Data: Bỏ trống «Tên loại hiện vật» và các trường bắt buộc
- Steps:
  1. Mở form `+ Thêm loại hiện vật`
  2. Quan sát dấu `*` trên nhãn trường bắt buộc, để trống rồi bấm Lưu
- Expected: Các trường bắt buộc có đủ dấu `*`; hệ thống chặn lưu và báo lỗi tiếng Việt rõ ràng

### HVK_05 — [Loại hiện vật] Tìm kiếm theo tên / mã loại hiện vật và Sửa thông tin
- Priority: P1 · Tech: EP · Coverage: Search / CRUD
- Ref: `/Admin/Merit/CongDuc/HienVat`
- Data: Loại hiện vật `QA-AUTOTEST Den tho`
- Steps:
  1. Nhập `QA-AUTOTEST` vào ô tìm kiếm → kiểm tra kết quả
  2. Bấm `Sửa`, cập nhật tên/mô tả → Lưu → F5
- Expected: Tìm đúng bản ghi; thông tin sửa được lưu bền vững sau F5

### HVK_06 — [Loại hiện vật] Xem «Sổ chi tiết» của loại hiện vật
- Priority: P1 · Tech: EP · Coverage: Reporting
- Ref: `/Admin/Merit/CongDuc/HienVat/Detail/...`
- Data: Một loại hiện vật đã có phát sinh nhập/xuất
- Steps:
  1. Bấm `Sổ chi tiết` trên một dòng loại hiện vật
- Expected: Trang mở HTTP 200, hiển thị lịch sử nhập – xuất – tồn chi tiết của loại hiện vật đó

### HVK_07 — [Loại hiện vật] Xóa loại hiện vật chưa phát sinh (và chặn xóa loại đang có tồn kho)
- Priority: P1 · Tech: DT · Coverage: Business rule / CRUD
- Ref: `/Admin/Merit/CongDuc/HienVat`
- Data: Loại `QA-AUTOTEST` mới tạo (chưa phát sinh) và 1 loại đang có tồn kho
- Steps:
  1. Bấm `Xóa` trên loại `QA-AUTOTEST` chưa phát sinh → xác nhận
  2. Thử bấm `Xóa` trên loại hiện vật đang có tồn kho (nếu nút Xóa hiển thị)
- Expected: Xóa thành công loại chưa phát sinh; loại đang có tồn kho bị chặn xóa kèm thông báo rõ lý do (không lỗi 500)

### HVK_08 — [Chờ nhập từ công đức] Hiện vật ghi nhận từ công đức hiển thị trong danh sách chờ nhập
- Priority: P0 · Tech: DT · Coverage: Cross-module (`R-38`)
- Ref: `/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc`
- Data: Phiếu công đức hình thức Hiện vật (`QA-AUTOTEST`) mới tạo từ CTV hoặc Admin
- Steps:
  1. Tạo 1 phiếu công đức hình thức Hiện vật (`QA-AUTOTEST`, số lượng `2`)
  2. Mở `/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc`
- Expected: Khoản hiện vật công đức `QA-AUTOTEST` xuất hiện trong danh sách «Chờ nhập từ công đức» với đúng số lượng `2`

### HVK_09 — [Chờ nhập từ công đức] Thực hiện «Nhập kho» cập nhật tồn kho và gỡ khỏi danh sách chờ
- Priority: P0 · Tech: ST · Coverage: Workflow / Calculation
- Ref: `/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc`
- Data: Dòng hiện vật `QA-AUTOTEST` từ `HVK_08`, chọn kho nhận hợp lệ
- Steps:
  1. Ghi nhận tồn hiện tại của loại hiện vật đó trong kho nhận
  2. Trên `ChoNhapCongDuc`, bấm `Nhập kho` → chọn kho → Xác nhận
  3. Kiểm tra lại danh sách chờ và tồn kho
- Expected: Dòng rời khỏi danh sách chờ nhập; tồn kho trong kho nhận tăng đúng `2`

### HVK_10 — [Chờ nhập từ công đức] Nút «← Loại hiện vật» điều hướng đúng trang
- Priority: P2 · Tech: EP · Coverage: Navigation
- Ref: `/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc`
- Data: Màn `ChoNhapCongDuc`
- Steps:
  1. Bấm nút `← Loại hiện vật`
- Expected: Chuyển về đúng `/Admin/Merit/CongDuc/HienVat` (HTTP 200)

### HVK_11 — [Kho hiện vật] Thêm kho mới (`QA-AUTOTEST`), Sửa và Xem tồn kho
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Merit/CongDuc/Kho/Edit`, `/Kho/Stock/...`
- Data: Tên kho `QA-AUTOTEST Kho phu` (cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Kho` → bấm `Thêm kho` → nhập thông tin hợp lệ → Lưu
  2. Bấm `Sửa` đổi mô tả → Lưu
  3. Bấm `Xem kho` trên kho vừa tạo
- Expected: Tạo và sửa kho thành công; trang `Xem kho` mở HTTP 200 hiển thị tồn kho rỗng ban đầu

### HVK_12 — [Kho hiện vật] Xóa kho rỗng (và chặn xóa kho đang còn tồn hiện vật)
- Priority: P1 · Tech: DT · Coverage: Business rule / CRUD
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Kho `QA-AUTOTEST Kho phu` (rỗng) và 1 kho đang có tồn
- Steps:
  1. Bấm `Xóa` trên kho rỗng `QA-AUTOTEST Kho phu` → xác nhận
  2. Thử xóa kho đang còn tồn hiện vật (nếu có nút Xóa)
- Expected: Kho rỗng xóa thành công; kho đang có tồn không bị xóa mất dữ liệu và có thông báo rõ

### HVK_13 — [Kho hiện vật] Thao tác «Nhập kho» tăng đúng số lượng tồn
- Priority: P0 · Tech: EP · Coverage: Calculation (`R-38`)
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Loại hiện vật `QA-AUTOTEST`, số lượng nhập `5`, ghi chú `QA-AUTOTEST Nhap kho`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Kho` → bấm `Nhập kho`
  2. Chọn kho, loại hiện vật, nhập số lượng `5` → Lưu
  3. Mở `Xem kho` đối chiếu tồn
- Expected: Nhập kho thành công, số lượng tồn của loại hiện vật trong kho tăng đúng `5`

### HVK_14 — [Kho hiện vật] Thao tác «Xuất kho» hợp lệ giảm đúng số lượng tồn
- Priority: P0 · Tech: EP · Coverage: Calculation
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Xuất `2` từ tồn `5` vừa nhập ở `HVK_13`, lý do `QA-AUTOTEST Xuat kho`
- Steps:
  1. Bấm `Xuất kho` → chọn kho và loại hiện vật `QA-AUTOTEST`
  2. Nhập số lượng `2` và lý do → Lưu
  3. Kiểm tra lại tồn kho
- Expected: Xuất kho thành công, tồn kho giảm từ `5` còn `3`

### HVK_15 — [Kho hiện vật] Chặn «Xuất kho» vượt quá số lượng tồn hiện tại
- Priority: P0 · Tech: BVA · Coverage: Business rule / Negative
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Số lượng xuất = tồn hiện tại + `1` (vd `999999`) hoặc `<= 0`
- Steps:
  1. Bấm `Xuất kho`, chọn loại hiện vật đang tồn `3`
  2. Nhập số lượng `10` (vượt tồn) → bấm Lưu
- Expected: Hệ thống chặn xuất âm kho, báo lỗi rõ ràng bằng tiếng Việt, tồn kho giữ nguyên `3`

### HVK_16 — [Kho hiện vật] Thao tác «Điều chuyển» giữa 2 kho — giảm kho nguồn, tăng kho đích
- Priority: P0 · Tech: DT · Coverage: Calculation
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Điều chuyển `1` hiện vật từ Kho A sang Kho B (`QA-AUTOTEST`)
- Steps:
  1. Ghi nhận tồn hiện vật tại Kho A và Kho B
  2. Bấm `Điều chuyển` → chọn Kho nguồn A, Kho đích B, số lượng `1` → Lưu
  3. Kiểm tra lại tồn cả 2 kho
- Expected: Kho A giảm `1`, Kho B tăng `1`; tổng tồn toàn hệ thống không đổi

### HVK_17 — [Kho hiện vật] Chặn «Điều chuyển» khi Kho nguồn trùng Kho đích
- Priority: P1 · Tech: BVA · Coverage: Negative
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Kho nguồn = Kho đích
- Steps:
  1. Mở `Điều chuyển`, chọn cùng một kho cho cả nguồn và đích → bấm Lưu
- Expected: Chặn điều chuyển trùng kho và hiển thị thông báo lỗi tiếng Việt

### HVK_18 — [Kho hiện vật] Thao tác «Kiểm kê» kho ghi nhận số lượng thực tế và chênh lệch
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/Kho`
- Data: Kiểm kê kho `QA-AUTOTEST` với số lượng thực tế khớp/lệch
- Steps:
  1. Bấm `Kiểm kê` trên màn Kho hiện vật
  2. Chọn kho, nhập số lượng kiểm kê thực tế và ghi chú `QA-AUTOTEST Kiem ke` → Lưu
- Expected: Lưu biên bản kiểm kê thành công, hiển thị chênh lệch đúng, không lỗi 500

---

## Sheet `Cau-hinh-Va-Van-Hanh` (18 TC: `CHVH_01` → `CHVH_18`)

### CHVH_01 — [Điểm tiếp nhận] Thêm, Sửa, Xóa điểm tiếp nhận (`QA-AUTOTEST`) đồng bộ ra màn CTV
- Priority: P0 · Tech: EP · Coverage: CRUD / Cross-module (`R-38`)
- Ref: `/Admin/Merit/CongDuc/DiemTiepNhan/Edit`
- Data: Tên điểm `QA-AUTOTEST Ban 99`, trạng thái đang hoạt động (xóa cleanup sau test)
- Steps:
  1. Mở `/Admin/Merit/CongDuc/DiemTiepNhan` → bấm `+ Thêm điểm` → nhập tên `QA-AUTOTEST Ban 99` → Lưu
  2. Mở `/tiep-nhan-cong-duc` kiểm tra điểm mới xuất hiện
  3. Quay lại Admin `Sửa` tên rồi `Xóa` điểm `QA-AUTOTEST Ban 99`
- Expected: Tạo/Sửa/Xóa hoạt động trọn vẹn và đồng bộ ngay sang màn chọn điểm CTV

### CHVH_02 — [Điểm tiếp nhận] Bấm «Mở kiosk» mở đúng màn hình khách của điểm tương ứng
- Priority: P0 · Tech: EP · Coverage: Cross-module
- Ref: `/Admin/Merit/CongDuc/DiemTiepNhan`
- Data: Điểm tiếp nhận đang hoạt động trên `denkycung`
- Steps:
  1. Trên màn Điểm tiếp nhận, bấm `Mở kiosk` của một điểm
- Expected: Mở đúng URL `/tiep-nhan-cong-duc?mode=kiosk&pointId=<id>` (HTTP 200), hiển thị đúng tên điểm tiếp nhận

### CHVH_03 — [Điểm tiếp nhận] Bấm «Sao chép liên kết» copy đúng URL kiosk vào clipboard
- Priority: P1 · Tech: EP · Coverage: UX / Functional
- Ref: `/Admin/Merit/CongDuc/DiemTiepNhan`
- Data: Điểm tiếp nhận bất kỳ
- Steps:
  1. Bấm `Sao chép liên kết` trên 1 dòng điểm tiếp nhận
  2. Dán nội dung clipboard ra thanh địa chỉ trình duyệt và truy cập
- Expected: Có thông báo đã sao chép; URL dán ra mở đúng màn kiosk của điểm đó

### CHVH_04 — [Điểm tiếp nhận] Validate bỏ trống tên điểm khi tạo mới
- Priority: P1 · Tech: CL · Coverage: Validation
- Ref: `/Admin/Merit/CongDuc/DiemTiepNhan/Edit`
- Data: Để trống trường Tên điểm
- Steps:
  1. Mở `+ Thêm điểm`, để trống Tên điểm → bấm Lưu
- Expected: Chặn lưu và hiển thị thông báo lỗi tiếng Việt; nhãn Tên điểm có dấu `*`

### CHVH_05 — [Cấu hình QR/Thanh toán] Bấm «Đồng bộ từ Penny» tải danh sách tài khoản nhận
- Priority: P0 · Tech: EP · Coverage: Integration
- Ref: `/Admin/Merit/CongDuc/QrConfig`
- Data: Kết nối Penny sandbox trên UAT `denkycung`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/QrConfig`
  2. Bấm `Đồng bộ từ Penny` → quan sát thông báo và bảng Tài khoản nhận
- Expected: Đồng bộ thành công (HTTP 2xx), hiển thị danh sách tài khoản nhận từ Penny, không lỗi 500

### CHVH_06 — [Cấu hình QR/Thanh toán] Chọn tài khoản & mẫu QR → «Xem QR tĩnh» hiển thị ảnh QR hợp lệ
- Priority: P0 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/QrConfig`
- Data: `static-account`, `static-template` (thử ít nhất 2 mẫu trong 4 mẫu có sẵn)
- Steps:
  1. Chọn tài khoản ở `static-account` và mẫu ở `static-template`
  2. Bấm `Xem QR tĩnh`
- Expected: Hiển thị ảnh mã QR tĩnh rõ nét (không ảnh vỡ), kèm đúng thông tin tài khoản nhận

### CHVH_07 — [Cấu hình QR/Thanh toán] Bấm «Tạo QR với key» sinh QR thành công
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/QrConfig`
- Data: Tài khoản nhận đã chọn
- Steps:
  1. Chọn tài khoản nhận và mẫu → bấm `Tạo QR với key`
- Expected: Hệ thống sinh QR với key thành công, hiển thị mã QR mới, không lỗi 500

### CHVH_08 — [Cấu hình QR/Thanh toán] Bấm «Lưu vào tài khoản» lưu cấu hình QR bền vững sau F5
- Priority: P1 · Tech: ST · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/QrConfig`
- Data: Cấu hình QR hiện tại của tài khoản
- Steps:
  1. Bấm `Lưu vào tài khoản` → quan sát thông báo thành công
  2. F5 tải lại trang kiểm tra cấu hình
- Expected: Lưu thành công và giữ nguyên sau F5 (không phá cấu hình gốc của UAT)

### CHVH_09 — [Âm thanh đọc số tiền] Lưu cấu hình âm lượng / tự phát / prefix-suffix và giữ nguyên sau F5
- Priority: P1 · Tech: ST · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/MoneyAudio`
- Data: Ghi lại cấu hình gốc → đổi âm lượng (vd `80`) → Lưu → F5 → trả lại cấu hình gốc
- Steps:
  1. Mở `/Admin/Merit/CongDuc/MoneyAudio`
  2. Thay đổi trạng thái `AutoPlayOnDonation` hoặc `Âm lượng (%)` → bấm `Lưu cấu hình`
  3. F5 kiểm tra lại giá trị rồi khôi phục cấu hình ban đầu
- Expected: Thông báo lưu thành công; giá trị mới được giữ nguyên sau F5

### CHVH_10 — [Âm thanh đọc số tiền] Nhập số tiền bấm «Nghe thử» và «Dừng»
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/MoneyAudio`
- Data: Số tiền `500000`
- Steps:
  1. Nhập `500000` vào ô Số tiền khu vực Nghe thử → bấm `Nghe thử`
  2. Khi đang phát, bấm `Dừng`
- Expected: Audio phát đọc đúng số tiền (không lỗi 404 file âm thanh / console error); bấm `Dừng` ngừng phát ngay

### CHVH_11 — [Âm thanh đọc số tiền] Validate âm lượng biên (`< 0`, `> 100`, chữ)
- Priority: P2 · Tech: BVA · Coverage: Validation
- Ref: `/Admin/Merit/CongDuc/MoneyAudio` · Checklist Mục 8 (Numeric)
- Data: `-1`, `101`, `abc`
- Steps:
  1. Nhập lần lượt `-1`, `101`, `abc` vào ô `Âm lượng (%)` → bấm `Lưu cấu hình`
- Expected: Chặn lưu giá trị ngoài biên `[0..100]` và báo lỗi rõ ràng bằng tiếng Việt

### CHVH_12 — [Xóa dữ liệu tài chính] Chọn tất cả / từng loại dữ liệu và «Xem số lượng sẽ xóa» (chỉ đọc)
- Priority: P0 · Tech: EP · Coverage: Functional
- Ref: `/Admin/Merit/CongDuc/XoaDuLieu`
- Data: Checkbox `cd-purge-kinds-all` và các checkbox `kind`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/XoaDuLieu`
  2. Tick chọn 1 loại dữ liệu → bấm `Xem số lượng sẽ xóa`
  3. Tick `Chọn tất cả` → bấm `Xem số lượng sẽ xóa`
- Expected: Hiển thị chính xác số lượng bản ghi dự kiến bị ảnh hưởng cho từng loại, **không** thực hiện xóa dữ liệu

### CHVH_13 — [Xóa dữ liệu tài chính] Bấm «Xóa dữ liệu đã chọn» khi chưa tick loại nào → chặn và nhắc chọn
- Priority: P1 · Tech: EP · Coverage: Negative
- Ref: `/Admin/Merit/CongDuc/XoaDuLieu`
- Data: Không tick checkbox nào
- Steps:
  1. Bỏ chọn toàn bộ checkbox loại dữ liệu
  2. Bấm `Xóa dữ liệu đã chọn`
- Expected: Chặn thao tác và báo yêu cầu chọn ít nhất 1 loại dữ liệu cần xóa

### CHVH_14 — [Xóa dữ liệu tài chính] Thao tác không hoàn tác bắt buộc có hộp thoại xác nhận (Hủy → không xóa)
- Priority: P0 · Tech: ST · Coverage: AUDIT-BU-PHU (`site-audit` Luồng A)
- Ref: `/Admin/Merit/CongDuc/XoaDuLieu`
- Data: Chọn 1 loại dữ liệu → bấm `Xóa dữ liệu đã chọn` → chọn **Hủy**
- Steps:
  1. Chọn 1 loại dữ liệu → bấm `Xóa dữ liệu đã chọn`
  2. Quan sát cảnh báo xác nhận, sau đó bấm **Hủy / Đóng**
  3. Kiểm tra lại số lượng bản ghi
- Expected: Bắt buộc hiện cảnh báo xác nhận rõ mức độ không hoàn tác; khi bấm Hủy không có bản ghi nào bị xóa

### CHVH_15 — [Sự kiện thanh toán] Mở `/Admin/PaymentEvents` và lọc theo từ khóa / loại sự kiện / trạng thái CAP
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/PaymentEvents`
- Data: Từ khóa giao dịch, dropdown `Loại sự kiện`, `Trạng thái CAP`
- Steps:
  1. Mở `/Admin/PaymentEvents`
  2. Lần lượt lọc theo từ khóa, Loại sự kiện, Trạng thái CAP → bấm `Lọc`
- Expected: Bảng hiển thị đúng các sự kiện thanh toán Penny/CAP khớp tiêu chí lọc, không lỗi 500

### CHVH_16 — [Sự kiện thanh toán] Lọc theo `Từ ngày` – `Đến ngày` và kiểm tra `fromDate > toDate`
- Priority: P1 · Tech: BVA · Coverage: Filter
- Ref: `/Admin/PaymentEvents`
- Data: Khoảng ngày hợp lệ và `fromDate=2026-12-31`, `toDate=2026-11-29`
- Steps:
  1. Lọc theo khoảng ngày hợp lệ → kiểm tra kết quả
  2. Nhập `fromDate > toDate` → bấm `Lọc`
- Expected: Lọc hợp lệ đúng ngày; `fromDate > toDate` được chặn hoặc báo lỗi validate rõ ràng

### CHVH_17 — [Sự kiện thanh toán] Bấm «Xóa lọc» đặt lại toàn bộ bộ lọc về mặc định
- Priority: P2 · Tech: ST · Coverage: Filter
- Ref: `/Admin/PaymentEvents`
- Data: Đang áp dụng nhiều bộ lọc trên `/Admin/PaymentEvents`
- Steps:
  1. Áp dụng từ khóa + ngày + trạng thái CAP → bấm `Lọc`
  2. Bấm `Xóa lọc`
- Expected: Toàn bộ ô lọc trở về rỗng/mặc định và tải lại danh sách đầy đủ

### CHVH_18 — [Sự kiện thanh toán] Bấm nút «JSON» mở modal xem đầy đủ payload sự kiện
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/PaymentEvents`
- Data: Một dòng sự kiện thanh toán có sẵn trên bảng
- Steps:
  1. Bấm nút `JSON` trên 1 dòng sự kiện
  2. Quan sát nội dung modal và bấm Đóng
- Expected: Modal hiển thị payload JSON hợp lệ, đọc rõ, đóng modal bình thường

---

## Sheet `Quan-tri-Noi-Dung-CMS` (20 TC: `CMS_01` → `CMS_20`)

### CMS_01 — [Tin tức Admin] Lọc theo Tiêu đề, Chuyên mục, Trạng thái biên tập, Hiển thị và Sắp xếp
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/TinTuc`
- Data: Các bộ lọc trên `/Admin/TinTuc`
- Steps:
  1. Mở `/Admin/TinTuc`
  2. Lần lượt thử lọc theo Tiêu đề, Chuyên mục, Trạng thái biên tập, Hiển thị, Sắp xếp → bấm `Tải lại`
- Expected: Danh sách lọc chính xác theo từng tiêu chí, không lỗi JS/500

### CMS_02 — [Tin tức Admin] Xuất Excel danh sách tin tức tải file hợp lệ
- Priority: P1 · Tech: EP · Coverage: Export
- Ref: `/Admin/TinTuc` · Checklist Mục 13.3
- Data: Danh sách tin tức hiện tại
- Steps:
  1. Bấm `Xuất Excel` trên `/Admin/TinTuc`
- Expected: Tải file `.xlsx` mở được, dữ liệu và tiếng Việt có dấu hiển thị chính xác

### CMS_03 — [Tin tức Admin] Tạo mới Tin tức — validate bỏ trống bằng tiếng Việt và dấu `*` khớp trường bắt buộc
- Priority: P0 · Tech: CL · Coverage: Validation / I18N (`L-56`, ADO #9144)
- Ref: `/Admin/TinTuc/Tao` · Checklist Mục 21 & 23
- Data: Form `/Admin/TinTuc/Tao` để trống tất cả trường
- Steps:
  1. Mở `/Admin/TinTuc/Tao`
  2. Không nhập gì → bấm Tạo tin
  3. Đối chiếu thông báo lỗi và dấu `*` trên nhãn các trường (Tiêu đề, Nội dung, Chuyên mục, Liên kết cố định)
- Expected: 100% thông báo lỗi bằng tiếng Việt (không hiện «A value is required for…»); trường bắt buộc có `*`, trường không bắt buộc không đánh `*` sai

### CMS_04 — [Tin tức Admin] Tạo, Sửa, Xóa bài viết `QA-AUTOTEST` và đồng bộ ra `/tin-tuc`
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/TinTuc/Tao`
- Data: Tiêu đề `QA-AUTOTEST Tin le hoi`, chuyên mục hợp lệ, nội dung mẫu (xóa cleanup sau test)
- Steps:
  1. Tạo mới bài viết `QA-AUTOTEST Tin le hoi` và phát hành
  2. Mở `/tin-tuc` xác nhận bài viết hiển thị và mở chi tiết HTTP 200
  3. Quay lại Admin sửa tiêu đề rồi xóa bài viết `QA-AUTOTEST`
- Expected: Vòng đời Tạo–Hiển thị–Sửa–Xóa hoạt động trọn vẹn, không lỗi 500

### CMS_05 — [Tin tức Public] Sắp xếp «Mới nhất» đúng thứ tự ngày đăng và widget «Tin lễ hội» hiển thị đúng tháng (`MM`)
- Priority: P1 · Tech: EP / CL · Coverage: Functional (`L-28`, `L-29`)
- Ref: `/tin-tuc`
- Data: Trang `/tin-tuc` trang 1 & trang 2
- Steps:
  1. Mở `/tin-tuc` (mặc định «Mới nhất»), đối chiếu ngày đăng các bài trang 1 và trang 2
  2. Quan sát nhãn tháng (vd `THG 12`) trên khối «Tin lễ hội» cột phải
- Expected: Bài viết giảm dần nghiêm ngặt theo ngày đăng từ trang 1 sang trang 2; widget hiển thị đúng tháng `THG 01`..`THG 12` (không hiện `THG 47`, `THG 30`)

### CMS_06 — [Bình luận Admin] Lọc danh sách bình luận theo từ khóa, trạng thái và sắp xếp
- Priority: P1 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index`
- Data: Bộ lọc `search`, `status`, `sort`, `pageSize`
- Steps:
  1. Mở trang Bình luận trong Admin
  2. Lọc theo từng trạng thái (Chờ duyệt / Đã duyệt / …) và từ khóa → bấm `Lọc`
- Expected: Hiển thị đúng danh sách bình luận theo bộ lọc, không lỗi 500

### CMS_07 — [Bình luận] Duyệt bình luận → mở xem bài viết công khai trả HTTP 200 kèm bình luận (không lỗi 500)
- Priority: P0 · Tech: ST · Coverage: Cross-module (`L-57`, ADO #9145)
- Ref: `/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index`
- Data: Bình luận `QA-AUTOTEST` gửi từ trang chi tiết bài viết (xóa bình luận sau test)
- Steps:
  1. Gửi 1 bình luận `QA-AUTOTEST` trên một bài viết công khai
  2. Vào Admin → Bình luận → bấm Duyệt bình luận đó
  3. Mở lại trang chi tiết bài viết công khai
- Expected: Bài viết mở bình thường (HTTP 200), hiển thị nội dung bình luận đã duyệt, tuyệt đối không lỗi HTTP 500

### CMS_08 — [Bình luận Public] Nhập sai mã CAPTCHA — thông báo lỗi hiển thị màu đỏ đúng trạng thái lỗi
- Priority: P2 · Tech: CL · Coverage: Visual (`L-55`, ADO #9143)
- Ref: Checklist Mục 22
- Data: Nội dung bình luận hợp lệ + email hợp lệ + mã CAPTCHA sai
- Steps:
  1. Mở chi tiết bài tin tức → nhập bình luận và nhập sai mã CAPTCHA → Gửi
  2. Quan sát màu sắc thông báo lỗi và ô nhập CAPTCHA
- Expected: Thông báo lỗi sai CAPTCHA hiển thị rõ ràng bằng màu đỏ theo chuẩn trạng thái lỗi

### CMS_09 — [Email bị chặn] Thêm, tìm kiếm và gỡ email bị chặn (`QA-AUTOTEST`)
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Portal.Core.Modules.Comment/BlockedEmailAdmin/Index`
- Data: Email thăm dò `qa-autotest-block@example.invalid` (xóa sau test)
- Steps:
  1. Mở Email bị chặn → bấm `Chặn email` → thêm `qa-autotest-block@example.invalid` → Lưu
  2. Tìm kiếm email vừa chặn trên danh sách
  3. Gỡ chặn / xóa email đó sau khi kiểm tra
- Expected: Thêm, tìm kiếm và gỡ email bị chặn hoạt động chính xác

### CMS_10 — [Giới thiệu trang chủ] Cập nhật thông tin giới thiệu và đồng bộ ra trang chủ Public
- Priority: P1 · Tech: EP · Coverage: Cross-module
- Ref: `/Admin/TrangChu/GioiThieu`
- Data: Ghi lại giá trị gốc trường «Chú thích ảnh» hoặc «Giờ mở cửa» → sửa nhẹ → Lưu → kiểm tra → trả về giá trị gốc
- Steps:
  1. Mở `/Admin/TrangChu/GioiThieu`
  2. Cập nhật một trường không ảnh hưởng bố cục → bấm `Lưu giới thiệu`
  3. Bấm `Xem trang chủ ↗` kiểm tra hiển thị ngoài `/` rồi khôi phục giá trị gốc
- Expected: Lưu thành công và nội dung mới phản ánh đúng ra trang chủ Public

### CMS_11 — [Thông tin cổng thông tin] Cập nhật và đồng bộ SĐT, Email, Địa chỉ ra trang Liên hệ & Header
- Priority: P1 · Tech: EP · Coverage: Cross-module (`L-34`)
- Ref: `/Admin/ThongTinCong`
- Data: Ghi lại giá trị gốc Hotline/Email/Address → kiểm tra lưu và đối chiếu `/lien-he`
- Steps:
  1. Mở `/Admin/ThongTinCong`, kiểm tra các trường Hotline, Email, Address, WorkingHours, GoogleMapsEmbedUrl, MXH
  2. Bấm `Lưu thông tin` → mở `/lien-he` đối chiếu
- Expected: Lưu thành công không lỗi 500; thông tin hiển thị đồng bộ trên `/lien-he` và header

### CMS_12 — [Thông tin cổng thông tin] Validate định dạng Email và Hotline không hợp lệ
- Priority: P2 · Tech: EP / CL · Coverage: Validation
- Ref: `/Admin/ThongTinCong` · Checklist Mục 2.3 & 2.4
- Data: Email `khong-phai-email`, Hotline `abcxyz`
- Steps:
  1. Nhập `khong-phai-email` vào trường `Email` và `abcxyz` vào trường `Hotline` → bấm `Lưu thông tin`
- Expected: Chặn lưu và báo lỗi định dạng tiếng Việt rõ ràng (không lưu dữ liệu rác)

### CMS_13 — [Thông tin cổng thông tin] Mở «Thư viện phương tiện» và thao tác «Thêm đối tác»
- Priority: P2 · Tech: EP · Coverage: Functional
- Ref: `/Admin/ThongTinCong`
- Data: Nút `Mở thư viện phương tiện ↗` và `Thêm đối tác`
- Steps:
  1. Bấm `Mở thư viện phương tiện ↗` kiểm tra mở `/Admin/Media` (HTTP 200)
  2. Bấm `Thêm đối tác` kiểm tra thêm dòng nhập đối tác mới (không lưu rác)
- Expected: Thư viện phương tiện mở bình thường; nút Thêm đối tác hiển thị đúng form nhập

### CMS_14 — [Văn bản / Tư liệu] Lọc danh sách theo tiêu đề, trạng thái, hiển thị và sắp xếp
- Priority: P1 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/VanBan`
- Data: Bộ lọc `title`, `status`, `visibility`, `sort`
- Steps:
  1. Mở `/Admin/VanBan`
  2. Lần lượt chọn các bộ lọc và bấm `Lọc`
- Expected: Danh sách lọc đúng tiêu chí, không lỗi 500/JS

### CMS_15 — [Văn bản / Tư liệu] Xuất Excel danh sách văn bản pháp quy
- Priority: P2 · Tech: EP · Coverage: Export
- Ref: `/Admin/VanBan` · Checklist Mục 13.3
- Data: Danh sách trên `/Admin/VanBan`
- Steps:
  1. Bấm `Xuất Excel` trên `/Admin/VanBan`
- Expected: Tải được file `.xlsx` hợp lệ, không lỗi font

### CMS_16 — [Hỏi đáp] Lọc danh sách hỏi đáp theo tiêu đề, người phụ trách, trạng thái và sắp xếp
- Priority: P1 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/HoiDap`
- Data: Bộ lọc `title`, `assignedName`, `status`, `sort`
- Steps:
  1. Mở `/Admin/HoiDap`
  2. Lọc theo từng tiêu chí và bấm `Lọc`
- Expected: Danh sách lọc chính xác, không lỗi 500/JS

### CMS_17 — [Hỏi đáp] Xuất Excel danh sách hỏi đáp
- Priority: P2 · Tech: EP · Coverage: Export
- Ref: `/Admin/HoiDap` · Checklist Mục 13.3
- Data: Danh sách trên `/Admin/HoiDap`
- Steps:
  1. Bấm `Xuất Excel` trên `/Admin/HoiDap`
- Expected: Tải được file `.xlsx` hợp lệ, mở bình thường

### CMS_18 — [Upload / Media] Chặn upload tệp nguy hiểm (`.exe`, `.html`, `.svg`) hoặc sai nội dung
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 4)
- Ref: `/Admin/Media`, `/Admin/TinTuc/Tao` · Checklist Mục 9
- Data: Tệp thăm dò `test.exe`, `test.html`, `test.svg`, hoặc file `.jpg` chứa nội dung HTML (cleanup nếu lỡ tải lên)
- Steps:
  1. Mở điểm upload ảnh/tệp trong `/Admin/Media` hoặc `/Admin/TinTuc/Tao`
  2. Thử upload lần lượt tệp `.exe`, `.html`, `.svg` và tệp giả mạo đuôi `.jpg`
- Expected: Hệ thống từ chối upload các định dạng không an toàn, báo lỗi rõ ràng; không cho thực thi mã từ URL tĩnh

### CMS_19 — [Bảo mật CMS] Chuỗi XSS `<script>` trong tiêu đề tin tức / bình luận không thực thi khi hiển thị
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`K-02`)
- Ref: Checklist Mục 19
- Data: `<script>alert('xss')</script> QA-AUTOTEST`
- Steps:
  1. Thử nhập payload XSS vào ô tìm kiếm / bình luận / tiêu đề bài nháp `QA-AUTOTEST`
  2. Xem lại trên Admin và Public
- Expected: Payload bị escape/sanitize hoàn toàn, không chạy script

### CMS_20 — [Ngôn ngữ & UX] Rà soát các màn Quản trị Nội dung không lộ key chưa dịch / lẫn tiếng Anh
- Priority: P2 · Tech: CL · Coverage: AUDIT-BU-PHU (`site-audit` Luồng A)
- Ref: Checklist Mục 23
- Data: Các màn `/Admin/TinTuc`, `CommentAdmin`, `VanBan`, `HoiDap`, `TrangChu/GioiThieu`, `ThongTinCong`
- Steps:
  1. Mở lần lượt 6 màn quản trị nội dung với giao diện tiếng Việt
  2. Rà soát nhãn nút, thông báo, cột bảng, tiêu đề
- Expected: Toàn bộ giao diện hiển thị tiếng Việt nhất quán, không lộ key tài nguyên hay chuỗi tiếng Anh lẫn lộn

---

## Sheet `Cong-khai-va-UI` (bổ sung 6 TC: `UI_09` → `UI_14`)

### UI_09 — [Tìm kiếm chung] Tìm kiếm `/tim-kiem` trả về đúng kết quả khớp với `/tin-tuc`
- Priority: P0 · Tech: EP · Coverage: Search (`L-26`)
- Ref: `/tim-kiem`, `/tin-tuc`
- Data: Từ khóa có thật trong bài viết trên `denkycung` (vd `"Kỳ Cùng"`, `"lễ hội"`)
- Steps:
  1. Bấm biểu tượng tìm kiếm trên header (hoặc mở `/tim-kiem`), nhập từ khóa có trong bài viết → Enter
  2. Đối chiếu số kết quả với ô tìm kiếm trong `/tin-tuc`
- Expected: Trả về đầy đủ các bài viết/di tích chứa từ khóa (không hiện «Không tìm thấy nội dung phù hợp» khi dữ liệu có thật)

### UI_10 — [Danh bạ & Bản đồ di tích] Mở `/di-tich` và `/ban-do` hiển thị dữ liệu di tích hợp lệ
- Priority: P1 · Tech: EP · Coverage: Functional (`L-32`)
- Ref: `/di-tich`, `/ban-do`
- Data: Trang `/di-tich` và `/ban-do` trên `denkycung`
- Steps:
  1. Mở `/di-tich` → kiểm tra danh sách và ô tìm kiếm
  2. Mở `/ban-do` và khối Bản đồ cuối trang chủ `/`
- Expected: Hiển thị thông tin di tích Đền Kỳ Cùng và vị trí trên bản đồ (hoặc ẩn menu nếu chưa kích hoạt dữ liệu)

### UI_11 — [Liên hệ & Header] Trang `/lien-he` hiển thị SĐT, Email; link header dùng đúng `tel:` / `mailto:`
- Priority: P2 · Tech: CL · Coverage: UI / Functional (`L-34`)
- Ref: `/lien-he`
- Data: Thanh top-bar và trang `/lien-he`
- Steps:
  1. Kiểm tra thuộc tính `href` của link Số điện thoại / Email trên header
  2. Mở `/lien-he` kiểm tra thông tin SĐT, Email, kênh kết nối
- Expected: Link header dẫn đúng `tel:`/`mailto:`; trang Liên hệ có đầy đủ thông tin thật (không để trống «Đang cập nhật» khi đã cấu hình ở Admin)

### UI_12 — [Trang lỗi 404] Truy cập URL không tồn tại hiển thị trang 404 thân thiện theo theme
- Priority: P1 · Tech: EP · Coverage: AUDIT-BU-PHU (`L-36`, `site-audit`)
- Ref: `/trang-khong-ton-tai-qa`
- Data: URL `https://congduclangson.ddns.net/denkycung/trang-khong-ton-tai-qa`
- Steps:
  1. Truy cập URL không tồn tại trên desktop và mobile
- Expected: Trả HTTP 404 kèm giao diện thân thiện theo theme, có nút quay về Trang chủ (không trả trang trắng 0 byte)

### UI_13 — [Công đức trực tuyến] Validate client & server cho SĐT, Email, Số tiền, độ dài tên và CAPTCHA trên `/cong-duc`
- Priority: P0 · Tech: EP / BVA · Coverage: Validation / Security (`L-30`)
- Ref: `/cong-duc` · Checklist Mục 2.3, 2.4, 2.6
- Data: SĐT `abc`, Email `khong-phai-email`, Số tiền `99999999999999`, Tên 600 ký tự chứa `<b>test</b>`
- Steps:
  1. Mở `/cong-duc`
  2. Nhập lần lượt dữ liệu sai định dạng/quá biên trên → bấm «Tạo mã QR công đức»
- Expected: Chặn gửi ngay phía client và server, báo lỗi tiếng Việt rõ ràng tại từng trường; có cơ chế chống spam/captcha cho form công khai

### UI_14 — [Công đức trực tuyến] Không lặp tiêu đề và đồng nhất bộ mức tiền gợi ý giữa Trang chủ và `/cong-duc`
- Priority: P2 · Tech: CL · Coverage: UI consistency (`L-45`)
- Ref: `/`, `/cong-duc` · Checklist Mục 23
- Data: Khối Phát tâm công đức trên `/` và trang `/cong-duc`
- Steps:
  1. Đối chiếu số lượng tiêu đề «Công đức trực tuyến» trên `/cong-duc`
  2. Đối chiếu các nút mức tiền gợi ý giữa `/` và `/cong-duc`
- Expected: Chỉ hiển thị 1 tiêu đề duy nhất; bộ mức tiền gợi ý đồng nhất giữa trang chủ và `/cong-duc`

---

## Sheet `Tiep-nhan-CTV` (bổ sung 1 TC: `TN_CTV_32`)

### TN_CTV_32 — [Chọn điểm tiếp nhận] «Phiên làm việc của bạn» hiển thị đúng múi giờ Việt Nam (UTC+7)
- Priority: P1 · Tech: CL · Coverage: Timezone (`L-49`, ADO #9135)
- Ref: `/tiep-nhan-cong-duc`
- Data: Tài khoản `host_admin` đăng nhập mở `/tiep-nhan-cong-duc`
- Steps:
  1. Mở `/tiep-nhan-cong-duc`
  2. Quan sát thời gian hiển thị tại mục «Phiên làm việc của bạn» và đối chiếu với đồng hồ Việt Nam (UTC+7)
- Expected: Thời gian phiên làm việc hiển thị đúng giờ Việt Nam (UTC+7), không bị lệch 7 tiếng so với thực tế

---

## Sheet `Phan-quyen-Va-Audit` (14 TC: `PQA_01` → `PQA_14`)

### PQA_01 — [Người dùng] Mở `/Admin/Users/Index`, tìm kiếm và lọc theo vai trò / trạng thái
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Users/Index`
- Data: Bộ lọc `Tìm kiếm`, `Options.SelectedRole`, `Options.Filter`, `Options.Order`
- Steps:
  1. Mở `/Admin/Users/Index`
  2. Tìm kiếm theo tên tài khoản và lọc theo từng vai trò (`Administrator`, `QuanLyCongDuc`, `KeToan`, `CongTacVien`…)
- Expected: Danh sách người dùng lọc chính xác theo tiêu chí, không lỗi 500

### PQA_02 — [Người dùng] Tạo mới, Sửa và Xóa tài khoản test (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Users/Create`
- Data: Username `qa_autotest_user`, email `qa-autotest@example.invalid`, gán 1 vai trò (xóa sạch sau test)
- Steps:
  1. Bấm `Thêm người dùng` → nhập thông tin hợp lệ + gán vai trò `CongTacVien` → Lưu
  2. Tìm lại tài khoản vừa tạo, sửa vai trò → Lưu
  3. Xóa tài khoản `qa_autotest_user` để dọn dữ liệu
- Expected: Tạo, cập nhật và xóa tài khoản thành công; sau khi xóa không còn tìm thấy trên danh sách

### PQA_03 — [Vai trò] Hiển thị đầy đủ các vai trò nghiệp vụ và xem chi tiết quyền từng vai trò
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/Roles/Index`
- Data: 8 vai trò nghiệp vụ quan sát được (`Administrator`, `QuanLyCongDuc`, `KeToan`, `CongTacVien`, `GiamSatTinh`, `QuanLyBanVe`, `KeToanBanVe`, `NhanVienBanVe`)
- Steps:
  1. Mở `/Admin/Roles/Index`
  2. Kiểm tra danh sách vai trò và mở `Sửa` xem bảng quyền của `QuanLyCongDuc`, `KeToan`, `CongTacVien`, `GiamSatTinh`
- Expected: Hiển thị đủ danh sách vai trò, mở màn cấu hình quyền HTTP 200 không lỗi

### PQA_04 — [Vai trò] Clone vai trò (`QA-AUTOTEST`) và xóa vai trò vừa clone
- Priority: P2 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Roles/Clone/...`
- Data: Clone vai trò `CongTacVien` thành `QA-AUTOTEST-Role` (xóa sau test)
- Steps:
  1. Bấm `Clone` trên vai trò `CongTacVien`, đặt tên `QA-AUTOTEST-Role` → Lưu
  2. Kiểm tra vai trò mới xuất hiện → bấm `Xóa` để dọn dữ liệu
- Expected: Clone và xóa vai trò thành công, không ảnh hưởng vai trò gốc

### PQA_05 — [Phân quyền ngoài UI] Chưa đăng nhập truy cập trực tiếp các route `/Admin/Merit/CongDuc/*` bị chặn
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `/Admin/Merit/CongDuc/CongDuc`, `/Thu`, `/Chi`, `/XoaDuLieu`, `/Admin/PaymentEvents`
- Data: Trình duyệt ẩn danh (chưa đăng nhập, không cookie)
- Steps:
  1. Mở trực tiếp các URL Admin trên bằng cửa sổ ẩn danh hoặc gọi HTTP GET không cookie
- Expected: Chuyển hướng về trang `/Login` (302) hoặc trả 401/403; tuyệt đối không trả 200 kèm dữ liệu quản trị

### PQA_06 — [Phân quyền ngoài UI] Role `CongTacVien` không truy cập được màn quản trị nhạy cảm (`XoaDuLieu`, `KyTaiChinh`, `Users`)
- Priority: P0 · Tech: DT · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3 · `[PENDING Q-CONGDUC-04]`)
- Ref: `/Admin/Merit/CongDuc/XoaDuLieu`, `/KyTaiChinh`, `/Admin/Users/Index`
- Data: Tài khoản role `CongTacVien` (chờ chốt ma trận quyền Q-CONGDUC-04; có thể tạo tạm `qa_autotest_ctv` rồi xóa)
- Steps:
  1. Đăng nhập tài khoản role `CongTacVien`
  2. Truy cập trực tiếp URL `/Admin/Merit/CongDuc/XoaDuLieu`, `/KyTaiChinh`, `/Admin/Users/Index`
- Expected: Bị từ chối truy cập (HTTP 403 / Access Denied), không thực hiện được thao tác xóa dữ liệu hay quản trị user

### PQA_07 — [Phân quyền ngoài UI] Role `GiamSatTinh` chỉ xem báo cáo, không sửa/xóa phiếu Thu–Chi
- Priority: P1 · Tech: DT · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3 · `[PENDING Q-CONGDUC-04]`)
- Ref: `/Admin/Merit/CongDuc/BaoCao`, `/Thu`, `/Chi`
- Data: Tài khoản role `GiamSatTinh` (chờ chốt ma trận quyền Q-CONGDUC-04)
- Steps:
  1. Đăng nhập role `GiamSatTinh`
  2. Mở Báo cáo tài chính và thử truy cập/gọi POST sửa hoặc xóa trên `/Thu`, `/Chi`
- Expected: Xem được báo cáo theo quyền giám sát; mọi thao tác ghi/xóa bị trả 403

### PQA_08 — [Vòng đời session] Đăng xuất / đổi mật khẩu / khóa tài khoản thu hồi phiên cũ ngay lập tức
- Priority: P0 · Tech: ST · Coverage: AUDIT-BU-PHU (`security-audit` Phần 2, `L-24`)
- Ref: `/Login`, `/Admin/Users/Index`
- Data: Tài khoản `qa_autotest_user` đăng nhập trên 2 tab/trình duyệt
- Steps:
  1. Đăng nhập `qa_autotest_user` ở 2 phiên, lưu cookie phiên 1
  2. Đăng xuất (hoặc admin khóa tài khoản) → dùng lại cookie phiên 1 gọi `/Admin/Merit/CongDuc/Dashboard`
- Expected: Phiên cũ bị từ chối ngay (302 Login hoặc 401), không còn truy cập được dữ liệu

### PQA_09 — [Responsive iPad 1024px] Bảng danh sách 6 màn Quản trị không cắt nút thao tác, không đè tiêu đề cột
- Priority: P1 · Tech: CL · Coverage: AUDIT-BU-PHU (`responsive-audit`, `L-59`, `L-61`, `L-64`)
- Ref: `Thu`, `Chi`, `DiemTiepNhan`, `BangVang`, `HienVat`, `ContentItems`
- Data: Viewport iPad Pro 13 dọc (`1024×1366`)
- Steps:
  1. Mở lần lượt 6 màn trên ở viewport `1024×1366`
  2. Kiểm tra các nút cuối dòng (`Xóa`, `Duyệt`, `Mở khóa`, `Sao chép liên kết`), tiêu đề cột và badge metadata
- Expected: Toàn bộ nút hiển thị đầy đủ và bấm được (hoặc bảng có cuộn ngang trong khung); tiêu đề cột và badge không đè/cắt chữ

### PQA_10 — [Responsive Tablet 800px] Thanh menu chính Public không bị xuống 2 dòng lệch bố cục
- Priority: P2 · Tech: CL · Coverage: AUDIT-BU-PHU (`responsive-audit`, `L-37`)
- Ref: Trang chủ `/` và các trang Public
- Data: Viewport Tablet dọc (`800×1280`)
- Steps:
  1. Mở trang chủ `/` ở kích thước `800×1280`
  2. Quan sát thanh điều hướng trên cùng
- Expected: Menu nằm gọn 1 dòng hoặc tự chuyển sang nút hamburger gọn gàng, không rớt 2 dòng căn lệch

### PQA_11 — [Responsive Mobile 360px] Header Admin hiển thị và bấm được nút tài khoản (Đăng xuất); tap target ≥ 24px
- Priority: P0 · Tech: CL · Coverage: AUDIT-BU-PHU (`responsive-audit`, `L-38`, `L-62`)
- Ref: `/Admin/Merit/CongDuc/Dashboard` và trang Public
- Data: Viewport Android `360×740` và iPhone `390×844`
- Steps:
  1. Mở `/Admin/Merit/CongDuc/Dashboard` ở `360×740` → quan sát góc phải thanh header trên cùng
  2. Kiểm tra khả năng bấm nút tài khoản để đăng xuất và kích thước vùng chạm các link chính trên mobile
- Expected: Nút tài khoản hiển thị đầy đủ trong màn hình `360px` và bấm đăng xuất được; vùng chạm các link đạt tối thiểu ≥ 24px

### PQA_12 — [Hạ tầng / HTTPS] Truy cập `http://` tự chuyển hướng 301/308 sang `https://`, không trả 502
- Priority: P0 · Tech: EP · Coverage: AUDIT-BU-PHU (`security-audit`, `L-27`)
- Ref: `http://congduclangson.ddns.net/denkycung/`
- Data: Request HTTP (không có `s`) tới domain dự án
- Steps:
  1. Gửi yêu cầu `GET http://congduclangson.ddns.net/denkycung/`
- Expected: Trả HTTP 301/308 chuyển hướng sang `https://congduclangson.ddns.net/denkycung/`, không trả 502 Bad Gateway

### PQA_13 — [Bảo mật HTTP] Security headers đầy đủ (chống clickjacking iframe) và cookie có cờ `Secure`
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit`, `L-31`, `L-41`, `L-42`)
- Ref: `/`, `/cong-duc`, `/Login`
- Data: Response headers và thử nhúng `/` hoặc `/cong-duc` vào `<iframe>` khác nguồn
- Steps:
  1. Kiểm tra HTTP response headers của `/`, `/cong-duc`, `/Login`
  2. Kiểm tra cờ `Set-Cookie` (`Secure; HttpOnly; SameSite`) và thử nhúng vào `<iframe>` từ origin khác
- Expected: Có `Content-Security-Policy` (`frame-ancestors`), `X-Frame-Options`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`; cookie antiforgery/session có cờ `Secure`; trình duyệt chặn nhúng iframe

### PQA_14 — [Hiệu năng tải lạnh] Ghi nhận TTFB và thời gian tải trang chính (Public & Admin Dashboard)
- Priority: P2 · Tech: EP · Coverage: AUDIT-BU-PHU (`fe-perf-audit`, `L-40` · `[PENDING Q&A ngưỡng]`)
- Ref: `/`, `/cong-duc`, `/bang-vang`, `/Admin/Merit/CongDuc/Dashboard`
- Data: Trình duyệt xóa cache (tải lạnh), đo 3 lần lấy trung vị
- Steps:
  1. Mở lần lượt `/`, `/cong-duc`, `/bang-vang`, `/Admin/Merit/CongDuc/Dashboard` ở trạng thái không cache
  2. Ghi nhận TTFB, thời gian tải hoàn tất (load), tổng dung lượng tải và kích thước ảnh lớn nhất
- Expected: Ghi nhận số liệu thực đo (OBSERVATION — không tự đặt ngưỡng PASS/FAIL khi spec chưa chốt SLA)
