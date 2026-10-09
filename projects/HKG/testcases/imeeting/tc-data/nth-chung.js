// Helper riêng sheet «Nhắn tin & Hỗ trợ» (NTH). Không phải file case — nth.js gom nth-a, nth-b.
// Observed (KS wave 4 §1.6, wave 6 §6): icon thanh công cụ đáy «message» và «customer-service» (báo cáo không ghi số thứ tự — R-75).
// Observed KS 2026-10-09 (survey-wave7-2026-10-09T08-33-21 + T09-32-44, BAO-CAO §5): icon «Trò chuyện» (message) chỉ hiện toast «Tính năng đang phát triển», không panel (lượt 1; lượt 2 icon không còn trên thanh công cụ chu_tri, thu_ky — chưa kết luận);
// panel Hỗ trợ có tiêu đề «Hỗ trợ», 4 tab «Tất cả (0)» «Chưa xử lý (0)» «Đang xử lý (0)» «Đã hoàn thành (0)», rỗng «Chưa có yêu cầu hỗ trợ», chu_tri KHÔNG có nút tạo yêu cầu; ho_tro không vào được phòng khi phiên «Công bố» (L-02).
// Nút xử lý / ghi chú / trạng thái / xóa của Hỗ trợ vẫn CHƯA quan sát → nhãn kèm câu dự phòng (R-75).
const W = require('./_w7');
const { DN_ADMIN, GO, PRE_CB, TD_MOI, TIEU, TEN, MO_PHIEN, CB_NAY, ND2_NAY, XN, XN_TRUOC, BATDAU, THE, DON_PHIEN, SC3_CHAY, L02, NHAN_KHAC } = W;

const H = ' Phiên';
const PH = (m) => TIEU(m, H);
const P = [DN_ADMIN, '- ' + MO_PHIEN, GO, PRE_CB];
const TD = (m, them = '') => TD_MOI + ' · phiên ' + PH(m) + ' Công bố, hôm nay (Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro; nội dung `ND1 QA`, `ND2 QA`)' + them;

const DUNG = (m) => 'Dựng phiên Công bố hôm nay: ' + CB_NAY(m, ND2_NAY, H).join(' → ');
const OK_CB = (m) => 'Phiên ' + PH(m) + ' ở «Công bố»';

// Lối vào panel (icon Observed, panel chưa quan sát)
const MO_NT = 'thanh công cụ đáy bấm icon «message» (aria-label `message`, ngay trước `customer-service`, sau `team` — Observed KS 2026-10-08) → KS 2026-10-09: toast «Tính năng đang phát triển», chưa mở panel (CHAT_CHUA_DEV) — nếu panel mở thì nhãn bên trong theo màn thật, chép lại';
const MO_HT = 'thanh công cụ đáy bấm icon «customer-service» (aria-label `customer-service`, ngay sau `message`, trước `logout` cuối — Observed KS 2026-10-08) → panel Hỗ trợ [Observed KS 2026-10-09]: tiêu đề «Hỗ trợ», 4 tab «Tất cả (0)» «Chưa xử lý (0)» «Đang xử lý (0)» «Đã hoàn thành (0)», rỗng «Chưa có yêu cầu hỗ trợ» (nút bên trong dòng yêu cầu chưa quan sát — chép lại)';
const VAO_X = (ai, m) => XN(ai, m, H) + ' → «Tham gia phiên họp» (URL có `&join=1`)';
const OK_VAO = 'Phòng họp mở; thanh công cụ đáy có icon «customer-service» (Observed KS 2026-10-08, 2026-10-09). Icon «message»: có ở lượt 1 KS 2026-10-09, lượt 2 không còn trên thanh công cụ chu_tri, thu_ky — chưa kết luận, chép có / không. Chưa có icon → chờ qua Giờ bắt đầu đã đặt, F5; vẫn không có → Blocked (L-02), dừng case, vẫn dọn';
const S2 = (m) => [[DUNG(m), OK_CB(m)], [VAO_X('chu_tri', m), OK_VAO]];

// Phiên Đang diễn ra (R-66: người dự Xác nhận trước, chu_tri Bắt đầu) — chu_tri ở lại trong phòng ở cửa sổ chính
const DUNG_CHAY = (m, ds) => [
  [DUNG(m) + ' (Giờ bắt đầu / Giờ kết thúc chọn sau cùng khi điền form, R-78); tới bước Xác nhận mà đã qua Giờ bắt đầu → dọn, dựng lại, không chấm', OK_CB(m)],
  XN_TRUOC(m, ds, H),
  [BATDAU(m, H), 'Phiên «Đang diễn ra», chu_tri trong phòng. Phiên vẫn «Công bố» → Blocked (L-02), dừng case, vẫn dọn'],
];
// Người dự vào phòng ở cửa sổ 2 (ẩn danh)
const VAO2 = (ai, m) => 'Ở cửa sổ 2 (ẩn danh) đăng nhập `' + ai + '` → ' + THE(m, H) + ' → «Tham gia phiên họp» (URL có `&join=1`; đã Xác nhận ở bước dựng)';

// Chuỗi thao tác (nhãn panel chưa quan sát)
const GUI_TN = (nd) => 'Ở panel Nhắn tin gõ ' + nd + ' vào ô nhập tin nhắn → bấm nút gửi (chưa quan sát: nhãn / icon theo màn thật, chép lại; không có nút → nhấn Enter)';
const OK_TN = (nd) => 'Tin ' + nd + ' hiện cuối khung hội thoại kèm tên người gửi và giờ gửi (TGPH dòng 118, 121; chưa quan sát — chép bố cục và mọi nút trên tin); ô nhập trống lại';
const GUI_HT = (nd) => 'Ở panel Hỗ trợ bấm nút tạo yêu cầu (chưa quan sát: «Gửi yêu cầu hỗ trợ» / «Thêm mới» / icon «+» — nhãn theo màn thật, chép lại) → nhập ' + nd + ' vào ô nội dung → bấm gửi / lưu';
const OK_HT = (nd) => 'Yêu cầu ' + nd + ' hiện ở danh sách panel Hỗ trợ kèm trạng thái ban đầu, người gửi, giờ gửi (TGPH dòng 78, 80; chưa quan sát — chép tên trạng thái, mọi nút trên dòng)';
const F5 = 'Nhấn F5, vào lại phòng (URL có `&join=1`) → ';

// Dọn: tin / yêu cầu / nhóm xóa trước, rồi phiên (D-01, D-02, R-74). Chưa quan sát nút thu hồi / xóa.
const DON_TN = 'Thu hồi / xóa mọi tin `QA-AUTOTEST <MÃ> <RUN_ID>…` ở panel Nhắn tin bằng tài khoản đã gửi (chưa quan sát nút — theo màn thật, chép lại), mở lại panel xác nhận không còn (D-02); xóa mọi nhóm / hội thoại `QA-AUTOTEST <MÃ> <RUN_ID>…` đã tạo. Không xóa được → CLEANUP_FAILED, ghi nội dung và id vào evidence, vẫn dọn phiên, báo QA (Q-HKG-248: tin có mất theo phiên không)';
const DON_YC = 'Xóa mọi yêu cầu `QA-AUTOTEST <MÃ> <RUN_ID>…` ở panel Hỗ trợ bằng tài khoản đã gửi (chưa quan sát nút xóa — theo màn thật, chép lại; không có nút → ghi nội dung và id vào evidence), mở lại panel xác nhận không còn (D-02). Không xóa được → CLEANUP_FAILED, vẫn dọn phiên, báo QA (Q-HKG-250)';
const PHIEN = 'Đăng xuất, ' + DON_PHIEN.replace('Sau case (chạy bất kể kết quả): ', '');
const DON = 'Sau case (chạy bất kể kết quả): (1) ' + DON_TN + '. (2) ' + PHIEN;
const DON_HT = 'Sau case (chạy bất kể kết quả): (1) ' + DON_YC + '. (2) ' + PHIEN;
const DON_CHAY = 'Sau case (chạy bất kể kết quả): (1) ' + DON_TN + ' — làm trước khi kết thúc phiên. (2) ' + SC3_CHAY;
const DON_HT_CHAY = 'Sau case (chạy bất kể kết quả): (1) ' + DON_YC + ' — làm trước khi kết thúc phiên. (2) ' + SC3_CHAY;
const DON_TRANG = (loai, q) => 'Nếu bước gửi tạo ra ' + loai + ' trắng (số dòng tăng so với lúc đếm trước khi gửi): chụp dòng đó, ghi giờ + id request (Network) vào evidence; thu hồi / xóa đúng dòng đó bằng tài khoản đã gửi (nhận diện bằng số dòng trước / sau vì không có tiền tố); mở lại panel, số dòng trở về đúng số đã đếm (D-02). Không xóa được → CLEANUP_FAILED, ghi giờ + id, báo QA (' + q + ')';
const DON_RONG_TN = 'Sau case (chạy bất kể kết quả): (1) ' + DON_TRANG('tin', 'Q-HKG-248 mục e: tin có mất theo phiên không') + '. (2) ' + DON_TN + '. (3) ' + PHIEN;
const DON_RONG_YC = 'Sau case (chạy bất kể kết quả): (1) ' + DON_TRANG('yêu cầu', 'Q-HKG-250') + '. (2) ' + DON_YC + '. (3) ' + PHIEN;
const DON_CA_HAI = 'Sau case (chạy bất kể kết quả): (1) ' + DON_TN + '. (2) ' + DON_YC + '. (3) ' + PHIEN;
const DON_CA_HAI_CHAY = 'Sau case (chạy bất kể kết quả): (1) ' + DON_TN + '. (2) ' + DON_YC + ' — làm trước khi kết thúc phiên. (3) ' + SC3_CHAY;
// Tệp trong tin nhắn và Thư viện cá nhân (R-74): dọn trước khi xóa phiên
const DON_TV = 'Mở «Thư viện tài liệu» → «Thư viện cá nhân» của tài khoản đã thao tác → ô «Tìm kiếm Thư viện văn bản» gõ `<RUN_ID>` → chọn từng dòng `QA-AUTOTEST <MÃ> <RUN_ID>…` → «Xóa» → xác nhận → tìm lại → «Không có kết quả» (D-01, D-02). Còn → CLEANUP_FAILED';
const DON_TEP = 'Sau case (chạy bất kể kết quả): (1) ' + DON_TN + '. (2) ' + DON_TV + '. (3) ' + PHIEN;

const PRE_TV2 = '- Có cửa sổ ẩn danh (cửa sổ 2) cho người dự đăng nhập song song; cửa sổ chính giữ `chu_tri` trong phòng';
const PRE_L02 = [L02, PRE_TV2];
const PRE_PANEL = '- Panel Nhắn tin chưa mở được (toast «Tính năng đang phát triển», KS 2026-10-09); panel Hỗ trợ đã quan sát phần danh sách / tab / trạng thái rỗng, còn nút xử lý, ghi chú, đổi trạng thái, xóa chưa quan sát (R-75): nhãn nào khác mô tả → làm theo nhãn thật và chép lại; không có control → riêng vế đó Blocked, Spec mismatch. Nhắn tin / yêu cầu chỉ gửi với tiền tố `QA-AUTOTEST` (không gửi chữ không tiền tố)';
const PRE_GOC_TN = '- Bước gửi tin dùng thao tác của case gốc HKG_NTH_07 bước 4 (bước gửi tin). HKG_NTH_07 Failed/Blocked ở bước gửi → case này Blocked, không Failed (E-05)';
const PRE_GOC_HT = '- Bước tạo yêu cầu dùng thao tác của case gốc HKG_NTH_44 bước 4 (bước tạo yêu cầu). HKG_NTH_44 Failed/Blocked ở bước tạo → case này Blocked, không Failed (E-05)';

// Khai case gốc cho bước dùng thao tác của case khác (R-55)
const PRE_GOC = (ma, viec) => '- Bước ' + viec + ' dùng thao tác của case gốc HKG_NTH_' + ma + '. HKG_NTH_' + ma + ' Failed/Blocked ở bước đó → case này Blocked, không Failed (E-05)';
// Chấm Network khai ở tiên quyết (R-17, R-77)
const PRE_NET = '- Trước bước 1 mở F12 › Network, tick «Preserve log»; không đổi tab DevTools suốt case (R-17, R-77). Quên → vế Network Blocked, không Passed';
// Case chủ ý gửi nội dung trống / khoảng trắng (không có tiền tố) — ngoại lệ có cơ chế dọn riêng (D-01, D-02, R-54)
const PRE_PANEL_TRANG = PRE_PANEL.replace(/ Nhắn tin \/ yêu cầu chỉ gửi với tiền tố.*$/, ' Ngoại lệ có chủ ý của case này: gửi nội dung trống / khoảng trắng (không tiền tố) — chỉ gửi đúng nội dung ghi ở Test data, không gửi thêm chữ nào khác');

// API trái quyền (R-60, R-72, R-81)
const LAY_MAU = (thaoTac) => 'Ở cửa sổ chính (`chu_tri`, trong phòng, F12 › Network đã tick «Preserve log») ' + thaoTac + ' → chuột phải request `/api/…` vừa ghi (chép phương thức + URL + thân) → «Copy as fetch» (mẫu request thật, R-72)';
const KT_2XX = 'Nếu 2xx: tải lại panel ở cửa sổ chính — có dữ liệu mới / bị đổi / bị lộ → Failed (R-81; dòng thừa xóa ngay bằng `chu_tri`); không đổi gì → chép thân phản hồi, Blocked chờ QA';

// ───── Blocked sau KS 2026-10-09 (K-06): Nhắn tin chưa phát triển · Hỗ trợ không có nút tạo · ho_tro không vào phòng ─────
const CHAT_CHUA_DEV = '- [Blocked — tính năng chưa phát triển (KS 2026-10-09)] Icon «Trò chuyện» (`message`) bấm chỉ hiện toast «Tính năng đang phát triển», không mở panel Nhắn tin (lượt 1; lượt 2 icon không còn trên thanh công cụ chu_tri, thu_ky — chưa kết luận, Q-HKG-267). Bước 1 kiểm lại: toast → case Blocked (không Failed, E-05); panel mở được → chạy tiếp các bước cũ';
const HT_KHONG_TAO = '- [Blocked — không thấy nút tạo yêu cầu (KS 2026-10-09)] chu_tri mở panel Hỗ trợ không có nút «Thêm yêu cầu / Gửi yêu cầu / Thêm mới»; người tạo yêu cầu là ai chưa rõ (Q-HKG-268). Bước 1 kiểm lại: không có nút → case Blocked (không Failed, E-05); có nút → chạy tiếp các bước cũ';
const HT_KHONG_VAO = '- [Blocked — ho_tro chưa vào được phòng (KS 2026-10-09, L-02)] ho_tro đăng nhập, mở phiên «Công bố» chỉ thấy màn chờ, thanh công cụ đáy chỉ có «logout»; chu_tri, thu_ky vào được (Q-HKG-269). Bước 1 kiểm lại: vẫn chỉ màn chờ → case Blocked (không Failed, E-05); vào được phòng → chạy tiếp các bước cũ';
const CHAN = {
  NT: {
    pre: CHAT_CHUA_DEV,
    buoc: 'chu_tri đã trong phòng (chưa vào thì làm các bước dựng phiên / vào phòng bên dưới trước, rồi quay lại bước này) → bấm icon «Trò chuyện» (`message`) trên thanh công cụ đáy; chụp toast trong 3 giây, chép nguyên văn; chép URL và panel có mở không',
    ok: 'Toast «Tính năng đang phát triển», không mở panel [Observed KS 2026-10-09] → Blocked «tính năng chưa phát triển (KS 2026-10-09)»: dừng case, vẫn dọn (D-01, D-02), không Failed. Panel mở được → chạy tiếp các bước sau (nhãn theo màn thật, chép lại)',
  },
  HT_TAO: {
    pre: HT_KHONG_TAO,
    buoc: 'chu_tri đã trong phòng (chưa vào thì làm các bước dựng phiên / vào phòng bên dưới trước, rồi quay lại bước này) → bấm icon «customer-service» → tìm nút tạo yêu cầu («Thêm yêu cầu» / «Gửi yêu cầu» / «Thêm mới» / «+»); chụp panel',
    ok: 'Panel «Hỗ trợ» mở, 4 tab, rỗng «Chưa có yêu cầu hỗ trợ», KHÔNG có nút tạo yêu cầu [Observed KS 2026-10-09] → Blocked «không thấy nút tạo; người tạo yêu cầu là ai chưa rõ» (Q-HKG-268): dừng case, vẫn dọn, không Failed. Có nút tạo → chạy tiếp các bước sau',
  },
  HT_HOTRO: {
    pre: HT_KHONG_VAO,
    buoc: 'Ở cửa sổ ẩn danh đăng nhập `ho_tro` → mở phiên «Công bố» → «Tham gia phiên họp» (URL có `&join=1`); chép thanh công cụ đáy',
    ok: 'Chỉ màn chờ, thanh công cụ đáy chỉ có «logout» [Observed KS 2026-10-09] → Blocked (L-02 / chưa vào phòng): dừng case, vẫn dọn, không Failed. Vào được phòng và có icon «customer-service» → chạy tiếp các bước sau',
  },
};
// Dịch số bước +1 vì chèn bước kiểm chặn lên đầu: "bước N" / "bước N–M" trong bước, kỳ vọng, test data; trong tiền quyết chỉ đổi mã "HKG_NTH_xx bước N"
const DICH_BUOC = (str) => String(str).replace(/([Bb]ước )([0-9]+)(?:([–-])([0-9]+))?/g, (m, a, n, d, n2) => a + (Number(n) + 1) + (n2 ? d + (Number(n2) + 1) : ''));
const DICH_PRE = (str) => String(str).replace(/(HKG_NTH_[0-9]+ bước )([0-9]+)(?:([–-])([0-9]+))?/g, (m, a, n, d, n2) => a + (Number(n) + 1) + (n2 ? d + (Number(n2) + 1) : ''));
// chan(t, loai[], id, ten, pre, td, items, cov) — dựng case Blocked-có-điều-kiện: giữ nguyên các bước cũ (dịch số bước), chèn bước 1 kiểm chặn
function chan(t, loai, id, ten, pre, td, items, cov) {
  const kinds = loai.map((k) => CHAN[k]);
  const pre2 = kinds.map((k) => k.pre).concat([].concat(pre).map(DICH_PRE));
  const buoc1 = kinds.length === 1 ? kinds[0].buoc : kinds.map((k, i) => '(' + String.fromCharCode(97 + i) + ') ' + k.buoc).join('; ');
  const ok1 = kinds.length === 1 ? kinds[0].ok : kinds.map((k, i) => '(' + String.fromCharCode(97 + i) + ') ' + k.ok).join('. ');
  const items2 = items.map((it) => (Array.isArray(it) ? it.map((x) => (x ? DICH_BUOC(x) : x)) : DICH_BUOC(it)));
  return t(id, ten, pre2, DICH_BUOC(td), [['Kiểm chặn trước (E-03): ' + buoc1, ok1]].concat(items2), cov);
}

// Lá nào Blocked-có-điều-kiện vì lý do gì (KS 2026-10-09). Lá 02 (Hỗ trợ Observed), 03, 04 (chỉ vế Nhắn tin) sửa tay trong nth-a.js; 63 là lá mới.
const LOAI = {};
const dat = (ids, loai) => ids.forEach((n) => { LOAI['HKG_NTH_' + String(n).padStart(2, '0')] = loai; });
dat([1, 5, ...Array.from({ length: 37 }, (_, i) => i + 7), 54, 56, 57, 60], ['NT']); // 07–43
dat([44, 46, 47, 48, 52, 53, 55], ['HT_TAO']);
dat([6, 59], ['NT', 'HT_TAO', 'HT_HOTRO']);
dat([45, 49, 50, 51, 58], ['HT_TAO', 'HT_HOTRO']);
dat([61], ['HT_HOTRO']);
dat([62], ['NT', 'HT_TAO']);
// t cục bộ: lá có trong LOAI thì chèn bước kiểm chặn, còn lại dựng như cũ
const tChan = (t) => (id, ...a) => (LOAI[id] ? chan(t, LOAI[id], id, ...a) : t(id, ...a));

module.exports = {
  LOAI, tChan, CHAT_CHUA_DEV, HT_KHONG_TAO, HT_KHONG_VAO, CHAN, chan,
  H, PH, P, TD, DUNG, OK_CB, MO_NT, MO_HT, VAO_X, OK_VAO, S2, DUNG_CHAY, VAO2,
  GUI_TN, OK_TN, GUI_HT, OK_HT, F5, DON_TN, DON_YC, DON, DON_HT, DON_CHAY, DON_HT_CHAY, DON_CA_HAI, DON_CA_HAI_CHAY, DON_TV, DON_TEP,
  PRE_TV2, PRE_L02, PRE_PANEL, PRE_GOC_TN, PRE_GOC_HT, LAY_MAU, KT_2XX, TEN,
  PRE_GOC, PRE_NET, PRE_PANEL_TRANG, DON_TRANG, DON_RONG_TN, DON_RONG_YC, PHIEN,
};
