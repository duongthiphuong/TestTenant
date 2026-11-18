// Sheet 02 «Trang chủ» — HKG_TCH_01…31 (UC-01 Nội dung · UC-02 Menu trái · UC-03 Menu người dùng · UC-04 Chuông · UC-05 Tải ứng dụng · UC-06 Giao diện)
// Blueprint wave 7 (Cổng 2 — QA ủy quyền, D-30). Nhãn Observed chỉ cho menu trái (khảo sát wave 5 §1.1, wave 6 §6); chuông, khối nội dung,
// menu người dùng, «Tải ứng dụng» (hành vi) CHƯA quan sát (R-75). Mỗi case tự dựng phiên `QA-AUTOTEST TCH_nn <RUN_ID> Phiên…` rồi dọn (R-38, D-01).
const W = require('./_w7');
const { t, BASE, DN_ADMIN, DN, NET, LANE_SEC, NHAN_KHAC, SPEC_MM, SUA_PHIEN, TAOP, GUIDUYET, CONGBO } = W;
const C = require('./tch-chung');
const {
  H, PH, TC, P, KHONG_TAO, TD, DUNG, DUNG_CT, DUNG_CHIEU, PRE_CHIEU, PEND, OK_CB, VAO_TC, CS2, PRE_CS2, OK_THE, THE,
  CHUONG, DOC_SO, F5_SO, MO_CHUONG, TB, PRE_CHUONG, PRE_BAM, OK_MC, LAY_ID, CT, XSS_T, DON,
  MENU_ADMIN, MENU_CT, MENU_TV, MO_NHOM, MENU_PQ,
  MENU_OBS_ADMIN, MENU_OBS_CT, MENU_OBS_TV, MENU_OBS_QL, MENU_OBS_KPA, BO_CUC_OBS, THE_OBS, RONG_OBS, NGHI_DANG_DIEN_RA,
} = C;

const GHI = PEND; // khối PENDING gọn một câu (W7 Jordan #19)
const PRE_DN = (ai) => DN(ai);
// Tiên quyết đã đăng nhập `ai` → bước 1 không đăng xuất / đăng nhập lại (W7 Jordan #18)
const VAO_SAN = (ai) => 'Ở phiên đăng nhập `' + ai + '` (tiên quyết) → nếu chưa ở Trang chủ thì bấm ' + TC;
const CS3 = (ai) => 'Mở cửa sổ trình duyệt khác (profile khác với cửa sổ 2, cửa sổ 3), đăng nhập `' + ai + '` tại ' + BASE + '/auth/login → nếu chưa ở Trang chủ thì bấm ' + TC;
const PRE_CS3 = '- Có thêm cửa sổ 3 là profile trình duyệt khác cửa sổ 2 (hai cửa sổ ẩn danh dùng chung phiên đăng nhập, không đăng nhập hai tài khoản song song được)';
const PRE_VDP29 = '- Đã chạy HKG_VDP_29 và PASS (hủy phiên Công bố được). HKG_VDP_29 Failed / Blocked → case này Blocked, không Failed (E-05, R-71)';
const CHIEU =(x) => x.replace('ngày mai 09:00', 'ngày mai 14:00').replace('ngày mai 11:00', 'ngày mai 16:00');
const KHUNG_RIENG = ' · hai phiên khác khung giờ để không đụng Q-HKG-101 (Phiên 1 ngày mai 09:00–11:00, phiên 2 ngày mai 14:00–16:00)';
// Menu kỳ vọng của thu_ky / ho_tro / nguoi_duyet_tl / nguoi_uy_quyen (IMPACT §5.1 «mọi vai trò không phải admin»; W7 Jordan #10)
const MENU_KPA = 'Có: Trang chủ · Quản lý phiên họp (Phiên họp · Lịch họp cá nhân) · Quản lý phiếu (Phiếu của tôi; chép mục con) · Thư viện tài liệu · Tải ứng dụng; không có: Loại phiên họp, Phòng họp, Khách mời, Lịch họp đơn vị, Mẫu phiếu, QL lịch đơn vị. Có mục nào trong số này → Failed, ghi tài khoản';
const MO_TC = 'Bấm ' + TC + ' (nếu chưa ở đó)';
const DOC_MENU = 'Đọc nguyên văn toàn bộ menu trái (kể cả mục con)';
const KHOI = 'chép nguyên văn mọi khối còn lại của Trang chủ (tiêu đề khối, số liệu, danh sách) vào evidence';
const QUY_UOC = '- Chuông «Thông báo» + huy hiệu số và bố cục Trang chủ đã quan sát ([Observed KS 2026-10-09]); nội dung danh sách chuông, đích link ngoài thẻ chưa quan sát: ' + NHAN_KHAC;
// Chuông: N0 phải hiển thị nguyên số (W7 Jordan #k3 — vế an toàn đo số, làm ngay)
const PRE_N0 = '- N0 phải hiển thị nguyên số (không có dấu +); huy hiệu số nguyên đã quan sát [Observed KS 2026-10-09] (chu_tri 63, thanh_vien 63, ho_tro 50; admin_A hiện «99+» → không dùng admin_A làm người nhận để đo số). Thấy «9+» / «99+» → Blocked vế đo số, dọn thông báo chưa đọc của người nhận trước (đánh dấu đã đọc), chạy lại. N0 đang lớn (≠ 0): ghi N0 thực đo ngay trước khi dựng phiên vào evidence, chấm theo hiệu N1 − N0; số tăng khác kỳ vọng mà danh sách chuông cho thấy thông báo ngoài case → Blocked vế đo số, không Failed (E-05). Cần N0 gần 0 thì dùng người nhận có N0 nhỏ (nguoi_duyet_tl 6, nguoi_uy_quyen 5 lúc khảo sát) — Q-HKG-266';
// Người dùng chưa quan sát menu / mục «Tải ứng dụng»: câu dự phòng đúng phạm vi (W7 Jordan #19)
const QUY_UOC_MENU = '- Menu người dùng / mục «Tải ứng dụng» chưa quan sát hành vi: nhãn khác → làm theo nhãn thật và chép lại; không có control → Blocked, Spec mismatch (R-75)';

const CASES = [
  // ───────── UC-01 Nội dung Trang chủ theo vai trò ─────────
  t('HKG_TCH_01', 'chu_tri đăng nhập → Trang chủ `/admin`: phiên QA Công bố hiện thành thẻ có tiêu đề; giờ, địa điểm, badge (nếu hiện) khớp phiên', P, TD('TCH_01'),
    [[DUNG('TCH_01'), OK_CB('TCH_01')],
      [VAO_TC('chu_tri'), 'URL `/admin`; menu trái có «Trang chủ» đang chọn; không về trang đăng nhập, không trắng trang'],
      ['Đọc các khối của Trang chủ, tìm thẻ phiên theo tiêu đề', OK_THE('TCH_01')],
      ['Đối chiếu trên thẻ: tiêu đề, giờ bắt đầu / kết thúc, địa điểm, badge trạng thái (nếu hiện) với phiên đã tạo (ngày mai 09:00–11:00, «Phòng họp Hội đồng Nhân dân (Phòng 202)», trạng thái «Công bố»)', 'Tiêu đề = ' + PH('TCH_01') + '; ' + THE_OBS + ' → địa điểm, badge «Công bố» và giờ khớp 09:00–11:00 (thẻ thiếu trường đã quan sát → ghi nhận, chép trường thiếu) — lệch giờ đúng 7 tiếng → ghi nhận, xem HKG_TSP_77, không log riêng. Chép vào evidence danh sách trường thẻ đang hiện (tiêu đề / giờ / địa điểm / badge / khác); Q-HKG-237 (b) đã trả lời một phần (xem khảo sát 2026-10-09)'],
      ['Đối chiếu các khối ngoài thẻ với bố cục đã quan sát: ' + BO_CUC_OBS + '. Ghi nhận khối nào thiếu / thừa; ' + KHOI, 'Có đủ các khối đã quan sát (thiếu khối nào → ghi nhận, chuyển QA, xem khảo sát 2026-10-09). ' + NGHI_DANG_DIEN_RA + '. ' + GHI('Q-HKG-237', 'ý nghĩa nghiệp vụ và định nghĩa của ô thống kê «Lịch cá nhân» (Hôm nay / Tuần này / Đang diễn ra); khối nào ngoài các khối đã quan sát')],
      DON('TCH_01')], 'Happy path'),

  t('HKG_TCH_02', 'chu_tri bấm thẻ phiên ở Trang chủ → màn chờ `/admin/meetings/scheduler?meetingId=…` đúng phiên; Back về lại Trang chủ', P.concat([QUY_UOC]), TD('TCH_02'),
    [[DUNG('TCH_02'), OK_CB('TCH_02')],
      [VAO_TC('chu_tri'), 'Trang chủ mở, có ' + THE('TCH_02')],
      ['Bấm vào ' + THE('TCH_02') + ' (vùng tiêu đề, nếu thẻ có nút riêng như «Xem chi tiết» thì bấm vùng tiêu đề trước)', OK_MC('TCH_02') + '. Bấm tiêu đề không phản hồi mà có nút riêng → ghi nhận, bấm nút đó'],
      ['Bấm nút Back của trình duyệt', 'Về URL `/admin`, thẻ ' + PH('TCH_02') + ' vẫn hiện, không về trang đăng nhập, không trắng trang'],
      DON('TCH_02')], 'Positive'),

  t('HKG_TCH_03', 'Link / nút khác trên Trang chủ (xem tất cả, chuyển lịch, ô số liệu…): bấm từng cái → mở đúng màn đích, ghi URL; khối Lối tắt căn hàng', [PRE_DN('chu_tri'), QUY_UOC, NET], KHONG_TAO,
    [[VAO_TC('chu_tri'), 'URL `/admin`'],
      ['Liệt kê mọi link / nút / ô bấm được trong vùng nội dung Trang chủ (không tính menu trái, header, thẻ phiên): chép chữ nhãn và `href` (F12 › Inspect)', 'Nhãn đã quan sát [Observed KS 2026-10-09]: «Xem tất cả» (khối «Phiên họp hôm nay»), «Xem tất cả» (khối «Phiên họp sắp tới»), thẻ «Lối tắt» (Lịch cá nhân · Danh sách phiên họp · Tải ứng dụng; admin_A thêm QL lịch đơn vị, quan_ly thêm Lịch họp đơn vị); URL đích (`href`) chưa quan sát. ' + GHI('Q-HKG-237', 'đích của các control ngoài thẻ phiên và control nào khác') + '. Không có control nào → ghi «Trang chủ không có link khác», case coi như không áp dụng'],
      ['Quan sát khối «Lối tắt» (viewport 1440×900, zoom 100%)', 'Các ô Lối tắt thẳng hàng, không chồng chữ / tràn khung / lệch baseline rõ (miss sếp 18/11 #2). Lệch → Failed kèm ảnh crop'],
      ['Bấm lần lượt từng link / nút trong danh sách; sau mỗi lần chép URL đích và tiêu đề màn rồi bấm Back', 'Mỗi cái cho một kết quả đo được (đổi URL, mở popup hoặc mở tab mới): chép URL / tiêu đề đích. Không 5xx, không trắng trang, Network không có 4xx / 5xx do chính cú bấm. Đích không nằm dưới `/admin/…` hoặc trùng Trang chủ → ghi nhận, không Failed; route lạ cho trang trắng → ghi nhận (IMPACT §3, SM_86)'],
      ['Với từng link: đối chiếu nhãn với màn đích (nhãn «xem tất cả» phải sang danh sách; nhãn «lịch» phải sang lịch)', 'Nhãn và màn đích cùng nghĩa; lệch → ghi nhận ' + SPEC_MM]], 'Exploratory'),

  // ───────── Phạm vi phiên theo vai trò ─────────
  t('HKG_TCH_04', 'thanh_vien: phiên A (có mời thanh_vien) hiện thẻ trên Trang chủ; phiên B (không mời thanh_vien) — ghi nhận có hiện không', P.concat([PRE_CHIEU]),TD('TCH_04', ' · hai phiên: ' + PH('TCH_04', ' Phiên A') + ' (đủ thành phần, có thanh_vien; ngày mai 09:00–11:00) và ' + PH('TCH_04', ' Phiên B') + ' (Chủ trì chu_tri, Thư ký, Hỗ trợ; không có thanh_vien; ngày mai 14:00–16:00)' + ' · hai phiên khác khung giờ để không đụng Q-HKG-101'),
    [[DUNG('TCH_04', ' Phiên A'), OK_CB('TCH_04', ' Phiên A')],
      [CHIEU(DUNG_CT('TCH_04', ' Phiên B')), OK_CB('TCH_04', ' Phiên B')],
      [VAO_TC('thanh_vien'), 'URL `/admin`, không trắng trang'],
      ['Đọc các khối của Trang chủ, tìm thẻ phiên A (đối chứng)', OK_THE('TCH_04', ' Phiên A') + '. Không thấy phiên A → thanh_vien không có dữ liệu để so → vế phiên B không chấm được, Blocked vế B (R-59), chép các khối (nguyên nhân chung xem Q-HKG-94)'],
      ['Tìm thẻ phiên B trên cùng Trang chủ', GHI('Q-HKG-237', 'thanh_vien có thấy thẻ ' + PH('TCH_04', ' Phiên B') + ' (phiên không mời mình) trên Trang chủ không')],
      DON('TCH_04')], 'Negative'),

  t('HKG_TCH_05', 'admin_A: phiên QA không mời admin_A — ghi nhận có hiện ở Trang chủ không', P, TD('TCH_05', ' · admin_A không nằm trong thành phần phiên'),
    [[DUNG('TCH_05'), OK_CB('TCH_05') + '; Chủ trì chu_tri, thành phần không có admin_A'],
      [MO_TC, 'URL `/admin`, không trắng trang'],
      ['Đọc các khối của Trang chủ admin_A, tìm thẻ ' + PH('TCH_05'), GHI('Q-HKG-237', 'admin_A có thấy thẻ phiên mà mình chỉ là người tạo (không phải thành phần) trên Trang chủ không; đối chiếu Q-HKG-94')],
      DON('TCH_05')], 'Exploratory'),

  t('HKG_TCH_06', 'Phiên mời chu_tri bị «Hủy phiên họp»: Trang chủ chu_tri — thẻ mất hay còn kèm badge «Đã hủy»', P.concat([PRE_VDP29]),TD('TCH_06'),
    [[DUNG('TCH_06'), OK_CB('TCH_06')],
      [VAO_TC('chu_tri'), 'Trang chủ có ' + THE('TCH_06') + ' (đối chứng trước khi hủy; không có → Blocked, vế sau không so được — R-59)'],
      ['Đăng xuất, đăng nhập `admin_A` → ' + SUA_PHIEN('TCH_06').replace('`QA-AUTOTEST TCH_06 <RUN_ID> Phiên`', PH('TCH_06')) + ' → bấm «Hủy phiên họp» → xác nhận hộp thoại (chép chữ hộp thoại)', 'Phiên chuyển trạng thái hủy (badge «Đã hủy» trên lưới Phiên họp — D-08)'],
      [VAO_TC('chu_tri'), 'URL `/admin`, không trắng trang'],
      ['Đọc các khối của Trang chủ, tìm ' + THE('TCH_06'), GHI('Q-HKG-237', 'thẻ của phiên đã hủy: biến mất hay còn kèm badge «Đã hủy»') + '. Còn thẻ mà badge ghi «Công bố» → Failed (HKG_VDP_29 cho phần trạng thái)'],
      DON('TCH_06')], 'Negative'),

  t('HKG_TCH_07', 'Hai phiên QA (ngày mai, ngày mai + 1): cả hai thẻ hiện; ghi nhận thứ tự', P, TD('TCH_07', ' · hai phiên ' + PH('TCH_07', ' Phiên 1') + ' (ngày mai) và ' + PH('TCH_07', ' Phiên 2') + ' (ngày mai + 1, dựng sau)'),
    [[DUNG('TCH_07', ' Phiên 1'), OK_CB('TCH_07', ' Phiên 1')],
      [DUNG('TCH_07', ' Phiên 2').replace(/ngày mai (09|11):00/g, 'ngày mai + 1 $1:00'), OK_CB('TCH_07', ' Phiên 2')],
      [VAO_TC('chu_tri'), 'URL `/admin`'],
      ['Đọc các khối của Trang chủ, tìm hai thẻ', 'Có ' + THE('TCH_07', ' Phiên 1') + ' và ' + THE('TCH_07', ' Phiên 2') + '. Thiếu một thẻ → Failed, chép các khối (nguyên nhân chung xem VDP_09)'],
      ['Ghi vị trí hai thẻ (thẻ nào trên, thẻ nào dưới)', GHI('Q-HKG-72', 'thứ tự mặc định các thẻ phiên trên Trang chủ (theo giờ bắt đầu hay theo ngày tạo)')],
      DON('TCH_07')], 'Exploratory'),

  t('HKG_TCH_08', 'Tài khoản không có phiên nào: Trang chủ ở trạng thái rỗng, chép chữ; không xóa dữ liệu người khác để tạo trạng thái rỗng', [PRE_DN('nguoi_duyet_tl'), '- `nguoi_duyet_tl` là tài khoản chỉ gán DOCUMENT_APPROVER, không là thành phần phiên nào (IMPACT §5.1: không thấy phiên trên Trang chủ) → dùng làm nguồn rỗng tự nhiên. Thấy thẻ phiên (do dữ liệu của người khác) → vế «rỗng» Blocked, không xóa gì để dựng rỗng (D-01, R-59)'], KHONG_TAO,
    [[VAO_SAN('nguoi_duyet_tl'), 'URL `/admin`, không trắng trang, không 5xx'],
      ['Đọc vùng nội dung Trang chủ', 'Không có thẻ phiên nào. Có thẻ phiên → Blocked vế rỗng, chép tiêu đề thẻ, báo QA. Đối chiếu bố cục rỗng đã quan sát: ' + RONG_OBS + '; lời chào «Hôm nay bạn không có lịch họp nào. Chúc bạn một ngày làm việc hiệu quả!» ([Observed KS 2026-10-09])'],
      ['Chép nguyên văn chữ ở trạng thái rỗng (thông báo, hình minh họa, hướng dẫn) nếu có', 'Chữ khác chữ đã quan sát → ghi nhận chữ thật, không Failed (spec không quy định); ' + GHI('Q-HKG-237', 'chữ trạng thái rỗng ngoài hai câu đã quan sát (vd khi ô thống kê khác 0 mà không có thẻ)') + '; ' + CT]], 'Boundary'),

  // ───────── UC-02 Menu trái theo vai trò ─────────
  t('HKG_TCH_09', 'admin_A: menu trái đủ Trang chủ · Quản lý phiên họp (6 mục con) · Quản lý phiếu (3 mục con) · Thư viện tài liệu · QL lịch đơn vị · Tải ứng dụng; nhãn không bị cắt `…`', [DN_ADMIN], KHONG_TAO,
    [[MO_TC, 'URL `/admin`'],
      [MO_NHOM, 'Đủ: ' + MENU_ADMIN + ' (Observed KS 2026-10-08: wave 6 §6 «QL lịch đơn vị», wave 5 §1.1 «Quản lý phiếu»). ' + MENU_OBS_ADMIN + '. Mục nào hiện chữ khác → ghi nhận ' + SPEC_MM + '; ' + CT],
      ['Sidebar mở đủ (không thu gọn); đọc từng nhãn mục/con', 'Không mục nào bị truncate thành `…` / cắt chữ không đọc được (miss sếp 18/11 #1). Có `…` → Failed + ảnh']], 'Positive'),

  t('HKG_TCH_10', 'chu_tri: menu trái chỉ có Trang chủ · Quản lý phiên họp (Phiên họp, Lịch họp cá nhân) · Quản lý phiếu (Phiếu lấy ý kiến, Phiếu của tôi) · Thư viện tài liệu · Tải ứng dụng; không có mục quản trị', [PRE_DN('chu_tri'), '- Phạm vi: case chỉ kiểm mục hiện trên menu; ' + MENU_PQ], KHONG_TAO,
    [[MO_TC, 'URL `/admin`'],
      [MO_NHOM, 'Có: ' + MENU_CT + ' (Observed KS 2026-10-08: wave 6 §6, wave 5 §1.1). ' + MENU_OBS_CT],
      ['Đối chiếu với danh sách mục quản trị của admin_A', 'Không có: Loại phiên họp, Phòng họp, Khách mời, Lịch họp đơn vị, Mẫu phiếu, QL lịch đơn vị. Có mục nào trong số này → Failed']], 'Negative'),

  t('HKG_TCH_11', 'thanh_vien: menu trái có Trang chủ · Quản lý phiên họp (Phiên họp, Lịch họp cá nhân) · Quản lý phiếu (chỉ Phiếu của tôi) · Thư viện tài liệu · Tải ứng dụng; không có mục quản trị', [PRE_DN('thanh_vien'), '- Phạm vi: case chỉ kiểm mục hiện trên menu; ' + MENU_PQ], KHONG_TAO,
    [[MO_TC, 'URL `/admin`'],
      [MO_NHOM, 'Có: ' + MENU_TV + ' (IMPACT §5.1; Observed KS 2026-10-08 wave 5 §1.1 cho nhóm «Quản lý phiếu»). ' + MENU_OBS_TV],
      ['Đối chiếu với danh sách mục quản trị của admin_A và mục «Phiếu lấy ý kiến» của chu_tri', 'Không có: Loại phiên họp, Phòng họp, Khách mời, Lịch họp đơn vị, Mẫu phiếu, QL lịch đơn vị, Phiếu lấy ý kiến. Có mục nào trong số này → Failed; vế riêng «Quản lý phiếu» khác dự kiến → ghi nhận ' + SPEC_MM + '']], 'Negative'),

  t('HKG_TCH_12', 'quan_ly: có «Lịch họp đơn vị»; chép các mục còn lại, có / không «QL lịch đơn vị»', [PRE_DN('quan_ly')], KHONG_TAO,
    [[MO_TC, 'URL `/admin`'],
      [MO_NHOM, 'Có «Lịch họp đơn vị» dưới «Quản lý phiên họp» (IMPACT §5.1: quan_ly xem được Lịch họp đơn vị; ' + MENU_OBS_QL + '). Không có → Failed'],
      ['Ghi từng mục còn lại của quan_ly, riêng «QL lịch đơn vị», «Loại phiên họp», «Phòng họp», «Khách mời», «Mẫu phiếu», «Phiếu lấy ý kiến» có hay không, rồi đối chiếu với bộ mục đã quan sát', 'Bộ mục khớp ' + MENU_OBS_QL + '. Khác bộ đã quan sát → ghi nhận kèm tài khoản, chuyển QA, không Failed (bộ mục quan_ly chưa chốt). ' + GHI('Q-HKG-259', 'bộ mục menu của quan_ly có đúng thiết kế không (đã thấy Loại phiên họp, Phòng họp, Phiếu lấy ý kiến, Lịch họp đơn vị; không thấy Khách mời, Mẫu phiếu, QL lịch đơn vị — khớp IMPACT: quan_ly thêm được Loại phiên, Phòng, Phiếu lấy ý kiến)')]], 'Exploratory'),

  t('HKG_TCH_13', 'thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen: menu trùng bộ mục của nhóm không phải admin (như thanh_vien), chép lại phần Quản lý phiếu', ['- Dùng lần lượt 4 tài khoản `thu_ky`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen` (chạy tuần tự, đăng xuất giữa các lần)'], KHONG_TAO,
    [[VAO_TC('thu_ky'), 'URL `/admin`'],
      [MO_NHOM + ' (thu_ky)', MENU_KPA],
      [VAO_TC('ho_tro'), 'URL `/admin`'],
      [MO_NHOM + ' (ho_tro)', MENU_KPA],
      [VAO_TC('nguoi_duyet_tl'), 'URL `/admin`'],
      [MO_NHOM + ' (nguoi_duyet_tl)', MENU_KPA],
      [VAO_TC('nguoi_uy_quyen'), 'URL `/admin`'],
      [MO_NHOM + ' (nguoi_uy_quyen)', MENU_KPA],
      ['So bốn bộ menu đã chép với nhau và với thanh_vien (HKG_TCH_11)', 'Bốn bộ giống nhau ở mọi mục; ' + MENU_OBS_KPA + '. Mục khác → ghi nhận kèm tài khoản, ' + SPEC_MM]], 'Positive'),

  t('HKG_TCH_14', 'admin_A bấm lần lượt từng mục menu → đúng route `/admin/…` và tiêu đề màn; mục đang chọn được làm nổi bật; nhãn menu không cắt `…`', [DN_ADMIN, NET], KHONG_TAO,
    [[MO_TC, 'URL `/admin`, mục «Trang chủ» được làm nổi bật'],
      ['Bấm lần lượt: Phiên họp · Loại phiên họp · Phòng họp · Khách mời · Lịch họp cá nhân · Lịch họp đơn vị · Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi · Thư viện tài liệu · QL lịch đơn vị · Tải ứng dụng (nếu có); sau mỗi cú bấm chép URL và tiêu đề màn', 'URL theo IMPACT §1: `/admin/meetings`, `/admin/meetings/types`, `/admin/meetings/rooms`, `/admin/meetings/guests`, `/admin/meetings/scheduler`, `/admin/meetings/scheduler-organization`, `/admin/votings`, `/admin/votings/surveys` (tiêu đề «Danh sách phiếu lấy ý kiến»), `/admin/document-library`, `/admin/organization-unit-calendar-managers`; `/admin/votings/my` («Phiếu của tôi», Observed KS 2026-10-08, wave 5 §1.1; `admin_A` chưa quan sát — chép URL). Mục khác URL dự kiến → ' + SPEC_MM + '; màn trắng hoặc 5xx → Failed'],
      ['Sau mỗi cú bấm đọc mục menu đang được làm nổi bật và chữ nhãn đầy đủ', 'Mục vừa bấm được làm nổi bật (đổi nền hoặc chữ), các mục khác không; nhóm chứa mục đó đang mở; nhãn không bị `…`'],
      ['Bấm tiêu đề nhóm «Quản lý phiên họp» rồi «Quản lý phiếu» khi đang mở', 'Ghi nhận nhóm đóng lại hay giữ nguyên, mục đang chọn còn nổi bật hay không (không có đặc tả — chỉ chấm sàn: ' + 'không 5xx, không trắng trang)']], 'Positive'),

  // ───────── UC-03 Menu người dùng ─────────
  t('HKG_TCH_15', 'chu_tri mở menu người dùng: tên hiển thị «QA-AUTOTEST Chủ trì»; chép mọi mục (Thông tin tài khoản, Đăng xuất…)', [PRE_DN('chu_tri'), QUY_UOC_MENU], KHONG_TAO,
    [[MO_TC, 'URL `/admin`'],
      ['Đọc góc phải header, tìm tên người dùng hoặc avatar; bấm vào đó', 'Tên hiển thị = «QA-AUTOTEST Chủ trì» (D-22). Không tìm thấy control menu người dùng → Blocked, Spec mismatch (R-75), chép cấu trúc header'],
      ['Chép nguyên văn toàn bộ mục trong menu vừa mở', 'Có mục Đăng xuất (luồng đăng xuất chi tiết ở HKG_DN_); chép các mục còn lại (Thông tin tài khoản… nếu có). ' + GHI('Q-HKG-240', 'bộ mục của menu người dùng') + '; ' + CT],
      ['Bấm ra ngoài menu (vùng trống) hoặc nhấn Esc', 'Menu đóng, vẫn ở `/admin`']], 'Positive'),

  t('HKG_TCH_16', '«Thông tin tài khoản» (hoặc mục tương đương) → mở màn / popup, chép trường: đúng tên, đơn vị «Phòng Công nghệ thông tin»; không 500', [PRE_DN('chu_tri'), QUY_UOC_MENU, NET], KHONG_TAO,
    [[MO_TC + ' → mở menu người dùng ở góc phải header', 'Menu mở (nếu không có menu → Blocked, Spec mismatch — R-75)'],
      ['Bấm «Thông tin tài khoản» (mục tương đương nếu nhãn khác: chép nhãn thật)', 'Mở màn hoặc popup, không 5xx, không trắng trang. Mở `/Account/Manage` trả 500 → Failed, FAIL tiềm năng đã thấy ở IMPACT §3 (SM_81), chép request ở Network. Không có mục này → Blocked, Spec mismatch'],
      ['Chép nguyên văn nhãn và giá trị từng trường', 'Tên hiển thị «QA-AUTOTEST Chủ trì». Trường đơn vị: nếu có thì = «Phòng Công nghệ thông tin» (D-22), khác → Failed; không có trường đơn vị → ghi nhận «màn không hiện đơn vị», không Failed (chờ Q-HKG-240). Trường khác (email, vai trò…) → chép, không chấm: ' + GHI('Q-HKG-240', 'bộ trường của màn thông tin tài khoản') + '. Không ghi email vào evidence (D-04): che trước khi chụp'],
      ['Đóng màn / popup (hoặc Back)', 'Về `/admin`, vẫn đăng nhập chu_tri']], 'Exploratory'),

  // ───────── UC-04 Chuông thông báo ─────────
  t('HKG_TCH_17', 'chu_tri ghi số trên chuông → admin_A dựng phiên Công bố mời chu_tri → chu_tri F5 → số chuông tăng đúng 1', P.concat([PRE_CS2, QUY_UOC, PRE_N0]), TD('TCH_17'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [DOC_SO('chu_tri', 'N0'), 'Có icon chuông «Thông báo» ở header kèm huy hiệu số ([Observed KS 2026-10-09] mọi alias). Không thấy → Blocked, ghi nhận môi trường / bundle khác (E-02), dừng case, vẫn dọn'],
      [DUNG('TCH_17'), OK_CB('TCH_17')],
      [F5_SO('chu_tri', 'N1'), 'N1 = N0 + 1 (' + GHI('Q-HKG-238', 'cách đếm: mỗi lần Công bố +1, hay mỗi lần Gửi duyệt / Công bố / sửa, hay chỉ đếm thông báo chưa đọc') + '). N1 = N0 → Failed, chép số; N1 > N0 + 1 → ghi nhận, chép danh sách chuông (không chấm — Q-HKG-238)'],
      DON('TCH_17')], 'Happy path'),

  t('HKG_TCH_18', 'chu_tri mở danh sách chuông: có thông báo nhắc tiêu đề phiên; chép chữ, thời gian; đúng chính tả', P.concat([PRE_CS2, QUY_UOC, '- HKG_TCH_17 Blocked (không đo được số chuông) → case này Blocked, không Failed (E-05)']), TD('TCH_18'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [DUNG('TCH_18'), OK_CB('TCH_18')],
      ['Ở cửa sổ 2 nhấn F5, bấm icon chuông', 'Danh sách thông báo mở. Không mở được → Blocked'],
      ['Tìm thông báo có tiêu đề ' + PH('TCH_18') + ' trong danh sách (không giả định vị trí)', 'Có ' + C.TB('TCH_18') + '; ' + GHI('Q-HKG-238', 'câu chữ thông báo mời') + '. Không thấy thông báo nhắc phiên mới tạo → Failed (README §1: công bố thì hệ thống gửi thông báo mời), chép toàn bộ danh sách'],
      ['Chép nguyên văn nội dung và thời gian của thông báo vừa tìm', 'Thời gian (nếu hiện) là thời điểm Công bố vừa làm (lệch múi giờ → ghi nhận, xem HKG_TSP_77); ' + CT],
      DON('TCH_18')], 'Happy path'),

  t('HKG_TCH_19', 'chu_tri bấm thông báo mời → mở màn chờ đúng phiên (`meetingId` khớp phiên vừa dựng)', P.concat([PRE_CS2, QUY_UOC, PRE_CHUONG]), TD('TCH_19'),
    [[DUNG('TCH_19'), OK_CB('TCH_19')],
      [LAY_ID('TCH_19'), 'Có ID_PHIEN'],
      [CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [MO_CHUONG('chu_tri'), 'Có ' + C.TB('TCH_19') + ' trong danh sách. Không có → Blocked (R-55)'],
      ['Bấm vào ' + C.TB('TCH_19'), 'Mở màn chờ: URL `/admin/meetings/scheduler?meetingId=<ID_PHIEN>` khớp ID_PHIEN, tiêu đề = ' + PH('TCH_19') + ' (vế «đúng phiên» chấm). Đích khác màn chờ → ' + GHI('Q-HKG-20', 'đích deep link của thông báo mời') + ', vế «đúng phiên» chấm theo `meetingId` nếu có'],
      DON('TCH_19')], 'Happy path'),

  t('HKG_TCH_20', 'Sau khi bấm thông báo: thông báo đổi sang kiểu đã đọc, số chuông giảm 1; F5 vẫn giữ trạng thái đã đọc', P.concat([PRE_CS2, QUY_UOC, PRE_CHUONG, PRE_BAM, PRE_N0]), TD('TCH_20'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [DUNG('TCH_20'), OK_CB('TCH_20')],
      [F5_SO('chu_tri', 'N1'), 'N1 ≥ 1; thông báo ' + PH('TCH_20') + ' ở kiểu chưa đọc (chép kiểu: chữ đậm, chấm, nền…)'],
      ['Mở danh sách chuông, bấm ' + C.TB('TCH_20') + ' (HKG_TCH_19), rồi bấm Back về Trang chủ', 'Về `/admin`'],
      [DOC_SO('chu_tri', 'N2'), 'Thông báo ' + PH('TCH_20') + ' đã chuyển sang kiểu đã đọc ở danh sách (đối chiếu kiểu đã chép ở bước 3). Huy hiệu: nếu ở HKG_TCH_17 huy hiệu tăng đúng 1 khi có 1 thông báo mới (tức đếm chưa đọc) thì N2 = N1 − 1, lệch → Failed; huy hiệu không đổi khi đã đọc → ghi nhận, không Failed. Số mục còn kiểu chưa đọc trong danh sách phải bằng số trên huy hiệu nếu huy hiệu đếm chưa đọc. ' + GHI('Q-HKG-238', 'cách đếm huy hiệu (chưa đọc hay tổng thông báo) và cơ chế đánh dấu đã đọc')],
      ['Mở danh sách chuông, đọc kiểu hiển thị thông báo ' + PH('TCH_20'), 'Khác kiểu chưa đọc đã chép ở bước 3 (đã đọc)'],
      [F5_SO('chu_tri', 'N3') + ' → mở danh sách chuông', 'N3 = N2; thông báo vẫn ở kiểu đã đọc (không quay lại chưa đọc)'],
      DON('TCH_20')], 'Positive'),

  t('HKG_TCH_21', '«Đánh dấu tất cả đã đọc» (nếu có) → mọi thông báo đã đọc, số chuông về 0 / ẩn; không có nút → ghi nhận', P.concat([PRE_CS2, QUY_UOC, PRE_N0, PRE_CHIEU]), TD('TCH_21', KHUNG_RIENG + ' · hai phiên ' + PH('TCH_21', ' Phiên 1') + ', ' + PH('TCH_21', ' Phiên 2') + ' cùng mời chu_tri'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [DUNG('TCH_21', ' Phiên 1'), OK_CB('TCH_21', ' Phiên 1')],
      [DUNG_CHIEU('TCH_21', ' Phiên 2'), OK_CB('TCH_21', ' Phiên 2')],
      [F5_SO('chu_tri', 'N1') + ' → mở danh sách chuông', 'N1 ≥ 2 (có thông báo chưa đọc). N1 = 0 → Blocked (chưa có thông báo để đánh dấu), chép danh sách'],
      ['Tìm nút / liên kết «Đánh dấu tất cả đã đọc» (nhãn khác → chép nhãn thật) trong danh sách chuông và bấm', 'Có nút → bấm được, không 5xx. Không có nút → ' + GHI('Q-HKG-238', 'chức năng đánh dấu tất cả đã đọc') + ', dừng ở bước 5, vẫn dọn'],
      ['Đọc huy hiệu chuông và kiểu từng thông báo trong danh sách', 'Huy hiệu về 0 hoặc ẩn; mọi thông báo ở kiểu đã đọc'],
      ['F5 rồi đọc lại huy hiệu chuông', 'Vẫn 0 hoặc ẩn (trạng thái được lưu, không phải chỉ đổi ở màn)'],
      DON('TCH_21')], 'Positive'),

  t('HKG_TCH_22', 'Phiên không mời thanh_vien: chu_tri nhận thông báo (đối chứng), thanh_vien không nhận, số chuông thanh_vien không đổi', P.concat([PRE_CS2, PRE_CS3, QUY_UOC, PRE_N0]), TD('TCH_22', ' · phiên: Chủ trì chu_tri, Thư ký, Hỗ trợ; không có thanh_vien'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [DOC_SO('chu_tri', 'N0_ct'), 'Có chuông «Thông báo» + huy hiệu số ([Observed KS 2026-10-09]). Không thấy → Blocked (E-02), dừng case'],
      [CS3('thanh_vien'), 'Cửa sổ 3 ở Trang chủ thanh_vien'],
      [DOC_SO('thanh_vien', 'N0_tv') + ' → mở danh sách chuông và chép tiêu đề các thông báo đang có', 'Có N0_tv và danh sách để so sánh sau'],
      [DUNG_CT('TCH_22'), OK_CB('TCH_22') + ', thành phần: Chủ trì chu_tri, Thư ký, Hỗ trợ (không có thanh_vien)'],
      [F5_SO('chu_tri', 'N1_ct') + ' (cửa sổ 2)', 'N1_ct = N0_ct + 1 (đối chứng: nguồn thông báo có thật). N1_ct = N0_ct → Blocked vế thanh_vien (R-59), chưa kết luận'],
      [F5_SO('thanh_vien', 'N1_tv') + ' (cửa sổ 3) → mở danh sách chuông', 'N1_tv = N0_tv; danh sách không có thông báo nhắc ' + PH('TCH_22') + '. Có thông báo hoặc số tăng → Failed (thanh_vien không phải thành phần phiên)'],
      DON('TCH_22', '; đóng cửa sổ 3 (đăng xuất `thanh_vien` trước khi đóng)')], 'Security'),

  t('HKG_TCH_23', 'Phiên đã «Hủy phiên họp»: chu_tri có thông báo hủy không (ghi nhận); bấm lại thông báo mời cũ → không 5xx, không trắng trang, ghi nhận đích', P.concat([PRE_CS2, QUY_UOC, PRE_CHUONG, PRE_VDP29]), TD('TCH_23'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [DUNG('TCH_23'), OK_CB('TCH_23')],
      [MO_CHUONG('chu_tri') + ' (sau F5)', 'Có ' + C.TB('TCH_23') + ' (thông báo mời). Không có → Blocked'],
      ['Ở cửa sổ chính `admin_A`: ' + SUA_PHIEN('TCH_23').replace('`QA-AUTOTEST TCH_23 <RUN_ID> Phiên`', PH('TCH_23')) + ' → bấm «Hủy phiên họp» → xác nhận', 'Phiên chuyển trạng thái hủy (D-08)'],
      ['Ở cửa sổ 2 nhấn F5, đọc huy hiệu chuông và danh sách', GHI('Q-HKG-238', 'chu_tri có nhận thông báo hủy phiên không; thông báo mời cũ bị gỡ hay giữ (mục h)')],
      ['Bấm vào thông báo mời cũ nhắc tiêu đề ' + PH('TCH_23') + ' (nếu danh sách còn)', 'Không 5xx, không trắng trang, không stack trace (R-28). ' + GHI('Q-HKG-20', 'đích khi bấm thông báo của phiên đã hủy') + '. Thông báo đã bị gỡ → ghi nhận, đạt phần này'],
      DON('TCH_23')], 'Negative'),

  t('HKG_TCH_24', 'Hai phiên mời chu_tri liên tiếp → số chuông tăng 2; cả hai thông báo có trong danh sách', P.concat([PRE_CS2, QUY_UOC, PRE_N0, PRE_CHIEU]), TD('TCH_24', KHUNG_RIENG + ' · hai phiên ' + PH('TCH_24', ' Phiên 1') + ', ' + PH('TCH_24', ' Phiên 2') + ' (dựng tuần tự, Phiên 2 sau)'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [DOC_SO('chu_tri', 'N0'), 'Có chuông «Thông báo» + huy hiệu số ([Observed KS 2026-10-09]). Không thấy → Blocked (E-02), dừng case'],
      [DUNG('TCH_24', ' Phiên 1'), OK_CB('TCH_24', ' Phiên 1')],
      [DUNG_CHIEU('TCH_24', ' Phiên 2'), OK_CB('TCH_24', ' Phiên 2')],
      [F5_SO('chu_tri', 'N1'), 'N1 = N0 + 2 (cùng cách đếm HKG_TCH_17). N1 = N0 + 1 → Failed, chép số'],
      [MO_CHUONG('chu_tri'), 'Có hai thông báo ' + PH('TCH_24', ' Phiên 1') + ' và ' + PH('TCH_24', ' Phiên 2') + '. Chép thứ tự trên xuống dưới vào evidence; thứ tự không chấm cho tới khi ' + GHI('Q-HKG-238', 'thứ tự danh sách chuông (mục e)')],
      DON('TCH_24')], 'Positive'),

  t('HKG_TCH_25', 'Chuông khi không còn thông báo chưa đọc: huy hiệu ẩn / hiện 0; danh sách rỗng → chép chữ', [PRE_DN('chu_tri'), QUY_UOC, '- Đưa chuông về “không còn chưa đọc” bằng cách đọc thông báo của chính `chu_tri` (HKG_TCH_20 / HKG_TCH_21); khảo sát 2026-10-09 chu_tri đang có 63 trên huy hiệu ([Observed KS 2026-10-09]) → ưu tiên «Đánh dấu tất cả đã đọc» nếu có, không có thì chép số còn lại và dừng ở mức đọc được trong thời lượng case, vế «không còn chưa đọc» Blocked. Hai case đó Blocked (không có cơ chế đánh dấu đã đọc) → case này Blocked, không xóa thông báo của ai'], KHONG_TAO + ' (chỉ đổi trạng thái đã đọc thông báo của chu_tri, không có dữ liệu tiền tố QA-AUTOTEST để dọn)',
    [[VAO_SAN('chu_tri'), 'URL `/admin`'],
      [MO_CHUONG('chu_tri').replace('Ở cửa sổ của `chu_tri`', 'Ở cửa sổ hiện tại') + '; chép số chưa đọc hiện tại', 'Danh sách mở (không có chuông → Blocked)'],
      ['Đọc hết thông báo chưa đọc bằng cách đã dùng ở HKG_TCH_20 / 21 (bấm từng thông báo hoặc «Đánh dấu tất cả đã đọc») cho tới khi không còn kiểu chưa đọc', 'Mọi thông báo ở kiểu đã đọc'],
      ['F5 rồi đọc huy hiệu chuông', 'Huy hiệu ẩn hoặc hiện 0 (ghi cái nào: ' + GHI('Q-HKG-238', 'huy hiệu khi không còn chưa đọc: ẩn hay hiện 0') + '). Hiện số khác 0 khi không còn thông báo chưa đọc → Failed'],
      ['Mở danh sách chuông', 'Chép nguyên văn: còn thông báo cũ ở kiểu đã đọc, hoặc chữ trạng thái rỗng; không 5xx, không trắng trang; ' + CT]], 'Boundary'),

  t('HKG_TCH_26', 'chu_tri đang đứng ở Trang chủ (không F5) khi phiên mời được Công bố: ghi nhận chuông tự cập nhật hay phải F5', P.concat([PRE_CS2, QUY_UOC, PRE_N0]), TD('TCH_26'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri; không nhấn F5, không bấm gì ở cửa sổ này từ đây tới bước 5'],
      [DOC_SO('chu_tri', 'N0'), 'Có chuông «Thông báo» + huy hiệu số ([Observed KS 2026-10-09]). Không thấy → Blocked (E-02), dừng case'],
      ['Ở cửa sổ chính: ' + W.MO_PHIEN + ' → ' + W.CB('TCH_26', '', H).slice(0, 2).join(' → ') + ' → đăng xuất, đăng nhập `quan_ly` → mở Phiên họp → tìm ' + PH('TCH_26') + ' → Sửa, dừng ở form (chưa bấm «Công bố»); xếp cửa sổ 2 (chu_tri) cạnh cửa sổ chính để thấy cả hai', 'Phiên ở «Chờ duyệt»; quan_ly đang ở form Sửa phiên, thấy nút «Công bố»; thấy được huy hiệu chuông ở cửa sổ 2'],
      ['Bật đồng hồ bấm giờ, bấm «Công bố» ở cửa sổ chính và ghi giờ bấm (hh:mm:ss)', 'Phiên sang «Công bố»; có giờ bấm'],
      ['Nhìn huy hiệu chuông ở cửa sổ 2 trong 60 giây (không nhấn F5; 60 giây chỉ là cửa sổ quan sát, không phải ngưỡng), ghi số giây tới khi số đổi; không đổi sau 60 giây → ghi «không tự cập nhật»', GHI('Q-HKG-238', 'chuông có tự cập nhật không F5 hay không (và độ trễ nếu có)') + '. Không có yêu cầu nên số đổi hay không đổi đều không Failed'],
      ['Nhấn F5 ở cửa sổ 2 rồi đọc huy hiệu chuông', 'Số = N0 + 1 (đối chứng: thông báo có thật; ≠ → xử lý như HKG_TCH_17)'],
      DON('TCH_26')], 'Exploratory'),

  t('HKG_TCH_27', 'Phiên có tiêu đề chứa `<img src=x onerror=…>` Công bố mời chu_tri: danh sách chuông và thẻ Trang chủ hiện dạng chữ, không chạy script', [LANE_SEC].concat(P, [PRE_CS2, QUY_UOC]), TD('TCH_27', '').replace(/phiên `[^`]*`/, 'phiên ' + XSS_T('TCH_27') + ' (tiêu đề là dữ liệu thăm dò XSS — K-02)'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri; chép tiêu đề tab hiện tại (≠ «XSS»)'],
      [DUNG('TCH_27', ' Phiên ' + W.XSS), OK_CB('TCH_27', ' Phiên ' + W.XSS) + '. Form từ chối tiêu đề có `<` bằng thông báo hợp lệ → chép chữ thông báo, ghi nhận, dừng case (không phải bug), vẫn dọn'],
      ['Ở cửa sổ 2 nhấn F5; đọc thẻ phiên ở Trang chủ; F12 › Elements, tìm thẻ `<img src=x>` trong vùng thẻ phiên', 'Thẻ hiện nguyên chuỗi `<img src=x onerror=…>` dạng chữ (hoặc đã mã hóa); trong DOM không có phần tử `<img src=x>` do tiêu đề sinh ra; tiêu đề tab vẫn ≠ «XSS»; không hộp thoại'],
      [MO_CHUONG('chu_tri'), 'Thông báo nhắc tiêu đề dạng chữ; DOM danh sách chuông không có `<img src=x>`; tiêu đề tab ≠ «XSS». Tab đổi thành «XSS» ở bất kỳ bước nào → Failed (XSS lưu trữ), chụp màn hình + DOM. Không có chuông hoặc không có thông báo nhắc phiên XSS → vế chuông Blocked (R-55, chờ HKG_TCH_17 / 18), vế thẻ Trang chủ (bước 3) vẫn chấm'],
      DON('TCH_27')], 'Security'),

  // ───────── UC-05 Tải ứng dụng ─────────
  t('HKG_TCH_28', 'chu_tri bấm «Tải ứng dụng»: ghi nhận hành vi (tải tệp / mở trang / mã QR), tên tệp, URL; không 5xx, không trang trắng', [PRE_DN('chu_tri'), QUY_UOC_MENU, NET, '- Tệp tải về (nếu có) lưu vào thư mục tạm của máy chạy; không đưa vào repo (D-04); xóa khỏi máy sau case'], KHONG_TAO + ' · tệp tải về (nếu có) xóa khỏi thư mục tải sau case, đọc lại thư mục để xác nhận',
    [[MO_TC, 'URL `/admin`; menu trái có mục «Tải ứng dụng» (Observed KS 2026-10-08, wave 6 §6; mọi alias [Observed KS 2026-10-09]); thẻ «Lối tắt» ở Trang chủ cũng có «Tải ứng dụng — Trải nghiệm iMeeting trên thiết bị di động» ([Observed KS 2026-10-09]), hành vi khi bấm chưa quan sát'],
      ['Bấm mục «Tải ứng dụng» ở menu trái', GHI('Q-HKG-239', 'hành vi mục «Tải ứng dụng»: tải tệp APK / mở trang cửa hàng / hiện mã QR / chọn hệ điều hành') + '. Chép: URL sau bấm, tên tệp và dung lượng (nếu tải), mã HTTP ở Network. Mã 4xx / 5xx hoặc trang trắng → Failed (D-06, D-07: APK)'],
      ['Nếu hiện trang / popup: đọc nguyên văn mọi nhãn, nút, mã QR', 'Chép nguyên văn; ' + CT],
      'Sau case (chạy bất kể kết quả): xóa tệp đã tải khỏi thư mục tải (nếu có) rồi đọc lại thư mục → không còn tệp tải của case (D-01, D-02)'], 'Exploratory'),

  // ───────── UC-06 Giao diện chung ─────────
  t('HKG_TCH_29', 'Tổng thể Trang chủ: font, căn lề, chính tả mọi nhãn menu / header / thẻ; tiêu đề tab trình duyệt; Tab / Shift+Tab đi qua menu, chuông, thẻ', P, TD('TCH_29'),
    [[DUNG('TCH_29'), OK_CB('TCH_29')],
      [VAO_TC('chu_tri'), 'URL `/admin`, có ' + THE('TCH_29')],
      ['Chụp Trang chủ ở 100%; đọc mọi nhãn menu, header, thẻ', 'Nhãn, thẻ cùng font, căn lề thẳng, không chồng chữ, không bị cắt; ' + CT + '. Đối chiếu nhãn Trang chủ đã quan sát: ' + BO_CUC_OBS + '. ' + NGHI_DANG_DIEN_RA],
      ['Đọc tiêu đề tab trình duyệt', 'Chép nguyên văn; có chữ nghĩa (không rỗng, không phải địa chỉ URL trần); lệch tên hệ → ghi nhận'],
      ['Nhấn Tab liên tục từ đầu trang tới hết trang, ghi thứ tự các control nhận tiêu điểm; Shift+Tab ngược lại', 'Mọi control tương tác (mục menu, chuông, menu người dùng, thẻ phiên) nhận được tiêu điểm và nhìn thấy khung tiêu điểm; ghi nhận thứ tự thực tế; tiêu điểm không rơi vào phần tử ẩn / không dừng ở bẫy bàn phím'],
      DON('TCH_29')], 'UI'),

  t('HKG_TCH_30', 'F5 trên Trang chủ → vẫn `/admin`, cùng nội dung, không về trang đăng nhập', [PRE_DN('chu_tri')], KHONG_TAO,
    [[VAO_SAN('chu_tri'), 'URL `/admin`; chép các khối đang hiện'],
      ['Nhấn F5', 'URL vẫn `/admin`; không về `/auth/login`; không trắng trang'],
      ['Đọc lại các khối và menu trái', 'Cùng bộ mục menu và cùng các khối với bước 1 (khác chỉ ở dữ liệu tự đổi theo thời gian); vẫn đăng nhập chu_tri (tên hiển thị không đổi)']], 'Positive'),

  t('HKG_TCH_31', 'Thu nhỏ cửa sổ (rộng ~800 px) và zoom 80% / 200%: ghi nhận menu, chuông, thẻ có vỡ / bị che không', P, TD('TCH_31'),
    [[DUNG('TCH_31'), OK_CB('TCH_31')],
      [VAO_TC('chu_tri'), 'URL `/admin`, có ' + THE('TCH_31')],
      ['Thu cửa sổ về rộng khoảng 800 px (F12 › thiết bị hoặc kéo cửa sổ), chụp màn hình', GHI('Q-HKG-70', 'yêu cầu responsive / kích thước cửa sổ tối thiểu') + '. Chép: menu trái còn hay thu lại, chuông và menu người dùng còn bấm được không, thẻ có bị che / tràn ngang'],
      ['Ctrl+- tới 80%, chụp; Ctrl++ tới 200%, chụp; Ctrl+0', GHI('Q-HKG-70', 'bố cục ở 80% và 200% (chồng, che, tràn ngang, mất control)') + '. Chép nguyên văn hiện tượng kèm ảnh; không chấm Pass/Fail về bố cục. Sàn chấm được: không 5xx, không trắng trang, vẫn bấm được «Trang chủ» ở 100% sau Ctrl+0'],
      DON('TCH_31')], 'UI'),

  // ───────── Bổ sung sau review Jordan W7 (R-64: nối cuối) ─────────
  t('HKG_TCH_32', 'Phiên ở Chờ duyệt (chưa Công bố) mời chu_tri → Trang chủ và chuông chu_tri không có gì mới; sau khi quan_ly Công bố thì thẻ và thông báo xuất hiện', P.concat([PRE_CS2, QUY_UOC, PRE_N0]), TD('TCH_32').replace('Công bố, ngày mai', 'đưa tới Chờ duyệt rồi mới Công bố, ngày mai'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [DOC_SO('chu_tri', 'N0'), 'Có chuông «Thông báo» + huy hiệu số ([Observed KS 2026-10-09]). Không thấy → Blocked (E-02), dừng case'],
      ['Ở cửa sổ chính (`admin_A`): ' + W.MO_PHIEN + ' → ' + W.CB('TCH_32', '', H).slice(0, 2).join(' → ') + ' (dừng ở Chờ duyệt, chưa Công bố)', 'Phiên ' + PH('TCH_32') + ' ở «Chờ duyệt» trên lưới Phiên họp'],
      [F5_SO('chu_tri', 'N1') + ' → mở danh sách chuông', 'N1 = N0; danh sách không có ' + C.TB('TCH_32') + '. Có thông báo nhắc phiên chưa Công bố → Failed (README §1: thông báo mời gửi khi Công bố)'],
      ['Ở cửa sổ 2 bấm ' + TC + ' (nếu chưa ở đó), tìm thẻ phiên theo tiêu đề', GHI('Q-HKG-237', 'phiên chưa Công bố (Chờ duyệt) có hiện thành thẻ ở Trang chủ chu_tri không') + '. Chép kết quả'],
      [W.CONGBO('TCH_32', H), OK_CB('TCH_32')],
      [F5_SO('chu_tri', 'N2') + ' → mở danh sách chuông, tìm thẻ phiên ở Trang chủ', 'N2 = N0 + 1 và có ' + C.TB('TCH_32') + ' (đối chứng: nguồn thông báo có thật; không có → Blocked vế so sánh, R-59). ' + OK_THE('TCH_32')],
      DON('TCH_32')], 'Negative'),

  t('HKG_TCH_33', 'thanh_vien là Người tham gia của phiên Công bố → nhận thông báo mời (đối xứng dương của HKG_TCH_22); chu_tri làm đối chứng', P.concat([PRE_CS2, PRE_CS3, QUY_UOC, PRE_N0]), TD('TCH_33', ' · phiên đủ thành phần: Chủ trì chu_tri, Thư ký, Người tham gia thanh_vien, Hỗ trợ'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [DOC_SO('chu_tri', 'N0_ct'), 'Có chuông «Thông báo» + huy hiệu số ([Observed KS 2026-10-09]). Không thấy → Blocked (E-02), dừng case'],
      [CS3('thanh_vien'), 'Cửa sổ 3 ở Trang chủ thanh_vien'],
      [DOC_SO('thanh_vien', 'N0_tv'), 'Có N0_tv'],
      [DUNG('TCH_33'), OK_CB('TCH_33') + ', Người tham gia = thanh_vien'],
      [F5_SO('chu_tri', 'N1_ct') + ' (cửa sổ 2)', 'N1_ct = N0_ct + 1 (đối chứng). N1_ct = N0_ct → Blocked vế thanh_vien (R-59), chưa kết luận'],
      [F5_SO('thanh_vien', 'N1_tv') + ' (cửa sổ 3) → mở danh sách chuông', 'N1_tv = N0_tv + 1 và có ' + C.TB('TCH_33') + '. Thiếu → Failed (README §1: thông báo mời đến thành phần phiên); ' + GHI('Q-HKG-238', 'đối tượng nhận thông báo mời: chỉ Chủ trì hay mọi thành phần')],
      DON('TCH_33', '; đóng cửa sổ 3 (đăng xuất `thanh_vien` trước khi đóng)')], 'Positive'),

  t('HKG_TCH_34', 'Sau khi phiên bị Hủy rồi Xóa: bấm thông báo mồ côi trong chuông chu_tri → không 5xx, không trắng trang; ghi nhận đích', P.concat([PRE_CS2, QUY_UOC, PRE_CHUONG, PRE_VDP29]), TD('TCH_34'),
    [[CS2('chu_tri'), 'Cửa sổ 2 ở Trang chủ chu_tri'],
      [DUNG('TCH_34'), OK_CB('TCH_34')],
      [MO_CHUONG('chu_tri') + ' (sau F5)', 'Có ' + C.TB('TCH_34') + '. Không có → Blocked'],
      ['Ở cửa sổ chính `admin_A`: ' + SUA_PHIEN('TCH_34').replace('`QA-AUTOTEST TCH_34 <RUN_ID> Phiên`', PH('TCH_34')) + ' → «Hủy phiên họp» → xác nhận → ' + W.PHIEN_XOA.replace(/<MÃ>/g, 'TCH_34') + ' → tìm lại `QA-AUTOTEST TCH_34 <RUN_ID>`', '0 dòng (phiên đã xóa). Còn dòng → CLEANUP_FAILED, dừng'],
      ['Ở cửa sổ 2 nhấn F5, mở danh sách chuông, bấm vào ' + C.TB('TCH_34') + ' nếu còn; ghi URL đích và chữ lỗi (nếu có)', 'Không 5xx, không trắng trang, không stack trace (R-28). ' + GHI('Q-HKG-20', 'đích khi bấm thông báo của phiên đã xóa') + '. Thông báo đã bị gỡ → ghi nhận, đạt phần này'],
      'Sau case (chạy bất kể kết quả): đóng cửa sổ ẩn danh; thông báo của phiên đã xóa là dữ liệu không xóa được của chu_tri → bấm đánh dấu đã đọc cho thông báo `QA-AUTOTEST TCH_34 <RUN_ID> Phiên` (nếu còn), đọc lại danh sách xác nhận không còn kiểu chưa đọc của case (D-01, D-02); phiên đã xóa ở bước 4, không còn dòng `QA-AUTOTEST TCH_34 <RUN_ID>` ở lưới Phiên họp'], 'Boundary'),

  t('HKG_TCH_35', 'Bấm logo / tên hệ thống ở header khi đang ở màn khác → về Trang chủ `/admin`', [PRE_DN('chu_tri'), QUY_UOC_MENU], KHONG_TAO,
    [[VAO_SAN('chu_tri'), 'URL `/admin`'],
      ['Bấm ' + W.MO_PHIEN, 'URL `/admin/meetings`'],
      ['Bấm logo hoặc tên hệ thống ở góc trái header', 'URL `/admin`, mục «Trang chủ» được làm nổi bật. Không có logo / tên bấm được → ghi nhận, không Failed (chưa quan sát, R-75)']], 'Positive'),

  // ───────── Miss sếp 18/11 — visual Trang chủ (CASE-LIST 20261118, QA duyệt «tất cả») ─────────
  t('HKG_TCH_36', 'Menu trái (sidebar mở đủ): mọi nhãn mục/con đọc đủ, không truncate `…`', [DN_ADMIN], KHONG_TAO,
    [[MO_TC, 'URL `/admin`; sidebar đang mở đủ (không thu gọn)'],
      [MO_NHOM, 'Chép đủ bộ mục'],
      ['Đọc từng nhãn mục và mục con; chụp sidebar', 'Không mục nào hiện `…` hoặc cắt giữa từ khiến không đọc được tên đầy đủ. Có cắt → Failed (miss sếp #1)']], 'UI'),

  t('HKG_TCH_37', 'Khối Lối tắt trên Trang chủ: căn hàng, không chồng/tràn; bấm từng lối → đúng URL', [DN_ADMIN, NET], KHONG_TAO,
    [[MO_TC, 'URL `/admin`; viewport 1440×900, zoom 100%'],
      ['Chụp và đọc khối «Lối tắt»', 'Các ô thẳng hàng, không chồng chữ, không tràn khung (miss sếp #2). Lệch → Failed'],
      ['Bấm lần lượt từng lối tắt; sau mỗi lần chép URL rồi Back về `/admin`', 'Mỗi lối mở màn hợp lệ, không 5xx, không trắng trang; nhãn khớp đích']], 'UI'),

  t('HKG_TCH_38', 'Trang chủ 1440×900: vùng hero + thống kê + lối tắt + phiên hôm nay — ghi nhận có bắt buộc scroll dọc không', [DN_ADMIN], KHONG_TAO,
    [[MO_TC, 'URL `/admin`; viewport 1440×900, zoom 100%; không mở modal'],
      ['Đọc `document.documentElement.scrollHeight` vs `clientHeight` (F12); chụp full viewport', 'Nếu design không cho scroll: scrollHeight ≤ clientHeight (+sai số thanh cuộn) → Pass; cần scroll để thấy hết hero/thống kê/lối tắt/phiên hôm nay → Failed (miss sếp #3). Design cho phép scroll → ' + GHI('Q-HKG-237', 'dashboard có được scroll không') + ', chỉ chấm sàn không trắng trang']], 'UI'),

];

module.exports = CASES;

// QA_CONFIRM_20261020: cập nhật gia tăng theo QA, giữ kết quả lịch sử.
const qaAccount=module.exports.find(x=>x.id==='HKG_TCH_16');qaAccount.prerequisites=qaAccount.prerequisites.replace('không có control → Blocked, Spec mismatch (R-75)','riêng Thông tin tài khoản bắt buộc có lối vào theo D-59; thiếu là FAIL');qaAccount.expectedResult=qaAccount.expectedResult.replace('Menu mở (nếu không có menu → Blocked, Spec mismatch — R-75)','Có lối vào Thông tin tài khoản; không có là FAIL theo D-59').replace('Không có mục này → Blocked, Spec mismatch','Không có lối vào Thông tin tài khoản → FAIL theo D-59; liên kết L-65 / ADO #8406');qaAccount.ref+=' · D-59 · L-65 / #8406';

// QA_CLOSEOUT_20261020: chỉ áp các ID đã được QA chốt, không regenerate.
require('./qa-decisions-20261020').apply(module.exports);
