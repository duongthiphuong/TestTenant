// Helper riêng sheet «Lịch họp» (LH). Không phải file case — lh.js chỉ gom lh-a, lh-b.
// Nhãn Observed: results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md §6 — tiêu đề «Quản lý lịch cá nhân», mô tả, CHÚ THÍCH
// (Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền), Today · Day · Week · Month · Year · Agenda, menu «QL lịch đơn vị» của admin_A.
// Route theo IMPACT-iMeeting-20261006 §5.1. Màn «Lịch họp đơn vị» và «QL lịch đơn vị» chưa quan sát nhãn bên trong → câu dự phòng (R-75).
const W = require('./_w7');

// Case chỉ đọc: bước «Không có bước dọn — …» không phải thao tác (không có kỳ vọng, làm lệch số bước / số kỳ vọng) → bỏ khỏi danh sách bước.
// Test Data đã ghi «Không tạo dữ liệu» (KHONG_TAO). Jordan W7 #26.
const t = (id, ten, pre, td, items, cov) => W.t(id, ten, pre, td, items.filter((x) => !(typeof x === 'string' && x.startsWith('Không có bước dọn'))), cov);
// Bước đứng liền sau bước cùng tài khoản: bỏ cụm «Đăng xuất, đăng nhập `<tk>` → » (Jordan W7 #30)
const TIEP = (s) => s.replace(/^Đăng xuất, đăng nhập `[^`]+` → /, '');
const { DN_ADMIN, GO, PRE_CB, PRE_UQ, TD_MOI, TIEU, MO_PHIEN, BB, TP, GUIDUYET, CONGBO, MC, DON_PHIEN, NHAN_KHAC } = W;

const TV = 'QA-AUTOTEST Thành viên';
const NUQ = 'QA-AUTOTEST Người được ủy quyền';
const NDTL = 'QA-AUTOTEST Người duyệt TL';
const QLL = 'QA-AUTOTEST Quản lý lịch';
const PCNTT = 'Phòng Công nghệ thông tin';

// Phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên[ k]` (R-54: hậu tố sau RUN_ID)
const PH = (m, k = '') => TIEU(m, ' Phiên' + (k ? ' ' + k : ''));
const P = [DN_ADMIN, '- ' + MO_PHIEN, GO, PRE_CB];
const TD = (m, them = '') => TD_MOI + ' · phiên ' + PH(m) + ' (hậu tố theo bước) Công bố, ngày mai 09:00–11:00 trừ khi bước ghi khác, Phòng 202, tắt «Gửi Email» · Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro' + them;
const KHONG_TAO = 'Không tạo dữ liệu — case chỉ soi giao diện / điều hướng lịch';

// Thành phần không có thanh_vien (phiên đối chứng R-59)
const TP_KTV = ', Thư ký = «QA-AUTOTEST Thư ký», Người hỗ trợ = «QA-AUTOTEST Hỗ trợ»';
const DV = ', Người tham gia thêm đơn vị «' + PCNTT + '»';

// o: { bd, kt, phong, tp, them } — mỗi ô một giá trị (R-65), thay hẳn giá trị mặc định của BB
function BBX(o = {}) {
  let b = BB;
  if (o.bd || o.kt) b = b.replace('Ngày bắt đầu = ngày mai 09:00, Ngày kết thúc = ngày mai 11:00', 'Ngày bắt đầu = ' + (o.bd || 'ngày mai 09:00') + ', Ngày kết thúc = ' + (o.kt || 'ngày mai 11:00'));
  if (o.phong) b = b.replace('«Phòng họp Hội đồng Nhân dân (Phòng 202)»', o.phong);
  return b;
}
const P204 = '«Phòng họp Chuyển đổi số và CCHC (Phòng 204)»';
const TAO = (m, k = '', o = {}) => 'Bấm «Thêm mới» → Tiêu đề = ' + PH(m, k) + ', ' + BBX(o) + (o.tp === undefined ? TP : o.tp) + (o.them || '') + ' → bấm «Lưu» ở chân trang (phiên ở Bản nháp)';
const HAU = (k) => ' Phiên' + (k ? ' ' + k : '');
// Dựng phiên Công bố (admin tạo → Gửi Duyệt → quan_ly Công bố), tiên quyết PRE_CB (R-55)
const DUNG = (m, k = '', o = {}) => 'Dựng phiên Công bố: ' + [TAO(m, k, o), GUIDUYET(m, HAU(k)), CONGBO(m, HAU(k))].join(' → ');
const OK_CB = (m, k = '') => 'Phiên ' + PH(m, k) + ' ở «Công bố»; giờ trên form đúng giờ đã nhập';

// Mở lịch
const LICH = (ai, toi = 'tuần chứa ngày mai') => 'Đăng xuất, đăng nhập `' + ai + '` → menu «Quản lý phiên họp › Lịch họp cá nhân» (`/admin/meetings/scheduler`) → bấm «Week» → dùng Next / Previous tới ' + toi + ' (nút mang nhãn tiếng Việt thì bấm nút tương ứng, chép nhãn)';
const LDV = (ai = 'quan_ly', toi = 'tuần chứa ngày mai') => 'Đăng xuất, đăng nhập `' + ai + '` → menu «Lịch họp đơn vị» (nhãn chưa quan sát — nhãn khác → chép tên menu thật, hoặc mở thẳng `/admin/meetings/scheduler-organization`; chép vị trí menu) → chế độ Week → tới ' + toi;
const SK = (m, k = '') => 'sự kiện ' + PH(m, k);
const MAU = 'chuột phải sự kiện › Inspect → tab Computed đọc `background-color` (nền trắng thì `border-left-color` — ghi thuộc tính đã dùng); làm y vậy với ô màu của mục tương ứng ở CHÚ THÍCH';
// GIO_FAIL chỉ cho case gốc về giờ (HKG_LH_27). Case khác chỉ ghi nhận, không Failed hàng loạt vì TSP_77 (R-71, Jordan W7 #16).
const GIO_FAIL = 'giờ lệch 7 tiếng → Failed, cùng nguyên nhân HKG_TSP_77 — không log bug riêng, ghi «xem TSP_77»';
const GIO = 'Giờ hiển thị lệch so với giờ đã nhập → chép giờ thấy được, ghi «xem TSP_77 / HKG_LH_27», KHÔNG đánh Failed ở case này; vế cột ngày / thứ tự / số khối / bố cục vẫn chấm Pass/Fail theo giờ hiển thị (so vị trí tương đối, không so giờ tuyệt đối)';
const POPUP = 'popup hoặc màn chờ mở, IMPACT §5.1; chưa quan sát nội dung, nhãn khác → làm theo nhãn thật và chép lại';

// Ủy quyền (thao tác của sheet Ủy quyền wave 3)
const UQ_CN = (ai, m, nguoi, k = '') => MC(ai, m, HAU(k)) + ' → «Ủy quyền thay mặt» → mở «Danh sách cá nhân/đơn vị có thể ủy quyền» → chọn «' + nguoi + '» → Lưu';
const DONGY = (ai, m, k = '') => LICH(ai) + ' → bấm ' + SK(m, k) + ' (màn chờ mở) → «Đồng ý ủy quyền»';
const UQ_DV = (m, nguoi, k = '') => LDV('quan_ly') + ' → bấm ' + SK(m, k) + ' (màn chờ của đơn vị mở) → «Ủy quyền đại diện đơn vị» → Chọn người tham dự = «' + nguoi + '» → Lưu';
const PRE_NHAN = '- Người nhận chưa được mời mở được phiên từ lịch: HKG_UQ_24 PASS vế 8–9. Failed/Blocked → case này Blocked, không Failed (E-05)';
const PRE_QLDV = '- `quan_ly` là QL lịch «' + PCNTT + '» (D-26): `admin_A` mở `/admin/organization-unit-calendar-managers` thấy dòng «' + PCNTT + '» — «' + QLL + '». Chưa có → Blocked (môi trường chưa dựng). Phiên đơn vị hiện trên lịch đơn vị: HKG_UQ_52 PASS; Failed/Blocked → case này Blocked, không Failed';
const P_UQ = P.concat([PRE_UQ, PRE_NHAN]);
const P_DV = P.concat([PRE_QLDV]);

// Đơn vị thứ hai: chỉ dùng đơn vị thử nghiệm có sẵn — không bịa tên (K-02)
const PRE_DV2 = '- Cần một đơn vị khác «' + PCNTT + '» có chữ «TEST» trong tên ở cây đơn vị / danh sách chọn đơn vị (chép tên vào evidence). Không có → Blocked, ghi Q-HKG-01 (thiếu đơn vị thứ hai), không dùng đơn vị nghiệp vụ thật';

// Dọn phiên + đọc lại lịch (D-01, D-02): phiên mất ở /admin/meetings chưa đủ — đọc lại lịch của người đã xem
const PHIEN = 'Đăng xuất, ' + DON_PHIEN.replace('Sau case (chạy bất kể kết quả): ', '');
const DOC_LAI = (ds = ['thanh_vien']) => 'Sau đó lần lượt đăng nhập ' + ds.map((a) => '`' + a + '`').join(', ') + ' → mở lịch đã dùng trong case (cá nhân / đơn vị) → Agenda và Week tới ngày của các phiên → không còn sự kiện chứa «QA-AUTOTEST <MÃ> <RUN_ID>». Còn → CLEANUP_FAILED (sự kiện mồ côi), ghi tài khoản + ngày, báo QA';
const DON = (ds) => 'Sau case (chạy bất kể kết quả): ' + PHIEN + '. ' + DOC_LAI(ds);

// ───── QL lịch đơn vị — gán người quản lý lịch (cấu hình dùng chung, R-82) ─────
// Màn thật là phân công người quản lý lịch theo đơn vị, không có «bản ghi lịch» mang tên tự do → đối tượng QA-AUTOTEST là người được gán
// (nguoi_uy_quyen / nguoi_duyet_tl, tên hiển thị «QA-AUTOTEST …»). Dòng D-26 của quan_ly không bao giờ được sửa / gỡ.
const MO_QL = 'Đăng xuất, đăng nhập `admin_A` → menu «QL lịch đơn vị» (`/admin/organization-unit-calendar-managers`)';
const CHON_DV = (dv = PCNTT) => 'Ở cây đơn vị bấm «' + dv + '» → vùng danh sách người quản lý lịch của đơn vị hiện';
const THEM_QL = (ten) => 'Bấm nút thêm người quản lý (chưa quan sát: «Thêm mới» / «Thêm» / icon + — ' + NHAN_KHAC + ') → ô chọn người: bộ gõ tiếng Việt TẮT, gõ phần ASCII `QA-AUTOTEST Ng` → chọn đúng dòng «' + ten + '» trong danh sách gợi ý (không gõ phần có dấu)';
const LUU_QL = 'Bấm «Lưu» (nhãn khác → chép lại)';
const GO_QL = (ten) => 'Ở dòng «' + ten + '» bấm nút gỡ / xóa (chưa quan sát — ' + NHAN_KHAC + ')';
const OK_DONG = (ten) => 'Danh sách người QL của «' + PCNTT + '» có dòng «' + ten + '»; dòng «' + QLL + '» (D-26) vẫn còn, không đổi';
// Dựng bằng thao tác «thêm người QL» — case gốc LH_64 (Jordan W7 #17); bộ gõ (R-47, R-68; Jordan W7 #18)
const PRE_LH64 = '- Đã chạy HKG_LH_64 và PASS (thêm người QL được). Failed / Blocked → case này Blocked, không Failed (E-05)';
const PRE_BUOC_DUNG = '- Bước thêm người QL ở bước 2 chỉ là bước dựng; thêm lỗi → Blocked';
const GO_PRE = '- Bộ gõ: nhập chuỗi có `QA-AUTOTEST`: tắt bộ gõ tiếng Việt, gõ phần ASCII «QA-AUTOTEST Ng», chọn dòng đúng trong danh sách gợi ý (không gõ phần có dấu); ghi bộ gõ đang dùng vào evidence';
const PRE_QL = [
  '- Trước case đọc màn QL lịch đơn vị: «' + PCNTT + '» có dòng «' + QLL + '» (D-26; thiếu → Blocked, môi trường chưa dựng) và KHÔNG có dòng «' + NUQ + '» / «' + NDTL + '». Đang có → dừng, báo QA (có thể lượt khác đang chạy), không gỡ hộ',
  '- Không chạy song song với case dùng lịch đơn vị / ủy quyền đơn vị (HKG_UQ_49…71, HKG_LH_52…61): case này đổi người QL lịch của «' + PCNTT + '» — cấu hình dùng chung (R-82)',
  GO_PRE,
];
const P_QL = [DN_ADMIN].concat(PRE_QL);
const KHOI_PHUC = 'gỡ mọi dòng người QL mà case đã thêm («' + NUQ + '», «' + NDTL + '») ở «' + PCNTT + '» và ở đơn vị thứ hai nếu đã dùng → F5, chọn lại từng đơn vị → không còn các dòng đó; dòng «' + QLL + '» của «' + PCNTT + '» (D-26) vẫn còn — mất thì thêm lại ngay, ghi CLEANUP_FAILED + cảnh báo môi trường (D-01, D-02, R-82). Gỡ không được → CLEANUP_FAILED';
const DON_QL = 'Sau case (chạy bất kể kết quả): ' + MO_QL + ' → ' + KHOI_PHUC;
const DON_QL_PHIEN = (ds) => 'Sau case (chạy bất kể kết quả): (1) ' + MO_QL + ' → ' + KHOI_PHUC + '. (2) ' + PHIEN + '. ' + DOC_LAI(ds);

module.exports = {
  t, TIEP, GIO_FAIL, PRE_LH64, PRE_BUOC_DUNG, TV, NUQ, NDTL, QLL, PCNTT, PH, P, TD, KHONG_TAO, TP_KTV, DV, BBX, P204, TAO, HAU, DUNG, OK_CB,
  LICH, LDV, SK, MAU, GIO, POPUP, UQ_CN, DONGY, UQ_DV, PRE_NHAN, PRE_QLDV, P_UQ, P_DV, PRE_DV2,
  PHIEN, DOC_LAI, DON,
  MO_QL, CHON_DV, THEM_QL, LUU_QL, GO_QL, OK_DONG, PRE_QL, P_QL, KHOI_PHUC, DON_QL, DON_QL_PHIEN,
};
