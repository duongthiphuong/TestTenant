// Quản lý · Khoá học · Lớp học · Buổi & lịch học
import { S, M, G, c } from './mbtt-lib.mjs';

const BGD = 'Đăng nhập app cán bộ bằng BGD_A';
const CB = 'Đăng nhập app cán bộ bằng CB_A, được giao tổ chức lớp (D-33)';

// ───────── QUẢN LÝ ─────────
S('UITQL', 'UIT - Quản lý');
M('Màn Quản lý', 'MB-TT-QuanLy.dc.html', BGD, 'Có số liệu ít nhất 2 năm học');

G('CL', 'Bộ chọn năm học');
c('Đổi năm học thì toàn bộ khối số liệu đổi cùng kỳ', 'P1', 'EP', 'PO', 'Năm hiện hành và 1 năm đã qua', [
  'Mở màn Quản lý, ghi 4 KPI, biểu đồ tháng, bảng thôn, hình thức, chuyên cần => Số liệu của năm học hiện hành',
  'Chọn năm học trước ở bộ chọn năm => KPI, biểu đồ tháng, thôn, hình thức, chuyên cần đều đổi; không khối nào còn số của năm cũ',
  'Chọn lại năm hiện hành => Trở về đúng các số đã ghi ở bước 1']);
c('Ghi chú kỳ số liệu khác nhau giữa năm hiện hành và năm đã qua', 'P1', 'DT', 'BR', '', [
  'Chọn năm học hiện hành => Ghi chú dạng «Số liệu đến <ngày>», ngày không sau hôm nay',
  'Chọn năm học đã qua => Ghi chú «Kết quả cả năm học»']);
c('Nhãn KPI và câu so sánh đổi theo năm hiện hành hay đã qua', 'P2', 'DT', 'OC', '', [
  'Chọn năm hiện hành => KPI ghi «Lớp đang mở», câu so «so với cùng kỳ»',
  'Chọn năm đã qua => KPI ghi «Lớp đã mở», câu so «so với năm trước»']);
c('Năm học không có dữ liệu hiển thị trạng thái rỗng', 'P2', 'EG', 'EH', 'Đơn vị hoặc năm chưa có lớp nào', [
  'Chọn năm học không có lớp => [PENDING D-31] ghi nhận, không chấm cách hiển thị rỗng; sàn chấm: không NaN, Infinity, trắng trang',
  'Cuộn hết màn => Không khối nào hiện số của năm khác'], { pre: ['Có năm học không có dữ liệu; không có thì Blocked'] });

G('CL', 'Nhất quán số học');
c('Tổng các cột tháng bằng KPI Lượt người học', 'P1', 'CL', 'BR', '', [
  'Chọn một năm học, ghi KPI «Lượt người học» => Có 1 số',
  'Bấm «Xem bảng số liệu» và cộng cột «Năm này» => Tổng bằng KPI; lệch thì ghi hai số (design mẫu: 64+112+131+109 = 416)']);
c('Cột Chênh lệch bằng Năm này trừ Năm trước ở từng tháng', 'P1', 'CL', 'OC', '', [
  'Bấm «Xem bảng số liệu» => Hiện bảng Tháng, Năm này, Năm trước, Chênh lệch',
  'Tính từng dòng => Chênh lệch = Năm này − Năm trước, có dấu +/−; số khớp cột trên biểu đồ']);
c('Tỉ lệ thôn so chỉ tiêu tính đúng và vượt 100% không tràn thanh', 'P1', 'BVA', 'BD', 'Một thôn đạt dưới và một thôn vượt chỉ tiêu', [
  'Cuộn tới khối thôn/bản/tổ => Mỗi dòng có số đạt, chỉ tiêu, %',
  'Tính lại đạt/chỉ tiêu cho từng dòng => % khớp số tính (làm tròn: ghi nhận)',
  'Xem dòng trên 100% => Nhãn % đúng, thanh không tràn khỏi khung, vạch chỉ tiêu vẫn thấy'], { pre: ['Có thôn vượt chỉ tiêu; không có thì Blocked vế vượt'] });
c('Tổng lớp theo 4 hình thức và tỉ lệ trực tuyến kết hợp khớp', 'P1', 'CL', 'BR', '', [
  'Ghi số lớp Trực tiếp, Kết hợp, Trực tuyến, Video bài giảng => Có 4 số',
  'Cộng 4 số => Bằng tổng «N lớp trong năm học»',
  'Tính (Trực tuyến + Kết hợp)/tổng => Khớp «Trực tuyến và kết hợp: x%»; video có tính vào hay không: [PENDING Q-EL-172] ghi nhận, không chấm']);
c('Ẩn hiện bảng số liệu giữ nguyên năm đang chọn', 'P2', 'ST', 'PO', '', [
  'Chọn năm học trước, bấm «Xem bảng số liệu» => Bảng hiện số của năm đã chọn',
  'Bấm «Ẩn bảng số liệu» => Bảng đóng, bộ chọn vẫn là năm trước']);
c('Chỉ số trực tuyến theo năm học lệch cách tính theo năm dương lịch', 'P2', 'DT', 'BR', 'Một lớp kết thúc tháng 12 và một lớp tháng 3 cùng năm học', [
  'Mở khối «Lớp học theo hình thức» của năm học hiện hành => Có dòng «ngưỡng nhóm 2 ≥ 20%»',
  'Đối chiếu kỳ tính của tỉ lệ => [PENDING Q-EL-89] ghi nhận, không chấm: design hiển thị theo năm học; D-34 tính chỉ số 6 theo năm dương lịch']);
c('Nguồn mục tiêu chuyên cần 80% trên biểu đồ tuần', 'P3', 'CL', 'OC', '', [
  'Cuộn tới «Tỷ lệ chuyên cần theo tuần» => Có đường «Mục tiêu 80%», 8 tuần',
  'Tìm nơi cấu hình mục tiêu => [PENDING Q-EL-179] ghi nhận, không chấm nguồn của 80%']);
c('Màn Quản lý thiếu khối 06 chỉ số và cảnh báo', 'P2', 'CL', 'OC', 'STT 109–111', [
  'Cuộn hết màn Quản lý => Có các khối theo design',
  'Tìm khối 06 chỉ số và cảnh báo => Ghi Spec mismatch nếu không có: danh mục STT 109–111 yêu cầu, design không vẽ']);
c('Danh sách thôn có «Nhà văn hóa xã» đứng chung', 'P3', 'CL', 'BR', '', [
  'Xem khối lượt theo thôn/bản/tổ => Liệt kê các thôn/bản và chỉ tiêu',
  'Tìm dòng «Nhà văn hóa xã» => Ghi Spec mismatch nếu đứng chung danh sách thôn: đây là điểm học của Trung tâm (D-15), lượt tính theo xã của học viên (D-18)']);

G('CL', 'Điều hướng và badge');
c('Sáu thẻ điều hướng mở đúng màn', 'P2', 'CL', 'PO', 'Khoá học, Lịch học, Hồ sơ học viên, Thẻ QR, Đăng ký học, Khảo sát', [
  'Lần lượt bấm từng thẻ trong 6 thẻ, sau mỗi thẻ quay lại => Mỗi thẻ mở đúng màn cùng tên',
  'Bấm quay lại từ màn cuối => Về màn Quản lý, giữ năm học đang chọn']);
c('Badge Lịch học, Hồ sơ, Đăng ký khớp số việc trong màn đích', 'P2', 'CL', 'CM', '', [
  'Ghi 3 số badge => Có số hoặc ẩn',
  'Mở từng màn đích, đếm việc cần xử lý => [PENDING D-31] ghi nhận, không chấm cách đếm; ghi badge và số đếm được',
  'Xử lý 1 yêu cầu đăng ký do case tạo rồi quay lại => Badge Đăng ký giảm 1'], { d: true, pre: ['Có 1 yêu cầu đăng ký {T} đang chờ duyệt'] });
c('Đóng quản lý trung tâm về màn cá nhân cán bộ', 'P2', 'ST', 'PO', '', [
  'Bấm «Đóng quản lý trung tâm» => Về màn cá nhân của cán bộ, không đăng xuất']);
c('Cán bộ Trung tâm chỉ thấy thẻ và số liệu trong phạm vi lớp được giao', 'P1', 'AUTHZ', 'PM', 'Lớp A được giao, lớp B không giao', [
  'BGD_A mở Quản lý, ghi KPI => Số gồm cả lớp A và B',
  'CB_A mở Quản lý => Số và danh sách chỉ trong phạm vi được giao (D-33 Q-EL-12); thẻ chỉ Ban giám đốc dùng thì ẩn hoặc bị chặn'], { d: true, pre: ['BGD_A tạo lớp A và B tên {T}, chỉ giao CB_A lớp A'] });

// ───────── KHOÁ HỌC ─────────
S('UITKH', 'UIT - Khóa học');
M('Danh sách khoá học', 'MB-TT-KhoaHoc.dc.html', BGD);
G('DT', 'Lọc và thẻ khoá');
c('Chip trạng thái kết hợp ô tìm lấy giao hai điều kiện', 'P1', 'DT', 'CB', 'Hai khoá cùng từ khoá, khác trạng thái', [
  'Gõ «{T}» vào ô tìm => Hiện cả 2 khoá của case',
  'Bấm chip «Mở đăng ký» => Chỉ còn khoá đang mở đăng ký khớp từ khoá',
  'Bấm chip «Đã kết thúc» => Chỉ còn khoá đã kết thúc khớp từ khoá; không có thì hiện «Không có khoá học phù hợp»'], { d: true, pre: ['Tạo 2 khoá tên {T}: một đang mở đăng ký, một đã kết thúc'] });
c('Số trên chip bằng số thẻ khi chọn chip', 'P2', 'CL', 'OC', '', [
  'Ghi số trên 4 chip => Tất cả ≥ từng chip còn lại',
  'Lần lượt chọn từng chip và đếm thẻ => Số thẻ bằng số trên chip']);
c('Đổi chip khi đang có từ khoá vẫn giữ từ khoá', 'P2', 'ST', 'PO', 'Từ khoá: «trồng»', [
  'Gõ từ khoá => Danh sách lọc theo tên',
  'Đổi sang chip khác => Ô tìm còn nguyên từ khoá, kết quả thoả cả hai']);
c('Số lớp, lớp ở thôn, học viên, số buổi trên thẻ khớp màn chi tiết', 'P2', 'CL', 'CM', '', [
  'Ghi «N Lớp · n ở thôn», x/y học viên, số buổi trên một thẻ => Có đủ số',
  'Mở chi tiết khoá đó => Số lớp, học viên x/y, số buổi trùng khớp; số lớp ở thôn khớp đơn vị của từng lớp']);
c('Thẻ khoá video hiển thị đúng dạng dữ liệu thay cho số buổi', 'P2', 'EP', 'OC', 'Khoá hình thức Video bài giảng', [
  'Tìm khoá {T} => Thẻ có nhãn hình thức Video bài giảng',
  'Đọc dòng thời lượng trên thẻ => Hiện số bài giảng / thời hạn học, không hiện «N buổi»'], { d: true, pre: ['Tạo khoá video {T} có 2 bài giảng'] });
c('Chạm thẻ mở chi tiết đúng theo hình thức', 'P2', 'EP', 'PO', '4 hình thức', [
  'Chạm lần lượt thẻ Trực tiếp, Trực tuyến, Kết hợp, Video => Mỗi lần mở chi tiết đúng khoá, nhãn hình thức trùng thẻ'], { pre: ['Có đủ 4 hình thức; thiếu hình thức nào thì Blocked vế đó'] });
c('Không có thao tác công bố khoá và chip Nháp, Đã khóa trên danh sách', 'P2', 'CL', 'BR', '', [
  'Xem dãy chip => [PENDING D-32] ghi Spec mismatch, không chấm: design chỉ có Tất cả/Mở đăng ký/Đang học/Đã kết thúc; D-32 có vòng đời lớp Nháp → Đã công bố → … → Đã khóa',
  'Tìm thao tác công bố trên danh sách và chi tiết khoá => [PENDING Q-EL-175] ghi nhận, không chấm: design không có; D-24 Trung tâm công bố lớp']);

M('Tạo khoá học', 'MB-TT-KhoaHoc-Tao*.dc.html', BGD, 'Mở màn «Tạo khoá học»');
const DU = 'điền đủ mọi trường * hợp lệ với tên {T}';
G('EP', 'Happy path');
c('Tạo khoá rồi soạn bài giảng, khoá có trong danh sách và bài Đã soạn', 'P0', 'ST', 'HP', 'Hình thức Trực tiếp, 2 buổi, 2 giờ', [
  `Ở màn tạo, ${DU} => Không có lỗi tại trường`,
  'Bấm «Tạo khoá học» => Khoá {T} có trong danh sách với đúng tên, chương trình, hình thức',
  'Mở chi tiết khoá, chọn buổi 1 để soạn => Mở màn Soạn bài giảng',
  'Nhập tên bài, thêm video, bấm «Lưu» => Bài hiện nhãn «Đã soạn» ở chi tiết khoá'], { d: true });
G('DT', 'Đổi hình thức');
c('Hình thức Trực tiếp có số buổi, số giờ và không có nền tảng trực tuyến', 'P1', 'DT', 'BR', 'Hình thức: Trực tiếp', [
  'Chọn hình thức «Trực tiếp» => Có «Số buổi mỗi lớp*», «Số giờ mỗi buổi*»; không có «Nền tảng học trực tuyến*», «Thời hạn học*»']);
c('Hình thức Trực tuyến hiện trường Nền tảng học trực tuyến bắt buộc', 'P1', 'DT', 'BR', 'Hình thức: Trực tuyến', [
  'Chọn «Trực tuyến» => Có «Nền tảng học trực tuyến*», mặc định «Phòng học trực tuyến của hệ thống»',
  'Đọc gợi ý dưới trường => Ghi «Điểm danh tự động…»: [PENDING D-33] ghi Spec mismatch, không chấm; D-33 vào phòng không tự tick Có mặt']);
c('Hình thức Kết hợp có cả số buổi và nền tảng trực tuyến', 'P1', 'DT', 'BR', 'Hình thức: Kết hợp', [
  'Chọn «Kết hợp» => Có «Số buổi mỗi lớp*», «Số giờ mỗi buổi*» và «Nền tảng học trực tuyến*»']);
c('Hình thức Video bài giảng đổi sang thời hạn học và số bài giảng chỉ đọc', 'P1', 'DT', 'BR', 'Hình thức: Video bài giảng', [
  'Chọn «Video bài giảng» => Có «Thời hạn học*» (ngày), «Số bài giảng» chỉ đọc, «Cho phép tải bài giảng về máy»; không có Số buổi/Số giờ',
  'Chạm ô «Số bài giảng» => Không nhập được',
  'Đối chiếu danh mục hình thức => [PENDING Q-EL-172] ghi nhận, không chấm: design có hình thức thứ 4; STT 12 có 3 hình thức']);
c('Đổi qua lại hình thức không lưu trường đang ẩn', 'P1', 'ST', 'BR', 'Trực tuyến → Trực tiếp', [
  'Chọn Trực tuyến, nhập Tên {T}, Giới thiệu, chọn nền tảng => Trường hiện đủ',
  'Đổi sang Trực tiếp => Tên và Giới thiệu còn nguyên; trường nền tảng ẩn',
  'Nhập số buổi, số giờ, các trường * và bấm «Tạo khoá học» => Tạo được khoá',
  'Mở chi tiết khoá => Hình thức Trực tiếp; không có thông tin nền tảng trực tuyến'], { d: true });
c('Bốn biến thể chỉ khác hình thức chọn sẵn', 'P2', 'CL', 'OC', '4 lối vào theo file design', [
  'Mở màn tạo khoá và đổi lần lượt 4 hình thức => Bố cục phần Thông tin chung, Người học, Điều kiện giống nhau',
  'Ở Video, đọc chữ đầu màn và gợi ý => Gợi ý nói về bài giảng và thời hạn học, không nhắc buổi/lớp học trực tiếp; lệch thì chép nguyên văn']);
G('EG', 'Bỏ trống trường bắt buộc');
for (const [f, ht] of [['Tên khoá học', 'Trực tiếp'], ['Chương trình', 'Trực tiếp'], ['Nền tảng học trực tuyến', 'Trực tuyến'], ['Giới thiệu', 'Trực tiếp'], ['Số buổi mỗi lớp', 'Trực tiếp'], ['Số giờ mỗi buổi', 'Trực tiếp'], ['Thời hạn học', 'Video bài giảng'], ['Đối tượng', 'Trực tiếp']]) {
  c(`Không tạo được khoá khi bỏ trống ${f} (${ht})`, 'P1', 'EG', 'VA', `${f}: để trống; trường khác hợp lệ`, [
    `Chọn hình thức ${ht}, điền đủ trừ «${f}» => Trường «${f}» trống; nếu không cho để trống (có giá trị sẵn) thì ghi nhận`,
    'Bấm «Tạo khoá học» => Không tạo; có thông báo tại trường này, dữ liệu đã nhập còn nguyên',
    'Tìm {T} ở danh sách => 0 dòng'], { d: true });
}
c('Tắt Miễn phí mà bỏ trống học phí thì không tạo được khoá', 'P1', 'DT', 'VA', 'Miễn phí: tắt; Học phí: trống', [
  'Điền đủ trường khác, tắt «Miễn phí» => Ô học phí bật, đơn vị «đồng / học viên»',
  'Để trống học phí, bấm «Tạo khoá học» => Không tạo; báo tại ô Học phí',
  'Nhập 500000, bấm lại (đối chứng) => Tạo được; chi tiết hiện học phí 500.000 (có thu tiền hay không: [PENDING Q-EL-161] ghi nhận, không chấm)'], { d: true });
G('DT', 'Điều kiện hoàn thành');
c('Tắt cả ba điều kiện thì không tạo được khoá', 'P0', 'DT', 'BR', 'Tham dự, Xem video, Kiểm tra: đều tắt', [
  'Tắt cả 3 toggle điều kiện => Hiện «Bật ít nhất 1 điều kiện để xét hoàn thành khoá học.»',
  'Điền đủ trường khác, bấm «Tạo khoá học» => Không tạo được',
  'Bật lại 1 điều kiện, bấm «Tạo khoá học» => Cảnh báo mất; tạo được khoá'], { d: true });
c('Stepper số buổi tối thiểu không xuống dưới biên và không vượt số buổi', 'P1', 'BVA', 'BD', 'Số buổi mỗi lớp 3', [
  'Nhập số buổi 3, bật «Tham dự đủ số buổi» => Hiện stepper «/ 3»',
  'Bấm + tới khi không tăng => Không vượt 3',
  'Bấm − tới khi không giảm => Không âm; [PENDING D-31] ghi nhận giá trị nhỏ nhất, không chấm']);
c('Giảm số buổi dưới điều kiện đã đặt thì điều kiện được điều chỉnh hoặc cảnh báo', 'P1', 'BVA', 'BR', 'Số buổi 10 → 5; điều kiện 8', [
  'Nhập số buổi 10, đặt điều kiện 8 buổi => Hiện 8 / 10',
  'Sửa số buổi mỗi lớp thành 5 => Điều kiện tự hạ ≤ 5 hoặc có cảnh báo; không còn trạng thái 8 / 5 mà không báo']);
c('Stepper điểm tối thiểu nằm trong thang 10', 'P1', 'BVA', 'BD', 'Thang 10', [
  'Bật «Đạt bài kiểm tra cuối khoá» => Hiện stepper «Điểm tối thiểu / 10»',
  'Bấm + tới khi không tăng => Không vượt 10',
  'Bấm − tới khi không giảm => Không dưới 0']);
c('Dòng Điều kiện hoàn thành chỉ đọc khớp toggle và stepper', 'P1', 'DT', 'OC', 'Bật buổi 8 và điểm 5', [
  'Bật điều kiện buổi (8) và kiểm tra (5) => Dòng «Điều kiện hoàn thành*» nêu cả 8 buổi và điểm 5',
  'Tắt điều kiện kiểm tra => Dòng không còn nhắc điểm',
  'Chạm vào dòng đó => Không nhập tay được']);
c('Hai khối Điều kiện và cấp chứng nhận lặp trên màn phải cùng một giá trị', 'P1', 'CL', 'OC', '', [
  'Cuộn hết màn tạo => Đếm số khối điều kiện/cấp chứng nhận; design có 2 khối trùng: bản giao có 2 khối là lỗi Spec mismatch',
  'Nếu có 2 khối, đổi số buổi và toggle chứng nhận ở khối 1 => Khối 2 đổi theo; lưu chỉ một giá trị']);
G('ST', 'Lưu');
c('Tạo khoá học đủ dữ liệu thì giá trị lưu khớp đã nhập', 'P0', 'EP', 'HP', 'Tên {T}; Kết hợp; 3 buổi × 2 giờ; miễn phí; cấp chứng nhận bật', [
  'Nhập đủ theo test data, chọn ảnh bìa hợp lệ => Ảnh xem trước hiện',
  'Bấm «Tạo khoá học» => Khoá {T} xuất hiện trong danh sách',
  'Mở chi tiết, tải lại => Chương trình, hình thức, thời lượng, đối tượng, học phí, điều kiện, chứng nhận, ảnh bìa đúng đã nhập'], { d: true });
c('Lưu nháp khi còn thiếu trường bắt buộc', 'P1', 'ST', 'ST', 'Chỉ nhập Tên {T}', [
  'Chỉ nhập tên, bấm «Lưu nháp» => [PENDING Q-EL-175] ghi nhận, không chấm trường nào bắt buộc khi lưu nháp; sàn: không lỗi trắng trang',
  'Nếu lưu được, mở lại khoá nháp => Tên giữ nguyên; người dân không thấy khoá trên portal'], { d: true });
c('Rời màn khi đã nhập dở thì hỏi xác nhận', 'P1', 'ST', 'EH', '', [
  'Nhập tên {T} và giới thiệu => Form có dữ liệu chưa lưu',
  'Bấm quay lại => Có hộp hỏi rời màn',
  'Chọn ở lại => Dữ liệu còn nguyên'], { d: true });

M('Chi tiết khoá học', 'MB-TT-KhoaHoc-ChiTiet*.dc.html', BGD);
const KHOA = 'BGD_A tạo khoá {T} (3 buổi) và 2 lớp thuộc khoá, ghi danh 2 học viên {T}';
G('CL', 'Thông tin và số liệu');
c('Chỗ còn trống bằng tổng sĩ số dự kiến trừ học viên', 'P1', 'CL', 'BR', '2 lớp sĩ số 20 và 30; ghi danh 2', [
  'Mở chi tiết khoá {T} => Hiện Lớp 2, Học viên 2/50',
  'Đọc «Chỗ còn trống» => Bằng 48',
  'Ghi danh thêm 1 học viên, tải lại => Học viên 3/50, chỗ trống 47'], { d: true, pre: [KHOA] });
c('Số trên tab bằng số dòng trong tab', 'P2', 'CL', 'OC', '', [
  'Mở chi tiết khoá, đọc «Lớp học (N)» và «Buổi học (M)» => Có 2 số',
  'Mở từng tab và đếm dòng => Số dòng bằng N và M']);
c('Tab mặc định là Buổi học và đổi tab giữ vị trí cuộn', 'P2', 'ST', 'PO', '', [
  'Mở chi tiết khoá từ danh sách => Tab «Buổi học» đang chọn',
  'Cuộn tới giữa danh sách, chuyển tab «Lớp học» rồi quay lại => Không nhảy về đầu màn; đúng tab']);
c('Nút Sửa mở form đã điền đúng khoá đang xem', 'P1', 'EP', 'PO', '', [
  'Mở khoá {T}, bấm «Sửa» => Mở form sửa, mọi trường có đúng giá trị của khoá {T} (design trỏ sang màn Tạo: form trống là Failed)',
  'Đổi giới thiệu, lưu => Chi tiết hiện nội dung mới; không sinh khoá thứ hai'], { d: true, pre: [KHOA] });
G('CL', 'Tài liệu và bài giảng');
c('Gỡ tài liệu phải xác nhận và mất hẳn sau tải lại', 'P0', 'ST', 'ST', 'Tệp PDF {T}.pdf', [
  'Bấm «Tải tệp lên», chọn tệp => Tệp hiện trong «Tài liệu học tập»',
  'Bấm «Gỡ <tên tệp>» => Có hộp xác nhận (design không có: xóa ngay là Failed)',
  'Chọn huỷ => Tệp còn',
  'Gỡ lại và xác nhận, tải lại màn => Không còn tệp'], { d: true, pre: ['BGD_A tạo khoá {T}'] });
c('Bài giảng Bản nháp không hiện cho học viên', 'P0', 'DT', 'PM', 'Bài A «Lưu», bài B «Lưu nháp»', [
  'Soạn bài A rồi «Lưu», bài B rồi «Lưu nháp» => A nhãn «Đã soạn», B «Bản nháp»',
  'Đăng nhập DAN_A đã ghi danh, mở khoá/lớp => Thấy bài A (đối chứng); không thấy bài B'], { d: true, pre: ['Khoá {T} có lớp đã công bố; DAN_A tự đăng ký (D-11) và đã ghi danh'] });
c('Số buổi tự tạo đúng số buổi đã nhập và đủ 3 trạng thái soạn', 'P1', 'BVA', 'BR', 'Số buổi: 3', [
  'Mở khoá {T}, tab «Buổi học» => Có đúng 3 buổi, ghi chú «Tự tạo 3 buổi…», tất cả «Chưa soạn»',
  'Soạn buổi 1 «Lưu», buổi 2 «Lưu nháp» => Buổi 1 «Đã soạn», buổi 2 «Bản nháp», buổi 3 «Chưa soạn»'], { d: true, pre: ['BGD_A tạo khoá {T} 3 buổi'] });
c('Nút Tạo bài kiểm tra ở khoá mở bài kiểm tra cấp khoá', 'P1', 'ST', 'CM', '', [
  'Mở khoá {T}, bấm «Tạo bài kiểm tra» => [PENDING Q-EL-173] ghi nhận, không chấm: design mở màn kiểm tra của một lớp, trong khi màn Xem ghi «soạn ở khoá học»',
  'Lưu bài kiểm tra rồi mở lại khoá => Thẻ «Bài kiểm tra» của khoá hiện bài vừa lưu; lệch thì chép nơi bài được gắn'], { d: true, pre: [KHOA] });
G('CL', 'Lớp của khoá');
c('Thêm lớp tạo lớp mới gắn đúng khoá', 'P1', 'EP', 'PO', 'Tên lớp {T}', [
  'Ở khoá {T}, tab «Lớp học», bấm «Thêm lớp» => Form tạo lớp trống, khoá điền sẵn (design trỏ form sửa: mở dữ liệu lớp cũ là Failed)',
  'Nhập đủ, lưu => Số trên tab tăng 1, lớp mới nằm trong khoá; lớp cũ không đổi'], { d: true, pre: [KHOA] });
c('Chạm thẻ lớp mở chi tiết lớp chứ không mở form sửa', 'P1', 'EP', 'PO', 'Lớp «Mở đăng ký»', [
  'Ở tab «Lớp học», chạm thẻ lớp «Mở đăng ký» => Mở màn Chi tiết lớp đúng tên (design trỏ form sửa: mở form sửa là Failed)'], { d: true, pre: [KHOA] });
c('Tìm lớp theo tên lớp và theo đơn vị', 'P2', 'EP', 'PO', 'Tên lớp; tên thôn tổ chức', [
  'Gõ một phần tên lớp => Chỉ còn lớp khớp tên',
  'Gõ tên đơn vị tổ chức => Ra các lớp của đơn vị đó; không ra thì ghi nhận thuộc tính tìm được',
  'Gõ chuỗi không có => Hiện «Không có lớp phù hợp»'], { d: true, pre: [KHOA] });
G('DT', 'Khác biệt biến thể');
c('Khoá trực tuyến ghi điểm danh tự động trên thẻ lớp', 'P1', 'DT', 'BR', 'Khoá Trực tuyến', [
  'Mở chi tiết khoá trực tuyến, tab «Lớp học» => Thẻ lớp ghi «Phòng học trực tuyến · điểm danh tự động»',
  'DAN_A vào phòng học trong giờ, cán bộ mở phiếu điểm danh => [PENDING D-33] ghi Spec mismatch, không chấm: design tự điểm danh; D-33 chỉ ghi thời gian tham dự, không tự tick «Có mặt»'], { d: true, pre: ['Khoá trực tuyến {T} có lớp đang trong giờ; DAN_A đã ghi danh'] });
c('Khoá video có số bài giảng ở đầu màn bằng số dòng danh sách', 'P1', 'CL', 'OC', 'Khoá video 3 bài', [
  'Mở chi tiết khoá video {T} => Đọc số bài ở dòng «Thời lượng»',
  'Đếm dòng «Bài giảng video» và số trên tab => Ba số bằng nhau (design ghi 4 nhưng liệt kê 3); tổng phút bằng tổng các bài'], { d: true, pre: ['BGD_A tạo khoá video {T} có 3 bài'] });
c('Khoá video thẻ lớp ghi tự học và cán bộ phụ trách', 'P2', 'DT', 'OC', '', [
  'Mở khoá video, tab «Lớp học» => Thẻ lớp ghi «Tự học · mở từ <ngày mở>» và «Cán bộ phụ trách: <tên>», không có thứ/giờ/địa điểm']);

M('Soạn bài giảng', 'MB-TT-SoanBai.dc.html', BGD, 'BGD_A tạo khoá {T}, mở màn soạn bài của buổi 1');
const VID = 'Video mp4 hợp lệ ngắn';
G('ST', 'Bắt buộc và trạng thái');
for (const [f, d] of [['Tên bài giảng', 'Tên trống; video hợp lệ'], ['Video bài giảng', 'Video trống; tên {T}']]) {
  c(`Không Lưu được bài khi bỏ trống ${f}`, 'P1', 'EG', 'VA', d, [
    `Nhập đủ trừ «${f}» => Trường còn trống`,
    'Bấm «Lưu» => Không chuyển «Đã soạn»; báo tại trường thiếu'], { d: true });
}
c('Lưu nháp thì bài ở Bản nháp và học viên không thấy', 'P1', 'ST', 'ST', VID, [
  'Nhập tên {T}, thêm video, bấm «Lưu nháp» => Bài nhãn «Bản nháp»',
  'DAN_A đã ghi danh mở lớp => Không thấy bài {T}'], { d: true, pre: ['Lớp của khoá đã công bố, DAN_A đã ghi danh'] });
c('Lưu bài thì học viên thấy đúng nội dung', 'P0', 'ST', 'HP', `${VID}; nội dung 2 đoạn có đậm và danh sách; 1 tệp PDF`, [
  'Nhập tên {T}, video, nội dung, đính kèm PDF, bấm «Lưu» => Bài «Đã soạn»',
  'Đăng nhập DAN_A, mở bài => Tên, video phát được, nội dung giữ đậm/danh sách, tải được PDF'], { d: true, pre: ['Lớp của khoá đã công bố, DAN_A đã ghi danh'] });
c('Rời màn soạn bài khi chưa lưu thì hỏi xác nhận', 'P1', 'ST', 'EH', '', [
  'Nhập tên {T} và nội dung => Có thay đổi chưa lưu',
  'Bấm quay lại => Có hộp hỏi rời màn; chọn ở lại thì nội dung còn nguyên'], { d: true });
G('EP', 'Video');
c('Ba nguồn video chỉ giữ một video và thay được', 'P1', 'ST', 'BR', 'Tải từ máy; quay trực tiếp; dán liên kết video', [
  'Bấm «Thêm video», chọn tệp mp4 => Hiện video và thời lượng',
  'Thay bằng video quay qua «Quay video» => Chỉ còn video mới',
  'Thay bằng liên kết video dán vào, bấm «Lưu», mở lại => Chỉ còn một video là liên kết đã dán'], { d: true });
c('Từ chối quyền camera khi quay video', 'P1', 'EG', 'EH', 'Quyền camera: từ chối', [
  'Bấm «Quay video», chọn từ chối quyền => Có thông báo cần quyền camera, app không thoát',
  'Chọn tệp từ máy (đối chứng) => Vẫn thêm được video'], { d: true, pre: ['App chưa được cấp quyền camera'] });
c('Đứt mạng khi đang tải video thì báo lỗi và không lưu bài hỏng', 'P2', 'EG', 'EH', 'Video đủ lớn để kịp bật chế độ máy bay', [
  'Chọn video, trong lúc đang tải bật chế độ máy bay => Có thông báo tải lỗi, có cách tải lại',
  'Tắt chế độ máy bay, mở lại khoá => Không có bài «Đã soạn» mang video dở'], { d: true });
G('EG', 'Câu hỏi nhanh và xem trước');
c('Đánh dấu được đáp án đúng cho câu hỏi kiểm tra nhanh', 'P1', 'CL', 'BR', '1 câu 3 đáp án', [
  'Bấm «Thêm câu hỏi», nhập câu và 3 đáp án => Câu hiện trong danh sách',
  'Tìm cách chọn đáp án đúng => [PENDING Q-EL-176] ghi nhận, không chấm: design không có ô đáp án đúng, trong khi học viên phải trả lời để hoàn thành bài (D-33 Q-EL-113)'], { d: true });
c('Lưu khi câu hỏi trống hoặc không có đáp án', 'P2', 'EG', 'VA', 'Câu trống; câu không đáp án', [
  'Thêm câu hỏi để trống, điền đủ tên và video, bấm «Lưu» => Không lưu câu rỗng: báo lỗi hoặc tự bỏ, ghi cách xử lý',
  'DAN_A mở bài => Không thấy câu hỏi trống'], { d: true, pre: ['DAN_A đã ghi danh lớp đã công bố của khoá'] });
c('Xem trước khớp nội dung đang nhập và không lưu', 'P2', 'ST', 'OC', 'Tên {T} chưa lưu', [
  'Nhập tên, video, nội dung, bấm «Xem trước» => Bản xem trước đúng nội dung đang nhập',
  'Đóng xem trước, rời màn chọn không lưu, mở lại khoá => Không có bài {T}'], { d: true });

// ───────── LỚP HỌC ─────────
S('UITLH', 'UIT - Lớp học');
M('Chi tiết lớp', 'MB-TT-LopHoc-ChiTiet.dc.html', BGD);
const LOP = 'BGD_A tạo lớp {T} (khoá 3 buổi), ghi danh 3 học viên {T} tên có dấu, công bố; buổi 1 đã bắt đầu';
G('CL', 'Số liệu');
c('Tiến độ, sĩ số, chuyên cần, lượt có mặt khớp điểm danh', 'P1', 'CL', 'CM', '3 học viên; buổi 1 có mặt 2', [
  'Điểm danh buổi 1: 2 người Có mặt => Buổi 1 hiện 2/3',
  'Mở chi tiết lớp => Tiến độ 1/3, học viên 3/sĩ số, lượt có mặt 2, chuyên cần khoảng 67% (làm tròn: ghi nhận)'], { d: true, pre: [LOP] });
c('Lượt có mặt không bị hiểu là Lượt người học', 'P1', 'DT', 'BR', '1 học viên có mặt 2 buổi', [
  'Điểm danh 1 học viên Có mặt ở 2 buổi => «Lượt có mặt» = 2',
  'Mở Quản lý/báo cáo lượt người học của năm => Lượt người học của học viên này tăng 1, không phải 2 (D-17, D-18)'], { d: true, pre: [LOP + '; buổi 2 cũng đã bắt đầu'] });
G('CL', 'Tab Học viên và Buổi học');
c('Danh sách học viên sắp xếp theo tên có dấu', 'P1', 'EP', 'OC', 'Tên: An, Ánh, Ân, Đức, Dũng', [
  'Mở chi tiết lớp, tab Học viên => Ghi chú «sắp xếp theo tên»',
  'Đọc thứ tự => A, Ă, Â… D trước Đ; sắp theo tên (không theo họ)'], { d: true, pre: ['Lớp {T} có 5 học viên theo test data'] });
c('Xem được hết học viên khi lớp đông hơn số dòng hiển thị', 'P1', 'BVA', 'BD', '7 học viên (design hiện 6 / 46, không có tải thêm)', [
  'Mở tab Học viên => Dòng «Hiển thị x / 7 học viên»',
  'Cuộn hoặc tải thêm tới cuối => Đọc được đủ 7 học viên; chỉ thấy 6 và không có cách xem thêm là Failed'], { d: true, pre: ['Lớp {T} ghi danh 7 học viên'] });
c('Thêm học viên vào lớp và chặn thêm trùng', 'P1', 'EG', 'BR', 'Học viên đã ghi danh', [
  'Bấm «Thêm», chọn 1 học viên mới => Tab tăng 1 (design chưa có màn chọn: bấm không phản ứng là Failed)',
  'Thêm lại chính học viên đó => Bị chặn với thông báo đã đăng ký (D-25); sĩ số không đổi'], { d: true, pre: [LOP] });
c('Bốn kiểu nhãn buổi hiển thị đúng tình trạng', 'P2', 'DT', 'OC', 'Buổi có ảnh; buổi trực tuyến; buổi thiếu ảnh; buổi tương lai', [
  'Mở tab Buổi học => Buổi đã điểm danh có ảnh ghi «Đã điểm danh · N ảnh minh chứng»; thiếu ảnh ghi «Chưa có ảnh minh chứng»; chưa tới ghi «Tiếp theo»/«Sắp tới»',
  'Xem buổi trực tuyến đã qua => Nhãn «tự động khi vào phòng»: [PENDING D-33] ghi Spec mismatch, không chấm; D-33 không tự tick'], { d: true, pre: ['Lớp kết hợp {T} có đủ 4 loại buổi theo test data'] });
c('Chạm banner thiếu ảnh mở đúng buổi', 'P2', 'EP', 'PO', '', [
  'Mở chi tiết lớp có buổi 1 đã điểm danh không ảnh => Banner «Buổi 1 chưa có ảnh minh chứng»',
  'Chạm banner => Mở màn Buổi học đúng buổi 1'], { d: true, pre: [LOP] });
G('ST', 'Kết thúc lớp');
c('Kết thúc lớp học phải có hộp xác nhận', 'P0', 'ST', 'EH', '', [
  'Bấm «Kết thúc lớp học» => Có hộp xác nhận (design không có: kết thúc ngay là Failed)',
  'Chọn huỷ, tải lại => Lớp vẫn «Đang học», nút còn'], { d: true, pre: [LOP] });
c('Kết thúc lớp khi còn buổi chưa học thì cảnh báo số buổi còn lại', 'P0', 'BVA', 'BR', 'Lớp 3 buổi, mới học 1', [
  'Bấm «Kết thúc lớp học» => Hộp nêu còn 2 buổi; [PENDING Q-EL-177] ghi nhận, không chấm chặn hay chỉ cảnh báo'], { d: true, pre: [LOP] });
c('Sau kết thúc lớp nút ẩn và trạng thái đổi ở mọi màn', 'P1', 'ST', 'CM', '', [
  'GV_A kết thúc lớp và xác nhận (D-20) => Trạng thái «Đã kết thúc», không còn nút «Kết thúc lớp học»',
  'Mở chi tiết khoá và lịch học => Lớp ghi đã kết thúc; không còn buổi tương lai để điểm danh mở mới'], { d: true, pre: [LOP + '; giáo viên GV_A'] });
c('Câu mô tả hệ quả kết thúc lớp lệch quy tắc kết thúc và khóa', 'P1', 'DT', 'BR', '', [
  'Đọc câu dưới «Kết thúc lớp» => [PENDING D-20] ghi Spec mismatch, không chấm: design ghi «sẽ khóa điểm danh, chốt lượt người học»; D-17 lượt sinh ngay khi có mặt, D-20/D-32 kết thúc khác khóa',
  'Kết thúc lớp rồi thử sửa điểm danh buổi 1 => [PENDING D-20] ghi Spec mismatch, không chấm: design đã khóa; D-20 chỉ bắt lý do sau khi Khóa',
  'Tìm nút Khóa số liệu và ô lý do => Ghi Spec mismatch nếu không có: D-20 có khóa, design MB-TT không vẽ'], { d: true, pre: [LOP] });

M('Form lớp', 'MB-TT-LopHoc-Form*.dc.html', BGD, 'Khoá {T} quy định 10 buổi, có giáo viên GV_A và điểm học {T}');
G('DT', 'Sinh buổi');
c('Sửa lớp và lịch thì buổi sinh đúng, không trùng lịch', 'P0', 'ST', 'HP', 'Ngày mai → +34 ngày; T3, T5; 19:00–21:00', [
  'Mở form lớp {T}, chọn khoảng ngày, thứ, giờ => Tóm tắt nêu số buổi và «Không trùng lịch giáo viên và điểm học tập»',
  'Bấm «Lưu thay đổi» => Lưu được',
  'Mở Lịch học các tuần liên quan => Buổi đúng thứ, giờ, địa điểm; số buổi bằng tóm tắt'], { d: true });
c('Số buổi tính từ khoảng ngày và thứ chọn khớp số buổi thực sinh', 'P0', 'BVA', 'OC', 'Bắt đầu = thứ Hai tuần sau, kết thúc = Chủ nhật tuần thứ 5; chọn T2', [
  'Chọn ngày và thứ theo test data => Ô «Số buổi» chỉ đọc = 5',
  'Lưu, đếm buổi trong lịch => Đúng 5 buổi, buổi đầu đúng ngày bắt đầu'], { d: true });
c('Số buổi lệch số buổi khoá quy định thì cảnh báo hoặc chặn', 'P1', 'BVA', 'BR', 'Khoá 10 buổi; chọn ra 9 buổi', [
  'Chọn khoảng ngày cho 9 buổi => Gợi ý hiện «khoá quy định 10» và có dấu hiệu lệch',
  'Bấm «Lưu thay đổi» => [PENDING Q-EL-177] ghi nhận, không chấm chặn hay cảnh báo'], { d: true });
c('Không chọn thứ nào thì báo chọn ít nhất một ngày', 'P1', 'EG', 'VA', 'Không chọn T2–CN', [
  'Bỏ chọn hết thứ => Hiện «Chọn ít nhất một ngày trong tuần.»',
  'Bấm «Lưu thay đổi» => Không lưu'], { d: true });
c('Chưa đủ dữ liệu ngày thì tóm tắt ghi Chưa chọn ngày học', 'P1', 'EG', 'VA', 'Bỏ trống ngày bắt đầu', [
  'Mở form tạo lớp, chưa chọn ngày => Tóm tắt «Chưa chọn ngày học», không hiện số buổi ảo'], { d: true });
c('Tắt Cùng khung giờ thì đặt giờ riêng từng ngày, bật lại lấy một khung', 'P1', 'ST', 'BR', 'T3 08:00–10:00; T5 14:00–16:00', [
  'Chọn T3, T5, tắt «Cùng khung giờ cho các ngày» => Hiện «Khung giờ từng ngày» cho T3 và T5',
  'Nhập giờ theo test data, lưu => Lịch T3 08:00, T5 14:00',
  'Mở lại, bật «Cùng khung giờ», lưu => Một ô giờ chung; các buổi chưa diễn ra theo khung đó'], { d: true });
c('Ngày kết thúc trước ngày bắt đầu thì không lưu', 'P1', 'BVA', 'VA', 'Kết thúc = bắt đầu − 1 ngày', [
  'Chọn ngày theo test data => Có báo lỗi tại ngày kết thúc hoặc không chọn được',
  'Bấm «Lưu thay đổi» => Không lưu; mở lại lớp giữ ngày cũ',
  'Đặt kết thúc = bắt đầu (đối chứng) => Được chấp nhận'], { d: true });
G('DT', 'Cảnh báo trùng');
c('Lịch trùng thì không lưu được, không chỉ cảnh báo', 'P0', 'DT', 'BR', 'Trùng điểm học và giờ với lớp {T} thứ hai', [
  'Nhập thứ, giờ, điểm học trùng lớp kia => Hiện cảnh báo trùng',
  'Bấm «Lưu thay đổi» => Không lưu được (D-26)',
  'Mở lịch => Không sinh buổi trùng'], { d: true, pre: ['Đã có lớp {T} thứ hai học T3 19:00–21:00 tại điểm {T}'] });
c('Thông báo trùng nêu đúng thứ, lớp và số buổi', 'P1', 'CL', 'OC', 'Trùng 3 buổi thứ Sáu', [
  'Tạo lịch trùng theo test data => Câu báo nêu «Thứ Sáu», tên lớp bị trùng, «3 buổi», loại trùng (điểm học/giáo viên)'], { d: true, pre: ['Đã có lớp {T} thứ hai học thứ Sáu 3 tuần'] });
c('Sửa giờ hết trùng thì cảnh báo đổi sang không trùng', 'P1', 'ST', 'PO', 'Đổi giờ sang khung liền sau (không tính trùng, D-29)', [
  'Nhập giờ trùng => Có cảnh báo',
  'Đổi giờ bắt đầu = giờ kết thúc lớp kia => Hiện «Không trùng lịch giáo viên và điểm học tập»; lưu được'], { d: true, pre: ['Đã có lớp {T} thứ hai cùng điểm, cùng thứ'] });
c('Lớp trực tuyến chỉ kiểm trùng giáo viên', 'P1', 'DT', 'BR', 'Hai lớp trực tuyến cùng giờ, khác rồi cùng giáo viên', [
  'Nhập giờ trùng lớp kia, giáo viên khác => Hiện «Không trùng lịch giáo viên»; không nhắc điểm học',
  'Đổi sang cùng giáo viên => Báo trùng giáo viên, không lưu được'], { d: true, pre: ['Khoá trực tuyến {T}; lớp đối chứng cùng giờ'] });
c('Trùng lịch học viên giữa hai lớp không được kiểm ở form', 'P1', 'DT', 'BR', 'Một học viên thuộc cả hai lớp, giờ trùng; khác giáo viên và điểm', [
  'Sửa giờ lớp A trùng giờ lớp B có chung học viên => [PENDING D-26] design không kiểm trùng học viên; hệ lưu được → ghi Spec mismatch kèm hai buổi chồng giờ',
  'Mở lịch của học viên => [PENDING D-26] ghi lại hai buổi chồng giờ (nếu có)'], { d: true, pre: ['Lớp A, B {T} cùng ghi danh 1 học viên {T}'] });
G('ST', 'Sửa lớp đang học');
c('Form sửa điền đúng giá trị hiện có và không đổi được khoá', 'P1', 'CL', 'OC', '', [
  'Ghi thông tin lớp {T} ở chi tiết, bấm «Sửa» => Tên, đơn vị, giáo viên, điểm học, ngày, thứ, giờ, sĩ số đúng như đã ghi',
  'Chạm thẻ «Thuộc khoá học» => Chỉ đọc, không đổi được khoá'], { d: true });
c('Đổi lịch khi đã có buổi điểm danh thì buổi đã điểm danh không mất', 'P0', 'ST', 'BR', 'Đổi T3 → T5 sau khi buổi 1 đã điểm danh', [
  'Điểm danh buổi 1 => Lưu được',
  'Sửa lớp đổi thứ, lưu => Lưu được',
  'Mở tab Buổi học => Buổi 1 giữ ngày cũ, số có mặt và ảnh; chỉ buổi chưa diễn ra đổi thứ'], { d: true, pre: ['Lớp {T} có buổi 1 đang trong giờ, đã ghi danh 2 học viên'] });
c('Không giảm được sĩ số dưới số đang ghi danh', 'P1', 'BVA', 'BR', 'Đang ghi danh 3; nhập 2 rồi 3', [
  'Đặt «Học viên dự kiến» = 2, lưu => Bị chặn, có thông báo',
  'Đặt = 3, lưu => Lưu được'], { d: true, pre: ['Lớp {T} đã ghi danh 3'] });
c('Bấm Hủy trên form lớp không lưu thay đổi', 'P1', 'ST', 'NG', 'Đổi tên lớp', [
  'Đổi tên và giờ, bấm «Hủy» => Đóng form',
  'Mở lại lớp => Tên và giờ cũ'], { d: true });
c('Câu mô tả lượt ghi về đơn vị tổ chức lệch quy tắc lượt theo xã học viên', 'P1', 'DT', 'BR', 'Học viên khác thôn với đơn vị tổ chức', [
  'Đọc gợi ý dưới «Đơn vị tổ chức» => [PENDING D-18] ghi Spec mismatch, không chấm: design «Lượt người học được ghi về đơn vị này»; D-18 lượt tính về xã của học viên',
  'Điểm danh học viên khác đơn vị, xem báo cáo theo thôn => [PENDING D-18] ghi Spec mismatch, không chấm: ghi nơi lượt được cộng (D-18: xã của học viên)'], { d: true });
G('DT', 'Biến thể hình thức');
c('Liên kết phòng học bắt buộc ở Trực tuyến, tuỳ chọn ở Kết hợp', 'P1', 'DT', 'VA', 'Liên kết: để trống', [
  'Form trực tuyến, xóa liên kết, lưu => Báo bắt buộc, không lưu; [PENDING Q-EL-178] nếu hệ thống tự tạo phòng thì ghi nhận, không chấm',
  'Form kết hợp, để trống liên kết, lưu => Lưu được, có gợi ý «hệ thống tạo phòng khi lập lịch»'], { d: true, pre: ['Lớp trực tuyến và lớp kết hợp {T}'] });
c('Lớp video không có lịch, địa điểm và ngày đóng phải sau ngày mở', 'P1', 'BVA', 'BR', 'Đóng = mở − 1 ngày', [
  'Mở form lớp video => Không có điểm học, thứ, giờ; có Ngày mở*, Ngày đóng*, Giáo viên hỗ trợ không *',
  'Đặt ngày đóng trước ngày mở, lưu => Không lưu, báo tại ngày đóng'], { d: true, pre: ['Lớp video {T}'] });
c('Lớp video để trống Học viên tối đa thì không giới hạn', 'P1', 'BVA', 'BD', 'Học viên tối đa: trống', [
  'Xóa «Học viên tối đa», lưu => Lưu được',
  'Ghi danh 1 học viên => Vào lớp, không vào danh sách chờ (D-33 Q-EL-113)'], { d: true, pre: ['Lớp video {T}'] });
c('Tạo lớp mới từ app có form riêng, trống dữ liệu', 'P1', 'ST', 'PO', '', [
  'Từ chi tiết khoá bấm «Thêm lớp» => [PENDING Q-EL-169] ghi nhận, không chấm: design không vẽ màn tạo lớp; nếu có thì tiêu đề là tạo mới, các ô trống, không mang dữ liệu lớp khác']);

// ───────── BUỔI & LỊCH ─────────
S('UITBH', 'UIT - Buổi và lịch học');
M('Buổi học', 'MB-TT-BuoiHoc.dc.html', CB, 'Lớp {T} có buổi 1 đang trong giờ, đã ghi danh 2 học viên; CB_A được phân công');
G('ST', 'Ảnh minh chứng');
c('Điểm danh và thêm ảnh thì hết Thiếu ảnh minh chứng', 'P0', 'ST', 'HP', '1 ảnh chụp camera', [
  'Mở buổi 1, bấm «Điểm danh», đánh dấu 2 người Có mặt => Buổi hiện 2/2 có mặt',
  'Quay lại buổi, bấm «Thêm ảnh», chụp 1 ảnh, bấm «Lưu» => Ảnh hiện trong «Hình ảnh buổi học»',
  'Tải lại màn => 2/2 có mặt; không còn «Thiếu ảnh minh chứng»'], { d: true });
c('Thêm ảnh từ camera và từ máy', 'P0', 'EP', 'PO', '1 ảnh chụp + 1 ảnh thư viện', [
  'Thêm ảnh bằng camera => Ảnh hiện; chip «Thiếu ảnh minh chứng» mất',
  'Thêm ảnh chọn từ máy, «Lưu», mở lại => Còn đủ 2 ảnh'], { d: true });
c('Xoá ảnh phải xác nhận, xoá ảnh cuối thì chip thiếu ảnh trở lại', 'P0', 'ST', 'ST', '1 ảnh', [
  'Bấm «Xoá ảnh» => Có hộp xác nhận (xóa ngay là Failed)',
  'Xác nhận xoá ảnh cuối, lưu, mở lại => Không còn ảnh; chip «Thiếu ảnh minh chứng» hiện lại'], { d: true, pre: ['Buổi đã có đúng 1 ảnh của case'] });
c('Ảnh được nén vẫn đọc được danh sách ký tên', 'P1', 'EG', 'OC', 'Ảnh chụp tờ danh sách chữ viết tay dữ liệu giả', [
  'Thêm ảnh tờ danh sách, lưu => Tải lên được',
  'Mở xem ảnh đã lưu, phóng to => Đọc được từng dòng tên; ghi dung lượng trước/sau'], { d: true });
c('Xoá ảnh ở lớp đã khóa bị chặn hoặc đòi lý do', 'P1', 'DT', 'BR', 'Lớp đã khóa', [
  'Mở buổi của lớp đã khóa, bấm «Xoá ảnh» => Bị chặn hoặc bắt buộc nhập lý do (D-20)',
  'Không nhập lý do, tải lại => Ảnh còn'], { d: true, pre: ['Buổi có 1 ảnh; lớp đã kết thúc và khóa'] });
c('Câu nhắc cần ảnh mới tính vào báo cáo lệch quy tắc sinh lượt', 'P1', 'DT', 'BR', 'Buổi có mặt nhưng không ảnh', [
  'Đọc câu dưới «Hình ảnh buổi học» => Design: «Cần ít nhất 1 ảnh minh chứng để buổi học được tính vào báo cáo»',
  'Điểm danh Có mặt, không thêm ảnh, xem báo cáo lượt => [PENDING D-17] ghi Spec mismatch, không chấm: design đòi ảnh; D-17 có mặt ≥1 buổi là tính lượt ngay'], { d: true });
G('EP', 'Trình chiếu, tải và nội dung');
c('Trình chiếu dùng được khi mất mạng sau khi đã tải', 'P1', 'ST', 'PO', 'Bài giảng đã soạn', [
  'Bấm «Tải xuống» bài giảng, chờ xong => Hiện «Đã tải xuống»',
  'Bật chế độ máy bay, bấm «Trình chiếu» => Bài mở và chuyển trang được'], { d: true, pre: ['Khoá có bài giảng {T} đã soạn'] });
c('Trạng thái Đã tải xuống giữ sau khi mở lại app', 'P2', 'ST', 'PO', '', [
  'Bấm «Tải xuống» => Đổi thành «Đã tải xuống»',
  'Đóng hẳn app, mở lại buổi => Vẫn «Đã tải xuống»'], { d: true, pre: ['Khoá có bài giảng {T} đã soạn'] });
c('Sửa Nội dung buổi học rồi Lưu thì còn, Đóng khi chưa lưu phải hỏi', 'P1', 'ST', 'PO', 'Nội dung: {T}', [
  'Sửa «Nội dung buổi học», bấm «Lưu», mở lại => Nội dung mới còn',
  'Sửa tiếp, bấm «Đóng» => Có hộp hỏi; không đóng im lặng làm mất nội dung'], { d: true });
c('Sửa nội dung ở buổi có đổi nội dung cấp khoá hay không', 'P1', 'DT', 'CM', 'Khoá có 2 lớp', [
  'Sửa nội dung buổi 1 ở lớp A, lưu => Lưu được',
  'Mở khoá và buổi 1 lớp B => [PENDING Q-EL-174] ghi nhận, không chấm: chân màn nói nội dung soạn ở khoá, dùng chung; ô ở buổi lại sửa được'], { d: true, pre: ['Khoá {T} có lớp A và B'] });

M('Lịch học', 'MB-TT-LichHoc.dc.html', BGD, 'Lớp {T} có buổi trong tuần này và tuần sau, đã công bố');
G('EP', 'Điều hướng lịch');
c('Chọn tháng từ danh sách tháng của năm học', 'P2', 'EP', 'PO', 'Một tháng khác tháng hiện tại', [
  'Mở danh sách tháng => Có 8/2026 đến 7/2027 theo design; tiêu đề đang là tháng hiện tại',
  'Chọn tháng khác => Lưới đúng tháng, ngày đầu rơi đúng thứ'], { d: true });
c('Vuốt ngang đổi tháng khi mở rộng và đổi tuần khi thu gọn', 'P2', 'ST', 'PO', 'Vuốt dài; vuốt rất ngắn', [
  'Ở lịch tháng vuốt sang trái => Sang tháng sau',
  'Thu gọn về một tuần, vuốt trái => Sang tuần sau, không nhảy tháng',
  'Vuốt rất ngắn => Không đổi'], { d: true });
c('Tay cầm thu gọn và mở rộng lịch giữ ngày đang chọn', 'P2', 'ST', 'PO', '', [
  'Chọn một ngày, bấm «Thu gọn về một tuần» => Hiện đúng tuần chứa ngày chọn',
  'Bấm «Mở rộng lịch tháng» => Lưới tháng, ngày chọn còn được đánh dấu'], { d: true });
c('Dấu trùng lịch và câu đếm buổi trùng khớp dữ liệu', 'P1', 'CL', 'CM', '', [
  'Mở tuần này => Ngày có buổi có chấm; không có cặp trùng thì không có dấu «Trùng lịch»',
  'Đếm các cặp chồng giờ cùng điểm/giáo viên => Câu «N buổi trùng lịch trong tuần này» và dấu trên ngày khớp số đếm',
  'Đối chiếu D-26 => Design hiện được buổi trùng đã tồn tại: [PENDING D-26] ghi Spec mismatch, không chấm; D-26 chặn trùng ngay khi lưu'], { d: true });
c('Nhãn tương đối đúng quanh nửa đêm', 'P2', 'BVA', 'BD', 'Buổi ngày mai; xem lúc 23:59 và 00:00', [
  'Lúc 23:59 chọn ngày mai => «Sau 1 ngày»',
  'Để qua 00:00, mở lại màn => Cùng ngày đó ghi «Hôm nay»'], { d: true });
c('Biên năm học tháng 8 và tháng 7', 'P3', 'BVA', 'BD', '8/2026 và 7/2027', [
  'Chọn 8/2026, vuốt lùi => Không lỗi: dừng ở biên hoặc sang năm học trước, ghi nhận',
  'Chọn 7/2027, vuốt tiếp => Không lỗi, không hiện tháng sai thứ'], { d: true });
G('ST', 'Đổi một buổi');
c('Lưu đổi một buổi thì chỉ buổi đó đổi', 'P0', 'ST', 'BR', 'Buổi tuần sau: dời +1 ngày, giờ +1 tiếng', [
  'Bấm sửa buổi, đổi ngày và giờ, bấm «Lưu thay đổi» => Thẻ buổi hiện ngày giờ mới',
  'Xem các buổi khác của lớp => Giữ nguyên ngày, giờ, địa điểm'], { d: true });
c('Đổi buổi gây trùng điểm hoặc giáo viên thì bị chặn', 'P0', 'DT', 'BR', 'Trùng điểm; trùng giáo viên', [
  'Đổi giờ buổi trùng điểm với lớp khác, lưu => Bị chặn (D-26)',
  'Đổi sang điểm khác nhưng trùng giáo viên, lưu => Bị chặn',
  'Mở lại lịch => Buổi giữ giờ cũ'], { d: true, pre: ['Lớp {T} thứ hai có buổi cùng ngày, cùng giáo viên'] });
c('Đổi buổi thì học viên, giáo viên, cán bộ thôn nhận thông báo', 'P1', 'CL', 'CM', 'DAN_A, GV_A, THON_A của lớp', [
  'Đổi giờ buổi, lưu => Lưu được',
  'Mở thông báo DAN_A, GV_A, THON_A => Cả ba nhận thông báo giờ mới (design hộp sửa chỉ nêu học viên và giáo viên; thiếu cán bộ thôn là Spec mismatch)'], { d: true, pre: ['DAN_A đã ghi danh; lớp thuộc thôn của THON_A'] });
c('Sửa buổi đã điểm danh bị chặn hoặc cảnh báo', 'P1', 'ST', 'BR', 'Buổi đã điểm danh', [
  'Bấm sửa buổi đã điểm danh, đổi sang ngày sau => Bị chặn hoặc cảnh báo rõ',
  'Tải lại => Số có mặt của buổi không mất'], { d: true, pre: ['Buổi 1 đã điểm danh 1 người'] });
c('Huỷ hộp sửa buổi thì không đổi', 'P1', 'ST', 'NG', '', [
  'Mở sửa buổi, đổi địa điểm, bấm «Huỷ» => Hộp đóng',
  'Mở lại => Địa điểm cũ; không ai nhận thông báo'], { d: true });
c('Lịch học không có nút tạo buổi', 'P2', 'CL', 'OC', 'STT 113', [
  'Tìm nút thêm/lập buổi trên màn Lịch học => Ghi Spec mismatch nếu không có: STT 113 có «lập» lịch, design chỉ sửa và nhắc'], { d: true });
G('ST', 'Nhắc lịch');
c('Nhắc lịch phải qua hộp chọn người nhận trước khi gửi', 'P0', 'ST', 'BR', '', [
  'Bấm «Nhắc lịch» trên thẻ buổi => Hộp «Nhắc lịch học» hiện Học viên của lớp (n), Giáo viên, Nội dung; chưa gửi gì (gửi ngay: [PENDING D-31] ghi nhận, không chấm)',
  'Bấm «Huỷ», mở thông báo DAN_A => Không có nhắc lịch'], { d: true, pre: ['DAN_A đã ghi danh lớp {T}'] });
c('Bỏ chọn hết người nhận thì Gửi nhắc lịch mờ', 'P1', 'DT', 'VA', 'Không chọn nhóm nào', [
  'Mở hộp nhắc lịch, bỏ chọn cả Học viên và Giáo viên => «Gửi nhắc lịch» mờ',
  'Chạm nút => Không gửi'], { d: true });
c('Số người trong toast bằng số người được chọn', 'P1', 'CL', 'OC', 'Chỉ Học viên, rồi cả hai', [
  'Chọn chỉ Học viên, gửi => Toast nêu đúng n học viên',
  'Mở thông báo GV_A => Giáo viên không nhận'], { d: true, pre: ['Lớp {T} ghi danh 2 học viên'] });
c('Chạm Gửi nhắc lịch liên tiếp không gửi trùng', 'P1', 'EG', 'EH', 'Chạm 3 lần nhanh', [
  'Mở hộp nhắc lịch, chạm «Gửi nhắc lịch» 3 lần => Gửi 1 lần',
  'Mở thông báo DAN_A => Đúng 1 nhắc lịch cho buổi này (giới hạn gửi lại về sau: [PENDING D-31] ghi nhận, không chấm)'], { d: true, pre: ['DAN_A đã ghi danh'] });
