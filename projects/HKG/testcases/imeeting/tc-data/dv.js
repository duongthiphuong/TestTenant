// Sheet «Đơn vị» — HKG_DV_01… · blueprint_DonVi_NhomTongHop_20261126 · D-105
// QA siết 2026-11-26: gán trưởng bắt buộc trên popup «Thêm thành viên» — thiếu = bug (L-148 #8817).
// Tab Cấu hình › Thay đổi chỉ dùng để ĐỔI trưởng sau khi đã có.
const { TD_MOI, TD_HIENCO, TEN, LANE_SEC, SAN, sauCase, c } = require('./_chung');

const BASE = 'https://imeeting.ddns.net';
const DN_ADMIN = '- Đăng nhập `admin_A` tại ' + BASE + '/auth/login';
const MO = '- Mở «Quản trị hệ thống › Đơn vị» (`/admin/identity/organization-units`)';
const P = [DN_ADMIN, MO];
const SC = sauCase('xóa đơn vị «QA-AUTOTEST <MÃ> <RUN_ID>…» vừa tạo (và thành viên/trưởng gắn riêng nếu có); đọc lại cây + ô tìm → 0');
const TAO_DV = (id) => 'Bấm «Thêm mới» → Tên đơn vị = `QA-AUTOTEST ' + id + ' <RUN_ID>` (Đơn vị cha để gốc hoặc chọn theo case) → Lưu';
const CHON = (id) => 'Trên cây đơn vị bấm `QA-AUTOTEST ' + id + ' <RUN_ID>`';
const TAB = (ten) => 'Bấm tab «' + ten + '»';
/** Gán trưởng đúng rule: popup Thêm thành viên phải có control bắt buộc chọn trưởng. */
const THEM_TV_CO_TRUONG = (aliasHienThi, aliasTv) =>
  'Tab «Thành viên» → «Thêm thành viên» → kiểm popup có control bắt buộc chọn trưởng → chọn trưởng `' +
  aliasHienThi + '`' +
  (aliasTv ? ' và thành viên `' + aliasTv + '`' : '') +
  ' → Thêm/Lưu. Thiếu control trưởng trên popup → Failed (L-148 #8817), không chuyển sang Cấu hình › Thay đổi để né';
const DOI_TRUONG = (aliasHienThi) =>
  'Tab «Cấu hình đơn vị» → «Thay đổi» → chọn trưởng mới `' + aliasHienThi + '` → xác nhận/Lưu (chỉ dùng khi ĐỔI trưởng đã có)';

const G = {
  u1: 'UC-01 Danh sách & cây › [CL] Happy path màn Đơn vị',
  u2: 'UC-02 Thêm đơn vị › [EP] Happy path & bắt buộc trưởng',
  u3: 'UC-02 Thêm đơn vị › [CL] Form Thêm mới',
  u4: 'UC-03 Cấu hình / đổi trưởng › [EP] (D-105)',
  u5: 'UC-04 Thành viên › [EP] Thêm / gỡ · bắt buộc trưởng trên popup',
  u6: 'UC-05 Tab khác › [CL] Smoke Vai trò · QL lịch',
  u7: 'UC-06 Sửa / Xóa › [ST] CRUD',
  u8: 'UC-07 Phân quyền › [AUTHZ] Route & menu',
};

module.exports = [
  c(G.u1, 'HKG_DV_01', 'Mở màn Đơn vị — URL, ô tìm, cây, chữ hướng dẫn chọn đơn vị', 'P1', [DN_ADMIN], TD_HIENCO,
    ['Sidebar «Quản trị hệ thống» → «Đơn vị»', 'Ghi URL', 'Đọc ô tìm và vùng cây', 'Chưa chọn node — đọc chữ hướng dẫn bên phải'],
    { 2: 'URL `/admin/identity/organization-units`', 3: 'Có ô «Tìm kiếm đơn vị» và cây đơn vị', 4: 'Có chữ hướng dẫn chọn đơn vị để xem thành viên / vai trò / cấu hình (Observed)' },
    'CL', 'Happy path', 'D-105 · Observed 26/11'),
  c(G.u1, 'HKG_DV_02', 'Tổng thể giao diện màn Đơn vị — bố cục, chính tả', 'P3', P, TD_HIENCO,
    ['Quan sát 1440×900', 'Đọc nhãn tab / nút'], { 1: 'Cây trái · panel phải thẳng hàng', 2: 'Không lỗi chính tả trên nhãn nhìn thấy' }, 'CL', 'Positive', 'checklist 1'),
  c(G.u1, 'HKG_DV_03', 'Tab / Shift+Tab đi qua control màn Đơn vị', 'P3', P, TD_HIENCO,
    ['Focus ô tìm', 'Tab vài lần', 'Shift+Tab'], { 2: 'Thứ tự hợp lý, focus nhìn thấy', 3: 'Đi ngược được' }, 'CL', 'Positive', 'checklist 1'),
  c(G.u1, 'HKG_DV_04', 'Zoom 80% · 120% · 200% không vỡ màn Đơn vị', 'P3', P, TD_HIENCO,
    ['Ctrl− 80%', 'Ctrl+ 120%', 'Ctrl+ 200%', 'Ctrl 0'], { 1: 'Cây và nút còn dùng được', 3: 'Có thanh cuộn nếu cần, không mất nút Thêm mới' }, 'CL', 'Positive', 'checklist 1'),
  c(G.u1, 'HKG_DV_05', 'Tìm kiếm đơn vị theo tên vừa tạo → còn đúng node', 'P1', P, TD_MOI + ' · đơn vị ' + TEN('DV_05'),
    [TAO_DV('DV_05'), CHON('DV_05'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), 'Ô tìm gõ `QA-AUTOTEST DV_05 <RUN_ID>`', 'Đọc cây'],
    { 4: 'Cây còn / chỉ hiện đơn vị khớp', 5: 'Có node đúng tên; ' + SC }, 'EP', 'Happy path', 'checklist 2.6'),
  c(G.u1, 'HKG_DV_06', 'Tìm chuỗi không khớp → cây rỗng hoặc không có node QA', 'P2', P, TD_HIENCO,
    ['Ô tìm gõ `QA-AUTOTEST KHONG-CO-' + Date.now() + '`'], { 1: 'Không hiện đơn vị QA giả; ' + SAN }, 'EP', 'Negative', 'checklist 2.6'),
  c(G.u1, 'HKG_DV_07', 'Chọn một đơn vị → 4 tab: Thành viên · Vai trò · Cấu hình đơn vị · Quản lý lịch đơn vị', 'P0', P, TD_HIENCO,
    ['Bấm một node trên cây (ưu tiên `QA-AUTOTEST Đơn vị test HKG` nếu còn)', 'Đọc tên tab'],
    { 2: 'Đủ 4 tab đúng chữ Observed; đếm thành viên/vai trò/QL lịch nếu UI hiện số' }, 'CL', 'Happy path', 'D-105 Observed layout'),

  c(G.u2, 'HKG_DV_08', 'Thêm đơn vị gốc + gán trưởng qua popup Thêm thành viên → lưu thành công', 'P0', P, TD_MOI + ' · đơn vị ' + TEN('DV_08') + ' · trưởng `QA-AUTOTEST Chủ trì`',
    ['Bấm «Thêm mới»', 'Đơn vị cha để gốc (hoặc (Gốc))', 'Tên = `QA-AUTOTEST DV_08 <RUN_ID>` → Lưu', CHON('DV_08'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), TAB('Cấu hình đơn vị'), 'Đọc trưởng'],
    { 3: 'Toast thành công (chép nguyên văn); đơn vị hiện trên cây', 5: 'Popup có control bắt buộc trưởng; gán được', 7: 'Cấu hình hiện `QA-AUTOTEST Chủ trì`; ' + SC },
    'EP', 'Happy path', 'D-105 DV-BR01/02 · L-148'),
  c(G.u2, 'HKG_DV_09', 'Thêm đơn vị con dưới đơn vị cha QA → nằm đúng nhánh', 'P1', P, TD_MOI + ' · cha ' + TEN('DV_09') + 'CHA · con ' + TEN('DV_09'),
    [TAO_DV('DV_09') + 'CHA', CHON('DV_09') + 'CHA', THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), 'Thêm mới → chọn Đơn vị cha = cha vừa tạo → Tên `QA-AUTOTEST DV_09 <RUN_ID>` → Lưu', 'Mở rộng cha trên cây'],
    { 4: 'Con nằm dưới cha; ' + SC }, 'EP', 'Positive', 'D-105'),
  c(G.u2, 'HKG_DV_10', 'Thêm thành viên mà không chọn trưởng → toast lỗi, không lưu', 'P0', P, TD_MOI + ' · đơn vị ' + TEN('DV_10'),
    [TAO_DV('DV_10'), CHON('DV_10'), TAB('Thành viên'), 'Bấm «Thêm thành viên»', 'Nếu có control trưởng: để trống trưởng (có thể chọn user thường) → Thêm/Lưu; nếu không có control trưởng → Failed ngay (L-148)', 'Chép nguyên văn toast/chữ lỗi vào evidence'],
    { 5: 'Có control bắt buộc trưởng trên popup. Thiếu control = Failed #8817. Có control mà để trống → toast lỗi, không thêm được', 6: 'Evidence nguyên văn; ' + SC },
    'EG', 'Negative', 'D-105 DV-BR02 · L-148 #8817'),
  c(G.u2, 'HKG_DV_11', 'Tên đơn vị để trống → không lưu', 'P1', P, TD_MOI,
    ['Bấm «Thêm mới»', 'Để trống Tên đơn vị → Lưu'], { 2: 'Báo bắt buộc / không tạo đơn vị rỗng; ' + SAN }, 'EP', 'Validation', 'checklist 2.1'),
  c(G.u2, 'HKG_DV_12', 'Tên chỉ khoảng trắng → không lưu như tên hợp lệ', 'P2', P, TD_MOI,
    ['Thêm mới → Tên = 3 dấu cách → Lưu'], { 1: 'Chặn hoặc trim thành trống rồi chặn; không tạo node tên trắng; ' + SAN }, 'EG', 'Negative', 'checklist 2.1'),

  c(G.u3, 'HKG_DV_13', 'Form Thêm đơn vị — mặc định: Đơn vị cha, Tên đơn vị, Hủy, Lưu', 'P1', P, TD_HIENCO,
    ['Bấm «Thêm mới»', 'Đọc nhãn field và nút', 'Bấm Hủy'],
    { 2: 'Có Đơn vị cha · Tên đơn vị · Hủy · Lưu (Observed)', 3: 'Đóng form, không tạo bản ghi' }, 'CL', 'Happy path', 'Observed 26/11'),
  c(G.u3, 'HKG_DV_14', 'Hủy / X khi đang nhập tên QA → không lưu đơn vị', 'P2', P, TD_MOI,
    ['Thêm mới → gõ `QA-AUTOTEST DV_14 <RUN_ID>` → Hủy', 'Ô tìm theo chuỗi đó'], { 2: '0 dòng/node; ' + SAN }, 'EG', 'Negative', 'checklist 13.1'),
  c(G.u3, 'HKG_DV_15', 'Tên đơn vị có emoji / ký tự đặc biệt — ghi nhận lưu hay chặn', 'P2', P, TD_MOI + ' · tên `QA-AUTOTEST DV_15 <RUN_ID> 😀 <>`',
    ['Thêm mới → nhập tên có emoji và `<>` → Lưu', 'Đọc toast / cây'],
    'Ghi nhận: lưu đúng / mất ký tự / chặn. Không bịa ngưỡng. ' + SAN + '; ' + SC, 'EG', 'Boundary', 'K-01 · K-02'),

  c(G.u4, 'HKG_DV_16', 'Sau gán trưởng qua popup Thêm TV — tab Cấu hình hiện nhãn Trưởng + nút Thay đổi', 'P0', P, TD_MOI + ' · đơn vị ' + TEN('DV_16'),
    [TAO_DV('DV_16'), CHON('DV_16'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), TAB('Cấu hình đơn vị'), 'Đọc nhãn và nút'],
    { 3: 'Popup Thêm TV có bắt buộc trưởng (thiếu → Failed #8817)', 5: 'Có «Trưởng đơn vị», tên trưởng, nút «Thay đổi»; ' + SC },
    'CL', 'Happy path', 'D-105 · L-148'),
  c(G.u4, 'HKG_DV_17', 'Đổi trưởng A → B qua Cấu hình › Thay đổi → tab hiện B; đúng 1 trưởng', 'P0', P, TD_MOI + ' · đơn vị ' + TEN('DV_17') + ' · trưởng1 `QA-AUTOTEST Chủ trì` · trưởng2 `QA-AUTOTEST Thư ký`',
    [TAO_DV('DV_17'), CHON('DV_17'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì', 'QA-AUTOTEST Thư ký'), DOI_TRUONG('QA-AUTOTEST Thư ký'), 'Đọc lại Cấu hình'],
    { 3: 'Đã có trưởng ban đầu qua popup Thêm TV', 5: 'Chỉ còn trưởng Thư ký; ' + SC }, 'EP', 'Business rule', 'D-105 A2'),
  c(G.u4, 'HKG_DV_18', 'Trưởng đơn vị khác QL lịch đơn vị — hai tab độc lập', 'P0', P, TD_MOI + ' · đơn vị ' + TEN('DV_18') + ' · trưởng `QA-AUTOTEST Chủ trì` · QL lịch `QA-AUTOTEST Quản lý lịch`',
    [TAO_DV('DV_18'), CHON('DV_18'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), TAB('Quản lý lịch đơn vị'), 'Thêm/đảm bảo QL lịch = `QA-AUTOTEST Quản lý lịch` (nếu UI cho)', TAB('Cấu hình đơn vị'), 'Đối chiếu hai tên'],
    { 7: 'Trưởng ≠ QL lịch vẫn hợp lệ (D-105 A1-B). Không đủ quyền/UI thêm QL → Blocked phần QL, vẫn PASS phần trưởng nếu đã gán qua popup; ' + SC },
    'DT', 'Business rule', 'D-105 DV-BR01'),
  c(G.u4, 'HKG_DV_19', 'Đổi trưởng: bỏ trống / không chọn → toast lỗi, trưởng cũ giữ', 'P0', P, TD_MOI + ' · đơn vị ' + TEN('DV_19'),
    [TAO_DV('DV_19'), CHON('DV_19'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), 'Thay đổi → thử bỏ chọn / xóa trưởng / đóng không chọn rồi xác nhận', 'Đọc lại tab Cấu hình + chép nguyên văn toast/chữ nếu có'],
    { 3: 'Đã có trưởng qua popup', 4: 'Không lưu được trạng thái không trưởng (D-105 B4); trưởng cũ vẫn hiện hoặc thao tác bị chặn', 5: 'Evidence có nguyên văn; ' + SC },
    'EG', 'Negative', 'D-105 · Jordan #2'),

  c(G.u5, 'HKG_DV_20', 'Popup Thêm thành viên — có control bắt buộc chọn trưởng + thêm user thành công', 'P0', P, TD_MOI + ' · đơn vị ' + TEN('DV_20') + ' · trưởng `QA-AUTOTEST Chủ trì` · TV `QA-AUTOTEST Thành viên`',
    [TAO_DV('DV_20'), CHON('DV_20'), TAB('Thành viên'), 'Bấm «Thêm thành viên»', 'Đọc toàn bộ control trên popup (chụp evidence)', 'Chọn trưởng `QA-AUTOTEST Chủ trì` + thành viên `QA-AUTOTEST Thành viên` → Thêm', 'Đọc danh sách / bộ đếm / tab Cấu hình'],
    { 5: 'Popup có control chọn trưởng và đánh dấu bắt buộc. Thiếu control → Failed (L-148 #8817), không né Cấu hình', 6: 'Thêm thành công khi đã chọn trưởng', 7: 'Có thành viên; Cấu hình hiện đúng trưởng; ' + SC },
    'EP', 'Happy path', 'D-105 · L-148 #8817 · Jordan #3'),
  c(G.u5, 'HKG_DV_21', 'Gỡ thành viên khỏi đơn vị → mất khỏi danh sách, F5 không còn', 'P1', P, TD_MOI + ' · đơn vị ' + TEN('DV_21'),
    [TAO_DV('DV_21'), CHON('DV_21'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì', 'QA-AUTOTEST Hỗ trợ'), 'Gỡ / xóa thành viên Hỗ trợ (không gỡ nếu là trưởng duy nhất — ghi nhận)', 'F5 → tab Thành viên'],
    { 4: 'Không còn Hỗ trợ trong danh sách (nếu UI cho gỡ); ' + SC }, 'ST', 'Positive', 'checklist 18'),
  c(G.u5, 'HKG_DV_22', 'Cùng một user thuộc hai đơn vị QA — cả hai danh sách đều có', 'P0', P, TD_MOI + ' · ĐVx ' + TEN('DV_22') + 'X · ĐVz ' + TEN('DV_22') + 'Z · user `QA-AUTOTEST Người duyệt TL`',
    [TAO_DV('DV_22') + 'X', CHON('DV_22') + 'X', THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì', 'QA-AUTOTEST Người duyệt TL'), TAO_DV('DV_22') + 'Z', CHON('DV_22') + 'Z', THEM_TV_CO_TRUONG('QA-AUTOTEST Thư ký', 'QA-AUTOTEST Người duyệt TL'), 'Đọc hai tab Thành viên'],
    { 7: 'User hiện ở cả hai đơn vị (D-105 B5-A); ' + SC }, 'EP', 'Business rule', 'D-105 DV-BR03'),

  c(G.u6, 'HKG_DV_23', 'Tab Vai trò mở được, không trắng / 5xx', 'P2', P, TD_MOI + ' · đơn vị ' + TEN('DV_23'),
    [TAO_DV('DV_23'), CHON('DV_23'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), TAB('Vai trò')], { 4: SAN + '; ghi nhận lưới/empty; ' + SC }, 'CL', 'Smoke', 'blueprint §1 ngoài sâu'),
  c(G.u6, 'HKG_DV_24', 'Tab Quản lý lịch đơn vị mở được; nút Thêm người quản lý (nếu có)', 'P2', P, TD_MOI + ' · đơn vị ' + TEN('DV_24'),
    [TAO_DV('DV_24'), CHON('DV_24'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), TAB('Quản lý lịch đơn vị'), 'Đọc nút / danh sách'],
    { 4: SAN + '; ghi nhận UI; ' + SC }, 'CL', 'Smoke', 'D-26 · D-105'),

  c(G.u7, 'HKG_DV_25', 'Sửa tên đơn vị QA → cây và tiêu đề panel đổi', 'P1', P, TD_MOI + ' · đơn vị ' + TEN('DV_25') + ' → đổi thành ' + TEN('DV_25') + ' SUA',
    [TAO_DV('DV_25'), CHON('DV_25'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), 'Sửa (icon bút) → đổi tên thành `QA-AUTOTEST DV_25 <RUN_ID> SUA` → Lưu', 'Đọc cây'],
    { 4: 'Tên mới hiện; ' + SC }, 'ST', 'Positive', 'checklist 18'),
  c(G.u7, 'HKG_DV_26', 'Xóa đơn vị QA trống / chỉ fixture case → mất khỏi cây, tìm lại 0', 'P1', P, TD_MOI + ' · đơn vị ' + TEN('DV_26'),
    [TAO_DV('DV_26'), CHON('DV_26'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), 'Xóa đơn vị → xác nhận', 'Tìm `QA-AUTOTEST DV_26 <RUN_ID>`'],
    { 4: '0 node; ' + SC }, 'ST', 'Positive', 'D-01'),
  c(G.u7, 'HKG_DV_27', 'Xóa đơn vị đang được phiên mời — ghi nhận chặn hay cho xóa', 'P1', P, TD_MOI + ' · đơn vị ' + TEN('DV_27') + ' · phiên mời đơn vị đó (Công bố)',
    [TAO_DV('DV_27'), CHON('DV_27'), THEM_TV_CO_TRUONG('QA-AUTOTEST Chủ trì'), 'Tạo phiên Công bố mời đúng đơn vị này (tiêu đề `QA-AUTOTEST DV_27 <RUN_ID> PHIEN`)', 'Thử xóa đơn vị'],
    'Ghi nhận: chặn kèm thông báo / cho xóa. Không bịa. Dọn phiên rồi đơn vị; ' + SAN, 'EG', 'Business rule', 'K-01'),

  c(G.u8, 'HKG_DV_28', 'thanh_vien không thấy menu Đơn vị / vào URL → unauthorized hoặc ẩn', 'P1', [DN_ADMIN.replace('admin_A', 'thanh_vien')], TD_HIENCO,
    ['Đăng nhập `thanh_vien`', 'Đọc menu Quản trị hệ thống', 'Mở trực tiếp `/admin/identity/organization-units`'],
    { 2: 'Không có mục Đơn vị hoặc không vào được Quản trị HT', 3: '403 / unauthorized / chuyển hướng — không 5xx trắng' }, 'AUTHZ', 'Security', 'checklist 19'),
  c(G.u8, 'HKG_DV_29', '[security] API tạo organization-unit bằng token thanh_vien → 401/403', 'P2', [LANE_SEC, '- Có bearer `thanh_vien`'], TD_MOI,
    ['Gọi API tạo đơn vị với tên `QA-AUTOTEST DV_29 <RUN_ID>` bằng token `thanh_vien`'],
    { 1: 'HTTP 401 hoặc 403; không tạo được. Lane security chưa gọi → Not test' }, 'AUTHZ', 'Security', 'R-43'),
];
