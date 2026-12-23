# Blueprint đợt 5 — học liệu, portal, người dân (23/12/2026)

STT 31–37, 69–71, 90, 91, 97–101. Tự duyệt theo lệnh QA («phần cần review thì tự approve luôn»).

Tổng: 94 case · P0 25 · P1 43 · P2 25 · P3 1

| PREFIX | Sheet | Số case |
|---|---|---|
| HLK | Kho tài liệu và số hóa | 21 |
| HLN | Liên kết và học liệu tỉnh | 9 |
| HLT | Trang tin và thông báo | 15 |
| HLS | Sở - học liệu và mẫu | 17 |
| HLC | Dân - xem và tra cứu | 13 |
| HLH | Dân - học và kết quả | 19 |

## Cây STT × nhánh kỹ thuật


### STT 31
- **STT 31 Kho tài liệu › [EP] Happy path**
  - HLK_01 (P0) Ban giám đốc tải lên, phân loại và mở lại tài liệu học tập
  - HLK_02 (P0) Cán bộ Trung tâm tải lên, phân loại và mở lại tài liệu học tập
- **STT 31 Kho tài liệu › [EP] Tìm kiếm**
  - HLK_03 (P1) Tìm tài liệu theo tên, lĩnh vực và ngôn ngữ
  - HLK_04 (P1) Tìm tài liệu theo nội dung trong file
- **STT 31 Kho tài liệu › [ST] Phạm vi và đường dẫn cố định**
  - HLK_05 (P1) Đường dẫn tài liệu không đổi sau khi sửa tên và phân loại
  - HLK_06 (P0) Đổi phạm vi Nội bộ sang Công khai thì người chưa đăng nhập mới xem được
- **STT 31 Kho tài liệu › [EG] Dữ liệu thiếu và xóa**
  - HLK_07 (P2) Lưu tài liệu không chọn file xử lý đúng theo dấu bắt buộc trên form
  - HLK_08 (P2) Đường dẫn cố định trả tệp mới khi thay tệp và trả 404/410 khi tài liệu bị xóa
- **STT 31 Kho tài liệu › [AUTHZ] Vai trò**
  - HLK_09 (P1) Cán bộ thôn không tải được tài liệu vào kho Trung tâm

### STT 32
- **STT 32 Số hóa › [EP] Happy path và dạng đầu vào**
  - HLK_10 (P0) Ban giám đốc số hóa bản quét tiếng Việt và tìm được theo nội dung
  - HLK_11 (P0) Cán bộ Trung tâm số hóa bản quét tiếng Việt và tìm được theo nội dung
  - HLK_12 (P1) Chụp tài liệu bằng camera thiết bị và lưu vào kho
  - HLK_13 (P2) Ảnh JPG nhiều dấu tiếng Việt tìm được theo cụm ở cuối trang
- **STT 32 Số hóa › [EG] File lỗi và ảnh khó đọc**
  - HLK_14 (P2) Tải tệp: từ chối tệp thực thi và tệp quá dung lượng; file hỏng đổi đuôi .pdf không được báo là đọc được
  - HLK_15 (P3) Ảnh chụp mờ vẫn lưu được và xem lại đúng ảnh

### STT 33
- **STT 33 Tỉ lệ số hóa › [EP] Happy path**
  - HLK_16 (P0) Thêm vào danh mục, đánh dấu đã số hóa và tỉ lệ theo tài liệu cập nhật
- **STT 33 Tỉ lệ số hóa › [DT] Cách tính**
  - HLK_17 (P1) Bỏ đánh dấu số hóa thì số đã số hóa giảm lại
  - HLK_18 (P1) Lớp có thêm tài liệu số được tính vào tỉ lệ theo lớp học
  - HLK_19 (P1) Trạng thái đạt/chưa đạt khớp ngưỡng của nhóm xã
- **STT 33 Tỉ lệ số hóa › [EG] Thiếu file**
  - HLK_20 (P2) Ghi nhận khi đánh dấu đã số hóa cho tài liệu chưa có file
- **STT 33 Tỉ lệ số hóa › [AUTHZ] Vai trò**
  - HLK_21 (P2) Ghi nhận quyền của cán bộ Trung tâm trên danh mục số hóa

### STT 34
- **STT 34 Liên kết nguồn chính thống › [EP] Happy path**
  - HLN_01 (P0) Tạo liên kết tài liệu nguồn chính thống và gắn vào lớp
- **STT 34 Liên kết nguồn chính thống › [EG] Sửa, gỡ và URL sai**
  - HLN_02 (P2) Sửa URL của liên kết thì lớp mở URL mới
  - HLN_03 (P2) Gỡ liên kết khỏi lớp
  - HLN_04 (P2) Không lưu liên kết có URL sai định dạng

### STT 35
- **STT 35 Học liệu dùng chung › [EP] Happy path**
  - HLN_05 (P0) Tra cứu học liệu tỉnh và chọn dùng trong lớp của Trung tâm
  - HLN_06 (P1) Lọc học liệu tỉnh theo lĩnh vực, chủ đề và ngôn ngữ
- **STT 35 Học liệu dùng chung › [ST] Phát hành và thu hồi**
  - HLN_07 (P1) Trung tâm không thấy học liệu Sở chưa phát hành
  - HLN_08 (P2) Ghi nhận học liệu đã gắn lớp khi Sở thu hồi
  - HLN_09 (P1) Người học trong lớp xem được học liệu tỉnh đã chọn

### STT 36
- **STT 36 Trang thông tin › [EP] Happy path**
  - HLT_01 (P0) Cập nhật giới thiệu, người quản trị và liên hệ rồi thấy trên portal
  - HLT_02 (P1) Cập nhật đội ngũ và hiển thị trên portal
- **STT 36 Trang thông tin › [CROSS-A] Số liệu tự cập nhật**
  - HLT_03 (P1) Danh mục khóa học tự cập nhật theo lĩnh vực và trạng thái
  - HLT_04 (P1) Tên khóa học trên nền tảng số đã triển khai trong năm tự vào danh sách
  - HLT_05 (P1) Ghi nhận số lượt người học trong năm học trên trang sau khi có người đi học
- **STT 36 Trang thông tin › [AUTHZ] Vai trò**
  - HLT_06 (P2) Ghi nhận quyền của cán bộ Trung tâm trên quản trị trang thông tin

### STT 37
- **STT 37 Tin, thông báo › [EP] Happy path**
  - HLT_07 (P0) Soạn, công bố tin hoạt động và thấy trên portal
  - HLT_08 (P0) Gửi thông báo tới một lớp, đúng người trong lớp nhận qua ứng dụng
  - HLT_09 (P1) Gửi thông báo tới một thôn, người thôn khác không nhận
- **STT 37 Tin, thông báo › [ST] Duyệt, sửa, gỡ**
  - HLT_10 (P1) Sửa bài đã công bố, portal giữ bản cũ khi bản mới chờ duyệt
  - HLT_11 (P1) Gỡ bài đã công bố thì portal không còn bài
- **STT 37 Tin, thông báo › [EG] Bỏ trống, âm thanh, đa kênh, nhắc lịch**
  - HLT_12 (P2) Không công bố được tin trống tiêu đề
  - HLT_13 (P1) Tạo tệp âm thanh từ thông báo để phát loa truyền thanh
  - HLT_14 (P2) Ghi nhận trạng thái gửi qua SMS, Zalo OA, Tammi OA
  - HLT_15 (P1) Người học được tự động nhắc lịch trước buổi học

### STT 69
- **STT 69 Học liệu toàn tỉnh › [EP] Happy path**
  - HLS_01 (P0) Sở biên soạn, kiểm duyệt và phát hành tài liệu dùng chung
  - HLS_02 (P1) Phát hành được video ngắn và tệp âm thanh
- **STT 69 Học liệu toàn tỉnh › [ST] Kiểm duyệt**
  - HLS_03 (P1) Ghi nhận luồng từ chối kiểm duyệt học liệu
  - HLS_04 (P2) Ghi nhận thu hồi học liệu đã phát hành
- **STT 69 Học liệu toàn tỉnh › [EG] Thiếu ngôn ngữ**
  - HLS_05 (P2) Không phát hành được học liệu chưa gắn ngôn ngữ
- **STT 69 Học liệu toàn tỉnh › [AUTHZ] Domain Sở**
  - HLS_06 (P0) Tài khoản Trung tâm không vào được kho biên soạn trên domain Sở

### STT 70
- **STT 70 Danh mục ngôn ngữ › [EP] Happy path**
  - HLS_07 (P0) Thêm ngôn ngữ và dùng được khi tạo học liệu
- **STT 70 Danh mục ngôn ngữ › [CROSS-A] Thống kê**
  - HLS_08 (P1) Số học liệu theo ngôn ngữ tăng, giảm theo học liệu của ngôn ngữ đó
- **STT 70 Danh mục ngôn ngữ › [ST] Sửa, xóa, trùng tên**
  - HLS_09 (P2) Đổi tên ngôn ngữ thì học liệu hiện tên mới
  - HLS_10 (P2) Xóa ngôn ngữ chưa có học liệu nào
  - HLS_11 (P1) Xóa ngôn ngữ đang có học liệu không làm hỏng học liệu
- **STT 70 Danh mục ngôn ngữ › [EG] Trùng tên**
  - HLS_12 (P2) Không thêm được ngôn ngữ trùng tên

### STT 71
- **STT 71 Mẫu của tỉnh › [EP] Happy path ba loại mẫu**
  - HLS_13 (P0) Ban hành kế hoạch mẫu và Trung tâm thấy được
  - HLS_14 (P1) Ban hành chuyên đề và Trung tâm thấy được
  - HLS_15 (P1) Ban hành mẫu lớp học và Trung tâm thấy được
- **STT 71 Mẫu của tỉnh › [ST] Thu hồi**
  - HLS_16 (P1) Thu hồi mẫu: Trung tâm không chọn được nữa, kế hoạch và lớp đã lập từ mẫu vẫn nguyên
- **STT 71 Mẫu của tỉnh › [EG] Bỏ trống**
  - HLS_17 (P2) Không ban hành được mẫu bỏ trống tên

### STT 90
- **STT 90 Trung tâm và khóa học › [EP] Happy path**
  - HLC_01 (P0) Người dân đăng nhập xem giới thiệu Trung tâm và chi tiết khóa học
  - HLC_02 (P0) Khách chưa đăng nhập tìm và xem được khóa học đã công bố
- **STT 90 Trung tâm và khóa học › [EP] Lọc và tìm**
  - HLC_03 (P1) Lọc khóa học theo lĩnh vực, hình thức và điểm học
  - HLC_04 (P2) Từ khóa không khớp cho kết quả rỗng
- **STT 90 Trung tâm và khóa học › [EG] Chưa công bố**
  - HLC_05 (P1) Lớp chưa công bố không hiện trên portal

### STT 91
- **STT 91 Tin và thông báo › [EP] Happy path**
  - HLC_06 (P0) Người dân xem tin hoạt động, thông báo mở lớp và thông báo của lớp mình
- **STT 91 Tin và thông báo › [DT] Phạm vi người nhận**
  - HLC_07 (P0) Khách chưa đăng nhập xem tin công khai nhưng không xem được thông báo gửi riêng lớp
  - HLC_08 (P1) Người được duyệt vào lớp thấy thông báo của lớp, người bị từ chối không thấy
  - HLC_09 (P1) Bài nháp chưa công bố không hiện cho người dân

### STT 98
- **STT 98 Tra cứu tài liệu › [EP] Happy path**
  - HLC_10 (P0) Người dân tìm, xem và tải tài liệu công khai
- **STT 98 Tra cứu tài liệu › [EP] Lọc**
  - HLC_11 (P1) Lọc tài liệu theo lĩnh vực, khóa học và ngôn ngữ
- **STT 98 Tra cứu tài liệu › [AUTHZ] Tài liệu nội bộ**
  - HLC_12 (P0) Người dân không tìm và không mở được tài liệu nội bộ
  - HLC_13 (P2) Khách chưa đăng nhập tra cứu được tài liệu công khai

### STT 97
- **STT 97 Khóa tự học › [EP] Happy path**
  - HLH_01 (P0) Người dân học lần lượt video, bài đọc, âm thanh và tiến độ được lưu
- **STT 97 Khóa tự học › [ST] Tiến độ, ngôn ngữ, xem lại**
  - HLH_02 (P1) Tiến độ học dở dang được giữ và Trung tâm thấy được
- **STT 97 Khóa tự học › [DT] Ngôn ngữ**
  - HLH_03 (P1) Chọn học bằng tiếng dân tộc ở bài có bản tiếng dân tộc
- **STT 97 Khóa tự học › [ST] Xem lại bản ghi**
  - HLH_04 (P1) Người học xem lại bản ghi buổi học của lớp mình
- **STT 97 Khóa tự học › [EG] Chưa công bố**
  - HLH_05 (P2) Khóa tự học chưa công bố không hiện cho người dân

### STT 99
- **STT 99 Kiểm tra cuối khóa › [EP] Happy path**
  - HLH_06 (P0) Làm đúng bài kiểm tra và xem kết quả hoàn thành khóa
- **STT 99 Kiểm tra cuối khóa › [DT] Điều kiện hoàn thành**
  - HLH_07 (P1) Đủ buổi nhưng trả lời sai 1 câu thì chưa hoàn thành
  - HLH_08 (P1) Đúng 2/2 nhưng không tham dự buổi nào thì chưa hoàn thành
  - HLH_09 (P1) Người không ghi danh lớp không làm được bài kiểm tra
- **STT 99 Kiểm tra cuối khóa › [ST] Làm lại**
  - HLH_10 (P2) Ghi nhận việc làm lại bài kiểm tra sau khi chưa đạt

### STT 100
- **STT 100 Chứng nhận và lịch sử › [EP] Happy path**
  - HLH_11 (P0) Người dân xem và tải giấy chứng nhận điện tử
  - HLH_12 (P1) Danh sách khóa đã tham gia hiện đúng các lớp của mình kèm thời gian
- **STT 100 Chứng nhận và lịch sử › [DT] Điều kiện và phạm vi**
  - HLH_13 (P1) Người chưa hoàn thành không có giấy chứng nhận
- **STT 100 Chứng nhận và lịch sử › [AUTHZ] Lane security**
  - HLH_14 (P1) Đổi URL sang giấy chứng nhận của người khác — chỉ chạy khi gọi tên lane security

### STT 101
- **STT 101 Đánh giá khóa học › [EP] Happy path**
  - HLH_15 (P0) Đánh giá khóa học sau khi kết thúc và Trung tâm thấy tổng hợp
- **STT 101 Đánh giá khóa học › [ST] Thời điểm và lặp lại**
  - HLH_16 (P1) Chưa đánh giá được khi khóa học chưa kết thúc
  - HLH_17 (P2) Đánh giá lần hai theo đúng UI, đánh giá đã lưu vào tổng hợp
- **STT 101 Đánh giá khóa học › [EG] Bỏ trống**
  - HLH_18 (P2) Gửi đánh giá để trống xử lý đúng theo dấu bắt buộc trên form
- **STT 101 Đánh giá khóa học › [AUTHZ] Quyền**
  - HLH_19 (P1) Người không học lớp đó không đánh giá được

## Bảng happy path

| STT | Vai trò | Case |
|---|---|---|
| 31 | Ban giám đốc | HLK_01 |
| 31 | Cán bộ Trung tâm | HLK_02 |
| 32 | Ban giám đốc | HLK_10 |
| 32 | Cán bộ Trung tâm | HLK_11 |
| 33 | Ban giám đốc | HLK_16 |
| 34 | Ban giám đốc | HLN_01 |
| 35 | Ban giám đốc | HLN_05 |
| 36 | Ban giám đốc | HLT_01 |
| 37 | Ban giám đốc | HLT_07, HLT_08 |
| 69 | Cán bộ Sở | HLS_01 |
| 70 | Cán bộ Sở | HLS_07 |
| 71 | Cán bộ Sở | HLS_13, HLS_14, HLS_15 |
| 90 | Người dân | HLC_01 |
| 90 | Khách chưa đăng nhập | HLC_02 |
| 91 | Người dân | HLC_06 |
| 98 | Người dân | HLC_10 |
| 97 | Người dân | HLH_01 |
| 99 | Người dân | HLH_06 |
| 100 | Người dân | HLH_11, HLH_12 |
| 101 | Người dân | HLH_15 |

- STT 91 «thông báo gửi tới thôn của mình»: phủ ở HLT_09.

## Trùng hành vi với phần đã phủ

- Lớp kết thúc / đã khóa không còn trên portal (STT 90): đã có LH_15, LH_16 đợt 1, không viết lại.
- Tạo lớp, ghi danh, điểm danh chỉ là bước dựng.
- STT 33 «cán bộ» và STT 36 «cán bộ»: chỉ ghi nhận quyền (Q-EL-45).

## Chỗ hở (xem questions_w5_20261223.md)

- Phạm vi «nội bộ» (W5-2). Đã chốt D-29: trường bắt buộc, định dạng, dung lượng lấy theo UI, chỉ nhận loại được phép, từ chối tệp thực thi, có giới hạn dung lượng (con số ghi số đo); thay tệp giữ đường dẫn, xóa thì 404/410.
- Công thức chỉ số 5 (W5-4). HLK_16 chỉ ghi nhận giá trị phần trăm ([ASSUMPTION] số đã số hóa / tổng tài liệu, không chấm công thức).
- STT 36 lệch D-24 về khóa đã kết thúc (W5-6).
- Số liệu portal là dữ liệu mẫu (D-14, D-30): HLT_05 chỉ ghi số đo, không chấm.
- Cấu hình và nơi kiểm kết quả SMS / Zalo OA / Tammi OA (W5-8, hỏi Dev); kiểm duyệt học liệu (W5-9); khóa tự học, kiểm tra (W5-12, W5-13).
- Đã chốt D-31: giờ nhắc lịch ghi số đo; đánh giá khóa học theo UI, chấm lưu được và vào tổng hợp STT 24; ngôn ngữ không trùng tên, xóa mục đang dùng không làm hỏng học liệu; thu hồi mẫu không mất dữ liệu đã lập.
- Ai duyệt tin, gỡ bài về đâu: Q-EL-06. Tài khoản: Q-EL-01. Tài khoản người dân, lớp đã khóa không xóa được: giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED (D-31).
- Dựng khóa tự học (STT 30), bài kiểm tra (STT 21), chứng nhận (STT 22) phụ thuộc chức năng thuộc đợt khác; không dựng được → Blocked.

## Not covered

- Biên dung lượng / định dạng file, số trang OCR, độ chính xác nhận dạng chữ: chưa có ngưỡng.
- Đúng biên ngưỡng chỉ số 5; xuất hồ sơ minh chứng (STT 42).
- Nhận thật tin SMS / Zalo OA / Tammi OA; phát trên loa truyền thanh thật.
- Nhiều xã cùng nhận học liệu / mẫu của Sở: hiện chỉ có một tenant Trung tâm (D-13).
- Lịch sử học tập qua nhiều năm: không tạo được dữ liệu năm trước.
- Vai giáo viên / cộng tác viên trên kho tài liệu (đối tượng danh mục không nêu).
- Tổng hợp đánh giá theo giáo viên, chuyên đề (STT 24); app mobile, học khi mất mạng.
- Bảo mật tấn công ngoài HLH_14; performance; mất mạng.
