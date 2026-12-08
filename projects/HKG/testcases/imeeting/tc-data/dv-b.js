// Wave 1b checklist Đơn vị — Jordan #1 · #13 · QA «tất cả» 2026-11-26
const { TD_MOI, TD_HIENCO, TEN, LANE_SEC, SAN, sauCase, c } = require('./_chung');
const BASE = 'https://imeeting.ddns.net';
const DN_ADMIN = '- Đăng nhập `admin_A` tại ' + BASE + '/auth/login';
const MO = '- Mở «Quản trị hệ thống › Đơn vị» (`/admin/identity/organization-units`)';
const P = [DN_ADMIN, MO];
const SC = sauCase('xóa đơn vị «QA-AUTOTEST <MÃ> <RUN_ID>…» vừa tạo');
const TAO = (id) => 'Bấm «Thêm mới» → Tên = `QA-AUTOTEST ' + id + ' <RUN_ID>` → Lưu';
/** Rule QA 26/11: trưởng bắt buộc trên popup Thêm thành viên (L-148 #8817). */
const GAN = 'Tab «Thành viên» → «Thêm thành viên» → chọn trưởng `QA-AUTOTEST Chủ trì` (bắt buộc trên popup) → Thêm. Thiếu control trưởng → Failed #8817, không né Cấu hình';

const G = {
  cl: 'UC-02 Thêm đơn vị › [CL] Checklist textbox / nút / Enter (wave 1b)',
  xss: 'UC-07 Phân quyền › [AUTHZ] XSS tên đơn vị',
  sx: 'UC-01 Danh sách & cây › [CL] Nút Sắp xếp (phát sinh #13)',
};

module.exports = [
  c(G.cl, 'HKG_DV_30', 'Focus ô Tên đơn vị khi mở Thêm mới — gõ được ngay', 'P2', P, TD_HIENCO,
    ['Bấm «Thêm mới»', 'Gõ ngay `QA` không click ô'], { 2: 'Ký tự vào ô Tên (checklist 1); không được → Failed' }, 'CL', 'Positive', 'Jordan #1 · checklist 1'),
  c(G.cl, 'HKG_DV_31', 'Tên đơn vị có dấu * bắt buộc trên form', 'P2', P, TD_HIENCO,
    ['Bấm «Thêm mới»', 'Đọc nhãn Tên đơn vị'], { 2: 'Có dấu * hoặc tương đương bắt buộc' }, 'CL', 'Positive', 'checklist 1'),
  c(G.cl, 'HKG_DV_32', 'Enter trên form Thêm mới khi đã nhập tên hợp lệ → Lưu', 'P2', P, TD_MOI + ' · ' + TEN('DV_32'),
    ['Thêm mới → Tên = `QA-AUTOTEST DV_32 <RUN_ID>`', 'Nhấn Enter (focus ô tên hoặc nút Lưu)', 'Đọc cây'],
    { 2: 'Lưu thành công hoặc tương đương bấm Lưu', 3: 'Có node; gán trưởng qua popup Thêm TV rồi ' + SC }, 'CL', 'Positive', 'checklist 1 Enter'),
  c(G.cl, 'HKG_DV_33', 'Tên đơn vị cắt khoảng trắng đầu/cuối — ghi nhận trim hay giữ', 'P2', P, TD_MOI + ' · tên `  QA-AUTOTEST DV_33 <RUN_ID>  `',
    ['Thêm mới → nhập tên có space đầu cuối → Lưu', 'Đọc tên trên cây'],
    'Ghi nhận trim hay giữ space. Không bịa. ' + SAN + '; ' + SC, 'EP', 'Validation', 'checklist 2.1'),
  c(G.cl, 'HKG_DV_34', 'Tên trùng đơn vị QA khác — ghi nhận cho trùng hay chặn', 'P1', P, TD_MOI + ' · hai lần cùng tên ' + TEN('DV_34'),
    [TAO('DV_34'), GAN, 'Thêm mới lại cùng đúng tên `QA-AUTOTEST DV_34 <RUN_ID>` → Lưu'],
    'Ghi nhận: chặn trùng / cho trùng. Spec chưa chốt unique tên → không Failed chỉ vì cho trùng; ' + SC, 'EG', 'Validation', 'K-01'),
  c(G.cl, 'HKG_DV_35', 'Back trình duyệt sau Lưu thành công — không tạo bản ghi trùng', 'P2', P, TD_MOI + ' · ' + TEN('DV_35'),
    [TAO('DV_35'), 'Back trình duyệt', 'Ô tìm `QA-AUTOTEST DV_35 <RUN_ID>`', 'Đếm node khớp'],
    { 4: 'Đúng 1 (không nhân bản); ' + SC }, 'EG', 'Negative', 'checklist 1 Back'),
  c(G.cl, 'HKG_DV_36', 'Rời trang khi đang gõ tên chưa Lưu — ghi nhận cảnh báo mất dữ liệu', 'P3', P, TD_MOI,
    ['Thêm mới → gõ `QA-AUTOTEST DV_36 <RUN_ID>`', 'Bấm menu khác / đóng'], 'Ghi nhận có/không confirm. ' + SAN, 'CL', 'Positive', 'checklist 1'),
  c(G.xss, 'HKG_DV_37', '[security] XSS trong tên đơn vị — hiện chữ, không chạy script', 'P1', [LANE_SEC].concat(P), TD_MOI + ' · `<img src=x onerror=alert(1)>`',
    ['Thêm mới → Tên = `QA-AUTOTEST DV_37 <RUN_ID> <img src=x onerror=alert(1)>` → Lưu', 'Đọc cây và tab'],
    { 2: 'Dạng chữ; không alert; tab ≠ XSS. Chưa gọi lane → Not test; ' + SC }, 'AUTHZ', 'Security', 'Jordan #1 · checklist 19'),
  c(G.sx, 'HKG_DV_38', 'Nút Sắp xếp trên màn Đơn vị — vào chế độ sắp xếp trên list (lên/xuống hoặc kéo thả)', 'P2', P, TD_HIENCO,
    ['Bấm «Sắp xếp» (Observed)', 'Đọc list đơn vị: nút lên/xuống và/hoặc kéo thả; nút «Xong sắp xếp»', 'Bấm «Xong sắp xếp»'],
    { 1: 'Vào chế độ sắp xếp trên list (không bắt buộc modal/drawer — N-32)', 2: 'Có lên/xuống hoặc kéo thả + «Xong sắp xếp»; ' + SAN + '. Không đổi thứ tự dữ liệu dùng chung nếu không chắc dọn được', 3: 'Thoát chế độ sắp xếp' }, 'CL', 'Exploratory', 'Jordan #13 · N-32'),
];
