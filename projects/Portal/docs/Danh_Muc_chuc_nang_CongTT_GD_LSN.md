# CỔNG THÔNG TIN GIÁO DỤC TỈNH LẠNG SƠN
## DANH MỤC CHỨC NĂNG HỆ THỐNG

> **Nguồn tài liệu:** `Danh_Muc_chuc_nang_CongTT_GD_LSN.docx`  
> **Dự án:** Cổng thông tin Sở Giáo dục và Đào tạo tỉnh Lạng Sơn (Portal)  
> **Định dạng:** Tài liệu đặc tả phân rã chức năng chuẩn (Functional Hierarchy & Feature Inventory) dành cho AI, Tester & Dev.

### Thống kê tổng quan

- **Tổng số phân hệ (Subsystems):** 11
- **Tổng số nhóm tính năng (Feature Groups):** 67
- **Tổng số tính năng chi tiết (Detailed Features):** 395

---

## PHẦN 1: MÔ TẢ YÊU CẦU & TÍNH NĂNG TỔNG QUAN

| STT | Phân hệ / Mô tả yêu cầu | Chi tiết tính năng, chức năng cốt lõi |
| :---: | :--- | :--- |
| **I** | **Quản lý thông tin tổng quan, chuyên ngành và đa phương tiện** | Hệ thống cho phép quản trị toàn diện các loại hình thông tin, bài viết và đa phương tiện:<br>+ Quản lý tin tức, Văn bản pháp quy, FAQ: Xem, thêm mới, sửa, xóa, chuyển đổi trạng thái, ẩn/hiện, tìm kiếm, sắp xếp và xuất excel.<br>+ Quản lý Đề tài khoa học: Thêm/sửa/xóa đề tài; Phê duyệt và chuyển trạng thái (Đang thực hiện, Đã nghiệm thu); Lọc theo năm, cấp quản lý, chủ nhiệm đề tài.<br>+ Quản lý Nhân sự: Thêm/cập nhật hồ sơ/quá trình công tác; Phân bổ và chuyển công tác nhân sự theo phòng ban; Xuất excel báo cáo.<br>+ Quản lý Multimedia (Video clip, Thư viện ảnh, Slide ảnh): Thêm mới (upload), sửa, xóa, ẩn/hiện, đồng bộ dữ liệu và sắp xếp thứ tự chạy của slide.<br>+ Quản lý tài liệu & Infographic: Thêm mới, sửa/thay thế file, gắn tags/danh mục cho infographic, chuyển trạng thái ẩn/hiện<br>+ Hỗ trợ xem trực tiếp tài liệu Word (doc, docx), Excel (xls, xlsx) và PDF ngay trên giao diện web của hệ thống, không phụ thuộc vào công cụ bên thứ ba như Google Docs, OneDrive…<br>+ GraphQL API: Hệ thống cung cấp GraphQL API làm cổng dữ liệu mở, cho phép các hệ thống, ứng dụng di động, cổng dịch vụ và đơn vị thứ ba truy xuất dữ liệu tin tức, văn bản, thông báo của Sở để hiển thị trên hệ thống của mình mà không cần phát triển tích hợp riêng cho từng bên.<br>+ Quản lý lịch cán bộ: Xem, thêm mới, sửa, xóa, ẩn/hiện và chuyển đổi trạng thái lịch công tác cán bộ; Tìm kiếm, sắp xếp và xuất excel danh sách.<br>+ Full-text Search nâng cao: Tìm kiếm toàn văn trong nội dung bài viết và file đính kèm (PDF, Word); hỗ trợ gợi ý từ khóa, tìm gần đúng, lọc kết quả theo nhiều tiêu chí (chuyên mục, thời gian, loại nội dung). |
| **II** | **Quản trị danh mục và cấu trúc hiển thị** | Cung cấp khả năng khai báo và điều chỉnh cấu trúc cổng thông tin:<br>+ Quản lý cây chuyên mục: Xem, thêm mới (danh mục cha/con), sửa, xóa, tìm kiếm cây chuyên mục.<br>+ Quản lý khai báo: Thêm/sửa/xóa các tham số, hạng mục khai báo hệ thống/tin tức.<br>+ Quản lý banner, liên kết: Thêm mới, sửa (hình ảnh, đường dẫn), cấu hình vị trí hiển thị banner trên giao diện, bật/tắt trạng thái hiển thị.<br>+ Content Types tùy biến: Quản trị viên có thể tự khai báo loại thông tin mới (ví dụ: Cuộc thi, Học bổng, Lịch tuyển sinh, Thông báo nội bộ...) với bộ trường dữ liệu riêng theo đặc thù từng loại, không phải phụ thuộc vào nhà cung cấp khi phát sinh nhu cầu mới. |
| **III** | **Kênh tương tác, dịch vụ và tiện ích trực tuyến** | Cung cấp các công cụ tương tác đa chiều với người dùng và quản lý nhuận bút:<br>+ Quản lý Hỏi đáp & Góp ý: Xem, sửa, trả lời hỏi đáp trực tuyến, xóa, chuyển đổi trạng thái.<br>+ Quản lý ý kiến người đọc: Xem chi tiết, duyệt/bỏ duyệt hiển thị lên trang, trả lời, xóa, đánh dấu spam/chặn tài khoản bình luận.<br>+ Thăm dò ý kiến: Thêm câu hỏi/phương án trả lời, đóng/mở đợt thăm dò, xem biểu đồ thống kê kết quả.<br>+ Quản lý tin thư: Soạn mẫu tin thư, quản lý danh sách email đăng ký, cấu hình gửi tự động/thủ công, xem tỷ lệ gửi thành công.<br>+ Quản lý nhuận bút: Thiết lập định mức/hệ số theo loại bài, chấm nhuận bút cho từng bài viết, lọc/duyệt thanh toán nhuận bút theo tháng/quý và xuất bảng kê. |
| **IV** | **Quản trị người sử dụng và phân quyền** | Quản lý chi tiết hồ sơ tài khoản và phân quyền bảo mật hệ thống:<br>+ Tài khoản người dùng: Thêm mới, cập nhật, xóa, khóa/mở khóa, đổi mật khẩu và cập nhật phân quyền.<br>+ Phân quyền đặc thù: Tạo tài khoản và phân quyền thao tác theo các vai trò khác nhau như: Phóng viên, Biên tập viên, Tổng biên tập....<br>+ Nhật ký hệ thống (Log): Xem lịch sử đăng nhập, thống kê tương tác, tìm kiếm log bằng từ khóa/mật mã, xem chi tiết và xuất excel danh sách log để giám sát. |
| **V** | **Quản trị hệ thống (Cài đặt & Cấu hình lõi)** | Cung cấp công cụ thiết lập các thông số hoạt động của Cổng thông tin:<br>+ Cài đặt nâng cao: Bật/tắt yêu cầu kiểm duyệt, bật/tắt khóa không cho copy nội dung, Admin timeout, bật/tắt kiểm duyệt bình luận, tự động duyệt bài đẩy lên, cố định khung website.<br>+ Cấu hình hệ thống: Cấu hình tiêu đề website/tiêu đề rút gọn, nội dung chân trang, thông tin đơn vị chủ quản, điều khoản sử dụng, logo, favicon, ảnh đại diện bài viết.<br>+ Liên hệ & Thông báo: Duyệt, trả lời, quản lý danh sách các thông tin liên hệ và thông báo. |
| **VI** | **Quản trị giao diện & Cá nhân hóa hiển thị** | Cho phép can thiệp vào giao diện và hỗ trợ tiện ích cho người đọc:<br>+ Sao lưu giao diện: Thêm mới bản sao lưu, khôi phục lại giao diện từ bản sao lưu và quản lý danh sách sao lưu.<br>+ Hỗ trợ người đọc (Cá nhân hóa): Tăng/giảm kích thước font chữ nội dung bài; Tăng/giảm độ tương phản (đổi màu nền và màu chữ) trong bài viết; Khôi phục thiết lập hiển thị về mặc định.<br>+ Quản lý bảng dữ liệu: Thêm mới bảng vào trang/bài viết, chỉnh sửa cấu trúc (thêm/sửa/xóa dòng, cột), tùy chỉnh định dạng (màu sắc, viền bảng).<br>+ Thông tin liên hệ: Cấu hình địa chỉ, SĐT, Email, Fax, và cấu hình hiển thị bản đồ Google Maps ở chân trang. |
| **VII** | **Quản trị nội dung và quy trình tòa soạn (Xuất bản)** | Kiểm soát chặt chẽ quy trình viết bài và xuất bản thông tin:<br>+ Hỗ trợ soạn thảo: In bài viết, lưu Bản nháp (chỉ tác khoản tác giả nhìn thấy bài), đính kèm tệp đa phương tiện (Ảnh, Video, Tệp văn bản) vào bài.<br>+ Gán chuyên mục: Phân loại và quản trị bài viết theo một hoặc<br>+ Workflow Engine: Cho phép thiết kế quy trình phê duyệt nhiều cấp tùy nghiệp vụ, thay vì cố định một quy trình duy nhất.<br>+ Version History: Lưu vết toàn bộ phiên bản chỉnh sửa của bài viết và văn bản, cho phép xem lịch sử thay đổi, so sánh giữa các phiên bản và phục hồi về bất kỳ phiên bản nào trước đó, đáp ứng yêu cầu kiểm tra. nhiều chuyên mục, lọc thống kê bài viết theo chuyên mục.<br>+ Kiểm duyệt bài viết: Xem danh sách bài chờ duyệt/bị trả lại; Trả lại bài viết không đạt yêu cầu cho tác giả; Xuất bản (Duyệt) hoặc gỡ bài viết khỏi hệ thống. |
| **VIII** | **Hệ thống Nhật ký, Báo cáo - Thống kê** | Hệ thống đo lường hiệu quả hoạt động của Portal thông qua các chỉ số:<br>+ Thống kê tổng quan: Theo dõi số lượng truy cập, tổng quan số bài viết, số thành viên theo các khoảng thời gian (từ ngày... đến ngày...).<br>+ Báo cáo hiệu suất bài viết: Quản lý báo cáo bài viết tổng hợp, bài viết đẩy lên, báo cáo đăng bài theo tác giả, báo cáo theo loại bài viết.<br>+ Thống kê chi tiết: Thống kê lượt xem chi tiết theo từng bài viết hoặc theo danh mục, cho phép tìm kiếm và xuất excel báo cáo. |
| **IX** | **Lưu trữ dữ liệu hệ thống** | Các thông số về lưu trữ dữ liệu trên hệ thống:<br>+ Dung lượng đã sử dụng<br>+ Dung lượng còn lại |
| **X** | **Hệ thống đề thi/kiểm tra/ôn luyện trên máy** | Hệ thống hỗ trợ giáo viên và học sinh trong công tác kiểm tra, đánh giá và ôn luyện qua môi trường máy tính:<br>Nền tảng số kết nối giáo viên, học sinh và nội dung học tập trên một hệ thống thống nhất, tối ưu toàn bộ quy trình từ tạo đề, tổ chức thi, chấm điểm đến tự học, tự ôn luyện.<br>Chức năng cốt lõi của hệ thống<br>Soạn thảo và quản lý đề thi trực tuyến, hỗ trợ nhập đề từ file Word, PDF có sẵn<br>Hỗ trợ nội dung đề đa dạng: văn bản, công thức toán học, bảng biểu, hình ảnh, âm thanh, video<br>Đa dạng loại câu hỏi: trắc nghiệm một/nhiều đáp án, đúng – sai, điền khuyết, ghép nối, kéo thả, sắp xếp thứ tự, tự luận<br>Ngân hàng câu hỏi và đề thi tập trung, phân loại theo môn học, khối lớp, chương bài, mức độ khó<br>Sinh nhiều mã đề từ một đề gốc, tự động đảo câu hỏi và đáp án<br>Hỗ trợ làm bài trực tuyến và ngoại tuyến, đồng hồ đếm ngược, tự động lưu và khôi phục trạng thái làm bài<br>Chức năng hỗ trợ giáo viên trong công tác kiểm tra, đánh giá<br>Soạn thảo câu hỏi với đầy đủ định dạng, khai báo đáp án, điểm số và lời giải<br>Xem trước đề thi theo đúng giao diện học sinh trước khi phát hành<br>Quản lý, tìm kiếm, tái sử dụng và chia sẻ ngân hàng câu hỏi theo phân quyền<br>Cấu hình bài kiểm tra: thời gian mở/đóng bài, số lượt làmgiới hạn nộp, quy định xem đáp án<br>Chấm điểm tự động với trắc nghiệm; chấm thủ công, nhận xét và phản hồi với tự luận<br>Chức năng hỗ trợ học sinh trong quá trình làm bài và ôn luyện<br>Theo dõi danh sách bài được giao kèm thời hạn, số lượt thực hiện và hướng dẫn<br>Làm bài trên giao diện thân thiện, tối ưu cho nhiều thiết bị (máy tính, máy tính bảng, điện thoại)<br>Làm bài ngoại tuyến và nộp kết quả khi có kết nối trở lại<br>Rà soát bài trước khi nộp; xem kết quả, đáp án và lời giải theo cấu hình của giáo viên |
| **XI** | **Tạo và sắp xếp thời khóa biểu** | Hệ thống hỗ trợ khởi tạo, sắp xếp và quản lý thời khóa biểu một cách linh hoạt, trực quan:<br>+ Khởi tạo thời khóa biểu: Thiết lập TKB cho từng lớp theo năm học; Khai báo số tiết, danh sách môn học và phân công giáo viên phụ trách; Hỗ trợ nhập dữ liệu hàng loạt từ file Excel.<br>+ Sắp xếp thời khóa biểu linh hoạt: Bố trí tiết học và phân công giáo viên trực tiếp trên lưới TKB; Hoán đổi tiết giữa các ngày hoặc các lớp một cách nhanh chóng.<br>+ Phát hiện xung đột: Cảnh báo khi xảy ra xung đột về tiết học (trùng giờ), giáo viên (dạy nhiều lớp cùng lúc) hoặc lớp học (xếp trùng tiết).<br>+ Xuất thời khóa biểu: Xuất TKB ra nhiều định dạng file (Excel, PDF); |

---

## PHẦN 2: CHI TIẾT TỪNG PHÂN HỆ VÀ TÍNH NĂNG

### Phân hệ I: Quản lý thông tin tổng quan, chuyên ngành và đa phương tiện

#### I.1. Quản lý tin tức

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `1.1` | Quản lý tin tức |
| 2 | `1.2` | Xem danh sách tin tức |
| 3 | `1.3` | Thêm mới tin tức |
| 4 | `1.4` | Sửa tin tức |
| 5 | `1.5` | Xóa 1 tin tức |
| 6 | `1.6` | Xóa nhiều tin tức |
| 7 | `1.7` | Chuyển đổi trạng thái tin tức |
| 8 | `1.8` | Ẩn/hiện tin tức |
| 9 | `1.9` | Ẩn/ hiện tin nổi bật và tiêu điểm |
| 10 | `1.10` | Xem chi tiết bài viết |
| 11 | `1.11` | Đồng bộ tin tức |
| 12 | `1.12` | Xuất excel danh sách tin tức |
| 13 | `1.13` | Sắp xếp danh sách tin tức |
| 14 | `1.14` | Tìm kiếm tin tức |

#### I.2. Quản lý văn bản pháp quy

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `2.1` | Quản lý văn bản pháp quy |
| 2 | `2.2` | Xem danh sách văn bản pháp quy |
| 3 | `2.3` | Thêm mới văn bản pháp quy |
| 4 | `2.4` | Sửa văn bản pháp quy |
| 5 | `2.5` | Xóa 1 văn bản pháp quy |
| 6 | `2.6` | Xóa nhiều văn bản pháp quy |
| 7 | `2.7` | Chuyển đổi trạng thái văn bản pháp quy |
| 8 | `2.8` | Ẩn/hiện văn bản pháp quy |
| 9 | `2.9` | Xem chi tiết bài viết |
| 10 | `2.10` | Xuất excel danh sách văn bản pháp quy |
| 11 | `2.11` | Đồng bộ văn bản pháp quy |
| 12 | `2.12` | Tìm kiếm văn bản pháp quy |
| 13 | `2.13` | Sắp xếp danh sách văn bản pháp quy |

#### I.3. Quản lý video clip

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `3.1` | Quản lý video clip |
| 2 | `3.2` | Xem danh sách video clip |
| 3 | `3.3` | Thêm mới video clip |
| 4 | `3.4` | Sửa video clip |
| 5 | `3.5` | Xóa 1 video clip |
| 6 | `3.6` | Xóa nhiều video clip |
| 7 | `3.7` | Chuyển đổi trạng thái video clip |
| 8 | `3.8` | Ẩn/hiện video clip |
| 9 | `3.9` | Xem chi tiết bài viết |
| 10 | `3.10` | Xuất excel danh sách video clip |
| 11 | `3.11` | Đồng bộ dữ liệu |
| 12 | `3.12` | Tìm kiếm video clip |
| 13 | `3.13` | Sắp xếp danh sách video clip |

#### I.4. Quản lý thư viện ảnh

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `4.1` | Quản lý thư viện ảnh |
| 2 | `4.2` | Xem danh sách thư viện ảnh |
| 3 | `4.3` | Thêm mới thư viện ảnh |
| 4 | `4.4` | Sửa thư viện ảnh |
| 5 | `4.5` | Xóa 1 thư viện ảnh |
| 6 | `4.6` | Xóa nhiều thư viện ảnh |
| 7 | `4.7` | Chuyển đổi trạng thái thư viện ảnh |
| 8 | `4.8` | Ẩn/hiện thư viện ảnh |
| 9 | `4.9` | Xem chi tiết bài viết |
| 10 | `4.10` | Xuất excel danh sách thư viện ảnh |
| 11 | `4.11` | Đồng bộ dữ liệu |
| 12 | `4.12` | Tìm kiếm thư viện ảnh |
| 13 | `4.13` | Sắp xếp danh sách thư viện ảnh |

#### I.5. Quản lý đề tài khoa học

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `5.1` | Xem danh sách đề tài khoa học |
| 2 | `5.2` | Thêm mới đề tài khoa học |
| 3 | `5.3` | Chỉnh sửa/Cập nhật thông tin đề tài |
| 4 | `5.4` | Xóa 1/Xóa nhiều đề tài khoa học |
| 5 | `5.5` | Phê duyệt/Chuyển trạng thái đề tài (Đang thực hiện, Đã nghiệm thu...) |
| 6 | `5.6` | Tìm kiếm/Lọc đề tài (theo năm, cấp quản lý, chủ nhiệm đề tài) |
| 7 | `5.7` | Xuất excel danh sách đề tài |

#### I.6. Quản lý nhân sự

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `6.1` | Xem danh sách hồ sơ nhân sự |
| 2 | `6.2` | Thêm mới hồ sơ nhân sự |
| 3 | `6.3` | Cập nhật thông tin/quá trình công tác của nhân sự |
| 4 | `6.4` | Xóa 1/Xóa nhiều hồ sơ nhân sự |
| 5 | `6.5` | Phân bổ/Chuyển công tác nhân sự theo phòng ban |
| 6 | `6.6` | Tìm kiếm hồ sơ nhân sự |
| 7 | `6.7` | Xuất excel báo cáo/danh sách nhân sự |

#### I.13. Quản lý lịch cán bộ

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `13.1` | Xem danh sách lịch cán bộ |
| 2 | `13.2` | Thêm mới lịch cán bộ |
| 3 | `13.3` | Sửa thông tin lịch cán bộ |
| 4 | `13.4` | Xóa 1 lịch cán bộ |
| 5 | `13.5` | Xóa nhiều lịch cán bộ |
| 6 | `13.6` | Chuyển đổi trạng thái lịch cán bộ |
| 7 | `13.7` | Ẩn/hiện lịch cán bộ |
| 8 | `13.8` | Xem chi tiết lịch cán bộ |
| 9 | `13.9` | Tìm kiếm lịch cán bộ |
| 10 | `13.10` | Sắp xếp danh sách lịch cán bộ |
| 11 | `13.11` | Xuất excel danh sách lịch cán bộ |

#### I.7. Quản lý slide ảnh

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `7.1` | Xem danh sách các slide ảnh |
| 2 | `7.2` | Thêm mới (Upload) hình ảnh vào slide |
| 3 | `7.3` | Cập nhật hình ảnh/đường dẫn của slide |
| 4 | `7.4` | Xóa 1/Xóa nhiều ảnh trong slide |
| 5 | `7.5` | Sắp xếp thứ tự chạy của slide ảnh |
| 6 | `7.6` | Ẩn/Hiện slide ảnh |

#### I.8. Quản lý infographic

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `8.1` | Xem danh sách infographic |
| 2 | `8.2` | Thêm mới (Upload) infographic |
| 3 | `8.3` | Sửa thông tin/thay thế file infographic |
| 4 | `8.4` | Xóa 1/Xóa nhiều infographic |
| 5 | `8.5` | Chuyển đổi trạng thái xuất bản (Ẩn/Hiện) infographic |
| 6 | `8.6` | Gắn tags/Danh mục cho infographic |
| 7 | `8.7` | Tìm kiếm/Sắp xếp danh sách infographic |

#### I.9. Quản lý tài liệu

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `9.1` | Xem danh sách tài liệu (doc, docx, xls, xlsx, pdf) |
| 2 | `9.2` | Thêm mới tài liệu |
| 3 | `9.3` | Sửa tài liệu |
| 4 | `9.4` | Xóa tài liệu |
| 5 | `9.5` | Chuyển đổi trạng thái tài liệu |
| 6 | `9.6` | Ẩn/hiện tài liệu |
| 7 | `9.7` | Xem chi tiết tài liệu |

#### I.10. Quản lý FAQ

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `10.1` | Quản lý bài viết dạng FAQ |
| 2 | `10.2` | Xem danh sách bài viết dạng FAQ |
| 3 | `10.3` | Thêm mới bài viết dạng FAQ |
| 4 | `10.4` | Sửa bài viết dạng FAQ |
| 5 | `10.5` | Xóa 1 bài viết dạng FAQ |
| 6 | `10.6` | Xóa nhiều bài viết dạng FAQ |
| 7 | `10.7` | Chuyển đổi trạng thái bài viết dạng FAQ |
| 8 | `10.8` | Ẩn/hiện bài viết dạng FAQ |
| 9 | `10.9` | Xem chi tiết bài viết |
| 10 | `10.10` | Xuất excel danh sách FAQ |
| 11 | `10.11` | Tìm kiếm bài viết dạng FAQ |
| 12 | `10.12` | Sắp xếp danh sách bài viết dạng FAQ |

#### I.11. Cổng dữ liệu mở (GraphQL API)

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `11.1` | Khai báo lược đồ dữ liệu (schema GraphQL) cho các loại nội dung |
| 2 | `11.2` | Cấp khóa truy cập (API key) cho ứng dụng/đơn vị thứ ba |
| 3 | `11.3` | Cấu hình giới hạn truy cập, hạn mức truy vấn theo từng khóa |
| 4 | `11.4` | Nhật ký truy vấn dữ liệu (ai truy vấn, truy vấn gì, khi nào) |

#### I.12. Tìm kiếm toàn văn nâng cao (Full-text Search)

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `12.1` | Tìm kiếm toàn văn trong nội dung bài viết |
| 2 | `12.2` | Tìm kiếm trong file đính kèm PDF, Word |
| 3 | `12.3` | Gợi ý từ khóa khi gõ |
| 4 | `12.4` | Tìm gần đúng (fuzzy search), bỏ dấu tiếng Việt |
| 5 | `12.5` | Lọc kết quả theo chuyên mục, thời gian, loại nội dung, tác giả |

---

### Phân hệ II: Quản trị danh mục và cấu trúc hiển thị

#### II.1. Quản lý khai báo

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `1.1` | Xem danh sách các tham số/hạng mục khai báo |
| 2 | `1.2` | Thêm mới khai báo hệ thống/tin tức |
| 3 | `1.3` | Cập nhật/Sửa thông tin khai báo |
| 4 | `1.4` | Xóa các khai báo không còn sử dụng |

#### II.2. Quản lý cây chuyên mục

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `2.1` | Xem cây chuyên mục |
| 2 | `2.2` | Thêm mới chuyên mục |
| 3 | `2.3` | Sửa chuyên mục |
| 4 | `2.4` | Xóa cây chuyên mục |
| 5 | `2.5` | Thêm danh mục con |
| 6 | `2.6` | Tìm kiếm cây chuyên mục |

#### II.3. Quản lý banner, liên kết

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `3.1` | Xem danh sách banner, liên kết website |
| 2 | `3.2` | Thêm mới banner/liên kết |
| 3 | `3.3` | Sửa thông tin (hình ảnh, đường dẫn) banner/liên kết |
| 4 | `3.4` | Xóa 1/Xóa nhiều banner, liên kết |
| 5 | `3.5` | Bật/Tắt trạng thái hiển thị của banner/liên kết |
| 6 | `3.6` | Cấu hình vị trí hiển thị banner trên giao diện |

#### II.4. Loại nội dung tùy biến (Content Types)

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `4.1` | Khai báo loại nội dung mới (Content Type) |
| 2 | `4.2` | Định nghĩa các trường dữ liệu cho từng loại nội dung (văn bản, số, ngày, ảnh, file đính kèm, lựa chọn...) |
| 3 | `4.3` | Cấu hình hiển thị, tìm kiếm, lọc theo từng trường tùy biến |
| 4 | `4.4` | Cập nhật, xóa Loại nội dung khi không còn sử dụng |

---

### Phân hệ III: Kênh tương tác, dịch vụ và tiện ích trực tuyến

#### III.1. Quản lý ý kiến người đọc

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `1.1` | Xem danh sách ý kiến/bình luận của người đọc |
| 2 | `1.2` | Xem chi tiết ý kiến |
| 3 | `1.3` | Duyệt/Bỏ duyệt ý kiến hiển thị lên trang |
| 4 | `1.4` | Trả lời ý kiến người đọc |
| 5 | `1.5` | Xóa 1/Xóa nhiều ý kiến |
| 6 | `1.6` | Đánh dấu spam/Chặn tài khoản bình luận |

#### III.2. Quản lý hỏi đáp

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `2.1` | Xem danh sách hỏi đáp |
| 2 | `2.2` | Sửa hỏi đáp |
| 3 | `2.3` | Xóa 1 hỏi đáp |
| 4 | `2.4` | Xóa nhiều hỏi đáp |
| 5 | `2.5` | Chuyển đổi trạng thái hỏi đáp |
| 6 | `2.6` | Trả lời hỏi đáp |
| 7 | `2.7` | Sắp xếp danh sách hỏi đáp |
| 8 | `2.8` | Tìm kiếm hỏi đáp |

#### III.3. Quản lý thăm dò ý kiến

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `3.1` | Xem danh sách các đợt thăm dò/trưng cầu ý kiến |
| 2 | `3.2` | Thêm mới câu hỏi thăm dò và các phương án trả lời |
| 3 | `3.3` | Cập nhật nội dung câu hỏi/phương án |
| 4 | `3.4` | Xóa đợt thăm dò ý kiến |
| 5 | `3.5` | Đóng/Mở đợt thăm dò ý kiến |
| 6 | `3.6` | Xem báo cáo kết quả/biểu đồ thống kê thăm dò ý kiến |

#### III.4. Chức năng quản lý nhuận bút

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `4.1` | Xem bảng kê nhuận bút theo tác giả/bài viết |
| 2 | `4.2` | Thiết lập định mức/hệ số nhuận bút theo loại bài viết |
| 3 | `4.3` | Chấm nhuận bút/Đánh giá hệ số cho từng bài viết |
| 4 | `4.4` | Lọc/Tìm kiếm bài viết để tính nhuận bút theo tháng/quý |
| 5 | `4.5` | Duyệt/Xác nhận thanh toán nhuận bút |
| 6 | `4.6` | Xuất excel báo cáo/bảng thanh toán nhuận bút |

#### III.5. Quản lý tin thư

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `5.1` | Xem danh sách email người dùng đăng ký nhận tin thư |
| 2 | `5.2` | Thêm mới/Xóa email khỏi danh sách nhận tin |
| 3 | `5.3` | Soạn thảo nội dung/Tạo mẫu tin thư mới |
| 4 | `5.4` | Cấu hình gửi tin thư tự động/thủ công đến danh sách đăng ký |
| 5 | `5.5` | Xem thống kê tỷ lệ gửi thành công của chiến dịch tin thư |

---

### Phân hệ IV: Quản trị người sử dụng và phân quyền

#### IV.1. Lịch sử đăng nhập

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `1.1` | Xem danh sách đăng nhập |
| 2 | `1.2` | Thống kê tương tác |
| 3 | `1.3` | Tìm kiếm lịch sử đăng nhập |

#### IV.2. Quản lý danh mục phân quyền

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `2.1` | Cập nhật phân quyền |
| 2 | `2.2` | Tìm kiếm tài khoản |
| 3 | `2.3` | Sắp xếp danh sách tài khoản |
| 4 | `2.4` | Quản lý phân quyền |
| 5 | `2.5` | Xem danh sách phân quyền |
| 6 | `2.6` | Thêm mới phân quyền |
| 7 | `2.7` | Sửa phân quyền |
| 8 | `2.8` | Xóa 1 phân quyền |
| 9 | `2.9` | Xóa nhiều phân quyền |
| 10 | `2.10` | Tìm kiếm phân quyền |
| 11 | `2.11` | Sắp xếp danh sách phân quyền |

#### IV.3. Thêm mới, sửa, xóa người dùng

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `3.1` | Xem danh sách tài khoản |
| 2 | `3.2` | Thêm mới tài khoản |
| 3 | `3.3` | Cập nhật tài khoản |
| 4 | `3.4` | Xóa 1 tài khoản |
| 5 | `3.5` | Xóa nhiều tài khoản |
| 6 | `3.6` | Khóa/mở khóa 1 tài khoản |
| 7 | `3.7` | Khóa/mở khóa nhiều tài khoản |
| 8 | `3.8` | Đổi mật khẩu tài khoản |

#### IV.4. Quản lý log

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `4.1` | Xem danh sách log |
| 2 | `4.2` | Xem chi tiết log |
| 3 | `4.3` | Lựa chọn số lượng bản ghi trên trang |
| 4 | `4.4` | Xuất excel danh sách log |

#### IV.5. Tìm kiếm log

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `5.1` | Nhập từ khóa, mật mã log |
| 2 | `5.2` | Refresh danh sách log |

#### IV.6. Tạo các tài khoản người dùng và phân quyền cho các tài khoản này với vai trò khác nhau: Phóng viên, Biên tập viên, Tổng biên tập…

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `6.1` | Thêm mới tài khoản |
| 2 | `6.2` | Cập nhật tài khoản |
| 3 | `6.3` | Phân quyền tài khoản cho các vai trò |
| 4 | `6.4` | Xem danh sách tài khoản |
| 5 | `6.5` | Sắp xếp danh sách tài khoản |

---

### Phân hệ V: Quản trị hệ thống (Cài đặt & Cấu hình lõi)

#### V.1. Quản lý cài đặt nâng cao

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `1.1` | Bật/ tắt yêu cầu kiểm duyệt |
| 2 | `1.2` | Bật/ tắt ẩn tính năng quản trị ngay trên webiste |
| 3 | `1.3` | Bật/ tắt không hỏi khi rời trang chỉnh sửa |
| 4 | `1.4` | Bật/ tắt khóa không cho copy nội dung |
| 5 | `1.5` | Bật/ tắt Admin time out |
| 6 | `1.6` | Bật/ tắt không hỏi khi rời trang chỉnh sửa |
| 7 | `1.7` | Tự động duyệt bài đẩy lên |
| 8 | `1.8` | Bật/ tắt kiểm duyệt bình luận |
| 9 | `1.9` | Bật/ tắt cố định khung webiste |
| 10 | `1.10` | Bật/ tắt có nút lên đầu trang |

#### V.2. Quản lý cấu hình hệ thống

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `2.1` | Xem cấu hình hệ thống |
| 2 | `2.2` | Cấu hình tiêu đề website |
| 3 | `2.3` | Cấu hình nội dung chân trang |
| 4 | `2.4` | Cấu hình đơn vị chủ quản |
| 5 | `2.5` | Cấu hình điều khoản sử dụng |
| 6 | `2.6` | Cấu hình logo |
| 7 | `2.7` | Cấu hình logo khác |
| 8 | `2.8` | Cấu hình favicon |
| 9 | `2.9` | Cấu hình banner |
| 10 | `2.10` | Cấu hình ảnh đại diện bài viết |

#### V.3. Quản trị Liên hệ

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `3.1` | Xem danh sách liên hệ |
| 2 | `3.2` | Xóa liên hệ |
| 3 | `3.3` | Phản hồi liên hệ |
| 4 | `3.4` | Tìm kiếm liên hệ |
| 5 | `3.5` | Xuất excel danh sách liên hệ |

#### V.4. Quản trị Thông báo

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `4.1` | Xem danh sách thông báo |
| 2 | `4.2` | Xóa 1 thông báo |
| 3 | `4.3` | Xóa nhiều thông báo |
| 4 | `4.4` | Tìm kiếm thông báo |

---

### Phân hệ VI: Quản trị giao diện & Cá nhân hóa hiển thị

#### VI.1. Quản lý sao lưu giao diện

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `1.1` | Xem danh sách sao lưu giao diện |
| 2 | `1.2` | Thêm mới sao lưu giao diện |
| 3 | `1.3` | Khôi phục giao diện sao lưu |
| 4 | `1.4` | Xóa 1 sao lưu giao diện |
| 5 | `1.5` | Xóa nhiều sao lưu giao diện |
| 6 | `1.6` | Tìm kiếm giao diện sao lưu |
| 7 | `1.7` | Lựa chọn số lượng bản ghi trên trang |
| 8 | `1.8` | Sắp xếp danh sách sao lưu giao diện |

#### VI.2. Tăng giảm font chữ

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `2.1` | Tăng kích thước font chữ nội dung bài viết |
| 2 | `2.2` | Giảm kích thước font chữ nội dung bài viết |

#### VI.3. Tăng giảm độ tương phản chữ trong bài viết

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `3.1` | Tăng/giảm độ tương phản (đổi màu nền và màu chữ) trong bài viết |
| 2 | `3.2` | Khôi phục thiết lập hiển thị giao diện về mặc định |

#### VI.4. Quản lý bảng dữ liệu

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `4.1` | Xem danh sách các bảng dữ liệu trên hệ thống |
| 2 | `4.2` | Thêm mới bảng dữ liệu vào giao diện trang/bài viết |
| 3 | `4.3` | Chỉnh sửa cấu trúc (thêm/sửa/xóa dòng, cột) của bảng |
| 4 | `4.4` | Tùy chỉnh định dạng hiển thị bảng (màu sắc, viền bảng) |
| 5 | `4.5` | Xóa bảng dữ liệu |

#### VI.5. Cấu hình tiêu đề website

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `5.1` | Xem thông tin cấu hình tiêu đề hiện tại |
| 2 | `5.2` | Cấu hình/Cập nhật tiêu đề chính của website |
| 3 | `5.3` | Cấu hình tiêu đề rút gọn website |

#### VI.6. Cấu hình thông tin liên hệ

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `6.1` | Cấu hình/Cập nhật thông tin cơ quan (Địa chỉ, SĐT, Email, Fax...) hiển thị ở chân trang |
| 2 | `6.2` | Cấu hình hiển thị bản đồ (Google Maps) liên hệ |
| 3 | `6.3` | Xem danh sách các tin liên hệ do người dùng gửi đến |
| 4 | `6.4` | Duyệt/Trả lời các thông tin liên hệ của người dùng |
| 5 | `6.5` | Xóa thông tin liên hệ không hợp lệ |

---

### Phân hệ VII: Quản trị nội dung và quy trình tòa soạn (Xuất bản)

#### VII.1. In bài viết

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `1.1` | Xem trước nội dung cần in |
| 2 | `1.2` | In bài viết hiển thị trên trang chủ/chi tiết bài |

#### VII.2. Bản nháp khi tài khoản người dùng viết bài thì chỉ
tài khoản đó nhìn thấy bài viết

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `2.1` | Thêm mới bài viết (Lưu bản nháp - chỉ tác giả xem được) |
| 2 | `2.2` | Chỉnh sửa thông tin bài viết đang lưu nháp |
| 3 | `2.3` | Gửi bài viết nháp lên cấp quản lý để chờ duyệt |

#### VII.3. Quản trị bài viết theo chuyên mục

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `3.1` | Phân loại/Gán chuyên mục (một hoặc nhiều) cho bài viết |
| 2 | `3.2` | Sửa đổi, cập nhật chuyên mục của bài viết |
| 3 | `3.3` | Tìm kiếm/Lọc danh sách bài viết theo chuyên mục |
| 4 | `3.4` | Lọc báo cáo thống kê bài viết theo chuyên mục |

#### VII.4. Đính kèm tệp vào bài viết

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `4.1` | Upload và đính kèm Thư viện ảnh vào bài |
| 2 | `4.2` | Upload và đính kèm Video clip vào bài |
| 3 | `4.3` | Đính kèm các tệp văn bản, tài liệu liên quan |

#### VII.5. Kiểm duyệt bài viết

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `5.1` | Cấu hình bật/tắt yêu cầu kiểm duyệt hệ thống |
| 2 | `5.2` | Xem danh sách bài viết đang chờ duyệt |
| 3 | `5.3` | Trả lại bài viết không đạt yêu cầu cho tác giả/người gửi |
| 4 | `5.4` | Xem danh sách bài viết bị trả lại |
| 5 | `5.5` | Xuất bản (Duyệt) hoặc gỡ bài viết khỏi hệ thống |

#### VII.6. Bộ xử lý quy trình nghiệp vụ (Workflow Engine)

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `6.1` | Khai báo quy trình phê duyệt mới (số cấp, vai trò từng cấp) |
| 2 | `6.2` | Gán quy trình phê duyệt cho từng loại nội dung/chuyên mục |
| 3 | `6.3` | Cấu hình điều kiện rẽ nhánh trong quy trình (theo loại bài, độ ưu tiên) |
| 4 | `6.4` | Theo dõi tiến độ phê duyệt từng bài viết theo quy trình |
| 5 | `6.5` | Lịch sử thao tác phê duyệt (ai duyệt, lúc nào, ý kiến gì) |

#### VII.7. Lịch sử phiên bản (Version History)

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `7.1` | Tự động lưu phiên bản khi bài viết/văn bản được chỉnh sửa |
| 2 | `7.2` | Xem danh sách phiên bản theo thời gian của một bài viết |
| 3 | `7.3` | So sánh nội dung giữa hai phiên bản |
| 4 | `7.4` | Phục hồi bài viết về một phiên bản trước đó |
| 5 | `7.5` | Ghi chú lý do thay đổi cho từng phiên bản |

---

### Phân hệ VIII: Hệ thống Nhật ký, Báo cáo - Thống kê

#### VIII.1. Quản lý chỉ số thống kê

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `1.1` | Xem thống kê tổng quan (số lượng truy cập, bài viết, thành viên) |
| 2 | `1.2` | Lọc báo cáo thống kê theo thời gian (từ ngày... đến ngày...) |
| 3 | `1.3` | Xem thống kê lượt xem theo bài viết/danh mục |
| 4 | `1.4` | Xem thống kê số lượng tin bài đăng tải theo tác giả |
| 5 | `1.5` | Xuất excel/pdf các báo cáo thống kê |

#### VIII.2. Quản lý thống kê bài viết

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `2.1` | Xem báo cáo thống kê bài viết |
| 2 | `2.2` | Xuất excel báo cáo thống kê bài viết |
| 3 | `2.3` | Tìm kiếm báo cáo thống kê bài viết |
| 4 | `2.4` | Lọc xem các loại bài viết theo: Người tạo, ngày viết, ngày xuất bản, chuyên mục, tác giả, loại) |

#### VIII.3. Quản lý báo cáo bài viết tổng hợp

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `3.1` | Xem báo cáo bài viết tổng hợp |
| 2 | `3.2` | Xuất excel báo cáo bài viết tổng hợp |
| 3 | `3.3` | Tìm kiếm báo cáo bài viết tổng hợp |

#### VIII.4. Quản lý báo cáo bài viết đẩy lên

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `4.1` | Xem báo cáo bài viết đẩy lên |
| 2 | `4.2` | Xuất excel báo cáo bài viết đẩy lên |
| 3 | `4.3` | Tìm kiếm báo cáo bài viết đẩy lên |

#### VIII.5. Quản lý báo cáo bài viết theo tác giả

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `5.1` | Xem báo cáo bài viết theo tác giả |
| 2 | `5.2` | Xuất excel báo cáo bài viết theo tác giả |
| 3 | `5.3` | Tìm kiếm báo cáo bài viết theo tác giả |

#### VIII.6. Quản lý báo cáo lượt xem chi tiết

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `6.1` | Xem báo cáo thống kê lượt xem theo bài viết |
| 2 | `6.2` | Xuất excel báo cáo thống kê lượt xem theo bài viết |
| 3 | `6.3` | Tìm kiếm báo cáo thống kê lượt xem theo bài viết |
| 4 | `6.4` | Xem báo cáo thống kê lượt xem theo danh mục |
| 5 | `6.5` | Xuất excel báo cáo thống kê lượt xem theo danh mục |
| 6 | `6.6` | Tìm kiếm báo cáo thống kê lượt xem theo danh mục |

#### VIII.7. Quản lý báo cáo thống kê theo loại bài viết

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `7.1` | Xem báo cáo thống kê theo loại bài viết |
| 2 | `7.2` | Xuất excel báo cáo thống kê theo loại bài viết |
| 3 | `7.3` | Tìm kiếm báo cáo thống kê theo loại bài viết |

#### VIII.8. Quản lý thống kê số lượng đăng bài theo tác giả

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `8.1` | Xem báo cáo thống kê số lượng đăng theo tác giả |
| 2 | `8.2` | Xuất excel báo cáo thống kê số lượng đăng theo tác giả |
| 3 | `8.3` | Tìm kiếm báo cáo thống kê số lượng đăng theo tác giả |

#### VIII.9. Thống kê truy cập

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `9.1` | Xem báo cáo thống kê truy cập |
| 2 | `9.2` | Xuất excel báo cáo thống kê truy cập |
| 3 | `9.3` | Tìm kiếm báo cáo thống kê truy cập |

---

### Phân hệ IX: Lưu trữ dữ liệu hệ thống

#### IX.1. Thời gian lưu trữ dữ liệu: Theo thời gian sử dụng của gói dịch vụ

- *(Tính năng độc lập / thông số cấu hình)*

#### IX.2. Dung lượng lưu trữ: 5GB

- *(Tính năng độc lập / thông số cấu hình)*

---

### Phân hệ X: Hệ thống đề thi/kiểm tra/ôn luyện trên máy

#### X.1. Soạn thảo đề trên web

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `1.1` | Tạo mới đề thi/kiểm tra/ôn luyện |
| 2 | `1.2` | Soạn câu hỏi với công thức Toán, hình vẽ, bảng biểu |
| 3 | `1.3` | Đính kèm audio, video, hình ảnh vào câu hỏi |
| 4 | `1.4` | Soạn câu hỏi trắc nghiệm một đáp án |
| 5 | `1.5` | Soạn câu hỏi trắc nghiệm nhiều đáp án |
| 6 | `1.6` | Soạn câu hỏi đúng/sai |
| 7 | `1.7` | Soạn câu hỏi điền khuyết |
| 8 | `1.8` | Soạn câu hỏi ghép cặp |
| 9 | `1.9` | Soạn câu hỏi kéo thả |
| 10 | `1.10` | Soạn câu hỏi sắp xếp |
| 11 | `1.11` | Soạn câu hỏi tự luận |
| 12 | `1.12` | Khai báo đáp án đúng, điểm số, lời giải cho từng câu |
| 13 | `1.13` | Xem trước (preview) đề trước khi xuất bản |
| 14 | `1.14` | Lưu nháp đề |
| 15 | `1.15` | Xuất bản đề vào ngân hàng đề |

#### X.2. Nhập đề từ file

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `2.1` | Tải file đề lên hệ thống |
| 2 | `2.2` | Hệ thống tự động phân tích nội dung và tạo đề |
| 3 | `2.3` | Hiển thị kết quả nhận diện để giáo viên rà soát |
| 4 | `2.4` | Chỉnh sửa câu hỏi, đáp án sau khi nhập |
| 5 | `2.5` | Lưu đề vào ngân hàng đề |

#### X.3. Ngân hàng câu hỏi và đề thi

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `3.1` | Ngân hàng câu hỏi/đề cấp cá nhân giáo viên |
| 2 | `3.2` | Ngân hàng câu hỏi/đề cấp tổ–bộ môn–trường |
| 3 | `3.3` | Phân loại câu hỏi theo môn học, khối lớp |
| 4 | `3.4` | Phân loại câu hỏi theo chương, bài, chủ đề |
| 5 | `3.5` | Phân loại câu hỏi theo mức độ |
| 6 | `3.6` | Gắn tags tùy chọn cho câu hỏi/đề |
| 7 | `3.7` | Tìm kiếm câu hỏi/đề trong ngân hàng |
| 8 | `3.8` | Lọc nâng cao theo nhiều tiêu chí |
| 9 | `3.9` | Sao chép câu hỏi/đề giữa các ngân hàng |
| 10 | `3.10` | Di chuyển câu hỏi/đề giữa các ngân hàng |
| 11 | `3.11` | Sinh nhiều mã đề từ một đề gốc |
| 12 | `3.12` | Cấu hình đảo thứ tự câu, đảo thứ tự đáp án |

#### X.4. Làm bài trên máy

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `4.1` | Học sinh truy cập vào bài thi/bài luyện tập được giao |
| 2 | `4.2` | Hiển thị đếm ngược thời gian làm bài |
| 3 | `4.3` | Tự lưu bài làm định kỳ chống mất bài khi rớt mạng |
| 4 | `4.4` | Hiển thị thứ tự câu, đáp án theo cấu hình |
| 5 | `4.5` | Đánh dấu câu cần xem lại |
| 6 | `4.6` | Nộp bài và xem kết quả tức thì |
| 7 | `4.7` | Giao diện responsive trên PC, laptop, máy tính bảng, điện thoại |
| 8 | `4.8` | Xuất đề ra file để học sinh tải về làm khi không có kết nối |
| 9 | `4.9` | Xuất kết quả làm bài để nộp lại cho giáo viên |
| 10 | `4.10` | Xuất kết quả kèm đáp án để học sinh đối chiếu (đối với đề luyện tập) |

---

### Phân hệ XI: Tạo và sắp xếp thời khóa biểu

#### XI.1. Thiết lập cấu hình thời khóa biểu

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `1.1` | Khai báo năm học, học kỳ áp dụng thời khóa biểu |
| 2 | `1.2` | Cấu hình số tiết/buổi học trong ngày |
| 3 | `1.3` | Cấu hình các ngày học trong tuần |
| 4 | `1.4` | Khai báo danh mục phòng học, cơ sở vật chất |
| 5 | `1.5` | Khai báo tổ/nhóm chuyên môn và phân công giáo viên |

#### XI.2. Quản lý dữ liệu đầu vào

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `2.1` | Nhập danh sách lớp học theo khối và năm học |
| 2 | `2.2` | Nhập danh sách môn học theo khối, số tiết/tuần |
| 3 | `2.3` | Nhập danh sách giáo viên và phân công môn dạy |
| 4 | `2.4` | Khai báo ràng buộc giáo viên (tiết rảnh, không dạy buổi/ngày) |
| 5 | `2.5` | Khai báo ràng buộc phòng học (phòng chuyên dụng, công suất) |
| 6 | `2.6` | Nhập/cập nhật dữ liệu hàng loạt từ file Excel |

#### XI.3. Tạo và xếp thời khóa biểu tự động

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `3.1` | Chạy thuật toán xếp TKB tự động dựa trên dữ liệu và ràng buộc đã khai báo |
| 2 | `3.2` | Xem kết quả xếp TKB sau khi hệ thống sinh tự động |
| 3 | `3.3` | Phát hiện và hiển thị xung đột (giáo viên/phòng trùng tiết) |
| 4 | `3.4` | Gợi ý phương án giải quyết xung đột |
| 5 | `3.5` | Lưu và đặt tên phiên bản thời khóa biểu |

#### XI.4. Chỉnh sửa thời khóa biểu thủ công

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `4.1` | Kéo thả tiết học giữa các ô trong lưới TKB |
| 2 | `4.2` | Hoán đổi tiết học giữa hai ô trong cùng hoặc khác lớp |
| 3 | `4.3` | Thêm/xóa tiết học thủ công |
| 4 | `4.4` | Cảnh báo xung đột tức thời khi chỉnh sửa thủ công |
| 5 | `4.5` | Lưu lịch sử chỉnh sửa và hoàn tác (undo) |

#### XI.5. Quản lý phiên bản thời khóa biểu

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `5.1` | Xem danh sách các phiên bản TKB đã lưu |
| 2 | `5.2` | So sánh nội dung giữa hai phiên bản TKB |
| 3 | `5.3` | Phục hồi về phiên bản TKB trước đó |
| 4 | `5.4` | Kích hoạt/áp dụng phiên bản TKB chính thức |
| 5 | `5.5` | Xóa phiên bản TKB không còn sử dụng |

#### XI.6. Hiển thị và tra cứu thời khóa biểu

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `6.1` | Xem TKB theo lớp học |
| 2 | `6.2` | Xem TKB theo giáo viên |
| 3 | `6.3` | Xem TKB theo phòng học |
| 4 | `6.4` | Lọc và tìm kiếm TKB theo nhiều tiêu chí (tuần, lớp, môn, giáo viên) |
| 5 | `6.5` | Giao diện lưới trực quan, hỗ trợ cuộn và phóng to |

#### XI.7. Xuất và phân phối thời khóa biểu

| STT | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- |
| 1 | `7.1` | Xuất TKB toàn trường ra file Excel |
| 2 | `7.2` | Xuất TKB theo từng lớp/giáo viên/phòng ra file PDF |
| 3 | `7.3` | In TKB trực tiếp từ hệ thống |
| 4 | `7.4` | Công bố TKB lên cổng thông tin để giáo viên, học sinh tra cứu |
| 5 | `7.5` | Gửi thông báo TKB đến giáo viên qua hệ thống |

---

## PHẦN 3: BẢNG TRA CỨU TỔNG HỢP TOÀN BỘ TÍNH NĂNG (FLAT TABLE)

Bảng phẳng giúp AI hoặc script tra cứu nhanh bằng mã hoặc từ khóa:

| Phân hệ | STT Nhóm | Nhóm tính năng | Mã tính năng | Tên tính năng |
| :---: | :---: | :--- | :---: | :--- |
| I | 1 | Quản lý tin tức | `1.1` | Quản lý tin tức |
| I | 1 | Quản lý tin tức | `1.2` | Xem danh sách tin tức |
| I | 1 | Quản lý tin tức | `1.3` | Thêm mới tin tức |
| I | 1 | Quản lý tin tức | `1.4` | Sửa tin tức |
| I | 1 | Quản lý tin tức | `1.5` | Xóa 1 tin tức |
| I | 1 | Quản lý tin tức | `1.6` | Xóa nhiều tin tức |
| I | 1 | Quản lý tin tức | `1.7` | Chuyển đổi trạng thái tin tức |
| I | 1 | Quản lý tin tức | `1.8` | Ẩn/hiện tin tức |
| I | 1 | Quản lý tin tức | `1.9` | Ẩn/ hiện tin nổi bật và tiêu điểm |
| I | 1 | Quản lý tin tức | `1.10` | Xem chi tiết bài viết |
| I | 1 | Quản lý tin tức | `1.11` | Đồng bộ tin tức |
| I | 1 | Quản lý tin tức | `1.12` | Xuất excel danh sách tin tức |
| I | 1 | Quản lý tin tức | `1.13` | Sắp xếp danh sách tin tức |
| I | 1 | Quản lý tin tức | `1.14` | Tìm kiếm tin tức |
| I | 2 | Quản lý văn bản pháp quy | `2.1` | Quản lý văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.2` | Xem danh sách văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.3` | Thêm mới văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.4` | Sửa văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.5` | Xóa 1 văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.6` | Xóa nhiều văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.7` | Chuyển đổi trạng thái văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.8` | Ẩn/hiện văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.9` | Xem chi tiết bài viết |
| I | 2 | Quản lý văn bản pháp quy | `2.10` | Xuất excel danh sách văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.11` | Đồng bộ văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.12` | Tìm kiếm văn bản pháp quy |
| I | 2 | Quản lý văn bản pháp quy | `2.13` | Sắp xếp danh sách văn bản pháp quy |
| I | 3 | Quản lý video clip | `3.1` | Quản lý video clip |
| I | 3 | Quản lý video clip | `3.2` | Xem danh sách video clip |
| I | 3 | Quản lý video clip | `3.3` | Thêm mới video clip |
| I | 3 | Quản lý video clip | `3.4` | Sửa video clip |
| I | 3 | Quản lý video clip | `3.5` | Xóa 1 video clip |
| I | 3 | Quản lý video clip | `3.6` | Xóa nhiều video clip |
| I | 3 | Quản lý video clip | `3.7` | Chuyển đổi trạng thái video clip |
| I | 3 | Quản lý video clip | `3.8` | Ẩn/hiện video clip |
| I | 3 | Quản lý video clip | `3.9` | Xem chi tiết bài viết |
| I | 3 | Quản lý video clip | `3.10` | Xuất excel danh sách video clip |
| I | 3 | Quản lý video clip | `3.11` | Đồng bộ dữ liệu |
| I | 3 | Quản lý video clip | `3.12` | Tìm kiếm video clip |
| I | 3 | Quản lý video clip | `3.13` | Sắp xếp danh sách video clip |
| I | 4 | Quản lý thư viện ảnh | `4.1` | Quản lý thư viện ảnh |
| I | 4 | Quản lý thư viện ảnh | `4.2` | Xem danh sách thư viện ảnh |
| I | 4 | Quản lý thư viện ảnh | `4.3` | Thêm mới thư viện ảnh |
| I | 4 | Quản lý thư viện ảnh | `4.4` | Sửa thư viện ảnh |
| I | 4 | Quản lý thư viện ảnh | `4.5` | Xóa 1 thư viện ảnh |
| I | 4 | Quản lý thư viện ảnh | `4.6` | Xóa nhiều thư viện ảnh |
| I | 4 | Quản lý thư viện ảnh | `4.7` | Chuyển đổi trạng thái thư viện ảnh |
| I | 4 | Quản lý thư viện ảnh | `4.8` | Ẩn/hiện thư viện ảnh |
| I | 4 | Quản lý thư viện ảnh | `4.9` | Xem chi tiết bài viết |
| I | 4 | Quản lý thư viện ảnh | `4.10` | Xuất excel danh sách thư viện ảnh |
| I | 4 | Quản lý thư viện ảnh | `4.11` | Đồng bộ dữ liệu |
| I | 4 | Quản lý thư viện ảnh | `4.12` | Tìm kiếm thư viện ảnh |
| I | 4 | Quản lý thư viện ảnh | `4.13` | Sắp xếp danh sách thư viện ảnh |
| I | 5 | Quản lý đề tài khoa học | `5.1` | Xem danh sách đề tài khoa học |
| I | 5 | Quản lý đề tài khoa học | `5.2` | Thêm mới đề tài khoa học |
| I | 5 | Quản lý đề tài khoa học | `5.3` | Chỉnh sửa/Cập nhật thông tin đề tài |
| I | 5 | Quản lý đề tài khoa học | `5.4` | Xóa 1/Xóa nhiều đề tài khoa học |
| I | 5 | Quản lý đề tài khoa học | `5.5` | Phê duyệt/Chuyển trạng thái đề tài (Đang thực hiện, Đã nghiệm thu...) |
| I | 5 | Quản lý đề tài khoa học | `5.6` | Tìm kiếm/Lọc đề tài (theo năm, cấp quản lý, chủ nhiệm đề tài) |
| I | 5 | Quản lý đề tài khoa học | `5.7` | Xuất excel danh sách đề tài |
| I | 6 | Quản lý nhân sự | `6.1` | Xem danh sách hồ sơ nhân sự |
| I | 6 | Quản lý nhân sự | `6.2` | Thêm mới hồ sơ nhân sự |
| I | 6 | Quản lý nhân sự | `6.3` | Cập nhật thông tin/quá trình công tác của nhân sự |
| I | 6 | Quản lý nhân sự | `6.4` | Xóa 1/Xóa nhiều hồ sơ nhân sự |
| I | 6 | Quản lý nhân sự | `6.5` | Phân bổ/Chuyển công tác nhân sự theo phòng ban |
| I | 6 | Quản lý nhân sự | `6.6` | Tìm kiếm hồ sơ nhân sự |
| I | 6 | Quản lý nhân sự | `6.7` | Xuất excel báo cáo/danh sách nhân sự |
| I | 13 | Quản lý lịch cán bộ | `13.1` | Xem danh sách lịch cán bộ |
| I | 13 | Quản lý lịch cán bộ | `13.2` | Thêm mới lịch cán bộ |
| I | 13 | Quản lý lịch cán bộ | `13.3` | Sửa thông tin lịch cán bộ |
| I | 13 | Quản lý lịch cán bộ | `13.4` | Xóa 1 lịch cán bộ |
| I | 13 | Quản lý lịch cán bộ | `13.5` | Xóa nhiều lịch cán bộ |
| I | 13 | Quản lý lịch cán bộ | `13.6` | Chuyển đổi trạng thái lịch cán bộ |
| I | 13 | Quản lý lịch cán bộ | `13.7` | Ẩn/hiện lịch cán bộ |
| I | 13 | Quản lý lịch cán bộ | `13.8` | Xem chi tiết lịch cán bộ |
| I | 13 | Quản lý lịch cán bộ | `13.9` | Tìm kiếm lịch cán bộ |
| I | 13 | Quản lý lịch cán bộ | `13.10` | Sắp xếp danh sách lịch cán bộ |
| I | 13 | Quản lý lịch cán bộ | `13.11` | Xuất excel danh sách lịch cán bộ |
| I | 7 | Quản lý slide ảnh | `7.1` | Xem danh sách các slide ảnh |
| I | 7 | Quản lý slide ảnh | `7.2` | Thêm mới (Upload) hình ảnh vào slide |
| I | 7 | Quản lý slide ảnh | `7.3` | Cập nhật hình ảnh/đường dẫn của slide |
| I | 7 | Quản lý slide ảnh | `7.4` | Xóa 1/Xóa nhiều ảnh trong slide |
| I | 7 | Quản lý slide ảnh | `7.5` | Sắp xếp thứ tự chạy của slide ảnh |
| I | 7 | Quản lý slide ảnh | `7.6` | Ẩn/Hiện slide ảnh |
| I | 8 | Quản lý infographic | `8.1` | Xem danh sách infographic |
| I | 8 | Quản lý infographic | `8.2` | Thêm mới (Upload) infographic |
| I | 8 | Quản lý infographic | `8.3` | Sửa thông tin/thay thế file infographic |
| I | 8 | Quản lý infographic | `8.4` | Xóa 1/Xóa nhiều infographic |
| I | 8 | Quản lý infographic | `8.5` | Chuyển đổi trạng thái xuất bản (Ẩn/Hiện) infographic |
| I | 8 | Quản lý infographic | `8.6` | Gắn tags/Danh mục cho infographic |
| I | 8 | Quản lý infographic | `8.7` | Tìm kiếm/Sắp xếp danh sách infographic |
| I | 9 | Quản lý tài liệu | `9.1` | Xem danh sách tài liệu (doc, docx, xls, xlsx, pdf) |
| I | 9 | Quản lý tài liệu | `9.2` | Thêm mới tài liệu |
| I | 9 | Quản lý tài liệu | `9.3` | Sửa tài liệu |
| I | 9 | Quản lý tài liệu | `9.4` | Xóa tài liệu |
| I | 9 | Quản lý tài liệu | `9.5` | Chuyển đổi trạng thái tài liệu |
| I | 9 | Quản lý tài liệu | `9.6` | Ẩn/hiện tài liệu |
| I | 9 | Quản lý tài liệu | `9.7` | Xem chi tiết tài liệu |
| I | 10 | Quản lý FAQ | `10.1` | Quản lý bài viết dạng FAQ |
| I | 10 | Quản lý FAQ | `10.2` | Xem danh sách bài viết dạng FAQ |
| I | 10 | Quản lý FAQ | `10.3` | Thêm mới bài viết dạng FAQ |
| I | 10 | Quản lý FAQ | `10.4` | Sửa bài viết dạng FAQ |
| I | 10 | Quản lý FAQ | `10.5` | Xóa 1 bài viết dạng FAQ |
| I | 10 | Quản lý FAQ | `10.6` | Xóa nhiều bài viết dạng FAQ |
| I | 10 | Quản lý FAQ | `10.7` | Chuyển đổi trạng thái bài viết dạng FAQ |
| I | 10 | Quản lý FAQ | `10.8` | Ẩn/hiện bài viết dạng FAQ |
| I | 10 | Quản lý FAQ | `10.9` | Xem chi tiết bài viết |
| I | 10 | Quản lý FAQ | `10.10` | Xuất excel danh sách FAQ |
| I | 10 | Quản lý FAQ | `10.11` | Tìm kiếm bài viết dạng FAQ |
| I | 10 | Quản lý FAQ | `10.12` | Sắp xếp danh sách bài viết dạng FAQ |
| I | 11 | Cổng dữ liệu mở (GraphQL API) | `11.1` | Khai báo lược đồ dữ liệu (schema GraphQL) cho các loại nội dung |
| I | 11 | Cổng dữ liệu mở (GraphQL API) | `11.2` | Cấp khóa truy cập (API key) cho ứng dụng/đơn vị thứ ba |
| I | 11 | Cổng dữ liệu mở (GraphQL API) | `11.3` | Cấu hình giới hạn truy cập, hạn mức truy vấn theo từng khóa |
| I | 11 | Cổng dữ liệu mở (GraphQL API) | `11.4` | Nhật ký truy vấn dữ liệu (ai truy vấn, truy vấn gì, khi nào) |
| I | 12 | Tìm kiếm toàn văn nâng cao (Full-text Search) | `12.1` | Tìm kiếm toàn văn trong nội dung bài viết |
| I | 12 | Tìm kiếm toàn văn nâng cao (Full-text Search) | `12.2` | Tìm kiếm trong file đính kèm PDF, Word |
| I | 12 | Tìm kiếm toàn văn nâng cao (Full-text Search) | `12.3` | Gợi ý từ khóa khi gõ |
| I | 12 | Tìm kiếm toàn văn nâng cao (Full-text Search) | `12.4` | Tìm gần đúng (fuzzy search), bỏ dấu tiếng Việt |
| I | 12 | Tìm kiếm toàn văn nâng cao (Full-text Search) | `12.5` | Lọc kết quả theo chuyên mục, thời gian, loại nội dung, tác giả |
| II | 1 | Quản lý khai báo | `1.1` | Xem danh sách các tham số/hạng mục khai báo |
| II | 1 | Quản lý khai báo | `1.2` | Thêm mới khai báo hệ thống/tin tức |
| II | 1 | Quản lý khai báo | `1.3` | Cập nhật/Sửa thông tin khai báo |
| II | 1 | Quản lý khai báo | `1.4` | Xóa các khai báo không còn sử dụng |
| II | 2 | Quản lý cây chuyên mục | `2.1` | Xem cây chuyên mục |
| II | 2 | Quản lý cây chuyên mục | `2.2` | Thêm mới chuyên mục |
| II | 2 | Quản lý cây chuyên mục | `2.3` | Sửa chuyên mục |
| II | 2 | Quản lý cây chuyên mục | `2.4` | Xóa cây chuyên mục |
| II | 2 | Quản lý cây chuyên mục | `2.5` | Thêm danh mục con |
| II | 2 | Quản lý cây chuyên mục | `2.6` | Tìm kiếm cây chuyên mục |
| II | 3 | Quản lý banner, liên kết | `3.1` | Xem danh sách banner, liên kết website |
| II | 3 | Quản lý banner, liên kết | `3.2` | Thêm mới banner/liên kết |
| II | 3 | Quản lý banner, liên kết | `3.3` | Sửa thông tin (hình ảnh, đường dẫn) banner/liên kết |
| II | 3 | Quản lý banner, liên kết | `3.4` | Xóa 1/Xóa nhiều banner, liên kết |
| II | 3 | Quản lý banner, liên kết | `3.5` | Bật/Tắt trạng thái hiển thị của banner/liên kết |
| II | 3 | Quản lý banner, liên kết | `3.6` | Cấu hình vị trí hiển thị banner trên giao diện |
| II | 4 | Loại nội dung tùy biến (Content Types) | `4.1` | Khai báo loại nội dung mới (Content Type) |
| II | 4 | Loại nội dung tùy biến (Content Types) | `4.2` | Định nghĩa các trường dữ liệu cho từng loại nội dung (văn bản, số, ngày, ảnh, file đính kèm, lựa chọn...) |
| II | 4 | Loại nội dung tùy biến (Content Types) | `4.3` | Cấu hình hiển thị, tìm kiếm, lọc theo từng trường tùy biến |
| II | 4 | Loại nội dung tùy biến (Content Types) | `4.4` | Cập nhật, xóa Loại nội dung khi không còn sử dụng |
| III | 1 | Quản lý ý kiến người đọc | `1.1` | Xem danh sách ý kiến/bình luận của người đọc |
| III | 1 | Quản lý ý kiến người đọc | `1.2` | Xem chi tiết ý kiến |
| III | 1 | Quản lý ý kiến người đọc | `1.3` | Duyệt/Bỏ duyệt ý kiến hiển thị lên trang |
| III | 1 | Quản lý ý kiến người đọc | `1.4` | Trả lời ý kiến người đọc |
| III | 1 | Quản lý ý kiến người đọc | `1.5` | Xóa 1/Xóa nhiều ý kiến |
| III | 1 | Quản lý ý kiến người đọc | `1.6` | Đánh dấu spam/Chặn tài khoản bình luận |
| III | 2 | Quản lý hỏi đáp | `2.1` | Xem danh sách hỏi đáp |
| III | 2 | Quản lý hỏi đáp | `2.2` | Sửa hỏi đáp |
| III | 2 | Quản lý hỏi đáp | `2.3` | Xóa 1 hỏi đáp |
| III | 2 | Quản lý hỏi đáp | `2.4` | Xóa nhiều hỏi đáp |
| III | 2 | Quản lý hỏi đáp | `2.5` | Chuyển đổi trạng thái hỏi đáp |
| III | 2 | Quản lý hỏi đáp | `2.6` | Trả lời hỏi đáp |
| III | 2 | Quản lý hỏi đáp | `2.7` | Sắp xếp danh sách hỏi đáp |
| III | 2 | Quản lý hỏi đáp | `2.8` | Tìm kiếm hỏi đáp |
| III | 3 | Quản lý thăm dò ý kiến | `3.1` | Xem danh sách các đợt thăm dò/trưng cầu ý kiến |
| III | 3 | Quản lý thăm dò ý kiến | `3.2` | Thêm mới câu hỏi thăm dò và các phương án trả lời |
| III | 3 | Quản lý thăm dò ý kiến | `3.3` | Cập nhật nội dung câu hỏi/phương án |
| III | 3 | Quản lý thăm dò ý kiến | `3.4` | Xóa đợt thăm dò ý kiến |
| III | 3 | Quản lý thăm dò ý kiến | `3.5` | Đóng/Mở đợt thăm dò ý kiến |
| III | 3 | Quản lý thăm dò ý kiến | `3.6` | Xem báo cáo kết quả/biểu đồ thống kê thăm dò ý kiến |
| III | 4 | Chức năng quản lý nhuận bút | `4.1` | Xem bảng kê nhuận bút theo tác giả/bài viết |
| III | 4 | Chức năng quản lý nhuận bút | `4.2` | Thiết lập định mức/hệ số nhuận bút theo loại bài viết |
| III | 4 | Chức năng quản lý nhuận bút | `4.3` | Chấm nhuận bút/Đánh giá hệ số cho từng bài viết |
| III | 4 | Chức năng quản lý nhuận bút | `4.4` | Lọc/Tìm kiếm bài viết để tính nhuận bút theo tháng/quý |
| III | 4 | Chức năng quản lý nhuận bút | `4.5` | Duyệt/Xác nhận thanh toán nhuận bút |
| III | 4 | Chức năng quản lý nhuận bút | `4.6` | Xuất excel báo cáo/bảng thanh toán nhuận bút |
| III | 5 | Quản lý tin thư | `5.1` | Xem danh sách email người dùng đăng ký nhận tin thư |
| III | 5 | Quản lý tin thư | `5.2` | Thêm mới/Xóa email khỏi danh sách nhận tin |
| III | 5 | Quản lý tin thư | `5.3` | Soạn thảo nội dung/Tạo mẫu tin thư mới |
| III | 5 | Quản lý tin thư | `5.4` | Cấu hình gửi tin thư tự động/thủ công đến danh sách đăng ký |
| III | 5 | Quản lý tin thư | `5.5` | Xem thống kê tỷ lệ gửi thành công của chiến dịch tin thư |
| IV | 1 | Lịch sử đăng nhập | `1.1` | Xem danh sách đăng nhập |
| IV | 1 | Lịch sử đăng nhập | `1.2` | Thống kê tương tác |
| IV | 1 | Lịch sử đăng nhập | `1.3` | Tìm kiếm lịch sử đăng nhập |
| IV | 2 | Quản lý danh mục phân quyền | `2.1` | Cập nhật phân quyền |
| IV | 2 | Quản lý danh mục phân quyền | `2.2` | Tìm kiếm tài khoản |
| IV | 2 | Quản lý danh mục phân quyền | `2.3` | Sắp xếp danh sách tài khoản |
| IV | 2 | Quản lý danh mục phân quyền | `2.4` | Quản lý phân quyền |
| IV | 2 | Quản lý danh mục phân quyền | `2.5` | Xem danh sách phân quyền |
| IV | 2 | Quản lý danh mục phân quyền | `2.6` | Thêm mới phân quyền |
| IV | 2 | Quản lý danh mục phân quyền | `2.7` | Sửa phân quyền |
| IV | 2 | Quản lý danh mục phân quyền | `2.8` | Xóa 1 phân quyền |
| IV | 2 | Quản lý danh mục phân quyền | `2.9` | Xóa nhiều phân quyền |
| IV | 2 | Quản lý danh mục phân quyền | `2.10` | Tìm kiếm phân quyền |
| IV | 2 | Quản lý danh mục phân quyền | `2.11` | Sắp xếp danh sách phân quyền |
| IV | 3 | Thêm mới, sửa, xóa người dùng | `3.1` | Xem danh sách tài khoản |
| IV | 3 | Thêm mới, sửa, xóa người dùng | `3.2` | Thêm mới tài khoản |
| IV | 3 | Thêm mới, sửa, xóa người dùng | `3.3` | Cập nhật tài khoản |
| IV | 3 | Thêm mới, sửa, xóa người dùng | `3.4` | Xóa 1 tài khoản |
| IV | 3 | Thêm mới, sửa, xóa người dùng | `3.5` | Xóa nhiều tài khoản |
| IV | 3 | Thêm mới, sửa, xóa người dùng | `3.6` | Khóa/mở khóa 1 tài khoản |
| IV | 3 | Thêm mới, sửa, xóa người dùng | `3.7` | Khóa/mở khóa nhiều tài khoản |
| IV | 3 | Thêm mới, sửa, xóa người dùng | `3.8` | Đổi mật khẩu tài khoản |
| IV | 4 | Quản lý log | `4.1` | Xem danh sách log |
| IV | 4 | Quản lý log | `4.2` | Xem chi tiết log |
| IV | 4 | Quản lý log | `4.3` | Lựa chọn số lượng bản ghi trên trang |
| IV | 4 | Quản lý log | `4.4` | Xuất excel danh sách log |
| IV | 5 | Tìm kiếm log | `5.1` | Nhập từ khóa, mật mã log |
| IV | 5 | Tìm kiếm log | `5.2` | Refresh danh sách log |
| IV | 6 | Tạo các tài khoản người dùng và phân quyền cho các tài khoản này với vai trò khác nhau: Phóng viên, Biên tập viên, Tổng biên tập… | `6.1` | Thêm mới tài khoản |
| IV | 6 | Tạo các tài khoản người dùng và phân quyền cho các tài khoản này với vai trò khác nhau: Phóng viên, Biên tập viên, Tổng biên tập… | `6.2` | Cập nhật tài khoản |
| IV | 6 | Tạo các tài khoản người dùng và phân quyền cho các tài khoản này với vai trò khác nhau: Phóng viên, Biên tập viên, Tổng biên tập… | `6.3` | Phân quyền tài khoản cho các vai trò |
| IV | 6 | Tạo các tài khoản người dùng và phân quyền cho các tài khoản này với vai trò khác nhau: Phóng viên, Biên tập viên, Tổng biên tập… | `6.4` | Xem danh sách tài khoản |
| IV | 6 | Tạo các tài khoản người dùng và phân quyền cho các tài khoản này với vai trò khác nhau: Phóng viên, Biên tập viên, Tổng biên tập… | `6.5` | Sắp xếp danh sách tài khoản |
| V | 1 | Quản lý cài đặt nâng cao | `1.1` | Bật/ tắt yêu cầu kiểm duyệt |
| V | 1 | Quản lý cài đặt nâng cao | `1.2` | Bật/ tắt ẩn tính năng quản trị ngay trên webiste |
| V | 1 | Quản lý cài đặt nâng cao | `1.3` | Bật/ tắt không hỏi khi rời trang chỉnh sửa |
| V | 1 | Quản lý cài đặt nâng cao | `1.4` | Bật/ tắt khóa không cho copy nội dung |
| V | 1 | Quản lý cài đặt nâng cao | `1.5` | Bật/ tắt Admin time out |
| V | 1 | Quản lý cài đặt nâng cao | `1.6` | Bật/ tắt không hỏi khi rời trang chỉnh sửa |
| V | 1 | Quản lý cài đặt nâng cao | `1.7` | Tự động duyệt bài đẩy lên |
| V | 1 | Quản lý cài đặt nâng cao | `1.8` | Bật/ tắt kiểm duyệt bình luận |
| V | 1 | Quản lý cài đặt nâng cao | `1.9` | Bật/ tắt cố định khung webiste |
| V | 1 | Quản lý cài đặt nâng cao | `1.10` | Bật/ tắt có nút lên đầu trang |
| V | 2 | Quản lý cấu hình hệ thống | `2.1` | Xem cấu hình hệ thống |
| V | 2 | Quản lý cấu hình hệ thống | `2.2` | Cấu hình tiêu đề website |
| V | 2 | Quản lý cấu hình hệ thống | `2.3` | Cấu hình nội dung chân trang |
| V | 2 | Quản lý cấu hình hệ thống | `2.4` | Cấu hình đơn vị chủ quản |
| V | 2 | Quản lý cấu hình hệ thống | `2.5` | Cấu hình điều khoản sử dụng |
| V | 2 | Quản lý cấu hình hệ thống | `2.6` | Cấu hình logo |
| V | 2 | Quản lý cấu hình hệ thống | `2.7` | Cấu hình logo khác |
| V | 2 | Quản lý cấu hình hệ thống | `2.8` | Cấu hình favicon |
| V | 2 | Quản lý cấu hình hệ thống | `2.9` | Cấu hình banner |
| V | 2 | Quản lý cấu hình hệ thống | `2.10` | Cấu hình ảnh đại diện bài viết |
| V | 3 | Quản trị Liên hệ | `3.1` | Xem danh sách liên hệ |
| V | 3 | Quản trị Liên hệ | `3.2` | Xóa liên hệ |
| V | 3 | Quản trị Liên hệ | `3.3` | Phản hồi liên hệ |
| V | 3 | Quản trị Liên hệ | `3.4` | Tìm kiếm liên hệ |
| V | 3 | Quản trị Liên hệ | `3.5` | Xuất excel danh sách liên hệ |
| V | 4 | Quản trị Thông báo | `4.1` | Xem danh sách thông báo |
| V | 4 | Quản trị Thông báo | `4.2` | Xóa 1 thông báo |
| V | 4 | Quản trị Thông báo | `4.3` | Xóa nhiều thông báo |
| V | 4 | Quản trị Thông báo | `4.4` | Tìm kiếm thông báo |
| VI | 1 | Quản lý sao lưu giao diện | `1.1` | Xem danh sách sao lưu giao diện |
| VI | 1 | Quản lý sao lưu giao diện | `1.2` | Thêm mới sao lưu giao diện |
| VI | 1 | Quản lý sao lưu giao diện | `1.3` | Khôi phục giao diện sao lưu |
| VI | 1 | Quản lý sao lưu giao diện | `1.4` | Xóa 1 sao lưu giao diện |
| VI | 1 | Quản lý sao lưu giao diện | `1.5` | Xóa nhiều sao lưu giao diện |
| VI | 1 | Quản lý sao lưu giao diện | `1.6` | Tìm kiếm giao diện sao lưu |
| VI | 1 | Quản lý sao lưu giao diện | `1.7` | Lựa chọn số lượng bản ghi trên trang |
| VI | 1 | Quản lý sao lưu giao diện | `1.8` | Sắp xếp danh sách sao lưu giao diện |
| VI | 2 | Tăng giảm font chữ | `-` | Tăng kích thước font chữ nội dung bài viết |
| VI | 2 | Tăng giảm font chữ | `-` | Giảm kích thước font chữ nội dung bài viết |
| VI | 3 | Tăng giảm độ tương phản chữ trong bài viết | `3.1` | Tăng/giảm độ tương phản (đổi màu nền và màu chữ) trong bài viết |
| VI | 3 | Tăng giảm độ tương phản chữ trong bài viết | `3.2` | Khôi phục thiết lập hiển thị giao diện về mặc định |
| VI | 4 | Quản lý bảng dữ liệu | `4.1` | Xem danh sách các bảng dữ liệu trên hệ thống |
| VI | 4 | Quản lý bảng dữ liệu | `4.2` | Thêm mới bảng dữ liệu vào giao diện trang/bài viết |
| VI | 4 | Quản lý bảng dữ liệu | `4.3` | Chỉnh sửa cấu trúc (thêm/sửa/xóa dòng, cột) của bảng |
| VI | 4 | Quản lý bảng dữ liệu | `4.4` | Tùy chỉnh định dạng hiển thị bảng (màu sắc, viền bảng) |
| VI | 4 | Quản lý bảng dữ liệu | `4.5` | Xóa bảng dữ liệu |
| VI | 5 | Cấu hình tiêu đề website | `5.1` | Xem thông tin cấu hình tiêu đề hiện tại |
| VI | 5 | Cấu hình tiêu đề website | `5.2` | Cấu hình/Cập nhật tiêu đề chính của website |
| VI | 5 | Cấu hình tiêu đề website | `5.3` | Cấu hình tiêu đề rút gọn website |
| VI | 6 | Cấu hình thông tin liên hệ | `6.1` | Cấu hình/Cập nhật thông tin cơ quan (Địa chỉ, SĐT, Email, Fax...) hiển thị ở chân trang |
| VI | 6 | Cấu hình thông tin liên hệ | `6.2` | Cấu hình hiển thị bản đồ (Google Maps) liên hệ |
| VI | 6 | Cấu hình thông tin liên hệ | `6.3` | Xem danh sách các tin liên hệ do người dùng gửi đến |
| VI | 6 | Cấu hình thông tin liên hệ | `6.4` | Duyệt/Trả lời các thông tin liên hệ của người dùng |
| VI | 6 | Cấu hình thông tin liên hệ | `6.5` | Xóa thông tin liên hệ không hợp lệ |
| VII | 1 | In bài viết | `1.1` | Xem trước nội dung cần in |
| VII | 1 | In bài viết | `1.2` | In bài viết hiển thị trên trang chủ/chi tiết bài |
| VII | 2 | Bản nháp khi tài khoản người dùng viết bài thì chỉ
tài khoản đó nhìn thấy bài viết | `2.1` | Thêm mới bài viết (Lưu bản nháp - chỉ tác giả xem được) |
| VII | 2 | Bản nháp khi tài khoản người dùng viết bài thì chỉ
tài khoản đó nhìn thấy bài viết | `2.2` | Chỉnh sửa thông tin bài viết đang lưu nháp |
| VII | 2 | Bản nháp khi tài khoản người dùng viết bài thì chỉ
tài khoản đó nhìn thấy bài viết | `2.3` | Gửi bài viết nháp lên cấp quản lý để chờ duyệt |
| VII | 3 | Quản trị bài viết theo chuyên mục | `3.1` | Phân loại/Gán chuyên mục (một hoặc nhiều) cho bài viết |
| VII | 3 | Quản trị bài viết theo chuyên mục | `3.2` | Sửa đổi, cập nhật chuyên mục của bài viết |
| VII | 3 | Quản trị bài viết theo chuyên mục | `3.3` | Tìm kiếm/Lọc danh sách bài viết theo chuyên mục |
| VII | 3 | Quản trị bài viết theo chuyên mục | `3.4` | Lọc báo cáo thống kê bài viết theo chuyên mục |
| VII | 4 | Đính kèm tệp vào bài viết | `4.1` | Upload và đính kèm Thư viện ảnh vào bài |
| VII | 4 | Đính kèm tệp vào bài viết | `4.2` | Upload và đính kèm Video clip vào bài |
| VII | 4 | Đính kèm tệp vào bài viết | `4.3` | Đính kèm các tệp văn bản, tài liệu liên quan |
| VII | 5 | Kiểm duyệt bài viết | `5.1` | Cấu hình bật/tắt yêu cầu kiểm duyệt hệ thống |
| VII | 5 | Kiểm duyệt bài viết | `5.2` | Xem danh sách bài viết đang chờ duyệt |
| VII | 5 | Kiểm duyệt bài viết | `5.3` | Trả lại bài viết không đạt yêu cầu cho tác giả/người gửi |
| VII | 5 | Kiểm duyệt bài viết | `5.4` | Xem danh sách bài viết bị trả lại |
| VII | 5 | Kiểm duyệt bài viết | `5.5` | Xuất bản (Duyệt) hoặc gỡ bài viết khỏi hệ thống |
| VII | 6 | Bộ xử lý quy trình nghiệp vụ (Workflow Engine) | `6.1` | Khai báo quy trình phê duyệt mới (số cấp, vai trò từng cấp) |
| VII | 6 | Bộ xử lý quy trình nghiệp vụ (Workflow Engine) | `6.2` | Gán quy trình phê duyệt cho từng loại nội dung/chuyên mục |
| VII | 6 | Bộ xử lý quy trình nghiệp vụ (Workflow Engine) | `6.3` | Cấu hình điều kiện rẽ nhánh trong quy trình (theo loại bài, độ ưu tiên) |
| VII | 6 | Bộ xử lý quy trình nghiệp vụ (Workflow Engine) | `6.4` | Theo dõi tiến độ phê duyệt từng bài viết theo quy trình |
| VII | 6 | Bộ xử lý quy trình nghiệp vụ (Workflow Engine) | `6.5` | Lịch sử thao tác phê duyệt (ai duyệt, lúc nào, ý kiến gì) |
| VII | 7 | Lịch sử phiên bản (Version History) | `7.1` | Tự động lưu phiên bản khi bài viết/văn bản được chỉnh sửa |
| VII | 7 | Lịch sử phiên bản (Version History) | `7.2` | Xem danh sách phiên bản theo thời gian của một bài viết |
| VII | 7 | Lịch sử phiên bản (Version History) | `7.3` | So sánh nội dung giữa hai phiên bản |
| VII | 7 | Lịch sử phiên bản (Version History) | `7.4` | Phục hồi bài viết về một phiên bản trước đó |
| VII | 7 | Lịch sử phiên bản (Version History) | `7.5` | Ghi chú lý do thay đổi cho từng phiên bản |
| VIII | 1 | Quản lý chỉ số thống kê | `1.1` | Xem thống kê tổng quan (số lượng truy cập, bài viết, thành viên) |
| VIII | 1 | Quản lý chỉ số thống kê | `1.2` | Lọc báo cáo thống kê theo thời gian (từ ngày... đến ngày...) |
| VIII | 1 | Quản lý chỉ số thống kê | `1.3` | Xem thống kê lượt xem theo bài viết/danh mục |
| VIII | 1 | Quản lý chỉ số thống kê | `1.4` | Xem thống kê số lượng tin bài đăng tải theo tác giả |
| VIII | 1 | Quản lý chỉ số thống kê | `1.5` | Xuất excel/pdf các báo cáo thống kê |
| VIII | 2 | Quản lý thống kê bài viết | `2.1` | Xem báo cáo thống kê bài viết |
| VIII | 2 | Quản lý thống kê bài viết | `2.2` | Xuất excel báo cáo thống kê bài viết |
| VIII | 2 | Quản lý thống kê bài viết | `2.3` | Tìm kiếm báo cáo thống kê bài viết |
| VIII | 2 | Quản lý thống kê bài viết | `2.4` | Lọc xem các loại bài viết theo: Người tạo, ngày viết, ngày xuất bản, chuyên mục, tác giả, loại) |
| VIII | 3 | Quản lý báo cáo bài viết tổng hợp | `3.1` | Xem báo cáo bài viết tổng hợp |
| VIII | 3 | Quản lý báo cáo bài viết tổng hợp | `3.2` | Xuất excel báo cáo bài viết tổng hợp |
| VIII | 3 | Quản lý báo cáo bài viết tổng hợp | `3.3` | Tìm kiếm báo cáo bài viết tổng hợp |
| VIII | 4 | Quản lý báo cáo bài viết đẩy lên | `4.1` | Xem báo cáo bài viết đẩy lên |
| VIII | 4 | Quản lý báo cáo bài viết đẩy lên | `4.2` | Xuất excel báo cáo bài viết đẩy lên |
| VIII | 4 | Quản lý báo cáo bài viết đẩy lên | `4.3` | Tìm kiếm báo cáo bài viết đẩy lên |
| VIII | 5 | Quản lý báo cáo bài viết theo tác giả | `5.1` | Xem báo cáo bài viết theo tác giả |
| VIII | 5 | Quản lý báo cáo bài viết theo tác giả | `5.2` | Xuất excel báo cáo bài viết theo tác giả |
| VIII | 5 | Quản lý báo cáo bài viết theo tác giả | `5.3` | Tìm kiếm báo cáo bài viết theo tác giả |
| VIII | 6 | Quản lý báo cáo lượt xem chi tiết | `6.1` | Xem báo cáo thống kê lượt xem theo bài viết |
| VIII | 6 | Quản lý báo cáo lượt xem chi tiết | `6.2` | Xuất excel báo cáo thống kê lượt xem theo bài viết |
| VIII | 6 | Quản lý báo cáo lượt xem chi tiết | `6.3` | Tìm kiếm báo cáo thống kê lượt xem theo bài viết |
| VIII | 6 | Quản lý báo cáo lượt xem chi tiết | `6.4` | Xem báo cáo thống kê lượt xem theo danh mục |
| VIII | 6 | Quản lý báo cáo lượt xem chi tiết | `6.5` | Xuất excel báo cáo thống kê lượt xem theo danh mục |
| VIII | 6 | Quản lý báo cáo lượt xem chi tiết | `6.6` | Tìm kiếm báo cáo thống kê lượt xem theo danh mục |
| VIII | 7 | Quản lý báo cáo thống kê theo loại bài viết | `7.1` | Xem báo cáo thống kê theo loại bài viết |
| VIII | 7 | Quản lý báo cáo thống kê theo loại bài viết | `7.2` | Xuất excel báo cáo thống kê theo loại bài viết |
| VIII | 7 | Quản lý báo cáo thống kê theo loại bài viết | `7.3` | Tìm kiếm báo cáo thống kê theo loại bài viết |
| VIII | 8 | Quản lý thống kê số lượng đăng bài theo tác giả | `8.1` | Xem báo cáo thống kê số lượng đăng theo tác giả |
| VIII | 8 | Quản lý thống kê số lượng đăng bài theo tác giả | `8.2` | Xuất excel báo cáo thống kê số lượng đăng theo tác giả |
| VIII | 8 | Quản lý thống kê số lượng đăng bài theo tác giả | `8.3` | Tìm kiếm báo cáo thống kê số lượng đăng theo tác giả |
| VIII | 9 | Thống kê truy cập | `9.1` | Xem báo cáo thống kê truy cập |
| VIII | 9 | Thống kê truy cập | `9.2` | Xuất excel báo cáo thống kê truy cập |
| VIII | 9 | Thống kê truy cập | `9.3` | Tìm kiếm báo cáo thống kê truy cập |
| IX | 1 | Thời gian lưu trữ dữ liệu: Theo thời gian sử dụng của gói dịch vụ | - | *(Thông số / Cấu hình)* |
| IX | 2 | Dung lượng lưu trữ: 5GB | - | *(Thông số / Cấu hình)* |
| X | 1 | Soạn thảo đề trên web | `1.1` | Tạo mới đề thi/kiểm tra/ôn luyện |
| X | 1 | Soạn thảo đề trên web | `1.2` | Soạn câu hỏi với công thức Toán, hình vẽ, bảng biểu |
| X | 1 | Soạn thảo đề trên web | `1.3` | Đính kèm audio, video, hình ảnh vào câu hỏi |
| X | 1 | Soạn thảo đề trên web | `1.4` | Soạn câu hỏi trắc nghiệm một đáp án |
| X | 1 | Soạn thảo đề trên web | `1.5` | Soạn câu hỏi trắc nghiệm nhiều đáp án |
| X | 1 | Soạn thảo đề trên web | `1.6` | Soạn câu hỏi đúng/sai |
| X | 1 | Soạn thảo đề trên web | `1.7` | Soạn câu hỏi điền khuyết |
| X | 1 | Soạn thảo đề trên web | `1.8` | Soạn câu hỏi ghép cặp |
| X | 1 | Soạn thảo đề trên web | `1.9` | Soạn câu hỏi kéo thả |
| X | 1 | Soạn thảo đề trên web | `1.10` | Soạn câu hỏi sắp xếp |
| X | 1 | Soạn thảo đề trên web | `1.11` | Soạn câu hỏi tự luận |
| X | 1 | Soạn thảo đề trên web | `1.12` | Khai báo đáp án đúng, điểm số, lời giải cho từng câu |
| X | 1 | Soạn thảo đề trên web | `1.13` | Xem trước (preview) đề trước khi xuất bản |
| X | 1 | Soạn thảo đề trên web | `1.14` | Lưu nháp đề |
| X | 1 | Soạn thảo đề trên web | `1.15` | Xuất bản đề vào ngân hàng đề |
| X | 2 | Nhập đề từ file | `2.1` | Tải file đề lên hệ thống |
| X | 2 | Nhập đề từ file | `2.2` | Hệ thống tự động phân tích nội dung và tạo đề |
| X | 2 | Nhập đề từ file | `2.3` | Hiển thị kết quả nhận diện để giáo viên rà soát |
| X | 2 | Nhập đề từ file | `2.4` | Chỉnh sửa câu hỏi, đáp án sau khi nhập |
| X | 2 | Nhập đề từ file | `2.5` | Lưu đề vào ngân hàng đề |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.1` | Ngân hàng câu hỏi/đề cấp cá nhân giáo viên |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.2` | Ngân hàng câu hỏi/đề cấp tổ–bộ môn–trường |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.3` | Phân loại câu hỏi theo môn học, khối lớp |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.4` | Phân loại câu hỏi theo chương, bài, chủ đề |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.5` | Phân loại câu hỏi theo mức độ |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.6` | Gắn tags tùy chọn cho câu hỏi/đề |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.7` | Tìm kiếm câu hỏi/đề trong ngân hàng |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.8` | Lọc nâng cao theo nhiều tiêu chí |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.9` | Sao chép câu hỏi/đề giữa các ngân hàng |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.10` | Di chuyển câu hỏi/đề giữa các ngân hàng |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.11` | Sinh nhiều mã đề từ một đề gốc |
| X | 3 | Ngân hàng câu hỏi và đề thi | `3.12` | Cấu hình đảo thứ tự câu, đảo thứ tự đáp án |
| X | 4 | Làm bài trên máy | `4.1` | Học sinh truy cập vào bài thi/bài luyện tập được giao |
| X | 4 | Làm bài trên máy | `4.2` | Hiển thị đếm ngược thời gian làm bài |
| X | 4 | Làm bài trên máy | `4.3` | Tự lưu bài làm định kỳ chống mất bài khi rớt mạng |
| X | 4 | Làm bài trên máy | `4.4` | Hiển thị thứ tự câu, đáp án theo cấu hình |
| X | 4 | Làm bài trên máy | `4.5` | Đánh dấu câu cần xem lại |
| X | 4 | Làm bài trên máy | `4.6` | Nộp bài và xem kết quả tức thì |
| X | 4 | Làm bài trên máy | `4.7` | Giao diện responsive trên PC, laptop, máy tính bảng, điện thoại |
| X | 4 | Làm bài trên máy | `4.8` | Xuất đề ra file để học sinh tải về làm khi không có kết nối |
| X | 4 | Làm bài trên máy | `4.9` | Xuất kết quả làm bài để nộp lại cho giáo viên |
| X | 4 | Làm bài trên máy | `4.10` | Xuất kết quả kèm đáp án để học sinh đối chiếu (đối với đề luyện tập) |
| XI | 1 | Thiết lập cấu hình thời khóa biểu | `1.1` | Khai báo năm học, học kỳ áp dụng thời khóa biểu |
| XI | 1 | Thiết lập cấu hình thời khóa biểu | `1.2` | Cấu hình số tiết/buổi học trong ngày |
| XI | 1 | Thiết lập cấu hình thời khóa biểu | `1.3` | Cấu hình các ngày học trong tuần |
| XI | 1 | Thiết lập cấu hình thời khóa biểu | `1.4` | Khai báo danh mục phòng học, cơ sở vật chất |
| XI | 1 | Thiết lập cấu hình thời khóa biểu | `1.5` | Khai báo tổ/nhóm chuyên môn và phân công giáo viên |
| XI | 2 | Quản lý dữ liệu đầu vào | `2.1` | Nhập danh sách lớp học theo khối và năm học |
| XI | 2 | Quản lý dữ liệu đầu vào | `2.2` | Nhập danh sách môn học theo khối, số tiết/tuần |
| XI | 2 | Quản lý dữ liệu đầu vào | `2.3` | Nhập danh sách giáo viên và phân công môn dạy |
| XI | 2 | Quản lý dữ liệu đầu vào | `2.4` | Khai báo ràng buộc giáo viên (tiết rảnh, không dạy buổi/ngày) |
| XI | 2 | Quản lý dữ liệu đầu vào | `2.5` | Khai báo ràng buộc phòng học (phòng chuyên dụng, công suất) |
| XI | 2 | Quản lý dữ liệu đầu vào | `2.6` | Nhập/cập nhật dữ liệu hàng loạt từ file Excel |
| XI | 3 | Tạo và xếp thời khóa biểu tự động | `3.1` | Chạy thuật toán xếp TKB tự động dựa trên dữ liệu và ràng buộc đã khai báo |
| XI | 3 | Tạo và xếp thời khóa biểu tự động | `3.2` | Xem kết quả xếp TKB sau khi hệ thống sinh tự động |
| XI | 3 | Tạo và xếp thời khóa biểu tự động | `3.3` | Phát hiện và hiển thị xung đột (giáo viên/phòng trùng tiết) |
| XI | 3 | Tạo và xếp thời khóa biểu tự động | `3.4` | Gợi ý phương án giải quyết xung đột |
| XI | 3 | Tạo và xếp thời khóa biểu tự động | `3.5` | Lưu và đặt tên phiên bản thời khóa biểu |
| XI | 4 | Chỉnh sửa thời khóa biểu thủ công | `4.1` | Kéo thả tiết học giữa các ô trong lưới TKB |
| XI | 4 | Chỉnh sửa thời khóa biểu thủ công | `4.2` | Hoán đổi tiết học giữa hai ô trong cùng hoặc khác lớp |
| XI | 4 | Chỉnh sửa thời khóa biểu thủ công | `4.3` | Thêm/xóa tiết học thủ công |
| XI | 4 | Chỉnh sửa thời khóa biểu thủ công | `4.4` | Cảnh báo xung đột tức thời khi chỉnh sửa thủ công |
| XI | 4 | Chỉnh sửa thời khóa biểu thủ công | `4.5` | Lưu lịch sử chỉnh sửa và hoàn tác (undo) |
| XI | 5 | Quản lý phiên bản thời khóa biểu | `5.1` | Xem danh sách các phiên bản TKB đã lưu |
| XI | 5 | Quản lý phiên bản thời khóa biểu | `5.2` | So sánh nội dung giữa hai phiên bản TKB |
| XI | 5 | Quản lý phiên bản thời khóa biểu | `5.3` | Phục hồi về phiên bản TKB trước đó |
| XI | 5 | Quản lý phiên bản thời khóa biểu | `5.4` | Kích hoạt/áp dụng phiên bản TKB chính thức |
| XI | 5 | Quản lý phiên bản thời khóa biểu | `5.5` | Xóa phiên bản TKB không còn sử dụng |
| XI | 6 | Hiển thị và tra cứu thời khóa biểu | `6.1` | Xem TKB theo lớp học |
| XI | 6 | Hiển thị và tra cứu thời khóa biểu | `6.2` | Xem TKB theo giáo viên |
| XI | 6 | Hiển thị và tra cứu thời khóa biểu | `6.3` | Xem TKB theo phòng học |
| XI | 6 | Hiển thị và tra cứu thời khóa biểu | `6.4` | Lọc và tìm kiếm TKB theo nhiều tiêu chí (tuần, lớp, môn, giáo viên) |
| XI | 6 | Hiển thị và tra cứu thời khóa biểu | `6.5` | Giao diện lưới trực quan, hỗ trợ cuộn và phóng to |
| XI | 7 | Xuất và phân phối thời khóa biểu | `7.1` | Xuất TKB toàn trường ra file Excel |
| XI | 7 | Xuất và phân phối thời khóa biểu | `7.2` | Xuất TKB theo từng lớp/giáo viên/phòng ra file PDF |
| XI | 7 | Xuất và phân phối thời khóa biểu | `7.3` | In TKB trực tiếp từ hệ thống |
| XI | 7 | Xuất và phân phối thời khóa biểu | `7.4` | Công bố TKB lên cổng thông tin để giáo viên, học sinh tra cứu |
| XI | 7 | Xuất và phân phối thời khóa biểu | `7.5` | Gửi thông báo TKB đến giáo viên qua hệ thống |
