# Test cases bổ sung — Tab «Cổng thông tin» trong Quản trị (`denkycung`, 2026-12-10)

> Bổ sung toàn bộ các chức năng trong tab **Cổng thông tin** (`button.merit-domain__btn`) trên `https://congduclangson.ddns.net/denkycung/Admin` chưa có testcase ở đợt trước.
> **Giữ nguyên 233 TC hiện có** trong `testcase_CongDuc.xlsx`. **Thêm mới: 46 TC** (2 sheet: `CTT-BienTap-NhuanBut` 24 TC, `CTT-HeThong-CaiDat` 22 TC) → tổng **279 TC hoạt động**.

---

## Sheet `CTT-BienTap-NhuanBut` (24 TC: `CTT_01` → `CTT_24`)

### CTT_01 — [NỘI DUNG · Các mục Nội dung] Mở danh sách, lọc theo loại nội dung, trạng thái và từ khóa
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/Contents/ContentItems`
- Data: Bộ lọc loại nội dung, trạng thái (Đã phát hành / Bản nháp / Tất cả), từ khóa tìm kiếm
- Steps:
  1. Trong Quản trị, chuyển sang tab **Cổng thông tin** → mở **NỘI DUNG → Các mục Nội dung**
  2. Lọc theo loại nội dung, trạng thái và nhập từ khóa tìm kiếm
- Expected: Trang mở HTTP 200, hiển thị đúng danh sách mục nội dung khớp bộ lọc, không lỗi 500/JS

### CTT_02 — [NỘI DUNG · Các mục Nội dung] Tạo mới, Sửa, Phát hành và Xóa mục nội dung (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Contents/ContentItems`
- Data: Tiêu đề `QA-AUTOTEST Noi dung` (xóa sạch sau test)
- Steps:
  1. Bấm nút Tạo mới một loại nội dung → nhập `QA-AUTOTEST Noi dung` → Lưu nháp / Phát hành
  2. Mở Sửa đổi tiêu đề → Lưu
  3. Xóa mục nội dung `QA-AUTOTEST` để dọn dữ liệu
- Expected: Tạo, Sửa, Phát hành và Xóa thành công; sau khi xóa không còn trên danh sách

### CTT_03 — [NỘI DUNG · Menu] Xem danh sách Menu và kiểm tra đồng bộ thanh điều hướng Public
- Priority: P0 · Tech: EP · Coverage: Cross-module
- Ref: `/Admin/Contents/ContentItems/Menu`
- Data: Menu chính của Cổng Đền Kỳ Cùng
- Steps:
  1. Mở **NỘI DUNG → Menu**
  2. Mở xem/sửa cấu trúc Menu hiện tại và đối chiếu các mục hiển thị trên thanh điều hướng trang chủ `/`
- Expected: Trang mở HTTP 200, cấu trúc các mục Menu khớp với thanh điều hướng ngoài Public

### CTT_04 — [NỘI DUNG · Menu] Thêm mục menu tạm (`QA-AUTOTEST`), lưu và xóa hoàn nguyên
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Contents/ContentItems/Menu`
- Data: Mục menu `QA-AUTOTEST Menu` trỏ tới `/denkycung/` (xóa ngay sau khi kiểm tra)
- Steps:
  1. Mở sửa Menu chính → thêm mục `QA-AUTOTEST Menu` → Lưu/Phát hành
  2. Mở trang chủ `/` kiểm tra mục mới xuất hiện
  3. Quay lại Admin xóa mục `QA-AUTOTEST Menu` và Lưu lại
- Expected: Thêm và gỡ mục menu phản ánh chính xác ra Public, không vỡ layout menu

### CTT_05 — [QUẢN LÝ NỘI DUNG · Quảng cáo] Mở danh sách, tạo mới, sửa và xóa Quảng cáo (`QA-AUTOTEST`)
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Contents/ContentItems/Advertisement`
- Data: Tên quảng cáo `QA-AUTOTEST Banner` (xóa sau test)
- Steps:
  1. Mở **QUẢN LÝ NỘI DUNG → Quảng cáo**
  2. Tạo mới quảng cáo `QA-AUTOTEST Banner` → Lưu nháp
  3. Sửa thông tin rồi Xóa bản ghi `QA-AUTOTEST`
- Expected: Trang mở HTTP 200; Tạo/Sửa/Xóa hoạt động trọn vẹn, không lỗi 500

### CTT_06 — [QUẢN LÝ NỘI DUNG · Chiến dịch] Mở danh sách, tạo mới, sửa và xóa Chiến dịch (`QA-AUTOTEST`)
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Contents/ContentItems/AdvertisingCampaign`
- Data: Tên chiến dịch `QA-AUTOTEST Chien dich` (xóa sau test)
- Steps:
  1. Mở **QUẢN LÝ NỘI DUNG → Chiến dịch**
  2. Tạo mới chiến dịch `QA-AUTOTEST Chien dich` → Lưu nháp
  3. Sửa thông tin rồi Xóa bản ghi `QA-AUTOTEST`
- Expected: Trang mở HTTP 200; Tạo/Sửa/Xóa hoạt động trọn vẹn, không lỗi 500

### CTT_07 — [CÔNG CỤ NỘI DUNG · Quy trình biên tập] Mở màn cấu hình Quy trình biên tập
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: `/Admin/BienTap/QuyTrinh`
- Data: Tài khoản `host_admin`
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Quy trình biên tập** (`/Admin/BienTap/QuyTrinh`)
  2. Quan sát các bước/trạng thái biên tập và cấu hình vai trò duyệt
- Expected: Trang mở HTTP 200, hiển thị rõ các bước quy trình biên tập, không lỗi JS/500

### CTT_08 — [CÔNG CỤ NỘI DUNG · Quy trình biên tập] Tạo mới / chỉnh sửa bước quy trình biên tập (`QA-AUTOTEST`) và dọn sau test
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/BienTap/QuyTrinh`
- Data: Quy trình/bước `QA-AUTOTEST Quy trinh` (xóa hoặc hoàn nguyên sau test)
- Steps:
  1. Thử thêm mới hoặc chỉnh sửa quy trình biên tập `QA-AUTOTEST` → Lưu
  2. Validate trường hợp bỏ trống tên quy trình
  3. Xóa/hoàn nguyên dữ liệu test
- Expected: Chặn lưu khi thiếu trường bắt buộc; lưu và xóa/hoàn nguyên thành công

### CTT_09 — [CÔNG CỤ NỘI DUNG · Danh sách biên tập] Mở danh sách, lọc theo trạng thái biên tập và từ khóa
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/BienTap/DanhSach`
- Data: Bộ lọc trạng thái biên tập, chuyên mục, từ khóa
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Danh sách biên tập** (`/Admin/BienTap/DanhSach`)
  2. Thử lọc theo từng trạng thái biên tập và từ khóa → bấm Lọc
- Expected: Hiển thị đúng danh sách bài chờ biên tập / đã duyệt / trả lại khớp bộ lọc, không lỗi 500

### CTT_10 — [CÔNG CỤ NỘI DUNG · Danh sách biên tập] Chuyển trạng thái bài viết (Gửi duyệt / Duyệt / Trả lại) trên bài `QA-AUTOTEST`
- Priority: P0 · Tech: ST · Coverage: Workflow (`R-38`)
- Ref: `/Admin/BienTap/DanhSach`
- Data: Bài viết nháp `QA-AUTOTEST Bai bien tap` (xóa sau test)
- Steps:
  1. Tạo bài viết nháp `QA-AUTOTEST Bai bien tap` ở `/Admin/TinTuc/Tao`
  2. Mở `/Admin/BienTap/DanhSach`, thực hiện chuyển trạng thái (Gửi duyệt → Duyệt hoặc Trả lại)
  3. Xác nhận trạng thái bài cập nhật đúng rồi xóa bài test
- Expected: Luồng chuyển trạng thái biên tập hoạt động đúng quy định, lịch sử/trạng thái đồng bộ sang `/Admin/TinTuc`

### CTT_11 — [NHUẬN BÚT · Nhuận bút bài viết] Mở danh sách và lọc nhuận bút theo bài viết / thời gian / trạng thái
- Priority: P0 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/NhuanBut/BaiViet`
- Data: Bộ lọc trên màn `/Admin/NhuanBut/BaiViet`
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Nhuận bút bài viết**
  2. Thử lọc theo từ khóa, khoảng thời gian, trạng thái thanh toán/chấm nhuận bút
- Expected: Trang mở HTTP 200, lọc đúng danh sách nhuận bút bài viết, không lỗi 500

### CTT_12 — [NHUẬN BÚT · Nhuận bút bài viết] Chấm / cập nhật nhuận bút và kiểm tra tính toán tổng tiền
- Priority: P1 · Tech: DT · Coverage: Calculation
- Ref: `/Admin/NhuanBut/BaiViet`
- Data: Bài viết test `QA-AUTOTEST` + đơn giá nhuận bút hiện có
- Steps:
  1. Chọn bài viết test `QA-AUTOTEST`, chấm/cập nhật mức nhuận bút theo đơn giá
  2. Kiểm tra tổng tiền nhuận bút hiển thị (và nút Xuất Excel nếu có)
- Expected: Tính đúng tổng tiền nhuận bút, lưu bền vững sau F5, không lỗi định dạng tiền tệ

### CTT_13 — [NHUẬN BÚT · Cộng tác viên] Mở danh sách, tìm kiếm và Thêm/Sửa/Xóa Cộng tác viên (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/NhuanBut/CongTacVien`
- Data: Họ tên `QA-AUTOTEST CTV 01`, SĐT/Email hợp lệ (xóa sau test)
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Cộng tác viên** (`/Admin/NhuanBut/CongTacVien`)
  2. Thêm mới CTV `QA-AUTOTEST CTV 01` → tìm kiếm → Sửa → Xóa
- Expected: CRUD Cộng tác viên hoạt động đầy đủ, không lỗi 500

### CTT_14 — [NHUẬN BÚT · Cộng tác viên] Validate bỏ trống trường bắt buộc và sai định dạng Email / SĐT
- Priority: P1 · Tech: CL · Coverage: Validation
- Ref: `/Admin/NhuanBut/CongTacVien` · Checklist Mục 2.3 & 2.4
- Data: Bỏ trống họ tên; SĐT `abc`, Email `khong-phai-email`
- Steps:
  1. Mở form thêm Cộng tác viên → bỏ trống trường bắt buộc hoặc nhập sai SĐT/Email → Lưu
- Expected: Chặn lưu và báo lỗi tiếng Việt rõ ràng tại từng trường

### CTT_15 — [NHUẬN BÚT · Đơn giá nhuận bút] Mở danh sách và Thêm/Sửa/Xóa Đơn giá (`QA-AUTOTEST`)
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/NhuanBut/DonGia`
- Data: Tên đơn giá `QA-AUTOTEST Don gia`, mức tiền `100000` (xóa sau test)
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Đơn giá nhuận bút** (`/Admin/NhuanBut/DonGia`)
  2. Thêm mới `QA-AUTOTEST Don gia` → Sửa mức tiền → Xóa
- Expected: Tạo, sửa, xóa đơn giá thành công; hiển thị đúng định dạng số tiền

### CTT_16 — [NHUẬN BÚT · Đơn giá nhuận bút] Validate mức đơn giá `<= 0` hoặc nhập chữ
- Priority: P1 · Tech: BVA · Coverage: Validation
- Ref: `/Admin/NhuanBut/DonGia` · Checklist Mục 2.6
- Data: Giá trị `0`, `-10000`, `abc`
- Steps:
  1. Mở form thêm/sửa Đơn giá nhuận bút → nhập `0`, `-10000`, `abc` → bấm Lưu
- Expected: Chặn lưu giá trị không hợp lệ, hiển thị thông báo lỗi tiếng Việt

### CTT_17 — [NHUẬN BÚT · Vai trò nhuận bút] Mở danh sách và Thêm/Sửa/Xóa Vai trò nhuận bút (`QA-AUTOTEST`)
- Priority: P1 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/NhuanBut/VaiTro`
- Data: Tên vai trò `QA-AUTOTEST Bien tap vien` (xóa sau test)
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Vai trò nhuận bút** (`/Admin/NhuanBut/VaiTro`)
  2. Thêm mới vai trò `QA-AUTOTEST Bien tap vien` → Sửa → Xóa
- Expected: Tạo, sửa, xóa vai trò nhuận bút thành công, không lỗi 500

### CTT_18 — [NHUẬN BÚT · Vai trò nhuận bút] Validate bỏ trống tên vai trò hoặc trùng tên
- Priority: P2 · Tech: CL · Coverage: Validation
- Ref: `/Admin/NhuanBut/VaiTro`
- Data: Tên rỗng và tên trùng vai trò đã có
- Steps:
  1. Thử lưu vai trò nhuận bút khi để trống tên hoặc nhập trùng tên đã tồn tại
- Expected: Chặn lưu và báo lỗi rõ ràng bằng tiếng Việt

### CTT_19 — [ĐỒNG BỘ · Đồng bộ nội dung] Mở màn Đồng bộ nội dung và lọc danh sách
- Priority: P1 · Tech: EP · Coverage: Happy path / Filter
- Ref: `/Admin/DongBo/NoiDung`
- Data: Bộ lọc trên `/Admin/DongBo/NoiDung`
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Đồng bộ nội dung** (`/Admin/DongBo/NoiDung`)
  2. Kiểm tra danh sách nguồn/bài đồng bộ và thử các bộ lọc hiển thị
- Expected: Trang mở HTTP 200, hiển thị danh sách hoặc trạng thái đồng bộ rõ ràng, không lỗi 500

### CTT_20 — [ĐỒNG BỘ · Đồng bộ nội dung] Kiểm tra thao tác đồng bộ / xem chi tiết bản ghi đồng bộ
- Priority: P1 · Tech: EP · Coverage: Functional
- Ref: `/Admin/DongBo/NoiDung`
- Data: Bản ghi/cấu hình đồng bộ hiện có trên UAT
- Steps:
  1. Quan sát trạng thái đồng bộ gần nhất và mở xem chi tiết 1 bản ghi (nếu có)
  2. Kiểm tra không phát sinh lỗi 500 hoặc nhân bản trùng lặp nội dung
- Expected: Xem chi tiết / thao tác hoạt động ổn định, không lỗi server

### CTT_21 — [ĐƠN VỊ · Nội dung đơn vị cấp dưới] Mở màn và lọc nội dung theo đơn vị / trạng thái / từ khóa
- Priority: P1 · Tech: EP · Coverage: Search / Filter
- Ref: `/Admin/DonVi/NoiDung`
- Data: Bộ lọc đơn vị cấp dưới, trạng thái, từ khóa
- Steps:
  1. Mở **CÔNG CỤ NỘI DUNG → Nội dung đơn vị cấp dưới** (`/Admin/DonVi/NoiDung`)
  2. Lọc theo đơn vị cấp dưới, trạng thái và từ khóa
- Expected: Trang mở HTTP 200, trả đúng danh sách nội dung (hoặc empty state rõ ràng nếu tenant con không có cấp dưới), không lỗi 500

### CTT_22 — [ĐƠN VỊ · Nội dung đơn vị cấp dưới] Xem chi tiết / thao tác duyệt hoặc lấy bài từ đơn vị cấp dưới (nếu có dữ liệu)
- Priority: P2 · Tech: EP · Coverage: Functional
- Ref: `/Admin/DonVi/NoiDung`
- Data: Bản ghi nội dung từ đơn vị cấp dưới (nếu có)
- Steps:
  1. Mở xem chi tiết 1 bài viết từ danh sách đơn vị cấp dưới
  2. Kiểm tra các nút thao tác (Xem / Duyệt / Sao chép…) hiển thị đúng quyền
- Expected: Mở xem chi tiết thành công, không lỗi 404/500

### CTT_23 — [Cổng thông tin · Responsive] Kiểm tra hiển thị 1366px và 1024px các màn Biên tập & Nhuận bút
- Priority: P2 · Tech: CL · Coverage: AUDIT-BU-PHU (`responsive-audit`)
- Ref: `BienTap/DanhSach`, `NhuanBut/BaiViet`, `NhuanBut/CongTacVien`, `Contents/ContentItems`
- Data: Viewport Desktop `1366×900` và iPad `1024×1366`
- Steps:
  1. Mở lần lượt các màn danh sách trên ở `1366×900` và `1024×1366`
  2. Kiểm tra tràn bảng ngang, cắt nút thao tác hoặc đè chữ
- Expected: Bảng và các nút thao tác hiển thị đầy đủ, bấm được, không vỡ bố cục

### CTT_24 — [Cổng thông tin · Phân quyền] Chưa đăng nhập truy cập trực tiếp các URL Biên tập / Nhuận bút / Đồng bộ bị chặn
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `/Admin/BienTap/DanhSach`, `/Admin/NhuanBut/BaiViet`, `/Admin/DongBo/NoiDung`, `/Admin/DonVi/NoiDung`
- Data: Trình duyệt ẩn danh (không cookie)
- Steps:
  1. Truy cập trực tiếp các URL trên khi chưa đăng nhập
- Expected: Chuyển hướng về `/Login` (302) hoặc trả 401/403, không lộ dữ liệu quản trị

---

## Sheet `CTT-HeThong-CaiDat` (22 TC: `HTCD_01` → `HTCD_22`)

### HTCD_01 — [THIẾT KẾ · Chủ đề] Mở `/Admin/Themes` hiển thị đúng chủ đề đang kích hoạt
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/Themes`
- Data: Tài khoản `host_admin` (chỉ xem, không đổi theme làm hỏng UI UAT)
- Steps:
  1. Trong tab **Cổng thông tin**, mở **THIẾT KẾ → Chủ đề** (`/Admin/Themes`)
  2. Kiểm tra danh sách chủ đề và trạng thái chủ đề đang dùng cho Public & Admin
- Expected: Trang mở HTTP 200, hiển thị rõ chủ đề hiện tại, không lỗi 500

### HTCD_02 — [THIẾT KẾ · Tiện ích] Mở `/Admin/Layers` hiển thị danh sách vùng (zones) và widget
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/Layers`
- Data: Màn `/Admin/Layers`
- Steps:
  1. Mở **THIẾT KẾ → Tiện ích** (`/Admin/Layers`)
  2. Kiểm tra danh sách lớp (layers) và các widget theo từng khu vực
- Expected: Trang mở HTTP 200, hiển thị đầy đủ các lớp và widget, không lỗi JS/500

### HTCD_03 — [THIẾT KẾ · Loại Nội dung & Phần Nội dung] Mở danh sách `ContentTypes` và `ListParts`
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/ContentTypes/List`, `/Admin/ContentTypes/ListParts`
- Data: Màn Loại Nội dung & Phần Nội dung (chỉ đọc, không xóa schema hệ thống)
- Steps:
  1. Mở **THIẾT KẾ → Loại Nội dung** → thử lọc/tìm kiếm theo tên loại (vd `NewsArticle`, `Menu`)
  2. Mở **THIẾT KẾ → Phần Nội dung** → thử tìm kiếm theo tên phần
- Expected: Cả 2 trang mở HTTP 200, tìm kiếm hoạt động đúng, không lỗi 500

### HTCD_04 — [MEDIA · Library] Mở Thư viện phương tiện, tạo thư mục, upload ảnh hợp lệ (`QA-AUTOTEST`) và xóa dọn
- Priority: P0 · Tech: EP · Coverage: CRUD (`R-38`)
- Ref: `/Admin/Media`
- Data: Thư mục `QA-AUTOTEST-Media`, ảnh `.png`/`.jpg` dung lượng nhỏ (xóa sạch sau test)
- Steps:
  1. Mở **MEDIA → Library** (`/Admin/Media`)
  2. Tạo thư mục `QA-AUTOTEST-Media`, tải lên 1 ảnh hợp lệ, tìm kiếm ảnh vừa tải
  3. Xóa ảnh và thư mục `QA-AUTOTEST-Media` để dọn dữ liệu
- Expected: Tạo thư mục, upload ảnh (xem được thumbnail), tìm kiếm và xóa sạch đều thành công

### HTCD_05 — [MEDIA · Profiles] Mở `/Admin/MediaProfiles` hiển thị cấu hình kích thước ảnh
- Priority: P2 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/MediaProfiles`
- Data: Màn `/Admin/MediaProfiles`
- Steps:
  1. Mở **MEDIA → Profiles** (`/Admin/MediaProfiles`)
- Expected: Trang mở HTTP 200, hiển thị danh sách Media Profiles, không lỗi 500

### HTCD_06 — [TÌM KIẾM · Indexes] Mở `/Admin/indexing` kiểm tra trạng thái chỉ mục tìm kiếm
- Priority: P0 · Tech: EP · Coverage: Diagnostic (`L-26`)
- Ref: `/Admin/indexing`
- Data: Chỉ mục tìm kiếm Lucene/Search trên `denkycung`
- Steps:
  1. Mở **TÌM KIẾM → Indexes** (`/Admin/indexing`)
  2. Kiểm tra danh sách chỉ mục tìm kiếm đang cấu hình và số lượng tài liệu đã lập chỉ mục (đối chiếu nguyên nhân `/tim-kiem` trống ở L-26)
- Expected: Trang mở HTTP 200, hiển thị rõ danh sách chỉ mục và thao tác quản trị (Rebuild/Reset chỉ mục)

### HTCD_07 — [TÌM KIẾM · All Queries] Mở `/Admin/Queries/Index` hiển thị danh sách truy vấn
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/Queries/Index`
- Data: Màn `/Admin/Queries/Index`
- Steps:
  1. Mở **TÌM KIẾM → All Queries** (`/Admin/Queries/Index`)
  2. Thử tìm kiếm theo tên truy vấn (nếu có)
- Expected: Trang mở HTTP 200, không lỗi 500/JS

### HTCD_08 — [TÌM KIẾM · Run Lucene Query] Chạy thử truy vấn Lucene hợp lệ và xử lý cú pháp sai
- Priority: P1 · Tech: EP / EG · Coverage: Functional / Negative
- Ref: `/Admin/Lucene/query`
- Data: Truy vấn hợp lệ `{"query":{"match_all":{}}}` và chuỗi JSON lỗi `{invalid`
- Steps:
  1. Mở **TÌM KIẾM → Run Lucene Query** (`/Admin/Lucene/query`)
  2. Chạy truy vấn `match_all` → kiểm tra kết quả trả về
  3. Nhập JSON sai cú pháp → bấm Chạy
- Expected: Truy vấn hợp lệ trả kết quả JSON rõ ràng; cú pháp sai báo lỗi thân thiện, không sập 500

### HTCD_09 — [TÌM KIẾM · Thực hiện truy vấn SQL] Chạy truy vấn `SELECT` chỉ đọc và kiểm tra chặn cú pháp lỗi
- Priority: P1 · Tech: EP / EG · Coverage: Functional / Security
- Ref: `/Admin/Queries/Sql/Query`
- Data: Truy vấn chỉ đọc `SELECT 1 AS TestVal` và cú pháp SQL sai `SELECT FROM` (tuyệt đối không chạy DELETE/UPDATE/DROP)
- Steps:
  1. Mở **TÌM KIẾM → Thực hiện truy vấn SQL** (`/Admin/Queries/Sql/Query`)
  2. Chạy `SELECT 1 AS TestVal` → kiểm tra kết quả
  3. Nhập `SELECT FROM` → bấm Chạy
- Expected: Câu `SELECT` chỉ đọc chạy thành công; cú pháp sai báo lỗi rõ ràng, không trả HTTP 500

### HTCD_10 — [ACCESS CONTROL · OpenId Applications & Scopes] Mở `/Admin/OpenId/Application` và `/Admin/OpenId/Scope`
- Priority: P1 · Tech: EP · Coverage: Smoke / Security
- Ref: `/Admin/OpenId/Application`, `/Admin/OpenId/Scope`
- Data: Danh sách OpenId Applications & Scopes (chỉ xem, không sửa cấu hình thật)
- Steps:
  1. Mở **ACCESS CONTROL → Applications** (`/Admin/OpenId/Application`)
  2. Mở **ACCESS CONTROL → Scopes** (`/Admin/OpenId/Scope`)
- Expected: Cả 2 trang mở HTTP 200, hiển thị đúng danh sách ứng dụng/scope OIDC, không lộ client secret dạng plain text trên danh sách

### HTCD_11 — [TOOLS · Lịch sử hoạt động] Mở `/Admin/AuditTrail`, lọc theo ngày/người dùng/sự kiện và kiểm tra ghi nhận thao tác
- Priority: P0 · Tech: EP · Coverage: Audit / Logging
- Ref: `/Admin/AuditTrail`
- Data: Bộ lọc thời gian, loại sự kiện, tên người dùng `admin`
- Steps:
  1. Mở **TOOLS → Lịch sử hoạt động** (`/Admin/AuditTrail`)
  2. Lọc theo người dùng và khoảng thời gian → bấm Lọc
  3. Mở xem chi tiết một dòng lịch sử hoạt động
- Expected: Trang mở HTTP 200, ghi nhận đầy đủ các thao tác quản trị (tạo/sửa/xóa/đăng nhập) với thời gian chính xác

### HTCD_12 — [TOOLS · Tác vụ Chạy nền] Mở `/Admin/BackgroundTasks` kiểm tra danh sách tác vụ nền
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/BackgroundTasks`
- Data: Màn `/Admin/BackgroundTasks` (chỉ xem, không tắt tác vụ hệ thống)
- Steps:
  1. Mở **TOOLS → Tác vụ Chạy nền** (`/Admin/BackgroundTasks`)
  2. Kiểm tra danh sách tác vụ, lịch chạy (cron) và trạng thái Bật/Tắt
- Expected: Trang mở HTTP 200, hiển thị rõ danh sách tác vụ nền, không lỗi 500

### HTCD_13 — [TOOLS · Tính năng & Công thức] Mở `/Admin/Features` và `/Admin/Recipes`
- Priority: P1 · Tech: EP · Coverage: Smoke / Display
- Ref: `/Admin/Features`, `/Admin/Recipes`
- Data: Tìm kiếm tính năng `Merit` / `Payment` trên `/Admin/Features` (tuyệt đối không bấm Tắt/Chạy công thức)
- Steps:
  1. Mở **TOOLS → Tính năng** (`/Admin/Features`) → nhập `Merit` vào ô tìm kiếm
  2. Mở **TOOLS → Công thức** (`/Admin/Recipes`)
- Expected: Cả 2 trang mở HTTP 200; tìm kiếm tính năng lọc đúng các module `Merit.*`, `Portal.Payment` đang bật

### HTCD_14 — [CÀI ĐẶT · Tổng quát] Mở `/Admin/Settings/general` kiểm tra tên trang, múi giờ (UTC+7) và lưu cấu hình
- Priority: P0 · Tech: EP · Coverage: Configuration (`L-49`, `L-53`)
- Ref: `/Admin/Settings/general`
- Data: Cấu hình chung của tenant `denkycung` (kiểm tra múi giờ `Asia/Ho_Chi_Minh` / UTC+7)
- Steps:
  1. Mở **CÀI ĐẶT → Tổng quát** (`/Admin/Settings/general`)
  2. Kiểm tra Tên trang, Múi giờ mặc định, kích thước trang mặc định
  3. Bấm Lưu (giữ nguyên giá trị hiện tại) kiểm tra không lỗi 500
- Expected: Trang mở HTTP 200, múi giờ đúng Việt Nam (UTC+7), lưu cấu hình thành công

### HTCD_15 — [CÀI ĐẶT · Ngôn ngữ] Mở `/Admin/Settings/localization` kiểm tra ngôn ngữ mặc định Tiếng Việt (`vi-VN`)
- Priority: P1 · Tech: EP · Coverage: I18N
- Ref: `/Admin/Settings/localization`
- Data: Cấu hình ngôn ngữ tenant `denkycung`
- Steps:
  1. Mở **CÀI ĐẶT → Ngôn ngữ** (`/Admin/Settings/localization`)
  2. Kiểm tra ngôn ngữ mặc định và danh sách ngôn ngữ được hỗ trợ
- Expected: Trang mở HTTP 200, ngôn ngữ mặc định là Tiếng Việt (`vi` / `vi-VN`)

### HTCD_16 — [CÀI ĐẶT · Người dùng đăng nhập] Mở `/Admin/Settings/userLogin` kiểm tra cấu hình đăng nhập & khóa tài khoản
- Priority: P1 · Tech: EP · Coverage: Security / Config
- Ref: `/Admin/Settings/userLogin`
- Data: Màn `/Admin/Settings/userLogin`
- Steps:
  1. Mở **CÀI ĐẶT → Người dùng đăng nhập** (`/Admin/Settings/userLogin`)
  2. Kiểm tra các tùy chọn bảo mật đăng nhập (cho phép đổi mật khẩu, khóa khi sai nhiều lần…)
- Expected: Trang mở HTTP 200, hiển thị đầy đủ cấu hình đăng nhập, không lỗi 500

### HTCD_17 — [CÀI ĐẶT · reCaptcha] Mở `/Admin/Settings/recaptcha` kiểm tra cấu hình chống spam
- Priority: P1 · Tech: EP · Coverage: Security (`L-30`)
- Ref: `/Admin/Settings/recaptcha`
- Data: Màn `/Admin/Settings/recaptcha`
- Steps:
  1. Mở **CÀI ĐẶT → reCaptcha** (`/Admin/Settings/recaptcha`)
  2. Kiểm tra trạng thái cấu hình Site Key / Secret Key (đối chiếu với form `/cong-duc` ở L-30)
- Expected: Trang mở HTTP 200, Secret Key được ẩn/mask an toàn, không lỗi 500

### HTCD_18 — [CÀI ĐẶT · Nội dung trang chủ] Mở `/Admin/Settings/HomepageContent` và kiểm tra đồng bộ ra Public
- Priority: P1 · Tech: EP · Coverage: Cross-module (`L-35`)
- Ref: `/Admin/Settings/HomepageContent`
- Data: Cấu hình nội dung trang chủ trên `denkycung`
- Steps:
  1. Mở **CÀI ĐẶT → Nội dung trang chủ** (`/Admin/Settings/HomepageContent`)
  2. Kiểm tra các trường nội dung/ảnh hero và đối chiếu với trang chủ `/`
- Expected: Trang mở HTTP 200, nội dung cấu hình khớp với hiển thị trên trang chủ `/`

### HTCD_19 — [CÀI ĐẶT · Site Search] Mở `/Admin/Settings/search` kiểm tra cấu hình tìm kiếm toàn trang
- Priority: P1 · Tech: EP · Coverage: Diagnostic (`L-26`)
- Ref: `/Admin/Settings/search`
- Data: Cấu hình chỉ mục tìm kiếm mặc định
- Steps:
  1. Mở **CÀI ĐẶT → Site Search** (`/Admin/Settings/search`)
  2. Kiểm tra chỉ mục tìm kiếm mặc định đang chọn và các trường tìm kiếm
- Expected: Trang mở HTTP 200, cấu hình chỉ mục tìm kiếm hợp lệ (đối chiếu L-26 `/tim-kiem`)

### HTCD_20 — [CÀI ĐẶT · Quản trị & Khu vực & Media Options] Smoke mở các màn cài đặt giao diện & lưu trữ
- Priority: P2 · Tech: EP · Coverage: Smoke
- Ref: `/Admin/Settings/admin`, `/Admin/Settings/zones`, `/Admin/Media/Options`, `/Admin/Settings/AuditTrail`
- Data: 4 màn cài đặt trong nhóm CÀI ĐẶT
- Steps:
  1. Lần lượt mở `Quản trị`, `Khu vực`, `Options` (Media), `Lịch sử hoạt động` (Settings)
- Expected: Tất cả 4 trang mở HTTP 200, không lỗi console/500

### HTCD_21 — [CÀI ĐẶT · Debugging & OpenId Server/Token] Kiểm tra cấu hình bảo mật nâng cao (chỉ đọc)
- Priority: P1 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit`, `L-47`)
- Ref: `/Admin/Settings/debugging`, `/Admin/OpenId/ServerConfiguration`, `/Admin/OpenId/ValidationConfiguration`
- Data: 3 màn cấu hình nâng cao (chỉ kiểm tra, không thay đổi)
- Steps:
  1. Mở `Debugging`, `Authorization Server`, `Token Validation`
  2. Kiểm tra không bật chế độ lộ stack trace lỗi trên môi trường công khai và kiểm tra cấu hình PKCE/OIDC
- Expected: Cả 3 trang mở HTTP 200; cấu hình an toàn theo khuyến nghị bảo mật (đối chiếu L-47)

### HTCD_22 — [Cổng thông tin · Phân quyền hệ thống] Chưa đăng nhập truy cập trực tiếp các màn Thiết kế / Tools / Cài đặt bị chặn
- Priority: P0 · Tech: EG · Coverage: AUDIT-BU-PHU (`security-audit` Phần 3)
- Ref: `/Admin/Themes`, `/Admin/AuditTrail`, `/Admin/Features`, `/Admin/Settings/general`, `/Admin/Queries/Sql/Query`
- Data: Trình duyệt ẩn danh (không cookie)
- Steps:
  1. Truy cập trực tiếp 5 URL trên khi chưa đăng nhập
- Expected: Tất cả đều chuyển hướng về `/Login` (302) hoặc trả 401/403, tuyệt đối không trả HTTP 200
