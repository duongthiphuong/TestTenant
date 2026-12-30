// Nửa đầu L1 — 309 case. Blueprint: ../../blueprint_live_20261224.md
import { make, PEND, DO, EG_LUU, EG_NGAY, EG_BAT_BUOC, EG_BAT_BUOC_LOP } from './_lib.mjs';

const { CASES, SHEETS, S, G, C } = make();
export { CASES, SHEETS };

const LOP = '/admin/elearning/classes';
const MO_LOP = `Mở ${LOP}`;
const FORM = 'Bấm «Tạo lớp»';
const DU = 'Tạo chương trình «{N} CT» kèm chủ đề «{N} CĐ». Nếu list Thôn tổ chức có giá trị: chọn một thôn đang hiện, chép tên đã chọn, không dùng 2 chương trình mẫu. Nếu list rỗng: Blocked, chép list rỗng, không bịa tên thôn';

S('LMLOP', 'LM - Lớp học live');
G('LMLOP Lớp học › [EP] Happy path');
C('LMLOP_01', 'P0', 'EP', 'Happy path', 'Mở danh sách lớp, đọc KPI và cột live', [
  `${MO_LOP} => URL chứa /admin/elearning/classes; tiêu đề «Lớp học»`,
  'Đọc 4 KPI => Thấy «LỚP ĐANG HỌC», «SẮP MỞ», «CHỜ KHÓA SỐ LIỆU», «ĐÃ KHÓA SỐ LIỆU»',
  'Đọc cột lưới => Có «Lớp học», «Hình thức», «Thời gian», «Giáo viên», «Trạng thái»',
]);
C('LMLOP_02', 'P0', 'CL', 'Happy path', 'Mở form Tạo lớp, đủ nhãn live, không có ô Khóa học / Giáo viên / Điểm học', [
  `${MO_LOP} => Có nút «Tạo lớp»`,
  `${FORM} => Form hiện «Tên lớp», «Chương trình», «Chủ đề», «Thôn tổ chức», «Hình thức», «Ngày khai giảng», «Ngày kết thúc», «Sĩ số tối đa»`,
  'Tìm ô Khóa học, Giáo viên, Điểm học trên form => Không có ba ô này trên form live 24/12; lệch bước LH_01 thì ghi Spec mismatch, không Failed vì thiếu ô',
]);
for (const [id, ht] of [['LMLOP_03', 'Trực tiếp'], ['LMLOP_04', 'Trực tuyến'], ['LMLOP_05', 'Kết hợp']]) {
  C(id, 'P0', 'EP', 'Happy path', `Tạo lớp hình thức ${ht} đủ ô bắt buộc live`, [
    `${DU} => Có chương trình «{N} CT»`,
    `${MO_LOP}; ${FORM} => Form mở`,
    `Nhập tên «{N}», chọn «{N} CT», chọn một thôn đang hiện trên list (chép tên; list rỗng thì Blocked), hình thức ${ht}, ngày khai giảng = ngày mai, ngày kết thúc = ngày mai + 7, sĩ số 20; bấm «Tạo lớp» => ${PEND('banner điểm — chờ cấp mã Q-EL', 'Nếu banner thiếu điểm còn và không lưu được: Blocked, chép banner. Nếu lưu được: lớp «{N}» hiện trên lưới, hình thức ' + ht)}`,
    'Tải lại danh sách, tìm «{N}» => 1 dòng đúng tên nếu bước 3 lưu được',
  ], { don: 'lớp rồi chương trình', pre: [DU] });
}
C('LMLOP_06', 'P1', 'EP', 'Happy path', 'Tạo lớp live có chọn chủ đề của chương trình', [
  `${DU} => Có «{N} CT» và «{N} CĐ»`,
  `${FORM}; nhập đủ ô *; chọn chủ đề «{N} CĐ»; chọn một thôn đang hiện (chép tên; list rỗng thì Blocked); hình thức Trực tiếp; ngày mai đến ngày mai + 7; sĩ số 20; Tạo lớp => Lớp lưu được hoặc Blocked vì banner điểm — chép kết quả`,
  'Mở lại lớp => Chủ đề hiện «{N} CĐ» nếu đã lưu',
], { don: 'lớp rồi chương trình' });
C('LMLOP_07', 'P0', 'EP', 'Happy path', 'Mở lớp vừa tạo, đọc lại từng ô live', [
  `${DU} => Có chương trình «{N} CT»`,
  `${MO_LOP}; ${FORM} => Form mở`,
  'Nhập tên «{N}», chọn «{N} CT», chọn một thôn đang hiện (chép tên; list rỗng thì Blocked), hình thức Trực tiếp, ngày mai đến ngày mai + 7, sĩ số 20; bấm Tạo lớp => Lớp có trên lưới hoặc Blocked banner điểm, chép banner',
  'Mở lớp «{N}» => Tên, chương trình, thôn, hình thức, hai ngày, sĩ số khớp lúc nhập',
], { don: 'lớp rồi chương trình' });
C('LMLOP_08', 'P1', 'EP', 'Positive', 'Sửa tên lớp và sĩ số trên form live rồi mở lại', [
  'Tạo lớp «{N}» sĩ số 20 => Có lớp hoặc Blocked',
  'Mở sửa, đổi tên thành «{N} S» và sĩ số 25, lưu => Lưu được; không còn tên cũ',
  'Tải lại => Tên «{N} S», sĩ số 25',
], { don: 'lớp rồi chương trình' });

G('LMLOP Lớp học › [EP] Tìm lọc lưới');
C('LMLOP_09', 'P2', 'EP', 'Positive', 'Ô tìm tên lớp để trống thì không lọc', [
  `${MO_LOP}; để trống «Tìm theo tên lớp» => Lưới giữ nguyên số dòng trước khi gõ`,
]);
C('LMLOP_10', 'P1', 'EP', 'Negative', 'Tìm tên lớp không tồn tại xyz123khongtontai', [
  `${MO_LOP}; nhập «xyz123khongtontai» => 0 dòng; hiện «Chưa có lớp học.» hoặc câu rỗng live, chép nguyên văn`,
]);
C('LMLOP_11', 'P0', 'EP', 'Happy path', 'Tìm đúng tên lớp QA-AUTOTEST vừa tạo', [
  'Tạo lớp «{N}» => Có lớp hoặc Blocked',
  'Tìm «{N}» => 1 dòng đúng tên',
], { don: 'lớp rồi chương trình' });
C('LMLOP_12', 'P1', 'EP', 'Positive', 'Tìm tên lớp tiếng Việt có dấu «Lớp thử Đông Kinh»', [
  'Tạo lớp tên «{N} Lớp thử Đông Kinh» => Có lớp hoặc Blocked',
  'Tìm «Đông Kinh» => Thấy dòng «{N} Lớp thử Đông Kinh»',
], { don: 'lớp rồi chương trình' });
C('LMLOP_13', 'P2', 'EP', 'Positive', 'Tìm tên lớp có khoảng trắng đầu cuối', [
  'Tạo lớp «{N}» => Có lớp hoặc Blocked',
  'Tìm «  {N}  » => Ghi nhận có ra dòng «{N}» hay không (trim chưa chốt)',
], { don: 'lớp rồi chương trình' });
C('LMLOP_14', 'P2', 'EG', 'Negative', 'Tìm tên lớp với ký tự đặc biệt @#$%', [
  `${MO_LOP}; nhập «@#$%» => Không 5xx, không stack trace; lưới 0 dòng hoặc câu rỗng`,
]);
C('LMLOP_15', 'P1', 'CL', 'Positive', 'Lọc trạng thái: mặc định rồi đổi từng giá trị live', [
  `${MO_LOP}; đọc «Lọc theo trạng thái» => Chép giá trị mặc định`,
  'Mở list, chép mọi giá trị => Có ít nhất «Tất cả trạng thái»',
  'Chọn từng giá trị => Lưới đổi theo bộ lọc; 0 lớp thì mọi giá trị vẫn 0 dòng, không 5xx',
]);
C('LMLOP_16', 'P1', 'CL', 'Positive', 'Phạm vi lớp: mặc định rồi đổi giá trị live', [
  `${MO_LOP}; đọc «Phạm vi lớp» => Chép mặc định`,
  'Đổi sang giá trị khác nếu list có => Lưới cập nhật, không 5xx',
]);
C('LMLOP_17', 'P2', 'DT', 'Combination', 'Tìm tên kết hợp lọc trạng thái', [
  'Tạo lớp «{N}» => Có lớp hoặc Blocked',
  'Tìm «{N}» và chọn một trạng thái => Dòng còn lại thỏa cả hai điều kiện, hoặc 0 dòng nếu trạng thái không khớp; chép trạng thái đã chọn',
], { don: 'lớp rồi chương trình' });
C('LMLOP_18', 'P1', 'CL', 'Positive', 'Bốn KPI lớp bằng 0 khi tenant chưa có lớp', [
  `${MO_LOP} => Nếu lưới «Chưa có lớp học.» thì 4 KPI đều 0; nếu đã có lớp thì ghi số đo, không dùng làm oracle lớp mẫu`,
]);
C('LMLOP_19', 'P1', 'ST', 'State transition', 'Tạo một lớp mới thì KPI live đổi đúng ô', [
  `${MO_LOP}; chép 4 số KPI => Ghi N0…N3`,
  'Tạo lớp «{N}» => Lưu được hoặc Blocked',
  'Tải lại, đọc KPI => Có ít nhất một ô tăng so với N0…N3; chép nhãn ô tăng',
], { don: 'lớp rồi chương trình' });
C('LMLOP_20', 'P1', 'CL', 'Positive', 'Lưới lớp đủ 5 cột live', [
  `${MO_LOP} => Đúng thứ tự cột: Lớp học, Hình thức, Thời gian, Giáo viên, Trạng thái`,
]);
C('LMLOP_21', 'P2', 'CL', 'Positive', 'Lưới 0 lớp hiện câu rỗng live', [
  `${MO_LOP} => Khi 0 dòng: «Chưa có lớp học.»; nếu đã có lớp thì Not test case rỗng, ghi số dòng`,
]);
C('LMLOP_22', 'P1', 'EP', 'Positive', 'Sau khi tạo, tìm lại theo tên được 1 dòng', [
  'Tạo lớp «{N}» => Có lớp hoặc Blocked',
  'Tìm «{N}» => Đúng 1 dòng',
], { don: 'lớp rồi chương trình' });

G('LMLOP Lớp học › [CL] Tên lớp');
C('LMLOP_23', 'P1', 'CL', 'Positive', 'Ô Tên lớp mặc định trống và có dấu *', [
  `${FORM} => Ô «Tên lớp» trống, nhãn có *`,
]);
C('LMLOP_24', 'P0', 'EP', 'Happy path', 'Tên lớp có dấu «{N} Lớp Đông Kinh» lưu được', [
  `${DU} => Có chương trình «{N} CT»`,
  `${FORM} => Form mở`,
  'Nhập tên «{N} Lớp Đông Kinh» cùng các ô * còn lại => Các ô nhận giá trị',
  'Bấm «Tạo lớp» => Lưu được hoặc Blocked banner; nếu lưu: lưới hiện đủ dấu',
], { don: 'lớp rồi chương trình' });
C('LMLOP_25', 'P0', 'EG', 'Validation', 'Bỏ trống Tên lớp thì không tạo', [
  `${FORM}; để trống Tên lớp, điền các ô * khác; Tạo lớp => ${EG_BAT_BUOC_LOP}`,
  'Đóng form, tìm lớp mới => Không có dòng mới',
], { don: 'lớp rồi chương trình' });
C('LMLOP_26', 'P1', 'EG', 'Validation', 'Tên lớp chỉ khoảng trắng thì không tạo', [
  `${FORM}; Tên lớp = ba dấu cách; điền ô * khác; Tạo lớp => ${EG_BAT_BUOC_LOP}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_27', 'P2', 'EP', 'Positive', 'Tên lớp có khoảng trắng đầu cuối — ghi nhận trim', [
  `${DU}; tạo lớp tên «  {N}  » => Ghi nhận tên lưu còn khoảng trắng hay đã cắt; không Failed vì trim chưa chốt`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_28', 'P2', 'EP', 'Positive', 'Tên lớp có ký tự đặc biệt lưu và hiện dạng chữ', [
  `${DU}; tạo lớp tên «{N} @#$%» => Nếu lưu: mở lại thấy đúng «{N} @#$%» dạng chữ, không thực thi HTML`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_29', 'P2', 'EP', 'Positive', 'Tên lớp chứa emoji', [
  `${DU}; tạo lớp tên «{N} 📘» => Ghi nhận lưu được hay bị chặn; nếu lưu: mở lại còn emoji`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_30', 'P2', 'CL', 'Positive', 'Dán chuỗi tên lớp hợp lệ bằng Ctrl+V', [
  `${FORM}; dán «{N} Dan» vào Tên lớp => Ô nhận đủ chuỗi đã dán`,
]);
C('LMLOP_31', 'P2', 'CL', 'Boundary', 'Đo độ dài tối đa ô Tên lớp, không chấm số bịa', [
  `${FORM}; dán chuỗi 300 ký tự «A» vào Tên lớp => ${DO('chép ô nhận bao nhiêu ký tự, có cắt hay báo vượt')}`,
]);
C('LMLOP_32', 'P1', 'CL', 'Positive', 'Lưu lớp xong F5 vẫn đúng tên', [
  'Tạo lớp «{N}» => Có lớp hoặc Blocked',
  'F5 danh sách, tìm «{N}» => Vẫn 1 dòng đúng tên',
], { don: 'lớp rồi chương trình' });

G('LMLOP Lớp học › [CL] Chương trình và chủ đề');
C('LMLOP_33', 'P1', 'CL', 'Positive', 'Ô Chương trình mặc định là placeholder chọn', [
  `${FORM} => Ô Chương trình chưa chọn giá trị; chép placeholder live`,
]);
C('LMLOP_34', 'P0', 'EP', 'Happy path', 'Chọn chương trình QA-AUTOTEST vừa tạo trên form lớp', [
  `${DU} => Có «{N} CT»`,
  `${FORM}; mở Chương trình, chọn «{N} CT» => Ô hiện «{N} CT»`,
], { don: 'chương trình' });
C('LMLOP_35', 'P1', 'CL', 'Positive', 'Tìm chương trình trong ô: thấy CT QA vừa tạo', [
  `${DU} => Có «{N} CT»`,
  `${FORM}; gõ «{N}» vào Chương trình => Thấy «{N} CT»`,
], { don: 'chương trình' });
C('LMLOP_36', 'P0', 'EG', 'Validation', 'Bỏ trống Chương trình thì không tạo lớp', [
  `${FORM}; điền tên «{N}» và ô * khác, bỏ Chương trình; Tạo lớp => ${EG_BAT_BUOC_LOP}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_37', 'P1', 'ST', 'State transition', 'Chương trình đã lưu trữ không chọn được cho lớp mới', [
  'Tạo «{N} CT», lưu trữ chương trình đó => CT sang trạng thái lưu trữ',
  `${FORM}; mở Chương trình, tìm «{N} CT» => Không chọn được «{N} CT»`,
], { donLuuTru: true });
C('LMLOP_38', 'P1', 'CL', 'Positive', 'Chủ đề disable hoặc rỗng khi chưa chọn chương trình', [
  `${FORM}; chưa chọn Chương trình; bấm Chủ đề => Không chọn được chủ đề, hoặc list rỗng`,
]);
C('LMLOP_39', 'P1', 'CL', 'Positive', 'Chọn chương trình thì Chủ đề tải đúng chủ đề của chương trình đó', [
  `${DU} => Có «{N} CĐ»`,
  `${FORM}; chọn «{N} CT»; mở Chủ đề => Thấy «{N} CĐ»; không thấy chủ đề của chương trình mẫu làm oracle`,
], { don: 'chương trình' });
C('LMLOP_40', 'P1', 'CL', 'Positive', 'Đổi chương trình thì chủ đề cũ bị xóa hoặc giữ nếu còn thuộc chương trình mới', [
  'Tạo «{N} CT A» chủ đề «{N} CĐ A» và «{N} CT B» chủ đề «{N} CĐ B» => Hai CT có trên list',
  `${FORM}; chọn CT A + CĐ A; đổi sang CT B => ${PEND('đổi CT', 'Chủ đề về trống hoặc đổi list; chép hành vi')}`,
], { don: 'chương trình' });
C('LMLOP_41', 'P2', 'CL', 'Positive', 'Chương trình không có chủ đề thì ô Chủ đề rỗng', [
  'Tạo «{N} CT0» không thêm chủ đề => Có CT',
  `${FORM}; chọn «{N} CT0»; mở Chủ đề => List rỗng`,
], { don: 'chương trình' });
C('LMLOP_42', 'P1', 'EP', 'Positive', 'Bỏ trống Chủ đề vẫn tạo được lớp vì ô không có *', [
  `${DU}; ${FORM}; đủ ô *, không chọn Chủ đề; Tạo lớp => Lưu được hoặc Blocked banner; nếu lưu: lớp có trên lưới`,
], { don: 'lớp rồi chương trình' });

G('LMLOP Lớp học › [CL] Thôn và hình thức');
C('LMLOP_43', 'P1', 'CL', 'Positive', 'Thôn tổ chức mặc định placeholder chọn thôn', [
  `${FORM} => Chép placeholder ô Thôn tổ chức`,
]);
C('LMLOP_44', 'P0', 'EP', 'Happy path', 'Chọn thôn đang có trên list Thôn tổ chức', [
  `${FORM}; mở Thôn tổ chức => Chép các thôn hiện có`,
  'Chọn một thôn trong list => Ô hiện đúng tên thôn đã chọn',
]);
C('LMLOP_45', 'P0', 'EG', 'Validation', 'Bỏ trống Thôn tổ chức thì không tạo lớp', [
  `${FORM}; điền tên «{N}» và ô * khác, bỏ Thôn; Tạo lớp => ${EG_BAT_BUOC_LOP}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_46', 'P1', 'CL', 'Positive', 'List thôn tổ chức chỉ thôn hoặc điểm đang dùng theo câu live', [
  'Mở Điểm học tập, chép thôn/điểm đang dùng => Ghi danh sách D',
  `${FORM}; mở Thôn tổ chức => Mọi giá trị thuộc D hoặc ghi nhận lệch; 0 điểm thì list rỗng hoặc chép nguyên văn`,
]);
C('LMLOP_47', 'P1', 'CL', 'Positive', 'Hình thức mặc định là Trực tiếp', [
  `${FORM} => «Trực tiếp» đang được chọn`,
]);
C('LMLOP_48', 'P1', 'CL', 'Positive', 'Ba hình thức chọn được và chỉ một giá trị', [
  `${FORM}; lần lượt chọn Trực tuyến, Kết hợp, Trực tiếp => Mỗi lần chỉ một hình thức được chọn`,
]);
C('LMLOP_49', 'P2', 'CL', 'Positive', 'Bấm nhãn hình thức thì đổi lựa chọn', [
  `${FORM}; bấm nhãn «Kết hợp» => Kết hợp được chọn nếu UI cho bấm nhãn; không thì ghi nhận chỉ bấm được nút`,
]);
C('LMLOP_50', 'P2', 'ST', 'Positive', 'Đổi hình thức rồi Hủy thì không tạo lớp', [
  `${FORM}; chọn Kết hợp; bấm Hủy => Form đóng; không có lớp mới`,
]);

G('LMLOP Lớp học › [CL] Ngày khai giảng và kết thúc');
C('LMLOP_51', 'P1', 'CL', 'Positive', 'Ngày khai giảng mặc định trống, placeholder dd/mm/yyyy', [
  `${FORM} => Ô Ngày khai giảng trống, placeholder «dd/mm/yyyy»`,
]);
C('LMLOP_52', 'P1', 'CL', 'Positive', 'Ngày kết thúc mặc định trống, placeholder dd/mm/yyyy', [
  `${FORM} => Ô Ngày kết thúc trống, placeholder «dd/mm/yyyy»`,
]);
C('LMLOP_53', 'P0', 'EG', 'Validation', 'Bỏ trống ngày khai giảng thì không tạo lớp', [
  `${FORM}; điền tên «{N}» và ô * khác, bỏ ngày khai giảng; Tạo lớp => ${EG_BAT_BUOC_LOP}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_54', 'P0', 'EG', 'Validation', 'Bỏ trống ngày kết thúc thì không tạo lớp', [
  `${FORM}; điền tên «{N}» và ô * khác, bỏ ngày kết thúc; Tạo lớp => ${EG_BAT_BUOC_LOP}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_55', 'P1', 'CL', 'Positive', 'Chọn ngày khai giảng trên lịch', [
  `${FORM}; mở lịch Ngày khai giảng, chọn ngày mai => Ô hiện đúng ngày mai dạng dd/mm/yyyy`,
]);
C('LMLOP_56', 'P1', 'CL', 'Positive', 'Chọn ngày kết thúc trên lịch', [
  `${FORM}; mở lịch Ngày kết thúc, chọn ngày mai + 7 => Ô hiện đúng ngày đó`,
]);
C('LMLOP_57', 'P1', 'EP', 'Positive', 'Gõ tay ngày khai giảng hợp lệ là ngày mai', [
  `${FORM}; gõ ngày mai dạng dd/mm/yyyy vào Ngày khai giảng => Ô giữ đúng ngày đã gõ`,
]);
C('LMLOP_58', 'P1', 'EG', 'Validation', 'Gõ ngày khai giảng sai định dạng 12/25/2026', [
  `${FORM}; gõ «12/25/2026» vào Ngày khai giảng; Tạo lớp hoặc rời ô => ${EG_NGAY}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_59', 'P1', 'EG', 'Validation', 'Gõ ngày khai giảng 32/04/2027', [
  `${FORM}; gõ «32/04/2027» vào Ngày khai giảng => ${EG_NGAY}`,
]);
C('LMLOP_60', 'P2', 'BVA', 'Boundary', 'Gõ ngày khai giảng 29/02/2028 năm nhuận', [
  `${FORM}; gõ «29/02/2028» => Ô nhận ngày nhuận hợp lệ`,
]);
C('LMLOP_61', 'P2', 'BVA', 'Boundary', 'Gõ ngày khai giảng 29/02/2027 năm không nhuận', [
  `${FORM}; gõ «29/02/2027» => ${EG_NGAY}`,
]);
C('LMLOP_62', 'P0', 'EG', 'Validation', 'Ngày kết thúc trước ngày khai giảng', [
  `${DU}; ${FORM}; tên «{N}»; đủ ô *; khai giảng = ngày mai + 7, kết thúc = ngày mai; Tạo lớp => ${PEND('quan hệ hai ngày lớp', 'Chép tạo được hay báo; nếu báo thì chép nguyên văn')}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_63', 'P1', 'EP', 'Positive', 'Ngày kết thúc cùng ngày khai giảng', [
  `${DU}; tạo lớp «{N}» hai ngày cùng là ngày mai => Ghi nhận lưu được hay bị chặn; không bịa expected`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_64', 'P1', 'EG', 'Validation', 'Gõ ngày kết thúc sai định dạng 12/25/2026', [
  `${FORM}; gõ «12/25/2026» vào Ngày kết thúc => ${EG_NGAY}`,
]);
C('LMLOP_65', 'P1', 'EG', 'Validation', 'Gõ ngày kết thúc 31/04/2027', [
  `${FORM}; gõ «31/04/2027» vào Ngày kết thúc => ${EG_NGAY}`,
]);
C('LMLOP_66', 'P2', 'CL', 'Positive', 'Lịch ngày đóng khi bấm ra ngoài hoặc Esc', [
  `${FORM}; mở lịch Ngày khai giảng; bấm ra ngoài => Lịch đóng`,
  'Mở lại lịch; nhấn Esc => Lịch đóng',
]);

G('LMLOP Lớp học › [CL] Sĩ số tối đa');
C('LMLOP_67', 'P1', 'CL', 'Positive', 'Sĩ số tối đa mặc định trống và có dấu *', [
  `${FORM} => Ô Sĩ số tối đa trống, nhãn có *`,
]);
C('LMLOP_68', 'P0', 'EP', 'Happy path', 'Sĩ số 20 lưu và mở lại đúng 20', [
  'Tạo lớp «{N}» sĩ số 20 => Có lớp hoặc Blocked',
  'Mở lại => Sĩ số 20',
], { don: 'lớp rồi chương trình' });
C('LMLOP_69', 'P0', 'EG', 'Validation', 'Bỏ trống sĩ số thì không tạo lớp', [
  `${FORM}; điền tên «{N}» và ô * khác, bỏ sĩ số; Tạo lớp => ${EG_BAT_BUOC_LOP}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_70', 'P1', 'EG', 'Validation', 'Sĩ số 0 — ghi nhận, không bịa expected', [
  `${DU}; thử tạo lớp «{N}» sĩ số 0 => ${PEND('sĩ số 0', 'Chép lưu được hay báo lỗi')}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_71', 'P1', 'EG', 'Negative', 'Sĩ số -1 không tạo lớp', [
  `${FORM}; tên «{N}»; sĩ số -1, đủ ô khác; Tạo lớp => ${EG_LUU}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_72', 'P1', 'EG', 'Negative', 'Sĩ số chữ abc không tạo lớp', [
  `${FORM}; tên «{N}»; sĩ số «abc»; Tạo lớp => ${EG_LUU}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_73', 'P2', 'EG', 'Negative', 'Sĩ số 20.5 — ghi nhận', [
  `${FORM}; tên «{N}»; sĩ số «20.5»; Tạo lớp => Ghi nhận lưu, làm tròn hay báo lỗi`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_74', 'P2', 'EG', 'Negative', 'Sĩ số ký tự đặc biệt @#', [
  `${FORM}; tên «{N}»; sĩ số «@#»; Tạo lớp => ${EG_LUU}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_75', 'P2', 'CL', 'Boundary', 'Sĩ số 999999 — đo, không chấm MAX', [
  `${FORM}; sĩ số 999999 => ${DO('ô nhận hay báo vượt; không chấm ngưỡng')}`,
]);

G('LMLOP Lớp học › [ST] Banner hủy nút');
C('LMLOP_76', 'P0', 'ST', 'State transition', 'Banner thiếu điểm hiện khi chưa có điểm học đang dùng', [
  'Mở Điểm học tập, đọc số điểm đang dùng => Ghi số D',
  `${FORM} => Nếu D = 0: thấy «Chưa đủ dữ liệu để tạo lớp» và «Trung tâm chưa có điểm học tập đang dùng.» hoặc chép nguyên văn live; nếu D > 0: banner không còn hoặc chép nguyên văn`,
]);
C('LMLOP_77', 'P0', 'ST', 'Negative', 'Bấm Tạo lớp khi banner thiếu điểm còn', [
  `${FORM}; nếu banner còn: điền đủ ô * với tên «{N}» nếu điền được; bấm «Tạo lớp» => ${PEND('banner điểm — chờ cấp mã Q-EL', 'Chép bị chặn hay vẫn lưu; không Failed khi chưa chốt')}`,
], { don: 'lớp rồi chương trình' });
C('LMLOP_78', 'P1', 'ST', 'Positive', 'Hủy form đã nhập thì không tạo lớp', [
  `${FORM}; nhập tên «{N} Huy»; bấm Hủy => Form đóng; tìm «{N} Huy» => 0 dòng`,
]);
C('LMLOP_79', 'P1', 'ST', 'Positive', 'Đóng form bằng nút Đóng thì không tạo lớp', [
  `${FORM}; nhập tên «{N} Dong»; bấm Đóng => Form đóng; tìm «{N} Dong» => 0 dòng`,
]);
C('LMLOP_80', 'P2', 'CL', 'Positive', 'Đóng form khi đã nhập dở — ghi nhận hỏi hay mất', [
  `${FORM}; nhập tên «{N} Do»; bấm Đóng hoặc menu khác => Ghi nhận có hỏi mất dữ liệu hay đóng luôn`,
]);
C('LMLOP_81', 'P1', 'EG', 'Negative', 'Double-click Tạo lớp chỉ tạo một lớp', [
  `${DU}; điền đủ form tên «{N}»; double-click «Tạo lớp» => Nếu lưu được: tìm «{N}» đúng 1 dòng; nếu Blocked banner: không có dòng`,
], { don: 'lớp rồi chương trình' });

G('LMLOP Lớp học › [AUTHZ][AUDIT]');
C('LMLOP_82', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở thẳng /admin/elearning/classes', [
  'Đăng xuất; mở https://elearning-dongkinh.ddns.net/admin/elearning/classes => Về trang đăng nhập; không thấy lưới lớp',
]);
C('LMLOP_83', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366: form và lưới lớp không cắt nút Tạo lớp', [
  `${MO_LOP}; cửa sổ 1366×768 => Nút «Tạo lớp» bấm được; ${DO('tràn ngang nếu có')}`,
  `${FORM} => Các ô * nhìn thấy hoặc cuộn tới được`,
]);
C('LMLOP_84', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390: đo tràn form và lưới lớp', [
  `${MO_LOP}; cửa sổ 390×844 => ${DO('tràn ngang, nút Tạo lớp có bấm được')}`,
]);

S('LMCT', 'LM - Chương trình live');
G('LMCT Chương trình › [EP] Happy path');
C('LMCT_01', 'P0', 'EP', 'Happy path', 'Mở danh sách chương trình, đọc KPI và cột live', [
  'Mở /admin/elearning/programs => Tiêu đề «Chương trình, chủ đề»',
  'Đọc KPI => Có «CHƯƠNG TRÌNH ĐANG DÙNG», «TÍNH VÀO CHỈ SỐ LƯỢT», «CHỦ ĐỀ ĐANG DÙNG», «ĐÃ LƯU TRỮ»',
  'Đọc cột => «Chương trình», «Chủ đề», «Chỉ số lượt»',
]);
C('LMCT_02', 'P0', 'EP', 'Happy path', 'Thêm chương trình và một chủ đề QA-AUTOTEST', [
  'Bấm «Thêm chương trình» => Form mở',
  'Nhập tên «{N}» => Ô tên nhận «{N}»',
  'Thêm chủ đề «{N} CĐ» => Ô chủ đề nhận «{N} CĐ»',
  'Bấm lưu => Lưới có «{N}» và «{N} CĐ»',
], { don: 'chương trình' });
C('LMCT_03', 'P1', 'EP', 'Happy path', 'Thêm chương trình với hai chủ đề', [
  'Thêm «{N}»; chủ đề «{N} C1» và «{N} C2»; lưu => Lưới hiện đủ hai chủ đề',
], { don: 'chương trình' });
C('LMCT_04', 'P1', 'EP', 'Positive', 'Sửa tên và mô tả chương trình vừa tạo', [
  'Tạo «{N}»; Sửa; đổi tên «{N} S», mô tả «Mô tả {N}»; lưu => Lưới hiện «{N} S»',
  'Mở lại => Mô tả «Mô tả {N}»',
], { don: 'chương trình' });
C('LMCT_05', 'P1', 'EP', 'Happy path', 'Mở Thống kê lượt, đọc được màn, không chấm lại D-17', [
  'Bấm «Thống kê lượt» => Màn hoặc khối thống kê mở, không 5xx; không dùng 2 CT mẫu làm oracle số lượt',
]);
C('LMCT_06', 'P1', 'EP', 'Positive', 'Lọc Đang dùng thấy chương trình vừa tạo', [
  'Tạo «{N}» => Có trên lưới',
  'Lọc trạng thái Đang dùng => Vẫn thấy «{N}»',
], { don: 'chương trình' });

G('LMCT Chương trình › [EP] Tìm lưới');
C('LMCT_07', 'P2', 'EP', 'Positive', 'Tìm chương trình để trống', [
  'Mở programs; để trống ô tìm => Lưới không bị lọc thêm',
]);
C('LMCT_08', 'P0', 'EP', 'Happy path', 'Tìm đúng tên chương trình vừa tạo', [
  'Tạo «{N}» => Có CT',
  'Tìm «{N}» => 1 dòng «{N}»',
], { don: 'chương trình' });
C('LMCT_09', 'P1', 'EP', 'Positive', 'Tìm theo tên chủ đề vừa tạo', [
  'Tạo «{N}» chủ đề «{N} CĐ» => Có',
  'Tìm «{N} CĐ» => Thấy dòng chương trình «{N}»',
], { don: 'chương trình' });
C('LMCT_10', 'P1', 'EP', 'Negative', 'Tìm chương trình không có xyz123khongtontai', [
  'Tìm «xyz123khongtontai» => 0 dòng',
]);
C('LMCT_11', 'P2', 'EP', 'Positive', 'Tìm chương trình tiếng Việt có dấu', [
  'Tạo «{N} Xóa mù thử» => Có',
  'Tìm «Xóa mù» => Thấy «{N} Xóa mù thử»',
], { don: 'chương trình' });
C('LMCT_12', 'P1', 'CL', 'Positive', 'Lọc trạng thái Đang dùng và Đã lưu trữ', [
  'Mở lọc trạng thái; chép giá trị => Có Đang dùng',
  'Chọn Đã lưu trữ => Lưới chỉ CT lưu trữ hoặc 0 dòng; không 5xx',
]);
C('LMCT_13', 'P1', 'CL', 'Positive', 'Lưới chương trình đủ 3 cột live', [
  'Mở programs => Đúng 3 cột Chương trình, Chủ đề, Chỉ số lượt',
]);
C('LMCT_14', 'P2', 'CL', 'Positive', 'Hai chương trình mẫu chỉ đọc nhãn, không kết luận KPI', [
  'Mở programs; đọc tên 2 CT sẵn nếu còn => Chỉ chép nhãn; không dùng số KPI 2 / 1/2 làm expected',
]);

G('LMCT Chương trình › [CL] Tên');
C('LMCT_15', 'P1', 'CL', 'Positive', 'Tên chương trình mặc định trống có *', [
  'Bấm Thêm chương trình => Ô Tên chương trình trống, có *',
]);
C('LMCT_16', 'P0', 'EP', 'Happy path', 'Tên chương trình có dấu lưu được', [
  'Thêm tên «{N} Chương trình Đông Kinh»; lưu => Lưới hiện đủ dấu',
], { don: 'chương trình' });
C('LMCT_17', 'P1', 'EG', 'Validation', 'Bỏ trống tên chương trình thì không lưu — form live', [
  'Thêm chương trình, để trống tên, lưu => ' + EG_BAT_BUOC,
], { don: 'chương trình' });
C('LMCT_18', 'P1', 'EG', 'Validation', 'Tên chương trình chỉ khoảng trắng', [
  'Thêm tên ba dấu cách, lưu => ' + EG_BAT_BUOC,
], { don: 'chương trình' });
C('LMCT_19', 'P2', 'EP', 'Positive', 'Tên chương trình khoảng trắng đầu cuối — ghi nhận trim', [
  'Thêm tên «  {N}  », lưu => Ghi nhận tên trên lưới còn khoảng trắng hay đã cắt',
], { don: 'chương trình' });
C('LMCT_20', 'P2', 'EP', 'Positive', 'Tên chương trình ký tự đặc biệt', [
  'Thêm «{N} @#», lưu => Nếu lưu: hiện đúng dạng chữ',
], { don: 'chương trình' });
C('LMCT_21', 'P2', 'EP', 'Positive', 'Tên chương trình chứa emoji', [
  'Thêm «{N} 📘», lưu => Ghi nhận lưu hay chặn',
], { don: 'chương trình' });
C('LMCT_22', 'P2', 'CL', 'Boundary', 'Đo MAX tên chương trình, không BVA giả', [
  'Thêm; dán 300 ký tự A vào tên => ' + DO('số ký tự ô nhận'),
]);

G('LMCT Chương trình › [BVA] Mô tả 2000');
C('LMCT_23', 'P1', 'CL', 'Positive', 'Mô tả mặc định trống, đọc counter live', [
  'Thêm chương trình => Mô tả trống; đọc counter live (probe 24/12: «0 / 2000»); nếu counter mất thì chép UI lúc chạy, không Failed',
]);
C('LMCT_24', 'P1', 'EP', 'Positive', 'Để trống mô tả vẫn lưu chương trình', [
  'Thêm «{N}», để trống mô tả, lưu => Có «{N}» trên lưới',
], { don: 'chương trình' });
C('LMCT_25', 'P1', 'EP', 'Positive', 'Mô tả nhiều dòng giữ xuống dòng khi mở lại', [
  'Thêm «{N}», mô tả hai dòng «Dong1» xuống dòng «Dong2», lưu => Mở lại còn hai dòng',
], { don: 'chương trình' });
C('LMCT_26', 'P1', 'BVA', 'Boundary', 'Mô tả đúng 2000 ký tự', [
  'Thêm «{N}», dán 2000 ký tự A vào mô tả, lưu => Lưu được; mở lại đủ 2000 ký tự hoặc counter 2000/2000',
], { don: 'chương trình' });
C('LMCT_27', 'P1', 'BVA', 'Boundary', 'Mô tả 2001 ký tự', [
  'Thêm «{N}», dán 2001 ký tự A vào Mô tả, bấm lưu => Không lưu hoặc tự cắt còn 2000; chép hành vi; không nhận 2001 nếu UI ghi 0/2000',
], { don: 'chương trình', data: 'Tạo mới trong case, tiền tố «{N}», không dùng bản ghi có sẵn. Chuỗi 2001 ký tự A.' });
C('LMCT_28', 'P2', 'BVA', 'Boundary', 'Mô tả 1999 ký tự', [
  'Thêm «{N}», dán 1999 ký tự A, lưu => Lưu được',
], { don: 'chương trình' });
C('LMCT_29', 'P2', 'CL', 'Positive', 'Counter mô tả tăng theo ký tự đang gõ', [
  'Thêm; gõ «abc» vào mô tả => Counter tăng 3 nếu có counter; không thì đếm tay 3 ký tự trong ô',
]);

G('LMCT Chương trình › [CL] Radio và chủ đề');
C('LMCT_30', 'P1', 'CL', 'Positive', 'Radio chỉ số mặc định — ghi nhận đang chọn gì', [
  'Thêm chương trình => Chép radio đang chọn: «Tính vào chỉ số» hoặc «Không tính»',
]);
C('LMCT_31', 'P1', 'EP', 'Positive', 'Chọn Tính vào chỉ số, lưu, mở lại', [
  'Thêm «{N}», chọn «Tính vào chỉ số», lưu => Mở lại vẫn «Tính vào chỉ số»',
], { don: 'chương trình' });
C('LMCT_32', 'P1', 'EP', 'Positive', 'Chọn Không tính, lưu, mở lại', [
  'Thêm «{N}», chọn «Không tính», lưu => Mở lại vẫn «Không tính»',
], { don: 'chương trình' });
C('LMCT_33', 'P1', 'CL', 'Positive', 'Hai radio chỉ số loại trừ nhau', [
  'Thêm; chọn «Không tính» rồi «Tính vào chỉ số» => Chỉ một radio được chọn',
]);
C('LMCT_34', 'P2', 'CL', 'Positive', 'Bấm nhãn radio chỉ số', [
  'Thêm; bấm nhãn «Không tính» => Radio đó được chọn nếu UI cho bấm nhãn; không thì ghi nhận',
]);
C('LMCT_35', 'P1', 'CL', 'Positive', 'Đọc chú thích radio live, trỏ TTKH_02, không chấm lại D-17', [
  'Thêm; chép chú thích cạnh radio => Ghi nguyên văn; nếu lệch D-17: Spec mismatch, không Failed case này',
]);
C('LMCT_36', 'P1', 'CL', 'Positive', 'Chủ đề 1 mặc định placeholder Tên chủ đề', [
  'Thêm => Ô Chủ đề 1 placeholder «Tên chủ đề» hoặc chép placeholder live',
]);
C('LMCT_37', 'P1', 'EP', 'Happy path', 'Thêm chủ đề thứ hai rồi lưu', [
  'Thêm «{N}»; chủ đề 1 «{N} C1»; bấm «Thêm chủ đề»; nhập «{N} C2»; lưu => Lưới đủ hai chủ đề',
], { don: 'chương trình' });
C('LMCT_38', 'P2', 'ST', 'Positive', 'Bỏ chủ đề 1 rồi lưu', [
  'Thêm «{N}» với hai chủ đề; bấm «Bỏ chủ đề 1»; lưu => Ghi nhận chủ đề còn lại trên lưới',
], { don: 'chương trình' });
C('LMCT_39', 'P2', 'EG', 'Validation', 'Bỏ hết chủ đề rồi lưu — ghi nhận', [
  'Thêm «{N}»; bỏ hết chủ đề; lưu => Ghi nhận lưu được hay bị chặn',
], { don: 'chương trình' });
C('LMCT_40', 'P2', 'EG', 'Validation', 'Thêm chủ đề nhưng để trống tên', [
  'Thêm «{N}»; Thêm chủ đề; đọc dấu * của tên chủ đề; để trống tên chủ đề mới; lưu => Đọc dấu * lúc chạy: có * → lỗi tại trường và không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ cách ghi nhận hiện tại (chặn hay bỏ dòng trống)',
], { don: 'chương trình' });
C('LMCT_41', 'P1', 'EP', 'Positive', 'Tên chủ đề có dấu', [
  'Thêm «{N}» chủ đề «Chủ đề Đông Kinh»; lưu => Lưới hiện đủ dấu',
], { don: 'chương trình' });

G('LMCT Chương trình › [ST] Lưu trữ hủy');
C('LMCT_42', 'P1', 'ST', 'Positive', 'Lưu trữ chương trình QA có hộp xác nhận', [
  'Tạo «{N}»; bấm Lưu trữ => Có hộp xác nhận trước khi đổi trạng thái',
  'Hủy hộp => «{N}» vẫn Đang dùng',
], { don: 'chương trình' });
C('LMCT_43', 'P1', 'ST', 'Positive', 'Hủy popup lưu trữ thì chương trình còn Đang dùng', [
  'Tạo «{N}»; Lưu trữ; hủy xác nhận => Tìm «{N}» ở Đang dùng vẫn 1 dòng',
], { don: 'chương trình' });
C('LMCT_44', 'P1', 'ST', 'State transition', 'Xác nhận lưu trữ thì sang bộ lọc Đã lưu trữ', [
  'Tạo «{N}»; Lưu trữ; xác nhận => Lọc Đã lưu trữ thấy «{N}»; lọc Đang dùng không thấy',
], { donLuuTru: true });
C('LMCT_45', 'P1', 'ST', 'Positive', 'Hủy form thêm thì không tạo chương trình', [
  'Thêm; nhập «{N} Huy»; Hủy => Tìm «{N} Huy» => 0 dòng',
]);
C('LMCT_46', 'P2', 'CL', 'Positive', 'Đóng form thêm khi đã nhập dở', [
  'Thêm; nhập «{N} Do»; Đóng => Ghi nhận hỏi hay đóng luôn; tìm «{N} Do» => 0 dòng',
]);
C('LMCT_47', 'P1', 'EG', 'Negative', 'Double-click lưu chỉ tạo một chương trình', [
  'Thêm «{N}»; double-click nút lưu => Tìm «{N}» đúng 1 dòng',
], { don: 'chương trình' });
C('LMCT_48', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /programs', [
  'Đăng xuất; mở /admin/elearning/programs => Về đăng nhập',
]);
C('LMCT_49', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 màn chương trình', [
  'Mở programs, cửa sổ 1366 => ' + DO('nút Thêm chương trình bấm được'),
]);
C('LMCT_50', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 màn chương trình', [
  'Mở programs, cửa sổ 390 => ' + DO('tràn ngang'),
]);

S('LMDH', 'LM - Điểm học live');
G('LMDH Điểm học › [EP] Danh sách');
const DH = [
  ['LMDH_01', 'P0', 'EP', 'Happy path', 'Mở điểm học, đọc câu live và 3 KPI', ['Mở /admin/elearning/learning-points => Tiêu đề «Thôn và điểm học»; câu chứa «Mỗi thôn là một điểm học»; KPI «ĐIỂM ĐANG DÙNG», «ĐỦ ĐIỀU KIỆN HỌC KẾT HỢP», «ĐÃ LƯU TRỮ»']],
  ['LMDH_02', 'P1', 'CL', 'Positive', 'Câu rỗng khi 0 điểm học', ['Mở learning-points => Nếu 0 điểm: «Chưa có điểm học. Kiểm tra danh sách thôn đang hoạt động.»']],
  ['LMDH_03', 'P1', 'CL', 'Positive', 'KPI học kết hợp hiện gạch ngang khi chưa ngưỡng', ['Đọc KPI ĐỦ ĐIỀU KIỆN HỌC KẾT HỢP => «—» và/hoặc «Chưa có ngưỡng»; không chấm thành 0']],
  ['LMDH_04', 'P1', 'CL', 'Positive', 'Cảnh báo chưa cấu hình ngưỡng Internet', ['Mở learning-points => Có câu «Chưa cấu hình ngưỡng Internet để tính số điểm đủ điều kiện học kết hợp.» hoặc chép câu live nếu đã cấu hình']],
  ['LMDH_05', 'P2', 'EP', 'Positive', 'Tìm tên điểm để trống', ['Để trống «Tìm theo tên điểm học» => Lưới không lọc thêm']],
  ['LMDH_06', 'P1', 'EP', 'Negative', 'Tìm tên điểm không có', ['Tìm «xyz123khongtontai» => 0 dòng']],
  ['LMDH_07', 'P2', 'EP', 'Positive', 'Tìm điểm với khoảng trắng đầu cuối', ['Tìm chuỗi tên điểm đang có, bọc hai dấu cách đầu cuối => Ghi nhận trim và số dòng; không 5xx; lưới 0 điểm thì Blocked, chép list rỗng']],
  ['LMDH_08', 'P1', 'CL', 'Positive', 'Lọc trạng thái mặc định Đang dùng', ['Đọc lọc trạng thái => Mặc định «Đang dùng» hoặc chép live']],
  ['LMDH_09', 'P1', 'CL', 'Positive', 'Đổi lọc trạng thái điểm học', ['Đổi trạng thái sang giá trị khác => Lưới cập nhật, không 5xx']],
  ['LMDH_10', 'P1', 'CL', 'Positive', 'Lọc thôn mặc định Mọi thôn rồi đổi', ['Đọc «Lọc theo thôn» => Mặc định «Mọi thôn»', 'Đổi thôn nếu list có => Lưới cập nhật']],
  ['LMDH_11', 'P2', 'DT', 'Combination', 'Điểm học: Tìm tên điểm kết hợp lọc thôn', ['Tìm «xyz» và chọn một thôn => 0 dòng, không 5xx']],
  ['LMDH_12', 'P1', 'CL', 'Positive', 'Lưới điểm học đủ 5 cột', ['Đọc cột => Thôn bản tổ dân phố, Tên điểm học, Sức chứa, Học kết hợp, Người phụ trách']],
  ['LMDH_13', 'P0', 'CL', 'Positive', 'Không có nút Thêm điểm trên list — ghi nhận', ['Tìm nút Thêm / Tạo điểm => Không có trên probe 24/12; nếu đã có thì chép nhãn, không bịa CRUD']],
  ['LMDH_14', 'P2', 'CL', 'Positive', 'Khi 0 điểm không mở được chi tiết dòng', ['Khi lưới rỗng: không có dòng để bấm => Không mở chi tiết']],
  ['LMDH_15', 'P2', 'EG', 'Negative', 'Tìm điểm với ký tự đặc biệt', ['Tìm «@#$%» => Không 5xx']],
  ['LMDH_16', 'P2', 'CL', 'Positive', 'Breadcrumb Tổ chức lớp / Điểm học tập', ['Đọc breadcrumb => Có «Tổ chức lớp» và «Điểm học tập»']],
  ['LMDH_17', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở learning-points', ['Đăng xuất; mở /admin/elearning/learning-points => Về đăng nhập']],
  ['LMDH_18', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 điểm học', ['Cửa sổ 1366 => ' + DO('bộ lọc dùng được')]],
  ['LMDH_19', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 điểm học', ['Cửa sổ 390 => ' + DO('tràn ngang')]],
  ['LMDH_20', 'P1', 'EP', 'Positive', 'Tìm điểm theo tên thôn đang hiện trên lưới', ['Mở Điểm học tập; đọc số điểm đang dùng => Ghi số D', 'Nếu lưới có dòng: tìm theo tên thôn/điểm đang hiện, chép tên đã tìm => Thấy đúng tên đã chép, hoặc Blocked vì 0 điểm; không lấy CT mẫu', 'Không tạo thôn QA vì live không có form Thêm điểm => Đã ghi nhận']],
];
for (const [id, pri, tech, cov, name, steps] of DH) {
  C(id, pri, tech, cov, name, steps.map((s) => (s.includes(' => ') ? s : `${s} => Đã thực hiện`)));
}

S('LMLICH', 'LM - Lịch học live');
G('LMLICH Lịch học › [EP] Lưới tuần');
const LICH = [
  ['LMLICH_01', 'P0', 'EP', 'Happy path', 'Mở lịch học, đọc khoảng tuần đang xem', ['Mở /admin/elearning/schedule => Tiêu đề «Lịch học»; chép khoảng ngày trên câu live']],
  ['LMLICH_02', 'P1', 'EP', 'Positive', 'Tuần sau đổi khoảng ngày', ['Chép khoảng hiện tại => Ghi khoảng ngày D1–D2 đang hiện', 'Bấm «Tuần sau» => Khoảng mới là tuần kế của D1–D2; chép hai đầu khoảng sau khi bấm «Tuần sau»']],
  ['LMLICH_03', 'P1', 'EP', 'Positive', 'Tuần trước về khoảng cũ', ['Bấm Tuần sau rồi «Tuần trước» => Khoảng ngày về như trước']],
  ['LMLICH_04', 'P1', 'CL', 'Positive', 'Từ ngày và Đến ngày mặc định', ['Đọc hai ô ngày => Chép giá trị mặc định và placeholder dd/mm/yyyy nếu có']],
  ['LMLICH_05', 'P1', 'EP', 'Positive', 'Lịch học: Từ ngày bằng Đến ngày', ['Nhập cùng một ngày vào Từ và Đến => Lưới lọc trong đúng ngày đó, không 5xx']],
  ['LMLICH_06', 'P1', 'EG', 'Validation', 'Lịch học: Từ ngày lớn hơn Đến ngày', ['Từ = ngày mai + 2, Đến = ngày mai => ' + EG_NGAY]],
  ['LMLICH_07', 'P2', 'EP', 'Positive', 'Chỉ nhập Từ ngày, để trống Đến ngày', ['Chỉ nhập Từ = hôm nay => Ghi nhận lưới lọc hay báo thiếu Đến']],
  ['LMLICH_08', 'P1', 'EG', 'Validation', 'Gõ ngày lịch sai định dạng 12/25/2026', ['Gõ «12/25/2026» vào Từ ngày => ' + EG_NGAY]],
  ['LMLICH_09', 'P1', 'CL', 'Positive', 'Lọc giáo viên mặc định Tất cả giáo viên', ['Đọc lọc giáo viên => «Tất cả giáo viên» hoặc chép live']],
  ['LMLICH_10', 'P1', 'CL', 'Positive', 'Lọc thôn mặc định rồi đổi', ['Đọc lọc thôn => «Tất cả thôn và điểm học cũ» hoặc chép live', 'Đổi giá trị nếu list có => Lưới cập nhật']],
  ['LMLICH_11', 'P1', 'CL', 'Positive', 'Lưới 0 buổi hiện câu rỗng live', ['Khi không có buổi => «Không có buổi học trong khoảng ngày đã chọn. Thử mở rộng khoảng ngày.»']],
  ['LMLICH_12', 'P1', 'CL', 'Positive', 'Lưới lịch đủ 4 cột', ['Đọc cột => Lớp học, Ngày, Giờ, Điểm học']],
  ['LMLICH_13', 'P0', 'EP', 'Happy path', 'Tạo lớp và một buổi QA trong tuần đang xem thì thấy trên lưới', ['Tạo lớp «{N}» và 1 buổi trong tuần đang xem nếu UI lớp cho thêm buổi => Buổi hiện đúng tên lớp hoặc Blocked nếu không tạo được lớp/buổi', 'Mở lịch đúng khoảng => Thấy buổi hoặc Blocked']],
  ['LMLICH_14', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở schedule', ['Đăng xuất; mở /admin/elearning/schedule => Về đăng nhập']],
  ['LMLICH_15', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 lịch học', ['Cửa sổ 1366 => ' + DO('nút Tuần sau bấm được')]],
  ['LMLICH_16', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 lịch học', ['Cửa sổ 390 => ' + DO('tràn ngang')]],
];
for (const [id, pri, tech, cov, name, steps] of LICH) {
  const don = id === 'LMLICH_13' ? { don: 'buổi rồi lớp rồi chương trình' } : {};
  C(id, pri, tech, cov, name, steps.map((s) => (s.includes(' => ') ? s : `${s} => Đã chép giá trị`)), don);
}

console.log('L1a', CASES.length);
