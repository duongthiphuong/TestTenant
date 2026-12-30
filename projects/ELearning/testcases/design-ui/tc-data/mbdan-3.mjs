// Checklist chung nền tảng app mobile (người dân + cán bộ): chạy MỘT lần, không lặp theo màn
import { S, T } from './mbdan-lib.mjs';

const P = ['App đã cài trên điện thoại thật; chạy một lần, dùng chung cho app người dân và cán bộ', 'Màn nêu trong bước là màn đại diện; lỗi ở màn khác thì ghi tên màn'];
// Case gửi dữ liệu thật lên máy chủ: phải mang tiền tố và có bước dọn
const GUI = ['Khoảng trắng đầu cuối được cắt', 'Emoji và ký tự đặc biệt', 'Thẻ HTML/script hiển thị dạng chữ', 'Bấm nút gửi hai lần liên tiếp'];
/** g: nhóm; rows: [tên, meta, file, thao tác, kỳ vọng] */
const RESP_UIM = {
  'Máy rộng 360: không tràn ngang': 'Viewport',
  'Máy rộng 390–430: bố cục đúng': 'Viewport',
  'Máy tính bảng': 'Viewport',
  'Xoay ngang màn thường': 'Orientation',
  'Android: phiên bản thấp nhất được hỗ trợ': 'Mobile Platform',
  'iOS: chạy luồng chính': 'Mobile Platform',
};
function G(g, rows, pre = []) {
  S('UIM', `Chung app › ${g}`, '', [...P, ...pre]);
  for (const [ten, meta, file, act, exp] of rows) {
    const o = { file: `MB-${file}` };
    if (GUI.includes(ten)) o.data = 'Dữ liệu gửi đi đặt tên «QA-AUTOTEST {id} <RUN_ID>»';
    if (ten.startsWith('Thẻ HTML')) o.pre = ['Chỉ chạy khi gọi tên lane security; chưa gọi → Not test'];
    if (RESP_UIM[ten]) o.pre = [...(o.pre || []), `[Responsive] Category: ${RESP_UIM[ten]} · Tier: Mandatory · Access Type: Native App · không có máy thật → Blocked`];
    T(ten, meta, [`${act} => ${exp}`], o);
  }
}

G('[CL] Giao diện', [
  ['Bố cục các màn đối chiếu design', 'P2 CL OUT', 'TrangChu', 'So lần lượt các màn với design', 'Thứ tự khối, căn lề, khoảng cách theo design; không xô lệch, đè chữ'],
  ['Font, cỡ chữ, màu nhất quán', 'P3 CL OUT', 'CaNhan', 'So tiêu đề, chữ thường, chữ phụ giữa 5 màn', 'Cùng cấp chữ cùng font, cỡ, màu'],
  ['Tiêu đề màn đúng và không bị cắt', 'P2 CL OUT', 'LichSuHocTap', 'Mở các màn có đầu trang', 'Tiêu đề đúng màn, đủ chữ, không đè nút Quay lại / loa'],
  ['Icon và nhãn đi cùng đúng ý nghĩa', 'P3 CL OUT', 'CaNhan', 'Xem icon ở menu, nút, thanh điều hướng', 'Icon khớp nhãn, không ô vuông / icon lỗi'],
  ['Ảnh không méo, có ảnh thay thế khi lỗi', 'P2 CL ERR', 'KhoaHoc-ChiTiet', 'Mở màn có ảnh, gồm bản ghi không có ảnh', 'Đúng tỉ lệ; thiếu ảnh thì có ảnh mặc định, không khung vỡ'],
  ['Trạng thái nút bật / khóa phân biệt được', 'P2 CL OUT', 'KhaoSat', 'So nút khóa và nút bật', 'Nhìn khác rõ; nút khóa bấm không có tác dụng'],
  ['Trạng thái nhấn có phản hồi', 'P3 CL OUT', 'CaNhan', 'Nhấn giữ nút, thẻ, dòng menu', 'Có hiệu ứng nhấn; thả ra ngoài thì không kích hoạt'],
  ['Thanh trạng thái hệ thống không đè nội dung', 'P2 CL OUT', 'TrangChu', 'Mở trên máy có tai thỏ / đục lỗ', 'Đầu trang nằm trong vùng an toàn'],
  ['Thanh cử chỉ / nút hệ thống không đè nút cuối trang', 'P1 CL OUT', 'KhoaHoc-ChiTiet', 'Mở màn có thanh hành động dính đáy trên máy điều hướng cử chỉ và máy 3 nút', 'Nút bấm được trọn vẹn'],
  ['Thanh điều hướng dưới không che mục cuối danh sách', 'P2 CL OUT', 'KhoaHoc', 'Cuộn tới cuối danh sách', 'Mục cuối hiện đủ và bấm được'],
  ['Phân biệt trạng thái không chỉ bằng màu', 'P3 CL OUT', 'LopHoc-TrucTiep', 'Xem nhãn Có mặt / Vắng, chip đang chọn, mục đang chọn', 'Có chữ hoặc dấu ngoài màu'],
  ['Độ tương phản chữ đọc được ngoài sáng', 'P3 CL OUT', 'LichHoc', 'Giảm độ sáng máy 50%, đọc chữ phụ, ngày mờ', 'Đọc được; ghi nhận chỗ khó đọc'],
]);
G('[CL] Kích thước màn, hệ điều hành', [
  ['Máy rộng 360: không tràn ngang', 'P1 CL BOU', 'TrangChu', 'Đi các màn trên máy rộng 360; ghi innerWidth × innerHeight', '[PENDING D-31] Ghi nhận kèm số đo: scrollWidth và clientWidth; nút chính trong viewport; chồng lấn; cắt chữ. Sàn: không 5xx, không stack trace'],
  ['Máy rộng 390–430: bố cục đúng', 'P1 CL OUT', 'TrangChu', 'Đi các màn trên máy 390–430; ghi innerWidth × innerHeight', '[PENDING D-31] Ghi nhận kèm số đo: scrollWidth/clientWidth, lề, nút chính trong viewport, cắt chữ'],
  ['Máy tính bảng', 'P3 CL OUT', 'KhoaHoc', 'Mở trên máy tính bảng; ghi innerWidth × innerHeight', '[PENDING D-31] Ghi nhận kèm số đo bố cục; nội dung không mất, nút bấm được; scrollWidth/clientWidth'],
  ['Máy màn thấp: form và popup cuộn tới hết', 'P1 CL BOU', 'DangKy', 'Mở form dài và popup xác nhận trên máy cao khoảng 640', 'Cuộn tới được mọi ô và nút'],
  ['Cỡ chữ hệ thống lớn nhất', 'P2 CL BOU', 'CaNhan', 'Đặt cỡ chữ hệ điều hành tối đa rồi mở app', 'Chữ không đè nhau; nút vẫn bấm được; ghi nhận chỗ vỡ'],
  ['Phóng to hiển thị hệ thống', 'P3 CL BOU', 'TrangChu', 'Đặt «Kích thước hiển thị» lớn', 'Không tràn ngang'],
  ['Chế độ tối của hệ điều hành', 'P2 CL OUT', 'DangNhap', 'Bật dark mode hệ thống', 'Chữ vẫn đọc được; design không có dark mode, không chấm màu'],
  ['Xoay ngang màn thường', 'P2 CL STA', 'DangKy', 'Xoay máy khi đang ở form đã nhập; ghi innerWidth × innerHeight trước và sau xoay', '[PENDING D-31] Ghi nhận kèm số đo: khóa dọc hay xoay; dữ liệu còn sau xoay; scrollWidth/clientWidth; không vỡ'],
  ['Android: phiên bản thấp nhất được hỗ trợ', 'P1 CL COM', 'ChaoMung', 'Cài và đi luồng đăng nhập trên Android cũ nhất đội dự án công bố; ghi model, OS', '[PENDING D-31] Ghi nhận: chạy được hay không; chưa công bố phiên bản thì ghi số đang thử. Không có máy → Blocked'],
  ['iOS: chạy luồng chính', 'P1 CL COM', 'ChaoMung', 'Cài và đi luồng đăng nhập, lịch, đăng ký trên iPhone; ghi model, iOS', '[PENDING D-31] Ghi nhận: chạy được như Android; chưa có bản iOS hoặc máy → Blocked'],
  ['Vùng chạm của nút và link', 'P3 CL OUT', 'NhapMa', 'Chạm mép «Đổi số», loa, Quay lại, sao đánh giá', 'Bấm trúng dễ; dưới 24px thì ghi nhận [ASSUMPTION]'],
  ['Cỡ chữ nhỏ nhất', 'P3 CL OUT', 'ChungNhan', 'Đọc chữ nhỏ trên thẻ, nhãn, giấy chứng nhận', 'Đọc được không cần phóng; dưới 12px thì ghi nhận [ASSUMPTION]'],
]);
G('[CL] Ngôn ngữ, định dạng', [
  ['Toàn bộ chữ tiếng Việt có dấu, đúng chính tả', 'P2 CL OUT', 'TrangChu', 'Đọc mọi màn', 'Không lỗi chính tả, không mất dấu, không lỗi font'],
  ['Hộp thoại hệ thống và thông báo lỗi bằng tiếng Việt', 'P2 CL OUT', 'DangNhap', 'Gây lỗi nhập liệu trên các form', 'Thông báo tiếng Việt, không chữ mặc định tiếng Anh của app'],
  ['Định dạng ngày dd/mm/yyyy thống nhất', 'P2 CL OUT', 'KhoaHoc-ChiTiet', 'So ngày giữa các màn', 'Cùng kiểu ngày/tháng; không có mm/dd'],
  ['Định dạng giờ 24h thống nhất', 'P3 CL OUT', 'LichHoc', 'So giờ giữa các màn', 'Dạng HH:MM, không lẫn AM/PM'],
  ['Thứ trong tuần khớp ngày', 'P2 CL OUT', 'BuoiHoc', 'So «Thứ n» với lịch máy', 'Khớp'],
  ['Số thập phân dùng dấu phẩy', 'P3 CL OUT', 'LopHoc-KetQua', 'Xem %, điểm, dung lượng', 'Dấu phẩy, thống nhất'],
  ['Thuật ngữ thống nhất Lớp / Khóa học / Trung tâm', 'P2 CL OUT', 'KhoaHocCuaToi', 'So nhãn giữa các màn', '[PENDING D-16] ghi Spec mismatch, không chấm: design gọi «khóa học» cho danh sách lớp, D-16 tách Chương trình → Khóa học → Lớp'],
  ['Máy đặt tiếng Anh và múi giờ khác', 'P2 CL COM', 'LichHoc', 'Đổi ngôn ngữ máy sang English, múi giờ +9, mở app', 'App vẫn tiếng Việt; giờ buổi theo giờ Việt Nam hoặc ghi nhận cách quy đổi [ASSUMPTION]'],
  ['Bàn phím Telex gõ có dấu không nhân đôi ký tự', 'P1 CL COM', 'DangKy', 'Gõ «Nguyễn Thị Phượng» bằng bộ gõ Telex ở ô họ tên và ô tìm kiếm', 'Đúng chuỗi, không lặp / mất ký tự'],
]);
G('[EG] Ô nhập chữ', [
  ['Nhãn và placeholder còn thấy khi đã nhập', 'P3 CL OUT', 'DangKy', 'Nhập vào các ô', 'Nhãn vẫn hiện, không nhầm ô'],
  ['Khoảng trắng đầu cuối được cắt', 'P2 EG VAL', 'DangKy', 'Nhập «  Nguyễn Văn A  » rồi lưu dữ liệu thử', 'Giá trị lưu không có khoảng trắng thừa [ASSUMPTION]'],
  ['Toàn khoảng trắng coi như trống', 'P1 EG VAL', 'DangKy', 'Nhập toàn dấu cách vào ô bắt buộc rồi gửi', 'Không gửi được, báo như để trống'],
  ['Chuỗi rất dài', 'P2 BVA BOU', 'DangKy', 'Dán chuỗi 500 ký tự vào ô họ tên, địa chỉ', 'Chặn hoặc báo; không văng, không vỡ layout; ghi số ký tự nhận được'],
  ['Emoji và ký tự đặc biệt', 'P2 EG VAL', 'DangKy', 'Nhập «😀 <>&"\'» vào ô chữ', 'Không văng; hiển thị lại nguyên văn hoặc bị báo không hợp lệ'],
  ['Thẻ HTML/script hiển thị dạng chữ', 'P1 EG PER', 'KhaoSat', 'Nhập «<script>alert(1)</script>» vào ô góp ý thử, gửi và xem lại', 'Hiện dạng chữ, không thực thi'],
  ['Dán từ bộ nhớ tạm đi qua cùng kiểm tra', 'P2 EG VAL', 'DangNhap-OTP', 'Dán chuỗi chữ vào ô số điện thoại', 'Bị loại hoặc báo như khi gõ'],
  ['Trình quản lý mật khẩu / tự điền', 'P3 EG COM', 'DangNhap', 'Dùng tự điền của hệ điều hành', 'Điền đúng ô định danh và mật khẩu'],
]);
G('[EG] Số điện thoại, email, mật khẩu, ngày', [
  ['Số điện thoại bật bàn phím số, có tiền tố +84', 'P2 CL OUT', 'DangNhap-OTP', 'Chạm ô số điện thoại', 'Bàn phím số; tiền tố +84 cố định, không xóa được'],
  ['Số điện thoại trống', 'P1 EG VAL', 'DangNhap-OTP', 'Để trống, bấm «Nhận mã xác nhận»', 'Không gửi mã; báo lỗi tại trường Số điện thoại, giữ nguyên form. Design không quy định khóa nút. Không hiện lỗi hoặc vẫn gửi → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'],
  ['Số thiếu chữ số', 'P1 BVA BOU', 'DangNhap-OTP', 'Nhập 8 chữ số, gửi', 'Báo số không hợp lệ'],
  ['Số thừa chữ số', 'P1 BVA BOU', 'DangNhap-OTP', 'Nhập 12 chữ số, gửi', 'Chặn nhập hoặc báo không hợp lệ'],
  ['Số chứa chữ, dấu chấm, gạch', 'P2 EG VAL', 'XacThucSDT', 'Dán «09a2.345-678»', 'Bị loại hoặc báo không hợp lệ; không gửi mã'],
  ['Email sai định dạng thiếu @', 'P2 EG VAL', 'DangKy', 'Nhập «abc.example.com» rồi gửi', 'Báo email không hợp lệ'],
  ['Email thiếu tên miền', 'P2 EG VAL', 'DangKy', 'Nhập «abc@» rồi gửi', 'Báo email không hợp lệ'],
  ['Ô email bật bàn phím có @', 'P3 CL OUT', 'DangKy', 'Chạm ô email', 'Bàn phím email, không tự viết hoa chữ đầu'],
  ['Mật khẩu không lộ trong ảnh xem trước đa nhiệm', 'P2 EG PER', 'DangNhap', 'Nhập mật khẩu, mở đa nhiệm', 'Mật khẩu vẫn che'],
  ['Ô ngày bật bàn phím số, đúng định dạng', 'P2 CL OUT', 'DangKy', 'Chạm ô ngày sinh, gõ 01021990', 'Ra 01/02/1990 hoặc hướng dẫn rõ định dạng dd/mm/yyyy'],
  ['Ngày không tồn tại', 'P2 EG VAL', 'DangKy', 'Gõ 32/13/2000', 'Báo ngày không hợp lệ, không tự đổi ngày'],
  ['Ngày gõ thiếu', 'P2 EG VAL', 'DangKy', 'Gõ 01/02 rồi rời ô và gửi', 'Báo chưa đủ ngày'],
]);
G('[CL] Ô chọn (droplist)', [
  ['Mở danh sách chọn và đóng không chọn', 'P2 CL STA', 'DangKy', 'Mở ô Tỉnh rồi chạm ra ngoài / Back', 'Đóng danh sách, giá trị cũ giữ nguyên, không rời màn'],
  ['Chọn một giá trị hiển thị đúng', 'P1 CL POS', 'DangKy', 'Chọn một tỉnh', 'Ô hiện đúng tên đầy đủ'],
  ['Danh sách dài cuộn được', 'P2 CL BOU', 'DangKy', 'Mở danh sách xã / thôn nhiều mục, cuộn cuối', 'Cuộn mượt, chọn được mục cuối'],
  ['Ô con khi chưa chọn ô cha', 'P2 CL STA', 'DangKy', 'Mở ô Xã khi chưa chọn Tỉnh', 'Khóa hoặc danh sách rỗng có chỉ dẫn; không hiện xã mọi tỉnh'],
  ['Danh mục rỗng hoặc tải lỗi', 'P2 CL ERR', 'DangKy', 'Mở ô chọn khi tắt mạng', 'Có báo và thử lại được; không treo (ghi nhận)'],
  ['Tên dài trong danh sách', 'P3 CL BOU', 'DangKy', 'Xem mục tên dài nhất', 'Không cắt mất phần phân biệt'],
]);
G('[CL] Checkbox, radio, chip, tab, sao', [
  ['Checkbox bật tắt bằng chạm ô và chạm nhãn', 'P2 CL STA', 'DangKyKhoaHoc', 'Chạm ô rồi chạm nhãn', 'Cả hai đổi trạng thái'],
  ['Radio chỉ chọn một', 'P2 CL STA', 'ChonTrungTam-CanBo', 'Chọn mục A rồi B', 'Chỉ B được chọn'],
  ['Chạm cả dòng radio là chọn', 'P3 CL STA', 'KhaoSat', 'Chạm vùng trống trong dòng đáp án', 'Đáp án được chọn'],
  ['Chip lọc một lựa chọn', 'P2 CL STA', 'TinTuc', 'Bấm lần lượt các chip', 'Chỉ một chip nổi bật, nội dung đổi theo'],
  ['Hàng chip dài vuốt ngang được', 'P3 CL BOU', 'TinTuc', 'Vuốt hàng chip trên máy 360', 'Tới được chip cuối'],
  ['Tab chuyển nội dung đúng', 'P2 CL STA', 'ChonTrungTam-CanBo', 'Đổi tab qua lại', 'Tab đang chọn nổi bật, nội dung đúng tab'],
  ['Chấm sao đọc được mức đã chọn', 'P2 CL STA', 'LopHoc-KetQua', 'Chạm sao 3 rồi sao 1', 'Sao tô đúng số đã chọn'],
]);
G('[CL] Ô nhiều dòng, ô tìm kiếm', [
  ['Ô nhiều dòng xuống dòng và giãn/cuộn', 'P2 CL POS', 'KhaoSat', 'Nhập 10 dòng', 'Xuống dòng đúng, cuộn trong ô, nút gửi vẫn tới được'],
  ['Ô nhiều dòng rất dài', 'P2 BVA BOU', 'DangKyKhoaHoc', 'Dán 2000 ký tự vào ghi chú', 'Nhận hoặc báo giới hạn; không văng; ghi số nhận được'],
  ['Ô tìm lọc khi gõ, xóa thì về đầy đủ', 'P2 CL POS', 'TinTuc', 'Gõ rồi xóa hết', 'Kết quả đổi theo; xóa hết thì đủ danh sách'],
  ['Phím tìm trên bàn phím', 'P3 CL POS', 'KhoaHocCuaToi', 'Gõ rồi bấm phím Tìm/Enter', 'Đóng bàn phím, giữ kết quả, không tải lại mất từ khóa'],
  ['Ký tự đại diện và nháy trong ô tìm', 'P2 EG VAL', 'LichSuHocTap', 'Gõ «%», «_», «\'»', 'Không lỗi; không trả toàn bộ như ký tự đại diện (ký tự không có trong dữ liệu)'],
  ['Gõ nhanh liên tục', 'P3 EG ERR', 'TinTuc', 'Gõ và xóa nhanh', 'Kết quả cuối khớp từ khóa cuối, không nhấp nháy sai'],
]);
G('[CL] Nút, link', [
  ['Bấm nút gửi hai lần liên tiếp', 'P1 EG ERR', 'DangKy', 'Chạm nhanh 2 lần nút gửi của form thử', 'Chỉ một yêu cầu được xử lý, không tạo hai bản ghi'],
  ['Nút đang xử lý có chỉ báo', 'P2 CL STA', 'KhoaHoc', 'Bấm hành động trên mạng chậm thực tế', 'Có chỉ báo / khóa nút; không bấm lặp được'],
  ['Hai nút cạnh nhau không bấm nhầm', 'P3 CL OUT', 'ThanhCong', 'Chạm mép giữa hai nút', 'Mỗi lần chỉ một hành động'],
  ['Link chữ mở đúng đích và quay lại được', 'P2 CL STA', 'DangNhap', 'Bấm «Tạo tài khoản», quay lại', 'Đúng màn; quay lại màn cũ'],
  ['Nút chưa có đích không được chết im', 'P2 CL ERR', 'ThanhCong', 'Bấm mọi nút / dòng menu trên app', 'Mỗi nút có phản hồi (mở màn, popup hoặc báo); liệt kê nút chết'],
  ['Trình đọc màn hình đọc được nút chỉ có icon', 'P3 CL OUT', 'DangNhap', 'Bật TalkBack / VoiceOver, chạm loa, Quay lại, hiện mật khẩu', 'Đọc nhãn có nghĩa bằng tiếng Việt'],
]);
G('[CL] Popup, toast, trạng thái tải / rỗng / lỗi', [
  ['Popup chặn thao tác nền', 'P2 CL STA', 'KhoaHoc', 'Mở popup xác nhận rồi chạm nền, cuộn', 'Không bấm được phần tử phía sau'],
  ['Back hệ thống đóng popup', 'P1 CL STA', 'KhoaHoc', 'Mở popup, bấm Back', 'Đóng popup, ở lại màn, không thực hiện hành động'],
  ['Popup nội dung dài trên máy nhỏ', 'P2 CL BOU', 'KhoaHoc-ChiTiet', 'Mở popup với tên lớp dài', 'Đọc đủ, hai nút bấm được'],
  ['Toast tự ẩn và không chồng', 'P3 CL STA', 'KhoaHoc', 'Gây 2 toast liên tiếp', 'Không chồng chữ, tự ẩn'],
  ['Có chỉ báo khi đang tải', 'P2 CL STA', 'TrangChu', 'Mở màn có dữ liệu trên mạng thật', 'Có vòng tải / khung chờ; không nháy «rỗng» trước khi có dữ liệu'],
  ['Trạng thái rỗng có câu giải thích', 'P2 CL NEG', 'KhoaHocCuaToi', 'Mở bằng tài khoản mới ở Khóa của tôi, Lịch sử, Lớp học', 'Có câu giải thích, không màn trắng'],
  ['Mất mạng khi mở màn', 'P2 CL ERR', 'TrangChu', 'Tắt mạng, mở các màn chính', 'Có báo, không văng, không treo vô hạn (ghi nhận)'],
  ['Có mạng lại thì thử lại được', 'P2 CL STA', 'TrangChu', 'Bật mạng, kéo làm mới / bấm thử lại', 'Dữ liệu tải lại, không phải cài lại app'],
  ['Mất mạng khi gửi form giữ dữ liệu', 'P1 CL ERR', 'DangKy', 'Nhập đủ, tắt mạng, gửi', 'Có báo, không báo thành công, dữ liệu còn (ghi nhận)'],
  ['Kéo làm mới không nhân đôi dòng', 'P3 CL STA', 'TinTuc', 'Kéo làm mới nhiều lần', 'Không lặp mục; app không có kéo làm mới → ghi nhận'],
]);
G('[CL] Danh sách, cuộn', [
  ['Cuộn danh sách dài mượt', 'P3 CL OUT', 'TinTuc', 'Cuộn nhanh đầu – cuối', 'Không giật trắng, không nhảy vị trí'],
  ['Quay lại giữ vị trí cuộn', 'P3 CL STA', 'KhoaHoc', 'Cuộn sâu, mở chi tiết, quay lại', 'Về gần vị trí cũ'],
  ['Carousel không cản cuộn dọc', 'P3 CL COM', 'TrangChu', 'Vuốt dọc bắt đầu trên carousel / dải lịch', 'Trang cuộn dọc được'],
]);
G('[CL] Bàn phím ảo', [
  ['Bàn phím không che ô đang nhập', 'P1 CL OUT', 'DangKy', 'Chạm lần lượt các ô cuối form', 'Ô đang nhập luôn thấy được'],
  ['Bàn phím không che nút gửi', 'P1 CL OUT', 'DangNhap', 'Nhập mật khẩu khi bàn phím mở', 'Bấm hoặc cuộn tới được nút «Đăng nhập»'],
  ['Phím Tiếp / Xong chuyển ô đúng thứ tự', 'P3 CL STA', 'DangKy', 'Bấm «Tiếp» trên bàn phím qua các ô', 'Đi theo thứ tự trên xuống; ô cuối đóng bàn phím'],
  ['Chạm ngoài ô đóng bàn phím', 'P3 CL STA', 'DangKy', 'Đang nhập, chạm vùng trống', 'Bàn phím đóng, dữ liệu giữ'],
  ['Đổi màn thì bàn phím đóng', 'P3 CL STA', 'DangNhap', 'Đang nhập, bấm Quay lại', 'Màn trước không còn bàn phím'],
]);
G('[ST] Nút Back, cử chỉ', [
  ['Back khi bàn phím đang mở chỉ đóng bàn phím', 'P2 ST STA', 'DangKy', 'Đang nhập, bấm Back', 'Đóng bàn phím, ở lại form, dữ liệu còn'],
  ['Back hệ thống cùng kết quả nút Quay lại trên màn', 'P1 ST STA', 'KhoaHoc-ChiTiet', 'So hai cách quay lại ở các màn chi tiết', 'Về cùng một màn'],
  ['Back ở màn gốc thoát app', 'P2 ST STA', 'TrangChu', 'Bấm Back ở Trang chủ (Android)', 'Thoát hoặc hỏi thoát; không về màn đăng nhập'],
  ['Vuốt cạnh quay lại (iOS và cử chỉ Android)', 'P2 ST STA', 'CaNhan', 'Vuốt từ cạnh trái', 'Quay lại đúng màn; không xung đột vuốt lịch / carousel'],
  ['Back khi đang xem ảnh / video toàn màn hình', 'P2 ST STA', 'BaiGiang', 'Bấm Back', 'Thoát toàn màn hình trước, không rời bài'],
  ['Bấm Back liên tục nhanh', 'P3 EG ERR', 'BuoiHoc', 'Đi sâu 4 màn, bấm Back nhanh', 'Không văng, không màn trắng'],
]);
G('[ST] Vòng đời app, quyền thiết bị', [
  ['Đưa app xuống nền rồi mở lại giữ dữ liệu đang nhập', 'P2 ST STA', 'DangKy', 'Nhập dở, chuyển app khác 1 phút, quay lại', 'Đúng màn, dữ liệu còn'],
  ['Nhận cuộc gọi khi đang dùng', 'P3 ST ERR', 'BaiGiang', 'Gọi đến khi đang phát video', 'Video dừng, quay lại tiếp được'],
  ['Hệ điều hành thu hồi app rồi mở lại', 'P2 ST ERR', 'TrangChu', 'Bật «không giữ hoạt động» hoặc mở nhiều app nặng rồi quay lại', 'Không văng; còn đăng nhập hoặc về đăng nhập rõ ràng'],
  ['Từ chối quyền camera khi quét QR', 'P1 ST NEG', 'TrangChu', 'Bấm «Quét QR», từ chối quyền', 'Có hướng dẫn cấp quyền, không văng, quay lại được'],
  ['Từ chối quyền micro / thông báo / bộ nhớ', 'P2 ST NEG', 'KhaoSat', 'Từ chối từng quyền khi được hỏi', 'Chức năng liên quan báo rõ; phần còn lại dùng bình thường'],
  ['Chỉ hỏi quyền khi cần', 'P3 ST BR', 'ChaoMung', 'Cài mới, mở tới màn đăng nhập', 'Không hỏi camera, micro, vị trí trước khi dùng tính năng'],
  ['Cập nhật app giữ đăng nhập và bài đã tải', 'P2 ST COM', 'LopHoc-Video', 'Cài bản mới đè lên bản đang đăng nhập có bài tải', 'Không văng; ghi nhận phiên và bài tải còn hay mất'],
]);
