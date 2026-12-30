// Nửa sau TT — LMHT…LMHLT. Blueprint: ../blueprint_live_mai_20261224.md
import { make, DO, PTR, LOI_TRONG } from './_lib.mjs';

const { CASES, SHEETS, S, G, C } = make();
export { CASES, SHEETS };

const AUTH = (url) => `Đăng xuất; mở https://elearning-dongkinh.ddns.net${url} => Về trang đăng nhập; không thấy dữ liệu màn`;
const VP = (man, px) => `Đặt cửa sổ ${px}; mở lại màn => ${DO(man)}`;
const MO = (url, tieu) => `Mở ${url} => URL chứa ${url}; tiêu đề hoặc heading chứa «${tieu}» hoặc chép heading live nếu UI đổi chữ; màn mở, không 5xx`;
const SAU = 'Sau case (chạy dù đạt hay không): tìm «{N}»; nếu UI vẫn lưu thì dọn => 0 dòng; không xóa được → CLEANUP_FAILED';

S('LMHT', 'LM - Hỗ trợ live');
G('LMHT Hỗ trợ › [EP] Happy');
const HT = '/admin/elearning/support';
C('LMHT_01', 'P0', 'EP', 'Happy path', 'Mở Hướng dẫn và hỗ trợ, đọc 2 câu hướng dẫn live', [
  `${MO(HT, 'Hướng dẫn')}`,
  'Đọc 2 câu hướng dẫn trên form => Chép nguyên văn 2 câu live; không lấy trí nhớ tài liệu',
  'Đọc lưới => Khi 0 yêu cầu: «Chưa có yêu cầu hỗ trợ.» hoặc chép câu live',
]);
C('LMHT_02', 'P0', 'EP', 'Happy path', 'Gửi yêu cầu QA-AUTOTEST đủ tiêu đề và mô tả', [
  `Mở ${HT} => Form gửi hiện`,
  'Nhập Tiêu đề «{N}»; Mô tả «Mô tả {N} đủ chữ»; bấm «Gửi yêu cầu» => Gửi được; không 5xx',
  'Đọc «Yêu cầu của tôi» => Thấy dòng «{N}»',
], { don: 'yêu cầu hỗ trợ nếu UI cho xóa; không xóa được thì giữ tiền tố và ghi CLEANUP_FAILED' });
C('LMHT_03', 'P1', 'EP', 'Happy path', 'Yêu cầu vừa gửi hiện khối Yêu cầu của tôi', [
  'Gửi yêu cầu tiêu đề «{N}» mô tả «Mô tả {N}» => Gửi được',
  'Đọc «Yêu cầu của tôi» => 1 dòng «{N}»; không dùng yêu cầu có sẵn làm oracle',
], { don: 'yêu cầu hỗ trợ nếu UI cho xóa' });

G('LMHT Hỗ trợ › [EG] Validation');
C('LMHT_04', 'P0', 'EG', 'Validation', 'Bỏ trống Tiêu đề — trỏ ELR99_09', [
  `Mở ${HT}; mở form gửi => Form hiện`,
  'Đọc nhãn Tiêu đề => ' + PTR('ELR99_09', 'Tiêu đề'),
]);
C('LMHT_05', 'P0', 'EG', 'Validation', 'Bỏ trống Mô tả — trỏ ELR99_10', [
  `Mở ${HT}; mở form gửi => Form hiện`,
  'Đọc nhãn Mô tả => ' + PTR('ELR99_10', 'Mô tả'),
]);

G('LMHT Hỗ trợ › [CL] Mặc định/control');
C('LMHT_06', 'P1', 'EP', 'Positive', 'Tiêu đề tiếng Việt có dấu', [
  'Gửi tiêu đề «{N} Hỗ trợ Đông Kinh»; mô tả «Mô tả {N}» => Gửi được; mở lại đúng dấu',
], { don: 'yêu cầu hỗ trợ nếu UI cho xóa' });
C('LMHT_07', 'P1', 'CL', 'Positive', 'Mô tả mặc định counter 0/2000', [
  `Mở ${HT}; để trống Mô tả => Counter đọc «0 / 2000» hoặc «0/2000»; lệch thì chép live, không Failed cứng nếu UI đổi cách ghi`,
]);
G('LMHT Hỗ trợ › [BVA] Mô tả 2000');
C('LMHT_08', 'P1', 'BVA', 'Boundary', 'Mô tả đúng 2000 ký tự được nhận', [
  'Nhập Tiêu đề «{N}»; Mô tả đúng 2000 ký tự A; gửi => Counter 2000; ô nhận đủ 2000 ký tự; Gửi được; «Yêu cầu của tôi» có tiêu đề QA. UI cắt hoặc chặn gửi ở đúng 2000 → Failed',
  SAU,
], { data: 'Mô tả 2000 ký tự A (max UI 0/2000); tiêu đề «{N}»' });
C('LMHT_09', 'P1', 'BVA', 'Boundary', 'Mô tả 2001 ký tự bị cắt hoặc báo vượt', [
  'Mở form hỗ trợ; nhập Tiêu đề «{N}»; dán 2001 ký tự A vào Mô tả; đọc counter và độ dài ô => Ô không nhận ký tự thứ 2001, hoặc counter báo vượt; chép',
  'Bấm «Gửi yêu cầu» => Nếu ô đã cắt còn 2000: gửi theo luật max; nếu ô giữ 2001: Gửi bị chặn, không tạo dòng QA',
  SAU,
], { data: 'Mô tả 2001 ký tự A (max+1 = 2001); tiêu đề «{N}»' });
C('LMHT_10', 'P2', 'BVA', 'Boundary', 'Mô tả 1999 ký tự được nhận', [
  'Nhập Tiêu đề «{N}»; Mô tả 1999 ký tự A; gửi => Counter 1999; gửi được',
], { don: 'yêu cầu hỗ trợ nếu UI cho xóa', data: 'Mô tả 1999 ký tự A (max-1)' });
G('LMHT Hỗ trợ › [CL] Mặc định/control');
C('LMHT_11', 'P1', 'EP', 'Positive', 'Mô tả xuống dòng', [
  'Gửi tiêu đề «{N}»; mô tả hai dòng «Dòng 1 {N}» và «Dòng 2» => Gửi được; mở lại còn xuống dòng hoặc chép cách hiện',
], { don: 'yêu cầu hỗ trợ nếu UI cho xóa' });
C('LMHT_12', 'P1', 'CL', 'Positive', 'Bấm Làm mới danh sách yêu cầu', [
  `Mở ${HT}; bấm «Làm mới» => Lưới tải lại; không 5xx; không mất tiêu đề màn`,
]);
G('LMHT Hỗ trợ › [EG] Negative');
C('LMHT_13', 'P1', 'EG', 'Negative', 'Double-click Gửi yêu cầu', [
  'Nhập tiêu đề «{N}» mô tả «Mô tả {N}»; double-click «Gửi yêu cầu» => Không tạo 2 dòng trùng «{N}»',
], { don: 'yêu cầu hỗ trợ nếu UI cho xóa' });
G('LMHT Hỗ trợ › [EG] Validation');
C('LMHT_14', 'P2', 'EG', 'Validation', 'Tiêu đề chỉ khoảng trắng', [
  `Mở form; Tiêu đề = ba dấu cách; Mô tả «Mô tả {N}»; Gửi => Chép nguyên văn thông báo hoặc giá trị ô sau Gửi. Không lưu khoảng trắng thành tiêu đề rỗng trên list. UI nhận ba dấu cách thành yêu cầu mới → ghi nhận hành vi, không Pass im lặng; tìm «Mô tả {N}»`,
  SAU,
], { data: 'Tiêu đề = ba dấu cách; Mô tả «Mô tả {N}»' });
G('LMHT Hỗ trợ › [CL] Mặc định/control');
C('LMHT_15', 'P2', 'EP', 'Positive', 'Mô tả ký tự đặc biệt @#$%', [
  'Gửi tiêu đề «{N}»; mô tả «{N} @#$%» => Nếu lưu: mở lại đúng dạng chữ, không thực thi HTML',
], { don: 'yêu cầu hỗ trợ nếu UI cho xóa' });
C('LMHT_16', 'P2', 'EP', 'Positive', 'Emoji trong tiêu đề yêu cầu', [
  'Gửi tiêu đề «{N} 📘»; mô tả «Mô tả {N}» => Ghi nhận lưu hay chặn; nếu lưu: mở lại còn emoji',
], { don: 'yêu cầu hỗ trợ nếu UI cho xóa' });
C('LMHT_17', 'P1', 'CL', 'Positive', 'Counter mô tả tăng khi gõ', [
  'Gõ 10 ký tự vào Mô tả => Counter hiện 10 / 2000 hoặc chép dạng live',
]);
C('LMHT_18', 'P2', 'EP', 'Positive', 'Trim tiêu đề khoảng trắng đầu cuối — ghi nhận', [
  'Gửi tiêu đề «  {N}  »; mô tả «Mô tả {N}» => Ghi nhận trim hay giữ khoảng trắng',
], { don: 'yêu cầu hỗ trợ nếu UI cho xóa' });
C('LMHT_19', 'P1', 'CL', 'Positive', 'Câu hướng dẫn nhắc mở Lớp học', [
  'Đọc câu hướng dẫn => Chép nguyên văn',
  'Nếu câu là liên kết: bấm => Mở được màn đích hoặc ghi nhận không phải link',
]);
G('LMHT Hỗ trợ › [AUTHZ] Chưa đăng nhập');
C('LMHT_20', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /support', [AUTH(HT)]);
G('LMHT Hỗ trợ › [CL] Viewport');
C('LMHT_21', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 màn hỗ trợ', [VP('nút Gửi yêu cầu bấm được', '1366×768')]);
C('LMHT_22', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 màn hỗ trợ', [VP('tràn ngang form hỗ trợ', '390×844')]);
G('LMHT Hỗ trợ › [CL] Mặc định/control');
C('LMHT_23', 'P1', 'CL', 'Positive', 'Sau gửi: yêu cầu thường không xóa được — ghi nhận CLEANUP', [
  'Gửi yêu cầu «{N}» => Gửi được',
  'Tìm lối xóa hoặc ẩn => Không có lối: giữ tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED kèm tên; có lối thì xóa và tìm lại 0 dòng',
], { don: 'yêu cầu hỗ trợ nếu UI cho xóa' });
C('LMHT_24', 'P2', 'CL', 'Boundary', 'Đo MAX tiêu đề hỗ trợ, không BVA giả', [
  'Dán 300 ký tự A vào Tiêu đề => ' + DO('ô nhận bao nhiêu ký tự, có cắt hay báo vượt'),
]);

S('LM3', 'LM - Số liệu CS3 live');
G('LM3 Số liệu nguồn CS3 › [EP] Happy');
const CS3 = '/admin/elearning/source-data';
C('LM3_01', 'P0', 'EP', 'Happy path', 'Mở số liệu nguồn CS3, đọc câu mốc sổ live', [
  `${MO(CS3, 'Số liệu')}`,
  'Đọc câu mốc => «Xã chưa đặt mốc chuyển sang ghi nhận trên hệ thống.» hoặc chép câu live nếu đã có mốc',
]);
G('LM3 Số liệu nguồn CS3 › [CL] Mặc định/control');
C('LM3_02', 'P1', 'CL', 'Positive', 'Hai khối Lượt học lịch sử và Dân số 15–60', [
  'Đọc heading khối => Chép nhãn live hai khối; thiếu khối thì ghi Spec mismatch, không bịa',
]);
C('LM3_03', 'P1', 'CL', 'Positive', 'Câu rỗng lịch sử khi chưa có khoảng', [
  'Đọc lưới lịch sử => «Chưa có dữ liệu lịch sử.» hoặc chép câu live; không dùng số mẫu làm oracle',
]);
C('LM3_04', 'P1', 'CL', 'Positive', 'Cột lưới lịch sử đủ 6 cột live', [
  'Đọc cột => Năm học, Khoảng thời gian, Số lượt, Chi tiết, Trạng thái, Thao tác — hoặc chép cột live nếu UI đổi',
]);
G('LM3 Số liệu nguồn CS3 › [EP] Happy');
C('LM3_05', 'P0', 'CL', 'Happy path', 'Bấm Thêm khoảng thời gian — mở form, chép ô live', [
  'Bấm «Thêm khoảng thời gian» => Form mở hoặc bị chặn vì chưa mốc; chép nguyên văn',
  'Nếu form mở: chép mọi nhãn ô, dấu *, nút => Biên bản có danh sách ô; không bịa field',
]);
C('LM3_06', 'P1', 'EP', 'Positive', 'Thêm khoảng QA nếu form đủ — BLOCKED khi chưa mốc', [
  `Mở ${CS3}; đọc câu mốc => Chép câu mốc`,
  'Nếu chưa mốc: dừng, Blocked, chép câu. Nếu đã mốc: bấm «Thêm khoảng thời gian»; form không mở thì Blocked, chép => Chưa mốc hoặc form không mở: Blocked',
  'Điền mọi ô * đã chép ở LM3_05 bằng «{N}»; bấm Lưu nếu UI cho => Lưu được hoặc chép thông báo; không 5xx',
  'Tìm «{N}» => Có dòng nếu đã lưu; không lưu được thì 0 dòng',
  'Sau case (chạy dù đạt hay không): dọn khoảng thời gian CS3 nếu UI cho xóa mang «{N}», tìm lại theo đúng chuỗi => 0 dòng; không xóa được thì CLEANUP_FAILED kèm tên',
], { data: 'Mọi ô * đã chép ở LM3_05 điền «{N}»' });
G('LM3 Số liệu nguồn CS3 › [EG] Validation');
C('LM3_07', 'P1', 'EG', 'Validation', 'Bỏ trống ô bắt buộc đầu tiên trên form thêm khoảng', [
  'Mở form Thêm khoảng; chép ô * => Có danh sách ô * hoặc Blocked form không mở',
  'Điền hợp lệ mọi ô * còn lại bằng «{N}»; bỏ trống đúng ô * đầu tiên; bấm Lưu => Lỗi tại đúng ô đó; giữ form; không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Câu chữ [PENDING Q-EL-197]',
  'Sau case: dọn nếu UI vẫn lưu => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Ô * còn lại điền «{N}»; ô * đầu tiên để trống' });
G('LM3 Số liệu nguồn CS3 › [CL] Mặc định/control');
C('LM3_08', 'P1', 'CL', 'Positive', 'Hủy form thêm khoảng', [
  'Mở form; nhập dở nếu có ô; Hủy hoặc Đóng => Form đóng; lưới không thêm dòng',
]);
G('LM3 Số liệu nguồn CS3 › [EG] Negative');
C('LM3_09', 'P1', 'EG', 'Negative', 'Số lượt nhập chữ abc nếu form có ô số', [
  'Mở form Thêm khoảng; nếu có ô số lượt: nhập «abc»; không có ô số: ghi nhận, không bịa field => Ô không nhận chữ hoặc báo lỗi; chép. Không có ô số: ghi nhận',
]);
G('LM3 Số liệu nguồn CS3 › [CL] Mặc định/control');
C('LM3_10', 'P1', 'CL', 'Positive', 'Không chấm công thức CS3 trên màn nguồn', [
  'Đọc KPI hoặc tỷ lệ nếu có => Chỉ chép nhãn; không chấm đạt/không đạt CS3 (đã CSSL_/CSKQ_)',
]);
C('LM3_11', 'P1', 'CL', 'Positive', 'Năm học trên lưới lịch sử — đọc live', [
  'Đọc cột Năm học => Chép giá trị; năm học thiếu thì không Failed công thức',
]);
C('LM3_12', 'P2', 'CL', 'Positive', 'Mở Chi tiết một khoảng nếu lưới có dòng', [
  'Nếu lưới có dòng: bấm Chi tiết => Mở được hoặc chép không có nút; 0 dòng: Not test chi tiết, ghi câu rỗng',
]);
G('LM3 Số liệu nguồn CS3 › [AUTHZ] Chưa đăng nhập');
C('LM3_13', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /source-data', [AUTH(CS3)]);
G('LM3 Số liệu nguồn CS3 › [CL] Viewport');
C('LM3_14', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 màn số liệu CS3 — đọc live', [VP('nút Thêm khoảng thời gian thấy được', '1366×768')]);
C('LM3_15', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 màn số liệu CS3 — đọc live', [VP('tràn ngang lưới CS3', '390×844')]);
G('LM3 Số liệu nguồn CS3 › [CL] Mặc định/control');
C('LM3_16', 'P1', 'CL', 'Positive', 'Câu TT 42 trên đầu màn — chép, không lấy trí nhớ luật', [
  'Đọc câu đầu màn => Chép nguyên văn; không đối chiếu thông tư bằng trí nhớ',
]);

S('LM6', 'LM - Tỷ lệ CS6 live');
G('LM6 Tỷ lệ lớp trực tuyến kết hợp › [EP] Happy');
const CS6 = '/admin/elearning/online-ratio';
C('LM6_01', 'P0', 'EP', 'Happy path', 'Mở CS6, đọc 3 KPI và câu ngưỡng live', [
  `${MO(CS6, 'Tỷ lệ')}`,
  'Đọc 3 KPI => Chép nhãn và giá trị; tỷ lệ «—» khi chưa ngưỡng',
  'Đọc câu ngưỡng => «Chưa cấu hình ngưỡng» hoặc chép câu live',
]);
G('LM6 Tỷ lệ lớp trực tuyến kết hợp › [CL] Mặc định/control');
C('LM6_02', 'P1', 'CL', 'Positive', 'Lọc Năm mặc định rồi đổi nếu list có', [
  'Đọc Năm => Chép mặc định (probe 24/12: 2026 — đọc lại lúc chạy)',
  'Đổi năm khác nếu list có => Lưới cập nhật, không 5xx',
]);
C('LM6_03', 'P1', 'CL', 'Positive', 'Lọc Hình thức mặc định rồi đổi', [
  'Đọc Hình thức => Chép mặc định «Mọi hình thức» hoặc live',
  'Đổi giá trị khác nếu list có => Lưới cập nhật',
]);
C('LM6_04', 'P1', 'DT', 'Combination', 'Kết hợp lọc Năm và Hình thức', [
  'Chọn một năm và một hình thức => Dòng còn lại thỏa cả hai, hoặc 0 dòng; không 5xx',
]);
C('LM6_05', 'P1', 'CL', 'Positive', 'Tỷ lệ hiện «—» khi chưa ngưỡng, không chấm 0%', [
  'Đọc ô tỷ lệ => Khi chưa ngưỡng hiện «—» hoặc câu chưa cấu hình; không chấm thành 0%',
]);
C('LM6_06', 'P1', 'CL', 'Positive', 'Cột đối soát đủ 7 cột live', [
  'Đọc cột lưới đối soát => Chép đủ cột live; probe ghi 7 cột — lệch thì chép live, không Failed vì nhớ 7',
]);
C('LM6_07', 'P1', 'CL', 'Positive', 'Câu rỗng khi chưa có lớp đối soát', [
  'Đọc lưới => «Chưa có lớp để đối soát.» hoặc chép câu live',
]);
C('LM6_08', 'P1', 'ST', 'State transition', 'Tạo lớp Kết hợp QA rồi về màn CS6 — ghi nhận điều kiện khóa sổ', [
  'Tạo lớp «{N}» hình thức Kết hợp nếu form lớp cho lưu => Có lớp hoặc Blocked banner điểm',
  `Mở ${CS6} => Dòng «{N}» hiện hoặc vẫn rỗng; chép điều kiện «đã khóa sổ» nếu UI ghi`,
], { don: 'lớp rồi chương trình' });
C('LM6_09', 'P1', 'CL', 'Positive', 'Không viết lại công thức CSTL trên case live', [
  'Đọc màn => Chỉ chép KPI và câu live; không chấm đạt/không đạt CS6',
]);
C('LM6_10', 'P2', 'CL', 'Positive', 'Câu năm dương lịch trên live — chép nguyên văn', [
  'Đọc câu năm => Chép nguyên văn; không copy cứng năm từ trí nhớ',
]);
G('LM6 Tỷ lệ lớp trực tuyến kết hợp › [AUTHZ] Chưa đăng nhập');
C('LM6_11', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /online-ratio', [AUTH(CS6)]);
G('LM6 Tỷ lệ lớp trực tuyến kết hợp › [CL] Viewport');
C('LM6_12', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 màn CS6', [VP('ô Năm dùng được', '1366×768')]);
C('LM6_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 màn CS6', [VP('tràn ngang CS6', '390×844')]);
G('LM6 Tỷ lệ lớp trực tuyến kết hợp › [CL] Mặc định/control');
C('LM6_14', 'P1', 'EP', 'Positive', 'Đổi năm không có lớp — lưới rỗng, không 5xx', [
  'Chọn năm không có lớp nếu list cho => 0 dòng hoặc câu rỗng; không 5xx',
]);
C('LM6_15', 'P1', 'EP', 'Positive', 'Hình thức Trực tiếp nếu có trong list', [
  'Mở list Hình thức; chọn «Trực tiếp» nếu có => Lưới lọc; không có giá trị: chép list, không bịa',
]);
C('LM6_16', 'P1', 'CL', 'Positive', 'KPI LỚP ĐƯỢC TÍNH = 0 khi 0 lớp', [
  'Khi lưới 0 lớp: đọc KPI lớp được tính => Hiện 0 hoặc chép nhãn live; không dùng số mẫu',
]);

S('LMMC', 'LM - Minh chứng live');
G('LMMC Hồ sơ minh chứng › [EP] Happy');
const MC = '/admin/elearning/evidence';
C('LMMC_01', 'P0', 'EP', 'Happy path', 'Mở hồ sơ minh chứng, đọc câu năm học live', [
  `${MO(MC, 'minh chứng')}`,
  'Đọc câu năm học => «Chưa cấu hình năm học cho xã.» hoặc chép câu live',
]);
G('LMMC Hồ sơ minh chứng › [CL] Mặc định/control');
for (const [id, n] of [['LMMC_02', '1'], ['LMMC_03', '2'], ['LMMC_04', '3'], ['LMMC_05', '4'], ['LMMC_06', '5'], ['LMMC_07', '6']]) {
  C(id, 'P1', 'CL', 'Positive', `Tab Chỉ số ${n} trên hồ sơ minh chứng`, [
    `Mở ${MC}; bấm tab «Chỉ số ${n}» => Tab chọn được; chép nội dung live; không chấm công thức chỉ số`,
  ]);
}
C('LMMC_08', 'P1', 'CL', 'Positive', 'Đổi Năm học nếu control có giá trị khác', [
  'Đọc Năm học; đổi nếu list có => Màn cập nhật, không 5xx',
]);
C('LMMC_09', 'P1', 'CL', 'Positive', 'Không lập được hồ sơ khi chưa năm học — ghi nhận nút', [
  'Tìm nút Lập hoặc Gửi => Chưa năm học: nút ẩn/khóa hoặc bấm bị chặn; chép hành vi, không Failed vì thiếu năm',
]);
C('LMMC_10', 'P1', 'CL', 'Positive', 'Câu phân vai CS1–3 UBND và CS4–6 Trung tâm — chép live', [
  'Đọc câu phân vai => Chép nguyên văn live',
]);
G('LMMC Hồ sơ minh chứng › [AUTHZ] Chưa đăng nhập');
C('LMMC_11', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /evidence', [AUTH(MC)]);
G('LMMC Hồ sơ minh chứng › [CL] Viewport');
C('LMMC_12', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 hồ sơ minh chứng', [VP('6 tab Chỉ số bấm được', '1366×768')]);
C('LMMC_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 hồ sơ minh chứng', [VP('tràn ngang tab chỉ số', '390×844')]);
G('LMMC Hồ sơ minh chứng › [CL] Mặc định/control');
C('LMMC_14', 'P1', 'CL', 'Positive', 'Q-EL-156 thiếu xã hoặc kỳ — BLOCKED phần nộp, vẫn đọc UI', [
  'Thử Lập hoặc Gửi hồ sơ => Q-EL-156 chưa có xã/kỳ kiểm thử: Blocked phần nộp, chép câu; vẫn chép nút và tab đang hiện',
]);

S('LMBC', 'LM - Báo cáo HĐ live');
G('LMBC Báo cáo hoạt động › [EP] Happy');
const BC = '/admin/elearning/activity-report';
C('LMBC_01', 'P0', 'EP', 'Happy path', 'Mở báo cáo hoạt động, đọc phạm vi và 2 KPI', [
  `${MO(BC, 'Báo cáo')}`,
  'Đọc phạm vi và 2 KPI => Chép nhãn; KPI 0 khi chưa lớp, không dùng số mẫu',
]);
C('LMBC_02', 'P0', 'EP', 'Happy path', 'Xem báo cáo với Năm mặc định', [
  'Đọc Năm mặc định => Chép giá trị live',
  'Bấm «Xem báo cáo» => Lưới hoặc câu rỗng hiện; không 5xx',
]);
G('LMBC Báo cáo hoạt động › [CL] Mặc định/control');
C('LMBC_03', 'P1', 'CL', 'Positive', 'Tab Trạng thái lớp', [
  'Bấm tab «Trạng thái lớp» => Tab mở; chép cột live',
]);
C('LMBC_04', 'P1', 'CL', 'Positive', 'Xóa bộ lọc báo cáo', [
  'Đổi một lọc; bấm «Xóa bộ lọc» => Các ô về mặc định đã chép lúc mở',
]);
C('LMBC_05', 'P1', 'EP', 'Positive', 'Lọc Chương trình trên báo cáo', [
  'Mở Chương trình; chọn một giá trị live nếu có => Lưới cập nhật; list rỗng: chép, không bịa tên chương trình',
]);
C('LMBC_06', 'P1', 'EP', 'Positive', 'Lọc Chủ đề trên báo cáo', [
  'Mở Chủ đề; chọn giá trị live nếu có => Lưới cập nhật hoặc 0 dòng',
]);
C('LMBC_07', 'P1', 'EP', 'Positive', 'Lọc Thôn trên báo cáo', [
  'Mở Thôn; chọn giá trị live nếu có => Lưới cập nhật; 0 thôn: chép list rỗng',
]);
C('LMBC_08', 'P1', 'EP', 'Positive', 'Lọc Giới tính trên báo cáo', [
  'Mở Giới tính; đổi giá trị => Lưới cập nhật, không 5xx',
]);
C('LMBC_09', 'P1', 'EP', 'Positive', 'Lọc Hình thức trên báo cáo', [
  'Mở Hình thức; đổi giá trị => Lưới cập nhật',
]);
C('LMBC_10', 'P1', 'EP', 'Positive', 'Từ tuổi 15 Đến tuổi 60 rồi xem báo cáo', [
  'Nhập Từ tuổi 15, Đến tuổi 60; Xem báo cáo => Nhận giá trị; không 5xx. Đây là giá trị điển hình, không phải BVA vì UI không ghi min/max tuổi',
]);
G('LMBC Báo cáo hoạt động › [EG] Negative');
C('LMBC_11', 'P1', 'EG', 'Negative', 'Từ tuổi lớn hơn Đến tuổi', [
  'Từ tuổi 60, Đến tuổi 15; Xem báo cáo => Báo lỗi hoặc 0 dòng; chép hành vi, không nhận im lặng',
]);
C('LMBC_12', 'P1', 'EG', 'Negative', 'Từ tuổi nhập chữ abc trên báo cáo', [
  'Từ tuổi «abc»; Xem => Ô không nhận chữ hoặc báo lỗi; chép',
]);
G('LMBC Báo cáo hoạt động › [EG] Validation');
C('LMBC_13', 'P1', 'EG', 'Validation', 'Bỏ trống Năm rồi Xem — trỏ ELR99_18', [
  `Mở ${BC} => Form lọc hiện`,
  'Đọc nhãn Năm => ' + PTR('ELR99_18', 'Năm'),
]);
G('LMBC Báo cáo hoạt động › [CL] Mặc định/control');
C('LMBC_14', 'P1', 'CL', 'Positive', 'Đổi Kỳ báo cáo', [
  'Mở Kỳ; đổi giá trị live => Màn cập nhật; chép list kỳ',
]);
C('LMBC_15', 'P1', 'DT', 'Combination', 'Kết hợp 3 lọc báo cáo', [
  'Chọn Chương trình, Hình thức và một kỳ nếu list có => Dòng thỏa cả ba hoặc 0 dòng',
]);
G('LMBC Báo cáo hoạt động › [EP] Happy');
C('LMBC_16', 'P0', 'EP', 'Happy path', 'Xuất Excel khi 0 lớp trong kỳ', [
  'Xem báo cáo kỳ 0 lớp; bấm Excel => Tải được tệp; không 5xx',
]);
C('LMBC_17', 'P0', 'EP', 'Happy path', 'Xuất PDF khi 0 lớp trong kỳ', [
  'Bấm PDF => Tải được tệp; không 5xx',
]);
G('LMBC Báo cáo hoạt động › [CL] Mặc định/control');
C('LMBC_18', 'P1', 'EP', 'Positive', 'Xuất Cộng đồng học tập Excel', [
  'Bấm xuất Cộng đồng học tập Excel => Tải được hoặc chép nút không có; không 5xx',
]);
C('LMBC_19', 'P1', 'EP', 'Positive', 'Xuất Cộng đồng học tập PDF', [
  'Bấm xuất Cộng đồng học tập PDF => Tải được hoặc chép nút; không 5xx',
]);
G('LMBC Báo cáo hoạt động › [EP] Happy');
C('LMBC_20', 'P1', 'EP', 'Happy path', 'Tạo lớp QA rồi lọc đúng chương trình trên báo cáo', [
  'Tạo chương trình «{N} CT» và lớp «{N}» nếu form cho => Có lớp hoặc Blocked',
  'Lọc đúng «{N} CT»; Xem báo cáo => Dòng lớp «{N}» hiện hoặc chép điều kiện chưa vào báo cáo',
], { don: 'lớp rồi chương trình' });
G('LMBC Báo cáo hoạt động › [CL] Mặc định/control');
C('LMBC_21', 'P1', 'CL', 'Positive', 'Cột danh sách lớp đủ 6 cột live', [
  'Đọc cột => Chép đủ cột live; probe ghi 6 cột — lệch thì chép live',
]);
C('LMBC_22', 'P1', 'CL', 'Positive', 'Câu rỗng khi không có lớp trong kỳ đã lọc', [
  'Xem báo cáo khi 0 lớp => «Không có lớp trong kỳ đã lọc.» hoặc chép câu live',
]);
C('LMBC_23', 'P2', 'CL', 'Positive', 'File Excel báo cáo mở được', [
  'Xuất Excel; mở tệp => Mở được, không lỗi ký tự; chép tên tệp, không chấm tên (D-31)',
]);
C('LMBC_24', 'P2', 'CL', 'Positive', 'File PDF báo cáo mở được', [
  'Xuất PDF; mở tệp => Mở được; chép tên tệp',
]);
G('LMBC Báo cáo hoạt động › [AUTHZ] Chưa đăng nhập');
C('LMBC_25', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /activity-report', [AUTH(BC)]);
G('LMBC Báo cáo hoạt động › [CL] Viewport');
C('LMBC_26', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 báo cáo hoạt động', [VP('nút Xem báo cáo bấm được', '1366×768')]);
C('LMBC_27', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 báo cáo hoạt động', [VP('tràn ngang bộ lọc báo cáo', '390×844')]);
G('LMBC Báo cáo hoạt động › [CL] Mặc định/control');
C('LMBC_28', 'P1', 'CL', 'Positive', 'Trung tâm mặc định Đông Kinh — đọc live', [
  'Đọc ô Trung tâm => Chép giá trị mặc định; khớp Phường Đông Kinh hoặc ghi lệch',
]);

S('LM42', 'LM - Chỉ số TT42 live');
G('LM42 Chỉ số TT 42 › [EP] Happy');
const CS42 = '/admin/elearning/indicators';
C('LM42_01', 'P0', 'EP', 'Happy path', 'Mở Chỉ số TT 42, đọc KPI live', [
  `${MO(CS42, 'Chỉ số')}`,
  'Đọc KPI => CHỈ SỐ ĐẠT «— / 6» hoặc chép live; không chấm công thức',
]);
G('LM42 Chỉ số TT 42 › [CL] Mặc định/control');
C('LM42_02', 'P1', 'CL', 'Positive', 'Câu 4/6 và CS3 — chép live, không chấm công thức', [
  'Đọc câu => «Cần ít nhất 4 chỉ số đạt, trong đó bắt buộc có CS3.» hoặc chép live',
]);
C('LM42_03', 'P1', 'CL', 'Positive', 'Bảng chỉ số rỗng hoặc chưa đủ dữ liệu', [
  'Đọc bảng => «Chưa đủ dữ liệu» hoặc chép bảng; không bịa điểm',
]);
C('LM42_04', 'P1', 'CL', 'Positive', 'Khối CS3 chi tiết: công thức hiện chưa đủ số liệu', [
  'Đọc khối CS3 => «—» hoặc «chưa đủ số liệu»; không chấm %',
]);
C('LM42_05', 'P1', 'CL', 'Positive', 'Lịch sử chưa có thay đổi', [
  'Đọc lịch sử => «Chưa có thay đổi…» hoặc chép live',
]);
G('LM42 Chỉ số TT 42 › [EP] Happy');
C('LM42_06', 'P0', 'EP', 'Happy path', 'Bấm Xem cảnh báo và việc cần làm', [
  'Bấm «Xem cảnh báo và việc cần làm» => Mở khối hoặc trang; chép nội dung; không 5xx',
]);
G('LM42 Chỉ số TT 42 › [CL] Mặc định/control');
C('LM42_07', 'P1', 'CL', 'Positive', 'Tab Kết quả hoặc Cảnh báo nếu có', [
  'Nếu có tab: đổi tab => Nội dung đổi; không có tab: chép, không bịa',
]);
C('LM42_08', 'P1', 'CL', 'Positive', 'Ngưỡng CS3 hiện Chưa có — không bịa %', [
  'Đọc NGƯỠNG => «Chưa có» hoặc chép live; không điền % từ thông tư',
]);
C('LM42_09', 'P1', 'CL', 'Positive', 'Năm học thiếu — BLOCKED phần số, vẫn đọc UI', [
  'Đọc câu năm học => «Chưa có cấu hình năm học cho kỳ hiện tại.»: Blocked phần số; vẫn chép KPI',
]);
C('LM42_10', 'P2', 'CL', 'Positive', 'Dân số, mốc, dự báo hiện «—»', [
  'Đọc các ô dân số, mốc, dự báo => Hiện «—» khi chưa dữ liệu; không chấm thành 0',
]);
G('LM42 Chỉ số TT 42 › [AUTHZ] Chưa đăng nhập');
C('LM42_11', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /indicators', [AUTH(CS42)]);
G('LM42 Chỉ số TT 42 › [CL] Viewport');
C('LM42_12', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 chỉ số TT 42', [VP('KPI chỉ số đọc được', '1366×768')]);
C('LM42_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 chỉ số TT 42', [VP('tràn ngang bảng chỉ số', '390×844')]);
G('LM42 Chỉ số TT 42 › [CL] Mặc định/control');
C('LM42_14', 'P1', 'CL', 'Positive', 'Đối chiếu nhãn với tổng quan TT — cùng «—», không so số bịa', [
  'Đọc CHỈ SỐ trên /indicators => Chép',
  'Mở /admin/elearning; đọc CHỈ SỐ TRUNG TÂM ĐẠT => Cùng «—» khi chưa dữ liệu; không so số bịa',
]);

S('LMGT', 'LM - Giải trình TT live');
G('LMGT Giải trình hậu kiểm › [EP] Happy');
const GT = '/admin/elearning/post-checks';
C('LMGT_01', 'P0', 'EP', 'Happy path', 'Mở giải trình hậu kiểm, đọc 4 KPI live', [
  `${MO(GT, 'Giải trình')}`,
  'Đọc 4 KPI => Chép nhãn; khi 0 yêu cầu các ô 0 hoặc chép live',
]);
G('LMGT Giải trình hậu kiểm › [CL] Mặc định/control');
C('LMGT_02', 'P1', 'CL', 'Positive', 'Câu rỗng khi Sở chưa gửi yêu cầu', [
  'Đọc lưới => «Sở chưa gửi yêu cầu giải trình nào…» hoặc chép câu live',
]);
C('LMGT_03', 'P1', 'CL', 'Positive', 'Cột lưới giải trình đủ 5 cột', [
  'Đọc cột => Chép đủ cột live; probe ghi 5 cột',
]);
C('LMGT_04', 'P1', 'CL', 'Positive', '0 hồ sơ giải trình trên tenant', [
  'Đếm dòng => 0 hồ sơ hoặc chép số dòng; không dùng hồ sơ có sẵn làm oracle',
]);
C('LMGT_05', 'P1', 'CL', 'Positive', 'Không có nút gửi khi Sở chưa yêu cầu — ghi nhận', [
  'Tìm nút gửi giải trình => Không hiện hoặc khóa; chép hành vi',
]);
G('LMGT Giải trình hậu kiểm › [EP] Happy');
C('LMGT_06', 'P1', 'CROSS', 'Cross-module', 'Sở gửi yêu cầu QA rồi TT thấy dòng — BLOCKED nếu chưa dựng', [
  'admin_dongkinh: tạo lớp «{N}»; hoàn tất điều kiện khóa sổ nếu UI cho; không dựng được → Blocked, chép => Có lớp khóa hoặc Blocked',
  'Đăng xuất; đăng nhập so_admin_A; mở hậu kiểm; gửi yêu cầu nội dung «{N}» tới Đông Kinh trên lớp vừa khóa; thiếu nút / lớp → Blocked => Gửi được hoặc Blocked, chép',
  `Đăng xuất; đăng nhập admin_dongkinh; mở ${GT} => Thấy dòng «{N}» nếu bước 2 gửi được`,
  'Sau case: dọn yêu cầu QA nếu UI cho; dọn lớp QA => 0 dòng yêu cầu và lớp hoặc CLEANUP_FAILED',
], { data: 'Lớp và nội dung yêu cầu «{N}»' });
C('LMGT_07', 'P1', 'EP', 'Positive', 'TT gửi giải trình trên hồ sơ QA nếu có nút', [
  'Đăng nhập admin_dongkinh; mở /admin/elearning/post-checks; mở dòng «QA-AUTOTEST LMGT_06 <RUN_ID>» => Hồ sơ LMGT_06 mở',
  'Nếu có nút gửi: nhập nội dung «{N}»; gửi. Không có nút: Blocked, chép danh sách nút => Gửi được và thấy nội dung «{N}»; không có nút thì Blocked',
  'Sau case: dọn hồ sơ giải trình mang «QA-AUTOTEST LMGT_06 <RUN_ID>» nếu UI cho; tìm lại => 0 dòng LMGT_06 hoặc CLEANUP_FAILED',
], {
  data: 'Hồ sơ «QA-AUTOTEST LMGT_06 <RUN_ID>»; nội dung gửi «{N}»',
  pre: ['Đã chạy LMGT_06 và gửi được yêu cầu «QA-AUTOTEST LMGT_06 <RUN_ID>»; LMGT_06 Failed/Blocked → case này Blocked (E-05)'],
});
G('LMGT Giải trình hậu kiểm › [CL] Mặc định/control');
C('LMGT_08', 'P2', 'CL', 'Positive', 'Đính kèm tài liệu giải trình — chép UI', [
  'Mở form gửi nếu có => Chép ô đính kèm live; không bịa whitelist',
]);
G('LMGT Giải trình hậu kiểm › [AUTHZ] Chưa đăng nhập');
C('LMGT_09', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /post-checks TT', [AUTH(GT)]);
G('LMGT Giải trình hậu kiểm › [CL] Viewport');
C('LMGT_10', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 giải trình TT', [VP('4 KPI đọc được', '1366×768')]);
C('LMGT_11', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 giải trình TT', [VP('tràn ngang lưới giải trình', '390×844')]);
G('LMGT Giải trình hậu kiểm › [CL] Mặc định/control');
C('LMGT_12', 'P1', 'CL', 'Positive', 'KPI CẦN GIẢI TRÌNH khớp số dòng', [
  'Đọc KPI CẦN GIẢI TRÌNH và đếm dòng lưới => Hai số khớp; lệch thì ghi số đo',
]);

S('LMQTD', 'LM - Tra cứu đoàn TT live');
G('LMQTD Tra cứu đoàn thẩm định › [EP] Happy');
const QTD = '/admin/elearning/appraisals';
C('LMQTD_01', 'P0', 'EP', 'Happy path', 'Mở tra cứu đoàn TT, đọc KPI và câu rỗng', [
  `${MO(QTD, 'thẩm định')}`,
  'Đọc 3 KPI và câu rỗng => «Chưa có quyền tra cứu được cấp…» hoặc chép live',
]);
C('LMQTD_02', 'P0', 'CL', 'Happy path', 'Bấm Cấp quyền tra cứu, form mở, chép ô live', [
  'Bấm «Cấp quyền tra cứu» => Form mở hoặc chép không mở',
  'Chép mọi nhãn ô, dấu *, nút => Biên bản đủ ô; không bịa field',
]);
C('LMQTD_03', 'P1', 'EP', 'Positive', 'Cấp quyền QA nếu đủ ô và TK đoàn — thiếu Q-EL-142 thì BLOCKED', [
  'Mở form cấp quyền; chép ô (đã làm ở LMQTD_02) => Biên bản ô live hoặc chép form không mở',
  'Q-EL-142 thiếu TK đoàn → Blocked, chép, dừng => Thiếu TK: Blocked; không bịa tài khoản đoàn',
  'Điền từng ô live bằng giá trị «{N}» / TK đoàn kiểm thử; hạn = ngày mai nếu có ô hạn; bấm cấp => Cấp được; không 5xx',
  'Đọc lưới quyền => Có dòng quyền QA còn hiệu lực',
  'Sau case: thu hồi quyền QA nếu UI cho => Dòng QA hết hiệu lực hoặc CLEANUP_FAILED',
], { data: 'Giá trị QA «{N}» và TK đoàn kiểm thử; hạn = ngày mai nếu có ô hạn' });
G('LMQTD Tra cứu đoàn thẩm định › [EG] Validation');
C('LMQTD_04', 'P1', 'EG', 'Validation', 'Bỏ trống ô bắt buộc đầu tiên trên form cấp quyền sau khi chép', [
  'Mở form; chép ô * (đã chép ở LMQTD_02) => Có list hoặc Blocked form không mở',
  'Q-EL-142 thiếu TK đoàn → Blocked, chép => Thiếu TK đoàn: Blocked Q-EL-142',
  'Điền hợp lệ mọi ô * còn lại bằng «{N}» / TK đoàn; bỏ trống đúng ô * đầu tiên; bấm cấp => Lỗi tại đúng ô đó; giữ form; không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Câu chữ [PENDING Q-EL-197]',
  'Sau case: thu hồi nếu lỡ lưu; tìm «{N}» => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Ô * còn lại điền «{N}» / TK đoàn; ô * đầu tiên để trống' });
G('LMQTD Tra cứu đoàn thẩm định › [EG] Negative');
C('LMQTD_05', 'P1', 'EG', 'Negative', 'Hạn hết hạn trước ngày cấp', [
  'Nếu form có ô hạn: nhập hạn trước ngày cấp; điền ô nhận diện «{N}» nếu còn điền được; gửi => Báo lỗi hoặc chép; form không có ô hạn: ghi nhận',
  SAU,
], { data: 'Hạn trước ngày cấp; trường nhận diện còn điền được mang «{N}»' });
G('LMQTD Tra cứu đoàn thẩm định › [CL] Mặc định/control');
C('LMQTD_06', 'P1', 'CL', 'Positive', 'Hủy form cấp quyền', [
  'Mở form; nhập dở; Hủy hoặc Đóng => Không thêm dòng quyền',
]);
C('LMQTD_07', 'P1', 'CL', 'Positive', 'Cột lưới quyền đủ 6 cột live', [
  'Đọc cột => Chép đủ cột; probe ghi 6 cột',
]);
C('LMQTD_08', 'P1', 'CL', 'Positive', 'Quyền còn hiệu lực đếm trên KPI', [
  'Đọc KPI quyền còn hiệu lực => Khớp số dòng còn hạn; 0 thì KPI 0',
]);
C('LMQTD_09', 'P1', 'ST', 'State transition', 'Thu hồi quyền nếu lưới có thao tác', [
  'Cấp một quyền «{N}» như LMQTD_03 => Có dòng quyền QA hoặc Blocked Q-EL-142',
  'Trên dòng vừa cấp: bấm thu hồi nếu có nút; không có nút → ghi nhận, không Failed thiếu nút nếu UI không có => Dòng đổi trạng thái hết hiệu lực hoặc biến mất',
  'Sau case: nếu chưa thu hồi được thì thử lại; đọc lưới => Không còn quyền QA còn hạn',
], {
  data: 'Quyền «{N}» cấp trong case',
  pre: ['Q-EL-142 có TK đoàn; thiếu → Blocked'],
});
G('LMQTD Tra cứu đoàn thẩm định › [EG] Negative');
C('LMQTD_10', 'P2', 'EG', 'Negative', 'Hạn đúng ngày cấp — ghi nhận', [
  'Nếu có ô hạn: hạn = ngày cấp; gửi => Ghi nhận lưu hay báo; không chấm luật chưa ghi',
]);
G('LMQTD Tra cứu đoàn thẩm định › [AUTHZ] Chưa đăng nhập');
C('LMQTD_11', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /appraisals TT', [AUTH(QTD)]);
G('LMQTD Tra cứu đoàn thẩm định › [CL] Viewport');
C('LMQTD_12', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 tra cứu đoàn TT', [VP('nút Cấp quyền tra cứu bấm được', '1366×768')]);
C('LMQTD_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 tra cứu đoàn TT', [VP('tràn ngang lưới quyền', '390×844')]);
G('LMQTD Tra cứu đoàn thẩm định › [CL] Mặc định/control');
C('LMQTD_14', 'P1', 'CL', 'Positive', 'Breadcrumb UBND xã hoặc Tra cứu trên màn đoàn', [
  'Đọc breadcrumb => Chép nguyên văn live',
]);

S('LMHST', 'LM - Hồ sơ TĐ live');
G('LMHST Hồ sơ thẩm định › [EP] Happy');
const HST = '/admin/appraisal/mine';
C('LMHST_01', 'P0', 'EP', 'Happy path', 'Mở /admin/appraisal/mine, đọc câu live', [
  `Mở ${HST} => Màn mở, không 5xx`,
  'Đọc câu => «Bạn chưa có quyền tra cứu còn hiệu lực.» hoặc chép nếu đã có quyền',
]);
G('LMHST Hồ sơ thẩm định › [CL] Mặc định/control');
C('LMHST_02', 'P1', 'CL', 'Positive', 'Không thấy hồ sơ xã khi chưa quyền', [
  'Đọc nội dung => Không liệt kê hồ sơ xã; chỉ câu chưa quyền hoặc chép live',
]);
C('LMHST_03', 'P1', 'ST', 'State transition', 'Sau khi được cấp quyền thì vào được hồ sơ — BLOCKED nếu cấp fail', [
  `Đăng nhập tài khoản đoàn đã cấp; mở ${HST} => Vào được hồ sơ / hết câu «Bạn chưa có quyền tra cứu còn hiệu lực.» nếu quyền còn hạn; chép heading live`,
], {
  preThay: 'Q-EL-142: có tài khoản đoàn kiểm thử; thiếu TK → Blocked',
  pre: [
    'Đã chạy LMQTD_03 (hoặc LMSOTD_03) và PASS; Failed/Blocked → case này Blocked',
    'Đăng nhập đúng tài khoản đoàn đã được cấp quyền, không dùng admin_dongkinh',
  ],
});
C('LMHST_04', 'P1', 'ST', 'State transition', 'Hết hạn quyền thì lại câu chưa có quyền', [
  `Mở ${HST} => Lại câu «Bạn chưa có quyền tra cứu còn hiệu lực.» hoặc chép câu live tương đương; không còn hồ sơ xã`,
], {
  preThay: 'Q-EL-142 có TK đoàn; thiếu → Blocked',
  pre: [
    'Có quyền QA đã hết hạn hoặc đã thu hồi; chưa dựng được → Blocked',
    'Đăng nhập tài khoản đoàn đó',
  ],
});
G('LMHST Hồ sơ thẩm định › [AUTHZ] Chưa đăng nhập');
C('LMHST_05', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /appraisal/mine', [AUTH(HST)]);
G('LMHST Hồ sơ thẩm định › [CL] Viewport');
C('LMHST_06', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 hồ sơ thẩm định', [VP('câu quyền đọc được', '1366×768')]);
C('LMHST_07', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 hồ sơ thẩm định', [VP('tràn ngang hồ sơ thẩm định', '390×844')]);
G('LMHST Hồ sơ thẩm định › [CL] Mặc định/control');
C('LMHST_08', 'P1', 'CL', 'Permission', 'admin_dongkinh không phải đoàn: câu live đúng vai', [
  `Mở ${HST} => Câu live đúng vai Trung tâm («Bạn chưa có quyền tra cứu còn hiệu lực.» hoặc chép nếu UI đổi chữ); không liệt kê hồ sơ đoàn`,
]);

S('LMTB', 'LM - Thông báo live');
G('LMTB Thông báo › [EP] Happy');
const TB = '/admin/elearning/notifications';
const SOAN = '/admin/elearning/notifications/compose';
C('LMTB_01', 'P0', 'EP', 'Happy path', 'Mở thông báo, tab Đã gửi và 0 thông báo', [
  `${MO(TB, 'Thông báo')}`,
  'Đọc tab Đã gửi => Khi 0 tin: «Chưa gửi thông báo nào.» hoặc chép live',
]);
G('LMTB Thông báo › [CL] Mặc định/control');
C('LMTB_02', 'P1', 'CL', 'Positive', 'Tab Nhắc lịch tự động', [
  'Bấm tab «Nhắc lịch tự động» => Tab mở; chép lưới hoặc câu rỗng',
]);
G('LMTB Thông báo › [EP] Happy');
C('LMTB_03', 'P0', 'EP', 'Happy path', 'Mở Soạn, đủ 3 bước live', [
  'Bấm «Soạn» => Form soạn mở',
  'Đọc 3 bước người nhận, nội dung, kênh => Chép nhãn live; có 3 radio người nhận',
]);
G('LMTB Thông báo › [CL] Mặc định/control');
C('LMTB_04', 'P1', 'CL', 'Positive', 'Radio Lớp học — câu Trung tâm chưa có lớp đang mở', [
  'Chọn radio Lớp học => «Trung tâm chưa có lớp đang mở.» hoặc list lớp live',
]);
C('LMTB_05', 'P1', 'CL', 'Positive', 'Radio Thôn trên form soạn', [
  'Chọn radio Thôn => Hiện chọn thôn hoặc câu rỗng; chép',
]);
C('LMTB_06', 'P1', 'CL', 'Positive', 'Radio Tất cả học viên đang học', [
  'Chọn radio Tất cả học viên đang học => Radio chọn được; chép ước tính người nhận',
]);
C('LMTB_07', 'P1', 'CL', 'Positive', 'Chỉ một radio người nhận được chọn', [
  'Chọn lần lượt từng radio => Mỗi lúc chỉ một radio được chọn',
]);
C('LMTB_08', 'P1', 'CL', 'Positive', 'Loại mặc định Thông báo chung', [
  'Đọc Loại => Mặc định «Thông báo chung» hoặc chép live',
]);
C('LMTB_09', 'P1', 'CL', 'Positive', 'Tiêu đề counter 0/120', [
  'Để trống Tiêu đề => Counter «0/120» hoặc «0 / 120»',
]);
G('LMTB Thông báo › [BVA] Tiêu đề 120');
C('LMTB_10', 'P1', 'BVA', 'Boundary', 'Tiêu đề đúng 120 ký tự', [
  'Nhập tiêu đề 120 ký tự A => Ô nhận đủ 120; counter 120',
], { data: 'Tiêu đề 120 ký tự A (max UI 0/120)' });
C('LMTB_11', 'P1', 'BVA', 'Boundary', 'Tiêu đề 121 ký tự bị cắt hoặc báo', [
  'Nhập tiêu đề 121 ký tự A => Không nhận ký tự 121 hoặc báo vượt',
], { data: 'Tiêu đề 121 ký tự A (max+1)' });
C('LMTB_12', 'P2', 'BVA', 'Boundary', 'Tiêu đề 119 ký tự', [
  'Nhập tiêu đề 119 ký tự A => Ô nhận đủ 119',
], { data: 'Tiêu đề 119 ký tự A (max-1)' });
G('LMTB Thông báo › [CL] Mặc định/control');
C('LMTB_13', 'P1', 'CL', 'Positive', 'Nội dung counter 0/1.000 trên form soạn', [
  'Để trống Nội dung => Counter «0/1.000» hoặc «0 / 1000»',
]);
G('LMTB Thông báo › [BVA] Nội dung 1000');
C('LMTB_14', 'P1', 'BVA', 'Boundary', 'Nội dung đúng 1000 ký tự', [
  'Nhập nội dung 1000 ký tự A => Ô nhận đủ 1000',
], { data: 'Nội dung 1000 ký tự A (max UI 0/1.000)' });
C('LMTB_15', 'P1', 'BVA', 'Boundary', 'Nội dung 1001 ký tự', [
  'Nhập nội dung 1001 ký tự A => Cắt hoặc báo vượt',
], { data: 'Nội dung 1001 ký tự A (max+1)' });
C('LMTB_16', 'P2', 'BVA', 'Boundary', 'Nội dung 999 ký tự', [
  'Nhập nội dung 999 ký tự A => Ô nhận đủ 999',
], { data: 'Nội dung 999 ký tự A (max-1)' });
G('LMTB Thông báo › [CL] Mặc định/control');
C('LMTB_17', 'P1', 'EP', 'Positive', 'Nội dung xuống dòng, xem trước cập nhật', [
  'Nhập nội dung hai dòng => Xem trước hiện xuống dòng hoặc chép',
]);
C('LMTB_18', 'P1', 'CL', 'Positive', 'Xem trước đổi theo tiêu đề đang gõ', [
  'Gõ tiêu đề «{N}» => Xem trước hiện «{N}»',
]);
C('LMTB_19', 'P1', 'CL', 'Positive', 'Kênh Trong ứng dụng luôn bật, không tắt được', [
  'Thử tắt kênh Trong ứng dụng => Không tắt được hoặc luôn bật; chép',
]);
C('LMTB_20', 'P1', 'CL', 'Positive', 'Zalo hiện chưa kết nối', [
  'Đọc kênh Zalo => «Chưa kết nối» hoặc «Tỉnh chưa cấu hình»; chép',
]);
C('LMTB_21', 'P1', 'CL', 'Positive', 'Tammi chưa kết nối', [
  'Đọc kênh Tammi => Chưa kết nối; chép nguyên văn',
]);
C('LMTB_22', 'P1', 'CL', 'Positive', 'SMS chưa kết nối', [
  'Đọc kênh SMS => Chưa kết nối; chép nguyên văn',
]);
G('LMTB Thông báo › [EG] Negative');
C('LMTB_23', 'P1', 'EG', 'Negative', 'Tick kênh Zalo chưa kết nối rồi Gửi — không chấm tin tới máy', [
  'Mở soạn; điền tiêu đề «{N}» và nội dung «Nội dung {N}»; chọn người nhận nếu form bắt buộc; tick Zalo nếu UI cho; Gửi => Chép thông báo hoặc trạng thái kênh; không chấm tin đã tới máy; không 5xx',
  'Sau case: tìm tiêu đề «{N}»; dọn nếu đã gửi => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Tiêu đề «{N}»; nội dung «Nội dung {N}»; kênh Zalo nếu UI cho tick' });
G('LMTB Thông báo › [CL] Mặc định/control');
C('LMTB_24', 'P0', 'EP', 'Positive', 'Gửi kênh trong ứng dụng khi 0 người nhận — ghi nhận', [
  'Soạn tiêu đề «{N}», nội dung «Nội dung {N}», kênh trong ứng dụng, 0 người nhận; Gửi => Ghi nhận gửi được hay bị chặn; chép',
], { don: 'thông báo nếu UI cho xóa' });
G('LMTB Thông báo › [EP] Happy');
C('LMTB_25', 'P1', 'EP', 'Happy path', 'Có lớp và học viên QA rồi gửi trong ứng dụng', [
  'Mở /admin/elearning/classes (Lớp học); tạo lớp «{N}» đang mở nếu form cho; Blocked banner điểm → Blocked => Có lớp QA hoặc Blocked',
  'Mở /admin/elearning/learners (Hồ sơ học viên) hoặc /admin/elearning/enrollments (Đăng ký học); tạo học viên họ tên «{N} HV»; ghi danh vào lớp QA nếu UI cho; chép ô live; không dựng được người nhận → Blocked => Có người nhận QA hoặc Blocked',
  'Mở Soạn thông báo; tiêu đề «{N}»; nội dung «Nội dung {N}»; radio Lớp học; chọn lớp QA; kênh Trong ứng dụng; Gửi => Gửi được; ước tính người nhận ≥ 1',
  'Sau case: dọn thông báo, ghi danh, học viên, lớp mang đúng chuỗi «{N}»; tìm lại từng lưới => 0 dòng từng lưới hoặc CLEANUP_FAILED',
], { data: 'Lớp «{N}»; học viên «{N} HV»; tiêu đề «{N}»; nội dung «Nội dung {N}»' });
G('LMTB Thông báo › [EG] Validation');
C('LMTB_26', 'P0', 'EG', 'Validation', 'Bỏ trống Tiêu đề thì không gửi', [
  `Mở soạn; để trống Tiêu đề; điền Nội dung «Nội dung {N}»; Gửi => ${LOI_TRONG('Tiêu đề')}`,
  SAU,
], { data: 'Tiêu đề trống; nội dung «Nội dung {N}»' });
C('LMTB_27', 'P0', 'EG', 'Validation', 'Bỏ trống Nội dung thì không gửi', [
  `Mở soạn; Tiêu đề «{N}»; để trống Nội dung; Gửi => ${LOI_TRONG('Nội dung')}`,
  SAU,
], { data: 'Tiêu đề «{N}»; nội dung trống' });
C('LMTB_28', 'P1', 'EG', 'Validation', 'Không chọn người nhận thì không gửi', [
  'Điền tiêu đề «{N}» và nội dung «Nội dung {N}»; không chọn radio người nhận; Gửi => Báo thiếu người nhận hoặc chép',
  SAU,
], { data: 'Tiêu đề «{N}»; nội dung «Nội dung {N}»; không chọn người nhận' });
G('LMTB Thông báo › [CL] Mặc định/control');
C('LMTB_29', 'P1', 'CL', 'Positive', 'Hủy soạn thông báo', [
  'Mở soạn; nhập dở; Hủy => Về list; không thêm dòng «{N}»',
]);
C('LMTB_30', 'P1', 'EP', 'Positive', 'Tìm tiêu đề vừa gửi', [
  'Gửi «{N}» nếu được => Có tin hoặc Blocked 0 người nhận',
  'Tìm «{N}» => 1 dòng nếu đã gửi',
], { don: 'thông báo nếu UI cho xóa' });
G('LMTB Thông báo › [EG] Negative');
C('LMTB_31', 'P1', 'EP', 'Negative', 'Tìm tiêu đề không tồn tại xyz123khongtontai', [
  `Mở ${TB}; tìm «xyz123khongtontai» => 0 dòng`,
]);
G('LMTB Thông báo › [CL] Mặc định/control');
C('LMTB_32', 'P1', 'CL', 'Positive', 'Lọc loại thông báo', [
  'Mở Loại; đổi giá trị => Lưới cập nhật',
]);
C('LMTB_33', 'P1', 'CL', 'Positive', 'Cột list thông báo đủ 6 cột', [
  'Đọc cột => Chép đủ cột live; probe ghi 6 cột',
]);
C('LMTB_34', 'P1', 'CL', 'Positive', 'Ước tính 0 người nhận', [
  'Mở soạn khi 0 lớp => Ước tính 0 người nhận hoặc chép',
]);
C('LMTB_35', 'P2', 'CL', 'Positive', 'Placeholder tiêu đề và nội dung', [
  'Đọc placeholder hai ô => Chép nguyên văn live',
]);
C('LMTB_36', 'P2', 'EP', 'Positive', 'Emoji tiêu đề — độ dài theo UI', [
  'Mở soạn; nhập «{N} 📘»; đọc counter => Ghi nhận nhận hay cắt theo counter UI; chép số counter',
  'Hủy soạn => Về list; không thêm dòng QA',
], { data: 'Tiêu đề «{N} 📘»' });
G('LMTB Thông báo › [EG] Negative');
C('LMTB_37', 'P1', 'EG', 'Negative', 'Double-click Gửi thông báo', [
  'Soạn «{N}»; double-click Gửi => Không tạo 2 tin trùng nếu gửi được',
], { don: 'thông báo nếu UI cho xóa' });
G('LMTB Thông báo › [CL] Mặc định/control');
C('LMTB_38', 'P2', 'CL', 'Positive', 'Câu SMS 160 ký tự — chép, không chấm nhà mạng', [
  'Đọc câu SMS nếu có => Chép nguyên văn; không gửi SMS thật',
]);
C('LMTB_39', 'P1', 'EP', 'Positive', 'Chọn lớp QA khi đã có lớp mở', [
  'Tạo lớp «{N}» đang mở nếu được => Có lớp hoặc Blocked',
  'Radio Lớp học; chọn «{N}» => Lớp hiện trong chọn',
], { don: 'lớp rồi chương trình' });
C('LMTB_40', 'P1', 'EP', 'Positive', 'Chọn thôn trên form soạn', [
  'Radio Thôn; chọn một thôn live nếu có => Ô nhận; 0 thôn: chép list rỗng',
]);
C('LMTB_41', 'P2', 'EP', 'Positive', 'Trim tiêu đề khoảng trắng đầu cuối', [
  'Nhập tiêu đề «  {N}  » => Ghi nhận trim hay giữ',
]);
C('LMTB_42', 'P1', 'CL', 'Positive', 'Nhắc lịch tự động: lưới hoặc cấu hình — ghi nhận', [
  'Mở tab Nhắc lịch tự động => Chép lưới/cấu hình; không chấm giờ gửi (D-31 Q-EL-75)',
]);
C('LMTB_43', 'P0', 'CL', 'Positive', 'Q-EL-109 gửi Zalo hoặc SMS thật — Not test trên UAT', [
  'Đọc kênh Zalo/SMS => Q-EL-109 chưa cấu hình: Not test gửi thật; chỉ chép trạng thái chưa kết nối',
]);
G('LMTB Thông báo › [AUTHZ] Chưa đăng nhập');
C('LMTB_44', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở list thông báo', [AUTH(TB)]);
C('LMTB_45', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /compose thông báo', [AUTH(SOAN)]);
G('LMTB Thông báo › [CL] Viewport');
C('LMTB_46', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 thông báo', [VP('nút Soạn bấm được', '1366×768')]);
C('LMTB_47', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 thông báo', [VP('tràn ngang form soạn', '390×844')]);
G('LMTB Thông báo › [CL] Mặc định/control');
C('LMTB_48', 'P1', 'CL', 'Positive', 'Sau case: thông báo đã gửi thường không xóa — ghi nhận', [
  'Gửi «{N}» nếu được => Có tin hoặc Blocked',
  'Tìm lối xóa => Không xóa được: giữ tiền tố, ghi CLEANUP_FAILED',
], { don: 'thông báo nếu UI cho xóa' });

S('LMLX', 'LM - Liên xã TT live');
G('LMLX Lớp liên xã TT › [EP] Happy');
const LX = '/admin/elearning/intercommune';
C('LMLX_01', 'P0', 'EP', 'Happy path', 'Mở lớp liên xã TT, đọc câu cần hai xã', [
  `${MO(LX, 'liên xã')}`,
  'Đọc câu => «Tỉnh cần ít nhất hai xã đang hoạt động…» hoặc chép live',
]);
G('LMLX Lớp liên xã TT › [CL] Mặc định/control');
C('LMLX_02', 'P1', 'CL', 'Positive', 'KPI 0 và xã tham gia 0/1 — đọc live', [
  'Đọc KPI => Chép số; probe 24/12: 0 và 0/1 — đọc lại lúc chạy, không copy cứng nếu UI đổi',
]);
G('LMLX Lớp liên xã TT › [EG] Negative');
C('LMLX_03', 'P0', 'EG', 'Negative', 'Bấm Tổ chức buổi — bị chặn, form không lưu', [
  'Bấm «Tổ chức buổi» => Form không mở hoặc không lưu được khi thiếu xã; chép',
]);
G('LMLX Lớp liên xã TT › [CL] Mặc định/control');
C('LMLX_04', 'P1', 'CL', 'Positive', 'Bấm Mời giảng viên — ghi nhận mở hay chặn', [
  'Bấm «Mời giảng viên» => Ghi nhận mở form hay bị chặn; chép',
]);
C('LMLX_05', 'P1', 'CL', 'Positive', 'Lưới buổi liên xã rỗng', [
  'Đọc lưới buổi => Câu rỗng live; chép',
]);
C('LMLX_06', 'P1', 'CL', 'Positive', 'Lưới lời mời liên xã TT rỗng', [
  'Đọc lưới lời mời => Câu rỗng live; chép',
]);
C('LMLX_07', 'P1', 'CL', 'Positive', 'Cột buổi đủ 4 cột live', [
  'Đọc cột buổi => Chép; probe ghi 4 cột',
]);
C('LMLX_08', 'P1', 'CL', 'Positive', 'Cột lời mời đủ 4 cột live', [
  'Đọc cột lời mời => Chép; probe ghi 4 cột',
]);
G('LMLX Lớp liên xã TT › [EG] Negative');
C('LMLX_09', 'P1', 'EG', 'Negative', 'Không tạo được buổi khi tỉnh 1 xã', [
  'Thử tổ chức buổi trên tenant 1 xã => Không tạo được; không có dòng buổi mới',
]);
G('LMLX Lớp liên xã TT › [EP] Happy');
C('LMLX_10', 'P1', 'EP', 'Happy path', 'Happy tổ chức khi có từ 2 xã — BLOCKED trên tenant 1 xã', [
  'Đếm xã đang hoạt động => Tenant 1 xã: Blocked happy tổ chức; không mượn môi trường khác trong case này',
]);
G('LMLX Lớp liên xã TT › [AUTHZ] Chưa đăng nhập');
C('LMLX_11', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /intercommune TT', [AUTH(LX)]);
G('LMLX Lớp liên xã TT › [CL] Viewport');
C('LMLX_12', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 liên xã TT', [VP('nút Tổ chức buổi thấy được', '1366×768')]);
C('LMLX_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 liên xã TT', [VP('tràn ngang lưới liên xã', '390×844')]);
G('LMLX Lớp liên xã TT › [CL] Mặc định/control');
C('LMLX_14', 'P1', 'CL', 'Positive', 'Breadcrumb lớp liên xã TT', [
  'Đọc breadcrumb => Chép nguyên văn',
]);
C('LMLX_15', 'P2', 'CL', 'Positive', 'Nút Tổ chức buổi TT vẫn hiện khi bị chặn', [
  'Đọc nút «Tổ chức buổi» => Nút vẫn hiện; bấm không lưu được buổi',
]);
C('LMLX_16', 'P1', 'CL', 'Positive', 'Không dùng xã mẫu làm oracle liên xã', [
  'Đọc danh sách xã => Chỉ chép live; không lấy tên xã từ tài liệu mẫu làm kết luận',
]);

S('LMTH', 'LM - Tự học live');
G('LMTH Khóa tự học › [EP] Happy');
const TH = '/admin/elearning/self-study';
C('LMTH_01', 'P0', 'EP', 'Happy path', 'Mở khóa tự học, ô tên và câu rỗng', [
  `${MO(TH, 'tự học')}`,
  'Đọc ô «Tên khóa học mới» và lưới => «Chưa có khóa học.» hoặc chép live',
]);
C('LMTH_02', 'P0', 'EP', 'Happy path', 'Tạo khóa tên QA-AUTOTEST, thấy trên list', [
  'Nhập «{N}»; bấm «Tạo khóa học» => List có «{N}»',
], { don: 'khóa tự học nếu UI cho xóa hoặc ẩn' });
G('LMTH Khóa tự học › [EG] Validation');
C('LMTH_03', 'P0', 'EG', 'Validation', 'Bỏ trống tên khóa — trỏ ELR99_12', [
  `Mở ${TH} => Ô tên hiện`,
  'Đọc nhãn Tên khóa học mới => ' + PTR('ELR99_12', 'Tên khóa học mới'),
]);
C('LMTH_04', 'P1', 'EG', 'Validation', 'Tên khóa chỉ khoảng trắng', [
  'Tên = ba dấu cách; Tạo => Báo lỗi hoặc không tạo; chép; câu live bỏ trống là «Vui lòng nhập tên khóa học mới.»',
  SAU,
], { data: 'Tên = ba dấu cách; nếu UI vẫn lưu thì nhận diện bằng dòng mới so với trước case và tiền tố «{N}»' });
G('LMTH Khóa tự học › [CL] Mặc định/control');
C('LMTH_05', 'P1', 'EP', 'Positive', 'Tên khóa tiếng Việt có dấu', [
  'Tạo «{N} Khóa Đông Kinh» => List đúng dấu',
], { don: 'khóa tự học nếu UI cho xóa' });
C('LMTH_06', 'P2', 'EP', 'Positive', 'Tên khóa ký tự đặc biệt', [
  'Tạo «{N} @#$%» => Nếu lưu: hiện dạng chữ',
], { don: 'khóa tự học nếu UI cho xóa' });
C('LMTH_07', 'P2', 'EP', 'Positive', 'Emoji trong tên khóa', [
  'Tạo «{N} 📘» => Ghi nhận lưu hay chặn',
], { don: 'khóa tự học nếu UI cho xóa' });
C('LMTH_08', 'P2', 'CL', 'Boundary', 'Đo MAX tên khóa, không BVA giả', [
  'Dán 300 ký tự A vào tên => ' + DO('ô nhận bao nhiêu ký tự'),
]);
G('LMTH Khóa tự học › [EG] Negative');
C('LMTH_09', 'P1', 'EG', 'Negative', 'Double-click Tạo khóa học', [
  'Nhập «{N}»; double-click «Tạo khóa học» => Không tạo 2 khóa trùng tên',
], { don: 'khóa tự học nếu UI cho xóa' });
G('LMTH Khóa tự học › [CL] Mặc định/control');
C('LMTH_10', 'P1', 'CL', 'Positive', 'Mở khóa vừa tạo — chép màn chi tiết live', [
  'Tạo «{N}»; mở khóa => Chép heading, tab, nút live; không viết lại tiến độ bài TTTI',
], { don: 'khóa tự học nếu UI cho xóa' });
C('LMTH_11', 'P2', 'EP', 'Positive', 'Trim tên khóa khoảng trắng đầu cuối', [
  'Tạo «  {N}  » => Ghi nhận trim hay giữ',
], { don: 'khóa tự học nếu UI cho xóa' });
C('LMTH_12', 'P1', 'EP', 'Positive', 'Tên khóa ngắn có hậu tố QA rồi dọn đúng chuỗi', [
  `Mở ${TH}; nhập «{N} Q»; Tạo khóa học => Ghi nhận tạo được hay báo`,
  'Đọc list => Nếu tạo: list có đúng chuỗi QA «{N} Q»',
  'Sau case: dọn khóa mang đúng chuỗi «{N} Q»; tìm lại => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Tên «{N} Q» — một lớp «tên ngắn có hậu tố QA», không dùng tên trần «Q»' });
C('LMTH_13', 'P1', 'ST', 'State transition', 'Sau tạo, câu Chưa có khóa học hết', [
  'Khi lưới đang rỗng: tạo «{N}» => Câu «Chưa có khóa học.» không còn',
], { don: 'khóa tự học nếu UI cho xóa' });
C('LMTH_14', 'P0', 'CL', 'Positive', 'Không viết lại tiến độ bài TTTI', [
  'Mở khóa nếu có => Chỉ đọc control live tạo/list; không chấm tiến độ bài',
]);
G('LMTH Khóa tự học › [AUTHZ] Chưa đăng nhập');
C('LMTH_15', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /self-study', [AUTH(TH)]);
G('LMTH Khóa tự học › [CL] Viewport');
C('LMTH_16', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 khóa tự học', [VP('nút Tạo khóa học bấm được', '1366×768')]);
C('LMTH_17', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 khóa tự học', [VP('tràn ngang list khóa', '390×844')]);
G('LMTH Khóa tự học › [CL] Mặc định/control');
C('LMTH_18', 'P1', 'CL', 'Positive', 'Sau case xóa hoặc ẩn khóa QA nếu có lối', [
  'Tạo «{N}» => Có khóa',
  'Tìm lối xóa hoặc ẩn => Không có: ghi CLEANUP_FAILED kèm tên «{N}»',
], { don: 'khóa tự học nếu UI cho xóa hoặc ẩn' });

S('LMKHO', 'LM - Kho tài liệu live');
G('LMKHO Kho tài liệu › [EP] Happy');
const KHO = '/admin/elearning/library';
const FORM_KHO = 'Bấm nút thêm tài liệu live (Thêm hoặc Thêm tài liệu — chép nhãn)';
C('LMKHO_01', 'P0', 'EP', 'Happy path', 'Mở kho, đọc khối CS5 — không chấm 2 tài liệu hay 50%', [
  `${MO(KHO, 'Kho')}`,
  'Đọc khối CS5 => Chép KPI live; không dùng 2 tài liệu mẫu hay 50% làm oracle (D-14)',
]);
C('LMKHO_02', 'P0', 'EP', 'Happy path', 'Mở form Thêm tài liệu, đủ nhãn live', [
  `${FORM_KHO} => Có Tên, Lĩnh vực, Ngôn ngữ, Lớp, Chương trình; nút «Lưu vào danh mục» hoặc chép nút live`,
]);
C('LMKHO_03', 'P0', 'EP', 'Happy path', 'Lưu tài liệu QA đủ 3 ô bắt buộc', [
  `${FORM_KHO} => Form mở`,
  'Tên «{N}»; chọn Lĩnh vực và Ngôn ngữ live; Lưu vào danh mục => List có «{N}»',
], { don: 'tài liệu kho' });
C('LMKHO_04', 'P1', 'EP', 'Happy path', 'Mở lại tài liệu QA', [
  'Tạo «{N}» => Có dòng',
  'Mở «{N}» => Tên, lĩnh vực, ngôn ngữ khớp',
], { don: 'tài liệu kho' });
G('LMKHO Kho tài liệu › [CL] Mặc định/control');
C('LMKHO_05', 'P1', 'EP', 'Positive', 'Tìm tên tài liệu QA', [
  'Tạo «{N}» => Có dòng',
  'Tìm «{N}» => 1 dòng',
], { don: 'tài liệu kho' });
G('LMKHO Kho tài liệu › [EG] Negative');
C('LMKHO_06', 'P1', 'EP', 'Negative', 'Tìm tên không tồn tại xyz123khongtontai', [
  `Mở ${KHO}; tìm «xyz123khongtontai» => 0 dòng`,
]);
G('LMKHO Kho tài liệu › [CL] Mặc định/control');
C('LMKHO_07', 'P1', 'CL', 'Positive', 'Lọc lĩnh vực kho', [
  'Đổi Lĩnh vực => Lưới cập nhật; chép list',
]);
C('LMKHO_08', 'P1', 'CL', 'Positive', 'Lọc bản số kho', [
  'Đổi Bản số => Lưới cập nhật',
]);
C('LMKHO_09', 'P1', 'CL', 'Positive', 'Lọc ngôn ngữ kho', [
  'Đổi Ngôn ngữ => Lưới cập nhật',
]);
C('LMKHO_10', 'P1', 'CL', 'Positive', 'Lọc chương trình kho', [
  'Đổi Chương trình => Lưới cập nhật',
]);
C('LMKHO_11', 'P1', 'CL', 'Positive', 'Đổi Ngày tính trên kho', [
  'Đổi Ngày tính => Khối tỷ lệ hoặc lưới cập nhật; không chấm %',
]);
C('LMKHO_12', 'P1', 'DT', 'Combination', 'Kết hợp tìm và lọc kho', [
  'Tạo «{N}» => Có dòng',
  'Tìm «{N}» và chọn lĩnh vực đã lưu => Còn dòng nếu khớp; 0 dòng nếu lọc lệch',
], { don: 'tài liệu kho' });
G('LMKHO Kho tài liệu › [EG] Validation');
C('LMKHO_13', 'P0', 'EG', 'Validation', 'Bỏ trống Tên tài liệu — trỏ ELR99_14', [
  `${FORM_KHO} => Form mở`,
  'Đọc nhãn Tên => ' + PTR('ELR99_14', 'Tên'),
]);
C('LMKHO_14', 'P0', 'EG', 'Validation', 'Bỏ trống Lĩnh vực — trỏ ELR99_15', [
  `${FORM_KHO} => Form mở`,
  'Đọc nhãn Lĩnh vực => ' + PTR('ELR99_15', 'Lĩnh vực'),
]);
C('LMKHO_15', 'P0', 'EG', 'Validation', 'Bỏ trống Ngôn ngữ — trỏ ELR99_16', [
  `${FORM_KHO} => Form mở`,
  'Đọc nhãn Ngôn ngữ => ' + PTR('ELR99_16', 'Ngôn ngữ'),
]);
G('LMKHO Kho tài liệu › [CL] Mặc định/control');
C('LMKHO_16', 'P1', 'EP', 'Positive', 'Lớp và chương trình để trống vẫn lưu', [
  `${FORM_KHO}; Tên «{N}»; đủ Lĩnh vực và Ngôn ngữ; để trống Lớp và Chương trình; Lưu => Lưu được nếu hai ô không *`,
], { don: 'tài liệu kho' });
C('LMKHO_17', 'P1', 'EP', 'Positive', 'Tên tài liệu có dấu', [
  'Lưu «{N} Tài liệu Đông Kinh» đủ 3 ô * => List đúng dấu',
], { don: 'tài liệu kho' });
C('LMKHO_18', 'P1', 'CL', 'Positive', 'Hủy form thêm tài liệu', [
  `${FORM_KHO}; nhập dở; Hủy hoặc Đóng => Không thêm dòng`,
]);
C('LMKHO_19', 'P1', 'EP', 'Positive', 'Đính kèm bản số trên tài liệu QA', [
  'Tạo «{N}»; đính kèm PDF nhỏ => Tên tệp hiện hoặc chép UI đính kèm',
], { don: 'tài liệu kho' });
C('LMKHO_20', 'P1', 'EP', 'Positive', 'Tải bản số tài liệu QA', [
  `Mở ${KHO}; tạo tài liệu «{N}» đủ Tên, Lĩnh vực, Ngôn ngữ; Lưu vào danh mục => Có dòng QA`,
  'Mở tài liệu vừa tạo; đính kèm một PDF nhỏ hợp lệ; lưu nếu UI tách bước => Tên tệp hiện hoặc chép UI đính kèm; không đính kèm được thì Blocked bước tải',
  'Bấm tải bản số => Nhận được tệp; không 5xx',
  'Sau case: dọn tài liệu kho mang «{N}»; tìm lại => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Tài liệu «{N}» đủ 3 ô *; PDF nhỏ hợp lệ' });
G('LMKHO Kho tài liệu › [EG] Negative');
C('LMKHO_21', 'P1', 'EG', 'Negative', 'Đính kèm file sai loại — ghi nhận whitelist UI', [
  `Tạo tài liệu «{N}» đủ 3 ô * (hoặc mở form thêm nếu đính kèm nằm trên form chưa lưu — chép UI) => Có tài liệu hoặc form QA`,
  'Thao tác đúng mục tiêu case: thử đính kèm .exe => Từ chối .exe hoặc chép whitelist live; không lưu tệp exe',
  'Sau case dọn tài liệu QA => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Tài liệu «{N}»; tệp .exe' });
G('LMKHO Kho tài liệu › [CL] Mặc định/control');
C('LMKHO_22', 'P1', 'CL', 'Positive', 'Cột kho đủ 4 cột live', [
  `Mở ${KHO}; đọc cột => Chép cột của màn kho tài liệu; probe ghi 4 cột`,
]);
C('LMKHO_23', 'P1', 'CL', 'Positive', 'Phạm vi Nội bộ mặc định — đọc live', [
  `Mở ${KHO}; bấm nút thêm; đọc Phạm vi mặc định trên form (chưa Lưu) => Phạm vi mặc định Nội bộ hoặc chép live`,
  'Nếu Phạm vi chỉ hiện sau khi lưu: tạo «{N}» đủ 3 ô *; mở lại; đọc Phạm vi => Nếu phải lưu mới thấy: cùng kết quả đọc',
  'Sau case: nếu đã tạo thì dọn «{N}»; tìm lại => 0 dòng nếu đã tạo; hoặc CLEANUP_FAILED',
], { data: 'Đọc Phạm vi trên form; nếu cần lưu: tạo «{N}» đủ 3 ô *' });
C('LMKHO_24', 'P2', 'CL', 'Positive', 'Thêm thao tác mở menu — chép mục', [
  'Bấm «Thêm thao tác» nếu có => Chép mục menu; không có nút: ghi nhận',
]);
C('LMKHO_25', 'P2', 'CL', 'Boundary', 'Đo MAX tên tài liệu, không BVA giả', [
  `${FORM_KHO}; dán 300 ký tự A vào Tên => ${DO('số ký tự ô nhận')}`,
]);
C('LMKHO_26', 'P2', 'EP', 'Positive', 'Emoji trong tên tài liệu', [
  'Lưu «{N} 📘» đủ * => Ghi nhận lưu hay chặn',
], { don: 'tài liệu kho' });
G('LMKHO Kho tài liệu › [EG] Negative');
C('LMKHO_27', 'P1', 'EG', 'Negative', 'Double-click Lưu vào danh mục', [
  'Điền «{N}» đủ *; double-click Lưu => Không tạo 2 dòng trùng',
], { don: 'tài liệu kho' });
G('LMKHO Kho tài liệu › [CL] Mặc định/control');
C('LMKHO_28', 'P1', 'CL', 'Positive', 'Tỷ lệ Chưa có ngưỡng áp dụng — không chấm %', [
  'Đọc câu tỷ lệ => «Chưa có ngưỡng áp dụng» hoặc chép; không chấm 50%',
]);
C('LMKHO_29', 'P1', 'CL', 'Positive', 'KPI kho không dùng số mẫu 2 và 50%', [
  'Đọc KPI => Chép số đo; không lấy 2 tài liệu / 50% làm expected',
]);
C('LMKHO_30', 'P2', 'EP', 'Positive', 'Trim ô tìm kho', [
  'Tạo «{N}»; tìm «  {N}  » => Ghi nhận có ra dòng hay không',
], { don: 'tài liệu kho' });
C('LMKHO_31', 'P1', 'EP', 'Positive', 'Gắn lớp QA nếu ô Lớp có giá trị', [
  'Tạo lớp «{N} LOP» nếu được; form tài liệu chọn lớp đó => Gắn được hoặc list lớp rỗng — chép',
], { don: 'tài liệu rồi lớp' });
C('LMKHO_32', 'P1', 'CL', 'Positive', 'Hủy đính kèm bản số', [
  `Tạo tài liệu «{N}» đủ 3 ô * (hoặc mở form thêm nếu đính kèm nằm trên form chưa lưu — chép UI) => Có tài liệu hoặc form QA`,
  'Thao tác đúng mục tiêu case: chọn tệp rồi hủy đính kèm nếu UI có => Tệp không còn trên form sau hủy',
  'Sau case dọn tài liệu QA => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Tài liệu «{N}»; hủy đính kèm' });
C('LMKHO_33', 'P2', 'EP', 'Positive', 'Tên file bản số tiếng Việt có dấu', [
  `Tạo tài liệu «{N}» đủ 3 ô * (hoặc mở form thêm nếu đính kèm nằm trên form chưa lưu — chép UI) => Có tài liệu hoặc form QA`,
  'Thao tác đúng mục tiêu case: đính kèm tệp «Tài liệu Đông Kinh.pdf» => Nhận tên «Tài liệu Đông Kinh.pdf» hoặc chép',
  'Sau case dọn tài liệu QA => 0 dòng hoặc CLEANUP_FAILED',
], { data: 'Tài liệu «{N}»; tệp «Tài liệu Đông Kinh.pdf»' });
C('LMKHO_34', 'P1', 'ST', 'State transition', 'Xóa hoặc ẩn tài liệu QA nếu có thao tác', [
  'Tạo «{N}»; xóa hoặc ẩn nếu UI cho => Tìm lại 0 dòng; không có lối: ghi nhận',
], { don: 'tài liệu kho' });
C('LMKHO_35', 'P0', 'CL', 'Positive', 'Không viết lại HLK_06 công khai trên case live', [
  'Đọc phạm vi => Chỉ chép control live; không lặp case công khai HLK_06',
]);
C('LMKHO_36', 'P2', 'CL', 'Positive', 'Ô live Tên hoặc nội dung — không viết lại HLK_04', [
  'Đọc placeholder ô tìm => Chép «Tên hoặc nội dung» nếu live; không chấm tìm trong file',
]);
G('LMKHO Kho tài liệu › [AUTHZ] Chưa đăng nhập');
C('LMKHO_37', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /library', [AUTH(KHO)]);
G('LMKHO Kho tài liệu › [CL] Viewport');
C('LMKHO_38', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 kho tài liệu', [VP('ô tìm và nút thêm dùng được', '1366×768')]);
C('LMKHO_39', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 kho tài liệu', [VP('tràn ngang kho', '390×844')]);
G('LMKHO Kho tài liệu › [CL] Mặc định/control');
C('LMKHO_40', 'P1', 'CL', 'Positive', 'Sau case dọn tài liệu QA-AUTOTEST', [
  'Tạo «{N}» => Có dòng',
  'Dọn «{N}»; tìm lại => 0 dòng hoặc CLEANUP_FAILED',
], { don: 'tài liệu kho' });

S('LMHLT', 'LM - Học liệu tỉnh TT live');
G('LMHLT Học liệu tỉnh phía TT › [EP] Happy');
const HLT = '/admin/elearning/province-materials';
C('LMHLT_01', 'P0', 'EP', 'Happy path', 'Mở học liệu tỉnh TT, câu chưa có lớp và 3 KPI', [
  `${MO(HLT, 'Học liệu')}`,
  'Đọc câu => «Trung tâm chưa có lớp để gắn…» hoặc chép live',
  'Đọc 3 KPI => Chép; 0 khi Sở chưa phát hành, không chấm lỗi Sở',
]);
G('LMHLT Học liệu tỉnh phía TT › [CL] Mặc định/control');
C('LMHLT_02', 'P1', 'CL', 'Positive', 'Tab Đã gắn với lớp (0)', [
  'Bấm tab «Đã gắn với lớp» => Tab mở; số (0) hoặc chép live',
]);
C('LMHLT_03', 'P1', 'EP', 'Positive', 'Tìm tên học liệu tỉnh', [
  `Mở ${HLT}; tìm tên học liệu đang hiện trên lưới nếu có dòng => 0 học liệu Sở chưa phát hành: ghi nhận câu rỗng; có dòng: lưới còn dòng khớp tên đang hiện; không dùng «xyz…»`,
]);
C('LMHLT_04', 'P1', 'CL', 'Positive', 'Lọc lĩnh vực học liệu tỉnh TT', [
  'Đổi lĩnh vực => Lưới cập nhật',
]);
C('LMHLT_05', 'P1', 'CL', 'Positive', 'Lọc chủ đề học liệu tỉnh TT', [
  'Đổi chủ đề => Lưới cập nhật',
]);
C('LMHLT_06', 'P1', 'CL', 'Positive', 'Lọc ngôn ngữ học liệu tỉnh TT', [
  'Đổi ngôn ngữ => Lưới cập nhật',
]);
G('LMHLT Học liệu tỉnh phía TT › [EG] Negative');
C('LMHLT_07', 'P1', 'EP', 'Negative', 'Tìm học liệu không có trên kho tỉnh', [
  'Tìm «khong-co-hoc-lieu-qa» => 0 dòng',
]);
G('LMHLT Học liệu tỉnh phía TT › [CL] Mặc định/control');
C('LMHLT_08', 'P1', 'CL', 'Positive', 'Cột học liệu tỉnh TT đủ 4 cột', [
  `Mở ${HLT}; đọc cột => Chép cột của màn học liệu tỉnh phía TT; probe ghi 4 cột`,
]);
C('LMHLT_09', 'P1', 'CL', 'Positive', 'Câu Sở chưa phát hành học liệu', [
  'Đọc câu rỗng => «Sở chưa phát hành…» hoặc chép live',
]);
C('LMHLT_10', 'P1', 'ST', 'State transition', 'Tạo lớp QA rồi câu chưa có lớp đổi — ghi nhận', [
  'Tạo lớp «{N}» nếu được => Có lớp hoặc Blocked',
  `Mở ${HLT} => Câu «chưa có lớp» đổi hoặc vẫn còn; chép`,
], { don: 'lớp rồi chương trình' });
G('LMHLT Học liệu tỉnh phía TT › [EG] Negative');
C('LMHLT_11', 'P1', 'EG', 'Negative', 'Gắn học liệu khi Sở chưa phát hành — không gắn được', [
  'Thử gắn khi lưới 0 học liệu phát hành => Không gắn được; chép',
]);
G('LMHLT Học liệu tỉnh phía TT › [AUTHZ] Chưa đăng nhập');
C('LMHLT_12', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /province-materials', [AUTH(HLT)]);
G('LMHLT Học liệu tỉnh phía TT › [CL] Viewport');
C('LMHLT_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 học liệu tỉnh TT', [VP('ô tìm dùng được', '1366×768')]);
C('LMHLT_14', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 học liệu tỉnh TT', [VP('tràn ngang học liệu TT', '390×844')]);
G('LMHLT Học liệu tỉnh phía TT › [CL] Mặc định/control');
C('LMHLT_15', 'P2', 'DT', 'Combination', 'Kết hợp 2 lọc học liệu tỉnh TT', [
  'Chọn lĩnh vực và ngôn ngữ => Dòng thỏa cả hai hoặc 0 dòng',
]);
C('LMHLT_16', 'P1', 'CL', 'Positive', 'Không chấm 0 học liệu là lỗi Sở', [
  'Đọc KPI 0 => Ghi nhận môi trường; không Failed vì Sở chưa phát hành',
]);
