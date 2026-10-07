'use strict';
/** TC bổ sung Jordan #11/#12/#16 — hậu tố ID, không đánh số lại REG_212…290 */
const { buildAll } = require('./_reg-builder');

const F01 = 'MOD-F01';
const F01T = 'Cấu hình phiên họp';
const F03 = 'MOD-F03';
const F03T = 'Màn hình chờ';
const F04 = 'MOD-F04';
const F04T = 'Ủy quyền ma trận';
const F05 = 'MOD-F05';
const F05T = 'Tham gia phiên — điều hành & phát biểu';
const F08 = 'MOD-F08';
const F08T = 'Loại phiên & Phòng họp';

const SUPPLEMENT_META = [
  {
    id: '005_1',
    mod: F01,
    modTitle: F01T,
    tag: 'EG',
    branch: 'Vòng đời phiên',
    name: '✗ Xóa phiên khi trạng thái Đã kết thúc (D-09)',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'admin_A',
    phi: 'QA-AUTOTEST-REG-F01-ended',
    steps:
      '1. Chuẩn bị phiên `QA-AUTOTEST-REG-F01-ended` ở trạng thái **Đã kết thúc**\n' +
      '2. Đăng nhập người tạo\n' +
      '3. Mở phiên → thử **Xóa**\n' +
      '4. Quan sát UI\n' +
      '5. Chụp evidence',
    expectedResult:
      '3. Ghi nhận nhánh (a) ẩn/disable · (b) chặn + thông báo · (c) xóa được (= lỗ hổng D-09).\n' +
      '4. Nhánh (c) = **Failed**. Dữ liệu không đổi nếu (a)/(b).\n' +
      '5. Ghi text thông báo thật.',
  },
  {
    id: '082_1',
    mod: F03,
    modTitle: F03T,
    tag: 'EG',
    branch: 'Trạng thái tham dự',
    groupTag: 'ST/EG',
    name: '✗ Xác nhận tham gia trên phiên đã hủy',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'thanh_vien',
    phi: 'QA-AUTOTEST-REG-F03-cancelled',
    steps:
      '1. Chuẩn bị phiên **Đã hủy**\n2. User mở màn chờ\n3. Thử **Xác nhận tham gia**\n4. Chụp evidence',
    expectedResult: '3. Không xác nhận được. Thành công = **Failed**.',
  },
  {
    id: '082_2',
    mod: F03,
    modTitle: F03T,
    tag: 'EG',
    branch: 'Trạng thái tham dự',
    groupTag: 'ST/EG',
    name: '✗ Đổi trạng thái tham dự sau khi phiên đã kết thúc',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'thanh_vien',
    phi: 'QA-AUTOTEST-REG-F03-finished',
    steps: '1. Phiên **Đã kết thúc**\n2. Thử Xác nhận/Báo vắng\n3. Chụp evidence',
    expectedResult: '2. Không đổi được. Thành công = **Failed**.',
  },
  {
    id: '106_1',
    mod: F04,
    modTitle: F04T,
    tag: 'EG',
    branch: 'Kiểu 2 — QL lịch đơn vị',
    groupTag: 'ST/EG',
    name: '✗ QL đơn vị ủy quyền cho chính mình',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'quan_ly',
    steps: '1. `quan_ly` mở ủy quyền kiểu 2\n2. Chọn **chính mình**\n3. Gửi\n4. Evidence',
    expectedResult: '3. Không gửi được. Thành công = **Failed**.',
  },
  {
    id: '106_2',
    mod: F04,
    modTitle: F04T,
    tag: 'EG',
    branch: 'Kiểu 2 — QL lịch đơn vị',
    groupTag: 'ST/EG',
    name: '✗ Ủy quyền kiểu 2 trên phiên đã bắt đầu',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'quan_ly',
    meeting: true,
    observe: true,
    steps: '1. Phiên đang diễn ra\n2. QL gửi ủy quyền kiểu 2\n3. Ghi nhánh UI\n4. Evidence',
    expectedResult: '2. Ghi nhánh — spec chưa chốt → Blocked nếu không rõ, không tự Failed.',
  },
  {
    id: '106_3',
    mod: F04,
    modTitle: F04T,
    tag: 'EG',
    branch: 'Kiểu 2 — QL lịch đơn vị',
    groupTag: 'ST/EG',
    name: '✗ Hủy ủy quyền kiểu 2 sau khi người nhận đã điểm danh',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'quan_ly',
    observe: true,
    steps:
      '1. Ủy quyền đã đồng ý + người nhận đã điểm danh\n2. QL hủy ủy quyền\n3. Kiểm điểm danh\n4. Evidence',
    expectedResult: '2–3. Ghi hành vi; mâu thuẫn trạng thái → Blocked nếu spec chưa chốt.',
  },
  {
    id: '118_1',
    mod: F05,
    modTitle: F05T,
    tag: 'EG',
    branch: 'Điều hành chương trình',
    groupTag: 'ST/EG',
    name: '✗ Bắt đầu lại nội dung đã kết thúc',
    pri: 'Medium',
    plat: 'Both',
    invalid: true,
    meeting: true,
    observe: true,
    steps: '1. Kết thúc nội dung 1\n2. Thử bắt đầu lại\n3. Evidence',
    expectedResult: '2. Chặn hoặc ghi nhận — spec chưa chốt → Blocked.',
  },
  {
    id: '118_2',
    mod: F05,
    modTitle: F05T,
    tag: 'EG',
    branch: 'Điều hành chương trình',
    groupTag: 'ST/EG',
    name: '✗ Điểm danh sau khi phiên đã kết thúc',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    steps: '1. Phiên đã kết thúc\n2. Thử điểm danh\n3. Evidence',
    expectedResult: '2. Không điểm danh được. Thành công = **Failed**.',
  },
  {
    id: '211_1',
    mod: F08,
    modTitle: F08T,
    tag: 'BVA',
    branch: 'Sức chứa phòng',
    name: '✗ Sức chứa = -1',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'admin_A',
    objectLabel: 'phòng',
    steps: '1. Form phòng\n2. Sức chứa = `-1`\n3. Lưu\n4. Evidence',
    expectedResult: '3. Không lưu số âm. Lưu được = mở lại đọc — âm = **Failed**.',
  },
  {
    id: '211_2',
    mod: F08,
    modTitle: F08T,
    tag: 'BVA',
    branch: 'Sức chứa phòng',
    name: '✗ Sức chứa = 1.5 (thập phân)',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'admin_A',
    objectLabel: 'phòng',
    steps: '1. Sức chứa = `1.5`\n2. Lưu\n3. Evidence',
    expectedResult: '2. Chặn hoặc ghi giá trị lưu thực.',
  },
  {
    id: '211_3',
    mod: F08,
    modTitle: F08T,
    tag: 'BVA',
    branch: 'Sức chứa phòng',
    name: '✗ Sức chứa = 1e10 (ký hiệu KH)',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'admin_A',
    objectLabel: 'phòng',
    steps: '1. Sức chứa = `1e10`\n2. Lưu\n3. Evidence',
    expectedResult: '2. Chặn hoặc ghi giá trị lưu thực.',
  },
  {
    id: '211_4',
    mod: F08,
    modTitle: F08T,
    tag: 'BVA',
    branch: 'Sức chứa phòng',
    name: 'Sức chứa = 1 (biên dưới hợp lệ)',
    pri: 'Medium',
    plat: 'Web',
    invalid: false,
    actor: 'admin_A',
    objectLabel: 'phòng',
    phi: 'QA-AUTOTEST-phong-bva-min',
    steps: '1. Tạo phòng sức chứa 1\n2. Lưu\n3. Mở lại\n4. Evidence',
    expectedResult: '3. Giá trị = **1**.\n★ Xoá phòng QA-AUTOTEST — D-01',
  },
  {
    id: '211_5',
    mod: F08,
    modTitle: F08T,
    tag: 'BVA',
    branch: 'Sức chứa phòng',
    name: '✗ Sức chứa = 0',
    pri: 'Medium',
    plat: 'Web',
    invalid: true,
    actor: 'admin_A',
    objectLabel: 'phòng',
    steps: '1. Sức chứa = `0`\n2. Lưu\n3. Evidence',
    expectedResult: '2. Không lưu 0. Lưu 0 = **Failed**.',
  },
];

function supplementCatalog() {
  return SUPPLEMENT_META;
}

function buildSupplementCases() {
  return buildAll(SUPPLEMENT_META);
}

module.exports = { supplementCatalog, buildSupplementCases, SUPPLEMENT_META };
