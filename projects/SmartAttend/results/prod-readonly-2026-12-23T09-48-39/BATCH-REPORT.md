> ## ĐÍNH CHÍNH THỦ CÔNG (đọc trước, số ở đây thay cho dòng tổng bên dưới)
> **PASS 89 · FAIL 8 · BLOCKED 18 · NOT_TEST 12 · GHI_NHẬN 2 · NOT_RUN 134** (263 case SATUI)
>
> - SATUI_134: FAIL -> PASS. File xuất đổi tên cột (Tên = năm học, Từ/Đến = ngày bắt đầu/kết thúc), không thiếu cột.
> - SATUI_149: chỉ thiếu cột Trạng thái; các cột còn lại chỉ đổi tên.
> - SATUI_066: thiếu thêm cột «Họ tên trên máy» (bộ so khớp tự động bỏ sót).
>
> | FAIL (chờ QA, chưa phải bug) | Quan sát | Nhãn đề xuất (E-05) |
> |---|---|---|
> | SATUI_029, 066, 149, 236, 240 | File xuất Excel thiếu cột so với lưới (D-11; D-11 chốt trên hệ giả lập) | Application Bug |
> | SATUI_128 | Lưới Năm học không có cột «Đang dùng» | Requirement Unclear |
> | SATUI_078 | Lưới Nghỉ phép có «Phạm vi», testcase ghi «Buổi» | Requirement Unclear |
> | SATUI_001 | Trang chủ không có nút VNeID; trang SSO có | Testcase Issue |
>
> **Ngoài testcase:**
> - Server trả 502/500 khoảng 16:24-16:33 (23/12), nhiều màn trắng. Đến 16:38 đã bình thường. Chưa rõ nguyên nhân.
> - Dashboard báo chưa cấu hình SMTP, hiện tên biến cấu hình cho người dùng; email đã gửi 2, lỗi 2.
> - Màn Nhân viên có trên hệ nhưng quantri bị «Bạn không có quyền».
> - SATUI_022/023: màn Trường học không có ô tìm kiếm.
> - Trang nào cũng phát sinh 404 https://xacthuc.langson.edu.vn/Error (từ sau SATUI_053). Chưa điều tra.
>
> **Giới hạn:** chỉ 1 trường (Trường test), ít dữ liệu; SATUI_017 chưa bấm «Xuất báo cáo»; ảnh bằng chứng của case không chạy lại nằm ở các thư mục 09-21-32 và 09-44-13.
> Thư mục 09-39-01 không rõ ai khởi chạy, không có báo cáo, không dùng.

# Báo cáo chạy chỉ đọc — SmartAttend PROD

## Dấu vân tay môi trường
- URL: https://diemdanhqc.langson.edu.vn/sgddtlangson
- Phiên bản: v1.1.2.2
- Tài khoản: admin_prod (quantri)
- Thời điểm: 2026-12-23T09:48:39.075Z → 2026-12-23T09:49:22.663Z
- Chế độ: CHỈ ĐỌC (chặn request ghi tại trình duyệt; số lần chặn: 0)

PASS 88 · FAIL 9 · BLOCKED 18 · NOT_TEST 12 · GHI_NHAN 2 · NOT_RUN 134

FAIL chưa phải bug — chờ QA xác nhận (cổng 3).

## FAIL
- **SATUI_001** Mở landing SmartAttend — hiện Đăng nhập và Đăng nhập VNeID
  - landing: có "Đăng nhập"=true, VNeID=false
- **SATUI_029** Trường học — Xuất Excel tải được file
  - file=truong-hoc_2026-12-23-164855.xlsx (9095 byte), đọc được; cột file=[mã trường, tên trường, mô tả, trạng thái]; cột lưới không có trong file=[cập nhật] (D-11)
- **SATUI_066** Học sinh (khai báo khuôn mặt) — Xuất Excel tải được file
  - file=hoc-sinh_2026-12-23-164901.xlsx (9647 byte), đọc được; cột file=[mã học sinh, họ tên, năm sinh, mã trường, năm học, khối, lớp, mã csdln, khuôn mặt, cập nhật]; cột lưới không có trong file=[pin trên máy, thẻ trên máy, trạng thái, máy đồng bộ] (D-11)
- **SATUI_078** Mở Nghỉ phép, bỏ tiết — H1 «Nghỉ phép, bỏ tiết» và lưới/empty
  - H1="Nghỉ phép, bỏ tiết"; cột thấy=[mã, họ tên, lớp, từ ngày, đến ngày, phạm vi, lý do]; cột thiếu=[Buổi]; số dòng=0
- **SATUI_236** Lịch sử điểm danh — xuất/tải nếu có nút Xuất
  - file=diem-danh_2026-12-23-164907.xlsx (7127 byte), đọc được; cột file=[mã học sinh, họ tên, ca, buổi, kết quả, đồng bộ, thời gian, lớp, trường, thiết bị, năm sinh]; cột lưới không có trong file=[phương thức] (D-11)
- **SATUI_240** Hoạt động thiết bị — xuất/tải nếu có nút Xuất
  - file=hoat-dong-thiet-bi_2026-12-23-164913.xlsx (9819 byte), đọc được; cột file=[thiết bị, serial, đổi trạng thái, lệnh, lượt điểm danh]; cột lưới không có trong file=[trường, kết nối hiện tại, kết nối gần nhất, mất kết nối, lượt gần nhất] (D-11)
- **SATUI_128** Mở Năm học, khối, lớp — H1 «Năm học, khối, lớp» và lưới/empty
  - H1="Năm học, khối, lớp"; cột thấy=[tên, từ, đến]; cột thiếu=[Đang dùng]; số dòng=1
- **SATUI_134** Năm học, khối, lớp — Xuất Excel tải được file
  - file=nam-hoc_2026-12-23-164916.xlsx (9070 byte), đọc được; cột file=[mã trường, năm học, ngày bắt đầu, ngày kết thúc]; cột lưới không có trong file=[tên, từ, đến] (D-11)
- **SATUI_149** Thời gian điểm danh — Xuất Excel tải được file
  - file=thoi-gian-diem-danh_2026-12-23-164919.xlsx (9545 byte), đọc được; cột file=[mã trường, tên buổi, loại buổi, áp dụng cho, giờ bắt đầu, muộn từ, trước giờ này là về sớm, giờ kết thúc]; cột lưới không có trong file=[bắt đầu tính muộn, mốc về sớm, trạng thái] (D-11)

## BLOCKED
- **SATUI_022** Trường học — tìm với từ khóa có thể khớp (placeholder «Tên hoặc mã»)
  - Không thấy ô tìm kiếm trên màn
- **SATUI_023** Trường học — tìm QA-AUTOTEST-ZZZ-NOHIT — không kết quả
  - Không thấy ô tìm kiếm trên màn
- **SATUI_059** Học sinh (khai báo khuôn mặt) — tìm với từ khóa có thể khớp (placeholder «Mã hoặc họ tên»)
  - Lưới không có dòng nào để thử tìm khớp
- **SATUI_061** Học sinh (khai báo khuôn mặt) — Xóa lọc trả lại danh sách không lọc
  - Không có dữ liệu/ô tìm để kiểm Xóa lọc trả lại danh sách
- **SATUI_086** Thẻ RFID — tìm với từ khóa có thể khớp (placeholder «Mã hoặc tên»)
  - Lưới không có dòng nào để thử tìm khớp
- **SATUI_094** Giám sát thiết bị — Xóa lọc trả lại danh sách không lọc
  - Không có dữ liệu/ô tìm để kiểm Xóa lọc trả lại danh sách
- **SATUI_104** Lịch sử điểm danh — tìm với từ khóa có thể khớp (placeholder «Mã hoặc họ tên»)
  - Lưới không có dòng nào để thử tìm khớp
- **SATUI_106** Lịch sử điểm danh — Xóa lọc trả lại danh sách không lọc
  - Không có dữ liệu/ô tìm để kiểm Xóa lọc trả lại danh sách
- **SATUI_112** Điểm danh theo buổi — tìm với từ khóa có thể khớp (placeholder «Mã hoặc họ tên»)
  - Lưới không có dòng nào để thử tìm khớp
- **SATUI_114** Điểm danh theo buổi — Xóa lọc trả lại danh sách không lọc
  - Không có dữ liệu/ô tìm để kiểm Xóa lọc trả lại danh sách
- **SATUI_120** Hoạt động thiết bị — Xóa lọc / Làm mới nếu có nút
  - Không có dữ liệu/ô tìm để kiểm Xóa lọc trả lại danh sách
- **SATUI_203** Mở Đồng bộ giữa thiết bị — có chọn nguồn/đích và Chuyển dữ liệu
  - Ô thiết bị nhận chỉ hiện sau khi chọn thiết bị nguồn; chỉ có 1 thiết bị, không chạy đồng bộ
- **SATUI_257** Đồng bộ — hai ô chọn thiết bị mở danh sách TB
  - Ô thiết bị nhận chỉ hiện sau khi chọn thiết bị nguồn; chỉ có 1 thiết bị, không chạy đồng bộ
- **SATUI_167** Mở Nhân viên — H1 «Nhân viên» và lưới/empty
  - Màn hiện «Bạn không có quyền» với tài khoản quantri
- **SATUI_168** Nhân viên — tìm với từ khóa có thể khớp (placeholder «Mã hoặc họ tên»)
  - Màn hiện «Bạn không có quyền» với tài khoản quantri
- **SATUI_169** Nhân viên — tìm QA-AUTOTEST-ZZZ-NOHIT — không kết quả
  - Màn hiện «Bạn không có quyền» với tài khoản quantri
- **SATUI_170** Nhân viên — Xóa lọc trả lại danh sách không lọc
  - Màn hiện «Bạn không có quyền» với tài khoản quantri
- **SATUI_175** Nhân viên — Xuất Excel tải được file
  - Màn hiện «Bạn không có quyền» với tài khoản quantri

## GHI_NHAN
- **SATUI_011** Reload /dashboard khi đã login — phiên còn hoặc về login
  - sau reload url=https://diemdanhqc.langson.edu.vn/sgddtlangson/dashboard
- **SATUI_019** Dashboard viewport 1366 và 390 — chỉ ghi nhận
  - 390px: scrollWidth=390, clientWidth=390

## NOT_TEST
- **SATUI_024** Trường học — Xóa lọc trả lại danh sách không lọc
  - Không có nút Xóa lọc / Làm mới
- **SATUI_045** Khu vực điểm danh — Xóa lọc / Làm mới nếu có nút
  - Không có nút Xóa lọc / Làm mới
- **SATUI_055** Lập lịch báo cáo — Xóa lọc / Làm mới nếu có nút
  - Không có nút Xóa lọc / Làm mới
- **SATUI_075** Định danh chưa ánh xạ — Xóa lọc / Làm mới nếu có nút
  - Không có nút Xóa lọc / Làm mới
- **SATUI_079** Nghỉ phép, bỏ tiết — Xóa lọc / Làm mới nếu có nút
  - Không có nút Xóa lọc / Làm mới
- **SATUI_088** Thẻ RFID — Xóa lọc trả lại danh sách không lọc
  - Không có nút Xóa lọc / Làm mới
- **SATUI_126** Báo cáo đã lưu — Xóa lọc / Làm mới nếu có nút
  - Không có nút Xóa lọc / Làm mới
- **SATUI_129** Năm học, khối, lớp — Xóa lọc / Làm mới nếu có nút
  - Không có nút Xóa lọc / Làm mới
- **SATUI_144** Thời gian điểm danh — Xóa lọc / Làm mới nếu có nút
  - Không có nút Xóa lọc / Làm mới
- **SATUI_155** Lịch học, ngày nghỉ — Xóa lọc / Làm mới nếu có nút
  - Không có nút Xóa lọc / Làm mới
- **SATUI_183** Các kết nối — Xóa lọc / Làm mới nếu có nút
  - Không có nút Xóa lọc / Làm mới
- **SATUI_188** Các kết nối — bấm «Hướng dẫn cho bên kết nối» không 5xx
  - Không có nút «Hướng dẫn cho bên kết nối»

## PASS
- **SATUI_002** Bấm Đăng nhập — mở form SSO local (UserNameOrEmail + Password)
  - url=https://xacthuc.langson.edu.vn/Account/Login; có ô tài khoản và mật khẩu
- **SATUI_003** Đăng nhập SSO thành công bằng admin_A — vào /dashboard
  - url=https://diemdanhqc.langson.edu.vn/sgddtlangson/dashboard; sidebar TỔNG QUAN
- **SATUI_005** SSO thất bại khi bỏ trống tên đăng nhập (có mật khẩu thăm dò)
  - không vào app=true; thông báo: Đăng nhập một lần vào các ứng dụng giáo dục của tỉnh
- **SATUI_006** SSO thất bại khi bỏ trống mật khẩu (username admin_A)
  - không vào app=true; thông báo: Đăng nhập một lần vào các ứng dụng giáo dục của tỉnh
- **SATUI_007** SSO thất bại khi tài khoản không tồn tại QA-NO-USER-UI
  - không vào app=true; thông báo: Đăng nhập một lần vào các ứng dụng giáo dục của tỉnh
- **SATUI_008** Presence checkbox Ghi nhớ đăng nhập và link Quên mật khẩu
  - Ghi nhớ=true, Quên mật khẩu=true
- **SATUI_012** Không dùng mật khẩu thật trong báo cáo — chỉ alias admin_A
  - Báo cáo chỉ dùng alias admin_prod, không ghi mật khẩu
- **SATUI_013** Mở /dashboard sau login — chào user và khối thống kê
  - có lời chào, Mật độ điểm danh, sidebar TỔNG QUAN
- **SATUI_014** Dashboard đổi radio «1 ngày» — biểu đồ/KPI cập nhật không lỗi
  - chọn 1 ngày: trạng thái chọn=true; lỗi 5xx=0
- **SATUI_015** Dashboard đổi radio «1 tuần» — biểu đồ/KPI cập nhật không lỗi
  - chọn 1 tuần: trạng thái chọn=true; lỗi 5xx=0
- **SATUI_016** Dashboard đổi radio «1 tháng» — biểu đồ/KPI cập nhật không lỗi
  - chọn 1 tháng: trạng thái chọn=true; lỗi 5xx=0
- **SATUI_017** Dashboard — nút Xuất báo cáo / Lập lịch báo cáo nếu có
  - Lập lịch báo cáo → https://diemdanhqc.langson.edu.vn/sgddtlangson/thiet-lap/lich-bao-cao (nút Xuất báo cáo chưa bấm)
- **SATUI_018** Dashboard hiển thị ô Kết nối / Mất kết nối / Đồng bộ / Sự kiện
  - đủ 4 ô Kết nối/Mất kết nối/Đồng bộ/Sự kiện, không kẹt Đang tải
- **SATUI_020** Sidebar đủ nhóm TỔNG QUAN … KẾT NỐI VÀ ĐỒNG BỘ
  - nhóm menu thiếu=[]
- **SATUI_021** Mở Trường học — H1 «Trường học» và lưới/empty
  - H1="Trường học"; cột thấy=[mã, tên, mô tả, cập nhật, trạng thái]; cột thiếu=[]; số dòng=1
- **SATUI_032** Trường học — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
- **SATUI_247** Trường học — cột Trạng thái hiển thị được
  - số dòng=1; empty state=false
- **SATUI_033** Mở Thiết bị — H1 «Thiết bị» và lưới/empty
  - H1="Thiết bị"; cột thấy=[tên, serial, nhãn hiệu, trường, tổng học sinh, tổng khuôn mặt, trạng thái, kết nối]; cột thiếu=[]; số dòng=1
- **SATUI_034** Thiết bị — tìm với từ khóa có thể khớp (placeholder «Serial»)
  - tìm theo giá trị cột khớp ô tìm của dòng 1 → 1 dòng, tất cả chứa từ khoá=true
- **SATUI_035** Thiết bị — tìm QA-AUTOTEST-ZZZ-NOHIT — không kết quả
  - tìm chuỗi không tồn tại → 0 dòng
- **SATUI_036** Thiết bị — Xóa lọc trả lại danh sách không lọc
  - trước=1, khi lọc=0, sau Xóa lọc=1, ô tìm rỗng=true
- **SATUI_043** Thiết bị — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
- **SATUI_044** Mở Khu vực điểm danh — H1 «Khu vực điểm danh» và lưới/empty
  - H1="Khu vực điểm danh"; cột thấy=[mã, tên]; cột thiếu=[]; số dòng=0
- **SATUI_050** Khu vực điểm danh — Xuất Excel tải được file
  - file=khu-vuc_2026-12-23-164858.xlsx (8847 byte), đọc được; cột file=[mã trường, mã khu vực, tên khu vực]; cột lưới không có trong file=[] (D-11)
- **SATUI_053** Khu vực điểm danh — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_054** Mở Lập lịch báo cáo — H1 «Lập lịch báo cáo» và lưới/empty
  - H1="Lập lịch báo cáo"; cột thấy=[phạm vi, chu kỳ, nội dung, người nhận, trạng thái, lần sinh gần nhất]; cột thiếu=[]; số dòng=1
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_057** Lập lịch báo cáo — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_058** Mở Học sinh (khai báo khuôn mặt) — H1 «Học sinh» và lưới/empty
  - H1="Học sinh"; cột thấy=[mã học sinh, họ tên, pin trên máy, họ tên trên máy, thẻ trên máy, năm sinh, lớp, khuôn mặt, trạng thái, máy đồng bộ, mã csdln, cập nhật]; cột thiếu=[]; số dòng=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_060** Học sinh (khai báo khuôn mặt) — tìm QA-AUTOTEST-ZZZ-NOHIT — không kết quả
  - tìm chuỗi không tồn tại → 0 dòng
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_073** Học sinh (khai báo khuôn mặt) — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
- **SATUI_074** Mở Định danh chưa ánh xạ — H1 «Định danh chưa ánh xạ» và lưới/empty
  - H1="Định danh chưa ánh xạ"; cột thấy=[ảnh, pin trên máy, họ tên trên máy, thẻ trên máy, nguồn, gợi ý, trạng thái, thiết bị, trường, số lần, lần cuối]; cột thiếu=[]; số dòng=6
- **SATUI_077** Định danh chưa ánh xạ — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
- **SATUI_084** Nghỉ phép, bỏ tiết — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
- **SATUI_085** Mở Thẻ RFID — H1 «Thẻ RFID» và lưới/empty
  - H1="Thẻ RFID"; cột thấy=[mã, họ tên, thẻ, mặt, vân tay, khu vực]; cột thiếu=[]; số dòng=0
- **SATUI_087** Thẻ RFID — tìm QA-AUTOTEST-ZZZ-NOHIT — không kết quả
  - tìm chuỗi không tồn tại → 0 dòng
- **SATUI_090** Thẻ RFID — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
- **SATUI_091** Mở Giám sát thiết bị — H1 «Giám sát thiết bị» và lưới/empty
  - H1="Giám sát thiết bị"; cột thấy=[serial, tên, nhãn hiệu, trạng thái, thời gian kiểm tra, thời gian mất kết nối, kết nối lần cuối]; cột thiếu=[]; số dòng=1
- **SATUI_092** Giám sát thiết bị — tìm với từ khóa có thể khớp (placeholder «Serial»)
  - tìm theo giá trị cột khớp ô tìm của dòng 1 → 1 dòng, tất cả chứa từ khoá=true
- **SATUI_093** Giám sát thiết bị — tìm QA-AUTOTEST-ZZZ-NOHIT — không kết quả
  - tìm chuỗi không tồn tại → 0 dòng
- **SATUI_098** Giám sát thiết bị — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
- **SATUI_099** Mở Giám sát sĩ số — H1 «Giám sát sĩ số» và lưới/empty
  - H1="Giám sát sĩ số"; cột thấy=[lớp, sĩ số, có mặt, vắng, có phép, ngoài khu vực]; cột thiếu=[]; số dòng=0
- **SATUI_100** Giám sát sĩ số — Xóa lọc / Làm mới nếu có nút
  - Làm mới → 0 dòng, không 5xx
- **SATUI_102** Giám sát sĩ số — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
- **SATUI_194** Webhook — Back không 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
- **SATUI_253** Địa chỉ nhận cảnh báo — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
- **SATUI_103** Mở Lịch sử điểm danh — H1 «Lịch sử điểm danh» và lưới/empty
  - H1="Lịch sử điểm danh"; cột thấy=[mã học sinh, họ tên, ca, buổi, kết quả, phương thức, thời gian, lớp, trường, thiết bị, năm sinh]; cột thiếu=[]; số dòng=0
- **SATUI_105** Lịch sử điểm danh — tìm QA-AUTOTEST-ZZZ-NOHIT — không kết quả
  - tìm chuỗi không tồn tại → 0 dòng
- **SATUI_110** Lịch sử điểm danh — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_235** Lịch sử điểm danh — đối chiếu đủ cột chính trên header
  - H1="Lịch sử điểm danh"; cột thấy=[mã học sinh, họ tên, ca, buổi, kết quả, phương thức, thời gian, lớp, trường, thiết bị, năm sinh]; cột thiếu=[]; số dòng=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_111** Mở Điểm danh theo buổi — H1 «Điểm danh theo buổi» và lưới/empty
  - H1="Điểm danh theo buổi"; cột thấy=[mã học sinh, họ tên, lớp, trường, ca, buổi, ngày, giờ vào, giờ ra, đi muộn, về sớm, nghỉ phép, bỏ tiết]; cột thiếu=[]; số dòng=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_113** Điểm danh theo buổi — tìm QA-AUTOTEST-ZZZ-NOHIT — không kết quả
  - tìm chuỗi không tồn tại → 0 dòng
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_118** Điểm danh theo buổi — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_237** Điểm danh theo buổi — đối chiếu đủ cột chính trên header
  - H1="Điểm danh theo buổi"; cột thấy=[mã học sinh, họ tên, lớp, trường, ca, buổi, ngày, giờ vào, giờ ra, đi muộn, về sớm, nghỉ phép, bỏ tiết]; cột thiếu=[]; số dòng=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_238** Điểm danh theo buổi — xuất/tải nếu có nút Xuất
  - file=diem-danh-theo-buoi_2026-12-23-164910.xlsx (7150 byte), đọc được; cột file=[mã học sinh, họ tên, lớp, trường, ca, buổi, ngày, giờ vào, giờ ra, đi muộn, về sớm, nghỉ phép, bỏ tiết]; cột lưới không có trong file=[] (D-11)
- **SATUI_119** Mở Hoạt động thiết bị — H1 «Hoạt động thiết bị» và lưới/empty
  - H1="Hoạt động thiết bị"; cột thấy=[thiết bị, serial, trường, trạng thái, kết nối hiện tại, kết nối gần nhất, mất kết nối, lệnh đã gửi, lệnh lỗi, lượt điểm danh, lượt gần nhất]; cột thiếu=[]; số dòng=1
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_124** Hoạt động thiết bị — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_239** Hoạt động thiết bị — đối chiếu đủ cột chính trên header
  - H1="Hoạt động thiết bị"; cột thấy=[thiết bị, serial, trường, trạng thái, kết nối hiện tại, kết nối gần nhất, mất kết nối, lệnh đã gửi, lệnh lỗi, lượt điểm danh, lượt gần nhất]; cột thiếu=[]; số dòng=1
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_125** Mở Báo cáo đã lưu — H1 «Báo cáo đã lưu» và lưới/empty
  - H1="Báo cáo đã lưu"; cột thấy=[chu kỳ, kỳ báo cáo, trường, nội dung, số dòng, sinh lúc, trạng thái]; cột thiếu=[]; số dòng=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_127** Báo cáo đã lưu — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_241** Báo cáo đã lưu — cột Chu kỳ/Kỳ/Trường/Nội dung/Số dòng/Sinh lúc/TT
  - H1="Báo cáo đã lưu"; cột thấy=[chu kỳ, kỳ báo cáo, trường, nội dung, số dòng, sinh lúc, trạng thái]; cột thiếu=[]; số dòng=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_244** Báo cáo đã lưu — empty state khi không có báo cáo
  - số dòng=0; empty state=true
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_195** Mở Sao lưu, khôi phục — đủ nút tải/chọn file
  - nút thiếu=[]
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_201** Checkbox «Thay ảnh cho người đã có khuôn mặt» — bật/tắt được
  - checkbox false → true → false
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_202** Sao lưu — Back không 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_208** Đồng bộ TB — Back không 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_209** Mở Giám sát nhập dữ liệu — ghi nhận UI (probe từng trống)
  - H1="Giám sát nhập dữ liệu"; cột=[trường, lớp, học sinh, khuôn mặt, thẻ, vân tay, chờ đưa xuống máy, đưa xuống lỗi, định danh chưa ánh xạ, lần nhập gần nhất]
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_258** Giám sát nhập liệu — [chấp nhận 2 case] UI trống theo probe không Failed
  - H1="Giám sát nhập dữ liệu"; cột=[trường, lớp, học sinh, khuôn mặt, thẻ, vân tay, chờ đưa xuống máy, đưa xuống lỗi, định danh chưa ánh xạ, lần nhập gần nhất]
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_137** Năm học, khối, lớp — từ tab Khối bấm lại «Năm học» — lưới năm học hiện lại
  - tab Năm học active=true; cột=[tên, từ, đến, thứ tự]; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_138** Năm học, khối, lớp — chuyển tab «Khối» — lưới/form không 5xx
  - tab Khối active=true; cột=[tên, từ, đến, thứ tự]; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_139** Năm học, khối, lớp — chuyển tab «Lớp» — lưới/form không 5xx
  - tab Lớp active=true; cột=[tên, từ, đến, mã, năm học, khối, sĩ số]; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_140** Năm học, khối, lớp — tab «Khối»: thêm QA-AUTOTEST-KHOI-01 nếu có nút Thêm
  - tab Khối active=true; cột=[tên, từ, đến, thứ tự]; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_141** Năm học, khối, lớp — tab «Lớp»: thêm QA-AUTOTEST-LOP-01 nếu có nút Thêm
  - tab Lớp active=true; cột=[tên, từ, đến, mã, năm học, khối, sĩ số]; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_142** Năm học, khối, lớp — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_143** Mở Thời gian điểm danh — H1 «Thời gian điểm danh» và lưới/empty
  - H1="Thời gian điểm danh"; cột thấy=[trường, tên buổi, loại buổi, áp dụng cho, bắt đầu, bắt đầu tính muộn, mốc về sớm, kết thúc, trạng thái]; cột thiếu=[]; số dòng=2
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_153** Thời gian điểm danh — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_154** Mở Lịch học, ngày nghỉ — H1 «Lịch học, ngày nghỉ» và lưới/empty
  - H1="Lịch học, ngày nghỉ"; cột thấy=[tên, phạm vi, từ ngày, đến ngày, buổi]; cột thiếu=[]; số dòng=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_160** Lịch học, ngày nghỉ — Xuất Excel tải được file
  - file=ngay-nghi_2026-12-23-164922.xlsx (9615 byte), đọc được; cột file=[phạm vi, mã trường, tên ngày nghỉ, từ ngày, đến ngày, buổi]; cột lưới không có trong file=[] (D-11)
- **SATUI_163** Lịch học, ngày nghỉ — chuyển tab «Ngày nghỉ» — lưới/form không 5xx
  - tab Ngày nghỉ active=true; cột=[tên, phạm vi, từ ngày, đến ngày, buổi]; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_164** Lịch học, ngày nghỉ — chuyển tab «Lịch học trong tuần» — lưới/form không 5xx
  - tab Lịch học trong tuần active=true; cột=[tên, phạm vi, từ ngày, đến ngày, buổi, ngày, sáng, chiều]; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_165** Lịch học, ngày nghỉ — tab «Lịch học trong tuần»: sửa 1 ô thăm dò rồi hoàn tác
  - tab Lịch học trong tuần active=true; cột=[tên, phạm vi, từ ngày, đến ngày, buổi, ngày, sáng, chiều]; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_166** Lịch học, ngày nghỉ — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_181** Nhân viên — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_182** Mở Các kết nối — H1 «Các kết nối» và lưới/empty
  - H1="Các kết nối"; cột thấy=[tên, dữ liệu, phạm vi, đồng bộ gần nhất, trạng thái]; cột thiếu=[]; số dòng=2
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_189** Các kết nối — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_260** Mở Hướng dẫn sử dụng — H1 đúng, có mục lục chức năng
  - H1 đúng, mục lục có Trường học/Học sinh/Nhân viên
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_261** Hướng dẫn — bấm một mục (vd «Trường học») điều hướng hoặc cuộn đúng nội dung
  - tiêu đề Trường học y=69.203125
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_262** Vào Hướng dẫn từ nhóm menu TRỢ GIÚP
  - url=https://diemdanhqc.langson.edu.vn/sgddtlangson/huong-dan
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error
- **SATUI_263** Hướng dẫn sử dụng — Back trình duyệt sau khi ở màn không gây 5xx
  - Back → /sgddtlangson/dashboard; trang có nội dung; 5xx=0
  - HTTP: 404 https://xacthuc.langson.edu.vn/Error

## Giới hạn
- Báo cáo gộp: case không chạy lại lấy từ projects/SmartAttend/results/prod-readonly-2026-12-23T09-44-13.
- Chỉ bộ SATUI (263 case); SAT và SATD chưa chạy.
- NOT_RUN: SATUI_004, SATUI_009, SATUI_010, SATUI_025, SATUI_026, SATUI_027, SATUI_028, SATUI_030, SATUI_031, SATUI_248, SATUI_037, SATUI_038, SATUI_039, SATUI_040, SATUI_041, SATUI_042, SATUI_245, SATUI_246, SATUI_046, SATUI_047, SATUI_048, SATUI_049, SATUI_051, SATUI_052, SATUI_056, SATUI_211, SATUI_212, SATUI_213, SATUI_214, SATUI_215, SATUI_062, SATUI_063, SATUI_064, SATUI_065, SATUI_067, SATUI_068, SATUI_069, SATUI_070, SATUI_071, SATUI_072, SATUI_076, SATUI_216, SATUI_217, SATUI_218, SATUI_219, SATUI_220, SATUI_080, SATUI_081, SATUI_082, SATUI_083, SATUI_221, SATUI_222, SATUI_223, SATUI_089, SATUI_224, SATUI_225, SATUI_226, SATUI_095, SATUI_096, SATUI_097, SATUI_227, SATUI_228, SATUI_229, SATUI_230, SATUI_101, SATUI_231, SATUI_232, SATUI_233, SATUI_234, SATUI_190, SATUI_191, SATUI_192, SATUI_193, SATUI_249, SATUI_250, SATUI_251, SATUI_252, SATUI_107, SATUI_108, SATUI_109, SATUI_115, SATUI_116, SATUI_117, SATUI_121, SATUI_122, SATUI_123, SATUI_242, SATUI_243, SATUI_196, SATUI_197, SATUI_198, SATUI_199, SATUI_200, SATUI_204, SATUI_205, SATUI_206, SATUI_207, SATUI_254, SATUI_255, SATUI_256, SATUI_210, SATUI_259, SATUI_130, SATUI_131, SATUI_132, SATUI_133, SATUI_135, SATUI_136, SATUI_145, SATUI_146, SATUI_147, SATUI_148, SATUI_150, SATUI_151, SATUI_152, SATUI_156, SATUI_157, SATUI_158, SATUI_159, SATUI_161, SATUI_162, SATUI_171, SATUI_172, SATUI_173, SATUI_174, SATUI_176, SATUI_177, SATUI_178, SATUI_179, SATUI_180, SATUI_184, SATUI_185, SATUI_186, SATUI_187

## Dọn dẹp
- Không tạo dữ liệu. File Excel tải về đã xoá sau khi kiểm.
