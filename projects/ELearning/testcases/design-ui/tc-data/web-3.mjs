// Checklist chung nền tảng web — chạy MỘT lần trên màn đại diện, không lặp theo màn (QA chốt mức GỌN).
import { make } from './_web-lib.mjs';

const { CASES, S, G, C } = make();
export { CASES };
export const SHEETS = { UIWCH: 'UIW - Checklist chung web' };

S('UIWCH', 'Main / CongNghiepVu / CK-DangKy / CK-KhoaHoc .dc.html (đại diện)', 'Chạy một lần trên màn đại diện nêu trong bước; đăng nhập BGD_A cho màn quản trị, khách cho màn công khai');
const TEN = 'Màn đăng ký tài khoản portal, ô «Họ và tên»';
const BOQUA = 'spec không nêu ngưỡng: ghi số đo, không chấm (D-31)';
const DK = 'Chưa đăng nhập, mở màn đăng ký tài khoản; các ô khác nhập hợp lệ, số điện thoại thử';

// ── Giao diện chung ──
G('UIWCH › [CL] Giao diện chung');
C('P2', 'CL', 'Positive', 'Focus vào trường đầu tiên và sửa được ngay', ['Mở màn đăng ký tài khoản => Trường đầu nhận focus hoặc bấm vào gõ được ngay', 'Gõ 3 ký tự => Ký tự hiện đúng']);
C('P3', 'CL', 'Output conformance', 'Nhãn, ô nhập, droplist thẳng hàng, cùng kích thước', ['Mở màn đăng ký tài khoản => Các ô cùng chiều cao, lề thẳng, không xô lệch']);
C('P3', 'CL', 'Output conformance', 'Font, cỡ chữ, màu, chính tả thống nhất', ['Lướt màn Lớp học, Tài khoản, Khóa học => Cùng font; không sai chính tả, không lỗi dấu']);
C('P2', 'CL', 'Output conformance', 'Trường bắt buộc có dấu *', ['Mở màn đăng ký tài khoản => Họ tên, Ngày sinh, SĐT, Tỉnh, Xã, Thôn và ô đồng ý xử lý dữ liệu có dấu * (D-33 Q-EL-73); Email, Địa chỉ ghi «(không bắt buộc)»; Email có * → Failed (STT 87)']);
C('P2', 'CL', 'Positive', 'Tab đi theo thứ tự trái sang phải, trên xuống dưới', ['Ở màn đăng ký, nhấn Tab liên tục => Focus qua đủ ô, nút, liên kết theo thứ tự nhìn thấy, có viền focus']);
C('P3', 'CL', 'Positive', 'Shift + Tab đi ngược thứ tự', ['Đứng ở nút «Đăng ký», nhấn Shift + Tab liên tục => Focus đi ngược đúng thứ tự']);
C('P2', 'CL', 'Positive', 'Enter thực hiện nút chính hoặc nút đang focus', ['Nhập đủ form đăng nhập, con trỏ ở ô SĐT, nhấn Enter => Chạy nút chính', 'Tab tới liên kết «Tạo tài khoản», nhấn Enter => Chạy đúng liên kết đang focus']);
C('P2', 'BVA', 'Boundary', '[Responsive] Zoom 80%, 100%, 110%, 125%, 150%, 200% không vỡ giao diện', [
  'Đặt zoom thật 80% trên màn Lớp học và Khóa học; ghi innerWidth × innerHeight và devicePixelRatio => Chép số đo; không chồng chữ, không mất nút',
  'Đặt zoom 100%; ghi innerWidth × innerHeight và devicePixelRatio => Chép số đo; bố cục còn thao tác được',
  'Đặt zoom 110%; ghi innerWidth × innerHeight và devicePixelRatio => Chép số đo; không chồng chữ, không mất nút',
  'Đặt zoom 125%; ghi innerWidth × innerHeight và devicePixelRatio => Chép số đo; không chồng chữ, không mất nút',
  'Đặt zoom 150%; ghi innerWidth × innerHeight và devicePixelRatio => Chép số đo; không chồng chữ, không mất nút',
  'Đặt zoom 200%; ghi innerWidth × innerHeight và devicePixelRatio => Chép số đo; 200% vẫn thao tác được',
], { pre: ['[Responsive] Category: Zoom & Scaling · Tier: Mandatory · Platform: Windows · Access Type: Desktop Web · Browser: Chrome · Zoom: 80/100/110/125/150/200% · OS Scaling: 100%'] });
C('P2', 'CL', 'Output conformance', 'Trang 403, 404, hết phiên thân thiện tiếng Việt', ['Mở URL không tồn tại => Trang lỗi tiếng Việt có đường về', 'CB_A mở URL không được phép => Trang 403 thân thiện, không lộ đường dẫn mã nguồn, stack trace']);
C('P2', 'CL', 'Positive', 'Thông báo đúng loại, tự ẩn hoặc đóng được, không che nút', ['Lưu một thay đổi hợp lệ rồi một thay đổi lỗi => Thông báo thành công / lỗi phân biệt, đóng được', 'Lưu liên tiếp 3 lần => Thông báo không che nút thao tác'], { don: 'bản ghi vừa tạo để thử' });
C('P2', 'EG', 'Error handling', 'Rời trang khi đang nhập dở', ['Nhập dở form đăng ký, bấm Back rồi Forward => Ghi nhận có cảnh báo mất dữ liệu hay không; không lỗi trang']);
C('P1', 'EG', 'Negative', 'Back sau khi lưu không gửi lại form', ['Tạo 1 bản ghi «{N}», lưu thành công, nhấn Back rồi Forward, F5 => Không hộp thoại gửi lại dẫn tới bản ghi thứ hai', 'Tìm theo «{N}» => Đúng 1 bản ghi'], { don: 'điểm học' });
C('P2', 'CL', 'Positive', 'Tiêu đề tab trình duyệt đúng theo màn', ['Mở lần lượt Lớp học, Tài khoản, Khóa học, Chi tiết tin => Tiêu đề tab phản ánh đúng màn']);
C('P3', 'CL', 'Positive', 'Focus nhìn thấy và trình đọc nhận được nhãn ô nhập', ['DevTools › Accessibility, kiểm 3 ô nhập và 3 nút icon => Đều có accessible name; ô nhập gắn nhãn']);

// ── Responsive 1366 và 390 ──
G('UIWCH › [CL] Responsive 1366 và 390');
for (const [w, man, pri] of [[1366, 'Lớp học, Tài khoản (quản trị)', 'P2'], [1366, 'Trang chủ, Khóa học, Tin tức (công khai)', 'P2'], [390, 'Lớp học, Tài khoản (quản trị)', 'P2'], [390, 'Trang chủ, Khóa học, Tin tức (công khai)', 'P1']]) {
  C(pri, 'CL', 'Positive', `${w}px không tràn ngang: ${man}`, [`Đặt viewport rộng ${w}px, mở ${man} => scrollWidth ≤ clientWidth; không tràn ảnh, thẻ`, 'Cuộn hết từng trang => Không phần tử nào bị cắt mất chữ']);
}
C('P2', 'CL', 'Output conformance', '1366px: tiêu đề, badge, thanh lọc, thông báo lỗi không chồng nhau', ['Màn Lớp học 1366px, chọn lọc và gây 1 lỗi nhập => Không phần tử nào đè lên nhau']);
C('P2', 'CL', 'Output conformance', '390px: tiêu đề, form, nút đăng nhập không bị header che', ['Màn đăng nhập 390px, bỏ trống rồi bấm nút => Tiêu đề, form, nút, lỗi đều thấy được']);
C('P2', 'BVA', 'Boundary', '390px: vùng chạm của nút, liên kết đủ lớn', ['Đo các nút, liên kết menu, phân trang, checkbox ở Khóa học và Đăng ký => Đo và ghi px; phần tử dưới 24px → ghi phát hiện [ASSUMPTION], không Failed']);
C('P2', 'BVA', 'Boundary', '390px: cỡ chữ nội dung không dưới 12px', ['Kiểm font-size nội dung thẻ, bảng, chú thích => Đo và ghi px; chữ dưới 12px → ghi phát hiện [ASSUMPTION], không Failed']);
C('P2', 'CL', 'Output conformance', 'Menu chính không rớt 2 dòng ở khổ lửng', ['Portal công khai, kéo rộng 800 → 1024px => Menu một dòng hoặc thành hamburger']);
C('P3', 'CL', 'Output conformance', 'Ngày tháng giờ trên thẻ, lưới đúng định dạng', ['Đọc ngày ở thẻ lớp, tin, lưới tài khoản => dd/mm/yyyy (hoặc dd/mm), giờ HH:mm; không có kiểu «THG 47»']);
C('P3', 'CL', 'Output conformance', 'Trường chỉ đọc không cho sửa', ['Bấm vào «Số điện thoại» (đã xác minh) trên phiếu đăng ký, gõ => Giá trị không đổi'], { pre: ['DAN_A đăng nhập'] });
C('P3', 'EG', 'Boundary', 'Dữ liệu dài không vỡ thẻ, lưới, bản in thẻ', ['Tạo học viên họ tên 100 ký tự có dấu, mở lưới, chi tiết, In thẻ => Cắt «…» hoặc xuống dòng, không tràn khung'], { don: 'hồ sơ', data: 'Họ tên «{N}» kéo dài tới 100 ký tự' });

// ── Ngôn ngữ ──
G('UIWCH › [CL] Ngôn ngữ và đối chiếu design');
C('P2', 'CL', 'Validation', 'Thông báo kiểm lỗi hoàn toàn tiếng Việt', ['Bỏ trống form đăng ký và form tạo lớp rồi gửi => Không có thông báo mặc định tiếng Anh của trình duyệt / framework']);
C('P3', 'CL', 'Output conformance', 'Đơn vị và dấu phân cách số thống nhất', ['Đọc số lượt, % ở KPI, trang chủ, cổng Sở => Cùng quy ước (1.245; 3,4%)']);
C('P2', 'CL', 'Output conformance', 'Tên trạng thái cùng nghĩa dùng cùng một chữ', ['So nhãn trạng thái lớp ở lưới, chi tiết, trang công khai => Không một trạng thái hai tên']);
C('P3', 'CL', 'Output conformance', 'Nhãn và placeholder cùng thuật ngữ', ['Đọc nhãn, placeholder các form => Không lệch thuật ngữ («thôn, bản, tổ dân phố», «Trung tâm»); chỗ lệch design ghi «Spec mismatch»']);
C('P2', 'CL', 'Output conformance', 'Không có trường thừa ngoài nghiệp vụ trên form đăng ký, phiếu đăng ký', ['Đối chiếu từng ô với design CK-DangKy, CK-DangKyKhoaHoc => Liệt kê ô thừa / thiếu, ghi «Spec mismatch»']);
C('P3', 'CL', 'Output conformance', 'Câu «liên hệ Trung tâm để đăng ký» không mâu thuẫn nút đăng ký online', ['Đọc mô tả trang Khóa học, khối trang chủ, tin tuyển sinh => [PENDING D-22] ghi Spec mismatch, không chấm — design: «liên hệ Trung tâm hoặc cán bộ thôn để đăng ký»; D-22: người dân tự đăng ký']);

// ── Textbox ──
G('UIWCH › [EP] Textbox chung');
const TXT = [
  ['P2', 'CL', 'Positive', 'Mặc định ô trống và nhập được', 'Mở form => Ô trống, enable'],
  ['P1', 'EP', 'Happy path', 'Họ tên tiếng Việt hợp lệ lưu đúng', 'Nhập «Nguyễn Thị Hồng Ánh», gửi, mở hồ sơ => Lưu được; chuỗi hiển thị trùng chuỗi đã nhập, đủ dấu'],
  ['P1', 'EP', 'Validation', 'Để trống ô bắt buộc bị chặn', 'Bỏ trống Họ và tên, các ô khác hợp lệ, gửi => Báo lỗi tại trường Họ và tên, focus về ô «Họ và tên», giữ nguyên form, không tạo bản ghi. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ là [PENDING Q-EL-197]'],
  ['P1', 'EP', 'Validation', 'Toàn khoảng trắng coi như trống', 'Nhập 5 khoảng trắng, các ô khác hợp lệ, gửi => Báo lỗi tại trường như để trống, giữ nguyên form, không tạo bản ghi. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'],
  ['P2', 'EP', 'Positive', 'Khoảng trắng đầu cuối được cắt', 'Nhập «  Lê Văn A  », gửi, mở hồ sơ => Giá trị «Lê Văn A» [ASSUMPTION]'],
  ['P2', 'BVA', 'Boundary', 'Nhập 1 ký tự', 'Nhập «A», gửi => Ghi nhận chấp nhận hay báo lỗi; ' + BOQUA],
  ['P2', 'BVA', 'Boundary', 'Chuỗi 500 ký tự không gây lỗi máy chủ', 'Dán 500 ký tự, gửi => Chặn / báo vượt độ dài, hoặc lưu đủ; không 500; ghi giới hạn đo được'],
  ['P2', 'EG', 'Positive', 'Ký tự đặc biệt lưu và hiển thị đúng', 'Nhập «O\'Brien Anh-Tuấn & <b>», gửi, mở hồ sơ => Hiện đúng chuỗi dạng text, không in đậm'],
  ['P3', 'EG', 'Positive', 'Emoji không gây lỗi', 'Nhập «An 😀», gửi => Lưu đúng hoặc báo không cho phép; không 500'],
  ['P3', 'EG', 'Positive', 'Tiếng Việt dạng tổ hợp (NFD)', 'Dán «Hồng» dạng NFD, gửi, tìm bằng «Hồng» NFC => Tìm ra; chuỗi hiển thị trùng chuỗi đã nhập, đủ dấu'],
  ['P3', 'EG', 'Positive', 'Gõ Telex không nhân đôi, mất chữ', 'Bật Telex, gõ nhanh «Đặng Thị Huệ» => Ô nhận đúng chuỗi'],
  ['P3', 'EG', 'Negative', 'Chuỗi dễ hiểu nhầm lưu đúng', 'Nhập «null», gửi, mở hồ sơ => Hiện đúng chữ «null»'],
];
for (const [pri, tech, cov, name, buoc] of TXT) {
  C(pri, tech, cov, `Textbox: ${name}`, [buoc], { pre: [DK, TEN], don: 'tài khoản (nếu tạo được)', data: 'Dữ liệu thăm dò tổng hợp như trong bước; tài khoản gắn «{N}» ở ô Địa chỉ' });
}
C('P1', 'EG', 'Negative', 'Textbox: bỏ ràng buộc phía giao diện, máy chủ vẫn từ chối', ['Xóa required / maxlength bằng DevTools hoặc sửa request, gửi Họ tên rỗng => Máy chủ trả 4xx, không tạo tài khoản'], { pre: [DK, 'Chỉ chạy khi gọi tên lane security'], don: 'tài khoản (nếu lỡ tạo)' });

G('UIWCH › [EP] Email');
for (const [pri, name, val, exp] of [
  ['P2', 'hợp lệ', 'qa.autotest@example.com', 'Chấp nhận'],
  ['P2', 'thiếu @', 'qa.example.com', 'Báo email không hợp lệ'],
  ['P2', 'thiếu đuôi tên miền', 'qa@example.', 'Báo email không hợp lệ'],
  ['P3', 'hai dấu @', 'a@@example.com', 'Báo email không hợp lệ'],
  ['P3', 'khoảng trắng ở giữa', 'q a@example.com', 'Báo email không hợp lệ'],
  ['P3', 'để trống (không bắt buộc)', '', 'Gửi được, không báo lỗi email'],
]) {
  C(pri, 'EP', val === '' || name === 'hợp lệ' ? 'Positive' : 'Validation', `Email: ${name}`, [`Ở màn đăng ký, nhập Email «${val}», các ô khác hợp lệ, gửi => ${exp}`], { pre: [DK], don: 'tài khoản (nếu tạo được)', data: `Email thăm dò «${val}» (tên miền example.com)` });
}
G('UIWCH › [EP] Số điện thoại');
for (const [pri, name, val, exp] of [
  ['P1', 'hợp lệ', 'số thử 9 chữ số sau +84', 'Chấp nhận, giữ đủ chữ số'],
  ['P2', 'có chữ', '91234abcd', 'Không nhận chữ hoặc báo không hợp lệ'],
  ['P2', 'ký tự đặc biệt', '912-345.678', 'Báo lỗi hoặc tự bỏ ký tự phân cách; không lưu số còn chứa «-», «.»; ghi cách xử lý'],
  ['P2', 'khoảng trắng ở giữa', '912 345 678', 'Báo lỗi hoặc chuẩn hóa; không lưu có khoảng trắng'],
  ['P2', 'quá ngắn 3 số', '912', 'Báo không hợp lệ'],
  ['P2', 'quá dài 20 số', '91234567890123456789', 'Bị chặn hoặc báo không hợp lệ'],
  ['P3', 'số âm', '-912345678', 'Báo không hợp lệ'],
]) {
  C(pri, 'EP', name === 'hợp lệ' ? 'Positive' : 'Validation', `Số điện thoại: ${name}`, [`Ở màn đăng ký, nhập SĐT «${val}», gửi => ${exp}`], { pre: [DK], don: 'tài khoản (nếu tạo được)', data: `Số thăm dò: ${val}` });
}
C('P1', 'EP', 'Negative', 'Số điện thoại đã đăng ký thì không tạo tài khoản thứ hai', ['Đăng ký số thử, đăng xuất => Tạo được', 'Đăng ký lại cùng số => Bị chặn, có thông báo tiếng Việt [ASSUMPTION]'], { pre: [DK], don: 'tài khoản', data: 'Số thử, họ tên «{N}»' });

G('UIWCH › [EP] Ô tìm kiếm');
for (const [pri, name, val, exp] of [
  ['P2', 'để trống trả đủ danh sách', '', 'Danh sách đủ như khi mới mở'],
  ['P1', 'một phần tên tiếng Việt', 'một phần tên bản ghi có thật trên màn', 'Ra đúng các bản ghi chứa chuỗi đó'],
  ['P3', 'khoảng trắng đầu cuối', '  Tin học  ', 'Kết quả như «Tin học» [ASSUMPTION]'],
  ['P3', 'không phân biệt hoa thường', 'TIN HỌC', 'Ghi nhận kết quả so với «tin học»'],
  ['P2', 'không có kết quả', 'xyz123abc', 'Danh sách rỗng kèm thông báo, từ khóa giữ trong ô'],
  ['P2', 'ký tự đặc biệt không gây lỗi', '% _ \' " </table>', 'Không 500, không vỡ trang, hiện dạng text'],
]) {
  C(pri, 'EP', 'Positive', `Tìm kiếm: ${name}`, [`Ở ô tìm của màn Khóa học (lặp nhanh ở ô tìm màn Lớp học), nhập «${val}», chờ / Enter => ${exp}`], { data: `Từ khóa: «${val}»` });
}
G('UIWCH › [EP] Textarea');
C('P2', 'EP', 'Positive', 'Textarea: xuống dòng được giữ khi xem lại', ['Ở phiếu đăng ký nhập Ghi chú 3 dòng có 1 dòng trống, gửi, mở đăng ký => Giữ đúng xuống dòng'], { pre: ['DAN_A đăng nhập, lớp QA-AUTOTEST đang mở'], don: 'đăng ký, lớp, tài khoản' });
C('P2', 'BVA', 'Boundary', 'Textarea: 5000 ký tự không gây lỗi máy chủ', ['Dán 5000 ký tự vào Ghi chú, gửi => Chặn / báo vượt, hoặc lưu đủ; không 500; ghi giới hạn đo được'], { pre: ['DAN_A đăng nhập, lớp QA-AUTOTEST đang mở'], don: 'đăng ký, lớp, tài khoản', data: '5000 ký tự thăm dò, mở đầu «{N}»' });

// ── Droplist, combobox ──
G('UIWCH › [CL] Droplist');
for (const [pri, cov, name, buoc] of [
  ['P2', 'Positive', 'giá trị mặc định đúng design', 'Mở màn Lớp học => «Năm học 2026–2027», «Tất cả hình thức», «Tất cả trạng thái»'],
  ['P2', 'Output conformance', 'danh sách không trùng, không giá trị rỗng', 'Mở từng droplist lọc => Không dòng trùng, không «undefined»'],
  ['P2', 'Positive', 'mở và đóng khi bấm ngoài', 'Mở droplist rồi bấm ra ngoài => Đóng, giá trị không đổi'],
  ['P2', 'Positive', 'chọn giá trị thì lưới theo đúng', 'Chọn một hình thức => Ô hiện giá trị, lưới chỉ còn dòng khớp'],
  ['P3', 'Positive', 'chỉ giữ một giá trị khi Ctrl + bấm', 'Ctrl + bấm giá trị thứ hai => Chỉ 1 giá trị được chọn'],
  ['P2', 'Positive', 'dùng được bằng bàn phím', 'Tab tới droplist, Enter, mũi tên, Enter, mở lại rồi Esc => Chọn và đóng được bằng phím'],
  ['P3', 'Output conformance', 'giá trị dài và danh sách dài', 'Mở droplist xã / thôn ở màn đăng ký => Có cuộn; tên dài không vỡ khung'],
  ['P2', 'Positive', 'sắp xếp khóa học đổi thứ tự đúng', 'Ở Khóa học đọc «Khai giảng sớm nhất» => Ngày khai giảng tăng dần; chọn kiểu khác thì thứ tự đổi theo'],
]) C(pri, 'CL', cov, `Droplist: ${name}`, [buoc]);
G('UIWCH › [CL] Chọn nhiều và phụ thuộc');
C('P2', 'CL', 'Positive', 'Chọn nhiều: chọn, bỏ từng giá trị, không tạo trùng', ['Ở «Bộ lọc» Khóa học, chọn 2 chủ đề => 2 giá trị được đánh dấu', 'Bỏ 1 giá trị rồi chọn lại => Không chip trùng']);
C('P3', 'CL', 'Positive', 'Chọn nhiều: «Xóa bộ lọc» bỏ hết', ['Chọn giá trị ở 3 nhóm, bấm «Xóa bộ lọc» => Mọi nhóm trống, hết chip, đủ kết quả']);
C('P3', 'CL', 'Positive', 'Chọn nhiều: thao tác được bằng bàn phím', ['Tab vào ô chọn nhiều, mở, chọn bằng Space, Esc => Chọn và đóng được']);
C('P2', 'ST', 'State transition', 'Đổi Tỉnh thì Xã, Thôn đã chọn bị xóa', ['Chọn Tỉnh, Xã, Thôn rồi đổi Tỉnh => Xã và Thôn về trống, danh sách theo tỉnh mới [ASSUMPTION]']);
C('P2', 'ST', 'State transition', 'Đổi Xã thì Thôn tải lại theo xã', ['Trên phiếu đăng ký đổi Xã => Thôn về trống, chỉ có thôn của xã mới'], { pre: ['DAN_A đăng nhập'] });
C('P1', 'EP', 'Validation', 'Thiếu Xã bắt buộc bị chặn', ['Chọn Tỉnh, bỏ trống riêng «Xã», các ô khác hợp lệ (Thôn điền nếu control cho phép), gửi => Báo lỗi tại trường «Xã», giữ nguyên form, không tạo tài khoản. Không hiện lỗi hoặc vẫn tạo tài khoản → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'], { pre: [DK], don: 'tài khoản (nếu lỡ tạo)' });

// ── Date ──
G('UIWCH › [BVA] Ngày');
for (const [pri, name, val, exp] of [
  ['P1', 'ngày hợp lệ gõ tay', '15/08/1980', 'Nhận; chuỗi hiển thị trùng chuỗi đã nhập, đủ dấu'],
  ['P2', 'để trống bắt buộc', '', 'Báo lỗi tại trường Ngày sinh, giữ nguyên form, không tạo tài khoản, không tạo bản ghi. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'],
  ['P2', 'ngày không tồn tại', '31/04/1983', 'Báo lỗi, không tự xóa im lặng, không tự đổi thành ngày khác'],
  ['P2', '29/02 năm không nhuận', '29/02/1983', 'Báo lỗi'],
  ['P3', '29/02 năm nhuận', '29/02/1980', 'Chấp nhận'],
  ['P2', 'sai định dạng', 'abcdefgh', 'Báo lỗi định dạng, không nhận'],
  ['P1', 'ngày sinh ở tương lai', 'ngày mai', 'Báo lỗi, không tạo tài khoản [ASSUMPTION]'],
]) C(pri, 'BVA', exp.startsWith('Báo') ? 'Validation' : 'Positive', `Ngày sinh: ${name}`, [`Ở màn đăng ký nhập Ngày sinh «${val}», gửi => ${exp}`], { pre: [DK], don: 'tài khoản (nếu tạo được)', data: `Ngày thăm dò: ${val}` });
C('P3', 'CL', 'Positive', 'Lịch chọn ngày: chọn năm xa, đóng bằng Esc', ['Mở lịch Ngày sinh, chọn nhanh năm 1960, chọn ngày => Ô nhận đúng, lịch đóng', 'Mở lại, nhấn Esc => Đóng, giữ giá trị']);

// ── Checkbox ──
G('UIWCH › [ST] Checkbox');
C('P1', 'ST', 'Positive', 'Ô đồng ý dữ liệu mặc định bỏ tick, bấm ô và nhãn đổi trạng thái', ['Mở phiếu đăng ký lớp => Ô đồng ý chưa tick', 'Bấm ô, rồi bấm nhãn => Tick rồi bỏ tick', 'Focus, nhấn Space => Đổi trạng thái'], { pre: ['DAN_A đăng nhập'] });
C('P0', 'EP', 'Validation', 'Không tick đồng ý thì không gửi được', ['Không tick, bấm «Gửi đăng ký» => Báo lỗi tại ô đồng ý, giữ nguyên form, không tạo đăng ký, không tạo bản ghi. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'], { pre: ['DAN_A đăng nhập, lớp QA-AUTOTEST đang mở'], don: 'đăng ký, lớp, tài khoản' });
C('P2', 'ST', 'State transition', 'Chọn tất cả trên lưới tick mọi dòng trang hiện tại', ['Ở lưới Lớp học tick «Tất cả» => Mọi dòng trên trang tick, thanh đếm đúng', 'Bỏ tick «Tất cả» => Bỏ hết']);
C('P2', 'ST', 'State transition', 'Ô «Tất cả» ở trạng thái một phần khi chọn vài dòng', ['Tick 1 dòng => Ô «Tất cả» trạng thái một phần', 'Tick đủ mọi dòng => Ô «Tất cả» đã chọn', 'Bỏ 1 dòng => Về một phần']);
C('P3', 'ST', 'Positive', 'Chuyển trang: ghi nhận lựa chọn có được giữ', ['Tick 1 dòng, sang trang 2 rồi quay lại => Ghi nhận còn tick hay không; số trên thanh đếm khớp số dòng thực sự đang chọn']);

// ── Button, popup ──
G('UIWCH › [CL] Nút');
C('P2', 'CL', 'Positive', 'Nút có hover, focus, nhãn đúng', ['Rê chuột và Tab qua các nút màn Lớp học => Có đổi trạng thái hover / focus; nút icon có tooltip']);
C('P1', 'EG', 'Negative', 'Bấm Lưu liên tiếp chỉ tạo một bản ghi', ['Nhập form thêm điểm học «{N}», bấm Lưu 5 lần nhanh => Nút khóa khi đang xử lý', 'Tìm «{N}» => Đúng 1 bản ghi'], { don: 'điểm học' });
C('P2', 'EG', 'Error handling', 'Máy chủ từ chối thì dữ liệu đang nhập không mất', ['Lưu form bằng dữ liệu bị máy chủ từ chối (tên trùng) => Báo lỗi dễ hiểu, form giữ nguyên, nút bấm lại được'], { don: 'bản ghi vừa tạo để thử' });
C('P2', 'CL', 'Positive', 'Xuất Excel tải tệp đúng cột, tiếng Việt không lỗi', [
  'Tạo lớp «{N} Lớp thử» và ghi tổng số lớp N trên lưới Lớp học => Lớp «{N} Lớp thử» có trên lưới',
  'Bấm «Xuất Excel» ở Lớp học, mở tệp => Không có cột Thao tác; số dòng dữ liệu bằng N; tên lớp đủ dấu tiếng Việt; chép thứ tự cột, lệch thứ tự lưới thì ghi nhận (D-31)',
], { don: 'lớp' });
C('P2', 'DT', 'Positive', 'Lớp học: xuất Excel theo bộ lọc trạng thái đang áp dụng', [
  'Tạo lớp «{N} A» ở trạng thái Nháp và lớp «{N} B» đã công bố => Hai lớp có trạng thái khác nhau trên lưới Lớp học',
  'Ở Lớp học, lọc theo trạng thái của lớp «{N} B», ghi tổng K => Lưới có «{N} B», không có «{N} A»',
  'Bấm «Xuất Excel», mở tệp => Tệp có đúng K dòng, gồm «{N} B», không có «{N} A»; mọi dòng cùng trạng thái đã lọc, đủ mọi trang',
], { don: 'lớp' });
C('P3', 'EG', 'Negative', 'Lớp học: xuất Excel khi không có dữ liệu', [
  'Ở Lớp học, tìm «{N} không tồn tại» để ra 0 dòng => Lưới 0 dòng',
  'Bấm «Xuất Excel» => Báo không có dữ liệu hoặc tệp chỉ có tiêu đề; không lỗi. Nếu có tệp thì không có dòng dữ liệu',
]);
C('P2', 'EG', 'Negative', 'Ô bắt đầu bằng «=» không chạy công thức trong tệp xuất', [
  'Tạo lớp tên theo Test Data => Lưu được; nếu hệ chặn ngay khi tạo thì ghi nhận và kết thúc case, không chấm bước sau',
  'Xuất Excel, mở tệp => Tìm thấy dòng chứa «{N}»; không thấy → Blocked. Ô hiển thị nguyên chuỗi =1+1&"{N}" (có thể kèm dấu nháy đơn ở đầu) dưới dạng chữ. Nếu ô hiện 2{N} hoặc thanh công thức cho thấy ô đang là công thức → Failed',
], { don: 'lớp', data: 'Tên lớp: =1+1&"{N}"', pre: ['Chỉ chạy khi người dùng gọi tên lane security trong chính lượt chạy; chưa gọi → Not test'] });
G('UIWCH › [CL] Popup');
for (const [pri, name, buoc] of [
  ['P2', 'đúng tiêu đề, nêu đúng đối tượng', 'Mở hộp xác nhận xóa bản ghi «{N}» => Tiêu đề đúng thao tác, nội dung nêu «{N}»'],
  ['P1', '«Hủy» không thực hiện hành động', 'Mở hộp xác nhận, bấm «Hủy», tải lại => Bản ghi còn nguyên'],
  ['P2', 'đóng bằng [X], Esc, bấm ngoài', 'Mở popup đăng ký của khách, đóng bằng [X], Esc, bấm ngoài => Đóng hoặc giữ nguyên theo thiết kế, không thực hiện hành động'],
  ['P3', 'giữ focus trong popup, khóa nền', 'Mở popup, Tab nhiều lần, cuộn chuột => Focus không ra ngoài; nền không cuộn'],
  ['P3', 'vừa màn 390px và zoom 200%', 'Mở popup ở 390px và zoom 200% => Thấy đủ nút, cuộn được'],
]) C(pri, 'CL', 'Positive', `Popup: ${name}`, [buoc], { don: 'điểm học', pre: ['Bản ghi «{N}» (điểm học) vừa tạo'] });

// ── Lưới ──
G('UIWCH › [BVA] Lưới và phân trang');
for (const [pri, tech, cov, name, buoc] of [
  ['P2', 'BVA', 'Boundary', 'đủ một trang', 'Lọc theo tiền tố, có số bản ghi bằng cỡ trang N (đo trên UI) => 1 trang, không có trang 2'],
  ['P1', 'BVA', 'Boundary', 'N + 1 bản ghi sang trang 2', 'Thêm 1 bản ghi => Trang 2 có đúng 1 dòng'],
  ['P2', 'CL', 'Positive', 'nút trước / sau khóa đúng ở đầu và cuối', 'Ở trang 1 và trang cuối => Trước khóa ở trang 1, Sau khóa ở trang cuối'],
  ['P1', 'CL', 'Positive', 'chuyển trang giữ bộ lọc và sắp xếp', 'Đang lọc, bấm trang 2 => Vẫn đúng lọc và thứ tự'],
  ['P2', 'EG', 'Negative', 'tham số trang bất hợp lệ trên URL', 'Sửa page=-1, abc, 999999 trên URL => Không 500, về trang hợp lệ hoặc rỗng có thông báo'],
  ['P2', 'CL', 'Positive', 'bộ cột, thứ tự cột đúng design', 'Đọc tiêu đề cột lưới Lớp học, Tài khoản => Lớp học: Lớp học, Điểm học tập, Hình thức, Buổi đã học, Thời gian, Trạng thái, Thao tác; Tài khoản: Cán bộ, Đơn vị, Vai trò, Điện thoại, Đăng nhập gần nhất, Trạng thái, Thao tác'],
  ['P3', 'CL', 'Output conformance', 'căn lề, hover dòng, chữ dài', 'Rê chuột qua dòng có tên dài => Đổi nền; chữ dài cắt «…» có tooltip hoặc xuống dòng'],
  ['P2', 'CL', 'Positive', 'cột Thao tác đúng theo quyền', 'So cột Thao tác giữa BGD_A và CB_A => Chỉ hiện nút vai đó dùng được'],
  ['P2', 'ST', 'Positive', 'bản ghi mới nằm đúng thứ tự mặc định', 'Tạo bản ghi «{N}», tải lại => Ghi vị trí; thứ tự mặc định ổn định sau F5'],
  ['P2', 'EP', 'Negative', 'trạng thái rỗng có thông báo', 'Tìm «xyz123abc» => Có thông báo không tìm thấy, bộ lọc vẫn dùng được'],
  ['P3', 'CL', 'Positive', 'có chỉ báo đang tải', 'Tải lại lưới, quan sát => Có loading / skeleton; không nhấp nháy «không có dữ liệu» trước khi có dữ liệu'],
]) C(pri, tech, cov, `Lưới: ${name}`, [buoc], { don: 'điểm học hoặc lớp', pre: ['Cần đủ bản ghi tiền tố QA-AUTOTEST tự tạo (N và N+1) cho case phân trang'] });

// ── Liên kết, xem chi tiết ──
G('UIWCH › [CL] Liên kết và xem chi tiết');
C('P2', 'CL', 'Positive', 'Liên kết header, footer không hỏng', ['Bấm mọi liên kết header, footer portal Trung tâm và Sở => Không 404, không trang trắng']);
C('P3', 'CL', 'Positive', 'Thẻ và tiêu đề mở được trong tab mới', ['Ctrl + bấm tên lớp, tiêu đề tin => Mở tab mới đúng bản ghi']);
C('P3', 'CL', 'Positive', 'Liên kết ngoài và liên hệ dùng đúng giao thức', ['Kiểm href số điện thoại, thư, liên kết ngoài => tel: / mailto:; liên kết mở tab mới có rel="noopener"']);
C('P2', 'CL', 'Error handling', 'Mở chi tiết bản ghi không tồn tại', ['Sửa id trên URL chi tiết lớp, hồ sơ, tin thành id không tồn tại => Thông báo không tìm thấy, không 500, không lộ dữ liệu']);
C('P2', 'CL', 'Positive', 'Chi tiết mở bằng URL trực tiếp và F5', ['Dán URL chi tiết lớp, khóa học, tin vào tab mới rồi F5 => Đúng bản ghi']);

// ── Đăng nhập / đăng xuất ──
G('UIWCH › [ST] Đăng nhập, đăng xuất');
C('P0', 'ST', 'Permission', 'Đăng xuất rồi Back / gọi lại URL quản trị bị chặn', ['BGD_A đăng xuất, nhấn Back, rồi gõ URL màn Lớp học => Chuyển tới đăng nhập, không thấy dữ liệu']);
C('P2', 'EP', 'Validation', 'Đăng nhập cán bộ sai mật khẩu báo lỗi tiếng Việt, không lộ tài khoản tồn tại', ['Trên SSO nhập tên không tồn tại và mật khẩu sai => Thông báo tiếng Việt chung, không nói tên có tồn tại'], { pre: ['Không dùng tài khoản thật cho lần thử sai'] });
C('P2', 'EP', 'Validation', 'Bỏ trống đăng nhập người dân', ['Bấm «Nhận mã xác nhận» khi ô trống => Báo lỗi tại trường Số điện thoại, giữ nguyên form, không gửi mã, không tạo bản ghi. Không hiện lỗi hoặc vẫn gửi → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]']);
C('P1', 'ST', 'State transition', 'Phiên hết hạn hoặc đăng xuất ở tab khác', ['Mở 2 tab, đăng xuất ở tab 1, bấm lưu / chuyển trang ở tab 2 => Về đăng nhập, không lỗi trắng, không lưu được']);

// ── SEO cổng công khai ──
G('UIWCH › [CL] Kỹ thuật cổng công khai');
for (const [pri, name, buoc] of [
  ['P3', 'robots.txt, sitemap.xml, favicon', 'Gọi /robots.txt, /sitemap.xml, /favicon.ico trên 2 portal => Không 404'],
  ['P3', 'tiêu đề riêng theo trang', 'Đọc <title> trang chủ, khóa học, chi tiết khóa, chi tiết tin => Mỗi trang một tiêu đề theo nội dung'],
  ['P3', 'đúng một h1 mỗi trang', 'Đếm h1 ở 4 trang trên => Mỗi trang đúng 1'],
  ['P2', '404 có viewport và đường về trang chủ', 'Mở URL sai ở 390px => Trang 404 theo giao diện, có liên kết về trang chủ'],
  ['P2', 'Console không có lỗi đỏ', 'Mở F12 Console, đi qua các trang công khai => Ghi mọi lỗi; không có lỗi làm hỏng chức năng'],
]) C(pri, 'CL', 'Output conformance', `Cổng: ${name}`, [buoc]);

G('UIWCH › [EP] Chọn nhiều và phụ thuộc');
C('P1', 'EP', 'Validation', 'Thiếu Thôn bắt buộc bị chặn', ['Chọn Tỉnh và Xã, bỏ trống riêng «Thôn», các ô khác hợp lệ, gửi => Báo lỗi tại trường «Thôn», giữ nguyên form, không tạo tài khoản. Không hiện lỗi hoặc vẫn tạo tài khoản → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'], { pre: [DK], don: 'tài khoản (nếu lỡ tạo)' });
