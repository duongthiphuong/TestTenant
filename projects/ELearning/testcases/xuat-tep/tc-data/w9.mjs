// Đợt 9 — Xuất tệp. Blueprint: ../blueprint_xuat_tep_20261228.md
// {T} = QA-AUTOTEST <ID> <RUN_ID>. Mỗi bước: 'hành động' hoặc ['hành động', 'kết quả'].

export const SHEETS = { ELX: 'ELX Xuất tệp' };
export const CASES = [];

const NHANH = { EP: 'Lớp tương đương', DT: 'Bảng quyết định', ST: 'Chuyển trạng thái', EG: 'Đoán lỗi', CL: 'Đối chiếu đầu ra', AUTHZ: 'Phân quyền và phạm vi dữ liệu', 'CROSS-C': 'Dữ liệu nguồn thay đổi' };
let uc = '', ref0 = '', pre0 = [], don0 = '';
const U = (u, r, p, d = '') => { uc = u; ref0 = r; pre0 = p; don0 = d; };
const THON = 'T_A, T_B là hai thôn đang hoạt động của xã, chép tên thật khi chạy; thiếu → Blocked';

function C(pri, tech, cov, name, data, steps, o = {}) {
  const id = `ELX_${String(CASES.length + 1).padStart(2, '0')}`;
  const f = (s) => s.replaceAll('{T}', `QA-AUTOTEST ${id} <RUN_ID>`);
  const don = o.don ?? don0;
  const all = steps.map((s) => (Array.isArray(s) ? s : [s]));
  const dungThon = all.some((s) => /\bT_[AB]\b/.test(s[0]));
  all.push(don
    ? [`Sau case (chạy dù đạt hay không): ${don}; xóa tệp đã tải khỏi máy test; tìm lại theo «{T}»`, '0 bản ghi; không dọn được thì giữ tiền tố QA-AUTOTEST và ghi CLEANUP_FAILED kèm tên bản ghi (D-31)']
    : ['Sau case (chạy dù đạt hay không): xóa tệp đã tải khỏi máy test', 'Không còn tệp xuất của case trên máy test']);
  const pre = [...(o.pre0 ?? pre0), ...(o.pre ?? []), ...(dungThon ? [THON] : []), 'Thiếu tài khoản theo alias → Blocked (Q-EL-01)'];
  CASES.push({
    group: `${uc} › [${tech}] ${NHANH[tech]}`,
    id,
    ref: [ref0, o.ref].filter(Boolean).join('; '),
    caseName: f(name),
    priority: pri,
    technique: tech,
    coverage: cov,
    prerequisites: pre.map((p) => `- ${f(p)}`).join('\n'),
    testData: f([data, don ? 'Tạo mới trong case, tiền tố «{T}», không dùng bản ghi có sẵn' : 'Chỉ đọc; không tạo dữ liệu'].filter(Boolean).join('\n')),
    steps: all.map((s, i) => `${i + 1}. ${f(s[0])}`).join('\n'),
    expectedResult: all.map((s, i) => (s[1] ? `${i + 1}. ${f(s[1])}` : '')).filter(Boolean).join('\n'),
  });
}

const BGD = 'Đăng nhập BGD_A trên domain Trung tâm';
const CB = 'Đăng nhập CB_A trên domain Trung tâm';
const XA = 'Đăng nhập XA_A (cán bộ UBND xã) trên domain Trung tâm (D-13)';
const SO = 'Đăng nhập SO_A trên domain Sở';
const QT = 'Đăng nhập QTHT_A vào cổng quản trị hệ thống';
const APP = 'Đăng nhập app cán bộ bằng BGD_A (chưa có bản dựng app → Blocked, D-30 Q-EL-15)';
const CHOT_HS = 'CHỐT AN TOÀN: chỉ chạy trên xã/kỳ kiểm thử được QA/Dev xác nhận (Q-EL-156); kỳ đã có hồ sơ hoặc số liệu gửi/xác nhận không do case tạo → Blocked';
const XA2 = 'Xã kiểm thử thứ hai «QA-AUTOTEST» có Ban giám đốc, giáo viên riêng (STT 102, 60); thiếu → Blocked';
const RONG = 'Báo không có dữ liệu hoặc tải tệp chỉ có tiêu đề/số 0; không lỗi máy chủ. Nếu có tệp thì không có dòng dữ liệu. Ghi nhận hành vi thực tế (D-31)';
const RONG_TH = 'Báo không có dữ liệu, hoặc tải tệp chỉ có tiêu đề và các chỉ tiêu tổng hợp bằng 0. Không có dòng lớp, dòng phiếu hay dòng góp ý. Không lỗi máy chủ. Ghi nhận hành vi thực tế (D-31)';
const GHI = (t) => `Ghi nhận ${t}, không chấm (D-31)`;
const DESIGN = (n) => `Bản giao không có nút «${n}» → Not test kèm lý do`;
const SPEC = (n) => `Bản giao không có «${n}» → Blocked, ghi Spec mismatch`;
const SEC = 'Chỉ chạy khi người dùng gọi tên lane security trong chính lượt chạy; chưa gọi → Not test';
const NET = 'Mở DevTools › Network, bật Preserve log trước bước xuất';
const DON_LOP = 'xóa theo thứ tự điểm danh/ghi danh → lớp → hồ sơ, tài khoản → khóa học → chương trình do case tạo';
const DON_X2 = 'Ban giám đốc (và cán bộ UBND) xã thứ hai xóa dữ liệu «{T}» của xã mình';
const DON_MC = 'xóa/thu hồi hồ sơ minh chứng do case lập';
const DAI = 'Nếu ô giới hạn ngắn hơn thì dùng đúng độ dài tối đa của ô và chép lại';
const CSV_XL = 'Mở tệp bằng Excel; nếu dồn một cột thì nhập qua Dữ liệu › Từ văn bản/CSV với dấu phân cách của tệp và ghi nhận';
const NHIEU = 'Có ít nhất 1 tệp tải về; mọi tệp mở được và có cùng nội dung dữ liệu';

const BUOI = {
  nay: ['hôm nay', 'B1 bắt đầu = hiện tại + 10 phút, dài 30 phút'],
  sau: ['hôm nay', 'buổi nối tiếp ngay sau buổi của L1, dài 30 phút'],
  mai: ['D+1', 'buổi D+1 08:00–08:30'],
};
const LOP = (s, ht = 'Trực tiếp', ct = 'CT', khi = s === 'L2' ? 'mai' : 'nay', them = '') => {
  const [ngay, buoi] = BUOI[khi];
  return `BGD_A tạo chương trình «{T} ${ct}» (chọn «Tính vào chỉ số» nếu có) tại «Chương trình, chủ đề» nếu chưa có. Mở «Lớp học», bấm «Tạo lớp»: tên «{T} ${s}», chương trình «{T} ${ct}»${them}, Thôn tổ chức = T_A, hình thức ${ht}, khai giảng ${ngay}, kết thúc ${ngay}, sĩ số tối đa 30, lưu. Nếu form có ô khóa học, giáo viên, điểm học thì điền khóa «{T} KH», GV_A và điểm của T_A. Thêm ${buoi}; công bố lớp. Banner thiếu điểm học hoặc không thêm được buổi → Blocked, chép nguyên văn`;
};
const HS = (ten, gt = 'Nữ', tuoi = 30, thon = 'T_A') => `BGD_A tạo hồ sơ ${ten}, giới tính ${gt}, năm sinh = năm hiện tại − ${tuoi}, thôn ${thon}, CCCD thử 12 số chưa dùng, SĐT thử chưa dùng. Nếu màn Hồ sơ học viên không có nút thêm: tự đăng ký tài khoản dân trên portal (bypass OTP, D-11) với cùng thông tin, rồi BGD_A xác nhận tại «Hồ sơ tự đăng ký». Không tạo được → Blocked`;
const HV = (s, gt, tuoi, thon) => HS(`«{T} ${s}»`, gt, tuoi, thon);
const GD = (hv, lop) => `Ghi danh «{T} ${hv}» vào «{T} ${lop}»; nếu yêu cầu ở «Chờ duyệt» thì BGD_A duyệt để chuyển «Đã xếp lớp»`;
const DD = (hv) => `Sau giờ bắt đầu buổi, GV_A (hoặc BGD_A nếu lớp không gán được giáo viên) điểm danh «{T} ${hv}» «Có mặt» và lưu`;
const CM = (hv, lop) => `${GD(hv, lop)}. ${DD(hv)}`;
const X2 = 'Ban giám đốc xã thứ hai tạo chương trình «{T} CT2» và lớp «{T} X2» Trực tiếp, khai giảng hôm nay, buổi bắt đầu = hiện tại + 10 phút, công bố; tạo hồ sơ «{T} HX» thuộc thôn của xã thứ hai, ghi danh và điểm danh «Có mặt» sau giờ bắt đầu';

// ── 1. Minh chứng Trung tâm
U('UC-01 Hồ sơ minh chứng Trung tâm', 'STT 42', [BGD, CHOT_HS], DON_MC);
const HSMC = (cs) => `Hồ sơ chỉ số ${cs} kỳ kiểm thử, tiêu đề/ghi chú «{T}» nếu có ô; không có ô thì chép kỳ và thời điểm lập để dọn đúng bản`;
const TL = (ai = 'BGD_A', ten = '«{T} TL»') => `${ai} mở «Kho tài liệu», thêm ${ten} vào danh mục (điền Lĩnh vực, Ngôn ngữ), tải PDF mẫu, đánh dấu đã số hóa`;
const MC = (ky = 'kỳ kiểm thử') => `Mở «Hồ sơ minh chứng», chọn Năm học tương ứng ${ky}, lập hồ sơ nếu màn yêu cầu; nếu mỗi chỉ số là một tab thì xuất lần lượt các tab thuộc phạm vi`;
const KYB = 'Tệp ghi kỳ B và số liệu khớp bước 2; không có «{T} TL». Nếu màn kỳ B cũng hiện «{T} TL» thì vế «không có TL» Blocked, ghi nhận tài liệu không gắn theo kỳ';
C('P1', 'CL', 'Happy path', '[Minh chứng TT] Nút xuất Excel và PDF tải về tệp thật đúng định dạng', HSMC('4, 5, 6'), [
  ['Mở «Hồ sơ minh chứng», lập hồ sơ theo Test Data', 'Hồ sơ được lập'],
  ['Liệt kê mọi nút xuất trên màn', 'Có nút xuất Excel và PDF, cả hai bật được; thiếu nút → Blocked, Spec mismatch'],
  ['Bấm xuất Excel', 'Tải về tệp .xlsx, mở được'],
  ['Bấm xuất PDF', 'Tải về tệp .pdf, mở được'],
]);
C('P1', 'EP', 'Output conformance', '[Minh chứng TT] Xuất Excel kỳ kiểm thử trước chỉ chứa số liệu của kỳ đó', 'Kỳ A = kỳ kiểm thử hiện tại; kỳ B = kỳ kiểm thử liền trước (không có hai kỳ kiểm thử → Blocked)', [
  [TL(), 'Tài liệu có trong kho'],
  [`${MC('kỳ B')}; chép số liệu chỉ số 4, 5, 6`, 'Màn hiện kỳ B'],
  'Xuất Excel kỳ B',
  ['Mở tệp', KYB],
  [`${MC('kỳ A')}; xuất Excel kỳ A`, 'Tệp kỳ A có «{T} TL» (đối chứng)'],
], { don: DON_MC + '; xóa tài liệu «{T} TL»' });
C('P1', 'CL', 'Output conformance', '[Minh chứng TT] Tệp Excel sau xác nhận có người xác nhận và thời gian', HSMC('4, 5, 6'), [
  'BGD_A lập hồ sơ và gửi lãnh đạo UBND xã xác nhận',
  ['LDXA_A xác nhận hồ sơ, ghi giờ xác nhận', 'Hồ sơ đã xác nhận'],
  'BGD_A mở lại hồ sơ, xuất Excel',
  ['Mở tệp', 'Tệp có tên LDXA_A và thời gian khớp giờ đã ghi'],
], { ref: 'STT 57; D-32 (Q-EL-131)' });
C('P2', 'CL', 'Output conformance', '[Minh chứng TT] Cột ngày, số, tỉ lệ trong Excel đúng kiểu và tên tài liệu 150 ký tự không bị cắt', `Tài liệu số «{T}» kéo dài tới 150 ký tự có dấu. ${DAI}`, [
  TL('BGD_A', 'tài liệu theo Test Data'),
  `${MC()}; chép ngày, số lượng, tỉ lệ từng chỉ số`,
  'Xuất Excel, mở tệp',
  ['Đối chiếu các ô ngày, số, tỉ lệ', 'Giá trị khớp màn; ô số là kiểu số hoặc giữ «-» khi thiếu; ghi nhận định dạng hiển thị (D-31)'],
  ['Tìm tên tài liệu', 'Đủ độ dài đã nhập, không bị cắt'],
], { don: DON_MC + '; xóa tài liệu do case tạo' });
C('P0', 'AUTHZ', 'Permission', '[Minh chứng TT] CB_A không xuất được hồ sơ minh chứng', '', [
  ['BGD_A mở «Hồ sơ minh chứng», chép URL', 'BGD_A thấy nút xuất (đối chứng)'],
  ['CB_A xem menu', 'Không có mục «Hồ sơ minh chứng»'],
  ['CB_A dán URL đã chép', 'Bị chặn, không có nút xuất, không tải được tệp'],
], { ref: 'D-33 (Q-EL-45)', don: '', pre0: [BGD, 'CB_A không được giao thêm quyền hồ sơ minh chứng'] });

// ── 2. Minh chứng xã
U('UC-02 Hồ sơ minh chứng xã', 'STT 56', [XA, CHOT_HS], DON_MC);
C('P1', 'CL', 'Happy path', '[Minh chứng xã] Nút xuất Excel và PDF tải về tệp thật đúng định dạng', HSMC('1, 2, 3'), [
  ['XA_A lập hồ sơ theo Test Data', 'Hồ sơ được lập'],
  ['Liệt kê mọi nút xuất trên màn', 'Có nút xuất Excel và PDF, cả hai bật được; thiếu nút → Blocked, Spec mismatch'],
  ['Bấm xuất Excel', 'Tải về tệp .xlsx, mở được'],
  ['Bấm xuất PDF', 'Tải về tệp .pdf, mở được'],
]);
C('P1', 'EP', 'Output conformance', '[Minh chứng xã] Xuất Excel kỳ kiểm thử trước chỉ chứa số liệu của kỳ đó', 'Kỳ A = kỳ kiểm thử hiện tại; kỳ B = kỳ kiểm thử liền trước (không có hai kỳ kiểm thử → Blocked)', [
  TL(),
  [`XA_A: ${MC('kỳ B')}; chép số liệu chỉ số 1, 2, 3`, 'Màn hiện kỳ B'],
  'Xuất Excel kỳ B',
  ['Mở tệp', KYB],
  [`XA_A: ${MC('kỳ A')}; xuất Excel kỳ A`, 'Tệp kỳ A có «{T} TL» (đối chứng)'],
], { don: DON_MC + '; xóa tài liệu «{T} TL»' });
C('P1', 'CL', 'Output conformance', '[Minh chứng xã] Tệp Excel hồ sơ 4, 5, 6 sau xác nhận có người xác nhận và thời gian', HSMC('4, 5, 6'), [
  'BGD_A lập và gửi hồ sơ theo Test Data',
  ['LDXA_A xác nhận, ghi giờ', 'Hồ sơ đã xác nhận'],
  'LDXA_A xuất Excel',
  ['Mở tệp', 'Tệp có tên LDXA_A và thời gian khớp giờ đã ghi'],
], { ref: 'STT 57; D-32 (Q-EL-131)' });
C('P0', 'AUTHZ', 'Permission', '[Minh chứng xã] Tệp xuất không chứa dữ liệu của xã thứ hai', 'Tài liệu số «{T} TL1» ở xã của XA_A; «{T} TL2» ở xã thứ hai', [
  TL('BGD_A', '«{T} TL1»'), TL('Ban giám đốc xã thứ hai', '«{T} TL2»'),
  [`Cán bộ UBND của xã thứ hai: ${MC()}; xuất Excel`, 'Tệp có «{T} TL2» (đối chứng; thiếu tài khoản cán bộ xã thứ hai → Blocked)'],
  `XA_A: ${MC()}; xuất Excel`,
  ['Mở tệp', 'Có «{T} TL1»; không có «{T} TL2» và không có tên xã thứ hai'],
], { pre: [XA2], ref: 'STT 103', don: `${DON_MC}; xóa «{T} TL1»; ${DON_X2}` });

// ── 3–4. Báo cáo hoạt động
function baoCao(tag, stt, ai, laTT) {
  U(`${laTT ? 'UC-03' : 'UC-04'} Báo cáo hoạt động ${tag}`, stt, [ai], DON_LOP);
  const mo = 'Mở «Báo cáo hoạt động»';
  const xem = laTT ? 'bấm «Xem báo cáo»' : 'áp dụng bộ lọc';
  const loc = (dk, kq) => [`${mo}, lọc ${dk}, ${xem}`, kq];
  const xuat = (kq, fmt = 'Excel') => [`Bấm xuất ${fmt}, mở tệp`, kq];
  const hai = (a, b) => [LOP('L1'), HV('H1', ...a), CM('H1', 'L1'), HV('H2', ...b), CM('H2', 'L1')];
  const N = (s) => `[Báo cáo ${tag}] ${s}`;
  const THAY2 = 'Thấy cả «{T} L1» và «{T} L2» (đối chứng); không thấy «{T} L2» → Blocked';
  const doi = (dk, gt) => [`Đổi sang ${dk}, ${xem}, xuất Excel`, `Cũng 1 lượt; nếu tệp có cột tương ứng thì giá trị là ${gt}`];

  if (laTT) C('P0', 'CL', 'Happy path', N('Đủ 4 nút xuất và mỗi nút tải về tệp thật'), 'Kỳ mặc định', [
    LOP('L1'), HV('H1'), CM('H1', 'L1'),
    [`${mo}, liệt kê nút xuất`, 'Có Excel, PDF của báo cáo và Excel, PDF của «Cộng đồng học tập»; các nút bật được; thiếu nút → Blocked, ghi Spec mismatch'],
    ['Bấm Excel của báo cáo', 'Tải về tệp .xlsx, mở được'],
    ['Bấm PDF của báo cáo', 'Tải về tệp .pdf, mở được'],
    ['Bấm Excel của «Cộng đồng học tập»', 'Tải về tệp .xlsx, mở được'],
    ['Bấm PDF của «Cộng đồng học tập»', 'Tải về tệp .pdf, mở được'],
  ]);
  else C('P1', 'CL', 'Happy path', N('Nút xuất Excel và PDF tải về tệp thật đúng định dạng'), 'Kỳ mặc định', [
    LOP('L1'), HV('H1'), CM('H1', 'L1'),
    [`${mo}, liệt kê nút xuất`, 'Có xuất Excel và PDF, bật được; thiếu nút → Blocked, Spec mismatch'],
    ['Bấm xuất Excel', 'Tải về tệp .xlsx, mở được'],
    ['Bấm xuất PDF', 'Tải về tệp .pdf, mở được'],
  ]);

  C('P1', 'EP', 'Output conformance', N('Không lọc thì Excel chứa toàn bộ dữ liệu kỳ mặc định'), 'Số lớp bằng cỡ trang P + 1; giữ nguyên bộ lọc mặc định', [
    [`${mo}, đọc cỡ trang P của tab «Lớp và lượt học»`, 'Ghi P; danh sách không phân trang thì chỉ tạo lớp 01'],
    LOP('01'), HV('H1'), CM('H1', '01'),
    'Nếu có phân trang: tạo thêm các lớp «{T} 02»… cho đủ P + 1 lớp thuộc «{T} CT», Thôn tổ chức T_A, khai giảng hôm nay, công bố (buổi của từng lớp xếp vào khung trống)',
    [`${mo}, giữ bộ lọc mặc định, chép tổng lớp, tổng lượt và số dòng`, 'Danh sách có «{T} 01»'],
    xuat('Tệp có đủ P + 1 lớp của case; tổng lớp, tổng lượt khớp màn. Danh sách không phân trang → riêng vế nhiều trang Not test, các vế còn lại vẫn chấm'),
  ]);
  if (!laTT) C('P1', 'EP', 'Output conformance', N('Lọc chương trình «{T} CT» rồi xuất Excel chỉ có lớp của chương trình đó'), 'Chương trình «{T} CT»; đối chứng «{T} CT2»', [
    LOP('L1'), HV('H1'), CM('H1', 'L1'), LOP('L2', 'Trực tiếp', 'CT2', 'sau'), HV('H2'), CM('H2', 'L2'),
    loc('tất cả chương trình', THAY2),
    loc('chương trình «{T} CT»', '1 lớp, 1 lượt'),
    xuat('1 lớp «{T} L1», 1 lượt; không có «{T} L2»'),
  ]);
  C('P1', 'EP', 'Output conformance', N('Lọc chủ đề «{T} CĐ1» rồi xuất Excel chỉ có lớp của chủ đề đó'), 'Chủ đề «{T} CĐ1» và «{T} CĐ2» cùng chương trình «{T} CT»', [
    'BGD_A tạo chương trình «{T} CT» kèm hai chủ đề «{T} CĐ1» và «{T} CĐ2»',
    LOP('L1', 'Trực tiếp', 'CT', 'nay', ', chủ đề «{T} CĐ1»'), HV('H1'), CM('H1', 'L1'),
    LOP('L2', 'Trực tiếp', 'CT', 'sau', ', chủ đề «{T} CĐ2»'), HV('H2'), CM('H2', 'L2'),
    loc('chương trình «{T} CT»', THAY2),
    loc('thêm chủ đề «{T} CĐ1»', '1 lớp, 1 lượt'),
    xuat('1 lớp «{T} L1», 1 lượt; không có «{T} L2»'),
  ], { don: DON_LOP + '; xóa hai chủ đề' });
  if (laTT) C('P1', 'EP', 'Output conformance', N('Lọc thôn T_A rồi xuất Excel chỉ có lượt của thôn T_A'), 'H1 thôn T_A; H2 thôn T_B; cùng chương trình «{T} CT»', [
    ...hai(['Nữ', 30, 'T_A'], ['Nữ', 30, 'T_B']),
    loc('chương trình «{T} CT»', '2 lượt (đối chứng)'),
    loc('thêm thôn T_A', '1 lượt'),
    xuat('1 lượt, chỉ có thôn T_A; không có thôn T_B'),
    doi('thôn T_B', 'T_B'),
  ]);
  C('P1', 'EP', 'Output conformance', N('Lọc giới tính Nữ rồi xuất Excel chỉ có lượt của học viên nữ'), 'H1 Nữ; H2 Nam', [
    ...hai(['Nữ'], ['Nam']),
    loc('chương trình «{T} CT»', '2 lượt (đối chứng)'),
    loc('thêm giới tính Nữ', '1 lượt'),
    xuat('1 lượt; nếu tệp có cột giới tính thì chỉ có Nữ'),
    doi('giới tính Nam', 'Nam'),
  ]);
  C('P1', 'EP', 'Output conformance', N('Lọc độ tuổi 20–40 rồi xuất Excel chỉ có lượt của học viên 30 tuổi'), 'H1 30 tuổi; H2 50 tuổi; lọc Từ tuổi 20, Đến tuổi 40', [
    ...hai(['Nữ', 30], ['Nữ', 50]),
    loc('chương trình «{T} CT»', '2 lượt (đối chứng)'),
    loc('thêm Từ tuổi 20, Đến tuổi 40', '1 lượt'),
    xuat('1 lượt, khớp màn'),
    doi('Từ tuổi 45, Đến tuổi 55', 'độ tuổi 45–55'),
  ]);
  C('P1', 'EP', 'Output conformance', N('Lọc hình thức Trực tuyến rồi xuất Excel chỉ có lớp trực tuyến'), 'L1 Trực tuyến; L2 Trực tiếp', [
    LOP('L1', 'Trực tuyến'), HV('H1'), CM('H1', 'L1'), LOP('L2', 'Trực tiếp', 'CT', 'sau'), HV('H2'), CM('H2', 'L2'),
    loc('chương trình «{T} CT»', THAY2),
    loc('thêm hình thức Trực tuyến', '1 lớp «{T} L1», 1 lượt'),
    xuat('Chỉ có «{T} L1», 1 lượt; không có «{T} L2»'),
  ]);
  const ky = laTT ? ['tháng', 'quý', 'năm', 'năm học'] : ['quý', 'năm', 'năm học'];
  C('P1', 'EP', 'Output conformance', N(`Lọc theo ${ky.join(', ')} hiện tại rồi xuất Excel đúng kỳ`), `Kỳ: ${ky.join(', ')} hiện tại; ngày kết thúc lớp = hôm nay`, [
    LOP('L1'), HV('H1'), CM('H1', 'L1'),
    ...ky.map((k) => [`${mo}, lọc chương trình «{T} CT», chọn kỳ ${k} hiện tại, ${xem}, xuất Excel`, `Tệp ghi đúng ${k} hiện tại; 1 lớp, 1 lượt`]),
    [`Lọc tháng trước, ${xem}, xuất Excel`, 'Màn 0 lớp, 0 lượt. Nếu có tệp thì không có «{T} L1»; nếu báo không có dữ liệu thì ghi nhận'],
  ]);
  const l2tt = [LOP('L2', 'Trực tuyến', 'CT', 'sau'), HV('H4', 'Nữ', 30, 'T_A'), CM('H4', 'L2')];
  C('P1', 'DT', 'Combination', N('Lọc kết hợp Nữ, thôn T_A, Trực tiếp rồi xuất Excel'), 'L1 Trực tiếp: H1 Nữ T_A, H2 Nam T_A, H3 Nữ T_B; L2 Trực tuyến: H4 Nữ T_A', [
    LOP('L1'), HV('H1', 'Nữ', 30, 'T_A'), HV('H2', 'Nam', 30, 'T_A'), HV('H3', 'Nữ', 30, 'T_B'), CM('H1', 'L1'), CM('H2', 'L1'), CM('H3', 'L1'), ...l2tt,
    loc('chương trình «{T} CT»', '4 lượt (đối chứng)'),
    loc('thêm Nữ, thôn T_A, Trực tiếp', '1 lượt'),
    xuat('1 lớp «{T} L1», 1 lượt; không có «{T} L2»'),
  ]);
  C('P1', 'EP', 'Output conformance', N('Lọc kết hợp Nữ và Trực tiếp rồi xuất PDF khớp Excel'), 'L1 Trực tiếp: H1 Nữ, H2 Nam; L2 Trực tuyến: H4 Nữ', [
    ...hai(['Nữ'], ['Nam']), ...l2tt,
    loc('chương trình «{T} CT»', '3 lượt (đối chứng)'),
    loc('thêm Nữ, Trực tiếp', '1 lượt'),
    'Xuất Excel', 'Xuất PDF',
    ['Đối chiếu hai tệp', 'Cả hai có 1 lớp «{T} L1», 1 lượt; không có «{T} L2»; PDF đủ dấu, không cắt cột'],
  ]);
  if (laTT) {
    C('P1', 'EG', 'Error handling', N('Đổi bộ lọc chưa bấm «Xem báo cáo» rồi xuất Excel'), 'Đang xem chương trình «{T} CT»; đổi sang «{T} CT2»', [
      LOP('L1'), LOP('L2', 'Trực tiếp', 'CT2'),
      loc('chương trình «{T} CT»', 'Có «{T} L1»'),
      'Đổi ô chương trình sang «{T} CT2», không bấm «Xem báo cáo»',
      xuat(`${GHI('tệp theo bộ lọc đang hiển thị hay bộ lọc vừa chọn')}. Không lỗi máy chủ; kỳ và tiêu chí ghi trong tệp không mâu thuẫn với dữ liệu trong tệp`),
    ]);
    C('P2', 'EP', 'Positive', N('Xóa bộ lọc rồi xuất Excel trở về toàn bộ kỳ mặc định'), 'Lọc chương trình «{T} CT» rồi xóa', [
      LOP('L1'), LOP('L2', 'Trực tiếp', 'CT2'),
      [`${mo}, chép tổng lớp mặc định M`, 'Có cả «{T} L1» và «{T} L2»'],
      loc('chương trình «{T} CT»', '1 lớp'),
      ['Bấm «Xóa bộ lọc»', 'Bộ lọc về mặc định, tổng lớp bằng M'],
      xuat('Tổng lớp bằng M; có cả «{T} L1» và «{T} L2»'),
    ]);
  }
  C('P2', 'EG', 'Error handling', N('Lọc ra rỗng rồi xuất PDF'), 'Chương trình «{T} CT» chưa có lớp', [
    'BGD_A tạo chương trình «{T} CT» chưa có lớp',
    loc('chương trình «{T} CT»', '0 lớp, 0 lượt'),
    ['Bấm xuất PDF', RONG_TH],
  ], { don: 'xóa chương trình do case tạo' });
  const cd = SPEC('Cộng đồng học tập');
  const nam = `${mo}, chọn năm hiện tại, ${xem}`;
  C('P1', 'CL', 'Output conformance', N('Xuất Cộng đồng học tập Excel khớp phần tổng hợp trên màn'), 'Kỳ: năm hiện tại', [
    LOP('L1'), HV('H1'), CM('H1', 'L1'),
    [nam, 'Chép số lớp, số lượt của báo cáo hoạt động và các chỉ tiêu «Cộng đồng học tập» nếu màn có hiển thị'],
    ['Bấm xuất Excel của «Cộng đồng học tập», mở tệp', 'Tệp .xlsx, tiếng Việt đủ dấu. Nếu màn có phần tổng hợp thì từng chỉ tiêu khớp màn. Nếu màn chỉ có nút xuất: chép các chỉ tiêu trong tệp; chỉ tiêu trùng với báo cáo hoạt động cùng kỳ (số lớp, số lượt) phải khớp báo cáo đó; phần còn lại [PENDING Q-EL-200]'],
  ], { pre: [cd], ref: 'Q-EL-200' });
  C('P1', 'CL', 'Output conformance', N('Xuất Cộng đồng học tập PDF khớp bản Excel'), 'Kỳ: năm hiện tại', [
    LOP('L1'), HV('H1'), CM('H1', 'L1'),
    nam,
    'Xuất Excel của «Cộng đồng học tập»',
    'Xuất PDF của «Cộng đồng học tập»',
    ['Đối chiếu hai tệp', 'PDF là tệp .pdf; cùng chỉ tiêu và cùng giá trị với Excel; đủ dấu, không cắt nội dung'],
  ], { pre: [cd], ref: 'Q-EL-200' });
  if (laTT) C('P2', 'EP', 'Positive', N('Đổi sang năm trước rồi xuất Cộng đồng học tập'), 'Năm hiện tại rồi năm trước', [
    LOP('L1'), HV('H1'), CM('H1', 'L1'),
    [`${nam}, xuất Excel «Cộng đồng học tập»`, 'Tệp mở được'],
    [`Chọn năm trước, ${xem}, xuất lại Excel «Cộng đồng học tập»`, `${GHI('tệp có đổi theo năm không')}. Nếu màn có phần tổng hợp thì tệp khớp màn`],
  ], { pre: [cd], ref: 'Q-EL-200' });
  C('P1', 'CROSS-C', 'Cross-module', N('Thêm một lượt học rồi xuất lại Excel thì số lượt tăng 1'), 'H1 có mặt trước; H2 có mặt sau lần xuất đầu', [
    LOP('L1'), HV('H1'), HV('H2'), GD('H2', 'L1'), CM('H1', 'L1'),
    loc('chương trình «{T} CT»', '1 lượt'),
    xuat('1 lượt'),
    DD('H2'),
    [`Quay lại «Báo cáo hoạt động», lọc lại chương trình «{T} CT», ${xem}, xuất Excel lần hai`, 'Màn và tệp đều 2 lượt của «{T} L1»'],
  ], { ref: 'D-17' });
  if (laTT) {
    C('P2', 'CL', 'Output conformance', N('Cột ngày, số trong Excel đúng kiểu và tên lớp 150 ký tự không bị cắt'), `Tên lớp «{T}» kéo dài tới 150 ký tự có dấu. ${DAI}`, [
      LOP('L1') + '; đổi tên lớp thành chuỗi theo Test Data', HV('H1'),
      'Ghi danh «{T} H1» vào lớp (duyệt nếu «Chờ duyệt»)', DD('H1'),
      loc('chương trình «{T} CT»', '1 lớp, 1 lượt'),
      xuat('Tên lớp đủ độ dài đã nhập; ô số lớp, số lượt là kiểu số; ô ngày, nếu tệp có, khớp ngày trên màn'),
    ]);
    C('P0', 'AUTHZ', 'Permission', N('CB_A không xuất được báo cáo hoạt động'), '', [
      ['BGD_A mở «Báo cáo hoạt động», chép URL', 'BGD_A thấy nút xuất (đối chứng)'],
      ['CB_A xem menu', 'Không có mục «Báo cáo hoạt động»'],
      ['CB_A dán URL đã chép', 'Bị chặn, không có nút xuất, không tải được tệp'],
    ], { ref: 'D-33 (Q-EL-45)', don: '' });
  }
  C('P0', 'AUTHZ', 'Permission', N('Tệp xuất không chứa lớp của xã thứ hai'), 'Lớp «{T} L1» ở xã mình; lớp «{T} X2» ở xã thứ hai', [
    LOP('L1'), HV('H1'), CM('H1', 'L1'), X2,
    ['Ban giám đốc xã thứ hai xuất báo cáo của mình', 'Tệp có «{T} X2» (đối chứng)'],
    [`${mo}, giữ kỳ mặc định, ${xem}, xuất Excel`, 'Tệp có «{T} L1»; không có «{T} X2»'],
  ], { pre: [XA2], ref: 'STT 103', don: `${DON_LOP}; ${DON_X2}` });
}
baoCao('TT', 'STT 44', BGD, true);
baoCao('xã', 'STT 58', XA, false);

// ── 5. Sở tổng quan
U('UC-05 Sở tổng quan toàn tỉnh', 'STT 64; live 24/12', [SO, 'Tỉnh có ít nhất 2 xã kiểm thử (xã A của BGD_A và xã thứ hai); thiếu → Blocked']);
const TQ = 'Mở «Tổng quan toàn tỉnh»';
const CSV = (kq) => ['Bấm «Xuất CSV», mở tệp', kq];
const SO1 = [SO, 'Tỉnh có ít nhất 1 xã'];
const LOC1 = (man, dk) => [`${man}, ghi tổng M. Chọn ${dk} sao cho có ít nhất 1 dòng khớp và 1 dòng không khớp; ghi tên dòng không khớp X`, 'Không có giá trị như vậy → Blocked'];
const NGOAI = 'Đúng K dòng (K < M), mọi dòng thỏa điều kiện lọc, không có X';
C('P0', 'CL', 'Happy path', '[Sở tổng quan] Xuất CSV tải về tệp .csv đủ số xã trên màn', 'Không lọc', [
  [`${TQ}, ghi tổng số xã N`, 'Có nút «Xuất CSV» bật được'],
  ['Bấm «Xuất CSV»', 'Tải về tệp .csv thật'],
  ['Mở tệp', 'Có N dòng xã, tên xã khớp danh sách trên màn; chép danh sách cột (D-31)'],
], { pre0: SO1 });
C('P1', 'CL', 'Output conformance', '[Sở tổng quan] Mở CSV bằng Excel giữ đúng dấu tiếng Việt', 'Tên xã A có dấu', [
  TQ, 'Bấm «Xuất CSV»',
  [CSV_XL, 'Tên xã và tiêu đề cột đủ dấu, không lỗi font'],
  ['Kiểm 3 byte đầu của tệp', GHI('có BOM UTF-8 hay không')],
], { pre0: SO1 });
C('P1', 'EP', 'Output conformance', '[Sở tổng quan] Tìm tên xã A rồi xuất CSV chỉ có xã A', 'Từ khóa: tên đầy đủ của xã A', [
  [`${TQ}, ghi số xã M`, 'Có xã A và xã thứ hai (đối chứng)'],
  ['Nhập tên xã A vào ô tìm xã', 'Còn K xã khớp từ khóa'],
  CSV('Đúng K dòng, có xã A, không có xã thứ hai'),
]);
C('P1', 'EP', 'Output conformance', '[Sở tổng quan] Lọc nhóm xã của xã A rồi xuất CSV chỉ có xã cùng nhóm', 'Nhóm xã của xã A; xã thứ hai thuộc nhóm khác (cùng nhóm → Blocked)', [
  [`${TQ}, lọc nhóm xã của xã A, ghi K`, 'Có xã A, không có xã thứ hai'],
  CSV('Đúng K dòng, mọi dòng cùng nhóm đã lọc, không có xã thứ hai'),
]);
C('P1', 'EP', 'Output conformance', '[Sở tổng quan] Lọc khu vực của xã A rồi xuất CSV chỉ có xã cùng khu vực', 'Khu vực của xã A; xã thứ hai thuộc khu vực khác (cùng khu vực → Blocked)', [
  [`${TQ}, lọc khu vực của xã A, ghi K`, 'Có xã A, không có xã thứ hai'],
  CSV('Đúng K dòng, không có xã thứ hai'),
], { pre: ['Màn live không có ô lọc khu vực → Not test kèm lý do'] });
C('P1', 'EP', 'Output conformance', '[Sở tổng quan] Chọn một chip kết quả rồi xuất CSV chỉ có xã cùng kết quả', 'Chip kết quả có cả xã khớp và xã không khớp', [
  LOC1(TQ, 'chip kết quả'),
  ['Áp chip đã chọn, ghi K', 'Mọi xã trên màn cùng kết quả đã chọn; không có X'],
  CSV(NGOAI),
]);
C('P1', 'DT', 'Combination', '[Sở tổng quan] Lọc kết hợp nhóm xã và chip kết quả rồi xuất CSV', 'Tổ hợp nhóm xã và chip kết quả có X1, X2', [
  [`${TQ}, ghi tổng M. Chọn tổ hợp nhóm xã và chip kết quả sao cho có X1 cùng nhóm khác kết quả và X2 khác nhóm cùng kết quả`, 'Thiếu X1 hoặc X2 → Blocked'],
  ['Áp tổ hợp đã chọn, ghi K', 'Mọi xã thỏa cả hai điều kiện'],
  CSV('Đúng K dòng (K < M), mọi dòng thỏa cả hai điều kiện; không có X1, X2'),
]);
C('P1', 'EP', 'Output conformance', '[Sở tổng quan] Lọc và sắp xếp giảm dần rồi xuất CSV giữ đúng thứ tự', 'Lọc một nhóm xã; sắp xếp theo mức hoàn thành giảm dần', [
  [`${TQ}, lọc nhóm xã theo tiên quyết, ghi K, sắp xếp giảm dần, chép thứ tự`, 'Danh sách theo thứ tự giảm dần'],
  CSV('Tệp có đúng K xã của nhóm, đúng thứ tự đã chép, không có xã ngoài nhóm'),
  ['Đổi sang tăng dần, xuất lại', 'Đúng K xã, trùng thứ tự tăng dần trên màn, không có xã ngoài nhóm'],
], { pre: ['Có nhóm gồm ít nhất 2 xã khác mức hoàn thành và ít nhất 1 xã ngoài nhóm; thiếu → Blocked'] });
C('P2', 'EG', 'Error handling', '[Sở tổng quan] Tìm không ra xã nào rồi xuất CSV', 'Từ khóa «{T} khongco»', [
  [`${TQ}, tìm «{T} khongco»`, 'Danh sách 0 xã'],
  ['Bấm «Xuất CSV»', RONG],
], { pre0: SO1 });
C('P1', 'CROSS-C', 'Cross-module', '[Sở tổng quan] Xã A thêm một lượt học rồi xuất lại CSV thì số lượt tăng 1', 'Một lượt mới ở xã A', [
  [`${TQ}, xuất CSV, ghi số lượt L0 của xã A`, 'Tệp có dòng xã A'],
  LOP('L1'), HV('H1'), CM('H1', 'L1'),
  ['SO_A tải lại tổng quan, xuất CSV lần hai', 'Số lượt của xã A bằng L0 + 1. Nếu L0 là «—» hoặc «-», số lượt bằng số trên màn sau khi tải lại và ≥ 1'],
], { don: DON_LOP, ref: 'D-17', pre: ['Không tester khác thao tác trong lúc chạy'] });
C('P2', 'CL', 'Output conformance', '[Sở tổng quan] Cột số, tỉ lệ và giá trị thiếu trong CSV khớp màn', 'Một xã có ô chỉ số thiếu số liệu', [
  [`${TQ}, chọn một xã có ít nhất một ô chỉ số hiện «—» hoặc «-» trên màn; chép số lớp, số lượt, kết quả chỉ số`, 'Không có xã nào thiếu số liệu → vế giá trị thiếu Blocked, dùng xã A cho các vế còn lại'],
  CSV('Số lớp, số lượt, tỉ lệ khớp màn; ô thiếu số liệu giữ «—» hoặc «-», không thành 0'),
], { ref: 'D-21' });

// ── 6. Sở báo cáo
U('UC-06 Sở báo cáo toàn tỉnh', 'STT 68; live 24/12', [SO], 'xóa báo cáo nháp do case tạo');
const BCSO = (loai, ten = '{T}', ky = 'năm học hiện tại') => `Mở «Báo cáo toàn tỉnh», lập báo cáo nháp loại ${loai}, kỳ ${ky}; đặt tên «${ten}» nếu có ô, không có thì chép thời điểm lập`;
C('P0', 'CL', 'Happy path', '[Sở báo cáo] «Tải Excel dự thảo» và «In PDF» tải về tệp thật', 'Báo cáo nháp Sơ kết «{T}»', [
  [BCSO('Sơ kết'), 'Báo cáo ở trạng thái Nháp'],
  ['Liệt kê nút xuất', 'Có «Tải Excel dự thảo» và «In PDF»; các nút bật được; thiếu nút → Blocked, ghi Spec mismatch'],
  ['Bấm «Tải Excel dự thảo»', 'Tải về tệp .xlsx, mở được'],
  ['Bấm «In PDF»', 'Tải về tệp .pdf hoặc mở bản in PDF'],
]);
for (const loai of ['Sơ kết', 'Tổng kết', 'Báo cáo Bộ']) {
  C('P1', 'EP', 'Output conformance', `[Sở báo cáo] Excel dự thảo loại ${loai} khớp số liệu trên màn`, `Loại ${loai}; kỳ năm học hiện tại`, [
    [BCSO(loai), 'Báo cáo nháp được lập'],
    'Chép số lớp, số lượt từng xã và tổng trên màn',
    ['Bấm «Tải Excel dự thảo», mở tệp', `Tệp ghi loại ${loai} và đúng kỳ; số liệu từng xã và tổng khớp màn; đủ mọi xã; mẫu báo cáo ghi nhận (D-31)`],
  ], { pre: ['Có ít nhất một xã có lượt > 0 trong kỳ; nếu không, BGD_A tạo một lượt «{T}» trước'], don: 'xóa báo cáo nháp và lượt học do case tạo' });
}
C('P1', 'CL', 'Output conformance', '[Sở báo cáo] In PDF khớp Excel dự thảo cùng báo cáo', 'Báo cáo nháp Tổng kết «{T}»', [
  BCSO('Tổng kết'), 'Bấm «Tải Excel dự thảo»', 'Bấm «In PDF»',
  ['Đối chiếu hai bản', 'Cùng kỳ, cùng danh sách xã, cùng số liệu; PDF đủ dấu, không cắt cột'],
]);
C('P1', 'EP', 'Output conformance', '[Sở báo cáo] Xuất báo cáo năm học trước chỉ chứa số liệu năm học trước', 'Năm học trước năm học hiện tại', [
  [`SO_A: ${BCSO('Sơ kết', '{T} NAY')}, ghi số lượt L0 của xã A`, 'Ghi L0'],
  LOP('L1'), HV('H1'), CM('H1', 'L1'),
  [`SO_A: ${BCSO('Sơ kết', '{T} NAY2')}`, 'Số lượt xã A = L0 + 1 (đối chứng; lệch → Blocked)'],
  [`SO_A: ${BCSO('Sơ kết', '{T} TRUOC', 'năm học trước')}, chép số lượt xã A`, 'Màn ghi năm học trước'],
  ['Bấm «Tải Excel dự thảo», mở tệp', 'Tệp ghi năm học trước; số lượt xã A khớp màn và không cộng lượt vừa tạo'],
], { don: 'xóa báo cáo nháp; ' + DON_LOP, pre: ['Không tester khác thao tác trong lúc chạy'] });
C('P1', 'EP', 'Output conformance', '[Sở báo cáo] Lọc xã A rồi xuất chỉ có số liệu thuộc bộ lọc', 'Lọc xã A hoặc khu vực của xã A', [
  BCSO('Sơ kết'),
  ['Lọc xã A; nếu chỉ có lọc khu vực thì lọc khu vực của xã A', 'Chỉ còn xã thuộc bộ lọc; xã thứ hai nằm ngoài bộ lọc (cùng khu vực → Blocked)'],
  ['Bấm «Tải Excel dự thảo», mở tệp', 'Tệp chỉ có xã thuộc bộ lọc, không có xã thứ hai'],
], { pre: ['Màn báo cáo không có bộ lọc xã hoặc khu vực → Not test kèm lý do', 'Có ít nhất 2 xã; thiếu → Blocked'] });
C('P2', 'ST', 'State transition', '[Sở báo cáo] Ghi nhận bản xuất sau khi phát hành nội bộ', 'Báo cáo «{T}» Sơ kết', [
  BCSO('Sơ kết'), 'Tải Excel dự thảo bản nháp',
  ['Bấm «Phát hành nội bộ»', 'Trạng thái đổi khỏi Nháp'],
  ['Bấm nút xuất còn hiển thị sau phát hành, chép tên nút', `${GHI('khác biệt giữa bản nháp và bản đã phát hành')}; số liệu khớp màn`],
], { pre: ['CHỐT AN TOÀN: chỉ phát hành khi QA xác nhận được phép và biết cách hoàn nguyên; chưa rõ → Blocked'], don: 'hoàn nguyên hoặc xóa báo cáo do case tạo' });
C('P0', 'AUTHZ', 'Permission', '[Sở báo cáo] XA_A không xuất được báo cáo toàn tỉnh', 'Báo cáo nháp Sơ kết «{T}»', [
  [`SO_A: ${BCSO('Sơ kết')}, chép URL`, 'SO_A thấy «Tải Excel dự thảo» (đối chứng)'],
  ['XA_A dán URL đã chép', 'Bị chặn hoặc về trang đăng nhập; không có nút xuất, không tải được tệp'],
], { don: 'SO_A xóa báo cáo nháp «{T}»', ref: 'D-13' });

// ── 7. Kết xuất tỉnh
U('UC-07 Kết xuất dữ liệu tỉnh', 'STT 107; D-13', [QT, 'Môi trường chỉ có dữ liệu mẫu (D-13)'], DON_LOP);
C('P1', 'CL', 'Happy path', '[Kết xuất tỉnh] Ghi nhận định dạng và thành phần tệp kết xuất', 'Lớp «{T} L1»', [
  LOP('L1'),
  ['QTHT_A chạy kết xuất toàn tỉnh', 'Tải về tệp thật'],
  ['Mở tệp', `${GHI('định dạng tệp và danh mục thành phần')}; có lớp «{T} L1»`],
]);
C('P1', 'CL', 'Output conformance', '[Kết xuất tỉnh] Tệp kết xuất có dữ liệu của cả hai xã kiểm thử', 'Lớp «{T} L1» ở xã A; lớp «{T} X2» ở xã thứ hai', [
  LOP('L1'), X2,
  ['QTHT_A chạy kết xuất, mở tệp', 'Có cả «{T} L1» và «{T} X2»'],
], { pre: [XA2], don: `${DON_LOP}; ${DON_X2}` });
C('P1', 'CL', 'Output conformance', '[Kết xuất tỉnh] CCCD và SĐT giữ số 0 đầu trong tệp kết xuất', 'CCCD thử 12 chữ số bắt đầu 000; SĐT thử bắt đầu 0', [
  HV('H1'),
  ['QTHT_A chạy kết xuất, tìm «{T} H1»', 'CCCD và SĐT giữ nguyên chuỗi đã nhập, không mất số 0 đầu, không thành dạng khoa học. Nếu CCCD bị che trong tệp kết xuất thì ghi nhận dạng che và chấm phần SĐT'],
], { don: 'xóa hồ sơ, tài khoản do case tạo' });
C('P1', 'CL', 'Negative', '[Kết xuất tỉnh] Tệp kết xuất không chứa mật khẩu dạng rõ hay khóa bí mật', 'Tài khoản thử qaelx68<RUN_ID> với mật khẩu thử riêng', [
  'QTHT_A tạo tài khoản cán bộ Trung tâm, tên đăng nhập qaelx68<RUN_ID>, họ tên «{T} TK», mật khẩu thử sinh riêng cho case',
  'Chạy kết xuất; nếu là tệp nén thì giải nén',
  ['Tìm tài khoản thử và chuỗi mật khẩu thử', 'Tìm thấy qaelx68<RUN_ID> hoặc «{T} TK» (đối chứng; không thấy → Blocked). Không có chuỗi mật khẩu thử trong mọi tệp con'],
  ['Rà các cột và khóa cấu hình trong tệp', 'Không có khóa bí mật, token hay chuỗi kết nối dạng rõ [ASSUMPTION — OWASP]'],
], { don: 'khóa hoặc xóa tài khoản do case tạo' });
C('P2', 'EG', 'Error handling', '[Kết xuất tỉnh] Bấm kết xuất hai lần liên tiếp không treo', 'Hai lần bấm liên tiếp', [
  ['Bấm kết xuất hai lần liên tiếp', 'Giao diện không treo; không lỗi máy chủ'],
  ['Mở các tệp tải về', NHIEU],
], { don: '' });

// ── 8. Kinh phí
U('UC-08 Kinh phí hoạt động', 'STT 6; live 24/12', [BGD], 'xóa khoản kinh phí do case tạo');
const KP = (s, loai = 'Khoản thu', tien = 100000, ngay = 'hôm nay') => loai === 'Khoản thu'
  ? `Bấm «Thêm khoản», Loại khoản = Khoản thu, Nguồn thu = Ngân sách (không có thì chọn giá trị đầu và chép lại), Số tiền ${tien}, Ngày ${ngay}, Nội dung «{T} ${s}», lưu`
  : `Bấm «Thêm khoản», Loại khoản = Khoản chi, Số tiền ${tien}, Ngày ${ngay}, Nội dung «{T} ${s}»; điền các ô bắt buộc form hiển thị; nếu bắt buộc chọn lớp thì gắn lớp «{T} L1» do case tạo; lưu`;
const MO_KP = 'Mở «Kinh phí hoạt động»';
const DON_KP = 'xóa khoản kinh phí do case tạo; xóa lớp «{T} L1» nếu đã tạo';
C('P1', 'CL', 'Happy path', '[Kinh phí] Mở CSV bằng Excel giữ đúng dấu tiếng Việt', 'Nội dung «{T} Khoản thu Đông Kinh»', [
  MO_KP, KP('Khoản thu Đông Kinh'), 'Bấm «Xuất CSV»',
  [CSV_XL, 'Nội dung «{T} Khoản thu Đông Kinh» và tiêu đề cột đủ dấu'],
  ['Kiểm 3 byte đầu của tệp', GHI('có BOM UTF-8 hay không')],
]);
C('P1', 'EP', 'Output conformance', '[Kinh phí] Lọc năm hiện tại rồi xuất CSV không có khoản năm trước', 'K1 ngày hôm nay; K2 ngày 15/06 năm trước', [
  MO_KP, KP('K1'), KP('K2', 'Khoản thu', 200000, '15/06 năm trước'),
  ['Lọc năm trước', 'Có «{T} K2» (đối chứng)'],
  ['Lọc năm hiện tại, ghi tổng K', 'Có «{T} K1», không có «{T} K2»'],
  CSV('Đúng K dòng, có «{T} K1», không có «{T} K2»'),
], { pre: ['Danh sách Năm có năm trước; không có → Blocked'] });
C('P1', 'EP', 'Output conformance', '[Kinh phí] Lọc kỳ chứa hôm nay rồi xuất CSV chỉ có khoản trong kỳ', 'K1 ngày hôm nay; K2 một ngày cùng năm nhưng thuộc kỳ khác', [
  MO_KP, KP('K1'), KP('K2', 'Khoản thu', 200000, 'một ngày cùng năm thuộc kỳ khác'),
  ['Lọc Cả năm', 'Có «{T} K1» và «{T} K2» (đối chứng)'],
  ['Lọc kỳ chứa hôm nay, ghi K', 'Có «{T} K1», không có «{T} K2»'],
  CSV('Đúng K dòng, có «{T} K1», không có «{T} K2»'),
], { pre: ['Danh sách Kỳ có ít nhất 2 kỳ ngoài «Cả năm»; không có → Blocked'] });
C('P1', 'EP', 'Output conformance', '[Kinh phí] Lọc chỉ khoản thu rồi xuất CSV không có khoản chi', 'K1 khoản thu; K2 khoản chi', [
  MO_KP, KP('K1'), KP('K2', 'Khoản chi', 50000),
  ['Để lọc «Thu và chi»', 'Có «{T} K1» và «{T} K2» (đối chứng)'],
  ['Lọc chỉ khoản thu, ghi K', 'Có «{T} K1», không có «{T} K2»'],
  CSV('Đúng K dòng, có «{T} K1», không có «{T} K2»'),
], { don: DON_KP });
C('P1', 'DT', 'Combination', '[Kinh phí] Lọc kết hợp năm, kỳ và khoản thu rồi xuất CSV', 'K1 thu hôm nay; K2 chi hôm nay; K3 thu năm trước; K4 thu cùng năm, thuộc kỳ khác', [
  MO_KP, KP('K1'), KP('K2', 'Khoản chi', 50000), KP('K3', 'Khoản thu', 70000, '15/06 năm trước'), KP('K4', 'Khoản thu', 80000, 'một ngày cùng năm thuộc kỳ khác'),
  ['Lọc năm hiện tại, kỳ chứa hôm nay, chỉ khoản thu, ghi K', 'Có «{T} K1»; không có K2, K3, K4'],
  CSV('Đúng K dòng; có «{T} K1»; không có K2, K3, K4'),
], { don: DON_KP });
C('P1', 'EP', 'Output conformance', '[Kinh phí] Danh sách nhiều hơn một trang thì CSV có đủ mọi khoản', 'Số khoản bằng cỡ trang + 1', [
  [`${MO_KP}, đọc cỡ trang P`, 'Ghi P; lưới không phân trang → Not test'],
  `${KP('01', 'Khoản thu', 1000)}; lặp lại cho đủ P + 1 khoản «{T} 01»…`,
  ['Lọc năm hiện tại, ghi tổng K', 'K lớn hơn P, có trang 2'],
  CSV('Đúng K dòng, đủ P + 1 khoản của case'),
]);
C('P1', 'CROSS-C', 'Cross-module', '[Kinh phí] Sửa và xóa khoản rồi xuất lại CSV theo dữ liệu mới', 'K1 sửa 100000 thành 150000; K2 bị xóa', [
  MO_KP, KP('K1'), KP('K2'),
  CSV('Có K1 100000 và K2'),
  ['Sửa số tiền «{T} K1» thành 150000', 'Lưu được 150000; không có chức năng sửa → Blocked'],
  ['Xóa «{T} K2» và xác nhận', 'K2 mất khỏi lưới; không có nút xóa → Blocked'],
  CSV('K1 là 150000; không còn K2'),
]);
C('P1', 'EG', 'Output conformance', '[Kinh phí] Nội dung có dấu phẩy, nháy kép, xuống dòng không làm vỡ cột CSV', 'Nội dung gồm hai dòng:\n{T}, "trích"\ndòng hai', [
  MO_KP, [KP('X').replace('«{T} X»', 'theo Test Data'), 'Lưu được; ô không nhận xuống dòng thì ghi nhận và dùng phần còn lại'],
  CSV('Nội dung nằm trọn một ô, khớp lưới; các cột khác không lệch'),
]);
C('P2', 'CL', 'Output conformance', '[Kinh phí] Ngày và số tiền thu, chi trong CSV khớp lưới', 'Khoản thu 1250000 và khoản chi 350000 cùng ngày hôm nay', [
  MO_KP, KP('K1', 'Khoản thu', 1250000), KP('K2', 'Khoản chi', 350000),
  CSV('Ngày khớp lưới; số tiền thu và chi đúng giá trị, dấu hoặc cột phân biệt thu/chi khớp lưới; ghi nhận định dạng (D-31)'),
], { don: DON_KP });
C('P0', 'AUTHZ', 'Permission', '[Kinh phí] CB_A không xuất được CSV kinh phí', '', [
  ['BGD_A mở «Kinh phí hoạt động», chép URL', 'BGD_A thấy «Xuất CSV» (đối chứng)'],
  ['CB_A xem menu', 'Không có mục «Kinh phí hoạt động»'],
  ['CB_A dán URL đã chép', 'Bị chặn, không có nút xuất, không tải được tệp'],
], { ref: 'D-33 (Q-EL-45)', don: '' });

// ── 9. Danh sách lớp
U('UC-09 Danh sách lớp', 'STT 12; CongNghiepVu.dc.html', [BGD, DESIGN('Xuất Excel')], DON_LOP);
const LN = (ten, ht = 'Trực tiếp', ngay = 'D+1', kt = 'sau khai giảng 7 ngày') => `BGD_A tạo chương trình «{T} CT» nếu chưa có. Tạo lớp ${ten}, chương trình «{T} CT», Thôn tổ chức = T_A, hình thức ${ht}, khai giảng ${ngay}, kết thúc ${kt}, sĩ số 30, lưu ở trạng thái Nháp. Không lưu được → Blocked, chép nguyên văn`;
const L = (s, ht, ngay, kt) => LN(`«{T} ${s}»`, ht, ngay, kt);
const ML = 'Mở «Lớp học»';
const XL = (kq) => ['Bấm «Xuất Excel», mở tệp', kq];
const DU = [`${ML}, tìm «{T}»`, 'Thấy đủ các lớp của case (đối chứng)'];
const CB_LOP = (s) => `Thêm một buổi D+1 08:00–09:00 cho «{T} ${s}», rồi BGD_A công bố`;
C('P1', 'EP', 'Happy path', '[Danh sách lớp] Giữ bộ lọc mặc định, không chọn thì Excel có đủ mọi lớp', 'Số lớp bằng cỡ trang + 1', [
  [`${ML}, đọc cỡ trang P`, 'Ghi P'],
  `${L('01')}; lặp lại cho đủ P + 1 lớp «{T} 01»…`,
  [`${ML}, giữ bộ lọc mặc định của màn, không chọn dòng nào, ghi N theo dòng tổng của lưới`, 'N lớn hơn P'],
  XL('Đúng N dòng, đủ P + 1 lớp của case'),
]);
C('P1', 'EP', 'Output conformance', '[Danh sách lớp] Tìm «{T} Tim» rồi xuất Excel chỉ có lớp khớp', 'Lớp «{T} Tim» và «{T} Khac»', [
  L('Tim'), L('Khac'), DU,
  ['Đổi từ khóa thành «{T} Tim»', 'Còn 1 lớp «{T} Tim»'],
  XL('Đúng 1 dòng «{T} Tim»; không có «{T} Khac»'),
]);
C('P1', 'EP', 'Output conformance', '[Danh sách lớp] Lọc năm học hiện tại rồi xuất Excel không có lớp năm học sau', 'L1 khai giảng và kết thúc trong năm học hiện tại; L2 khai giảng 01/10 của năm học sau', [
  L('L1', 'Trực tiếp', 'một ngày trong năm học hiện tại', 'một ngày sau khai giảng và vẫn trong năm học hiện tại'), L('L2', 'Trực tiếp', '01/10 của năm học sau'),
  [`${ML}, lọc năm học sau`, 'Có «{T} L2» (đối chứng)'],
  ['Lọc năm học hiện tại, ghi K', 'Có «{T} L1», không có «{T} L2»'],
  XL('Đúng K dòng, có «{T} L1», không có «{T} L2»'),
], { ref: 'D-33 (Q-EL-44)' });
C('P1', 'EP', 'Output conformance', '[Danh sách lớp] Lọc hình thức Trực tuyến rồi xuất Excel chỉ có lớp trực tuyến', 'L1 Trực tuyến; L2 Trực tiếp', [
  L('L1', 'Trực tuyến'), L('L2', 'Trực tiếp'), DU,
  ['Xóa từ khóa, lọc hình thức Trực tuyến, ghi K', 'Có «{T} L1», không có «{T} L2»'],
  XL('Đúng K dòng, mọi dòng Trực tuyến, không có «{T} L2»'),
]);
C('P1', 'DT', 'Combination', '[Danh sách lớp] Lọc kết hợp Trực tuyến và trạng thái Nháp rồi xuất Excel', 'L1 Trực tuyến Nháp; L2 Trực tuyến đã công bố; L3 Trực tiếp Nháp', [
  L('L1', 'Trực tuyến'), L('L2', 'Trực tuyến'), CB_LOP('L2'), L('L3', 'Trực tiếp'), DU,
  ['Xóa từ khóa, lọc Trực tuyến và Nháp, ghi K', 'Có «{T} L1»; không có L2, L3'],
  XL('Đúng K dòng; có «{T} L1»; không có L2, L3'),
]);
C('P2', 'EP', 'Output conformance', '[Danh sách lớp] Lọc Trực tiếp và sắp xếp theo thời gian rồi xuất Excel giữ thứ tự', 'L1 D+1; L2 D+3; L3 D+5', [
  L('L1', 'Trực tiếp', 'D+1'), L('L2', 'Trực tiếp', 'D+3'), L('L3', 'Trực tiếp', 'D+5'),
  [`${ML}, tìm «{T}», lọc Trực tiếp, sắp xếp theo thời gian giảm dần`, 'Thứ tự L3, L2, L1'],
  XL('Thứ tự L3, L2, L1'),
], { pre: ['Lưới không có sắp xếp → Not test kèm lý do'] });
C('P1', 'DT', 'Output conformance', '[Danh sách lớp] Chọn 1 lớp rồi xuất Excel', 'L1, L2; chọn L1', [
  L('L1'), L('L2'),
  [`${ML}, tìm «{T}», tick «{T} L1»`, 'Thanh chọn báo đã chọn 1 lớp'],
  XL('Tệp có «{T} L1». Nếu chỉ có L1: theo lớp đã chọn. Nếu có L1 và L2: theo bộ lọc. Ghi nhận hành vi (D-31). Thiếu L1 hoặc có lớp ngoài kết quả tìm → Failed'),
]);
C('P1', 'DT', 'Output conformance', '[Danh sách lớp] Chọn 2 lớp rồi xuất Excel', 'L1, L2, L3; chọn L1 và L2', [
  L('L1'), L('L2'), L('L3'),
  [`${ML}, tìm «{T}», tick L1 và L2`, 'Thanh chọn báo đã chọn 2 lớp'],
  XL('Tệp có «{T} L1» và «{T} L2». Nếu chỉ có L1, L2: theo lớp đã chọn. Nếu có thêm L3: theo bộ lọc. Ghi nhận hành vi (D-31). Thiếu L1 hoặc L2 hoặc có lớp ngoài kết quả tìm → Failed'),
]);
C('P1', 'DT', 'Combination', '[Danh sách lớp] Lọc Trực tuyến và chọn 1 lớp rồi xuất Excel', 'L1, L2 Trực tuyến; L3 Trực tiếp; chọn L1', [
  L('L1', 'Trực tuyến'), L('L2', 'Trực tuyến'), L('L3', 'Trực tiếp'),
  [`${ML}, tìm «{T}», lọc Trực tuyến, tick L1`, 'Lưới còn L1, L2; đã chọn 1 lớp'],
  XL('Tệp có «{T} L1»; không có L3; có hay không L2 thì ghi nhận (D-31). Thiếu L1 → Failed'),
]);
C('P1', 'CROSS-C', 'Cross-module', '[Danh sách lớp] Tạo, sửa, công bố lớp rồi xuất lại Excel theo dữ liệu mới', 'L1 đổi tên thành «{T} L1 sửa» rồi công bố', [
  [`${ML}, tìm «{T}», xuất Excel`, 'Không có «{T} L1»'],
  L('L1'),
  [`${ML}, tìm «{T}», xuất Excel`, 'Có «{T} L1» trạng thái Nháp'],
  'Đổi tên thành «{T} L1 sửa»', 'Thêm một buổi D+1 08:00–09:00 cho «{T} L1 sửa», rồi BGD_A công bố',
  [`${ML}, tìm «{T}», xuất Excel lần ba`, 'Tên là «{T} L1 sửa», trạng thái khớp trạng thái mới trên lưới'],
]);
C('P2', 'EG', 'Output conformance', '[Danh sách lớp] Tên lớp có dấu phẩy và ký tự đặc biệt không làm vỡ cột', 'Tên lớp «{T}, A&B (1) #2»', [
  LN('«{T}, A&B (1) #2»'),
  [`${ML}, tìm «{T}», xuất Excel`, 'Tên lớp nằm trọn một ô, khớp lưới; các cột khác không lệch'],
]);
C('P2', 'CL', 'Output conformance', '[Danh sách lớp] Cột thời gian, buổi đã học đúng kiểu và tên lớp 150 ký tự không bị cắt', `Tên lớp «{T}» kéo dài tới 150 ký tự có dấu; khai giảng D+1. ${DAI}`, [
  `${LN('theo Test Data')}. Tạo 3 buổi cho lớp`,
  [`${ML}, tìm «{T}», chép thời gian và buổi đã học`, 'Lưới có lớp, Buổi đã học «0/3»'],
  XL('Tên lớp đủ độ dài đã nhập; thời gian khớp lưới; ô Buổi đã học hiển thị «0/3» như lưới, không bị đổi thành ngày'),
]);
C('P0', 'AUTHZ', 'Permission', '[Danh sách lớp] Tệp Excel chỉ có lớp thuộc phạm vi đơn vị đang chọn', 'Lớp «{T} L1» ở Trung tâm của BGD_A; lớp «{T} X2» ở xã thứ hai', [
  L('L1'), X2,
  ['Ban giám đốc xã thứ hai xuất Excel danh sách lớp', 'Tệp có «{T} X2» (đối chứng)'],
  ['BGD_A mở «Lớp học», xuất Excel', 'Có «{T} L1»; không có «{T} X2»'],
  ['Nếu có tài khoản được chọn nhiều đơn vị ở «Phạm vi đơn vị»: chọn đơn vị A, xuất Excel; đổi sang đơn vị B, xuất Excel', 'Tệp A chỉ có lớp của A, tệp B chỉ có lớp của B. Không có tài khoản nhiều đơn vị → riêng vế này Blocked'],
], { pre: [XA2], ref: 'STT 103', don: `${DON_LOP}; ${DON_X2}` });

// ── 10. Chi tiết lớp
U('UC-10 Chi tiết lớp', 'STT 12; ChiTietLopHoc.dc.html', [BGD, DESIGN('Xuất danh sách học viên')], DON_LOP);
const XHV = (kq) => ['Mở chi tiết «{T} L1», bấm «Xuất danh sách học viên», mở tệp', kq];
const GHI_D = (n) => `${HS('«{T} H01»')}; lặp lại cho đủ ${n} hồ sơ và ghi danh vào «{T} L1» (duyệt nếu «Chờ duyệt»)`;
const SDT = 'Nếu SĐT hiển thị đầy đủ thì giữ nguyên chuỗi, còn số 0 đầu. Nếu SĐT bị che: [PENDING Q-EL-159] ghi nhận dạng che';
C('P2', 'CL', 'Happy path', '[Chi tiết lớp] Ghi nhận định dạng và cột của tệp danh sách học viên', 'Lớp có 2 học viên', [
  LOP('L1'), GHI_D(2),
  ['Mở chi tiết «{T} L1», bấm «Xuất danh sách học viên»', 'Tải về tệp thật'],
  ['Mở tệp', `${GHI('định dạng tệp và danh sách cột')}; có đúng 2 học viên`],
]);
C('P2', 'EG', 'Error handling', '[Chi tiết lớp] Lớp chưa có học viên rồi xuất danh sách', 'Lớp 0 học viên', [
  LOP('L1'),
  ['Mở chi tiết «{T} L1», bấm «Xuất danh sách học viên»', RONG],
]);
C('P1', 'EP', 'Output conformance', '[Chi tiết lớp] Lớp nhiều học viên hơn một trang thì tệp có đủ', 'Số học viên bằng cỡ trang tab Học viên + 1', [
  LOP('L1'),
  ['Mở tab Học viên, đọc cỡ trang P', 'Ghi P; tab không phân trang → Not test'],
  'Đặt sĩ số tối đa của «{T} L1» ≥ P + 1',
  [GHI_D('P + 1'), 'Tab Học viên có P + 1 học viên, không ai ở danh sách chờ'],
  XHV('Đủ P + 1 học viên'),
]);
C('P1', 'CROSS-C', 'Cross-module', '[Chi tiết lớp] Thêm và hủy ghi danh rồi xuất lại theo danh sách mới', 'H1, H2 ban đầu; thêm H3; H1 tự hủy', [
  LOP('L1', 'Trực tiếp', 'CT', 'mai'),
  'Tự đăng ký tài khoản dân DAN_A trên portal Trung tâm (bypass OTP, D-11), họ tên «{T} H1». DAN_A đăng ký «{T} L1»; BGD_A duyệt nếu có bước duyệt',
  HV('H2'), HV('H3'), GD('H2', 'L1'),
  XHV('Có H1, H2'),
  GD('H3', 'L1'),
  ['DAN_A hủy đăng ký «{T} L1» trước buổi đầu', 'Hủy được; tab Học viên không còn «{T} H1». Không có nút hủy → Blocked'],
  XHV('Có H2, H3; không có H1'),
], { ref: 'D-33 (Q-EL-77)' });
C('P1', 'CL', 'Output conformance', '[Chi tiết lớp] SĐT và CCCD trong tệp giữ số 0 đầu', 'CCCD thử 12 chữ số bắt đầu 000; SĐT thử bắt đầu 0', [
  LOP('L1'), HV('H1'), GD('H1', 'L1'),
  XHV(`${SDT}. CCCD giữ nguyên chuỗi, còn số 0 đầu, không thành dạng khoa học; tệp không có hai cột này → Not test`),
], { ref: 'Q-EL-159' });
C('P0', 'AUTHZ', 'Permission', '[Chi tiết lớp] GV_A xuất danh sách học viên thì CCCD ở dạng che', 'H1 có CCCD thử', [
  LOP('L1'), HV('H1'), GD('H1', 'L1'),
  XHV('BGD_A thấy CCCD đầy đủ (đối chứng). Tệp BGD_A không có cột CCCD → vế đối chứng Blocked'),
  ['GV_A mở chi tiết «{T} L1», tìm nút «Xuất danh sách học viên» và bấm nếu có', 'GV_A không có nút xuất hoặc bị chặn → đạt (không lộ CCCD). Nếu tải được: tìm chuỗi CCCD đầy đủ trong toàn tệp, không thấy'],
], { ref: 'D-33 (Q-EL-11)', pre: ['GV_A được phân công lớp «{T} L1» và không được giao quản lý hồ sơ'] });

// ── 11. AdminCenter
U('UC-11 AdminCenter nhánh tỉnh', 'AdminCenter.dc.html; Q-EL-194', ['Tài khoản đội vận hành VH_A trên AdminCenter. Phạm vi AdminCenter chờ Q-EL-194 (chưa có domain/tài khoản → Blocked). Khi mở được thì chấm bình thường', DESIGN('Xuất báo cáo')]);
const AC = 'Mở «Nhánh tỉnh»';
const XAC = (kq) => ['Bấm «Xuất báo cáo», mở tệp', kq];
C('P1', 'CL', 'Happy path', '[AdminCenter] Xuất báo cáo tải về tệp thật đủ số nhánh', 'Giữ bộ lọc mặc định', [
  [`${AC}, giữ bộ lọc mặc định của màn, ghi N theo dòng tổng của lưới`, 'Có nút «Xuất báo cáo» bật được'],
  ['Bấm «Xuất báo cáo»', 'Tải về tệp thật'],
  ['Mở tệp', `${GHI('định dạng và danh sách cột')}; có N nhánh khớp lưới; tiếng Việt đủ dấu`],
]);
C('P1', 'EP', 'Output conformance', '[AdminCenter] Tìm một mã nhánh rồi xuất chỉ có nhánh khớp', 'Mã nhánh có cả dòng khớp và dòng không khớp', [
  LOC1(AC, 'mã nhánh'),
  ['Nhập mã đã chọn vào ô tìm, ghi K', 'Còn K nhánh khớp'],
  XAC(NGOAI),
]);
C('P1', 'EP', 'Output conformance', '[AdminCenter] Lọc một giai đoạn rồi xuất chỉ có nhánh cùng giai đoạn', 'Giai đoạn có cả dòng khớp và dòng không khớp', [
  LOC1(AC, 'giai đoạn'),
  ['Lọc theo giai đoạn đã chọn, ghi K', 'Mọi nhánh cùng giai đoạn'],
  XAC(NGOAI),
]);
C('P1', 'EP', 'Output conformance', '[AdminCenter] Lọc một tình trạng rồi xuất chỉ có nhánh cùng tình trạng', 'Tình trạng có cả dòng khớp và dòng không khớp', [
  LOC1(AC, 'tình trạng'),
  ['Lọc theo tình trạng đã chọn, ghi K', 'Mọi nhánh cùng tình trạng'],
  XAC(NGOAI),
]);
C('P2', 'EG', 'Error handling', '[AdminCenter] Tìm không ra nhánh nào rồi xuất báo cáo', 'Từ khóa «{T} khongco»', [
  [`${AC}, tìm «{T} khongco»`, 'Lưới 0 dòng'],
  ['Bấm «Xuất báo cáo»', RONG],
]);
C('P1', 'CL', 'Negative', '[AdminCenter] Tệp báo cáo không chứa chuỗi kết nối hay thông tin bí mật', 'Không lọc', [
  AC, XAC('Tệp có ít nhất 1 nhánh (đối chứng). Không có chuỗi kết nối, mật khẩu, token hay khóa bí mật [ASSUMPTION — OWASP]'),
]);

// ── 12. App kết quả học tập
const DON_KQ = 'xóa kết quả, bài kiểm tra → ' + DON_LOP;
U('UC-12 App kết quả học tập', 'STT 21; MB-TT-KetQuaHocTap.dc.html', [APP, DESIGN('Xuất Excel')], DON_KQ);
const KQL = (s = 'L1', dk = '≥2 buổi và điểm ≥5', batdau = 'hiện tại + 10 phút') => `BGD_A tạo khóa «{T} KH» thuộc chương trình «{T} CT» nếu chưa có, đặt điều kiện hoàn thành ${dk} ở khóa hoặc lớp tùy bản giao. Tạo lớp «{T} ${s}» Trực tiếp, Thôn tổ chức T_A, sĩ số 30, giáo viên GV_A; 3 buổi hôm nay, mỗi buổi 10 phút, nối tiếp từ ${batdau}; công bố lớp. Tạo bài kiểm tra cuối khóa trên giấy. Không dựng được → Blocked`;
const KQ = KQL();
const HSN = (ds) => `${HS(`«{T} ${ds[0]}»`)}; tạo tương tự ${ds.slice(1).map((x) => `«{T} ${x}»`).join(', ')} và ghi danh cả ${ds.length} vào «{T} L1»`;
const HV3 = `${HSN(['A', 'B', 'C'])}. Trong giờ từng buổi, GV_A điểm danh A và C đủ 3 buổi, B chỉ buổi 1`;
const MKQ = 'GV_A kết thúc lớp; BGD_A mở «Kết quả học tập» của «{T} L1»';
const MKQ_CHO = 'Chờ qua giờ kết thúc buổi cuối rồi ' + MKQ;
const DIEM = 'Mỗi học viên có trong tệp có điểm và kết quả khớp màn';
C('P1', 'EP', 'Happy path', '[App kết quả] Ở tab Đạt xuất Excel', 'A = 8 (Đạt); B = 9 (Thiếu buổi); C = 3 (Chưa đạt điểm)', [
  KQ, HV3, MKQ, 'Nhập điểm theo Test Data',
  ['Chọn tab Đạt', 'Chỉ còn A'],
  XL(`${GHI('tệp chỉ có A hay có cả lớp')}; không có người ngoài lớp. ${DIEM}`),
]);
C('P1', 'EP', 'Output conformance', '[App kết quả] Ở tab Chưa đạt xuất Excel', 'A = 8 (Đạt); B = 9 (Thiếu buổi); C = 3 (Chưa đạt điểm)', [
  KQ, HV3, MKQ, 'Nhập điểm theo Test Data',
  ['Chọn tab Chưa đạt', 'Còn B và C'],
  XL(`${GHI('tệp chỉ có B, C hay có cả lớp')}; không có người ngoài lớp. ${DIEM}`),
]);
C('P1', 'EP', 'Output conformance', '[App kết quả] Lớp 20 học viên nhiều hơn số đang hiển thị thì Excel có đủ cả lớp', '20 hồ sơ «{T} H01»…«{T} H20»', [
  KQ, GHI_D(20),
  [`${MKQ}, đọc số dòng hiển thị ban đầu V`, 'V < 20. Nếu màn hiển thị cả 20 → Not test kèm lý do'],
  XL('Tệp đủ 20 học viên'),
]);
C('P1', 'CL', 'Output conformance', '[App kết quả] Lớp không yêu cầu điểm xuất Excel khớp kết quả trên màn', 'A đủ buổi điểm 4; B thiếu buổi điểm 9', [
  KQL('L1', '≥2 buổi, không yêu cầu điểm tối thiểu'),
  `${HSN(['A', 'B'])}. Trong giờ từng buổi, GV_A điểm danh A đủ 3 buổi, B chỉ buổi 1`,
  MKQ, 'Nhập điểm theo Test Data',
  XL('A «Đạt», B «Thiếu buổi»; điểm khớp màn'),
], { ref: 'MB-TT-KetQuaHocTap-KhongDiem.dc.html' });
C('P1', 'CROSS-C', 'Cross-module', '[App kết quả] Sửa điểm A từ 4 lên 6 rồi xuất lại Excel', 'A = 4 rồi sửa thành 6', [
  KQ, HV3, MKQ, 'Nhập điểm A = 4',
  XL('A điểm 4, «Chưa đạt điểm»'),
  'Sửa điểm A thành 6',
  XL('A điểm 6, «Đạt»'),
]);
C('P2', 'EG', 'Error handling', '[App kết quả] Lớp chưa có học viên rồi xuất Excel', 'Lớp 0 học viên', [
  KQ, [MKQ_CHO, 'Danh sách 0 học viên; không mở được màn kết quả → Not test'],
  ['Bấm «Xuất Excel»', RONG],
]);
const HSTEN = [`${HS('có tên theo Test Data')}; ghi danh vào «{T} L1» và điểm danh đủ 3 buổi`, 'Form từ chối tên → ghi nhận thông báo, Blocked'];
C('P2', 'CL', 'Output conformance', '[App kết quả] Điểm 7,5 là kiểu số và tên học viên 100 ký tự không bị cắt', `Họ tên «{T}» kéo dài 100 ký tự có dấu, điểm 7,5. ${DAI}`, [
  KQ, HSTEN, MKQ, 'Nhập điểm 7,5',
  XL('Tên đủ độ dài đã nhập; điểm 7,5 là kiểu số, không thành 75'),
]);
C('P2', 'EG', 'Output conformance', '[App kết quả] Tên học viên có dấu phẩy và ký tự đặc biệt không làm vỡ cột', 'Tên «{T}, A&B (1)»', [
  KQ, HSTEN, MKQ,
  XL('Tên nằm trọn một ô; các cột khác không lệch'),
]);
C('P0', 'AUTHZ', 'Permission', '[App kết quả] Excel chỉ có học viên của lớp đang mở', 'L1 có A; L2 có D', [
  KQ, KQL('L2', undefined, 'sau buổi cuối của L1'), HV('A'), GD('A', 'L1'), HV('D'), GD('D', 'L2'),
  MKQ_CHO,
  XL('Có «{T} A»; không có «{T} D»'),
  ['Chờ qua giờ kết thúc buổi cuối của «{T} L2», GV_A kết thúc L2; BGD_A mở kết quả «{T} L2», xuất Excel', 'Có «{T} D» (đối chứng)'],
]);

// ── 13. App khảo sát
U('UC-13 App kết quả khảo sát', 'STT 17; MB-TT-KhaoSat-KetQua.dc.html', [APP, DESIGN('Xuất Excel')], 'xóa câu trả lời → đợt khảo sát → tài khoản, hồ sơ do case tạo');
const KS = 'BGD_A mở «Tạo đợt khảo sát»: tên «{T} KS», ngày mở D, ngày đóng D+7, Đơn vị trả lời = «Mỗi người 1 phiếu», Phạm vi = tất cả thôn; câu 1 «Chọn một» (Kỹ năng số / Pháp luật), câu 2 «Trả lời ngắn» không bắt buộc; bật «Thông báo trên ứng dụng người dân»; bấm «Mở khảo sát» và xác nhận';
const PH = (a, gop = '«{T} góp ý»') => `Tự đăng ký tài khoản dân trên app (bypass OTP, D-11), họ tên «{T} ${a}», thôn T_A. ${a} mở đợt «{T} KS», chọn Kỹ năng số, nhập góp ý ${gop} và gửi`;
const DONG = 'BGD_A đóng đợt, mở kết quả';
C('P2', 'EG', 'Error handling', '[App khảo sát] Đợt chưa có phiếu nào rồi xuất Excel', '0 phiếu', [
  KS, [DONG, 'Phiếu đã thu 0'],
  ['Bấm «Xuất Excel»', RONG_TH],
]);
C('P1', 'EP', 'Happy path', '[App khảo sát] Có nhiều góp ý hơn số đang hiển thị thì Excel có đủ mọi góp ý', 'Ít nhất 4 phiếu, mỗi phiếu một góp ý «{T} góp ý <tên người gửi>»', [
  KS, ...['DAN_A', 'DAN_B', 'DAN_C', 'DAN_D'].map((a) => PH(a, `«{T} góp ý ${a}»`)),
  ['BGD_A mở chi tiết đợt đang mở, xem phần góp ý', 'Có «Xem tất cả N góp ý»'],
  ['Nếu màn hiển thị hết 4 góp ý thì tăng số phiếu tới khi xuất hiện «Xem tất cả N góp ý»; nếu chỉ xem được góp ý sau khi đóng đợt thì tạo đợt mới «{T} KS2» với số phiếu gấp đôi', 'Ghi N'],
  DONG,
  XL('Tệp đủ N góp ý'),
]);
C('P1', 'CROSS-C', 'Cross-module', '[App khảo sát] Thêm phiếu mới rồi xuất Excel thì có đủ 2 phiếu', '1 phiếu rồi thêm 1 phiếu', [
  KS, PH('DAN_A', '«{T} góp ý DAN_A»'),
  ['BGD_A mở chi tiết đợt đang mở, chép số phiếu', 'Số phiếu = 1'],
  PH('DAN_B', '«{T} góp ý DAN_B»'),
  [`${DONG}, xuất Excel`, 'Tệp có 2 phiếu, có cả góp ý của DAN_A và DAN_B'],
]);
C('P1', 'EG', 'Output conformance', '[App khảo sát] Góp ý có dấu phẩy, xuống dòng, ký tự đặc biệt không làm vỡ cột', 'Góp ý gồm hai dòng:\n{T}, A&B "trích"\ndòng hai', [
  KS, PH('DAN_A', 'theo Test Data'), DONG,
  XL('Góp ý nằm trọn một ô, khớp nội dung đã gửi; các cột khác không lệch'),
]);
C('P2', 'CL', 'Output conformance', '[App khảo sát] Ngày góp ý và số liệu trong Excel đúng kiểu', '1 phiếu gửi hôm nay', [
  KS, PH('DAN_A'), DONG,
  XL('Ngày góp ý là hôm nay; số phiếu và số lượt chọn là kiểu số, khớp màn'),
]);
C('P0', 'AUTHZ', 'Permission', '[App khảo sát] CB_A không xuất được kết quả khảo sát', 'Đợt đã đóng có 1 phiếu', [
  KS, PH('DAN_A'), [DONG, 'BGD_A thấy «Xuất Excel» (đối chứng)'],
  ['Đăng nhập app bằng CB_A, tìm mục khảo sát', 'Không có mục khảo sát hoặc không có nút xuất'],
  ['Lấy liên kết sâu của đợt «{T} KS» từ bản dựng hoặc từ Dev; CB_A mở liên kết đó', 'Bị chặn, không xuất được. Không có liên kết sâu → riêng bước này Blocked'],
], { ref: 'D-33 (Q-EL-45)' });

// ── 14. App tệp lỗi
const MAU = 'Dùng mẫu nhập tải từ hệ thống; không có mẫu → Blocked';
const NLOI = DESIGN('Tải file các dòng lỗi');
U('UC-14 App tải file các dòng lỗi', 'STT 114; MB-TT-HocVien-NhapExcel.dc.html', [APP, MAU, NLOI], 'xóa hồ sơ do case tạo');
const NEN = 'Dòng nền: Họ và tên «{T} A», ngày sinh 01/01 của năm hiện tại − 30, giới tính Nữ, thôn T_A, SĐT thử 10 số bắt đầu bằng 0 lưu dạng chữ, và mọi cột bắt buộc khác của mẫu. Chỉ đổi đúng trường lỗi nêu trong case';
const NHAP = 'Mở «Hồ sơ học viên», bấm «Nhập Excel», chọn tệp theo Test Data, chờ màn «Kết quả nhập Excel»';
C('P2', 'CL', 'Happy path', '[App tệp lỗi] Ghi nhận định dạng và cột của file các dòng lỗi', `${NEN}.\nTệp 1 dòng: đổi SĐT thành «abc»`, [
  [NHAP, 'Có 1 dòng lỗi'],
  ['Bấm «Tải file các dòng lỗi»', 'Tải về tệp thật'],
  ['Mở tệp', `${GHI('định dạng và danh sách cột')}; có đúng dòng «{T} A» kèm lý do`],
], { pre: [THON] });
C('P2', 'EG', 'Error handling', '[App tệp lỗi] Tệp không có dòng lỗi thì ghi nhận nút tải file lỗi', `${NEN}.\nTệp 1 dòng: giữ nguyên dòng nền`, [
  [NHAP, 'Hợp lệ 1, Có lỗi 0'],
  ['Tìm nút «Tải file các dòng lỗi»', `${GHI('nút ẩn, khóa hay vẫn bấm được')}; nếu tải được thì tệp không có dòng dữ liệu`],
], { pre0: [APP, MAU, DESIGN('Nhập Excel'), THON] });
C('P1', 'CL', 'Output conformance', '[App tệp lỗi] SĐT trong file các dòng lỗi giữ số 0 đầu', `${NEN}.\nTệp 1 dòng: đổi thôn thành giá trị không có trong danh mục`, [
  [NHAP, 'Có 1 dòng lỗi thôn'],
  ['Bấm «Tải file các dòng lỗi», mở tệp', SDT],
], { pre: [THON], ref: 'Q-EL-159' });
C('P2', 'EG', 'Output conformance', '[App tệp lỗi] Dòng lỗi có ký tự đặc biệt không làm vỡ cột', `${NEN}.\nTệp 1 dòng: họ tên «{T}, A&B (1)», đổi SĐT thành «abc»`, [
  [NHAP, 'Có 1 dòng lỗi'],
  ['Bấm «Tải file các dòng lỗi», mở tệp', 'Tên nằm trọn một ô; các cột khác không lệch'],
], { pre: [THON] });

// ── 15. Chung
U('UC-15 Hành vi chung khi xuất', 'Checklist 13.5', [BGD], DON_LOP);
C('P2', 'EG', 'Error handling', '[Web] Bấm xuất Excel liên tiếp khi đang tải không treo', 'Báo cáo hoạt động, kỳ mặc định', [
  LOP('L1'), 'Mở «Báo cáo hoạt động»',
  ['Bấm xuất Excel 3 lần liên tiếp', 'Giao diện không treo; không lỗi máy chủ'],
  ['Mở các tệp tải về', NHIEU],
]);
C('P1', 'ST', 'Permission', '[Web] Đăng xuất ở tab khác rồi bấm xuất Excel thì không tải được dữ liệu', 'Hai tab cùng phiên BGD_A', [
  LOP('L1'),
  ['Tab 1 mở «Báo cáo hoạt động», xuất Excel', 'Tải được tệp (đối chứng)'],
  'Tab 2 đăng xuất',
  ['Quay lại tab 1, bấm xuất Excel', 'Không tải được tệp chứa dữ liệu; chuyển về đăng nhập hoặc báo hết phiên. Nếu tệp được sinh trên trình duyệt từ dữ liệu đã tải, ghi nhận; sàn: sau khi tải lại tab 1 thì về trang đăng nhập'],
], { pre: [NET] });
C('P3', 'CL', 'Output conformance', '[Web] Ghi nhận tên tệp xuất của từng màn', 'Mỗi màn xuất một lần', [
  LOP('L1'), HV('H1'), CM('H1', 'L1'), MO_KP, KP('K1'),
  ['Xuất từ Báo cáo hoạt động, Kinh phí, Lớp học, Chi tiết lớp «{T} L1»', `${GHI('tên tệp từng màn')}. Màn design không có nút thì ghi Not test cho màn đó`],
  ['SO_A xuất từ Tổng quan toàn tỉnh', GHI('tên tệp tổng quan')],
  [`SO_A: ${BCSO('Sơ kết')}, bấm «Tải Excel dự thảo»`, GHI('tên tệp báo cáo tỉnh')],
  ['XA_A xuất báo cáo hoạt động xã', GHI('tên tệp báo cáo xã')],
  ['QTHT_A kết xuất tỉnh', GHI('tên tệp kết xuất tỉnh')],
], { don: 'xóa khoản kinh phí, báo cáo nháp → ' + DON_LOP });
C('P2', 'EG', 'Error handling', '[App] Chạm xuất Excel liên tiếp không treo', 'Kết quả học tập', [
  KQ, HV3, MKQ,
  ['Chạm «Xuất Excel» 3 lần liên tiếp', 'App không treo, không văng'],
  ['Mở các tệp tải về', NHIEU],
], { pre0: [APP, DESIGN('Xuất Excel')], don: DON_KQ });
C('P1', 'ST', 'Permission', '[App] Hết phiên rồi bấm xuất Excel thì không tải được dữ liệu', 'Tài khoản Ban giám đốc thử «{T} TK» do case tạo', [
  KQ, HV3, 'GV_A kết thúc lớp',
  'QTHT_A tạo tài khoản Ban giám đốc «{T} TK» cùng Trung tâm; đăng nhập app bằng tài khoản này',
  'Mở «Kết quả học tập» của «{T} L1»',
  XL('Tải được tệp (đối chứng)'),
  'Làm hết phiên của «{T} TK» theo cách Dev xác nhận (thu hồi phiên hoặc chờ hết hạn phiên); chưa có cách → Blocked',
  ['Trên app bấm «Xuất Excel»', 'Không tải được tệp chứa dữ liệu; về đăng nhập hoặc báo hết phiên'],
], { pre0: [APP, DESIGN('Xuất Excel')], ref: 'Q-EL-193', don: 'xóa kết quả → điểm danh/ghi danh → lớp → hồ sơ → khóa học → chương trình → tài khoản «{T} TK»' });
C('P3', 'CL', 'Output conformance', '[App] Ghi nhận tên tệp xuất của từng màn', `Mỗi màn xuất một lần.\n${NEN}.\nTệp nhập 1 dòng: đổi SĐT thành «abc»`, [
  KQ, HV3, MKQ, ['Bấm «Xuất Excel»', GHI('tên tệp kết quả học tập')],
  KS, PH('DAN_A'), DONG, ['Bấm «Xuất Excel»', GHI('tên tệp kết quả khảo sát')],
  [NHAP, 'Có 1 dòng lỗi'],
  ['Bấm «Tải file các dòng lỗi»', GHI('tên tệp dòng lỗi')],
], { pre0: [APP, DESIGN('Xuất Excel')], don: 'xóa câu trả lời, đợt khảo sát → ' + DON_KQ });

// ── 16. Security
U('UC-16 Lane security xuất tệp', 'Checklist 19', [SEC, BGD], DON_LOP);
const CTD = '=1+1&"{T}"';
const CT = `Tìm thấy dòng chứa «{T}»; không thấy → Blocked. Ô hiển thị nguyên chuỗi ${CTD} (có thể kèm dấu nháy đơn ở đầu) dưới dạng chữ. Nếu ô hiện 2{T} hoặc thanh công thức cho thấy ô đang là công thức → Failed`;
const LUU_CT = 'Lưu được; bị chặn ngay thì ghi nhận và kết thúc';
C('P1', 'EG', 'Negative', '[Security] CSV kinh phí vô hiệu nội dung bắt đầu bằng công thức', `Nội dung: ${CTD}`, [
  [`${MO_KP}, bấm «Thêm khoản», Loại khoản = Khoản thu, Nguồn thu = Ngân sách, số tiền 100000, ngày hôm nay, Nội dung theo Test Data, lưu`, LUU_CT],
  CSV(CT),
], { don: 'xóa khoản kinh phí do case tạo' });
C('P1', 'EG', 'Negative', '[Security] Excel báo cáo hoạt động vô hiệu tên lớp bắt đầu bằng công thức', `Tên lớp: ${CTD}`, [
  [LOP('L1') + '; đổi tên lớp theo Test Data', LUU_CT],
  ['Mở «Báo cáo hoạt động», lọc chương trình «{T} CT», bấm «Xem báo cáo», xuất Excel, mở tệp', CT],
]);
C('P1', 'EG', 'Negative', '[Security] Excel khảo sát vô hiệu góp ý bắt đầu bằng công thức', `Góp ý: ${CTD}`, [
  KS, [PH('DAN_A', 'theo Test Data'), 'Gửi được; bị chặn ngay thì ghi nhận và kết thúc'],
  DONG, XL(CT),
], { pre0: [SEC, APP, DESIGN('Xuất Excel')], don: 'xóa câu trả lời → đợt khảo sát → tài khoản do case tạo' });
C('P1', 'EG', 'Negative', '[Security] File các dòng lỗi vô hiệu giá trị bắt đầu bằng công thức', `${NEN}.\nTệp 1 dòng: họ tên dạng chữ ${CTD}, đổi SĐT thành «abc»`, [
  [NHAP, 'Có 1 dòng lỗi'],
  ['Bấm «Tải file các dòng lỗi», mở tệp', CT],
], { pre0: [SEC, APP, MAU, NLOI, THON], don: 'xóa hồ sơ do case tạo' });
const API = ['BGD_A xuất báo cáo hoạt động, Copy as cURL yêu cầu xuất', 'Yêu cầu trả tệp có «{T} L1» (đối chứng). Không có yêu cầu xuất → Not test kèm lý do'];
const CHAN = (ma) => `4xx (kỳ vọng ${ma}). 400 lỗi token chống giả mạo → Blocked. 2xx có «{T} L1» → Failed; 2xx rỗng → chép thân, Blocked`;
C('P0', 'AUTHZ', 'Permission', '[Security] Vai không quyền gọi thẳng API xuất bị từ chối', 'API xuất báo cáo hoạt động', [
  LOP('L1'), HV('H1'), CM('H1', 'L1'), API,
  ['Thay token bằng token CB_A rồi gửi lại yêu cầu', CHAN(403)],
], { pre: [NET] });
C('P0', 'AUTHZ', 'Permission', '[Security] Chưa đăng nhập gọi thẳng API xuất bị từ chối', 'API xuất báo cáo hoạt động', [
  LOP('L1'), HV('H1'), CM('H1', 'L1'), API,
  ['Bỏ token đăng nhập rồi gửi lại yêu cầu', CHAN(401)],
], { pre: [NET] });
C('P0', 'AUTHZ', 'Permission', '[Security] Đổi mã đơn vị trong yêu cầu xuất không lấy được dữ liệu xã khác', 'Lớp «{T} X2» ở xã thứ hai', [
  X2,
  ['Ban giám đốc xã thứ hai xuất báo cáo, ghi lại yêu cầu xuất', 'Tệp có «{T} X2» (đối chứng)'],
  ['BGD_A xuất báo cáo hoạt động, Copy as cURL yêu cầu xuất; tìm tham số mã đơn vị/Trung tâm trong yêu cầu', 'Không có tham số mã đơn vị → Not test kèm lý do'],
  ['Thay bằng mã của xã thứ hai lấy từ yêu cầu xuất của xã đó, gửi lại bằng phiên BGD_A', 'Bị từ chối hoặc chỉ trả dữ liệu đơn vị của BGD_A; không có «{T} X2»'],
], { pre: [XA2, NET], don: DON_X2 });
