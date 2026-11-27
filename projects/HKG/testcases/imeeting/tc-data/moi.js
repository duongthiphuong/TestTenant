// Sheet «Mời ĐV-Nhóm» — HKG_MOI_01… · D-105 · phân công / lịch / attribution / phiếu · QA «gen hết» 2026-11-26
const { TD_MOI, TEN, LANE_SEC, SAN, sauCase, c } = require('./_chung');

const BASE = 'https://imeeting.ddns.net';
const DN = (a) => '- Đăng nhập `' + a + '` tại ' + BASE + '/auth/login';
const DN_ADMIN = DN('admin_A');
const SC_PH = sauCase('hủy/xóa phiên «QA-AUTOTEST <MÃ> <RUN_ID>…»; dọn đơn vị/nhóm QA tạo trong case nếu còn');

const PRE_DV = (id) =>
  '- Đã có đơn vị `QA-AUTOTEST ' + id + ' <RUN_ID> DV` với trưởng `QA-AUTOTEST Chủ trì` (tab Cấu hình đơn vị) và ≥3 thành viên gồm A=`QA-AUTOTEST Thành viên`, B=`QA-AUTOTEST Hỗ trợ`, C=`QA-AUTOTEST Người duyệt TL` (không trùng trưởng). Thiếu → làm khối «Dựng nhanh ĐV» 3 bước đầu case';
const PRE_NTG = (id) =>
  '- Đã có nhóm `QA-AUTOTEST ' + id + ' <RUN_ID> NH` gồm ≥3 User (thanh_vien, ho_tro, nguoi_duyet_tl / nguoi_uy_quyen). Thiếu → «Dựng nhanh Nhóm» 3 bước đầu case';
const PRE_BD = '- Phiên đã Công bố; `chu_tri` (hoặc quyền điều hành) **Bắt đầu phiên** được trong khung giờ. Không Bắt đầu được (L-02 / ngoài khung) → các vế trong phòng Blocked, không Failed (Jordan #5)';
const DUNG_DV = (id) =>
  'Dựng nhanh ĐV (bỏ qua nếu đã có): Quản trị HT › Đơn vị → Thêm `QA-AUTOTEST ' + id + ' <RUN_ID> DV` → tab Thành viên → Thêm thành viên (popup **bắt buộc chọn trưởng** = `QA-AUTOTEST Chủ trì`, thiếu control → Failed L-148 #8817) + thêm A=`QA-AUTOTEST Thành viên`, B=`QA-AUTOTEST Hỗ trợ`, C=`QA-AUTOTEST Người duyệt TL`. Không né bằng Cấu hình › Thay đổi'
const DUNG_NH = (id) =>
  'Dựng nhanh Nhóm (bỏ qua nếu đã có): Nhóm tổng hợp → Thêm `QA-AUTOTEST ' + id + ' <RUN_ID> NH` → Thêm ≥3 User (thanh_vien, ho_tro, nguoi_duyet_tl) → Lưu';
const TAO_PHIEN_MOI = (id, them) =>
  'Tạo phiên tiêu đề `QA-AUTOTEST ' + id + ' <RUN_ID>` (Chủ trì `chu_tri`, Thư ký `thu_ky`) → thành phần Người tham gia: ' + them + ' → Lưu → Công bố (admin_A hoặc quyền Duyệt, D-24/D-25)';

const G = {
  u1: 'UC-01 Mời đơn vị › [EP] Form & thông báo',
  u2: 'UC-02 Phân công (=ủy quyền) & lịch › [ST]',
  u3: 'UC-03 Mời nhóm › [EP] Dropdown subset',
  u4: 'UC-04 Attribution › [EP] `Tên > ĐV/Nhóm`',
  u5: 'UC-05 Biểu quyết theo đơn vị › [EP] Người được cử = phiếu',
  u6: 'UC-06 Hồi quy UQ / xung đột rule cũ › [CROSS]',
};

module.exports = [
  // ─── UC-01 Mời đơn vị ───
  c(G.u1, 'HKG_MOI_01', 'Mời đơn vị vào phiên — form chỉ chọn đơn vị, không dropdown chọn thành viên ĐV', 'P0', [DN_ADMIN, PRE_DV('MOI_01')], TD_MOI + ' · phiên + đơn vị QA',
    [DUNG_DV('MOI_01'), TAO_PHIEN_MOI('MOI_01', 'thêm đơn vị `QA-AUTOTEST MOI_01 <RUN_ID> DV`'), 'Quan sát control khi chọn loại Đơn vị trên form thành phần'],
    { 2: 'Chọn được đơn vị', 3: 'Không có dropdown chọn từng thành viên trong đơn vị (D-105 C8-A); ' + SC_PH }, 'EP', 'Happy path', 'D-105 · Jordan #4'),
  c(G.u1, 'HKG_MOI_02', 'Sửa thành phần phiên — mời thêm ĐV vẫn không dropdown thành viên ĐV', 'P1', [DN_ADMIN, PRE_DV('MOI_02')], TD_MOI,
    ['Tạo phiên Bản nháp `QA-AUTOTEST MOI_02 <RUN_ID>`', 'Sửa thành phần → thêm đơn vị QA', 'Đọc control'],
    { 3: 'Không dropdown TV đơn vị; ' + SC_PH }, 'EP', 'Positive', 'D-105 C8-A'),
  c(G.u1, 'HKG_MOI_03', 'Công bố phiên mời ĐV — chỉ trưởng ĐV nhận thông báo (chuông/danh sách)', 'P0', [DN_ADMIN, PRE_DV('MOI_03'), DN('chu_tri') + ' (trưởng)', DN('thanh_vien') + ' (TV chưa cử)'], TD_MOI,
    [DUNG_DV('MOI_03'), TAO_PHIEN_MOI('MOI_03', 'mời đơn vị QA'), 'Đăng nhập trưởng → đọc chuông / thông báo phiên', 'Đăng nhập thành viên A (chưa phân công) → đọc chuông'],
    { 3: 'Trưởng có TB nhắc phiên', 4: 'A chưa có TB phiên này (D-105 C10-A); ' + SC_PH }, 'EP', 'Business rule', 'D-105 · Jordan #4'),
  c(G.u1, 'HKG_MOI_04', 'Sau Công bố: lịch cá nhân trưởng có phiên; lịch cá nhân TV chưa cử không có', 'P0', [DN_ADMIN, PRE_DV('MOI_04')], TD_MOI,
    [DUNG_DV('MOI_04'), TAO_PHIEN_MOI('MOI_04', 'mời ĐV'), 'Trưởng mở Lịch họp cá nhân ngày phiên', 'TV A (chưa cử) mở Lịch họp cá nhân'],
    { 3: 'Có sự kiện phiên', 4: 'Không có sự kiện phiên; ' + SC_PH }, 'EP', 'Business rule', 'D-105 · Jordan #4'),
  c(G.u1, 'HKG_MOI_05', 'Lịch họp đơn vị — trưởng (hoặc QL lịch) thấy phiên mời ĐV', 'P1', [DN_ADMIN, PRE_DV('MOI_05')], TD_MOI,
    [TAO_PHIEN_MOI('MOI_05', 'mời ĐV'), 'Đăng nhập trưởng hoặc quan_ly (nếu là QL lịch ĐV) → Lịch họp đơn vị'],
    { 2: 'Có sự kiện phiên mời đúng ĐV (R-37 + D-105 D14-A); ' + SC_PH }, 'EP', 'Positive', 'D-105'),

  // ─── UC-02 Phân công ───
  c(G.u2, 'HKG_MOI_06', 'Phân công người đi = luồng Ủy quyền thay mặt — trưởng cử A và B', 'P0', [DN_ADMIN, PRE_DV('MOI_06')], TD_MOI,
    [DUNG_DV('MOI_06'), TAO_PHIEN_MOI('MOI_06', 'mời ĐV'), 'Trưởng mở màn chờ → «Ủy quyền thay mặt» / phân công tương đương → chọn A và B → Lưu'],
    { 3: 'Lưu được ≥2 người (D-105 D13/D17); UI giống ủy quyền; ' + SC_PH }, 'ST', 'Happy path', 'D-105 · Jordan #4'),
  c(G.u2, 'HKG_MOI_07', 'Sau phân công A — A nhận TB; lịch cá nhân A có phiên', 'P0', [DN_ADMIN, PRE_DV('MOI_07')], TD_MOI,
    [DUNG_DV('MOI_07'), TAO_PHIEN_MOI('MOI_07', 'mời ĐV'), 'Trưởng phân công A', 'A đọc chuông', 'A mở Lịch họp cá nhân'],
    { 4: 'A có TB', 5: 'A có sự kiện; ' + SC_PH }, 'ST', 'Business rule', 'D-105 · Jordan #4'),
  c(G.u2, 'HKG_MOI_08', 'C chưa được cử — không lịch + chặn màn chờ / vào phòng', 'P0', [DN_ADMIN, PRE_DV('MOI_08')], TD_MOI,
    [DUNG_DV('MOI_08'), TAO_PHIEN_MOI('MOI_08', 'mời ĐV'), 'Phân công chỉ A (không C)', 'C mở lịch cá nhân', 'C mở deep-link màn chờ / join nếu lấy được URL phiên'],
    { 4: 'Không sự kiện', 5: 'Chặn 403/unauthorized/không vào được — không vào phòng như người dự (D-105 D15-B); ' + SC_PH },
    'ST', 'Negative', 'D-105 · Jordan #4'),
  c(G.u2, 'HKG_MOI_09', 'Trưởng không bắt buộc đi họp — chỉ phân công A; trưởng không tự vào với tư cách cử trừ khi tự phân công mình', 'P1', [DN_ADMIN, PRE_DV('MOI_09')], TD_MOI,
    [TAO_PHIEN_MOI('MOI_09', 'mời ĐV'), 'Trưởng chỉ phân công A, không chọn mình', 'Đối chiếu lịch/quyền vào phòng của trưởng vs A'],
    { 2: 'A đi được; trưởng theo D-105 D16-A (điều phối). Muốn đi → tự phân công mình ở case MOI_10; ' + SC_PH },
    'EP', 'Business rule', 'D-105'),
  c(G.u2, 'HKG_MOI_10', 'Trưởng tự phân công mình → lịch cá nhân trưởng có phiên với tư cách người được cử', 'P1', [DN_ADMIN, PRE_DV('MOI_10')], TD_MOI,
    [TAO_PHIEN_MOI('MOI_10', 'mời ĐV'), 'Trưởng phân công chính mình (+ có thể thêm A)', 'Đọc lịch cá nhân trưởng'],
    { 3: 'Có sự kiện; vào màn chờ/phòng được; ' + SC_PH }, 'EP', 'Positive', 'D-105 D16-A'),
  c(G.u2, 'HKG_MOI_11', 'Đổi trưởng khi phiên đã Công bố — lời mời/phân công chuyển trưởng mới', 'P0', [DN_ADMIN, PRE_DV('MOI_11')], TD_MOI,
    [TAO_PHIEN_MOI('MOI_11', 'mời ĐV · trưởng cũ = Chủ trì'), 'Đổi trưởng ĐV sang `QA-AUTOTEST Thư ký` (DV_17)', 'Đăng nhập trưởng mới / cũ — đọc TB và quyền phân công'],
    { 3: 'Trưởng mới nhận lời mời/phân công; trưởng cũ không còn vai trò trưởng trên phiên (D-105 A2-A). Ghi nhận chi tiết UI; ' + SC_PH },
    'ST', 'Business rule', 'D-105'),

  // ─── UC-03 Mời nhóm ───
  c(G.u3, 'HKG_MOI_12', 'Mời nhóm — có dropdown chọn thành viên; mặc định chọn hết', 'P0', [DN_ADMIN, PRE_NTG('MOI_12')], TD_MOI,
    [DUNG_NH('MOI_12'), TAO_PHIEN_MOI('MOI_12', 'thêm nhóm QA'), 'Đọc dropdown / control chọn thành viên trong nhóm'],
    {
      3: '**Có** dropdown/control chọn TV nhóm; mặc định chọn hết (D-105 C9-C). Không có control → Failed L-154 #8829. ' + SC_PH,
    },
    'EP', 'Happy path', 'D-105 · L-154 #8829'),
  c(G.u3, 'HKG_MOI_13', 'Bỏ bớt còn ≥1 thành viên trên dropdown → Lưu/Công bố được', 'P0', [DN_ADMIN, PRE_NTG('MOI_13')], TD_MOI,
    [DUNG_NH('MOI_13'), 'Form mời nhóm → bỏ bớt còn 2 TV → Công bố'],
    { 2: 'Thành công; chỉ 2 TV thuộc nhóm trong thành phần. Không dropdown → Blocked FEATURE L-154 #8829; ' + SC_PH },
    'EP', 'Positive', 'D-105 · L-154'),
  c(G.u3, 'HKG_MOI_14', 'Để 0 thành viên trên dropdown nhóm → chặn / toast, không Công bố hợp lệ', 'P0', [DN_ADMIN, PRE_NTG('MOI_14')], TD_MOI,
    [DUNG_NH('MOI_14'), 'Mời nhóm → bỏ chọn hết (0 TV) → thử Lưu/Công bố', 'Đọc toast/msg và thành phần phiên'],
    {
      2: 'Không cho lưu. Thông báo yêu cầu chọn ≥1 thành viên. Vẫn lưu được → Failed L-149 #8824. ' + SC_PH,
    },
    'EG', 'Negative', 'L-149 #8824 · D-105'),
  c(G.u3, 'HKG_MOI_15', 'Chỉ subset đã chọn nhận TB và có lịch; người bỏ chọn không TB/lịch/thành phần', 'P0', [DN_ADMIN, PRE_NTG('MOI_15')], TD_MOI,
    [DUNG_NH('MOI_15'), 'Mời nhóm 3 TV → chỉ chọn A,B bỏ C → Công bố', 'A và B: chuông + lịch', 'C: chuông + lịch + thành phần phiên'],
    { 3: 'A,B có', 4: 'C không (D-105 C11-A · C12-A); không dropdown → Blocked L-154; ' + SC_PH },
    'DT', 'Business rule', 'D-105 · Jordan #4'),
  c(G.u3, 'HKG_MOI_16', 'Nhóm không có trưởng — không bước chọn trưởng khi mời nhóm', 'P1', [DN_ADMIN, PRE_NTG('MOI_16')], TD_MOI,
    ['Mở control mời nhóm trên form phiên', 'Đọc field'], { 2: 'Không có chọn trưởng nhóm; ' + SC_PH }, 'CL', 'Business rule', 'D-105 A3'),
  c(G.u3, 'HKG_MOI_57', 'Xem trước thành phần sau khi mời nhóm — hiện tên nhóm + TV đã chọn, không «-»', 'P0', [DN_ADMIN, PRE_NTG('MOI_57')], TD_MOI,
    [
      DUNG_NH('MOI_57'),
      'Tạo/sửa phiên → thêm nhóm QA (chọn ≥1 TV nếu có dropdown)',
      'Bấm Xem trước',
      'Đọc khối người tham gia / thành phần',
    ],
    {
      4: 'Hiện rõ tên nhóm và thành viên đã chọn. Chỉ «-» / trống không biết nhóm·ai → Failed L-154 #8829. ' + SC_PH,
    },
    'EP', 'Business rule', 'L-154 #8829'),
  c(G.u3, 'HKG_MOI_58', 'Mời nhóm — picker và/hoặc Xem trước hiển thị mã nhóm kèm tên', 'P0', [DN_ADMIN, PRE_NTG('MOI_58')], TD_MOI,
    [
      DUNG_NH('MOI_58'),
      'Đọc Mã nhóm trên màn Nhóm tổng hợp (ghi lại)',
      'Tạo/sửa phiên → mở chọn nhóm tham gia',
      'Đọc nhãn nhóm trên picker',
      'Xem trước thành phần — đọc nhãn nhóm',
    ],
    {
      4: 'Picker hiện mã nhóm kèm tên (Q-HKG-279 / D-105)',
      5: 'Xem trước cũng có mã nhóm. Chỉ tên, không mã → Failed L-155 #8830. ' + SC_PH,
    },
    'EP', 'Business rule', 'L-155 #8830 · Q-HKG-279'),

  // ─── UC-04 Attribution ───
  c(G.u4, 'HKG_MOI_17', 'Người được cử ĐV phát biểu — log `A > <Tên đơn vị>`', 'P0', [DN_ADMIN, PRE_DV('MOI_17'), PRE_BD], TD_MOI,
    [DUNG_DV('MOI_17'), TAO_PHIEN_MOI('MOI_17', 'mời ĐV'), 'Phân công A', 'Bắt đầu phiên (không được → Blocked vế trong phòng)', 'A đăng ký/phát biểu', 'Đọc dòng diễn biến / danh sách phát biểu'],
    { 6: 'Format `QA-AUTOTEST Thành viên > QA-AUTOTEST MOI_17 <RUN_ID> DV` (hoặc tên ĐV đúng UI) với dấu ` > ` (D-105 E18-A); ' + SC_PH },
    'EP', 'Happy path', 'D-105 · Jordan #5'),
  c(G.u4, 'HKG_MOI_18', 'Điểm danh / báo vắng / ghi chú của người cử ĐV — cùng format `Tên > ĐV`', 'P0', [DN_ADMIN, PRE_DV('MOI_18'), PRE_BD], TD_MOI,
    [DUNG_DV('MOI_18'), TAO_PHIEN_MOI('MOI_18', 'mời ĐV'), 'Phân công A', 'Bắt đầu phiên (Blocked nếu không được)', 'A điểm danh; thử báo vắng hoặc ghi chú tùy bước còn mở', 'Đọc nhãn người trên từng màn'],
    { 6: 'Mọi chỗ nêu đều `Tên > ĐV`, không chỉ tên người; ' + SC_PH }, 'EP', 'Business rule', 'D-105 · Jordan #5'),
  c(G.u4, 'HKG_MOI_19', 'Chỉ mời nhóm — hành động của TV nhóm hiện `Tên > Nhóm Y`', 'P0', [DN_ADMIN, PRE_NTG('MOI_19'), PRE_BD], TD_MOI,
    [DUNG_NH('MOI_19'), TAO_PHIEN_MOI('MOI_19', 'mời nhóm chọn A'), 'Bắt đầu phiên', 'A phát biểu / điểm danh', 'Đọc nhãn'],
    { 5: '`… > QA-AUTOTEST MOI_19 <RUN_ID> NH` (D-105 E21-A); ' + SC_PH }, 'EP', 'Business rule', 'D-105 · Jordan #5'),
  c(G.u4, 'HKG_MOI_20', 'D thuộc ĐVx + NhómY được mời — attribution có cả ĐVx và NhómY; không chấm thứ tự', 'P0', [DN_ADMIN, PRE_DV('MOI_20'), PRE_NTG('MOI_20'), PRE_BD], TD_MOI,
    [DUNG_DV('MOI_20'), DUNG_NH('MOI_20'), 'Gắn cùng user D (`QA-AUTOTEST Người duyệt TL`) vào ĐVx và nhóm Y', 'Phiên mời ĐVx + nhóm Y (D nằm subset)', 'Phân công D nếu cần phía ĐV', 'Bắt đầu phiên', 'D phát biểu', 'Đọc nhãn'],
    { 8: 'Có dạng `D > …` gồm cả đơn vị x và nhóm y; thứ tự ghi nhận, không Failed vì thứ tự (D-105 E19-D); ' + SC_PH },
    'DT', 'Business rule', 'D-105 · Jordan #5'),
  c(G.u4, 'HKG_MOI_21', 'Vừa mời cá nhân D vừa mời ĐV/Nhóm chứa D — attribution theo kênh ĐV/Nhóm (không chỉ tên cá nhân)', 'P1', [DN_ADMIN, PRE_DV('MOI_21'), PRE_BD], TD_MOI,
    [DUNG_DV('MOI_21'), 'Phiên mời cá nhân D + mời ĐV (D là thành viên được cử)', 'Bắt đầu phiên', 'D phát biểu', 'Đọc nhãn'],
    { 5: 'Theo kênh ĐV (`D > ĐV`), không chỉ tên cá nhân thuần (D-105 E20-A); ' + SC_PH }, 'DT', 'Business rule', 'D-105 · Jordan #5'),
  c(G.u4, 'HKG_MOI_22', 'Ủy quyền tiếp của người được cử ĐV — nhãn người nhận / log vẫn bám rule ĐV', 'P2', [DN_ADMIN, PRE_DV('MOI_22')], TD_MOI,
    [DUNG_DV('MOI_22'), TAO_PHIEN_MOI('MOI_22', 'mời ĐV'), 'Phân công A', 'A ủy quyền tiếp (nếu R-30 cho phép) → đọc nhãn'],
    'Ghi nhận nhãn theo D-105 + R-30; lệch rõ `Tên > ĐV` khi hành động thuộc ĐV → Failed; ' + SC_PH, 'CROSS-A', 'Business rule', 'D-105 · R-30'),

  // ─── UC-05 Phiếu ───
  c(G.u5, 'HKG_MOI_23', 'Cử 2 người ĐV → cả hai biểu quyết được; kết quả tính 2 phiếu', 'P0', [DN_ADMIN, PRE_DV('MOI_23'), PRE_BD], TD_MOI,
    [DUNG_DV('MOI_23'), TAO_PHIEN_MOI('MOI_23', 'mời ĐV'), 'Phân công A và B', 'Bắt đầu phiên / chạy phiếu (Blocked nếu không Bắt đầu được)', 'Gắn/chạy phiếu trong phiên', 'A gửi phiếu', 'B gửi phiếu', 'Đọc đã biểu quyết / mẫu số'],
    { 8: 'Hai phiếu (D-105 E22-A); không chỉ 1 phiếu đại diện QL lịch; ' + SC_PH }, 'EP', 'Business rule', 'D-105 · Jordan #5'),
  c(G.u5, 'HKG_MOI_24', 'Nhãn người biểu quyết từ ĐV — `Tên > ĐV` trên chi tiết kết quả', 'P1', [DN_ADMIN, PRE_DV('MOI_24'), PRE_BD], TD_MOI,
    [DUNG_DV('MOI_24'), 'Như MOI_23 rút gọn 1 người A biểu quyết (có Bắt đầu phiên)', 'Xem chi tiết kết quả phiếu'],
    { 3: 'Dòng người có `A > ĐV`; ' + SC_PH }, 'EP', 'Positive', 'D-105 · Jordan #5'),

  // ─── Phát sinh #14 ───
  c(G.u4, 'HKG_MOI_29', 'Mời đồng thời ĐVx + ĐVz + NhómY — D thuộc cả ba được mời → attribution đủ 3 tập thể; không chấm thứ tự', 'P1', [DN_ADMIN, PRE_DV('MOI_29'), PRE_NTG('MOI_29'), PRE_BD], TD_MOI,
    [DUNG_DV('MOI_29') + 'X và tương tự tạo ĐVz `… MOI_29 <RUN_ID> DVZ` (trưởng + gắn D)', DUNG_NH('MOI_29'), 'Gắn D vào ĐVx, ĐVz, nhóm Y', 'Phiên mời cả ba (D trong subset nhóm + được cử hai ĐV)', 'Bắt đầu → D phát biểu', 'Đọc nhãn'],
    { 6: '`D > …` gồm ĐVx, ĐVz, NhómY; thứ tự ghi nhận (D-105 E19-D); ' + SC_PH }, 'DT', 'Business rule', 'Jordan #14'),

  // ─── UC-06 Hồi quy ───
  c(G.u6, 'HKG_MOI_25', 'Đối chiếu: lời mời ĐV tới trưởng ĐV, không mặc định tới quan_ly nếu quan_ly ≠ trưởng', 'P0', [DN_ADMIN, PRE_DV('MOI_25')], TD_MOI,
    ['Đảm bảo trưởng = Chủ trì, QL lịch = quan_ly (khác người)', 'Công bố phiên mời ĐV', 'Đọc TB chuông trưởng vs quan_ly'],
    { 3: 'Trưởng có TB lời mời; quan_ly không mặc định có TB lời mời ĐV trừ khi cũng là trưởng/được cử (D-105); ' + SC_PH },
    'DT', 'Regression', 'D-105 vs R-30 đại diện'),
  c(G.u6, 'HKG_MOI_26', 'Hồi quy UQ đơn vị: phân công nhiều thành viên ĐV vẫn lưu được (không vỡ UQ)', 'P1', [DN_ADMIN, PRE_DV('MOI_26')], TD_MOI,
    ['Phiên mời ĐV Công bố', 'Trưởng mở Ủy quyền thay mặt đơn vị/cá nhân theo UI hiện có → chọn 2 TV → Lưu', 'Đọc Đã ủy quyền'],
    { 3: '≥2; khớp MOI_06; ' + SC_PH }, 'CROSS-B', 'Regression', 'F23-D'),
  c(G.u6, 'HKG_MOI_27', 'Hồi quy lịch: chỉ mời cá nhân không tạo sự kiện Lịch họp đơn vị', 'P2', [DN_ADMIN], TD_MOI,
    ['Phiên chỉ mời thanh_vien (không ĐV)', 'quan_ly / trưởng mở Lịch họp đơn vị'],
    { 2: 'Không có sự kiện phiên này trên lịch ĐV (tinh thần UQ_70 đảo); ' + SC_PH }, 'CROSS-B', 'Regression', 'R-37'),
  c(G.u6, 'HKG_MOI_28', '[security] thanh_vien chưa cử ĐV gọi API join/attend phiên mời ĐV → 401/403', 'P2', [LANE_SEC, DN_ADMIN, PRE_DV('MOI_28')], TD_MOI,
    [TAO_PHIEN_MOI('MOI_28', 'mời ĐV · chưa phân công C'), 'Bằng token C gọi API attend/join phiên'],
    { 2: '401/403. Chưa gọi lane → Not test; ' + SC_PH }, 'AUTHZ', 'Security', 'D-105 D15-B · R-43'),
];
