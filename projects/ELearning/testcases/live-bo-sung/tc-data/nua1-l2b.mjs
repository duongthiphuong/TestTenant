// Nửa đầu L2 phần B — LMCTI 16 + LMKS 40 + LMPR 14 + LMKP 42
import { make, PEND, DO, EG_LUU, EG_NGAY, EG_BAT_BUOC } from './_lib.mjs';

const { CASES, SHEETS, S, G, C } = make();
export { CASES, SHEETS };

const AUTH = (url) => `Đăng xuất; mở https://elearning-dongkinh.ddns.net${url} => Về trang đăng nhập; không thấy dữ liệu màn`;
const VP = (man, px) => `Đặt cửa sổ ${px}; mở lại màn => ${DO(man)}`;

S('LMCTI', 'LM - Chỉ tiêu thôn live');
G('LMCTI Chỉ tiêu › [EP] Màn live');
C('LMCTI_01', 'P0', 'EP', 'Happy path', 'Mở chỉ tiêu theo thôn, đọc năm học và câu live', [
  'Mở /admin/elearning/targets => Tiêu đề «Chỉ tiêu theo thôn»',
  'Đọc năm học => Chép giá trị ô «Năm học» (probe 24/12: «2026 – 2027» — đọc lại lúc chạy)',
  'Đọc câu phân bổ => Chép nguyên văn khoảng ngày và chỉ tiêu tối thiểu',
]);
C('LMCTI_02', 'P1', 'CL', 'Positive', 'Cảnh báo đối soát nguồn', [
  'Đọc màn => Có «Dữ liệu nguồn chưa được đối soát đầy đủ.» hoặc chép câu live nếu đã đối soát',
]);
C('LMCTI_03', 'P1', 'CL', 'Positive', 'Câu chưa xác định chỉ tiêu tối thiểu', [
  'Đọc câu chỉ tiêu => Chứa «Chưa xác định chỉ tiêu tối thiểu» hoặc chép nếu đã có số',
]);
C('LMCTI_04', 'P1', 'CL', 'Positive', 'Đổi Năm học nếu list có giá trị khác', [
  'Mở Năm học; chép list => Có năm đang chọn',
  'Đổi năm khác nếu list có => Lưới/câu cập nhật, không 5xx',
]);
C('LMCTI_05', 'P1', 'CL', 'Positive', 'Chỉ tiêu thôn: Cột đủ 5 cột live', [
  'Đọc cột => Thôn, Đề xuất, Chỉ tiêu, Chính thức, Tạm tính',
]);
C('LMCTI_06', 'P1', 'CL', 'Positive', 'Lưới thôn 0 dòng hoặc có dòng — ghi nhận', [
  'Đếm dòng thôn => Ghi số đo; không bịa chỉ tiêu',
]);
C('LMCTI_07', 'P1', 'EP', 'Positive', 'Ô chỉ tiêu sửa được thì nhập 20 trên thôn đang hiện', [
  'Đọc lưới thôn => Có dòng hoặc Blocked 0 thôn; không bịa tên thôn',
  'Nếu có dòng và ô Chỉ tiêu sửa được: chép giá trị V đang hiện trên dòng đó => Ghi V',
  'Nhập 20, lưu nếu UI cho => Giá trị 20 hoặc Blocked không sửa được',
  'Hoàn nguyên ô Chỉ tiêu đúng V => Ô lại V; còn lệch thì ghi CLEANUP_FAILED kèm tên thôn',
]);
C('LMCTI_08', 'P1', 'EG', 'Negative', 'Chỉ tiêu -1 nếu ô sửa được', [
  'Nếu ô sửa được: chép V; nhập -1; lưu nếu UI cho => Không nhận hoặc báo lỗi; hoàn nguyên V nếu đã đổi; nếu chỉ đọc: ghi nhận chỉ đọc',
]);
C('LMCTI_09', 'P1', 'EG', 'Negative', 'Chỉ tiêu chữ', [
  'Nếu ô sửa được: chép V; nhập «abc»; lưu nếu UI cho => Không nhận; hoàn nguyên V nếu đã đổi; nếu chỉ đọc: ghi nhận',
]);
C('LMCTI_10', 'P2', 'EG', 'Negative', 'Chỉ tiêu 1,5 — ghi nhận', [
  'Nếu ô sửa được: chép V; nhập «1,5»; lưu nếu UI cho => Ghi nhận lưu, làm tròn hay báo; hoàn nguyên V nếu đã đổi',
]);
C('LMCTI_11', 'P1', 'CL', 'Positive', 'Không sửa được: ghi nhận chỉ đọc', [
  'Thử sửa ô Chỉ tiêu => Nếu không sửa được: ghi nhận chỉ đọc; không Failed vì thiếu nút giao',
]);
C('LMCTI_12', 'P2', 'CL', 'Positive', 'Khoảng ngày trên câu live — chép nguyên văn', [
  'Chép câu «Từ … đến …» => Ghi nguyên văn ngày chạy, không copy cứng 24/12 nếu UI đổi',
]);
C('LMCTI_13', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /targets', [AUTH('/admin/elearning/targets')]);
C('LMCTI_14', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 chỉ tiêu', [VP('ô Năm học dùng được', '1366×768')]);
C('LMCTI_15', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 chỉ tiêu', [VP('tràn ngang', '390×844')]);
C('LMCTI_16', 'P1', 'CL', 'Positive', 'Năm học mặc định khớp năm đang chạy — ghi nhận', [
  'Đọc Năm học mặc định => Chép; năm học thiếu trên tenant thì không Failed công thức chỉ tiêu',
]);

S('LMKS', 'LM - Khảo sát live');
G('LMKS Khảo sát › [EP] Happy');
const FORM_KS = 'Bấm «Tạo khảo sát»';
const DON_KS = { don: 'đợt khảo sát' };
C('LMKS_01', 'P0', 'EP', 'Happy path', 'Mở khảo sát, đọc 4 KPI và cột', [
  'Mở /admin/elearning/surveys => Tiêu đề «Khảo sát nhu cầu»',
  'Đọc KPI => ĐỢT KHẢO SÁT, ĐANG NHẬN Ý KIẾN, Ý KIẾN ĐÃ THU, CHỦ ĐỀ NGƯỜI DÂN ĐỀ XUẤT',
  'Đọc cột => Đợt khảo sát, Thời hạn, Thôn tham gia, Ý kiến, Trạng thái, Thao tác',
]);
C('LMKS_02', 'P0', 'EP', 'Happy path', 'Mở form Tạo khảo sát, đủ nhãn live và counter', [
  `${FORM_KS} => Có Tên đợt khảo sát, Câu hỏi gửi người dân, Từ ngày, Đến ngày, Thôn tham gia; nút Lưu bản nháp, Hủy, Đóng`,
  'Đọc counter live => Tên đọc counter (probe 24/12: «0 / 200»); câu hỏi đọc counter (probe 24/12: «0 / 500»); nếu counter mất thì chép UI lúc chạy, không Failed',
  'Đọc hai ô ngày => type=date hoặc chép loại control live; placeholder dd/mm/yyyy nếu có',
]);
C('LMKS_03', 'P0', 'EP', 'Happy path', 'Lưu nháp đủ ô bắt buộc, thấy trên list', [
  `${FORM_KS} => Form mở`,
  'Tên «{N}»; câu hỏi «Câu hỏi {N}» => Hai ô nhận giá trị',
  'Từ ngày = ngày mai; đến ngày = ngày mai + 7 => Hai ô hiện đúng ngày',
  'Chọn thôn nếu list có (0 thôn thì Blocked); Lưu bản nháp => List có «{N}» hoặc Blocked 0 thôn',
], DON_KS);
C('LMKS_04', 'P1', 'EP', 'Happy path', 'Mở lại nháp vừa tạo', [
  `${FORM_KS}; tên «{N}»; câu hỏi «Câu hỏi {N}»; từ ngày mai; đến ngày mai + 7; chọn thôn nếu list có; Lưu bản nháp => List có «{N}» hoặc Blocked 0 thôn`,
  'Mở lại «{N}» => Tên, câu hỏi, hai ngày, thôn khớp',
], DON_KS);
C('LMKS_05', 'P1', 'EP', 'Positive', 'Tìm tên đợt để trống', [
  'Để trống ô tìm => Lưới không lọc thêm',
]);
C('LMKS_06', 'P1', 'EP', 'Happy path', 'Tìm tên đợt vừa tạo', [
  `${FORM_KS}; tên «{N}»; câu hỏi «Câu hỏi {N}»; từ ngày mai; đến ngày mai + 7; chọn thôn nếu list có; Lưu bản nháp => List có «{N}» hoặc Blocked 0 thôn`,
  'Tìm «{N}» => 1 dòng',
], DON_KS);
C('LMKS_07', 'P1', 'EP', 'Negative', 'Tìm đợt không có', [
  'Tìm «xyz123khongtontai» => 0 dòng; «Chưa có đợt khảo sát.» hoặc câu rỗng live',
]);
C('LMKS_08', 'P1', 'EP', 'Positive', 'Tìm theo câu hỏi của đợt vừa tạo', [
  `${FORM_KS}; tên «{N}»; câu hỏi «Câu hỏi {N}»; từ ngày mai; đến ngày mai + 7; chọn thôn nếu list có; Lưu bản nháp => List có «{N}» hoặc Blocked 0 thôn`,
  'Tìm «Câu hỏi {N}» => Thấy dòng «{N}»',
], DON_KS);
C('LMKS_09', 'P1', 'CL', 'Positive', 'Lọc trạng thái mặc định rồi đổi', [
  'Đọc lọc trạng thái => «Tất cả trạng thái»',
  'Đổi một trạng thái nếu list có => Lưới cập nhật, không 5xx',
]);
C('LMKS_10', 'P1', 'CL', 'Positive', 'Clear filters sau khi đã lọc', [
  'Tìm «xyz»; bấm «Clear filters» => Ô tìm trống; lưới về không lọc',
]);
C('LMKS_11', 'P1', 'DT', 'Combination', 'Tìm kết hợp lọc trạng thái', [
  'Tìm «xyz123khongtontai» và chọn một trạng thái => 0 dòng, không 5xx',
]);
C('LMKS_12', 'P0', 'EG', 'Validation', 'Bỏ trống Tên đợt', [
  `${FORM_KS}; bỏ tên, đủ ô * khác; Lưu bản nháp => ${EG_BAT_BUOC}`,
], DON_KS);
C('LMKS_13', 'P0', 'EG', 'Validation', 'Bỏ trống Câu hỏi', [
  `${FORM_KS}; bỏ câu hỏi, đủ ô * khác; Lưu => ${EG_BAT_BUOC}`,
], DON_KS);
C('LMKS_14', 'P0', 'EG', 'Validation', 'Bỏ trống Từ ngày', [
  `${FORM_KS}; điền hợp lệ mọi trường * còn lại, bỏ Từ ngày; Lưu => ${EG_BAT_BUOC}`,
], DON_KS);
C('LMKS_15', 'P0', 'EG', 'Validation', 'Bỏ trống Đến ngày', [
  `${FORM_KS}; điền hợp lệ mọi trường * còn lại, bỏ Đến ngày; Lưu => ${EG_BAT_BUOC}`,
], DON_KS);
C('LMKS_16', 'P0', 'EG', 'Validation', 'Bỏ trống Thôn tham gia', [
  `${FORM_KS}; điền hợp lệ mọi trường * còn lại, bỏ Thôn; Lưu => ${EG_BAT_BUOC}`,
], DON_KS);
C('LMKS_17', 'P1', 'EP', 'Positive', 'Tên đợt có dấu', [
  'Lưu nháp tên «{N} Khảo sát Đông Kinh» => List hiện đủ dấu hoặc Blocked thôn',
], DON_KS);
C('LMKS_18', 'P1', 'EP', 'Positive', 'Câu hỏi xuống dòng', [
  'Lưu nháp «{N}» câu hỏi hai dòng => Mở lại còn hai dòng hoặc chép nếu UI gộp',
], DON_KS);
C('LMKS_19', 'P1', 'EP', 'Positive', 'Khảo sát: Từ ngày bằng Đến ngày', [
  'Lưu nháp «{N}» từ = đến = ngày mai => Ghi nhận lưu hay báo',
], DON_KS);
C('LMKS_20', 'P1', 'EG', 'Validation', 'Khảo sát: Từ ngày lớn hơn Đến ngày', [
  `${FORM_KS}; từ = ngày mai + 7, đến = ngày mai; Lưu => ${PEND('quan hệ hai ngày khảo sát', 'Chép lưu được hay báo; nếu báo thì chép nguyên văn')}`,
], DON_KS);
C('LMKS_21', 'P1', 'EG', 'Validation', 'Ngày khảo sát sai định dạng', [
  `${FORM_KS}; gõ Từ ngày sai định dạng nếu ô cho gõ => ${EG_NGAY}; ô type=date thì không Failed khi trình duyệt chặn`,
], DON_KS);
C('LMKS_22', 'P1', 'EG', 'Validation', 'Ngày khảo sát 32/04/2027', [
  `${FORM_KS}; nhập 32/04/2027 nếu gõ được => ${EG_NGAY}; ô type=date thì không Failed khi trình duyệt chặn`,
], DON_KS);
C('LMKS_23', 'P1', 'CL', 'Positive', 'Thôn tham gia chọn giá trị live', [
  `${FORM_KS}; mở Thôn tham gia => Chép list`,
  'Chọn một thôn nếu có => Ô hiện đúng thôn; list rỗng thì ghi nhận',
]);
C('LMKS_24', 'P1', 'ST', 'Positive', 'Hủy form thì không tạo đợt', [
  `${FORM_KS}; tên «{N} Huy»; Hủy => Tìm «{N} Huy» => 0 dòng`,
]);
C('LMKS_25', 'P1', 'ST', 'Positive', 'Đóng form thì không tạo đợt', [
  `${FORM_KS}; tên «{N} Dong»; Đóng => Tìm «{N} Dong» => 0 dòng`,
]);
C('LMKS_26', 'P1', 'EG', 'Negative', 'Double-click Lưu bản nháp chỉ tạo một đợt', [
  'Điền đủ form «{N}»; double-click «Lưu bản nháp» => Tìm «{N}» đúng 1 dòng hoặc Blocked thôn',
], DON_KS);
C('LMKS_27', 'P1', 'ST', 'State transition', 'KPI tăng sau khi tạo nháp — ghi nhận ô nào tăng', [
  'Chép 4 KPI => Ghi N',
  'Tạo nháp «{N}» => Có hoặc Blocked',
  'Tải lại => Ghi nhận ô KPI nào tăng',
], DON_KS);
C('LMKS_28', 'P2', 'EG', 'Validation', 'Tên đợt chỉ khoảng trắng', [
  `${FORM_KS}; tên ba dấu cách; điền hợp lệ mọi trường * còn lại; Lưu => ${EG_BAT_BUOC}`,
], DON_KS);
C('LMKS_29', 'P2', 'EP', 'Positive', 'Câu hỏi ký tự đặc biệt', [
  'Lưu nháp «{N}» câu hỏi «@#$% {N}» => Mở lại đúng dạng chữ hoặc Blocked',
], DON_KS);
C('LMKS_30', 'P2', 'CL', 'Boundary', 'Đo MAX tên đợt và câu hỏi, đọc counter live', [
  `${FORM_KS} => Đọc counter tên và câu hỏi (probe 24/12: «0 / 200» và «0 / 500»)`,
  'Dán 300 ký tự A vào tên, 600 ký tự A vào câu hỏi => ' + DO('số ký tự mỗi ô nhận và counter sau khi dán; không chấm BVA 199/200/201 hay 499/500/501 vì chưa cấp ID'),
]);
C('LMKS_31', 'P1', 'CL', 'Positive', 'Clear filters khi chưa lọc', [
  'Chưa nhập tìm; bấm «Clear filters» => Lưới không đổi; không 5xx',
]);
C('LMKS_32', 'P1', 'CL', 'Positive', 'Cột đủ 5 cộng Thao tác', [
  'Đếm cột => 6 cột gồm Thao tác',
]);
C('LMKS_33', 'P1', 'ST', 'Positive', 'Phát hành hoặc mở đợt nếu có nút trên nháp', [
  'Tạo nháp «{N}»; mở Thao tác => Nếu có nút phát hành/mở: bấm và chép trạng thái mới; không có nút thì ghi nhận',
], DON_KS);
C('LMKS_34', 'P1', 'CL', 'Positive', '0 thôn: không lưu được hoặc thôn rỗng — ghi nhận', [
  `${FORM_KS}; tên «{N}»; câu hỏi «Câu hỏi {N}»; từ ngày mai; đến ngày mai + 7; mở Thôn => Nếu 0 thôn: chép list rỗng`,
  'Thử Lưu bản nháp => Ghi nhận chặn hay lưu; nếu lưu thì list có «{N}»',
], DON_KS);
C('LMKS_35', 'P2', 'EP', 'Positive', 'Trim ô tìm khảo sát', [
  'Tạo «{N}»; tìm «  {N}  » => Ghi nhận có ra dòng hay không',
], DON_KS);
C('LMKS_36', 'P2', 'EG', 'Negative', 'Tìm khảo sát ký tự đặc biệt', [
  'Tìm «@#$%» => Không 5xx',
]);
C('LMKS_37', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /surveys', [AUTH('/admin/elearning/surveys')]);
C('LMKS_38', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 khảo sát', [VP('nút Tạo khảo sát bấm được', '1366×768')]);
C('LMKS_39', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 khảo sát', [VP('tràn ngang', '390×844')]);
C('LMKS_40', 'P1', 'EP', 'Positive', 'Sau case xóa đợt QA-AUTOTEST', [
  'Tạo «{N}» => Có hoặc Blocked',
  'Xóa đợt «{N}» nếu UI cho; tìm lại => 0 dòng; không xóa được thì CLEANUP_FAILED',
], DON_KS);

S('LMPR', 'LM - Dữ liệu cá nhân live');
G('LMPR Dữ liệu cá nhân › [EP] Tab lưới');
C('LMPR_01', 'P0', 'EP', 'Happy path', 'Mở dữ liệu cá nhân, tab Yêu cầu', [
  'Mở /admin/elearning/privacy => Tiêu đề «Bảo vệ dữ liệu cá nhân»; tab «Yêu cầu» đang chọn hoặc chép tab mặc định',
]);
C('LMPR_02', 'P1', 'EP', 'Positive', 'Tab Tra cứu đồng ý', [
  'Bấm «Tra cứu đồng ý» => Tab đổi; không 5xx; chép lưới hoặc câu rỗng',
]);
C('LMPR_03', 'P1', 'CL', 'Positive', 'Lọc trạng thái mặc định Mọi trạng thái', [
  'Đọc lọc => «Mọi trạng thái» hoặc chép live',
]);
C('LMPR_04', 'P1', 'CL', 'Positive', 'Đổi lọc trạng thái', [
  'Mở lọc; đổi giá trị nếu list có => Lưới cập nhật, không 5xx',
]);
C('LMPR_05', 'P1', 'CL', 'Positive', 'Câu rỗng «Chưa có yêu cầu nào.»', [
  'Khi 0 yêu cầu => «Chưa có yêu cầu nào.»',
]);
C('LMPR_06', 'P1', 'CL', 'Positive', 'Dữ liệu cá nhân: Cột đủ 5 cột live', [
  'Đọc cột => Yêu cầu, Ngày nhận, Hạn xử lý, Trạng thái, Thao tác',
]);
C('LMPR_07', 'P2', 'CL', 'Positive', 'Trang trước disable ở trang 1', [
  'Ở Trang 1: đọc «Trang trước» => Nút không bấm được hoặc không đổi trang',
]);
C('LMPR_08', 'P2', 'CL', 'Positive', 'Trang sau khi 0 yêu cầu', [
  'Khi 0 yêu cầu: bấm «Trang sau» => Không sang trang 2 có dữ liệu; ghi nhận disable hay đứng yên',
]);
C('LMPR_09', 'P1', 'CL', 'Positive', 'Câu Yêu cầu của học viên tại Đông Kinh', [
  'Đọc câu trên tab Yêu cầu => «Yêu cầu của học viên tại Đông Kinh»',
]);
C('LMPR_10', 'P2', 'ST', 'Positive', 'Đổi tab rồi quay lại giữ lưới', [
  'Tab Yêu cầu; sang Tra cứu đồng ý; quay lại Yêu cầu => Lưới yêu cầu như trước khi đổi tab',
]);
C('LMPR_11', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /privacy', [AUTH('/admin/elearning/privacy')]);
C('LMPR_12', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 dữ liệu cá nhân', [VP('tab Yêu cầu bấm được', '1366×768')]);
C('LMPR_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 dữ liệu cá nhân', [VP('tràn ngang', '390×844')]);
C('LMPR_14', 'P1', 'EP', 'Happy path', 'Tạo yêu cầu từ tài khoản dân QA nếu portal có lối', [
  'Đăng nhập DAN_A trên portal; tìm lối gửi yêu cầu dữ liệu cá nhân => Gửi được yêu cầu «{N}» hoặc Blocked nếu không có lối / thiếu TK',
  'Đăng nhập admin; mở privacy => Thấy yêu cầu «{N}» nếu bước 1 gửi được',
], { don: 'yêu cầu dữ liệu cá nhân', pre: ['Có alias DAN_A; thiếu → Blocked (Q-EL-01)'] });

S('LMKP', 'LM - Kinh phí live');
G('LMKP Kinh phí › [EP] Happy');
const FORM_KP = 'Bấm «Thêm khoản»';
const DON_KP = { don: 'khoản kinh phí' };
C('LMKP_01', 'P0', 'EP', 'Happy path', 'Mở kinh phí, đọc KPI và câu rỗng', [
  'Mở /admin/elearning/budget => Tiêu đề «Kinh phí hoạt động»',
  'Đọc KPI => TỔNG THU, TỔNG CHI, CÒN LẠI, KHOẢN THU CHI; 0 khoản thì 0 ₫',
  'Đọc câu => «Mỗi khoản kèm chứng từ.»; lưới 0: «Chưa có khoản thu chi trong năm …» chép năm live',
]);
C('LMKP_02', 'P0', 'EP', 'Happy path', 'Mở form Thêm khoản, đủ nhãn live', [
  `${FORM_KP} => Có Loại khoản (Khoản thu / Khoản chi), Nguồn thu, Số tiền (đồng), Ngày, Nội dung, Chứng từ (Tùy chọn), Chọn tệp; chú «Tối đa 5 tệp PDF, JPG hoặc PNG, mỗi tệp tối đa 10 MB»; đọc counter Nội dung (probe 24/12: «0 / 300»); nút Hủy; chép nếu live còn Đóng/Xóa`,
]);
C('LMKP_03', 'P0', 'EP', 'Happy path', 'Lưu khoản thu QA-AUTOTEST đủ ô bắt buộc', [
  `${FORM_KP} => Form mở`,
  'Chọn Loại khoản = Khoản thu => «Khoản thu» đang chọn',
  'Nguồn thu live (probe 24/12: Ngân sách — đọc lại lúc chạy); số tiền 100000; Ngày hôm nay hoặc ngày đang hiện; nội dung «{N}»; không bắt chứng từ vì UI ghi Tùy chọn => Các ô nhận giá trị',
  'Bấm lưu / Thêm khoản => Lưới có «{N}»',
], DON_KP);
C('LMKP_04', 'P1', 'EP', 'Happy path', 'Mở lại khoản vừa tạo', [
  `${FORM_KP}; Loại khoản Khoản thu; nguồn thu live; số tiền 100000; ngày; nội dung «{N}»; lưu => Có khoản`,
  'Mở lại => Loại khoản, Nguồn, số tiền, ngày, nội dung khớp',
], DON_KP);
C('LMKP_05', 'P1', 'CL', 'Positive', 'Lọc Năm mặc định rồi đổi', [
  'Đọc Năm => Chép mặc định (probe: 2026 — đọc lại lúc chạy)',
  'Đổi năm khác nếu list có => Lưới cập nhật',
]);
C('LMKP_06', 'P1', 'CL', 'Positive', 'Lọc Kỳ Cả năm rồi đổi', [
  'Đọc Kỳ => «Cả năm» hoặc chép live',
  'Đổi kỳ nếu list có => Lưới cập nhật',
]);
C('LMKP_07', 'P1', 'CL', 'Positive', 'Lọc Loại Thu và chi rồi đổi', [
  'Đọc Loại => «Thu và chi»',
  'Đổi sang chỉ thu hoặc chỉ chi nếu list có => Lưới cập nhật',
]);
C('LMKP_08', 'P1', 'DT', 'Combination', 'Kết hợp 3 lọc năm kỳ loại', [
  'Đổi cả Năm, Kỳ, Loại => Lưới thỏa cả ba; không 5xx',
]);
C('LMKP_09', 'P2', 'EG', 'Error handling', 'Xuất CSV khi danh sách 0 khoản', [
  'Chọn bộ lọc để cả danh sách 0 khoản => Lưới rỗng; không có bộ lọc nào cho lưới rỗng thì Blocked',
  'Bấm «Xuất CSV» => Tải được file hoặc thông báo; không 5xx; nếu có tệp thì không có dòng dữ liệu',
]);
C('LMKP_10', 'P1', 'EP', 'Happy path', 'Xuất CSV sau khi có khoản QA thì có dòng đó', [
  `${FORM_KP}; Loại khoản Khoản thu; nguồn thu live; số tiền 100000; ngày hôm nay; nội dung «{N}»; lưu => Lưới có «{N}»`,
  'Xuất CSV; mở file => Có dòng chứa «{N}»; các cột có trong tệp khớp dòng trên lưới; cột thiếu so với lưới thì ghi nhận (D-31); số dòng dữ liệu bằng tổng số khoản trên lưới',
], DON_KP);
C('LMKP_11', 'P0', 'EG', 'Validation', 'Bỏ trống Nguồn thu', [
  `${FORM_KP}; Loại khoản Khoản thu; bỏ nguồn, đủ ô * khác; lưu => ${EG_BAT_BUOC}`,
], DON_KP);
C('LMKP_12', 'P0', 'EG', 'Validation', 'Bỏ trống Số tiền', [
  `${FORM_KP}; Loại khoản Khoản thu; điền hợp lệ mọi trường * còn lại, bỏ số tiền; lưu => ${EG_BAT_BUOC}`,
], DON_KP);
C('LMKP_13', 'P0', 'EG', 'Validation', 'Bỏ trống Ngày', [
  `${FORM_KP}; Loại khoản Khoản thu; điền hợp lệ mọi trường * còn lại, bỏ ngày; lưu => ${EG_BAT_BUOC}`,
], DON_KP);
C('LMKP_14', 'P0', 'EG', 'Validation', 'Bỏ trống Nội dung', [
  `${FORM_KP}; Loại khoản Khoản thu; điền hợp lệ mọi trường * còn lại, bỏ nội dung; lưu => ${EG_BAT_BUOC}`,
], DON_KP);
C('LMKP_15', 'P1', 'EP', 'Positive', 'Số tiền 100000', [
  'Lưu khoản «{N}» Loại khoản Khoản thu, số tiền 100000 => Mở lại 100000',
], DON_KP);
C('LMKP_16', 'P1', 'EG', 'Negative', 'Số tiền 0 — ghi nhận', [
  `${FORM_KP}; Loại khoản Khoản thu; số tiền 0; lưu => ${PEND('số tiền 0', 'Chép lưu hay báo')}`,
], DON_KP);
C('LMKP_17', 'P1', 'EG', 'Negative', 'Số tiền -1', [
  `${FORM_KP}; Loại khoản Khoản thu; số tiền -1; lưu => ${EG_LUU}`,
], DON_KP);
C('LMKP_18', 'P1', 'EG', 'Negative', 'Số tiền chữ abc', [
  `${FORM_KP}; Loại khoản Khoản thu; số tiền «abc»; lưu => ${EG_LUU}`,
], DON_KP);
C('LMKP_19', 'P2', 'EG', 'Negative', 'Số tiền thập phân', [
  `${FORM_KP}; Loại khoản Khoản thu; số tiền «1000.5»; lưu => Ghi nhận lưu, làm tròn hay báo`,
], DON_KP);
C('LMKP_20', 'P1', 'CL', 'Positive', 'Ngày chọn trên lịch', [
  `${FORM_KP}; mở lịch Ngày, chọn hôm nay => Ô hiện đúng ngày`,
]);
C('LMKP_21', 'P1', 'EG', 'Validation', 'Ngày sai định dạng 12/25/2026', [
  `${FORM_KP}; gõ «12/25/2026» nếu ô cho gõ => ${EG_NGAY}`,
], DON_KP);
C('LMKP_22', 'P1', 'EG', 'Validation', 'Ngày 32/04/2027', [
  `${FORM_KP}; gõ «32/04/2027» nếu ô cho gõ => ${EG_NGAY}`,
], DON_KP);
C('LMKP_23', 'P1', 'EP', 'Positive', 'Nội dung có dấu tiếng Việt', [
  'Lưu nội dung «Khoản {N} Đông Kinh» Loại khoản Khoản thu => Mở lại còn dấu',
], DON_KP);
C('LMKP_24', 'P1', 'EP', 'Positive', 'Không chọn tệp — câu kèm chứng từ: ghi nhận bắt buộc hay không', [
  `${FORM_KP}; Loại khoản Khoản thu; đủ ô *; đọc dấu * của chứng từ; không chọn tệp; lưu => Đọc dấu * lúc chạy: có * → lỗi tại trường và không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ cách ghi nhận hiện tại. ${PEND('chứng từ bắt buộc', 'Ảnh form ghi Tùy chọn; chép lưu được hay báo thiếu tệp')}`,
], DON_KP);
C('LMKP_25', 'P1', 'EP', 'Positive', 'Chọn tệp chứng từ PDF hợp lệ dưới 10 MB', [
  'Lưu khoản «{N}» Loại khoản Khoản thu kèm một tệp PDF thăm dò dưới 10 MB => Lưới cột Chứng từ có tệp hoặc tên file',
], { don: 'khoản kinh phí', data: 'Tệp thăm dò PDF dưới 10 MB tên QA-AUTOTEST. JPG/PNG hợp lệ chờ QA cấp ID.' });
C('LMKP_26', 'P1', 'EG', 'Negative', 'File chứng từ sai loại — một đuôi .html', [
  `${FORM_KP}; chọn một tệp thăm dò đuôi .html => Ghi nhận UI từ chối hay nhận; không chạy file; không thử .exe`,
], DON_KP);
C('LMKP_27', 'P1', 'ST', 'Positive', 'Hủy form thì không tạo khoản', [
  `${FORM_KP}; nội dung «{N} Huy»; Hủy => Không có khoản «{N} Huy»`,
]);
C('LMKP_28', 'P1', 'ST', 'State transition', 'KPI thu tăng đúng số tiền khoản QA', [
  'Đọc TỔNG THU => Ghi T0',
  'Tạo khoản thu «{N}» Loại khoản Khoản thu, 100000 => Có khoản',
  'Tải lại => TỔNG THU = T0 + 100000 nếu khoản là thu; lệch thì chép ba số đo',
], DON_KP);
C('LMKP_29', 'P1', 'CL', 'Positive', 'CÒN LẠI bằng thu trừ chi — đọc số, không bịa', [
  'Đọc TỔNG THU, TỔNG CHI, CÒN LẠI => CÒN LẠI khớp hiệu hai số trên UI; lệch thì ghi ba số đo',
]);
C('LMKP_30', 'P1', 'CL', 'Positive', 'Khối thu chi theo lớp khi chưa chọn lớp', [
  'Đọc «Thu chi theo lớp» => «Chọn một lớp để xem các khoản của lớp đó.»',
]);
C('LMKP_31', 'P1', 'EP', 'Positive', 'Chọn lớp QA-AUTOTEST trên khối thu chi theo lớp', [
  'Tạo lớp «{N}» nếu được => Có lớp hoặc Blocked',
  'Trên budget chọn lớp «{N}» => Khối hiện khoản của lớp hoặc câu rỗng; không hiện lớp khác',
], { don: 'lớp rồi chương trình' });
C('LMKP_32', 'P1', 'EG', 'Negative', 'Double-click lưu khoản chỉ tạo một dòng', [
  'Điền đủ form «{N}»; double-click lưu => Lưới đúng 1 dòng «{N}»',
], DON_KP);
C('LMKP_33', 'P2', 'CL', 'Boundary', 'Đo MAX nội dung khoản, đọc counter live', [
  `${FORM_KP} => Đọc counter Nội dung (probe 24/12: «0 / 300»)`,
  'Dán 400 ký tự A vào nội dung => ' + DO('số ký tự ô nhận và counter sau khi dán; không chấm BVA 299/300/301 vì chưa cấp ID'),
]);
C('LMKP_34', 'P1', 'ST', 'Positive', 'Xóa khoản QA nếu có nút Xóa trên form', [
  'Tạo «{N}»; mở lại; bấm «Xóa» nếu có => Có hộp xác nhận; xác nhận thì khoản mất; không có nút thì ghi nhận',
], DON_KP);
C('LMKP_35', 'P1', 'CL', 'Positive', 'Nguồn thu mở list, chép giá trị', [
  `${FORM_KP}; mở Nguồn thu => Chép đủ giá trị live (probe 24/12 có «Ngân sách» — đọc lại lúc chạy)`,
]);
C('LMKP_36', 'P2', 'EP', 'Positive', 'Trim nội dung — ghi nhận', [
  'Lưu nội dung «  {N}  » Loại khoản Khoản thu => Ghi nhận lưới còn khoảng trắng hay đã cắt',
], DON_KP);
C('LMKP_37', 'P1', 'EP', 'Positive', 'CSV mở được, cột đọc được', [
  `${FORM_KP}; Loại khoản Khoản thu; nguồn thu live; số tiền 100000; ngày hôm nay; nội dung «{N}»; lưu => Lưới có «{N}»`,
  'Xuất CSV; mở bằng trình đọc bảng => Có hàng tiêu đề và dòng «{N}»; chép tên cột và đối chiếu với cột lưới Nội dung, Ngày, Loại, Lớp, Số tiền, Chứng từ; cột lệch thì chép lại, không chấm (D-31)',
], DON_KP);
C('LMKP_38', 'P2', 'CL', 'Positive', 'Tên tệp CSV', [
  `${FORM_KP}; Loại khoản Khoản thu; nguồn thu live; số tiền 100000; ngày hôm nay; nội dung «{N}»; lưu => Lưới có «{N}»`,
  'Xuất CSV => Tệp có đuôi .csv; chép tên tệp tải về',
], DON_KP);
C('LMKP_39', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /budget', [AUTH('/admin/elearning/budget')]);
C('LMKP_40', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 kinh phí', [VP('nút Thêm khoản bấm được', '1366×768')]);
C('LMKP_41', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 kinh phí', [VP('tràn ngang', '390×844')]);
C('LMKP_42', 'P1', 'EP', 'Positive', 'Sau case xóa khoản QA', [
  'Tạo «{N}» => Có',
  'Xóa khoản «{N}»; tìm lại => 0 dòng; không xóa được thì CLEANUP_FAILED',
], DON_KP);

console.log('L2b', CASES.length);
