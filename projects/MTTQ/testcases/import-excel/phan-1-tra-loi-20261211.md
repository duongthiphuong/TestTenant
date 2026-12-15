# Trả lời câu hỏi làm rõ — Import hồ sơ từ Excel

- Dự án: MTTQ / Lắng nghe dân nói, Cao Bằng
- Ngày ghi: 2026-12-11
- Nguồn câu hỏi: Phần 1, đối chiếu bản mẫu tải ngày 2026-12-11
- Người trả lời: người dùng, trong phiên thiết kế test import
- Trạng thái: đề xuất kiểm thử. Chưa phải quyết định nghiệp vụ đã chốt với BA/Dev. Không ghi vào `decisions.md`.

Quy ước dùng khi viết kịch bản và testcase:

- Mục ghi **đề xuất** là oracle tạm. Kết quả mong đợi phải ghi «theo đề xuất câu n».
- Mục ghi **[CHỐT]** chỉ ghi nhận hành vi thực tế, chưa chấm đạt/không đạt.
- Mục ghi **quan sát** chỉ ghi nhận, chưa chấm đạt/không đạt.
- Đổi một đề xuất thì đổi kết quả mong đợi của cả nhóm case gắn đề xuất đó.

## Bảng trả lời

| Câu | Nội dung dùng để thiết kế | Cách chấm |
|---|---|---|
| 1 | Server được đề xuất bắt buộc đúng 6 cột F, G, I, K, L, S. Ô chỉ có dấu cách, Tab, xuống dòng hoặc NBSP được coi là trống sau khi trim. Test từng cột một. | Đề xuất. Người dùng yêu cầu test từng cột rồi để dev xác nhận. |
| 2 | Đề xuất lưu dòng hợp lệ và báo rõ dòng lỗi. Nhóm case phải viết sao cho đổi một giả định thì đổi được kết quả mong đợi của cả nhóm. | Đề xuất, chưa có bằng chứng trong file. |
| 3 | Chuỗi đầy đủ trong dropdown phải được nhận. Năm biến thể của LV00: `LV00`, `Chưa phân loại`, `CHƯA PHÂN LOẠI`, `chưa phân loại`, `LV00 - Chưa phân loại` có dấu cách thừa. Mỗi biến thể một testcase. LV04 và LV14 chứa `,` và `;` trong tên, không được tách nhầm. | Chuỗi đầy đủ: đề xuất pass. Năm biến thể: kết quả mong đợi `[CHỐT]`. |
| 4 | Mức tối thiểu đề xuất: không phân biệt hoa/thường và trim đầu/cuối. Thiếu dấu tiếng Việt nên từ chối, không đoán. | Đề xuất. Hành vi thực tế `[CHỐT]`. |
| 5 | `;` được nhận. `;` có dấu cách quanh được nhận sau trim. `,` và `\|` bị coi là sai. Không dùng `,` vì nhiều tên đơn vị và lĩnh vực chứa dấu phẩy. | Đề xuất. |
| 6 | Bảng quyết định cho «Đã giải quyết tại xã/phường»: thiếu từng cột N, O, P; thiếu từng cặp; thiếu cả ba. Case ngược: trạng thái chưa giải quyết nhưng có N/O/P. | Kết quả mong đợi đều `[CHỐT]`. |
| 7 | QA chốt 15/12/2026 (`decisions.md` D-37): cột T bắt buộc khi tình trạng «Đã giải quyết tại xã/phường» hoặc «Đã giao sở/ngành». Các tình trạng khác được để trống T; hệ thống gán theo cấp/địa bàn. CreateManual ghi cùng luật. | Đã chốt. Case để trống T với hai tình trạng bắt buộc thì từ chối. Case để trống T với tình trạng khác thì nhận, ghi nhận đơn vị hệ thống gán. |
| 8 | Case «dữ liệu sau import» chờ bảng BA 8 dòng: `tt_code`, bước workflow, đơn vị đang giữ, trạng thái trên danh sách, trường bắt buộc thêm, hiện Dashboard hay không. | Chờ BA. Không tự điền bảng. |
| 9 | P nhỏ hơn I là lỗi. Ngày tiếp nhận ở tương lai nên từ chối. «Hôm nay» tính theo giờ máy chủ. | Đề xuất. P ở tương lai: `[CHỐT]`. |
| 10 | Bắt buộc nhận `YYYY-MM-DD` và ô kiểu Date thật. `DD/MM/YYYY` dạng text nên nhận. Case `03/04/2026` phải xác định đọc là 3 tháng 4 hay 4 tháng 3. | Đề xuất cho các định dạng đã nêu. Số nguyên General `46000`: `[CHỐT]`. Cách đọc `03/04/2026`: ghi nhận thực tế. |
| 11 | Ba phương án còn mở: (a) tên + SĐT + ngày tiếp nhận; (b) tên + nội dung kiến nghị; (c) không kiểm tra, tạo mới mọi dòng. | Import lại cùng file: quan sát, chưa chấm. |
| 12 | Nhóm trùng lặp gắn `Q-MTTQ-107` ở trạng thái Blocked/Pending. Chỉ ghi nhận kết quả. | Không chấm. |
| 13 | Không có giới hạn độ dài đã công bố. Đo các mốc 255, 256, 500, 1000, 2000, 4000, 4001, 32767. Dùng chuỗi tiếng Việt có dấu và emoji. Giới hạn chắc chắn duy nhất là 32.767 ký tự mỗi ô của Excel. | Chỉ ghi độ dài đo được. Không chấm đạt/không đạt theo mốc đo. |
| 14 | Ô trống của điện thoại và email phải pass vì hai cột không bắt buộc. Đề xuất điện thoại: 10 số, đầu số 03/05/07/08/09. Thêm case ô Number làm mất số 0 đầu: `0912345678` thành `912345678`. | Đề xuất cho 10 số và đầu số đã nêu. `+84`, `84`, dấu cách, nhiều số, số bàn 11 số: `[CHỐT]`. |
| 15 | Đề xuất dùng số dòng Excel thực. Header là dòng 1, dữ liệu đầu là dòng 2. STT chỉ phụ. Dòng trống tính riêng là bỏ qua. Tổng = thành công + lỗi + bỏ qua. Case D _ D phải xem lỗi có báo «dòng 4» hay «dòng 3». | Đề xuất. Cách báo dòng lỗi thực tế: `[CHỐT]`. |
| 16 | Kỳ vọng đề xuất: báo đủ mọi lỗi của mọi dòng. Nếu giới hạn hiển thị thì ghi «còn x lỗi khác». File lỗi tải về là mong muốn thêm. | Đề xuất. Hành vi thực tế `[CHỐT]`. |
| 17 | Đề xuất mặc định chặn, hoặc ép J bằng đơn vị của tài khoản. Case: tài khoản Phường Thục Phán import dòng có J = Phường Nùng Trí Cao, và dòng để trống J. | Đề xuất. Hành vi thực tế `[CHỐT]`. |
| 18 | Test «Có» ở ba trạng thái NEW, RESOLVED_XA, SUBMITTED_CENTRAL, rồi kiểm tra Dashboard. Test Q để trống để xem giá trị mặc định. Đây là rủi ro lộ hồ sơ chưa duyệt. | `[CHỐT]`. |
| 19 | Đề xuất STT chỉ để người đọc, không ảnh hưởng kết quả. Test STT trùng, chữ, 0, âm, rỗng. | Đề xuất. Nếu hệ thống lưu hoặc từ chối: `[CHỐT]`. |
| 20 | 1000 dòng phải pass theo đề xuất. 1001 dòng trở lên có thể đọc hết hoặc báo vượt giới hạn. Không được bỏ dòng mà không báo. Bỏ dòng im lặng là lỗi nghiêm trọng. | Đề xuất cho 1000 dòng và cấm bỏ dòng im lặng. Cách xử lý trên 1000 dòng: quan sát, trừ khi bỏ dòng im lặng. |
| 21 | Nếu F là bắt buộc, file cũ thiếu cột F phải bị từ chối, nêu tên cột thiếu và hướng dẫn tải template mới. Test thêm: đưa nguyên sheet `TinhHuong_Mau` vào chỗ import. | Đề xuất từ chối khi thiếu F. Tương thích ngược: `[CHỐT]`. |
| 22 | Nguồn đúng là danh mục trong hệ thống, không phải sheet `DanhMuc` trong file. Nếu hệ thống UAT có «a - a» và «aaa - aaa» thì giá trị đó được nhận. Không dùng hai giá trị này làm dữ liệu pass trong báo cáo. Sửa sheet `DanhMuc`, thêm giá trị giả, rồi import: hệ thống phải từ chối giá trị giả. Template phát hành production không được chứa «a - a». | Đề xuất. Hai dòng rác trên UAT cần ghi nhận để dọn trước khi phát hành. |
| 23 | Đề xuất không tự bỏ hậu tố « Cao Bằng», nên báo lỗi. Nếu hệ thống có alias thì alias không được map nhầm. «Sở Tài nguyên và Môi trường Cao Bằng» không có tên tương ứng trong danh mục. | Đề xuất. Hành vi thực tế `[CHỐT]`. |
| 24 | Dòng đã sửa trên lưới xem trước phải được kiểm tra lại. Case: sửa ô bắt buộc thành rỗng rồi lưu; sửa ngày sai rồi lưu; xóa dòng rồi lưu, dòng đó không được lưu và tổng số bản ghi đúng; lưu hai lần liên tiếp. | Đề xuất. |
| 25 | Đề xuất: người tạo là tài khoản đăng nhập; thời điểm tạo là giờ máy chủ, không lấy từ file; ngày tiếp nhận lấy từ file; có log import gồm tên file, số dòng, kết quả, người, thời điểm. | Đề xuất. Hành vi thực tế `[CHỐT]`. |
| 26 | Chưa chốt 200 MB là 200 × 1024 × 1024 byte hay 200.000.000 byte. Test quanh từng cách hiểu: nhỏ hơn 1 byte, đúng giới hạn, lớn hơn 1 byte. Quá giới hạn phải có thông báo rõ. Giới hạn proxy/web server phải khớp giới hạn ứng dụng. | Quan sát quanh cả hai cách hiểu cho đến khi đơn vị được chốt. Không chọn một cách để chấm. |
| 27 | Đề xuất lưu nguyên văn dạng text. Hiển thị không được thực thi. Khi xuất ra Excel phải escape. File test tạo bằng script, ghi dạng chuỗi. Test thêm ô công thức thật, ví dụ `=1+1`. | Đề xuất lưu nguyên văn. Hệ thống đọc giá trị đã tính hay chuỗi công thức: `[CHỐT]`. |
| 28 | Đề xuất ngày tiếp nhận là ngày lịch theo Asia/Ho_Chi_Minh, không đổi múi giờ. Test `00:00`, `00:30`, `23:30`, `23:59:59`, và serial có phần thập phân. | Đề xuất. |

## Điểm cần giữ khi viết case

Gợi ý trong file mẫu ghi: «Gõ đúng tên trên sheet DanhMuc. Nhiều giá trị cách ; hoặc |. Ví dụ: Công nhân; Nông dân.» Dấu `|` nằm trong nội dung ô gợi ý của file, không chỉ là ký tự escape của bảng. Đề xuất câu 5 vẫn coi `|` là sai. Case dùng `|` phải ghi rõ đang theo đề xuất câu 5, và ghi nhận nếu hệ thống nhận `|` theo gợi ý trên file.

Câu 8 chưa có bảng của BA. Case đối chiếu bước xử lý, đơn vị đang giữ và trạng thái trên danh sách phải để trống kết quả mong đợi nghiệp vụ, ghi «chờ bảng BA câu 8».
