# PHẦN 2 – Kịch bản test import hồ sơ từ Excel

- Ngày: 2026-12-11
- Mẫu đối chiếu: `mau-import-uat-20261211.xlsx` và `mau-import-prod-20261211.xlsx`
- Đề xuất dùng khi viết case: `phan-1-tra-loi-20261211.md`
- Trạng thái: kịch bản để duyệt phạm vi. Chưa sinh testcase chi tiết.

Ưu tiên P1 áp cho file rỗng, thiếu cột hoặc sai header, trường bắt buộc, dòng trống xen kẽ, danh mục sai, ngày sai, quy mô 1000/1001 dòng, injection, quyền truy cập, import lặp.

Kết quả mong đợi của case sẽ gắn «theo đề xuất câu n», `[CHỐT]`, «quan sát», hoặc «chờ bảng BA câu 8» đúng như bản trả lời Phần 1.

| Mã kịch bản | Nhóm | Mô tả | Mức ưu tiên | Kỹ thuật áp dụng |
|---|---|---|---|---|
| KB_IMP_A01 | A | Tải mẫu bằng nút «Tải mẫu Excel». File trả về tên `HoSo_Import.xlsx`, có 3 sheet `HoSo_Import`, `TinhHuong_Mau`, `DanhMuc`, đủ 21 header cột A–U. | P1 | EP, kiểm tra cấu trúc |
| KB_IMP_A02 | A | Đối chiếu header đúng từng ký tự, gồm «Bạn thuộc đối tượng *» và «Tình trạng import  *» có hai dấu cách trước dấu *. | P1 | EP |
| KB_IMP_A03 | A | Sheet `HoSo_Import` của mẫu mới chỉ có header. Validation danh sách phủ dòng 2–1001. | P2 | BVA vùng validation |
| KB_IMP_A04 | A | Mẫu production có 17 lĩnh vực LV00–LV16. Mẫu UAT có thêm «a - a» và «aaa - aaa». | P1 | EP, bẫy 3 |
| KB_IMP_A05 | A | Named range `DM_LINH_VUC` là `DanhMuc!$A$2:$A$20` trên UAT và `DanhMuc!$A$2:$A$18` trên production. Các named range còn lại: `DM_DOI_TUONG`, `DM_NGUON_TIEP_NHAN`, `DM_TINH_TRANG_IMPORT`, `DM_XA_PHUONG_THU_LY`, `DM_DON_VI_XU_LY_CHINH`, `DM_CONG_KHAI`. | P2 | Kiểm tra cấu trúc |
| KB_IMP_A06 | A | Tải mẫu khi chưa đăng nhập, hết phiên, hoặc tài khoản không có quyền import. | P1 | Phân quyền |
| KB_IMP_A07 | A | Tải mẫu nhiều lần liên tiếp. Nội dung header và danh mục của cùng một môi trường giữ nguyên giữa các lần tải trong cùng ngày. | P3 | Error guessing |
| KB_IMP_B01 | B | Upload `.xls`, `.csv`, `.txt`, `.xlsm`, `.xlsb`, `.ods`, `.tsv`, `.pdf`, `.docx`, `.zip`, `.exe` đổi đuôi `.xlsx`. Màn hình ghi chỉ nhận `.xlsx`. | P1 | EP định dạng, P6.2 |
| KB_IMP_B02 | B | File 0 byte đổi đuôi `.xlsx`; file `.xlsx` bị cắt cụt; file `.zip` đổi đuôi `.xlsx`. | P1 | EP, P1.1, P6.2 |
| KB_IMP_B03 | B | Workbook không có sheet dùng được; sheet `HoSo_Import` chỉ có header; sheet bị xóa cả header. | P1 | EP, P1.2, P1.3, P1.4 |
| KB_IMP_B04 | B | File `.xlsx` có mật khẩu mở; file chỉ bảo vệ sheet. | P1 | Error guessing, P6.2 |
| KB_IMP_B05 | B | Sai tên sheet; thiếu sheet; thừa sheet; đổi thứ tự sheet; sheet đầu tiên không phải `HoSo_Import`; có hai sheet cùng cấu trúc. | P1 | EP, P3.12 |
| KB_IMP_B06 | B | Thiếu một cột; thiếu cột bắt buộc; thừa cột ở đầu, giữa, cuối; đổi thứ tự cột; đảo A với B; đảo toàn bộ thứ tự. | P1 | EP, P3.1, P3.2, P3.3 |
| KB_IMP_B07 | B | Header sai chính tả, mất dấu, mất dấu `*`, thừa hoặc thiếu khoảng trắng, khác hoa/thường, thêm zero-width space hoặc NBSP. Riêng header S phải đối chiếu đúng hai dấu cách. | P1 | EP, P3.4 |
| KB_IMP_B08 | B | Header trùng tên ở hai cột. | P1 | Error guessing, P3.5 |
| KB_IMP_B09 | B | Header nằm dòng 2; có dòng tiêu đề hoặc ghi chú phía trên header. | P1 | Error guessing, P3.6 |
| KB_IMP_B10 | B | Ô merge ở header hoặc ở dòng dữ liệu. | P2 | Error guessing, P3.7 |
| KB_IMP_B11 | B | Ẩn cột, ẩn dòng, ẩn sheet, sheet very hidden có dữ liệu. | P2 | Error guessing, P3.8 |
| KB_IMP_B12 | B | Bật AutoFilter và lọc bớt dòng rồi lưu; sắp xếp lại; freeze pane; group dòng; chuyển vùng thành Excel Table. | P2 | Error guessing, P3.9, P3.10 |
| KB_IMP_B13 | B | Xóa validation; xóa named range `DM_*`; xóa hoặc đổi tên sheet `DanhMuc`; sửa giá trị trong `DanhMuc` rồi import. | P1 | Error guessing, P3.11, câu 22 |
| KB_IMP_B14 | B | Dùng mẫu cũ thiếu cột F; dùng mẫu hệ thống khác; dùng file tự tạo không theo mẫu. | P1 | EP, P3.13, câu 21 |
| KB_IMP_B15 | B | Đưa nguyên sheet `TinhHuong_Mau`, header cột F là «Thuộc Đối tượng», vào chỗ dữ liệu import. | P1 | EP, câu 21, `[CHỐT]` tương thích ngược |
| KB_IMP_B16 | B | Dòng trống xen kẽ theo các mẫu P2.1 đến P2.10, gồm D _ D. | P1 | EP bố cục dòng, P2 |
| KB_IMP_B17 | B | Dòng chỉ chứa STT; dòng chỉ có khoảng trắng, Tab, xuống dòng; dòng chỉ có định dạng làm used range phình. | P1 | EP, P1.5, P1.6, P1.7 |
| KB_IMP_B18 | B | Chỉ có dữ liệu ở `TinhHuong_Mau`, sheet `HoSo_Import` trống. | P1 | EP, P1.8 |
| KB_IMP_B19 | B | Dữ liệu bắt đầu từ cột B hoặc từ dòng 3. | P2 | Error guessing, P2.8 |
| KB_IMP_B20 | B | Ô chứa công thức, gồm `=1+1`, `=TODAY()`, lỗi `#DIV/0!`, `#N/A`, `#REF!`, `#VALUE!`, `#NAME?`, tham chiếu file ngoài, công thức vòng. | P2 | Error guessing, P4.7, câu 27 |
| KB_IMP_B21 | B | File khoảng 1 MB, khoảng 100 MB, và các mốc quanh giới hạn 200 MB theo cả hai cách hiểu: 200 × 1024 × 1024 byte và 200.000.000 byte. | P1 | BVA, câu 26, P5.2 |
| KB_IMP_B22 | B | File có 22 cột, hơn 256 cột, và 16.384 cột. | P3 | BVA số cột, P5.3 |
| KB_IMP_B23 | B | Ký tự đặc biệt trong tên file: tiếng Việt, `#`, `%`, `&`, `..\\`, `../`, khoảng trắng, emoji, không có đuôi, tên rất dài, trùng tên file đã upload. | P2 | Error guessing, P6.3, M |
| KB_IMP_C01 | C | Bỏ trống lần lượt từng cột bắt buộc F, G, I, K, L, S. Mỗi cột một luồng. | P1 | EP, câu 1 |
| KB_IMP_C02 | C | Bỏ trống hai hoặc ba cột bắt buộc trên cùng một dòng. | P1 | Bảng quyết định, P4.1 |
| KB_IMP_C03 | C | Bỏ trống cả sáu cột bắt buộc trên cùng một dòng. | P1 | EP, P4.1 |
| KB_IMP_C04 | C | Trường bắt buộc chỉ có dấu cách, Tab, xuống dòng, hoặc NBSP. | P1 | EP, câu 1 |
| KB_IMP_C05 | C | Trường bắt buộc chứa `-`, `N/A`, `null`, `NULL`, `undefined`, `0`, `.`. | P1 | Error guessing, P4.2 |
| KB_IMP_C06 | C | Một dòng thiếu nhiều trường bắt buộc: ghi nhận hệ thống báo đủ lỗi hay chỉ lỗi đầu. | P1 | Câu 16, `[CHỐT]` |
| KB_IMP_D01 | D | Đo độ dài các cột text tại 0, 1, 255, 256, 500, 1000, 2000, 4000, 4001, 10000 với cột L, và 32767. Dùng chuỗi tiếng Việt có dấu và chuỗi emoji. Chỉ ghi độ dài đo được và hành vi quan sát. | P2 | BVA đo, câu 13, P4.3 |
| KB_IMP_D02 | D | Kiểu ô lệch với nội dung kỳ vọng trên từng cột A–U: số thay chữ, chữ thay ngày, boolean, phần trăm, tiền tệ, dạng khoa học `1E+10`. | P2 | EP kiểu ô, P4.9 |
| KB_IMP_D03 | D | Cột C và D để trống. Hai cột này không có dấu `*`. | P2 | EP, câu 14 |
| KB_IMP_D04 | D | Điện thoại 10 số, đầu số 03, 05, 07, 08, 09. Mẫu đang dùng đầu 09. | P2 | EP, câu 14 |
| KB_IMP_D05 | D | Điện thoại 8, 9, 11, 12 số; có chữ; `+84`; `84`; có dấu cách, gạch, chấm; nhiều số; đầu số không dùng trong đề xuất; toàn số 0; số Ả Rập. | P2 | EP, BVA độ dài số, P4.11. `+84`, `84`, dấu cách, nhiều số, số bàn 11 số: `[CHỐT]` |
| KB_IMP_D06 | D | Ô điện thoại kiểu Number làm mất số 0 đầu: giá trị lưu trong ô là `912345678`. | P2 | Error guessing, câu 14 |
| KB_IMP_D07 | D | Email thiếu `@`, thiếu domain, hai `@`, có khoảng trắng, có dấu phẩy, nhiều email, khác hoa/thường, có dấu tiếng Việt, dài hơn 254, `a@b`, `a@b.c`, `.@x.com`. Email hợp lệ duy nhất trên mẫu là `vana@email.com`. | P2 | EP, P4.12 |
| KB_IMP_D08 | D | Tiếng Việt dạng NFC và dạng NFD trên cột tên, địa chỉ, nội dung và danh mục. | P2 | EP Unicode, P4.4 |
| KB_IMP_D09 | D | Emoji, chữ Trung/Nhật/Ả Rập, ký tự full-width, zero-width space, NBSP. | P2 | Error guessing, P4.4 |
| KB_IMP_D10 | D | Xuống dòng trong ô, Tab trong ô, ký tự điều khiển, null byte. | P2 | Error guessing, P4.4 |
| KB_IMP_D11 | D | Chuỗi `<script>alert(1)</script>`, `<img src=x onerror=...>`, `' OR 1=1 --`, `'; DROP TABLE x;--`, `${7*7}`, `{{7*7}}`, `../../etc/passwd`, `%00`. Sau khi lưu phải mở lại màn hình để xem có bị thực thi hay lộ lỗi nội bộ. | P1 | Error guessing, P4.5 |
| KB_IMP_D12 | D | Ô bắt đầu bằng `=`, `+`, `-`, `@`, gồm `=HYPERLINK("http://x")` và `=cmd|' /C calc'!A0`. File tạo bằng script, ghi dạng chuỗi. Kiểm tra lúc lưu, lúc hiển thị, và lúc xuất lại nếu có chức năng xuất. | P1 | Error guessing, câu 27, P4.6 |
| KB_IMP_D13 | D | Ô có comment, hyperlink, ảnh hoặc shape đè lên, object nhúng. | P3 | Error guessing, P4.8 |
| KB_IMP_D14 | D | Khoảng trắng đầu, cuối, và khoảng trắng đôi ở giữa, gồm ` Công nhân ` và `Công  nhân`. | P2 | EP, P4.10, câu 4 |
| KB_IMP_D15 | D | STT trùng, chữ, `0`, số âm, rỗng, số thập phân, dạng text và dạng number. | P2 | EP, câu 19, P2.11 |
| KB_IMP_D16 | D | Phủ cột không bắt buộc B, E, H, M, R bằng một giá trị có nội dung và một lần để trống trên luồng thành công. | P2 | EP từng cột |
| KB_IMP_D17 | D | Cột O nhận giá trị mẫu `QĐ số 12/2026` và một lần để trống. | P2 | EP |
| KB_IMP_E01 | E | Ngày tiếp nhận và ngày nộp dạng text `YYYY-MM-DD`, như mẫu `2026-04-10` và `2026-05-10`. | P1 | EP, câu 10 |
| KB_IMP_E02 | E | Ô ngày kiểu Date thật. | P1 | EP, câu 10 |
| KB_IMP_E03 | E | Ngày dạng text `DD/MM/YYYY`, ví dụ `10/04/2026`. | P1 | EP, câu 10 |
| KB_IMP_E04 | E | Ngày `03/04/2026` dạng text. Ghi nhận hệ thống đọc thành 3 tháng 4 hay 4 tháng 3. | P1 | EP mơ hồ, câu 10 |
| KB_IMP_E05 | E | Ô General chứa số nguyên `46000`. | P2 | EP, câu 10, `[CHỐT]` |
| KB_IMP_E06 | E | Ngày không tồn tại: `31/04/2026`, `30/02/2026`, `29/02/2025`, `00/00/0000`, `2026-13-45`. | P1 | BVA lịch, P4.13 |
| KB_IMP_E07 | E | Ngày tiếp nhận sau ngày máy chủ. «Hôm nay» lấy theo giờ máy chủ. | P1 | BVA, câu 9 |
| KB_IMP_E08 | E | Ngày tiếp nhận đúng ngày máy chủ, và ngày ngay trước ngày máy chủ. | P1 | BVA, câu 9 |
| KB_IMP_E09 | E | Ngày quá khứ xa: số âm, `0`, `1/1/1900`, năm 1899, năm 9999, `10/04/26`, `10-04-2026`, `April 10`, `hôm nay`. | P2 | EP, P4.13 |
| KB_IMP_E10 | E | Ngày nộp nhỏ hơn ngày tiếp nhận. Mẫu đang có ngày nộp lớn hơn hoặc bằng ngày tiếp nhận. | P1 | BVA quan hệ, câu 9 |
| KB_IMP_E11 | E | Ngày nộp bằng ngày tiếp nhận, và ngày nộp sau ngày tiếp nhận một ngày. | P1 | BVA quan hệ, câu 9 |
| KB_IMP_E12 | E | Ngày nộp ở tương lai. | P2 | BVA, câu 9, `[CHỐT]` |
| KB_IMP_E13 | E | Ngày có giờ `00:00`, `00:30`, `23:30`, `23:59:59`, và serial có phần thập phân. Đối chiếu ngày lưu có bị lùi một ngày hay không. | P2 | BVA múi giờ, câu 28 |
| KB_IMP_E14 | E | Có ngày nộp nhưng ngày tiếp nhận trống. Có ngày nộp nhưng không có nội dung trả lời. | P2 | Bảng quyết định, P4.13 |
| KB_IMP_F01 | F | Mỗi nguồn trong 5 giá trị được dùng một lần trên luồng thành công: Tiếp xúc cử tri (TXCT), Công dân gửi trực tiếp, Cơ quan chuyển đến, Báo cáo chuyên đề, Khác. | P1 | EP danh mục |
| KB_IMP_F02 | F | Mỗi tình trạng trong 8 giá trị được dùng một lần trên luồng thành công, với tên danh mục đã sửa cho khớp. | P1 | EP danh mục, chuyển trạng thái |
| KB_IMP_F03 | F | Mỗi đối tượng trong 9 giá trị được dùng một lần trên luồng thành công: Nông dân, Công nhân, Cán bộ công chức viên chức, Thanh niên, Phụ nữ, Người cao tuổi, Cựu chiến binh, Doanh nghiệp/HTX, Cử tri. | P1 | EP danh mục |
| KB_IMP_F04 | F | Công khai Dashboard = `Có` một lần và `Không` một lần trên luồng import. Việc hiện Dashboard thuộc nhóm J. | P1 | EP danh mục |
| KB_IMP_F05 | F | Mỗi lĩnh vực LV00–LV16 được dùng một lần trên luồng thành công, đúng chuỗi đầy đủ trong dropdown. | P1 | EP danh mục, câu 3 |
| KB_IMP_F06 | F | Mỗi giá trị trong 56 xã/phường thụ lý được dùng một lần trên luồng thành công. | P2 | EP danh mục |
| KB_IMP_F07 | F | Mỗi giá trị trong 189 đơn vị xử lý chính được dùng một lần trên luồng thành công, cột T. | P2 | EP danh mục |
| KB_IMP_F08 | F | Giá trị danh mục sai hoa/thường và có khoảng trắng đầu/cuối. | P1 | EP, câu 4 |
| KB_IMP_F09 | F | Giá trị danh mục thiếu dấu tiếng Việt. | P1 | EP, câu 4 |
| KB_IMP_F10 | F | Giá trị không có trong danh mục, và giá trị gần giống nhưng sai một ký tự. | P1 | EP, P4.15 |
| KB_IMP_F11 | F | Lĩnh vực `a - a` và `aaa - aaa`. Không dùng hai giá trị này làm dữ liệu đạt trong báo cáo. Ghi nhận hệ thống nhận hay từ chối, và đối chiếu danh mục đang có trên môi trường chạy. | P1 | Error guessing, bẫy 3, câu 22 |
| KB_IMP_F12 | F | Giá trị trùng tên giữa các đơn vị nếu phát hiện trên danh mục lúc chạy. | P2 | EP |
| KB_IMP_F13 | F | Tải mẫu, đổi danh mục trên hệ thống nếu có quyền và được phép trên môi trường test, rồi import file đã tải trước đó. Nếu không được đổi danh mục thì ghi BLOCKED, không tự đổi dữ liệu dùng chung. | P2 | Chuyển trạng thái dữ liệu |
| KB_IMP_F14 | F | Bẫy 1: `công nhân;phụ n`, `công nhân;phụ nữ`, `nông dân`, `Người cao tuổi;cựu chiến binh`, `HĐND Phường Thục Phán`, `Sở Tài nguyên và Môi trường Cao Bằng`, `Sở Tài chính Cao Bằng`. | P1 | Error guessing, bẫy 1 |
| KB_IMP_F15 | F | Bẫy 2: `CHƯA PHÂN LOẠI` và `SẢN XUẤT NÔNG, LÂM NGHIỆP VÀ XÂY DỰNG NÔNG THÔN MỚI`. | P1 | EP, bẫy 2, câu 3 |
| KB_IMP_F16 | F | Năm biến thể của LV00: `LV00`, `Chưa phân loại`, `CHƯA PHÂN LOẠI`, `chưa phân loại`, `LV00 - Chưa phân loại` có dấu cách thừa. Mỗi biến thể một luồng. | P1 | EP, câu 3, `[CHỐT]` |
| KB_IMP_F17 | F | LV04 và LV14 nhập đúng chuỗi đầy đủ. Hai tên có dấu `,` và `;`, không được bị tách thành nhiều giá trị. | P1 | EP, câu 3 |
| KB_IMP_F18 | F | Ghi mã thay cho tên: `TXCT`, `LV01`, `NEW`, `LV00`. | P2 | EP, P4.15 |
| KB_IMP_F19 | F | Công khai Dashboard = `Yes`, `1`, `true`, `có `, `CÓ`. | P2 | EP, P4.15 |
| KB_IMP_F20 | F | Thêm giá trị giả vào sheet `DanhMuc` của file rồi dùng giá trị đó trên dòng import. | P1 | Error guessing, câu 22 |
| KB_IMP_F21 | F | File mẫu production không được chứa `a - a`. Kiểm tra trên bản đã tải ngày 2026-12-11 và trên lần tải dùng khi chạy. | P1 | Kiểm tra cấu trúc, câu 22 |
| KB_IMP_F22 | F | Đơn vị có hậu tố địa phương: `Sở Tài chính Cao Bằng`, `Sở Xây dựng Cao Bằng`, `Sở Nội vụ Cao Bằng`, `Sở Tài nguyên và Môi trường Cao Bằng`. | P1 | EP, câu 23, `[CHỐT]` |
| KB_IMP_F23 | F | Bẫy 5: validation cột U trên `TinhHuong_Mau` trỏ `DanhMuc!#REF!`. Sao chép 5 dòng mẫu sang `HoSo_Import` rồi import, sau khi ghi nhận giá trị đang lệch danh mục. | P2 | Error guessing, bẫy 5 |
| KB_IMP_F24 | F | Bẫy 4: STT và ngày trên mẫu là chuỗi. Luồng thành công dùng đúng kiểu text này. | P1 | EP kiểu ô, bẫy 4 |
| KB_IMP_G01 | G | Cột F và cột U mỗi cột một giá trị đúng danh mục. | P1 | EP, bẫy 6 |
| KB_IMP_G02 | G | Nhiều giá trị cách nhau bằng `;` không có dấu cách, như `Công nhân;Phụ nữ`. | P1 | EP, câu 5 |
| KB_IMP_G03 | G | Nhiều giá trị cách nhau bằng `;` có dấu cách, như mẫu cột U. | P1 | EP, câu 5 |
| KB_IMP_G04 | G | Phân tách bằng `,` và bằng `\|`. Gợi ý trong file có nêu dấu `\|`. | P1 | EP, câu 5 |
| KB_IMP_G05 | G | Giá trị lặp, ví dụ `Nông dân;Nông dân`. | P2 | EP, P4.15 |
| KB_IMP_G06 | G | Một giá trị đúng và một giá trị sai trong cùng ô. | P1 | EP, bẫy 6 |
| KB_IMP_G07 | G | Giá trị cắt cụt `phụ n`. | P1 | Error guessing, bẫy 1 |
| KB_IMP_G08 | G | Dấu `;;`, dấu `;` ở đầu, dấu `;` ở cuối. | P2 | EP, P4.15 |
| KB_IMP_G09 | G | Phân tách bằng `/` hoặc bằng xuống dòng. | P2 | EP, P4.15 |
| KB_IMP_G10 | G | Cả 9 đối tượng trong một ô; 50 giá trị; chuỗi rất dài. | P2 | BVA số giá trị |
| KB_IMP_G11 | G | Cột U chứa chính giá trị của cột T. | P2 | Bảng quyết định, P4.16 |
| KB_IMP_H01 | H | Luồng thành công riêng cho từng tình trạng: Mới tiếp nhận; Đang xử lý tại xã/phường; Đã giải quyết tại xã/phường; MTTQ tỉnh tiếp nhận; Đã nộp lên HĐND tỉnh; Đã trình UBND tỉnh; Đã giao sở/ngành; Đã trình trung ương. Dòng mẫu được sửa cho khớp danh mục. Ba tình trạng không có dòng mẫu vẫn phải có luồng thành công. | P1 | EP, chuyển trạng thái |
| KB_IMP_H02 | H | «Đã giải quyết tại xã/phường» thiếu lần lượt N, O, P; thiếu từng cặp; thiếu cả ba. | P1 | Bảng quyết định, câu 6, `[CHỐT]` |
| KB_IMP_H03 | H | Tình trạng chưa phải «Đã giải quyết tại xã/phường» nhưng có N, O, P. | P2 | Bảng quyết định, câu 6, `[CHỐT]` |
| KB_IMP_H04 | H | «Đã giao sở/ngành» để trống cột T, và có cột T hợp lệ. | P1 | Bảng quyết định, câu 7 |
| KB_IMP_H05 | H | «Đã trình UBND tỉnh» và «Đã trình trung ương» với T trống và với T có giá trị. | P2 | Bảng quyết định, câu 7, `[CHỐT]` |
| KB_IMP_H06 | H | «Đã nộp lên HĐND tỉnh» để trống T, giống dòng mẫu. | P2 | Bảng quyết định |
| KB_IMP_H07 | H | Tổ hợp 8 tình trạng với việc có hoặc trống của N, O, P, T, U, J. Các ô chưa có đề xuất thì ghi nhận hành vi. | P2 | Bảng quyết định |
| KB_IMP_H08 | H | «Mới tiếp nhận» nhưng đã có nội dung kết quả, số văn bản và ngày nộp. | P2 | Bảng quyết định, P4.17 |
| KB_IMP_H09 | H | Xã/phường thụ lý để trống, và xã/phường không đi cùng tình trạng đang chọn. | P2 | Bảng quyết định, P4.17 |
| KB_IMP_H10 | H | Địa chỉ ghi một xã, cột J ghi xã khác. | P3 | Error guessing, P4.17 |
| KB_IMP_H11 | H | Nguồn «Tiếp xúc cử tri (TXCT)» và ghi chú nguồn để trống, giống dòng mẫu đầu. | P3 | EP, P4.17 |
| KB_IMP_H12 | H | Cột U toàn giá trị sai; cột T có giá trị trong khi tình trạng không dùng đến T. | P2 | Bảng quyết định, P4.16 |
| KB_IMP_I01 | I | File mà mọi dòng đều hợp lệ. | P1 | EP kết quả |
| KB_IMP_I02 | I | File mà mọi dòng đều lỗi. | P1 | EP kết quả |
| KB_IMP_I03 | I | File có cả dòng hợp lệ và dòng lỗi. Kết quả mong đợi gắn đề xuất câu 2, và viết để đổi được cả nhóm nếu đề xuất đổi. | P1 | EP kết quả, câu 2 |
| KB_IMP_I04 | I | Thông báo lỗi có số dòng, tên cột và lý do. Đối chiếu số dòng với dòng thật trên Excel. | P1 | Câu 15, `[CHỐT]` cách đánh số, P7 |
| KB_IMP_I05 | I | Có file lỗi để tải về hay không. Nếu có, kiểm tra dòng lỗi được đánh dấu và file đó có import lại được sau khi sửa. | P2 | Câu 16, P7 |
| KB_IMP_I06 | I | Tổng số dòng bằng số thành công cộng số lỗi cộng số bỏ qua. | P1 | P7, câu 15 |
| KB_IMP_I07 | I | Khi một dòng lỗi, kiểm tra không còn dữ liệu nửa vời của chính dòng đó. Dòng hợp lệ trong cùng file theo đề xuất câu 2. | P1 | EP, câu 2 |
| KB_IMP_I08 | I | Sửa file đã bị từ chối một phần rồi import lại. | P1 | Chuyển trạng thái, P6.7 |
| KB_IMP_I09 | I | Mẫu D _ D: dòng 2 hợp lệ, dòng 3 trống, dòng 4 lỗi. Ghi nhận thông báo ghi dòng 4 hay dòng 3. | P1 | P2.1, câu 15, `[CHỐT]` |
| KB_IMP_I10 | I | Một file nhiều dòng lỗi: ghi nhận báo đủ lỗi hay dừng ở lỗi đầu. Nếu danh sách bị giới hạn thì xem có câu «còn x lỗi khác». | P1 | Câu 16, `[CHỐT]`, P7 |
| KB_IMP_I11 | I | Một dòng có nhiều lỗi cùng lúc. | P1 | P7 |
| KB_IMP_I12 | I | File có nhiều lỗi, kể cả khi cả 1000 dòng đều lỗi. Thông báo không được lộ đường dẫn, câu SQL hay tên bảng. | P2 | P5.4, P7 |
| KB_IMP_I13 | I | Sau xem trước, sửa ô bắt buộc thành rỗng rồi lưu; sửa ngày sai rồi lưu. | P1 | Chuyển trạng thái, câu 24 |
| KB_IMP_I14 | I | Sau xem trước, xóa một dòng rồi lưu. Dòng đã xóa không được tạo hồ sơ. | P1 | Câu 24 |
| KB_IMP_I15 | I | Bấm lưu hai lần liên tiếp trên cùng một lần xem trước. | P1 | Error guessing, câu 24 |
| KB_IMP_I16 | I | Dừng ở bước xem trước, chưa lưu. Kiểm tra chưa có hồ sơ mới. | P1 | Chuyển trạng thái |
| KB_IMP_I17 | I | Thông báo lỗi bằng tiếng Việt, nêu được cách sửa nếu hệ thống có nêu. | P2 | P7 |
| KB_IMP_J01 | J | Sau import thành công, đối chiếu từng cột A–U của hồ sơ đã lưu với giá trị trong file. | P1 | EP dữ liệu |
| KB_IMP_J02 | J | Đối chiếu mã danh mục đã lưu với mã trên sheet `DanhMuc`: `lv_id`, `nguon_code`, `tt_code`, `xa_unit_id`, `xuly_unit_id`. | P1 | EP map mã |
| KB_IMP_J03 | J | Với mỗi tình trạng, ghi bước xử lý, đơn vị đang giữ và trạng thái trên danh sách. | P1 | Chuyển trạng thái, chờ bảng BA câu 8 |
| KB_IMP_J04 | J | Hồ sơ vừa import hiện trên danh sách và mở được màn chi tiết, đúng các cột đã nhập. | P1 | EP hiển thị |
| KB_IMP_J05 | J | Công khai Dashboard = `Có` với Mới tiếp nhận, Đã giải quyết tại xã/phường, và Đã trình trung ương. Sau đó kiểm tra Dashboard công khai. | P1 | Rủi ro lộ dữ liệu, câu 18, `[CHỐT]` |
| KB_IMP_J06 | J | Cột Q để trống. Ghi nhận giá trị mặc định và việc hồ sơ có hiện Dashboard hay không. | P1 | EP, câu 18, `[CHỐT]` |
| KB_IMP_J07 | J | Người tạo, thời điểm tạo, và nhật ký import nếu có. Ngày tiếp nhận đối chiếu với file. | P2 | Câu 25, `[CHỐT]` |
| KB_IMP_J08 | J | STT có được lưu hay không. | P3 | Câu 19, `[CHỐT]` |
| KB_IMP_K01 | K | Import cùng một file hợp lệ hai lần. Ghi nhận tạo thêm, bỏ qua, hay báo trùng. | P1 | Quan sát, câu 11, Blocked/Pending `Q-MTTQ-107` |
| KB_IMP_K02 | K | Hai dòng giống hệt nhau trong cùng một file. | P1 | EP trùng, câu 12 |
| KB_IMP_K03 | K | Trùng với hồ sơ đã có, lần lượt theo ba tiêu chí còn mở: tên + điện thoại + ngày tiếp nhận; tên + nội dung; không kiểm tra trùng. | P1 | Quan sát, câu 11, `Q-MTTQ-107` |
| KB_IMP_K04 | K | Hai tài khoản import cùng dữ liệu tại cùng thời điểm. | P1 | Error guessing |
| KB_IMP_K05 | K | Hai dòng giống nhau, chỉ khác hoa/thường hoặc khoảng trắng. | P2 | EP trùng, P4.18 |
| KB_IMP_K06 | K | Cùng người, cùng nội dung, khác ngày tiếp nhận. | P2 | EP trùng, P4.18 |
| KB_IMP_K07 | K | Trùng STT trên các dòng khác nội dung. | P2 | EP, câu 19 |
| KB_IMP_K08 | K | Một người import trong lúc danh mục đang được sửa, nếu việc sửa danh mục được phép trên môi trường test. | P2 | Error guessing, P6.6 |
| KB_IMP_L01 | L | File 1 dòng, 2 dòng, 10 dòng, 100 dòng. Ghi thời gian xử lý quan sát được. Không đặt ngưỡng đạt. | P2 | BVA số dòng |
| KB_IMP_L02 | L | File 999 dòng và file 1000 dòng, dữ liệu hợp lệ. | P1 | BVA, câu 20 |
| KB_IMP_L03 | L | File 1001 dòng. Ghi số hồ sơ được tạo và thông báo. Nếu dòng bị bỏ mà không báo thì đây là lỗi nghiêm trọng. | P1 | BVA, câu 20, bẫy 7 |
| KB_IMP_L04 | L | File 2000, 5000, 10000 và 100000 dòng. Ghi hành vi và thời gian quan sát được. | P2 | BVA, P5.1 |
| KB_IMP_L05 | L | Chỉ có dữ liệu ở dòng 1001, dòng 1002, và dòng 5000. | P1 | BVA vùng validation, P2.5, bẫy 7 |
| KB_IMP_L06 | L | Dữ liệu hợp lệ ở dòng 600 và ở dòng 1001, phía trên là các dòng trống. | P1 | P2.4 |
| KB_IMP_L07 | L | Một dòng lỗi nằm trong file 1000 dòng hợp lệ. | P1 | P5.5 |
| KB_IMP_L08 | L | Cả 1000 dòng đều lỗi. Ghi thời gian hiện báo cáo và việc danh sách lỗi có bị cắt hay không. | P2 | P5.4 |
| KB_IMP_L09 | L | Ô nội dung dài 10000 ký tự và ô dài 32767 ký tự trong file nhiều dòng. Ghi thời gian quan sát được. | P2 | BVA |
| KB_IMP_L10 | L | Hủy giữa chừng, F5, Back, đóng tab, mất mạng khi đang kiểm tra hoặc đang lưu. | P2 | Error guessing, P6.5 |
| KB_IMP_L11 | L | Timeout nếu xảy ra trong lúc đo. Chỉ ghi thời gian và thông báo quan sát được. | P3 | Quan sát |
| KB_IMP_M01 | M | Tài khoản không có quyền import mở màn hình và gửi file. | P1 | Phân quyền |
| KB_IMP_M02 | M | Chưa đăng nhập; phiên hết hạn; token sai; tài khoản bị khóa sau khi đã mở màn import. | P1 | Phân quyền, P6.8 |
| KB_IMP_M03 | M | Tài khoản gắn Phường Thục Phán import dòng có J là «Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao», và một dòng để trống J. | P1 | Phân quyền đơn vị, câu 17, `[CHỐT]` |
| KB_IMP_M04 | M | File có macro, file giả đuôi, file chứa liên kết ngoài. | P1 | Bảo mật upload, P6.2 |
| KB_IMP_M05 | M | Tên file chứa `../` hoặc `..\\`. | P1 | Path traversal, P6.3 |
| KB_IMP_M06 | M | Nội dung công thức được lưu rồi hiển thị lại, và được xuất ra nếu hệ thống có xuất Excel. | P1 | Formula injection, câu 27 |
| KB_IMP_M07 | M | Gọi thẳng địa chỉ upload khi đã đăng nhập, không qua thao tác trên màn hình. Đổi content-type, bỏ field file, gửi multipart rỗng, gửi nội dung rất lớn. | P1 | P6.8 |
| KB_IMP_M08 | M | Các vai có quyền import theo tài liệu hiện có, và các vai không có quyền đó. Ghi nhận hành vi thực tế, vì hai nguồn tài liệu đang lệch nhau. | P1 | Phân quyền |
| KB_IMP_M09 | M | Mở lại hồ sơ đã import có nội dung HTML hoặc script, xem nội dung có bị thực thi trên danh sách và chi tiết. | P1 | XSS lưu trữ |
| KB_IMP_M10 | M | File chứa XML bomb hoặc tham chiếu thực thể ngoài. | P1 | Bảo mật upload, P6.2 |
| KB_IMP_N01 | N | Thông báo trên màn import và thông báo lỗi hiển thị bằng tiếng Việt. | P2 | EP giao diện |
| KB_IMP_N02 | N | Nút tải mẫu, chọn file, kiểm tra xem trước, sửa, xóa dòng, lưu. Có chỉ báo đang xử lý nếu màn hình có. | P2 | EP giao diện |
| KB_IMP_N03 | N | Màn import ở chiều rộng hẹp và chiều rộng máy tính. | P3 | Responsive |
| KB_IMP_N04 | N | Chrome, Edge, Firefox, Safari. | P3 | Tương thích trình duyệt, P6.9 |
| KB_IMP_N05 | N | Tên, địa chỉ và nội dung tiếng Việt có dấu hiển thị đúng sau import. | P2 | EP Unicode |
| KB_IMP_N06 | N | Bấm kiểm tra khi chưa chọn file; chọn file rồi bỏ chọn; chọn nhiều file; kéo thả một thư mục. | P2 | Error guessing, P6.1 |
| KB_IMP_N07 | N | File đang mở trong Excel; file bị sửa hoặc xóa sau khi chọn; file trên USB bị rút trước khi gửi. | P2 | Error guessing, P6.4 |
| KB_IMP_N08 | N | Bấm lưu nhiều lần liên tiếp; mở hai tab cùng import. | P1 | Error guessing, P6.5 |
| KB_IMP_N09 | N | Mạng chậm; ngắt mạng khi upload đi được khoảng một nửa. | P3 | P6.9 |
| KB_IMP_N10 | N | Mở màn import trên trình duyệt điện thoại. | P3 | P6.9 |
| KB_IMP_N11 | N | Hết phiên trong lúc đang xem trước, rồi bấm lưu. | P1 | P6.5, P6.8 |
| KB_IMP_O01 | O | File lưu từ Excel 2016 và Excel 365 trên Windows. | P3 | Tương thích, P6.10 |
| KB_IMP_O02 | O | File lưu từ LibreOffice. | P3 | Tương thích, P6.10 |
| KB_IMP_O03 | O | File xuất từ Google Sheets. | P3 | Tương thích, P6.10 |
| KB_IMP_O04 | O | File lưu từ Excel trên Mac. | P3 | Tương thích, P6.10 |
| KB_IMP_O05 | O | File lưu từ WPS; file do script ghi không có style, không có shared strings, hoặc không có dimension. | P3 | Tương thích, P6.10 |
| KB_IMP_O06 | O | Bẫy 7 đi cùng nhóm L: validation của mẫu dừng ở dòng 1001, nên file 1000 dòng dữ liệu và file có dữ liệu sau dòng 1001 phải được kiểm trên file tạo từ Excel và từ script. | P1 | BVA, bẫy 7 |

## Phủ cột, danh mục và bẫy

| Hạng mục | Kịch bản phủ |
|---|---|
| Cột A STT | KB_IMP_D15, KB_IMP_F24, KB_IMP_J08, KB_IMP_K07 |
| Cột B Tên người kiến nghị | KB_IMP_D16, KB_IMP_D01, KB_IMP_D08, KB_IMP_J01 |
| Cột C Điện thoại | KB_IMP_D03, KB_IMP_D04, KB_IMP_D05, KB_IMP_D06 |
| Cột D Email | KB_IMP_D03, KB_IMP_D07 |
| Cột E Địa chỉ | KB_IMP_D16, KB_IMP_H10 |
| Cột F Bạn thuộc đối tượng | KB_IMP_C01, KB_IMP_F03, KB_IMP_G01–KB_IMP_G10 |
| Cột G Nguồn hồ sơ | KB_IMP_C01, KB_IMP_F01, KB_IMP_F18 |
| Cột H Ghi chú nguồn | KB_IMP_D16, KB_IMP_H11 |
| Cột I Ngày tiếp nhận | KB_IMP_C01, KB_IMP_E01–KB_IMP_E09, KB_IMP_E13 |
| Cột J Xã/Phường thụ lý | KB_IMP_F06, KB_IMP_H09, KB_IMP_M03 |
| Cột K Lĩnh vực | KB_IMP_C01, KB_IMP_F05, KB_IMP_F15–KB_IMP_F17 |
| Cột L Nội dung kiến nghị | KB_IMP_C01, KB_IMP_D01, KB_IMP_D11 |
| Cột M Đề xuất | KB_IMP_D16 |
| Cột N Nội dung kết quả/trả lời | KB_IMP_H02, KB_IMP_H03, KB_IMP_H08 |
| Cột O Số văn bản trả lời | KB_IMP_D17, KB_IMP_H02 |
| Cột P Ngày nộp kết quả | KB_IMP_E10–KB_IMP_E14, KB_IMP_H02 |
| Cột Q Công khai Dashboard | KB_IMP_F04, KB_IMP_F19, KB_IMP_J05, KB_IMP_J06 |
| Cột R Ghi chú nội bộ | KB_IMP_D16 |
| Cột S Tình trạng import | KB_IMP_C01, KB_IMP_F02, KB_IMP_H01 |
| Cột T Đơn vị xử lý chính | KB_IMP_F07, KB_IMP_F22, KB_IMP_H04–KB_IMP_H06 |
| Cột U Đơn vị phối hợp | KB_IMP_G01–KB_IMP_G11, KB_IMP_F14, KB_IMP_F22 |
| 6 cột bắt buộc có case trống | KB_IMP_C01, KB_IMP_C04 |
| 5 nguồn, giá trị đúng và giá trị sai | KB_IMP_F01, KB_IMP_F08, KB_IMP_F10 |
| 8 tình trạng, giá trị đúng và giá trị sai | KB_IMP_F02, KB_IMP_H01, KB_IMP_F10 |
| 9 đối tượng, giá trị đúng và giá trị sai | KB_IMP_F03, KB_IMP_G07, KB_IMP_F09 |
| Có / Không, giá trị đúng và giá trị sai | KB_IMP_F04, KB_IMP_F19 |
| 17 lĩnh vực, giá trị đúng và giá trị sai | KB_IMP_F05, KB_IMP_F15, KB_IMP_F16 |
| 56 xã/phường, giá trị đúng và giá trị sai | KB_IMP_F06, KB_IMP_F14 |
| 189 đơn vị, giá trị đúng và giá trị sai | KB_IMP_F07, KB_IMP_F22 |
| Bẫy 1 | KB_IMP_F14, KB_IMP_G07 |
| Bẫy 2 | KB_IMP_F15, KB_IMP_F16 |
| Bẫy 3 | KB_IMP_A04, KB_IMP_F11, KB_IMP_F21 |
| Bẫy 4 | KB_IMP_F24, KB_IMP_E01 |
| Bẫy 5 | KB_IMP_F23 |
| Bẫy 6 | KB_IMP_G01–KB_IMP_G08 |
| Bẫy 7 | KB_IMP_A03, KB_IMP_L02, KB_IMP_L03, KB_IMP_L05, KB_IMP_O06 |

## Phủ phụ lục P1–P7 ở mức kịch bản

| Mục | Kịch bản |
|---|---|
| P1.1–P1.8 | KB_IMP_B02, KB_IMP_B03, KB_IMP_B17, KB_IMP_B18 |
| P2.1–P2.12 | KB_IMP_B16, KB_IMP_B19, KB_IMP_D15, KB_IMP_I04, KB_IMP_I09, KB_IMP_L05, KB_IMP_L06 |
| P3.1–P3.13 | KB_IMP_B05–KB_IMP_B15 |
| P4.1–P4.13, P4.15–P4.18 | KB_IMP_C01–KB_IMP_C05, KB_IMP_D01–KB_IMP_D15, KB_IMP_E01–KB_IMP_E14, KB_IMP_F08–KB_IMP_F19, KB_IMP_G02–KB_IMP_G11, KB_IMP_H02–KB_IMP_H12, KB_IMP_K02, KB_IMP_K05–KB_IMP_K07 |
| P5.1–P5.5 | KB_IMP_L01–KB_IMP_L08, KB_IMP_B21, KB_IMP_B22 |
| P6.1–P6.10 | KB_IMP_B01, KB_IMP_B04, KB_IMP_B23, KB_IMP_N04, KB_IMP_N06–KB_IMP_N10, KB_IMP_M01–KB_IMP_M07, KB_IMP_K01, KB_IMP_K04, KB_IMP_I08, KB_IMP_O01–KB_IMP_O05 |
| P7 | KB_IMP_I04–KB_IMP_I06, KB_IMP_I10–KB_IMP_I12, KB_IMP_I17, KB_IMP_L08 |

Phần 2 dừng tại đây. Testcase chi tiết thuộc Phần 3.
