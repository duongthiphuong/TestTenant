// Hồi quy phiếu theo D-105 E22 — HKG_PLB_80… · người được cử ĐV biểu quyết = phiếu
const { TD_MOI, TEN, c } = require('./_chung');

const BASE = 'https://imeeting.ddns.net';
const DN_ADMIN = '- Đăng nhập `admin_A` tại ' + BASE + '/auth/login';
const G = 'UC-D105 Biểu quyết đơn vị › [EP] Người được cử (D-105)';

module.exports = [
  c(G, 'HKG_PLB_80', 'Phiếu trong phiên mời ĐV — A và B được cử đều gửi được phiếu; mẫu số đếm 2', 'P0',
    [DN_ADMIN, '- Phiên Đang diễn ra/Công bố cho chạy phiếu', '- ĐV QA đã phân công A+B', '- Có phiếu gắn phiên'],
    TD_MOI + ' · ' + TEN('PLB_80'),
    ['A mở phiếu → gửi', 'B mở phiếu → gửi', 'Điều hành xem đã biểu quyết'],
    { 3: 'Đã biểu quyết tăng 2; không chỉ 1 phiếu đại diện QL lịch (D-105 thay R-34)' }, 'EP', 'Regression', 'D-105 PLB-BR01'),
  c(G, 'HKG_PLB_81', 'Chi tiết người biểu quyết từ ĐV — nhãn `Tên > Đơn vị`', 'P1',
    [DN_ADMIN, '- Đã có ≥1 phiếu từ người cử ĐV'],
    TD_MOI,
    ['Mở Xem chi tiết cá nhân/đơn vị/nhóm biểu quyết'],
    { 1: 'Dòng có `Tên > Đơn vị` theo D-105 E18' }, 'EP', 'Regression', 'D-105'),
  c(G, 'HKG_PLB_82', 'QL lịch / trưởng chưa được cử — không mặc định thay cả ĐV biểu quyết 1 phiếu thay A+B', 'P1',
    [DN_ADMIN, '- Phiên mời ĐV, đã cử A+B, trưởng/QL chưa tự phân công mình'],
    TD_MOI,
    ['Trưởng hoặc quan_ly mở phiếu của phiên', 'Đọc quyền gửi phiếu'],
    { 2: 'Không gửi thay làm 1 phiếu đơn vị nuốt quyền A+B. Nếu UI cho gửi khi chưa cử → Failed theo D-105 E22' }, 'DT', 'Regression', 'D-105'),
];
