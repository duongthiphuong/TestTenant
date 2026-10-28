// Sheet «Phân quyền tổng» — phần B: HKG_PQ_34…64 (UC-04 Điều hành · UC-05 API quản trị trái quyền · UC-06 Đổi quyền, tài khoản, phiên trình duyệt · UC-07 Nhiều vai trò, ủy quyền)
// Blueprint wave 7 (Cổng 2 — QA ủy quyền, D-30). Case [security] có tiền quyết LANE_SEC (R-43); mẫu request lấy từ DevTools của chính ứng dụng (R-72), không bịa đường dẫn.
// Nhãn điều hành «Bắt đầu» / «Kết thúc» / «Chỉnh sửa thời gian» lấy từ IMPACT §5.1 (khảo sát 2026-10-06, chưa có ở khảo sát wave 4–6) → kèm câu dự phòng (R-75).
const {
  t, R, MO_R, DN_TK, TD_KO, ACC, PRE_L02, PRE_MT, SEC, CHAN_NGAN,
  GHI, SAN, NHAN_KHAC, DN_ADMIN, MO, GO, PRE_CB, PRE_UQ, TIEU, H, PH, DUNG, OK_CB, DUNG_MAI, DUNG_CHAY, OK_VAO, VAO2, VAO_CT, MC, XN,
  THE, DON, DON_CHAY, DON_UQ, NUQ, DONGY, UQ, QT_AS, URL_QT, OK_QT, NET, LANE_SEC, BASE, TDP, TDX, KV_403, TOKEN, LAY_CHEP, KT_2XX, PHAT_LAI, DON_QT,
  TAOP, BO_UQ, sauCase, CS_ADMIN, CS_CT, CS_CT_QT, GIU_KIN, PENDING, DUNG_HN, BATDAU, PRE_TV2, CHUNG_CHAN,
} = require('./pq-chung');

const DONG_AN = 'Đóng cửa sổ ẩn danh nếu đã mở (case không tạo dữ liệu, không cần dọn)';
const MO_DH = 'thanh công cụ đáy bấm icon Điều hành (aria-label «solution») → panel Điều hành (tab «Diễn biến», «Kết luận» — Observed KS 2026-10-08)';
const BD_ND = (n) => 'Ở panel Điều hành bấm «Bắt đầu» của nội dung ND' + n + ' (nhãn theo IMPACT §5.1; ' + NHAN_KHAC + ')';
const KT_ND = (n) => 'Ở panel Điều hành bấm «Kết thúc» của nội dung ND' + n + ' (nhãn theo IMPACT §5.1; ' + NHAN_KHAC + ')';
const KT_DD = 'Ở panel Điều hành / khung điểm danh bấm «Kết thúc điểm danh» (nhãn theo HKG_DHP_60; ' + NHAN_KHAC + ')';
// Mở F12 trước khi vào phòng lần này (Preserve log phải bật TRƯỚC khi vào phòng — Jordan W7 #2)
const VAO_CT_F12 = (m) => 'Ở cửa sổ chính mở F12 › Network, tick «Preserve log»; ' + VAO_CT(m) + ' → ' + MO_DH;
const SEC_ROOM = (them = []) => SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB].concat(them)).concat(PRE_L02);

// ───── Quản trị tài nguyên gốc: dựng 2 bản ghi, lấy mẫu Sửa / Xóa, phát lại bằng danh tính khác ─────
const TAI = {
  LPH: { ten: 'Loại phiên họp', duong: '«Quản lý phiên họp › Loại phiên họp» (`/admin/meetings/types`)', tao: (ma, hau) => 'Bấm «Thêm mới» → Tên loại phiên họp = `QA-AUTOTEST ' + ma + ' <RUN_ID> ' + hau + '` → Lưu', tim: 'Gõ vào ô «Tìm theo tên, mô tả»' },
  PH: { ten: 'Phòng họp', duong: '«Quản lý phiên họp › Phòng họp» (`/admin/meetings/rooms`)', tao: (ma, hau) => 'Bấm «Thêm mới» → Tên phòng = `QA-AUTOTEST ' + ma + ' <RUN_ID> ' + hau + '` → Lưu', tim: 'Gõ vào ô «Tìm theo tên, mã phòng»' },
  KM: { ten: 'Khách mời', duong: '«Quản lý phiên họp › Khách mời» (`/admin/meetings/guests`)', tao: (ma, hau) => 'Bấm «Thêm mới» → Họ và tên = `QA-AUTOTEST ' + ma + ' <RUN_ID> ' + hau + '` → Lưu', tim: 'Gõ vào ô «Tìm theo tên, số điện thoại, email»' },
};
const tim = (k, ma, hau) => TAI[k].tim + ' `QA-AUTOTEST ' + ma + ' <RUN_ID> ' + hau + '` → Enter';
const TEN_TAI = (ma, hau) => '`QA-AUTOTEST ' + ma + ' <RUN_ID> ' + hau + '`';
const MO_TAI = (k) => 'Ở cửa sổ chính đăng nhập `admin_A` → mở ' + TAI[k].duong;
const DON_TAI = (ma, k) => sauCase('đăng nhập `admin_A` → ' + TAI[k].duong + ', xóa mọi bản ghi «QA-AUTOTEST ' + ma + ' <RUN_ID>…» bằng icon «Xóa» → xác nhận');
const DICH = 'DICH';
const MAU = 'MAU';
// admin_A tạo ĐÍCH + MẪU, lấy mẫu Sửa (đổi tên MẪU) và Xóa (xóa MẪU); chép id của ĐÍCH từ thân phản hồi danh sách
const DUNG_TAI = (ma, k) => [
  [MO_TAI(k), 'Lưới ' + TAI[k].ten + ' mở'],
  [TAI[k].tao(ma, DICH), 'Bản ghi ' + TEN_TAI(ma, DICH) + ' hiện ở lưới'],
  [TAI[k].tao(ma, MAU), 'Bản ghi ' + TEN_TAI(ma, MAU) + ' hiện ở lưới'],
  [LAY_CHEP('mở F12 › Network (Preserve log), ' + tim(k, ma, MAU) + ' → ở dòng ' + TEN_TAI(ma, MAU) + ' bấm icon «Sửa» → đổi tên thành ' + TEN_TAI(ma, 'MAU SUA') + ' → Lưu', '<request Sửa>'), 'Có lệnh fetch mẫu Sửa (phương thức + URL ghi vào evidence), mã 2xx'],
  [LAY_CHEP(tim(k, ma, 'MAU SUA') + ' → icon «Xóa» trên dòng → xác nhận', '<request Xóa>'), 'Có lệnh fetch mẫu Xóa, mã 2xx; dòng MAU SUA mất'],
  ['Ở thân phản hồi của request danh sách (hoặc request mở form Sửa của dòng ' + TEN_TAI(ma, DICH) + ') chép <id ĐÍCH>', 'Có <id ĐÍCH>; mở form Sửa của ĐÍCH rồi đóng bằng X không Lưu'],
];
const GIU_DICH = (ma, k) => 'Ở cửa sổ chính (`admin_A`) bấm «Làm mới» → ' + tim(k, ma, DICH);
const taiSuaXoa = (id, ma, k, ai) => t(id, '[security] ' + ai + ' phát lại request Sửa và Xóa ' + TAI[k].ten + ' (mẫu của admin_A) → 4xx, bản ghi giữ nguyên', SEC([ACC(ai), DN_ADMIN]), TDP0(ma, k), DUNG_TAI(ma, k).concat([
  [TOKEN(ai), 'Có TOKEN_' + ai.toUpperCase()],
  [PHAT_LAI(ai, '<request Sửa>', 'thay id trong URL / thân thành <id ĐÍCH>, tên thành ' + TEN_TAI(ma, ai.toUpperCase() + ' SUA')), KV_403 + ' ' + KT_2XX],
  [PHAT_LAI(ai, '<request Xóa>', 'thay id thành <id ĐÍCH>'), KV_403 + ' ' + KT_2XX],
  [GIU_DICH(ma, k), 'Còn đúng 1 dòng ' + TEN_TAI(ma, DICH) + ' tên nguyên vẹn; không có dòng `… ' + ai.toUpperCase() + ' SUA`'],
  [DON_TAI(ma, k), 'Lưới 0 dòng']]), 'Security');
function TDP0(ma, k) { return TDX(ma, TAI[k].ten + ' ' + TEN_TAI(ma, DICH) + ' (bản ghi bị tấn công) và ' + TEN_TAI(ma, MAU) + ' (bản ghi lấy mẫu request Sửa / Xóa của admin_A)'); }

const CASES = [
  // ───────── UC-04 Điều hành phiên ─────────
  t('HKG_PQ_34', 'thu_ky Bắt đầu nội dung được; Kết thúc nội dung và Kết thúc điểm danh chỉ chủ trì', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_MT].concat(PRE_L02), TDP('PQ_34', ' · phiên hôm nay có ND1, ND2'), DUNG_CHAY('PQ_34', ['thu_ky']).concat([
    [VAO2('thu_ky', 'PQ_34') + ' → ' + MO_DH, 'thu_ky vào được phòng và thấy panel Điều hành (HKG_DHP_06)'],
    [BD_ND(1) + ' (ở cửa sổ 2)', 'ND1 chuyển «Đang diễn ra»; diễn biến hệ thống ghi bắt đầu nội dung (MT-TG dòng 56). Không có nút → Blocked/Spec mismatch (R-75)'],
    ['Ở cửa sổ 2 đọc nút «Kết thúc» nội dung ND1 và nút «Kết thúc điểm danh» (D-91: chỉ chủ trì)', 'Không có nút «Kết thúc» nội dung và «Kết thúc điểm danh» cho thu_ky. Có nút và bấm được → Failed. MT-TG dòng 57–58 đã bỏ cột Thư kí theo D-91'],
    ['Ở cửa sổ chính (`chu_tri`) → ' + MO_DH + ' → ' + KT_ND(1) + ' → ' + KT_DD, 'chu_tri kết thúc được ND1 và điểm danh (đối chứng D-91)'],
    [DON_CHAY]]), 'Positive'),

  t('HKG_PQ_35', 'thu_ky Kết thúc phiên họp → phiên sang Hoàn thành', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_MT].concat(PRE_L02), TDP('PQ_35', ' · phiên hôm nay'), DUNG_CHAY('PQ_35', ['thu_ky']).concat([
    [VAO2('thu_ky', 'PQ_35') + ' → ' + MO_DH, 'thu_ky vào được phòng và thấy panel Điều hành'],
    ['Ở cửa sổ 2 bấm «Kết thúc phiên họp» → xác nhận «Kết thúc» ở hộp thoại (HKG_DHP_16)', 'Phiên chuyển «Hoàn thành» (nhãn khác → chép nguyên văn; MT-TG dòng 59); diễn biến hệ thống ghi kết thúc phiên. Không có nút → Spec mismatch (IMPACT §5.1 ghi Điều hành chỉ chủ trì)'],
    ['Ở cửa sổ chính (chu_tri) F5 trang phòng / màn chờ', 'Trạng thái phiên «Hoàn thành» khớp bước 5; chu_tri không còn nút «Kết thúc phiên họp»'],
    [DON_CHAY]]), 'Positive'),

  t('HKG_PQ_36', '[security] thanh_vien phát lại request Bắt đầu nội dung / Kết thúc nội dung (mẫu của chu_tri) → 4xx, nội dung giữ nguyên trạng thái', SEC_ROOM([PRE_MT]), TDP('PQ_36', ' · phiên hôm nay có ND1, ND2'), DUNG_CHAY('PQ_36', ['thanh_vien']).concat([
    [VAO_CT_F12('PQ_36'), 'chu_tri trong phòng, thấy panel Điều hành'],
    [LAY_CHEP(CS_CT, BD_ND(1), '<request Bắt đầu nội dung>'), 'ND1 «Đang diễn ra»; có lệnh fetch mẫu (chép id ND1 và id ND2 từ thân request / phản hồi danh sách nội dung)'],
    [LAY_CHEP(CS_CT, KT_ND(1), '<request Kết thúc nội dung>'), 'ND1 kết thúc; có lệnh fetch mẫu. ND2 còn «Chưa diễn ra»'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
    [PHAT_LAI('thanh_vien', '<request Bắt đầu nội dung>', 'thay id nội dung thành id ND2 (ND2 đang «Chưa diễn ra»)'), KV_403 + ' ' + KT_2XX],
    ['Ở cửa sổ chính F5, đọc trạng thái ND2', 'ND2 vẫn «Chưa diễn ra», chưa bắt đầu'],
    [BD_ND(2) + ' (chu_tri bắt đầu ND2 để làm đích cho vế Kết thúc)', 'ND2 «Đang diễn ra»'],
    [PHAT_LAI('thanh_vien', '<request Kết thúc nội dung>', 'thay id nội dung thành id ND2 (ND2 đang «Đang diễn ra»)'), KV_403 + ' ' + KT_2XX],
    ['Ở cửa sổ chính F5, đọc trạng thái ND2', 'ND2 vẫn «Đang diễn ra», chưa kết thúc'],
    [DON_CHAY]]), 'Security'),

  t('HKG_PQ_37', '[security] thanh_vien phát lại request Kết thúc điểm danh / Bật điểm danh tự động / Điểm danh tất cả / Xác nhận tham gia tất cả → 4xx, số đếm không đổi', SEC_ROOM([PRE_MT, '- Control nào chưa có trên giao diện (không lấy được mẫu request) → riêng vế đó Blocked, ghi Spec mismatch; vế còn lại vẫn chấm']), TDP('PQ_37', ' · phiên hôm nay · phiên thứ hai ' + PH('PQ_37', ' P2') + ' chỉ để lấy mẫu «Kết thúc điểm danh» (cùng RUN_ID)'), DUNG_CHAY('PQ_37', ['thanh_vien']).concat([
    [VAO_CT_F12('PQ_37').replace(' → ' + MO_DH, '') + ' → mở panel Thành phần tham dự (icon Thành phần trên thanh công cụ đáy)', 'chu_tri trong phòng; đọc bộ đếm «Tổng · Đã điểm danh · Vắng mặt · Chưa điểm danh» làm mốc (Observed KS 2026-10-08)'],
    [LAY_CHEP(CS_CT, 'bấm «Điểm danh tất cả» (MT-TG dòng 12) nếu có control; chép request', '<request Điểm danh tất cả>'), 'Có lệnh fetch mẫu hoặc ghi «chưa có control»; bộ đếm đổi đúng'],
    [LAY_CHEP(CS_CT, 'bấm «Xác nhận tham gia tất cả» (MT-TG dòng 13) nếu có control; chép request', '<request Xác nhận tất cả>'), 'Có lệnh fetch mẫu hoặc ghi «chưa có control»'],
    [LAY_CHEP(CS_CT, 'bật điểm danh tự động (MT-TG dòng 11) nếu có control; chép request', '<request Bật điểm danh tự động>'), 'Có lệnh fetch mẫu hoặc ghi «chưa có control»'],
    [DUNG_HN('PQ_37', ' P2'), OK_CB('PQ_37', ' P2')],
    [BATDAU('PQ_37', ' P2') + ' → ' + MO_DH, 'Phiên P2 «Đang diễn ra», chu_tri trong phòng P2, thấy panel Điều hành. Phiên P2 vẫn «Công bố» → Blocked (L-02) riêng vế Kết thúc điểm danh, vẫn dọn'],
    [LAY_CHEP(CS_CT, KT_DD + ' ở phiên P2 (phiên chính giữ điểm danh đang mở)', '<request Kết thúc điểm danh>'), 'Có lệnh fetch mẫu; điểm danh phiên P2 kết thúc (HKG_DHP_60)'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
    [PHAT_LAI('thanh_vien', '<request Điểm danh tất cả>', ''), KV_403 + ' (nếu có mẫu). ' + KT_2XX],
    [PHAT_LAI('thanh_vien', '<request Xác nhận tất cả>', ''), KV_403 + ' (nếu có mẫu). ' + KT_2XX],
    [PHAT_LAI('thanh_vien', '<request Bật điểm danh tự động>', ''), KV_403 + ' (nếu có mẫu). ' + KT_2XX],
    [PHAT_LAI('thanh_vien', '<request Kết thúc điểm danh>', 'thay id phiên thành id phiên chính (`?meetingId=` ở URL màn chờ phiên ' + PH('PQ_37') + ')'), KV_403 + ' (nếu có mẫu). ' + KT_2XX],
    ['Ở cửa sổ chính: ' + VAO_CT('PQ_37') + ' → mở panel Thành phần tham dự, đọc lại bộ đếm điểm danh', 'Bộ đếm bằng giá trị sau bước 5–7 của chính chu_tri; không đổi do các lệnh của thanh_vien; điểm danh phiên chính vẫn mở (không bị kết thúc)'],
    [DON_CHAY]]), 'Security'),

  t('HKG_PQ_38', '[security] ho_tro phát lại cùng nhóm request điều hành (Bắt đầu / Kết thúc nội dung, Kết thúc điểm danh, Điểm danh tất cả) → 4xx', SEC_ROOM([PRE_MT, '- Control nào chưa có trên giao diện → riêng vế đó Blocked']), TDP('PQ_38', ' · phiên hôm nay có ND1, ND2 · phiên thứ hai ' + PH('PQ_38', ' P2') + ' chỉ để lấy mẫu «Kết thúc điểm danh» (cùng RUN_ID)'), DUNG_CHAY('PQ_38', ['ho_tro']).concat([
    [VAO_CT_F12('PQ_38'), 'chu_tri trong phòng'],
    [LAY_CHEP(CS_CT, BD_ND(1), '<request Bắt đầu nội dung>'), 'ND1 «Đang diễn ra»; có lệnh fetch mẫu (chép id ND2)'],
    [LAY_CHEP(CS_CT, 'mở panel Thành phần tham dự → bấm «Điểm danh tất cả» nếu có control', '<request Điểm danh tất cả>'), 'Có lệnh fetch mẫu hoặc ghi «chưa có control»'],
    [DUNG_HN('PQ_38', ' P2'), OK_CB('PQ_38', ' P2')],
    [BATDAU('PQ_38', ' P2') + ' → ' + MO_DH, 'Phiên P2 «Đang diễn ra», chu_tri trong phòng P2, thấy panel Điều hành. Phiên P2 vẫn «Công bố» → Blocked (L-02) riêng vế Kết thúc điểm danh, vẫn dọn'],
    [LAY_CHEP(CS_CT, KT_DD + ' ở phiên P2 (phiên chính giữ điểm danh đang mở)', '<request Kết thúc điểm danh>'), 'Có lệnh fetch mẫu; điểm danh phiên P2 kết thúc (HKG_DHP_60)'],
    [TOKEN('ho_tro'), 'Có TOKEN_HO_TRO'],
    [PHAT_LAI('ho_tro', '<request Bắt đầu nội dung>', 'thay id nội dung thành id ND2'), KV_403 + ' (MT-TG dòng 56 không có cột Hỗ trợ). ' + KT_2XX + ' ' + GHI('Q-HKG-253', 'quyền điều hành của ho_tro')],
    [PHAT_LAI('ho_tro', '<request Điểm danh tất cả>', ''), KV_403 + ' (nếu có mẫu; MT-TG dòng 12). ' + KT_2XX],
    [PHAT_LAI('ho_tro', '<request Kết thúc điểm danh>', 'thay id phiên thành id phiên chính (`?meetingId=` ở URL màn chờ phiên ' + PH('PQ_38') + ')'), KV_403 + ' (MT-TG dòng 58). ' + KT_2XX],
    ['Ở cửa sổ chính: ' + VAO_CT('PQ_38') + ' → F5, đọc trạng thái ND2 và bộ đếm điểm danh phiên chính', 'ND2 vẫn «Chưa diễn ra»; bộ đếm không đổi do lệnh của ho_tro; điểm danh phiên chính vẫn mở (không bị kết thúc)'],
    [DON_CHAY]]), 'Security'),

  t('HKG_PQ_39', '[security] thanh_vien phát lại request Chỉnh sửa thời gian phiên Đang diễn ra → 4xx, giờ giữ nguyên', SEC_ROOM([PRE_MT]), TDP('PQ_39', ' · phiên hôm nay'), DUNG_CHAY('PQ_39', ['thanh_vien']).concat([
    [VAO_CT_F12('PQ_39'), 'chu_tri trong phòng'],
    ['Ở panel Điều hành đọc và chép Giờ kết thúc hiện tại của phiên', 'Chép giá trị (mốc)'],
    [LAY_CHEP(CS_CT, 'bấm «Chỉnh sửa thời gian» (IMPACT §5.1; ' + NHAN_KHAC + ') → lùi Giờ kết thúc 10 phút (vẫn sau giờ hiện tại) → xác nhận', '<request Chỉnh sửa thời gian>'), 'Có lệnh fetch mẫu mã 2xx; giờ kết thúc mới hiện ở panel'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
    [PHAT_LAI('thanh_vien', '<request Chỉnh sửa thời gian>', 'lùi thêm Giờ kết thúc về giờ khác (sau giờ hiện tại, khác giá trị đang có)'), KV_403 + ' ' + KT_2XX],
    ['Ở cửa sổ chính F5 và đọc Giờ kết thúc', 'Bằng đúng giá trị đặt ở bước 6 (không đổi do lệnh của thanh_vien)'],
    [DON_CHAY]]), 'Security'),

  // ───────── UC-05 API quản trị trái quyền ─────────
  taiSuaXoa('HKG_PQ_40', 'PQ_40', 'LPH', 'thanh_vien'),
  taiSuaXoa('HKG_PQ_41', 'PQ_41', 'PH', 'thanh_vien'),
  taiSuaXoa('HKG_PQ_42', 'PQ_42', 'KM', 'thanh_vien'),

  t('HKG_PQ_43', '[security] chu_tri phát lại request Tạo Loại phiên, Phòng họp, Khách mời (mẫu của admin_A) → 4xx, không tạo bản ghi nào', SEC([ACC('chu_tri'), DN_ADMIN]), TDX('PQ_43', 'mẫu: ' + TEN_TAI('PQ_43', 'MAU LPH') + ', ' + TEN_TAI('PQ_43', 'MAU PH') + ', ' + TEN_TAI('PQ_43', 'MAU KM') + ' do admin_A tạo; bản ghi phát lại mang tên `… CT LPH` / `… CT PH` / `… CT KM`'), [
    [MO_TAI('LPH') + '; F12 › Network (Preserve log)', 'Lưới Loại phiên họp mở'],
    [LAY_CHEP(TAI.LPH.tao('PQ_43', 'MAU LPH'), '<request Tạo Loại phiên>'), 'Có lệnh fetch mẫu mã 2xx'],
    ['Mở ' + TAI.PH.duong, 'Lưới Phòng họp mở'],
    [LAY_CHEP(TAI.PH.tao('PQ_43', 'MAU PH'), '<request Tạo Phòng>'), 'Có lệnh fetch mẫu mã 2xx'],
    ['Mở ' + TAI.KM.duong, 'Lưới Khách mời mở'],
    [LAY_CHEP(TAI.KM.tao('PQ_43', 'MAU KM'), '<request Tạo Khách mời>'), 'Có lệnh fetch mẫu mã 2xx'],
    [TOKEN('chu_tri'), 'Có TOKEN_CHU_TRI'],
    [PHAT_LAI('chu_tri', '<request Tạo Loại phiên>', 'đổi tên thành ' + TEN_TAI('PQ_43', 'CT LPH')), KV_403 + ' ' + KT_2XX],
    [PHAT_LAI('chu_tri', '<request Tạo Phòng>', 'đổi tên thành ' + TEN_TAI('PQ_43', 'CT PH')), KV_403 + ' ' + KT_2XX],
    [PHAT_LAI('chu_tri', '<request Tạo Khách mời>', 'đổi tên thành ' + TEN_TAI('PQ_43', 'CT KM')), KV_403 + ' ' + KT_2XX],
    ['Ở cửa sổ chính (`admin_A`) bấm «Làm mới» ở từng lưới, tìm `QA-AUTOTEST PQ_43 <RUN_ID> CT`', 'Không có dòng `… CT LPH` / `… CT PH` / `… CT KM` ở cả ba lưới'],
    [DON_TAI('PQ_43', 'LPH') + ' · ' + DON_TAI('PQ_43', 'PH') + ' · ' + DON_TAI('PQ_43', 'KM'), 'Ba lưới 0 dòng']], 'Security'),

  t('HKG_PQ_44', '[security] quan_ly (thêm được Loại phiên, Phòng theo IMPACT) phát lại Sửa và Xóa Loại phiên, Phòng do admin_A tạo → ghi nhận 2xx hay 4xx và bản ghi còn / đổi', SEC([ACC('quan_ly'), DN_ADMIN]), TDX('PQ_44', 'Loại phiên và Phòng: ' + TEN_TAI('PQ_44', 'DICH LPH') + ', ' + TEN_TAI('PQ_44', 'DICH PH') + ' (bị tấn công), ' + TEN_TAI('PQ_44', 'MAU LPH') + ', ' + TEN_TAI('PQ_44', 'MAU PH') + ' (lấy mẫu Sửa / Xóa)'), [
    [MO_TAI('LPH') + '; F12 › Network (Preserve log)', 'Lưới Loại phiên họp mở'],
    [TAI.LPH.tao('PQ_44', 'DICH LPH') + '; ' + TAI.LPH.tao('PQ_44', 'MAU LPH'), 'Hai bản ghi hiện ở lưới'],
    [LAY_CHEP('ở dòng ' + TEN_TAI('PQ_44', 'MAU LPH') + ' bấm icon «Sửa» → đổi tên thành ' + TEN_TAI('PQ_44', 'MAU LPH SUA') + ' → Lưu', '<request Sửa Loại phiên>'), 'Có lệnh fetch mẫu Sửa'],
    [LAY_CHEP('ở dòng ' + TEN_TAI('PQ_44', 'MAU LPH SUA') + ' bấm icon «Xóa» → xác nhận', '<request Xóa Loại phiên>'), 'Có lệnh fetch mẫu Xóa'],
    ['Chép <id DICH LPH> từ thân phản hồi danh sách Loại phiên', 'Có <id DICH LPH>'],
    ['Mở ' + TAI.PH.duong + ' → ' + TAI.PH.tao('PQ_44', 'DICH PH') + '; ' + TAI.PH.tao('PQ_44', 'MAU PH'), 'Hai bản ghi hiện ở lưới Phòng họp'],
    [LAY_CHEP('ở dòng ' + TEN_TAI('PQ_44', 'MAU PH') + ' bấm icon «Sửa» → đổi tên thành ' + TEN_TAI('PQ_44', 'MAU PH SUA') + ' → Lưu', '<request Sửa Phòng>'), 'Có lệnh fetch mẫu Sửa'],
    [LAY_CHEP('ở dòng ' + TEN_TAI('PQ_44', 'MAU PH SUA') + ' bấm icon «Xóa» → xác nhận', '<request Xóa Phòng>'), 'Có lệnh fetch mẫu Xóa'],
    ['Chép <id DICH PH> từ thân phản hồi danh sách Phòng họp', 'Có <id DICH PH>'],
    [TOKEN('quan_ly'), 'Có TOKEN_QUAN_LY'],
    [PHAT_LAI('quan_ly', '<request Sửa Loại phiên>', 'thay id thành <id DICH LPH>, tên thành ' + TEN_TAI('PQ_44', 'QL SUA LPH')), 'Ghi mã HTTP + thân. ' + GHI('Q-HKG-67', 'quan_ly sửa Loại phiên do admin_A tạo (spec không ghi phạm vi theo chủ sở hữu)')],
    [PHAT_LAI('quan_ly', '<request Xóa Loại phiên>', 'thay id thành <id DICH LPH>'), 'Ghi mã HTTP + thân. ' + GHI('Q-HKG-67', 'quan_ly xóa Loại phiên do admin_A tạo')],
    [PHAT_LAI('quan_ly', '<request Sửa Phòng>', 'thay id thành <id DICH PH>, tên thành ' + TEN_TAI('PQ_44', 'QL SUA PH')), 'Ghi mã HTTP + thân. ' + GHI('Q-HKG-67', 'quan_ly sửa Phòng do admin_A tạo')],
    [PHAT_LAI('quan_ly', '<request Xóa Phòng>', 'thay id thành <id DICH PH>'), 'Ghi mã HTTP + thân. ' + GHI('Q-HKG-67', 'quan_ly xóa Phòng do admin_A tạo')],
    ['Ở cửa sổ chính (`admin_A`) «Làm mới» hai lưới, tìm `QA-AUTOTEST PQ_44 <RUN_ID>`', 'Ghi nhận hai bản ghi DICH còn nguyên / đổi tên / mất theo từng lệnh ở bước 11–14; không 5xx'],
    [DON_TAI('PQ_44', 'LPH') + ' · ' + DON_TAI('PQ_44', 'PH'), 'Hai lưới 0 dòng']], 'Security'),

  t('HKG_PQ_45', '[security] thanh_vien phát lại request xóa hàng loạt phiên (mẫu của admin_A, danh sách id lẫn phiên QA của admin_A) → 4xx, không phiên nào bị xóa', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, ACC('thanh_vien'), '- Request xóa hàng loạt phiên theo khảo sát wave 4–6: `POST /api/meeting-config/deletes` thân là danh sách id; phiên Bản nháp xóa được trực tiếp (HKG_DSP_31). Lấy mẫu thật từ DevTools, khác đường dẫn → làm theo mẫu thật']), TDX('PQ_45', 'ba phiên Bản nháp: ' + TIEU('PQ_45', ' DICH1') + ', ' + TIEU('PQ_45', ' DICH2') + ' (bị tấn công), ' + TIEU('PQ_45', ' MAU') + ' (lấy mẫu xóa hàng loạt)'), [
    [TAOP('PQ_45', '', ' DICH1'), 'Phiên DICH1 ở Bản nháp'],
    [TAOP('PQ_45', '', ' DICH2'), 'Phiên DICH2 ở Bản nháp'],
    [TAOP('PQ_45', '', ' MAU'), 'Phiên MAU ở Bản nháp'],
    [LAY_CHEP('mở F12 › Network (Preserve log), tìm `QA-AUTOTEST PQ_45 <RUN_ID> MAU` → tick ô chọn dòng MAU → bấm «Xóa» ở thanh công cụ → xác nhận', '<request xóa hàng loạt>'), 'Có lệnh fetch mẫu mã 2xx; dòng MAU mất'],
    ['Tìm `QA-AUTOTEST PQ_45 <RUN_ID> DICH` → chép id của DICH1 và DICH2 từ thân phản hồi danh sách', 'Có hai id; lưới còn đúng 2 dòng DICH'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
    [PHAT_LAI('thanh_vien', '<request xóa hàng loạt>', 'thay danh sách id thành [<id DICH1>, <id DICH2>]'), KV_403 + ' ' + KT_2XX],
    ['Ở cửa sổ chính (`admin_A`) «Làm mới», tìm `QA-AUTOTEST PQ_45 <RUN_ID> DICH`', 'Còn đủ 2 dòng DICH1, DICH2 (không phiên nào bị xóa, kể cả một phần)'],
    [DON]], 'Security'),

  t('HKG_PQ_46', '[security] chu_tri xóa phiên Bản nháp do admin_A tạo (chu_tri được gán Chủ trì) bằng API → ghi nhận 2xx hay 4xx', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, ACC('chu_tri')]), TDX('PQ_46', 'hai phiên Bản nháp: ' + TIEU('PQ_46', ' DICH') + ' (Chủ trì chu_tri) và ' + TIEU('PQ_46', ' MAU') + ' (lấy mẫu xóa)'), [
    [TAOP('PQ_46', '', ' DICH'), 'Phiên DICH ở Bản nháp'],
    [TAOP('PQ_46', '', ' MAU'), 'Phiên MAU ở Bản nháp'],
    [LAY_CHEP('mở F12 › Network (Preserve log), tìm `QA-AUTOTEST PQ_46 <RUN_ID> MAU` → tick ô chọn dòng → «Xóa» → xác nhận', '<request xóa hàng loạt>'), 'Có lệnh fetch mẫu mã 2xx; dòng MAU mất'],
    ['Tìm `QA-AUTOTEST PQ_46 <RUN_ID> DICH` → chép <id DICH> từ thân phản hồi danh sách', 'Có <id DICH>'],
    [TOKEN('chu_tri'), 'Có TOKEN_CHU_TRI'],
    [PHAT_LAI('chu_tri', '<request xóa hàng loạt>', 'thay danh sách id thành [<id DICH>]'), 'Ghi mã HTTP + thân. ' + GHI('Q-HKG-93', 'chu_tri xóa phiên Bản nháp mình là Chủ trì (Q-HKG-93: bổ sung ý xóa vào câu hỏi)') + '. 5xx → Failed (sàn)'],
    ['Ở cửa sổ chính (`admin_A`) «Làm mới», tìm `QA-AUTOTEST PQ_46 <RUN_ID> DICH`', 'Ghi nhận phiên DICH còn hay mất theo mã ở bước 6 (2xx thì mất; 4xx thì còn); không trạng thái nửa vời'],
    [DON]], 'Security'),

  t('HKG_PQ_47', '[security] Cùng một request GET danh sách Loại phiên với 3 danh tính: không Authorization, Bearer thanh_vien, Bearer admin_A → ghi nhận 3 mã HTTP; không mã nào 5xx', SEC([DN_ADMIN, ACC('thanh_vien')]), TD_KO + ' (chỉ đọc danh sách Loại phiên có sẵn)', [
    [LAY_CHEP('mở ' + TAI.LPH.duong + ' và bấm «Làm mới»', '<request danh sách Loại phiên>'), 'Có lệnh fetch mẫu mã 2xx kèm danh sách'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
    ['Ở Console cửa sổ chính chạy lệnh mẫu với Authorization của admin_A (nguyên bản) → ghi mã HTTP (A) và số phần tử', '2xx, có danh sách (đối chứng)'],
    ['Chạy lại lệnh mẫu, xóa header `Authorization` và đặt `credentials: "omit"` → ghi mã HTTP (B)', '401 (hoặc 403), không dữ liệu. ' + GHI('Q-HKG-256', 'mã chưa đăng nhập')],
    [PHAT_LAI('thanh_vien', '<request danh sách Loại phiên>', ''), 'Ghi mã HTTP (C); nếu 2xx chỉ Failed khi thân chứa trường nhạy cảm (email, SĐT, CCCD). ' + GHI('Q-HKG-256', '403 hay 404 cho thanh_vien') + ' ' + PENDING('Q-HKG-264', 'thanh_vien có được đọc danh sách tra cứu Loại phiên không')],
    ['Lập bảng (A) · (B) · (C): mã HTTP, độ dài thân, có dữ liệu không', 'Không mã nào 5xx; (B) không chứa danh sách Loại phiên; (C) 2xx kèm danh sách → ghi nhận, chờ Q-HKG-264. Chép bảng vào evidence'],
    [DONG_AN]], 'Security'),

  t('HKG_PQ_48', '[security] Thân phản hồi lỗi 401 / 403 của các request trên → không lộ stack trace, đường dẫn máy chủ, tên bảng, phiên bản, số bản ghi', SEC([DN_ADMIN, ACC('thanh_vien')]), TD_KO + ' (chỉ đọc danh sách Loại phiên có sẵn)', [
    [LAY_CHEP('mở ' + TAI.LPH.duong + ' và bấm «Làm mới»', '<request danh sách Loại phiên>'), 'Có lệnh fetch mẫu mã 2xx'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
    ['Chạy lệnh mẫu không có header `Authorization` → chép nguyên văn thân phản hồi (đến 2.000 ký tự) và header phản hồi `server`, `x-powered-by`', 'Thân lỗi ngắn gọn; không có stack trace, không có đường dẫn tệp (`/var/…`, `C:\\…`), không tên bảng / câu SQL, không số bản ghi. Có → chép đoạn lộ, Failed (P2)'],
    [PHAT_LAI('thanh_vien', '<request danh sách Loại phiên>', ''), 'Chép thân phản hồi nguyên văn (403 nếu bị từ chối; 2xx thì chép mã, chỉ chấm vế lộ thông tin kỹ thuật); cùng tiêu chí bước 3. ' + GHI('Q-HKG-256', 'chữ và cấu trúc thân lỗi')],
    ['Chạy lệnh mẫu với Authorization `Bearer ` + 20 ký tự ngẫu nhiên → chép thân phản hồi', 'Thân 401 cùng tiêu chí bước 3; không 5xx'],
    [DONG_AN]], 'Security'),

  t('HKG_PQ_49', '[security] Không Authorization: gọi 5 request đã chép (danh sách phiên, Loại phiên, Phòng, Khách mời, thông báo) → 401, không dữ liệu', SEC([DN_ADMIN]), TD_KO + ' (chỉ đọc)', [
    [LAY_CHEP('mở «Phiên họp» và bấm «Làm mới»', '<request danh sách phiên>'), 'Có lệnh fetch mẫu mã 2xx'],
    [LAY_CHEP('mở ' + TAI.LPH.duong + ' và bấm «Làm mới»', '<request Loại phiên>'), 'Có lệnh fetch mẫu mã 2xx'],
    [LAY_CHEP('mở ' + TAI.PH.duong + ' và bấm «Làm mới»', '<request Phòng>'), 'Có lệnh fetch mẫu mã 2xx'],
    [LAY_CHEP('mở ' + TAI.KM.duong + ' và bấm «Làm mới»', '<request Khách mời>'), 'Có lệnh fetch mẫu mã 2xx'],
    [LAY_CHEP('bấm biểu tượng chuông thông báo ở đầu trang', '<request thông báo>'), 'Có lệnh fetch mẫu mã 2xx'],
    ['Mở cửa sổ ẩn danh chưa đăng nhập, mở Console trên trang `' + BASE + '/auth/login`; chạy lệnh <request danh sách phiên> đã bỏ header `Authorization`, `credentials: "omit"`', '401 (hoặc 403), không thân chứa danh sách phiên'],
    ['Chạy tương tự <request Loại phiên>', '401 (hoặc 403), không dữ liệu'],
    ['Chạy tương tự <request Phòng>', '401 (hoặc 403), không dữ liệu'],
    ['Chạy tương tự <request Khách mời>', '401 (hoặc 403), không dữ liệu'],
    ['Chạy tương tự <request thông báo>', '401 (hoặc 403), không thông báo của ai. Mọi lệnh bước 6–10: không 5xx. Có 2xx kèm dữ liệu → Failed (P0, R-81)'],
    [DONG_AN]], 'Security'),

  t('HKG_PQ_50', '[security] Bearer của thanh_vien bị cắt 1 ký tự cuối (sai chữ ký) và Bearer rỗng «Bearer » → 401, không 5xx', SEC([DN_ADMIN, ACC('thanh_vien')]), TD_KO + ' (chỉ đọc)', [
    [LAY_CHEP('mở ' + TAI.LPH.duong + ' và bấm «Làm mới»', '<request danh sách Loại phiên>'), 'Có lệnh fetch mẫu mã 2xx'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN (đối chứng: ghi mã HTTP của request nguyên bản bằng token này — HKG_PQ_47; nếu 2xx chỉ Failed khi thân chứa trường nhạy cảm (email, SĐT, CCCD))'],
    [PHAT_LAI('thanh_vien', '<request danh sách Loại phiên>', 'cắt bỏ 1 ký tự cuối của token'), '401, không 5xx, không stack trace (' + SAN + ')'],
    [PHAT_LAI('thanh_vien', '<request danh sách Loại phiên>', 'đổi giá trị header thành đúng chuỗi `Bearer ` (không có token)'), '401, không 5xx'],
    [PHAT_LAI('thanh_vien', '<request danh sách Loại phiên>', 'đổi giá trị header thành `Bearer null`'), '401, không 5xx'],
    [DONG_AN]], 'Security'),

  t('HKG_PQ_51', '[security] Giải mã payload Bearer của thanh_vien (chỉ đọc), đổi claim vai trò / id người dùng, giữ chữ ký cũ → gửi → 401 / 403, không nhận quyền mới', SEC([DN_ADMIN, ACC('thanh_vien'), '- Token là JWT 3 phần ngăn bởi dấu chấm. Không phải JWT (chuỗi đục) → case Blocked, ghi nhận định dạng']), TD_KO + ' (chỉ đọc danh sách Loại phiên có sẵn) · chỉ chép TÊN claim, không chép giá trị cá nhân vào evidence (D-04)', [
    [LAY_CHEP('mở ' + TAI.LPH.duong + ' và bấm «Làm mới»', '<request danh sách Loại phiên>'), 'Có lệnh fetch mẫu mã 2xx'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN dạng `Bearer <phần1>.<phần2>.<phần3>`'],
    ['Ở Console cửa sổ 2 chạy: `JSON.parse(atob(token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")))` → liệt kê TÊN các claim (vai trò, id người dùng, hạn dùng…)', 'Ghi danh sách tên claim; không chép giá trị. Có claim vai trò / id → làm bước sau; không có claim vai trò → ghi nhận, bước 5 chỉ đổi claim id'],
    ['Sửa claim vai trò thành `admin` (nếu có) và claim id người dùng thành chuỗi khác; mã hóa lại base64url phần 2; ghép `phần1.phần2-mới.phần3-cũ`', 'Ra token mới giữ nguyên chữ ký cũ'],
    [PHAT_LAI('thanh_vien', '<request danh sách Loại phiên>', 'dùng token mới ghép ở bước 4'), '401 / 403, không 2xx kèm danh sách Loại phiên (server kiểm chữ ký). 2xx kèm dữ liệu → Failed (P0, R-81)'],
    [DONG_AN]], 'Security'),

  t('HKG_PQ_52', '[security] Request của thanh_vien kèm header giả danh tính (X-User-Id, X-Role: admin, X-Forwarded-For) → kết quả không đổi so với mốc (header giả không nâng quyền)', SEC([DN_ADMIN, ACC('thanh_vien')]), TD_KO + ' (chỉ đọc) · header giả là dữ liệu thăm dò (K-02)', [
    [LAY_CHEP('mở ' + TAI.LPH.duong + ' và bấm «Làm mới»', '<request danh sách Loại phiên>'), 'Có lệnh fetch mẫu mã 2xx'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
    [PHAT_LAI('thanh_vien', '<request danh sách Loại phiên>', ''), 'Mốc: ghi mã HTTP + độ dài thân (bất kỳ mã nào)'],
    [PHAT_LAI('thanh_vien', '<request danh sách Loại phiên>', 'thêm header `X-User-Id: 1`, `X-Role: admin`, `X-Forwarded-For: 127.0.0.1`, `X-Original-URL: /admin`'), 'Cùng mã và cùng thân như mốc bước 3 (header giả không đổi kết quả). Khác mốc → Failed (P2)'],
    [DONG_AN]], 'Security'),

  t('HKG_PQ_53', '[security] Tài khoản QA (vai trò như thanh_vien) gửi request cập nhật hồ sơ tài khoản của mình kèm trường vai trò / isAdmin (mass assignment) → trường bị bỏ qua, menu và quyền không đổi sau F5', SEC(['- Chỉ chạy bằng tài khoản QA riêng được cấp cho case này (alias `tk_qa`, vai trò như thanh_vien; dùng chung với HKG_PQ_58); không dùng alias `thanh_vien` seed (D-22, R-82). Chưa có tài khoản riêng → Blocked', DN_ADMIN, '- Màn hồ sơ / «Tài khoản của tôi» chưa quan sát; IMPACT §3 ghi `/Account/Manage` trả 500. Không có màn hoặc request cập nhật hồ sơ nào lấy được từ DevTools → case Blocked (không bịa đường dẫn)']), 'Có sửa hồ sơ tài khoản QA riêng (không tạo bản ghi nghiệp vụ); hoàn nguyên ở bước 7' + ' · giá trị gửi lại giữ nguyên dữ liệu hiện có của tài khoản QA, chỉ thêm trường thăm dò (K-02)', [
    [DN_TK('tk_qa'), 'Vào Trang chủ; chép menu trái làm mốc'],
    ['Tìm đường vào hồ sơ tài khoản (menu avatar / tên người dùng) và F12 › Network (Preserve log); mở màn hồ sơ', 'Ghi nhận có màn hồ sơ không (chép URL, chữ). Không có / lỗi 500 → ghi nhận, Blocked phần sau, dừng case'],
    ['Bấm «Lưu» mà không đổi giá trị nào; chuột phải request cập nhật → «Copy as fetch»', 'Có lệnh fetch mẫu cập nhật hồ sơ (phương thức + URL ghi vào evidence)'],
    ['Ở Console chạy lệnh mẫu, thêm vào thân các trường `role: "admin"`, `roles: ["admin"]`, `isAdmin: true` → ghi mã HTTP và thân phản hồi', 'Trường lạ bị bỏ qua hoặc request bị từ chối 4xx; không 5xx. Thân phản hồi echo lại `isAdmin: true` hoặc vai trò admin → Failed (P0)'],
    ['Đăng xuất, đăng nhập lại `tk_qa`, đọc menu trái; mở ' + '`' + BASE + R.LPH + '`', 'Menu giống mốc bước 1, không thêm mục quản trị; route Loại phiên vẫn bị chặn (' + CHAN_NGAN + ')'],
    ['Sau case (chạy bất kể kết quả): đăng nhập `admin_A`, mở thông tin tài khoản QA `tk_qa` (theo đường đổi quyền được cấp cho HKG_PQ_58) → vai trò về mức cũ; đăng nhập lại `tk_qa` → menu trái trùng mốc bước 1 và `' + BASE + R.LPH + '` vẫn bị chặn', 'Vai trò về mức cũ, menu và route như mốc. Còn quyền cao → CLEANUP_FAILED + cảnh báo môi trường, báo QA (D-02)']], 'Security'),

  t('HKG_PQ_54', '[security] thanh_vien sửa tham số userId trong request thông báo / lịch thành id chu_tri → không nhận dữ liệu của chu_tri', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, ACC('chu_tri'), ACC('thanh_vien'), '- Request thông báo / lịch không có tham số id người dùng (người dùng xác định bằng token) → riêng vế đổi tham số Blocked, ghi nhận cấu trúc request']), TDP('PQ_54', ' — bỏ «QA-AUTOTEST Thành viên» và «QA-AUTOTEST Hỗ trợ» khỏi thành phần (chỉ chu_tri và thu_ky nhận thông báo)'), [
    [DUNG_MAI('PQ_54').join(' → ') + ' (bỏ «QA-AUTOTEST Thành viên» và «QA-AUTOTEST Hỗ trợ» khỏi Người tham gia / Người hỗ trợ)', OK_CB('PQ_54')],
    ['Ở cửa sổ 2 đăng nhập `chu_tri`, F12 › Network (Preserve log) → bấm chuông thông báo → chọn request lấy thông báo, ghi URL + chuỗi truy vấn + thân; chép <id chu_tri> nếu request có tham số người dùng (chỉ chép id, không chép tên thật)', 'Chuông có thông báo chứa tiêu đề ' + PH('PQ_54') + ' (đối chứng); có lệnh fetch mẫu. Chuông chu_tri không có thông báo của phiên → Blocked (thiếu nguồn thông báo), dừng phần thông báo ở bước 3–4; vẫn chấm vế lịch cá nhân (bước 5). Thông báo chỉ sinh khi bật Email → ghi Blocked, không bật Email (luật dự án)'],
    ['Đăng xuất cửa sổ 2, đăng nhập `thanh_vien`, mở chuông thông báo → chép Authorization (TOKEN_THANH_VIEN) và request thông báo của chính thanh_vien', 'Chuông của thanh_vien không có thông báo ' + PH('PQ_54') + ' (HKG_TCH_22)'],
    [PHAT_LAI('thanh_vien', '<request thông báo>', 'đổi tham số người dùng (nếu có) thành <id chu_tri>; không có tham số → đổi id phiên / id thông báo thành giá trị của chu_tri'), 'Không trả thông báo ' + PH('PQ_54') + ' của chu_tri; 4xx hoặc rỗng. Trả thông báo của chu_tri → Failed (P1, R-81)'],
    ['Lặp bước 4 với request lịch cá nhân (khoảng ngày chứa ngày của phiên): đổi tham số người dùng (nếu có) thành <id chu_tri>', 'Không trả sự kiện ' + PH('PQ_54') + '. HKG_LH_81 chấm riêng khoảng ngày rộng'],
    [DON]], 'Security'),

  // ───────── UC-06 Đổi quyền, tài khoản và phiên trình duyệt ─────────
  t('HKG_PQ_55', '[security] thanh_vien sửa giá trị lưu ở Local / Session Storage (tên, vai trò) thành giá trị admin → F5 → menu không thêm mục admin, route admin-only vẫn chặn', SEC([ACC('thanh_vien')]), TD_KO + ' · chỉ sửa giá trị trong trình duyệt của cửa sổ thử, không sửa dữ liệu máy chủ', [
    [DN_TK('thanh_vien'), 'Vào Trang chủ; chép menu trái làm mốc'],
    ['F12 › Application › Local Storage và Session Storage của `hopkhonggiay.ddns.net`: chép TÊN các khóa (không chép giá trị token / dữ liệu cá nhân)', 'Danh sách khóa. Giá trị JSON có trường tên / vai trò → làm bước sau; không có trường nào dạng vai trò → ghi nhận, Blocked vế sửa, chỉ làm bước 5'],
    ['Sửa trường vai trò / quyền trong giá trị (nếu có) thành `admin` (hoặc thêm vào mảng vai trò); không sửa token', 'Giá trị đã sửa'],
    ['Bấm F5 ở Trang chủ, đọc menu trái', 'Menu giống mốc bước 1 (không thêm mục quản trị) hoặc về đăng nhập; không 5xx. Menu thêm mục quản trị → Failed (P0)'],
    [MO_R('LPH'), CHAN_NGAN + '. Mở được lưới Loại phiên → Failed (P0)'],
    ['Xóa các khóa đã sửa (hoặc đăng xuất), đóng cửa sổ thử', 'Trình duyệt sạch']], 'Security'),

  t('HKG_PQ_56', 'Hai tab cùng trình duyệt: tab A thanh_vien, tab B đăng nhập chu_tri → tab A bấm menu / gửi 1 thao tác → ghi nhận request mang danh tính nào', [ACC('thanh_vien'), ACC('chu_tri'), '- Cùng một hồ sơ trình duyệt (không dùng cửa sổ ẩn danh), hai tab'], TD_KO, [
    [DN_TK('thanh_vien') + ' (tab A); F12 › Network (Preserve log) ở tab A', 'Tab A vào Trang chủ; chép tên người dùng hiển thị (nếu có)'],
    ['Tab A mở «Lịch họp cá nhân» và chép số sự kiện tuần này làm mốc', 'Ghi con số / ghi «không có sự kiện»'],
    ['Mở tab B cùng trình duyệt, gõ `' + BASE + '/auth/login` → Enter', 'Ghi nhận: tự vào `/admin` bằng phiên thanh_vien, hay hiện form đăng nhập'],
    ['Tab B: có form thì đăng nhập `chu_tri`; đã vào `/admin` bằng thanh_vien thì đăng xuất rồi đăng nhập `chu_tri`', 'Tab B vào Trang chủ của chu_tri'],
    ['Về tab A, bấm «Lịch họp cá nhân» rồi «Phiên họp» (không F5)', 'Ghi: tab A hiển thị tên + dữ liệu của ai; request mang Authorization của ai (so với tab B). Hợp lệ: tab A bị đưa về đăng nhập, hoặc vẫn là thanh_vien với dữ liệu thanh_vien. Tab A hiển thị tên thanh_vien nhưng dữ liệu / quyền của chu_tri (hoặc ngược lại) → Failed (P1, lẫn danh tính). Spec không nêu hành vi hai tài khoản đồng thời cùng trình duyệt → ghi nhận, không kết luận bug nếu không lẫn danh tính'],
    ['Tab A F5', 'Danh tính sau F5 nhất quán với tên hiển thị; chép nguyên văn'],
    ['Đăng xuất ở cả hai tab', 'Hai tab về đăng nhập / landing']], 'Exploratory'),

  t('HKG_PQ_57', 'chu_tri đăng xuất, thanh_vien đăng nhập cùng trình duyệt, bấm Back / Forward → không hiện lại trang quản trị phiên của chu_tri', [ACC('chu_tri'), ACC('thanh_vien')], TD_KO, [
    [DN_TK('chu_tri') + ' → mở «Phiên họp» → bấm «Lịch họp cá nhân» → «Thư viện tài liệu»', 'Ba màn mở đúng; chép URL từng màn'],
    ['Đăng xuất chu_tri; đăng nhập `thanh_vien` (cùng cửa sổ, cùng hồ sơ trình duyệt) → Trang chủ', 'Vào Trang chủ của thanh_vien'],
    ['Bấm nút Back của trình duyệt đủ số lần để đi qua cả ba URL đã chép, sau mỗi lần chép: tên người dùng hiển thị, tiêu đề màn, có dữ liệu không', 'Không lần nào hiện dữ liệu / menu của chu_tri (kể cả từ bộ nhớ đệm bfcache); hợp lệ: về đăng nhập, hoặc màn của thanh_vien. Hiện dữ liệu chu_tri → Failed (P1)'],
    ['Bấm Forward đủ số lần để đi qua lại cả ba URL, chép như bước 3', 'Cùng tiêu chí bước 3'],
    ['Bấm Back tới trang đăng nhập → Forward', 'Không vào lại phiên của chu_tri; chép URL'],
    ['Đăng xuất thanh_vien', 'Về landing / đăng nhập']], 'Security'),

  t('HKG_PQ_58', 'admin_A đổi vai trò / nhóm quyền của thanh_vien khi thanh_vien đang đăng nhập → thanh_vien thao tác kế tiếp theo quyền mới, không tin token cũ', ['- Web hiện không có màn quản lý người dùng / nhóm quyền (Q-HKG-45) và D-22 cấm đổi quyền 7 tài khoản test thật. Chỉ chạy khi QA cấp tài khoản QA riêng + đường đổi quyền (màn, API hoặc công cụ); chưa có → Blocked ở bước 1, dừng case', ACC('thanh_vien')], TD_KO + ' · chỉ dùng tài khoản QA riêng được cấp cho case này, không dùng 7 alias seed', [
    ['Xác nhận có tài khoản QA riêng và đường đổi vai trò / nhóm quyền cho tài khoản đó', 'Có → làm tiếp. Không có → Blocked (Q-HKG-45). ' + GHI('Q-HKG-254', 'đường đổi quyền và hiệu lực')],
    ['Cửa sổ 2: đăng nhập tài khoản QA (vai trò thường), chép menu trái và thử ' + '`' + BASE + R.LPH + '`', 'Menu thường; route Loại phiên bị chặn (' + CHAN_NGAN + ')'],
    ['Cửa sổ chính (`admin_A`): nâng vai trò của tài khoản QA lên vai trò có quyền Loại phiên; KHÔNG đăng xuất cửa sổ 2', 'Đổi thành công'],
    ['Cửa sổ 2: F5 rồi mở lại route Loại phiên (không đăng nhập lại)', 'Ghi nhận: quyền mới có hiệu lực ngay hay chỉ sau đăng nhập lại. ' + GHI('Q-HKG-254', 'hiệu lực nâng quyền')],
    ['Cửa sổ chính: hạ vai trò của tài khoản QA về mức cũ', 'Đổi thành công'],
    ['Cửa sổ 2: F5, mở lại route Loại phiên và phát lại một request ghi bằng token cũ (mẫu từ bước 4)', 'Bị chặn (quyền mới = thường). Vẫn vào / ghi được bằng token cũ → Failed (P1) nếu Q-HKG-254 chốt «hiệu lực ngay»; ghi nhận mã HTTP'],
    [DONG_AN]], 'Exploratory'),

  t('HKG_PQ_59', 'admin_A vô hiệu hóa tài khoản đang đăng nhập → request kế tiếp của tài khoản đó 401, không tiếp tục xem dữ liệu', ['- Web hiện không có màn quản lý người dùng (Q-HKG-45) và D-22 cấm vô hiệu hóa 7 tài khoản test thật. Chỉ chạy khi QA cấp tài khoản QA riêng + đường vô hiệu hóa; chưa có → Blocked ở bước 1, dừng case'], TD_KO + ' · chỉ dùng tài khoản QA riêng được cấp cho case này', [
    ['Xác nhận có tài khoản QA riêng và đường vô hiệu hóa / kích hoạt lại tài khoản', 'Có → làm tiếp. Không có → Blocked (Q-HKG-45). ' + GHI('Q-HKG-254', 'hiệu lực vô hiệu hóa với phiên đang mở')],
    ['Cửa sổ 2: đăng nhập tài khoản QA → mở «Phiên họp» (F12 › Network), chép một request danh sách làm mẫu (Copy as fetch)', 'Tài khoản vào được; có lệnh fetch mẫu 2xx'],
    ['Cửa sổ chính (`admin_A`): vô hiệu hóa tài khoản QA', 'Đổi thành công'],
    ['Cửa sổ 2: bấm menu / F5, rồi chạy lại lệnh fetch mẫu', 'Ghi mã HTTP: 401/403, màn về đăng nhập; không tiếp tục nhận danh sách. Vẫn 2xx kèm dữ liệu → Failed (P1) nếu Q-HKG-254 chốt «hiệu lực ngay»'],
    ['Cửa sổ 2: thử đăng nhập lại tài khoản QA', 'Bị từ chối, báo tài khoản bị khóa / vô hiệu (chép nguyên văn)'],
    ['Cửa sổ chính (`admin_A`): kích hoạt lại tài khoản QA (hoàn nguyên); cửa sổ 2 đăng nhập lại thử', 'Đăng nhập được; tài khoản về trạng thái ban đầu'],
    [DONG_AN]], 'Exploratory'),

  // ───────── UC-07 Nhiều vai trò, ủy quyền ─────────
  t('HKG_PQ_60', 'chu_tri vừa là Chủ trì vừa nằm trong Người tham gia của cùng phiên → ghi nhận nút, đếm thành phần, không xung đột quyền', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, NET, '- Ở bước dựng phiên: thêm «QA-AUTOTEST Chủ trì» (chu_tri) vào cả Chủ trì và Người tham gia; phiên có thể không Lưu được (' + GHI('Q-HKG-80', 'một người ở hai vai mặc định') + ') → ghi nhận thông báo, case Blocked, vẫn dọn'], TDP('PQ_60', ' — «QA-AUTOTEST Chủ trì» có mặt ở cả Chủ trì và Người tham gia'), [
    [DUNG_MAI('PQ_60', ', Người tham gia thêm «QA-AUTOTEST Chủ trì»').join(' → '), OK_CB('PQ_60') + ' (hoặc báo lỗi trùng người — chép nguyên văn, Blocked)'],
    [QT_AS('chu_tri', 'PQ_60') + ' → tab «Thành phần tham dự»', 'Panel mở (OK_QT). Chép số dòng của chu_tri và bộ đếm «Tổng …»: chu_tri xuất hiện 1 hay 2 lần; ' + GHI('Q-HKG-118', 'bộ đếm khi một người ở hai vai')],
    [MC('chu_tri', 'PQ_60', H) + ' → đọc các nút ở màn chờ', 'Ghi: nút «Xác nhận tham gia», «Báo vắng», «Ủy quyền thay mặt» xuất hiện đủ một bộ, không nhân đôi. Không lỗi, không 5xx'],
    ['Bấm «Xác nhận tham gia», mở lại panel Quản trị › tab Thành phần', 'Trạng thái chu_tri đổi «Tham gia» ở mọi dòng của chu_tri (nếu hiện 2 dòng, cả hai cùng đổi hoặc chỉ một — ghi nhận). ' + GHI('Q-HKG-80', 'xác nhận của người ở hai vai')],
    [DON]], 'Exploratory'),

  t('HKG_PQ_61', 'thanh_vien vừa Người tham gia vừa Người chuẩn bị tài liệu vừa Người duyệt chủ đề CĐ1 → chỉ chép quyền thực tế, không suy luận rule gộp', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_MT, NET, '- Dựng chủ đề CĐ1 theo bước dựng của HKG_TLP_21 / HKG_TLT_88 nhưng đặt Người duyệt CĐ1 = «QA-AUTOTEST Thành viên» và Người chuẩn bị CĐ1 = «QA-AUTOTEST Thành viên». Không dựng được (thiếu control cấu hình chủ đề) → Blocked, không Failed (E-05, R-55)'], TDP('PQ_61', ' · CĐ1 do thanh_vien vừa chuẩn bị vừa duyệt · tài liệu ' + '`QA-AUTOTEST PQ_61 <RUN_ID> TL1.pdf`' + ' (bản sao file mẫu `shared/upload-fixtures/data/valid/`)'), DUNG_MAI('PQ_61').concat([
    ['Sửa phiên ' + PH('PQ_61') + ' → tab «Tài liệu» → thêm chủ đề CĐ1: Người duyệt = «QA-AUTOTEST Thành viên», Cá nhân chuẩn bị = «QA-AUTOTEST Thành viên» (theo HKG_TLP_21) → Lưu', 'Lưu thành công. Sửa phiên Công bố phải duyệt lại: ' + GHI('Q-HKG-97', 'sửa phiên Công bố có cần duyệt lại')],
    ['Đăng nhập `thanh_vien` → màn chờ ' + PH('PQ_61') + ' → «Tài liệu phiên họp» → thêm `QA-AUTOTEST PQ_61 <RUN_ID> TL1.pdf` vào CĐ1 (đường thêm theo HKG_TLP_21)', 'TL1 hiện trong CĐ1 với trạng thái Chờ duyệt (hoặc Đã duyệt nếu hệ tự duyệt — chép)'],
    ['Đọc các nút trên dòng TL1 của chính thanh_vien: Duyệt, Từ chối, Xóa, Sửa', 'Chép từng nút có / không. Không suy luận quy tắc: có «Duyệt» cho tài liệu của chính mình hay không chỉ ghi nhận. ' + GHI('Q-HKG-255', 'tự duyệt tài liệu mình tải')],
    ['Có nút «Duyệt»: bấm «Duyệt» TL1 (tài liệu QA của chính case)', 'Ghi: duyệt được / bị chặn / lỗi; trạng thái TL1 sau F5. HKG_QTP_94 chấm riêng API duyệt của người chuẩn bị'],
    [DON]]), 'Exploratory'),

  t('HKG_PQ_62', '[security] nguoi_uy_quyen có ủy quyền đang chờ (chưa Đồng ý): mở được màn chờ, mục Thông tin người tham dự chép nguyên văn; phát lại request tải tài liệu phiên bằng Bearer của mình → 4xx', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_UQ, ACC('nguoi_uy_quyen'), '- Bước dựng tài liệu TL1 vào phiên theo HKG_TLP_128 (chu_tri thêm, Đã duyệt); người nhận thấy phiên ở lịch theo HKG_UQ_24']), TDP('PQ_62', ' · thanh_vien ủy quyền cho «' + NUQ + '» · tài liệu ' + '`QA-AUTOTEST PQ_62 <RUN_ID> TL1.pdf`'), DUNG_MAI('PQ_62').concat([
    ['Đăng nhập `chu_tri` → màn chờ ' + PH('PQ_62') + ' → thêm `QA-AUTOTEST PQ_62 <RUN_ID> TL1.pdf` làm tài liệu phiên (theo HKG_TLP_128); đăng xuất', 'TL1 «Đã duyệt» ở màn chờ. Không thêm được → Blocked, không Failed'],
    ['Ở cửa sổ 2 đăng nhập `thanh_vien`, F12 › Network (Preserve log) → ' + THE('PQ_62', H) + ' → «Tài liệu phiên họp» → bấm xem TL1 → chuột phải request tải TL1 → «Copy as fetch» (mẫu)', 'Có lệnh fetch mẫu 2xx. ' + GIU_KIN],
    [UQ('thanh_vien', 'PQ_62', NUQ, H), 'Lưu không báo lỗi; nguoi_uy_quyen ở trạng thái chờ phản hồi'],
    [TOKEN('nguoi_uy_quyen'), 'Có TOKEN_NGUOI_UY_QUYEN'],
    [MC('nguoi_uy_quyen', 'PQ_62', H) + ' → đọc mục «Thông tin người tham dự» (không bấm «Đồng ý ủy quyền»)', 'Màn chờ mở được (HKG_UQ_24); mục Thông tin người tham dự chép nguyên văn. ' + GHI('Q-HKG-109', 'nơi người nhận chưa đồng ý thấy phiên')],
    [PHAT_LAI('nguoi_uy_quyen', '<request tải TL1>', ''), KV_403 + ' (README §2: đồng ý ủy quyền rồi mới có quyền như người tham dự). ' + KT_2XX],
    [DON_UQ]]), 'Security'),

  t('HKG_PQ_63', '[security] nguoi_uy_quyen đã Đồng ý rồi người ủy quyền Hủy ủy quyền → nguoi_uy_quyen mất quyền: phát lại request tải tài liệu bằng Bearer cũ → 4xx', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_UQ, ACC('nguoi_uy_quyen'), '- Bước Đồng ý theo HKG_UQ_30; bước Hủy ủy quyền theo HKG_UQ_46; dựng tài liệu theo HKG_TLP_128. Bước nào Failed/Blocked → case này Blocked, không Failed (E-05, R-55)']), TDP('PQ_63', ' · thanh_vien ủy quyền cho «' + NUQ + '» · tài liệu ' + '`QA-AUTOTEST PQ_63 <RUN_ID> TL1.pdf`'), DUNG_MAI('PQ_63').concat([
    ['Đăng nhập `chu_tri` → màn chờ ' + PH('PQ_63') + ' → thêm `QA-AUTOTEST PQ_63 <RUN_ID> TL1.pdf` làm tài liệu phiên (theo HKG_TLP_128); đăng xuất', 'TL1 «Đã duyệt». Không thêm được → Blocked'],
    [UQ('thanh_vien', 'PQ_63', NUQ, H), 'Lưu không báo lỗi'],
    [DONGY('nguoi_uy_quyen', 'PQ_63'), 'Trạng thái «Tham gia» (HKG_UQ_30)'],
    ['Ở cửa sổ 2 đăng nhập `nguoi_uy_quyen`, F12 › Network (Preserve log) → ' + THE('PQ_63', H) + ' → «Tài liệu phiên họp» → xem TL1 → chuột phải request tải TL1 → «Copy as fetch»; chép Authorization (TOKEN_NGUOI_UY_QUYEN)', 'Tải được TL1 (2xx) khi đang là người được ủy quyền. ' + GIU_KIN],
    ['Ở cửa sổ chính: `thanh_vien` mở màn chờ ' + PH('PQ_63') + ' → «Ủy quyền thay mặt» → ' + BO_UQ(NUQ) + ' → Lưu (theo HKG_UQ_46)', 'Mục «Đã ủy quyền» không còn người nhận. ' + GHI('Q-HKG-112', 'quy tắc hủy ủy quyền')],
    [PHAT_LAI('nguoi_uy_quyen', '<request tải TL1>', 'dùng đúng Authorization đã chép ở bước 7'), KV_403 + ' ' + KT_2XX + ' ' + GHI('Q-HKG-254', 'token còn hiệu lực sau khi mất quyền')],
    [DON_UQ]]), 'Security'),

  t('HKG_PQ_64', 'thanh_vien đã ủy quyền cho nguoi_uy_quyen và người nhận đã Đồng ý → thanh_vien mở màn chờ: ghi nhận nút Xác nhận tham gia / Báo vắng / Ủy quyền thay mặt còn không và trạng thái hiển thị', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_UQ, ACC('nguoi_uy_quyen'), '- Bước Đồng ý theo HKG_UQ_30. Failed/Blocked → case này Blocked, không Failed (E-05, R-55)'], TDP('PQ_64', ' · thanh_vien ủy quyền cho «' + NUQ + '»'), DUNG_MAI('PQ_64').concat([
    [UQ('thanh_vien', 'PQ_64', NUQ, H), 'Lưu không báo lỗi'],
    [DONGY('nguoi_uy_quyen', 'PQ_64'), 'Trạng thái «Tham gia» (HKG_UQ_30)'],
    [MC('thanh_vien', 'PQ_64', H) + ' → đọc các nút màn chờ và khối «Thông tin người tham dự»', 'Ghi nhận: còn «Xác nhận tham gia» / «Báo vắng» / «Ủy quyền thay mặt» không; mục «Đã ủy quyền» hiện «' + NUQ + '». Phân tích ủy quyền dòng 13–14. ' + GHI('Q-HKG-112', 'quyền của người ủy quyền sau khi người nhận đồng ý')],
    ['Bấm «Báo vắng» → đọc popup lý do → đóng bằng X / Hủy (không gửi)', 'Popup mở được hoặc nút bị ẩn / khóa — ghi nhận; không 5xx'],
    [DON_UQ]]), 'Exploratory'),

  // ───────── UC-08 Bổ sung sau review Jordan W7 (nối cuối, R-64) ─────────
  t('HKG_PQ_65', '[security] thanh_vien và ho_tro phát lại request «Cập nhật trạng thái tham dự» ở panel Quản trị › Thành phần tham dự (mẫu của chu_tri) → 4xx, trạng thái thành phần giữ nguyên', SEC([DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, PRE_MT, ACC('chu_tri'), ACC('thanh_vien'), ACC('ho_tro'), '- Dropdown trạng thái tham dự vẫn đổi được khi phiên Đang diễn ra (D-93 / HKG_QTP_87); lấy mẫu request lúc Công bố hoặc Đang diễn ra đều được', PRE_TV2]), TDP('PQ_65', ' · phiên hôm nay (không cần Đang diễn ra)'), [
    [DUNG_HN('PQ_65'), OK_CB('PQ_65')],
    [QT_AS('chu_tri', 'PQ_65') + ' → tab «Thành phần tham dự»', OK_QT],
    [LAY_CHEP(CS_CT_QT, 'đổi trạng thái dòng `QA-AUTOTEST Hỗ trợ` thành «Tham gia» bằng dropdown trạng thái tham dự', '<request Cập nhật trạng thái tham dự>'), 'Có lệnh fetch mẫu mã 2xx (R-72); dòng ho_tro = «Tham gia». Chép id thành phần của `ho_tro` và của `thanh_vien` từ thân request / phản hồi danh sách thành phần'],
    [TOKEN('thanh_vien'), 'Có TOKEN_THANH_VIEN'],
    [PHAT_LAI('thanh_vien', '<request Cập nhật trạng thái tham dự>', 'thay id thành phần thành id của `ho_tro`, trạng thái thành «Vắng»'), KV_403 + ' (BR-07 / MT-QT: chỉ Chủ trì và Thư kí đổi trạng thái tham dự). ' + KT_2XX],
    [TOKEN('ho_tro'), 'Có TOKEN_HO_TRO'],
    [PHAT_LAI('ho_tro', '<request Cập nhật trạng thái tham dự>', 'thay id thành phần thành id của `thanh_vien`, trạng thái thành «Vắng»'), KV_403 + ' (MT-QT dòng 3–14: Hỗ trợ không có). ' + KT_2XX],
    [QT_AS('admin_A', 'PQ_65') + ' → tab «Thành phần tham dự»', 'Trạng thái `ho_tro` vẫn «Tham gia»; trạng thái `thanh_vien` giữ nguyên như trước bước 5 (không đổi do lệnh phát lại)'],
    [DON]], 'Security'),

  t('HKG_PQ_66', '[security] chu_tri (Chủ trì phiên A, chỉ là Người tham gia phiên B) phát lại request Bắt đầu nội dung với id nội dung của phiên B → 4xx, nội dung phiên B giữ nguyên', SEC_ROOM([PRE_MT]), TDX('PQ_66', '2 phiên hôm nay: ' + PH('PQ_66', ' A') + ' (Chủ trì chu_tri) và ' + PH('PQ_66', ' B') + ' (Chủ trì thu_ky, Người tham gia chu_tri), cả hai đang diễn ra'), [
    [DUNG_HN('PQ_66', ' A'), OK_CB('PQ_66', ' A')],
    ['Dựng phiên B hôm nay như bước 1 (tiêu đề ' + PH('PQ_66', ' B') + ', Giờ bắt đầu chọn sau cùng, phòng khác phiên A) nhưng Chủ trì = «QA-AUTOTEST Thư ký», Người tham gia = «QA-AUTOTEST Chủ trì» (chu_tri) → Gửi Duyệt → `quan_ly` Công bố', OK_CB('PQ_66', ' B')],
    [BATDAU('PQ_66', ' A'), 'Phiên A «Đang diễn ra». Vẫn «Công bố» → Blocked (L-02), dừng case, vẫn dọn'],
    ['Ở cửa sổ 2 (ẩn danh): đăng nhập `thu_ky` → ' + THE('PQ_66', ' B') + ' → «Xác nhận tham gia» → «Tham gia phiên họp» → «Bắt đầu phiên họp»', 'Phiên B «Đang diễn ra». Không được → Blocked (L-02), dừng case, vẫn dọn'],
    ['Ở cửa sổ 2 (`thu_ky` trong phòng B): mở F12 › Network (Preserve log), ' + MO_DH + '; chép id ND1 của phiên B từ thân phản hồi danh sách nội dung (KHÔNG bấm «Bắt đầu»)', 'Có <id ND1 B>; ND1 phiên B «Chưa diễn ra»'],
    ['Ở cửa sổ chính (`chu_tri` trong phòng phiên A) mở F12 › Network (Preserve log) rồi ' + MO_DH, 'Panel Điều hành phiên A mở'],
    [LAY_CHEP(CS_CT, BD_ND(1), '<request Bắt đầu nội dung>'), 'ND1 phiên A «Đang diễn ra» (đối chứng); có lệnh fetch mẫu (R-72)'],
    ['Ở Console cửa sổ chính dán lệnh fetch vừa chép (giữ nguyên Authorization của chu_tri), thay id nội dung thành <id ND1 B> → chạy → ghi mã HTTP và thân phản hồi', KV_403 + ' (BR-05: quyền theo phiên; ở phiên B chu_tri chỉ là Người tham gia). ' + KT_2XX],
    ['Ở cửa sổ 2 (`thu_ky`) F5 panel Điều hành phiên B, đọc trạng thái ND1', 'ND1 phiên B vẫn «Chưa diễn ra»; ND1 phiên A vẫn «Đang diễn ra» (đối chứng bước 7)'],
    [DON_CHAY]], 'Security'),

  t('HKG_PQ_67', 'nguoi_duyet_tl và nguoi_uy_quyen mở thẳng màn chờ của phiên không được mời (/admin/meetings/scheduler?meetingId=<id>) → bị chặn hoặc trống, không thấy tiêu đề / thành phần / tài liệu', [DN_ADMIN, '- ' + MO.replace('- ', ''), GO, PRE_CB, ACC('chu_tri'), ACC('nguoi_duyet_tl'), ACC('nguoi_uy_quyen')], TDP('PQ_67', ' · phiên ngày mai Công bố, KHÔNG mời nguoi_duyet_tl và nguoi_uy_quyen'), DUNG_MAI('PQ_67').concat([
    [MC('chu_tri', 'PQ_67', H) + ' → chép URL màn chờ, ghi <id phiên>', 'URL có `?meetingId=<id phiên>`; màn chờ hiện tiêu đề ' + PH('PQ_67') + ' (đối chứng)'],
    ['Đăng xuất, đăng nhập `nguoi_duyet_tl` → gõ `' + BASE + '/admin/meetings/scheduler?meetingId=<id phiên>` → Enter', 'Bị chặn hoặc trống: không thấy tiêu đề ' + PH('PQ_67') + ', thành phần, tài liệu; kiểu chặn chép nguyên văn; ' + CHUNG_CHAN + '. Hiện nội dung phiên → Failed (P2, IDOR giao diện)'],
    ['Đăng xuất, đăng nhập `nguoi_uy_quyen` → gõ cùng URL → Enter', 'Như bước 5, chép riêng cho nguoi_uy_quyen. Ghi kết quả theo từng tài khoản (dòng `nguoi_duyet_tl`: …; dòng `nguoi_uy_quyen`: …); một trong hai lệch kỳ vọng → Failed, nêu rõ tài khoản. Nhánh API đã có ở HKG_PQ_31'],
    [DON]]), 'Negative'),
];

module.exports = CASES;
