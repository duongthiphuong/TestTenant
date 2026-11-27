// Sheet «Mời ĐV-Nhóm» gia tăng — HKG_MOI_30… · D-105b · QA «gen luôn» + Jordan «tất cả» 2026-11-27
// Ma trận §I.5 + §II D/E/F/G còn thiếu so với MOI_01…29.
const { TD_MOI, TEN, SAN, sauCase, c } = require('./_chung');

const BASE = 'https://imeeting.ddns.net';
const DN = (a) => '- Đăng nhập `' + a + '` tại ' + BASE + '/auth/login';
const DN_ADMIN = DN('admin_A');
const SC_PH = sauCase('hủy/xóa phiên «QA-AUTOTEST <MÃ> <RUN_ID>…»; dọn đơn vị/nhóm QA tạo trong case nếu còn');

const PRE_BD =
  '- Phiên đã Công bố; `chu_tri` (hoặc quyền điều hành) **Bắt đầu phiên** được trong khung giờ. Không Bắt đầu được (L-02 / ngoài khung) → các vế trong phòng Blocked, không Failed';

/** Fixture checklist §III — map alias QA có sẵn. Jordan #8: tái dùng trong cùng RUN. */
const FX =
  '- Fixture D-105b (tạo trong case, tiền tố QA-AUTOTEST): ưu tiên tái dùng `QA-AUTOTEST MOI_FX <RUN_ID> DVX/NHY/NHZ` nếu case trước **cùng RUN_ID** đã dựng đủ; chưa có thì tạo mới theo từng bước Dựng. Đơn vị X + trưởng `QA-AUTOTEST Chủ trì`; Đơn vị W nếu cần; Nhóm Y + Nhóm Z. A=`QA-AUTOTEST Thành viên` ∈ X∩Y∩Z; B=`QA-AUTOTEST Hỗ trợ` ∈ X only; C=`QA-AUTOTEST Người duyệt TL` ∈ W∩Y; D=`QA-AUTOTEST Người được ủy quyền` ∈ Y∩Z (không ∈ X); E=`QA-AUTOTEST Thư ký` ∈ X∩W∩Z khi case cần';

const DUNG_X = (id) =>
  'Dựng ĐV X (bỏ qua nếu đã có `MOI_FX` cùng RUN): Quản trị HT › Đơn vị → Thêm `QA-AUTOTEST ' +
  id +
  ' <RUN_ID> DVX` (hoặc tên MOI_FX DVX) → Thêm thành viên (popup **bắt buộc trưởng** = `QA-AUTOTEST Chủ trì`, thiếu → Failed L-148 #8817) + A=`QA-AUTOTEST Thành viên`, B=`QA-AUTOTEST Hỗ trợ` (+ E=`QA-AUTOTEST Thư ký` nếu case ghi)';

const DUNG_W = (id) =>
  'Dựng ĐV W (nếu case cần): Thêm `QA-AUTOTEST ' +
  id +
  ' <RUN_ID> DVW` → trưởng `QA-AUTOTEST Quản lý lịch` (hoặc alias trưởng khác ≠ Chủ trì) + C=`QA-AUTOTEST Người duyệt TL` (+ E nếu cần)';

const DUNG_Y = (id) =>
  'Dựng Nhóm Y (bỏ qua nếu đã có MOI_FX NHY cùng RUN): Nhóm tổng hợp → Thêm `QA-AUTOTEST ' +
  id +
  ' <RUN_ID> NHY` → thành viên A + C + D (và trưởng X nếu case G9b) → Lưu';

const DUNG_Z = (id) =>
  'Dựng Nhóm Z (bỏ qua nếu đã có MOI_FX NHZ cùng RUN): Thêm `QA-AUTOTEST ' +
  id +
  ' <RUN_ID> NHZ` → thành viên A + D (+ E nếu cần) → Lưu';

const TAO_PHIEN = (id, them) =>
  'Tạo phiên tiêu đề `QA-AUTOTEST ' +
  id +
  ' <RUN_ID>` (Chủ trì `chu_tri`, Thư ký `thu_ky`) → thành phần: ' +
  them +
  ' → Lưu → Công bố (admin_A hoặc quyền Duyệt, D-24/D-25)';

const DOC_THANH_PHAN =
  'Mở danh sách thành phần tham dự của phiên → đếm dòng đúng tên A (và đối chứng) → đọc nhãn/nguồn tham gia nếu UI hiện trên lưới';

/** Jordan #1: nguồn có thể chỉ hiện sau hành động trong phòng — không Failed oan khi lưới chưa có cột nguồn. */
const DOC_NHAN =
  'Đọc nhãn nguồn `Tên > …`: (1) trên lưới thành phần nếu có cột/nguồn; (2) nếu lưới không hiện nguồn → Bắt đầu phiên (PRE_BD) → A điểm danh/phát biểu → đọc log/diễn biến; (3) cả hai chỗ không có nhãn nguồn → Blocked TOOL (không Failed)';

const KY_VONG_NHAN = (chiTiet) =>
  chiTiet +
  '. Nguồn không thấy trên lưới → lấy từ log sau hành động trong phòng. Không thấy cả lưới lẫn log → Blocked TOOL, không Failed. ' +
  SC_PH;

const G = {
  u7: 'UC-07 Ma trận nguồn ĐV×Nhóm › [DT] D-105b §I.5',
  u8: 'UC-08 Một bản ghi · hiển thị nguồn › [EP]',
  u9: 'UC-09 Vòng đời phân công / nguồn mời › [ST]',
  u10: 'UC-10 TB Trưởng vs Nhóm · membership sau mời › [EP]',
  u11: 'UC-11 Thông báo đổi/hủy · biên bản · toàn vẹn › [CL]',
};

module.exports = [
  // ─── UC-07 Ma trận §I.5 (G1–G4) ───
  c(
    G.u7,
    'HKG_MOI_30',
    'A ∈ X∩Y, mời cả X và Y, Trưởng X không cử A → A vẫn tham dự qua Y; nhãn chỉ `A > Nhóm Y`',
    'P0',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_30'),
    [
      DUNG_X('MOI_30'),
      DUNG_Y('MOI_30'),
      'Gắn A vào cả ĐV X và Nhóm Y (đã có thì bỏ qua)',
      TAO_PHIEN('MOI_30', 'mời ĐV X + Nhóm Y (A nằm subset nhóm; **không** phân công A phía ĐV)'),
      'Trưởng X mở màn chờ — xác nhận chưa cử A (hoặc bỏ A nếu đã chọn nhầm)',
      DOC_THANH_PHAN,
      'A mở lịch cá nhân / chuông',
      'Bắt đầu phiên (Blocked nếu không được) → A điểm danh hoặc phát biểu nếu vào được',
      DOC_NHAN,
    ],
    {
      5: 'A chưa được cử phía ĐV',
      6: 'A có đúng 1 dòng thành phần; không mất vì chưa cử ĐV',
      7: 'A có TB/lịch phiên (nguồn Nhóm)',
      9: KY_VONG_NHAN(
        'Nhãn có `A > … Nhóm Y` (tên NHY); **không** ghi nguồn ĐV X; thứ tự không chấm (D-105b · Jordan #1)'
      ),
    },
    'DT',
    'Business rule',
    'D-105b G1 · ma trận §I.5 · Jordan #1'
  ),

  c(
    G.u7,
    'HKG_MOI_31',
    'A ∈ X∩Y, chỉ mời X, Trưởng không cử A → A không được tham dự',
    'P0',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_31'),
    [
      DUNG_X('MOI_31'),
      DUNG_Y('MOI_31'),
      'Gắn A ∈ X và Y',
      TAO_PHIEN('MOI_31', 'chỉ mời ĐV X — **không** mời Nhóm Y; không phân công A'),
      DOC_THANH_PHAN,
      'A mở lịch cá nhân + chuông',
      'A thử deep-link màn chờ / join nếu lấy được URL',
    ],
    {
      5: 'Không có dòng A trong thành phần (hoặc không với tư cách dự)',
      6: 'Không sự kiện / không TB phiên này',
      7: 'Chặn 403/unauthorized/không vào được — D-105 D15-B; ' + SC_PH,
    },
    'DT',
    'Negative',
    'D-105b G2 · ma trận §I.5'
  ),

  c(
    G.u7,
    'HKG_MOI_32',
    'A ∈ X∩Y, chỉ mời Y → A tham dự qua Y; không ghi nguồn ĐV X (khác MOI_19: A còn thuộc ĐV X nhưng ĐV không được mời)',
    'P0',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_32'),
    [
      DUNG_X('MOI_32'),
      DUNG_Y('MOI_32'),
      'Gắn A ∈ X và Y',
      TAO_PHIEN('MOI_32', 'chỉ mời Nhóm Y (A trong subset); **không** mời ĐV X'),
      'Xác nhận không có bước Trưởng X phân công cho phiên này',
      DOC_THANH_PHAN,
      'A: chuông + lịch',
      'Bắt đầu phiên → A hành động → ' + DOC_NHAN,
    ],
    {
      5: 'Không phụ thuộc phân công ĐV',
      6: 'A có 1 dòng thành phần',
      7: 'A có TB/lịch',
      8: KY_VONG_NHAN('`A > … Nhóm Y`; không nguồn ĐV X (Jordan #4: bổ sung MOI_19 — case này chấm «không ghi X» khi A∈X)'),
    },
    'DT',
    'Business rule',
    'D-105b G3 · chéo MOI_19 · Jordan #4'
  ),

  c(
    G.u7,
    'HKG_MOI_33',
    'A ∈ Y∩Z, mời cả Nhóm Y và Z → một bản ghi; nhãn `A > Nhóm Y, Nhóm Z`',
    'P0',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_33'),
    [
      DUNG_Y('MOI_33'),
      DUNG_Z('MOI_33'),
      'Gắn A vào cả Y và Z',
      TAO_PHIEN('MOI_33', 'mời Nhóm Y + Nhóm Z (A trong cả hai subset)'),
      DOC_THANH_PHAN + ' — đếm dòng tên A',
      'Bắt đầu phiên → A phát biểu/điểm danh → ' + DOC_NHAN,
    ],
    {
      5: 'Đúng **1** dòng A (không 2 dòng vì 2 nhóm)',
      6: KY_VONG_NHAN('Nhãn gồm cả Nhóm Y và Nhóm Z; không chấm thứ tự'),
    },
    'DT',
    'Business rule',
    'D-105b G4 · ma trận §I.5'
  ),

  // ─── UC-08 Một bản ghi · nguồn (G5–G6) ───
  c(
    G.u8,
    'HKG_MOI_34',
    'A thuộc nhiều ĐV/Nhóm được mời hợp lệ → **lưới thành phần** đúng 1 dòng A + đủ nguồn (bổ sung MOI_29: đo đếm dòng, không chỉ attribution log)',
    'P0',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_34'),
    [
      DUNG_X('MOI_34'),
      DUNG_Y('MOI_34'),
      DUNG_Z('MOI_34'),
      'Gắn A ∈ X, Y, Z; Trưởng X phân công A',
      TAO_PHIEN('MOI_34', 'mời ĐV X + Nhóm Y + Nhóm Z (A subset)'),
      DOC_THANH_PHAN + ' — **đếm dòng A trên lưới thành phần** (Jordan #5: khác MOI_29 chỉ log)',
      'Bắt đầu → A hành động → ' + DOC_NHAN,
    ],
    {
      6: 'Đúng 1 dòng A trên danh sách thành phần (PASS/FAIL theo đếm lưới)',
      7: KY_VONG_NHAN('Nhãn đủ ĐV X + Nhóm Y + Nhóm Z'),
    },
    'EP',
    'Business rule',
    'D-105b G5 · chéo MOI_29 · Jordan #5'
  ),

  c(
    G.u8,
    'HKG_MOI_35',
    'A ∈ X∩Y, mời cả hai, chưa cử ĐV → không hiển thị nguồn Đơn vị X trên nhãn/thành phần',
    'P0',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_35'),
    [
      DUNG_X('MOI_35'),
      DUNG_Y('MOI_35'),
      TAO_PHIEN('MOI_35', 'mời X + Y; không cử A'),
      DOC_THANH_PHAN,
      'Nếu lưới chưa có cột nguồn → Bắt đầu phiên → A hành động trong phòng',
      DOC_NHAN,
    ],
    {
      4: 'A còn 1 dòng (qua Y)',
      6: KY_VONG_NHAN('Không có chữ/nguồn ĐV X trên nhãn A; có Nhóm Y (Jordan #1)'),
    },
    'EG',
    'Negative',
    'D-105b G6a · Jordan #1'
  ),

  c(
    G.u8,
    'HKG_MOI_36',
    'A ∈ X∩Y, chỉ mời X và đã cử A → không hiển thị nguồn Nhóm Y (Y chưa được mời)',
    'P0',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_36'),
    [
      DUNG_X('MOI_36'),
      DUNG_Y('MOI_36'),
      'Gắn A ∈ X và Y',
      TAO_PHIEN('MOI_36', 'chỉ mời ĐV X'),
      'Trưởng X phân công A',
      DOC_THANH_PHAN,
      'Bắt đầu → A hành động → ' + DOC_NHAN,
    ],
    {
      6: 'A có 1 dòng',
      7: KY_VONG_NHAN('`A > … ĐV X`; **không** nguồn Nhóm Y'),
    },
    'EG',
    'Negative',
    'D-105b G6b'
  ),

  c(
    G.u8,
    'HKG_MOI_37',
    'Hủy phân công A phía ĐV trong khi A còn nguồn Nhóm Y hợp lệ → A vẫn tham dự; mất nguồn X, giữ Y',
    'P0',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_37'),
    [
      DUNG_X('MOI_37'),
      DUNG_Y('MOI_37'),
      TAO_PHIEN('MOI_37', 'mời X + Y; cử A phía ĐV; A ∈ subset Y'),
      DOC_THANH_PHAN + ' — ghi nhận trước: có thể thấy cả X và Y',
      'Trưởng X hủy/bỏ phân công A (luồng Ủy quyền / phân công)',
      DOC_THANH_PHAN,
      'A: lịch/chuông vẫn còn phiên',
      'Bắt đầu → A hành động → ' + DOC_NHAN,
    ],
    {
      4: 'Trước hủy: A tham dự (đối chứng dương)',
      6: 'A vẫn 1 dòng thành phần (không bị loại khỏi phiên)',
      7: 'A còn TB/lịch',
      8: KY_VONG_NHAN('Nhãn chỉ còn Nhóm Y (không ĐV X) — Jordan #1'),
    },
    'ST',
    'Business rule',
    'D-105b G12 · Jordan #1'
  ),

  // ─── UC-09 Vòng đời phân công / nguồn (G7–G8, G11) ───
  c(
    G.u9,
    'HKG_MOI_38',
    'Đổi danh sách phân công sau Công bố: bỏ B, thêm C (cùng ĐV) → TB/lịch/thành phần khớp',
    'P1',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_38'),
    [
      DUNG_X('MOI_38') + ' (đủ A,B + thêm C vào ĐV X nếu chưa)',
      TAO_PHIEN('MOI_38', 'mời ĐV X'),
      'Trưởng cử A và B',
      'Sửa phân công: bỏ B, thêm C → Lưu',
      'Đọc thành phần + lịch/chuông của A, B, C',
    ],
    {
      4: 'A và C có TB/lịch/thành phần',
      5: 'B không còn (hoặc mất lịch/TB phiên theo nguồn ĐV); ' + SC_PH,
    },
    'ST',
    'Positive',
    'D-105b G7'
  ),

  c(
    G.u9,
    'HKG_MOI_39',
    'Hủy phân công A rồi phân công lại A → A nhận lại TB/lịch/thành phần',
    'P1',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_39'),
    [
      DUNG_X('MOI_39'),
      TAO_PHIEN('MOI_39', 'mời ĐV X'),
      'Trưởng cử A → xác nhận A có lịch',
      'Hủy phân công A → A mất lịch/thành phần theo ĐV',
      'Phân công lại A → đọc chuông + lịch + thành phần',
    ],
    {
      4: 'Sau hủy: A không còn quyền theo ĐV',
      5: 'Sau cử lại: A có lại TB/lịch/thành phần; ' + SC_PH,
    },
    'ST',
    'Positive',
    'D-105b G7 cử lại'
  ),

  c(
    G.u9,
    'HKG_MOI_40',
    'Trưởng X không phân công được người không thuộc ĐV X (vd D chỉ ∈ Nhóm) — có đối chứng dương R-87',
    'P1',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_40'),
    [
      DUNG_X('MOI_40'),
      DUNG_Y('MOI_40'),
      'Đảm bảo D=`QA-AUTOTEST Người được ủy quyền` ∈ Y, **không** ∈ X; A và B ∈ X',
      TAO_PHIEN('MOI_40', 'mời ĐV X'),
      'Trưởng X mở Ủy quyền/phân công → đọc danh sách có thể cử',
      'Đối chứng dương (R-87 · Jordan #3): xác nhận danh sách có ≥1 TV thuộc X (A hoặc B) — không thấy → Blocked, chưa chấm vế D',
      'Tìm/chọn D trên cùng danh sách',
    ],
    {
      6: 'Có ≥1 TV thuộc X trên danh sách (đối chứng dương)',
      7: 'D không có trong danh sách có thể cử của ĐV X; nếu chọn được và lưu → Failed (D-105b); ' + SC_PH,
    },
    'EG',
    'Negative',
    'D-105b G8 · R-87 · Jordan #3'
  ),

  c(
    G.u9,
    'HKG_MOI_41',
    'Thêm nguồn mời Nhóm Y vào phiên đã mời ĐV X (A đã cử) — không mất nguồn ĐV X [UC-09 · ID giữ nguyên Jordan #10]',
    'P1',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_41'),
    [
      DUNG_X('MOI_41'),
      DUNG_Y('MOI_41'),
      TAO_PHIEN('MOI_41', 'chỉ mời ĐV X; cử A'),
      DOC_NHAN + ' — ghi nhận nguồn X',
      'Sửa thành phần phiên → thêm Nhóm Y (A subset) → Lưu/Công bố lại nếu UI yêu cầu',
      DOC_THANH_PHAN,
      'Bắt đầu → A hành động → ' + DOC_NHAN,
    ],
    {
      4: 'Trước: `A > ĐV X` (hoặc Blocked TOOL nếu chưa đọc được nhãn — Jordan #1)',
      6: 'Vẫn 1 dòng A',
      7: KY_VONG_NHAN('Nhãn có cả ĐV X và Nhóm Y'),
    },
    'ST',
    'Business rule',
    'D-105b G11 thêm nguồn · Jordan #10'
  ),

  c(
    G.u9,
    'HKG_MOI_42',
    'Xóa nguồn mời Nhóm Y khỏi phiên (A vẫn cử ĐV X) — giữ nguồn X, mất Y [UC-09 · ID giữ nguyên]',
    'P1',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_42'),
    [
      DUNG_X('MOI_42'),
      DUNG_Y('MOI_42'),
      TAO_PHIEN('MOI_42', 'mời X + Y; cử A; A ∈ Y'),
      'Đối chứng trước: nhãn có X và Y (theo ' + DOC_NHAN + ')',
      'Sửa thành phần → gỡ Nhóm Y → Lưu',
      DOC_THANH_PHAN,
      'Bắt đầu → A hành động → ' + DOC_NHAN,
    ],
    {
      5: 'A vẫn 1 dòng (không bị xóa khỏi phiên)',
      7: KY_VONG_NHAN('Nhãn chỉ còn ĐV X; không Nhóm Y'),
    },
    'ST',
    'Business rule',
    'D-105b G11 xóa nguồn · Jordan #10'
  ),

  c(
    G.u9,
    'HKG_MOI_43',
    'Đổi thành viên Nhóm Y (gỡ A khỏi Y) trong khi A còn cử ĐV X — A giữ quyền từ X [UC-09 · ID giữ nguyên]',
    'P1',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_43'),
    [
      DUNG_X('MOI_43'),
      DUNG_Y('MOI_43'),
      TAO_PHIEN('MOI_43', 'mời X + Y; cử A; A ∈ Y'),
      'Quản trị › Nhóm Y → gỡ A khỏi thành viên → Lưu',
      DOC_THANH_PHAN,
      'Bắt đầu → A hành động → ' + DOC_NHAN,
    ],
    {
      5: 'A vẫn tham dự (nguồn ĐV)',
      6: KY_VONG_NHAN('Nhãn còn ĐV X; không còn / không ghi Nhóm Y'),
    },
    'ST',
    'Business rule',
    'D-105b §D · Jordan #10'
  ),

  // ─── UC-10 Trưởng vs Nhóm · membership sau mời (G9–G10, G13) ───
  c(
    G.u10,
    'HKG_MOI_44',
    'Chỉ mời Nhóm Y — Trưởng ĐV X (không ∈ Y) không nhận TB lời mời chỉ vì là Trưởng',
    'P1',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_44'),
    [
      DUNG_X('MOI_44'),
      DUNG_Y('MOI_44'),
      'Đảm bảo trưởng X (`QA-AUTOTEST Chủ trì`) **không** thuộc Nhóm Y',
      TAO_PHIEN('MOI_44', 'chỉ mời Nhóm Y (subset có A, không có trưởng X)'),
      'Đăng nhập trưởng X → đọc chuông/TB phiên',
      'Đăng nhập A → đọc chuông (đối chứng dương)',
    ],
    {
      5: 'Trưởng X không có TB lời mời phiên này',
      6: 'A có TB; ' + SC_PH,
    },
    'DT',
    'Negative',
    'D-105b G9'
  ),

  c(
    G.u10,
    'HKG_MOI_45',
    'Chỉ mời Nhóm Y — Trưởng ĐV X đồng thời ∈ Y (subset) vẫn nhận TB với tư cách thành viên Nhóm',
    'P1',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_45'),
    [
      DUNG_X('MOI_45'),
      DUNG_Y('MOI_45') + ' — thêm trưởng X vào thành viên Nhóm Y',
      TAO_PHIEN('MOI_45', 'mời Nhóm Y, subset gồm trưởng X'),
      'Đăng nhập trưởng X → chuông + lịch cá nhân',
    ],
    {
      4: 'Trưởng X có TB/lịch phiên (với tư cách TV nhóm, không phải lời mời ĐV); ' + SC_PH,
    },
    'DT',
    'Positive',
    'D-105b G9b'
  ),

  c(
    G.u10,
    'HKG_MOI_46',
    'Thêm B vào Nhóm Y sau Công bố (B không nằm subset lúc mời) — chấm theo D-105: B không tự vào thành phần',
    'P1',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_46'),
    [
      DUNG_Y('MOI_46'),
      TAO_PHIEN('MOI_46', 'mời Nhóm Y (subset lúc mời **không** gồm B=`QA-AUTOTEST Hỗ trợ`)'),
      'Đối chứng: A (trong subset) có thành phần/TB',
      'Sau Công bố: thêm B vào Nhóm Y trên Quản trị › Nhóm tổng hợp → Lưu',
      DOC_THANH_PHAN + ' — tìm B',
      'B: chuông + lịch + thử join nếu có URL',
    ],
    {
      3: 'A có thành phần (đối chứng dương subset lúc mời)',
      5: 'B **không** tự có trong thành phần / không TB / không lịch phiên (khớp D-105 MOI-BR02 · chỉ subset lúc mời — Jordan #2 nhánh a)',
      6: 'Nếu B tự vào thành phần+TB → Failed Spec mismatch với D-105 (nhánh b «membership sống» — ghi evidence, đưa QA chốt lại D-105b nếu PO muốn đổi rule); ' +
        SC_PH,
    },
    'EG',
    'Negative',
    'D-105b G10 · Jordan #2 · D-105 MOI-BR02'
  ),

  c(
    G.u10,
    'HKG_MOI_47',
    'Xóa A khỏi Nhóm Y sau khi phiên chỉ mời Y (A không nguồn ĐV) → A mất quyền tham dự',
    'P1',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_47'),
    [
      DUNG_Y('MOI_47'),
      TAO_PHIEN('MOI_47', 'chỉ mời Nhóm Y; A trong subset'),
      'Đối chứng: A có thành phần/lịch',
      'Gỡ A khỏi Nhóm Y → Lưu',
      DOC_THANH_PHAN,
      'A: lịch/chuông/join',
    ],
    {
      3: 'Trước gỡ: A tham dự',
      5: 'A không còn trong thành phần (hoặc mất quyền dự)',
      6: 'A không còn lịch/TB phù hợp / chặn join — ghi nhận; ' + SC_PH,
    },
    'ST',
    'Business rule',
    'D-105b G10·G13'
  ),

  c(
    G.u10,
    'HKG_MOI_48',
    'Gỡ A khỏi ĐV X sau khi đã cử A (phiên chỉ mời X) — A không còn nguồn ĐV hợp lệ',
    'P1',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_48'),
    [
      DUNG_X('MOI_48'),
      TAO_PHIEN('MOI_48', 'chỉ mời ĐV X; cử A'),
      'Đối chứng: A có thành phần',
      'Quản trị › ĐV X → gỡ A khỏi thành viên',
      'Nếu UI chặn gỡ vì A đang được cử: chép nguyên văn thông báo → phần gỡ = Blocked (Jordan #9), không Failed; thử hủy cử rồi gỡ lại nếu muốn đo hết nhánh',
      DOC_THANH_PHAN,
      'A: lịch/join (chỉ khi đã gỡ được)',
    ],
    {
      5: 'UI chặn gỡ → Blocked phần gỡ + evidence toast; không Failed oan',
      6: 'Đã gỡ được → A mất khỏi thành phần hoặc mất quyền theo ĐV',
      7: 'Đã gỡ được → A mất lịch/join theo ĐV; ' + SC_PH,
    },
    'ST',
    'Business rule',
    'D-105b G13 · Jordan #9'
  ),

  // ─── UC-11 TB đổi/hủy · biên bản · toàn vẹn (G14–G16) ───
  c(
    G.u11,
    'HKG_MOI_49',
    'Người tham dự qua ĐV/Nhóm — sau đổi thời gian/địa điểm: lịch cập nhật hoặc có TB (Jordan #6)',
    'P2',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_49'),
    [
      DUNG_X('MOI_49'),
      DUNG_Y('MOI_49'),
      TAO_PHIEN('MOI_49', 'mời X (cử A) + Y (D trong subset)'),
      'Ghi nhận giờ/địa điểm cũ trên lịch A và D',
      'Sửa phiên: đổi giờ bắt đầu hoặc địa điểm → Lưu',
      'A và D: đọc chuông/TB + mở lịch cá nhân đối chiếu giờ/địa điểm mới',
    ],
    {
      6: 'PASS nếu **ít nhất một** trong hai: (i) lịch A và D cập nhật giờ/địa điểm mới, hoặc (ii) có TB phản ánh thay đổi. Failed **chỉ khi** lịch không cập nhật **và** không có TB (Jordan #6). Kênh TB (chuông/mail) ghi nhận, không Failed chỉ vì thiếu một kênh; ' +
        SC_PH,
    },
    'CL',
    'Positive',
    'D-105b G14 · R-12 · Jordan #6'
  ),

  c(
    G.u11,
    'HKG_MOI_50',
    'Hủy phiên đã mời ĐV/Nhóm — người liên quan nhận TB hủy; không còn lịch dự',
    'P2',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_50'),
    [
      DUNG_X('MOI_50'),
      TAO_PHIEN('MOI_50', 'mời ĐV X; cử A'),
      'Hủy phiên (luồng Hủy hiện có)',
      'A: chuông + lịch cá nhân',
    ],
    {
      3: 'Có TB hủy (hoặc trạng thái Hủy trên lịch). A không còn vào được như phiên đang họp; ' + SC_PH,
    },
    'ST',
    'Positive',
    'D-105b G14 hủy'
  ),

  c(
    G.u11,
    'HKG_MOI_51',
    'Sau khi mất mọi nguồn hợp lệ — A không tiếp tục nhận TB cập nhật phiên',
    'P2',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_51'),
    [
      DUNG_X('MOI_51'),
      DUNG_Y('MOI_51'),
      TAO_PHIEN('MOI_51', 'mời X + Y; cử A; A ∈ Y'),
      'Hủy cử A + gỡ A khỏi Y (hoặc gỡ cả hai nguồn mời liên quan A)',
      'Sửa giờ phiên lần nữa',
      'A đọc chuông — đối chiếu không còn TB cập nhật phiên này',
    ],
    {
      4: 'A hết nguồn hợp lệ',
      6: 'Không TB cập nhật mới cho A (TB cũ có thể còn — ghi nhận); ' + SC_PH,
    },
    'ST',
    'Negative',
    'D-105b G14 thu hồi'
  ),

  c(
    G.u11,
    'HKG_MOI_52',
    'Nguồn tham gia `A > ĐV/Nhóm` hiển thị đúng trên biên bản (nếu có module biên bản)',
    'P2',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_52'),
    [
      DUNG_X('MOI_52'),
      DUNG_Y('MOI_52'),
      TAO_PHIEN('MOI_52', 'mời X + Y; cử A; A ∈ Y'),
      'Bắt đầu phiên → A điểm danh/phát biểu',
      'Tìm màn/biên bản phiên (menu Biên bản / xem biên bản)',
      'Không có module biên bản trên build → ghi Not test phần biên bản (Jordan #7), vẫn đối chiếu nhãn trên lưới/log thành phần',
      'Có biên bản → đọc nhãn A',
    ],
    {
      6: 'Không có module → Not test phần biên bản (không Failed)',
      7: 'Có biên bản → nhãn A khớp nguồn hợp lệ (X và Y); lệch danh sách thành phần → Failed; ' + SC_PH,
    },
    'CROSS-A',
    'Output conformance',
    'D-105b G15 · Jordan #7'
  ),

  c(
    G.u11,
    'HKG_MOI_53',
    'A nhiều nguồn — điểm danh một lần; không tạo nhiều bản ghi điểm danh trùng người',
    'P2',
    [DN_ADMIN, FX, PRE_BD],
    TD_MOI + ' · ' + TEN('MOI_53'),
    [
      DUNG_X('MOI_53'),
      DUNG_Y('MOI_53'),
      TAO_PHIEN('MOI_53', 'mời X + Y; cử A; A ∈ Y'),
      'Bắt đầu phiên',
      'A điểm danh có mặt một lần',
      'Đọc danh sách điểm danh — đếm dòng A',
    ],
    {
      6: 'Đúng 1 dòng điểm danh cho A (không 2 dòng vì 2 nguồn); ' + SC_PH,
    },
    'EP',
    'Business rule',
    'D-105b G15 điểm danh'
  ),

  c(
    G.u11,
    'HKG_MOI_54',
    'F5 / tải lại trang chi tiết phiên — danh sách thành phần và nguồn A giữ nguyên',
    'P2',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_54'),
    [
      DUNG_X('MOI_54'),
      DUNG_Y('MOI_54'),
      TAO_PHIEN('MOI_54', 'mời X + Y; cử A'),
      DOC_THANH_PHAN + ' — ghi số dòng A và nhãn',
      'F5',
      DOC_THANH_PHAN,
    ],
    {
      6: 'Khớp trước F5: 1 dòng A, đủ nguồn; ' + SC_PH,
    },
    'CL',
    'Positive',
    'D-105b G16 F5'
  ),

  c(
    G.u11,
    'HKG_MOI_55',
    'Đối chiếu nhiều tài khoản: trưởng / A / D cùng một phiên — thành phần và quyền nhất quán',
    'P2',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_55'),
    [
      DUNG_X('MOI_55'),
      DUNG_Y('MOI_55'),
      TAO_PHIEN('MOI_55', 'mời X (cử A) + Y (D subset; A cũng ∈ Y)'),
      'Đăng nhập trưởng X — đọc danh sách thành phần / quyền phân công',
      'Đăng nhập A — lịch + thành phần nhìn thấy (nếu UI cho)',
      'Đăng nhập D — lịch + quyền vào',
    ],
    {
      4: 'Trưởng thấy A (và D nếu UI liệt kê)',
      5: 'A có lịch',
      6: 'D có lịch; không mâu thuẫn «A có / không có» giữa các tài khoản; ' + SC_PH,
    },
    'DT',
    'Positive',
    'D-105b G16 đa tài khoản'
  ),

  c(
    G.u11,
    'HKG_MOI_56',
    'Xuất báo cáo / danh sách tham dự (nếu có nút Xuất) — A một dòng, đủ nguồn hợp lệ',
    'P2',
    [DN_ADMIN, FX],
    TD_MOI + ' · ' + TEN('MOI_56'),
    [
      DUNG_X('MOI_56'),
      DUNG_Y('MOI_56'),
      TAO_PHIEN('MOI_56', 'mời X + Y; cử A; A ∈ Y'),
      DOC_THANH_PHAN + ' — đối chiếu UI trước',
      'Tìm nút Xuất / tải danh sách tham dự trên phiên',
      'Không có nút Xuất trên build → Not test phần xuất (Jordan #7), PASS phần lưới UI nếu đã đếm 1 dòng A',
      'Có nút → tải file → đếm dòng A và cột nguồn',
    ],
    {
      6: 'Không nút → Not test xuất (không Failed)',
      7: 'Có file → đúng 1 dòng A, nguồn khớp UI; ' + SC_PH,
    },
    'CL',
    'Output conformance',
    'D-105b G15 · Jordan #7'
  ),
];
