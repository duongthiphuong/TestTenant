// Case riêng theo design — cổng công khai, đăng nhập/đăng ký, bảo mật & bù phủ. Blueprint: ../blueprint_web_20261223.md
import { make, P } from './_web-lib.mjs';

const { CASES, S, R, G, C } = make();
export { CASES };
export const SHEETS = {
  UIWPK: 'UIW - Khung công khai',
  UIWDN: 'UIW - Đăng nhập, đăng ký',
  UIWDK: 'UIW - Đăng ký lớp',
  UIWTC: 'UIW - Trang chủ',
  UIWKH: 'UIW - Khóa học',
  UIWTT: 'UIW - Tin tức',
  UIWSO: 'UIW - Cổng Sở',
  UIWBP: 'UIW - Bảo mật, bù phủ',
};

const PORTAL = 'Portal Trung tâm, chưa đăng nhập, cửa sổ 1366×768';
const LANE = 'Chỉ chạy khi gọi tên lane security trong lượt chạy; chưa gọi → Not test';
const LOPMO = 'BGD_A tạo và công bố lớp «{N}» (khóa học, điểm học cùng tiền tố), khai giảng ngày mai + 7';
const TKDAN = 'Người dân DAN_A tự đăng ký tài khoản mới bằng số điện thoại thử (bypass OTP, D-11), họ tên «{N}»';
const DONDK = 'đăng ký, lớp, tài khoản, điểm học, khóa học';

// ───────── KHUNG CÔNG KHAI ─────────
S('UIWPK', 'CK-GioiThieu / CK-KhoaHoc / CK-TinTuc .dc.html', PORTAL);

G('UIWPK › [ST] Tương phản cao');
C('P2', 'ST', 'Happy path', 'Bật «Tương phản cao» đổi giao diện mọi vùng, chữ đọc được', [
  'Mở trang Khóa học, bấm «Tương phản cao» => Header, nội dung, thẻ, footer đều đổi sang chế độ tương phản cao',
  'Đọc chữ trên nút, nhãn, liên kết, ô tìm => Không có chữ chìm vào nền; không có tính năng thì ghi «Spec mismatch»',
]);
C('P3', 'ST', 'State transition', 'Tắt «Tương phản cao» trở về giao diện thường', [
  'Bật «Tương phản cao» => Giao diện đổi',
  'Bấm lần nữa => Trở về đúng giao diện ban đầu',
]);
C('P3', 'ST', 'State transition', 'Tương phản cao được giữ khi chuyển trang và F5', [
  'Bật «Tương phản cao» ở Trang chủ => Giao diện đổi',
  'Bấm «Tin tức, thông báo» => Vẫn tương phản cao',
  'Nhấn F5 => Vẫn tương phản cao; không giữ thì ghi nhận [ASSUMPTION]',
]);
C('P3', 'PW', 'Combination', 'Bật đồng thời Chữ lớn và Tương phản cao không vỡ giao diện', [
  'Bật «Chữ lớn» rồi «Tương phản cao» ở trang Khóa học => Cả hai cùng áp dụng',
  'Đổi viewport 390px => Không tràn ngang, không chồng chữ, nút vẫn bấm được',
]);

G('UIWPK › [CL] Điều hướng');
C('P2', 'CL', 'Positive', 'Menu đang chọn nổi bật đúng trang', [
  'Bấm lần lượt Trang chủ, Khóa học, Tin tức, thông báo => Mỗi lần chỉ mục của trang đang đứng nổi bật',
  'Mở chi tiết một khóa học => Mục «Khóa học» vẫn nổi bật',
]);
C('P2', 'CL', 'Positive', '«Liên hệ» cuộn tới khối liên hệ từ mọi trang', [
  'Ở Trang chủ bấm «Liên hệ» => Cuộn tới khối LIÊN HỆ',
  'Lặp lại ở trang Khóa học và Chi tiết tin => Đều tới đúng khối liên hệ, không về trang trắng',
]);
C('P2', 'CL', 'Positive', '«Tìm kiếm trên trang» mở ô tìm và cho kết quả', [
  'Bấm nút «Tìm kiếm trên trang» => Mở ô tìm; không có nút thì ghi «Spec mismatch»',
  `Gõ «Tin học», Enter => ${P('Q-EL-195', 'design có nút nhưng không vẽ kết quả và phạm vi tìm; ghi nhận')}`,
], { data: 'Từ khóa thăm dò «Tin học»' });
C('P2', 'CL', 'Positive', 'Mobile: nút «Mở menu» mở và đóng đủ mục', [
  'Viewport 390px, mở trang Khóa học => Menu thu vào nút «Mở menu»',
  'Bấm «Mở menu» => Đủ Trang chủ, Khóa học, Tin tức, thông báo, Liên hệ, Đăng nhập',
  'Đóng menu => Trang dùng bình thường',
]);
C('P3', 'CL', 'Output conformance', 'Tên đơn vị ở header, hero, footer cùng một đơn vị', [
  'Đọc tên xã / phường ở dải trên, logo, hero, footer => Cùng một đơn vị; portal Đông Kinh phải là «Phường Đông Kinh» (D-14)',
]);

G('UIWPK › [CL] Tiếp cận');
C('P3', 'CL', 'Positive', '«Bỏ qua tới nội dung chính» hoạt động', [
  'Tải Trang chủ, nhấn Tab => Liên kết «Bỏ qua tới nội dung chính» hiện',
  'Nhấn Enter rồi Tab => Focus vào nội dung, không qua menu',
]);
C('P3', 'CL', 'Positive', 'Giảm chuyển động của hệ điều hành được tôn trọng ở trang chủ', [
  'DevTools › Rendering › prefers-reduced-motion: reduce, tải lại Trang chủ => Thẻ nổi và hiệu ứng không chuyển động [ASSUMPTION]',
]);

// ───────── ĐĂNG NHẬP, ĐĂNG KÝ ─────────
S('UIWDN', 'CK-DangNhap.dc.html', `${PORTAL}, màn đăng nhập người dân`);
G('UIWDN › [ST] Đăng nhập bằng số điện thoại');
C('P1', 'ST', 'Happy path', 'Số hợp lệ sang màn nhập mã, số hiện dạng che', [
  `${TKDAN}, rồi đăng xuất => Có tài khoản`,
  'Nhập số vừa đăng ký, bấm «Nhận mã xác nhận» => Sang màn «Nhập mã xác nhận», số dạng «09xx *** xxx»',
  'Nhập mã theo cách bypass của môi trường test => Đăng nhập thành công (D-11)',
], { don: 'tài khoản' });
C('P2', 'EP', 'Validation', 'Nhập «09…» cùng tiền tố +84 không thành +8409', [
  'Nhập số dạng «09…» vào ô sau +84, bấm «Nhận mã xác nhận» => Chấp nhận hoặc báo định dạng; số chuẩn hóa không thành «+8409…»',
  `Thử dạng «9…» => ${P('D-31', 'design có tiền tố +84, chưa rõ nhận cả hai dạng; ghi nhận')}`,
], { data: 'Số thử đã đăng ký, hai dạng «09…» và «9…»' });
C('P2', 'CL', 'Positive', 'Enter trong ô Số điện thoại bằng bấm «Nhận mã xác nhận»', [
  'Nhập số thử đã đăng ký, nhấn Enter => Sang màn nhập mã, chỉ 1 request gửi mã',
], { data: 'Số thử của DAN_A' });
C('P2', 'EG', 'Negative', 'Bấm «Nhận mã xác nhận» liên tiếp chỉ gửi một mã', [
  'Mở F12 › Network (Preserve log), nhập số thử => Sẵn sàng đo',
  'Bấm «Nhận mã xác nhận» 5 lần thật nhanh => Chỉ 1 request gửi mã; nút khóa trong lúc chờ',
], { data: 'Số thử của DAN_A' });
C('P2', 'CL', 'Positive', '«Về trang chủ» và «Tạo tài khoản» đúng đích', [
  'Bấm «Về trang chủ» => Về Trang chủ portal',
  'Quay lại màn đăng nhập, bấm «Tạo tài khoản» => Mở màn đăng ký',
]);

R('CK-DangKy.dc.html', `${PORTAL}, màn «Tạo tài khoản»`);
G('UIWDN › [DT] Đăng ký tài khoản');
C('P0', 'DT', 'Business rule', 'Đăng ký phải có ô tự tích đồng ý xử lý dữ liệu, không tích sẵn', [
  `Mở form đăng ký, tìm ô đồng ý => ${P('D-33', 'design: không có ô đồng ý dữ liệu; D-33 Q-EL-73: phải tự tick, không tick sẵn, không đồng ý thì không tạo được tài khoản')}`,
  'Nếu có ô: đọc trạng thái ban đầu rồi bấm «Đăng ký» khi chưa tick => Ô không tick sẵn; không tạo được tài khoản (D-33)',
], { data: 'Số thử chưa đăng ký, họ tên «{N}»', don: 'tài khoản (nếu lỡ tạo được)' });
C('P1', 'DT', 'Business rule', 'CCCD từ 14 tuổi: form có ô nhập hay không', [
  `Đọc các ô của form đăng ký => ${P('Q-EL-159', 'design: không có ô CCCD; D-33 Q-EL-11/67: từ 14 tuổi cần CCCD và nối hồ sơ theo CCCD')}`,
]);
C('P3', 'CL', 'Output conformance', 'Câu gợi ý dưới ô Số điện thoại và Thôn đúng design', [
  'Đọc gợi ý dưới ô Số điện thoại => «Dùng để đăng nhập và nhận lịch học.»',
  'Đọc gợi ý dưới ô Thôn => «Dùng để gợi ý lớp học gần bạn»; khác chữ thì ghi «Spec mismatch»',
]);
C('P2', 'ST', 'State transition', 'Xã, Thôn khóa khi chưa chọn cấp trên', [
  'Mở form, bấm ô «Xã, phường» khi chưa chọn tỉnh => Ô khóa hoặc không có giá trị [ASSUMPTION]',
  'Chọn tỉnh => Ô Xã mở, chỉ xã của tỉnh đó; Thôn vẫn khóa',
  'Chọn xã => Ô Thôn mở, chỉ thôn của xã đó',
]);

R('CK-NhapMa.dc.html', `${PORTAL}, màn «Nhập mã xác nhận» sau khi yêu cầu mã bằng số thử`);
const OTP = 'Môi trường đang bypass OTP (D-11, D-29 Q-EL-30) → Not test';
G('UIWDN › [EP] 6 ô mã');
C('P2', 'CL', 'Positive', 'Gõ 1 số tự nhảy sang ô kế', [
  'Gõ lần lượt 1,2,3,4,5,6 vào ô «Chữ số 1» => Con trỏ tự sang ô kế, đủ 6 ô [ASSUMPTION]',
], { data: '123456' });
C('P2', 'CL', 'Positive', 'Backspace lùi ô và xóa số', [
  'Gõ 3 số rồi nhấn Backspace 2 lần => Xóa lùi từng ô, con trỏ lùi theo',
  'Gõ tiếp => Số vào đúng ô đang đứng',
], { data: '123' });
C('P1', 'EP', 'Positive', 'Dán 6 số điền đủ 6 ô', [
  'Copy «123456», focus ô 1, Ctrl V => 6 ô nhận đúng thứ tự 1–6',
], { data: '123456' });
C('P2', 'EP', 'Validation', '6 ô mã không nhận chữ, ký tự đặc biệt', [
  'Gõ «a», «@», « » vào ô 1 => Ô vẫn trống',
  'Dán «12ab56» => Không điền chữ vào ô',
], { data: 'a, @, khoảng trắng, «12ab56»' });
C('P1', 'BVA', 'Boundary', 'Thiếu số thì không xác nhận được', [
  'Gõ 5 số, bấm «Xác nhận» => Không đăng nhập; nút khóa hoặc có thông báo thiếu mã',
  'Gõ đủ 6 số => «Xác nhận» bấm được',
], { data: '12345 rồi 6' });
C('P3', 'EG', 'Positive', 'Tự điền mã SMS trên điện thoại', [
  'Trên điện thoại nhận được SMS mã, mở bàn phím ở ô mã => Ghi nhận bàn phím có gợi ý tự điền; không chấm',
], { pre: [OTP, 'Cần điện thoại thật nhận SMS'] });
G('UIWDN › [ST] Quy tắc OTP');
C('P0', 'EP', 'Negative', '[Portal] Mã sai bị từ chối', [
  'Nhập mã khác mã nhận được, bấm «Xác nhận» => Báo mã sai, không đăng nhập (D-29 Q-EL-30)',
  'Nhập đúng mã => Đăng nhập được (đối chứng)',
], { pre: [OTP] });
C('P0', 'ST', 'Negative', '[Portal] Mã đã dùng không dùng lại được', [
  'Đăng nhập bằng mã hợp lệ rồi đăng xuất => Đăng nhập được',
  'Yêu cầu mã mới, nhập lại mã cũ => Bị từ chối (D-29)',
], { pre: [OTP] });
C('P1', 'BVA', 'Boundary', '[Portal] Mã quá 10 phút bị từ chối', [
  'Yêu cầu mã, chờ 11 phút => Chưa nhập',
  'Nhập mã đó, bấm «Xác nhận» => Bị từ chối (D-29)',
], { pre: [OTP] });
C('P0', 'EG', 'Negative', 'Thử sai liên tục bị giới hạn', [
  'Nhập mã sai liên tiếp tối đa 10 lần, đếm số lần => Trước lần thứ 10 bị chặn hoặc khóa tạm; ghi số lần (D-29)',
  'Nhập đúng mã ngay sau khi bị chặn => Không vào được bằng mã đó',
], { pre: [OTP, LANE, 'Dùng số thử riêng'] });
G('UIWDN › [ST] Gửi lại mã');
C('P2', 'ST', 'State transition', 'Đang đếm ngược thì không gửi lại được', [
  'Đọc «Gửi lại sau 00:xx» => Đồng hồ giảm; ghi số giây ban đầu, không chấm (D-29)',
  'Bấm vào dòng «Gửi lại» khi đang đếm => Không gửi request',
]);
C('P2', 'ST', 'State transition', 'Hết đếm ngược gửi lại được, mã cũ mất hiệu lực', [
  'Chờ đồng hồ về 0 => Có nút «Gửi lại» bấm được',
  'Bấm «Gửi lại», nhập mã cũ => Bị từ chối [ASSUMPTION]; đang bypass thì riêng bước này Not test',
]);
C('P2', 'CL', 'Positive', '«Đổi số» về màn nhập số và sửa được', [
  'Bấm «Đổi số» => Về màn đăng nhập, ô số sửa được',
  'Nhập số thử khác, bấm «Nhận mã xác nhận» => Màn mã hiện số mới dạng che',
], { data: 'Hai số thử' });

// ───────── ĐĂNG KÝ LỚP ─────────
S('UIWDK', 'CK-DangKyKhoaHoc-Khach.dc.html', `${PORTAL}; có lớp QA-AUTOTEST đang mở đăng ký`);
G('UIWDK › [ST] Khách chưa đăng nhập');
C('P1', 'ST', 'Happy path', '«Đăng ký lớp này» khi chưa đăng nhập hiện popup đúng lớp', [
  `${LOPMO} => Lớp hiện trên portal`,
  'Mở chi tiết khóa, bấm «Đăng ký lớp này» => Popup «Đăng nhập để đăng ký lớp học» nêu đúng tên lớp và ngày khai giảng',
  'Bấm «Đóng» => Popup đóng, ở lại trang khóa',
], { don: DONDK });
C('P1', 'ST', 'Cross-module', 'Đăng nhập từ popup quay lại phiếu đúng lớp', [
  `${LOPMO}; ${TKDAN}, đăng xuất => Sẵn sàng`,
  'Bấm «Đăng ký lớp này», chọn «Đăng nhập», đăng nhập DAN_A => Quay về phiếu đăng ký của đúng lớp đã chọn',
], { don: DONDK });
C('P1', 'ST', 'Cross-module', 'Tạo tài khoản mới từ popup quay lại đúng lớp', [
  `${LOPMO} => Lớp hiện trên portal`,
  'Bấm «Đăng ký lớp này», chọn «Tạo tài khoản mới», đăng ký DAN_B => Sau đăng ký về phiếu đúng lớp đó [ASSUMPTION]',
], { don: DONDK });

R('CK-DangKyKhoaHoc.dc.html', `${PORTAL}; người dân DAN_A đăng nhập; lớp QA-AUTOTEST đang mở`);
G('UIWDK › [DT] Thông tin điền sẵn');
C('P1', 'DT', 'Happy path', 'Phiếu điền sẵn họ tên, SĐT, email, xã, thôn từ hồ sơ', [
  `${TKDAN} có xã, thôn, không email; ${LOPMO} => Sẵn sàng`,
  'Mở phiếu đăng ký lớp => Họ tên, SĐT (chỉ đọc, «Đã xác minh»), Xã, Thôn đúng như đã đăng ký',
  'Đọc ô Email => Trống, ghi «Hồ sơ chưa có email»',
], { don: DONDK });
C('P1', 'DT', 'Business rule', 'Sửa trên phiếu không đổi hồ sơ tài khoản', [
  `${TKDAN}; ${LOPMO} => Sẵn sàng`,
  'Trên phiếu đổi Họ tên thành «{N} sửa», tick đồng ý, bấm «Gửi đăng ký» => Gửi được',
  'Mở hồ sơ tài khoản => Họ tên vẫn «{N}»',
], { don: DONDK });
C('P2', 'ST', 'Positive', '«Sửa hồ sơ» mở đúng hồ sơ, quay lại phiếu còn dữ liệu', [
  `${TKDAN}; ${LOPMO} => Sẵn sàng`,
  'Trên phiếu nhập Ghi chú «{N} ghi chú», bấm «Sửa hồ sơ» => Mở hồ sơ của DAN_A',
  'Quay lại phiếu => Đúng lớp, ghi chú còn [ASSUMPTION]',
], { don: DONDK });
G('UIWDK › [BVA] Hạn đăng ký và chỗ còn');
C('P1', 'BVA', 'Boundary', 'Quá «Hạn đăng ký»: ghi nhận có chặn gửi phiếu và mở URL trực tiếp không', [
  `${LOPMO} có hạn đăng ký = hôm qua (nếu form cho đặt) => ${P('Q-EL-161', 'design có «Hạn đăng ký»; decisions chưa nói ai đặt và quá hạn thì sao')}`,
  'Mở URL phiếu của lớp đó bằng DAN_A, gửi => Ghi nhận có nhận đăng ký hay chặn; không đặt được hạn thì Blocked',
], { don: DONDK });
C('P2', 'BVA', 'Boundary', 'Đúng ngày hạn vẫn gửi được', [
  `${LOPMO} có hạn đăng ký = hôm nay; ${TKDAN} => Sẵn sàng`,
  `Gửi đăng ký => ${P('Q-EL-161', 'chưa chốt hạn có bao gồm ngày hạn; ghi nhận')}`,
], { don: DONDK });
C('P2', 'DT', 'Business rule', '«Còn x/y chỗ» cập nhật sau đăng ký', [
  `${LOPMO} số lượng 5; ${TKDAN} => Trang lớp hiện «Còn 5 / 5 chỗ»`,
  'DAN_A gửi đăng ký, mở lại trang khóa => Ghi số còn lại: 4/5 nếu giữ chỗ ngay (D-25); vẫn 5/5 thì liên quan bước chờ xác nhận [PENDING Q-EL-160] — ghi nhận',
], { don: DONDK });
G('UIWDK › [ST] Sau khi gửi');
C('P1', 'ST', 'State transition', 'Màn «Đã gửi đăng ký» hiện SĐT che và câu xác nhận 2 ngày làm việc', [
  `${TKDAN}; ${LOPMO} => Sẵn sàng`,
  'Tick đồng ý, bấm «Gửi đăng ký» => Hiện «Đã gửi đăng ký», SĐT dạng che',
  `Đọc câu «Trung tâm sẽ gọi … xác nhận trong 2 ngày làm việc» => ${P('Q-EL-160', 'design: chờ Trung tâm gọi xác nhận mới vào lớp; D-22: dân tự đăng ký, không cần phê duyệt tài khoản; D-25: chỉ chờ khi hết chỗ')}`,
], { don: DONDK });
C('P1', 'CL', 'Cross-module', '«Xem đăng ký của tôi» thấy bản ghi vừa gửi', [
  `${TKDAN}; ${LOPMO}; gửi đăng ký => Gửi được`,
  'Bấm «Xem đăng ký của tôi» => Có đúng 1 đăng ký của lớp «{N}»',
], { don: DONDK });
C('P2', 'CL', 'Positive', '«Xem lớp học khác» về danh mục khóa học', [
  `${TKDAN}; ${LOPMO}; gửi đăng ký => Gửi được`,
  'Bấm «Xem lớp học khác» => Mở trang danh mục khóa học, vẫn đăng nhập',
], { don: DONDK });
C('P2', 'EG', 'Negative', 'Back / F5 sau khi gửi không tạo đăng ký thứ hai', [
  `${TKDAN}; ${LOPMO}; gửi đăng ký => Gửi được`,
  'Nhấn F5 rồi Back, thử gửi lại => Không gửi được lần hai, báo đã đăng ký (D-25)',
  'BGD_A đếm học viên của lớp => Đúng 1 dòng cho DAN_A',
], { don: DONDK });

// ───────── TRANG CHỦ ─────────
S('UIWTC', 'CK-GioiThieu.dc.html', `${PORTAL}, Trang chủ`);
G('UIWTC › [CL] Khối và liên kết');
C('P2', 'CL', 'Happy path', 'CTA ở hero đi đúng đích', [
  'Bấm «Xem khóa học đang mở» => Tới khối / trang khóa học đang mở',
  'Về Trang chủ, bấm «Liên hệ Trung tâm» => Cuộn tới khối liên hệ',
]);
C('P2', 'CL', 'Positive', '3 thẻ nổi ở hero mở đúng lớp / tin', [
  'Bấm thẻ «ĐANG MỞ ĐĂNG KÝ» => Mở đúng lớp ghi trên thẻ',
  'Bấm thẻ «HỌC TRỰC TUYẾN», rồi thẻ «THÔNG BÁO» => Mở đúng lớp / tin ghi trên thẻ; thẻ không bấm được thì ghi nhận',
]);
C('P2', 'DT', 'Cross-module', '4 số liệu khớp danh sách tương ứng', [
  'Ghi 4 số ở khối số liệu => Có đủ lớp đang mở, điểm học, lượt học, miễn phí',
  'Đếm lớp đang mở ở trang Khóa học và điểm học ở khối Điểm học tập => Khớp; không chấm giá trị mẫu (D-14)',
]);
C('P2', 'DT', 'Business rule', 'Khối khóa học chỉ có lớp đang mở đăng ký, xếp sắp khai giảng trước', [
  'BGD_A công bố lớp «{N} A» khai giảng ngày mai + 2 và kết thúc một lớp «{N} B» => Sẵn sàng',
  'Mở Trang chủ => «{N} A» đứng theo ngày khai giảng gần nhất; không có «{N} B» (D-35, D-24)',
], { don: 'lớp' });
C('P2', 'DT', 'Permission', 'Khối tài liệu chỉ có tài liệu công khai, meta đúng loại', [
  'BGD_A đăng 1 tài liệu công khai «{N} CK» và 1 tài liệu nội bộ «{N} NB» => Đăng được',
  'Mở Trang chủ, trang tài liệu => Thấy «{N} CK», không thấy «{N} NB» (D-33 Q-EL-105)',
  'Đọc meta các thẻ => Video ghi phút, PDF ghi trang, bài giảng / âm thanh ghi số bài',
], { don: 'tài liệu' });
C('P2', 'DT', 'Business rule', 'Khối tin xếp mới nhất trước', [
  'Đọc ngày của 4 tin ở khối «Mới cập nhật» => Ngày giảm dần',
  'So với trang Tin tức => 4 tin này là 4 tin mới nhất',
]);
C('P3', 'CL', 'Positive', 'Các liên kết «Xem tất cả» tới đúng trang', [
  'Bấm «Xem tất cả khóa học», «Xem tất cả tin» => Tới đúng danh mục khóa học, trang tin',
  `Bấm «Xem tất cả tài liệu», «Xem tất cả địa điểm» => ${P('Q-EL-169', 'design không vẽ trang đích; menu trang chủ có «Tài liệu», trang khác không')}`,
]);
C('P2', 'CL', 'Cross-module', 'Điểm học lấy đúng danh mục điểm học', [
  'BGD_A thêm điểm học «{N}» => Thêm được',
  'Tải lại Trang chủ, mở khối Điểm học tập / «Xem tất cả địa điểm» => Có «{N}» đúng địa chỉ; không tự hiện thì ghi nhận điều kiện hiển thị',
], { don: 'điểm học' });
C('P3', 'EG', 'Error handling', 'Ảnh thiếu thì có ảnh thay thế, không vỡ thẻ', [
  'BGD_A công bố lớp «{N}» không tải ảnh => Công bố được',
  'Mở Trang chủ => Thẻ có ảnh thay thế, không hiện icon ảnh hỏng, chiều cao thẻ đều',
], { don: 'lớp' });
G('UIWTC › [CL] Nội dung');
C('P3', 'CL', 'Output conformance', 'Không còn chữ giữ chỗ trên trang chủ', [
  'Tìm (Ctrl F) «[Họ tên», «[Địa chỉ», «[Số điện thoại]», «[Địa chỉ thư]» => Không còn chuỗi nào trên bản giao',
]);
C('P3', 'CL', 'Output conformance', '«Giờ tiếp nhận» ở khối thông tin và footer thống nhất', [
  'Đọc giờ tiếp nhận ở khối Thông tin Trung tâm và footer => Hai nơi không mâu thuẫn; design ghi 07:30–17:00 và 07:30–11:30, 13:30–17:00 → lệch thì ghi «Spec mismatch»',
]);

// ───────── KHÓA HỌC ─────────
S('UIWKH', 'CK-KhoaHoc.dc.html', `${PORTAL}, trang Khóa học; có ≥2 chủ đề, ≥2 hình thức`);
G('UIWKH › [DT] Panel lọc');
C('P2', 'CL', 'Happy path', '«Bộ lọc» đóng mở panel, số huy hiệu bằng số giá trị đang chọn', [
  'Bấm «Bộ lọc» => Panel mở có Tình trạng, Chủ đề, Hình thức học, Điểm học tập',
  'Chọn 2 giá trị => Huy hiệu trên nút ghi 2 (cộng giá trị mặc định nếu có)',
  'Bấm «Bộ lọc» => Panel đóng, kết quả và huy hiệu giữ nguyên',
]);
C('P2', 'CL', 'Output conformance', 'Chọn từ 2 giá trị thì ô hiện «giá trị đầu +n»', [
  'Trong ô Chủ đề chọn 3 giá trị => Ô hiện tên giá trị đầu kèm «+2»',
  'Bỏ còn 1 giá trị => Hiện đúng tên, không «+n»',
]);
C('P2', 'CL', 'Positive', 'Mỗi lúc chỉ một danh sách mở, bấm ngoài thì đóng', [
  'Mở ô Chủ đề rồi mở ô Hình thức => Danh sách Chủ đề đóng',
  'Bấm vùng trống ngoài panel => Danh sách đóng, lựa chọn giữ nguyên',
]);
C('P2', 'ST', 'Positive', 'Chip «Bỏ lọc …» gỡ đúng một giá trị', [
  'Chọn 2 chủ đề và 1 hình thức => Có 3 chip',
  'Bấm bỏ 1 chip chủ đề => Chỉ giá trị đó bị bỏ tick; 2 chip còn lại; kết quả cập nhật',
]);
C('P1', 'PW', 'Combination', 'Nhiều nhóm lọc là giao, trong một nhóm là hợp', [
  'Chọn 2 chủ đề => Kết quả gồm lớp thuộc một trong hai chủ đề [ASSUMPTION]',
  'Chọn thêm Hình thức = Trực tiếp => Chỉ còn lớp Trực tiếp thuộc hai chủ đề đó [ASSUMPTION]',
]);
C('P2', 'DT', 'Business rule', 'Số đếm cạnh mỗi giá trị khớp kết quả', [
  'Bỏ hết lọc, ghi số đếm cạnh 1 chủ đề => Có số k',
  'Chỉ chọn chủ đề đó => «n khóa học» = k',
]);
C('P2', 'ST', 'Output conformance', 'Trạng thái lọc mặc định khi mở trang', [
  `Mở trang Khóa học lần đầu (cửa sổ ẩn danh), ghi lọc đang chọn => ${P('D-35', 'design: chọn sẵn «Mở đăng ký» + «Tin học» nhưng vẫn hiện thẻ chủ đề khác, có «Đã đóng (13)»; D-35 Q-EL-108: ẩn lớp kết thúc / khóa khỏi danh sách đăng ký')}`,
  'Nếu lọc được «Đã đóng», chọn => Ghi nhận có hiện lớp đã kết thúc / khóa không (D-35: không được hiện để đăng ký)',
]);
C('P2', 'DT', 'Business rule', '«n khóa học» khớp số thẻ trên mọi trang', [
  'Đọc «n khóa học» => Ghi n',
  'Đếm thẻ qua tất cả các trang => Tổng bằng n, không thẻ trùng',
]);
C('P3', 'ST', 'Positive', 'Back từ chi tiết giữ bộ lọc', [
  'Chọn 1 chủ đề, mở chi tiết một khóa => Vào chi tiết',
  'Nhấn Back => Bộ lọc và kết quả như trước [ASSUMPTION]',
]);

R('CK-KhoaHoc-Mobile.dc.html', 'Portal Trung tâm, chưa đăng nhập, viewport 390×844, trang Khóa học');
G('UIWKH › [CL] Riêng mobile');
C('P2', 'CL', 'Positive', '390px: panel lọc và danh sách chọn không tràn màn, cuộn được', [
  'Bấm «Bộ lọc» => Panel nằm trọn chiều ngang',
  'Mở từng danh sách chọn, cuộn đến giá trị cuối => Cuộn được, chọn được; trang không cuộn ngang',
]);
C('P2', 'ST', 'Positive', '«Cài đặt hiển thị» bật chữ lớn và tương phản cao', [
  'Bấm «Cài đặt hiển thị: chữ lớn, tương phản cao» => Mở hai tùy chọn',
  'Bật lần lượt hai tùy chọn => Giao diện áp dụng, không tràn ngang',
]);
C('P2', 'CL', 'Output conformance', 'Thẻ khóa xếp một cột, nút đủ vùng chạm', [
  'Cuộn danh sách => Thẻ xếp một cột, ảnh không méo',
  'Đo chiều cao «Xem chi tiết», «Bộ lọc» => Đo và ghi px; phần tử dưới 24px → ghi phát hiện [ASSUMPTION], không Failed',
]);
C('P2', 'PW', 'Cross-module', 'Tìm, lọc, sắp xếp trên mobile cho cùng kết quả như desktop', [
  'Ở 1366px: tìm «Tin», chọn 1 hình thức, ghi danh sách kết quả theo thứ tự => Có danh sách',
  'Ở 390px: làm y hệt => Cùng số lượng, cùng thứ tự',
], { data: 'Từ khóa «Tin»' });

R('CK-KhoaHoc-ChiTiet.dc.html', `${PORTAL}, chi tiết khóa học`);
G('UIWKH › [DT] Chọn lớp');
C('P1', 'DT', 'Happy path', 'Thẻ lớp đúng địa điểm, lịch, khai giảng, hạn, chỗ còn', [
  `${LOPMO}, số lượng 30, có lịch học => Công bố được`,
  'Mở chi tiết khóa => Thẻ lớp «{N}» có địa điểm, lịch, ngày khai giảng, hạn đăng ký, «Còn 30 / 30 chỗ» đúng như đã nhập; không có trường hạn thì ghi «Spec mismatch»',
], { don: DONDK });
C('P2', 'DT', 'Business rule', 'Thanh tiến độ chỗ khớp số', [
  `${LOPMO}, số lượng 4; BGD_A ghi danh 1 học viên => Thẻ «Còn 3 / 4»`,
  'Đọc thanh tiến độ (aria-valuenow / độ dài) => Tương ứng 1/4 hoặc 3/4, cùng quy ước ở mọi thẻ',
], { don: 'ghi danh, hồ sơ, lớp, khóa học, điểm học' });
C('P2', 'DT', 'Business rule', '«Số lớp đang mở: n còn chỗ · m đã đủ» khớp thẻ', [
  'BGD_A tạo khóa «{N}» với 2 lớp còn chỗ và 1 lớp 1 chỗ đã ghi danh đủ, công bố => Sẵn sàng',
  'Mở chi tiết khóa => «2 lớp còn chỗ · 1 lớp đã đủ», khớp 3 thẻ',
], { don: DONDK });
C('P0', 'ST', 'Business rule', 'Lớp hết chỗ: vào danh sách chờ được hay chỉ «Đã đủ học viên»', [
  'BGD_A công bố lớp «{N}» số lượng 1, ghi danh đủ 1 => Lớp hết chỗ',
  `DAN_A mở chi tiết khóa => ${P('D-25', 'design: thẻ «Hết chỗ» – «Đã đủ học viên», không có nút đăng ký; D-25, D-33 Q-EL-61: hết chỗ thì người đăng ký thừa vào danh sách chờ')}`,
  'Nếu có nút đăng ký / vào chờ: DAN_A gửi => Vào danh sách chờ, sĩ số vẫn 1/1 (D-25)',
], { don: DONDK });
C('P1', 'BVA', 'Negative', 'Lớp quá hạn đăng ký không còn nút đăng ký', [
  `${LOPMO} có hạn đăng ký hôm qua (nếu đặt được) => ${P('Q-EL-161', 'design hiện «Hạn đăng ký»; decisions chưa chốt')}`,
  'Mở chi tiết khóa => Ghi nhận còn nút «Đăng ký lớp này» không; không đặt được hạn thì Blocked',
], { don: DONDK });
C('P2', 'EP', 'Negative', 'Khóa không còn lớp mở thì có trạng thái rỗng', [
  'BGD_A tạo khóa «{N}» có 1 lớp, công bố rồi kết thúc => Không còn lớp mở',
  'Mở URL chi tiết khóa => Phần «Chọn lớp học» báo chưa có lớp đang mở, không thẻ rỗng, không lỗi (D-24)',
], { don: DONDK });
C('P2', 'EG', 'Error handling', 'URL khóa chưa công bố / không tồn tại hiện trang lỗi thân thiện', [
  'BGD_A tạo khóa «{N}» không công bố lớp nào, lấy id => Có id',
  'Khách mở URL chi tiết với id đó => Không lộ nội dung nháp',
  'Sửa id thành giá trị không tồn tại => Trang không tìm thấy tiếng Việt, có đường về; không stack trace',
], { don: 'khóa học', data: 'Khóa «{N}» và id không tồn tại «00000000-0000-0000-0000-000000000000»' });

// ───────── TIN TỨC ─────────
S('UIWTT', 'CK-TinTuc.dc.html', `${PORTAL}, trang «Tin tức, thông báo»`);
G('UIWTT › [EP] Tabs và cột phụ');
C('P2', 'DT', 'Happy path', 'Số trên tab khớp số bài, Tất cả bằng tổng 3 loại', [
  'Đọc số trên 4 tab => Tất cả = Thông báo + Tin hoạt động + Văn bản',
  'Mở từng tab, đếm bài qua các trang (kể cả bài nổi bật) => Khớp số trên tab',
]);
C('P2', 'EP', 'Positive', 'Đổi tab lọc đúng loại và phân trang về trang 1', [
  'Ở tab Tất cả sang trang 2, bấm tab «Thông báo» => Đang ở trang 1',
  'Đọc nhãn loại từng bài => Đều là «Thông báo»',
]);
C('P3', 'EP', 'Negative', 'Tab không có bài hiện trạng thái rỗng', [
  'Mở tab có số 0 => Có thông báo chưa có bài, không trang trắng, không lỗi',
], { pre: ['Cần một loại chưa có bài; không có → Blocked'] });
C('P2', 'CL', 'Output conformance', 'Bài nổi bật không lặp lại trong danh sách', [
  'Ghi tiêu đề bài nổi bật => Có tiêu đề',
  'Đọc danh sách bên dưới qua các trang => Không lặp bài đó [ASSUMPTION]',
]);
C('P2', 'DT', 'Business rule', '«Cần chú ý» chỉ có hạn / khai giảng chưa qua', [
  'Đọc ngày của từng dòng «Cần chú ý» => Đều từ hôm nay trở đi [ASSUMPTION]',
]);
C('P3', 'CL', 'Output conformance', 'Số chỗ ở cột phụ cùng cách ghi với thẻ lớp', [
  `So «x/y» ở cột «Khóa học đang mở đăng ký» với «Còn a / y chỗ» trên thẻ cùng lớp => ${P('D-31', 'design: cột phụ ghi «12/30» không nói là còn hay đã đăng ký; thẻ ghi «Còn 8 / 30 chỗ»')}`,
]);

R('CK-TinChiTiet.dc.html', `${PORTAL}, chi tiết một tin`);
G('UIWTT › [CL] Đính kèm, in, lỗi');
C('P1', 'CL', 'Happy path', '«Tải về» đúng tệp, tên, loại, dung lượng', [
  'BGD_A đăng và công bố tin «{N}» đính kèm 1 PDF => Công bố được',
  'Khách mở tin, đọc khối «Tệp đính kèm» => Tên, loại PDF, dung lượng đúng tệp đã tải lên',
  'Bấm «Tải về» => Tệp tải về mở được, nội dung trùng tệp gốc',
], { don: 'tin bài', data: 'Tin «{N}» + tệp PDF tổng hợp 2 trang' });
C('P3', 'EP', 'Negative', 'Tin không có tệp, ảnh, khóa liên quan thì ẩn khối', [
  'BGD_A công bố tin «{N}» chỉ có tiêu đề và nội dung => Công bố được',
  'Khách mở tin => Không có khung «Tệp đính kèm», khung ảnh rỗng, nút «Xem khóa học liên quan»',
], { don: 'tin bài' });
C('P3', 'CL', 'Output conformance', '«In trang» chỉ in nội dung bài', [
  'Mở tin, bấm «In trang» => Mở hộp thoại in',
  'Xem bản xem trước => Có tiêu đề, ngày, nội dung; không có menu, cột «Tin mới khác»; lệch thì ghi nhận',
]);
C('P2', 'CL', 'Positive', '«Tin mới khác» không gồm bài đang xem', [
  'Mở tin mới nhất => Khối «Tin mới khác» không có chính bài đó',
  'Bấm một tin trong khối => Mở đúng tin, khối cập nhật',
]);
C('P1', 'ST', 'Permission', 'URL tin đã gỡ / nháp không lộ nội dung', [
  'BGD_A công bố tin «{N}», chép URL => Khách mở được (đối chứng)',
  'BGD_A gỡ tin, khách mở lại URL => Trang không tìm thấy / đã gỡ; không lộ tiêu đề, nội dung (D-33 Q-EL-06)',
  'BGD_A lưu nháp tin thứ hai «{N} nháp», khách mở URL => Không xem được',
], { don: 'tin bài' });

// ───────── CỔNG SỞ ─────────
S('UIWSO', 'CK-So-TrangChu.dc.html', 'Portal Sở, chưa đăng nhập, cửa sổ 1366×768, trang chủ');
G('UIWSO › [ST] Carousel');
C('P2', 'ST', 'Happy path', 'Nút Trước / Sau quay vòng 3 tin', [
  'Bấm Sau 3 lần => Lần lượt 02, 03 rồi về 01',
  'Bấm Trước 1 lần ở 01 => Sang 03',
]);
C('P2', 'CL', 'Positive', 'Bấm chấm 01–03 tới đúng tin, chấm đang chọn nổi bật', [
  'Bấm chấm 03, rồi 01, rồi 02 => Hiện đúng tin tương ứng; chỉ chấm đó nổi bật',
]);
C('P2', 'ST', 'State transition', 'Carousel tự chuyển, «Tạm dừng» dừng, «Tiếp tục» chạy lại', [
  'Không thao tác 30 giây => Tin tự đổi; ghi chu kỳ',
  'Bấm «Tạm dừng», chờ 30 giây => Tin không đổi',
  'Bấm «Tiếp tục» => Tin lại tự đổi',
]);
C('P3', 'CL', 'Positive', 'Carousel dừng khi giảm chuyển động hoặc đang focus bàn phím', [
  'Bật prefers-reduced-motion trong DevTools, tải lại => Carousel không tự chuyển [ASSUMPTION]',
  'Tắt giả lập, Tab vào carousel, chờ 30 giây => Tin không đổi khi đang focus [ASSUMPTION]',
]);
C('P2', 'CL', 'Positive', '«Đọc bài viết» mở đúng bài đang hiện', [
  'Chuyển tới tin 02, bấm «Đọc bài viết» => Mở bài có đúng tiêu đề tin 02',
]);
G('UIWSO › [EP] Khối nội dung');
C('P2', 'EP', 'Positive', 'Tab tin lọc đúng nhóm', [
  'Bấm lần lượt Chỉ đạo điều hành, Hoạt động các trung tâm, Gương học tập, Thông báo => Mỗi tab chỉ có tin đúng nhãn nhóm; rỗng thì có thông báo',
  'Bấm «Tất cả» => Hiện đủ các nhóm',
]);
C('P2', 'EP', 'Positive', 'Tab khóa học lọc đúng nhóm', [
  'Bấm lần lượt 5 tab chủ đề ở «Khóa học đang mở trên toàn tỉnh» => Thẻ đúng chủ đề của tab',
  'Bấm «Tất cả» => Hiện đủ',
]);
C('P2', 'BVA', 'Boundary', 'Nút khóa học trước khóa ở đầu, tiếp khóa ở cuối', [
  'Tải trang => Nút «trước» bị khóa',
  'Bấm «tiếp» đến hết => Nút «tiếp» bị khóa, «trước» bấm được',
]);
C('P2', 'DT', 'Business rule', 'Nhãn thẻ Trung tâm khớp kết quả chỉ số', [
  'Chọn một thẻ «Đạt Trung tâm học tập số», SO_A tra kết quả chỉ số của đơn vị đó => Ghi kỳ và kết quả',
  `So sánh => ${P('Q-EL-196', 'design có nhãn «Đạt» / «Đang xây dựng» nhưng không nói lấy kỳ nào, đã xác nhận hay tạm tính')}`,
]);
C('P1', 'CL', 'Output conformance', 'Tải văn bản đúng tệp từng dòng', [
  'Bấm «Tải về» lần lượt từng dòng bảng văn bản => Mỗi dòng tải một tệp mở được',
  'Đối chiếu số ký hiệu, trích yếu trong tệp => Đúng với dòng đã bấm',
]);
C('P3', 'CL', 'Output conformance', 'Văn bản còn chữ giữ chỗ không được lên bản giao', [
  'Đọc bảng văn bản và chân trang => Không còn «[Số]», «[Ngày]», «[Tên tỉnh]», «[Số điện thoại]», «[Địa chỉ thư]»',
]);
C('P2', 'CL', 'Positive', 'Menu neo cuộn đúng khối', [
  'Bấm lần lượt Giới thiệu, Các trung tâm, Khóa học, Tài liệu, Tin tức, Văn bản, Liên hệ => Cuộn / mở đúng khối tương ứng, tiêu đề khối không bị header che',
]);
C('P2', 'CL', 'Positive', 'Tìm kiếm cổng Sở trả kết quả', [
  'Bấm «Tìm kiếm» => Mở ô tìm; không có thì ghi «Spec mismatch»',
  `Gõ «Thông tư», Enter => ${P('Q-EL-195', 'design không vẽ kết quả và phạm vi tìm; ghi nhận')}`,
], { data: 'Từ khóa «Thông tư»' });
C('P2', 'AUTHZ', 'Permission', 'Cổng Sở không lộ dữ liệu cá nhân học viên ngoài nội dung đã công bố', [
  'Mở F12 › Network (Preserve log), tải trang chủ và các khối => Trang không hiện CCCD, SĐT, địa chỉ học viên',
  'Đọc response JSON của các khối số liệu, trung tâm, khóa học => Không có trường dữ liệu cá nhân học viên; chỉ có số tổng hợp và bài đã công bố',
]);

// ───────── BẢO MẬT, BÙ PHỦ ─────────
S('UIWBP', 'AUDIT-BU-PHU (site-audit)', 'Tài khoản theo vai nêu trong case');
G('UIWBP › [AUTHZ] AUDIT-BU-PHU phân quyền ngoài UI');
C('P0', 'AUTHZ', 'Permission', 'API sau các màn quản trị bằng token sai vai trả 4xx', [
  'BGD_A / QTHT_A thao tác khóa lớp QA-AUTOTEST, hiện CCCD, xem KPI lớp, lưới tài khoản; lưu request mẫu (Copy as cURL) => Có 4 request, bản gốc 2xx',
  'Thay token bằng token GV_A / CB_A không có quyền rồi gửi lại (giữ cookie antiforgery) => 4xx (kỳ vọng 403), KHÔNG 2xx, không trả dữ liệu',
  'Đọc lại lớp và tài khoản => Không đổi',
], { pre: [LANE, 'Chỉ lấy mẫu trên bản ghi QA-AUTOTEST'], don: 'lớp, hồ sơ, tài khoản' });
C('P0', 'AUTHZ', 'Permission', 'Token người dân gọi API cổng quản trị trả 4xx', [
  'Đăng nhập DAN_A, lấy token => Có token',
  'Gọi API danh sách lớp quản trị, hồ sơ học viên, tài khoản bằng token đó => 403 (hoặc 401), KHÔNG 2xx',
  'Gõ URL màn quản trị khi đang đăng nhập DAN_A => Bị chặn',
], { pre: [LANE] });
C('P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập gọi API phiếu đăng ký / «đăng ký của tôi» bị từ chối', [
  'DAN_A mở phiếu và «đăng ký của tôi», lưu request mẫu => Có request 2xx',
  'Bỏ token / cookie đăng nhập, gửi lại => 401 hoặc 403, không trả dữ liệu, không tạo đăng ký',
], { pre: [LANE], don: 'đăng ký, tài khoản' });
C('P1', 'ST', 'Permission', 'Đăng xuất rồi Back không thấy dữ liệu học viên', [
  'BGD_A mở chi tiết hồ sơ học viên QA-AUTOTEST => Thấy dữ liệu',
  'Đăng xuất, nhấn Back => Không thấy dữ liệu hồ sơ, chuyển tới đăng nhập',
], { don: 'hồ sơ' });
C('P1', 'EP', 'Validation', '«Nhập từ Excel» từ chối tệp thực thi đổi đuôi .xlsx', [
  'Đăng nhập QTHT_A, chọn «Nhập từ Excel», tải tệp .html đổi tên thành .xlsx => Bị từ chối với thông báo tiếng Việt, không tạo tài khoản (D-29 Q-EL-104)',
  'Lặp lại với tệp .exe vô hại đổi tên .xlsx => Bị từ chối',
  'Nhập tệp mẫu tải từ hệ thống có 1 dòng «{N}» => Nhận (đối chứng)',
], { pre: [LANE], don: 'tài khoản', data: 'Tệp thăm dò tổng hợp: trang.html và app.exe vô hại đổi đuôi .xlsx' });
G('UIWBP › [CL] AUDIT-BU-PHU heuristic');
C('P2', 'EG', 'Error handling', 'Lỗi 4xx/5xx khi tải lưới, KPI có hiện ra giao diện', [
  'Mở F12 › Network, đi qua màn Lớp học, Tài khoản, chi tiết lớp, chi tiết học viên => Ghi mọi request 4xx/5xx',
  'Với mỗi request lỗi, đối chiếu giao diện => Có thông báo lỗi, không hiện số 0 hay «không có dữ liệu» giả',
], { pre: ['Đăng nhập BGD_A, QTHT_A'] });
C('P2', 'CL', 'Output conformance', '17 màn không còn key chưa dịch, không lẫn Anh – Việt', [
  'Đi qua 17 màn web theo design (quản trị + công khai) => Không có chuỗi dạng key (vd «::Menu:…»), không có nhãn tiếng Anh ngoài tên riêng',
  'Chụp ảnh chỗ lệch => Mỗi chỗ ghi màn và chuỗi',
]);
C('P2', 'EG', 'Error handling', 'Route công khai gõ sai ra trang 404 thân thiện', [
  'Gõ URL portal Trung tâm /khong-ton-tai => Trang 404 tiếng Việt, có đường về trang chủ, HTTP 404',
  'Lặp lại trên portal Sở => Tương tự',
], { data: '/khong-ton-tai' });
C('P2', 'CL', 'Output conformance', '1366px: 17 màn không tràn ngang, cột Thao tác không che dữ liệu', [
  'Viewport 1366×768, mở lần lượt 17 màn => document không cuộn ngang',
  'Ở các lưới, cuộn hết sang phải => Cột Thao tác không đè lên dữ liệu cột bên cạnh',
]);
C('P2', 'CL', 'Output conformance', '390px: 17 màn và popup không tràn ngang, popup không cắt đáy', [
  'Viewport 390×844, mở lần lượt 17 màn => Không cuộn ngang trang',
  'Mở từng popup / drawer => Thấy đủ nút ở đáy, cuộn được trong popup',
]);
G('UIWBP › [CL] AUDIT-BU-PHU hiệu năng');
C('P3', 'CL', 'Output conformance', 'Ghi số đo tải lạnh trang chủ cổng Trung tâm và cổng Sở', [
  'Cửa sổ ẩn danh, tắt cache, tải mỗi trang chủ 3 lần => Ghi DCL, LCP, số request, dung lượng; không chấm ngưỡng (D-31)',
]);
C('P3', 'CL', 'Output conformance', 'Ghi số đo tải lạnh danh sách lớp và tài khoản', [
  'Đăng nhập, tắt cache, tải mỗi màn 3 lần => Ghi thời điểm hiện dữ liệu, số request; không chấm ngưỡng (D-31)',
], { pre: ['Đăng nhập BGD_A, QTHT_A'] });
