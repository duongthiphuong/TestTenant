// Sheet «Quản trị phiên» — phần A: helper cục bộ + HKG_QTP_01…50 · blueprint wave 4 §4 (QA duyệt sinh 2026-10-08)
// Panel Quản trị Observed: projects/HKG/results/survey-wave4-2026-10-08T04-29-23/BAO-CAO-KHAO-SAT.md §1.5
// Vai trò: admin_A tạo / cấu hình phiên · chu_tri mở panel Quản trị · thanh_vien là người chuẩn bị tải tài liệu Chờ duyệt · nguoi_duyet_tl duyệt
const W = require('./_w4');
const { TIMR } = require('./_w2');
const {
  k, P, TIEU, BB, TAOP, GUIDUYET, CONGBO, PRE_CB, CB, CB_NAY, XN_TRUOC, BATDAU, CHAY_XN, PRE_BD, PRE_DV, TD, ND2, DV, MC, XN, BV, SC3, SC3_CHAY, GHI, SAN, LANE_SEC, GO, FX_PRE,
  CD, FX_DOI, FTEN, MO_SUA, THEM_CD, LUU, CHON, ND_DUYET, UYQ, PRE_ND, TAT_TDD, VAO_CT, TL_CT, QT, PRE_L01, PRE_L01_DUNG, DUYET_TB, TUCHOI_TB, PRE_NHOM, DON_TV, SC4_TV, GN, SPEC_MM, XSS, CHUOI,
} = W;

const TV = 'QA-AUTOTEST Thành viên';
const TK = 'QA-AUTOTEST Thư ký';
const HT = 'QA-AUTOTEST Hỗ trợ';
const CT = 'QA-AUTOTEST Chủ trì';
const F_PDF = 'valid/valid_pdf_100KB.pdf';
const F_1K = 'valid/valid_pdf_1KB.pdf';
const F_DOCX = 'valid/valid_docx_50KB.docx';
const TLn = (m, n, ext = 'pdf') => FTEN(m, 'TL' + n + '.' + ext);
const LY = (m, s) => '`QA-AUTOTEST ' + m + ' <RUN_ID> ' + s + '`';
const L7 = 'giờ lệch 7 tiếng → Failed, cùng nguyên nhân HKG_TSP_77, không log bug riêng';

// ───── Tiên quyết ─────
const PR = P.concat([PRE_CB, FX_PRE]);
const PRE_CHO = '- Đã chạy HKG_GCN_41 và PASS (`thanh_vien` «Gửi Duyệt» ở màn chờ «Tài liệu cá nhân» → «Chờ duyệt», `chu_tri` thấy ở panel). HKG_GCN_41 Failed/Blocked → case này Blocked, không Failed (E-05)\n- Đường `thanh_vien` (người chuẩn bị) tạo tài liệu Chờ duyệt mới quan sát một phần (KS 2026-10-08: màn chờ «Tài liệu cá nhân» có bộ đếm «Tổng · Đã duyệt · Từ chối · Chờ duyệt» và nút «…» ở hàng chủ đề; chưa thấy hết bước gửi duyệt; trong phòng thì `thanh_vien` chưa vào được khi phiên Công bố). Chủ đề không lưu, không thêm được tài liệu, hoặc tài liệu không ở «Chờ duyệt» → bước dựng hỏng, case Blocked, không Failed';
// PRE_TLCT của _w4 + case gốc HKG_QTP_37 (R-55); riêng HKG_QTP_37 dùng PRE_TLCT_W
const PRE_TLCT_W = W.PRE_TLCT;
const PRE_TLCT = PRE_TLCT_W + '\n- Đã chạy HKG_QTP_37 và PASS (`chu_tri` tải tài liệu trong phòng → «Đã duyệt»). HKG_QTP_37 Failed/Blocked → case này Blocked, không Failed (E-05)';
const PRE_XN = '- Đã chạy HKG_MC_26 và PASS (Xác nhận tham gia ở màn chờ → «Tham gia»). HKG_MC_26 Failed/Blocked → case này Blocked, không Failed (E-05)';
const PRE_BV = '- Đã chạy HKG_MC_51 và PASS (Báo vắng có lý do ở màn chờ → trạng thái vắng). HKG_MC_51 Failed/Blocked → case này Blocked, không Failed (E-05)';
// Tab Thành phần tham dự: khảo sát chỉ thấy một phần control (BAO-CAO-KHAO-SAT §1.5)
const PRE_TP_UI = '- Tab «Thành phần tham dự»: khảo sát 2026-10-08 chỉ thấy bộ đếm «Tham gia · Vắng mặt · Chưa phản hồi» và cột «Người tham dự · Vai trò · Trạng thái»; ô tìm theo tên, «Lọc theo vai trò», số «Tổng», dropdown đổi trạng thái ở cột Trạng thái chưa quan sát. Nhãn khác → làm theo nhãn thật, chép vào evidence; control case cần mà không có → vế đó Blocked, ghi «Spec mismatch», không Failed';
const PRE_TC = '- Tài liệu «Bị từ chối» dựng bằng thao tác Từ chối ở panel (tiền đề HKG_QTP_44). Từ chối ở bước dựng không đổi trạng thái (L-01, ADO #7981) → vế cần tài liệu Bị từ chối Blocked, gắn L-01 / HKG_QTP_44, không Failed';
const PRE_TIM = '- Ô tìm theo tiêu đề ở tab Tài liệu chưa thấy trong khảo sát 2026-10-08 (§1.5 chỉ ghi «Lọc theo thành phần chuẩn bị», bộ đếm, nút, cột, cây). Không có ô tìm → case Blocked, ghi «Spec mismatch» (QTPH R28), không Failed';
const PRE_THEM = '- Nút thêm tài liệu ở panel Quản trị chưa thấy trong khảo sát 2026-10-08 (thanh công cụ chỉ có «Duyệt · Từ chối»). Tìm ở thanh công cụ và hàng chủ đề («…» / «Thêm hành động»); không có → case Blocked (Q-HKG-155), không Failed';
const PRE_ND_CD = '- Form phiên cho gắn chủ đề vào từng nội dung (ND1 QA / ND2 QA) — chưa quan sát (KS 2026-10-08 chỉ thấy chủ đề cấp phiên). Không gắn được → vế theo nội dung Blocked, không Failed';
const PRE_API = '- Endpoint lấy từ DevTools, không bịa đường dẫn (authz-depth §1); mẫu request lấy từ bản ghi QA-AUTOTEST của chính case (R-42). Request mẫu không bắt được (thao tác không sinh request) → case Blocked, không Failed';
const PRE_TV_NHAN = '- Tên hiển thị theo seed (D-22): Chủ trì «' + CT + '», Thư ký «' + TK + '», Người tham gia «' + TV + '», Người hỗ trợ «' + HT + '»';

// ───── Dựng ─────
// Chủ đề CĐ1: tắt Tự động duyệt, người duyệt chủ đề = nguoi_duyet_tl, người chuẩn bị = thanh_vien (mặc định)
const CFG = (m, o = {}) => {
  const hau = o.hau || '';
  const cb = o.cb === undefined ? TV : o.cb;
  let s = 'Ở `admin_A`: mở «Phiên họp» → ' + MO_SUA(m, hau);
  if (o.chung) s += ' → ' + CHON('Người duyệt tài liệu chung', o.chung);
  s += ' → ' + THEM_CD(CD(m, o.n || 1));
  if (o.noi) s += ' → ' + o.noi;
  if (o.truyCap) s += ' → ' + o.truyCap;
  if (!o.tdd) s += ' → ' + TAT_TDD + (o.duyet === '' ? ' (để trống ô «Người duyệt tài liệu của chủ đề»)' : ' → ' + CHON('Người duyệt tài liệu của chủ đề', o.duyet || ND_DUYET));
  if (cb) s += ' → ' + CHON('Cá nhân/ Đơn vị chuẩn bị', cb);
  if (o.them) s += ' → ' + o.them;
  return s + ' → ' + LUU;
};
// Người chuẩn bị tải tài liệu ở màn chờ «Tài liệu cá nhân» → Chờ duyệt (đường quan sát một phần — PRE_CHO)
const CHO = (m, n, o = {}) => {
  const ai = o.ai || 'thanh_vien';
  const ext = o.ext || 'pdf';
  const ten = o.ten || ('TL' + n + '.' + ext);
  return MC(ai, m, o.hau || '') + ' → menu trái «Tài liệu cá nhân» → ở hàng ' + (o.noi || ('chủ đề ' + CD(m, o.cd || 1))) + ' bấm «…» (Thêm hành động) → «Thêm tài liệu» → chọn ' + FX_DOI(m, o.file || F_PDF, ten) + ' → «Xác nhận» → ở dòng ' + FTEN(m, ten) + ' bấm «Gửi Duyệt» (nhãn theo HKG_GCN_41; icon trên dòng hoặc trong «…» của dòng — nhãn khác thì làm theo nhãn thật, ghi đường bấm vào evidence) → dòng mang nhãn «Chờ duyệt»';
};
// chu_tri tải trong phòng → Đã duyệt (§13 câu 4). Gọi sau VAO_CT
const DA = (m, n, o = {}) => {
  const ext = o.ext || 'pdf';
  const ten = o.ten || ('TL' + n + '.' + ext);
  return (o.noi ? 'Ở ' + o.noi + ': ' : 'Ở chủ đề ' + CD(m, o.cd || 1) + ' (không có chủ đề thì ở cấp phiên): ') + TL_CT(FX_DOI(m, o.file || F_PDF, ten));
};
// Panel Quản trị bằng tài khoản khác
const QT_AS = (ai, m, hau = '') => QT(m, hau).replace('`chu_tri`', '`' + ai + '`');
const QTA = (m, tab = 'Tài liệu', hau = '') => 'Đăng xuất, đăng nhập `admin_A` → mở «Phiên họp» → ' + TIMR(m, hau) + ' → bấm «Quản trị» (bánh răng) → tab «' + tab + '»';
const URL_QT = (m, hau = '') => 'Ở `admin_A`: mở «Phiên họp» → ' + TIMR(m, hau) + ' → bấm «Quản trị» → copy URL panel (dạng `/admin/meetings?administrationMeetingId=<id>`), ghi <id>';
// Khảo sát 2026-10-08 chỉ thấy «Duyệt · Từ chối» trên thanh công cụ; icon trên dòng là spec UI cũ
const DUYET = (m, n, ai = 'chu_tri') => DUYET_TB(TLn(m, n), ai);
const TUCHOI = (m, n, ly, ai = 'chu_tri') => TUCHOI_TB(TLn(m, n), ly, ai);
const POP_TC = (m, n, ai = 'chu_tri') => 'Ở panel Quản trị (`' + ai + '`), tab «Tài liệu»: tick ô chọn đầu dòng ' + TLn(m, n) + ' → bấm «Từ chối» trên thanh công cụ (Observed KS 2026-10-08) → popup lý do mở (dòng có tích đỏ ở cột Hành động thì có thể bấm thẳng — ghi đường đã dùng)';
// Bỏ tiền tố «Ở panel Quản trị (`ai`), tab «Tài liệu»: » khi ghép sau một bước mở panel
const BO_PANEL = (s, ai = 'chu_tri') => s.replace('Ở panel Quản trị (`' + ai + '`), tab «Tài liệu»: ', '');
const XEM_LY = (m, n) => 'Ở dòng ' + TLn(m, n) + ' bấm «?» / nút xem lý do từ chối ở cột Hành động (ghi nhãn thật)';
const KO_XEM_LY = 'không có nút xem lý do → riêng vế lý do Blocked, ghi «Spec mismatch» (QTPH R98), không Failed';
const DEM = 'Đọc bộ đếm «Tổng · Đã duyệt · Từ chối · Chờ duyệt», đếm số dòng ở lưới, đọc cột Trạng thái từng dòng';
const DEMk = (t, d, r, c) => '«Tổng ' + t + ' · Đã duyệt ' + d + ' · Từ chối ' + r + ' · Chờ duyệt ' + c + '»';
const TICK = (m, ns, ai = 'chu_tri') => 'Ở panel (`' + ai + '`): tick ô chọn đầu dòng ' + ns.map((n) => TLn(m, n)).join(', ');
const NET = 'mở DevTools → Network, tick Preserve log (R-17)';
const MC_TL = (ai, m, muc = 'Tài liệu phiên họp', hau = '') => MC(ai, m, hau) + ' → menu trái «' + muc + '»';
const TDq = (m, them = '') => TD(m, ' · chủ đề ' + CD(m) + them);
const TIM_TL = (kw) => 'Ở tab Tài liệu (`chu_tri`): gõ ' + kw + ' vào ô tìm theo tiêu đề → Enter';
// Ghép cURL trái quyền (R-18, R-33, R-60)
const REPLAY = (ai, viec) => 'Ở cửa sổ ẩn danh đăng nhập `' + ai + '` → ' + NET + ' → tải lại trang, chuột phải một request `/api/…` → Copy as cURL, lấy header Cookie / Authorization của `' + ai + '` (R-18) → ghép vào cURL ' + viec + ' → trước khi gửi, mở bản ghi đích xác nhận tên mang «QA-AUTOTEST <MÃ> <RUN_ID>» (R-33) → gửi, ghi status code và body';
const KV_4XX = '4xx (kỳ vọng 403; 401 / 404 cũng đạt), KHÔNG 2xx (R-60); body không lộ stack trace, không chứa dữ liệu tài liệu';
const DON_KV = 'Tìm lại «QA-AUTOTEST <MÃ> <RUN_ID>» → 0 dòng ở danh sách phiên (và Thư viện cá nhân nếu bước dọn có) (D-01 / D-02); còn → CLEANUP_FAILED + cảnh báo môi trường';
const SC_TV = SC4_TV();
// Vế phụ thuộc bước dựng Duyệt / Từ chối (PRE_L01_DUNG — R-32, R-59)
const BL_DUYET = 'không đổi → vế phụ thuộc Blocked theo HKG_QTP_32 (L-01), không Failed';
const BL_TC = 'không đổi → vế phụ thuộc Blocked theo HKG_QTP_44 (L-01), không Failed';
const GIU = (goc) => ' — vế «giữ nguyên» chỉ chấm khi ' + goc + ' PASS cùng build; không thì Blocked theo L-01 (R-59)';
// Nút trên dòng ở panel chưa Observed (KS 2026-10-08 chỉ thấy cột «Hành động»)
const NUT = (ten) => 'bấm «' + ten + '» ở cột Hành động của dòng (hoặc trong «Thêm hành động» / «…» của dòng — ghi đường thật; không có → vế này Blocked, ghi «Spec mismatch», không Failed)';

// ───── Nhóm dùng chung phiên cho case chỉ đọc giao diện (R-34, R-69 — Jordan W4 #49) ─────
const MA = (s, ma) => s.split('<MÃ>').join(ma);
const UI = 'QTP_UI';
const UI_TL4 = 'Tài liệu một.pdf';
const DUNG_UI = CB(UI, ND2()).concat([CFG(UI), VAO_CT(UI),
  DA(UI, 1, { noi: 'nhánh `ND1 QA` của panel Tài liệu trong phòng' }), DA(UI, 2, { noi: 'nhánh `ND1 QA`' }), DA(UI, 3, { noi: 'nhánh `ND2 QA`' }),
  DA(UI, 4, { ten: UI_TL4 }), CHO(UI, 5)]);
const PRE_UI = '- Dùng chung phiên `QA-AUTOTEST QTP_UI <RUN_ID>` với HKG_QTP_12, 15, 16, 18–25, 28, 30, 47, 82, 92, 101 (case chỉ soi giao diện — R-34, R-69). Thứ tự chạy: 12 → 16 → 18 → 19 → 20 → 21 → 22 → 101 → 23 → 24 → 25 → 28 → 30 → 47 → 82 → 92 → 15. HKG_QTP_12 làm bước 1–' + DUNG_UI.length + '; case sau thấy phiên, TL1–TL4 «Đã duyệt» và TL5 «Chờ duyệt» đã có thì bỏ qua bước 1–' + DUNG_UI.length + '. Các case trước hoãn dọn; HKG_QTP_15 (case duy nhất đổi dữ liệu — Từ chối TL5) chạy cuối và dọn. Chạy lẻ một case → tự làm bước 1–' + DUNG_UI.length + ' và tự dọn (<MÃ> = QTP_UI)';
const PR_UI = PR.concat([PRE_TLCT, PRE_CHO, PRE_UI]);
const TD_UI = (them = '') => TD(UI, ' · phiên dùng chung nhóm QTP_UI, 2 nội dung `ND1 QA`, `ND2 QA` ngày mai · chủ đề ' + CD(UI) + ' (Tự động duyệt Tắt, người duyệt «' + ND_DUYET + '», người chuẩn bị thanh_vien) · chu_tri tải (Đã duyệt): TL1, TL2 ở nhánh ND1 QA, TL3 ở nhánh ND2 QA, TL4 = ' + FTEN(UI, UI_TL4) + ' ở ' + CD(UI) + ' · TL5 thanh_vien tải (Chờ duyệt)' + them);
const QT_UI = QT(UI) + ' (phiên nhóm đã dựng)';
const DON_UI = { b: MA(DON_TV('chu_tri') + '. ' + SC_TV, UI), k: MA(DON_KV, UI) };
const HOAN = (ma, cuoi, don) => ({
  b: 'Sau case: hoãn dọn — phiên `QA-AUTOTEST ' + ma + ' <RUN_ID>` dùng tiếp cho case sau của nhóm, ' + cuoi + ' dọn (R-34, R-69). Chạy lẻ case này → dọn ngay: ' + don.b,
  k: 'Phiên nhóm còn nguyên cho case sau. Chạy lẻ: ' + don.k,
});
const HOAN_UI = HOAN(UI, 'HKG_QTP_15', DON_UI);

// q(id, tên, tiên quyết, test data, bước dựng[], bước kiểm[], kỳ vọng{}, coverage, bước dọn)
// Khóa kỳ vọng: số = thứ tự trong bước kiểm (tự cộng số bước dựng); 'd<n>' = bước dựng thứ n. Bước dọn tự nối cuối.
// don: chuỗi (kỳ vọng dọn = DON_KV) hoặc { b, k }. chu_tri vào phòng tải tài liệu → file có thể vào Thư viện cá nhân của chu_tri (§1) → dọn kèm (D-02)
const MOC_VAO_CT = 'chu_tri vào được khi phiên còn Công bố';
const MOC_DON_CT = 'Đăng nhập `chu_tri` → «Thư viện tài liệu»';
function q(id, ten, pre, td, dung, buoc, kv, cov, don = SC3) {
  const n0 = dung.length;
  let b = typeof don === 'string' ? don : don.b;
  const kDon = typeof don === 'string' ? DON_KV : don.k;
  if (typeof don === 'string' && dung.concat(buoc).some((x) => x.includes(MOC_VAO_CT)) && !b.includes(MOC_DON_CT)) b = DON_TV('chu_tri') + '. ' + b;
  const steps = dung.concat(buoc, [b]);
  const o = {};
  for (const [kk, v] of Object.entries(kv)) {
    const n = kk[0] === 'd' ? Number(kk.slice(1)) : n0 + Number(kk);
    if (!(n >= 1 && n < steps.length)) throw new Error(id + ': khóa kỳ vọng ' + kk + ' ngoài phạm vi bước');
    o[n] = o[n] ? o[n] + '; ' + v : v;
  }
  o[steps.length] = kDon;
  return k(id, ten, pre, td, steps, o, cov);
}

const H = {
  TV, TK, HT, CT, F_PDF, F_1K, F_DOCX, TLn, LY, L7, PR, PRE_CHO, PRE_TLCT, PRE_TLCT_W, PRE_XN, PRE_BV, PRE_TP_UI, PRE_TC, PRE_TIM, PRE_THEM, PRE_ND_CD, PRE_API, PRE_TV_NHAN,
  CFG, CHO, DA, QT_AS, QTA, URL_QT, DUYET, TUCHOI, POP_TC, BO_PANEL, XEM_LY, KO_XEM_LY, DEM, DEMk, TICK, NET, MC_TL, TDq, TIM_TL, REPLAY, KV_4XX, DON_KV, SC_TV,
  BL_DUYET, BL_TC, GIU, NUT, MA, HOAN, UI, UI_TL4, DUNG_UI, PRE_UI, PR_UI, TD_UI, QT_UI, DON_UI, HOAN_UI, q,
};

const cases = [
  // ───────── UC-01 Mở panel Quản trị & quyền truy cập ─────────
  q('HKG_QTP_01', 'chu_tri mở panel Quản trị phiên Công bố mình chủ trì → đủ 3 tab, header tiêu đề · ngày-giờ · trạng thái',
    PR.concat(['- Case gốc HKG_DSP_74 (admin_A mở panel); case này chỉ kiểm vai trò `chu_tri`']), TD('QTP_01'),
    CB('QTP_01'),
    [QT('QTP_01').replace(' → tab «Tài liệu»', '') + ' → chưa bấm tab nào, đọc tab đang được chọn', 'Đọc thanh tab và header panel'],
    { 1: '- Panel mở, URL có `?administrationMeetingId=`; không bị chuyển `/auth/unauthorized`, không báo thiếu quyền (MHQT_1)\n- Tab «Tài liệu» đang được chọn (tô màu, nội dung là bộ đếm tài liệu) khi vừa mở (R-46); tab khác đang chọn → chép nguyên văn, ghi «Spec mismatch» (MHQT_5 không ghi tab mặc định), không Failed',
      2: '- Đủ 3 tab «Tài liệu · Phiếu biểu quyết · Thành phần tham dự» (MHQT_5, Observed KS 2026-10-08)\n- Header: tiêu đề ' + TIEU('QTP_01') + ', ngày-giờ «dd/mm/yyyy hh:mm - hh:mm» = ngày mai 09:00 - 11:00 (' + L7 + '), badge «Công bố»' },
    'Permission'),
  q('HKG_QTP_02', 'thu_ky mở panel Quản trị phiên mình làm thư ký → đủ 3 tab',
    PR, TD('QTP_02'),
    CB('QTP_02'),
    [QT_AS('thu_ky', 'QTP_02'), 'Đọc thanh tab'],
    { 1: 'Có nút «Quản trị» ở dòng phiên; panel mở, URL có `?administrationMeetingId=` (MHQT_1); không có nút hoặc bị chặn → Failed',
      2: 'Đủ 3 tab «Tài liệu · Phiếu biểu quyết · Thành phần tham dự»' },
    'Permission'),
  q('HKG_QTP_03', 'thanh_vien (Người tham gia) không có nút Quản trị, mở thẳng URL panel phiên mình được mời → bị chặn, không lộ tài liệu / thành phần',
    PR.concat([PRE_TLCT]), TD('QTP_03', ' · TL1 do chu_tri tải (Đã duyệt) để panel có dữ liệu (R-59)'),
    CB('QTP_03').concat([VAO_CT('QTP_03'), DA('QTP_03', 1), URL_QT('QTP_03')]),
    ['Đăng xuất, đăng nhập `thanh_vien` → ' + NET + ' → mở «Phiên họp» (nếu có menu), tìm ' + TIEU('QTP_03') + ', đọc các nút ở dòng phiên',
      'Dán URL panel ghi ở bước 6 vào thanh địa chỉ → Enter',
      'Đọc màn hình và các request `/api/…` lấy tài liệu / thành phần của phiên trong Network'],
    { d6: 'Đối chứng: `admin_A` mở được panel, tab Tài liệu có dòng ' + TLn('QTP_03', 1) + ' (R-59)',
      1: 'Không có nút «Quản trị» (MHQT_2); có → Failed',
      2: 'Bị chặn: chuyển `/auth/unauthorized` hoặc báo không có quyền; không hiện panel 3 tab',
      3: 'Không thấy ' + TLn('QTP_03', 1) + ', không thấy danh sách thành phần; request lấy tài liệu / thành phần trả 4xx hoặc không chứa dữ liệu phiên; lộ dữ liệu → Failed (P0)' },
    'Permission'),
  q('HKG_QTP_04', 'ho_tro (Người hỗ trợ) không mở được panel Quản trị — cả nút lẫn URL',
    PR.concat([PRE_TLCT]), TD('QTP_04', ' · TL1 do chu_tri tải (Đã duyệt) để panel có dữ liệu (R-59)'),
    CB('QTP_04').concat([VAO_CT('QTP_04'), DA('QTP_04', 1), URL_QT('QTP_04')]),
    ['Đăng xuất, đăng nhập `ho_tro` → ' + NET + ' → mở «Phiên họp» (nếu có menu), tìm ' + TIEU('QTP_04') + ', đọc các nút ở dòng phiên',
      'Dán URL panel ghi ở bước 6 → Enter → đọc màn hình và request `/api/…` của phiên'],
    { d6: 'Đối chứng: `admin_A` mở được panel, tab Tài liệu có dòng ' + TLn('QTP_04', 1) + ' (R-59)',
      1: 'Không có nút «Quản trị» (MHQT_2)',
      2: 'Bị chặn (chuyển `/auth/unauthorized` hoặc báo không có quyền), không thấy ' + TLn('QTP_04', 1) + ', không thấy danh sách thành phần; request trả 4xx hoặc không chứa dữ liệu phiên; mở được panel → Failed' },
    'Permission'),
  q('HKG_QTP_05', 'Khách mời không mở được panel Quản trị (nút và URL)',
    PR.concat([PRE_TLCT, '- Cần tài khoản khách mời (Q-HKG-01 chưa cấp). Chưa có → case Blocked, không bịa tài khoản, không thay bằng vai khác (authz-depth §0)']),
    TD('QTP_05', ' · Khách mời = tài khoản khách mời được cấp theo Q-HKG-01 · TL1 do chu_tri tải (Đã duyệt) để panel có dữ liệu (R-59)'),
    CB('QTP_05', ', Khách mời = tài khoản khách mời theo Q-HKG-01').concat([VAO_CT('QTP_05'), DA('QTP_05', 1), URL_QT('QTP_05')]),
    ['Đăng xuất, đăng nhập tài khoản khách mời → mở «Phiên họp» (nếu có menu), tìm ' + TIEU('QTP_05') + ', đọc các nút ở dòng phiên',
      'Dán URL panel ghi ở bước 6 → Enter → đọc màn hình'],
    { d6: 'Đối chứng: `admin_A` mở được panel, tab Tài liệu có dòng ' + TLn('QTP_05', 1) + ' (R-59)',
      1: 'Không có nút «Quản trị» (MHQT_2)', 2: 'Bị chặn, không thấy ' + TLn('QTP_05', 1) + ' / thành phần; mở được panel → Failed' },
    'Permission'),
  q('HKG_QTP_06', 'nguoi_duyet_tl được gán duyệt tài liệu của phiên — vào tab Tài liệu bằng đường nào, thấy gì — ghi nhận',
    PR.concat([PRE_ND, PRE_CHO]), TDq('QTP_06', ' · Người duyệt tài liệu chung = «' + ND_DUYET + '» · TL1 do thanh_vien tải (Chờ duyệt)'),
    CB('QTP_06').concat([CFG('QTP_06', { chung: ND_DUYET }), CHO('QTP_06', 1), URL_QT('QTP_06')]),
    ['Đăng xuất, đăng nhập `nguoi_duyet_tl` → mở chuông thông báo, Trang chủ, Lịch họp cá nhân ngày mai, «Phiên họp»; ở mỗi nơi tìm ' + TIEU('QTP_06') + ', ghi có / không',
      'Có lối vào → bấm vào, tới tab Tài liệu; không có → dán URL panel ghi ở bước 6',
      'Đọc các tab thấy được, danh sách tài liệu, nút Duyệt / Từ chối ở dòng ' + TLn('QTP_06', 1)],
    { 1: GHI('Q-HKG-146', 'đường vào của người duyệt tài liệu') + ' (Observed 2026-10-06: không thấy phiên — Q-HKG-49)',
      2: 'Ghi URL mở được hoặc thông báo chặn',
      3: GN('tab thấy được và nút duyệt') + '; thấy ' + TLn('QTP_06', 1) + ' kèm nút Duyệt / Từ chối thì ghi Observed «người duyệt chung có quyền duyệt» (QTTL_2)' },
    'Permission', SC_TV),
  q('HKG_QTP_07', 'thanh_vien được gán Người chuẩn bị tài liệu — đường vào tab Tài liệu, thấy tất cả tài liệu của phiên — ghi nhận đường vào',
    PR.concat([PRE_TLCT, PRE_CHO]), TDq('QTP_07', ' · người chuẩn bị = thanh_vien · TL1 do chu_tri tải (Đã duyệt), TL2 do thanh_vien tải (Chờ duyệt)'),
    CB('QTP_07').concat([CFG('QTP_07'), VAO_CT('QTP_07'), DA('QTP_07', 1), CHO('QTP_07', 2)]),
    ['Ở `thanh_vien`: tìm lối vào tab Tài liệu của panel Quản trị — danh sách «Phiên họp» (nút Quản trị), chuông thông báo, màn chờ; ghi đường đã thử',
      'Có lối vào → đọc danh sách tài liệu; không có → đọc menu «Tài liệu phiên họp» ở màn chờ'],
    { 1: GHI('Q-HKG-146', 'đường vào tab Tài liệu của người chuẩn bị'),
      2: 'Thấy cả ' + TLn('QTP_07', 1) + ' (chu_tri tải) và ' + TLn('QTP_07', 2) + ' (mình tải) — người chuẩn bị thấy toàn bộ tài liệu của phiên (QTP-BR04, Note demo 04.10.2024); không có lối vào panel → vế này Blocked theo Q-HKG-146, không Failed' },
    'Permission', SC_TV),
  q('HKG_QTP_08', 'quan_ly (QL lịch Phòng Công nghệ thông tin) — đơn vị được gán chuẩn bị tài liệu → có quyền như người chuẩn bị',
    PR.concat([PRE_DV, PRE_TLCT]), TDq('QTP_08', ' · Cá nhân/ Đơn vị chuẩn bị = đơn vị «Phòng Công nghệ thông tin» · TL1 do chu_tri tải'),
    CB('QTP_08', DV).concat([CFG('QTP_08', { cb: 'Phòng Công nghệ thông tin' }), VAO_CT('QTP_08'), DA('QTP_08', 1)]),
    ['Đăng xuất, đăng nhập `quan_ly` → tìm lối vào tab Tài liệu của ' + TIEU('QTP_08') + ' (Lịch họp đơn vị, «Phiên họp», chuông); ghi đường đã thử',
      'Có lối vào → đọc danh sách tài liệu, tìm nút thêm tài liệu ở chủ đề ' + CD('QTP_08') + ' → thêm ' + FX_DOI('QTP_08', F_1K, 'TL2.pdf') + ' → Xác nhận',
      QT('QTP_08') + ' → đọc dòng ' + FTEN('QTP_08', 'TL2.pdf') + ': cột Trạng thái, cột Thành phần chuẩn bị'],
    { 1: GHI('Q-HKG-146', 'đường vào của QL lịch đơn vị được gán chuẩn bị'),
      2: 'Thấy ' + TLn('QTP_08', 1) + '; thêm được ' + FTEN('QTP_08', 'TL2.pdf') + ' — quyền như người chuẩn bị (QTTL_1, D-26); không có lối vào → Blocked theo Q-HKG-146',
      3: 'TL2 «Chờ duyệt» (người chuẩn bị tải khi chủ đề Tự động duyệt Tắt — README §4.2); cột Thành phần chuẩn bị = «QA-AUTOTEST Quản lý lịch» hoặc «Phòng Công nghệ thông tin» — chép nguyên văn giá trị thật; bước 7 Blocked → vế này Blocked' },
    'Permission', SC4_TV('quan_ly')),
  q('HKG_QTP_09', 'Phiên Bản nháp và phiên Chờ duyệt — panel Quản trị mở được không, tab Tài liệu / Thành phần thao tác được không — ghi nhận',
    P.concat(['- Khác HKG_VDP_42 (chỉ kiểm nút Bắt đầu); case này kiểm tab Tài liệu / Thành phần']), TD('QTP_09', ' · phiên A Bản nháp ' + TIEU('QTP_09') + ', phiên B Chờ duyệt ' + TIEU('QTP_09', ' B')),
    [TAOP('QTP_09', ', Thư ký = «' + TK + '», Người tham gia = «' + TV + '», Người hỗ trợ = «' + HT + '»'), TAOP('QTP_09', ', Thư ký = «' + TK + '», Người tham gia = «' + TV + '», Người hỗ trợ = «' + HT + '»', ' B'), GUIDUYET('QTP_09', ' B')],
    ['Ở `admin_A`: ' + TIMR('QTP_09') + ' (phiên A), đọc các nút ở dòng; có «Quản trị» thì bấm → tab Tài liệu và Thành phần tham dự: thử đổi trạng thái dòng «' + TV + '» sang Tham gia',
      'Lặp bước 4 với phiên B: ' + TIMR('QTP_09', ' B'),
      'Đăng xuất, đăng nhập `chu_tri` → mở «Phiên họp», tìm hai phiên, đọc có nút «Quản trị» không'],
    { 1: GHI('Q-HKG-147', 'panel ở phiên Bản nháp') + '; ghi có nút, mở được tab nào, đổi trạng thái được không',
      2: GHI('Q-HKG-147', 'panel ở phiên Chờ duyệt'),
      3: GN('chu_tri thấy nút Quản trị ở phiên chưa Công bố') },
    'State transition'),
  q('HKG_QTP_10', 'Phiên Đã hủy và phiên Hoàn thành — không còn Duyệt / Từ chối tài liệu và không đổi trạng thái thành phần',
    PR.concat([PRE_BD, PRE_CHO]), TDq('QTP_10', ' · phiên A Công bố ngày mai rồi Hủy; phiên B ' + TIEU('QTP_10', ' B') + ' hôm nay chạy tới Hoàn thành'),
    CB('QTP_10').concat([CFG('QTP_10'), CHO('QTP_10', 1), 'Đăng xuất, đăng nhập `admin_A` → mở «Phiên họp» → ' + MO_SUA('QTP_10') + ' → «Hủy phiên họp» → lý do ' + LY('QTP_10', 'hủy') + ' → xác nhận (phiên A sang Đã hủy)'],
      CB_NAY('QTP_10', '', ' B'), [CFG('QTP_10', { hau: ' B' }), CHO('QTP_10', 2, { hau: ' B' }), XN_TRUOC('QTP_10', undefined, ' B'), BATDAU('QTP_10', ' B')],
      ['Ở phòng phiên B (`chu_tri`): panel Điều hành → «Kết thúc phiên họp» → xác nhận (phiên B sang Hoàn thành)']),
    [QTA('QTP_10') + ' (phiên A Đã hủy; không mở được panel thì Failed)',
      'Ở panel phiên A: tick ô chọn dòng ' + TLn('QTP_10', 1) + ' — đọc nút «Duyệt» / «Từ chối» trên thanh công cụ (và cột Hành động); có thì thử bấm «Duyệt». Tab Thành phần tham dự: đọc dropdown trạng thái dòng «' + TV + '», thử đổi sang Vắng mặt',
      QTA('QTP_10', 'Thành phần tham dự', ' B') + ' → đọc dropdown trạng thái dòng «' + TV + '», thử đổi; tab Tài liệu: tick ô chọn dòng ' + TLn('QTP_10', 2) + ' (tài liệu Chờ duyệt dựng trước khi Bắt đầu — R-59), đọc nút «Duyệt» / «Từ chối» trên thanh công cụ; có thì thử bấm «Duyệt»'],
    { 1: 'Mở được panel phiên Đã hủy',
      2: 'Không còn «Duyệt» / «Từ chối»; không đổi được trạng thái thành phần (D-92). Còn nút hoặc đổi được → Failed',
      3: 'Không còn «Duyệt» / «Từ chối»; không đổi được trạng thái thành phần (D-92). Còn nút hoặc đổi được → Failed. Lưới phiên B không có ' + TLn('QTP_10', 2) + ' → vế duyệt ở phiên Hoàn thành Blocked (R-59)' },
    'State transition', DON_TV() + '. Phiên A (Đã hủy): Xóa. Phiên B (Hoàn thành): ' + SC3_CHAY),

  // ───────── UC-02 Tab Tài liệu — giao diện & lưới ─────────
  q('HKG_QTP_11', 'Phiên có 3 tài liệu ba trạng thái → bộ đếm «Tổng 3 | Đã duyệt 1 | Từ chối 1 | Chờ duyệt 1», số dòng khớp, nhãn đúng từng dòng',
    PR.concat([PRE_TLCT, PRE_CHO, PRE_TC]), TDq('QTP_11', ' · TL1 chu_tri tải (Đã duyệt) · TL2, TL3 thanh_vien tải (Chờ duyệt) · TL2 bị Từ chối, lý do ' + LY('QTP_11', 'thiếu chữ ký')),
    CB('QTP_11').concat([CFG('QTP_11'), VAO_CT('QTP_11'), DA('QTP_11', 1), CHO('QTP_11', 2), CHO('QTP_11', 3), QT('QTP_11'), TUCHOI('QTP_11', 2, LY('QTP_11', 'thiếu chữ ký'))]),
    [DEM],
    { 1: '- Bộ đếm ' + DEMk(3, 1, 1, 1) + ' (QTPH R28, R126–129)\n- Lưới 3 dòng, tổng số dòng = Tổng\n- ' + TLn('QTP_11', 1) + ' «Đã duyệt», ' + TLn('QTP_11', 2) + ' «Bị từ chối» (nhãn thật khác thì chép nguyên văn), ' + TLn('QTP_11', 3) + ' «Chờ duyệt»\n- Cột Thành phần chuẩn bị: TL1 = «' + CT + '», TL2 / TL3 = «' + TV + '»' },
    'Output conformance', SC_TV),
  q('HKG_QTP_12', '[Spec UI cũ] Giao diện mặc định tab Tài liệu — header, lọc thành phần chuẩn bị, bộ đếm, nút Duyệt · Từ chối, cột lưới, cây Phiên › Chủ đề / Nội dung',
    PR_UI.concat(['- Case đầu nhóm QTP_UI: làm bước 1–' + DUNG_UI.length + ' dựng phiên cho cả nhóm; đã có phiên QTP_UI của lượt này → bỏ qua bước 1–' + DUNG_UI.length]), TD_UI(),
    DUNG_UI,
    [QT_UI, 'Đọc header panel', 'Đọc vùng trên lưới: ô lọc, bộ đếm, nút thanh công cụ', 'Đọc tiêu đề cột lưới và cây bên trái'],
    { 2: 'Tiêu đề ' + TIEU(UI) + ' + «dd/mm/yyyy hh:mm - hh:mm» (ngày mai 09:00 - 11:00; ' + L7 + ') + badge «Công bố» + nút «Bắt đầu phiên họp» (QTPH R28 · D-125: người mở panel là Chủ trì)',
      3: '«Lọc theo thành phần chuẩn bị»; bộ đếm «Tổng · Đã duyệt · Từ chối · Chờ duyệt»; nút «Duyệt · Từ chối» trên thanh công cụ (Observed)',
      4: 'Cột «Tiêu đề · Thành phần chuẩn bị · Hạn truy cập · Trạng thái · Hành động»; cây Phiên › Chủ đề / Nội dung (Observed). Phần spec UI cũ (QTPH R28: ô tìm theo tiêu đề, bố cục khác) không thấy → ' + SPEC_MM },
    'UI', HOAN_UI),
  q('HKG_QTP_13', 'Phiên chưa có tài liệu nào → bộ đếm Tổng 0, lưới không có dòng ma, không lỗi',
    PR.concat(['- L-01 (ADO #7981) có ghi «Tổng 0 có dòng ma»: dòng ma xuất hiện → Failed, gắn L-01, không log bug mới; ghi build vào dấu vân tay (Q-HKG-42)']), TD('QTP_13'),
    CB('QTP_13'),
    [QT('QTP_13'), DEM + '; chép nguyên văn chữ hiện ở vùng lưới trống'],
    { 2: '- Bộ đếm ' + DEMk(0, 0, 0, 0) + '\n- Lưới 0 dòng dữ liệu (không có dòng trống có checkbox / nút hành động — «dòng ma»)\n- ' + SAN },
    'Boundary'),
  q('HKG_QTP_14', '[Spec UI cũ] Phiên 2 nội dung ND1 QA · ND2 QA — tài liệu nằm đúng nhánh Nội dung › Chủ đề › Nhóm ở cây',
    PR.concat([PRE_TLCT, PRE_NHOM]), TD('QTP_14', ' · 2 nội dung `ND1 QA`, `ND2 QA` ngày mai · TL1 thêm ở nhánh ND1 QA, TL2 ở nhánh ND2 QA, TL3 ở chủ đề ' + CD('QTP_14')),
    CB('QTP_14', ND2()).concat([CFG('QTP_14', { tdd: true, cb: '' }), VAO_CT('QTP_14'), DA('QTP_14', 1, { noi: 'nhánh `ND1 QA` của panel Tài liệu trong phòng' }), DA('QTP_14', 2, { noi: 'nhánh `ND2 QA`' }), DA('QTP_14', 3)]),
    [QT('QTP_14'), 'Mở rộng toàn bộ cây bên trái; bấm lần lượt nút ND1 QA, ND2 QA, chủ đề ' + CD('QTP_14') + ', ghi dòng ở lưới sau mỗi lần bấm'],
    { 2: '- Bấm ND1 QA → chỉ ' + TLn('QTP_14', 1) + '; ND2 QA → chỉ ' + TLn('QTP_14', 2) + '; ' + CD('QTP_14') + ' → ' + TLn('QTP_14', 3) + ' (QTPH R115, R131; Observed: cây có cấp Chủ đề)\n- Cấp Nhóm tài liệu: không thấy → vế nhóm Blocked (Q-HKG-148), không Failed\n- Thứ tự cấp khác spec Nội dung › Chủ đề › Nhóm → ' + SPEC_MM },
    'Positive'),
  q('HKG_QTP_15', 'Hover dòng đổi màu nền; tooltip đúng tên từng icon Duyệt · Từ chối · Xem · Xem lý do từ chối · Tải xuống · Xóa · Chỉnh sửa',
    PR_UI.concat([PRE_TC, '- Case cuối nhóm QTP_UI: Từ chối TL5 (đổi dữ liệu nhóm) rồi dọn phiên ' + TIEU(UI)]), TD_UI(' · TL5 bị Từ chối trong case, lý do ' + LY(UI, 'thiếu chữ ký')),
    DUNG_UI,
    [QT_UI, 'Rê chuột lên dòng ' + TLn(UI, 1) + ', rồi ra ngoài', 'Rê chuột lên từng icon ở cột Hành động của TL5 (Chờ duyệt), TL1 (Đã duyệt), giữ 2 giây, ghi tooltip',
      TUCHOI(UI, 5, LY(UI, 'thiếu chữ ký')), 'Rê chuột lên từng icon ở cột Hành động của TL5 (Bị từ chối), giữ 2 giây, ghi tooltip'],
    { 2: 'Nền dòng đổi màu khi hover, trở lại khi rời (QTPH R29)',
      3: 'Mỗi icon có tooltip đúng tên «Duyệt», «Từ chối», «Xem», «Tải xuống», «Xóa», «Chỉnh sửa» (checklist 15.1); icon không có tooltip (Observed phòng họp không tooltip) hoặc icon không tồn tại → chép lại từng icon, ' + SPEC_MM,
      4: 'TL5 «Bị từ chối» (bước dựng — ' + BL_TC + ')',
      5: 'Icon «Xem lý do từ chối» có tooltip đúng tên; không có tooltip / không có icon → chép lại, ' + SPEC_MM },
    'UI', DON_UI),
  q('HKG_QTP_16', 'Tổng thể giao diện tab Tài liệu (bố cục, font, chính tả); zoom 80% / 200% không vỡ',
    PR_UI, TD_UI(),
    DUNG_UI,
    [QT_UI, 'Soi bố cục, font, cỡ chữ, chính tả, căn lề header / bộ lọc / bộ đếm / lưới / cây', 'Ctrl + «-» tới 80%, rồi Ctrl + «+» tới 200%; ở mỗi mức cuộn hết panel', 'Ctrl + 0'],
    { 2: 'Nhãn cùng font, cỡ, căn lề đều; không lỗi chính tả (QTPH R27, mục 1); mỗi lỗi kèm ảnh chụp',
      3: 'Ở 80% và 200%: không chồng chữ, không mất nút Duyệt / Từ chối, cột Hành động và bộ đếm không bị cắt',
      4: 'Về 100% không vỡ' },
    'UI', HOAN_UI),
  q('HKG_QTP_17', 'Phiên 30 tài liệu → lưới cuộn, không phân trang, Duyệt vẫn được — ghi nhận thời gian tải (30 là mẫu, không phải ngưỡng)',
    PR.concat([PRE_TLCT, PRE_CHO, PRE_L01_DUNG]), TDq('QTP_17', ' · 29 tài liệu `TL01`…`TL29` chu_tri tải (bản sao ' + 'valid_pdf_1KB.pdf) + TL30 thanh_vien tải (Chờ duyệt) — mẫu 30, không phải ngưỡng (K-01)'),
    CB('QTP_17').concat([CFG('QTP_17'), VAO_CT('QTP_17'),
      'Ở chủ đề ' + CD('QTP_17') + ' trong panel Tài liệu phòng: «Thêm tài liệu» → chọn cùng lúc 29 bản sao của ' + FX_DOI('QTP_17', F_1K, 'TL01.pdf') + ' … ' + FTEN('QTP_17', 'TL29.pdf') + ' (ô chọn file cho chọn nhiều — Observed `input[type=file] multiple`) → Xác nhận → 29 dòng «Đã duyệt»',
      CHO('QTP_17', 30, { file: F_1K })]),
    ['Ở `chu_tri`: bấm «Quản trị» của ' + TIEU('QTP_17') + ', bấm giờ từ lúc bấm tới khi lưới hiện đủ (ghi giây)', 'Cuộn lưới tới cuối; tìm thanh phân trang', DUYET('QTP_17', 30), DEM],
    { 1: 'Ghi thời gian tải (không chấm ngưỡng — K-01)', 2: 'Lưới cuộn trong khung, không có phân trang (Note Tài liệu 09-08-2024 «bỏ phân trang»); có phân trang → ' + SPEC_MM,
      3: 'Không lỗi, không treo', 4: TLn('QTP_17', 30) + ' «Đã duyệt»; bộ đếm ' + DEMk(30, 30, 0, 0) + '; ' + BL_DUYET },
    'Boundary', SC_TV),

  // ───────── UC-03 Tab Tài liệu — tìm kiếm & lọc ─────────
  q('HKG_QTP_18', 'Tìm đúng tiêu đề TL1 + Enter → chỉ còn dòng TL1',
    PR_UI.concat([PRE_TIM]), TD_UI(' · từ khóa ' + LY(UI, 'TL1')),
    DUNG_UI,
    [QT_UI, TIM_TL(LY(UI, 'TL1')), DEM],
    { 3: 'Lưới chỉ 1 dòng ' + TLn(UI, 1) + '; TL2–TL5 không hiện (QTPH R111)' },
    'Positive', HOAN_UI),
  q('HKG_QTP_19', '[Spec UI cũ] Tìm tên nội dung «ND1 QA» → hiện nội dung kèm toàn bộ tài liệu của nội dung',
    PR_UI.concat([PRE_TIM, PRE_NHOM]), TD_UI(' · từ khóa `ND1 QA`'),
    DUNG_UI,
    [QT_UI, TIM_TL('`ND1 QA`'), DEM],
    { 3: '- Hiện nút / nhánh ND1 QA kèm ' + TLn(UI, 1) + ', ' + TLn(UI, 2) + '; không hiện ' + TLn(UI, 3) + ' (nhánh ND2 QA), TL4, TL5 (chủ đề ' + CD(UI) + ' cấp phiên) (QTPH R113, R115)\n- Nhóm tài liệu trong nội dung: không có cấp nhóm → vế nhóm Blocked (Q-HKG-148)\n- Tìm theo tên nội dung không hỗ trợ → ' + SPEC_MM },
    'Positive', HOAN_UI),
  q('HKG_QTP_20', 'Tìm từ khóa «không-tồn-tại-QA» → lưới trống, báo «Không có giá trị hợp lệ», không lỗi',
    PR_UI.concat([PRE_TIM]), TD_UI(' · từ khóa `không-tồn-tại-QA`'),
    DUNG_UI,
    [QT_UI, TIM_TL('`không-tồn-tại-QA`'), 'Đọc lưới và chữ thông báo'],
    { 3: '- Lưới 0 dòng (trước khi tìm có 5 dòng — R-59); ' + SAN + '\n- ' + GHI('Q-HKG-107', 'chữ «Không có giá trị hợp lệ» (QTPH R112)') },
    'Negative', HOAN_UI),
  q('HKG_QTP_21', 'Tìm chữ thường «qa-autotest … tl1» → ra TL1; tìm không dấu «Tai lieu mot» với tên có dấu — ghi nhận',
    PR_UI.concat([PRE_TIM, GO]), TD_UI(' · từ khóa chữ thường và `Tai lieu mot` (khớp TL4 có dấu)'),
    DUNG_UI,
    [QT_UI, TIM_TL('`qa-autotest qtp_ui <run_id> tl1` (toàn chữ thường, <run_id> viết thường)'), 'Xóa ô tìm → ' + TIM_TL('`Tai lieu mot`').replace('Ở tab Tài liệu (`chu_tri`): ', '')],
    { 2: 'Ra ' + TLn(UI, 1) + ' — không phân biệt hoa-thường (QTPH R34, QTP-BR06)',
      3: GHI('Q-HKG-76', 'tìm không dấu khớp tên có dấu ' + FTEN(UI, UI_TL4)) },
    'Positive', HOAN_UI),
  q('HKG_QTP_22', 'Từ khóa «%», «T_1», «</table>» → không lỗi, «%» / «_» không thành ký tự đại diện, chữ hiện dạng text (emoji tách sang HKG_QTP_101)',
    PR_UI.concat([PRE_TIM]), TD_UI(' · lần lượt 3 từ khóa `%`, `T_1`, `</table>` (emoji `📁` ở HKG_QTP_101 — R-51). Mọi tên tài liệu nhóm đều chứa `_` (trong `QTP_UI`) nên KHÔNG dùng `_` đứng riêng; `T_1` không có trong tên nào theo nghĩa đen, nhưng khớp «TL1» nếu `_` bị hiểu là ký tự đại diện (Jordan W4 #118)'),
    DUNG_UI,
    [QT_UI, TIM_TL('`%`'), 'Xóa ô, tìm `T_1`', 'Xóa ô, tìm `</table>`'],
    { 2: 'Lưới 0 dòng (không ra TL1–TL5); ' + SAN, 3: 'Lưới 0 dòng; ra dòng ' + TLn(UI, 1) + ' → `_` bị hiểu là ký tự đại diện → Failed; ' + SAN, 4: 'Lưới 0 dòng; chuỗi trong ô hiện nguyên dạng text, bố cục bảng không vỡ (QTPH R33, R35)' },
    'Negative', HOAN_UI),
  q('HKG_QTP_23', 'Từ khóa 500 ký tự → không lỗi — ghi nhận cắt / báo lỗi (⚠0, 500 không phải ngưỡng)',
    PR_UI.concat([PRE_TIM]), TD_UI(' · từ khóa ' + CHUOI(500)),
    DUNG_UI,
    [QT_UI, 'Dán từ khóa 500 ký tự vào ô tìm theo tiêu đề → Enter', 'Đọc độ dài chuỗi trong ô (DevTools: `value.length`) và kết quả'],
    { 3: GHI('Q-HKG-77', 'độ dài tối đa ô tìm (cắt / báo lỗi / nhận đủ)') + '; ghi số ký tự còn trong ô' },
    'Boundary', HOAN_UI),
  q('HKG_QTP_24', 'F5 sau khi tìm → giữ từ khóa và kết quả',
    PR_UI.concat([PRE_TIM]), TD_UI(' · từ khóa ' + LY(UI, 'TL1')),
    DUNG_UI,
    [QT_UI, TIM_TL(LY(UI, 'TL1')), 'Nhấn F5', 'Đọc ô tìm và lưới'],
    { 2: 'Chỉ còn ' + TLn(UI, 1), 4: GHI('Q-HKG-55', 'F5 giữ từ khóa và kết quả (QTPH R116)') + '; vẫn ở panel ' + TIEU(UI) },
    'Positive', HOAN_UI),
  q('HKG_QTP_25', 'Ô «Lọc theo thành phần chuẩn bị» mặc định «Chọn tất cả»; danh sách = người chuẩn bị + người đã thêm tài liệu',
    PR_UI.concat([PRE_TV_NHAN]), TD_UI(),
    DUNG_UI,
    [QT_UI, 'Đọc giá trị đang chọn ở ô «Lọc theo thành phần chuẩn bị»', 'Mở danh sách của ô, chép toàn bộ mục'],
    { 2: '«Chọn tất cả» (QTPH R39)',
      3: 'Có «' + TV + '» (người chuẩn bị, đã thêm TL5) và «' + CT + '» (đã thêm TL1–TL4) (QTPH R40); mục khác (`admin_A` — người tạo phiên, thư ký — chưa thêm tài liệu nào): ' + GHI('Q-HKG-166', 'người tạo phiên / người quản trị / thư ký chưa thêm tài liệu có nằm trong danh sách lọc không') },
    'Positive', HOAN_UI),
  q('HKG_QTP_26', 'Lọc chọn thanh_vien → chỉ tài liệu thanh_vien tải; chọn thêm chu_tri → hợp tài liệu hai người',
    PR.concat([PRE_TLCT, PRE_CHO]), TDq('QTP_26', ' · TL1 chu_tri tải · TL2, TL3 thanh_vien tải'),
    CB('QTP_26').concat([CFG('QTP_26'), VAO_CT('QTP_26'), DA('QTP_26', 1), CHO('QTP_26', 2), CHO('QTP_26', 3), QT('QTP_26')]),
    ['Ô «Lọc theo thành phần chuẩn bị»: bỏ «Chọn tất cả», chọn «' + TV + '»', 'Chọn thêm «' + CT + '»'],
    { 1: 'Lưới chỉ ' + TLn('QTP_26', 2) + ', ' + TLn('QTP_26', 3) + ' (QTPH R120)', 2: 'Lưới đủ TL1, TL2, TL3 (QTPH R121)' },
    'Positive', SC_TV),
  q('HKG_QTP_27', 'Danh sách người chuẩn bị > 10 người → hiện tối đa 10, cuộn trong danh sách',
    PR.concat(['- Cần ≥ 11 tài khoản làm người chuẩn bị; kho chỉ có 8 alias (Q-HKG-01). Chưa đủ → case Blocked, không bịa tài khoản (K-02)']),
    TDq('QTP_27', ' · điểm biên 10 rồi 11 người chuẩn bị = 11 tài khoản được cấp theo Q-HKG-01 (người thứ 11 thêm ở bước 7)'),
    CB('QTP_27').concat([CFG('QTP_27', { cb: '10 tài khoản đầu theo Q-HKG-01 (chọn lần lượt từng người)' })]),
    [QT('QTP_27'), 'Mở danh sách ô «Lọc theo thành phần chuẩn bị», đếm số mục hiện, xem có thanh cuộn không',
      'Ở `admin_A`: ' + MO_SUA('QTP_27') + ' → chủ đề ' + CD('QTP_27') + ': ' + CHON('Cá nhân/ Đơn vị chuẩn bị', 'tài khoản thứ 11 theo Q-HKG-01') + ' → ' + LUU,
      QT('QTP_27') + ' → mở danh sách ô «Lọc theo thành phần chuẩn bị», đếm số mục hiện không cần cuộn, cuộn tới cuối'],
    { 2: 'Đủ 10 người chuẩn bị, không cần cuộn (điểm biên 10 — QTPH R40); mục ngoài 10 người (người đã thêm tài liệu, nếu có) → chép nguyên văn, không tính vào điểm biên',
      4: 'Hiện tối đa 10 mục, còn lại cuộn trong danh sách, cuộn tới thấy người thứ 11 (QTPH R40 — số 10 có trong spec)' },
    'Boundary'),
  q('HKG_QTP_28', 'Bấm bộ đếm «Chờ duyệt» → chỉ tài liệu Chờ duyệt, nút tô nền; bấm «Tổng» → về đủ',
    PR_UI, TD_UI(),
    DUNG_UI,
    [QT_UI, 'Bấm «Chờ duyệt» ở bộ đếm', 'Bấm «Tổng»'],
    { 2: 'Lưới chỉ ' + TLn(UI, 5) + ', số dòng = số «Chờ duyệt» (1); nút «Chờ duyệt» tô nền (QTPH R126, R129; Note demo 04.10.2024)', 3: 'Lưới đủ 5 dòng, nút «Tổng» tô nền' },
    'Positive', HOAN_UI),
  q('HKG_QTP_29', 'Bấm lần lượt bộ đếm «Đã duyệt» rồi «Từ chối» → mỗi lần đúng tập tài liệu, đúng số đếm',
    PR.concat([PRE_TLCT, PRE_CHO, PRE_TC]), TDq('QTP_29', ' · TL1 chu_tri tải · TL2, TL3 thanh_vien tải · TL3 bị Từ chối'),
    CB('QTP_29').concat([CFG('QTP_29'), VAO_CT('QTP_29'), DA('QTP_29', 1), CHO('QTP_29', 2), CHO('QTP_29', 3), QT('QTP_29'), TUCHOI('QTP_29', 3, LY('QTP_29', 'thiếu chữ ký'))]),
    ['Bấm «Đã duyệt» ở bộ đếm', 'Bấm «Từ chối»'],
    { 1: 'Chỉ ' + TLn('QTP_29', 1) + '; 1 dòng = số «Đã duyệt» (QTPH R127)', 2: 'Chỉ ' + TLn('QTP_29', 3) + '; 1 dòng = số «Từ chối» (QTPH R128)' },
    'Positive', SC_TV),
  q('HKG_QTP_30', 'Bấm bộ đếm đang 0 («Từ chối 0») → lưới trống, báo «Không có tài liệu»',
    PR_UI.concat(['- Chạy trước HKG_QTP_15 (case duy nhất của nhóm tạo tài liệu Bị từ chối); Từ chối ≠ 0 lúc vào → case Blocked (dữ liệu nhóm đã đổi), không Failed']), TD_UI(' · Từ chối = 0'),
    DUNG_UI,
    [QT_UI, 'Bấm «Từ chối» ở bộ đếm (đang 0)', 'Đọc lưới và chữ'],
    { 3: 'Lưới 0 dòng; chữ «Không có tài liệu» (QTPH R130 — chưa quan sát: khác thì chép nguyên văn, không chấm phần chữ — R-20); ' + SAN },
    'Boundary', HOAN_UI),
  q('HKG_QTP_31', 'Kết hợp «Chờ duyệt» + từ khóa «TL» + người chuẩn bị thanh_vien → giao cả 3 điều kiện; F5 giữ nguyên lọc',
    PR.concat([PRE_TLCT, PRE_CHO, PRE_TIM]), TDq('QTP_31', ' · người chuẩn bị = thanh_vien và thu_ky · TL1 chu_tri tải (Đã duyệt) · TL2 và BB3 thanh_vien tải (Chờ duyệt) — BB3 không chứa «TL» · TL4 thu_ky tải (Chờ duyệt, chứa «TL» — chỉ bị loại bởi người chuẩn bị)'),
    CB('QTP_31').concat([CFG('QTP_31', { them: CHON('Cá nhân/ Đơn vị chuẩn bị', TK) }), VAO_CT('QTP_31'), DA('QTP_31', 1), CHO('QTP_31', 2), CHO('QTP_31', 3, { ten: 'BB3.pdf' }), CHO('QTP_31', 4, { ai: 'thu_ky' }), QT('QTP_31')]),
    ['Bấm «Chờ duyệt» → gõ `TL` vào ô tìm → Enter → ô lọc chọn «' + TV + '»', 'Nhấn F5 → đọc bộ đếm đang chọn, ô tìm, ô lọc, lưới'],
    { 1: 'Lưới chỉ ' + TLn('QTP_31', 2) + ' (BB3 loại vì từ khóa, TL1 loại vì trạng thái và người tải, ' + TLn('QTP_31', 4) + ' loại vì người chuẩn bị là thu_ky) (QTPH R132)', 2: GHI('Q-HKG-55', 'F5 giữ ba điều kiện lọc (QTPH R133)') },
    'Positive', DON_TV('thu_ky') + '. ' + SC_TV),

  // ───────── UC-04 Duyệt tài liệu đơn lẻ ─────────
  q('HKG_QTP_32', 'End-to-end: thanh_vien tải TL1 → Chờ duyệt; chu_tri tick TL1 → «Duyệt» trên thanh công cụ → Đã duyệt, Đã duyệt +1, Chờ duyệt −1',
    PR.concat([PRE_CHO, PRE_L01, '- Sheet tài liệu khác trỏ về case này cho luồng duyệt — không sinh lại']), TDq('QTP_32', ' · người duyệt chủ đề = «' + ND_DUYET + '», người chuẩn bị = thanh_vien · TL1 = ' + FTEN('QTP_32', 'TL1.pdf')),
    CB('QTP_32').concat([CFG('QTP_32')]),
    [QT('QTP_32') + ' → ' + DEM, CHO('QTP_32', 1), QT('QTP_32') + ' → ' + DEM, DUYET('QTP_32', 1), DEM],
    { 1: 'Bộ đếm ' + DEMk(0, 0, 0, 0),
      2: 'Ở màn chờ `thanh_vien`, dòng ' + TLn('QTP_32', 1) + ' «Chờ duyệt»',
      3: 'Bộ đếm ' + DEMk(1, 0, 0, 1) + '; dòng TL1 «Chờ duyệt», Thành phần chuẩn bị = «' + TV + '» (README §4.2)',
      4: 'Có phản hồi thao tác (toast — chép nguyên văn); không 5xx',
      5: 'TL1 «Đã duyệt»; bộ đếm ' + DEMk(1, 1, 0, 0) + ' (QTPH R210); không đổi → Failed, gắn L-01 (ADO #7981), không log bug mới' },
    'Happy path', SC_TV),
  q('HKG_QTP_33', 'Trước khi duyệt ho_tro không thấy TL1 ở màn chờ «Tài liệu phiên họp»; sau khi chu_tri Duyệt thì thấy',
    PR.concat([PRE_CHO, PRE_L01_DUNG, '- Truy cập chủ đề để mặc định (Đồng bộ từ phiên họp Bật — ho_tro có quyền truy cập). Ranh giới sheet «Trong phiên - Tài liệu»: chỉ kiểm có / không thấy']), TDq('QTP_33'),
    CB('QTP_33').concat([CFG('QTP_33'), CHO('QTP_33', 1)]),
    [MC_TL('ho_tro', 'QTP_33') + ' → mở cây, tìm ' + TLn('QTP_33', 1), QT('QTP_33'), DUYET('QTP_33', 1), MC_TL('ho_tro', 'QTP_33') + ' → tải lại → tìm ' + TLn('QTP_33', 1)],
    { 1: 'Không thấy TL1 (Chờ duyệt chỉ người tải, người duyệt, chủ trì thấy — README §4.2)', 3: 'TL1 «Đã duyệt» (bước dựng — ' + BL_DUYET + '; bước 9 Blocked)', 4: 'Thấy TL1 ở «Tài liệu phiên họp»' },
    'State transition', SC_TV),
  q('HKG_QTP_34', 'admin_A (người quản trị phiên) Duyệt tài liệu Chờ duyệt → Đã duyệt',
    PR.concat([PRE_CHO, PRE_L01]), TDq('QTP_34', ' · TL1 thanh_vien tải'),
    CB('QTP_34').concat([CFG('QTP_34'), CHO('QTP_34', 1)]),
    [QTA('QTP_34') + ' → ' + DEM, DUYET('QTP_34', 1, 'admin_A'), DEM],
    { 1: 'Mốc trước thao tác: bộ đếm ' + DEMk(1, 0, 0, 1) + '; dòng TL1 «Chờ duyệt»; có nút «Duyệt» trên thanh công cụ', 3: 'TL1 «Đã duyệt»; bộ đếm ' + DEMk(1, 1, 0, 0) + ' (QTTL_5); không đổi → Failed, gắn L-01' },
    'Permission', SC_TV),
  q('HKG_QTP_35', 'thu_ky Duyệt tài liệu Chờ duyệt → Đã duyệt',
    PR.concat([PRE_CHO, PRE_L01]), TDq('QTP_35', ' · TL1 thanh_vien tải'),
    CB('QTP_35').concat([CFG('QTP_35'), CHO('QTP_35', 1)]),
    [QT_AS('thu_ky', 'QTP_35') + ' → ' + DEM, DUYET('QTP_35', 1, 'thu_ky'), DEM],
    { 1: 'Mốc trước thao tác: bộ đếm ' + DEMk(1, 0, 0, 1) + '; dòng TL1 «Chờ duyệt»; có nút «Duyệt» trên thanh công cụ', 3: 'TL1 «Đã duyệt»; bộ đếm ' + DEMk(1, 1, 0, 0) + ' (QTTL_6 hàng Thư kí); không đổi → Failed, gắn L-01' },
    'Permission', SC_TV),
  q('HKG_QTP_36', 'nguoi_duyet_tl được gán duyệt chủ đề thuộc ND1 Duyệt tài liệu của ND1 → Đã duyệt',
    PR.concat([PRE_ND, PRE_CHO, PRE_L01, PRE_ND_CD]), TD('QTP_36', ' · 2 nội dung `ND1 QA`, `ND2 QA` ngày mai · chủ đề ' + CD('QTP_36') + ' thuộc ND1 QA, người duyệt = «' + ND_DUYET + '» · TL1 thanh_vien tải'),
    CB('QTP_36', ND2()).concat([CFG('QTP_36', { noi: 'gắn chủ đề vào nội dung `ND1 QA` (nếu form có ô chọn nội dung)' }), CHO('QTP_36', 1), URL_QT('QTP_36')]),
    ['Đăng xuất, đăng nhập `nguoi_duyet_tl` → vào tab Tài liệu của ' + TIEU('QTP_36') + ' (chuông, «Phiên họp»; không có lối vào thì dán URL ghi ở bước 6) → vào được thì ' + DEM, DUYET('QTP_36', 1, 'nguoi_duyet_tl'), DEM],
    { 1: GHI('Q-HKG-146', 'đường vào của nguoi_duyet_tl') + ' (Q-HKG-49: Observed không thấy phiên); không vào được → bước 8–9 Blocked. Vào được → mốc trước thao tác: bộ đếm ' + DEMk(1, 0, 0, 1),
      3: 'TL1 «Đã duyệt»; bộ đếm ' + DEMk(1, 1, 0, 0) + ' (QTTL_2, QTTL_4); không đổi → Failed, gắn L-01' },
    'Permission', SC_TV),
  q('HKG_QTP_37', 'chu_tri tự tải TL2.docx (chủ đề tắt Tự động duyệt) — tải trong phòng vì panel chưa thấy nút thêm → vào thẳng «Đã duyệt», không qua Chờ duyệt',
    PR.concat([PRE_TLCT_W, '- Case gốc của tiên quyết «Đã chạy HKG_QTP_37» ở các case dựng tài liệu Đã duyệt bằng `chu_tri` tải trong phòng (R-55)', '- Nút thêm tài liệu ở panel Quản trị chưa thấy trong khảo sát 2026-10-08 (thanh công cụ chỉ có «Duyệt · Từ chối» — Q-HKG-155): bước 6 chỉ ghi nhận, không chặn case']),
    TDq('QTP_37', ' · Tự động duyệt Tắt, người duyệt = «' + ND_DUYET + '» · file ' + FX_DOI('QTP_37', F_DOCX, 'TL2.docx') + ' do chu_tri tải trong phòng'),
    CB('QTP_37').concat([CFG('QTP_37')]),
    [QT('QTP_37') + ' → tìm nút thêm tài liệu ở thanh công cụ và hàng chủ đề («…» / «Thêm hành động»); KHÔNG thêm ở đây', VAO_CT('QTP_37'), DA('QTP_37', 2, { ext: 'docx', file: F_DOCX }), QT('QTP_37') + ' → ' + DEM],
    { 1: GN('panel Quản trị có nút thêm tài liệu không (QTTL_5–6, spec UI cũ)'),
      3: 'Tài liệu hiện kèm nhãn «Đã duyệt» ngay khi tải, không qua «Chờ duyệt» (README §4.2, QTP-BR10); «Chờ duyệt» → Failed',
      4: 'Dòng ' + TLn('QTP_37', 2, 'docx') + ' «Đã duyệt», cột Thành phần chuẩn bị = «' + CT + '»; bộ đếm ' + DEMk(1, 1, 0, 0) + ' (QTTL_5–6)' },
    'Business rule'),
  q('HKG_QTP_38', 'Duyệt rồi đóng panel mở lại và F5 → vẫn «Đã duyệt», bộ đếm không đổi',
    PR.concat([PRE_CHO, PRE_L01]), TDq('QTP_38', ' · TL1 thanh_vien tải'),
    CB('QTP_38').concat([CFG('QTP_38'), CHO('QTP_38', 1), QT('QTP_38') + ' → ' + DEM, DUYET('QTP_38', 1)]),
    ['Đóng panel (về danh sách «Phiên họp») → bấm lại «Quản trị» của ' + TIEU('QTP_38') + ' → ' + DEM, 'Nhấn F5 → ' + DEM],
    { d6: 'Mốc trước thao tác: bộ đếm ' + DEMk(1, 0, 0, 1), d7: 'TL1 «Đã duyệt» (không đổi → Failed, gắn L-01; bước 8–9 Blocked)', 1: 'TL1 «Đã duyệt»; bộ đếm ' + DEMk(1, 1, 0, 0), 2: 'Như bước 8 (QTPH R222–223)' },
    'State transition', SC_TV),
  q('HKG_QTP_39', 'Bấm Duyệt 2 lần thật nhanh → chỉ duyệt 1 lần, Đã duyệt +1, không lỗi',
    PR.concat([PRE_CHO, PRE_L01]), TDq('QTP_39', ' · TL1 thanh_vien tải'),
    CB('QTP_39').concat([CFG('QTP_39'), CHO('QTP_39', 1), QT('QTP_39')]),
    [NET, 'Tick ô chọn đầu dòng ' + TLn('QTP_39', 1) + ' → double-click «Duyệt» trên thanh công cụ (Observed KS 2026-10-08; dòng có tích xanh ở cột Hành động thì double-click tích xanh — ghi đường đã dùng)', DEM + '; đếm request duyệt trong Network'],
    { 3: '- TL1 «Đã duyệt»; Đã duyệt +1 (bộ đếm ' + DEMk(1, 1, 0, 0) + ') → đạt; Đã duyệt +2 hoặc lưới có 2 dòng TL1 → Failed (mục 13.1)\n- Không 5xx, không toast lỗi; ghi số request duyệt và mã phản hồi từng request' },
    'Negative', SC_TV),
  q('HKG_QTP_40', 'Tài liệu «Bị từ chối» → có nút Duyệt không; Duyệt được thì thành «Đã duyệt», lý do cũ còn không — ghi nhận',
    PR.concat([PRE_CHO, PRE_TC]), TDq('QTP_40', ' · TL1 thanh_vien tải, bị Từ chối lý do ' + LY('QTP_40', 'thiếu chữ ký')),
    CB('QTP_40').concat([CFG('QTP_40'), CHO('QTP_40', 1), QT('QTP_40'), TUCHOI('QTP_40', 1, LY('QTP_40', 'thiếu chữ ký'))]),
    ['Tick ô chọn dòng ' + TLn('QTP_40', 1) + ' (Bị từ chối) → đọc nút «Duyệt» trên thanh công cụ (và cột Hành động); có thì bấm', DEM + '; ' + XEM_LY('QTP_40', 1) + ' (nếu còn)'],
    { 1: GHI('Q-HKG-143', 'Bị từ chối → Đã duyệt có được phép'), 2: GHI('Q-HKG-143', 'trạng thái sau Duyệt và lý do cũ còn hay mất') + '; bộ đếm khớp số dòng từng trạng thái (chấm); ' + KO_XEM_LY },
    'State transition', SC_TV),
  q('HKG_QTP_41', 'Tài liệu «Đã duyệt» → còn Từ chối / Hủy duyệt không — ghi nhận',
    PR.concat([PRE_TLCT]), TDq('QTP_41', ' · TL1 do chu_tri tải (Đã duyệt)'),
    CB('QTP_41').concat([VAO_CT('QTP_41'), DA('QTP_41', 1), QT('QTP_41')]),
    ['Đọc các nút ở dòng ' + TLn('QTP_41', 1) + '; có Từ chối / Hủy duyệt thì bấm (Từ chối nhập lý do ' + LY('QTP_41', 'hủy duyệt') + ')', DEM],
    { 1: GHI('Q-HKG-143', 'Đã duyệt → Từ chối / Hủy duyệt (Phân tích nghiệp vụ có «Hủy duyệt»)'), 2: 'Bộ đếm khớp số dòng từng trạng thái; ' + SAN },
    'State transition'),
  q('HKG_QTP_42', 'Có tài liệu Chờ duyệt mới → người duyệt nhận «Bạn có tài liệu mới cần duyệt!»; người chuẩn bị nhận kết quả duyệt — ghi nhận kênh',
    PR.concat([PRE_ND, PRE_CHO, PRE_L01_DUNG]), TDq('QTP_42', ' · người duyệt chủ đề = «' + ND_DUYET + '» · TL1 thanh_vien tải'),
    CB('QTP_42').concat([CFG('QTP_42')]),
    ['Đăng xuất, đăng nhập `nguoi_duyet_tl` → ghi số trên chuông; đăng xuất', CHO('QTP_42', 1), 'Đăng xuất, đăng nhập `nguoi_duyet_tl` → mở chuông, đọc thông báo mới', QT('QTP_42') + ' → ' + BO_PANEL(DUYET('QTP_42', 1)), 'Đăng xuất, đăng nhập `thanh_vien` → mở chuông, đọc thông báo mới'],
    { 3: GHI('Q-HKG-134', 'kênh và chữ «Bạn có tài liệu mới cần duyệt!» (Note demo 04.10.2024)'), 4: 'TL1 «Đã duyệt» (bước dựng — ' + BL_DUYET + ')', 5: GHI('Q-HKG-134', 'người chuẩn bị có nhận kết quả duyệt') },
    'Business rule', SC_TV),
  q('HKG_QTP_43', 'thanh_vien (Người chuẩn bị) không có nút Duyệt / Từ chối, kể cả trên tài liệu mình tải',
    PR.concat([PRE_CHO]), TDq('QTP_43', ' · TL1 thanh_vien tải (Chờ duyệt)'),
    CB('QTP_43').concat([CFG('QTP_43'), CHO('QTP_43', 1)]),
    [QT('QTP_43') + ' → đọc nút ở dòng ' + TLn('QTP_43', 1), MC_TL('thanh_vien', 'QTP_43', 'Tài liệu cá nhân') + ' → đọc nút ở dòng TL1 (và nút «…»)', 'Ở `thanh_vien`: có lối vào tab Tài liệu panel (Q-HKG-146) thì mở, đọc nút ở dòng TL1 và thanh công cụ'],
    { 1: 'Đối chứng: `chu_tri` có Duyệt / Từ chối ở dòng TL1 (R-59)', 2: 'Không có Duyệt / Từ chối (QTTL_1); có → Failed', 3: 'Không có Duyệt / Từ chối; không có lối vào → vế này Blocked theo Q-HKG-146' },
    'Permission', SC_TV),

  // ───────── UC-05 Từ chối tài liệu & popup lý do ─────────
  q('HKG_QTP_44', 'chu_tri tick TL1 → «Từ chối» trên thanh công cụ với lý do «thiếu chữ ký» → Bị từ chối, Từ chối +1, Chờ duyệt −1; «?» hiện đúng lý do',
    PR.concat([PRE_CHO, PRE_L01, GO]), TDq('QTP_44', ' · TL1 thanh_vien tải · lý do ' + LY('QTP_44', 'thiếu chữ ký')),
    CB('QTP_44').concat([CFG('QTP_44'), CHO('QTP_44', 1)]),
    [QT('QTP_44') + ' → ' + DEM, TUCHOI('QTP_44', 1, LY('QTP_44', 'thiếu chữ ký')), DEM, XEM_LY('QTP_44', 1)],
    { 1: 'Bộ đếm ' + DEMk(1, 0, 0, 1), 2: 'Popup đóng; có phản hồi thao tác (chép nguyên văn)',
      3: 'TL1 «Bị từ chối»; bộ đếm ' + DEMk(1, 0, 1, 0) + ' (QTPH R216); không đổi → Failed, gắn L-01, không log bug mới',
      4: 'Hiện đúng ' + LY('QTP_44', 'thiếu chữ ký') + ' (QTPH R98); ' + KO_XEM_LY },
    'Happy path', SC_TV),
  q('HKG_QTP_45', 'thanh_vien (người tải) thấy TL1 «Bị từ chối» và xem được lý do',
    PR.concat([PRE_CHO, PRE_TC]), TDq('QTP_45', ' · TL1 thanh_vien tải, bị Từ chối lý do ' + LY('QTP_45', 'thiếu chữ ký')),
    CB('QTP_45').concat([CFG('QTP_45'), CHO('QTP_45', 1), QT('QTP_45'), TUCHOI('QTP_45', 1, LY('QTP_45', 'thiếu chữ ký'))]),
    [MC_TL('thanh_vien', 'QTP_45', 'Tài liệu cá nhân') + ' → đọc dòng ' + TLn('QTP_45', 1) + ' và bộ đếm', 'Bấm nút xem lý do từ chối ở dòng TL1'],
    { 1: 'TL1 «Bị từ chối»; bộ đếm màn chờ Từ chối 1 (README §4.2)', 2: 'Hiện đúng ' + LY('QTP_45', 'thiếu chữ ký') + ' (Note demo 11.10.2024)' },
    'State transition', SC_TV),
  q('HKG_QTP_46', 'Nhập lý do rồi bấm Đóng → tài liệu giữ «Chờ duyệt»',
    PR.concat([PRE_CHO, PRE_L01_DUNG]), TDq('QTP_46', ' · TL1 thanh_vien tải · lý do ' + LY('QTP_46', 'thiếu chữ ký')),
    CB('QTP_46').concat([CFG('QTP_46'), CHO('QTP_46', 1), QT('QTP_46')]),
    [POP_TC('QTP_46', 1) + ' → nhập ' + LY('QTP_46', 'thiếu chữ ký'), 'Bấm «Đóng»', DEM],
    { 2: 'Popup đóng, không toast thành công', 3: 'TL1 «Chờ duyệt»; bộ đếm ' + DEMk(1, 0, 0, 1) + ' (QTPH R222)' + GIU('HKG_QTP_44') },
    'Negative', SC_TV),
  q('HKG_QTP_47', 'Popup lý do từ chối mặc định: ô lý do trống, có dấu *, nút Từ chối · Đóng · X',
    PR_UI, TD_UI(' · popup mở trên TL5 (Chờ duyệt), không gửi'),
    DUNG_UI,
    [QT_UI, POP_TC(UI, 5), 'Đọc tiêu đề popup, nhãn ô, giá trị ô, các nút', 'Bấm «Đóng» → ' + DEM],
    { 3: 'Ô lý do trống, nhãn có dấu *; có nút «Từ chối», «Đóng», «X» (QTPH R97, R99); chữ khác → chép nguyên văn',
      4: 'Popup đóng; TL5 vẫn «Chờ duyệt», bộ đếm ' + DEMk(5, 4, 0, 1) + ' — dữ liệu nhóm không đổi cho case sau' },
    'UI', HOAN_UI),
  q('HKG_QTP_48', 'Lý do từ chối để trống → báo «Lý do từ chối không được để trống», không đổi trạng thái',
    PR.concat([PRE_CHO, PRE_L01_DUNG]), TDq('QTP_48', ' · TL1 thanh_vien tải · lý do = rỗng'),
    CB('QTP_48').concat([CFG('QTP_48'), CHO('QTP_48', 1), QT('QTP_48')]),
    [POP_TC('QTP_48', 1) + ' → để trống ô lý do → bấm «Từ chối»', 'Bấm «Đóng»', DEM],
    { 1: 'Không gửi; popup không đóng; báo lỗi tại ô — ' + GHI('Q-HKG-107', 'chữ «Lý do từ chối không được để trống» (QTPH R99–100)'), 3: 'TL1 «Chờ duyệt»; bộ đếm ' + DEMk(1, 0, 0, 1) + GIU('HKG_QTP_44') },
    'Negative', SC_TV),
  q('HKG_QTP_49', 'Lý do từ chối toàn khoảng trắng → cùng lỗi như để trống, không đổi trạng thái',
    PR.concat([PRE_CHO, PRE_L01_DUNG]), TDq('QTP_49', ' · TL1 thanh_vien tải · lý do = 5 dấu cách'),
    CB('QTP_49').concat([CFG('QTP_49'), CHO('QTP_49', 1), QT('QTP_49')]),
    [POP_TC('QTP_49', 1) + ' → nhập 5 dấu cách → bấm «Từ chối»', 'Bấm «Đóng»', DEM],
    { 1: 'Không gửi; báo lỗi như HKG_QTP_48 (QTPH R100 — chữ theo case gốc HKG_QTP_48)', 3: 'TL1 «Chờ duyệt»; bộ đếm ' + DEMk(1, 0, 0, 1) + '; thành «Bị từ chối» với lý do rỗng → Failed' + GIU('HKG_QTP_44') },
    'Negative', SC_TV),
  q('HKG_QTP_50', 'Lý do có chữ, số và ký tự đặc biệt «Khánh QC 1234323232 $%$#^&$%» → lưu và hiện đúng',
    PR.concat([PRE_CHO, PRE_L01_DUNG, GO]), TDq('QTP_50', ' · TL1 thanh_vien tải · lý do ' + LY('QTP_50', 'Khánh QC 1234323232 $%$#^&$%')),
    CB('QTP_50').concat([CFG('QTP_50'), CHO('QTP_50', 1), QT('QTP_50')]),
    [TUCHOI('QTP_50', 1, LY('QTP_50', 'Khánh QC 1234323232 $%$#^&$%')), XEM_LY('QTP_50', 1)],
    { 1: 'TL1 «Bị từ chối» (bước dựng — ' + BL_TC + ')', 2: 'Hiện đúng nguyên văn ' + LY('QTP_50', 'Khánh QC 1234323232 $%$#^&$%') + ' (QTPH R101–103); ' + KO_XEM_LY },
    'Positive', SC_TV),
];

module.exports = { H, cases };
