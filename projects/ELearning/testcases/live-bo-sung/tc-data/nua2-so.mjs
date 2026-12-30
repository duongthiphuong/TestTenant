// Nửa sau Sở — LMSOTQ…LMSOLX. Blueprint rút gọn: tự đánh PREFIX_01… liên tục.
import { make, DO, PTR, LOGIN_SO } from './_lib.mjs';

const { CASES, SHEETS, S, G, C } = make();
export { CASES, SHEETS };

const AUTH = (url) => `Đăng xuất cổng Sở; mở https://elearning-so-gddt.ddns.net${url} => Về trang đăng nhập; không thấy dữ liệu màn Sở`;
const VP = (man, px) => `Đặt cửa sổ ${px}; mở lại màn => ${DO(man)}`;
const MO = (url, tieu) => `Mở ${url} => URL chứa ${url}; heading chứa «${tieu}» hoặc chép heading live; màn mở, không 5xx`;
const SO = { cong: 'so' };
const SAU = 'Sau case (chạy dù đạt hay không): tìm «{N}»; nếu UI vẫn lưu thì dọn => 0 dòng; không xóa được → CLEANUP_FAILED';
const DUNG_HK = 'Đăng nhập admin_dongkinh; tạo lớp «{N}»; khóa sổ nếu UI cho; không dựng được → Blocked, chép';

S('LMSOTQ', 'LM - Sở Tổng quan live', LOGIN_SO);
G('LMSOTQ Sở Tổng quan › [EP] Happy');
const TQ = '/admin/province/overview';
C('LMSOTQ_01', 'P0', 'EP', 'Happy path', 'Mở tổng quan toàn tỉnh, đọc KPI live', [
  `${MO(TQ, 'Tổng quan')}`,
  'Đọc KPI xã => Chép số đo; probe 24/12: 1 xã Đông Kinh «Chưa có kết quả» — đọc lại, không chấm công thức 4/6',
]);
C('LMSOTQ_02', 'P0', 'EP', 'Happy path', 'Tìm xã «Đông Kinh» trên tổng quan Sở', [
  `Mở ${TQ}; nhập «Đông Kinh» vào ô Tìm xã => Còn dòng Đông Kinh hoặc chép 0 dòng nếu tên live khác — không bịa`,
]);
G('LMSOTQ Sở Tổng quan › [EG] Negative');
C('LMSOTQ_03', 'P1', 'EP', 'Negative', 'Tìm xã không tồn tại xyz123khongtontai', [
  'Nhập «xyz123khongtontai» => 0 dòng; câu «Không có xã phù hợp bộ lọc.» hoặc chép live',
]);
G('LMSOTQ Sở Tổng quan › [CL] Mặc định/control');
C('LMSOTQ_04', 'P1', 'CL', 'Positive', 'Lọc chip Đạt trên tổng quan Sở', [
  'Bấm chip «Đạt» => Lưới chỉ xã Đạt hoặc 0 dòng; không 5xx',
]);
C('LMSOTQ_05', 'P1', 'CL', 'Positive', 'Lọc chip Đang thực hiện', [
  'Bấm chip «Đang thực hiện» => Lưới cập nhật hoặc 0 dòng',
]);
C('LMSOTQ_06', 'P1', 'CL', 'Positive', 'Lọc chip Không đạt', [
  'Bấm chip «Không đạt» => Lưới cập nhật hoặc 0 dòng',
]);
C('LMSOTQ_07', 'P1', 'CL', 'Positive', 'Lọc chip Chưa có kết quả', [
  'Bấm chip «Chưa có kết quả» => Thấy Đông Kinh nếu live vẫn chưa kết quả; chép',
]);
C('LMSOTQ_08', 'P1', 'CL', 'Positive', 'Nhóm xã mặc định rồi đổi nếu list có', [
  'Đọc Nhóm xã => Chép mặc định',
  'Đổi nhóm khác nếu list có => Lưới cập nhật; 1 nhóm: chép, không Blocked cả case',
]);
C('LMSOTQ_09', 'P1', 'CL', 'Positive', 'Đổi Sắp xếp mức độ hoàn thành', [
  'Đọc Sắp xếp mặc định; đổi chiều nếu có => Thứ tự đổi hoặc giữ khi 1 xã; không chấm công thức mức',
]);
G('LMSOTQ Sở Tổng quan › [EP] Happy');
C('LMSOTQ_10', 'P0', 'EP', 'Happy path', 'Xuất CSV tổng quan Sở — đọc tệp', [
  'Bấm «Xuất CSV» => Tải được tệp; không 5xx; chép tên tệp',
]);
C('LMSOTQ_11', 'P0', 'EP', 'Happy path', 'Bấm Lập báo cáo từ tổng quan Sở', [
  'Bấm «Lập báo cáo» => Mở màn báo cáo hoặc form; không 5xx',
]);
G('LMSOTQ Sở Tổng quan › [CL] Mặc định/control');
C('LMSOTQ_12', 'P1', 'EP', 'Positive', 'Xem chi tiết xã Đông Kinh', [
  'Bấm «Xem chi tiết» trên dòng Đông Kinh nếu có => Mở chi tiết; không có nút: chép',
]);
C('LMSOTQ_13', 'P1', 'DT', 'Combination', 'Tìm Đông Kinh kết hợp chip Chưa có kết quả', [
  'Tìm «Đông Kinh» và chip «Chưa có kết quả» => Dòng còn lại thỏa cả hai hoặc 0 dòng',
]);
G('LMSOTQ Sở Tổng quan › [EG] Negative');
C('LMSOTQ_14', 'P2', 'EG', 'Negative', 'Tìm xã với ký tự đặc biệt @#$%', [
  'Nhập «@#$%» => Không 5xx; 0 dòng hoặc câu rỗng',
]);
G('LMSOTQ Sở Tổng quan › [CL] Mặc định/control');
C('LMSOTQ_15', 'P2', 'EP', 'Positive', 'Trim ô tìm xã khoảng trắng đầu cuối', [
  'Tìm «  Đông Kinh  » => Ghi nhận có ra dòng hay không',
]);
G('LMSOTQ Sở Tổng quan › [AUTHZ] Chưa đăng nhập');
C('LMSOTQ_16', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở tổng quan Sở', [AUTH(TQ)], SO);
G('LMSOTQ Sở Tổng quan › [CL] Viewport');
C('LMSOTQ_17', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 tổng quan Sở — đọc live', [VP('ô Tìm xã dùng được', '1366×768')]);
C('LMSOTQ_18', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 tổng quan Sở — đọc live', [VP('tràn ngang tổng quan Sở', '390×844')]);

S('LMSOTN', 'LM - Sở Tenant live', LOGIN_SO);
G('LMSOTN Tenant cấp dưới › [EP] Happy');
const TN = '/admin/province/children';
C('LMSOTN_01', 'P0', 'EP', 'Happy path', 'Mở Tenant cấp dưới, đọc cây live', [
  `${MO(TN, 'Tenant')}`,
  'Đọc cây => Chép nút và dòng; không sửa tenant',
]);
G('LMSOTN Tenant cấp dưới › [CL] Mặc định/control');
C('LMSOTN_02', 'P1', 'CL', 'Positive', 'Cột Tên, Loại, Tỉnh, Xã trên lưới tenant', [
  'Đọc cột => Tên, Loại, Tỉnh, Xã hoặc chép cột live',
]);
C('LMSOTN_03', 'P1', 'CL', 'Positive', 'Dòng Trung tâm học tập Phường Đông Kinh', [
  'Tìm dòng Đông Kinh => Thấy «Trung tâm học tập Phường Đông Kinh» hoặc chép tên live',
]);
C('LMSOTN_04', 'P1', 'CL', 'Positive', 'Không sửa tenant trên màn đọc cây', [
  'Tìm nút Sửa, Xóa, Thêm tenant => Không có hoặc không dùng; case chỉ đọc',
]);
C('LMSOTN_05', 'P1', 'CL', 'Positive', 'Đọc cột Loại từng dòng đang hiện', [
  'Đọc Loại => Chép giá trị live; không đối chiếu danh mục trí nhớ',
]);
C('LMSOTN_06', 'P1', 'CL', 'Positive', 'Breadcrumb Tenant cấp dưới', [
  `Mở ${TN}; đọc breadcrumb => Chép nguyên văn breadcrumb của đúng màn Tenant cấp dưới`,
]);
C('LMSOTN_07', 'P1', 'CL', 'Positive', 'Đếm dòng tenant đang hiện — ghi số đo', [
  'Đếm dòng => Ghi số; không dùng số mẫu làm oracle',
]);
G('LMSOTN Tenant cấp dưới › [AUTHZ] Chưa đăng nhập');
C('LMSOTN_08', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở tenant cấp dưới', [AUTH(TN)], SO);
G('LMSOTN Tenant cấp dưới › [CL] Viewport');
C('LMSOTN_09', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 tenant cấp dưới', [VP('cột Tên đọc được', '1366×768')]);
C('LMSOTN_10', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 tenant cấp dưới', [VP('tràn ngang lưới tenant', '390×844')]);

S('LMSOBC', 'LM - Sở Báo cáo live', LOGIN_SO);
G('LMSOBC Sở Lập báo cáo › [EP] Happy');
const BC = '/admin/province/report';
C('LMSOBC_01', 'P0', 'EP', 'Happy path', 'Mở lập báo cáo Sở, đọc trạng thái Nháp', [
  `${MO(BC, 'Báo cáo')}`,
  'Đọc trạng thái => «Nháp» hoặc chép live; không viết lại SOBC happy nghiệp vụ',
]);
C('LMSOBC_02', 'P0', 'EP', 'Happy path', 'Tải Excel dự thảo báo cáo nháp', [
  'Bấm «Tải Excel dự thảo» => Tải được tệp; không 5xx',
]);
G('LMSOBC Sở Lập báo cáo › [CL] Mặc định/control');
C('LMSOBC_03', 'P1', 'CL', 'Positive', 'Chọn loại Sơ kết', [
  'Chọn «Sơ kết» nếu có => Màn đổi loại; chép',
]);
C('LMSOBC_04', 'P1', 'CL', 'Positive', 'Chọn loại Tổng kết', [
  'Chọn «Tổng kết» nếu có => Màn đổi loại',
]);
C('LMSOBC_05', 'P1', 'CL', 'Positive', 'Chọn loại Báo cáo Bộ', [
  'Chọn «Báo cáo Bộ» nếu có => Màn đổi loại',
]);
C('LMSOBC_06', 'P1', 'EP', 'Positive', 'In PDF báo cáo Sở', [
  'Bấm «In PDF» => Tải hoặc mở PDF; không 5xx',
]);
C('LMSOBC_07', 'P1', 'ST', 'State transition', 'Phát hành nội bộ — mutate, sau case ghi nhận hoàn nguyên', [
  'Đọc và chép trạng thái trước phát hành => Chép trạng thái gốc',
  'Bấm «Phát hành nội bộ» chỉ khi QA cho mutate trong chính lượt chạy; chưa cho → Not test => Trạng thái đổi hoặc chép bị chặn; chưa cho mutate: Not test',
  'Sau case (chạy dù đạt hay không): đưa trạng thái về đúng bản đã chép ở bước 1; đọc lại; lệch → CLEANUP_FAILED => Trạng thái khớp bản đã chép; không hoàn nguyên được thì CLEANUP_FAILED kèm trạng thái hiện tại',
], { data: 'Báo cáo nháp Sở đang mở; ghi trạng thái trước phát hành; không dùng số liệu mẫu làm oracle' });
C('LMSOBC_08', 'P2', 'CL', 'Positive', 'File Excel dự thảo mở được', [
  'Tải Excel; mở tệp => Mở được; chép tên tệp, không chấm tên (D-31)',
]);
C('LMSOBC_09', 'P2', 'CL', 'Positive', 'File PDF báo cáo Sở mở được', [
  'In PDF; mở tệp => Mở được',
]);
C('LMSOBC_10', 'P1', 'CL', 'Positive', 'Đổi kỳ báo cáo nếu control có', [
  'Đổi kỳ => Nội dung cập nhật hoặc chép không có ô kỳ',
]);
C('LMSOBC_11', 'P1', 'CL', 'Positive', 'Báo cáo khi chưa số liệu — không 5xx', [
  'Mở báo cáo kỳ hiện tại => Không 5xx; thiếu số hiện «-» hoặc câu rỗng — chép',
]);
C('LMSOBC_12', 'P1', 'CL', 'Positive', 'Không chấm tổng hợp số liệu Sở trên case live', [
  'Đọc bảng => Chỉ chép; không viết lại SOBC_03/04',
]);
C('LMSOBC_13', 'P2', 'CL', 'Positive', 'Tên nút Tải Excel dự thảo và In PDF — chép live', [
  'Đọc nhãn nút => Chép; lệch blueprint thì ghi live',
]);
G('LMSOBC Sở Lập báo cáo › [AUTHZ] Chưa đăng nhập');
C('LMSOBC_14', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở báo cáo Sở', [AUTH(BC)], SO);
G('LMSOBC Sở Lập báo cáo › [CL] Viewport');
C('LMSOBC_15', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 báo cáo Sở', [VP('nút Tải Excel dự thảo bấm được', '1366×768')]);
C('LMSOBC_16', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 báo cáo Sở', [VP('tràn ngang báo cáo Sở', '390×844')]);

S('LMSON', 'LM - Sở Nhắc việc live', LOGIN_SO);
G('LMSON Nhắc việc xã › [EP] Happy');
const NV = '/admin/province/reminders';
C('LMSON_01', 'P0', 'EP', 'Happy path', 'Mở nhắc việc xã, đọc KPI live', [
  `${MO(NV, 'Nhắc')}`,
  'Đọc KPI nhắc => Chép số đo',
]);
G('LMSON Nhắc việc xã › [CL] Mặc định/control');
C('LMSON_02', 'P1', 'CL', 'Positive', 'List nhắc có dòng Đông Kinh', [
  'Đọc list => Có Đông Kinh hoặc chép list live; không gửi hàng loạt xã khác',
]);
C('LMSON_03', 'P1', 'CL', 'Positive', 'Lời nhắn counter 0/500 trên form nhắc', [
  'Mở form nhắc Đông Kinh; để trống lời nhắn => Counter «0/500» hoặc «0 / 500»',
]);
G('LMSON Nhắc việc xã › [EP] Happy');
C('LMSON_04', 'P0', 'EP', 'Happy path', 'Gửi nhắc QA tới Đông Kinh rồi đọc lịch sử', [
  'Chọn Đông Kinh; lời nhắn «{N}»; bấm «Gửi nhắc việc» => Gửi được; không 5xx',
  'Đọc lịch sử => Thấy «{N}»',
], { don: 'nhắc việc nếu UI cho xóa; không xóa được thì ghi CLEANUP_FAILED' });
G('LMSON Nhắc việc xã › [BVA] Lời nhắn 500');
C('LMSON_05', 'P1', 'BVA', 'Boundary', 'Lời nhắn 499 ký tự', [
  'Nhập lời nhắn 499 ký tự A => Ô nhận đủ 499',
], { data: 'Lời nhắn 499 ký tự A (max-1, UI 0/500)' });
C('LMSON_06', 'P1', 'BVA', 'Boundary', 'Lời nhắn đúng 500 ký tự', [
  'Nhập lời nhắn 500 ký tự A => Ô nhận đủ 500',
], { data: 'Lời nhắn 500 ký tự A (max UI 0/500)' });
C('LMSON_07', 'P1', 'BVA', 'Boundary', 'Lời nhắn 501 ký tự', [
  'Nhập lời nhắn 501 ký tự A => Cắt hoặc báo vượt',
], { data: 'Lời nhắn 501 ký tự A (max+1)' });
G('LMSON Nhắc việc xã › [CL] Mặc định/control');
C('LMSON_08', 'P1', 'CL', 'Positive', 'Không gửi hàng loạt xã thật ngoài Đông Kinh', [
  'Đọc danh sách chọn xã => Case chỉ gửi Đông Kinh; không tick xã thật khác',
]);
C('LMSON_09', 'P1', 'CL', 'Positive', 'Lịch sử nhắc rỗng trước khi gửi QA', [
  'Đọc lịch sử khi chưa có «{N}» => Câu rỗng hoặc chép; không dùng nhắc có sẵn làm oracle',
]);
G('LMSON Nhắc việc xã › [EG] Validation');
C('LMSON_10', 'P1', 'EG', 'Validation', 'Lời nhắn để trống rồi gửi — ghi nhận bắt buộc hay không', [
  'Để trống lời nhắn; điền trường nhận diện còn điền được nếu có bằng «{N}»; Gửi nhắc việc => Ghi nhận gửi được hay báo; đọc dấu * lúc chạy',
  SAU,
], { data: 'Lời nhắn trống; trường nhận diện còn điền được mang «{N}» nếu UI cho' });
G('LMSON Nhắc việc xã › [CL] Mặc định/control');
C('LMSON_11', 'P1', 'CL', 'Positive', 'Counter lời nhắn tăng khi gõ', [
  'Gõ 10 ký tự => Counter 10/500 hoặc chép',
]);
C('LMSON_12', 'P1', 'CL', 'Positive', 'Hủy form nhắc việc', [
  'Nhập dở lời nhắn; Hủy nếu có => Không thêm lịch sử «{N}»',
]);
G('LMSON Nhắc việc xã › [EG] Negative');
C('LMSON_13', 'P1', 'EG', 'Negative', 'Double-click Gửi nhắc việc Sở — đã gửi một lần', [
  'Lời nhắn «{N}»; double-click Gửi => Không tạo 2 dòng trùng',
], { don: 'nhắc việc nếu UI cho xóa' });
G('LMSON Nhắc việc xã › [CL] Mặc định/control');
C('LMSON_14', 'P2', 'EP', 'Positive', 'Lời nhắn tiếng Việt có dấu', [
  'Gửi lời nhắn «{N} nhắc Đông Kinh» => Lịch sử đúng dấu',
], { don: 'nhắc việc nếu UI cho xóa' });
C('LMSON_15', 'P2', 'EP', 'Positive', 'Trim lời nhắn khoảng trắng đầu cuối', [
  'Chọn Đông Kinh; nhập lời nhắn «  {N}  »; Gửi nhắc việc => Gửi được hoặc chép thông báo',
  'Đọc lịch sử => Ghi nhận lịch sử còn khoảng trắng hay đã trim; chép nguyên văn dòng',
  'Sau case dọn nếu UI cho => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Lời nhắn «  {N}  » gửi tới Đông Kinh' });
G('LMSON Nhắc việc xã › [AUTHZ] Chưa đăng nhập');
C('LMSON_16', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở nhắc việc Sở', [AUTH(NV)], SO);
G('LMSON Nhắc việc xã › [CL] Viewport');
C('LMSON_17', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 nhắc việc Sở — đọc live', [VP('ô lời nhắn dùng được', '1366×768')]);
C('LMSON_18', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 nhắc việc Sở — đọc live', [VP('tràn ngang form nhắc', '390×844')]);

S('LMSOHK', 'LM - Sở Hậu kiểm live', LOGIN_SO);
G('LMSOHK Hậu kiểm › [EP] Happy');
const HK = '/admin/province/post-checks';
const FORM_HK = 'Bấm nút gửi yêu cầu hậu kiểm live — chép nhãn nút';
C('LMSOHK_01', 'P0', 'EP', 'Happy path', 'Mở hậu kiểm Sở, đọc 4 KPI live', [
  `${MO(HK, 'Hậu kiểm')}`,
  'Đọc 4 KPI => Chép nhãn và số đo',
]);
C('LMSOHK_02', 'P0', 'EP', 'Happy path', 'Mở form gửi hậu kiểm, đủ nhãn live', [
  `${FORM_HK} => Có Xã và Trung tâm, Lớp đã khóa, Chỉ số, Năm học bắt đầu, Nội dung yêu cầu, nút Gửi — hoặc chép nhãn live`,
]);
C('LMSOHK_03', 'P0', 'EP', 'Happy path', 'Gửi hậu kiểm QA khi có lớp đã khóa', [
  `${DUNG_HK} => Có lớp khóa hoặc Blocked`,
  `Đăng nhập so_admin_A; mở form gửi hậu kiểm; chọn Đông Kinh, lớp khóa QA, chỉ số, năm, nội dung «{N}»; Gửi => Gửi được nếu đủ tiên quyết; không 5xx`,
  'Đọc lưới hậu kiểm => Có dòng nội dung QA',
  'Sau case: dọn yêu cầu QA; đăng nhập lại TT dọn lớp QA => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Lớp «{N}» trên Đông Kinh; nội dung yêu cầu «{N}»' });
G('LMSOHK Hậu kiểm › [EG] Validation');
C('LMSOHK_04', 'P1', 'EG', 'Validation', 'Bỏ trống Xã và Trung tâm — trỏ ELR99_20', [
  `${FORM_HK} => Form mở`,
  'Đọc nhãn Xã và Trung tâm => ' + PTR('ELR99_20', 'Xã và Trung tâm'),
]);
C('LMSOHK_05', 'P1', 'EG', 'Validation', 'Bỏ trống Chỉ số — trỏ ELR99_21', [
  `${FORM_HK} => Form mở`,
  'Đọc nhãn Chỉ số => ' + PTR('ELR99_21', 'Chỉ số'),
]);
C('LMSOHK_06', 'P1', 'EG', 'Validation', 'Bỏ trống Năm học bắt đầu — trỏ ELR99_22', [
  `${FORM_HK} => Form mở`,
  'Đọc nhãn Năm học bắt đầu => ' + PTR('ELR99_22', 'Năm học bắt đầu'),
]);
C('LMSOHK_07', 'P1', 'EG', 'Validation', 'Bỏ trống Nội dung yêu cầu — trỏ ELR99_23', [
  `${FORM_HK} => Form mở`,
  'Đọc nhãn Nội dung yêu cầu => ' + PTR('ELR99_23', 'Nội dung yêu cầu'),
]);
G('LMSOHK Hậu kiểm › [CL] Mặc định/control');
C('LMSOHK_08', 'P1', 'CL', 'Positive', '0 lớp đã khóa thì list lớp rỗng', [
  `${FORM_HK}; chọn Đông Kinh; mở Lớp đã khóa => 0 lớp khóa: list rỗng; chép`,
]);
C('LMSOHK_09', 'P1', 'CL', 'Positive', 'Lớp đã khóa để trống — đọc dấu sao lúc chạy', [
  `${FORM_HK}; đọc nhãn Lớp đã khóa => Có * thì ghi bắt buộc; không * thì ghi nhận tùy chọn`,
]);
C('LMSOHK_10', 'P1', 'CL', 'Positive', 'Mở list Chỉ số, chép giá trị live', [
  `${FORM_HK}; mở Chỉ số => Chép list; không bịa tên chỉ số`,
]);
C('LMSOHK_11', 'P1', 'CL', 'Positive', 'Năm học bắt đầu mặc định — đọc live', [
  `${FORM_HK}; đọc Năm học bắt đầu => Chép mặc định`,
]);
C('LMSOHK_12', 'P1', 'EP', 'Positive', 'Nội dung yêu cầu tiếng Việt có dấu', [
  `${DUNG_HK} => Có lớp khóa hoặc Blocked`,
  `Đăng nhập so_admin_A; mở form; chọn Đông Kinh, lớp khóa, chỉ số, năm; nội dung «{N} yêu cầu Đông Kinh»; Gửi => Lưu đúng dấu nếu gửi được; thiếu lớp khóa: Blocked`,
  'Đọc lưới => Có dòng nội dung có dấu hoặc Blocked',
  'Sau case dọn yêu cầu và lớp QA => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Nội dung «{N} yêu cầu Đông Kinh»' });
C('LMSOHK_13', 'P1', 'CL', 'Positive', 'Hủy form gửi hậu kiểm', [
  `${FORM_HK}; nhập dở; Hủy hoặc Đóng => Không thêm dòng «{N}»`,
]);
G('LMSOHK Hậu kiểm › [EG] Negative');
C('LMSOHK_14', 'P1', 'EG', 'Negative', 'Double-click Gửi hậu kiểm Sở — đã gửi một lần', [
  `${DUNG_HK} => Có lớp khóa hoặc Blocked`,
  `Đăng nhập so_admin_A; mở form; chọn Đông Kinh, lớp khóa, chỉ số, năm; nội dung «{N}»; double-click Gửi => Không tạo 2 yêu cầu trùng; thiếu lớp khóa: Blocked`,
  'Đọc lưới => Đúng 1 dòng «{N}» nếu gửi được; Blocked nếu thiếu lớp',
  'Sau case dọn yêu cầu và lớp QA => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Nội dung «{N}»; double-click Gửi' });
G('LMSOHK Hậu kiểm › [CL] Mặc định/control');
C('LMSOHK_15', 'P1', 'CL', 'Positive', 'KPI hậu kiểm khớp số dòng lưới', [
  'Đọc 4 KPI và đếm dòng => Khớp hoặc ghi lệch số đo',
]);
C('LMSOHK_16', 'P1', 'CL', 'Positive', 'Cột lưới hậu kiểm — chép live', [
  `Mở ${HK}; đọc cột => Chép đủ cột của đúng màn hậu kiểm Sở`,
]);
C('LMSOHK_17', 'P1', 'CL', 'Positive', 'Câu rỗng khi chưa có yêu cầu', [
  'Đọc lưới 0 dòng => Chép câu rỗng live',
]);
C('LMSOHK_18', 'P2', 'CL', 'Boundary', 'Đo MAX nội dung yêu cầu, không BVA giả', [
  `${FORM_HK}; dán 300 ký tự A vào Nội dung => ${DO('số ký tự ô nhận')}`,
]);
C('LMSOHK_19', 'P2', 'EP', 'Positive', 'Nội dung xuống dòng', [
  `${DUNG_HK} => Có lớp khóa hoặc Blocked`,
  `Đăng nhập so_admin_A; mở form; chọn Đông Kinh, lớp khóa, chỉ số, năm; nội dung hai dòng «Dòng 1 {N}» và «Dòng 2»; Gửi => Giữ xuống dòng hoặc chép; thiếu lớp khóa: Blocked`,
  'Đọc lưới => Có dòng nội dung QA hoặc Blocked',
  'Sau case dọn yêu cầu và lớp QA => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Nội dung hai dòng mang «{N}»' });
C('LMSOHK_20', 'P1', 'CL', 'Positive', 'Không chấm kết quả chỉ số khi gửi hậu kiểm', [
  'Đọc form => Chỉ kiểm control live; không chấm đạt/không đạt chỉ số',
]);
C('LMSOHK_21', 'P1', 'EP', 'Positive', 'Chọn xã Đông Kinh trên form', [
  `${FORM_HK}; mở Xã và Trung tâm; chọn Đông Kinh nếu có => Ô hiện Đông Kinh`,
]);
C('LMSOHK_22', 'P2', 'EP', 'Positive', 'Emoji trong nội dung yêu cầu', [
  `${DUNG_HK} => Có lớp khóa hoặc Blocked`,
  `Đăng nhập so_admin_A; mở form; chọn Đông Kinh, lớp khóa, chỉ số, năm; nội dung «{N} 📘»; Gửi => Ghi nhận nhận hay chặn; thiếu lớp khóa: Blocked`,
  'Đọc lưới => Chép dòng nội dung hoặc Blocked',
  'Sau case dọn yêu cầu và lớp QA => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Nội dung «{N} 📘»' });
C('LMSOHK_23', 'P2', 'EP', 'Positive', 'Trim nội dung yêu cầu', [
  `${DUNG_HK} => Có lớp khóa hoặc Blocked`,
  `Đăng nhập so_admin_A; mở form; chọn Đông Kinh, lớp khóa, chỉ số, năm; nội dung «  {N}  »; Gửi => Ghi nhận trim; thiếu lớp khóa: Blocked`,
  'Đọc lưới => Chép dòng nội dung hoặc Blocked',
  'Sau case dọn yêu cầu và lớp QA => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Nội dung «  {N}  »' });
C('LMSOHK_24', 'P1', 'CL', 'Positive', 'Breadcrumb hậu kiểm Sở — đọc live', [
  `Mở ${HK}; đọc breadcrumb => Chép nguyên văn breadcrumb của đúng màn hậu kiểm Sở`,
]);
C('LMSOHK_25', 'P1', 'CL', 'Positive', 'Đối chiếu dấu sao 4 trường bắt buộc form hậu kiểm', [
  `${FORM_HK}; đọc * => Xã và Trung tâm, Chỉ số, Năm học bắt đầu, Nội dung yêu cầu có *; Lớp đã khóa đọc live`,
]);
G('LMSOHK Hậu kiểm › [AUTHZ] Chưa đăng nhập');
C('LMSOHK_26', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở hậu kiểm Sở', [AUTH(HK)], SO);
G('LMSOHK Hậu kiểm › [CL] Viewport');
C('LMSOHK_27', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 hậu kiểm Sở — đọc live', [VP('nút gửi yêu cầu thấy được', '1366×768')]);
C('LMSOHK_28', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 hậu kiểm Sở — đọc live', [VP('tràn ngang form hậu kiểm', '390×844')]);

S('LMSOTD', 'LM - Sở Tra cứu đoàn live', LOGIN_SO);
G('LMSOTD Tra cứu đoàn Sở › [EP] Happy');
const TD = '/admin/province/appraisals';
C('LMSOTD_01', 'P0', 'EP', 'Happy path', 'Mở tra cứu đoàn Sở, đọc KPI và câu rỗng', [
  `${MO(TD, 'thẩm định')}`,
  'Đọc KPI => Chép; 0 quyền thì câu rỗng live',
]);
C('LMSOTD_02', 'P0', 'CL', 'Happy path', 'Bấm Cấp quyền, form mở, chép ô live', [
  'Bấm nút cấp quyền live => Form mở hoặc chép',
  'Chép mọi nhãn ô => Không bịa field; không viết lại SOBC_01',
]);
C('LMSOTD_03', 'P1', 'EP', 'Positive', 'Cấp quyền QA — thiếu TK đoàn Q-EL-142 thì BLOCKED', [
  'Mở form cấp quyền; chép ô (đã làm ở LMSOTD_02) => Biên bản ô live hoặc chép form không mở',
  'Q-EL-142 thiếu TK đoàn → Blocked, chép, dừng => Thiếu TK: Blocked; không bịa tài khoản đoàn',
  'Điền từng ô live bằng giá trị «{N}» / TK đoàn kiểm thử; hạn = ngày mai nếu có ô hạn; bấm cấp => Cấp được; không 5xx',
  'Đọc lưới quyền => Có dòng quyền QA còn hiệu lực',
  'Sau case: thu hồi quyền QA nếu UI cho => Dòng QA hết hiệu lực hoặc CLEANUP_FAILED',
], { data: 'Giá trị QA «{N}» và TK đoàn kiểm thử; hạn = ngày mai nếu có ô hạn' });
G('LMSOTD Tra cứu đoàn Sở › [EG] Validation');
C('LMSOTD_04', 'P1', 'EG', 'Validation', 'Bỏ trống ô bắt buộc đầu tiên form cấp quyền Sở', [
  'Đăng nhập alias so_admin_A; mở form; chép ô * (đã chép ở LMSOTD_02) => Có list hoặc Blocked form không mở',
  'Q-EL-142 thiếu TK đoàn → Blocked, chép => Thiếu TK đoàn: Blocked Q-EL-142',
  'Điền hợp lệ mọi ô * còn lại bằng «{N}» / TK đoàn; bỏ trống đúng ô * đầu tiên; bấm cấp => Lỗi tại đúng ô đó; giữ form; không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Câu chữ [PENDING Q-EL-197]',
  'Sau case: thu hồi nếu lỡ lưu; tìm «{N}» => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Ô * còn lại điền «{N}» / TK đoàn; ô * đầu tiên để trống; alias so_admin_A' });
G('LMSOTD Tra cứu đoàn Sở › [CL] Mặc định/control');
C('LMSOTD_05', 'P1', 'CL', 'Positive', 'Hủy form cấp quyền Sở', [
  'Mở form; Hủy => Không thêm dòng',
]);
C('LMSOTD_06', 'P1', 'CL', 'Positive', 'Cột lưới quyền Sở — chép live', [
  `Mở ${TD}; đọc cột => Chép nguyên văn cột của đúng màn tra cứu đoàn Sở`,
]);
C('LMSOTD_07', 'P1', 'CL', 'Positive', 'Quyền còn hiệu lực đếm trên KPI Sở', [
  'Đọc KPI => Khớp số dòng còn hạn',
]);
C('LMSOTD_08', 'P1', 'ST', 'State transition', 'Thu hồi quyền nếu có thao tác', [
  'Cấp một quyền «{N}» như LMSOTD_03 => Có dòng quyền QA hoặc Blocked Q-EL-142',
  'Trên dòng vừa cấp: bấm thu hồi nếu có nút; không có nút → ghi nhận, không Failed thiếu nút nếu UI không có => Dòng đổi trạng thái hết hiệu lực hoặc biến mất',
  'Sau case: nếu chưa thu hồi được thì thử lại; đọc lưới => Không còn quyền QA còn hạn',
], {
  data: 'Quyền «{N}» cấp trong case',
  pre: ['Q-EL-142 có TK đoàn; thiếu → Blocked'],
});
C('LMSOTD_09', 'P1', 'CL', 'Positive', 'Breadcrumb tra cứu đoàn Sở', [
  `Mở ${TD}; đọc breadcrumb => Chép nguyên văn breadcrumb của đúng màn tra cứu đoàn Sở`,
]);
G('LMSOTD Tra cứu đoàn Sở › [AUTHZ] Chưa đăng nhập');
C('LMSOTD_10', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở appraisals Sở', [AUTH(TD)], SO);
G('LMSOTD Tra cứu đoàn Sở › [CL] Viewport');
C('LMSOTD_11', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 tra cứu đoàn Sở', [VP('nút cấp quyền thấy được', '1366×768')]);
C('LMSOTD_12', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 tra cứu đoàn Sở', [VP('tràn ngang lưới đoàn Sở', '390×844')]);

S('LMSOHL', 'LM - Sở Học liệu live', LOGIN_SO);
G('LMSOHL Học liệu tỉnh Sở › [EP] Happy');
const HL = '/admin/province/materials';
const FORM_HL = 'Bấm nút thêm học liệu live — chép nhãn';
C('LMSOHL_01', 'P0', 'EP', 'Happy path', 'Mở học liệu Sở, đọc KPI 4 trạng thái', [
  `${MO(HL, 'Học liệu')}`,
  'Đọc 4 KPI trạng thái => Chép số đo; không dùng học liệu mẫu làm oracle',
]);
C('LMSOHL_02', 'P0', 'EP', 'Happy path', 'Mở form thêm học liệu, đủ nhãn live', [
  `${FORM_HL} => Có Tên, Nguồn, Lĩnh vực, Chủ đề, Ngôn ngữ, Loại nội dung, Địa chỉ HTTPS; placeholder https://`,
]);
C('LMSOHL_03', 'P0', 'EP', 'Happy path', 'Lưu nháp học liệu QA đủ ô bắt buộc', [
  `${FORM_HL} => Form mở`,
  'Tên «{N}»; chọn Nguồn, Lĩnh vực, Chủ đề, Ngôn ngữ live; HTTPS https://example.invalid/qa; lưu nháp => List có «{N}»',
], { don: 'học liệu Sở' });
G('LMSOHL Học liệu tỉnh Sở › [CL] Mặc định/control');
C('LMSOHL_04', 'P1', 'EP', 'Positive', 'Tìm tên học liệu QA', [
  'Tạo «{N}» => Có dòng',
  'Tìm «{N}» => 1 dòng',
], { don: 'học liệu Sở' });
G('LMSOHL Học liệu tỉnh Sở › [EG] Negative');
C('LMSOHL_05', 'P1', 'EP', 'Negative', 'Tìm học liệu không tồn tại', [
  'Tìm «xyz123khongtontai» => 0 dòng',
]);
G('LMSOHL Học liệu tỉnh Sở › [CL] Mặc định/control');
C('LMSOHL_06', 'P1', 'CL', 'Positive', 'Lọc học liệu Sở theo trạng thái hoặc lĩnh vực', [
  'Đổi một bộ lọc live => Lưới cập nhật; chép tên lọc',
]);
G('LMSOHL Học liệu tỉnh Sở › [EG] Validation');
C('LMSOHL_07', 'P0', 'EG', 'Validation', 'Bỏ trống Tên học liệu — trỏ ELR99_25', [
  `${FORM_HL} => Form mở`,
  'Đọc nhãn Tên => ' + PTR('ELR99_25', 'Tên'),
]);
C('LMSOHL_08', 'P0', 'EG', 'Validation', 'Bỏ trống Nguồn — trỏ ELR99_26', [
  `${FORM_HL} => Form mở`,
  'Đọc nhãn Nguồn => ' + PTR('ELR99_26', 'Nguồn'),
]);
C('LMSOHL_09', 'P0', 'EG', 'Validation', 'Bỏ trống Lĩnh vực — trỏ ELR99_27', [
  `${FORM_HL} => Form mở`,
  'Đọc nhãn Lĩnh vực => ' + PTR('ELR99_27', 'Lĩnh vực'),
]);
C('LMSOHL_10', 'P0', 'EG', 'Validation', 'Bỏ trống Chủ đề — trỏ ELR99_28', [
  `${FORM_HL} => Form mở`,
  'Đọc nhãn Chủ đề => ' + PTR('ELR99_28', 'Chủ đề'),
]);
C('LMSOHL_11', 'P0', 'EG', 'Validation', 'Bỏ trống Ngôn ngữ — trỏ ELR99_29', [
  `${FORM_HL} => Form mở`,
  'Đọc nhãn Ngôn ngữ => ' + PTR('ELR99_29', 'Ngôn ngữ'),
]);
C('LMSOHL_12', 'P0', 'EG', 'Validation', 'Bỏ trống Địa chỉ HTTPS — trỏ ELR99_30', [
  `${FORM_HL} => Form mở`,
  'Đọc nhãn Địa chỉ HTTPS => ' + PTR('ELR99_30', 'Địa chỉ HTTPS'),
]);
G('LMSOHL Học liệu tỉnh Sở › [EG] Negative');
C('LMSOHL_13', 'P1', 'EG', 'Negative', 'Địa chỉ HTTPS sai định dạng', [
  `${FORM_HL}; HTTPS «khong-phai-url»; lưu => Không lưu hoặc báo; chép`,
], { don: 'học liệu nếu UI vẫn lưu' });
C('LMSOHL_14', 'P1', 'EG', 'Negative', 'Địa chỉ javascript: không thành link chạy được', [
  `${FORM_HL}; HTTPS «javascript:alert(1)»; lưu => Không lưu thành liên kết chạy được; chép`,
], { don: 'học liệu nếu UI vẫn lưu' });
G('LMSOHL Học liệu tỉnh Sở › [CL] Mặc định/control');
C('LMSOHL_15', 'P1', 'EP', 'Positive', 'Loại nội dung để trống vẫn lưu nếu không sao', [
  'Đủ 6 ô *; để trống Loại nội dung; lưu «{N}» => Lưu được nếu Loại không *',
], { don: 'học liệu Sở' });
C('LMSOHL_16', 'P1', 'CL', 'Positive', 'Danh mục ngôn ngữ trên form học liệu', [
  `${FORM_HL}; mở Ngôn ngữ => Chép list; có Tiếng Việt hoặc tên live`,
]);
C('LMSOHL_17', 'P1', 'CL', 'Positive', 'Placeholder Địa chỉ HTTPS là https://', [
  `${FORM_HL}; để trống HTTPS => Placeholder «https://»`,
]);
C('LMSOHL_18', 'P1', 'CL', 'Positive', 'Hủy form thêm học liệu', [
  `${FORM_HL}; nhập dở; Hủy => Không thêm dòng`,
]);
G('LMSOHL Học liệu tỉnh Sở › [EG] Negative');
C('LMSOHL_19', 'P1', 'EG', 'Negative', 'Double-click lưu học liệu', [
  'Điền «{N}» đủ *; double-click lưu => Không tạo 2 dòng',
], { don: 'học liệu Sở' });
G('LMSOHL Học liệu tỉnh Sở › [CL] Mặc định/control');
C('LMSOHL_20', 'P1', 'EP', 'Positive', 'Tên học liệu có dấu', [
  'Lưu «{N} Học liệu Đông Kinh» đủ * => List đúng dấu',
], { don: 'học liệu Sở' });
C('LMSOHL_21', 'P1', 'CL', 'Positive', 'KPI 4 trạng thái khớp lưới sau lưu nháp', [
  'Chép KPI; lưu nháp «{N}»; đọc lại KPI => Ô nháp tăng hoặc chép ô đổi',
], { don: 'học liệu Sở' });
C('LMSOHL_22', 'P1', 'CL', 'Positive', 'Cột lưới học liệu Sở — chép live', [
  `Mở ${HL}; đọc cột => Chép nguyên văn cột của đúng màn học liệu Sở`,
]);
C('LMSOHL_23', 'P1', 'CL', 'Positive', 'Nút trình duyệt hoặc phát hành — chỉ control live, không viết HLS', [
  'Tìm nút phát hành trên dòng QA => Chép nút; không lặp happy HLS_01',
], { don: 'học liệu Sở' });
C('LMSOHL_24', 'P1', 'CL', 'Positive', 'Xóa bộ lọc học liệu nếu có nút', [
  'Đổi lọc; xóa lọc => Về mặc định',
]);
C('LMSOHL_25', 'P1', 'DT', 'Combination', 'Kết hợp tìm và lọc học liệu Sở', [
  'Tạo «{N}»; tìm «{N}» và một lọc => Còn dòng nếu khớp',
], { don: 'học liệu Sở' });
C('LMSOHL_26', 'P2', 'EP', 'Positive', 'Emoji tên học liệu', [
  'Lưu «{N} 📘» => Ghi nhận',
], { don: 'học liệu Sở' });
C('LMSOHL_27', 'P2', 'CL', 'Boundary', 'Đo MAX tên học liệu, không BVA giả', [
  `${FORM_HL}; dán 300 ký tự A => ${DO('số ký tự ô nhận')}`,
]);
C('LMSOHL_28', 'P2', 'EP', 'Positive', 'Trim ô tìm học liệu', [
  'Tạo «{N}»; tìm «  {N}  » => Ghi nhận',
], { don: 'học liệu Sở' });
G('LMSOHL Học liệu tỉnh Sở › [EG] Negative');
C('LMSOHL_29', 'P1', 'EG', 'Negative', 'HTTPS thiếu scheme trên form học liệu', [
  `${FORM_HL}; HTTPS «example.invalid/qa»; lưu => Báo hoặc chép`,
], { don: 'học liệu nếu UI vẫn lưu' });
G('LMSOHL Học liệu tỉnh Sở › [CL] Mặc định/control');
C('LMSOHL_30', 'P1', 'EP', 'Positive', 'F5 sau lưu nháp vẫn thấy học liệu QA', [
  'Lưu «{N}»; F5; tìm «{N}» => Vẫn 1 dòng',
], { don: 'học liệu Sở' });
G('LMSOHL Học liệu tỉnh Sở › [AUTHZ] Chưa đăng nhập');
C('LMSOHL_31', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở học liệu Sở', [AUTH(HL)], SO);
G('LMSOHL Học liệu tỉnh Sở › [CL] Viewport');
C('LMSOHL_32', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 học liệu Sở', [VP('nút thêm học liệu bấm được', '1366×768')]);
C('LMSOHL_33', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 học liệu Sở', [VP('tràn ngang form học liệu', '390×844')]);
G('LMSOHL Học liệu tỉnh Sở › [CL] Mặc định/control');
C('LMSOHL_34', 'P1', 'CL', 'Positive', 'Sau case dọn học liệu QA', [
  'Tạo «{N}»; dọn; tìm lại => 0 dòng hoặc CLEANUP_FAILED',
], { don: 'học liệu Sở' });
C('LMSOHL_35', 'P1', 'CL', 'Positive', 'Đối chiếu 6 dấu sao form học liệu Sở', [
  `${FORM_HL}; đọc * => Tên, Nguồn, Lĩnh vực, Chủ đề, Ngôn ngữ, Địa chỉ HTTPS có *; Loại nội dung đọc live`,
]);
C('LMSOHL_36', 'P1', 'CL', 'Positive', 'Không viết lại happy phát hành HLS_01', [
  'Đọc màn => Chỉ control live list/form; không lặp kiểm duyệt phát hành HLS',
]);

S('LMSONN', 'LM - Sở Ngôn ngữ live', LOGIN_SO);
G('LMSONN Ngôn ngữ học liệu › [EP] Happy');
const NN = '/admin/province/material-languages';
C('LMSONN_01', 'P0', 'EP', 'Happy path', 'Mở ngôn ngữ học liệu, đọc 5 ngôn ngữ sẵn', [
  `${MO(NN, 'Ngôn ngữ')}`,
  'Đếm ngôn ngữ sẵn => Chép danh sách; không xóa mục sẵn',
]);
C('LMSONN_02', 'P0', 'EP', 'Happy path', 'Form thêm ngôn ngữ, placeholder mã hmn', [
  'Mở form thêm => Có Mã, Tên, Lưu; placeholder mã «hmn» hoặc chép live',
]);
C('LMSONN_03', 'P0', 'EP', 'Happy path', 'Thêm mã QA qa-xx rồi thấy trên list', [
  'Mã «qa-xx»; Tên «{N}»; Lưu => List có mã qa-xx hoặc «{N}»; trùng mã từ lần trước: Blocked, ghi mã đang chiếm, không đổi oracle',
  'Giữ mã qa-xx cho LMSONN_08; không xóa ở case này => Mã qa-xx còn trên list cho LMSONN_08',
], { data: 'Mã «qa-xx»; tên «{N}»; không xóa 5 ngôn ngữ sẵn. Hoãn dọn: LMSONN_08 và LMSONN_18 dùng mã này; LMSONN_18 dọn cuối.' });
G('LMSONN Ngôn ngữ học liệu › [EG] Validation');
C('LMSONN_04', 'P0', 'EG', 'Validation', 'Bỏ trống Mã — trỏ ELR99_32', [
  'Mở form thêm => Form hiện',
  'Đọc nhãn Mã => ' + PTR('ELR99_32', 'Mã'),
]);
C('LMSONN_05', 'P0', 'EG', 'Validation', 'Bỏ trống Tên ngôn ngữ — trỏ ELR99_33', [
  'Mở form thêm => Form hiện',
  'Đọc nhãn Tên => ' + PTR('ELR99_33', 'Tên'),
]);
G('LMSONN Ngôn ngữ học liệu › [EG] Negative');
C('LMSONN_06', 'P1', 'EG', 'Negative', 'Mã trùng vi không thêm được', [
  'Mã «vi»; Tên «{N}»; Lưu => Không tạo bản trùng; chép thông báo',
], { don: 'ngôn ngữ nếu UI vẫn lưu mã trùng' });
G('LMSONN Ngôn ngữ học liệu › [CL] Mặc định/control');
C('LMSONN_07', 'P1', 'CL', 'Positive', 'Không xóa 5 ngôn ngữ sẵn trên tenant', [
  'Thử tìm nút xóa trên ngôn ngữ sẵn => Case không xóa; nếu có nút: không bấm xóa mục sẵn',
]);
C('LMSONN_08', 'P1', 'EP', 'Positive', 'Đổi tên ngôn ngữ QA', [
  `Mở ${NN}; tìm mã qa-xx; Đổi tên thành «{N} TN» => Tên mới hiện trên dòng mã qa-xx`,
  'Đọc list => Không mất mã qa-xx',
], {
  data: 'Mã qa-xx từ LMSONN_03; tên mới «{N} TN»; không dọn ở case này (R-34)',
  pre: ['Đã chạy LMSONN_03 và còn mã qa-xx; LMSONN_03 Failed/Blocked → Blocked'],
});
G('LMSONN Ngôn ngữ học liệu › [EG] Negative');
C('LMSONN_09', 'P1', 'EG', 'Negative', 'Mã có dấu hoặc ký tự đặc biệt', [
  'Mã «qa@»; Tên «{N}»; Lưu => Ghi nhận nhận hay báo',
], { don: 'ngôn ngữ nếu UI vẫn lưu' });
G('LMSONN Ngôn ngữ học liệu › [CL] Mặc định/control');
C('LMSONN_10', 'P2', 'CL', 'Boundary', 'Đo độ dài mã ngôn ngữ, không BVA giả', [
  'Dán 50 ký tự a vào Mã => ' + DO('ô nhận bao nhiêu; spec không ghi max — không BVA giả'),
]);
C('LMSONN_11', 'P1', 'CL', 'Positive', 'Hủy form thêm ngôn ngữ', [
  'Mở form; nhập dở; Hủy => Không thêm mã mới',
]);
C('LMSONN_12', 'P1', 'EP', 'Positive', 'Tên ngôn ngữ có dấu', [
  'Mã «qa-yy»; Tên «{N} Tiếng thử»; Lưu => Đúng dấu',
], { don: 'ngôn ngữ qa-yy nếu UI cho xóa' });
C('LMSONN_13', 'P1', 'CL', 'Positive', 'Cột lưới ngôn ngữ — chép live', [
  `Mở ${NN}; đọc cột => Chép nguyên văn cột của đúng màn ngôn ngữ học liệu`,
]);
G('LMSONN Ngôn ngữ học liệu › [EG] Negative');
C('LMSONN_14', 'P1', 'EG', 'Negative', 'Double-click Lưu ngôn ngữ', [
  'Mã «qa-zz»; Tên «{N}»; double-click Lưu => Không tạo 2 dòng',
], { don: 'ngôn ngữ qa-zz nếu UI cho xóa' });
G('LMSONN Ngôn ngữ học liệu › [AUTHZ] Chưa đăng nhập');
C('LMSONN_15', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở ngôn ngữ học liệu', [AUTH(NN)], SO);
G('LMSONN Ngôn ngữ học liệu › [CL] Viewport');
C('LMSONN_16', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 ngôn ngữ học liệu', [VP('nút thêm ngôn ngữ bấm được', '1366×768')]);
C('LMSONN_17', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 ngôn ngữ học liệu', [VP('tràn ngang lưới ngôn ngữ', '390×844')]);
G('LMSONN Ngôn ngữ học liệu › [CL] Mặc định/control');
C('LMSONN_18', 'P1', 'CL', 'Positive', 'Sau case dọn mã QA nếu UI cho xóa', [
  'Tìm mã qa-xx; xóa nếu UI cho => Lệnh xóa chạy hoặc UI không có lối',
  'Tìm lại mã qa-xx và các tên «QA-AUTOTEST LMSONN_03 <RUN_ID>», «QA-AUTOTEST LMSONN_08 <RUN_ID> TN» => 0 dòng mã qa-xx; không xóa được → CLEANUP_FAILED kèm mã qa-xx. Không đụng 5 ngôn ngữ sẵn.',
], {
  data: 'Mã qa-xx; tên LMSONN_03 / LMSONN_08; không xóa 5 ngôn ngữ sẵn',
  pre: ['LMSONN_03 đã tạo qa-xx (và LMSONN_08 nếu đã đổi tên)'],
});
C('LMSONN_19', 'P1', 'CL', 'Positive', 'Không viết lại HLS_07 thêm ngôn ngữ nghiệp vụ', [
  'Đọc màn => Chỉ control live; không lặp happy HLS_07',
]);
G('LMSONN Ngôn ngữ học liệu › [EG] Validation');
C('LMSONN_20', 'P1', 'EG', 'Validation', 'Mã chỉ khoảng trắng', [
  'Mã = ba dấu cách; Tên «{N}»; Lưu => Không lưu hoặc báo; chép',
  SAU,
], { data: 'Mã = ba dấu cách; Tên «{N}»' });

S('LMSOM', 'LM - Sở Mẫu KH live', LOGIN_SO);
G('LMSOM Mẫu kế hoạch › [EP] Happy');
const MM = '/admin/province/plan-templates';
const FORM_MM = 'Bấm «Ban hành mẫu»';
C('LMSOM_01', 'P0', 'EP', 'Happy path', 'Mở mẫu kế hoạch, đọc KPI và tab live', [
  `${MO(MM, 'Mẫu')}`,
  'Đọc KPI và tab Đang hiệu lực, Đã thu hồi => Chép; không dùng mẫu sẵn làm oracle',
]);
G('LMSOM Mẫu kế hoạch › [CL] Mặc định/control');
C('LMSOM_02', 'P1', 'EP', 'Positive', 'Tìm mẫu theo tên', [
  'Nếu LMSOM_07 vừa ban hành «QA-AUTOTEST LMSOM_07 <RUN_ID>» và chưa dọn: dùng mẫu đó; nếu LMSOM_07 đã dọn: tự ban hành «{N}» trong case này => Có mẫu QA trên list hiệu lực',
  'Tìm đúng tên QA vừa dùng => Thấy 1 dòng',
  'Sau case: dọn mẫu QA nếu case này vừa ban hành «{N}»; nếu chỉ dùng mẫu LMSOM_07 thì không dọn hộ => 0 dòng «{N}» nếu đã tự ban hành hoặc CLEANUP_FAILED',
], { data: 'Tên mẫu QA từ LMSOM_07 hoặc tự ban hành «{N}» trong case' });
C('LMSOM_03', 'P1', 'CL', 'Positive', 'Tab Đang hiệu lực', [
  'Bấm tab hiệu lực => Lưới mẫu đang hiệu lực; chép số',
]);
C('LMSOM_04', 'P1', 'CL', 'Positive', 'Tab Đã thu hồi', [
  'Bấm tab thu hồi => Lưới thu hồi; chép',
]);
C('LMSOM_05', 'P1', 'CL', 'Positive', 'Tab loại Chuyên đề, Kế hoạch mẫu, Mẫu lớp học', [
  'Bấm từng tab loại => Lưới đổi; chép',
]);
G('LMSOM Mẫu kế hoạch › [EP] Happy');
C('LMSOM_06', 'P0', 'EP', 'Happy path', 'Mở form Ban hành mẫu, đủ nhãn live', [
  `${FORM_MM} => Có Loại, Tên, Chuyên đề, Nội dung — hoặc chép nhãn live`,
]);
C('LMSOM_07', 'P0', 'EP', 'Happy path', 'Ban hành mẫu QA đủ Tên và Chuyên đề', [
  `${FORM_MM}; Loại live; Tên «{N}»; Chuyên đề «{N} CĐ»; Nội dung «Nội dung {N}»; ban hành => List hiệu lực có «{N}»`,
], { don: 'mẫu kế hoạch QA (thu hồi rồi xóa nếu UI cho)' });
G('LMSOM Mẫu kế hoạch › [EG] Validation');
C('LMSOM_08', 'P0', 'EG', 'Validation', 'Bỏ trống Tên mẫu — trỏ ELR99_35', [
  `${FORM_MM} => Form mở`,
  'Đọc nhãn Tên => ' + PTR('ELR99_35', 'Tên'),
]);
C('LMSOM_09', 'P0', 'EG', 'Validation', 'Bỏ trống Chuyên đề — trỏ ELR99_36', [
  `${FORM_MM} => Form mở`,
  'Đọc nhãn Chuyên đề => ' + PTR('ELR99_36', 'Chuyên đề'),
]);
G('LMSOM Mẫu kế hoạch › [CL] Mặc định/control');
C('LMSOM_10', 'P1', 'CL', 'Positive', 'Đổi Loại trên form ban hành', [
  `${FORM_MM}; mở Loại; chép list; đổi giá trị => Ô nhận`,
]);
C('LMSOM_11', 'P1', 'EP', 'Positive', 'Nội dung để trống vẫn ban hành nếu không sao', [
  'Đủ Tên «{N}» và Chuyên đề; để trống Nội dung; ban hành => Lưu được nếu Nội dung không *',
], { don: 'mẫu kế hoạch QA' });
C('LMSOM_12', 'P1', 'ST', 'State transition', 'Thu hồi mẫu QA trên Sở', [
  'Ban hành «{N}»; thu hồi => Tab thu hồi có «{N}»; không thu hồi mẫu sẵn',
], { don: 'mẫu kế hoạch QA' });
C('LMSOM_13', 'P1', 'CROSS', 'Cross-module', 'TT thấy mẫu QA trên kế hoạch sau ban hành', [
  'Ban hành «{N}» => Có mẫu',
  'Đăng nhập admin_dongkinh; mở /admin/elearning/plans => Thấy mẫu «{N}» hoặc chép «Chưa có mẫu» nếu chưa đồng bộ — ghi nhận',
], { don: 'mẫu kế hoạch QA' });
G('LMSOM Mẫu kế hoạch › [EG] Negative');
C('LMSOM_14', 'P1', 'EP', 'Negative', 'Tìm mẫu không có', [
  'Tìm «khong-co-mau-qa» => 0 dòng',
]);
G('LMSOM Mẫu kế hoạch › [CL] Mặc định/control');
C('LMSOM_15', 'P1', 'CL', 'Positive', 'Hủy form ban hành mẫu', [
  `${FORM_MM}; nhập dở; Hủy => Không thêm mẫu`,
]);
C('LMSOM_16', 'P1', 'EP', 'Positive', 'Tên mẫu có dấu', [
  'Ban hành «{N} Mẫu Đông Kinh» => Đúng dấu',
], { don: 'mẫu kế hoạch QA' });
G('LMSOM Mẫu kế hoạch › [EG] Negative');
C('LMSOM_17', 'P1', 'EG', 'Negative', 'Double-click ban hành mẫu', [
  'Điền «{N}»; double-click ban hành => Không tạo 2 mẫu trùng',
], { don: 'mẫu kế hoạch QA' });
G('LMSOM Mẫu kế hoạch › [CL] Mặc định/control');
C('LMSOM_18', 'P1', 'CL', 'Positive', 'KPI mẫu đang hiệu lực tăng sau ban hành QA', [
  'Chép KPI; ban hành «{N}»; đọc lại => KPI hiệu lực tăng 1 hoặc chép',
], { don: 'mẫu kế hoạch QA' });
C('LMSOM_19', 'P1', 'CL', 'Positive', 'Cột Mẫu, Chuyên đề, Loại, Trạng thái', [
  `Mở ${MM}; đọc cột => Mẫu, Chuyên đề, Loại, Trạng thái hoặc chép live của đúng màn mẫu kế hoạch`,
]);
C('LMSOM_20', 'P1', 'CL', 'Positive', 'Không dùng mẫu sẵn làm oracle ban hành', [
  'Đọc dòng mẫu sẵn => Chỉ chép; không kết luận happy trên mẫu có sẵn',
]);
G('LMSOM Mẫu kế hoạch › [AUTHZ] Chưa đăng nhập');
C('LMSOM_21', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở mẫu kế hoạch', [AUTH(MM)], SO);
G('LMSOM Mẫu kế hoạch › [CL] Viewport');
C('LMSOM_22', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 mẫu kế hoạch', [VP('nút Ban hành mẫu bấm được', '1366×768')]);
C('LMSOM_23', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 mẫu kế hoạch', [VP('tràn ngang lưới mẫu', '390×844')]);
G('LMSOM Mẫu kế hoạch › [CL] Mặc định/control');
C('LMSOM_24', 'P1', 'CL', 'Positive', 'Sau case thu hồi và dọn mẫu QA', [
  'Ban hành «{N}»; thu hồi; xóa nếu được => 0 dòng hiệu lực «{N}» hoặc CLEANUP_FAILED',
], { don: 'mẫu kế hoạch QA' });
C('LMSOM_25', 'P1', 'CL', 'Positive', 'Không viết lại HLS_13 ban hành nghiệp vụ', [
  'Đọc màn => Chỉ control live; không lặp HLS_13',
]);
C('LMSOM_26', 'P2', 'EP', 'Positive', 'Trim ô tìm mẫu', [
  'Tìm «  xyz  » => Không 5xx; ghi nhận',
]);
C('LMSOM_27', 'P1', 'EP', 'Positive', 'Nội dung mẫu xuống dòng', [
  'Ban hành «{N}» nội dung hai dòng => Mở lại còn xuống dòng hoặc chép',
], { don: 'mẫu kế hoạch QA' });
C('LMSOM_28', 'P2', 'CL', 'Boundary', 'Đo MAX tên mẫu, không BVA giả', [
  `${FORM_MM}; dán 300 ký tự A vào Tên => ${DO('số ký tự ô nhận')}`,
]);

S('LMSOGV', 'LM - Sở Giảng viên live', LOGIN_SO);
G('LMSOGV Giảng viên dùng chung › [EP] Happy');
const GV = '/admin/province/instructors';
const FORM_GV = 'Bấm «Thêm giảng viên»';
C('LMSOGV_01', 'P0', 'EP', 'Happy path', 'Mở giảng viên dùng chung, đọc KPI live', [
  `${MO(GV, 'Giảng viên')}`,
  'Đọc KPI => Chép; không dùng 2 giảng viên mẫu làm oracle (D-14, R-38)',
]);
G('LMSOGV Giảng viên dùng chung › [CL] Mặc định/control');
C('LMSOGV_02', 'P1', 'EP', 'Positive', 'Tìm lĩnh vực giảng viên', [
  `Mở ${GV}; tìm đúng một lĩnh vực đang hiện trên dòng live => Lưới còn dòng khớp; list rỗng → chép; không dùng chuỗi không tồn tại`,
]);
G('LMSOGV Giảng viên dùng chung › [EP] Happy');
C('LMSOGV_03', 'P0', 'EP', 'Happy path', 'Mở form Thêm giảng viên, đủ nhãn live', [
  `${FORM_GV} => Có Họ tên, Đơn vị, Lĩnh vực, Lịch giảng — hoặc chép nhãn live`,
]);
C('LMSOGV_04', 'P0', 'EP', 'Happy path', 'Lưu giảng viên QA đủ 3 ô bắt buộc', [
  `${FORM_GV}; Họ tên «{N}»; Đơn vị «{N} ĐV»; Lĩnh vực live; Lưu => List có «{N}»`,
], { don: 'giảng viên tỉnh QA' });
G('LMSOGV Giảng viên dùng chung › [EG] Validation');
C('LMSOGV_05', 'P0', 'EG', 'Validation', 'Bỏ trống Họ tên — trỏ ELR99_38', [
  `${FORM_GV} => Form mở`,
  'Đọc nhãn Họ tên => ' + PTR('ELR99_38', 'Họ tên'),
]);
C('LMSOGV_06', 'P0', 'EG', 'Validation', 'Bỏ trống Đơn vị — trỏ ELR99_39', [
  `${FORM_GV} => Form mở`,
  'Đọc nhãn Đơn vị => ' + PTR('ELR99_39', 'Đơn vị'),
]);
C('LMSOGV_07', 'P0', 'EG', 'Validation', 'Bỏ trống Lĩnh vực — trỏ ELR99_40', [
  `${FORM_GV} => Form mở`,
  'Đọc nhãn Lĩnh vực => ' + PTR('ELR99_40', 'Lĩnh vực'),
]);
G('LMSOGV Giảng viên dùng chung › [CL] Mặc định/control');
C('LMSOGV_08', 'P1', 'EP', 'Positive', 'Lịch giảng để trống vẫn lưu nếu không sao', [
  'Đủ Họ tên «{N}», Đơn vị, Lĩnh vực; để trống Lịch giảng; Lưu => Lưu được nếu Lịch giảng không *',
], { don: 'giảng viên tỉnh QA' });
C('LMSOGV_09', 'P1', 'CL', 'Positive', 'Lưới lời mời giảng viên Sở rỗng', [
  'Đọc «Lời mời giảng» => «Chưa có lời mời giảng.» hoặc chép live',
]);
G('LMSOGV Giảng viên dùng chung › [EG] Negative');
C('LMSOGV_10', 'P1', 'EP', 'Negative', 'Tìm giảng viên không có', [
  'Tìm «khong-co-gv-qa» => 0 dòng',
]);
G('LMSOGV Giảng viên dùng chung › [CL] Mặc định/control');
C('LMSOGV_11', 'P1', 'EP', 'Positive', 'Họ tên giảng viên có dấu', [
  'Lưu họ tên «{N} Nguyễn Văn QA» đủ * => Đúng dấu',
], { don: 'giảng viên tỉnh QA' });
C('LMSOGV_12', 'P1', 'CL', 'Positive', 'Hủy form thêm giảng viên', [
  `${FORM_GV}; nhập dở; Hủy => Không thêm dòng`,
]);
C('LMSOGV_13', 'P1', 'CL', 'Positive', 'Cột lưới giảng viên — chép live', [
  `Mở ${GV}; đọc cột => Giảng viên, Lĩnh vực, Lịch giảng hoặc chép live của đúng màn giảng viên Sở`,
]);
C('LMSOGV_14', 'P1', 'CL', 'Positive', 'Cột lưới lời mời — chép live', [
  'Đọc cột lời mời => Giảng viên, Buổi học, Trạng thái hoặc chép',
]);
G('LMSOGV Giảng viên dùng chung › [EG] Negative');
C('LMSOGV_15', 'P1', 'EG', 'Negative', 'Double-click lưu giảng viên', [
  'Điền «{N}»; double-click lưu => Không tạo 2 dòng',
], { don: 'giảng viên tỉnh QA' });
G('LMSOGV Giảng viên dùng chung › [CL] Mặc định/control');
C('LMSOGV_16', 'P1', 'CL', 'Positive', 'Không dùng giảng viên mẫu làm oracle', [
  'Đọc dòng sẵn => Chỉ chép; happy chỉ trên «{N}»',
]);
G('LMSOGV Giảng viên dùng chung › [AUTHZ] Chưa đăng nhập');
C('LMSOGV_17', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở giảng viên Sở', [AUTH(GV)], SO);
G('LMSOGV Giảng viên dùng chung › [CL] Viewport');
C('LMSOGV_18', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 giảng viên Sở', [VP('nút Thêm giảng viên bấm được', '1366×768')]);
C('LMSOGV_19', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 giảng viên Sở', [VP('tràn ngang lưới giảng viên', '390×844')]);
G('LMSOGV Giảng viên dùng chung › [CL] Mặc định/control');
C('LMSOGV_20', 'P1', 'CL', 'Positive', 'Sau case dọn giảng viên QA', [
  'Lưu «{N}»; dọn; tìm lại => 0 dòng hoặc CLEANUP_FAILED',
], { don: 'giảng viên tỉnh QA' });
C('LMSOGV_21', 'P1', 'CL', 'Positive', 'Không viết lại SOBC_06 thêm giảng viên nghiệp vụ', [
  'Đọc màn => Chỉ control live',
]);
C('LMSOGV_22', 'P2', 'EP', 'Positive', 'Trim ô tìm lĩnh vực', [
  'Tìm «  tin  » => Ghi nhận; không 5xx',
]);
C('LMSOGV_23', 'P1', 'EP', 'Positive', 'Lịch giảng có dấu', [
  'Lưu «{N}» lịch «Thứ hai, thứ năm» => Mở lại đúng dấu',
], { don: 'giảng viên tỉnh QA' });
C('LMSOGV_24', 'P2', 'CL', 'Boundary', 'Đo MAX họ tên giảng viên, không BVA giả', [
  `${FORM_GV}; dán 300 ký tự A vào Họ tên => ${DO('số ký tự ô nhận')}`,
]);

S('LMSOLX', 'LM - Sở Liên xã live', LOGIN_SO);
G('LMSOLX Lớp liên xã Sở › [EP] Happy');
const LX = '/admin/province/intercommune';
C('LMSOLX_01', 'P0', 'EP', 'Happy path', 'Mở lớp liên xã Sở, đọc câu cần hai xã', [
  `${MO(LX, 'liên xã')}`,
  'Đọc câu => «Tỉnh cần ít nhất hai xã đang hoạt động…» hoặc chép live',
]);
G('LMSOLX Lớp liên xã Sở › [CL] Mặc định/control');
C('LMSOLX_02', 'P1', 'CL', 'Positive', 'KPI buổi 0 và xã tham gia — đọc live', [
  'Đọc KPI => Chép; 24/12 và probe có thể khác 0/1 hay 0/0 — đọc lúc chạy',
]);
G('LMSOLX Lớp liên xã Sở › [EG] Negative');
C('LMSOLX_03', 'P0', 'EG', 'Negative', 'Tổ chức buổi liên xã Sở không mở form khi thiếu xã', [
  'Bấm «Tổ chức buổi liên xã» => Form không mở hoặc không lưu; chép',
]);
G('LMSOLX Lớp liên xã Sở › [CL] Mặc định/control');
C('LMSOLX_04', 'P1', 'CL', 'Positive', 'Lưới buổi liên xã Sở rỗng', [
  'Đọc lưới => «Chưa có buổi học liên xã.» hoặc chép',
]);
C('LMSOLX_05', 'P1', 'CL', 'Positive', 'Cột buổi Sở — chép live', [
  `Mở ${LX}; đọc cột => Buổi học, Xã tham gia, Giảng viên, Hình thức hoặc chép cột của đúng màn liên xã Sở`,
]);
G('LMSOLX Lớp liên xã Sở › [EP] Happy');
C('LMSOLX_06', 'P1', 'EP', 'Happy path', 'Happy tổ chức liên xã Sở — BLOCKED trên tỉnh 1 xã', [
  'Đếm xã đang hoạt động => 1 xã: Blocked happy tổ chức',
]);
G('LMSOLX Lớp liên xã Sở › [CL] Mặc định/control');
C('LMSOLX_07', 'P1', 'CL', 'Positive', 'Breadcrumb lớp liên xã Sở', [
  `Mở ${LX}; đọc breadcrumb => Chép nguyên văn breadcrumb của đúng màn lớp liên xã Sở`,
]);
C('LMSOLX_08', 'P2', 'CL', 'Positive', 'Nút Tổ chức buổi Sở vẫn hiện khi bị chặn', [
  'Đọc nút tổ chức => Nút hiện; bấm không tạo buổi',
]);
C('LMSOLX_09', 'P1', 'CL', 'Positive', 'Không dùng xã mẫu làm oracle liên xã Sở', [
  'Đọc danh sách xã => Chỉ chép live',
]);
G('LMSOLX Lớp liên xã Sở › [AUTHZ] Chưa đăng nhập');
C('LMSOLX_10', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở liên xã Sở', [AUTH(LX)], SO);
G('LMSOLX Lớp liên xã Sở › [CL] Viewport');
C('LMSOLX_11', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 liên xã Sở', [VP('nút tổ chức thấy được', '1366×768')]);
C('LMSOLX_12', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 liên xã Sở', [VP('tràn ngang liên xã Sở', '390×844')]);
