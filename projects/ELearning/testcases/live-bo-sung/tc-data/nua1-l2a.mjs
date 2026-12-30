// Nửa đầu L2 phần A — LMTQ 12 + LMHS 52 + LMKH 50
import { make, PEND, DO, CHEP_HS, EG_LUU, EG_NGAY, EG_BAT_BUOC } from './_lib.mjs';

const { CASES, SHEETS, S, G, C } = make();
export { CASES, SHEETS };

const AUTH = (url) => `Đăng xuất; mở https://elearning-dongkinh.ddns.net${url} => Về trang đăng nhập; không thấy dữ liệu màn`;
const VP = (man, px) => `Đặt cửa sổ ${px}; mở lại màn => ${DO(man)}`;
const HS = '/admin/elearning/center-profile';
const PRE_HS = 'Trước khi sửa: chép toàn bộ giá trị form hồ sơ đang hiện; Sau case hoàn nguyên đúng bản đã chép (R-35), không để hồ sơ dùng chung mang chuỗi QA-AUTOTEST';

S('LMTQ', 'LM - Tổng quan TT live');
G('LMTQ Tổng quan › [EP] KPI khối');
C('LMTQ_01', 'P0', 'EP', 'Happy path', 'Mở tổng quan, đọc 4 KPI live', [
  'Mở /admin/elearning => Tiêu đề «Tổng quan hoạt động của Trung tâm»',
  'Đọc KPI => LỚP ĐANG HỌC, LỚP CHỜ KHÓA SỐ LIỆU, LƯỢT NGƯỜI HỌC NĂM HỌC, CHỈ SỐ TRUNG TÂM ĐẠT',
]);
C('LMTQ_02', 'P1', 'CL', 'Positive', 'Khối Việc cần xử lý rỗng', [
  'Đọc «Việc cần xử lý» => Khi 0 việc: «Không có việc cần xử lý.»; nếu có việc thì chép danh sách',
]);
C('LMTQ_03', 'P1', 'CL', 'Positive', 'Bảng 06 chỉ số hiện câu chưa có kết quả', [
  'Đọc khối «06 chỉ số Trung tâm học tập số» => «Chưa có kết quả chỉ số cho phạm vi này.» hoặc chép bảng nếu đã có kết quả',
]);
C('LMTQ_04', 'P1', 'CL', 'Positive', 'Tiến độ thôn: câu chưa xác định năm học', [
  'Đọc «Tiến độ theo thôn/bản/tổ dân phố» => «Chưa xác định được năm học…» hoặc chép câu live nếu đã có năm học',
]);
C('LMTQ_05', 'P1', 'CL', 'Positive', 'KPI lớp = 0 khớp nhãn 0 lớp', [
  'Khi lưới lớp 0 dòng: đọc KPI lớp đang học và lớp chờ khóa => Cả hai hiện 0 và đơn vị «lớp»',
]);
C('LMTQ_06', 'P1', 'CL', 'Positive', 'Lượt và chỉ số hiện «—» khi chưa đủ dữ liệu', [
  'Đọc LƯỢT NGƯỜI HỌC và CHỈ SỐ TRUNG TÂM ĐẠT => Khi chưa đủ dữ liệu hiện «—», không hiện 0',
]);
C('LMTQ_07', 'P2', 'CL', 'Positive', 'Breadcrumb Trang chủ / Tổng quan', [
  'Đọc breadcrumb => Có «Trang chủ» và «Tổng quan hoạt động của Trung tâm»',
]);
C('LMTQ_08', 'P1', 'ST', 'State transition', 'Tạo một lớp QA-AUTOTEST rồi về tổng quan: KPI lớp đổi', [
  'Chép KPI lớp đang học => Ghi N',
  'Tạo lớp «{N}» nếu form cho lưu => Có lớp hoặc Blocked banner điểm',
  'Mở lại /admin/elearning => Ghi nhận ô KPI nào tăng so với N; không chấm công thức design',
], { don: 'lớp rồi chương trình' });
C('LMTQ_09', 'P2', 'CL', 'Positive', 'Ctrl+K mở ô tìm — chỉ ghi nhận', [
  'Nhấn Ctrl+K => Ghi nhận ô tìm có mở hay không; chưa dump kết quả tìm',
]);
C('LMTQ_10', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /admin/elearning', [AUTH('/admin/elearning')]);
C('LMTQ_11', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 tổng quan', [VP('4 KPI đọc được', '1366×768')]);
C('LMTQ_12', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 tổng quan', [VP('tràn ngang', '390×844')]);

S('LMHS', 'LM - Hồ sơ TT live');
G('LMHS Hồ sơ Trung tâm › [EP] Happy');
C('LMHS_01', 'P0', 'EP', 'Happy path', 'Mở hồ sơ TT, đọc 3 khối thiếu chỉ số và heading', [
  `Mở ${HS} => Tiêu đề chứa «Hồ sơ Trung tâm»`,
  'Đọc heading => Người quản trị trang công khai, Quyết định thành lập, Phần mềm quản lý, Trang thông tin, Nhân sự Trung tâm',
  'Đọc 3 khối => «Còn thiếu cho Chỉ số 1», «Còn thiếu cho Chỉ số 2», «Còn thiếu cho Chỉ số 4»',
]);
C('LMHS_02', 'P0', 'EP', 'Happy path', 'Lưu đủ bộ hồ sơ QA-AUTOTEST rồi hoàn nguyên', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Điền họ tên «{N}», chức vụ «Cán bộ QA», SĐT 0912345678, số QĐ «{N} QD», ngày QĐ ngày chạy, tên phần mềm «{N} PM», URL https://example.invalid/qa, tên trang «{N} Trang», URL https://example.invalid/tt; bấm «Lưu hồ sơ» => Lưu được; không 5xx',
  'Mở lại form => Các ô vừa lưu khớp',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_03', 'P1', 'EP', 'Happy path', 'Mở lại sau lưu, đúng từng ô', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Điền họ tên «{N}», chức vụ «Cán bộ QA», SĐT 0912345678, số QĐ «{N} QD», ngày QĐ ngày chạy, tên phần mềm «{N} PM», URL https://example.invalid/qa, tên trang «{N} Trang», URL https://example.invalid/tt; bấm «Lưu hồ sơ» => Lưu được',
  'Tải lại trang => Từng ô khớp giá trị vừa lưu',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_04', 'P1', 'CL', 'Positive', 'Khối thiếu Chỉ số 1 liệt kê đúng mục live', [
  'Đọc «Còn thiếu cho Chỉ số 1» => Chép danh sách live (số QĐ, ngày, tệp, nhân sự, phần mềm…); không lấy trí nhớ thông tư',
]);
C('LMHS_05', 'P1', 'CL', 'Positive', 'Khối thiếu Chỉ số 2 liệt kê đúng mục live', [
  'Đọc «Còn thiếu cho Chỉ số 2» => Chép danh sách live',
]);
C('LMHS_06', 'P1', 'CL', 'Positive', 'Khối thiếu Chỉ số 4 liệt kê đúng mục live', [
  'Đọc «Còn thiếu cho Chỉ số 4 (trang thông tin)» => Chép danh sách live',
]);
C('LMHS_07', 'P1', 'EP', 'Positive', 'Ba ô liên hệ điền cả ba rồi lưu', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Điền Họ tên «{N}», Chức vụ «QA», SĐT 0912345678; Lưu hồ sơ => Lưu được',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_08', 'P1', 'EP', 'Positive', 'Ba ô liên hệ để trống cả ba rồi lưu', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Xóa trống Họ tên, Chức vụ, SĐT công khai; Lưu hồ sơ => Lưu được theo câu live «để trống cả ba để gỡ», hoặc chép thông báo nếu UI chặn',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_09', 'P1', 'EG', 'Validation', 'Chỉ điền Họ tên, bỏ Chức vụ và SĐT — ghi nhận', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Đọc dấu * của Họ tên, Chức vụ, SĐT; chỉ điền Họ tên «{N}», để trống Chức vụ và SĐT; Lưu => Đọc dấu * lúc chạy: có * → lỗi tại trường và không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]\n   - không có * → giữ cách ghi nhận hiện tại (lưu hay báo thiếu); đối câu «điền cả ba hoặc trống cả ba»',
], { pre: [PRE_HS], hoanNguyen: true });

G('LMHS Hồ sơ Trung tâm › [CL] Ô liên hệ và quyết định');
C('LMHS_10', 'P1', 'CL', 'Positive', 'Họ tên mặc định trên form hồ sơ', [
  `Mở ${HS} => Chép giá trị đang có trên ô Họ tên`,
  'Đọc ô Họ tên, không lưu => Giá trị không đổi',
]);
C('LMHS_11', 'P2', 'EP', 'Positive', 'Họ tên khoảng trắng đầu cuối — ghi nhận trim', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Nhập họ tên «  {N}  » cùng chức vụ và SĐT; lưu => Ghi nhận trim hay giữ khoảng trắng',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_12', 'P1', 'EP', 'Positive', 'Chức vụ có dấu', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Chức vụ «Phó giám đốc»; điền đủ ba ô liên hệ; lưu => Mở lại đúng dấu',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_13', 'P1', 'EP', 'Positive', 'SĐT công khai 0912345678', [
  `${PRE_HS} => ${CHEP_HS}`,
  'SĐT 0912345678; đủ ba ô; lưu => Mở lại đúng số',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_14', 'P1', 'EG', 'Negative', 'SĐT chữ abc', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Nhập SĐT «abc» => Ô không nhận chữ hoặc Lưu bị chặn; chép hành vi',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_15', 'P2', 'EP', 'Positive', 'SĐT dạng +84', [
  `${PRE_HS} => ${CHEP_HS}`,
  'SĐT «+84912345678»; đủ ba ô; lưu => Ghi nhận lưu hay báo định dạng',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_16', 'P1', 'EP', 'Positive', 'Số quyết định có dấu và số', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Số QĐ «{N} /QĐ-TT»; lưu => Mở lại đúng chuỗi',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_17', 'P1', 'CL', 'Positive', 'Ngày quyết định placeholder và chọn lịch', [
  'Đọc Ngày quyết định => Placeholder «dd/mm/yyyy» nếu ô trống',
  'Mở lịch, chọn ngày chạy => Ô hiện đúng ngày dạng dd/mm/yyyy; không lưu nếu chưa cần — nếu đã đổi thì hoàn nguyên',
]);
C('LMHS_18', 'P1', 'EG', 'Validation', 'Ngày quyết định sai định dạng 12/25/2026', [
  `${PRE_HS} => ${CHEP_HS}`,
  `Gõ «12/25/2026» vào Ngày quyết định => ${EG_NGAY}`,
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_19', 'P1', 'EG', 'Validation', 'Ngày quyết định 32/04/2027', [
  `${PRE_HS} => ${CHEP_HS}`,
  `Gõ «32/04/2027» => ${EG_NGAY}`,
], { pre: [PRE_HS], hoanNguyen: true });

G('LMHS Hồ sơ Trung tâm › [CL] PDF 1 MB');
C('LMHS_20', 'P0', 'CL', 'Happy path', 'Chưa chọn tệp, đọc «Chưa có tệp quyết định.»', [
  `Mở ${HS} => Nếu chưa có tệp: «Chưa có tệp quyết định.»; nhãn «Tệp quyết định (PDF tối đa 1 MB)»`,
]);
C('LMHS_21', 'P0', 'EP', 'Happy path', 'Chọn PDF hợp lệ dưới 1 MB, lưu, mở lại thấy tên tệp', [
  `${PRE_HS} => ${CHEP_HS}; giữ bản sao tệp gốc nếu có`,
  'Chọn tệp PDF thăm dò kích thước dưới 1 MB tên «{N}.pdf»; Lưu hồ sơ => Lưu được; mở lại thấy tên tệp',
], { pre: [PRE_HS, 'Sinh PDF thăm dò < 1 MB trong case'], hoanNguyen: true });
C('LMHS_22', 'P1', 'BVA', 'Boundary', 'PDF đúng 1 MB (UI ghi tối đa 1 MB)', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Chọn PDF đúng 1 MB => Ghi nhận nhận hay báo vượt; không lưu đè nếu bị từ chối',
], { pre: [PRE_HS], hoanNguyen: true, data: 'PDF thăm dò 1048576 byte; ghi chú: 1 MB hiểu là 1024×1024 vì UI không ghi hệ số; nếu UI từ chối thì chép, không Failed chỉ vì hệ số.' });
C('LMHS_23', 'P1', 'BVA', 'Boundary', 'PDF 1 MB cộng 1 byte', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Chọn PDF 1 MB + 1 byte => Không nhận hoặc báo vượt tối đa 1 MB',
], { pre: [PRE_HS], hoanNguyen: true, data: 'PDF thăm dò 1048577 byte; 1 MB hiểu là 1024×1024 vì UI không ghi hệ số; nếu UI nhận thì chép, không Failed chỉ vì hệ số.' });
C('LMHS_24', 'P1', 'EG', 'Negative', 'Chọn file .png thay PDF', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Chọn tệp .png => Không nhận hoặc báo chỉ PDF; chép thông báo',
], { pre: [PRE_HS], hoanNguyen: true, data: 'Tệp thăm dò đuôi .png tên QA-AUTOTEST' });
C('LMHS_25', 'P2', 'EP', 'Positive', 'Đuôi .PDF viết hoa', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Chọn tệp đuôi .PDF hợp lệ < 1 MB => Ghi nhận nhận hay từ chối',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_26', 'P2', 'EP', 'Positive', 'Tên tệp PDF tiếng Việt có dấu', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Chọn PDF tên «Quyết định Đông Kinh.pdf» < 1 MB => Ghi nhận nhận và hiện đúng dấu',
], { pre: [PRE_HS], hoanNguyen: true });

G('LMHS Hồ sơ Trung tâm › [CL] Phần mềm và trang');
C('LMHS_27', 'P1', 'EP', 'Positive', 'Tên phần mềm có dấu', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Tên phần mềm «Phần mềm {N}»; lưu => Mở lại đúng dấu',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_28', 'P1', 'EP', 'Positive', 'URL phần mềm https://example.invalid/qa', [
  `${PRE_HS} => ${CHEP_HS}`,
  'URL phần mềm https://example.invalid/qa; lưu => Mở lại đúng URL',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_29', 'P1', 'EG', 'Negative', 'URL phần mềm thiếu scheme', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Nhập URL phần mềm «example.invalid/qa»; Lưu => Ghi nhận bị chặn hay tự thêm https',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_30', 'P1', 'EG', 'Negative', 'URL javascript: không thành link chạy được', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Nhập URL phần mềm «javascript:alert(1)»; Lưu => Không lưu thành liên kết chạy được; chép thông báo',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_31', 'P1', 'EP', 'Positive', 'Tên trang thông tin có dấu', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Tên trang «Trang {N} Đông Kinh»; lưu => Mở lại đúng dấu',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_32', 'P1', 'EP', 'Positive', 'URL trang https://example.invalid/tt', [
  `${PRE_HS} => ${CHEP_HS}`,
  'URL trang https://example.invalid/tt; lưu => Mở lại đúng URL',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_33', 'P1', 'EG', 'Negative', 'URL trang sai định dạng', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Nhập URL trang «khong-phai-url»; Lưu => Bị chặn hoặc chép thông báo',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_34', 'P1', 'EP', 'Positive', 'Bấm Lưu khi không đổi — ghi nhận', [
  `Mở ${HS}; không sửa ô; bấm «Lưu hồ sơ» => Ghi nhận thông báo thành công hay không làm gì; giá trị không đổi`,
]);
C('LMHS_35', 'P1', 'EP', 'Positive', 'Thêm phân công: form mở, chép ô live', [
  'Bấm «Thêm phân công» => Form/hộp mở; chép đủ nhãn ô live; không bịa field. Probe 24/12 chưa dump form này',
]);
C('LMHS_36', 'P1', 'CL', 'Positive', 'Lưới nhân sự rỗng', [
  'Khi 0 phân công => «Chưa có phân công nhân sự.»',
]);
C('LMHS_37', 'P1', 'EP', 'Happy path', 'Thêm một phân công QA-AUTOTEST nếu form đủ ô', [
  'Mở Thêm phân công; nếu form có ô họ tên: nhập «{N} NS» và các ô * live; lưu => Lưới có «{N} NS» hoặc Blocked nếu thiếu ô/TK',
], { don: 'phân công nhân sự' });
C('LMHS_38', 'P2', 'ST', 'Positive', 'Hủy form phân công', [
  'Mở Thêm phân công; nhập dở nếu có ô; Hủy/Đóng => Không thêm dòng mới',
]);
C('LMHS_39', 'P1', 'CL', 'Positive', 'Cột lưới nhân sự đủ 7 cột live', [
  'Đọc cột => Họ tên, Loại nhân sự, Đơn vị công tác liên hệ, Thời gian, Trạng thái, Giảng dạy, Trang công khai',
]);
C('LMHS_40', 'P2', 'EG', 'Negative', 'PDF 0 KB — ghi nhận', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Chọn PDF 0 KB => Ghi nhận nhận hay từ chối',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_41', 'P2', 'EP', 'Positive', 'Đổi tệp PDF khác', [
  `${PRE_HS} => ${CHEP_HS}; giữ bản sao tệp gốc nếu có`,
  'Chọn PDF «{N}-a.pdf», lưu; rồi chọn «{N}-b.pdf», lưu => Tên tệp hiện là bản sau',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_42', 'P1', 'EP', 'Positive', 'F5 sau lưu giữ giá trị', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Lưu tên phần mềm «{N} PM»; F5 => Ô vẫn «{N} PM»',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_43', 'P2', 'EG', 'Negative', 'Double-click Lưu hồ sơ', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Đổi tên phần mềm «{N} PM»; double-click «Lưu hồ sơ» => Không nhân đôi bản ghi; giá trị lưu một lần',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_44', 'P1', 'CL', 'Positive', 'URL phần mềm placeholder https://', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Xóa tạm URL phần mềm nếu đang có, đọc placeholder => «https://»',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_45', 'P1', 'CL', 'Positive', 'URL trang placeholder https://', [
  'Đọc placeholder Đường dẫn trang thông tin => «https://»',
]);
C('LMHS_46', 'P2', 'EP', 'Positive', 'Emoji trong tên phần mềm', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Tên phần mềm «{N} 📘»; lưu => Ghi nhận lưu hay chặn',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_47', 'P2', 'CL', 'Boundary', 'Đo MAX từng ô chữ, không BVA giả', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Dán 300 ký tự A lần lượt vào Họ tên, Chức vụ, Số QĐ, Tên phần mềm, Tên trang; không bấm Lưu nếu chỉ đo độ dài ô => ' + DO('số ký tự mỗi ô nhận'),
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_48', 'P1', 'EP', 'Positive', 'Hồ sơ dùng chung: chép trước, sau case hoàn nguyên', [
  `${PRE_HS} => ${CHEP_HS}`,
  'Đối chiếu form với bản chép trước khi kết thúc => Form khớp bản chép; còn lệch thì ghi CLEANUP_FAILED',
], { pre: [PRE_HS], hoanNguyen: true });
C('LMHS_49', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở center-profile', [AUTH(HS)]);
C('LMHS_50', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 hồ sơ TT', [VP('nút Lưu hồ sơ bấm được', '1366×768')]);
C('LMHS_51', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 hồ sơ TT', [VP('tràn ngang', '390×844')]);
C('LMHS_52', 'P1', 'EG', 'Validation', 'Điền 1 trong 3 ô liên hệ rồi lưu — đối câu cả ba hoặc trống cả ba', [
  `${PRE_HS} => ${CHEP_HS}`,
  `Đọc dấu * của ba ô liên hệ; chỉ điền SĐT 0912345678, để trống Họ tên và Chức vụ; Lưu => Đọc dấu * lúc chạy: có * → lỗi tại trường và không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ cách ghi nhận hiện tại. ${PEND('3 ô liên hệ', 'Chép lưu hay báo; đối câu live')}`,
], { pre: [PRE_HS], hoanNguyen: true });

S('LMKH', 'LM - Kế hoạch live');
G('LMKH Kế hoạch › [EP] Happy');
const FORM_KH = 'Bấm «Lập kế hoạch»';
C('LMKH_01', 'P0', 'EP', 'Happy path', 'Mở danh sách kế hoạch, đọc mẫu Sở và nút Lập', [
  'Mở /admin/elearning/plans => Tiêu đề «Kế hoạch hoạt động»',
  'Đọc mẫu => «Chưa có mẫu được ban hành.» hoặc chép mẫu live; không dùng dòng «Kế hoạch 1» làm oracle',
  'Tìm nút «Lập kế hoạch» => Nút hiện trên màn',
]);
C('LMKH_02', 'P0', 'EP', 'Happy path', 'Mở form Lập kế hoạch, đủ nhãn live', [
  `${FORM_KH} => Có Năm, Quý, Tên kế hoạch, Chuyên đề, Thời gian dự kiến, Điểm học tập, Giáo viên, Đơn vị phối hợp, Kinh phí dự kiến (đồng), Số học viên dự kiến; nút Hủy, Đóng, Lưu kế hoạch`,
]);
C('LMKH_03', 'P0', 'EP', 'Happy path', 'Lưu kế hoạch QA-AUTOTEST đủ ô bắt buộc', [
  `${FORM_KH} => Form mở`,
  'Năm đang hiện; tên «{N}»; chuyên đề «{N} CĐ»; thời gian giá trị UI chấp nhận => Các ô nhận giá trị',
  'Điểm học nếu list có (0 điểm thì Blocked); kinh phí 100000; số HV 20 => Các ô * còn lại nhận giá trị hoặc Blocked',
  'Bấm «Lưu kế hoạch» => Danh sách có «{N}» hoặc Blocked vì 0 điểm học',
], { don: 'kế hoạch' });
C('LMKH_04', 'P1', 'EP', 'Happy path', 'Mở lại kế hoạch vừa tạo, đúng từng ô', [
  `${FORM_KH} => Form mở`,
  'Năm đang hiện; tên «{N}»; chuyên đề «{N} CĐ»; thời gian giá trị UI chấp nhận; điểm học nếu list có (0 điểm thì Blocked); kinh phí 100000; số HV 20; Lưu kế hoạch => Danh sách có «{N}» hoặc Blocked vì 0 điểm học',
  'Mở lại «{N}» => Tên, chuyên đề, thời gian, điểm, kinh phí, số HV khớp; không mở «Kế hoạch 1»',
], { don: 'kế hoạch' });
C('LMKH_05', 'P1', 'CL', 'Positive', 'Năm mặc định — đọc live', [
  `${FORM_KH} => Chép giá trị ô Năm lúc mở form; đối chiếu probe 24/12: «2026»; đọc lại lúc chạy, không Failed nếu UI đổi`,
]);
C('LMKH_06', 'P1', 'CL', 'Positive', 'Quý mặc định — đọc live', [
  `${FORM_KH} => Chép giá trị ô Quý lúc mở form; đối chiếu probe 24/12: «Cả năm»; đọc lại lúc chạy, không Failed nếu UI đổi`,
]);
C('LMKH_07', 'P1', 'CL', 'Positive', 'Đổi Quý từng giá trị live', [
  `${FORM_KH}; mở Quý, chép mọi giá trị => Có ít nhất một giá trị`,
  'Nếu list ≤5: lần lượt chọn từng quý, điền đủ ô *, tên «{N}» + tên quý, Lưu kế hoạch => Mỗi quý lưu được hoặc Blocked điểm; tên luôn chứa «{N}» để dọn. Nếu list >5: chỉ chọn từng quý, không lưu hết, không thêm ID',
], { don: 'kế hoạch' });

G('LMKH Kế hoạch › [EG] Bỏ trống bắt buộc');
const TRONG = (o) => `${FORM_KH}; điền đủ ô * khác, bỏ «${o}»; Lưu kế hoạch => ${EG_BAT_BUOC}`;
const DON_KH = { don: 'kế hoạch' };
C('LMKH_08', 'P0', 'EG', 'Validation', 'Bỏ trống Tên kế hoạch', [TRONG('Tên kế hoạch')], DON_KH);
C('LMKH_09', 'P0', 'EG', 'Validation', 'Bỏ trống Chuyên đề', [TRONG('Chuyên đề')], DON_KH);
C('LMKH_10', 'P0', 'EG', 'Validation', 'Bỏ trống Thời gian dự kiến', [TRONG('Thời gian dự kiến')], DON_KH);
C('LMKH_11', 'P0', 'EG', 'Validation', 'Bỏ trống Điểm học tập', [TRONG('Điểm học tập')], DON_KH);
C('LMKH_12', 'P0', 'EG', 'Validation', 'Bỏ trống Kinh phí dự kiến', [TRONG('Kinh phí dự kiến (đồng)')], DON_KH);
C('LMKH_13', 'P0', 'EG', 'Validation', 'Bỏ trống Số học viên dự kiến', [TRONG('Số học viên dự kiến')], DON_KH);
C('LMKH_14', 'P1', 'EG', 'Validation', 'Bỏ trống Năm', [TRONG('Năm')], DON_KH);

G('LMKH Kế hoạch › [CL] Tên chuyên đề thời gian điểm');
C('LMKH_15', 'P1', 'EP', 'Positive', 'Tên kế hoạch có dấu', [
  'Lưu kế hoạch tên «{N} Kế hoạch Đông Kinh» đủ ô * => Danh sách hiện đủ dấu hoặc Blocked điểm học',
], { don: 'kế hoạch' });
C('LMKH_16', 'P1', 'EG', 'Validation', 'Tên kế hoạch chỉ khoảng trắng', [
  `${FORM_KH}; tên ba dấu cách; đủ ô * khác; Lưu => ${EG_BAT_BUOC}`,
], DON_KH);
C('LMKH_17', 'P2', 'EP', 'Positive', 'Tên kế hoạch ký tự đặc biệt', [
  'Lưu tên «{N} @#» => Nếu lưu: hiện đúng dạng chữ; emoji tách — case này không gồm emoji',
], { don: 'kế hoạch' });
C('LMKH_18', 'P1', 'EP', 'Positive', 'Chuyên đề có dấu', [
  'Lưu chuyên đề «Xóa mù chữ» trên kế hoạch «{N}» => Mở lại đúng dấu hoặc Blocked',
], { don: 'kế hoạch' });
C('LMKH_19', 'P1', 'EP', 'Positive', 'Thời gian dự kiến — ghi nhận định dạng UI chấp nhận', [
  `${FORM_KH}; nhập thời gian «Quý 1/2027» => ${DO('ô nhận hay báo định dạng')}`,
]);
C('LMKH_20', 'P1', 'CL', 'Positive', 'Điểm học: mở list, 0 điểm thì ghi nhận', [
  `${FORM_KH}; mở Điểm học tập => Chép list; 0 điểm thì list rỗng hoặc câu live`,
]);
C('LMKH_21', 'P1', 'EP', 'Positive', 'Giáo viên để trống vẫn lưu', [
  'Lưu «{N}» đủ ô *, để trống Giáo viên => Lưu được hoặc Blocked điểm',
], { don: 'kế hoạch' });
C('LMKH_22', 'P1', 'EP', 'Positive', 'Đơn vị phối hợp để trống vẫn lưu', [
  'Lưu «{N}» đủ ô *, để trống Đơn vị phối hợp => Lưu được hoặc Blocked điểm',
], { don: 'kế hoạch' });

G('LMKH Kế hoạch › [CL] Kinh phí và số HV');
C('LMKH_23', 'P1', 'CL', 'Positive', 'Kinh phí mặc định — đọc live', [
  `${FORM_KH} => Chép giá trị Kinh phí lúc mở; đối chiếu probe 24/12: «0»; đọc lại lúc chạy, không Failed nếu UI đổi`,
]);
C('LMKH_24', 'P1', 'EP', 'Positive', 'Kinh phí 100000', [
  'Lưu «{N}» kinh phí 100000 => Mở lại 100000 hoặc Blocked',
], { don: 'kế hoạch' });
C('LMKH_25', 'P1', 'EG', 'Negative', 'Kinh phí 0 — ghi nhận', [
  `${FORM_KH}; kinh phí 0; đủ ô khác; Lưu => ${PEND('kinh phí 0', 'Chép lưu hay báo')}`,
], DON_KH);
C('LMKH_26', 'P1', 'EG', 'Negative', 'Kinh phí -1', [
  `${FORM_KH}; kinh phí -1; Lưu => ${EG_LUU}`,
], DON_KH);
C('LMKH_27', 'P1', 'EG', 'Negative', 'Kinh phí chữ abc', [
  `${FORM_KH}; kinh phí «abc»; Lưu => ${EG_LUU}`,
], DON_KH);
C('LMKH_28', 'P2', 'EG', 'Negative', 'Kinh phí thập phân 1000.5', [
  `${FORM_KH}; kinh phí «1000.5»; Lưu => Ghi nhận lưu, làm tròn hay báo`,
], DON_KH);
C('LMKH_29', 'P1', 'EP', 'Positive', 'Số học viên 20', [
  'Lưu «{N}» số HV 20 => Mở lại 20 hoặc Blocked',
], { don: 'kế hoạch' });
C('LMKH_30', 'P1', 'EG', 'Negative', 'Số học viên 0 — ghi nhận', [
  `${FORM_KH}; số HV 0; Lưu => ${PEND('số HV 0', 'Chép lưu hay báo')}`,
], DON_KH);
C('LMKH_31', 'P1', 'EG', 'Negative', 'Số học viên -1', [
  `${FORM_KH}; số HV -1; Lưu => ${EG_LUU}`,
], DON_KH);
C('LMKH_32', 'P1', 'EG', 'Negative', 'Số học viên chữ abc', [
  `${FORM_KH}; số HV «abc»; Lưu => ${EG_LUU}`,
], DON_KH);

G('LMKH Kế hoạch › [ST] Hủy nút mẫu');
C('LMKH_33', 'P1', 'ST', 'Positive', 'Hủy form đã nhập thì không tạo kế hoạch', [
  `${FORM_KH}; tên «{N} Huy»; Hủy => Tìm «{N} Huy» => 0 dòng`,
]);
C('LMKH_34', 'P1', 'ST', 'Positive', 'Đóng form thì không tạo kế hoạch', [
  `${FORM_KH}; tên «{N} Dong»; Đóng => Tìm «{N} Dong» => 0 dòng`,
]);
C('LMKH_35', 'P1', 'EG', 'Negative', 'Double-click Lưu kế hoạch chỉ tạo một bản', [
  'Điền đủ form «{N}»; double-click «Lưu kế hoạch» => Tìm «{N}» đúng 1 dòng hoặc Blocked điểm',
], { don: 'kế hoạch' });
C('LMKH_36', 'P2', 'CL', 'Positive', 'Mẫu Sở chưa ban hành thì không chọn được mẫu', [
  'Khi câu «Chưa có mẫu được ban hành.»: tìm control chọn mẫu => Không chọn được mẫu',
]);
C('LMKH_37', 'P1', 'EP', 'Positive', 'Tìm hoặc đọc dòng kế hoạch vừa tạo, không mở Kế hoạch 1', [
  'Tạo «{N}» => Có hoặc Blocked',
  'Trên danh sách tìm «{N}» => Thấy đúng «{N}»; không dùng «Kế hoạch 1» làm expected',
], { don: 'kế hoạch' });
C('LMKH_38', 'P2', 'CL', 'Boundary', 'Đo MAX tên kế hoạch', [
  `${FORM_KH}; dán 300 ký tự A vào tên => ${DO('số ký tự ô nhận')}`,
]);
C('LMKH_39', 'P1', 'EG', 'Negative', 'Năm không phải số', [
  `${FORM_KH}; Năm «abc»; Lưu => ${EG_LUU}`,
], DON_KH);
C('LMKH_40', 'P1', 'EG', 'Negative', 'Số học viên thập phân 20.5', [
  `${FORM_KH}; số HV «20.5»; Lưu => Ghi nhận lưu, làm tròn hay báo`,
], DON_KH);
C('LMKH_41', 'P2', 'CL', 'Boundary', 'Kinh phí rất lớn — đo', [
  `${FORM_KH}; kinh phí 999999999999 => ${DO('ô nhận hay báo vượt')}`,
]);
C('LMKH_42', 'P1', 'CL', 'Positive', 'Điểm học bỏ chọn sau khi đã chọn', [
  `${FORM_KH}; chọn một điểm nếu list có; bỏ chọn => Ô về trống; Lưu thì báo thiếu điểm`,
], DON_KH);
C('LMKH_43', 'P1', 'CL', 'Positive', 'Quý để trống nếu control cho phép — ghi nhận', [
  `${FORM_KH}; đọc dấu * của Quý; xóa Quý nếu xóa được; đủ ô *; Lưu => Đọc dấu * lúc chạy: có * → lỗi tại trường và không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ cách ghi nhận hiện tại (lưu hay bắt buộc quý)`,
], DON_KH);
C('LMKH_44', 'P0', 'EP', 'Happy path', 'Happy chỉ bắt buộc, tùy chọn trống', [
  'Lưu «{N}» chỉ ô *, GV và đơn vị trống => Có trên danh sách hoặc Blocked điểm',
], { don: 'kế hoạch' });
C('LMKH_45', 'P1', 'EP', 'Happy path', 'Happy đủ GV và đơn vị QA-AUTOTEST', [
  'Thêm đơn vị «{N} DV» => Có đơn vị',
  'Lưu kế hoạch «{N}» chọn đơn vị «{N} DV» và GV nếu list có => Mở lại đúng hoặc Blocked thiếu GV/điểm',
], { don: 'kế hoạch rồi đơn vị' });
C('LMKH_46', 'P2', 'EP', 'Positive', 'Trim tên kế hoạch — ghi nhận', [
  'Lưu tên «  {N}  » => Ghi nhận tên trên danh sách còn khoảng trắng hay đã cắt',
], { don: 'kế hoạch' });
C('LMKH_47', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /plans', [AUTH('/admin/elearning/plans')]);
C('LMKH_48', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 kế hoạch', [VP('nút Lập kế hoạch bấm được', '1366×768')]);
C('LMKH_49', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 kế hoạch', [VP('tràn ngang', '390×844')]);
C('LMKH_50', 'P1', 'EP', 'Positive', 'Sau case xóa kế hoạch QA-AUTOTEST, tìm lại 0 dòng', [
  'Tạo «{N}» => Có hoặc Blocked',
  'Xóa hoặc hủy kế hoạch «{N}» nếu UI cho; tìm lại «{N}» => 0 dòng; không xóa được thì giữ tiền tố QA-AUTOTEST và ghi CLEANUP_FAILED',
], { don: 'kế hoạch' });

console.log('L2a', CASES.length);
