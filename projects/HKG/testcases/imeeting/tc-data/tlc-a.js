// Sheet «Tài liệu phiên - Chủ đề, duyệt» — phần A: HKG_TLC_01…59 (UC-01 Giao diện · UC-02 Chủ đề · UC-03 Người duyệt)
// Blueprint wave 4 §2 (QA duyệt sinh 2026-10-08) · nhãn theo khảo sát UI results/survey-wave4-2026-10-08T04-29-23/BAO-CAO-KHAO-SAT.md
// Mỗi case tạo phiên Bản nháp mới (admin_A) rồi mở form «Cập nhật phiên họp» › tab «Tài liệu» (R-38). Case cần tài liệu Đã duyệt: chu_tri tải trong phòng (§13 câu 4).
const W = require('./_w4');
const { k, P, TIEU, TAOP, TP, GUIDUYET, CONGBO, MC, SC3, GHI, SAN, LANE_SEC, FX_PRE, GO, CD, NHOM, FTEN, FX_DOI, MO_SUA, THEM_CD, UP, LUU, MO_LAI, DONG_HUY, CHON, ND_DUYET, TAT_TDD, QT, SC4_TV, GN, SPEC_MM, XSS, CHUOI, TD } = W;

// ───── Tên hiển thị (seed D-22) ─────
const TK = 'QA-AUTOTEST Thư ký';
const TV = 'QA-AUTOTEST Thành viên';
const HT = 'QA-AUTOTEST Hỗ trợ';
const DVI = 'Phòng Công nghệ thông tin';

// ───── Nhãn ô ở tab Tài liệu (Observed KS 2026-10-08) ─────
const O_DC = 'Người duyệt tài liệu chung';
const O_DCD = 'Người duyệt tài liệu của chủ đề';
const O_CB = 'Cá nhân/ Đơn vị chuẩn bị';
const O_TC = 'Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu';
const DONG_DB = 'Gạt công tắc «Đồng bộ từ phiên họp» sang Tắt';

// ───── Tiên quyết ─────
const PB = P.concat([GO]);
const PF = PB.concat([FX_PRE]);
const PRE_TKNC = '- Lối mở popup tìm kiếm nâng cao «Thêm thành phần tham dự» từ ô chọn người ở tab Tài liệu chưa quan sát (spec UI cũ TLPH_24). Không thấy biểu tượng / nút mở popup → case Blocked (Spec mismatch), không Failed';

// ───── Dựng ─────
const TAO = (m, extra = '', hau = '') => TAOP(m, TP + extra, hau);
const MO_CD = (m, n = 1) => MO_SUA(m) + ' → ' + THEM_CD(CD(m, n));
const TRONG = (m, n = 1) => 'trong chủ đề ' + CD(m, n) + ': ';
const F = (m, ten = 'TL1.pdf', rel = 'valid/valid_pdf_1KB.pdf') => FX_DOI(m, rel, ten);
const TEN = (m, hau) => '`QA-AUTOTEST ' + m + ' <RUN_ID> ' + hau + '`';
const XOA_CD = (ten) => 'Bấm nút xóa ở chủ đề ' + ten + ' → ở popup xác nhận bấm nút đồng ý («Đồng ý» theo spec TLPH_275 — nhãn khác thì chép)';
const DONG_LAI = (m, hau = '') => 'Bấm «Đóng» (có hộp hỏi hủy thay đổi thì «Xác nhận») → ' + MO_SUA(m, hau);
const ABG = (m) => MO_SUA(m) + ' → ' + THEM_CD(TEN(m, 'Alpha')) + ' → ' + THEM_CD(TEN(m, 'Beta')) + ' → ' + THEM_CD(TEN(m, 'Gamma'));
const TU_KHOA = (kw) => 'Ô «Từ khóa» (placeholder «Tìm kiếm theo tên chủ đề») xóa hết, gõ ' + kw;
const LYDO_LOI = 'chữ chưa quan sát: chép nguyên văn, không chấm chữ (R-20)';
// Công bố xong mà bước sau đổi sang tài khoản khác thì không đăng nhập lại admin_A
const CONGBO_X = (m) => CONGBO(m).replace(' → đăng xuất, đăng nhập lại `admin_A`', '');
// Phiên Công bố có chủ đề CĐ1 (4 bước) — tiên quyết PRE_CB; bước sau luôn tự đổi tài khoản
const CB_CD = (m, cfg = '', extra = '', chung = '') => [
  TAO(m, extra),
  MO_SUA(m) + (chung ? ' → ' + CHON(O_DC, chung) : '') + ' → ' + THEM_CD(CD(m)) + (cfg ? ' → ' + TRONG(m) + cfg : '') + ' → ' + LUU + ' → Đóng form',
  GUIDUYET(m), CONGBO_X(m)];
const TV_TLPH = (alias, m) => MC(alias, m) + ' → menu trái «Tài liệu phiên họp» → mở cây Phiên › ' + CD(m) + ' → đọc danh sách tài liệu';
// chu_tri đang trong phòng phải rời phòng trước khi đổi tài khoản
const ROI = 'Bấm «Rời phòng» (icon đỏ cuối thanh công cụ đáy) → về màn chờ';
const PRE_84 = '- Đã chạy HKG_TLC_84 và PASS (chu_tri tải tài liệu trong phòng → «Đã duyệt» ngay). HKG_TLC_84 Failed/Blocked → case này Blocked, không Failed (R-55)';
const DONG = 'Bấm «Đóng» (có hộp hỏi hủy thay đổi thì «Xác nhận»)';

// ───── Dọn ─────
const DON = SC3;
const DON_F = W.DON_TV('admin_A').replace('Đăng nhập `admin_A`', 'Ở tài khoản `admin_A` (đang ở tài khoản khác thì đăng xuất, đăng nhập `admin_A`)') + '. Mở «Phiên họp». ' + W.SC;

// ───── Nhóm case chỉ đọc UI dùng chung một phiên (R-34, R-69) ─────
// ds: TC-ID theo thứ tự chạy; n: số bước dựng ở đầu mỗi case của nhóm
const NHOM_UI = (ma, ds, n) => '- Dùng chung phiên `QA-AUTOTEST ' + ma + ' <RUN_ID>` với ' + ds.join(', ') + ' (case chỉ đọc UI — R-34, R-69). Thứ tự chạy: ' + ds.join(' → ') + '. ' + ds[0] + ' làm bước 1–' + n + ' (dựng) và hoãn dọn; case sau thấy phiên đã có thì bỏ qua bước 1–' + n + '; ' + ds[ds.length - 1] + ' dọn. Chạy lẻ một case → tự làm bước 1–' + n + ' và tự dọn (<MÃ> = ' + ma + ')';
const HOAN = (ma, cuoi, don = DON) => 'Sau case: hoãn dọn — phiên `QA-AUTOTEST ' + ma + ' <RUN_ID>` dùng tiếp cho các case sau của nhóm, ' + cuoi + ' dọn (R-34, R-69). Chạy lẻ case này → dọn ngay (<MÃ> = ' + ma + '): ' + don;
const G_UI = 'TLC_UI';
const DS_UI = ['HKG_TLC_02', 'HKG_TLC_03', 'HKG_TLC_04', 'HKG_TLC_05', 'HKG_TLC_06', 'HKG_TLC_07'];
const PRE_GUI = NHOM_UI(G_UI, DS_UI, 1);
// Mã nhóm tìm kiếm không có «_»: HKG_TLC_39 kiểm ký tự «_» trong ô tìm (Jordan W4 #1)
const G_TK = 'TLCTK';
const DS_TK = ['HKG_TLC_33', 'HKG_TLC_34', 'HKG_TLC_35', 'HKG_TLC_36', 'HKG_TLC_37', 'HKG_TLC_38', 'HKG_TLC_39'];
const PRE_GTK = NHOM_UI(G_TK, DS_TK, 2);
const DUNG_TK = [TAO(G_TK), [ABG(G_TK) + ' → ' + LUU + ' → Đóng form', '3 chủ đề theo thứ tự Alpha, Beta, Gamma; toast «Cập nhật phiên họp thành công»']];
const TD_GTK = (them = '') => TD(G_TK, ' · chủ đề ' + TEN(G_TK, 'Alpha') + ', ' + TEN(G_TK, 'Beta') + ', ' + TEN(G_TK, 'Gamma') + ' (đã Lưu ở bước 2)' + them);
const G_ND = 'TLC_ND';
const DS_ND = ['HKG_TLC_45', 'HKG_TLC_47', 'HKG_TLC_48', 'HKG_TLC_50', 'HKG_TLC_51', 'HKG_TLC_53', 'HKG_TLC_54', 'HKG_TLC_55'];
const PRE_GND = NHOM_UI(G_ND, DS_ND, 1);
const G_TDD = 'TLC_TDD';
const DS_TDD = ['HKG_TLC_73', 'HKG_TLC_74', 'HKG_TLC_77'];
const PRE_GTDD = NHOM_UI(G_TDD, DS_TDD, 1);

// Gom bước và kỳ vọng: phần tử chuỗi = bước không kỳ vọng riêng; [bước, kỳ vọng] = bước có kỳ vọng — số bước tự đánh (R-45)
function t(id, ten, pre, td, items, cov) {
  const steps = [];
  const exp = {};
  for (const it of items) {
    if (Array.isArray(it)) { steps.push(it[0]); if (it[1]) exp[steps.length] = it[1]; } else steps.push(it);
  }
  return k(id, ten, pre, td, steps, exp, cov);
}

const H = { TK, TV, HT, DVI, O_DC, O_DCD, O_CB, O_TC, DONG_DB, PB, PF, TAO, MO_CD, TRONG, F, TEN, XOA_CD, DONG_LAI, CB_CD, CONGBO_X, TV_TLPH, ROI, PRE_84, DONG, DON, DON_F, HOAN, G_TDD, DS_TDD, PRE_GTDD, LYDO_LOI, t };

const CASES = [
  // ───────── UC-01 Giao diện tab Tài liệu ─────────
  t('HKG_TLC_01', 'Form «Tạo mới phiên họp» › tab «Tài liệu» › «Thêm chủ đề»: đủ khối và nhãn, công tắc mặc định Đồng bộ từ phiên họp Bật · Cho phép đồng bộ Tắt · Tự động duyệt Bật, ô người duyệt chủ đề bị khóa',
    P.concat(['- Nhãn kỳ vọng Observed ở form «Cập nhật phiên họp» (KS 2026-10-08); form «Tạo mới» chưa quan sát. Tab «Tài liệu» ở form Tạo mới không có cấp Chủ đề → chép nguyên văn, case Blocked (Q-HKG-148), không Failed']),
    'Form Tạo mới, không lưu — case chỉ soi giao diện, không tạo bản ghi',
    [['Ở danh sách «Phiên họp» bấm Làm mới, chụp lưới (đối chứng bước 6) → bấm «Thêm mới» → form «Tạo mới phiên họp» mở → bấm tab «Tài liệu»', 'Có ô «Người duyệt tài liệu chung» (trống); khối «Danh sách chủ đề» có ô «Từ khóa» placeholder «Tìm kiếm theo tên chủ đề», nút «Thêm chủ đề», nút «Sắp xếp chủ đề» (thiếu «Sắp xếp chủ đề» ở form Tạo mới → ghi, đối chiếu HKG_TLC_02, không Failed)'],
      ['Bấm «Thêm chủ đề»', 'Hiện 1 chủ đề tên mặc định «Chủ đề chưa đặt tên», có nút xóa chủ đề'],
      ['Đọc nhãn và trạng thái cả 3 công tắc trong chủ đề', '«Đồng bộ từ phiên họp» Bật · «Cho phép đồng bộ» Tắt · «Tự động duyệt» Bật (đọc đủ 3 — R-46)'],
      ['Đọc nhãn các ô trong chủ đề; bấm vào ô «Người duyệt tài liệu của chủ đề» rồi gõ «QA»', 'Có «Tên chủ đề *» (có dấu *), «Người duyệt tài liệu của chủ đề», «Cá nhân/ Đơn vị chuẩn bị», «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu»; ô người duyệt chủ đề bị khóa: không mở danh sách, không nhận chữ'],
      ['Đọc khối «Danh sách tài liệu» của chủ đề', 'Có nút «Thêm tài liệu» và «Thêm nhóm tài liệu»; lưới có cột «Tiêu đề · Thành phần chuẩn bị · Hạn truy cập · Hành động»'],
      [DONG_HUY + ' → ở danh sách «Phiên họp» bấm Làm mới', 'Form đóng; lưới giống ảnh chụp ở bước 1, không có dòng mới — case không lưu bản ghi nên không có gì để dọn (D-01)']], 'Happy path'),

  t('HKG_TLC_02', 'Form «Cập nhật phiên họp» › tab «Tài liệu»: cùng khối như form Tạo mới; ghi nhận có / không «Xóa nhóm», «Thay đổi thứ tự nhóm», «Đồng bộ chủ đề» của spec UI cũ', P.concat([PRE_GUI]), TD(G_UI),
    [[TAO(G_UI), 'Lưu được, phiên ở Bản nháp'],
      [MO_SUA(G_UI) + '; đọc hàng tab ở đầu form', 'Form tiêu đề «Cập nhật phiên họp»; hàng tab «Thông tin phiên họp · Nội dung phiên họp · Tài liệu · Phiếu lấy ý kiến · Sơ đồ chỗ ngồi» (Observed); ' + GHI('Q-HKG-139', 'nhãn tab đúng là «Tài liệu» hay «Tài liệu họp» (TLPH_172)')],
      ['Bấm «Thêm chủ đề»; đọc các khối, nhãn, công tắc như bước 1–5 của HKG_TLC_01', 'Có đủ «Người duyệt tài liệu chung», «Danh sách chủ đề» (Từ khóa, Thêm chủ đề, Sắp xếp chủ đề), chủ đề «Chủ đề chưa đặt tên», 3 công tắc Bật · Tắt · Bật, 4 ô của chủ đề, «Danh sách tài liệu» và lưới 4 cột (Observed KS 2026-10-08); thiếu khối → Failed'],
      ['Tìm trên tab các nút «Xóa nhóm», «Thay đổi thứ tự nhóm», «Đồng bộ chủ đề» (spec UI cũ TLPH_171–172)', GHI('Q-HKG-139', 'có / không từng nút và vị trí') + '. KS 2026-10-08 chưa thấy «Xóa nhóm», «Đồng bộ chủ đề»'],
      DONG_HUY, HOAN(G_UI, 'HKG_TLC_07', DON_F)], 'UI'),

  t('HKG_TLC_03', 'Nhãn trên UI («Tự động duyệt», «Người duyệt tài liệu của chủ đề», «Tìm kiếm theo tên chủ đề», «Tên nhóm tài liệu *») so với nhãn theo biên bản — ghi nhận', PF.concat([PRE_GUI]), TD(G_UI, ' · file ' + F(G_UI)),
    [TAO(G_UI),
      [MO_SUA(G_UI) + ' → bấm «Thêm chủ đề»', 'Chủ đề mới hiện'],
      ['Chép nguyên văn: nhãn công tắc tự duyệt, nhãn ô người duyệt chủ đề, placeholder ô «Từ khóa»', 'Đúng Observed: «Tự động duyệt», «Người duyệt tài liệu của chủ đề», «Tìm kiếm theo tên chủ đề»; ' + GHI('Q-HKG-139', 'so với biên bản «Tự động duyệt tài liệu», «Người duyệt tài liệu của chủ đề này», «tìm kiếm theo tên chủ đề»')],
      ['Bấm «Thêm nhóm tài liệu» → đọc nhãn ô tên nhóm → bấm «Hủy»', 'Nhãn «Tên nhóm tài liệu *» có dấu * (Observed)'],
      [UP(F(G_UI)), 'TL1 hiện ở lưới'],
      ['Ở dòng TL1 bấm «Đổi tên» → đọc nhãn ô tên tài liệu → đóng popup không lưu', GN('nhãn ô tên tài liệu và có dấu * không (biên bản: dấu * ở Tên tài liệu)')],
      DONG_HUY, HOAN(G_UI, 'HKG_TLC_07', DON_F)], 'UI'),

  t('HKG_TLC_04', 'Tab / Shift+Tab qua các control của tab Tài liệu; zoom 80% và 200% không vỡ khung chủ đề và lưới tài liệu', PF.concat([PRE_GUI]), TD(G_UI, ' · chủ đề ' + CD(G_UI) + ' · file ' + F(G_UI)),
    [TAO(G_UI), MO_CD(G_UI), UP(F(G_UI)),
      ['Bấm vào ô «Người duyệt tài liệu chung»; nhấn Tab liên tục tới nút «Thêm tài liệu» của chủ đề, ghi thứ tự phần tử nhận focus', 'Phần tử đang focus có viền nhìn thấy được; không kẹt ở phần tử nào; ' + GHI('Q-HKG-70', 'thứ tự focus thế nào là «hợp lý»')],
      ['Nhấn Shift+Tab liên tục quay về ô «Người duyệt tài liệu chung»', 'Đi ngược đúng thứ tự đã ghi ở bước trước'],
      ['Nhấn Ctrl+- tới 80%, chụp khung chủ đề và lưới tài liệu', 'Không chữ chồng, không tràn khung, lưới đủ 4 cột'],
      ['Nhấn Ctrl++ tới 200%, chụp; cuộn tới nút «Thêm tài liệu» → bấm → bấm «Hủy» → nhấn Ctrl+0', 'Khung chủ đề và lưới không vỡ (cuộn được nếu tràn); popup mở và đóng được'],
      DONG_HUY, HOAN(G_UI, 'HKG_TLC_07', DON_F)], 'UI'),

  t('HKG_TLC_05', 'Bấm «Xem file» / «Tải xuống» / «Xóa» ở lưới tài liệu → trang không tự nhảy xuống tab «Sơ đồ chỗ ngồi» (lỗi cũ)', PF.concat([PRE_GUI]), TD(G_UI, ' · chủ đề ' + CD(G_UI) + ' · file ' + F(G_UI)),
    [TAO(G_UI), MO_CD(G_UI), UP(F(G_UI)),
      'Cuộn để lưới tài liệu nằm giữa màn hình; ghi tab đang chọn',
      ['Ở dòng TL1 bấm «Xem file» → đọc màn hình → đóng trình xem', 'Trang vẫn ở tab «Tài liệu», không tự nhảy xuống tab «Sơ đồ chỗ ngồi» (Note demo QTTL 11.10.2024)'],
      ['Ở dòng TL1 bấm «Thêm hành động» → có mục «Tải xuống» thì bấm', 'Như trên; menu không có «Tải xuống» → chép danh sách mục, riêng vế này Blocked'],
      ['Ở dòng TL1 bấm «Thêm hành động» → có mục «Xóa» thì bấm → xác nhận', 'TL1 mất khỏi lưới; trang vẫn ở tab «Tài liệu»; menu không có «Xóa» → chép, riêng vế này Blocked'],
      DONG_HUY, HOAN(G_UI, 'HKG_TLC_07', DON_F)], 'UI'),

  t('HKG_TLC_06', 'Thêm chủ đề + 1 tài liệu → chuyển sang tab «Thông tin phiên họp» / «Nội dung phiên họp» rồi quay lại → chủ đề và tài liệu vẫn còn (chưa Lưu)', PF.concat([PRE_GUI]), TD(G_UI, ' · chủ đề ' + CD(G_UI) + ' · file ' + F(G_UI)),
    [TAO(G_UI), MO_CD(G_UI), UP(F(G_UI)),
      ['Bấm tab «Thông tin phiên họp» → chờ 3 giây → bấm lại tab «Tài liệu»', 'Chủ đề ' + CD(G_UI) + ' còn đúng tên; TL1 còn ở lưới'],
      ['Bấm tab «Nội dung phiên họp» → chờ 3 giây → bấm lại tab «Tài liệu»', 'Như bước trước'],
      DONG_HUY, HOAN(G_UI, 'HKG_TLC_07', DON_F)], 'Data integrity'),

  t('HKG_TLC_07', 'Chủ đề có 25 tài liệu → lưới cuộn, không phân trang, không vỡ khung (25 là mẫu, không phải ngưỡng)', PF.concat([PRE_GUI]), TD(G_UI, ' · chủ đề ' + CD(G_UI) + ' · 25 bản sao của `shared/upload-fixtures/data/valid/valid_pdf_1KB.pdf` đổi tên ' + TEN(G_UI, 'TL01.pdf') + ' … ' + TEN(G_UI, 'TL25.pdf')),
    [TAO(G_UI), MO_CD(G_UI),
      ['Trong chủ đề bấm «Thêm tài liệu» → bấm vùng chọn file → chọn cùng lúc 25 file TL01…TL25 → «Xác nhận»', 'Trước Xác nhận hiện «File chờ xác nhận (25)»; sau Xác nhận lưới có 25 dòng (chọn nhiều không được → thêm lần lượt từng file, ghi lại)'],
      ['Cuộn lưới tới dòng cuối; tìm thanh phân trang', 'Lưới cuộn, không có phân trang (Note TL 09-08-2024 «scroll thay phân trang»); không vỡ khung chủ đề; footer «Lưu · Hủy phiên họp · Đóng» vẫn bấm được'],
      DONG_HUY, DON_F], 'UI'),

  // ───────── UC-02 Chủ đề tài liệu › Thêm / xóa ─────────
  t('HKG_TLC_08', 'admin_A thêm chủ đề `QA-AUTOTEST TLC_08 <RUN_ID> CĐ1` → Lưu → mở lại tab Tài liệu thấy CĐ1 (form Cập nhật và form Tạo mới)', PB.concat(['- Form «Tạo mới phiên họp» chưa quan sát (HKG_TLC_01). Tab «Tài liệu» ở form Tạo mới không có «Thêm chủ đề» → riêng vế Tạo mới (bước 5–6) Blocked (Q-HKG-148), không Failed; vế form Cập nhật vẫn chấm']), TD('TLC_08', ' · chủ đề ' + CD('TLC_08') + ' · phiên thứ hai ' + TIEU('TLC_08', ' TM') + ' (tạo ở form Tạo mới) có chủ đề ' + CD('TLC_08', 2)),
    [TAO('TLC_08'),
      [MO_CD('TLC_08'), 'Ô «Tên chủ đề *» = ' + CD('TLC_08') + '; tên ở «Danh sách chủ đề» cập nhật theo'],
      [LUU, 'Toast «Cập nhật phiên họp thành công» (Observed)'],
      [MO_LAI('TLC_08'), 'Tab «Tài liệu» có đúng 1 chủ đề ' + CD('TLC_08') + ', tên khớp từng ký tự'],
      ['Đóng form → vế form Tạo mới: bấm «Thêm mới» → Tiêu đề = ' + TIEU('TLC_08', ' TM') + ', ' + W.BB + W.TP + ' (chưa Lưu) → bấm tab «Tài liệu» → ' + THEM_CD(CD('TLC_08', 2)) + ' → bấm «Lưu» một lần', 'Lưu được, phiên ' + TIEU('TLC_08', ' TM') + ' ở Bản nháp; chép nguyên văn toast (form Tạo mới chưa quan sát)'],
      [MO_SUA('TLC_08', ' TM'), 'Tab «Tài liệu» có đúng 1 chủ đề ' + CD('TLC_08', 2) + ', tên khớp từng ký tự; không có chủ đề → Failed (chủ đề thêm ở form Tạo mới không được lưu)'],
      DON], 'Happy path'),

  t('HKG_TLC_09', 'Thêm 3 chủ đề CĐ1, CĐ2, CĐ3 → Lưu → mở lại đủ 3, đúng thứ tự thêm', PB, TD('TLC_09', ' · chủ đề ' + CD('TLC_09', 1) + ', ' + CD('TLC_09', 2) + ', ' + CD('TLC_09', 3)),
    [TAO('TLC_09'),
      [MO_CD('TLC_09') + ' → ' + THEM_CD(CD('TLC_09', 2)) + ' → ' + THEM_CD(CD('TLC_09', 3)), '3 chủ đề theo thứ tự CĐ1, CĐ2, CĐ3'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_09'), 'Đủ 3 chủ đề, đúng thứ tự CĐ1, CĐ2, CĐ3, tên khớp'],
      DON], 'Positive'),

  t('HKG_TLC_10', 'Thêm 30 chủ đề (spec «không giới hạn») → lưu được, giao diện không vỡ — ghi nhận số đã thử, 30 không phải ngưỡng', PB.concat(['- 30 là mẫu, không phải ngưỡng (TLPH_10 «không giới hạn», K-01): chỉ ghi số chủ đề thêm được và thời gian Lưu']), TD('TLC_10', ' · 30 chủ đề ' + TEN('TLC_10', 'CĐ1') + ' … ' + TEN('TLC_10', 'CĐ30')),
    [TAO('TLC_10'),
      [MO_SUA('TLC_10') + ' → lặp 30 lần: ' + THEM_CD(TEN('TLC_10', 'CĐ<i>')) + ' (i = 1…30)', 'Đủ 30 chủ đề ở «Danh sách chủ đề», không vỡ khung; ghi số thực tế thêm được'],
      ['Bấm «Lưu», ghi thời gian từ lúc bấm tới khi hiện toast', 'Toast «Cập nhật phiên họp thành công»; thời gian chỉ ghi số, không chấm (K-01)'],
      [MO_LAI('TLC_10'), 'Đủ 30 chủ đề, đúng thứ tự CĐ1…CĐ30'],
      DON], 'Positive'),

  t('HKG_TLC_11', 'Phiên có 1 chủ đề → Xóa chủ đề → popup xác nhận → Đồng ý → chủ đề mất → Lưu → mở lại không còn', PB, TD('TLC_11', ' · chủ đề ' + CD('TLC_11')),
    [TAO('TLC_11'), MO_CD('TLC_11'), LUU,
      [MO_LAI('TLC_11'), 'Có CĐ1'],
      ['Bấm nút xóa ở chủ đề CĐ1', 'Hiện popup xác nhận; spec chữ «Xác nhận xóa thông tin!» (TLPH_271 — ' + LYDO_LOI + ')'],
      ['Bấm nút đồng ý của popup («Đồng ý» theo spec TLPH_275 — nhãn khác thì chép)', 'Popup đóng; CĐ1 mất khỏi «Danh sách chủ đề»'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_11'), 'Không còn chủ đề nào'],
      DON], 'Positive'),

  ...[['HKG_TLC_12', 'đầu', 1, [2, 3], 'Business rule'], ['HKG_TLC_13', 'giữa', 2, [1, 3], 'Business rule'], ['HKG_TLC_14', 'cuối', 3, [1, 2], 'Business rule']].map(([id, vt, xoa, con, cov]) => {
    const m = id.replace('HKG_', '');
    return t(id, '3 chủ đề → xóa chủ đề ' + vt + ' (CĐ' + xoa + ') → còn CĐ' + con[0] + ', CĐ' + con[1] + ' đúng thứ tự sau Lưu', PB, TD(m, ' · chủ đề ' + CD(m, 1) + ', ' + CD(m, 2) + ', ' + CD(m, 3)),
      [TAO(m), MO_CD(m) + ' → ' + THEM_CD(CD(m, 2)) + ' → ' + THEM_CD(CD(m, 3)) + ' → ' + LUU,
        [MO_LAI(m), 'Có CĐ1, CĐ2, CĐ3 đúng thứ tự'],
        [XOA_CD(CD(m, xoa)), 'CĐ' + xoa + ' mất; còn CĐ' + con[0] + ', CĐ' + con[1]],
        [LUU, 'Toast «Cập nhật phiên họp thành công»'],
        [MO_LAI(m), 'Còn đúng CĐ' + con[0] + ', CĐ' + con[1] + ' theo thứ tự đó, tên khớp; chủ đề bị xóa không quay lại'],
        DON], cov);
  }),

  t('HKG_TLC_15', 'Xóa chủ đề → popup xác nhận → Hủy → chủ đề còn nguyên', PB, TD('TLC_15', ' · chủ đề ' + CD('TLC_15')),
    [TAO('TLC_15'), MO_CD('TLC_15') + ' → ' + TAT_TDD + ' → ' + LUU,
      [MO_LAI('TLC_15'), 'Có CĐ1, «Tự động duyệt» Tắt'],
      ['Bấm nút xóa ở chủ đề CĐ1 → ở popup xác nhận bấm «Hủy»', 'Popup đóng; CĐ1 còn nguyên tên và «Tự động duyệt» Tắt'],
      [DONG_LAI('TLC_15'), 'CĐ1 vẫn còn, không đổi'],
      DON], 'Negative'),

  t('HKG_TLC_16', 'Xóa chủ đề đang có 2 tài liệu → Lưu → mở lại: tài liệu đi theo chủ đề — ghi nhận xóa hẳn hay xóa mềm', PF.concat([W.PRE_TL]), TD('TLC_16', ' · chủ đề ' + CD('TLC_16') + ' · file ' + F('TLC_16', 'TL1.pdf') + ', ' + F('TLC_16', 'TL2.pdf')),
    [TAO('TLC_16'), MO_CD('TLC_16') + ' → ' + UP(F('TLC_16', 'TL1.pdf')),
      [UP(F('TLC_16', 'TL2.pdf')), 'Lưới CĐ1 có 2 dòng'],
      LUU,
      ['Mở DevTools → Network, tick «Preserve log» (R-17) → ' + MO_LAI('TLC_16'), 'CĐ1 còn 2 file (mất → dừng, case Blocked theo HKG_TLT_01)'],
      [XOA_CD(CD('TLC_16')), 'CĐ1 cùng 2 file mất khỏi tab'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_16') + '; ở Network mở phản hồi GET cấu hình phiên, tìm `documentTopics` và id 2 file', 'Tab không còn CĐ1; ' + GHI('Q-HKG-138', 'tài liệu xóa hẳn hay xóa mềm (phản hồi còn file / cờ xóa không)') + '; cùng phần này gắn Q-HKG-73'],
      ['Mở «Thư viện tài liệu» của admin_A → tìm «QA-AUTOTEST TLC_16 <RUN_ID>»', GN('file còn ở thư viện không')],
      DON_F], 'Business rule'),

  t('HKG_TLC_17', 'Phiên đã Công bố, chủ đề có tài liệu Đã duyệt (chu_tri tải) → admin_A xóa chủ đề — ghi nhận được hay bị chặn', PF.concat([W.PRE_CB, W.PRE_TLCT, PRE_84]), TD('TLC_17', ' · chủ đề ' + CD('TLC_17') + ' · file ' + F('TLC_17')),
    CB_CD('TLC_17').concat([W.VAO_CT('TLC_17'),
      [W.TL_CT(F('TLC_17')), 'TL1 hiện ở CĐ1 kèm «Đã duyệt»'],
      ['Rời phòng; đăng xuất, đăng nhập `admin_A` → ' + MO_SUA('TLC_17'), 'CĐ1 có TL1 ở lưới (không có → ghi, vế xóa vẫn chạy)'],
      ['Bấm nút xóa ở chủ đề CĐ1', GHI('Q-HKG-138', 'phiên Công bố, chủ đề có tài liệu Đã duyệt: cho xóa hay chặn (chép thông báo)')],
      ['Có popup xác nhận thì bấm đồng ý → ' + LUU + ' → ' + MO_LAI('TLC_17'), 'Ghi CĐ1 còn hay mất; ' + SAN],
      [TV_TLPH('thanh_vien', 'TLC_17'), GN('thanh_vien còn thấy TL1 không')],
      SC4_TV('chu_tri')]), 'Business rule'),

  t('HKG_TLC_18', 'Thêm chủ đề → Đóng form → hộp hỏi hủy thay đổi → Xác nhận → mở lại không có chủ đề; thêm chủ đề rồi F5 → không có chủ đề', PB, TD('TLC_18', ' · chủ đề ' + CD('TLC_18', 1) + ', ' + CD('TLC_18', 2)),
    [TAO('TLC_18'), MO_CD('TLC_18'),
      ['Bấm «Đóng»', 'Hiện hộp hỏi hủy thay đổi (Observed KS 2026-10-08)'],
      ['Bấm «Xác nhận»', 'Form đóng'],
      [MO_SUA('TLC_18'), 'Không có chủ đề nào'],
      ['Bấm «Thêm chủ đề» → đặt tên ' + CD('TLC_18', 2) + ' → nhấn F5', GHI('Q-HKG-92', 'trình duyệt có hỏi rời trang không')],
      ['Sau khi trang tải lại → ' + MO_SUA('TLC_18'), 'Không có chủ đề nào (CĐ2 không được lưu); có CĐ2 → Failed'],
      DON], 'Data integrity'),

  t('HKG_TLC_19', 'Phiên đã lưu có CĐ1: thêm CĐ2 rồi Đóng → ghi nhận cảnh báo «Bạn đã có thay đổi» / tự lưu nháp', PB.concat(['- Khác HKG_TLC_18 (R-63): HKG_TLC_18 kiểm phiên chưa có chủ đề nào — hủy thay đổi thì không lưu gì. Case này kiểm phiên ĐÃ có dữ liệu lưu (CĐ1): hủy thay đổi không được làm mất CĐ1, và so chữ hộp hỏi với «Bạn đã có thay đổi» + có tự lưu nháp không. Chữ hộp hỏi đã chép ở HKG_TLC_18 bước 2 cùng lượt chạy thì chỉ đối chiếu, không chép lại']), TD('TLC_19', ' · chủ đề ' + CD('TLC_19', 1) + ', ' + CD('TLC_19', 2)),
    [TAO('TLC_19'), MO_CD('TLC_19') + ' → ' + LUU,
      [MO_LAI('TLC_19'), 'Có CĐ1'],
      [THEM_CD(CD('TLC_19', 2)) + ' → bấm «Đóng»', 'Có hộp hỏi hủy thay đổi (Observed); ' + GHI('Q-HKG-92', 'chữ cảnh báo so với «Bạn đã có thay đổi» (Note meeting 02/08/2024, TLPH_178–180)')],
      ['Bấm «Xác nhận» → ' + MO_SUA('TLC_19'), 'CĐ1 còn nguyên tên (hủy thay đổi không làm mất dữ liệu đã lưu); mất CĐ1 → Failed; ' + GN('có tự lưu nháp CĐ2 không — còn CĐ2 thì chép')],
      DON], 'UI'),

  // ───────── UC-02 › Tên chủ đề ─────────
  t('HKG_TLC_20', 'Xóa hết tên mặc định «Chủ đề chưa đặt tên» để trống Tên chủ đề → Lưu → báo bắt buộc, không lưu', PB, TD('TLC_20', ' · Tên chủ đề = rỗng'),
    [TAO('TLC_20'),
      [MO_SUA('TLC_20') + ' → bấm «Thêm chủ đề»', 'Tên mặc định «Chủ đề chưa đặt tên» (Observed)'],
      ['Ô «Tên chủ đề *» bấm Ctrl+A → Delete, bấm ra ngoài ô', 'Ô trống'],
      ['Bấm «Lưu»', 'Không lưu: báo lỗi tại ô hoặc toast; spec «Tên chủ đề tài liệu là bắt buộc!» (TLPH_49 — ' + LYDO_LOI + '); không có toast «Cập nhật phiên họp thành công»; lưu được → Failed'],
      [DONG_LAI('TLC_20'), 'Không có chủ đề nào (chủ đề tên trống không được lưu)'],
      DON], 'Negative'),

  t('HKG_TLC_21', 'Tên chủ đề toàn khoảng trắng (5 dấu cách) → xử lý như để trống', PB, TD('TLC_21', ' · Tên chủ đề = 5 dấu cách'),
    [TAO('TLC_21'),
      [MO_SUA('TLC_21') + ' → bấm «Thêm chủ đề» → ô «Tên chủ đề *» Ctrl+A → gõ 5 dấu cách', 'Ô chứa 5 dấu cách'],
      ['Bấm «Lưu»', 'Như HKG_TLC_20: không lưu, báo bắt buộc (' + LYDO_LOI + '); lưu chủ đề tên khoảng trắng → Failed'],
      [DONG_LAI('TLC_21'), 'Không có chủ đề nào'],
      DON], 'Negative'),

  t('HKG_TLC_22', 'Tên «  QA-AUTOTEST TLC_22 <RUN_ID> CĐ1  » (2 dấu cách đầu, 2 cuối) → lưu đã cắt khoảng trắng đầu/cuối', PB, TD('TLC_22', ' · Tên chủ đề = 2 dấu cách + ' + CD('TLC_22') + ' + 2 dấu cách'),
    [TAO('TLC_22'),
      [MO_SUA('TLC_22') + ' → bấm «Thêm chủ đề» → ô «Tên chủ đề *» Ctrl+A → dán 2 dấu cách + `QA-AUTOTEST TLC_22 <RUN_ID> CĐ1` + 2 dấu cách', 'Ô nhận chuỗi'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_22') + ' → DevTools chọn ô «Tên chủ đề *», Console gõ `$0.value` và `$0.value.length`', 'Giá trị = `QA-AUTOTEST TLC_22 <RUN_ID> CĐ1`, không còn khoảng trắng đầu/cuối (checklist mục 2.1); còn → Failed'],
      DON], 'Positive'),

  t('HKG_TLC_23', 'Tên chủ đề đúng 256 ký tự → lưu đủ 256', PB, TD('TLC_23', ' · Tên chủ đề = ' + CHUOI(256)),
    [TAO('TLC_23'),
      [MO_SUA('TLC_23') + ' → bấm «Thêm chủ đề» → ô «Tên chủ đề *» Ctrl+A → dán chuỗi 256 ký tự', 'Ô nhận đủ (`$0.value.length` = 256), không báo lỗi'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_23') + ' → đọc `$0.value.length` của ô tên', 'Độ dài = 256, khớp từng ký tự chuỗi đã nhập (TLPH_54)'],
      DON], 'Boundary'),

  t('HKG_TLC_24', 'Tên chủ đề 257 ký tự → báo «Không được dài quá 256 ký tự!», không lưu', PB, TD('TLC_24', ' · Tên chủ đề = ' + CHUOI(256) + ' rồi gõ thêm 1 ký tự «b» (tổng 257)'),
    [TAO('TLC_24'),
      [MO_SUA('TLC_24') + ' → bấm «Thêm chủ đề» → ô «Tên chủ đề *» Ctrl+A → dán chuỗi 256 ký tự → đặt con trỏ cuối ô, gõ phím thêm 1 ký tự «b» (gõ, không dán); đọc `$0.value.length`', 'Ô dừng ở 256 (ghi «chặn gõ») hoặc nhận 257 và báo «Không được dài quá 256 ký tự!» (TLPH_54 — ' + LYDO_LOI + ')'],
      ['Bấm «Lưu»', 'Không lưu chuỗi 257: ô đang 257 → báo lỗi, không có toast thành công; lưu được 257 → Failed. Ô đã chặn ở 256 mà lưu → ghi «Spec mismatch» (spec báo lỗi), không Failed'],
      [DONG_LAI('TLC_24') + ' → đọc `$0.value.length` của ô tên (nếu có chủ đề)', 'Không có chủ đề dài 257 ký tự'],
      DON], 'Boundary'),

  t('HKG_TLC_25', 'Hai chủ đề cùng tên `QA-AUTOTEST TLC_25 <RUN_ID> CĐ1` trong một phiên → báo trùng, không lưu', PB, TD('TLC_25', ' · 2 chủ đề cùng tên ' + CD('TLC_25')),
    [TAO('TLC_25'),
      [MO_CD('TLC_25') + ' → ' + THEM_CD(CD('TLC_25')), 'Hai chủ đề cùng tên ' + CD('TLC_25')],
      ['Bấm «Lưu»', 'Không lưu; báo trùng — spec «Tên chủ đề đã tồn tại!» (TLPH_50 — ' + LYDO_LOI + '); lưu được → Failed'],
      [DONG_LAI('TLC_25'), 'Không có chủ đề nào'],
      DON], 'Negative'),

  t('HKG_TLC_26', 'Hai chủ đề «… cđ1» và «… CĐ1» (khác HOA/thường) trong một phiên — ghi nhận', PB, TD('TLC_26', ' · chủ đề ' + CD('TLC_26') + ' và ' + TEN('TLC_26', 'cđ1')),
    [TAO('TLC_26'),
      [MO_CD('TLC_26') + ' → ' + THEM_CD(TEN('TLC_26', 'cđ1')), 'Hai chủ đề ở danh sách'],
      ['Bấm «Lưu»', GHI('Q-HKG-76', 'chặn như trùng tên hay lưu cả hai')],
      [DONG_LAI('TLC_26'), 'Ghi số chủ đề còn sau mở lại; khớp kết quả bước Lưu'],
      DON], 'Negative'),

  t('HKG_TLC_27', 'Tên chủ đề trùng với chủ đề của phiên khác → cho phép', PB, TD('TLC_27', ' · phiên A ' + TIEU('TLC_27', ' A') + ', phiên B ' + TIEU('TLC_27', ' B') + ' · cả hai có chủ đề ' + CD('TLC_27')),
    [TAOP('TLC_27', TP, ' A'),
      [MO_SUA('TLC_27', ' A') + ' → ' + THEM_CD(CD('TLC_27')) + ' → ' + LUU + ' → Đóng form', 'Phiên A lưu được'],
      TAOP('TLC_27', TP, ' B'),
      [MO_SUA('TLC_27', ' B') + ' → ' + THEM_CD(CD('TLC_27')) + ' (cùng tên chủ đề của phiên A)', 'Không báo trùng tại ô'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»; không báo «Tên chủ đề đã tồn tại!» (TLPH_50 chỉ chặn trong một phiên)'],
      [MO_LAI('TLC_27', ' B'), 'Phiên B có ' + CD('TLC_27')],
      ['Đóng form → ' + MO_SUA('TLC_27', ' A'), 'Phiên A vẫn có ' + CD('TLC_27')],
      DON], 'Positive'),

  t('HKG_TLC_28', 'Tên có số và ký tự đặc biệt `QA-AUTOTEST TLC_28 <RUN_ID> CĐ 1 !@#$%^&*()` → lưu, hiển thị đúng', PB, TD('TLC_28', ' · Tên chủ đề = ' + TEN('TLC_28', 'CĐ 1 !@#$%^&*()')),
    [TAO('TLC_28'),
      [MO_SUA('TLC_28') + ' → ' + THEM_CD(TEN('TLC_28', 'CĐ 1 !@#$%^&*()')), 'Ô nhận đủ chuỗi'],
      [LUU, 'Toast «Cập nhật phiên họp thành công» (TLPH_52–53)'],
      [MO_LAI('TLC_28'), 'Tên hiện nguyên văn, khớp từng ký tự ở ô và ở «Danh sách chủ đề»'],
      DON], 'Positive'),

  t('HKG_TLC_29', 'Tên chủ đề chứa `<b>CĐ</b><img src=x onerror="document.title=\'XSS\'">` → không thực thi; ghi nhận báo lỗi hay lưu dạng text', PB.concat([LANE_SEC]), TD('TLC_29', ' · Tên chủ đề = `QA-AUTOTEST TLC_29 <RUN_ID> <b>CĐ</b>' + XSS + '`'),
    [TAO('TLC_29'),
      'Ghi tiêu đề tab trình duyệt; mở DevTools → Console',
      [MO_SUA('TLC_29') + ' → bấm «Thêm chủ đề» → ô «Tên chủ đề *» Ctrl+A → dán chuỗi ở Test Data', 'Tiêu đề tab không đổi thành «XSS»; chữ không in đậm'],
      ['Bấm «Lưu»', GHI('Q-HKG-135', 'báo lỗi (spec TLPH_51) hay lưu dạng text') + '; tiêu đề tab không thành «XSS», Console không có lỗi từ `onerror`'],
      [DONG_LAI('TLC_29'), 'Nếu đã lưu: tên hiện nguyên văn dạng text (thấy cả `<b>`, `<img`), không có ảnh vỡ, tiêu đề tab không đổi; thực thi → Failed (bảo mật, R-19)'],
      DON], 'Security'),

  t('HKG_TLC_30', 'Tên chủ đề có emoji `QA-AUTOTEST TLC_30 <RUN_ID> CĐ 📁` — ghi nhận', PB, TD('TLC_30', ' · Tên chủ đề = ' + TEN('TLC_30', 'CĐ 📁')),
    [TAO('TLC_30'),
      [MO_SUA('TLC_30') + ' → bấm «Thêm chủ đề» → ô «Tên chủ đề *» Ctrl+A → dán chuỗi ở Test Data', 'Ô hiện đúng emoji'],
      ['Bấm «Lưu»', GHI('Q-HKG-85', 'emoji được lưu hay bị chặn')],
      [DONG_LAI('TLC_30'), 'Nếu đã lưu: ' + GN('emoji hiện đúng hay thành «?» / ô vuông')],
      DON], 'Negative'),

  t('HKG_TLC_31', 'Dán (Ctrl+V) chuỗi 300 ký tự vào Tên chủ đề → xử lý như gõ 257 (báo lỗi / chặn)', P.concat(['- Chạy HKG_TLC_24 trước: case này chấm theo cùng cách hệ xử lý chuỗi 257']), TD('TLC_31', ' · Tên chủ đề = ' + CHUOI(300)),
    [TAO('TLC_31'),
      [MO_SUA('TLC_31') + ' → bấm «Thêm chủ đề» → ô «Tên chủ đề *» Ctrl+A → Ctrl+V chuỗi 300 ký tự; đọc `$0.value.length`', 'Ô cắt còn 256 (ghi «cắt khi dán») hoặc nhận 300 và báo «Không được dài quá 256 ký tự!» (TLPH_55 — ' + LYDO_LOI + ')'],
      ['Bấm «Lưu»', 'Không lưu chuỗi 300; lưu được 300 → Failed. Cách xử lý khác HKG_TLC_24 → ghi khác biệt'],
      [DONG_LAI('TLC_31'), 'Không có chủ đề dài 300 ký tự'],
      DON], 'Boundary'),

  t('HKG_TLC_32', 'Gõ Telex «Chủ đề ngân sách» vào Tên chủ đề → không mất dấu, không nhảy con trỏ', PB, TD('TLC_32', ' · Tên chủ đề = `QA-AUTOTEST TLC_32 <RUN_ID> Chủ đề ngân sách` · bộ gõ Telex'),
    [TAO('TLC_32'),
      [MO_SUA('TLC_32') + ' → bấm «Thêm chủ đề» → ô «Tên chủ đề *» Ctrl+A → tắt bộ gõ, dán `QA-AUTOTEST TLC_32 <RUN_ID> ` → bật Telex, gõ phím `Chur ddeef ngaan sachs`', 'Ô hiện «QA-AUTOTEST TLC_32 <RUN_ID> Chủ đề ngân sách»: đủ dấu, không lặp / mất ký tự, con trỏ ở cuối (R-47)'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_32'), 'Tên khớp nguyên văn'],
      DON], 'Positive'),

  // ───────── UC-02 › Tìm chủ đề ─────────
  // Nhóm TLCTK (33 → 39): bước 1–2 dựng phiên có 3 chủ đề đã Lưu; case chỉ tìm, không lưu thay đổi
  t('HKG_TLC_33', '3 chủ đề «… Alpha», «… Beta», «… Gamma» → gõ «Beta» vào ô Từ khóa → chỉ còn Beta', PB.concat([PRE_GTK]), TD_GTK(),
    DUNG_TK.concat([
      [MO_SUA(G_TK), '3 chủ đề Alpha, Beta, Gamma'],
      [TU_KHOA('«Beta»'), 'Danh sách chỉ còn chủ đề «… Beta» (TLPH_37)'],
      DONG, HOAN(G_TK, 'HKG_TLC_39')]), 'Positive'),

  t('HKG_TLC_34', 'Gõ chuỗi con «eta» → ra chủ đề Beta', PB.concat([PRE_GTK]), TD_GTK(' · từ khóa «eta»'),
    DUNG_TK.concat([
      [MO_SUA(G_TK), '3 chủ đề Alpha, Beta, Gamma'],
      [TU_KHOA('«eta»'), 'Chỉ còn «… Beta» (tìm chuỗi con — TLPH_40)'],
      DONG, HOAN(G_TK, 'HKG_TLC_39')]), 'Positive'),

  t('HKG_TLC_35', 'Gõ «khongco» rồi «a@b.vn» vào ô Từ khóa → danh sách trống, không lỗi — ghi nhận chữ', PB.concat([PRE_GTK]), TD_GTK(' · từ khóa «khongco», «a@b.vn»'),
    DUNG_TK.concat([
      [MO_SUA(G_TK), '3 chủ đề Alpha, Beta, Gamma'],
      [TU_KHOA('«khongco»'), 'Danh sách chủ đề trống, không lỗi (TLPH_38); ' + GN('chữ trạng thái rỗng')],
      [TU_KHOA('«a@b.vn»'), 'Danh sách trống, không lỗi (TLPH_39); ' + SAN],
      DONG, HOAN(G_TK, 'HKG_TLC_39')]), 'Negative'),

  t('HKG_TLC_36', 'Gõ `<b>Beta</b>` rồi `' + XSS + '` vào ô Từ khóa → không thực thi, không vỡ giao diện', PB.concat([PRE_GTK, LANE_SEC]), TD_GTK(' · từ khóa `<b>Beta</b>`, rồi `' + XSS + '`'),
    DUNG_TK.concat([
      [MO_SUA(G_TK), '3 chủ đề Alpha, Beta, Gamma'],
      'Ghi tiêu đề tab; mở DevTools → Console',
      [TU_KHOA('`<b>Beta</b>`'), 'Không in đậm ở đâu; khung danh sách không vỡ; Console không lỗi; ' + GN('danh sách ra gì (trống hay Beta)') + ' (TLPH_36)'],
      [TU_KHOA('`' + XSS + '`'), 'Tiêu đề tab không đổi thành «XSS»; không có ảnh vỡ; Console không có lỗi từ `onerror`; thực thi → Failed (bảo mật, R-19)'],
      DONG, HOAN(G_TK, 'HKG_TLC_39')]), 'Security'),

  t('HKG_TLC_37', 'Gõ «Beta» rồi xóa hết từ khóa → hiện lại đủ 3 chủ đề', PB.concat([PRE_GTK]), TD_GTK(),
    DUNG_TK.concat([
      [MO_SUA(G_TK), '3 chủ đề Alpha, Beta, Gamma'],
      [TU_KHOA('«Beta»'), 'Chỉ còn «… Beta»'],
      ['Xóa hết chữ trong ô «Từ khóa» (Ctrl+A → Delete)', 'Hiện lại đủ 3 chủ đề, đúng thứ tự Alpha, Beta, Gamma'],
      DONG, HOAN(G_TK, 'HKG_TLC_39')]), 'Positive'),

  t('HKG_TLC_38', 'Gõ «beta» (khác HOA) và «chu de» (không dấu) vào ô Từ khóa — ghi nhận', PB.concat([PRE_GTK]), TD_GTK(' · thêm chủ đề ' + TEN(G_TK, 'Chủ đề Delta') + ' (không Lưu)'),
    DUNG_TK.concat([
      [MO_SUA(G_TK) + ' → ' + THEM_CD(TEN(G_TK, 'Chủ đề Delta')) + ' (không Lưu)', '4 chủ đề ở danh sách'],
      [TU_KHOA('«beta»'), GHI('Q-HKG-76', 'có ra «… Beta» không (không phân biệt HOA/thường?)')],
      [TU_KHOA('«chu de»'), GHI('Q-HKG-76', 'có ra «… Chủ đề Delta» không (tìm không dấu?)')],
      [DONG_HUY + ' → ' + MO_SUA(G_TK), 'Còn đúng 3 chủ đề Alpha, Beta, Gamma (Delta không được lưu — phiên nhóm giữ nguyên cho case sau)'],
      DONG, HOAN(G_TK, 'HKG_TLC_39')]), 'Positive'),

  t('HKG_TLC_39', 'Gõ `%` rồi `_` vào ô Từ khóa → không ra toàn bộ chủ đề', PB.concat([PRE_GTK]), TD_GTK(' · tên chủ đề dạng `QA-AUTOTEST ' + G_TK + ' <RUN_ID> Alpha`: mã nhóm và <RUN_ID> (yyyyMMddHHmm) không chứa `%` hay `_`, nên không tên nào chứa hai ký tự này'),
    DUNG_TK.concat([
      [MO_SUA(G_TK), '3 chủ đề Alpha, Beta, Gamma; đọc lại tên — có tên chứa `%` hoặc `_` thì dừng, case Blocked (dữ liệu dựng sai), không Failed'],
      [TU_KHOA('`%`'), 'Danh sách trống (không chủ đề nào chứa `%`); ra cả 3 → Failed (ký tự đại diện lọt vào truy vấn)'],
      [TU_KHOA('`_`'), 'Danh sách trống; ra cả 3 → Failed'],
      DONG, DON]), 'Negative'),

  t('HKG_TLC_40', 'Tìm theo tên tài liệu / tên nhóm tài liệu ở ô Từ khóa (biên bản bổ sung) — ghi nhận có hay không', PF.concat(['- Đã chạy HKG_TLT_53 và PASS (nhóm tài liệu có file lưu được); Failed/Blocked → riêng vế tìm theo tên nhóm Blocked, không Failed']), TD('TLC_40', ' · chủ đề Alpha, Beta, Gamma · file ' + F('TLC_40', 'Omega.pdf') + ' trong Alpha · nhóm ' + NHOM('TLC_40') + ' (chứa file ' + F('TLC_40', 'Sigma.pdf') + ') trong Gamma'),
    [TAO('TLC_40'),
      [ABG('TLC_40'), '3 chủ đề ở danh sách'],
      ['Trong chủ đề Alpha: ' + UP(F('TLC_40', 'Omega.pdf')), 'File hiện ở lưới Alpha'],
      ['Trong chủ đề Gamma bấm «Thêm nhóm tài liệu» → «Tên nhóm tài liệu *» = ' + NHOM('TLC_40') + ' → trong popup bấm «Thêm tài liệu» → chọn ' + F('TLC_40', 'Sigma.pdf') + ' → «Xác nhận» → «Lưu» của popup', 'Nhóm hiện trong Gamma, có 1 file (nhóm không rỗng — tránh vùng Q-HKG-144)'],
      [TU_KHOA('«Omega»'), GHI('Q-HKG-142', 'có ra chủ đề Alpha theo tên tài liệu không')],
      [TU_KHOA('«Nhóm1»'), GHI('Q-HKG-142', 'có ra chủ đề Gamma theo tên nhóm không')],
      DONG_HUY, DON_F], 'Positive'),

  // ───────── UC-02 › Sắp xếp chủ đề & nhóm ─────────
  t('HKG_TLC_41', 'Sắp xếp chủ đề → popup kéo thả CĐ3 lên đầu → Áp dụng → thứ tự mới; Lưu → mở lại giữ', PB, TD('TLC_41', ' · chủ đề CĐ1, CĐ2, CĐ3'),
    [TAO('TLC_41'), MO_CD('TLC_41') + ' → ' + THEM_CD(CD('TLC_41', 2)) + ' → ' + THEM_CD(CD('TLC_41', 3)) + ' → ' + LUU,
      [MO_LAI('TLC_41'), 'CĐ1, CĐ2, CĐ3'],
      ['Bấm «Sắp xếp chủ đề»', 'Mở popup sắp xếp liệt kê CĐ1, CĐ2, CĐ3 (TLPH_188)'],
      ['Kéo CĐ3 thả lên trên CĐ1', 'Popup hiện CĐ3, CĐ1, CĐ2'],
      ['Bấm nút áp dụng của popup («Áp dụng» theo spec TLPH_189 — khác thì chép nhãn)', 'Popup đóng; «Danh sách chủ đề» theo thứ tự CĐ3, CĐ1, CĐ2'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_41'), 'Thứ tự CĐ3, CĐ1, CĐ2 được giữ'],
      DON], 'Positive'),

  t('HKG_TLC_42', 'Sắp xếp chủ đề → kéo thả → Đóng popup → thứ tự cũ', PB, TD('TLC_42', ' · chủ đề CĐ1, CĐ2, CĐ3'),
    [TAO('TLC_42'), MO_CD('TLC_42') + ' → ' + THEM_CD(CD('TLC_42', 2)) + ' → ' + THEM_CD(CD('TLC_42', 3)) + ' → ' + LUU,
      [MO_LAI('TLC_42') + ' → bấm «Sắp xếp chủ đề»', 'Popup liệt kê CĐ1, CĐ2, CĐ3'],
      ['Kéo CĐ3 thả lên trên CĐ1', 'Popup hiện CĐ3, CĐ1, CĐ2'],
      ['Bấm X / «Đóng» của popup (không áp dụng)', '«Danh sách chủ đề» vẫn CĐ1, CĐ2, CĐ3 (TLPH_189)'],
      [DONG_LAI('TLC_42'), 'Vẫn CĐ1, CĐ2, CĐ3'],
      DON], 'Negative'),

  t('HKG_TLC_43', 'Thay đổi thứ tự 2 nhóm tài liệu trong chủ đề → Lưu → mở lại giữ thứ tự mới', PF.concat([W.PRE_TL, '- Đã chạy HKG_TLT_53 và PASS (nhóm tài liệu lưu được); Failed/Blocked → case này Blocked, không Failed', '- Control «Thay đổi thứ tự nhóm» chưa quan sát (HKG_TLC_02 ghi nhận). Không có → case Blocked (Spec mismatch TLPH_172), không Failed']), TD('TLC_43', ' · chủ đề ' + CD('TLC_43') + ' · nhóm ' + NHOM('TLC_43', 1) + ' (file ' + F('TLC_43', 'TL1.pdf') + '), ' + NHOM('TLC_43', 2) + ' (file ' + F('TLC_43', 'TL2.pdf') + ')'),
    [TAO('TLC_43'), MO_CD('TLC_43'),
      ['Trong chủ đề bấm «Thêm nhóm tài liệu» → «Tên nhóm tài liệu *» = ' + NHOM('TLC_43', 1) + ' → trong popup bấm «Thêm tài liệu» → chọn ' + F('TLC_43', 'TL1.pdf') + ' → «Xác nhận» → «Lưu» của popup', 'Nhóm1 hiện trong chủ đề'],
      ['Lặp lại với ' + NHOM('TLC_43', 2) + ' và ' + F('TLC_43', 'TL2.pdf'), 'Nhóm1, Nhóm2 theo thứ tự'],
      LUU,
      [MO_LAI('TLC_43'), 'Nhóm1, Nhóm2 còn (mất → case Blocked theo HKG_TLT_53 / HKG_TLT_01)'],
      ['Tìm control «Thay đổi thứ tự nhóm» → kéo Nhóm2 lên trên Nhóm1 → áp dụng', 'Thứ tự Nhóm2, Nhóm1'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_43'), 'Thứ tự Nhóm2, Nhóm1 được giữ (TLPH_172)'],
      DON_F], 'Positive'),

  // ───────── UC-03 Người duyệt › Người duyệt tài liệu chung ─────────
  t('HKG_TLC_44', 'Chọn nguoi_duyet_tl ở «Người duyệt tài liệu chung» → hiện thẻ → Lưu → mở lại còn thẻ', PB, TD('TLC_44', ' · Người duyệt tài liệu chung = «' + ND_DUYET + '»'),
    [TAO('TLC_44'),
      [MO_SUA('TLC_44') + ' → ' + CHON(O_DC, ND_DUYET), 'Ô hiện thẻ «' + ND_DUYET + '» (TLPH_19–20)'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_44'), 'Thẻ «' + ND_DUYET + '» còn ở «Người duyệt tài liệu chung»'],
      DON], 'Happy path'),

  t('HKG_TLC_45', 'Gõ một phần tên «Người duyệt» vào «Người duyệt tài liệu chung» → danh sách lọc đúng', PB.concat([PRE_GND]), TD(G_ND, ' · từ khóa «Người duyệt»'),
    [TAO(G_ND),
      [MO_SUA(G_ND) + ' → bấm ô «' + O_DC + '» → gõ «Người duyệt»', 'Danh sách chỉ gồm người có tên chứa «Người duyệt», có «' + ND_DUYET + '»; không có dòng không chứa chuỗi (vd «' + TV + '») (TLPH_19)'],
      'Nhấn Esc → bấm «Đóng» (có hộp hỏi hủy thay đổi thì «Xác nhận»)',
      HOAN(G_ND, 'HKG_TLC_55')], 'Positive'),

  t('HKG_TLC_46', 'Chọn 2 người duyệt chung (nguoi_duyet_tl, thu_ky) → người đã chọn ẩn khỏi danh sách', PB, TD('TLC_46', ' · Người duyệt tài liệu chung = «' + ND_DUYET + '», «' + TK + '»'),
    [TAO('TLC_46'),
      [MO_SUA('TLC_46') + ' → ' + CHON(O_DC, ND_DUYET), 'Thẻ «' + ND_DUYET + '»'],
      ['Ô «' + O_DC + '» gõ «QA-AUTOTEST»', 'Danh sách không còn «' + ND_DUYET + '» (TLPH_22); có «' + TK + '»'],
      [CHON(O_DC, TK), 'Ô có 2 thẻ'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_46'), 'Còn đủ 2 thẻ'],
      DON], 'Positive'),

  t('HKG_TLC_47', 'Không chọn được cùng một người duyệt chung hai lần', PB.concat([PRE_GND]), TD(G_ND, ' · «' + ND_DUYET + '» chọn 2 lần'),
    [TAO(G_ND),
      [MO_SUA(G_ND) + ' → ' + CHON(O_DC, ND_DUYET), 'Thẻ «' + ND_DUYET + '»'],
      ['Ô «' + O_DC + '» gõ lại «' + ND_DUYET + '» → bấm dòng nếu có', 'Không có dòng để chọn, hoặc bấm không thêm thẻ thứ hai; ô chỉ 1 thẻ (TLPH_21)'],
      DONG_HUY, HOAN(G_ND, 'HKG_TLC_55')], 'Negative'),

  t('HKG_TLC_48', '[Spec UI cũ] Gõ tên không tồn tại vào «Người duyệt tài liệu chung» → «Không tìm thấy kết quả»', PB.concat([PRE_GND]), TD(G_ND, ' · từ khóa ' + TEN(G_ND, 'khongtontai')),
    [TAO(G_ND),
      [MO_SUA(G_ND) + ' → bấm ô «' + O_DC + '» → gõ ' + TEN(G_ND, 'khongtontai'), 'Danh sách rỗng; theo spec chữ «Không tìm thấy kết quả» (TLPH_23); ' + SPEC_MM],
      'Nhấn Esc → bấm «Đóng» (có hộp hỏi hủy thay đổi thì «Xác nhận»)',
      HOAN(G_ND, 'HKG_TLC_55')], 'Negative'),

  t('HKG_TLC_49', 'Bỏ thẻ người duyệt chung (x) → Lưu → mở lại không còn', PB, TD('TLC_49', ' · Người duyệt tài liệu chung = «' + ND_DUYET + '» rồi bỏ'),
    [TAO('TLC_49'), MO_SUA('TLC_49') + ' → ' + CHON(O_DC, ND_DUYET) + ' → ' + LUU,
      [MO_LAI('TLC_49'), 'Có thẻ «' + ND_DUYET + '»'],
      ['Bấm x trên thẻ «' + ND_DUYET + '»', 'Thẻ mất, ô trống'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_49'), 'Ô «' + O_DC + '» trống'],
      DON], 'Positive'),

  t('HKG_TLC_50', 'Gõ `<b>x</b>` vào ô tìm «Người duyệt tài liệu chung» → không thực thi; ghi nhận báo lỗi hay coi là chữ', PB.concat([PRE_GND, LANE_SEC]), TD(G_ND, ' · từ khóa `<b>x</b>`, rồi `' + XSS + '`'),
    [TAO(G_ND),
      'Ghi tiêu đề tab; mở DevTools → Console',
      [MO_SUA(G_ND) + ' → bấm ô «' + O_DC + '» → gõ `<b>x</b>`', 'Không in đậm, khung không vỡ, Console không lỗi; ' + GHI('Q-HKG-135', 'báo lỗi (spec TLPH_23) hay coi là chữ tìm')],
      ['Ô «' + O_DC + '» xóa hết chữ → dán `' + XSS + '`', 'Tiêu đề tab không đổi thành «XSS»; không có ảnh vỡ; Console không có lỗi từ `onerror`; thực thi → Failed (bảo mật, R-19)'],
      'Nhấn Esc → bấm «Đóng» (có hộp hỏi hủy thay đổi thì «Xác nhận»)',
      HOAN(G_ND, 'HKG_TLC_55')], 'Security'),

  t('HKG_TLC_51', 'Thẻ người duyệt chung đã chọn hiện trạng thái «chưa tham gia» — ghi nhận nhãn và nghĩa', PB.concat([PRE_GND]), TD(G_ND, ' · Người duyệt tài liệu chung = «' + ND_DUYET + '»'),
    [TAO(G_ND),
      [MO_SUA(G_ND) + ' → ' + CHON(O_DC, ND_DUYET), 'Thẻ hiện'],
      ['Đọc chữ, biểu tượng trên thẻ; di chuột lên thẻ đọc tooltip', GHI('Q-HKG-49', 'thẻ có trạng thái «chưa tham gia» không, nghĩa là gì (TLPH_20)')],
      DONG_HUY, HOAN(G_ND, 'HKG_TLC_55')], 'UI'),

  // ───────── UC-03 › Tìm kiếm nâng cao «Thêm thành phần tham dự» ─────────
  t('HKG_TLC_52', 'Popup tìm kiếm nâng cao: chế độ Tất cả / Đơn vị / Nhóm → chọn đơn vị «Phòng Công nghệ thông tin» → về thành thẻ', P.concat([PRE_TKNC]), TD('TLC_52', ' · đơn vị «' + DVI + '» (D-22)'),
    [TAO('TLC_52'),
      [MO_SUA('TLC_52') + ' → bấm biểu tượng tìm kiếm nâng cao ở ô «' + O_DC + '»', 'Mở popup «Thêm thành phần tham dự»; có chế độ «Tất cả», «Đơn vị», «Nhóm», mặc định «Tất cả» (TLPH_24–27 — nhãn khác thì chép)'],
      ['Chọn lần lượt «Đơn vị», «Nhóm», rồi lại «Đơn vị»; đọc danh sách mỗi lần', 'Mỗi chế độ hiện đúng loại (đơn vị / nhóm), không lỗi'],
      ['Ở chế độ «Đơn vị» tick «' + DVI + '» → bấm nút xác nhận của popup', 'Popup đóng; ô hiện thẻ «' + DVI + '»'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_52'), 'Thẻ «' + DVI + '» còn'],
      DON], 'Positive'),

  t('HKG_TLC_53', 'Popup tìm kiếm nâng cao: gõ tên cá nhân «QA-AUTOTEST Thành viên» rồi Enter → hiện kèm đơn vị cha', PB.concat([PRE_GND, PRE_TKNC]), TD(G_ND, ' · từ khóa «' + TV + '»'),
    [TAO(G_ND),
      [MO_SUA(G_ND) + ' → bấm biểu tượng tìm kiếm nâng cao ở ô «' + O_DC + '»', 'Popup «Thêm thành phần tham dự» mở'],
      ['Ô tìm của popup gõ «' + TV + '» → Enter', 'Hiện «' + TV + '» kèm đơn vị cha «' + DVI + '» (TLPH_28–30, TLPH_32)'],
      'Đóng popup → bấm «Đóng» (có hộp hỏi hủy thay đổi thì «Xác nhận»)',
      HOAN(G_ND, 'HKG_TLC_55')], 'Positive'),

  t('HKG_TLC_54', 'Popup tìm kiếm nâng cao: tìm bằng chữ thứ hai trở đi của tên («viên») → vẫn ra', PB.concat([PRE_GND, PRE_TKNC]), TD(G_ND, ' · từ khóa «viên»'),
    [TAO(G_ND),
      [MO_SUA(G_ND) + ' → bấm biểu tượng tìm kiếm nâng cao ở ô «' + O_DC + '»', 'Popup mở'],
      ['Ô tìm của popup gõ «viên» → Enter', 'Có «' + TV + '» trong kết quả (TLPH_33)'],
      'Đóng popup → bấm «Đóng» (có hộp hỏi hủy thay đổi thì «Xác nhận»)',
      HOAN(G_ND, 'HKG_TLC_55')], 'Positive'),

  t('HKG_TLC_55', 'Popup tìm kiếm nâng cao: từ khóa «khongco» rồi email «a@b.vn» → «Không có kết quả phù hợp»', PB.concat([PRE_GND, PRE_TKNC]), TD(G_ND, ' · từ khóa «khongco», «a@b.vn»'),
    [TAO(G_ND),
      [MO_SUA(G_ND) + ' → bấm biểu tượng tìm kiếm nâng cao ở ô «' + O_DC + '»', 'Popup mở'],
      ['Ô tìm của popup gõ «khongco» → Enter', 'Không có dòng; spec chữ «Không có kết quả phù hợp» (TLPH_31 — ' + LYDO_LOI + ')'],
      ['Ô tìm xóa hết, gõ «a@b.vn» → Enter', 'Không có dòng (TLPH_34); ' + SAN],
      'Đóng popup → bấm «Đóng» (có hộp hỏi hủy thay đổi thì «Xác nhận»)',
      DON], 'Negative'),

  // ───────── UC-03 › Người duyệt chủ đề ─────────
  t('HKG_TLC_56', 'Tắt Tự động duyệt → chọn nguoi_duyet_tl làm người duyệt CĐ1 → Lưu → mở lại còn', PB, TD('TLC_56', ' · chủ đề ' + CD('TLC_56') + ' · Người duyệt tài liệu của chủ đề = «' + ND_DUYET + '»'),
    [TAO('TLC_56'),
      [MO_CD('TLC_56') + ' → ' + TAT_TDD, 'Ô «' + O_DCD + '» mở (TLPH_48)'],
      [CHON(O_DCD, ND_DUYET), 'Thẻ «' + ND_DUYET + '» (TLPH_56)'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_56'), 'CĐ1: «Tự động duyệt» Tắt, thẻ «' + ND_DUYET + '» còn'],
      DON], 'Positive'),

  t('HKG_TLC_57', 'Chọn 2 người duyệt chủ đề (nguoi_duyet_tl, thu_ky)', PB, TD('TLC_57', ' · chủ đề ' + CD('TLC_57') + ' · người duyệt chủ đề «' + ND_DUYET + '», «' + TK + '»'),
    [TAO('TLC_57'), MO_CD('TLC_57') + ' → ' + TAT_TDD,
      [CHON(O_DCD, ND_DUYET) + ' → ' + CHON(O_DCD, TK), 'Ô có 2 thẻ (TLPH_57)'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_57'), 'Còn đủ 2 thẻ'],
      DON], 'Positive'),

  t('HKG_TLC_58', 'Người duyệt chủ đề: không chọn trùng; gõ tên không có → «Không tìm thấy kết quả»', PB, TD('TLC_58', ' · chủ đề ' + CD('TLC_58') + ' · «' + ND_DUYET + '» chọn 2 lần · từ khóa ' + TEN('TLC_58', 'khongtontai')),
    [TAO('TLC_58'), MO_CD('TLC_58') + ' → ' + TAT_TDD,
      [CHON(O_DCD, ND_DUYET), 'Thẻ «' + ND_DUYET + '»'],
      ['Ô «' + O_DCD + '» gõ lại «' + ND_DUYET + '» → bấm dòng nếu có', 'Không chọn được lần hai; ô chỉ 1 thẻ (TLPH_58)'],
      ['Ô «' + O_DCD + '» xóa chữ, gõ ' + TEN('TLC_58', 'khongtontai'), 'Danh sách rỗng; spec chữ «Không tìm thấy kết quả» (TLPH_59 — ' + LYDO_LOI + ')'],
      DONG_HUY, DON], 'Negative'),

  t('HKG_TLC_59', 'CĐ1 người duyệt nguoi_duyet_tl, CĐ2 người duyệt thu_ky → lưu đúng từng chủ đề', PB, TD('TLC_59', ' · CĐ1 người duyệt «' + ND_DUYET + '» · CĐ2 người duyệt «' + TK + '»'),
    [TAO('TLC_59'),
      [MO_CD('TLC_59') + ' → ' + TRONG('TLC_59', 1) + TAT_TDD + ' → ' + CHON(O_DCD, ND_DUYET), 'CĐ1 có thẻ «' + ND_DUYET + '»'],
      [THEM_CD(CD('TLC_59', 2)) + ' → ' + TRONG('TLC_59', 2) + TAT_TDD + ' → ' + CHON(O_DCD, TK), 'CĐ2 có thẻ «' + TK + '»; CĐ1 không đổi'],
      [LUU, 'Toast «Cập nhật phiên họp thành công»'],
      [MO_LAI('TLC_59'), 'CĐ1 chỉ có «' + ND_DUYET + '», CĐ2 chỉ có «' + TK + '» (TLPH_14); lẫn sang nhau → Failed'],
      DON], 'Business rule'),
];

module.exports = CASES;
module.exports.H = H;

// QA50_ACCEPT_TLC08: QA bỏ yêu cầu tên chủ đề mặc định; thay đổi không bắt buộc là kế hoạch sắp tới.
const qa50Tlc08 = module.exports.find(x => x.id === "HKG_TLC_08");
qa50Tlc08.steps = qa50Tlc08.steps.replaceAll("chủ đề mới hiện tên mặc định «Chủ đề chưa đặt tên» → ", "").replaceAll("Tên chủ đề *", "Tên chủ đề");
qa50Tlc08.expectedResult = qa50Tlc08.expectedResult.replaceAll("Tên chủ đề *", "Tên chủ đề");
qa50Tlc08.ref += " · QA50 #25: không assert tên mặc định";
