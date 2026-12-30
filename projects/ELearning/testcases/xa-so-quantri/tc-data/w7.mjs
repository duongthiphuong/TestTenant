// Đợt 7 (phần 6b) — STT 48-50, 54-60, 62-68, 72, 74, 75, 81, 84-86, 92, 102-104, 106-108.
// Blueprint: ../blueprint_w7_20261223.md · Câu hỏi tạm: ../questions_w7_20261223.md

export const CASES = [];
export const SHEETS = {
  UBDH: 'UB - Điều hành',
  UBCS: 'UB - Chỉ số và hồ sơ',
  UBBC: 'UB - Báo cáo và thẩm định',
  UBTI: 'UB - Tài khoản và tiện ích',
  SOTD: 'Sở - Theo dõi điều hành',
  SOBC: 'Sở - Báo cáo và giảng viên',
  THLH: 'Thôn - Điểm học và lịch',
  THTI: 'Thôn - Thông báo và tiện ích',
  DNKS: 'Dân - Đề xuất và khảo sát',
  QTDV: 'QT - Đơn vị và tài khoản',
  QTCH: 'QT - Danh mục và kênh tin',
  QTDL: 'QT - Nhật ký và dữ liệu',
};

const TAG = {
  EP: 'Lớp tương đương', BVA: 'Giá trị biên', DT: 'Bảng quyết định', ST: 'Chuyển trạng thái',
  EG: 'Đoán lỗi', AUTHZ: 'Phân quyền và phạm vi dữ liệu', CL: 'Danh sách kiểm', CROSS: 'Liên chức năng',
};
let fn = '';
let prefix = '';
let stt = '';
const F = (p, s, title) => { prefix = p; stt = s; fn = `STT ${s} ${title}`; };
const seq = {};

// {T} và {T:X} → tên dữ liệu «QA-AUTOTEST <ID> <RUN_ID> [X]»
const fill = (s, id) => s.replace(/\{T(?::([^}]+))?\}/g, (_, x) => `«QA-AUTOTEST ${id} <RUN_ID>${x ? ' ' + x : ''}»`);

function T(ref, name, pri, tech, cov, pre, data, steps, exp, don) {
  seq[prefix] = (seq[prefix] || 0) + 1;
  const id = `${prefix}_${String(seq[prefix]).padStart(2, '0')}`;
  const all = don
    ? [...steps, don.restore
      ? `Sau case (chạy dù đạt hay không): ${don.restore}; tải lại, đối chiếu khớp giá trị đã ghi trước case; dữ liệu case tạo thêm thì xóa theo {T}; lệch hoặc không hoàn nguyên được → CLEANUP_FAILED`
      : `Sau case (chạy dù đạt hay không): ${don}; chỉ xử lý dữ liệu do case tạo, tìm lại theo {T} (phải còn 0 bản ghi); không dọn được → CLEANUP_FAILED kèm tên bản ghi`]
    : steps;
  CASES.push({
    group: `${fn} › [${tech}] ${TAG[tech]}`,
    id,
    ref: [`STT ${stt}`, ref, typeof don === 'string' && don.includes('D-31') && !ref.includes('D-31') ? 'D-31' : ''].filter(Boolean).join('; '),
    caseName: name,
    priority: pri,
    technique: tech,
    coverage: cov,
    prerequisites: fill(pre.map((p) => `- ${p}`).join('\n'), id),
    testData: fill(data || (don ? 'Tạo mới trong case, tên {T}' : 'Chỉ đọc; không tạo dữ liệu'), id),
    steps: fill(all.map((s, i) => `${i + 1}. ${s}`).join('\n'), id),
    expectedResult: fill(exp.map(([n, t]) => `${n}. ${t}`).join('\n'), id),
  });
}

const XA = 'Đăng nhập XA_A (cán bộ UBND xã) trên domain Trung tâm (D-13)';
const LD = 'Đăng nhập LDXA_A (lãnh đạo xã) trên domain Trung tâm';
const SO = 'Đăng nhập SO_A trên domain Sở';
const TH = 'Đăng nhập THON_A trên domain Trung tâm';
const QT = 'Đăng nhập QTHT_A vào cổng quản trị hệ thống';
const LOPXA = 'BGD_A tạo lớp {T} (giáo viên GV_A, hình thức Trực tiếp, 1 buổi bắt đầu = hiện tại + 10 phút, dài 60 phút) và công bố lớp';
const HV = 'BGD_A tạo hồ sơ học viên {T:HV} thuộc thôn của THON_A (từ 14 tuổi phải nhập CCCD: dùng số thử, không của người thật — D-33) và ghi danh vào lớp';
const DD = 'Sau giờ bắt đầu buổi, GV_A điểm danh học viên Có mặt, lưu';
const DON_LOP = 'xóa theo thứ tự điểm danh/ghi danh → lớp → hồ sơ (lớp đã khóa không xóa được thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED — D-31)';
const DON_TK = 'khóa hoặc xóa tài khoản đã tạo (không xóa được thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED — D-31)';
const XA2 = 'Xã kiểm thử thứ hai «QA-AUTOTEST» đã có tài khoản quản trị, Ban giám đốc, giáo viên riêng (tạo theo STT 102, STT 60); thiếu → Blocked';
const CHOT_HS = 'CHỐT AN TOÀN: chỉ chạy trên xã/kỳ kiểm thử được QA/Dev xác nhận (Q-EL-156); kỳ đã có hồ sơ hoặc số liệu gửi/xác nhận không do case tạo → không lập, gửi, xác nhận, trả lại, sửa, xóa → Blocked';
const CHOT_TIN = 'CHỐT AN TOÀN: trước khi bấm gửi, xem danh sách người nhận — chỉ gồm tài khoản, số thử của QA; có người khác hoặc không xem được danh sách → không gửi, Blocked';
const CHOT_DV = 'CHỐT AN TOÀN: chỉ thao tác trên đơn vị do case tạo, tên QA-AUTOTEST; không chạy khi người khác đang đối soát số tổng toàn tỉnh (đơn vị mới làm đổi số tổng)';
const CHOT_DM = 'CHỐT AN TOÀN: trước khi sửa/xóa, xác nhận tên mục/mẫu mang «QA-AUTOTEST» của case; không sửa, xóa mục/mẫu có sẵn';

// ═════════ UB - ĐIỀU HÀNH ═════════
F('UBDH', '48', 'Tổng quan hoạt động (xã)');
T('', 'Cán bộ xã xem tổng quan Trung tâm của xã mình', 'P1', 'EP', 'Happy path',
  [XA], '', ['Mở màn tổng quan', 'Đối chiếu các khối thông tin'],
  [[1, 'Mở được, hiển thị dữ liệu của xã XA_A'], [2, 'Có đủ: số lớp đang mở, số lượt người học, kết quả 06 chỉ số, tiến độ từng thôn/bản/tổ dân phố; mục thiếu số liệu hiện «-» (D-21)']]);
T('', 'Lãnh đạo xã xem tổng quan của xã mình', 'P1', 'EP', 'Happy path',
  [LD], '', ['Mở màn tổng quan'],
  [[1, 'Thấy đủ 4 khối: lớp đang mở, lượt, 06 chỉ số, tiến độ thôn']]);
T('D-17; D-32 (Q-EL-04)', 'Lượt trên tổng quan xã tăng 1 sau khi học viên mới được điểm danh Có mặt', 'P0', 'CROSS', 'Cross-module',
  [XA + '; trước khi tạo lớp ghi số lượt L0 và số lớp đang mở N0; không tester khác thao tác trên xã này', LOPXA, HV], 'Học viên mới, trong độ tuổi 15–60',
  [DD, 'XA_A tải lại tổng quan'],
  [[1, 'Lưu được điểm danh'], [2, 'Số lượt = L0 + 1; số lớp đang mở = N0 + 1 (đang mở = Đã công bố + Đang học — D-32)']], DON_LOP);
T('STT 103', 'Tổng quan xã không tính lớp và lượt của xã khác', 'P0', 'AUTHZ', 'Permission',
  [XA, XA2, 'Ghi số lớp, số lượt của xã XA_A trước khi dựng'], 'Lớp {T:XA2} thuộc Trung tâm xã thứ hai, có 1 học viên của xã đó',
  ['Ở xã thứ hai: Ban giám đốc tạo và công bố lớp (buổi = hiện tại + 10 phút), ghi danh; sau giờ bắt đầu giáo viên xã đó điểm danh Có mặt', 'Xem tổng quan xã thứ hai bằng tài khoản xã đó (đối chứng)', 'XA_A tải lại tổng quan'],
  [[2, 'Lớp và lượt mới được tính ở xã thứ hai'], [3, 'Số lớp, số lượt của xã XA_A không đổi; không thấy tên lớp {T:XA2}']], DON_LOP);

F('UBDH', '49', 'Duyệt kế hoạch năm, quý');
const KH = 'BGD_A lập kế hoạch quý {T} (1 chuyên đề, thời gian trong quý kế tiếp, điểm học, giáo viên, kinh phí dự kiến) và trình duyệt';
const CHOT_KH = 'CHỐT AN TOÀN: quý dùng để lập chưa có kế hoạch của người khác; đã có → không sửa, duyệt, trả lại kế hoạch đó, chọn quý khác hoặc Blocked';
T('tong-quan §2; D-33 (Q-EL-121)', 'Lãnh đạo xã duyệt kế hoạch quý Trung tâm trình', 'P0', 'EP', 'Happy path',
  [CHOT_KH, KH, LD], '', ['Mở danh sách kế hoạch chờ duyệt, mở {T}', 'Chọn duyệt và xác nhận', 'BGD_A mở lại kế hoạch'],
  [[1, 'Thấy đúng nội dung đã lập'], [2, 'Kế hoạch chuyển trạng thái đã duyệt (chép nguyên văn nhãn)'], [3, 'BGD_A thấy trạng thái đã duyệt']], 'xóa kế hoạch nếu cho phép');
T('D-33 (Q-EL-121)', 'Công chức xã (không phải lãnh đạo) thao tác duyệt kế hoạch', 'P1', 'DT', 'Permission',
  [CHOT_KH, KH, XA], 'Đối chứng: LDXA_A thấy nút duyệt trên cùng kế hoạch', ['XA_A mở kế hoạch {T}', 'XA_A tìm thao tác duyệt', 'LDXA_A mở cùng kế hoạch, không bấm'],
  [[1, 'Xem được kế hoạch'], [2, 'Không có nút duyệt hoặc bấm bị chặn (lãnh đạo UBND xã duyệt — D-33). Thao tác yêu cầu điều chỉnh: ghi nhận'], [3, 'Có nút duyệt; kế hoạch vẫn chờ duyệt']], 'xóa kế hoạch nếu cho phép');
T('', 'Yêu cầu điều chỉnh kế hoạch kèm ý kiến, Trung tâm trình lại', 'P0', 'ST', 'State transition',
  [CHOT_KH, KH, LD], 'Ý kiến: «QA-AUTOTEST bổ sung giáo viên»',
  ['Chọn yêu cầu điều chỉnh, nhập ý kiến, gửi', 'BGD_A mở kế hoạch, đọc ý kiến', 'BGD_A sửa và trình lại', 'LDXA_A duyệt'],
  [[1, 'Trạng thái không còn chờ duyệt, không phải đã duyệt'], [2, 'Thấy nguyên văn ý kiến'], [3, 'Kế hoạch quay lại danh sách chờ duyệt'], [4, 'Trạng thái đã duyệt']], 'xóa kế hoạch nếu cho phép');
T('D-31', 'Ghi nhận khi yêu cầu điều chỉnh bỏ trống ý kiến', 'P2', 'EG', 'Validation',
  [CHOT_KH, KH, LD], 'Ý kiến: để trống', ['Đọc dấu * của ý kiến; chọn yêu cầu điều chỉnh, để trống ý kiến, điền hợp lệ các trường khác, gửi', 'Mở lại kế hoạch'],
  [[1, 'Có dấu * → chấm lỗi tại trường ý kiến, giữ form, không gửi. Không hiện lỗi hoặc vẫn gửi → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ ghi nhận theo D-31 (ý kiến có bắt buộc hay không, chép thông báo nếu bị chặn; không chấm)'], [2, 'Trạng thái khớp kết quả bước 1 (chặn: còn chờ duyệt); không lỗi máy chủ']], 'xóa kế hoạch nếu cho phép');
T('D-33 (Q-EL-136)', 'Theo dõi kết quả thực hiện so với kế hoạch đã duyệt', 'P2', 'CROSS', 'Cross-module',
  [CHOT_KH.replace('quý dùng để lập', 'quý hiện tại dùng để lập'), KH.replace('quý kế tiếp', 'quý hiện tại').replace('lập kế hoạch quý', 'lập kế hoạch cho quý hiện tại'), 'LDXA_A đã duyệt kế hoạch; ghi số lớp kế hoạch K và chỉ tiêu lượt (nếu có) của dòng chuyên đề', 'BGD_A tạo đúng 1 lớp, gắn vào dòng kế hoạch đó khi tạo, công bố; sau giờ bắt đầu giáo viên điểm danh 1 học viên Có mặt', XA], '',
  ['XA_A mở kế hoạch, xem phần theo dõi thực hiện'],
  [[1, 'Dòng chuyên đề hiện số lớp đã tổ chức = 1 và số lượt = 1; tỉ lệ = thực hiện / kế hoạch (số lớp: 1/K — D-33); cách làm tròn không chấm (D-31)']], DON_LOP + ' → kế hoạch');
T('', 'Cán bộ thôn mở URL màn duyệt kế hoạch bị chặn', 'P1', 'AUTHZ', 'Permission',
  [LD + ', chép URL màn duyệt kế hoạch rồi đăng xuất (đối chứng: màn mở được)', TH], '', ['Dán URL đã chép'],
  [[1, 'Không xem được danh sách kế hoạch, không có nút duyệt']]);

F('UBDH', '50', 'Giao chỉ tiêu lượt theo thôn');
const THON2 = 'Xã có 2 thôn dùng riêng cho kiểm thử, chưa có chỉ tiêu năm học này (QTHT_A/XA_A tạo {T:THON1}, {T:THON2}; không tạo được thì Blocked)';
const DON_CT = 'xóa chỉ tiêu đã giao và 2 thôn đã tạo';
const CHOT_CT = 'CHỐT AN TOÀN: chỉ nhập ở 2 dòng thôn của case; chụp chỉ tiêu các thôn khác trước khi lưu và đối chiếu không đổi sau khi lưu';
T('', 'Cán bộ xã giao chỉ tiêu lượt cho từng thôn', 'P0', 'EP', 'Happy path',
  [XA, THON2, CHOT_CT], 'Năm học hiện tại; THON1 = 30 lượt, THON2 = 20 lượt',
  ['Mở giao chỉ tiêu, chọn năm học', 'Nhập chỉ tiêu cho 2 thôn, lưu', 'Tải lại trang'],
  [[1, 'Có danh sách thôn của xã kèm cơ sở dân số trong độ tuổi (thiếu dân số hiện «-»)'], [3, 'THON1 = 30, THON2 = 20 đúng như nhập']], DON_CT);
T('D-17', 'Kết quả thực hiện của thôn tăng khi học viên thôn đó được điểm danh', 'P1', 'CROSS', 'Cross-module',
  [XA, 'Thôn của THON_A đã có chỉ tiêu năm học này (không sửa); chưa có thì ghi nhận «chưa có», giao 30 và xóa ở Sau case, không đụng thôn khác', 'Ghi số lượt thực hiện K0 của thôn đó', LOPXA, HV], '',
  [DD, 'XA_A tải lại màn chỉ tiêu'],
  [[2, 'Thôn của học viên = K0 + 1; thôn khác không đổi']], DON_LOP + '; xóa chỉ tiêu nếu do case giao (chỉ tiêu có sẵn giữ nguyên)');
T('D-31', 'Không lưu chỉ tiêu âm', 'P2', 'BVA', 'Boundary',
  [XA, THON2, CHOT_CT], 'THON1 = -1; đối chứng THON1 = 0 và 1',
  ['Nhập -1, lưu, tải lại', 'Nhập 0, lưu', 'Nhập 1, lưu, tải lại'],
  [[1, 'Bị chặn, có thông báo; không lưu -1 (quy tắc chung)'], [2, 'Ghi nhận 0 có lưu được không, không chấm'], [3, 'THON1 = 1']], DON_CT);
T('D-31', 'Ghi nhận khi chỉ tiêu của thôn vượt dân số trong độ tuổi', 'P2', 'EG', 'Business rule',
  [XA, THON2 + '; biết dân số trong độ tuổi P của thôn (chưa nhập được thì Blocked)', CHOT_CT], 'Chỉ tiêu THON1 = P + 1',
  ['Nhập chỉ tiêu theo Test Data, lưu', 'Tải lại trang'],
  [[1, 'Ghi nhận chặn / cảnh báo / cho lưu, không chấm'], [2, 'Giá trị khớp bước 1; không lỗi máy chủ']], DON_CT);
T('STT 10; D-32 (Q-EL-122)', 'Chỉ tiêu xã giao hiển thị giống nhau ở màn Trung tâm', 'P1', 'CROSS', 'Combination',
  [XA, THON2], 'THON1 = 15',
  ['XA_A giao chỉ tiêu 15, lưu', 'BGD_A mở màn chỉ tiêu thôn của Trung tâm', 'BGD_A thử sửa thành 16', 'XA_A tải lại'],
  [[2, 'THON1 = 15'], [3, 'Không ghi đè được: không có nút sửa hoặc lưu bị chặn (chỉ tiêu UBND xã giao là bản hiệu lực — D-32)'], [4, 'THON1 vẫn = 15']], DON_CT);
T('STT 103', 'Chỉ tiêu không hiện và không sửa được thôn của xã khác', 'P0', 'AUTHZ', 'Permission',
  [XA, XA2, 'Xã thứ hai có thôn {T:XA2} do case tạo, đã thấy thôn đó ở tài khoản xã thứ hai; xã XA_A có ít nhất 1 thôn'], '',
  ['Mở giao chỉ tiêu, tìm thôn {T:XA2}'],
  [[1, 'Danh sách có thôn của xã XA_A (đối chứng) và không có {T:XA2}']], 'xóa thôn {T:XA2} (không xóa xã thứ hai dùng chung)');

// ═════════ UB - CHỈ SỐ VÀ HỒ SƠ ═════════
F('UBCS', '54', 'Chỉ số 5 — tài liệu số hóa');
T('TT 42 Đ5.8', 'Cán bộ xã xem danh mục tài liệu và tỉ lệ số hóa của Trung tâm', 'P1', 'EP', 'Happy path',
  [XA], '', ['Mở theo dõi chỉ số 5'],
  [[1, 'Có danh mục tài liệu, tỉ lệ theo số tài liệu, tỉ lệ theo số lớp có tài liệu số và ngưỡng đối chiếu; thiếu số liệu hiện «-»']]);
T('STT 54', 'Lãnh đạo xã xem được chỉ số 5', 'P2', 'EP', 'Happy path',
  [LD], '', ['Mở theo dõi chỉ số 5'], [[1, 'Thấy cùng số liệu như XA_A']]);
T('D-33 (Q-EL-88); D-31', 'Tỉ lệ cập nhật khi thêm lớp có tài liệu số', 'P1', 'CROSS', 'Cross-module',
  [XA + '; ghi số lớp có tài liệu số M0, tổng lớp N0, số tài liệu đã số hóa S0 và tổng tài liệu trong danh mục D0; không tester khác thêm tài liệu', LOPXA], 'Tài liệu {T:TL} dạng tệp PDF mẫu',
  ['BGD_A tải lên tài liệu {T:TL}, gắn vào lớp, đưa vào danh mục và đánh dấu đã số hóa', 'XA_A tải lại chỉ số 5'],
  [[2, 'Danh mục có {T:TL} kèm đường dẫn; số lớp có tài liệu số tăng 1; tỉ lệ kết luận = (S0+1)/(D0+1) × 100 (D-33), làm tròn không chấm (D-31); tỉ lệ theo lớp chỉ hiển thị thêm, ghi tử số, mẫu số']], 'gỡ, xóa tài liệu → lớp');
T('TT 42 Đ5.8; D-21; D-33 (Q-EL-88)', 'Đối chiếu ngưỡng chỉ số 5 đúng theo nhóm xã (70 / 50 / 30%)', 'P1', 'DT', 'Business rule',
  [XA, 'Biết nhóm của xã (1, 2 hoặc 3); tỉnh không cấu hình ngưỡng cao hơn (nếu có, dùng ngưỡng cấu hình)'], 'Nhóm 1: 70%; nhóm 2: 50%; nhóm 3: 30%',
  ['Mở chỉ số 5, ghi hai tỉ lệ, ngưỡng và kết luận'],
  [[1, 'Ngưỡng hiển thị đúng nhóm của xã đang chạy (nhóm khác không chấm); kết luận theo tỉ lệ đã số hóa / tổng tài liệu trong danh mục: ≥ ngưỡng → đạt, thấp hơn → chưa đạt, không phụ thuộc tỉ lệ theo lớp (D-33)']]);

F('UBCS', '55', 'Chỉ số 6 — lớp trực tuyến, kết hợp');
T('TT 42 Đ5.8; D-34 (Q-EL-89)', 'Cán bộ xã xem danh sách lớp trực tuyến, kết hợp trong năm', 'P1', 'EP', 'Happy path',
  [XA, 'BGD_A tạo và công bố lớp {T:TT} hình thức Trực tuyến và {T:KH} hình thức Kết hợp, mỗi lớp 1 buổi = hiện tại + 10 phút (giáo viên khác nhau hoặc lệch giờ); chờ qua giờ bắt đầu'], '',
  ['Mở theo dõi chỉ số 6', 'Tìm 2 lớp vừa tạo'],
  [[1, 'Có danh sách, tỉ lệ, ngưỡng đối chiếu'], [2, 'Mỗi lớp có tên, số học viên tham gia, hình thức tổ chức, kết quả đầu ra (chưa có thì trống / «-»)']], DON_LOP);
T('STT 55', 'Lãnh đạo xã xem được danh sách chỉ số 6', 'P2', 'EP', 'Happy path',
  [LD], '', ['Mở theo dõi chỉ số 6'], [[1, 'Thấy danh sách, tỉ lệ, ngưỡng như XA_A']]);
T('STT 55', 'Lớp Trực tiếp không nằm trong danh sách và không tính vào tử số', 'P1', 'EP', 'Business rule',
  [XA + '; ghi số lớp trong danh sách M0, không tester khác tạo lớp', 'BGD_A tạo và công bố lớp {T:TT} Trực tuyến (đối chứng) và {T:TTP} Trực tiếp, mỗi lớp 1 buổi = hiện tại + 10 phút (giáo viên khác nhau hoặc lệch giờ); chờ qua giờ bắt đầu'], '',
  ['Mở chỉ số 6, tìm 2 lớp'],
  [[1, 'Có {T:TT}; không có {T:TTP}; số lớp trong danh sách = M0 + 1']], DON_LOP);
T('D-34 (Q-EL-89); D-31', 'Tỉ lệ chỉ số 6 tính lại khi thêm một lớp kết hợp', 'P1', 'EG', 'Business rule',
  [XA + '; ghi M0 lớp trực tuyến/kết hợp và N0 tổng lớp đã khai giảng trong năm dương lịch hiện tại, không tester khác tạo lớp'], 'Thêm 1 lớp Kết hợp (không phải lớp liên xã)',
  ['BGD_A tạo và công bố lớp {T} hình thức Kết hợp, 1 buổi = hiện tại + 10 phút', 'Sau giờ bắt đầu, XA_A tải lại chỉ số 6'],
  [[2, 'Tỉ lệ = (M0+1)/(N0+1) × 100; mẫu số chỉ gồm lớp đã khai giảng, bỏ nháp, hủy, chưa diễn ra (D-34); làm tròn không chấm (D-31)']], DON_LOP);
T('TT 42 Đ5.8', 'Đối chiếu ngưỡng chỉ số 6 đúng theo nhóm xã (30 / 20 / 10%)', 'P1', 'DT', 'Business rule',
  [XA, 'Biết nhóm của xã; tỉnh không cấu hình ngưỡng cao hơn'], 'Nhóm 1: 30%; nhóm 2: 20%; nhóm 3: 10%',
  ['Mở chỉ số 6, ghi tỉ lệ, ngưỡng, kết luận'],
  [[1, 'Ngưỡng đúng nhóm xã; đạt khi tỉ lệ ≥ ngưỡng']]);

F('UBCS', '56', 'Lập, xuất hồ sơ minh chứng');
const HOSOMC = CHOT_HS + '. XA_A lập hồ sơ minh chứng {T} cho năm kiểm thử đã xác nhận (mặc định năm hiện tại)';
const CO_TL = 'BGD_A đã tải 1 tài liệu số {T:TL} (PDF mẫu) thuộc kỳ của hồ sơ';
const DON_TL = '; xóa tài liệu {T:TL}';
const DON_HS = 'xóa hồ sơ minh chứng đã lập (đã xác nhận không xóa được: CLEANUP_FAILED), xóa tệp đã tải';
T('', 'Lập hồ sơ chỉ số 1, 2, 3 và xuất Excel', 'P0', 'EP', 'Happy path',
  [XA, CO_TL, HOSOMC], 'Định dạng: Excel', ['Mở hồ sơ, xem phần chỉ số 1, 2, 3', 'Xuất Excel', 'Mở tệp'],
  [[1, 'Có đủ 3 chỉ số, mỗi chỉ số ghi kỳ tính'], [2, 'Tải được tệp .xlsx'], [3, 'Tiếng Việt đủ dấu; số liệu khớp màn hình; có đường dẫn phần mềm, trang thông tin và từng tài liệu số, trong đó có {T:TL}']], DON_HS + DON_TL);
T('', 'Xuất hồ sơ minh chứng ra PDF', 'P1', 'EP', 'Output conformance',
  [XA, CO_TL, HOSOMC], 'Định dạng: PDF', ['Xuất PDF', 'Mở tệp', 'Bấm đường dẫn của tài liệu {T:TL}'],
  [[1, 'Tải được tệp .pdf'], [2, 'Chữ Việt không lỗi font; số liệu khớp màn hình; không mất cột'], [3, 'Mở đúng tài liệu {T:TL}']], DON_HS + DON_TL);
T('STT 43; D-32 (Q-EL-131)', 'Gửi Giám đốc Trung tâm xác nhận hồ sơ chỉ số 2, 3', 'P0', 'ST', 'State transition',
  [XA, HOSOMC, 'BGD_A trong case này là Giám đốc Trung tâm'], '', ['Chọn gửi Giám đốc Trung tâm xác nhận', 'BGD_A mở hồ sơ chờ xác nhận', 'XA_A tải lại hồ sơ'],
  [[1, 'Báo đã gửi'], [2, 'BGD_A thấy {T} với phần chỉ số 2, 3'], [3, 'XA_A thấy trạng thái đã gửi / chờ xác nhận (chép nhãn)']], DON_HS);
T('D-21; D-33 (Q-EL-141)', 'Hồ sơ khi thiếu số liệu hiện «-», không tự điền 0', 'P1', 'EG', 'Business rule',
  [XA, CHOT_HS, 'XA_A lập hồ sơ {T} cho một năm kiểm thử chưa có lượt năm trước hoặc chưa có dân số (không có năm như vậy → Blocked)'], '',
  ['Mở phần chỉ số 3', 'Xuất Excel', 'Gửi Giám đốc Trung tâm xác nhận', 'BGD_A (Giám đốc) mở hồ sơ, tìm thao tác trả lại, không bấm'],
  [[1, 'Ô thiếu và tỉ lệ hiện «-», không hiện 0%'], [2, 'Tệp giữ «-»'], [3, 'Vẫn gửi được, có cảnh báo chỉ tiêu thiếu (D-33)'], [4, 'Thấy chỉ tiêu thiếu «-» kèm cảnh báo; có thao tác trả lại']], DON_HS);
T('', 'Thôn không mở được màn hồ sơ minh chứng bằng URL', 'P1', 'AUTHZ', 'Permission',
  [XA + ', chép URL màn hồ sơ rồi đăng xuất (đối chứng: màn mở được)', TH], '', ['Dán URL đã chép'],
  [[1, 'Không xem, không xuất được hồ sơ']]);

F('UBCS', '57', 'Xác nhận hồ sơ minh chứng');
const HS456 = CHOT_HS + '. BGD_A gửi hồ sơ minh chứng chỉ số 4, 5, 6 có ghi chú {T}';
T('D-21', 'Lãnh đạo xã xác nhận hồ sơ chỉ số 4, 5, 6', 'P0', 'EP', 'Happy path',
  [HS456, LD], '', ['Mở hồ sơ chờ xác nhận, xem chỉ số 4, 5, 6', 'Chọn xác nhận', 'Mở lại hồ sơ', 'Xuất PDF'],
  [[1, 'Đúng nội dung Trung tâm gửi'], [3, 'Đã xác nhận; có tên LDXA_A và thời gian xác nhận đúng thời điểm thao tác'], [4, 'Trên bản xuất có thông tin người xác nhận, thời gian']], DON_HS);
T('D-32 (Q-EL-130)', 'Trả lại hồ sơ kèm ý kiến, Trung tâm gửi lại', 'P0', 'ST', 'State transition',
  [HS456, LD], 'Ý kiến: «QA-AUTOTEST bổ sung danh mục tài liệu»',
  ['Chọn trả lại, nhập ý kiến, gửi', 'BGD_A mở hồ sơ', 'BGD_A bổ sung tài liệu, lập bản hồ sơ mới và gửi lại', 'LDXA_A xác nhận'],
  [[2, 'Trạng thái bị trả lại, thấy nguyên văn ý kiến'], [3, 'Bản mới vào danh sách chờ xác nhận, số liệu theo thời điểm gửi lại; bản đã gửi trước giữ nguyên số liệu (D-32)'], [4, 'Đã xác nhận']], DON_HS);
T('D-21', 'Công chức xã không xác nhận được hồ sơ', 'P0', 'AUTHZ', 'Permission',
  [HS456, XA], 'Đối chứng: LDXA_A có nút xác nhận trên cùng hồ sơ',
  ['XA_A mở hồ sơ, tìm nút xác nhận', 'LDXA_A mở cùng hồ sơ'],
  [[1, 'Không có nút xác nhận hoặc bấm bị chặn'], [2, 'Có nút xác nhận; hồ sơ vẫn ở trạng thái chờ']], DON_HS);
T('D-21; D-32 (Q-EL-130, Q-EL-131); D-33 (Q-EL-82)', 'Sửa số liệu gốc đã xác nhận: chỉ người xác nhận sửa được, hồ sơ đã xác nhận giữ nguyên', 'P1', 'DT', 'Business rule',
  [HS456, 'LDXA_A đã xác nhận hồ sơ và số liệu gốc (dân số) của kỳ kiểm thử; ghi giá trị cũ'], '', ['BGD_A mở số liệu gốc đã xác nhận, thử sửa', 'XA_A thử sửa', 'LDXA_A sửa giá trị dân số, lưu', 'Mở lại hồ sơ đã xác nhận'],
  [[1, 'Không sửa được'], [2, 'Không sửa được'], [3, 'Lưu được; số về «Tạm tính» đến khi xác nhận lại, bản cũ còn trong lịch sử (D-33)'], [4, 'Hồ sơ giữ số liệu tại thời điểm gửi, có cảnh báo nguồn đã đổi; không sửa được số trên hồ sơ (D-32)']], DON_HS + '; nhập lại số liệu gốc cũ và xác nhận lại');
T('D-31', 'Ghi nhận khi trả lại hồ sơ bỏ trống ý kiến', 'P2', 'EG', 'Validation',
  [HS456, LD], 'Ý kiến: để trống', ['Đọc dấu * của ý kiến; chọn trả lại, để trống ý kiến, điền hợp lệ các trường khác, gửi', 'Mở lại hồ sơ'],
  [[1, 'Có dấu * → chấm lỗi tại trường ý kiến, giữ form, không gửi. Không hiện lỗi hoặc vẫn gửi → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ ghi nhận theo D-31 (ý kiến có bắt buộc hay không, chép thông báo nếu bị chặn; không chấm)'], [2, 'Trạng thái khớp bước 1; không lỗi máy chủ']], DON_HS);

// ═════════ UB - BÁO CÁO VÀ THẨM ĐỊNH ═════════
F('UBBC', '58', 'Thống kê, báo cáo hoạt động');
const BC = [LOPXA + ', gắn một Chương trình đã có', HV + ' (nam, sinh năm 1990, dữ liệu tổng hợp)', DD];
T('STT 58; D-18', 'Lọc báo cáo theo chương trình, thôn, giới tính, độ tuổi, hình thức, tháng', 'P0', 'EP', 'Happy path',
  [XA, 'Trước khi dựng: lọc đủ bộ trong Test Data, ghi số lượt A (Nam) và B (đổi sang Nữ); không tester khác điểm danh', ...BC], 'Chương trình của lớp; thôn của THON_A; Nam; độ tuổi 15–60; Trực tiếp; tháng hiện tại',
  ['Mở báo cáo, chọn lần lượt từng bộ lọc trong Test Data', 'Đổi giới tính sang Nữ'],
  [[1, 'Số lượt = A + 1, có lớp {T}'], [2, 'Số lượt = B (học viên nam vừa tạo không được đếm)']], DON_LOP);
T('STT 58', 'Lãnh đạo xã xem báo cáo của xã', 'P2', 'EP', 'Happy path',
  [LD], '', ['Mở báo cáo, lọc năm học hiện tại'], [[1, 'Xem được số lớp, số lượt của xã mình']]);
T('', 'Xuất báo cáo Excel đúng bộ lọc đang chọn', 'P1', 'EP', 'Output conformance',
  [...BC, XA, 'Có ít nhất 1 lượt tháng này của thôn khác (đối chứng, thấy được khi bỏ lọc thôn); không có thì vế «không có dòng thôn khác» Blocked'], 'Lọc: tháng hiện tại, thôn của THON_A', ['Lọc theo Test Data', 'Xuất Excel', 'Mở tệp'],
  [[2, 'Tải được .xlsx'], [3, 'Tổng lớp, tổng lượt khớp màn hình; không có dòng của thôn khác; chữ Việt đủ dấu']], DON_LOP);
T('', 'Xuất báo cáo PDF', 'P2', 'EP', 'Output conformance',
  [XA, 'Xã có ít nhất 1 lượt trong năm học'], 'Kỳ: năm học hiện tại (đã chọn trên màn báo cáo)', ['Xuất PDF', 'Mở tệp'],
  [[1, 'Tải về tệp .pdf'], [2, 'Chữ Việt không lỗi font, không mất cột, tổng khớp màn hình']]);
T('D-33 (Q-EL-44)', 'Lượt cùng một kỳ khớp giữa năm, quý, tháng', 'P2', 'CL', 'Business rule',
  [XA, 'Không tester nào điểm danh trong lúc chạy'], 'Một quý đã có số liệu, không có lớp vắt kỳ (năm học 01/09–31/08)',
  ['Lọc theo quý, ghi số lượt Q', 'Lọc lần lượt 3 tháng của quý'],
  [[2, 'Tổng 3 tháng = Q [ASSUMPTION — mỗi lượt thuộc đúng một tháng]']]);
T('', 'Bộ lọc không có dữ liệu: trạng thái rỗng và hành vi khi xuất', 'P3', 'EG', 'Error handling',
  [XA], 'Tháng tương lai cách hiện tại 24 tháng', ['Lọc theo Test Data', 'Xuất Excel'],
  [[1, 'Không có dòng, tổng 0 hoặc «-», không lỗi'], [2, 'Tệp chỉ có tiêu đề, hoặc báo không có dữ liệu; không lỗi máy chủ. Nếu có tệp thì không có dòng dữ liệu']]);
T('D-31', 'Lập báo cáo định kỳ gửi cơ quan quản lý giáo dục', 'P2', 'EG', 'Positive',
  [XA], 'Kỳ: quý hiện tại', ['Mở báo cáo, ghi số lớp, số lượt quý hiện tại', 'Tạo báo cáo định kỳ {T}', 'Xuất báo cáo, mở tệp', 'Gửi, chỉ khi nơi nhận chọn được là tài khoản thử (SO_A); nơi nhận thật hoặc không rõ → không gửi'],
  [[2, 'Lập được; mẫu, các mục và kỳ: ghi nhận theo hệ thống, không chấm'], [3, 'Xuất được tệp; số lớp, số lượt khớp bước 1'], [4, 'Ghi nhận nơi nhận và trạng thái, không chấm']], 'xóa báo cáo đã lập');

F('UBBC', '59', 'Tài khoản đoàn thẩm định (xã cấp)');
const TD = 'XA_A cấp tài khoản thẩm định {T}, thời hạn đến D+7, định danh bằng số điện thoại / tên đăng nhập thử';
T('D-34 (Q-EL-142)', 'Cấp tài khoản thẩm định và đăng nhập tra cứu được', 'P0', 'EP', 'Happy path',
  [XA], 'Hiệu lực: hôm nay đến D+7',
  ['Tạo tài khoản theo Test Data, lưu', 'Đăng nhập tài khoản mới', 'Mở hồ sơ minh chứng, danh sách lớp, số liệu của xã'],
  [[1, 'Tài khoản tạo được, hiện thời hạn D+7 (hết hiệu lực 23:59 ngày đó — D-34)'], [2, 'Đăng nhập được (domain, cách đăng nhập: ghi nhận, [PENDING Q-EL-142])'], [3, 'Xem được cả 3 nhóm dữ liệu của xã']], DON_TK);
T('', 'Tài khoản thẩm định chỉ xem, không có thao tác ghi', 'P0', 'AUTHZ', 'Permission',
  [TD, 'Đối chứng: BGD_A mở được màn tạo lớp, chép URL'], '', ['Đăng nhập tài khoản thẩm định', 'Mở hồ sơ minh chứng, danh sách lớp, học viên; tìm nút thêm, sửa, xóa, xác nhận', 'Dán URL màn tạo lớp'],
  [[2, 'Không có nút ghi nào'], [3, 'Bị chặn, không lưu được']], DON_TK);
T('STT 103', 'Tài khoản thẩm định không thấy dữ liệu xã khác', 'P0', 'AUTHZ', 'Permission',
  [XA2, TD, 'Lớp {T:XA1} ở xã XA_A và {T:XA2} ở xã thứ hai; {T:XA2} đã thấy được bằng tài khoản xã đó'], '',
  ['Đăng nhập tài khoản thẩm định', 'Tìm {T:XA1}, rồi {T:XA2}; xem bộ lọc xã'],
  [[2, 'Thấy {T:XA1} (đối chứng); không thấy {T:XA2}; không chọn được xã khác']], DON_TK + '; ' + DON_LOP);
T('D-34 (Q-EL-142)', 'Tài khoản hết hạn không tra cứu được', 'P0', 'ST', 'State transition',
  [TD.replace('đến D+7', 'đến hết hôm nay')], 'Hết hạn: hôm nay; đối chứng trước 23:59, chạy lại ngày D+1',
  ['Hôm nay, trước 23:59, đăng nhập tài khoản đó rồi đăng xuất', 'Ngày D+1 (từ 00:00), đăng nhập lại'],
  [[1, 'Đăng nhập được, xem được dữ liệu'], [2, 'Không vào được dữ liệu (hết hiệu lực 23:59 ngày hết hạn — D-34); thông báo chép nguyên văn']], DON_TK);
T('', 'Không cấp được thời hạn đã qua', 'P2', 'BVA', 'Boundary',
  [XA], 'Hết hạn: hôm qua; đối chứng: ngày mai', ['Tạo tài khoản với hạn hôm qua, lưu', 'Đổi hạn thành ngày mai, lưu'],
  [[1, '[ASSUMPTION — quy tắc chung] Bị chặn tại trường thời hạn'], [2, 'Lưu được']], DON_TK);

// ═════════ UB - TÀI KHOẢN VÀ TIỆN ÍCH ═════════
F('UBTI', '60', 'Tài khoản người dùng của xã');
const TKX = 'XA_A tạo tài khoản {T} vai cán bộ Trung tâm, số điện thoại / email thử';
T('D-27', 'Tạo tài khoản cán bộ Trung tâm, dùng được không cần tỉnh duyệt', 'P0', 'EP', 'Happy path',
  [XA], 'Vai: cán bộ Trung tâm', ['Tạo tài khoản theo Test Data, lưu', 'Đăng nhập tài khoản mới trên domain Trung tâm', 'Mở quản lý lớp học'],
  [[1, 'Lưu được, không có trạng thái chờ tỉnh duyệt'], [2, 'Đăng nhập được'], [3, 'Mở được danh sách lớp của xã mình, có nút tạo lớp']], DON_TK);
T('D-27', 'Tạo tài khoản đủ ba vai: Ban giám đốc, cán bộ Trung tâm, cán bộ thôn', 'P1', 'EP', 'Positive',
  [XA], '{T:BGD}, {T:CB}, {T:THON} (chọn thôn cho vai thôn)', ['Tạo lần lượt 3 tài khoản', 'Lọc danh sách theo {T}'],
  [[2, '3 dòng, đúng vai trò và đúng xã; vai thôn đúng thôn']], DON_TK);
T('', 'Cập nhật thông tin và đổi vai trò tài khoản', 'P1', 'ST', 'State transition',
  [XA, TKX, 'Trước khi đổi: đăng nhập tài khoản đó thấy nút tạo lớp (đối chứng)'], 'Vai: cán bộ Trung tâm → cán bộ thôn', ['Sửa vai trò, chọn thôn, lưu', 'Đăng nhập lại tài khoản đó'],
  [[2, 'Menu theo vai cán bộ thôn; không còn nút tạo lớp (D-23)']], DON_TK);
T('STT 60', 'Khóa tài khoản thì không đăng nhập được, mở khóa thì vào lại', 'P0', 'ST', 'State transition',
  [XA, TKX, 'Tài khoản đã đăng nhập được (đối chứng)'], '', ['Khóa tài khoản', 'Đăng nhập tài khoản đó', 'XA_A mở khóa', 'Đăng nhập lại'],
  [[2, 'Bị từ chối'], [4, 'Đăng nhập được, giữ vai trò cũ']], DON_TK);
T('STT 60; MVP Q12', 'Khóa khi người dùng đang mở phiên thì dừng tác nghiệp', 'P1', 'ST', 'State transition',
  [XA, TKX, 'Tài khoản mới đang đăng nhập ở cửa sổ khác, đứng ở màn tạo hồ sơ học viên'], 'Hồ sơ {T:HV}',
  ['XA_A khóa tài khoản', 'Ở cửa sổ kia, nhập hồ sơ và lưu', 'BGD_A tìm {T:HV}'],
  [[2, '[ASSUMPTION — MVP Q12 nói về hết phân công, áp cho khóa] Bị chặn; hệ vẫn cho lưu thì chép lại, Blocked chờ BA'], [3, '0 dòng']], DON_TK + '; xóa hồ sơ nếu lỡ tạo');
T('STT 103', 'Không tạo hoặc thấy tài khoản của xã khác', 'P0', 'AUTHZ', 'Permission',
  [XA, XA2, 'Có tài khoản {T:XA2} ở xã thứ hai và {T:XA1} ở xã XA_A (do case tạo)'], '',
  ['Mở danh sách tài khoản, tìm {T:XA1}, rồi {T:XA2}', 'Mở form tạo tài khoản, xem danh sách xã/thôn chọn được'],
  [[1, '{T:XA1} có 1 dòng (đối chứng), {T:XA2} 0 dòng'], [2, 'Chỉ có xã, thôn của xã mình']], DON_TK);
T('', 'Cán bộ xã không cấp được quyền cấp tỉnh hoặc quản trị hệ thống', 'P0', 'AUTHZ', 'Permission',
  [XA], '', ['Mở form tạo tài khoản, mở danh sách vai trò'],
  [[1, 'Có vai Ban giám đốc, cán bộ Trung tâm, cán bộ thôn (đối chứng); không có vai cán bộ Sở, Quản trị hệ thống']]);
T('', 'Không tạo trùng định danh đăng nhập', 'P1', 'EG', 'Negative',
  [XA, TKX], 'Cùng số điện thoại / email với tài khoản vừa tạo', ['Tạo tài khoản thứ hai {T:2} trùng định danh, lưu', 'Tìm {T}'],
  [[1, 'Bị chặn, thông báo đã tồn tại'], [2, 'Chỉ 1 tài khoản']], DON_TK);

F('UBTI', '62', 'Tìm kiếm (xã)');
T('', 'Tìm lớp, học viên, giáo viên theo từ khóa có dấu và tiêu chí lọc', 'P1', 'EP', 'Happy path',
  [LOPXA, HV, XA], 'Từ khóa: tên đầy đủ {T}; họ tên có dấu của GV_A (giáo viên có sẵn, chỉ đọc)', ['Tìm theo {T}', 'Lọc loại Lớp học', 'Lọc loại Học viên', 'Bỏ lọc, tìm họ tên GV_A, lọc loại Giáo viên'],
  [[1, 'Có lớp và học viên vừa tạo'], [2, 'Chỉ còn lớp'], [3, 'Chỉ còn học viên {T:HV}'], [4, 'Có GV_A']], DON_LOP);
T('STT 103', 'Kết quả tìm kiếm không có lớp của xã khác', 'P0', 'AUTHZ', 'Permission',
  [XA, XA2, 'Lớp {T:XA1} ở xã XA_A và {T:XA2} ở xã thứ hai; xã thứ hai tìm thấy {T:XA2}'], 'Từ khóa chung: {T}',
  ['XA_A tìm theo từ khóa'], [[1, 'Có {T:XA1} (đối chứng), không có {T:XA2}']], DON_LOP);
T('', 'Từ khóa không khớp trả về rỗng', 'P3', 'EG', 'Negative',
  [XA], 'Từ khóa: chuỗi ngẫu nhiên «zzqa<RUN_ID>»', ['Tìm theo từ khóa'], [[1, 'Thông báo không có kết quả, không lỗi']]);

F('UBTI', '63', 'Hướng dẫn và hỗ trợ kỹ thuật (xã)');
T('', 'Cán bộ xã xem được video hướng dẫn của vai trò mình', 'P2', 'EP', 'Happy path',
  [XA], '', ['Mở Hướng dẫn sử dụng', 'Phát một video'],
  [[1, 'Có danh sách video dành cho vai UBND xã (chưa có nội dung thì Blocked)'], [2, 'Video phát được']]);
T('D-33 (Q-EL-143)', 'Gửi yêu cầu hỗ trợ và theo dõi trạng thái', 'P1', 'EP', 'Happy path',
  [XA, 'Có QTHT_A'], 'Nội dung: {T}', ['Tạo yêu cầu hỗ trợ, gửi', 'Mở danh sách yêu cầu của mình', 'QTHT_A nhận xử lý yêu cầu; XA_A tải lại', 'QTHT_A đánh dấu xử lý xong; XA_A tải lại'],
  [[2, 'Có đúng 1 yêu cầu, đúng nội dung, trạng thái «Mới»'], [3, 'Trạng thái «Đang xử lý»'], [4, 'Trạng thái «Đã xử lý» (D-33)']], 'xóa hoặc đóng yêu cầu nếu cho phép');
T('', 'Không gửi yêu cầu hỗ trợ khi bỏ trống «Mô tả»', 'P3', 'EG', 'Validation',
  [XA], '«Mô tả»: để trống; «Tiêu đề» {T}; các trường khác hợp lệ', ['Đọc dấu * của «Tiêu đề» và «Mô tả»; điền «Tiêu đề» {T}, để trống riêng «Mô tả», gửi', 'Mở danh sách yêu cầu'],
  [[1, 'Đọc dấu * lúc chạy: «Mô tả» có * → bỏ [ASSUMPTION], báo lỗi tại «Mô tả», giữ form, không gửi. Không hiện lỗi hoặc vẫn gửi → Failed. «Mô tả» không có * → giữ [ASSUMPTION — quy tắc chung] Bị chặn'], [2, 'Không có yêu cầu mới mang {T}']]);

// ═════════ SỞ - THEO DÕI ĐIỀU HÀNH ═════════
F('SOTD', '64', 'Tổng quan toàn tỉnh');
T('D-14', 'Cán bộ Sở xem tổng quan toàn tỉnh', 'P1', 'EP', 'Happy path',
  [SO], '', ['Mở tổng quan tỉnh'],
  [[1, 'Có số xã đạt, chưa đạt; 06 chỉ số từng xã; số lớp, số lượt toàn tỉnh; thiếu số liệu hiện «-»']]);
T('D-31', 'Lọc theo khu vực, nhóm xã và sắp xếp theo mức hoàn thành', 'P1', 'DT', 'Combination',
  [SO, 'Có ít nhất 2 xã thuộc 2 nhóm khác nhau; chưa có thì Blocked'], 'Một khu vực; nhóm 1; sắp xếp tăng rồi giảm',
  ['Lọc theo nhóm 1', 'Thêm lọc khu vực', 'Sắp xếp theo mức độ hoàn thành hai chiều'],
  [[1, 'Chỉ còn xã nhóm 1'], [2, 'Chỉ còn xã đúng cả hai điều kiện'], [3, 'Sắp xếp được hai chiều, thứ tự đơn điệu theo giá trị mức hoàn thành đang hiển thị (tăng: không giảm; giảm: không tăng); công thức tính mức: ghi nhận, không chấm']]);
T('TT 42 Đ5.8', 'Xã đạt cần ít nhất 4/6 chỉ số và bắt buộc đạt chỉ số 3', 'P0', 'DT', 'Business rule',
  [SO, 'Chọn từ danh sách xã: (a) đúng 4 chỉ số đạt, có chỉ số 3; (b) ≥4 đạt nhưng chỉ số 3 chưa đạt; (c) 3 chỉ số đạt. Thiếu loại nào thì loại đó Blocked'], '',
  ['Mở kết quả từng xã (a), (b), (c)'],
  [[1, '(a) Đạt; (b) Chưa đạt; (c) Chưa đạt']]);
T('D-17', 'Số lớp và lượt toàn tỉnh tăng khi một xã có lớp và điểm danh mới', 'P0', 'CROSS', 'Cross-module',
  [SO + '; ghi số lớp N0, lượt L0 toàn tỉnh và của xã A, không tester khác thao tác', LOPXA, HV], '',
  [DD, 'SO_A tải lại tổng quan'],
  [[2, 'Lượt toàn tỉnh = L0 + 1, lượt xã A tăng 1; số lớp toàn tỉnh = N0 + 1 [ASSUMPTION]']], DON_LOP);
T('', 'Cán bộ xã không mở được tổng quan toàn tỉnh', 'P0', 'AUTHZ', 'Permission',
  [SO + ', chép URL tổng quan tỉnh rồi đăng xuất (đối chứng)', XA], '', ['Dán URL đã chép'],
  [[1, 'Không xem được số liệu các xã khác']]);

F('SOTD', '65', 'Theo dõi, nhắc việc xã chậm');
const XAMOI = CHOT_DV + '. QTHT_A khởi tạo xã {T} kèm Trung tâm, tài khoản quản trị; chưa nhập số liệu, chưa mở lớp';
T('', 'Xã mới chưa nhập số liệu năm gốc và chưa mở lớp nằm trong danh sách chậm', 'P1', 'EP', 'Happy path',
  [XAMOI, SO], '', ['Mở theo dõi xã chậm cập nhật', 'Lọc chưa nhập số liệu năm gốc', 'Lọc chưa mở lớp'],
  [[2, 'Có xã {T}'], [3, 'Có xã {T}']], 'xóa xã, tài khoản đã tạo nếu cho phép');
T('', 'Gửi nhắc việc và xã nhận được', 'P0', 'EP', 'Happy path',
  [XAMOI, SO], 'Nội dung: {T:NHAC}', ['Chọn xã {T}, gửi nhắc việc theo Test Data', 'Đăng nhập tài khoản quản trị xã {T}, mở thông báo'],
  [[1, 'Báo đã gửi'], [2, 'Nhận đúng 1 nhắc việc, đúng nội dung, có thời gian gửi']], 'xóa xã, tài khoản đã tạo nếu cho phép');
T('', 'Xã khác không nhận nhắc việc gửi riêng', 'P1', 'AUTHZ', 'Permission',
  [XAMOI, SO], 'Nhắc riêng xã {T}', ['Gửi nhắc việc cho xã {T}', 'Đăng nhập tài khoản xã mới (đối chứng)', 'Đăng nhập XA_A, mở thông báo'],
  [[2, 'Có nhắc việc'], [3, 'Không có nhắc việc này']], 'xóa xã, tài khoản đã tạo nếu cho phép');
T('', 'Xã ra khỏi danh sách «chưa mở lớp» sau khi mở lớp', 'P1', 'ST', 'State transition',
  [XAMOI, SO + '; đã thấy xã {T} trong danh sách chưa mở lớp'], '', ['Quản trị xã {T} tạo tài khoản Ban giám đốc (STT 60); tài khoản đó tạo và công bố lớp {T:LOP} (thiếu giáo viên/điểm học để tạo → Blocked)', 'SO_A tải lại, lọc chưa mở lớp'],
  [[2, 'Không còn xã {T}; [ASSUMPTION] cập nhật ngay, không chờ kỳ tổng hợp']], DON_LOP + '; xã đã tạo');
T('D-31', 'Ghi nhận ngưỡng «lâu không cập nhật» và «chỉ số 3 thấp»', 'P2', 'EG', 'Business rule',
  [SO], '', ['Lọc lâu không cập nhật', 'Lọc chỉ số 3 thấp'],
  [[1, 'Ghi số ngày / cách hiển thị hệ thống đang dùng, không chấm; màn mở được, không lỗi máy chủ'], [2, 'Ghi ngưỡng hệ thống đang dùng và các xã trong danh sách, không chấm; sàn chấm: màn mở được, không lỗi máy chủ']]);

F('SOTD', '66', 'Hậu kiểm số liệu, minh chứng');
const LOPMC = 'Xã A (xã của XA_A): BGD_A tạo lớp {T} tại điểm học của thôn THON_A, giáo viên GV_A, 1 buổi = hiện tại + 10 phút, ghi danh học viên {T:HV}; sau giờ bắt đầu GV_A điểm danh Có mặt, THON_A tải 1 ảnh lớp và 1 bản chụp danh sách ký tên (ảnh mẫu, không người thật)';
const DON_HK = 'đóng/xóa yêu cầu hậu kiểm, ảnh → ' + DON_LOP;
T('', 'Chỉ định một lớp để hậu kiểm và xem đủ minh chứng', 'P0', 'EP', 'Happy path',
  [LOPMC, SO], '', ['Mở hậu kiểm, chọn xã A, chỉ định lớp {T}', 'Mở hình ảnh, danh sách ký tên, nhật ký điểm danh'],
  [[2, 'Thấy đúng ảnh, bản chụp đã tải và nhật ký có học viên, người điểm danh, thời gian']], DON_HK);
T('', 'Chọn ngẫu nhiên lớp của xã để hậu kiểm', 'P2', 'EP', 'Positive',
  [LOPMC, SO, 'CHỐT AN TOÀN: lớp chọn ngẫu nhiên có thể là của người khác → chỉ xem tên, không gửi yêu cầu giải trình, không ghi kết quả'], 'Xã A', ['Chọn xã A, bấm chọn ngẫu nhiên', 'Lặp lại 3 lần'],
  [[1, 'Ra một lớp thuộc xã A'], [2, 'Mọi lần đều là lớp của xã A']], DON_HK);
T('MVP Q18; D-32 (Q-EL-146)', 'Yêu cầu giải trình, đơn vị phản hồi kèm tệp, Sở ghi kết quả', 'P0', 'ST', 'State transition',
  [LOPMC, SO], 'Yêu cầu: {T:YC}; tệp phản hồi: PDF mẫu; kết quả: «QA-AUTOTEST đã kiểm tra»',
  ['Gửi yêu cầu giải trình', 'BGD_A mở yêu cầu, đính kèm tệp, gửi phản hồi', 'XA_A mở yêu cầu và phản hồi', 'SO_A mở phản hồi, ghi nhận kết quả', 'Mở lại hồ sơ hậu kiểm', 'BGD_A mở yêu cầu, xem kết quả kiểm tra (STT 45)'],
  [[1, 'Báo đã gửi'], [2, 'Gửi được phản hồi kèm tệp'], [3, 'UBND xã xem được yêu cầu, phản hồi; không có thao tác gửi phản hồi (Trung tâm phản hồi — D-32)'], [4, 'SO_A tải được đúng tệp'], [5, 'Lưu kết quả kiểm tra, yêu cầu, phản hồi'], [6, 'BGD_A thấy đúng kết quả đã ghi']], DON_HK);
T('STT 66; MVP Q18', 'Cán bộ Sở không sửa được số liệu lớp khi hậu kiểm', 'P0', 'AUTHZ', 'Permission',
  [LOPMC, 'Đối chứng: BGD_A mở lớp {T} thấy thao tác sửa lớp', SO], '', ['Mở lớp {T} từ màn hậu kiểm', 'Tìm thao tác sửa điểm danh, sửa lớp, xóa ảnh'],
  [[2, 'Không có thao tác sửa / xóa']], DON_HK);

// ═════════ SỞ - BÁO CÁO VÀ GIẢNG VIÊN ═════════
F('SOBC', '67', 'Tài khoản đoàn thẩm định (Sở cấp)');
const TDS = 'SO_A cấp tài khoản thẩm định {T} cho xã A, hạn D+7';
T('STT 59 cùng hành vi; D-34 (Q-EL-142)', 'Sở cấp tài khoản thẩm định cho một xã và tra cứu được', 'P0', 'EP', 'Happy path',
  [SO], 'Xã được thẩm định: xã A; hạn D+7', ['Tạo tài khoản theo Test Data', 'Đăng nhập tài khoản mới', 'Mở hồ sơ minh chứng, danh sách lớp, số liệu'],
  [[1, 'Tạo được, hiện thời hạn D+7 (hết hiệu lực 23:59 — D-34)'], [2, 'Đăng nhập được (domain đăng nhập: ghi nhận, [PENDING Q-EL-142])'], [3, 'Xem được dữ liệu xã A']], DON_TK);
T('', 'Tài khoản Sở cấp chỉ thấy xã được thẩm định và chỉ xem', 'P0', 'AUTHZ', 'Permission',
  [XA2, TDS, 'Xã A có lớp {T:XA1}, xã thứ hai có lớp {T:XA2} (đã thấy bằng tài khoản xã đó)'], '', ['Đăng nhập tài khoản thẩm định', 'Tìm {T:XA1}, rồi {T:XA2}', 'Tìm nút thêm, sửa, xóa trên dữ liệu xã A'],
  [[2, 'Thấy {T:XA1} (đối chứng); {T:XA2} 0 kết quả'], [3, 'Không có nút ghi']], DON_TK + '; ' + DON_LOP);

F('SOBC', '68', 'Tổng hợp, báo cáo toàn tỉnh');
T('', 'Tổng hợp theo kỳ, so sánh giữa các xã và khu vực', 'P1', 'EP', 'Happy path',
  [SO, 'Có số liệu của ít nhất 2 xã; chưa có thì Blocked'], 'Kỳ: năm học hiện tại',
  ['Chọn kỳ, mở tổng hợp', 'So sánh 2 xã', 'Đổi sang so sánh khu vực'],
  [[1, 'Có đủ các xã đang hoạt động; xã thiếu số liệu hiện «-»'], [2, 'Số của từng xã khớp tổng quan tỉnh cùng kỳ'], [3, 'Số khu vực = tổng các xã thuộc khu vực (với số lớp, số lượt)']]);
T('', 'Xuất báo cáo tỉnh và đối chiếu tổng', 'P1', 'EP', 'Output conformance',
  [SO], 'Kỳ: năm học hiện tại', ['Lập báo cáo nháp {T} kỳ theo Test Data rồi bấm «Tải Excel dự thảo»', 'Mở tệp', 'Cộng cột số lượt các xã'],
  [[1, 'Tải về tệp thật, không chỉ hiện thông báo; chép định dạng tệp, không chấm định dạng (D-31)'], [2, 'Tiêu đề ghi đúng kỳ; chữ Việt đủ dấu; đủ mọi xã (không chỉ trang đầu)'], [3, 'Bằng dòng tổng và bằng số trên màn hình']], 'xóa báo cáo nháp');
T('', 'Không có dữ liệu trong kỳ tương lai', 'P3', 'EG', 'Error handling',
  [SO], 'Năm học sau năm hiện tại 2 năm', ['Chọn kỳ theo Test Data', 'Lập báo cáo nháp {T} kỳ theo Test Data rồi bấm «Tải Excel dự thảo»'],
  [[1, 'Hiện «-» hoặc không có dữ liệu (không chọn được kỳ cũng chấp nhận), không lỗi'], [2, 'Không lỗi máy chủ. Ghi nhận có tải tệp hay không; nếu có tệp thì tệp ghi đúng kỳ đã chọn và không lẫn số liệu kỳ khác']], 'xóa báo cáo nháp nếu đã lập');

F('SOBC', '72', 'Giảng viên dùng chung cấp tỉnh');
const GVT = 'SO_A tạo giảng viên {T}, lĩnh vực «Kỹ năng số», đơn vị {T:DV}';
const DON_GV = 'xóa lời mời, lịch giảng → giảng viên đã tạo';
T('', 'Thêm giảng viên tỉnh và thấy ở danh sách mời của Trung tâm', 'P0', 'EP', 'Happy path',
  [SO], 'Lĩnh vực «Kỹ năng số»', ['Thêm giảng viên {T}, lưu', 'Lọc theo lĩnh vực', 'BGD_A mở mời giảng viên cấp tỉnh (STT 11)'],
  [[2, 'Có {T} đúng lĩnh vực, đơn vị'], [3, 'BGD_A thấy {T}']], DON_GV);
T('', 'Cập nhật lịch giảng và Trung tâm xem được', 'P1', 'EP', 'Positive',
  [GVT, SO], 'Buổi D+5, 08:00–10:00', ['Thêm lịch giảng cho {T}', 'BGD_A mở lịch của {T}'],
  [[2, 'Thấy D+5, 08:00–10:00']], DON_GV);
T('D-33 (Q-EL-123)', 'Tiếp nhận đề nghị mời giảng của xã', 'P0', 'ST', 'State transition',
  [GVT, 'BGD_A gửi đề nghị mời {T} cho lớp {T:LOP}, buổi D+6'], '', ['SO_A mở danh sách đề nghị', 'Chấp nhận', 'BGD_A xem trạng thái đề nghị'],
  [[1, 'Có đề nghị đúng lớp, thời gian, Trung tâm'], [3, 'Trạng thái đã chấp nhận (chép nguyên văn nhãn)']], DON_GV + '; ' + DON_LOP);
T('D-26; D-33 (Q-EL-123)', 'Chặn giảng viên bị xếp hai lớp trùng giờ', 'P0', 'DT', 'Business rule',
  [GVT, '{T} đã nhận dạy lớp {T:A} buổi D+8, 08:00–10:00'], 'Lớp {T:B} của Trung tâm, D+8, 09:00–11:00',
  ['BGD_A gửi đề nghị mời {T} cho buổi lớp B', 'SO_A chấp nhận đề nghị', 'Mở lịch giảng {T} ngày D+8', 'Đối chứng: BGD_A hủy đề nghị cũ, đổi buổi lớp B sang D+9, 09:00–11:00, gửi đề nghị mới; SO_A chấp nhận'],
  [[1, 'Gửi được, có cảnh báo trùng lịch (chép nguyên văn)'], [2, 'Bị chặn, thông báo trùng lịch'], [3, 'Ngày D+8 chỉ có buổi lớp A'], [4, 'Chấp nhận được, không cảnh báo trùng']], DON_GV + '; ' + DON_LOP);
T('', 'Trung tâm không sửa được hồ sơ giảng viên tỉnh', 'P1', 'AUTHZ', 'Permission',
  [GVT, 'Đăng nhập BGD_A'], '', ['Mở danh sách giảng viên tỉnh, mở {T}'],
  [[1, 'Chỉ xem và gửi đề nghị; không có nút sửa, xóa']], DON_GV);

// ═════════ THÔN - ĐIỂM HỌC VÀ LỊCH ═════════
F('THLH', '74', 'Điểm học tập của thôn');
const DIEM = 'Thôn của THON_A có điểm học; ghi lại toàn bộ giá trị hiện tại trước khi sửa';
const HOAN = { restore: 'nhập lại đúng địa chỉ, sức chứa, thiết bị, người phụ trách đã ghi trước case' };
T('D-09', 'Cập nhật địa chỉ, sức chứa, thiết bị, người phụ trách điểm học của thôn', 'P0', 'EP', 'Happy path',
  [TH, DIEM], 'Địa chỉ «{T}»; sức chứa 40; tivi, loa, đường truyền; người phụ trách «{T:PT}»',
  ['Mở điểm học của thôn, sửa theo Test Data, lưu', 'Tải lại', 'BGD_A mở điểm học đó'],
  [[2, 'Đúng giá trị mới'], [3, 'Trung tâm thấy cùng giá trị']], HOAN);
T('', 'Lịch sử dụng điểm học hiển thị lớp mới', 'P1', 'CROSS', 'Cross-module',
  [TH, 'BGD_A tạo lớp {T} tại điểm học của thôn, buổi D+1 08:00–10:00'], '', ['Mở lịch sử dụng của điểm học'],
  [[1, 'Có lớp {T}, ngày D+1, 08:00–10:00']], DON_LOP);
T('', 'Sức chứa 0, số âm và chữ', 'P2', 'BVA', 'Boundary',
  [TH, DIEM], '-1; 0; 1; «abc»', ['Nhập -1, lưu', 'Nhập «abc»', 'Nhập 0, lưu', 'Nhập 1, lưu'],
  [[1, '[ASSUMPTION] Bị chặn'], [2, '[ASSUMPTION] Không nhận chữ'], [3, '[ASSUMPTION — ghi nhận] Chép lại hành vi'], [4, 'Lưu được, hiện 1']], HOAN);
T('STT 103; D-09', 'Không sửa được điểm học của thôn khác', 'P0', 'AUTHZ', 'Permission',
  [TH, 'Thôn khác là thôn «QA-AUTOTEST» dùng riêng cho kiểm thử (không có → chỉ làm bước 1, không lưu thay đổi)', 'BGD_A đã mở được điểm học của thôn đó và chép URL (đối chứng); ghi giá trị hiện tại, nếu lưu được thì Failed và nhập lại giá trị cũ'], '', ['Tìm điểm học thôn khác trong danh sách', 'Dán URL đã chép'],
  [[1, 'Không có, hoặc chỉ xem'], [2, 'Không lưu được thay đổi']], { restore: 'nếu lỡ lưu được thì nhập lại giá trị đã ghi của thôn đó' });

F('THLH', '75', 'Lịch học tại điểm thôn');
const LOPTHON = 'BGD_A tạo lớp {T} tại điểm học của thôn THON_A, giáo viên GV_A';
const DON_LICH = 'xóa buổi → ' + DON_LOP;
T('D-23; D-32 (Q-EL-147); sửa + duyệt đã phủ LIC_09/10 đợt 1', 'Cán bộ thôn lập buổi mới cho lớp tại điểm mình', 'P0', 'EP', 'Happy path',
  [LOPTHON, TH], 'D+3, 08:00–10:00', ['Thêm buổi theo Test Data, gửi duyệt', 'BGD_A mở yêu cầu chờ duyệt, duyệt', 'Mở lịch D+3'],
  [[1, 'Gửi được; buổi ở trạng thái chờ Trung tâm duyệt, chưa là lịch hiệu lực (D-32)'], [2, 'Có đúng yêu cầu của buổi vừa lập, duyệt được'], [3, 'Có đúng buổi 08:00–10:00']], DON_LICH);
T('D-26; D-09', 'Thôn lập buổi trùng điểm học hoặc trùng giáo viên bị chặn', 'P0', 'DT', 'Business rule',
  [LOPTHON, 'Lớp {T} có buổi D+4 08:00–10:00', 'BGD_A tạo lớp {T:B} cùng điểm thôn THON_A, giáo viên khác GV_A', 'BGD_A tạo lớp {T:C} tại điểm thôn THON_A, giáo viên GV_A; và lớp {T:D} tại Điểm học tập trung tâm (D-15), giáo viên GV_A, buổi D+4 13:00–15:00 (1 thôn = 1 điểm học, D-09)', TH], 'Lớp B: D+4 09:00–11:00; lớp C: D+4 14:00–16:00; đối chứng lớp C: D+4 16:00–17:00',
  ['Thêm buổi 09:00–11:00 cho lớp B', 'Thêm buổi 14:00–16:00 cho lớp C', 'Thêm buổi 16:00–17:00 cho lớp C (đối chứng)', 'Mở lịch D+4 của điểm thôn'],
  [[1, 'Bị chặn, thông báo trùng điểm (chép nguyên văn)'], [2, 'Bị chặn, thông báo trùng giáo viên (chép nguyên văn)'], [3, 'Lưu / gửi duyệt được'], [4, 'Không có buổi 09:00–11:00 và 14:00–16:00']], DON_LICH);
T('D-23', 'Đề xuất đổi lịch chưa duyệt không gửi thông báo lịch mới cho học viên', 'P1', 'ST', 'State transition',
  [LOPTHON, 'Lớp có buổi D+5 08:00–10:00; BGD_A đã công bố lớp (D-24)', 'DAN_A tự đăng ký tài khoản {T:DAN} (D-11), BGD_A ghi danh', TH], 'Đổi sang 14:00–16:00',
  ['THON_A sửa giờ và gửi', 'DAN_A xem lịch, thông báo', 'BGD_A duyệt', 'DAN_A xem lại'],
  [[2, 'Vẫn 08:00–10:00, chưa có thông báo đổi'], [4, '14:00–16:00, có thông báo đổi lịch']], DON_LICH + '; ' + DON_TK);
T('STT 103', 'Không sửa được lịch lớp tại điểm của thôn khác', 'P0', 'AUTHZ', 'Permission',
  ['BGD_A tạo lớp {T} tại điểm thôn khác, buổi D+6 08:00–10:00', 'BGD_A tạo lớp {T:MINH} tại điểm thôn THON_A, giáo viên khác, buổi D+6 14:00–16:00', TH], '', ['Mở lịch, mở lớp {T:MINH}, tìm thao tác sửa giờ (đối chứng)', 'Tìm lớp {T}, thử sửa giờ'],
  [[1, 'Có thao tác sửa'], [2, 'Không thấy hoặc không có nút sửa; giờ giữ nguyên']], DON_LICH);

F('THLH', '81', 'Ảnh minh chứng buổi học');
const BUOI = [LOPTHON + ', 1 buổi bắt đầu = hiện tại + 10 phút', TH];
const DON_ANH = 'xóa ảnh đã tải → ' + DON_LOP;
T('', 'Tải ảnh lớp học và bản chụp danh sách ký tên, tự gắn thời gian, vị trí, buổi', 'P0', 'EP', 'Happy path',
  [...BUOI, 'Thiết bị cho phép định vị'], '2 ảnh JPG mẫu (không có người thật, không dữ liệu cá nhân)',
  ['Sau giờ bắt đầu, mở buổi học, chụp/tải ảnh lớp', 'Tải bản chụp danh sách ký tên', 'Tải lại, mở từng ảnh'],
  [[3, 'Đủ 2 ảnh; mỗi ảnh có thời gian trùng giờ tester ghi lúc tải, có vị trí, đúng tên lớp và buổi']], DON_ANH);
T('STT 66', 'Ảnh của thôn hiển thị ở Trung tâm đúng buổi', 'P1', 'CROSS', 'Cross-module',
  [...BUOI, 'THON_A đã tải 1 ảnh cho buổi'], '', ['BGD_A mở lớp {T}, mở minh chứng của buổi'],
  [[1, 'Thấy đúng ảnh, đúng buổi']], DON_ANH);
T('D-31', 'Tải ảnh khi từ chối quyền định vị', 'P2', 'EG', 'Error handling',
  [...BUOI, 'Trình duyệt đã chặn quyền vị trí'], '1 ảnh JPG', ['Sau giờ bắt đầu, tải ảnh', 'Mở lại ảnh'],
  [[1, 'Không trắng trang, không treo; cho lưu hay chặn: ghi nhận, chép thông báo, không chấm'], [2, 'Nếu lưu: vị trí trống, không hiện vị trí bịa; thời gian, buổi vẫn đúng']], DON_ANH);
T('D-29; D-31', 'Không nhận tệp không phải ảnh', 'P2', 'EP', 'Validation',
  BUOI, 'Một tệp văn bản .txt; đối chứng một tệp .jpg', ['Tải tệp .txt', 'Tải tệp .jpg'],
  [[1, 'Bị từ chối, có thông báo (chỉ nhận loại tệp cho phép)'], [2, 'Tải được']], DON_ANH);
T('STT 103', 'Không tải ảnh cho buổi của thôn khác', 'P0', 'AUTHZ', 'Permission',
  ['BGD_A tạo lớp {T} tại điểm thôn khác và lớp {T:MINH} tại điểm thôn THON_A (giáo viên khác nhau), mỗi lớp 1 buổi = hiện tại + 10 phút', TH], '', ['Sau giờ bắt đầu, mở buổi của {T:MINH}, tìm nút tải ảnh (đối chứng)', 'Tìm lớp {T} để tải ảnh'],
  [[1, 'Có nút tải ảnh'], [2, 'Không thấy lớp hoặc không có nút tải ảnh']], DON_ANH);

// ═════════ THÔN - THÔNG BÁO VÀ TIỆN ÍCH ═════════
F('THTI', '84', 'Thông báo, nhắc lịch của thôn');
const DANTHON = CHOT_TIN + '. DAN_A tự đăng ký tài khoản {T:DAN} bằng số thử, thuộc thôn của THON_A (D-11)';
const DON_TB = 'xóa/thu hồi thông báo, tệp âm thanh nếu cho phép; ' + DON_TK;
T('', 'Gửi thông báo trong ứng dụng tới người dân thôn mình', 'P0', 'EP', 'Happy path',
  [DANTHON, TH], 'Tiêu đề và nội dung «{T}»; kênh: ứng dụng', ['Tạo thông báo, chọn kênh, gửi', 'DAN_A mở thông báo'],
  [[1, 'Báo đã gửi'], [2, 'DAN_A nhận đúng 1 thông báo, đúng nội dung, đủ dấu']], DON_TB);
T('STT 106', 'Gửi qua SMS, Zalo OA, Tammi OA được ghi vào thống kê', 'P1', 'EP', 'Positive',
  [DANTHON, TH, 'Kênh SMS, Zalo OA, Tammi OA đã cấu hình tài khoản thử; kênh chưa có thì kênh đó Blocked', 'QTHT_A ghi số tin tháng này của xã theo từng kênh trước khi gửi; không ai khác gửi tin trong xã'], 'Nội dung «{T}»',
  ['Gửi lần lượt từng kênh', 'QTHT_A mở thống kê tin theo kênh, xã, tháng'],
  [[1, 'Mỗi kênh có trạng thái gửi (thực nhận trên máy: ghi nhận)'], [2, 'Số tin mỗi kênh = số đã ghi + số người nhận của kênh đó [ASSUMPTION — 1 người 1 tin, nội dung ngắn]']], DON_TB);
T('STT 103', 'Người dân thôn khác không nhận thông báo', 'P0', 'AUTHZ', 'Permission',
  [DANTHON, 'DAN_B tự đăng ký {T:DANB} thuộc thôn khác', TH], '', ['Gửi thông báo «{T}»', 'DAN_A mở thông báo (đối chứng)', 'DAN_B mở thông báo'],
  [[2, 'Có'], [3, 'Không có']], DON_TB);
T('', 'Tải tệp âm thanh thông báo cho loa truyền thanh', 'P1', 'EP', 'Positive',
  [TH], 'Tệp MP3 mẫu 10 giây', ['Tải tệp lên thông báo {T}', 'Tải lại, nghe / tải tệp về'],
  [[2, 'Tệp nghe được, đúng tên, đúng dung lượng']], DON_TB);
T('D-29', 'Không nhận tệp không phải âm thanh', 'P2', 'EP', 'Validation',
  [TH], 'Tệp .txt; đối chứng .mp3', ['Tải tệp .txt', 'Tải tệp .mp3'],
  [[1, 'Bị từ chối, tệp .txt không được đính vào thông báo'], [2, 'Tải được; định dạng, dung lượng cho phép: ghi theo UI, không chấm']], DON_TB);
T('', 'Không gửi thông báo nội dung rỗng', 'P2', 'EG', 'Validation',
  [DANTHON, TH], 'Nội dung: trống; các trường khác hợp lệ', ['Đọc dấu * của nội dung; điền hợp lệ các trường khác, để trống nội dung, gửi', 'DAN_A mở thông báo'],
  [[1, 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường nội dung, giữ form, không gửi. Không hiện lỗi hoặc vẫn gửi → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION — quy tắc chung] Bị chặn'], [2, 'Không nhận thông báo']], DON_TK);
T('STT 75', 'Người dân nhận nhắc lịch học', 'P1', 'CROSS', 'Cross-module',
  [DANTHON, 'BGD_A tạo lớp {T} tại điểm thôn, buổi D+1 08:00–10:00, ghi danh DAN_A', TH], '', ['Gửi nhắc lịch cho lớp', 'DAN_A mở thông báo'],
  [[2, 'Có nhắc lịch ghi đúng tên lớp, D+1 08:00']], DON_LOP + '; ' + DON_TB);

F('THTI', '85', 'Tìm kiếm (thôn)');
T('D-23', 'Cán bộ thôn tìm được lớp và học viên theo từ khóa, gồm học viên thôn khác', 'P1', 'EP', 'Happy path',
  ['BGD_A tạo lớp {T} tại điểm thôn; hồ sơ {T:HV1} thôn mình và {T:HV2} thôn khác', TH], 'Từ khóa {T}', ['Tìm theo từ khóa', 'Lọc loại Học viên'],
  [[1, 'Có lớp và học viên'], [2, 'Có cả HV1 và HV2 (D-23: thấy tất cả học viên)']], DON_LOP);
T('D-23; D-30; STT 103', 'Cán bộ thôn xem được nhưng không sửa được học viên thôn khác', 'P1', 'AUTHZ', 'Permission',
  ['BGD_A tạo hồ sơ {T:HV2} thuộc thôn khác', TH], 'Đổi số điện thoại thử', ['Mở {T:HV2} từ kết quả tìm kiếm', 'Thử sửa, lưu', 'Tải lại, mở {T:HV2}'],
  [[1, 'Xem được hồ sơ {T:HV2}'], [2, 'Không sửa được: không có nút sửa hoặc lưu bị chặn'], [3, 'Số điện thoại giữ giá trị cũ']], 'xóa hồ sơ đã tạo');
T('', 'Kết quả tìm của thôn không có chức năng ngoài quyền', 'P2', 'AUTHZ', 'Permission',
  ['BGD_A lưu nháp tin {T} (chưa công bố); BGD_A tìm {T} thấy tin (đối chứng; không thấy → Blocked)', 'BGD_A tạo lớp {T:LOP} tại điểm thôn THON_A', TH], '', ['Tìm {T}'],
  [[1, 'Có lớp {T:LOP}; [ASSUMPTION — kết quả giới hạn theo quyền, thôn không quản trị tin] không có tin nháp {T}']], 'xóa tin nháp, lớp đã tạo');

F('THTI', '86', 'Hướng dẫn và hỗ trợ (thôn)');
T('STT 63 cùng hành vi', 'Cán bộ thôn xem video hướng dẫn đúng vai trò', 'P2', 'EP', 'Happy path',
  [TH], '', ['Mở Hướng dẫn sử dụng, phát một video'], [[1, 'Video dành cho vai cán bộ thôn phát được (chưa có nội dung thì Blocked)']]);
T('STT 63 cùng hành vi; D-33 (Q-EL-143)', 'Cán bộ thôn gửi và theo dõi yêu cầu hỗ trợ của mình', 'P2', 'EP', 'Happy path',
  [TH, 'XA_A đã gửi một yêu cầu {T:XA}'], 'Nội dung {T:THON}', ['Gửi yêu cầu theo Test Data', 'Mở danh sách yêu cầu'],
  [[2, 'Có {T:THON} trạng thái «Mới» (D-33); không có {T:XA} [ASSUMPTION — chỉ thấy yêu cầu của mình]']], 'đóng/xóa 2 yêu cầu nếu cho phép');

// ═════════ DÂN - ĐỀ XUẤT VÀ KHẢO SÁT ═════════
F('DNKS', '92', 'Đề xuất nhu cầu, khảo sát');
const DANKS = 'DAN_A tự đăng ký tài khoản {T:DAN} trên portal Trung tâm (bypass OTP, D-11; dùng ngay, D-22)';
const PHIEU = 'BGD_A tạo và gửi phiếu khảo sát {T:KS} gồm 1 câu chọn bắt buộc, 1 câu tự do, đối tượng chỉ gồm người dân thử (CHỐT AN TOÀN: không giới hạn được đối tượng và có người dân ngoài đợt thử → không gửi, Blocked)';
const DON_KS = 'xóa trả lời, phiếu, đề xuất nếu cho phép; ' + DON_TK;
T('', 'Người dân đề xuất chủ đề muốn học', 'P0', 'EP', 'Happy path',
  [DANKS], 'Chủ đề: {T}', ['Mở đề xuất nhu cầu học tập, nhập chủ đề, gửi', 'BGD_A mở danh sách đề xuất / tổng hợp nhu cầu'],
  [[1, 'Báo đã gửi'], [2, 'Có đúng 1 đề xuất {T}']], DON_KS);
T('', 'Người dân trả lời phiếu khảo sát Trung tâm gửi', 'P0', 'EP', 'Happy path',
  [DANKS, PHIEU], 'Câu chọn: đáp án 1; câu tự do: «Tôi muốn học tin học buổi tối»', ['DAN_A mở phiếu {T:KS}, trả lời, gửi', 'BGD_A mở kết quả phiếu'],
  [[1, 'Báo đã gửi'], [2, 'Có 1 lượt trả lời, đúng đáp án, đủ dấu']], DON_KS);
T('', 'Không gửi được phiếu khi bỏ trống câu bắt buộc', 'P1', 'EG', 'Validation',
  [DANKS, PHIEU], 'Bỏ trống câu chọn; các câu khác hợp lệ', ['DAN_A mở phiếu, kiểm câu chọn bắt buộc có dấu *', 'DAN_A điền hợp lệ các câu khác, bỏ trống câu chọn, gửi', 'BGD_A mở kết quả'],
  [[1, 'Câu bắt buộc có dấu *; thiếu * → Failed'], [2, 'Báo lỗi tại câu thiếu, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'], [3, '0 lượt trả lời']], DON_KS);
T('', 'Không gửi đề xuất rỗng', 'P2', 'EG', 'Validation',
  [DANKS], 'Chủ đề: chỉ gồm khoảng trắng; các trường khác hợp lệ', ['Đọc dấu * của chủ đề; điền hợp lệ các trường khác, nhập chủ đề chỉ khoảng trắng, gửi', 'BGD_A mở danh sách đề xuất'],
  [[1, 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường chủ đề, giữ form, không gửi. Không hiện lỗi hoặc vẫn gửi → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION — quy tắc chung] Bị chặn'], [2, 'Không có đề xuất mới của DAN_A']], DON_KS);
T('D-31', 'Ghi nhận khi trả lời cùng phiếu lần thứ hai', 'P2', 'ST', 'State transition',
  [DANKS, PHIEU, 'DAN_A đã trả lời một lần'], '', ['DAN_A mở lại phiếu, thử gửi lần hai', 'BGD_A mở kết quả', 'Mở danh sách phiếu trả lời hệ thống đang lưu, đếm và đối chiếu với số tổng hợp'],
  [[1, 'Ghi nhận chặn / sửa được / gửi thêm, không chấm; không lỗi máy chủ'], [3, 'Số liệu tổng hợp khớp số phiếu hệ thống đang lưu']], DON_KS);
T('', 'Người ngoài đối tượng nhận phiếu không thấy phiếu', 'P1', 'AUTHZ', 'Permission',
  [DANKS, 'DAN_B tự đăng ký {T:DANB} thuộc thôn khác', PHIEU + ' (chỉ thôn của DAN_A; phiếu không chọn được đối tượng thì Blocked)'], '',
  ['DAN_A mở danh sách khảo sát (đối chứng)', 'DAN_B mở danh sách khảo sát'], [[1, 'Có {T:KS}'], [2, 'Không có {T:KS}']], DON_KS);

// ═════════ QT - ĐƠN VỊ VÀ TÀI KHOẢN ═════════
F('QTDV', '102', 'Xã, Trung tâm, tài khoản quản trị');
const DV = CHOT_DV + '. QTHT_A khởi tạo xã {T}, Trung tâm {T:TT}, tài khoản quản trị {T:QTX}';
const DON_DV = 'khóa/xóa tài khoản → Trung tâm → xã đã tạo (đơn vị không xóa được thì khóa nếu có chức năng khóa, ghi CLEANUP_FAILED — D-31)';
T('MVP #1', 'Khởi tạo xã, Trung tâm và cấp tài khoản quản trị', 'P0', 'EP', 'Happy path',
  [CHOT_DV, QT], 'Xã {T}; Trung tâm {T:TT}', ['Tạo xã, Trung tâm, tài khoản quản trị, lưu', 'Mở danh sách đơn vị', 'Đăng nhập tài khoản quản trị xã mới'],
  [[2, 'Có xã, Trung tâm liên kết đúng, đúng 1 bản ghi mỗi loại'], [3, 'Đăng nhập được, chỉ thấy dữ liệu xã mới (rỗng)']], DON_DV);
T('STT 103', 'Cập nhật tên đơn vị, số liệu cũ giữ nguyên', 'P1', 'EP', 'Positive',
  [DV, 'Quản trị xã mới tạo tài khoản Ban giám đốc, giáo viên (STT 60); Trung tâm mới có 1 lớp {T:LOP}, buổi đã bắt đầu, giáo viên đó điểm danh 1 học viên; thiếu → Blocked', 'Ghi số lớp, lượt'], 'Tên mới {T:DOI}', ['Đổi tên xã, lưu', 'Mở số liệu của xã'],
  [[2, 'Tên mới; số lớp, lượt không đổi']], DON_LOP + '; ' + DON_DV);
T('MVP Q6; D-33 (Q-EL-151)', 'Sáp nhập hai xã kiểm thử, giữ số liệu năm trước', 'P0', 'ST', 'State transition',
  [CHOT_DV, 'QTHT_A tạo hai xã {T:A}, {T:B} kèm Trung tâm, tài khoản quản trị, Ban giám đốc, giáo viên', 'Mỗi xã có 1 lớp đang mở, đã điểm danh 1 học viên; ghi số liệu từng xã; tuyệt đối không dùng xã có sẵn', 'Trước khi xác nhận sáp nhập: màn xác nhận chỉ liệt kê đúng {T:A}, {T:B}; có đơn vị khác → hủy, Blocked (thao tác không hoàn tác được)'], 'Sáp nhập B vào A (A là đơn vị tiếp nhận), hiệu lực hôm nay',
  ['QTHT_A mở STT 102, chọn sáp nhập, chọn đơn vị tiếp nhận A, xác nhận', 'Mở số liệu xã A và kỳ trước sáp nhập', 'Đăng nhập tài khoản xã A, tìm lớp của B'],
  [[1, 'Chọn được đơn vị tiếp nhận và thực hiện được (D-33)'], [2, 'Số liệu đã ghi của A, B còn đủ; số liệu cũ giữ tên đơn vị cũ; không mất, không cộng trùng'], [3, 'Lớp đang mở của B đi theo, thuộc đơn vị tiếp nhận A']], DON_LOP + '; ' + DON_DV);
T('', 'Không khởi tạo trùng xã', 'P1', 'EG', 'Negative',
  [DV, QT], 'Cùng mã với xã {T}, tên khác {T:2}', ['Tạo xã lần hai, lưu', 'Tìm {T}'],
  [[1, '[ASSUMPTION — trùng mã] Bị chặn, có thông báo'], [2, 'Chỉ 1 xã']], DON_DV);
T('D-32 (Q-EL-38)', 'Không tạo được Trung tâm công lập thứ hai cho cùng một xã', 'P2', 'EG', 'Business rule',
  [DV, QT], '{T:TT2} (công lập)', ['Tạo thêm Trung tâm cho xã {T}, lưu', 'Mở danh sách đơn vị'],
  [[1, 'Bị chặn, có thông báo (mỗi xã một Trung tâm công lập — D-32)'], [2, 'Xã {T} chỉ có 1 Trung tâm {T:TT}']], DON_DV);
T('STT 102; MVP Q9; D-33 (Q-EL-151)', 'Sáp nhập hai thôn kiểm thử, giữ hồ sơ và số liệu cũ', 'P1', 'ST', 'State transition',
  [CHOT_DV, 'QTHT_A tạo xã {T} kèm Trung tâm, tài khoản Ban giám đốc, giáo viên; hai thôn {T:A}, {T:B}', 'Mỗi thôn có 1 học viên đã điểm danh 1 buổi trong lớp đang mở; ghi số lượt từng thôn; không dùng thôn có sẵn'], 'Sáp nhập thôn B vào thôn A (A là đơn vị tiếp nhận), hiệu lực hôm nay',
  ['Chọn sáp nhập, chọn đơn vị tiếp nhận A; kiểm màn xác nhận chỉ gồm 2 thôn của case rồi xác nhận', 'Mở số liệu của xã và của kỳ trước sáp nhập', 'Mở hồ sơ học viên của thôn B và lớp đang mở'],
  [[1, 'Thực hiện được (D-33)'], [2, 'Tổng lượt không mất, không cộng trùng; số liệu cũ giữ tên thôn cũ'], [3, 'Hồ sơ còn, thuộc thôn tiếp nhận; lớp đang mở đi theo thôn tiếp nhận']], DON_LOP + '; ' + DON_DV);
T('', 'Cán bộ Sở và cán bộ xã không khởi tạo được đơn vị', 'P0', 'AUTHZ', 'Permission',
  [QT + ', chép URL màn tạo đơn vị rồi đăng xuất (đối chứng)', 'Có SO_A, XA_A'], '{T}', ['SO_A dán URL, thử tạo', 'XA_A dán URL, thử tạo', 'QTHT_A tìm {T}'],
  [[1, 'Bị chặn [ASSUMPTION — SO_A không kiêm quản trị]'], [2, 'Bị chặn'], [3, '0 dòng']], 'xóa đơn vị nếu lỡ tạo');

F('QTDV', '103', 'Người dùng, phân quyền');
const TKQ = 'QTHT_A tạo tài khoản {T}';
T('', 'Tạo, cập nhật tài khoản và phân quyền theo ba cấp', 'P0', 'EP', 'Happy path',
  [QT], '{T:TINH} cấp tỉnh (cán bộ Sở); {T:XA} cấp xã; {T:THON} cấp thôn',
  ['Tạo 3 tài khoản theo cấp và vai trò', 'Sửa tên hiển thị tài khoản xã, lưu', 'Đăng nhập lần lượt 3 tài khoản'],
  [[2, 'Tên mới được lưu'], [3, 'Tỉnh thấy nhiều hơn một xã; tài khoản xã chỉ thấy xã mình; tài khoản thôn chỉ thấy lớp, điểm học của thôn mình (học viên: theo D-23); môi trường chỉ có một xã/thôn thì vế phạm vi Blocked']], DON_TK);
T('STT 60; cùng hành vi khóa/mở', 'Quản trị hệ thống khóa và mở khóa tài khoản cấp tỉnh', 'P0', 'ST', 'State transition',
  [QT, TKQ + ' vai cán bộ Sở, đã đăng nhập được'], '', ['Khóa', 'Đăng nhập tài khoản đó', 'Mở khóa', 'Đăng nhập lại'],
  [[2, 'Bị từ chối'], [4, 'Đăng nhập được']], DON_TK);
T('D-13', 'Tài khoản xã, thôn không đăng nhập được trên domain Sở', 'P1', 'DT', 'Permission',
  ['Có SO_A, XA_A, THON_A'], 'Domain Sở', ['Đăng nhập SO_A (đối chứng)', 'Đăng nhập XA_A', 'Đăng nhập THON_A'],
  [[1, 'Vào được'], [2, 'Không vào được dữ liệu cổng Sở'], [3, 'Không vào được dữ liệu cổng Sở']]);
T('MVP #3', 'Người kiêm nhiệm hai xã chỉ có quyền theo từng phân công; thu hồi một xã vẫn vào được xã còn lại', 'P0', 'DT', 'Business rule',
  [QT, TKQ + ', phân công ở hai xã kiểm thử: xã A vai cán bộ Trung tâm, xã B vai cán bộ thôn (D-23 không tạo lớp)'], '',
  ['Đăng nhập, thao tác ở xã A rồi xã B', 'QTHT_A thu hồi phân công xã A', 'Đăng nhập lại'],
  [[1, 'Ở A có nút tạo lớp; ở B không có'], [3, 'Không còn dữ liệu xã A; vẫn vào được xã B']], DON_TK);
T('', 'Phạm vi xã: cán bộ xã không thấy dữ liệu xã khác qua URL', 'P0', 'AUTHZ', 'Permission',
  [XA2, 'Lớp {T:XA2} ở xã thứ hai; tài khoản xã đó mở được và chép URL chi tiết (đối chứng)', XA], '', ['Dán URL đã chép'],
  [[1, 'Không xem được lớp']], DON_LOP);
T('', 'Đổi mã đơn vị trong request không lấy được dữ liệu xã khác', 'P0', 'AUTHZ', 'Permission',
  ['Chỉ chạy khi người dùng gọi tên lane security trong lượt chạy; chưa gọi → Not test', XA, XA2, 'Lớp {T:XA2} ở xã thứ hai'], 'Đổi id xã/lớp sang id của {T:XA2}',
  ['Mở F12 Network, tick Preserve log, mở chi tiết một lớp của xã mình', 'Phát lại request với id của {T:XA2}'],
  [[2, '4xx, hoặc 2xx không chứa dữ liệu xã khác; có dữ liệu xã khác → Failed']], DON_LOP);
T('', 'Không tạo tài khoản khi thiếu cấp hoặc đơn vị', 'P2', 'EG', 'Validation',
  [QT], 'Cấp xã nhưng không chọn xã; các trường khác hợp lệ', ['Mở form tạo tài khoản, kiểm nhãn cấp hoặc đơn vị có dấu *', 'Điền hợp lệ các trường khác, bỏ trống xã, lưu form', 'Tìm {T}'],
  [[1, 'Nhãn trường bắt buộc có dấu *; thiếu * → Failed'], [2, 'Báo lỗi tại trường thiếu, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'], [3, '0 dòng']], 'xóa tài khoản nếu lỡ tạo');

// ═════════ QT - DANH MỤC VÀ KÊNH TIN ═════════
F('QTCH', '104', 'Danh mục, biểu mẫu');
const DM = CHOT_DM + '. QTHT_A thêm mục {T} vào danh mục lĩnh vực';
const DON_DM = 'gỡ khỏi bản ghi đang dùng → xóa mục danh mục / mẫu đã tạo';
T('', 'Thêm lĩnh vực, loại tài liệu và thấy ở màn sử dụng', 'P0', 'EP', 'Happy path',
  [QT], 'Lĩnh vực {T:LV}; loại tài liệu {T:LTL}', ['Thêm 2 mục, lưu', 'BGD_A mở form chủ đề học tập (STT 7)', 'BGD_A mở form thêm tài liệu'],
  [[2, 'Chọn được {T:LV}'], [3, 'Chọn được {T:LTL}']], DON_DM);
T('', 'Đổi tên mục đang được dùng, bản ghi cũ hiện tên mới', 'P1', 'CROSS', 'Cross-module',
  [DM, 'BGD_A tạo chủ đề {T:CD} thuộc lĩnh vực đó'], 'Tên mới {T:DOI}', ['QTHT_A đổi tên, lưu', 'BGD_A mở chủ đề'],
  [[2, '[ASSUMPTION — danh mục tham chiếu theo mã] Hiện tên mới, liên kết không mất']], DON_DM);
T('D-31', 'Xóa mục danh mục đang được dùng', 'P1', 'ST', 'State transition',
  [DM, 'BGD_A tạo chủ đề {T:CD} thuộc lĩnh vực đó'], '', ['QTHT_A xóa mục', 'BGD_A mở chủ đề'],
  [[1, 'Chặn xóa hoặc ẩn mục đều đạt; ghi cách hệ xử lý'], [2, 'Chủ đề vẫn mở được, không mất dữ liệu, không lỗi máy chủ']], DON_DM);
T('', 'Không tạo trùng tên trong cùng danh mục', 'P2', 'EG', 'Negative',
  [DM, QT], 'Cùng tên {T}', ['Thêm lần hai, lưu', 'Tìm {T}'],
  [[1, '[ASSUMPTION — quy tắc chung] Bị chặn'], [2, '1 mục']], DON_DM);
T('', 'Thêm và điều chỉnh mẫu sổ, giấy chứng nhận, báo cáo', 'P1', 'EP', 'Positive',
  [CHOT_DM + '; không đặt mẫu thử làm mẫu đang áp dụng', QT, 'Ghi tên, ngày cập nhật của các mẫu cùng loại đang có'], 'Tệp mẫu {T} (không dữ liệu cá nhân)', ['Thêm mẫu mới, lưu', 'Sửa mẫu vừa thêm bằng tệp bản 2, lưu', 'BGD_A mở danh sách mẫu, tải mẫu {T}', 'Đối chiếu các mẫu có sẵn với ghi chép'],
  [[3, 'Tải được bản 2'], [4, 'Mẫu có sẵn không đổi, mẫu đang áp dụng không đổi']], DON_DM);
T('', 'Sở, xã không sửa được danh mục dùng chung', 'P0', 'AUTHZ', 'Permission',
  [QT + ', chép URL màn danh mục rồi đăng xuất (đối chứng)', 'Có SO_A, XA_A'], '', ['SO_A dán URL, thử thêm {T}', 'XA_A dán URL, thử thêm {T}', 'QTHT_A tìm {T}'],
  [[1, 'Bị chặn [ASSUMPTION — SO_A không kiêm quản trị]'], [2, 'Bị chặn'], [3, '0 dòng']], DON_DM);

F('QTCH', '106', 'Kênh gửi tin nhắn');
const KENH = 'CHỐT AN TOÀN: chỉ đổi hạn mức của xã kiểm thử «QA-AUTOTEST» (có cán bộ thôn thử để gửi tin), không đổi xã người khác đang dùng; ghi hạn mức, số đã dùng trước khi sửa; không có xã kiểm thử → Blocked';
const KENH_TINH = 'CHỐT AN TOÀN: kênh và tài khoản gửi là cấu hình chung cả tỉnh — chỉ chạy khi QA/Dev xác nhận khung giờ không ai gửi tin (Q-EL-157); kênh đã có tài khoản kết nối sẵn → không ngắt, không ghi đè (không đọc lại được khóa), vế kết nối Blocked; ghi việc gán kênh của từng loại tin trước khi sửa';
const DON_KENH = { restore: 'trả hạn mức của xã kiểm thử về giá trị đã ghi' };
const DON_KENH_TINH = { restore: 'trả việc gán kênh về như đã ghi; ngắt tài khoản thử do case kết nối' };
T('', 'Thiết lập kênh cho từng loại tin và kết nối tài khoản gửi', 'P0', 'EP', 'Happy path',
  [QT, KENH_TINH, 'Có tài khoản gửi tin thử của SMS / Zalo OA / Tammi OA do Dev cấp; chưa có thì Blocked'], 'Loại tin thông báo lịch: ứng dụng + SMS',
  ['Gán kênh cho loại tin, lưu', 'Kết nối tài khoản thử, kiểm trạng thái', 'Tải lại'],
  [[2, 'Trạng thái đã kết nối; không hiện lại khóa bí mật dạng rõ [ASSUMPTION]'], [3, 'Cấu hình giữ nguyên']], DON_KENH_TINH);
T('', 'Đặt hạn mức tin cho xã', 'P1', 'EP', 'Positive',
  [QT, KENH], 'Hạn mức: 100', ['Đặt hạn mức xã kiểm thử = 100, lưu', 'Tải lại'],
  [[2, 'Hạn mức 100; hiện số đã dùng']], DON_KENH);
T('D-33 (Q-EL-153)', 'Gửi tin khi đã dùng hết hạn mức', 'P0', 'BVA', 'Boundary',
  [QT, KENH, CHOT_TIN, 'Xã kiểm thử đã dùng = U; cán bộ thôn của xã đó đăng nhập được; người nhận là số thử của tài khoản dân thử thuộc thôn đó', 'Kênh SMS thử hoạt động'], 'Hạn mức = U + 1',
  ['Đặt hạn mức theo Test Data', 'Cán bộ thôn xã kiểm thử gửi 1 SMS tới 1 số thử', 'Cán bộ thôn gửi thêm 1 SMS tới số đó', 'Cán bộ thôn gửi 1 thông báo trong ứng dụng tới tài khoản dân thử', 'QTHT_A mở thống kê'],
  [[2, 'Gửi được (đúng hạn mức)'], [3, 'Bị chặn, SMS không gửi đi (D-33); chép thông báo. Zalo OA, Tammi OA cùng quy tắc, case này chỉ thử SMS'], [4, 'Vẫn gửi được, tài khoản dân nhận trong ứng dụng'], [5, 'Số SMS đã dùng = U + 1']], DON_KENH);
T('', 'Hạn mức âm hoặc chữ bị từ chối', 'P2', 'EG', 'Validation',
  [QT, KENH], '-1; «abc»', ['Nhập -1, lưu', 'Nhập «abc», lưu', 'Tải lại'],
  [[1, '[ASSUMPTION] Bị chặn'], [2, '[ASSUMPTION] Không nhận'], [3, 'Hạn mức giữ giá trị cũ']], DON_KENH);
T('', 'Thống kê số tin theo kênh, xã, tháng khớp số tin đã gửi', 'P1', 'CROSS', 'Cross-module',
  [QT, CHOT_TIN, 'Trước khi gửi ghi số tin SMS của xã kiểm thử: tháng này S0, tháng trước P0; không ai khác gửi'], '', ['Cán bộ thôn xã kiểm thử gửi 1 SMS tới 2 số thử', 'QTHT_A mở thống kê, lọc SMS, xã, tháng hiện tại', 'Lọc tháng trước'],
  [[2, 'S0 + 2'], [3, 'Vẫn = P0']]);
T('', 'Cán bộ xã không đổi được hạn mức và tài khoản gửi', 'P0', 'AUTHZ', 'Permission',
  [QT + ', chép URL màn cấu hình kênh rồi đăng xuất (đối chứng)', XA, KENH], '', ['XA_A dán URL, thử sửa hạn mức', 'QTHT_A mở lại cấu hình'],
  [[1, 'Bị chặn'], [2, 'Hạn mức không đổi']], DON_KENH);

// ═════════ QT - NHẬT KÝ VÀ DỮ LIỆU ═════════
F('QTDL', '107', 'Nhật ký, sao lưu, kết xuất');
const NK = 'BGD_A tạo hồ sơ {T:HV}, sửa số điện thoại thử, rồi xóa; ghi giờ từng thao tác';
T('', 'Tra cứu nhật ký thêm, sửa, xóa có người thực hiện và thời gian', 'P0', 'EP', 'Happy path',
  [NK, QT], 'Lọc: hôm nay, người BGD_A', ['Mở nhật ký, lọc theo Test Data', 'Mở 3 bản ghi của {T:HV}'],
  [[2, 'Đủ 3 thao tác thêm, sửa, xóa; đúng người, thời gian, đúng thứ tự [ASSUMPTION: hồ sơ học viên thuộc phạm vi ghi nhật ký]']], 'xóa hồ sơ nếu còn');
T('MVP #16; D-20', 'Nhật ký ghi đổi quyền, khóa lớp và xác nhận số liệu', 'P0', 'DT', 'Business rule',
  ['QTHT_A tạo tài khoản {T:TK} rồi đổi quyền', 'BGD_A tạo lớp {T} (GV_A, 1 buổi = hiện tại + 10 phút); sau giờ bắt đầu GV_A kết thúc lớp, BGD_A khóa (D-20)', CHOT_HS + ' (không đủ điều kiện → chỉ vế xác nhận Blocked)', 'LDXA_A xác nhận số liệu của kỳ kiểm thử', QT], '',
  ['Lọc nhật ký hôm nay'],
  [[1, 'Có 3 sự kiện đổi quyền, khóa lớp, xác nhận, đúng người và thời gian']], DON_TK + '; ' + DON_LOP);
T('', 'Người dùng không sửa, xóa được dòng nhật ký', 'P1', 'AUTHZ', 'Permission',
  [QT], '', ['Mở nhật ký, tìm nút sửa / xóa trên dòng và hàng loạt'], [[1, '[ASSUMPTION] Không có thao tác sửa, xóa']]);
T('D-13', 'Kết xuất toàn bộ dữ liệu tỉnh ra tệp', 'P1', 'EP', 'Positive',
  [QT, 'Môi trường chỉ có dữ liệu mẫu (D-13)', 'BGD_A tạo lớp {T} với 2 học viên {T:H1}, {T:H2} đã ghi danh'], '', ['Chạy kết xuất', 'Tải tệp, mở', 'Tìm {T}'],
  [[2, 'Tệp mở được, chữ Việt đủ dấu'], [3, 'Có 1 bản ghi lớp {T} và 2 bản ghi ghi danh của lớp đó']], DON_LOP + '; xóa tệp kết xuất khỏi máy test');
T('', 'Sao lưu định kỳ tự động có bản ghi theo dõi', 'P2', 'EG', 'Positive',
  [QT, 'Chức năng có màn danh sách bản sao lưu; không có thì Blocked, hỏi Dev'], '', ['Mở danh sách bản sao lưu'],
  [[1, 'Có bản sao lưu gần nhất kèm thời gian, trạng thái (chu kỳ: ghi nhận, Q-EL-154)']]);
T('MVP Q8; Q-EL-154', 'Khôi phục dữ liệu từ bản sao lưu trên môi trường riêng', 'P1', 'ST', 'State transition',
  [QT, 'CHỐT AN TOÀN: chỉ chạy trên môi trường khôi phục riêng do Dev xác nhận bằng văn bản; kiểm URL đang mở không thuộc 4 domain UAT (D-13); trên UAT dùng chung → Not test', 'Tạo lớp {T:A}, chạy sao lưu (không chạy tay được thì chờ bản tự động sau lúc tạo A; không có → Blocked), rồi tạo lớp {T:B}'], '',
  ['Khôi phục về bản sao lưu vừa tạo', 'Tìm {T:A}, {T:B}', 'Mở nhật ký'],
  [[2, 'Có A, không còn B'], [3, 'Có ghi nhận thao tác khôi phục [ASSUMPTION]']], 'xóa lớp A');
T('', 'Cán bộ xã không tra cứu nhật ký hay kết xuất dữ liệu tỉnh', 'P0', 'AUTHZ', 'Permission',
  [QT + ', chép URL màn nhật ký, kết xuất, sao lưu/khôi phục rồi đăng xuất (đối chứng)', XA], '', ['Dán URL nhật ký', 'Dán URL kết xuất', 'Dán URL sao lưu/khôi phục — chỉ xem, tuyệt đối không bấm khôi phục'],
  [[1, 'Bị chặn'], [2, 'Bị chặn, không tải được tệp'], [3, 'Bị chặn, không thấy danh sách bản sao lưu']]);

F('QTDL', '108', 'Bảo vệ dữ liệu cá nhân');
const DANDL = 'DAN_A tự đăng ký tài khoản {T:DAN}, tự tích ô đồng ý xử lý dữ liệu (D-11, D-33)';
T('D-33 (Q-EL-73)', 'Tra cứu ghi nhận đồng ý của học viên', 'P0', 'EP', 'Happy path',
  [DANDL, QT], 'Tìm theo {T:DAN}', ['Mở bảo vệ dữ liệu cá nhân, tìm học viên'],
  [[1, 'Có ghi nhận đồng ý kèm thời điểm đăng ký']], DON_TK);
T('D-33 (Q-EL-73)', 'Xử lý yêu cầu chỉnh sửa thông tin cá nhân', 'P0', 'ST', 'State transition',
  [DANDL, 'DAN_A gửi yêu cầu sửa họ tên qua cổng', QT], 'Tên mới {T:DOI}',
  ['Mở yêu cầu, xử lý chỉnh sửa', 'Mở hồ sơ / tài khoản DAN_A', 'Mở lại yêu cầu'],
  [[2, 'Tên mới'], [3, 'Yêu cầu ở trạng thái đã xử lý, có người xử lý, thời gian']], DON_TK);
T('D-33 (Q-EL-73)', 'Xử lý yêu cầu xem thông tin cá nhân chỉ trả dữ liệu của người yêu cầu', 'P1', 'EP', 'Positive',
  [DANDL, 'DAN_B tự đăng ký {T:DANB}', 'DAN_A gửi yêu cầu xem thông tin qua cổng', QT], '', ['Xử lý yêu cầu xem của DAN_A', 'Mở kết quả / tệp trả về'],
  [[2, 'Có dữ liệu DAN_A; không có dữ liệu DAN_B']], DON_TK);
T('D-33 (Q-EL-74)', 'Xử lý yêu cầu xóa của người đã có lượt học', 'P0', 'ST', 'State transition',
  [DANDL, LOPXA + ', ghi danh DAN_A, sau giờ bắt đầu GV_A điểm danh Có mặt; ghi số lượt L1', 'DAN_A gửi yêu cầu xóa qua cổng', 'CHỐT AN TOÀN: trước khi duyệt xóa, đối chiếu yêu cầu đúng tài khoản {T:DAN}; khác → không xử lý (không hoàn tác được)', 'Đăng nhập BGD_A trên domain Trung tâm'], '', ['BGD_A duyệt và thực hiện yêu cầu xóa', 'DAN_A đăng nhập lại', 'Tìm DAN_A trong danh sách học viên', 'Xem số lượt của lớp'],
  [[1, 'Ban giám đốc duyệt được (D-33)'], [2, 'Bị từ chối (tài khoản bị khóa)'], [3, 'Không còn thông tin định danh của DAN_A (khử nhận dạng)'], [4, 'Số lượt vẫn = L1; điểm danh giữ dạng ẩn danh (D-33)']], DON_LOP + '; ' + DON_TK);
T('STT 18; D-33 (Q-EL-73, Q-EL-74)', 'Quyền xử lý yêu cầu dữ liệu cá nhân: Sở, thôn bị chặn; Trung tâm chỉ xử lý học viên của mình', 'P0', 'AUTHZ', 'Permission',
  [XA2, 'DAN_A thuộc Trung tâm xã XA_A và DAN_B {T:DANB} thuộc Trung tâm xã thứ hai, đều có yêu cầu xem thông tin', QT + ', chép URL màn yêu cầu dữ liệu cá nhân cổng quản trị rồi đăng xuất (đối chứng)', 'Có SO_A, BGD_A, THON_A'], '{T:DAN} và {T:DANB}', ['SO_A dán URL', 'THON_A dán URL', 'BGD_A mở màn bảo vệ dữ liệu cá nhân của Trung tâm, tìm yêu cầu của DAN_A rồi DAN_B'],
  [[1, 'Bị chặn (người xử lý là Ban giám đốc hoặc quản trị hệ thống — D-33)'], [2, 'Bị chặn'], [3, 'Thấy yêu cầu của DAN_A (STT 18); không thấy yêu cầu của DAN_B']], DON_TK);

// ═════════ BỔ SUNG THEO D-32, D-33, D-34 (đánh số nối tiếp) ═════════
F('UBDH', '49', 'Duyệt kế hoạch năm, quý');
T('D-33 (Q-EL-121)', 'Sửa kế hoạch đã duyệt thì về «Chờ duyệt» và phải trình lại', 'P1', 'ST', 'State transition',
  [CHOT_KH, KH, 'LDXA_A đã duyệt kế hoạch', 'Đăng nhập BGD_A'], 'Sửa kinh phí dự kiến',
  ['BGD_A sửa kế hoạch {T}, lưu', 'BGD_A trình lại (nếu chưa tự vào danh sách chờ)', 'LDXA_A mở danh sách chờ duyệt'],
  [[1, 'Trạng thái về «Chờ duyệt», không còn đã duyệt (D-33)'], [2, 'Trình lại được'], [3, 'Có {T} với nội dung mới']], 'xóa kế hoạch nếu cho phép');

F('UBCS', '57', 'Xác nhận hồ sơ minh chứng');
T('D-32 (Q-EL-130)', 'Nguồn đổi sau khi gửi: hồ sơ giữ số cũ, có cảnh báo, muốn cập nhật phải lập bản mới', 'P0', 'ST', 'Business rule',
  [HS456, 'LDXA_A đã xác nhận; ghi số liệu chỉ số 5 trên hồ sơ', 'Đăng nhập BGD_A'], 'Tài liệu số {T:TL} (PDF mẫu)',
  ['BGD_A tải lên và đánh dấu số hóa tài liệu {T:TL}', 'Mở hồ sơ đã xác nhận', 'BGD_A lập bản hồ sơ mới, gửi', 'LDXA_A mở bản mới và bản cũ'],
  [[2, 'Số liệu giữ nguyên như lúc gửi, có cảnh báo nguồn đã đổi'], [3, 'Bản mới có số liệu gồm {T:TL}'], [4, 'Bản mới chờ xác nhận lại; bản cũ vẫn giữ số liệu và thông tin xác nhận']], DON_HS + '; xóa tài liệu {T:TL}');
T('D-32 (Q-EL-131)', 'Phó Giám đốc chưa được ủy quyền không xác nhận được hồ sơ chỉ số 2, 3', 'P0', 'AUTHZ', 'Permission',
  [XA, HOSOMC, 'XA_A đã gửi hồ sơ cho Giám đốc Trung tâm', 'PGD_A là Phó Giám đốc, không có ủy quyền; BGD_A là Giám đốc'], '',
  ['PGD_A mở hồ sơ chờ xác nhận, tìm nút xác nhận', 'BGD_A mở cùng hồ sơ, không bấm'],
  [[1, 'Không có nút xác nhận hoặc bấm bị chặn (D-32)'], [2, 'Giám đốc có nút xác nhận; hồ sơ vẫn chờ']], DON_HS);

F('UBCS', '55', 'Chỉ số 6 — lớp trực tuyến, kết hợp');
T('D-34 (Q-EL-89)', 'Lớp nháp và lớp chưa diễn ra không vào chỉ số 6', 'P1', 'EP', 'Business rule',
  [XA + '; ghi M0 lớp trực tuyến/kết hợp và N0 tổng lớp đã khai giảng trong năm, không tester khác tạo lớp', 'BGD_A tạo 3 lớp Kết hợp: {T:NHAP} không công bố (buổi D+4); {T:SAP} công bố, buổi đầu D+3; {T:DA} công bố, 1 buổi = hiện tại + 10 phút (đối chứng); chờ qua giờ buổi của lớp DA'], '',
  ['XA_A mở chỉ số 6, tìm 3 lớp', 'Đọc số lớp trực tuyến/kết hợp và tổng lớp'],
  [[1, 'Chỉ {T:DA} được tính; {T:NHAP}, {T:SAP} không được tính (D-34)'], [2, 'Tử số = M0 + 1, mẫu số = N0 + 1']], DON_LOP);

F('SOTD', '66', 'Hậu kiểm số liệu, minh chứng');
T('STT 45; D-33 (Q-EL-133); D-32 (Q-EL-146)', 'Trung tâm gửi bổ sung giải trình trước khi Sở kết luận, không sửa xóa bản đã gửi', 'P1', 'ST', 'State transition',
  [LOPMC, SO, 'SO_A đã gửi yêu cầu giải trình {T:YC}, chưa ghi kết quả'], 'Lần 1: «QA-AUTOTEST giải trình»; bổ sung: «QA-AUTOTEST bổ sung»',
  ['BGD_A gửi giải trình lần 1', 'BGD_A gửi bổ sung', 'BGD_A tìm thao tác sửa, xóa trên bản đã gửi', 'SO_A mở yêu cầu'],
  [[1, 'Gửi được'], [2, 'Gửi được bổ sung'], [3, 'Không sửa, không xóa được (D-33)'], [4, 'Thấy cả hai lần gửi, nguyên nội dung']], DON_HK);

F('SOBC', '72', 'Giảng viên dùng chung cấp tỉnh');
T('STT 11; D-33 (Q-EL-123)', 'Sở từ chối đề nghị kèm lý do; Trung tâm hủy đề nghị chưa được chấp nhận', 'P1', 'ST', 'State transition',
  [GVT, 'BGD_A gửi 2 đề nghị mời {T}: lớp {T:A} buổi D+10 và lớp {T:B} buổi D+11'], 'Lý do: «QA-AUTOTEST giảng viên bận»',
  ['SO_A từ chối đề nghị lớp A, nhập lý do', 'BGD_A mở đề nghị lớp A', 'BGD_A hủy đề nghị lớp B', 'SO_A mở danh sách đề nghị'],
  [[1, 'Từ chối được, có chỗ ghi lý do'], [2, 'Trạng thái từ chối, thấy đúng lý do (D-33)'], [3, 'Hủy được vì chưa được chấp nhận'], [4, 'Đề nghị lớp B không còn chờ để chấp nhận']], DON_GV + '; ' + DON_LOP);

F('QTCH', '106', 'Kênh gửi tin nhắn');
T('D-33 (Q-EL-153)', 'Cảnh báo khi số tin đã dùng đạt 80% hạn mức', 'P1', 'BVA', 'Boundary',
  [QT, KENH, CHOT_TIN, 'Xã kiểm thử đã dùng = U, với U + 1 chia hết cho 4 (chưa đúng thì gửi thêm tin thử cho đủ); người nhận là số thử', 'Kênh SMS thử hoạt động'], 'Hạn mức = (U + 1) × 5 / 4 (trước khi gửi dưới 80%, sau 1 tin đúng 80%)',
  ['Đặt hạn mức theo Test Data, mở thống kê / màn gửi tin', 'Cán bộ thôn xã kiểm thử gửi 1 SMS tới 1 số thử', 'Mở lại thống kê / màn gửi tin'],
  [[1, 'Chưa có cảnh báo hạn mức'], [2, 'Gửi được'], [3, 'Có cảnh báo đã dùng từ 80% (D-33; ghi nơi hiển thị, nguyên văn)']], DON_KENH);

F('QTDL', '108', 'Bảo vệ dữ liệu cá nhân');
T('D-33 (Q-EL-73)', 'Không tự tích đồng ý thì không tạo được tài khoản người dân', 'P0', 'EP', 'Validation',
  ['Portal Trung tâm, cửa sổ ẩn danh; số điện thoại thử chưa đăng ký (D-11)'], 'Họ tên {T:DAN}',
  ['Mở form đăng ký, xem ô đồng ý xử lý dữ liệu và kiểm dấu *', 'Nhập đủ thông tin, không tích đồng ý, gửi', 'Tích đồng ý, gửi (đối chứng)'],
  [[1, 'Ô đồng ý có, không tích sẵn và có dấu * (D-33 Q-EL-73); thiếu * → Failed'], [2, 'Báo lỗi tại ô đồng ý, giữ nguyên form, không lưu; không tạo được tài khoản (D-33). Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'], [3, 'Tạo được tài khoản']], DON_TK);
