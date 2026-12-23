// Màn 15–27, khung chung, bù phủ (blueprint §6, §7) và checklist chung app (UIM)
import { S, T, PD, PQ, APP, DON, OTP, TK, DN, LOP, GD } from './mbdan-lib.mjs';

// ───────── CÁ NHÂN, TÀI KHOẢN ─────────
S('UIDCN', 'MB-XacThucSDT › [ST] Xác thực số điện thoại', 'MB-XacThucSDT', [APP, OTP, 'Tài khoản thử «QA-AUTOTEST {id} <RUN_ID>» chưa có số điện thoại (quản trị tạo); không tạo được → Blocked']);
T('Liên kết số mới và quay về Cá nhân hết cảnh báo', 'P1 ST HP', ['Mở màn xác thực, nhập số thử chưa dùng, bấm «Nhận mã xác nhận»', `Nhập mã, xác nhận => Số được gắn, về Cá nhân, hết cảnh báo «Tài khoản chưa có số điện thoại»; ${PQ('Q-EL-166', 'đích quay về')}`]);
T('Số đã gắn tài khoản khác không gắn được', 'P0 EP PER', ['Nhập số của DAN_A, bấm «Nhận mã xác nhận» => Bị từ chối (ở bước này hoặc sau nhập mã), có thông báo', 'Đăng nhập OTP số đó => Vẫn vào tài khoản DAN_A'], { pre: [TK] });
T('Sau xác thực đăng nhập được bằng OTP số vừa gắn', 'P1 ST CRO', ['Gắn số thử mới', 'Đăng xuất, đăng nhập bằng OTP số đó => Vào đúng tài khoản vừa gắn']);
T('Lối vào màn từ cảnh báo trên Cá nhân cán bộ', 'P2 ST STA', [`Đăng nhập, mở Cá nhân => ${PQ('Q-EL-166', 'có cảnh báo + nút «Xác thực số điện thoại» không (design đang ẩn)')}`]);
T('Bỏ giữa chừng thì số chưa được gắn', 'P2 ST NEG', ['Nhập số, nhận mã, bấm Quay lại không xác nhận', 'Thử đăng nhập OTP bằng số đó => Không vào được tài khoản này; Cá nhân vẫn chưa có số']);

S('UIDCN', 'MB-CaNhan › [ST] Cá nhân người dân', 'MB-CaNhan', [APP, TK, DN]);
T('Đầu trang hiện đúng tên, số che, đơn vị', 'P1 ST HP', ['Mở Cá nhân => Đúng họ tên DAN_A, số dạng «09xx *** xxx», đúng đơn vị; chữ cái avatar theo tên']);
T('Số «Đang học · Đã đăng ký» và huy hiệu khớp màn Khóa học của tôi', 'P1 CL CRO', ['Đọc số ở mục «Khóa học của tôi» => 1 đang học, 1 đã đăng ký; huy hiệu khớp', 'Mở mục => Số lớp trong màn đích khớp; ghi nhận lớp chưa khai giảng có tính «đang tham gia» không'], { pre: ['Ghi danh DAN_A vào 1 lớp đang học và 1 lớp chưa khai giảng, tên «QA-AUTOTEST {id} <RUN_ID>»'] });
T('Số chứng nhận khớp dữ liệu', 'P1 CL CRO', ['Đọc số ở «Chứng nhận đã đạt» => Bằng số chứng nhận đã cấp cho DAN_A (tài khoản mới = 0 hoặc không huy hiệu)']);
T('«Chứng nhận đã đạt» mở đúng đích', 'P2 ST STA', [`Bấm => Mở danh sách chứng nhận của DAN_A; ${PQ('Q-EL-169', 'chưa có design')}`]);
T('«Thông tin cá nhân» mở đúng đích', 'P2 ST STA', [`Bấm => Mở thông tin của DAN_A; ${PQ('Q-EL-169', 'chưa có design')}`]);
T('«Cỡ chữ và hiển thị», «Trợ giúp» mở đúng đích', 'P2 ST STA', [`Bấm «Cỡ chữ và hiển thị», quay lại, bấm «Trợ giúp» => Mỗi mục mở đúng màn, quay lại được; ${PQ('Q-EL-169', 'chưa có design')}`]);
T('Có lối yêu cầu xem / sửa / xóa dữ liệu cá nhân', 'P1 ST BR', ['Tìm trong Cá nhân và Thông tin cá nhân => Có lối gửi yêu cầu (STT 156, D-33 Q-EL-73); design không có → Spec mismatch'], { ref: 'STT 156' });
T('Người dân không thấy thẻ «Quản lý trung tâm»', 'P0 ST PER', ['Mở Cá nhân bằng DAN_A => Không có «Quản lý trung tâm»', 'Đăng xuất, đăng nhập CB_A => Có thẻ (đối chứng)'], { pre: ['Có CB_A để đối chứng; thiếu → Blocked'] });
T('«Đăng xuất»: ghi nhận xác nhận và về Chào mừng', 'P2 ST STA', ['Bấm «Đăng xuất» => Ghi nhận có hỏi xác nhận không; sau đó về Chào mừng']);
T('Sau đăng xuất Back không xem lại được dữ liệu', 'P0 ST PER', ['Đăng xuất', 'Bấm Back hệ thống, mở lại app từ đa nhiệm => Không hiện Cá nhân / lớp / lịch của DAN_A']);
T('Tên rất dài không làm vỡ đầu trang', 'P3 EG BOU', ['Mở Cá nhân => Tên xuống dòng hoặc cắt «…», không đè số và nút loa'], { pre: ['DAN_A đặt họ tên «QA-AUTOTEST {id} <RUN_ID> Nguyễn Thị Hoàng Phương Thảo Bảo Ngọc Quỳnh Anh»'] });

S('UIDCN', 'MB-CaNhan-CanBo › [DT] Cá nhân cán bộ', 'MB-CaNhan-CanBo', [APP]);
T('Cán bộ Trung tâm thấy tên đăng nhập, đơn vị, thẻ quản lý và vào được', 'P0 ST HP', ['Đăng nhập CB_A, mở Cá nhân => Dòng phụ là tên đăng nhập; đúng đơn vị; có thẻ «Quản lý trung tâm»', 'Bấm thẻ => Vào phần quản lý của đúng Trung tâm']);
for (const [vai, a] of [['BGD_A', 'Thẻ mở phần quản lý Trung tâm'], ['THON_A', 'Chỉ vào phạm vi thôn hoặc không có thẻ'], ['XA_A / SO_A', 'Vào phần của xã / Sở, không phải quản lý lớp của Trung tâm']]) {
  T(`Thẻ quản lý theo vai ${vai}`, 'P1 DT PER', [`Đăng nhập ${vai}, mở Cá nhân, bấm thẻ nếu có => ${a}; ${PQ('Q-EL-37', 'phạm vi chính xác theo vai')}`], { pre: [`Có tài khoản ${vai}; thiếu → Blocked (Q-EL-01)`], ref: 'D-23' });
}
T('Cán bộ chưa có SĐT thấy cảnh báo và nút xác thực', 'P1 DT POS', [`Mở Cá nhân => ${PQ('Q-EL-166', 'cảnh báo «Tài khoản chưa có số điện thoại» + «Xác thực số điện thoại» (design đang ẩn)')}`], { pre: ['Tài khoản cán bộ chưa có số; không có → Blocked'] });
T('Cán bộ đã có SĐT không thấy cảnh báo', 'P2 DT NEG', ['Đăng nhập tài khoản cán bộ đã có số, mở Cá nhân => Không có cảnh báo chưa có số']);
T('Mục Học tập của cán bộ chỉ ra dữ liệu học của chính họ', 'P2 ST PER', ['Mở «Khóa học của tôi», «Lịch sử học tập» bằng CB_A => Chỉ lớp CB_A là học viên; không liệt kê lớp CB_A quản lý']);
T('Đăng xuất cán bộ rồi đăng nhập dân: không còn thẻ quản lý', 'P0 ST PER', ['Đăng nhập CB_A, đăng xuất', 'Đăng nhập DAN_A, mở Cá nhân, Trang chủ => Không còn thẻ «Quản lý trung tâm», không còn dữ liệu CB_A'], { pre: [TK] });

S('UIDCN', 'MB-DoiTaiKhoan › [ST] Đổi tài khoản', 'MB-DoiTaiKhoan', [APP, OTP, TK, 'DAN_B: tài khoản thử thứ hai «QA-AUTOTEST {id} <RUN_ID> DAN_B», khác lớp với DAN_A', 'Máy đang đăng nhập DAN_A']);
T('Thêm tài khoản thứ hai, danh sách có 2 và đúng «Đang dùng»', 'P0 ST HP', ['Cá nhân > «Đổi tài khoản» > «Thêm tài khoản», đăng nhập DAN_B', 'Mở lại «Đổi tài khoản» => Có DAN_A và DAN_B; «Đang dùng» ở DAN_B']);
const HAI = 'Đã thêm DAN_B; DAN_A và DAN_B ghi danh hai lớp khác nhau';
T('Chạm tài khoản khác chuyển ngay, toast đúng tên', 'P0 ST STA', ['Chạm DAN_A => Toast «Đã chuyển sang <tên DAN_A>», «Đang dùng» ở DAN_A, không phải nhập lại'], { pre: [HAI] });
T('Sau khi chuyển, Trang chủ / Lịch / Lớp không sót dữ liệu người trước', 'P0 ST PER', ['Chuyển sang DAN_A, mở Trang chủ, Lịch học, Khóa học của tôi => Chỉ lớp, lịch, khảo sát của DAN_A', 'Chuyển sang DAN_B, mở lại => Chỉ của DAN_B'], { pre: [HAI] });
T('«Về trang chủ» sau khi chuyển đưa đúng màn theo vai', 'P1 ST STA', ['Chuyển sang CB_A, bấm «Về trang chủ» => Trang của cán bộ', 'Chuyển sang DAN_A, bấm «Về trang chủ» => Trang chủ người dân, không có mục quản lý'], { pre: ['Đã thêm CB_A vào máy'] });
T('Tài khoản hết ghi nhớ phải nhập mã lại', 'P1 ST STA', [`Chạm tài khoản đã hết ghi nhớ => Yêu cầu nhập mã; không vào thẳng. ${PQ('Q-EL-165', 'thời hạn ghi nhớ (câu «30 ngày» bị ẩn)')}`], { pre: ['Có tài khoản hết ghi nhớ (Dev thu hồi phiên); không dựng được → Blocked'] });
T('«Tùy chọn» gỡ được tài khoản không đang dùng', 'P1 ST STA', ['Bấm «Tùy chọn cho tài khoản DAN_B», chọn gỡ => DAN_B mất khỏi danh sách; DAN_A vẫn đang dùng', `Thêm lại DAN_B => Phải đăng nhập lại. ${PQ('Q-EL-165', 'nội dung «Tùy chọn»')}`], { pre: [HAI] });
T('Gỡ tài khoản đang dùng', 'P1 ST STA', [`Gỡ tài khoản «Đang dùng» => ${PQ('Q-EL-165', 'chuyển sang tài khoản nào hoặc về Chào mừng')}; không còn xem được dữ liệu tài khoản đã gỡ`], { pre: [HAI] });
T('Đăng xuất khi có nhiều tài khoản', 'P0 ST STA', [`Cá nhân > «Đăng xuất» => ${PQ('Q-EL-165', 'thoát tài khoản đang dùng hay tất cả')}`, 'Mở lại app => Không xem được dữ liệu tài khoản đã đăng xuất'], { pre: [HAI] });
T('Tài khoản bị khóa không chuyển vào được', 'P0 ST PER', ['Chuyển sang DAN_A', 'Quản trị khóa DAN_B', 'Chạm DAN_B => Không vào được, có báo; vẫn ở DAN_A'], { pre: [HAI, 'Có quyền khóa tài khoản (QTHT_A); thiếu → Blocked'] });
T('Số điện thoại luôn che trong danh sách', 'P1 CL PER', ['Mở «Đổi tài khoản» => Mọi số dạng «09xx *** xxx»; không có chỗ nào hiện đủ số'], { pre: [HAI] });

// ───────── LỚP CỦA TÔI, BÀI HỌC ─────────
S('UIDHT', 'MB-KhoaHocCuaToi › [ST] Khóa học của tôi', 'MB-KhoaHocCuaToi', [APP, TK, DN]);
const L3 = 'Ghi danh DAN_A 3 lớp Trực tiếp, Trực tuyến, Video «QA-AUTOTEST {id} <RUN_ID>»';
T('Chỉ hiện lớp mình đang học, số đếm khớp số thẻ', 'P1 ST HP', ['Mở «Khóa học của tôi» => Đúng 3 lớp vừa ghi danh, «3 khóa học đang tham gia»; không có lớp người khác', `Đối chiếu từ ngữ => ${PD('D-16', 'gọi «khóa học» cho danh sách lớp', 'D-16 tách Chương trình → Khóa học → Lớp')}`], { pre: [L3], ref: 'D-16' });
T('Tiến độ 0%: chữ, thanh và x/y khớp', 'P2 BVA BOU', ['Mở màn khi chưa học => «0/n», 0%, thanh trống'], { pre: [L3] });
T('Tiến độ 1/3 làm tròn nhất quán', 'P2 BVA BOU', ['Học 1 trong 3 bài => «1/3», 33% (làm tròn), thanh khoảng một phần ba; cùng giá trị ở màn chi tiết'], { pre: ['Lớp video «QA-AUTOTEST {id} <RUN_ID>» 3 bài, ghi danh DAN_A'] });
T('Tiến độ 100%', 'P2 BVA BOU', ['Xem hết 2/2 bài => «2/2», 100%, thanh đầy; không quá 100%'], { pre: ['Lớp video «QA-AUTOTEST {id} <RUN_ID>» 2 bài, ghi danh DAN_A'] });
T('Thẻ theo hình thức dùng đúng đơn vị và dòng phụ', 'P2 DT OUT', ['Đọc 3 thẻ => Trực tiếp/trực tuyến «Đã học x/y buổi» + «Buổi tới: …»; video «Đã xem x/y bài» + «Tiếp tục: Bài n · <tên>»'], { pre: [L3] });
T('«Buổi tới» là buổi gần nhất chưa diễn ra, thứ khớp ngày', 'P2 CL BR', ['Đọc dòng «Buổi tới» => Là buổi ngày mai + 1, không phải buổi sau nữa; thứ đúng với ngày'], { pre: ['Lớp «QA-AUTOTEST {id} <RUN_ID>» có buổi ngày mai + 1 và + 5, ghi danh DAN_A'] });
T('Bấm thẻ mở đúng màn theo hình thức', 'P1 ST STA', ['Bấm lần lượt 3 thẻ => Lớp trực tiếp/trực tuyến mở danh sách buổi; lớp video mở danh sách bài; đúng tên lớp'], { pre: [L3] });
T('Lớp kết thúc rời danh sách, sang «khóa đã hoàn thành»', 'P1 ST STA', ['GV_A kết thúc lớp; DAN_A kéo làm mới => Lớp không còn ở đang học', 'Bấm «Xem khóa đã hoàn thành» => Thấy lớp đó'], { pre: [LOP.replace('khai giảng ngày mai', 'khai giảng hôm nay'), GD, 'DAN_A đã được điểm danh Có mặt', 'Giờ bắt đầu mỗi buổi = hiện tại + 10 phút (các buổi nối tiếp, không trùng); chờ qua giờ bắt đầu rồi mới điểm danh.', 'GV_A (giáo viên Trung tâm) được gán làm giáo viên của lớp; chưa có tài khoản → Blocked (Q-EL-01).'] });
T('Lớp đang ở danh sách chờ có hiện không', 'P2 CL BR', ['Mở màn => Ghi nhận có hiện lớp chờ và nhãn gì; không được hiện như lớp đang học'], { pre: ['Lớp «QA-AUTOTEST {id} <RUN_ID>» đã đủ chỗ, DAN_A nằm danh sách chờ'], ref: 'D-25' });

S('UIDHT', 'MB-LopHoc-Video › [ST] Lớp video', 'MB-LopHoc-Video', [APP, TK, DN, 'Lớp video «QA-AUTOTEST {id} <RUN_ID>» 3 bài có video ngắn, ghi danh DAN_A']);
T('Xem hết một bài thì «Đã xem», đếm và % tăng', 'P0 ST HP', ['Mở bài 1, xem hết video', 'Quay lại => Bài 1 «Đã xem», «1/3 bài», % tăng tương ứng'], { ref: 'D-33 Q-EL-113' });
T('Ba trạng thái dòng bài', 'P2 ST STA', ['Xem hết bài 1, xem dở bài 2 => Bài 1 «Đã xem», bài 2 «Đang xem», bài 3 không nhãn']);
T('Tải một bài để xem offline', 'P1 ST POS', ['Bấm nút tải ở bài 1 => Có tiến trình, xong thì đánh dấu đã tải, «Đã tải 1/3 bài»'], { ref: 'STT 165' });
T('«Tải tất cả» tải đủ mọi bài', 'P1 ST POS', ['Bấm «Tải tất cả» => Cả 3 bài đánh dấu đã tải, «Đã tải 3/3 bài»'], { ref: 'STT 165' });
T('Số «Đã tải n/m» khớp các nút tải', 'P2 CL OUT', ['Tải bài 1 và 3 => «Đã tải 2/3», đúng 2 dòng ở trạng thái đã tải', 'Đóng app, mở lại => Giữ nguyên']);
T('Tải bị ngắt không đánh dấu đã tải', 'P1 EG ERR', ['Đang tải bài, tắt mạng trên máy => Không đánh dấu «đã tải»; có báo, không văng app [ASSUMPTION — ghi nhận]', 'Bật mạng, tải lại => Tải được']);
T('Gỡ bài đã tải', 'P2 ST STA', ['Tải bài 1 rồi gỡ (nếu có thao tác gỡ) => Trạng thái về chưa tải, đếm giảm; không có thao tác gỡ → ghi nhận']);
T('Tài khoản khác trên máy không dùng được bài tải của người khác', 'P1 ST PER', ['DAN_A tải bài 1', 'Chuyển sang DAN_B (chưa ghi danh), tắt mạng, tìm bài => Không mở được bài DAN_A đã tải'], { pre: ['DAN_B «QA-AUTOTEST {id} <RUN_ID> DAN_B» đã thêm trên máy'] });
T('Còn 1 bài chưa xem: «Làm bài kiểm tra» bị khóa', 'P0 DT BR', ['Xem 2/3 bài => Nút khóa, câu nêu mở sau khi xem hết bài'], { ref: 'D-33 Q-EL-114' });
T('Xem đủ bài: «Làm bài kiểm tra» mở', 'P0 DT BR', [`Xem 3/3 bài => Nút bật; bấm mở bài kiểm tra; ${PQ('Q-EL-169', 'màn làm bài chưa có design')}`]);
T('Còn trong thời hạn học thì xem được', 'P2 BVA BOU', ['Đặt hạn = hôm nay, mở bài => Xem được'], { pre: ['Web quản trị có trường thời hạn học; không → Not test'] });
T('Quá thời hạn học', 'P2 BVA BOU', [`Đặt hạn = hôm qua, mở bài => ${PQ('Q-EL-161', '«Thời hạn học» không có trong danh mục, ghi nhận chặn hay không')}`], { pre: ['Web quản trị có trường thời hạn học; không → Not test'] });

S('UIDHT', 'MB-BaiGiang › [ST] Bài giảng', 'MB-BaiGiang', [APP, TK, DN, 'Lớp video «QA-AUTOTEST {id} <RUN_ID>» 3 bài, mỗi bài có video, 1 PDF, 1 DOC; ghi danh DAN_A']);
T('Phát, tạm dừng, tiếp tục video', 'P0 ST HP', ['Mở bài 1, bấm phát => Video chạy, thời gian tăng; ghi «Bài 1/3»', 'Tạm dừng rồi phát tiếp => Tiếp đúng chỗ']);
T('Thoát rồi vào lại đúng vị trí đã xem', 'P1 ST STA', ['Xem tới giữa video, quay lại', 'Đóng app, mở lại bài => Tiếp từ quanh vị trí đã xem, không về 0'], { ref: 'D-33 Q-EL-113' });
T('Tua tới cuối không xem hết thì chưa tính đã học', 'P1 ST BR', ['Kéo thanh tới giây cuối, để chạy hết, quay lại => Ghi nhận có «Đã xem» không; D-33 Q-EL-113 «xem hết» — tính đã xem khi chỉ tua thì ghi Spec mismatch'], { ref: 'D-33 Q-EL-113' });
T('«Bài trước» ở bài đầu bị khóa hoặc ẩn', 'P2 BVA BOU', ['Mở bài 1 => «Bài trước» khóa/ẩn; «Bài tiếp» sang bài 2']);
T('«Bài tiếp» ở bài cuối bị khóa hoặc ẩn', 'P2 BVA BOU', ['Mở bài 3 => «Bài tiếp» khóa/ẩn; «Bài trước» về bài 2']);
T('Xoay ngang / toàn màn hình khi đang phát', 'P2 ST STA', ['Đang phát, xoay ngang hoặc bấm toàn màn hình => Video tiếp tục đúng vị trí, không vỡ', 'Xoay dọc lại => Bố cục đúng']);
T('Khóa máy khi video đang phát', 'P3 ST STA', ['Bấm khóa máy 10 giây rồi mở => Video tạm dừng hoặc tiếp đúng vị trí; không phát chồng tiếng']);
T('Mở và tải tài liệu PDF', 'P1 EP POS', ['Chạm tệp PDF => Mở được, đúng nội dung tệp đã đính kèm']);
T('Mở và tải tài liệu DOC', 'P1 EP POS', ['Chạm tệp DOC => Tải/mở được bằng ứng dụng đọc; nội dung đúng']);
T('Tên tệp dài không vỡ giao diện', 'P3 EP BOU', ['Xem danh sách tài liệu => Tên cắt «…» hoặc xuống dòng, nút tải còn bấm được'], { data: 'Tệp thử tên 150 ký tự' });
T('Dung lượng hiển thị khớp tệp', 'P3 EP OUT', ['So dung lượng ghi trên dòng với tệp gốc => Khớp (sai khác do làm tròn)']);
T('Bài đã tải xem được khi tắt mạng và đồng bộ tiến độ', 'P1 ST CRO', ['Tải bài 1, tắt mạng, xem hết => Xem được (ghi nhận, R-03)', 'Bật mạng, mở lại app => Tiến độ «Đã xem» được cập nhật lên máy chủ (kiểm bằng web quản trị)'], { ref: 'STT 165' });
T('Có lựa chọn tiết kiệm dữ liệu và ngôn ngữ', 'P2 CL CRO', ['Tìm trên màn bài giảng => Có chọn tiết kiệm dữ liệu (STT 165) và ngôn ngữ dân tộc (STT 164); design không có → Spec mismatch'], { ref: 'STT 164, 165' });

S('UIDHT', 'MB-LopHoc-TrucTiep › [ST] Lớp trực tiếp', 'MB-LopHoc-TrucTiep', [APP, TK, DN, 'Lớp «QA-AUTOTEST {id} <RUN_ID>» ghi danh DAN_A; buổi dựng và điểm danh theo bước']);
T('Số buổi đã học, vắng, % khớp điểm danh của mình', 'P0 ST HP', ['Dựng 3 buổi hôm nay; GV_A điểm danh Có mặt 2, Vắng 1', 'Mở chi tiết lớp => Số buổi đã học, «vắng 1», %, nhãn từng buổi khớp phiếu'], { ref: 'D-19' });
T('Nhãn «Có mặt» và «Vắng»', 'P1 EP POS', ['Điểm danh buổi 1 Có mặt, buổi 2 Vắng => Dòng ghi «Có mặt · dd/mm», «Vắng · dd/mm»']);
T('Nhãn «Đi muộn», «Về sớm»', 'P2 EP BR', [`Điểm danh Đi muộn và Về sớm, mở chi tiết => ${PD('D-19', 'chỉ có Có mặt / Vắng / Buổi tới', 'D-19 có thêm Đi muộn, Về sớm, vẫn tính lượt')}`], { ref: 'D-19' });
T('Buổi đã qua chưa điểm danh', 'P1 EP BR', ['Để 1 buổi qua giờ kết thúc không điểm danh => Ghi nhận nhãn; không được ghi «Có mặt» hay «Vắng»']);
T('Buổi bị hủy', 'P2 EP STA', ['BGD_A hủy 1 buổi tương lai => Buổi ghi đã hủy hoặc biến mất; tổng số buổi cập nhật']);
T('Biến thể trực tuyến: địa điểm và nút vào lớp', 'P1 ST POS', ['Mở lớp trực tuyến trong giờ học => Không ghi địa điểm giả; có nút vào lớp; buổi không có nội dung thì không có nút tải'], { pre: ['Lớp thử ở case này là hình thức Trực tuyến'] });
T('Tải nội dung buổi đã học', 'P2 ST POS', ['Bấm nút tải ở buổi đã học có tài liệu => Tải xong, đánh dấu đã tải']);
T('Buổi chưa diễn ra không có nút tải', 'P3 ST NEG', ['Xem dòng buổi tương lai => Không có nút tải']);
T('Bài cuối khóa khóa trước buổi cuối', 'P1 DT BR', ['Trước giờ buổi cuối, mở chi tiết => «Làm bài kiểm tra» khóa'], { ref: 'D-33 Q-EL-114' });
T('Trong buổi cuối bài cuối khóa mở', 'P0 DT BR', [`Đang trong giờ buổi cuối, mở chi tiết => ${PD('D-33', '«Mở sau buổi học cuối cùng»', 'D-33 Q-EL-114 mở từ buổi cuối')}`], { ref: 'D-33 Q-EL-114' });

S('UIDHT', 'MB-BuoiHoc › [ST] Chi tiết buổi học', 'MB-BuoiHoc', [APP, TK, DN, 'Lớp «QA-AUTOTEST {id} <RUN_ID>» ghi danh DAN_A; buổi có 1 PDF, 1 XLS, 6 ảnh, đã điểm danh Có mặt']);
T('Mở đúng buổi đã bấm, trạng thái khớp danh sách', 'P1 ST HP', ['Bấm buổi 2 => Đúng tên, ngày, giờ, địa điểm, giáo viên buổi 2; nhãn điểm danh khớp dòng']);
T('Tải tài liệu PDF của buổi', 'P1 EP POS', ['Chạm tệp PDF => Mở được, đúng nội dung']);
T('Tải tài liệu XLS của buổi', 'P2 EP POS', ['Chạm tệp XLS => Tải được, mở đúng nội dung']);
T('Số ảnh khớp lưới', 'P2 ST OUT', ['Đếm ảnh => Lưới đúng 6 ảnh, nhãn «6 ảnh»']);
T('Chạm ảnh phóng to', 'P2 ST STA', ['Chạm ảnh thứ 3 => Phóng to đúng ảnh đó', 'Đóng => Về lưới']);
T('Vuốt chuyển ảnh khi đang phóng to', 'P3 ST STA', ['Vuốt trái/phải => Sang ảnh kế/trước; ở ảnh cuối không lỗi']);
T('Người ngoài lớp không xem được ảnh buổi học', 'P0 EG PER', [`DAN_A mở ảnh => ${PQ('Q-EL-171', 'học viên có được xem ảnh minh chứng không (STT 120 thuộc cán bộ)')}`, 'DAN_B (không ghi danh) tìm lớp, buổi, ảnh trên app => Không mở được ảnh'], { pre: ['DAN_B «QA-AUTOTEST {id} <RUN_ID> DAN_B»'] });
T('Buổi được ghi hình có lối xem lại', 'P2 CL CRO', ['Mở buổi trực tuyến đã ghi hình => Có lối xem lại cho học viên đã ghi danh (D-33 Q-EL-101); không có → Spec mismatch'], { pre: ['Có bản ghi buổi; không tạo được → Blocked', 'Giờ bắt đầu mỗi buổi = hiện tại + 10 phút (các buổi nối tiếp, không trùng); chờ qua giờ bắt đầu rồi mới điểm danh.'], ref: 'D-33 Q-EL-101' });
T('Tải buổi học rồi mở khi tắt mạng', 'P2 ST POS', ['Bấm «Tải buổi học để xem offline», tắt mạng, mở lại buổi => Ghi nhận nội dung và tài liệu xem được tới đâu (R-03)']);

// ───────── KẾT QUẢ, CHỨNG NHẬN ─────────
const XONG = 'Lớp «QA-AUTOTEST {id} <RUN_ID>» đã kết thúc; DAN_A ghi danh, điểm danh đủ, đạt bài cuối khóa';
S('UIDKQ', 'MB-LopHoc-KetQua › [ST] Kết quả và đánh giá', 'MB-LopHoc-KetQua', [APP, TK, DN, XONG]);
T('Chọn đủ 2 hàng sao và gửi đánh giá', 'P0 ST HP', ['Chọn 4 sao «Mức độ hài lòng», 5 sao «Khả năng áp dụng»', 'Bấm «Gửi đánh giá» => «Cảm ơn bạn đã đánh giá», «Hài lòng 4/5 · Áp dụng 5/5»', 'BGD_A xem tổng hợp đánh giá lớp => Có 4 và 5 (ẩn danh)'], { ref: 'D-33 Q-EL-127' });
T('Chỉ chọn hàng «Mức độ hài lòng» thì nút khóa', 'P1 DT VAL', ['Chỉ chọn sao hàng 1 => «Gửi đánh giá» khóa', 'Chọn thêm hàng 2 => Nút bật']);
T('Chỉ chọn hàng «Khả năng áp dụng» thì nút khóa', 'P1 DT VAL', ['Chỉ chọn sao hàng 2 => «Gửi đánh giá» khóa', 'Chọn thêm hàng 1 => Nút bật']);
T('Nhãn chữ theo 1–5 sao của hàng hài lòng', 'P2 EP OUT', ['Trước khi chọn => «Chọn số sao»', 'Chạm lần lượt 1→5 => 5 nhãn khác nhau, mức tăng dần']);
T('Nhãn chữ theo 1–5 sao của hàng áp dụng', 'P2 EP OUT', ['Chạm lần lượt 1→5 => 5 nhãn khác nhau theo bộ chữ riêng của hàng này']);
T('Đổi số sao trước khi gửi', 'P2 ST STA', ['Chọn 2 sao rồi đổi 5 sao => Chỉ 5 sao được chọn, nhãn đổi theo', 'Gửi => Tóm tắt ghi 5/5']);
T('Mở lại màn sau khi gửi vẫn là trạng thái đã gửi', 'P1 ST STA', ['Gửi đánh giá, đóng app, mở lại => Vẫn «Cảm ơn…», không cho gửi thêm một đánh giá mới (sửa lại theo UI, D-31)']);
T('Chưa đạt: không có «Xem giấy chứng nhận»', 'P0 DT BR', ['DAN_B mở kết quả => Ghi chưa đạt; không có «Xem giấy chứng nhận»', 'DAN_A mở => Có nút (đối chứng)'], { pre: ['DAN_B «QA-AUTOTEST {id} <RUN_ID> DAN_B» cùng lớp, không đạt'], ref: 'D-33 Q-EL-114' });
T('Số liệu kết quả khớp và không mâu thuẫn', 'P1 CL BR', ['So số buổi có mặt, điểm, số câu đúng với dữ liệu web => Khớp; các khối trên cùng màn không nói khác nhau', `Đọc «Xếp loại», điểm thang 10 => ${PD('D-33', '«Xếp loại Khá», điểm 8,5', 'D-33 Q-EL-114 chỉ Đạt / Chưa đạt')}`], { ref: 'D-33 Q-EL-114' });
T('«Xem đủ 8 buổi» mở đủ danh sách', 'P3 ST POS', ['Bấm «Xem đủ n buổi» => Hiện đủ n buổi, đúng thứ tự, đúng nhãn'], { pre: ['Lớp có 8 buổi'] });

S('UIDKQ', 'MB-ChungNhan › [ST] Giấy chứng nhận', 'MB-ChungNhan', [APP, TK, DN, XONG, 'Đã cấp chứng nhận cho DAN_A']);
T('Giấy chứng nhận đủ thông tin và mã QR quét được', 'P0 CL HP', ['Mở giấy => Có quốc hiệu, họ tên, ngày sinh, khóa, thời gian, số buổi, kết quả, số hiệu, ngày cấp, người ký; đúng dữ liệu DAN_A', 'Quét mã QR bằng máy khác => Trang tra cứu đúng chứng nhận; giấy không có QR → Failed (design nói có mã QR)'], { ref: 'STT 22' });
T('Chạm phóng to và thu lại', 'P2 ST STA', ['Chạm giấy => Phóng to, đọc rõ', 'Chạm/Back => Thu lại, vẫn ở màn chứng nhận']);
T('Tải PDF mở được, nội dung khớp màn', 'P1 ST OUT', ['Bấm «Tải giấy chứng nhận (PDF)» => Tệp nằm trong Tải xuống', 'Mở tệp => Nội dung, dấu tiếng Việt khớp giấy trên app']);
T('Toast chỉ hiện khi tải xong', 'P2 ST STA', ['Bấm tải khi tắt mạng => Không hiện «Đã lưu vào thư mục Tải xuống» (ghi nhận, R-03)', 'Bật mạng, tải => Toast hiện và có tệp']);
T('Họ tên và tên khóa rất dài không tràn khung', 'P2 EG BOU', ['Mở giấy và tệp PDF => Chữ nằm trong khung, không bị cắt'], { pre: ['Họ tên và tên khóa thử dài khoảng 100 ký tự, vẫn mang «QA-AUTOTEST {id} <RUN_ID>»'] });
T('Chứng nhận đã thu hồi hiển thị «Đã thu hồi»', 'P1 ST STA', ['BGD_A thu hồi chứng nhận, DAN_A mở lại => Ghi «Đã thu hồi»; ghi nhận còn tải được PDF không', 'Quét QR => Tra cứu hiện «Đã thu hồi»'], { pre: ['Web quản trị có thao tác thu hồi; không → Blocked'], ref: 'D-33 Q-EL-125' });

S('UIDKQ', 'MB-LichSuHocTap › [ST] Lịch sử học tập', 'MB-LichSuHocTap', [APP, TK, DN, 'DAN_A có 3 lớp đã kết thúc «QA-AUTOTEST {id} <RUN_ID>»: 2 đạt (1 video), 1 chưa đạt']);
T('Nhóm theo năm mới đến cũ, đúng lớp của mình', 'P1 ST HP', ['Mở Lịch sử => Nhóm «Năm …» mới trước; đủ 3 lớp; tên, hình thức, thời gian đúng']);
T('4 ô tổng khớp danh sách', 'P1 CL BR', ['Đếm danh sách => «Khóa đã tham gia» 3, «Khóa đạt» 2; «Chứng nhận» bằng số đã cấp và bằng số ở Cá nhân']);
T('«Buổi đã học» có cộng bài video không', 'P2 CL BR', [`So ô «Buổi đã học» với tổng buổi có mặt và số bài video => ${PQ('Q-EL-168', 'ghi rõ cộng hay không')}`]);
T('Nhãn trạng thái từng loại', 'P2 EP OUT', [`Đọc nhãn => «Đạt», «Chưa đạt» đúng kết quả; lớp bỏ dở: ${PD('D-33', 'nhãn «Không hoàn thành»', 'D-33 Q-EL-114 chỉ Đạt / Chưa đạt')}`], { ref: 'D-33 Q-EL-114' });
T('Lớp vắt hai năm nằm nhóm năm kết thúc', 'P2 EP BR', ['Mở Lịch sử => Lớp bắt đầu năm trước, kết thúc năm nay nằm nhóm năm kết thúc (ghi nhận)'], { pre: ['Có lớp vắt hai năm; không dựng được → Blocked'], ref: 'D-33 Q-EL-44' });
T('Tìm theo một phần tên', 'P2 EP POS', ['Gõ phần tên một lớp => Chỉ còn lớp khớp; năm không còn kết quả thì ẩn tiêu đề năm']);
T('Tìm không ra hiện câu rỗng', 'P3 EP NEG', ['Gõ «xyz123khongtontai» => Có câu rỗng, không còn tiêu đề năm trơ trọi', 'Xóa từ khóa => Danh sách đủ lại']);
T('Dòng «Chưa đạt» mở đúng kết quả chưa đạt', 'P1 ST STA', ['Bấm lớp chưa đạt => Kết quả chưa đạt của đúng lớp; không có «Xem giấy chứng nhận», không hiện nội dung lớp Đạt']);

// ───────── KHẢO SÁT ─────────
const PHIEU = 'BGD_A công bố phiếu «QA-AUTOTEST {id} <RUN_ID>» tới DAN_A: câu 1 nhiều lựa chọn (tối đa 3, 5 đáp án), câu 2, 3 chọn một, câu 4 góp ý không bắt buộc';
S('UIDKS', 'MB-KhaoSat › [ST] Làm khảo sát', 'MB-KhaoSat', [APP, TK, DN, PHIEU]);
T('Làm đủ 4 câu, gửi và thấy «Đã trả lời»', 'P0 ST HP', ['Mở phiếu, bấm «Bắt đầu», trả lời 4 câu', 'Bấm «Gửi khảo sát» => «Cảm ơn bạn đã trả lời»', 'Bấm «Về trang chủ» => Phiếu ghi «Đã trả lời», có «Xem lại»', 'BGD_A xem kết quả => Có đúng 1 phiếu với đáp án đã chọn']);
const C1 = 'Đang ở câu 1';
T('Câu 1 chưa chọn gì thì «Tiếp tục» khóa', 'P1 BVA BOU', ['Không chọn => «Tiếp tục» khóa, «Đã chọn 0/3»'], { pre: [C1] });
T('Câu 1 chọn 1 đáp án thì tiếp tục được', 'P2 BVA BOU', ['Chọn 1 => Nút bật', 'Bấm «Tiếp tục» => Sang câu 2'], { pre: [C1] });
T('Câu 1 chọn đủ 3, các mục còn lại mờ', 'P1 BVA BOU', ['Chọn 3 đáp án => «Đã chọn 3/3», 2 mục còn lại mờ, nút bật'], { pre: [C1] });
T('Câu 1 không chọn được đáp án thứ 4', 'P1 BVA NEG', ['Chọn 3 rồi chạm mục thứ 4 => Không được chọn, vẫn 3/3'], { pre: [C1] });
T('Bỏ 1 đáp án thì chọn lại được mục khác', 'P2 BVA STA', ['Chọn 3, bỏ 1 => Các mục hết mờ', 'Chọn mục khác => Được, 3/3'], { pre: [C1] });
T('Bộ đếm «Đã chọn n/3» cập nhật đúng', 'P3 CL OUT', ['Chọn/bỏ liên tiếp => Số đếm luôn bằng số mục đang chọn'], { pre: [C1] });
T('Câu 1–3 «Bắt buộc», câu 4 «Không bắt buộc», gửi được khi câu 4 trống', 'P1 CL VAL', ['Đi qua 3 câu => Mỗi câu ghi bắt buộc; chưa chọn thì không sang câu kế', 'Để trống câu 4, bấm «Gửi khảo sát» => Gửi được']);
T('«Quay lại» giữa các câu giữ đáp án', 'P1 ST STA', ['Trả lời câu 1, 2, sang câu 3', 'Bấm «Quay lại» 2 lần => Câu 2, câu 1 còn nguyên đáp án']);
T('Thanh tiến độ đúng số câu', 'P3 ST OUT', ['Đi từ câu 1 tới 4 => «Câu n / 4» và thanh tăng đúng']);
T('Quay lại đầu trang giữa chừng', 'P2 ST STA', ['Đang câu 2, bấm nút Quay lại ở đầu màn => Ghi nhận có hỏi xác nhận không', 'Mở lại phiếu => Ghi nhận đáp án còn hay mất; chưa có phiếu nào được gửi']);
T('Bấm «Gửi khảo sát» hai lần chỉ tạo một phiếu', 'P1 EG ERR', ['Ở câu 4, chạm nhanh 2 lần «Gửi khảo sát» => Một màn cảm ơn', 'BGD_A xem kết quả => Đúng 1 phiếu của DAN_A']);
T('Quá hạn không mở hoặc không gửi được', 'P1 ST BR', ['Mở phiếu trước 23:59 ngày hạn, qua ngày rồi bấm «Gửi khảo sát» => Không nhận, có báo', 'Mở lại Trang chủ => Không còn mời làm'], { pre: ['Hạn phiếu = hôm nay; không chờ qua ngày được → Blocked'] });
T('«Nói thay vì gõ» khi cho phép micro', 'P2 ST POS', ['Ở câu 4 bấm «Nói thay vì gõ», cho phép micro, đọc một câu => Chữ tiếng Việt xuất hiện trong ô', `Đối chiếu => ${PQ('Q-EL-170', 'ngôn ngữ và độ chính xác')}`], { ref: 'STT 154' });
T('«Nói thay vì gõ» khi từ chối micro', 'P2 ST NEG', ['Bấm nút, từ chối quyền => Không văng; vẫn gõ tay và gửi được']);
T('Chữ nhận từ giọng nói sửa được trước khi gửi', 'P2 ST POS', ['Nói một câu, sửa vài chữ bằng bàn phím, gửi', 'Mở «Xem lại» => Đúng bản đã sửa']);
T('«Làm khảo sát tiếp theo (còn n)» đúng n và mở phiếu trống', 'P2 ST STA', ['Gửi phiếu 1 => Nút «Làm khảo sát tiếp theo (còn 2)»', 'Bấm => Mở phiếu kế, chưa chọn sẵn gì'], { pre: ['Công bố thêm 2 phiếu cùng tiền tố cho DAN_A'] });
T('Hết phiếu chờ thì ẩn nút làm tiếp', 'P2 ST NEG', ['Gửi phiếu cuối cùng => Không có «Làm khảo sát tiếp theo», chỉ «Về trang chủ»'], { pre: ['DAN_A không còn phiếu chờ nào khác'] });
T('Thành viên thứ hai cùng hộ trả lời khảo sát', 'P1 DT BR', ['DAN_A gửi phiếu', `DAN_B (cùng thôn, cùng địa chỉ) mở phiếu => ${PD('Q-EL-167', '«Mỗi hộ trả lời 1 lần»', 'D-31 Q-EL-72 ghi nhận, danh mục không có khái niệm hộ')}`], { pre: ['DAN_B «QA-AUTOTEST {id} <RUN_ID> DAN_B» cùng địa chỉ DAN_A'], ref: 'D-31 Q-EL-72' });

S('UIDKS', 'MB-KhaoSat-XemLai › [ST] Xem lại câu trả lời', 'MB-KhaoSat-XemLai', [APP, TK, DN, PHIEU]);
T('Xem lại đúng từng đáp án và giờ gửi', 'P1 ST HP', ['Trả lời, gửi, ghi giờ gửi', 'Bấm «Xem lại» => Nhãn «Đã gửi», đúng đáp án 4 câu có đánh dấu đã chọn, «Gửi lúc …» đúng giờ']);
T('Góp ý bỏ trống hiển thị hợp lý', 'P2 EP POS', ['Gửi phiếu để trống câu 4, xem lại => Không hiện «null»/«undefined»']);
T('Góp ý dài nhiều dòng không vỡ', 'P2 EP BOU', ['Gửi góp ý 3 đoạn, có dấu và xuống dòng, xem lại => Đủ nội dung, giữ xuống dòng, cuộn được'], { data: 'Góp ý khoảng 500 ký tự tiếng Việt 3 đoạn' });
T('Màn xem lại chỉ đọc', 'P1 ST PER', ['Chạm các đáp án và góp ý => Không đổi được gì, không có nút gửi']);
T('«Đóng» và Quay lại về Trang chủ', 'P3 ST STA', ['Bấm «Đóng» => Trang chủ', 'Vào xem lại, bấm Quay lại => Trang chủ']);
T('Phiếu cán bộ thôn nhập hộ: người dân có xem được', 'P2 CL CRO', ['THON_A nhập hộ phiếu cho DAN_A, DAN_A mở Trang chủ => Ghi nhận có «Đã trả lời»/«Xem lại» không; nếu có thì đúng đáp án'], { pre: ['Có THON_A và chức năng nhập hộ; không → Blocked'] });

// ───────── KHUNG CHUNG, BÙ PHỦ ─────────
S('UIDKC', 'Khung chung app › [ST] Điều hướng, nghe đọc, chữ lớn', 'MB-TrangChu', [APP, TK, DN]);
T('Thanh điều hướng giống nhau và đúng mục chọn ở mọi màn có thanh', 'P2 ST OUT', ['Mở Trang chủ, Lịch học, Lớp học, Cá nhân => Cùng thứ tự, nhãn, icon; đúng mục đang chọn']);
T('Back hệ thống đi đúng thứ tự màn đã mở', 'P1 ST STA', ['Đi Lớp học → Chi tiết → Lịch học («Xem lịch học»)', 'Bấm Back liên tiếp => Lùi đúng thứ tự đã mở, không nhảy theo link cố định, không lặp vòng']);
T('Đang đọc mà chuyển màn hoặc khóa máy thì dừng', 'P2 EG STA', ['Bấm loa, chuyển màn => Dừng đọc', 'Bấm loa, khóa máy => Dừng đọc'], { ref: 'STT 154' });
T('Loa không đọc mật khẩu và mã OTP', 'P1 EG PER', ['Ở màn đăng nhập nhập mật khẩu, bấm loa => Không đọc giá trị mật khẩu', 'Ở màn nhập mã đã điền số, bấm loa => Không đọc mã'], { file: 'MB-DangNhap', ref: 'STT 154' });
T('Màn thiếu nút loa so với STT 154', 'P3 CL CRO', ['Mở Đổi tài khoản, Xem lại khảo sát => Ghi nhận không có loa (design); STT 154 yêu cầu → Spec mismatch'], { file: 'MB-DoiTaiKhoan', ref: 'STT 154' });
T('Chế độ chữ lớn áp trên các màn, nút cuối trang không bị che', 'P2 CL OUT', ['Bật chữ lớn trong «Cỡ chữ và hiển thị», đi lần lượt 27 màn => Chữ tăng; không đè nhau; nút cuối trang cuộn tới và bấm được'], { ref: 'STT 153' });

S('UIDKC', 'AUDIT-BU-PHU › [AUTHZ] Phân quyền ngoài UI (lane security)', 'MB-CaNhan', ['Chỉ chạy khi gọi tên lane security; chưa gọi → Not test', 'DAN_A, DAN_B «QA-AUTOTEST {id} <RUN_ID>»; lấy mẫu request từ chính dữ liệu thử (R-42)']);
const API = (ten, pri, lam, ref) => T(ten, `${pri} AUTHZ PER`, [`Dùng token DAN_A gọi API đúng một lần với id đúng của mình => 2xx (đối chứng)`, `${lam} => 4xx, không 2xx, không trả / không đổi dữ liệu của người khác`, 'Đăng nhập chủ dữ liệu, đối chiếu => Dữ liệu không đổi'], { file: ref });
API('Đọc lịch, lớp của người dân khác bị từ chối', 'P0', 'Đổi id sang lịch / lớp của DAN_B', 'MB-LichHoc');
API('Đọc lịch sử, kết quả của người dân khác bị từ chối', 'P0', 'Đổi id sang kết quả của DAN_B', 'MB-LichSuHocTap');
API('Đăng ký hoặc hủy đăng ký hộ người khác bằng đổi id bị từ chối', 'P0', 'Phát lại đăng ký / hủy với id DAN_B', 'MB-KhoaHoc');
API('Đọc phiếu khảo sát đã gửi của người khác bị từ chối', 'P0', 'Đổi id phiếu trả lời sang của DAN_B', 'MB-KhaoSat-XemLai');
API('Tải bài giảng, tài liệu của lớp không ghi danh bị từ chối', 'P0', 'Gọi URL bài / tài liệu của lớp chỉ DAN_B ghi danh', 'MB-BaiGiang');
API('Tải ảnh buổi học của lớp không ghi danh bị từ chối', 'P1', 'Gọi URL ảnh buổi của lớp chỉ DAN_B ghi danh', 'MB-BuoiHoc');
API('Token người dân gọi API quản trị của cán bộ bị từ chối', 'P0', 'Gọi API quản lý lớp / học viên bằng token DAN_A', 'MB-CaNhan-CanBo');
T('Gọi API cá nhân không token trả 401', 'P0 AUTHZ PER', ['Bỏ header Authorization, gọi API lịch và hồ sơ của DAN_A => 401, không trả dữ liệu']);

S('UIDKC', 'AUDIT-BU-PHU › [ST] Phiên đăng nhập', 'MB-CaNhan', [APP, TK, DN]);
T('Token cũ bị thu hồi sau đăng xuất', 'P0 ST PER', ['Ghi request có token', 'Đăng xuất, phát lại request => 4xx (kỳ vọng 401), KHÔNG 2xx, không trả dữ liệu'], { pre: ['Chỉ chạy khi gọi tên lane security'] });
T('Khóa tài khoản thì phiên đang mở trên app bị đẩy ra', 'P0 ST PER', ['Quản trị khóa DAN_A', 'Trên app chuyển màn / kéo làm mới => Về đăng nhập, không xem được dữ liệu'], { pre: ['Có quyền khóa tài khoản; thiếu → Blocked'] });
T('Đổi mật khẩu thì phiên cũ trên máy khác bị đẩy ra', 'P1 ST PER', ['Đăng nhập cùng tài khoản trên 2 máy, máy 1 đổi mật khẩu', 'Máy 2 kéo làm mới => Phải đăng nhập lại [ASSUMPTION]'], { pre: ['Có chỗ đổi mật khẩu (D-22); không → Blocked'] });
T('Gỡ tài khoản khỏi máy thì token hết hiệu lực', 'P0 ST PER', ['Ghi request có token', 'Gỡ tài khoản ở «Đổi tài khoản», phát lại => 4xx (kỳ vọng 401), KHÔNG 2xx, không trả dữ liệu'], { pre: ['Chỉ chạy khi gọi tên lane security'], file: 'MB-DoiTaiKhoan' });
T('Hết phiên giữa lúc khảo sát / đăng ký', 'P1 ST ERR', ['Đang làm khảo sát, thu hồi phiên từ quản trị', 'Bấm gửi => Báo rõ, cho đăng nhập lại; không báo thành công giả', 'Đăng nhập lại, mở phiếu => Ghi nhận đáp án còn hay mất; không tạo phiếu trùng'], { pre: ['Phiếu «QA-AUTOTEST {id} <RUN_ID>»; không thu hồi được phiên → Blocked'], file: 'MB-KhaoSat' });

S('UIDKC', 'AUDIT-BU-PHU › [EG] Heuristic, lỗi máy chủ, 1366, tải và đường dẫn', 'MB-KhoaHoc', [APP]);
for (const [hd, file] of [['đăng ký lớp', 'MB-KhoaHoc'], ['gửi khảo sát', 'MB-KhaoSat'], ['gửi đánh giá', 'MB-LopHoc-KetQua']]) {
  T(`Lỗi máy chủ khi ${hd} có thông báo tiếng Việt`, 'P1 EG ERR', [`Khi ${hd} gặp phản hồi 4xx/5xx (vd đối tượng vừa bị quản trị đóng) => Có thông báo tiếng Việt, không báo thành công, dữ liệu đang nhập còn; không tái hiện được → Not test`], { pre: [TK, DN, 'Đối tượng thử «QA-AUTOTEST {id} <RUN_ID>»'], file });
}
T('Không lộ khóa chưa dịch hay tiếng Anh lẫn trên 27 màn', 'P2 CL OUT', ['Đi lần lượt 27 màn, kể cả popup và toast => Không «{{…}}», khóa dịch, tiếng Anh thừa']);
T('Thao tác khó hoàn tác có xác nhận', 'P2 EG ERR', ['Thử Hủy đăng ký, Đăng xuất, gỡ tài khoản => Ghi nhận thao tác nào có xác nhận [ASSUMPTION: nên có]'], { pre: [TK, DN] });
for (const [nhom, file] of [['vào app và đăng nhập (8 màn)', 'MB-DangNhap'], ['trang chủ, tin, lịch, lớp (6 màn)', 'MB-TrangChu'], ['cá nhân và học tập (9 màn)', 'MB-CaNhan'], ['kết quả và khảo sát (4 màn)', 'MB-KhaoSat']]) {
  T(`Màn rộng 1366: nhóm ${nhom}`, 'P3 CL OUT', [`Mở ${nhom} trên thiết bị / cửa sổ rộng 1366 => Ghi nhận bố cục (không ngưỡng); nội dung không bị mất, nút bấm được`], { pre: ['Có máy tính bảng ngang hoặc bản web của app; không → Not test'], file });
}
for (const [man, file] of [['Trang chủ', 'MB-TrangChu'], ['Lớp học', 'MB-KhoaHoc'], ['Lịch học', 'MB-LichHoc'], ['Tin tức', 'MB-TinTuc']]) {
  T(`Thời gian tải lạnh tới nội dung: ${man}`, 'P3 EG OUT', [`Đóng hẳn app, mở và vào ${man}, bấm giờ => Ghi số giây 3 lần; không chấm ngưỡng`], { pre: [TK, DN], file });
}
T('Chính sách, điều khoản, bảo vệ dữ liệu mở được khi chưa đăng nhập', 'P2 CL POS', ['Ở Tạo tài khoản bấm «Xem cách bảo vệ dữ liệu» => Mở được không cần đăng nhập; không có link → Spec mismatch (D-33 Q-EL-73)'], { file: 'MB-DangKy' });
T('Đường dẫn không tồn tại ra trang thân thiện', 'P2 CL ERR', ['Mở deep link / URL sai của app => Màn báo không tìm thấy có lối về, không trắng màn'], { pre: ['App có deep link hoặc bản web; không → Not test'] });
T('Đường dẫn sâu tới màn cá nhân khi chưa đăng nhập về đăng nhập', 'P1 CL PER', ['Đăng xuất, mở deep link màn Cá nhân / Lịch học => Về đăng nhập, không lộ dữ liệu'], { pre: ['App có deep link; không → Not test'], file: 'MB-CaNhan' });
