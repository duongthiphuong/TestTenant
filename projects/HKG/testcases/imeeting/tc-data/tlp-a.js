// Sheet «Trong phiên - Tài liệu» — HKG_TLP_01…70 · blueprint wave 4 §5 (QA duyệt sinh 2026-10-08)
// Cửa sổ chính = `chu_tri`; cửa sổ 2 (ẩn danh) = `thanh_vien` hoặc vai ghi trong bước; cửa sổ 3 (profile khác) = người dự thứ ba
// Helper cục bộ của sheet gắn vào thuộc tính H của mảng (tlp-b.js dùng lại; spread trong tlp.js chỉ lấy phần tử)
const W = require('./_w4');
const {
  k, P, TIEU, TD, CB, CB_NAY, XN_TRUOC, BATDAU, PRE_CB, PRE_BD, THE, MC, SC3, SC3_CHAY, GHI, SAN, LANE_SEC, FX_PRE, GO, DV, ND2,
  CD, FX, FTEN, FX_DOI, MO_SUA, THEM_CD, LUU, PRE_NHOM, CHON, ND_DUYET, PRE_ND, TAT_TDD, VAO_CT, TL_CT, PRE_TLCT, PRE_L01,
  PRE_THAMGIA, VAO_TV, MC_TV, ICON_TL, DON_TV, GN, SPEC_MM, XSS, CHUOI,
  DON_CN, QT, PRE_L01_DUNG, DUYET_TB, TUCHOI_TB, NHOM,
} = W;

// ───── Tên hiển thị (D-22) ─────
const TV = 'QA-AUTOTEST Thành viên';
const HT = 'QA-AUTOTEST Hỗ trợ';
const TK = 'QA-AUTOTEST Thư ký';
const CT = 'QA-AUTOTEST Chủ trì';

// ───── File (D-03) ─────
// File mẫu theo đuôi tên đích — đổi tên không đổi nội dung, nên .doc phải lấy từ bản .doc (manifest UP-VAL-*)
const FX_DUOI = { pdf: 'valid/valid_pdf_1MB.pdf', doc: 'valid/valid_doc_50KB.doc', docx: 'valid/valid_docx_50KB.docx', xls: 'valid/valid_xls_50KB.xls', xlsx: 'valid/valid_xlsx_50KB.xlsx', ppt: 'valid/valid_ppt_50KB.ppt', pptx: 'valid/valid_pptx_50KB.pptx', txt: 'valid/valid_txt_1KB.txt', jpg: 'valid/valid_jpg_500KB.jpg', jpeg: 'valid/valid_jpeg_500KB.jpeg', png: 'valid/valid_png_500KB.png' };
const PDF = (id, ten = 'TL1.pdf', rel) => {
  const duoi = (ten.match(/\.([a-z0-9]+)$/i) || [])[1];
  const nguon = rel || FX_DUOI[(duoi || 'pdf').toLowerCase()];
  if (!nguon) throw new Error('PDF(): chưa có file mẫu cho đuôi .' + duoi + ' (' + id + ')');
  return FX_DOI(id, nguon, ten);
};
const HASH = 'Tính SHA-256 của file tải về và của bản sao gốc (`certutil -hashfile <đường dẫn> SHA256`)';

// ───── Chủ đề ở form phiên (Observed KS 2026-10-08: chủ đề còn sau Lưu; Tự động duyệt mặc định Bật) ─────
const CHON_N = (o, ds) => [].concat(ds).map((t) => CHON(o, t)).join(' → ');
// Chủ đề cần duyệt: Tự động duyệt Tắt, người duyệt chủ đề, người chuẩn bị
const CD_DUYET = (id, n = 1, o = {}) => THEM_CD(CD(id, n)) + ' → ' + TAT_TDD + ' → ' + CHON('Người duyệt tài liệu của chủ đề', o.duyet || ND_DUYET) + ' → ' + CHON_N('Cá nhân/đơn vị chuẩn bị', o.cb || TV);
// Chủ đề giữ Tự động duyệt Bật (mặc định)
const CD_TD = (id, n = 1) => THEM_CD(CD(id, n)) + ' (giữ «Tự động duyệt» Bật mặc định) → ' + CHON('Cá nhân/đơn vị chuẩn bị', TV);
const DONG_BO = (id, n = 1, nd = 'ND1 QA') => 'ở ' + CD(id, n) + ' bật «Cho phép đồng bộ» → chọn nội dung `' + nd + '` (nếu có ô chọn nội dung)';
const DUNG_CD = (id, parts) => 'Ở form phiên (`admin_A`): ' + MO_SUA(id) + ' → ' + [].concat(parts).join(' → ') + ' → ' + LUU;

// ───── Thao tác trong phòng ─────
const CTR = 'Ở cửa sổ chính (`chu_tri`, trong phòng, panel Tài liệu tab «Phiên họp»): ';
const CT_TL = (id, files = ['TL1.pdf'], cd) => TL_CT(files.map((f) => PDF(id, f)).join('; ')) + ' (chủ đề ' + (cd || CD(id, 1)) + ')';
const MENU = (id, ten) => 'ở dòng ' + FTEN(id, ten) + ' mở menu hàng (MORE / «…» / «Thêm hành động»)';
// Menu hàng trong phòng chưa Observed mục «Từ chối» — đường thay thế là thanh công cụ panel Quản trị (Observed KS 2026-10-08)
const TU_CHOI = (id, ten) => CTR + MENU(id, ten) + ' → «Từ chối» → lý do `QA-AUTOTEST ' + id + ' <RUN_ID> lý do` → xác nhận → dòng mang nhãn «Bị từ chối». Menu hàng không có «Từ chối» → ' + QT(id) + ' → ' + TUCHOI_TB(FTEN(id, ten), '`QA-AUTOTEST ' + id + ' <RUN_ID> lý do`') + ' → dòng mang nhãn «Bị từ chối»; xong quay lại phòng (thẻ phiên → «Tham gia phiên họp» → ' + ICON_TL + ' → tab «Phiên họp»)';
const DUYET = (id, ten) => CTR + MENU(id, ten) + ' → «Duyệt» → dòng mang nhãn «Đã duyệt»';
// Popup sửa trong phòng chưa Observed ô truy cập; ô «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu» ở form phiên áp cho cả chủ đề (Observed KS 2026-10-08)
const SUA_TC = (id, ten, ai = TV, cd) => CTR + MENU(id, ten) + ' → «Chỉnh sửa» → bật «Tài liệu không công khai» → ô «Cá nhân/ Đơn vị/ Nhóm truy cập» chọn «' + ai + '» → Lưu. Popup không có hai ô này → đường dự phòng: Ở form phiên (`admin_A`): ' + MO_SUA(id) + ' → ở ' + (cd || CD(id, 1)) + ' ô «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu» xóa hết thẻ tự điền, chỉ chọn «' + ai + '» → ' + LUU + ' → mở lại form đọc ô đã lưu (ghi đường đã dùng vào evidence)';
const SUA_HAN = (id, ten, ngay) => CTR + MENU(id, ten) + ' → «Chỉnh sửa» → ô «Hạn truy cập» chọn ' + ngay + ' → Lưu';
const NHOM_CT = (id, ten, files, cd) => CTR + 'ở ' + (cd || CD(id, 1)) + ' bấm «Thêm nhóm tài liệu» (hoặc mục tương ứng trong «Thêm hành động») → popup «Nhóm tài liệu»: «Tên nhóm tài liệu *» = ' + ten + ' → «Thêm tài liệu» chọn ' + files + ' → Lưu → nhóm hiện trong cây';
const NHOMA = (id, h = 'NhomA') => '`QA-AUTOTEST ' + id + ' <RUN_ID> ' + h + '`';
// Vào phòng bằng vai bất kỳ (đã Xác nhận ở XN_TRUOC) rồi mở panel Tài liệu
const VAO_AS = (alias, id, cs = 'cửa sổ 2 (ẩn danh)') => 'Ở ' + cs + ' đăng nhập `' + alias + '` → ' + THE(id) + ' → «Tham gia phiên họp» (URL có `&join=1`) → ' + ICON_TL + ' → tab «Phiên họp»';
const TV_PANEL = (id) => VAO_TV(id) + ' → ' + ICON_TL + ' → tab «Phiên họp»';
const THEM_TV = (id, file, cd, cs = 'cửa sổ 2') => 'Ở ' + cs + ' (panel Tài liệu tab «Phiên họp»): ở ' + (cd || CD(id, 1)) + ' bấm «Thêm hành động» / «Thêm tài liệu» → chọn ' + file + ' → Xác nhận';
const MCX = (alias, id, muc = 'Tài liệu phiên họp') => MC(alias, id) + ' → menu trái «' + muc + '»';
// thanh_vien (hoặc vai khác) thêm + gửi duyệt từ «Tài liệu cá nhân» ở màn chờ — dựng tài liệu Chờ duyệt khi phiên còn Công bố
const GUI_CN = (id, ten, alias = 'thanh_vien', cd) => MCX(alias, id, 'Tài liệu cá nhân') + ' → ở hàng chủ đề ' + (cd || CD(id, 1)) + ' bấm «…» (Thêm hành động) → thêm tài liệu → chọn ' + PDF(id, ten) + ' → Xác nhận → bấm «Gửi duyệt» nếu có → tài liệu hiện nhãn «Chờ duyệt»';

// ───── Dựng phiên ─────
// Màn chờ (phiên Công bố ngày mai): CB 3 bước + chủ đề + [truoc] + chu_tri vào phòng tải tài liệu Đã duyệt + [sau]
const MCB = (id, o = {}) => CB(id, o.extra || '').concat(
  [DUNG_CD(id, o.cd || [CD_DUYET(id)])], o.truoc || [],
  o.files === null ? [] : [VAO_CT(id) + ' → ' + CT_TL(id, o.files || ['TL1.pdf'], o.cdTen)], o.sau || []);
// chu_tri trong phòng phiên Công bố, panel Tài liệu mở, chưa có tài liệu
const CTP = (id, o = {}) => MCB(id, Object.assign({}, o, { files: null, sau: [] })).concat([VAO_CT(id) + ' → ' + ICON_TL + ' → tab «Phiên họp»'], o.sau || []);
// Phòng Đang diễn ra (CHAY_XN): CB_NAY 4 bước + chủ đề + [truoc] + XN_TRUOC + BATDAU + chu_tri tải tài liệu Đã duyệt + [sau]
const PH = (id, o = {}) => CB_NAY(id, o.extra || '').concat(
  [DUNG_CD(id, o.cd || [CD_DUYET(id)])], o.truoc || [], [XN_TRUOC(id, o.ds), BATDAU(id)],
  o.files === null ? [] : ['Ở cửa sổ chính (`chu_tri`, trong phòng): ' + CT_TL(id, o.files || ['TL1.pdf'], o.cdTen)], o.sau || []);

// ───── Test data ─────
const TDX = (id, them = '') => TD(id, ' · ' + CD(id) + ' (Tự động duyệt Tắt, Người duyệt chủ đề «' + ND_DUYET + '», Cá nhân/đơn vị chuẩn bị «' + TV + '»)' + them);
const TD_TL = (id, them = '') => TDX(id, ' · TL1 = ' + PDF(id) + ' (chu_tri tải trong phòng, Đã duyệt)' + them);
const TD_DT4 = (id, them = '') => TDX(id, ' · TL-DD (chu_tri tải, Đã duyệt) · TL-CD (thanh_vien gửi, Chờ duyệt) · TL-CD2 (nguoi_duyet_tl — mời làm Người tham gia thứ hai — gửi, Chờ duyệt) · TL-TC (thanh_vien gửi, chu_tri từ chối) — mỗi file là ' + FX('valid/valid_pdf_1MB.pdf') + ' đổi tên `QA-AUTOTEST <MÃ> <RUN_ID> <nhãn>.pdf`' + them);

// ───── Tiên quyết ─────
const PRE_CS2 = '- Có cửa sổ ẩn danh (cửa sổ 2) cho người dự đăng nhập song song; cửa sổ chính giữ `chu_tri` trong phòng';
const PRE_CS3 = '- Có thêm trình duyệt / profile khác (cửa sổ 3) cho người dự thứ ba';
const PRE_CN = '- Dựng tài liệu Chờ duyệt bằng «Tài liệu cá nhân» ở màn chờ (KS 2026-10-08 mới thấy bộ đếm và nút «…» ở hàng chủ đề, chưa đi hết luồng gửi duyệt). Không tạo được tài liệu nhãn «Chờ duyệt» → bước dựng hỏng, case Blocked (case gốc phía người gửi ở sheet «Ghi chú & Tài liệu cá nhân»), không Failed';
const PRE_DUNG_DUYET = '- Duyệt / Từ chối ở bước dựng: L-01 (ADO #7981) — thao tác không đổi trạng thái → bước dựng hỏng, case Blocked gắn L-01, không Failed';
const PRE_TC = '- Popup sửa tài liệu trong phòng có «Tài liệu không công khai» và ô «Cá nhân/ Đơn vị/ Nhóm truy cập» — chưa quan sát (KS 2026-10-08 thấy các ô này ở popup «Nhóm tài liệu» của form phiên). Không có → dùng đường dự phòng ở form phiên: ô «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu» của chủ đề (Observed KS 2026-10-08, áp cho cả chủ đề — tài liệu đối chứng công khai đặt ở chủ đề khác). Cả hai đường không đặt được, hoặc form không mở được ở trạng thái phiên hiện tại → bước dựng hỏng, case Blocked (phía cấu hình: HKG_TLT_42), không Failed';
const PRE_TVTHEM = '- Nút thêm tài liệu phía `thanh_vien` trong phòng chưa quan sát (KS 2026-10-08 chỉ thấy phía `chu_tri`). Case gốc HKG_TLP_51: Failed/Blocked → case này Blocked, không Failed';
const PRE_UP = '- Kiểm trường tải lên chạy bằng `chu_tri` trong phòng phiên Công bố (Observed KS 2026-10-08: vào được, panel có ô chọn file `multiple`, không `accept`) — cùng ô chọn file của panel Tài liệu, không phụ thuộc L-02';
const PRE_ND_CD = '- Cách gắn chủ đề vào nội dung chưa quan sát (KS 2026-10-08: cây Phiên › Chủ đề / Nội dung; chủ đề có công tắc «Cho phép đồng bộ»). Không gắn được chủ đề vào `ND1 QA` → vế «chủ đề dưới nội dung» Blocked, không Failed';
const PRE_SUA = '- Mục «Chỉnh sửa» ở menu hàng tài liệu trong phòng chưa quan sát (KS 2026-10-08 thấy «Thêm hành động»). Không tìm thấy → case Blocked, không Failed';
const PRE_LIB = '- Lối vào «Thư viện tài liệu › Thư viện cá nhân › Thư mục gốc» ở menu hệ thống (D-15). Không tìm thấy → bước dựng / kiểm thư viện Blocked';
const PRE_Q01 = (viec) => '- [PENDING Q-HKG-01] chưa có ' + viec + ' → vế cần tài khoản đó Blocked; các vế còn lại vẫn chạy';
const PRE_M = P.concat([PRE_CB, PRE_TLCT, FX_PRE]);
const PRE_P = P.concat([PRE_CB, PRE_BD, PRE_THAMGIA, PRE_TLCT, FX_PRE, PRE_CS2]);
const PRE_U = P.concat([PRE_CB, PRE_TLCT, FX_PRE, PRE_UP]);

// ───── Dọn ─────
const TVX = (alias = 'thanh_vien') => DON_TV(alias) + '. ' + SC3;
const TVX_CHAY = (alias = 'thanh_vien') => DON_TV(alias) + '. ' + SC3_CHAY;

// Tài liệu cá nhân / Thư viện cá nhân của người tải không mất theo phiên (§1) — dọn trước bước xóa phiên (D-01, D-02)
const DONX = (ds, sc = SC3) => [].concat(ds).map((a) => DON_CN(a)).join('. ') + '. ' + sc;

// Nhóm chỉ đọc dùng chung một phiên (R-34, R-69): case đầu dựng, case cuối dọn, case giữa ghi lối tự dựng khi chạy lẻ
const NHOM_DUNG = (ma, ds, nb, vao) => {
  const dau = 'HKG_' + ds[0];
  const cuoi = 'HKG_' + ds[ds.length - 1];
  return {
    pre: '- Dùng chung phiên ' + TIEU(ma) + ' với ' + ds.map((x) => 'HKG_' + x).join(', ') + ' — chạy theo đúng thứ tự này (case chỉ đọc — R-34, R-69). ' + dau + ' làm bước 1–' + nb + '; case sau thấy phiên đã có thì bỏ qua. ' + cuoi + ' dọn, các case khác hoãn dọn. Chạy lẻ → tự làm bước 1–' + nb + ' của ' + dau + ' và tự dọn theo bước dọn của ' + cuoi + ' (<MÃ> = ' + ma + '). Dữ liệu vẫn tạo mới trong lượt (R-38)',
    base: ['Chạy lẻ, hoặc lượt này chưa có phiên ' + TIEU(ma) + ': làm bước 1–' + nb + ' của ' + dau + '; đã có thì bỏ qua bước này'].concat(vao ? [vao] : []),
    hoan: 'không dọn — case cuối nhóm ' + cuoi + ' dọn (R-34, R-69); chạy lẻ, hoặc lượt này không chạy ' + cuoi + ' → dọn theo bước dọn của ' + cuoi,
    don: (s) => s.split('<MÃ>').join(ma),
  };
};

// Nhóm giao diện panel trong phòng dùng chung một phiên (R-34, R-69): HKG_TLP_16 dựng, HKG_TLP_18 dọn
const UI = 'TLP_UI';
const UI_TD = 'Phiên dùng chung ' + TIEU(UI) + ' (tạo mới trong lượt bởi case đầu nhóm HKG_TLP_16, tiền tố QA-AUTOTEST — R-38 miễn case chỉ đọc giao diện) · Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro · ' + CD(UI) + ' có TL1 = ' + PDF(UI) + ', TL2 = ' + PDF(UI, 'TL2.pdf') + ' (chu_tri tải, Đã duyệt)';
const PRE_UI = '- Dùng phiên ' + TIEU(UI) + ' do HKG_TLP_16 dựng (bước 1–8 của HKG_TLP_16); chưa có, hoặc phiên không còn «Đang diễn ra» → dựng theo bước 1–8 của HKG_TLP_16. Nhóm chạy theo thứ tự HKG_TLP_16 → 17 → 50 → 108 → 109 → 124 → 127 → 18 (HKG_TLP_18 dọn), chỉ đọc giao diện / tải xuống, không đổi dữ liệu';
const VAO_UI = TV_PANEL(UI) + ' (đang ở phòng thì giữ nguyên)';
const SC_UI = SC3_CHAY.split('<MÃ>').join(UI);
const KDON = 'không dọn — case cuối nhóm HKG_TLP_18 dọn (R-34, R-69); chạy lẻ mà lượt này không chạy HKG_TLP_18 → dọn theo bước dọn của HKG_TLP_18';

// T(mã, tên, tiên quyết, test data, bước dựng[], bước riêng[], kỳ vọng tương đối{}, coverage)
// Kỳ vọng tương đối: n ≥ 1 = bước riêng thứ n; 0 = bước dựng cuối; -1 = bước dựng áp cuối
function T(id, caseName, pre, td, base, extra, rel, coverage) {
  const exp = {};
  for (const [n, v] of Object.entries(rel)) exp[base.length + Number(n)] = v;
  return k('HKG_' + id, caseName, pre, td, base.concat(extra), exp, coverage);
}

const H = {
  TV, HT, TK, CT, PDF, HASH, CHON_N, CD_DUYET, CD_TD, DONG_BO, DUNG_CD, CTR, CT_TL, MENU, TU_CHOI, DUYET, SUA_TC, SUA_HAN, NHOM_CT, NHOMA,
  VAO_AS, TV_PANEL, THEM_TV, MCX, GUI_CN, MCB, CTP, PH, TDX, TD_TL, TD_DT4, PRE_CS2, PRE_CS3, PRE_CN, PRE_DUNG_DUYET, PRE_TC, PRE_TVTHEM,
  PRE_UP, PRE_ND_CD, PRE_SUA, PRE_LIB, PRE_Q01, PRE_M, PRE_P, PRE_U, TVX, TVX_CHAY, T,
  DONX, NHOM_DUNG, UI, UI_TD, PRE_UI, VAO_UI, SC_UI, KDON,
};

// Dựng 4 tài liệu × trạng thái (UC-02 [DT]): thanh_vien gửi TL-CD, TL-TC; nguoi_duyet_tl gửi TL-CD2 khi phiên còn Công bố; sau Bắt đầu chu_tri tải TL-DD và từ chối TL-TC
const DT4 = (id, o = {}) => PH(id, Object.assign({
  extra: ', Người tham gia thêm «' + ND_DUYET + '»',
  cd: [CD_DUYET(id, 1, { duyet: CT, cb: [TV, ND_DUYET] })],
  truoc: [GUI_CN(id, 'TL-CD.pdf'), GUI_CN(id, 'TL-TC.pdf'), GUI_CN(id, 'TL-CD2.pdf', 'nguoi_duyet_tl')],
  files: ['TL-DD.pdf'],
  sau: [TU_CHOI(id, 'TL-TC.pdf')],
}, o));
const PRE_DT4 = PRE_P.concat([PRE_CN, PRE_DUNG_DUYET, '- `nguoi_duyet_tl` được mời làm Người tham gia thứ hai (D-22 ngoại lệ đối chứng) và là người chuẩn bị của CĐ1 cùng thanh_vien (né Q-HKG-164); không thấy phiên để gửi TL-CD2 → riêng vế TL-CD2 Blocked']);
const DOC4 = 'Mở rộng hết cây ' + 'chủ đề, đọc từng dòng TL-DD, TL-CD, TL-CD2, TL-TC và nhãn trạng thái';
// Nhóm vai × trạng thái dùng chung phiên (Jordan W4 #68): 21 dựng → 22 → 23 → 24 → 28 dọn
const DTG = 'TLP_DT4';
const G_DT = NHOM_DUNG(DTG, ['TLP_21', 'TLP_22', 'TLP_23', 'TLP_24', 'TLP_28'], DT4(DTG).length);
const TD_DTG = TD_DT4(DTG, ' · phiên dùng chung cho HKG_TLP_21, 22, 23, 24, 28');
// Nhóm màn chờ chỉ đọc (Jordan W4 #80, UC-01): 02 dựng → 08 → 12 → 13 dọn
const MCG = 'TLP_MC';
const MCB_G = MCB(MCG, { files: ['TL1.pdf', 'TL2.pdf'] });
const G_MC = NHOM_DUNG(MCG, ['TLP_02', 'TLP_08', 'TLP_12', 'TLP_13'], MCB_G.length);
const TD_MCG = TD_TL(MCG, ' · TL2 = ' + PDF(MCG, 'TL2.pdf') + ' (chu_tri, Đã duyệt) · phiên dùng chung cho HKG_TLP_02, 08, 12, 13');
// Nhóm tìm trong panel phòng chỉ đọc (Jordan W4 #80, UC-03): 41 dựng → 43 → 44 → 46 dọn
const TMG = 'TLP_TIM';
const MCB_T = MCB(TMG, { files: ['TL1.pdf', 'TL2.pdf'] });
const G_TM = NHOM_DUNG(TMG, ['TLP_41', 'TLP_43', 'TLP_44', 'TLP_46'], MCB_T.length, VAO_CT(TMG) + ' → ' + ICON_TL + ' → tab «Phiên họp» (đang ở phòng thì giữ nguyên)');
const TD_TMG = (them = '') => TD_TL(TMG, ' · TL2 = ' + PDF(TMG, 'TL2.pdf') + ' (chu_tri, Đã duyệt; tên file không chứa `%` hay `_`) · phiên dùng chung cho HKG_TLP_41, 43, 44, 46' + them);

const list = [
  // ───────── UC-01 Màn chờ — Tài liệu phiên họp (chỉ xem) ─────────
  T('TLP_01', '[Spec UI cũ] thanh_vien mở mục «Tài liệu phiên họp» ở màn chờ phiên Công bố có TL1 Đã duyệt → tiêu đề, cột Tiêu đề · Hành động, cây tới TL1, ô Tìm kiếm, nút Xem · Thêm vào thư viện cá nhân · Tải xuống; không có nút thêm tài liệu',
    PRE_M.concat([PRE_ND_CD]), TD_TL('TLP_01', ' · 2 nội dung `ND1 QA`, `ND2 QA` ngày mai'),
    MCB('TLP_01', { extra: ND2(), cd: [CD_DUYET('TLP_01'), DONG_BO('TLP_01')] }),
    [MC_TV('TLP_01', 'Tài liệu phiên họp'), 'Đọc tiêu đề mục và tên cột lưới; mở rộng hết các nhánh cây, chép nguyên văn từng cấp', 'Ở dòng TL1 đọc các nút cột Hành động (nút dạng icon: rê chuột 2 giây, ghi tooltip)', 'Tìm trong mục nút «Thêm tài liệu» / «Thêm hành động» / «Thêm nhóm tài liệu»'],
    { 0: 'TL1 hiện trong panel của chu_tri, nhãn «Đã duyệt»', 1: 'Mục «Tài liệu phiên họp» mở; ' + SAN, 2: '- Tiêu đề «Tài liệu phiên họp»\n- Cột «Tiêu đề · Hành động» (Observed KS 2026-10-08)\n- Có ô Tìm kiếm\n- Cây Phiên họp › Nội dung › Chủ đề › TL1 theo TLPHc_2; Observed KS chỉ thấy Phiên › Chủ đề / Nội dung — cấp khác spec → ' + SPEC_MM, 3: 'Có đủ Xem · Thêm vào thư viện cá nhân · Tải xuống (TLPHc_2); thiếu nút → Failed; nhãn khác chữ → chép nguyên văn, ' + SPEC_MM, 4: 'Không có nút thêm tài liệu / nhóm (người dự ở màn chờ chỉ xem); có → Failed; ' + SC3 }, 'Happy path'),
  T('TLP_02', 'Bố cục, font, chính tả mục «Tài liệu phiên họp» ở màn chờ — ghi nhận lỗi UI cũ #4782 còn hay hết',
    PRE_M.concat([G_MC.pre]), TD_MCG, MCB_G,
    [MC_TV(MCG, 'Tài liệu phiên họp'), 'Đặt cửa sổ 1920×1080, zoom 100%, mở rộng hết cây, chụp toàn mục', 'Chép nguyên văn tiêu đề, tên cột, tên nút, chữ trong cây vào evidence; đối chiếu mô tả lỗi khách #4782 (report «Màn hình chờ», TLPHc_1)'],
    { 2: 'Không chữ chồng, không tràn khung, không thanh cuộn ngang; cùng họ font; mỗi lỗi kèm ảnh chụp', 3: GN('lỗi #4782 còn hay hết') + '; ' + G_MC.hoan }, 'Output conformance'),
  T('TLP_03', 'Phiên Công bố có CĐ1 nhưng chưa có tài liệu nào → mục «Tài liệu phiên họp» hiện trạng thái rỗng, không lỗi — chép nguyên văn chữ',
    P.concat([PRE_CB]), TDX('TLP_03', ' · không tải tài liệu nào'), MCB('TLP_03', { files: null }),
    [MC_TV('TLP_03', 'Tài liệu phiên họp'), 'Đọc vùng lưới / cây, chép nguyên văn chữ hiển thị; mở DevTools → Console ghi lỗi đỏ (nếu có)'],
    { 2: 'Không có dòng tài liệu nào, không dòng ma; ' + GHI('Q-HKG-107', 'chữ trạng thái rỗng') + '; Console không có lỗi chặn hiển thị; ' + SC3 }, 'Boundary'),
  T('TLP_04', 'CĐ1 có 30 tài liệu PDF 1KB → cây ở màn chờ cuộn được, không phân trang, không vỡ khung — ghi thời gian tải',
    PRE_M, TDX('TLP_04', ' · 30 bản sao ' + FX('valid/valid_pdf_1KB.pdf') + ' đổi tên `QA-AUTOTEST TLP_04 <RUN_ID> TL01.pdf` … `… TL30.pdf` (30 là mẫu, không phải ngưỡng — K-01)'),
    CB('TLP_04').concat([DUNG_CD('TLP_04', [CD_DUYET('TLP_04')]), VAO_CT('TLP_04') + ' → ' + TL_CT('30 file TL01…TL30 chọn một lần') + ' (chủ đề ' + CD('TLP_04') + ')']),
    [MC_TV('TLP_04', 'Tài liệu phiên họp') + ' (ghi giờ bấm và giờ cây hiện xong)', 'Mở rộng CĐ1, cuộn tới cuối cây, đếm số dòng tài liệu', 'Tìm thanh phân trang / nút «Xem thêm» ở cuối mục'],
    { 0: 'Đủ 30 tài liệu nhãn «Đã duyệt» ở panel chu_tri', 1: 'Ghi thời gian tải (chỉ ghi nhận, không chấm ngưỡng)', 2: 'Đủ 30 dòng TL01…TL30, cuộn trong khung, không tràn ra ngoài mục, không chữ chồng', 3: 'Không phân trang (Note TL 09-08-2024 «scroll thay phân trang»); có phân trang → Failed; ' + SC3 }, 'UI'),
  T('TLP_05', 'Nhóm Mat tắt đồng bộ, truy cập = thanh_vien → thanh_vien thấy TL1 ở màn chờ; ho_tro, thu_ky, chu_tri không được cấp thì không thấy TL1; ho_tro vẫn thấy TL2 công khai',
    PRE_M.concat(['- UI 12/2026 giới hạn theo nhóm (D-102 / D-123): tắt «Đồng bộ từ phiên họp», «Đối tượng được truy cập» = Thành viên. Không đặt được nhóm → Blocked theo HKG_TLT_42, không Failed']),
    TD_TL('TLP_05', ' · nhóm Mat (Đồng bộ Tắt, truy cập «' + TV + '») có TL1 = ' + PDF('TLP_05', 'TL1.pdf') + ' do `admin_A` tải · TL2 = ' + PDF('TLP_05', 'TL2.pdf') + ' trong «Tài liệu chung» (đối chứng R-59)'),
    CB('TLP_05').concat([MO_SUA('TLP_05'), 'Tab «Tài liệu»: tải ' + PDF('TLP_05', 'TL2.pdf') + ' vào «Tài liệu chung» → Thêm nhóm Mat → tắt «Đồng bộ từ phiên họp» → «Đối tượng được truy cập» chỉ «' + TV + '» → tải ' + PDF('TLP_05', 'TL1.pdf') + ' vào nhóm Mat → ' + LUU]),
    [MC_TV('TLP_05', 'Tài liệu phiên họp') + ' → mở rộng hết cây', MCX('ho_tro', 'TLP_05') + ' → mở rộng hết cây', 'Ở màn chờ `ho_tro` gõ `TL1` vào ô Tìm kiếm', MCX('thu_ky', 'TLP_05') + ' → mở rộng hết cây, tìm TL1', MCX('chu_tri', 'TLP_05') + ' → mở rộng hết cây, tìm TL1'],
    { 1: 'thanh_vien thấy TL1 và TL2 (người được cho xem — D-124)', 2: 'ho_tro thấy TL2 (đối chứng) và KHÔNG thấy TL1; thấy TL1 → Failed (P1 lộ tài liệu)', 3: 'Không ra TL1', 4: 'thu_ky KHÔNG thấy TL1 (D-124: Thư ký không được cho xem); thấy → Failed', 5: 'chu_tri KHÔNG thấy TL1 (D-124: Chủ trì không được cho xem); thấy → Failed; ' + SC3 }, 'Permission'),
  T('TLP_06', 'thanh_vien gửi duyệt CN1.pdf từ Tài liệu cá nhân (Chờ duyệt) → ô Tìm kiếm ở mục «Tài liệu phiên họp» màn chờ của ho_tro gõ «CN1» không ra CN1 (vế cây kiểm ở HKG_QTP_64)',
    PRE_M.concat([PRE_CN]), TD_TL('TLP_06', ' · CN1 = ' + PDF('TLP_06', 'CN1.pdf') + ' (thanh_vien gửi, Chờ duyệt)'),
    MCB('TLP_06', { truoc: [GUI_CN('TLP_06', 'CN1.pdf')] }),
    [MCX('ho_tro', 'TLP_06') + ' → mở rộng hết cây, tìm TL1 (đối chứng)', 'Ở màn chờ `ho_tro` gõ `CN1` vào ô Tìm kiếm'],
    { '-1': 'CN1 nhãn «Chờ duyệt» ở Tài liệu cá nhân của thanh_vien', 1: 'ho_tro thấy TL1 (đối chứng R-59). Vế ho_tro không thấy tài liệu Chờ duyệt ở màn chờ kiểm ở HKG_QTP_64 (R-63) — không chấm lại ở case này', 2: 'Ô tìm không ra CN1 (README §4.2: Chờ duyệt chưa hiện với người khác — tìm kiếm không được lộ); ra CN1 → Failed; ' + DONX('thanh_vien') }, 'Permission'),
  T('TLP_07', 'Tài khoản không có quyền Thư viện tài liệu → không có nút «Thêm vào thư viện cá nhân» ở màn chờ; thanh_vien có quyền → có',
    PRE_M.concat([PRE_Q01('tài khoản thành phần phiên bị tắt quyền «Thư viện tài liệu»')]), TD_TL('TLP_07', ' · Người tham gia thêm tài khoản không có quyền Thư viện (alias chờ Q-HKG-01)'),
    MCB('TLP_07', { extra: ', Người tham gia thêm tài khoản không có quyền Thư viện (alias chờ Q-HKG-01)' }),
    [MC_TV('TLP_07', 'Tài liệu phiên họp') + ' → ở dòng TL1 đọc các nút', 'Đăng xuất, đăng nhập tài khoản không có quyền Thư viện → ' + THE('TLP_07') + ' → menu trái «Tài liệu phiên họp» → ở dòng TL1 đọc các nút'],
    { 1: 'thanh_vien có «Thêm vào thư viện cá nhân» (đối chứng)', 2: 'Không có «Thêm vào thư viện cá nhân» (R19–R20), vẫn có Xem / Tải xuống; có nút → Failed. Chưa có tài khoản → vế này Blocked (Q-HKG-01); ' + SC3 }, 'Permission'),
  T('TLP_08', 'Màn chờ: gõ «TL1» vào ô tìm → chỉ còn TL1 kèm nhánh cha, TL2 bị ẩn',
    PRE_M.concat([G_MC.pre]), TD_MCG, G_MC.base,
    [MC_TV(MCG, 'Tài liệu phiên họp') + ' → mở rộng hết cây, ghi số dòng', 'Gõ `TL1` vào ô Tìm kiếm của mục (ô không tự lọc thì Enter)', 'Xóa hết ô tìm'],
    { 1: 'Thấy TL1 và TL2', 2: 'Chỉ còn TL1 kèm nhánh cha (Phiên › ' + CD(MCG) + '); TL2 ẩn (TLPHc_14); còn TL2 → Failed', 3: 'Cây về đủ TL1, TL2; ' + G_MC.hoan }, 'Positive'),
  T('TLP_09', 'Màn chờ: gõ tên nhóm `… NhomA` → hiện nhóm và các file trong nhóm, file ngoài nhóm bị ẩn',
    PRE_M.concat([PRE_NHOM]), TD_TL('TLP_09', ' · nhóm ' + NHOMA('TLP_09') + ' chứa TL1 · TL2 = ' + PDF('TLP_09', 'TL2.pdf') + ' ngoài nhóm'),
    MCB('TLP_09', { files: ['TL2.pdf'], sau: [NHOM_CT('TLP_09', NHOMA('TLP_09'), PDF('TLP_09'))] }),
    [MC_TV('TLP_09', 'Tài liệu phiên họp'), 'Gõ `NhomA` vào ô Tìm kiếm'],
    { 0: 'Nhóm ' + NHOMA('TLP_09') + ' có TL1 hiện trong cây của chu_tri', 2: 'Hiện nhóm NhomA kèm TL1 (TLPHc_15); TL2 ẩn; ' + SC3 }, 'Positive'),
  T('TLP_10', 'Màn chờ: gõ tên chủ đề «CĐ1» → hiện CĐ1 và mọi tài liệu của nó, CĐ2 bị ẩn',
    PRE_M.concat([GO]), TD_TL('TLP_10', ' · ' + CD('TLP_10', 2) + ' có TL2 = ' + PDF('TLP_10', 'TL2.pdf')),
    MCB('TLP_10', { cd: [CD_DUYET('TLP_10'), CD_DUYET('TLP_10', 2)], files: ['TL1.pdf'], sau: [CTR + CT_TL('TLP_10', ['TL2.pdf'], CD('TLP_10', 2))] }),
    [MC_TV('TLP_10', 'Tài liệu phiên họp'), 'Gõ `CĐ1` vào ô Tìm kiếm'],
    { 2: 'Hiện ' + CD('TLP_10') + ' kèm TL1 (TLPHc_16); CĐ2 và TL2 ẩn; ' + SC3 }, 'Positive'),
  T('TLP_11', 'Màn chờ: gõ tên nội dung `ND1 QA` → hiện nội dung và mọi chủ đề con',
    PRE_M.concat([PRE_ND_CD]), TD_TL('TLP_11', ' · 2 nội dung `ND1 QA`, `ND2 QA` ngày mai · CĐ1 gắn ND1'),
    MCB('TLP_11', { extra: ND2(), cd: [CD_DUYET('TLP_11'), DONG_BO('TLP_11')] }),
    [MC_TV('TLP_11', 'Tài liệu phiên họp'), 'Gõ `ND1 QA` vào ô Tìm kiếm'],
    { 2: 'Hiện `ND1 QA` kèm ' + CD('TLP_11') + ' và TL1 (TLPHc_17); `ND2 QA` ẩn; ' + SC3 }, 'Positive'),
  T('TLP_12', 'Màn chờ: gõ «  TL1  » (khoảng trắng đầu/cuối) → kết quả như «TL1» — ghi nhận lỗi #4787 còn hay hết',
    PRE_M.concat([G_MC.pre]), TD_MCG + ' · từ khóa = 2 dấu cách + `TL1` + 2 dấu cách', G_MC.base,
    [MC_TV(MCG, 'Tài liệu phiên họp'), 'Gõ 2 dấu cách + `TL1` + 2 dấu cách vào ô Tìm kiếm'],
    { 2: 'Chỉ còn TL1 kèm nhánh cha như khi gõ «TL1» (TLPHc_11); ra 0 dòng → Failed, ghi «lỗi #4787 còn»; ' + G_MC.hoan }, 'Negative'),
  T('TLP_13', 'Màn chờ: Xem TL1.pdf mở đúng file; Tải xuống TL1.pdf đúng tên + đuôi, hash khớp file gốc',
    PRE_M.concat([G_MC.pre, '- Case cuối nhóm: dọn phiên ' + TIEU(MCG)]), TD_MCG, G_MC.base,
    [MC_TV(MCG, 'Tài liệu phiên họp'), 'Ở dòng TL1 bấm «Xem»', 'Đóng trình xem → ở dòng TL1 bấm «Tải xuống»', HASH],
    { 2: 'Trình xem mở đúng nội dung TL1 (trang 1 khớp file gốc); ' + SAN, 3: 'File tải về tên ' + FTEN(MCG, 'TL1.pdf') + ', đuôi `.pdf`', 4: 'Hai SHA-256 trùng nhau; khác → Failed; ' + G_MC.don(SC3) }, 'Data integrity'),
  T('TLP_14', 'Màn chờ: «Thêm vào thư viện cá nhân» TL1 → «Thêm vào thư mục cá nhân thành công»; Thư viện cá nhân › Thư mục gốc có TL1',
    PRE_M.concat([PRE_LIB]), TD_TL('TLP_14'), MCB('TLP_14'),
    [MC_TV('TLP_14', 'Tài liệu phiên họp') + ' → ở dòng TL1 bấm «Thêm vào thư viện cá nhân» → chọn «Thư mục gốc» (nếu hỏi) → Lưu', 'Mở «Thư viện tài liệu» → Thư viện cá nhân › Thư mục gốc → tìm `TL1`'],
    { 1: 'Toast «Thêm vào thư mục cá nhân thành công» (TLPHc_40–43; chữ khác → chép nguyên văn)', 2: 'Có ' + FTEN('TLP_14', 'TL1.pdf') + ' (D-15); không có → Failed; ' + TVX() }, 'Positive'),
  T('TLP_15', 'Màn chờ: Tải xuống nhóm `… NhomA` có 1 file → .zip đúng nội dung — ghi nhận lỗi #4835 còn hay hết',
    PRE_M.concat([PRE_NHOM]), TD_TL('TLP_15', ' · nhóm ' + NHOMA('TLP_15') + ' chứa đúng 1 file TL1'),
    MCB('TLP_15', { files: null, sau: [VAO_CT('TLP_15') + ' → ' + ICON_TL, NHOM_CT('TLP_15', NHOMA('TLP_15'), PDF('TLP_15'))] }),
    [MC_TV('TLP_15', 'Tài liệu phiên họp') + ' → ở dòng nhóm NhomA bấm «Tải xuống»', 'Giải nén file tải về; ' + HASH.replace('file tải về', 'file trong zip')],
    { 1: 'Tải về một file `.zip` (TLPHc_45); ' + SAN, 2: 'Zip có đúng TL1, SHA-256 khớp file gốc; zip rỗng / hỏng / sai file → Failed, ghi «lỗi #4835 còn»; ' + SC3 }, 'Data integrity'),

  // ───────── UC-02 Phòng họp — icon Tài liệu: mở, giao diện, ai thấy gì ─────────
  T('TLP_16', '[Spec UI cũ] thanh_vien trong phòng (phiên Đang diễn ra) bấm icon Tài liệu → panel «Tài liệu»: tab Phiên họp / Cá nhân, bộ đếm, cây, các nút — chép nguyên văn nhãn; ghi nhận icon không tooltip',
    PRE_P.concat(['- Case đầu nhóm giao diện dùng chung: bước 1–8 dựng phiên ' + TIEU(UI) + ' cho HKG_TLP_16, 17, 50, 108, 109, 124, 127, 18 (chạy theo thứ tự này; HKG_TLP_18 dọn); đã có phiên TLP_UI «Đang diễn ra» của lượt này → bỏ qua bước 1–8']), UI_TD,
    PH(UI, { files: ['TL1.pdf', 'TL2.pdf'] }),
    [VAO_TV(UI), 'Ở cửa sổ 2: rê chuột lên icon thứ 2 từ trái ở thanh công cụ đáy, giữ 2 giây, ghi tooltip', 'Ở cửa sổ 2: ' + ICON_TL, 'Ở cửa sổ 2: đọc panel — tiêu đề, các tab, bộ đếm, cây (mở rộng hết), nút đầu panel; chép nguyên văn', 'Ở cửa sổ 2: ở dòng TL1 mở menu hàng, chép các mục'],
    { 1: 'Vào phòng, URL có `&join=1`', 2: GN('icon có tooltip hay không (Observed KS 2026-10-08 ở chu_tri: không có)'), 3: 'Panel Tài liệu mở; ' + SAN, 4: '- Có tab «Phiên họp» / «Cá nhân», bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt (Observed KS ở chu_tri — với thanh_vien chép nguyên văn có / không)\n- Cây Phiên › Nội dung / Chủ đề có TL1 nhãn «Đã duyệt»; không thấy TL1 → Failed\n- Nút Thêm tài liệu · Thêm nhóm tài liệu theo TPTDt_8–10; Observed chỉ có «Thêm chủ đề», «Thêm hành động» → ' + SPEC_MM, 5: 'Có Xem · Thêm vào thư viện · Chỉnh sửa · Tải xuống (TPTDt_8–10); nhãn khác → chép nguyên văn, ' + SPEC_MM + '; ' + KDON }, 'Happy path'),
  T('TLP_17', '[Spec UI cũ] Tiêu đề panel Tài liệu trong phòng — chấm theo «Tài liệu phiên họp» (TPTDt_9 ghi nhầm «Tài liệu cá nhân»)',
    PRE_P.concat([PRE_UI]), UI_TD, [VAO_UI],
    ['Ở cửa sổ 2: đọc tiêu đề panel và tên tab đang chọn, chép nguyên văn'],
    { 0: 'Panel Tài liệu mở', 1: 'Tiêu đề / tab đang chọn là «Tài liệu phiên họp» (hoặc tab «Phiên họp» thuộc panel «Tài liệu»); chữ khác → ' + SPEC_MM + ' (TPTDt_9 chép nhầm «Tài liệu cá nhân»); ' + KDON }, 'Output conformance'),
  T('TLP_18', 'Panel Tài liệu trong phòng: Tab / Shift+Tab đi qua tab, ô tìm, cây, nút; zoom 80% và 200% không vỡ cây',
    PRE_P.concat([PRE_UI, '- Case cuối nhóm: dọn phiên ' + TIEU(UI)]), UI_TD, [VAO_UI],
    ['Ở cửa sổ 2: bấm vào tiêu đề panel → nhấn Tab liên tục tới nút cuối panel, ghi thứ tự focus', 'Nhấn Shift+Tab ngược lại tới đầu panel, ghi thứ tự', 'Nhấn Ctrl+- tới 80%, chụp panel; Ctrl++ tới 200%, chụp panel, cuộn tới cuối cây', 'Nhấn Ctrl+0'],
    { 1: GHI('Q-HKG-70', 'thứ tự focus Tab trong panel') + '; phần tử đang focus có viền nhìn thấy được', 2: 'Thứ tự ngược bước 1, không nhảy ra ngoài panel (chép nguyên văn nếu lệch)', 3: 'Ở 80% và 200% cây không chồng chữ, không mất nút, TL1 và nút hàng vẫn bấm được (cuộn tới được)', 4: 'Về 100% không vỡ; ' + SC_UI }, 'UI'),
  T('TLP_19', 'Phiên Công bố chưa Bắt đầu, thanh_vien đã Xác nhận → «Tham gia phiên họp» bấm được không; vào được thì icon Tài liệu mở, thấy TL1 Đã duyệt',
    PRE_M.concat([PRE_CS2]), TD_TL('TLP_19'), MCB('TLP_19'),
    ['Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien` → ' + THE('TLP_19') + ' → mục «Thông tin» → «Xác nhận tham gia»', 'Ở cửa sổ 2: đọc nút «Tham gia phiên họp» (mờ / bấm được) → bấm', 'Ở cửa sổ 2: vẫn ở màn chờ thì thêm `&join=1` vào URL màn chờ → Enter, đọc URL sau khi tải', 'Ở cửa sổ 2: vào được phòng thì ' + ICON_TL + ' → tab «Phiên họp» → tìm TL1'],
    { 1: 'Trạng thái «Tham gia»', 2: GN('«Tham gia phiên họp» khi phiên Công bố chưa Bắt đầu — Observed KS 2026-10-08: nút mờ'), 3: 'Ghi URL cuối (Observed KS: quay về màn chờ)', 4: 'Vào được: panel mở, thấy TL1 nhãn «Đã duyệt»; vào được mà không thấy TL1 → Failed; không vào được → vế này Blocked; đóng cửa sổ 2 (ẩn danh) trước khi dọn (R-67); ' + SC3 }, 'State transition'),
  T('TLP_20', 'Phiên Đã kết thúc → mở lại màn chờ / phòng: tài liệu còn xem / tải được không, nút thêm còn không — ghi nhận',
    PRE_P.concat([PRE_CS3]), TD_TL('TLP_20'), PH('TLP_20'),
    ['Ở cửa sổ chính (`chu_tri`): panel Điều hành → «Kết thúc phiên họp» → xác nhận', 'Ở cửa sổ 2 (ẩn danh) đăng nhập `thanh_vien` → ' + THE('TLP_20') + ' → menu trái «Tài liệu phiên họp» → ở dòng TL1 bấm «Xem», rồi «Tải xuống»', 'Ở cửa sổ 2: tìm nút «Tham gia phiên họp»; còn thì bấm → ' + ICON_TL + ' → tìm nút thêm tài liệu, Xem / Tải xuống TL1'],
    { 1: 'Phiên sang trạng thái kết thúc (chép nhãn badge)', 2: GHI('Q-HKG-163', 'xem / tải tài liệu sau khi phiên kết thúc') + '; ghi mở / tải được không', 3: GHI('Q-HKG-163', 'vào phòng và nút thêm sau khi phiên kết thúc') + '; ' + SC3_CHAY }, 'State transition'),
  T('TLP_21', 'Vai × trạng thái: thanh_vien trong phòng thấy TL-DD + TL-CD của mình (nhãn «Chờ duyệt»), KHÔNG thấy TL-CD2 Chờ duyệt của người khác',
    PRE_DT4.concat([G_DT.pre]), TD_DTG, DT4(DTG),
    [TV_PANEL(DTG), DOC4, 'Ở cửa sổ 2 gõ `TL-CD2` vào ô tìm của panel'],
    { 2: '- Thấy TL-DD nhãn «Đã duyệt»\n- Thấy TL-CD nhãn «Chờ duyệt» (TPTDt_1: thành viên thấy tài liệu của mình mọi trạng thái)\n- KHÔNG thấy TL-CD2 (README §4.2); thấy → Failed (P0 lộ tài liệu chưa duyệt)\n- TL-TC: chỉ ghi có / không (chấm ở HKG_TLP_22)', 3: 'Không ra TL-CD2; ' + G_DT.hoan }, 'Business rule'),
  T('TLP_22', 'TL-TC của thanh_vien bị chu_tri từ chối → thanh_vien thấy TL-TC ở panel phiên hay chỉ ở Tài liệu cá nhân — ghi nhận',
    PRE_DT4.concat([G_DT.pre]), TD_DTG, G_DT.base,
    [TV_PANEL(DTG) + ' (đang ở phòng thì giữ nguyên) → mở rộng hết cây, tìm TL-TC', 'Ở cửa sổ 2: chuyển tab «Cá nhân» → tìm TL-TC, đọc nhãn'],
    { 0: 'Phiên ' + TIEU(DTG) + ' Đang diễn ra; TL-TC nhãn «Bị từ chối» ở panel chu_tri', 1: GN('TL-TC có hiện ở tab «Phiên họp» của thanh_vien không'), 2: 'Tab «Cá nhân» có TL-TC nhãn «Bị từ chối» (TLCN_140); không có → Failed; ' + G_DT.hoan }, 'Business rule'),
  T('TLP_23', 'chu_tri thấy cả TL-DD, TL-CD, TL-CD2, TL-TC kèm nhãn trạng thái đúng',
    PRE_DT4.concat([G_DT.pre]), TD_DTG, G_DT.base,
    [CTR + DOC4],
    { 1: 'Thấy đủ 4: TL-DD «Đã duyệt», TL-CD và TL-CD2 «Chờ duyệt», TL-TC «Bị từ chối» (TPTDt_6); thiếu dòng hoặc sai nhãn → Failed; ' + G_DT.hoan }, 'Business rule'),
  T('TLP_24', 'thu_ky trong phòng thấy như chu_tri: đủ 4 tài liệu kèm nhãn trạng thái',
    PRE_DT4.concat([G_DT.pre]), TD_DTG, G_DT.base,
    ['Đóng cửa sổ 2 nếu đang mở (case trước của nhóm); ' + VAO_AS('thu_ky', DTG), 'Ở cửa sổ 2: ' + DOC4],
    { 2: 'Thấy đủ 4: TL-DD «Đã duyệt», TL-CD và TL-CD2 «Chờ duyệt», TL-TC «Bị từ chối» (TPTDt_7); thiếu → Failed; ' + G_DT.hoan }, 'Business rule'),
  T('TLP_25', 'nguoi_duyet_tl là người duyệt CĐ1 (không mời làm người tham gia): thấy TL-DD + mọi Chờ duyệt của CĐ1, không thấy Chờ duyệt của CĐ2; có nút Duyệt / Từ chối',
    PRE_P.concat([PRE_CN, PRE_ND]), TDX('TLP_25', ' · ' + CD('TLP_25', 2) + ' (Người duyệt chủ đề «' + TK + '») · TL-DD (chu_tri, CĐ1) · CD1-A.pdf (thanh_vien gửi vào CĐ1, Chờ duyệt) · CD2-A.pdf (thanh_vien gửi vào CĐ2, Chờ duyệt)'),
    PH('TLP_25', { cd: [CD_DUYET('TLP_25'), CD_DUYET('TLP_25', 2, { duyet: TK })], truoc: [GUI_CN('TLP_25', 'CD1-A.pdf'), GUI_CN('TLP_25', 'CD2-A.pdf', 'thanh_vien', CD('TLP_25', 2))], files: ['TL-DD.pdf'] }),
    ['Ở cửa sổ chính (`chu_tri`): chép URL phòng (có `&join=1`)', 'Ở cửa sổ 2 (ẩn danh) đăng nhập `nguoi_duyet_tl` → tìm phiên ' + TIEU('TLP_25') + ' ở Trang chủ; không thấy thì dán URL bước trên → Enter', 'Ở cửa sổ 2: ' + ICON_TL + ' → mở rộng hết cây, đọc dòng và nút hàng'],
    { 2: GHI('Q-HKG-49', 'đường vào phòng của người duyệt tài liệu'), 3: '- Thấy TL-DD và CD1-A (nhãn «Chờ duyệt») (TPTDt_3)\n- KHÔNG thấy CD2-A; thấy → Failed\n- CD1-A có nút Duyệt / Từ chối (chỉ ghi có / không — hành vi duyệt chấm ở sheet «Quản trị phiên»); không vào được phòng → vế này Blocked; ' + DONX('thanh_vien', SC3_CHAY) }, 'Permission'),
  T('TLP_26', 'nguoi_duyet_tl là Người duyệt tài liệu chung của phiên → thấy Chờ duyệt của cả CĐ1 và CĐ2',
    PRE_P.concat([PRE_CN, PRE_ND]), TDX('TLP_26', ' · Người duyệt tài liệu chung = «' + ND_DUYET + '» · CĐ1, CĐ2 người duyệt chủ đề «' + TK + '» · CD1-A.pdf, CD2-A.pdf (thanh_vien gửi, Chờ duyệt)'),
    PH('TLP_26', { cd: [CHON('Người duyệt tài liệu chung', ND_DUYET), CD_DUYET('TLP_26', 1, { duyet: TK }), CD_DUYET('TLP_26', 2, { duyet: TK })], truoc: [GUI_CN('TLP_26', 'CD1-A.pdf'), GUI_CN('TLP_26', 'CD2-A.pdf', 'thanh_vien', CD('TLP_26', 2))], files: ['TL-DD.pdf'] }),
    ['Ở cửa sổ chính (`chu_tri`): chép URL phòng (có `&join=1`)', 'Ở cửa sổ 2 (ẩn danh) đăng nhập `nguoi_duyet_tl` → tìm phiên ở Trang chủ; không thấy thì dán URL bước trên → Enter', 'Ở cửa sổ 2: ' + ICON_TL + ' → mở rộng hết cây'],
    { 2: GHI('Q-HKG-49', 'đường vào phòng của người duyệt chung'), 3: 'Thấy CD1-A và CD2-A nhãn «Chờ duyệt» (TPTDt_4); thiếu một → Failed; không vào được phòng → Blocked; ' + DONX('thanh_vien', SC3_CHAY) }, 'Permission'),
  T('TLP_27', 'Người duyệt theo nội dung ND1 → thấy Chờ duyệt của chủ đề thuộc ND1, không thấy của ND2 — ghi nhận cách gán',
    PRE_P.concat([PRE_CN, PRE_ND, PRE_ND_CD, '- Form phiên có chỗ gán người duyệt theo nội dung (TPTDt_5) — chưa quan sát; không tìm thấy → case Blocked (Q-HKG-49)']),
    TDX('TLP_27', ' · 2 nội dung `ND1 QA`, `ND2 QA` hôm nay · CĐ1 gắn ND1, CĐ2 gắn ND2 · người duyệt nội dung ND1 = «' + ND_DUYET + '» · CD1-A.pdf, CD2-A.pdf (thanh_vien gửi, Chờ duyệt)'),
    PH('TLP_27', { extra: W.ND2_NAY, cd: [CD_DUYET('TLP_27', 1, { duyet: TK }), DONG_BO('TLP_27'), CD_DUYET('TLP_27', 2, { duyet: TK }), DONG_BO('TLP_27', 2, 'ND2 QA'), 'ở nội dung `ND1 QA` gán người duyệt «' + ND_DUYET + '» (ghi đường gán thật)'], truoc: [GUI_CN('TLP_27', 'CD1-A.pdf'), GUI_CN('TLP_27', 'CD2-A.pdf', 'thanh_vien', CD('TLP_27', 2))], files: ['TL-DD.pdf'] }),
    ['Ở cửa sổ 2 (ẩn danh) đăng nhập `nguoi_duyet_tl` → mở phòng (Trang chủ, hoặc dán URL phòng chép từ cửa sổ chính) → ' + ICON_TL + ' → mở rộng hết cây'],
    { 1: GHI('Q-HKG-49', 'cách gán và phạm vi người duyệt theo nội dung') + '; ghi thấy CD1-A / CD2-A; thấy CD2-A → ghi rõ, chờ Q-HKG-49 chấm; ' + DONX('thanh_vien', SC3_CHAY) }, 'Permission'),
  T('TLP_28', 'ho_tro trong phòng chỉ thấy TL-DD; không thấy TL-CD, TL-CD2, TL-TC',
    PRE_DT4.concat([G_DT.pre, '- Case cuối nhóm: dọn phiên ' + TIEU(DTG) + ' cho cả nhóm, chạy bất kể kết quả các case trong nhóm (R-34)']), TD_DTG, G_DT.base,
    ['Đóng cửa sổ 2 nếu đang mở (case trước của nhóm); ' + VAO_AS('ho_tro', DTG), 'Ở cửa sổ 2: ' + DOC4, 'Ở cửa sổ 2 gõ lần lượt `TL-CD`, `TL-TC` vào ô tìm'],
    { 2: 'Thấy TL-DD nhãn «Đã duyệt»; KHÔNG thấy TL-CD, TL-CD2, TL-TC (Phân tích nghiệp vụ: hỗ trợ chỉ xem tài liệu cuộc họp đã duyệt); thấy → Failed', 3: 'Không ra tài liệu chưa duyệt / bị từ chối; ' + G_DT.don(DONX(['thanh_vien', 'nguoi_duyet_tl'], SC3_CHAY)) }, 'Permission'),
  T('TLP_29', 'Đại diện đơn vị «Phòng Công nghệ thông tin» thấy TL-DD + tài liệu mọi thành viên đơn vị gửi lên',
    PRE_P.concat([PRE_CN, '- [PENDING Q-HKG-110] cách đơn vị cử / ủy quyền đại diện; [PENDING Q-HKG-01] tài khoản đại diện. Chưa xác định được người đại diện → case Blocked']),
    TDX('TLP_29', DV + ' · TL-DD (chu_tri) · DV-A.pdf (thanh_vien — thành viên đơn vị — gửi, Chờ duyệt)'),
    PH('TLP_29', { extra: DV, truoc: [GUI_CN('TLP_29', 'DV-A.pdf')], files: ['TL-DD.pdf'] }),
    ['Ở cửa sổ 2 (ẩn danh) đăng nhập tài khoản đại diện đơn vị (theo trả lời Q-HKG-110) → ' + THE('TLP_29') + ' → «Tham gia phiên họp» → ' + ICON_TL + ' → mở rộng hết cây'],
    { 1: GHI('Q-HKG-110', 'đại diện đơn vị thấy tài liệu thành viên đơn vị') + '; ghi thấy TL-DD / DV-A; ' + DONX('thanh_vien', SC3_CHAY) }, 'Permission'),
  T('TLP_30', 'Khách mời xem tài liệu cuộc họp trong phòng — chưa có tài khoản khách mời',
    ['- [PENDING Q-HKG-01] chưa có tài khoản khách mời → Blocked'].concat(PRE_P), TD_TL('TLP_30', ' · khách `QA-AUTOTEST TLP_30 <RUN_ID> KM` gắn tài khoản khách mời'),
    ['Ở «Khách mời» thêm khách `QA-AUTOTEST TLP_30 <RUN_ID> KM` (gắn tài khoản khách mời) → Lưu; quay lại Phiên họp'].concat(PH('TLP_30', { extra: ', Khách mời = «QA-AUTOTEST TLP_30 <RUN_ID> KM»' })),
    ['Ở cửa sổ 2 (ẩn danh) đăng nhập tài khoản khách mời → ' + THE('TLP_30') + ' → «Xác nhận tham gia» → «Tham gia phiên họp» → ' + ICON_TL],
    { 1: GHI('Q-HKG-01', 'khách mời xem tài liệu trong phòng') + '; ghi thấy TL1 không; ' + SC3_CHAY + '; rồi ở «Khách mời» xóa khách «QA-AUTOTEST <MÃ> <RUN_ID> KM» → tìm lại 0 dòng' }, 'Permission'),
  T('TLP_31', 'Nhóm Mat tắt đồng bộ, truy cập = thanh_vien → trong phòng chỉ thanh_vien thấy TL-DD; ho_tro, thu_ky, chu_tri không thấy; ho_tro vẫn thấy TL2 công khai',
    PRE_P.concat(['- UI 12/2026 giới hạn theo nhóm (D-102 / D-123). Không đặt được nhóm Mat → Blocked theo HKG_TLT_42, không Failed']),
    TDX('TLP_31', ' · nhóm Mat (Đồng bộ Tắt, truy cập «' + TV + '») có TL-DD do `chu_tri` tải · TL2 trong «Tài liệu chung» (đối chứng R-59)'),
    CB_NAY('TLP_31').concat([
      MO_SUA('TLP_31') + ' → tab «Tài liệu»: tải ' + PDF('TLP_31', 'TL2.pdf') + ' vào «Tài liệu chung» → Thêm nhóm Mat → tắt «Đồng bộ từ phiên họp» → truy cập chỉ «' + TV + '» → ' + LUU,
      XN_TRUOC('TLP_31'), BATDAU('TLP_31'),
      VAO_CT('TLP_31') + ' → chu_tri tải ' + PDF('TLP_31', 'TL-DD.pdf') + ' vào nhóm Mat',
    ]),
    [TV_PANEL('TLP_31') + ' → mở rộng hết cây', 'Đóng cửa sổ 2; ' + VAO_AS('ho_tro', 'TLP_31', 'cửa sổ 3') + ' → mở rộng hết cây', VAO_AS('thu_ky', 'TLP_31', 'cửa sổ 4') + ' → mở rộng hết cây, tìm TL-DD', 'Ở cửa sổ chính (`chu_tri`) mở lại panel Tài liệu, tìm TL-DD'],
    { 1: 'thanh_vien thấy TL-DD và TL2', 2: 'ho_tro thấy TL2 và KHÔNG thấy TL-DD; thấy → Failed', 3: 'thu_ky KHÔNG thấy TL-DD (D-124); thấy → Failed', 4: 'chu_tri tải TL-DD nhưng không được cho xem → KHÔNG thấy TL-DD (D-124); thấy → Failed; ' + SC3_CHAY }, 'Permission'),
  T('TLP_32', 'TL-DD Hạn truy cập = hôm nay; xem lại sau 00:00 ngày mai → thanh_vien còn thấy / mở được không — ghi nhận',
    PRE_M.concat([PRE_SUA, '- Hạn truy cập chọn được «hôm nay» (Q-HKG-133 a); không chọn được → case Blocked', '- Case kéo qua nửa đêm: giữ phiên tới bước cuối, không dọn giữa chừng']),
    TDX('TLP_32', ' · TL-DD (chu_tri, Hạn truy cập = hôm nay — ngày chạy, gõ DD-MM-YYYY) · phiên Công bố ngày mai (lúc xem lại là hôm nay)'),
    MCB('TLP_32', { files: ['TL-DD.pdf'], sau: [SUA_HAN('TLP_32', 'TL-DD.pdf', 'ngày hôm nay (ngày chạy)')] }),
    [MC_TV('TLP_32', 'Tài liệu phiên họp') + ' → ở dòng TL-DD bấm «Xem»', 'Chờ qua 00:00 ngày mai; ' + MC_TV('TLP_32', 'Tài liệu phiên họp') + ' → tìm TL-DD, bấm «Xem», «Tải xuống»', 'Nếu phòng mở được (chu_tri vào được khi Công bố): ' + VAO_CT('TLP_32') + ' → ' + ICON_TL + ' → đọc dòng TL-DD'],
    { 1: 'Trước hạn: thanh_vien thấy và mở được TL-DD', 2: GHI('Q-HKG-133', 'tài liệu hết hạn còn thấy / mở / tải không') + '; ghi giờ máy khi xem', 3: 'Ghi chu_tri còn thấy TL-DD không (Note demo 11.10.2024: người sửa hạn vẫn thấy ở màn quản trị); ' + SC3 }, 'Business rule'),
  T('TLP_33', 'thanh_vien đang mở panel; chu_tri duyệt TL-CD → thanh_vien thấy «Đã duyệt» sau Làm mới / F5; ho_tro bắt đầu thấy TL-CD',
    PRE_P.concat([PRE_CN, PRE_L01_DUNG, PRE_CS3]), TDX('TLP_33', ' · TL-CD (thanh_vien gửi, Chờ duyệt)'),
    PH('TLP_33', { truoc: [GUI_CN('TLP_33', 'TL-CD.pdf')], files: null, sau: ['Ở cửa sổ chính (`chu_tri`, trong phòng): ' + ICON_TL + ' → tab «Phiên họp»'] }),
    [TV_PANEL('TLP_33') + ' → đọc nhãn TL-CD', VAO_AS('ho_tro', 'TLP_33', 'cửa sổ 3') + ' → tìm TL-CD', 'Ở cửa sổ chính: ' + QT('TLP_33') + ' → ' + DUYET_TB(FTEN('TLP_33', 'TL-CD.pdf')), 'Ở cửa sổ 2: chờ 10 giây đọc nhãn TL-CD; chưa đổi thì nhấn F5 → mở lại panel → đọc', 'Ở cửa sổ 3: nhấn F5 → mở lại panel → tìm TL-CD'],
    { 1: 'TL-CD nhãn «Chờ duyệt»', 2: 'ho_tro không thấy TL-CD (trước duyệt)', 3: 'TL-CD nhãn «Đã duyệt» ở panel Quản trị; không đổi → bước dựng hỏng, hai bước kiểm sau Blocked theo HKG_QTP_32 (L-01), không Failed, không log bug mới', 4: 'thanh_vien thấy «Đã duyệt» (TPTDt_138); ghi tự cập nhật hay phải F5; vẫn «Chờ duyệt» sau F5 (khi bước 3 đã đổi) → Failed', 5: 'ho_tro thấy TL-CD; không thấy (khi bước 3 đã đổi) → Failed; ' + DONX('thanh_vien', SC3_CHAY) }, 'State transition'),
  T('TLP_34', 'chu_tri từ chối TL-CD kèm lý do → thanh_vien thấy «Bị từ chối», bấm «?» thấy đúng lý do',
    PRE_P.concat([PRE_CN, PRE_L01_DUNG, GO]), TDX('TLP_34', ' · TL-CD (thanh_vien gửi, Chờ duyệt) · lý do `QA-AUTOTEST TLP_34 <RUN_ID> lý do`'),
    PH('TLP_34', { truoc: [GUI_CN('TLP_34', 'TL-CD.pdf')], files: null, sau: ['Ở cửa sổ chính (`chu_tri`, trong phòng): ' + ICON_TL + ' → tab «Phiên họp»'] }),
    [TV_PANEL('TLP_34'), 'Ở cửa sổ chính: ' + QT('TLP_34') + ' → ' + TUCHOI_TB(FTEN('TLP_34', 'TL-CD.pdf'), '`QA-AUTOTEST TLP_34 <RUN_ID> lý do`'), 'Ở cửa sổ 2: nhấn F5 → mở lại panel → đọc nhãn TL-CD; tab «Phiên họp» không có thì chuyển tab «Cá nhân»', 'Ở cửa sổ 2: bấm nút «?» ở dòng TL-CD'],
    { 2: 'Nhãn «Bị từ chối» ở panel Quản trị; không đổi → bước dựng hỏng, hai bước kiểm sau Blocked theo HKG_QTP_44 (L-01), không Failed', 3: 'thanh_vien thấy TL-CD nhãn «Bị từ chối» (TPTDt_139)', 4: 'Hiện đúng lý do `QA-AUTOTEST TLP_34 <RUN_ID> lý do` (TLCN_123); khác / trống → Failed; ' + DONX('thanh_vien', SC3_CHAY) }, 'State transition'),
  T('TLP_35', 'chu_tri xóa TL-CD (của thanh_vien) khỏi phiên → Tài liệu cá nhân của thanh_vien còn file, trạng thái «(Không có)» — ghi nhận nghĩa',
    PRE_P.concat([PRE_CN]), TDX('TLP_35', ' · TL-CD (thanh_vien gửi, Chờ duyệt)'),
    PH('TLP_35', { truoc: [GUI_CN('TLP_35', 'TL-CD.pdf')], files: null, sau: ['Ở cửa sổ chính (`chu_tri`, trong phòng): ' + ICON_TL + ' → tab «Phiên họp»'] }),
    [CTR + MENU('TLP_35', 'TL-CD.pdf') + ' → «Xóa» → popup xác nhận → «Xóa»', TV_PANEL('TLP_35') + ' → tìm TL-CD', 'Ở cửa sổ 2: chuyển tab «Cá nhân» → tìm TL-CD, đọc cột trạng thái'],
    { 1: 'TL-CD mất khỏi panel chu_tri', 2: 'TL-CD không còn ở tab «Phiên họp» của thanh_vien; còn → Failed', 3: 'File TL-CD còn ở tab «Cá nhân» (TPTDt_136); ' + GHI('Q-HKG-162', 'trạng thái «(Không có)» nghĩa là gì, gửi lại được không') + '; ' + DONX('thanh_vien', SC3_CHAY) }, 'State transition'),
  T('TLP_36', 'CĐ1 bật «Cho phép đồng bộ» vào ND1 → mục Nội dung › ND1 ở màn chờ có khối «Tài liệu thuộc nội dung» chứa TL-DD, bấm Xem mở đúng file',
    PRE_M.concat([PRE_ND_CD]), TDX('TLP_36', ' · 2 nội dung `ND1 QA`, `ND2 QA` ngày mai · CĐ1 «Cho phép đồng bộ» Bật vào ND1 · TL-DD (chu_tri, Đã duyệt)'),
    MCB('TLP_36', { extra: ND2(), cd: [CD_DUYET('TLP_36'), DONG_BO('TLP_36')], files: ['TL-DD.pdf'] }),
    [MC_TV('TLP_36', 'Nội dung') + ' → bấm `ND1 QA`', 'Ở khối «Tài liệu thuộc nội dung» bấm «Xem» ở dòng TL-DD', 'Vế trong phòng (thanh_vien chưa vào được phòng khi phiên Công bố — Observed KS 2026-10-08 — nên dùng `chu_tri`): ' + VAO_CT('TLP_36') + ' → mở nội dung `ND1 QA` trong phòng (panel Điều hành / mục Nội dung — ghi đường thật) → đọc khối tài liệu thuộc nội dung → bấm «Xem» ở dòng TL-DD'],
    { 1: 'Có khối «Tài liệu thuộc nội dung» chứa TL-DD (NDPH_4, TLPH_41 — khối đã kiểm hiển thị ở HKG_MC_90); không có → Failed', 2: 'Trình xem mở đúng nội dung TL-DD; ' + SAN, 3: 'Khối tài liệu của ND1 trong phòng có TL-DD, «Xem» mở đúng file (NDPH_4); không có → Failed; không tìm được lối mở ND1 trong phòng → vế này Blocked, chép đường đã thử; ' + SC3 }, 'Positive'),
  T('TLP_37', 'ND2 không có tài liệu → khối «Tài liệu thuộc nội dung» của ND2 hiện trạng thái rỗng, không lỗi',
    PRE_M.concat([PRE_ND_CD]), TDX('TLP_37', ' · 2 nội dung ngày mai · CĐ1 đồng bộ vào ND1 có TL-DD (đối chứng R-59) · ND2 không có tài liệu'),
    MCB('TLP_37', { extra: ND2(), cd: [CD_DUYET('TLP_37'), DONG_BO('TLP_37')], files: ['TL-DD.pdf'] }),
    [MC_TV('TLP_37', 'Nội dung') + ' → bấm `ND1 QA` → đọc khối tài liệu', 'Bấm `ND2 QA` → đọc khối tài liệu, chép nguyên văn chữ'],
    { 1: 'ND1 có TL-DD (đối chứng)', 2: 'Khối của ND2 không có dòng tài liệu, không dòng ma, không mang TL-DD sang (NDPH_4); chữ rỗng chép nguyên văn; ' + SAN + '; ' + SC3 }, 'Boundary'),

  // ───────── UC-03 Phòng họp — tìm kiếm & lọc tài liệu phiên ─────────
  T('TLP_38', 'Panel phòng: gõ «TL1» → kết quả kèm đường dẫn «/ND1 QA/CĐ1/TL1.pdf»',
    PRE_U.concat([PRE_ND_CD]), TDX('TLP_38', ' · 2 nội dung ngày mai · CĐ1 gắn ND1 · TL1, TL2 (chu_tri)'),
    MCB('TLP_38', { extra: ND2(), cd: [CD_DUYET('TLP_38'), DONG_BO('TLP_38')], files: ['TL1.pdf', 'TL2.pdf'] }),
    [CTR + 'trước khi gõ, đọc ô tìm của panel (giá trị, placeholder — chép nguyên văn) và cây → gõ `TL1` vào ô tìm', 'Đọc dòng kết quả và đường dẫn đi kèm, chép nguyên văn'],
    { 1: 'Mặc định: ô tìm trống, cây đủ TL1, TL2 (placeholder chép nguyên văn, không chấm chữ); sau khi gõ chỉ còn TL1, TL2 ẩn', 2: 'Kết quả kèm đường dẫn dạng «/ND1 QA/' + CD('TLP_38') + '/' + FTEN('TLP_38', 'TL1.pdf') + '» (TPTDt_63–70); không có đường dẫn → Failed; định dạng khác → chép nguyên văn; ' + SC3 }, 'Positive'),
  T('TLP_39', 'Panel phòng: gõ tên chủ đề → kết quả kèm đường dẫn «/chủ đề/nhóm/tài liệu»',
    PRE_U.concat([PRE_NHOM, GO]), TDX('TLP_39', ' · nhóm ' + NHOMA('TLP_39') + ' trong CĐ1 chứa TL1'),
    MCB('TLP_39', { files: null, sau: [VAO_CT('TLP_39') + ' → ' + ICON_TL, NHOM_CT('TLP_39', NHOMA('TLP_39'), PDF('TLP_39'))] }),
    [CTR + 'gõ `CĐ1` vào ô tìm của panel', 'Đọc dòng kết quả và đường dẫn, chép nguyên văn'],
    { 2: 'Hiện ' + CD('TLP_39') + ' kèm nhóm và TL1, đường dẫn dạng «/' + CD('TLP_39') + '/NhomA/TL1» (TLCN_37); không có đường dẫn → Failed; ' + SC3 }, 'Positive'),
  T('TLP_40', 'Panel phòng: gõ tên nội dung `ND1 QA` → kết quả kèm đường dẫn «/nội dung/chủ đề/…»',
    PRE_U.concat([PRE_ND_CD]), TDX('TLP_40', ' · 2 nội dung ngày mai · CĐ1 gắn ND1 có TL1'),
    MCB('TLP_40', { extra: ND2(), cd: [CD_DUYET('TLP_40'), DONG_BO('TLP_40')] }),
    [CTR + 'gõ `ND1 QA` vào ô tìm của panel', 'Đọc kết quả và đường dẫn, chép nguyên văn'],
    { 2: 'Hiện `ND1 QA` kèm CĐ1 và TL1, đường dẫn dạng «/ND1 QA/' + CD('TLP_40') + '/…» (TLCN_38); `ND2 QA` ẩn; không có đường dẫn → Failed; ' + SC3 }, 'Positive'),
  T('TLP_41', 'Panel phòng: gõ «khongco123» → «Không có giá trị hợp lệ» (chép nguyên văn)',
    PRE_U.concat([G_TM.pre]), TD_TMG(), MCB_T,
    [CTR + 'gõ `khongco123` vào ô tìm', 'Xóa hết ô tìm'],
    { 1: 'Không còn dòng tài liệu nào; ' + GHI('Q-HKG-107', 'chữ «Không có giá trị hợp lệ»'), 2: 'Cây về đủ TL1, TL2; ' + G_TM.hoan }, 'Negative'),
  T('TLP_42', '[Spec UI cũ] chu_tri gõ «TL1» + lọc «Đã duyệt» rồi F5 → giữ từ khóa và lọc — ghi nhận',
    PRE_U.concat([PRE_CN]), TDX('TLP_42', ' · TL1, TL2 (chu_tri, Đã duyệt) · CD-A.pdf (thanh_vien gửi, Chờ duyệt)'),
    MCB('TLP_42', { truoc: [GUI_CN('TLP_42', 'CD-A.pdf')], files: ['TL1.pdf', 'TL2.pdf'] }),
    [CTR + 'gõ `TL1` vào ô tìm → bấm bộ đếm «Đã duyệt»', 'Nhấn F5 → mở lại panel Tài liệu nếu bị đóng → đọc ô tìm, bộ lọc, các dòng'],
    { 1: 'Chỉ còn TL1', 2: GHI('Q-HKG-55', 'giữ từ khóa và lọc sau F5 (spec TLCN_43, TLCN_50)') + '; lệch spec → ' + SPEC_MM + '; ' + DONX('thanh_vien') }, 'UI'),
  T('TLP_43', 'Panel phòng: gõ `%^&*()` rồi `</table>` → không lỗi, không thực thi, từ khóa hiện dạng text',
    PRE_U.concat([G_TM.pre]), TD_TMG(' · từ khóa 1 = `%^&*()` · từ khóa 2 = `</table>`'),
    G_TM.base,
    [CTR + 'gõ `%^&*()` vào ô tìm', 'Xóa ô tìm → gõ `</table>`', 'Mở DevTools → Console, đọc lỗi đỏ'],
    { 1: 'Không lỗi, không trả toàn bộ cây; chữ `%^&*()` hiện nguyên trong ô (TPTDt_13–20)', 2: 'Bố cục panel không vỡ, `</table>` hiện dạng text trong ô, không đóng / làm méo lưới (mục 20 #3)', 3: 'Không lỗi JS do từ khóa; ' + SAN + '; xóa ô tìm; ' + G_TM.hoan }, 'Negative'),
  T('TLP_44', 'Panel phòng: gõ `%` rồi `_` → không trả toàn bộ cây (ký tự đại diện SQL không được hiểu là «mọi thứ»)',
    PRE_U.concat([G_TM.pre]), TD_TMG(), G_TM.base,
    [CTR + 'gõ `%` vào ô tìm', 'Xóa ô tìm → gõ `_`'],
    { 1: 'Không ra TL1, TL2 (tên không chứa `%`); ra cả cây → Failed', 2: 'Không ra TL1, TL2 (tên không chứa `_`); ra cả cây → Failed; ' + SAN + '; xóa ô tìm; ' + G_TM.hoan }, 'Error handling'),
  T('TLP_45', 'Panel phòng: gõ «tl1» (chữ thường) / «Bao cao» (không dấu) với tên có HOA, có dấu — ghi nhận',
    PRE_U.concat([GO]), TDX('TLP_45', ' · TL1 = ' + PDF('TLP_45') + ' · ' + PDF('TLP_45', 'Báo cáo.pdf')), MCB('TLP_45', { files: ['TL1.pdf', 'Báo cáo.pdf'] }),
    [CTR + 'gõ `tl1` vào ô tìm', 'Xóa ô tìm → gõ `Bao cao` (không dấu)'],
    { 1: GHI('Q-HKG-76', 'tìm không phân biệt HOA / thường') + '; ghi ra TL1 hay không', 2: GHI('Q-HKG-76', 'tìm không dấu ra tên có dấu') + '; ghi ra «Báo cáo» hay không; ' + SC3 }, 'Positive'),
  T('TLP_46', 'Panel phòng: dán chuỗi 300 ký tự vào ô tìm → không lỗi — ghi nhận giới hạn (⚠0)',
    PRE_U.concat([G_TM.pre, '- Case cuối nhóm: dọn phiên ' + TIEU(TMG)]), TD_TMG(' · từ khóa = ' + CHUOI(300) + ' — 300 không phải ngưỡng'), G_TM.base,
    [CTR + 'dán chuỗi 300 ký tự vào ô tìm', 'Đọc `.value.length` của ô tìm (DevTools Console) và kết quả cây'],
    { 1: SAN, 2: GHI('Q-HKG-77', 'giới hạn độ dài từ khóa') + '; ghi số ký tự ô giữ lại; ' + G_TM.don(SC3) }, 'Boundary'),
  T('TLP_47', 'chu_tri: CĐ1 có đúng 1 tài liệu mỗi trạng thái Đã duyệt / Bị từ chối / Chờ duyệt → Tổng 3, mỗi lọc đúng 1 dòng, số đếm khớp',
    PRE_U.concat([PRE_CN, PRE_DUNG_DUYET]), TDX('TLP_47', ' · TL-DD (chu_tri) · TL-TC (thanh_vien gửi, chu_tri từ chối) · TL-CD (thanh_vien gửi, Chờ duyệt)'),
    MCB('TLP_47', { truoc: [GUI_CN('TLP_47', 'TL-CD.pdf'), GUI_CN('TLP_47', 'TL-TC.pdf')], files: ['TL-DD.pdf'], sau: [TU_CHOI('TLP_47', 'TL-TC.pdf')] }),
    [CTR + 'đọc bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt và mục lọc đang được chọn khi vừa mở panel', 'Bấm «Đã duyệt», đếm dòng', 'Bấm «Từ chối», đếm dòng', 'Bấm «Chờ duyệt», đếm dòng', 'Bấm «Tổng»'],
    { 1: 'Mặc định đang chọn «Tổng», cây đủ 3 dòng (ghi cách hiển thị mục đang chọn); Tổng 3 · Đã duyệt 1 · Từ chối 1 · Chờ duyệt 1 (TPTDt_82–88)', 2: 'Đúng 1 dòng TL-DD', 3: 'Đúng 1 dòng TL-TC', 4: 'Đúng 1 dòng TL-CD', 5: 'Về đủ 3 dòng; số dòng lệch số đếm → Failed; ' + DONX('thanh_vien') }, 'Business rule'),
  T('TLP_48', 'chu_tri bấm lọc «Từ chối» khi đang 0 tài liệu → «Không có tài liệu»',
    PRE_U.concat([PRE_CN]), TDX('TLP_48', ' · TL-DD (chu_tri) · TL-CD (thanh_vien gửi, Chờ duyệt) · không có tài liệu bị từ chối'),
    MCB('TLP_48', { truoc: [GUI_CN('TLP_48', 'TL-CD.pdf')], files: ['TL-DD.pdf'] }),
    [CTR + 'đọc bộ đếm', 'Bấm «Từ chối»', 'Bấm «Tổng»'],
    { 1: 'Tổng 2 · Đã duyệt 1 · Từ chối 0 · Chờ duyệt 1', 2: 'Không có dòng nào, không dòng ma; ' + GHI('Q-HKG-107', 'chữ «Không có tài liệu» (TLCN_47)'), 3: 'Về đủ 2 dòng; ' + DONX('thanh_vien') }, 'Boundary'),
  T('TLP_49', 'chu_tri lọc «Chờ duyệt» + từ khóa «TL-» → chỉ tài liệu thỏa cả hai điều kiện',
    PRE_U.concat([PRE_CN]), TDX('TLP_49', ' · TL-CD.pdf (thanh_vien, Chờ duyệt — thỏa cả hai) · KH-CD.pdf (thanh_vien, Chờ duyệt — không chứa «TL-») · TL-DD.pdf (chu_tri, Đã duyệt — không Chờ duyệt) · từ khóa `TL-` thay «TL» vì «TL» khớp cả tiền tố mã `TLP_49` trong tên mọi file'),
    MCB('TLP_49', { truoc: [GUI_CN('TLP_49', 'TL-CD.pdf'), GUI_CN('TLP_49', 'KH-CD.pdf')], files: ['TL-DD.pdf'] }),
    [CTR + 'bấm «Chờ duyệt»', 'Gõ `TL-` vào ô tìm'],
    { 1: 'Hai dòng TL-CD, KH-CD', 2: 'Chỉ còn TL-CD (TLCN_48); còn KH-CD hoặc TL-DD → Failed; ' + DONX('thanh_vien') }, 'Business rule'),
  T('TLP_50', 'thanh_vien trong phòng: có bộ đếm / bộ lọc trạng thái không — ghi nhận (spec chỉ chủ trì, thư ký, người duyệt)',
    PRE_P.concat([PRE_UI]), UI_TD, [VAO_UI],
    ['Ở cửa sổ chính (`chu_tri`, trong phòng ' + TIEU(UI) + '): đọc bộ đếm trạng thái ở panel (đối chứng R-59)', 'Ở cửa sổ 2: tìm bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt; có thì bấm «Chờ duyệt», rồi bấm lại «Tổng»'],
    { 0: 'Panel Tài liệu của thanh_vien mở', 1: 'chu_tri có bộ đếm (Observed KS 2026-10-08)', 2: GN('thanh_vien có bộ lọc trạng thái hay không (TPTDt_82: chỉ chủ trì, thư ký, người duyệt)') + '; có lọc mà lộ tài liệu Chờ duyệt của người khác → Failed; ' + KDON }, 'Permission'),

  // ───────── UC-04 Phòng họp — thêm tài liệu phiên (thiết bị / thư viện) ─────────
  T('TLP_51', 'thanh_vien trong phòng thêm TL1.pdf vào CĐ1 từ thiết bị → hiện ở CĐ1 nhãn «Chờ duyệt», đồng thời có trong Tài liệu cá nhân (tab Cá nhân)',
    PRE_P, TDX('TLP_51', ' · TL1 = ' + PDF('TLP_51') + ' (thanh_vien tải)'), PH('TLP_51', { files: null }),
    [TV_PANEL('TLP_51'), 'Ở cửa sổ 2: ở ' + CD('TLP_51') + ' bấm «Thêm hành động» / «Thêm tài liệu»; có lựa chọn «Tải lên từ thiết bị» thì chọn', 'Ở cửa sổ 2: chọn ' + PDF('TLP_51') + ' → Xác nhận', 'Ở cửa sổ 2: đọc CĐ1 trong cây', 'Ở cửa sổ 2: chuyển tab «Cá nhân» → tìm TL1'],
    { 2: 'Mở popup / hộp chọn file (TPTDt_89); không có nút thêm → Failed (TPTDt_89 cho thành viên thêm), chép nguyên văn', 4: 'TL1 ở CĐ1 nhãn «Chờ duyệt»; nhãn khác → Failed', 5: 'Tab «Cá nhân» có TL1 nhãn «Chờ duyệt» (D-03); ' + DONX('thanh_vien', SC3_CHAY) }, 'Happy path'),
  T('TLP_52', 'chu_tri thêm TL2.pdf trong phòng → «Đã duyệt» ngay; thanh_vien, ho_tro thấy TL2 ở mục Tài liệu phiên họp',
    PRE_M, TDX('TLP_52', ' · TL2 = ' + PDF('TLP_52', 'TL2.pdf') + ' (chu_tri tải)'), CTP('TLP_52'),
    [CTR + 'ở ' + CD('TLP_52') + ' bấm «Thêm hành động» / «Thêm tài liệu» → chọn ' + PDF('TLP_52', 'TL2.pdf') + ' → Xác nhận', 'Đọc nhãn TL2 trong cây', MC_TV('TLP_52', 'Tài liệu phiên họp') + ' → tìm TL2', MCX('ho_tro', 'TLP_52') + ' → tìm TL2'],
    { 2: 'TL2 nhãn «Đã duyệt» ngay, không qua Chờ duyệt (TPTDt_6, UC Quản lý tài liệu); khác → Failed', 3: 'thanh_vien thấy TL2', 4: 'ho_tro thấy TL2; không thấy → Failed; ' + SC3 }, 'Happy path'),
  T('TLP_53', 'thu_ky thêm tài liệu trong phòng → «Đã duyệt» ngay',
    PRE_P, TDX('TLP_53', ' · TK1 = ' + PDF('TLP_53', 'TK1.pdf') + ' (thu_ky tải)'), PH('TLP_53', { files: null }),
    [VAO_AS('thu_ky', 'TLP_53'), THEM_TV('TLP_53', PDF('TLP_53', 'TK1.pdf')), 'Ở cửa sổ 2: đọc nhãn TK1'],
    { 3: 'TK1 nhãn «Đã duyệt» ngay (TPTDt_7); khác → Failed; ' + DONX('thu_ky', SC3_CHAY) }, 'Business rule'),
  T('TLP_54', 'nguoi_duyet_tl (người duyệt CĐ1) thêm tài liệu trong phòng → ghi nhận trạng thái ban đầu',
    PRE_P.concat([PRE_ND, '- `nguoi_duyet_tl` được mời làm Người tham gia thứ hai để vào phòng (D-22 ngoại lệ); vẫn là người duyệt CĐ1, đồng thời là người chuẩn bị của CĐ1 (né Q-HKG-164)']),
    TDX('TLP_54', ' · CĐ1 thêm người chuẩn bị «' + ND_DUYET + '» · Người tham gia thêm «' + ND_DUYET + '» · ND-A = ' + PDF('TLP_54', 'ND-A.pdf') + ' (nguoi_duyet_tl tải)'),
    PH('TLP_54', { extra: ', Người tham gia thêm «' + ND_DUYET + '»', cd: [CD_DUYET('TLP_54', 1, { cb: [TV, ND_DUYET] })], ds: ['thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl'], files: null }),
    [VAO_AS('nguoi_duyet_tl', 'TLP_54'), THEM_TV('TLP_54', PDF('TLP_54', 'ND-A.pdf')), 'Ở cửa sổ 2: đọc nhãn ND-A'],
    { 1: 'Vào phòng được; không vào được → Blocked (Q-HKG-49)', 3: GHI('Q-HKG-136', 'trạng thái ban đầu khi chính người duyệt thêm tài liệu (TPTDt_116)') + '; ' + DONX('nguoi_duyet_tl', SC3_CHAY) }, 'Business rule'),
  T('TLP_55', 'ho_tro thêm tài liệu phiên trong phòng → ghi nhận có nút / được lưu / bị chặn',
    PRE_P, TDX('TLP_55', ' · HT-A = ' + PDF('TLP_55', 'HT-A.pdf') + ' (ho_tro thử tải)'), PH('TLP_55', { files: null }),
    [VAO_AS('ho_tro', 'TLP_55'), 'Ở cửa sổ 2: tìm nút «Thêm hành động» / «Thêm tài liệu» ở CĐ1', 'Ở cửa sổ 2: có nút thì chọn ' + PDF('TLP_55', 'HT-A.pdf') + ' → Xác nhận → đọc cây'],
    { 2: GHI('Q-HKG-158', 'người hỗ trợ có nút thêm tài liệu không (README §2 ↔ TPTDt_117)'), 3: GHI('Q-HKG-158', 'tài liệu ho_tro thêm được lưu / bị chặn, nhãn trạng thái') + '; ' + DONX('ho_tro', SC3_CHAY) }, 'Permission'),
  T('TLP_56', 'thanh_vien không thuộc «Cá nhân/đơn vị chuẩn bị» của CĐ1 thêm tài liệu vào CĐ1 → ghi nhận được hay bị chặn',
    PRE_P, TD('TLP_56', ' · ' + CD('TLP_56') + ' (Tự động duyệt Tắt, Người duyệt chủ đề «' + ND_DUYET + '», Cá nhân/đơn vị chuẩn bị «' + HT + '» — không có thanh_vien) · TV-A = ' + PDF('TLP_56', 'TV-A.pdf')),
    PH('TLP_56', { cd: [CD_DUYET('TLP_56', 1, { cb: HT })], files: null }),
    [TV_PANEL('TLP_56'), 'Ở cửa sổ 2: tìm nút thêm ở CĐ1; có thì chọn ' + PDF('TLP_56', 'TV-A.pdf') + ' → Xác nhận', 'Ở cửa sổ 2: đọc cây CĐ1'],
    { 2: GHI('Q-HKG-164', 'thành viên không là người chuẩn bị có thêm được vào chủ đề không (TPTDt_1 ↔ TLPH_4)'), 3: 'Ghi TV-A có ở CĐ1 không và nhãn; ' + DONX('thanh_vien', SC3_CHAY) }, 'Business rule'),
  T('TLP_57', 'CĐ1 bật «Tự động duyệt», thanh_vien thêm tài liệu trong phòng → ghi nhận «Đã duyệt» hay «Chờ duyệt»',
    PRE_P, TD('TLP_57', ' · ' + CD('TLP_57') + ' (Tự động duyệt Bật — mặc định, Cá nhân/đơn vị chuẩn bị «' + TV + '») · TV-A = ' + PDF('TLP_57', 'TV-A.pdf')),
    PH('TLP_57', { cd: [CD_TD('TLP_57')], files: null }),
    [TV_PANEL('TLP_57'), THEM_TV('TLP_57', PDF('TLP_57', 'TV-A.pdf')), 'Ở cửa sổ 2: đọc nhãn TV-A'],
    { 3: GHI('Q-HKG-136', 'trạng thái ban đầu khi chủ đề bật Tự động duyệt (TLPH_47 ↔ TPTDt_89)') + '; ' + DONX('thanh_vien', SC3_CHAY) }, 'Business rule'),
  T('TLP_58', 'Không còn công tắc «Chuẩn bị tài liệu sau khi công bố» — phiên đã Công bố → thanh_vien thêm được tài liệu (Tài liệu cá nhân ở màn chờ)',
    PRE_M.concat([PRE_CN]), TDX('TLP_58', ' · không còn công tắc (D-85 · D-92) · TV-A = ' + PDF('TLP_58', 'TV-A.pdf')),
    MCB('TLP_58', { extra: '', files: null }),
    [GUI_CN('TLP_58', 'TV-A.pdf'), VAO_CT('TLP_58') + ' → ' + ICON_TL + ' → tìm TV-A'],
    { 1: 'Thêm được, TV-A nhãn «Chờ duyệt»; bị chặn → Failed, chép nguyên văn', 2: 'chu_tri thấy TV-A nhãn «Chờ duyệt»; ' + DONX('thanh_vien') }, 'Business rule'),
  T('TLP_59', 'thanh_vien: Thêm tài liệu → «Chọn từ thư viện tài liệu» → chọn TV.pdf đã có trong Thư viện cá nhân → hiện ở CĐ1 «Chờ duyệt»',
    PRE_P.concat([PRE_LIB]), TDX('TLP_59', ' · TV = ' + PDF('TLP_59', 'TV.pdf') + ' tải trước vào Thư viện cá nhân của thanh_vien'),
    PH('TLP_59', { files: null, truoc: ['Đăng xuất, đăng nhập `thanh_vien` → «Thư viện tài liệu» → Thư viện cá nhân › Thư mục gốc → tải lên ' + PDF('TLP_59', 'TV.pdf') + ' → file hiện trong Thư mục gốc'] }),
    [TV_PANEL('TLP_59'), 'Ở cửa sổ 2: ở CĐ1 bấm «Thêm hành động» / «Thêm tài liệu» → «Chọn từ thư viện tài liệu» (Observed ở form; spec «Chọn tài liệu từ thư viện»)', 'Ở cửa sổ 2: chọn ' + FTEN('TLP_59', 'TV.pdf') + ' → Xác nhận', 'Ở cửa sổ 2: đọc CĐ1'],
    { 2: 'Mở hộp chọn thư viện, có TV.pdf (TPTDt_103–114)', 4: 'TV.pdf ở CĐ1 nhãn «Chờ duyệt»; khác → Failed; ' + TVX_CHAY() }, 'Positive'),
  T('TLP_60', 'Tài khoản không có quyền Thư viện tài liệu → popup thêm tài liệu trong phòng không có «Chọn từ thư viện tài liệu»',
    PRE_P.concat([PRE_Q01('tài khoản thành phần phiên bị tắt quyền «Thư viện tài liệu»')]), TDX('TLP_60', ' · Người tham gia thêm tài khoản không có quyền Thư viện (alias chờ Q-HKG-01)'),
    PH('TLP_60', { extra: ', Người tham gia thêm tài khoản không có quyền Thư viện (alias chờ Q-HKG-01)', files: null }),
    [TV_PANEL('TLP_60') + ' → ở CĐ1 mở popup thêm tài liệu → đọc các lựa chọn → Hủy', 'Đóng cửa sổ 2; ở cửa sổ 3 đăng nhập tài khoản không quyền Thư viện → vào phòng → ' + ICON_TL + ' → ở CĐ1 mở popup thêm tài liệu → đọc các lựa chọn'],
    { 1: 'thanh_vien có «Chọn từ thư viện tài liệu» (đối chứng)', 2: 'Không có lựa chọn thư viện (TPTDt_11–12, TLCN_4–5); có → Failed. Chưa có tài khoản → vế này Blocked (Q-HKG-01); ' + SC3_CHAY }, 'Permission'),
  T('TLP_61', 'Kéo-thả file `valid/` DOCX vào vùng tải lên → nhận như chọn file',
    PRE_U, TDX('TLP_61', ' · ' + PDF('TLP_61', 'TL1.docx', 'valid/valid_docx_50KB.docx')), CTP('TLP_61'),
    [CTR + 'ở CĐ1 mở popup thêm tài liệu', 'Kéo file ' + FTEN('TLP_61', 'TL1.docx') + ' từ Explorer thả vào vùng «Kéo file vào đây…»', 'Bấm «Xác nhận» → đọc cây CĐ1'],
    { 2: 'File hiện trong khối chờ xác nhận như khi chọn bằng hộp thoại (TLCN_52)', 3: 'TL1.docx ở CĐ1 nhãn «Đã duyệt»; ' + SC3 }, 'Positive'),
  T('TLP_62', 'Mở cửa sổ chọn file → Cancel → không thêm gì; đóng popup bằng X → không thêm',
    PRE_U, TDX('TLP_62', ' · không chọn file'), CTP('TLP_62'),
    [CTR + 'ở CĐ1 mở popup thêm tài liệu → đọc trạng thái mặc định của popup (khối «File chờ xác nhận», nút «Xác nhận» mờ / bấm được — chép nguyên văn) → bấm vùng chọn file → ở hộp thoại hệ điều hành bấm Cancel', 'Bấm X của popup', 'Đọc cây CĐ1 và bộ đếm Tổng'],
    { 1: 'Mặc định: chưa có file chờ xác nhận (ghi trạng thái nút «Xác nhận»); sau Cancel popup còn mở, không có file chờ xác nhận, không lỗi (TLCN_56)', 2: 'Popup đóng', 3: 'CĐ1 không có tài liệu, Tổng 0; ' + SC3 }, 'Negative'),
  T('TLP_63', 'F5 khi đang tải file 40MB → file không được thêm vào CĐ1',
    PRE_U, TDX('TLP_63', ' · file 40MB = bản sao ' + FX('valid/valid_pdf_10MB.pdf') + ' ghép thêm byte đệm cuối file tới đúng 41.943.040 byte (40×1024², sinh lúc chạy — dữ liệu thăm dò K-02), đổi tên ' + FTEN('TLP_63', 'TL40MB.pdf')),
    CTP('TLP_63'),
    [CTR + 'ở CĐ1 mở popup thêm tài liệu → chọn ' + FTEN('TLP_63', 'TL40MB.pdf') + ' → Xác nhận', 'Khi thanh tiến trình còn chạy (DevTools → Network: request tải lên chưa xong), nhấn F5', 'Mở lại panel Tài liệu → đọc CĐ1, bộ đếm'],
    { 2: 'Trang tải lại, không 5xx. Request tải lên đã trả 2xx trước lúc F5 (mạng nhanh, xem Network) → case Blocked, không chấm bước sau (chưa tạo được tình huống «F5 khi đang tải»)', 3: 'CĐ1 không có TL40MB, Tổng không tăng (TLCN_55); có file hỏng / dở dang → Failed; ' + SC3 }, 'Error handling'),
  T('TLP_64', 'Chọn 3 file (pdf, docx, xlsx) một lần → đủ 3 dòng ở CĐ1, hiện lần lượt',
    PRE_U, TDX('TLP_64', ' · ' + PDF('TLP_64') + ' · ' + PDF('TLP_64', 'TL2.docx', 'valid/valid_docx_50KB.docx') + ' · ' + PDF('TLP_64', 'TL3.xlsx', 'valid/valid_xlsx_50KB.xlsx')), CTP('TLP_64'),
    [CTR + 'ở CĐ1 mở popup thêm tài liệu → chọn cùng lúc 3 file TL1.pdf, TL2.docx, TL3.xlsx (Ctrl+click)', 'Bấm «Xác nhận» → đọc CĐ1'],
    { 1: 'Khối chờ xác nhận có đủ 3 file (TLCN_53)', 2: 'Đủ 3 dòng ở CĐ1, đúng tên + đuôi; thiếu → Failed; ' + SC3 }, 'Positive'),
  T('TLP_65', 'Chọn 50 file một lần → ghi nhận lên đủ 50, không treo (⚠0 — spec «không giới hạn», 50 là số spec đã thử, không phải ngưỡng)',
    PRE_U, TDX('TLP_65', ' · 50 bản sao ' + FX('valid/valid_pdf_1KB.pdf') + ' đổi tên `QA-AUTOTEST TLP_65 <RUN_ID> F01.pdf` … `… F50.pdf`'), CTP('TLP_65'),
    [CTR + 'ở CĐ1 mở popup thêm tài liệu → chọn cùng lúc 50 file F01…F50 (ghi giờ bấm)', 'Bấm «Xác nhận» → chờ xong → đếm dòng CĐ1, đọc bộ đếm Tổng (ghi giờ xong)'],
    { 1: SAN, 2: GHI('Q-HKG-130', 'số file tối đa mỗi lần chọn') + '; ghi số dòng lên được, thời gian, có treo không; ' + SC3 }, 'Boundary'),
  T('TLP_66', 'Kéo-thả 3 file + 1 thư mục cùng lúc → thư mục bị loại, 3 file lên',
    PRE_U, TDX('TLP_66', ' · 3 file như HKG_TLP_64 (pdf, docx, xlsx đổi tên theo mã TLP_66) · thư mục `QA-AUTOTEST TLP_66 <RUN_ID> TM` chứa 1 bản sao ' + FX('valid/valid_pdf_1KB.pdf')), CTP('TLP_66'),
    [CTR + 'ở CĐ1 mở popup thêm tài liệu → chọn trong Explorer 3 file + thư mục TM, kéo thả cùng lúc vào vùng tải lên', 'Bấm «Xác nhận» → đọc CĐ1'],
    { 1: 'Khối chờ xác nhận có 3 file, không có thư mục (TLCN_63); ' + SAN, 2: 'CĐ1 có đúng 3 dòng; có dòng thư mục / file trong thư mục → Failed; ' + SC3 }, 'Negative'),
  T('TLP_67', 'Tải file trùng tên với tài liệu đã có trong CĐ1 → hệ tự đổi «<tên>_(1)»',
    PRE_U, TD_TL('TLP_67', ' · lần 2 chọn lại đúng file TL1'), MCB('TLP_67'),
    [CTR + 'ở CĐ1 mở popup thêm tài liệu → chọn lại ' + FTEN('TLP_67', 'TL1.pdf') + ' → Xác nhận', 'Đọc các dòng CĐ1'],
    { 2: 'Có 2 dòng: tên cũ và «' + FTEN('TLP_67', 'TL1').slice(0, -1) + '_(1).pdf`» (TLCN_61); ghi đè hoặc báo lỗi → Failed, chép nguyên văn; ' + SC3 }, 'Business rule'),
  T('TLP_68', 'Định dạng văn phòng `.doc` `.docx` `.xls` `.xlsx` `.ppt` `.pptx` → nhận cả 6, mở và tải lại được',
    PRE_U, TDX('TLP_68', ' · bản sao `valid/valid_doc_50KB.doc`, `valid_docx_50KB.docx`, `valid_xls_50KB.xls`, `valid_xlsx_50KB.xlsx`, `valid_ppt_50KB.ppt`, `valid_pptx_50KB.pptx` trong ' + FX('valid/') + ' đổi tên `QA-AUTOTEST TLP_68 <RUN_ID> VP.<đuôi>`'), CTP('TLP_68'),
    [CTR + 'ở CĐ1 mở popup thêm tài liệu → chọn cùng lúc 6 file VP.* → Xác nhận', 'Đọc CĐ1', 'Ở từng dòng bấm «Xem» rồi đóng', 'Ở từng dòng bấm «Tải xuống»; ' + HASH],
    { 2: 'Đủ 6 dòng đúng đuôi (TLCN_57); thiếu đuôi nào → Failed, ghi đuôi', 3: 'Mỗi file mở được, không 5xx (ppt / pptx không xem trước được → chỉ ghi, chấm ở HKG_TLP_112)', 4: 'Tên + đuôi đúng, SHA-256 khớp; ' + SC3 }, 'Positive'),
  T('TLP_69', 'Định dạng `.txt` và ảnh `.jpg` `.jpeg` `.png` `.webp` → nhận',
    PRE_U.concat(['- `.webp` chưa có trong ' + FX('') + ' (TEST_DATA_MANIFEST.csv): sinh lúc chạy từ `valid/valid_png_500KB.png` (vd `cwebp`); không sinh được → vế `.webp` Blocked']),
    TDX('TLP_69', ' · bản sao `valid/valid_txt_1KB.txt`, `valid_jpg_500KB.jpg`, `valid_jpeg_500KB.jpeg`, `valid_png_500KB.png` + file `.webp` sinh lúc chạy, đổi tên `QA-AUTOTEST TLP_69 <RUN_ID> AN.<đuôi>`'), CTP('TLP_69'),
    [CTR + 'ở CĐ1 mở popup thêm tài liệu → chọn cùng lúc 5 file AN.txt, AN.jpg, AN.jpeg, AN.png, AN.webp → Xác nhận', 'Đọc CĐ1'],
    { 2: 'Đủ 5 dòng đúng đuôi (TLCN_57); đuôi nào bị chặn → Failed, ghi đuôi và chữ báo; ' + SC3 }, 'Positive'),
  T('TLP_70', 'Định dạng media `.mp3` `.mp4` `.mov` → nhận',
    PRE_U.concat(['- `.mp3` `.mp4` `.mov` chưa có trong ' + FX('') + ': sinh lúc chạy (vd `ffmpeg -f lavfi -i sine=duration=3` cho mp3; `-f lavfi -i testsrc=duration=3` cho mp4 / mov); không sinh được → đuôi đó Blocked']),
    TDX('TLP_70', ' · 3 file media 3 giây sinh lúc chạy, tên `QA-AUTOTEST TLP_70 <RUN_ID> MD.mp3` / `MD.mp4` / `MD.mov`'), CTP('TLP_70'),
    [CTR + 'ở CĐ1 mở popup thêm tài liệu → chọn cùng lúc MD.mp3, MD.mp4, MD.mov → Xác nhận', 'Đọc CĐ1'],
    { 2: 'Đủ 3 dòng đúng đuôi (TLCN_57); đuôi nào bị chặn → Failed, ghi đuôi; ' + SC3 }, 'Positive'),
];

Object.defineProperty(list, 'H', { value: H });
module.exports = list;
