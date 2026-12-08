// Sheet «Nhóm tổng hợp» — HKG_NTG_01… · blueprint_DonVi_NhomTongHop_20261126 · D-105 · QA «gen hết» 2026-11-26
const { TD_MOI, TD_HIENCO, TEN, LANE_SEC, SAN, sauCase, c } = require('./_chung');

const BASE = 'https://imeeting.ddns.net';
const DN_ADMIN = '- Đăng nhập `admin_A` tại ' + BASE + '/auth/login';
const MO = '- Mở «Quản trị hệ thống › Nhóm tổng hợp» (`/admin/identity/group-generals`)';
const P = [DN_ADMIN, MO];
const SC = sauCase('xóa nhóm «QA-AUTOTEST <MÃ> <RUN_ID>…» vừa tạo; lọc Mã/Tên → 0 dòng');
const MOFORM = 'Bấm «Thêm mới»';
// D-105/D-106 · L-152: tạo nhóm bắt buộc ≥1 TV
const TAO = (id, extra = '') =>
  MOFORM +
  ' → Tên nhóm = `QA-AUTOTEST ' +
  id +
  ' <RUN_ID>`' +
  extra +
  ' → «Thêm thành viên» chọn `QA-AUTOTEST Thành viên` (hoặc chu_tri) → Lưu';
const TIM_TEN = (kw) => 'Ô «Nhập tên nhóm tổng hợp» gõ `' + kw + '` → chờ lọc / Enter';
const TIM_MA = (kw) => 'Ô «Nhập mã nhóm tổng hợp» gõ `' + kw + '` → chờ lọc / Enter';

const G = {
  u1: 'UC-01 Danh sách › [CL] Happy path & lưới',
  u2: 'UC-01 Danh sách › [CL] Lọc & Làm mới',
  u3: 'UC-02 Thêm mới › [EP] Happy path & thành viên',
  u4: 'UC-02 Thêm mới › [CL] Form & validation',
  u5: 'UC-03 Sửa / Xóa › [ST]',
  u6: 'UC-04 Phân quyền › [AUTHZ]',
};

module.exports = [
  c(G.u1, 'HKG_NTG_01', 'Mở danh sách nhóm tổng hợp — URL, cột, lọc; mặc định Thành phần Cá nhân+Đơn vị có list', 'P0', [DN_ADMIN], TD_HIENCO,
    ['Sidebar «Quản trị hệ thống» → «Nhóm tổng hợp»', 'Ghi URL', 'Đọc tiêu đề và cột', 'Đọc nút/lọc và giá trị mặc định «Chọn thành phần»', 'Đọc lưới (số dòng)'],
    {
      2: 'URL `/admin/identity/group-generals`',
      3: '«Danh sách nhóm tổng hợp»; cột Mã nhóm · Tên nhóm · Thành phần · Số thành viên · Hành động',
      4: '«Thêm mới», «Xóa bộ lọc»; ô mã, ô tên; **Thành phần mặc định đã chọn Cá nhân và Đơn vị** (L-153 #8828)',
      5: 'Lưới **không trống oan** khi hệ đã có nhóm (mặc định filter đúng); trống hoàn toàn khi DB không có nhóm → ghi nhận',
    },
    'CL', 'Happy path', 'D-105 · L-153 #8828'),
  c(G.u1, 'HKG_NTG_02', 'Tổng thể giao diện danh sách nhóm — bố cục, chính tả', 'P3', P, TD_HIENCO,
    ['Quan sát 1440×900'], { 1: 'Control thẳng hàng, không lỗi chính tả nhìn thấy' }, 'CL', 'Positive', 'checklist 1'),
  c(G.u1, 'HKG_NTG_03', 'Tab / Shift+Tab trên màn danh sách nhóm', 'P3', P, TD_HIENCO,
    ['Focus ô mã', 'Tab', 'Shift+Tab'], { 2: 'Thứ tự hợp lý', 3: 'Đi ngược được' }, 'CL', 'Positive', 'checklist 1'),
  c(G.u1, 'HKG_NTG_04', 'Zoom 80% · 120% · 200% không mất cột Hành động', 'P3', P, TD_HIENCO,
    ['Ctrl− 80%', 'Ctrl+ 120%', 'Ctrl+ 200%', 'Ctrl 0'], { 3: 'Còn cột Hành động hoặc thanh cuộn ngang' }, 'CL', 'Positive', 'checklist 1'),
  c(G.u1, 'HKG_NTG_05', 'Trạng thái trống — chữ «Trống» / empty state khi không có dòng', 'P2', P, TD_HIENCO,
    ['Nếu lưới đang có dữ liệu: lọc chuỗi không khớp', 'Đọc vùng giữa lưới'],
    { 2: 'Empty state rõ (Observed «Trống»); không trắng trang' }, 'GRID-A', 'Positive', 'checklist 15.4'),
  c(G.u1, 'HKG_NTG_06', 'Nhóm vừa tạo hiện đúng 5 cột; Số thành viên khớp số đã thêm', 'P0', P, TD_MOI + ' · nhóm ' + TEN('NTG_06') + ' · 2 thành viên chu_tri + thu_ky',
    [MOFORM, 'Tên = `QA-AUTOTEST NTG_06 <RUN_ID>`', 'Thêm thành viên: `QA-AUTOTEST Chủ trì`, `QA-AUTOTEST Thư ký` → Lưu', TIM_TEN('QA-AUTOTEST NTG_06 <RUN_ID>'), 'Đọc dòng'],
    { 4: 'Có dòng; Số thành viên = 2; Thành phần / mã hiện đúng UI; ' + SC }, 'GRID-A', 'Happy path', 'D-105 NTG-BR01'),
  c(G.u1, 'HKG_NTG_07', 'Phân trang mặc định — ghi nhận cỡ trang và nhãn tổng', 'P2', P, TD_HIENCO,
    ['Đọc nhãn phân trang và «N / trang»'], 'Ghi nhận số đo (Observed «10 / trang»). Không bịa kỳ vọng khác. ' + SAN, 'GRID-F', 'Positive', 'K-01'),

  c(G.u2, 'HKG_NTG_08', 'Lọc theo tên đầy đủ → đúng 1 dòng', 'P1', P, TD_MOI + ' · nhóm ' + TEN('NTG_08'),
    [TAO('NTG_08'), TIM_TEN('QA-AUTOTEST NTG_08 <RUN_ID>')], { 2: '1 dòng đúng nhóm; ' + SC }, 'EP', 'Happy path', 'checklist 2.6'),
  c(G.u2, 'HKG_NTG_09', 'Lọc theo mã nhóm hệ sinh (đọc từ dòng) → đúng 1 dòng', 'P1', P, TD_MOI + ' · nhóm ' + TEN('NTG_09'),
    [TAO('NTG_09'), 'Đọc Mã nhóm trên dòng', TIM_MA('(mã vừa đọc)')], { 3: '1 dòng đúng; ' + SC }, 'EP', 'Positive', 'D-105 mã tự sinh'),
  c(G.u2, 'HKG_NTG_10', 'Lọc tên không khớp → 0 dòng / Trống', 'P2', P, TD_HIENCO,
    [TIM_TEN('QA-AUTOTEST NTG-KHONG-' + Date.now())], { 1: '0 dòng hoặc Trống; ' + SAN }, 'EP', 'Negative', 'checklist 2.6'),
  c(G.u2, 'HKG_NTG_11', 'Xóa bộ lọc → về danh sách mặc định', 'P1', P, TD_MOI + ' · nhóm ' + TEN('NTG_11'),
    [TAO('NTG_11'), TIM_TEN('QA-AUTOTEST NTG_11 <RUN_ID>'), 'Bấm «Xóa bộ lọc»'],
    { 3: 'Ô lọc trống; danh sách về phạm vi mặc định (có thể còn nhóm khác); ' + SC }, 'CL', 'Positive', 'checklist 13.3 · D-55 tinh thần'),
  c(G.u2, 'HKG_NTG_12', 'Lọc Thành phần = Cá nhân và Đơn vị (cả hai) — list không trống oan', 'P0', P, TD_MOI + ' · nhóm ' + TEN('NTG_12') + ' (đã có TV)',
    [
      TAO('NTG_12'),
      'Xóa bộ lọc / về mặc định',
      'Mở «Chọn thành phần» → chọn **Cá nhân** và **Đơn vị** (cả hai)',
      'Đọc lưới + tìm tên `QA-AUTOTEST NTG_12 <RUN_ID>`',
    ],
    {
      4: 'Lưới hiện nhóm vừa tạo (và/hoặc nhóm hợp lệ khác). Trống dù đã có nhóm → Failed L-153 #8828 (lỗi điều kiện AND). ' + SC,
    },
    'EP', 'Business rule', 'L-153 #8828 · D-105'),
  c(G.u2, 'HKG_NTG_13', 'Icon làm mới / F5 giữ hoặc tải lại danh sách — ghi nhận', 'P3', P, TD_MOI + ' · nhóm ' + TEN('NTG_13'),
    [TAO('NTG_13'), 'Bấm icon làm mới nếu có; không có → F5'], { 2: SAN + '; nhóm vẫn tìm được; ' + SC }, 'CL', 'Positive', 'checklist 13.3'),

  c(G.u3, 'HKG_NTG_14', 'Thêm nhóm không TV → chặn; có TV + để trống Mã → hệ sinh mã; ô Mã disabled', 'P0', P, TD_MOI + ' · nhóm ' + TEN('NTG_14') + ' · TV thanh_vien',
    [
      MOFORM,
      'Để trống Mã nhóm',
      'Tên = `QA-AUTOTEST NTG_14 <RUN_ID>` → Lưu (chưa thêm TV)',
      '«Thêm thành viên» → `QA-AUTOTEST Thành viên` → Lưu',
      TIM_TEN('QA-AUTOTEST NTG_14 <RUN_ID>'),
      'Đọc Mã nhóm · thử click/focus/gõ ô Mã (form tạo sau lưu hoặc mở lại Sửa)',
    ],
    {
      3: '**Không** báo thành công ma: phải toast/validation bắt buộc TV; tìm list = 0 (L-152 #8827). Báo OK mà tìm không thấy → Failed',
      4: 'Tạo được',
      5: 'Có dòng, Số TV=1, có mã hệ sinh',
      6: 'Ô Mã **disabled hẳn** — không focus, không nháy con trỏ, không nhập (L-150 #8825); ' + SC,
    },
    'EP', 'Validation+Happy path', 'L-152 #8827 · L-150 #8825'),
  c(G.u3, 'HKG_NTG_15', 'Thêm nhóm + nhập mã tùy chọn QA → lưu đúng mã', 'P1', P, TD_MOI + ' · mã `QA-NTG15-<RUN_ID>` · tên ' + TEN('NTG_15') + ' · ≥1 TV',
    [MOFORM, 'Mã = `QA-NTG15-<RUN_ID>`', 'Tên = `QA-AUTOTEST NTG_15 <RUN_ID>`', 'Thêm ≥1 TV → Lưu', TIM_MA('QA-NTG15-<RUN_ID>')],
    { 4: '1 dòng đúng mã; trùng mã hệ khác → ghi nhận chặn; ' + SC }, 'EP', 'Positive', 'D-105'),
  c(G.u3, 'HKG_NTG_16', 'Thêm thành viên User vào nhóm → đếm tăng; không có trưởng nhóm', 'P0', P, TD_MOI + ' · nhóm ' + TEN('NTG_16') + ' · TV thanh_vien + ho_tro',
    [MOFORM, 'Tên = `QA-AUTOTEST NTG_16 <RUN_ID>`', '«Thêm thành viên» → chọn `QA-AUTOTEST Thành viên`, `QA-AUTOTEST Hỗ trợ` → Lưu', 'Đọc form/danh sách: không có field trưởng nhóm'],
    { 3: 'Số thành viên = 2; không UI trưởng nhóm (D-105 A3); ' + SC }, 'EP', 'Business rule', 'D-105 NTG-BR01/02'),
  c(G.u3, 'HKG_NTG_17', 'Cùng user thuộc hai nhóm QA — cả hai nhóm đếm có user', 'P1', P, TD_MOI + ' · nhóm A/B · user `QA-AUTOTEST Người được ủy quyền`',
    [TAO('NTG_17') + 'A + thêm `QA-AUTOTEST Người được ủy quyền`', TAO('NTG_17') + 'B + thêm cùng user', 'Đọc Số thành viên hai nhóm'],
    { 3: 'Cả hai ≥ 1 và có đúng user; ' + SC }, 'EP', 'Business rule', 'D-105 B6'),
  c(G.u3, 'HKG_NTG_18', 'Picker Thêm thành viên nhóm có Cá nhân và Đơn vị', 'P1', P, TD_MOI + ' · nhóm ' + TEN('NTG_18'),
    [MOFORM, 'Mở «Thêm thành viên»', 'Đọc loại lựa chọn (Cá nhân / Đơn vị / …)'],
    { 2: 'Có loại Cá nhân (User) và Đơn vị — được thêm thành viên là đơn vị (D-105 siết 07/12 · N-31). Thiếu Đơn vị → Failed; ' + SC + ' nếu đã lưu' }, 'CL', 'Business rule', 'D-105 NTG-BR02'),

  c(G.u4, 'HKG_NTG_19', 'Form tạo — mặc định: Mã, Tên, Mô tả 0/1000, Thành viên (0), Thêm thành viên, Hủy, Lưu', 'P1', P, TD_HIENCO,
    [MOFORM, 'Đọc nhãn và counter mô tả', 'Hủy'],
    { 2: 'Khớp Observed; counter mô tả dạng 0/1000', 3: 'Đóng, không tạo' }, 'CL', 'Happy path', 'Observed'),
  c(G.u4, 'HKG_NTG_20', 'Tên nhóm để trống → không lưu', 'P1', P, TD_MOI,
    [MOFORM, 'Để trống Tên → Lưu'], { 2: 'Báo bắt buộc / không tạo; ' + SAN }, 'EP', 'Validation', 'checklist 2.1'),
  c(G.u4, 'HKG_NTG_21', 'Tên chỉ khoảng trắng → không lưu hợp lệ', 'P2', P, TD_MOI,
    [MOFORM, 'Tên = 3 dấu cách → Lưu'], { 2: 'Chặn hoặc trim rồi chặn; ' + SAN }, 'EG', 'Negative', 'checklist 2.1'),
  c(G.u4, 'HKG_NTG_22', 'Mô tả đúng 1000 ký tự → lưu được (theo counter UI)', 'P1', P, TD_MOI + ' · mô tả 1000 ký tự thăm dò + tên ' + TEN('NTG_22'),
    [MOFORM, 'Tên = `QA-AUTOTEST NTG_22 <RUN_ID>`', 'Dán mô tả 1000 ký tự (counter 1000/1000) → Lưu'],
    { 3: 'Lưu thành công; ' + SC }, 'BVA', 'Boundary', 'Observed 0/1000'),
  c(G.u4, 'HKG_NTG_23', 'Mô tả vượt counter UI (nếu gõ/dán được >1000) — ghi nhận chặn hay cắt', 'P2', P, TD_MOI + ' · thăm dò 1001 ký tự',
    [MOFORM, 'Tên = `QA-AUTOTEST NTG_23 <RUN_ID>`', 'Thử dán 1001 ký tự vào Mô tả → Lưu'],
    'Ghi nhận: chặn / cắt còn 1000 / cho lưu. Không bịa. ' + SAN + '; ' + SC, 'BVA', 'Boundary', 'K-01'),
  c(G.u4, 'HKG_NTG_24', 'Hủy khi đang nhập tên QA → không có dòng mới', 'P2', P, TD_MOI,
    [MOFORM, 'Tên = `QA-AUTOTEST NTG_24 <RUN_ID>` → Hủy', TIM_TEN('QA-AUTOTEST NTG_24 <RUN_ID>')], { 2: '0 dòng; ' + SAN }, 'EG', 'Negative', 'checklist 13.1'),
  c(G.u4, 'HKG_NTG_25', 'XSS trong tên nhóm — hiện dạng chữ, không chạy script', 'P1', [LANE_SEC].concat(P), TD_MOI + ' · tên `QA-AUTOTEST NTG_25 <RUN_ID> <img src=x onerror=alert(1)>`',
    [MOFORM, 'Nhập tên XSS thăm dò → Lưu', 'Đọc lưới và tiêu đề tab'],
    { 2: 'Hiện dạng chữ / escape; tab ≠ XSS; không alert. Lane chưa gọi → Not test; ' + SC }, 'AUTHZ', 'Security', 'checklist 19 · R-43'),

  c(G.u5, 'HKG_NTG_26', 'Sửa tên nhóm → lưới đổi, F5 giữ', 'P1', P, TD_MOI + ' · ' + TEN('NTG_26') + ' → `… SUA`',
    [TAO('NTG_26'), 'Sửa → đổi tên thành `QA-AUTOTEST NTG_26 <RUN_ID> SUA` → Lưu', 'F5', TIM_TEN('QA-AUTOTEST NTG_26 <RUN_ID> SUA')],
    { 3: '1 dòng tên mới; ' + SC }, 'ST', 'Positive', 'checklist 18'),
  c(G.u5, 'HKG_NTG_27', 'Sửa: thêm / gỡ thành viên → Số thành viên đổi đúng', 'P0', P, TD_MOI + ' · nhóm ' + TEN('NTG_27'),
    [TAO('NTG_27') + ' + 1 TV chu_tri', 'Sửa → thêm thu_ky → Lưu', 'Đọc đếm = 2', 'Sửa → gỡ thu_ky → Lưu', 'Đếm = 1'],
    { 5: 'Đếm khớp; ' + SC }, 'ST', 'Happy path', 'D-105'),
  c(G.u5, 'HKG_NTG_28', 'Xóa nhóm QA → mất khỏi lưới, tìm lại 0', 'P0', P, TD_MOI + ' · nhóm ' + TEN('NTG_28'),
    [TAO('NTG_28'), 'Xóa → xác nhận popup', TIM_TEN('QA-AUTOTEST NTG_28 <RUN_ID>')],
    { 2: 'Popup xác nhận (checklist 14)', 3: '0 dòng; ' + SC }, 'ST', 'Positive', 'D-01'),
  c(G.u5, 'HKG_NTG_29', 'Xóa nhóm đang được phiên mời — ghi nhận chặn hay cho xóa', 'P1', P, TD_MOI + ' · nhóm + phiên mời nhóm',
    [TAO('NTG_29') + ' + TV', 'Tạo phiên Công bố mời đúng nhóm (subset có TV)', 'Thử xóa nhóm'],
    'Ghi nhận hành vi; dọn phiên rồi nhóm; ' + SAN, 'EG', 'Business rule', 'K-01'),

  c(G.u6, 'HKG_NTG_30', 'thanh_vien không vào được Nhóm tổng hợp', 'P1', [DN_ADMIN.replace('admin_A', 'thanh_vien')], TD_HIENCO,
    ['Đăng nhập `thanh_vien`', 'Menu Quản trị HT', 'Mở `/admin/identity/group-generals`'],
    { 2: 'Không có menu hoặc không vào Quản trị', 3: '403/unauthorized — không 5xx trắng' }, 'AUTHZ', 'Security', 'checklist 19'),
  c(G.u6, 'HKG_NTG_31', '[security] API POST group-general bằng token thanh_vien → 401/403', 'P2', [LANE_SEC, '- Bearer thanh_vien'], TD_MOI,
    ['POST `/api/group-general` tên `QA-AUTOTEST NTG_31 <RUN_ID>` bằng token thanh_vien'],
    { 1: '401/403; không tạo. Chưa gọi lane → Not test' }, 'AUTHZ', 'Security', 'R-43'),
];
