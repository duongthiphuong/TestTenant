// Sheet «Ghi chú & Tài liệu cá nhân» — HKG_GCN_01…57 (UC-01…04) · blueprint wave 4 §6 (QA duyệt sinh 2026-10-08)
// Màn chờ: phiên Công bố (CB + PRE_CB). Trong phòng phía thanh_vien: phiên Đang diễn ra (CHAY_XN + PRE_THAMGIA) — Observed KS 2026-10-08:
// thanh_vien không vào phòng khi phiên Công bố; Bắt đầu vướng L-02 → Blocked, không Failed.
// Tài liệu cá nhân trong phòng = panel Tài liệu › tab «Cá nhân» (Observed ở chu_tri; thanh_vien chưa quan sát — Q-HKG-165).
// Tài liệu cá nhân / thư viện không mất theo phiên → dọn riêng (§1). Helper dùng chung với gcn-b.js qua thuộc tính ẩn `H`.
const W = require('./_w4');
const {
  k, P, PRE_CB, PRE_BD, TIEU, CB, CB_NAY, CHAY_XN, XN_TRUOC, BATDAU, THE, MC, QT, PRE_L01_DUNG, DUYET_TB, TUCHOI_TB, PRE_THAMGIA, VAO_TV, MC_TV,
  ICON_TL, ICON_GC, DON_TV, SC4_TV, SC3, SC3_CHAY, GN, GHI, SAN, LANE_SEC, FX_PRE, GO, FTEN, FX_DOI, CD, MO_SUA, THEM_CD,
  TAT_TDD, CHON, LUU, SPEC_MM, XSS, CHUOI, TD_MOI, TAOP, GUIDUYET, CONGBO, TL_CT, PRE_TLCT,
} = W;

// ───── Dựng phiên + chủ đề có người duyệt (Tự động duyệt Tắt) ─────
const TV_TEN = 'QA-AUTOTEST Thành viên';
const HT_TEN = 'QA-AUTOTEST Hỗ trợ';
const CD_CN = (ma, hau = '', cbi = [TV_TEN], n = 1) => 'Ở `admin_A`: ' + MO_SUA(ma, hau) + ' → ' + THEM_CD(CD(ma, n)) + ' → ' + TAT_TDD + ' → ' +
  CHON('Người duyệt tài liệu của chủ đề', 'QA-AUTOTEST Chủ trì') + ' → ' + cbi.map((t) => CHON('Cá nhân/ Đơn vị chuẩn bị', t)).join(' → ') + ' → ' + LUU;
// Chủ đề mặc định (Tự động duyệt Bật) cho tài liệu phiên do chu_tri tải
const CD_TL = (ma) => 'Ở `admin_A`: ' + MO_SUA(ma) + ' → ' + THEM_CD(CD(ma)) + ' → ' + LUU;
const CBT = (ma, cbi) => CB(ma).concat([CD_CN(ma, '', cbi)]);
const MCT = (ma, cbi) => CBT(ma, cbi).concat([MC_TV(ma, 'Tài liệu cá nhân')]);
const CXT = (ma, cbi) => CB_NAY(ma).concat([CD_CN(ma, '', cbi), XN_TRUOC(ma), BATDAU(ma)]);
const MO_CNP = 'Ở cửa sổ 2 (`thanh_vien`): ' + ICON_TL + ' → bấm tab «Cá nhân»';
const CXTP = (ma, cbi) => CXT(ma, cbi).concat([VAO_TV(ma), MO_CNP]);
const CS3 = 'cửa sổ 3 (profile trình duyệt khác — hai cửa sổ ẩn danh cùng profile dùng chung cookie)';
const VAO_AL = (alias, ma, cs, hau = '') => 'Ở ' + cs + ' đăng nhập `' + alias + '` → ' + THE(ma, hau) + ' → «Tham gia phiên họp» (URL có `&join=1`)';
const GCS = (ma) => CHAY_XN(ma).concat([VAO_TV(ma), 'Ở cửa sổ 2 (`thanh_vien`): ' + ICON_GC]);

// ───── File (D-03) ─────
const F = {
  pdf: (ma, t = 'CN1.pdf') => FX_DOI(ma, 'valid/valid_pdf_1MB.pdf', t),
  pdfn: (ma, t) => FX_DOI(ma, 'valid/valid_pdf_100KB.pdf', t),
  docx: (ma, t = 'CN2.docx') => FX_DOI(ma, 'valid/valid_docx_50KB.docx', t),
  png: (ma, t) => FX_DOI(ma, 'valid/valid_png_500KB.png', t),
};
const T = (ma, t) => FTEN(ma, t);
const TL1 = (ma) => FX_DOI(ma, 'valid/valid_pdf_2trang.pdf', 'TL1.pdf') + ' (PDF 2 trang: trang 1 ghi «Trang 1», trang 2 ghi «Trang 2» — manifest UP-VAL-17)';

// ───── Thao tác Tài liệu cá nhân ─────
const UPM = (ma, file, n = 1) => 'Ở hàng chủ đề ' + CD(ma, n) + ' bấm «…» (Thêm hành động) → «Thêm tài liệu» → chọn từ thiết bị ' + file + ' → «Xác nhận» (popup ở màn chờ chưa quan sát — nhãn khác thì làm theo nhãn thật, chép vào evidence)';
const UPP = (ma, file, n = 1) => 'Ở cửa sổ 2 (`thanh_vien`), tab «Cá nhân», chủ đề ' + CD(ma, n) + ': bấm «Thêm hành động» → «Thêm tài liệu» → chọn từ thiết bị ' + file + ' → «Xác nhận»';
const GDM = (ma, t) => 'Ở dòng ' + T(ma, t) + ' bấm «Gửi Duyệt» (icon trên dòng hoặc trong «…» của dòng — ghi đường bấm thật)';
const GDP = (ma, t) => 'Ở cửa sổ 2 (`thanh_vien`), tab «Cá nhân»: bấm chọn dòng ' + T(ma, t) + ' → bấm «Gửi duyệt»';
// Màn chờ: một cửa sổ, đổi tài khoản sang chu_tri. Trong phòng: chu_tri đang ở cửa sổ 1 — mở tab mới, không đăng xuất
const QT1 = (ma) => 'Ở cửa sổ 1 (`chu_tri`, đang trong phòng — không đăng xuất, mở tab mới): ' + QT(ma).replace('Đăng xuất, đăng nhập `chu_tri` → ', '');
const DUYET = (ma, t) => QT(ma) + ' → ' + DUYET_TB(T(ma, t));
const TUCHOI = (ma, t, ly) => QT(ma) + ' → ' + TUCHOI_TB(T(ma, t), '`' + ly + '`');
const DUYET_P = (ma, t) => QT1(ma) + ' → ' + DUYET_TB(T(ma, t));
const TUCHOI_P = (ma, t, ly) => QT1(ma) + ' → ' + TUCHOI_TB(T(ma, t), '`' + ly + '`');
const LAI_MC = (ma) => MC_TV(ma, 'Tài liệu cá nhân');
const LAI_P = 'Ở cửa sổ 2 (`thanh_vien`): đóng rồi mở lại panel Tài liệu → tab «Cá nhân» (chưa đổi thì F5 rồi mở lại)';
const SUA_P = (ma, t) => 'Ở cửa sổ 2 (`thanh_vien`), tab «Cá nhân»: ở dòng ' + T(ma, t) + ' bấm «Sửa» → popup sửa tài liệu mở';
const NHOM_P = (ma, n = 1) => 'Ở cửa sổ 2 (`thanh_vien`), tab «Cá nhân», chủ đề ' + CD(ma, n) + ': chép tên các nhóm đang có → bấm «Thêm hành động» → «Thêm nhóm tài liệu» → ghi tên thật của nhóm vừa sinh vào evidence (nhóm không mang tiền tố — chỉ dọn đúng tên này)';
const DOI_TEN = (ma, t) => 'Ở dòng ' + T(ma, t) + ' bấm «Đổi tên» (icon bút / trong «…» — ghi đường bấm thật) → ô tên chuyển sang sửa trực tiếp';
const LY = (ma, t = 'lý do') => 'QA-AUTOTEST ' + ma + ' <RUN_ID> ' + t;
const NET = 'Mở DevTools → Network, tick «Preserve log» (R-17)';
const DEM = 'đếm độ dài trong DevTools Console (`$0.value.length` với ô đang chọn)';

// ───── Tiên quyết ─────
const PRE_CD = '- `admin_A` sửa được tab Tài liệu của phiên Công bố và chủ đề còn sau Lưu (Observed KS 2026-10-08). Chủ đề không lưu được, hoặc `thanh_vien` không thấy hàng chủ đề ở «Tài liệu cá nhân» → case Blocked, không Failed';
const PRE_165 = '- Tài liệu cá nhân trong phòng mở bằng panel Tài liệu › tab «Cá nhân» (Observed ở `chu_tri`, KS 2026-10-08). `thanh_vien` không có tab «Cá nhân» → phần trong phòng Blocked, gắn Q-HKG-165, không Failed';
const PRE_MC = P.concat([PRE_CB, FX_PRE, PRE_CD, GO]);
const PRE_P = P.concat([PRE_CB, PRE_BD, PRE_THAMGIA, FX_PRE, PRE_CD, PRE_165, GO]);
const PRE_DD = [PRE_L01_DUNG];
const PRE_UI = '- Dùng chung phiên `QA-AUTOTEST GCN_UI <RUN_ID>` với HKG_GCN_01, HKG_GCN_05 (case chỉ soi giao diện — R-34, R-69). Chạy 01 → 05: HKG_GCN_01 làm bước 1–6; HKG_GCN_05 thấy phiên và CN1 đã có thì bỏ qua bước 1–6. HKG_GCN_01 hoãn dọn, HKG_GCN_05 dọn. Chạy lẻ một case → tự làm bước 1–6 và tự dọn (<MÃ> = GCN_UI)';
const PRE_UIP = '- Dùng chung phiên `QA-AUTOTEST GCN_UIP <RUN_ID>` với HKG_GCN_02, HKG_GCN_67 (case chỉ soi giao diện — R-34, R-69). Chạy HKG_GCN_67 liền sau HKG_GCN_02 (phiên chỉ dài 2 giờ): HKG_GCN_02 làm bước 1–8; HKG_GCN_67 thấy phiên Đang diễn ra và `thanh_vien` đã trong phòng thì bỏ qua bước 1–8; phiên đã quá Giờ kết thúc hoặc không còn Đang diễn ra → HKG_GCN_67 tự làm bước 1–8 (Jordan W4 #105). HKG_GCN_02 hoãn dọn, HKG_GCN_67 dọn. Chạy lẻ một case → tự làm bước 1–8 và tự dọn (<MÃ> = GCN_UIP)';
// Nhóm dùng chung phiên cho case trong phòng (Jordan W4 #104, R-34, R-69): case đầu dựng, mỗi case dọn dữ liệu của mình, case cuối dọn phiên
const NHOM_PHIEN = (nhom, ds, n) => '- Dùng chung phiên `QA-AUTOTEST ' + nhom + ' <RUN_ID>` với ' + ds.map((id) => 'HKG_' + id).join(', ') + ' (R-34, R-69). Chạy đúng thứ tự trên, liền nhau: HKG_' + ds[0] + ' làm bước 1–' + n +
  '; case sau thấy phiên Đang diễn ra và `thanh_vien` còn trong phòng thì bỏ qua bước 1–' + n + ' (phiên đã quá Giờ kết thúc hoặc không còn Đang diễn ra → tự làm lại bước 1–' + n + '). Dữ liệu của từng case mang mã của case (vd ' + ds[1] + '), phiên mang mã ' + nhom +
  '. Mỗi case dọn dữ liệu của mình; chỉ HKG_' + ds[ds.length - 1] + ' dọn phiên. Chạy lẻ một case → tự làm bước 1–' + n + ' và tự dọn cả phiên (<MÃ> của phiên = ' + nhom + ')';
const DS_TEN = ['GCN_22', 'GCN_23', 'GCN_24', 'GCN_25', 'GCN_26', 'GCN_27', 'GCN_28', 'GCN_29', 'GCN_30', 'GCN_31', 'GCN_32', 'GCN_33'];
const PRE_TEN = NHOM_PHIEN('GCN_TEN', DS_TEN, 9);
const CHU_KHAC = 'chữ khác thì chép nguyên văn vào evidence, chấm theo hành vi (R-20)';

// ───── Test Data ─────
const TDC = (ma, them = '') => TD_MOI + ' · Phiên ' + TIEU(ma) + ' (Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro) · Chủ đề ' + CD(ma) + ' (Tự động duyệt Tắt, người duyệt chu_tri, chuẩn bị thanh_vien)' + them;
const TDG = (ma, them = '') => TD_MOI + ' · Phiên ' + TIEU(ma) + ' Đang diễn ra (Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro)' + them;

// ───── Dọn (D-01, D-02) ─────
const XOA_CN = (ai = '`thanh_vien`') => 'xóa mọi tài liệu / nhóm «QA-AUTOTEST <MÃ> <RUN_ID>…» của ' + ai + ' (Chờ duyệt / Đã duyệt không có nút Xóa thì Hủy Duyệt / Thu hồi trước) → đọc lại danh sách → 0 dòng «QA-AUTOTEST <MÃ> <RUN_ID>…»; vẫn còn → CLEANUP_FAILED, ghi tên, KHÔNG xóa phiên trước khi báo QA (D-02)';
const KY_DON = 'Tài liệu cá nhân, Thư viện cá nhân và danh sách phiên tìm «QA-AUTOTEST <MÃ> <RUN_ID>» đều 0 dòng (D-01, D-02); tài liệu cá nhân còn → CLEANUP_FAILED + cảnh báo môi trường, phiên giữ lại cho tới khi QA xử lý';
const DON_MC = {
  b: 'Dọn — tài liệu cá nhân không mất theo phiên (§1): đăng xuất, đăng nhập `thanh_vien` → thẻ phiên «QA-AUTOTEST <MÃ> <RUN_ID>» → «Tài liệu cá nhân» → ' + XOA_CN() + '. ' + SC4_TV(),
  k: KY_DON,
};
const DON_P = {
  b: 'Dọn — tài liệu cá nhân không mất theo phiên (§1): ở cửa sổ 2 (`thanh_vien`) panel Tài liệu › tab «Cá nhân» (không còn trong phòng thì màn chờ «Tài liệu cá nhân») → ' + XOA_CN() + '. ' + DON_TV() + '. ' + SC3_CHAY,
  k: KY_DON,
};
const GC_XOA = (ds) => 'lần lượt ở cửa sổ của ' + ds + ' trong phòng: panel Ghi chú → xóa tay mọi ghi chú «QA-AUTOTEST <MÃ> <RUN_ID>…» → gõ «QA-AUTOTEST <MÃ> <RUN_ID>» vào ô tìm ghi chú → 0 ghi chú; còn → CLEANUP_FAILED, KHÔNG kết thúc / xóa phiên trước khi báo QA';
const GC_SAU = 'Ghi chú phải về 0 kết quả trong phòng TRƯỚC khi kết thúc phiên. Phần ngoài phòng chưa có nơi đọc lại (Q-HKG-157) → ghi CLEANUP_UNVERIFIED gắn Q-HKG-157, không coi là đã sạch';
const KY_GC = 'Trước khi kết thúc phiên: ô tìm ghi chú trong phòng ra 0 ghi chú «QA-AUTOTEST <MÃ> <RUN_ID>…»; danh sách phiên tìm «QA-AUTOTEST <MÃ> <RUN_ID>» 0 dòng (D-01, D-02); còn → CLEANUP_FAILED + cảnh báo môi trường. Phần ngoài phòng: CLEANUP_UNVERIFIED (Q-HKG-157)';
const DON_GC = (ds = '`thanh_vien`') => ({ b: 'Dọn — ghi chú cá nhân (§1): ' + GC_XOA(ds) + '. ' + GC_SAU + '. ' + SC3_CHAY, k: KY_GC });
const DON_PG = (ds = '`thanh_vien`') => ({
  b: 'Dọn — tài liệu cá nhân và ghi chú (§1): ở cửa sổ 2 (`thanh_vien`) panel Tài liệu › tab «Cá nhân» → ' + XOA_CN() + '; ' + GC_XOA(ds) + '. ' + GC_SAU + '. ' + DON_TV() + '. ' + SC3_CHAY,
  k: KY_DON + '; ' + KY_GC,
});
// Tài liệu Đã duyệt: thu hồi cần chu_tri / thu_ky đồng ý (TLCN_117) — XOA_CN không tự làm được (Jordan W4 #93)
const DD = (don) => ({
  b: 'Trước khi dọn: tài liệu cá nhân còn «Đã duyệt» → bấm «Thu hồi» / «Hủy Duyệt» → ở `chu_tri` «Đồng ý» yêu cầu thu hồi (nơi thấy ghi ở HKG_GCN_50) → tài liệu về chưa gửi → xóa; không có đường đồng ý hoặc vẫn «Đã duyệt» → CLEANUP_FAILED gắn Q-HKG-160, KHÔNG xóa phiên trước khi báo QA. ' + don.b,
  k: don.k + '; không còn tài liệu «Đã duyệt» mang «QA-AUTOTEST <MÃ> <RUN_ID>» ở Tài liệu cá nhân',
});
// Phía ho_tro: tài liệu cá nhân và Thư viện cá nhân của ho_tro cũng không mất theo phiên
const DON_HT = (don) => ({ b: 'Dọn thêm phía `ho_tro`: đăng nhập `ho_tro` → «Tài liệu cá nhân» của phiên → ' + XOA_CN('`ho_tro`') + '; ' + DON_TV('ho_tro') + '. ' + don.b, k: don.k + '; Tài liệu cá nhân và Thư viện cá nhân của ho_tro cũng 0 dòng' });
const HOAN = (nhom, sau, don) => ({
  b: 'Sau case: hoãn dọn — phiên `QA-AUTOTEST ' + nhom + ' <RUN_ID>` dùng tiếp cho ' + sau + ' (R-34, R-69). Chạy lẻ case này → dọn ngay (<MÃ> = ' + nhom + '): ' + don.b,
  k: 'Phiên nhóm còn nguyên cho ' + sau + '. Chạy lẻ: ' + don.k,
});
// Nhóm tự đặt tên trong phòng không mang tiền tố → chỉ xóa đúng tên đã ghi lúc tạo (Jordan W4 #102)
const NHOM_MOI = (don) => ({ b: 'Xóa đúng các nhóm có tên thật đã ghi vào evidence ở bước tạo nhóm (không xóa nhóm «Nhóm tài liệu mới…» nào khác — có thể của người khác) → đọc lại tab «Cá nhân» → không còn nhóm đó. ' + don.b, k: don.k + '; không còn nhóm do case tạo (đối chiếu tên đã ghi)' });
// Case giữa nhóm dùng chung phiên: dọn dữ liệu của case, hoãn dọn phiên (Jordan W4 #104)
const GIUA = (nhom, sau, b, k, donPhien) => ({
  b: 'Dọn dữ liệu của case (<MÃ> = mã case): ' + b + '. Hoãn dọn phiên `QA-AUTOTEST ' + nhom + ' <RUN_ID>` cho ' + sau + ' (R-34, R-69). Chạy lẻ case này → dọn luôn phiên (<MÃ> của phiên = ' + nhom + '): ' + donPhien,
  k: k + '. Phiên nhóm còn cho ' + sau + '; chạy lẻ: danh sách phiên tìm «QA-AUTOTEST ' + nhom + ' <RUN_ID>» 0 dòng',
});
const CUOI = (nhom, don) => ({ b: 'Case cuối nhóm ' + nhom + ' — dọn dữ liệu của case và cả phiên (<MÃ> của dữ liệu = mã case, <MÃ> của phiên = ' + nhom + '; trước đó tìm «QA-AUTOTEST GCN_» trong phòng, case trước còn sót thì xóa nốt): ' + don.b, k: don.k });
const TEN_GIUA = (sau) => GIUA('GCN_TEN', sau, 'ở cửa sổ 2 (`thanh_vien`) panel Tài liệu › tab «Cá nhân» → ' + XOA_CN() + '. ' + DON_TV(), 'Tab «Cá nhân» và Thư viện cá nhân tìm «QA-AUTOTEST <MÃ> <RUN_ID>» 0 dòng; còn → CLEANUP_FAILED, không xóa phiên', SC3_CHAY);

// K: bước = dựng + làm + dọn; kỳ vọng đánh số theo bước «làm» (1 = bước đầu sau phần dựng), bước dọn tự thêm kỳ vọng
function K(id, ten, pre, td, dung, lam, ky, cov, don) {
  const n = dung.length;
  const steps = dung.concat(lam, [don.b]);
  const exp = {};
  for (const [r, v] of Object.entries(ky)) exp[n + Number(r)] = v;
  exp[steps.length] = don.k;
  return k(id, ten, [...new Set(pre)], td, steps, exp, cov);
}

const H = {
  W, K, TV_TEN, HT_TEN, CD_CN, CD_TL, CBT, MCT, CXT, CXTP, MO_CNP, CS3, VAO_AL, GCS, F, T, TL1, UPM, UPP, GDM, GDP, QT1, DUYET, TUCHOI, DUYET_P, TUCHOI_P,
  LAI_MC, LAI_P, SUA_P, NHOM_P, DOI_TEN, LY, NET, DEM, PRE_CD, PRE_165, PRE_MC, PRE_P, PRE_DD, PRE_UIP, NHOM_PHIEN, CHU_KHAC, TDC, TDG,
  XOA_CN, KY_DON, DON_MC, DON_P, GC_XOA, GC_SAU, KY_GC, DON_GC, DON_PG, DD, DON_HT, HOAN, NHOM_MOI, GIUA, CUOI,
};

const cases = [
  // ───────── UC-01 Tài liệu cá nhân — danh sách, tìm, lọc ─────────
  K('HKG_GCN_01', 'thanh_vien mở màn chờ → mục «Tài liệu cá nhân»: chép nguyên văn ô tìm, bộ lọc, nút Thêm tài liệu / Thêm nhóm tài liệu và icon hành động của dòng tài liệu',
    PRE_MC.concat([PRE_UI]), TDC('GCN_UI', ' · CN1 = ' + F.pdf('GCN_UI')),
    MCT('GCN_UI').concat([UPM('GCN_UI', F.pdf('GCN_UI'))]),
    ['Đọc phần đầu mục «Tài liệu cá nhân»: ô tìm (giá trị khi vừa mở), bộ lọc / bộ đếm và bộ lọc đang chọn sẵn, nút «Thêm tài liệu», «Thêm nhóm tài liệu» — chép nguyên văn nhãn', 'Đọc tiêu đề cột của lưới và hàng chủ đề ' + CD('GCN_UI'), 'Ở dòng ' + T('GCN_UI', 'CN1.pdf') + ' mở lần lượt từng icon / menu «…», chép nguyên văn mọi hành động (không bấm thực thi)'],
    { 1: 'Có bộ đếm «Tổng · Đã duyệt · Từ chối · Chờ duyệt» [Observed KS 2026-10-08]; khi vừa mở ô tìm trống; bộ lọc đang chọn sẵn: chép tên (spec không ghi mặc định — ghi nhận, không chấm), danh sách khi vừa mở phải khớp bộ lọc đó (R-23, R-46). Ô tìm, «Thêm tài liệu», «Thêm nhóm tài liệu» theo TLCNc_2 [Spec UI cũ] — thiếu / khác nhãn → ' + SPEC_MM,
      2: 'Cột «Tiêu đề · Trạng thái · Hành động»; hàng chủ đề có nút «…» (Thêm hành động) [Observed KS 2026-10-08]',
      3: 'Theo TLCNc_2 dòng chưa gửi có Xem · Sửa · Xóa · Gửi Duyệt · Thêm vào thư viện · Tải xuống. Case này chỉ chép icon của dòng chưa gửi; Hủy Duyệt · Xem chú thích · Xem lý do từ chối hiện theo trạng thái nên kiểm ở HKG_GCN_41 (Chờ duyệt) và HKG_GCN_53 (Bị từ chối). Chép đủ danh sách thật; ' + SPEC_MM + '; ' + SAN },
    'Happy path', HOAN('GCN_UI', 'HKG_GCN_05', DON_MC)),

  K('HKG_GCN_02', 'Trong phòng: thanh_vien mở panel Tài liệu → tab «Cá nhân» có đủ control Tài liệu cá nhân như TLCN_2; không có tab thì ghi đường mở thật',
    PRE_P.concat([PRE_UIP]), TDC('GCN_UIP', ' · Đang diễn ra · CN2 = ' + F.docx('GCN_UIP')),
    CXT('GCN_UIP').concat([VAO_TV('GCN_UIP')]),
    ['Ở cửa sổ 2 (`thanh_vien`): ' + ICON_TL + ', đọc các tab ở đầu panel', 'Bấm tab «Cá nhân», chép nguyên văn ô tìm, bộ lọc / bộ đếm, nút thêm', UPP('GCN_UIP', F.docx('GCN_UIP')), 'Bấm chọn dòng ' + T('GCN_UIP', 'CN2.docx') + ', chép nguyên văn mọi icon / nút hiện ra'],
    { 1: 'Panel có tab «Phiên họp / Cá nhân» như ở chu_tri [Observed KS 2026-10-08]. Không có tab «Cá nhân» → tìm lối khác (menu, icon), ghi đường mở thật; không tìm được → các bước sau Blocked, gắn Q-HKG-165',
      2: 'Theo TLCN_2 có ô tìm, lọc Tổng | Đã duyệt | Từ chối | Chờ duyệt, Thêm tài liệu, Thêm nhóm tài liệu — ' + SPEC_MM + '. ' + GHI('Q-HKG-165', 'lối vào Tài liệu cá nhân trong phòng có phải tab «Cá nhân» không'),
      4: 'Có Xem · Sửa · Xóa · Gửi duyệt · Thêm vào thư viện · Tải xuống (TLCN_2); chép đủ, ' + SPEC_MM },
    'Happy path', HOAN('GCN_UIP', 'HKG_GCN_67', DON_PG())),

  K('HKG_GCN_03', 'Trong phòng: tab «Cá nhân» liệt kê cả tài liệu đã gửi lên phiên (kèm trạng thái Chờ duyệt) và tài liệu chưa gửi của chính thanh_vien',
    PRE_P, TDC('GCN_03', ' · chủ đề thêm ho_tro vào «Cá nhân/ Đơn vị chuẩn bị» · ho_tro: ' + F.pdfn('GCN_03', 'CN-hỗ-trợ.pdf') + ' (chưa gửi — nguồn có tài liệu người khác, R-59) · CN1 = ' + F.pdf('GCN_03') + ' (giữ chưa gửi) · CN2 = ' + F.docx('GCN_03') + ' (gửi duyệt)'),
    CB_NAY('GCN_03').concat([CD_CN('GCN_03', '', [TV_TEN, HT_TEN]), MC('ho_tro', 'GCN_03') + ' → menu trái «Tài liệu cá nhân» → ' + UPM('GCN_03', F.pdfn('GCN_03', 'CN-hỗ-trợ.pdf')) + ' → đọc lại: dòng CN-hỗ-trợ có (không có → vế «không có tài liệu người khác» Blocked)',
      XN_TRUOC('GCN_03'), BATDAU('GCN_03'), VAO_TV('GCN_03'), MO_CNP]),
    [UPP('GCN_03', F.pdf('GCN_03')), UPP('GCN_03', F.docx('GCN_03')), GDP('GCN_03', 'CN2.docx'), 'Đọc toàn bộ danh sách tab «Cá nhân»'],
    { 4: '- Có CN1 ở trạng thái chưa gửi (chép nhãn thật) và CN2 kèm «Chờ duyệt» (TLCN_140)\n- Không có CN-hỗ-trợ (tài liệu cá nhân chưa gửi của ho_tro)' },
    'Positive', DON_HT(DON_P)),

  K('HKG_GCN_04', 'Tài liệu cá nhân thêm ở màn chờ hiện trong phòng và tài liệu thêm trong phòng hiện ở màn chờ (cùng một kho)',
    PRE_P, TDC('GCN_04', ' · CN1 = ' + F.pdf('GCN_04') + ' (thêm ở màn chờ) · CN2 = ' + F.docx('GCN_04') + ' (thêm trong phòng)'),
    CB_NAY('GCN_04').concat([CD_CN('GCN_04'), LAI_MC('GCN_04'), UPM('GCN_04', F.pdf('GCN_04')), XN_TRUOC('GCN_04'), BATDAU('GCN_04'), VAO_TV('GCN_04'), MO_CNP]),
    ['Đọc danh sách tab «Cá nhân»', UPP('GCN_04', F.docx('GCN_04')), 'Ở cửa sổ 2 bấm «Rời phòng» (icon đỏ) → về màn chờ phiên → menu trái «Tài liệu cá nhân», đọc danh sách'],
    { 1: 'Có CN1 (thêm ở màn chờ) dưới chủ đề ' + CD('GCN_04') + ', trạng thái chưa gửi',
      3: 'Có cả CN1 và CN2 (thêm trong phòng), cùng trạng thái chưa gửi (TLCN_140, TLCNc_2). Rời phòng không về màn chờ → mở thẻ phiên ở Trang chủ, ghi đường thật' },
    'Data integrity', DON_P),

  K('HKG_GCN_05', 'Bố cục lưới / cây mục «Tài liệu cá nhân» ở màn chờ — ghi nhận lỗi UI #5209 của khách còn hay hết',
    PRE_MC.concat([PRE_UI]), TDC('GCN_UI', ' · CN1 = ' + F.pdf('GCN_UI')),
    MCT('GCN_UI').concat([UPM('GCN_UI', F.pdf('GCN_UI'))]),
    ['Đặt cửa sổ 1920×1080, zoom 100%, chụp toàn mục «Tài liệu cá nhân»', 'Bấm mở / thu gọn hàng chủ đề ' + CD('GCN_UI') + ' (nếu có mũi tên), chụp lại; đối chiếu với mô tả lỗi #5209 (TLCN_3)'],
    { 1: 'Không chữ chồng, không tràn khung, không thanh cuộn ngang; cây Phiên › Chủ đề › tài liệu thẳng hàng',
      2: GN('lỗi UI #5209 còn hay hết — kho không có mô tả gốc thì chép bố cục thật kèm ảnh') },
    'UI', DON_MC),

  K('HKG_GCN_06', 'Trong phòng: gõ «CN1» vào ô tìm tab «Cá nhân» → chỉ ra CN1 kèm đường dẫn chủ đề',
    PRE_P, TDC('GCN_06', ' · CN1 = ' + F.pdf('GCN_06') + ' · CN2 = ' + F.docx('GCN_06') + ' · từ khóa `CN1`'),
    CXTP('GCN_06'),
    [UPP('GCN_06', F.pdf('GCN_06')), UPP('GCN_06', F.docx('GCN_06')), 'Gõ `CN1` vào ô tìm của tab «Cá nhân» (Enter nếu ô không tìm tức thì)'],
    { 3: 'Chỉ còn CN1, kèm đường dẫn chủ đề ' + CD('GCN_06') + ' (TLCN_6–13, TLCN_36–43); CN2 ẩn. Tab không có ô tìm → ' + SPEC_MM + ', vế tìm Blocked' },
    'Positive', DON_P),

  K('HKG_GCN_07', 'Trong phòng: gõ `</table>` vào ô tìm tab «Cá nhân» → hiển thị dạng chữ, không thực thi, không vỡ panel',
    PRE_P, TDC('GCN_07', ' · CN1 = ' + F.pdf('GCN_07') + ' · từ khóa `</table>` (thăm dò HTML, K-02)'),
    CXTP('GCN_07'),
    [UPP('GCN_07', F.pdf('GCN_07')), 'Gõ `</table>` vào ô tìm của tab «Cá nhân»'],
    { 2: 'Ô tìm giữ nguyên chữ `</table>`; bố cục panel không vỡ, không có phần tử lạ; kết quả rỗng / thông báo không có kết quả (chép nguyên văn). Chấm theo mục 20 #3 (spec TLCN_10 «không bị mã hóa khi view»); ' + SAN },
    'Negative', DON_P),

  K('HKG_GCN_08', 'Màn chờ: 4 tài liệu chưa gửi / Chờ duyệt / Đã duyệt / Bị từ chối → mỗi bộ lọc ra đúng 1 dòng, bộ lọc đang chọn nổi bật, Tổng = 4',
    PRE_MC.concat(PRE_DD), TDC('GCN_08', ' · CN1…CN4 = bản sao `valid/valid_pdf_100KB.pdf` đổi tên ' + T('GCN_08', 'CN1.pdf') + ' … ' + T('GCN_08', 'CN4.pdf') + ' · lý do từ chối `' + LY('GCN_08') + '`'),
    MCT('GCN_08'),
    [UPM('GCN_08', F.pdfn('GCN_08', 'CN1.pdf')), UPM('GCN_08', F.pdfn('GCN_08', 'CN2.pdf')), UPM('GCN_08', F.pdfn('GCN_08', 'CN3.pdf')), UPM('GCN_08', F.pdfn('GCN_08', 'CN4.pdf')),
      GDM('GCN_08', 'CN2.pdf'), GDM('GCN_08', 'CN3.pdf'), GDM('GCN_08', 'CN4.pdf'), DUYET('GCN_08', 'CN3.pdf'), TUCHOI('GCN_08', 'CN4.pdf', LY('GCN_08')),
      LAI_MC('GCN_08') + ', đọc bộ đếm, danh sách và bộ lọc đang chọn sẵn khi vừa mở', 'Bấm bộ lọc «Đã duyệt»', 'Bấm «Từ chối»', 'Bấm «Chờ duyệt»', 'Bấm «Tổng»'],
    { 10: 'Tổng = 4, đủ 4 dòng CN1–CN4; Đã duyệt 1 · Từ chối 1 · Chờ duyệt 1. Bộ lọc đang chọn sẵn khi vừa mở: chép tên (spec không ghi mặc định — ghi nhận); danh sách đang hiện phải khớp bộ lọc đó, vd chọn sẵn «Tổng» mà thiếu dòng → Failed (R-23, R-46)',
      11: 'Chỉ CN3; nút «Đã duyệt» được tô nổi bật',
      12: 'Chỉ CN4; nút «Từ chối» nổi bật',
      13: 'Chỉ CN2; nút «Chờ duyệt» nổi bật',
      14: 'Về đủ 4 dòng (CN1 chưa gửi chỉ hiện ở Tổng — TLCN_44–50, TLCNc_42–49)' },
    'Business rule', DON_MC),

  K('HKG_GCN_09', 'Màn chờ: bộ lọc đang 0 kết quả → «Không có tài liệu»; Tổng = 0 vẫn hiện tên phiên / nội dung / chủ đề',
    PRE_MC, TDC('GCN_09', ' · CN1 = ' + F.pdf('GCN_09') + ' (chưa gửi — để nguồn không rỗng, R-59)'),
    MCT('GCN_09'),
    ['Đọc mục khi chưa có tài liệu nào', UPM('GCN_09', F.pdf('GCN_09')), 'Bấm bộ lọc «Đã duyệt» (đang 0)'],
    { 1: 'Tổng = 0; vẫn hiện tên phiên / nội dung / hàng chủ đề ' + CD('GCN_09') + ' (TLCNc_47); không dòng ma',
      3: 'Danh sách hiện «Không có tài liệu» (TLCN_47) — chữ khác thì chép nguyên văn, ' + SPEC_MM + '; CN1 không hiện. Vế trong phòng (TLCN_47) phủ ở HKG_GCN_115 bước 10 (chu_tri, phiên Công bố — thanh_vien vướng L-02)' },
    'Negative', DON_MC),

  K('HKG_GCN_10', 'Trong phòng: lọc «Chờ duyệt» + từ khóa «CNx» → chỉ ra tài liệu thỏa cả hai điều kiện',
    PRE_P, TDC('GCN_10', ' · ' + T('GCN_10', 'CNx1.pdf') + ' chưa gửi · ' + T('GCN_10', 'CNx2.pdf') + ' Chờ duyệt · ' + T('GCN_10', 'TL3.pdf') + ' Chờ duyệt (bản sao `valid/valid_pdf_100KB.pdf`) · từ khóa `CNx` (đại diện «CN» của lá: tiền tố «GCN_10» cũng chứa «CN» nên dùng hậu tố riêng)'),
    CXTP('GCN_10'),
    [UPP('GCN_10', F.pdfn('GCN_10', 'CNx1.pdf')), UPP('GCN_10', F.pdfn('GCN_10', 'CNx2.pdf')), UPP('GCN_10', F.pdfn('GCN_10', 'TL3.pdf')), GDP('GCN_10', 'CNx2.pdf'), GDP('GCN_10', 'TL3.pdf'), 'Bấm lọc «Chờ duyệt» → gõ `CNx` vào ô tìm'],
    { 6: 'Chỉ CNx2 (Chờ duyệt và chứa «CNx»); CNx1 (chưa gửi) và TL3 (không chứa «CNx») ẩn (TLCN_48)' },
    'Positive', DON_P),

  // ───────── UC-02 Tài liệu cá nhân — thêm tài liệu, nhóm ─────────
  K('HKG_GCN_11', 'Màn chờ: thanh_vien thêm CN1.pdf (1MB) từ thiết bị vào CĐ1 → có trong Tài liệu cá nhân ở trạng thái chưa gửi; chu_tri không thấy CN1 ở panel phiên',
    PRE_MC, TDC('GCN_11', ' · CN1 = ' + F.pdf('GCN_11')),
    MCT('GCN_11'),
    [UPM('GCN_11', F.pdf('GCN_11')), 'Đọc dòng CN1 và bộ đếm', QT('GCN_11') + ', đọc danh sách tài liệu'],
    { 1: 'File nhận, không báo lỗi (chép toast nếu có)',
      2: 'CN1 nằm dưới ' + CD('GCN_11') + ', trạng thái chưa gửi (chép nhãn thật; không phải Chờ duyệt / Đã duyệt); Tổng = 1 (TLCNc_50–63)',
      3: 'chu_tri KHÔNG thấy CN1; Tổng của panel không tính CN1' },
    'Happy path', DON_MC),

  K('HKG_GCN_12', 'Trong phòng: thanh_vien thêm CN2.docx vào CĐ1 ở tab «Cá nhân» → có trong Tài liệu cá nhân, chưa gửi',
    PRE_P, TDC('GCN_12', ' · CN2 = ' + F.docx('GCN_12')),
    CXTP('GCN_12'),
    [UPP('GCN_12', F.docx('GCN_12')), 'Đọc tab «Cá nhân»'],
    { 1: 'File nhận, không báo lỗi', 2: 'CN2.docx dưới ' + CD('GCN_12') + ', trạng thái chưa gửi (TLCN_51–64)' },
    'Happy path', DON_P),

  K('HKG_GCN_13', 'Trong phòng: chọn TV.pdf từ Thư viện cá nhân → có trong Tài liệu cá nhân',
    PRE_P.concat(['- `thanh_vien` có menu «Thư viện tài liệu» và Thư viện cá nhân (D-15). Không có → case Blocked']), TDC('GCN_13', ' · TV = ' + FX_DOI('GCN_13', 'valid/valid_pdf_100KB.pdf', 'TV.pdf')),
    CB_NAY('GCN_13').concat([CD_CN('GCN_13'), 'Đăng xuất, đăng nhập `thanh_vien` → «Thư viện tài liệu» → Thư viện cá nhân › Thư mục gốc → tải lên ' + FX_DOI('GCN_13', 'valid/valid_pdf_100KB.pdf', 'TV.pdf'), XN_TRUOC('GCN_13'), BATDAU('GCN_13'), VAO_TV('GCN_13'), MO_CNP]),
    ['Chủ đề ' + CD('GCN_13') + ': «Thêm hành động» → «Thêm tài liệu» → «Chọn từ thư viện tài liệu» → Thư viện cá nhân › Thư mục gốc → chọn ' + T('GCN_13', 'TV.pdf') + ' → «Xác nhận»', 'Đọc tab «Cá nhân»'],
    { 2: 'TV.pdf hiện dưới ' + CD('GCN_13') + ', chưa gửi (TLCN_65–76)' },
    'Positive', DON_P),

  K('HKG_GCN_14', 'Màn chờ: thêm tài liệu cá nhân `.exe` → bị chặn, báo lỗi rõ',
    PRE_MC, TDC('GCN_14', ' · ' + FX_DOI('GCN_14', 'invalid/invalid_exe_10KB.exe', 'CN-exe.exe') + ' (thăm dò K-02)'),
    MCT('GCN_14'),
    [UPM('GCN_14', FX_DOI('GCN_14', 'invalid/invalid_exe_10KB.exe', 'CN-exe.exe')) + ' (hộp chọn file lọc mất `.exe` thì chọn «All files»)', 'Đọc danh sách mục'],
    { 1: 'Bị chặn: báo lỗi rõ (chép nguyên văn), file không vào «File chờ xác nhận» hoặc không được lưu (TLCNc_56, mục 10.1)', 2: 'Không có dòng CN-exe.exe; ' + SAN },
    'Negative', DON_MC),

  K('HKG_GCN_15', 'Màn chờ: lô gồm file 0 byte và 1 file hợp lệ → file 0 byte bị chặn với thông báo, file hợp lệ vẫn lên',
    PRE_MC, TDC('GCN_15', ' · ' + FX_DOI('GCN_15', 'empty/empty_pdf_0B.pdf', 'CN-rỗng.pdf') + ' + CN1 = ' + F.pdfn('GCN_15', 'CN1.pdf')),
    MCT('GCN_15'),
    ['Ở hàng chủ đề ' + CD('GCN_15') + ' bấm «…» → «Thêm tài liệu» → chọn cùng lúc CN-rỗng.pdf và CN1.pdf (chưa bấm «Xác nhận») → đọc thông báo và khối «File chờ xác nhận»', 'Bấm «Xác nhận»', 'Đọc danh sách mục'],
    { 1: 'Báo «' + T('GCN_15', 'CN-rỗng.pdf') + ' không hợp lệ! Không thể tải lên» (TLCNc_63); form phiên Observed toast «File rỗng, không thể tải lên» lúc chọn file — chữ khác thì chép nguyên văn, ' + SPEC_MM + '; thông báo chỉ hiện ở bước «Xác nhận» → ghi thời điểm thật, không Failed. CN-rỗng không vào «File chờ xác nhận», CN1 có',
      2: 'Popup đóng, không báo lỗi thêm cho CN1 (chép toast nếu có)',
      3: 'CN1.pdf có trong danh sách (file hợp lệ cùng lô vẫn lên), không có CN-rỗng.pdf' },
    'Error handling', DON_MC),

  K('HKG_GCN_16', 'Màn chờ: tài liệu cá nhân [MAX_SIZE] + 1 byte bị chặn (ngưỡng chờ Q-HKG-26)',
    PRE_MC.concat(['- Q-HKG-26 đã chốt [MAX_SIZE] và đơn vị (1024² hay 10⁶). Chưa chốt → case Blocked, không sinh file, không tự chọn ngưỡng (K-01); chữ ngưỡng trên popup chỉ là Observed']),
    TDC('GCN_16', ' · file PDF [MAX_SIZE] + 1 byte sinh lúc chạy theo `limits.json` sau khi Q-HKG-26 chốt, đặt tên ' + T('GCN_16', 'CN-vượt.pdf')),
    MCT('GCN_16'),
    [UPM('GCN_16', 'file ' + T('GCN_16', 'CN-vượt.pdf')), 'Đọc danh sách mục'],
    { 1: 'Bị chặn, báo lỗi rõ; không 5xx, không 413 trang trắng. ' + GHI('Q-HKG-26', 'giá trị [MAX_SIZE] và đơn vị'), 2: 'Không có dòng CN-vượt.pdf' },
    'Boundary', DON_MC),

  K('HKG_GCN_17', 'Màn chờ: Thêm nhóm tài liệu → popup nhập tên «… NhómCN» → Lưu → nhóm hiện dưới CĐ1',
    PRE_MC.concat([GO]), TDC('GCN_17', ' · tên nhóm ' + T('GCN_17', 'NhómCN')),
    MCT('GCN_17'),
    ['Bấm «Thêm nhóm tài liệu» (đầu mục hoặc trong «…» hàng ' + CD('GCN_17') + ' — ghi đường bấm thật)', 'Ô tên nhóm nhập ' + T('GCN_17', 'NhómCN') + ' → «Lưu»', 'Đọc danh sách mục'],
    { 1: 'Mở popup nhập tên nhóm (TLCNc_76)', 3: 'Nhóm «QA-AUTOTEST GCN_17 <RUN_ID> NhómCN» hiện dưới ' + CD('GCN_17') + ' (TLCNc_76–82)' },
    'Happy path', DON_MC),

  K('HKG_GCN_18', 'Màn chờ: tên nhóm tài liệu để trống → «Tên của nhóm tài liệu không được để trống»',
    PRE_MC, TDC('GCN_18', ' · tên nhóm = rỗng'),
    MCT('GCN_18'),
    ['Bấm «Thêm nhóm tài liệu»', 'Để trống ô tên nhóm → «Lưu»', 'Đóng popup, đọc danh sách mục'],
    { 2: 'Báo «Tên của nhóm tài liệu không được để trống» (TLCNc_76–82) — ' + CHU_KHAC + '; popup không đóng', 3: 'Không có nhóm mới' },
    'Negative', DON_MC),

  K('HKG_GCN_19', 'Màn chờ: popup Thêm nhóm tài liệu → Hủy / X → không tạo nhóm',
    PRE_MC.concat([GO]), TDC('GCN_19', ' · ' + T('GCN_19', 'Nhóm-hủy') + ', ' + T('GCN_19', 'Nhóm-x')),
    MCT('GCN_19'),
    ['Bấm «Thêm nhóm tài liệu» → nhập ' + T('GCN_19', 'Nhóm-hủy') + ' → «Hủy»', 'Bấm «Thêm nhóm tài liệu» → nhập ' + T('GCN_19', 'Nhóm-x') + ' → bấm X góc popup', 'Đọc danh sách mục'],
    { 1: 'Popup đóng', 2: 'Popup đóng', 3: 'Không có nhóm «Nhóm-hủy», «Nhóm-x» (TLCNc_76–82)' },
    'Negative', DON_MC),

  K('HKG_GCN_20', 'Trong phòng: Thêm nhóm tài liệu → tự tạo «Nhóm tài liệu mới», lần 2 «Nhóm tài liệu mới (1)», không popup — ghi nhận khác màn chờ',
    PRE_P, TDC('GCN_20'),
    CXTP('GCN_20'),
    [NHOM_P('GCN_20'), NHOM_P('GCN_20') + ' (lần 2)', 'Đọc danh sách tab «Cá nhân»'],
    { 1: 'Theo TLCN_77 tự tạo «Nhóm tài liệu mới», không hiện popup nhập tên',
      3: 'Có «Nhóm tài liệu mới» và «Nhóm tài liệu mới (1)» (TLCN_78). ' + GHI('Q-HKG-159', 'khác màn chờ (màn chờ có popup nhập tên) là chủ ý hay lệch') },
    'Positive', NHOM_MOI(DON_P)),

  K('HKG_GCN_21', 'Trong phòng: thêm 2 file (CN1.pdf, CN2.docx) vào một nhóm tài liệu cá nhân → nhóm có đủ 2 file',
    PRE_P, TDC('GCN_21', ' · CN1 = ' + F.pdf('GCN_21') + ' · CN2 = ' + F.docx('GCN_21')),
    CXTP('GCN_21'),
    [NHOM_P('GCN_21'), 'Ở nhóm vừa tạo bấm «Thêm hành động» → «Thêm tài liệu» → chọn cùng lúc CN1.pdf và CN2.docx → «Xác nhận»', 'Mở nhóm, đọc danh sách file'],
    { 3: 'Nhóm có đúng 2 file CN1.pdf, CN2.docx (TLCN_51–64)' },
    'Positive', NHOM_MOI(DON_P)),

  // ───────── UC-03 Tài liệu cá nhân — sửa, đổi tên ─────────
  K('HKG_GCN_22', 'Trong phòng: sửa tên tài liệu cá nhân dài 255 ký tự → lưu đủ 255',
    PRE_P.concat([PRE_TEN]), TDC('GCN_TEN', ' · CN1 = ' + F.pdf('GCN_22') + ' · tên mới = ' + CHUOI(255) + ' (dưới mốc 256 — TLCN_20)'),
    CXTP('GCN_TEN'),
    [UPP('GCN_TEN', F.pdf('GCN_22')), SUA_P('GCN_22', 'CN1.pdf') + ' → ô Tên xóa hết, dán tên mới 255 ký tự → «Lưu»', 'Mở lại «Sửa» dòng vừa đổi tên, ' + DEM],
    { 2: 'Lưu được, không báo lỗi',
      3: 'Tên đủ 255 ký tự (ghi rõ ô có kèm đuôi .pdf không; đếm phần tên). ' + GHI('Q-HKG-131', 'tối đa là 255 hay 256') },
    'Boundary', TEN_GIUA('HKG_GCN_23')),

  K('HKG_GCN_23', 'Trong phòng: sửa tên tài liệu cá nhân dài 256 ký tự → ghi nhận lưu đủ hay bị cắt',
    PRE_P.concat([PRE_TEN]), TDC('GCN_TEN', ' · CN1 = ' + F.pdf('GCN_23') + ' · tên mới = ' + CHUOI(256) + ' (mốc spec)'),
    CXTP('GCN_TEN'),
    [UPP('GCN_TEN', F.pdf('GCN_23')), SUA_P('GCN_23', 'CN1.pdf') + ' → ô Tên xóa hết, dán tên mới 256 ký tự → «Lưu»', 'Mở lại «Sửa» dòng vừa đổi tên, ' + DEM],
    { 3: GHI('Q-HKG-131', '256 ký tự lưu đủ hay bị cắt còn 255; «giới hạn dưới 256» (TLCN_20) là tối đa 255 hay 256') },
    'Boundary', TEN_GIUA('HKG_GCN_24')),

  K('HKG_GCN_24', 'Trong phòng: nhập tên tài liệu cá nhân 257 ký tự → không giữ đủ 257, không báo lỗi',
    PRE_P.concat([PRE_TEN]), TDC('GCN_TEN', ' · CN1 = ' + F.pdf('GCN_24') + ' · tên mới = ' + CHUOI(257) + ' (mốc + 1)'),
    CXTP('GCN_TEN'),
    [UPP('GCN_TEN', F.pdf('GCN_24')), SUA_P('GCN_24', 'CN1.pdf') + ' → ô Tên xóa hết, dán 256 ký tự đầu của chuỗi 257 rồi gõ thêm 1 ký tự «a» (gõ tay đủ 257 ký tự không làm được — R-47)', DEM + ' → «Lưu»', 'Mở lại «Sửa» dòng vừa đổi tên, ' + DEM],
    { 3: 'Ô không giữ đủ 257 ký tự (ký tự gõ thêm không vào), không báo lỗi (TLCN_20, TLCNc_20). ' + GHI('Q-HKG-131', 'số ký tự ô giữ là 255 hay 256 — ghi số đo'),
      4: 'Tên đã lưu ngắn hơn 257 ký tự, ghi số đo (255 / 256 ghi nhận theo Q-HKG-131 — R-58)' },
    'Boundary', TEN_GIUA('HKG_GCN_25')),

  K('HKG_GCN_25', 'Trong phòng: tên nhóm tài liệu cá nhân nhập 257 ký tự và dán 300 ký tự → đều không giữ đủ',
    PRE_P.concat([PRE_TEN]), TDC('GCN_TEN', ' · tên nhóm nhập ' + CHUOI(257) + ' · tên nhóm dán ' + CHUOI(300) + ' (TLP-10 gộp dán 300 vào case này) · <MÃ> trong chuỗi = GCN_25'),
    CXTP('GCN_TEN'),
    [NHOM_P('GCN_TEN'), 'Ở nhóm vừa tạo bấm «Sửa» → ô tên xóa hết, dán 256 ký tự đầu của chuỗi 257 rồi gõ thêm 1 ký tự «a»', DEM + ' → «Lưu»', 'Bấm «Sửa» nhóm → xóa hết → dán chuỗi 300 ký tự (Ctrl+V)', DEM + ' → «Lưu»', 'Mở lại «Sửa» nhóm, ' + DEM],
    { 3: 'Ô không giữ đủ 257 ký tự, không báo lỗi (TLCN_31, TLCNc_31) — ghi số đo', 5: 'Ô không giữ đủ 300 ký tự khi dán (mục 2.1) — ghi số đo',
      6: 'Tên nhóm đã lưu ngắn hơn 257 ký tự, ghi số đo. ' + GHI('Q-HKG-131', 'ô giữ 255 hay 256 ký tự — R-58') },
    'Boundary', NHOM_MOI(TEN_GIUA('HKG_GCN_26'))),

  K('HKG_GCN_26', 'Trong phòng: sửa tên CN1 thành «… Báo cáo đã sửa» → Lưu → F5 vẫn tên mới',
    PRE_P.concat([GO, PRE_TEN]), TDC('GCN_TEN', ' · CN1 = ' + F.pdf('GCN_26') + ' · tên mới ' + T('GCN_26', 'Báo cáo đã sửa')),
    CXTP('GCN_TEN'),
    [UPP('GCN_TEN', F.pdf('GCN_26')), SUA_P('GCN_26', 'CN1.pdf') + ' → đọc ô Tên khi popup vừa mở (chép giá trị điền sẵn) → xóa hết, nhập ' + T('GCN_26', 'Báo cáo đã sửa') + ' → «Lưu»', 'Ở cửa sổ 2 nhấn F5 → mở lại panel Tài liệu → tab «Cá nhân»'],
    { 2: 'Khi popup vừa mở, ô Tên điền sẵn tên cũ «QA-AUTOTEST GCN_26 <RUN_ID> CN1» (có / không kèm .pdf — chép nguyên văn; ô trống → Failed, R-23). Lưu thành công (chép toast), dòng hiện tên mới', 3: 'Vẫn tên «QA-AUTOTEST GCN_26 <RUN_ID> Báo cáo đã sửa» (TLCN_79–90)' },
    'Happy path', TEN_GIUA('HKG_GCN_27')),

  K('HKG_GCN_27', 'Trong phòng: tên tài liệu cá nhân để trống → «Tên của tài liệu không được để trống»',
    PRE_P.concat([PRE_TEN]), TDC('GCN_TEN', ' · CN1 = ' + F.pdf('GCN_27') + ' · tên mới = rỗng'),
    CXTP('GCN_TEN'),
    [UPP('GCN_TEN', F.pdf('GCN_27')), SUA_P('GCN_27', 'CN1.pdf') + ' → xóa hết ô Tên → «Lưu»', 'Đóng popup, đọc dòng CN1'],
    { 2: 'Báo «Tên của tài liệu không được để trống» (TLCN_14–24) — ' + CHU_KHAC + '; không lưu', 3: 'Tên vẫn CN1.pdf' },
    'Negative', TEN_GIUA('HKG_GCN_28')),

  K('HKG_GCN_28', 'Trong phòng: tên tài liệu cá nhân toàn khoảng trắng → «Tên của tài liệu không được để trống»',
    PRE_P.concat([PRE_TEN]), TDC('GCN_TEN', ' · CN1 = ' + F.pdf('GCN_28') + ' · tên mới = 5 dấu cách (thăm dò K-02)'),
    CXTP('GCN_TEN'),
    [UPP('GCN_TEN', F.pdf('GCN_28')), SUA_P('GCN_28', 'CN1.pdf') + ' → xóa hết ô Tên, nhập 5 dấu cách → «Lưu»', 'Đóng popup, đọc dòng CN1'],
    { 2: 'Báo «Tên của tài liệu không được để trống» (TLCN_14–24) — ' + CHU_KHAC + '; không lưu', 3: 'Tên vẫn CN1.pdf' },
    'Negative', TEN_GIUA('HKG_GCN_29')),

  K('HKG_GCN_29', 'Trong phòng: tên nhóm tài liệu cá nhân toàn khoảng trắng → «Tên của nhóm tài liệu không được để trống»',
    PRE_P.concat([PRE_TEN]), TDC('GCN_TEN', ' · tên nhóm = 5 dấu cách (thăm dò K-02)'),
    CXTP('GCN_TEN'),
    [NHOM_P('GCN_TEN'), 'Ở nhóm vừa tạo bấm «Sửa» → xóa hết ô tên, nhập 5 dấu cách → «Lưu»', 'Đóng popup, đọc tên nhóm'],
    { 2: 'Báo «Tên của nhóm tài liệu không được để trống» (TLCN_25–35) — ' + CHU_KHAC + '; không lưu', 3: 'Tên nhóm giữ tên thật đã ghi ở bước 10' },
    'Negative', NHOM_MOI(TEN_GIUA('HKG_GCN_30'))),

  K('HKG_GCN_30', 'Trong phòng: tên «  … CN trim  » có khoảng trắng đầu/cuối → lưu đã cắt',
    PRE_P.concat([GO, '- ' + NET + ' TRƯỚC bước Lưu', PRE_TEN]), TDC('GCN_TEN', ' · CN1 = ' + F.pdf('GCN_30') + ' · tên mới = 2 dấu cách + `QA-AUTOTEST GCN_30 <RUN_ID> CN trim` + 2 dấu cách'),
    CXTP('GCN_TEN'),
    [UPP('GCN_TEN', F.pdf('GCN_30')), SUA_P('GCN_30', 'CN1.pdf') + ' → ô Tên xóa hết, nhập tên mới có 2 dấu cách đầu và cuối → «Lưu»', 'Đọc tên trong response của request lưu (Network) và trong ô khi mở lại «Sửa»'],
    { 3: 'Tên lưu là «QA-AUTOTEST GCN_30 <RUN_ID> CN trim», không còn khoảng trắng đầu/cuối (TLCN_14–24) — đọc trong response, không đọc bằng mắt' },
    'Positive', TEN_GIUA('HKG_GCN_31')),

  K('HKG_GCN_31', 'Trong phòng: tên tài liệu cá nhân chứa `</table><b>x</b>` → hiển thị dạng chữ, không vỡ cây',
    PRE_P.concat([PRE_TEN]), TDC('GCN_TEN', ' · CN1 = ' + F.pdf('GCN_31') + ' · tên mới `QA-AUTOTEST GCN_31 <RUN_ID> </table><b>x</b>` (thăm dò HTML, K-02)'),
    CXTP('GCN_TEN'),
    [UPP('GCN_TEN', F.pdf('GCN_31')), SUA_P('GCN_31', 'CN1.pdf') + ' → ô Tên xóa hết, nhập tên mới → «Lưu»', 'Đọc dòng tài liệu và bố cục tab «Cá nhân»'],
    { 3: 'Tên hiện nguyên văn `… </table><b>x</b>` dạng chữ, «x» không in đậm; cây không vỡ (TLCN_21, mục 20 #1); ' + SAN },
    'Negative', TEN_GIUA('HKG_GCN_32')),

  K('HKG_GCN_32', 'Trong phòng: đổi tên nhóm trùng tên nhóm khác → «Không thể cập nhật trùng tên nhóm tài liệu»',
    PRE_P.concat([GO, PRE_TEN]), TDC('GCN_TEN', ' · tên trùng ' + T('GCN_32', 'NhómA')),
    CXTP('GCN_TEN'),
    [NHOM_P('GCN_TEN'), NHOM_P('GCN_TEN') + ' (lần 2)', 'Ở nhóm thứ nhất bấm «Sửa» → tên ' + T('GCN_32', 'NhómA') + ' → «Lưu»', 'Ở nhóm thứ hai bấm «Sửa» → tên ' + T('GCN_32', 'NhómA') + ' → «Lưu»'],
    { 3: 'Nhóm thứ nhất đổi tên được', 4: 'Báo «Không thể cập nhật trùng tên nhóm tài liệu» (TLCN_86) — ' + CHU_KHAC + '; nhóm thứ hai giữ tên cũ' },
    'Negative', NHOM_MOI(TEN_GIUA('HKG_GCN_33'))),

  K('HKG_GCN_33', 'Trong phòng: popup Sửa tài liệu cá nhân → Đóng / X / F5 không lưu → tên không đổi',
    PRE_P.concat([GO, PRE_TEN]), TDC('GCN_TEN', ' · CN1 = ' + F.pdf('GCN_33') + ' · tên nháp ' + T('GCN_33', 'đổi-1') + ', ' + T('GCN_33', 'đổi-2') + ', ' + T('GCN_33', 'đổi-3')),
    CXTP('GCN_TEN'),
    [UPP('GCN_TEN', F.pdf('GCN_33')), SUA_P('GCN_33', 'CN1.pdf') + ' → nhập ' + T('GCN_33', 'đổi-1') + ' → «Đóng»', SUA_P('GCN_33', 'CN1.pdf') + ' → nhập ' + T('GCN_33', 'đổi-2') + ' → bấm X', SUA_P('GCN_33', 'CN1.pdf') + ' → nhập ' + T('GCN_33', 'đổi-3') + ' → nhấn F5 (không Lưu) → mở lại tab «Cá nhân»', 'Đọc dòng CN1'],
    { 2: 'Popup đóng (có hỏi hủy thay đổi thì chép nguyên văn rồi xác nhận)', 3: 'Popup đóng', 5: 'Tên vẫn CN1.pdf, không có «đổi-1/2/3» (TLCN_79–90)' },
    'Negative', CUOI('GCN_TEN', DON_P)),

  K('HKG_GCN_34', 'Màn chờ: đổi tên inline CN1 → tích V → tên mới, giữ đuôi .pdf',
    PRE_MC.concat([GO]), TDC('GCN_34', ' · CN1 = ' + F.pdf('GCN_34') + ' · tên mới ' + T('GCN_34', 'CN1-mới')),
    MCT('GCN_34'),
    [UPM('GCN_34', F.pdf('GCN_34')), DOI_TEN('GCN_34', 'CN1.pdf') + ' → nhập ' + T('GCN_34', 'CN1-mới') + ' → bấm tích V', 'Nhấn F5 → menu trái «Tài liệu cá nhân»'],
    { 2: 'Dòng hiện «QA-AUTOTEST GCN_34 <RUN_ID> CN1-mới.pdf» — đuôi .pdf giữ (TLCNc_95–113)', 3: 'Vẫn tên mới' },
    'Happy path', DON_MC),

  K('HKG_GCN_35', 'Màn chờ: đổi tên inline → X → về tên cũ',
    PRE_MC.concat([GO]), TDC('GCN_35', ' · CN1 = ' + F.pdf('GCN_35') + ' · tên nháp ' + T('GCN_35', 'hủy')),
    MCT('GCN_35'),
    [UPM('GCN_35', F.pdf('GCN_35')), DOI_TEN('GCN_35', 'CN1.pdf') + ' → nhập ' + T('GCN_35', 'hủy') + ' → bấm X'],
    { 2: 'Ô thoát chế độ sửa, tên vẫn CN1.pdf (TLCNc_95–113)' },
    'Negative', DON_MC),

  K('HKG_GCN_36', 'Màn chờ: đổi tên inline trùng tên khác đuôi (CN2.docx → CN1, đã có CN1.pdf) → cho phép, không popup',
    PRE_MC.concat([GO]), TDC('GCN_36', ' · CN1 = ' + F.pdf('GCN_36') + ' · CN2 = ' + F.docx('GCN_36')),
    MCT('GCN_36'),
    [UPM('GCN_36', F.pdf('GCN_36')), UPM('GCN_36', F.docx('GCN_36')), DOI_TEN('GCN_36', 'CN2.docx') + ' → nhập ' + T('GCN_36', 'CN1') + ' → bấm tích V'],
    { 3: 'Đổi được, không popup trùng tên; danh sách có cả «… CN1.pdf» và «… CN1.docx» (TLCNc_100)' },
    'Positive', DON_MC),

  K('HKG_GCN_37', 'Màn chờ: đổi tên inline trùng tên cùng đuôi → popup «Cập nhật tên tệp» đề xuất «_(1)» → Xác nhận → tên thêm «_(1)»',
    PRE_MC.concat([GO]), TDC('GCN_37', ' · CN1 = ' + F.pdfn('GCN_37', 'CN1.pdf') + ' · CN2 = ' + F.pdfn('GCN_37', 'CN2.pdf')),
    MCT('GCN_37'),
    [UPM('GCN_37', F.pdfn('GCN_37', 'CN1.pdf')), UPM('GCN_37', F.pdfn('GCN_37', 'CN2.pdf')), DOI_TEN('GCN_37', 'CN2.pdf') + ' → nhập ' + T('GCN_37', 'CN1') + ' → bấm tích V', 'Bấm «Xác nhận» trên popup'],
    { 3: 'Popup tiêu đề «Cập nhật tên tệp», nội dung «Tên tệp này đã tồn tại, bạn có muốn đổi tên thành QA-AUTOTEST GCN_37 <RUN_ID> CN1_(1) không?» (TLCNc_101) — chữ khác thì chép nguyên văn, ' + SPEC_MM,
      4: 'Dòng CN2 đổi thành «QA-AUTOTEST GCN_37 <RUN_ID> CN1_(1).pdf»; CN1.pdf giữ nguyên' },
    'Business rule', DON_MC),

  K('HKG_GCN_38', 'Màn chờ: popup trùng tên khi đổi tên inline → X rồi Hủy → giữ tên cũ',
    PRE_MC.concat([GO]), TDC('GCN_38', ' · CN1 = ' + F.pdfn('GCN_38', 'CN1.pdf') + ' · CN2 = ' + F.pdfn('GCN_38', 'CN2.pdf')),
    MCT('GCN_38'),
    [UPM('GCN_38', F.pdfn('GCN_38', 'CN1.pdf')), UPM('GCN_38', F.pdfn('GCN_38', 'CN2.pdf')), DOI_TEN('GCN_38', 'CN2.pdf') + ' → nhập ' + T('GCN_38', 'CN1') + ' → tích V → popup «Cập nhật tên tệp» → bấm X', DOI_TEN('GCN_38', 'CN2.pdf') + ' → nhập ' + T('GCN_38', 'CN1') + ' → tích V → popup → bấm «Hủy»'],
    { 3: 'Popup đóng, dòng vẫn CN2.pdf (TLCNc_103)', 4: 'Popup đóng, dòng vẫn CN2.pdf (TLCNc_104)' },
    'Negative', DON_MC),

  K('HKG_GCN_39', 'Màn chờ: đổi tên inline xóa đuôi («ảnh.png» → «ảnh») → ghi nhận hệ giữ đuôi hay không',
    PRE_MC.concat([GO]), TDC('GCN_39', ' · ' + F.png('GCN_39', 'ảnh.png')),
    MCT('GCN_39'),
    [UPM('GCN_39', F.png('GCN_39', 'ảnh.png')), DOI_TEN('GCN_39', 'ảnh.png') + ' → nếu ô có đuôi thì xóa «.png», để lại ' + T('GCN_39', 'ảnh') + ' → bấm tích V', 'Đọc tên dòng; bấm «Xem» rồi «Tải xuống» file'],
    { 3: GN('hệ giữ đuôi .png hay lưu tên không đuôi (TLCNc_102)') + '. File vẫn xem / tải được, tải về mở được bằng trình xem ảnh' },
    'Negative', DON_MC),

  K('HKG_GCN_40', 'Trong phòng: sửa CN1 — Hạn truy cập ngày hôm qua bị vô hiệu, chọn ngày mai → lưu',
    PRE_P, TDC('GCN_40', ' · CN1 = ' + F.pdf('GCN_40') + ' · Hạn truy cập: hôm qua (không chọn được) / hôm nay (ghi nhận Q-HKG-133) / ngày mai (R-61)'),
    CXTP('GCN_40'),
    [UPP('GCN_40', F.pdf('GCN_40')), SUA_P('GCN_40', 'CN1.pdf') + ' → đọc ô «Hạn truy cập» khi popup vừa mở → mở lịch «Hạn truy cập» → bấm ô ngày hôm qua', 'Bấm ô ngày hôm nay, đọc ô «Hạn truy cập» (chưa Lưu)', 'Chọn ngày mai → «Lưu»', 'Mở lại «Sửa» CN1, đọc Hạn truy cập'],
    { 2: 'Khi popup vừa mở ô «Hạn truy cập» trống (CN1 chưa đặt hạn — R-23); có giá trị → chép nguyên văn, ' + SPEC_MM + '. Ngày hôm qua bị vô hiệu (mờ, bấm không chọn được). Popup không có «Hạn truy cập» → ' + SPEC_MM + ', case Blocked',
      3: GHI('Q-HKG-133', 'ngày hôm nay chọn được hay bị vô hiệu (biên dưới của Hạn truy cập)'),
      5: 'Hạn truy cập = ngày mai dạng dd/mm/yyyy (TLCN_79–90, TPTDt_58)' },
    'Boundary', DON_P),

  // ───────── UC-04 Tài liệu cá nhân — gửi duyệt, thu hồi ─────────
  K('HKG_GCN_41', 'Màn chờ: Gửi Duyệt CN1 chưa gửi → «Chờ duyệt», nút đổi thành «Hủy Duyệt»; chu_tri thấy CN1 «Chờ duyệt» ở panel phiên',
    PRE_MC, TDC('GCN_41', ' · CN1 = ' + F.pdf('GCN_41')),
    MCT('GCN_41'),
    [UPM('GCN_41', F.pdf('GCN_41')), GDM('GCN_41', 'CN1.pdf'), 'Đọc dòng CN1, nút trên dòng và bộ đếm', QT('GCN_41') + ', đọc dòng CN1'],
    { 2: 'Không báo lỗi (chép toast nếu có)',
      3: 'CN1 «Chờ duyệt»; nút «Gửi Duyệt» đổi thành «Hủy Duyệt»; Chờ duyệt = 1 (TLCNc_135–138)',
      4: 'chu_tri thấy CN1 «Chờ duyệt» dưới ' + CD('GCN_41') + ', cột Thành phần chuẩn bị = «QA-AUTOTEST Thành viên»; Chờ duyệt = 1' },
    'State transition', DON_MC),

  K('HKG_GCN_42', 'Trong phòng: chưa chọn tài liệu thì không có nút Gửi duyệt; chọn CN2 → Gửi duyệt → «Chờ duyệt»',
    PRE_P, TDC('GCN_42', ' · CN2 = ' + F.docx('GCN_42')),
    CXTP('GCN_42'),
    [UPP('GCN_42', F.docx('GCN_42')), 'Chưa bấm dòng nào: đọc thanh nút của tab «Cá nhân»', 'Bấm chọn dòng ' + T('GCN_42', 'CN2.docx') + ' → đọc thanh nút', 'Bấm «Gửi duyệt»', 'Đọc dòng CN2'],
    { 2: 'Không có nút «Gửi duyệt» (hoặc nút mờ — TLP-3 gộp)', 3: 'Nút «Gửi duyệt» hiện (TLCN_112)', 5: 'CN2 «Chờ duyệt»' },
    'State transition', DON_P),

  K('HKG_GCN_43', 'Trong phòng: Gửi duyệt 1 file trong nhóm 2 file → chỉ file đó «Chờ duyệt»',
    PRE_P, TDC('GCN_43', ' · CN1 = ' + F.pdf('GCN_43') + ' · CN2 = ' + F.docx('GCN_43')),
    CXTP('GCN_43'),
    [NHOM_P('GCN_43'), 'Ở nhóm vừa tạo: «Thêm hành động» → «Thêm tài liệu» → chọn cùng lúc CN1.pdf và CN2.docx → «Xác nhận»', 'Mở nhóm, bấm chọn dòng CN1 → «Gửi duyệt»', 'Đọc trạng thái CN1, CN2 trong nhóm'],
    { 4: 'CN1 «Chờ duyệt», CN2 vẫn chưa gửi (TLCN_113)' },
    'State transition', NHOM_MOI(DON_P)),

  K('HKG_GCN_44', 'Trong phòng: Gửi duyệt cả nhóm → mọi file trong nhóm «Chờ duyệt»',
    PRE_P, TDC('GCN_44', ' · CN1 = ' + F.pdf('GCN_44') + ' · CN2 = ' + F.docx('GCN_44')),
    CXTP('GCN_44'),
    [NHOM_P('GCN_44'), 'Ở nhóm vừa tạo: «Thêm hành động» → «Thêm tài liệu» → chọn cùng lúc CN1.pdf và CN2.docx → «Xác nhận»', 'Bấm chọn dòng nhóm → «Gửi duyệt»', 'Đọc trạng thái CN1, CN2', QT1('GCN_44') + ', đọc tài liệu của ' + CD('GCN_44')],
    { 4: 'CN1 và CN2 đều «Chờ duyệt» (TLCN_114)', 5: 'chu_tri thấy cả CN1 và CN2 «Chờ duyệt»' },
    'State transition', NHOM_MOI(DON_P)),

  K('HKG_GCN_45', 'Trong phòng: thêm file thứ 3 vào nhóm đã gửi duyệt → file mới cũng «Chờ duyệt»',
    PRE_P, TDC('GCN_45', ' · CN1 = ' + F.pdf('GCN_45') + ' · CN2 = ' + F.docx('GCN_45') + ' · CN3 = ' + F.pdfn('GCN_45', 'CN3.pdf')),
    CXTP('GCN_45'),
    [NHOM_P('GCN_45'), 'Ở nhóm vừa tạo: «Thêm hành động» → «Thêm tài liệu» → chọn cùng lúc CN1.pdf và CN2.docx → «Xác nhận»', 'Bấm chọn dòng nhóm → «Gửi duyệt»', 'Ở nhóm: «Thêm hành động» → «Thêm tài liệu» → chọn CN3.pdf → «Xác nhận»', 'Đọc trạng thái CN3'],
    { 3: 'CN1, CN2 «Chờ duyệt»', 5: 'CN3 «Chờ duyệt» ngay khi thêm (TLCN_115)' },
    'State transition', NHOM_MOI(DON_P)),

  K('HKG_GCN_46', 'Màn chờ: bấm Gửi Duyệt 2 lần thật nhanh → chu_tri chỉ thấy 1 bản CN1 «Chờ duyệt»',
    PRE_MC.concat(['- ' + NET + ' TRƯỚC bước bấm Gửi Duyệt']), TDC('GCN_46', ' · CN1 = ' + F.pdf('GCN_46')),
    MCT('GCN_46'),
    [UPM('GCN_46', F.pdf('GCN_46')), 'Ở dòng CN1 bấm «Gửi Duyệt» 2 lần liên tiếp thật nhanh (double-click)', 'Đọc Network: số request gửi duyệt và mã phản hồi', QT('GCN_46') + ', đọc tài liệu của ' + CD('GCN_46')],
    { 3: 'Chép số request và mã; request thứ hai (nếu có) không 5xx',
      4: 'Chỉ 1 dòng CN1 «Chờ duyệt», Chờ duyệt = 1 (mục 13.1); ' + SAN },
    'Error handling', DON_MC),

  K('HKG_GCN_47', 'Màn chờ: gửi duyệt CN1 → người duyệt (chu_tri) nhận «Bạn có tài liệu mới cần duyệt!» — ghi nhận kênh và chữ',
    PRE_MC, TDC('GCN_47', ' · CN1 = ' + F.pdf('GCN_47') + ' · phiên tắt «Gửi Email» (BB) nên kênh email không quan sát được'),
    MCT('GCN_47'),
    [UPM('GCN_47', F.pdf('GCN_47')), GDM('GCN_47', 'CN1.pdf'), 'Đăng xuất, đăng nhập `chu_tri` → mở chuông thông báo trên header, đọc thông báo mới nhất'],
    { 3: GHI('Q-HKG-134', 'kênh (chuông / email / app) và chữ thông báo «Bạn có tài liệu mới cần duyệt!» (Note demo QTTL 04.10.2024); không có thông báo thì ghi «không thấy ở chuông»') },
    'Business rule', DON_MC),

  K('HKG_GCN_48', 'Màn chờ: CN1 Chờ duyệt → Hủy Duyệt (thu hồi) → về chưa gửi; chu_tri không còn thấy CN1 ở panel phiên',
    PRE_MC, TDC('GCN_48', ' · CN1 = ' + F.pdf('GCN_48')),
    MCT('GCN_48'),
    [UPM('GCN_48', F.pdf('GCN_48')), GDM('GCN_48', 'CN1.pdf'), 'Ở dòng CN1 bấm «Hủy Duyệt» (xác nhận nếu có hộp hỏi — chép nguyên văn)', 'Đọc dòng CN1 và bộ đếm', QT('GCN_48') + ', đọc tài liệu của ' + CD('GCN_48')],
    { 4: 'CN1 về chưa gửi; nút về «Gửi Duyệt»; Chờ duyệt = 0 (TLCN_116, TLCNc_139–142)', 5: 'chu_tri không còn thấy CN1; Chờ duyệt = 0' },
    'State transition', DON_MC),

  K('HKG_GCN_49', 'Trong phòng: CN1 Bị từ chối → Thu hồi → về chưa gửi; ghi nhận nút Gửi duyệt sau thu hồi',
    PRE_P.concat(PRE_DD).concat([GO]), TDC('GCN_49', ' · CN1 = ' + F.pdf('GCN_49') + ' · lý do `' + LY('GCN_49') + '`'),
    CXTP('GCN_49'),
    [UPP('GCN_49', F.pdf('GCN_49')), GDP('GCN_49', 'CN1.pdf'), TUCHOI_P('GCN_49', 'CN1.pdf', LY('GCN_49')), LAI_P + ', đọc trạng thái CN1', 'Bấm chọn dòng CN1 → «Thu hồi» (nhãn khác, vd «Hủy duyệt» → làm theo nhãn thật, ghi vào evidence; không có nút thu hồi → vế 6 Blocked, Spec mismatch)', 'Đọc dòng CN1 và thanh nút'],
    { 4: 'CN1 «Bị từ chối»', 6: 'CN1 về chưa gửi (TLCN_116–122). ' + GN('nút «Gửi duyệt» có hiện lại sau thu hồi không') },
    'State transition', DON_P),

  K('HKG_GCN_50', 'Trong phòng: CN1 Đã duyệt → Thu hồi → chờ chu_tri / thu_ky đồng ý; chu_tri đồng ý → CN1 rời phiên',
    PRE_P.concat(PRE_DD), TDC('GCN_50', ' · CN1 = ' + F.pdf('GCN_50')),
    CXTP('GCN_50'),
    [UPP('GCN_50', F.pdf('GCN_50')), GDP('GCN_50', 'CN1.pdf'), DUYET_P('GCN_50', 'CN1.pdf'), LAI_P + ', đọc trạng thái CN1', 'Bấm chọn dòng CN1 → «Thu hồi», đọc trạng thái', 'Ở cửa sổ 1 (`chu_tri`) tìm yêu cầu đồng ý thu hồi (chuông thông báo / panel Quản trị / panel Tài liệu trong phòng — ghi nơi thấy) → «Đồng ý»', QT1('GCN_50') + ', đọc tài liệu của ' + CD('GCN_50'), LAI_P + ', đọc trạng thái CN1'],
    { 4: 'CN1 «Đã duyệt»',
      5: 'Theo TLCN_117 CN1 chuyển sang trạng thái chờ đồng ý thu hồi (chép nhãn thật)',
      7: 'Theo R154 CN1 không còn trong phiên',
      8: 'CN1 về chưa gửi trong Tài liệu cá nhân. ' + GHI('Q-HKG-160', 'ai đồng ý (chủ trì hay thư ký) và ở màn nào; không tìm được yêu cầu đồng ý → vế 6–8 Blocked') },
    'State transition', DD(DON_P)),

  K('HKG_GCN_51', 'Trong phòng: CN1 Đã duyệt → Thu hồi → chu_tri từ chối thu hồi → CN1 giữ «Đã duyệt» trong phiên',
    PRE_P.concat(PRE_DD), TDC('GCN_51', ' · CN1 = ' + F.pdf('GCN_51')),
    CXTP('GCN_51'),
    [UPP('GCN_51', F.pdf('GCN_51')), GDP('GCN_51', 'CN1.pdf'), DUYET_P('GCN_51', 'CN1.pdf'), LAI_P + ' → bấm chọn dòng CN1 → «Thu hồi»', 'Ở cửa sổ 1 (`chu_tri`) tìm yêu cầu đồng ý thu hồi (ghi nơi thấy) → «Từ chối»', QT1('GCN_51') + ', đọc dòng CN1', LAI_P + ', đọc trạng thái CN1'],
    { 6: 'CN1 vẫn «Đã duyệt» trong phiên (TLCN_118, R155)',
      7: 'CN1 hiện «Đã duyệt» ở Tài liệu cá nhân. ' + GHI('Q-HKG-160', 'ai từ chối thu hồi và ở màn nào; không tìm được yêu cầu → vế 5–7 Blocked') },
    'State transition', DD(DON_P)),

  K('HKG_GCN_52', 'Màn chờ: CN1 Đã duyệt → Hủy Duyệt — ghi nhận có bước chờ chủ trì đồng ý không',
    PRE_MC.concat(PRE_DD), TDC('GCN_52', ' · CN1 = ' + F.pdf('GCN_52')),
    MCT('GCN_52'),
    [UPM('GCN_52', F.pdf('GCN_52')), GDM('GCN_52', 'CN1.pdf'), DUYET('GCN_52', 'CN1.pdf'), LAI_MC('GCN_52') + ', đọc dòng CN1', 'Ở dòng CN1 bấm «Hủy Duyệt» (có hộp hỏi thì chép nguyên văn rồi xác nhận)', 'Đọc dòng CN1; ' + QT('GCN_52') + ', đọc dòng CN1'],
    { 4: 'CN1 «Đã duyệt», có nút «Hủy Duyệt» (không có → ghi, vế 5–6 Blocked)',
      6: GHI('Q-HKG-160', 'màn chờ thu hồi thẳng hay chờ chủ trì / thư ký đồng ý (TLCNc_139–142 không nhắc)') },
    'State transition', DD(DON_MC)),

  K('HKG_GCN_53', 'Màn chờ: CN1 Bị từ chối kèm lý do → bấm «?» → hiện đúng lý do',
    PRE_MC.concat(PRE_DD).concat([GO]), TDC('GCN_53', ' · CN1 = ' + F.pdf('GCN_53') + ' · lý do `' + LY('GCN_53') + '`'),
    MCT('GCN_53'),
    [UPM('GCN_53', F.pdf('GCN_53')), GDM('GCN_53', 'CN1.pdf'), TUCHOI('GCN_53', 'CN1.pdf', LY('GCN_53')), LAI_MC('GCN_53') + ', đọc dòng CN1', 'Bấm «?» (Xem lý do từ chối) ở dòng CN1 (nhãn / icon khác → làm theo nhãn thật, ghi vào evidence; không có → vế 5 Blocked, Spec mismatch)'],
    { 4: 'CN1 «Bị từ chối», bộ đếm Từ chối = 1', 5: 'Hiện đúng lý do «' + LY('GCN_53') + '» (TLCN_123, TLCNc_143)' },
    'State transition', DON_MC),

  K('HKG_GCN_54', 'Màn chờ: CN1 Đã duyệt → không còn nút Gửi Duyệt',
    PRE_MC.concat(PRE_DD), TDC('GCN_54', ' · CN1 = ' + F.pdf('GCN_54')),
    MCT('GCN_54'),
    [UPM('GCN_54', F.pdf('GCN_54')), 'Đọc các nút ở dòng CN1 (đang chưa gửi)', GDM('GCN_54', 'CN1.pdf'), DUYET('GCN_54', 'CN1.pdf'), LAI_MC('GCN_54') + ', đọc các nút ở dòng CN1'],
    { 2: 'Có «Gửi Duyệt» (để vế sau có đối chứng — R-59)', 5: 'CN1 «Đã duyệt»; không có nút «Gửi Duyệt» (mục 16)' },
    'State transition', DD(DON_MC)),

  K('HKG_GCN_55', 'Màn chờ: CN1 Chờ duyệt → Sửa / Đổi tên → ghi nhận được hay bị khóa',
    PRE_MC.concat([GO]), TDC('GCN_55', ' · CN1 = ' + F.pdf('GCN_55') + ' · tên thử ' + T('GCN_55', 'đổi-khi-chờ')),
    MCT('GCN_55'),
    [UPM('GCN_55', F.pdf('GCN_55')), GDM('GCN_55', 'CN1.pdf'), 'Ở dòng CN1 (Chờ duyệt) đọc nút «Sửa», «Đổi tên»; còn bấm được thì bấm «Đổi tên» → nhập ' + T('GCN_55', 'đổi-khi-chờ') + ' → tích V', 'Đọc dòng CN1; ' + QT('GCN_55') + ', đọc tên CN1'],
    { 4: GN('tài liệu Chờ duyệt sửa / đổi tên được hay bị khóa (README §4.2 «thu hồi để sửa»); đổi được thì tên ở panel chu_tri có đổi theo không, trạng thái có giữ Chờ duyệt không') },
    'Error handling', DON_MC),

  K('HKG_GCN_56', 'Màn chờ: CN1 Bị từ chối → Gửi Duyệt lại không qua thu hồi → ghi nhận',
    PRE_MC.concat(PRE_DD).concat([GO]), TDC('GCN_56', ' · CN1 = ' + F.pdf('GCN_56') + ' · lý do `' + LY('GCN_56') + '`'),
    MCT('GCN_56'),
    [UPM('GCN_56', F.pdf('GCN_56')), GDM('GCN_56', 'CN1.pdf'), TUCHOI('GCN_56', 'CN1.pdf', LY('GCN_56')), LAI_MC('GCN_56') + ', đọc nút ở dòng CN1 (Bị từ chối)', 'Còn nút «Gửi Duyệt» thì bấm', 'Đọc dòng CN1; ' + QT('GCN_56') + ', đọc dòng CN1'],
    { 6: GHI('Q-HKG-160', 'Bị từ chối gửi lại thẳng được không, sau gửi trạng thái là gì (README §4.2)') },
    'State transition', DON_MC),

  K('HKG_GCN_57', 'Phiên Đã kết thúc → thanh_vien Gửi Duyệt tài liệu cá nhân → ghi nhận',
    PRE_P, TDC('GCN_57', ' · CN1 = ' + F.pdf('GCN_57')),
    CXTP('GCN_57'),
    [UPP('GCN_57', F.pdf('GCN_57')), 'Ở cửa sổ 1 (`chu_tri`, trong phòng) bấm «Kết thúc phiên họp» → xác nhận', 'Ở cửa sổ 2: ' + LAI_MC('GCN_57') + ', đọc badge trạng thái phiên và nút ở dòng CN1', 'Còn nút «Gửi Duyệt» thì bấm; đọc dòng CN1'],
    { 2: 'Phiên sang trạng thái kết thúc (chép badge). Không kết thúc được → vế 3–4 Blocked',
      4: GHI('Q-HKG-163', 'phiên Đã kết thúc còn gửi duyệt tài liệu cá nhân được không (D-09 chỉ chốt «không sửa phiên»)') },
    'State transition', DON_P),
];

Object.defineProperty(cases, 'H', { value: H, enumerable: false });
module.exports = cases;
