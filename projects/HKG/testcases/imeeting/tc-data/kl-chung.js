// Helper riêng sheet «Kết luận» (KL). Không phải file case — kl.js chỉ gom kl-a, kl-b.
// Nhãn theo khảo sát results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md §4 (chu_tri, panel Điều hành › tab «Kết luận», phiên còn Công bố) và §6 (icon thanh công cụ đáy).
// Tạo / sửa / xóa kết luận, popup «Tạo văn bản kết luận» CHƯA quan sát → mọi nhãn của chúng kèm câu dự phòng (R-75).
const W = require('./_w6');
const { DN_ADMIN, GO, PRE_CB, TD_MOI, TIEU, TEN, MO_PHIEN, CB_NAY, ND2_NAY, XN, MC, XN_TRUOC, BATDAU, THE, SC3_CHAY, DON_PHIEN, DON_THU_VIEN, L02, NHAN_KHAC } = W;

const H = ' Phiên';
const PH = (m) => TIEU(m, H);
const P = [DN_ADMIN, '- ' + MO_PHIEN, GO, PRE_CB];
const TD = (m, them = '') => TD_MOI + ' · phiên ' + PH(m) + ' Công bố, hôm nay (Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro; nội dung `ND1 QA`, `ND2 QA`) · kết luận dạng ' + TEN(m, '<hậu tố>') + them;
const KL = (m, hau) => TEN(m, hau);

// Dựng phiên Công bố hôm nay (giờ bắt đầu = hiện tại + 10 phút) — khảo sát vào phòng rồi chờ qua giờ bắt đầu, F5 mới mở tab (survey-wave6.js:587, :619); chưa chứng minh tab có trước giờ bắt đầu
const DUNG = (m) => 'Dựng phiên Công bố hôm nay: ' + CB_NAY(m, ND2_NAY, H).join(' → ');
const OK_CB = (m) => 'Phiên ' + PH(m) + ' ở «Công bố»';
const MO_TAB = 'thanh công cụ đáy bấm icon Điều hành (aria-label «solution») → panel Điều hành → tab «Kết luận»';
// Lần đầu vào phòng: Xác nhận tham gia rồi Tham gia phiên họp
const VAO = (ai, m) => XN(ai, m, H) + ' → «Tham gia phiên họp» (URL có `&join=1`) → ' + MO_TAB;
// Đã xác nhận ở bước trước — chỉ vào lại phòng
const VAO_LAI = (ai, m) => MC(ai, m, H) + ' → «Tham gia phiên họp» (URL có `&join=1`) → ' + MO_TAB;
const OK_VAO = 'Panel Điều hành có tab «Diễn biến», «Kết luận» (Observed KS 2026-10-08 — quan sát sau khi đã qua Giờ bắt đầu). Chưa qua Giờ bắt đầu mà không có nút «Tham gia phiên họp» / panel / tab → chờ tới khi qua Giờ bắt đầu đã đặt, F5, mở lại tab rồi mới kết luận; vẫn không có → Blocked (L-02), dừng case, vẫn dọn';

// Thao tác trên tab Kết luận (chưa quan sát nút lưu / sửa / xóa)
const LUU_KL = 'bấm nút lưu / gửi cạnh ô (chưa quan sát: nhãn theo màn thật, chép lại; không có nút → nhấn Enter)';
const MO_O = 'Ở tab «Kết luận»: ô «Nhập kết luận...» chưa hiện thì bấm «Tạo kết luận»';
const TAO = (nd) => MO_O + ' → nhập ' + nd + ' → ' + LUU_KL;
const OK_TAO = (nd) => 'Dòng kết luận ' + nd + ' hiện ở danh sách tab «Kết luận»; chép mọi nút trên dòng';
const SUA = (cu) => 'Ở dòng kết luận ' + cu + ' bấm nút sửa (chưa quan sát: icon bút / «Sửa» / menu ⋯ — nhãn theo màn thật, chép lại; không có → Blocked)';
const XOA = (nd) => 'Ở dòng kết luận ' + nd + ' bấm nút xóa (chưa quan sát — nhãn theo màn thật, chép lại); có hộp xác nhận thì chép nguyên văn câu hỏi rồi bấm xác nhận';
const TIM = (kw) => 'Ô «Tìm kiếm kết luận» xóa hết, gõ ' + kw + ' → Enter';
const CHON_ND = (nd) => 'Bấm select «Nội dung: …» → chọn «' + nd + '» (nhãn khác → chép lại)';
const MO_VB = 'Bấm «Tạo văn bản kết luận» → popup văn bản kết luận (chưa quan sát; ' + NHAN_KHAC + ')';
const LUU_VB = (ten) => 'Ở popup bấm «Lưu» → popup đặt tên (nếu có) nhập ' + ten + ' → xác nhận';
const CT_KL = 'chữ phải đúng chính tả tiếng Việt (KL_3, D-29): sai chính tả → Failed phần này';

// Tiên quyết case gốc (R-55, R-71, R-79)
const PRE_TAO = '- Bước tạo kết luận dùng thao tác của case gốc HKG_KL_11 bước 3 (Q-HKG-206 chưa chốt). Bước 3 không tạo được dòng, hoặc build chặn tạo khi phiên Công bố → case này Blocked, không Failed (E-05); HKG_KL_11 Failed ở vế khác không chặn case này';
const PRE_SUA = '- Nút sửa trên dòng xác định theo HKG_KL_28 (chưa quan sát). HKG_KL_28 Failed/Blocked → case này Blocked, không Failed';
const PRE_XOA = '- Nút xóa trên dòng xác định theo HKG_KL_33 (chưa quan sát). HKG_KL_33 Failed/Blocked → case này Blocked, không Failed';
const PRE_VB = '- Popup «Tạo văn bản kết luận» xác định theo HKG_KL_56 bước 3 (chưa quan sát). Bước 3 của HKG_KL_56 không mở được popup → case này Blocked, không Failed. HKG_KL_56 Failed ở vế nội dung / chính tả (bước 4) không chặn case này (R-71)';
const PRE_LUU_VB = '- Lưu văn bản theo HKG_KL_57 bước 4. Bước 4 không ra văn bản ở tab «Kết luận» → case này Blocked, không Failed; HKG_KL_57 Failed ở vế F5 không chặn case này';
const PRE_TV2 = '- Có cửa sổ ẩn danh (cửa sổ 2) cho người dự đăng nhập song song; cửa sổ chính giữ `chu_tri` trong phòng';
const PRE_L02 = [L02, PRE_TV2];

// Phiên Đang diễn ra: Công bố → người dự Xác nhận trước (R-66) → chu_tri Bắt đầu, đứng ở tab Kết luận
const DUNG_CHAY = (m, ds) => [
  [DUNG(m) + ' (Giờ bắt đầu / Giờ kết thúc chọn sau cùng khi điền form, R-78); tới bước Xác nhận mà đã qua Giờ bắt đầu → dọn, dựng lại, không chấm', OK_CB(m)],
  XN_TRUOC(m, ds, H),
  [BATDAU(m, H) + ' → ' + MO_TAB, 'Phiên «Đang diễn ra», tab «Kết luận» mở. Phiên vẫn «Công bố» → Blocked (L-02), dừng case, vẫn dọn'],
];
// Người dự vào phòng ở cửa sổ 2 (chưa quan sát nơi người dự xem kết luận)
const VAO2 = (ai, m) => 'Ở cửa sổ 2 (ẩn danh) đăng nhập `' + ai + '` → ' + THE(m, H) + ' → «Tham gia phiên họp» (URL có `&join=1`) → tìm nơi hiện kết luận (icon Điều hành › tab «Kết luận», hoặc icon khác — chưa quan sát với người dự; chép lại các icon thanh công cụ đáy)';

// Dọn: kết luận / văn bản xóa trước, thư viện trước khi xóa phiên (R-74), rồi phiên (D-01, D-02)
const DON_KL = 'xóa mọi kết luận và văn bản kết luận `QA-AUTOTEST <MÃ> <RUN_ID>…` còn ở tab «Kết luận» bằng `chu_tri` (đang ở tài khoản khác thì đăng xuất, đăng nhập `chu_tri` → vào phòng → panel Điều hành › tab «Kết luận»); không xóa được → ghi nội dung vào evidence, vẫn dọn phiên';
const PHIEN = 'Đăng xuất, ' + DON_PHIEN.replace('Sau case (chạy bất kể kết quả): ', '');
const DON = 'Sau case (chạy bất kể kết quả): (1) ' + DON_KL + '. (2) ' + PHIEN;
const DON_VB = 'Sau case (chạy bất kể kết quả): (1) ' + DON_KL + '. (2) Văn bản có thể đã vào thư viện (R-74): ' + DON_THU_VIEN.replace('Sau đó ', '') + '. (3) ' + PHIEN;
const DON_CHAY = 'Sau case (chạy bất kể kết quả): (1) ' + DON_KL + ' — làm trước khi kết thúc phiên. (2) ' + SC3_CHAY;

// API trái quyền (R-60, R-72, R-81): xác thực `Authorization: Bearer` của chính ứng dụng
const LAY_MAU = (thaoTac) => 'Ở cửa sổ chính (`chu_tri`, tab «Kết luận», F12 › Network đã tick «Preserve log») ' + thaoTac + ' → chuột phải request `/api/…` vừa ghi kết luận (chép phương thức + URL) → «Copy as fetch» (mẫu request thật, R-72)';
const KT_2XX = 'Nếu 2xx: tải lại tab «Kết luận» ở cửa sổ chính — có dòng mới / bị đổi / bị mất → Failed (R-81; dòng thừa xóa ngay bằng `chu_tri`); không đổi gì → chép thân phản hồi, Blocked chờ QA';

// Nhóm KL_RT (R-69): case trình soạn văn bản chỉ soạn thử rồi Hủy — HKG_KL_71 dựng, HKG_KL_87 dọn
const RT = 'KL_RT';
const TD_RT = 'Phiên dùng chung ' + PH(RT) + ' Công bố hôm nay (case đầu nhóm HKG_KL_71 tạo trong lượt, tiền tố QA-AUTOTEST — R-69: các case nhóm chỉ soạn thử rồi Hủy, không Lưu văn bản) · chữ soạn thử là dữ liệu thăm dò';
const PRE_RT = '- Nhóm KL_RT: dùng phiên ' + PH(RT) + ' do HKG_KL_71 dựng (bước 1–2). Thứ tự chạy: HKG_KL_71 → HKG_KL_72…86 → HKG_KL_87. Chạy lẻ mà chưa có phiên → làm bước 1–2 của HKG_KL_71 trước, cuối case dọn theo bước cuối của HKG_KL_87. Không Lưu văn bản nào trong nhóm. Nhóm phải chạy xong trước Giờ kết thúc phiên (+2 giờ); quá giờ mà phòng không vào được → các case còn lại Blocked, dọn theo HKG_KL_87, dựng lại ở lượt sau';
const PRE_CU = '- Công cụ trong case không có trên thanh công cụ của popup → riêng vế đó Blocked, Spec mismatch (report viết cho thư viện soạn thảo UI cũ); chép lại thanh công cụ thật';
const VAO_RT = 'Ở cửa sổ chính: đang ở `chu_tri` trong phòng ' + PH(RT) + ' thì giữ nguyên; chưa thì ' + VAO_LAI('chu_tri', RT);
const SOAN = (chu) => 'Đặt con trỏ cuối vùng soạn thảo của popup, Enter xuống dòng mới, gõ ' + chu;
const HUY_RT = 'Bấm «Hủy» / X đóng popup văn bản, không Lưu. Không dọn phiên — case cuối nhóm HKG_KL_87 dọn (R-69); chạy lẻ → dọn theo bước cuối của HKG_KL_87';
const DON_RT = DON.split('<MÃ>').join(RT).split('<MA>').join(RT);

module.exports = {
  H, PH, P, TD, KL, DUNG, OK_CB, MO_TAB, VAO, VAO_LAI, OK_VAO,
  LUU_KL, MO_O, TAO, OK_TAO, SUA, XOA, TIM, CHON_ND, MO_VB, LUU_VB, CT_KL,
  PRE_TAO, PRE_SUA, PRE_XOA, PRE_VB, PRE_LUU_VB, PRE_TV2, PRE_L02, DUNG_CHAY, VAO2,
  DON_KL, DON, DON_VB, DON_CHAY, LAY_MAU, KT_2XX,
  RT, TD_RT, PRE_RT, PRE_CU, VAO_RT, SOAN, HUY_RT, DON_RT,
};
