// Sheet «Lịch họp» — phần A: HKG_LH_01…41 (UC-01 Lịch cá nhân: lối vào, phiên nào hiện · UC-02 Chế độ xem, điều hướng · UC-03 Ngày giờ, nội dung, màu sự kiện)
// Blueprint wave 7 (Cổng 2 — QA ủy quyền, D-30). Observed: results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md §6 (tiêu đề, mô tả, CHÚ THÍCH, Today…Agenda, menu).
// Mọi nhãn còn lại (popup sự kiện, màn lịch đơn vị…) chưa quan sát → câu dự phòng NHAN_KHAC (R-75). Phiên dựng bằng DUNG: `QA-AUTOTEST <MÃ> <RUN_ID> Phiên[ k]`.
const { GUIDUYET, CONGBO, PRE_UQ, DN_ADMIN, GHI, SAN, LANE_SEC, NET, NHAN_KHAC, MO_PHIEN, SUA_PHIEN, PHIEN_XOA, CB_NAY, XN, BV, MC, THE, TAO_PHONG, PHONG } = require('./_w7');
const {
  t, TIEP, GIO_FAIL, PRE_NHAN, TV, NUQ, PCNTT, PH, P, TD, KHONG_TAO, TP_KTV, DV, P204, TAO, HAU, DUNG, OK_CB, LICH, LDV, SK, MAU, GIO, POPUP,
  UQ_CN, DONGY, UQ_DV, P_UQ, P_DV, DON,
} = require('./lh-chung');

const PRE_TK = ['- Tài khoản dùng trong case (alias ở README dự án) đăng nhập được; thiếu → Blocked (K-02)'];
const PN = P.concat([NET]);
const M = (m, k = '') => [DUNG(m, k), OK_CB(m, k)];
const TD_TV = ['thanh_vien'];
// Tiêu đề phiên có thêm chuỗi thăm dò (hậu tố SAU RUN_ID — R-54): thay đúng đoạn «Tiêu đề = <PH>,» trong bước tạo
const TAO_X = (m, k, them) => TAO(m, k).replace(PH(m, k) + ',', PH(m, k) + ' ' + them + ',');
const DUNG_X = (m, k, them) => 'Dựng phiên Công bố: ' + [TAO_X(m, k, them), GUIDUYET(m, HAU(k)), CONGBO(m, HAU(k))].join(' → ');
const NGAY = (n, gio) => (n ? 'ngày mai + ' + n : 'ngày mai') + ' ' + gio;
const KHUNG = (n, a, b) => ({ bd: NGAY(n, a), kt: NGAY(n, b) });
const CHUA_PH = 'Chưa phản hồi';

module.exports = [
  // ───────── UC-01 Lịch họp cá nhân — lối vào và phiên được hiển thị ─────────
  t('HKG_LH_01', 'thanh_vien mở «Quản lý phiên họp › Lịch họp cá nhân»: tiêu đề «Quản lý lịch cá nhân», mô tả, CHÚ THÍCH 4 mục, thanh công cụ Today · Day · Week · Month · Year · Agenda', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → bấm menu «Quản lý phiên họp» → «Lịch họp cá nhân»', 'URL `/admin/meetings/scheduler`; trang mở, không 5xx, không trắng trang (Observed KS 2026-10-08, IMPACT §5.1)'],
      ['Đọc tiêu đề trang và dòng mô tả dưới tiêu đề', 'Tiêu đề «Quản lý lịch cá nhân»; có dòng mô tả về cuộc họp được mời tham dự hoặc nhận ủy quyền (Observed KS 2026-10-08); chép nguyên văn mô tả'],
      ['Đọc khối CHÚ THÍCH', 'Đủ 4 mục «Tham gia», «Chưa phản hồi», «Vắng mặt», «Được ủy quyền», mỗi mục có một ô màu (Observed KS 2026-10-08)'],
      ['Đọc thanh công cụ lịch', 'Đủ các nút Today · Day · Week · Month · Year · Agenda (Observed KS 2026-10-08) và nút chuyển trước / sau; chép nhãn từng nút'],
      'Không có bước dọn — case chỉ soi giao diện (Không tạo dữ liệu)'], 'Happy path'),

  t('HKG_LH_02', 'Mọi vai trò (chu_tri, thu_ky, ho_tro, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen, admin_A) có menu «Lịch họp cá nhân» và mở được cùng bố cục', PRE_TK, KHONG_TAO,
    ['chu_tri', 'thu_ky', 'ho_tro', 'quan_ly', 'nguoi_duyet_tl', 'nguoi_uy_quyen', 'admin_A'].map((a) => [
      'Đăng xuất, đăng nhập `' + a + '` → menu «Quản lý phiên họp › Lịch họp cá nhân» (`/admin/meetings/scheduler`) → chụp màn hình',
      'Menu có mục «Lịch họp cá nhân»; trang mở với tiêu đề «Quản lý lịch cá nhân», CHÚ THÍCH 4 mục và thanh công cụ như thanh_vien (HKG_LH_01); không trang trắng, không 5xx. Vai trò không có menu → Failed (IMPACT §5.1)',
    ]), 'Positive'),

  t('HKG_LH_03', 'Chính tả tiêu đề / mô tả / chú thích; zoom 80% và 200% không vỡ bố cục, chú thích không đè lịch', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → `/admin/meetings/scheduler` → Week; đọc từng chữ tiêu đề, mô tả, 4 mục CHÚ THÍCH, nhãn nút', 'Mọi chữ tiếng Việt có dấu, đúng chính tả; sai chính tả → Failed phần này (D-29); chép chữ tiếng Anh còn sót (xem HKG_LH_04)'],
      ['Ctrl+- tới 80%, chụp; Ctrl++ tới 200%, chụp; Ctrl+0', 'Thanh công cụ và CHÚ THÍCH không đè lên lưới lịch, nút không bị che; ở 200% cuộn được nếu tràn, không vỡ bố cục'],
      'Không có bước dọn — case chỉ soi giao diện (Không tạo dữ liệu)'], 'UI'),

  t('HKG_LH_04', 'Nhãn thanh công cụ lịch là tiếng Anh (Today / Day / Week / Month / Year / Agenda, Previous / Next) trên giao diện tiếng Việt — ghi nhận', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → `/admin/meetings/scheduler`; xác nhận giao diện đang ở tiếng Việt (menu trái tiếng Việt)', 'Menu trái, tiêu đề «Quản lý lịch cá nhân» bằng tiếng Việt'],
      ['Chép nhãn từng nút thanh công cụ và tên nút trước / sau (chuột phải › Inspect › `title` / `aria-label`); đọc tên thứ trong tuần và tên tháng ở lưới', GHI('Q-HKG-242', 'chữ tiếng Việt chuẩn cho nút Today / Day / Week / Month / Year / Agenda, Previous / Next, tên thứ, tên tháng') + '. Hiện trạng [Observed KS 2026-10-09]: nhãn thanh công cụ là tiếng Anh — Previous / Next / Today / Day / Week / Month / Year / Agenda (khoảng ngày vẫn dùng tên tháng tiếng Việt, «Tháng 10») → Spec mismatch + FAIL tiềm năng theo IMPACT §3, chuyển QA phân loại (H-02), không log bug'],
      'Không có bước dọn — case chỉ soi giao diện (Không tạo dữ liệu)'], 'UI'),

  t('HKG_LH_05', 'Tab / Shift+Tab qua thanh công cụ lịch: thứ tự focus, Enter trên «Today» / «Week» chuyển đúng', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → `/admin/meetings/scheduler`; bấm vào vùng trống đầu trang rồi nhấn Tab liên tục, ghi thứ tự focus qua các nút thanh công cụ', 'Focus đi qua từng nút theo thứ tự trái → phải, mỗi nút có viền focus nhìn thấy; không nút nào bị bỏ qua (Q-HKG-70: chuẩn accessibility chưa chốt → ghi nhận nếu lệch)'],
      ['Shift+Tab ngược lại hai lần', 'Focus lùi đúng thứ tự đã ghi ở bước 1'],
      ['Tab tới «Week», nhấn Enter; Tab tới «Today», nhấn Enter', 'Enter trên «Week» chuyển sang chế độ Week; Enter trên «Today» đưa lịch về khoảng chứa hôm nay'],
      'Không có bước dọn — case chỉ soi giao diện (Không tạo dữ liệu)'], 'UI'),

  t('HKG_LH_06', 'Ẩn danh mở `/admin/meetings/scheduler` → về đăng nhập; không có response API nào trả danh sách sự kiện / phiên', ['- Cửa sổ ẩn danh mới chưa đăng nhập; mở F12 › Network, tick «Preserve log» TRƯỚC bước 1 (R-17)'], KHONG_TAO,
    [['Trong cửa sổ ẩn danh chưa đăng nhập, mở thẳng `https://hopkhonggiay.ddns.net/admin/meetings/scheduler`', 'Trang chuyển về màn đăng nhập (URL `/auth/login`); không thấy lịch, tiêu đề «Quản lý lịch cá nhân» hay CHÚ THÍCH'],
      ['Lọc Network theo `scheduler`, `meeting`, `event`; đọc mọi response `/api/…` đã bắn', 'Không response nào có mã 2xx kèm danh sách phiên / sự kiện; chỉ 401 / 403 hoặc không có request dữ liệu; thân phản hồi không chứa tiêu đề phiên (R-14)'],
      'Không có bước dọn — không tạo dữ liệu (Không tạo dữ liệu)'], 'Security'),

  t('HKG_LH_07', 'Phiên Công bố mời thanh_vien hiện trên lịch thanh_vien; phiên Công bố cùng ngày KHÔNG mời thanh_vien không hiện (đối chứng: hiện ở lịch chu_tri)', P, TD('LH_07', ' · phiên A mời thanh_vien · phiên B đối chứng cùng Chủ trì / Thư ký / Hỗ trợ, KHÔNG có Người tham gia thanh_vien, Phòng 204 ' + PH('LH_07', 'B')),
    [[DUNG('LH_07', 'A'), OK_CB('LH_07', 'A')],
      [DUNG('LH_07', 'B', { tp: TP_KTV, phong: P204 }), OK_CB('LH_07', 'B') + ', Địa điểm Phòng 204, thành phần không có thanh_vien'],
      [LICH('chu_tri'), 'Lịch chu_tri có cả ' + SK('LH_07', 'A') + ' và ' + SK('LH_07', 'B') + ' (đối chứng: lịch hiển thị được phiên B nên “không thấy” ở bước sau là do không được mời, không phải do dụng cụ)'],
      [LICH('thanh_vien'), 'Lịch thanh_vien có ' + SK('LH_07', 'A') + ' ngày mai 09:00–11:00; KHÔNG có ' + SK('LH_07', 'B') + ' (R-59); tìm Agenda cũng không có'],
      DON(['thanh_vien', 'chu_tri'])], 'Positive'),

  t('HKG_LH_08', 'Phiên Bản nháp / Chờ duyệt / Từ chối duyệt có thanh_vien trong thành phần: ghi nhận có hiện trên lịch không', P, TD('LH_08', ' · 3 phiên: Bản nháp ' + PH('LH_08', 'N') + ', Chờ duyệt ' + PH('LH_08', 'C') + ', Từ chối ' + PH('LH_08', 'T')),
    [['Bấm «Thêm mới» tạo phiên Bản nháp: ' + TAO('LH_08', 'N'), 'Phiên ' + PH('LH_08', 'N') + ' ở «Bản nháp»'],
      ['Tạo ' + TAO('LH_08', 'C') + ' → Tìm ' + PH('LH_08', 'C') + ' → Sửa → «Gửi Duyệt»', 'Phiên ' + PH('LH_08', 'C') + ' ở «Chờ duyệt»'],
      ['Tạo ' + TAO('LH_08', 'T') + ' → «Gửi Duyệt» → đăng xuất, đăng nhập `quan_ly` → tìm ' + PH('LH_08', 'T') + ' → Sửa → nút từ chối duyệt (chép nhãn thật, Q-HKG-98; nhập lý do `QA-AUTOTEST LH_08 <RUN_ID> lý do` nếu hỏi) → đăng xuất, đăng nhập lại `admin_A`', 'Phiên ' + PH('LH_08', 'T') + ' ở trạng thái bị từ chối (chép nhãn trạng thái)'],
      [LICH('thanh_vien'), 'Không hiện Bản nháp / Chờ duyệt / Từ chối trên lịch (D-99 / D-36 R-37 / Q-HKG-241: lịch chỉ hiện phiên Công bố (+ Đang diễn ra / Hoàn thành). Hiện các trạng thái đó → Failed)'],
      DON(TD_TV)], 'Business rule'),

  t('HKG_LH_09', 'Phiên Công bố rồi bị Hủy (chưa xóa): ghi nhận còn trên lịch thanh_vien không; còn thì bấm vào thấy trạng thái «Đã hủy»', P, TD('LH_09'),
    [M('LH_09'),
      [LICH('thanh_vien'), 'Trước khi hủy: có ' + SK('LH_09') + ' (đối chứng, tiền đề của bước sau)'],
      ['Đăng xuất, đăng nhập `admin_A` → ' + SUA_PHIEN('LH_09') + ' → «Hủy phiên họp» → xác nhận (chép hộp thoại; lý do nếu hỏi: `QA-AUTOTEST LH_09 <RUN_ID> lý do`)', 'Phiên ở trạng thái «Đã hủy» (D-08) — chưa bấm Xóa'],
      [LICH('thanh_vien'), GHI('Q-HKG-241', 'phiên Đã hủy còn hay mất trên lịch thanh_vien') + '. Nếu còn: ' + SK('LH_09') + ' bấm vào (' + 'popup / màn chờ' + ') thấy trạng thái «Đã hủy»; thấy «Công bố» → Failed'],
      DON(TD_TV)], 'Exploratory'),

  t('HKG_LH_10', 'admin_A tạo phiên nhưng không có trong thành phần: ghi nhận phiên có trên lịch cá nhân admin_A không', P, TD('LH_10'),
    [M('LH_10'),
      [LICH('admin_A'), GHI('Q-HKG-241', ' ' + SK('LH_10') + ' có trên lịch cá nhân admin_A hay không (admin_A chỉ là người tạo, không là Chủ trì / Thư ký / Người tham gia)')],
      DON(['admin_A'])], 'Exploratory'),

  t('HKG_LH_11', 'thanh_vien được mời cá nhân và đơn vị «Phòng Công nghệ thông tin» (có thanh_vien) cũng được mời: ghi nhận lịch cá nhân 1 hay 2 sự kiện', P, TD('LH_11', ' · thêm Người tham gia đơn vị «' + PCNTT + '»'),
    [['Dựng phiên Công bố mời cả cá nhân thanh_vien lẫn đơn vị: ' + [TAO('LH_11', '', { them: DV }), GUIDUYET('LH_11', HAU('')), CONGBO('LH_11', HAU(''))].join(' → '), OK_CB('LH_11') + ', thành phần có thanh_vien và đơn vị «' + PCNTT + '»'],
      [LICH('thanh_vien'), GHI('Q-HKG-241', 'đếm số sự kiện ' + PH('LH_11') + ' trên lịch thanh_vien (1 hay 2; D-22: mọi tài khoản thuộc Phòng CNTT; Q-HKG-123 tương tự ở ủy quyền) và nếu 2 thì ghi màu từng sự kiện')],
      DON(TD_TV)], 'Exploratory'),

  t('HKG_LH_12', 'chu_tri vừa là Chủ trì vừa được chọn thêm ở Người tham gia (nếu form cho chọn) → lịch chu_tri chỉ 1 sự kiện', P, TD('LH_12', ' · thử thêm «QA-AUTOTEST Chủ trì» vào ô Người tham gia'),
    [['Bấm «Thêm mới» → ' + TAO('LH_12', '', { them: ' → ở ô «Người tham gia» gõ «QA-AUTOTEST Chủ trì» và thử chọn' }).replace('Bấm «Thêm mới» → ', ''), 'Ghi nhận: form chặn chọn trùng người (chép chữ chặn) hay cho chọn. Không cho chọn → ghi lại, phần lịch ở bước sau Not applicable (README §11: một người nhiều vai); cho chọn → giữ và Lưu'],
      ['Tìm ' + PH('LH_12') + ' → Sửa → «Gửi Duyệt»; ' + CONGBO('LH_12', HAU('')), OK_CB('LH_12')],
      [LICH('chu_tri'), 'Chỉ khi bước 1 cho chọn trùng: lịch chu_tri có đúng 1 sự kiện ' + PH('LH_12') + ' (không nhân đôi); bước 1 không cho chọn → Not applicable, ghi lý do'],
      DON(['chu_tri'])], 'Exploratory'),

  t('HKG_LH_13', 'nguoi_duyet_tl là Người duyệt tài liệu của chủ đề (không trong thành phần) → phiên Công bố hiện trên lịch cá nhân nguoi_duyet_tl', P, TD('LH_13', ' · nội dung ND1 `ND1 QA` có Người duyệt tài liệu = «QA-AUTOTEST Người duyệt TL» (không trong thành phần)'),
    [['Dựng phiên Công bố, ở tab Nội dung thêm ND1 `ND1 QA` ngày mai 09:00–10:00 và chọn Người duyệt tài liệu = «QA-AUTOTEST Người duyệt TL» (chưa quan sát vị trí ô — ' + NHAN_KHAC + '): ' + [TAO('LH_13', '', { them: ', tab Nội dung: Thêm nội dung ND1 = `ND1 QA` ngày mai 09:00–10:00 với Người duyệt tài liệu = «QA-AUTOTEST Người duyệt TL»' }), GUIDUYET('LH_13', HAU('')), CONGBO('LH_13', HAU(''))].join(' → '), OK_CB('LH_13') + '; «QA-AUTOTEST Người duyệt TL» không có trong Chủ trì / Thư ký / Người tham gia / Hỗ trợ'],
      [LICH('nguoi_duyet_tl'), GHI('Q-HKG-49', SK('LH_13') + ' có hiện trên lịch nguoi_duyet_tl hay không (UC «Xem lịch cá nhân - Người chuẩn bị và người duyệt tài liệu» kỳ vọng có; IMPACT 2026-10-06 ghi không thấy)')],
      DON(['nguoi_duyet_tl'])], 'Exploratory'),

  // ───────── UC-02 Chế độ xem và điều hướng ─────────
  t('HKG_LH_14', 'Week: hai phiên ngày mai và ngày mai + 1 nằm đúng hai cột ngày, đúng khung giờ', P, TD('LH_14', ' · phiên A ngày mai 09:00–11:00, phiên B ngày mai + 1 09:00–11:00'),
    [M('LH_14', 'A'), [DUNG('LH_14', 'B', KHUNG(1, '09:00', '11:00')), OK_CB('LH_14', 'B')],
      [LICH('thanh_vien'), 'Week hiện 7 cột ngày; ' + SK('LH_14', 'A') + ' ở cột ngày mai, khối từ 09:00 tới 11:00; ' + SK('LH_14', 'B') + ' ở cột ngày mai + 1 cùng khung giờ. (Nếu ngày mai + 1 sang tuần sau → bấm Next để thấy B.) ' + GIO],
      DON(TD_TV)], 'Positive'),

  t('HKG_LH_15', 'Day: chuyển sang Day, tới ngày mai → sự kiện chiếm đúng 09:00–11:00, ngày khác không có', P, TD('LH_15', ' · phiên A ngày mai 09:00–11:00, phiên B ngày mai + 1 09:00–11:00'),
    [M('LH_15', 'A'), [DUNG('LH_15', 'B', KHUNG(1, '09:00', '11:00')), OK_CB('LH_15', 'B')],
      [LICH('thanh_vien') + ' → bấm «Day» → Next / Previous tới đúng ngày mai', 'Day hiện đúng ngày mai (đọc tiêu đề khoảng); chỉ ' + SK('LH_15', 'A') + ' chiếm từ 09:00 tới 11:00; không có ' + SK('LH_15', 'B') + ' (Observed KS 2026-10-08: nút Day). ' + GIO],
      ['Bấm Next một lần', 'Day hiện ngày mai + 1: chỉ có ' + SK('LH_15', 'B') + ', không có ' + SK('LH_15', 'A')],
      DON(TD_TV)], 'Positive'),

  t('HKG_LH_16', 'Month: ô ngày mai có sự kiện của phiên; ô ngày mai + 1 (không phiên QA) không có sự kiện QA', P, TD('LH_16', ' · phiên A ngày mai 09:00–11:00, phiên B ngày mai + 2 09:00–11:00 (đối chứng nguồn, ngày mai + 1 để trống)'),
    [M('LH_16'), [DUNG('LH_16', 'B', KHUNG(2, '09:00', '11:00')), OK_CB('LH_16', 'B')],
      [LICH('thanh_vien') + ' → bấm «Month» → tới tháng chứa ngày mai', 'Month hiện đúng tháng chứa ngày mai (đọc tiêu đề khoảng; ngày mai + 2 sang tháng sau thì bấm Next để thấy); ô ngày mai có ' + SK('LH_16') + '; ô ngày mai + 2 có sự kiện ' + PH('LH_16', 'B') + ' (lưới hiện đúng ô); ô ngày mai + 1 không có sự kiện nào chứa «QA-AUTOTEST LH_16 <RUN_ID>» (Observed KS 2026-10-08: nút Month)'],
      DON(TD_TV)], 'Positive'),

  t('HKG_LH_17', 'Year: ghi nhận cách đánh dấu ngày có phiên; bấm ngày mai → ghi nhận chuyển tới chế độ nào', P, TD('LH_17'),
    [M('LH_17'),
      [LICH('thanh_vien') + ' → bấm «Year» → tới năm chứa ngày mai', GHI('Q-HKG-242', 'cách Year đánh dấu ngày có phiên (chấm màu / số / không đánh dấu) — chép mô tả và chụp ô ngày mai')],
      ['Bấm ô ngày mai trong Year', GHI('Q-HKG-242', 'bấm ngày ở Year chuyển sang chế độ nào (Day / Month / Agenda / không đổi) và ngày hiển thị')],
      DON(TD_TV)], 'Exploratory'),

  t('HKG_LH_18', 'Agenda: liệt kê phiên ngày mai kèm giờ; hai phiên tạo ngược thứ tự (14:00 trước, 09:00 sau) hiện theo giờ tăng dần', P, TD('LH_18', ' · phiên A ngày mai 14:00–15:00 (tạo trước), phiên B ngày mai 09:00–10:00 (tạo sau)'),
    [[DUNG('LH_18', 'A', KHUNG(0, '14:00', '15:00')), OK_CB('LH_18', 'A')], [DUNG('LH_18', 'B', KHUNG(0, '09:00', '10:00')), OK_CB('LH_18', 'B')],
      [LICH('thanh_vien') + ' → bấm «Agenda» (nếu Agenda chưa tới ngày mai thì Next tới đó)', 'Agenda liệt kê ngày mai kèm giờ từng phiên; ' + SK('LH_18', 'B') + ' (09:00) nằm TRƯỚC ' + SK('LH_18', 'A') + ' (14:00) dù A được tạo trước (checklist 15: thứ tự); mỗi dòng có giờ bắt đầu – kết thúc (Observed KS 2026-10-08: nút Agenda). ' + GIO],
      DON(TD_TV)], 'Positive'),

  t('HKG_LH_19', 'Agenda ở khoảng không có phiên → trạng thái rỗng: chép nguyên văn, không 5xx', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → `/admin/meetings/scheduler` → bấm «Agenda» → bấm Next tối đa 12 lần, mỗi lần chờ tới khi vùng nội dung ngừng tải; dừng ở khoảng đầu tiên không có dòng sự kiện nào (ghi khoảng ngày). Không tìm được khoảng rỗng trong 12 lần → Not applicable, ghi lý do', 'Agenda đổi khoảng theo từng lần Next, không 5xx'],
      ['Đọc vùng nội dung Agenda ở khoảng rỗng', GHI('Q-HKG-242', 'chữ trạng thái rỗng của Agenda: chép nguyên văn chữ ở vùng nội dung sau khi hết tải; chữ tiếng Anh “No events” → ghi Spec mismatch') + ' Chữ chép được KHÔNG phải «Đang tải…»; trước đó khoảng liền kề có sự kiện (đối chứng: Agenda đọc được dữ liệu); không dòng sự kiện lạ.'],
      'Không có bước dọn — case chỉ đọc (Không tạo dữ liệu)'], 'Exploratory'),

  t('HKG_LH_20', 'Chế độ mặc định khi mở, ngày đầu tuần, định dạng tiêu đề khoảng ngày và định dạng giờ trên sự kiện: ghi nhận', P, TD('LH_20'),
    [M('LH_20'),
      ['Đăng xuất, đăng nhập `thanh_vien` trong cửa sổ ẩn danh mới → menu «Lịch họp cá nhân» (lần đầu, chưa bấm nút nào)', GHI('Q-HKG-242', 'chế độ mặc định khi mở lịch (Day / Week / Month / Agenda), khoảng ngày hiển thị') + '; ngày đầu tuần và định dạng tiêu đề khoảng ngày đã có [Observed KS 2026-10-09]: tuần bắt đầu Chủ nhật, tiêu đề kiểu «04 - 10 Tháng 10 2026» (04/10/2026 là Chủ nhật) — đối chiếu, lệch thì ghi nhận, không tự chấm'],
      ['Bấm Week → tới tuần chứa ngày mai → đọc giờ trên ' + SK('LH_20'), GHI('Q-HKG-242', 'định dạng giờ trên ô sự kiện (24h / 12h AM-PM) — brief: không tự đặt chuẩn; popup sự kiện đã có [Observed KS 2026-10-09]: «09/10/2026 • 11:38 - 15:38» (dd/MM/yyyy, 24h)')],
      DON(TD_TV)], 'Exploratory'),

  t('HKG_LH_21', 'Week: Next → 7 ngày kế tiếp, tiêu đề khoảng đổi; Previous hai lần → tuần trước tuần hiện tại; Today → tuần chứa hôm nay, ô hôm nay nổi bật', PRE_TK, KHONG_TAO,
    [[LICH('thanh_vien', 'tuần chứa hôm nay (bấm Today)'), 'Week hiện tuần chứa hôm nay; chép tiêu đề khoảng ngày (Observed KS 2026-10-08: nút Today; [Observed KS 2026-10-09]: tuần bắt đầu Chủ nhật, tiêu đề kiểu «04 - 10 Tháng 10 2026»)'],
      ['Bấm Next một lần', 'Tiêu đề khoảng đổi sang đúng 7 ngày kế tiếp (ngày đầu = ngày đầu tuần cũ + 7)'],
      ['Bấm Previous hai lần', 'Tiêu đề khoảng là tuần ngay trước tuần chứa hôm nay (ngày đầu = ngày đầu tuần chứa hôm nay − 7)'],
      ['Bấm Today', 'Về tuần chứa hôm nay; ô / cột ngày hôm nay nổi bật (chép cách nổi bật); không nổi bật ở ngày khác'],
      'Không có bước dọn — case chỉ đọc (Không tạo dữ liệu)'], 'Positive'),

  t('HKG_LH_22', 'Day / Month / Year: Next và Previous tiến lùi đúng 1 ngày / 1 tháng / 1 năm (đọc tiêu đề khoảng)', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → `/admin/meetings/scheduler` → bấm «Day»; chép tiêu đề; Next; chép tiêu đề; Previous hai lần; chép', 'Mỗi Next tăng đúng 1 ngày, mỗi Previous giảm đúng 1 ngày; hai lần Previous cuối cho ngày = ngày gốc − 1'],
      ['Bấm «Month»; chép tiêu đề; bấm Next liên tiếp cho tới khi tiêu đề đi từ tháng 12 sang tháng 1 (ghi số lần bấm); bấm Previous một lần, chép; Previous hai lần, chép', 'Mỗi Next tăng đúng 1 tháng; tháng 12 → tháng 1 năm kế tiếp, năm tăng 1; Previous giảm đúng 1 tháng, qua tháng 1 → tháng 12 năm trước'],
      ['Bấm «Year»; chép tiêu đề; Next; Previous hai lần', 'Next tăng đúng 1 năm, Previous giảm đúng 1 năm'],
      'Không có bước dọn — case chỉ đọc (Không tạo dữ liệu)'], 'Positive'),

  t('HKG_LH_23', 'Đang ở Month tháng sau → bấm Day: ghi nhận ngày được hiển thị (giữ ngữ cảnh hay về hôm nay)', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → `/admin/meetings/scheduler` → «Month» → Next một lần (tháng sau); chép tiêu đề', 'Month hiện tháng sau'],
      ['Bấm «Day»', GHI('Q-HKG-242', 'chế độ Day mở ở ngày nào (hôm nay / ngày 1 của tháng sau / ngày đã chọn) khi chuyển từ Month tháng sau')],
      'Không có bước dọn — case chỉ đọc (Không tạo dữ liệu)'], 'Exploratory'),

  t('HKG_LH_24', 'Bấm tiêu đề khoảng ngày → bảng chọn ngày (nếu có) → chọn ngày mai + 30 → lịch nhảy tới khoảng chứa ngày đó', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → `/admin/meetings/scheduler` → Week → bấm vào tiêu đề khoảng ngày', 'Nếu bấm tiêu đề khoảng ngày mở bảng chọn: chụp. Không mở gì → Not applicable (lịch không có bảng chọn ngày), dừng case, ghi nhận vào evidence'],
      ['Chọn ngày = ngày mai + 30 trong bảng chọn', 'Lịch nhảy tới tuần chứa ngày mai + 30 (đọc tiêu đề khoảng); bảng đóng; không 5xx'],
      'Không có bước dọn — case chỉ đọc (Không tạo dữ liệu)'], 'Positive'),

  t('HKG_LH_25', 'Đổi sang Month + Next rồi F5: ghi nhận giữ chế độ / tháng hay về mặc định', PRE_TK, KHONG_TAO,
    [['Đăng xuất, đăng nhập `thanh_vien` → `/admin/meetings/scheduler` → «Month» → Next một lần; chép tiêu đề khoảng', 'Month tháng sau'],
      ['Nhấn F5', GHI('Q-HKG-55', 'sau F5 lịch giữ Month + tháng sau hay về chế độ / khoảng mặc định (chép chế độ và tiêu đề khoảng)')],
      'Không có bước dọn — case chỉ đọc (Không tạo dữ liệu)'], 'Exploratory'),

  t('HKG_LH_26', 'Next sang tuần sau rồi Previous về: sự kiện phiên QA vẫn hiện (tải lại đúng khi điều hướng)', P, TD('LH_26'),
    [M('LH_26'),
      [LICH('thanh_vien'), SK('LH_26') + ' có trong tuần chứa ngày mai, 09:00–11:00'],
      ['Bấm Next (tuần sau) rồi Previous (về tuần cũ)', 'Về đúng tuần chứa ngày mai; ' + SK('LH_26') + ' vẫn hiện đúng 1 lần (không mất, không nhân đôi), cùng giờ 09:00–11:00; không 5xx'],
      DON(TD_TV)], 'Positive'),

  // ───────── UC-03 Ngày giờ, nội dung và màu sự kiện ─────────
  t('HKG_LH_27', 'Phiên Công bố ngày mai 09:00–11:00 → lịch thanh_vien có sự kiện đúng ngày, đúng giờ bắt đầu – kết thúc, đúng tiêu đề như form phiên', P, TD('LH_27'),
    [M('LH_27'),
      [LICH('thanh_vien'), 'Có đúng 1 ' + SK('LH_27') + ' ở cột ngày mai; giờ bắt đầu 09:00, giờ kết thúc 11:00 (chép nguyên văn giờ hiển thị); tiêu đề trên sự kiện trùng từng ký tự với Tiêu đề trên form phiên. ' + GIO_FAIL],
      ['Mở form phiên của admin_A (' + SUA_PHIEN('LH_27') + ') và so Tiêu đề, giờ bắt đầu, giờ kết thúc với sự kiện, rồi Hủy form', 'Tiêu đề và giờ trên sự kiện khớp form phiên (CHNND_148); không khớp ngày / giờ → Failed'],
      DON(TD_TV)], 'Happy path'),

  t('HKG_LH_28', 'Phiên hôm nay (giờ hiện tại + 10 phút): Day hôm nay có sự kiện đúng khung giờ, sau vạch giờ hiện tại (nếu lịch có vạch)', P.concat(['- Chỉ chạy khi giờ hiện tại ≤ 22:00; muộn hơn → Not test, chạy lại sáng hôm sau (phiên hôm nay không được qua nửa đêm)']), TD('LH_28', ' (phiên hôm nay: Ngày bắt đầu = Ngày kết thúc = hôm nay, giờ kết thúc = giờ bắt đầu + 1 giờ, giờ bắt đầu = giờ hiện tại + 10 phút và chọn SAU CÙNG khi điền form (R-78); phòng theo bước tìm phòng trống)'),
    [['Dựng phiên Công bố hôm nay: ' + CB_NAY('LH_28', '', HAU('')).join(' → ').replace('Giờ bắt đầu = giờ hiện tại + 10 phút, Giờ kết thúc = giờ hiện tại + 2 giờ', 'Giờ kết thúc = Giờ bắt đầu + 1 giờ, Giờ bắt đầu = giờ hiện tại + 10 phút (chọn SAU CÙNG khi điền form, R-78)'), OK_CB('LH_28') + ' với giờ bắt đầu = giờ hiện tại + 10 phút (R-56)'],
      [LICH('thanh_vien', 'hôm nay') + ' → bấm «Day»', 'Day hôm nay có ' + SK('LH_28') + ' đúng khung giờ bắt đầu → kết thúc đã đặt; nếu lịch có vạch giờ hiện tại thì sự kiện nằm sau vạch (chép “không có vạch” nếu không có). ' + GIO],
      DON(TD_TV)], 'Positive'),

  t('HKG_LH_29', 'Múi giờ hiển thị: ghi giờ trên lịch khi máy ở UTC+7 và khi đổi máy sang UTC+0 (cùng phiên)', P.concat(['- Ghi múi giờ hệ điều hành ban đầu (chép vào evidence) — trả lại ở bước dọn']), TD('LH_29'),
    [M('LH_29'),
      [LICH('thanh_vien'), 'Ghi giờ bắt đầu – kết thúc hiển thị của ' + SK('LH_29') + ' khi máy đang ở múi giờ UTC+7 (đọc cài đặt múi giờ hệ điều hành và chép vào evidence)'],
      ['Đổi múi giờ hệ điều hành sang UTC+0 (ghi múi giờ đã chọn) → đóng hẳn trình duyệt, mở lại, đăng nhập `thanh_vien` → lịch tuần chứa ngày mai', GHI('Q-HKG-242', 'giờ hiển thị của cùng phiên khi máy ở UTC+0 (đổi theo máy hay giữ nguyên giờ máy chủ); case gốc lệch múi giờ HKG_TSP_77, không log riêng')],
      ['Sau case (chạy bất kể kết quả): (1) trả múi giờ hệ điều hành về giá trị ghi ở tiên quyết; (2) ' + DON(TD_TV).replace('Sau case (chạy bất kể kết quả): ', ''), 'Múi giờ máy đã trả về giá trị ghi ở tiên quyết (chép giá trị đọc lại; D-01: trả môi trường)']], 'Exploratory'),

  t('HKG_LH_30', 'Phiên qua nửa đêm (ngày mai 22:00 → ngày mai + 1 01:00): ghi nhận hiển thị ở Week / Month / Agenda', P, TD('LH_30', ' · phiên ngày mai 22:00 → ngày mai + 1 01:00'),
    [['Dựng phiên Công bố ngày mai 22:00 → ngày mai + 1 01:00: ' + [TAO('LH_30', '', { bd: NGAY(0, '22:00'), kt: NGAY(1, '01:00') }), GUIDUYET('LH_30', HAU('')), CONGBO('LH_30', HAU(''))].join(' → '), GHI('Q-HKG-125', 'form có chặn giờ kết thúc ở ngày kế tiếp / 00:00–01:00 không (chép chữ chặn). Bị chặn → case dừng ở đây, phần lịch Not applicable, vẫn dọn')],
      [LICH('thanh_vien') + ' → quan sát Week, Month, Agenda quanh ngày mai và ngày mai + 1', GHI('Q-HKG-125', 'sự kiện qua nửa đêm hiện thế nào: một khối kéo qua 2 cột, hai khối tách đôi, hay chỉ ở ngày bắt đầu; giờ trên sự kiện')],
      DON(TD_TV)], 'Exploratory'),

  t('HKG_LH_31', 'Phiên kéo dài nhiều ngày (ngày mai 09:00 → ngày mai + 2 11:00): ghi nhận sự kiện trải mấy ngày ở Week / Month', P, TD('LH_31', ' · phiên ngày mai 09:00 → ngày mai + 2 11:00'),
    [['Dựng phiên Công bố ngày mai 09:00 → ngày mai + 2 11:00: ' + [TAO('LH_31', '', { bd: NGAY(0, '09:00'), kt: NGAY(2, '11:00') }), GUIDUYET('LH_31', HAU('')), CONGBO('LH_31', HAU(''))].join(' → '), GHI('Q-HKG-125', 'form có cho phiên nhiều ngày không (chép chữ chặn nếu có). Bị chặn → case dừng ở đây, phần lịch Not applicable, vẫn dọn')],
      [LICH('thanh_vien') + ' → Week rồi Month', GHI('Q-HKG-125', 'sự kiện trải mấy cột ngày ở Week, mấy ô ở Month, có hiện ở ngày mai + 1 không; không nhân đôi')],
      DON(TD_TV)], 'Exploratory'),

  t('HKG_LH_32', 'Hai phiên cùng ngày mai 09:00–11:00 (Phòng 202, Phòng 204) mời thanh_vien → Week và Day hiện cả hai, không đè mất, bấm được từng sự kiện', P, TD('LH_32', ' · phiên A Phòng 202, phiên B Phòng 204, cùng 09:00–11:00'),
    [M('LH_32', 'A'), [DUNG('LH_32', 'B', { phong: P204 }), OK_CB('LH_32', 'B') + ', Địa điểm Phòng 204 (không trùng phòng — HKG_TSP_51)'],
      [LICH('thanh_vien'), 'Week: cả ' + SK('LH_32', 'A') + ' và ' + SK('LH_32', 'B') + ' đều thấy, xếp cạnh nhau, không khối nào bị che hoàn toàn; chữ tiêu đề đọc được (Q-HKG-101)'],
      ['Bấm «Day» → ngày mai; bấm từng sự kiện một', 'Day cũng hiện đủ hai sự kiện; bấm mỗi sự kiện mở đúng phiên của nó (popup / màn chờ có đúng tiêu đề), không mở nhầm phiên kia. Màn mở sau khi bấm: ' + POPUP],
      DON(TD_TV)], 'Positive'),

  t('HKG_LH_33', 'Ba phiên chồng một phần (09:00–11:00, 10:00–12:00, 10:30–11:30): Day hiện 3 khối cạnh nhau, giờ từng khối đúng', P.concat(['- Dùng phòng QA tự dựng cho phiên C (chỉ còn hai phòng 202, 204 đã biết — không bịa phòng nghiệp vụ, K-02): case tạo phòng ' + PHONG('LH_33', 'C') + ' và xóa ở bước dọn']), TD('LH_33', ' · phòng ' + PHONG('LH_33', 'C') + ' · A 09:00–11:00 Phòng 202, B 10:00–12:00 Phòng 204, C 10:30–11:30 phòng QA'),
    [[TAO_PHONG('LH_33', 'C'), 'Phòng ' + PHONG('LH_33', 'C') + ' có trong lưới phòng'],
      [DUNG('LH_33', 'A'), OK_CB('LH_33', 'A')], [DUNG('LH_33', 'B', { ...KHUNG(0, '10:00', '12:00'), phong: P204 }), OK_CB('LH_33', 'B')],
      [DUNG('LH_33', 'C', { ...KHUNG(0, '10:30', '11:30'), phong: '«' + 'QA-AUTOTEST LH_33 <RUN_ID> PH-C' + '»' }), OK_CB('LH_33', 'C')],
      [LICH('thanh_vien') + ' → «Day» → ngày mai', 'Day hiện 3 khối chồng cạnh nhau (không khối nào bị che hoàn toàn); A từ 09:00 tới 11:00, B từ 10:00 tới 12:00, C từ 10:30 tới 11:30. ' + GIO],
      DON(TD_TV) + '. Sau đó xóa phòng ' + PHONG('LH_33', 'C') + ' ở «Quản lý phiên họp › Phòng họp» (icon Xóa → xác nhận) → tìm lại `QA-AUTOTEST LH_33 <RUN_ID>` → 0 dòng (D-01, D-02). Không xóa được (đang gán phiên) → xóa phiên trước rồi xóa lại; vẫn còn → CLEANUP_FAILED'], 'Positive'),

  t('HKG_LH_34', 'Bốn phiên cùng ngày mai: ô Month ghi nhận cách hiện (đủ 4 hay «+n»); bấm «+n» (nếu có) liệt kê đủ 4', P, TD('LH_34', ' · 4 phiên Phòng 202: 08:00–09:00, 09:30–10:30, 11:00–12:00, 13:00–14:00'),
    [[DUNG('LH_34', '1', KHUNG(0, '08:00', '09:00')), OK_CB('LH_34', '1')], [DUNG('LH_34', '2', KHUNG(0, '09:30', '10:30')), OK_CB('LH_34', '2')],
      [DUNG('LH_34', '3', KHUNG(0, '11:00', '12:00')), OK_CB('LH_34', '3')], [DUNG('LH_34', '4', KHUNG(0, '13:00', '14:00')), OK_CB('LH_34', '4')],
      [LICH('thanh_vien') + ' → «Month» → tới tháng chứa ngày mai; đọc ô ngày mai', 'Ghi nhận cách ô hiện 4 phiên: đủ 4 dòng, hay vài dòng + nhãn «+n» (nhãn chưa quan sát — ' + NHAN_KHAC + '); không dòng nào tràn khỏi ô; ' + SAN],
      ['Có nhãn «+n» thì bấm vào', 'Hiện danh sách / chuyển sang ngày có đủ 4 phiên QA đúng tiêu đề; không nhãn «+n» → Not applicable'],
      DON(TD_TV)], 'Boundary'),

  t('HKG_LH_35', 'Tiêu đề phiên dài (dữ liệu thăm dò, không phải ngưỡng) → sự kiện cắt gọn / tooltip, không vỡ ô; popup hiện đủ tiêu đề', P, TD('LH_35', ' · tiêu đề = ' + PH('LH_35', 'DAI') + ' + chuỗi «đ» lặp tới 255 ký tự (mẫu thăm dò — không phải ngưỡng, Q-HKG-104)'),
    [['Dựng phiên Công bố với tiêu đề dài (sinh lúc chạy, đếm `.length`; form chặn thì hạ còn 100 rồi 50 ký tự và ghi độ dài lớn nhất lưu được): ' + [TAO_X('LH_35', 'DAI', '+ «đ» lặp tới tổng 255 ký tự'), GUIDUYET('LH_35', HAU('DAI')), CONGBO('LH_35', HAU('DAI'))].join(' → '), 'Phiên lưu được; ghi độ dài tiêu đề lớn nhất form nhận (số đo, ⊘0 — không chấm, Q-HKG-104)'],
      [LICH('thanh_vien'), 'Sự kiện hiện trên lịch: chữ cắt gọn (dấu …) hoặc xuống dòng trong khối, hoặc có tooltip khi rê chuột; khung lịch không vỡ, các sự kiện khác không bị đẩy; ' + SAN],
      ['Bấm sự kiện (' + POPUP + ')', 'Popup / màn chờ hiện đủ tiêu đề (không bị cắt mất ký tự) hoặc ghi nhận cách cắt; đóng được'],
      DON(TD_TV)], 'Boundary'),

  t('HKG_LH_36', 'Tiêu đề có ký tự đặc biệt và thẻ HTML `<b>` → sự kiện hiện nguyên văn dạng chữ', P, TD('LH_36', ' · tiêu đề = ' + PH('LH_36', 'X') + ' kèm ` & "ngoặc" <b>đậm</b> % _ \' `'),
    [['Dựng phiên Công bố với tiêu đề có chuỗi `& "ngoặc" <b>đậm</b> % _ \'` đứng sau RUN_ID (form chặn ký tự nào thì chép ký tự đó và bỏ nó đi): ' + [TAO_X('LH_36', 'X', '& "ngoặc" <b>đậm</b> % _ \''), GUIDUYET('LH_36', HAU('X')), CONGBO('LH_36', HAU('X'))].join(' → '), 'Phiên lưu được'],
      [LICH('thanh_vien') + ' → Week, rồi Agenda', 'Tiêu đề hiện NGUYÊN VĂN dạng chữ, trong đó thấy rõ dấu < > và chữ «đậm» KHÔNG in đậm; không thẻ nào được biên dịch thành HTML (checklist 19)'],
      DON(TD_TV)], 'Security'),

  t('HKG_LH_37', 'Phiên vừa Công bố (thanh_vien chưa phản hồi) → màu nền sự kiện = màu ô «Chưa phản hồi» ở CHÚ THÍCH', P, TD('LH_37'),
    [M('LH_37'),
      [LICH('thanh_vien'), SK('LH_37') + ' hiện trên lịch (thanh_vien chưa Xác nhận / Báo vắng)'],
      ['Đọc màu: ' + MAU + ' — đo ' + SK('LH_37') + ' và ô «' + CHUA_PH + '»', 'Màu nền sự kiện bằng đúng màu ô «' + CHUA_PH + '» ở CHÚ THÍCH (chép hai giá trị `rgb(…)`); khác màu → Failed (Observed KS 2026-10-08: CHÚ THÍCH có «' + CHUA_PH + '»)'],
      DON(TD_TV)], 'Positive'),

  t('HKG_LH_38', 'Bốn phiên trên lịch thanh_vien ở 4 trạng thái (Chưa phản hồi, Xác nhận tham gia, Báo vắng, nhận ủy quyền rồi Đồng ý) → mỗi màu khớp đúng ô chú thích và 4 màu khác nhau', P_UQ.concat(['- Đã chạy HKG_MC_34 và HKG_MC_57 và PASS. Một trong hai Failed / Blocked → case này Blocked, không Failed (E-05)']), TD('LH_38', ' · A Chưa phản hồi 08:00–09:00, B Tham gia 09:30–10:30, C Vắng mặt 11:00–12:00, D Được ủy quyền 13:00–14:00 (D không mời cá nhân thanh_vien; thu_ky ủy quyền cho «' + TV + '»)'),
    [[DUNG('LH_38', 'A', KHUNG(0, '08:00', '09:00')), OK_CB('LH_38', 'A')], [DUNG('LH_38', 'B', KHUNG(0, '09:30', '10:30')), OK_CB('LH_38', 'B')],
      [DUNG('LH_38', 'C', KHUNG(0, '11:00', '12:00')), OK_CB('LH_38', 'C')], [DUNG('LH_38', 'D', { ...KHUNG(0, '13:00', '14:00'), tp: TP_KTV }), OK_CB('LH_38', 'D') + ', thành phần không có thanh_vien'],
      [XN('thanh_vien', 'LH_38', HAU('B')), 'thanh_vien đã «Xác nhận tham gia» phiên B (nút đổi / biến mất)'],
      [TIEP(BV('thanh_vien', 'LH_38', 'QA-AUTOTEST LH_38 <RUN_ID> lý do', HAU('C'))), 'thanh_vien đã «Báo vắng» phiên C'],
      [UQ_CN('thu_ky', 'LH_38', TV, 'D'), 'thu_ky ủy quyền phiên D cho «' + TV + '» thành công'],
      [DONGY('thanh_vien', 'LH_38', 'D'), 'thanh_vien đã «Đồng ý ủy quyền» phiên D'],
      [TIEP(LICH('thanh_vien')), 'Lịch có đủ 4 sự kiện A, B, C, D'],
      [MAU, 'Bốn màu: A = ô «Chưa phản hồi», B = ô «Tham gia», C = ô «Vắng mặt», D = ô «Được ủy quyền» (đối chiếu từng cặp, chép `rgb(…)`); 4 màu đôi một khác nhau (Observed KS 2026-10-08: CHÚ THÍCH; MTT_59). Lệch → Failed ở cặp đó; D không hiện → xem HKG_LH_39–40'],
      DON(['thanh_vien', 'thu_ky'])], 'Positive'),

  t('HKG_LH_39', 'nguoi_uy_quyen nhận ủy quyền, CHƯA Đồng ý: ghi nhận sự kiện có trên lịch không và màu nào', P_UQ, TD('LH_39', ' · thanh_vien ủy quyền cho «' + NUQ + '»'),
    [M('LH_39'),
      [UQ_CN('thanh_vien', 'LH_39', NUQ), 'thanh_vien ủy quyền phiên cho «' + NUQ + '» thành công (Lưu không báo lỗi)'],
      [LICH('nguoi_uy_quyen'), GHI('Q-HKG-243', SK('LH_39') + ' có xuất hiện trên lịch nguoi_uy_quyen trước khi bấm «Đồng ý ủy quyền» hay không; có thì màu nền là màu nào (đối chiếu 4 ô CHÚ THÍCH); Q-HKG-111. Có phiên sau khi Đồng ý: HKG_UQ_24')],
      DON(['nguoi_uy_quyen', 'thanh_vien'])], 'Exploratory'),

  t('HKG_LH_40', 'Lịch người ủy quyền (thanh_vien) sau khi người nhận Đồng ý: ghi nhận sự kiện còn không, màu nào', P_UQ, TD('LH_40', ' · thanh_vien ủy quyền cho «' + NUQ + '» và nguoi_uy_quyen Đồng ý'),
    [M('LH_40'),
      [LICH('thanh_vien'), SK('LH_40') + ' có trước khi ủy quyền (đối chiếu)'],
      [TIEP(UQ_CN('thanh_vien', 'LH_40', NUQ)), 'Ủy quyền thành công'],
      [DONGY('nguoi_uy_quyen', 'LH_40'), 'nguoi_uy_quyen đã «Đồng ý ủy quyền»'],
      [LICH('thanh_vien'), GHI('Q-HKG-243', SK('LH_40') + ' còn trên lịch người ủy quyền (thanh_vien) sau khi người nhận Đồng ý hay mất; còn thì màu nào (Vắng mặt / Được ủy quyền / giữ màu cũ); Q-HKG-111')],
      DON(['thanh_vien', 'nguoi_uy_quyen'])], 'Exploratory'),

  t('HKG_LH_41', 'Ủy quyền từ đơn vị: quan_ly ủy quyền đại diện đơn vị cho thanh_vien → lịch cá nhân thanh_vien có phiên; màu ghi nhận', P_DV.concat([PRE_UQ, PRE_NHAN]), TD('LH_41', ' · mời đơn vị «' + PCNTT + '»; quan_ly ủy quyền đại diện đơn vị cho «' + TV + '»'),
    [[DUNG('LH_41', '', { them: DV, tp: TP_KTV }), OK_CB('LH_41') + ', mời đơn vị «' + PCNTT + '»; thành phần cá nhân không có thanh_vien'],
      [LICH('thanh_vien') + ' → chép có / không có sự kiện ' + SK('LH_41') + ' (đối chứng trước ủy quyền)', 'Ghi nhận CÓ hoặc KHÔNG có sự kiện (đối chứng, chưa chấm; D-22: mọi tài khoản thuộc Phòng CNTT nên thanh_vien có thể đã thấy phiên — cùng câu hỏi HKG_LH_11 / Q-HKG-241)'],
      [UQ_DV('LH_41', TV), 'quan_ly ủy quyền đại diện đơn vị thành công (HKG_UQ_55 PASS)'],
      [DONGY('thanh_vien', 'LH_41'), 'thanh_vien đã «Đồng ý ủy quyền» (nếu màn chờ không có nút này thì chép nhãn thực và chuyển bước)'],
      [TIEP(LICH('thanh_vien')), 'Sau khi Đồng ý: nếu đối chứng trước là KHÔNG có thì giờ lịch cá nhân thanh_vien phải CÓ ' + SK('LH_41') + ' (UC «Xem lịch cá nhân - Người nhận ủy quyền từ đơn vị»); nếu đối chứng trước đã CÓ thì chỉ ghi nhận màu, vế «có sự kiện» ghi «không phân biệt được do D-22», không chấm Passed. ' + GHI('Q-HKG-243', 'màu nền sự kiện ủy quyền từ đơn vị (đối chiếu 4 ô CHÚ THÍCH)')],
      DON(['thanh_vien', 'quan_ly'])], 'Positive'),
];
