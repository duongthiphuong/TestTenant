// Sheet «Ủy quyền» — HKG_UQ_01…86 · blueprint wave 3 §3 (QA duyệt «ok» 2026-10-07; UQ_79–86 bổ sung sau review Jordan W3)
// Người nhận cá nhân: nguoi_uy_quyen («QA-AUTOTEST Người được ủy quyền»), người thứ 3: nguoi_duyet_tl («QA-AUTOTEST Người duyệt TL») — cả hai KHÔNG được mời (D-22)
const {
  k, P, TIEU, TD, CB, CB_NAY, ND2_NAY, DV, MC, XN, VAO, BATDAU, UQ, PRE_CB, PRE_BD, PRE_UQ, PRE_DV, SC3, SC3_CHAY, PENDING, GHI, SAN, LANE_SEC,
} = require('./_w3');

const NUQ = 'QA-AUTOTEST Người được ủy quyền';
const NDTL = 'QA-AUTOTEST Người duyệt TL';
const PCNTT = 'Phòng Công nghệ thông tin';

// Tiên quyết riêng sheet Ủy quyền
const PRE_NHAN = '- Đã chạy HKG_UQ_24 và PASS vế 8–9 (người nhận chưa được mời thấy phiên ở Lịch họp cá nhân và mở được màn chờ). HKG_UQ_24 Failed/Blocked → case này Blocked, không Failed (E-05)';
const PRE_QLDV = '- `quan_ly` đã được gán QL lịch «Phòng Công nghệ thông tin» ở `/admin/organization-unit-calendar-managers` — bước dựng môi trường một lần (D-26). Kiểm trước khi chạy: đăng nhập `admin_A` mở màn trên, có dòng «Phòng Công nghệ thông tin» — «QA-AUTOTEST Quản lý lịch». Chưa có → case này Blocked (môi trường chưa dựng), không gắn Q-HKG-110';
const PRE_DSDV = '- Popup ủy quyền đơn vị liệt kê được thành viên «Phòng Công nghệ thông tin» (HKG_UQ_54 PASS phần đơn vị cha). Rỗng → case này Blocked';
const PRE_DD = '- Popup ủy quyền đơn vị có ô «Chọn người đại diện đơn vị» tách khỏi «Chọn người tham dự» (MTT_67 bước 3). Không có ô này → case này Blocked, báo QA (Q-HKG-110)';
const PRE_2P = '- Hai phiên cùng khung giờ ngày mai: nếu hệ chặn/cảnh báo trùng phòng → phiên hậu tố ` TC` dùng ngày mai + 1 (giữ giờ), các bước mở lịch của phiên đó chuyển sang ngày mai + 1';
const P_CB = P.concat([PRE_CB]);
const P_UQ = P.concat([PRE_CB, PRE_UQ]);
const P_NHAN = P.concat([PRE_CB, PRE_UQ, PRE_NHAN]);
const P_DV = P.concat([PRE_CB, PRE_QLDV, PRE_DV]);

const TDV = (id, them = '') => TD(id, ' · Người tham gia thêm đơn vị «Phòng Công nghệ thông tin»' + them);

// Dọn: ủy quyền là bản ghi thứ hai trên lịch người nhận — xóa phiên xong phải đọc lại lịch người nhận (D-02)
const DOC_NHAN = '. Sau đó đăng nhập từng người nhận đã dùng trong case (`nguoi_uy_quyen` / `nguoi_duyet_tl`; case đơn vị thêm `quan_ly` → «Lịch họp đơn vị») → «Lịch họp cá nhân», chuyển tới ngày của phiên → không còn sự kiện chứa «QA-AUTOTEST <MÃ> <RUN_ID>». Còn → CLEANUP_FAILED (ủy quyền mồ côi), ghi tên người nhận + ngày, báo QA';
const SC3_UQ = SC3 + DOC_NHAN;
const SC3_CHAY_UQ = SC3_CHAY + DOC_NHAN;

// Ngăn kéo Ủy quyền thay mặt
const MOUQ = (alias, id, hau = '') => MC(alias, id, hau) + ' → bấm «Ủy quyền thay mặt» (mở ngăn kéo «Ủy quyền thay mặt cá nhân»)';
const MODS = 'Bấm mở mục gập «Danh sách cá nhân/đơn vị có thể ủy quyền (n)»';
const TIMK = (kw) => 'Xóa trắng ô «Tìm kiếm theo tên» của ngăn kéo, gõ `' + kw + '` → bấm nút tìm';
const CHON = (ten) => 'Bấm chọn dòng «' + ten + '» trong danh sách có thể ủy quyền';
const BO = (ten) => 'Bấm X đỏ cạnh «' + ten + '» trong mục «Đã ủy quyền»';
const LUU = 'Bấm «Lưu» của ngăn kéo';
const DONG = 'Bấm X đóng ngăn kéo (không bấm Lưu)';
const LAI = 'Tải lại màn chờ (F5) → bấm «Ủy quyền thay mặt», đọc mục «Đã ủy quyền (n)»';
const DOCTT = 'Tải lại màn chờ (F5), đọc khối «Thông tin người tham dự»';

// Người nhận (chưa được mời) mở màn chờ — nơi phiên hiện: Q-HKG-109
const MCN = (alias, id, hau = '', ngay = 'ngày mai') => 'Đăng xuất, đăng nhập `' + alias + '` → mở «Lịch họp cá nhân», chuyển tới ' + ngay + ' → bấm sự kiện ' + TIEU(id, hau) + ' (màn chờ mở)';
const DONGY = (alias, id, hau = '', ngay) => MCN(alias, id, hau, ngay) + ' → «Đồng ý ủy quyền»';
const MOTC = (alias, id, hau = '', ngay) => MCN(alias, id, hau, ngay) + ' → bấm «Từ chối ủy quyền» (popup lý do mở)';
const TUCHOI = (alias, id, lydo, hau = '', ngay) => MOTC(alias, id, hau, ngay) + ' → nhập lý do `' + lydo + '` → Gửi';
const LICHCN = (alias, ngay = 'ngày mai') => 'Đăng xuất, đăng nhập `' + alias + '` → mở chuông thông báo, đọc thông báo mới nhất; mở «Lịch họp cá nhân», chuyển tới ' + ngay + ', đọc các sự kiện/thẻ của phiên';
const TPCT = (id, hau = '') => MC('chu_tri', id, hau) + ' → menu trái «Thành phần tham dự»';

// Đơn vị được mời — đại diện đơn vị (quan_ly, D-26)
const LDV = (id, hau = '') => 'Đăng xuất, đăng nhập `quan_ly` → mở «Lịch họp đơn vị», chuyển tới ngày mai, tìm sự kiện ' + TIEU(id, hau);
const MCDV = (id, hau = '') => LDV(id, hau) + ' → bấm sự kiện (màn chờ của đơn vị mở)';
const UQDV = (id, thamDu, daiDien = '', hau = '') => MCDV(id, hau) + ' → «Ủy quyền đại diện đơn vị» → Chọn người tham dự = «' + thamDu + '»' +
  (daiDien ? ', Chọn người đại diện đơn vị = «' + daiDien + '»' : '') + ' → Lưu';
const BVDV = (id, lydo, hau = '') => MCDV(id, hau) + ' → «Báo vắng» → Lý do vắng mặt = `' + lydo + '` → Gửi';
const MOBVDV = (id, hau = '') => MCDV(id, hau) + ' → bấm «Báo vắng» (popup «Lý do vắng mặt» mở)';

const CHU_TRONG = 'chữ: case gốc HKG_UQ_33';
const HTML = (id) => '`</table><b>từ chối</b> QA-AUTOTEST ' + id + ' <RUN_ID>`';
const XSS = "`<img src=x onerror=\"document.title='XSS'\"> QA-AUTOTEST UQ_74 <RUN_ID>`";
const DAI = (id) => 'chuỗi 5.000 ký tự sinh ở DevTools Console: `copy(("QA-AUTOTEST ' + id + ' <RUN_ID> " + "Lý do dài ".repeat(500)).slice(0, 5000))` (thay <RUN_ID> trước khi chạy; kiểm `.length` = 5000) → dán bằng Ctrl+V. 5.000 không phải ngưỡng — chỉ là mẫu dài để ghi nhận (Q-HKG-117)';
const LY = (id, hau = 'từ chối') => '`QA-AUTOTEST ' + id + ' <RUN_ID> ' + hau + '`';

// Bước dựng + [bước, kỳ vọng] → số kỳ vọng tự khớp số bước (R-45)
function t(id, ten, pre, td, dung, buoc, cov) {
  const steps = dung.slice();
  const exp = {};
  for (const b of buoc) {
    const [s, e] = Array.isArray(b) ? b : [b];
    steps.push(s);
    if (e) exp[steps.length] = e;
  }
  return k(id, ten, pre, td, steps, exp, cov);
}

module.exports = [
  // ───────── UC-01 Panel Ủy quyền thay mặt ─────────
  t('HKG_UQ_01', 'Mở ngăn kéo Ủy quyền thay mặt — tiêu đề, X, Lưu, ô tìm + nút tìm, 2 mục gập «Đã ủy quyền (0)» · «Danh sách … có thể ủy quyền (n)»', P_CB, TD('UQ_01'), CB('UQ_01'), [
    [MOUQ('thanh_vien', 'UQ_01'), 'Ngăn kéo mở, có đủ: tiêu đề «Ủy quyền thay mặt cá nhân», nút X, nút «Lưu», ô «Tìm kiếm theo tên» + nút tìm, mục gập «Đã ủy quyền (0)», mục gập «Danh sách cá nhân/đơn vị có thể ủy quyền (n)» — ghi n (MTT_59, Observed 2026-10-07); thiếu thành phần nào → Failed'],
    [DONG, 'Ngăn kéo đóng; khối «Thông tin người tham dự» không có dòng «Người được ủy quyền»; ' + SC3],
  ], 'Positive'),
  t('HKG_UQ_02', 'Mở mục «Danh sách cá nhân/đơn vị có thể ủy quyền» → liệt kê tài khoản cùng đơn vị chưa được mời', P_CB.concat([PRE_UQ]), TD('UQ_02'), CB('UQ_02'), [
    MOUQ('thanh_vien', 'UQ_02'),
    [MODS, 'Mục mở ra; tài khoản cùng đơn vị, chưa được mời có tên và chọn được (D-38, MTT_59). Không khẳng định dòng đơn vị được chọn vì D-38 chưa chốt điều kiện của đơn vị'],
    ['Đếm số dòng trong mục, so với n ở tiêu đề mục; đối chiếu thành phần phiên', 'Số dòng hiển thị = n; tài khoản đã được mời không có trong danh sách (D-38). Nếu thiếu tài khoản hợp lệ trong dữ liệu test → Blocked do dữ liệu, không Failed'],
    [DONG, 'Ngăn kéo đóng, không tạo ủy quyền; ' + SC3],
  ], 'Positive'),
  t('HKG_UQ_03', 'Danh sách có thể ủy quyền có tài khoản CÙNG ĐƠN VỊ, CHƯA được mời «QA-AUTOTEST Người được ủy quyền»', P_CB.concat([PRE_UQ]), TD('UQ_03', ' · `nguoi_uy_quyen` cùng đơn vị với `thanh_vien`, không có trong thành phần phiên'), CB('UQ_03'), [
    MOUQ('thanh_vien', 'UQ_03'),
    MODS,
    ['Cuộn hết danh sách, tìm dòng «' + NUQ + '»', 'Có đúng 1 dòng tài khoản «' + NUQ + '» cùng đơn vị, chưa được mời (D-38). Nếu không có tài khoản hợp lệ để dựng tiền điều kiện → Blocked do dữ liệu'],
    [DONG, SC3],
  ], 'Business rule'),
  t('HKG_UQ_04', 'Danh sách có thể ủy quyền KHÔNG có người đã được mời, dù cùng đơn vị và chưa xác nhận', P_CB.concat([PRE_UQ]), TD('UQ_04', ' · Người tham gia thứ hai «' + NDTL + '» (`nguoi_duyet_tl`) cùng đơn vị — được mời với vai Người tham gia, chưa phản hồi; `nguoi_uy_quyen` cùng đơn vị, chưa được mời làm đối chứng dương'), CB('UQ_04', ', Người tham gia thêm «' + NDTL + '»'), [
    MOUQ('thanh_vien', 'UQ_04'),
    MODS,
    ['Cuộn hết danh sách, tìm dòng «' + NUQ + '»', 'Có dòng tài khoản đối chứng «' + NUQ + '» cùng đơn vị, chưa được mời; không có → Blocked do dữ liệu hoặc tiền điều kiện danh sách chưa đạt'],
    ['Cuộn hết danh sách, tìm dòng «' + NDTL + '»; đối chiếu danh sách mời', 'Không có dòng tài khoản «' + NDTL + '» vì đã được mời vào phiên, dù chưa xác nhận (D-38). Nếu tài khoản không cùng đơn vị thì Blocked do dữ liệu đối chứng chưa hợp lệ'],
    [DONG, SC3],
  ], 'Business rule'),
  t('HKG_UQ_05', 'Ghi nhận danh sách có thể ủy quyền với đơn vị «Phòng Công nghệ thông tin» (rule đơn vị chưa chốt)', P_CB, TD('UQ_05', ' · đơn vị «Phòng Công nghệ thông tin» KHÔNG có trong thành phần'), CB('UQ_05'), [
    MOUQ('thanh_vien', 'UQ_05'),
    MODS,
    ['Cuộn hết danh sách, tìm dòng đơn vị «' + PCNTT + '»; nếu có thì thử chọn và ghi lại trạng thái nút Lưu', 'Ghi nguyên văn đơn vị có hiện và chọn được không; giữ Blocked do rule đơn vị chưa được xác nhận. D-38 chỉ chốt điều kiện đối với tài khoản cá nhân; không dùng tiêu chí này để chấm dòng đơn vị'],
    [DONG, SC3],
  ], 'Business rule'),
  t('HKG_UQ_06', 'Danh sách có thể ủy quyền không có chính người đang ủy quyền «QA-AUTOTEST Thành viên»', P_UQ, TD('UQ_06'), CB('UQ_06'), [
    MOUQ('thanh_vien', 'UQ_06'),
    MODS,
    [TIMK('QA-AUTOTEST Người được'), 'Có dòng «' + NUQ + '» — chứng minh danh sách và ô tìm đang hoạt động (R-59); không có → case Blocked'],
    [TIMK('QA-AUTOTEST Thành viên'), 'Không có dòng «QA-AUTOTEST Thành viên»: không được tự ủy quyền cho chính mình (QA xác nhận 2026-10-14); có → Failed'],
    [DONG, SC3],
  ], 'Business rule'),
  t('HKG_UQ_07', 'Ô «Tìm kiếm theo tên» của ngăn kéo — mặc định trống, có placeholder', P_CB, TD('UQ_07'), CB('UQ_07'), [
    [MOUQ('thanh_vien', 'UQ_07'), 'Ô «Tìm kiếm theo tên» trống, hiện chữ mờ «Tìm kiếm theo tên» (MTT_12)'],
    [DONG, SC3],
  ], 'Positive'),
  t('HKG_UQ_08', 'Tìm `QA-AUTOTEST Người được` ở ngăn kéo → chỉ còn người có tên chứa chuỗi', P_UQ, TD('UQ_08', ' · từ khóa `QA-AUTOTEST Người được`'), CB('UQ_08'), [
    MOUQ('thanh_vien', 'UQ_08'),
    [MODS, 'Danh sách có «' + NUQ + '» và ít nhất một dòng khác không chứa «Người được» — ghi tên dòng đó làm đối chứng (R-59); chỉ có 1 dòng → vế lọc Blocked'],
    [TIMK('QA-AUTOTEST Người được'), 'Còn «' + NUQ + '»; không còn dòng đối chứng đã ghi ở bước 5; mọi dòng còn lại có tên chứa «QA-AUTOTEST Người được» (MTT_12–19)'],
    [DONG, SC3],
  ], 'Positive'),
  t('HKG_UQ_09', 'Tìm `xyz123` ở ngăn kéo → danh sách rỗng, không lỗi; xóa từ khóa → đủ lại', P_UQ, TD('UQ_09', ' · từ khóa không khớp ai `xyz123`'), CB('UQ_09'), [
    MOUQ('thanh_vien', 'UQ_09'),
    MODS,
    [TIMK('xyz123'), 'Không còn dòng nào, hiện «Không có dữ liệu» (chữ danh sách rỗng Observed 2026-10-07; khác thì chép nguyên văn); không 5xx, ngăn kéo không trắng'],
    ['Xóa trắng ô tìm → bấm nút tìm', 'Danh sách hiện lại, có «' + NUQ + '»'],
    [DONG, SC3],
  ], 'Negative'),
  t('HKG_UQ_10', 'Tìm chữ HOA `QA-AUTOTEST NGƯỜI ĐƯỢC` → ra «QA-AUTOTEST Người được ủy quyền» (không phân biệt hoa thường)', P_UQ, TD('UQ_10', ' · từ khóa `QA-AUTOTEST NGƯỜI ĐƯỢC`'), CB('UQ_10'), [
    MOUQ('thanh_vien', 'UQ_10'),
    MODS,
    [TIMK('QA-AUTOTEST NGƯỜI ĐƯỢC'), 'Có dòng «' + NUQ + '» (MTT_15); rỗng → Failed'],
    [DONG, SC3],
  ], 'Positive'),
  t('HKG_UQ_11', 'Tìm ký tự đặc biệt `!@#$%^&*()` ở ngăn kéo → không lỗi, ô tìm vẫn dùng được', P_UQ, TD('UQ_11', ' · từ khóa `!@#$%^&*()`'), CB('UQ_11'), [
    MOUQ('thanh_vien', 'UQ_11'),
    MODS,
    [TIMK('!@#$%^&*()'), 'Không 5xx, không trắng ngăn kéo; ô hiện nguyên `!@#$%^&*()` không lỗi font (MTT_14); mọi dòng còn lại (nếu có) có tên chứa chuỗi này'],
    [TIMK('QA-AUTOTEST Người được'), 'Có dòng «' + NUQ + '» — ô tìm không bị kẹt sau chuỗi đặc biệt'],
    [DONG, SC3],
  ], 'Negative'),
  t('HKG_UQ_12', 'Tìm thẻ HTML `</table>` ở ngăn kéo → không lỗi, hiện dạng text', P_UQ, TD('UQ_12', ' · từ khóa `</table>`'), CB('UQ_12'), [
    MOUQ('thanh_vien', 'UQ_12'),
    MODS,
    [TIMK('</table>'), 'Không 5xx; bố cục ngăn kéo không vỡ; ô hiện nguyên chuỗi `</table>` dạng text (MTT_16)'],
    [TIMK('QA-AUTOTEST Người được'), 'Có dòng «' + NUQ + '»'],
    [DONG, SC3],
  ], 'Negative'),
  t('HKG_UQ_13', 'Tìm có 3 khoảng trắng đầu/cuối `   QA-AUTOTEST Người được   ` → tự cắt, kết quả như không có khoảng trắng', P_UQ, TD('UQ_13', ' · từ khóa 3 khoảng trắng + `QA-AUTOTEST Người được` + 3 khoảng trắng'), CB('UQ_13'), [
    MOUQ('thanh_vien', 'UQ_13'),
    MODS,
    [TIMK('   QA-AUTOTEST Người được   '), 'Có dòng «' + NUQ + '» (MTT_17 — trim); rỗng → Failed'],
    [DONG, SC3],
  ], 'Positive'),
  t('HKG_UQ_14', 'Tìm tiếng Việt có dấu `Người được ủy quyền` → ra đúng người, không lỗi font', P_UQ, TD('UQ_14', ' · từ khóa `Người được ủy quyền`'), CB('UQ_14'), [
    MOUQ('thanh_vien', 'UQ_14'),
    MODS,
    [TIMK('Người được ủy quyền'), 'Có dòng «' + NUQ + '», tên hiện đủ dấu «Người được ủy quyền», không ô vuông / ký tự lạ (MTT_18)'],
    [DONG, SC3],
  ], 'Positive'),
  t('HKG_UQ_15', 'Dán (Ctrl+V) từ khóa `QA-AUTOTEST Người được` vào ô tìm ngăn kéo → như gõ tay', P_UQ, TD('UQ_15', ' · từ khóa dán từ Notepad `QA-AUTOTEST Người được` (gõ ở Notepad khi tắt bộ gõ — R-47)'), CB('UQ_15'), [
    MOUQ('thanh_vien', 'UQ_15'),
    MODS,
    'Mở Notepad, gõ `QA-AUTOTEST Người được` → bôi đen → Ctrl+C',
    ['Bấm vào ô «Tìm kiếm theo tên» của ngăn kéo → Ctrl+V → bấm nút tìm', 'Ô hiện đúng chuỗi đã dán; có dòng «' + NUQ + '» (MTT_19)'],
    [DONG, SC3],
  ], 'Positive'),
  t('HKG_UQ_16', 'Tìm theo tên phòng ban `Phòng Công nghệ thông tin` ở ngăn kéo — ghi nhận', P_UQ, TD('UQ_16', ' · từ khóa `Phòng Công nghệ thông tin`'), CB('UQ_16'), [
    MOUQ('thanh_vien', 'UQ_16'),
    MODS,
    [TIMK(PCNTT), 'Ghi nhận (Note demo 20.11.2024 «chưa cho tìm kiếm theo tên phòng ban»): chép nguyên văn danh sách trả về — có dòng đơn vị «' + PCNTT + '» không, có thành viên của phòng (vd «' + NUQ + '») không; không chấm Pass/Fail phần kết quả lọc; ' + SAN],
    [DONG, SC3],
  ], 'Positive'),
  t('HKG_UQ_17', 'Chọn 1 người «QA-AUTOTEST Người được ủy quyền» → sang mục «Đã ủy quyền (1)»', P_UQ, TD('UQ_17'), CB('UQ_17'), [
    [MOUQ('thanh_vien', 'UQ_17'), 'Mục «Đã ủy quyền (0)»'],
    MODS,
    [CHON(NUQ), 'Mục thành «Đã ủy quyền (1)», bên trong có «' + NUQ + '» kèm nút X đỏ (MTT_59)'],
    [DONG, SC3],
  ], 'Positive'),
  t('HKG_UQ_18', 'Chọn người rồi bỏ bằng X đỏ → Lưu → không tạo ủy quyền', P_UQ, TD('UQ_18'), CB('UQ_18'), [
    MOUQ('thanh_vien', 'UQ_18'),
    MODS,
    [CHON(NUQ), '«Đã ủy quyền (1)» có «' + NUQ + '» (nguồn có lựa chọn — R-59)'],
    [BO(NUQ), 'Về «Đã ủy quyền (0)»'],
    [LUU, PENDING('Q-HKG-112', '(b) thông báo khi Lưu không còn ai được chọn (case gốc HKG_UQ_21)') + '. Ngăn kéo còn mở → bấm X rồi làm tiếp bước 9'],
    [DOCTT, 'Không có dòng «Người được ủy quyền» (MTT_60)'],
    [LAI, '«Đã ủy quyền (0)»'],
    [DONG, SC3],
  ], 'Negative'),
  t('HKG_UQ_19', 'Chọn người rồi đóng ngăn kéo bằng X (không Lưu) → không tạo ủy quyền', P_UQ, TD('UQ_19'), CB('UQ_19'), [
    MOUQ('thanh_vien', 'UQ_19'),
    MODS,
    [CHON(NUQ), '«Đã ủy quyền (1)» (R-59)'],
    [DONG, 'Ngăn kéo đóng'],
    [DOCTT, 'Không có dòng «Người được ủy quyền» (MTT_61–62)'],
    [LAI, '«Đã ủy quyền (0)»'],
    [DONG, SC3],
  ], 'Negative'),
  t('HKG_UQ_20', 'Đã chọn người rồi nhấn Esc / bấm ra ngoài ngăn kéo — ghi nhận', P_UQ, TD('UQ_20'), CB('UQ_20'), [
    MOUQ('thanh_vien', 'UQ_20'),
    MODS,
    [CHON(NUQ), '«Đã ủy quyền (1)» (R-59)'],
    ['Nhấn phím Esc', GHI('Q-HKG-68', 'Esc có đóng ngăn kéo không, có giữ lựa chọn không')],
    ['Nếu ngăn kéo còn mở: bấm vào vùng tối bên ngoài ngăn kéo; nếu đã đóng: mở lại «Ủy quyền thay mặt» → chọn «' + NUQ + '» → bấm vùng tối bên ngoài', GHI('Q-HKG-68', 'bấm ngoài có đóng ngăn kéo không')],
    [DOCTT, 'Ghi có dòng «Người được ủy quyền» không — có (tức ủy quyền được tạo mà không bấm Lưu) thì chép lại, báo QA; ' + SC3_UQ],
  ], 'Negative'),
  t('HKG_UQ_21', 'Bấm Lưu khi chưa chọn người nhận nào — ghi nhận', P_CB, TD('UQ_21'), CB('UQ_21'), [
    [MOUQ('thanh_vien', 'UQ_21'), '«Đã ủy quyền (0)»'],
    [LUU, GHI('Q-HKG-112', '(b) Lưu khi chưa chọn ai: báo gì, ngăn kéo có đóng không')],
    [DOCTT, 'Không có dòng «Người được ủy quyền»; Trạng thái vẫn «Chưa phản hồi» (Observed sau công bố); ' + SC3],
  ], 'Validation'),
  t('HKG_UQ_22', 'Chọn 2 người nhận cùng lúc («QA-AUTOTEST Người được ủy quyền», «QA-AUTOTEST Hỗ trợ») — ghi nhận', P_UQ, TD('UQ_22'), CB('UQ_22'), [
    MOUQ('thanh_vien', 'UQ_22'),
    MODS,
    [CHON(NUQ), '«Đã ủy quyền (1)»'],
    [CHON('QA-AUTOTEST Hỗ trợ'), GHI('Q-HKG-112', '(c) được chọn nhiều người nhận không — người sau thay người trước / thêm thành «Đã ủy quyền (2)» / báo lỗi') + '; ghi số n ở «Đã ủy quyền (n)»'],
    [LUU, 'Ghi thông báo (nếu có), chép nguyên văn'],
    [DOCTT, 'Số tên ở dòng «Người được ủy quyền» khớp n đã ghi ở bước 7 (không lưu khác với cái đang hiển thị lúc Lưu)'],
    [MC('ho_tro', 'UQ_22'), 'Ghi có «Đồng ý ủy quyền» / «Từ chối ủy quyền» không — khớp với kết quả bước 9; ' + SC3_UQ],
  ], 'Business rule'),
  t('HKG_UQ_23', 'Bấm Lưu 2 lần thật nhanh → chỉ 1 ủy quyền', P_UQ, TD('UQ_23'), CB('UQ_23'), [
    MOUQ('thanh_vien', 'UQ_23'),
    MODS,
    CHON(NUQ),
    ['Mở DevTools tab Network, tick «Preserve log» (trước khi bấm — R-17) → double-click «Lưu»', 'Không 5xx; ghi số request lưu ủy quyền và mã từng request'],
    [LAI, '«Đã ủy quyền (1)», đúng 1 dòng «' + NUQ + '»'],
    [DONG + ', đọc khối «Thông tin người tham dự»', 'Dòng «Người được ủy quyền» có đúng 1 tên «' + NUQ + '»'],
    ['Đăng xuất, đăng nhập `nguoi_uy_quyen` → mở «Lịch họp cá nhân», ngày mai; mở chuông thông báo', 'Đúng 1 sự kiện ' + TIEU('UQ_23') + ' trên lịch; số thông báo ủy quyền của phiên này ghi lại (kênh: Q-HKG-109); ' + SC3_UQ],
  ], 'Negative'),

  // ───────── UC-02 Cá nhân ủy quyền cho cá nhân ─────────
  t('HKG_UQ_24', 'thanh_vien ủy quyền nguoi_uy_quyen (chưa được mời) → Lưu → tên ở «Đã ủy quyền», màn chờ hiện người được ủy quyền; người nhận có thông báo và phiên trên lịch', P_UQ, TD('UQ_24'), CB('UQ_24'), [
    [UQ('thanh_vien', 'UQ_24', NUQ), 'Lưu không báo lỗi (chữ thông báo nếu có: chép nguyên văn)'],
    [LAI, '«Đã ủy quyền (1)» có «' + NUQ + '» (MTT_59)'],
    [DONG + ', đọc khối «Thông tin người tham dự»', 'Có dòng «Người được ủy quyền» = «' + NUQ + '» (MTT_9 #6, MTT_68 «hiển thị ra ngoài thông tin màn hình chờ»)'],
    ['Đăng xuất, đăng nhập `nguoi_uy_quyen` → mở chuông thông báo', 'Có thông báo ủy quyền nhắc ' + TIEU('UQ_24') + ' (MTT_59). ' + PENDING('Q-HKG-109', 'kênh thông báo (chuông / email) — không thấy ở chuông thì ghi lại, chưa chấm')],
    ['Mở «Lịch họp cá nhân», chuyển tới ngày mai; mở Trang chủ', 'Lịch họp cá nhân có sự kiện ' + TIEU('UQ_24') + ' 09:00–11:00 (MTT_59 «hiển thị lịch của phiên họp trên lịch cá nhân»); không có → Failed; giờ lệch → Failed, cùng nguyên nhân HKG_TSP_77, không log bug riêng. ' + PENDING('Q-HKG-109', 'phiên có hiện ở Trang chủ không')],
    ['Bấm sự kiện ' + TIEU('UQ_24') + ' trên Lịch họp cá nhân', 'Màn chờ mở đúng phiên ' + TIEU('UQ_24') + ' (URL `/admin/meetings/scheduler?meetingId=…`), không chuyển `/auth/unauthorized` (MTT_59); không mở được → Failed; ' + SC3_UQ],
  ], 'Happy path'),
  t('HKG_UQ_25', 'Trạng thái của người ủy quyền sau khi Lưu, đang chờ người nhận — ghi nhận nhãn', P_UQ, TD('UQ_25'), CB('UQ_25'), [
    UQ('thanh_vien', 'UQ_25', NUQ),
    [DOCTT, GHI('Q-HKG-111', 'nhãn «Trạng thái» của người ủy quyền khi đang chờ người nhận') + '; có dòng «Người được ủy quyền» = «' + NUQ + '»'],
    [TPCT('UQ_25') + ', đọc dòng «QA-AUTOTEST Thành viên» và bộ đếm', GHI('Q-HKG-111', 'nhãn trạng thái của thanh_vien ở góc nhìn chủ trì và nhóm bộ đếm nào chứa thanh_vien') + '; Tổng = 4 (Chủ trì, Thư ký, Thành viên, Hỗ trợ mời ở bước 1). Tổng = 5 (có tính «' + NUQ + '» đang chờ) → chép lại, ghi nhận (spec chưa nói), không Failed; ' + SC3_UQ],
  ], 'State transition'),
  t('HKG_UQ_26', 'Người đã được mời nhưng chưa xác nhận không thể nhận ủy quyền: nguoi_duyet_tl và ho_tro', P_UQ.concat([PRE_2P.replace('` TC`', '` HT`')]),
    TD('UQ_26', ' · Người tham gia thứ hai «' + NDTL + '» (`nguoi_duyet_tl`) được mời, chưa phản hồi · phiên đối chứng ' + TIEU('UQ_26', ' HT') + ' có `ho_tro` được mời, chưa phản hồi'),
    CB('UQ_26', ', Người tham gia thêm «' + NDTL + '»').concat(CB('UQ_26', '', ' HT')), [
      [MOUQ('thanh_vien', 'UQ_26') + ' → ' + MODS, 'Danh sách có tài khoản đối chứng `nguoi_uy_quyen` cùng đơn vị, chưa được mời; không có → Blocked do dữ liệu'],
      [TIMK(NDTL), 'Không có dòng «' + NDTL + '» vì đã được mời dù chưa xác nhận (D-38); có → Failed'],
      [DONG, 'Không tạo ủy quyền cho `nguoi_duyet_tl`'],
      [MOUQ('thanh_vien', 'UQ_26', ' HT') + ' → ' + MODS, 'Danh sách mở ở phiên đối chứng'],
      [TIMK(NUQ), 'Có đúng dòng «' + NUQ + '» cùng đơn vị, chưa được mời ở phiên HT; không có → Blocked do đối chứng danh sách chưa đạt, chưa chấm vế `ho_tro`'],
      [TIMK('QA-AUTOTEST Hỗ trợ'), 'Không có dòng `ho_tro` vì đã được mời dù chưa xác nhận (D-38); có → Failed'],
      [DONG, 'Không tạo ủy quyền cho `ho_tro`; ' + SAN + '; ' + SC3_UQ],
    ], 'Business rule'),
  t('HKG_UQ_27', 'Người đã được mời không xuất hiện cả trước và sau khi Xác nhận tham gia', P_UQ, TD('UQ_27', ' · `thu_ky` đã được mời, Xác nhận tham gia trong case'), CB('UQ_27'), [
    MOUQ('thanh_vien', 'UQ_27'),
    MODS,
    [TIMK(NUQ), 'Có đúng dòng «' + NUQ + '» cùng đơn vị, chưa được mời; không có → Blocked do đối chứng danh sách chưa đạt, chưa chấm vế `thu_ky`'],
    [TIMK('QA-AUTOTEST Thư ký'), 'Không có dòng «QA-AUTOTEST Thư ký» khi chưa xác nhận vì đã được mời (D-38); có → Failed'],
    DONG,
    [XN('thu_ky', 'UQ_27'), 'thu_ky «Tham gia»'],
    MOUQ('thanh_vien', 'UQ_27'),
    MODS,
    [TIMK(NUQ), 'Vẫn có dòng «' + NUQ + '» sau khi `thu_ky` xác nhận; không có → Blocked do đối chứng danh sách chưa đạt, chưa chấm vế `thu_ky`'],
    [TIMK('QA-AUTOTEST Thư ký'), 'Vẫn không có dòng «QA-AUTOTEST Thư ký» sau xác nhận vì đã được mời (D-38); có → Failed'],
    [DONG, 'Không tạo ủy quyền cho `thu_ky`'],
    [MC('thu_ky', 'UQ_27'), 'Màn chờ thu_ky không có «Đồng ý ủy quyền» / «Từ chối ủy quyền», trạng thái vẫn «Tham gia»; có → Failed; ' + SC3_UQ],
  ], 'Business rule'),
  t('HKG_UQ_28', 'Người nhận nguoi_uy_quyen mở màn chờ → có Đồng ý ủy quyền / Từ chối ủy quyền', P_NHAN, TD('UQ_28'), CB('UQ_28'), [
    UQ('thanh_vien', 'UQ_28', NUQ),
    [MCN('nguoi_uy_quyen', 'UQ_28'), 'Màn chờ đúng phiên ' + TIEU('UQ_28') + ', có nút «Đồng ý ủy quyền» và «Từ chối ủy quyền» (MTT_6, MTT_59); thiếu → Failed; ' + SC3_UQ],
  ], 'Permission'),
  t('HKG_UQ_29', 'Không thể ủy quyền cho chu_tri đã được mời với vai Chủ trì', P_UQ, TD('UQ_29'), CB('UQ_29'), [
    MOUQ('thanh_vien', 'UQ_29'),
    MODS,
    [TIMK(NUQ), 'Có đúng dòng «' + NUQ + '» cùng đơn vị, chưa được mời; không có → Blocked do đối chứng danh sách chưa đạt, chưa chấm vế `chu_tri`'],
    [TIMK('QA-AUTOTEST Chủ trì'), 'Không có dòng «QA-AUTOTEST Chủ trì» vì đã được mời (D-38); có → Failed'],
    [DONG, 'Không tạo ủy quyền cho `chu_tri`; ' + SC3_UQ],
  ], 'Business rule'),

  // ───────── UC-03 Người nhận Đồng ý / Từ chối ─────────
  t('HKG_UQ_30', 'nguoi_uy_quyen Đồng ý ủy quyền → «Tham gia», tích xanh; tên người nhận và người ủy quyền cùng ở Thành phần tham dự', P_NHAN, TD('UQ_30'), CB('UQ_30'), [
    UQ('thanh_vien', 'UQ_30', NUQ),
    [DONGY('nguoi_uy_quyen', 'UQ_30'), 'Không lỗi; «Đồng ý ủy quyền» / «Từ chối ủy quyền» ẩn; Trạng thái «Tham gia», tích xanh cạnh tên (MTT_46)'],
    [TPCT('UQ_30'), 'Danh sách có cả «QA-AUTOTEST Thành viên» và «' + NUQ + '» (README §4.3 «hiện tên cả hai»); thiếu một → Failed; ' + SC3_UQ],
  ], 'Happy path'),
  t('HKG_UQ_31', 'Đồng ý ủy quyền → sau khi phiên bắt đầu, người nhận có «Tham gia phiên họp» và vào phòng được', P_NHAN.concat([PRE_BD]), TD('UQ_31', ' · phiên hôm nay, bắt đầu = hiện tại + 10 phút'), CB_NAY('UQ_31'), [
    UQ('thanh_vien', 'UQ_31', NUQ),
    [DONGY('nguoi_uy_quyen', 'UQ_31', '', 'hôm nay'), 'Trạng thái «Tham gia» (MTT_46)'],
    BATDAU('UQ_31'),
    [MCN('nguoi_uy_quyen', 'UQ_31', '', 'hôm nay') + ' → «Tham gia phiên họp» (URL có `&join=1`)', 'Có nút «Tham gia phiên họp» (MTT_6); vào phòng, URL có `&join=1`, header hiện tiêu đề ' + TIEU('UQ_31') + '; ' + SC3_CHAY_UQ],
  ], 'State transition'),
  t('HKG_UQ_32', 'nguoi_uy_quyen Từ chối + lý do → «Vắng mặt», phiên không còn trên lịch người nhận', P_NHAN, TD('UQ_32', ' · lý do ' + LY('UQ_32')), CB('UQ_32'), [
    UQ('thanh_vien', 'UQ_32', NUQ),
    [MOTC('nguoi_uy_quyen', 'UQ_32'), 'Popup lý do mở: có tiêu đề, nhãn lý do có dấu * bắt buộc, ô lý do trống có chữ mờ, nút «Gửi» · «Hủy» · X (chép nguyên văn nhãn; Observed popup Báo vắng là «Lý do vắng mặt *», «Nhập lý do»)'],
    ['Nhập lý do `QA-AUTOTEST UQ_32 <RUN_ID> từ chối` → Gửi', 'Popup đóng; Trạng thái «Vắng mặt», X đỏ cạnh tên; không còn «Đồng ý ủy quyền» (MTT_50)'],
    ['Mở «Lịch họp cá nhân», chuyển tới ngày mai; mở Trang chủ', 'Không còn sự kiện / thẻ ' + TIEU('UQ_32') + ' (MTT_50); còn → Failed; ' + SC3_UQ],
  ], 'State transition'),
  t('HKG_UQ_33', 'Từ chối ủy quyền để trống lý do → báo «Lý do vắng mặt không được để trống», vẫn Chưa phản hồi', P_NHAN, TD('UQ_33', ' · lý do để trống'), CB('UQ_33'), [
    UQ('thanh_vien', 'UQ_33', NUQ),
    [MOTC('nguoi_uy_quyen', 'UQ_33'), 'Popup lý do mở, ô lý do trống'],
    ['Để trống ô lý do → bấm «Gửi»', PENDING('Q-HKG-107', 'chữ thông báo (spec MTT_51 «Lý do vắng mặt không được để trống»)') + '; có báo lỗi, popup vẫn mở, không gửi'],
    ['Bấm X đóng popup → ' + DOCTT, 'Vẫn có «Đồng ý ủy quyền» · «Từ chối ủy quyền», Trạng thái «Chưa phản hồi» (MTT_51); ' + SC3_UQ],
  ], 'Validation'),
  t('HKG_UQ_34', 'Từ chối ủy quyền: nhập lý do → Hủy → vẫn Chưa phản hồi', P_NHAN, TD('UQ_34', ' · lý do ' + LY('UQ_34')), CB('UQ_34'), [
    UQ('thanh_vien', 'UQ_34', NUQ),
    MOTC('nguoi_uy_quyen', 'UQ_34'),
    ['Nhập lý do `QA-AUTOTEST UQ_34 <RUN_ID> từ chối` → bấm «Hủy»', 'Popup đóng, không gửi'],
    [DOCTT, 'Vẫn có «Đồng ý ủy quyền» · «Từ chối ủy quyền», Trạng thái «Chưa phản hồi» (MTT_52); ' + SC3_UQ],
  ], 'Negative'),
  t('HKG_UQ_35', 'Từ chối ủy quyền: nhập lý do → X → vẫn Chưa phản hồi', P_NHAN, TD('UQ_35', ' · lý do ' + LY('UQ_35')), CB('UQ_35'), [
    UQ('thanh_vien', 'UQ_35', NUQ),
    MOTC('nguoi_uy_quyen', 'UQ_35'),
    ['Nhập lý do `QA-AUTOTEST UQ_35 <RUN_ID> từ chối` → bấm X của popup', 'Popup đóng, không gửi'],
    [DOCTT, 'Vẫn có «Đồng ý ủy quyền» · «Từ chối ủy quyền», Trạng thái «Chưa phản hồi» (MTT_53); ' + SC3_UQ],
  ], 'Negative'),
  t('HKG_UQ_36', 'Lý do từ chối ủy quyền toàn khoảng trắng (5 dấu cách) → như để trống', P_NHAN, TD('UQ_36', ' · lý do = 5 dấu cách'), CB('UQ_36'), [
    UQ('thanh_vien', 'UQ_36', NUQ),
    MOTC('nguoi_uy_quyen', 'UQ_36'),
    ['Gõ 5 dấu cách vào ô lý do → bấm «Gửi»', 'Báo lỗi bắt buộc như để trống (' + CHU_TRONG + '), popup vẫn mở, không gửi (mục 2.10)'],
    ['Bấm X đóng popup → ' + DOCTT, 'Trạng thái «Chưa phản hồi», còn «Đồng ý ủy quyền»; ' + SC3_UQ],
  ], 'Validation'),
  t('HKG_UQ_37', 'Lý do từ chối ủy quyền có thẻ HTML `</table><b>từ chối</b>` → hiển thị dạng text', P_NHAN, TD('UQ_37', ' · lý do ' + HTML('UQ_37')), CB('UQ_37'), [
    UQ('thanh_vien', 'UQ_37', NUQ),
    [TUCHOI('nguoi_uy_quyen', 'UQ_37', '</table><b>từ chối</b> QA-AUTOTEST UQ_37 <RUN_ID>'), 'Gửi được, Trạng thái «Vắng mặt»'],
    [TPCT('UQ_37') + ' → bấm tên «' + NUQ + '» (không có dòng này thì bấm «QA-AUTOTEST Thành viên») mở popup chi tiết', 'Lý do hiện nguyên văn `</table><b>từ chối</b> …` dạng text, chữ «từ chối» không in đậm, bố cục popup không vỡ (mục 20 #1); không nơi nào hiện lý do → riêng vế hiển thị Blocked, ghi lại; ' + SC3_UQ],
  ], 'Validation'),
  t('HKG_UQ_38', 'Lý do từ chối ủy quyền 5.000 ký tự — ghi nhận', P_NHAN, TD('UQ_38', ' · lý do: ' + DAI('UQ_38')), CB('UQ_38'), [
    UQ('thanh_vien', 'UQ_38', NUQ),
    MOTC('nguoi_uy_quyen', 'UQ_38'),
    ['Bấm vào ô lý do → Ctrl+V chuỗi 5.000 ký tự (Test Data) → bấm «Gửi»', GHI('Q-HKG-117', 'độ dài tối đa lý do từ chối ủy quyền') + '; ghi: gửi được / báo lỗi (chép nguyên văn) / bị cắt'],
    [TPCT('UQ_38') + ' → bấm tên «' + NUQ + '» mở chi tiết; đếm độ dài lý do hiển thị bằng DevTools Console', 'Ghi số ký tự đo được; ngắn hơn 5.000 mà không có thông báo nào → ghi «cắt im lặng», báo QA (không tự chấm ngưỡng — K-01); ' + SC3_UQ],
  ], 'Boundary'),
  t('HKG_UQ_39', 'Người ủy quyền thấy kết quả phản hồi (Đồng ý / Từ chối) ở màn chờ của mình — ghi nhận', P_NHAN.concat([PRE_2P]), TD('UQ_39', ' · 2 phiên: ' + TIEU('UQ_39', ' DY') + ' (người nhận Đồng ý), ' + TIEU('UQ_39', ' TC') + ' (người nhận Từ chối, lý do ' + LY('UQ_39') + ')'),
    CB('UQ_39', '', ' DY').concat(CB('UQ_39', '', ' TC')), [
      UQ('thanh_vien', 'UQ_39', NUQ, ' DY'),
      UQ('thanh_vien', 'UQ_39', NUQ, ' TC'),
      [DONGY('nguoi_uy_quyen', 'UQ_39', ' DY'), '«Tham gia»'],
      [TUCHOI('nguoi_uy_quyen', 'UQ_39', 'QA-AUTOTEST UQ_39 <RUN_ID> từ chối', ' TC'), '«Vắng mặt»'],
      [MC('thanh_vien', 'UQ_39', ' DY') + ', đọc khối «Thông tin người tham dự»', GHI('Q-HKG-111', 'nhãn trạng thái người ủy quyền sau khi người nhận Đồng ý') + '; dòng «Người được ủy quyền» = «' + NUQ + '»'],
      [MC('thanh_vien', 'UQ_39', ' TC') + ', đọc khối «Thông tin người tham dự»', GHI('Q-HKG-111', 'nhãn trạng thái người ủy quyền sau khi người nhận Từ chối, có hiện lý do từ chối không') + '; ' + SC3_UQ],
    ], 'State transition'),
  t('HKG_UQ_40', 'chu_tri tìm tên người được ủy quyền ở panel Thành phần trong phòng → hiện cả người đã ủy quyền', P_NHAN.concat([PRE_BD]), TD('UQ_40', ' · phiên hôm nay · từ khóa `QA-AUTOTEST Người được`'), CB_NAY('UQ_40'), [
    UQ('thanh_vien', 'UQ_40', NUQ),
    [DONGY('nguoi_uy_quyen', 'UQ_40', '', 'hôm nay'), '«Tham gia»'],
    BATDAU('UQ_40'),
    ['Trong phòng (chu_tri): mở panel Thành phần → gõ `QA-AUTOTEST Người được` vào ô tìm', 'Kết quả có «' + NUQ + '» và hiện kèm người đã ủy quyền «QA-AUTOTEST Thành viên» (cùng dòng hoặc dòng liền — chép cách hiển thị) (TPTD_70, lỗi khách #5513); chỉ có một trong hai → Failed; ' + SC3_CHAY_UQ],
  ], 'Business rule'),
  t('HKG_UQ_41', 'Nhận 2 ủy quyền (thanh_vien, ho_tro) → Đồng ý 1 → ủy quyền còn lại tự hủy, mất khỏi lịch', P_NHAN, TD('UQ_41'), CB('UQ_41'), [
    UQ('thanh_vien', 'UQ_41', NUQ),
    UQ('ho_tro', 'UQ_41', NUQ),
    [LICHCN('nguoi_uy_quyen'), 'Lịch có 2 thẻ của phiên ' + TIEU('UQ_41') + ' (Note Ủy quyền «hiển thị dưới dạng thẻ trên lịch»); chỉ 1 → ghi lại cách hiển thị'],
    ['Bấm thẻ ủy quyền từ «QA-AUTOTEST Thành viên» (không phân biệt được nguồn → bấm thẻ đầu, ghi tên người ủy quyền hiện ở màn chờ) → «Đồng ý ủy quyền»', '«Tham gia», tích xanh; ghi X = tên người ủy quyền hiện ở màn chờ vừa Đồng ý, Y = người còn lại'],
    ['Mở lại «Lịch họp cá nhân», ngày mai', 'Chỉ còn 1 thẻ của phiên — thẻ ủy quyền còn lại ẩn (MTT_47, Phân tích ủy quyền R15, Note Ủy quyền)'],
    ['Đăng xuất, đăng nhập tài khoản của Y (`ho_tro` nếu X = «QA-AUTOTEST Thành viên», ngược lại `thanh_vien`) → màn chờ ' + TIEU('UQ_41') + ', đọc khối «Thông tin người tham dự»', 'Ủy quyền của Y bị hủy: không còn dòng «Người được ủy quyền» = «' + NUQ + '» (README §4.3 «tự động bị hủy»)'],
    ['Đăng xuất, đăng nhập tài khoản của X → màn chờ, đọc khối «Thông tin người tham dự»', 'Dòng «Người được ủy quyền» = «' + NUQ + '» vẫn còn (ủy quyền đã Đồng ý không bị hủy nhầm); ' + SC3_UQ],
  ], 'Business rule'),
  t('HKG_UQ_42', 'Đồng ý ủy quyền sau khi đã Từ chối — ghi nhận', P_NHAN, TD('UQ_42', ' · lý do ' + LY('UQ_42')), CB('UQ_42'), [
    UQ('thanh_vien', 'UQ_42', NUQ),
    MCN('nguoi_uy_quyen', 'UQ_42'),
    'Chép URL màn chờ (thanh địa chỉ) vào evidence',
    ['Bấm «Từ chối ủy quyền» → nhập lý do `QA-AUTOTEST UQ_42 <RUN_ID> từ chối` → Gửi', '«Vắng mặt»'],
    ['Mở lại URL đã chép (F5)', 'Ghi còn «Đồng ý ủy quyền» không'],
    ['Nếu còn: bấm «Đồng ý ủy quyền»', 'Ghi nhận (mục 16 — chuyển trạng thái ngược chưa có spec): chép trạng thái sau thao tác và thông báo; không chấm Pass/Fail; ' + SAN + '; ' + SC3_UQ],
  ], 'State transition'),
  t('HKG_UQ_43', 'Sau Đồng ý ủy quyền → không còn «Từ chối ủy quyền»', P_NHAN, TD('UQ_43', ' · lý do ' + LY('UQ_43')), CB('UQ_43'), [
    UQ('thanh_vien', 'UQ_43', NUQ),
    [DONGY('nguoi_uy_quyen', 'UQ_43'), '«Tham gia»'],
    [DOCTT, 'Không còn «Từ chối ủy quyền» (D-101 / L-09/#8316, cùng UQ_30). Còn nút → Failed'],
    ['Nếu còn «Từ chối ủy quyền»: bấm → nhập lý do `QA-AUTOTEST UQ_43 <RUN_ID> từ chối` → Gửi — chép trạng thái (bằng chứng FAIL)', 'Không được Từ chối sau Đồng ý; từ chối được / trạng thái đổi → Failed; ' + SAN + '; ' + SC3_UQ],
  ], 'State transition'),
  t('HKG_UQ_44', 'Đồng ý ủy quyền khi phiên đã Đang diễn ra — ghi nhận', P_NHAN.concat([PRE_BD]), TD('UQ_44', ' · phiên hôm nay'), CB_NAY('UQ_44'), [
    UQ('thanh_vien', 'UQ_44', NUQ),
    BATDAU('UQ_44'),
    [MCN('nguoi_uy_quyen', 'UQ_44', '', 'hôm nay'), GHI('Q-HKG-115', 'phiên Đang diễn ra còn «Đồng ý ủy quyền» không')],
    ['Nếu có: bấm «Đồng ý ủy quyền» → bấm «Tham gia phiên họp» (nếu có)', GHI('Q-HKG-115', 'đồng ý khi đang diễn ra có được, có vào phòng được không') + '; ' + SC3_CHAY_UQ],
  ], 'State transition'),
  t('HKG_UQ_45', 'Người nhận đã Đồng ý ủy quyền tiếp cho người thứ 3 (nguoi_duyet_tl)', P_NHAN, TD('UQ_45', ' · người thứ 3 `nguoi_duyet_tl` («' + NDTL + '»), không được mời'), CB('UQ_45'), [
    UQ('thanh_vien', 'UQ_45', NUQ),
    [DONGY('nguoi_uy_quyen', 'UQ_45'), '«Tham gia»'],
    ['Tại màn chờ (nguoi_uy_quyen): «Ủy quyền thay mặt» → ' + MODS + ' → ' + CHON(NDTL) + ' → Lưu', '[PENDING Q&A Q-HKG-121] Riêng phần «người được ủy quyền có nút «Ủy quyền thay mặt» sau khi đã Đồng ý không» (Thao tác màn hình chờ dòng 6 không cho Người được ủy quyền; MTT_6 và Note Ủy quyền cho): chép nguyên văn, chưa chấm. Không có nút → bước 7–8 Blocked. Có nút: Lưu không báo lỗi'],
    [DOCTT, 'Dòng «Người được ủy quyền» = «' + NDTL + '» (Note Ủy quyền «người nhận ủy quyền có thể ủy quyền cho người thứ 3»)'],
    [MCN('nguoi_duyet_tl', 'UQ_45'), 'Màn chờ của nguoi_duyet_tl có «Đồng ý ủy quyền» · «Từ chối ủy quyền»'],
    [TPCT('UQ_45'), 'Ghi nhận: «' + NDTL + '» hiện là người đại diện cho «QA-AUTOTEST Thành viên» (người ủy quyền ban đầu — Note Ủy quyền); chép trạng thái «' + NUQ + '» sau khi ủy quyền tiếp; ' + SC3_UQ],
  ], 'Business rule'),

  // ───────── UC-04 Sửa / hủy ủy quyền ─────────
  t('HKG_UQ_46', 'Đổi người nhận A → B: A nhận thông báo hủy, mất lịch; B nhận thông báo, có lịch', P_NHAN, TD('UQ_46', ' · A = `nguoi_uy_quyen`, B = `nguoi_duyet_tl` (cả hai không được mời)'), CB('UQ_46'), [
    UQ('thanh_vien', 'UQ_46', NUQ),
    [LICHCN('nguoi_uy_quyen'), 'A có sự kiện ' + TIEU('UQ_46') + ' (mốc trước khi đổi)'],
    MOUQ('thanh_vien', 'UQ_46'),
    [BO(NUQ), '«Đã ủy quyền (0)»'],
    [MODS + ' → ' + CHON(NDTL), '«Đã ủy quyền (1)» có «' + NDTL + '»'],
    [LUU, 'Lưu không báo lỗi'],
    [DOCTT, 'Dòng «Người được ủy quyền» = «' + NDTL + '» (MTT_68)'],
    [LICHCN('nguoi_uy_quyen'), 'Lịch của A không còn sự kiện ' + TIEU('UQ_46') + ' (MTT_68). ' + PENDING('Q-HKG-109', 'thông báo hủy ủy quyền ở chuông — case gốc kênh thông báo là HKG_UQ_24')],
    [LICHCN('nguoi_duyet_tl'), 'Lịch của B có sự kiện ' + TIEU('UQ_46') + ' 09:00–11:00 (MTT_68). ' + PENDING('Q-HKG-109', 'thông báo ủy quyền ở chuông của B') + '; ' + SC3_UQ],
  ], 'Happy path'),
  t('HKG_UQ_47', 'Xóa ủy quyền trước khi người nhận phản hồi → người nhận mất phiên trên lịch', P_NHAN, TD('UQ_47'), CB('UQ_47'), [
    UQ('thanh_vien', 'UQ_47', NUQ),
    [LICHCN('nguoi_uy_quyen'), 'Có sự kiện ' + TIEU('UQ_47') + ' (mốc trước khi xóa)'],
    [MOUQ('thanh_vien', 'UQ_47') + ' → ' + BO(NUQ) + ' → Lưu', 'Lưu không báo lỗi'],
    [DOCTT, 'Không còn dòng «Người được ủy quyền» (MTT_69)'],
    [LICHCN('nguoi_uy_quyen'), 'Lịch không còn sự kiện ' + TIEU('UQ_47') + ' (MTT_69). ' + PENDING('Q-HKG-109', 'thông báo hủy ủy quyền ở chuông') + '; ' + SC3_UQ],
  ], 'State transition'),
  t('HKG_UQ_48', 'Đổi rồi xóa ủy quyền sau khi người nhận đã Đồng ý — ghi nhận', P_NHAN, TD('UQ_48'), CB('UQ_48'), [
    UQ('thanh_vien', 'UQ_48', NUQ),
    [DONGY('nguoi_uy_quyen', 'UQ_48'), '«Tham gia»'],
    MOUQ('thanh_vien', 'UQ_48'),
    [BO(NUQ), '«Đã ủy quyền (0)»'],
    [MODS + ' → ' + CHON(NDTL), '«Đã ủy quyền (1)» có «' + NDTL + '»'],
    [LUU, GHI('Q-HKG-112', '(d) đổi người nhận sau khi người nhận đã Đồng ý có được không') + '; chép thông báo'],
    [DOCTT, 'Ghi dòng «Người được ủy quyền» hiện ai'],
    [MOUQ('thanh_vien', 'UQ_48') + ' → bấm X đỏ cạnh người đang ở mục «Đã ủy quyền» → Lưu', GHI('Q-HKG-112', '(d) xóa ủy quyền sau khi người nhận đã Đồng ý có được không')],
    [MCN('nguoi_uy_quyen', 'UQ_48'), 'Ghi trạng thái nguoi_uy_quyen (còn «Tham gia» / mất phiên); ' + SC3_UQ],
  ], 'State transition'),

  // ───────── UC-05 Cá nhân ủy quyền cho đơn vị ─────────
  t('HKG_UQ_49', 'thanh_vien ủy quyền cho đơn vị «Phòng Công nghệ thông tin» → đơn vị ở «Đã ủy quyền», phiên ở lịch đơn vị, đại diện đơn vị có Ủy quyền thay mặt đơn vị / Báo vắng', P.concat([PRE_CB, PRE_UQ, PRE_QLDV, PRE_DV]), TD('UQ_49', ' · đơn vị nhận «Phòng Công nghệ thông tin» KHÔNG được mời'), CB('UQ_49'), [
    [UQ('thanh_vien', 'UQ_49', PCNTT), 'Lưu không báo lỗi'],
    [LAI, '«Đã ủy quyền (1)» có «' + PCNTT + '» (MTT_63)'],
    [DONG + ', đọc khối «Thông tin người tham dự»', 'Dòng «Người được ủy quyền» = «' + PCNTT + '»'],
    [LDV('UQ_49'), 'Lịch họp đơn vị có sự kiện ' + TIEU('UQ_49') + ' 09:00–11:00 ngày mai (MTT_63)'],
    ['Bấm sự kiện (màn chờ của đơn vị mở), đọc các nút', 'Có nút ủy quyền thay đơn vị và «Báo vắng» (MTT_63). ' + PENDING('Q-HKG-110', 'tên nút «Ủy quyền đại diện đơn vị» (MTT_9 #8) hay «Ủy quyền thay mặt đơn vị» (MTT_63)') + '; ' + SC3_UQ],
  ], 'Happy path'),
  t('HKG_UQ_50', 'Chọn đơn vị rồi bỏ bằng X đỏ → Lưu → không ủy quyền, lịch đơn vị không có phiên', P.concat([PRE_CB, PRE_UQ, PRE_QLDV, PRE_DV]), TD('UQ_50'), CB('UQ_50'), [
    MOUQ('thanh_vien', 'UQ_50'),
    MODS,
    [CHON(PCNTT), '«Đã ủy quyền (1)» có «' + PCNTT + '» (R-59)'],
    [BO(PCNTT), '«Đã ủy quyền (0)»'],
    [LUU, PENDING('Q-HKG-112', '(b) thông báo khi Lưu không còn ai được chọn (case gốc HKG_UQ_21)') + '. Ngăn kéo còn mở → bấm X rồi làm tiếp bước 9'],
    [DOCTT, 'Không có dòng «Người được ủy quyền» (MTT_64)'],
    [LDV('UQ_50'), 'Không có sự kiện ' + TIEU('UQ_50') + '; ' + SC3],
  ], 'Negative'),
  t('HKG_UQ_51', 'Chọn đơn vị rồi đóng ngăn kéo bằng X → không ủy quyền', P.concat([PRE_CB, PRE_UQ, PRE_QLDV, PRE_DV]), TD('UQ_51'), CB('UQ_51'), [
    MOUQ('thanh_vien', 'UQ_51'),
    MODS,
    [CHON(PCNTT), '«Đã ủy quyền (1)» (R-59)'],
    [DONG, 'Ngăn kéo đóng (UI iMeeting chỉ có X — Observed; spec MTT_65 còn nhắc nút Đóng)'],
    [DOCTT, 'Không có dòng «Người được ủy quyền» (MTT_65–66)'],
    [LDV('UQ_51'), 'Không có sự kiện ' + TIEU('UQ_51') + '; ' + SC3],
  ], 'Negative'),

  // ───────── UC-06 Đơn vị được mời — đại diện đơn vị ─────────
  t('HKG_UQ_52', 'quan_ly (QL lịch Phòng Công nghệ thông tin) thấy phiên ở Lịch họp đơn vị', P.concat([PRE_CB, PRE_QLDV]), TDV('UQ_52'), CB('UQ_52', DV), [
    [LDV('UQ_52'), 'Có sự kiện ' + TIEU('UQ_52') + ' 09:00–11:00 ngày mai (MTT_63; lịch đơn vị theo QL lịch — D-26). D-105: lời mời/TB Công bố ĐV tới **trưởng ĐV**, không đồng nghĩa quan_ly nhận TB cá nhân. Không thấy sự kiện lịch ĐV: kiểm D-26 — chưa gán → Blocked; đã gán mà vẫn không → chép lại; giờ lệch → Failed như HKG_TSP_77'],
    ['Bấm sự kiện', 'Màn chờ mở đúng phiên ' + TIEU('UQ_52') + '; ' + SC3],
  ], 'Happy path'),
  t('HKG_UQ_53', 'Màn chờ đơn vị được mời: trưởng ĐV (D-105) hoặc đại diện/QL lịch thao tác «Ủy quyền…» · «Báo vắng», đơn vị Chưa phản hồi', P_DV, TDV('UQ_53'), CB('UQ_53', DV), [
    [MCDV('UQ_53') + ', đọc các nút (đăng nhập đúng **trưởng ĐV** nếu trưởng ≠ quan_ly — D-105)', 'Có nút ủy quyền/phân công và «Báo vắng» (MTT_9 #8, MTT_63, D-105 D13). ' + PENDING('Q-HKG-110', 'bộ nút và tên nút') + '. quan_ly không phải trưởng mà vẫn vào được như trưởng → ghi nhận lệch D-105'],
    ['Đọc khối «Thông tin người tham dự»', 'Người/đơn vị tham dự = «' + PCNTT + '», Trạng thái «Chưa phản hồi» (MTT_9 #2, #4)'],
    ['Bấm «Báo vắng»', 'Popup «Lý do vắng mặt» mở: nhãn «Lý do vắng mặt *», ô «Nhập lý do» trống, nút Gửi · Hủy · X (Observed màn chờ cá nhân)'],
    ['Bấm X đóng popup', 'Đơn vị vẫn «Chưa phản hồi»; ' + SC3],
  ], 'Permission'),
  t('HKG_UQ_54', 'Danh sách chọn người của ủy quyền đơn vị gồm thành viên đơn vị cha + đơn vị con', P_DV, TDV('UQ_54', ' · đơn vị con của «Phòng Công nghệ thông tin» và tên 1 thành viên: QA cấp trước khi chạy (dữ liệu nghiệp vụ — K-02), hoặc `admin_A` tra ở màn quản lý đơn vị / người dùng của hệ thống và ghi route đã dùng vào evidence; không có đơn vị con có thành viên → vế đơn vị con Blocked, không tự tạo'), CB('UQ_54', DV), [
    MCDV('UQ_54'),
    ['Bấm «Ủy quyền đại diện đơn vị»', 'Popup ủy quyền đơn vị mở, có ô «Chọn người tham dự» (MTT_67)'],
    ['Mở ô «Chọn người tham dự», cuộn hết danh sách', 'Có thành viên đơn vị cha: «QA-AUTOTEST Thành viên», «' + NUQ + '», «' + NDTL + '» (cùng «' + PCNTT + '» — D-22) (MTT_67)'],
    ['Gõ tên thành viên đơn vị con (Test Data) vào ô chọn', 'Có thành viên đơn vị con (MTT_67 «đơn vị cha + đơn vị con», Note demo 20.11.2024); không có → Failed; chưa có dữ liệu đơn vị con → vế này Blocked'],
    ['Bấm X đóng popup (không Lưu)', SC3],
  ], 'Business rule'),
  t('HKG_UQ_55', 'Đơn vị ủy quyền cho nguoi_duyet_tl (chọn người tham dự + người đại diện) → Lưu → nguoi_duyet_tl nhận thông báo, có phiên trên lịch', P_DV.concat([PRE_DSDV]), TDV('UQ_55', ' · người nhận `nguoi_duyet_tl` (thành viên Phòng Công nghệ thông tin, không được mời cá nhân)'), CB('UQ_55', DV), [
    'Đăng xuất, đăng nhập `nguoi_duyet_tl` → ghi số trên chuông thông báo',
    [UQDV('UQ_55', NDTL, NDTL), 'Lưu không báo lỗi; popup không có ô người đại diện thì bỏ qua ô đó và ghi lại'],
    ['Đọc khối «Thông tin người tham dự» của màn chờ đơn vị', 'Dòng «Thành phần tham dự của đơn vị» (Note demo 20.11.2024) = «' + NDTL + '»; UI còn nhãn cũ «Người được ủy quyền» / «Người đại diện đơn vị» → chép nguyên văn, ghi Spec mismatch, không Failed (MTT_9 #5–6)'],
    [LICHCN('nguoi_duyet_tl'), 'Số chuông tăng so với bước 4; có thông báo ủy quyền từ «' + PCNTT + '» nhắc ' + TIEU('UQ_55') + ' (MTT_67; kênh: PENDING Q-HKG-109 như HKG_UQ_24 — không thấy ở chuông thì ghi lại, chưa chấm); lịch có sự kiện ' + TIEU('UQ_55') + ' 09:00–11:00 (MTT_67)'],
    ['Bấm thẻ ủy quyền của đơn vị (màn chờ mở)', 'Có «Đồng ý ủy quyền» · «Từ chối ủy quyền» (MTT_67); ' + SC3_UQ],
  ], 'State transition'),
  t('HKG_UQ_56', 'Đơn vị Đồng ý tham gia → bật popup ủy quyền, phải chọn người mới hoàn tất', P_DV.concat([PRE_DSDV]), TDV('UQ_56'), CB('UQ_56', DV), [
    [MCDV('UQ_56') + ' → bấm «Xác nhận tham gia»', 'Bật popup ủy quyền đơn vị (Note demo 20.11.2024, UseCase Màn hình chờ); đơn vị chuyển «Tham gia» luôn mà không hỏi người → Failed; không có nút «Xác nhận tham gia» → ghi lại, Blocked theo Q-HKG-110'],
    ['Bấm X đóng popup (chưa chọn ai)', 'Popup đóng'],
    [DOCTT, 'Đơn vị vẫn «Chưa phản hồi» — chưa chọn người thì chưa hoàn tất'],
    ['Bấm lại «Xác nhận tham gia» → Chọn người tham dự = «' + NUQ + '» → Lưu', 'Popup đóng, không báo lỗi'],
    [DOCTT, 'Dòng «Thành phần tham dự của đơn vị» (Note demo 20.11.2024) = «' + NUQ + '»; UI còn nhãn cũ «Người được ủy quyền» / «Người đại diện đơn vị» → chép nguyên văn, ghi Spec mismatch, không Failed; chép Trạng thái đơn vị; ' + SC3_UQ],
  ], 'Business rule'),
  t('HKG_UQ_57', 'Người đại diện đơn vị Đồng ý ủy quyền → «Tham gia»; đơn vị chuyển «Tham gia»', P_DV.concat([PRE_DSDV, PRE_DD, PRE_NHAN]), TDV('UQ_57', ' · người nhận `nguoi_uy_quyen` vừa là người tham dự vừa là người đại diện đơn vị (MTT_67 bước 2–3, MTT_49)'), CB('UQ_57', DV), [
    UQDV('UQ_57', NUQ, NUQ),
    [DONGY('nguoi_uy_quyen', 'UQ_57'), 'Trạng thái «Tham gia», tích xanh (MTT_48)'],
    [TPCT('UQ_57'), '«' + NUQ + '» «Tham gia». ' + PENDING('Q-HKG-122', 'trạng thái dòng «' + PCNTT + '» sau khi người đại diện Đồng ý (MTT_49 «Tham gia»)') + '; ' + SC3_UQ],
  ], 'State transition'),
  t('HKG_UQ_58', 'Người được chọn làm đại diện đơn vị Từ chối ủy quyền → vắng; đơn vị «Chưa phản hồi»', P_DV.concat([PRE_DSDV, PRE_DD, PRE_NHAN]), TDV('UQ_58', ' · người tham dự `nguoi_duyet_tl`, người đại diện `nguoi_uy_quyen` · lý do ' + LY('UQ_58')), CB('UQ_58', DV), [
    UQDV('UQ_58', NDTL, NUQ),
    [TUCHOI('nguoi_uy_quyen', 'UQ_58', 'QA-AUTOTEST UQ_58 <RUN_ID> từ chối'), 'Trạng thái «Vắng mặt», X đỏ cạnh tên (MTT_54)'],
    ['Mở «Lịch họp cá nhân», ngày mai', 'Không còn sự kiện ' + TIEU('UQ_58') + ' (MTT_54)'],
    [TPCT('UQ_58'), PENDING('Q-HKG-122', 'trạng thái đơn vị sau khi người đại diện từ chối (MTT_54 «Chưa phản hồi» vs Note demo 20.11.2024 «trạng thái đơn vị giống trạng thái người đại diện»)') + '. Dòng «' + PCNTT + '» vẫn có trong danh sách thành phần; ' + SC3_UQ],
  ], 'State transition'),
  t('HKG_UQ_59', 'Thành viên được chọn làm người tham dự Từ chối ủy quyền đơn vị → vắng; đơn vị «Chưa phản hồi»', P_DV.concat([PRE_DSDV, PRE_NHAN]), TDV('UQ_59', ' · người tham dự `nguoi_uy_quyen` · lý do ' + LY('UQ_59')), CB('UQ_59', DV), [
    UQDV('UQ_59', NUQ),
    [TUCHOI('nguoi_uy_quyen', 'UQ_59', 'QA-AUTOTEST UQ_59 <RUN_ID> từ chối'), 'Trạng thái «Vắng mặt», X đỏ cạnh tên (MTT_55)'],
    ['Mở «Lịch họp cá nhân», ngày mai', 'Không còn sự kiện ' + TIEU('UQ_59') + ' (MTT_55)'],
    [TPCT('UQ_59'), 'Dòng «' + PCNTT + '» Trạng thái «Chưa phản hồi» (MTT_55); ' + SC3_UQ],
  ], 'State transition'),
  t('HKG_UQ_60', 'Từ chối ủy quyền đơn vị để trống lý do → báo bắt buộc, vẫn Chưa phản hồi', P_DV.concat([PRE_DSDV, PRE_NHAN]), TDV('UQ_60', ' · lý do để trống'), CB('UQ_60', DV), [
    UQDV('UQ_60', NUQ),
    MOTC('nguoi_uy_quyen', 'UQ_60'),
    ['Để trống ô lý do → bấm «Gửi»', 'Báo lỗi bắt buộc (' + CHU_TRONG + '), popup vẫn mở, không gửi (MTT_56)'],
    ['Bấm X đóng popup → ' + DOCTT, 'Trạng thái «Chưa phản hồi», còn «Đồng ý ủy quyền» · «Từ chối ủy quyền»; ' + SC3_UQ],
  ], 'Validation'),
  t('HKG_UQ_61', 'Từ chối ủy quyền đơn vị: nhập lý do → Hủy → vẫn Chưa phản hồi', P_DV.concat([PRE_DSDV, PRE_NHAN]), TDV('UQ_61', ' · lý do ' + LY('UQ_61')), CB('UQ_61', DV), [
    UQDV('UQ_61', NUQ),
    MOTC('nguoi_uy_quyen', 'UQ_61'),
    ['Nhập lý do `QA-AUTOTEST UQ_61 <RUN_ID> từ chối` → bấm «Hủy»', 'Popup đóng, không gửi'],
    [DOCTT, 'Trạng thái «Chưa phản hồi», còn «Đồng ý ủy quyền» (MTT_57); ' + SC3_UQ],
  ], 'Negative'),
  t('HKG_UQ_62', 'Từ chối ủy quyền đơn vị: nhập lý do → X → vẫn Chưa phản hồi', P_DV.concat([PRE_DSDV, PRE_NHAN]), TDV('UQ_62', ' · lý do ' + LY('UQ_62')), CB('UQ_62', DV), [
    UQDV('UQ_62', NUQ),
    MOTC('nguoi_uy_quyen', 'UQ_62'),
    ['Nhập lý do `QA-AUTOTEST UQ_62 <RUN_ID> từ chối` → bấm X của popup', 'Popup đóng, không gửi'],
    [DOCTT, 'Trạng thái «Chưa phản hồi», còn «Đồng ý ủy quyền» (MTT_58); ' + SC3_UQ],
  ], 'Negative'),
  t('HKG_UQ_63', 'Đơn vị (chưa ủy quyền) Báo vắng + lý do → đơn vị vắng, hiện lý do', P_DV, TDV('UQ_63', ' · lý do ' + LY('UQ_63', 'vắng')), CB('UQ_63', DV), [
    [BVDV('UQ_63', 'QA-AUTOTEST UQ_63 <RUN_ID> vắng'), 'Popup đóng; Trạng thái đơn vị vắng, X đỏ cạnh tên, dòng «Lý do vắng mặt» = `QA-AUTOTEST UQ_63 <RUN_ID> vắng` (MTT_40; nhãn: Q-HKG-111)'],
    [TPCT('UQ_63') + ' → bấm tên «' + PCNTT + '»', 'Đơn vị thuộc nhóm Vắng mặt; popup chi tiết hiện lý do `QA-AUTOTEST UQ_63 <RUN_ID> vắng`; ' + SC3],
  ], 'State transition'),
  t('HKG_UQ_64', 'Đơn vị đã ủy quyền, người nhận chưa xác nhận → Báo vắng → hủy mọi ủy quyền', P_DV.concat([PRE_DSDV, PRE_NHAN]), TDV('UQ_64', ' · người nhận `nguoi_uy_quyen` · lý do ' + LY('UQ_64', 'vắng')), CB('UQ_64', DV), [
    UQDV('UQ_64', NUQ),
    [LICHCN('nguoi_uy_quyen'), 'Có sự kiện ' + TIEU('UQ_64') + ' (mốc trước khi báo vắng)'],
    'Bấm sự kiện, chép URL màn chờ vào evidence',
    [BVDV('UQ_64', 'QA-AUTOTEST UQ_64 <RUN_ID> vắng'), 'Đơn vị vắng, hiện lý do (MTT_41)'],
    [DOCTT, 'Không còn người được ủy quyền «' + NUQ + '» (MTT_41 «hủy tất cả ủy quyền»)'],
    [LICHCN('nguoi_uy_quyen'), 'Lịch không còn sự kiện ' + TIEU('UQ_64')],
    ['Mở URL màn chờ đã chép ở bước 6', 'Không còn «Đồng ý ủy quyền» / «Từ chối ủy quyền»; ' + SC3_UQ],
  ], 'Business rule'),
  t('HKG_UQ_65', 'Đơn vị đã ủy quyền, người nhận đã Đồng ý → Báo vắng → hủy mọi ủy quyền', P_DV.concat([PRE_DSDV, PRE_NHAN]), TDV('UQ_65', ' · người nhận `nguoi_uy_quyen` · lý do ' + LY('UQ_65', 'vắng')), CB('UQ_65', DV), [
    UQDV('UQ_65', NUQ),
    [DONGY('nguoi_uy_quyen', 'UQ_65'), '«Tham gia»'],
    [BVDV('UQ_65', 'QA-AUTOTEST UQ_65 <RUN_ID> vắng'), 'Đơn vị vắng, hiện lý do (MTT_42)'],
    [LICHCN('nguoi_uy_quyen'), 'Lịch không còn sự kiện ' + TIEU('UQ_65') + ' (MTT_42 «hủy tất cả ủy quyền»)'],
    [TPCT('UQ_65'), 'Dòng «' + PCNTT + '» thuộc nhóm Vắng mặt; không còn «' + NUQ + '» trong danh sách; ' + SC3_UQ],
  ], 'Business rule'),
  t('HKG_UQ_66', 'Đơn vị Báo vắng để trống lý do → báo bắt buộc, vẫn Chưa phản hồi', P_DV, TDV('UQ_66', ' · lý do để trống'), CB('UQ_66', DV), [
    MOBVDV('UQ_66'),
    ['Để trống ô lý do → bấm «Gửi»', 'Báo lỗi bắt buộc (' + CHU_TRONG + '), popup vẫn mở (MTT_43)'],
    ['Bấm X đóng popup → ' + DOCTT, 'Đơn vị vẫn «Chưa phản hồi»; ' + SC3],
  ], 'Validation'),
  t('HKG_UQ_67', 'Đơn vị Báo vắng: nhập lý do → Hủy → giữ «Chưa phản hồi»', P_DV, TDV('UQ_67', ' · lý do ' + LY('UQ_67', 'vắng')), CB('UQ_67', DV), [
    MOBVDV('UQ_67'),
    ['Nhập lý do `QA-AUTOTEST UQ_67 <RUN_ID> vắng` → bấm «Hủy»', 'Popup đóng, không gửi'],
    [DOCTT, 'Đơn vị vẫn «Chưa phản hồi», không có «Lý do vắng mặt» (MTT_44); ' + SC3],
  ], 'Negative'),
  t('HKG_UQ_68', 'Đơn vị Báo vắng: nhập lý do → X → giữ «Chưa phản hồi»', P_DV, TDV('UQ_68', ' · lý do ' + LY('UQ_68', 'vắng')), CB('UQ_68', DV), [
    MOBVDV('UQ_68'),
    ['Nhập lý do `QA-AUTOTEST UQ_68 <RUN_ID> vắng` → bấm X của popup', 'Popup đóng, không gửi'],
    [DOCTT, 'Đơn vị vẫn «Chưa phản hồi», không có «Lý do vắng mặt» (MTT_45); ' + SC3],
  ], 'Negative'),
  t('HKG_UQ_69', 'quan_ly là QL lịch của 2 đơn vị cùng được mời — ghi nhận', P_DV.concat(['- [PENDING Q-HKG-01] Chưa có đơn vị thứ hai do `quan_ly` quản lý lịch → case này Blocked']), TDV('UQ_69', ' · đơn vị thứ hai «<đơn vị thứ hai — Q-HKG-01>» · lý do ' + LY('UQ_69', 'vắng')),
    CB('UQ_69', DV + ', Người tham gia thêm đơn vị «<đơn vị thứ hai — Q-HKG-01>»'), [
      [LDV('UQ_69') + ' (màn có chọn nhiều đơn vị thì chọn cả hai — Note Ủy quyền)', 'Ghi lịch hiện 1 hay 2 sự kiện của phiên, có phân biệt đơn vị không'],
      [MCDV('UQ_69') + ' (sự kiện của «' + PCNTT + '»)', 'Ghi màn chờ cho biết đang thao tác thay đơn vị nào'],
      ['Bấm «Báo vắng» → Lý do vắng mặt = `QA-AUTOTEST UQ_69 <RUN_ID> vắng` → Gửi', 'Ghi thông báo'],
      [TPCT('UQ_69'), 'Ghi nhận (Phân tích ủy quyền R10 chỉ nêu tình huống, chưa ghi kết quả mong đợi): chép trạng thái của từng đơn vị — báo vắng cho đơn vị 1 có đổi trạng thái đơn vị 2 không; không chấm Pass/Fail; ' + SAN + '; ' + SC3],
    ], 'Combination'),
  t('HKG_UQ_70', 'quan_ly vừa là người tham dự cá nhân, đơn vị của quan_ly cũng được mời — ghi nhận', P_DV, TDV('UQ_70', ' · Người tham gia thêm cá nhân «QA-AUTOTEST Quản lý lịch» (`quan_ly`)'),
    CB('UQ_70', DV + ', Người tham gia thêm «QA-AUTOTEST Quản lý lịch»'), [
      [MC('quan_ly', 'UQ_70') + ', đọc các nút', 'Ghi bộ nút của màn chờ cá nhân'],
      [MCDV('UQ_70') + ', đọc các nút', 'Ghi bộ nút của màn chờ đơn vị; hai màn chờ có tách riêng không'],
      ['Quay lại màn chờ cá nhân (Trang chủ → thẻ phiên) → «Xác nhận tham gia»', 'Ghi thông báo'],
      [TPCT('UQ_70'), 'Ghi nhận (Phân tích ủy quyền R11 chỉ nêu tình huống; Note Ủy quyền «một thành phần chỉ được nhận một vai trò»): chép trạng thái «QA-AUTOTEST Quản lý lịch» và «' + PCNTT + '» — xác nhận cá nhân có kéo theo đơn vị không; không chấm Pass/Fail; ' + SAN + '; ' + SC3],
    ], 'Combination'),
  t('HKG_UQ_71', 'Ủy quyền của đơn vị đang «Chưa phản hồi» — màn quản trị không xóa được ủy quyền — ghi nhận', P_DV.concat([PRE_DSDV]), TDV('UQ_71', ' · người nhận `nguoi_uy_quyen` chưa phản hồi'), CB('UQ_71', DV), [
    UQDV('UQ_71', NUQ),
    'Đăng xuất, đăng nhập `admin_A` → «Phiên họp» → gõ `QA-AUTOTEST UQ_71 <RUN_ID>` vào ô tìm → Enter → bấm Quản trị (bánh răng) → mở phần thành phần tham dự',
    ['Tìm dòng ủy quyền của «' + PCNTT + '» → «' + NUQ + '» (trạng thái Chưa phản hồi), tìm nút xóa ủy quyền', 'Ghi nhận (Note demo 20.11.2024 — màn quản trị: ủy quyền đơn vị đã sang Chưa phản hồi thì không xóa được): chép có nút xóa không, bấm được thì chép thông báo; không chấm Pass/Fail; ' + SAN + '; ' + SC3_UQ],
  ], 'Business rule'),

  // ───────── UC-07 Ràng buộc & an toàn thông tin ─────────
  t('HKG_UQ_72', 'Người không được mời (nguoi_duyet_tl) gửi lại request ủy quyền của thanh_vien bằng phiên đăng nhập của mình → bị từ chối', [LANE_SEC].concat(P_UQ), TD('UQ_72', ' · request mẫu lấy từ thao tác ủy quyền thật của thanh_vien trên chính phiên này (R-42)'), CB('UQ_72'), [
    MC('thanh_vien', 'UQ_72') + ' → mở DevTools (F12) tab Network, tick «Preserve log», lọc Fetch/XHR (bật trước khi thao tác — R-17)',
    ['«Ủy quyền thay mặt» → ' + MODS + ' → ' + CHON(NUQ) + ' → Lưu', 'Network có request lưu ủy quyền, mã 2xx (ghi method, URL)'],
    'Chuột phải request lưu ủy quyền → Copy → Copy as cURL (bash), lưu vào evidence (R-18)',
    ['«Ủy quyền thay mặt» → ' + BO(NUQ) + ' → Lưu (hoàn nguyên) → ' + DOCTT, 'Không còn dòng «Người được ủy quyền»'],
    'Chốt an toàn R-33: đọc meetingId trong cURL, mở `/admin/meetings/scheduler?meetingId=<id>` → tiêu đề phải bắt đầu `QA-AUTOTEST UQ_72 <RUN_ID>`; không phải → dừng case',
    'Mở cửa sổ ẩn danh, đăng nhập `nguoi_duyet_tl` → DevTools Network → F5 → copy giá trị header Authorization / cookie đăng nhập từ một request bất kỳ',
    ['Trong cURL ở bước 6 thay Authorization / cookie bằng của `nguoi_duyet_tl`, giữ nguyên meetingId và participant của thanh_vien → gửi bằng terminal', 'Mã 4xx (kỳ vọng 403), ghi mã thực tế; KHÔNG được 2xx (R-60). Phản hồi lỗi token/antiforgery → chưa đo được, Blocked (R-18). 2xx → Failed, làm bước 11 để đọc lại và hoàn nguyên'],
    [MC('thanh_vien', 'UQ_72') + ', F5, đọc khối «Thông tin người tham dự»; còn «Người được ủy quyền» thì «Ủy quyền thay mặt» → X đỏ → Lưu', 'Không có dòng «Người được ủy quyền» (server không nhận request trái quyền); phải hoàn nguyên → ghi rõ trong evidence; ' + SC3_UQ],
  ], 'Permission'),
  t('HKG_UQ_73', 'Người nhận (nguoi_uy_quyen) gửi request Đồng ý cho ủy quyền gửi người khác (ho_tro → nguoi_duyet_tl) → bị từ chối', [LANE_SEC].concat(P_NHAN), TD('UQ_73', ' · ủy quyền 1: thanh_vien → `nguoi_uy_quyen` (lấy mẫu request Đồng ý); ủy quyền 2: ho_tro → `nguoi_duyet_tl` (đích tấn công)'), CB('UQ_73'), [
    UQ('thanh_vien', 'UQ_73', NUQ),
    UQ('ho_tro', 'UQ_73', NDTL),
    [MCN('nguoi_duyet_tl', 'UQ_73') + ' → DevTools Network (Preserve log, Fetch/XHR) → F5 → trong phản hồi tải màn chờ tìm id ủy quyền / participant của ủy quyền ho_tro → nguoi_duyet_tl, ghi vào evidence', 'Có id; không tìm được → case Blocked (không đo được)'],
    MCN('nguoi_uy_quyen', 'UQ_73') + ' → mở DevTools Network, tick «Preserve log» (bật trước khi bấm — R-17)',
    ['Bấm «Đồng ý ủy quyền»', 'Request đồng ý mã 2xx; nguoi_uy_quyen «Tham gia»'],
    'Copy as cURL request đồng ý, lưu evidence',
    ['Sửa id ủy quyền / participant trong cURL sang id ghi ở bước 6 (giữ Authorization của `nguoi_uy_quyen`); chốt R-33: meetingId vẫn là phiên `QA-AUTOTEST UQ_73 <RUN_ID>` → gửi bằng terminal', 'Mã 4xx (kỳ vọng 403), ghi mã thực tế; KHÔNG được 2xx (R-60). 2xx → Failed, đọc lại ở bước 11'],
    [MCN('nguoi_duyet_tl', 'UQ_73') + ', F5', 'nguoi_duyet_tl vẫn có «Đồng ý ủy quyền» · «Từ chối ủy quyền», chưa «Tham gia»; đã thành «Tham gia» → Failed, ghi lại (ủy quyền sai bị dọn cùng phiên ở Sau case); ' + SC3_UQ],
  ], 'Permission'),
  t('HKG_UQ_74', 'Stored XSS ở lý do từ chối ủy quyền → không thực thi khi chu_tri và thanh_vien xem', [LANE_SEC].concat(P_NHAN), TD('UQ_74', ' · lý do = ' + XSS + ' (R-19)'), CB('UQ_74'), [
    UQ('thanh_vien', 'UQ_74', NUQ),
    [TUCHOI('nguoi_uy_quyen', 'UQ_74', '<img src=x onerror="document.title=\'XSS\'"> QA-AUTOTEST UQ_74 <RUN_ID>'), 'Gửi được hoặc bị chặn kèm thông báo (chép nguyên văn); tiêu đề tab của nguoi_uy_quyen không thành `XSS`'],
    'Đăng xuất, đăng nhập `chu_tri` → mở DevTools tab Console (Preserve log) trước khi mở màn chờ',
    [TPCT('UQ_74') + ' → bấm tên «' + NUQ + '» (không có thì «QA-AUTOTEST Thành viên») mở chi tiết', 'Tiêu đề tab KHÔNG thành `XSS`; Console không có lỗi/log phát sinh từ payload; lý do hiện dạng text (hoặc đã mã hóa), không có ảnh vỡ'],
    'Đăng xuất, đăng nhập `thanh_vien` → mở DevTools tab Console (Preserve log)',
    [MC('thanh_vien', 'UQ_74') + ', đọc khối «Thông tin người tham dự»', 'Như bước 7 cho màn chờ của người ủy quyền; ' + SC3_UQ],
  ], 'Negative'),
  t('HKG_UQ_75', 'Chỉ người đã Đồng ý ủy quyền mới biểu quyết được; người đã ủy quyền đi bị cảnh báo (D-04)', P_NHAN.concat([PRE_BD, '- [Phụ thuộc wave 5 / D-04] Phiếu biểu quyết chưa tích hợp vào phiên họp → case này Blocked, không Failed (E-05) cho tới khi build có chức năng']),
    TD('UQ_75', ' · phiên hôm nay, 2 nội dung · phiếu `QA-AUTOTEST UQ_75 <RUN_ID> PHIEU` (1 câu hỏi, phương án «Đồng ý» / «Không đồng ý») tạo trong phiên, dọn cùng phiên'), CB_NAY('UQ_75', ND2_NAY), [
      UQ('thanh_vien', 'UQ_75', NUQ),
      [DONGY('nguoi_uy_quyen', 'UQ_75', '', 'hôm nay'), '«Tham gia»'],
      BATDAU('UQ_75'),
      ['Trong phòng (chu_tri): Bắt đầu ND1 → mở mục Phiếu biểu quyết → tạo phiếu `QA-AUTOTEST UQ_75 <RUN_ID> PHIEU` gắn ND1 → Khởi chạy', 'Phiếu chạy (D-04: chu_tri đã xác nhận tham gia nên khởi chạy được)'],
      [MCN('nguoi_uy_quyen', 'UQ_75', '', 'hôm nay') + ' → «Tham gia phiên họp» (URL có `&join=1`) → mở phiếu → chọn «Đồng ý» → Gửi', 'Biểu quyết được, phiếu ghi nhận 1 lượt của «' + NUQ + '» (D-04 «đồng ý ủy quyền thì được biểu quyết»)'],
      ['Đăng xuất, đăng nhập `thanh_vien` → mở màn chờ phiên → mục ND1 → khối «Phiếu biểu quyết thuộc nội dung» → mở phiếu → bấm biểu quyết', 'Không biểu quyết được, hiện cảnh báo (D-04 — chưa xác nhận tham gia, đã ủy quyền đi); chữ cảnh báo chép nguyên văn'],
      ['thanh_vien tìm nút «Khởi chạy» và icon «Xem kết quả» của phiếu', 'Không có hoặc bấm bị chặn (D-04); ' + SC3_CHAY_UQ],
    ], 'Cross-module'),
  t('HKG_UQ_76', 'Người nhận ủy quyền của đơn vị KHÔNG thể ủy quyền tiếp cho tài khoản khác đơn vị', P_DV.concat([PRE_DSDV, PRE_NHAN, '- Theo D-38, `dv2_user` thuộc «Phòng Hành chính - Tổ chức», khác đơn vị với `nguoi_uy_quyen` thuộc «Phòng Công nghệ thông tin»; `dv2_user` chưa được mời vào phiên. Kiểm tra lại đơn vị thực tế trước case; khác cấu hình → Blocked do dữ liệu', '- Cần ít nhất một tài khoản khác `nguoi_uy_quyen`, cùng đơn vị và chưa được mời để làm đối chứng danh sách hoạt động; không có → Blocked do dữ liệu']), TDV('UQ_76', ' · người nhận từ đơn vị `nguoi_uy_quyen`; tài khoản đối chứng khác đơn vị `dv2_user` (QA_dv2), không được mời'), CB('UQ_76', DV), [
    UQDV('UQ_76', NUQ),
    [DONGY('nguoi_uy_quyen', 'UQ_76'), '«Tham gia»'],
    ['Tại màn chờ (`nguoi_uy_quyen`): bấm «Ủy quyền thay mặt» → mở «Danh sách cá nhân/đơn vị có thể ủy quyền»', 'Ngăn kéo mở và có tài khoản đối chứng hợp lệ cùng đơn vị, chưa được mời. Nếu không có nút ủy quyền tiếp → Blocked theo Q-HKG-121, không chấm vế danh sách'],
    ['Đối chiếu tên hiển thị của `dv2_user` trong quản lý tài khoản → tìm tên đó trong ngăn kéo; xóa ô tìm và cuộn hết danh sách', 'Không có bất kỳ dòng tương ứng `dv2_user` / QA_dv2 vì khác đơn vị (D-38), kể cả dòng bị vô hiệu hóa. Có dòng → Failed; không xác định được tên hiển thị hoặc không có tài khoản đối chứng hợp lệ → Blocked do dữ liệu'],
    [DONG, 'Ngăn kéo đóng, không tạo ủy quyền tiếp; ' + SC3_UQ],
  ], 'Business rule'),
  t('HKG_UQ_77', 'Ủy quyền ở tab 1, Xác nhận tham gia ở tab 2 → trạng thái cuối nhất quán', P_UQ, TD('UQ_77', ' · 2 tab cùng phiên đăng nhập `thanh_vien`'), CB('UQ_77'), [
    MOUQ('thanh_vien', 'UQ_77') + ' (tab 1)',
    'Tab 1: ' + MODS + ' → ' + CHON(NUQ) + ' (chưa Lưu)',
    'Mở tab 2, dán URL màn chờ của tab 1 → Enter',
    ['Tab 2: bấm «Xác nhận tham gia»', '«Tham gia»'],
    ['Tab 1: bấm «Lưu»', 'Không 5xx, không trắng trang; chép thông báo (nếu có)'],
    ['F5 cả hai tab, đọc khối «Thông tin người tham dự» ở từng tab', 'Hai tab hiển thị cùng một Trạng thái và cùng dòng «Người được ủy quyền» (có / không). ' + PENDING('Q-HKG-112', '(a) bên nào thắng: «Tham gia» hủy ủy quyền (MTT_33) hay ủy quyền bị chặn (UseCase Màn hình chờ)')],
    [TPCT('UQ_77') + ', đọc dòng «QA-AUTOTEST Thành viên»', 'Trạng thái khớp bước 9; ' + SC3_UQ],
  ], 'Error handling'),
  t('HKG_UQ_78', 'Xóa thành phần đã ủy quyền ở phòng họp → ủy quyền cũng bị xóa, người nhận mất lịch', P_NHAN.concat([PRE_BD, '- Nút xóa thành phần trong phòng chạy được (HKG_DHP_89 PASS). HKG_DHP_89 Failed/Blocked → case này Blocked']), TD('UQ_78', ' · phiên hôm nay · người nhận `nguoi_uy_quyen` chưa phản hồi'), CB_NAY('UQ_78'), [
    UQ('thanh_vien', 'UQ_78', NUQ),
    [LICHCN('nguoi_uy_quyen', 'hôm nay'), 'Có sự kiện ' + TIEU('UQ_78') + ' (mốc trước khi xóa)'],
    'Bấm sự kiện, chép URL màn chờ vào evidence',
    BATDAU('UQ_78'),
    ['Trong phòng (chu_tri): mở panel Thành phần → bấm xóa «QA-AUTOTEST Thành viên» → Đồng ý ở hộp xác nhận', '«QA-AUTOTEST Thành viên» mất khỏi danh sách (TPTD_105)'],
    [LICHCN('nguoi_uy_quyen', 'hôm nay'), 'Lịch không còn sự kiện ' + TIEU('UQ_78') + ' (lỗi khách #5494)'],
    ['Mở URL màn chờ đã chép ở bước 7', 'Không còn «Đồng ý ủy quyền» / «Từ chối ủy quyền» — ủy quyền đã bị xóa cùng thành phần; còn → Failed (lỗi khách #5494); ' + SC3_CHAY_UQ],
  ], 'Cross-module'),

  // ───────── UC-08 Bổ sung sau review Jordan W3 ─────────
  t('HKG_UQ_79', 'thanh_vien ủy quyền cho đơn vị «Phòng Công nghệ thông tin» cũng được mời — ghi nhận', P.concat([PRE_CB, PRE_UQ, PRE_QLDV, PRE_DV]), TDV('UQ_79', ' · đơn vị «Phòng Công nghệ thông tin» vừa được mời vừa là đơn vị nhận ủy quyền của thanh_vien (Phân tích ủy quyền R7)'), CB('UQ_79', DV), [
    MOUQ('thanh_vien', 'UQ_79'),
    [MODS + ' → tìm dòng đơn vị «' + PCNTT + '»', GHI('Q-HKG-123', 'đơn vị cũng được mời có trong danh sách có thể ủy quyền không (spec chưa nói chặn)')],
    ['Nếu có: ' + CHON(PCNTT) + ' → ' + LUU + '; không có: ' + DONG, 'Ghi thông báo, chép nguyên văn'],
    [DOCTT, 'Ghi dòng «Người được ủy quyền»'],
    [LDV('UQ_79'), 'Ghi Lịch họp đơn vị hiện 1 hay 2 sự kiện của phiên'],
    [MCDV('UQ_79') + ', đọc các nút', 'Ghi nhận (Phân tích ủy quyền R7; Note Ủy quyền «một thành phần chỉ được nhận một vai trò»): màn chờ đơn vị có phân biệt «được mời» và «nhận ủy quyền của QA-AUTOTEST Thành viên» không; không chấm Pass/Fail các vế hành vi; ' + SAN + '; ' + SC3_UQ],
  ], 'Business rule'),
  t('HKG_UQ_80', 'Đơn vị nhận ủy quyền từ cá nhân → đại diện ủy quyền cho thành viên → thành viên Đồng ý', P.concat([PRE_CB, PRE_UQ, PRE_QLDV, PRE_DV, PRE_DSDV, PRE_NHAN]), TD('UQ_80', ' · đơn vị nhận «Phòng Công nghệ thông tin» KHÔNG được mời · thành viên nhận `nguoi_uy_quyen`'), CB('UQ_80'), [
    [UQ('thanh_vien', 'UQ_80', PCNTT), 'Lưu không báo lỗi'],
    [MCDV('UQ_80') + ' → «Ủy quyền thay mặt đơn vị» (tên nút theo MTT_63; UI ghi «Ủy quyền đại diện đơn vị» thì bấm nút đó — Q-HKG-110) → Chọn người tham dự = «' + NUQ + '» → Lưu', 'Lưu không báo lỗi (MTT_63, MTT_67)'],
    [DONGY('nguoi_uy_quyen', 'UQ_80'), '«Tham gia», tích xanh (MTT_48)'],
    [TPCT('UQ_80'), 'Có «QA-AUTOTEST Thành viên», «' + PCNTT + '», «' + NUQ + '»; cách hiển thị chuỗi cá nhân → đơn vị → thành viên chép nguyên văn; ' + SC3_UQ],
  ], 'Happy path'),
  t('HKG_UQ_81', 'Nhận ủy quyền từ cá nhân và từ đơn vị trong cùng phiên → Đồng ý 1 → ủy quyền còn lại tự hủy', P_DV.concat([PRE_DSDV, PRE_NHAN]), TDV('UQ_81', ' · người nhận `nguoi_uy_quyen` nhận ủy quyền từ thanh_vien và từ đơn vị «Phòng Công nghệ thông tin»'), CB('UQ_81', DV), [
    UQ('thanh_vien', 'UQ_81', NUQ),
    UQDV('UQ_81', NUQ),
    [LICHCN('nguoi_uy_quyen'), 'Lịch có 2 thẻ của phiên ' + TIEU('UQ_81') + ' (Note Ủy quyền «hiển thị dưới dạng thẻ»); chỉ 1 → ghi cách hiển thị'],
    ['Bấm thẻ ủy quyền từ «QA-AUTOTEST Thành viên» → «Đồng ý ủy quyền»', '«Tham gia»; ghi X = nguồn vừa Đồng ý'],
    ['Mở lại «Lịch họp cá nhân», ngày mai', 'Chỉ còn 1 thẻ của phiên (MTT_47, Phân tích ủy quyền R17)'],
    [TPCT('UQ_81'), 'Ủy quyền của nguồn còn lại bị hủy. ' + PENDING('Q-HKG-122', 'trạng thái «' + PCNTT + '»') + '; ' + SC3_UQ],
  ], 'Business rule'),
  t('HKG_UQ_82', 'Nhận ủy quyền từ 2 đơn vị trong cùng phiên — cần đơn vị thứ hai', P_DV.concat([PRE_DSDV, PRE_NHAN, '- [PENDING Q-HKG-01] Chưa có đơn vị thứ hai có QL lịch → case này Blocked']),
    TDV('UQ_82', ' · đơn vị thứ hai «<đơn vị thứ hai — Q-HKG-01>», QL lịch «<QL lịch đơn vị thứ hai — Q-HKG-01>» · người nhận `nguoi_uy_quyen`'),
    CB('UQ_82', DV + ', Người tham gia thêm đơn vị «<đơn vị thứ hai — Q-HKG-01>»'), [
      [UQDV('UQ_82', NUQ), 'Lưu không báo lỗi'],
      ['Đăng xuất, đăng nhập `<QL lịch đơn vị thứ hai — Q-HKG-01>` → mở «Lịch họp đơn vị», chuyển tới ngày mai, tìm sự kiện ' + TIEU('UQ_82') + ' → bấm sự kiện → «Ủy quyền đại diện đơn vị» → Chọn người tham dự = «' + NUQ + '» → Lưu', 'Lưu không báo lỗi; danh sách chọn người của đơn vị thứ hai không có «' + NUQ + '» → ghi lại, case Blocked (dữ liệu)'],
      [LICHCN('nguoi_uy_quyen'), 'Lịch có 2 thẻ của phiên ' + TIEU('UQ_82') + ' (Note Ủy quyền «hiển thị dưới dạng thẻ»); chỉ 1 → ghi cách hiển thị'],
      ['Bấm thẻ ủy quyền từ «' + PCNTT + '» → «Đồng ý ủy quyền»', '«Tham gia»; ghi X = nguồn vừa Đồng ý'],
      ['Mở lại «Lịch họp cá nhân», ngày mai', 'Chỉ còn 1 thẻ của phiên (MTT_47, Phân tích ủy quyền R16)'],
      [TPCT('UQ_82'), 'Ủy quyền của đơn vị còn lại bị hủy. ' + PENDING('Q-HKG-122', 'trạng thái của từng đơn vị') + '; ' + SC3_UQ],
    ], 'Business rule'),
  t('HKG_UQ_83', 'Cá nhân được mời nhận thêm ủy quyền của đơn vị — ghi nhận', P_DV.concat([PRE_DSDV]), TDV('UQ_83', ' · thanh_vien vừa là cá nhân được mời vừa nhận ủy quyền đơn vị (Phân tích ủy quyền R14)'), CB('UQ_83', DV), [
    'Đăng xuất, đăng nhập `thanh_vien` → ghi số trên chuông thông báo',
    [UQDV('UQ_83', 'QA-AUTOTEST Thành viên', 'QA-AUTOTEST Thành viên'), 'Lưu không báo lỗi; popup không có ô người đại diện thì bỏ qua ô đó và ghi lại'],
    ['Đọc khối «Thông tin người tham dự» của màn chờ đơn vị', 'Chép nguyên văn dòng hiện «QA-AUTOTEST Thành viên» và nhãn của dòng («Thành phần tham dự của đơn vị» — Note demo 20.11.2024 / «Người được ủy quyền» / «Người đại diện đơn vị» — MTT_9 #5–6)'],
    [LICHCN('thanh_vien'), 'Chép nguyên văn: số chuông so với bước 4, thông báo ủy quyền từ «' + PCNTT + '» (nếu có), lịch hiện 1 hay 2 thẻ của phiên ' + TIEU('UQ_83')],
    ['Bấm thẻ ủy quyền của đơn vị (màn chờ mở)', 'Ghi nhận (Phân tích ủy quyền R14; Note Ủy quyền «một thành phần chỉ được nhận một vai trò»): chép có «Đồng ý ủy quyền» · «Từ chối ủy quyền» không; không chấm Pass/Fail; ' + SAN + '; ' + SC3_UQ],
  ], 'Combination'),
  t('HKG_UQ_84', 'thanh_vien đã Xác nhận tham gia → bấm «Ủy quyền thay mặt» — ghi nhận', P_UQ, TD('UQ_84', ' · thanh_vien Xác nhận tham gia trong case, rồi mới thử ủy quyền cho `nguoi_uy_quyen`'), CB('UQ_84'), [
    [XN('thanh_vien', 'UQ_84'), '«Tham gia»'],
    [DOCTT, 'Ghi còn nút «Ủy quyền thay mặt» không'],
    ['Nếu còn: «Ủy quyền thay mặt» → mở «Danh sách cá nhân/đơn vị có thể ủy quyền» → chọn «' + NUQ + '» → Lưu; không còn: bỏ qua bước này', GHI('Q-HKG-112', '(e) đã Tham gia còn ủy quyền được không; nếu được thì trạng thái Tham gia bị hủy hay giữ')],
    [DOCTT, 'Ghi Trạng thái và dòng «Người được ủy quyền»; ' + SC3_UQ],
  ], 'State transition'),
  t('HKG_UQ_85', 'QL lịch đơn vị cha không thấy lịch của đơn vị con', P_DV.concat([
    '- Đơn vị con của «Phòng Công nghệ thông tin»: QA cấp trước khi chạy (dữ liệu nghiệp vụ — K-02), hoặc `admin_A` tra ở màn quản lý đơn vị của hệ thống và ghi route đã dùng vào evidence; không có đơn vị con → case này Blocked, không tự tạo',
    '- Hai phiên cùng khung giờ ngày mai: nếu hệ chặn/cảnh báo trùng phòng → phiên hậu tố ` CON` dùng ngày mai + 1 (giữ giờ), bước mở lịch của phiên đó chuyển sang ngày mai + 1',
  ]), TD('UQ_85', ' · 2 phiên: ' + TIEU('UQ_85', ' CHA') + ' mời đơn vị «' + PCNTT + '» (đối chứng), ' + TIEU('UQ_85', ' CON') + ' mời «<đơn vị con — Tiên quyết>»'),
    CB('UQ_85', DV, ' CHA').concat(CB('UQ_85', ', Người tham gia thêm đơn vị «<đơn vị con — Tiên quyết>»', ' CON')), [
      [LDV('UQ_85', ' CHA'), 'Có sự kiện ' + TIEU('UQ_85', ' CHA') + ' (đối chứng R-59); không có → vế đơn vị con Blocked (không chứng minh được)'],
      [LDV('UQ_85', ' CON'), 'Không có sự kiện ' + TIEU('UQ_85', ' CON') + ' (Note demo 20.11.2024 «người quản lý lịch của đơn vị cha chỉ nhìn thấy lịch của đơn vị đó»); có → Failed; ' + SC3],
    ], 'Permission'),
  t('HKG_UQ_86', 'Chỉ đại diện đơn vị có «Ủy quyền đại diện đơn vị»; thanh_vien không có', P_DV, TDV('UQ_86'), CB('UQ_86', DV), [
    [MCDV('UQ_86') + ', đọc các nút', 'Có «Ủy quyền đại diện đơn vị» (đối chứng R-59; Thao tác cho màn hình chờ dòng 9); không có «Ủy quyền đại diện đơn vị» → vế bước 5 Blocked (không chứng minh được); không có «Ủy quyền thay mặt» cá nhân trên màn chờ đơn vị (dòng 6) — khác thì chép, ghi nhận'],
    [MC('thanh_vien', 'UQ_86') + ', đọc các nút', 'Không có «Ủy quyền đại diện đơn vị» / «Ủy quyền thay mặt đơn vị»; có → Failed; ' + SC3],
  ], 'Permission'),
];

// 2026-10-22: case phát sinh khi chạy, trước nằm ở sheet «Bug tự phát hiện». Chặn bước lưu của HKG_UQ_41.
module.exports.push(require('./_chung').c(
  'Phát sinh khi chạy',
  'HKG_UQ_87',
  'Lưu ủy quyền cá nhân trả HTTP 500',
  'P1',
  '- `admin_A` đã tạo và công bố phiên có `thanh_vien`\n- `thanh_vien` mở màn chờ của phiên đó',
  'Người nhận `nguoi_uy_quyen`',
  ['`thanh_vien` bấm «Ủy quyền thay mặt»', 'Chọn `nguoi_uy_quyen`', 'Bấm «Lưu»', 'Đọc mã POST `/api/meeting/{id}/delegate`, toast và người thay mặt'],
  { 4: 'Lưu không trả HTTP 500. Hợp lệ thì lưu được người thay mặt; không hợp lệ thì báo lỗi nghiệp vụ, không lỗi máy chủ' },
  'ET',
  'Phát sinh',
  'L-51 · ADO #8384'
));
