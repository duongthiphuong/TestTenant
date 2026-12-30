// Điểm danh & thẻ · Đăng ký · Hồ sơ · Kết quả & kiểm tra · Khảo sát · Bù phủ
import { S, M, G, c } from './mbtt-lib.mjs';

const BGD = 'Đăng nhập app cán bộ bằng BGD_A';
const CB = 'Đăng nhập app cán bộ bằng CB_A, được giao quản lý hồ sơ và phân công lớp (D-33)';

// ───────── ĐIỂM DANH & THẺ ─────────
S('UITDD', 'UIT - Điểm danh và thẻ QR');
M('Điểm danh', 'MB-TT-DiemDanh.dc.html; MB-TT-DiemDanh-Offline.dc.html', CB, 'Lớp {T} có buổi đang trong giờ, ghi danh 3 học viên {T}; mở màn Điểm danh');
G('EP', 'Quét thẻ');
c('Quét đúng thẻ thì báo thành công và dòng ghi Quét thẻ', 'P0', 'EP', 'HP', 'Thẻ QR của học viên 1', [
  'Bấm «Quét mã QR học viên», đưa thẻ vào khung => Hiện «đã điểm danh thành công · <giờ>»',
  'Bấm «Xong», xem danh sách => Học viên 1 Có mặt, nguồn «Quét thẻ», đếm x tăng 1'], { d: true, pre: ['Học viên 1 đã được cấp thẻ'] });
c('Từ chối quyền camera khi quét thẻ', 'P1', 'EG', 'EH', 'Quyền camera: từ chối', [
  'Bấm «Quét mã QR học viên», từ chối quyền => Có thông báo cần quyền, không màn đen treo',
  'Chuyển «Danh sách», đánh dấu tay (đối chứng) => Điểm danh được'], { d: true, pre: ['App chưa được cấp quyền camera'] });
c('Quét liên tiếp nhiều thẻ không phải mở lại camera', 'P1', 'EP', 'PO', '3 thẻ', [
  'Mở camera, đưa lần lượt 3 thẻ => Mỗi thẻ báo thành công đúng tên, camera vẫn mở',
  'Đưa lại thẻ 1 => Không đếm thêm; bộ đếm = 3',
  'Bấm «Xong» => 3 dòng Có mặt'], { d: true, pre: ['3 học viên đã có thẻ'] });
c('Đóng camera giải phóng camera', 'P2', 'ST', 'PO', '', [
  'Mở camera quét => Đèn/chỉ báo camera bật',
  'Bấm «Đóng camera» => Chỉ báo camera tắt; mở ứng dụng camera dùng được ngay'], { d: true });
G('ST', 'QR buổi');
c('Mã QR của buổi khác bị từ chối', 'P1', 'DT', 'NG', 'Ảnh chụp mã buổi 1, dùng ở buổi 2', [
  'Chiếu mã buổi 2, DAN_A quét mã (đối chứng) => DAN_A có trạng thái «Có mặt» trong danh sách của buổi.',
  'DAN_B quét ảnh mã buổi 1 => Bị từ chối; danh sách buổi 2 không có DAN_B'], { d: true, pre: ['DAN_A, DAN_B đã ghi danh; lớp có 2 buổi đã bắt đầu'] });
c('Mã QR tự đổi thì mã cũ hết hiệu lực', 'P1', 'BVA', 'BR', 'Chu kỳ 24 giây theo design offline', [
  'Chụp mã đang chiếu, chờ đếm ngược đổi mã => Mã mới khác ảnh chụp',
  'DAN_A quét ảnh mã cũ => [PENDING D-31] ghi nhận, không chấm: bản offline ghi «tự đổi sau 24 giây», bản online không ghi'], { d: true, pre: ['DAN_A đã ghi danh'] });
c('Hiện toàn màn hình không tắt màn khi đang chiếu mã', 'P2', 'ST', 'PO', 'Để yên lâu hơn thời gian khoá màn của máy', [
  'Bấm «Hiện toàn màn hình» => Mã phóng to, quét được',
  'Để yên quá thời gian tự khoá => Màn hình vẫn sáng'], { d: true });
G('DT', 'Danh sách');
c('Ba bộ lọc khớp bộ đếm có mặt', 'P1', 'CL', 'OC', '3 học viên, 1 có mặt', [
  'Đánh dấu 1 người => Đếm 1 / 3',
  'Lọc «Có mặt», «Chưa điểm danh», «Tất cả» => Lần lượt 1, 2, 3 dòng'], { d: true });
c('Dòng điểm danh ghi đúng nguồn, người điểm danh và giờ', 'P1', 'DT', 'OC', 'Tự quét QR; Quét thẻ; Cán bộ đánh dấu', [
  'Điểm danh 3 học viên theo 3 cách => Cả 3 Có mặt',
  'Đọc từng dòng => Ghi đúng «Tự quét QR», «Quét thẻ», «Cán bộ đánh dấu» và giờ thực hiện',
  'Đọc chân màn => «Người điểm danh:» đúng tên cán bộ đang đăng nhập'], { d: true, pre: ['1 học viên là DAN_A, 1 học viên có thẻ'] });
c('Bỏ đánh dấu có hoàn tác hoặc xác nhận, không mất do chạm nhầm', 'P1', 'ST', 'EH', '', [
  'Đánh dấu Có mặt 1 người => Có mặt',
  'Chạm lại nút trên dòng => Có xác nhận hoặc nút hoàn tác; mất trạng thái ngay không lối quay lại là Failed',
  'Hoàn tác/huỷ => Vẫn Có mặt, giữ giờ và nguồn cũ'], { d: true });
c('Vừa điểm danh cập nhật khi học viên tự quét', 'P2', 'ST', 'CM', 'DAN_A tự quét', [
  'Chiếu mã QR, DAN_A quét => DAN_A có trạng thái «Có mặt» trong danh sách của buổi.',
  'Không tải lại, xem «Vừa điểm danh» => DAN_A xuất hiện ở đầu, bộ đếm tăng 1'], { d: true, pre: ['DAN_A đã ghi danh'] });
c('Thiếu trạng thái Vắng, Đi muộn, Về sớm trên phiếu', 'P1', 'DT', 'BR', '', [
  'Tìm lựa chọn trạng thái trên một dòng => [PENDING D-19] ghi Spec mismatch, không chấm: design chỉ Có mặt/Chưa điểm danh; D-19 có Có mặt, Vắng, Đi muộn, Về sớm'], { d: true });
G('ST', 'Offline');
c('Đánh dấu offline hiện Chờ đồng bộ, có mạng tự đồng bộ đủ không nhân đôi', 'P0', 'ST', 'ST', '2 lượt khi bật chế độ máy bay', [
  'Bật chế độ máy bay, đánh dấu 2 người => Banner mất mạng; 2 dòng «Chờ đồng bộ»',
  'Tắt chế độ máy bay, chờ => Tự đồng bộ, nhãn chờ mất, «Đã đồng bộ»',
  'Mở phiếu trên máy khác => Đúng 2 người Có mặt, mỗi người 1 dòng'], { d: true });
c('Đóng app hoặc khởi động lại máy khi còn lượt chờ thì không mất', 'P0', 'ST', 'EH', '2 lượt chờ', [
  'Bật máy bay, đánh dấu 2 người => 2 lượt chờ',
  'Đóng hẳn app, khởi động lại máy, mở lại (còn offline) => Còn đủ 2 lượt chờ',
  'Bật mạng => Đồng bộ đủ 2'], { d: true });
c('Số lượt đang lưu trên máy chỉ đếm lượt chưa đồng bộ', 'P1', 'BVA', 'OC', '1 lượt đã đồng bộ + 1 lượt offline', [
  'Online đánh dấu 1 người => Đã đồng bộ',
  'Bật máy bay, đánh dấu thêm 1 => Banner ghi 1 lượt đang lưu (ghi 2 như cách đếm của design là Failed)'], { d: true });
c('Cùng học viên được máy khác ghi trong lúc offline thì gộp đúng', 'P0', 'CB', 'CM', 'Máy 1 offline; máy 2 online', [
  'Máy 1 bật máy bay, đánh dấu học viên 1 => Chờ đồng bộ',
  'Máy 2 đánh dấu cùng học viên => Lưu được',
  'Máy 1 bật mạng => Đồng bộ không lỗi',
  'Mở phiếu => Học viên 1 đúng 1 dòng Có mặt; lượt có mặt tăng 1'], { d: true, pre: ['Hai thiết bị cùng mở buổi'] });
c('Đồng bộ lỗi do lớp đã khóa hoặc hết phiên thì báo và giữ dữ liệu', 'P1', 'EG', 'EH', 'Lớp bị khóa trong lúc máy offline', [
  'Máy bật máy bay, đánh dấu 1 người => Chờ đồng bộ',
  'BGD_A trên web kết thúc và khóa lớp => Đã khóa',
  'Máy bật mạng => Có thông báo không đồng bộ được; lượt chờ còn, không báo «Đã đồng bộ»'], { d: true });
c('Offline mặc định mở tab Danh sách và tự quét QR theo mạng', 'P1', 'DT', 'BR', 'Mở màn khi đang mất mạng', [
  'Bật máy bay, mở màn Điểm danh => Tab «Danh sách» được chọn',
  'Sang tab «Mã QR», DAN_A (cũng offline) quét => [PENDING Q-EL-180] ghi nhận, không chấm: design ghi máy học viên lưu lượt và tự gửi khi có mạng'], { d: true, pre: ['DAN_A đã ghi danh'] });
G('ST', 'Hoàn tất');
c('Hoàn tất điểm danh khi còn người chưa đánh dấu thì xác nhận', 'P1', 'ST', 'BR', '1/3 đã đánh dấu', [
  'Đánh dấu 1 người, bấm «Hoàn tất điểm danh» => Có xác nhận nêu còn 2 người chưa đánh dấu',
  'Xác nhận, mở lại phiếu => [PENDING Q-EL-181] ghi nhận, không chấm 2 người được ghi Vắng hay để trống'], { d: true });

M('Thẻ QR', 'MB-TT-TheQR.dc.html', BGD, 'BGD_A tạo học viên {T} không có điện thoại thông minh: A, B chưa có thẻ, C đã cấp');
G('DT', 'Chọn và in');
c('Thêm học viên, cấp và in thẻ thì thẻ quét được khi điểm danh', 'P0', 'ST', 'HP', 'Học viên A', [
  'Mở Thẻ QR, chọn A, bấm «In thẻ (1)» và lưu/in ra => Bản in có tên, ngày sinh · thôn, mã HV, mã QR của A',
  'Ở buổi đang trong giờ có A, quét thẻ vừa in => «đã điểm danh thành công», đúng tên A',
  'Mở lại Thẻ QR => A ghi «Đã cấp <ngày hôm nay>»'], { d: true, pre: ['A đã ghi danh lớp {T} đang trong giờ'] });
c('Chọn tất cả chưa có thẻ chỉ chọn đúng nhóm và số trên nút khớp', 'P1', 'EP', 'PO', 'A, B chưa có; C đã cấp', [
  'Bấm «Chọn tất cả chưa có thẻ» => A, B và mọi người «Chưa có thẻ» được chọn; C không',
  'Đếm số chọn => Nút «In thẻ (N)» đúng N'], { d: true });
c('Chưa chọn ai thì In thẻ và Tải PDF không bấm được', 'P1', 'BVA', 'VA', 'N = 0', [
  'Mở màn, không chọn => Nút «In thẻ» và «Tải PDF» mờ',
  'Chạm cả hai => Không mở hộp in, không tải tệp'], { d: true });
c('Cấp lại thẻ cho người đã cấp phải xác nhận vì mã cũ hết hiệu lực', 'P0', 'ST', 'BR', 'Học viên C đã có thẻ cũ', [
  'Chọn C, bấm «In thẻ» => Có xác nhận nêu thẻ cũ sẽ hết hiệu lực (D-29)',
  'Xác nhận, in thẻ mới => In được',
  'Ở buổi có C, quét thẻ cũ rồi thẻ mới => Thẻ cũ bị từ chối; thẻ mới điểm danh được'], { d: true, pre: ['Giữ tệp PDF thẻ cũ của C; C ghi danh lớp đang trong giờ'] });
c('PDF thẻ đúng người đã chọn, tên có dấu, QR quét được', 'P1', 'CL', 'OC', 'Chọn A và B, tên có dấu', [
  'Chọn A, B, bấm «Tải PDF» => Tải về tệp PDF',
  'Mở tệp => Đúng 2 thẻ A và B, chữ có dấu không lỗi',
  'Quét QR trên PDF ở màn Điểm danh => Ra đúng học viên'], { d: true, pre: ['A, B ghi danh lớp đang trong giờ'] });
c('Ô tìm lọc danh sách thẻ và giữ lựa chọn đã tick', 'P1', 'ST', 'PO', 'Gõ tên B sau khi tick A', [
  'Tick A, gõ tên B => Danh sách chỉ còn B (ô tìm không lọc là Failed: design chưa có xử lý)',
  'Tick B, xóa từ khoá => A và B cùng còn tick; nút ghi «In thẻ (2)»'], { d: true });
c('Cán bộ Trung tâm không cấp được thẻ', 'P1', 'AUTHZ', 'PM', 'CB_A', [
  'Đăng nhập CB_A, mở màn Quản lý => Không có thẻ «Thẻ QR», hoặc vào bị chặn (D-33 Q-EL-45: cấp thẻ do Ban giám đốc)',
  'Từ chi tiết học viên tìm «Cấp thẻ điểm danh» => Không có hoặc bị chặn'], { d: true });

// ───────── ĐĂNG KÝ ─────────
S('UITDK', 'UIT - Đăng ký học');
M('Đăng ký học', 'MB-TT-DangKy.dc.html', BGD, 'Lớp {T} công bố, sĩ số 2; DAN_A, DAN_B, DAN_C tự đăng ký tài khoản (D-11) khi cần');
G('ST', 'Lọc và xử lý');
c('Đăng ký học rồi Duyệt thì vào Đã duyệt và gửi thông báo', 'P0', 'ST', 'HP', 'DAN_A', [
  'DAN_A đăng ký lớp {T} => [PENDING Q-EL-160] nếu vào lớp ngay (D-22) thì ghi nhận, không chấm; theo design vào «Chờ duyệt» nguồn «Tự đăng ký»',
  'BGD_A bấm «Duyệt» => Yêu cầu sang «Đã duyệt»',
  'DAN_A mở thông báo và lịch => Có thông báo kết quả và lớp {T} trong lịch'], { d: true });
c('Hàng chờ duyệt của cán bộ lệch quy tắc đăng ký dùng ngay', 'P1', 'DT', 'BR', 'DAN_A tự đăng ký lớp còn chỗ', [
  'DAN_A đăng ký lớp => Gửi được',
  'BGD_A xem tab «Chờ duyệt», DAN_A xem trạng thái => [PENDING Q-EL-160] ghi nhận, không chấm: design phải duyệt; D-22 không cần Trung tâm phê duyệt (tài khoản), D-25/D-35 chỉ vào chờ khi hết chỗ'], { d: true });
c('Tìm, lọc lớp và tab kết hợp, số trên tab khớp', 'P1', 'DT', 'CB', 'Hai lớp {T}, mỗi lớp 1 yêu cầu', [
  'Đọc số trên 3 tab, đếm thẻ từng tab => Số khớp',
  'Chọn lọc lớp A, gõ tên người đăng ký => Chỉ còn thẻ thoả cả lớp và tên trong tab đang chọn',
  'Đổi tab => Giữ lớp lọc và từ khoá, hoặc đặt lại cả hai; ghi nhận'], { d: true, pre: ['2 lớp {T}, DAN_A đăng ký lớp A, DAN_B lớp B'] });
c('Tab rỗng có thông báo', 'P1', 'EG', 'EH', 'Lọc ra 0 yêu cầu ở cả 3 tab', [
  'Gõ từ khoá không tồn tại, mở lần lượt 3 tab => Mỗi tab hiện thông báo rỗng (design không vẽ); không trắng trơn, không còn thẻ'], { d: true });
c('Duyệt chuyển sang Đã duyệt và sĩ số tăng đúng một lần', 'P0', 'ST', 'BR', 'Chạm «Duyệt» 2 lần nhanh', [
  'Ghi sĩ số lớp n => Có số',
  'Chạm «Duyệt» 2 lần nhanh => 1 yêu cầu ở «Đã duyệt»',
  'Mở chi tiết lớp => Sĩ số n+1, học viên xuất hiện 1 lần'], { d: true, pre: ['DAN_A có yêu cầu chờ duyệt'] });
c('Từ chối phải xác nhận hoặc nêu lý do', 'P0', 'ST', 'EH', '', [
  'Bấm «Từ chối» => Có xác nhận/ô lý do (design không có: từ chối ngay là Failed)',
  'Huỷ => Yêu cầu còn ở «Chờ duyệt»',
  'Từ chối và xác nhận, DAN_A mở thông báo => Yêu cầu rời danh sách chờ; DAN_A nhận kết quả từ chối; sĩ số không đổi'], { d: true, pre: ['DAN_A có yêu cầu chờ duyệt'] });
c('Lớp đã đủ chỗ thì không có nút Duyệt', 'P1', 'BVA', 'BD', 'Sĩ số 2/2; yêu cầu thứ 3', [
  'Mở thẻ DAN_C => Ghi «Lớp … đã đủ 2/2 học viên»; không có «Duyệt»',
  'Sĩ số lớp 1/2 (đối chứng ở yêu cầu trước) => Có «Duyệt»'], { d: true, pre: ['DAN_A, DAN_B đã duyệt; DAN_C đăng ký'] });
c('Lớp đầy trong lúc đang mở màn thì Duyệt không vượt sĩ số', 'P1', 'CB', 'EH', 'Hai thiết bị', [
  'Máy 1 mở danh sách khi còn 1 chỗ => Thẻ DAN_B có «Duyệt»',
  'Máy 2 duyệt DAN_C lấp chỗ cuối => Đầy',
  'Máy 1 bấm «Duyệt» DAN_B => Bị từ chối với thông báo hết chỗ; sĩ số vẫn 2/2'], { d: true, pre: ['DAN_A đã vào lớp; DAN_B, DAN_C chờ duyệt'] });
c('Hai người xử lý cùng một yêu cầu', 'P1', 'CB', 'EH', 'Máy 1 Từ chối, máy 2 Duyệt', [
  'Cả hai máy mở cùng yêu cầu => Cùng thấy thẻ',
  'Máy 1 từ chối xong, máy 2 bấm «Duyệt» => Máy 2 được báo đã xử lý; không chuyển thành đã duyệt'], { d: true, pre: ['DAN_A chờ duyệt; BGD_A và PGD_A trên 2 máy'] });
c('Câu Đã gửi thông báo chỉ hiện khi gửi thành công', 'P1', 'CL', 'CM', '', [
  'Duyệt yêu cầu của DAN_A => Thẻ ghi «Đã gửi thông báo cho người đăng ký»',
  'Mở thông báo DAN_A => Có thông báo tương ứng; thẻ ghi đã gửi mà không có thông báo là Failed'], { d: true, pre: ['DAN_A chờ duyệt'] });
c('Yêu cầu cán bộ đăng ký hộ ghi đúng tên người hộ', 'P2', 'EP', 'OC', 'THON_A đăng ký hộ học viên', [
  'THON_A đăng ký hộ học viên {T} vào lớp => Gửi được',
  'BGD_A xem thẻ => Nguồn «Cán bộ đăng ký hộ · <tên THON_A>»; yêu cầu tự đăng ký ghi «Tự đăng ký»'], { d: true });
c('Thao tác Thêm vào danh sách chờ thủ công lệch quy tắc tự vào chờ', 'P1', 'DT', 'BR', 'Đăng ký khi lớp đầy', [
  'DAN_C đăng ký lớp đã đầy => [PENDING D-25] ghi Spec mismatch, không chấm: design chờ cán bộ bấm «Thêm vào danh sách chờ»; D-25 tự đưa vào danh sách chờ',
  'Xem tab «Danh sách chờ» => Có «Vị trí chờ: n» theo thứ tự đăng ký khi DAN_C đã vào chờ'], { d: true, pre: ['Lớp đã đủ 2/2'] });
c('Có người hủy thì người đầu danh sách chờ có được tự vào lớp', 'P1', 'ST', 'BR', 'DAN_A hủy; DAN_C đứng đầu chờ', [
  'DAN_A hủy đăng ký trước buổi đầu => Chỗ trống 1',
  'BGD_A mở tab «Danh sách chờ» và chi tiết lớp => [PENDING D-35] ghi Spec mismatch, không chấm: design cần bấm «Duyệt khi có chỗ»; D-35 tự đẩy người đầu danh sách và báo'], { d: true, pre: ['Lớp đầy, DAN_C trong danh sách chờ'] });

// ───────── HỒ SƠ ─────────
S('UITHV', 'UIT - Hồ sơ học viên');
M('Danh sách học viên', 'MB-TT-HocVien.dc.html', CB);
const HS = 'Tạo 3 hồ sơ {T} ở 2 thôn, 1 người không có điện thoại thông minh';
G('DT', 'Lọc và hiển thị');
c('Tìm, chip thôn và ô không có điện thoại thông minh kết hợp đúng', 'P1', 'DT', 'CB', 'Từ khoá {T} + thôn A + tick', [
  'Gõ {T} => 3 hồ sơ, bộ đếm 3',
  'Chọn chip thôn A => Chỉ hồ sơ thôn A, bộ đếm khớp',
  'Tick «Không có điện thoại thông minh» => Chỉ người thoả cả ba; rỗng thì «Không có học viên phù hợp»'], { d: true, pre: [HS] });
c('Tìm không dấu và tìm theo tên thôn', 'P2', 'EP', 'PO', 'Tên «Lò Thị Mai»; gõ «lo thi mai»; gõ tên thôn', [
  'Gõ «lo thi mai» => Ra hồ sơ {T} «Lò Thị Mai»',
  'Gõ tên thôn => Ra học viên thuộc thôn đó'], { d: true, pre: [HS] });
c('Số điện thoại luôn che ở danh sách', 'P0', 'CL', 'PM', 'BGD_A và CB_A', [
  'Mở danh sách bằng CB_A => SĐT dạng «09xx ••• xxx»',
  'Lọc, tìm, cuộn hết => Không dòng nào hiện đủ số',
  'Đăng nhập BGD_A, mở danh sách => Vẫn che']);
c('Thứ tự Mới cập nhật đúng sau khi sửa', 'P2', 'ST', 'OC', 'Sửa hồ sơ cũ nhất', [
  'Ghi thứ tự 3 hồ sơ {T} => Hồ sơ tạo sau đứng trên',
  'Sửa hồ sơ đứng cuối, lưu, quay lại => Hồ sơ đó lên đầu'], { d: true, pre: [HS] });
c('Nhãn thẻ đổi sau khi cấp thẻ', 'P2', 'ST', 'CM', 'Người không có điện thoại thông minh', [
  'Tìm hồ sơ => Nhãn «Cần cấp thẻ điểm danh»',
  'BGD_A cấp thẻ ở màn Thẻ QR, quay lại danh sách => Nhãn «Đã cấp thẻ điểm danh»'], { d: true, pre: [HS] });
G('DT', 'Nghi trùng');
c('Số cặp nghi trùng khớp dữ liệu và hết cặp thì ẩn banner', 'P1', 'BVA', 'CM', 'Thêm đúng 1 cặp trùng', [
  'Ghi số cặp N => Banner «N cặp hồ sơ nghi trùng» hoặc ẩn',
  'Tạo 1 cặp trùng {T} => Banner N+1',
  'Xác nhận «Không trùng» cặp đó => Về N; N = 0 thì banner ẩn'], { d: true });
c('Xem và gộp mở được màn gộp', 'P1', 'EP', 'PO', '1 cặp trùng', [
  'Bấm «Xem và gộp» => Mở danh sách cặp/màn gộp có cặp {T} (design trỏ màn không tồn tại: không mở được là Failed)'], { d: true, pre: ['Có 1 cặp trùng {T}'] });
c('Tiêu chí nghi trùng theo họ tên, ngày sinh, thôn lệch quy tắc CCCD', 'P1', 'DT', 'BR', 'Cặp 1: cùng tên/ngày sinh/thôn, CCCD khác; cặp 2: cùng CCCD, khác thôn', [
  'Tạo hai cặp theo test data => Ghi hệ thống cho lưu hay không',
  'Đọc banner và danh sách nghi trùng => [PENDING D-27] ghi Spec mismatch, không chấm: design «Trùng họ tên, ngày sinh và thôn»; D-27 trùng = trùng CCCD'], { d: true });

M('Chi tiết học viên và kiểm tra trùng', 'MB-TT-HocVien-ChiTiet.dc.html', CB, 'Cặp hồ sơ nghi trùng {T} A (đã có, có lịch sử học) và B (mới), khác SĐT và giới tính');
G('ST', 'Gộp hồ sơ');
c('Gộp chọn lẫn giá trị thì hồ sơ giữ lại đúng từng trường đã chọn', 'P0', 'CB', 'BR', 'SĐT lấy của B; giới tính lấy của A', [
  'Mở hồ sơ B, bấm «Kiểm tra trùng» => Bảng so Họ tên, Ngày sinh, Giới tính, Thôn, SĐT',
  'Chọn SĐT «Hồ sơ này», giới tính «Hồ sơ đã có» => Ô chọn tô xanh',
  'Bấm «Gộp hồ sơ» và xác nhận => Gộp xong',
  'Mở hồ sơ giữ lại => Đúng SĐT của B, giới tính của A; lịch sử học và điểm danh của cả hai, cùng một lớp chỉ 1 lượt (D-33 Q-EL-68)'], { d: true });
c('Gộp hồ sơ phải xác nhận lần hai', 'P0', 'ST', 'EH', '', [
  'Ở bảng so bấm «Gộp hồ sơ» => Có hộp xác nhận (design không có: gộp ngay là Failed)',
  'Huỷ => Hai hồ sơ còn nguyên'], { d: true });
c('Mặc định chọn Hồ sơ đã có', 'P1', 'EP', 'OC', '', [
  'Mở «Kiểm tra trùng», không đổi gì => Mọi trường chọn «Hồ sơ đã có»; hồ sơ chính là hồ sơ đã có'], { d: true });
c('Gộp xong báo mã hồ sơ giữ lại và hồ sơ bị gộp mất khỏi danh sách', 'P1', 'ST', 'CM', '', [
  'Gộp và xác nhận => Hiện «Đã gộp vào hồ sơ <mã A>.»',
  'Tìm {T} ở danh sách => Chỉ còn hồ sơ A'], { d: true });
c('Chọn Không trùng thì banner không quay lại', 'P1', 'ST', 'ST', '', [
  'Ở bảng so bấm «Không trùng» => Hiện «Đã xác nhận không trùng.»',
  'Đóng, mở lại cả A và B => Không còn banner trùng; hai hồ sơ còn nguyên'], { d: true });
c('Đóng hộp kiểm tra trùng không đổi gì', 'P1', 'ST', 'NG', '', [
  'Mở bảng so, đổi vài lựa chọn, đóng hộp => Hộp đóng',
  'Kiểm A và B => Dữ liệu cũ, banner trùng còn'], { d: true });
c('Bảng gộp không có CCCD', 'P1', 'DT', 'BR', 'A và B có CCCD khác nhau', [
  'Mở bảng so => [PENDING D-33] ghi Spec mismatch, không chấm: design không có dòng CCCD; D-27 trùng theo CCCD, D-33 CCCD bắt buộc từ 14 tuổi'], { d: true });
G('CL', 'Thông tin chi tiết');
c('Số điện thoại đầy đủ chỉ hiện với vai được phép', 'P0', 'AUTHZ', 'PM', 'BGD_A, CB_A được giao, GV_A', [
  'BGD_A và CB_A mở chi tiết => SĐT đầy đủ theo design',
  'GV_A tìm cách mở cùng hồ sơ => [PENDING Q-EL-159] ghi nhận, không chấm vai nào xem đủ; sàn: tài khoản dân không mở được hồ sơ người khác'], { d: true });
c('Nút Sửa mở form điền sẵn hồ sơ đang xem', 'P1', 'EP', 'PO', '', [
  'Ở chi tiết A bấm «Sửa» => Form điền sẵn đúng dữ liệu A (design trỏ màn Thêm: form trống là Failed)',
  'Đổi thôn, lưu => Hồ sơ A cập nhật, không sinh hồ sơ mới'], { d: true });
c('Lớp Đang học và Hoàn thành hiển thị đúng', 'P2', 'DT', 'OC', '1 lớp đang học, 1 lớp đã hoàn thành đạt', [
  'Mở chi tiết hồ sơ => Lớp đang học ghi «Đang học» với x/y buổi; lớp đã xong ghi «Hoàn thành»',
  'Đối chiếu kết quả lớp => Số buổi và nhãn khớp'], { d: true, pre: ['Hồ sơ A có 1 lớp đang học và 1 lớp đã kết thúc, đạt'] });

M('Thêm học viên', 'MB-TT-HocVien-Them.dc.html', CB, 'Mở màn «Thêm học viên»; SĐT dùng số thử chưa đăng ký, không phải số thật');
G('EG', 'Bắt buộc');
for (const f of ['Họ và tên', 'Ngày sinh', 'Thôn/bản/tổ', 'Số điện thoại']) {
  c(`Bỏ trống ${f} thì báo tại trường và không lưu`, 'P1', 'EG', 'VA', `${f}: trống; trường khác hợp lệ`, [
    `Điền đủ trừ «${f}» => Trường còn trống`,
    'Bấm «Lưu học viên» => Không lưu; báo lỗi tại đúng trường',
    'Tìm {T} ở danh sách => 0 dòng'], { d: true });
}
c('Người không có điện thoại mà số điện thoại vẫn đánh dấu bắt buộc', 'P1', 'DT', 'BR', 'Tick «Không có điện thoại thông minh»; SĐT trống', [
  'Tick ô, để trống SĐT => Đọc dấu * lúc chạy (D-31 Q-EL-66). Ghi chú: MVP từng đề xuất SĐT tùy chọn',
  'Bấm «Lưu học viên» => Có * → chấm lỗi tại trường SĐT, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → lưu được hoặc ghi nhận. Chép thông báo'], { d: true });
G('BVA', 'Định dạng');
c('Gõ số bắt đầu 0 khi đã có +84 thì lưu đúng một đầu số', 'P1', 'EP', 'VA', 'Gõ 0912 xxx xxx (số thử)', [
  'Nhập SĐT bắt đầu bằng 0, lưu => Lưu được',
  'Mở chi tiết => Số dạng 0912… hoặc +84 912…, không thành +840912…'], { d: true });
c('Ngày sinh gõ tay và chọn lịch cho cùng kết quả', 'P1', 'EP', 'PO', '05/03/1990', [
  'Gõ tay ngày sinh, lưu hồ sơ 1 => Lưu được',
  'Chọn cùng ngày bằng lịch, lưu hồ sơ 2 (khác tên, SĐT) => Lưu được',
  'Mở hai hồ sơ => Cùng hiện 05/03/1990'], { d: true });
c('Ngày sinh không tồn tại bị từ chối', 'P1', 'BVA', 'VA', '31/02/1990', [
  'Gõ 31/02/1990 => Báo ngày không hợp lệ hoặc không nhận',
  'Bấm «Lưu học viên» => Không lưu; không tự đổi sang ngày khác'], { d: true });
c('[App cán bộ] Ngày sinh ở tương lai bị từ chối', 'P1', 'BVA', 'VA', 'Ngày mai', [
  'Nhập ngày sinh = ngày mai => Không chọn được hoặc báo lỗi',
  'Bấm «Lưu học viên» => Không lưu'], { d: true });
G('ST', 'Lưu');
c('Trùng khi lưu thì hiện hồ sơ nghi trùng và không mất dữ liệu đã nhập', 'P1', 'DT', 'BR', 'Cùng họ tên, ngày sinh, thôn với hồ sơ {T} đã có', [
  'Nhập hồ sơ trùng, bấm «Lưu học viên» => Hiện hồ sơ nghi trùng và lựa chọn xử lý (tiêu chí trùng: [PENDING D-27] ghi Spec mismatch, không chấm; D-27 theo CCCD)',
  'Quay lại form => Dữ liệu đã nhập còn nguyên'], { d: true, pre: ['Đã tạo trước hồ sơ {T} gốc'] });
c('Chạm Lưu liên tiếp chỉ tạo một hồ sơ', 'P1', 'EG', 'EH', 'Chạm 3 lần', [
  'Điền đủ, chạm «Lưu học viên» 3 lần nhanh => Lưu 1 lần',
  'Tìm {T} => Đúng 1 hồ sơ'], { d: true });
c('Huỷ khi đã nhập thì hỏi xác nhận', 'P2', 'ST', 'EH', '', [
  'Nhập họ tên {T}, bấm «Huỷ» => Có hộp hỏi',
  'Chọn ở lại => Dữ liệu còn'], { d: true });
c('Form thêm học viên không có CCCD và phiếu đồng ý', 'P1', 'DT', 'BR', 'Người từ 14 tuổi', [
  'Xem các trường trên form => [PENDING Q-EL-159] ghi nhận, không chấm: design không có; D-33 CCCD bắt buộc từ 14 tuổi (Q-EL-11) và ghi nhận phiếu giấy đồng ý, thiếu thì cảnh báo (Q-EL-73)',
  'Lưu người từ 14 tuổi không CCCD => [PENDING D-33] ghi Spec mismatch, không chấm: design lưu được; D-33 không lưu hồ sơ mới thiếu CCCD'], { d: true });

const APP_IMP = 'Chưa có bản dựng app → Blocked (D-30 Q-EL-15)';
const TAO_GOC = 'CB_A tạo hồ sơ gốc {T} gốc, ngày sinh 15/06/1990, Nữ, T_A, CCCD C0 = 12 số thử chưa dùng bắt đầu 000, SĐT S0 = 10 số thử chưa dùng bắt đầu 0 kiểu chữ. S2 = SĐT thử khác S0 => Có hồ sơ gốc';
const TEP8 = 'Tệp 8 dòng từ mẫu: 3 dòng hợp lệ {T} H1/{T} H2/{T} H3 (CCCD/SĐT mới); dòng trùng 1 {T} T1 cùng CCCD C0 và cùng SĐT S0 với hồ sơ gốc; dòng trùng 2 {T} T2 cùng CCCD C0 khác SĐT S2; 2 dòng sai SĐT {T} L1/{T} L2; 1 dòng sai thôn {T} L3. Tiêu chí trùng [PENDING D-27] như UITHV_08';
M('Nhập Excel', 'MB-TT-HocVien-NhapExcel.dc.html', CB, APP_IMP);
G('CL', 'Kết quả kiểm tra');
c('Số dòng hợp lệ, trùng, lỗi cộng bằng tổng dòng', 'P1', 'CL', 'OC', TEP8, [
  TAO_GOC,
  'Bấm «Nhập Excel», chọn tệp => Hiện tên tệp, «8 dòng», giờ kiểm tra',
  'Đọc Hợp lệ/Trùng/Có lỗi và số trên tab => 3 / 2 / 3, tổng 8. Hai dòng trùng: T1 cùng CCCD+SĐT với gốc; T2 cùng CCCD khác SĐT. [PENDING D-27] không chấm tiêu chí design nếu lệch D-27'], { d: true });
c('Lỗi nêu đúng dòng, cột, lý do', 'P1', 'CL', 'VA', TEP8, [
  TAO_GOC,
  'Chọn tệp, mở tab «Có lỗi» => Số dòng trùng dòng trong tệp',
  'Đọc nhãn từng dòng => «Sai số điện thoại» đúng L1/L2; «Sai thôn/bản/tổ» đúng L3'], { d: true });
c('Còn dòng chưa xử lý thì chặn lưu', 'P1', 'BVA', 'BR', TEP8 + '; N = 5 rồi 0 (2 trùng + 3 lỗi)', [
  TAO_GOC,
  'Chọn tệp => «Còn 5 dòng chưa xử lý…», nút «Còn 5 dòng cần xử lý» không lưu được',
  'Xử lý 4 dòng => Ghi còn 1, vẫn không lưu được',
  'Xử lý dòng cuối => Nút đổi «Lưu N học viên» bấm được'], { d: true });
G('ST', 'Xử lý dòng');
c('Gộp hồ sơ cập nhật hồ sơ cũ, không tạo mới', 'P0', 'ST', 'BR', 'Tệp đúng 1 dòng (R-93): {T} T2 cùng CCCD C0 với hồ sơ gốc, SĐT S2 khác S0. [PENDING D-27]', [
  TAO_GOC,
  'Chọn tệp 1 dòng trùng => Dòng vào nhóm trùng',
  'Ở dòng trùng bấm «Kiểm tra», chọn SĐT của tệp, bấm «Gộp hồ sơ» => Dòng ghi đã chọn gộp',
  'Lưu => Lưu được',
  'Tìm hồ sơ gốc => Một hồ sơ, mã cũ, SĐT mới; lịch sử học giữ nguyên. [PENDING D-27] tiêu chí trùng'], { d: true });
c('Thêm mới, Bỏ qua, Đổi lựa chọn đếm lại đúng', 'P1', 'DT', 'OC', 'Tệp 2 dòng trùng (cố ý nhiều dòng): {T} T1 cùng CCCD C0 và cùng SĐT S0 với gốc; {T} T2 cùng CCCD C0 khác SĐT S2. [PENDING D-27]', [
  TAO_GOC,
  'Dòng trùng 1 chọn «Thêm hồ sơ mới» => Số chờ xử lý giảm 1, số sẽ lưu tăng 1. [PENDING D-27] Spec mismatch nếu «Thêm hồ sơ mới» với dòng trùng cả CCCD và SĐT lệch HVHS_05; không chấm cứng',
  'Dòng trùng 2 chọn «Bỏ qua» => Số chờ giảm 1, số sẽ lưu không đổi',
  'Bấm «Đổi lựa chọn» dòng 1 => Số chờ tăng 1, số sẽ lưu giảm 1'], { d: true });
c('Sửa dòng nhưng vẫn sai thì không chuyển sang hợp lệ', 'P0', 'EG', 'VA', 'Tệp 1 dòng: SĐT 9 chữ số (ghi số lúc chạy); các cột khác hợp lệ. Bước sửa: nhập lại số 9 chữ số khác, vẫn sai', [
  'Chọn tệp 1 dòng => Dòng ở «Có lỗi»',
  'Ở dòng lỗi bấm «Sửa», nhập lại số 9 chữ số khác, vẫn sai, bấm «Lưu thay đổi» => Báo lỗi tại ô, hộp không đóng (design lưu không kiểm: chuyển hợp lệ là Failed)',
  'Đóng hộp => Dòng vẫn ở «Có lỗi»'], { d: true });
c('Sửa thôn chỉ chọn trong danh mục', 'P1', 'EG', 'VA', 'Tệp đúng 1 dòng (R-93): {T} L3, thôn không có trong danh mục', [
  'Bấm «Sửa» dòng sai thôn => Ô thôn là danh sách chọn (ô gõ tự do nhận giá trị ngoài danh mục là Failed)',
  'Chọn thôn hợp lệ, lưu => Dòng hết lỗi thôn'], { d: true });
c('Sửa trong app không đổi file gốc', 'P2', 'CL', 'OC', 'Tệp đúng 1 dòng (R-93): {T} L1 sai SĐT', [
  'Sửa dòng lỗi trong app, lưu => Dòng hợp lệ',
  'Mở lại tệp gốc trên máy => Nội dung không đổi'], { d: true });
G('ST', 'Lưu');
c('Số lưu và câu tóm tắt khớp thêm mới và gộp', 'P0', 'CB', 'BR', TEP8 + '; xử lý: 3 hợp lệ + T2 thêm mới + T1 gộp; L1 sửa; L2 và L3 bỏ qua. [PENDING D-27]', [
  TAO_GOC,
  'Xử lý các dòng theo test data => Câu tóm tắt: 5 hồ sơ mới, 1 gộp, 2 bỏ qua. [PENDING D-27] Spec mismatch nếu «Thêm hồ sơ mới» với dòng trùng cả CCCD và SĐT lệch HVHS_05',
  'Đọc nút lưu => Không gọi dòng gộp là thêm mới: số thêm và gộp được nêu đúng',
  'Lưu, đếm hồ sơ {T} trong danh sách => Tăng đúng 5; hồ sơ gốc được cập nhật'], { d: true });
c('Chạm Lưu hai lần không nhân đôi hồ sơ', 'P0', 'EG', 'EH', TEP8 + '; chạm 2 lần nhanh', [
  TAO_GOC,
  'Xử lý hết dòng, chạm «Lưu N học viên» 2 lần => Một thông báo «Đã lưu N học viên»',
  'Tìm {T} => Mỗi người đúng 1 hồ sơ'], { d: true });
c('Đứt mạng giữa lúc lưu thì lưu đủ hoặc không lưu', 'P1', 'EG', 'EH', TEP8 + '; bật chế độ máy bay ngay sau khi bấm lưu', [
  TAO_GOC,
  'Xử lý hết dòng chờ trên lưới (UITHV_34 chặn lưu khi còn dòng chờ) => Nút lưu bấm được',
  'Bấm lưu rồi bật máy bay => Có thông báo lỗi hoặc thành công, không treo im lặng',
  'Bật mạng, đếm hồ sơ {T} => Đủ N hoặc 0; một phần thì ghi Failed kèm số'], { d: true });
c('Tải file các dòng lỗi đúng dòng, lý do và nhập lại được', 'P1', 'CL', 'OC', TEP8, [
  TAO_GOC,
  'Chọn tệp, xử lý hoặc giữ 3 dòng lỗi L1 L2 L3 => Có 3 dòng lỗi',
  'Bấm «Tải file các dòng lỗi» => Tải được tệp',
  'Mở tệp => Đúng 3 dòng lỗi kèm lý do, chữ có dấu',
  'Sửa đúng trong tệp, nhập lại => 3 dòng hợp lệ'], { d: true });
c('Chọn file khác thì bỏ kết quả cũ', 'P1', 'ST', 'PO', TEP8 + '; tệp thứ hai 1 dòng {T} F2', [
  TAO_GOC,
  'Chọn tệp 1, xử lý vài dòng => Có lựa chọn',
  'Bấm «Chọn file khác», chọn tệp 2 => Tổng 1 dòng; không còn dòng, lựa chọn của tệp 1'], { d: true });

// ───────── KẾT QUẢ & KIỂM TRA ─────────
S('UITKQ', 'UIT - Kết quả và kiểm tra');
M('Kết quả học tập', 'MB-TT-KetQuaHocTap.dc.html; MB-TT-KetQuaHocTap-KhongDiem.dc.html', BGD, 'Lớp {T} 3 buổi, điều kiện ≥2 buổi và điểm ≥5, kiểm tra trên giấy; học viên A đủ buổi, B thiếu buổi, C đủ buổi chưa có điểm; điểm danh trong giờ');
G('DT', 'Phân loại');
c('Kết thúc lớp, nhập điểm, cấp chứng nhận chỉ người Đạt', 'P0', 'ST', 'HP', 'A = 8; B = 9; C = 3', [
  'GV_A kết thúc lớp, mở «Kết quả học tập» => Có A, B, C',
  'Nhập điểm theo test data => A Đạt, B Thiếu buổi, C Chưa đạt điểm',
  'Bấm «Cấp chứng nhận (1)» và xác nhận => Chỉ A được cấp',
  'DAN của A, B mở chứng nhận => A có; B không'], { d: true, pre: ['A, B là tài khoản DAN_A, DAN_B đã ghi danh', 'GV_A (giáo viên Trung tâm) được gán làm giáo viên của lớp; chưa có tài khoản → Blocked (Q-EL-01).'] });
c('Số trên thống kê, tab và thanh cộng đúng sĩ số', 'P1', 'CL', 'OC', 'A = 8; C chưa nhập', [
  'Nhập điểm A, mở kết quả => Đạt 1 / 3',
  'Cộng các phần thanh và so số dòng tab Đạt, Chưa đạt, Tất cả => Tổng = 3; Đạt + Chưa đạt = Tất cả (cách tính người chưa có điểm: ghi nhận)'], { d: true });
c('Lớp không yêu cầu điểm thì Đạt chỉ theo số buổi', 'P1', 'DT', 'BR', 'A đủ buổi điểm 4; B thiếu buổi điểm 9', [
  'Mở kết quả lớp không điểm tối thiểu => Ghi «không yêu cầu điểm tối thiểu»',
  'Đọc A, B => A «Đạt», B «Thiếu buổi»; hiện «Điểm kiểm tra chỉ để tham khảo, không ảnh hưởng kết quả khoá học.»'], { d: true, pre: ['Khoá không bật điều kiện điểm'] });
c('Người vừa thiếu buổi vừa chưa đạt điểm chỉ đếm một nhóm', 'P2', 'DT', 'CB', 'B thiếu buổi, điểm 3', [
  'Nhập điểm B = 3 => B chỉ có một nhãn',
  'Cộng Đạt + Thiếu buổi + Chưa đạt điểm + Chưa có điểm => Bằng 3, B không bị đếm hai lần'], { d: true });
G('BVA', 'Nhập điểm');
for (const [v, ok] of [['7,5', true], ['0', true], ['10', true], ['-0,1', false], ['10,1', false]]) {
  c(`Nhập điểm ${v} ${ok ? 'được chấp nhận' : 'bị từ chối'}`, 'P1', 'BVA', ok ? 'BD' : 'VA', `Điểm: ${v}`, [
    `Mở hộp «Nhập điểm kiểm tra» của A, nhập ${v} => ${ok ? '«Lưu điểm» bấm được, xem trước kết quả khoá học' : 'Hiện «Điểm phải từ 0 đến 10», «Lưu điểm» mờ; nếu không gõ được dấu trừ thì ghi nhận'}`,
    `Bấm «Lưu điểm», tải lại => ${ok ? `A hiện điểm ${v}` : 'Điểm A không đổi'}`], { d: true });
}
c('Điểm hai chữ số thập phân và dùng dấu chấm', 'P1', 'BVA', 'BD', '7,25 và 7.5', [
  'Nhập 7,25, lưu => [PENDING D-31] ghi nhận, không chấm số chữ số, làm tròn',
  'Nhập 7.5 => [PENDING D-31] ghi nhận, không chấm; sàn: không lưu thành 75'], { d: true });
c('Nhập điểm trên dòng phải lưu được và còn sau tải lại', 'P0', 'ST', 'BR', 'A = 6', [
  'Gõ 6 vào ô «Nhập» trên dòng A => Có cách lưu (rời ô, Enter hoặc nút); không có là Failed',
  'Tải lại màn => A vẫn 6'], { d: true });
c('Lưu điểm thì toast nêu đạt hay chưa và thống kê đổi ngay', 'P1', 'DT', 'CM', 'A = 4 rồi 5', [
  'Lưu điểm A = 4 => Toast nêu Chưa đạt điểm; số Đạt không tăng',
  'Lưu điểm A = 5 (đúng ngưỡng) => Toast nêu Đạt; số Đạt tăng 1 ngay'], { d: true });
c('Có đường mở hộp Nhập điểm kiểm tra', 'P2', 'CL', 'PO', '', [
  'Chạm dòng học viên, ô điểm và các nút => Mở được hộp «Nhập điểm kiểm tra» đúng học viên (design không nối nút: không mở được thì ghi Spec mismatch)'], { d: true });
c('Sửa điểm sau khi đã cấp chứng nhận', 'P1', 'ST', 'ST', 'A đã cấp; sửa 8 → 3', [
  'Cấp chứng nhận cho A rồi sửa điểm A = 3 => Bị chặn hoặc cảnh báo',
  'Nếu lưu được, mở chứng nhận A và tra QR => Chứng nhận hiện «Đã thu hồi», không bị xóa (D-33 Q-EL-125)'], { d: true });
G('ST', 'Cấp chứng nhận và xuất');
c('Cấp chứng nhận có xác nhận và chỉ cho người Đạt', 'P0', 'ST', 'BR', '1 Đạt, 2 chưa đạt', [
  'Bấm «Cấp chứng nhận (1)» => Có xác nhận nêu số người (cấp ngay không hỏi là Failed)',
  'Huỷ => Chưa ai được cấp',
  'Cấp và xác nhận => Chỉ người Đạt có chứng nhận'], { d: true, pre: ['Lớp đã kết thúc, đã nhập điểm A đạt'] });
c('Bấm cấp chứng nhận lại không cấp trùng', 'P1', 'EG', 'EH', 'A đã được cấp', [
  'Bấm «Cấp chứng nhận» lần nữa => Nút mờ, N = 0 hoặc báo đã cấp',
  'Mở chứng nhận của A => Đúng 1 chứng nhận, số không đổi'], { d: true, pre: ['A đã được cấp'] });
c('Excel kết quả khớp danh sách và điểm trên màn', 'P1', 'CL', 'OC', 'A = 7,5; B = 9; C trống', [
  'Bấm «Xuất Excel» => Tải được tệp .xlsx',
  'Đối chiếu tệp với màn => Đủ 3 người, đúng số buổi, điểm (C trống, không là 0), kết quả, chữ có dấu; chép danh sách cột, không chấm danh sách cột (D-31)'], { d: true });

M('Tạo bài kiểm tra', 'MB-TT-KiemTra.dc.html', BGD, 'Lớp {T} của khoá {T}; mở màn «Tạo bài kiểm tra»');
G('DT', 'Hình thức kiểm tra');
c('Đổi Trên ứng dụng và Trên giấy thì trường và gợi ý đổi đúng', 'P1', 'DT', 'PO', 'Hai hình thức', [
  'Chọn «Trên ứng dụng» => Có thời gian làm bài, câu hỏi; gợi ý nói hệ thống tự chấm',
  'Chọn «Trên giấy» => Gợi ý nói cán bộ nhập điểm; trường chỉ dành cho ứng dụng ẩn',
  'Chọn lại «Trên ứng dụng» => Câu hỏi đã nhập còn'], { d: true });
c('Bài trên giấy không đòi câu hỏi trên app', 'P1', 'DT', 'BR', 'Trên giấy; 0 câu', [
  'Chọn «Trên giấy», nhập tên {T}, ngày kiểm tra => Không bắt nhập câu hỏi',
  'Bấm «Lưu bài kiểm tra» => Lưu được; màn kết quả cho nhập điểm tay'], { d: true });
G('BVA', 'Điểm');
c('Tổng điểm bài làm đúng hết bằng 10', 'P0', 'BVA', 'BR', '3 câu, mỗi câu 3,3 điểm', [
  'Lưu bài 3 câu trên ứng dụng => Tiêu đề ghi «mỗi câu 3,3 điểm»',
  'DAN_A làm đúng cả 3 => Điểm hiển thị 10; 9,9 là [PENDING D-31] ghi nhận, không chấm, ghi kèm kết quả Đạt/Chưa đạt khi ngưỡng 10'], { d: true, pre: ['DAN_A đã ghi danh, bài đã mở làm'] });
c('Thêm hoặc xoá câu thì điểm mỗi câu tính lại', 'P1', 'BVA', 'OC', '3 → 4 → 2 câu', [
  'Thêm đủ 3 câu (A, B, C) => Form có đúng 3 câu A, B, C',
  'Bấm «Thêm câu hỏi» => 4 câu, «mỗi câu 2,5 điểm»',
  'Xoá 2 câu => 2 câu, «mỗi câu 5 điểm»'], { d: true });
c('Đổi điều kiện ở lớp có ảnh hưởng điều kiện khoá không', 'P1', 'DT', 'CM', 'Khoá 8 buổi/5 điểm; lớp đổi điểm thành 6', [
  'Mở màn ở lớp => Điều kiện điền sẵn đúng theo khoá',
  'Đổi điểm thành 6, lưu, mở khoá và lớp khác => [PENDING Q-EL-173] ghi nhận, không chấm: lớp được đổi điều kiện của khoá hay không'], { d: true, pre: ['Khoá có 2 lớp'] });
c('Soạn bài kiểm tra ở lớp trái câu soạn ở khoá học', 'P2', 'DT', 'BR', '', [
  'Soạn và lưu bài ở lớp A => [PENDING Q-EL-173] ghi nhận, không chấm: màn Tạo soạn theo lớp, màn Xem ghi «được soạn ở khoá học, lớp chỉ xem»',
  'Mở bài kiểm tra ở lớp B cùng khoá => Ghi nhận bài có dùng chung không, không chấm'], { d: true, pre: ['Khoá có lớp A, B'] });
G('ST', 'Lưu');
c('Không lưu được bài khi bỏ trống Tên bài', 'P1', 'EG', 'VA', 'Tên trống', [
  'Xóa tên bài, bấm «Lưu bài kiểm tra» => Không lưu; báo tại ô tên'], { d: true });
c('Không lưu được bài trên ứng dụng khi 0 câu hỏi', 'P1', 'BVA', 'VA', '0 câu', [
  'Xoá hết câu hỏi => Còn 0 câu, không chia cho 0',
  'Bấm «Lưu bài kiểm tra» => Không lưu, báo cần câu hỏi'], { d: true });
c('Lưu nháp bài kiểm tra thì học viên không thấy', 'P1', 'ST', 'PM', 'Tên {T}', [
  'Soạn bài, bấm «Lưu nháp» => Lưu nháp',
  'DAN_A mở lớp => Không thấy và không làm được bài {T}'], { d: true, pre: ['DAN_A đã ghi danh'] });
c('Sửa bài sau khi đã có người làm bị chặn hoặc cảnh báo', 'P1', 'ST', 'BR', 'DAN_A đã nộp', [
  'DAN_A làm và nộp bài => Có điểm',
  'BGD_A đổi đáp án đúng 1 câu, lưu => Bị chặn hoặc cảnh báo',
  'Xem điểm DAN_A => Không đổi im lặng'], { d: true, pre: ['Bài đã lưu chính thức, DAN_A đã ghi danh'] });

M('Xem bài kiểm tra', 'MB-TT-KiemTra-Xem.dc.html', 'Đăng nhập app cán bộ bằng CB_A', 'Lớp {T} có bài kiểm tra 3 câu đã lưu');
G('AUTHZ', 'Chỉ đọc');
c('Màn xem không sửa được câu hỏi, điều kiện bằng UI và deep link', 'P1', 'AUTHZ', 'PM', 'Liên kết màn soạn bài kiểm tra', [
  'Mở màn xem, chạm từng câu, đáp án => Không sửa được; có «Bài kiểm tra được soạn ở khoá học, lớp chỉ xem, không sửa được.»',
  'Mở liên kết sâu tới màn soạn bằng cùng tài khoản => Bị chặn hoặc chỉ đọc; không lưu được'], { d: true });
c('Nội dung xem khớp bài đã soạn', 'P2', 'CL', 'CM', '', [
  'Mở màn xem => Tên, hình thức, thời gian, ngày, số câu, câu hỏi và «Đáp án đúng» khớp bài đã soạn'], { d: true });
c('Xem kết quả học tập mở đúng lớp', 'P2', 'EP', 'PO', '', [
  'Bấm «Xem kết quả học tập» => Mở kết quả của lớp {T}, đúng danh sách học viên lớp đó'], { d: true });

// ───────── KHẢO SÁT ─────────
S('UITKS', 'UIT - Khảo sát');
M('Danh sách khảo sát', 'MB-TT-KhaoSat.dc.html', BGD);
G('DT', 'Lọc và trạng thái');
c('Tab trạng thái kết hợp ô tìm', 'P2', 'DT', 'CB', 'Đợt {T} nháp và đang mở', [
  'Gõ {T} ở tab «Đang mở» => Chỉ đợt đang mở khớp tên',
  'Sang tab «Nháp» => Chỉ đợt nháp khớp; tab «Đã đóng» hiện «Không có khảo sát phù hợp»'], { d: true, pre: ['Tạo 1 đợt nháp và 1 đợt đang mở tên {T}'] });
c('Thẻ mở đúng màn theo tab', 'P1', 'DT', 'PO', 'Đang mở; Nháp; Đã đóng', [
  'Chạm thẻ đang mở => Màn chi tiết đợt, đúng tên',
  'Chạm thẻ nháp => Màn soạn, giữ nội dung nháp',
  'Chạm thẻ đã đóng => Màn kết quả'], { d: true, pre: ['Có đủ 3 đợt {T} ở 3 trạng thái'] });
c('Đợt quá ngày đóng tự sang Đã đóng', 'P1', 'BVA', 'ST', 'Ngày đóng = hôm nay; xem lại ngày mai', [
  'Mở đợt đóng hôm nay => Còn ở «Đang mở» trong ngày',
  'Ngày hôm sau mở lại danh sách => Đợt nằm ở «Đã đóng»; người dân không gửi được phiếu'], { d: true });

M('Chi tiết đợt đang mở', 'MB-TT-KhaoSat-ChiTiet.dc.html', BGD, 'Đợt {T} đang mở, đơn vị trả lời Mỗi hộ, có 1 phiếu DAN_A gửi trên app và 1 phiếu THON_A nhập hộ');
G('CL', 'Số liệu');
c('Số phiếu bằng điện thoại cộng nhập hộ, tổng thôn bằng tổng phiếu', 'P1', 'CL', 'OC', '1 + 1 phiếu', [
  'Mở chi tiết đợt => Phiếu 2; Qua điện thoại 1; Cán bộ nhập hộ 1',
  'Cộng «Kết quả theo thôn» => Bằng 2'], { d: true });
c('Đơn vị phần trăm đúng theo hộ hay người', 'P1', 'DT', 'BR', 'Đợt Mỗi hộ 1 phiếu', [
  'Đọc % và nhãn => Design ghi «Học viên đã làm» trong đợt tính theo hộ',
  'Tính lại theo mẫu số hộ => [PENDING Q-EL-167] ghi nhận, không chấm mẫu số; nhãn lệch đơn vị thì ghi nhận'], { d: true });
G('ST', 'Gia hạn và đóng');
c('Đóng khảo sát phải xác nhận, sau đóng dân và thôn không gửi được', 'P0', 'ST', 'ST', 'DAN_B, THON_A', [
  'Bấm «Đóng khảo sát» => Có xác nhận (đóng ngay là Failed)',
  'Xác nhận => Đợt sang «Đã đóng»',
  'DAN_B mở khảo sát và gửi => Không gửi được',
  'THON_A thử nhập hộ => Không lưu được; số phiếu vẫn 2'], { d: true });
c('Gia hạn ngày mới phải sau ngày đóng hiện tại', 'P1', 'BVA', 'VA', 'Ngày đóng hiện tại D; thử D − 1, D, D + 1', [
  'Bấm «Gia hạn», chọn D − 1 => Không chọn được hoặc báo lỗi',
  'Chọn D => Không chấp nhận là gia hạn; ghi thông báo',
  'Chọn D + 1, lưu => Ngày đóng đổi thành D + 1'], { d: true });
c('Gửi phiếu đúng lúc đợt vừa đóng', 'P1', 'CB', 'EH', 'DAN_B đang điền, BGD_A đóng', [
  'DAN_B mở phiếu và điền => Chưa gửi',
  'BGD_A đóng đợt => Đã đóng',
  'DAN_B bấm gửi => Bị từ chối có thông báo; số phiếu không tăng'], { d: true });

M('Kết quả khảo sát', 'MB-TT-KhaoSat-KetQua.dc.html', BGD, 'Đợt {T} đã đóng, 3 phiếu từ 2 thôn, đủ 4 câu (1 chọn nhiều, 1 góp ý)');
G('CL', 'Số liệu');
c('Tạo, mở, xem kết quả, xuất Excel thì số liệu khớp phiếu', 'P0', 'ST', 'HP', '4 câu; DAN_A, DAN_B gửi phiếu', [
  'Tạo đợt {T} và bấm «Mở khảo sát» => Đợt ở «Đang mở»',
  'DAN_A, DAN_B (khác hộ) gửi phiếu => Phiếu thu 2',
  'BGD_A đóng đợt, mở kết quả => Số chọn từng đáp án đúng theo 2 phiếu',
  'Bấm «Xuất Excel» => Tệp có 2 phiếu và số khớp màn'], { d: true });
c('Tổng phiếu theo thôn bằng tổng phiếu', 'P0', 'CL', 'OC', '3 phiếu (design mẫu lệch 340 so với 412)', [
  'Đọc «Phiếu đã thu» => 3',
  'Cộng số theo thôn => Bằng 3'], { d: true });
c('Tỉ lệ mỗi câu đúng mẫu số, câu chọn nhiều được quá 100%', 'P1', 'CL', 'BR', '3 phiếu, mỗi phiếu chọn 2 đáp án', [
  'Xem câu chọn một => Tổng số phiếu các đáp án = số người trả lời',
  'Xem câu chọn nhiều => Tổng lượt 6; thanh mỗi đáp án theo 3 phiếu, tổng tỉ lệ được vượt 100%'], { d: true });
c('Đợt không có phiếu', 'P2', 'BVA', 'BD', '0 phiếu', [
  'Đóng đợt chưa ai trả lời, mở kết quả => Phiếu 0, 0%; không NaN, không lỗi'], { d: true, pre: ['Thêm đợt {T} 0 phiếu'] });
G('EP', 'Thao tác');
c('Xem tất cả góp ý đủ số và không lộ danh tính ngoài phạm vi', 'P1', 'CL', 'PM', '4 góp ý', [
  'Đọc «Xem tất cả N góp ý», bấm => Liệt kê đủ N',
  'Đọc từng dòng => Chỉ nội dung, thôn, ngày; không SĐT, CCCD (D-33 Q-EL-127 ẩn danh)'], { d: true, pre: ['4 phiếu có góp ý'] });
c('Excel kết quả khảo sát khớp màn', 'P1', 'CL', 'OC', '', [
  'Bấm «Xuất Excel» => Tải được tệp .xlsx',
  'Đối chiếu => Số phiếu, từng đáp án, góp ý, thôn khớp màn; chữ có dấu; chép danh sách cột, không chấm danh sách cột (D-31)'], { d: true });
c('Dùng lại câu hỏi tạo nháp mới, không đổi đợt cũ', 'P1', 'ST', 'CM', '', [
  'Bấm «Dùng lại câu hỏi» => Mở bản nháp mới đủ 4 câu, loại và lựa chọn; chưa có phiếu',
  'Sửa một câu, «Lưu nháp», mở lại đợt cũ => Đợt cũ giữ nguyên câu hỏi và số liệu'], { d: true });

M('Tạo đợt khảo sát', 'MB-TT-KhaoSat-Tao.dc.html', BGD, 'Mở «Tạo đợt khảo sát», tên đợt {T}');
G('EP', 'Câu hỏi');
c('Bốn loại câu hỏi hiển thị đúng ở người dân', 'P1', 'EP', 'CM', 'Chọn một, Chọn nhiều, Đánh giá, Trả lời ngắn', [
  'Thêm 4 câu 4 loại, mở khảo sát => Mở được',
  'DAN_A mở phiếu => Chọn một: 1 đáp án; Chọn nhiều: nhiều; Đánh giá: 1–5 sao; Trả lời ngắn: ô nhập'], { d: true });
c('Đổi loại câu khi đã nhập lựa chọn thì cảnh báo mất dữ liệu', 'P1', 'ST', 'EH', 'Chọn nhiều → Trả lời ngắn', [
  'Nhập 3 lựa chọn, tìm cách đổi loại => Ghi nhận có đổi loại được không',
  'Đổi sang «Trả lời ngắn» => Có cảnh báo; huỷ thì 3 lựa chọn còn'], { d: true });
c('Chuyển câu lên đổi đúng thứ tự, câu đầu không chuyển lên', 'P2', 'BVA', 'PO', '3 câu A, B, C', [
  'Thêm đủ 3 câu (A, B, C) => Form có đúng 3 câu A, B, C',
  'Bấm «Chuyển câu 3 lên» => Thứ tự A, C, B; đánh số lại 1–3',
  'Xem câu 1 => Không có hoặc mờ nút chuyển lên',
  'Rời form, chọn không lưu; tìm tên đợt => 0 dòng']);
c('Số lựa chọn tối đa chặn trong 1 đến 5 và không vượt số lựa chọn', 'P1', 'BVA', 'BD', '3 lựa chọn; rồi 6 lựa chọn', [
  'Câu chọn nhiều 3 lựa chọn, bấm + liên tục => Không vượt 3',
  'Thêm đủ 6 lựa chọn, bấm + liên tục => Dừng ở 5',
  'Bấm − liên tục => Dừng ở 1',
  'Rời form, chọn không lưu; tìm tên đợt => 0 dòng']);
c('Câu chọn có dưới 2 lựa chọn thì không mở được đợt', 'P1', 'BVA', 'VA', '1 lựa chọn', [
  'Câu chọn một còn 1 lựa chọn, bấm «Mở khảo sát» => Không mở; báo tại câu'], { d: true });
c('Lựa chọn trống hoặc trùng không được mở đợt', 'P1', 'EG', 'VA', 'Một lựa chọn trống; hai lựa chọn giống nhau', [
  'Để 1 lựa chọn trống, bấm «Mở khảo sát» => Báo lỗi hoặc tự bỏ lựa chọn trống, ghi cách xử lý',
  'Nhập 2 lựa chọn trùng chữ, bấm «Mở khảo sát» => Không mở, hoặc ghi nhận nếu cho phép; sàn: thống kê hai lựa chọn không lẫn'], { d: true });
G('ST', 'Mở đợt');
c('Mở khảo sát có xác nhận vì sau đó không sửa được câu hỏi', 'P0', 'ST', 'ST', 'Đợt đủ dữ liệu', [
  'Bấm «Mở khảo sát» => Có xác nhận nêu không sửa được câu hỏi',
  'Huỷ => Còn là nháp',
  'Mở và xác nhận, mở lại đợt => «Đang mở»; không sửa được câu hỏi, chỉ gia hạn'], { d: true });
for (const [f, d] of [['Tên đợt', 'Tên trống'], ['Ngày mở', 'Ngày mở trống'], ['Ngày đóng', 'Ngày đóng trống'], ['Phạm vi', 'Không chọn thôn nào']]) {
  c(`Không mở được đợt khi thiếu ${f}`, 'P1', 'EG', 'VA', d, [
    `Điền đủ trừ «${f}» => Trường trống; không cho để trống thì ghi nhận`,
    'Bấm «Mở khảo sát» => Không mở; báo tại trường'], { d: true });
}
c('Không mở được đợt 0 câu hỏi', 'P1', 'BVA', 'VA', '0 câu', [
  'Xoá hết câu hỏi, bấm «Mở khảo sát» => Không mở; báo cần câu hỏi'], { d: true });
c('Ngày mở tương lai thì chưa nhận phiếu', 'P1', 'BVA', 'BR', 'Ngày mở = D + 1', [
  'Mở đợt với ngày mở ngày mai => Lưu được',
  'DAN_A tìm và gửi phiếu hôm nay => Không thấy hoặc không gửi được',
  'Ngày mai DAN_A gửi (đối chứng) => Gửi được'], { d: true });
c('Mỗi hộ 1 phiếu: ghi nhận khi người thứ hai cùng hộ gửi', 'P1', 'DT', 'BR', 'DAN_A, DAN_B cùng hộ', [
  'DAN_A gửi phiếu => Phiếu 1',
  'DAN_B cùng hộ gửi => [PENDING Q-EL-167] ghi nhận bị chặn / ghi đè / thêm phiếu, không chấm (D-31 Q-EL-72). Vẫn chấm: không lỗi máy chủ; số phiếu tổng hợp bằng số phiếu hệ thống đang lưu.'], { d: true, pre: ['Xác định được hai tài khoản cùng hộ; không có cách xác định thì Blocked, ghi nhận'] });
c('Hai lựa chọn thông báo dân và giao thôn nhập hộ có tác dụng đúng', 'P1', 'DT', 'CM', 'Đợt 1 bật cả hai; đợt 2 tắt cả hai', [
  'Mở đợt 1 => DAN_A nhận thông báo; THON_A thấy việc nhập hộ',
  'Mở đợt 2 => DAN_A không nhận thông báo đợt 2; THON_A không được giao đợt 2'], { d: true });
c('Lưu nháp rồi mở lại giữ đủ nội dung', 'P2', 'ST', 'PO', 'Đủ thông tin chung và 4 câu', [
  'Bấm «Lưu nháp» => Đợt ở tab «Nháp»',
  'Mở lại => Tên, lời giới thiệu, ngày, đơn vị, phạm vi, câu hỏi, giới hạn, bắt buộc, 2 ô gửi giữ nguyên'], { d: true });

// ───────── BÙ PHỦ ─────────
S('UITAU', 'UIT - Bù phủ toàn app');
M('Phân quyền ngoài giao diện', 'MB-TT-*.dc.html', 'Công cụ bắt/gửi lại request; tài khoản theo alias (Q-EL-01)');
const SEC = { d: true, sec: true };
G('AUTHZ', 'API và liên kết sâu');
c('Gọi API ghi khoá, lớp, lịch bằng vai không được phép bị từ chối', 'P0', 'AUTHZ', 'PM', 'Token THON_A, DAN_A', [
  'BGD_A tạo, sửa lớp và buổi {T}, lưu request mẫu => Có 3 request (khoá, lớp, lịch)',
  'Phát lại bằng token THON_A rồi DAN_A => Đều 4xx, không 2xx',
  'BGD_A đọc lại => Dữ liệu không đổi (lịch do thôn sửa chỉ được ở trạng thái chờ duyệt, D-23)'], SEC);
c('Gọi API đọc hồ sơ và số điện thoại ngoài phạm vi bị từ chối', 'P0', 'AUTHZ', 'PM', 'Token DAN_A, GV_A', [
  'BGD_A mở hồ sơ {T}, lưu request đọc => Có request mẫu',
  'Phát lại bằng DAN_A, GV_A ngoài lớp => 4xx, hoặc 2xx không chứa SĐT/CCCD; 2xx rỗng thì ghi thân, chờ QA'], SEC);
c('Đổi ID lớp, học viên, khảo sát của Trung tâm khác trên liên kết sâu bị chặn', 'P0', 'AUTHZ', 'PM', 'ID do tài khoản Trung tâm khác tạo', [
  'Tài khoản Trung tâm 2 tạo lớp, hồ sơ, đợt {T}, ghi 3 ID => Có ID',
  'BGD_A (Trung tâm 1) mở liên kết sâu với từng ID => Không hiện dữ liệu; báo không có quyền/không tìm thấy'], { ...SEC, pre: ['Có tài khoản Trung tâm thứ hai; không có thì Blocked'] });
c('Cán bộ gọi API gộp hồ sơ, cấp thẻ, cấp chứng nhận, khóa bị từ chối theo quyền', 'P0', 'AUTHZ', 'PM', 'Token CB_A', [
  'BGD_A thực hiện 4 thao tác trên dữ liệu {T}, lưu request => Có 4 mẫu',
  'Tạo dữ liệu {T} mới tương tự, phát lại bằng token CB_A => Gộp, cấp thẻ, cấp chứng nhận, khóa lớp thường đều 4xx (D-33 Q-EL-45, Q-EL-68; D-20 riêng khóa lớp liên xã cán bộ được)',
  'BGD_A đọc lại => Không đổi'], SEC);
c('Liên kết tài liệu, ảnh minh chứng, PDF thẻ mở khi chưa đăng nhập', 'P1', 'AUTHZ', 'PM', '3 liên kết tệp của dữ liệu {T}', [
  'Chép liên kết tài liệu nội bộ, ảnh minh chứng, PDF thẻ => Có 3 liên kết',
  'Mở ở cửa sổ ẩn danh => Không trả nội dung tệp (D-33 Q-EL-105)'], SEC);
G('EG', 'Tải tệp');
c('Tệp thực thi đổi đuôi bị từ chối ở ảnh bìa, tài liệu, ảnh minh chứng', 'P0', 'EG', 'NG', 'Tệp exe đổi đuôi .jpg, .pdf', [
  'Tải tệp đổi đuôi lên ảnh bìa khoá {T} => Bị từ chối (D-29)',
  'Tải lên tài liệu học tập => Bị từ chối',
  'Tải lên ảnh minh chứng => Bị từ chối; không tệp nào được lưu'], SEC);
c('Tên tệp chứa script hoặc đường dẫn được xử lý an toàn', 'P1', 'EG', 'NG', 'Tên chứa <img onerror> và ../', [
  'Tải tệp có tên theo test data => Từ chối hoặc đổi tên an toàn',
  'Mở màn danh sách tài liệu => Tên hiện dạng chữ, không chạy mã, tệp không ghi ra ngoài thư mục'], SEC);
c('Công thức trong tên học viên không chạy khi mở Excel xuất', 'P1', 'EG', 'NG', 'Họ tên bắt đầu «=1+1»', [
  'Tạo học viên tên =1+1 kèm {T}, ghi danh => Lưu được hoặc bị chặn',
  'Xuất Excel kết quả, mở tệp => Ô hiện nguyên chuỗi, không thành 2'], SEC);
M('Phiên và dữ liệu offline', 'MB-TT-DiemDanh-Offline.dc.html; MB-TT-*.dc.html', 'Tài khoản cán bộ test riêng, được phép khoá và thu hồi quyền');
G('ST', 'Phiên');
c('Thu hồi quyền khi app đang mở thì request kế bị từ chối', 'P0', 'ST', 'PM', 'Thu hồi phân công CB_A', [
  'CB_A mở điểm danh lớp {T} => Vào được',
  'BGD_A thu hồi phân công => Thu hồi xong',
  'CB_A đánh dấu 1 người => Bị từ chối; phiếu không đổi'], { d: true });
c('Đăng xuất khi còn lượt chờ offline không mất im lặng và xoá dữ liệu học viên', 'P0', 'ST', 'EH', '1 lượt chờ', [
  'Bật máy bay, đánh dấu 1 người => 1 lượt chờ',
  'Bấm đăng xuất => Cảnh báo còn lượt chưa đồng bộ; huỷ thì lượt còn',
  'Bật mạng, chờ đồng bộ, đăng xuất, đăng nhập tài khoản khác => Không còn dữ liệu học viên của tài khoản trước'], { d: true });
c('Hết phiên khi đang nhập form thì đăng nhập lại không mất dữ liệu', 'P1', 'ST', 'EH', 'Form thêm học viên', [
  'Nhập dở hồ sơ {T}, để tới khi phiên hết hạn hoặc bị thu phiên từ quản trị => Phiên hết hiệu lực',
  'Bấm «Lưu học viên», đăng nhập lại => Dữ liệu đã nhập còn hoặc được báo rõ; không lưu trùng'], { d: true });
M('Rà soát heuristic toàn app', 'MB-TT-*.dc.html', 'Đăng nhập app cán bộ bằng BGD_A');
G('CL', 'Thao tác và điều hướng');
c('Mọi thao tác không đảo ngược đều có xác nhận', 'P1', 'CL', 'EH', 'Gỡ tài liệu, xoá ảnh, kết thúc lớp, từ chối, gộp, cấp chứng nhận, đóng khảo sát, mở khảo sát', [
  'Với dữ liệu {T}, bấm lần lượt 8 thao tác rồi huỷ => Mỗi thao tác có hộp xác nhận; liệt kê thao tác thiếu',
  'Tải lại các màn => Huỷ thì không gì thay đổi'], { d: true });
c('Đóng quản lý trung tâm có ở mọi màn', 'P2', 'CL', 'OC', 'Gồm màn kết quả Nhập Excel (design thiếu)', [
  'Mở lần lượt các màn quản lý trung tâm => Màn nào cũng có «Đóng quản lý trung tâm» hoặc lối về tương đương; liệt kê màn thiếu']);
c('Nút quay lại về đúng màn trước', 'P2', 'ST', 'PO', 'Chuỗi Quản lý → Khoá → Chi tiết khoá → Lớp → Buổi → Điểm danh', [
  'Đi theo chuỗi test data => Mỗi màn mở đúng',
  'Bấm quay lại từng bước => Về đúng thứ tự ngược, không nhảy về Quản lý']);
c('Mở liên kết sâu từng màn khi chưa đăng nhập thì về đăng nhập', 'P1', 'AUTHZ', 'PM', 'Liên kết 23 màn', [
  'Đăng xuất, mở lần lượt liên kết từng màn => Về màn đăng nhập, không lộ dữ liệu trước khi chuyển']);
