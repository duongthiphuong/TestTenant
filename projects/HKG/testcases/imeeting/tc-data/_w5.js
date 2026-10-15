// Hằng số + hàm dựng case wave 5 (Phiếu). Nhóm, priority, kỹ thuật, ref lấy từ w5-plan.js theo ID — không gõ tay (R-53).
// Blueprint: ../blueprint_wave5_Phieu_20261008.md (QA duyệt §13 2026-10-08 · D-27, D-28, D-29)
// Observed khảo sát: projects/HKG/results/survey-wave5-2026-10-08T08-13-49/BAO-CAO-KHAO-SAT.md
const PLAN = require('./w5-plan');
const W3 = require('./_w3');
const C = require('./_chung');

const MAP = {};
for (const s of PLAN) {
  let i = 0;
  s.ucs.forEach((u, ui) => u.branches.forEach((b) => b.items.forEach((it) => {
    i++;
    const id = s.prefix + String(i).padStart(2, '0');
    MAP[id] = {
      sheet: s.sheet,
      leaf: it[0],
      group: `UC-${String(ui + 1).padStart(2, '0')} ${u.name} › [${b.tag}] ${b.name}`,
      p: it[1],
      tag: it[3] || b.tag.split('/')[0],
      ref: (it[2] || '').replace(/★happy\s*·?\s*/, '').trim() || 'blueprint wave 5',
    };
  })));
}
// Case bổ sung theo D-39 sau review H-01: tách hướng 2 khỏi PLP_57, giữ ID đã nêu trong decisions.md.
MAP.HKG_PLP_57b = {
  ...MAP.HKG_PLP_57,
  leaf: 'Hủy phiên khi phiếu đang chạy → chọn «Đi đến màn phiếu»',
  ref: 'D-39 · Q-HKG-182 · bổ sung sau review H-01',
};

// k(id, tên, tiên quyết, test data, bước[], kỳ vọng{}, coverage)
function k(id, caseName, pre, testData, steps, expected, coverage) {
  const m = MAP[id];
  if (!m) throw new Error('ID không có trong w5-plan: ' + id);
  return C.c(m.group, id, caseName, m.p, pre, testData, steps, expected, m.tag, coverage, m.ref);
}
// Gom bước và kỳ vọng: chuỗi = bước không kỳ vọng riêng; [bước, kỳ vọng] = bước có kỳ vọng — số bước tự đánh (R-45)
function t(id, ten, pre, td, items, cov) {
  const steps = [];
  const exp = {};
  for (const it of items) {
    if (Array.isArray(it)) { steps.push(it[0]); if (it[1]) exp[steps.length] = it[1]; } else steps.push(it);
  }
  return k(id, ten, pre, td, steps, exp, cov);
}

const { DN, DN_ADMIN, TD_MOI, LANE_SEC, SAN, GHI, PENDING, GO, THE, MC, XN, BV, TP, CB, PRE_CB, SC, SC3 } = W3;

// ───── Tên bản ghi (R-54: hậu tố SAU <RUN_ID>) ─────
const TEN = (m, hau = '') => '`QA-AUTOTEST ' + m + ' <RUN_ID>' + (hau ? ' ' + hau : '') + '`';
const TV = 'QA-AUTOTEST Thành viên';
const CT = 'QA-AUTOTEST Chủ trì';
const TK = 'QA-AUTOTEST Thư ký';
const HT = 'QA-AUTOTEST Hỗ trợ';
const DVI = 'Phòng Công nghệ thông tin';

// ───── Màn Mẫu phiếu `/admin/votings` (Observed KS 2026-10-08) ─────
const MO_MP = 'Menu trái «Quản lý phiếu» → «Mẫu phiếu» (URL `/admin/votings`, tiêu đề «Danh sách mẫu phiếu»)';
const P_MP = [DN_ADMIN, '- ' + MO_MP];
const TIM_MP = (kw) => 'Ô «Tìm theo tiêu đề» xóa hết, gõ ' + kw + ' → Enter';
const VD = (m, n = 1) => '`QA vấn đề ' + n + ' ' + m + '`';
const PA = (n) => '`QA phương án ' + n + '`';
// Mẫu tối thiểu: 1 vấn đề loại Biểu quyết
const THEM_MAU = (m, hau = '', noi = '') => 'Bấm «Thêm mới» → modal «Tạo mới mẫu phiếu biểu quyết» → Tiêu đề = ' + TEN(m, hau) + ' → Vấn đề 1: giữ radio «Biểu quyết», Nội dung biểu quyết = ' + VD(m) + (noi ? ' → ' + noi : '') + ' → «Lưu»';
const LUU_MAU_OK = 'Toast «Tạo mới mẫu phiếu biểu quyết thành công.» (Observed), modal đóng, dòng mới ở lưới';
const SUA_MAU = (m, hau = '') => TIM_MP(TEN(m, hau)) + ' → ở dòng đó bấm icon «Sửa» → modal «Cập nhật mẫu phiếu biểu quyết» (URL có `?votingId=`)';
const XOA_MAU = (ten) => TIM_MP(ten) + ' → icon «Xóa» trên dòng → popconfirm «Xóa mẫu phiếu» → «Xóa»';
const XOA_MAU_OK = 'Toast xóa thành công (Observed «Xóa thành công»), dòng mất';
// Dọn mẫu: màn không có cờ «đã xóa» (KS 2026-10-08) — tìm lại theo chuỗi dọn (R-49)
const DON_MP = 'Sau case: ở «Mẫu phiếu» (tài khoản `admin_A`; đang ở tài khoản khác thì đăng xuất, đăng nhập `admin_A`) xóa mọi mẫu «QA-AUTOTEST <MÃ> <RUN_ID>…» bằng icon «Xóa» → popconfirm «Xóa» → ' + TIM_MP('`QA-AUTOTEST <MÃ> <RUN_ID>`') + ' → lưới «Trống» (D-01, D-02). Còn dòng → xóa lại; vẫn còn → CLEANUP_FAILED + cảnh báo môi trường';

// ───── Màn Phiếu `/admin/votings/surveys` (Observed KS 2026-10-08) ─────
const MO_PL = 'Menu trái «Quản lý phiếu» → «Phiếu lấy ý kiến» (URL `/admin/votings/surveys`, tiêu đề «Danh sách phiếu lấy ý kiến»)';
const P_PL = [DN_ADMIN, '- ' + MO_PL];
const TIM_PL = (kw) => 'Ô «Tìm theo tiêu đề phiếu» xóa hết, gõ ' + kw + ' → Enter';
const CHON = (o, ten) => 'ô «' + o + '» gõ «' + ten + '» → chọn đúng dòng «' + ten + '»';
const O_DH = 'Người điều hành';
const O_BQ = 'Cá nhân/Đơn vị/Nhóm biểu quyết';
// Form phiếu đủ trường bắt buộc: thời gian 1 giờ, chu_tri điều hành, thanh_vien biểu quyết, 1 vấn đề Biểu quyết
// Có mẫu: chọn mẫu TRƯỚC rồi mới nhập Tiêu đề — chọn mẫu có thể ghi đè tiêu đề (HKG_PLQ_40)
const DIEN_PL = (m, hau = '', opt = {}) => (opt.mau ? '«Mẫu phiếu» chọn ' + opt.mau + ' → ' : '') + 'Tiêu đề = ' + TEN(m, hau)
  + ' → radio «Chọn thời gian biểu quyết» → ô giờ = `' + (opt.gio || 1) + '`, ô phút = `' + (opt.phut || 0) + '`'
  + ' → ' + CHON(O_DH, opt.dh || CT) + ' → ' + CHON(O_BQ, opt.bq || TV)
  + (opt.mau ? '' : ' → Nội dung phiếu: Vấn đề 1 giữ radio «Biểu quyết», Nội dung biểu quyết = ' + VD(m))
  + (opt.them ? ' → ' + opt.them : '');
const MO_TAO_PL = 'Bấm «Thêm mới» → form «Tạo mới phiếu biểu quyết» (nhãn «Bản nháp»)';
const TAO_PL = (m, hau = '', opt = {}) => MO_TAO_PL + ' → ' + DIEN_PL(m, hau, opt) + ' → «Hoàn thành» → toast «Tạo phiếu biểu quyết thành công», nhãn đổi «Hoạt động» (Observed) → «Hủy» / X đóng form';
const NHAP_PL = (m, hau = '', opt = {}) => MO_TAO_PL + ' → ' + DIEN_PL(m, hau, opt) + ' → «Lưu nháp» → đóng form';
const DONG_PL = 'Đóng form (X góc phải hoặc «Hủy»)';
const DONG_HANG = (ten) => 'dòng ' + ten + ' ở lưới';
const CHAY_PL = (ten) => TIM_PL(ten) + ' → ở dòng đó bấm «Chạy phiếu» (không có hộp xác nhận — Observed) → toast «Chạy phiếu thành công», trạng thái «Đang biểu quyết»';
const KQ_PL = (ten) => TIM_PL(ten) + ' → «Xem kết quả» → modal «Kết quả phiếu biểu quyết»';
// «Kết thúc» và «Công bố» nằm trong modal «Kết quả phiếu biểu quyết», không có hộp xác nhận (Observed KS 2026-10-08)
const KT_PL = (ten) => KQ_PL(ten) + ' → «Kết thúc» → toast «Đóng phiếu biểu quyết thành công» → «Đóng» modal; trạng thái «Kết thúc»';
const CBO_PL = (ten) => KQ_PL(ten) + ' → «Công bố» → toast công bố → «Đóng» modal; trạng thái «Đã công bố» (D-28)';
// Dựng phiếu theo trạng thái: mỗi bước một chuỗi để gom vào steps
const PL_HD = (m, hau = '', opt = {}) => [TAO_PL(m, hau, opt)];
const PL_DANG = (m, hau = '', opt = {}) => [TAO_PL(m, hau, opt), CHAY_PL(TEN(m, hau))];
const PL_KT = (m, hau = '', opt = {}) => PL_DANG(m, hau, opt).concat([KT_PL(TEN(m, hau))]);
const PL_CB = (m, hau = '', opt = {}) => PL_KT(m, hau, opt).concat([CBO_PL(TEN(m, hau))]);
const SUA_PL = (ten) => TIM_PL(ten) + ' → ở dòng đó bấm icon «Sửa» → form «Cập nhật phiếu biểu quyết»';
const XOA_PL = (ten) => TIM_PL(ten) + ' → icon «Xóa» trên dòng → popconfirm → «Xóa»';
// Dọn phiếu: Đang biểu quyết không xóa được (Observed «Phiếu đang biểu quyết. Vui lòng thử lại khi phiếu đã kết thúc») → Kết thúc trước
const DON_PL = 'Sau case: ở «Phiếu lấy ý kiến» (tài khoản `admin_A`; đang ở tài khoản khác thì đăng xuất, đăng nhập `admin_A`) ' + TIM_PL('`QA-AUTOTEST <MÃ> <RUN_ID>`') + ' → mỗi dòng: Đang biểu quyết thì «Xem kết quả» → «Kết thúc» trước; rồi icon «Xóa» → popconfirm «Xóa» → tìm lại → 0 dòng (D-01, D-02). Còn → xóa lại; vẫn còn → CLEANUP_FAILED + cảnh báo môi trường';
const DON_PL_MP = DON_PL + '. Sau đó ' + DON_MP.replace('Sau case: ', '');
// Tệp đã «Thêm tài liệu» có thể đã lên Thư viện cá nhân (R-74) — nối sau câu dọn phiếu
const DON_TEP = 'Sau đó `admin_A` mở «Thư viện tài liệu» → Thư viện cá nhân › Thư mục gốc → tìm `QA-AUTOTEST <MÃ> <RUN_ID>` → 0 tệp; còn → xóa, đọc lại; không xóa được → CLEANUP_FAILED';

// ───── «Phiếu của tôi» `/admin/votings/my` và biểu quyết (Observed KS 2026-10-08) ─────
const PCT = (alias) => 'Đăng xuất, đăng nhập `' + alias + '` → menu «Quản lý phiếu» → «Phiếu của tôi» (`/admin/votings/my`)';
const MO_BQ = (ten) => TIM_PL(ten) + ' → «Tham gia biểu quyết» → modal «Tham gia biểu quyết» (URL có `command=Take`)';
// chon: mô tả lựa chọn, vd «Vấn đề 1 chọn «Đồng ý»»
const GUI_BQ = (ten, chon) => MO_BQ(ten) + ' → ' + chon + ' → «Gửi phiếu» (không có hộp xác nhận — Observed) → nút dòng đổi «Xem / sửa phiếu đã gửi»';
const VE_ADMIN = 'Đăng xuất, đăng nhập `admin_A` → ' + MO_PL;
const DONG_KQ = 'Bấm «Đóng» modal kết quả';

// ───── Phiếu gắn phiên (Observed KS 2026-10-08: form «Cập nhật phiên họp» → tab «Phiếu lấy ý kiến» → «Tạo phiếu mới») ─────
const MO_PHIEN = 'Menu «Quản lý phiên họp» → «Phiên họp» (`/admin/meetings`)';
// Phiên Công bố (tab «Phiếu lấy ý kiến» chỉ quan sát trên phiên Công bố — blueprint §1)
const TAO_PHIEN = (m) => MO_PHIEN + ' → ' + W3.CB(m, '', ' Phiên').join(' → ');
const PL_PHIEN = (m, hau = 'Phiếu', opt = {}) => MO_PHIEN + ' → tìm ' + W3.TIEU(m, ' Phiên') + ' → Sửa → form «Cập nhật phiên họp» → tab «Phiếu lấy ý kiến» → «Tạo phiếu mới» → ' + DIEN_PL(m, hau, opt) + ' → «Hoàn thành» → toast «Tạo phiếu biểu quyết thành công» → đóng form phiếu → «Lưu» → toast «Cập nhật phiên họp thành công» → Đóng form phiên';
const PRE_PHIEN = W3.PRE_CB;
// Xóa phiên KHÔNG xóa phiếu — phiếu về «Độc lập» (PBQCHPH_215) → phải quay lại xóa phiếu (Jordan W5 #21, #74)
const PHIEN_XOA = 'Xóa các phiên «QA-AUTOTEST <MÃ> <RUN_ID>…» (Bản nháp: Xóa; Công bố: Sửa → «Hủy phiên họp» → Xóa; UI không xóa được → bằng phiên đăng nhập `admin_A` gọi `POST /api/meeting-config/deletes` [id] → 403 thì `PUT /api/meeting-config/<id>/cancel-request-publish` → `deletes` lại)';
const DON_PL_PHIEN_F = (phienChay) => 'Sau case (chạy bất kể kết quả): (1) ' + (phienChay ? 'Đóng mọi cửa sổ ẩn danh; phiên còn Đang diễn ra → đăng nhập `chu_tri` → vào phòng → «Kết thúc phiên họp». ' : '')
  + 'Đăng xuất, đăng nhập `admin_A` → ' + MO_PL + ' → ' + TIM_PL('`QA-AUTOTEST <MÃ> <RUN_ID>`') + ' → phiếu Đang biểu quyết: «Xem kết quả» → «Kết thúc» (modal không có «Kết thúc» → `chu_tri` đã xác nhận tham gia bấm «Đóng phiếu» ở panel Quản trị) → xóa ngay phiếu nào xóa được (icon «Xóa» → popconfirm «Xóa»). '
  + '(2) ' + MO_PHIEN + ' → ' + PHIEN_XOA + '. '
  + '(3) Quay lại «Phiếu lấy ý kiến», tìm lại `QA-AUTOTEST <MÃ> <RUN_ID>` → xóa mọi phiếu còn lại (kể cả phiếu vừa về «Độc lập») → tìm lại → 0 dòng. '
  + '(4) «Phiên họp» tìm `QA-AUTOTEST <MÃ> <RUN_ID>` → 0 dòng (D-01, D-02). Còn dòng ở bất kỳ bước nào → CLEANUP_FAILED + cảnh báo môi trường';
const DON_PL_PHIEN = DON_PL_PHIEN_F(false);

// ───── Công cụ đo & case gốc (Jordan W5) ─────
const NET = '- Mở F12 › Network, tick «Preserve log» TRƯỚC bước 1 (R-17); quên mở → vế Network ghi Blocked, không chấm Passed';
const PRE_GOC = '- Bước dựng dùng thao tác của case gốc: Hoàn thành (HKG_PLQ_88), Chạy phiếu (HKG_PLB_01), Gửi phiếu (HKG_PLB_24), Kết thúc (HKG_PLB_50), Công bố (HKG_PLB_58; lỗi chính tả toast không tính). Bước dựng không ra đúng trạng thái → case này Blocked, gắn case gốc, không Failed (E-05, R-55, R-71)';
const CT_GOC = (goc) => 'chép nguyên văn toast; chính tả chấm ở ' + goc + ' (D-29), không chấm lại ở case này (R-71)';

// ───── Tệp đính kèm (D-03: file dùng chung ở shared/, không copy) ─────
const FX = (rel) => '`shared/upload-fixtures/data/' + rel + '`';
const FTEN = (m, ten) => '`QA-AUTOTEST ' + m + ' <RUN_ID> ' + ten + '`';
const FX_DOI = (m, rel, ten) => 'bản sao của ' + FX(rel) + ' đổi tên thành ' + FTEN(m, ten);
const THEM_TEP = (file) => 'Ở khối «Tệp đính kèm» bấm «Thêm tài liệu» → chọn ' + file + ' → xác nhận nếu có popup → file hiện ở danh sách tệp (thay chữ «Chưa có tệp nào.»)';
const PRE_TEP = '- Đường tải tệp ở form phiếu chưa quan sát (KS 2026-10-08 chỉ thấy «Thêm tài liệu», «Chưa có tệp nào.»). Popup khác mô tả → làm theo nhãn thật, chép lại; không tải được file hợp lệ nào → case Blocked, không Failed';
const PRE_TEP_LUU = '- Khảo sát wave 4 thấy tài liệu ở form phiên mất sau Lưu (HKG_TLT_01). Case này đọc lại file sau Hoàn thành; file mất → Failed, gắn HKG_PLQ_73 là case gốc, không log thêm';
const PRE_50 = '- File ~50MB tải lên server dùng chung: báo QA trước khi chạy (tải nặng cần đồng ý). Sinh bộ fixture đủ (không dùng `--nhe` vì `--nhe` bỏ file 50MB): `node shared/upload-fixtures/gen-upload-testdata.js` rồi `verify-upload-testdata.js` PASS';
const PRE_00 = (q) => '- [⚠0] Spec không ghi ngưỡng — chỉ đo và ghi số / hành vi, không chấm tới khi ' + q + ' chốt (K-01, §13 câu 5)';

// ───── API (R-60, R-72): xác thực là header `Authorization: Bearer …` của chính ứng dụng (đọc từ survey-wave5.js) ─────
const BEARER = (alias) => 'Đăng nhập `' + alias + '` → F12 › Network → bấm Làm mới trang → chọn một request `/api/…` bất kỳ → chép giá trị header `Authorization` (dạng `Bearer …`) = TOKEN_' + alias.toUpperCase();
const LAY_MAU_REQ = (thaoTac, req) => 'Ở cửa sổ `admin_A` mở F12 › Network → ' + thaoTac + ' → chuột phải request `' + req + '` → «Copy as fetch» (mẫu request thật, R-72)';
const PHAT_LAI = (alias, req, sua) => 'Ở Console của cửa sổ `' + alias + '` dán lệnh vừa chép, thay header `Authorization` bằng TOKEN_' + alias.toUpperCase() + (sua ? ', ' + sua : '') + ' → chạy → ghi mã HTTP và thân phản hồi của `' + req + '`';
const KV_403 = '4xx (kỳ vọng 403), KHÔNG 2xx (R-60)';

// ───── Ghi nhận / chung ─────
const GN = (viec) => 'Ghi nhận riêng phần «' + viec + '»: chép nguyên văn hành vi vào evidence, chưa chấm phần này. Các vế còn lại vẫn chấm; ' + SAN;
const SPEC_MM = 'lệch spec → ghi «Spec mismatch», chép nguyên văn, không kết luận bug';
const XSS = '<img src=x onerror="document.title=\'XSS\'">';
const XSS2 = '<script>document.title=\'XSS2\'</script>';
const CHUOI = (n) => 'chuỗi ' + n + ' ký tự sinh lúc chạy (`"QA-AUTOTEST <MÃ> <RUN_ID> "` + lặp «a» cho đủ ' + n + ', đếm bằng `.length`)';
const NHAN_KHAC = 'nhãn khác → làm theo nhãn thật và chép lại; không có control → Blocked, Spec mismatch (R-75)';
// Chính tả thông báo chấm FAIL (D-29)
const CHINH_TA = 'chữ phải đúng chính tả tiếng Việt (QLPLYK_4 / MPLYK_3, D-29): sai chính tả → Failed phần này';

module.exports = {
  ...W3, k, t, MAP,
  TEN, TV, CT, TK, HT, DVI,
  MO_MP, P_MP, TIM_MP, VD, PA, THEM_MAU, LUU_MAU_OK, SUA_MAU, XOA_MAU, XOA_MAU_OK, DON_MP,
  MO_PL, P_PL, TIM_PL, CHON, O_DH, O_BQ, DIEN_PL, MO_TAO_PL, TAO_PL, NHAP_PL, DONG_PL, DONG_HANG, CHAY_PL, KQ_PL, KT_PL, CBO_PL, DON_PL, DON_PL_MP, DON_TEP,
  PCT, MO_BQ, GUI_BQ, VE_ADMIN, DONG_KQ,
  PL_HD, PL_DANG, PL_KT, PL_CB, SUA_PL, XOA_PL, MO_PHIEN, TAO_PHIEN, PL_PHIEN, PRE_PHIEN, PHIEN_XOA, DON_PL_PHIEN_F, DON_PL_PHIEN,
  NET, PRE_GOC, CT_GOC,
  FX, FTEN, FX_DOI, THEM_TEP, PRE_TEP, PRE_TEP_LUU, PRE_50, PRE_00,
  BEARER, LAY_MAU_REQ, PHAT_LAI, KV_403,
  GN, SPEC_MM, XSS, XSS2, CHUOI, NHAN_KHAC, CHINH_TA,
};
