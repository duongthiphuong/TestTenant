// Hồi quy Ủy quyền theo D-105 — HKG_UQ_88… · F23-D · không regenerate cả sheet UQ
const { TD_MOI, TEN, c } = require('./_chung');

const BASE = 'https://imeeting.ddns.net';
const DN = (a) => '- Đăng nhập `' + a + '` tại ' + BASE + '/auth/login';
const G = 'UC-D105 Hồi quy Đơn vị / trưởng › [CROSS] D-105';

module.exports = [
  c(G, 'HKG_UQ_88', 'Phiên mời ĐV — đại diện phân công trên màn chờ dùng luồng Ủy quyền; chọn được nhiều TV ĐV', 'P0',
    [DN('admin_A'), '- Đơn vị QA có trưởng + ≥2 TV', '- Phiên Công bố mời đúng ĐV'],
    TD_MOI + ' · phiên ' + TEN('UQ_88'),
    ['Trưởng ĐV mở màn chờ phiên', 'Bấm «Ủy quyền thay mặt» (hoặc nhãn phân công tương đương)', 'Chọn 2 thành viên ĐV → Lưu', 'Đọc Đã ủy quyền'],
    { 3: 'Lưu được 2 người (D-105 D13/D17)', 4: 'Đếm ≥2' }, 'CROSS-B', 'Regression', 'D-105'),
  c(G, 'HKG_UQ_89', 'quan_ly là QL lịch nhưng không phải trưởng ĐV — không mặc định nhận lời mời ĐV thay trưởng', 'P0',
    [DN('admin_A'), '- Trưởng ≠ quan_ly trên cùng ĐV QA', '- Phiên Công bố mời ĐV'],
    TD_MOI,
    ['Đọc chuông `quan_ly`', 'Đọc chuông trưởng ĐV'],
    { 1: 'quan_ly không có TB lời mời ĐV mặc định', 2: 'Trưởng có TB (khớp HKG_MOI_25)' }, 'DT', 'Regression', 'D-105 vs D-26'),
  c(G, 'HKG_UQ_90', 'Người được cử ĐV không ủy quyền tiếp — không đi thì Từ chối (không ủy quyền nhiều/tiếp)', 'P2',
    [DN('admin_A'), '- Phiên mời ĐV, trưởng đã phân công A đi thay ĐV'],
    TD_MOI,
    ['A mở màn chờ phiên', 'Đọc nút: không có «Ủy quyền thay mặt» / «Ủy quyền đại diện» để ủy tiếp', 'Nếu còn nút: thử Lưu ủy quyền tiếp → phải chặn'],
    { 2: 'Không có nút ủy quyền tiếp (PASS)', 3: 'Nếu còn nút mà Lưu được thêm người → Failed' }, 'CROSS-A', 'Regression', 'D-105 · QA 03/12'),
  c(G, 'HKG_UQ_91', 'TV ĐV chưa được cử mở URL màn chờ phiên mời ĐV → bị chặn', 'P0',
    [DN('admin_A'), '- Phiên mời ĐV, chưa phân công C'],
    TD_MOI,
    ['Lấy URL màn chờ phiên', 'Đăng nhập C → dán URL'],
    { 2: 'Không vào được như người dự (403/unauthorized/redirect) — D-105 D15-B' }, 'AUTHZ', 'Regression', 'D-105'),
  c(G, 'HKG_UQ_92', 'Đổi trưởng giữa chừng — trưởng mới thao tác ủy quyền/phân công được; trưởng cũ không', 'P1',
    [DN('admin_A'), '- Phiên Công bố mời ĐV', '- Đổi trưởng như HKG_DV_17 / MOI_11'],
    TD_MOI,
    ['Trưởng mới mở màn chờ → Ủy quyền', 'Trưởng cũ thử cùng thao tác'],
    { 1: 'Trưởng mới thao tác được', 2: 'Trưởng cũ không còn quyền trưởng trên phiên' }, 'ST', 'Regression', 'D-105 A2'),
];
