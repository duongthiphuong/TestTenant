// Case riêng theo design — cổng quản trị, cổng nghiệp vụ. Blueprint: ../blueprint_web_20261223.md
import { make, P } from './_web-lib.mjs';

const { CASES, S, R, G, C } = make();
export { CASES };
export const SHEETS = {
  UIWK: 'UIW - Khung quản trị',
  UIWL: 'UIW - Danh sách lớp',
  UIWA: 'UIW - Tài khoản đơn vị',
  UIWAC: 'UIW - AdminCenter',
  UIWCL: 'UIW - Chi tiết lớp',
  UIWHV: 'UIW - Chi tiết học viên',
};

const BGD = 'Đăng nhập BGD_A trên domain admin Trung tâm, cửa sổ 1366×768';
const DO = (gi) => `${gi} => Ghi số đo thực tế; khớp design thì đạt, lệch thì ${P('D-31', 'ghi «Spec mismatch», không Failed (D-31)')}`;

// ───────── KHUNG QUẢN TRỊ ─────────
S('UIWK', 'Main.dc.html', BGD);

G('UIWK › [CL] Desktop ≥1024px');
C('P2', 'CL', 'Happy path', 'Khung desktop: navbar giữ trên cùng khi cuộn, sidebar mở có nhóm menu', [
  'Mở màn Lớp học ở cửa sổ 1366×768 => Thấy đủ 3 vùng: navbar, sidebar mở có nhãn nhóm menu, vùng nội dung có breadcrumb và tiêu đề trang',
  'Cuộn trang xuống cuối => Navbar vẫn dính trên cùng, sidebar còn dùng được, không che nội dung',
  DO('Dùng DevTools đo chiều cao navbar, chiều rộng sidebar, chiều cao một mục menu (design 64 / 264 / 40px)'),
]);
C('P3', 'CL', 'Output conformance', 'Vùng nội dung: rộng tối đa, lề, khoảng cách theo design', [
  'Mở màn Lớp học ở cửa sổ 1920×1080 => Nội dung không kéo giãn hết màn, có giới hạn chiều rộng',
  DO('Đo chiều rộng nội dung, lề, gutter, khoảng cách giữa nhóm và section (design 1280 / 32 / 24 / 24 / 32px)'),
]);
C('P2', 'CL', 'Output conformance', 'Trang nghiệp vụ xếp đúng thứ tự tiêu đề, Alert, KPI, bảng, phân trang', [
  'Mở màn Lớp học => Từ trên xuống: tiêu đề + mô tả + hành động chính, Alert (khi có), 4 ô KPI, thanh tìm và lọc, bảng, phân trang',
  'Mở màn Tài khoản (đăng nhập QTHT_A) => Cùng thứ tự bố cục như màn Lớp học',
]);

G('UIWK › [BVA] Tablet 768–1023px');
C('P2', 'BVA', 'Positive', 'Tablet 800px: sidebar thu gọn chỉ còn icon có tooltip', [
  'Đặt viewport 800×1000, mở màn Lớp học => Sidebar thu gọn, chỉ còn icon',
  'Rê chuột lần lượt lên từng icon => Mỗi icon hiện tooltip đúng tên mục menu',
  DO('Đo chiều rộng sidebar (design 72px)'),
]);
C('P2', 'CL', 'Positive', 'Tablet 800px: ô tìm kiếm thu thành nút và mở được', [
  'Đặt viewport 800×1000 => Navbar hiện nút tìm kiếm thay cho ô tìm kiếm đầy đủ',
  'Bấm nút tìm kiếm => Mở ô tìm, con trỏ nằm trong ô',
  'Nhấn Esc => Đóng ô tìm, trang không đổi',
]);
C('P2', 'CL', 'Positive', 'Tablet 800px: bảng cuộn ngang trong khung, trang không cuộn ngang', [
  'Đặt viewport 800×1000, mở màn Lớp học => Bảng nằm trong khung, có thanh cuộn ngang nếu thiếu chỗ',
  'Cuộn bảng sang phải hết cỡ => Thấy được cột Thao tác; navbar và tiêu đề không trôi ngang',
  'Gõ ở Console: document.documentElement.scrollWidth <= document.documentElement.clientWidth => Trả true',
]);

G('UIWK › [CL] Mobile <768px');
C('P2', 'CL', 'Positive', 'Mobile 390px: menu mở dạng drawer và đóng được', [
  'Đặt viewport 390×844, mở màn Lớp học => Header thấp một dòng, sidebar ẩn, có nút mở menu',
  'Bấm nút mở menu => Drawer hiện đủ nhóm và mục menu',
  'Chạm vùng ngoài drawer => Drawer đóng, trang cuộn được bình thường',
  DO('Đo chiều cao header (design 56px)'),
]);
C('P3', 'CL', 'Output conformance', 'Mobile 390px: KPI xếp 2 cột', [
  'Đặt viewport 390×844, mở màn Lớp học => 4 ô KPI xếp 2 cột 2 hàng, chữ số không bị cắt',
  DO('Đo lề trái phải của nội dung (design 16px)'),
]);
C('P2', 'CL', 'Positive', 'Mobile 390px: hành động chính rộng hết ở đáy, không che nội dung cuối', [
  'Đặt viewport 390×844, mở màn Lớp học => Nút «Thêm lớp học» nằm ở đáy màn, rộng gần hết chiều ngang',
  'Cuộn xuống cuối trang => Dòng cuối và phân trang đọc và bấm được, không bị nút che',
]);

G('UIWK › [BVA] Ranh giới breakpoint');
C('P3', 'BVA', 'Boundary', 'Ranh giới 1023px và 1024px: đổi giữa sidebar thu gọn và sidebar mở', [
  'Ghi innerWidth × innerHeight thực tế => Chép số đo viewport thực tế',
  `Đặt viewport rộng 1023px => Ghi trạng thái sidebar; design: thu gọn icon; lệch thì ${P('D-31', 'ghi «Spec mismatch»')}`,
  `Đổi viewport rộng 1024px => Ghi trạng thái sidebar; design: mở đầy đủ; lệch thì ${P('D-31', 'ghi «Spec mismatch»')}`,
  `Đổi viewport rộng 1025px (bp+1) => Ghi trạng thái sidebar tại 1025; design: mở đầy đủ như 1024; lệch thì ${P('D-31', 'ghi «Spec mismatch»')}`,
  'Kéo qua lại 1023 ↔ 1024 ↔ 1025 => Không vỡ bố cục, không mất mục menu',
], { pre: ['[Responsive] Category: Breakpoint · Tier: Mandatory · Platform: Windows · Access Type: Desktop Web · Viewport: 1023/1024/1025 · Browser: Chrome · Zoom: 100%'] });
C('P3', 'BVA', 'Boundary', 'Ranh giới 767px và 768px: đổi giữa drawer và sidebar thu gọn', [
  'Ghi innerWidth × innerHeight thực tế => Chép số đo viewport thực tế',
  `Đặt viewport rộng 767px => Ghi trạng thái menu; design: drawer; lệch thì ${P('D-31', 'ghi «Spec mismatch»')}`,
  `Đổi viewport rộng 768px => Ghi trạng thái menu; design: sidebar thu gọn; lệch thì ${P('D-31', 'ghi «Spec mismatch»')}`,
  `Đổi viewport rộng 769px (bp+1) => Ghi trạng thái menu tại 769; design: sidebar thu gọn như 768; lệch thì ${P('D-31', 'ghi «Spec mismatch»')}`,
  'Mở drawer ở 767px rồi kéo lên 768px rồi 769px => Không còn lớp phủ mờ kẹt trên màn, bấm được menu',
], { pre: ['[Responsive] Category: Breakpoint · Tier: Mandatory · Platform: Windows · Access Type: Desktop Web · Viewport: 767/768/769 · Browser: Chrome · Zoom: 100%'] });

G('UIWK › [CL] Phím tắt');
C('P2', 'CL', 'Positive', 'Ctrl K mở tìm chức năng, hồ sơ', [
  'Đứng ở màn Lớp học, nhấn Ctrl K => Mở ô «Tìm chức năng, hồ sơ, đơn vị…», con trỏ trong ô; trình duyệt không chiếm phím',
  'Nhấn Esc => Đóng, về đúng màn đang đứng',
]);
C('P3', 'CL', 'Positive', 'Ctrl B thu gọn và mở lại menu', [
  'Nhấn Ctrl B => Sidebar chuyển sang chỉ icon',
  'Nhấn Ctrl B lần nữa => Sidebar mở lại đủ nhãn',
]);
C('P3', 'CL', 'Positive', 'Nhấn G rồi H về trang chủ', [
  'Đứng ở màn Lớp học, không focus ô nhập, nhấn G rồi H => Chuyển về trang chủ «Tổng quan»',
]);
C('P3', 'CL', 'Positive', 'Phím ? mở danh sách phím tắt', [
  'Không focus ô nhập, nhấn ? => Hiện danh sách phím tắt có Ctrl K, Ctrl B, G rồi H, ?',
  'Nhấn Esc => Đóng danh sách',
]);
C('P2', 'EG', 'Negative', 'Đang gõ trong ô nhập thì G, H, ? không kích hoạt phím tắt', [
  'Đặt con trỏ vào ô tìm trong danh sách, gõ «gh?» => Ô nhận đủ 3 ký tự; không chuyển trang, không mở danh sách phím tắt [ASSUMPTION — quy tắc web chung]',
  'Bấm ra ngoài ô, nhấn ? => Danh sách phím tắt mở (đối chứng)',
], { data: 'Chuỗi thăm dò «gh?»' });

G('UIWK › [ST] Menu và điều hướng');
C('P2', 'ST', 'State transition', 'Thu gọn menu rồi F5: ghi nhận trạng thái có được giữ không', [
  'Bấm «Thu gọn menu» => Sidebar chỉ còn icon',
  `Nhấn F5 => ${P('D-31', 'design không nói có nhớ trạng thái thu gọn; ghi nhận còn thu gọn hay mở lại')}`,
]);
C('P1', 'AUTHZ', 'Permission', 'Nhóm menu hiện theo vai trò', [
  'Đăng nhập BGD_A, đọc sidebar => Có nhóm «Tổ chức lớp», «Số liệu và chỉ số», «Nội dung»; lệch tên nhóm thì ghi «Spec mismatch»',
  'Đăng xuất, đăng nhập CB_A, đọc sidebar => Không có mục nào CB_A bấm vào rồi bị báo không có quyền; không có thao tác khóa số liệu (D-33 Q-EL-45)',
  'Gõ URL màn chỉ BGD_A dùng (lấy ở bước 1) khi đang là CB_A => Bị chặn, không hiện dữ liệu',
]);
C('P2', 'CL', 'Positive', 'Mục menu đang chọn nổi bật, breadcrumb khớp và bấm cấp cha về đúng trang', [
  'Bấm menu «Lớp học» => Mục «Lớp học» nổi bật; breadcrumb «Trang chủ / Tổ chức lớp / Lớp học»',
  'Mở chi tiết một lớp => Menu «Lớp học» vẫn nổi bật; breadcrumb thêm mã lớp',
  'Bấm «Lớp học» trên breadcrumb => Về danh sách lớp',
]);
C('P2', 'DT', 'Business rule', 'Huy hiệu số trên menu Lớp học, Điểm danh, Khóa số liệu khớp dữ liệu đang chờ', [
  'Đọc số huy hiệu trên 3 mục menu => Ghi lại 3 số',
  'Mở từng màn, đếm bản ghi tương ứng theo bộ lọc => Lớp học khớp tổng lớp; Điểm danh khớp số buổi chờ điểm danh; Khóa số liệu khớp số lớp đã kết thúc chưa khóa (D-32); huy hiệu nào không rõ đếm gì thì chép số, ghi «Spec mismatch»',
]);
C('P2', 'CL', 'Positive', 'Liên kết «Bỏ qua tới nội dung chính» nhận focus đầu tiên', [
  'Tải trang Lớp học, nhấn Tab một lần => Liên kết «Bỏ qua tới nội dung chính» hiện và đang focus',
  'Nhấn Enter, rồi Tab => Focus đi vào vùng nội dung, bỏ qua navbar và sidebar',
]);
C('P1', 'AUTHZ', 'Permission', '«Chuyển cổng» chỉ liệt kê cổng tài khoản có quyền', [
  'Đăng nhập BGD_A, bấm «Chuyển cổng» => Chỉ liệt kê cổng BGD_A vào được; không có nút «Chuyển cổng» thì ghi «Spec mismatch»',
  'Bấm từng cổng trong danh sách => Vào được, không báo không có quyền',
]);
C('P3', 'CL', 'Output conformance', 'Menu tài khoản có «Cài đặt hiển thị»', [
  'Bấm menu tài khoản ở navbar => Có mục «Cài đặt hiển thị»; không có thì ghi «Spec mismatch»',
]);

G('UIWK › [DT] Biến thể theo cổng');
C('P3', 'DT', 'Output conformance', 'Màu nền navbar khác nhau giữa AdminCenter và hai cổng còn lại', [
  'Mở cổng nghiệp vụ và cổng quản trị đơn vị => Navbar nền sáng (surface)',
  `Mở AdminCenter => Navbar nền đậm (primary-900); chưa có domain, tài khoản thì Blocked — ${P('Q-EL-194', 'design có AdminCenter; D-12 bám danh mục chức năng, D-13 chỉ có 4 domain, không có AdminCenter')}`,
], { pre: ['AdminCenter cần tài khoản vận hành VH_A (chưa có)'] });
C('P2', 'DT', 'Business rule', 'AdminCenter không có bộ chọn phạm vi, hai cổng còn lại có', [
  'Mở cổng nghiệp vụ => Navbar có «PHẠM VI ĐƠN VỊ»; không có thì ghi «Spec mismatch»',
  'Đăng nhập QTHT_A, mở cổng quản trị đơn vị => Navbar có «PHẠM VI QUẢN TRỊ»; không có thì ghi «Spec mismatch»',
  `Mở AdminCenter => Navbar hiện «MÔI TRƯỜNG», không có bộ chọn phạm vi; chưa có hệ thì Blocked — ${P('Q-EL-194', 'design có AdminCenter; D-13 không có domain')}`,
]);

// ───────── DANH SÁCH LỚP ─────────
S('UIWL', 'CongNghiepVu.dc.html', `${BGD}, màn Lớp học`);
const MOI_LOP = (them = '') => `BGD_A tạo mới lớp «{N}»${them} (chương trình, khóa học, giáo viên, điểm học mới cùng tiền tố)`;
const DONLOP = 'điểm danh, ghi danh, lớp, hồ sơ, điểm học, khóa học, chương trình';

G('UIWL › [DT] KPI');
C('P1', 'DT', 'Happy path', 'KPI «LỚP ĐANG MỞ» đếm lớp Đã công bố và Đang học', [
  'Đọc số «LỚP ĐANG MỞ» => Ghi số N0',
  'Tạo lớp mới ở trạng thái Nháp, tải lại màn => Số vẫn N0',
  'Công bố lớp, tải lại màn => Số = N0 + 1 (D-32 Q-EL-04)',
  'Kết thúc lớp, tải lại màn => Số = N0',
], { don: DONLOP, pre: ['Không ai khác đang tạo lớp trong phạm vi lúc chạy'] });
C('P1', 'DT', 'Business rule', 'KPI «BUỔI CHỜ ĐIỂM DANH» đếm buổi chưa có kết quả trong 7 ngày qua', [
  'Đọc số buổi chờ => Ghi số B0',
  `${MOI_LOP(' có 1 buổi hôm nay bắt đầu sau 10 phút, công bố, ghi danh 1 học viên')} => Lớp và buổi tạo được`,
  'Chờ qua giờ kết thúc buổi, không điểm danh, tải lại => Số = B0 + 1, ghi chú «trong 7 ngày qua»',
  'Điểm danh buổi đó, tải lại => Số = B0',
], { don: DONLOP });
C('P1', 'DT', 'Business rule', 'KPI «LƯỢT NGƯỜI HỌC» tăng ngay khi có mặt, chưa cần khóa', [
  'Đọc tổng, «Đã khóa», «chờ xác nhận» => Ghi số',
  `${MOI_LOP(', tạo 1 hồ sơ học viên QA-AUTOTEST, ghi danh, tạo 1 buổi, điểm danh Có mặt, chưa khóa')}, tải lại => Tổng tăng 1 ngay dù chưa khóa (D-17)`,
  `Đọc cách design chia «Đã khóa / chờ xác nhận» => ${P('D-17', 'design: lượt chỉ ghi nhận chính thức sau khi Giám đốc khóa, tách «chờ xác nhận»; D-17: có mặt ≥1 buổi là tính lượt ngay, không cần khóa')}`,
], { don: DONLOP, ref: 'CongNghiepVu.dc.html', pre: ['Giờ bắt đầu mỗi buổi = hiện tại + 10 phút (các buổi nối tiếp, không trùng); chờ qua giờ bắt đầu rồi mới điểm danh.'] });
C('P1', 'DT', 'Business rule', 'KPI «MỨC TĂNG LƯỢT HỌC» hiện Đạt / chưa đạt theo ngưỡng nhóm xã', [
  'Đăng nhập QTHT_A, đọc ngưỡng nhóm xã đang cấu hình cho xã của BGD_A => Ghi ngưỡng p (D-21)',
  'BGD_A mở màn Lớp học, đọc % mức tăng và nhãn => Dòng ngưỡng hiện đúng p; % cao hơn p rõ ràng thì «Đạt», thấp hơn rõ ràng thì không «Đạt» (D-31 Q-EL-86)',
]);
C('P2', 'EP', 'Negative', 'KPI mức tăng hiện «-» khi thiếu dân số hoặc số năm trước', [
  'Đăng nhập đơn vị chưa nhập dân số hoặc lượt năm trước, mở màn Lớp học => Ô mức tăng hiện «-», không hiện 0% hay «Đạt» (D-21)',
], { pre: ['Cần đơn vị chưa có dân số / số năm trước; không có → Blocked'] });
C('P2', 'DT', 'Business rule', 'Dòng «Kết hợp/trực tuyến %» khớp chỉ số 6', [
  'Đọc % và ngưỡng ở ô «LỚP ĐANG MỞ» => Ghi giá trị',
  'Mở màn «Chỉ số TT 42», đọc chỉ số 6 cùng năm => Hai giá trị % bằng nhau (D-21)',
]);

G('UIWL › [ST] Alert lớp chờ khóa');
C('P2', 'DT', 'Business rule', 'Số lớp trong Alert khớp số lớp «Chờ khóa số liệu»', [
  'Đọc số n trong «n lớp đã kết thúc nhưng chưa khóa số liệu» => Ghi n',
  'Lọc trạng thái «Chờ khóa số liệu» => Đúng n lớp',
]);
C('P2', 'ST', 'State transition', 'Không còn lớp chờ khóa thì Alert ẩn', [
  'Tạo lớp, kết thúc => Alert hiện, đếm có lớp mới',
  'Khóa mọi lớp chờ khóa trong phạm vi đơn vị thử, tải lại => Alert không còn',
], { don: DONLOP, pre: ['Chỉ chạy khi mọi lớp chờ khóa trong đơn vị đều là QA-AUTOTEST; còn lớp khác → Blocked, không khóa lớp của người khác'] });
C('P2', 'CL', 'Positive', '«Rà soát ngay» mở đúng danh sách lớp chờ khóa', [
  'Bấm «Rà soát ngay» => Mở danh sách chỉ gồm lớp đã kết thúc chưa khóa, số dòng bằng số trên Alert',
], { pre: ['Có ít nhất 1 lớp chờ khóa (Alert đang hiện)'] });

G('UIWL › [EP] Lọc và chip');
C('P2', 'EP', 'Positive', 'Chip «Đang lọc» phản ánh bộ lọc đang áp dụng', [
  'Chọn Hình thức = Kết hợp => Lưới chỉ còn lớp Kết hợp; khu «Đang lọc» có chip tương ứng hoặc ô lọc hiện giá trị đang chọn',
  'Chọn thêm một trạng thái => Lưới thỏa cả hai điều kiện; có đủ hai dấu hiệu lọc',
]);
C('P2', 'ST', 'Positive', 'Bỏ từng chip: lưới cập nhật, KPI không đổi', [
  'Ghi 4 số KPI, áp 2 bộ lọc => Có 2 chip',
  'Bấm xóa 1 chip => Chip mất, lưới mở rộng theo bộ lọc còn lại',
  'Đọc lại KPI => 4 số không đổi theo bộ lọc [ASSUMPTION]',
]);
C('P2', 'ST', 'Positive', '«Xóa tất cả» đưa bộ lọc về mặc định', [
  'Áp Hình thức và Trạng thái => Lưới thu hẹp',
  'Bấm «Xóa tất cả» => Hết chip; ô lọc về «Tất cả hình thức», «Tất cả trạng thái»; lưới về đủ số lớp ban đầu',
]);
C('P3', 'CL', 'Positive', '«Bộ lọc khác» mở được', [
  'Bấm «Bộ lọc khác» => Mở vùng lọc bổ sung, đóng lại được',
  `Chép tên các ô lọc => ${P('Q-EL-190', 'design không vẽ nội dung «Bộ lọc khác»')}`,
]);

G('UIWL › [DT] Chọn nhiều và khóa hàng loạt');
C('P1', 'ST', 'Positive', 'Thanh «Đã chọn n lớp» đếm đúng và «Bỏ chọn» xóa hết', [
  'Tick 2 dòng => Thanh hiện «Đã chọn 2 lớp», nút «Khóa số liệu», «Bỏ chọn»',
  'Tick thêm 1 dòng => «Đã chọn 3 lớp»',
  'Bấm «Bỏ chọn» => Không dòng nào còn tick, thanh ẩn',
]);
C('P0', 'DT', 'State transition', 'Khóa hàng loạt 2 lớp Chờ khóa: có xác nhận, cả hai thành Đã khóa', [
  'Tạo 2 lớp «{N} A», «{N} B», kết thúc cả hai => Cả hai ở trạng thái chờ khóa',
  `Tick 2 lớp, bấm «Khóa số liệu» => Có hộp xác nhận trước khi khóa; chưa đổi trạng thái; ${P('Q-EL-191', 'design có khóa hàng loạt; D-20 chỉ nói Ban giám đốc khóa, không nói khóa theo lô')}`,
  'Xác nhận => Cả hai lớp «Đã khóa»; Alert và huy hiệu giảm 2',
], { don: DONLOP });
C('P0', 'DT', 'Negative', 'Chọn lẫn lớp Đang học và Chờ khóa: lớp Đang học không bị khóa', [
  'Tạo lớp «{N} A» đã kết thúc và lớp «{N} B» đang học => Hai lớp đúng trạng thái',
  'Tick cả hai, bấm «Khóa số liệu» => Bị chặn hoặc chỉ áp cho lớp A, có thông báo nêu lớp B',
  'Tải lại, đọc trạng thái lớp B => Lớp B vẫn «Đang học» (D-32)',
], { don: DONLOP });
C('P1', 'DT', 'Business rule', 'Lớp «Cần kiểm tra» trong lô khóa thì đòi lý do', [
  'Tạo lớp «{N} A» bình thường và «{N} B» có dấu «Cần kiểm tra» (điểm danh ngoài giờ), cả hai đã kết thúc => Lớp B có dấu cảnh báo',
  'Tick cả hai, bấm «Khóa số liệu», kiểm nhãn lý do có dấu *; không nhập lý do => Nhãn lý do có dấu *; thiếu * → Failed. Báo lỗi tại trường lý do, giữ nguyên form, không khóa lớp B. Không hiện lỗi hoặc vẫn khóa → Failed (D-20). Chỉ câu chữ thông báo là [PENDING Q-EL-197]',
  `Nhập lý do, xác nhận => Khóa được; ${P('Q-EL-191', 'D-20: cảnh báo, khóa được, ghi lý do; chưa nói lý do chung cả lô hay từng lớp — ghi nhận')}`,
], { don: DONLOP });
C('P0', 'AUTHZ', 'Permission', 'Cán bộ không có nút khóa số liệu hàng loạt', [
  'Đăng nhập CB_A, mở màn Lớp học, tick 2 lớp chờ khóa => Không có nút «Khóa số liệu» (D-33 Q-EL-45)',
  'Đăng nhập BGD_A, tick cùng 2 lớp, không bấm khóa => Có nút «Khóa số liệu» (đối chứng)',
], { pre: ['Có 2 lớp QA-AUTOTEST đã kết thúc (dựng theo case khóa hàng loạt)'] });

G('UIWL › [CL] Hiển thị dòng');
C('P2', 'CL', 'Output conformance', 'Cột Lớp học có dòng phụ «mã · chương trình»', [
  `${MOI_LOP()} => Lớp xuất hiện trên lưới`,
  'Đọc ô Lớp học => Dòng 1 tên lớp; dòng 2 «mã lớp · tên chương trình» đúng như đã chọn',
], { don: DONLOP });
C('P2', 'BVA', 'Boundary', 'Cột «Buổi đã học» dạng x/y, lớp chưa học là 0/y', [
  `${MOI_LOP(' có 3 buổi trong tương lai')} => Cột Buổi đã học hiện «0/3»`,
  'Sửa buổi 1 sang hôm nay, chờ qua giờ học và điểm danh => Hiện «1/3»',
], { don: DONLOP });
C('P2', 'ST', 'Output conformance', 'Nhãn trạng thái có chữ và màu theo vòng đời', [
  'Xem lớp ở các trạng thái đang có => Mỗi nhãn có chữ rõ, màu khác nhau, không chỉ dựa vào màu',
  `Đối chiếu tên nhãn => ${P('D-32', 'design: «Sắp mở», «Đang học», «Chờ khóa số liệu», «Đã khóa»; D-32: Nháp → Đã công bố → Đang học → Đã kết thúc → Đã khóa («Chờ khóa số liệu» = đã kết thúc chưa khóa)')}`,
]);
C('P2', 'EP', 'Positive', 'Lớp Trực tuyến hiện «Trực tuyến» ở cột Điểm học tập', [
  `${MOI_LOP(' hình thức Trực tuyến')} => Lớp xuất hiện trên lưới`,
  'Đọc cột Điểm học tập => Hiện «Trực tuyến», không để trống',
], { don: DONLOP });
C('P3', 'BVA', 'Output conformance', 'Dòng «Hiển thị 1–n trên N lớp» đúng', [
  'Đọc dòng dưới bảng => n bằng số dòng trên trang 1; N bằng tổng lớp theo bộ lọc',
  'Sang trang cuối => Khoảng đầu–cuối đúng số dòng đang hiện, kết thúc bằng N',
]);

// ───────── TÀI KHOẢN ĐƠN VỊ ─────────
S('UIWA', 'CongQuanTriDonVi.dc.html', 'Đăng nhập QTHT_A (quản trị viên tỉnh), màn Người dùng › Tài khoản, cửa sổ 1366×768');
const MOI_TK = 'Thêm tài khoản cán bộ mới tên «{N}» (email, số điện thoại tổng hợp dạng thử, vai Cán bộ thôn)';
const DONTK = 'tài khoản';

G('UIWA › [DT] KPI');
C('P2', 'DT', 'Happy path', 'KPI TÀI KHOẢN và «trên n đơn vị» khớp lưới không lọc', [
  'Mở màn, bỏ hết chip lọc => Lưới hiện toàn bộ tài khoản',
  'So số ở ô TÀI KHOẢN với tổng ở dòng phân trang => Bằng nhau',
  'Đọc «trên n đơn vị» => n bằng số đơn vị khác nhau có tài khoản; không đếm được hết thì ghi số',
]);
C('P2', 'DT', 'Business rule', 'Hoạt động + Chờ kích hoạt + Tạm khóa bằng tổng tài khoản', [
  'Đọc 4 ô KPI => Đang hoạt động + Chờ kích hoạt + Tạm khóa = Tài khoản; có trạng thái khác làm lệch thì chép tên trạng thái, ghi «Spec mismatch»',
]);
C('P3', 'DT', 'Output conformance', 'Tỷ lệ % đang hoạt động đúng', [
  'Lấy số đang hoạt động chia tổng tài khoản => % trên ô bằng kết quả làm tròn 1 chữ số; khác cách làm tròn thì ghi số',
]);
C('P2', 'CL', 'Positive', '«Xem lý do» tài khoản tạm khóa hiện lý do', [
  `Bấm «Xem lý do» ở ô TẠM KHÓA => ${P('Q-EL-192', 'design có lý do tạm khóa; chưa rõ trong phạm vi không — ghi nhận màn mở ra')}`,
]);

G('UIWA › [ST] Trạng thái và lời mời');
C('P1', 'ST', 'State transition', 'Tài khoản mới hiện «Chờ kích hoạt», đăng nhập gần nhất «—»', [
  `${MOI_TK} => Tạo được, không cần cấp trên duyệt (D-27)`,
  `Tìm tài khoản trên lưới => Đăng nhập gần nhất «—»; trạng thái: ${P('Q-EL-192', 'design: «Chờ kích hoạt»; chép nhãn hệ thống')}`,
], { don: DONTK });
C('P1', 'ST', 'Positive', 'Gửi lại lời mời cho tài khoản chờ kích hoạt', [
  `${MOI_TK} => Tài khoản chờ kích hoạt`,
  `Bấm ··· hoặc «Cần gửi lại lời mời», chọn gửi lại => ${P('Q-EL-192', 'design có gửi lại lời mời; ghi nhận có chức năng và thông báo hay không')}`,
], { don: DONTK, pre: ['Email / số điện thoại thử do QA kiểm soát; không gửi tới địa chỉ người thật'] });
C('P1', 'ST', 'State transition', 'Đổi vai trò: hiệu lực ở lần đăng nhập kế tiếp', [
  `${MOI_TK}, kích hoạt và đăng nhập tài khoản đó ở trình duyệt khác => Đăng nhập được`,
  'QTHT_A đổi vai trò tài khoản đó => Lưu được; Alert nêu hiệu lực ở lần đăng nhập kế tiếp',
  `Ở phiên đang mở, tải lại trang => ${P('Q-EL-193', 'design: quyền cũ tới lần đăng nhập sau; chưa rõ thu hồi quyền / khóa có cắt ngay phiên không — ghi nhận')}`,
  'Đăng xuất, đăng nhập lại => Menu theo vai trò mới',
], { don: DONTK, pre: ['Không kích hoạt được tài khoản → Blocked'] });

G('UIWA › [AUTHZ] Dữ liệu cá nhân');
C('P1', 'AUTHZ', 'Permission', 'Điện thoại trên lưới bị che và response không trả số đầy đủ', [
  'Mở F12 › Network, tick Preserve log, tải lại màn => Cột Điện thoại dạng «0912 *** 678»',
  'Đọc response danh sách tài khoản => Không chứa số điện thoại đầy đủ',
]);

G('UIWA › [AUTHZ] Phạm vi');
C('P1', 'DT', 'Positive', 'Đổi phạm vi quản trị thì lưới và KPI đổi theo', [
  'Ghi 4 KPI ở «Toàn tỉnh» => Có số',
  'Chọn phạm vi một xã => Lưới chỉ còn tài khoản thuộc xã đó; KPI tính lại theo xã',
  'Chọn lại «Toàn tỉnh» => Số như bước 1',
]);
C('P0', 'AUTHZ', 'Permission', 'Quản trị xã chỉ thấy tài khoản trong phạm vi được giao', [
  'Đăng nhập quản trị xã (alias QTX_A), mở Tài khoản => Mọi dòng thuộc xã được giao',
  'Tìm đúng tên một tài khoản thuộc xã khác (đã thấy bằng QTHT_A) => Không ra kết quả',
  'Tìm đúng tên một tài khoản thuộc xã mình => Ra kết quả (đối chứng)',
], { pre: ['Có tài khoản quản trị xã; chưa có (Q-EL-01) → Blocked'] });
C('P2', 'ST', 'Positive', 'Bỏ chip «Cấp: Xã và Trung tâm» thì hiện thêm cấp tỉnh, thôn', [
  'Đọc lưới khi chip đang bật => Chỉ có tài khoản cấp xã và Trung tâm',
  'Xóa chip => Chip mất; lưới có thêm tài khoản cấp tỉnh và thôn, tổng không giảm',
]);

// ───────── ADMINCENTER ─────────
S('UIWAC', 'AdminCenter.dc.html', `Tài khoản đội vận hành VH_A trên AdminCenter (Q-EL-01). Phạm vi AdminCenter chờ Q-EL-194 (chưa có domain/tài khoản → Blocked). Khi mở được thì chấm bình thường các kỳ vọng dưới đây.`);

G('UIWAC › [DT] KPI và cảnh báo');
C('P2', 'DT', 'Happy path', 'Số nhánh, số đang triển khai, số bản nháp khớp lưới', [
  `Mở màn Nhánh tỉnh => Thấy 4 KPI và lưới nhánh tỉnh`,
  'Đếm dòng lưới theo tình trạng => NHÁNH TỈNH = tổng dòng = đang triển khai + bản nháp',
]);
C('P1', 'DT', 'Business rule', 'TENANT SẴN SÀNG bằng tổng x/5 trên 5 × số tỉnh', [
  `Cộng cột «Tenant sẵn sàng» của mọi nhánh => Tử số KPI bằng tổng; mẫu số = 5 × số nhánh tính`,
  'Tính tỷ lệ % => Khớp % hiển thị; mẫu số không tính bản nháp thì ghi nhận cách tính',
]);
C('P2', 'DT', 'Business rule', 'CHỜ GIAO QUYỀN khớp số nhánh chưa giao quyền', [
  `Đếm dòng «Chưa giao quyền» và so KPI => ${P('Q-EL-194', 'design: KPI 2 trong khi có nhánh nháp cũng chưa giao; ghi hai số, D-12 / D-13 không nói')}`,
]);
C('P1', 'ST', 'Error handling', 'Nhánh khởi tạo lỗi hiện Alert nêu tỉnh và bước lỗi, hết lỗi thì ẩn', [
  `Khi có nhánh «Lỗi cấu hình», mở màn => Alert nêu tên tỉnh và bước lỗi (vd bước 4/5)`,
  'Bấm «Xem chi tiết» => Mở đúng nhánh lỗi',
  'Sau khi đội vận hành sửa xong, tải lại => Alert không còn, SỰ CỐ MỞ giảm',
], { pre: ['Cần nhánh lỗi do đội vận hành dựng; không tự làm hỏng cấu hình'] });
C('P2', 'EG', 'Error handling', 'Thông báo lỗi khởi tạo không lộ chuỗi kết nối, stack trace', [
  `Đọc Alert và màn chi tiết nhánh lỗi => Không có connection string, mật khẩu, tên máy chủ CSDL, stack trace`,
  'Đọc response tương ứng ở Network => Cũng không chứa các thông tin trên',
]);

G('UIWAC › [ST] Trạng thái nhánh');
C('P2', 'ST', 'State transition', 'Nhãn tình trạng Bản nháp / Đang khởi tạo / Hoạt động / Lỗi cấu hình', [
  `Đọc cột Tình trạng => Nhãn thuộc 4 giá trị trên`,
  'Đối chiếu với cột Tenant sẵn sàng => Bản nháp 0/5; Hoạt động 5/5; lệch thì chép từng dòng',
]);
C('P2', 'DT', 'Output conformance', 'Cột Quản trị viên tỉnh hiện đúng theo lời mời', [
  `Nhánh đã mời chưa nhận => Hiện «Chưa giao quyền · Mời lúc …» đúng ngày mời`,
  'Nhánh đã nhận => Hiện tên và «Đã nhận quyền» đúng ngày nhận',
]);
C('P2', 'EP', 'Output conformance', 'Cột Giai đoạn hiện GĐ0 / GĐ1 / Chưa triển khai', [
  `Đọc cột Giai đoạn => Mỗi dòng một trong «GĐ0 · Chuẩn bị», «GĐ1 · MVP», «Chưa triển khai»`,
]);
G('UIWAC › [AUTHZ] Truy cập');
C('P0', 'AUTHZ', 'Permission', 'Tài khoản không thuộc đội vận hành mở URL AdminCenter bị chặn', [
  `Đăng nhập QTHT_A, gõ URL AdminCenter => Bị chặn, không hiện dữ liệu nhánh; chưa có URL thì Blocked`,
  'Đăng xuất, gõ URL lần nữa => Chuyển tới đăng nhập',
  'Đăng nhập VH_A => Vào được (đối chứng)',
]);

// ───────── CHI TIẾT LỚP ─────────
S('UIWCL', 'ChiTietDacTa.dc.html', `${BGD}, màn chi tiết một lớp`);

G('UIWCL › [ST] Điều hướng bản ghi');
C('P2', 'CL', 'Positive', 'Nút ‹ › chuyển bản ghi theo thứ tự và bộ lọc của danh sách', [
  'Ở danh sách lớp, lọc một trạng thái có ≥3 lớp, mở lớp thứ 2 => Đếm «Lớp 2 / n», n bằng số lớp theo bộ lọc',
  'Bấm › => Mở lớp thứ 3 của danh sách đã lọc, đếm 3 / n',
  'Bấm ‹ => Về lớp thứ 2',
]);
C('P2', 'BVA', 'Boundary', 'Bản ghi đầu khóa ‹, bản ghi cuối khóa ›', [
  'Mở lớp đầu danh sách => ‹ bị khóa, › bấm được',
  'Mở lớp cuối danh sách => › bị khóa, ‹ bấm được',
]);
C('P2', 'ST', 'Positive', '«Quay lại» giữ bộ lọc và trang đang đứng', [
  'Ở danh sách lọc trạng thái, sang trang 2 (nếu có), mở một lớp => Vào chi tiết',
  'Bấm «Danh sách lớp» => Về đúng trang 2 với bộ lọc cũ [ASSUMPTION]',
]);

G('UIWCL › [ST] Tabs');
C('P2', 'ST', 'Positive', 'Mỗi tab có URL riêng, F5 đúng tab', [
  'Bấm lần lượt Học viên, Buổi học, Điểm danh, Minh chứng, Lịch sử thay đổi => URL đổi theo tab (?tab=…)',
  'Ở tab Học viên nhấn F5 => Vẫn tab Học viên',
  'Dán URL vào thẻ mới => Mở đúng tab Học viên',
]);
C('P3', 'EG', 'Negative', '?tab= không tồn tại thì về Thông tin chung', [
  'Sửa URL thành ?tab=khong-co rồi Enter => Hiện tab «Thông tin chung», không trang trắng, không lỗi 500',
], { data: '?tab=khong-co' });
C('P3', 'ST', 'Positive', 'Back trình duyệt quay về tab trước', [
  'Mở Thông tin chung → Học viên → Buổi học => Đang ở Buổi học',
  'Nhấn Back => Về tab Học viên',
]);

G('UIWCL › [ST] Sửa tại chỗ');
C('P1', 'ST', 'Positive', 'Nút «Sửa» chỉ đổi section đó thành form', [
  'Ở lớp mới tạo, bấm «Sửa» ở «Thông tin lớp» => Section thành form, chân section có «Hủy», «Lưu thay đổi»',
  'Đọc section «Giáo viên và phụ trách» => Vẫn chế độ xem',
  'Bấm «Hủy» => Về chế độ xem',
], { don: 'lớp', pre: ['Lớp «{N}» vừa tạo, chưa khóa'] });
C('P1', 'ST', 'Positive', '«Lưu thay đổi» lưu đúng section, «Hủy» khôi phục giá trị', [
  'Sửa Mô tả thành «{N} mô tả 1», bấm «Lưu thay đổi», F5 => Mô tả mới được lưu; các trường khác không đổi',
  'Sửa Mô tả thành «{N} mô tả 2», bấm «Hủy» => Mô tả vẫn «mô tả 1»',
], { don: 'lớp', pre: ['Lớp «{N}» vừa tạo'] });
C('P1', 'ST', 'Error handling', 'Đổi tab hoặc rời trang khi chưa lưu thì hỏi xác nhận', [
  'Bấm «Sửa», đổi Mô tả, bấm tab Học viên => Hỏi xác nhận trước khi bỏ thay đổi',
  'Chọn ở lại => Vẫn ở form, chữ vừa nhập còn nguyên',
  'Bấm menu «Lịch học», chọn rời đi => Chuyển màn; mở lại lớp thấy Mô tả cũ',
], { don: 'lớp', pre: ['Lớp «{N}» vừa tạo'] });
C('P2', 'EP', 'Output conformance', 'Trường trống hiện «—», không ẩn', [
  'Tạo lớp không nhập trường không bắt buộc (Mô tả) => Tạo được',
  'Mở chi tiết => Vẫn có nhãn «Mô tả», giá trị «—»',
], { don: 'lớp' });

G('UIWCL › [CL] Hành động');
C('P2', 'CL', 'Output conformance', 'Chỉ một nút Primary là bước nghiệp vụ tiếp theo', [
  'Mở lớp đã kết thúc chưa khóa => Chỉ «Khóa số liệu» là nút chính; «Sửa thông tin» là nút phụ',
]);
C('P1', 'CL', 'Error handling', 'Hành động phá hủy nằm trong ··· và có modal xác nhận', [
  'Mở lớp Nháp vừa tạo, bấm ··· => Thao tác xóa / hủy nằm trong menu, không nằm ngoài header',
  'Chọn xóa => Có hộp xác nhận nêu đúng tên lớp',
  'Bấm «Hủy» => Lớp còn nguyên',
], { don: 'lớp', pre: ['Lớp Nháp «{N}» vừa tạo'] });

G('UIWCL › [BVA] Đáp ứng');
C('P2', 'BVA', 'Boundary', 'Rộng dưới 1280px thì cột phụ xuống dưới cột chính', [
  'Viewport 1366px => Tiến trình, Hoạt động gần đây, Lối tắt nằm cột phải',
  'Viewport 1279px => Cột phụ xuống dưới cột chính, không mất khối nào',
]);
C('P2', 'CL', 'Positive', 'Dưới 768px tabs cuộn ngang, hành động chính ở thanh đáy', [
  'Viewport 390×844, mở chi tiết lớp => Tabs cuộn ngang được tới «Lịch sử thay đổi»; trang không cuộn ngang',
  'Đọc đáy màn => Hành động chính nằm thanh đáy, không che nội dung cuối',
]);

R('ChiTietLopHoc.dc.html', `${BGD}, màn chi tiết lớp QA-AUTOTEST do case tạo`);
G('UIWCL › [DT] Header và Alert');
C('P2', 'CL', 'Happy path', 'Mở chi tiết lớp: badge trạng thái, hình thức và dòng meta đúng', [
  'Tạo lớp «{N}» hình thức Kết hợp, mở chi tiết => Cạnh tên có badge trạng thái và «Kết hợp»',
  'Đọc dòng meta => «Mã … · chương trình · Cập nhật <ngày giờ> bởi <tên BGD_A>» đúng với thao tác vừa làm',
], { don: 'lớp' });
C('P1', 'DT', 'Business rule', 'Alert buổi thiếu đếm đúng, «Xem buổi thiếu» tới đúng buổi', [
  'Tạo lớp 2 buổi đã qua giờ, điểm danh buổi 1, bỏ buổi 2 => Alert «Còn 1 buổi chưa có kết quả điểm danh»',
  'Bấm «Xem buổi thiếu» => Tới đúng buổi 2',
], { don: DONLOP, pre: ['Đặt giờ 2 buổi trong hôm nay, chờ qua giờ trước khi kiểm'] });
C('P1', 'DT', 'Business rule', 'Còn buổi chưa điểm danh vẫn khóa được', [
  'Tạo lớp có 1 buổi chưa điểm danh, kết thúc lớp => Alert buổi thiếu hiện; nút «Khóa số liệu» bấm được',
  'Bấm «Khóa số liệu», xác nhận => Lớp «Đã khóa» (D-20)',
], { don: DONLOP });

G('UIWCL › [DT] Dải tóm tắt');
C('P2', 'DT', 'Business rule', 'HỌC VIÊN và «sĩ số tối đa» khớp tab Học viên', [
  'Tạo lớp số lượng dự kiến 30, ghi danh 2 học viên => Ô HỌC VIÊN = 2, «sĩ số tối đa 30»',
  'Mở tab Học viên => Đúng 2 dòng, huy hiệu tab = 2',
], { don: DONLOP });
C('P2', 'DT', 'Business rule', 'BUỔI ĐÃ HỌC «x/y» và số buổi chờ điểm danh đúng', [
  'Tạo lớp 3 buổi: 1 đã điểm danh, 1 đã qua giờ chưa điểm danh, 1 tương lai => Lưu được',
  'Đọc ô BUỔI ĐÃ HỌC => x/y khớp tab Buổi học; ghi chú «1 buổi chờ điểm danh»; cách tính x chép lại nếu x tính cả buổi chưa điểm danh',
], { don: DONLOP });
C('P2', 'DT', 'Business rule', 'CHUYÊN CẦN tính Muộn, Về sớm là tham dự', [
  'Tạo lớp 1 buổi, 4 học viên; điểm danh Có mặt, Đi muộn, Về sớm, Vắng => Lưu được',
  'Đọc ô CHUYÊN CẦN => 75% (3/4) (D-19, D-32 Q-EL-126)',
], { don: DONLOP, pre: ['Giờ bắt đầu mỗi buổi = hiện tại + 10 phút (các buổi nối tiếp, không trùng); chờ qua giờ bắt đầu rồi mới điểm danh.'] });
C('P0', 'DT', 'Business rule', 'LƯỢT DỰ KIẾN bằng số học viên có mặt ít nhất 1 buổi', [
  'Tạo lớp 2 buổi, 3 học viên: HV1 có mặt cả 2, HV2 có mặt 1, HV3 vắng cả 2 => Lưu được điểm danh',
  'Đọc ô LƯỢT DỰ KIẾN => 2 (D-17)',
  `Đọc nhãn «Chờ xác nhận» và quy tắc ghi lượt => ${P('D-17', 'design: lượt «dự kiến», chỉ chính thức sau khi khóa; D-17: tính ngay, không cần khóa')}`,
], { don: DONLOP, pre: ['Giờ bắt đầu mỗi buổi = hiện tại + 10 phút (các buổi nối tiếp, không trùng); chờ qua giờ bắt đầu rồi mới điểm danh.'] });

G('UIWCL › [CL] Khối nội dung');
C('P2', 'DT', 'Business rule', 'Huy hiệu số trên tab khớp số bản ghi', [
  'Tạo lớp 2 buổi, 3 học viên => Tab Học viên 3, Buổi học 2',
  'Mở từng tab đếm dòng => Khớp huy hiệu; tab Minh chứng khớp số tệp',
], { don: DONLOP });
C('P2', 'ST', 'State transition', 'Tiến trình lớp hiện đúng mốc và ngày', [
  'Tạo lớp, công bố, chưa tới ngày học => Mốc Tạo lớp, Mở đăng ký có ngày hôm nay; Đang học, Kết thúc, Khóa số liệu ở trạng thái chờ',
  'Kết thúc lớp => Mốc Kết thúc hoàn tất; «Khóa số liệu» chờ Giám đốc',
], { don: 'lớp' });
C('P2', 'CL', 'Positive', '«Hoạt động gần đây» ghi đúng người, việc, giờ', [
  'Sửa Mô tả lớp mới tạo => Lưu được',
  'Đọc «Hoạt động gần đây» => Dòng đầu có tên BGD_A, việc vừa làm, giờ khớp đồng hồ',
], { don: 'lớp', pre: ['Lớp «{N}» vừa tạo'] });
C('P2', 'CL', 'Cross-module', '«Xuất danh sách học viên» tải tệp khớp tab Học viên', [
  'Tạo lớp «{N} L1», ghi danh 2 học viên «{N} HV1», «{N} HV2» => Tab Học viên 2 dòng',
  'Tạo lớp thứ hai «{N} L2», ghi danh «{N} HV3» => Tab Học viên của L2 có «{N} HV3» (đối chứng)',
  'Mở lại lớp «{N} L1», bấm «Xuất danh sách học viên» => Tải về tệp',
  'Mở tệp => Đúng 2 học viên HV1, HV2, không có HV3; tiếng Việt không lỗi font, CCCD / SĐT không lộ hơn quyền xem (D-33 Q-EL-11)',
], { don: DONLOP });
C('P2', 'ST', 'Cross-module', '«Xem trên trang công khai» với lớp đã kết thúc', [
  'Tạo lớp, công bố => Bấm «Xem trên trang công khai» mở đúng trang lớp',
  `Kết thúc lớp, bấm lại liên kết => Lớp không còn trên portal (D-24); ${P('D-24', 'design: vẫn có liên kết «Xem trên trang công khai» ở lớp đã kết thúc; D-24: lớp kết thúc / đã khóa không hiện trên portal')}`,
], { don: 'lớp' });

G('UIWCL › [ST] Đã khóa số liệu');
C('P1', 'ST', 'State transition', 'Lớp đã khóa có badge «Đã khóa» và Alert ghi ai khóa, khi nào', [
  'Tạo lớp, kết thúc, BGD_A khóa => Badge «Đã khóa»',
  'Đọc Alert => Nêu tên BGD_A và thời điểm khóa; không có Alert thì ghi «Spec mismatch»',
], { don: DONLOP });
C('P0', 'DT', 'Business rule', 'Sau khi khóa: nút Sửa ẩn hay còn và đòi lý do', [
  'Tạo lớp, kết thúc, khóa => Lớp «Đã khóa»',
  `Tìm nút «Sửa» => ${P('D-20', 'design: ẩn nút Sửa, có người «mở khóa»; D-20: sau khóa sửa được, bắt buộc ghi lý do')}`,
  `Nếu còn nút Sửa: đổi Mô tả, bỏ trống lý do, lưu => Ghi nhận; D-20 yêu cầu chặn khi thiếu lý do, ${P('D-20', 'design không cho sửa')}`,
], { don: DONLOP });

// ───────── CHI TIẾT HỌC VIÊN ─────────
S('UIWHV', 'ChiTietHocVien.dc.html', `${BGD}, chi tiết hồ sơ học viên`);
const HV = 'Tạo hồ sơ «{N}» (CCCD 12 số tổng hợp không trùng, SĐT thử)';
const DONHV = 'ghi danh, điểm danh, lớp, hồ sơ';

G('UIWHV › [AUTHZ] Che và hiện dữ liệu');
C('P0', 'AUTHZ', 'Permission', 'CCCD, SĐT mặc định che; response không chứa số đầy đủ', [
  `${HV} => Lưu được`,
  'Mở F12 › Network (Preserve log), mở chi tiết hồ sơ => CCCD dạng «0012 **** 3456», SĐT «0912 *** 678»',
  'Tìm số CCCD, SĐT đầy đủ trong mọi response => Không thấy',
], { don: 'hồ sơ' });
C('P0', 'AUTHZ', 'Happy path', 'Ban giám đốc và cán bộ được giao bấm «Hiện» thấy đủ', [
  `${HV} => Lưu được`,
  'BGD_A bấm «Hiện» ở CCCD và ở Điện thoại => Hiện đúng hai số đã nhập',
  'CB_A (được giao quản lý hồ sơ) mở cùng hồ sơ, bấm «Hiện» => Thấy đủ (D-33 Q-EL-11)',
], { don: 'hồ sơ' });
C('P0', 'AUTHZ', 'Permission', 'Vai khác không xem được CCCD đầy đủ', [
  `BGD_A: ${HV} => Lưu được`,
  'Đăng nhập GV_A (không được giao quản lý hồ sơ), mở hồ sơ => Không có nút «Hiện» hoặc bấm bị từ chối; vẫn che (D-33 Q-EL-11)',
  'BGD_A bấm «Hiện» => Thấy đủ (đối chứng)',
], { don: 'hồ sơ', pre: ['GV_A không vào được màn hồ sơ thì ghi nhận bị chặn là đạt bước 2'] });
C('P1', 'CL', 'Business rule', 'Mỗi lần xem đầy đủ được ghi nhật ký', [
  `${HV} => Lưu được`,
  'Bấm «Hiện» ở CCCD => Thấy đủ',
  'QTHT_A mở nhật ký, lọc theo thời điểm vừa bấm => Có dòng ghi BGD_A xem dữ liệu hồ sơ này; không có nơi xem nhật ký thì Blocked',
], { don: 'hồ sơ' });
C('P2', 'ST', 'State transition', 'F5 hoặc rời màn thì dữ liệu che lại', [
  `${HV} => Lưu được`,
  'Bấm «Hiện», nhấn F5 => Lại dạng che [ASSUMPTION]',
  'Bấm «Hiện», sang hồ sơ khác rồi Back => Lại dạng che [ASSUMPTION]',
], { don: 'hồ sơ' });

G('UIWHV › [DT] Dải tóm tắt');
C('P2', 'DT', 'Business rule', 'LỚP ĐÃ THAM GIA theo năm học khớp bảng', [
  `${HV}, ghi danh vào 2 lớp QA-AUTOTEST năm học hiện tại => Ghi danh được`,
  'Mở chi tiết => Ô LỚP ĐÃ THAM GIA = 2, ghi đúng năm học; bảng và huy hiệu tab cũng 2',
], { don: DONHV });
C('P1', 'DT', 'Business rule', 'LƯỢT NGƯỜI HỌC: 2 lớp có mặt là 2 lượt, tách đã khóa và chờ xác nhận', [
  `${HV}, học 2 lớp, có mặt mỗi lớp 1 buổi; khóa 1 lớp => Điểm danh và khóa được`,
  'Đọc ô LƯỢT NGƯỜI HỌC => 2 lượt (D-18, D-17)',
  `Đọc phần tách «đã khóa / chờ xác nhận» => ${P('D-17', 'design: «1 đã khóa · 1 chờ xác nhận», chưa chính thức trước khi khóa; D-17: tính lượt ngay, không cần khóa')}`,
], { don: DONHV, pre: ['Giờ bắt đầu mỗi buổi = hiện tại + 10 phút (các buổi nối tiếp, không trùng); chờ qua giờ bắt đầu rồi mới điểm danh.'] });
C('P2', 'DT', 'Business rule', 'BUỔI CÓ MẶT «x/y» và % đúng', [
  `${HV}, ghi danh lớp 2 buổi, điểm danh 1 Có mặt 1 Vắng => Lưu được`,
  'Đọc ô BUỔI CÓ MẶT => «1 / 2», 50%',
], { don: DONHV, pre: ['Giờ bắt đầu mỗi buổi = hiện tại + 10 phút (các buổi nối tiếp, không trùng); chờ qua giờ bắt đầu rồi mới điểm danh.'] });
C('P2', 'EP', 'Output conformance', 'Ô THẺ HỌC VIÊN đúng trạng thái đã cấp / chưa cấp', [
  `${HV}, chưa cấp thẻ => Ô THẺ không hiện «Đã cấp»`,
  'BGD_A cấp thẻ, tải lại => «Đã cấp», khối Thẻ có mã và ngày cấp hôm nay',
], { don: 'hồ sơ' });

G('UIWHV › [CL] Thẻ và đồng ý');
C('P2', 'CL', 'Positive', '«In thẻ» mở bản in đúng mã và tên', [
  `${HV}, cấp thẻ => Cấp được`,
  'Bấm «In thẻ» => Mở bản xem in có đúng họ tên, mã HV và mã QR; không in CCCD đầy đủ ngoài quyền',
], { don: 'hồ sơ' });
C('P2', 'CL', 'Positive', '«Xem biên bản» hiện đúng ngày và người ghi nhận đồng ý', [
  `${HV}, tick ghi nhận phiếu giấy đồng ý => Lưu được`,
  'Bấm «Xem biên bản» => Ngày = hôm nay, người ghi nhận = BGD_A (D-33 Q-EL-73)',
], { don: 'hồ sơ' });
C('P2', 'DT', 'Negative', 'Hồ sơ chưa có đồng ý: cảnh báo, không chặn', [
  `${HV}, không ghi nhận đồng ý => Vẫn lưu được (D-33 Q-EL-73)`,
  'Mở chi tiết, đọc khối Dữ liệu cá nhân => Có cảnh báo chưa có đồng ý, không hiện «Đã đồng ý»',
], { don: 'hồ sơ' });
