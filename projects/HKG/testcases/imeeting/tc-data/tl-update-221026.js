// Case thay mô hình chủ đề bằng nhóm tài liệu. QA chốt 23/10/2026 (D-78).
// Bổ sung 18/11/2026 (D-102 · Q-HKG-274…278): duyệt/chuẩn bị chung + đồng bộ/truy cập/chuẩn bị nhóm còn đủ;
// nút thêm nhóm chấp nhận «+»; mở cấu hình nhóm nếu control không hiện view mặc định.
// Nguồn: docs/HKG_doc/14. Họp không giấy/nghiep-vu-tai-lieu-phien-hop-update22_10_26.md
const W = require('./_w4');
const C = require('./_chung');
const { P, TIEU, TAOP, TP, GUIDUYET, CONGBO, MO_SUA, LUU, TD, FX_PRE, GO, FX_DOI, FTEN, CHON, ND_DUYET, QT, SC3, XSS, CHUOI, DON_CN, MC, PRE_L01, PRE_ND, PRE_THAMGIA } = W;

const LIEN_QUAN = /chủ đề|Chủ đề|hạn truy cập|công khai|Công khai|Chuẩn bị tài liệu sau|Đồng bộ từ chủ đề|Đồng bộ chủ đề|Thêm chủ đề|Tên chủ đề|Danh sách chủ đề|không công khai|sau khi công bố|sau công bố/i;

function lienQuan(tc) {
  return LIEN_QUAN.test([tc.caseName, tc.prerequisites, tc.testData, tc.steps, tc.expectedResult, tc.group].join('\n'));
}

const D102 = '- D-102 (18/11/2026): Người duyệt tài liệu chung · Cá nhân/Đơn vị chuẩn bị (chung) · Đồng bộ từ phiên họp / người truy cập / chuẩn bị theo nhóm vẫn còn đủ. Không hiện trên view mặc định tab Tài liệu → mở cấu hình nhóm (icon/menu trên dòng nhóm hoặc «+»). Đã tìm trên form tạo/sửa phiên mà vẫn không có → Failed (UI thiếu), không Blocked «spec đã bỏ». Nút thêm nhóm: bấm «+» cạnh «Nhóm tài liệu» (còn chữ «Thêm nhóm tài liệu» cũng Pass — Q-HKG-277)';
const PB = P.concat([GO, '- Nghiệp vụ tài liệu theo bản 22/10/2026 + D-78: cây là Phiên hoặc Nội dung → Nhóm → File. Thấy «Thêm chủ đề» hoặc tầng chủ đề ở case này → Failed, không chấm tiếp', D102]);
const PF = PB.concat([FX_PRE]);
const TV = 'QA-AUTOTEST Thành viên';
const HT = 'QA-AUTOTEST Hỗ trợ';
const ND1 = 'sang tab nội dung → bấm «Thêm nội dung» → Tiêu đề = `ND1 QA`, Ngày bắt đầu = Ngày kết thúc = ngày mai, giờ 09:00–10:00 → lưu nội dung → mở tài liệu của nội dung đó';
const O_CB = 'Cá nhân/ Đơn vị chuẩn bị';
const O_TC = 'Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu';
const THEM_NHOM = 'bấm «+» cạnh «Nhóm tài liệu» (hoặc «Thêm nhóm tài liệu» nếu UI còn chữ — D-102)';
const MO_CFG_NHOM = 'mở cấu hình nhóm đang chọn (icon/menu trên dòng nhóm; view mặc định không hiện Đồng bộ / người truy cập / chuẩn bị / duyệt chung thì phải mở — D-102)';
const TEN = (id, hau) => '`QA-AUTOTEST ' + id + ' <RUN_ID> ' + hau + '`';
const FILE = (id, ten = 'TL1.pdf', rel = 'valid/valid_pdf_1KB.pdf') => FX_DOI(id, rel, ten);
const TAO = (id) => TAOP(id, TP);
const MO = (id) => MO_SUA(id);
/** Thêm nhóm người tạo: THEM_NHOM rồi nhập tên (không Fail vì thiếu chữ «Thêm nhóm tài liệu»). */
const THEM_NHOM_TEN = (ten) => THEM_NHOM + ' → nhập tên ' + ten + ' → lưu nhóm';

function t(group, id, caseName, priority, pre, td, items, technique, coverage, ref) {
  const steps = [];
  const exp = {};
  for (const it of items.concat([SC3])) {
    if (Array.isArray(it)) { steps.push(it[0]); if (it[1]) exp[steps.length] = it[1]; }
    else steps.push(it);
  }
  if (!exp[steps.length]) exp[steps.length] = 'Phiên ' + TIEU(id) + ' không còn trên danh sách. Còn dòng → xóa lại; vẫn còn → CLEANUP_FAILED';
  return C.c(group, id, caseName, priority, pre, td, steps, exp, technique, coverage, ref);
}

const G_GOC = 'UC-01 Nhóm gốc Tài liệu chung › [EP] Tạo sẵn khi có phiên hoặc nội dung';
const G_TEN = 'UC-02 Tên nhóm › [BVA] 256 ký tự, trùng tên, trim';
const G_QUYEN = 'UC-03 Phân quyền nhóm › [DT] Đồng bộ, người chuẩn bị, người duyệt';
const G_DUYET = 'UC-04 Tự động duyệt › [ST] Phiên và D-68';
const G_XOA = 'UC-05 Xóa nhóm và control đã bỏ › [EP] Không còn chủ đề';
const G_XEM = 'UC-06 Xem và thêm trong phiên › [ST] File đã duyệt';
const G_CN = 'UC-07 Gửi từ tài liệu cá nhân › [EP] Chọn nhóm đích';

const tlc = [
  t(G_GOC, 'HKG_TLC_103', 'Tạo phiên mới → tab Tài liệu có nhóm gốc «Tài liệu chung», không có chủ đề, đồng bộ đang Bật', 'P0', PB, TD('TLC_103'), [
    TAO('TLC_103'),
    [MO('TLC_103') + ' → ' + MO_CFG_NHOM + ' «Tài liệu chung»', 'Có đúng nhóm gốc «Tài liệu chung». Không có «Thêm chủ đề», «Sắp xếp chủ đề», «Danh sách chủ đề», ô tên chủ đề. Công tắc «Đồng bộ từ phiên họp» của nhóm gốc đang Bật (sau khi mở cấu hình nhóm nếu cần — D-102). Không kết luận trạng thái mặc định của «Tự động duyệt». Không mở được chỗ đọc Đồng bộ → Failed'],
  ], 'EP', 'Happy path', 'Kịch bản 1 · D-102'),

  t(G_DUYET, 'HKG_TLC_115', 'Bật Tự động duyệt của phiên → file tải vào nhóm phiên ở trạng thái Đã duyệt', 'P0', PF, TD('TLC_115', ' · file ' + FILE('TLC_115')), [
    TAO('TLC_115'),
    MO('TLC_115') + ' → gạt «Tự động duyệt» của phiên sang Bật → trong nhóm «Tài liệu chung» bấm «Thêm tài liệu» → chọn ' + FILE('TLC_115') + ' → Xác nhận → ' + LUU,
    [MO('TLC_115') + ' → đọc trạng thái ' + FTEN('TLC_115', 'TL1.pdf'), 'File nằm trong «Tài liệu chung» và ở Đã duyệt, không ở Chờ duyệt'],
  ], 'ST', 'State transition', 'Kịch bản 7'),

  t(G_DUYET, 'HKG_TLC_116', 'Tắt Tự động duyệt: người chuẩn bị tải lên thì Chờ duyệt; chủ trì tải lên thì Đã duyệt', 'P0', PF, TD('TLC_116', ' · người chuẩn bị «' + TV + '» · file chuẩn bị ' + FILE('TLC_116') + ' · file chủ trì ' + FILE('TLC_116', 'TL-CT.docx', 'valid/valid_docx_50KB.docx')), [
    TAO('TLC_116'),
    MO('TLC_116') + ' → gạt «Tự động duyệt» của phiên sang Tắt → tìm «' + O_CB + '» (đầu tab hoặc ' + MO_CFG_NHOM + ') → ' + CHON(O_CB, TV) + ' (không thấy ô → Failed D-102 Q-HKG-275) → ' + LUU,
    'Đăng xuất, đăng nhập `thanh_vien` → mở phiên ' + TIEU('TLC_116') + ' → tab tài liệu → thêm ' + FILE('TLC_116') + ' vào «Tài liệu chung» → Lưu',
    ['Đăng xuất, đăng nhập `chu_tri` → mở cùng phiên → thêm ' + FILE('TLC_116', 'TL-CT.docx', 'valid/valid_docx_50KB.docx') + ' vào «Tài liệu chung» → Lưu', 'File của `thanh_vien` ở Chờ duyệt. File của `chu_tri` ở Đã duyệt'],
  ], 'ST', 'State transition', 'Kịch bản 8'),

  t(G_DUYET, 'HKG_TLC_117', 'Tắt Tự động duyệt thì ô «Người duyệt tài liệu chung» sửa được; bật lại thì ô khóa', 'P1', PB, TD('TLC_117', ' · người duyệt «' + ND_DUYET + '»'), [
    TAO('TLC_117'),
    [MO('TLC_117') + ' → gạt «Tự động duyệt» của phiên sang Tắt → tìm ô «Người duyệt tài liệu chung» (đầu tab Tài liệu hoặc sau ' + MO_CFG_NHOM + ') → gõ vào ô', 'Ô có và mở, chọn được người (D-68 · D-102 Q-HKG-274). Không tìm thấy ô sau khi đã mở cấu hình nhóm / quét tab Tài liệu → Failed (UI thiếu)'],
    [CHON('Người duyệt tài liệu chung', ND_DUYET) + ' → gạt «Tự động duyệt» sang Bật → gõ «QA» vào ô người duyệt', 'Ô người duyệt không nhận chữ và không mở danh sách. Không nhầm với ô người truy cập của nhóm'],
    [LUU + ' → ' + MO('TLC_117'), '«Tự động duyệt» còn Bật. Ô «Người duyệt tài liệu chung» vẫn không sửa được'],
  ], 'ST', 'State transition', 'D-68 · D-102'),

  t(G_GOC, 'HKG_TLC_118', 'Tạo nội dung → có «Tài liệu chung» riêng, trống, không nhận file của phiên', 'P0', PF, TD('TLC_118', ' · nội dung `ND1 QA` · file phiên ' + FILE('TLC_118')), [
    TAO('TLC_118'),
    MO('TLC_118') + ' → thêm ' + FILE('TLC_118') + ' vào «Tài liệu chung» của phiên → Lưu → sang tab nội dung → bấm «Thêm nội dung» → Tiêu đề = `ND1 QA`, Ngày bắt đầu = Ngày kết thúc = ngày mai, giờ 09:00–10:00 → lưu nội dung → mở tài liệu của nội dung đó',
    ['Đọc nhóm và file của nội dung `ND1 QA`', 'Có nhóm gốc «Tài liệu chung» của nội dung, chưa có file. File của phiên không nằm trong nhóm này'],
  ], 'EP', 'Happy path', 'Kịch bản 9'),

  t(G_GOC, 'HKG_TLC_119', 'Thêm file vào nội dung mà không chọn nhóm khác → file vào nhóm gốc của nội dung, không vào nhóm phiên', 'P0', PF, TD('TLC_119', ' · nội dung `ND1 QA` · file ' + FILE('TLC_119')), [
    TAO('TLC_119'),
    MO('TLC_119') + ' → tab nội dung → thêm nội dung `ND1 QA` ngày mai 09:00–10:00 → mở tài liệu nội dung → thêm ' + FILE('TLC_119') + ' mà không chọn nhóm khác → Lưu',
    ['Đọc nhóm gốc của nội dung và nhóm gốc của phiên', FTEN('TLC_119', 'TL1.pdf') + ' nằm trong «Tài liệu chung» của nội dung. «Tài liệu chung» của phiên không có file này'],
  ], 'EP', 'Happy path', 'Kịch bản 10'),

  t(G_XOA, 'HKG_TLC_121', 'Tab Tài liệu không còn chủ đề, hạn truy cập, công khai, quyền xem từng file, chuẩn bị sau công bố', 'P1', PF, TD('TLC_121', ' · file ' + FILE('TLC_121')), [
    TAO('TLC_121'),
    MO('TLC_121') + ' → thêm ' + FILE('TLC_121') + ' vào «Tài liệu chung» → mở sửa file đó → đọc tab Tài liệu của phiên và phần cấu hình nâng cao của phiên',
    ['Đối chiếu các control đã lược bỏ', 'Không có chủ đề, «Thêm chủ đề», hạn truy cập, công khai hoặc không công khai, ô chọn người xem trên file, công tắc «Chuẩn bị tài liệu sau khi công bố». Sửa file chỉ còn đổi tên. Còn một mục nào ở trên thì Failed'],
  ], 'EP', 'Negative', 'Kịch bản 12'),

  t(G_QUYEN, 'HKG_TLC_123', 'Người chuẩn bị chung của phiên tải được vào mọi nhóm của phiên và của nội dung', 'P1', PF, TD('TLC_123', ' · người chuẩn bị «' + TV + '» · nhóm ' + TEN('TLC_123', 'Mat') + ' · file ' + FILE('TLC_123')), [
    TAO('TLC_123'),
    MO('TLC_123') + ' → ' + CHON(O_CB, TV) + ' → thêm nhóm ' + TEN('TLC_123', 'Mat') + ' → thêm nội dung `ND1 QA` ngày mai 09:00–10:00 → ' + LUU,
    'Đăng nhập `thanh_vien` → mở phiên → thêm ' + FILE('TLC_123') + ' lần lượt vào «Tài liệu chung» của phiên, vào nhóm ' + TEN('TLC_123', 'Mat') + ', và vào «Tài liệu chung» của nội dung `ND1 QA`',
    ['Đọc ba nhóm', 'Cả ba nhóm đều có file do `thanh_vien` tải. `thanh_vien` không cần được gán chuẩn bị riêng từng nhóm'],
  ], 'DT', 'Permission/Role', 'Người chuẩn bị chung'),

  t(G_QUYEN, 'HKG_TLC_127', 'Gửi duyệt phiên, chưa công bố: người duyệt và người chuẩn bị có thông báo; không còn công tắc sau công bố', 'P2', PB, TD('TLC_127', ' · người duyệt «' + ND_DUYET + '» · người chuẩn bị «' + TV + '»'), [
    TAO('TLC_127'),
    MO('TLC_127') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON('Người duyệt tài liệu chung', ND_DUYET) + ' → ' + CHON(O_CB, TV) + ' → ' + LUU + ' → ' + GUIDUYET('TLC_127'),
    ['Đọc form phiên vừa gửi duyệt', 'Không có công tắc «Chuẩn bị tài liệu sau khi công bố»'],
    ['Đăng nhập `nguoi_duyet_tl`, rồi `thanh_vien`: mở chỗ thông báo đang có trên UI (chuông hoặc danh sách thông báo) và tìm phiên ' + TIEU('TLC_127'), 'Mỗi tài khoản có ít nhất một thông báo gắn phiên này, trước khi công bố. Không chấm nguyên văn câu thông báo và không chấm kênh (chuông hay email). Không thấy chỗ thông báo nào trên UI → Blocked, thiếu chỗ quan sát, không Failed'],
  ], 'EP', 'Business rule', 'Kịch bản 20'),

  t(G_DUYET, 'HKG_TLC_128', 'Tự động duyệt của nội dung Bật, của phiên Tắt → file nội dung Đã duyệt, file phiên Chờ duyệt', 'P0', PF, TD('TLC_128', ' · người chuẩn bị «' + TV + '» · file phiên ' + FILE('TLC_128') + ' · file nội dung ' + FILE('TLC_128', 'TL-ND.pdf')), [
    TAO('TLC_128'),
    MO('TLC_128') + ' → gạt «Tự động duyệt» của phiên sang Tắt → ' + CHON(O_CB, TV) + ' → ' + ND1 + ' → gạt «Tự động duyệt» của nội dung `ND1 QA` sang Bật → ' + LUU,
    'Đăng nhập `thanh_vien` → thêm ' + FILE('TLC_128') + ' vào «Tài liệu chung» của phiên và thêm ' + FILE('TLC_128', 'TL-ND.pdf') + ' vào «Tài liệu chung» của nội dung',
    ['Đọc trạng thái hai file', 'File của phiên ở Chờ duyệt. File của nội dung ở Đã duyệt. Công tắc nội dung không kéo theo công tắc phiên'],
  ], 'ST', 'State transition', 'Tự động duyệt theo phạm vi'),

  t(G_DUYET, 'HKG_TLC_129', 'Tắt Tự động duyệt của nội dung: thư ký tải lên thì Đã duyệt, người chuẩn bị nội dung thì Chờ duyệt', 'P0', PF, TD('TLC_129', ' · người chuẩn bị nội dung «' + TV + '» · file thư ký ' + FILE('TLC_129', 'TL-TK.docx', 'valid/valid_docx_50KB.docx') + ' · file chuẩn bị ' + FILE('TLC_129')), [
    TAO('TLC_129'),
    MO('TLC_129') + ' → gạt «Tự động duyệt» của phiên sang Tắt → ' + ND1 + ' → gạt «Tự động duyệt» của nội dung sang Tắt → chọn người chuẩn bị của nội dung «' + TV + '» → ' + LUU,
    'Đăng nhập `thu_ky` → thêm ' + FILE('TLC_129', 'TL-TK.docx', 'valid/valid_docx_50KB.docx') + ' vào «Tài liệu chung» của nội dung',
    ['Đăng nhập `thanh_vien` → thêm ' + FILE('TLC_129') + ' vào «Tài liệu chung» của cùng nội dung', 'File của `thu_ky` ở Đã duyệt. File của `thanh_vien` ở Chờ duyệt'],
  ], 'ST', 'State transition', 'Thư ký tải lên'),

  t(G_QUYEN, 'HKG_TLC_130', 'Người duyệt của nội dung duyệt được file của nội dung đó, không duyệt được file của phiên', 'P1', PF.concat([PRE_L01]), TD('TLC_130', ' · người duyệt nội dung «' + TV + '» · file phiên ' + FILE('TLC_130') + ' · file nội dung ' + FILE('TLC_130', 'TL-ND.pdf')), [
    TAO('TLC_130'),
    MO('TLC_130') + ' → gạt «Tự động duyệt» của phiên sang Tắt → thêm ' + FILE('TLC_130') + ' vào «Tài liệu chung» của phiên → ' + ND1 + ' → gạt «Tự động duyệt» của nội dung sang Tắt → chọn «Người duyệt tài liệu của nội dung» là «' + TV + '» → thêm ' + FILE('TLC_130', 'TL-ND.pdf') + ' vào nhóm gốc của nội dung → ' + LUU + ' → ' + GUIDUYET('TLC_130') + ' → ' + CONGBO('TLC_130'),
    ['Đăng nhập `thanh_vien` → mở tab Tài liệu ở Quản trị phiên → duyệt ' + FTEN('TLC_130', 'TL-ND.pdf') + ' → thử duyệt ' + FTEN('TLC_130', 'TL1.pdf'), 'File của nội dung chuyển Đã duyệt. File của phiên không đổi trạng thái. Không có menu Quản trị với tài khoản này → Blocked, thiếu đường vào, không Failed. Nút Duyệt không đổi trạng thái file nội dung → Failed, gắn L-01'],
  ], 'DT', 'Permission/Role', 'Người duyệt của nội dung'),

  t(G_QUYEN, 'HKG_TLC_131', 'Người chuẩn bị của nội dung chỉ tải vào các nhóm của nội dung đó', 'P1', PF, TD('TLC_131', ' · người chuẩn bị nội dung «' + TV + '» · nhóm ' + TEN('TLC_131', 'Mat') + ' · file ' + FILE('TLC_131')), [
    TAO('TLC_131'),
    MO('TLC_131') + ' → ' + ND1 + ' → ở tài liệu nội dung thêm nhóm ' + TEN('TLC_131', 'Mat') + ' → chọn người chuẩn bị của nội dung «' + TV + '» → không gán `thanh_vien` làm người chuẩn bị của phiên → ' + LUU,
    ['Đăng nhập `thanh_vien` → thử thêm ' + FILE('TLC_131') + ' vào «Tài liệu chung» của phiên, vào «Tài liệu chung» của nội dung, rồi vào nhóm ' + TEN('TLC_131', 'Mat'), 'Không thêm được vào nhóm của phiên. Thêm được vào cả hai nhóm của nội dung'],
  ], 'DT', 'Permission/Role', 'Người chuẩn bị của nội dung'),

  t(G_QUYEN, 'HKG_TLC_132', 'Người duyệt chung duyệt file của phiên và từ chối file của nội dung', 'P1', PF.concat([PRE_L01, PRE_ND]), TD('TLC_132', ' · người duyệt «' + ND_DUYET + '» · file phiên ' + FILE('TLC_132') + ' · file nội dung ' + FILE('TLC_132', 'TL-ND.pdf')), [
    TAO('TLC_132'),
    MO('TLC_132') + ' → gạt «Tự động duyệt» của phiên sang Tắt → ' + CHON('Người duyệt tài liệu chung', ND_DUYET) + ' → thêm ' + FILE('TLC_132') + ' vào nhóm gốc phiên → ' + ND1 + ' → gạt «Tự động duyệt» của nội dung sang Tắt → thêm ' + FILE('TLC_132', 'TL-ND.pdf') + ' vào nhóm gốc nội dung → ' + LUU + ' → ' + GUIDUYET('TLC_132') + ' → ' + CONGBO('TLC_132'),
    ['Đăng nhập `nguoi_duyet_tl` → duyệt ' + FTEN('TLC_132', 'TL1.pdf') + ' → từ chối ' + FTEN('TLC_132', 'TL-ND.pdf') + ', lý do `QA-AUTOTEST tu choi`', 'File phiên thành Đã duyệt. File nội dung thành Từ chối. Không vào được phiên → Blocked theo Q-HKG-49, không Failed. Nút không đổi trạng thái → Failed, gắn L-01'],
  ], 'DT', 'Permission/Role', 'Người duyệt chung'),

  t(G_QUYEN, 'HKG_TLC_133', 'Nội dung bật đồng bộ thành phần và nhóm nội dung bật đồng bộ → thành phần phiên thấy file đã duyệt', 'P1', PF.concat(['- Công tắc «Đồng bộ thành phần» nằm trong form sửa từng ND (bấm icon bút), không trên list tab Nội dung (D-93). Mở form sửa mà vẫn không có → Blocked theo Q-HKG-154, không Failed']), TD('TLC_133', ' · file ' + FILE('TLC_133')), [
    TAO('TLC_133'),
    MO('TLC_133') + ' → ' + ND1 + ' → bật «Đồng bộ thành phần» của nội dung `ND1 QA` nếu có → gạt «Tự động duyệt» của nội dung sang Bật → đọc công tắc đồng bộ của nhóm gốc nội dung (đang Bật) → thêm ' + FILE('TLC_133') + ' vào nhóm đó → ' + LUU + ' → ' + GUIDUYET('TLC_133') + ' → ' + CONGBO('TLC_133'),
    [MC('ho_tro', 'TLC_133') + ' → mở tài liệu của nội dung `ND1 QA`', '`ho_tro` không được gán riêng vào nội dung nhưng thấy nhóm và file đã duyệt. Không bật được đồng bộ thành phần → Blocked theo Q-HKG-154'],
  ], 'DT', 'Permission/Role', 'Đồng bộ thành phần nội dung'),

  t(G_QUYEN, 'HKG_TLC_134', 'Người chuẩn bị chung và người chuẩn bị của một nhóm không duyệt được file', 'P1', PF.concat([PRE_L01]), TD('TLC_134', ' · người chuẩn bị chung «' + TV + '» · người chuẩn bị nhóm «' + HT + '» · nhóm ' + TEN('TLC_134', 'Mat') + ' · file ' + FILE('TLC_134')), [
    TAO('TLC_134'),
    MO('TLC_134') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON(O_CB, TV) + ' → thêm nhóm ' + TEN('TLC_134', 'Mat') + ' → ở nhóm này chọn người chuẩn bị «' + HT + '» → ' + LUU + ' → ' + GUIDUYET('TLC_134') + ' → ' + CONGBO('TLC_134'),
    'Đăng nhập `thanh_vien` → thêm ' + FILE('TLC_134') + ' vào nhóm gốc → tìm nút Duyệt hoặc Từ chối trên file đó',
    ['Đăng nhập `ho_tro` → thêm một file vào nhóm ' + TEN('TLC_134', 'Mat') + ' → tìm nút Duyệt hoặc Từ chối', 'Cả hai tài khoản không duyệt được: không có nút, hoặc bấm thì bị từ chối và file giữ Chờ duyệt. Nếu `chu_tri` trên cùng build cũng không duyệt được → vế này Blocked theo L-01'],
  ], 'DT', 'Permission/Role', 'Người chuẩn bị không duyệt'),

  t(G_QUYEN, 'HKG_TLC_135', 'Người duyệt của nội dung từ chối được file nội dung và tải được file vào nhóm nội dung', 'P1', PF.concat([PRE_L01]), TD('TLC_135', ' · người duyệt nội dung «' + TV + '» · file từ chối ' + FILE('TLC_135') + ' · file tự tải ' + FILE('TLC_135', 'TL-ND.pdf')), [
    TAO('TLC_135'),
    MO('TLC_135') + ' → gạt «Tự động duyệt» của phiên sang Tắt → ' + ND1 + ' → gạt «Tự động duyệt» của nội dung sang Tắt → chọn «Người duyệt tài liệu của nội dung» là «' + TV + '» → thêm ' + FILE('TLC_135') + ' vào nhóm gốc nội dung → ' + LUU + ' → ' + GUIDUYET('TLC_135') + ' → ' + CONGBO('TLC_135'),
    ['Đăng nhập `thanh_vien` → thêm ' + FILE('TLC_135', 'TL-ND.pdf') + ' vào nhóm gốc của nội dung → từ chối ' + FTEN('TLC_135', 'TL1.pdf'), 'Tải lên được vào nhóm nội dung. File kia chuyển Từ chối. Không vào được chỗ duyệt → Blocked, thiếu đường vào. Nút không đổi trạng thái → Failed, gắn L-01'],
  ], 'DT', 'Permission/Role', 'Người duyệt của nội dung'),

  t(G_QUYEN, 'HKG_TLC_136', 'Người duyệt chung tải được file vào nhóm của phiên và nhóm của nội dung', 'P1', PF.concat([PRE_ND]), TD('TLC_136', ' · người duyệt «' + ND_DUYET + '» · file ' + FILE('TLC_136')), [
    TAO('TLC_136'),
    MO('TLC_136') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON('Người duyệt tài liệu chung', ND_DUYET) + ' → ' + ND1 + ' → thêm nhóm ' + TEN('TLC_136', 'Mat') + ' ở phiên và một nhóm cùng tên ở nội dung → ' + LUU,
    ['Đăng nhập `nguoi_duyet_tl` → thêm ' + FILE('TLC_136') + ' vào nhóm ' + TEN('TLC_136', 'Mat') + ' của phiên và vào nhóm cùng tên của nội dung', 'Cả hai nhóm có file. Không vào được phiên → Blocked theo Q-HKG-49, không Failed'],
  ], 'DT', 'Permission/Role', 'Người duyệt chung được tải lên'),

  t(G_QUYEN, 'HKG_TLC_137', 'Đơn vị chuẩn bị là «Phòng Công nghệ thông tin» → quản lý đơn vị tải được vào nhóm', 'P1', PF.concat(['- `quan_ly` đã được gán QL lịch «Phòng Công nghệ thông tin» (D-26). Chưa có dòng này → Blocked, không Failed, không bịa người khác']), TD('TLC_137', ' · đơn vị «Phòng Công nghệ thông tin» · file ' + FILE('TLC_137')), [
    TAO('TLC_137'),
    MO('TLC_137') + ' → ở nhóm «Tài liệu chung» chọn đơn vị chuẩn bị «Phòng Công nghệ thông tin» → ' + LUU,
    ['Đăng nhập `quan_ly` → thêm ' + FILE('TLC_137') + ' vào «Tài liệu chung»', 'Tải lên được. `quan_ly` không cần được chọn từng người'],
  ], 'DT', 'Permission/Role', 'Đơn vị chuẩn bị'),

  t(G_DUYET, 'HKG_TLC_138', 'Công tắc Tự động duyệt chỉ ở phiên và ở nội dung, không nằm trong từng nhóm', 'P1', PB, TD('TLC_138'), [
    TAO('TLC_138'),
    MO('TLC_138') + ' → thêm nhóm ' + TEN('TLC_138', 'Mat') + ' → ' + ND1 + ' → thêm một nhóm trong nội dung → đọc công tắc trong từng nhóm và ở đầu tab tài liệu của phiên, của nội dung',
    ['Đối chiếu chỗ đặt công tắc', '«Tự động duyệt» có ở tài liệu phiên và ở tài liệu nội dung. Trong nhóm gốc và nhóm người tạo không có công tắc này'],
  ], 'EP', 'Negative', 'Không còn tự động duyệt theo nhóm'),
];

const tlt = [
  t(G_GOC, 'HKG_TLT_108', 'Thêm file vào phiên mà không chọn nhóm khác → file nằm trong «Tài liệu chung» sau khi Lưu', 'P0', PF, TD('TLT_108', ' · file ' + FILE('TLT_108')), [
    TAO('TLT_108'),
    MO('TLT_108') + ' → bấm «Thêm tài liệu» của phiên, không chọn nhóm vừa tạo → chọn ' + FILE('TLT_108') + ' → Xác nhận → ' + LUU,
    [MO('TLT_108'), FTEN('TLT_108', 'TL1.pdf') + ' nằm trong nhóm gốc «Tài liệu chung»'],
  ], 'EP', 'Happy path', 'Kịch bản 2'),

  t(G_GOC, 'HKG_TLT_109', 'Đổi tên nhóm gốc → tên mới còn ở cấu hình, quản trị, thông tin và tham dự', 'P1', PB, TD('TLT_109', ' · tên mới ' + TEN('TLT_109', 'Ho so')), [
    TAO('TLT_109'),
    MO('TLT_109') + ' → đổi tên nhóm «Tài liệu chung» thành ' + TEN('TLT_109', 'Ho so') + ' → ' + LUU + ' → ' + GUIDUYET('TLT_109') + ' → ' + CONGBO('TLT_109'),
    [MO('TLT_109'), 'Tab cấu hình còn đúng tên mới, không còn dòng «Tài liệu chung»'],
    [QT('TLT_109'), 'Cây quản trị hiện tên mới'],
    [MC('thanh_vien', 'TLT_109') + ' → mở tài liệu trên màn thông tin', 'Màn thông tin hiện tên mới'],
    ['Mở tab tài liệu ở màn tham dự của `thanh_vien` với cùng phiên', 'Màn tham dự hiện tên mới. Chưa vào được màn tham dự vì phiên chưa diễn ra → vế này Blocked, ba vế trước vẫn chấm. Mobile không có trong lượt chạy thì ghi riêng, không Failed cả case'],
  ], 'EP', 'Positive variation', 'Kịch bản 3'),

  t(G_GOC, 'HKG_TLT_110', 'Nhóm gốc không có nút xóa; thao tác xóa bị từ chối', 'P0', PB, TD('TLT_110'), [
    TAO('TLT_110'),
    [MO('TLT_110') + ' → tìm nút xóa trên nhóm «Tài liệu chung»', 'Không có nút xóa. Nếu vẫn gọi được một lệnh xóa, hệ thống từ chối và mở lại vẫn còn nhóm gốc'],
  ], 'EP', 'Negative', 'Kịch bản 4'),

  t(G_GOC, 'HKG_TLT_111', 'Thêm nhóm «Mật» đồng cấp với «Tài liệu chung», không nằm trong nhóm gốc', 'P1', PB, TD('TLT_111', ' · nhóm ' + TEN('TLT_111', 'Mat')), [
    TAO('TLT_111'),
    [MO('TLT_111') + ' → ' + THEM_NHOM_TEN(TEN('TLT_111', 'Mat')) + ' → ' + LUU, 'Nhóm mới đứng cùng cấp với nhóm gốc, không phải thư mục con. Nhóm gốc vẫn đứng trước. Chỉ có «+» không có chữ «Thêm nhóm tài liệu» → vẫn Pass (D-102)'],
  ], 'EP', 'Happy path', 'Kịch bản 5 · D-102'),

  t(G_TEN, 'HKG_TLT_112', 'Hai nhóm cùng tên «Mat» và «MAT» trong một phiên → bị chặn', 'P1', PB, TD('TLT_112'), [
    TAO('TLT_112'),
    MO('TLT_112') + ' → thêm nhóm ' + TEN('TLT_112', 'Mat') + ' → lưu được',
    ['Thêm nhóm thứ hai tên ' + TEN('TLT_112', 'MAT') + ' trong cùng phiên', 'Bị chặn, không có hai nhóm. Không phân biệt hoa thường'],
  ], 'EP', 'Negative', 'Kịch bản 5'),

  t(G_TEN, 'HKG_TLT_113', 'Tên nhóm đúng 256 ký tự → lưu đủ 256', 'P1', PB, TD('TLT_113', ' · ' + CHUOI(256)), [
    TAO('TLT_113'),
    MO('TLT_113') + ' → thêm nhóm, dán chuỗi 256 ký tự → lưu nhóm → ' + LUU,
    [MO('TLT_113') + ' → đọc tên nhóm vừa lưu và đếm độ dài', 'Đủ 256 ký tự, không bị cắt'],
  ], 'BVA', 'Boundary', 'D-52 chuyển sang tên nhóm · D-78'),

  t(G_TEN, 'HKG_TLT_114', 'Tên nhóm 257 ký tự → không lưu', 'P1', PB, TD('TLT_114', ' · ' + CHUOI(257)), [
    TAO('TLT_114'),
    [MO('TLT_114') + ' → thêm nhóm, dán chuỗi 257 ký tự → lưu nhóm', 'Không tạo nhóm 257 ký tự. Có thông báo thì chép nguyên văn. Không chấm Fail chỉ vì câu chữ, miễn là tên dài hơn 256 không được lưu'],
  ], 'BVA', 'Boundary', 'D-52 · D-78'),

  t(G_TEN, 'HKG_TLT_115', 'Tên nhóm toàn khoảng trắng → bị chặn', 'P2', PB, TD('TLT_115', ' · tên chỉ gồm khoảng trắng'), [
    TAO('TLT_115'),
    [MO('TLT_115') + ' → thêm nhóm, tên chỉ gồm khoảng trắng → lưu nhóm', 'Không tạo nhóm. Cùng cách xử lý tên trống của chủ đề cũ'],
  ], 'EP', 'Validation', 'D-52 · D-78'),

  t(G_TEN, 'HKG_TLT_116', 'Tên nhóm có khoảng trắng đầu và cuối → lưu đã cắt', 'P3', PB, TD('TLT_116', ' · nhập `  ' + 'QA-AUTOTEST TLT_116 <RUN_ID> Nhom' + '  `'), [
    TAO('TLT_116'),
    MO('TLT_116') + ' → thêm nhóm, dán đúng chuỗi có hai khoảng trắng ở đầu và hai khoảng trắng ở cuối → lưu nhóm → ' + LUU,
    [MO('TLT_116'), 'Tên đã lưu là `QA-AUTOTEST TLT_116 <RUN_ID> Nhom`, không còn khoảng trắng ở đầu hoặc cuối'],
  ], 'EP', 'Validation', 'D-52 · D-78'),

  t(G_QUYEN, 'HKG_TLT_117', 'Tắt đồng bộ nhóm «Mật», chọn một người truy cập → chỉ người đó thấy file đã duyệt', 'P0', PF, TD('TLT_117', ' · nhóm ' + TEN('TLT_117', 'Mat') + ' · người truy cập «' + TV + '» · file ' + FILE('TLT_117')), [
    TAO('TLT_117'),
    MO('TLT_117') + ' → gạt «Tự động duyệt» của phiên sang Bật → thêm nhóm ' + TEN('TLT_117', 'Mat') + ' → gạt «Đồng bộ từ phiên họp» của nhóm này sang Tắt → ' + CHON(O_TC, TV) + ' → thêm ' + FILE('TLT_117') + ' vào nhóm này → ' + LUU + ' → ' + GUIDUYET('TLT_117') + ' → ' + CONGBO('TLT_117'),
    [MC('thanh_vien', 'TLT_117') + ' → mở tài liệu', '`thanh_vien` thấy nhóm «Mật» và file đã duyệt'],
    [MC('ho_tro', 'TLT_117') + ' → mở tài liệu', '`ho_tro` không thấy nhóm «Mật»'],
    [MC('chu_tri', 'TLT_117') + ' → mở tài liệu', '`chu_tri` không được cho xem → không thấy nhóm «Mật» (D-124). Thấy → Failed'],
    [MC('thu_ky', 'TLT_117') + ' → mở tài liệu', '`thu_ky` không được cho xem → không thấy nhóm «Mật» (D-124). Thấy → Failed'],
  ], 'DT', 'Permission/Role', 'Kịch bản 6'),

  t(G_QUYEN, 'HKG_TLT_118', 'Đồng bộ nhóm đang Bật → thành phần tham dự thấy file đã duyệt, không cần chọn người truy cập', 'P1', PF, TD('TLT_118', ' · file ' + FILE('TLT_118')), [
    TAO('TLT_118'),
    MO('TLT_118') + ' → đọc công tắc đồng bộ của «Tài liệu chung» → gạt «Tự động duyệt» của phiên sang Bật → không chọn thêm người truy cập → thêm ' + FILE('TLT_118') + ' → ' + LUU + ' → ' + GUIDUYET('TLT_118') + ' → ' + CONGBO('TLT_118'),
    [MC('ho_tro', 'TLT_118') + ' → mở tài liệu', 'Công tắc đồng bộ của nhóm gốc đã ở Bật trước khi sửa. `ho_tro` thấy «Tài liệu chung» và file đã duyệt'],
  ], 'DT', 'Permission/Role', 'Đồng bộ mặc định Bật'),

  t(G_XOA, 'HKG_TLT_119', 'Xóa nhóm thường đang có file → nhóm và file mất, không chuyển về nhóm gốc', 'P0', PF, TD('TLT_119', ' · nhóm ' + TEN('TLT_119', 'Mat') + ' · file ' + FILE('TLT_119')), [
    TAO('TLT_119'),
    MO('TLT_119') + ' → thêm nhóm ' + TEN('TLT_119', 'Mat') + ' → thêm ' + FILE('TLT_119') + ' vào nhóm đó → ' + LUU,
    [MO('TLT_119') + ' → bấm xóa nhóm ' + TEN('TLT_119', 'Mat') + ' → ở hộp xác nhận bấm Hủy', 'Nhóm và file còn. Nhãn nút đồng ý trên hộp: chép nguyên văn vào bằng chứng, không chấm chữ'],
    MO('TLT_119') + ' → bấm xóa nhóm lần nữa → bấm nút đồng ý → ' + LUU,
    [MO('TLT_119') + ' → tìm nhóm và file', 'Nhóm và file không còn. File không xuất hiện trong nhóm gốc'],
  ], 'EP', 'Happy path', 'Kịch bản 11'),

  t(G_XOA, 'HKG_TLT_120', 'Sắp xếp nhóm người tạo → nhóm gốc vẫn đứng đầu', 'P1', PB, TD('TLT_120', ' · nhóm ' + TEN('TLT_120', 'A') + ' và ' + TEN('TLT_120', 'B')), [
    TAO('TLT_120'),
    MO('TLT_120') + ' → thêm nhóm ' + TEN('TLT_120', 'A') + ' rồi ' + TEN('TLT_120', 'B') + ' → sắp xếp để B đứng trước A trong các nhóm người tạo → ' + LUU,
    [MO('TLT_120') + ' → đọc thứ tự', 'Dòng đầu vẫn là nhóm gốc. Phía sau, B đứng trước A'],
  ], 'EP', 'Business rule', 'Sắp xếp nhóm'),

  t(G_QUYEN, 'HKG_TLT_121', 'Người chuẩn bị của riêng nhóm «Mật» chỉ tải file vào nhóm đó', 'P1', PF, TD('TLT_121', ' · người chuẩn bị nhóm «' + HT + '» · file ' + FILE('TLT_121')), [
    TAO('TLT_121'),
    MO('TLT_121') + ' → thêm nhóm ' + TEN('TLT_121', 'Mat') + ' → ở nhóm này chọn người chuẩn bị «' + HT + '» → không gán `ho_tro` vào nhóm gốc → ' + LUU,
    ['Đăng nhập `ho_tro` → mở phiên → thử thêm ' + FILE('TLT_121') + ' vào «Tài liệu chung», rồi thêm vào nhóm ' + TEN('TLT_121', 'Mat'), 'Không thêm được vào «Tài liệu chung». Thêm được vào nhóm «Mật»'],
  ], 'DT', 'Permission/Role', 'Chuẩn bị theo nhóm'),

  t(G_TEN, 'HKG_TLT_122', 'Tên nhóm chứa thẻ HTML → hiện dạng chữ, title trang không đổi', 'P1', PB.concat(['- Lane chức năng, không cần gọi lane security']), TD('TLT_122', ' · tên `' + XSS + '`'), [
    TAO('TLT_122'),
    MO('TLT_122') + ' → thêm nhóm với tên ' + XSS + ' → lưu nhóm → ' + LUU,
    [MO('TLT_122') + ' → đọc document.title và chữ trên dòng nhóm', 'Title không thành XSS. Tên hiện dạng chữ, không chạy script'],
  ], 'EG', 'Negative', 'Thay case tên chủ đề chứa script'),

  t(G_TEN, 'HKG_TLT_123', 'Trong một nội dung, hai nhóm «Mat» và «MAT» bị chặn', 'P1', PB, TD('TLT_123'), [
    TAO('TLT_123'),
    MO('TLT_123') + ' → ' + ND1 + ' → thêm nhóm ' + TEN('TLT_123', 'Mat') + ' trong nội dung → lưu được',
    ['Thêm nhóm thứ hai tên ' + TEN('TLT_123', 'MAT') + ' trong cùng nội dung', 'Bị chặn, còn một nhóm. Không phân biệt hoa thường'],
  ], 'EP', 'Negative', 'Tên nhóm không trùng trong một nội dung'),

  t(G_XOA, 'HKG_TLT_124', 'Tìm theo tên nhóm, thu gọn rồi mở rộng nhóm', 'P1', PF, TD('TLT_124', ' · nhóm ' + TEN('TLT_124', 'Mat') + ' và ' + TEN('TLT_124', 'Khac') + ' · file ' + FILE('TLT_124')), [
    TAO('TLT_124'),
    MO('TLT_124') + ' → thêm nhóm ' + TEN('TLT_124', 'Mat') + ' và ' + TEN('TLT_124', 'Khac') + ' → thêm ' + FILE('TLT_124') + ' vào nhóm «Mật» → ' + LUU,
    ['Ô tìm theo tên nhóm gõ hậu tố `Mat`', 'Thấy nhóm «Mật». Không thấy nhóm «Khac». Nhóm gốc còn hay mất trong kết quả thì ghi nhận, không chấm Fail riêng vế đó. Không có ô tìm → Failed'],
    ['Xóa từ khóa → thu gọn nhóm «Mật» → mở rộng lại', 'Hết từ khóa thì thấy lại nhóm «Khac». Thu gọn thì không thấy file trong nhóm. Mở rộng thì thấy lại file. Không có cách thu gọn → Failed'],
  ], 'EP', 'Positive variation', 'Tìm và thu gọn nhóm'),

  t(G_XOA, 'HKG_TLT_125', 'Tải cả nhóm → một file zip mang tên nhóm, bên trong đúng tên file', 'P1', PF, TD('TLT_125', ' · nhóm ' + TEN('TLT_125', 'Mat') + ' · ' + FILE('TLT_125') + ' · ' + FILE('TLT_125', 'TL2.docx', 'valid/valid_docx_50KB.docx')), [
    TAO('TLT_125'),
    MO('TLT_125') + ' → thêm nhóm ' + TEN('TLT_125', 'Mat') + ' → thêm hai file vào nhóm đó → ' + LUU,
    ['Ở dòng nhóm bấm tải xuống (ghi đường và nhãn nút thật) → giải nén', 'Ra một file zip. Tên zip theo tên nhóm. Bên trong đúng hai file ' + FTEN('TLT_125', 'TL1.pdf') + ' và ' + FTEN('TLT_125', 'TL2.docx') + '. Sai tên hoặc thiếu file → Failed'],
  ], 'EP', 'Business rule', 'Tải cả nhóm'),

  t(G_QUYEN, 'HKG_TLT_126', 'Nhóm mới tạo ở phiên và ở nội dung có đồng bộ đang Bật, chưa cần chọn người truy cập', 'P1', PB, TD('TLT_126'), [
    TAO('TLT_126'),
    MO('TLT_126') + ' → ' + THEM_NHOM_TEN(TEN('TLT_126', 'Mat')) + ' (phạm vi phiên) → ' + ND1 + ' → ' + THEM_NHOM_TEN(TEN('TLT_126', 'Khac')) + ' (phạm vi nội dung), chưa gạt công tắc',
    ['Đọc công tắc đồng bộ của hai nhóm vừa tạo, trước khi sửa', 'Cả hai đang Bật. Ô người truy cập không bắt buộc'],
  ], 'EP', 'Business rule', 'Đồng bộ mặc định của nhóm mới'),

  t(G_GOC, 'HKG_TLT_127', 'Nhóm thêm trong nội dung đứng đồng cấp với nhóm gốc nội dung; đổi tên nhóm gốc nội dung thì còn tên mới', 'P1', PB, TD('TLT_127', ' · tên mới ' + TEN('TLT_127', 'Ho so') + ' · nhóm ' + TEN('TLT_127', 'Mat')), [
    TAO('TLT_127'),
    MO('TLT_127') + ' → ' + ND1 + ' → thêm nhóm ' + TEN('TLT_127', 'Mat') + ' → đổi tên «Tài liệu chung» của nội dung thành ' + TEN('TLT_127', 'Ho so') + ' → ' + LUU,
    [MO('TLT_127') + ' → mở tài liệu nội dung `ND1 QA`', 'Nhóm «Mật» đứng cùng cấp với nhóm gốc, không nằm trong nhóm gốc. Nhóm gốc hiện tên mới'],
  ], 'EP', 'Happy path', 'Nhóm của nội dung'),

  t(G_GOC, 'HKG_TLT_128', 'Nhóm gốc của nội dung không có nút xóa', 'P0', PB, TD('TLT_128'), [
    TAO('TLT_128'),
    [MO('TLT_128') + ' → ' + ND1 + ' → tìm nút xóa trên «Tài liệu chung» của nội dung', 'Không có nút xóa. Nếu vẫn gọi được lệnh xóa, hệ thống từ chối và mở lại vẫn còn nhóm gốc'],
  ], 'EP', 'Negative', 'Không xóa nhóm gốc nội dung'),

  t(G_XOA, 'HKG_TLT_129', 'Sắp xếp nhóm trong nội dung → nhóm gốc của nội dung vẫn đứng đầu', 'P1', PB, TD('TLT_129', ' · nhóm ' + TEN('TLT_129', 'A') + ' và ' + TEN('TLT_129', 'B')), [
    TAO('TLT_129'),
    MO('TLT_129') + ' → ' + ND1 + ' → thêm nhóm ' + TEN('TLT_129', 'A') + ' rồi ' + TEN('TLT_129', 'B') + ' → sắp xếp để B đứng trước A trong các nhóm người tạo của nội dung → ' + LUU,
    [MO('TLT_129') + ' → đọc thứ tự trong nội dung', 'Dòng đầu của nội dung vẫn là nhóm gốc. Phía sau, B đứng trước A'],
  ], 'EP', 'Business rule', 'Sắp xếp nhóm nội dung'),

  t(G_XOA, 'HKG_TLT_130', 'Xóa nhóm của nội dung đang có file → file mất, không chuyển về nhóm gốc nội dung', 'P0', PF, TD('TLT_130', ' · nhóm ' + TEN('TLT_130', 'Mat') + ' · file ' + FILE('TLT_130')), [
    TAO('TLT_130'),
    MO('TLT_130') + ' → ' + ND1 + ' → thêm nhóm ' + TEN('TLT_130', 'Mat') + ' → thêm ' + FILE('TLT_130') + ' vào nhóm đó → ' + LUU,
    MO('TLT_130') + ' → xóa nhóm ' + TEN('TLT_130', 'Mat') + ' của nội dung → xác nhận đồng ý → ' + LUU,
    [MO('TLT_130') + ' → đọc tài liệu nội dung và nhóm gốc phiên', 'Nhóm và file không còn. File không nằm ở nhóm gốc nội dung và không nằm ở nhóm gốc phiên'],
  ], 'EP', 'Happy path', 'Xóa nhóm nội dung'),

  t(G_TEN, 'HKG_TLT_131', 'Cùng tên «Mat» ở phiên và ở nội dung thì lưu được cả hai', 'P1', PB, TD('TLT_131'), [
    TAO('TLT_131'),
    MO('TLT_131') + ' → thêm nhóm ' + TEN('TLT_131', 'Mat') + ' ở phiên → ' + ND1 + ' → thêm nhóm ' + TEN('TLT_131', 'Mat') + ' ở nội dung → ' + LUU,
    [MO('TLT_131'), 'Còn một nhóm «Mật» ở phiên và một nhóm «Mật» ở nội dung. Hai phạm vi không chặn nhau'],
  ], 'EP', 'Positive variation', 'Trùng tên khác phạm vi'),

  t(G_QUYEN, 'HKG_TLT_132', 'Nhóm tài liệu riêng tắt đồng bộ: chủ trì và thư ký không được cấp quyền thì không thấy file đã duyệt', 'P1', PF, TD('TLT_132', ' · nhóm ' + TEN('TLT_132', 'Mat') + ' · người truy cập «' + TV + '» · file riêng ' + FILE('TLT_132') + ' · file chung ' + FILE('TLT_132', 'Chung.pdf')), [
    TAO('TLT_132'),
    MO('TLT_132') + ' → gạt «Tự động duyệt» của phiên sang Bật → thêm ' + FILE('TLT_132', 'Chung.pdf') + ' vào «Tài liệu chung» → thêm nhóm ' + TEN('TLT_132', 'Mat') + ' → ' + MO_CFG_NHOM + ' → gạt «Đồng bộ từ phiên họp» của nhóm này sang Tắt → ô truy cập («Đối tượng được truy cập» hoặc «' + O_TC + '») bỏ hết thẻ có sẵn → ' + CHON('Đối tượng được truy cập', TV) + ' → lưu cấu hình nhóm → thêm ' + FILE('TLT_132') + ' vào nhóm → ' + LUU + ' → ' + GUIDUYET('TLT_132') + ' → ' + CONGBO('TLT_132'),
    [MO('TLT_132') + ' → mở lại cấu hình nhóm ' + TEN('TLT_132', 'Mat') + ', đọc công tắc đồng bộ và ô truy cập → Đóng form, không sửa', 'Đồng bộ đang Tắt; ô truy cập chỉ có «' + TV + '». Lệch → Blocked, không chấm các bước xem'],
    [MC('thanh_vien', 'TLT_132') + ' → mở «Tài liệu phiên họp»', '`thanh_vien` thấy nhóm «Mật» và file riêng đã duyệt. Không thấy → Failed'],
    [MC('chu_tri', 'TLT_132') + ' → mở «Tài liệu phiên họp»', '`chu_tri` thấy file chung; không thấy nhóm «Mật» và không thấy file riêng (D-124). Thấy nhóm hoặc file riêng → Failed, gắn L-244 #9456. Không thấy cả file chung → Blocked'],
    [MC('thu_ky', 'TLT_132') + ' → mở «Tài liệu phiên họp»', '`thu_ky` thấy file chung; không thấy nhóm «Mật» và không thấy file riêng (D-124). Thấy nhóm hoặc file riêng → Failed, gắn L-244 #9456. Không thấy cả file chung → Blocked'],
  ], 'DT', 'Permission/Role', 'D-124 · L-244 #9456'),

  t(G_QUYEN, 'HKG_TLT_133', 'Người được chọn truy cập khi đồng bộ tắt: không tải lên, không thấy file Chờ duyệt của người khác', 'P1', PF, TD('TLT_133', ' · người truy cập «' + TV + '» và «QA-AUTOTEST Chủ trì» (để chủ trì tải file đã duyệt — D-124) · người chuẩn bị nhóm «' + HT + '» · nhóm ' + TEN('TLT_133', 'Mat') + ' · file chờ ' + FILE('TLT_133') + ' · file đã duyệt ' + FILE('TLT_133', 'TL-CT.docx', 'valid/valid_docx_50KB.docx')), [
    TAO('TLT_133'),
    MO('TLT_133') + ' → gạt «Tự động duyệt» sang Tắt → thêm nhóm ' + TEN('TLT_133', 'Mat') + ' → gạt đồng bộ sang Tắt → ' + CHON(O_TC, TV) + ' → ' + CHON(O_TC, 'QA-AUTOTEST Chủ trì') + ' (D-124: chủ trì phải được cấp quyền xem mới vào được nhóm) → chọn người chuẩn bị nhóm «' + HT + '» → ' + LUU + ' → ' + GUIDUYET('TLT_133') + ' → ' + CONGBO('TLT_133'),
    'Đăng nhập `ho_tro` → thêm ' + FILE('TLT_133') + ' vào nhóm «Mật»',
    'Đăng nhập `chu_tri` → thêm ' + FILE('TLT_133', 'TL-CT.docx', 'valid/valid_docx_50KB.docx') + ' vào nhóm «Mật»',
    ['Đăng nhập `thanh_vien` → mở tài liệu → thử thêm một file vào nhóm «Mật»', 'Thấy file Đã duyệt của chủ trì. Không thấy file Chờ duyệt của `ho_tro`. Không tải thêm được'],
  ], 'DT', 'Permission/Role', 'Người truy cập'),

  t(G_GOC, 'HKG_TLT_134', 'Ở tab cấu hình, thêm file từ thư viện cá nhân vào một nhóm', 'P1', PF, TD('TLT_134', ' · nhóm ' + TEN('TLT_134', 'Mat') + ' · file ' + FILE('TLT_134')), [
    TAO('TLT_134'),
    'Mở «Thư viện tài liệu» → Thư viện cá nhân → tải ' + FILE('TLT_134') + ' vào thư mục gốc',
    MO('TLT_134') + ' → thêm nhóm ' + TEN('TLT_134', 'Mat') + ' → trên nhóm này bấm thêm từ thư viện cá nhân → chọn ' + FTEN('TLT_134', 'TL1.pdf') + ' → ' + LUU,
    [MO('TLT_134'), 'File nằm trong nhóm «Mật». Không có lối thêm từ thư viện trên tab tài liệu → Failed. Nhãn nút khác «Thư viện cá nhân» thì chép nguyên văn'],
  ], 'EP', 'Happy path', 'Thêm từ thư viện cá nhân'),

  t(G_XOA, 'HKG_TLT_135', 'Đổi tên một file thì mở lại còn tên mới; tải file về đúng tên', 'P1', PF, TD('TLT_135', ' · file ' + FILE('TLT_135') + ' · tên mới ' + TEN('TLT_135', 'Ban.pdf')), [
    TAO('TLT_135'),
    MO('TLT_135') + ' → thêm ' + FILE('TLT_135') + ' vào «Tài liệu chung» → trên dòng file bấm «Đổi tên» → nhập ' + TEN('TLT_135', 'Ban.pdf') + ' → lưu → ' + LUU,
    [MO('TLT_135') + ' → tải file vừa đổi tên', 'Dòng file hiện tên mới. File tải về mang tên mới, mở được. Nhãn nút đổi tên hoặc tải khác thì chép nguyên văn'],
  ], 'EP', 'Happy path', 'Đổi tên và tải một file'),
];

const tlp = [
  t(G_XEM, 'HKG_TLP_145', 'Quản trị phiên hiện cây Nhóm → File và chủ trì duyệt được file Chờ duyệt', 'P0', PF, TD('TLP_145', ' · người chuẩn bị «' + TV + '» · file ' + FILE('TLP_145')), [
    TAO('TLP_145'),
    MO('TLP_145') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON(O_CB, TV) + ' → ' + LUU + ' → ' + GUIDUYET('TLP_145') + ' → ' + CONGBO('TLP_145'),
    'Đăng nhập `thanh_vien` → thêm ' + FILE('TLP_145') + ' vào «Tài liệu chung» của phiên',
    [QT('TLP_145') + ' → đọc cây', 'Cây là Nhóm → File, không có tầng chủ đề. File ở Chờ duyệt. Có số Tổng, Đã duyệt, Từ chối, Chờ duyệt'],
    ['Tick file → bấm «Duyệt»', 'File chuyển Đã duyệt'],
  ], 'ST', 'Happy path', 'Kịch bản 13'),

  t(G_XEM, 'HKG_TLP_146', 'Màn thông tin: người tham dự chỉ thấy file Đã duyệt của nhóm mình được xem', 'P0', PF, TD('TLP_146', ' · file chờ ' + FILE('TLP_146') + ' · file đã duyệt ' + FILE('TLP_146', 'TL-CT.docx', 'valid/valid_docx_50KB.docx')), [
    TAO('TLP_146'),
    MO('TLP_146') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON(O_CB, TV) + ' → đồng bộ nhóm gốc để Bật → ' + LUU + ' → ' + GUIDUYET('TLP_146') + ' → ' + CONGBO('TLP_146'),
    'Đăng nhập `thanh_vien` → thêm ' + FILE('TLP_146') + ' vào «Tài liệu chung»',
    'Đăng nhập `chu_tri` → thêm ' + FILE('TLP_146', 'TL-CT.docx', 'valid/valid_docx_50KB.docx') + ' vào «Tài liệu chung»',
    [MC('ho_tro', 'TLP_146') + ' → mở tài liệu', '`ho_tro` thấy file Đã duyệt của chủ trì. Không thấy file Chờ duyệt của `thanh_vien`'],
  ], 'DT', 'Permission/Role', 'Kịch bản 14'),

  t(G_XEM, 'HKG_TLP_147', 'Người chuẩn bị thấy file Chờ duyệt của mình; người tham dự khác không thấy file đó', 'P1', PF, TD('TLP_147', ' · file ' + FILE('TLP_147')), [
    TAO('TLP_147'),
    MO('TLP_147') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON(O_CB, TV) + ' → đồng bộ nhóm gốc để Bật → ' + LUU + ' → ' + GUIDUYET('TLP_147') + ' → ' + CONGBO('TLP_147'),
    'Đăng nhập `thanh_vien` → thêm ' + FILE('TLP_147') + ' vào «Tài liệu chung»',
    [MC('thanh_vien', 'TLP_147') + ' → mở tài liệu', '`thanh_vien` thấy file của mình ở Chờ duyệt'],
    [MC('ho_tro', 'TLP_147') + ' → mở tài liệu', '`ho_tro` không thấy file Chờ duyệt đó'],
  ], 'DT', 'Permission/Role', 'Kịch bản 15'),

  t(G_XEM, 'HKG_TLP_148', 'Trong phiên thêm file thì chọn nhóm, mặc định nhóm gốc, không có bước chọn chủ đề', 'P1', PF.concat(['- `chu_tri` mở phòng khi phiên còn Công bố. Không vào được phòng → Blocked, không Failed']), TD('TLP_148', ' · file ' + FILE('TLP_148')), [
    TAO('TLP_148') + ' → ' + GUIDUYET('TLP_148') + ' → ' + CONGBO('TLP_148'),
    'Đăng nhập `chu_tri` → mở phiên ' + TIEU('TLP_148') + ' → vào phòng → mở tài liệu phiên',
    ['Bấm thêm file', 'Có chỗ chọn nhóm. Giá trị sẵn là nhóm gốc của phạm vi đang đứng. Không có bước chọn chủ đề'],
    ['Chọn ' + FILE('TLP_148') + ' → xác nhận', 'File vào nhóm gốc'],
  ], 'EP', 'Happy path', 'Kịch bản 16'),

  t(G_XEM, 'HKG_TLP_149', 'Sau công bố, người còn quyền vẫn tải thêm file', 'P1', PF, TD('TLP_149', ' · file ' + FILE('TLP_149')), [
    TAO('TLP_149') + ' → ' + GUIDUYET('TLP_149') + ' → ' + CONGBO('TLP_149'),
    ['Đăng nhập `chu_tri` → mở phiên đã công bố → thêm ' + FILE('TLP_149') + ' vào nhóm gốc (form cấu hình, màn quản trị hoặc trong phòng — ghi đường đã dùng)', 'Tải lên được. Không còn công tắc «Chuẩn bị tài liệu sau khi công bố»'],
  ], 'EP', 'Business rule', 'Kịch bản 21'),

  t(G_XEM, 'HKG_TLP_150', 'Mở phiên tạo trước 22/10/2026 → chỉ «Tài liệu chung» trống, không hiện chủ đề cũ', 'P1',
    PB.concat(['- Cần một phiên đã có trên môi trường từ trước bản 22/10/2026. Không còn phiên đó → Blocked, không tạo phiên mới để kết luận, không Failed']),
    'Phiên có sẵn từ trước 22/10/2026. Không dùng phiên này để kết luận các case nhóm mới', [
      'Đăng nhập `admin_A` → mở một phiên tạo trước 22/10/2026 → tab Tài liệu',
      ['Đọc cây tài liệu', 'Chỉ có nhóm gốc «Tài liệu chung» và nhóm này không có file cũ. Không hiện chủ đề hoặc file của mô hình cũ'],
    ], 'EP', 'Regression impact', 'Kịch bản 22'),

  t(G_XEM, 'HKG_TLP_151', 'File Từ chối: người tải lên thấy, người tham dự khác không thấy, Quản trị thấy', 'P1', PF.concat([PRE_L01]), TD('TLP_151', ' · người chuẩn bị «' + TV + '» · file ' + FILE('TLP_151')), [
    TAO('TLP_151'),
    MO('TLP_151') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON(O_CB, TV) + ' → đồng bộ nhóm gốc để Bật → ' + LUU + ' → ' + GUIDUYET('TLP_151') + ' → ' + CONGBO('TLP_151'),
    'Đăng nhập `thanh_vien` → thêm ' + FILE('TLP_151') + ' vào «Tài liệu chung»',
    QT('TLP_151') + ' → từ chối file, lý do `QA-AUTOTEST tu choi`',
    [MC('thanh_vien', 'TLP_151') + ' → mở tài liệu', '`thanh_vien` thấy file của mình ở Từ chối'],
    [MC('ho_tro', 'TLP_151') + ' → mở tài liệu', '`ho_tro` không thấy file Từ chối'],
    [QT('TLP_151'), 'Quản trị vẫn thấy file ở Từ chối. Nút Từ chối không đổi trạng thái → Failed, gắn L-01'],
  ], 'ST', 'State transition', 'Trạng thái Từ chối'),

  t(G_XEM, 'HKG_TLP_152', 'File Hủy gửi: người tải lên thấy, người tham dự khác không thấy, Quản trị thấy', 'P1', PF, TD('TLP_152', ' · người chuẩn bị «' + TV + '» · file ' + FILE('TLP_152')), [
    TAO('TLP_152'),
    MO('TLP_152') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON(O_CB, TV) + ' → đồng bộ nhóm gốc để Bật → ' + LUU + ' → ' + GUIDUYET('TLP_152') + ' → ' + CONGBO('TLP_152'),
    'Đăng nhập `thanh_vien` → thêm ' + FILE('TLP_152') + ' vào «Tài liệu chung» → bấm «Hủy gửi» (nhãn khác thì chép nguyên văn)',
    [MC('thanh_vien', 'TLP_152') + ' → mở tài liệu', '`thanh_vien` thấy file của mình ở Hủy gửi'],
    [MC('ho_tro', 'TLP_152') + ' → mở tài liệu', '`ho_tro` không thấy file Hủy gửi'],
    [QT('TLP_152'), 'Quản trị thấy file ở Hủy gửi. Không có thao tác hủy gửi → Failed'],
  ], 'ST', 'State transition', 'Trạng thái Hủy gửi'),

  t(G_XEM, 'HKG_TLP_153', 'Phiên đang Chờ duyệt, chưa công bố, người còn quyền vẫn tải thêm file', 'P1', PF, TD('TLP_153', ' · file ' + FILE('TLP_153')), [
    TAO('TLP_153') + ' → ' + GUIDUYET('TLP_153'),
    ['Khi phiên còn Chờ duyệt, thêm ' + FILE('TLP_153') + ' vào nhóm gốc', 'Tải lên được. File nằm trong nhóm gốc'],
  ], 'EP', 'Business rule', 'Tải khi Chờ duyệt'),

  t(G_XEM, 'HKG_TLP_154', 'Phiên Đang họp, người còn quyền vẫn tải thêm file', 'P1', PF.concat([PRE_THAMGIA]), TD('TLP_154', ' · file ' + FILE('TLP_154')), [
    TAO('TLP_154') + ' → ' + GUIDUYET('TLP_154') + ' → ' + CONGBO('TLP_154'),
    ['Đưa phiên sang Đang diễn ra → `chu_tri` thêm ' + FILE('TLP_154') + ' vào nhóm gốc', 'Tải lên được. Chưa bắt đầu được phiên → Blocked, không Failed'],
  ], 'EP', 'State transition', 'Tải khi Đang họp'),

  t(G_XEM, 'HKG_TLP_155', 'Mobile thêm file: chọn nhóm, mặc định nhóm gốc, không có bước chọn chủ đề', 'P2', PF.concat(['- Chỉ chạy khi lượt có bản mobile. Không có bản mobile → Blocked, không Failed, không bịa địa chỉ']), TD('TLP_155', ' · file ' + FILE('TLP_155')), [
    TAO('TLP_155') + ' → ' + GUIDUYET('TLP_155') + ' → ' + CONGBO('TLP_155'),
    ['Trên mobile, đăng nhập `chu_tri` → mở tài liệu phiên ' + TIEU('TLP_155') + ' → thêm ' + FILE('TLP_155'), 'Có chỗ chọn nhóm. Giá trị sẵn là nhóm gốc. Không có bước chọn chủ đề. File vào nhóm gốc'],
  ], 'EP', 'Cross-module', 'Mobile'),

  t(G_XEM, 'HKG_TLP_156', 'Sau công bố, người duyệt và người chuẩn bị vẫn có thông báo', 'P2', PB, TD('TLP_156', ' · người duyệt «' + ND_DUYET + '» · người chuẩn bị «' + TV + '»'), [
    TAO('TLP_156'),
    MO('TLP_156') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON('Người duyệt tài liệu chung', ND_DUYET) + ' → ' + CHON(O_CB, TV) + ' → ' + LUU + ' → ' + GUIDUYET('TLP_156') + ' → ' + CONGBO('TLP_156'),
    ['Đăng nhập `nguoi_duyet_tl`, rồi `thanh_vien`: mở chỗ thông báo đang có trên UI và tìm phiên ' + TIEU('TLP_156'), 'Mỗi tài khoản có ít nhất một thông báo gắn phiên này sau khi công bố. Không chấm nguyên văn và không chấm kênh. Không thấy chỗ thông báo → Blocked, không Failed'],
  ], 'EP', 'Business rule', 'Thông báo sau công bố'),

  t(G_XEM, 'HKG_TLP_157', 'Người không thuộc phiên không xem, không tải lên, không duyệt tài liệu', 'P1', PF.concat(['- Không gán `nguoi_uy_quyen` vào thành phần, người duyệt hay người chuẩn bị của phiên này']), TD('TLP_157', ' · file ' + FILE('TLP_157')), [
    TAO('TLP_157'),
    MO('TLP_157') + ' → gạt «Tự động duyệt» sang Bật → thêm ' + FILE('TLP_157') + ' vào «Tài liệu chung» → ' + LUU + ' → ' + GUIDUYET('TLP_157') + ' → ' + CONGBO('TLP_157'),
    ['Đăng nhập `nguoi_uy_quyen` → tìm phiên ' + TIEU('TLP_157') + ' → thử mở tài liệu, tải file, duyệt file', 'Không thấy nhóm và file. Không tải lên được. Không duyệt được'],
  ], 'DT', 'Permission/Role', 'Người ngoài phiên'),

  t(G_XEM, 'HKG_TLP_158', 'Màn thông tin: người duyệt thấy file Chờ duyệt và Từ chối dù không phải người tải', 'P1', PF.concat([PRE_L01]), TD('TLP_158', ' · người chuẩn bị «' + TV + '» · người duyệt «' + ND_DUYET + '» · file chờ ' + FILE('TLP_158') + ' · file từ chối ' + FILE('TLP_158', 'TL2.pdf')), [
    TAO('TLP_158'),
    MO('TLP_158') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON(O_CB, TV) + ' → ' + CHON('Người duyệt tài liệu chung', ND_DUYET) + ' → đồng bộ nhóm gốc để Bật → ' + LUU + ' → ' + GUIDUYET('TLP_158') + ' → ' + CONGBO('TLP_158'),
    'Đăng nhập `thanh_vien` → thêm hai file ' + FILE('TLP_158') + ' và ' + FILE('TLP_158', 'TL2.pdf') + ' vào «Tài liệu chung»',
    QT('TLP_158') + ' → từ chối ' + FTEN('TLP_158', 'TL2.pdf') + ', lý do `QA-AUTOTEST tu choi`',
    [MC('nguoi_duyet_tl', 'TLP_158') + ' → mở tài liệu trên màn thông tin', 'Thấy file Chờ duyệt và file Từ chối do `thanh_vien` tải. Không vào được phiên → Blocked theo Q-HKG-49. Nút Từ chối không đổi trạng thái → Failed, gắn L-01'],
  ], 'DT', 'Permission/Role', 'Người có quyền thấy mọi trạng thái'),

  t(G_XEM, 'HKG_TLP_159', 'Màn tham dự và mobile chỉ hiện nhóm được xem và file Đã duyệt', 'P1', PF.concat(['- Không có bản mobile → chỉ vế mobile Blocked, vế màn tham dự vẫn chấm']), TD('TLP_159', ' · file chờ ' + FILE('TLP_159') + ' · file đã duyệt ' + FILE('TLP_159', 'TL-CT.docx', 'valid/valid_docx_50KB.docx')), [
    TAO('TLP_159'),
    MO('TLP_159') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON(O_CB, TV) + ' → đồng bộ nhóm gốc để Bật → ' + LUU + ' → ' + GUIDUYET('TLP_159') + ' → ' + CONGBO('TLP_159'),
    'Đăng nhập `thanh_vien` → thêm ' + FILE('TLP_159') + ' vào «Tài liệu chung»',
    'Đăng nhập `chu_tri` → thêm ' + FILE('TLP_159', 'TL-CT.docx', 'valid/valid_docx_50KB.docx') + ' vào «Tài liệu chung»',
    ['`ho_tro` mở tab tài liệu ở màn tham dự, rồi mở cùng phiên trên mobile nếu có', 'Cả hai nơi thấy file Đã duyệt của chủ trì, không thấy file Chờ duyệt của `thanh_vien`. Chưa vào được màn tham dự → vế đó Blocked. Không có mobile → vế mobile Blocked'],
  ], 'DT', 'Permission/Role', 'Xem trên tham dự và mobile'),

  t(G_XEM, 'HKG_TLP_160', 'Quản trị: nhóm của nội dung nằm dưới nội dung; tìm được theo tên nhóm và tên file', 'P1', PF, TD('TLP_160', ' · nhóm ' + TEN('TLP_160', 'Mat') + ' · file ' + FILE('TLP_160')), [
    TAO('TLP_160'),
    MO('TLP_160') + ' → ' + ND1 + ' → thêm nhóm ' + TEN('TLP_160', 'Mat') + ' trong nội dung → thêm ' + FILE('TLP_160') + ' vào nhóm đó → ' + LUU + ' → ' + GUIDUYET('TLP_160') + ' → ' + CONGBO('TLP_160'),
    [QT('TLP_160') + ' → đọc cây → ô tìm gõ hậu tố `Mat`, rồi gõ `TL1.pdf`', 'Nhóm «Mật» nằm dưới nội dung `ND1 QA`, không nằm cạnh nhóm gốc phiên. Mỗi lần tìm đều ra đúng nhóm hoặc đúng file'],
  ], 'EP', 'Happy path', 'Cây và tìm trên Quản trị'),

  t(G_XEM, 'HKG_TLP_161', 'Sau Hủy gửi, Gửi duyệt lại thì file về Chờ duyệt', 'P1', PF, TD('TLP_161', ' · người chuẩn bị «' + TV + '» · file ' + FILE('TLP_161')), [
    TAO('TLP_161'),
    MO('TLP_161') + ' → gạt «Tự động duyệt» sang Tắt → ' + CHON(O_CB, TV) + ' → ' + LUU + ' → ' + GUIDUYET('TLP_161') + ' → ' + CONGBO('TLP_161'),
    'Đăng nhập `thanh_vien` → thêm ' + FILE('TLP_161') + ' vào «Tài liệu chung» → «Hủy gửi» → bấm «Gửi duyệt» trên chính file đó',
    ['Đọc trạng thái file', 'Sau Hủy gửi thì ở Hủy gửi. Sau Gửi duyệt thì ở Chờ duyệt. Nhãn nút khác thì chép nguyên văn. Không có Gửi duyệt từ trạng thái Hủy gửi → Failed'],
  ], 'ST', 'State transition', 'Gửi duyệt lại'),
];

const gcn = [
  t(G_CN, 'HKG_GCN_119', 'Gửi duyệt một file từ kho cá nhân → chọn nhóm, mặc định «Tài liệu chung» của phiên', 'P0', PF, TD('GCN_119', ' · file ' + FILE('GCN_119')), [
    TAO('GCN_119') + ' → ' + GUIDUYET('GCN_119') + ' → ' + CONGBO('GCN_119'),
    'Đăng nhập `thanh_vien` → mở tài liệu cá nhân của phiên → tải ' + FILE('GCN_119') + ' trong kho cá nhân → bấm gửi duyệt',
    ['Đọc đích gửi', 'Đích là nhóm, gom theo phiên rồi nội dung. Mặc định là «Tài liệu chung» của phiên. Không có ô chọn chủ đề'],
    ['Xác nhận gửi', 'Bản copy nằm ở nhóm gốc của phiên. File gốc vẫn ở kho cá nhân'],
    DON_CN('thanh_vien'),
  ], 'EP', 'Happy path', 'Kịch bản 17'),

  t(G_CN, 'HKG_GCN_120', 'Gửi cả thư mục → file vào phẳng nhóm đã chọn, không tạo nhóm mới theo tên thư mục', 'P1', PF, TD('GCN_120', ' · thư mục ' + TEN('GCN_120', 'Ho so') + ' chứa ' + FILE('GCN_120')), [
    TAO('GCN_120') + ' → ' + GUIDUYET('GCN_120') + ' → ' + CONGBO('GCN_120'),
    'Đăng nhập `thanh_vien` → trong kho cá nhân của phiên tạo thư mục ' + TEN('GCN_120', 'Ho so') + ' → để ' + FILE('GCN_120') + ' trong thư mục → gửi duyệt cả thư mục vào «Tài liệu chung» của phiên',
    ['Mở tab tài liệu phiên', 'File nằm trong «Tài liệu chung». Không có nhóm mới trùng tên thư mục'],
    DON_CN('thanh_vien'),
  ], 'EP', 'Happy path', 'Kịch bản 18'),

  t(G_CN, 'HKG_GCN_121', 'Thu hồi file đã gửi rồi gửi sang nhóm khác → bản cũ mất, bản mới ở nhóm mới', 'P1', PF, TD('GCN_121', ' · nhóm ' + TEN('GCN_121', 'Mat') + ' · file ' + FILE('GCN_121')), [
    TAO('GCN_121'),
    MO('GCN_121') + ' → thêm nhóm ' + TEN('GCN_121', 'Mat') + ' → ' + LUU + ' → ' + GUIDUYET('GCN_121') + ' → ' + CONGBO('GCN_121'),
    'Đăng nhập `thanh_vien` → gửi ' + FILE('GCN_121') + ' vào «Tài liệu chung» của phiên → thu hồi → gửi lại vào nhóm ' + TEN('GCN_121', 'Mat'),
    ['Đọc hai nhóm và kho cá nhân', '«Tài liệu chung» không còn bản copy. Nhóm «Mật» có file. Kho cá nhân vẫn còn file gốc'],
    DON_CN('thanh_vien'),
  ], 'ST', 'State transition', 'Kịch bản 19'),

  t(G_CN, 'HKG_GCN_122', 'Xóa nhóm đang chứa bản copy → bản copy mất, file gốc trong kho cá nhân về chưa gửi', 'P1', PF, TD('GCN_122', ' · nhóm ' + TEN('GCN_122', 'Mat') + ' · file ' + FILE('GCN_122')), [
    TAO('GCN_122'),
    MO('GCN_122') + ' → thêm nhóm ' + TEN('GCN_122', 'Mat') + ' → ' + LUU + ' → ' + GUIDUYET('GCN_122') + ' → ' + CONGBO('GCN_122'),
    'Đăng nhập `thanh_vien` → gửi ' + FILE('GCN_122') + ' từ kho cá nhân vào nhóm ' + TEN('GCN_122', 'Mat'),
    'Đăng nhập `admin_A` → mở phiên → xóa nhóm ' + TEN('GCN_122', 'Mat') + ' → xác nhận đồng ý → ' + LUU,
    ['Đọc nhóm phiên và kho cá nhân của `thanh_vien`', 'Nhóm và bản copy không còn. File gốc vẫn ở kho cá nhân và ở trạng thái chưa gửi'],
    DON_CN('thanh_vien'),
  ], 'ST', 'State transition', 'Xóa nhóm đang có bản copy'),

  t(G_CN, 'HKG_GCN_123', 'Gửi duyệt từ kho cá nhân vào nhóm gốc của một nội dung', 'P1', PF, TD('GCN_123', ' · file ' + FILE('GCN_123')), [
    TAO('GCN_123'),
    MO('GCN_123') + ' → ' + ND1 + ' → ' + LUU + ' → ' + GUIDUYET('GCN_123') + ' → ' + CONGBO('GCN_123'),
    'Đăng nhập `thanh_vien` → tải ' + FILE('GCN_123') + ' vào kho cá nhân của phiên → gửi duyệt → chọn «Tài liệu chung» của nội dung `ND1 QA`, không chọn nhóm của phiên',
    ['Đọc nhóm gốc phiên và nhóm gốc nội dung', 'File nằm ở nhóm gốc của nội dung. Nhóm gốc của phiên không có bản copy này'],
    DON_CN('thanh_vien'),
  ], 'EP', 'Happy path', 'Gửi vào nhóm nội dung'),

  t(G_CN, 'HKG_GCN_124', 'Phiên còn Bản nháp vẫn gửi duyệt được từ kho cá nhân', 'P1', PF, TD('GCN_124', ' · file ' + FILE('GCN_124')), [
    TAO('GCN_124'),
    'Đăng nhập `thanh_vien` → mở kho cá nhân của phiên bản nháp ' + TIEU('GCN_124') + ' → tải ' + FILE('GCN_124') + ' → gửi duyệt vào «Tài liệu chung» của phiên',
    ['Đăng nhập `admin_A` → mở tab tài liệu của phiên', 'Bản copy nằm ở nhóm gốc. Không mở được kho cá nhân khi phiên còn Bản nháp → Failed'],
    DON_CN('thanh_vien'),
  ], 'EP', 'State transition', 'Gửi duyệt lúc Bản nháp'),

  t(G_CN, 'HKG_GCN_125', 'Phiên Đang họp vẫn gửi duyệt được từ kho cá nhân', 'P1', PF.concat([PRE_THAMGIA]), TD('GCN_125', ' · file ' + FILE('GCN_125')), [
    TAO('GCN_125') + ' → ' + GUIDUYET('GCN_125') + ' → ' + CONGBO('GCN_125'),
    ['Đưa phiên sang Đang diễn ra → `thanh_vien` gửi ' + FILE('GCN_125') + ' từ kho cá nhân vào «Tài liệu chung»', 'Bản copy nằm ở nhóm gốc. Chưa bắt đầu được phiên → Blocked, không Failed'],
    DON_CN('thanh_vien'),
  ], 'EP', 'State transition', 'Gửi duyệt lúc Đang họp'),
];

module.exports = { LIEN_QUAN, lienQuan, tlc, tlt, tlp, gcn };
