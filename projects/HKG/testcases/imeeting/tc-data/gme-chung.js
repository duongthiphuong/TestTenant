// Hằng số dùng chung của sheet «Giấy mời & Email» (HKG_GME_) — chỉ sheet này dùng.
// Nhãn theo khảo sát results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md §1–2 (R-75).
const W = require('./_w6');
const { TIEU, TAOP, TP, TEN, DN_ADMIN, MO, GO, SUA_PHIEN, LUU_PHIEN, FX, FTEN, NHAN_KHAC, FX_PRE } = W;
// DON_PHIEN / DON_THU_VIEN của _w6 ghi `<MA>` — bản cục bộ dùng `<MÃ>` như các sheet khác (Jordan W6 #21)
const DON_PHIEN = W.DON_PHIEN.replace(/<MA>/g, '<MÃ>');
const DON_THU_VIEN = W.DON_THU_VIEN.replace(/<MA>/g, '<MÃ>');

// ───── Phiên ─────
// Công bố thẳng (blueprint §1, D-25), thành phần chuẩn D-22, Gửi Email tắt; title `QA-AUTOTEST <MÃ> <RUN_ID> Phiên` khớp SUA_PHIEN
const CONG_BO = ' → bấm «Công bố» ở chân trang (admin có quyền Duyệt → phiên sang «Công bố» thẳng, D-25; tương đương `POST /api/meeting-config/create-and-approve-publish` như khảo sát 2026-10-08) → dòng phiên ở danh sách có trạng thái «Công bố»';
const TAO_NHAP = (m, extra = '', hau = ' Phiên') => TAOP(m, TP + extra, hau);
const DUNG = (m, extra = '', hau = ' Phiên') => 'Ở «Phiên họp»: ' + TAO_NHAP(m, extra, hau).replace(' → bấm «Lưu» ở chân trang (phiên ở Bản nháp)', CONG_BO);
const MO_FORM = (m) => SUA_PHIEN(m) + ' → tab «Thông tin phiên họp» → bấm «Cấu hình nâng cao»';
const MO_LAI = (m) => MO_FORM(m) + ' (mở lại để đọc giá trị đã lưu)';
const DONG_KL = 'Bấm «Đóng» form phiên, không Lưu (có hộp hỏi bỏ thay đổi → chọn bỏ, chép chữ hộp hỏi)';
const LUU = LUU_PHIEN;
const LUU_OK = 'Toast «Cập nhật phiên họp thành công»';
const KHOI_KS = '- Tiên quyết: HKG_GME_02 đã chạy. Phiên dựng theo blueprint §1: `admin_A` tạo phiên rồi bấm «Công bố» thẳng (D-25), hoặc `POST /api/meeting-config/create-and-approve-publish` (đường khảo sát 2026-10-08 đã dùng). Khảo sát 2026-10-08 thấy khối «Giấy mời» và «Cấu hình gửi Email» ở form «Cập nhật phiên họp» của phiên Công bố dựng theo đường này; khảo sát không mở form Sửa của phiên Bản nháp. Bước dựng không ra trạng thái «Công bố», hoặc form «Cập nhật phiên họp» không có khối «Giấy mời» / «Cấu hình gửi Email» → case Blocked, không Failed (R-55, R-75)';
const P = [DN_ADMIN, MO, GO, KHOI_KS];
const PF = P.concat([FX_PRE]);
const TD = (m, them = '') => W.TD_MOI + ' · phiên ' + TIEU(m, ' Phiên') + ' (Công bố, Gửi Email tắt, thành phần chu_tri · thu_ky · thanh_vien · ho_tro)' + them;
// Chính tả theo đúng dòng spec của khối email (thay CHINH_TA của _w5 vốn trích spec phiếu — Jordan W6 #22)
const CHINH_TA_E = (ref) => 'chữ phải đúng chính tả tiếng Việt (' + ref + ', D-29): sai chính tả → Failed phần này';

// ───── Tệp giấy mời ─────
// Tệp Word tạo lúc chạy (dữ liệu thăm dò, K-02): fixture docx dùng chung chỉ là container, chưa xác minh mở được bằng Office
const DOCX = (m, hau = 'GM') => FTEN(m, hau + '.docx');
const DOCX_TD = (m, hau = 'GM') => 'tệp Word ' + DOCX(m, hau) + ' tạo lúc chạy bằng Word / LibreOffice, nội dung một dòng `Giấy mời QA ' + m + ' <RUN_ID> ' + hau + '`';
const FXT = (m, rel, ten) => FTEN(m, ten) + ' = bản sao ' + FX(rel) + ' đổi tên';
const CHON_TEP = (file) => 'Bấm «Cấu hình nâng cao» → vùng «Kéo thả tập giấy mời vào đây hoặc nhấn để chọn tệp từ máy tính» → chọn ' + file;
const CHO_OK = (n = 1) => 'Thấy «Đã thêm ' + n + ' giấy mời» và tên tệp (quan sát 2026-10-22)';
const TAI_LEN = (file) => CHON_TEP(file) + ' (thấy «Đã thêm 1 giấy mời»)';
const TAI_OK = (ten) => 'Modal đóng; bảng Giấy mời thêm dòng có Tiêu đề chứa ' + ten + ' (ghi lại có kèm đuôi tệp không); dòng có «Sửa tên giấy mời · Sửa · Thêm vào thư viện cá nhân · Xem · Tải xuống · Xóa» (Observed)';
const DONG = (ten) => 'dòng ' + ten + ' ở bảng Giấy mời';
const NGOAI = '`Không đúng định dạng cho phép: doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg`';
const CHAN = (ten, moc = false) => 'Toast ' + NGOAI + ' (Observed với .exe; ' + (moc ? 'chữ khác → chép nguyên văn, đây là mốc chữ toast cho các case chặn đuôi khác' : 'chữ khác → chép, so ở HKG_GME_55') + '); không có dòng ' + ten + ' ở «File chờ xác nhận»';

// ───── Trình soạn giấy mời (Syncfusion DocumentEditor — Observed) ─────
const PRE_EN = '- Nhãn công cụ trình soạn là tiếng Anh (Observed: Open · Mở biểu mẫu · Cập nhật thông tin · Undo · Redo · Image · Table · Link · Bookmark · Table of Contents · Find · Xuất · Xuất PDF). Case gọi theo nhãn thật; lệch nhãn spec chấm ở HKG_GME_15, không chấm lại';
const MO_TS = 'Bấm «Cấu hình nâng cao» → «Tạo mới giấy mời từ biểu mẫu» → trình soạn «Tạo mới giấy mời họp»';
const GO_TS = (m, hau = 'GM') => 'Bấm vào vùng soạn, gõ `Giấy mời QA ' + m + ' <RUN_ID> ' + hau + '`';
const LUU_TS = (ten) => '«Lưu» ở chân trình soạn → popup «Thông tin giấy mời» → ô «Tên giấy mời *» = ' + ten + ' → bấm nút lưu của popup (chép nhãn thật)';
const TAO_GM = (m, hau = 'GM') => MO_TS + ' → ' + GO_TS(m, hau).replace('Bấm', 'bấm') + ' → ' + LUU_TS(TEN(m, hau));
const TAO_OK = (ten) => 'Trình soạn đóng; bảng Giấy mời có ' + DONG(ten);
const SUA_GM = (ten) => 'Ở ' + DONG(ten) + ' bấm «Sửa»';
const PRE_BM = '- Cần ≥ 1 biểu mẫu giấy mời ở «Mở biểu mẫu» (dữ liệu nghiệp vụ, không tự tạo — màn Cấu hình biểu mẫu không có trên menu iMeeting, Q-HKG-45, Q-HKG-38). Danh sách rỗng → case Blocked. Ghi tên biểu mẫu đầu = BM_A (biểu mẫu thứ hai nếu có = BM_B)';
const PRE_BM5 = '- BM_A phải có các trường dữ liệu tự động Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, Tất cả nội dung họp (điều kiện của BMTPH_53, BMTPH_54, BMTPH_72). Không biểu mẫu nào có đủ 5 trường hoặc không xác định được → case Blocked, không Failed';
// 5 trường tự động BMTPH_53 so với phiên vừa dựng (Jordan W6 #3)
const KV_5TRUONG = 'Giấy mời có đủ Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, nội dung họp khớp đúng giá trị của phiên vừa dựng (BMTPH_53, BMTPH_54, BMTPH_72); thiếu hoặc sai một trường → Failed';
const MO_BM = (bm = 'BM_A') => 'Bấm «Mở biểu mẫu» → chọn ' + bm + ' (chép nhãn hộp chọn)';
const XAC_BM = 'Popup «Xác nhận cập nhật biểu mẫu»: nội dung «Thao tác này sẽ thay đổi thông tin trước đó. Bạn có chắc chắn không?», có nút xác nhận và Hủy (BMTPH_50 — chép nhãn nút thật)';

// ───── Xem / xóa ─────
const XEM = (ten) => 'Ở ' + DONG(ten) + ' bấm «Xem»';
const XOA = (ten) => 'Ở ' + DONG(ten) + ' bấm «Xóa»';
const POP_XOA = (ten) => 'Popup «Bạn có chắc chắn muốn xóa giấy mời ' + ten + ' không?», nút «Hủy» · «Xóa» (BMTPH_34; tiêu đề trong câu = đúng dòng đã bấm)';
const PRE_XEM = '- Dialog xem trước chưa quan sát (KS 2026-10-08 chỉ thấy nút «Xem»); nhãn icon theo spec BMTPH_82 — ' + NHAN_KHAC;
const THEM_TV = (ten) => 'Ở ' + DONG(ten) + ' bấm «Thêm vào thư viện cá nhân»';
const TV_CN = 'Menu trái «Thư viện tài liệu» → nhấp đúp dòng «Thư viện cá nhân» (bấm cây không đổi đường dẫn — KS §5) → ô «Tìm kiếm Thư viện văn bản» gõ `<RUN_ID>`';

// ───── Email ─────
const BAT = 'Ở khối «Cấu hình gửi Email» bật công tắc «Gửi Email» (đang Tắt — Observed)';
const KS_EMAIL = '- Phần mở ra khi bật «Gửi Email» (ô «Tiêu đề email», nút «Chọn mẫu email», sidebar mẫu, trình soạn nội dung) chưa quan sát (KS 2026-10-08 §2); nhãn theo spec CHGES — ' + NHAN_KHAC;
const KHONG_LUU = 'Không bấm «Lưu» khi «Gửi Email» Bật (tránh gửi mail thật — Q-HKG-25): tắt công tắc «Gửi Email» → ' + DONG_KL;
const PRE_MAIL = '- Case bấm «Lưu» khi «Gửi Email» Bật: chỉ chạy khi QA đã chốt được gửi mail trên dev và có hộp thư test nhận mail của thành phần phiên (Q-HKG-25). Chưa có → case Blocked, không bấm «Lưu»';
const PE = P.concat([KS_EMAIL]);
const PEM = PE.concat([PRE_MAIL]);
const O_TE = 'ô «Tiêu đề email»';
const VS = 'vùng soạn nội dung email';
const PRE_MAU = '- Cần ≥ 2 mẫu email có sẵn trong sidebar «Chọn mẫu email» (dữ liệu nghiệp vụ, không tự tạo — màn quản lý mẫu không có trên menu iMeeting, Q-HKG-45). Ghi tiêu đề 2 mẫu đầu = MAU_A, MAU_B. Sidebar rỗng → case Blocked';
const MO_MAU = 'Bấm «Chọn mẫu email» → sidebar danh sách mẫu email mở';
const CHON_MAU = (x) => MO_MAU + ' → bấm mẫu ' + x;
const TIM_MAU = (kw) => 'Ở ô Tìm kiếm của sidebar xóa hết, gõ ' + kw + ' → Enter';
// Bật Email rồi mở sẵn trình soạn: dùng cho nhóm trình soạn nội dung email (không Lưu)
const VAO_TS = (m) => [DUNG(m), MO_FORM(m).replace(' → cuộn tới khối «Giấy mời»', ' → cuộn tới khối «Cấu hình gửi Email»'), [BAT, 'Hiện ' + O_TE + ' và ' + VS + ' (CHGES_2)'], 'Bấm vào ' + VS];

// ───── Dọn ─────
const DON = DON_PHIEN;
// R-74: thư viện dọn TRƯỚC khi xóa phiên
const DON_TV = 'Sau case (chạy bất kể kết quả): (1) ' + DON_THU_VIEN.replace(/^Sau đó /, '') + '. (2) ' + DON_PHIEN.replace(/^Sau case \(chạy bất kể kết quả\): /, '');

module.exports = {
  CONG_BO, TAO_NHAP, DUNG, MO_FORM, MO_LAI, DONG_KL, LUU, LUU_OK, KHOI_KS, P, PF, TD, CHINH_TA_E,
  DOCX, DOCX_TD, FXT, CHON_TEP, CHO_OK, TAI_LEN, TAI_OK, DONG, NGOAI, CHAN,
  PRE_EN, MO_TS, GO_TS, LUU_TS, TAO_GM, TAO_OK, SUA_GM, PRE_BM, PRE_BM5, KV_5TRUONG, MO_BM, XAC_BM,
  XEM, XOA, POP_XOA, PRE_XEM, THEM_TV, TV_CN,
  BAT, KS_EMAIL, KHONG_LUU, PRE_MAIL, PE, PEM, O_TE, VS, PRE_MAU, MO_MAU, CHON_MAU, TIM_MAU, VAO_TS,
  DON, DON_TV,
};
