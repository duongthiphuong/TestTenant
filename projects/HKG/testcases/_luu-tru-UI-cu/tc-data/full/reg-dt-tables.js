'use strict';
/** Bảng quyết định DT — tham chiếu README §4.2 và blueprint F01/F02/F04 */

const F01_TOGGLE =
  'Bảng quyết định — Toggle «Công bố» × quyền chuẩn bị TL (dùng chung REG_015…018)\n' +
  '| Toggle Công bố | Thêm TL trước công bố | Gửi duyệt TL trước công bố |\n' +
  '|----------------|----------------------|----------------------------|\n' +
  '| off            | ✔ cho phép           | ✔ cho phép                 |\n' +
  '| on             | ✘ không cho phép     | ✘ không cho phép           |\n' +
  'Nguồn: README §4 · REG_015/016 = nhánh hợp lệ · REG_017/018 = nhánh ✗';

const F02_VISIBILITY =
  'Bảng quyết định — quyền xem tài liệu phiên (dùng chung REG_051…062)\n' +
  '| Vai                   | TL đã duyệt | TL Chờ duyệt của mình | TL Chờ duyệt của người khác | TL bị từ chối |\n' +
  '|-----------------------|-------------|-----------------------|-----------------------------|---------------|\n' +
  '| Người dự              | ✔           | ✔                     | ✘                           | ✘             |\n' +
  '| Đại diện đơn vị       | ✔           | ✔                     | ✔ (trong đơn vị)            | ✔ (trong đơn vị) |\n' +
  '| Duyệt viên (chủ đề)   | ✔           | ✔                     | ✔ (chủ đề được gán)         | ✔ (chủ đề)    |\n' +
  '| Chủ trì / thư ký / QT | ✔           | ✔                     | ✔                           | ✔             |\n' +
  '| Khách mời             | ✔ (công khai)| ✔                    | ✘                           | ✘             |\n' +
  '| Hỗ trợ                | ✔ (chỉ xem) | ✘                     | ✘                           | ✘             |\n' +
  'Nguồn: README §4.2. Ô nào README không nói → ghi «⚠ chưa chốt» + mở câu hỏi, KHÔNG tự điền (K-01).\n' +
  'REG_051 = dòng Người dự · REG_052 = Đại diện đơn vị · … REG_062 = IDOR (ngoài ma trận)';

const F04_COMBOS =
  'Ma trận 8 tổ hợp ủy quyền (sheet Phân tích ủy quyền — REG_095…102)\n' +
  '| Combo | Nguồn ủy quyền | Đích nhận |\n' +
  '|-------|----------------|----------|\n' +
  '| 1     | Cá nhân        | Cá nhân đã mời |\n' +
  '| 2     | Cá nhân        | Cá nhân chưa mời |\n' +
  '| 3     | Cá nhân        | Đơn vị đã mời |\n' +
  '| 4     | Cá nhân        | Đơn vị chưa mời |\n' +
  '| 5     | Đơn vị (QL lịch)| Thành viên đơn vị |\n' +
  '| 6     | Hai đơn vị     | QL đơn vị A ủy quyền |\n' +
  '| 7     | Đa nguồn       | Nhận nhiều — đồng ý một hủy còn lại |\n' +
  '| 8     | Đa nguồn       | Từ chối một nhánh |';

const DT_ROW = {
  15: 'off → thêm TL trước công bố',
  16: 'on → thêm TL chỉ sau công bố',
  17: '✗ toggle on + thêm TL trước công bố',
  18: '✗ toggle on + gửi duyệt TL trước công bố',
  51: 'Người dự — chỉ TL đã duyệt + TL của mình',
  52: 'Đại diện đơn vị — + TL trong đơn vị',
  53: 'Duyệt viên — hàng chờ chủ đề mình',
  54: 'Chủ trì/thư ký/QT — thấy tất cả',
  55: '✗ Người dự — không thấy TL Chờ duyệt người khác',
  56: '✗ Khách mời — không thấy TL nội bộ chưa duyệt',
  57: 'Hỗ trợ — xem được, không thêm/sửa',
  58: 'Quản trị phiên — sửa TL mọi trạng thái',
  59: 'Ghi chú cá nhân đồng bộ chú thích TL',
  60: 'Tải xuống / in TL đã duyệt',
  61: 'Version/history TL (nếu UI có)',
  62: '✗ IDOR link TL phiên khác',
  95: 'Combo 1',
  96: 'Combo 2',
  97: 'Combo 3',
  98: 'Combo 4',
  99: 'Combo 5',
  100: 'Combo 6',
  101: 'Combo 7',
  102: 'Combo 8',
};

function dtTableFor(id) {
  if (id >= 15 && id <= 18) return F01_TOGGLE;
  if (id >= 51 && id <= 62) return F02_VISIBILITY;
  if (id >= 95 && id <= 102) return F04_COMBOS;
  return '';
}

function dtRowLabel(id) {
  return DT_ROW[id] || '';
}

module.exports = { F01_TOGGLE, F02_VISIBILITY, F04_COMBOS, dtTableFor, dtRowLabel };
