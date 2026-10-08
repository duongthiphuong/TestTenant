'use strict';
/**
 * Gen Excel TC — HKG Smoke Shared (Web + Mobile)
 * node projects/HKG/testcases/gen_testcase_HKG_smoke_shared.js
 */
const path = require('path');
const fs = require('fs');
const ExcelJS = require(path.join(process.env.TEMP || '/tmp', 'hkg-exceljs', 'node_modules', 'exceljs'));

const OUT_DIR = __dirname;
const DATE = '20260828';
const OUTPUT_PATH = path.join(OUT_DIR, `testcase_HKG_shared_${DATE}.xlsx`);
const BO_SUNG = require('./tc-data/bo-sung-ui-gap.js');
const BO_SUNG_SHELL = require('./tc-data/bo-sung-shell-ui.js');
const BO_SUNG_MISSING = require('./tc-data/bo-sung-missing-jordan.js');
const BO_SUNG_ADMIN = require('./tc-data/bo-sung-admin-smoke.js');
const FULL_REG = require('./tc-data/full/index.js');
const { buildEtCharterCases } = require('./tc-data/full/et-charters-excel.js');
const ET_CHARTERS = buildEtCharterCases();
const { PRE_ACC } = require('./tc-data/_chung.js');

function validateTestCases(cases, { prefix = 'HKG_REG' } = {}) {
  const regCases = cases.filter((c) => c.id.startsWith(prefix + '_'));
  const nums = regCases.map((c) => {
    const m = c.id.match(/^HKG_REG_(\d{3})(?:_(.+))?$/);
    if (!m) throw new Error('ID format invalid: ' + c.id);
    return { id: c.id, num: parseInt(m[1], 10), suffix: m[2] || '' };
  });
  nums.sort((a, b) => a.num - b.num || a.suffix.localeCompare(b.suffix));

  const names = new Set();
  let lastGroup = null;
  const closedGroups = new Set();

  for (const tc of cases) {
    if (names.has(tc.caseName)) {
      throw new Error('Duplicate caseName: ' + tc.caseName);
    }
    names.add(tc.caseName);
  }

  for (const tc of regCases.filter((c) => /^HKG_REG_\d{3}$/.test(c.id))) {
    if (tc.group !== lastGroup) {
      if (closedGroups.has(tc.group)) {
        throw new Error('Group reopened: ' + tc.group + ' at ' + tc.id);
      }
      if (lastGroup) closedGroups.add(lastGroup);
      lastGroup = tc.group;
    }
  }

  const baseNums = nums.filter((n) => !n.suffix).map((n) => n.num);
  for (let i = 1; i < baseNums.length; i++) {
    if (baseNums[i] !== baseNums[i - 1] + 1) {
      throw new Error(
        'REG ids not continuous at ' +
          baseNums[i - 1] +
          ' -> ' +
          baseNums[i]
      );
    }
  }
}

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
const G01n = 'UC-01 Đăng nhập / vào hệ › [EG] Đăng nhập âm tính';
const G01b = 'UC-01 Đăng nhập / vào hệ › [EG] Quên mật khẩu OTP';
const G01bf = 'UC-01 Đăng nhập / vào hệ › [EG] Quên mật khẩu — email';
const G03e = 'UC-03 Bắt đầu phiên và điểm danh › [EP] Thống kê thành phần';
const G10b = 'UC-10 Xem kết quả › [EP] Số liệu phiếu / đã vote';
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
const G06 = 'UC-06 Danh sách phiếu biểu quyết › [EP/ST] List và trạng thái';
const G07 = 'UC-07 Khởi chạy phiếu › [ST/EG/DT] Khởi chạy';
const G08 = 'UC-08 Thực hiện biểu quyết › [EP/DT] Vote';
const G09 = 'UC-09 Kết thúc và công bố kết quả › [ST/EP/EG]';
const G10 = 'UC-10 Xem kết quả › [EP/DT]';
const G11 = 'UC-11 Trước họp — xác nhận / báo vắng › [EP]';
const G12 = 'UC-12 Ủy quyền chặn biểu quyết › [DT]';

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
    G01n,
    'HKG_SM_46',
    '[Both] Đăng nhập thất bại khi email sai định dạng',
    'Medium',
    PRE_ACC +
      '\n- Nền tảng: Web và Mobile\n- Dữ liệu thăm dò: chuỗi không phải email hợp lệ (vd không có @, hoặc thiếu phần domain)',
    '1. Mở màn Đăng nhập\n2. Nhập email sai định dạng (vd: qa-autotest-sai-email hoặc abc@)\n3. Nhập mật khẩu bất kỳ\n4. Nhấn Đăng nhập\n5. Chép nguyên văn thông báo / validation trên UI vào evidence',
    '4. Không vào được hệ; vẫn ở màn đăng nhập.\n5. Có thông báo lỗi hoặc validation email (ghi đúng chuỗi UI — không bịa trước khi chạy).'
  ),
  tc(
    G01n,
    'HKG_SM_47',
    '[Both] Đăng nhập thất bại khi tài khoản / email không tồn tại',
    'Medium',
    PRE_ACC +
      '\n- Nền tảng: Web và Mobile\n- Email đúng định dạng nhưng chưa từng tạo trên hệ (tiền tố QA-AUTOTEST, vd qa-autotest-khong-ton-tai-YYYYMMDD@example.com)',
    '1. Mở màn Đăng nhập\n2. Nhập email không tồn tại trên hệ\n3. Nhập mật khẩu bất kỳ\n4. Nhấn Đăng nhập\n5. Chép nguyên văn thông báo lỗi vào evidence',
    '4. Không vào được hệ; vẫn ở màn đăng nhập.\n5. Có thông báo lỗi (ghi đúng chuỗi UI). Không Passed nếu đăng nhập thành công bằng email chưa cấp.'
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
    G01bf,
    'HKG_SM_48',
    '[Both] Quên mật khẩu — email sai định dạng không gửi được mã',
    'Medium',
    PRE_ACC +
      '\n- Nền tảng: Web và Mobile (nếu Web chưa có Quên MK → Not test + ghi chú)\n- Email sai định dạng (cùng kiểu thăm dò như HKG_SM_46)',
    '1. Từ Đăng nhập chọn Quên mật khẩu?\n2. Nhập email sai định dạng\n3. Nhấn Gửi mã / tiếp tục\n4. Chép thông báo UI vào evidence',
    '3–4. Không chuyển sang màn nhập OTP thành công; có validation/thông báo lỗi. Evidence ghi đúng chuỗi UI.'
  ),
  tc(
    G01bf,
    'HKG_SM_49',
    '[Both] Quên mật khẩu — email không tồn tại trên hệ',
    'Medium',
    PRE_ACC +
      '\n- Nền tảng: Web và Mobile (nếu Web chưa có Quên MK → Not test + ghi chú)\n- Email đúng định dạng, chưa tạo trên hệ (QA-AUTOTEST…@example.com)',
    '1. Từ Đăng nhập chọn Quên mật khẩu?\n2. Nhập email không tồn tại\n3. Nhấn Gửi mã / tiếp tục\n4. Chép thông báo UI vào evidence',
    '3–4. Không gửi mã thành công tới hộp thư thật; có thông báo lỗi hoặc thông báo theo thiết kế hệ thống. Ghi đúng chuỗi UI — không bịa. Nếu UI cố ý trả cùng thông báo với email tồn tại (chống enumeration) → Passed + ghi chú hành vi quan sát được.'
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
    '1. Tại danh sách/lịch, chọn một phiên được mời (Web: thẻ phiên trên Trang chủ hoặc sự kiện trên Lịch họp cá nhân)\n2. Mở chi tiết / vào phiên (Web: panel chi tiết — nút **Xác nhận tham gia** · **Ủy quyền thay mặt** · **Báo vắng**; sau khi xác nhận có **Tham gia phiên họp**)',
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
    '1. Vào phiên với vai trò Chủ trì/Thư ký (Web: mở phiên từ Trang chủ (thẻ phiên) hoặc Lịch họp cá nhân → **Xác nhận tham gia** (nếu chưa) → **Tham gia phiên họp**)\n2. Nhấn Bắt đầu phiên họp\n3. Quan sát badge/trạng thái phiên',
    '2–3. Phiên chuyển sang đang họp; badge hiển thị đúng «Đang diễn ra» (D-08)'
  ),
  tc(
    G03b,
    'HKG_SM_09',
    '[Both] Điểm danh thủ công — xác nhận có mặt',
    'High',
    PRE_ACC + '\n- Phiên đang diễn ra\n- User là thành phần tham dự đã xác nhận tham gia (hoặc được phép điểm danh)',
    '1. Mở phần Điểm danh (Web: khung **Điểm danh/Chưa điểm danh** đầu cột phải phòng họp, hoặc panel **Thành phần tham dự**; Mobile: theo UI app)\n2. Thực hiện xác nhận có mặt (tự điểm danh hoặc chủ trì điểm danh hộ theo đúng vai)\n3. Quan sát trạng thái điểm danh của user\n(Web có 2 nút bàn tay chưa có tooltip — evidence ghi đúng nút đã bấm và kết quả UI, không tự gán nghĩa)',
    '3. Trạng thái điểm danh hiển thị đã xác nhận / có mặt (ký hiệu hoặc chữ theo UI — ví dụ tích xanh nếu web dùng icon đó)'
  ),
  tc(
    G03b,
    'HKG_SM_10',
    '[Both] Điểm danh — báo vắng trong phiên đang họp',
    'Medium',
    PRE_ACC + '\n- Phiên đang diễn ra\n- User còn ở trạng thái chưa báo vắng',
    '1. Mở Điểm danh (Web: khung **Điểm danh/Chưa điểm danh** / panel **Thành phần tham dự**; Mobile: theo UI app)\n2. Chọn Báo vắng (Web: ghi đúng nút bấm — chưa có tooltip)\n3. Xác nhận nếu có popup',
    '3. Trạng thái chuyển sang Báo vắng (ký hiệu/chữ theo UI)'
  ),
  tc(
    G03e,
    'HKG_SM_52',
    '[Both] Thống kê thành phần — số đã tham gia / chưa tham gia (hoặc vắng) khớp dữ liệu điểm danh',
    'High',
    PRE_ACC +
      '\n- Phiên đang diễn ra\n- Đăng nhập Chủ trì / Thư ký / Quản trị (vai nhìn được danh sách thành phần + điểm danh)\n- Đã biết trước (ghi vào evidence trước khi assert): số người được mời; số đã xác nhận có mặt; số báo vắng / chưa điểm danh — từ chính thao tác test, không bịa',
    '1. Mở Điểm danh / danh sách thành phần tham dự (Web: icon **Thành phần tham dự** trên thanh công cụ đáy phòng họp)\n2. Đếm hoặc đọc số liệu UI (Web: counter **Tổng / Đã điểm danh / Vắng mặt / Chưa điểm danh**): đã tham gia (có mặt) · chưa tham gia / chưa điểm danh · vắng (nếu UI tách)\n3. Đối chiếu với số liệu đã ghi ở điều kiện tiên quyết / nhật ký chạy\n4. Chụp màn hình thống kê hoặc danh sách có số đếm',
    '2–3. Số trên UI khớp số đã biết từ dữ liệu chạy (sai lệch 1 người = Failed).\nKhông tự đặt ngưỡng «bao nhiêu là đủ» — chỉ đối chiếu đúng/sai với bộ đếm của lượt chạy.\nThiếu control thống kê trên UI → Blocked + ảnh, ghi rõ control tìm thấy.'
  ),
  tc(
    G03c,
    'HKG_SM_11',
    '[Both] Cảnh báo khi thử Biểu quyết (hoặc Khởi chạy) mà chưa xác nhận tham dự',
    'Medium',
    PRE_ACC +
      '\n- User được mời nhưng chưa Xác nhận tham gia và chưa đồng ý ủy quyền\n- Ưu tiên có phiếu Đang biểu quyết; nếu không có phiếu và user là điều hành thì thử Khởi chạy',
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
    '1. Mở Diễn biến\n2. Nhập nội dung đăng ký phát biểu (Web: ô **«Nhập nội dung phát biểu…»** cuối khung Diễn biến)\n3. Nhấn Đăng ký (Web: nút gửi — mũi tên)',
    '3. Feed/diễn biến hiện đăng ký của user; trạng thái chờ duyệt (hoặc tương đương UI). Web: xuất hiện trong **Danh sách đăng ký phát biểu** (panel Thành phần tham dự)'
  ),
  tc(
    G04a,
    'HKG_SM_14',
    '[Both] Huỷ đăng ký phát biểu trước khi được duyệt',
    'Medium',
    PRE_ACC + '\n- User vừa đăng ký phát biểu và chưa bị duyệt/từ chối',
    '1. Tại Diễn biến (Web: **Danh sách đăng ký phát biểu** trong panel Thành phần tham dự), chọn đăng ký đang chờ của mình\n2. Nhấn Huỷ đăng ký\n3. Xác nhận nếu có',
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
    '1. Mở mục Tài liệu trong phiên (Web: icon **Tài liệu** trên thanh công cụ đáy phòng họp; ngoài phòng: menu trái màn chờ **Tài liệu phiên họp**)\n2. Chọn tab/phạm vi tài liệu phiên họp\n3. Quan sát danh sách',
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
    '1. Mở mục Phiếu biểu quyết trong phiên (Web: icon **Biểu quyết** trên thanh công cụ đáy phòng họp; ngoài phòng: menu trái **Phiếu lấy ý kiến**)\n2. Quan sát danh sách',
    '2. Hiển thị phiếu gắn phiên/nội dung; thấy tiêu đề phiếu và trạng thái'
  ),
  tc(
    G06,
    'HKG_SM_23',
    '[Both] Người tham gia thấy phiếu đang biểu quyết',
    'High',
    PRE_ACC + '\n- Có phiếu trạng thái Đang biểu quyết\n- User thuộc thành phần được biểu quyết và đã xác nhận tham dự',
    '1. Mở Phiếu biểu quyết / phiếu của tôi trong phiên (Web: icon **Biểu quyết** trên thanh công cụ đáy phòng họp)\n2. Tìm phiếu đang biểu quyết',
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
    '[Both] Kết quả phiếu — tỉ lệ % theo phương án khớp số phiếu đã đếm',
    'High',
    PRE_ACC +
      '\n- Phiếu đã Kết thúc hoặc Công bố\n- Có ≥2 lượt vote đã ghi nhật ký khi chạy (số Đồng ý / Không đồng ý / phương án khác — đếm tay, không bịa)\n- Tổng vote biết trước = N',
    '1. Mở Xem kết quả\n2. Đọc số phiếu (hoặc đếm) từng phương án theo vấn đề\n3. Đọc % / tỉ lệ từng phương án trên UI\n4. Đối chiếu: tổng số phiếu các phương án = N; % UI khớp tỉ lệ số phiếu/N (làm tròn theo UI nếu có)',
    '2–4. Số phiếu và % hiển thị khớp nhật ký vote của lượt chạy.\nSai số hoặc % lệch không giải thích được bằng làm tròn UI = Failed.\nKhông tự đặt ngưỡng «đạt bao nhiêu %» — chỉ đối chiếu đúng/sai với số đã đếm.\nThiếu hiển thị số hoặc % → Blocked + ảnh.'
  ),
  tc(
    G10b,
    'HKG_SM_50',
    '[Both] Kết quả phiếu — số vote Đồng ý (và phương án khác) đúng với người đã gửi',
    'High',
    PRE_ACC +
      '\n- Phiếu loại Biểu quyết (Đồng ý/Không đồng ý) đã Kết thúc hoặc Công bố\n- Nhật ký chạy: biết rõ bao nhiêu user đã chọn Đồng ý, bao nhiêu Không đồng ý (tối thiểu 1 Đồng ý nếu UI có nhãn đó)',
    '1. Mở Xem kết quả / chi tiết kết quả\n2. Đọc số (hoặc thanh) cho Đồng ý và Không đồng ý\n3. Đối chiếu với nhật ký vote\n4. Chụp evidence số liệu',
    '2–3. Số vote Đồng ý / Không đồng ý trên UI = số trong nhật ký.\nKhông Passed nếu chỉ thấy % mà không đối chiếu được với số đếm (trừ khi UI chỉ có % — khi đó tính lại từ nhật ký và đối chiếu %).'
  ),
  tc(
    G10b,
    'HKG_SM_51',
    '[Both] Kết quả / list phiếu — số người đã tham gia vote và chưa tham gia vote',
    'High',
    PRE_ACC +
      '\n- Phiếu gắn phiên đã có ≥1 người vote và ≥1 người đủ quyền nhưng chưa vote (hoặc đã kết thúc với một phần chưa vote)\n- Biết trước số đã vote / chưa vote từ nhật ký\n- Vai trò thấy được tổng đã/chưa (chủ trì hoặc màn kết quả có «đã/chưa» — Figma desktop có tổng đã/chưa vote)',
    '1. Mở Xem kết quả hoặc list/chi tiết phiếu (đúng màn UI có thống kê đã/chưa)\n2. Đọc số (hoặc danh sách) người đã tham gia biểu quyết\n3. Đọc số (hoặc danh sách) người chưa tham gia biểu quyết\n4. Đối chiếu nhật ký; chụp evidence',
    '2–3. Số đã vote / chưa vote khớp nhật ký.\nHKG_SM_25 chỉ kiểm nhãn list mobile của chính user — case này kiểm số liệu tổng.\nThiếu control «đã/chưa» trên build → Blocked + ảnh (không Failed).'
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
    '[Web] Xác nhận tham gia trên màn hình chờ',
    'High',
    PRE_ACC + '\n- Web · phiên Đã công bố · user chưa xác nhận',
    '1. Mở màn hình chờ / chi tiết phiên trước giờ họp\n2. Nhấn **Xác nhận tham gia**\n3. Xác nhận nếu có popup',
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
    '1. Mở mục Ghi chú cá nhân (Web: icon **Ghi chú** trên thanh công cụ đáy phòng họp)\n2. Thêm ghi chú với nội dung cụ thể: QA-AUTOTEST ghi chú smoke 20260820\n3. Lưu',
    '3. Ghi chú xuất hiện trong danh sách ghi chú của user; đúng nội dung vừa nhập'
  ),
  tc(
    'UC-13 Ghi chú cá nhân › [EP] Thêm / xem',
    'HKG_SM_44',
    '[Both] Ghi chú cá nhân chỉ mình thấy — user khác không thấy nội dung đó',
    'High',
    PRE_ACC +
      '\n- User A đã tạo ghi chú QA-AUTOTEST… trong phiên\n- User B cũng tham dự cùng phiên',
    '1. Đăng nhập B\n2. Mở Ghi chú cá nhân trong cùng phiên (Web: icon **Ghi chú**)\n3. Tìm nội dung ghi chú của A',
    '3. B không thấy nội dung ghi chú của A trong danh sách ghi chú của B'
  ),
  tc(
    'UC-13 Ghi chú cá nhân › [EP] Sửa / xoá',
    'HKG_SM_45',
    '[Both] Sửa rồi xoá ghi chú cá nhân (cleanup QA-AUTOTEST)',
    'Medium',
    PRE_ACC + '\n- Có ghi chú tiền tố QA-AUTOTEST của chính user\n- D-01: dọn sau case',
    '1. Mở ghi chú QA-AUTOTEST (Web: icon **Ghi chú** trên thanh công cụ đáy phòng họp)\n2. Sửa nội dung thành QA-AUTOTEST đã sửa\n3. Lưu\n4. Xoá ghi chú đó\n5. Xác nhận danh sách không còn ghi chú vừa xoá',
    '3. Nội dung cập nhật đúng\n5. Ghi chú đã biến mất khỏi danh sách (cleanup xong)'
  ),
  tc(
    'UC-14 Lên lịch phiên họp (ngày/giờ) › [EP] Happy',
    'HKG_SM_53',
    '[Web] Tạo phiên nháp — set Ngày bắt đầu và Thời gian bắt đầu (và kết thúc) hợp lệ rồi lưu',
    'High',
    PRE_ACC +
      '\n- Nền tảng: Web only (CRUD phiên ngoài APK — D-07; Mobile → Not test)\n- User có quyền tạo phiên họp\n- Tiêu đề tiền tố QA-AUTOTEST…\n- Chọn ngày/giờ bắt đầu trong tương lai; kết thúc sau bắt đầu (cùng ngày hoặc ngày sau — theo form UI: Ngày bắt đầu* / Ngày kết thúc* / Thời gian bắt đầu / Thời gian kết thúc)',
    '1. Mở Thêm / Tạo phiên họp (Bản nháp)\n2. Nhập tiêu đề QA-AUTOTEST lịch smoke YYYYMMDD-HHmm\n3. Điền Ngày bắt đầu và Thời gian bắt đầu hợp lệ\n4. Điền Ngày kết thúc và Thời gian kết thúc sau thời điểm bắt đầu\n5. Lưu (nháp hoặc lưu theo nút UI)\n6. Chụp form đã lưu / chi tiết phiên',
    '5. Lưu thành công; phiên tồn tại ở Bản nháp (hoặc trạng thái sau lưu theo UI).\n6. Evidence thấy đúng ngày/giờ đã nhập.\n★ Sau case hoặc cuối batch: xoá/thu hồi phiên QA-AUTOTEST (D-01).'
  ),
  tc(
    'UC-14 Lên lịch phiên họp (ngày/giờ) › [EP] Happy',
    'HKG_SM_54',
    '[Web] Sau khi lưu lịch — chi tiết/lịch hiển thị đúng ngày giờ đã set',
    'High',
    PRE_ACC +
      '\n- Web\n- Có phiên QA-AUTOTEST vừa tạo ở HKG_SM_53 (hoặc tạo lại cùng bước) với ngày/giờ đã ghi nhật ký\n- Nếu SM_53 Failed/Blocked → case này Blocked, không Failed',
    '1. Mở chi tiết phiên QA-AUTOTEST vừa lưu\n2. Đọc Ngày/Thời gian bắt đầu và kết thúc trên UI\n3. Mở Lịch / danh sách phiên — tìm phiên theo tiêu đề\n4. Đối chiếu khung thời gian hiển thị với nhật ký lúc tạo',
    '2–4. Ngày giờ trên chi tiết và trên lịch khớp nhật ký đã set (sai lệch so với đã nhập = Failed).\nKhông tự suy «đủ sớm / đủ muộn».'
  ),
  tc(
    'UC-14 Lên lịch phiên họp (ngày/giờ) › [EG] Ngày giờ không hợp lý',
    'HKG_SM_55',
    '[Web] Không lưu được khi Thời gian kết thúc trước Thời gian bắt đầu (cùng ngày)',
    'High',
    PRE_ACC +
      '\n- Web · form tạo/sửa phiên\n- Cùng một Ngày bắt đầu = Ngày kết thúc\n- Giờ kết thúc < giờ bắt đầu (ví dụ bắt đầu 15:00, kết thúc 14:00)',
    '1. Mở form tạo hoặc sửa phiên\n2. Điền đủ field bắt buộc khác (tiêu đề QA-AUTOTEST…)\n3. Set cùng ngày; giờ kết thúc trước giờ bắt đầu\n4. Nhấn Lưu\n5. Chép thông báo / validation UI vào evidence',
    '4. Không lưu thành công (hoặc không chuyển sang trạng thái đã lưu).\n5. Có validation/thông báo lỗi — ghi đúng chuỗi UI, không bịa trước khi chạy.'
  ),
  tc(
    'UC-14 Lên lịch phiên họp (ngày/giờ) › [EG] Ngày giờ không hợp lý',
    'HKG_SM_56',
    '[Web] Không lưu được khi Ngày kết thúc trước Ngày bắt đầu',
    'High',
    PRE_ACC +
      '\n- Web · form tạo/sửa phiên\n- Ngày kết thúc < Ngày bắt đầu (ví dụ bắt đầu 22/08/2026, kết thúc 20/08/2026)',
    '1. Mở form tạo hoặc sửa phiên\n2. Điền tiêu đề QA-AUTOTEST…\n3. Set Ngày kết thúc trước Ngày bắt đầu (giờ tùy ý)\n4. Nhấn Lưu\n5. Chép thông báo UI vào evidence',
    '4. Không lưu thành công.\n5. Có validation/thông báo — ghi đúng chuỗi UI.'
  ),
  tc(
    'UC-14 Lên lịch phiên họp (ngày/giờ) › [EG] Ngày giờ không hợp lý',
    'HKG_SM_57',
    '[Web] Không lưu được khi bỏ trống Ngày bắt đầu hoặc Thời gian bắt đầu (field bắt buộc)',
    'Medium',
    PRE_ACC +
      '\n- Web · form tạo phiên\n- Figma/form có Ngày bắt đầu* (bắt buộc); điền đủ field khác hợp lệ',
    '1. Mở form tạo phiên\n2. Nhập tiêu đề QA-AUTOTEST…\n3. Để trống Ngày bắt đầu (hoặc Thời gian bắt đầu nếu UI tách và bắt buộc)\n4. Điền các field khác tối thiểu nếu cần\n5. Nhấn Lưu\n6. Chép validation UI',
    '5. Không lưu thành công.\n6. Có chỉ báo field bắt buộc / thông báo lỗi trên đúng field để trống.\nNếu UI gộp ngày+giờ một control → để trống control đó.'
  ),
  tc(
    'UC-14 Lên lịch phiên họp (ngày/giờ) › [EG] Ngày giờ không hợp lý',
    'HKG_SM_58',
    '[Web] Thời gian bắt đầu trong quá khứ — ghi nhận chặn hoặc cho phép (không Fail oan)',
    'Medium',
    PRE_ACC +
      '\n- Web · form tạo/sửa phiên\n- Spec chưa chốt có cấm quá khứ hay không → không tự đặt ngưỡng; chỉ quan sát hành vi\n- Ví dụ: Ngày/giờ bắt đầu = hôm qua hoặc 1 giờ trước (theo đồng hồ máy chạy test)',
    '1. Mở form tạo phiên\n2. Nhập tiêu đề QA-AUTOTEST quá khứ …\n3. Set Thời gian bắt đầu trong quá khứ; kết thúc sau bắt đầu\n4. Nhấn Lưu\n5. Ghi: bị chặn (kèm chuỗi UI) hay lưu thành công',
    '5. Một trong hai kết cục hợp lệ để Passed:\n(a) Hệ thống chặn + có thông báo — evidence chuỗi UI; hoặc\n(b) Hệ thống cho lưu — evidence phiên đã lưu với đúng thời điểm quá khứ, ghi chú «cho phép quá khứ».\nFailed chỉ khi lưu thành công nhưng hiển thị sai ngày/giờ đã nhập, hoặc crash/lỗi 5xx không thông báo.\nKhông Failed chỉ vì «nên cấm quá khứ» khi spec chưa chốt.'
  ),
];

const ALL_TEST_CASES = TEST_CASES.concat(BO_SUNG)
  .concat(BO_SUNG_SHELL)
  .concat(BO_SUNG_MISSING)
  .concat(BO_SUNG_ADMIN)
  .concat(FULL_REG)
  .concat(ET_CHARTERS);

async function main() {
  validateTestCases(ALL_TEST_CASES);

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

  for (const rowTc of ALL_TEST_CASES) {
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
    feature: 'HKG_shared',
    prefix: 'HKG_SM + HKG_REG + HKG_ET',
    count: ALL_TEST_CASES.length,
    smoke: TEST_CASES.length + BO_SUNG.length + BO_SUNG_SHELL.length + BO_SUNG_MISSING.length + BO_SUNG_ADMIN.length,
    fullReg: FULL_REG.length,
    etCharters: ET_CHARTERS.length,
    cases: ALL_TEST_CASES,
  };
  fs.writeFileSync(path.join(OUT_DIR, `.draft_HKG_shared.json`), JSON.stringify(draft, null, 2), 'utf8');

  console.log(
    `OK ${OUTPUT_PATH} (${ALL_TEST_CASES.length} TC = ${TEST_CASES.length} smoke gốc + ${BO_SUNG.length} gap + ${BO_SUNG_SHELL.length} shell + ${BO_SUNG_MISSING.length} missing + ${BO_SUNG_ADMIN.length} admin + ${FULL_REG.length} full REG + ${ET_CHARTERS.length} ET charter)`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
