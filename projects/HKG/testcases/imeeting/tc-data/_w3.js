// Hằng số + hàm dựng case wave 3 (Màn chờ · Ủy quyền · Trong phiên). Nhóm, priority, kỹ thuật, ref lấy từ w3-plan.js theo ID — không gõ tay (R-53).
// Blueprint: ../blueprint_wave3_ThamDu_20261007.md (QA duyệt «ok» 2026-10-07)
const PLAN = require('./w3-plan');
const W2 = require('./_w2');
const C = require('./_chung');

const MAP = {};
for (const s of PLAN) {
  let i = 0;
  s.ucs.forEach((u, ui) => u.branches.forEach((b) => b.items.forEach((it) => {
    i++;
    const id = s.prefix + String(i).padStart(2, '0');
    MAP[id] = {
      group: `UC-${String(ui + 1).padStart(2, '0')} ${u.name} › [${b.tag}] ${b.name}`,
      p: it[1],
      tag: it[3] || b.tag,
      ref: (it[2] || '').replace(/★happy\s*·?\s*/, '').trim() || 'blueprint wave 3',
    };
  })));
}

// k(id, tên, tiên quyết, test data, bước[], kỳ vọng{}, coverage)
function k(id, caseName, pre, testData, steps, expected, coverage) {
  const m = MAP[id];
  if (!m) throw new Error('ID không có trong w3-plan: ' + id);
  return C.c(m.group, id, caseName, m.p, pre, testData, steps, expected, m.tag, coverage, m.ref);
}

const { P, MO, TIEU, BB, TAOP, GUIDUYET, CONGBO, PRE_CB, SC, SC_CHAY, PENDING, GHI, SAN, LANE_SEC, DN, DN_ADMIN, TD_MOI, TD_HIENCO } = W2;

// Thành phần chuẩn wave 3 (D-22): chu_tri, thu_ky, thanh_vien, ho_tro. nguoi_uy_quyen, nguoi_duyet_tl KHÔNG được mời —
// trừ case cần người tham gia thứ hai làm đối chứng (UQ_04, UQ_26, UQ_55, DBP_42, DBP_56): khi đó nguoi_duyet_tl được mời và case ghi rõ.
const TP = ', Thư ký = «QA-AUTOTEST Thư ký», Người tham gia = «QA-AUTOTEST Thành viên», Người hỗ trợ = «QA-AUTOTEST Hỗ trợ»';
const DV = ', Người tham gia thêm đơn vị «Phòng Công nghệ thông tin»';
const ND2 = (ngay = 'ngày mai') => ', tab Nội dung: Thêm nội dung ND1 = `ND1 QA` ' + ngay + ' 09:00–10:00, Thêm nội dung ND2 = `ND2 QA` ' + ngay + ' 10:00–11:00';
// Giờ thật cho phiên phải vào phòng (R-56): bắt đầu = hiện tại + 10 phút
const NGAY_NAY = ', Ngày bắt đầu = Ngày kết thúc = hôm nay, Giờ bắt đầu = giờ hiện tại + 10 phút, Giờ kết thúc = giờ hiện tại + 2 giờ';
const ND2_NAY = ', tab Nội dung: ND1 = `ND1 QA` hôm nay từ giờ bắt đầu phiên đến +50 phút, ND2 = `ND2 QA` từ +50 phút đến +100 phút';
const PHONG_TRONG = 'Tìm kiếm nâng cao: Địa điểm = phòng 202, Thời gian bắt đầu = hôm nay → có phiên khác trong 2 giờ tới thì dùng «Phòng họp Chuyển đổi số và CCHC (Phòng 204)» thay phòng 202 ở bước sau';

const TD = (id, them = '') => TD_MOI + ' · Tiêu đề ' + TIEU(id) + ' · Chủ trì chu_tri, Thư ký thu_ky, Người tham gia thanh_vien, Người hỗ trợ ho_tro' + them;

// Dựng phiên Công bố có đủ thành phần (admin tạo → Gửi Duyệt → quan_ly Công bố) — tiên quyết PRE_CB (R-55)
const CB = (id, extra = '', hau = '') => [W2.TAOP(id, TP + extra, hau), GUIDUYET(id, hau), CONGBO(id, hau)];
// Phiên hôm nay: thay hẳn phần ngày của BB (một ô chỉ một giá trị), phòng theo kết quả PHONG_TRONG
const BB_NAY = BB
  .replace('Địa điểm = «Phòng họp Hội đồng Nhân dân (Phòng 202)»', 'Địa điểm = phòng đã chọn ở bước 1 (Phòng 202 hoặc Phòng 204)')
  .replace('Ngày bắt đầu = ngày mai 09:00, Ngày kết thúc = ngày mai 11:00', NGAY_NAY.slice(2));
const TAOP_NAY = (id, extra = '', hau = '') => 'Bấm «Thêm mới» → Tiêu đề = ' + TIEU(id, hau) + ', ' + BB_NAY + extra + ' → bấm «Lưu» ở chân trang (phiên ở Bản nháp)';
const CB_NAY = (id, extra = '', hau = '') => [PHONG_TRONG, TAOP_NAY(id, TP + extra, hau), GUIDUYET(id, hau), CONGBO(id, hau)];

const THE = (id, hau = '') => 'bấm thẻ phiên ' + TIEU(id, hau) + ' ở Trang chủ';
// Mở màn chờ bằng tài khoản alias
const MC = (alias, id, hau = '') => 'Đăng xuất, đăng nhập `' + alias + '` → ' + THE(id, hau) + ' (màn chờ mở, URL `/admin/meetings/scheduler?meetingId=…`)';
const XN = (alias, id, hau = '') => MC(alias, id, hau) + ' → «Xác nhận tham gia»';
const BV = (alias, id, lydo, hau = '') => MC(alias, id, hau) + ' → «Báo vắng» → Lý do vắng mặt = `' + lydo + '` → Gửi';
// Vào phòng (đã Xác nhận ở bước trước)
const VAO = (alias, id, hau = '') => MC(alias, id, hau) + ' → «Tham gia phiên họp» (URL có `&join=1`)';
// chu_tri bắt đầu phiên trong phòng — tiền đề HKG_VDP_38 (R-55)
const PRE_BD = '- Đã chạy HKG_VDP_38 và PASS (chu_tri bắt đầu phiên trong phòng được). HKG_VDP_38 Failed/Blocked → case này Blocked, không Failed (E-05)';
const BATDAU = (id, hau = '') => 'Chờ tới khi đồng hồ qua Giờ bắt đầu đã đặt; ' + XN('chu_tri', id, hau) + ' → «Tham gia phiên họp» → «Bắt đầu phiên họp» (phiên sang Đang diễn ra)';
// Phiên Đang diễn ra, chu_tri đã ở trong phòng
const CHAY = (id, extra = '', hau = '') => CB_NAY(id, extra, hau).concat([BATDAU(id, hau)]);
// Xác nhận khi phiên còn Công bố — tránh vùng Q-HKG-115 (xác nhận sau khi phiên đã chạy)
const XN_TRUOC = (id, ds = ['thu_ky', 'thanh_vien', 'ho_tro'], hau = '') => 'Trước Giờ bắt đầu (phiên còn Công bố), lần lượt với ' + ds.map((a) => '`' + a + '`').join(', ') + ': đăng xuất, đăng nhập tài khoản đó → ' + THE(id, hau) + ' → «Xác nhận tham gia»';
const CHAY_XN = (id, extra = '', hau = '', ds) => CB_NAY(id, extra, hau).concat([XN_TRUOC(id, ds, hau), BATDAU(id, hau)]);

// Ủy quyền
const UQ = (alias, id, nguoi, hau = '') => MC(alias, id, hau) + ' → «Ủy quyền thay mặt» → mở «Danh sách cá nhân/đơn vị có thể ủy quyền» → chọn «' + nguoi + '» → Lưu';
const PRE_UQ = '- Theo D-38 (Q-HKG-108), người nhận ủy quyền là tài khoản khác chính người ủy quyền, cùng đơn vị và chưa được mời vào phiên (kể cả lời mời chưa xác nhận); giữ `nguoi_uy_quyen` ngoài danh sách mời. Không có tài khoản hợp lệ trong dữ liệu test → case này Blocked (thiếu dữ liệu), không Failed';
const PRE_DV = '- `quan_ly` đã được gán QL lịch «Phòng Công nghệ thông tin» (D-26 — `admin_A` mở `/admin/organization-unit-calendar-managers` thấy dòng «Phòng Công nghệ thông tin» — «QA-AUTOTEST Quản lý lịch»; chưa có → case này Blocked, môi trường chưa dựng) và thấy phiên đơn vị ở Lịch họp đơn vị (HKG_UQ_52 PASS; Failed/Blocked → case này Blocked, không Failed)';

// Dọn: case wave 3 kết thúc ở tài khoản người dự → đăng nhập lại admin trước khi dọn
const SC3 = 'Đăng xuất, đăng nhập lại `admin_A` → mở «Phiên họp». ' + SC;
// Người kết thúc phiên phải ở trong phòng: chu_tri kết thúc trước, rồi admin mới dọn bằng API
const SC3_CHAY = 'Đóng mọi cửa sổ ẩn danh đã mở trong case. Phiên còn Đang diễn ra → đăng nhập `chu_tri` → vào phòng → «Kết thúc phiên họp». Đăng xuất, đăng nhập lại `admin_A`. ' + SC_CHAY.replace('Đang diễn ra → panel Quản trị «Kết thúc phiên họp»; rồi bằng', 'bằng');

// Bộ gõ (R-47): Telex biến «QA-AUTOTEST» thành «QA-AUTOTÉT»
const GO = '- Nhập chuỗi có `QA-AUTOTEST`: tắt bộ gõ tiếng Việt, dán/gõ phần ASCII, rồi mới bật bộ gõ để gõ phần có dấu. Thấy «QA-AUTOTÉT» trước khi gửi → xóa, nhập lại; đã gửi → case này Blocked (lỗi nhập liệu), không Failed';

// Diễn biến
const DB = (noiDung) => 'Mở panel Diễn biến → nhập `' + noiDung + '` → Gửi';
const DKPB = (noiDung) => 'Mở panel Diễn biến → ô «Nhập nội dung phát biểu…» nhập `' + noiDung + '` → gửi';

module.exports = {
  ...C, k, MAP, P, MO, TIEU, BB, TAOP, GUIDUYET, CONGBO, PRE_CB, SC, SC_CHAY, PENDING, GHI, SAN, LANE_SEC, DN, DN_ADMIN, TD_MOI, TD_HIENCO,
  TP, DV, ND2, NGAY_NAY, ND2_NAY, PHONG_TRONG, TD, CB, BB_NAY, TAOP_NAY, CB_NAY, THE, MC, XN, BV, VAO, PRE_BD, BATDAU, CHAY, XN_TRUOC, CHAY_XN,
  UQ, PRE_UQ, PRE_DV, DB, DKPB, SC3, SC3_CHAY, GO,
};
