# Checklist case cần kiểm tra theo component (dùng chung mọi dự án)

> Bộ case này được rút từ một bộ test case thực tế rồi **khái quát hóa**: bỏ tên dự án, tên màn hình, tên trường, mã case, con số riêng. Dùng lại cho dự án khác bằng cách thay các ký hiệu bên dưới bằng số liệu lấy từ doc của dự án đó.

## Ký hiệu

- **`⚠ HỎI QA`**: case phụ thuộc điều doc phải ghi (bắt buộc hay không, min / max, ký tự nào được phép, ô nào unique, thông báo lỗi chính xác…). Doc chưa có thì **hỏi QA, không tự đặt số, không tự đoán kết quả mong đợi**.
- **`✅ ĐÃ CHỐT`**: điểm từng gây tranh luận đã được QA xác nhận kết luận. Tổng hợp ở mục 20.
- **`⚠ THEO DỰ ÁN`**: hành vi do nghiệp vụ từng dự án quyết định, không chốt chung được. Phải hỏi QA / check doc ở từng dự án; chưa có đáp án thì `BLOCKED`, không tự chọn kỳ vọng.
- Chỉ dùng một nhãn `⚠ HỎI QA` cho mọi trường hợp «hỏi QA / check doc / check UI».
- **Ký hiệu giá trị** (lấy từ doc của dự án, chưa có thì hỏi QA):
  - `[MIN]`, `[MAX]`: độ dài chuỗi tối thiểu / tối đa của ô.
  - `[MIN_VALUE]`, `[MAX_VALUE]`: giá trị số tối thiểu / tối đa.
  - `[MAX_SIZE]`: dung lượng file tối đa; `[MAX_FILES]`: số file tối đa; `[DS_ĐỊNH_DẠNG]`: danh sách định dạng file được phép.
  - `[N]`: số bản ghi mỗi trang; `[T]`: ngưỡng thời gian phản hồi.
  - `[THÔNG BÁO]`: nội dung thông báo theo doc.
  - `[MIN_ITEMS]`, `[MAX_ITEMS]`: số thẻ / lựa chọn tối thiểu / tối đa; `[MAX_ROWS]`: số dòng tối đa (danh sách động, file nhập).
  - `[MIN_DATE]`, `[MAX_DATE]`: ngày nhỏ nhất / lớn nhất cho phép.
  - `[MAX_TOTAL_SIZE]`: tổng dung lượng tối đa của nhiều file.
  - `[MIN_WIDTH]`, `[MIN_HEIGHT]`, `[MAX_WIDTH]`, `[MAX_HEIGHT]`: kích thước ảnh (pixel).
  - `[N1]`, `[N2]`…: các cỡ trang khi cho chọn số bản ghi mỗi trang.
- Dữ liệu mẫu trong ngoặc (ví dụ `abc`, `0123456789`, `32/04/2009`) chỉ là **dữ liệu thăm dò**, không phải dữ liệu nghiệp vụ.
- Tiếng Việt có dấu trong mọi case, báo cáo và thông báo kiểm tra.
- Mỗi gạch đầu dòng là một case (hoặc một nhóm case cùng kỳ vọng). Khi đưa vào bộ test case của dự án, gán ID và mức ưu tiên theo quy ước của dự án.
- Kỳ vọng nêu sẵn (ví dụ cắt khoảng trắng, không phân biệt hoa thường) là hành vi phổ biến, **vẫn phải đối chiếu doc** trước khi dùng làm kết quả mong đợi.

---

## DANH SÁCH COMPONENT CÓ CASE CẦN CHECK

| # | Component | Gồm những kiểu | Chi tiết ở |
|---|---|---|---|
| 1 | Giao diện chung | Bố cục, Tab / Shift+Tab / Enter, phóng to thu nhỏ, đủ control, trang lỗi, thông báo, cảnh báo chưa lưu, truy cập (accessibility) | mục 1 |
| 2 | **Textbox** | Bộ case chung · Textbox là mã / unique · Email · Số điện thoại · URL · Tìm kiếm · Số / tiền · Chỉ đọc · Đường dẫn đẹp (slug) · Textarea · Mật khẩu | mục 2.1 – 2.11 |
| 3 | **Droplist** (chỉ chọn) | Chọn 1 giá trị cố định | mục 3 |
| 4 | **Combobox** (tìm kiếm / nhập dữ liệu) | Chọn 1 có ô tìm kiếm · Chọn nhiều dạng thẻ · Cho phép nhập giá trị mới · Combobox phụ thuộc (cha - con) · Danh sách tải theo trang | mục 4.1 – 4.5 |
| 5 | **Date picker** | Ngày · Ngày giờ · Khoảng ngày · Hiển thị ngày | mục 5 |
| 6 | **Checkbox** | Checkbox đơn · Nhóm checkbox · Checkbox trên lưới (có «Tất cả») | mục 6.1 – 6.3 |
| 7 | **Radio button** | Nhóm radio | mục 7 |
| 8 | **Toggle / công tắc** | Bật-tắt trên form · Bật-tắt trên lưới · Công tắc điều khiển control khác | mục 8.1 – 8.3 |
| 9 | **Numeric up-down** | Nút tăng / giảm · Phần trăm | mục 9.1 – 9.2 |
| 10 | **Upload** | 1 file · Nhiều file · Ảnh đại diện | mục 10.1 – 10.3 |
| 11 | **Rich text editor** | Hiển thị, nhập liệu, định dạng, chèn link / ảnh / bảng, dữ liệu đặc biệt | mục 11 |
| 12 | **Link text** | Link trong editor · link trong lưới · link xem trước | mục 12 |
| 13 | **Button** | Nút chung · Tìm kiếm · Làm mới · Xóa hàng loạt · Xuất file · Thêm / xóa dòng trong danh sách động · Nhập file (Import) | mục 13.1 – 13.7 |
| 14 | **Popup / hộp thoại xác nhận** | Xác nhận xóa / đổi trạng thái, đóng popup | mục 14 |
| 15 | **Lưới dữ liệu** | Phân trang · Hiển thị cột · Sắp xếp · Trạng thái rỗng / lỗi | mục 15.1 – 15.4 |
| 16 | **Workflow trạng thái** | Ma trận trạng thái × vai trò × nút | mục 16 |
| 17 | **Màn xem chi tiết** | Hiển thị từng trường, nút Quay lại / Sửa | mục 17 |
| 18 | **Chức năng CRUD** | Thêm / Sửa / Xóa, thành công và không thành công | mục 18 |
| 19 | **An toàn thông tin** | XSS · SQL Injection · phân quyền · phiên đăng nhập | mục 19 |
| 20 | **Kết luận đã xác nhận với QA** | Các điểm từng gây tranh luận và kết luận | mục 20 |

---

## 1. GIAO DIỆN CHUNG (mọi màn hình)

Áp cho mọi màn danh sách, thêm, sửa, xem:

- Tổng thể giao diện:
  - Focus chuột vào trường đầu tiên và sửa được.
  - Label, ô nhập, combo cùng kích thước, không xô lệch.
  - Cùng font, cỡ chữ, căn lề theo thiết kế / prototype; đúng chính tả; màu chữ.
  - Trường bắt buộc có dấu `*`.
- Header và nút chức năng: mở màn → đúng tiêu đề màn và đúng bộ nút theo thiết kế.
- Phím Tab: nhấn liên tục → con trỏ đi qua input, button, hyperlink theo thứ tự trái → phải, trên → dưới.
- Phím Shift+Tab: nhấn liên tục → con trỏ đi theo thứ tự ngược.
- Phím Enter:
  - Chưa focus button nào → thực hiện chức năng của button chính.
  - Đang focus một button → thực hiện chức năng của button đó.
- Phóng to / thu nhỏ trình duyệt (Ctrl `-` rồi Ctrl `+`) → hiển thị tương ứng, không vỡ giao diện. Thêm mức zoom 200%. ⚠ HỎI QA nếu có yêu cầu tiêu chuẩn truy cập (reflow ở 400%). Thực hiện trong nhóm responsive theo `responsive-testing.md` §2.C.
- Màn Thêm / Sửa / Xem có đủ control theo thiết kế; màn Sửa có thêm các nút thao tác theo trạng thái (nếu có workflow).
- Responsive: kích thước màn hình khác nhau không vỡ layout. Sinh theo `responsive-testing.md` (tầng Mandatory luôn có). ⚠ HỎI QA: phạm vi thiết bị và yêu cầu responsive / mobile của dự án.
- Trình duyệt hỗ trợ: ⚠ HỎI QA danh sách trình duyệt và phiên bản cần test.
- Trang lỗi (403, 404, 500, hết phiên) → hiển thị trang thân thiện bằng tiếng Việt, có đường quay về, không lộ đường dẫn, tên bảng, stack trace.
- Thông báo (toast / alert) → đúng nội dung, đúng loại (thành công, lỗi, cảnh báo), tự ẩn hoặc đóng được; nhiều thông báo liên tiếp không che nút.
- Rời trang khi đang nhập dở (đóng tab, Back, bấm menu khác) → cảnh báo mất dữ liệu hay không. ⚠ HỎI QA.
- Bấm Back của trình duyệt sau khi Lưu thành công → không gửi lại form, không tạo bản ghi trùng.
- Menu / điều hướng → chỉ hiện mục theo quyền; mục đang chọn được làm nổi bật; breadcrumb đúng; tiêu đề tab trình duyệt đúng theo màn.
- Truy cập (accessibility): ⚠ HỎI QA có yêu cầu không và theo tiêu chuẩn nào. Nếu có: nhãn gắn với ô nhập, thứ tự focus và viền focus nhìn thấy, tương phản màu, trình đọc màn hình đọc được (ARIA cho combobox, popup), không chỉ dựa vào màu để báo lỗi.

---

## 2. TEXTBOX

### 2.1 Bộ case chung cho mọi textbox

- Kiểm tra giá trị mặc định / trạng thái: màn Thêm trống và enable; màn Sửa hiển thị giá trị hiện có.
- Kiểm tra nhập hợp lệ → Lưu thành công.
- Kiểm tra để trống (check bắt buộc hay không bắt buộc).
  - ⚠ HỎI QA: ô này bắt buộc hay không.
  - Nếu bắt buộc: hiển thị `[THÔNG BÁO]`, highlight đỏ, focus vào ô; label có dấu `*`.
  - Nếu không bắt buộc: cho phép lưu.
- Kiểm tra nhập toàn khoảng trắng.
  - Nếu bắt buộc: giống case để trống.
  - Nếu không bắt buộc: cắt khoảng trắng, cho phép để trống.
- Kiểm tra khoảng trắng đầu / cuối (ví dụ `"  abc  "`) → tự cắt (trim) rồi lưu. ⚠ HỎI QA: cắt hay giữ nguyên khoảng trắng; kiểm giá trị đã lưu ở DB / API, không chỉ nhìn giao diện.
- Kiểm tra min length (`[MIN]`).
  - ⚠ HỎI QA: doc có ghi `[MIN]` không. Chưa có thì hỏi QA, không tự đặt số. Doc ghi không có min thì bỏ các case dưới.
  - Nhập `[MIN]−1` ký tự → báo lỗi, highlight đỏ, focus, thông báo nêu đúng min. Nếu `[MIN]` = 1 thì case này trùng case để trống, không lặp lại.
  - Nhập đúng `[MIN]` ký tự → thành công.
  - Nhập `[MIN]+1` ký tự → thành công.
  - Nhập 1 ký tự khi `[MIN]` lớn hơn 1 → báo lỗi.
- Kiểm tra max length (`[MAX]`).
  - ⚠ HỎI QA: doc có ghi `[MAX]` không. Chưa có thì hỏi QA, không tự đặt số. Doc ghi không giới hạn thì ghi rõ và vẫn hỏi giới hạn của DB / API.
  - Nhập `[MAX]+1` ký tự → highlight đỏ, focus, báo vượt độ dài (không cho lưu, hoặc tự cắt: ⚠ HỎI QA chọn một).
  - Nhập đúng `[MAX]` ký tự → thành công, lưu đủ, mở lại không bị cắt.
  - Nhập `[MAX]−1` ký tự → thành công.
  - Ô chặn gõ quá `[MAX]` (maxlength) → gõ thêm không nhận ký tự.
- Kiểm tra `[MIN]` = `[MAX]` (ô độ dài cố định) → chỉ đúng độ dài đó mới thành công; ít hơn hoặc nhiều hơn 1 ký tự đều báo lỗi.
- Kiểm tra copy-paste chuỗi vượt `[MAX]` (ví dụ chuỗi 500 ký tự) → chỉ nhận trong giới hạn **hoặc** báo vượt độ dài. ⚠ HỎI QA chọn một.
- Kiểm tra độ dài tính theo ký tự hay theo byte: chuỗi tiếng Việt có dấu / emoji đúng `[MAX]` ký tự vẫn được chấp nhận. ⚠ HỎI QA.
- Kiểm tra chữ tiếng Việt dạng ghép (NFD) so với dạng dựng sẵn (NFC), emoji (tính 2 đơn vị UTF-16 ở giao diện), cột DB lưu được ký tự 4 byte (MySQL cần `utf8mb4`) → độ dài, so trùng và tìm kiếm nhất quán.
- Kiểm tra ký tự đặc biệt `@ # $ % ^ * ~ / \ , | ; : ( ) { } [ ] + = ? ! _ -` và các cặp dễ gây lỗi (`--`, `/*`, `{{ }}`, `${ }`, `%00`).
  - Ô văn bản thường: người dùng có quyền nhập ký tự đặc biệt → nhập được, lưu thành công, hiển thị lại đúng nội dung đã nhập, ký tự HTML nếu có thì hiện dạng text đã mã hóa (✅ ĐÃ CHỐT, mục 20 #1).
  - Nhập chính các ký tự đặc biệt này là cách để kiểm tra hệ thống có chống được XSS hay không: chuỗi chứa `< > " ' &` phải lưu được nhưng khi hiển thị không bị thực thi (chi tiết → mục 19).
  - Ô có quy tắc riêng (mã, email, SĐT, slug, số…): tập ký tự được phép theo từng mục tương ứng. ⚠ HỎI QA.
- Kiểm tra tiếng Việt có dấu, chữ hoa / chữ thường, số, emoji, ký tự Unicode → hiển thị và lưu đúng, không lỗi font / encoding.
- Kiểm tra ký tự xuống dòng, tab trong ô một dòng → không làm hỏng dữ liệu.
- Kiểm tra gõ tiếng Việt bằng bộ gõ (Telex / VNI) → ký tự đang gõ dở không làm sai bộ đếm, `maxlength`, kiểm tra hợp lệ hay tìm kiếm tức thời.
- Kiểm tra khoảng trắng đặc biệt (NBSP, zero-width, full-width) và ký tự điều khiển → xử lý như khoảng trắng thường, không lọt qua case «toàn khoảng trắng». ⚠ HỎI QA.
- Kiểm tra chuỗi dễ bị hiểu nhầm (`null`, `undefined`, `NaN`, `true`, `0`, `-1`) và tên có dấu nháy / gạch nối (`O'Brien`, `Anh-Tuấn`) → lưu và hiển thị đúng như đã nhập.
- Kiểm tra vượt qua kiểm tra phía giao diện (bỏ `required` / `maxlength` bằng DevTools, gọi thẳng API) → server vẫn từ chối dữ liệu sai.
- Kiểm tra dán (Ctrl+V), kéo-thả văn bản, Undo (Ctrl+Z), tự điền của trình duyệt → giá trị đúng, đi qua cùng bộ kiểm tra như gõ tay.
- Kiểm tra dữ liệu đã tồn tại hay không (chỉ ô unique) → xem 2.2.
- Kiểm tra thông báo lỗi: highlight đỏ, focus vào ô lỗi, thông báo **tiếng Việt**, đúng chính tả, không hiện thông báo mặc định tiếng Anh của trình duyệt / framework.
- Kiểm tra sau khi lưu: mở lại hoặc F5 thấy đúng giá trị đã lưu.
- Kiểm tra XSS và SQL Injection trong ô → mục 19.

### 2.2 Textbox là mã / trường unique

Áp dụng toàn bộ 2.1 và thêm:

- Kiểm tra khoảng trắng ở giữa ký tự (ví dụ `AB 12`) → báo lỗi định dạng, highlight đỏ, focus.
- Kiểm tra ký tự đặc biệt → báo lỗi định dạng.
  - ⚠ HỎI QA: ký tự nào được phép (ví dụ `-`, `_`, `.`), ký tự nào bị cấm.
- Kiểm tra tiếng Việt có dấu → báo lỗi định dạng (nếu mã chỉ cho chữ không dấu). ⚠ HỎI QA.
- Kiểm tra chỉ chữ / chỉ số / chữ lẫn số → theo quy tắc định dạng của mã. ⚠ HỎI QA: quy tắc định dạng.
- Kiểm tra chữ hoa / chữ thường → mã có phân biệt hoa thường hay tự chuyển hoa / thường.
- Kiểm tra ký tự đầu / cuối là ký tự đặc biệt hoặc dấu gạch.
- Kiểm tra min / max length của mã → áp bộ `[MIN]` / `[MAX]` ở 2.1; mã thường có độ dài cố định hoặc dải hẹp nên kiểm đủ `[MIN]−1`, `[MIN]`, `[MAX]`, `[MAX]+1`.
- Kiểm tra giá trị hợp lệ theo đúng định dạng mã → thành công.
- Kiểm tra đã tồn tại hay không (unique):
  - Thêm mới mã đã tồn tại → báo trùng, `[THÔNG BÁO]`.
  - Trùng mã khác hoa / thường (`ABC` so với `abc`).
  - Trùng mã khi có khoảng trắng đầu / cuối (`" ABC "`).
  - Màn Sửa: giữ nguyên mã của chính bản ghi → không báo trùng; sửa thành mã của bản ghi khác → báo trùng.
  - Bản ghi đã xóa / chuyển trạng thái xóa có tính là trùng không.
  - ⚠ HỎI QA: ô nào là unique; phạm vi unique (toàn hệ thống, theo đơn vị hay theo nhóm).
  - Hai yêu cầu tạo cùng một mã gửi đồng thời → chỉ một bản ghi được tạo, bên còn lại báo trùng (không lỗi hệ thống). Kiểm bằng gọi API song song.
  - Mã khác dấu (`Ma` / `Mã`) hoặc khác dạng Unicode → coi là trùng hay khác phụ thuộc collation của DB. ⚠ HỎI QA.
- Mã có được sửa sau khi tạo không. ⚠ HỎI QA.
- Mã sinh tự động hay nhập tay. ⚠ HỎI QA.

### 2.3 Textbox Email

Áp dụng 2.1 và thêm:

- Email hợp lệ (ví dụ `Trang@gmail.com`) → thành công.
- Để trống / toàn khoảng trắng. ⚠ HỎI QA: bắt buộc hay không.
- Khoảng trắng ở giữa (`tr ang@gmail.com`) → báo email không hợp lệ.
- Khoảng trắng đầu / cuối → trim, thành công.
- Ký tự đặc biệt ở phần tên (`$trang@gmail.com`) → báo email không hợp lệ. ⚠ HỎI QA: ký tự nào được phép ở phần tên.
- Thiếu `@` (`trang.gmail.com`) → báo không hợp lệ.
- Phần tên miền không có dấu `.` (`trang@gmail`) → báo không hợp lệ.
- Có dấu `.` nhưng thiếu đuôi (`trang@gmail.`) → báo không hợp lệ.
- Nhiều dấu `@` (`a@@b.com`), thiếu phần tên (`@gmail.com`), có dấu tiếng Việt trong email → báo không hợp lệ.
- Min / max length của email → áp bộ `[MIN]` / `[MAX]` ở 2.1; kiểm thêm phần tên trước `@` quá dài, phần tên miền quá dài, tổng độ dài đúng `[MAX]`.
- Kiểm tra ngôn ngữ thông báo: tiếng Việt, không để thông báo mặc định tiếng Anh của trình duyệt.
- Email trùng: ⚠ HỎI QA email có unique không.
- Dấu `.` ở đầu / cuối phần tên hoặc hai dấu `.` liên tiếp (`.a@x.com`, `a..b@x.com`) → báo không hợp lệ. ⚠ HỎI QA.
- Phần tên có `+` (`a+tag@x.com`) → chấp nhận hay không. ⚠ HỎI QA.
- Độ dài theo chuẩn email (RFC 5321: phần tên tối đa 64 ký tự, tổng khoảng 254 ký tự) → kiểm các biên này; ngưỡng áp dụng chính thức ⚠ HỎI QA.
- Email viết hoa / thường (`Trang@Gmail.com`) → lưu và so trùng theo quy tắc doc. ⚠ HỎI QA.

### 2.4 Textbox Số điện thoại

Áp dụng 2.1 và thêm:

- Hợp lệ (`0123456789`) → thành công.
- Để trống / toàn khoảng trắng. ⚠ HỎI QA: bắt buộc hay không.
- Số âm (`-0123456789`) → báo không hợp lệ.
- Ký tự chữ (`abc…`) → highlight đỏ, focus, báo không hợp lệ.
- Số thập phân (`2,5`) → báo lỗi.
- Khoảng trắng ở giữa → báo lỗi.
- Khoảng trắng đầu / cuối → trim, thành công.
- Ký tự đặc biệt → báo lỗi, trừ dấu `+` ở đầu (✅ ĐÃ CHỐT, mục 20 #2).
  - Dấu `+` ở đầu (`+84…`) → hợp lệ.
  - Dấu `+` ở giữa hoặc cuối (`09+12345678`, `0912345678+`), nhiều dấu `+` (`++84…`) → báo lỗi.
- Min / max length → áp bộ `[MIN]` / `[MAX]` ở 2.1; bộ case biên: `[MIN]−1`, `[MIN]`, `[MIN]+1`, `[MAX]−1`, `[MAX]`, `[MAX]+1`. ⚠ HỎI QA: `[MIN]`, `[MAX]` của số điện thoại.
- Đầu số, mã vùng `+84` → ⚠ HỎI QA: đầu số nào hợp lệ, có chấp nhận cả `0…` lẫn `+84…` không.
- Số điện thoại trùng → ⚠ HỎI QA có unique không.
- Số `0` ở đầu → lưu và hiển thị lại giữ nguyên `0` (không bị cắt do lưu kiểu số). Xuất file xem 13.5.

### 2.5 Textbox đường dẫn URL (mạng xã hội, website)

Áp dụng 2.1 và thêm:

- Giá trị hợp lệ → thành công.
- Để trống. ⚠ HỎI QA: bắt buộc hay không.
- Toàn khoảng trắng → cắt khoảng trắng, cho phép để trống (nếu không bắt buộc).
- Khoảng trắng đầu / cuối → trim, thành công.
- Ký tự đặc biệt. ⚠ HỎI QA ký tự nào được phép.
- URL sai định dạng (thiếu `http`, thiếu tên miền, có khoảng trắng giữa) → ⚠ HỎI QA có kiểm định dạng URL không.
- Min / max length → áp bộ `[MIN]` / `[MAX]` ở 2.1; kiểm thêm URL đúng `[MAX]` ký tự vẫn mở được.
- URL tới tên miền cụ thể (ví dụ ô Facebook chỉ nhận tên miền facebook) → ⚠ HỎI QA.
- Scheme nguy hiểm (`javascript:alert(1)`, `data:text/html,…`, `file:///…`) → bị từ chối; không hiển thị thành link bấm được.
- URL có thông tin đăng nhập (`https://user:pass@host`), tên miền có dấu (IDN), URL có `#`, `?`, ký tự mã hóa `%` → xử lý theo doc. ⚠ HỎI QA.
- Hệ thống tự truy cập URL người dùng nhập (lấy ảnh xem trước, kiểm tra link) → không bị lợi dụng truy cập địa chỉ nội bộ (`http://localhost`, `http://192.168.x.x`) (SSRF). ⚠ HỎI QA.

### 2.6 Textbox tìm kiếm (trên màn danh sách)

- Để trống → không bắt buộc, tìm không điều kiện.
- Khoảng trắng đầu / cuối → thực hiện trim. ⚠ HỎI QA.
- Toàn khoảng trắng → coi như không nhập.
- Nhập thẻ HTML / script (ví dụ `</table>`).
  - Kỳ vọng: gửi truy vấn được, không lỗi, không thực thi; nếu từ khóa được hiển thị lại (tiêu đề kết quả, ô nhập sau khi tìm) thì hiện dạng text, thẻ HTML được mã hóa (✅ ĐÃ CHỐT, mục 20 #3).
- Chữ + ký tự đặc biệt (`"!#$^*[]\\'{}"?"`) → thành công.
- Copy-paste nội dung hợp lệ → thành công.
- `a-z A-Z 0-9` + tiếng Việt có dấu → thành công.
- Min / max length của từ khóa → áp bộ `[MIN]` / `[MAX]` ở 2.1: `[MAX]+1`, `[MAX]`, `[MAX]−1`; không nhập gì, nhập 1 ký tự. ⚠ HỎI QA: `[MIN]`, `[MAX]`.
- Nhấn Enter trong ô → xem mục 1 (phím Enter) và ⚠ HỎI QA Enter có kích hoạt tìm kiếm không.
- Nhập từ khóa, sang màn khác, rồi về lại màn danh sách → ô tìm trống, danh sách về trạng thái chưa lọc (xem 13.2, ✅ ĐÃ CHỐT mục 20 #16).

### 2.7 Textbox số (số nguyên, số thập phân, số tiền)

Điều kiện: ô không bị khóa bởi công tắc / ô khác. Áp dụng 2.1 (bỏ min/max chuỗi) và thêm:

- Số nguyên dương (`500000`) → hiển thị đúng định dạng (ví dụ ngăn cách hàng nghìn `500.000`), lưu đúng. ⚠ HỎI QA: định dạng hiển thị.
- Bằng 0 → chấp nhận (⚠ HỎI QA).
- Số âm (`-100000`) → báo lỗi, ô tự xóa hoặc về 0. ⚠ HỎI QA: báo lỗi hay tự sửa.
- Chữ (`abc`) → không nhận ký tự chữ.
- Ký tự đặc biệt (`@#$%`) → không nhận; báo nhập số hợp lệ.
- Số thập phân (`500000.50`) → hiển thị thập phân hoặc làm tròn. ⚠ HỎI QA chọn một; số chữ số thập phân tối đa.
- Khoảng trắng → tự xóa; ô rỗng hoặc 0.
- Để trống → ⚠ HỎI QA: bắt buộc hay không; mặc định `0` hay placeholder rỗng.
- Min / max giá trị (`[MIN_VALUE]`, `[MAX_VALUE]`): `[MIN_VALUE]−1` → lỗi; `[MIN_VALUE]` → thành công; `[MAX_VALUE]` → thành công; `[MAX_VALUE]+1` → lỗi. ⚠ HỎI QA: giá trị min / max.
- Giá trị rất lớn (`999999999999`) → hiển thị đủ hoặc cảnh báo vượt giới hạn. ⚠ HỎI QA.
- Số ký tự gõ tối đa của chuỗi số. ⚠ HỎI QA.
- Định dạng theo locale (`1.000,5` so với `1,000.5`), dán chuỗi có dấu phân cách → xử lý đúng theo doc. ⚠ HỎI QA.
- Ký hiệu khoa học và dấu (`1e5`, `+5`, `-0`, `007`) → chặn hoặc chuẩn hóa. ⚠ HỎI QA.
- Giá trị vượt kiểu dữ liệu (ví dụ 2147483648 vượt int32; số lớn hơn 2^53 mất độ chính xác ở giao diện) → báo lỗi hoặc xử lý đúng, không lưu sai giá trị một cách im lặng.
- Ô bị khóa (disable) khi công tắc điều khiển đang bật → không nhập được, hiển thị giá trị tự tính (xem 8.3).

### 2.8 Textbox chỉ đọc

- Hiển thị tối màu, đúng giá trị.
- Click / gõ phím để thêm, sửa, xóa → dữ liệu không đổi.
- Copy được giá trị. ⚠ HỎI QA.
- Giá trị chỉ đọc không bị gửi sai khi lưu (kiểm tra bằng DB / API).

### 2.9 Textbox đường dẫn đẹp (slug)

Textbox kiểu mã / unique: áp dụng 2.1 và 2.2, thêm:

- Hiển thị mặc định: nhập tiêu đề (`Tin tức sự kiện`) → slug sinh tự động dạng `tin-tuc-su-kien`.
- Tự sinh slug từ tiêu đề có hoa, dấu, ký tự đặc biệt: `Chào Mừng Đến Với Website` → `chao-mung-den-voi-website`; `Sự Kiện NỔI BẬT 2024!!!` → `su-kien-noi-bat-2024`; `Hướng dẫn & mẹo vặt` → `huong-dan-meo-vat`.
- Tiếng Việt có dấu → bỏ dấu.
- Sửa tay (xóa phần tự động, nhập `bai-viet-custom-123`, Lưu) → cho phép, không bị ghi đè tự động.
- Để trống slug → báo lỗi, không lưu, highlight đỏ. ⚠ HỎI QA: bắt buộc hay tự sinh khi trống.
- Trùng slug (2 bản ghi cùng `bai-viet-test`) → báo lỗi trùng **hoặc** tự thêm số (`bai-viet-test-1`). ⚠ HỎI QA chọn một.
- Độ dài (tiêu đề dài, slug tay dài) → cắt hoặc cảnh báo. ⚠ HỎI QA: `[MAX]`.
- Ký tự đặc biệt (`@#$%^&*()`, `<>/?\|`, dấu cách, tab) → tự loại / thay; chỉ cho `a-z`, `0-9`, `-`, `_`; không Unicode đặc biệt. ⚠ HỎI QA: tập ký tự cho phép.
- Hoa / thường (`Bai-Viet-TEST-123`) → chuyển `bai-viet-test-123`; URL có phân biệt hoa thường hay không, có redirect về slug chuẩn hay không. ⚠ HỎI QA.
- Copy / paste → hoạt động, không mất ký tự; tự làm sạch ký tự sai.
- Xem trước URL: click link → hiển thị đúng `https://<tên miền>/…/<slug>`, link hoạt động.
- Nút Reset: sửa tay rồi Reset → về slug tự sinh, mất slug tay, có thể có xác nhận.
- Slug khi sửa tiêu đề của bản ghi đã có → giữ slug cũ hay sinh lại. ⚠ HỎI QA.
- Slug khi sửa bản ghi: trùng với chính nó → không báo trùng.
- Chữ `đ` / `Đ` → `d` (`Đà Nẵng` → `da-nang`), không bị mất ký tự.
- Hai tiêu đề khác dấu nhưng ra cùng slug sau khi bỏ dấu → xử lý trùng như trên.
- Slug trùng từ khóa hệ thống (`admin`, `new`, `edit`, `api`) hoặc toàn số → chặn hay cho phép. ⚠ HỎI QA.
- Đổi slug của bản ghi đã xuất bản → link cũ còn hoạt động (chuyển hướng) hay không. ⚠ HỎI QA.

### 2.10 Textarea (nhiều dòng)

Áp dụng 2.1 và thêm:

- Giá trị mặc định: màn Thêm để trống; màn Sửa hiển thị nội dung đang sửa.
- Nhập ký tự → thành công.
- Để trống. ⚠ HỎI QA: bắt buộc hay không, từng ô một.
- Toàn khoảng trắng → nếu bắt buộc: cùng thông báo như để trống.
- Ký tự đặc biệt → xem 2.1.
- Xuống dòng, nhiều dòng, dòng trống liên tiếp → lưu và hiển thị đúng định dạng xuống dòng.
- Min / max length → áp bộ `[MIN]` / `[MAX]` ở 2.1. ⚠ HỎI QA: `[MAX]` có tính ký tự xuống dòng không.
- Có thanh cuộn / tự giãn khi nội dung dài; kéo giãn ô (resize) nếu thiết kế cho phép.

### 2.11 Textbox mật khẩu

Áp dụng 2.1 (trừ phần hiển thị giá trị) và thêm:

- Ký tự nhập bị che (`•`); copy từ ô không lấy được giá trị dạng rõ. Dán (paste) vào ô: ⚠ HỎI QA (NIST SP 800-63B khuyến nghị cho phép dán).
- Nút hiện / ẩn mật khẩu (nếu có): bấm hiện rõ, bấm lần nữa che lại.
- Min / max length → áp bộ `[MIN]` / `[MAX]` ở 2.1. ⚠ HỎI QA.
- Quy tắc độ mạnh (chữ hoa, thường, số, ký tự đặc biệt) → ⚠ HỎI QA, mỗi quy tắc một case đạt và không đạt.
- Nhập lại mật khẩu không khớp → báo lỗi. ⚠ HỎI QA: có ô nhập lại không.
- Khoảng trắng đầu / cuối: không tự cắt (khác các ô khác) hay cắt. ⚠ HỎI QA.
- Mật khẩu không được lưu / hiển thị dạng rõ ở màn khác, log, URL.
- Mật khẩu không xuất hiện ở phản hồi API, mã nguồn trang; DB lưu dạng băm, không lưu dạng rõ.
- Mật khẩu mới trùng mật khẩu cũ, chứa tên đăng nhập, quá phổ biến (`123456`) → ⚠ HỎI QA có chặn không.
- Tự điền của trình duyệt (autocomplete) → theo doc. ⚠ HỎI QA.

---

## 3. DROPLIST (chỉ chọn, không gõ tìm, không nhập)

Droplist là danh sách thả xuống **chỉ để chọn** từ các giá trị có sẵn. Nếu control cho phép gõ để tìm hoặc nhập giá trị mới thì đó là **Combobox**, xem mục 4.

- Giá trị mặc định → hiển thị đúng giá trị mặc định theo doc (một giá trị cụ thể, `---Chọn---`, hoặc `Tất cả`).
  - Mặc định có thể là `Tất cả` hoặc để trống, tùy bối cảnh từng dự án (⚠ THEO DỰ ÁN, mục 20 #4).
  - ⚠ HỎI QA: giá trị mặc định của từng droplist là gì (`Tất cả`, để trống, placeholder `---Chọn---` hay một giá trị cụ thể).
  - Đối chiếu giá trị mặc định hiển thị với danh sách giá trị: mặc định có nằm trong danh sách không (ví dụ `Tất cả` có là một dòng chọn lại được không) hay chỉ là placeholder. ⚠ HỎI QA.
- Danh sách giá trị → đúng và đủ theo doc; không trùng lặp; không giá trị thừa.
  - ⚠ HỎI QA: danh sách giá trị chính thức. Nếu nguồn là dữ liệu danh mục → đối chiếu với DB.
- Thứ tự các giá trị → đúng thứ tự theo doc (hoặc theo bảng chữ cái).
- Mở danh sách → click vào ô thì danh sách xổ ra; click lần nữa hoặc click ra ngoài thì đóng.
- Chọn 1 giá trị → đóng danh sách, hiển thị giá trị vừa chọn.
- Chọn lại giá trị khác → hiển thị giá trị mới.
- Ctrl / Shift + click để chọn thêm giá trị → vẫn chỉ giữ 1 giá trị đã chọn.
- Không chọn / để ở giá trị rỗng rồi Lưu. ⚠ HỎI QA: bắt buộc hay không.
  - Nếu bắt buộc: hiển thị `[THÔNG BÁO]`, highlight đỏ, focus.
- Giá trị dài → không vỡ giao diện, cắt bằng `...` kèm tooltip (⚠ HỎI QA).
- Căn lề → đúng prototype / doc. ⚠ HỎI QA.
- Danh sách rất dài → có thanh cuộn.
- Bàn phím: mở bằng Enter / Space, đi lên xuống bằng mũi tên, chọn bằng Enter, đóng bằng Esc. ⚠ HỎI QA: có yêu cầu thao tác bàn phím không.
- Đổi giá trị rồi F5 hoặc mở lại → hiển thị đúng giá trị đã lưu (màn Sửa).
- Giá trị đã bị xóa / ngừng hoạt động trong danh mục nhưng bản ghi cũ vẫn dùng → màn Sửa hiển thị thế nào. ⚠ HỎI QA.
- Droplist bị disable (do trạng thái hoặc phân quyền) → không mở được, giữ nguyên giá trị.
- Droplist lọc trên màn danh sách → chọn giá trị rồi Tìm kiếm cho kết quả đúng; sau khi tìm vẫn giữ giá trị đã chọn.
- Droplist lọc: chọn giá trị, sang màn khác, rồi về lại màn danh sách → droplist về mặc định ban đầu (xem 13.2, ✅ ĐÃ CHỐT mục 20 #16).
- Droplist quyết định hiển thị control khác (ẩn / hiện, bắt buộc / không) → mỗi giá trị một case kiểm tra control kia.
- Droplist chỉ hiện giá trị theo quyền hoặc theo trạng thái hiện tại (ví dụ trạng thái chỉ được chuyển tiếp sang một số trạng thái) → kiểm tra từng giá trị hiện đúng / không hiện sai. ⚠ HỎI QA: bảng giá trị theo quyền / trạng thái.
- Chuyển giá trị sang giá trị khác không hợp lệ theo nghiệp vụ → báo lỗi hoặc không cho chọn. ⚠ HỎI QA.

---

## 4. COMBOBOX (có thể tìm kiếm, nhập dữ liệu)

Combobox có thêm khả năng **gõ để tìm / lọc** và có thể **nhập giá trị mới**. Độ phức tạp cao hơn Droplist nên tách riêng và có thêm nhiều case về tìm kiếm, nhập tay, nhiều lựa chọn và phụ thuộc.

### 4.1 Combobox chọn 1 giá trị, có ô tìm kiếm

- Giá trị mặc định → theo doc (rỗng, placeholder, hay giá trị hiện tại). ⚠ HỎI QA.
- Mở danh sách → hiển thị toàn bộ giá trị, có ô tìm kiếm (hoặc cho gõ vào chính ô).
- Danh sách giá trị → đúng và đủ theo doc.
- Chọn 1 giá trị → đóng danh sách, hiển thị giá trị.
- Tìm giá trị tồn tại (gõ một phần) → lọc ra đúng các giá trị chứa chuỗi gõ; lọc theo thời gian thực. ⚠ HỎI QA: tìm theo chứa, hay theo bắt đầu bằng.
- Tìm giá trị không tồn tại → hiển thị `[THÔNG BÁO]` (ví dụ «không tìm thấy») hoặc danh sách rỗng; không lỗi. ⚠ HỎI QA chọn một.
- Tìm bằng chữ thường → ra kết quả theo tiêu chí.
- Tìm bằng chữ hoa → kết quả giống chữ thường hay khác. ⚠ HỎI QA: có phân biệt hoa / thường không.
- Tìm có dấu / không dấu (`van ban` so với `văn bản`) → ⚠ HỎI QA: có coi là giống nhau không.
- Tìm có khoảng trắng đầu / cuối → cắt khoảng trắng, ra kết quả. ⚠ HỎI QA.
- Tìm toàn khoảng trắng → coi như chưa gõ, hiển thị lại toàn bộ.
- Tìm có ký tự đặc biệt (`% _ ' " \ < >`) → không lỗi, kết quả đúng; không bị hiểu như ký tự đại diện của SQL.
- Gõ quá dài → `[MAX]`. ⚠ HỎI QA.
- Xóa chữ đã gõ → danh sách trở lại đầy đủ.
- Xóa giá trị đã chọn (nút X hoặc xóa chữ) → ô về trống. ⚠ HỎI QA: có cho xóa về trống không (tùy bắt buộc).
- Ctrl / Shift + click để chọn thêm giá trị → vẫn chỉ giữ 1 giá trị đã chọn.
- Đóng danh sách khi click ra ngoài → đóng, giá trị đang chọn không đổi; chữ đang gõ dở bị xóa hay giữ. ⚠ HỎI QA.
- Gõ dở chữ không chọn rồi Lưu → không lưu chuỗi đang gõ thành giá trị. ⚠ HỎI QA.
- Căn lề → đúng prototype / doc (⚠ HỎI QA); giá trị dài → cắt `...` kèm tooltip.
- Bàn phím: gõ để lọc, mũi tên chọn, Enter xác nhận, Esc đóng. ⚠ HỎI QA.
- Bắt buộc hay không: để trống rồi Lưu. ⚠ HỎI QA; nếu bắt buộc thì hiển thị `[THÔNG BÁO]`.
- Chọn giá trị rồi tìm kiếm ở màn danh sách → kết quả đúng theo giá trị đã chọn.
- F5 hoặc mở lại → hiển thị đúng giá trị đã lưu.
- Danh sách dữ liệu lớn → không treo, có phân trang / cuộn tải thêm (xem 4.5).

### 4.2 Combobox chọn nhiều giá trị (dạng thẻ / chip)

Áp dụng 4.1 (trừ case chọn nhiều) và thêm:

- Giá trị mặc định → theo doc (ví dụ `---Chọn---`; màn Sửa: các giá trị của bản ghi).
- Chọn 1 giá trị → hiển thị 1 thẻ `[X tên]`.
- Chọn nhiều giá trị → hiển thị nhiều thẻ.
- Giá trị đã chọn rồi → không hiện lại trong danh sách, hoặc hiện kèm dấu chọn. ⚠ HỎI QA.
- Chọn lại cùng giá trị → không tạo thẻ trùng.
- Bỏ chọn 1 thẻ (nút X trên thẻ) → xóa thẻ đó, các thẻ khác giữ nguyên; giá trị trở lại danh sách.
- Bỏ chọn nhiều / xóa tất cả → xóa các thẻ tương ứng.
- Số lượng thẻ tối đa `[MAX_ITEMS]` → chọn đến giới hạn rồi chọn thêm bị chặn hoặc báo. ⚠ HỎI QA.
- Số thẻ tối thiểu `[MIN_ITEMS]` (khi bắt buộc) → để trống báo `[THÔNG BÁO]`. ⚠ HỎI QA.
- Nhiều thẻ → xuống dòng / cuộn, không vỡ giao diện; thẻ có tên dài → cắt `...`.
- Phím Backspace khi ô tìm kiếm rỗng → xóa thẻ cuối hay không. ⚠ HỎI QA.
- Chọn nhiều rồi Lưu, mở lại → đúng tập giá trị và thứ tự đã lưu.
- Bắt buộc hay không: để trống rồi Lưu. ⚠ HỎI QA.

### 4.3 Combobox cho phép nhập giá trị mới (tag / free text)

Áp dụng 4.1 hoặc 4.2 tùy chọn 1 hay nhiều, và thêm:

- Trạng thái mặc định → placeholder theo doc (ví dụ «Chọn hoặc nhập mới…»); chưa chọn gì.
- Click ô → hiện danh sách gợi ý mặc định, có thanh cuộn nếu dài.
- Gõ để lọc (ví dụ `Giáo`) → chỉ hiện mục chứa chuỗi gõ, lọc theo thời gian thực.
- Gõ không có kết quả (ví dụ `XYZ`) → hiển thị «không tìm thấy kết quả» hoặc danh sách rỗng, **và có lựa chọn tạo giá trị mới**. ⚠ HỎI QA.
- Nhập giá trị mới (ví dụ `Tuyển sinh` rồi Enter hoặc click ra ngoài) → chấp nhận là giá trị mới, lưu vào DB khi lưu bản ghi.
- Gõ trùng giá trị có sẵn rồi Enter → chọn mục có sẵn, **không tạo bản ghi trùng**.
- Gõ trùng khác hoa / thường (`công nghệ` so với `Công nghệ`) → coi là trùng hay khác. ⚠ HỎI QA.
- Gõ trùng sau khi cắt khoảng trắng → coi là trùng.
- Gõ có khoảng trắng đầu / cuối → tự trim. ⚠ HỎI QA.
- Gõ toàn khoảng trắng hoặc chuỗi rỗng rồi Enter → không chấp nhận, ô về trống, không tạo giá trị rỗng.
- Giá trị mới vượt `[MAX]` ký tự → cắt bớt hoặc báo lỗi; không cho lưu giá trị quá dài. ⚠ HỎI QA chọn một.
- Giá trị mới dưới `[MIN]` ký tự → báo lỗi. ⚠ HỎI QA.
- Giá trị mới có ký tự đặc biệt (`Test @ # $%`) → chấp nhận hoặc cảnh báo tùy quy định. ⚠ HỎI QA.
- Giá trị mới là thẻ HTML / script → không thực thi; lưu và hiển thị an toàn (mục 19).
- Dấu phân cách (phẩy, chấm phẩy) khi gõ → tách thành nhiều giá trị hay coi là ký tự thường. ⚠ HỎI QA.
- Giá trị mới tạo xong có xuất hiện lại trong danh sách gợi ý lần sau không; người khác có thấy không. ⚠ HỎI QA.
- Tạo giá trị mới khi không có quyền thêm danh mục → bị chặn hoặc báo. ⚠ HỎI QA.
- Lưu bản ghi với giá trị có sẵn → thành công, đúng giá trị.
- Lưu bản ghi với giá trị mới → thành công, tạo bản ghi danh mục mới.
- Nút / icon quản lý danh mục kèm theo (nếu có) → click chuyển trang cấu hình đúng.
- Hiển thị lại khi load trang (F5 hoặc mở lại bản ghi) → đúng giá trị đã lưu.
- Chọn nhiều:
  - Một hay nhiều giá trị mới nhập được cùng lúc: tùy bối cảnh từng dự án (⚠ THEO DỰ ÁN, mục 20 #5). ⚠ HỎI QA cho từng ô, rồi viết kỳ vọng đúng theo đáp án.

### 4.4 Combobox phụ thuộc (cha – con)

- Chưa chọn cha → combobox con disable hoặc rỗng. ⚠ HỎI QA.
- Chọn cha → combobox con tải đúng danh sách theo cha.
- Đổi cha → giá trị con đã chọn bị xóa hoặc giữ nếu còn hợp lệ. ⚠ HỎI QA.
- Cha không có con → combobox con rỗng, có thông báo phù hợp.
- Bỏ chọn cha → con về rỗng.
- Màn Sửa → hiển thị đúng cặp cha – con đã lưu.
- Lưu chỉ có cha, thiếu con (khi con bắt buộc) → báo lỗi.

### 4.5 Danh sách tải theo trang / dữ liệu lớn

- Mở danh sách khi có rất nhiều giá trị → mở nhanh, không treo (thời gian `[T]`, ⚠ HỎI QA).
- Cuộn xuống cuối → tải thêm; không tải trùng giá trị.
- Gõ tìm khi chưa tải hết → tìm trên toàn bộ dữ liệu chứ không chỉ phần đã tải.
- Gõ nhanh nhiều ký tự → chỉ dùng kết quả của lần gõ cuối (không nhấp nháy, không lẫn kết quả cũ).
- Mất kết nối khi tải → báo lỗi, có thể thử lại, không làm hỏng giá trị đang chọn.

---

## 5. DATE PICKER

Mỗi ô ngày kiểm các case sau (dùng cho ngày sinh, ngày hiệu lực, ngày xuất bản, ngày hết hạn…):

- Giá trị mặc định → rỗng (màn Sửa: giá trị bản ghi). ⚠ HỎI QA: có mặc định là ngày hiện tại không.
- Placeholder → đúng định dạng theo doc (ví dụ `dd/mm/yyyy`).
- Để trống rồi Lưu → ⚠ HỎI QA: bắt buộc hay không.
- Mở Calendar khi ô trống (đổi ngày trên máy client rồi mở) → focus vào **ngày hiện tại**. ⚠ HỎI QA: ngày theo hệ thống / DB hay theo máy client.
- Mở Calendar khi ô có giá trị (ví dụ `20/10/2023`) → focus đúng ngày đó.
- Chọn ngày trong Calendar → Calendar tự đóng; hiển thị đúng định dạng.
- Chuyển tháng, chuyển năm, chọn nhanh năm → hoạt động đúng.
- Nhập tay sai định dạng (`MM/DD/YYYY`, `YYYY/DD/MM`, `abcdefgh`, `DD`, `DD/MM`).
  - Kỳ vọng: hiển thị thông báo lỗi (✅ ĐÃ CHỐT, mục 20 #6). Không được tự xóa im lặng giá trị người dùng vừa gõ.
- Nhập tay đúng định dạng nhưng ngày không tồn tại → hiển thị thông báo lỗi (cùng kỳ vọng như trên). Dữ liệu mẫu: `32/04/2009`, `12/14/2009`, `31/04/1983`, `31/06/1983`, `31/09/1983`, `31/11/1983`, `30/2/1983`, `29/2/1983`, `1/2/0999`, `1/2/99999`. Riêng `1/2/0999` và `1/2/99999`: ⚠ HỎI QA, giới hạn năm phụ thuộc kiểu cột DB (MySQL `DATE` từ năm 1000; SQL Server `datetime` từ 1753), không tự đặt.
- Nhập tay ngày hợp lệ → hiển thị đúng ngày đã nhập. Dữ liệu mẫu: ngày 31 của các tháng 1, 3, 5, 7, 8, 10, 12; `29/2/1980` (năm nhuận); `28/2/1983`; ngày 30 của các tháng 4, 6, 9, 11; `10/10/1983`; `1/2/1000`; `1/2/9999`. Hai giá trị `1/2/1000` và `1/2/9999` cũng ⚠ HỎI QA vì cùng lý do.
- Năm nhuận: `29/2` của năm nhuận hợp lệ, của năm không nhuận không hợp lệ; kiểm quy tắc thế kỷ: `29/2/2000` hợp lệ, `29/2/1900` và `29/2/2100` không hợp lệ.
- Giới hạn khoảng ngày cho phép (`[MIN_DATE]`, `[MAX_DATE]`): ngày trước min, đúng min, đúng max, sau max. ⚠ HỎI QA (ví dụ ngày sinh không ở tương lai).
- Quan hệ giữa các ngày (ngày hết hạn so với ngày bắt đầu, ngày hiệu lực so với ngày ban hành) → ngày sau nhỏ hơn ngày trước báo lỗi. ⚠ HỎI QA: doc có ràng buộc không.
- Ngày có giờ (nếu control là ngày giờ): nhập giờ không hợp lệ (`24:60`), `00:00`, `23:59`, định dạng 12 / 24 giờ. ⚠ HỎI QA.
- Múi giờ: lưu và hiển thị đúng khi máy client khác múi giờ server. ⚠ HỎI QA.
- Khoảng ngày (từ ngày – đến ngày) trên bộ lọc: từ ngày lớn hơn đến ngày → báo lỗi; chỉ nhập một đầu; cùng một ngày.
- Khoảng ngày: ngày kết thúc có bao gồm cả ngày cuối (đến 23:59:59) trong kết quả không → kiểm bản ghi tạo vào cuối ngày. ⚠ HỎI QA.
- Calendar đóng khi click ra ngoài, khi nhấn Esc.
- Hiển thị ở màn Xem: đúng định dạng theo doc (ví dụ `DD/MM/YYYY HH:MM`); không có giá trị → hiển thị ký hiệu theo doc (ví dụ `--`). ⚠ HỎI QA.
- Hiển thị ở màn danh sách: đúng định dạng ngày theo doc.

---

## 6. CHECKBOX

### 6.1 Checkbox đơn trên form

- Hiển thị mặc định ở màn Thêm → theo doc (thường unchecked). ⚠ HỎI QA.
- Click khi unchecked → hiển thị checked.
- Click khi checked → hiển thị unchecked.
- Click vào label (nếu thiết kế cho phép) → đổi trạng thái giống click vào ô.
- Lưu rồi mở lại → đúng trạng thái đã lưu.
- F5 sau khi check / uncheck nhưng **chưa lưu** → trở về trạng thái cũ. ⚠ HỎI QA: tùy trình duyệt (một số trình duyệt giữ giá trị form khi tải lại thường); kiểm thêm tải lại cứng (Ctrl+F5).
- Màn Sửa → mặc định theo trạng thái của bản ghi.
- Màn Xem → hiển thị đúng hai giá trị có và không.
- Checkbox bị disable → không đổi được, giữ trạng thái.
- Checkbox làm ẩn / hiện, bắt buộc / không, enable / disable control khác → mỗi trạng thái một case kiểm tra control kia.
- Bắt buộc phải check (ví dụ đồng ý điều khoản) → không check rồi Lưu báo `[THÔNG BÁO]`. ⚠ HỎI QA.
- Phím Space khi focus → đổi trạng thái.

### 6.2 Nhóm checkbox

- Chọn 1 / nhiều / tất cả / không chọn gì → lưu đúng tập giá trị đã chọn.
- Bắt buộc chọn tối thiểu 1. ⚠ HỎI QA.
- Giới hạn chọn tối đa. ⚠ HỎI QA.
- Hiển thị lại đúng tập giá trị đã chọn khi mở lại.

### 6.3 Checkbox trên lưới (cột chọn + «Tất cả»)

- Check «Tất cả» → mọi dòng checked; ô «Tất cả» ở trạng thái đã chọn hết.
- Bỏ check «Tất cả» → bỏ check mọi dòng.
- Check 1 dòng → dòng checked; ô «Tất cả» ở trạng thái chọn một phần.
- Từ trạng thái chọn một phần bấm «Tất cả» → check hết.
- Check nhiều dòng → ô «Tất cả» ở trạng thái chọn một phần.
- Check lần lượt đủ mọi dòng → ô «Tất cả» chuyển sang đã chọn hết.
- Bỏ check 1 dòng khi đang chọn hết → dòng unchecked; ô «Tất cả» về chọn một phần.
- Bỏ check hết từng dòng → ô «Tất cả» unchecked.
- «Tất cả» chỉ áp cho các dòng ở trang hiện tại hay toàn bộ kết quả. ⚠ HỎI QA.
- Check → chuyển trang → quay lại → trạng thái check còn hay mất. Kỳ vọng thường gặp: mất (unchecked). ⚠ HỎI QA.
- Check dòng rồi bấm các nút Làm mới / Xóa hàng loạt / Xuất file / Tìm kiếm → hành vi đúng theo mục 13.
- Check dòng ở trạng thái không được phép thao tác (ví dụ đã xóa) → xem 13.4.

---

## 7. RADIO BUTTON

- Giá trị mặc định → theo doc (có chọn sẵn một radio hay không). ⚠ HỎI QA.
- Chọn 1 radio → hiển thị đã chọn; radio còn lại tự bỏ chọn.
- Chỉ chọn được **một** radio trong cùng nhóm.
- Click lại radio đã chọn → vẫn giữ chọn (radio không tự bỏ chọn).
- Click vào label → chọn radio tương ứng (nếu thiết kế cho phép).
- Bàn phím: Tab vào nhóm, mũi tên đổi radio, Space chọn.
- Không chọn radio nào rồi Lưu → ⚠ HỎI QA: bắt buộc hay không; nếu bắt buộc thì báo `[THÔNG BÁO]`.
- Lưu rồi mở lại → đúng lựa chọn; màn Sửa mặc định theo bản ghi.
- Radio bị disable → không đổi được.
- Chọn radio làm ẩn / hiện, enable / disable control khác → mỗi lựa chọn một case kiểm tra control kia.
- Thứ tự và nhãn các radio đúng theo doc.

---

## 8. TOGGLE / CÔNG TẮC BẬT-TẮT

### 8.1 Toggle trên form (ví dụ Công khai)

- Trạng thái ban đầu theo doc. ⚠ HỎI QA.
- Click khi OFF → ON, có hiệu ứng chuyển.
- Click khi ON → OFF.
- Click nhanh 2 lần → trở lại trạng thái ban đầu, không sai lệch.
- Bật + Lưu → lưu đúng trạng thái; tắt + Lưu → lưu đúng.
- Bật / tắt rồi F5 (chưa lưu) → về trạng thái đã lưu. ⚠ HỎI QA: tùy trình duyệt (xem 6.1).
- Focus + phím Space → đổi trạng thái.
- Toggle bị disable theo trạng thái bản ghi hoặc phân quyền → không đổi được. ⚠ HỎI QA: bảng trạng thái nào cho phép bật.
- Nhãn trạng thái (bật / tắt, màu xanh / xám) đúng theo thiết kế.

### 8.2 Toggle trên lưới (đổi trạng thái ngay trên dòng)

- Hiển thị đúng trạng thái của từng dòng.
- Click khi OFF → có popup xác nhận hay đổi ngay. ⚠ HỎI QA.
  - Nếu có xác nhận: OK → chuyển ON; Hủy → không đổi.
- Click khi ON → tương tự: OK → OFF; Hủy → không đổi.
- F5 → đúng trạng thái đã lưu.
- Focus + phím Space → hiện xác nhận hoặc đổi.
- Đổi thành công → thông báo thành công; lỗi server → trạng thái trên giao diện trả về giá trị cũ, có thông báo lỗi.
- Hai người cùng đổi một dòng → kết quả cuối nhất quán. ⚠ HỎI QA.
- Nút dạng bật-tắt tương tự (đánh dấu nổi bật, ghim…) → cùng bộ case: OFF → click → xác nhận → OK / Hủy; ON → click → xác nhận → OK / Hủy; F5 → đúng trạng thái.

### 8.3 Toggle điều khiển control khác (ví dụ Tự động tính)

- Mặc định theo doc (ví dụ ON) và control phụ ở trạng thái tương ứng (disable khi ON).
- ON → OFF: control phụ enable, nhập tay được.
- OFF → ON: control phụ disable, giá trị tự tính theo công thức của doc. ⚠ HỎI QA: công thức.
- ON + dữ liệu nguồn rỗng → giá trị tự tính theo doc (ví dụ `0`).
- OFF giữ giá trị nhập tay khi bật / tắt lại. ⚠ HỎI QA: giữ hay ghi đè.
- Dữ liệu nguồn đổi khi toggle ON → giá trị tự tính cập nhật ngay.

---

## 9. NUMERIC UP-DOWN

### 9.1 Ô số có nút tăng / giảm

- Nhập số `n` → hiển thị đúng `n`.
- Click `[+]` → tăng đúng 1 đơn vị (ví dụ 10 → 11); `[-]` → giảm đúng 1 đơn vị. ⚠ HỎI QA: bước nhảy (step).
- Gõ `25` → hiển thị `25`, không lỗi font.
- Gõ chữ (`abc`) → không hiển thị hoặc báo lỗi không hợp lệ. ⚠ HỎI QA chọn một.
- Nhập số âm (`-1`) → chặn hoặc báo lỗi. ⚠ HỎI QA: có cho số âm không.
- Nhập `0`.
  - ⚠ HỎI QA (⚠ THEO DỰ ÁN, mục 20 #7): cho phép nhập 0 không; nếu không cho thì hệ thống báo lỗi hay tự chuyển về giá trị tối thiểu. Chưa có đáp án thì ghi BLOCKED, không tự chọn kỳ vọng.
- Giá trị tối thiểu `[MIN_VALUE]` và tối đa `[MAX_VALUE]`: dưới min, đúng min, đúng max, trên max. Tại min thì nút `[-]` disable hoặc không giảm tiếp; tại max thì nút `[+]` tương tự. ⚠ HỎI QA.
- Nhấn giữ ▲ hoặc ▼ → tăng / giảm liên tục, mượt, không lag, dừng đúng khi thả.
- Focus rồi ấn ↑ / ↓ → giá trị tăng / giảm đúng.
- Cuộn chuột trên ô khi đang focus → có đổi giá trị không. ⚠ HỎI QA.
- Để trống rồi rời ô → về giá trị mặc định hoặc báo lỗi. ⚠ HỎI QA.
- Dán chuỗi số → hiển thị đúng số; dán chuỗi chữ → không nhận hoặc báo lỗi (như gõ chữ). ⚠ HỎI QA.
- Số thập phân (`1.5`, `1,5`) → chấp nhận hoặc làm tròn. ⚠ HỎI QA.

### 9.2 Phần trăm

- Mặc định khi tạo dòng mới → `0` hoặc để trống. ⚠ HỎI QA.
- Giá trị hợp lệ (`60`) → hiển thị `60`, lưu đúng.
- Biên 0% → chấp nhận.
- Biên 100% → chấp nhận.
- Vượt biên (`101`) → báo lỗi **hoặc** tự về 100. ⚠ HỎI QA chọn một.
- Số âm (`-10`) → báo lỗi **hoặc** tự về 0. ⚠ HỎI QA chọn một.
- Thập phân (`33.5`) → chấp nhận hoặc làm tròn. ⚠ HỎI QA.
- Chữ (`abc`) → không nhận.
- Nút tăng (`0` → `1`) → tăng 1 (hoặc step theo doc); nút giảm (`10` → `9`) → giảm, không dưới 0.
- Để trống (xóa rồi Tab) → tự về 0 hoặc placeholder. ⚠ HỎI QA.
- Nhiều dòng có % mà tổng phải bằng 100 hoặc không vượt 100 (ví dụ 60 + 50) → cảnh báo tổng vượt, hiển thị màu đỏ / icon cảnh báo. ⚠ HỎI QA: quy tắc tổng.
- Cộng nhiều giá trị thập phân (`33.3 + 33.3 + 33.4`) → tổng hiển thị và so sánh đúng, không lệch do sai số số thực (`99.99999`). ⚠ HỎI QA: quy tắc làm tròn.
- Giá trị phần trăm ảnh hưởng đến số tiền / kết quả tính → kiểm tra công thức với 0%, 100% và giá trị thập phân. ⚠ HỎI QA: công thức.

---

## 10. UPLOAD

### 10.1 Upload 1 file đính kèm

- Giao diện:
  - Label, nút chọn file, text mặc định khi chưa chọn (ví dụ «Không có tệp nào được chọn»).
  - Ghi chú định dạng / dung lượng hỗ trợ hiển thị đúng và khớp với hành vi thật. ⚠ HỎI QA.
  - Màn Sửa: hiển thị file đính kèm đang có.
- Chọn file:
  - Click nút chọn → mở cửa sổ chọn file.
  - Chọn 1 file hợp lệ → hiển thị tên file.
  - Chọn lại file khác → tên file cập nhật.
  - Đóng cửa sổ, không chọn → không đổi dữ liệu.
  - Chọn file → chọn lại → Cancel → giữ nguyên file đã chọn.
- Định dạng file `[DS_ĐỊNH_DẠNG]`:
  - Từng định dạng được phép → cho phép chọn, upload thành công, mở / tải lại được.
  - Định dạng không được phép (ví dụ `.exe .cmd .apk .js .html .sql .csv .txt .json .xml`) → báo lỗi không hỗ trợ, không upload.
  - Đuôi viết hoa (`.PDF`) → cho phép như đuôi thường.
  - Đổi đuôi giả (`.exe` đổi thành `.pdf`) → hệ thống kiểm nội dung hay chỉ kiểm đuôi. ⚠ HỎI QA.
  - File không có đuôi → hiển thị thông báo lỗi.
  - Hai đuôi (`a.pdf.exe`) → chặn.
  - ⚠ HỎI QA: danh sách định dạng chính thức.
  - Danh sách định dạng tùy nghiệp vụ từng dự án (⚠ THEO DỰ ÁN, mục 20 #8). ⚠ HỎI QA cho từng màn upload.
  - Đối chiếu ghi chú trên màn (ví dụ «hỗ trợ PDF») với hành vi thực tế; lệch nhau thì ghi nhận và hỏi QA thay vì tự chọn bên đúng.
- Tên file: tiếng Việt, có dấu cách, ký tự đặc biệt, tên rất dài → hiển thị đúng, không vỡ giao diện, không lỗi encoding.
- Dung lượng `[MAX_SIZE]`:
  - File 0 KB → báo lỗi (nếu không cho phép). ⚠ HỎI QA.
  - File nhỏ hơn `[MAX_SIZE]` rất nhiều (ví dụ vài chục KB) → thành công.
  - File đúng `[MAX_SIZE]` → thành công.
  - File lớn hơn `[MAX_SIZE]` 1 byte → báo vượt dung lượng, không upload.
  - File rất lớn → báo lỗi, không treo giao diện.
  - File vượt giới hạn của máy chủ / proxy (lỗi 413) → hiện thông báo thân thiện, không hiện trang lỗi kỹ thuật.
  - ⚠ HỎI QA: `[MAX_SIZE]` (nhiều màn không ghi số).
- Gửi / Lưu:
  - Không chọn file rồi Gửi / Lưu → tùy upload có bắt buộc hay không (⚠ THEO DỰ ÁN, mục 20 #9). ⚠ HỎI QA.
    - Bắt buộc → báo lỗi, không lưu.
    - Không bắt buộc → lưu thành công không kèm file.
  - Chọn file hợp lệ rồi Lưu → thành công, file mở / tải về được.
  - Chọn file không hợp lệ rồi Lưu → không cho lưu.
  - Lưu xong mở lại → thấy đúng file; tải về đúng nội dung.
  - Thay file ở màn Sửa → file cũ bị thay, không còn truy cập được (⚠ HỎI QA).
  - Xóa file đã đính kèm (nếu có nút) → file mất, lưu xong không còn.
- Trải nghiệm:
  - Có thanh tiến trình / trạng thái đang tải khi file lớn.
  - Nhấn Lưu khi chưa tải xong → chờ hoặc chặn. ⚠ HỎI QA.
  - Mất mạng khi đang tải → báo lỗi, không tạo bản ghi lỗi.
  - Tên file hiển thị đầy đủ, đúng tên.
  - F5 sau khi chọn nhưng chưa lưu → file bị reset.
- Bảo mật upload (⚠ HỎI QA, thuộc nhóm kiểm thử bảo mật):
  - File mã độc (dùng file thử chuẩn như EICAR), file nén lồng nhau / nén bom → bị chặn hoặc quét.
  - Tên file chứa `../`, `<script>`, khoảng trắng / dấu chấm ở cuối, byte rỗng (`a.php%00.jpg`) → bị từ chối hoặc làm sạch, không ghi ra ngoài thư mục lưu.
  - File SVG / HTML có script, file đa định dạng (polyglot) → không thực thi khi mở hoặc tải về.
  - Truy cập file đã upload bằng đường dẫn trực tiếp khi chưa đăng nhập hoặc khác quyền → bị chặn.
  - Tải file về: tên và loại nội dung (Content-Type) đúng, trình duyệt không tự thực thi.

### 10.2 Upload nhiều file

Áp dụng 10.1 cho từng file và thêm:

- Màn có file hiện có: mỗi file có nút xóa (X).
  - Xóa 1 file; xóa file đầu / giữa / cuối; xóa tất cả.
- Xóa file rồi Lưu → file không còn; xóa rồi F5; xóa rồi Hủy trước khi Lưu → file còn nguyên.
- Upload 1 file.
- Upload nhiều file cùng lúc (chọn nhiều trong cửa sổ).
- Upload nhiều lần liên tiếp.
- Số lượng file `[MAX_FILES]`: đúng số tối đa, vượt 1 file. ⚠ HỎI QA.
- Tổng dung lượng các file `[MAX_TOTAL_SIZE]`: ⚠ HỎI QA có giới hạn tổng không.
- File trùng tên → ⚠ HỎI QA: cho phép, đổi tên hay chặn.
- Chọn cùng lúc file hợp lệ và không hợp lệ → file hợp lệ lên, file lỗi báo riêng; hoặc từ chối cả lô. ⚠ HỎI QA.
- Xóa file vừa upload khi chưa lưu → file mất khỏi danh sách, không được lưu.
- Kết hợp xóa file cũ và thêm file mới rồi Lưu → danh sách đúng.
- Double-click nút X → chỉ xóa 1 file.
- Nút X thao tác được bằng bàn phím; có tooltip.
- Lưu thành công → đối chiếu API / DB đúng danh sách file.
- Lưu thất bại → danh sách file giữ nguyên, báo lỗi.
- Quyền chỉ đọc → không thấy nút xóa.
- Nhiều file dung lượng lớn gần giới hạn → thành công, giao diện không treo.
- Reset form → danh sách file được xóa.
- Thứ tự file hiển thị / lưu. ⚠ HỎI QA.

### 10.3 Upload ảnh (ảnh đại diện)

- Hiển thị mặc định → khung / vòng tròn mặc định + icon ảnh + nhãn và nút chọn ảnh.
- Chọn ảnh từ máy → mở cửa sổ chọn; upload thành công; xem trước trong khung.
- Ảnh JPG hợp lệ → upload thành công, hiển thị ảnh mới.
- Ảnh PNG hợp lệ → upload thành công.
- Định dạng ảnh khác (GIF, WEBP, BMP, SVG, HEIC) → ⚠ HỎI QA từng định dạng cho phép hay không (GIF động: chấp nhận hay từ chối kèm thông báo).
- File không phải ảnh (`.pdf .doc .txt`) → báo lỗi; không upload; giữ trạng thái cũ.
- Ảnh vượt dung lượng `[MAX_SIZE]` → cảnh báo, từ chối, yêu cầu chọn ảnh khác. ⚠ HỎI QA.
- Ảnh quá nhỏ `[MIN_WIDTH]` x `[MIN_HEIGHT]` px → cảnh báo, từ chối, yêu cầu độ phân giải cao hơn. ⚠ HỎI QA.
- Ảnh quá lớn về kích thước pixel `[MAX_WIDTH]` x `[MAX_HEIGHT]` → từ chối hoặc tự thu nhỏ. ⚠ HỎI QA.
- Tỉ lệ khung hình khác khung hiển thị → crop / resize vừa khung, không méo.
- Cancel khi chọn → đóng cửa sổ, không thay đổi.
- Xem trước sau upload → hiển thị trong khung, rõ nét.
- Đổi ảnh → chọn ảnh khác thay ảnh cũ.
- Xóa ảnh (nếu có) → về ảnh mặc định.
- Kéo-thả ảnh (nếu có) → nhận file, tự upload, xem trước.
- Mobile (nếu có yêu cầu) → mở camera / thư viện; upload bình thường.
- Mất kết nối → báo lỗi; không upload; có tùy chọn thử lại.
- Tên file đặc biệt / tiếng Việt có dấu → giữ đúng tên hoặc đổi tên theo quy ước của doc (⚠ HỎI QA); không lỗi encoding.
- Ảnh xoay theo thông tin EXIF → hiển thị đúng chiều. ⚠ HỎI QA.

---

## 11. RICH TEXT EDITOR

Dùng cho các ô nội dung có định dạng (tóm tắt, nội dung, mô tả…). Mỗi ô kiểm cùng một bộ case:

- Hiển thị: component có đủ toolbar và vùng nhập; toolbar đúng bộ nút theo thiết kế. ⚠ HỎI QA: bộ nút cho phép.
- Nhập văn bản thuần → hiển thị đúng, con trỏ nhấp nháy.
- Để trống → cho lưu hay báo lỗi. ⚠ HỎI QA: bắt buộc hay không, từng ô một.
- Nội dung rất dài (ví dụ 5000 ký tự) → chấp nhận hoặc cảnh báo; có thanh cuộn.
- Giới hạn ký tự `[MAX]` (nếu có): nhập đến `[MAX]−1`, `[MAX]`, `[MAX]+1` → có bộ đếm, cảnh báo / chặn khi vượt. ⚠ HỎI QA: `[MAX]` và cách đếm (có tính thẻ HTML không).
- Định dạng chữ:
  - Font (ví dụ Arial), Bold, Italic, Underline, Strike → áp dụng đúng lên vùng bôi đen.
  - Màu chữ, màu nền → hiển thị đúng màu.
  - Chỉ số trên (`m²`), chỉ số dưới (`H₂O`) → hiển thị đúng.
  - Căn trái, giữa, phải, đều 2 bên → đúng căn lề.
  - Danh sách chấm, danh sách số → đúng dạng danh sách; xuống dòng và thụt lề trong danh sách đúng.
  - Tiêu đề (H1…H6), trích dẫn, kích cỡ chữ (nếu toolbar có) → đúng.
- Chèn:
  - Link (hyperlink): bôi đen một đoạn chữ, nhập URL → thành link, gạch chân, màu xanh, click mở đúng URL; sửa / gỡ link.
  - Ảnh: upload ảnh, nhập Alt text → ảnh hiển thị, resize được, lưu Alt text. Áp bộ case upload ảnh ở 10.3 (định dạng, dung lượng).
  - Bảng (ví dụ 3x3) → hiển thị trong editor, sửa được ô, thêm / xóa hàng cột.
  - Mã HTML / Embed (`<b>Test</b>`) → HTML được chèn, hiển thị đúng. ⚠ HỎI QA: cho phép chèn HTML thô không.
  - Video / iframe nhúng nếu toolbar có. ⚠ HỎI QA.
- Thao tác: Undo, Redo, Xóa định dạng → hoạt động đúng.
- Dữ liệu đặc biệt:
  - Ký tự đặc biệt `@#$%^&*()_+-=[]{}` → hiển thị đúng, lưu thành công.
  - Emoji (`📢 ✅`) → hiển thị đúng, lưu thành công (kiểm charset DB).
  - Tiếng Việt có dấu → không lỗi font.
  - Dán từ Word / Excel / ảnh từ web → giữ định dạng cơ bản hoặc hỏi dán thuần; bảng thành HTML table hoặc text; ảnh được chèn hoặc base64 / upload. ⚠ HỎI QA: kết quả mong đợi.
  - HTML tags hợp lệ (`<p>…</p>`) qua chế độ HTML → lưu đúng, xem đúng.
  - Thẻ nguy hiểm (`<script>`, `onerror=`, `javascript:`) → bị loại hoặc mã hóa, không thực thi (mục 19).
- Khác: Fullscreen · Tooltip các nút (ví dụ «Bold (Ctrl+B)») · Phím tắt Ctrl+B / Ctrl+I · Source view → hoạt động đúng.
- Lưu rồi mở lại → nội dung và định dạng giữ nguyên.
- Màn Xem: hiển thị đúng font chữ, hình ảnh, định dạng, link; không vỡ giao diện, không tràn màn hình.
- Chỉ đọc / disable → không sửa được.

---

## 12. LINK TEXT / HYPERLINK

- Link trong rich text: văn bản thành link, gạch chân, màu xanh, mở đúng URL (mỗi ô rich text một case).
- Link ở màn Xem: hiển thị đúng link text, click mở đúng đích.
- Link trên lưới (ví dụ bấm tiêu đề để mở chi tiết): click mở đúng bản ghi; chuột phải mở tab mới; hiển thị tooltip. ⚠ HỎI QA: link có tồn tại ở màn này không.
- Mở tab mới hay cùng tab (`target`). ⚠ HỎI QA.
- Link hỏng, URL rỗng, URL sai định dạng → không trắng trang, hiện thông báo / trang lỗi thân thiện. ⚠ HỎI QA: kết quả mong đợi.
- Link nội bộ so với link ngoài → mở đúng, link ngoài có `rel="noopener"` (⚠ HỎI QA).
- Link xem trước (ví dụ đường dẫn đẹp): click → đúng URL, hoạt động.
- Icon dẫn tới trang cấu hình / danh mục: click → chuyển đúng trang.
- Trạng thái link: hover đổi màu / gạch chân, đã truy cập, focus bàn phím (Tab rồi Enter mở link).
- Link tới file tải về: click tải đúng file.

---

## 13. BUTTON

### 13.1 Nút chung

- Mọi nút: hiển thị đúng nhãn, đúng trạng thái enable / disable theo doc; hover đổi màu; focus bàn phím; tooltip nếu có.
- Quay lại [←] → hiển thị enable; click quay về danh sách (mất dữ liệu đang nhập hay hỏi xác nhận: ⚠ HỎI QA).
- Tạo mới / Cập nhật / Lưu / Lưu thay đổi → hiển thị enable; click với dữ liệu hợp lệ → thành công; dữ liệu sai → báo lỗi, không lưu.
- Nhấn nút Lưu nhiều lần liên tiếp / double-click → chỉ tạo 1 bản ghi (nút disable hoặc spinner khi đang xử lý). Kiểm bằng DB / API (hai yêu cầu đồng thời), không chỉ nhìn nút bị khóa.
- Hủy / [X] đóng popup → hủy thao tác, không lưu; dữ liệu đang nhập mất hay hỏi lại. ⚠ HỎI QA.
- Sửa (từ màn Xem) → hiển thị enable; click sang màn Sửa.
- Xóa (bản ghi) → xem 14 (popup xác nhận) và 18 (CRUD).
- Nút ẩn / disable theo trạng thái bản ghi và quyền → kiểm đúng với từng trạng thái, từng vai trò (mục 16).
- Nhấn nút khi mất mạng / server lỗi → báo lỗi phù hợp, không treo, dữ liệu đang nhập không mất.

### 13.2 Nút Tìm kiếm

- Hiển thị đúng (nhãn, icon, màu) và đặt cạnh nút Làm mới.
- Mọi bộ lọc mặc định, ô tìm kiếm trống → hiển thị toàn bộ, không lọc, số lượng khớp tổng hệ thống.
- Tìm theo từng tiêu chí riêng (văn bản, đơn vị, danh mục, trạng thái…) → chỉ hiện bản ghi thỏa tiêu chí; bộ lọc giữ giá trị sau khi tìm.
- Nhiều tiêu chí cùng lúc → thỏa **tất cả** điều kiện; số kết quả không lớn hơn kết quả từng tiêu chí riêng.
- Không có kết quả (ví dụ `xyz123khongtontai`) → thông báo «không tìm thấy» hoặc bảng rỗng có thông báo. ⚠ HỎI QA chọn một.
- Khoảng trắng đầu / cuối → tự trim, vẫn tìm thấy. ⚠ HỎI QA.
- Ký tự đặc biệt (`văn bản @ # $`) → không báo lỗi, không lỗi SQL; kết quả khớp đúng chuỗi đã nhập (có thể rỗng).
- Hoa / thường (`GỬI XB`) → kết quả giống nhau hay khác. ⚠ HỎI QA: có phân biệt hoa / thường không.
- Có dấu / không dấu → ⚠ HỎI QA: tìm không dấu có ra kết quả có dấu không.
- Bấm nhiều lần liên tiếp → chỉ gửi 1 request; nút disable hoặc spinner.
- Phân trang sau khi tìm → đúng, giữ bộ lọc.
- Sắp xếp sau khi tìm → đúng thứ tự.
- Từ khóa vượt `[MAX]` ký tự → cắt bớt hoặc báo lỗi độ dài; không crash. ⚠ HỎI QA chọn một.
- URL sau khi tìm → chứa tham số tìm kiếm; chia sẻ URL xem cùng kết quả. ⚠ HỎI QA.
- Back / forward trình duyệt sau khi vào chi tiết → quay lại vẫn giữ bộ lọc và kết quả.
- Lọc / search ở màn danh sách A, chuyển sang màn khác B (menu hoặc chức năng khác), rồi quay lại A → ô tìm trống, mọi bộ lọc về mặc định ban đầu, danh sách về trạng thái chưa lọc, trang về trang đầu (✅ ĐÃ CHỐT, mục 20 #16). Spec của màn ghi giữ lọc thì theo spec và ghi chỗ lệch.
- SQL injection (`' OR '1'='1`) → không lỗi SQL, không hiện tất cả bản ghi.
- XSS (`<script>alert('test')</script>`) → không thực thi; hiển thị như text / mã hóa.
- Thời gian phản hồi dưới `[T]` giây, không timeout. ⚠ HỎI QA: `[T]`.
- Tìm rồi Xuất file → file chỉ chứa kết quả đã tìm; số dòng bằng số kết quả.
- Tìm rồi bấm Làm mới → xem 13.3.

### 13.3 Nút Làm mới / Tải lại / Reset

- Hiển thị enable.
- Nhập tiêu đề / chọn trạng thái / chọn danh mục / cả ba rồi Làm mới → bộ lọc **giữ nguyên**, chỉ tải lại dữ liệu (✅ ĐÃ CHỐT, mục 20 #10).
- Dữ liệu không tồn tại rồi Làm mới → vẫn 0 kết quả (bộ lọc được giữ nguyên).
- Sắp xếp rồi Làm mới; kết hợp lọc + sắp xếp rồi Làm mới → giữ nguyên bộ lọc (sắp xếp: ⚠ HỎI QA có giữ không).
- Dữ liệu động: vừa tạo mới / vừa xóa / vừa đổi trạng thái rồi Làm mới → hiển thị dữ liệu mới nhất, không còn bản ghi đã xóa, trạng thái mới.
- Check 1 / nhiều dòng rồi Làm mới → giữ check hay bỏ check tùy dự án. ⚠ HỎI QA (⚠ THEO DỰ ÁN, mục 20 #10); không lỗi.
- Có dữ liệu / không có dữ liệu → hiển thị đúng / thông báo «không có dữ liệu».
- Phi chức năng: click → tải lại thành công, không treo; bấm liên tục / double-click → không gọi lặp; mất mạng → báo lỗi; đang loading → không request thừa; mất quyền (đăng xuất ở tab khác) → xử lý theo yêu cầu đăng nhập. ⚠ HỎI QA: kết quả mong đợi khi mất quyền.

### 13.4 Nút Xóa hàng loạt

- Chưa check dòng nào → nút ẩn hoặc disable.
- Check 1 / nhiều dòng → nút hiển thị enable.
- Bỏ check hết → nút biến mất / disable.
- Bấm Xóa → popup xác nhận (mục 14); xác nhận → các bản ghi bị xóa hoặc chuyển trạng thái xóa. ⚠ HỎI QA: xóa thật hay chuyển trạng thái.
- Chọn bản ghi đã ở trạng thái xóa → trạng thái không đổi, không lỗi.
- Xóa một phần thành công, một phần lỗi → báo rõ bản ghi nào lỗi.
- Số bản ghi tối đa mỗi lần xóa. ⚠ HỎI QA.
- Sau khi xóa → danh sách tải lại, số lượng giảm đúng; không còn dòng đã xóa; phân trang đúng.

### 13.5 Nút Xuất file (Excel…)

- Hiển thị enable.
- Không có dữ liệu → thông báo «không tìm thấy dữ liệu để xuất», không tạo file.
- Nội dung file: đúng các cột và tiêu đề cột theo doc, đúng thứ tự cột, đúng định dạng ngày / số, tiếng Việt có dấu không lỗi font. ⚠ HỎI QA: danh sách cột chính thức.
- Ma trận «lọc / sắp xếp / check»:
  - Không lọc, không sắp xếp, không check → xuất toàn bộ.
  - Có lọc (từng tiêu chí và tổ hợp) → xuất toàn bộ **theo bộ lọc**.
  - Lọc + sắp xếp (Mới nhất / Cũ nhất) → xuất theo bộ lọc **và đúng thứ tự**.
  - Lọc + sắp xếp + check bản ghi → xuất đúng các bản ghi đã check.
- Check 1 / nhiều dòng → file gồm đúng các bản ghi đã check.
- Dữ liệu động: vừa tạo / vừa xóa / vừa đổi trạng thái → xuất theo dữ liệu mới nhất.
- Dữ liệu có ký tự đặc biệt / dấu phẩy / xuống dòng / công thức (`=1+1`) → file không vỡ cột, không bị chạy công thức (CSV injection, mục 19).
- Mở file CSV bằng Excel: tiếng Việt không lỗi font (CSV cần mã hóa UTF-8 có BOM); cột mã / SĐT / số định danh giữ nguyên số `0` đầu và không bị đổi sang dạng khoa học (`1.23E+11`). ⚠ HỎI QA: định dạng file xuất.
- Dữ liệu lớn → xuất được, không treo; giới hạn số dòng tối đa. ⚠ HỎI QA.
- Cột ngày / số đúng kiểu; cột dài không bị cắt.
- Phi chức năng: bấm liên tục, double-click, đang loading, mất mạng, mất quyền truy cập (đăng xuất ở tab khác) → không treo; không tải file lỗi; báo lỗi dễ hiểu.
- Tên file xuất đúng quy ước. ⚠ HỎI QA.

### 13.6 Thêm / Xóa dòng trong danh sách động (ví dụ danh sách người nhận)

- Nút `+ Thêm`:
  - Hiển thị đúng (icon, viền).
  - Thêm 1 dòng → dòng mới có đủ control mặc định theo doc (kèm nút xóa dòng).
  - Thêm 5 dòng liên tiếp → đủ 5 dòng, mỗi dòng độc lập.
  - Thêm khi danh sách rỗng.
  - Thêm khi đã có vài dòng.
  - Giới hạn số dòng `[MAX_ROWS]` → cảnh báo hoặc nút disable khi đạt giới hạn. ⚠ HỎI QA.
  - Thêm → xóa → thêm → dòng mới đúng mặc định, không giữ dữ liệu dòng đã xóa.
  - Thêm khi đang nhập dở dòng khác → dữ liệu dòng đang nhập không mất.
  - Dòng cũ đang có lỗi thì thêm dòng mới có được không. ⚠ HỎI QA.
  - Focus vào ô đầu của dòng mới.
  - Hover nút; click nhanh nhiều lần → không thêm dòng ngoài ý muốn.
  - Tab rồi Enter / Space → thao tác được bằng bàn phím.
  - Nhiều dòng (hiệu năng, ví dụ 20 dòng) → không chậm, không vỡ giao diện.
  - Danh sách dài → có cuộn.
  - Lưu + reload → các dòng được giữ đúng.
- Nút xóa dòng (icon thùng rác):
  - Hiển thị đúng; hover đổi màu + tooltip.
  - Xóa dòng giữa, dòng cuối, dòng duy nhất.
  - Có popup xác nhận hay xóa ngay. ⚠ HỎI QA; nếu có: Đồng ý → xóa, Hủy → giữ.
  - Danh sách rỗng sau khi xóa → hiển thị trạng thái rỗng theo doc.
  - Dòng trùng nhau (cùng một giá trị) → cho phép hay chặn. ⚠ HỎI QA.
- Giá trị tổng hợp từ danh sách (tổng, tổng %, tổng tiền) cập nhật khi thêm / xóa / sửa dòng, đúng định dạng, đúng công thức. ⚠ HỎI QA: công thức.

### 13.7 Nhập file (Import Excel / CSV)

Chỉ áp dụng khi chức năng có nhập dữ liệu từ file.

> **Khung tổ chức đợt lớn:** đọc `references/import-excel.md` — pipeline 5 phần (câu hỏi →
> kịch bản → TC → testdata → ma trận), nhãn oracle đề xuất/`[CHỐT]`/quan sát/chờ BA, wave chạy,
> một-dòng-một-file, dòng nền. Giữ nguyên mọi bullet dưới đây; file kia nói *cách xếp*, không
> thay thế checklist.

- Giao diện: nút chọn file, link tải file mẫu, hướng dẫn định dạng; file mẫu tải về mở được và đúng cột theo doc.
- **W0 trước validate dòng:** case tải mẫu + đối chiếu header đúng từng ký tự (kể cả khoảng trắng/`*`), đủ sheet, named range nếu có — **không tạo bản ghi**. Mẫu UAT và Prod lệch nhau thì ghi rõ, không gộp một kỳ vọng.
- Định dạng file (`[DS_ĐỊNH_DẠNG]`) và dung lượng (`[MAX_SIZE]`): áp bộ case upload ở 10.1 (đuôi sai, đổi đuôi giả, file quá lớn, file 0 KB). ⚠ HỎI QA: có nhận `.xls`, `.xlsx`, CSV không.
- **Ngưỡng dung lượng chưa chốt đơn vị** (MiB vs byte thập phân): đo quanh cả hai cách hiểu (nhỏ hơn 1 / đúng / lớn hơn 1 byte); không chọn một cách để chấm Pass/Fail (`K-01`).
- File hợp lệ toàn bộ → nhập thành công; số bản ghi tạo ra bằng số dòng dữ liệu trong file; đối chiếu DB / API / danh sách.
- File rỗng, file chỉ có dòng tiêu đề → báo rõ, không tạo dữ liệu.
- Tiêu đề cột: thiếu cột, thừa cột, sai tên, sai thứ tự, có khoảng trắng / khác hoa thường / zero-width / NBSP / mất dấu `*` → báo lỗi hay vẫn nhận. ⚠ HỎI QA.
- Số dòng tối đa mỗi lần nhập `[MAX_ROWS]`: đúng giới hạn, vượt 1 dòng. **Cấm bỏ dòng im lặng** khi vượt hoặc khi đọc file — bỏ im lặng = lỗi nghiêm trọng dù cách báo vượt giới hạn chưa chốt. ⚠ HỎI QA.
- Dòng trống xen giữa dữ liệu; dòng toàn khoảng trắng → bỏ qua hay báo lỗi. ⚠ HỎI QA. Tổng báo cáo = thành công + lỗi + bỏ qua (nếu có).
- Từng ô dữ liệu: áp bộ case của component tương ứng (textbox, ngày, số, droplist…): để trống, vượt độ dài, sai kiểu dữ liệu, ngày sai định dạng, giá trị không có trong danh mục.
- **Ô trống trong file test = ô rỗng thật** — không ghi chữ «trống» / «(trống)» / «null» vào ô.
- **Case một điều kiện (một cột / một tình trạng):** file chỉ một dòng dữ liệu của case đó. Không dùng file nhiều tình trạng dùng chung rồi chấm như đã đo đúng case.
- **Dòng nền:** khai báo một dòng hợp lệ mang tiền tố `QA-AUTOTEST`; case chỉ đổi đúng cột cần thử.
- **Danh mục:** nguồn đúng là danh mục trên hệ thống đang chạy, không phải sheet phụ trong file. Sửa sheet danh mục thêm giá trị giả rồi import → từ chối. Tên đơn vị/lĩnh vực phải có trong mẫu/danh mục **của đúng môi trường**. Không dùng giá trị rác test làm dữ liệu Pass báo cáo phát hành.
- **Bảng quyết định theo trạng thái/loại dòng** (field bắt buộc phụ thuộc): thiếu từng cột, từng cặp, cả nhóm; case ngược (điền field khi trạng thái không yêu cầu). Đối chứng cùng luật trên form tạo tay nếu có.
- Dòng trùng nhau trong cùng file; dòng trùng dữ liệu đã có trong hệ thống (ô unique) → bỏ qua, ghi đè hay báo lỗi. ⚠ HỎI QA. Chưa chốt khóa trùng → chỉ ghi nhận, không chấm.
- Một số dòng lỗi, một số dòng đúng → nhập các dòng đúng hay hủy cả lô (all-or-nothing). ⚠ HỎI QA.
- Kết quả báo lỗi: nêu rõ dòng, cột, lý do; số dòng thành công + số dòng thất bại (+ bỏ qua) = tổng số dòng. Cách đánh số dòng (Excel vs STT) khi có dòng trống xen: ⚠ HỎI QA / `[CHỐT]`.
- Có bước **xem trước** trước khi lưu: sửa ô trên lưới rồi lưu; xóa dòng trên lưới; lưu hai lần; cột «Sẽ lưu» / chi tiết sẽ lưu — đọc chữ trang, không chỉ ảnh full-page (cột cuối hay bị cắt).
- Ngày: định dạng `YYYY-MM-DD` / Date thật / `DD/MM/YYYY`; ngày không tồn tại; quan hệ hai cột ngày; ngày tương lai; serial/múi giờ. Ambiguous `03/04/yyyy` → ghi nhận cách đọc. ⚠ HỎI QA.
- Tiếng Việt có dấu, emoji; CSV mã hóa UTF-8 có BOM, UTF-8 không BOM, ANSI → nhập đúng, không lỗi font.
- Ô chứa công thức, ô gộp, nhiều sheet, sheet ẩn, ô định dạng văn bản so với số (mất số `0` đầu) → xử lý theo doc. ⚠ HỎI QA.
- File đặt mật khẩu, file hỏng, file đang mở ở chương trình khác → báo lỗi thân thiện, không lỗi hệ thống.
- Nhập cùng một file hai lần; hai người nhập cùng lúc → không tạo dữ liệu sai lệch, đúng quy tắc trùng ở trên.
- Nhập dữ liệu lớn → có trạng thái tiến trình, không treo, không timeout. ⚠ HỎI QA: xử lý đồng bộ hay chạy nền (nhận thông báo khi xong).
- Lỗi giữa chừng (mất mạng, server lỗi) → không để lại dữ liệu nhập dở (rollback) hoặc báo rõ phần đã nhập. ⚠ HỎI QA.
- Nội dung ô là thẻ HTML / script / công thức (`=1+1`) → lưu an toàn, hiển thị không thực thi (mục 19). Lane `security` khi chạy injection.
- Quyền: người không có quyền không thấy nút nhập; gọi thẳng API vẫn bị chặn.
- Ghi log người nhập, thời điểm, số dòng. ⚠ HỎI QA.
- Sau khi nhập (case tạo bản ghi): đối chiếu mã bản ghi + trạng thái/bước/đơn vị đang giữ (theo bảng BA nếu có); dọn dữ liệu kiểm thử + verify remain=0 theo quy trình dọn của dự án.

---

## 14. POPUP / HỘP THOẠI XÁC NHẬN

- Mở popup khi click hành động (xóa, đổi trạng thái, gỡ, thu hồi…) → hiển thị đúng tiêu đề, nội dung, tên bản ghi (nếu có), nút Xác nhận / Hủy / [X].
- Nội dung câu hỏi đúng ngữ cảnh: nhắc đúng đối tượng đang thao tác, không dùng nhầm nội dung của chức năng khác (✅ ĐÃ CHỐT, mục 20 #11).
- Xác nhận → thực hiện hành động; popup đóng; hiện thông báo thành công; danh sách tải lại.
- Hủy → quay lại màn trước, dữ liệu không đổi.
- [X] / click ra ngoài popup / Esc → đóng popup như Hủy. ⚠ HỎI QA.
- Popup khi đang xử lý → khóa nút để tránh bấm nhiều lần.
- Popup trên màn nhỏ / phóng to → không vỡ.
- Focus mặc định vào nút an toàn (Hủy) hay Xác nhận. ⚠ HỎI QA.
- Bàn phím: Tab giữa các nút, Enter xác nhận, Esc đóng.
- Hai tab cùng thao tác trên một bản ghi → xử lý nhất quán (xem 18).
- Popup nhập liệu (modal có form): áp bộ case của từng control bên trong; Lưu thành công thì đóng popup và cập nhật danh sách; lỗi thì popup giữ nguyên dữ liệu; Esc / click ngoài khi đang nhập dở → hỏi hay mất dữ liệu. ⚠ HỎI QA.
- Popup chặn thao tác phía sau → không bấm / Tab được vào phần tử bên ngoài popup; cuộn nền bị khóa.

---

## 15. LƯỚI DỮ LIỆU

### 15.1 Phân trang

Với `[N]` là số bản ghi mỗi trang (nhiều cỡ trang nếu có chọn: `[N1]`, `[N2]`…). Mỗi cỡ trang kiểm:

- Đủ `[N]−1` bản ghi → tổng đúng; trang 1 có `[N]−1` bản ghi; không hiển thị phân trang (nếu doc quy định).
- Đủ `[N]` bản ghi → trang 1 có `[N]` bản ghi; không hiển thị phân trang.
- Đủ `[N]+1` bản ghi → trang 1 có `[N]`, trang 2 có 1 bản ghi; hiển thị nút [Trước] [Sau].
- Click [Sau] → sang trang 2; [Sau] disable ở trang cuối.
- Click [Trước] → về trang 1; [Trước] disable ở trang đầu.
- Chuyển trang bằng Next / Previous / số trang cụ thể / nhập số trang → đúng dữ liệu, **giữ nguyên bộ lọc và sắp xếp**.
- Nhập số trang không hợp lệ (0, âm, quá lớn, chữ) → không lỗi, không hiện trang trống; về trang hợp lệ gần nhất hoặc báo lỗi. ⚠ HỎI QA chọn một.
- **Query parameter robustness (với màn phân trang/lọc qua URL):** thử tham số bất hợp lệ trực tiếp trên URL (`page=-1`, `page=0`, `page=abc`, `page=max+1`, `page=99999999999999999999`, `%00`, `category[]=...`) → xử lý an toàn (400/404 hoặc fallback trang 1), **không 500**, không lộ stack trace.
- Số bản ghi mặc định mỗi trang đúng theo doc.
  - ⚠ HỎI QA: số bản ghi mặc định mỗi trang là bao nhiêu (⚠ THEO DỰ ÁN, mục 20 #12). Đối chiếu số đếm thực tế trên UI với doc; số liệu trong kết quả mong đợi (tổng bản ghi, số trang) phải tính lại từ dữ liệu thật, không chép từ case cũ.
- Chuyển trang rồi quay lại → trạng thái checkbox theo doc (mục 6.3).
- Xóa bản ghi cuối của trang cuối → tự lùi về trang trước, không hiện trang rỗng.
- Tổng số bản ghi hiển thị đúng (nếu có).

### 15.2 Hiển thị cột

- Lưới chung: text căn trái · số căn phải · ngày căn giữa · tiêu đề cột căn trái, in đậm · hover dòng đổi màu nền · rê chuột vào icon / link hiển thị tooltip, rời chuột thì ẩn.
- Đúng bộ cột, đúng thứ tự cột theo doc. ⚠ HỎI QA.
- STT → đánh số lần lượt từ 1 đến n; sang trang 2 STT tiếp tục hay bắt đầu lại. ⚠ HỎI QA.
- Cột văn bản dài → cắt `...` kèm tooltip / hover hiện đủ; đúng giới hạn hiển thị. ⚠ HỎI QA: giới hạn.
- Cột nhiều giá trị (danh mục…) → ngăn cách bằng dấu theo doc; dài thì `...`, hover.
- Cột trạng thái → hiển thị nhãn đúng; màu nhãn đúng theo doc (mỗi trạng thái một màu). ⚠ HỎI QA: bảng màu.
- Cột ngày → đúng định dạng.
- Cột ảnh → có ảnh thì hiển thị; không có thì ảnh mặc định; không tràn.
- Cột người tạo / người xử lý → đúng người; chưa gán hiển thị ký hiệu theo doc (ví dụ `-`).
- Cột thao tác → đúng bộ nút theo quyền và trạng thái.
- Dòng có dữ liệu cực dài hoặc ký tự đặc biệt → không vỡ lưới.
- 100 mục con trong một ô → không vỡ giao diện.
- Dữ liệu thời gian hiển thị theo giờ server hay giờ máy client. ⚠ HỎI QA.
- Trạng thái mặc định của bản ghi vừa tạo → đúng theo doc.

### 15.3 Sắp xếp

- Mặc định sắp xếp theo doc (ví dụ mới nhất trước). ⚠ HỎI QA.
- Chọn sắp xếp (Mới nhất / Cũ nhất / theo cột tăng giảm) → thứ tự đúng.
- Sắp xếp rồi chuyển trang → thứ tự giữ nguyên xuyên trang.
- Sắp xếp theo cột có giá trị rỗng / trùng nhau → thứ tự ổn định, không nhảy bản ghi giữa các trang.
- Sắp xếp theo chữ có dấu tiếng Việt → đúng bảng chữ cái tiếng Việt. ⚠ HỎI QA.
- Sắp xếp kết hợp bộ lọc → đúng.

### 15.4 Trạng thái rỗng / lỗi

- Tìm không có kết quả (từ khóa `xyz123abc`) → danh sách trống kèm thông báo rõ.
- Không có dữ liệu → thông báo «Trống» theo doc, không lỗi, bộ lọc vẫn hoạt động.
- Mất kết nối / server lỗi khi tải → thông báo lỗi kết nối, **giữ nguyên từ khóa đã nhập**.
- Đang tải → có chỉ báo loading; không nhấn trùng thao tác.
- Chức năng danh sách thành công:
  - Tải danh sách (có phân trang, đối chiếu SQL / API) → đúng số liệu.
  - Nút làm mới, thêm mới, xem chi tiết, chỉnh sửa, xóa → mở đúng màn đích.

---

## 16. WORKFLOW TRẠNG THÁI

Chỉ áp dụng khi chức năng có luồng trạng thái (ví dụ tạo → lưu nháp → biên tập → duyệt → xuất bản → gỡ → hết hạn). Mẫu bảng cần kiểm, lấy từ doc của dự án.

**Dữ liệu (R-38):** mỗi case trong mục này tạo bản ghi mới ngay trong các bước, tiền tố `QA-AUTOTEST`. Không lấy hồ sơ hoặc bản ghi đang có trên môi trường. Dữ liệu có sẵn có thể là rác từ logic cũ hoặc do tester khác đang kiểm.

- Với **mỗi trạng thái hiện tại** × **mỗi vai trò**:
  - Nút nào hiển thị (mỗi nút một case dương).
  - Nút nào **không** hiển thị (case âm) — kiểm đủ các vai trò không có quyền.
  - Bấm nút → chuyển sang trạng thái nào; thông báo; bản ghi hiển thị đúng ở trạng thái mới (nhãn, màu, danh sách lọc theo trạng thái).
- Nhóm hành động cần có case:
  - Lưu nháp / Lưu.
  - Gửi tiếp (gửi biên tập, gửi duyệt, gửi xuất bản).
  - Trả lại (nhập lý do nếu có).
  - Thu hồi (về trạng thái nào theo vai trò của người thu hồi).
  - Xuất bản / Gỡ xuống / Xuất bản lại.
  - Hết hạn: chuyển tự động theo thời gian, không cần click; quá mốc hết hạn thì tự đổi trạng thái (kiểm bằng cách đổi dữ liệu thời gian hoặc chờ job).
  - Trạng thái cuối (ví dụ hết hạn, đã xóa): không có nút chuyển trạng thái nào, kể cả quản trị. ⚠ HỎI QA.
- Gỡ bài rồi gửi xuất bản lại → về trạng thái chờ hay xuất bản ngay. ⚠ HỎI QA.
- Hai người cùng đổi trạng thái một bản ghi → người sau nhận thông báo bản ghi đã đổi. ⚠ HỎI QA: cách xử lý xung đột.
- Lịch sử trạng thái / log người thao tác, thời điểm. ⚠ HỎI QA.
- Danh sách nút ở màn Sửa đủ và đúng nhãn (kiểm chính tả nhãn nút).
- Chức năng không có workflow → bỏ mục này.

---

## 17. MÀN XEM CHI TIẾT

- Mỗi trường: «Kiểm tra hiển thị» → hiển thị đúng giá trị so với DB / màn Sửa.
- Trường dài → cắt `...` / hover, hoặc xuống dòng không vỡ giao diện.
- Trường ngày không có giá trị → ký hiệu theo doc (ví dụ `--`); có giá trị → đúng định dạng.
- Trường hai giá trị (công khai / nội bộ; có / không) → hiển thị đúng nhãn.
- Trường rich text → hiển thị đúng định dạng, hình ảnh, link.
- Trường tệp đính kèm → hiển thị tên, tải về được.
- Nút Quay lại, nút Sửa → enable; click đúng đích.
- Mở màn Xem thành công; F5 khi đang ở màn → vẫn hiển thị đúng.
- Mở màn Xem của bản ghi không tồn tại / đã xóa / không có quyền → thông báo phù hợp, không lộ dữ liệu.
- Mở bằng URL trực tiếp (không đi qua danh sách) → đúng.

---

## 18. CHỨC NĂNG CRUD (thành công / không thành công)

- Thêm mới thành công: nhập đủ trường bắt buộc → Lưu → thông báo thành công, chuyển về danh sách; đối chiếu DB (bản ghi mới nhất khớp dữ liệu nhập).
- Thêm mới không thành công:
  - Không nhập trường bắt buộc / nhập không hợp lệ → thông báo dữ liệu không hợp lệ, focus vào trường lỗi, **giữ nguyên form**, không ghi DB.
  - Ngắt mạng / lỗi server → không tạo dữ liệu, báo lỗi.
  - Nhập hợp lệ rồi nhấn Enter đồng thời F5 → reload, xóa form, không tạo dữ liệu (hoặc tạo 1 bản duy nhất). ⚠ HỎI QA.
  - Nhấn Lưu 2 lần → chỉ 1 bản ghi.
  - Gọi thẳng API với dữ liệu sai (bỏ qua kiểm tra giao diện) → server vẫn từ chối, không ghi DB.
  - Lỗi giữa chừng khi lưu dữ liệu nhiều bảng → không để lại dữ liệu dở (rollback). ⚠ HỎI QA.
- Sửa thành công: cập nhật dữ liệu hợp lệ → thông báo thành công; đối chiếu DB; các trường không sửa giữ nguyên; thời gian cập nhật đổi.
- Sửa không thành công: tương tự Thêm mới; thêm case hai người cùng sửa một bản ghi (ghi đè hay báo xung đột). ⚠ HỎI QA.
- Thêm bước hành động trên bản ghi (trả lời, duyệt, gán…): thành công và không thành công theo cùng bộ trên.
- [Hủy] hoặc [X] ở form → hủy thao tác, không lưu.
- Xóa:
  - Click icon / nút Xóa → popup xác nhận (mục 14).
  - Hủy → bản ghi không bị xóa.
  - Xác nhận → thông báo thành công, danh sách tải lại, số lượng giảm 1, bản ghi biến mất khỏi danh sách.
  - Xóa thật hay chuyển trạng thái xóa / không công khai.
    - ⚠ HỎI QA: xóa thật (bản ghi mất khỏi DB) hay xóa mềm (chuyển trạng thái, còn trong DB), rồi viết kỳ vọng và cách đối chiếu DB theo đáp án (⚠ THEO DỰ ÁN, mục 20 #13).
  - Xóa ở trang cuối sau khi tìm kiếm → vẫn đứng đúng trang cuối với điều kiện tìm.
  - Hai client (hai tab) cùng xóa một bản ghi → client 1 thành công và lưu lịch sử người xóa; client 2 nhận thông báo bản ghi không còn tồn tại (không lỗi hệ thống / 500); tải lại không còn bản ghi.
  - Xóa bản ghi đang được dùng ở nơi khác (khóa ngoại) → chặn hoặc báo rõ. ⚠ HỎI QA.
  - Xóa không thành công (lỗi server / mất mạng) → bản ghi còn nguyên, báo lỗi.
- Phân quyền: người không có quyền thấy / không thấy nút Thêm, Sửa, Xóa theo doc; gọi trực tiếp URL / API vẫn bị chặn.
- Log thao tác (người, thời điểm, hành động). ⚠ HỎI QA.

---

## 19. AN TOÀN THÔNG TIN

Kiểm tra ở mọi ô nhập, tham số URL, ô tìm kiếm, bộ lọc.

XSS:

- Nhập `<script> alert(1) </script>` vào ô nhập → lưu được; khi hiển thị lại hiện dạng text (đã mã hóa) và **không thực thi script**.
- Thay tham số URL bằng đoạn script trên → không thực thi; nếu giá trị được phản chiếu lên trang thì hiện dạng text (đã mã hóa). Báo lỗi hay không theo doc. ⚠ HỎI QA.
- Script mã hóa percent-encoding (`%3C%73%63%72…`) và mã hóa hai lần (`%253C…`) vào ô nhập → lưu được, hiển thị dạng text, không thực thi.
- Script mã hóa percent-encoding vào tham số URL → không thực thi, không phản chiếu nguyên văn lên trang.
- Nhiều thẻ `<script>` lồng nhau hoặc `<!--script>…<!--/script>` vào ô nhập → không thực thi.
- `<script>` lồng nhau vào tham số URL → không thực thi.
- Thuộc tính sự kiện (`<img src=x onerror=alert(1)>`), `javascript:` trong link, `<iframe>` → không thực thi, không tải tài nguyên ngoài. ⚠ HỎI QA: trường thường thì hiện dạng text; trường rich text thì bị loại bỏ hay mã hóa.
- Dữ liệu đã lưu hiển thị lại ở màn Xem, danh sách, file xuất → vẫn không thực thi (stored XSS).
- Thoát khỏi thuộc tính HTML (`" onmouseover="alert(1)`, `' autofocus onfocus='…`) ở nơi giá trị được in vào thuộc tính (ô nhập quay lại form, tooltip, `title`) → không tạo thêm thuộc tính.
- XSS qua tên file upload, tên hiển thị người dùng, tiêu đề, thông báo lỗi có phản chiếu dữ liệu, tham số URL dùng cho breadcrumb / tiêu đề trang → không thực thi. Gồm cả DOM-based XSS (dữ liệu từ URL / `#fragment` được script phía client chèn vào trang).
- Bằng chứng: dùng payload có dấu vết quan sát được (ví dụ ghi `document.title` hoặc log console) thay vì chỉ dựa vào hộp thoại `alert()`, vì chính sách bảo mật nội dung (CSP) hoặc trình duyệt có thể chặn `alert()` và làm kết quả «không thực thi» bị báo sai.
- Kỳ vọng chung cho các case XSS ở ô nhập: lưu được, hiển thị lại dạng text (đã mã hóa), không thực thi (✅ ĐÃ CHỐT, mục 20 #3).

SQL Injection:

- Trang xem chi tiết: thêm ` or 1=1` sau đuôi tham số URL (`…ID=0`) → trang không tìm thấy / báo không hợp lệ.
- URL hành động xóa / sửa (`deleteAction?id=10`) thêm ` or 1=1` → thông báo không hợp lệ, không xóa nhiều bản ghi.
- Ô tìm kiếm: `' OR '1'='1` → không lỗi SQL, không hiện tất cả bản ghi.
- Ô tìm kiếm: `' union select * from <tên bảng> ;` → báo không tìm thấy dữ liệu, không lộ dữ liệu bảng khác.
- Ô tìm kiếm: chuỗi chứa lệnh nguy hiểm (ví dụ `' ; drop table <tên bảng>;`, `' show tables`) → báo không tìm thấy dữ liệu, bảng còn nguyên. Chỉ chạy trên môi trường kiểm thử riêng, có bản sao lưu, ưu tiên payload không phá hủy; cú pháp tùy DBMS.
- Insert: nhập `' + (SELECT TOP 1 <cột> FROM <bảng>) + '` vào một trường ở màn thêm mới → không cho insert, hoặc insert đúng chuỗi đã nhập, không chạy truy vấn. Cú pháp tùy DBMS (`TOP 1` của SQL Server, `LIMIT 1` của MySQL / PostgreSQL).
- Kiểm tra mù (blind): cặp `' AND 1=1--` và `' AND 1=2--` ở cùng một ô → hai kết quả giống nhau (không khác biệt do câu lệnh được thực thi).
- Kiểm tra theo thời gian (time-based): chuỗi gây trễ có giới hạn (ví dụ `'; WAITFOR DELAY '0:0:5'--` với SQL Server, `' OR SLEEP(5)--` với MySQL) → thời gian phản hồi không tăng tương ứng.
- Tham số kiểu số (`id=1 OR 1=1`, `id=1;--`) và tham số trong thân JSON của API (không chỉ ô nhập và URL) → không bị chèn.
- Thông báo lỗi khi nhập riêng dấu `'` hoặc `"` → không lộ lỗi SQL, tên bảng, phiên bản DB.
- Case SQL Injection kiểu Select: chỉ thiết kế và chạy trên những màn đã có đủ bước thực hiện và kết quả mong đợi (✅ ĐÃ CHỐT, mục 20 #14). Màn nào bước thực hiện trống hoặc kết quả không rõ thì không đưa vào, không tự bù bước hay kết quả; ghi `⚠ HỎI QA`.

Khác:

- CSV / công thức injection trong file xuất và file nhập: ô bắt đầu bằng `=`, `+`, `-`, `@`, tab hoặc xuống dòng (`=cmd|…`, `=1+1`, `@SUM(1+1)`) → được vô hiệu (ví dụ thêm dấu `'` phía trước). ⚠ HỎI QA.
- Phân quyền theo URL: người không có quyền gõ URL của màn khác → bị chặn.
- Truy cập trực tiếp bằng ID của bản ghi thuộc đơn vị khác (IDOR) → bị chặn.
- Phiên đăng nhập hết hạn / đăng xuất ở tab khác rồi thao tác → chuyển về đăng nhập, không lộ dữ liệu, không hiện thông báo kỹ thuật của server. ⚠ HỎI QA.
- Thông báo lỗi không lộ đường dẫn, tên bảng, stack trace.
- CSRF: gửi yêu cầu thay đổi dữ liệu từ trang khác (không có token hợp lệ hoặc sai `Origin`) → bị từ chối. ⚠ HỎI QA.
- Sửa tham số phía client (trường ẩn, `id`, `status`, `role`, giá) bằng DevTools / công cụ proxy rồi gửi → server kiểm lại, không tin dữ liệu từ client (mass assignment).
- Đổi phương thức HTTP (GET thay POST, PUT / DELETE không được phép) → bị từ chối.
- Phiên và cookie: cờ `HttpOnly`, `Secure`, `SameSite`; token phiên mới sau khi đăng nhập; sau khi đăng xuất, nút Back không xem lại được trang có dữ liệu; token không nằm trên URL.
- Đăng nhập sai nhiều lần → bị khóa hoặc làm chậm; thông báo sai không cho biết tên đăng nhập có tồn tại hay không. ⚠ HỎI QA.
- Tham số chuyển hướng (`returnUrl`, `redirect`) trỏ ra miền ngoài → bị chặn (open redirect).
- Chống nhúng trang vào khung của site khác (clickjacking: `X-Frame-Options` / CSP `frame-ancestors`) và đầy đủ security headers (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS `max-age >= 31536000; includeSubDomains`). ⚠ HỎI QA.
- **HTTP → HTTPS & TLS/Cert:** truy cập `http://` cổng 80 phải redirect `301/308` sang `https://` (không 502); chỉ hỗ trợ TLS 1.2/1.3 (từ chối TLS 1.0/1.1); chứng chỉ SSL còn hạn an toàn (cảnh báo nếu `< 30–45 ngày`).
- **CORS, Mixed content & OIDC:** không trả `Access-Control-Allow-Origin` cho Origin lạ; không có tài nguyên `http://` trên trang `https://`; OIDC discovery (nếu có) không bật PKCE `plain` khi không cần thiết.
- **Anti-spam cho form/API công khai ghi dữ liệu:** có captcha (không gửi `captchaToken` rỗng) và/hoặc rate-limit theo IP; bắt buộc validate lại phía server.
- Không liệt kê thư mục; không lộ phiên bản máy chủ / framework trong header (`Server`, `X-Powered-By` trên cả HTTP và HTTPS); không lộ source map (`.map`) hay secret/API key trong JS bundle; tệp cấu hình hoặc sao lưu (`.bak`, `.git`, `.env`, `appsettings*.json`, `web.config`) không truy cập được.
- Chỉ thực hiện các case bảo mật trên môi trường kiểm thử được phép, theo quy trình chạy test của đơn vị; không thử payload phá hủy trên môi trường thật.

---

## 20. KẾT LUẬN ĐÃ XÁC NHẬN VỚI QA

Các điểm từng gây tranh luận khi tổng hợp bộ case này, kèm kết luận đã xác nhận với QA. `✅ ĐÃ CHỐT` là đã có đáp án chung; `⚠ THEO DỰ ÁN` là không chốt chung được, phải hỏi QA / check doc ở từng dự án:

1. ✅ **ĐÃ CHỐT — Ký tự đặc biệt ở ô văn bản thường** (2.1): không xung đột với chống XSS. Người dùng có quyền nhập ký tự đặc biệt vào ô văn bản thường; phải nhập thử chính các ký tự đó thì mới biết hệ thống có chống được XSS hay không. Kỳ vọng: nhập và lưu thành công, hiển thị lại không bị thực thi.
2. ✅ **ĐÃ CHỐT — Số điện thoại, ký tự đặc biệt** (2.4): không được nhập ký tự đặc biệt, trừ dấu `+` ở đầu. Kỳ vọng: báo lỗi với mọi ký tự đặc biệt khác và với `+` không đứng đầu.
3. ✅ **ĐÃ CHỐT — Ô tìm kiếm nhập thẻ HTML** (2.6) **và XSS «lưu như đã nhập»** (19): áp cùng hướng với #1 cho cả hai. Nhập và lưu được, hiển thị lại dạng text đã mã hóa, không thực thi.
4. ⚠ **THEO DỰ ÁN — Droplist mặc định** (3): mặc định có thể là `Tất cả` hoặc để trống, tùy bối cảnh dự án. Đánh dấu ⚠ HỎI QA cho từng droplist.
5. ⚠ **THEO DỰ ÁN — Combobox nhập mới, một hay nhiều giá trị** (4.3): tùy bối cảnh dự án. ⚠ HỎI QA.
6. ✅ **ĐÃ CHỐT — Date picker nhập sai** (5): phải hiển thị thông báo lỗi, không tự xóa im lặng.
7. ⚠ **THEO DỰ ÁN — Ô số nhập 0** (9.1): cho phép 0 không, xử lý thế nào là nghiệp vụ. ⚠ HỎI QA.
8. ⚠ **THEO DỰ ÁN — Upload: danh sách định dạng** (10.1): tùy nghiệp vụ từng dự án. ⚠ HỎI QA.
9. ⚠ **THEO DỰ ÁN — Upload: không chọn file rồi lưu** (10.1): tùy upload có bắt buộc hay không. ⚠ HỎI QA.
10. ✅ **ĐÃ CHỐT — Làm mới** (13.3): giữ nguyên bộ lọc. Đang check dòng rồi Làm mới thì giữ hay bỏ check: ⚠ HỎI QA theo từng dự án.
11. ✅ **ĐÃ CHỐT — Nội dung popup xóa** (14): giữ case chung «nội dung popup phải đúng đối tượng đang xử lý».
12. ⚠ **THEO DỰ ÁN — Phân trang: số bản ghi mặc định mỗi trang** (15.1): ⚠ HỎI QA.
13. ⚠ **THEO DỰ ÁN — Xóa thật hay xóa mềm** (18): ⚠ HỎI QA.
14. ✅ **ĐÃ CHỐT — Case SQL Injection kiểu Select** (19): giữ, nhưng chỉ áp dụng cho những màn đã có đủ bước thực hiện và kết quả mong đợi. Màn có bước thực hiện trống hoặc kết quả không rõ thì không đưa vào.
15. ⚠ **THEO DỰ ÁN — Kết quả mong đợi kiểu «A hoặc B»** (làm tròn hay thập phân, báo lỗi hay tự sửa, cắt hay báo lỗi): hỏi lại QA về nghiệp vụ xử lý. Chưa có đáp án thì không viết thành case chạy được, ghi BLOCKED.
16. ✅ **ĐÃ CHỐT — Rời màn danh sách rồi quay lại** (13.2): lọc / search ở A, sang màn khác B, rồi về A → bộ lọc và ô tìm của A về mặc định ban đầu. Phân trang, Làm mới, và Back / Forward sau khi vào chi tiết vẫn theo các dòng giữ lọc ở 13.2 / 13.3.

---

## 21. ĐĂNG NHẬP / ĐĂNG XUẤT (AUTH)

Áp dụng bắt buộc cho mọi hệ thống có màn Đăng nhập (không chỉ viết 1 case smoke login).

- Nhãn trường bắt buộc (Tên đăng nhập / Mật khẩu): có dấu `*` thống nhất.
- Nhất quán thuật ngữ giữa Label và Placeholder (vd không để Label «Tên người dùng» nhưng Placeholder «Tên đăng nhập»).
- Bỏ trống / nhập sai định dạng → thông báo lỗi đúng ngôn ngữ UI (không lẫn tiếng Anh trên UI tiếng Việt).
- Nhập đúng username có khoảng trắng đầu/cuối + mật khẩu đúng → trim khoảng trắng rồi xác thực thành công (hoặc báo rõ theo spec).
- Nhập sai username hoặc mật khẩu → thông báo lỗi hiển thị đầy đủ (không bị che khuất), nội dung đúng ngữ cảnh tiếng Việt tự nhiên.
- Giao diện mobile (viewport ~375–430px): tiêu đề trang đăng nhập, form, nút Đăng nhập và thông báo lỗi không bị header/banner che khuất. Gộp vào nhóm responsive của màn đăng nhập (`responsive-testing.md`).
- Đăng xuất: bấm Đăng xuất → thoát phiên thành công, chuyển về trang đăng nhập/trang chủ; bấm Back hoặc gọi lại URL quản trị không còn truy cập được.

---

## 22. GIAO DIỆN, DARK MODE, RESPONSIVE & TRÀN KHUNG IN

- Không che khuất / overlap: kiểm tra tiêu đề, badge trạng thái (vd «Chờ thanh toán»), thanh lọc/tìm kiếm, thông báo lỗi trên cả Desktop, Tablet và Mobile.
- **Responsive định lượng (Desktop / Tablet 800px / iPad / Mobile 360–390px):**
  - Không tràn ngang (`scrollWidth <= clientWidth`), không tràn ảnh/card.
  - Menu chính không bị rớt 2 dòng ở breakpoint lửng (vd 800–1024px) — phải gọn 1 dòng hoặc chuyển sang hamburger.
  - Vùng chạm (tap target) của link/nút trên mobile/tablet ≥ 24px (WCAG 2.2; khuyến nghị ≥ 44px).
  - Cỡ chữ nội dung trên mobile ≥ 12px (không để 10–11px gây khó đọc).

  > Hai mục responsive ở trên được thực hiện trong nhóm responsive theo `responsive-testing.md`; không sinh lặp.

- **Định dạng ngày/tháng/giờ trên widget & card:** kiểm giá trị thực tế hiển thị đúng tháng/ngày (tránh lỗi format `mm` phút thay vì `MM` tháng kiểu «THG 47»).
- Dark mode (nếu hệ thống có hỗ trợ): kiểm tra chữ nhập trong input/textarea, label, placeholder, nội dung bảng đọc được rõ ràng, đủ độ tương phản.
- Trường chỉ đọc / mã tự sinh (auto-generated code): click vào không hiện con trỏ nhập (caret), không cho sửa.
- In phiếu / xuất PDF / xem trước in: nhập dữ liệu dài sát ngưỡng tối đa vào các trường (Họ tên, Địa chỉ, Tên tổ chức, Lời nguyện...) → nội dung gọn trong khung in, không tràn viền, không lỗi khi tạo/in phiếu.
- Trường có giới hạn ký tự (như Nội dung/Lời nguyện): hiển thị rõ giới hạn và bộ đếm ký tự nếu spec yêu cầu; validate chặn hoặc cảnh báo khi vượt ngưỡng.

---

## 23. NGÔN NGỮ (I18N), COPY, ĐƠN VỊ & ĐỐI CHIẾU SPEC/PROTOTYPE

- Ngôn ngữ validation & thông báo hệ thống: 100% khớp ngôn ngữ giao diện đang chọn (không lọt thông báo mặc định tiếng Anh của framework/browser trên UI tiếng Việt).
- Đơn vị tiền tệ & định dạng số: thống nhất toàn hệ thống theo spec (vd `VNĐ` thay vì `đ`, dấu phân cách hàng nghìn).
- Đối chiếu nhãn, placeholder, thông báo (alert/helper text) và tên trạng thái với spec/prototype:
  - Không sai thuật ngữ (vd «Đơn vị quản lý» vs «Địa chỉ», «Đang mở» vs «Đang có người trực», «Đang dùng/Tạm ẩn» vs «Đang hoạt động/Ngừng hoạt động»).
  - Không thiếu alert/hướng dẫn bắt buộc khi đổi lựa chọn (vd chọn «Ẩn danh» phải hiện alert Bảng vàng).
  - Không thừa trường không có trong spec/nghiệp vụ trên popup/form.
- Ảnh nội dung: có nguồn ảnh / chú thích nếu spec yêu cầu.
- Bộ lọc thời gian & số liệu công khai: đúng loại bộ lọc yêu cầu (theo Tháng / theo Kỳ) và số liệu tổng hợp (vd Số tiền đã chi) khớp các bản ghi đã duyệt/đã chốt.

---

## 24. CỔNG THÔNG TIN / PUBLIC WEB — SEO, TECHNICAL & PRE-GO-LIVE HYGIENE

Áp dụng khi dự án là cổng thông tin / website công khai (bỏ qua với hệ thống nội bộ thuần admin):

### 24.1 SEO & Technical Web Hygiene
- Có `/robots.txt`, `/sitemap.xml`, `/favicon.ico` (không trả 404).
- Mỗi trang (kể cả trang chi tiết bài viết) có thẻ `<title>` riêng theo nội dung trang, không lặp chung 1 tiêu đề toàn site.
- Mỗi trang có đúng 1 thẻ `<h1>` mô tả tiêu đề chính của trang.
- Trang lỗi 404 (URL không tồn tại / ID bài viết không tồn tại): hiển thị trang 404 thân thiện theo theme, có `<meta viewport>` cho mobile và link điều hướng về trang chủ (không trả trang trắng 0 byte).
- Link liên hệ trên header/footer: dùng `tel:` / `mailto:` thật khi có SĐT/email, không chỉ trỏ vòng về `/lien-he` đang trống.

### 24.2 Pre-Go-Live Content Readiness (chạy ở đợt UAT cuối / trước go-live)
- Không còn nội dung mẫu / placeholder của sản phẩm (tiêu đề hero chung chung, ảnh slide là icon placeholder, chữ «Đang cập nhật» tràn lan).
- Các mục công khai trên menu (Danh bạ, Bản đồ, Công khai thu – chi…) có dữ liệu thật hoặc có trạng thái giải thích rõ / ẩn menu nếu chưa triển khai.
- Đã dọn dữ liệu seed / dữ liệu test trùng lặp khỏi các bảng công khai (vd Bảng vàng) trước khi go-live.


