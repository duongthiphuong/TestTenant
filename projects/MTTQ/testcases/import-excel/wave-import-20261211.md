# Wave chạy test import hồ sơ từ Excel

- Ngày chia wave: 2026-12-11
- Môi trường dự kiến: UAT https://ubmattran-caobang.ddns.net
- Bộ case: phan-3-testcase-20261211.md
- Mỗi case thuộc đúng một wave.
- Hồ sơ tạo ra mang tiền tố QA-AUTOTEST và dọn sau từng case.
- Wave sau chỉ chạy khi wave trước đã có kết quả hoặc đã ghi BLOCKED.
- Case [CHỐT], quan sát, chờ bảng BA câu 8: chạy để ghi nhận, chưa chấm đạt/không đạt.
- Wave W11 chứa case bảo mật. Manifest hiện tắt lane security, nên wave này chờ khi được yêu cầu chạy lane đó.
- Wave W10 tạo nhiều hồ sơ và file lớn. Chạy sau các wave chức năng.

| Wave | Nội dung | Số case | Điều kiện chạy |
|---|---|---|---|
| W0 | Tải mẫu và đối chiếu cấu trúc, không tạo hồ sơ | 6 | Chạy trước, không tạo hồ sơ |
| W1 | Smoke 15 case | 15 | Chạy sau W0 |
| W2 | Cấu trúc file, định dạng, dòng trống | 96 | Chạy sau W1 |
| W3 | Trường bắt buộc | 39 | Chạy sau W2 |
| W4 | Validate từng trường | 174 | Chạy sau W3 |
| W5 | Ngày tháng | 32 | Chạy sau W4 |
| W6 | Danh mục, map mã và bẫy | 327 | Chạy sau W5 |
| W7 | Đa giá trị và quy tắc theo tình trạng | 59 | Chạy sau W6 |
| W8 | Kết quả import và dữ liệu sau import | 34 | Chạy sau W7 |
| W9 | Trùng lặp, chỉ ghi nhận | 9 | Chạy sau W8; chỉ ghi nhận theo Q-MTTQ-107 |
| W10 | Quy mô và giới hạn | 21 | Chạy sau W9; dọn đủ hồ sơ quy mô |
| W11 | Phân quyền và bảo mật | 13 | Chờ yêu cầu chạy lane security |
| W12 | Giao diện, trình duyệt và tương thích file | 28 | Chạy sau W8; trình duyệt thiếu thì BLOCKED |
| Tổng | | 853 | |

## W0 · Tải mẫu và đối chiếu cấu trúc, không tạo hồ sơ

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_002 | KB_IMP_A02 | Header mẫu đúng từng ký tự | P1 | Positive |
| TC_IMP_003 | KB_IMP_A03 | Mẫu mới chưa có dòng dữ liệu và validation tới dòng 1001 | P2 | Positive |
| TC_IMP_004 | KB_IMP_A04 | Danh mục lĩnh vực trên mẫu production và mẫu UAT | P1 | Positive |
| TC_IMP_005 | KB_IMP_A05 | Named range của mẫu | P2 | Positive |
| TC_IMP_006 | KB_IMP_A06 | Tải mẫu khi không có quyền hoặc chưa đăng nhập | P1 | Security |
| TC_IMP_007 | KB_IMP_A07 | Tải mẫu hai lần trong cùng ngày | P3 | Positive |

## W1 · Smoke 15 case

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_001 | KB_IMP_A01 | Tải mẫu import từ nút trên màn hình | P1 | Positive |
| TC_IMP_019 | KB_IMP_B02 | File 0 byte đổi đuôi xlsx | P1 | Negative |
| TC_IMP_023 | KB_IMP_B03 | Sheet chỉ có header, không có dòng dữ liệu | P1 | Negative |
| TC_IMP_066 | KB_IMP_B16 | Dòng trống xen kẽ P2.1 | P1 | Boundary |
| TC_IMP_107 | KB_IMP_C01 | Bỏ trống cột F | P1 | Negative |
| TC_IMP_127 | KB_IMP_C01 | Bỏ trống cột L | P1 | Negative |
| TC_IMP_293 | KB_IMP_D11 | Nội dung chứa script | P1 | Security |
| TC_IMP_328 | KB_IMP_E06 | Ngày không tồn tại 31/04/2026 | P1 | Negative |
| TC_IMP_700 | KB_IMP_H01 | Luồng thành công tình trạng Mới tiếp nhận | P1 | Positive |
| TC_IMP_702 | KB_IMP_H01 | Luồng thành công tình trạng Đã giải quyết tại xã/phường | P1 | Positive |
| TC_IMP_706 | KB_IMP_H01 | Luồng thành công tình trạng Đã giao sở/ngành | P1 | Positive |
| TC_IMP_747 | KB_IMP_I03 | File lẫn dòng hợp lệ và dòng lỗi | P1 | Negative |
| TC_IMP_794 | KB_IMP_L01 | File 1000 dòng hợp lệ | P1 | Performance |
| TC_IMP_796 | KB_IMP_L03 | File 1001 dòng hợp lệ | P1 | Boundary |
| TC_IMP_812 | KB_IMP_M01 | Tài khoản không có quyền import | P1 | Security |

## W2 · Cấu trúc file, định dạng, dòng trống

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_008 | KB_IMP_B01 | Từ chối file .xls | P1 | Negative |
| TC_IMP_009 | KB_IMP_B01 | Từ chối file .csv | P1 | Negative |
| TC_IMP_010 | KB_IMP_B01 | Từ chối file .txt | P1 | Negative |
| TC_IMP_011 | KB_IMP_B01 | Từ chối file .xlsm | P1 | Negative |
| TC_IMP_012 | KB_IMP_B01 | Từ chối file .xlsb | P1 | Negative |
| TC_IMP_013 | KB_IMP_B01 | Từ chối file .ods | P1 | Negative |
| TC_IMP_014 | KB_IMP_B01 | Từ chối file .tsv | P1 | Negative |
| TC_IMP_015 | KB_IMP_B01 | Từ chối file .pdf | P1 | Negative |
| TC_IMP_016 | KB_IMP_B01 | Từ chối file .docx | P1 | Negative |
| TC_IMP_017 | KB_IMP_B01 | Từ chối file .zip | P1 | Negative |
| TC_IMP_018 | KB_IMP_B01 | Từ chối file .exe đổi đuôi .xlsx | P1 | Security |
| TC_IMP_020 | KB_IMP_B02 | File xlsx bị cắt cụt | P1 | Negative |
| TC_IMP_021 | KB_IMP_B02 | File zip đổi đuôi xlsx | P1 | Security |
| TC_IMP_022 | KB_IMP_B03 | Workbook không có sheet dữ liệu | P1 | Negative |
| TC_IMP_024 | KB_IMP_B03 | Sheet bị xóa cả header | P1 | Negative |
| TC_IMP_025 | KB_IMP_B04 | File xlsx có mật khẩu mở | P1 | Negative |
| TC_IMP_026 | KB_IMP_B04 | File chỉ bảo vệ sheet | P2 | Negative |
| TC_IMP_027 | KB_IMP_B05 | Đổi tên sheet HoSo_Import | P1 | Negative |
| TC_IMP_028 | KB_IMP_B05 | Thiếu sheet DanhMuc | P1 | Negative |
| TC_IMP_029 | KB_IMP_B05 | Đổi thứ tự sheet | P1 | Negative |
| TC_IMP_030 | KB_IMP_B05 | Hai sheet cùng cấu trúc HoSo_Import | P2 | Negative |
| TC_IMP_031 | KB_IMP_B05 | Thừa một sheet lạ | P2 | Positive |
| TC_IMP_032 | KB_IMP_B06 | Xóa cột bắt buộc F | P1 | Negative |
| TC_IMP_033 | KB_IMP_B06 | Xóa một cột không bắt buộc | P1 | Negative |
| TC_IMP_034 | KB_IMP_B06 | Thêm cột lạ ở cuối | P2 | Negative |
| TC_IMP_035 | KB_IMP_B06 | Thêm cột lạ ở đầu | P1 | Negative |
| TC_IMP_036 | KB_IMP_B06 | Đảo cột A và cột B | P1 | Negative |
| TC_IMP_037 | KB_IMP_B06 | Đảo ngược toàn bộ thứ tự cột | P1 | Negative |
| TC_IMP_038 | KB_IMP_B07 | Header S chỉ còn một dấu cách trước dấu sao | P1 | Negative |
| TC_IMP_039 | KB_IMP_B07 | Header mất dấu sao ở cột bắt buộc | P1 | Negative |
| TC_IMP_040 | KB_IMP_B07 | Header mất dấu tiếng Việt | P1 | Negative |
| TC_IMP_041 | KB_IMP_B07 | Header có khoảng trắng thừa ở cuối | P2 | Negative |
| TC_IMP_042 | KB_IMP_B07 | Header khác hoa thường | P2 | Negative |
| TC_IMP_043 | KB_IMP_B07 | Header chứa zero-width space | P2 | Negative |
| TC_IMP_044 | KB_IMP_B07 | Header chứa NBSP | P2 | Negative |
| TC_IMP_045 | KB_IMP_B07 | Header sai chính tả một ký tự | P1 | Negative |
| TC_IMP_046 | KB_IMP_B08 | Hai cột cùng tên header | P1 | Negative |
| TC_IMP_047 | KB_IMP_B09 | Header nằm ở dòng 2 | P1 | Negative |
| TC_IMP_048 | KB_IMP_B09 | Có dòng ghi chú phía trên header | P1 | Negative |
| TC_IMP_049 | KB_IMP_B10 | Merge ô header | P2 | Negative |
| TC_IMP_050 | KB_IMP_B10 | Merge ô dữ liệu | P2 | Negative |
| TC_IMP_051 | KB_IMP_B11 | Ẩn cột dữ liệu | P2 | Negative |
| TC_IMP_052 | KB_IMP_B11 | Ẩn dòng dữ liệu | P2 | Negative |
| TC_IMP_053 | KB_IMP_B11 | Ẩn sheet HoSo_Import | P2 | Negative |
| TC_IMP_054 | KB_IMP_B11 | Sheet very hidden có dữ liệu | P2 | Negative |
| TC_IMP_055 | KB_IMP_B12 | Lọc bớt dòng rồi lưu file | P2 | Negative |
| TC_IMP_056 | KB_IMP_B12 | Sắp xếp lại dữ liệu trước khi lưu | P2 | Positive |
| TC_IMP_057 | KB_IMP_B12 | Freeze pane không đổi dữ liệu | P3 | Positive |
| TC_IMP_058 | KB_IMP_B12 | Group dòng dữ liệu | P3 | Positive |
| TC_IMP_059 | KB_IMP_B12 | Vùng dữ liệu chuyển thành Excel Table | P2 | Positive |
| TC_IMP_060 | KB_IMP_B13 | Xóa data validation rồi import dòng hợp lệ | P2 | Positive |
| TC_IMP_061 | KB_IMP_B13 | Xóa named range rồi import dòng hợp lệ | P2 | Positive |
| TC_IMP_062 | KB_IMP_B13 | Đổi tên sheet DanhMuc | P2 | Positive |
| TC_IMP_063 | KB_IMP_B14 | Mẫu cũ thiếu cột đối tượng | P1 | Negative |
| TC_IMP_064 | KB_IMP_B14 | File tự tạo không theo mẫu | P1 | Negative |
| TC_IMP_065 | KB_IMP_B15 | Import nguyên cấu trúc sheet TinhHuong_Mau | P1 | Negative |
| TC_IMP_067 | KB_IMP_B16 | Dòng trống xen kẽ P2.2 | P1 | Boundary |
| TC_IMP_068 | KB_IMP_B16 | Dòng trống xen kẽ P2.3 | P1 | Boundary |
| TC_IMP_069 | KB_IMP_B16 | Dòng trống xen kẽ P2.4 | P1 | Boundary |
| TC_IMP_070 | KB_IMP_B16 | Dòng trống xen kẽ P2.7 | P1 | Boundary |
| TC_IMP_071 | KB_IMP_B16 | Dòng trống xen kẽ P2.8 | P1 | Boundary |
| TC_IMP_072 | KB_IMP_B16 | Dòng trống xen kẽ P2.9 | P1 | Boundary |
| TC_IMP_073 | KB_IMP_B16 | Dòng trống xen kẽ P2.10 | P1 | Boundary |
| TC_IMP_074 | KB_IMP_B16 | Dòng đúng và dòng sai xen kẽ | P1 | Negative |
| TC_IMP_075 | KB_IMP_B17 | Dòng chỉ có STT | P1 | Negative |
| TC_IMP_076 | KB_IMP_B17 | Dòng chỉ có khoảng trắng | P1 | Negative |
| TC_IMP_077 | KB_IMP_B17 | Dòng chỉ có Tab và xuống dòng | P1 | Negative |
| TC_IMP_078 | KB_IMP_B17 | Dòng chỉ có định dạng | P2 | Negative |
| TC_IMP_079 | KB_IMP_B18 | Chỉ có dữ liệu trên sheet tình huống mẫu | P1 | Negative |
| TC_IMP_080 | KB_IMP_B19 | Dữ liệu bắt đầu từ dòng 3 | P2 | Negative |
| TC_IMP_081 | KB_IMP_B20 | Ô công thức tính ra giá trị | P2 | Negative |
| TC_IMP_082 | KB_IMP_B20 | Ô công thức TODAY | P2 | Negative |
| TC_IMP_083 | KB_IMP_B20 | Ô mang lỗi #DIV/0! | P2 | Negative |
| TC_IMP_084 | KB_IMP_B20 | Ô mang lỗi #N/A | P2 | Negative |
| TC_IMP_085 | KB_IMP_B20 | Ô mang lỗi #REF! | P2 | Negative |
| TC_IMP_086 | KB_IMP_B20 | Ô mang lỗi #VALUE! | P2 | Negative |
| TC_IMP_087 | KB_IMP_B20 | Ô mang lỗi #NAME? | P2 | Negative |
| TC_IMP_088 | KB_IMP_B20 | Công thức tham chiếu file ngoài | P2 | Security |
| TC_IMP_089 | KB_IMP_B20 | Công thức vòng | P3 | Negative |
| TC_IMP_090 | KB_IMP_B21 | File khoảng 1 MB | P2 | Boundary |
| TC_IMP_091 | KB_IMP_B21 | File khoảng 100 MB | P2 | Boundary |
| TC_IMP_092 | KB_IMP_B21 | Dung lượng nhỏ hơn 1 byte so với mốc 200 MB theo MiB | P1 | Boundary |
| TC_IMP_093 | KB_IMP_B21 | Dung lượng đúng mốc so với mốc 200 MB theo MiB | P1 | Boundary |
| TC_IMP_094 | KB_IMP_B21 | Dung lượng lớn hơn 1 byte so với mốc 200 MB theo MiB | P1 | Boundary |
| TC_IMP_095 | KB_IMP_B21 | Dung lượng nhỏ hơn 1 byte so với mốc 200 MB theo byte thập phân | P1 | Boundary |
| TC_IMP_096 | KB_IMP_B21 | Dung lượng đúng mốc so với mốc 200 MB theo byte thập phân | P1 | Boundary |
| TC_IMP_097 | KB_IMP_B21 | Dung lượng lớn hơn 1 byte so với mốc 200 MB theo byte thập phân | P1 | Boundary |
| TC_IMP_098 | KB_IMP_B22 | File có 22 cột | P3 | Boundary |
| TC_IMP_099 | KB_IMP_B22 | File có 257 cột | P3 | Boundary |
| TC_IMP_100 | KB_IMP_B22 | File có 16384 cột | P3 | Boundary |
| TC_IMP_101 | KB_IMP_B23 | Tên file có dấu tiếng Việt | P2 | Positive |
| TC_IMP_102 | KB_IMP_B23 | Tên file có ký tự đặc biệt | P2 | Negative |
| TC_IMP_103 | KB_IMP_B23 | Tên file không có đuôi | P2 | Negative |
| TC_IMP_104 | KB_IMP_B23 | Tên file rất dài | P3 | Boundary |
| TC_IMP_105 | KB_IMP_B23 | Tên file có emoji | P3 | Negative |
| TC_IMP_106 | KB_IMP_B23 | Upload lại file trùng tên | P2 | Positive |

## W3 · Trường bắt buộc

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_108 | KB_IMP_C04 | Cột F chỉ có dấu cách | P1 | Negative |
| TC_IMP_109 | KB_IMP_C04 | Cột F chỉ có Tab | P1 | Negative |
| TC_IMP_110 | KB_IMP_C04 | Cột F chỉ có xuống dòng | P1 | Negative |
| TC_IMP_111 | KB_IMP_C04 | Cột F chỉ có NBSP | P1 | Negative |
| TC_IMP_112 | KB_IMP_C01 | Bỏ trống cột G | P1 | Negative |
| TC_IMP_113 | KB_IMP_C04 | Cột G chỉ có dấu cách | P1 | Negative |
| TC_IMP_114 | KB_IMP_C04 | Cột G chỉ có Tab | P1 | Negative |
| TC_IMP_115 | KB_IMP_C04 | Cột G chỉ có xuống dòng | P1 | Negative |
| TC_IMP_116 | KB_IMP_C04 | Cột G chỉ có NBSP | P1 | Negative |
| TC_IMP_117 | KB_IMP_C01 | Bỏ trống cột I | P1 | Negative |
| TC_IMP_118 | KB_IMP_C04 | Cột I chỉ có dấu cách | P1 | Negative |
| TC_IMP_119 | KB_IMP_C04 | Cột I chỉ có Tab | P1 | Negative |
| TC_IMP_120 | KB_IMP_C04 | Cột I chỉ có xuống dòng | P1 | Negative |
| TC_IMP_121 | KB_IMP_C04 | Cột I chỉ có NBSP | P1 | Negative |
| TC_IMP_122 | KB_IMP_C01 | Bỏ trống cột K | P1 | Negative |
| TC_IMP_123 | KB_IMP_C04 | Cột K chỉ có dấu cách | P1 | Negative |
| TC_IMP_124 | KB_IMP_C04 | Cột K chỉ có Tab | P1 | Negative |
| TC_IMP_125 | KB_IMP_C04 | Cột K chỉ có xuống dòng | P1 | Negative |
| TC_IMP_126 | KB_IMP_C04 | Cột K chỉ có NBSP | P1 | Negative |
| TC_IMP_128 | KB_IMP_C04 | Cột L chỉ có dấu cách | P1 | Negative |
| TC_IMP_129 | KB_IMP_C04 | Cột L chỉ có Tab | P1 | Negative |
| TC_IMP_130 | KB_IMP_C04 | Cột L chỉ có xuống dòng | P1 | Negative |
| TC_IMP_131 | KB_IMP_C04 | Cột L chỉ có NBSP | P1 | Negative |
| TC_IMP_132 | KB_IMP_C01 | Bỏ trống cột S | P1 | Negative |
| TC_IMP_133 | KB_IMP_C04 | Cột S chỉ có dấu cách | P1 | Negative |
| TC_IMP_134 | KB_IMP_C04 | Cột S chỉ có Tab | P1 | Negative |
| TC_IMP_135 | KB_IMP_C04 | Cột S chỉ có xuống dòng | P1 | Negative |
| TC_IMP_136 | KB_IMP_C04 | Cột S chỉ có NBSP | P1 | Negative |
| TC_IMP_137 | KB_IMP_C02 | Bỏ trống F và G trên cùng dòng | P1 | Negative |
| TC_IMP_138 | KB_IMP_C02 | Bỏ trống I, K và L trên cùng dòng | P1 | Negative |
| TC_IMP_139 | KB_IMP_C03 | Bỏ trống cả sáu cột bắt buộc | P1 | Negative |
| TC_IMP_140 | KB_IMP_C05 | Cột L chứa - | P1 | Negative |
| TC_IMP_141 | KB_IMP_C05 | Cột L chứa N/A | P1 | Negative |
| TC_IMP_142 | KB_IMP_C05 | Cột L chứa null | P1 | Negative |
| TC_IMP_143 | KB_IMP_C05 | Cột L chứa NULL | P1 | Negative |
| TC_IMP_144 | KB_IMP_C05 | Cột L chứa undefined | P1 | Negative |
| TC_IMP_145 | KB_IMP_C05 | Cột L chứa 0 | P1 | Negative |
| TC_IMP_146 | KB_IMP_C05 | Cột L chứa . | P1 | Negative |
| TC_IMP_147 | KB_IMP_C06 | Một dòng thiếu nhiều trường bắt buộc | P1 | Negative |

## W4 · Validate từng trường

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_148 | KB_IMP_D01 | Đo độ dài 1 tại cột B bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_149 | KB_IMP_D01 | Đo độ dài 255 tại cột B bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_150 | KB_IMP_D01 | Đo độ dài 256 tại cột B bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_151 | KB_IMP_D01 | Đo độ dài 500 tại cột B bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_152 | KB_IMP_D01 | Đo độ dài 1000 tại cột B bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_153 | KB_IMP_D01 | Đo độ dài 2000 tại cột B bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_154 | KB_IMP_D01 | Đo độ dài 4000 tại cột B bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_155 | KB_IMP_D01 | Đo độ dài 4001 tại cột B bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_156 | KB_IMP_D01 | Đo độ dài 32767 tại cột B bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_157 | KB_IMP_D01 | Đo độ dài 256 tại cột B bằng emoji | P2 | Boundary |
| TC_IMP_158 | KB_IMP_D01 | Đo độ dài 1 tại cột E bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_159 | KB_IMP_D01 | Đo độ dài 255 tại cột E bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_160 | KB_IMP_D01 | Đo độ dài 256 tại cột E bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_161 | KB_IMP_D01 | Đo độ dài 500 tại cột E bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_162 | KB_IMP_D01 | Đo độ dài 1000 tại cột E bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_163 | KB_IMP_D01 | Đo độ dài 2000 tại cột E bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_164 | KB_IMP_D01 | Đo độ dài 4000 tại cột E bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_165 | KB_IMP_D01 | Đo độ dài 4001 tại cột E bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_166 | KB_IMP_D01 | Đo độ dài 32767 tại cột E bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_167 | KB_IMP_D01 | Đo độ dài 256 tại cột E bằng emoji | P2 | Boundary |
| TC_IMP_168 | KB_IMP_D01 | Đo độ dài 1 tại cột H bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_169 | KB_IMP_D01 | Đo độ dài 255 tại cột H bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_170 | KB_IMP_D01 | Đo độ dài 256 tại cột H bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_171 | KB_IMP_D01 | Đo độ dài 500 tại cột H bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_172 | KB_IMP_D01 | Đo độ dài 1000 tại cột H bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_173 | KB_IMP_D01 | Đo độ dài 2000 tại cột H bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_174 | KB_IMP_D01 | Đo độ dài 4000 tại cột H bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_175 | KB_IMP_D01 | Đo độ dài 4001 tại cột H bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_176 | KB_IMP_D01 | Đo độ dài 32767 tại cột H bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_177 | KB_IMP_D01 | Đo độ dài 256 tại cột H bằng emoji | P2 | Boundary |
| TC_IMP_178 | KB_IMP_D01 | Đo độ dài 1 tại cột L bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_179 | KB_IMP_D01 | Đo độ dài 255 tại cột L bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_180 | KB_IMP_D01 | Đo độ dài 256 tại cột L bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_181 | KB_IMP_D01 | Đo độ dài 500 tại cột L bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_182 | KB_IMP_D01 | Đo độ dài 1000 tại cột L bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_183 | KB_IMP_D01 | Đo độ dài 2000 tại cột L bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_184 | KB_IMP_D01 | Đo độ dài 4000 tại cột L bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_185 | KB_IMP_D01 | Đo độ dài 4001 tại cột L bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_186 | KB_IMP_D01 | Đo độ dài 32767 tại cột L bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_187 | KB_IMP_D01 | Đo độ dài 256 tại cột L bằng emoji | P2 | Boundary |
| TC_IMP_188 | KB_IMP_D01 | Đo độ dài 1 tại cột M bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_189 | KB_IMP_D01 | Đo độ dài 255 tại cột M bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_190 | KB_IMP_D01 | Đo độ dài 256 tại cột M bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_191 | KB_IMP_D01 | Đo độ dài 500 tại cột M bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_192 | KB_IMP_D01 | Đo độ dài 1000 tại cột M bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_193 | KB_IMP_D01 | Đo độ dài 2000 tại cột M bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_194 | KB_IMP_D01 | Đo độ dài 4000 tại cột M bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_195 | KB_IMP_D01 | Đo độ dài 4001 tại cột M bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_196 | KB_IMP_D01 | Đo độ dài 32767 tại cột M bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_197 | KB_IMP_D01 | Đo độ dài 256 tại cột M bằng emoji | P2 | Boundary |
| TC_IMP_198 | KB_IMP_D01 | Đo độ dài 1 tại cột N bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_199 | KB_IMP_D01 | Đo độ dài 255 tại cột N bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_200 | KB_IMP_D01 | Đo độ dài 256 tại cột N bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_201 | KB_IMP_D01 | Đo độ dài 500 tại cột N bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_202 | KB_IMP_D01 | Đo độ dài 1000 tại cột N bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_203 | KB_IMP_D01 | Đo độ dài 2000 tại cột N bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_204 | KB_IMP_D01 | Đo độ dài 4000 tại cột N bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_205 | KB_IMP_D01 | Đo độ dài 4001 tại cột N bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_206 | KB_IMP_D01 | Đo độ dài 32767 tại cột N bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_207 | KB_IMP_D01 | Đo độ dài 256 tại cột N bằng emoji | P2 | Boundary |
| TC_IMP_208 | KB_IMP_D01 | Đo độ dài 1 tại cột O bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_209 | KB_IMP_D01 | Đo độ dài 255 tại cột O bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_210 | KB_IMP_D01 | Đo độ dài 256 tại cột O bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_211 | KB_IMP_D01 | Đo độ dài 500 tại cột O bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_212 | KB_IMP_D01 | Đo độ dài 1000 tại cột O bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_213 | KB_IMP_D01 | Đo độ dài 2000 tại cột O bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_214 | KB_IMP_D01 | Đo độ dài 4000 tại cột O bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_215 | KB_IMP_D01 | Đo độ dài 4001 tại cột O bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_216 | KB_IMP_D01 | Đo độ dài 32767 tại cột O bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_217 | KB_IMP_D01 | Đo độ dài 256 tại cột O bằng emoji | P2 | Boundary |
| TC_IMP_218 | KB_IMP_D01 | Đo độ dài 1 tại cột R bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_219 | KB_IMP_D01 | Đo độ dài 255 tại cột R bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_220 | KB_IMP_D01 | Đo độ dài 256 tại cột R bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_221 | KB_IMP_D01 | Đo độ dài 500 tại cột R bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_222 | KB_IMP_D01 | Đo độ dài 1000 tại cột R bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_223 | KB_IMP_D01 | Đo độ dài 2000 tại cột R bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_224 | KB_IMP_D01 | Đo độ dài 4000 tại cột R bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_225 | KB_IMP_D01 | Đo độ dài 4001 tại cột R bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_226 | KB_IMP_D01 | Đo độ dài 32767 tại cột R bằng tiếng Việt có dấu | P2 | Boundary |
| TC_IMP_227 | KB_IMP_D01 | Đo độ dài 256 tại cột R bằng emoji | P2 | Boundary |
| TC_IMP_228 | KB_IMP_D01 | Đo nội dung kiến nghị dài 10000 ký tự | P2 | Boundary |
| TC_IMP_229 | KB_IMP_D01 | Cột L dài 0 ký tự đã nằm ở case bỏ trống | P2 | Boundary |
| TC_IMP_230 | KB_IMP_D02 | Kiểu ô lệch tại cột A | P2 | Negative |
| TC_IMP_231 | KB_IMP_D02 | Kiểu ô lệch tại cột B | P2 | Negative |
| TC_IMP_232 | KB_IMP_D02 | Kiểu ô lệch tại cột C | P2 | Negative |
| TC_IMP_233 | KB_IMP_D02 | Kiểu ô lệch tại cột D | P2 | Negative |
| TC_IMP_234 | KB_IMP_D02 | Kiểu ô lệch tại cột E | P2 | Negative |
| TC_IMP_235 | KB_IMP_D02 | Kiểu ô lệch tại cột F | P2 | Negative |
| TC_IMP_236 | KB_IMP_D02 | Kiểu ô lệch tại cột G | P2 | Negative |
| TC_IMP_237 | KB_IMP_D02 | Kiểu ô lệch tại cột H | P2 | Negative |
| TC_IMP_238 | KB_IMP_D02 | Kiểu ô lệch tại cột I | P2 | Negative |
| TC_IMP_239 | KB_IMP_D02 | Kiểu ô lệch tại cột J | P2 | Negative |
| TC_IMP_240 | KB_IMP_D02 | Kiểu ô lệch tại cột K | P2 | Negative |
| TC_IMP_241 | KB_IMP_D02 | Kiểu ô lệch tại cột L | P2 | Negative |
| TC_IMP_242 | KB_IMP_D02 | Kiểu ô lệch tại cột M | P2 | Negative |
| TC_IMP_243 | KB_IMP_D02 | Kiểu ô lệch tại cột N | P2 | Negative |
| TC_IMP_244 | KB_IMP_D02 | Kiểu ô lệch tại cột O | P2 | Negative |
| TC_IMP_245 | KB_IMP_D02 | Kiểu ô lệch tại cột P | P2 | Negative |
| TC_IMP_246 | KB_IMP_D02 | Kiểu ô lệch tại cột Q | P2 | Negative |
| TC_IMP_247 | KB_IMP_D02 | Kiểu ô lệch tại cột R | P2 | Negative |
| TC_IMP_248 | KB_IMP_D02 | Kiểu ô lệch tại cột S | P2 | Negative |
| TC_IMP_249 | KB_IMP_D02 | Kiểu ô lệch tại cột T | P2 | Negative |
| TC_IMP_250 | KB_IMP_D02 | Kiểu ô lệch tại cột U | P2 | Negative |
| TC_IMP_251 | KB_IMP_D03 | Điện thoại và email để trống | P2 | Positive |
| TC_IMP_252 | KB_IMP_D04 | Điện thoại 10 số đầu 03 | P2 | Positive |
| TC_IMP_253 | KB_IMP_D04 | Điện thoại 10 số đầu 05 | P2 | Positive |
| TC_IMP_254 | KB_IMP_D04 | Điện thoại 10 số đầu 07 | P2 | Positive |
| TC_IMP_255 | KB_IMP_D04 | Điện thoại 10 số đầu 08 | P2 | Positive |
| TC_IMP_256 | KB_IMP_D04 | Điện thoại 10 số đầu 09 | P2 | Positive |
| TC_IMP_257 | KB_IMP_D05 | Điện thoại 8 số | P2 | Negative |
| TC_IMP_258 | KB_IMP_D05 | Điện thoại 9 số | P2 | Negative |
| TC_IMP_259 | KB_IMP_D05 | Điện thoại 11 số | P2 | Negative |
| TC_IMP_260 | KB_IMP_D05 | Điện thoại 12 số | P2 | Negative |
| TC_IMP_261 | KB_IMP_D05 | Điện thoại có chữ | P2 | Negative |
| TC_IMP_262 | KB_IMP_D05 | Điện thoại +84 | P2 | Negative |
| TC_IMP_263 | KB_IMP_D05 | Điện thoại 84 | P2 | Negative |
| TC_IMP_264 | KB_IMP_D05 | Điện thoại có dấu cách | P2 | Negative |
| TC_IMP_265 | KB_IMP_D05 | Điện thoại có gạch | P2 | Negative |
| TC_IMP_266 | KB_IMP_D05 | Điện thoại có chấm | P2 | Negative |
| TC_IMP_267 | KB_IMP_D05 | Điện thoại nhiều số | P2 | Negative |
| TC_IMP_268 | KB_IMP_D05 | Điện thoại số bàn 11 số | P2 | Negative |
| TC_IMP_269 | KB_IMP_D05 | Điện thoại toàn số 0 | P2 | Negative |
| TC_IMP_270 | KB_IMP_D05 | Điện thoại chữ số Ả Rập | P2 | Negative |
| TC_IMP_271 | KB_IMP_D06 | Điện thoại mất số 0 đầu do ô kiểu Number | P2 | Negative |
| TC_IMP_272 | KB_IMP_D07 | Email thiếu @ | P2 | Negative |
| TC_IMP_273 | KB_IMP_D07 | Email thiếu domain | P2 | Negative |
| TC_IMP_274 | KB_IMP_D07 | Email hai @ | P2 | Negative |
| TC_IMP_275 | KB_IMP_D07 | Email có khoảng trắng | P2 | Negative |
| TC_IMP_276 | KB_IMP_D07 | Email có dấu phẩy | P2 | Negative |
| TC_IMP_277 | KB_IMP_D07 | Email nhiều email | P2 | Negative |
| TC_IMP_278 | KB_IMP_D07 | Email chữ hoa | P2 | Negative |
| TC_IMP_279 | KB_IMP_D07 | Email có dấu tiếng Việt | P2 | Negative |
| TC_IMP_280 | KB_IMP_D07 | Email dạng a@b | P2 | Negative |
| TC_IMP_281 | KB_IMP_D07 | Email dạng a@b.c | P2 | Negative |
| TC_IMP_282 | KB_IMP_D07 | Email bắt đầu bằng dấu chấm | P2 | Negative |
| TC_IMP_283 | KB_IMP_D07 | Email dài hơn 254 ký tự | P2 | Boundary |
| TC_IMP_284 | KB_IMP_D08 | Tiếng Việt dạng NFC | P2 | Positive |
| TC_IMP_285 | KB_IMP_D08 | Tiếng Việt dạng NFD | P2 | Positive |
| TC_IMP_286 | KB_IMP_D09 | Nội dung có emoji | P2 | Negative |
| TC_IMP_287 | KB_IMP_D09 | Nội dung có chữ Ả Rập | P3 | Negative |
| TC_IMP_288 | KB_IMP_D09 | Nội dung có ký tự full-width | P3 | Negative |
| TC_IMP_289 | KB_IMP_D09 | Nội dung có zero-width space | P3 | Negative |
| TC_IMP_290 | KB_IMP_D10 | Nội dung có xuống dòng trong ô | P2 | Negative |
| TC_IMP_291 | KB_IMP_D10 | Nội dung có ký tự điều khiển | P2 | Negative |
| TC_IMP_292 | KB_IMP_D10 | Nội dung có null byte | P2 | Security |
| TC_IMP_294 | KB_IMP_D11 | Nội dung chứa img onerror | P1 | Security |
| TC_IMP_295 | KB_IMP_D11 | Nội dung chứa SQL OR | P1 | Security |
| TC_IMP_296 | KB_IMP_D11 | Nội dung chứa SQL DROP | P1 | Security |
| TC_IMP_297 | KB_IMP_D11 | Nội dung chứa template dollar | P1 | Security |
| TC_IMP_298 | KB_IMP_D11 | Nội dung chứa template ngoặc | P1 | Security |
| TC_IMP_299 | KB_IMP_D11 | Nội dung chứa path | P1 | Security |
| TC_IMP_300 | KB_IMP_D11 | Nội dung chứa null byte dạng %00 | P1 | Security |
| TC_IMP_301 | KB_IMP_D12 | Nội dung bắt đầu bằng ký tự công thức: =HYPERLINK("http://x") | P1 | Security |
| TC_IMP_302 | KB_IMP_D12 | Nội dung bắt đầu bằng ký tự công thức: =cmd/' /C calc'!A0 | P1 | Security |
| TC_IMP_303 | KB_IMP_D12 | Nội dung bắt đầu bằng ký tự công thức: +QA-AUTOTEST | P1 | Security |
| TC_IMP_304 | KB_IMP_D12 | Nội dung bắt đầu bằng ký tự công thức: -QA-AUTOTEST | P1 | Security |
| TC_IMP_305 | KB_IMP_D12 | Nội dung bắt đầu bằng ký tự công thức: @QA-AUTOTEST | P1 | Security |
| TC_IMP_306 | KB_IMP_D12 | Nội dung bắt đầu bằng ký tự công thức: =1+1 | P1 | Security |
| TC_IMP_307 | KB_IMP_D13 | Ô có ghi chú | P3 | Positive |
| TC_IMP_308 | KB_IMP_D13 | Ô có hyperlink | P3 | Positive |
| TC_IMP_309 | KB_IMP_D13 | Ảnh đè lên ô dữ liệu | P3 | Negative |
| TC_IMP_310 | KB_IMP_D14 | Đối tượng có khoảng trắng đầu cuối | P2 | Positive |
| TC_IMP_311 | KB_IMP_D14 | Đối tượng có khoảng trắng đôi ở giữa | P2 | Negative |
| TC_IMP_312 | KB_IMP_D14 | Tên có khoảng trắng đầu cuối | P2 | Positive |
| TC_IMP_313 | KB_IMP_D15 | STT trùng | P2 | Negative |
| TC_IMP_314 | KB_IMP_D15 | STT chữ | P2 | Negative |
| TC_IMP_315 | KB_IMP_D15 | STT số 0 | P2 | Negative |
| TC_IMP_316 | KB_IMP_D15 | STT số âm | P2 | Negative |
| TC_IMP_317 | KB_IMP_D15 | STT rỗng | P2 | Negative |
| TC_IMP_318 | KB_IMP_D15 | STT thập phân | P2 | Negative |
| TC_IMP_319 | KB_IMP_D16 | Các cột không bắt buộc có nội dung | P2 | Positive |
| TC_IMP_320 | KB_IMP_D16 | Các cột không bắt buộc để trống | P2 | Positive |
| TC_IMP_321 | KB_IMP_D17 | Số văn bản trả lời có giá trị | P2 | Positive |
| TC_IMP_322 | KB_IMP_D17 | Số văn bản trả lời để trống | P2 | Positive |

## W5 · Ngày tháng

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_323 | KB_IMP_E01 | Ngày dạng text YYYY-MM-DD | P1 | Positive |
| TC_IMP_324 | KB_IMP_E02 | Ngày kiểu Date thật | P1 | Positive |
| TC_IMP_325 | KB_IMP_E03 | Ngày dạng text DD/MM/YYYY | P1 | Positive |
| TC_IMP_326 | KB_IMP_E04 | Ngày mơ hồ 03/04/2026 | P1 | Negative |
| TC_IMP_327 | KB_IMP_E05 | Ngày dạng số 46000 | P2 | Negative |
| TC_IMP_329 | KB_IMP_E06 | Ngày không tồn tại 30/02/2026 | P1 | Negative |
| TC_IMP_330 | KB_IMP_E06 | Ngày không tồn tại 29/02/2025 | P1 | Negative |
| TC_IMP_331 | KB_IMP_E06 | Ngày không tồn tại 00/00/0000 | P1 | Negative |
| TC_IMP_332 | KB_IMP_E06 | Ngày không tồn tại 2026-13-45 | P1 | Negative |
| TC_IMP_333 | KB_IMP_E07 | Ngày tiếp nhận sau ngày máy chủ | P1 | Negative |
| TC_IMP_334 | KB_IMP_E08 | Ngày tiếp nhận đúng ngày máy chủ | P1 | Boundary |
| TC_IMP_335 | KB_IMP_E08 | Ngày tiếp nhận trước ngày máy chủ một ngày | P1 | Boundary |
| TC_IMP_336 | KB_IMP_E09 | Ngày tiếp nhận -1 | P2 | Negative |
| TC_IMP_337 | KB_IMP_E09 | Ngày tiếp nhận 0 | P2 | Negative |
| TC_IMP_338 | KB_IMP_E09 | Ngày tiếp nhận 1/1/1900 | P2 | Negative |
| TC_IMP_339 | KB_IMP_E09 | Ngày tiếp nhận 1899-12-31 | P2 | Negative |
| TC_IMP_340 | KB_IMP_E09 | Ngày tiếp nhận 9999-12-31 | P2 | Negative |
| TC_IMP_341 | KB_IMP_E09 | Ngày tiếp nhận 10/04/26 | P2 | Negative |
| TC_IMP_342 | KB_IMP_E09 | Ngày tiếp nhận 10-04-2026 | P2 | Negative |
| TC_IMP_343 | KB_IMP_E09 | Ngày tiếp nhận April 10 | P2 | Negative |
| TC_IMP_344 | KB_IMP_E09 | Ngày tiếp nhận hôm nay | P2 | Negative |
| TC_IMP_345 | KB_IMP_E10 | Ngày nộp nhỏ hơn ngày tiếp nhận | P1 | Negative |
| TC_IMP_346 | KB_IMP_E11 | Ngày nộp bằng ngày tiếp nhận | P1 | Boundary |
| TC_IMP_347 | KB_IMP_E11 | Ngày nộp sau ngày tiếp nhận một ngày | P1 | Boundary |
| TC_IMP_348 | KB_IMP_E12 | Ngày nộp ở tương lai | P2 | Negative |
| TC_IMP_349 | KB_IMP_E13 | Ngày tiếp nhận kèm giờ 00:00 | P2 | Boundary |
| TC_IMP_350 | KB_IMP_E13 | Ngày tiếp nhận kèm giờ 00:30 | P2 | Boundary |
| TC_IMP_351 | KB_IMP_E13 | Ngày tiếp nhận kèm giờ 23:30 | P2 | Boundary |
| TC_IMP_352 | KB_IMP_E13 | Ngày tiếp nhận kèm giờ 23:59:59 | P2 | Boundary |
| TC_IMP_353 | KB_IMP_E13 | Ngày serial có phần thập phân | P2 | Boundary |
| TC_IMP_354 | KB_IMP_E14 | Có ngày nộp nhưng ngày tiếp nhận trống | P2 | Negative |
| TC_IMP_355 | KB_IMP_E14 | Có ngày nộp nhưng không có nội dung trả lời | P2 | Negative |

## W6 · Danh mục, map mã và bẫy

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_356 | KB_IMP_F01 | Nguồn hợp lệ: Tiếp xúc cử tri (TXCT) | P1 | Positive |
| TC_IMP_357 | KB_IMP_F01 | Nguồn hợp lệ: Công dân gửi trực tiếp | P1 | Positive |
| TC_IMP_358 | KB_IMP_F01 | Nguồn hợp lệ: Cơ quan chuyển đến | P1 | Positive |
| TC_IMP_359 | KB_IMP_F01 | Nguồn hợp lệ: Báo cáo chuyên đề | P1 | Positive |
| TC_IMP_360 | KB_IMP_F01 | Nguồn hợp lệ: Khác | P1 | Positive |
| TC_IMP_361 | KB_IMP_F02 | Tình trạng hợp lệ: Mới tiếp nhận | P1 | Positive |
| TC_IMP_362 | KB_IMP_F02 | Tình trạng hợp lệ: Đang xử lý tại xã/phường | P1 | Positive |
| TC_IMP_363 | KB_IMP_F02 | Tình trạng hợp lệ: Đã giải quyết tại xã/phường | P1 | Positive |
| TC_IMP_364 | KB_IMP_F02 | Tình trạng hợp lệ: MTTQ tỉnh tiếp nhận | P1 | Positive |
| TC_IMP_365 | KB_IMP_F02 | Tình trạng hợp lệ: Đã nộp lên HĐND tỉnh | P1 | Positive |
| TC_IMP_366 | KB_IMP_F02 | Tình trạng hợp lệ: Đã trình UBND tỉnh | P1 | Positive |
| TC_IMP_367 | KB_IMP_F02 | Tình trạng hợp lệ: Đã giao sở/ngành | P1 | Positive |
| TC_IMP_368 | KB_IMP_F02 | Tình trạng hợp lệ: Đã trình trung ương | P1 | Positive |
| TC_IMP_369 | KB_IMP_F03 | Đối tượng hợp lệ: Nông dân | P1 | Positive |
| TC_IMP_370 | KB_IMP_F03 | Đối tượng hợp lệ: Công nhân | P1 | Positive |
| TC_IMP_371 | KB_IMP_F03 | Đối tượng hợp lệ: Cán bộ công chức viên chức | P1 | Positive |
| TC_IMP_372 | KB_IMP_F03 | Đối tượng hợp lệ: Thanh niên | P1 | Positive |
| TC_IMP_373 | KB_IMP_F03 | Đối tượng hợp lệ: Phụ nữ | P1 | Positive |
| TC_IMP_374 | KB_IMP_F03 | Đối tượng hợp lệ: Người cao tuổi | P1 | Positive |
| TC_IMP_375 | KB_IMP_F03 | Đối tượng hợp lệ: Cựu chiến binh | P1 | Positive |
| TC_IMP_376 | KB_IMP_F03 | Đối tượng hợp lệ: Doanh nghiệp/HTX | P1 | Positive |
| TC_IMP_377 | KB_IMP_F03 | Đối tượng hợp lệ: Cử tri | P1 | Positive |
| TC_IMP_378 | KB_IMP_F04 | Công khai Dashboard hợp lệ: Có | P1 | Positive |
| TC_IMP_379 | KB_IMP_F04 | Công khai Dashboard hợp lệ: Không | P1 | Positive |
| TC_IMP_380 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV00 - Chưa phân loại | P1 | Positive |
| TC_IMP_381 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV01 - Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới | P1 | Positive |
| TC_IMP_382 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV02 - Công nghiệp – Xây dựng | P1 | Positive |
| TC_IMP_383 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV03 - Thương mại – Dịch vụ | P1 | Positive |
| TC_IMP_384 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV04 - Cải cách hành chính; cải thiện, nâng cao năng lực cạnh tranh và khuyến khích phát triển kinh tế tư nhân, kinh tế tập thể | P1 | Positive |
| TC_IMP_385 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV05 - Quản lý, điều hành ngân sách, tài sản công, hoạt động tín dụng | P1 | Positive |
| TC_IMP_386 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV06 - Quy hoạch, đầu tư kết cấu hạ tầng giao thông, hạ tầng đô thị, hạ tầng khu kinh tế, khu công nghiệp | P1 | Positive |
| TC_IMP_387 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV07 - Lao động, việc làm, giảm nghèo và an sinh xã hội | P1 | Positive |
| TC_IMP_388 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV08 - Y tế, chăm sóc sức khỏe Nhân dân | P1 | Positive |
| TC_IMP_389 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV09 - Giáo dục – Đào tạo | P1 | Positive |
| TC_IMP_390 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV10 - Khoa học công nghệ và thông tin | P1 | Positive |
| TC_IMP_391 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV11 - Văn hóa, thể thao, du lịch và truyền thông | P1 | Positive |
| TC_IMP_392 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV12 - Dân tộc, tôn giáo | P1 | Positive |
| TC_IMP_393 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV13 - Nội vụ, thanh tra, tư pháp | P1 | Positive |
| TC_IMP_394 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV14 - Quản lý tài nguyên, môi trường; phòng chống thiên tai, ứng phó với biến đổi khí hậu | P1 | Positive |
| TC_IMP_395 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV15 - Đối ngoại, Quốc phòng – An ninh và trật tự an toàn xã hội | P1 | Positive |
| TC_IMP_396 | KB_IMP_F05 | Lĩnh vực hợp lệ: LV16 - Khác | P1 | Positive |
| TC_IMP_397 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao | P2 | Positive |
| TC_IMP_398 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Phường Thục Phán | P2 | Positive |
| TC_IMP_399 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Phường Tân Giang | P2 | Positive |
| TC_IMP_400 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Bạch Đằng | P2 | Positive |
| TC_IMP_401 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Bảo Lâm | P2 | Positive |
| TC_IMP_402 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Bảo Lạc | P2 | Positive |
| TC_IMP_403 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Bế Văn Đàn | P2 | Positive |
| TC_IMP_404 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Ca Thành | P2 | Positive |
| TC_IMP_405 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Canh Tân | P2 | Positive |
| TC_IMP_406 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Cô Ba | P2 | Positive |
| TC_IMP_407 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Cần Yên | P2 | Positive |
| TC_IMP_408 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Cốc Pàng | P2 | Positive |
| TC_IMP_409 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Huy Giáp | P2 | Positive |
| TC_IMP_410 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Hà Quảng | P2 | Positive |
| TC_IMP_411 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Hòa An | P2 | Positive |
| TC_IMP_412 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Hưng Đạo | P2 | Positive |
| TC_IMP_413 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Hạ Lang | P2 | Positive |
| TC_IMP_414 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Hạnh Phúc | P2 | Positive |
| TC_IMP_415 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Khánh Xuân | P2 | Positive |
| TC_IMP_416 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Kim Đồng | P2 | Positive |
| TC_IMP_417 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Lý Bôn | P2 | Positive |
| TC_IMP_418 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Lý Quốc | P2 | Positive |
| TC_IMP_419 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Lũng Nặm | P2 | Positive |
| TC_IMP_420 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Minh Khai | P2 | Positive |
| TC_IMP_421 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Minh Tâm | P2 | Positive |
| TC_IMP_422 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Nam Quang | P2 | Positive |
| TC_IMP_423 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Nam Tuấn | P2 | Positive |
| TC_IMP_424 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Nguyên Bình | P2 | Positive |
| TC_IMP_425 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Nguyễn Huệ | P2 | Positive |
| TC_IMP_426 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Phan Thanh | P2 | Positive |
| TC_IMP_427 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Phục Hòa | P2 | Positive |
| TC_IMP_428 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Quang Hán | P2 | Positive |
| TC_IMP_429 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Quang Long | P2 | Positive |
| TC_IMP_430 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Quang Trung | P2 | Positive |
| TC_IMP_431 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Quảng Lâm | P2 | Positive |
| TC_IMP_432 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Quảng Uyên | P2 | Positive |
| TC_IMP_433 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Sơn Lộ | P2 | Positive |
| TC_IMP_434 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Tam Kim | P2 | Positive |
| TC_IMP_435 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Thanh Long | P2 | Positive |
| TC_IMP_436 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Thành Công | P2 | Positive |
| TC_IMP_437 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Thông Nông | P2 | Positive |
| TC_IMP_438 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Thạch An | P2 | Positive |
| TC_IMP_439 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Trà Lĩnh | P2 | Positive |
| TC_IMP_440 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Trùng Khánh | P2 | Positive |
| TC_IMP_441 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Trường Hà | P2 | Positive |
| TC_IMP_442 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Tĩnh Túc | P2 | Positive |
| TC_IMP_443 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Tổng Cọt | P2 | Positive |
| TC_IMP_444 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Vinh Quý | P2 | Positive |
| TC_IMP_445 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Xuân Trường | P2 | Positive |
| TC_IMP_446 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Yên Thổ | P2 | Positive |
| TC_IMP_447 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Đoài Dương | P2 | Positive |
| TC_IMP_448 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Đàm Thủy | P2 | Positive |
| TC_IMP_449 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Đình Phong | P2 | Positive |
| TC_IMP_450 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Đông Khê | P2 | Positive |
| TC_IMP_451 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Độc Lập | P2 | Positive |
| TC_IMP_452 | KB_IMP_F06 | Xã/phường hợp lệ: Ủy ban MTTQ Việt Nam Xã Đức Long | P2 | Positive |
| TC_IMP_453 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND tỉnh Cao Bằng | P2 | Positive |
| TC_IMP_454 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam tỉnh Cao Bằng | P2 | Positive |
| TC_IMP_455 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ban Quản lý Khu kinh tế tỉnh Cao Bằng | P2 | Positive |
| TC_IMP_456 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Bộ Chỉ huy Quân sự tỉnh | P2 | Positive |
| TC_IMP_457 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Công an tỉnh | P2 | Positive |
| TC_IMP_458 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Công Thương | P2 | Positive |
| TC_IMP_459 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Dân tộc và Tôn giáo | P2 | Positive |
| TC_IMP_460 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Giáo dục và Đào tạo | P2 | Positive |
| TC_IMP_461 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Khoa học và Công nghệ | P2 | Positive |
| TC_IMP_462 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Ngoại vụ | P2 | Positive |
| TC_IMP_463 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Nông nghiệp và Môi trường | P2 | Positive |
| TC_IMP_464 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Nội vụ | P2 | Positive |
| TC_IMP_465 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Tài chính | P2 | Positive |
| TC_IMP_466 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Tư pháp | P2 | Positive |
| TC_IMP_467 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Văn hoá, Thể thao và Du lịch | P2 | Positive |
| TC_IMP_468 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Xây dựng | P2 | Positive |
| TC_IMP_469 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Sở Y tế | P2 | Positive |
| TC_IMP_470 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Thanh tra tỉnh | P2 | Positive |
| TC_IMP_471 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Thi hành án dân sự tỉnh | P2 | Positive |
| TC_IMP_472 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Văn phòng UBND tỉnh | P2 | Positive |
| TC_IMP_473 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND tỉnh Cao Bằng | P2 | Positive |
| TC_IMP_474 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Phường Nùng Trí Cao | P2 | Positive |
| TC_IMP_475 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Phường Thục Phán | P2 | Positive |
| TC_IMP_476 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Phường Tân Giang | P2 | Positive |
| TC_IMP_477 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Bạch Đằng | P2 | Positive |
| TC_IMP_478 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Bảo Lâm | P2 | Positive |
| TC_IMP_479 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Bảo Lạc | P2 | Positive |
| TC_IMP_480 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Bế Văn Đàn | P2 | Positive |
| TC_IMP_481 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Ca Thành | P2 | Positive |
| TC_IMP_482 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Canh Tân | P2 | Positive |
| TC_IMP_483 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Cô Ba | P2 | Positive |
| TC_IMP_484 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Cần Yên | P2 | Positive |
| TC_IMP_485 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Cốc Pàng | P2 | Positive |
| TC_IMP_486 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Huy Giáp | P2 | Positive |
| TC_IMP_487 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Hà Quảng | P2 | Positive |
| TC_IMP_488 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Hòa An | P2 | Positive |
| TC_IMP_489 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Hưng Đạo | P2 | Positive |
| TC_IMP_490 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Hạ Lang | P2 | Positive |
| TC_IMP_491 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Hạnh Phúc | P2 | Positive |
| TC_IMP_492 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Khánh Xuân | P2 | Positive |
| TC_IMP_493 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Kim Đồng | P2 | Positive |
| TC_IMP_494 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Lý Bôn | P2 | Positive |
| TC_IMP_495 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Lý Quốc | P2 | Positive |
| TC_IMP_496 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Lũng Nặm | P2 | Positive |
| TC_IMP_497 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Minh Khai | P2 | Positive |
| TC_IMP_498 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Minh Tâm | P2 | Positive |
| TC_IMP_499 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Nam Quang | P2 | Positive |
| TC_IMP_500 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Nam Tuấn | P2 | Positive |
| TC_IMP_501 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Nguyên Bình | P2 | Positive |
| TC_IMP_502 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Nguyễn Huệ | P2 | Positive |
| TC_IMP_503 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Phan Thanh | P2 | Positive |
| TC_IMP_504 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Phục Hòa | P2 | Positive |
| TC_IMP_505 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Quang Hán | P2 | Positive |
| TC_IMP_506 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Quang Long | P2 | Positive |
| TC_IMP_507 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Quang Trung | P2 | Positive |
| TC_IMP_508 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Quảng Lâm | P2 | Positive |
| TC_IMP_509 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Quảng Uyên | P2 | Positive |
| TC_IMP_510 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Sơn Lộ | P2 | Positive |
| TC_IMP_511 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Tam Kim | P2 | Positive |
| TC_IMP_512 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Thanh Long | P2 | Positive |
| TC_IMP_513 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Thành Công | P2 | Positive |
| TC_IMP_514 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Thông Nông | P2 | Positive |
| TC_IMP_515 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Thạch An | P2 | Positive |
| TC_IMP_516 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Trà Lĩnh | P2 | Positive |
| TC_IMP_517 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Trùng Khánh | P2 | Positive |
| TC_IMP_518 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Trường Hà | P2 | Positive |
| TC_IMP_519 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Tĩnh Túc | P2 | Positive |
| TC_IMP_520 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Tổng Cọt | P2 | Positive |
| TC_IMP_521 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Vinh Quý | P2 | Positive |
| TC_IMP_522 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Xuân Trường | P2 | Positive |
| TC_IMP_523 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Yên Thổ | P2 | Positive |
| TC_IMP_524 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Đoài Dương | P2 | Positive |
| TC_IMP_525 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Đàm Thủy | P2 | Positive |
| TC_IMP_526 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Đình Phong | P2 | Positive |
| TC_IMP_527 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Đông Khê | P2 | Positive |
| TC_IMP_528 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Độc Lập | P2 | Positive |
| TC_IMP_529 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: HĐND Xã Đức Long | P2 | Positive |
| TC_IMP_530 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao | P2 | Positive |
| TC_IMP_531 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Phường Thục Phán | P2 | Positive |
| TC_IMP_532 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Phường Tân Giang | P2 | Positive |
| TC_IMP_533 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Bạch Đằng | P2 | Positive |
| TC_IMP_534 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Bảo Lâm | P2 | Positive |
| TC_IMP_535 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Bảo Lạc | P2 | Positive |
| TC_IMP_536 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Bế Văn Đàn | P2 | Positive |
| TC_IMP_537 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Ca Thành | P2 | Positive |
| TC_IMP_538 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Canh Tân | P2 | Positive |
| TC_IMP_539 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Cô Ba | P2 | Positive |
| TC_IMP_540 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Cần Yên | P2 | Positive |
| TC_IMP_541 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Cốc Pàng | P2 | Positive |
| TC_IMP_542 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Huy Giáp | P2 | Positive |
| TC_IMP_543 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Hà Quảng | P2 | Positive |
| TC_IMP_544 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Hòa An | P2 | Positive |
| TC_IMP_545 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Hưng Đạo | P2 | Positive |
| TC_IMP_546 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Hạ Lang | P2 | Positive |
| TC_IMP_547 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Hạnh Phúc | P2 | Positive |
| TC_IMP_548 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Khánh Xuân | P2 | Positive |
| TC_IMP_549 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Kim Đồng | P2 | Positive |
| TC_IMP_550 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Lý Bôn | P2 | Positive |
| TC_IMP_551 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Lý Quốc | P2 | Positive |
| TC_IMP_552 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Lũng Nặm | P2 | Positive |
| TC_IMP_553 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Minh Khai | P2 | Positive |
| TC_IMP_554 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Minh Tâm | P2 | Positive |
| TC_IMP_555 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Nam Quang | P2 | Positive |
| TC_IMP_556 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Nam Tuấn | P2 | Positive |
| TC_IMP_557 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Nguyên Bình | P2 | Positive |
| TC_IMP_558 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Nguyễn Huệ | P2 | Positive |
| TC_IMP_559 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Phan Thanh | P2 | Positive |
| TC_IMP_560 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Phục Hòa | P2 | Positive |
| TC_IMP_561 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Quang Hán | P2 | Positive |
| TC_IMP_562 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Quang Long | P2 | Positive |
| TC_IMP_563 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Quang Trung | P2 | Positive |
| TC_IMP_564 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Quảng Lâm | P2 | Positive |
| TC_IMP_565 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Quảng Uyên | P2 | Positive |
| TC_IMP_566 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Sơn Lộ | P2 | Positive |
| TC_IMP_567 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Tam Kim | P2 | Positive |
| TC_IMP_568 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Thanh Long | P2 | Positive |
| TC_IMP_569 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Thành Công | P2 | Positive |
| TC_IMP_570 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Thông Nông | P2 | Positive |
| TC_IMP_571 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Thạch An | P2 | Positive |
| TC_IMP_572 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Trà Lĩnh | P2 | Positive |
| TC_IMP_573 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Trùng Khánh | P2 | Positive |
| TC_IMP_574 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Trường Hà | P2 | Positive |
| TC_IMP_575 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Tĩnh Túc | P2 | Positive |
| TC_IMP_576 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Tổng Cọt | P2 | Positive |
| TC_IMP_577 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Vinh Quý | P2 | Positive |
| TC_IMP_578 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Xuân Trường | P2 | Positive |
| TC_IMP_579 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Yên Thổ | P2 | Positive |
| TC_IMP_580 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Đoài Dương | P2 | Positive |
| TC_IMP_581 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Đàm Thủy | P2 | Positive |
| TC_IMP_582 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Đình Phong | P2 | Positive |
| TC_IMP_583 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Đông Khê | P2 | Positive |
| TC_IMP_584 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Độc Lập | P2 | Positive |
| TC_IMP_585 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Đức Long | P2 | Positive |
| TC_IMP_586 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Phường Nùng Trí Cao | P2 | Positive |
| TC_IMP_587 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Phường Thục Phán | P2 | Positive |
| TC_IMP_588 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Phường Tân Giang | P2 | Positive |
| TC_IMP_589 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Bạch Đằng | P2 | Positive |
| TC_IMP_590 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Bảo Lâm | P2 | Positive |
| TC_IMP_591 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Bảo Lạc | P2 | Positive |
| TC_IMP_592 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Bế Văn Đàn | P2 | Positive |
| TC_IMP_593 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Ca Thành | P2 | Positive |
| TC_IMP_594 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Canh Tân | P2 | Positive |
| TC_IMP_595 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Cô Ba | P2 | Positive |
| TC_IMP_596 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Cần Yên | P2 | Positive |
| TC_IMP_597 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Cốc Pàng | P2 | Positive |
| TC_IMP_598 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Huy Giáp | P2 | Positive |
| TC_IMP_599 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Hà Quảng | P2 | Positive |
| TC_IMP_600 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Hòa An | P2 | Positive |
| TC_IMP_601 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Hưng Đạo | P2 | Positive |
| TC_IMP_602 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Hạ Lang | P2 | Positive |
| TC_IMP_603 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Hạnh Phúc | P2 | Positive |
| TC_IMP_604 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Khánh Xuân | P2 | Positive |
| TC_IMP_605 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Kim Đồng | P2 | Positive |
| TC_IMP_606 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Lý Bôn | P2 | Positive |
| TC_IMP_607 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Lý Quốc | P2 | Positive |
| TC_IMP_608 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Lũng Nặm | P2 | Positive |
| TC_IMP_609 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Minh Khai | P2 | Positive |
| TC_IMP_610 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Minh Tâm | P2 | Positive |
| TC_IMP_611 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Nam Quang | P2 | Positive |
| TC_IMP_612 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Nam Tuấn | P2 | Positive |
| TC_IMP_613 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Nguyên Bình | P2 | Positive |
| TC_IMP_614 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Nguyễn Huệ | P2 | Positive |
| TC_IMP_615 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Phan Thanh | P2 | Positive |
| TC_IMP_616 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Phục Hòa | P2 | Positive |
| TC_IMP_617 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Quang Hán | P2 | Positive |
| TC_IMP_618 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Quang Long | P2 | Positive |
| TC_IMP_619 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Quang Trung | P2 | Positive |
| TC_IMP_620 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Quảng Lâm | P2 | Positive |
| TC_IMP_621 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Quảng Uyên | P2 | Positive |
| TC_IMP_622 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Sơn Lộ | P2 | Positive |
| TC_IMP_623 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Tam Kim | P2 | Positive |
| TC_IMP_624 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Thanh Long | P2 | Positive |
| TC_IMP_625 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Thành Công | P2 | Positive |
| TC_IMP_626 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Thông Nông | P2 | Positive |
| TC_IMP_627 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Thạch An | P2 | Positive |
| TC_IMP_628 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Trà Lĩnh | P2 | Positive |
| TC_IMP_629 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Trùng Khánh | P2 | Positive |
| TC_IMP_630 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Trường Hà | P2 | Positive |
| TC_IMP_631 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Tĩnh Túc | P2 | Positive |
| TC_IMP_632 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Tổng Cọt | P2 | Positive |
| TC_IMP_633 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Vinh Quý | P2 | Positive |
| TC_IMP_634 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Xuân Trường | P2 | Positive |
| TC_IMP_635 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Yên Thổ | P2 | Positive |
| TC_IMP_636 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Đoài Dương | P2 | Positive |
| TC_IMP_637 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Đàm Thủy | P2 | Positive |
| TC_IMP_638 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Đình Phong | P2 | Positive |
| TC_IMP_639 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Đông Khê | P2 | Positive |
| TC_IMP_640 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Độc Lập | P2 | Positive |
| TC_IMP_641 | KB_IMP_F07 | Đơn vị xử lý chính hợp lệ: UBND Xã Đức Long | P2 | Positive |
| TC_IMP_642 | KB_IMP_F08 | Đối tượng viết thường | P1 | Positive |
| TC_IMP_643 | KB_IMP_F08 | Nguồn viết thường | P1 | Positive |
| TC_IMP_644 | KB_IMP_F09 | Đối tượng thiếu dấu tiếng Việt | P1 | Negative |
| TC_IMP_645 | KB_IMP_F10 | Nguồn không có trong danh mục | P1 | Negative |
| TC_IMP_646 | KB_IMP_F10 | Tình trạng gần giống nhưng sai một ký tự | P1 | Negative |
| TC_IMP_647 | KB_IMP_F10 | Lĩnh vực không có trong danh mục | P1 | Negative |
| TC_IMP_648 | KB_IMP_F11 | Lĩnh vực a - a | P1 | Negative |
| TC_IMP_649 | KB_IMP_F11 | Lĩnh vực aaa - aaa | P1 | Negative |
| TC_IMP_650 | KB_IMP_F12 | Tên đơn vị trùng nếu danh mục lúc chạy có tên trùng | P2 | Negative |
| TC_IMP_651 | KB_IMP_F13 | Import mẫu đã tải trước khi danh mục đổi | P2 | Negative |
| TC_IMP_652 | KB_IMP_F14 | Mẫu công nhân;phụ nữ viết thường | P1 | Negative |
| TC_IMP_653 | KB_IMP_F14 | Mẫu nông dân viết thường | P1 | Negative |
| TC_IMP_654 | KB_IMP_F14 | Mẫu Người cao tuổi;cựu chiến binh | P1 | Negative |
| TC_IMP_655 | KB_IMP_F14 | Xã/phường HĐND Phường Thục Phán | P1 | Negative |
| TC_IMP_656 | KB_IMP_F14 | Đơn vị phối hợp Sở Tài nguyên và Môi trường Cao Bằng | P1 | Negative |
| TC_IMP_657 | KB_IMP_F15 | Lĩnh vực CHƯA PHÂN LOẠI | P1 | Negative |
| TC_IMP_658 | KB_IMP_F15 | Lĩnh vực tên viết hoa không kèm mã | P1 | Negative |
| TC_IMP_659 | KB_IMP_F16 | Biến thể lĩnh vực LV00 | P1 | Negative |
| TC_IMP_660 | KB_IMP_F16 | Biến thể lĩnh vực Chưa phân loại | P1 | Negative |
| TC_IMP_661 | KB_IMP_F16 | Biến thể lĩnh vực CHƯA PHÂN LOẠI | P1 | Negative |
| TC_IMP_662 | KB_IMP_F16 | Biến thể lĩnh vực chưa phân loại | P1 | Negative |
| TC_IMP_663 | KB_IMP_F16 | Biến thể lĩnh vực LV00 -  Chưa phân loại | P1 | Negative |
| TC_IMP_664 | KB_IMP_F17 | Lĩnh vực LV04 có dấu phẩy và chấm phẩy | P1 | Positive |
| TC_IMP_665 | KB_IMP_F17 | Lĩnh vực LV14 có dấu phẩy và chấm phẩy | P1 | Positive |
| TC_IMP_666 | KB_IMP_F18 | Ghi mã TXCT tại cột G | P2 | Negative |
| TC_IMP_667 | KB_IMP_F18 | Ghi mã LV01 tại cột K | P2 | Negative |
| TC_IMP_668 | KB_IMP_F18 | Ghi mã LV00 tại cột K | P2 | Negative |
| TC_IMP_669 | KB_IMP_F18 | Ghi mã NEW tại cột S | P2 | Negative |
| TC_IMP_670 | KB_IMP_F19 | Công khai Dashboard = Yes | P2 | Negative |
| TC_IMP_671 | KB_IMP_F19 | Công khai Dashboard = 1 | P2 | Negative |
| TC_IMP_672 | KB_IMP_F19 | Công khai Dashboard = true | P2 | Negative |
| TC_IMP_673 | KB_IMP_F19 | Công khai Dashboard = có  | P2 | Negative |
| TC_IMP_674 | KB_IMP_F19 | Công khai Dashboard = CÓ | P2 | Negative |
| TC_IMP_675 | KB_IMP_F20 | Giá trị giả thêm vào sheet DanhMuc | P1 | Negative |
| TC_IMP_676 | KB_IMP_F21 | Mẫu production không chứa a - a | P1 | Positive |
| TC_IMP_677 | KB_IMP_F22 | Đơn vị có hậu tố: Sở Tài chính Cao Bằng | P1 | Negative |
| TC_IMP_678 | KB_IMP_F22 | Đơn vị có hậu tố: Sở Xây dựng Cao Bằng | P1 | Negative |
| TC_IMP_679 | KB_IMP_F22 | Đơn vị có hậu tố: Sở Nội vụ Cao Bằng | P1 | Negative |
| TC_IMP_680 | KB_IMP_F22 | Đơn vị có hậu tố: Sở Tài nguyên và Môi trường Cao Bằng | P1 | Negative |
| TC_IMP_681 | KB_IMP_F23 | Sao chép 5 dòng mẫu sang sheet import | P2 | Negative |
| TC_IMP_682 | KB_IMP_F24 | STT và ngày dạng chuỗi như mẫu | P1 | Positive |

## W7 · Đa giá trị và quy tắc theo tình trạng

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_683 | KB_IMP_G01 | Một đối tượng và một đơn vị phối hợp | P1 | Positive |
| TC_IMP_684 | KB_IMP_G02 | Nhiều đối tượng cách nhau bằng dấu chấm phẩy không có khoảng trắng | P1 | Positive |
| TC_IMP_685 | KB_IMP_G03 | Nhiều đơn vị phối hợp cách nhau bằng dấu chấm phẩy có khoảng trắng | P1 | Positive |
| TC_IMP_686 | KB_IMP_G04 | Nhiều đối tượng cách nhau bằng dấu phẩy | P1 | Negative |
| TC_IMP_687 | KB_IMP_G04 | Nhiều đối tượng cách nhau bằng dấu gạch đứng | P1 | Negative |
| TC_IMP_688 | KB_IMP_G05 | Đối tượng bị lặp | P2 | Negative |
| TC_IMP_689 | KB_IMP_G06 | Một đối tượng đúng và một đối tượng sai | P1 | Negative |
| TC_IMP_690 | KB_IMP_G07 | Đối tượng cắt cụt phụ n | P1 | Negative |
| TC_IMP_691 | KB_IMP_G08 | Hai dấu chấm phẩy liên tiếp | P2 | Negative |
| TC_IMP_692 | KB_IMP_G08 | Dấu chấm phẩy ở đầu | P2 | Negative |
| TC_IMP_693 | KB_IMP_G08 | Dấu chấm phẩy ở cuối | P2 | Negative |
| TC_IMP_694 | KB_IMP_G09 | Nhiều đối tượng cách nhau bằng dấu gạch chéo | P2 | Negative |
| TC_IMP_695 | KB_IMP_G09 | Nhiều đối tượng cách nhau bằng xuống dòng | P2 | Negative |
| TC_IMP_696 | KB_IMP_G10 | Cả 9 đối tượng trong một ô | P2 | Boundary |
| TC_IMP_697 | KB_IMP_G10 | 50 đơn vị phối hợp trong một ô | P2 | Boundary |
| TC_IMP_698 | KB_IMP_G10 | Ô phối hợp rất dài | P2 | Boundary |
| TC_IMP_699 | KB_IMP_G11 | Đơn vị phối hợp trùng đơn vị xử lý chính | P2 | Negative |
| TC_IMP_701 | KB_IMP_H01 | Luồng thành công tình trạng Đang xử lý tại xã/phường | P1 | Positive |
| TC_IMP_703 | KB_IMP_H01 | Luồng thành công tình trạng MTTQ tỉnh tiếp nhận | P1 | Positive |
| TC_IMP_704 | KB_IMP_H01 | Luồng thành công tình trạng Đã nộp lên HĐND tỉnh | P1 | Positive |
| TC_IMP_705 | KB_IMP_H01 | Luồng thành công tình trạng Đã trình UBND tỉnh | P1 | Positive |
| TC_IMP_707 | KB_IMP_H01 | Luồng thành công tình trạng Đã trình trung ương | P1 | Positive |
| TC_IMP_708 | KB_IMP_H02 | Đã giải quyết tại xã/phường thiếu N | P1 | Negative |
| TC_IMP_709 | KB_IMP_H02 | Đã giải quyết tại xã/phường thiếu O | P1 | Negative |
| TC_IMP_710 | KB_IMP_H02 | Đã giải quyết tại xã/phường thiếu P | P1 | Negative |
| TC_IMP_711 | KB_IMP_H02 | Đã giải quyết tại xã/phường thiếu N và O | P1 | Negative |
| TC_IMP_712 | KB_IMP_H02 | Đã giải quyết tại xã/phường thiếu N và P | P1 | Negative |
| TC_IMP_713 | KB_IMP_H02 | Đã giải quyết tại xã/phường thiếu O và P | P1 | Negative |
| TC_IMP_714 | KB_IMP_H02 | Đã giải quyết tại xã/phường thiếu N, O và P | P1 | Negative |
| TC_IMP_715 | KB_IMP_H03 | Mới tiếp nhận nhưng có kết quả, số văn bản và ngày nộp | P2 | Negative |
| TC_IMP_716 | KB_IMP_H04 | Đã giao sở/ngành để trống đơn vị xử lý chính | P1 | Negative |
| TC_IMP_717 | KB_IMP_H04 | Đã giao sở/ngành có đơn vị xử lý chính | P1 | Positive |
| TC_IMP_718 | KB_IMP_H05 | Đã trình UBND tỉnh để trống đơn vị xử lý chính | P2 | Negative |
| TC_IMP_719 | KB_IMP_H05 | Đã trình UBND tỉnh có đơn vị xử lý chính | P2 | Positive |
| TC_IMP_720 | KB_IMP_H05 | Đã trình trung ương để trống đơn vị xử lý chính | P2 | Negative |
| TC_IMP_721 | KB_IMP_H05 | Đã trình trung ương có đơn vị xử lý chính | P2 | Positive |
| TC_IMP_722 | KB_IMP_H06 | Đã nộp lên HĐND tỉnh để trống đơn vị xử lý chính | P2 | Positive |
| TC_IMP_723 | KB_IMP_H07 | Mới tiếp nhận để trống cột J | P2 | Negative |
| TC_IMP_724 | KB_IMP_H07 | Mới tiếp nhận để trống cột U | P2 | Negative |
| TC_IMP_725 | KB_IMP_H07 | Đang xử lý tại xã/phường để trống cột J | P2 | Negative |
| TC_IMP_726 | KB_IMP_H07 | Đang xử lý tại xã/phường để trống cột U | P2 | Negative |
| TC_IMP_727 | KB_IMP_H07 | Đã giải quyết tại xã/phường để trống cột J | P2 | Negative |
| TC_IMP_728 | KB_IMP_H07 | Đã giải quyết tại xã/phường để trống cột U | P2 | Negative |
| TC_IMP_729 | KB_IMP_H07 | MTTQ tỉnh tiếp nhận để trống cột J | P2 | Negative |
| TC_IMP_730 | KB_IMP_H07 | MTTQ tỉnh tiếp nhận để trống cột U | P2 | Negative |
| TC_IMP_731 | KB_IMP_H07 | Đã nộp lên HĐND tỉnh để trống cột J | P2 | Negative |
| TC_IMP_732 | KB_IMP_H07 | Đã nộp lên HĐND tỉnh để trống cột U | P2 | Negative |
| TC_IMP_733 | KB_IMP_H07 | Đã trình UBND tỉnh để trống cột J | P2 | Negative |
| TC_IMP_734 | KB_IMP_H07 | Đã trình UBND tỉnh để trống cột U | P2 | Negative |
| TC_IMP_735 | KB_IMP_H07 | Đã giao sở/ngành để trống cột J | P2 | Negative |
| TC_IMP_736 | KB_IMP_H07 | Đã giao sở/ngành để trống cột U | P2 | Negative |
| TC_IMP_737 | KB_IMP_H07 | Đã trình trung ương để trống cột J | P2 | Negative |
| TC_IMP_738 | KB_IMP_H07 | Đã trình trung ương để trống cột U | P2 | Negative |
| TC_IMP_739 | KB_IMP_H08 | Mới tiếp nhận đã có đủ kết quả | P2 | Negative |
| TC_IMP_740 | KB_IMP_H09 | Đang xử lý tại xã/phường để trống xã/phường thụ lý | P2 | Negative |
| TC_IMP_741 | KB_IMP_H10 | Địa chỉ và xã/phường thụ lý khác nhau | P3 | Negative |
| TC_IMP_742 | KB_IMP_H11 | Nguồn TXCT và ghi chú nguồn trống | P3 | Positive |
| TC_IMP_743 | KB_IMP_H12 | Đơn vị phối hợp toàn giá trị sai | P2 | Negative |
| TC_IMP_744 | KB_IMP_H12 | Có đơn vị xử lý chính khi trạng thái mới tiếp nhận | P2 | Positive |

## W8 · Kết quả import và dữ liệu sau import

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_745 | KB_IMP_I01 | File toàn dòng hợp lệ | P1 | Positive |
| TC_IMP_746 | KB_IMP_I02 | File toàn dòng lỗi | P1 | Negative |
| TC_IMP_748 | KB_IMP_I04 | Thông báo lỗi nêu số dòng thật | P1 | Negative |
| TC_IMP_749 | KB_IMP_I05 | Tải file lỗi nếu hệ thống có | P2 | Negative |
| TC_IMP_750 | KB_IMP_I06 | Tổng thành công, lỗi và bỏ qua | P1 | Negative |
| TC_IMP_751 | KB_IMP_I07 | Dòng lỗi không để lại dữ liệu nửa vời | P1 | Negative |
| TC_IMP_752 | KB_IMP_I08 | Sửa file lỗi rồi import lại | P1 | Positive |
| TC_IMP_753 | KB_IMP_I09 | Dòng lỗi sau dòng trống phải báo đúng dòng Excel | P1 | Negative |
| TC_IMP_754 | KB_IMP_I10 | Nhiều dòng lỗi trong một file | P1 | Negative |
| TC_IMP_755 | KB_IMP_I11 | Một dòng có nhiều lỗi | P1 | Negative |
| TC_IMP_756 | KB_IMP_I12 | Thông báo nhiều lỗi không lộ thông tin nội bộ | P2 | Negative |
| TC_IMP_757 | KB_IMP_I13 | Sửa ô bắt buộc thành rỗng trên lưới xem trước | P1 | Negative |
| TC_IMP_758 | KB_IMP_I13 | Sửa ngày sai trên lưới xem trước | P1 | Negative |
| TC_IMP_759 | KB_IMP_I14 | Xóa một dòng trên lưới xem trước rồi lưu | P1 | Positive |
| TC_IMP_760 | KB_IMP_I15 | Lưu hai lần liên tiếp cùng một lần xem trước | P1 | Negative |
| TC_IMP_761 | KB_IMP_I16 | Xem trước rồi dừng, chưa lưu | P1 | Positive |
| TC_IMP_762 | KB_IMP_I17 | Thông báo lỗi bằng tiếng Việt | P2 | Negative |
| TC_IMP_763 | KB_IMP_J01 | Đối chiếu đủ 21 cột sau import | P1 | Positive |
| TC_IMP_764 | KB_IMP_J02 | Đối chiếu mã danh mục sau import | P1 | Positive |
| TC_IMP_765 | KB_IMP_J03 | Dữ liệu sau import của tình trạng Mới tiếp nhận | P1 | Positive |
| TC_IMP_766 | KB_IMP_J03 | Dữ liệu sau import của tình trạng Đang xử lý tại xã/phường | P1 | Positive |
| TC_IMP_767 | KB_IMP_J03 | Dữ liệu sau import của tình trạng Đã giải quyết tại xã/phường | P1 | Positive |
| TC_IMP_768 | KB_IMP_J03 | Dữ liệu sau import của tình trạng MTTQ tỉnh tiếp nhận | P1 | Positive |
| TC_IMP_769 | KB_IMP_J03 | Dữ liệu sau import của tình trạng Đã nộp lên HĐND tỉnh | P1 | Positive |
| TC_IMP_770 | KB_IMP_J03 | Dữ liệu sau import của tình trạng Đã trình UBND tỉnh | P1 | Positive |
| TC_IMP_771 | KB_IMP_J03 | Dữ liệu sau import của tình trạng Đã giao sở/ngành | P1 | Positive |
| TC_IMP_772 | KB_IMP_J03 | Dữ liệu sau import của tình trạng Đã trình trung ương | P1 | Positive |
| TC_IMP_773 | KB_IMP_J04 | Hồ sơ vừa import hiện trên danh sách và chi tiết | P1 | Positive |
| TC_IMP_774 | KB_IMP_J05 | Công khai Dashboard = Có với Mới tiếp nhận | P1 | Security |
| TC_IMP_775 | KB_IMP_J05 | Công khai Dashboard = Có với Đã giải quyết tại xã/phường | P1 | Security |
| TC_IMP_776 | KB_IMP_J05 | Công khai Dashboard = Có với Đã trình trung ương | P1 | Security |
| TC_IMP_777 | KB_IMP_J06 | Công khai Dashboard để trống | P1 | Positive |
| TC_IMP_778 | KB_IMP_J07 | Người tạo và thời điểm tạo | P2 | Positive |
| TC_IMP_779 | KB_IMP_J08 | STT có được lưu hay không | P3 | Positive |

## W9 · Trùng lặp, chỉ ghi nhận

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_780 | KB_IMP_K01 | Import cùng file hai lần | P1 | Negative |
| TC_IMP_781 | KB_IMP_K02 | Hai dòng giống hệt trong một file | P1 | Negative |
| TC_IMP_782 | KB_IMP_K03 | Trùng tên, điện thoại và ngày tiếp nhận với hồ sơ đã có | P1 | Negative |
| TC_IMP_783 | KB_IMP_K03 | Trùng tên và nội dung với hồ sơ đã có | P1 | Negative |
| TC_IMP_784 | KB_IMP_K04 | Hai tài khoản import cùng dữ liệu cùng lúc | P1 | Negative |
| TC_IMP_785 | KB_IMP_K05 | Hai dòng chỉ khác hoa thường | P2 | Negative |
| TC_IMP_786 | KB_IMP_K06 | Cùng người, cùng nội dung, khác ngày | P2 | Negative |
| TC_IMP_787 | KB_IMP_K07 | Hai dòng trùng STT nhưng khác nội dung | P2 | Negative |
| TC_IMP_788 | KB_IMP_K08 | Import trong lúc danh mục đang được sửa | P2 | Negative |

## W10 · Quy mô và giới hạn

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_789 | KB_IMP_L01 | File 1 dòng hợp lệ | P2 | Performance |
| TC_IMP_790 | KB_IMP_L01 | File 2 dòng hợp lệ | P2 | Performance |
| TC_IMP_791 | KB_IMP_L01 | File 10 dòng hợp lệ | P2 | Performance |
| TC_IMP_792 | KB_IMP_L01 | File 100 dòng hợp lệ | P2 | Performance |
| TC_IMP_793 | KB_IMP_L01 | File 999 dòng hợp lệ | P1 | Performance |
| TC_IMP_795 | KB_IMP_L02 | File 999 dòng hợp lệ | P1 | Boundary |
| TC_IMP_797 | KB_IMP_L04 | File 2000 dòng | P2 | Performance |
| TC_IMP_798 | KB_IMP_L04 | File 5000 dòng | P2 | Performance |
| TC_IMP_799 | KB_IMP_L04 | File 10000 dòng | P2 | Performance |
| TC_IMP_800 | KB_IMP_L04 | File 100000 dòng | P2 | Performance |
| TC_IMP_801 | KB_IMP_L05 | Chỉ có dữ liệu ở dòng 1001 | P1 | Boundary |
| TC_IMP_802 | KB_IMP_L05 | Chỉ có dữ liệu ở dòng 1002 | P1 | Boundary |
| TC_IMP_803 | KB_IMP_L05 | Chỉ có dữ liệu ở dòng 5000 | P1 | Boundary |
| TC_IMP_804 | KB_IMP_L06 | Dữ liệu ở dòng 600 và dòng 1001 | P1 | Boundary |
| TC_IMP_805 | KB_IMP_L07 | Một dòng lỗi trong file 1000 dòng | P1 | Negative |
| TC_IMP_806 | KB_IMP_L08 | Cả 1000 dòng đều lỗi | P2 | Performance |
| TC_IMP_807 | KB_IMP_L09 | Nhiều dòng có nội dung dài | P2 | Performance |
| TC_IMP_808 | KB_IMP_L10 | Tải lại trang khi đang kiểm tra file | P2 | Negative |
| TC_IMP_809 | KB_IMP_L10 | Đóng tab khi đang lưu | P2 | Negative |
| TC_IMP_810 | KB_IMP_L10 | Mất mạng khi đang lưu | P2 | Negative |
| TC_IMP_811 | KB_IMP_L11 | Ghi thời gian nếu lần import kéo dài | P3 | Performance |

## W11 · Phân quyền và bảo mật

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_813 | KB_IMP_M02 | Gửi file khi chưa đăng nhập | P1 | Security |
| TC_IMP_814 | KB_IMP_M02 | Gửi file khi phiên đã hết | P1 | Security |
| TC_IMP_815 | KB_IMP_M02 | Tài khoản bị khóa sau khi đã mở màn import | P1 | Security |
| TC_IMP_816 | KB_IMP_M03 | Tài khoản phường import hồ sơ phường khác | P1 | Security |
| TC_IMP_817 | KB_IMP_M03 | Tài khoản phường import dòng để trống xã/phường | P1 | Security |
| TC_IMP_818 | KB_IMP_M04 | File xlsm có macro | P1 | Security |
| TC_IMP_819 | KB_IMP_M04 | File có liên kết ngoài | P1 | Security |
| TC_IMP_820 | KB_IMP_M05 | Tên file chứa đường dẫn đi lên | P1 | Security |
| TC_IMP_821 | KB_IMP_M06 | Công thức đã lưu không bị thực thi khi mở lại | P1 | Security |
| TC_IMP_822 | KB_IMP_M07 | Gửi file trực tiếp tới địa chỉ upload | P1 | Security |
| TC_IMP_823 | KB_IMP_M08 | Các vai được ghi là có quyền import | P1 | Security |
| TC_IMP_824 | KB_IMP_M09 | Mở lại hồ sơ có nội dung script | P1 | Security |
| TC_IMP_825 | KB_IMP_M10 | File XML có thực thể ngoài | P1 | Security |

## W12 · Giao diện, trình duyệt và tương thích file

| Mã TC | Kịch bản | Tiêu đề | Ưu tiên | Loại |
|---|---|---|---|---|
| TC_IMP_826 | KB_IMP_N01 | Thông báo màn import bằng tiếng Việt | P2 | Positive |
| TC_IMP_827 | KB_IMP_N02 | Các nút trên luồng import | P2 | Positive |
| TC_IMP_828 | KB_IMP_N03 | Màn import ở chiều rộng hẹp | P3 | Positive |
| TC_IMP_829 | KB_IMP_N04 | Import trên Chrome | P3 | Positive |
| TC_IMP_830 | KB_IMP_N04 | Import trên Edge | P3 | Positive |
| TC_IMP_831 | KB_IMP_N04 | Import trên Firefox | P3 | Positive |
| TC_IMP_832 | KB_IMP_N04 | Import trên Safari | P3 | Positive |
| TC_IMP_833 | KB_IMP_N05 | Tiếng Việt có dấu hiển thị đúng sau import | P2 | Positive |
| TC_IMP_834 | KB_IMP_N06 | Bấm kiểm tra khi chưa chọn file | P2 | Negative |
| TC_IMP_835 | KB_IMP_N06 | Chọn file rồi bỏ chọn | P2 | Negative |
| TC_IMP_836 | KB_IMP_N06 | Chọn nhiều file cùng lúc | P2 | Negative |
| TC_IMP_837 | KB_IMP_N06 | Kéo thả một thư mục | P3 | Negative |
| TC_IMP_838 | KB_IMP_N07 | File đang mở trong Excel | P2 | Negative |
| TC_IMP_839 | KB_IMP_N07 | File bị sửa sau khi chọn | P2 | Negative |
| TC_IMP_840 | KB_IMP_N08 | Bấm lưu nhiều lần liên tiếp | P1 | Negative |
| TC_IMP_841 | KB_IMP_N08 | Hai tab cùng import một file | P1 | Negative |
| TC_IMP_842 | KB_IMP_N09 | Ngắt mạng giữa lúc upload | P3 | Negative |
| TC_IMP_843 | KB_IMP_N10 | Mở màn import trên trình duyệt điện thoại | P3 | Positive |
| TC_IMP_844 | KB_IMP_N11 | Hết phiên khi đang xem trước rồi bấm lưu | P1 | Security |
| TC_IMP_845 | KB_IMP_O01 | File lưu từ Excel 2016 | P3 | Positive |
| TC_IMP_846 | KB_IMP_O01 | File lưu từ Excel 365 | P3 | Positive |
| TC_IMP_847 | KB_IMP_O02 | File lưu từ LibreOffice | P3 | Positive |
| TC_IMP_848 | KB_IMP_O03 | File lưu từ Google Sheets | P3 | Positive |
| TC_IMP_849 | KB_IMP_O04 | File lưu từ Excel trên Mac | P3 | Positive |
| TC_IMP_850 | KB_IMP_O05 | File lưu từ WPS | P3 | Positive |
| TC_IMP_851 | KB_IMP_O05 | File script không có style và shared strings | P3 | Positive |
| TC_IMP_852 | KB_IMP_O05 | File script không có dimension | P3 | Positive |
| TC_IMP_853 | KB_IMP_O06 | File 1000 dòng tạo bằng Excel và bằng script | P1 | Boundary |
