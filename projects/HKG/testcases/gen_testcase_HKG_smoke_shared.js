'use strict';
/**
 * Gen Excel TC — HKG Smoke Shared (Web + Mobile)
 * node projects/HKG/testcases/gen_testcase_HKG_smoke_shared.js
 */
const path = require('path');
const fs = require('fs');
const ExcelJS = require(path.join(process.env.TEMP || '/tmp', 'hkg-exceljs', 'node_modules', 'exceljs'));

const OUT_DIR = __dirname;
const DATE = '20260820';
const OUTPUT_PATH = path.join(OUT_DIR, `testcase_HKG_smoke_shared_${DATE}.xlsx`);

const COLS = [
  { header: 'ID', key: 'id', width: 14 },
  { header: 'Tên Test Case', key: 'caseName', width: 52 },
  { header: 'Độ ưu tiên', key: 'priority', width: 10 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 42 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 55 },
  { header: 'Kết quả Dev', key: 'resultDev', width: 12 },
  { header: 'Kết quả Stg', key: 'resultStg', width: 12 },
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_FONT = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP_TOP = { wrapText: true, vertical: 'top' };

function tc(group, id, caseName, priority, prerequisites, steps, expectedResult) {
  return { group, id, caseName, priority, prerequisites, steps, expectedResult };
}

const G01 = 'UC-01 Đăng nhập / vào hệ › [EP] Đăng nhập';
const G01b = 'UC-01 Đăng nhập / vào hệ › [EG] Quên mật khẩu OTP';
const G02 = 'UC-02 Lịch và mở phiên họp › [EP] Lịch / mở phiên';
const G02b = 'UC-02 Lịch và mở phiên họp › [CL] Mobile đổi chế độ xem';
const G02c = 'UC-02 Lịch và mở phiên họp › [EG] Phiên không được mời';
const G03a = 'UC-03 Bắt đầu phiên và điểm danh › [ST] Bắt đầu phiên';
const G03b = 'UC-03 Bắt đầu phiên và điểm danh › [EP] Điểm danh';
const G03c = 'UC-03 Bắt đầu phiên và điểm danh › [EG] Chưa xác nhận tham dự';
const G03d = 'UC-03 Bắt đầu phiên và điểm danh › [ST] Chuyển không hợp lệ';
const G04a = 'UC-04 Diễn biến và phát biểu › [EP] Đăng ký / huỷ phát biểu';
const G04b = 'UC-04 Diễn biến và phát biểu › [DT] Duyệt / từ chối';
const G04c = 'UC-04 Diễn biến và phát biểu › [EG] Lý do từ chối';
const G04d = 'UC-04 Diễn biến và phát biểu › [EP] Sự kiện biểu quyết trên feed';
const G05 = 'UC-05 Tài liệu trong phiên (smoke) › [EP] Xem tài liệu';
const G05b = 'UC-05 Tài liệu trong phiên (smoke) › [EG] Tab tài liệu mobile';
const G06 = 'UC-06 Danh sách phiếu biểu quyết › [EP]/ST] List và trạng thái';
const G07 = 'UC-07 Khởi chạy phiếu › [ST]/EG]/DT] Khởi chạy';
const G08 = 'UC-08 Thực hiện biểu quyết › [EP]/DT] Vote';
const G09 = 'UC-09 Kết thúc và công bố kết quả › [ST]/EP]/EG]';
const G10 = 'UC-10 Xem kết quả › [EP]/DT]';
const G11 = 'UC-11 Trước họp — xác nhận / báo vắng › [EP]';
const G12 = 'UC-12 Ủy quyền chặn biểu quyết › [DT]';

const PRE_ACC =
  '- Có tài khoản test theo Q-HKG-01 (alias trong account.md gitignore — QA tự tạo; không ghi mật khẩu vào kết quả)\n' +
  '- Môi trường https://qctech.ddns.net:44383/ (hoặc app mobile trỏ cùng hệ)\n' +
  '- Thiếu tài khoản → ghi Blocked, không ghi Passed';

const TEST_CASES = [
  tc(
    G01,
    'HKG_SM_01',
    '[Both] Đăng nhập thành công với email và mật khẩu hợp lệ',
    'High',
    PRE_ACC + '\n- Nền tảng: Web và Mobile',
    '1. Mở màn Đăng nhập\n2. Nhập email tài khoản hợp lệ\n3. Nhập mật khẩu đúng\n4. Nhấn Đăng nhập',
    '4. Hệ thống chuyển khỏi màn đăng nhập; người dùng thấy màn lịch/trang chủ hoặc danh sách phiên họp (không còn form đăng nhập)'
  ),
  tc(
    G01,
    'HKG_SM_02',
    '[Both] Đăng nhập thất bại khi mật khẩu sai',
    'Medium',
    PRE_ACC + '\n- Biết một email tồn tại trên hệ',
    '1. Mở màn Đăng nhập\n2. Nhập email hợp lệ\n3. Nhập mật khẩu sai (khác mật khẩu đúng)\n4. Nhấn Đăng nhập\n5. Chụp / chép nguyên văn thông báo lỗi trên UI vào evidence',
    '4. Vẫn ở màn đăng nhập; có thông báo lỗi (không vào được hệ).\n5. Evidence chứa đúng chuỗi thông báo UI lần chạy đó — không bịa chuỗi trước khi chạy.'
  ),
  tc(
    G01b,
    'HKG_SM_03',
    '[Mobile] Quên mật khẩu — nhập OTP (assert có mã; D-13 không bắt 4|6)',
    'Low',
    PRE_ACC + '\n- Nền tảng: Mobile\n- D-13: có ô/mã OTP là đủ — không chấm Fail vì độ dài 4 vs 6',
    '1. Từ Đăng nhập chọn Quên mật khẩu?\n2. Nhập email đã đăng ký\n3. Nhấn Gửi mã xác thực\n4. Quan sát màn Nhập mã xác thực (có ô/mã)',
    '3–4. Hiện luồng/ô nhập mã xác thực. Passed nếu có mã (không bắt số chữ số). Thiếu account hoặc không gửi được mã → Blocked + ảnh. Evidence ghi số ô UI thấy được.'
  ),
  tc(
    G02,
    'HKG_SM_04',
    '[Both] Xem lịch/danh sách có phiên họp mà tài khoản được mời',
    'High',
    PRE_ACC +
      '\n- Đã đăng nhập\n- Có ít nhất 1 phiên ở trạng thái Đã công bố (hoặc tương đương) mà user được mời',
    '1. Mở Trang chủ / Lịch họp / danh sách phiên\n2. Quan sát danh sách phiên',
    '2. Hiển thị ít nhất một phiên user được mời; thấy tiêu đề phiên và khung thời gian/phòng (theo UI nền tảng)'
  ),
  tc(
    G02,
    'HKG_SM_05',
    '[Both] Mở chi tiết phiên họp từ lịch',
    'High',
    PRE_ACC + '\n- Đã đăng nhập\n- Có phiên được mời trên lịch',
    '1. Tại danh sách/lịch, chọn một phiên được mời\n2. Mở chi tiết / vào phiên',
    '2. Hiển thị thông tin phiên (tiêu đề, thời gian); có lối vào tham dự hoặc màn chờ/tham dự tùy trạng thái phiên'
  ),
  tc(
    G02b,
    'HKG_SM_06',
    '[Mobile] Đổi chế độ xem lịch Tháng / Tuần / Ngày',
    'Medium',
    PRE_ACC + '\n- Đã đăng nhập app mobile\n- Có dữ liệu lịch',
    '1. Mở Trang chủ\n2. Chuyển sang xem theo Tuần\n3. Chuyển sang xem theo Ngày\n4. Chuyển lại xem theo Tháng',
    '2–4. Mỗi chế độ hiển thị đúng khung thời gian tương ứng; không crash; vẫn thấy (hoặc empty state rõ) các phiên trong khoảng đang xem'
  ),
  tc(
    G02c,
    'HKG_SM_07',
    '[Both] Phiên không được mời không xuất hiện trên lịch của user',
    'Low',
    PRE_ACC +
      '\n- Biết tiêu đề (hoặc thời gian) một phiên tồn tại mà user hiện tại không thuộc thành phần tham dự\n- Nếu không có dữ liệu đối chứng → Blocked Data Issue',
    '1. Đăng nhập user không được mời vào phiên đối chứng\n2. Mở Trang chủ / Lịch / danh sách phiên\n3. Tìm theo tiêu đề hoặc khung thời gian của phiên đối chứng',
    '3. Phiên đối chứng không xuất hiện trong lịch/danh sách của user.\nKhông dùng deep link/ID trừ khi PO cung cấp cách mở bằng ID.'
  ),
  tc(
    G03a,
    'HKG_SM_08',
    '[Both] Chủ trì bắt đầu phiên họp — trạng thái chuyển sang đang họp',
    'High',
    PRE_ACC +
      '\n- Đăng nhập Chủ trì (hoặc Thư ký)\n- Phiên ở trạng thái Đã công bố / chưa bắt đầu\n- Assert badge: «Đang diễn ra» (D-08)',
    '1. Vào phiên với vai trò Chủ trì/Thư ký\n2. Nhấn Bắt đầu phiên họp\n3. Quan sát badge/trạng thái phiên',
    '2–3. Phiên chuyển sang đang họp; badge hiển thị đúng «Đang diễn ra» (D-08)'
  ),
  tc(
    G03b,
    'HKG_SM_09',
    '[Both] Điểm danh thủ công — xác nhận có mặt',
    'High',
    PRE_ACC + '\n- Phiên đang diễn ra\n- User là thành phần tham dự đã xác nhận tham gia (hoặc được phép điểm danh)',
    '1. Mở phần Điểm danh\n2. Thực hiện xác nhận có mặt (tự điểm danh hoặc chủ trì điểm danh hộ theo đúng vai)\n3. Quan sát trạng thái điểm danh của user',
    '3. Trạng thái điểm danh hiển thị đã xác nhận / có mặt (ký hiệu hoặc chữ theo UI — ví dụ tích xanh nếu web dùng icon đó)'
  ),
  tc(
    G03b,
    'HKG_SM_10',
    '[Both] Điểm danh — báo vắng trong phiên đang họp',
    'Medium',
    PRE_ACC + '\n- Phiên đang diễn ra\n- User còn ở trạng thái chưa báo vắng',
    '1. Mở Điểm danh\n2. Chọn Báo vắng\n3. Xác nhận nếu có popup',
    '3. Trạng thái chuyển sang Báo vắng (ký hiệu/chữ theo UI)'
  ),
  tc(
    G03c,
    'HKG_SM_11',
    '[Both] Cảnh báo khi thử Biểu quyết (hoặc Khởi chạy) mà chưa xác nhận tham dự',
    'Medium',
    PRE_ACC +
      '\n- User được mời nhưng chưa Xác nhận tham dự và chưa đồng ý ủy quyền\n- Ưu tiên có phiếu Đang biểu quyết; nếu không có phiếu và user là điều hành thì thử Khởi chạy',
    '1. Vào phiên với user chưa xác nhận tham dự\n2. Ưu tiên: mở / thử Gửi Biểu quyết trên phiếu đang chạy\n3. Nếu không có phiếu để vote: với vai điều hành, thử Khởi chạy phiếu gắn phiên',
    '2 hoặc 3. Hệ thống chặn hoặc hiện cảnh báo; không hoàn tất biểu quyết/khởi chạy thành công (luật D-04).\nGhi rõ đã thử bước 2 hay 3.'
  ),
  tc(
    G03d,
    'HKG_SM_12',
    '[Web] Không cho kết thúc phiên khi phiên chưa bắt đầu',
    'Low',
    PRE_ACC +
      '\n- Đăng nhập Chủ trì\n- Phiên Đã công bố, chưa Bắt đầu phiên họp\n- Nền tảng: Web only — Mobile ghi Not test',
    '1. Mở phiên ở trạng thái chưa bắt đầu (Web)\n2. Tìm / thử nhấn Kết thúc phiên họp',
    '2. Nút không khả dụng hoặc thao tác bị từ chối; phiên vẫn ở trạng thái chưa bắt đầu'
  ),
  tc(
    G04a,
    'HKG_SM_13',
    '[Both] Người tham gia đăng ký phát biểu',
    'High',
    PRE_ACC + '\n- Phiên đang diễn ra\n- Đăng nhập người tham dự đã xác nhận tham gia',
    '1. Mở Diễn biến\n2. Nhập nội dung đăng ký phát biểu\n3. Nhấn Đăng ký',
    '3. Feed/diễn biến hiện đăng ký của user; trạng thái chờ duyệt (hoặc tương đương UI)'
  ),
  tc(
    G04a,
    'HKG_SM_14',
    '[Both] Huỷ đăng ký phát biểu trước khi được duyệt',
    'Medium',
    PRE_ACC + '\n- User vừa đăng ký phát biểu và chưa bị duyệt/từ chối',
    '1. Tại Diễn biến, chọn đăng ký đang chờ của mình\n2. Nhấn Huỷ đăng ký\n3. Xác nhận nếu có',
    '3. Đăng ký biến mất khỏi danh sách chờ hoặc chuyển trạng thái đã huỷ theo UI'
  ),
  tc(
    G04b,
    'HKG_SM_15',
    '[Both] Chủ trì duyệt đăng ký phát biểu',
    'High',
    PRE_ACC +
      '\n- Có một đăng ký phát biểu đang chờ từ người khác\n- Đăng nhập Chủ trì/Thư ký',
    '1. Mở Diễn biến với vai Chủ trì/Thư ký\n2. Tại đăng ký chờ, nhấn Duyệt',
    '2. Đăng ký chuyển sang đã duyệt / được phát biểu; người tham gia thấy trạng thái đã duyệt trên UI của họ'
  ),
  tc(
    G04b,
    'HKG_SM_16',
    '[Both] Chủ trì từ chối đăng ký phát biểu kèm lý do',
    'High',
    PRE_ACC + '\n- Có đăng ký phát biểu đang chờ\n- Đăng nhập Chủ trì/Thư ký',
    '1. Tại đăng ký chờ, chọn Từ chối\n2. Nhập lý do từ chối (ví dụ: Không phù hợp)\n3. Xác nhận',
    '3. Đăng ký chuyển sang bị từ chối; lý do hiển thị cho người đăng ký (mobile Figma: «Bị từ chối» + lý do)'
  ),
  tc(
    G04c,
    'HKG_SM_17',
    '[Mobile] Từ chối phát biểu khi để trống lý do (nếu UI bắt buộc)',
    'Medium',
    PRE_ACC + '\n- Mobile · Chủ trì · có đăng ký chờ\n- Nếu UI không bắt buộc lý do → Not test + ghi chú',
    '1. Chọn Từ chối\n2. Để trống lý do\n3. Nhấn Xác nhận',
    '3. Không lưu từ chối thành công; trường lý do báo lỗi bắt buộc hoặc nút Xác nhận bị vô hiệu — theo đúng UI'
  ),
  tc(
    G04d,
    'HKG_SM_18',
    '[Both] Feed diễn biến hiện sự kiện bắt đầu biểu quyết',
    'Medium',
    PRE_ACC +
      '\n- Ưu tiên: khởi chạy phiếu độc lập rồi gắn/quan sát sự kiện trên feed nếu hệ có\n- Hoặc khởi chạy từ phiên nếu D-04 đã tích hợp\n- Nếu không khởi chạy được từ phiên và không có sự kiện feed → Blocked cùng D-04 (không Failed)',
    '1. Khởi chạy phiếu (độc lập hoặc từ phiên nếu được)\n2. Với người tham gia, mở Diễn biến\n3. Tìm dòng sự kiện biểu quyết',
    '3. Có dòng dạng bắt đầu biểu quyết / tên phiếu; có CTA Tham gia biểu quyết hoặc Xem kết quả tùy vai trò (mobile: «Bắt đầu biểu quyết: …»).\nNếu build chưa phát sự kiện lên feed → Blocked + ảnh, ghi rõ.'
  ),
  tc(
    G05,
    'HKG_SM_19',
    '[Both] Xem danh sách tài liệu phiên đã duyệt',
    'High',
    PRE_ACC + '\n- Phiên có ≥1 tài liệu phiên ở trạng thái đã duyệt\n- User là thành phần được xem tài liệu đã duyệt',
    '1. Mở mục Tài liệu trong phiên\n2. Chọn tab/phạm vi tài liệu phiên họp\n3. Quan sát danh sách',
    '3. Thấy tên file tài liệu đã duyệt; không thấy tài liệu chờ duyệt của người khác (trừ khi đúng quyền)'
  ),
  tc(
    G05,
    'HKG_SM_20',
    '[Both] Mở xem một tài liệu phiên',
    'High',
    PRE_ACC + '\n- Có file đã duyệt mở được trên hệ (ưu tiên pdf/docx)',
    '1. Trong danh sách tài liệu phiên, chọn một file\n2. Mở xem / preview',
    '2. Nội dung file hiển thị (preview hoặc tải về mở được); không trắng trang lỗi hệ thống'
  ),
  tc(
    G05b,
    'HKG_SM_21',
    '[Mobile] Chuyển tab tài liệu Phiên họp / Cá nhân',
    'Low',
    PRE_ACC + '\n- App mobile · trong phiên · có dữ liệu ở ít nhất một tab',
    '1. Mở Tài liệu\n2. Chọn tab Phiên họp\n3. Chọn tab Cá nhân',
    '2–3. Mỗi tab hiển thị danh sách tương ứng (hoặc empty state rõ); không lẫn danh sách hai tab'
  ),
  tc(
    G06,
    'HKG_SM_22',
    '[Both] Chủ trì/thư ký thấy danh sách phiếu gắn phiên',
    'High',
    PRE_ACC +
      '\n- Phiên có ≥1 phiếu gắn phiên hoặc nội dung\n- Đăng nhập Chủ trì/Thư ký/điều hành phiếu',
    '1. Mở mục Phiếu biểu quyết trong phiên\n2. Quan sát danh sách',
    '2. Hiển thị phiếu gắn phiên/nội dung; thấy tiêu đề phiếu và trạng thái'
  ),
  tc(
    G06,
    'HKG_SM_23',
    '[Both] Người tham gia thấy phiếu đang biểu quyết',
    'High',
    PRE_ACC + '\n- Có phiếu trạng thái Đang biểu quyết\n- User thuộc thành phần được biểu quyết và đã xác nhận tham dự',
    '1. Mở Phiếu biểu quyết / phiếu của tôi trong phiên\n2. Tìm phiếu đang biểu quyết',
    '2. Phiếu xuất hiện với trạng thái Đang biểu quyết; có lối vào thực hiện biểu quyết'
  ),
  tc(
    G06,
    'HKG_SM_24',
    '[Both] Phân biệt trạng thái Chưa bắt đầu / Đang biểu quyết / Đã kết thúc trên list',
    'Medium',
    PRE_ACC +
      '\n- Cố gắng có đủ 3 phiếu: chưa chạy, đang chạy, đã kết thúc\n- Thiếu trạng thái nào → Blocked phần đó; vẫn được Passed các trạng thái đã quan sát được (ghi rõ trong evidence)',
    '1. Mở danh sách phiếu\n2. Với mỗi trạng thái có dữ liệu, ghi nhãn UI thấy được\n3. Đánh dấu trạng thái thiếu dữ liệu (nếu có)',
    '2. Các trạng thái có dữ liệu phân biệt được trên UI — assert bộ phiếu D-10: Bản nháp · Đang biểu quyết · Kết thúc/Đã kết thúc · Công bố · Hoạt động (list mobile có thể kèm «Chưa/Đã tham gia» / «Công khai kết quả» — không thay bộ 5).\n3. Không Failed cả case chỉ vì thiếu 1 trong 3 trạng thái quan sát — ghi Blocked cho phần thiếu.'
  ),
  tc(
    G06,
    'HKG_SM_25',
    '[Mobile] List phiếu phân biệt Đang biểu quyết - Chưa tham gia / Đã tham gia',
    'Medium',
    PRE_ACC + '\n- Mobile · một phiếu đang biểu quyết · user chưa vote rồi vote xong',
    '1. Trước khi vote, mở list phiếu — ghi trạng thái dòng phiếu\n2. Hoàn tất biểu quyết\n3. Quay lại list — ghi trạng thái',
    '1. Thấy dạng «Đang biểu quyết - Chưa tham gia» (hoặc tương đương)\n3. Chuyển thành «Đang biểu quyết - Đã tham gia» (hoặc tương đương)'
  ),
  tc(
    G07,
    'HKG_SM_26',
    '[Both] Khởi chạy phiếu độc lập ở trạng thái Hoàn thành — chuyển Đang biểu quyết',
    'High',
    PRE_ACC +
      '\n- Có phiếu độc lập trạng thái Hoàn thành\n- User là người điều hành / có quyền khởi chạy\n- Không phụ thuộc tích hợp Meeting',
    '1. Mở Quản lý phiếu / phiếu đủ quyền khởi chạy\n2. Chọn phiếu Hoàn thành (độc lập)\n3. Nhấn Khởi chạy',
    '3. Trạng thái phiếu = Đang biểu quyết; thành phần được gán có thể biểu quyết'
  ),
  tc(
    G07,
    'HKG_SM_27',
    '[Both] Khởi chạy phiếu từ trong phiên họp — BLOCKED nếu chưa tích hợp Meeting (D-04)',
    'High',
    PRE_ACC +
      '\n- Phiếu gắn phiên · trạng thái cho phép khởi chạy\n- Kiểm tra chức năng có trên build không',
    '1. Trong phiên đang diễn ra, mở Phiếu biểu quyết\n2. Thử Khởi chạy phiếu gắn phiên\n3. Ghi nhận có/không có chức năng và kết quả',
    'Nếu chưa tích hợp (D-04): ghi Blocked — chưa có chức năng; kèm ảnh/evidence. Không ghi Failed.\nNếu đã tích hợp: trạng thái chuyển Đang biểu quyết như HKG_SM_26.'
  ),
  tc(
    G07,
    'HKG_SM_28',
    '[Web] Không khởi chạy được phiếu gắn phiên khi chưa xác nhận tham dự / chưa đồng ý ủy quyền',
    'High',
    PRE_ACC +
      '\n- User là điều hành nhưng chưa xác nhận tham dự và chưa đồng ý ủy quyền trên phiên đó\n- Web',
    '1. Vào phiên với điều kiện trên\n2. Thử Khởi chạy phiếu',
    '2. Không khởi chạy thành công; có cảnh báo theo luật D-04'
  ),
  tc(
    G08,
    'HKG_SM_29',
    '[Both] Biểu quyết loại Đồng ý / Không đồng ý và gửi thành công',
    'High',
    PRE_ACC +
      '\n- Phiếu Đang biểu quyết · loại Biểu quyết (Đồng ý/Không đồng ý)\n- User đã xác nhận tham dự hoặc đồng ý ủy quyền',
    '1. Mở thực hiện biểu quyết\n2. Chọn Đồng ý (hoặc Không đồng ý)\n3. Gửi / hoàn tất phiếu',
    '3. Hệ thống ghi nhận lựa chọn; user chuyển sang đã biểu quyết; có thể xem lại lựa chọn của mình nếu UI cho phép'
  ),
  tc(
    G08,
    'HKG_SM_30',
    '[Mobile] Biểu quyết nhiều vấn đề bằng Câu trước / Câu tiếp / Gửi',
    'High',
    PRE_ACC + '\n- Mobile · phiếu ≥2 vấn đề · Đang biểu quyết',
    '1. Mở phiếu — quan sát «Vấn đề 1/n»\n2. Chọn phương án vấn đề 1\n3. Nhấn Câu tiếp — chọn phương án vấn đề tiếp theo\n4. Ở vấn đề cuối nhấn Gửi',
    '1. Hiện đúng chỉ số vấn đề\n3. Chuyển vấn đề kế tiếp giữ được lựa chọn đã chọn (hoặc theo đúng UI)\n4. Gửi thành công; trạng thái đã tham gia'
  ),
  tc(
    G08,
    'HKG_SM_31',
    '[Web] Biểu quyết nhiều vấn đề trên form web và gửi một lần',
    'High',
    PRE_ACC + '\n- Web · phiếu ≥2 vấn đề · Đang biểu quyết',
    '1. Mở màn biểu quyết web\n2. Chọn phương án cho từng vấn đề hiển thị\n3. Nhấn Gửi / Biểu quyết',
    '3. Lưu đủ lựa chọn các vấn đề; trạng thái đã biểu quyết'
  ),
  tc(
    G08,
    'HKG_SM_32',
    '[Both] Không biểu quyết được khi chưa xác nhận tham dự / chưa đồng ý ủy quyền',
    'High',
    PRE_ACC + '\n- User được gán phiếu nhưng chưa xác nhận tham dự và chưa đồng ý ủy quyền',
    '1. Thử mở / gửi biểu quyết',
    '1. Bị chặn hoặc cảnh báo; không ghi nhận kết quả biểu quyết hợp lệ'
  ),
  tc(
    G08,
    'HKG_SM_33',
    '[Both] Chỉnh sửa lựa chọn khi phiếu còn Đang biểu quyết',
    'Medium',
    PRE_ACC + '\n- User đã gửi biểu quyết · phiếu vẫn Đang biểu quyết',
    '1. Mở lại phiếu đã vote\n2. Đổi phương án\n3. Gửi lại',
    '3. Kết quả ghi nhận lần gửi gần nhất (đúng test report / UI)'
  ),
  tc(
    G09,
    'HKG_SM_34',
    '[Both] Điều hành kết thúc phiếu thủ công từ Đang biểu quyết',
    'High',
    PRE_ACC + '\n- Phiếu Đang biểu quyết\n- User là người điều hành',
    '1. Mở Xem kết quả / điều hành phiếu\n2. Nhấn Kết thúc\n3. Xác nhận nếu có popup (mobile: «Kết thúc biểu quyết?»)',
    '3. Trạng thái phiếu = Kết thúc / Đã kết thúc (theo đúng chuỗi UI nền tảng)'
  ),
  tc(
    G09,
    'HKG_SM_35',
    '[Both] Công bố kết quả sau khi phiếu kết thúc (Web: Công bố · Mobile: Công khai kết quả)',
    'High',
    PRE_ACC +
      '\n- Phiếu đã Kết thúc\n- User điều hành\n- D-12: Web «Công bố» = Mobile «Công khai kết quả» — cùng nghĩa; ghi đúng text UI vào evidence',
    '1. Mở kết quả phiếu đã kết thúc\n2. Nhấn Công bố (web) hoặc Công khai kết quả (mobile)\n3. Xác nhận nếu có',
    '3. Phiếu chuyển trạng thái đã công bố/công khai; người được phép xem thấy kết quả. Không Fail vì lệch chữ giữa nền tảng (D-12). Evidence ghi đúng chuỗi nút/trạng thái từng nền tảng.'
  ),
  tc(
    G09,
    'HKG_SM_36',
    '[Mobile] Huỷ công khai kết quả (nếu có trên UI)',
    'Low',
    PRE_ACC + '\n- Mobile · phiếu đã công khai kết quả\n- Nếu không có nút Huỷ công khai → Not test',
    '1. Mở menu/hành động phiếu đã công khai\n2. Chọn Huỷ công khai\n3. Xác nhận',
    '3. Kết quả không còn công khai với người tham gia thường (đúng quyền UI); trạng thái cập nhật tương ứng'
  ),
  tc(
    G09,
    'HKG_SM_37',
    '[Both] Không công bố được khi phiếu còn Đang biểu quyết',
    'Medium',
    PRE_ACC + '\n- Phiếu Đang biểu quyết\n- User điều hành',
    '1. Mở điều hành phiếu đang chạy\n2. Kiểm tra nút Công bố / Công khai',
    '2. Nút không hiện hoặc thao tác bị từ chối; phiếu vẫn Đang biểu quyết'
  ),
  tc(
    G10,
    'HKG_SM_38',
    '[Both] Xem kết quả phần trăm theo phương án sau khi kết thúc hoặc công bố',
    'High',
    PRE_ACC + '\n- Phiếu đã Kết thúc hoặc Công bố\n- Có ≥1 lượt vote',
    '1. Mở Xem kết quả\n2. Đọc % / tỉ lệ từng phương án theo vấn đề',
    '2. Hiển thị tổng hợp theo vấn đề và phương án (số phiếu hoặc % như UI).\nKhông tự đặt ngưỡng đạt/không đạt — chỉ đối chiếu đúng số liệu hệ thống hiển thị với số liệu đã vote (nếu đếm được).'
  ),
  tc(
    G10,
    'HKG_SM_39',
    '[Web] Không xem kết quả phiếu gắn phiên khi chưa xác nhận tham dự / chưa đồng ý ủy quyền',
    'Medium',
    PRE_ACC + '\n- Phiếu gắn phiên · user chưa xác nhận và chưa đồng ý ủy quyền',
    '1. Thử nhấn icon/Xem kết quả',
    '1. Có cảnh báo / không mở được kết quả (luật D-04)'
  ),
  tc(
    G11,
    'HKG_SM_40',
    '[Web] Xác nhận tham dự trên màn hình chờ',
    'High',
    PRE_ACC + '\n- Web · phiên Đã công bố · user chưa xác nhận',
    '1. Mở màn hình chờ / chi tiết phiên trước giờ họp\n2. Nhấn Xác nhận tham dự\n3. Xác nhận nếu có popup',
    '3. Trạng thái tham dự = đã xác nhận / tham gia (đúng chuỗi UI)'
  ),
  tc(
    G11,
    'HKG_SM_41',
    '[Web] Báo vắng trên màn hình chờ',
    'Medium',
    PRE_ACC + '\n- Web · phiên Đã công bố · user chưa báo vắng',
    '1. Mở màn hình chờ\n2. Chọn Báo vắng\n3. Hoàn tất form/popup nếu có',
    '3. Trạng thái = vắng mặt / báo vắng theo UI'
  ),
  tc(
    G12,
    'HKG_SM_42',
    '[Web] Ủy quyền chưa được người nhận đồng ý — không biểu quyết được',
    'High',
    PRE_ACC +
      '\n- Web\n- User A đã ủy quyền cho B trên phiên; B chưa đồng ý\n- Có phiếu Đang biểu quyết gắn phiên',
    '1. Đăng nhập B (chưa đồng ý ủy quyền)\n2. Thử biểu quyết\n3. Đăng nhập A (đã ủy quyền, B chưa đồng ý)\n4. A thử biểu quyết trên cùng phiếu',
    '2. B không biểu quyết thành công / không có quyền như người dự\n4. A không biểu quyết được sau khi đã ủy quyền mà B chưa đồng ý (đúng luật ủy quyền tài liệu / D-04)'
  ),
  tc(
    'UC-13 Ghi chú cá nhân › [EP] Thêm / xem',
    'HKG_SM_43',
    '[Both] Thêm ghi chú cá nhân trong phiên đang họp',
    'High',
    PRE_ACC + '\n- Phiên đang diễn ra\n- User đã xác nhận tham dự',
    '1. Mở mục Ghi chú cá nhân\n2. Thêm ghi chú với nội dung cụ thể: QA-AUTOTEST ghi chú smoke 20260820\n3. Lưu',
    '3. Ghi chú xuất hiện trong danh sách ghi chú của user; đúng nội dung vừa nhập'
  ),
  tc(
    'UC-13 Ghi chú cá nhân › [EP] Thêm / xem',
    'HKG_SM_44',
    '[Both] Ghi chú cá nhân chỉ mình thấy — user khác không thấy nội dung đó',
    'High',
    PRE_ACC +
      '\n- User A đã tạo ghi chú QA-AUTOTEST… trong phiên\n- User B cũng tham dự cùng phiên',
    '1. Đăng nhập B\n2. Mở Ghi chú cá nhân trong cùng phiên\n3. Tìm nội dung ghi chú của A',
    '3. B không thấy nội dung ghi chú của A trong danh sách ghi chú của B'
  ),
  tc(
    'UC-13 Ghi chú cá nhân › [EP] Sửa / xoá',
    'HKG_SM_45',
    '[Both] Sửa rồi xoá ghi chú cá nhân (cleanup QA-AUTOTEST)',
    'Medium',
    PRE_ACC + '\n- Có ghi chú tiền tố QA-AUTOTEST của chính user\n- D-01: dọn sau case',
    '1. Mở ghi chú QA-AUTOTEST\n2. Sửa nội dung thành QA-AUTOTEST đã sửa\n3. Lưu\n4. Xoá ghi chú đó\n5. Xác nhận danh sách không còn ghi chú vừa xoá',
    '3. Nội dung cập nhật đúng\n5. Ghi chú đã biến mất khỏi danh sách (cleanup xong)'
  ),
];

async function main() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Test Cases');
  ws.columns = COLS;

  const headerRow = ws.getRow(1);
  headerRow.height = 30;
  COLS.forEach((_, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.fill = HEADER_FILL;
    cell.font = { ...WHITE_FONT, size: 11 };
    cell.alignment = { ...WRAP_TOP, horizontal: 'center' };
  });

  let lastDataRow = 1;
  let currentGroup = null;

  for (const rowTc of TEST_CASES) {
    if (rowTc.group !== currentGroup) {
      currentGroup = rowTc.group;
      const groupRow = ws.addRow([rowTc.group]);
      ws.mergeCells(`A${groupRow.number}:H${groupRow.number}`);
      const cell = groupRow.getCell(1);
      cell.fill = MODULE_FILL;
      cell.font = { ...WHITE_FONT, size: 11 };
      cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'left' };
      groupRow.height = 22;
    }

    const row = ws.addRow({
      id: rowTc.id,
      caseName: rowTc.caseName,
      priority: rowTc.priority,
      prerequisites: rowTc.prerequisites,
      steps: rowTc.steps,
      expectedResult: rowTc.expectedResult,
      resultDev: '',
      resultStg: '',
    });

    const lineCount = Math.max(
      (rowTc.steps || '').split('\n').length,
      (rowTc.expectedResult || '').split('\n').length,
      (rowTc.prerequisites || '').split('\n').length
    );
    row.height = Math.max(24, lineCount * 14);
    COLS.forEach((_, i) => {
      row.getCell(i + 1).alignment = WRAP_TOP;
    });
    lastDataRow = row.number;
  }

  for (let r = 2; r <= lastDataRow; r++) {
    ['G', 'H'].forEach((col) => {
      ws.getCell(`${col}${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"Passed,Failed,Blocked,Not test"'],
      };
    });
  }

  await wb.xlsx.writeFile(OUTPUT_PATH);

  const draft = {
    feature: 'HKG_smoke_shared',
    prefix: 'HKG_SM',
    count: TEST_CASES.length,
    cases: TEST_CASES,
  };
  fs.writeFileSync(path.join(OUT_DIR, `.draft_HKG_smoke_shared.json`), JSON.stringify(draft, null, 2), 'utf8');

  console.log(`OK ${OUTPUT_PATH} (${TEST_CASES.length} TC)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
