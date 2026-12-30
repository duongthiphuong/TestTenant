// Nửa đầu L1 phần 2 — 139 case. LMDK … LMDT
import { make, PEND, DO, EG_LUU, EG_NGAY, EG_BAT_BUOC } from './_lib.mjs';

const { CASES, SHEETS, S, G, C } = make();
export { CASES, SHEETS };

const AUTH = (url) => `Đăng xuất; mở https://elearning-dongkinh.ddns.net${url} => Về trang đăng nhập; không thấy dữ liệu màn`;
const VP = (man, px) => `Đặt cửa sổ ${px}; mở lại màn => ${DO(man)}`;

S('LMDK', 'LM - Đăng ký học live');
G('LMDK Đăng ký học › [EP] Tab và lưới');
C('LMDK_01', 'P0', 'EP', 'Happy path', 'Mở đăng ký học, đọc 5 tab và cột live', [
  'Mở /admin/elearning/enrollments => Tiêu đề «Đăng ký học»',
  'Đọc tab => Chờ duyệt, Danh sách chờ, Đã xếp lớp, Từ chối, Tất cả',
  'Đọc cột => Người đăng ký, Lớp học, Nguồn, Gửi lúc, Trạng thái',
]);
C('LMDK_02', 'P1', 'EP', 'Positive', 'Tab Chờ duyệt lọc đúng trạng thái live', [
  'Mở enrollments; bấm tab «Chờ duyệt» => Lưới chỉ yêu cầu chờ duyệt, hoặc 0 dòng với câu rỗng; không 5xx',
]);
C('LMDK_03', 'P1', 'EP', 'Positive', 'Tab Danh sách chờ', [
  'Bấm tab «Danh sách chờ» => Lưới đổi theo tab; 0 dòng hoặc đúng trạng thái chờ; không 5xx',
]);
C('LMDK_04', 'P1', 'EP', 'Positive', 'Tab Đã xếp lớp', [
  'Bấm tab «Đã xếp lớp» => Lưới đổi theo tab; không 5xx',
]);
C('LMDK_05', 'P1', 'EP', 'Positive', 'Đăng ký học: Tab Từ chối', [
  'Bấm tab «Từ chối» => Lưới đổi theo tab; không 5xx',
]);
C('LMDK_06', 'P1', 'EP', 'Positive', 'Tab Tất cả', [
  'Bấm tab «Tất cả» => Lưới hiện mọi trạng thái trong phạm vi tài khoản; không 5xx',
]);
C('LMDK_07', 'P1', 'CL', 'Positive', 'Lọc lớp mặc định Tất cả lớp', [
  'Đọc «Lọc theo lớp» => Mặc định «Tất cả lớp» hoặc chép giá trị live',
]);
C('LMDK_08', 'P1', 'EP', 'Positive', 'Lọc một lớp QA-AUTOTEST vừa tạo', [
  'Tạo lớp «{N}» nếu tạo được, hoặc Blocked banner điểm => Có lớp hoặc Blocked',
  'Mở enrollments; lọc theo lớp «{N}» => Lưới 0 dòng vì chưa có yêu cầu, hoặc chỉ yêu cầu của lớp đó; không hiện lớp khác',
], { don: 'lớp rồi chương trình' });
C('LMDK_09', 'P2', 'DT', 'Combination', 'Tab Chờ duyệt kết hợp lọc lớp QA-AUTOTEST', [
  'Tạo lớp «{N}» nếu được => Có lớp hoặc Blocked',
  'Tab Chờ duyệt + lọc lớp «{N}» => Dòng còn lại thỏa cả hai điều kiện, hoặc 0 dòng',
], { don: 'lớp rồi chương trình' });
C('LMDK_10', 'P1', 'CL', 'Positive', 'Câu rỗng «Không có yêu cầu phù hợp bộ lọc.»', [
  'Mở enrollments khi bộ lọc không ra dòng => Hiện «Không có yêu cầu phù hợp bộ lọc.» hoặc chép câu live nếu lưới đã có dòng',
]);
C('LMDK_11', 'P0', 'EP', 'Happy path', 'Dân tự đăng ký lớp QA-AUTOTEST trên portal; cán bộ thấy yêu cầu trên tab live', [
  'Tạo lớp «{N}» mở đăng ký nếu UI cho => Có lớp hoặc Blocked',
  'Đăng nhập alias DAN_A trên portal Đông Kinh; gửi đăng ký lớp «{N}» => Gửi được hoặc Blocked vì thiếu TK dân / lớp chưa mở đăng ký (Q-EL-01)',
  'Đăng nhập admin_dongkinh; mở enrollments tab Chờ duyệt hoặc Tất cả => Thấy yêu cầu lớp «{N}»; nếu có nút duyệt thì duyệt và chép trạng thái mới; không có nút thì ghi nhận',
], { don: 'yêu cầu đăng ký rồi lớp rồi chương trình', pre: ['Có alias DAN_A; thiếu → Blocked (Q-EL-01)'] });
C('LMDK_12', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /enrollments', [AUTH('/admin/elearning/enrollments')]);
C('LMDK_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 đăng ký học', [VP('tab và lưới dùng được', '1366×768')]);
C('LMDK_14', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 đăng ký học', [VP('tràn ngang', '390×844')]);

S('LMDD', 'LM - Điểm danh live');
G('LMDD Điểm danh › [EP] Lưới ngày');
C('LMDD_01', 'P0', 'EP', 'Happy path', 'Mở điểm danh hôm nay, đọc cột live', [
  'Mở /admin/elearning/attendance => Tiêu đề «Điểm danh»',
  'Đọc cột => Giờ, Lớp học, Điểm học; có «Hôm trước» và «Hôm sau»',
]);
C('LMDD_02', 'P1', 'EP', 'Positive', 'Hôm trước đổi ngày đang xem', [
  'Đọc ngày trên ô Ngày học => Ghi ngày D',
  'Bấm «Hôm trước» => Ô ngày là D trừ 1 ngày',
]);
C('LMDD_03', 'P1', 'EP', 'Positive', 'Hôm sau về lại hoặc sang ngày sau', [
  'Bấm «Hôm trước» rồi «Hôm sau» => Ô ngày trở về ngày trước khi bấm Hôm trước',
  'Từ hôm nay bấm «Hôm sau» => Ô ngày là ngày mai',
]);
C('LMDD_04', 'P1', 'CL', 'Positive', 'Ô Ngày học mặc định là hôm nay', [
  'Mở attendance => Ô Ngày học = ngày chạy case, dạng dd/mm/yyyy; chép giá trị',
]);
C('LMDD_05', 'P1', 'CL', 'Positive', 'Chọn ngày điểm danh trên lịch', [
  'Mở lịch Ngày học, chọn ngày mai => Ô hiện đúng ngày mai',
]);
C('LMDD_06', 'P1', 'EG', 'Validation', 'Gõ ngày điểm danh sai định dạng 12/25/2026', [
  `Gõ «12/25/2026» vào Ngày học => ${EG_NGAY}`,
]);
C('LMDD_07', 'P1', 'EG', 'Validation', 'Gõ ngày điểm danh 32/04/2027', [
  `Gõ «32/04/2027» vào Ngày học => ${EG_NGAY}`,
]);
C('LMDD_08', 'P1', 'CL', 'Positive', 'Lọc điểm mặc định Tất cả điểm học', [
  'Đọc lọc điểm => «Tất cả điểm học» hoặc chép live',
]);
C('LMDD_09', 'P1', 'CL', 'Positive', 'Đổi lọc điểm học', [
  'Mở list lọc điểm; đổi giá trị nếu list có => Lưới cập nhật, không 5xx; 0 điểm thì chép list rỗng',
]);
C('LMDD_10', 'P1', 'CL', 'Positive', 'Ngày không có buổi hiện câu rỗng live', [
  'Chọn một ngày chắc không có buổi QA => «Không có buổi học nào trong ngày.» hoặc chép câu live nếu có buổi sẵn — không dùng buổi mẫu làm oracle',
]);
C('LMDD_11', 'P0', 'EP', 'Happy path', 'Buổi QA-AUTOTEST hôm nay hiện đúng giờ và lớp', [
  'Tạo lớp «{N}» và 1 buổi hôm nay nếu UI cho => Có buổi hoặc Blocked',
  'Mở attendance ngày hôm nay => Dòng hiện đúng tên lớp «{N}» và giờ buổi; không tick điểm danh (DD_01)',
], { don: 'buổi rồi lớp rồi chương trình' });
C('LMDD_12', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /attendance', [AUTH('/admin/elearning/attendance')]);
C('LMDD_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 điểm danh', [VP('nút Hôm trước bấm được', '1366×768')]);
C('LMDD_14', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 điểm danh', [VP('tràn ngang', '390×844')]);

S('LMSL', 'LM - Sổ lớp live');
G('LMSL Sổ lớp › [EP] Chọn lớp và mẫu');
C('LMSL_01', 'P0', 'EP', 'Happy path', 'Mở sổ khi chưa chọn lớp thì không hiện nội dung sổ', [
  'Mở /admin/elearning/books => Tiêu đề «Sổ lớp và điểm danh»; khối «Chọn lớp và mẫu sổ»',
  'Chưa chọn lớp => Không hiện nội dung sổ đã điền; chép «Sổ theo dõi lớp» / «Chọn lớp học»',
]);
C('LMSL_02', 'P2', 'EP', 'Positive', 'Tìm tên lớp để trống', [
  'Để trống «Tìm tên lớp» => Danh sách lớp không bị lọc thêm',
]);
C('LMSL_03', 'P1', 'EP', 'Negative', 'Tìm tên lớp không tồn tại', [
  'Tìm «xyz123khongtontai» => 0 lớp khớp; không 5xx',
]);
C('LMSL_04', 'P0', 'EP', 'Happy path', 'Tạo lớp QA-AUTOTEST, tìm thấy, chọn lớp', [
  'Tạo lớp «{N}» nếu được => Có lớp hoặc Blocked',
  'Mở books; tìm «{N}»; chọn lớp => Ô lớp hiện «{N}»',
], { don: 'lớp rồi chương trình' });
C('LMSL_05', 'P1', 'CL', 'Positive', 'Mở danh sách Mẫu sổ, chép các mẫu live', [
  'Chọn lớp nếu cần rồi mở «Mẫu sổ» => Chép đủ tên mẫu live; không bịa mẫu',
]);
C('LMSL_06', 'P1', 'EP', 'Happy path', 'Chọn một mẫu sổ thì sổ hiện hoặc câu live', [
  'Tạo/chọn lớp «{N}»; chọn một mẫu sổ => Sổ hiện nội dung hoặc câu live nếu lớp chưa có buổi; chép nguyên văn',
], { don: 'lớp rồi chương trình' });
C('LMSL_07', 'P2', 'CL', 'Positive', 'Đổi mẫu sổ', [
  'Chọn lớp «{N}» nếu có; đổi sang mẫu khác nếu list ≥2 => Nội dung/khối sổ đổi theo mẫu; list 1 mẫu thì ghi nhận',
], { don: 'lớp rồi chương trình' });
C('LMSL_08', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /books', [AUTH('/admin/elearning/books')]);
C('LMSL_09', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 sổ lớp', [VP('ô Tìm tên lớp dùng được', '1366×768')]);
C('LMSL_10', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 sổ lớp', [VP('tràn ngang', '390×844')]);

S('LMKSL', 'LM - Khóa số liệu live');
G('LMKSL Khóa số liệu › [EP] KPI và tab');
C('LMKSL_01', 'P0', 'EP', 'Happy path', 'Mở khóa số liệu, đọc 3 KPI live', [
  'Mở /admin/elearning/data-locks => Tiêu đề «Khóa số liệu»',
  'Đọc KPI => CHỜ KHÓA SỐ LIỆU, QUÁ HẠN KHÓA, ĐÃ KHÓA; nếu 0 lớp thì ba số đều 0 — không dùng lớp mẫu làm oracle',
]);
C('LMKSL_02', 'P1', 'EP', 'Positive', 'Tab Chờ khóa và câu rỗng live', [
  'Bấm «Chờ khóa» => Nếu 0 lớp: «Không có lớp chờ khóa. Lớp sẽ hiện ở đây sau khi kết thúc.»',
]);
C('LMKSL_03', 'P1', 'EP', 'Positive', 'Tab Đã khóa', [
  'Bấm «Đã khóa» => Lưới lớp đã khóa hoặc câu rỗng live; không 5xx',
]);
C('LMKSL_04', 'P2', 'CL', 'Positive', 'Đọc nhãn QUÁ HẠN KHÓA và «trên trang này»', [
  'Đọc khối QUÁ HẠN KHÓA => Chép nhãn phụ «trên trang này» hoặc nguyên văn live',
]);
C('LMKSL_05', 'P1', 'CL', 'Positive', 'Lưới khóa số liệu đủ 3 cột', [
  'Đọc cột => Lớp học, Giáo viên, Trạng thái',
]);
C('LMKSL_06', 'P0', 'EP', 'Happy path', 'Lớp QA-AUTOTEST đã kết thúc hiện tab Chờ khóa', [
  'Tạo lớp «{N}» ngày kết thúc đã qua nếu UI cho, hoặc kết thúc lớp nếu có nút => Lớp kết thúc hoặc Blocked',
  'Mở data-locks tab Chờ khóa => Thấy «{N}» hoặc Blocked nếu chưa kết thúc được; không bấm khóa (KSL_01)',
], { don: 'lớp rồi chương trình' });
C('LMKSL_07', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /data-locks', [AUTH('/admin/elearning/data-locks')]);
C('LMKSL_08', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 khóa số liệu', [VP('tab Chờ khóa bấm được', '1366×768')]);
C('LMKSL_09', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 khóa số liệu', [VP('tràn ngang', '390×844')]);

S('LMHV', 'LM - Hồ sơ học viên live');
G('LMHV Hồ sơ học viên › [EP] Danh sách');
C('LMHV_01', 'P0', 'EP', 'Happy path', 'Mở hồ sơ học viên, đọc câu live và 2 nút', [
  'Mở /admin/elearning/learners => Tiêu đề «Hồ sơ học viên»',
  'Đọc câu => Chứa «Hồ sơ mới được tạo khi ghi danh vào lớp hoặc khi Trung tâm xác nhận hồ sơ người dân tự đăng ký»',
  'Đọc nút => Có «Hồ sơ tự đăng ký» và «Gộp hồ sơ trùng»',
]);
C('LMHV_02', 'P1', 'CL', 'Positive', 'Lưới rỗng hiện «Chưa có hồ sơ học viên.»', [
  'Khi 0 hồ sơ => «Chưa có hồ sơ học viên.»; nếu đã có hồ sơ thì ghi số dòng, không lấy làm oracle',
]);
C('LMHV_03', 'P2', 'EP', 'Positive', 'Tìm họ tên để trống', [
  'Để trống «Tìm theo họ tên» => Lưới không lọc thêm',
]);
C('LMHV_04', 'P1', 'EP', 'Negative', 'Hồ sơ học viên: Tìm họ tên không có', [
  'Tìm «xyz123khongtontai» => 0 dòng',
]);
C('LMHV_05', 'P2', 'EP', 'Positive', 'Tìm họ tên có dấu', [
  'Tìm «Nguyễn» => Không 5xx; chép số dòng, không kết luận hồ sơ mẫu',
]);
C('LMHV_06', 'P1', 'CL', 'Positive', 'Lọc thôn mặc định Tất cả thôn rồi đổi', [
  'Đọc lọc thôn => «Tất cả thôn»',
  'Đổi một thôn nếu list có => Lưới cập nhật, không 5xx',
]);
C('LMHV_07', 'P2', 'DT', 'Combination', 'Tìm họ tên học viên kết hợp lọc thôn', [
  'Tìm «xyz123khongtontai» và chọn một thôn => 0 dòng, không 5xx',
]);
C('LMHV_08', 'P1', 'CL', 'Positive', 'Lưới hồ sơ đủ 2 cột live', [
  'Đọc cột => Họ và tên, Thôn cư trú',
]);
C('LMHV_09', 'P0', 'EP', 'Happy path', 'Bấm Hồ sơ tự đăng ký mở đúng URL', [
  'Bấm «Hồ sơ tự đăng ký» => URL chứa /learner-registrations; tiêu đề «Hồ sơ tự đăng ký»',
]);
C('LMHV_10', 'P1', 'EP', 'Positive', 'Bấm Gộp hồ sơ trùng mở được, không gộp dữ liệu mẫu', [
  'Bấm «Gộp hồ sơ trùng» => Màn hoặc hộp gộp mở, không 5xx; không xác nhận gộp hồ sơ có sẵn',
]);
C('LMHV_11', 'P1', 'CL', 'Positive', 'Không có nút Thêm học viên trên list live', [
  'Tìm nút Thêm học viên / Tạo hồ sơ => Không có trên probe 24/12; nếu đã có thì chép nhãn, không bịa CRUD',
]);
C('LMHV_12', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /learners', [AUTH('/admin/elearning/learners')]);
C('LMHV_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 hồ sơ học viên', [VP('ô tìm dùng được', '1366×768')]);
C('LMHV_14', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 hồ sơ học viên', [VP('tràn ngang', '390×844')]);

S('LMTDK', 'LM - Hồ sơ tự đăng ký live');
G('LMTDK Hồ sơ tự đăng ký › [EP] Tab tìm');
C('LMTDK_01', 'P0', 'EP', 'Happy path', 'Mở hồ sơ tự đăng ký, đọc câu live', [
  'Mở /admin/elearning/learner-registrations => Tiêu đề «Hồ sơ tự đăng ký»',
  'Đọc câu => Chứa «Hồ sơ được xác nhận mới dùng để ghi danh vào lớp.»',
]);
C('LMTDK_02', 'P1', 'EP', 'Positive', 'Tab Chờ xác nhận (0) khi lưới trống', [
  'Bấm «Chờ xác nhận» => Tab hiện; số trong ngoặc đọc lúc chạy; 0 dòng thì «Không có hồ sơ ở trạng thái này.»',
]);
C('LMTDK_03', 'P1', 'EP', 'Positive', 'Tab Đã xác nhận', [
  'Bấm «Đã xác nhận» => Lưới đúng tab; 0 dòng hoặc câu rỗng; không 5xx',
]);
C('LMTDK_04', 'P1', 'EP', 'Positive', 'Hồ sơ tự đăng ký: Tab Từ chối', [
  'Bấm «Từ chối» => Lưới đúng tab; không 5xx',
]);
C('LMTDK_05', 'P2', 'EP', 'Positive', 'Tìm họ tên hoặc SĐT để trống', [
  'Để trống ô tìm => Lưới không lọc thêm',
]);
C('LMTDK_06', 'P1', 'EP', 'Negative', 'Hồ sơ tự đăng ký: Tìm họ tên không có', [
  'Tìm «xyz123khongtontai» => 0 dòng',
]);
C('LMTDK_07', 'P1', 'EP', 'Negative', 'Tìm SĐT không có 0900000000', [
  'Tìm «0900000000» => 0 dòng',
]);
C('LMTDK_08', 'P2', 'EP', 'Positive', 'Tìm có dấu', [
  'Tìm «Nguyễn» => Không 5xx; chép số dòng',
]);
C('LMTDK_09', 'P1', 'CL', 'Positive', 'Lưới tự đăng ký đủ 5 cột', [
  'Đọc cột => Người đăng ký, Thôn cư trú, Điện thoại, Ngày đăng ký, Trạng thái',
]);
C('LMTDK_10', 'P1', 'CL', 'Positive', 'Câu rỗng live khi tab không có hồ sơ', [
  'Khi tab đang chọn 0 dòng => «Không có hồ sơ ở trạng thái này.»',
]);
C('LMTDK_11', 'P0', 'EP', 'Happy path', 'Dân tự đăng ký hồ sơ QA-AUTOTEST trên portal thì hiện tab Chờ', [
  'Đăng nhập DAN_A trên portal; tạo hồ sơ họ tên «{N}» => Gửi được hoặc Blocked thiếu TK / không có lối tự đăng ký',
  'Đăng nhập admin_dongkinh; mở learner-registrations tab Chờ xác nhận => Thấy «{N}»',
], { don: 'hồ sơ tự đăng ký', pre: ['Có alias DAN_A; thiếu → Blocked (Q-EL-01)'] });
C('LMTDK_12', 'P0', 'ST', 'State transition', 'Xác nhận hồ sơ QA-AUTOTEST sang Đã xác nhận', [
  'Đăng nhập DAN_A trên portal; tạo hồ sơ họ tên «{N}» => Gửi được hoặc Blocked thiếu DAN_A',
  'Đăng nhập admin_dongkinh; mở learner-registrations tab Chờ xác nhận => Thấy «{N}» hoặc Blocked',
  `Mở dòng «{N}», tìm nút xác nhận => ${PEND('nút xác nhận live', 'Nếu có nút: xác nhận; hồ sơ sang tab Đã xác nhận. Nếu không có nút: chép UI, không Failed')}`,
], { don: 'hồ sơ tự đăng ký', pre: ['Có alias DAN_A; thiếu → Blocked'] });
C('LMTDK_13', 'P1', 'ST', 'State transition', 'Từ chối một hồ sơ QA-AUTOTEST khác', [
  'Tạo hồ sơ «{N} TC» chờ xác nhận => Có dòng hoặc Blocked',
  `Từ chối hồ sơ «{N} TC» => ${PEND('nút từ chối live', 'Nếu có nút: hồ sơ sang tab Từ chối. Nếu không: chép UI')}`,
], { don: 'hồ sơ tự đăng ký', pre: ['Có alias DAN_A; thiếu → Blocked'] });
C('LMTDK_14', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở learner-registrations', [AUTH('/admin/elearning/learner-registrations')]);
C('LMTDK_15', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 hồ sơ tự đăng ký', [VP('tab Chờ xác nhận bấm được', '1366×768')]);
C('LMTDK_16', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 hồ sơ tự đăng ký', [VP('tràn ngang', '390×844')]);

S('LMCN', 'LM - Giấy chứng nhận live');
G('LMCN Giấy chứng nhận › [EP] KPI lưới');
C('LMCN_01', 'P0', 'EP', 'Happy path', 'Mở giấy chứng nhận, đọc 4 KPI live', [
  'Mở /admin/elearning/certificates => Tiêu đề «Giấy chứng nhận»',
  'Đọc KPI => ĐÃ CẤP NĂM NAY, CHỜ CẤP, ĐÃ THU HỒI, LỚP ĐÃ KHÓA; 0 lớp khóa thì các số 0 — không lấy số mẫu',
]);
C('LMCN_02', 'P1', 'CL', 'Positive', 'Câu chỉ lớp đã khóa số liệu mới cấp được giấy', [
  'Đọc câu trên lưới => Chứa «chỉ lớp đã khóa số liệu mới cấp được giấy chứng nhận»',
]);
C('LMCN_03', 'P1', 'CL', 'Positive', 'Lưới rỗng và «0 lớp đã khóa»', [
  'Khi chưa có lớp khóa => «Chưa có lớp đã khóa. Lớp sẽ hiện ở đây sau khi Giám đốc rà soát và khóa số liệu.» và «0 lớp đã khóa»',
]);
C('LMCN_04', 'P1', 'CL', 'Positive', 'Lưới giấy đủ 5 cột', [
  'Đọc cột => Lớp học, Thời gian, Học viên, Đủ điều kiện, Đã cấp',
]);
C('LMCN_05', 'P0', 'EP', 'Negative', 'Không có lớp khóa thì không cấp được giấy', [
  'Khi 0 lớp đã khóa: tìm nút cấp trên list => Không có nút cấp hoặc nút chặn; không cấp giấy',
]);
C('LMCN_06', 'P0', 'EP', 'Negative', 'Lớp QA đã kết thúc chưa khóa không hiện / không cấp', [
  'Tạo lớp «{N}» đã kết thúc chưa khóa nếu được => Có lớp hoặc Blocked',
  'Mở certificates => Không thấy «{N}» trên lưới lớp đã khóa; không cấp được',
], { don: 'lớp rồi chương trình' });
C('LMCN_07', 'P0', 'EP', 'Happy path', 'Lớp QA-AUTOTEST đã khóa hiện trên lưới giấy', [
  'Tạo lớp «{N}», kết thúc và khóa số liệu nếu quy trình cho phép => Khóa được hoặc Blocked thiếu bước',
  'Mở certificates => Thấy dòng «{N}»; không bấm cấp giấy (TTKQ)',
], { don: 'lớp rồi chương trình' });
C('LMCN_08', 'P1', 'CL', 'Positive', 'Đọc Đủ điều kiện và Đã cấp trên dòng lớp QA — ghi số', [
  'Tạo lớp «{N}», kết thúc và khóa số liệu nếu quy trình cho phép => Khóa được hoặc Blocked thiếu bước',
  'Mở certificates; đọc hai cột Đủ điều kiện và Đã cấp trên dòng «{N}» => Chép số đo hai cột; không bịa công thức đủ điều kiện; không bấm cấp giấy (TTKQ)',
], { don: 'lớp rồi chương trình' });
C('LMCN_09', 'P2', 'CL', 'Positive', 'Breadcrumb Tổ chức lớp / Giấy chứng nhận', [
  'Đọc breadcrumb => Có «Tổ chức lớp» và «Giấy chứng nhận»',
]);
C('LMCN_10', 'P1', 'CL', 'Positive', 'KPI lớp đã khóa khớp số dòng lưới', [
  'Đếm dòng lưới và đọc KPI LỚP ĐÃ KHÓA => Hai số khớp; lệch thì ghi số đo, không Failed công thức chưa chốt',
]);
C('LMCN_11', 'P2', 'CL', 'Positive', 'Năm học chưa cấu hình: KPI năm nay — ghi nhận', [
  'Đọc KPI ĐÃ CẤP NĂM NAY khi tenant chưa cấu hình năm học => Chép số và câu live; không Failed vì thiếu năm học',
]);
C('LMCN_12', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /certificates', [AUTH('/admin/elearning/certificates')]);
C('LMCN_13', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 giấy chứng nhận', [VP('KPI đọc được', '1366×768')]);
C('LMCN_14', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 giấy chứng nhận', [VP('tràn ngang', '390×844')]);

S('LMDT', 'LM - Đơn vị phối hợp live');
G('LMDT Đơn vị phối hợp › [EP] Happy path');
const FORM_DT = 'Bấm «Thêm đơn vị»';
C('LMDT_01', 'P0', 'EP', 'Happy path', 'Mở đơn vị phối hợp, đọc KPI tab cột live', [
  'Mở /admin/elearning/partners => Tiêu đề «Đơn vị phối hợp»',
  'Đọc KPI => ĐƠN VỊ PHỐI HỢP, ĐANG PHỐI HỢP, ĐỀ XUẤT CHỜ QUYẾT ĐỊNH, LỚP ĐÃ MỞ TỪ ĐỀ XUẤT',
  'Đọc tab và cột => Tab Đơn vị / Đề xuất mở lớp; cột Đơn vị, Liên hệ, Đề xuất, Lớp đã mở, Trạng thái',
]);
C('LMDT_02', 'P0', 'EP', 'Happy path', 'Mở form Thêm đơn vị, đủ nhãn live', [
  `${FORM_DT} => Form có «Tên đơn vị», «Loại đơn vị», «Người liên hệ (Tùy chọn)», «Điện thoại (Tùy chọn)», «Email (Tùy chọn)», «Ghi chú (Tùy chọn)», checkbox «Đang phối hợp…»`,
]);
C('LMDT_03', 'P0', 'EP', 'Happy path', 'Thêm đơn vị chỉ đủ 2 ô bắt buộc, tùy chọn trống', [
  `${FORM_DT}; tên «{N}»; chọn một loại live; để trống liên hệ/ĐT/email/ghi chú; lưu => Lưới có «{N}»`,
], { don: 'đơn vị phối hợp' });
C('LMDT_04', 'P0', 'EP', 'Happy path', 'Thêm đơn vị đủ cả ô tùy chọn', [
  `${FORM_DT} => Form mở`,
  'Nhập tên «{N}» => Ô tên nhận «{N}»',
  'Chọn loại live => Ô loại hiện giá trị đã chọn',
  'Nhập liên hệ «Nguyễn Văn A», ĐT 0912345678, email «qa.autotest@example.invalid», ghi chú «Ghi chú {N}» => Các ô nhận giá trị',
  'Bấm lưu => Lưới có «{N}»',
], { don: 'đơn vị phối hợp' });
C('LMDT_05', 'P0', 'EP', 'Happy path', 'Mở lại đơn vị vừa tạo, đúng từng ô', [
  `${FORM_DT}; tên «{N}»; loại live; liên hệ «Nguyễn Văn A»; ĐT 0912345678; email «qa.autotest@example.invalid»; ghi chú «Ghi chú {N}»; lưu => Có «{N}»`,
  'Mở lại đơn vị => Tên, loại, liên hệ, ĐT, email, ghi chú khớp lúc nhập',
], { don: 'đơn vị phối hợp' });
C('LMDT_06', 'P1', 'EP', 'Positive', 'Tab Đề xuất mở lớp khi 0 đề xuất', [
  'Bấm «Đề xuất mở lớp» => Tab mở; 0 đề xuất hoặc câu rỗng live; không 5xx',
]);

G('LMDT Đơn vị phối hợp › [EP] Tìm lọc');
C('LMDT_07', 'P2', 'EP', 'Positive', 'Tìm tên đơn vị để trống', [
  'Để trống «Tìm theo tên đơn vị» => Lưới không lọc thêm',
]);
C('LMDT_08', 'P0', 'EP', 'Happy path', 'Tìm đúng tên đơn vị vừa tạo', [
  'Tạo «{N}» => Có đơn vị',
  'Tìm «{N}» => 1 dòng đúng tên',
], { don: 'đơn vị phối hợp' });
C('LMDT_09', 'P1', 'EP', 'Negative', 'Tìm đơn vị không có', [
  'Tìm «xyz123khongtontai» => 0 dòng; câu rỗng live hoặc 0 dòng',
]);
C('LMDT_10', 'P2', 'EP', 'Positive', 'Tìm tên đơn vị có dấu', [
  'Tạo «{N} Hội Đông Kinh» => Có',
  'Tìm «Đông Kinh» => Thấy «{N} Hội Đông Kinh»',
], { don: 'đơn vị phối hợp' });
C('LMDT_11', 'P1', 'CL', 'Positive', 'Lọc loại mặc định Mọi loại đơn vị rồi đổi', [
  'Đọc lọc loại => «Mọi loại đơn vị»',
  'Đổi một loại nếu list có => Lưới cập nhật, không 5xx',
]);
C('LMDT_12', 'P2', 'DT', 'Combination', 'Tìm tên kết hợp lọc loại', [
  'Tìm «xyz123khongtontai» và chọn một loại => 0 dòng, không 5xx',
]);
C('LMDT_13', 'P1', 'ST', 'State transition', 'KPI tăng 1 sau khi thêm đơn vị QA-AUTOTEST', [
  'Đọc KPI ĐƠN VỊ PHỐI HỢP => Ghi N',
  'Thêm «{N}» chỉ 2 ô * => Lưới có «{N}»',
  'Tải lại => KPI = N+1',
], { don: 'đơn vị phối hợp' });

G('LMDT Đơn vị phối hợp › [CL] Tên đơn vị');
C('LMDT_14', 'P1', 'CL', 'Positive', 'Tên đơn vị mặc định trống có *', [
  `${FORM_DT} => Ô Tên đơn vị trống, nhãn có *`,
]);
C('LMDT_15', 'P0', 'EG', 'Validation', 'Bỏ trống tên đơn vị thì không lưu', [
  `${FORM_DT}; để trống tên, chọn loại; lưu => ${EG_BAT_BUOC}`,
], { don: 'đơn vị phối hợp' });
C('LMDT_16', 'P1', 'EG', 'Validation', 'Tên đơn vị chỉ khoảng trắng', [
  `${FORM_DT}; tên ba dấu cách; chọn loại; lưu => ${EG_BAT_BUOC}`,
], { don: 'đơn vị phối hợp' });
C('LMDT_17', 'P2', 'EP', 'Positive', 'Tên đơn vị khoảng trắng đầu cuối — ghi nhận trim', [
  `${FORM_DT}; tên «  {N}  »; chọn loại; lưu => Ghi nhận tên trên lưới còn khoảng trắng hay đã cắt`,
], { don: 'đơn vị phối hợp' });
C('LMDT_18', 'P2', 'EP', 'Positive', 'Tên đơn vị ký tự đặc biệt', [
  `${FORM_DT}; tên «{N} @#»; loại; lưu => Nếu lưu: hiện đúng dạng chữ`,
], { don: 'đơn vị phối hợp' });
C('LMDT_19', 'P2', 'EP', 'Positive', 'Tên đơn vị chứa emoji', [
  `${FORM_DT}; tên «{N} 📘»; loại; lưu => Ghi nhận lưu hay chặn`,
], { don: 'đơn vị phối hợp' });
C('LMDT_20', 'P2', 'CL', 'Boundary', 'Đo MAX tên đơn vị, không BVA giả', [
  `${FORM_DT}; dán 300 ký tự A vào tên => ${DO('số ký tự ô nhận')}`,
]);

G('LMDT Đơn vị phối hợp › [CL] Loại đơn vị');
C('LMDT_21', 'P1', 'CL', 'Positive', 'Loại đơn vị mặc định placeholder', [
  `${FORM_DT} => Ô Loại đơn vị chưa chọn; chép placeholder live`,
]);
C('LMDT_22', 'P1', 'CL', 'Positive', 'Mở danh sách loại, chép đủ giá trị live', [
  `${FORM_DT}; mở Loại đơn vị => Chép đủ giá trị; không bịa loại`,
]);
C('LMDT_23', 'P0', 'EP', 'Happy path', 'Chọn một loại hợp lệ, lưu đơn vị QA-AUTOTEST', [
  `${FORM_DT}; tên «{N}»; chọn loại đầu tiên trong list live; lưu => Lưới có «{N}» đúng loại đã chọn`,
], { don: 'đơn vị phối hợp' });
C('LMDT_24', 'P0', 'EG', 'Validation', 'Bỏ trống loại đơn vị thì không lưu', [
  `${FORM_DT}; tên «{N}»; bỏ loại; lưu => ${EG_BAT_BUOC}`,
], { don: 'đơn vị phối hợp' });
C('LMDT_25', 'P2', 'ST', 'Positive', 'Đổi loại rồi Hủy thì không tạo đơn vị', [
  `${FORM_DT}; tên «{N} Huy»; chọn loại; Hủy => Form đóng; tìm «{N} Huy» => 0 dòng`,
]);

G('LMDT Đơn vị phối hợp › [CL] Liên hệ ĐT Email Ghi chú');
C('LMDT_26', 'P1', 'EP', 'Positive', 'Người liên hệ trống vẫn lưu', [
  `${FORM_DT}; tên «{N}»; loại; liên hệ trống; lưu => Lưu được`,
], { don: 'đơn vị phối hợp' });
C('LMDT_27', 'P1', 'EP', 'Positive', 'Người liên hệ có dấu', [
  `${FORM_DT}; tên «{N}»; loại; liên hệ «Trần Thị Bình»; lưu => Mở lại đúng dấu`,
], { don: 'đơn vị phối hợp' });
C('LMDT_28', 'P1', 'EP', 'Positive', 'Điện thoại trống vẫn lưu', [
  `${FORM_DT}; tên «{N}»; loại; ĐT trống; lưu => Lưu được`,
], { don: 'đơn vị phối hợp' });
C('LMDT_29', 'P1', 'EP', 'Positive', 'Điện thoại 0912345678', [
  `${FORM_DT}; tên «{N}»; loại; ĐT 0912345678; lưu => Mở lại đúng số`,
], { don: 'đơn vị phối hợp' });
C('LMDT_30', 'P1', 'EG', 'Negative', 'Điện thoại chữ abc', [
  `${FORM_DT}; tên «{N}»; loại; ĐT «abc»; lưu => ${EG_LUU}`,
], { don: 'đơn vị phối hợp' });
C('LMDT_31', 'P2', 'EG', 'Negative', 'Điện thoại thiếu số — ghi nhận, không bịa độ dài', [
  `${FORM_DT}; tên «{N}»; loại; ĐT «09123»; lưu => ${PEND('độ dài ĐT', 'Chép lưu được hay báo lỗi')}`,
], { don: 'đơn vị phối hợp' });
C('LMDT_32', 'P1', 'EP', 'Positive', 'Email trống vẫn lưu', [
  `${FORM_DT}; tên «{N}»; loại; email trống; lưu => Lưu được`,
], { don: 'đơn vị phối hợp' });
C('LMDT_33', 'P1', 'EP', 'Positive', 'Email hợp lệ dạng chữ@không-phải-hộp-thư-thật', [
  `${FORM_DT}; tên «{N}»; loại; email «qa.autotest@example.invalid»; lưu => Mở lại đúng chuỗi email`,
], { don: 'đơn vị phối hợp' });
C('LMDT_34', 'P1', 'EG', 'Validation', 'Email thiếu @', [
  `${FORM_DT}; tên «{N}»; loại; email «qa.autotest.example.invalid»; lưu => ${EG_LUU}`,
], { don: 'đơn vị phối hợp' });
C('LMDT_35', 'P1', 'EG', 'Validation', 'Email thiếu miền', [
  `${FORM_DT}; tên «{N}»; loại; email «qa.autotest@»; lưu => ${EG_LUU}`,
], { don: 'đơn vị phối hợp' });
C('LMDT_36', 'P2', 'EG', 'Validation', 'Email có khoảng trắng giữa', [
  `${FORM_DT}; tên «{N}»; loại; email «qa auto@example.invalid»; lưu => ${EG_LUU}`,
], { don: 'đơn vị phối hợp' });
C('LMDT_37', 'P1', 'EP', 'Positive', 'Ghi chú trống vẫn lưu', [
  `${FORM_DT}; tên «{N}»; loại; ghi chú trống; lưu => Lưu được`,
], { don: 'đơn vị phối hợp' });
C('LMDT_38', 'P2', 'EP', 'Positive', 'Ghi chú xuống dòng', [
  `${FORM_DT}; tên «{N}»; loại; ghi chú hai dòng; lưu => Mở lại còn xuống dòng hoặc chép nếu UI gộp một dòng`,
], { don: 'đơn vị phối hợp' });
C('LMDT_39', 'P2', 'EP', 'Positive', 'Ghi chú ký tự đặc biệt', [
  `${FORM_DT}; tên «{N}»; loại; ghi chú «@#$% {N}»; lưu => Mở lại đúng dạng chữ`,
], { don: 'đơn vị phối hợp' });

G('LMDT Đơn vị phối hợp › [CL] Checkbox và nút');
C('LMDT_40', 'P1', 'CL', 'Positive', 'Checkbox Đang phối hợp mặc định — ghi nhận tick hay không', [
  `${FORM_DT} => Chép checkbox đang tick hay bỏ`,
]);
C('LMDT_41', 'P1', 'EP', 'Positive', 'Bỏ tick Đang phối hợp, lưu, lưới đúng trạng thái', [
  `${FORM_DT}; tên «{N}»; loại; bỏ tick Đang phối hợp; lưu => Lưới trạng thái không còn «đang phối hợp» hoặc chép nhãn live`,
], { don: 'đơn vị phối hợp' });
C('LMDT_42', 'P1', 'EP', 'Positive', 'Tick lại Đang phối hợp rồi lưu', [
  `${FORM_DT}; tên «{N}»; loại live; bỏ tick Đang phối hợp; lưu => Có đơn vị, trạng thái không còn đang phối hợp hoặc chép nhãn live`,
  'Mở sửa «{N}», tick lại Đang phối hợp, lưu => Trạng thái về đang phối hợp hoặc chép nhãn live',
], { don: 'đơn vị phối hợp' });
C('LMDT_43', 'P1', 'ST', 'Positive', 'Hủy form thì không tạo đơn vị', [
  `${FORM_DT}; nhập tên «{N} Huy»; loại; Hủy => Tìm «{N} Huy» => 0 dòng`,
]);
C('LMDT_44', 'P2', 'CL', 'Positive', 'Đóng form đã nhập dở — ghi nhận hỏi hay mất', [
  `${FORM_DT}; nhập «{N} Do»; bấm Đóng => Ghi nhận hỏi hay đóng luôn; tìm «{N} Do» => 0 dòng`,
]);
C('LMDT_45', 'P1', 'EG', 'Negative', 'Double-click lưu chỉ tạo một đơn vị', [
  `${FORM_DT}; tên «{N}»; loại; double-click nút lưu => Tìm «{N}» đúng 1 dòng`,
], { don: 'đơn vị phối hợp' });
C('LMDT_46', 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập mở /partners', [AUTH('/admin/elearning/partners')]);
C('LMDT_47', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 1366 đơn vị phối hợp', [VP('nút Thêm đơn vị bấm được', '1366×768')]);
C('LMDT_48', 'P2', 'CL', 'AUDIT-BU-PHU', 'Viewport 390 đơn vị phối hợp', [VP('tràn ngang', '390×844')]);

console.log('L1b', CASES.length);
