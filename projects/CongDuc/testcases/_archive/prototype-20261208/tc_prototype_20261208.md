# Test cases — Prototype CongDuc 2026-12-08


## Sheet `Cong-thong-tin` (16 TC)


### UC-01 Cổng thông tin › [EP] Shell / nav / hero

### CT_01 — Mở trang chủ — brand, nav, CTA Công đức ngay
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-01
- Data: URL tenant denkycung/
- Steps:
  1. Mở trang chủ tenant
  2. Quan sát header/nav/hero
- Expected: Thấy logo/tên Đền Kỳ Cùng; nav đủ mục prototype; có CTA «Công đức ngay»

### CT_02 — Hero ảnh / slider toàn cảnh hiện
- Priority: P1 · Tech: EP · Coverage: UI display
- Ref: UC-01
- Data: Desktop
- Steps:
  1. Ở trang chủ
  2. Quan sát vùng hero
- Expected: Có ảnh/slider toàn cảnh; không vỡ layout

### CT_03 — Thông tin giờ mở cửa / vé / lễ hội
- Priority: P1 · Tech: EP · Coverage: UI display
- Ref: UC-01
- Data: Giờ 6:00–18:00; vé Miễn phí; lễ hội Rằm tháng Giêng
- Steps:
  1. Đọc khối thông tin nhanh trên trang chủ
- Expected: Hiển thị đúng các nhãn theo prototype (giờ, vé miễn phí, lễ hội)

### CT_04 — Lối tắt 5 chức năng
- Priority: P0 · Tech: EP · Coverage: Navigation
- Ref: UC-01
- Data: Công đức / Bảng vàng / Tra cứu / Thu chi / Bản đồ
- Steps:
  1. Click lần lượt từng lối tắt
- Expected: Mỗi lối tắt dẫn đúng khu vực/trang tương ứng; không 404

### CT_05 — Mobile — lối tắt + khám phá
- Priority: P1 · Tech: EP · Coverage: Responsive
- Ref: UC-01
- Data: Viewport mobile
- Steps:
  1. Mở trang chủ mobile
  2. Vuốt/accordion khám phá
- Expected: Lối tắt và khối khám phá dùng được; không che CTA chính


### UC-01 Cổng thông tin › [EP] Khám phá di tích

### CT_06 — Chọn điểm nổi bật 01–04 đổi nội dung
- Priority: P1 · Tech: EP · Coverage: Interaction
- Ref: UC-01
- Data: 4 điểm theo prototype
- Steps:
  1. Chọn lần lượt điểm 01→04
- Expected: Nội dung/tiêu đề đổi theo điểm; có điều hướng ← → nếu desktop

### CT_07 — Đọc bài chi tiết từ điểm nổi bật
- Priority: P2 · Tech: EP · Coverage: Navigation
- Ref: UC-01
- Data: Điểm đang chọn
- Steps:
  1. Bấm «Đọc bài chi tiết»
- Expected: Mở bài/chi tiết liên quan hoặc thông báo rõ nếu chưa gắn

### CT_08 — Xem ảnh liên quan điểm nổi bật
- Priority: P2 · Tech: EP · Coverage: UI display
- Ref: UC-01
- Data: Điểm 01
- Steps:
  1. Bấm xem ảnh liên quan (nếu có)
- Expected: Ảnh mở/xem được; không lỗi JS


### UC-01 Cổng thông tin › [EP][CL] Form Phát tâm công đức

### CT_09 — Happy — Cá nhân + preset 500.000 + tạo QR
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-01
- Data: Tạo mới QA-AUTOTEST; danh nghĩa Cá nhân; tên QA-AUTOTEST Nguyen Van A; amount 500000; lời nguyện tùy chọn
- Steps:
  1. Mở form Phát tâm công đức
  2. Chọn Cá nhân/Gia đình
  3. Nhập họ tên
  4. Chọn preset 500.000
  5. Bấm Tạo mã QR công đức
- Expected: Hiện QR/VietQR; khối NH·STK·chủ TK·nội dung CD [mã] [tên]; không lỗi

### CT_10 — Tổ chức / Doanh nghiệp — tên tổ chức
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-01
- Data: Danh nghĩa Tổ chức; tên QA-AUTOTEST Cong ty XYZ; amount 100000
- Steps:
  1. Chọn Tổ chức/Doanh nghiệp
  2. Nhập tên tổ chức
  3. Chọn 100.000
  4. Tạo mã QR
- Expected: Field đúng ngữ tổ chức; tạo QR thành công

### CT_11 — Ẩn danh — tạo QR (PENDING bắt buộc tên)
- Priority: P0 · Tech: EP · Coverage: Business rule
- Ref: UC-01
- Data: Danh nghĩa Ẩn danh; amount 200000; [PENDING Q-P06]
- Steps:
  1. Chọn Ẩn danh
  2. Quan sát field tên
  3. Nhập đủ tiền
  4. Tạo QR
- Expected: Theo UI: cho phép tạo hoặc báo đúng field bắt buộc — ghi nhận hành vi; không bịa expected ẩn field

### CT_12 — Preset 100k / 1tr / 2tr chọn được
- Priority: P1 · Tech: EP · Coverage: Input validation
- Ref: UC-01
- Data: Lần lượt 100000, 1000000, 2000000
- Steps:
  1. Click từng preset
  2. Quan sát ô số tiền
- Expected: Ô số tiền nhận đúng giá trị preset

### CT_13 — Số tiền trống — không tạo QR
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: UC-01
- Data: Tên hợp lệ; để trống/xóa amount
- Steps:
  1. Điền tên
  2. Để trống số tiền
  3. Bấm Tạo mã QR
- Expected: Không tạo QR; có thông báo lỗi tiếng Việt

### CT_14 — Họ tên trống (không ẩn danh) — lỗi
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: UC-01
- Data: Cá nhân; tên trống; amount 100000
- Steps:
  1. Để trống họ tên
  2. Chọn tiền
  3. Tạo QR
- Expected: Không tạo QR; báo bắt buộc họ tên

### CT_15 — Checkbox hiển thị Bảng vàng on/off
- Priority: P1 · Tech: EP · Coverage: Business rule
- Ref: UC-01
- Data: Hai lần tạo: bật / tắt bảng vàng
- Steps:
  1. Bật bảng vàng + tạo QR (ghi nhận)
  2. Tắt + tạo QR khác
- Expected: Cả hai luồng tạo được; trạng thái checkbox phản ánh đúng lựa chọn lúc submit

### CT_16 — XSS name/note không thực thi
- Priority: P1 · Tech: EG · Coverage: Security
- Ref: UC-01
- Data: name=`<script>alert(1)</script>`; note tương tự; amount 100000
- Steps:
  1. Nhập payload
  2. Tạo QR / xem lại
- Expected: Không chạy script; dữ liệu được escape/hiển thị an toàn


## Sheet `Tra-cuu-CD` (7 TC)


### UC-02 Tra cứu công đức › [EP] Có kết quả

### TCU_01 — Tra theo tên — có kết quả + mã CD + SĐT mask
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-02
- Data: Từ khóa mẫu theo UI: Hoàng Văn Bình (hoặc fixture QA sau khi có dữ liệu)
- Steps:
  1. Mở Tra cứu công đức
  2. Nhập tên
  3. Tra cứu
- Expected: Thấy danh sách khoản; có mã CD-…; SĐT (nếu có) được mask

### TCU_02 — Đóng kết quả tra cứu
- Priority: P2 · Tech: EP · Coverage: UI display
- Ref: UC-02
- Data: Đang mở overlay kết quả
- Steps:
  1. Bấm Đóng
- Expected: Đóng lớp kết quả; về trạng thái trước đó


### UC-02 Tra cứu công đức › [EP] Không kết quả

### TCU_03 — Mã không tồn tại — empty state
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: UC-02
- Data: CD-261201-0099 (không có)
- Steps:
  1. Tra cứu bằng mã
  2. Xem kết quả
- Expected: Thấy empty state «Chưa tìm thấy…» + gợi ý kiểm tra lại

### TCU_04 — Empty state — không assert số ngày bịa
- Priority: P1 · Tech: EP · Coverage: Business rule
- Ref: UC-02
- Data: Mã không có; [PENDING Q-P07]
- Steps:
  1. Quan sát câu đối soát trong empty state
- Expected: Có message hướng dẫn; không FAIL vì số ngày placeholder chưa chốt


### UC-02 Tra cứu công đức › [EP] Theo SĐT / mã

### TCU_05 — Tra theo SĐT (nếu UI hỗ trợ)
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: UC-02
- Data: SĐT đã dùng khi công đức (mask/fixture)
- Steps:
  1. Nhập SĐT
  2. Tra cứu
- Expected: Trả kết quả khớp hoặc empty hợp lệ; không lỗi server

### TCU_06 — Tra theo mã CD đầy đủ
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-02
- Data: Mã CD từ phiếu đã tạo trong case khác cùng RUN
- Steps:
  1. Nhập đúng mã
  2. Tra cứu
- Expected: Tìm thấy đúng khoản tương ứng mã


### UC-02 Tra cứu công đức › [EG] Thăm dò

### TCU_07 — Ô tra cứu XSS / chuỗi dài
- Priority: P1 · Tech: EG · Coverage: Security
- Ref: UC-02
- Data: `<script>alert(1)</script>`; chuỗi 65 ký tự
- Steps:
  1. Nhập từng payload
  2. Tra cứu
- Expected: Không thực thi JS; hệ thống không treo; thông báo/empty hợp lệ


## Sheet `Tin-tuc` (11 TC)


### UC-03 Tin tức › [EP] Danh sách

### TN_01 — Mở Tin tức — list + category + sắp xếp
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-03
- Data: Nav Tin tức
- Steps:
  1. Vào Tin tức
- Expected: Thấy danh sách bài; chip category; control sắp xếp

### TN_02 — Lọc category đại diện
- Priority: P1 · Tech: EP · Coverage: Filtering
- Ref: UC-03
- Data: Lễ hội; Bảo tồn
- Steps:
  1. Chọn Lễ hội
  2. Chọn Bảo tồn
- Expected: List đổi theo category; số đếm (nếu có) nhất quán UI

### TN_03 — Sắp xếp Mới nhất / Xem nhiều / Cũ nhất
- Priority: P1 · Tech: EP · Coverage: Sorting
- Ref: UC-03
- Data: Cùng category Tất cả
- Steps:
  1. Đổi lần lượt 3 kiểu sắp xếp
- Expected: Thứ tự bài thay đổi tương ứng lựa chọn

### TN_04 — Phân trang danh sách
- Priority: P2 · Tech: EP · Coverage: Pagination
- Ref: UC-03
- Data: List > 1 trang
- Steps:
  1. Chuyển trang / xem thêm
- Expected: Tải đúng trang; không trùng lỗi; meta «Hiển thị…» đúng hướng


### UC-03 Tin tức › [ST] Chi tiết

### TN_05 — Mở bài lễ hội — meta + chương trình
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-03
- Data: Bài «Khai mạc Lễ hội…» hoặc tương đương
- Steps:
  1. Mở chi tiết bài lễ hội
- Expected: Thấy tiêu đề, meta đăng, sapo; khối chương trình nếu là lễ hội

### TN_06 — Sao chép liên kết
- Priority: P2 · Tech: EP · Coverage: Interaction
- Ref: UC-03
- Data: Chi tiết bài
- Steps:
  1. Bấm Sao chép liên kết
  2. Dán clipboard
- Expected: Clipboard chứa URL bài; có phản hồi UI nếu có

### TN_07 — Bài trước / Bài sau
- Priority: P2 · Tech: EP · Coverage: Navigation
- Ref: UC-03
- Data: Chi tiết giữa chuỗi
- Steps:
  1. Bấm Bài trước
  2. Bấm Bài sau
- Expected: Điều hướng đúng bài kề; không 404

### TN_08 — Mobile — đọc chi tiết
- Priority: P1 · Tech: EP · Coverage: Responsive
- Ref: UC-03
- Data: Viewport mobile
- Steps:
  1. Mở chi tiết trên mobile
- Expected: Nội dung đọc được; không tràn ngang nghiêm trọng


### UC-03 Tin tức › [CL] Bình luận

### TN_09 — Gửi bình luận đủ field bắt buộc
- Priority: P1 · Tech: CL · Coverage: Happy path
- Ref: UC-03
- Data: Nội dung QA-AUTOTEST comment; email test@example.com; captcha đúng UI
- Steps:
  1. Điền đủ *
  2. Gửi bình luận
- Expected: Gửi thành công hoặc vào trạng thái chờ duyệt theo UI; không lỗi JS

### TN_10 — Thiếu field bắt buộc — lỗi
- Priority: P1 · Tech: CL · Coverage: Negative
- Ref: UC-03
- Data: Để trống Nội dung hoặc Email hoặc captcha
- Steps:
  1. Submit thiếu từng field
- Expected: Không gửi; báo lỗi field còn thiếu

### TN_11 — Email sai format — lỗi
- Priority: P2 · Tech: CL · Coverage: Input validation
- Ref: UC-03
- Data: Email=abc@@
- Steps:
  1. Nhập email sai
  2. Gửi
- Expected: Báo email không hợp lệ


## Sheet `Tiep-nhan-CTV` (27 TC)


### UC-04 Tiếp nhận CTV › [EP] Chọn điểm

### TN_CTV_01 — Mở màn chọn điểm — filter + card
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-04
- Data: Role CTV; entry tiếp nhận Q-P05
- Steps:
  1. Mở Tiếp nhận công đức
- Expected: Thấy filter (Tất cả/Đang trực/…); danh sách card điểm

### TN_CTV_02 — Filter Đang có người trực
- Priority: P1 · Tech: EP · Coverage: Filtering
- Ref: UC-04
- Data: Có ≥1 điểm đang trực
- Steps:
  1. Chọn filter Đang có người trực
- Expected: Chỉ còn điểm đúng trạng thái (theo đếm UI)

### TN_CTV_03 — Chọn Chính điện — Bắt đầu tiếp nhận
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-04
- Data: Điểm Chính điện
- Steps:
  1. Chọn card Chính điện
  2. Xác nhận ĐIỂM ĐÃ CHỌN
  3. Bắt đầu tiếp nhận
- Expected: Vào form tạo phiếu; header hiện điểm + Đổi

### TN_CTV_04 — Đổi điểm sau khi vào form
- Priority: P1 · Tech: EP · Coverage: Interaction
- Ref: UC-04
- Data: Đang ở form; điểm Chính điện
- Steps:
  1. Bấm Đổi
  2. Chọn điểm khác khả dụng
  3. Quay lại form
- Expected: Điểm trên header đổi đúng

### TN_CTV_05 — Điểm Tạm đóng — PENDING hành vi
- Priority: P1 · Tech: EP · Coverage: Business rule
- Ref: UC-04
- Data: Điểm Tạm đóng; [PENDING Q-P03]
- Steps:
  1. Thử chọn / Bắt đầu trên điểm tạm đóng
- Expected: Ghi nhận: chặn hoặc cho phép theo UI; không bịa expected


### UC-04 Tiếp nhận CTV › [EP][DT] Người × hình thức

### TN_CTV_06 — Cá nhân + Tiền mặt + tiền khách/trả lại
- Priority: P0 · Tech: DT · Coverage: Happy path
- Ref: UC-04
- Data: Tạo mới QA-AUTOTEST; amount 200000; khách đưa 500000
- Steps:
  1. Cá nhân
  2. Tiền mặt
  3. Preset/nhập 200000
  4. Nhập tiền khách đưa 500000
  5. Xem tiền trả lại
  6. Tạo phiếu & in
- Expected: Tiền trả lại = 300000; tạo phiếu thành công

### TN_CTV_07 — Cá nhân + Chuyển khoản — CTA mã QR
- Priority: P0 · Tech: DT · Coverage: Happy path
- Ref: UC-04
- Data: amount 500000; tên QA-AUTOTEST
- Steps:
  1. Chọn CK
  2. Nhập tiền
  3. Tạo phiếu & mã QR
- Expected: CTV vào trạng thái chờ; màn khách hiện QR (UC-05)

### TN_CTV_08 — Tổ chức + Tiền mặt
- Priority: P0 · Tech: DT · Coverage: Happy path
- Ref: UC-04
- Data: Tên tổ chức QA-AUTOTEST Org; amount 100000
- Steps:
  1. Tổ chức
  2. Tiền mặt
  3. Tạo phiếu
- Expected: Field tên tổ chức; phiếu tạo thành công

### TN_CTV_09 — Ẩn danh + Chuyển khoản
- Priority: P0 · Tech: DT · Coverage: Business rule
- Ref: UC-04
- Data: Ẩn danh; amount 100000
- Steps:
  1. Ẩn danh
  2. CK
  3. Tạo mã QR
- Expected: Cho phép tạo theo UI; không lộ tên trên màn khách nếu ẩn danh

### TN_CTV_10 — Hiện vật — phân loại chuẩn 1 dòng
- Priority: P0 · Tech: DT · Coverage: Happy path
- Ref: UC-04
- Data: Phân loại Gạo tẻ·kg; SL=10; giá trị 500000; tình trạng Mới; [Q-P08 lệch D-08]
- Steps:
  1. Hiện vật
  2. Điền 1 dòng chuẩn
  3. Tạo phiếu
- Expected: Tạo phiếu OK; tổng giá trị phản ánh dòng

### TN_CTV_11 — Hiện vật — Khác + tên + đơn vị
- Priority: P1 · Tech: DT · Coverage: Happy path
- Ref: UC-04
- Data: Phân loại Khác; tên hiện vật QA-AUTOTEST; đơn vị chiếc; SL=1; GT 1000000
- Steps:
  1. Chọn Khác
  2. Điền tên/đơn vị/SL/GT
  3. Tạo
- Expected: Lưu đúng tên hiện vật Khác

### TN_CTV_12 — Hiện vật — thêm ≥2 dòng + tổng
- Priority: P1 · Tech: DT · Coverage: Calculation
- Ref: UC-04
- Data: 2 hiện vật; tổng UI mẫu 6.000.000
- Steps:
  1. Thêm hiện vật thứ 2
  2. Điền đủ
  3. Xem tổng giá trị ước tính
- Expected: Tổng = tổng các dòng; tạo phiếu được

### TN_CTV_13 — Thiếu họ tên (không ẩn danh) — lỗi
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: UC-04
- Data: Cá nhân; tên trống; tiền mặt 100000
- Steps:
  1. Để trống họ tên
  2. Tạo phiếu
- Expected: Không tạo; báo bắt buộc họ tên

### TN_CTV_14 — Thiếu số tiền mặt/CK — lỗi
- Priority: P0 · Tech: EP · Coverage: Negative
- Ref: UC-04
- Data: Có tên; để trống số tiền
- Steps:
  1. Chọn mặt hoặc CK
  2. Không nhập tiền
  3. Tạo
- Expected: Không tạo; báo lỗi số tiền


### UC-04 Tiếp nhận CTV › [ST] Voice tự điền

### TN_CTV_15 — Nói câu mẫu — tự điền N thông tin
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-04
- Data: Mic OK; câu mẫu prototype về Nguyễn Văn An / 500k / CK / tu bổ
- Steps:
  1. Bấm Nói để tự điền
  2. Nói câu mẫu
  3. Kiểm tra field
- Expected: Banner «Đã tự điền N thông tin»; field khớp nội dung nói (cho phép sửa tay)

### TN_CTV_16 — Nói lại — ghi đè field
- Priority: P1 · Tech: ST · Coverage: State transition
- Ref: UC-04
- Data: Đã tự điền lần 1; nói nội dung khác
- Steps:
  1. Bấm Nói lại
  2. Nói nội dung mới
- Expected: Field cập nhật theo lần nói mới

### TN_CTV_17 — Lỗi mic/STT — vẫn nhập tay được
- Priority: P1 · Tech: EG · Coverage: Error handling
- Ref: UC-04
- Data: Chặn mic hoặc giả lập lỗi
- Steps:
  1. Thử voice khi không có mic
  2. Nhập tay form
- Expected: Có báo lỗi rõ; form thủ công vẫn tạo phiếu được


### UC-04 Tiếp nhận CTV › [CL] Control form

### TN_CTV_18 — Preset tiền 100k…2tr trên form CTV
- Priority: P1 · Tech: CL · Coverage: Input validation
- Ref: UC-04
- Data: Các preset prototype
- Steps:
  1. Click lần lượt preset
- Expected: Ô số tiền nhận đúng giá trị

### TN_CTV_19 — Tiền trả lại = khách đưa − số tiền
- Priority: P0 · Tech: CL · Coverage: Calculation
- Ref: UC-04
- Data: Số tiền 200000; khách đưa 500000
- Steps:
  1. Nhập hai giá trị
  2. Đọc Tiền trả lại
- Expected: Hiển thị 300.000 VND

### TN_CTV_20 — Hủy — không tạo phiếu
- Priority: P1 · Tech: EP · Coverage: Negative
- Ref: UC-04
- Data: Form đã nhập dở
- Steps:
  1. Bấm Hủy
- Expected: Không phát sinh phiếu mới; thoát/reset theo UI

### TN_CTV_21 — Xem trước phiếu
- Priority: P2 · Tech: EP · Coverage: UI display
- Ref: UC-04
- Data: Form hợp lệ
- Steps:
  1. Bấm Xem trước
- Expected: Hiện preview đúng dữ liệu đã nhập


### UC-04 Tiếp nhận CTV › [EG] Double-submit

### TN_CTV_22 — Double-submit Tạo phiếu — một mã
- Priority: P1 · Tech: EG · Coverage: Concurrency
- Ref: UC-04
- Data: Form hợp lệ tiền mặt
- Steps:
  1. Double-click nhanh Tạo phiếu
- Expected: Chỉ một mã phiếu được tạo


### UC-04 Tiếp nhận CTV › [ST] Sau tạo

### TN_CTV_23 — Tiền mặt/Hiện vật — màn thành công + In/Xem/Mới
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-04
- Data: Sau tạo tiền mặt; [In: Q-P10/D-09]
- Steps:
  1. Hoàn tất tạo tiền mặt
  2. Thử Xem phiếu / In / Tạo mới
- Expected: Màn thành công hiện mã phiếu; Xem/Mới chạy; In: OK hoặc BLOCKED thiếu phôi

### TN_CTV_24 — CK — chờ thanh toán + QR khách
- Priority: P0 · Tech: ST · Coverage: State transition
- Ref: UC-04
- Data: Phiếu CK 500000
- Steps:
  1. Tạo CK
  2. Quan sát CTV chờ + màn khách
- Expected: CTV: đang chờ; khách: QR + số tiền; countdown hiện (ngưỡng Q-P09)

### TN_CTV_25 — Xác nhận đã nhận tiền thủ công
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-04
- Data: Đang chờ CK
- Steps:
  1. Bấm Xác nhận đã nhận tiền
- Expected: Chuyển thành công trên CTV + khách

### TN_CTV_26 — Hủy phiếu khi đang chờ CK
- Priority: P0 · Tech: ST · Coverage: Negative
- Ref: UC-04
- Data: Tạo mới QA-AUTOTEST; phiếu CK đang chờ; màn khách đang hiện QR
- Steps:
  1. Trên CTV màn chờ: bấm Hủy phiếu
  2. Xác nhận nếu có dialog
  3. Quan sát CTV + màn khách
- Expected: Phiếu bị hủy/không còn chờ thanh toán; màn khách về chờ (không còn QR cũ); không ghi nhận công đức thành công

### TN_CTV_27 — Tạo lại mã QR khi đang chờ CK
- Priority: P0 · Tech: ST · Coverage: State transition
- Ref: UC-04
- Data: Tạo mới QA-AUTOTEST; phiếu CK đang chờ; ghi nhận mã/QR cũ (ảnh hoặc nội dung CK)
- Steps:
  1. Trên CTV màn chờ: bấm Tạo lại mã QR
  2. So QR/nội dung/countdown mới với bản cũ
  3. Quan sát màn khách
- Expected: Sinh mã QR mới (khác bản cũ hoặc refresh countdown); màn khách cập nhật QR mới; phiếu vẫn ở trạng thái chờ; thanh toán theo QR mới vẫn khớp được


## Sheet `Man-hinh-khach` (6 TC)


### UC-05 Màn khách › [ST] Chờ → QR → Thành công

### KH_01 — Chờ khi chưa có phiếu CK
- Priority: P0 · Tech: ST · Coverage: UI display
- Ref: UC-05
- Data: CTV chưa tạo CK
- Steps:
  1. Quan sát màn khách
- Expected: Màn chờ: mời phát tâm; «Đang chờ phiếu công đức»

### KH_02 — Có phiếu CK — QR + countdown
- Priority: P0 · Tech: ST · Coverage: State transition
- Ref: UC-05
- Data: CTV vừa tạo CK
- Steps:
  1. Xem màn khách
- Expected: Hiện PHIẾU + mã; QR; số tiền; countdown hiệu lực

### KH_03 — Sau thanh toán — CÔNG ĐỨC THÀNH CÔNG
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-05
- Data: Thanh toán qua mock auto-pay hoặc xác nhận tay
- Steps:
  1. Hoàn tất tiền
  2. Xem màn khách
- Expected: Màn thành công: cảm ơn, số phiếu, số tiền, thông tin người

### KH_04 — Auto về chờ sau 15 giây
- Priority: P1 · Tech: ST · Coverage: State transition
- Ref: UC-05
- Data: Đang màn thành công
- Steps:
  1. Đợi countdown 15s
- Expected: Tự về trang chờ


### UC-05 Màn khách › [EP] Nội dung QR

### KH_05 — Nội dung CK có mã phiếu + tên
- Priority: P0 · Tech: EP · Coverage: Output conformance
- Ref: UC-05
- Data: Phiếu CK có tên
- Steps:
  1. Đọc nội dung chuyển khoản trên màn
- Expected: Có mã phiếu/dạng CD… và tên người (trừ ẩn danh)

### KH_06 — Cảnh báo không sửa số tiền
- Priority: P1 · Tech: EP · Coverage: UI display
- Ref: UC-05
- Data: Màn QR
- Steps:
  1. Đọc hướng dẫn
- Expected: Có nhắc số tiền/nội dung đã điền sẵn — không chỉnh sửa


## Sheet `Mock-VTB` (10 TC)


### UC-06 Mock VietinBank › [EP] Login / Client

### MK_01 — Login vtb_sim_admin thành công
- Priority: P0 · Tech: EP · Coverage: Happy path
- Ref: UC-06
- Data: alias vtb_sim_admin
- Steps:
  1. Mở mock
  2. Đăng nhập đúng
- Expected: Vào Home mock

### MK_02 — Sai mật khẩu — không vào
- Priority: P1 · Tech: EP · Coverage: Negative
- Ref: UC-06
- Data: Password sai
- Steps:
  1. Login sai
- Expected: Không vào được; có báo lỗi

### MK_03 — Chọn đúng client môi trường UAT (nếu đa client)
- Priority: P0 · Tech: EP · Coverage: Configuration
- Ref: UC-06
- Data: Sandbox đa client
- Steps:
  1. Chọn client tương ứng UAT/tenant
  2. Thao tác Pay/Balance
- Expected: Giao dịch gắn đúng client; không nhầm Công Đức QC khi đang UAT


### UC-06 Mock VietinBank › [ST] Auto-pay / Pay / Balance

### MK_04 — Auto-pay ~3s sau QR công đức
- Priority: P0 · Tech: ST · Coverage: Happy path
- Ref: UC-06
- Data: Auto-pay bật (D-05); vừa tạo QR
- Steps:
  1. Tạo QR trên app
  2. Chờ ≥3s + buffer
  3. Xem mock + app
- Expected: Mock gửi thanh toán; app/CTV/khách cập nhật thành công

### MK_05 — Tắt auto-pay + Pay tay
- Priority: P1 · Tech: ST · Coverage: Alternate path
- Ref: UC-06
- Data: Tắt auto-pay trên Settings
- Steps:
  1. Tạo QR
  2. Pay thủ công trên mock
  3. Bật lại auto-pay sau case
- Expected: Chỉ thanh toán khi Pay tay; app cập nhật

### MK_06 — Balance CK khớp hóa đơn
- Priority: P1 · Tech: ST · Coverage: Happy path
- Ref: UC-06
- Data: STK nhận đúng; số tiền đúng; [Q-CONGDUC-14]
- Steps:
  1. Gửi biến động Balance khớp
- Expected: Khớp DirectTransfer; app ghi nhận

### MK_07 — Balance unmatched
- Priority: P1 · Tech: ST · Coverage: Negative
- Ref: UC-06
- Data: Sai STK hoặc sai nội dung
- Steps:
  1. Gửi Balance không khớp
- Expected: Vào Unmatched; không ghi nhận sai phiếu

### MK_08 — Trả Settings mock về mặc định
- Priority: P0 · Tech: EP · Coverage: Configuration
- Ref: UC-06
- Data: Sau case đổi Settings
- Steps:
  1. Bật lại auto-pay ~3s
  2. Xóa kịch bản lỗi
- Expected: Mock về mặc định đợt test (D-05)


### UC-06 Mock VietinBank › [EG] Lỗi

### MK_09 — Kịch bản notify lỗi — không ghi nhận sai
- Priority: P2 · Tech: EG · Coverage: Error handling
- Ref: UC-06
- Data: Settings lỗi chữ ký/HTTP nếu còn control
- Steps:
  1. Bật kịch bản lỗi
  2. Tạo QR
  3. Quan sát app
- Expected: App không đánh dấu thành công sai; có trạng thái chờ/lỗi rõ

### MK_10 — Settings thiếu control — Not test
- Priority: P2 · Tech: EG · Coverage: Environment
- Ref: UC-06
- Data: Build mock thiếu UI Settings
- Steps:
  1. Kiểm tra có control kịch bản không
- Expected: Nếu thiếu: Not test (không Failed) — học wave1


## Sheet `Admin-smoke` (3 TC)


### UC-07 Admin › [EP] Smoke

### AD_01 — Login host_admin
- Priority: P1 · Tech: EP · Coverage: Happy path
- Ref: UC-07
- Data: alias host_admin
- Steps:
  1. Mở /Admin
  2. Login
- Expected: Vào được khu admin tenant

### AD_02 — Menu CÔNG ĐỨC mở được
- Priority: P1 · Tech: EP · Coverage: Smoke
- Ref: UC-07
- Data: Đã login
- Steps:
  1. Mở menu CÔNG ĐỨC / Merit CongDuc
- Expected: Dashboard/list mở được (smoke)

### AD_03 — Quản trị sâu theo prototype — Not test
- Priority: P3 · Tech: EP · Coverage: Out of scope
- Ref: UC-07
- Data: Artifact Quản trị 0 artboard
- Steps:
  1. Đối chiếu prototype
- Expected: Not test chi tiết CMS Quản trị tới khi có artboard/spec

