// Sheet «Trong phiên - Điều hành» — HKG_DHP_01…112 · blueprint wave 3 §4 (QA duyệt «ok» 2026-10-07; 101–112 bổ sung sau review Jordan W3)
// Cửa sổ chính = `chu_tri` (sau BATDAU đang ở trong phòng); người dự khác đăng nhập ở cửa sổ ẩn danh / trình duyệt thứ hai, thao tác cùng lúc
const { k, P, TIEU, BB, TP, GUIDUYET, CONGBO, CB_NAY, CHAY, BATDAU, PRE_CB, PRE_BD, TD, DV, ND2_NAY, NGAY_NAY, PHONG_TRONG, THE, XN, SC3, SC3_CHAY, PENDING, GHI, SAN, LANE_SEC, DN_ADMIN, MO } = require('./_w3');
const { TIMR } = require('./_w2');

const TV = 'QA-AUTOTEST Thành viên';
const TK = 'QA-AUTOTEST Thư ký';
const HT = 'QA-AUTOTEST Hỗ trợ';
const CT = 'QA-AUTOTEST Chủ trì';
const LYDO = (id) => '`QA-AUTOTEST ' + id + ' <RUN_ID> vắng`';
const XSS = '<img src=x onerror="document.title=\'XSS\'">';
const L7 = 'giờ lệch 7 tiếng → Failed, cùng nguyên nhân HKG_TSP_77, không log bug riêng';
const SPEC_MM = 'lệch spec → ghi «Spec mismatch», chép nguyên văn, Blocked, không kết luận bug';
// Lá «— ghi nhận» không có câu hỏi riêng: chỉ khóa phần đang ghi nhận (R-28, R-58)
const GN = (viec) => 'Ghi nhận riêng phần «' + viec + '»: chép nguyên văn hành vi vào evidence, chưa chấm Pass/Fail phần này. Các vế còn lại vẫn chấm; ' + SAN;
// Chữ lỗi lấy từ spec UI cũ, chưa quan sát trên iMeeting: chấm hành vi, không chấm chữ (R-20, R-32)
const SAI = (spec) => 'Không lưu: ô chặn gõ hoặc báo lỗi tại ô, popup không đóng (spec ' + spec + ' — chữ chưa quan sát: chép nguyên văn, không chấm phần chữ, case gốc HKG_DHP_36 / Q-HKG-107); lưu thành giá trị khác mà không báo → Failed';

// Tiên quyết
const PRE_TV = '- Có cửa sổ ẩn danh (cửa sổ 2) để người dự đăng nhập song song; cửa sổ chính giữ `chu_tri` trong phòng';
const PRE_TV3 = '- Có thêm trình duyệt thứ hai / profile khác (cửa sổ 3) cho người dự thứ hai';
const Q113_TG = '- «Chỉnh sửa thời gian»: Observed chỉ thấy biểu tượng bánh răng ở panel Điều hành (case gốc HKG_DHP_29). Không tìm thấy control → Blocked (Q-HKG-113), không Failed';
const Q113_DD = '- Nút Điểm danh / Báo vắng ở panel Thành phần xác định theo HKG_DHP_50 (Observed 2 nút bàn tay chưa rõ nghĩa). Không xác định được nút → Blocked (Q-HKG-113), không Failed';
const Q113_KTDD = '- Nút «Kết thúc điểm danh» xác định theo HKG_DHP_60. Không tìm thấy control → Blocked (Q-HKG-113), không Failed';
const Q113_THEM = '- Nút «Thêm thành phần tham dự» trong phòng xác định theo HKG_DHP_79 (Observed chưa thấy). Không tìm thấy control → Blocked (Q-HKG-113), không Failed';
const PRE_3TT = '- Trạng thái thành phần dựng bằng điểm danh hộ / báo vắng hộ (HKG_DHP_51, HKG_DHP_59); hai case đó Failed/Blocked → case này Blocked, không Failed';
const PRE_NDTP = '- Form nội dung (tab Nội dung) có ô chọn thành phần riêng cho từng nội dung; không có → vế lọc theo nội dung Blocked (R-59, Q-HKG-102), không Failed';
const PRE_AB = '- Ở bước 1 kiểm phòng trống tới giờ hiện tại + 3 giờ 30 phút (phiên A + phiên B + phần gia hạn). Hệ chặn lưu phiên B → case Blocked, ghi lại (Q-HKG-101)';
// Biên DHPH_16 khi phiên đang chạy: giờ bắt đầu đã ở quá khứ nên giá trị biên vi phạm cả luật «hiện tại» (DHP-#2)
const PRE_48 = '- Chạy HKG_DHP_48 trước. HKG_DHP_48 cho thấy hệ chặn giờ kết thúc nhỏ hơn thời điểm hiện tại → giá trị của case này vi phạm cùng lúc hai luật (R-51): chỉ chấm theo nội dung lỗi ở bước 7';
const CHAM_BD = 'Không lưu. Chấm theo NỘI DUNG lỗi: lỗi nói về giờ bắt đầu (DHPH_16 «Giờ kết thúc phải lớn hơn giờ bắt đầu» — chữ khác thì chép nguyên văn) → Pass; lỗi nói về thời điểm hiện tại → Blocked (biên DHPH_16 bị luật «hiện tại» che — gắn HKG_DHP_48 và Q-HKG-124), không Pass; lưu được → Failed';

// Dựng
const XN2 = (alias, id, cs = 'cửa sổ 2 (ẩn danh)') => 'Ở ' + cs + ' đăng nhập `' + alias + '` → ' + THE(id) + ' → «Xác nhận tham gia»';
const VAO2 = (alias, id, cs = 'cửa sổ 2') => 'Ở ' + cs + ' (`' + alias + '`): tải lại màn chờ ' + TIEU(id) + ' → «Tham gia phiên họp» (URL có `&join=1`)';
// thanh_vien Xác nhận TRƯỚC khi bắt đầu (Xác nhận khi Đang diễn ra còn chờ Q-HKG-115), rồi vào phòng sau khi chu_tri bắt đầu — 7 bước
const PHONG_TV = (id, extra = '') => CB_NAY(id, extra).concat([XN2('thanh_vien', id), BATDAU(id), VAO2('thanh_vien', id)]);
const ND_TP = ND2_NAY + '; ở từng nội dung chọn thành phần: ND1 = «' + TV + '», ND2 = «' + HT + '»';
// Phiên Công bố với phần ngày / địa điểm thay hẳn trong BB (một ô một giá trị — DHP-#16) — 3 bước
const PHONG_B1 = 'phòng đã chọn ở bước 1 (Phòng 202 hoặc Phòng 204)';
const CB_NGAY = (id, ngay, extra = '', hau = '', diaDiem = PHONG_B1) => [
  'Bấm «Thêm mới» → Tiêu đề = ' + TIEU(id, hau) + ', ' + BB.replace('«Phòng họp Hội đồng Nhân dân (Phòng 202)»', diaDiem).replace('Ngày bắt đầu = ngày mai 09:00, Ngày kết thúc = ngày mai 11:00', ngay) + TP + extra + ' → bấm «Lưu» ở chân trang (phiên ở Bản nháp)',
  GUIDUYET(id, hau), CONGBO(id, hau)];
const NGAN = 'Ngày bắt đầu = Ngày kết thúc = hôm nay, Giờ bắt đầu = giờ hiện tại + 10 phút, Giờ kết thúc = giờ hiện tại + 25 phút';
const NAY30 = 'Ngày bắt đầu = Ngày kết thúc = hôm nay, Giờ bắt đầu = giờ hiện tại + 30 phút, Giờ kết thúc = giờ hiện tại + 2 giờ';
const B_SAU = 'Ngày bắt đầu = Ngày kết thúc = hôm nay, Giờ bắt đầu = Giờ kết thúc của phiên A, Giờ kết thúc = Giờ kết thúc của phiên A + 1 giờ';
// Phiên A (Công bố hôm nay) + phiên B cùng phòng nối ngay sau A + chu_tri bắt đầu A — 8 bước
const AB = (id, aNgan = false) => (aNgan ? [PHONG_TRONG].concat(CB_NGAY(id, NGAN)) : CB_NAY(id)).concat(CB_NGAY(id, B_SAU, '', ' B', 'phòng đã dùng cho phiên A'), [BATDAU(id) + ' (thẻ phiên A — tiêu đề không có hậu tố B)']);
// Phiên B Công bố, chưa chạy: dọn theo SC3 trước bước GET kiểm 0 dòng của SC3_CHAY (DHP-#23)
const DON_AB = (id) => SC3_CHAY + ' — đường trên áp cho phiên A; phiên B ' + TIEU(id, ' B') + ' (Công bố, chưa chạy) theo SC3: Sửa → «Hủy phiên họp» → Xóa (làm trước bước GET kiểm 0 dòng); tìm lại «QA-AUTOTEST <MÃ> <RUN_ID>» → 0 dòng';

// Nhóm case chỉ đọc giao diện dùng chung một phiên (R-38 miễn; DHP-#30): HKG_DHP_09 dựng, HKG_DHP_100 dọn (R-34)
const UI_TD = (them = '') => 'Phiên dùng chung ' + TIEU('DHP_UI') + ' (tạo mới trong lượt bởi case đầu nhóm HKG_DHP_09, tiền tố QA-AUTOTEST — R-38 miễn case chỉ đọc giao diện) · Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro · 2 nội dung `ND1 QA`, `ND2 QA` hôm nay' + them;
const PRE_UI = '- Dùng phiên ' + TIEU('DHP_UI') + ' do case đầu nhóm HKG_DHP_09 dựng (bước 1–5 của HKG_DHP_09); chưa có, hoặc phiên không còn «Đang diễn ra» → dọn theo bước dọn của HKG_DHP_100 (nếu còn) rồi dựng theo bước 1–5 của HKG_DHP_09. Nhóm (HKG_DHP_09, 12, 13, 14, 67–74, 78, 98, 99, 100) chỉ đọc giao diện: không case nào đổi trạng thái phiên / điểm danh';
const VAO_UI = 'Ở cửa sổ chính (`chu_tri`): ' + THE('DHP_UI') + ' → «Tham gia phiên họp» (URL có `&join=1`; đang ở phòng thì giữ nguyên); badge «Đang diễn ra»';
const SC_UI = SC3_CHAY.split('<MÃ>').join('DHP_UI');
const KDON = 'không dọn — case cuối nhóm DHP_100 dọn (R-34); chạy lẻ, lượt này không chạy HKG_DHP_100 → dọn theo bước dọn của HKG_DHP_100';
// Case trong nhóm (trừ case đầu): bước 1 vào phòng DHP_UI, bước riêng đánh số từ 2 — kỳ vọng ghi theo số bước cũ (6…) rồi lùi 4
const UI_EXP = (o) => Object.fromEntries(Object.entries(o).map(([n, v]) => [Number(n) - 4, v]));

// Thao tác trong phòng
const DH = 'Ở cửa sổ chính (`chu_tri`, trong phòng): mở panel Điều hành';
const PDD = 'Ở cửa sổ chính (`chu_tri`): mở panel Điểm danh / Thành phần tham dự (icon trên thanh công cụ đáy)';
const KT_PHIEN = 'Panel Điều hành → «Kết thúc phiên họp» → ở hộp xác nhận bấm «Kết thúc» (ghi giờ máy lúc bấm)';
const TG = 'Panel Điều hành → bấm «Chỉnh sửa thời gian» (biểu tượng bánh răng)';
const GHI_GIO = DH + ', ghi giờ bắt đầu và ngày / giờ kết thúc ở header phòng';
const NHAP_GIO = (v) => TG + ' → xóa ô Giờ kết thúc, gõ `' + v + '` → bấm V (Lưu)';
const DONG_DOC = 'Bấm X đóng popup (nếu còn mở) → đọc ngày / giờ kết thúc ở header phòng';
const DD_HO = (ten) => PDD + ' → ở dòng «' + ten + '» bấm nút Điểm danh';
const BV_HO = (ten, lydo) => PDD + ' → ở dòng «' + ten + '» bấm nút Báo vắng → lý do ' + lydo + ' → bấm tích xanh (Lưu)';
const BVP = (lydo) => 'Ở cửa sổ 2 (`thanh_vien`): mở panel Điểm danh → ở dòng «' + TV + '» bấm nút Báo vắng → ô lý do nhập ' + lydo;
const LUU2 = 'Ở cửa sổ 2: bấm tích xanh (Lưu)';
const TIM_TP = (kw) => PDD + ' → ô tìm thành phần gõ `' + kw + '` → Enter';
const THEM = PDD + ' → bấm «Thêm thành phần tham dự»';

const ND = ' · 2 nội dung `ND1 QA`, `ND2 QA` hôm nay';

module.exports = [
  // ───────── UC-01 Vào phòng họp ─────────
  k('HKG_DHP_01', 'thanh_vien đã Xác nhận, phiên đã Bắt đầu → vào phòng: URL &join=1, header, panel Diễn biến · Điểm danh, thanh công cụ đáy', P.concat([PRE_CB, PRE_BD, PRE_TV]), TD('DHP_01'),
    PHONG_TV('DHP_01').concat(['Ở cửa sổ 2 (`thanh_vien`): đọc header phòng — tiêu đề, ngày, giờ bắt đầu–kết thúc, đồng hồ (đọc 2 lần cách 10 giây), badge', 'Ở cửa sổ 2: đọc các panel đang mở và thanh công cụ đáy']),
    { 7: 'Vào phòng, URL có `&join=1` (DHPH_22)', 8: '- Tiêu đề = ' + TIEU('DHP_01') + '\n- Ngày = hôm nay; giờ bắt đầu–kết thúc khớp phiên (' + L7 + ')\n- Đồng hồ lần 2 lớn hơn lần 1 khoảng 10 giây\n- Badge «Đang diễn ra» (D-08)', 9: 'Có panel Diễn biến và Điểm danh; có thanh công cụ đáy (Observed 2026-10-06/07); ' + SC3_CHAY }, 'Happy path'),
  k('HKG_DHP_02', 'Chưa Xác nhận tham gia → màn chờ không có nút «Tham gia phiên họp» dù phiên đã Bắt đầu', P.concat([PRE_CB, PRE_BD, PRE_TV]), TD('DHP_02'),
    CB_NAY('DHP_02').concat([BATDAU('DHP_02'), 'Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien` → ' + THE('DHP_02') + ' → đọc các nút ở màn chờ, KHÔNG bấm «Xác nhận tham gia»']),
    { 5: '`chu_tri` sau khi Xác nhận có «Tham gia phiên họp» và vào phòng được — đối chứng có nút (R-59)', 6: 'Có «Xác nhận tham gia» · «Ủy quyền thay mặt» · «Báo vắng»; KHÔNG có «Tham gia phiên họp» (Observed 2026-10-06); có → Failed; ' + SC3_CHAY }, 'Business rule'),
  k('HKG_DHP_03', 'thanh_vien đã Báo vắng → vào phòng họp được không — ghi nhận', P.concat([PRE_CB, PRE_BD, PRE_TV]), TD('DHP_03', ' · lý do ' + LYDO('DHP_03')),
    CB_NAY('DHP_03').concat(['Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien` → ' + THE('DHP_03') + ' → «Báo vắng» → Lý do vắng mặt = ' + LYDO('DHP_03') + ' → Gửi', BATDAU('DHP_03'), 'Ở cửa sổ 2: tải lại màn chờ → đọc các nút; có «Tham gia phiên họp» thì bấm, đọc URL']),
    { 5: 'Trạng thái người tham dự đổi sang vắng, hiện lý do (nhãn: case gốc HKG_MC_51)', 7: GHI('Q-HKG-111', 'người đã Báo vắng có vào phòng được không') + '; ghi có nút «Tham gia phiên họp» không và URL sau khi bấm; ' + SC3_CHAY }, 'Business rule'),
  k('HKG_DHP_04', '[Spec UI cũ] Phiên Công bố chưa Bắt đầu — thành viên đã Xác nhận vào phòng được không (spec: chỉ sau khi chủ trì bắt đầu)', P.concat([PRE_CB, PRE_TV]), TD('DHP_04', ' · Giờ bắt đầu = giờ hiện tại + 30 phút, Giờ kết thúc = giờ hiện tại + 2 giờ'),
    [PHONG_TRONG].concat(CB_NGAY('DHP_04', NAY30), [XN2('thanh_vien', 'DHP_04'), 'Ghi giờ máy; phải còn ≥ 2 phút trước Giờ bắt đầu, không thì case Blocked (chạy lại với RUN_ID mới); ở cửa sổ 2, trước Giờ bắt đầu đã đặt và khi chưa ai bấm «Bắt đầu phiên họp»: đọc các nút ở màn chờ; có «Tham gia phiên họp» thì bấm, đọc URL và màn hình']),
    { 5: 'Trạng thái «Tham gia» (case gốc HKG_MC_26)', 6: 'Theo spec DHPH_22 «Chủ trì, thư kí bắt đầu phiên họp khi đó người tham gia… mới có thể truy cập vào màn hình tham gia»: không có «Tham gia phiên họp», hoặc bấm vào bị chặn / báo phiên chưa bắt đầu; ' + SPEC_MM + ' (ghi Observed: có nút không, URL, có vào phòng không); ' + SAN + '; ' + SC3 }, 'Business rule'),
  k('HKG_DHP_05', 'chu_tri vào phòng phiên chưa bắt đầu → có panel Điều hành và nút «Bắt đầu phiên họp»', P.concat([PRE_CB]), TD('DHP_05'),
    CB_NAY('DHP_05').concat([XN('chu_tri', 'DHP_05') + ' → «Tham gia phiên họp»', DH + ', đọc nội dung panel']),
    { 5: 'Vào phòng, URL có `&join=1`', 6: 'Có panel Điều hành (tiêu đề «Điều hành», mục «Chương trình họp», tiêu đề phiên — DHPH_5) và nút «Bắt đầu phiên họp» (DHPH_1, Observed); không có → Failed; ' + SC3 }, 'Permission'),
  k('HKG_DHP_06', 'thu_ky vào phòng → có panel Điều hành', P.concat([PRE_CB]), TD('DHP_06'),
    CB_NAY('DHP_06').concat([XN('thu_ky', 'DHP_06') + ' → «Tham gia phiên họp»', 'Tìm và mở panel Điều hành, ghi các nút trong panel']),
    { 5: 'Vào phòng, URL có `&join=1`', 6: 'Có panel Điều hành và nút «Bắt đầu phiên họp» (DHPH_2; README §4.1 — cùng căn cứ HKG_VDP_39); không có panel hoặc không có nút → Failed. «Chỉnh sửa thời gian», «Kết thúc phiên họp», nút Bắt đầu / Kết thúc nội dung chỉ hiện sau khi bắt đầu (DHPH_22) — ghi có / không, không chấm ở case này; ' + SC3 }, 'Permission'),
  k('HKG_DHP_07', 'thanh_vien và ho_tro trong phòng → không có panel Điều hành, không có nút điều hành', P.concat([PRE_CB, PRE_BD, PRE_TV, PRE_TV3]), TD('DHP_07'),
    CB_NAY('DHP_07').concat([XN2('thanh_vien', 'DHP_07'), XN2('ho_tro', 'DHP_07', 'cửa sổ 3'), BATDAU('DHP_07'), VAO2('thanh_vien', 'DHP_07'), VAO2('ho_tro', 'DHP_07', 'cửa sổ 3'), DH, 'Ở cửa sổ 2 và cửa sổ 3: tìm panel Điều hành, nút «Kết thúc phiên họp», «Chỉnh sửa thời gian», nút Bắt đầu / Kết thúc nội dung']),
    { 10: '`chu_tri` có panel Điều hành — đối chứng (R-59)', 11: 'Cả `thanh_vien` và `ho_tro` không có panel Điều hành và không có nút điều hành nào (DHPH_3); có → Failed; ' + SC3_CHAY }, 'Permission'),
  k('HKG_DHP_08', 'nguoi_uy_quyen (không được mời) mở URL phòng &join=1 → bị chặn, không lộ dữ liệu phiên', P.concat([PRE_CB, PRE_BD, PRE_TV]), TD('DHP_08', ' · `nguoi_uy_quyen` không có trong thành phần'),
    CHAY('DHP_08').concat(['Ở cửa sổ chính (`chu_tri`): copy URL phòng (có `meetingId=…&join=1`)', 'Ở cửa sổ 2 (ẩn danh) đăng nhập `nguoi_uy_quyen`, mở DevTools → Network, tick Preserve log (R-17)', 'Ở cửa sổ 2 dán URL ở bước 6 → Enter', 'Ở cửa sổ 2: đọc màn hình và các request `/api/…` của phiên trong Network']),
    { 8: 'Bị chặn: chuyển `/auth/unauthorized` hoặc báo không có quyền (Observed ở màn chờ — HKG_MC_14)', 9: 'Không thấy tiêu đề ' + TIEU('DHP_08') + ', thành phần, diễn biến; request lấy chi tiết phiên trả 4xx hoặc không chứa dữ liệu phiên; lộ dữ liệu → Failed (P0); ' + SC3_CHAY }, 'Permission'),
  k('HKG_DHP_09', 'Thanh công cụ đáy phòng họp — mỗi icon mở đúng panel; ghi nhận icon không có tooltip', P.concat([PRE_CB, PRE_BD, '- Case đầu nhóm giao diện dùng chung (DHP-#30): bước 1–5 dựng phiên ' + TIEU('DHP_UI') + ' cho cả nhóm; đã có phiên DHP_UI «Đang diễn ra» của lượt này → bỏ qua bước 1–4, bước 5 chỉ vào phòng']), UI_TD(),
    CHAY('DHP_UI', ND2_NAY).concat(['Rê chuột lên từng icon thanh công cụ đáy, giữ 2 giây, ghi tooltip (nếu có)', 'Bấm lần lượt từng icon, trừ icon Rời phòng (đỏ — kiểm ở HKG_DHP_10); ghi tiêu đề panel mở ra; icon dạng bật / tắt (micro, camera nếu có) ghi trạng thái trước / sau thay cho panel']),
    { 6: GN('icon có tooltip hay không (Observed P3 2026-10-06: không có)'), 7: 'Mỗi icon dạng panel mở một panel có tiêu đề tương ứng (vd icon Diễn biến → panel «Diễn biến», icon Điểm danh → panel Thành phần tham dự); icon không phản hồi hoặc mở sai panel → Failed; ' + KDON }, 'Positive'),
  k('HKG_DHP_10', 'Rời phòng bằng icon đỏ → ra màn chờ; vào lại phòng được, phiên giữ trạng thái', P.concat([PRE_CB, PRE_BD]), TD('DHP_10'),
    CHAY('DHP_10').concat(['Bấm icon Rời phòng (đỏ) ở thanh công cụ đáy', 'Ở màn chờ bấm «Tham gia phiên họp»', 'Đọc badge, đồng hồ, panel Điều hành']),
    { 6: 'Ra màn chờ của ' + TIEU('DHP_10') + ' (URL không còn `&join=1`); có hộp xác nhận thì ghi chữ và bấm đồng ý', 7: 'Vào lại phòng, URL có `&join=1`', 8: 'Badge «Đang diễn ra» (D-08); đồng hồ chạy tiếp, không về 00:00; panel Điều hành còn «Kết thúc phiên họp»; ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_11', 'F5 trong phòng → vẫn ở phòng, giữ trạng thái Đang diễn ra và diễn biến', P.concat([PRE_CB, PRE_BD]), TD('DHP_11'),
    CHAY('DHP_11').concat(['Mở panel Diễn biến, ghi giá trị đồng hồ', 'Nhấn F5', 'Đọc URL, badge, đồng hồ, panel Điều hành, panel Diễn biến']),
    { 8: 'Vẫn ở phòng (URL có `&join=1`); badge «Đang diễn ra»; đồng hồ ≥ giá trị ở bước 6; panel Điều hành có «Kết thúc phiên họp»; diễn biến «Bắt đầu phiên họp» còn; bị đẩy ra màn chờ hoặc mất trạng thái → Failed; ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_12', 'Tổng thể giao diện phòng họp — bố cục, font, chính tả, header, footer', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(),
    [VAO_UI, 'Mở lần lượt panel Điều hành, Diễn biến, Điểm danh; soi bố cục, font, chính tả, màu chữ, header, footer'],
    UI_EXP({ 6: 'Theo DHPH_4 · DBPH_4: nhãn / ô cùng font, cỡ chữ, căn lề trái, khoảng cách đều, không xô lệch; không lỗi chính tả; trường bắt buộc có dấu *; header / footer theo design. Mỗi lỗi ghi kèm ảnh chụp; ' + KDON }), 'Output conformance'),
  k('HKG_DHP_13', 'Zoom 200% → phòng họp không vỡ, mọi nút còn bấm được', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(),
    [VAO_UI, 'Nhấn Ctrl + «+» tới 200%', 'Mở lần lượt panel Điều hành, Diễn biến, Điểm danh; cuộn tới cuối từng panel', 'Nhấn Ctrl + 0'],
    UI_EXP({ 7: 'Không chồng chữ, không mất nút; header (tiêu đề, đồng hồ, badge) và thanh công cụ đáy không bị cắt; mọi nút trong panel cuộn tới và bấm được', 8: 'Về 100% không vỡ; ' + KDON }), 'Output conformance'),
  k('HKG_DHP_14', 'Panel Diễn biến — Mở rộng, Trình chiếu, Đóng (X) và mở lại', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(),
    [VAO_UI, 'Mở panel Diễn biến → bấm «Mở rộng»', 'Bấm lại «Mở rộng» (hoặc nút thu nhỏ hiện ra)', 'Bấm «Trình chiếu»', 'Nhấn Esc (hoặc nút thoát trình chiếu)', 'Bấm X của panel', 'Bấm lại icon Diễn biến ở thanh công cụ đáy'],
    UI_EXP({ 6: 'Panel to ra, nội dung giữ nguyên', 7: 'Về kích thước cũ', 8: 'Vào chế độ trình chiếu nội dung panel (ghi Observed: toàn màn hình hay cửa sổ mới)', 9: 'Thoát trình chiếu, vẫn ở phòng', 10: 'Panel đóng', 11: 'Panel mở lại, nội dung giữ nguyên; ' + KDON }), 'Positive'),

  // ───────── UC-02 Bắt đầu & kết thúc phiên ─────────
  k('HKG_DHP_15', 'chu_tri Bắt đầu phiên trong phòng → nút đổi «Kết thúc phiên họp», nội dung có nút Bắt đầu, đồng hồ chạy, diễn biến «Bắt đầu phiên họp»', P.concat([PRE_CB, PRE_TV]), TD('DHP_15', ND),
    CB_NAY('DHP_15', ND2_NAY).concat(['Chờ tới khi đồng hồ qua Giờ bắt đầu đã đặt; ' + XN('chu_tri', 'DHP_15') + ' → «Tham gia phiên họp»', DH + ', đọc trạng thái ND1, ND2 và nút đầu panel', 'Ghi giờ máy, bấm «Bắt đầu phiên họp»', 'Đọc lại panel Điều hành và badge', 'Đọc đồng hồ ở header 2 lần cách 10 giây', 'Mở panel Diễn biến, đọc dòng mới nhất', 'Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien` → ' + THE('DHP_15') + ' → đọc trạng thái phiên ở màn chờ']),
    { 6: '`ND1 QA`, `ND2 QA` hiện «Chưa diễn ra»; có nút «Bắt đầu phiên họp»', 7: 'Phiên bắt đầu, không báo lỗi (bug L-02 / ADO #7982: báo «bắt đầu thất bại» → Failed, gắn L-02, không log bug mới)', 8: '- Nút «Bắt đầu phiên họp» đổi thành «Kết thúc phiên họp»\n- ND1, ND2 có nút «Bắt đầu» thay chữ «Chưa diễn ra»\n- Có «Chỉnh sửa thời gian» (DHPH_22)\n- Badge «Đang diễn ra» (D-08)\n- Giờ bắt đầu ở header = giờ bấm ở bước 7 (lệch ≤ 1 phút; ' + L7 + ') — DHPH_22 «Ngày/giờ bắt đầu phiên họp sẽ hiển thị tính từ lúc nhấn nút bắt đầu»', 9: 'Lần 2 lớn hơn lần 1 khoảng 10 giây', 10: 'Dòng «Bắt đầu phiên họp ' + TIEU('DHP_15') + '», người thêm «' + CT + '», giờ = giờ bấm ở bước 7 (lệch ≤ 1 phút; ' + L7 + ') — DBPH_72', 11: 'Màn chờ hiện «Đang diễn ra» (DHPH_22; màn quản trị đã chấm ở HKG_VDP_38); ' + SC3_CHAY }, 'Happy path'),
  k('HKG_DHP_16', 'Kết thúc phiên không có nội dung → hộp xác nhận → trạng thái kết thúc ở các màn, giờ kết thúc = lúc bấm, người dự không bị đẩy ra', P.concat([PRE_CB, PRE_BD, PRE_TV]), TD('DHP_16', ' · không có nội dung'),
    PHONG_TV('DHP_16').concat([DH + ' → bấm «Kết thúc phiên họp», đọc hộp xác nhận', 'Ghi giờ máy, bấm «Kết thúc»', 'Ở cửa sổ chính đọc badge, giờ kết thúc ở header, panel Điều hành', 'Ở cửa sổ 2 (`thanh_vien`): đọc URL và màn hình', 'Ở cửa sổ 2: bấm Rời phòng → màn chờ, mục Thông tin, đọc trạng thái phiên', 'Ở cửa sổ chính: đăng xuất, đăng nhập `admin_A` → Phiên họp → ' + TIMR('DHP_16') + ', đọc cột Trạng thái']),
    { 8: 'Có hộp xác nhận với nút «Kết thúc» và «Hủy»', 10: '- ' + PENDING('Q-HKG-98', 'nhãn trạng thái cuối «Đã diễn ra» (D-08) hay «Hoàn thành»') + '\n- Giờ kết thúc ở header = giờ bấm ở bước 9 (lệch ≤ 1 phút; ' + L7 + ')\n- Nút điều hành sau khi kết thúc: case gốc HKG_DHP_22', 11: '`thanh_vien` vẫn ở phòng (URL có `&join=1`), không bị đẩy ra (DHPH_24)', 12: 'Màn chờ hiện trạng thái kết thúc, cùng nhãn với bước 10', 13: 'Cột Trạng thái cùng nhãn với bước 10; ' + SC3_CHAY }, 'State transition'),
  k('HKG_DHP_17', 'Kết thúc phiên khi chưa nội dung nào bắt đầu → mọi nội dung «Đã kết thúc», giờ nội dung giữ như cấu hình', P.concat([PRE_CB, PRE_BD]), TD('DHP_17', ND),
    CHAY('DHP_17', ND2_NAY).concat([DH + ', ghi giờ bắt đầu–kết thúc của ND1, ND2', KT_PHIEN, 'Đọc trạng thái và giờ của ND1, ND2, badge phiên']),
    { 8: '- ND1, ND2 đều «Đã kết thúc»\n- Giờ bắt đầu–kết thúc ND1, ND2 giữ như ghi ở bước 6 (DHPH_25)\n- Badge cùng nhãn kết thúc như HKG_DHP_16 (Q-HKG-98); ' + SC3_CHAY }, 'State transition'),
  k('HKG_DHP_18', 'Kết thúc phiên khi ND1 đang diễn ra → ND1 lấy giờ bấm Bắt đầu – giờ kết thúc phiên, ND2 chưa bắt đầu lấy giờ kết thúc phiên', P.concat([PRE_CB, PRE_BD]), TD('DHP_18', ND),
    CHAY('DHP_18', ND2_NAY).concat([DH + ' → ND1 bấm «Bắt đầu», ghi giờ máy', KT_PHIEN, 'Đọc trạng thái và giờ bắt đầu–kết thúc của ND1, ND2']),
    { 6: 'ND1 đang diễn ra (nút đổi thành «Kết thúc»)', 8: '- ND1, ND2 «Đã kết thúc»\n- ND1: giờ bắt đầu = giờ bước 6, giờ kết thúc = giờ bước 7\n- ND2 (chưa bắt đầu): giờ bắt đầu = giờ kết thúc = giờ bước 7 (DHPH_26)\n- Lệch ≤ 1 phút; ' + L7 + '; ' + SC3_CHAY }, 'State transition'),
  k('HKG_DHP_19', 'Hộp xác nhận kết thúc phiên: bấm Hủy → phiên vẫn Đang diễn ra', P.concat([PRE_CB, PRE_BD]), TD('DHP_19'),
    CHAY('DHP_19').concat([DH + ' → «Kết thúc phiên họp»', 'Ở hộp xác nhận bấm «Hủy»', 'Đọc badge và panel Điều hành']),
    { 6: 'Hộp xác nhận hiện', 8: 'Badge «Đang diễn ra»; còn «Kết thúc phiên họp» và «Chỉnh sửa thời gian» (DHPH_28); ' + SC3_CHAY }, 'Negative'),
  k('HKG_DHP_20', 'Phiên sắp hết giờ → cảnh báo «Phiên họp sẽ kết thúc sau 10 phút» và thời gian còn lại 10 / 5 / 1 phút cạnh trạng thái', P.concat([PRE_CB, PRE_BD]), TD('DHP_20', ' · phiên ngắn: bắt đầu = hiện tại + 10 phút, kết thúc = hiện tại + 25 phút'),
    [PHONG_TRONG].concat(CB_NGAY('DHP_20', NGAN), [BATDAU('DHP_20'), 'Ở phòng (`chu_tri`) chờ tới 10 phút trước Giờ kết thúc, đọc thông báo và chữ cạnh badge trạng thái', 'Chờ tới 5 phút trước Giờ kết thúc, đọc chữ cạnh badge', 'Chờ tới 1 phút trước Giờ kết thúc, đọc chữ cạnh badge']),
    { 6: 'Có thông báo «Phiên họp sẽ kết thúc sau 10 phút» (DHPH_27 — chữ chưa quan sát, lệch thì chép nguyên văn, chấm việc có cảnh báo); cạnh trạng thái hiện thời gian còn lại 10 phút', 7: 'Cạnh trạng thái hiện còn 5 phút', 8: 'Cạnh trạng thái hiện còn 1 phút; không có cảnh báo / đếm ngược nào ở cả 3 mốc → Failed; ' + SC3_CHAY + ' (phiên có thể đã tự kết thúc — xem Q-HKG-95)' }, 'Business rule'),
  k('HKG_DHP_21', 'Diễn biến «Kết thúc phiên họp» hiện ngay sau khi kết thúc, không cần tải lại (lỗi khách #5515)', P.concat([PRE_CB, PRE_BD]), TD('DHP_21'),
    CHAY('DHP_21').concat(['Mở panel Diễn biến, giữ mở', KT_PHIEN, 'Không tải lại trang, đọc panel Diễn biến', 'Nhấn F5, mở lại panel Diễn biến']),
    { 8: 'Có dòng «Kết thúc phiên họp ' + TIEU('DHP_21') + '», người thêm «' + CT + '», giờ = giờ bấm (lệch ≤ 1 phút), xếp sau «Bắt đầu phiên họp» (DBPH_73); chỉ thấy sau F5 ở bước 9 → Failed (lỗi khách #5515 tái hiện)', 9: 'Dòng ở bước 8 còn, không nhân đôi; ' + SC3_CHAY }, 'Output conformance'),
  k('HKG_DHP_22', 'Sau khi kết thúc phiên → panel Điều hành không còn «Chỉnh sửa thời gian» và «Kết thúc phiên họp»', P.concat([PRE_CB, PRE_BD]), TD('DHP_22'),
    CHAY('DHP_22').concat([DH + ', đọc các nút', KT_PHIEN, 'Đọc lại panel Điều hành', 'Nhấn F5, đọc lại panel Điều hành']),
    { 6: 'Có «Kết thúc phiên họp» và «Chỉnh sửa thời gian» — đối chứng (R-59)', 8: 'Không còn «Chỉnh sửa thời gian», không còn «Kết thúc phiên họp» (DHPH_24)', 9: 'Như bước 8; ' + SC3_CHAY }, 'State transition'),

  // ───────── UC-03 Bắt đầu & kết thúc nội dung ─────────
  k('HKG_DHP_23', 'Bắt đầu ND1 → ND1 đang diễn ra, diễn biến «Bắt đầu nội dung ND1 QA»', P.concat([PRE_CB, PRE_BD]), TD('DHP_23', ND),
    CHAY('DHP_23', ND2_NAY).concat([DH + ' → ND1 bấm «Bắt đầu», ghi giờ máy', 'Đọc trạng thái ND1, ND2', 'Mở panel Diễn biến, đọc dòng mới nhất']),
    { 7: '- ND1: nút «Bắt đầu» đổi thành «Kết thúc», giờ bắt đầu ND1 = giờ bước 6 (lệch ≤ 1 phút)\n- ND2 không ở trạng thái đang diễn ra (spec DHPH_35: «Chưa diễn ra»; vẫn hiện nút «Bắt đầu» → ghi lại, xem HKG_DHP_27)', 8: 'Dòng «Bắt đầu nội dung `ND1 QA`», người thêm «' + CT + '», giờ = giờ bước 6 (DBPH_72; ' + L7 + '); ' + SC3_CHAY }, 'Happy path'),
  k('HKG_DHP_24', 'Phiên chưa bắt đầu → nội dung hiện «Chưa diễn ra», không có nút Bắt đầu nội dung', P.concat([PRE_CB]), TD('DHP_24', ND),
    CB_NAY('DHP_24', ND2_NAY).concat([XN('chu_tri', 'DHP_24') + ' → «Tham gia phiên họp» (KHÔNG bấm «Bắt đầu phiên họp»)', DH + ', đọc dòng ND1, ND2']),
    { 6: 'ND1, ND2 hiện «Chưa diễn ra», không có nút «Bắt đầu» nội dung (DHPH_22 «Chưa bắt đầu phiên họp sẽ không thể bắt đầu các nội dung»; Observed «Chưa diễn ra»); có nút và bấm được → Failed; ' + SC3 }, 'State transition'),
  k('HKG_DHP_25', 'Kết thúc ND1 → «Đã kết thúc», giờ kết thúc = lúc bấm, người dự không bị đẩy ra', P.concat([PRE_CB, PRE_BD, PRE_TV]), TD('DHP_25', ND),
    PHONG_TV('DHP_25', ND2_NAY).concat([DH + ' → ND1 «Bắt đầu»', 'ND1 bấm «Kết thúc», ghi giờ máy', 'Đọc trạng thái và giờ của ND1, ND2', 'Ở cửa sổ 2 (`thanh_vien`): đọc URL và màn hình']),
    { 10: '- ND1 «Đã kết thúc», giờ kết thúc ND1 = giờ bước 9 (lệch ≤ 1 phút)\n- [ASSUMPTION — error guessing] ND2 bắt đầu được sau khi ND1 kết thúc: ghi ND2 hiện nút «Bắt đầu» hay chữ «Chưa diễn ra»; không chấm ở case này (nơi chấm: HKG_DHP_26 bước 7)', 11: '`thanh_vien` vẫn ở phòng (URL có `&join=1`), không bị đẩy ra; ' + SC3_CHAY }, 'State transition'),
  k('HKG_DHP_26', 'Kết thúc nội dung cuối (ND2) → phiên KHÔNG tự kết thúc', P.concat([PRE_CB, PRE_BD]), TD('DHP_26', ND),
    CHAY('DHP_26', ND2_NAY).concat([DH + ' → ND1 «Bắt đầu» → ND1 «Kết thúc»', 'ND2 «Bắt đầu»', 'ND2 «Kết thúc»', 'Đọc badge phiên và panel Điều hành', 'Nhấn F5, đọc lại badge']),
    { 7: 'ND2 bắt đầu được (nút đổi thành «Kết thúc»); không có nút / không bắt đầu được → case Blocked, gắn Q-HKG-102, không Failed', 8: 'ND2 «Đã kết thúc»', 9: 'Badge vẫn «Đang diễn ra»; còn nút «Kết thúc phiên họp» (DHPH_37); phiên tự kết thúc → Failed', 10: 'Vẫn «Đang diễn ra»; ' + SC3_CHAY }, 'Business rule'),
  k('HKG_DHP_27', 'Bắt đầu ND2 khi ND1 đang diễn ra — ghi nhận', P.concat([PRE_CB, PRE_BD]), TD('DHP_27', ND),
    CHAY('DHP_27', ND2_NAY).concat([DH + ' → ND1 «Bắt đầu»', 'Đọc dòng ND2: có nút «Bắt đầu» không; có thì bấm', 'Đọc trạng thái ND1, ND2 và panel Diễn biến']),
    { 8: GHI('Q-HKG-102', 'có cho hai nội dung cùng diễn ra; ND1 có tự kết thúc khi bắt đầu ND2') + '; ghi nút ở bước 7 và trạng thái ở bước 8; ' + SC3_CHAY }, 'State transition'),
  k('HKG_DHP_28', '[Spec UI cũ] Không bấm Kết thúc nội dung cuối → tới giờ kết thúc cấu hình, phiên và nội dung tự kết thúc', P.concat([PRE_CB, PRE_BD]), TD('DHP_28', ' · phiên ngắn bắt đầu = hiện tại + 10 phút, kết thúc = hiện tại + 25 phút · ND1 `ND1 QA` phủ cả phiên'),
    [PHONG_TRONG].concat(CB_NGAY('DHP_28', NGAN, ', tab Nội dung: ND1 = `ND1 QA` hôm nay từ Giờ bắt đầu phiên đến Giờ kết thúc phiên'), [BATDAU('DHP_28'), DH + ' → ND1 «Bắt đầu» (không bấm Kết thúc)', 'Chờ tới Giờ kết thúc phiên + 2 phút, không bấm gì', 'Nhấn F5, đọc trạng thái phiên, trạng thái và giờ kết thúc ND1, panel Diễn biến']),
    { 8: '[Spec UI cũ] Theo DHPH_27 mục 2 và DHPH_38: phiên tự kết thúc — badge kết thúc (nhãn theo HKG_DHP_16 / Q-HKG-98), không còn «Chỉnh sửa thời gian», có diễn biến «Kết thúc phiên họp»; ND1 «Đã kết thúc», giờ kết thúc ND1 = giờ kết thúc phiên (lệch ≤ 1 phút; ' + L7 + '). Phiên không tự kết thúc → «Spec mismatch», chép nguyên văn, Blocked, gắn Q-HKG-95, không kết luận bug. Riêng trường hợp phiên đã kết thúc mà ND1 vẫn đang diễn ra → Failed (DHPH_26: mọi nội dung «Đã kết thúc» khi phiên kết thúc); ' + SAN + '; ' + SC3_CHAY }, 'Business rule'),

  // ───────── UC-04 Chỉnh sửa thời gian phiên ─────────
  k('HKG_DHP_29', 'Mở «Chỉnh sửa thời gian» khi phiên Đang diễn ra → ô Ngày / Giờ kết thúc hiện giá trị hiện tại', P.concat([PRE_CB, PRE_BD, '- Case gốc của control «Chỉnh sửa thời gian»: Observed chỉ thấy biểu tượng bánh răng ở panel Điều hành. Không tìm thấy control → Blocked (Q-HKG-113), không Failed']), TD('DHP_29'),
    CHAY('DHP_29').concat([GHI_GIO, TG, 'Đọc popup']),
    { 7: PENDING('Q-HKG-113', 'vị trí và nhãn control «Chỉnh sửa thời gian» (Observed: biểu tượng bánh răng)') + '; bấm được, mở popup', 8: '- Ô Ngày kết thúc = hôm nay, dạng dd/mm/yyyy\n- Ô Giờ kết thúc = giờ kết thúc ghi ở bước 6, dạng HH:MM\n- Có nút V (lưu) và X (DHPH_29, DHPH_34); ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_30', 'Gia hạn +30 phút không trùng phiên khác → lưu ngay không cần duyệt, giờ mới ở mọi màn, thông báo «Thời gian kết thúc mới là …»', P.concat([PRE_CB, PRE_BD, Q113_TG, PRE_TV, '- Ở bước 1 kiểm phòng trống tới giờ hiện tại + 3 giờ (phần gia hạn không được chạm phiên khác cùng phòng); có phiên khác → đổi phòng như hướng dẫn bước 1', '- Chạy sau HKG_DHP_32 (để biết `quan_ly` có nhận yêu cầu duyệt thêm giờ không)']), TD('DHP_30'),
    PHONG_TV('DHP_30').concat(['Ở cửa sổ 2 (`thanh_vien`): ghi số trên chuông', TG + ' → Giờ kết thúc = giờ kết thúc hiện tại + 30 phút → bấm V', 'Ở cửa sổ chính đọc thông báo, giờ kết thúc ở header, badge', 'Ở cửa sổ 2: không F5, đọc giờ kết thúc ở header; mở chuông', 'Ở cửa sổ 2: bấm Rời phòng → màn chờ, mục Thông tin, đọc Thời gian kết thúc', 'Ở cửa sổ 2: đăng xuất, đăng nhập `quan_ly`, mở chuông']),
    { 9: 'Lưu ngay, popup đóng, không hỏi duyệt', 10: '- Thông báo «Phiên họp ' + TIEU('DHP_30') + ': Thời gian kết thúc mới là <giờ mới>» (DHPH_29 — chữ chưa quan sát, lệch thì chép nguyên văn)\n- Header hiện giờ kết thúc mới, không có «(Đang chờ duyệt)»\n- Badge «Đang diễn ra»', 11: 'Header của `thanh_vien` hiện giờ mới; `thanh_vien` không bị đẩy khỏi phòng; ghi có thông báo trên chuông không', 12: 'Thời gian kết thúc = giờ mới (' + L7 + ')', 13: 'Chỉ chấm khi HKG_DHP_32 bước 11 cho thấy `quan_ly` nhận được yêu cầu duyệt thêm giờ: khi đó `quan_ly` KHÔNG có yêu cầu cho phiên này (DHPH_29) → Pass, có → Failed. HKG_DHP_32 chưa chạy hoặc `quan_ly` không nhận → riêng vế này Blocked (R-59, Q-HKG-116), các vế khác vẫn chấm; ' + SC3_CHAY }, 'Happy path'),
  k('HKG_DHP_31', 'Sửa giờ kết thúc rồi bấm X → giữ giờ kết thúc cũ', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_31'),
    CHAY('DHP_31').concat([GHI_GIO, TG + ' → Giờ kết thúc = giờ kết thúc hiện tại + 30 phút → bấm X (không bấm V)', 'Đọc header; mở lại popup Chỉnh sửa thời gian, đọc ô Giờ kết thúc']),
    { 8: 'Header vẫn giờ ở bước 6; ô Giờ kết thúc hiện giờ cũ (DHPH_34); ' + SC3_CHAY }, 'Negative'),
  k('HKG_DHP_32', 'Gia hạn trùng phiên B cùng phòng → cảnh báo trùng, «(Đang chờ duyệt)», người duyệt nhận yêu cầu', P.concat([PRE_CB, PRE_BD, Q113_TG, PRE_AB, PRE_TV]), TD('DHP_32', ' · phiên A ' + TIEU('DHP_32') + ' Công bố hôm nay · phiên B ' + TIEU('DHP_32', ' B') + ' Công bố, cùng phòng, bắt đầu đúng giờ kết thúc phiên A, dài 1 giờ'),
    AB('DHP_32').concat([TG + ' → Giờ kết thúc = giờ kết thúc hiện tại + 30 phút (chồng lên phiên B) → bấm V, đọc thông báo', 'Đọc header và badge phiên A', 'Ở cửa sổ 2 (ẩn danh) đăng nhập `quan_ly`, mở chuông → mở Phiên họp, tìm ' + TIEU('DHP_32') + ', đọc cột Trạng thái']),
    { 9: 'Cảnh báo «Thời gian của phiên họp trùng với phiên họp khác» (DHPH_30 — chữ chưa quan sát, lệch thì chép nguyên văn); không báo trùng mà lưu thẳng giờ mới → Failed', 10: 'Header hiện «<giờ bắt đầu> - <giờ kết thúc mới> <ngày> (Đang chờ duyệt)»; badge «Đang diễn ra»', 11: PENDING('Q-HKG-116 · Q-HKG-101', 'ai nhận yêu cầu duyệt thêm giờ (spec DHPH_30: QLLDV nhận «[Yêu cầu duyệt] Phiên họp ' + TIEU('DHP_32') + ': Đề xuất đổi thời gian kết thúc thành <giờ mới>…»; trạng thái ở màn người duyệt «Đang diễn ra / Cần thêm giờ» (DHPH_30)') + '; ' + DON_AB('DHP_32') }, 'Business rule'),
  k('HKG_DHP_33', 'Người có quyền Duyệt Đồng ý thêm giờ → phiên lấy giờ kết thúc mới, người dự nhận thông báo', P.concat([PRE_CB, PRE_BD, Q113_TG, PRE_AB, PRE_TV]), TD('DHP_33', ' · phiên A ' + TIEU('DHP_33') + ' · phiên B ' + TIEU('DHP_33', ' B') + ' cùng phòng, nối ngay sau A'),
    AB('DHP_33').concat([TG + ' → Giờ kết thúc = giờ kết thúc hiện tại + 30 phút (chồng lên phiên B) → bấm V', 'Ở cửa sổ 2 (ẩn danh) đăng nhập `quan_ly` → mở chuông → mở yêu cầu duyệt thêm giờ của ' + TIEU('DHP_33') + ' → «Đồng ý»', 'Ở cửa sổ chính (`chu_tri`): đọc header phiên A, rồi F5 đọc lại', 'Ở cửa sổ 2: đăng xuất, đăng nhập `thanh_vien`, mở chuông']),
    { 10: PENDING('Q-HKG-116', 'người duyệt và màn duyệt (D-24: người có quyền Duyệt phiên họp)') + '; không tìm thấy chỗ duyệt → case Blocked (Q-HKG-116), không Failed', 11: 'Header hiện giờ kết thúc mới, hết «(Đang chờ duyệt)»; badge «Đang diễn ra» (DHPH_32)', 12: 'Có thông báo «Phiên họp ' + TIEU('DHP_33') + ': Thời gian kết thúc mới là <giờ mới>» (chữ lệch thì chép nguyên văn); ' + DON_AB('DHP_33') }, 'Business rule'),
  k('HKG_DHP_34', 'Người có quyền Duyệt Từ chối thêm giờ → giữ giờ kết thúc cũ, chủ trì nhận thông báo từ chối', P.concat([PRE_CB, PRE_BD, Q113_TG, PRE_AB, PRE_TV]), TD('DHP_34', ' · phiên A ' + TIEU('DHP_34') + ' · phiên B ' + TIEU('DHP_34', ' B') + ' cùng phòng, nối ngay sau A'),
    AB('DHP_34').concat([TG + ' → Giờ kết thúc = giờ kết thúc hiện tại + 30 phút (chồng lên phiên B) → bấm V', 'Ở cửa sổ 2 (ẩn danh) đăng nhập `quan_ly` → mở chuông → mở yêu cầu duyệt thêm giờ của ' + TIEU('DHP_34') + ' → «Từ chối»', 'Ở cửa sổ chính (`chu_tri`): F5, đọc header phiên A', 'Ở cửa sổ chính: mở chuông của `chu_tri`']),
    { 10: PENDING('Q-HKG-116', 'người duyệt và màn duyệt (D-24)') + '; không tìm thấy chỗ duyệt → case Blocked (Q-HKG-116), không Failed', 11: 'Header hiện giờ kết thúc cũ, hết «(Đang chờ duyệt)»; badge «Đang diễn ra» (DHPH_33)', 12: 'Có thông báo «Phiên họp ' + TIEU('DHP_34') + ': Đề xuất đổi thời gian kết thúc bị từ chối. Thời gian kết thúc giữ nguyên: <giờ cũ>» (chữ lệch thì chép nguyên văn); ' + DON_AB('DHP_34') }, 'Business rule'),
  k('HKG_DHP_35', 'Yêu cầu thêm giờ chưa được duyệt mà tới giờ kết thúc cũ — ghi nhận', P.concat([PRE_CB, PRE_BD, Q113_TG, PRE_AB]), TD('DHP_35', ' · phiên A ' + TIEU('DHP_35') + ' ngắn (bắt đầu = hiện tại + 10 phút, kết thúc = hiện tại + 25 phút) · phiên B ' + TIEU('DHP_35', ' B') + ' cùng phòng, nối ngay sau A'),
    AB('DHP_35', true).concat([TG + ' → Giờ kết thúc = giờ kết thúc hiện tại + 30 phút (chồng lên phiên B) → bấm V', 'Không ai duyệt; chờ tới Giờ kết thúc cũ của phiên A + 2 phút', 'Ở cửa sổ chính nhấn F5, đọc badge, giờ kết thúc ở header, panel Điều hành']),
    { 11: GHI('Q-HKG-116', 'tới giờ kết thúc cũ mà chưa duyệt thì phiên kết thúc hay chạy tiếp (spec DHPH_31: khi kết thúc, giờ hiển thị theo giờ cấu hình trước đó, không còn «cần thêm giờ»)') + '; ' + DON_AB('DHP_35') }, 'Business rule'),
  k('HKG_DHP_36', 'Giờ kết thúc để trống → báo lỗi, không lưu', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_36', ' · Giờ kết thúc = (trống)'),
    CHAY('DHP_36').concat([GHI_GIO, TG + ' → xóa trống ô Giờ kết thúc → bấm V', DONG_DOC]),
    { 7: PENDING('Q-HKG-107', 'chữ lỗi (spec DHPH_13 «Trường giờ kết thúc không được để trống»)') + '; có báo lỗi tại ô Giờ kết thúc, popup không đóng, không lưu', 8: 'Giờ kết thúc ở header = giờ ở bước 6; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_37', 'Giờ kết thúc `25:00` (giờ ngoài 00–23) → báo giờ không hợp lệ', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_37', ' · Giờ kết thúc = `25:00`'),
    CHAY('DHP_37').concat([GHI_GIO, NHAP_GIO('25:00'), DONG_DOC]),
    { 7: SAI('DHPH_14 «Giờ không hợp lệ, chỉ cho phép từ 00 đến 23.»'), 8: 'Giờ kết thúc = giờ ở bước 6; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_38', 'Giờ kết thúc `10:60` (phút ngoài 00–59) → báo phút không hợp lệ', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_38', ' · Giờ kết thúc = `10:60`'),
    CHAY('DHP_38').concat([GHI_GIO, NHAP_GIO('10:60'), DONG_DOC]),
    { 7: SAI('DHPH_14 «Phút không hợp lệ, chỉ cho phép từ 00 đến 59»'), 8: 'Giờ kết thúc = giờ ở bước 6; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_39', 'Giờ kết thúc `11:0` (thiếu chữ số phút) → báo sai định dạng HH:MM', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_39', ' · Giờ kết thúc = `11:0`'),
    CHAY('DHP_39').concat([GHI_GIO, NHAP_GIO('11:0'), DONG_DOC]),
    { 7: SAI('DHPH_15 «Định giạng thời gian không đúng, phải là HH:MM.»'), 8: 'Giờ kết thúc = giờ ở bước 6; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_40', 'Giờ kết thúc = đúng giờ bắt đầu phiên (biên) → báo «Giờ kết thúc phải lớn hơn giờ bắt đầu»', P.concat([PRE_CB, PRE_BD, Q113_TG, PRE_48]), TD('DHP_40', ' · BVA quan hệ DHPH_16: Giờ kết thúc = Giờ bắt đầu phiên (biên, không hợp lệ) · Ngày kết thúc = hôm nay'),
    CHAY('DHP_40').concat([GHI_GIO + ' (giờ bắt đầu = lúc bấm Bắt đầu — DHPH_22)', TG + ' → Ngày kết thúc = hôm nay, Giờ kết thúc = đúng giờ bắt đầu ghi ở bước 6 → bấm V', DONG_DOC]),
    { 7: CHAM_BD, 8: 'Giờ kết thúc = giờ ở bước 6; ' + SC3_CHAY }, 'Boundary'),
  k('HKG_DHP_41', 'Giờ kết thúc = giờ bắt đầu phiên − 1 phút → báo lỗi', P.concat([PRE_CB, PRE_BD, Q113_TG, PRE_48]), TD('DHP_41', ' · BVA quan hệ DHPH_16: Giờ kết thúc = Giờ bắt đầu phiên − 1 phút (ngay dưới biên) · Ngày kết thúc = hôm nay'),
    CHAY('DHP_41').concat([GHI_GIO + ' (giờ bắt đầu = lúc bấm Bắt đầu — DHPH_22)', TG + ' → Ngày kết thúc = hôm nay, Giờ kết thúc = giờ bắt đầu ghi ở bước 6 − 1 phút → bấm V', DONG_DOC]),
    { 7: CHAM_BD, 8: 'Giờ kết thúc = giờ ở bước 6; ' + SC3_CHAY }, 'Boundary'),
  k('HKG_DHP_42', 'Giờ kết thúc = giờ bắt đầu phiên + 1 phút (biên hợp lệ) → không báo lỗi giờ bắt đầu, lưu được', P.concat([PRE_CB, PRE_BD, Q113_TG, '- Đọc kết quả HKG_DHP_48 trước: giờ bắt đầu + 1 phút đã qua so với hiện tại; nếu hệ chặn giờ kết thúc nhỏ hơn thời điểm hiện tại thì case này Blocked (gắn HKG_DHP_48, Q-HKG-124), không Failed']), TD('DHP_42', ' · BVA quan hệ DHPH_16 · DHPH_17: Giờ kết thúc = Giờ bắt đầu phiên + 1 phút (ngay trên biên, hợp lệ) · Ngày kết thúc = hôm nay'),
    CHAY('DHP_42').concat([GHI_GIO + ' (giờ bắt đầu = lúc bấm Bắt đầu — DHPH_22)', TG + ' → Ngày kết thúc = hôm nay, Giờ kết thúc = giờ bắt đầu ghi ở bước 6 + 1 phút → bấm V', 'Đọc thông báo và giờ kết thúc ở header']),
    { 7: 'Không báo «Giờ kết thúc phải lớn hơn giờ bắt đầu» (DHPH_17: giá trị hợp lệ không hiện lỗi); báo lỗi đó → Failed; báo lỗi «nhỏ hơn hiện tại» → Blocked theo tiên quyết', 8: 'Lưu được: header giờ kết thúc = giờ bắt đầu + 1 phút; ' + SC3_CHAY + ' (phiên có thể đã tự kết thúc vì giờ kết thúc mới đã qua — SC_CHAY vẫn áp)' }, 'Boundary'),
  k('HKG_DHP_43', 'Gõ chữ `abcd` vào ô Giờ kết thúc → báo lỗi định dạng', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_43', ' · Giờ kết thúc = `abcd`'),
    CHAY('DHP_43').concat([GHI_GIO, NHAP_GIO('abcd'), DONG_DOC]),
    { 7: SAI('DHPH_19 «Giá trị không hợp lệ, phải nhập giờ theo định dạng HH:MM»'), 8: 'Giờ kết thúc = giờ ở bước 6; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_44', 'Giờ kết thúc 00:00 — cùng ngày (DHPH_21) và qua ngày (DHPH_20)', P.concat([PRE_CB, PRE_BD, Q113_TG, '- Ở bước 1 kiểm phòng trống tới hết ngày hôm nay']), TD('DHP_44', ' · lần 1: Ngày kết thúc = hôm nay, Giờ kết thúc = `00:00` · lần 2: Ngày kết thúc = ngày mai, Giờ kết thúc = `00:00`'),
    CHAY('DHP_44').concat([GHI_GIO, TG + ' → giữ Ngày kết thúc = hôm nay, Giờ kết thúc = `00:00` → bấm V', DONG_DOC, TG + ' → Ngày kết thúc = ngày mai, Giờ kết thúc = `00:00` → bấm V', 'Đọc thông báo và ngày / giờ kết thúc ở header']),
    { 7: 'Không được lưu thành 00:00 hôm nay (trước giờ bắt đầu — DHPH_16): báo lỗi (DHPH_21 «Giờ kết thúc không được nhỏ hơn giờ bắt đầu trong cùng ngày», chữ lệch thì chép nguyên văn) hoặc tự hiểu là 00:00 ngày mai (DHPH_20) — ' + PENDING('Q-HKG-125', 'hệ áp cách nào') + '; header hiện 00:00 hôm nay → Failed', 8: 'Bước 7 không lưu → header = giờ ở bước 6', 10: GN('00:00 ngày mai có được nhận') + '; báo trùng phiên khác → ghi lại (xem HKG_DHP_32); ' + SC3_CHAY }, 'Boundary'),
  k('HKG_DHP_45', 'Ngày kết thúc chọn trên lịch → lịch tự đóng, ô hiện dd/mm/yyyy', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_45', ' · chọn ngày mai trên lịch, không lưu'),
    CHAY('DHP_45').concat([GHI_GIO + '; ' + TG + ' → bấm icon lịch cạnh ô Ngày kết thúc', 'Đọc ngày đang được focus trên lịch', 'Chọn ngày mai', 'Đọc ô Ngày kết thúc', 'Bấm X (không lưu), đọc ngày / giờ kết thúc ở header']),
    { 7: 'Ngày đang có trong ô (hôm nay) được focus (DHPH_7)', 8: 'Hộp lịch tự đóng', 9: 'Ô hiện ngày mai dạng dd/mm/yyyy (DHPH_8)', 10: 'Ngày / giờ kết thúc ở header = giá trị ghi ở bước 6; ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_46', 'Ngày kết thúc gõ sai định dạng `2026/10/15` → báo lỗi, không xóa im lặng', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_46', ' · Ngày kết thúc = `2026/10/15` (YYYY/MM/DD — giữ nguyên chuỗi)'),
    CHAY('DHP_46').concat([GHI_GIO, TG + ' → xóa ô Ngày kết thúc, gõ `2026/10/15`, bấm ra ngoài ô', 'Bấm V', DONG_DOC]),
    { 7: 'Báo sai định dạng ngày, ô không bị xóa im lặng (DHPH_10 «Trường ngày tháng phải theo định dạng dd/mm/yyyy.» — chữ: chép nguyên văn, không chấm); ô tự xóa / tự đổi mà không báo → Failed (mục 20 #6)', 8: 'Không lưu', 9: 'Ngày / giờ kết thúc = bước 6; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_47', 'Ngày kết thúc không tồn tại `31/04/2027` → báo lỗi', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_47', ' · Ngày kết thúc = `31/04/2027` (tháng 4 không có ngày 31 — giữ nguyên chuỗi)'),
    CHAY('DHP_47').concat([GHI_GIO, TG + ' → xóa ô Ngày kết thúc, gõ `31/04/2027`, bấm ra ngoài ô', 'Bấm V', DONG_DOC]),
    { 7: 'Báo ngày không tồn tại (DHPH_11 «Ngày tháng không tồn tại» — chữ: chép nguyên văn, không chấm); tự đổi sang 01/05/2027 hoặc 30/04/2027 mà không báo → Failed', 8: 'Không lưu', 9: 'Ngày / giờ kết thúc = bước 6; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_48', 'Giảm giờ kết thúc nhỏ hơn thời điểm hiện tại (vẫn lớn hơn giờ bắt đầu) — ghi nhận', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_48', ' · Giờ kết thúc = giờ hiện tại − 2 phút (sau giờ bắt đầu ≥ 3 phút)'),
    CHAY('DHP_48').concat(['Chờ tới giờ bắt đầu phiên + 5 phút', GHI_GIO, TG + ' → Ngày kết thúc = hôm nay, Giờ kết thúc = giờ hiện tại − 2 phút → bấm V', 'Đọc thông báo, header, badge']),
    { 9: GHI('Q-HKG-124', 'giờ kết thúc nhỏ hơn thời điểm hiện tại: chặn kèm thông báo / nhận / phiên tự kết thúc') + '; ' + SC3_CHAY }, 'Negative'),

  // ───────── UC-05 Thành phần tham dự — điểm danh ─────────
  k('HKG_DHP_49', 'Mặc định panel Thành phần trong phòng (chu_tri): bộ đếm 4 trạng thái, «Trong thời gian điểm danh», ô tìm, Chọn theo nội dung, Danh sách đăng ký phát biểu, danh sách', P.concat([PRE_CB, PRE_BD]), TD('DHP_49'),
    CHAY('DHP_49').concat([PDD + ', đọc từ trên xuống', 'Đếm số dòng trong danh sách thành phần']),
    { 6: '- Tiêu đề «Thành phần tham dự»\n- Bộ đếm «Tổng · Đã điểm danh · Vắng mặt · Chưa điểm danh»\n- Chữ «Trong thời gian điểm danh»\n- Ô tìm (TPTD_4 «Tìm kiếm theo tên người dùng» — chữ lệch thì chép nguyên văn)\n- Ô «Chọn theo nội dung»\n- Mục «Danh sách đăng ký phát biểu»\n- Danh sách có «' + CT + '», «' + TK + '», «' + TV + '», «' + HT + '»\n- ' + PENDING('Q-HKG-113', 'nút «Kết thúc điểm danh», «Thêm thành phần tham dự», «Sơ đồ chỗ ngồi» (TPTD_4) có hay không'), 7: 'Số dòng = số trên «Tổng»; ' + SC3_CHAY }, 'Happy path'),
  k('HKG_DHP_50', 'thanh_vien tự điểm danh → «Đã điểm danh», bộ đếm tăng, icon điểm danh mờ', P.concat([PRE_CB, PRE_BD, PRE_TV, '- Case gốc của nút Điểm danh / Báo vắng: Observed 2 nút bàn tay ở panel Thành phần chưa rõ nghĩa. Không xác định được nút điểm danh → Blocked (Q-HKG-113), không Failed']), TD('DHP_50'),
    PHONG_TV('DHP_50').concat(['Ở cửa sổ 2 (`thanh_vien`): mở panel Điểm danh / Thành phần tham dự, ghi bộ đếm và trạng thái dòng «' + TV + '»', 'Ở cửa sổ 2: rê chuột lên 2 nút bàn tay ở dòng của mình, ghi tooltip', 'Ở cửa sổ 2: bấm nút Điểm danh', 'Ở cửa sổ 2: đọc dòng của mình, bộ đếm, icon Điểm danh', PDD + ', đọc dòng «' + TV + '» và bộ đếm']),
    { 8: 'Dòng ở «Chưa điểm danh»; đã «Đã điểm danh» sẵn → case Blocked (R-59: nguồn phải chưa điểm danh)', 9: PENDING('Q-HKG-113', 'nghĩa 2 nút bàn tay (TPTD_6: nút Điểm danh, nút Báo vắng)'), 11: '- Dòng «' + TV + '» «Đã điểm danh»\n- «Đã điểm danh» +1, «Chưa điểm danh» −1 so với bước 8\n- Icon Điểm danh bị làm mờ (TPTD_102)', 12: '`chu_tri` thấy cùng trạng thái và bộ đếm như bước 11; ' + SC3_CHAY }, 'Happy path'),
  k('HKG_DHP_51', 'chu_tri điểm danh hộ thanh_vien → dòng thanh_vien «Đã điểm danh»', P.concat([PRE_CB, PRE_BD, Q113_DD]), TD('DHP_51'),
    CHAY('DHP_51').concat([PDD + ', ghi bộ đếm và trạng thái dòng «' + TV + '»', 'Mở DevTools → Network (Preserve log)', 'Ở dòng «' + TV + '» bấm nút Điểm danh', 'Đọc dòng, bộ đếm và mã HTTP request điểm danh hộ']),
    { 6: 'Dòng «Chưa điểm danh» (R-59)', 9: '«' + TV + '» «Đã điểm danh»; «Đã điểm danh» +1, «Chưa điểm danh» −1 (TPTD_102). Nút không chạy / không đổi trạng thái / HTTP 4xx → Failed (L-125/#8536); ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_52', 'thanh_vien báo vắng trong phòng kèm lý do → «Vắng mặt», chủ trì thấy lý do', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_DD]), TD('DHP_52', ' · lý do ' + LYDO('DHP_52')),
    PHONG_TV('DHP_52').concat([BVP(LYDO('DHP_52')), LUU2, 'Ở cửa sổ 2: đọc dòng của mình và bộ đếm', PDD + ', đọc dòng «' + TV + '» (rê chuột / mở chi tiết để xem lý do)']),
    { 10: '«Vắng mặt»; «Vắng mặt» +1 (TPTD_103)', 11: '`chu_tri` thấy «Vắng mặt» và lý do ' + LYDO('DHP_52') + '; ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_53', 'Báo vắng trong phòng: nhập lý do rồi bấm X đỏ (Hủy) → trạng thái không đổi', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_DD]), TD('DHP_53', ' · lý do ' + LYDO('DHP_53') + ' (không lưu)'),
    PHONG_TV('DHP_53').concat(['Ở cửa sổ 2 (`thanh_vien`): mở panel Điểm danh, ghi trạng thái dòng của mình và bộ đếm', BVP(LYDO('DHP_53')), 'Ở cửa sổ 2: bấm X đỏ (Hủy)', 'Ở cửa sổ 2: đọc dòng của mình và bộ đếm']),
    { 11: 'Trạng thái như bước 8, bộ đếm không đổi (TPTD_104); ' + SC3_CHAY }, 'Negative'),
  k('HKG_DHP_54', 'Lý do vắng trong phòng để trống → báo bắt buộc, không lưu', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_DD]), TD('DHP_54', ' · lý do = (trống)'),
    PHONG_TV('DHP_54').concat(['Ở cửa sổ 2 (`thanh_vien`): mở panel Điểm danh → ở dòng «' + TV + '» bấm nút Báo vắng → để trống ô lý do', LUU2, 'Ở cửa sổ 2: đọc dòng của mình và bộ đếm']),
    { 9: PENDING('Q-HKG-107', 'chữ lỗi (spec TPTD_33 «Lý do vắng mặt không được để trống»)') + '; có báo lỗi bắt buộc, không lưu (TPTD_32)', 10: 'Không chuyển «Vắng mặt», bộ đếm «Vắng mặt» không đổi; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_55', 'Lý do vắng trong phòng toàn khoảng trắng → như để trống', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_DD]), TD('DHP_55', ' · lý do = 5 dấu cách'),
    PHONG_TV('DHP_55').concat([BVP('5 dấu cách'), LUU2, 'Ở cửa sổ 2: đọc dòng của mình và bộ đếm']),
    { 9: 'Báo lỗi bắt buộc như HKG_DHP_54 (chữ: case gốc HKG_DHP_54), không lưu (TPTD_33)', 10: 'Không chuyển «Vắng mặt»; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_56', 'Lý do vắng trong phòng có thẻ HTML `</table><b>vắng</b>` → hiển thị dạng text', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_DD]), TD('DHP_56', ' · lý do `QA-AUTOTEST DHP_56 <RUN_ID> </table><b>vắng</b>`'),
    PHONG_TV('DHP_56').concat([BVP('`QA-AUTOTEST DHP_56 <RUN_ID> </table><b>vắng</b>`'), LUU2, PDD + ', mở chi tiết lý do của «' + TV + '»']),
    { 9: '«Vắng mặt»', 10: 'Lý do hiện nguyên văn kể cả `</table><b>vắng</b>`, chữ «vắng» không in đậm, panel không vỡ bảng (TPTD_38); ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_57', 'Lý do vắng trong phòng có khoảng trắng đầu / cuối → tự cắt', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_DD]), TD('DHP_57', ' · lý do = 3 dấu cách + `QA-AUTOTEST DHP_57 <RUN_ID> vắng` + 3 dấu cách'),
    PHONG_TV('DHP_57').concat([BVP('3 dấu cách + `QA-AUTOTEST DHP_57 <RUN_ID> vắng` + 3 dấu cách'), LUU2, PDD + ', mở chi tiết lý do của «' + TV + '» → Inspect phần tử hiển thị lý do, đọc textContent']),
    { 10: 'Lý do = `QA-AUTOTEST DHP_57 <RUN_ID> vắng`, không có khoảng trắng đầu / cuối (TPTD_39); ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_58', 'Lý do vắng trong phòng 5.000 ký tự — ghi nhận', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_DD]), TD('DHP_58', ' · lý do = `QA-AUTOTEST DHP_58 <RUN_ID> ` + `A` lặp đủ 5.000 ký tự (sinh trong Console: `\'QA-AUTOTEST DHP_58 <RUN_ID> \'.padEnd(5000, \'A\')`) — mẫu dài, không phải ngưỡng'),
    PHONG_TV('DHP_58').concat([BVP('chuỗi 5.000 ký tự ở Test Data (dán)'), LUU2, PDD + ', mở chi tiết lý do của «' + TV + '», copy lý do, đo độ dài bằng Console `.length`']),
    { 10: GHI('Q-HKG-117', 'độ dài tối đa lý do vắng trong phòng (spec TPTD_37 «không giới hạn»): lưu đủ 5.000 / cắt / báo lỗi') + '; ghi số ký tự lưu được; ' + SC3_CHAY }, 'Boundary'),
  k('HKG_DHP_59', 'chu_tri báo vắng hộ thanh_vien kèm lý do → «Vắng mặt»', P.concat([PRE_CB, PRE_BD, Q113_DD]), TD('DHP_59', ' · lý do ' + LYDO('DHP_59')),
    CHAY('DHP_59').concat([PDD + ' → ở dòng «' + TV + '» bấm nút Báo vắng → lý do ' + LYDO('DHP_59'), 'Bấm tích xanh (Lưu); quan sát Network', 'Đọc dòng và bộ đếm']),
    { 8: '«' + TV + '» «Vắng mặt», hiện lý do; «Vắng mặt» +1 (TPTD_103). Nút không chạy / HTTP 4xx → Failed (L-125/#8536); ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_60', 'Kết thúc điểm danh → «Kết thúc thời gian điểm danh», ẩn nút điểm danh / báo vắng ở người dự; API không 403', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_DD, Q113_KTDD, '- Không tìm thấy «Kết thúc điểm danh» → Blocked (Q-HKG-113), không Failed']), TD('DHP_60'),
    PHONG_TV('DHP_60').concat(['Ở cửa sổ 2 (`thanh_vien`): mở panel Điểm danh, đọc nút Điểm danh / Báo vắng ở dòng của mình', 'Ở cửa sổ chính: DevTools → Network (Preserve log)', PDD + ' → tìm và bấm «Kết thúc điểm danh»', 'Đọc mã HTTP request kết thúc điểm danh + chữ trạng thái điểm danh của panel', 'Ở cửa sổ 2: không F5, đọc lại dòng của mình; rồi F5, mở lại panel, đọc lại']),
    { 8: 'Có nút Điểm danh và Báo vắng — đối chứng (R-59)', 10: 'HTTP **2xx** (không 403 — L-127/#8539); «Kết thúc thời gian điểm danh» thay «Trong thời gian điểm danh» (TPTD_62). 403 / không đổi trạng thái → Failed', 11: 'Nút Điểm danh và Báo vắng bị ẩn ở màn `thanh_vien` (TPTD_62); còn → Failed; ' + SC3_CHAY }, 'State transition'),
  k('HKG_DHP_61', 'Sau Kết thúc điểm danh: chủ trì không điểm danh hộ được', P.concat([PRE_CB, PRE_BD, Q113_DD, Q113_KTDD]), TD('DHP_61'),
    CHAY('DHP_61').concat([PDD + ' → bấm «Kết thúc điểm danh» → xác nhận', 'Ở dòng «' + TV + '» (hoặc Hỗ trợ) tìm nút Điểm danh hộ; còn thì thử bấm', 'Đọc dòng và bộ đếm']),
    { 8: 'Sau Kết thúc điểm danh: nút điểm danh hộ ẩn/disable hoặc thao tác bị chặn — không đổi trạng thái (D-94). Còn bấm được và cập nhật (vd «Đã điểm danh») → Failed (L-212/#9007); ' + SC3_CHAY }, 'Business rule'),
  k('HKG_DHP_62', 'Lọc «Tổng» → đủ danh sách, số dòng = số Tổng, nút có nền nhạt', P.concat([PRE_CB, PRE_BD, Q113_DD, PRE_3TT]), TD('DHP_62', ' · Thành viên Đã điểm danh, Hỗ trợ Vắng mặt (lý do ' + LYDO('DHP_62') + '), Thư ký Chưa điểm danh'),
    CHAY('DHP_62').concat([DD_HO(TV), BV_HO(HT, LYDO('DHP_62')), 'Bấm nút lọc «Đã điểm danh»', 'Bấm nút lọc «Tổng»', 'Đếm số dòng']),
    { 9: 'Nút «Tổng» có nền nhạt cùng màu chữ (đang chọn); danh sách hiện lại đủ, có «' + TV + '», «' + HT + '», «' + TK + '»', 10: 'Số dòng = số trên «Tổng» (TPTD_75); ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_63', 'Lọc «Đã điểm danh» → chỉ người đã điểm danh', P.concat([PRE_CB, PRE_BD, Q113_DD, PRE_3TT]), TD('DHP_63', ' · Thành viên Đã điểm danh, Hỗ trợ Vắng mặt, Thư ký Chưa điểm danh'),
    CHAY('DHP_63').concat([DD_HO(TV), BV_HO(HT, LYDO('DHP_63')), 'Bấm nút lọc «Đã điểm danh»', 'Đếm số dòng']),
    { 8: 'Có «' + TV + '»; không có «' + HT + '», «' + TK + '»; nút có nền nhạt', 9: 'Số dòng = số trên «Đã điểm danh» (TPTD_76); ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_64', 'Lọc «Vắng mặt» → chỉ người vắng', P.concat([PRE_CB, PRE_BD, Q113_DD, PRE_3TT]), TD('DHP_64', ' · Thành viên Đã điểm danh, Hỗ trợ Vắng mặt, Thư ký Chưa điểm danh'),
    CHAY('DHP_64').concat([DD_HO(TV), BV_HO(HT, LYDO('DHP_64')), 'Bấm nút lọc «Vắng mặt»', 'Đếm số dòng']),
    { 8: 'Có «' + HT + '»; không có «' + TV + '», «' + TK + '»; nút có nền nhạt', 9: 'Số dòng = số trên «Vắng mặt» (TPTD_77); ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_65', 'Lọc «Chưa điểm danh» → chỉ người chưa điểm danh', P.concat([PRE_CB, PRE_BD, Q113_DD, PRE_3TT]), TD('DHP_65', ' · Thành viên Đã điểm danh, Hỗ trợ Vắng mặt, Thư ký Chưa điểm danh'),
    CHAY('DHP_65').concat([DD_HO(TV), BV_HO(HT, LYDO('DHP_65')), 'Bấm nút lọc «Chưa điểm danh»', 'Đếm số dòng']),
    { 8: 'Có «' + TK + '»; không có «' + TV + '», «' + HT + '»; nút có nền nhạt', 9: 'Số dòng = số trên «Chưa điểm danh» (TPTD_78); ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_66', 'Lọc «Vắng mặt» khi chưa ai báo vắng → «Không có giá trị hợp lệ»', P.concat([PRE_CB, PRE_BD]), TD('DHP_66', ' · không ai báo vắng'),
    CHAY('DHP_66').concat([PDD + ', đọc số trên «Vắng mặt» và số dòng', 'Bấm nút lọc «Vắng mặt»']),
    { 6: '«Vắng mặt» = 0, danh sách có dòng — nguồn không rỗng (R-59)', 7: 'Danh sách rỗng, hiện «Không có giá trị hợp lệ» (TPTD_79 — chữ chưa quan sát: chép nguyên văn, không chấm phần chữ, xem HKG_MC_63 / Q-HKG-107); ' + SC3_CHAY }, 'Negative'),
  k('HKG_DHP_67', 'Tìm thành phần `QA-AUTOTEST Thư ký` → đúng 1 dòng', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(' · từ khóa `QA-AUTOTEST Thư ký`'),
    [VAO_UI, TIM_TP('QA-AUTOTEST Thư ký')],
    UI_EXP({ 6: 'Đúng 1 dòng «' + TK + '» (TPTD_68); ' + KDON }), 'Positive'),
  k('HKG_DHP_68', 'Tìm thành phần `xyz123` (không có) → «Không có giá trị hợp lệ»', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(' · từ khóa `xyz123`'),
    [VAO_UI, PDD + ', đếm số dòng', TIM_TP('xyz123')],
    UI_EXP({ 6: 'Danh sách có dòng (R-59)', 7: 'Danh sách rỗng, hiện «Không có giá trị hợp lệ» (TPTD_69 — chữ lệch thì chép nguyên văn, không chấm phần chữ); ' + KDON }), 'Negative'),
  k('HKG_DHP_69', 'Tìm thành phần chữ HOA `QA-AUTOTEST THƯ KÝ` → không phân biệt hoa thường', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(' · từ khóa `QA-AUTOTEST THƯ KÝ`'),
    [VAO_UI, TIM_TP('QA-AUTOTEST THƯ KÝ')],
    UI_EXP({ 6: 'Đúng 1 dòng «' + TK + '» (TPTD_22); ' + KDON }), 'Positive'),
  k('HKG_DHP_70', 'Tìm thành phần có khoảng trắng đầu / cuối → tự cắt', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(' · từ khóa = 3 dấu cách + `QA-AUTOTEST Thư ký` + 3 dấu cách'),
    [VAO_UI, PDD + ' → ô tìm gõ 3 dấu cách + `QA-AUTOTEST Thư ký` + 3 dấu cách → Enter'],
    UI_EXP({ 6: 'Đúng 1 dòng «' + TK + '» (TPTD_24); ' + KDON }), 'Positive'),
  k('HKG_DHP_71', 'Tìm thành phần ký tự đặc biệt `!@#$%^&*()` → không lỗi', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(' · từ khóa `!@#$%^&*()`'),
    [VAO_UI, 'Mở DevTools → Network, tick Preserve log (R-17)', TIM_TP('!@#$%^&*()'), 'Đọc ô tìm, danh sách và Network'],
    UI_EXP({ 8: 'Ô hiện đúng `!@#$%^&*()`, không lỗi font; danh sách rỗng hiện thông báo không có kết quả; không request nào 5xx (TPTD_21); ' + KDON }), 'Negative'),
  k('HKG_DHP_72', 'Tìm thành phần có thẻ HTML `</table><b>Thư ký</b>` → không lỗi, hiển thị dạng text', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(' · từ khóa `</table><b>Thư ký</b>`'),
    [VAO_UI, 'Mở DevTools → Network, tick Preserve log (R-17)', TIM_TP('</table><b>Thư ký</b>'), 'Đọc ô tìm, panel và Network'],
    UI_EXP({ 8: 'Ô hiện nguyên chuỗi, không phần nào in đậm, panel không vỡ bảng; không request nào 5xx (TPTD_23); ' + KDON }), 'Negative'),
  k('HKG_DHP_73', 'Dán (Ctrl+V) từ khóa tìm thành phần → như gõ tay', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(' · từ khóa dán `QA-AUTOTEST Thư ký`'),
    [VAO_UI, 'Mở Notepad, gõ `QA-AUTOTEST Thư ký`, Ctrl+A, Ctrl+C', PDD + ' → bấm vào ô tìm, Ctrl+V → Enter'],
    UI_EXP({ 7: 'Ô nhận đúng chuỗi dán; đúng 1 dòng «' + TK + '» (TPTD_26); ' + KDON }), 'Positive'),
  k('HKG_DHP_74', 'Ô «Chọn theo nội dung» mặc định «Chọn tất cả», danh sách tên nội dung', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(),
    [VAO_UI, PDD + ' → bấm ô «Chọn theo nội dung», đọc giá trị mặc định và danh sách'],
    UI_EXP({ 6: 'Mặc định «Chọn tất cả»; danh sách gồm «ND1 QA», «ND2 QA» (TPTD_27–28); ' + KDON }), 'Positive'),
  k('HKG_DHP_75', 'Chọn theo nội dung «ND1 QA» → chỉ thành phần của ND1', P.concat([PRE_CB, PRE_BD, PRE_NDTP]), TD('DHP_75', ND + ' · ND1 gán Thành viên, ND2 gán Hỗ trợ'),
    CHAY('DHP_75', ND_TP).concat([PDD + ' → ô «Chọn theo nội dung» chọn «ND1 QA»', 'Đọc danh sách']),
    { 7: 'Có «' + TV + '»; không có «' + HT + '» (TPTD_82); ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_76', 'Chọn nhiều nội dung ND1 + ND2 → thành phần của cả hai nội dung', P.concat([PRE_CB, PRE_BD, PRE_NDTP]), TD('DHP_76', ND + ' · ND1 gán Thành viên, ND2 gán Hỗ trợ'),
    CHAY('DHP_76', ND_TP).concat([PDD + ' → ô «Chọn theo nội dung» chọn «ND1 QA», đọc danh sách', 'Mở lại ô, chọn thêm «ND2 QA», đọc danh sách']),
    { 6: 'Có «' + TV + '», không có «' + HT + '» — đối chứng', 7: 'Ô giữ cả 2 nội dung; có cả «' + TV + '» và «' + HT + '» (TPTD_30, TPTD_83); ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_77', 'Kết hợp nội dung ND1 + trạng thái Đã điểm danh + từ khóa `Thành viên` → chỉ thanh_vien', P.concat([PRE_CB, PRE_BD, PRE_NDTP, Q113_DD, '- Điểm danh hộ theo HKG_DHP_51; case đó Failed/Blocked → case này Blocked, không Failed']), TD('DHP_77', ND + ' · ND1 gán Thành viên + Thư ký + Chủ trì, ND2 gán Hỗ trợ · điểm danh hộ Thành viên, Hỗ trợ, Chủ trì; Thư ký Chưa điểm danh · từ khóa `Thành viên`'),
    CHAY('DHP_77', ND2_NAY + '; ở từng nội dung chọn thành phần: ND1 = «' + TV + '», «' + TK + '», «' + CT + '»; ND2 = «' + HT + '»').concat([DD_HO(TV), DD_HO(HT), DD_HO(CT), 'Ô «Chọn theo nội dung» chọn «ND1 QA»', 'Bấm nút lọc «Đã điểm danh», đọc danh sách', 'Ô tìm gõ `Thành viên` → Enter']),
    { 10: 'Có «' + TV + '», «' + CT + '»; không có «' + HT + '» (ND2), «' + TK + '» (chưa điểm danh) — đối chứng', 11: 'Chỉ còn «' + TV + '»: «' + CT + '» bị loại vì từ khóa, «' + TK + '» vì trạng thái, «' + HT + '» vì nội dung (TPTD_80–81, TPTD_84–85); ' + SC3_CHAY }, 'Combination'),
  k('HKG_DHP_78', 'F5 khi đang lọc theo từ khóa + nội dung + trạng thái → panel về mặc định', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(' · từ khóa `QA-AUTOTEST Thư ký`'),
    [VAO_UI, TIM_TP('QA-AUTOTEST Thư ký'), 'Ô «Chọn theo nội dung» chọn «ND1 QA»', 'Bấm nút lọc «Chưa điểm danh»', 'Nhấn F5, mở lại panel Điểm danh'],
    UI_EXP({ 9: 'Ô tìm trống, «Chọn theo nội dung» = «Chọn tất cả», lọc về «Tổng», danh sách đủ (TPTD_86); ' + KDON }), 'Positive'),

  // ───────── UC-06 Thêm / xóa thành phần trong phòng ─────────
  k('HKG_DHP_79', 'Thêm thành phần vào phiên: chọn Người tham dự nguoi_duyet_tl → Lưu → thông báo thành công, «Chưa điểm danh», người mới nhận thông báo và có lịch', P.concat([PRE_CB, PRE_BD, PRE_TV, '- Case gốc của nút «Thêm thành phần tham dự»: Observed chưa thấy trong phòng. Không tìm thấy control → Blocked (Q-HKG-113), không Failed', '- `nguoi_duyet_tl` không có trong thành phần phiên (D-22)']), TD('DHP_79', ' · thêm Người tham dự `nguoi_duyet_tl`'),
    CHAY('DHP_79').concat(['Ở cửa sổ 2 (ẩn danh) đăng nhập `nguoi_duyet_tl`: ghi số trên chuông; mở Lịch họp cá nhân hôm nay', THEM, 'Ô «Người tham dự» chọn `nguoi_duyet_tl` → bấm «Lưu»', 'Đọc danh sách thành phần và bộ đếm', 'Ở cửa sổ 2: tải lại, mở chuông, bấm thông báo mới', 'Ở cửa sổ 2: mở Lịch họp cá nhân hôm nay']),
    { 6: 'Không có phiên ' + TIEU('DHP_79') + ' trên lịch — đối chứng (R-59)', 7: PENDING('Q-HKG-113', 'vị trí nút «Thêm thành phần tham dự»') + '; mở popup thêm thành phần', 8: 'Thông báo «Thêm thành phần tham dự thành công» (TPTD_91 — chữ chưa quan sát, lệch thì chép nguyên văn); popup đóng', 9: 'Có dòng của `nguoi_duyet_tl` ở «Chưa điểm danh»; «Tổng» +1', 10: 'Có thông báo được thêm vào phiên ' + TIEU('DHP_79') + '; bấm vào chuyển tới màn chờ của phiên', 11: 'Có phiên ' + TIEU('DHP_79') + ' hôm nay (' + L7 + '); ' + SC3_CHAY }, 'Happy path'),
  k('HKG_DHP_80', 'Thêm thành phần vào nội dung ND1: ô Thư ký bị khóa → chọn nguoi_duyet_tl → Lưu → chỉ thuộc ND1', P.concat([PRE_CB, PRE_BD, Q113_THEM, '- `nguoi_duyet_tl` không có trong thành phần phiên (D-22)', '- Lọc «Chọn theo nội dung» theo HKG_DHP_75; HKG_DHP_75 Failed/Blocked → vế bước 12–13 Blocked, không Failed']), TD('DHP_80', ND + ' · thêm Người tham dự `nguoi_duyet_tl` vào ND1'),
    CHAY('DHP_80', ND2_NAY).concat([THEM, 'Đọc ô Thư ký (trước khi chọn nội dung)', 'Ô «Chọn nội dung» chọn «ND1 QA»', 'Đọc ô Thư ký', 'Ô «Người tham dự» chọn `nguoi_duyet_tl` → bấm «Lưu»', 'Đọc danh sách thành phần và «Tổng»', 'Ô «Chọn theo nội dung» chọn «ND1 QA», đọc danh sách', 'Ô «Chọn theo nội dung» bỏ «ND1 QA», chọn «ND2 QA», đọc danh sách']),
    { 7: 'Ô Thư ký chọn được — đối chứng (R-59)', 9: 'Ô Thư ký bị khóa, không mở danh sách được (TPTD_96)', 10: 'Thông báo thêm thành công (chữ: như HKG_DHP_79), popup đóng', 11: 'Có dòng `nguoi_duyet_tl` ở «Chưa điểm danh»; «Tổng» +1 (TPTD_96)', 12: 'Có `nguoi_duyet_tl`', 13: 'Không có `nguoi_duyet_tl`; ' + SC3_CHAY }, 'Happy path'),
  k('HKG_DHP_81', 'Popup thêm thành phần: chọn người rồi bấm Hủy → không thêm', P.concat([PRE_CB, PRE_BD, Q113_THEM]), TD('DHP_81', ' · chọn `nguoi_duyet_tl` rồi Hủy'),
    CHAY('DHP_81').concat([THEM, 'Ô «Người tham dự» chọn `nguoi_duyet_tl`', 'Bấm «Hủy»', 'Đọc danh sách thành phần và «Tổng»']),
    { 8: 'Popup đóng, về danh sách mặc định (TPTD_93)', 9: 'Không có `nguoi_duyet_tl`; «Tổng» không đổi; ' + SC3_CHAY }, 'Negative'),
  k('HKG_DHP_82', 'Popup thêm thành phần: chọn người rồi bấm X → không thêm', P.concat([PRE_CB, PRE_BD, Q113_THEM]), TD('DHP_82', ' · chọn `nguoi_duyet_tl` rồi X'),
    CHAY('DHP_82').concat([THEM, 'Ô «Người tham dự» chọn `nguoi_duyet_tl`', 'Bấm X của popup', 'Đọc danh sách thành phần và «Tổng»']),
    { 8: 'Popup đóng, về danh sách mặc định (TPTD_94)', 9: 'Không có `nguoi_duyet_tl`; «Tổng» không đổi; ' + SC3_CHAY }, 'Negative'),
  k('HKG_DHP_83', 'Popup thêm thành phần: chọn người rồi nhấn F5 → không thêm', P.concat([PRE_CB, PRE_BD, Q113_THEM]), TD('DHP_83', ' · chọn `nguoi_duyet_tl` rồi F5'),
    CHAY('DHP_83').concat([THEM, 'Ô «Người tham dự» chọn `nguoi_duyet_tl`', 'Nhấn F5', 'Mở lại panel Điểm danh, đọc danh sách và «Tổng»']),
    { 8: 'Popup đóng, vẫn ở phòng (TPTD_95)', 9: 'Không có `nguoi_duyet_tl`; «Tổng» không đổi; ' + SC3_CHAY }, 'Negative'),
  k('HKG_DHP_84', 'Popup thêm thành phần — ô «Chọn nội dung» mặc định trống, danh sách tên nội dung', P.concat([PRE_CB, PRE_BD, Q113_THEM]), TD('DHP_84', ND),
    CHAY('DHP_84', ND2_NAY).concat([THEM, 'Đọc ô «Chọn nội dung», bấm mở danh sách', 'Bấm «Hủy»']),
    { 7: 'Mặc định trống; danh sách gồm «ND1 QA», «ND2 QA» (TPTD_42–43)', 8: 'Popup đóng; ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_85', 'Popup thêm thành phần — ô «Chọn nội dung» chọn nhiều → chỉ giữ 1', P.concat([PRE_CB, PRE_BD, Q113_THEM]), TD('DHP_85', ND),
    CHAY('DHP_85', ND2_NAY).concat([THEM, 'Ô «Chọn nội dung» chọn «ND1 QA»', 'Mở lại ô, chọn thêm «ND2 QA»', 'Đọc ô «Chọn nội dung»', 'Bấm «Hủy»']),
    { 9: 'Ô chỉ giữ 1 nội dung, không giữ được cả 2 (TPTD_45); nội dung nào được giữ (ND2 thay ND1 hay giữ ND1, chặn chọn thêm) — ghi lại, không chấm', 10: 'Popup đóng; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_86', 'Popup thêm thành phần — ô Người tham dự chỉ liệt kê người chưa có trong phiên', P.concat([PRE_CB, PRE_BD, Q113_THEM]), TD('DHP_86', ' · trong phiên: chu_tri, thu_ky, thanh_vien, ho_tro · ngoài phiên: `nguoi_duyet_tl`'),
    CHAY('DHP_86').concat([THEM, 'Mở ô «Người tham dự», gõ `QA-AUTOTEST` vào ô tìm của danh sách (nếu có), đọc danh sách, rồi mở ô «Thư ký», đọc danh sách', 'Bấm «Hủy»']),
    { 7: '- Ô «Người tham dự»: không có «' + CT + '», «' + TK + '», «' + TV + '», «' + HT + '» (đã trong phiên); có `nguoi_duyet_tl` (TPTD_47, TPTD_51)\n- Ô «Thư ký»: không có 4 người đang trong phiên, có `nguoi_duyet_tl` (TPTD_47)', 8: 'Popup đóng; ' + SC3_CHAY }, 'Business rule'),
  k('HKG_DHP_87', 'Popup thêm thành phần — chọn nhiều người (nguoi_duyet_tl, quan_ly) → Lưu → thêm cả hai', P.concat([PRE_CB, PRE_BD, Q113_THEM]), TD('DHP_87', ' · thêm `nguoi_duyet_tl` và `quan_ly`'),
    CHAY('DHP_87').concat([THEM, 'Ô «Người tham dự» chọn `nguoi_duyet_tl` và `quan_ly`', 'Bấm «Lưu»', 'Đọc danh sách và «Tổng»']),
    { 8: 'Thông báo thêm thành công (chữ: như HKG_DHP_79), popup đóng', 9: 'Có cả hai người ở «Chưa điểm danh»; «Tổng» +2 (TPTD_53); ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_88', 'Phiên đã kết thúc → được thêm thành phần', P.concat([PRE_CB, PRE_BD, Q113_THEM]), TD('DHP_88', ' · thử thêm `nguoi_duyet_tl` sau khi kết thúc phiên'),
    CHAY('DHP_88').concat([KT_PHIEN, THEM, 'Ô «Người tham dự» chọn `nguoi_duyet_tl` → bấm «Lưu»', 'Đọc danh sách thành phần']),
    { 9: 'Được thêm thành phần sau Đã kết thúc (D-33 R-21 / D-09 / D-103): còn nút «Thêm thành phần», Lưu thành công, danh sách có `nguoi_duyet_tl`. Không thêm được → Failed; ' + SAN + '; ' + SC3_CHAY }, 'Business rule'),
  k('HKG_DHP_89', 'Xóa thành phần thanh_vien → hộp xác nhận → Đồng ý → thanh_vien bị đẩy khỏi phòng, mất phiên trên lịch; ho_tro không bị ảnh hưởng', P.concat([PRE_CB, PRE_BD, PRE_TV, PRE_TV3]), TD('DHP_89'),
    CB_NAY('DHP_89').concat([XN2('thanh_vien', 'DHP_89'), XN2('ho_tro', 'DHP_89', 'cửa sổ 3'), BATDAU('DHP_89'), VAO2('thanh_vien', 'DHP_89'), VAO2('ho_tro', 'DHP_89', 'cửa sổ 3'), PDD + ' → ở dòng «' + TV + '» bấm icon Xóa', 'Xác nhận hộp «Xóa thành phần tham dự» nêu đúng thành viên → bấm «Xóa»', 'Đọc danh sách thành phần và «Tổng»', 'Ở cửa sổ 2 (`thanh_vien`): đọc màn hình; mở Lịch họp cá nhân hôm nay', 'Ở cửa sổ 3 (`ho_tro`): đọc URL và màn hình']),
    { 11: 'Hộp xác nhận nêu «' + TV + '»; sau «Xóa» báo xóa thành công', 12: 'Không còn dòng «' + TV + '»; «Tổng» −1', 13: '`thanh_vien` bị đưa ra khỏi phòng và không thể tiếp tục truy cập phiên; Lịch họp cá nhân không còn phiên ' + TIEU('DHP_89') + ' (TPTD_105)', 14: '`ho_tro` vẫn ở phòng (URL có `&join=1`), không bị đẩy ra; ' + SC3_CHAY }, 'Happy path'),
  k('HKG_DHP_90', 'Chủ trì và thư ký không tự xóa được chính mình', P.concat([PRE_CB, PRE_BD, PRE_TV]), TD('DHP_90'),
    CB_NAY('DHP_90').concat([XN2('thu_ky', 'DHP_90'), BATDAU('DHP_90'), VAO2('thu_ky', 'DHP_90'), PDD + ', đọc icon Xóa ở dòng «' + TV + '» và dòng «' + CT + '»', 'Có icon Xóa ở dòng «' + CT + '» thì bấm → «Đồng ý»; không có thì ghi «không có»', 'Ở cửa sổ 2 (`thu_ky`): mở panel Điểm danh, đọc icon Xóa ở dòng «' + TK + '»; có thì bấm → «Đồng ý»']),
    { 8: 'Dòng «' + TV + '» có icon Xóa — đối chứng (R-59); dòng «' + CT + '» không có icon Xóa hoặc icon bị khóa', 9: 'Không xóa được: bị chặn / báo không tự xóa được; `chu_tri` vẫn trong danh sách và trong phòng', 10: '`thu_ky` không xóa được chính mình, vẫn trong danh sách và trong phòng (TPTD_105); ' + SC3_CHAY }, 'Business rule'),
  k('HKG_DHP_91', 'Xóa đơn vị «Phòng Công nghệ thông tin» → hộp «Bạn có chắc chắn muốn xóa: Phòng Công nghệ thông tin»', P.concat([PRE_CB, PRE_BD]), TD('DHP_91', ' · thêm đơn vị «Phòng Công nghệ thông tin»'),
    CHAY('DHP_91', DV).concat([PDD + ' → ở dòng đơn vị «Phòng Công nghệ thông tin» bấm icon Xóa', 'Đọc hộp xác nhận', 'Bấm «Đồng ý»', 'Đọc danh sách thành phần']),
    { 7: 'Hộp xác nhận «Bạn có chắc chắn muốn xóa: Phòng Công nghệ thông tin» (TPTD_106 — chữ chưa quan sát, lệch thì chép nguyên văn; phải nêu đúng tên đơn vị)', 9: 'Không còn dòng đơn vị «Phòng Công nghệ thông tin»; ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_92', 'Xóa thành phần: bấm Hủy ở hộp xác nhận → thành phần còn nguyên', P.concat([PRE_CB, PRE_BD]), TD('DHP_92'),
    CHAY('DHP_92').concat([PDD + ' → ở dòng «' + TV + '» bấm icon Xóa', 'Ở hộp xác nhận bấm «Hủy»', 'Đọc danh sách và «Tổng»']),
    { 8: '«' + TV + '» còn nguyên, «Tổng» không đổi; ' + SC3_CHAY }, 'Negative'),
  k('HKG_DHP_93', 'Thêm lại thành phần vừa xóa → thêm được, có lại lịch (lỗi khách #5504)', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_THEM]), TD('DHP_93', ' · xóa rồi thêm lại «' + TV + '»'),
    CHAY('DHP_93').concat([PDD + ' → ở dòng «' + TV + '» bấm icon Xóa → «Đồng ý»', 'Bấm «Thêm thành phần tham dự» → ô «Người tham dự» chọn «' + TV + '» → «Lưu»', 'Đọc danh sách', 'Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien`, mở Lịch họp cá nhân hôm nay']),
    { 6: '«' + TV + '» mất khỏi danh sách', 7: 'Thông báo thêm thành công (chữ: như HKG_DHP_79); báo lỗi / trùng → Failed (lỗi khách #5504 tái hiện)', 8: '«' + TV + '» có lại, ở «Chưa điểm danh»', 9: 'Có phiên ' + TIEU('DHP_93') + ' hôm nay; ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_94', 'thanh_vien trong phòng không có nút Thêm/Xóa và không có nút Điểm danh hộ / Báo vắng hộ trên dòng người khác', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_DD]), TD('DHP_94'),
    PHONG_TV('DHP_94').concat([PDD + ', ghi có nút «Thêm thành phần tham dự», icon Xóa, và nút Điểm danh / Báo vắng trên dòng «' + HT + '» / «' + TK + '»', 'Ở cửa sổ 2 (`thanh_vien`): mở panel Điểm danh / Thành phần, tìm nút Thêm, icon Xóa, và nút Điểm danh / Báo vắng trên **mọi dòng người khác** (không phải dòng của mình)']),
    { 8: '`chu_tri` có icon Xóa và nút Điểm danh/Báo vắng hộ trên dòng người khác — đối chứng (R-59). Nút Thêm: ghi có / không (Q-HKG-113)', 9: 'Không có icon Xóa; không có nút «Thêm thành phần tham dự» (TPTD_2); **không** có nút Điểm danh / Báo vắng để làm hộ trên dòng người khác (chỉ Chủ trì/Thư ký — L-126/#8537). Còn thấy nút hộ → Failed; ' + SC3_CHAY }, 'Permission'),

  // ───────── UC-07 An toàn thông tin & khác ─────────
  k('HKG_DHP_95', 'thanh_vien gọi API bắt đầu / kết thúc phiên QA-AUTOTEST → bị từ chối', [LANE_SEC, DN_ADMIN, MO, PRE_CB, PRE_BD, PRE_TV, '- Chỉ gửi request vào phiên QA-AUTOTEST của chính case; mẫu request lấy từ phiên MAU của case (R-33, R-42)'], TD('DHP_95', ' · 2 phiên: ' + TIEU('DHP_95') + ' (đích, Công bố) và ' + TIEU('DHP_95', ' MAU') + ' (phòng 101, lấy mẫu request bắt đầu / kết thúc thật của `chu_tri`)'),
    [PHONG_TRONG + '; kiểm thêm «Phòng họp Ban Thường vụ (Phòng 101)» trống trong 2 giờ tới — có phiên khác thì dùng phòng trống khác cho phiên MAU (khác phòng của phiên đích)'].concat(CB_NAY('DHP_95').slice(1), CB_NGAY('DHP_95', NGAY_NAY.slice(2), '', ' MAU', '«Phòng họp Ban Thường vụ (Phòng 101)» (hoặc phòng trống khác đã chọn ở bước 1 cho phiên MAU)'), [
      'Chờ tới khi đồng hồ qua Giờ bắt đầu; ' + XN('chu_tri', 'DHP_95', ' MAU') + ' → «Tham gia phiên họp»',
      'Mở DevTools → Network, tick Preserve log (trước khi bấm — R-17); bấm «Bắt đầu phiên họp» của phiên MAU → Copy as cURL request bắt đầu',
      'Panel Điều hành → «Kết thúc phiên họp» → «Kết thúc» (phiên MAU) → Copy as cURL request kết thúc',
      'Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien`, mở DevTools, lấy cookie / Authorization của `thanh_vien`',
      'Ở cửa sổ chính mở màn chờ ' + TIEU('DHP_95') + ', đọc `meetingId` trên URL; mở `/api/meeting-config/<id>` xác nhận tiêu đề đúng `QA-AUTOTEST DHP_95 <RUN_ID>`, không có hậu tố MAU (sai → dừng, R-33)',
      'Sửa cURL bắt đầu: thay cookie / Authorization bằng của `thanh_vien`, thay id phiên MAU bằng id phiên đích → gửi, ghi mã phản hồi',
      'Ở cửa sổ chính tải lại màn chờ phiên đích, đọc badge',
      BATDAU('DHP_95'),
      'Sửa cURL kết thúc: cookie / Authorization của `thanh_vien`, id phiên đích → gửi, ghi mã phản hồi',
      'Ở cửa sổ chính nhấn F5 trong phòng phiên đích, đọc badge',
    ]),
    { 13: '4xx (kỳ vọng 403), ghi mã thực tế; KHÔNG được 2xx — 2xx → Failed (phiên đích bị bắt đầu trái quyền, hoàn nguyên bằng bước dọn cuối)', 14: 'Badge vẫn «Công bố»', 16: '4xx (kỳ vọng 403), ghi mã thực tế; KHÔNG được 2xx — 2xx → Failed (hoàn nguyên bằng bước dọn cuối)', 17: 'Badge vẫn «Đang diễn ra»; ' + SC3_CHAY + ' (dọn cả phiên đích và phiên MAU)' }, 'Permission'),
  k('HKG_DHP_96', 'thanh_vien gọi API điểm danh hộ ho_tro → bị từ chối', [LANE_SEC, DN_ADMIN, MO, PRE_CB, PRE_BD, PRE_TV, Q113_DD, '- Chỉ gửi request vào phiên QA-AUTOTEST của chính case (R-33, R-42)'], TD('DHP_96', ' · mẫu request = `chu_tri` điểm danh hộ «' + TK + '»; đích = «' + HT + '»'),
    CHAY('DHP_96').concat(['Mở DevTools → Network, tick Preserve log (R-17)', PDD + ' → ở dòng «' + TK + '» bấm nút Điểm danh → Copy as cURL request điểm danh', 'Trong Network tìm phản hồi API danh sách thành phần, ghi id thành phần của «' + HT + '»', 'Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien`, lấy cookie / Authorization', 'Sửa cURL: cookie / Authorization của `thanh_vien`, id thành phần = id của «' + HT + '» (trước khi gửi: xác nhận meetingId trong request là phiên ' + TIEU('DHP_96') + ' — R-33) → gửi, ghi mã phản hồi', 'Ở cửa sổ chính: F5, mở panel Điểm danh, đọc dòng «' + HT + '»']),
    { 7: '«' + TK + '» «Đã điểm danh» (mẫu request thật)', 10: '4xx (kỳ vọng 403), ghi mã thực tế; KHÔNG được 2xx — 2xx → Failed (dữ liệu nằm trong phiên của case, hoàn nguyên bằng bước dọn cuối)', 11: '«' + HT + '» vẫn «Chưa điểm danh»; ' + SC3_CHAY }, 'Permission'),
  k('HKG_DHP_97', 'Stored XSS ở lý do vắng trong phòng → không thực thi ở màn chủ trì', [LANE_SEC].concat(P, [PRE_CB, PRE_BD, PRE_TV, Q113_DD]), TD('DHP_97', ' · lý do `QA-AUTOTEST DHP_97 <RUN_ID> ' + XSS + '` (R-19)'),
    PHONG_TV('DHP_97').concat([BVP('`QA-AUTOTEST DHP_97 <RUN_ID> ' + XSS + '`'), LUU2, 'Ở cửa sổ chính (`chu_tri`): mở DevTools → Console; ghi tiêu đề tab hiện tại', PDD + ' → rê chuột / mở chi tiết lý do của «' + TV + '»', 'Nhấn F5, mở lại panel Điểm danh và chi tiết lý do; đọc tiêu đề tab và Console']),
    { 11: 'Lý do hiện dạng text, thấy chuỗi `<img src=x onerror=…>`; tiêu đề tab không đổi thành «XSS»; không có ảnh vỡ', 12: 'Như bước 11; Console không có lỗi tải `x` từ payload; tiêu đề tab = «XSS» → Failed; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_98', 'Responsive phòng họp — ghi nhận', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(),
    [VAO_UI, 'DevTools → Toggle device toolbar, lần lượt 1366×768, 768×1024, 390×844; ở mỗi cỡ mở panel Điều hành, Diễn biến, Điểm danh'],
    UI_EXP({ 6: GHI('Q-HKG-70', 'yêu cầu responsive và cỡ màn hỗ trợ') + '; ghi ảnh từng cỡ; ' + KDON }), 'Output conformance'),
  k('HKG_DHP_99', 'Trình duyệt hỗ trợ cho phòng họp — ghi nhận', P.concat([PRE_CB, PRE_BD, PRE_UI]), UI_TD(),
    [VAO_UI, 'Lần lượt trên Chrome, Edge, Firefox bản mới nhất: đăng nhập `chu_tri` → ' + THE('DHP_UI') + ' → «Tham gia phiên họp» → mở panel Điều hành, Diễn biến, Điểm danh'],
    UI_EXP({ 6: GHI('Q-HKG-70', 'danh sách trình duyệt / phiên bản hỗ trợ') + '; ghi lỗi hiển thị theo từng trình duyệt; ' + KDON }), 'Output conformance'),
  k('HKG_DHP_100', 'Accessibility phòng họp — ghi nhận', P.concat([PRE_CB, PRE_BD, PRE_UI, '- Case cuối nhóm giao diện dùng chung: dọn phiên ' + TIEU('DHP_UI') + ' cho cả nhóm, chạy bất kể kết quả các case trong nhóm (R-34)']), UI_TD(),
    [VAO_UI, 'Dùng Tab / Shift+Tab đi qua thanh công cụ đáy và các nút panel Điều hành; chạy Lighthouse › Accessibility'],
    UI_EXP({ 6: GHI('Q-HKG-70', 'chuẩn accessibility áp dụng') + '; ghi thứ tự focus, nút không có nhãn, điểm Lighthouse; ' + SC_UI }), 'Output conformance'),

  // ───────── UC-08 Bổ sung sau review Jordan W3 ─────────
  k('HKG_DHP_101', 'Chưa đăng nhập mở URL phòng `&join=1` → về đăng nhập, không lộ dữ liệu phiên', P.concat([PRE_CB, PRE_BD]), TD('DHP_101', ' · cửa sổ ẩn danh không đăng nhập'),
    CHAY('DHP_101').concat(['Ở cửa sổ chính (`chu_tri`): copy URL phòng (có `meetingId=…&join=1`)', 'Mở cửa sổ ẩn danh mới, KHÔNG đăng nhập; mở DevTools → Network, tick Preserve log (R-17)', 'Dán URL ở bước 6 → Enter', 'Đọc URL, màn hình và các request `/api/…` của phiên']),
    { 8: 'Chuyển về `/auth/login` (hoặc trang báo không có quyền), không vào phòng', 9: 'Không thấy tiêu đề ' + TIEU('DHP_101') + ', thành phần, diễn biến; request chi tiết phiên trả 4xx (kỳ vọng 401) hoặc không chứa dữ liệu phiên; lộ dữ liệu → Failed (P0); ' + SC3_CHAY }, 'Permission'),
  k('HKG_DHP_102', '[Spec UI cũ] chu_tri bấm «Bắt đầu phiên họp» trong phòng trước giờ cấu hình → không bắt đầu, báo ngoài khung thời gian', P.concat([PRE_CB]), TD('DHP_102', ' · Giờ bắt đầu = giờ hiện tại + 30 phút'),
    [PHONG_TRONG].concat(CB_NGAY('DHP_102', NAY30), [XN('chu_tri', 'DHP_102') + ' → «Tham gia phiên họp» (trước Giờ bắt đầu ≥ 5 phút)', 'Panel Điều hành → bấm «Bắt đầu phiên họp», đọc thông báo', 'Đọc badge, nút đầu panel Điều hành, panel Diễn biến']),
    { 6: 'Theo DHPH_23: không bắt đầu; thông báo «Không thể bắt đầu phiên họp ngoài khung thời gian đã cấu hình. Vui lòng kiểm tra lại thời gian bắt đầu và kết thúc.» (chữ lệch thì chép nguyên văn)', 7: 'Badge vẫn «Công bố»; nút vẫn «Bắt đầu phiên họp»; không có diễn biến «Bắt đầu phiên họp». Bắt đầu được → «Spec mismatch», Blocked, gắn Q-HKG-95, không kết luận bug. Dọn: phiên đã bắt đầu → ' + SC3_CHAY + ' · phiên không bắt đầu → ' + SC3 }, 'State transition'),
  k('HKG_DHP_103', 'Bấm đúp «Bắt đầu phiên họp» → chỉ một lần bắt đầu, đúng 1 diễn biến «Bắt đầu phiên họp»', P.concat([PRE_CB, PRE_BD]), TD('DHP_103'),
    CB_NAY('DHP_103').concat(['Chờ qua Giờ bắt đầu; ' + XN('chu_tri', 'DHP_103') + ' → «Tham gia phiên họp»', 'Bấm đúp nhanh «Bắt đầu phiên họp»', 'Mở panel Diễn biến, đếm dòng «Bắt đầu phiên họp»']),
    { 6: 'Phiên sang «Đang diễn ra», không báo lỗi (báo «bắt đầu thất bại» → gắn L-02)', 7: 'Đúng 1 dòng «Bắt đầu phiên họp»; 2 dòng → Failed; ' + SC3_CHAY }, 'Negative'),
  k('HKG_DHP_104', 'Trong phòng bấm Back của trình duyệt → rời phòng, phiên không bị kết thúc, vào lại được', P.concat([PRE_CB, PRE_BD]), TD('DHP_104'),
    CHAY('DHP_104').concat(['Nhấn Alt+←', 'Đọc URL; bấm «Tham gia phiên họp» (hoặc Alt+→)', 'Đọc badge, đồng hồ, panel Điều hành']),
    { 6: '[ASSUMPTION — error guessing] Về màn chờ hoặc trang trước, không trắng trang, không 5xx — ghi URL', 8: 'Badge vẫn «Đang diễn ra»; đồng hồ chạy tiếp; còn «Kết thúc phiên họp»; phiên bị kết thúc → Failed; ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_105', 'Giờ kết thúc chọn bằng bảng chọn giờ → ô tự điền HH:MM; X → header không đổi', P.concat([PRE_CB, PRE_BD, Q113_TG, '- Không có biểu tượng chọn giờ cạnh ô Giờ kết thúc → ghi Observed, Blocked (Q-HKG-113), không Failed']), TD('DHP_105', ' · Giờ kết thúc chọn trên bảng chọn giờ = giờ kết thúc hiện tại + 1 giờ, không lưu'),
    CHAY('DHP_105').concat([GHI_GIO, TG + ' → bấm biểu tượng chọn giờ cạnh ô Giờ kết thúc', 'Chọn giờ = giờ kết thúc hiện tại + 1 giờ (phút gần nhất bảng cho chọn)', 'Đọc ô Giờ kết thúc', 'Bấm X (không lưu), đọc header']),
    { 7: 'Hiện bảng chọn giờ (DHPH_18)', 9: 'Ô hiện giờ vừa chọn dạng HH:MM (DHPH_18)', 10: 'Giờ kết thúc ở header = giờ ở bước 6; ' + SC3_CHAY }, 'Positive'),
  k('HKG_DHP_106', 'Giờ kết thúc `11-00` (sai dấu phân cách) → báo sai định dạng HH:MM', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_106', ' · Giờ kết thúc = `11-00`'),
    CHAY('DHP_106').concat([GHI_GIO, NHAP_GIO('11-00'), DONG_DOC]),
    { 7: SAI('DHPH_15 «Định giạng thời gian không đúng, phải là HH:MM.»'), 8: 'Giờ kết thúc = giờ ở bước 6; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_107', 'Giờ kết thúc `11:xx` (phút là chữ) → báo lỗi', P.concat([PRE_CB, PRE_BD, Q113_TG]), TD('DHP_107', ' · Giờ kết thúc = `11:xx`'),
    CHAY('DHP_107').concat([GHI_GIO, NHAP_GIO('11:xx'), DONG_DOC]),
    { 7: SAI('DHPH_19 «Giá trị không hợp lệ, phải nhập giờ theo định dạng HH:MM»'), 8: 'Giờ kết thúc = giờ ở bước 6; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_108', 'Ngày kết thúc gõ dạng MM/DD/YYYY `12/31/2026` → báo lỗi, không đổi im lặng', P.concat([PRE_CB, PRE_BD, Q113_TG, '- Ghi chú: «ô Ngày kết thúc để trống khi chỉnh thời gian phiên» (DHPH_9 chép nhầm chữ «hạn truy cập») chưa có câu hỏi trong sổ và chưa có case — không chấm ở case này']), TD('DHP_108', ' · Ngày kết thúc = `12/31/2026` (MM/DD/YYYY — giữ nguyên chuỗi)'),
    CHAY('DHP_108').concat([GHI_GIO, TG + ' → xóa ô Ngày kết thúc, gõ `12/31/2026`, bấm ra ngoài ô', 'Bấm V', DONG_DOC]),
    { 7: 'Báo sai định dạng ngày, ô không bị xóa / đổi im lặng (DHPH_10 «Trường ngày tháng phải theo định dạng dd/mm/yyyy.» — chữ: chép nguyên văn, không chấm); ô tự xóa / tự đổi sang ngày khác mà không báo → Failed', 8: 'Không lưu', 9: 'Ngày / giờ kết thúc = bước 6; ' + SC3_CHAY }, 'Validation'),
  k('HKG_DHP_109', 'thanh_vien đang Vắng mặt → chu_tri điểm danh hộ → «Đã điểm danh», bộ đếm Vắng mặt −1, Đã điểm danh +1', P.concat([PRE_CB, PRE_BD, Q113_DD, '- Báo vắng hộ theo HKG_DHP_59; HKG_DHP_59 Failed/Blocked → case này Blocked, không Failed']), TD('DHP_109', ' · lý do ' + LYDO('DHP_109')),
    CHAY('DHP_109').concat([BV_HO(TV, LYDO('DHP_109')), 'Đọc dòng «' + TV + '» và bộ đếm', 'Ở dòng «' + TV + '» bấm nút Điểm danh', 'Đọc dòng «' + TV + '» và bộ đếm']),
    { 7: '«' + TV + '» «Vắng mặt» — nguồn đang vắng (R-59)', 9: '«' + TV + '» «Đã điểm danh»; «Vắng mặt» −1, «Đã điểm danh» +1 so với bước 7 (TPTD_102 tiền đề «Chưa điểm danh hoặc Báo vắng»); không có nút Điểm danh khi đang Vắng mặt → Failed; ' + SC3_CHAY }, 'State transition'),
  k('HKG_DHP_110', 'thanh_vien đã Điểm danh → chu_tri báo vắng hộ + lý do → «Vắng mặt», bộ đếm Đã điểm danh −1, Vắng mặt +1', P.concat([PRE_CB, PRE_BD, Q113_DD, '- Điểm danh hộ theo HKG_DHP_51; HKG_DHP_51 Failed/Blocked → case này Blocked, không Failed']), TD('DHP_110', ' · lý do ' + LYDO('DHP_110')),
    CHAY('DHP_110').concat([DD_HO(TV), 'Đọc dòng «' + TV + '» và bộ đếm', 'Ở dòng «' + TV + '» bấm nút Báo vắng → lý do ' + LYDO('DHP_110') + ' → bấm tích xanh (Lưu)', 'Đọc dòng «' + TV + '» và bộ đếm']),
    { 7: '«' + TV + '» «Đã điểm danh» — nguồn đã điểm danh (R-59)', 9: '«' + TV + '» «Vắng mặt», hiện lý do; «Đã điểm danh» −1, «Vắng mặt» +1 so với bước 7 (TPTD_103 tiền đề «Đã điểm danh hoặc Chưa điểm danh»); không có nút Báo vắng khi đã điểm danh → Failed; ' + SC3_CHAY }, 'State transition'),
  k('HKG_DHP_111', 'thu_ky điểm danh hộ thanh_vien trong phòng → «Đã điểm danh»', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_DD]), TD('DHP_111'),
    CB_NAY('DHP_111').concat([XN2('thu_ky', 'DHP_111'), BATDAU('DHP_111'), VAO2('thu_ky', 'DHP_111'), 'Ở cửa sổ 2 (`thu_ky`): mở panel Điểm danh, ghi bộ đếm, dòng «' + TV + '»', 'Ở cửa sổ 2: DevTools → Network; ở dòng «' + TV + '» bấm nút Điểm danh', 'Ở cửa sổ 2: đọc dòng «' + TV + '», bộ đếm và HTTP']),
    { 8: '«' + TV + '» «Chưa điểm danh» (R-59)', 10: '«' + TV + '» «Đã điểm danh»; «Đã điểm danh» +1 so với bước 8 (TPTD_102); không có nút / không đổi / HTTP 4xx → Failed (L-125/#8536); ' + SC3_CHAY }, 'Permission'),
  k('HKG_DHP_112', 'thu_ky xóa thành phần nguoi_duyet_tl (vừa được thêm) → hộp xác nhận → Đồng ý → mất khỏi danh sách và lịch', P.concat([PRE_CB, PRE_BD, PRE_TV, PRE_TV3, Q113_THEM, '- `nguoi_duyet_tl` không có trong thành phần phiên (D-22)', '- Thêm thành phần theo HKG_DHP_79; HKG_DHP_79 Failed/Blocked → case này Blocked, không Failed']), TD('DHP_112', ' · `chu_tri` thêm Người tham dự `nguoi_duyet_tl`, rồi `thu_ky` xóa'),
    CB_NAY('DHP_112').concat([XN2('thu_ky', 'DHP_112'), BATDAU('DHP_112'), VAO2('thu_ky', 'DHP_112'), THEM + ' → ô «Người tham dự» chọn `nguoi_duyet_tl` → bấm «Lưu»', 'Ở cửa sổ 3 đăng nhập `nguoi_duyet_tl` → mở Lịch họp cá nhân hôm nay', 'Ở cửa sổ 2 (`thu_ky`): mở panel Điểm danh, ghi «Tổng» → ở dòng `nguoi_duyet_tl` bấm icon Xóa', 'Ở cửa sổ 2: đọc hộp xác nhận → bấm «Đồng ý»', 'Ở cửa sổ 2: đọc danh sách thành phần và «Tổng»', 'Ở cửa sổ 3: tải lại Lịch họp cá nhân hôm nay']),
    { 8: 'Có dòng `nguoi_duyet_tl` ở «Chưa điểm danh» (như HKG_DHP_79)', 9: 'Có phiên ' + TIEU('DHP_112') + ' trên lịch — đối chứng (R-59)', 10: '`thu_ky` có icon Xóa ở dòng `nguoi_duyet_tl` (TPTD_105 «Chủ trì/thư kí»); không có → Failed', 11: 'Hộp xác nhận nêu tên người bị xóa; sau «Xóa» báo xóa thành công', 12: 'Không còn dòng `nguoi_duyet_tl`; «Tổng» −1 so với bước 10', 13: 'Lịch họp cá nhân không còn phiên ' + TIEU('DHP_112') + ' (TPTD_105); ' + SC3_CHAY }, 'Permission'),
  k('HKG_DHP_113', 'thu_ky bấm Kết thúc điểm danh → HTTP 2xx, hết «Trong thời gian điểm danh»', P.concat([PRE_CB, PRE_BD, PRE_TV, Q113_KTDD]), TD('DHP_113'),
    CB_NAY('DHP_113').concat([XN2('thu_ky', 'DHP_113'), BATDAU('DHP_113'), VAO2('thu_ky', 'DHP_113'), 'Ở cửa sổ 2 (`thu_ky`): DevTools → Network; mở panel Điểm danh → bấm «Kết thúc điểm danh»', 'Đọc HTTP + chữ trạng thái điểm danh']),
    { 8: 'HTTP **2xx** (không 403 — L-127/#8539); chữ «Kết thúc thời gian điểm danh» (hoặc tương đương Observed). 403 → Failed; ' + SC3_CHAY }, 'Permission'),
];



// D-94: cập nhật gia tăng theo QA; cùng hành vi áp cùng quy tắc.
require('./qa-decisions-20261027').apply(module.exports);
