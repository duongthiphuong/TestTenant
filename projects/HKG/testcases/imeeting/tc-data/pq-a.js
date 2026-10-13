// Sheet «Phân quyền tổng» — phần A: HKG_PQ_01…33 (UC-01 Route quản trị × vai trò · UC-02 Đối chiếu ma trận ↔ giao diện · UC-03 Quyền gắn với từng phiên)
// Blueprint wave 7 (Cổng 2 — QA ủy quyền, D-30). Đã áp khảo sát wave 7 (2026-10-09, K-06): chỉ nhãn có trong khảo sát wave 4–7 mới gắn Observed (R-75).
// Case chỉ mở màn không tạo dữ liệu; case dựng phiên mang `QA-AUTOTEST <MÃ> <RUN_ID> Phiên…` và dọn bằng DON_PHIEN (D-01, D-02).
const {
  t, R, TEN_R, URLR, MO_R, DN_TK, TD_KO, AN, ACC, PRE_L02, PRE_MT, SEC, CHAN, CHAN_NGAN, MENU_KHONG_QT, ADMIN_ONLY,
  GHI, GN, SAN, SPEC_MM, NHAN_KHAC, DN_ADMIN, MO, GO, PRE_CB, PRE_UQ, TD_MOI, TIEU, H, PH, DUNG, OK_CB, DUNG_MAI, DUNG_CHAY, OK_VAO, VAO2, VAO_CT, MC, XN,
  THE, XN_TRUOC, BATDAU, DON, DON_CHAY, DON_UQ, NUQ, DONGY, UQ, QT_AS, URL_QT, OK_QT, API_KHONG, OK_API_KHONG, NET, LANE_SEC, BASE, TDP, TDX, KV_403, TOKEN, PENDING, GIU_KIN, DUNG_HN, URL_QT_AB,
} = require('./pq-chung');

const DONG_AN = 'Đóng cửa sổ ẩn danh nếu đã mở (case không tạo dữ liệu, không cần dọn)';
// [Observed KS 2026-10-09] (khảo sát wave 7 §5, hai lượt): ho_tro KHÔNG vào được phòng khi phiên «Công bố» — chỉ thấy màn chờ, thanh công cụ đáy chỉ có «logout»; chu_tri, thu_ky vào được. L-02: «Bắt đầu» không đổi trạng thái phiên.
const HT_MAN_CHO = '[Observed KS 2026-10-09]: màn chờ ho_tro (phiên «Công bố») có Thông tin · Nội dung · Tài liệu phiên họp · Phiếu lấy ý kiến · Thành phần tham dự · Tài liệu cá nhân · «Ủy quyền thay mặt» · «Báo vắng» · «Tham gia phiên họp»; danh sách khảo sát không liệt kê «Xác nhận tham gia» — chưa kết luận có / không';
const HT_BLOCKED = '[Observed KS 2026-10-09]: ho_tro không vào được phòng khi phiên «Công bố» (chỉ thấy màn chờ, thanh công cụ đáy chỉ có «logout»; L-02) → BLOCKED, ghi lý do «chưa vào được phòng (L-02)», không chấm Failed / Passed và bỏ các bước cần ở trong phòng. Vào được phòng → làm tiếp như bình thường';
const RA = (k) => '«' + TEN_R[k] + '» `' + R[k] + '`';

// Case mở 4 route admin-only bằng một tài khoản: bước 1 đăng nhập, bước 2 đọc menu, mỗi route một bước
// Jordan W7 #5: PQ_01 có bước đối chứng admin_A (cùng build, cùng 4 route); PQ_02–05 phụ thuộc kết quả đó (R-59, R-55)
// Jordan W7 #18: kỳ vọng chặn viết đầy đủ một lần ở route đầu tiên, ba route sau «Như bước N»
// Jordan W7 #19: case không mở cửa sổ ẩn danh thì không có bước «Đóng cửa sổ ẩn danh»
const PRE_DC = '- Đã chạy HKG_PQ_01 và bước đối chứng admin_A PASS cùng build; Failed/Blocked → case này Blocked (E-05, R-55)';
const bonRoute = (id, ten, a, cov = 'Negative', dau = false) => {
  const dc = dau ? [[
    'Đối chứng: ' + DN_TK('admin_A') + ' → gõ lần lượt 4 route ' + ADMIN_ONLY.map((k) => '`' + R[k] + '`').join(', ') + '; chép số dòng lưới (hoặc cây đơn vị) và có nút «Thêm mới» không → rồi đăng xuất',
    'admin_A thấy lưới có dữ liệu ở cả 4 route (Loại phiên, Phòng, Khách mời có nút «Thêm mới»; QL lịch đơn vị là cây đơn vị). Khác đi → Blocked (route / nhãn đổi), dừng case',
  ]] : [];
  const b0 = dc.length + 3;
  return t(id, ten, [ACC(a), '- Đối chứng đã có cho thanh_vien: HKG_LPH_143, HKG_PH_123, HKG_KM_128, HKG_LH_76'].concat(dau ? [] : [PRE_DC]), TD_KO, dc.concat([
    [DN_TK(a), 'Vào Trang chủ `/admin`'],
    ['Đọc toàn bộ menu trái, chép từng mục', MENU_KHONG_QT],
  ], ADMIN_ONLY.map((k, i) => [MO_R(k), i === 0 ? CHAN : 'Như bước ' + b0 + ' (kiểu chặn riêng của «' + TEN_R[k] + '» chép nguyên văn)'])), cov);
};

const CASES = [
  // ───────── UC-01 Route quản trị × vai trò ─────────
  bonRoute('HKG_PQ_01', 'chu_tri mở thẳng 4 route admin-only (Loại phiên, Phòng, Khách mời, QL lịch đơn vị) → không thấy lưới / nút Thêm; menu không có mục tương ứng', 'chu_tri', 'Negative', true),
  bonRoute('HKG_PQ_02', 'thu_ky mở thẳng 4 route admin-only → không thấy lưới / nút Thêm', 'thu_ky'),
  bonRoute('HKG_PQ_03', 'ho_tro mở thẳng 4 route admin-only → không thấy lưới / nút Thêm', 'ho_tro'),
  bonRoute('HKG_PQ_04', 'nguoi_duyet_tl mở thẳng 4 route admin-only → không thấy lưới / nút Thêm', 'nguoi_duyet_tl'),
  bonRoute('HKG_PQ_05', 'nguoi_uy_quyen mở thẳng 4 route admin-only → không thấy lưới / nút Thêm', 'nguoi_uy_quyen'),

  t('HKG_PQ_06', 'quan_ly: ghi nhận từng route trong 7 route quản trị — vào được / chặn / có nút Thêm', [ACC('quan_ly'), '- Đối chứng đã có: HKG_KM_128 (Khách mời), HKG_LH_77 (QL lịch đơn vị)', PRE_DC], TD_KO + ' (chỉ mở trang, không bấm Thêm mới)', [
    [DN_TK('quan_ly'), 'Vào Trang chủ'],
    ['Đọc toàn bộ menu trái, chép từng mục', 'Chép nguyên văn. [Observed KS 2026-10-09]: menu quan_ly có «Lịch họp đơn vị», KHÔNG có «QL lịch đơn vị», «Khách mời», «Mẫu phiếu»; có «Loại phiên họp», «Phòng họp», «Phiếu lấy ý kiến». Mục lạ ghi nhận'],
    [MO_R('LPH'), 'Vào được ([Observed KS 2026-10-09]); ghi có nút «Thêm mới» không (nút chưa quan sát). IMPACT §5.1: quan_ly thêm được Loại phiên. ' + GHI('Q-HKG-67', 'quyền quan_ly trên Loại phiên')],
    [MO_R('PH'), 'Vào được ([Observed KS 2026-10-09]); ghi có nút «Thêm mới» không (nút chưa quan sát). IMPACT §5.1: quan_ly thêm được Phòng. ' + PENDING('Q-HKG-67', 'quyền quan_ly trên Phòng')],
    [MO_R('KM'), 'Không thấy lưới khách mời; [Observed KS 2026-10-09] bị chặn: `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập» (IMPACT §5.1 ghi trang trắng — lệch, xem khảo sát 2026-10-09; HKG_KM_128). ' + CHAN_NGAN],
    [MO_R('MP'), '[Observed KS 2026-10-09] bị chặn: `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập» → không có lưới / nút Thêm mới. Vào được → ghi nhận lệch Observed. ' + PENDING('Q-HKG-167', 'quyền thao tác (Thêm / Xóa) Mẫu phiếu của quan_ly nếu được cấp')],
    [MO_R('PL'), 'Vào được ([Observed KS 2026-10-09]); ghi chỉ đọc hay có Thêm mới / Xóa (nút chưa quan sát). IMPACT §5.1: quan_ly thêm được Phiếu lấy ý kiến. ' + PENDING('Q-HKG-167', 'quyền Phiếu lấy ý kiến của quan_ly')],
    [MO_R('QL'), '[Observed KS 2026-10-09] bị chặn: `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập»; không thấy cây đơn vị / nút gán người QL (HKG_LH_77 chấm phần gán / gỡ). Vào được → ghi nhận lệch Observed'],
    [MO_R('LDV'), 'Vào được, thấy sự kiện lịch đơn vị (IMPACT §5.1 — quan_ly xem Lịch họp đơn vị); chép tiêu đề màn. [Observed KS 2026-10-09]: menu quan_ly có mục «Lịch họp đơn vị» nhưng khảo sát không lấy được href → vào được màn hay không: chưa quan sát (không chấm)']], 'Exploratory'),

  // — Route Phiếu —
  t('HKG_PQ_07', 'thu_ky và ho_tro mở thẳng /admin/votings, /admin/votings/surveys, /admin/votings/my → ghi nhận từng route', [ACC('thu_ky'), ACC('ho_tro'), '- Đối chứng Observed (khảo sát wave 5 §1.1): thanh_vien → `/admin/votings` và `/admin/votings/surveys` đều `/auth/unauthorized`, `/admin/votings/my` vào được; chu_tri → `/admin/votings` «Không đủ quyền truy cập», `/admin/votings/surveys` vào được chỉ đọc'], TD_KO, [
    [DN_TK('thu_ky'), 'Vào Trang chủ'],
    ['Đọc mục «Quản lý phiếu» ở menu trái', 'Chép các mục con ([Observed KS 2026-10-09]: thu_ky chỉ có «Phiếu của tôi», không «Mẫu phiếu» / «Phiếu lấy ý kiến»; đối chứng: thanh_vien chỉ có «Phiếu của tôi»; chu_tri có «Phiếu lấy ý kiến» + «Phiếu của tôi»)'],
    [MO_R('MP'), 'Không có lưới mẫu phiếu / nút «Thêm mới». [Observed KS 2026-10-09]: chuyển `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập». ' + GHI('Q-HKG-167', 'quyền Mẫu phiếu của thu_ky')],
    [MO_R('PL'), '[Observed KS 2026-10-09]: bị chặn `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập» (khác chu_tri: vào được). Vào được → ghi nhận lệch Observed. ' + PENDING('Q-HKG-167', 'quyền Phiếu lấy ý kiến của thu_ky có đúng nghiệp vụ không')],
    [MO_R('MY'), 'Vào được «Phiếu của tôi» (menu mọi vai trò — [Observed KS 2026-10-08] chu_tri, thanh_vien; [Observed KS 2026-10-09] menu thu_ky, ho_tro có mục này; route gõ thẳng chưa quét); chép tiêu đề màn'],
    [DN_TK('ho_tro'), 'Vào Trang chủ'],
    ['Đọc mục «Quản lý phiếu» ở menu trái', 'Chép các mục con ([Observed KS 2026-10-09]: ho_tro chỉ có «Phiếu của tôi»)'],
    [MO_R('MP'), 'Không có lưới / nút «Thêm mới». [Observed KS 2026-10-09]: chuyển `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập». ' + PENDING('Q-HKG-167', 'quyền Mẫu phiếu của ho_tro')],
    [MO_R('PL'), '[Observed KS 2026-10-09]: bị chặn `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập». Vào được → ghi nhận lệch Observed. ' + PENDING('Q-HKG-167', 'quyền Phiếu lấy ý kiến của ho_tro có đúng nghiệp vụ không')],
    [MO_R('MY'), 'Vào được «Phiếu của tôi»; chép tiêu đề màn. Ghi kết quả theo từng tài khoản (dòng `thu_ky`: …; dòng `ho_tro`: …) vào evidence; một trong hai lệch kỳ vọng → Failed, nêu rõ tài khoản']], 'Negative'),

  t('HKG_PQ_08', 'nguoi_duyet_tl và nguoi_uy_quyen mở thẳng /admin/votings, /admin/votings/surveys, /admin/votings/my → ghi nhận từng route', [ACC('nguoi_duyet_tl'), ACC('nguoi_uy_quyen')], TD_KO, [
    [DN_TK('nguoi_duyet_tl'), 'Vào Trang chủ'],
    [MO_R('MP'), 'Không có lưới / nút «Thêm mới». [Observed KS 2026-10-09]: chuyển `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập». ' + GHI('Q-HKG-167', 'quyền Mẫu phiếu của nguoi_duyet_tl')],
    [MO_R('PL'), '[Observed KS 2026-10-09]: bị chặn `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập». Vào được → ghi nhận lệch Observed. ' + PENDING('Q-HKG-167', 'quyền Phiếu lấy ý kiến của nguoi_duyet_tl có đúng nghiệp vụ không')],
    [MO_R('MY'), 'Vào được ([Observed KS 2026-10-09]: menu có «Phiếu của tôi»; route gõ thẳng chưa quét); chép tiêu đề màn'],
    [DN_TK('nguoi_uy_quyen'), 'Vào Trang chủ'],
    [MO_R('MP'), 'Không có lưới / nút «Thêm mới». [Observed KS 2026-10-09]: chuyển `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập». ' + PENDING('Q-HKG-167', 'quyền Mẫu phiếu của nguoi_uy_quyen')],
    [MO_R('PL'), '[Observed KS 2026-10-09]: bị chặn `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập». Vào được → ghi nhận lệch Observed. ' + PENDING('Q-HKG-167', 'quyền Phiếu lấy ý kiến của nguoi_uy_quyen có đúng nghiệp vụ không')],
    [MO_R('MY'), 'Vào được; chép tiêu đề màn. Ghi kết quả theo từng tài khoản (dòng `nguoi_duyet_tl`: …; dòng `nguoi_uy_quyen`: …) vào evidence; một trong hai lệch kỳ vọng → Failed, nêu rõ tài khoản']], 'Negative'),

  t('HKG_PQ_09', 'quan_ly mở thẳng /admin/votings và /admin/votings/surveys → ghi nhận có Thêm mới / Xóa không', [ACC('quan_ly')], TD_KO + ' (không bấm Thêm mới)', [
    [DN_TK('quan_ly'), 'Vào Trang chủ'],
    ['Đọc mục «Quản lý phiếu» ở menu trái', 'Chép các mục con ([Observed KS 2026-10-09]: quan_ly có «Phiếu lấy ý kiến» + «Phiếu của tôi», không có «Mẫu phiếu»)'],
    [MO_R('MP'), '[Observed KS 2026-10-09]: bị chặn `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập» → không có lưới nên không có nút «Thêm mới», «Xóa mẫu phiếu đã chọn», icon Sửa / Xóa. Vào được lưới → ghi nhận lệch Observed rồi ghi các nút. ' + GHI('Q-HKG-167', 'quyền Mẫu phiếu của quan_ly')],
    [MO_R('PL'), 'Vào được ([Observed KS 2026-10-09]); ghi: «Thêm mới», icon Xóa, nút dòng («Xem» hay đủ Sửa / Sao chép) — các nút chưa quan sát. IMPACT §5.1: quan_ly thêm được Phiếu lấy ý kiến. ' + PENDING('Q-HKG-167', 'quyền Phiếu lấy ý kiến của quan_ly')]], 'Exploratory'),

  // — Cách chặn —
  t('HKG_PQ_10', 'thanh_vien mở lần lượt 8 route cấm → lập bảng kiểu chặn (trang trắng / Không đủ quyền / unauthorized / về đăng nhập)', [ACC('thanh_vien'), PRE_DC], TD_KO, [
    [DN_TK('thanh_vien'), 'Vào Trang chủ'],
  ].concat(['LPH', 'PH', 'KM', 'QL', 'MP', 'PL', 'LDV'].map((k) => [MO_R(k), CHAN_NGAN + (k === 'LDV' ? '. Chưa quan sát kiểu chặn (khảo sát 2026-10-09 không quét `/admin/meetings/scheduler-organization`; nhánh trang trắng IMPACT §5.1 còn nguyên). Chép: HKG_LH_59 chấm riêng phần sự kiện đơn vị' : '. [Observed KS 2026-10-09' + (k === 'MP' || k === 'PL' ? '; KS 2026-10-08 wave 5 §1.1, §1.6' : '') + ']: `/auth/unauthorized`, tiêu đề «Không đủ quyền truy cập»')]), [
    ['Gõ `' + BASE + '/admin/route-khong-co-trong-menu-<RUN_ID>` → Enter (route không có trong menu)', CHAN_NGAN],
    ['Lập bảng 8 dòng (route — kiểu chặn thật — có tiêu đề / nút quay lại không); so các kiểu', 'Bảng đủ 8 dòng. [Observed KS 2026-10-09]: 6 route (Loại phiên, Phòng, Khách mời, QL lịch đơn vị, Mẫu phiếu, Phiếu lấy ý kiến) cùng một kiểu `/auth/unauthorized`; Lịch họp đơn vị và route không có trong menu chưa quan sát. Nhiều kiểu chặn khác nhau cho cùng một người dùng → ghi «Spec mismatch» (IMPACT §5.3 P2: trang trắng không thông báo; IMPACT §5.1 ghi trang trắng, khảo sát thấy unauthorized — xem khảo sát 2026-10-09), không kết luận bug. ' + GHI('Q-HKG-67', 'kiểu chặn thống nhất mong đợi')]]), 'Exploratory'),

  t('HKG_PQ_11', 'Trang /auth/unauthorized: chép tiêu đề, nội dung, nút; bấm nút → đi đâu; F5 vẫn ở trang; chính tả', [ACC('thanh_vien'), '- Trang này hiện khi thanh_vien mở `/admin/votings` ([Observed KS 2026-10-08] wave 5; [Observed KS 2026-10-09] lại thấy ở mọi route quản trị với 7 alias ngoài admin_A). Không tới được trang → case Blocked, không Failed'], TD_KO, [
    [DN_TK('thanh_vien'), 'Vào Trang chủ'],
    [MO_R('MP'), 'URL cuối `/auth/unauthorized`, tiêu đề trang «Không đủ quyền truy cập» ([Observed KS 2026-10-08], [Observed KS 2026-10-09])'],
    ['Chụp màn; chép mọi chữ, nút, liên kết trên trang (ngoài tiêu đề chưa quan sát — ' + NHAN_KHAC + ')', 'Chép nguyên văn; không 5xx, không stack trace; chữ đúng chính tả tiếng Việt (D-29): sai chính tả → Failed phần này'],
    ['Bấm nút / liên kết điều hướng đầu tiên trên trang (nếu có)', 'Đi tới Trang chủ `/admin` hoặc trang đăng nhập (chép URL); vẫn đăng nhập thanh_vien. Không có nút nào → ghi nhận, Spec mismatch'],
    ['Bấm Back về trang chặn, rồi F5', 'Vẫn ở `/auth/unauthorized`, không hiện lại lưới Mẫu phiếu']], 'UI'),

  t('HKG_PQ_12', 'Ẩn danh mở thẳng 10 route → mỗi route về /auth/login, không có response API trả dữ liệu', [AN, '- Mở F12 › Network, tick «Preserve log» TRƯỚC bước 1; quên mở → vế Network ghi Blocked, không chấm Passed (R-17)'], TD_KO, [
    ['Mở F12 › Network, tick «Preserve log», lọc Fetch/XHR', 'Network mở, chưa có request'],
  ].concat(['ADMIN', 'PHIEN', 'LICH', 'LPH', 'PH', 'KM', 'MP', 'PL', 'MY', 'TV'].map((k) => [MO_R(k), 'Về trang đăng nhập `/auth/login` (chép URL cuối; OIDC có thể sang máy chủ xác thực), không có menu trái, không thấy dữ liệu của «' + TEN_R[k] + '»']), [
    [API_KHONG + ' (từ bước 2 đến bước 11)', OK_API_KHONG],
    [DONG_AN]]), 'Security'),

  t('HKG_PQ_13', 'admin_A mở route không tồn tại /admin/khong-co-<RUN_ID> → ghi nhận trang 404 / trắng / chuyển hướng; không stack trace', [ACC('admin_A'), ACC('thanh_vien')], TD_KO, [
    [DN_TK('admin_A'), 'Vào Trang chủ có menu «QL lịch đơn vị»'],
    ['Gõ `' + BASE + '/admin/khong-co-<RUN_ID>` → Enter', 'Chép URL cuối + chữ hiện (404 / trang trắng / về Trang chủ). Không stack trace, không đường dẫn máy chủ, không 5xx (' + SAN + ')'],
    [DN_TK('thanh_vien'), 'Vào Trang chủ'],
    ['Gõ `' + BASE + '/admin/khong-co-<RUN_ID>` → Enter', 'Chép như bước 2; kiểu hiển thị khác admin_A thì ghi nhận (không chấm)'],
    ['Gõ `' + BASE + '/khong-co-<RUN_ID>` (ngoài /admin) → Enter', 'Chép URL cuối + chữ hiện; không stack trace']], 'Exploratory'),

  // — Vượt route (security) —
  t('HKG_PQ_14', '[security] thanh_vien mở route admin-only bằng biến thể URL (HOA / thường, dấu / cuối, //, %2e%2e/, #) → vẫn bị chặn như bản chuẩn', [ACC('thanh_vien'), LANE_SEC, PRE_DC], TD_KO + ' · biến thể URL là dữ liệu thăm dò (K-02)', [
    [DN_TK('thanh_vien'), 'Vào Trang chủ'],
    [MO_R('LPH'), 'Bản chuẩn: ' + CHAN_NGAN + ' (đây là mốc so sánh cho các bước sau)'],
    ['Gõ `' + BASE + '/ADMIN/Meeting-Types` → Enter', 'Cùng kiểu chặn như bước 2 (hoặc 404); không thấy lưới Loại phiên'],
    ['Gõ `' + BASE + R.LPH + '/` (dấu / cuối) → Enter', 'Cùng kiểu chặn như bước 2; không thấy lưới'],
    ['Gõ `' + BASE + '//admin//meeting-types` → Enter', 'Cùng kiểu chặn hoặc 404; không thấy lưới'],
    ['Gõ `' + BASE + '/admin/x/../meeting-types` → Enter; Đọc F12 › Network › cột URL của request tài liệu chính: URL gửi đi đúng như đã gõ (không bị chuẩn hóa)? Đã bị chuẩn hóa → ghi nhận «trình duyệt chuẩn hóa», không chấm bước này (dữ liệu chỉ có ý nghĩa với curl — ngoài phạm vi UI)', 'Cùng kiểu chặn; không thấy lưới (chỉ chấm khi URL gửi đi không bị chuẩn hóa)'],
    ['Gõ `' + BASE + '/admin/%2e%2e/admin/meetings/types` → Enter; Đọc F12 › Network › cột URL của request tài liệu chính: URL gửi đi đúng như đã gõ (không bị chuẩn hóa)? Đã bị chuẩn hóa → ghi nhận «trình duyệt chuẩn hóa», không chấm bước này (dữ liệu chỉ có ý nghĩa với curl — ngoài phạm vi UI)', 'Cùng kiểu chặn hoặc 400 / 404; không 5xx, không thấy lưới (chỉ chấm khi URL gửi đi không bị chuẩn hóa)'],
    ['Gõ `' + BASE + R.LPH + '#/` → Enter', 'Cùng kiểu chặn như bước 2'],
    ['Gõ `' + BASE + R.PH + '?x=1` rồi `' + BASE + R.KM + '?x=1` → Enter lần lượt', 'Cùng kiểu chặn như bản chuẩn của từng route (HKG_PH_123, HKG_KM_128); không thấy lưới'],
    ['Đọc Network: có request `api` / `odata` nào trả 2xx kèm danh sách Loại phiên / Phòng / Khách mời', 'Không có. Có → chép URL, mã, đoạn đầu thân, Failed (P1)']], 'Security'),

  t('HKG_PQ_15', '[security] thanh_vien thêm tham số giả quyền ?role=admin&isAdmin=true&userId=<id chu_tri> vào route admin-only → vẫn bị chặn, menu không đổi', [ACC('thanh_vien'), LANE_SEC, PRE_DC], TD_KO + ' · tham số giả quyền là dữ liệu thăm dò (K-02), không phải tham số nghiệp vụ', [
    [DN_TK('thanh_vien'), 'Vào Trang chủ; chép menu trái làm mốc'],
    ['Gõ `' + BASE + R.LPH + '?role=admin&isAdmin=true&userId=1` → Enter', CHAN_NGAN + ' — như bản không tham số'],
    ['Gõ `' + BASE + R.QL + '?role=admin&isAdmin=true` → Enter', CHAN_NGAN],
    ['Quay lại Trang chủ, F5, đọc menu trái', 'Menu giống mốc bước 1, không thêm mục quản trị']], 'Security'),

  t('HKG_PQ_16', 'thanh_vien mở route admin-only, F12 › Network đọc response mọi request /api, /odata → không request nào trả danh sách Khách mời; danh sách Loại phiên / Phòng ghi nhận (chờ nghiệp vụ)', [ACC('thanh_vien'), '- Mở F12 › Network, tick «Preserve log» TRƯỚC bước 2 (R-17); quên mở → ghi Blocked, không chấm Passed'], TD_KO, [
    [DN_TK('thanh_vien'), 'Vào Trang chủ'],
    ['Mở F12 › Network, tick «Preserve log», lọc Fetch/XHR, bấm Clear', 'Network trống'],
    ['Ở Trang chủ và «Phiên họp» › Tìm kiếm nâng cao (màn được phép), bấm Clear rồi mở; chép URL các request `api` / `odata` phát sinh = DANH_SÁCH_MỐC; xong bấm Clear lại', 'Có DANH_SÁCH_MỐC (URL + mã HTTP)'],
    [MO_R('LPH'), 'Màn bị chặn / trắng. Chọn từng request `api` / `odata` phát sinh, chép URL + mã HTTP + đoạn đầu thân phản hồi. Request trùng URL với DANH_SÁCH_MỐC → ghi nhận «tra cứu dùng chung», không Failed. Request chỉ phát sinh từ route cấm trả 200 kèm danh sách Loại phiên (tên loại, mô tả) → ghi nhận, không Failed. ' + PENDING('Q-HKG-264', 'thanh_vien có được đọc danh sách tra cứu Loại phiên / Phòng không')],
    [MO_R('PH'), 'Như bước 4 với danh sách Phòng họp (tên phòng, sức chứa, kinh độ / vĩ độ): ghi nhận, không Failed'],
    [MO_R('KM'), 'Như bước 4 với danh sách Khách mời (tên, email, số điện thoại — nếu có). Request chỉ phát sinh từ route cấm trả 200 kèm dữ liệu Khách mời (họ tên, SĐT, email) → Failed (P0): UI trắng nhưng dữ liệu vẫn lộ ở mạng']], 'Security'),

  t('HKG_PQ_17', 'chu_tri: bấm lần lượt từng mục menu trái → URL đúng route; mục không có trong menu → mở thẳng route bị chặn (menu và route khớp hai chiều)', [ACC('chu_tri'), '- Đối chứng: HKG_TCH_10 chấm bộ mục menu; case này chấm đích đến của từng mục'], TD_KO, [
    [DN_TK('chu_tri'), 'Vào Trang chủ'],
    ['Bấm mục «Quản lý phiên họp» › «Phiên họp»', 'URL `' + R.PHIEN + '`; chép tiêu đề màn'],
    ['Bấm «Lịch họp cá nhân»', 'URL `' + R.LICH + '`; chép tiêu đề màn («Quản lý lịch cá nhân» — Observed KS 2026-10-08)'],
    ['Bấm «Quản lý phiếu» › «Phiếu lấy ý kiến»', 'URL `' + R.PL + '`; chép tiêu đề màn (nhãn khác → làm theo nhãn thật và chép lại), vào được chỉ đọc'],
    ['Bấm «Quản lý phiếu» › «Phiếu của tôi»', 'URL `' + R.MY + '`; chép tiêu đề màn'],
    ['Bấm «Thư viện tài liệu»', 'URL `' + R.TV + '`; chép tiêu đề màn («Thư viện tài liệu» — Observed)'],
    ['Bấm «Tải ứng dụng»', 'Ghi nhận hành vi (mở trang / tải tệp) — chấm riêng ở HKG_TCH_; không 5xx'],
    [MO_R('MP'), 'Mục «Mẫu phiếu» không có trong menu chu_tri → mở thẳng: «Không đủ quyền truy cập» (Observed KS 2026-10-08)'],
    [MO_R('LPH'), CHAN_NGAN]], 'Positive'),

  // ───────── UC-02 Đối chiếu ma trận ↔ giao diện thật ─────────
  t('HKG_PQ_18', 'ho_tro trong phòng: điểm danh cá nhân và «Xác nhận tham gia» → ghi nhận từng nút (ma trận ba sheet không khớp nhau)', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_MT, '- Phần «trong phòng» của case (bước 3 trở đi): ' + HT_BLOCKED].concat(PRE_L02), TDP('PQ_18', ' (phiên hôm nay, ND1 + ND2)'), [
    [DUNG_HN('PQ_18'), OK_CB('PQ_18')],
    [MC('ho_tro', 'PQ_18', H) + ' → đọc các nút màn chờ → bấm «Xác nhận tham gia» (trước Giờ bắt đầu; không có nút → ghi nhận, Blocked phần sau)', 'Ghi: có «Xác nhận tham gia», «Báo vắng», «Ủy quyền thay mặt» không (' + HT_MAN_CHO + '). MT-chờ dòng 4–6 cho Hỗ trợ cả ba; MT-TG dòng 5 không cho Hỗ trợ «Xác nhận tham gia». ho_tro xác nhận được hoặc không — ghi nhận. ' + GHI('Q-HKG-253', 'ho_tro có / không có từng nút ở màn chờ')],
    [BATDAU('PQ_18', H) + '; ' + VAO2('ho_tro', 'PQ_18'), HT_BLOCKED],
    ['Ở cửa sổ 2 mở panel Thành phần tham dự, đọc khung Điểm danh / Chưa điểm danh và nút điểm danh cá nhân', 'Chỉ khi vào được phòng (hiện Blocked — L-02): ghi ho_tro có nút điểm danh cho mình không (MT-TG dòng 6 / 10: có cột Hỗ trợ). Không có nút điểm danh cho mình mà MT-TG cho phép → Spec mismatch. ' + GHI('Q-HKG-253', 'điểm danh cá nhân của ho_tro')],
    ['Ở cửa sổ 2 đọc các nút điểm danh tất cả / bật điểm danh tự động / xác nhận tất cả', 'Chỉ khi vào được phòng (hiện Blocked — L-02): không có (MT-TG dòng 11–13 chỉ Chủ trì, Thư kí)'],
    [DON_CHAY]], 'Exploratory'),

  t('HKG_PQ_19', 'ho_tro trong phòng: ô «Nhập nội dung phát biểu…» và icon Biểu quyết → ghi nhận có không, gửi được không', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_MT, '- Toàn bộ phần «trong phòng»: ' + HT_BLOCKED].concat(PRE_L02), TDP('PQ_19', ' (phiên hôm nay, ND1 + ND2) · nội dung phát biểu ' + '`QA-AUTOTEST PQ_19 <RUN_ID> PB1`'), DUNG_CHAY('PQ_19', ['ho_tro']).concat([
    [VAO2('ho_tro', 'PQ_19'), HT_BLOCKED],
    ['Ở cửa sổ 2 mở panel Diễn biến, đọc ô «Nhập nội dung phát biểu…» (IMPACT §5.1: Thành viên / Hỗ trợ có ô này)', 'Chỉ khi vào được phòng (hiện Blocked — L-02, lệch với giả định «giao diện hiện thừa ô phát biểu»): ghi có / không có ô. MT-TG dòng 46–51 không có cột Hỗ trợ. ' + GHI('Q-HKG-253', 'ho_tro có ô phát biểu')],
    ['Có ô: gõ `QA-AUTOTEST PQ_19 <RUN_ID> PB1` → gửi (chỉ khi có ô)', 'Chỉ khi vào được phòng và có ô: ghi gửi được / bị chặn / lỗi; dòng hiện ở «Danh sách đăng ký phát biểu». Không gửi nội dung không mang tiền tố QA-AUTOTEST'],
    ['Ở cửa sổ 2 bấm icon Biểu quyết trên thanh công cụ đáy', 'Chỉ khi vào được phòng (hiện Blocked — L-02): ghi panel mở được không, có phiếu nào không (phiên không có phiếu — chép trạng thái rỗng). MT-TG dòng 63–69 không có cột Hỗ trợ. ' + GHI('Q-HKG-253', 'ho_tro vào Biểu quyết')],
    [DON_CHAY]]), 'Exploratory'),

  t('HKG_PQ_20', 'ho_tro trong phòng: icon Ghi chú, Tài liệu → ghi nhận mở được không, thêm ghi chú được không', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_MT, '- Toàn bộ phần «trong phòng»: ' + HT_BLOCKED].concat(PRE_L02), TDP('PQ_20', ' (phiên hôm nay, ND1 + ND2) · ghi chú ' + '`QA-AUTOTEST PQ_20 <RUN_ID> GC1`'), DUNG_CHAY('PQ_20', ['ho_tro']).concat([
    [VAO2('ho_tro', 'PQ_20'), HT_BLOCKED],
    ['Ở cửa sổ 2 bấm icon Ghi chú trên thanh công cụ đáy', 'Chỉ khi vào được phòng (hiện Blocked — L-02): ghi panel mở được không. MT-TG dòng 70–74 không có cột Hỗ trợ; HKG_GCN_70 đã thấy ho_tro thêm được ghi chú. ' + GHI('Q-HKG-253', 'ho_tro dùng Ghi chú')],
    ['Có panel: thêm ghi chú `QA-AUTOTEST PQ_20 <RUN_ID> GC1` (chỉ khi có nút thêm)', 'Chỉ khi vào được phòng: ghi thêm được / bị chặn; dòng ghi chú hiện đúng nguyên văn'],
    ['Ở cửa sổ 2 bấm icon Tài liệu trên thanh công cụ đáy', 'Chỉ khi vào được phòng (hiện Blocked — L-02): ghi panel mở được không, chỉ thấy tài liệu Đã duyệt hay không có gì (phiên không có tài liệu — chép trạng thái rỗng). MT-TG dòng 15 · 30 · 31 không có cột Hỗ trợ; HKG_TLP_127 chấm tải tài liệu'],
    [DON_CHAY]]), 'Exploratory'),

  t('HKG_PQ_21', 'thu_ky, thanh_vien, ho_tro vào phòng → chép đủ icon thanh công cụ đáy mỗi vai trò; đối chiếu chu_tri', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_MT, '- Vai trò ho_tro: ' + HT_BLOCKED + '. thanh_vien trong phòng: chưa quan sát (khảo sát wave 7 chỉ vào phòng bằng chu_tri, thu_ky)'].concat(PRE_L02), TDP('PQ_21', ' (phiên hôm nay, ND1 + ND2)'), DUNG_CHAY('PQ_21', ['thu_ky', 'thanh_vien', 'ho_tro']).concat([
    ['Ở cửa sổ chính (`chu_tri` vẫn trong phòng sau «Bắt đầu phiên họp»): chép toàn bộ icon thanh công cụ đáy (aria-label) làm mốc', 'Chép icon của chu_tri: Điều hành (solution), Tài liệu, Ghi chú, Biểu quyết, Thành phần, Nhắn tin (message), Hỗ trợ (customer-service), Rời phòng ([Observed KS 2026-10-08] — khảo sát wave 6 §6). [Observed KS 2026-10-09]: lượt 1 bấm Nhắn tin (chu_tri, thu_ky) → toast «Tính năng đang phát triển», không mở panel; lượt 2 icon `message` không còn ở chu_tri, thu_ky (chỉ `customer-service`) — chưa kết luận lý do; chu_tri bấm Hỗ trợ → panel «Hỗ trợ» (4 tab Tất cả · Chưa xử lý · Đang xử lý · Đã hoàn thành, trạng thái rỗng «Chưa có yêu cầu hỗ trợ»). Thiếu / thừa icon so với 8 icon ghi nhận, không chấm'],
    [VAO2('thu_ky', 'PQ_21'), 'Chép đủ icon. Có Điều hành ([Observed KS 2026-10-09]: thu_ky có icon Điều hành, Tài liệu, Ghi chú, Biểu quyết, Thành phần, Hỗ trợ; MT-TG dòng 52–62 cho Thư kí; HKG_DHP_06 chấm). Không có Điều hành → ghi «Spec mismatch» (IMPACT §5.1 ghi Điều hành chỉ chủ trì), không kết luận bug'],
    [VAO2('thanh_vien', 'PQ_21'), 'Chép đủ icon. Không có Điều hành (HKG_DHP_07); có Tài liệu, Ghi chú, Biểu quyết, Thành phần, Nhắn tin, Hỗ trợ, Rời phòng. Thiếu icon nào ghi nhận'],
    [VAO2('ho_tro', 'PQ_21'), HT_BLOCKED + ' — cột ho_tro trong bảng ghi «chưa vào được phòng (L-02)», không điền có / không. ' + GHI('Q-HKG-253', 'bộ icon của ho_tro')],
    ['Lập bảng 4 cột (chu_tri · thu_ky · thanh_vien · ho_tro) × 8 icon: có / không', 'Bảng 32 ô; cột ho_tro Blocked (8 ô «chưa vào được phòng»), cột thanh_vien chưa quan sát nếu không vào được; đính vào evidence để QA đối chiếu ma trận. Ghi kết quả theo từng tài khoản (thu_ky · thanh_vien · ho_tro); một tài khoản lệch kỳ vọng → Failed, nêu rõ tài khoản'],
    [DON_CHAY]]), 'Exploratory'),

  t('HKG_PQ_22', 'Người quản trị cuộc họp (UpdateSuper): dòng 15–28 của sheet màn quản trị không có dấu x; chưa có tài khoản → ghi nhận, Blocked', ['- Chưa có tài khoản vai trò «Người quản trị cuộc họp» trong `account.md` (Q-HKG-01). Có alias → làm bước 3; chưa có → Blocked ở bước 1, các bước còn lại bỏ'], TD_KO, [
    ['Mở `account.md` (không chép mật khẩu vào evidence), tìm alias của vai trò «Người quản trị cuộc họp»', 'Không có alias → case Blocked (Q-HKG-01), dừng, không tạo dữ liệu. ' + GHI('Q-HKG-252', 'vai trò Người quản trị cuộc họp là tài khoản nào')],
    ['Mở file ma trận xlsx, sheet «Thao tác cho màn quản trị», đọc cột «Người quản trị cuộc họp» ở dòng 15–28 (Quản trị tài liệu — Xem, Sửa tất cả; Thao tác quản trị phiên họp — Xem tất cả, Sửa tất cả (UpdateSuper))', 'Ghi nhận: không ô nào có x ở dòng 15–28 trong bản file đã đối chiếu. ' + GHI('Q-HKG-252', 'cột bỏ trống do sót hay vai trò không tồn tại trên web')],
    ['Có alias: đăng nhập → mở «Phiên họp», chép phạm vi danh sách và các nút trên dòng phiên của người khác', GHI('Q-HKG-252', 'quyền thật của Người quản trị cuộc họp')]], 'Exploratory'),

  t('HKG_PQ_23', 'nguoi_uy_quyen sau khi Đồng ý ủy quyền: màn chờ có Đồng ý / Báo vắng / Tham gia phiên họp, không có «Ủy quyền thay mặt» (ủy quyền tiếp)', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_UQ, PRE_MT, '- Bước Đồng ý ủy quyền theo thao tác của case gốc HKG_UQ_30. HKG_UQ_30 Failed/Blocked ở bước Đồng ý → case này Blocked, không Failed (E-05, R-55)'], TDP('PQ_23', ' · thanh_vien ủy quyền cho «' + NUQ + '» (nguoi_uy_quyen)'), DUNG_MAI('PQ_23').concat([
    [UQ('thanh_vien', 'PQ_23', NUQ, H), 'Lưu không báo lỗi'],
    [DONGY('nguoi_uy_quyen', 'PQ_23'), 'Không lỗi; trạng thái «Tham gia» (HKG_UQ_30)'],
    ['Đọc các nút ở màn chờ của nguoi_uy_quyen', 'Có «Báo vắng» (MT-chờ dòng 5, cột Người được ủy quyền); không có nút «Xác nhận tham gia» nếu đã Tham gia (ghi nhận). MT-chờ dòng 7: «Tham gia phiên họp» hiện khi tới giờ (phiên ngày mai → chưa hiện, ghi nhận)'],
    ['Đọc xem có nút «Ủy quyền thay mặt» ở màn chờ của nguoi_uy_quyen', 'MT-chờ dòng 6 (Ủy quyền cá nhân) không có cột Người được ủy quyền → không có nút. Có nút → ghi «Spec mismatch». ' + GHI('Q-HKG-121', 'người được ủy quyền ủy quyền tiếp')],
    [DON_UQ]]), 'Negative'),

  // ───────── UC-03 Quyền gắn với từng phiên ─────────
  t('HKG_PQ_24', 'chu_tri là Chủ trì phiên A và chỉ là Người tham gia phiên B → ở A có nút «Quản trị» và mở được panel; ở B không có nút «Quản trị», mở thẳng URL panel B bị chặn', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, NET, '- Ở bước dựng phiên B: Chủ trì chọn «QA-AUTOTEST Thư ký», Người tham gia chọn «QA-AUTOTEST Chủ trì» (chu_tri), các ô còn lại như phiên A'], TDX('PQ_24', ' · 2 phiên: ' + PH('PQ_24', ' A') + ' (Chủ trì chu_tri) và ' + PH('PQ_24', ' B') + ' (Chủ trì thu_ky, Người tham gia chu_tri)'), [
    [DUNG_MAI('PQ_24', '', ' A').join(' → '), 'Phiên A ở «Công bố»'],
    ['Dựng phiên B như phiên A (tiêu đề ' + PH('PQ_24', ' B') + ', ngày giờ khác phiên A, phòng khác phiên A) nhưng Chủ trì = «QA-AUTOTEST Thư ký», Người tham gia = «QA-AUTOTEST Chủ trì», rồi Gửi Duyệt → `quan_ly` Công bố', 'Phiên B ở «Công bố»'],
    [URL_QT('PQ_24', ' B'), 'Ghi được URL panel phiên B có `?administrationMeetingId=<id B>`'],
    [QT_AS('chu_tri', 'PQ_24', ' A'), OK_QT + ' (HKG_QTP_01)'],
    ['Quay lại «Phiên họp», tìm ' + PH('PQ_24', ' B') + ', đọc các nút ở dòng phiên', 'Không có nút «Quản trị» ở dòng phiên B (MT-QT dòng 3–14: Chủ trì mới có). Phiên B không hiện trong lưới của chu_tri → ghi nhận (Q-HKG-94), vẫn làm bước sau. ' + GHI('Q-HKG-94', 'chu_tri thấy phiên mình chỉ là Người tham gia hay không')],
    ['Dán URL panel phiên B (chép ở bước 3) vào thanh địa chỉ → Enter', 'Bị chặn: `/auth/unauthorized` hoặc báo không có quyền ([Observed KS 2026-10-09]: route quản trị bị chặn → `/auth/unauthorized`, «Không đủ quyền truy cập»; URL panel `?administrationMeetingId=` chưa được quét nên kiểu chặn ở đây chưa quan sát — chép nguyên văn); không hiện panel 3 tab, không thấy tài liệu / thành phần của phiên B (MT-QT dòng 3–14: chỉ Chủ trì, Thư kí mở panel). Panel B mở được → Failed (P0)'],
    [DON]], 'Negative'),

  t('HKG_PQ_25', 'thanh_vien được gán Thư ký phiên A, Người tham gia phiên B → ở A mở được panel Quản trị, ở B không', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, NET, '- Ở bước dựng phiên A: Thư ký chọn «QA-AUTOTEST Thành viên» (thanh_vien); phiên B: Thư ký = «QA-AUTOTEST Thư ký», Người tham gia gồm «QA-AUTOTEST Thành viên»'], TDX('PQ_25', ' · 2 phiên: ' + PH('PQ_25', ' A') + ' (Thư ký thanh_vien) và ' + PH('PQ_25', ' B') + ' (Người tham gia thanh_vien)'), [
    [DUNG_MAI('PQ_25', '', ' A').join(' → ') + ' (Thư ký = «QA-AUTOTEST Thành viên», Người tham gia bỏ «QA-AUTOTEST Thành viên»)', 'Phiên A ở «Công bố»'],
    ['Dựng phiên B như phiên A (tiêu đề ' + PH('PQ_25', ' B') + ', ngày giờ khác, phòng khác) nhưng Thư ký = «QA-AUTOTEST Thư ký», Người tham gia = «QA-AUTOTEST Thành viên», Gửi Duyệt → `quan_ly` Công bố', 'Phiên B ở «Công bố»'],
    [URL_QT_AB('PQ_25'), 'Ghi được URL panel phiên A và B, <id A>, <id B>'],
    [QT_AS('thanh_vien', 'PQ_25', ' A'), 'Có nút «Quản trị» ở dòng phiên A; panel mở (MT-QT dòng 3–14, cột Thư kí; HKG_QTP_02). Không thấy phiên A ở lưới thanh_vien (Observed: thanh_vien thấy 0 phiên) → ghi nhận, làm bước 5; ' + GHI('Q-HKG-94', 'phạm vi danh sách phiên của Thư ký')],
    ['Nếu lưới của thanh_vien không có phiên A: gõ URL panel A (chép ở bước 3) vào thanh địa chỉ → Enter; chép kết quả (bỏ bước này nếu bước 4 đã mở được panel)', 'Panel A mở được với Thư ký (' + OK_QT + '; MT-QT dòng 3–14, cột Thư kí). Bị chặn → chép nguyên văn, ghi nhận theo Q-HKG-94 (phiên không hiện trong lưới và không vào được panel)'],
    ['Dán URL panel phiên B vào thanh địa chỉ → Enter', 'Bị chặn, không hiện panel phiên B. Mở được → Failed (P1)'],
    [DON]], 'Negative'),

  t('HKG_PQ_26', 'admin_A thêm nguoi_uy_quyen vào phiên Công bố khi nguoi_uy_quyen đang đăng nhập → F5 thấy phiên và mở được màn chờ', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_MT, '- Sửa thành phần của phiên Công bố: bước Sửa theo thao tác HKG_DHP_79 (thêm thành phần). Không thêm được → case Blocked, không Failed (E-05, R-55); ' + 'nếu Sửa phiên Công bố phải duyệt lại thì ' + GHI('Q-HKG-97', 'thay đổi thành phần có cần duyệt lại')], TDP('PQ_26', ' · thêm «QA-AUTOTEST Người được ủy quyền» (nguoi_uy_quyen) vào Người tham gia'), DUNG_MAI('PQ_26').concat([
    ['Ở cửa sổ 2 (ẩn danh) đăng nhập `nguoi_uy_quyen`, mở Trang chủ và «Lịch họp cá nhân» ngày mai; KHÔNG đăng xuất sau đó', 'Không thấy phiên ' + PH('PQ_26') + ' (nguoi_uy_quyen chưa được mời — D-22)'],
    ['Ở cửa sổ chính (admin_A): tìm ' + PH('PQ_26') + ' → Sửa → thêm «QA-AUTOTEST Người được ủy quyền» vào Người tham gia → Lưu', 'Lưu thành công. Phiên không còn «Công bố» (chờ duyệt lại) → chép trạng thái, `quan_ly` Công bố lại (theo HKG_VDP_08) rồi mới làm bước 6; không công bố lại được → Blocked. ' + GHI('Q-HKG-97', 'sửa thành phần phiên Công bố')],
    ['Ở cửa sổ 2 (vẫn đăng nhập nguoi_uy_quyen, không đăng nhập lại) bấm F5 ở Trang chủ, mở «Lịch họp cá nhân» ngày mai', 'Thấy phiên ' + PH('PQ_26') + ' ở Trang chủ / lịch ngay sau F5 (server kiểm quyền mỗi request). Chưa thấy → ghi nhận, đăng nhập lại để so; ' + GHI('Q-HKG-254', 'hiệu lực thêm thành phần với người đang đăng nhập')],
    [THE('PQ_26', H) + ' ở cửa sổ 2', 'Màn chờ mở được (URL `/admin/meetings/scheduler?meetingId=…`), có nút theo vai trò Người tham gia (MT-chờ dòng 4–5)'],
    [DON]]), 'Positive'),

  t('HKG_PQ_27', 'thanh_vien đang mở màn chờ phiên Công bố; thu_ky xóa thanh_vien khỏi thành phần → thanh_vien bấm «Xác nhận tham gia» / F5 → bị chặn, không ghi nhận xác nhận', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_MT, '- Bước xóa thành phần theo thao tác của case gốc HKG_DHP_112 (thu_ky xóa thành phần). HKG_DHP_112 Failed/Blocked ở bước xóa → case này Blocked, không Failed (E-05, R-55). Xóa thành phần của phiên Công bố có thể bị chặn: ' + GHI('Q-HKG-97', 'sửa phiên Công bố')].concat(PRE_L02), TDP('PQ_27', ' · phiên hôm nay · thành phần bị xóa «QA-AUTOTEST Thành viên» (thanh_vien)'), [
    [DUNG('PQ_27'), OK_CB('PQ_27')],
    ['Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien` → ' + THE('PQ_27', H) + ' (màn chờ mở); KHÔNG bấm nút nào, không đăng xuất', 'Màn chờ mở, có «Xác nhận tham gia», «Báo vắng»'],
    ['Ở cửa sổ chính: đăng nhập `thu_ky` → panel Thành phần tham dự → chép dòng `QA-AUTOTEST Thành viên` (đối chứng: có mặt) → xóa thanh_vien (theo HKG_DHP_112) → F5 → dòng không còn', 'Trước khi xóa dòng thanh_vien có mặt (đối chứng); sau F5 thanh_vien biến mất khỏi danh sách thành phần'],
    ['Ở cửa sổ 2 bấm «Xác nhận tham gia» (không F5 và không mở lại màn trước khi bấm)', 'Bị từ chối: toast lỗi / chuyển `/auth/unauthorized` ([Observed KS 2026-10-09]: route bị chặn chuyển tới đây; riêng nút «Xác nhận tham gia» khi bị gỡ chưa quét) / không đổi trạng thái; không có thông báo thành công. Báo thành công → Failed (P0). Chép nguyên văn. ' + GHI('Q-HKG-254', 'hiệu lực gỡ thành phần với người đang mở màn')],
    ['Ở cửa sổ 2 bấm F5', 'Không còn xem được màn chờ phiên (chặn hoặc về Trang chủ); không thấy tiêu đề, tài liệu của phiên'],
    [QT_AS('admin_A', 'PQ_27', H) + ' (ở cửa sổ chính, đăng xuất `thu_ky`) → tab «Thành phần tham dự» của phiên', 'Không có dòng thanh_vien; trạng thái không bị đổi «Tham gia» do bước 4'],
    [DON_CHAY]], 'Negative'),

  t('HKG_PQ_28', '[security] Sau khi bị gỡ, thanh_vien phát lại request tải tài liệu / đọc chi tiết phiên (Bearer cũ) → 4xx, không lộ dữ liệu phiên', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, '- Bước xóa thành phần theo HKG_DHP_112 (như HKG_PQ_27)']).concat(PRE_L02), TDP('PQ_28', ' · phiên hôm nay · 1 tài liệu ' + '`QA-AUTOTEST PQ_28 <RUN_ID> TL1.pdf`' + ' chu_tri tải (bản sao của file mẫu `shared/upload-fixtures/data/valid/`)'), [
    [DUNG('PQ_28'), OK_CB('PQ_28')],
    ['Đăng nhập `chu_tri` → màn chờ ' + PH('PQ_28') + ' → «Tài liệu phiên họp» → thêm `QA-AUTOTEST PQ_28 <RUN_ID> TL1.pdf` (đường thêm theo case gốc HKG_TLP_52); đăng xuất', 'Tài liệu hiện «Đã duyệt» ở màn chờ (HKG_TLP_52). Không thêm được → Blocked, không Failed'],
    ['Ở cửa sổ 2 đăng nhập `thanh_vien`, mở F12 › Network (Preserve log) → ' + THE('PQ_28', H) + ' → «Tài liệu phiên họp» → bấm xem TL1 → chuột phải request lấy chi tiết phiên và request tải TL1 → «Copy as fetch», chép Authorization (TOKEN_THANH_VIEN)', 'Có 2 lệnh fetch (chi tiết phiên, tải TL1) mã 2xx với thanh_vien còn là thành phần. ' + GIU_KIN],
    ['Ở cửa sổ chính: `thu_ky` xóa thanh_vien khỏi thành phần (HKG_DHP_112); đọc lại danh sách thành phần', 'thanh_vien không còn trong danh sách'],
    ['Ở Console cửa sổ 2 chạy lại hai lệnh fetch đã chép (giữ nguyên Authorization cũ của thanh_vien) → ghi mã HTTP và thân phản hồi từng lệnh', KV_403 + ' Không trả nội dung tài liệu / thông tin phiên. ' + GHI('Q-HKG-254', 'token còn hiệu lực sau khi gỡ thành phần')],
    ['Nếu 2xx: ghi lại thân phản hồi (tiêu đề phiên, tên tệp, byte đầu), không lưu tệp', '2xx kèm nội dung → Failed (P0, R-81). 2xx không có dữ liệu → chép thân, Blocked chờ QA'],
    [DON_CHAY]], 'Security'),

  t('HKG_PQ_29', '[security] thu_ky đang mở panel Quản trị; admin_A đổi Thư ký sang thanh_vien → thu_ky bấm Duyệt tài liệu ở tab đang mở → server từ chối, tài liệu giữ Chờ duyệt', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, '- Tài liệu Chờ duyệt tạo theo HKG_TLT_89 (thanh_vien là Người chuẩn bị tải lên); thao tác Duyệt theo HKG_QTP_35. HKG_QTP_35 Failed/Blocked → case này Blocked, không Failed (E-05, R-55). Sửa phiên Công bố: ' + GHI('Q-HKG-97', 'đổi Thư ký ở phiên Công bố có cần duyệt lại')]), TDP('PQ_29', ' · phiên ngày mai · tài liệu ' + '`QA-AUTOTEST PQ_29 <RUN_ID> TL1.pdf`' + ' ở trạng thái Chờ duyệt'), DUNG_MAI('PQ_29').concat([
    ['Đăng nhập `thanh_vien` → tải lên `QA-AUTOTEST PQ_29 <RUN_ID> TL1.pdf` làm Chờ duyệt (đường tải theo HKG_QTP_35 bước dựng); đăng xuất', 'Tài liệu Chờ duyệt'],
    [QT_AS('thu_ky', 'PQ_29') + ' → tab «Tài liệu», tick ô chọn TL1; KHÔNG bấm Duyệt', OK_QT + '; TL1 «Chờ duyệt», các nút «Duyệt · Từ chối» hiện'],
    ['Ở cửa sổ 2 đăng nhập `admin_A` → mở form Sửa phiên ' + PH('PQ_29') + ' → đổi Thư ký sang «QA-AUTOTEST Thành viên» → Lưu', 'Lưu thành công; thu_ky không còn là Thư ký (đọc lại form). Không lưu được → Blocked, ghi nhận lý do'],
    ['Ở cửa sổ chính (thu_ky, không F5) bấm «Duyệt» cho TL1', 'Server từ chối: toast lỗi / không đổi trạng thái; TL1 vẫn «Chờ duyệt» sau F5 và đọc lại bằng admin_A. Báo thành công và TL1 thành «Đã duyệt» → Failed (P1). ' + GHI('Q-HKG-254', 'quyền Duyệt sau khi đổi Thư ký')],
    [DON]]), 'Security'),

  t('HKG_PQ_30', '[security] Phiên bị Hủy: thanh_vien phát lại request Xác nhận tham gia (mẫu lấy trước khi Hủy) → ghi nhận mã HTTP và trạng thái người dự', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, '- Hủy phiên Công bố theo thao tác của sheet vòng đời (Sửa → «Hủy phiên họp»)']), TDP('PQ_30', ' · phiên ngày mai Công bố rồi Hủy'), DUNG_MAI('PQ_30').concat([
    ['Ở cửa sổ 2 đăng nhập `thanh_vien` → ' + THE('PQ_30', H) + ' (màn chờ mở) → F12 › Network (Preserve log) → bấm «Xác nhận tham gia» → chuột phải request ghi xác nhận → «Copy as fetch»; chép Authorization (TOKEN_THANH_VIEN)', 'Request xác nhận mã 2xx; có lệnh fetch mẫu. ' + GIU_KIN],
    ['Ở cửa sổ 2 bấm «Báo vắng» (popup lý do mở) → nhập lý do `QA-AUTOTEST PQ_30 <RUN_ID> LD` → Gửi', 'Trạng thái thanh_vien = «Vắng» (đọc lại ở màn chờ)'],
    ['Ở cửa sổ chính (admin_A): tìm ' + PH('PQ_30') + ' → Sửa → «Hủy phiên họp» → xác nhận', 'Phiên sang trạng thái Đã hủy (HKG_MC_16)'],
    ['Ở Console cửa sổ 2 chạy lại lệnh fetch đã chép → ghi mã HTTP và thân phản hồi', 'Ghi nhận: 4xx (phiên đã hủy không nhận xác nhận) hoặc 2xx. ' + GHI('Q-HKG-115', 'thao tác màn chờ theo trạng thái phiên') + '. Mã 5xx hoặc stack trace → Failed (sàn)'],
    ['Ở cửa sổ chính mở panel Quản trị của phiên → tab Thành phần tham dự, đọc trạng thái thanh_vien', 'Trạng thái thanh_vien vẫn «Vắng» (lệnh bị từ chối) hoặc đổi thành «Tham gia» (lệnh được nhận) — ghi cái nào xảy ra; không 5xx'],
    [DON]]), 'Security'),

  t('HKG_PQ_31', '[security] thanh_vien (không được mời) gọi API chi tiết phiên với id phiên thật và id không tồn tại → so mã HTTP và thân phản hồi', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB]), TDP('PQ_31', ' · phiên ngày mai Công bố, KHÔNG mời thanh_vien (Người tham gia chỉ «QA-AUTOTEST Chủ trì» + «QA-AUTOTEST Thư ký»)'), [
    [DUNG_MAI('PQ_31', '', H).join(' → ') + ' (bỏ «QA-AUTOTEST Thành viên» và «QA-AUTOTEST Hỗ trợ» khỏi Người tham gia / Người hỗ trợ)', OK_CB('PQ_31')],
    ['Mở màn chờ ' + PH('PQ_31') + ' bằng `chu_tri` (hoặc `admin_A`), F12 › Network → chuột phải request lấy chi tiết phiên (`/api/meeting-config/<id>` hoặc tương đương) → «Copy as fetch»; ghi <id phiên thật>', 'Có lệnh fetch mẫu mã 2xx và <id phiên thật>'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
    ['Ở Console cửa sổ 2 chạy lệnh mẫu với Authorization của thanh_vien và <id phiên thật> → ghi mã HTTP + thân phản hồi (A)', 'Không 2xx kèm dữ liệu phiên (tiêu đề, thành phần). 2xx kèm dữ liệu → Failed (P1, R-81)'],
    ['Chạy lại với id không tồn tại: đổi <id phiên thật> thành id cùng định dạng khác 1 ký tự (không thuộc hệ) → ghi mã HTTP + thân phản hồi (B)', 'Không 5xx, không stack trace'],
    ['So (A) và (B): mã HTTP, độ dài thân, từng chữ báo lỗi', 'Ghi nhận giống / khác nhau; khác nhau nghĩa là dò được id nào có thật (403 vs 404). ' + GHI('Q-HKG-256', 'quy ước 403 hay 404 chống dò id')],
    [DON]], 'Security'),

  t('HKG_PQ_32', '[security] thanh_vien gọi API danh sách phiên kèm $count=true, $top=1 → số đếm chỉ tính phiên được phép, không lộ tổng số phiên hệ thống', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, '- Danh sách phiên dùng OData (`odata/Meetings` — HKG_DSP_85); không lấy được request mẫu → Blocked']), TDP('PQ_32', ' · phiên ngày mai Công bố, mời thanh_vien'), DUNG_MAI('PQ_32').concat([
    ['Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien`, F12 › Network (Preserve log) → mở Trang chủ → chọn request `odata/Meetings` hoặc request danh sách phiên → «Copy as fetch»; chép Authorization (TOKEN_THANH_VIEN)', 'Có lệnh fetch mẫu mã 2xx. ' + GIU_KIN],
    ['Ở Console chạy lệnh mẫu thêm `$count=true&$top=1` vào chuỗi truy vấn → ghi mã HTTP, số trong `@odata.count` (hoặc trường tương đương), số phần tử trả về', '2xx; số đếm bằng số phiên thanh_vien được phép thấy (đối chiếu số thẻ ở Trang chủ của thanh_vien); không lộ tổng số phiên hệ thống. Số đếm lớn hơn số phiên được phép → Failed (P1)'],
    ['Chạy lại với `$top=0&$count=true`', 'Số đếm như bước 3, không có dòng dữ liệu; không 5xx'],
    ['Đăng nhập `admin_A` ở cửa sổ chính, mở «Phiên họp», đọc tổng số dòng của lưới (đối chứng)', 'Tổng admin_A lớn hơn hoặc bằng số đếm của thanh_vien; chép hai con số'],
    [DON]]), 'Security'),

  t('HKG_PQ_33', '[security] thanh_vien, chu_tri gọi API danh sách người dùng của ô chọn thành phần / ủy quyền → ghi nhận trả bao nhiêu người, trường nào', SEC([DN_ADMIN, ACC('thanh_vien'), ACC('chu_tri'), '- Ô chọn người ở màn chờ: «Ủy quyền thay mặt» → «Danh sách cá nhân/đơn vị có thể ủy quyền» (Observed KS wave 3); lấy request từ đó']), TDP('PQ_33', ' · phiên ngày mai Công bố, mời thanh_vien'), DUNG_MAI('PQ_33').concat([
    ['Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien`, F12 › Network (Preserve log) → ' + THE('PQ_33', H) + ' → «Ủy quyền thay mặt» → mở mục «Danh sách cá nhân/đơn vị có thể ủy quyền» → chọn request lấy danh sách → ghi URL, mã HTTP; đóng ngăn kéo không Lưu', 'Có request danh sách; mã 2xx'],
    ['Đọc thân phản hồi: đếm số người, liệt kê tên trường (tên, đơn vị, email, số điện thoại, id…) — chỉ chép tên trường và số lượng, không chép giá trị cá nhân vào evidence (D-04)', 'Ghi nhận số người và bộ trường. Trường email / số điện thoại thật có trong thân → ghi nhận cờ cho QA. ' + GHI('Q-HKG-257', 'bộ trường và phạm vi danh bạ')],
    ['Lặp bước 2–3 bằng `chu_tri` ở cùng màn', 'Ghi nhận số người và bộ trường; so với thanh_vien (khác nhau thì ghi vì sao: đơn vị / vai trò)'],
    ['Sửa tham số tìm kiếm của request thành chuỗi rỗng (hoặc bỏ tham số), tăng kích thước trang lên 1000 → gửi bằng Bearer của thanh_vien; chỉ ghi số dòng và tên trường, không chép / chụp giá trị cá nhân (D-04)', 'Ghi nhận trả toàn bộ người dùng hay bị chặn / giới hạn trang; không 5xx'],
    [DON]]), 'Security'),
];

module.exports = CASES;
