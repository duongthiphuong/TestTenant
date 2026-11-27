/**
 * Áp quyết định D-31 / D-32 / D-33 / D-36 (decisions.md, 2026-10-12 → 2026-10-13) lên chữ trong test case — sửa GIA TĂNG (K-06).
 *
 * Các câu hỏi đã được chốt không còn là «[PENDING Q&A …]»: marker và câu «không chấm cho tới khi … trả lời»
 * được thay bằng kỳ vọng đã chốt. Bản gốc trong tc-data/*.js giữ nguyên (lịch sử); chữ ra file Excel đi qua `apply()`.
 *
 * Dòng bảng: mã câu | quyết định | quy chuẩn | loại | kỳ vọng ngắn
 *   cham  = có kỳ vọng chấm được (FAIL khi vi phạm)
 *   ghi   = quy chuẩn không cho ra con số/đáp án → ghi nhận hành vi thật, không chấm
 *   ngoai = ngoài phạm vi đợt này
 */
const TABLE = `
51|D-31|R-1|cham|chữ thông báo lấy theo chữ UI quan sát («[Observed KS]»); lệch spec cũ ghi «Spec mismatch»; chính tả sai vẫn FAIL (D-29)
69|D-31|R-1|cham|chữ thông báo lấy theo chữ UI quan sát; chưa quan sát thì chép lúc chạy; chính tả sai vẫn FAIL
87|D-31|R-1|cham|chữ thông báo lấy theo chữ UI quan sát; lệch spec cũ ghi «Spec mismatch»
107|D-31|R-1|cham|chữ thông báo lấy theo chữ UI quan sát; chưa quan sát thì chép lúc chạy
173|D-31|R-1|cham|chữ thông báo lấy theo chữ UI quan sát; chính tả sai FAIL, khác câu spec chỉ ghi nhận
68|D-31|R-2|cham|Esc / click ngoài / X như nút Đóng: chưa nhập thì đóng ngay, đã nhập thì hỏi xác nhận; đóng rồi mở lại là form trống
92|D-31|R-2|cham|đóng / Esc khi nhập dở: hỏi xác nhận, đồng ý thì bỏ dữ liệu, không tự lưu nháp
55|D-31|R-3|cham|F5 về trạng thái mặc định (mất tìm kiếm, lọc, đóng popup)
74|D-31|R-3|cham|bấm Làm mới tải lại dữ liệu và bỏ check
75|D-31|R-3|cham|«Tất cả» chỉ áp trang hiện tại; chuyển trang không giữ check
72|D-31|R-4|ghi|cỡ trang / mức cỡ trang / sắp xếp mặc định ghi số đo; chấm tổng bản ghi đúng, không trùng sót giữa các trang
76|D-31|R-4|cham|tìm không phân biệt HOA/thường; phân biệt dấu chỉ ghi nhận
77|D-31|R-4|ghi|độ dài tối đa từ khóa theo maxlength của ô, ghi số đo
103|D-31|R-4|ghi|sắp xếp / cỡ trang mặc định ghi số đo; «Đến trang» sai không lỗi 5xx và về trang hợp lệ; từ khóa được cắt khoảng trắng
57|D-31|R-5|cham|UI cắt theo maxlength; API/biên vượt báo lỗi 4xx, không cắt im lặng, không 5xx
61|D-31|R-5|ghi|ảnh đại diện: không có ngưỡng, ghi số đo; chấm không 5xx
85|D-31|R-5|cham|emoji lưu và hiển thị nguyên; xuống dòng/tab ở ô một dòng bị chặn hoặc chuẩn hóa thành khoảng trắng, không vỡ giao diện
104|D-31|R-5|ghi|giới hạn DB/API không tài liệu: ghi số đo; FAIL chỉ khi 5xx hoặc mất dữ liệu im lặng
117|D-31|R-5|ghi|giới hạn DB/API không tài liệu: ghi số đo; FAIL chỉ khi 5xx hoặc mất dữ liệu im lặng
131|D-31|R-5|cham|N = maxlength quan sát chấp nhận, N+1 bị chặn/báo lỗi; không có maxlength thì ghi số đo
135|D-31|R-5|cham|HTML/«<script>» lưu dạng text và escape khi hiển thị (báo lỗi cũng chấp nhận); FAIL chỉ khi script chạy
168|D-31|R-5|cham|UI cắt theo maxlength 256 khi dán; API vượt 256 báo lỗi 4xx, không cắt im lặng
196|D-31|R-5|cham|tiêu đề email: HTML lưu text/escape, vượt giới hạn báo lỗi 4xx không 5xx
58|D-31|R-6|cham|vĩ độ [-90, 90], kinh độ [-180, 180], ngoài khoảng báo lỗi; số chữ số thập phân ghi số đo
60|D-31|R-6|cham|SĐT Việt Nam 10 số bắt đầu 0 (hoặc +84 và 9 số), có chữ báo lỗi; email không phân biệt HOA/thường; họ tên toàn số, unique SĐT ghi nhận
62|D-31|R-6|cham|ngày sinh dd/MM/yyyy, chặn ngày tương lai, nhập sai báo lỗi
56|D-31|R-7|cham|«Xóa đã chọn» lẫn bản ghi bị chặn: xóa phần được phép, báo rõ phần bị chặn
63|D-31|R-7|cham|xóa bản ghi đang được tham chiếu thì chặn kèm thông báo nêu rõ
64|D-31|R-7|cham|bản ghi «Không hoạt động» không xuất hiện ở ô chọn mới, nơi đã dùng giữ nguyên
73|D-31|R-7|cham|tên bản ghi đã xóa không tính trùng
79|D-31|R-7|cham|phòng «Không hoạt động» không hiện ở ô Địa điểm chọn mới
81|D-31|R-7|cham|hai người cùng sửa: không ghi đè im lặng (báo xung đột); ghi đè im lặng thì ghi nhận
83|D-31|R-7|cham|sửa tên phòng thì nơi đã gán hiện tên mới
230|D-31|R-8|cham|sai tên và sai mật khẩu ra cùng một thông báo; Việt hóa hay giữ chữ mặc định chỉ ghi nhận
231|D-31|R-8|cham|quên mật khẩu với email không tồn tại ra thông báo trung tính như email có thật
232|D-31|R-8|cham|đăng nhập từ URL bảo vệ về đúng trang yêu cầu; returnUrl ngoài miền bị chặn; đã đăng nhập mở trang login về Trang chủ
233|D-31|R-8|cham|Remember me tick giữ sau khi đóng trình duyệt; cho nhiều phiên; đăng xuất không cần hộp xác nhận; tab khác bị đẩy ra ở request kế tiếp
235|D-31|R-8|cham|tên đăng nhập cắt khoảng trắng, không phân biệt HOA/thường, đăng nhập được bằng email; mật khẩu phân biệt HOA/thường, cho dán
236|D-31|R-8|cham|đăng xuất xóa token khỏi storage và server thu hồi ngay: gọi API bằng token cũ phải 401
254|D-31|R-8|ghi|đổi quyền giữa chừng: ghi thời điểm có hiệu lực, không chấm
256|D-31|R-9|cham|chưa đăng nhập 401, thiếu quyền 403, thân lỗi không lộ chi tiết nội bộ
130|D-31|R-10|ghi|số tệp mỗi lần / tổng lô ghi số đo
177|D-31|R-10|cham|50 MB = 50 × 1024² byte; định dạng theo danh sách UI quan sát
213|D-31|R-10|cham|tên thư mục/tệp cấm \ / : * ? " < > |, cắt khoảng trắng, trùng không phân biệt HOA/thường, tối đa 255 ký tự
228|D-31|R-10|ngoai|không chạy case dò đường dẫn (.., A/B) trên môi trường dùng chung
242|D-31|R-11|cham|nhãn Hôm nay · Tháng · Tuần · Ngày, giờ 24h, ngày dd/MM/yyyy, tuần bắt đầu Chủ nhật (quan sát)
243|D-31|R-11|ghi|màu sự kiện theo 4 mục chú thích; tình huống ủy quyền ghi nhận
246|D-31|R-11|cham|lịch cá nhân chỉ đọc: không tạo / kéo thả / kéo giãn / phím Delete
238|D-31|R-12|cham|huy hiệu = số chưa đọc, trần 99+, mới nhất lên đầu, bấm thì đánh dấu đã đọc và đi tới đối tượng
266|D-31|R-12|cham|đo theo hiệu N1−N0, không dọn thông báo tài khoản QA
184|D-31|R-13|cham|chưa xác nhận tham gia thì ẩn nút chạy/biểu quyết; hiện nút rồi cảnh báo ghi «Spec mismatch»
185|D-31|R-13|ghi|hành động không hoàn tác nên có hộp xác nhận; thiếu thì ghi nhận, không FAIL
152|D-31|R-14|cham|Tham gia → Vắng mặt: Tham gia −1, Vắng mặt +1 (MHQT_41 ngược logic ghi «Spec mismatch»)
70|D-31|R-15|ghi|trình duyệt Chrome/Edge/Firefox bản mới nhất, chấm desktop ≥ 1366 px; mobile/tablet và WCAG ghi nhận
248|D-31|R-15|ngoai|Nhắn tin chưa phát triển
249|D-31|R-15|ngoai|Nhắn tin chưa phát triển
251|D-31|R-15|ngoai|Nhắn tin chưa phát triển
262|D-31|R-15|ngoai|Nhắn tin chưa phát triển
263|D-31|R-15|ngoai|Nhóm trò chuyện chưa phát triển
267|D-31|R-15|ngoai|Nhắn tin chưa phát triển (toast «Tính năng đang phát triển»)
17|D-31|R-16|cham|quan_ly duyệt / từ chối / công bố được khi có quyền Duyệt phiên họp (D-24)
18|D-31|R-16|cham|nhánh permission /scheduler đã hết; chặn thật là L-02
19|D-31|R-16|cham|Ủy quyền chỉ có ở màn chờ phiên, không có menu Ủy quyền toàn cục
21|D-31|R-16|ghi|phạm vi i18n gộp vào Q-HKG-46; header không có control EN/VI
44|D-31|R-16|cham|phòng họp không còn trường «Sức chứa»
50|D-31|R-16|cham|«Tạo văn bản kết luận» nằm trong phạm vi test (D-19)
142|D-31|R-16|cham|form phiên chỉ có tìm theo tên chủ đề, không có tìm theo tên tài liệu/nhóm
148|D-31|R-16|cham|iMeeting có cấp Chủ đề và Nhóm tài liệu
261|D-31|R-16|cham|meetingId trên URL /admin/meetings/scheduler = id phiên của API meeting-config
106|D-32|—|cham|chỉ phiên Công bố hủy được (deletes 403 → cancel-request-publish → deletes); phiên Hoàn thành không xóa được: giữ tiền tố QA-AUTOTEST, báo «không dọn được do hệ thống», không ghi CLEANUP_FAILED
94|D-32|—|cham|chu_tri và quan_ly thấy cả danh sách phiên; thu_ky 3; thanh_vien/ho_tro 0 dòng ở danh sách (xem ở lịch cá nhân) — hành vi quan sát là đúng
98|D-32|—|cham|nhãn theo UI (Từ chối / Hoàn thành) coi tương đương «Bị từ chối» / «Đã diễn ra»; sau Từ chối sửa và Gửi duyệt lại được; lý do từ chối bắt buộc, độ dài ghi số đo
42|D-32|—|cham|coi build đã có fix L-01/L-02/L-03; kết quả lượt chạy cho biết lỗi còn lặp lại không (không truy commit)
59|D-33|R-17|cham|sơ đồ phòng: một ảnh, chọn ảnh mới thay ảnh cũ; kiểm nội dung thật, 50 MB = 50 × 1024²
129|D-33|R-17|cham|đuôi ngoài danh sách cho phép (exe, php, js, html) bị chặn; danh sách đuôi theo popup quan sát, mâu thuẫn spec ghi «Spec mismatch»
132|D-33|R-17|cham|kiểm nội dung thật không tin Content-Type (exe đổi đuôi bị chặn), tệp 0 byte chặn, tệp hỏng không 5xx; quét virus ghi nhận
137|D-33|R-17|cham|trùng tên không ghi đè im lặng: giữ cả hai (cùng tên hoặc thêm hậu tố) đều chấp nhận, ghi nhận cách làm
189|D-33|R-17|cham|đuôi giấy mời theo danh sách UI quan sát; đuôi thực thi bị chặn
194|D-33|R-17|ghi|tệp 45–50 MB: ghi thời gian mở, không chấm
212|D-33|R-17|cham|đuôi theo danh sách UI quan sát, 0 byte chặn, kiểm nội dung thật; số tệp / tổng lô ghi số đo
221|D-33|R-17|cham|một ảnh sơ đồ mỗi phòng, chọn ảnh mới thì thay ảnh cũ
234|D-33|R-18|cham|không có tự đăng ký; có trang đăng ký thì ghi nhận
258|D-33|R-18|cham|tài khoản vô hiệu ra thông báo chung như sai mật khẩu và phiên đang có bị thu hồi
264|D-33|R-18|cham|API tra cứu phải đăng nhập (401); lộ SĐT / email / ngày sinh là FAIL
188|D-33|R-19|ghi|nhãn tiếng Anh của trình soạn ghi nhận, không FAIL
191|D-33|R-19|cham|tên giấy mời theo R-5 (maxlength, 4xx khi vượt, HTML lưu text)
192|D-33|R-19|cham|sửa rồi Đóng khi chưa Lưu thì hỏi xác nhận (R-2)
193|D-33|R-19|ghi|ghi nhận hành vi lưu comment / chỉnh sửa toàn màn hình
195|D-33|R-19|ghi|thứ tự Tab theo chuẩn web (trái → phải, trên → dưới); spec ngược ghi «Spec mismatch»
197|D-33|R-19|ghi|ghi nhận định dạng trình soạn email
198|D-33|R-19|ghi|form phiên chỉ có công tắc «Gửi Email», cấu hình SMS ghi «chưa có»
209|D-33|R-19|ghi|định dạng mặc định trình soạn ghi nhận
220|D-33|R-19|cham|«Cập nhật thông tin» chỉ điền 5 trường BMTPH_53, ngày giờ dd/MM/yyyy HH:mm
214|D-33|R-20|cham|xóa thư mục còn tệp: cảnh báo rồi xóa cả; thùng rác ghi nhận
215|D-33|R-20|cham|tải nhiều tệp/thư mục nén .zip; nhấp đúp thư mục là vào trong, tệp là xem/tải
216|D-33|R-20|cham|hai thư mục gốc không đổi tên / không xóa; F5 theo R-3
217|D-33|R-20|cham|tìm kiếm theo R-4 (không phân biệt HOA/thường, cắt khoảng trắng, ký tự đặc biệt là ký tự thường)
219|D-33|R-20|ghi|di chuyển / sao chép tệp: ghi nhận UI có hay không
126|D-33|R-21|cham|phiên Đã kết thúc: được thêm thành phần (D-103)
128|D-33|R-21|cham|phiên Hoàn thành: được thêm diễn biến (D-103)
163|D-33|R-21|cham|phiên Đã kết thúc: tài liệu chỉ xem/tải, ghi chú không sửa
65|D-33|R-22|ghi|giới hạn Mô tả ghi số đo
71|D-33|R-22|cham|mặc định khi thêm theo UI quan sát (Trạng thái «Hoạt động», Giới tính Nam)
78|D-33|R-22|cham|khoảng trắng đặc biệt (NBSP) cắt như khoảng trắng thường; ký tự rộng bằng 0 ghi nhận
82|D-33|R-22|cham|mã phòng duy nhất, không phân biệt HOA/thường, dạng theo quan sát
84|D-33|R-22|cham|«Nhận lịch qua Email» khi không có email: bỏ qua, không lỗi
86|D-33|R-22|cham|lọc theo cột đúng cột, không phân biệt HOA/thường
90|D-33|R-22|cham|mặc định form phiên theo UI quan sát; cấm ngày quá khứ; dd/MM/yyyy
91|D-33|R-22|cham|Gửi Email Bật thì Tiêu đề email bắt buộc, thiếu thì chặn Lưu (đúng thiết kế)
114|D-33|R-22|cham|lý do từ chối phát biểu bắt buộc, cắt khoảng trắng
119|D-33|R-22|cham|Báo vắng lại khi đã Vắng mặt: không đổi, không lỗi
124|D-33|R-22|cham|giờ kết thúc phải sau giờ bắt đầu và sau hiện tại
125|D-33|R-22|cham|giờ kết thúc 00:00 là đầu ngày hợp lệ; phiên qua ngày hợp lệ
153|D-33|R-22|cham|lý do toàn khoảng trắng coi như rỗng: báo lỗi bắt buộc
156|D-33|R-22|cham|nội dung ghi chú bắt buộc, rỗng thì nút Gửi mờ hoặc báo lỗi
157|D-33|R-22|ghi|ô tiêu đề ghi chú: ghi nhận có/không và độ dài
166|D-33|R-22|ghi|ô «Lọc theo thành phần chuẩn bị»: ghi nhận danh sách thực tế
169|D-33|R-22|cham|trùng tiêu đề so không phân biệt HOA/thường, cắt khoảng trắng (R-4)
170|D-33|R-22|ghi|giới hạn nội dung phiếu ghi số đo
171|D-33|R-22|cham|phiếu cần ít nhất một vấn đề: xóa vấn đề cuối bị chặn
175|D-33|R-22|ghi|thời gian biểu quyết tính bằng phút, ghi nhận giới hạn
260|D-33|R-22|cham|một người có hai phiên Công bố chồng giờ: cho phép, không chặn
133|D-33|R-23|cham|ngày hết hạn sớm nhất là hôm nay; hết hạn tính hết ngày 23:59:59
134|D-33|R-23|ghi|thông báo về tài liệu: chữ theo R-1, ghi nhận kênh và thời điểm
138|D-33|R-23|cham|xóa chủ đề đang có tài liệu: chặn kèm thông báo (R-7)
144|D-33|R-23|cham|nhóm tài liệu: Hủy popup không báo lỗi, tên nhóm bắt buộc
145|D-33|R-23|cham|tài liệu chọn từ thư viện cá nhân là bản sao độc lập, xóa gốc không ảnh hưởng
149|D-33|R-23|cham|Duyệt/Từ chối hàng loạt chỉ áp dòng đã tick của trang hiện tại; không tick thì nút mờ hoặc báo, không lỗi
154|D-33|R-23|cham|«Đồng bộ thành phần» chép một lần tại lúc bấm
172|D-33|R-23|cham|phiếu tạo từ mẫu là bản sao độc lập
204|D-33|R-23|cham|«Đồng bộ từ phiên họp» ở sơ đồ chép một lần tại lúc bấm
16|D-33|R-24|cham|thấy control «Chỉ định phát biểu» thì chấm theo TPTD_63–68, không thấy thì Blocked như đã ghi
20|D-33|R-24|cham|thông báo mời đi tới đối tượng của nó (phiên)
47|D-33|R-24|ghi|Mẫu phiếu bỏ trạng thái kích hoạt theo UI, ghi «Spec mismatch»
113|D-33|R-24|ghi|vị trí Chỉnh sửa thời gian, nút bàn tay: ghi nhận UI
139|D-33|R-24|cham|chữ tab Tài liệu theo UI quan sát (R-1)
140|D-33|R-24|ghi|hàng spec bỏ trống kỳ vọng: ghi nhận hành vi thật
155|D-33|R-24|ghi|popup Thêm/Sửa tài liệu dùng chung hay không: ghi nhận
159|D-33|R-24|ghi|Thêm nhóm tài liệu cá nhân: ghi nhận popup hay tự đặt tên
165|D-33|R-24|cham|Tài liệu cá nhân ở tab «Cá nhân» của panel Tài liệu (không có icon riêng), ghi «Spec mismatch» TLCN_2
183|D-33|R-24|ghi|ngăn kéo «Chọn từ danh sách phiếu»: ghi nhận tiêu chí liệt kê
199|D-33|R-24|ghi|nút «Quản lý phòng họp» mở form Thêm mới trống: ghi «Spec mismatch»
200|D-33|R-24|cham|ô tìm trong popup sơ đồ theo tên, theo R-4
201|D-33|R-24|ghi|phòng chưa có ảnh: ghi hành vi thật khi Xác nhận / Lưu
205|D-33|R-24|ghi|kéo-thả sơ đồ: ghi có/không
222|D-33|R-24|ghi|nút «Quản lý phòng họp» hiện cho vai trò vào được màn Phòng họp; ghi nhận
223|D-33|R-24|cham|nhãn vai trò theo README §2
227|D-33|R-24|cham|tài khoản test được dùng Thư viện cá nhân của chính mình (dữ liệu QA-AUTOTEST, dọn sau case)
229|D-33|R-24|cham|admin_A không xem Thư viện cá nhân của người khác; lộ dữ liệu là FAIL
237|D-33|R-24|ghi|trang chủ /admin: chấm cấu trúc, số liệu ghi nhận
239|D-33|R-24|ghi|mục «Tải ứng dụng»: ghi nhận
240|D-33|R-24|ghi|menu người dùng: ghi nhận
259|D-33|R-24|ghi|menu trái của quan_ly: ghi nhận
46|D-33|R-25|ngoai|header iMeeting không có control chuyển EN/VI hay Sáng/Tối
48|D-33|R-25|cham|phiên Đang diễn ra không có Hủy (chỉ hủy được phiên Công bố)
52|D-36|R-26|cham|Chủ trì mặc định chỉ 1 người (LPH_59 Pass); UI cho chọn nhiều ghi «Spec mismatch»
53|D-36|R-26|ghi|«Người tham gia» mặc định có gồm đơn vị hay không: ghi hành vi thật khi tạo phiên
54|D-36|R-26|cham|vai chỉ-xem: popup Xem, mọi trường disable (LPH_91 Pass); chưa có tài khoản vai này thì ghi nhận
67|D-36|R-26|cham|không đủ quyền → /auth/unauthorized hoặc 403; trang trắng / 5xx là FAIL; nút Thêm mới theo quyền được cấp
80|D-36|R-27|cham|một người không giữ hai vai trong thành phần (Note Ủy quyền); Thư ký loại trừ Chủ trì (CHNND_60)
88|D-36|R-27|cham|Thư ký không bắt buộc (D-64), được chọn nhiều (D-104), loại trừ Chủ trì; Chủ trì tối đa 1 (D-72)
89|D-36|R-27|cham|Giấy mời bắt buộc; lỗi «Vui lòng chọn giấy mời cho phiên họp» (CHNND_158 Pass); UI thiếu dấu * ghi «Spec mismatch»
93|D-36|R-27|ghi|ai tạo được phiên theo quyền được cấp; quan_ly tạo được hay không ghi theo quyền thật
255|D-36|R-27|ghi|nhiều vai trong phiên: quyền là hợp các vai; tự duyệt tài liệu của mình ghi nhận
95|D-36|R-28|cham|bắt đầu trước giờ bị chặn «Không thể bắt đầu phiên họp ngoài khung thời gian đã cấu hình…» (DHPH_23 Pass); quá giờ chưa Kết thúc ghi nhận; lệch UI ghi «Spec mismatch»
96|D-36|R-28|cham|phiên Đang diễn ra: không đổi Địa điểm và trạng thái; còn trống thì kéo dài không duyệt lại; trùng phòng cảnh báo rồi Gửi duyệt (DHPH_30–31)
97|D-36|R-28|cham|phiên Công bố: đổi thời gian / địa điểm phải duyệt lại, đổi thứ khác mà giữ hai thứ đó thì không (CHNND_164); thông báo lại khi đổi địa điểm / thời gian / nội dung / giấy mời
99|D-36|R-28|cham|Hủy chỉ phiên Công bố, nhập lý do, thông báo mọi thành phần; Bản nháp / Chờ duyệt / Từ chối / Đã hủy xóa thẳng
101|D-36|R-28|cham|trùng phòng cùng giờ: cảnh báo «Thời gian của phiên họp trùng…»; timeline phòng không có trên UI thì ghi nhận
116|D-36|R-28|cham|gia hạn trùng phòng: Gửi duyệt cho QL lịch đơn vị, phiên vẫn Đang diễn ra; tới giờ cũ chưa duyệt thì kết thúc theo giờ cũ (DHPH_30–31)
102|D-36|R-29|cham|giờ nội dung mặc định = giờ phiên; tổng ≤ phiên, vượt báo đỏ; đổi giờ phiên thì giờ nội dung dời theo; Đồng bộ ở chi tiết nội dung mặc định Bật
109|D-36|R-30|ghi|kênh thông báo cho người nhận ủy quyền chưa được mời: ghi nhận (chuông theo R-12)
110|D-36|R-30|cham|đại diện đơn vị = QL lịch đơn vị (D-26); tên nút theo UI; đăng ký phát biểu thay đơn vị do thành viên được chọn tham dự thực hiện
111|D-36|R-30|ghi|nhãn trạng thái theo 4 nhãn chú thích lịch; nhãn sau Báo vắng / khi chờ người nhận ghi nhận
112|D-36|R-30|cham|đã ủy quyền thì không Báo vắng; Xác nhận tham gia / Báo vắng hủy ủy quyền (MTT_33, 36 Pass); Lưu khi chưa chọn người bị chặn; đã Tham gia không nhận được ủy quyền
115|D-36|R-30|cham|phiên Đã hủy / Hoàn thành khóa mọi nút (R-21); Đang diễn ra còn «Tham gia phiên họp», còn lại ghi nhận
118|D-36|R-30|ghi|bộ đếm khi mời cả đơn vị lẫn cá nhân thuộc đơn vị: ghi số đo, không chấm
120|D-36|R-30|ghi|phiên Chờ duyệt mở màn chờ: ghi hành vi thật
121|D-36|R-30|cham|người được ủy quyền được ủy quyền tiếp (Note 18.09, MTT_6); ma trận dòng 6 thiếu cột ghi «Spec mismatch»
122|D-36|R-30|cham|trạng thái đơn vị theo người đại diện (Note 20.11); MTT_54 ghi «Spec mismatch»
123|D-36|R-30|ghi|cá nhân ủy quyền cho đơn vị cũng được mời là hợp lệ; cách hiển thị ghi nhận
265|D-36|R-30|cham|«Ủy quyền cá nhân» (ma trận) cùng chức năng nút «Ủy quyền thay mặt»
127|D-36|R-31|cham|Chủ trì và Thư ký Thêm / Sửa / Xóa mọi diễn biến, không giới hạn «của mình» (DBPH_2 Pass)
136|D-36|R-32|cham|chủ đề bật Tự động duyệt: tài liệu không qua người duyệt chung, ô người duyệt chủ đề bị khóa (TLPH_47 Pass); phần còn lại ghi nhận
141|D-36|R-32|ghi|công tắc «Chuẩn bị tài liệu sau khi công bố» Bật: chặn bằng cách nào ghi nhận; kết quả không thêm được là chấm
143|D-36|R-32|cham|Duyệt / Từ chối / Hủy duyệt do Chủ trì, Thư ký, Người duyệt; chuyển trạng thái ngoài luồng ghi nhận
150|D-36|R-32|cham|tài liệu Bị từ chối: người tải + Chủ trì / Thư ký / Người duyệt thấy (ma trận dòng 24, 43)
151|D-36|R-32|ghi|«Bản nháp» / «Thu hồi» không có trên bộ đếm panel: ghi «Spec mismatch»
158|D-36|R-32|cham|Hỗ trợ không thêm tài liệu phiên (ma trận dòng 16, 28, 39); TPTDt_117 ghi «Spec mismatch»
160|D-36|R-32|cham|Thu hồi tài liệu Chờ duyệt do chính chủ (TLCN_139–142 Pass); thu hồi tài liệu Đã duyệt do Chủ trì / Thư ký hủy duyệt; gửi lại sau từ chối ghi nhận
161|D-36|R-32|cham|xóa tài liệu cá nhân chỉ khi chưa gửi hoặc đã thu hồi (TLCN_144, 148 Pass; README §4.2)
162|D-36|R-32|ghi|chủ trì xóa tài liệu thành viên khỏi phiên: ghi trạng thái hiển thị và việc gửi lại
164|D-36|R-32|cham|người chuẩn bị chỉ thao tác tài liệu được giao (TLPH_4 Pass); thành viên khác thêm vào tài liệu cá nhân, tài liệu phiên chờ duyệt
49|D-36|R-33|cham|người duyệt / chuẩn bị tài liệu thấy phiên trên Lịch họp cá nhân (UC lịch họp); không thấy là Potential Failure → analyze-failure
146|D-36|R-33|cham|nút Quản trị khi hover lịch cho chủ trì / thư ký / quản trị được gán (Note 20.11); người duyệt / chuẩn bị vào từ thông báo hoặc danh sách phiên (Note 04.10)
147|D-36|R-33|cham|Bản nháp / Chờ duyệt không mở panel Quản trị (MHQT_1); Đã hủy / Hoàn thành chỉ đọc (R-21)
252|D-36|R-33|cham|«Người quản trị cuộc họp» = vai trò hệ «Quản trị phiên họp» (D-35)
167|D-36|R-34|cham|quyền phiếu gán qua vai trò; QA seed vai trò QA-AUTOTEST chia quyền lẻ như D-35
176|D-36|R-34|ghi|định dạng thời điểm kết thúc theo placeholder DD/MM/YYYY HH:mm; thời lượng tính từ lúc Chạy; biên ghi nhận
178|D-36|R-34|cham|«Người điều hành» = «Người theo dõi» (QLPLYK_74); Hỗ trợ không biểu quyết nên không vào mẫu số
179|D-36|R-34|ghi|sửa phiếu Đang biểu quyết: chỉ phần UI mở (Lưu / Hủy), còn lại ghi nhận
180|D-36|R-34|cham|nút trên dòng phiếu theo QLPLYK_6; lệch ghi «Spec mismatch»
181|D-105|R-34|cham|phiếu/phiên mời ĐV: người được cử biểu quyết; cử 2 → 2 phiếu (D-105 E22). Không còn «chỉ đại diện/QL lịch 1 phiếu thay ĐV». Seed đơn vị QA + trưởng + phân công
186|D-36|R-34|cham|công tắc xem thông tin biểu quyết Tắt: điều hành không xem chi tiết (QLPLYK_108 Pass); % và làm tròn theo UI
187|D-36|R-34|ghi|Báo vắng sau khi đã gửi phiếu: ghi nhận
202|D-36|R-35|ghi|sau khi lưu sơ đồ: gỡ thành phần / đổi địa điểm / xóa ảnh: ghi hành vi thật, FAIL chỉ khi 5xx hoặc mất dữ liệu
203|D-36|R-35|ghi|hiển thị thành phần đã ủy quyền trong sơ đồ: ghi hành vi thật
206|D-36|R-35|cham|Kết luận tạo / sửa / xóa khi phiên Đang diễn ra; sau kết thúc chỉ xem (R-21); phiên bị hủy thì chặn
207|D-36|R-35|ghi|biểu mẫu kết luận lấy ở menu Biểu mẫu; toast «Không thể tải danh sách biểu mẫu» là Potential Failure → analyze-failure
208|D-36|R-35|cham|Chủ trì và Thư ký sửa / xóa mọi kết luận (ma trận dòng 77–79); Hỗ trợ xem được kết luận
224|D-36|R-35|ghi|văn bản kết luận sau Lưu: nơi hiện, bắt buộc tên, định dạng tải, mục Biểu quyết: ghi hành vi thật
225|D-36|R-35|ghi|mẫu văn bản lấy gì từ phiên: ghi hành vi thật (KL_40)
226|D-36|R-35|ghi|người tham gia xem kết luận ở đâu, có thời gian thực không: ghi hành vi thật
210|D-36|R-36|cham|«Đưa vào thư viện chung» là bản sao; nút Duyệt / Hủy duyệt hiện cho vai không có quyền là Potential Failure → analyze-failure
211|D-36|R-36|cham|Thư viện dùng chung: sửa / xóa tệp người khác chỉ người đưa vào và quản trị
218|D-36|R-36|ghi|«Chia sẻ tài liệu»: ghi hành vi thật khi chạy, không chấm
241|D-36|R-37|cham|Lịch cá nhân hiện phiên Công bố / Đang diễn ra / Hoàn thành mà người đó có tên, mỗi phiên 1 sự kiện; Đã hủy hiện nhãn «Đã hủy»; Bản nháp / Chờ duyệt / Từ chối không hiện
244|D-36|R-37|cham|Lịch họp đơn vị: phiên mời đơn vị đó; QL đơn vị cha không thấy lịch đơn vị con; chọn nhiều đơn vị chưa làm (Note 20.11) ghi nhận
245|D-36|R-37|cham|QL lịch đơn vị: nhiều người / nhiều đơn vị đều được; thêm trùng bị chặn; bắt buộc chọn người; chỉ thêm / gỡ
247|D-36|R-38|cham|«Gọi hỗ trợ» do mọi người tham dự trừ Hỗ trợ; Hỗ trợ thực hiện hỗ trợ; Nhắn tin theo R-15
250|D-36|R-38|ghi|bốn tab = Chưa xử lý → Đang xử lý → Đã hoàn thành + Tất cả; đổi ngược / ghi chú / xóa: ghi nhận
253|D-36|R-38|cham|quyền Hỗ trợ trong phòng chấm theo giao hai nguồn: FAIL chỉ khi có quyền ngoài cả hai (biểu quyết, thêm tài liệu, tạo / sửa phiên); chỗ lệch ghi nhận
268|D-36|R-38|ghi|ai tạo yêu cầu hỗ trợ và từ nút nào: mọi người tham dự trừ Hỗ trợ; vòng đời chi tiết ghi nhận
269|D-36|R-38|cham|Hỗ trợ phải vào được phòng (ma trận màn chờ dòng 7); không vào được là Potential Failure → analyze-failure
270|D-36|R-38|cham|Hỗ trợ phải vào được phòng (ma trận màn chờ dòng 7); không vào được là Potential Failure → analyze-failure
257|D-36|R-39|cham|danh bạ chỉ trả id, tên; không lộ SĐT / email (R-18)
22|D-36|R-40|cham|thông báo (mail / in-app) theo R-12, chữ theo R-1
25|D-36|R-40|ghi|chỉ có công tắc «Gửi Email»; cấu hình SMS ghi «chưa có»
26|D-36|R-40|cham|ngưỡng tải lên 50 × 1024² byte (R-10)
37|D-36|R-40|ghi|sửa sơ đồ khi phiên Đang diễn ra: ghi hành vi thật
39|D-36|R-40|ghi|hết phiên đăng nhập: ghi số đo, không tự đặt ngưỡng
40|D-36|R-40|ghi|khóa tài khoản sau N lần sai: ghi số đo, không chạy dò mật khẩu trên môi trường dùng chung
45|D-36|R-40|ngoai|màn quản trị cũ không còn trên menu: ngoài phạm vi (R-15); Biểu mẫu nay ở /admin/dynamic-forms, Tải ứng dụng ở /admin/download-app
108|D-38|—|cham|danh sách nhận ủy quyền chỉ hiển thị tài khoản cùng đơn vị với người ủy quyền và chưa được mời vào phiên; không suy rộng sang đơn vị nhận ủy quyền
182|D-39|—|cham|phiên Công bố cho phép chạy phiếu trước kể cả khi nội dung chưa diễn ra; phiên kết thúc thì phiếu vẫn tiếp tục chạy; khi hủy phiên nếu phiếu đang chạy thì hiển thị cảnh báo với 2 hướng (bỏ qua chỉ hủy phiên họp, hoặc đi đến màn phiếu để chọn dừng phiếu)
`;

const MAP = new Map();
for (const line of TABLE.trim().split('\n')) {
  const [n, d, r, kind, ...kv] = line.split('|');
  MAP.set('Q-HKG-' + n, { d, r, kind, kv: kv.join('|').trim() });
}

const tag = (e) => (e.r === '—' ? e.d : e.d + ' ' + e.r);
const KET = {
  cham: (q, e) => `chấm theo kỳ vọng đã chốt (${tag(e)}): ${e.kv}`,
  ghi: (q, e) => `ghi nhận hành vi thật vào evidence, không chấm (${tag(e)}: ${e.kv})`,
  ngoai: (q, e) => `NGOÀI PHẠM VI đợt này, ghi Not test (${tag(e)}: ${e.kv})`,
};

function apply(text) {
  if (typeof text !== 'string' || !text.includes('Q-HKG-')) return text;
  let s = text;
  // 0) marker gộp nhiều mã «[PENDING Q&A Q-A · Q-B] … chép nguyên văn vào evidence, chưa chấm» — đóng khi MỌI mã đã chốt
  s = s.replace(/\[PENDING Q&A (Q-HKG-\d+(?: · Q-HKG-\d+)+)\]([\s\S]*?)chép nguyên văn vào evidence, chưa chấm/g, (m, qs, mid) => {
    const list = qs.split(' · ');
    if (!list.every((q) => MAP.has(q))) return m;
    const e = MAP.get(list[0]);
    return `[Đã chốt ${list.map((q) => q + ' ' + tag(MAP.get(q))).join(' · ')}]${mid}${KET[e.kind](list[0], e)}`;
  });
  // 1) marker PENDING
  s = s.replace(/\[PENDING Q&A (Q-HKG-\d+)\]/g, (m, q) => (MAP.has(q) ? `[Đã chốt ${tag(MAP.get(q))} · ${q}]` : m));
  // 2) cụm «không chấm / chưa chấm … cho tới khi Q được trả lời»
  s = s.replace(/(?:chép nguyên văn hành vi quan sát được vào evidence, không chấm Pass\/Fail|chép nguyên văn vào evidence, chưa chấm|không chấm Pass\/Fail|chưa chấm)(,)? cho tới khi (Q-HKG-\d+) (?:được trả lời|được chốt)/g,
    (m, _c, q) => (MAP.has(q) ? KET[MAP.get(q).kind](q, MAP.get(q)) : m));
  // 3) còn sót «cho tới khi Q được trả lời»
  s = s.replace(/cho tới khi (Q-HKG-\d+) (?:được trả lời|được chốt)/g,
    (m, q) => (MAP.has(q) ? `— đã chốt: ${KET[MAP.get(q).kind](q, MAP.get(q))}` : m));
  // 4) mã trần còn lại: gắn dấu đã chốt (không đụng mã trong marker vừa tạo)
  s = s.replace(/(?<!· )(Q-HKG-\d+)(?![\]\d])(?! \(đã chốt)/g, (m, q) => (MAP.has(q) ? `${q} (đã chốt ${tag(MAP.get(q))})` : m));
  return s;
}

module.exports = { apply, MAP, tag };
