// Màn 1–14 theo blueprint §6: vào app, đăng nhập, đăng ký, trang chủ, tin, lịch, lớp học
import { S, T, PD, PQ, APP, DON, OTP, TK, DN, LOP, GD } from './mbdan-lib.mjs';

// ───────── VÀO APP, CHỌN ĐƠN VỊ ─────────
S('UIDVA', 'MB-ChaoMung › [ST] Chào mừng', 'MB-ChaoMung', [APP]);
T('Mở app lần đầu, bấm «Bắt đầu» tới màn chọn đơn vị', 'P1 ST HP', [
  'Cài mới app, mở app => Màn chào có logo, tiêu đề «Trung tâm học tập số», câu «Tham gia các khóa học của Trung tâm học tập cộng đồng nơi bạn sống.», nút «Bắt đầu»; không có dòng chữ in hoa phía trên tiêu đề',
  'Bấm «Bắt đầu» => Mở màn «Chọn trung tâm hoặc đơn vị»',
]);
T('Đã đăng nhập rồi mở lại app: ghi nhận có bỏ qua màn chào', 'P2 ST STA', [
  'Đóng hẳn app khỏi đa nhiệm',
  `Mở lại app => ${PQ('Q-EL-165', 'màn đầu tiên hiện ra (chào mừng hay trang chủ); không được trắng màn hay văng app')}`,
], { pre: [TK, DN] });
T('Back hệ thống ở màn chào sau khi đăng xuất không quay lại màn đã đăng nhập', 'P2 ST STA', [
  'Vào Cá nhân, bấm «Đăng xuất» => Về màn Chào mừng',
  'Bấm Back hệ thống (hoặc vuốt cạnh) => Thoát app hoặc đứng yên; không hiện lại màn Cá nhân / Trang chủ',
], { pre: [TK, DN] });
T('Nút loa ở màn chào đọc tiếng Việt, bấm lại thì dừng, rời màn thì dừng', 'P2 EG POS', [
  'Bấm nút «Nghe hướng dẫn màn này» => Đọc nội dung màn bằng tiếng Việt',
  'Bấm lại nút loa khi đang đọc => Dừng đọc',
  'Bấm loa lần nữa rồi bấm «Bắt đầu» khi đang đọc => Chuyển màn và âm thanh màn cũ dừng',
], { ref: 'STT 154' });

S('UIDVA', 'MB-ChonTrungTam-CanBo › [ST] Chọn đơn vị', 'MB-ChonTrungTam-CanBo', [APP, 'Đang ở màn «Chọn trung tâm hoặc đơn vị», chưa đăng nhập']);
T('Trạng thái mặc định: tab «Trung tâm học tập», chưa chọn, «Tiếp tục» khóa', 'P1 ST POS', [
  'Quan sát tab, danh sách và nút => Tab «Trung tâm học tập» đang chọn; không mục nào được chọn; «Tiếp tục» bị khóa; có câu «Sau khi đăng nhập sẽ không đổi được trung tâm hoặc đơn vị…»',
  'Bấm «Tiếp tục» => Không chuyển màn',
]);
T('Người dân chọn TTHTCĐ xã rồi tiếp tục tới đăng nhập', 'P0 EP HP', [
  'Chọn TTHTCĐ của tenant đang test => Mục được đánh dấu, «Tiếp tục» bật',
  'Bấm «Tiếp tục» => Mở màn Đăng nhập, thẻ «Đăng nhập vào» ghi đúng tên đã chọn',
]);
for (const [ten, pri, tk] of [['Sở Giáo dục và Đào tạo', 'P1', 'SO_A'], ['UBND xã', 'P1', 'XA_A'], ['TTHTCĐ', 'P1', 'CB_A']]) {
  T(`Cán bộ chọn đơn vị loại «${ten}» ở tab «Đơn vị quản lý» rồi đăng nhập`, `${pri} EP HP`, [
    'Chọn tab «Đơn vị quản lý» => Hiện danh sách đơn vị và câu «Vào app với vai trò cán bộ của đơn vị.»',
    `Chọn mục ${ten} của tenant, bấm «Tiếp tục» => Màn đăng nhập ghi đúng tên đơn vị`,
    `Đăng nhập ${tk} => ${ten.startsWith('Sở') ? PD('Q-EL-164', 'chọn Sở ngay trong một app', 'D-13 tách domain Sở / Trung tâm') : 'Vào được app với vai cán bộ của đúng đơn vị'}`,
  ], { pre: [`Có tài khoản ${tk}; thiếu → Blocked`], ref: 'D-13' });
}
T('Chọn mục là thôn / bản / tổ dân phố: đăng nhập mang đúng tên mục', 'P1 EP POS', [
  'Ở tab «Trung tâm học tập», chọn một thôn/bản/tổ có trong danh sách, bấm «Tiếp tục» => Thẻ «Đăng nhập vào» ghi đúng tên thôn đã chọn',
  `Đối chiếu => ${PD('Q-EL-164', 'thôn là một mục đăng nhập riêng', 'D-15 cây Sở → Trung tâm → Thôn; D-13 dân đăng nhập qua domain Trung tâm')}`,
], { ref: 'D-13, D-15' });
T('Chọn ở một tab rồi sang tab kia: ghi nhận đơn vị nào được mang đi', 'P1 ST STA', [
  'Chọn một Trung tâm ở tab «Trung tâm học tập» => «Tiếp tục» bật',
  'Sang tab «Đơn vị quản lý», chưa chọn gì => Ghi nhận «Tiếp tục» còn bật hay không',
  'Nếu còn bật, bấm «Tiếp tục» => Tên đơn vị ở màn đăng nhập phải là mục người dùng đã thật sự chọn; không được là mục chưa hề chọn',
]);
T('Đăng nhập xong không đổi được đơn vị; đăng xuất rồi mới chọn được đơn vị khác', 'P1 ST BR', [
  'Vào Cá nhân và Đổi tài khoản, tìm chỗ đổi đơn vị => Không có',
  'Đăng xuất, bấm «Bắt đầu» => Chọn được đơn vị khác và màn đăng nhập ghi tên đơn vị mới',
], { pre: [TK, DON, DN] });
T('Tài khoản đơn vị A chọn đơn vị B rồi đăng nhập: không thấy dữ liệu đơn vị B', 'P0 ST PER', [
  `Chọn Trung tâm B (khác Trung tâm của DAN_A), đăng nhập DAN_A => ${PQ('Q-EL-164', 'bị từ chối hay đưa về đơn vị A')}`,
  'Nếu đăng nhập được, mở Trang chủ, Lớp học, Tin tức => Không hiện lớp, khảo sát nội bộ, dữ liệu cá nhân thuộc đơn vị B',
], { pre: [TK, 'Có 2 Trung tâm trên môi trường; Trung tâm B có lớp đang mở để đối chứng; thiếu → Blocked'] });
T('Tìm theo tên và theo địa chỉ dòng phụ, có dấu và không dấu', 'P2 EP POS', [
  'Gõ một phần tên trung tâm có dấu vào «Tìm trung tâm» => Mục đó còn trong danh sách',
  'Xóa, gõ địa chỉ ở dòng phụ => Ghi nhận có khớp theo địa chỉ không',
  'Xóa, gõ tên không dấu => Ghi nhận có ra mục có dấu không [ASSUMPTION]',
  'Xóa ô tìm => Danh sách đầy đủ trở lại',
], { data: 'Tên và địa chỉ một mục thật đang hiển thị' });
T('Mục đang chọn bị lọc khỏi danh sách: trạng thái «Tiếp tục»', 'P2 EG ERR', [
  'Chọn một mục => «Tiếp tục» bật',
  'Gõ từ khóa làm mục đó biến mất => Ghi nhận «Tiếp tục» còn bật không; không văng app',
  'Xóa từ khóa => Mục đã chọn vẫn hiển thị đúng trạng thái tương ứng với nút',
]);
T('Dòng giới thiệu tỉnh khớp tỉnh của tenant đang test', 'P2 CL OUT', [
  'Đọc câu «Trung tâm học tập cộng đồng thuộc tỉnh …» và tên Sở ở tab «Đơn vị quản lý» => Cùng một tỉnh, là tỉnh của tenant; không trộn hai tỉnh (design đang ghi Lào Cai ở dòng giới thiệu, Lạng Sơn ở tên Sở)',
]);

// ───────── ĐĂNG NHẬP ─────────
S('UIDDN', 'MB-DangNhap › [EP] Đăng nhập mật khẩu', 'MB-DangNhap', [APP, DON]);
for (const [dang, pri, cov] of [['tên đăng nhập', 'P0', 'HP'], ['email', 'P1', 'POS'], ['số điện thoại', 'P1', 'POS']]) {
  T(`Đăng nhập bằng ${dang} và mật khẩu đúng`, `${pri} EP ${cov}`, [
    `Nhập ${dang} vào ô «Tên đăng nhập, email hoặc số điện thoại», nhập mật khẩu`,
    'Bấm «Đăng nhập» => Vào Trang chủ, lời chào đúng họ tên của tài khoản',
  ], { pre: [`Có tài khoản thử đã đặt mật khẩu và có ${dang}; không có → Blocked (${'D-22'})`], ref: 'STT 152' });
}
T('Mặc định: hai ô trống, mật khẩu bị che, phần «Quên mật khẩu?» đóng', 'P2 ST POS', [
  `Mở màn đăng nhập => Hai ô trống; không có đoạn hướng dẫn quên mật khẩu; không có nút VNeID. ${PD('D-22', 'mở màn ở chế độ mật khẩu', 'STT 152 người dân đăng nhập bằng SĐT + mã xác thực')}`,
  'Gõ một chuỗi vào ô «Mật khẩu» => Ký tự bị che',
], { ref: 'STT 152' });
T('Hiện / ẩn mật khẩu đổi kiểu ô và nhãn, giữ nguyên giá trị', 'P2 ST STA', [
  'Gõ «Abc@12345» vào ô mật khẩu',
  'Bấm nút «Hiện mật khẩu» => Thấy đúng «Abc@12345», nhãn nút thành «Ẩn mật khẩu»',
  'Bấm «Ẩn mật khẩu» => Che lại, giá trị không mất',
]);
T('Thẻ đơn vị hiện đúng đơn vị đã chọn', 'P1 CL OUT', [
  'Ở màn chọn đơn vị chọn một Trung tâm khác mặc định, bấm «Tiếp tục» => Thẻ «Đăng nhập vào» ghi đúng tên vừa chọn, không cố định «xã Tân Lập»',
]);
T('«Chọn lại» quay về màn chọn và đổi được đơn vị', 'P1 ST STA', [
  'Bấm «Chọn lại» => Mở màn chọn đơn vị',
  'Chọn đơn vị khác, bấm «Tiếp tục» => Thẻ đơn vị đổi theo lựa chọn mới',
]);
T('«Quên mật khẩu?» mở hướng dẫn và làm theo tới được chỗ đặt lại', 'P1 ST STA', [
  'Bấm «Quên mật khẩu?» => Hiện đoạn «Bấm "Đăng nhập bằng mã OTP" để nhận mã qua tin nhắn, rồi đặt lại mật khẩu trong mục Cá nhân…»; bấm lần nữa thì đóng',
  'Đăng nhập bằng mã OTP, vào Cá nhân, tìm mục đặt lại mật khẩu => ' + PD('D-22', 'hướng dẫn nói có mục đặt lại trong Cá nhân', 'màn Cá nhân không có mục đó; D-22 dân dùng OTP'),
], { pre: [TK, OTP], ref: 'D-22' });
T('Chuyển sang OTP rồi quay lại: đơn vị đã chọn giữ nguyên', 'P2 ST STA', [
  'Bấm «Đăng nhập bằng mã OTP» => Hiện ô «Số điện thoại» +84',
  'Bấm «Đăng nhập bằng mật khẩu» => Quay lại màn mật khẩu, thẻ đơn vị vẫn đúng đơn vị đã chọn',
]);
T('Quay lại từ màn đăng nhập về màn chọn đơn vị', 'P3 ST STA', ['Bấm «Quay lại» => Về màn «Chọn trung tâm hoặc đơn vị»']);
T('Mật khẩu sai bị từ chối, ở lại màn đăng nhập', 'P0 EG NEG', [
  'Nhập đúng số điện thoại, mật khẩu sai, bấm «Đăng nhập» => Không vào Trang chủ; có thông báo tiếng Việt (chép nguyên văn, design không ghi chữ); không nói số đó có tồn tại hay không [ASSUMPTION]',
  'Nhập mật khẩu đúng, bấm «Đăng nhập» => Vào được Trang chủ (đối chứng)',
], { pre: ['Có tài khoản thử riêng có mật khẩu, chỉ sai 1 lần (R-16); thiếu → Blocked'], ref: 'STT 152' });
T('Bỏ trống định danh hoặc mật khẩu không đăng nhập được', 'P1 EG VAL', [
  'Để trống cả hai, bấm «Đăng nhập» => Không vào app; báo lỗi tại trường và giữ nguyên form. Design không quy định khóa nút. Không hiện lỗi hoặc vẫn đăng nhập → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]',
  'Chỉ nhập định danh rồi bấm; xóa, chỉ nhập mật khẩu rồi bấm => Cả hai lần đều không vào app; báo lỗi tại trường còn trống, giữ form. Không hiện lỗi hoặc vẫn đăng nhập → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]',
]);

S('UIDDN', 'MB-DangNhap-OTP › [ST] Đăng nhập OTP', 'MB-DangNhap-OTP', [APP, DON, OTP]);
T('Đăng nhập bằng số đã đăng ký: nhận mã và vào màn nhập mã', 'P0 ST HP', [
  'Chọn «Đăng nhập bằng mã OTP», nhập số của DAN_A',
  'Bấm «Nhận mã xác nhận» => Mở màn «Nhập mã xác nhận», số hiển thị dạng che khớp số vừa nhập; phần gửi tin nhắn thật ghi Not test khi bypass',
], { pre: [TK], ref: 'D-11, D-22' });
T('Các dạng gõ 0912…, 912…, +84912… chuẩn hóa ra cùng một số', 'P1 EP POS', [
  'Nhập số của DAN_A dạng 0xxxxxxxxx, bấm «Nhận mã xác nhận» => Tới màn nhập mã',
  'Quay lại, nhập cùng số bỏ số 0 đầu, bấm => Tới màn nhập mã, cùng số che',
  'Quay lại, nhập dạng +84…, bấm => Ghi nhận nhận hay báo lỗi (D-31); nếu nhận thì không thành «+84+84»',
], { pre: [TK] });
T('Số có khoảng trắng như placeholder «0912 345 678» vẫn nhận đúng', 'P1 EP POS', [
  'Nhập số của DAN_A có khoảng trắng theo nhóm, bấm «Nhận mã xác nhận» => Tới màn nhập mã đúng số đó',
], { pre: [TK] });
T('Đơn vị đang chọn và nút Quay lại ở màn OTP', 'P2 CL OUT', [
  `Mở chế độ OTP, quan sát đầu màn => ${PQ('D-22', 'có thẻ đơn vị + «Chọn lại» như màn mật khẩu không (design OTP không có)')}`,
  `Bấm «Quay lại» => ${PQ('D-22', 'về Chào mừng (design OTP) hay về màn chọn đơn vị (như màn mật khẩu)')}`,
]);
T('Đổi qua lại hai chế độ: ghi nhận số đã gõ giữ hay mất', 'P3 ST STA', [
  'Gõ số ở chế độ OTP, bấm «Đăng nhập bằng mật khẩu»',
  'Bấm «Đăng nhập bằng mã OTP» => Ghi nhận số còn hay mất; không tự điền số khác',
]);

S('UIDDN', 'MB-NhapMa › [DT] Nhập mã xác nhận', 'MB-NhapMa', [APP, DON, TK, 'Cần môi trường gửi mã thật hoặc mã thử cố định do Dev cấp; bypass không kiểm mã (D-11) → Not test', 'Đang ở màn «Nhập mã xác nhận»']);
T('Mã đúng từ luồng đăng nhập vào Trang chủ', 'P0 ST HP', ['Nhập đúng 6 số', 'Bấm «Xác nhận» => Vào Trang chủ đúng tài khoản DAN_A'], { ref: 'D-29' });
for (const [t, pri, a] of [
  ['[App dân] Mã sai bị từ chối', 'P0', 'Nhập 6 số khác mã đã gửi'],
  ['Để trống mã bị từ chối', 'P1', 'Để trống 6 ô'],
  ['[App dân] Mã đã dùng không dùng lại được', 'P0', 'Đăng nhập bằng mã, đăng xuất, quay lại màn nhập mã và nhập lại đúng mã vừa dùng'],
  ['[App dân] Mã quá 10 phút bị từ chối', 'P1', 'Nhận mã, chờ 11 phút, nhập mã đó'],
]) {
  T(t, `${pri} DT NEG`, [a, 'Bấm «Xác nhận» => Không đăng nhập; có thông báo tiếng Việt (chép nguyên văn)' + (t.includes('Để trống') ? ' hoặc nút khóa khi trống' : '')], { ref: 'D-29' });
}
T('Thử mã sai liên tục phải bị giới hạn', 'P1 EG PER', [
  'Nhập mã sai, bấm «Xác nhận», lặp đến khi bị chặn => Bị giới hạn sau một số lần; ghi số lần đo được, không chấm con số. Không bị chặn → Failed theo D-29',
], { pre: ['Dùng số thử riêng (R-16)', 'Chỉ chạy khi gọi tên lane security'], ref: 'D-29' });
T('Gõ 5 chữ số không xác nhận được', 'P1 BVA BOU', ['Nhập 5 chữ số, bấm «Xác nhận» => Không đăng nhập']);
T('Gõ đủ 6 chữ số, chữ số thứ 7 không được nhận', 'P2 BVA BOU', ['Gõ liên tiếp 7 chữ số => Chỉ 6 ô được điền, chữ số thứ 7 không ghi đè ô đã nhập'], { data: '1234567' });
T('Dán 6 số vào ô đầu điền đủ 6 ô', 'P1 EP POS', ['Chép 6 chữ số, dán vào ô đầu => 6 ô điền đúng thứ tự'], { data: '482715' });
T('Nhập số tự nhảy ô và xóa lùi đúng thứ tự', 'P2 EP POS', ['Gõ lần lượt 3 số => Con trỏ tự sang ô kế', 'Bấm xóa lùi 2 lần => Xóa từ ô cuối đã nhập, con trỏ lùi theo']);
T('Ô mã không nhận chữ và ký tự đặc biệt, bàn phím số', 'P2 EP VAL', ['Chạm ô mã => Bật bàn phím số', 'Dán «ab@#!x» => Không ô nào nhận chữ / ký tự đặc biệt']);
T('Tự điền mã từ tin nhắn', 'P2 EP POS', ['Chờ tin nhắn chứa mã tới máy => Ghi nhận bàn phím/OS có gợi ý mã; chọn gợi ý thì điền đủ 6 ô [ASSUMPTION]'], { pre: ['Có SMS thật; chưa có (Q-EL-109) → Not test'] });
T('Đếm ngược chạy về 00:00 thì có nút gửi lại', 'P1 ST STA', ['Chờ từ lúc vào màn đến khi «Gửi lại sau» về 00:00 => Đếm giảm đều; hết giờ có thao tác gửi lại; ghi số giây bắt đầu (không chấm, D-29)'], { ref: 'D-29' });
T('Sau khi gửi lại, mã cũ bị từ chối, mã mới dùng được', 'P1 ST STA', ['Bấm gửi lại khi hết đếm ngược => Đếm ngược chạy lại', 'Nhập mã cũ, bấm «Xác nhận» => Bị từ chối', 'Nhập mã mới, bấm «Xác nhận» => Đăng nhập được'], { ref: 'D-29' });
T('«Đổi số» quay lại màn nhập số điện thoại', 'P2 ST STA', ['Bấm «Đổi số» => Về màn nhập số', 'Nhập số khác, nhận mã => Số che ở màn nhập mã là số mới']);
for (const [loi, pri, dich] of [
  ['đăng nhập', 'P1', 'Trang chủ'],
  ['tạo tài khoản', 'P1', 'màn «Tạo tài khoản thành công»'],
  ['xác thực SĐT cán bộ', 'P1', 'Cá nhân cán bộ'],
  ['thêm tài khoản (Đổi tài khoản)', 'P1', 'danh sách Đổi tài khoản có tài khoản vừa thêm'],
]) {
  T(`Đích sau xác nhận mã theo lối vào «${loi}»`, `${pri} ST STA`, [
    `Đi tới màn nhập mã từ luồng ${loi}`,
    `Nhập mã đúng, bấm «Xác nhận» => Tới ${dich}; không về màn đăng nhập. ${loi === 'đăng nhập' ? '' : PQ(loi === 'tạo tài khoản' ? 'Q-EL-166' : 'Q-EL-166', 'đích của luồng này (prototype luôn về Đăng nhập)')}`,
  ]);
}

// ───────── TẠO TÀI KHOẢN ─────────
S('UIDDK', 'MB-DangKy › [DT] Tạo tài khoản', 'MB-DangKy', [APP, DON, OTP, 'Đang ở màn «Tạo tài khoản»; dùng số điện thoại thử chưa đăng ký']);
const HT = 'Họ tên «QA-AUTOTEST {id} <RUN_ID>»';
T('Tạo tài khoản chỉ với trường bắt buộc', 'P0 DT HP', [
  `Nhập ${HT}, ngày sinh 01/01/1990, số điện thoại thử, chọn tỉnh, xã, thôn; để trống Email và Địa chỉ; tick ô đồng ý nếu có`,
  'Bấm «Đăng ký», qua bước mã nếu có => Tới màn «Tạo tài khoản thành công»',
  'Bấm «Để sau», mở Cá nhân => Đúng họ tên, số che đúng',
], { ref: 'D-22' });
T('Tạo tài khoản đủ cả Email và Địa chỉ', 'P1 DT POS', [
  `Nhập đủ mọi ô: ${HT}, email thử miền example.com, địa chỉ «Xóm 2, đường liên thôn»`,
  'Bấm «Đăng ký», qua bước mã nếu có => Hiện màn «Tạo tài khoản thành công»',
  'Mở Thông tin cá nhân (nếu có màn) => Email, địa chỉ đúng như đã nhập, đủ dấu; chưa có màn → đối chiếu hồ sơ trên web quản trị bằng CB_A',
]);
T('Mặc định: ô trống, dấu * ở 6 trường và ô đồng ý xử lý dữ liệu', 'P2 ST OUT', [
  'Mở màn => Mọi ô trống; dấu * ở Họ và tên, Ngày sinh, Số điện thoại, Tỉnh, Xã, Thôn và ô đồng ý xử lý dữ liệu (D-33 Q-EL-73); Email và Địa chỉ ghi «(không bắt buộc)»; Email có * → Failed (STT 152); không có dòng «Mục có dấu * là bắt buộc.»',
]);
for (const [truong, pri] of [['Họ và tên', 'P1'], ['Ngày sinh', 'P1'], ['Tỉnh, thành phố', 'P1'], ['Xã, phường', 'P1'], ['Thôn, bản, tổ dân phố', 'P1']]) {
  T(`Bỏ trống «${truong}» không tạo được tài khoản`, `${pri} CL VAL`, [
    `Nhập hợp lệ mọi trường bắt buộc trừ «${truong}», tick đồng ý nếu có`,
    'Bấm «Đăng ký» => Không sang màn thành công; báo lỗi tại đúng trường, giữ nguyên form. Design không quy định khóa nút. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]',
  ], { data: `${HT}; «${truong}» để trống` });
}
T('«Đăng ký» phải qua bước mã OTP trước khi thành công', 'P0 ST STA', [
  `Nhập hợp lệ, ${HT}, bấm «Đăng ký» => ${PD('D-22', 'đi thẳng tới «Tạo tài khoản thành công»', 'D-22 dân tự tạo tài khoản phải xác minh OTP')}`,
  'Đóng app trước khi nhập mã (nếu có bước mã), thử đăng nhập số đó => Ghi nhận tài khoản đã được tạo hay chưa',
], { ref: 'D-22' });
T('Ô đồng ý xử lý dữ liệu hiện ra và không tick sẵn', 'P0 ST BR', [
  `Cuộn hết form, quan sát => ${PD('D-33', 'ô đồng ý bị ẩn và tick sẵn', 'D-33 Q-EL-73 phải tự tick, không tick sẵn')}`,
  'Nhập hợp lệ, không tick (nếu có ô), bấm «Đăng ký» => ' + PD('D-33', 'vẫn tạo được', 'D-33 không đồng ý thì không tạo được tài khoản'),
], { data: HT, ref: 'D-33 Q-EL-73' });
T('«Xem cách bảo vệ dữ liệu» mở được, quay lại không mất dữ liệu đã nhập', 'P2 CL POS', [
  'Nhập Họ tên, Ngày sinh',
  `Bấm «Xem cách bảo vệ dữ liệu» => Mở nội dung; không có link trên màn → ${PQ('D-33', 'design ẩn link, D-33 Q-EL-73 cần đồng ý có thông tin')}`,
  'Quay lại => Hai ô còn nguyên giá trị',
]);
T('Dưới 14 tuổi: đăng ký được khi không có CCCD', 'P0 DT BR', [
  'Nhập ngày sinh sao cho người đăng ký 10 tuổi, điền các trường còn lại',
  `Bấm «Đăng ký» => ${PD('Q-EL-159', 'form không có ô CCCD, không phân theo tuổi', 'D-33 Q-EL-11 dưới 14 không bắt buộc CCCD')}`,
], { data: `${HT}; ngày sinh = ngày chạy trừ 10 năm`, ref: 'D-33 Q-EL-11' });
T('Từ 14 tuổi: có ô CCCD và bắt buộc', 'P0 DT BR', [
  'Nhập ngày sinh sao cho người đăng ký 30 tuổi, điền các trường còn lại',
  `Bấm «Đăng ký» => ${PD('Q-EL-159', 'không có ô CCCD, tạo được', 'D-33 Q-EL-11 từ 14 tuổi thiếu CCCD không lưu hồ sơ mới; D-27 trùng hồ sơ theo CCCD')}`,
], { data: `${HT}; ngày sinh = ngày chạy trừ 30 năm`, ref: 'D-33 Q-EL-11' });
T('[App dân] Ngày sinh ở tương lai bị từ chối', 'P2 EG VAL', ['Nhập ngày sinh = ngày mai, các trường khác hợp lệ, bấm «Đăng ký» => Không tạo tài khoản; báo tại ô Ngày sinh [ASSUMPTION]'], { data: HT });
T('Ngày 29/02 năm không nhuận bị từ chối', 'P2 EG VAL', ['Gõ 29/02/1991, bấm «Đăng ký» => Báo ngày không hợp lệ; không tự đổi im lặng sang 01/03 hay 28/02'], { data: `${HT}; 29/02/1991` });
T('Đổi Tỉnh thì Xã và Thôn đã chọn bị xóa', 'P1 ST STA', ['Chọn Tỉnh A, Xã, Thôn', 'Đổi sang Tỉnh khác => Xã và Thôn trống; danh sách Xã thuộc tỉnh mới'], { data: 'Danh mục lấy từ tenant; chỉ có 1 tỉnh → Blocked' });
T('Đổi Xã thì Thôn đã chọn bị xóa', 'P1 ST STA', ['Chọn Tỉnh, Xã A, Thôn', 'Đổi sang Xã B => Thôn trống; danh sách thôn thuộc Xã B']);
T('Quay lại khi đang nhập dở: ghi nhận có hỏi xác nhận', 'P2 ST STA', ['Nhập Họ tên, SĐT', 'Bấm «Quay lại» => Ghi nhận có hỏi xác nhận không [ASSUMPTION]', 'Mở lại «Tạo tài khoản» => Ghi nhận dữ liệu còn hay trống; không có tài khoản nào được tạo']);

S('UIDDK', 'MB-ThanhCong › [ST] Tạo tài khoản thành công', 'MB-ThanhCong', [APP, DON, OTP, 'Vừa tạo tài khoản «QA-AUTOTEST {id} <RUN_ID>», đang ở màn thành công']);
T('Tên Trung tâm trong câu thông báo khớp đơn vị đã chọn', 'P1 CL OUT', ['Đọc câu thông báo => Tên Trung tâm đúng đơn vị đã chọn lúc đầu, không cố định «xã Tân Lập»; có hai nút «Hoàn thiện hồ sơ», «Để sau»']);
T('«Để sau» vào Trang chủ ở trạng thái đã đăng nhập', 'P1 ST STA', ['Bấm «Để sau» => Trang chủ, lời chào đúng họ tên vừa tạo']);
T('«Hoàn thiện hồ sơ» mở màn hồ sơ', 'P2 ST STA', [`Bấm «Hoàn thiện hồ sơ» => Mở màn hồ sơ; ${PQ('Q-EL-169', 'màn này chưa có design, chụp lại nội dung')}`]);
T('Back hệ thống sau thành công không quay lại form, không tạo lần hai', 'P1 ST ERR', ['Bấm Back hệ thống => Không quay lại form đã điền', 'CB_A tìm học viên theo tên => Đúng 1 bản ghi']);

// ───────── TRANG CHỦ, TIN ─────────
S('UIDTC', 'MB-TrangChu › [ST] Trang chủ', 'MB-TrangChu', [APP, TK, DN]);
const KS = (n) => `BGD_A công bố ${n} phiếu khảo sát «QA-AUTOTEST {id} <RUN_ID>» tới DAN_A`;
const BUOI = (t) => `BGD_A tạo lớp «QA-AUTOTEST {id} <RUN_ID>» có ${t}, công bố và ghi danh DAN_A`;
T('Người dân có lớp, khảo sát, tin: trang chủ đủ 4 khối đúng dữ liệu', 'P0 ST HP', [
  'Mở Trang chủ => Lời chào đúng tên DAN_A; có khối khảo sát, thống kê (Chuyên cần, Giờ đã học, Đang học, Đã hoàn thành), lịch tuần, tin tức; không có «Chuỗi học liên tiếp», biểu đồ tháng',
  'Đối chiếu => Khảo sát và lớp vừa tạo xuất hiện, không có dữ liệu của người khác',
], { pre: [KS(1), BUOI('1 buổi hôm nay')] });
T('Không có khảo sát chờ thì không có khối khảo sát', 'P2 DT NEG', ['Mở Trang chủ bằng tài khoản chưa được gửi phiếu nào => Không có khối «Trung tâm cần ý kiến của bạn»', 'BGD_A công bố 1 phiếu tới DAN_A, kéo làm mới => Khối xuất hiện (đối chứng)'], { pre: ['Đơn vị không có phiếu khảo sát đang mở; có → Blocked', 'Phiếu đối chứng tên «QA-AUTOTEST {id} <RUN_ID>»'] });
T('Đúng 1 khảo sát chờ: thẻ đơn có «Làm khảo sát»', 'P1 DT POS', ['Mở Trang chủ => Thẻ đơn ghi tên phiếu, số câu, hạn, nút «Làm khảo sát»', 'Bấm «Làm khảo sát» => Mở đúng phiếu đó'], { pre: [KS(1)] });
T('Nhiều khảo sát: thẻ gom ghi «Còn n» và «Đã làm x/y» đúng số', 'P1 DT POS', ['Trả lời 1 trong 3 phiếu', 'Mở Trang chủ => Thẻ gom ghi còn 2 khảo sát cần trả lời và «Đã làm 1/3»'], { pre: [KS(3)] });
T('Thẻ gom đóng mặc định, bấm mở và đóng được', 'P2 ST STA', ['Mở Trang chủ => Thẻ gom đang đóng', 'Bấm thẻ => Hiện danh sách phiếu', 'Bấm lại => Đóng'], { pre: [KS(2)] });
T('Phiếu đã trả lời trong thẻ gom có «Xem lại»', 'P2 ST STA', ['Trả lời 1 phiếu, mở thẻ gom => Dòng đó ghi «Đã trả lời ngày …» và «Xem lại»', 'Bấm «Xem lại» => Mở đúng câu trả lời vừa gửi'], { pre: [KS(2)] });
T('Hạn khảo sát hiện «Còn n ngày» và xếp theo hạn', 'P2 CL OUT', ['Mở thẻ gom => Số ngày còn lại đúng với hạn đã đặt; phiếu gần hạn đứng trước [ASSUMPTION thứ tự]'], { pre: [`${KS(2)}, hạn ngày mai + 3 và ngày mai + 10`] });
T('Khảo sát quá hạn không còn mời làm', 'P1 CL BR', ['Trước hạn, mở Trang chủ => Có nút làm (đối chứng)', 'Sang ngày sau hạn, kéo làm mới => Không còn mời làm phiếu đó'], { pre: [`${KS(1)}, hạn hôm nay`] });
const CC = 'BGD_A tạo lớp «QA-AUTOTEST {id} <RUN_ID>», ghi danh DAN_A, 3 buổi hôm nay không trùng giờ; điểm danh 2 Có mặt, 1 Vắng. Giờ bắt đầu mỗi buổi = hiện tại + 10 phút (các buổi nối tiếp, không trùng); chờ qua giờ bắt đầu rồi mới điểm danh.';
T('Chuyên cần «x/y buổi», số vắng khớp điểm danh', 'P1 CL BR', ['Mở Trang chủ sau khi điểm danh xong => Chuyên cần «2/3 buổi», «vắng 1»'], { pre: [CC] });
T('Tỉ lệ chuyên cần làm tròn 1 số lẻ, dấu phẩy, bỏ «,0»', 'P2 CL OUT', ['Đọc % chuyên cần với 2/3 => Hiện 66,7% (design: 1 số lẻ, dấu phẩy); không «66.7» hay «66,666»', 'Điểm danh thêm 1 buổi Có mặt (3/4) => Hiện 75%, không «75,0%»'], { pre: [CC] });
T('Màu vòng chuyên cần theo 4 mức', 'P3 BVA BOU', ['Dựng 4 tài khoản có tỉ lệ 80%, 60%, 40%, 20% => Bốn màu khác nhau theo design (>70 / 50–70 / 30–<50 / <30)', 'Dựng biên 70%, 50%, 30% (7/10, 5/10, 3/10) => Ghi nhận màu; lệch mức của design → Spec mismatch'], { pre: ['Lớp «QA-AUTOTEST {id} <RUN_ID>» 10 buổi điểm danh được trong ngày; không dựng nổi → Blocked'] });
T('Tài khoản chưa có buổi nào không hiện NaN hay lỗi', 'P1 EG ERR', ['Mở Trang chủ => Chuyên cần, giờ học hiện 0 hoặc «-»; không «NaN», «Infinity», «undefined»']);
T('«Giờ đã học trong tháng» khớp buổi có mặt', 'P1 CL BR', ['Sau khi điểm danh Có mặt 1 buổi 60 phút => Giờ đã học tăng tương ứng; ghi giá trị (D-31)'], { pre: [BUOI('1 buổi hôm nay dài 60 phút'), 'GV_A điểm danh DAN_A Có mặt sau giờ bắt đầu'] });
T('«Đang học» khớp số lớp đang học', 'P2 CL OUT', ['Mở Trang chủ => Số «Đang học» bằng số lớp đang học ở «Khóa học của tôi»'], { pre: [BUOI('1 buổi hôm nay, 1 buổi ngày mai')] });
T('«Đã hoàn thành» tăng khi lớp kết thúc', 'P2 CL CRO', ['Ghi số «Đã hoàn thành»', 'GV_A kết thúc lớp, DAN_A kéo làm mới => Số tăng 1, «Đang học» giảm 1'], { pre: [BUOI('1 buổi hôm nay'), 'GV_A đã điểm danh DAN_A Có mặt', 'Giờ bắt đầu mỗi buổi = hiện tại + 10 phút (các buổi nối tiếp, không trùng); chờ qua giờ bắt đầu rồi mới điểm danh.', 'GV_A (giáo viên Trung tâm) được gán làm giáo viên của lớp; chưa có tài khoản → Blocked (Q-EL-01).'] });
T('Lịch tuần mặc định chọn hôm nay, ngày có buổi có chấm', 'P1 ST POS', ['Mở Trang chủ => Ngày hôm nay được chọn; thẻ buổi hôm nay đúng giờ, tên, địa điểm; dưới ngày có buổi có chấm'], { pre: [BUOI('1 buổi hôm nay')] });
T('Chọn ngày không có buổi hiện «Không có lớp học nào.»', 'P2 ST NEG', ['Chọn một ngày không có chấm => Hiện «Không có lớp học nào.»', 'Chọn lại hôm nay => Thẻ buổi hiện lại'], { pre: [BUOI('1 buổi hôm nay')] });
T('Vuốt đổi tuần', 'P2 ST STA', ['Vuốt dải lịch sang trái => Sang tuần sau, thứ và ngày đúng lịch', 'Vuốt sang phải 2 lần => Về tuần trước']);
T('Nút «Hôm nay» chỉ hiện khi khác tuần này và đưa về đúng', 'P2 ST STA', ['Ở tuần hiện tại => Không có «Hôm nay»', 'Vuốt sang tuần khác => Hiện «Hôm nay»', 'Bấm => Về tuần này, chọn đúng ngày hôm nay']);
T('Buổi trực tuyến đang diễn ra có «Tham gia»', 'P0 DT BR', ['Trong giờ buổi, mở Trang chủ => Thẻ ghi «Đang diễn ra», nút «Tham gia»', 'Bấm «Tham gia» => Vào phòng của đúng lớp'], { pre: [BUOI('1 buổi trực tuyến đang trong giờ')] });
T('Buổi trực tiếp đang diễn ra có «Điểm danh»', 'P0 DT BR', ['Trong giờ buổi, mở Trang chủ => Thẻ «Đang diễn ra», nút «Điểm danh», không có «Tham gia»', 'Bấm «Điểm danh» => Mở thao tác điểm danh của đúng buổi'], { pre: [BUOI('1 buổi trực tiếp đang trong giờ')] });
T('Buổi chưa tới có «Nhắc lịch»', 'P2 DT POS', ['Chọn ngày mai => Thẻ có «Nhắc lịch»', `Bấm => Ghi nhận, không chấm (D-31): hành vi và thời điểm nhắc`], { pre: [BUOI('1 buổi ngày mai')] });
T('Buổi đã qua không còn nút thao tác', 'P1 DT NEG', ['Sau giờ kết thúc, mở thẻ buổi hôm nay => Không có «Tham gia», «Điểm danh», «Nhắc lịch»'], { pre: [`${BUOI('1 buổi bắt đầu hiện tại + 5 phút, dài 10 phút')}; chờ qua giờ kết thúc`] });
T('Bấm tin trên trang chủ mở đúng bài', 'P1 ST STA', ['Bấm một tin trong danh sách => Mở chi tiết đúng tiêu đề; chi tiết chưa có design (Q-EL-169), chụp lại'], { pre: ['BGD_A công bố tin «QA-AUTOTEST {id} <RUN_ID>»'] });
T('«Xem tất cả» mở màn Tin tức', 'P2 ST STA', ['Bấm «Xem tất cả» => Màn «Tin tức»']);
T('Carousel tin mới chuyển được giữa các tin', 'P3 ST POS', ['Vuốt khung tin mới => Đổi sang tin kế, chỉ báo vị trí đổi theo; bấm tin nào mở tin đó'], { pre: ['BGD_A công bố 3 tin «QA-AUTOTEST {id} <RUN_ID>»'] });
T('Chuông hiện đúng số chưa đọc và mở danh sách thông báo', 'P1 ST CRO', ['Ghi số trên chuông', 'BGD_A đổi giờ buổi của lớp, DAN_A kéo làm mới => Số chưa đọc tăng', `Bấm chuông => Mở danh sách có thông báo đó; ${PQ('Q-EL-169', 'màn chưa có design')}`], { pre: [BUOI('1 buổi ngày mai')] });
T('Thanh điều hướng 5 mục đúng đích, đánh dấu mục hiện tại', 'P1 ST STA', ['Lần lượt bấm Trang chủ, Lịch học, Lớp học, Cá nhân => Mở đúng màn, mục đang chọn nổi bật']);
T('«Quét QR» mở máy quét', 'P1 ST STA', [`Bấm «Quét QR» => Hỏi quyền camera lần đầu, mở khung quét; ${PQ('Q-EL-169', 'màn quét chưa có design')}`]);

S('UIDTC', 'MB-TinTuc › [EP] Tin tức', 'MB-TinTuc', [APP, TK, DN, 'BGD_A công bố 2 tin cho mỗi chuyên mục Thông báo / Hoạt động / Gương học tập / Hướng dẫn, tiêu đề «QA-AUTOTEST {id} <RUN_ID> …», công bố cách nhau']);
T('Mặc định chip «Tất cả», tin mới nhất ở khung nổi bật', 'P1 EP HP', ['Mở Tin tức => Chip «Tất cả» đang chọn; khung nổi bật là tin công bố sau cùng']);
T('Danh sách tin xếp mới đến cũ', 'P2 EP OUT', ['Cuộn danh sách => Ngày công bố giảm dần']);
for (const c of ['Thông báo', 'Hoạt động', 'Gương học tập', 'Hướng dẫn']) {
  T(`Chip «${c}» chỉ ra tin đúng chuyên mục`, 'P2 EP POS', [`Bấm chip «${c}» => Mọi tin (kể cả nổi bật) thuộc «${c}»; đủ 2 tin vừa tạo của chuyên mục này`]);
}
T('Kết hợp chip và từ khóa', 'P2 DT COM', ['Chọn «Hoạt động», gõ phần tiêu đề của một tin Hoạt động => Chỉ còn tin đó', 'Gõ tiêu đề của tin Thông báo => «Không tìm thấy tin phù hợp.»']);
T('Đổi chip giữ nguyên từ khóa', 'P2 DT STA', ['Gõ <RUN_ID>, đổi lần lượt các chip => Ô tìm giữ từ khóa, kết quả lọc theo chip mới']);
T('Tìm một phần tiêu đề, không phân biệt hoa thường, bỏ khoảng trắng đầu cuối', 'P2 EP POS', ['Gõ «  qa-autotest  » => Ra các tin vừa tạo (theo design)']);
T('Tìm có dấu và không dấu', 'P3 EP POS', ['Gõ từ có dấu trong tiêu đề => Ra tin', 'Gõ cùng từ không dấu => Ghi nhận có ra không [ASSUMPTION]'], { data: 'Tiêu đề chứa «Khai giảng»' });
T('Lọc còn 1 tin chỉ hiện khung nổi bật', 'P3 ST BOU', ['Gõ tiêu đề đầy đủ của 1 tin => Chỉ khung nổi bật; không có vùng danh sách trống thừa']);
T('Không có tin khớp hiện câu rỗng', 'P2 ST NEG', ['Gõ «xyz123khongtontai» => «Không tìm thấy tin phù hợp.»', 'Xóa từ khóa => Tin hiện lại']);
T('Bấm tin mở chi tiết đúng bài', 'P1 ST STA', ['Bấm tin thứ 2 => Mở chi tiết đúng tiêu đề, nội dung tin đó']);
T('Quay lại từ chi tiết giữ chip và từ khóa', 'P3 ST STA', ['Chọn chip, gõ từ khóa, mở một tin', 'Quay lại => Chip và từ khóa còn nguyên']);
T('Nhiều tin: cách tải thêm', 'P3 CL POS', ['Cuộn đến cuối danh sách => Ghi nhận tải thêm hay hiện hết; không lặp tin, không vỡ'], { pre: ['Môi trường có hơn 8 tin công bố'] });

// ───────── LỊCH HỌC ─────────
S('UIDLI', 'MB-LichHoc › [ST] Lịch học', 'MB-LichHoc', [APP, TK, DN]);
T('Mở Lịch học chọn hôm nay, thấy buổi hôm nay đúng thông tin', 'P0 ST HP', ['Mở Lịch học => Hôm nay được chọn; thẻ buổi đúng giờ, tên lớp, địa điểm; ngày có buổi có chấm'], { pre: [BUOI('1 buổi hôm nay')] });
T('Nhãn tương đối hôm nay và ngày mai', 'P2 CL OUT', ['Chọn hôm nay => Nhãn «Hôm nay»', 'Chọn ngày mai => Nhãn «Sau 1 ngày» hoặc tương đương đúng 1 ngày']);
T('Nhãn tương đối ngày đã qua', 'P3 CL OUT', ['Chọn ngày cách 3 ngày trước => Nhãn «3 ngày trước»']);
T('Chọn tháng từ danh sách giữ nguyên ngày', 'P2 ST STA', ['Chọn ngày 15, bấm nhãn tháng, chọn tháng kế => Chuyển sang tháng đó, ngày 15 được chọn']);
T('Chọn tháng ngắn khi đang ở ngày 31 về ngày cuối tháng', 'P2 BVA BOU', ['Chọn ngày 31/01/2027, chọn tháng 02/2027 => Chọn 28/02/2027, không nhảy sang tháng 3']);
T('Bấm ra ngoài đóng danh sách tháng, không đổi ngày', 'P3 ST STA', ['Mở danh sách tháng, chạm vùng ngoài => Danh sách đóng, ngày đang chọn giữ nguyên']);
T('Vuốt ở chế độ mở rộng đổi tháng', 'P2 ST STA', ['Vuốt lịch sang trái => Sang tháng sau', 'Vuốt sang phải => Về tháng trước']);
T('Vuốt ở chế độ thu gọn đổi tuần', 'P2 ST STA', ['Thu lịch về một tuần, vuốt trái => Sang tuần sau, không nhảy cả tháng']);
T('Thu gọn và mở rộng bằng bấm tay nắm', 'P2 ST STA', ['Bấm tay nắm => Thu về tuần chứa ngày đang chọn', 'Bấm lại => Mở cả tháng, ngày chọn giữ nguyên']);
T('Thu gọn và mở rộng bằng kéo tay nắm', 'P2 ST STA', ['Kéo tay nắm lên => Thu gọn', 'Kéo xuống => Mở rộng, ngày chọn giữ nguyên']);
T('Bấm ngày mờ của tháng khác nhảy sang tháng đó', 'P3 EP POS', ['Bấm một ngày mờ cuối lưới => Sang tháng kế, ngày đó được chọn']);
T('Ranh giới năm 31/12/2026 sang 01/01/2027', 'P2 BVA BOU', ['Chọn 31/12/2026 => Nằm cột T5', 'Chọn 01/01/2027 => Cột T6, nhãn tháng «01/2027»']);
T('Buổi ngoài khoảng 08/2026–07/2027 vẫn xem được', 'P2 BVA BOU', ['Mở danh sách tháng => Ghi nhận phạm vi tháng', 'Tìm cách tới tháng có buổi 09/2027 (vuốt) => Xem được buổi; không xem được → ghi Spec mismatch (design cố định một năm học)'], { pre: [BUOI('1 buổi trong tháng 09/2027')] });
T('Nút thẻ buổi trực tuyến đang diễn ra là «Tham gia»', 'P0 DT BR', ['Trong giờ, mở Lịch học => «Đang diễn ra» + «Tham gia»; bấm vào đúng phòng'], { pre: [BUOI('1 buổi trực tuyến đang trong giờ')], ref: 'STT 159' });
T('Nút thẻ buổi trực tiếp đang diễn ra là «Điểm danh»', 'P0 DT BR', ['Trong giờ, mở Lịch học => «Đang diễn ra» + «Điểm danh»; không có «Tham gia»'], { pre: [BUOI('1 buổi trực tiếp đang trong giờ')] });
T('Thẻ buổi sắp tới có «Nhắc lịch»', 'P2 DT POS', ['Chọn ngày mai => Nút «Nhắc lịch»'], { pre: [BUOI('1 buổi ngày mai')] });
T('Thẻ buổi đã qua không có nút', 'P2 DT NEG', ['Sau giờ kết thúc, mở buổi => Không có nút thao tác'], { pre: [`${BUOI('1 buổi bắt đầu hiện tại + 5 phút, dài 10 phút')}; chờ qua giờ kết thúc`] });
T('«Về hôm nay» đưa về đúng ngày chạy', 'P1 ST STA', ['Chọn một ngày tháng khác => Hiện «Về hôm nay»', 'Bấm => Chọn đúng ngày hiện tại của máy, không cố định ngày 17']);
T('Đổi giờ buổi thì lịch cập nhật', 'P1 ST CRO', ['Mở Lịch học ngày mai => Thấy giờ cũ', 'BGD_A đổi giờ buổi', 'DAN_A kéo làm mới => Giờ mới; không còn thẻ giờ cũ'], { pre: [BUOI('1 buổi ngày mai 08:00')] });
T('Hủy buổi thì lịch bỏ buổi hoặc ghi đã hủy', 'P1 ST CRO', ['Mở Lịch học ngày mai => Có buổi', 'BGD_A hủy buổi', 'DAN_A kéo làm mới => Buổi không còn hoặc ghi rõ đã hủy; không còn nút thao tác'], { pre: [BUOI('1 buổi ngày mai')] });
T('Ngày không có buổi hiện câu rỗng kèm ngày', 'P2 ST NEG', ['Chọn ngày không chấm => «Không có buổi học nào trong ngày dd/mm.» đúng ngày đang chọn']);

// ───────── LỚP HỌC, ĐĂNG KÝ ─────────
S('UIDLP', 'MB-KhoaHoc › [ST] Lớp học', 'MB-KhoaHoc', [APP, TK, DN, LOP]);
T('Đăng ký lớp còn chỗ từ danh sách', 'P0 ST HP', ['Mở Lớp học, bấm «Đăng ký» ở lớp vừa tạo => Popup «Đăng ký vào lớp này?»', 'Bấm «Xác nhận đăng ký» => Toast «Đã đăng ký <tên lớp>», thẻ đổi «Đã đăng ký», chỗ còn giảm 1', 'Mở Lịch học ngày khai giảng => Có buổi của lớp'], { ref: 'D-22' });
T('Popup hiện đúng lớp đã bấm (bấm thẻ thứ 2)', 'P1 CL OUT', ['Bấm «Đăng ký» ở thẻ thứ 2 => Popup ghi đúng tên lớp, lịch, khai giảng của thẻ thứ 2'], { pre: ['Thêm lớp thứ 2 «QA-AUTOTEST {id} <RUN_ID> B» lịch khác'] });
T('Popup hiện đúng tên, số che và thôn của người đăng nhập', 'P1 CL OUT', ['Bấm «Đăng ký» => «Đăng ký bằng tài khoản» ghi tên DAN_A, số dạng 09xx *** xxx, thôn và xã của DAN_A; không phải dữ liệu mẫu']);
T('«Để sau» đóng popup, không đăng ký', 'P2 ST NEG', ['Bấm «Đăng ký», bấm «Để sau» => Popup đóng, thẻ vẫn «Đăng ký», chỗ không đổi', 'CB_A xem danh sách ghi danh => Không có DAN_A']);
T('Hủy đăng ký trước buổi đầu trả lại chỗ', 'P1 ST STA', ['Bấm «Hủy đăng ký» ở lớp đã đăng ký => Toast «Đã hủy đăng ký <tên lớp>», thẻ về «Đăng ký», chỗ tăng 1'], { pre: [GD], ref: 'D-33 Q-EL-77' });
T('Hủy đăng ký: ghi nhận có hỏi xác nhận', 'P1 EG ERR', ['Chạm «Hủy đăng ký» một lần => Ghi nhận có popup xác nhận không [ASSUMPTION: thao tác khó hoàn tác nên có]'], { pre: [GD] });
for (const [con, pri, sc] of [['4 chỗ', 'P3', 16], ['3 chỗ', 'P3', 17], ['1 chỗ', 'P2', 19]]) {
  T(`Nhãn chỗ khi lớp còn ${con}`, `${pri} BVA BOU`, [`Mở Lớp học => Nhãn ghi còn đúng ${con}; màu nhãn ghi nhận (design đổi màu từ còn 3)`], { pre: [`Ghi danh sẵn ${sc}/20 học viên thử «QA-AUTOTEST {id} <RUN_ID>»`] });
}
T('Lớp đủ chỗ ghi «Đã đủ 20/20»', 'P1 BVA BOU', ['Mở Lớp học => Nhãn «Đã đủ 20/20»; không ghi «còn 0» hay số âm'], { pre: ['Lớp đã ghi danh 20/20 học viên thử «QA-AUTOTEST {id} <RUN_ID>»'] });
T('Lớp đủ chỗ vẫn vào được danh sách chờ', 'P0 ST BR', [`Mở lớp đủ chỗ => ${PD('D-25', 'nút «Lớp đã đủ học viên» bị khóa', 'D-25, D-33 Q-EL-61 người đăng ký vượt sĩ số vào danh sách chờ')}`], { pre: ['Lớp đã ghi danh 20/20 học viên thử «QA-AUTOTEST {id} <RUN_ID>»'], ref: 'D-25' });
T('Xem được lớp ngoài thôn', 'P1 EP BR', [`Tìm lớp ở thôn khác trong cùng Trung tâm => ${PQ('Q-EL-163', 'design ẩn bộ «Thôn / Cả trung tâm», mặc định chỉ lớp thôn')}`], { pre: ['Lớp «QA-AUTOTEST {id} <RUN_ID> B» đặt tại thôn khác thôn DAN_A'] });
T('Số «n lớp đang mở đăng ký» khớp số thẻ', 'P2 CL OUT', ['Đếm thẻ trên màn => Bằng số ở đầu danh sách; lớp đã kết thúc / đã khóa không nằm trong danh sách (D-35)'], { ref: 'D-35' });
T('Toast tự ẩn, không che nút thẻ cuối', 'P3 EG OUT', ['Đăng ký lớp ở cuối danh sách => Toast tự ẩn; không chặn thao tác với thẻ và thanh điều hướng']);
T('Tìm kiếm, lọc lớp theo lĩnh vực / thời gian / địa điểm', 'P1 CL CRO', ['Quan sát màn Lớp học => Có ô tìm và bộ lọc theo STT 157; design không có → ghi Spec mismatch', 'Nếu có, lọc theo địa điểm của lớp vừa tạo => Ra đúng lớp đó'], { ref: 'STT 157' });

S('UIDLP', 'MB-KhoaHoc-ChiTiet › [ST] Chi tiết lớp', 'MB-KhoaHoc-ChiTiet', [APP, TK, DN, LOP]);
T('Mở chi tiết đúng lớp và đăng ký tại chi tiết', 'P0 ST HP', ['Từ danh sách bấm lớp vừa tạo => Đúng tên, khai giảng, lịch, địa điểm, giáo viên', 'Bấm «Đăng ký», «Xác nhận đăng ký» => Thanh đổi thành «Bạn đã đăng ký lớp này» + «Xem lịch học» + «Hủy đăng ký»']);
T('Sĩ số ở chi tiết khớp danh sách và cập nhật khi đăng ký, hủy', 'P1 CL CRO', ['Đọc «Sĩ số x/y · còn z» => Khớp thẻ ở danh sách', 'Đăng ký => x tăng 1, z giảm 1', 'Hủy đăng ký => Trở về như cũ']);
T('Trạng thái đăng ký đồng bộ giữa chi tiết và danh sách', 'P1 ST CRO', ['Đăng ký ở chi tiết, quay lại danh sách => Thẻ «Đã đăng ký»', 'Hủy ở danh sách, mở chi tiết => Nút «Đăng ký»']);
T('«Xem lịch học» mở Lịch học có lớp vừa đăng ký', 'P2 ST STA', ['Bấm «Xem lịch học» => Màn Lịch học; chọn ngày khai giảng có buổi của lớp'], { pre: [GD] });
T('Lớp đủ chỗ mở ở chi tiết: nút và chữ theo D-25', 'P1 ST BR', [`Mở chi tiết => ${PD('D-25', 'không cho đăng ký khi đủ chỗ', 'D-25 tự đưa vào danh sách chờ')}`], { pre: ['Lớp đã ghi danh 20/20 học viên thử «QA-AUTOTEST {id} <RUN_ID>»'], ref: 'D-25' });
T('Quá hạn đăng ký thì không đăng ký được', 'P1 EG BR', [`Mở chi tiết lớp đã quá hạn => ${PQ('Q-EL-161', '«Hạn đăng ký» không có trong danh mục; ghi nhận nút còn bấm được không')}`], { pre: ['Lớp đặt được hạn đăng ký = hôm qua; web quản trị không có trường hạn → Not test'] });
T('«Lưu lớp học» bật, tắt và giữ sau khi mở lại', 'P3 ST STA', ['Bấm «Lưu lớp học» => Đổi trạng thái đã lưu', `Đóng app, mở lại lớp => ${PQ('Q-EL-161', 'trạng thái còn giữ không')}`, 'Bấm lần nữa => Bỏ lưu']);
T('Lớp không có ảnh hiện ảnh thay thế', 'P3 EG ERR', ['Mở chi tiết lớp tạo không tải ảnh => Có ảnh mặc định, bố cục không vỡ']);

S('UIDLP', 'MB-DangKyKhoaHoc › [ST] Form đăng ký lớp', 'MB-DangKyKhoaHoc', [APP, TK, DN, LOP, 'Chạy khi Q-EL-162 xác nhận màn còn dùng; không mở được form → Blocked']);
T('Form điền sẵn đúng tài khoản và gửi đăng ký được', 'P0 ST HP', ['Mở form của lớp => Họ tên, ngày sinh, xã, thôn đúng DAN_A; SĐT chỉ đọc «Đã xác minh»', 'Bấm «Gửi đăng ký» => Màn «Đã gửi đăng ký» có đúng tên lớp']);
T('Lối vào form đăng ký', 'P1 ST STA', [`Quét mã QR đăng ký của lớp và thử từ chi tiết lớp => ${PQ('Q-EL-162', 'lối nào mở form (design không màn nào dẫn tới)')}`]);
T('Bỏ tick đồng ý khóa nút, tick lại bật', 'P1 ST VAL', ['Đọc dấu * của ô đồng ý => Ô đồng ý có dấu * (D-33 Q-EL-73); thiếu * → Failed', 'Bỏ tick ô đồng ý => Ghi chỗ lệch: design khóa nút «Gửi đăng ký» khi bỏ tick; nếu nút vẫn bấm được thì bấm và phải báo lỗi tại ô đồng ý, giữ form, không gửi', 'Tick lại => Nút bật hoặc form cho gửi lại', `Mở lại form mới => ${PD('D-33', 'ô tick sẵn', 'D-33 Q-EL-73 không tick sẵn')}`], { ref: 'D-33 Q-EL-73' });
T('Sửa họ tên, thôn trên form: hồ sơ gốc có đổi theo không', 'P1 ST CRO', ['Đổi họ tên thành «QA-AUTOTEST {id} <RUN_ID> SUA», đổi thôn, gửi', 'Mở Cá nhân và hồ sơ trên web (CB_A) => Ghi nhận hồ sơ gốc đổi hay giữ; không được tạo hồ sơ thứ hai (D-27)'], { ref: 'D-27' });
T('Câu kết quả đăng ký nhất quán với vào lớp ngay / chờ', 'P0 ST BR', [`Gửi đăng ký, đọc màn kết quả => ${PD('Q-EL-160', '«Trung tâm sẽ gọi… trong 2 ngày làm việc để xác nhận»', 'D-22 dân tự đăng ký không cần phê duyệt, D-25; popup cùng app nói «Bạn vào lớp ngay»')}`], { ref: 'D-22, D-25' });
T('Lịch, địa điểm, khai giảng trên form khớp chi tiết lớp', 'P1 CL OUT', ['So form, màn kết quả và chi tiết cùng lớp => Ba nơi trùng ngày khai giảng, lịch, địa điểm']);
T('Đã đăng ký rồi mở lại form thì bị chặn', 'P1 ST BR', ['Mở form, gửi lại => Bị chặn, báo đã đăng ký', 'CB_A xem ghi danh => DAN_A đúng 1 dòng'], { pre: [GD], ref: 'D-25' });
