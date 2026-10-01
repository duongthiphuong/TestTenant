# Checklist case cần kiểm tra theo component

> Rút ra **chỉ từ** file `viettel_testcases.xlsx`. Không dùng quy ước, ngưỡng hay kiến thức bên ngoài.
> - Chỗ file không ghi rõ thì ghi **«file không quy định»**, không tự điền.
> - **⚠ CHECK DOC / HỎI QA** = case phụ thuộc điều file test case không chốt được (bắt buộc hay không, giới hạn bao nhiêu, hai nơi kỳ vọng khác nhau, kết quả ghi kiểu «A hoặc B»). Phải đọc tài liệu đặc tả hoặc hỏi QA trước khi viết kết quả mong đợi.
> - Mã trong ngoặc, ví dụ `HĐ_xx`, `NS_xx`, `TT_xx`, `VBPQ_xx`, là mã case trong file gốc để tra ngược (4 module: Hỏi đáp, Nhân sự, Tin tức, Văn bản pháp quy).

---

## 0. Nguồn và lưu ý

- Hệ thống: Cổng thông tin điện tử Sở GD&ĐT Lạng Sơn, trang quản trị, phân hệ **Quản lý Bài viết**.
- Số case (sheet Tổng quan): Hỏi đáp 393 · Nhân sự 1226 · Tin tức 1049 · VBPQ 1077 · **tổng 3745**.
- Cùng sheet Tổng quan, cột đã thực hiện (đạt / không đạt / đang xem xét / chưa thực hiện) đều ghi **0**, dù sheet Hỏi đáp đã có kết quả P/F/PE và sheet `1.1 Fail` có 20 case (xem mục 19).
- Mỗi module có cấu trúc: 1 Danh sách → 2 Thêm → 3 Xem chi tiết → 4 Sửa → 5 Xóa → 7 ATTT (XSS + SQL Injection). **Hỏi đáp không có chức năng Thêm**, thay bằng Trả lời câu hỏi; Hỏi đáp **không có** workflow trạng thái.
- Sheet `TTC` và dòng 11 của từng sheet module có ghi địa chỉ truy cập kèm tài khoản/mật khẩu dạng chữ. **Không chép vào tài liệu này.** Nên che trước khi chia sẻ file gốc.

---

## DANH SÁCH COMPONENT ĐÃ CÓ CASE CẦN CHECK

| # | Component | Gồm những kiểu | Chi tiết ở |
|---|---|---|---|
| 1 | Giao diện chung | Bố cục, Tab / Shift+Tab / Enter, phóng to thu nhỏ, đủ control | mục 1 |
| 2 | **Textbox** | Bộ case chung (để trống, toàn khoảng trắng, khoảng trắng đầu/cuối, min/max length, ký tự đặc biệt…) · Textbox là mã / trường unique (khoảng trắng giữa, ký tự đặc biệt, kiểm tra tồn tại) · Email · Số điện thoại · Số định danh (CMND/Hộ chiếu) · Đường dẫn URL · Tìm kiếm · Số tiền · Chỉ đọc · Đường dẫn đẹp (slug) · Textarea | mục 2.1 – 2.11 |
| 3 | **Droplist / ComboBox** | Chọn 1 giá trị cố định · ComboBox có ô tìm kiếm · Chọn nhiều dạng thẻ · Tag nhập thêm giá trị mới · Multi-select tin bài/văn bản liên quan · Cộng tác viên / Vai trò | mục 3.1 – 3.6 |
| 4 | **Date picker** | Ô ngày `dd/mm/yyyy` và hiển thị ngày ở màn Xem | mục 4 |
| 5 | **Checkbox** | Checkbox đơn trên form · Checkbox trên lưới (có «Tất cả») | mục 5.1 – 5.2 |
| 6 | **Toggle / nút bật-tắt** | Công khai (chi tiết Hỏi đáp, lưới) · Nổi bật / Tiêu điểm trên lưới · Tự động tính nhuận bút | mục 6.1 – 6.4 |
| 7 | **Numeric up-down** | Thứ tự · % nhận · Thưởng riêng | mục 7.1 – 7.3 |
| 8 | **Upload** | File đính kèm 1 file · File đính kèm nhiều file · Ảnh đại diện | mục 8.1 – 8.3 |
| 9 | **CKEditor** (rich text) | Hiển thị, nhập liệu, định dạng, chèn link / ảnh / bảng, dữ liệu đặc biệt | mục 9 |
| 10 | **Link text** | Link trong CKEditor · link xem trước slug · icon menu · (phần file không có) | mục 10 |
| 11 | **Button** | Nút chung (Quay lại, Lưu, Hủy, Xóa…) · Tìm kiếm · Tải lại · Xóa hàng loạt · Xuất Excel · Thêm/Xóa người nhận nhuận bút | mục 11.1 – 11.6 |
| 12 | **Lưới dữ liệu** | Phân trang · Hiển thị cột · Chức năng màn danh sách | mục 12.1 – 12.3 |
| 13 | **Workflow trạng thái bài viết** | Ma trận trạng thái × vai trò × nút | mục 13 |
| 14 | **Khối nhuận bút** | Tổng nhuận bút · Tự động tính · CTV · Vai trò · % nhận · Thưởng · Tổng từ danh sách | mục 14 |
| 15 | **Màn Xem chi tiết** | Hiển thị từng trường, nút Quay lại / Sửa | mục 15 |
| 16 | **Chức năng CRUD** | Thêm / Sửa / Trả lời / Xóa, thành công và không thành công | mục 16 |
| 17 | **An toàn thông tin** | XSS · SQL Injection | mục 17 |
| 18 | **Case đã Fail** (sheet `1.1 Fail`) | 20 case Hỏi đáp chạy ra Fail | mục 18 |
| 19 | **Điểm cần hỏi QA** | Mâu thuẫn · thiếu quy định · chép nhầm trong file | mục 19 |

Số case và dải mã từng khối: xem **Phụ lục A** cuối tài liệu.

---

## 1. GIAO DIỆN CHUNG (mọi màn hình)

Mỗi màn hình có 5–9 case giống nhau (`HĐ_02–07`, `NS_01–06`, `TT_01–06`, `VBPQ_01–06`; tương tự ở màn Thêm / Xem / Sửa):

- Tổng thể giao diện:
  - Focus chuột vào trường đầu tiên và sửa được.
  - Label, textbox, combo cùng kích thước, không xô lệch.
  - Cùng font, cỡ chữ, căn lề theo prototype; đúng chính tả; màu chữ.
  - Trường bắt buộc có dấu `*`.
- Header và nút chức năng: mở màn danh sách → đúng tiêu đề (ví dụ Hỏi đáp `HĐ_07`: «Danh sách hỏi đáp») và nút chức năng (ví dụ «Xuất Excel»).
- Phím Tab: nhấn liên tục → con trỏ đi qua input, button, hyperlink theo thứ tự trái → phải, trên → dưới.
- Phím Shift+Tab: nhấn liên tục → con trỏ đi theo thứ tự ngược (dưới → trên, phải → trái).
- Phím Enter:
  - Chưa focus button nào → thực hiện chức năng của button chính.
  - Đang focus một button → thực hiện chức năng của button đó.
- Phóng to / thu nhỏ (Ctrl `-` rồi Ctrl `+`) → màn hình thay đổi tương ứng, không vỡ giao diện.
- Màn Thêm / Sửa / Xem có đủ control theo thiết kế.
  - Ví dụ màn Thêm tin tức (`TT_248`): Quay lại, Tiêu đề (*), Chuyên mục (*), Trạng thái hiển thị, CKEditor Tóm tắt, CKEditor Nội dung, Chọn ảnh, Upload File.
  - Màn Sửa văn bản (`VBPQ_772`): thêm các nút workflow.

---

## 2. TEXTBOX

> Cách đọc mục này:
> - **2.1** là bộ case chung áp cho mọi textbox. **2.2** thêm case cho textbox là mã / trường unique. **2.3 trở đi** là case riêng của từng kiểu textbox.
> - Dòng có dấu **(+)** = case thiết kế theo yêu cầu, **file xlsx không có case này**. Dòng không có dấu (+) là case file đã có; phần "file ghi" là kết quả mong đợi trong file.
> - **⚠ CHECK DOC / HỎI QA** = phụ thuộc điều chưa chốt (bắt buộc hay không, min/max bao nhiêu, ký tự nào được phép, ô nào unique). Không tự quyết con số.
> - **`[MIN]`, `[MAX]`** = độ dài tối thiểu / tối đa của **từng ô**, lấy từ doc của dự án đang test. Doc chưa ghi thì hỏi QA rồi mới thay số vào case. Cách này giúp bộ case dùng lại được cho dự án khác.

### 2.1 Bộ case chung cho mọi textbox

- Kiểm tra giá trị mặc định / trạng thái: màn Thêm trống và enable; màn Sửa hiển thị giá trị hiện có.
- Kiểm tra nhập hợp lệ → Lưu thành công.
- Kiểm tra để trống (check bắt buộc hay không bắt buộc).
  - ⚠ CHECK DOC / HỎI QA: ô này bắt buộc hay không.
  - Nếu bắt buộc, file ghi: thông báo dạng `Thông tin <tên trường> không được để trống`, highlight đỏ, focus vào ô.
  - Nếu không bắt buộc, file ghi: cho phép lưu.
  - Ô bắt buộc phải có dấu `*` ở label.
- Kiểm tra nhập toàn khoảng trắng.
  - Nếu bắt buộc, file ghi: giống case để trống.
  - Nếu không bắt buộc, file ghi: cắt khoảng trắng, cho phép để trống.
- Kiểm tra khoảng trắng đầu / cuối (ví dụ `"  abc  "`) → file ghi: tự cắt (trim) rồi lưu.
- Kiểm tra min length (`[MIN]` = độ dài tối thiểu của ô) (+).
  - ⚠ CHECK DOC / HỎI QA: doc có ghi `[MIN]` không. Chưa có → **hỏi QA, không tự đặt số**. Nếu doc ghi ô không có min → ghi rõ «không giới hạn min» và bỏ 3 case dưới.
  - Nhập `[MIN]−1` ký tự → báo lỗi, highlight đỏ, focus, thông báo nêu đúng min.
  - Nhập đúng `[MIN]` ký tự → thành công.
  - Nhập `[MIN]+1` ký tự → thành công.
  - Nhập 1 ký tự (khi `[MIN]` lớn hơn 1) → báo lỗi.
- Kiểm tra max length (`[MAX]` = độ dài tối đa của ô).
  - ⚠ CHECK DOC / HỎI QA: doc có ghi `[MAX]` không. Chưa có → **hỏi QA, không tự đặt số**. Nếu doc ghi ô không giới hạn → ghi rõ «không giới hạn max» và vẫn kiểm giới hạn của DB / API (hỏi QA).
  - Nhập `[MAX]+1` ký tự → highlight đỏ, focus, báo vượt độ dài (không cho lưu, hoặc tự cắt: ⚠ hỏi QA chọn một).
  - Nhập đúng `[MAX]` ký tự → thành công, lưu đủ `[MAX]` ký tự, mở lại không bị cắt.
  - Nhập `[MAX]−1` ký tự → thành công.
  - Ô có đếm ký tự / `maxlength` chặn gõ (+) → gõ quá `[MAX]` không nhận thêm ký tự.
  - Ví dụ file đã có (ô tiêu đề / họ tên, `[MAX]` = 200): 201 ký tự → highlight đỏ, focus, `Nhập quá 200 kí tự cho phép`; 200 ký tự → thành công; 199 ký tự → thành công.
  - Nhiều ô cùng kiểu trong file **không có** bộ case `[MAX]+1` / `[MAX]` / `[MAX]−1` (ví dụ ô số hiệu chỉ có 7 case) → cần bổ sung khi doc có giới hạn.
- Kiểm tra `[MIN]` = `[MAX]` (ô độ dài cố định, ví dụ mã) (+) → chỉ đúng độ dài đó mới thành công; ít hơn hoặc nhiều hơn 1 ký tự đều báo lỗi.
- Kiểm tra copy-paste chuỗi vượt `[MAX]` (file dùng 500 ký tự) → chỉ nhận trong giới hạn **hoặc** báo `Vượt quá độ dài cho phép` (file ghi cả hai khả năng; ⚠ CHECK DOC / HỎI QA chọn một).
- Kiểm tra độ dài tính theo ký tự hay theo byte (+) → chuỗi tiếng Việt có dấu / emoji đúng `[MAX]` ký tự vẫn được chấp nhận. ⚠ CHECK DOC / HỎI QA.
- Kiểm tra ký tự đặc biệt `@ # $ % ^ * ~ / \ , |` → file ghi: thành công (với textbox văn bản thường).
  - ⚠ CHECK DOC / HỎI QA: với ô cần định dạng riêng (email, SĐT, mã) file ghi báo lỗi; xem từng kiểu bên dưới.
- Kiểm tra tiếng Việt có dấu, chữ hoa / chữ thường, số, emoji, ký tự Unicode (+) → hiển thị và lưu đúng, không lỗi font / encoding.
- Kiểm tra ký tự xuống dòng, tab trong ô một dòng (+) → không làm hỏng dữ liệu.
- Kiểm tra dữ liệu đã tồn tại hay không (chỉ ô unique) (+) → xem 2.2.
- Kiểm tra thông báo lỗi: highlight đỏ, focus vào ô lỗi, thông báo **tiếng Việt**, đúng chính tả. Case Fail trong file: thông báo hiện tiếng Anh (`HĐ_425`, `HĐ_336–341`).
- Kiểm tra sau khi lưu: mở lại / F5 thấy đúng giá trị đã lưu (+).
- Kiểm tra XSS và SQL Injection trong ô → mục 17.

### 2.2 Textbox là mã / trường unique

Áp dụng toàn bộ 2.1 và thêm:

- Kiểm tra khoảng trắng ở giữa ký tự (ví dụ `AB 12`) → file ghi (ô số định danh): highlight đỏ, focus, báo lỗi định dạng.
- Kiểm tra ký tự đặc biệt → file ghi (ô số định danh): báo lỗi định dạng.
  - ⚠ CHECK DOC / HỎI QA: ký tự nào được phép (ví dụ `-`, `_`, `.`), ký tự nào bị cấm.
- Kiểm tra tiếng Việt có dấu → file ghi (ô số định danh): báo lỗi `Số hộ chiếu không đúng định dạng`.
- Kiểm tra chỉ chữ / chỉ số / chữ lẫn số (+) → theo quy tắc định dạng của mã.
  - ⚠ CHECK DOC / HỎI QA: quy tắc định dạng mã (file không có case giá trị hợp lệ cho ô số định danh).
- Kiểm tra chữ hoa / chữ thường (+) → mã có phân biệt hoa thường hay tự chuyển hoa / thường.
- Kiểm tra ký tự đầu / cuối là ký tự đặc biệt hoặc dấu gạch (+).
- Kiểm tra min / max length của mã → áp bộ `[MIN]` / `[MAX]` ở 2.1 (+); mã thường có độ dài cố định hoặc dải hẹp nên kiểm đủ `[MIN]−1`, `[MIN]`, `[MAX]`, `[MAX]+1`.
  - ⚠ CHECK DOC / HỎI QA: `[MIN]`, `[MAX]` của từng loại mã. File chỉ ghi giới hạn **20** của ô số định danh ở bước dán 500 ký tự, chưa xác nhận.
- Kiểm tra đã tồn tại hay không (unique):
  - Thêm mới mã đã tồn tại → báo trùng.
    - File ghi cho slug: lỗi `Đường dẫn đã tồn tại`; gợi ý `bai-viet-test-1` hoặc tự thêm số (⚠ CHECK DOC / HỎI QA: báo lỗi hay tự thêm số).
    - Ô số hiệu và số định danh: file **không có** case trùng (+).
  - Trùng mã khác hoa / thường (`ABC` so với `abc`) (+).
  - Trùng mã khi có khoảng trắng đầu / cuối (`" ABC "`) (+).
  - Màn Sửa: giữ nguyên mã của chính bản ghi → không báo trùng (+); sửa thành mã của bản ghi khác → báo trùng (+).
  - Bản ghi đã xóa / chuyển trạng thái xóa có tính là trùng không (+).
  - ⚠ CHECK DOC / HỎI QA: ô nào là unique, phạm vi unique (toàn hệ thống hay theo đơn vị / chuyên mục).
- Mã có được sửa sau khi tạo không (+) → ⚠ CHECK DOC / HỎI QA.
- Mã được sinh tự động hay nhập tay (+) → ⚠ CHECK DOC / HỎI QA.

### 2.3 Textbox Email

Áp dụng 2.1 và thêm:

- Email hợp lệ (ví dụ `Trang@gmail.com`) → thành công.
- Để trống / toàn khoảng trắng.
  - ⚠ CHECK DOC / HỎI QA: bắt buộc hay không. File ghi: cho phép để trống, cho phép lưu.
- Khoảng trắng ở giữa (`tr ang@gmail.com`) → highlight đỏ, focus, `Email không hợp lệ`.
- Khoảng trắng đầu / cuối → trim, thành công.
- Ký tự đặc biệt ở phần tên (`$trang@gmail.com`) → `Email không hợp lệ`.
- Thiếu `@` (`trang.gmail.com`) → `Email không hợp lệ`.
- Phần tên miền không có dấu `.` (`trang@gmail`) → `Email không hợp lệ`.
- Có dấu `.` nhưng thiếu đuôi (`trang@gmail.`) → `Email không hợp lệ`.
- Nhiều dấu `@` (`a@@b.com`), thiếu phần tên (`@gmail.com`), có dấu tiếng Việt trong email (+).
- Kiểm tra ngôn ngữ thông báo: các case báo lỗi email ở màn Sửa hỏi đáp ghi **Fail** vì thông báo tiếng Anh (mong muốn tiếng Việt); case không có `.` ở tên miền còn lưu thành công (`HĐ_338–341`).
- Min / max length của email → áp bộ `[MIN]` / `[MAX]` ở 2.1 (+). Kiểm thêm riêng: phần tên trước `@` quá dài, phần tên miền quá dài, tổng độ dài đúng `[MAX]`. ⚠ CHECK DOC / HỎI QA: `[MIN]`, `[MAX]` (file không ghi).
- Email trùng (+) → ⚠ CHECK DOC / HỎI QA: email có unique không.
- Hai case ở màn Thêm nhân sự bỏ trống kết quả mong đợi → hỏi QA kỳ vọng.

### 2.4 Textbox Số điện thoại

Áp dụng 2.1 và thêm:

- Hợp lệ (`0123456789`) → thành công.
- Để trống / toàn khoảng trắng.
  - ⚠ CHECK DOC / HỎI QA: bắt buộc hay không. File ghi: thành công / cho phép.
- Số âm (`-0123456789`) → `Số điện thoại không hợp lệ, phải chứa từ 10-15 ký tự số`.
- Ký tự chữ → highlight đỏ, focus, cùng thông báo như số âm.
- Số thập phân (`2,5`) → báo lỗi.
- Khoảng trắng ở giữa → báo lỗi.
- Khoảng trắng đầu / cuối → trim, thành công.
- Ký tự đặc biệt.
  - ⚠ CHECK DOC / HỎI QA: file **mâu thuẫn** — màn Sửa hỏi đáp ghi thành công, màn Nhân sự ghi báo lỗi.
- Min / max length → áp bộ `[MIN]` / `[MAX]` ở 2.1 (+).
  - Thông báo trong file ghi `10-15 ký tự số`, tức `[MIN]` = 10, `[MAX]` = 15 **theo thông báo**. Bộ case: 9 ký tự (lỗi), 10 (thành công), 11 (thành công), 14 (thành công), 15 (thành công), 16 (lỗi).
  - ⚠ CHECK DOC / HỎI QA: xác nhận 10–15 với doc / QA trước khi chốt; file không có case biên này.
  - Copy-paste 500 ký tự: file ghi «giới hạn 400», mâu thuẫn với `10-15` → ⚠ CHECK DOC / HỎI QA số ký tự tối đa.
- Đầu số, mã vùng `+84`, dấu `+` ở đầu (+) → ⚠ CHECK DOC / HỎI QA có cho phép không.
- SĐT trùng (+) → ⚠ CHECK DOC / HỎI QA.

### 2.5 Textbox số định danh (CMND / Hộ chiếu)

Textbox kiểu mã: áp dụng 2.1 và 2.2. Case file đã có (7 case):

- Để trống / toàn khoảng trắng.
  - ⚠ CHECK DOC / HỎI QA: bắt buộc hay không. File ghi: thành công.
- Tiếng Việt có dấu → highlight đỏ, focus, `Số hộ chiếu không đúng định dạng`.
- Ký tự đặc biệt → báo lỗi cùng thông báo.
- Khoảng trắng ở giữa → báo lỗi cùng thông báo.
- Khoảng trắng đầu / cuối → trim, thành công (kết quả mong đợi trong file bị chép nhầm câu khác).
- Copy-paste 500 ký tự vào ô giới hạn **20** (⚠ CHECK DOC / HỎI QA xác nhận giới hạn).
- File **không có**: giá trị hợp lệ, min / max length, trùng số.

### 2.6 Textbox đường dẫn mạng xã hội / website

Áp dụng 2.1 và thêm:

- Giá trị hợp lệ → thêm thành công.
- Để trống.
  - ⚠ CHECK DOC / HỎI QA: bắt buộc hay không. File ghi: cho phép.
- Toàn khoảng trắng → cắt khoảng trắng, cho phép để trống.
- Khoảng trắng đầu / cuối → trim, thành công.
- Ký tự đặc biệt → file ghi: **thành công**.
- Copy-paste 500 ký tự → cắt bớt hoặc báo `Vượt quá độ dài cho phép`.
- URL sai định dạng (thiếu `http`, thiếu tên miền, có khoảng trắng giữa) (+) → ⚠ CHECK DOC / HỎI QA: có kiểm định dạng URL không.
- Min / max length → áp bộ `[MIN]` / `[MAX]` ở 2.1 (+). Kiểm thêm URL đúng `[MAX]` ký tự vẫn mở được. ⚠ CHECK DOC / HỎI QA: `[MIN]`, `[MAX]` (file không ghi).

### 2.7 Textbox tìm kiếm (màn danh sách)

- Để trống → file ghi: không bắt buộc.
- Khoảng trắng đầu / cuối → thực hiện trim.
- Toàn khoảng trắng (+) → coi như không nhập.
- Nhập thẻ HTML / script (ví dụ `</table>`) → file ghi: thành công; ký tự đặc biệt / thẻ HTML **không bị mã hóa** khi hiển thị và khi lưu.
  - ⚠ CHECK DOC / HỎI QA: so với case XSS (mục 17) ghi «không thực thi», cần chốt hiển thị đúng là hiển thị như chữ hay mã hóa.
- Chữ + ký tự đặc biệt `"!#$^*[]\\'{}"?"` → thành công.
- Copy-paste nội dung hợp lệ → thành công.
- `a-z A-Z 0-9` + tiếng Việt có dấu → thành công.
- Min / max length của từ khóa → áp bộ `[MIN]` / `[MAX]` ở 2.1 (+): `[MAX]+1`, `[MAX]`, `[MAX]−1`; không nhập gì và nhập 1 ký tự. ⚠ CHECK DOC / HỎI QA: `[MIN]`, `[MAX]` (mục 11.2 có case từ khóa dài hơn 255 nhưng không ghi số cho ô này).
- Nhấn Enter trong ô có tìm kiếm không (+) → xem mục 1 (phím Enter).

### 2.8 Textbox số tiền

Điều kiện: công tắc «Tự động tính» đang OFF. Áp dụng 2.1 (trừ min/max chuỗi) và thêm:

- Số nguyên dương (`500000`) → hiển thị `500.000`, lưu đúng.
- Bằng 0 → chấp nhận.
- Số âm (`-100000`) → báo đỏ `Giá trị không được là số âm`; ô tự xóa hoặc về 0.
- Chữ (`abc`) → không nhận ký tự chữ.
- Ký tự đặc biệt (`@#$%`) → không nhận; `Vui lòng nhập số hợp lệ`.
- Số thập phân (`500000.50`) → ⚠ CHECK DOC / HỎI QA: file ghi hai khả năng — `500.000,5` hoặc làm tròn `500.001`.
- Khoảng trắng (3 dấu cách) → tự xóa; ô rỗng hoặc 0.
- Để trống → ⚠ CHECK DOC / HỎI QA: bắt buộc hay không; file ghi hai khả năng — mặc định `0` hoặc placeholder rỗng.
- Min / max giá trị (`[MIN_VALUE]`, `[MAX_VALUE]`) (+): `[MIN_VALUE]−1` → lỗi; `[MIN_VALUE]` → thành công; `[MAX_VALUE]` → thành công; `[MAX_VALUE]+1` → lỗi. ⚠ CHECK DOC / HỎI QA: giá trị min / max, doc chưa ghi thì hỏi QA.
  - Ví dụ file: giá trị rất lớn (`999999999999`) → `999.999.999.999` hoặc cảnh báo vượt giới hạn (file không quy định giới hạn).
- Số chữ số thập phân tối đa (+) → ⚠ CHECK DOC / HỎI QA.
- Max length của chuỗi số (số ký tự gõ vào) (+) → ⚠ CHECK DOC / HỎI QA.
- Công tắc đang ON → ô bị disable (xám), hiển thị giá trị tự tính.

### 2.9 Textbox chỉ đọc

- Hiển thị tối màu, đúng giá trị.
- Click / gõ phím để thêm, sửa, xóa → dữ liệu không đổi.
- Copy được giá trị (+) → ⚠ CHECK DOC / HỎI QA.

### 2.10 Textbox đường dẫn đẹp (slug)

Textbox kiểu mã / unique: áp dụng 2.1 và 2.2, case file đã có:

- Hiển thị mặc định: nhập tiêu đề `Tin tức sự kiện` → slug dạng `tin-tuc-su-kien/` + phần tự động.
- Tự sinh slug từ tiêu đề: `Chào Mừng Đến Với Website` → `chao-mung-den-voi-website`; `Sự Kiện NỔI BẬT 2024!!!` → `su-kien-noi-bat-2024`; `Hướng dẫn & mẹo vặt` → `huong-dan-meo-vat`.
- Tiếng Việt có dấu (`Hướng dẫn sử dụng phần mềm`) → `huong-dan-su-dung-phan-mem`.
- Sửa tay (xóa phần tự động, nhập `bai-viet-custom-123`, Lưu) → cho phép, không bị ghi đè tự động.
- Để trống (xóa hết, Lưu) → lỗi `Đường dẫn không được để trống`, không lưu, highlight đỏ (⚠ CHECK DOC / HỎI QA: xác nhận bắt buộc).
- Trùng slug (2 bài cùng `bai-viet-test`) → lỗi `Đường dẫn đã tồn tại`; gợi ý `bai-viet-test-1` hoặc tự thêm số (⚠ CHECK DOC / HỎI QA: báo lỗi hay tự thêm số).
- Độ dài (tiêu đề 200+, slug tay 300) → cắt hoặc cảnh báo (⚠ CHECK DOC / HỎI QA: file chỉ ghi khoảng **200–255**).
- Ký tự đặc biệt (`@#$%^&*()`, `<>/?\|`, dấu cách, tab) → tự loại / thay; chỉ cho `a-z`, `0-9`, `-`, `_`; không Unicode đặc biệt.
- Hoa / thường (`Bai-Viet-TEST-123`) → chuyển `bai-viet-test-123`; URL không phân biệt hoa thường; redirect về slug chuẩn.
- Copy / paste → hoạt động, không mất ký tự; tự làm sạch ký tự sai.
- Xem trước URL: click link → hiển thị `https://domain.com/…/slug`, link hoạt động.
- Nút Reset: sửa tay rồi Reset → về slug tự sinh, mất slug tay, có thể có xác nhận.
- File **không có**: slug có khoảng trắng ở giữa (đã được tự thay bằng `-` theo case ký tự đặc biệt), trùng khác hoa / thường, trùng khi sửa bản ghi.

### 2.11 Textarea (nhiều dòng)

Áp dụng 2.1 và thêm:

- Giá trị mặc định: màn Thêm / Trả lời để trống; màn Sửa hiển thị nội dung đang sửa.
- Nhập ký tự → thành công.
- Để trống.
  - ⚠ CHECK DOC / HỎI QA: bắt buộc hay không.
  - Ô câu trả lời / nội dung câu hỏi, file ghi: `Vui lòng nhập nội dung câu trả lời`.
  - Ô nơi nhận, file ghi: cho phép để trống.
  - Thông báo «câu trả lời» cũng xuất hiện ở ô nội dung **câu hỏi** → nghi chép nhầm, cần xác nhận.
- Toàn khoảng trắng → nếu bắt buộc: cùng thông báo như để trống.
- Ký tự đặc biệt `@ # $ % ^ * ~ / \ , |` → thành công.
- Khoảng trắng: ô nơi nhận có case riêng.
- Xuống dòng, nhiều dòng, dòng trống liên tiếp (+) → lưu và hiển thị đúng định dạng xuống dòng.
- Min / max length → áp bộ `[MIN]` / `[MAX]` ở 2.1 (+); file **không có** case. ⚠ CHECK DOC / HỎI QA: `[MIN]`, `[MAX]`. Kiểm thêm: `[MAX]` tính cả ký tự xuống dòng hay không (+).
- Ô nội dung ở màn Sửa hỏi đáp còn đi kèm nút Xóa câu hỏi (popup `Xóa câu trả lời này?`, OK / Hủy) → xem mục 16.

---

## 3. DROPLIST / COMBOBOX

### 3.1 Droplist chọn 1 giá trị cố định

Bộ case chuẩn:

- Giá trị mặc định → hiển thị đúng giá trị mặc định (xem danh sách giá trị bên dưới).
  - ⚠ CHECK DOC / HỎI QA: droplist Sắp xếp theo mặc định ghi `Tất cả`, nhưng danh sách chỉ có `Mới nhất`, `Cũ nhất`.
  - ⚠ CHECK DOC / HỎI QA: droplist Giới tính mặc định ghi `--`, nhưng danh sách bắt đầu bằng `Chọn`.
- Danh sách giá trị → đúng và đủ.
- Chọn 1 giá trị → đóng droplist, hiển thị giá trị vừa chọn.
- Chọn nhiều giá trị → **không cho** chọn nhiều.
- Căn lề → căn trái.
- Để trống / không chọn.
  - ⚠ CHECK DOC / HỎI QA: bắt buộc hay không. File chỉ ghi thông báo bắt buộc cho droplist Cộng tác viên / Vai trò (xem 3.6) và Chuyên mục (xem 3.3).

Giá trị cụ thể theo file (để đối chiếu case «đúng và đủ»):

- Trạng thái (lọc Hỏi đáp, `HĐ_53–57`): mặc định `Tất cả`; giá trị: Tất cả · Chờ xử lý · Duyệt · Đã xử lý · Không xử lý · Xóa.
- Người xử lý (lọc Hỏi đáp, `HĐ_59–63`): mặc định `Tất cả`; giá trị: Tất cả · Admin.
- Sắp xếp theo (cả 4 module; `HĐ_65–69`, `NS_70–74`, `TT_70–74`, `VBPQ_76–80`): giá trị Mới nhất · Cũ nhất.
- Trạng thái (chi tiết Hỏi đáp, `HĐ_197–202`): Chờ xử lý · Duyệt · Đã xử lý · Không xử lý. Case `HĐ_198` ghi **Fail**: hiển thị thừa «Xóa».
- Người tiếp nhận (`HĐ_217–220`): Chưa gán · Admin. Case `HĐ_219` ghi **Fail**: đổi từ Admin về Chưa gán không thành công.
- Trạng thái biên tập (lọc Nhân sự / Tin tức / VBPQ; `NS_52–56`, `TT_52–56`, `VBPQ_52–56`): Tất cả · Lưu nháp · Biên tập nội dung · Biên tập kỹ thuật · Chờ xuất bản · Bị trả lại · Xuất bản · Gỡ bài · Bị xóa · Hết hạn.
- Hiển thị (lọc): Hiển thị công khai · Hiển thị nội bộ (`TT_58–62`, `VBPQ_70–74`; Nhân sự có 5 dòng **không có mã**).
- Chuyên mục (lọc):
  - Nhân sự (`NS_58–62`): Tất cả · Nhân sự.
  - Tin tức (`TT_64–68`): Tất cả · Thông báo · Bài viết chuyên môn · Tin tức từ cơ sở · Tin hoạt động · Thi đua - Khen thưởng · Thi và Tuyển sinh · Chuyên đề GDĐT · Văn phòng · Thanh tra · Gương người tốt, việc tốt · Xây dựng trường học hạnh phúc · CHUYÊN ĐỀ TRƯỜNG HỌC HẠNH PHÚC · Chuyên mục Bình đẳng giới · Phòng Tổ chức Cán bộ · Phòng Kế hoạch Tài chính · Phòng Giáo dục Mầm non và Giáo dục Tiểu học · Phòng Giáo dục Trung học · Phòng Giáo dục Thường xuyên và Chuyên nghiệp · Phòng Quản lý Chất lượng · Công đoàn.
  - VBPQ (`VBPQ_58–62`): Tất cả · Văn bản · Thông báo, giới thiệu · Văn bản chỉ đạo, điều hành của Sở GDĐT · Văn bản mới · Văn bản của Sở GD&ĐT · Văn bản quy phạm pháp luật · Văn bản Quy phạm pháp luật (trùng chữ, khác hoa/thường) · VBQPL Bộ Giáo dục và Đào tạo · VBQPL Bộ Tài chính · VBQPL HĐN …
- Cơ quan ban hành (lọc VBPQ, `VBPQ_64–68`): Tất cả · Ban tuyên giáo tỉnh · Hội đồng nhân dân tỉnh · Phòng Giáo dục & Đào tạo Huyện Văn Lãng · Sở Giáo dục và Đào tạo · Trường · UBND tỉnh Lạng Sơn.
- Giới tính (form, `NS_320–324`): Chọn · Nam · Nữ · Khác.
- Trạng thái hiển thị (form Tin tức, `TT_482–486`): mặc định `Hiển thị`; giá trị Hiển thị · Ẩn.
- Trạng thái (form VBPQ, `VBPQ_525–533`, 9 case): Hiển thị nội bộ · Hiển thị công khai.
- Cộng tác viên, Vai trò (nhuận bút): để trống mặc định; danh sách giá trị file không liệt kê.

### 3.2 ComboBox có ô tìm kiếm (Đơn vị) — 11 case (`HĐ_34–44`, `NS_33–43`, `TT_33–43`, `VBPQ_33–43`)

- Giá trị mặc định → đơn vị hiện tại (file không ghi tên cụ thể).
- Danh sách → hiển thị toàn bộ đơn vị.
- Chọn đơn vị → Tìm kiếm → thành công theo đơn vị.
- Tìm đơn vị tồn tại → hiển thị đơn vị tìm thấy.
- Tìm đơn vị không tồn tại → `Đơn vị không tồn tại`.
- Gõ chữ thường → ra kết quả theo tiêu chí.
- Gõ chữ hoa → kết quả giống chữ thường.
- Khoảng trắng đầu/cuối → ra kết quả, cắt khoảng trắng.
- Chọn 1 giá trị → đóng droplist, hiển thị giá trị.
- Chọn nhiều giá trị → không cho chọn nhiều.
- Căn lề → căn trái.

### 3.3 Droplist chọn nhiều dạng thẻ (Chuyên mục, Danh mục, Lĩnh vực, Cơ quan ban hành, Loại văn bản)

13 case khi bắt buộc (`NS_272–284`, `TT_272–284`, `VBPQ_275–287`, `HĐ_376–388`), 12 case khi không bắt buộc (`VBPQ_334–345`, `355–366`, `368–379`):

- Giá trị mặc định → `---Chọn chuyên mục---` (màn Sửa: chuyên mục của bản ghi).
- Danh sách giá trị → hiển thị toàn bộ.
- Chọn 1 giá trị rồi Lưu → thành công.
- Để trống → Lưu.
  - ⚠ CHECK DOC / HỎI QA: ô này bắt buộc hay không.
  - Nếu bắt buộc, file ghi: `Chuyên mục là bắt buộc.`
  - Nếu không bắt buộc, file ghi: thêm thành công.
- Tìm giá trị tồn tại → hiển thị đúng.
- Tìm giá trị không tồn tại → `chuyên mục không tồn tại`.
- Gõ chữ thường / chữ hoa → kết quả giống nhau.
- Khoảng trắng đầu/cuối → cắt khoảng trắng.
- Chọn 1 giá trị → hiển thị thẻ `[X tên]`.
- Chọn nhiều giá trị → hiển thị nhiều thẻ.
- Bỏ chọn 1 / bỏ chọn nhiều → xóa thẻ tương ứng.

### 3.4 Droplist tag, nhập thêm giá trị mới (Từ khóa, Nguồn/Tác giả, Người ký)

Từ khóa 20 case (`NS_371–390`, `TT_408–427`, `VBPQ_467–486`); Nguồn/Tác giả 23 case (`TT_513–535`, Sửa `TT_1030–1052`):

- Trạng thái mặc định → placeholder `Chọn hoặc nhập từ khóa mới...` / `Chọn hoặc nhập tác giả/nguồn mới...`; chưa chọn gì; có icon menu (≡) bên phải.
- Click icon menu (≡) → chuyển sang trang cấu hình nguồn/tác giả (chỉ Nguồn/Tác giả).
- Click ô → có danh sách gợi ý mặc định, có thanh cuộn nếu dài.
- Gõ để lọc (ví dụ `Giáo`) → chỉ hiện mục chứa `Giáo`, lọc theo thời gian thực.
- Chọn 1 giá trị (gõ `Công` → chọn `Công nghệ thông tin`) → ô hiện giá trị, đóng dropdown.
- Gõ không có kết quả (`Nghiên cứu`, `XYZ`) → «Không tìm thấy kết quả» hoặc danh sách rỗng; Từ khóa có thêm lựa chọn tạo mới.
- Gõ hoa/thường khác nhau (`nghiên cứu`) → vẫn gợi ý đúng.
- Khoảng trắng đầu/cuối (`" Nghiên cứu "`) → tự trim.
- Nhập giá trị mới (`Tuyển sinh` + Enter hoặc click ra ngoài) → chấp nhận là giá trị mới, lưu DB khi lưu bài.
- Gõ trùng giá trị có sẵn (`Sở Giáo dục và Đào tạo` + Enter) → chọn mục có sẵn, **không tạo bản ghi trùng**.
- Vượt độ dài (chuỗi > 255 ký tự) → cắt bớt hoặc báo lỗi; không cho lưu giá trị quá dài.
  - ⚠ CHECK DOC / HỎI QA: cắt bớt hay báo lỗi.
- Ký tự đặc biệt (`Test @ # $%`) → file ghi «chấp nhận hoặc cảnh báo tùy quy định»; tự trim.
  - ⚠ CHECK DOC / HỎI QA: chấp nhận hay cảnh báo.
- Chuỗi rỗng / toàn khoảng trắng + Enter → không chấp nhận, ô về trống, không tạo giá trị rỗng.
- Chọn nhiều giá trị.
  - Từ khóa: chọn `Nghiên cứu` rồi `Kỳ thi` → ô hiển thị cả hai.
  - Nguồn/Tác giả: chỉ 1 giá trị, giá trị sau thay giá trị trước.
  - ⚠ CHECK DOC / HỎI QA: file Tin tức có case Từ khóa vừa ghi «chỉ 1 giá trị duy nhất» (`TT_411`) vừa ghi hiển thị cả hai (`TT_420`).
- Xóa giá trị đã chọn (nút X hoặc xóa chữ) → ô về trống.
- Đóng dropdown khi click ra ngoài → đóng, giá trị không đổi.
- Để trống rồi Lưu → lưu thành công, DB = NULL/rỗng.
  - ⚠ CHECK DOC / HỎI QA: xác nhận không bắt buộc (file ghi không bắt buộc).
- Lưu với giá trị có sẵn → thành công, đúng giá trị.
- Lưu với giá trị mới → thành công, tạo record mới (có thể).
- Hiển thị lại khi load trang (F5 / mở lại bài) → đúng giá trị đã lưu.
- Giá trị dài → căn trái, ellipsis `...`.

### 3.5 Multi-select (Tin bài liên quan / Văn bản liên quan) — 13 case (`TT_429–441`, `VBPQ_488–500`)

- Giá trị mặc định → `---Chọn tin bài---`.
- Danh sách → hiển thị toàn bộ.
- Chọn 1 tin → Lưu thành công.
- Để trống → vẫn thêm được.
  - ⚠ CHECK DOC / HỎI QA: xác nhận không bắt buộc.
- Tìm tồn tại → hiển thị đúng.
- Tìm không tồn tại → `tin bài không tồn tại`.
- Chữ thường / chữ hoa → kết quả giống nhau.
- Khoảng trắng đầu/cuối → cắt khoảng trắng.
- Chọn 1 → thẻ `[X Tiêu đề]`; chọn nhiều → nhiều thẻ.
- Bỏ chọn 1 / bỏ chọn nhiều → xóa thẻ tương ứng.

### 3.6 Droplist Cộng tác viên / Vai trò (nhuận bút) — 11 case mỗi loại

- Giá trị mặc định → để trống.
- Danh sách → hiển thị.
- Chọn 1 giá trị → hiển thị.
- Chọn nhiều → không cho.
- Căn lề → căn trái.
- Để trống → `cộng tác viên là bắt buộc.` / `Vai trò là bắt buộc.`
  - ⚠ CHECK DOC / HỎI QA: xác nhận hai trường bắt buộc (file ghi thông báo bắt buộc).
- Tìm tồn tại → đúng.
- Tìm không tồn tại → `cộng tác viên không tồn tại` / `Vai trò không tồn tại`.
- Chữ thường, chữ hoa → kết quả giống nhau.
- Khoảng trắng đầu/cuối → cắt khoảng trắng.

---

## 4. DATE PICKER

Mỗi ô ngày có **9 case** (ô ngày sinh `NS_310–318`; ngày ghim / xuất bản / hết hạn `TT_493–501`, `503–511`, `1020–1028`; ngày ghim / xuất bản / ban hành / hiệu lực `VBPQ_540–578`):

- Giá trị mặc định → rỗng (màn Sửa: giá trị bản ghi).
- Placeholder → `dd/mm/yyyy`.
- Để trống → Lưu.
  - ⚠ CHECK DOC / HỎI QA: bắt buộc hay không. File ghi: cho phép để trống.
- Mở Calendar khi ô trống (đổi ngày trên máy client rồi mở) → focus vào **ngày hiện tại của hệ thống trên DB**.
- Mở Calendar khi ô có giá trị (ví dụ `20/10/2023`) → focus đúng ngày `20/10/2023`.
- Chọn ngày trong Calendar → Calendar tự đóng; hiển thị `dd/mm/yyyy`.
- Nhập sai định dạng → tự đặt về rỗng. Dữ liệu mẫu trong file: `MM/DD/YYYY`, `YYYY/DD/MM`, `abcdefgh`, `DD`, `DD/MM`.
- Nhập đúng định dạng nhưng ngày không hợp lệ → tự đặt về rỗng. Dữ liệu mẫu trong file: `32/04/2009`, `12/14/2009`, `31/04/1983`, `31/06/1983`, `31/09/1983`, `31/11/1983`, `30/2/1983`, `29/2/1983`, `1/2/0999`, `1/2/99999`.
- Nhập ngày hợp lệ → hiển thị đúng ngày đã nhập. Dữ liệu mẫu: ngày 31 của các tháng 1, 3, 5, 7, 8, 10, 12 · `29/2/1980` · `28/2/1983` · ngày 30 của các tháng 4, 6, 9, 11 · `10/10/1983` · `1/2/1000` · `1/2/9999`.
- Quan hệ giữa các ngày (ngày hết hạn so với ngày xuất bản, ngày hiệu lực so với ngày ban hành) → file **không có case**.
  - ⚠ CHECK DOC / HỎI QA: có ràng buộc trước/sau hay không.
- Hiển thị ở màn Xem (`VBPQ_736–748`, `TT_691–698`): định dạng `DD/MM/YYYY HH:MM`; không có giá trị → `--`.
- Hiển thị ở màn danh sách (`VBPQ_222`): ngày ban hành định dạng `DD/MM/YYYY`.

---

## 5. CHECKBOX

### 5.1 Checkbox đơn trên form — 4 case mỗi ô

- Hiển thị mặc định ở màn Thêm → unchecked.
- Check → hiển thị checked.
- Uncheck → hiển thị unchecked.
- Reload trang (F5) sau khi check/uncheck → hiển thị **unchecked** (bước không có «Lưu», hiểu là chưa lưu; file không giải thích).
- Màn Sửa → mặc định theo trạng thái của bản ghi.
- Màn Xem → hiển thị 2 giá trị có và không (`TT_680`, `VBPQ_726`, `VBPQ_732`).

### 5.2 Checkbox trên lưới (cột chọn + «Tất cả») — 10 case (`HĐ_127–136`, `NS_159–168`, `TT_159–168`, `VBPQ_165–174`)

- Check «Tất cả» → mọi dòng checked; «Tất cả» và các dòng hiện `[v]`.
- Bỏ check «Tất cả» → bỏ check mọi dòng.
- Check 1 dòng → dòng checked; «Tất cả» hiện `[-]`.
- Từ trạng thái `[-]` bấm «Tất cả» → check hết, «Tất cả» `[v]`.
- Check nhiều dòng → «Tất cả» `[-]`.
- Check lần lượt đủ mọi dòng → «Tất cả» `[v]`.
- Bỏ check 1 dòng khi đang đủ → dòng unchecked; «Tất cả» `[-]`.
- Bỏ check hết từng dòng → «Tất cả» unchecked.
- Check → chuyển trang → quay lại → mọi dòng **unchecked**.
- Check dòng rồi bấm [Tải lại] / [Xóa hàng loạt] / [Xuất Excel] → xem mục 11.

---

## 6. TOGGLE / NÚT BẬT-TẮT

### 6.1 Toggle Công khai trên màn chi tiết Hỏi đáp — 12 case (`HĐ_204–215`)

- Trạng thái toggle theo trạng thái câu hỏi:
  - Chờ xử lý → không công khai (file ghi disable).
  - Duyệt, Đã xử lý → enable.
  - Không xử lý, Xóa → disable.
- Click khi OFF → ON, có hiệu ứng.
- Click khi ON → OFF.
- Click nhanh 2 lần.
- Bật + Lưu → Công khai; tắt + Lưu → Không công khai.
- Bật/tắt rồi F5 → đúng trạng thái đã lưu.
- Focus + phím Space → đổi trạng thái.

### 6.2 Toggle Công khai trên lưới — 8 case (`NS_173–180`, `TT_173–180`, `VBPQ_179–186`)

- Hiển thị đúng trạng thái.
- Click khi OFF → cảnh báo xác nhận; OK → chuyển Công khai; Hủy → không đổi.
- Click khi ON → cảnh báo xác nhận; OK → Không công khai; Hủy → không đổi.
- F5 → đúng trạng thái đã lưu.
- Focus + phím Space → hiện cảnh báo.

### 6.3 Nút Tin nổi bật / Tin tiêu điểm trên lưới — 7 case mỗi nút

- OFF → click → cảnh báo; OK (bật) / Hủy.
- ON → click → cảnh báo; OK (tắt) / Hủy.
- F5 → đúng trạng thái.

### 6.4 Toggle Tự động tính tổng nhuận bút bài — 6 case (`NS_662–667`, `TT_554–559`, `VBPQ_592–597`)

- Mặc định **ON** (xanh) và ô Tổng bị disable.
- ON → OFF: ô Tổng enable, nhập tay được.
- OFF → ON: ô Tổng disable, giá trị tự tính từ danh sách người nhận.
- ON + danh sách rỗng → `0 đ`.
- ON + 1 cộng tác viên (% nhận 60, thưởng 0) → `240.000 đ`.
  - ⚠ CHECK DOC / HỎI QA: ví dụ trong file dùng mức nhuận bút gốc `400.000 đ` (60% × 400.000) nhưng không ghi nguồn con số này.
- OFF giữ giá trị nhập tay khi bật/tắt lại (ví dụ `500.000`).

---

## 7. NUMERIC UP-DOWN

### 7.1 Thứ tự — 9 case (`NS_600–608`)

- Nhập số `n` → hiển thị đúng `n`.
- Click `[+]` → tăng 1 (ví dụ 10 → 11).
- Click `[-]` → giảm 1.
- Gõ `25` → hiển thị `25`, không lỗi font.
- Gõ chữ `abc` → không hiển thị hoặc báo lỗi không hợp lệ.
- Nhập số âm `-1` → chặn không cho nhập dấu `+` `-`.
- Nhập `0` → chặn, tự chuyển về `1`.
- Nhấn giữ ▲ hoặc ▼ → tăng/giảm liên tục, mượt, không lag.
- Focus rồi ấn ↑ / ↓ → giá trị tăng/giảm đúng.
- ⚠ CHECK DOC / HỎI QA: giá trị tối đa (file không ghi).

### 7.2 % nhận — 12 case (`NS_693–704`, `TT_585–596`, `VBPQ_623–634`)

- Mặc định khi tạo dòng mới → `0` hoặc để trống.
  - ⚠ CHECK DOC / HỎI QA: `0` hay để trống.
- Giá trị hợp lệ `60` → hiển thị `60`, lưu đúng.
- Biên 0% → chấp nhận; nhuận bút = Thưởng riêng.
- Biên 100% → chấp nhận; nhuận bút = 400.000 đ + Thưởng riêng.
- Vượt biên `101` → lỗi `% nhận không được vượt quá 100%` **hoặc** tự về 100.
  - ⚠ CHECK DOC / HỎI QA: báo lỗi hay tự sửa.
- Số âm `-10` → lỗi `% nhận không được là số âm` **hoặc** tự về 0.
  - ⚠ CHECK DOC / HỎI QA: báo lỗi hay tự sửa.
- Thập phân `33.5` → chấp nhận; nhuận bút `134.000 đ`.
- Chữ `abc` → không nhận chữ.
- Nút tăng (`0` → `1`) → tăng 1 (hoặc step quy định).
- Nút giảm (`10` → `9`) → giảm, không dưới 0.
- Để trống (xóa rồi Tab) → tự về 0 hoặc placeholder.
  - ⚠ CHECK DOC / HỎI QA: bắt buộc hay không, và hành vi nào.
- Tổng % nhiều dòng lớn hơn 100 (60 + 50) → cảnh báo `Tổng % nhận vượt quá 100%`, màu đỏ / icon cảnh báo.

### 7.3 Thưởng riêng — 10 case (`NS_706–715`, `TT_598–607`, `VBPQ_636–645`)

- Hợp lệ `50000` → hiển thị `50.000`.
- Bằng `0` → chấp nhận.
- Số âm → `Thưởng riêng không được là số âm` **hoặc** về 0.
  - ⚠ CHECK DOC / HỎI QA: báo lỗi hay tự sửa.
- Thập phân `50000.50` → `50.000,5` **hoặc** `50.001`.
  - ⚠ CHECK DOC / HỎI QA: hiển thị thập phân hay làm tròn.
- Chữ `abc` → không nhận, báo lỗi.
- Ký tự đặc biệt `@#$%` → không nhận, báo lỗi.
- Để trống → về 0.
- Giá trị rất lớn `999999999` → `999.999.999` **hoặc** cảnh báo.
  - ⚠ CHECK DOC / HỎI QA: giới hạn tối đa.
- Tính toán: 40% + thưởng 100.000 → `260.000 đ`.
- Tính toán: 0% + thưởng 100.000 → `100.000 đ`.

---

## 8. UPLOAD

### 8.1 File đính kèm — 1 file

Dùng ở Hỏi đáp (3 màn: Trả lời `HĐ_240–262`, Sửa câu trả lời `HĐ_276–303`, Trả lời màn 3 `HĐ_429–455`), Tin tức (`TT_364–406`, `TT_886–929`), VBPQ-Sửa (`VBPQ_968–1010`).

- Giao diện:
  - Label «File đính kèm», nút «Chọn tệp», text mặc định `Không có tệp nào được chọn`.
  - Ghi chú hỗ trợ file hiển thị đúng (Hỏi đáp / Tin tức ghi `PDF`).
  - Màn Sửa: mặc định hiển thị file đính kèm đang có.
- Chọn file:
  - Click «Chọn tệp» → mở cửa sổ chọn file.
  - Chọn 1 file PDF hợp lệ → hiển thị tên file.
  - Chọn lại file khác → tên file cập nhật.
  - Đóng cửa sổ, không chọn → không đổi dữ liệu.
  - Chọn file → chọn lại → Cancel → giữ nguyên file đã chọn (`HĐ_247` ghi **Fail**: hiện «chưa chọn file»).
- Định dạng file:
  - `.pdf`, `.PDF` → cho phép.
  - `.doc/.docx`, `.xls/.xlsx`, `.jpg/.png/.jpeg`, `.zip` → tùy màn (xem bảng đối chiếu bên dưới).
  - `.ppt/.pptx`, `.zip/.7z/.rar`, `.mp3/.mp4`, `.bmp` → Tin tức / VBPQ: cho phép.
  - `.exe .cmd .apk .js .html .sql .csv .txt .json .xml` → Tin tức / VBPQ: `Hệ thống báo lỗi không hỗ trợ`.
  - File không có đuôi → hiển thị thông báo lỗi.
  - ⚠ CHECK DOC / HỎI QA: danh sách định dạng được phép chính thức. Ba màn Hỏi đáp đang kỳ vọng khác nhau (bảng bên dưới).
- Tên file:
  - Tiếng Việt, có dấu cách → hiển thị bình thường.
  - Ký tự đặc biệt → xử lý đúng theo yêu cầu hệ thống.
  - Tên rất dài → không vỡ giao diện.
- Dung lượng:
  - File 0 KB → lỗi (nếu không cho phép).
  - Vượt tối đa → thông báo lỗi. Hỏi đáp: **50MB**; VBPQ: **20MB**; Tin tức: file **không ghi con số** (⚠ CHECK DOC / HỎI QA).
  - Cần kiểm cả đúng biên và dưới biên rất xa: `HĐ_259` (đúng 50MB) và `HĐ_449` (50KB) đều ghi **Fail** vì báo vượt dung lượng.
- Gửi / Lưu:
  - Không chọn file rồi Gửi/Lưu → Hỏi đáp-Trả lời: gửi thành công; màn khác: «xử lý đúng theo yêu cầu».
  - ⚠ CHECK DOC / HỎI QA: file đính kèm bắt buộc hay không.
  - Chọn file hợp lệ rồi Lưu → thành công.
  - Chọn file không hợp lệ rồi Lưu → không cho lưu.
- Trải nghiệm:
  - Tên file hiển thị đầy đủ, đúng tên.
  - File tên rất dài → không vỡ layout.
  - F5 sau khi chọn nhưng chưa lưu → file bị reset.

Đối chiếu kỳ vọng loại file giữa 3 màn Hỏi đáp (cùng một tính năng):

- `.doc/.docx`: màn Trả lời (`HĐ_250–253`) upload thành công · màn Sửa câu trả lời (`HĐ_287–290`) **thông báo lỗi** · màn Trả lời số 3 (`HĐ_439–442`) cho phép chọn.
- `.xls/.xlsx`: upload thành công (ghi chú «Hệ thống báo lỗi không hỗ trợ») · thông báo lỗi · cho phép chọn.
- `.jpg/.png`: upload thành công · thông báo lỗi · cho phép chọn.
- `.zip`: upload thành công · thông báo lỗi · cho phép chọn.
- Ghi chú trên màn nói «hỗ trợ PDF», nhưng `HĐ_432` ghi vẫn upload được png, jpeg, docs, zip.

### 8.2 File đính kèm — nhiều file (VBPQ-Thêm `VBPQ_426–465`, 40 case)

- Màn có file hiện có: không còn checkbox, mỗi file có nút X (`VBPQ_427`).
- Xóa 1 file; xóa file đầu / giữa / cuối; xóa tất cả; lưu sau khi xóa; F5; hủy trước khi lưu.
- Upload 1 file, nhiều file cùng lúc, nhiều lần.
- Số lượng file tối đa và vượt tối đa.
  - ⚠ CHECK DOC / HỎI QA: số file tối đa (file không ghi con số).
- File trùng tên; đúng / sai định dạng.
- Dung lượng 20MB (`VBPQ_444–446`): đúng 20MB → thành công; nhỏ hơn 20MB → thành công; lớn hơn 20MB → lỗi.
- Xóa file vừa upload chưa lưu; kết hợp xóa + thêm; double-click X; phím điều khiển X; tooltip nút X.
- Lưu qua API thành công / thất bại; quyền chỉ đọc; tên dài; ký tự đặc biệt.
- Nhiều file dung lượng lớn gần giới hạn (`VBPQ_464`) → thành công, UI không treo.
- Reset form.

### 8.3 Upload ảnh đại diện — 15 case (`NS_561–575`, `TT_456–470`, `NS_1177–1191`, `TT_958–972`)

- Hiển thị mặc định → vòng tròn xám + icon ảnh + chữ «Ảnh đại diện», «Chọn ảnh».
- Chọn ảnh từ máy → mở file explorer; upload thành công; xem trước trong vòng tròn.
- JPG hợp lệ → upload thành công, hiển thị ảnh mới.
- PNG hợp lệ → upload thành công.
- File không phải ảnh (`.pdf .doc .txt`) → thông báo lỗi; không upload; giữ trạng thái cũ.
- Ảnh vượt kích thước → cảnh báo, từ chối, yêu cầu chọn ảnh khác.
  - ⚠ CHECK DOC / HỎI QA: file chỉ ghi «ví dụ > 5MB», chưa phải ngưỡng chốt.
- Ảnh quá nhỏ → cảnh báo, từ chối, yêu cầu độ phân giải cao hơn.
  - ⚠ CHECK DOC / HỎI QA: file chỉ ghi «ví dụ < 100x100px», chưa phải ngưỡng chốt.
- Cancel khi chọn → đóng explorer, không thay đổi.
- Xem trước sau upload → hiển thị trong vòng tròn, crop/resize vừa khung, rõ nét.
- Đổi ảnh → chọn ảnh khác thay ảnh cũ.
- Kéo-thả (nếu có) → nhận file, tự upload, xem trước.
- GIF động → file ghi «tùy yêu cầu»: chấp nhận hoặc từ chối kèm thông báo.
  - ⚠ CHECK DOC / HỎI QA: chấp nhận hay từ chối.
- Mobile → layout đúng; mở camera/gallery; upload bình thường.
- Mất kết nối → báo lỗi; không upload; có tùy chọn thử lại.
- Tên file đặc biệt / tiếng Việt có dấu → xử lý đúng tên; không lỗi encoding.

---

## 9. CKEDITOR (rich text) — 38 case mỗi ô

Dùng ở Nhân sự (`NS_392–546`), Tin tức (`TT_286–362`), VBPQ (`VBPQ_387–424`) và các màn Sửa tương ứng.

- Hiển thị: component có đủ toolbar + vùng nhập.
- Nhập văn bản thuần → hiển thị đúng, con trỏ nhấp nháy.
- Để trống → file ghi: hệ thống vẫn cho lưu.
  - ⚠ CHECK DOC / HỎI QA: bắt buộc hay không, từng ô một.
- Nội dung rất dài (5000 ký tự) → chấp nhận hoặc cảnh báo; có thanh cuộn.
- Giới hạn ký tự (nếu có): nhập 10.000 → có bộ đếm, cảnh báo nếu vượt.
  - ⚠ CHECK DOC / HỎI QA: ngưỡng ký tự (file không quy định, 10.000 chỉ là ví dụ).
- Định dạng chữ:
  - Font (chọn Arial), Bold, Italic, Underline, Strike → áp dụng đúng lên vùng bôi đen.
  - Màu chữ (đỏ), màu nền (vàng) → hiển thị đúng màu.
  - Chỉ số trên (`m²`), chỉ số dưới (`H₂O`) → hiển thị đúng.
  - Căn trái, giữa, phải, đều 2 bên → đúng căn lề.
  - Danh sách chấm, danh sách số (1, 2, 3) → đúng dạng danh sách.
- Chèn:
  - Link (hyperlink): bôi đen `Click tại đây`, URL `https://example.com` → văn bản thành link, gạch chân, màu xanh, click mở đúng URL.
  - Ảnh: upload `.jpg`, nhập Alt text → ảnh hiển thị, resize được, lưu Alt text.
  - Code / Embed (`<b>Test</b>`) → HTML được chèn, hiển thị đúng.
  - Bảng 3x3 → hiển thị trong editor, sửa được ô.
- Thao tác: Undo, Redo, Xóa định dạng → hoạt động đúng.
- Dữ liệu đặc biệt:
  - Ký tự đặc biệt `@#$%^&*()_+-=[]{}` → hiển thị đúng, lưu thành công.
  - Emoji `📢 ✅` → hiển thị đúng, lưu thành công.
  - Tiếng Việt có dấu → không lỗi font.
  - Dán từ Word / Excel / ảnh từ web → giữ định dạng cơ bản hoặc hỏi dán thuần; bảng thành HTML table hoặc text; ảnh chèn hoặc base64 / upload.
  - ⚠ CHECK DOC / HỎI QA: file ghi nhiều khả năng cho kết quả dán, chưa chốt một.
  - HTML tags hợp lệ (`<p>…</p>`) qua HTML view → lưu đúng, xem đúng.
- Khác: Fullscreen · Tooltip các nút (ví dụ «Bold (Ctrl+B)») · Phím tắt Ctrl+B / Ctrl+I · Source view → hoạt động đúng.
- Màn Xem (`VBPQ_756`, `VBPQ_758`, `TT_709`, `TT_711`): hiển thị đúng font chữ, hình ảnh, định dạng, linktext; không vỡ giao diện, không tràn màn hình.

---

## 10. LINK TEXT / HYPERLINK

Những chỗ file có case:

- Link trong CKEditor: văn bản thành link, gạch chân, màu xanh, mở đúng URL (`TT_305` Tóm tắt, `TT_344` Nội dung, `NS_411`, `VBPQ_406`; mỗi ô CKEditor 1 case).
- Màn Xem (Mô tả / Nội dung / Tóm tắt): «đúng linktext» khi hiển thị (`VBPQ_756`, `VBPQ_758`).
- Icon menu (≡) cạnh ô Nguồn/Tác giả: click → chuyển trang cấu hình nguồn/tác giả (`TT_514`).
- Link xem trước đường dẫn đẹp (slug): click → đúng URL, hoạt động (`TT_452`, `NS_557`, `VBPQ_511`).
- Ô nhập đường dẫn mạng xã hội / website chỉ là ô nhập chuỗi (mục 2.6), **không** phải link bấm được.

Những chỗ file **không có** case:

- Link bấm được trên lưới (ví dụ bấm Tiêu đề để mở chi tiết).
- Link mở tab mới hay cùng tab.
- Link hỏng, URL rỗng.
- Link nội bộ so với link ngoài.
- ⚠ CHECK DOC / HỎI QA: có cần bổ sung các case này không.

---

## 11. BUTTON

### 11.1 Nút chung

- Quay lại [←] (`HĐ_195`, `NS_256`, `TT_670–671`) → hiển thị enable; click quay về danh sách.
- Tạo mới / Tạo nhân sự / Cập nhật / Lưu / Lưu thay đổi (`NS_258–259`, `TT_734–735`) → hiển thị enable; click với dữ liệu hợp lệ → thành công.
- Hủy / [X] đóng modal (`HĐ_264–265`, `HĐ_305–306`, `HĐ_457–458`) → click → hủy thao tác, không lưu.
- Xóa câu trả lời (`HĐ_308–310`, 3 case) → hiển thị; hỏi xác nhận; đồng ý / hủy.
- Sửa từ màn Xem (`TT_713–714`, `VBPQ_760–761`) → hiển thị enable; click → sang màn Sửa.
- Xóa bản ghi (`NS_1374–1385`) → menu «Kebab» → xóa → popup xác nhận; Xác nhận → chuyển trạng thái «Xóa», không công khai; Hủy → quay lại danh sách.

### 11.2 Nút Tìm kiếm — 25 case (`NS_77–101`, `TT_77–101`, `VBPQ_83–107`)

- Hiển thị: rõ ràng, icon kính lúp, màu xanh dương, cạnh nút «Tải lại».
- Mọi bộ lọc mặc định («Tất cả»), ô tiêu đề trống → hiển thị toàn bộ, không lọc, số lượng khớp tổng hệ thống.
- Theo tiêu đề (`gửi`) → chỉ hiện bản ghi có tiêu đề chứa `gửi`; highlight từ khóa (nếu có).
- Theo đơn vị → chỉ hiện bản ghi thuộc đơn vị đã chọn.
- Theo chuyên mục (`Thông báo, giới thiệu`) → chỉ hiện đúng chuyên mục.
- Theo cơ quan ban hành → chỉ hiện đúng cơ quan; bộ lọc giữ giá trị sau khi tìm.
- Theo trạng thái biên tập → chỉ hiện đúng trạng thái; badge đúng màu.
- Nhiều bộ lọc cùng lúc → thỏa **tất cả** điều kiện; số kết quả không lớn hơn từng bộ lọc riêng.
- Không có kết quả (`xyz123khongtontai`) → «Không tìm thấy kết quả» hoặc bảng rỗng có thông báo.
- Khoảng trắng đầu/cuối (`" gửi xb "`) → tự trim, vẫn tìm thấy.
- Ký tự đặc biệt (`văn bản @ # $`) → xử lý đúng, không báo lỗi, kết quả phù hợp (có thể rỗng).
- Hoa/thường (`GỬI XB`) → không phân biệt.
- Có dấu (`văn bản pháp quy`) → tìm đúng; không dấu (`van ban phap quy`) → vẫn ra kết quả có dấu.
- Bấm nhiều lần liên tiếp → chỉ gửi 1 request; nút disable hoặc spinner.
- Phân trang sau khi tìm → đúng, giữ bộ lọc.
- Sắp xếp sau khi tìm (`Mới nhất`) → đúng thứ tự.
- Từ khóa lớn hơn 255 ký tự → cắt bớt hoặc báo lỗi độ dài; không crash.
  - ⚠ CHECK DOC / HỎI QA: cắt bớt hay báo lỗi.
- URL sau khi tìm → chứa tham số tìm kiếm; chia sẻ URL xem cùng kết quả.
- Back / forward trình duyệt sau khi vào chi tiết → quay lại vẫn giữ bộ lọc và kết quả.
- SQL injection `' OR '1'='1` → không lỗi SQL, không hiện tất cả bản ghi.
- XSS `<script>alert('test')</script>` → không thực thi; hiển thị như text / escape.
- Thời gian phản hồi → **dưới 3 giây**, không timeout (`TT_100`).
- Tìm rồi Xuất Excel → file chỉ chứa kết quả đã tìm; số dòng bằng số kết quả.
- Reset bộ lọc (`TT_92`) → xem mâu thuẫn ở 11.3.
- Lưu ý chép nhầm: các case này có chữ «Danh sách văn bản pháp quy», trạng thái «Đang biên tập», tham số URL `title=… unit=… category=…` ở cả Nhân sự / Tin tức (nội dung chép từ VBPQ); Hỏi đáp không có mục Tìm kiếm riêng như thế này.

### 11.3 Nút Tải lại — 22 case (`HĐ_72–93`, `NS_103–124`, `TT_103–124`, `VBPQ_109–130`)

- Hiển thị enable.
- Giữ bộ lọc: nhập Tiêu đề, chọn Trạng thái, chọn Chuyên mục, hoặc cả ba → Tải lại → giá trị **được giữ nguyên**.
- Dữ liệu không tồn tại → Tải lại → vẫn 0 kết quả, **không reset bộ lọc**.
- Sắp xếp `Mới nhất` / `Cũ nhất` → Tải lại; kết hợp lọc + sắp xếp → giữ nguyên sắp xếp và bộ lọc.
- Dữ liệu động: vừa tạo mới / vừa xóa / vừa đổi trạng thái → Tải lại → hiển thị dữ liệu mới nhất, không còn bản ghi đã xóa, trạng thái mới.
- Check 1 / nhiều dòng → Tải lại → «xử lý đúng theo yêu cầu hệ thống» / «không phát sinh lỗi».
- Có dữ liệu / không có dữ liệu → hiển thị đúng / «Không có dữ liệu».
- Phi chức năng:
  - Click → load lại thành công, không treo.
  - Bấm liên tục, double-click → không gọi lặp.
  - Mất mạng → báo lỗi phù hợp.
  - Đang loading → không request bất thường.
  - Mất quyền (logout ở tab khác) → xử lý theo yêu cầu đăng nhập.
- ⚠ CHECK DOC / HỎI QA: file mâu thuẫn. `TT_92` nói Tải lại *reset toàn bộ bộ lọc, xóa trống ô tìm kiếm*; `TT_104–111` nói *giữ nguyên bộ lọc*.

### 11.4 Nút Xóa hàng loạt — 4 case (`HĐ_95–98`, `NS_126–129`, `TT_126–129`, `VBPQ_132–135`)

- Check 1 / nhiều dòng → nút hiển thị **enable**.
- Bỏ check hết → nút biến mất.
- Bấm Xóa → bản ghi chuyển trạng thái «Xóa».
- Chọn bản ghi đã ở trạng thái xóa → trạng thái không đổi.

### 11.5 Nút Xuất Excel — 25–26 case (`HĐ_100–124`, `NS_131–156`, `TT_131–156`, `VBPQ_137–162`)

- Hiển thị enable.
- Nhập / chọn dữ liệu không tồn tại → Xuất Excel → `Không tìm thấy dữ liệu để xuất Excel.`
- Nội dung file có đúng các cột.
  - Hỏi đáp: STT, Câu hỏi, Người hỏi, Địa chỉ, Điện thoại, Email, Nội dung câu hỏi, Ngày gửi câu hỏi, Đơn vị tiếp nhận, Ngày giao, Trạng thái xử lý, Ngày trả lời, Nội dung trả lời.
  - Tin tức (`TT_133`): STT, Tiêu đề, Tóm tắt, Chuyên mục, Trạng thái biên tập, Hiển thị, Tin nổi bật, Tin tiêu điểm, Ngày xuất bản, Ngày ghim, Lượt xem, Cập nhật.
- Ma trận «lọc / sắp xếp / check»:
  - Không lọc, không sắp xếp, không check → xuất toàn bộ.
  - Có lọc (từng tiêu chí và tổ hợp Tiêu đề / Trạng thái / Người xử lý) → xuất toàn bộ theo bộ lọc.
  - Lọc + sắp xếp `Mới nhất` / `Cũ nhất` → xuất theo bộ lọc và đúng thứ tự (`HĐ_110`, `HĐ_111` ghi **Fail**: file không sắp xếp).
  - Lọc + sắp xếp + check bản ghi → xuất đúng bản ghi đã check.
- Check 1 / nhiều dòng → Xuất Excel → file gồm đúng các bản ghi đã check.
- Dữ liệu động: vừa tạo / vừa xóa / vừa đổi trạng thái → xuất theo dữ liệu mới nhất.
- Có dữ liệu / không có dữ liệu → hiển thị đúng / «Không có dữ liệu».
- Phi chức năng: bấm liên tục, double-click, đang loading, mất mạng, mất quyền truy cập (logout ở tab khác; `HĐ_124` ghi **Fail**).
- Lưu ý chép nhầm: các case Tin tức / Nhân sự / VBPQ nhắc bộ lọc «Người xử lý» (`TT_137–143`), bộ lọc này chỉ có ở Hỏi đáp.

### 11.6 Nút Thêm / Xóa người nhận nhuận bút (`TT_609–650`)

- Xóa người nhận — 8 case (`TT_609–616`):
  - Icon thùng rác đỏ.
  - Xóa dòng giữa / dòng cuối.
  - Xác nhận `Bạn có chắc chắn muốn xóa?` (Đồng ý / Hủy).
  - Hover đổi màu + tooltip «Xóa».
  - Danh sách rỗng → `Danh sách trống`.
- Thêm người nhận — 20 case (`TT_631–650`):
  - Hiển thị (icon +, viền xanh).
  - Thêm 1 dòng → có CTV, Vai trò, %, Thưởng, Nhuận bút = `0 đ`, nút Xóa.
  - Thêm 5 dòng liên tiếp; thêm khi danh sách rỗng; thêm khi đã có 3 dòng.
  - Giới hạn số dòng (ví dụ 10) → cảnh báo `Đã đạt giới hạn số người nhận` hoặc nút disable.
    - ⚠ CHECK DOC / HỎI QA: số dòng tối đa (file ghi «ví dụ 10 hoặc giới hạn hệ thống»).
  - Thêm → xóa → thêm; thêm khi đang nhập dở; toggle ON/OFF.
  - Focus vào ô «Tìm cộng tác viên...»; hover; click nhanh nhiều lần; Tab + Enter / Space.
  - 20 dòng (hiệu năng); dòng cũ đang lỗi; cuộn; lưu + reload.

---

## 12. LƯỚI DỮ LIỆU

### 12.1 Phân trang — 20 case (`HĐ_12–31`, `NS_11–30`, `TT_11–30`, `VBPQ_11–30`)

Bộ 5 case lặp cho 4 cỡ trang **10 / 20 / 50 / 100 bản ghi/trang** (ví dụ cỡ 10 = `HĐ_12–16`). Với cỡ trang n:

- Đủ n−1 bản ghi (9 / 19 / 49 / 99) → tổng = n−1; trang 1 có n−1 bản ghi; **không hiển thị phân trang**.
- Đủ n bản ghi (10 / 20 / 50 / 100) → trang 1 có n bản ghi; không hiển thị phân trang.
- Đủ n+1 bản ghi (11 / 21 / 51 / 101) → trang 1 có n, trang 2 có 1 bản ghi; hiển thị nút [Trước] [Sau].
- Click [Sau] → sang trang 2 (1 bản ghi); [Sau] disable.
- Click [Trước] → về trang 1 (n bản ghi); [Trước] disable.
- Chuyển trang bằng Next / Previous / số trang cụ thể → đúng dữ liệu, **giữ nguyên bộ lọc** (`HĐ_169`).
- Mặc định 20 bản ghi/trang (`HĐ_170`).
  - ⚠ CHECK DOC / HỎI QA: mặc định 10 hay 20 (bộ case nói 10 bản ghi/trang).
- Chuyển trang rồi quay lại → checkbox reset (xem 5.2).
- Lỗi chép trong file: `HĐ_23` nhập «đủ 20 bản ghi» nhưng kết quả «50»; `HĐ_31` kết quả «1000 bản ghi» (phải là 100); kết quả ghi «nhân sự» trong module Hỏi đáp.

### 12.2 Hiển thị cột (mỗi cột 1–7 case)

- Lưới chung (`HĐ_09`): text căn trái · số căn phải · ngày căn giữa · tiêu đề cột căn trái, in đậm · hover dòng đổi màu nền · rê chuột vào icon/link hiện tooltip, rời chuột thì ẩn.
- Các cột lưới Hỏi đáp (`HĐ_10`): Checkbox · Câu hỏi (số câu đã trả lời, nội dung, thời gian hỏi) · Người hỏi · Người xử lý · Đơn vị tiếp nhận · Trạng thái (Chờ xử lý, Duyệt, Đã xử lý, Không xử lý, Xóa) · Thao tác (Xem, Sửa, Trả lời, Xóa).
- STT → đánh số lần lượt từ 1 đến n.
- Câu hỏi (Hỏi đáp):
  - Đúng số câu trả lời, nội dung, thời gian `DD/MM/YYYY HH:MM`.
  - Câu dài 200 ký tự → `...`, hover hiện đủ.
  - 100 câu trả lời trong 1 câu hỏi → không vỡ giao diện.
  - Sửa giờ trên PC rồi tạo câu hỏi → hiển thị theo giờ server.
- Trạng thái mặc định (Hỏi đáp) → câu hỏi vừa đặt là `Chờ xử lý` (`HĐ_153`).
- Tiêu đề / Họ và tên → hiển thị đúng; dài 200 ký tự → `...` cuối chuỗi, hover hiện đầy đủ.
- Số hiệu → đúng; dài thì `...`, hover đầy đủ.
- Trạng thái (7 màu): Lưu nháp **xám** · Bị trả lại **đỏ** · Biên tập nội dung **xanh** · Biên tập kỹ thuật **xanh** · Chờ xuất bản **vàng** · Bị gỡ **đen** · Xuất bản **xám**.
- Chuyên mục / Danh mục → đúng; nhiều giá trị ngăn cách bằng **dấu phẩy**; dài thì `...`, hover.
- Ngày xuất bản / ban hành → `DD/MM/YYYY`.
- Ảnh đại diện → có ảnh thì hiển thị; không có thì ảnh mặc định; không tràn.
- Người hỏi (Hỏi đáp; `HĐ_145–147`):
  - Người đặt đăng nhập bằng tài khoản admin → email tài khoản.
  - Đăng nhập nhưng không phải admin → email + `(Khách)`.
  - Chưa đăng nhập → `Khách`.
- Người xử lý → đúng người xử lý; `-` khi chưa gán.

### 12.3 Chức năng màn danh sách — thành công / không thành công (`HĐ_162–182`)

- Tìm kiếm (5 case): giá trị mặc định · không ra kết quả · tất cả tiêu chí · theo Tiêu đề, Trạng thái, Người xử lý, Tải lại, Sắp xếp · nhiều tiêu chí → danh sách đúng theo tiêu chí; không ra thì `Không có bản ghi nào.`
- Danh sách (8 case): tải danh sách (có phân trang, đối chiếu SQL) · chuyển trang (Next / Previous / số trang, giữ bộ lọc) · 20 bản ghi/trang · nút làm mới · thêm mới · xem chi tiết · chỉnh sửa · nút Xóa → đúng màn đích; Xóa thì hiện popup xác nhận.
- Tìm kiếm không thành công (2 case): từ khóa `xyz123abc` → danh sách trống; ngắt internet → thông báo lỗi kết nối, **giữ nguyên từ khóa đã nhập**.
- Danh sách không thành công (2 case): không có dữ liệu → thông báo «Trống», không lỗi, bộ lọc vẫn hoạt động; ngắt internet → thông báo lỗi kết nối.

---

## 13. WORKFLOW TRẠNG THÁI BÀI VIẾT (Nhân sự `NS_833–875`, Tin tức `TT_738–780`, VBPQ `VBPQ_786–828`)

Hỏi đáp **không có** workflow này. Mỗi trạng thái kiểm theo từng vai trò (Tác giả, BTND, BTKT, Admin); có case dương (thấy nút, chuyển đúng) và case âm (không thấy nút).

- Tạo mới
  - Tác giả, Admin: [Lưu] → `2. Lưu nháp`.
- Lưu nháp
  - Tác giả, Admin: [Gửi biên tập nội dung] → `3. Biên tập nội dung`.
  - BTKT (âm): không thấy [Gửi biên tập nội dung].
- Biên tập nội dung
  - Tác giả: [Thu hồi] → Lưu nháp; **không** thấy [Trả lại], [Gửi BTKT].
  - BTND: [Gửi biên tập kỹ thuật] → `4`; [Trả lại] → `6. Bị trả lại`.
  - Admin: [Gửi BTKT] → `4`; [Trả lại] → `6`.
  - BTKT (âm): không thấy nút chuyển trạng thái nào.
- Biên tập kỹ thuật
  - BTND: [Thu hồi] → `3`.
  - BTKT: [Gửi xuất bản] → `5. Chờ xuất bản`; [Trả lại] → `6`.
  - Admin: [Gửi xuất bản] → `5`; [Trả lại] → `6`.
  - Tác giả (âm): không thấy nút nào («không được thu hồi từ bước này theo sơ đồ»).
- Chờ xuất bản
  - Tác giả / BTND / BTKT: [Thu hồi] → về `2` / `3` / `4` tương ứng.
  - Admin: [Xuất bản] → `7. Xuất bản` (hiển thị public); [Trả lại] → `6`.
  - Vai trò con (âm): không thấy [Xuất bản], [Trả lại].
- Bị trả lại
  - Tác giả, Admin: [Lưu] → `2`; [Gửi biên tập nội dung] → `3`.
  - BTND, BTKT (âm): không thấy [Lưu], [Gửi biên tập nội dung].
- Xuất bản
  - Admin: [Gỡ xuống] → `8. Gỡ bài`.
  - Vai trò con (âm): không thấy [Gỡ xuống].
  - Hệ thống: có thời gian hết hạn, quá mốc → tự chuyển `9. Hết hạn`, không cần click.
- Gỡ bài
  - Admin: [Gửi xuất bản] → `5. Chờ xuất bản` (**không** ra Xuất bản ngay).
  - Vai trò con (âm): không thấy [Gửi xuất bản].
- Hết hạn
  - Mọi vai trò kể cả Admin: không có nút chuyển trạng thái (trạng thái cuối).
- Danh sách nút ở màn Sửa theo file (`VBPQ_772`): Quay lại, Lưu, Lưu nhập (sic), Gửi biên tập nội dung, Gửi biên tập kỹ thuật, Gửi xuất bản, Trả lại, Xuất bản, Gỡ xuống, Thu hồi.
  - ⚠ CHECK DOC / HỎI QA: tên nút `Lưu nhập` (có thể là `Lưu nháp`).

---

## 14. KHỐI NHUẬN BÚT (danh sách người nhận)

Có ở Nhân sự / Tin tức / VBPQ, cả màn Thêm và Sửa. Gồm các control đã mô tả ở trên:

- Textbox số tiền «Tổng nhuận bút bài» → mục 2.8.
- Toggle Tự động tính → mục 6.4.
- Droplist Cộng tác viên, Vai trò → mục 3.6.
- Numeric % nhận, Thưởng riêng → mục 7.2, 7.3.
- Nút Thêm / Xóa người nhận → mục 11.6.
- «Tổng từ danh sách» — 12 case (`TT_618–629`):
  - Danh sách rỗng → `0 đ`.
  - 1 người (60%, thưởng 0) → `240.000 đ`.
  - Nhiều người (30%/0 → 120.000; 20%/10.000 → 90.000; 10%/5.000 → 45.000) → `255.000 đ`.
  - Thêm người → cập nhật (240.000 → 320.000); xóa người → cập nhật (300.000 → 200.000).
  - Sửa % (50 → 60: +40.000); sửa thưởng (+50.000).
  - Định dạng `255.000 đ` có dấu chấm; ô **read-only**.
  - Toggle ON → «Tổng nhuận bút bài» bằng «Tổng từ danh sách».
  - Tổng âm → không cho phép hoặc cảnh báo.
  - Tổng vượt giới hạn → hiển thị đúng hoặc cảnh báo.
  - ⚠ CHECK DOC / HỎI QA: giới hạn tổng và hành vi khi âm (file không quy định; mức gốc 400.000 không ghi nguồn).

---

## 15. MÀN XEM CHI TIẾT (mỗi trường 1–4 case)

- Mẫu chung của mỗi trường:
  - «Kiểm tra hiển thị» → hiển thị đúng giá trị.
  - Trường dài (200 ký tự) → `...` / hover, hoặc xuống dòng không vỡ giao diện.
  - Trường ngày không có giá trị → `--`.
  - Trường 2 giá trị (Hiển thị: nội bộ / công khai; Nổi bật, Tiêu điểm, Hết hiệu lực: có / không).
- Các trường có case: Trạng thái · Tiêu đề · Số hiệu · Hiển thị · Tin nổi bật · Tin tiêu điểm · Đồng bộ · Yêu cầu đăng nhập · Hết hiệu lực · Ngày ghim · Ngày ban hành · Ngày hiệu lực · Ngày xuất bản · Ngày hết hạn · Nguồn/Tác giả · Chuyên mục · Phạm vi · Nơi nhận · Mô tả · Nội dung/Tóm tắt · Họ và tên · Email · SĐT · Bộ phận · Địa chỉ.
- Nút Quay lại, nút Sửa → enable; click → sang màn Sửa.
- Mở màn Xem thành công, hiển thị đúng; F5 khi đang ở màn (`VBPQ_766`).

---

## 16. CHỨC NĂNG THÀNH CÔNG / KHÔNG THÀNH CÔNG (CRUD)

- Thêm mới thành công
  - Nhập đủ trường bắt buộc → Lưu → thông báo thành công, chuyển về danh sách.
  - Đối chiếu DB (`SELECT TOP 1 … ORDER BY CreationTime DESC`; `TT_653`).
- Thêm mới không thành công (`TT_655–656`)
  - Không nhập trường bắt buộc → thông báo dữ liệu không hợp lệ + focus vào trường lỗi.
  - Ngắt mạng / lỗi server → không tạo dữ liệu.
- Sửa thành công → cập nhật dữ liệu hợp lệ → thành công; kiểm đối chiếu DB.
- Sửa không thành công → như Thêm, thêm bước `F5` lúc cập nhật.
- Trả lời / Sửa thành công (Hỏi đáp: `HĐ_313–314`, `401–402`, `461–462`)
  - Click Gửi trả lời → nhập trường bắt buộc hợp lệ → Lưu lại → `Thao tác thực hiện thành công`.
  - Bản ghi được thêm / cập nhật trong DB (có truy vấn SQL kèm).
- Trả lời / Sửa không thành công (`HĐ_316–320`, `404–406`, `464–466`)
  - Không nhập trường bắt buộc / nhập sai → báo lỗi tại trường, **vẫn giữ form**, không ghi DB.
  - Nhập hợp lệ rồi Enter đồng thời F5 → reload, xóa text, không cập nhật.
  - Ngắt mạng / lỗi server → không cập nhật.
  - [Hủy] hoặc [X] → hủy thao tác thêm mới câu trả lời.
  - Lưu ý: nhãn «thêm mới / cập nhật» trong tên case lẫn lộn giữa các khối (ví dụ `HĐ_314` ghi bước «Click Thêm mới» trong khối Gửi trả lời).
- Xóa — popup (`HĐ_471–474`, `NS_1374–1378`)
  - Click icon Xóa → popup xác nhận (Hỏi đáp: «Bạn muốn xóa câu hỏi này?»).
  - [Hủy] → quay lại danh sách.
  - [Xác nhận] → popup đóng, bản ghi chuyển trạng thái «Xóa», không công khai.
- Xóa thành công
  - Hỏi đáp kỳ vọng: thông báo `Xóa câu hỏi thành công`, danh sách load lại, số lượng giảm 1.
  - `HĐ_474` ghi **F** với ghi chú «Chuyển câu hỏi sang trạng thái xóa».
  - `HĐ_477` cho phép DB «bản ghi bị xóa **hoặc** chuyển trạng thái».
  - ⚠ CHECK DOC / HỎI QA: xóa cứng hay chuyển trạng thái.
  - Xóa ở trang cuối sau khi tìm kiếm → vẫn đứng đúng trang cuối với điều kiện tìm (`HĐ_478`).
  - Hai client cùng xóa 1 bản ghi (`HĐ_479`, `NS_1381–1383`) → client 1 thành công + lưu lịch sử người xóa; client 2 load lại không còn bản ghi.
- Xóa không thành công → hủy bỏ thao tác xóa → bản ghi không bị xóa (`HĐ_481`, `NS_1385`).

---

## 17. AN TOÀN THÔNG TIN (cuối mỗi module, chức năng 7)

6 case XSS (`HĐ_484–489`, `NS_1390–1395`, `TT_1196–1201`, `VBPQ_1267–1272`) và 6 case SQL Injection (`HĐ_491–496`, `NS_1397–1402`, `TT_1203–1208`, `VBPQ_1274–1279`).

XSS (mẫu theo `HĐ_484–489`):

- Nhập `<script> alert(1) </script>` vào textbox → lưu và hiển thị đúng như đã nhập, **không thực thi script**.
- Thay tham số URL bằng đoạn script trên → «Hiển thị trang không tìm thấy».
- Script mã hóa Hexa (`%3C%73%63%72…`) vào textbox → lưu như đã nhập (nếu cho phép).
- Script mã hóa Hexa vào tham số URL → trang không tìm thấy.
- Nhiều thẻ `<script>` lồng nhau hoặc `<!--script>…<!--/script>` vào textbox → lưu như đã nhập (nếu cho phép).
- `<script>` lồng nhau vào tham số URL → trang không tìm thấy.

SQL Injection (mẫu theo `HĐ_491–496`):

- Case Select (bước để trống trong file) → «Hệ thống thông báo tài khoản không tồn tại».
- Trang xem chi tiết: thêm ` or 1=1` sau đuôi URL (`…ID=0`) → trang không tìm thấy.
- URL hành động xóa (`deleteAction?id=10`) thêm ` or 1=1` → hệ thống thông báo không hợp lệ.
- Ô tìm kiếm: `' union select * from trans_approve ;` → thông báo không tìm thấy dữ liệu.
- Ô tìm kiếm: `' ; drop table_name;` hoặc `' show tables` (kiểm quyền) → thông báo không tìm thấy dữ liệu.
- Insert: nhập `' + (SELECT TOP 1 FieldName FROM TableName) + '` vào một trường ở màn thêm mới → không cho insert, hoặc insert đúng chuỗi đã nhập.
  - ⚠ CHECK DOC / HỎI QA: chặn hay lưu nguyên chuỗi.

Ngoài ra, rải rác: thẻ HTML / script ở ô tìm kiếm (mục 2.7), `' OR '1'='1` và `<script>` ở nút Tìm kiếm (mục 11.2), mất quyền truy cập khi logout ở tab khác (Xuất Excel, Tải lại).

---

## 18. CASE ĐÃ FAIL (sheet `1.1 Fail`, 20 case Hỏi đáp)

Điều thực tế đã quan sát, gợi ý tăng hoặc giữ case:

- `HĐ_101`: Xuất Excel, cột «Ngày giao» sai (đang lấy theo ngày trả lời); đã xác nhận BA đây là ngày của đơn vị tiếp nhận.
- `HĐ_110`, `HĐ_111`: Xuất Excel có lọc + sắp xếp (Mới nhất / Cũ nhất), không check dòng nào → file **không sắp xếp theo thứ tự**.
- `HĐ_124`: mất quyền (logout ở tab khác) rồi Xuất Excel → hiện `Your browser sent a request that this server could not understand.`
- `HĐ_198`: droplist trạng thái ở màn chi tiết hiển thị thừa «Xóa».
- `HĐ_219`: chuyển người tiếp nhận từ Admin sang «Chưa gán» không thành công.
- `HĐ_237`, `HĐ_426`: câu trả lời toàn khoảng trắng → thông báo thực tế `Câu trả lời là bắt buộc.` nhưng popup tự đóng / chuyển về màn chi tiết (khác kỳ vọng `Vui lòng nhập nội dung câu trả lời`).
- `HĐ_425`: để trống câu trả lời → thông báo tiếng Anh, mong muốn tiếng Việt.
- `HĐ_247`: chọn file → chọn lại → Cancel → hiện «chưa chọn file» (kỳ vọng giữ nguyên).
- `HĐ_259`: upload file đúng 50MB báo vượt dung lượng.
- `HĐ_449`: file 50KB cũng báo vượt dung lượng.
- `HĐ_336`, `HĐ_338`, `HĐ_339`, `HĐ_341`: email sai → thông báo tiếng Anh (mong muốn tiếng Việt).
- `HĐ_340`: email thiếu dấu `.` ở tên miền vẫn lưu thành công.
- `HĐ_432`: ghi chú nói hỗ trợ PDF nhưng vẫn upload được png, jpeg, docs, zip.
- `HĐ_474`, `HĐ_477`: xóa → kỳ vọng thông báo «Xóa câu hỏi thành công» + bản ghi biến mất; thực tế chuyển sang trạng thái xóa.

Hàm ý cho bộ case:

- Mọi thông báo lỗi cần kiểm **ngôn ngữ** (tiếng Việt); file chỉ kiểm nội dung ở một số case.
- Biên dung lượng cần kiểm cả **đúng biên** và **dưới biên rất xa** (50KB, 50MB).
- Cần kiểm **Cancel sau khi đã chọn file**.

---

## 19. ĐIỂM FILE CHƯA QUY ĐỊNH / MÂU THUẪN / CHÉP NHẦM (để review)

Chỉ liệt kê điều thấy trong chính file.

### 19.1 Mâu thuẫn nội bộ

| # | Nội dung | Mã |
|---|---|---|
| M-01 | Droplist **Sắp xếp theo** mặc định là `Tất cả`, nhưng danh sách giá trị chỉ có `Mới nhất`, `Cũ nhất` | `HĐ_65–66`, `NS_70–71`, `TT_70–71`, `VBPQ_76–77` |
| M-02 | **Tải lại**: một case nói reset toàn bộ bộ lọc, các case khác nói giữ nguyên bộ lọc | `TT_92` so với `TT_104…` |
| M-03 | Cùng 1 tính năng upload file đính kèm của câu trả lời: 3 màn có kỳ vọng loại file khác nhau (mục 8.1) | `HĐ_250–253`, `287–290`, `439–442` |
| M-04 | SĐT: thông báo «10–15 ký tự số», nhưng case dán 500 ký tự ghi «giới hạn 400» | `NS_353` |
| M-05 | Ký tự đặc biệt trong SĐT: Hỏi đáp-Sửa ghi **thành công**, Nhân sự ghi **báo lỗi** | `HĐ_346` so với `NS_350` (SĐT); tương tự `HĐ_353` so với Địa chỉ (cũng thành công) |
| M-06 | Từ khóa: `TT_411` «chỉ hiển thị 1 giá trị duy nhất» vs `TT_420` hiển thị cả `Nghiên cứu` và `Kỳ thi` | `TT_411`, `TT_420` |
| M-07 | Giới tính: giá trị mặc định ghi `--`, nhưng danh sách giá trị bắt đầu bằng `Chọn` | `NS_320–321` |
| M-08 | Sheet Tổng quan ghi 0 case đã thực hiện, nhưng sheet Hỏi đáp đã có kết quả P/F/PE và sheet Fail có 20 case | — |
| M-09 | Phân trang: `HĐ_23` nhập «đủ 20 bản ghi» nhưng kết quả «50»; `HĐ_31` kết quả «1000 bản ghi» trong khối cỡ trang 100; `HĐ_170` mặc định 20 bản ghi/trang trong khi bộ case nói «10 bản ghi/trang» | `HĐ_12–31`, `HĐ_170` |
| M-10 | Email (Hỏi đáp-Sửa): kết quả mong đợi là `Email không hợp lệ` nhưng thực tế ghi **F** — hiển thị message tiếng Anh (mong muốn tiếng Việt); `HĐ_340` không có `.` ở tên miền vẫn lưu thành công | `HĐ_338–341` |

### 19.2 Thiếu con số / thiếu quy định (không tự điền)

| # | Nội dung |
|---|---|
| T-01 | Độ dài tối đa của: Học hàm-học vị, Chức vụ, Trình độ, Lĩnh vực phụ trách, Thuộc về bộ phận, Địa chỉ, Phạm vi, Số hiệu, các ô URL, textarea |
| T-02 | Dung lượng tối đa file Tin tức; số file tối đa (VBPQ nhiều file) |
| T-03 | Ngưỡng ảnh đại diện: file chỉ ghi «vd: > 5MB», «vd: < 100x100px» |
| T-04 | Số người nhận nhuận bút tối đa: «ví dụ 10 hoặc giới hạn hệ thống» |
| T-05 | Mức nhuận bút gốc `400.000` dùng trong ví dụ tính toán — không ghi nguồn |
| T-06 | Giới hạn ký tự CKEditor (ví dụ 10.000), giới hạn Slug (200–255), giới hạn Từ khóa/Nguồn (255 nhưng «cắt bớt hoặc báo lỗi») |
| T-07 | Quan hệ giữa các ngày: Ngày hết hạn < Ngày xuất bản? Ngày hiệu lực < Ngày ban hành? — file **không có case** |
| T-08 | Nhiều kết quả mong đợi ghi «A hoặc B» (làm tròn hay hiển thị thập phân; chặn hay tự sửa) → chưa chốt hành vi |

### 19.3 Lỗi chép nhầm / thiếu nội dung trong file

| # | Nội dung | Mã |
|---|---|---|
| C-01 | Sheet Nhân sự: ô URL ghi «TinTuc»; case xóa ghi «Đánh dấu **video clip** này là Xóa?»; nhiều chỗ ghi «câu hỏi» thay vì «nhân sự» | `NS_1375`, `VBPQ_135` |
| C-02 | Message «Số hiệu không được để trống» bị dùng cho cả **Phạm vi** | `VBPQ_347–353` |
| C-03 | Droplist **Người ký** có 35 dòng nhưng chỉ 12 dòng có mã; dòng còn lại là nội dung chép từ Nguồn/Tác giả, thiếu mã | `VBPQ_321–332` |
| C-04 | Date picker **Ngày hiệu lực** màn Sửa có 9 dòng nhưng không có mã case | khối sau `VBPQ_1113` |
| C-05 | Droplist **Hiển thị** màn danh sách Nhân sự: 5 dòng không có mã | khối sau `NS_62` |
| C-06 | Sheet Nhân sự/VBPQ chứa các khối «Checkbox Tin nổi bật», «Numeric % nhận» chép từ Tin tức | — |
| C-07 | CMND/Hộ chiếu «trim» có kết quả mong đợi bị chép từ case «khách hàng mới được thêm» | `HĐ_361` |
| C-08 | Nút ghi `Lưu nhập` (có thể là `Lưu nháp`) | `VBPQ_772` |
| C-09 | Kết quả mong đợi `NS_333`, `NS_334` (Email) để trống; sheet Hỏi đáp-Sửa dùng bước «Click [Thêm câu hỏi]» cho màn Sửa | `HĐ_268` |

---

## Phụ lục A — Số case theo từng khối / control (đếm từ file)

> Đếm theo các hàng có mã case (hoặc có nội dung). Có thể lệch vài đơn vị so với sheet Tổng quan vì có hàng thiếu mã (mục 19.3). Tổng đếm: Hỏi đáp 399 · Nhân sự 1232 · Tin tức 1050 · VBPQ 1109; sheet Tổng quan ghi 393 · 1226 · 1049 · 1077.


### Module Hỏi đáp


**Chức năng 1. Danh sách hỏi đáp**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 6 | HĐ_02 – HĐ_07 |
| Hiển thị grid Danh sách câu hỏi | 2 | HĐ_09 – HĐ_10 |
| Kiểm tra phân trang | 20 | HĐ_12 – HĐ_31 |
| ComboBox Đơn vị | 11 | HĐ_34 – HĐ_44 |
| Textbox search Tiêu đề | 6 | HĐ_46 – HĐ_51 |
| Droplist Trạng thái | 5 | HĐ_53 – HĐ_57 |
| Droplist Người xử lý | 5 | HĐ_59 – HĐ_63 |
| Droplist Sắp xếp theo | 5 | HĐ_65 – HĐ_69 |
| Button [Tải lại] | 22 | HĐ_72 – HĐ_93 |
| Button [Xóa hàng loạt] | 4 | HĐ_95 – HĐ_98 |
| Button [Xuất excel] | 25 | HĐ_100 – HĐ_124 |
| Checkbox | 10 | HĐ_127 – HĐ_136 |
| STT | 1 | HĐ_138 |
| Câu hỏi | 4 | HĐ_140 – HĐ_143 |
| Người hỏi | 3 | HĐ_145 – HĐ_147 |
| Người xử lý | 1 | HĐ_149 |
| Trạng thái | 6 | HĐ_153 – HĐ_158 |
| Tìm kiếm | 5 | HĐ_162 – HĐ_166 |
| Danh sách | 8 | HĐ_168 – HĐ_175 |
| Tìm kiếm | 2 | HĐ_178 – HĐ_179 |
| Danh sách | 2 | HĐ_181 – HĐ_182 |

**Chức năng 2. Xem chi tiết câu hỏi**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 6 | HĐ_187 – HĐ_192 |
| Button Quay lại [<--] | 1 | HĐ_195 |
| Droplist Trạng thái | 6 | HĐ_197 – HĐ_202 |
| Toggle switch Công khai | 12 | HĐ_204 – HĐ_215 |
| Droplist Người tiếp nhận | 4 | HĐ_217 – HĐ_220 |
| Giao diện | 1 | HĐ_223 |
| Textbox Họ và tên | 2 | HĐ_225 – HĐ_226 |
| Textbox Email | 2 | HĐ_228 – HĐ_229 |
| Giao diện thông tin câu hỏi | 3 | HĐ_231 – HĐ_233 |
| Textarea Câu trả lời | 4 | HĐ_235 – HĐ_238 |
| File Upload Control | 23 | HĐ_240 – HĐ_262 |
| Button Hủy | 2 | HĐ_264 – HĐ_265 |
| Giao diện | 1 | HĐ_268 |
| Textarea Câu trả lời | 5 | HĐ_270 – HĐ_274 |
| File Upload Control | 28 | HĐ_276 – HĐ_303 |
| Button Hủy | 2 | HĐ_305 – HĐ_306 |
| Button Xóa câu trả lời | 3 | HĐ_308 – HĐ_310 |
| Thành công | 2 | HĐ_313 – HĐ_314 |
| Không thành công | 5 | HĐ_316 – HĐ_320 |

**Chức năng 3. Sửa câu hỏi - Button [Sửa]**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 1 | HĐ_325 |
| Button Quay lại [<--] | 1 | HĐ_328 |
| Button Lưu | 2 | HĐ_330 – HĐ_331 |
| Textbox Email | 9 | HĐ_333 – HĐ_341 |
| Textbox Số điện thoại | 6 | HĐ_343 – HĐ_348 |
| Textbox Địa chỉ | 6 | HĐ_350 – HĐ_355 |
| Textbox CMND/Hộ chiếu | 7 | HĐ_357 – HĐ_363 |
| Textbox Tiêu đề | 10 | HĐ_365 – HĐ_374 |
| Droplist Chuyên mục hỏi đáp | 13 | HĐ_376 – HĐ_388 |
| Textarea Nội dung | 9 | HĐ_390 – HĐ_398 |
| Thành công | 2 | HĐ_401 – HĐ_402 |
| Không thành công | 3 | HĐ_404 – HĐ_406 |

**Chức năng 4. Trả lời câu hỏi - Button [Trả lời]**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 1 | HĐ_411 |
| Textbox Họ và tên | 2 | HĐ_414 – HĐ_415 |
| Textbox Email | 2 | HĐ_417 – HĐ_418 |
| Giao diện thông tin câu hỏi | 3 | HĐ_420 – HĐ_422 |
| Textarea Câu trả lời | 4 | HĐ_424 – HĐ_427 |
| File Upload Control | 27 | HĐ_429 – HĐ_455 |
| Button Hủy | 2 | HĐ_457 – HĐ_458 |
| Thành công | 2 | HĐ_461 – HĐ_462 |
| Không thành công | 3 | HĐ_464 – HĐ_466 |

**Chức năng 5. Xóa câu hỏi - Button [Xóa]**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 1 | HĐ_471 |
| Validate các trường dữ liệu | 2 | HĐ_473 – HĐ_474 |
| Xóa thành công | 3 | HĐ_477 – HĐ_479 |
| Xóa không thành công | 1 | HĐ_481 |
| 1. Kiểm tra XSS | 6 | HĐ_484 – HĐ_489 |
| 2. Kiểm tra SQL Injection - Select | 6 | HĐ_491 – HĐ_496 |

### Module Nhân sự


**Chức năng 1. Danh sách nhân sự**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 6 | NS_01 – NS_06 |
| Hiển thị grid Danh sách nhân sự | 2 | NS_08 – NS_09 |
| Kiểm tra phân trang | 20 | NS_11 – NS_30 |
| ComboBox Đơn vị | 11 | NS_33 – NS_43 |
| Textbox search Họ và tên | 6 | NS_45 – NS_50 |
| Droplist Trạng thái biên tập | 5 | NS_52 – NS_56 |
| Droplist Chuyên mục | 5 | NS_58 – NS_62 |
| Droplist Hiển thị | 5 | — |
| Droplist Sắp xếp theo | 5 | NS_70 – NS_74 |
| Button [Tìm kiếm] | 25 | NS_77 – NS_101 |
| Button [Tải lại] | 22 | NS_103 – NS_124 |
| Button [Xóa hàng loạt] | 4 | NS_126 – NS_129 |
| Button [Xuất excel] | 26 | NS_131 – NS_156 |
| Checkbox | 10 | NS_159 – NS_168 |
| STT | 1 | NS_170 |
| Toggle switch Công khai | 8 | NS_173 – NS_180 |
| Button Tin nổi bật | 7 | NS_182 – NS_188 |
| Button Tin tiêu điểm | 7 | NS_190 – NS_196 |
| Ảnh đại diện | 2 | NS_199 – NS_200 |
| Họ và tên | 2 | NS_202 – NS_203 |
| Chức vụ | 2 | NS_205 – NS_206 |
| Trạng thái | 7 | NS_209 – NS_214 |
| Chuyên mục | 2 | NS_216 – NS_217 |
| Số điện thoại | 1 | NS_219 |
| Tìm kiếm | 5 | NS_223 – NS_227 |
| Danh sách | 8 | NS_229 – NS_236 |
| Tìm kiếm | 2 | NS_239 – NS_240 |
| Danh sách | 2 | NS_242 – NS_243 |

**Chức năng 2. Thêm nhân sự**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 6 | NS_248 – NS_253 |
| Button Quay lại | 1 | NS_256 |
| Button Tạo nhân sự | 2 | NS_258 – NS_259 |
| Textbox Họ và tên | 10 | NS_261 – NS_270 |
| Droplist Chuyên mục | 13 | NS_272 – NS_284 |
| Textbox Học hàm, học vị | 7 | NS_286 – NS_292 |
| Textbox Chức vụ | 7 | NS_294 – NS_300 |
| Textbox Trình độ | 7 | NS_302 – NS_308 |
| Date picker Ngày tháng năm sinh | 9 | NS_310 – NS_318 |
| Droplist Giới tính | 5 | NS_320 – NS_324 |
| Textbox Email | 9 | NS_326 – NS_334 |
| Textbox Lĩnh vực công việc phụ trách | 7 | NS_336 – NS_342 |
| Textbox Số điện thoại | 10 | NS_344 – NS_353 |
| Textbox Thuộc về bộ phận | 7 | NS_355 – NS_361 |
| Textbox Địa chỉ | 7 | NS_363 – NS_369 |
| Droplist Từ khóa | 20 | NS_371 – NS_390 |
| CKeditor Tóm tắt | 38 | NS_392 – NS_429 |
| CKeditor Quá trình công tác | 38 | NS_431 – NS_468 |
| CKeditor Kinh nghiệm | 38 | NS_470 – NS_507 |
| CKeditor Thành tích | 38 | NS_509 – NS_546 |
| Đường dẫn đẹp | 12 | NS_548 – NS_559 |
| Upload Ảnh đại diện | 15 | NS_561 – NS_575 |
| Checkbox Tin nổi bật | 4 | NS_577 – NS_580 |
| Checkbox Tin tiêu điểm | 17 | NS_582 – NS_598 |
| NumbericUpdown Thứ tự | 9 | NS_600 – NS_608 |
| Textbox Đường dẫn Facebook | 7 | NS_610 – NS_616 |
| Textbox Đường dẫn Twitter | 7 | NS_618 – NS_624 |
| Textbox Đường dẫn LinkedIn | 7 | NS_626 – NS_632 |
| Textbox Đường dẫn Skype | 7 | NS_634 – NS_640 |
| Textbox Đường dẫn website | 7 | NS_642 – NS_648 |
| Textbox Tổng nhuận bút bài | 10 | NS_651 – NS_660 |
| Toggle switch Tự động tính tổng nhuận bút bài | 6 | NS_662 – NS_667 |
| Droplist Cộng tác viên | 11 | NS_669 – NS_679 |
| Droplist Vai trò | 11 | NS_681 – NS_691 |
| Numberic updown % nhận | 12 | NS_693 – NS_704 |
| Numberic updown Thưởng riêng | 10 | NS_706 – NS_715 |
| Button Xóa | 8 | NS_717 – NS_724 |
| Tổng từ danh sách | 12 | NS_726 – NS_737 |
| Button Thêm người nhận nhuận bút | 20 | NS_739 – NS_758 |
| Thành công | 1 | NS_761 |
| Không thành công | 2 | NS_763 – NS_764 |

**Chức năng 3. Xem nhân sự**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 5 | NS_769 – NS_773 |
| Trạng thái | 1 | NS_776 |
| Button Quay lại | 2 | NS_778 – NS_779 |
| Họ và tên | 2 | NS_781 – NS_782 |
| Hiển thị | 4 | NS_784 – NS_787 |
| Số điện thoại | 2 | NS_789 – NS_790 |
| Email | 2 | NS_792 – NS_793 |
| Bộ phận | 2 | NS_795 – NS_796 |
| Địa chỉ | 2 | NS_798 – NS_799 |
| Chuyên mục | 2 | NS_801 – NS_802 |
| Button Sửa | 2 | NS_804 – NS_805 |
| Thành công | 1 | NS_808 |
| Không thành công | 2 | NS_810 – NS_811 |

**Chức năng 4. Sửa nhân sự**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 9 | NS_816 – NS_824 |
| Button Quay lại | 1 | NS_827 |
| Button Cập nhật | 2 | NS_829 – NS_830 |
| Tạo mới | 2 | NS_833 – NS_834 |
| Lưu nháp | 3 | NS_836 – NS_838 |
| Biên tập nội dung | 7 | NS_840 – NS_846 |
| Biên tập kỹ thuật | 6 | NS_848 – NS_853 |
| Chờ xuất bản | 6 | NS_855 – NS_860 |
| Bị trả lại | 5 | NS_862 – NS_866 |
| Xuất bản | 3 | NS_868 – NS_870 |
| Gỡ bài | 2 | NS_872 – NS_873 |
| Hết hạn | 1 | NS_875 |
| Textbox Họ và tên | 10 | NS_877 – NS_886 |
| Droplist Chuyên mục | 13 | NS_888 – NS_900 |
| Textbox Học hàm, học vị | 7 | NS_902 – NS_908 |
| Textbox Chức vụ | 7 | NS_910 – NS_916 |
| Textbox Trình độ | 7 | NS_918 – NS_924 |
| Date picker Ngày tháng năm sinh | 9 | NS_926 – NS_934 |
| Droplist Giới tính | 5 | NS_936 – NS_940 |
| Textbox Email | 9 | NS_942 – NS_950 |
| Textbox Lĩnh vực công việc phụ trách | 7 | NS_952 – NS_958 |
| Textbox Số diện thoại | 10 | NS_960 – NS_969 |
| Textbox Thuộc về bộ phận | 7 | NS_971 – NS_977 |
| Textbox Địa chỉ | 7 | NS_979 – NS_985 |
| Droplist Từ khóa | 20 | NS_987 – NS_1006 |
| CKeditor Tóm tắt | 38 | NS_1008 – NS_1045 |
| CKeditor Quá trình công tác | 38 | NS_1047 – NS_1084 |
| CKeditor Kinh nghiệm | 38 | NS_1086 – NS_1123 |
| CKeditor Thành tích | 38 | NS_1125 – NS_1162 |
| Đường dẫn đẹp | 12 | NS_1164 – NS_1175 |
| Upload Ảnh đại diện | 15 | NS_1177 – NS_1191 |
| Checkbox Tin nổi bật | 4 | NS_1193 – NS_1196 |
| Checkbox Tin tiêu điểm | 4 | NS_1198 – NS_1201 |
| NumbericUpdown Thứ tự | 9 | NS_1203 – NS_1211 |
| Textbox Đường dẫn Facebook | 7 | NS_1213 – NS_1219 |
| Textbox Đường dẫn Twitter | 7 | NS_1221 – NS_1227 |
| Textbox Đường dẫn LinkedIn | 7 | NS_1229 – NS_1235 |
| Textbox Đường dẫn Skype | 7 | NS_1237 – NS_1243 |
| Textbox Đường dẫn website | 7 | NS_1245 – NS_1251 |
| Textbox Tổng nhuận bút bài | 10 | NS_1254 – NS_1263 |
| Toggle switch Tự động tính tổng nhuận bút bài | 6 | NS_1265 – NS_1270 |
| Droplist Cộng tác viên | 11 | NS_1272 – NS_1282 |
| Droplist Vai trò | 11 | NS_1284 – NS_1294 |
| Numberic updown % nhận | 12 | NS_1296 – NS_1307 |
| Numberic updown Thưởng riêng | 10 | NS_1309 – NS_1318 |
| Button Xóa | 8 | NS_1320 – NS_1327 |
| Tổng từ danh sách | 12 | NS_1329 – NS_1340 |
| Button Thêm người nhận nhuận bút | 20 | NS_1342 – NS_1361 |
| Thành công | 2 | NS_1364 – NS_1365 |
| Không thành công | 3 | NS_1367 – NS_1369 |

**Chức năng 5. Xóa nhân sự**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 2 | NS_1374 – NS_1375 |
| Validate các trường dữ liệu | 2 | NS_1377 – NS_1378 |
| Xóa thành công | 3 | NS_1381 – NS_1383 |
| Xóa không thành công | 1 | NS_1385 |

**Chức năng 7. Chuyển trạng thái**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| 1. Kiểm tra XSS | 6 | NS_1390 – NS_1395 |
| 2. Kiểm tra SQL Injection - Select | 6 | NS_1397 – NS_1402 |

### Module Tin tức


**Chức năng 1. Danh sách tin tức**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 6 | TT_01 – TT_06 |
| Hiển thị grid Danh sách tin tức | 2 | TT_08 – TT_09 |
| Kiểm tra phân trang | 20 | TT_11 – TT_30 |
| ComboBox Đơn vị | 11 | TT_33 – TT_43 |
| Textbox search Tiêu đề | 6 | TT_45 – TT_50 |
| Droplist Trạng thái biên tập | 5 | TT_52 – TT_56 |
| Droplist Hiển thị | 5 | TT_58 – TT_62 |
| Droplist Chuyên mục | 5 | TT_64 – TT_68 |
| Droplist Sắp xếp theo | 5 | TT_70 – TT_74 |
| Button [Tìm kiếm] | 25 | TT_77 – TT_101 |
| Button [Tải lại] | 22 | TT_103 – TT_124 |
| Button [Xóa hàng loạt] | 4 | TT_126 – TT_129 |
| Button [Xuất excel] | 26 | TT_131 – TT_156 |
| Checkbox | 10 | TT_159 – TT_168 |
| STT | 1 | TT_170 |
| Toggle switch Công khai | 8 | TT_173 – TT_180 |
| Button Tin nổi bật | 7 | TT_182 – TT_188 |
| Button Tin tiêu điểm | 7 | TT_190 – TT_196 |
| Ảnh đại diện | 2 | TT_199 – TT_200 |
| Tiêu đề | 2 | TT_202 – TT_203 |
| Nội dung | 2 | TT_205 – TT_206 |
| Trạng thái | 7 | TT_209 – TT_214 |
| Chuyên mục | 2 | TT_216 – TT_217 |
| Ngày xuất bản | 1 | TT_219 |
| Tìm kiếm | 5 | TT_223 – TT_227 |
| Danh sách | 8 | TT_229 – TT_236 |
| Tìm kiếm | 2 | TT_239 – TT_240 |
| Danh sách | 2 | TT_242 – TT_243 |

**Chức năng 2. Thêm tin tức**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 6 | TT_248 – TT_253 |
| Button Quay lại | 1 | TT_256 |
| Button Tạo mới | 2 | TT_258 – TT_259 |
| Textbox Tiêu đề | 10 | TT_261 – TT_270 |
| Droplist Chuyên mục | 13 | TT_272 – TT_284 |
| CKeditor Tóm tắt | 38 | TT_286 – TT_323 |
| CKeditor Nội dung | 38 | TT_325 – TT_362 |
| File Upload Control | 43 | TT_364 – TT_406 |
| Droplist Từ khóa | 20 | TT_408 – TT_427 |
| Multi-select Tin bài liên quan | 13 | TT_429 – TT_441 |
| Đường dẫn đẹp | 12 | TT_443 – TT_454 |
| Upload Ảnh đại diện | 15 | TT_456 – TT_470 |
| Checkbox Tin nổi bật | 4 | TT_472 – TT_475 |
| Checkbox Tin tiêu điểm | 4 | TT_477 – TT_480 |
| Droplist Trạng thái hiển thị | 5 | TT_482 – TT_486 |
| Checkbox Bài viết yêu cầu đăng nhập | 4 | TT_488 – TT_491 |
| Date picker Ngày ghim | 9 | TT_493 – TT_501 |
| Date picker Ngày xuất bản | 9 | TT_503 – TT_511 |
| Textbox Nguồn/Tác giả | 23 | TT_513 – TT_535 |
| Checkbox Cho phép bình luận | 4 | TT_537 – TT_540 |
| Textbox Tổng nhuận bút bài | 10 | TT_543 – TT_552 |
| Toggle switch Tự động tính tổng nhuận bút bài | 6 | TT_554 – TT_559 |
| Droplist Cộng tác viên | 11 | TT_561 – TT_571 |
| Droplist Vai trò | 11 | TT_573 – TT_583 |
| Numberic updown % nhận | 12 | TT_585 – TT_596 |
| Numberic updown Thưởng riêng | 10 | TT_598 – TT_607 |
| Button Xóa | 8 | TT_609 – TT_616 |
| Tổng từ danh sách | 12 | TT_618 – TT_629 |
| Button Thêm người nhận nhuận bút | 20 | TT_631 – TT_650 |
| Thành công | 1 | TT_653 |
| Không thành công | 2 | TT_655 – TT_656 |

**Chức năng 3. Xem tin tức**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 5 | TT_661 – TT_665 |
| Trạng thái | 1 | TT_668 |
| Button Quay lại | 2 | TT_670 – TT_671 |
| Tiêu đề | 2 | TT_673 – TT_674 |
| Hiển thị | 2 | TT_676 – TT_677 |
| Tin nổi bật | 2 | TT_679 – TT_680 |
| Tin tiêu điểm | 2 | TT_682 – TT_683 |
| Đồng bộ | 2 | TT_685 – TT_686 |
| Yêu cầu đăng nhập | 2 | TT_688 – TT_689 |
| Ngày ghim | 2 | TT_691 – TT_692 |
| Ngày xuất bản | 2 | TT_694 – TT_695 |
| Ngày hết hạn | 2 | TT_697 – TT_698 |
| Nguồn/ tác giả | 2 | TT_700 – TT_701 |
| Chuyên mục | 2 | TT_703 – TT_704 |
| Chuyên mục | 2 | TT_706 – TT_707 |
| Tóm tắt | 1 | TT_709 |
| Nội dung | 1 | TT_711 |
| Button Sửa | 2 | TT_713 – TT_714 |
| Thành công | 1 | TT_717 |
| Không thành công | 2 | TT_719 – TT_720 |

**Chức năng 4. Sửa tin tức**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 5 | TT_725 – TT_729 |
| Button Quay lại | 1 | TT_732 |
| Button Cập nhật | 2 | TT_734 – TT_735 |
| Tạo mới | 2 | TT_738 – TT_739 |
| Lưu nháp | 3 | TT_741 – TT_743 |
| Biên tập nội dung | 7 | TT_745 – TT_751 |
| Biên tập kỹ thuật | 6 | TT_753 – TT_758 |
| Chờ xuất bản | 6 | TT_760 – TT_765 |
| Bị trả lại | 5 | TT_767 – TT_771 |
| Xuất bản | 3 | TT_773 – TT_775 |
| Gỡ bài | 2 | TT_777 – TT_778 |
| Hết hạn | 1 | TT_780 |
| Textbox Tiêu đề | 10 | TT_782 – TT_791 |
| Droplist Chuyên mục | 13 | TT_793 – TT_805 |
| CKeditor Tóm tắt | 39 | TT_807 – TT_845 |
| CKeditor Nội dung | 38 | TT_847 – TT_884 |
| File Upload Control | 44 | TT_886 – TT_929 |
| Multi-select Tin bài liên quan | 13 | TT_931 – TT_943 |
| Đường dẫn đẹp | 12 | TT_945 – TT_956 |
| Upload Ảnh đại diện | 15 | TT_958 – TT_972 |
| Checkbox Tin nổi bật | 4 | TT_974 – TT_977 |
| Checkbox Tin tiêu điểm | 4 | TT_979 – TT_982 |
| Checkbox Đồng bộ tin tức | 4 | TT_984 – TT_987 |
| Droplist Trạng thái hiển thị | 5 | TT_989 – TT_993 |
| Checkbox Bài viết yêu cầu đăng nhập | 4 | TT_995 – TT_998 |
| Date picker Ngày ghim | 9 | TT_1000 – TT_1008 |
| Date picker Ngày xuất bản | 9 | TT_1010 – TT_1018 |
| Date picker Ngày hết hạn | 9 | TT_1020 – TT_1028 |
| Textbox Nguồn/Tác giả | 23 | TT_1030 – TT_1052 |
| Checkbox Cho phép bình luận | 4 | TT_1054 – TT_1057 |
| Textbox Tổng nhuận bút bài | 10 | TT_1060 – TT_1069 |
| Toggle switch Tự động tính tổng nhuận bút bài | 6 | TT_1071 – TT_1076 |
| Droplist Cộng tác viên | 11 | TT_1078 – TT_1088 |
| Droplist Vai trò | 11 | TT_1090 – TT_1100 |
| Numberic updown % nhận | 12 | TT_1102 – TT_1113 |
| Numberic updown Thưởng riêng | 10 | TT_1115 – TT_1124 |
| Button Xóa | 8 | TT_1126 – TT_1133 |
| Tổng từ danh sách | 12 | TT_1135 – TT_1146 |
| Button Thêm người nhận nhuận bút | 20 | TT_1148 – TT_1167 |
| Thành công | 2 | TT_1170 – TT_1171 |
| Không thành công | 3 | TT_1173 – TT_1175 |

**Chức năng 5. Xóa tin tức**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 2 | TT_1180 – TT_1181 |
| Validate các trường dữ liệu | 2 | TT_1183 – TT_1184 |
| Xóa thành công | 3 | TT_1187 – TT_1189 |
| Xóa không thành công | 1 | TT_1191 |

**Chức năng 7. Chuyển trạng thái**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| 1. Kiểm tra XSS | 6 | TT_1196 – TT_1201 |
| 2. Kiểm tra SQL Injection - Select | 6 | TT_1203 – TT_1208 |

### Module Văn bản pháp quy


**Chức năng 1. Danh sách văn bản**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 6 | VBPQ_01 – VBPQ_06 |
| Hiển thị grid Danh sách văn bản | 2 | VBPQ_08 – VBPQ_09 |
| Kiểm tra phân trang | 20 | VBPQ_11 – VBPQ_30 |
| ComboBox Đơn vị | 11 | VBPQ_33 – VBPQ_43 |
| Textbox search Tiêu đề | 6 | VBPQ_45 – VBPQ_50 |
| Droplist Trạng thái biên tập | 5 | VBPQ_52 – VBPQ_56 |
| Droplist Chuyên mục | 5 | VBPQ_58 – VBPQ_62 |
| Droplist Cơ quan ban hành | 5 | VBPQ_64 – VBPQ_68 |
| Droplist Hiển thị | 5 | VBPQ_70 – VBPQ_74 |
| Droplist Sắp xếp theo | 5 | VBPQ_76 – VBPQ_80 |
| Button [Tìm kiếm] | 25 | VBPQ_83 – VBPQ_107 |
| Button [Tải lại] | 22 | VBPQ_109 – VBPQ_130 |
| Button [Xóa hàng loạt] | 4 | VBPQ_132 – VBPQ_135 |
| Button [Xuất excel] | 26 | VBPQ_137 – VBPQ_162 |
| Checkbox | 10 | VBPQ_165 – VBPQ_174 |
| STT | 1 | VBPQ_176 |
| Toggle switch Công khai | 8 | VBPQ_179 – VBPQ_186 |
| Button Tin nổi bật | 7 | VBPQ_188 – VBPQ_194 |
| Button Tin tiêu điểm | 7 | VBPQ_196 – VBPQ_202 |
| Tiêu đề | 2 | VBPQ_205 – VBPQ_206 |
| Số hiệu | 2 | VBPQ_208 – VBPQ_209 |
| Trạng thái | 7 | VBPQ_211 – VBPQ_217 |
| Danh mục | 2 | VBPQ_219 – VBPQ_220 |
| Ngày ban hành | 1 | VBPQ_222 |
| Tìm kiếm | 5 | VBPQ_226 – VBPQ_230 |
| Danh sách | 8 | VBPQ_232 – VBPQ_239 |
| Tìm kiếm | 2 | VBPQ_242 – VBPQ_243 |
| Danh sách | 2 | VBPQ_245 – VBPQ_246 |

**Chức năng 2. Thêm văn bản**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 6 | VBPQ_251 – VBPQ_256 |
| Button Quay lại | 1 | VBPQ_259 |
| Button Tạo mới | 2 | VBPQ_261 – VBPQ_262 |
| Textbox Tiêu đề | 10 | VBPQ_264 – VBPQ_273 |
| Droplist Danh mục | 13 | VBPQ_275 – VBPQ_287 |
| Textbox Số hiệu | 7 | VBPQ_289 – VBPQ_295 |
| Droplist Người ký | 35 | VBPQ_321 – VBPQ_332 |
| Droplist Lĩnh vực | 12 | VBPQ_334 – VBPQ_345 |
| Textbox Phạm vi | 7 | VBPQ_347 – VBPQ_353 |
| Droplist Cơ quan ban hành | 12 | VBPQ_355 – VBPQ_366 |
| Droplist Loại văn bản | 12 | VBPQ_368 – VBPQ_379 |
| Textarea Nơi nhận | 5 | VBPQ_381 – VBPQ_385 |
| CKeditor Tóm tắt | 38 | VBPQ_387 – VBPQ_424 |
| File đính kèm | 40 | VBPQ_426 – VBPQ_465 |
| Droplist Từ khóa | 20 | VBPQ_467 – VBPQ_486 |
| Multi-select Văn bản liên quan | 13 | VBPQ_488 – VBPQ_500 |
| Đường dẫn đẹp | 12 | VBPQ_502 – VBPQ_513 |
| Checkbox Tin nổi bật | 4 | VBPQ_515 – VBPQ_518 |
| Checkbox Tin tiêu điểm | 4 | VBPQ_520 – VBPQ_523 |
| Droplist Trạng thái | 9 | VBPQ_525 – VBPQ_533 |
| Checkbox Bài viết yêu cầu đăng nhập | 4 | VBPQ_535 – VBPQ_538 |
| Date picker Ngày ghim | 9 | VBPQ_540 – VBPQ_548 |
| Date picker Ngày xuất bản | 9 | VBPQ_550 – VBPQ_558 |
| Date picker Ngày ban hành văn bản | 9 | VBPQ_560 – VBPQ_568 |
| Date picker Ngày hiệu lực văn bản | 9 | VBPQ_570 – VBPQ_578 |
| Textbox Tổng nhuận bút bài | 10 | VBPQ_581 – VBPQ_590 |
| Toggle switch Tự động tính tổng nhuận bút bài | 6 | VBPQ_592 – VBPQ_597 |
| Droplist Cộng tác viên | 11 | VBPQ_599 – VBPQ_609 |
| Droplist Vai trò | 11 | VBPQ_611 – VBPQ_621 |
| Numberic updown % nhận | 12 | VBPQ_623 – VBPQ_634 |
| Numberic updown Thưởng riêng | 10 | VBPQ_636 – VBPQ_645 |
| Button Xóa | 8 | VBPQ_647 – VBPQ_654 |
| Tổng từ danh sách | 12 | VBPQ_656 – VBPQ_667 |
| Button Thêm người nhận nhuận bút | 20 | VBPQ_669 – VBPQ_688 |
| Checkbox Hết hiệu lực | 4 | VBPQ_690 – VBPQ_693 |
| Thành công | 1 | VBPQ_696 |
| Không thành công | 2 | VBPQ_698 – VBPQ_699 |

**Chức năng 3. Xem văn bản**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 5 | VBPQ_704 – VBPQ_708 |
| Trạng thái | 1 | VBPQ_711 |
| Button Quay lại | 2 | VBPQ_713 – VBPQ_714 |
| Tiêu đề | 2 | VBPQ_716 – VBPQ_717 |
| Số hiệu | 2 | VBPQ_719 – VBPQ_720 |
| Hiển thị | 2 | VBPQ_722 – VBPQ_723 |
| Tin nổi bật | 2 | VBPQ_725 – VBPQ_726 |
| Tin tiêu điểm | 2 | VBPQ_728 – VBPQ_729 |
| Hết hiệu lực | 4 | VBPQ_731 – VBPQ_734 |
| Ngày ghim | 2 | VBPQ_736 – VBPQ_737 |
| Ngày ban hành | 2 | VBPQ_739 – VBPQ_740 |
| Ngày hiệu lực | 2 | VBPQ_742 – VBPQ_743 |
| Ngày xuất bản | 4 | VBPQ_745 – VBPQ_748 |
| Phạm vi | 2 | VBPQ_750 – VBPQ_751 |
| Nơi nhận | 2 | VBPQ_753 – VBPQ_754 |
| Mô tả | 1 | VBPQ_756 |
| Nội dung | 1 | VBPQ_758 |
| Button Sửa | 2 | VBPQ_760 – VBPQ_761 |
| Thành công | 1 | VBPQ_764 |
| Không thành công | 2 | VBPQ_766 – VBPQ_767 |

**Chức năng 4. Sửa văn bản**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 6 | VBPQ_772 – VBPQ_777 |
| Button Quay lại | 1 | VBPQ_780 |
| Button Cập nhật | 2 | VBPQ_782 – VBPQ_783 |
| Tạo mới | 2 | VBPQ_786 – VBPQ_787 |
| Lưu nháp | 3 | VBPQ_789 – VBPQ_791 |
| Biên tập nội dung | 7 | VBPQ_793 – VBPQ_799 |
| Biên tập kỹ thuật | 6 | VBPQ_801 – VBPQ_806 |
| Chờ xuất bản | 6 | VBPQ_808 – VBPQ_813 |
| Bị trả lại | 5 | VBPQ_815 – VBPQ_819 |
| Xuất bản | 3 | VBPQ_821 – VBPQ_823 |
| Gỡ bài | 2 | VBPQ_825 – VBPQ_826 |
| Hết hạn | 1 | VBPQ_828 |
| Textbox Tiêu đề | 10 | VBPQ_830 – VBPQ_839 |
| Droplist Danh mục | 13 | VBPQ_841 – VBPQ_853 |
| Textbox Số hiệu | 7 | VBPQ_855 – VBPQ_861 |
| Droplist Người ký | 12 | VBPQ_863 – VBPQ_874 |
| Droplist Lĩnh vực | 12 | VBPQ_876 – VBPQ_887 |
| Textbox Phạm vi | 7 | VBPQ_889 – VBPQ_895 |
| Droplist Cơ quan ban hành | 12 | VBPQ_897 – VBPQ_908 |
| Droplist Loại văn bản | 12 | VBPQ_910 – VBPQ_921 |
| Textarea Nơi nhận | 5 | VBPQ_923 – VBPQ_927 |
| CKeditor Tóm tắt | 38 | VBPQ_929 – VBPQ_966 |
| File Upload Control | 43 | VBPQ_968 – VBPQ_1010 |
| Droplist Từ khóa | 20 | VBPQ_1012 – VBPQ_1031 |
| Multi-select Văn bản liên quan | 13 | VBPQ_1033 – VBPQ_1045 |
| Đường dẫn đẹp | 12 | VBPQ_1047 – VBPQ_1058 |
| Checkbox Tin nổi bật | 4 | VBPQ_1060 – VBPQ_1063 |
| Checkbox Tin tiêu điểm | 4 | VBPQ_1065 – VBPQ_1068 |
| Droplist Trạng thái | 9 | VBPQ_1070 – VBPQ_1078 |
| Checkbox Bài viết yêu cầu đăng nhập | 4 | VBPQ_1080 – VBPQ_1083 |
| Date picker Ngày ghim | 9 | VBPQ_1085 – VBPQ_1093 |
| Date picker Ngày xuất bản | 9 | VBPQ_1095 – VBPQ_1103 |
| Date picker Ngày ban hành văn bản | 9 | VBPQ_1105 – VBPQ_1113 |
| Date picker Ngày hiệu lực văn bản | 9 | — |
| Textbox Tổng nhuận bút bài | 10 | VBPQ_1126 – VBPQ_1135 |
| Toggle switch Tự động tính tổng nhuận bút bài | 6 | VBPQ_1137 – VBPQ_1142 |
| Droplist Cộng tác viên | 11 | VBPQ_1144 – VBPQ_1154 |
| Droplist Vai trò | 11 | VBPQ_1156 – VBPQ_1166 |
| Numberic updown % nhận | 12 | VBPQ_1168 – VBPQ_1179 |
| Numberic updown Thưởng riêng | 10 | VBPQ_1181 – VBPQ_1190 |
| Button Xóa | 8 | VBPQ_1192 – VBPQ_1199 |
| Tổng từ danh sách | 12 | VBPQ_1201 – VBPQ_1212 |
| Button Thêm người nhận nhuận bút | 20 | VBPQ_1214 – VBPQ_1233 |
| Checkbox Hết hiệu lực | 4 | VBPQ_1235 – VBPQ_1238 |
| Thành công | 2 | VBPQ_1241 – VBPQ_1242 |
| Không thành công | 3 | VBPQ_1244 – VBPQ_1246 |

**Chức năng 5. Xóa văn bản**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| Giao diện chung | 2 | VBPQ_1251 – VBPQ_1252 |
| Validate các trường dữ liệu | 2 | VBPQ_1254 – VBPQ_1255 |
| Xóa thành công | 3 | VBPQ_1258 – VBPQ_1260 |
| Xóa không thành công | 1 | VBPQ_1262 |

**Chức năng 7. Chuyển trạng thái**

| Khối / control | Số case | Mã đầu – cuối |
|---|---:|---|
| 1. Kiểm tra XSS | 6 | VBPQ_1267 – VBPQ_1272 |
| 2. Kiểm tra SQL Injection - Select | 6 | VBPQ_1274 – VBPQ_1279 |

