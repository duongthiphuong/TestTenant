// Đợt 10 — Nhập từ Excel. Phần 2: ../phan-2-kich-ban-20261228.md · Phần 1: ../phan-1-tra-loi-20261228.md
// {T} = QA-AUTOTEST <ID> <RUN_ID>. Mỗi kịch bản Phần 2 = 1 case. Ô trống = ô rỗng thật (R-93).
// Chạy `node w10.mjs` để kiểm và dump ../.draft_import_excel.json. Không xuất Excel.

export const SHEETS = {
  HVW: 'HVW Nhập Excel web TT',
  HVT: 'HVT Nhập Excel web thôn',
  HVA: 'HVA Nhập Excel app TT',
  HVAT: 'HVAT Nhập Excel app thôn',
  TKN: 'TKN Nhập Excel tài khoản',
};
export const CASES = [];

const NHANH = {
  EP: 'Lớp tương đương', DT: 'Bảng quyết định', ST: 'Chuyển trạng thái', EG: 'Đoán lỗi',
  CL: 'Đối chiếu đầu ra', BVA: 'Giá trị biên', AUTHZ: 'Phân quyền và phạm vi dữ liệu',
};
const seq = {};
let ctx = {};

const DX = (n, t) => `«theo đề xuất câu ${n}»: ${t}. Không chấm Pass/Fail phần đề xuất cho đến khi QA/BA chốt. Sàn: không lỗi máy chủ`;
const CHOT = (t) => `[CHỐT] Ghi nhận hành vi thực tế: ${t}. Không chấm đạt/không đạt phần chưa chốt. Sàn: không lỗi máy chủ, không bỏ dòng im lặng`;
const QS = (t) => `quan sát: ghi nhận ${t}, không chấm`;
const CHO = (q, t) => `chờ BA (${q}): ${t}. Không bịa expected phần thiếu luật`;
const SAN = 'Sàn: không lỗi máy chủ; không bỏ dòng im lặng (D-31 Q-EL-69)';
const IM = 'Bỏ dòng im lặng là lỗi (D-31 Q-EL-69)';

const BGD = 'Đăng nhập BGD_A trên domain Trung tâm';
const CB = 'Đăng nhập CB_A trên domain Trung tâm';
const GV = 'Đăng nhập GV_A trên domain Trung tâm';
const DAN = 'Đăng nhập DAN_A trên portal Trung tâm (tự đăng ký trong case nếu chưa có, bypass OTP, D-11)';
const THON = 'Đăng nhập THON_A trên domain Trung tâm (thôn phụ trách: T_A); thiếu THON_A → Blocked (Q-EL-01)';
const QT = 'Đăng nhập QTHT_A vào cổng quản trị đơn vị; thiếu tài khoản quản trị đơn vị → Blocked (Q-EL-01)';
const XA = 'Đăng nhập XA_A (cán bộ UBND xã) trên domain Trung tâm (D-13); thiếu XA_A → Blocked (Q-EL-01)';
const WEB_NUT = 'Live 24/12 chưa thấy nút nhập Excel tại màn Hồ sơ học viên. Khi chạy không có nút hoặc không mở được chức năng → Blocked, ghi Spec mismatch (câu 1, D-12)';
const APP_BD = 'Chưa có bản dựng app → Blocked (D-30 Q-EL-15). Design thiếu màn chọn/tải mẫu: ghi nhận theo Q-EL-169';
const MAU = 'Dùng mẫu tải từ hệ thống (D-31 Q-EL-69); không có mẫu → Blocked';
const SEC = 'Chỉ chạy khi người dùng gọi tên lane security trong chính lượt chạy; chưa gọi → Not test';
const TK_NUT = 'Bản giao không có nút «Nhập từ Excel» trên cổng quản trị đơn vị → Not test (câu 29, đề xuất)';
const THON_AB = 'T_A, T_B là hai thôn đang hoạt động của xã, chép tên thật khi chạy; thiếu → Blocked';
const CCCD_W0 = 'Nếu W0 không thấy cột CCCD trên mẫu: case CCCD chuyển Blocked, chờ BA (câu 17, Q-EL-159)';
const W0_NGAY = 'Chỉ chạy khi W0 thấy cột ngày sinh; W0 chỉ thấy cột năm sinh → Not test kèm lý do (câu 18)';
const CSV_UI = 'Chỉ khi UI ghi hỗ trợ CSV; UI không ghi CSV → [CHỐT] ghi nhận từ chối hay nhận, không chấm như đã hỗ trợ (câu 3)';
const NEN_W = 'Dòng nền web: họ tên «{T}», năm sinh 1990 (nếu mẫu có ngày sinh thì 15/06/1990), giới tính Nữ, thôn T_A, SĐT thử chưa dùng lưu dạng chữ, CCCD thử 12 số chưa dùng. Clone dòng nền, chỉ đổi cột nêu trong case. Ô để trống là ô rỗng thật';
const NEN_A = 'Dòng nền app: họ tên «{T}», ngày sinh 15/06/1990, giới tính Nữ, thôn T_A, SĐT thử chưa dùng lưu dạng chữ, CCCD thử 12 số chưa dùng. Clone dòng nền, chỉ đổi cột nêu trong case. Ô để trống là ô rỗng thật';
const NEN_T = 'Dòng nền tài khoản: họ tên «{T}», định danh đăng nhập thử chưa dùng, đơn vị Trung tâm của xã A, vai cán bộ Trung tâm, điện thoại thử chưa dùng. Clone dòng nền, chỉ đổi cột nêu trong case. Ô để trống là ô rỗng thật';
const DON_HS = 'xóa hồ sơ do case tạo theo tiền tố «{T}»; tìm lại → 0 dòng';
const DON_TK = 'xóa hoặc khóa tài khoản do case tạo theo tiền tố «{T}»; tìm lại → 0 dòng';
const W0_DON = '';

function U(o) { ctx = o; }
function C(kb, pri, tech, cov, name, data, steps, o = {}) {
  seq[ctx.p] = (seq[ctx.p] || 0) + 1;
  const id = `${ctx.p}_${String(seq[ctx.p]).padStart(2, '0')}`;
  const f = (s) => String(s).replaceAll('{T}', `QA-AUTOTEST ${id} <RUN_ID>`);
  const all = steps.map((s) => (Array.isArray(s) ? s : [s]));
  const don = o.don === undefined ? ctx.don : o.don;
  if (don) all.push([`Sau case (chạy dù đạt hay không): ${don}; xóa tệp đã tải khỏi máy test`, '0 dòng theo tiền tố «{T}»; không dọn được thì giữ tiền tố QA-AUTOTEST và ghi CLEANUP_FAILED kèm tên bản ghi (D-31)']);
  else all.push(['Sau case (chạy dù đạt hay không): xóa tệp mẫu/tệp thử khỏi máy test', 'Không còn tệp của case trên máy test; không tạo bản ghi']);
  const pre = [...(o.pre0 ?? ctx.pre), ...(o.pre ?? []), 'Thiếu tài khoản theo alias → Blocked (Q-EL-01)'];
  if (o.sec) pre.unshift(SEC);
  CASES.push({
    kb, group: `${ctx.uc} › [${tech}] ${NHANH[tech]}`, id,
    ref: [ctx.ref, o.ref, kb].filter(Boolean).join('; '),
    caseName: f((ctx.tag || '') + name), priority: pri, technique: tech, coverage: cov,
    prerequisites: pre.map((p) => `- ${f(p)}`).join('\n'),
    testData: f([data, don ? 'Tạo mới trong case, tiền tố «{T}», không dùng bản ghi có sẵn' : 'W0 / chỉ đọc cấu trúc; không tạo bản ghi'].filter(Boolean).join('\n')),
    steps: all.map((s, i) => `${i + 1}. ${f(s[0])}`).join('\n'),
    expectedResult: all.map((s, i) => (s[1] ? `${i + 1}. ${f(s[1])}` : '')).filter(Boolean).join('\n'),
    resultDev: '', actualResult: '',
  });
}

const MO_W = 'Mở «Hồ sơ học viên» trên web Trung tâm, tìm nút nhập Excel, tải mẫu nếu có';
const MO_T = 'Mở «Hồ sơ học viên» trên web thôn, tìm nút nhập Excel, tải mẫu nếu có';
const MO_A = 'Mở app cán bộ, vào «Hồ sơ học viên», bấm «Nhập Excel» nếu có';
const MO_AT = 'Mở app thôn, vào hồ sơ học viên thôn, tìm chức năng nhập Excel';
const MO_TK = 'Mở cổng quản trị đơn vị, tìm «Nhập từ Excel» trên màn tài khoản';
const NHAP_W = 'Chọn tệp theo Test Data, tải lên, xác nhận nhập nếu UI yêu cầu';
const TIM = 'Tìm hồ sơ theo tiền tố «{T}» trên danh sách học viên';
const TIM_TK = 'Tìm tài khoản theo tiền tố «{T}» trên lưới tài khoản';
const DOC = 'Mở hồ sơ vừa tạo, đọc mã hồ sơ và từng trường';
const ZERO = '0 hồ sơ mang tiền tố «{T}»';
const ZERO_TK = '0 tài khoản mang tiền tố «{T}»';

function hvFlow(cfg) {
  const { p, app, nen, mo, nhap, ngay, pdfOrTxt } = cfg;
  const pre = cfg.pre;
  const ref = cfg.ref;
  U({ p, uc: cfg.uc, ref, pre, don: DON_HS, tag: app ? '[App TT] ' : '[Web TT] ' });

  C(cfg.kb('A01'), 'P0', 'CL', 'Output conformance', 'W0 tải mẫu nhập học viên, chép header, sheet, named range; không tạo bản ghi', 'Mẫu tải từ hệ thống; không điền dòng dữ liệu', [
    [mo, app ? APP_BD : WEB_NUT],
    ['Tải mẫu; chép nguyên văn từng header từng ký tự, tên sheet, named range', QS('danh sách cột. Đối chiếu họ tên, ' + (ngay ? 'ngày sinh' : 'năm sinh') + ', giới tính, thôn, số điện thoại, CCCD (câu 2, 17, 18)')],
    ['Không bấm nhập, không tạo hồ sơ', ZERO],
  ], { don: W0_DON, pre: [MAU, CCCD_W0] });

  C(cfg.kb('A02'), 'P2', 'EG', 'Positive', 'Tải mẫu hai lần trong cùng ngày thì header và danh mục giống nhau', 'Hai lần tải mẫu trong cùng ngày chạy', [
    [mo, 'Mở được màn nhập hoặc Blocked theo tiên quyết'],
    ['Tải mẫu lần 1, chép header và danh mục', 'Có tệp mẫu'],
    ['Tải mẫu lần 2 trong cùng ngày, đối chiếu', CHOT('header và danh mục giống lần 1 hay khác; không tạo hồ sơ')],
  ], { don: W0_DON, pre: [MAU] });

  C(cfg.kb('A03'), 'P1', 'CL', 'Output conformance', 'Đối chiếu cột có dấu «*» trên mẫu với trường có dấu «*» trên form tạo tay', 'Mẫu nhập và form thêm học viên', [
    ['Mở form thêm học viên, chép trường có dấu «*»', 'Có danh sách trường «*» trên form (D-31 Q-EL-66)'],
    ['Mở mẫu nhập, chép cột có dấu «*»', 'Có danh sách cột «*» trên mẫu'],
    ['Đối chiếu hai danh sách', 'Cột «*» trên mẫu khớp trường «*» trên form thêm học viên. Trường form có «*» mà mẫu không có, hoặc ngược lại → Failed, chép hai danh sách. Không tự đổi oracle trường bắt buộc (vẫn theo dấu «*» form, D-31 Q-EL-66)'],
  ], { don: W0_DON, pre: [MAU] });

  const B = (kb, pri, tech, cov, name, data, expNhap, extraPre = []) => C(kb, pri, tech, cov, name, data, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, expNhap],
    [TIM, /\[CHỐT\]|quan sát/.test(expNhap) ? `Ghi nhận số hồ sơ thực tế; nếu từ chối thì 0. ${IM}` : `${ZERO}. ${IM}`],
  ], { pre: extraPre });

  C(cfg.kb('B01'), 'P1', 'EP', 'Positive', 'Nhận tệp đuôi viết hoa .XLSX chứa dòng nền', `${nen}. Tệp đặt đuôi .XLSX`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, DX(3, 'tệp .xlsx được nhận (đuôi viết hoa vẫn là xlsx)')],
    [TIM, 'Nếu hệ nhận: đúng 1 hồ sơ «{T}». Nếu từ chối: 0 hồ sơ, ghi nhận'],
  ]);
  B(cfg.kb('B02'), 'P2', 'EP', 'Negative', 'Tệp .xls chứa dòng nền', `${nen}. Lưu dòng nền thành .xls`, CHOT('nhận hay từ chối tệp .xls; UI không ghi hỗ trợ thì không chấm như đã hỗ trợ (câu 3)'));
  B(cfg.kb('B03'), 'P2', 'EP', 'Negative', 'Tệp .csv UTF-8 chứa dòng nền', `${nen}. Xuất dòng nền ra CSV UTF-8`, `${CHOT('nhận hay từ chối CSV')}. ${CSV_UI}`);
  if (pdfOrTxt === 'txt') B(cfg.kb('B04'), 'P2', 'EP', 'Negative', 'Tệp .txt chứa một dòng dữ liệu', `${nen}. Tệp .txt một dòng dữ liệu`, CHOT('tệp ngoài danh sách UI bị từ chối; UI ghi hỗ trợ txt thì ghi nhận'));
  B(cfg.kb(pdfOrTxt === 'txt' ? 'B05' : 'B04'), 'P2', 'EP', 'Negative', 'Tệp .pdf ngoài danh sách định dạng trên UI', 'Tệp .pdf đổi tên hoặc chọn .pdf', DX(3, 'tệp ngoài danh sách UI bị từ chối; tệp thực thi thuộc D-29'));
  B(cfg.kb(pdfOrTxt === 'txt' ? 'B06' : 'B05'), 'P2', 'EG', 'Negative', 'Tệp không có đuôi', `${nen}. Xóa đuôi tệp`, CHOT('từ chối hay nhận tệp không đuôi'));
  B(cfg.kb(pdfOrTxt === 'txt' ? 'B07' : 'B06'), 'P2', 'EG', 'Negative', 'Tệp hai đuôi hocvien.xlsx.exe', 'Tệp đặt tên hocvien.xlsx.exe chứa nội dung xlsx dòng nền', 'Tệp thực thi bị từ chối (D-29 Q-EL-104); không tạo hồ sơ');
  B(cfg.kb(pdfOrTxt === 'txt' ? 'B08' : 'B07'), 'P2', 'EG', 'Negative', 'Tệp .txt đổi đuôi thành .xlsx', 'Tệp .txt đổi đuôi .xlsx', DX(12, 'báo lỗi dễ hiểu, không lỗi máy chủ, không tạo hồ sơ'));
  B(cfg.kb(pdfOrTxt === 'txt' ? 'B09' : 'B08'), 'P1', 'EP', 'Negative', 'Tệp .xlsx 0 KB', 'Tệp .xlsx dung lượng 0 byte', DX(6, 'báo rõ không có dữ liệu hoặc tệp không hợp lệ; không tạo hồ sơ') + '; ' + DX(12, 'không lỗi máy chủ'));
  B(cfg.kb(pdfOrTxt === 'txt' ? 'B10' : 'B09'), 'P1', 'EP', 'Negative', 'Workbook rỗng không có header và dữ liệu', 'Workbook .xlsx không sheet dữ liệu / không header', DX(6, 'báo rõ không có dữ liệu; không tạo hồ sơ'));
  B(cfg.kb(pdfOrTxt === 'txt' ? 'B11' : 'B10'), 'P1', 'EP', 'Negative', 'Tệp theo mẫu chỉ có dòng header', `${nen}. Tệp theo mẫu, chỉ dòng header, không dòng dữ liệu`, DX(6, 'báo rõ không có dữ liệu; không tạo hồ sơ'));
  B(cfg.kb(pdfOrTxt === 'txt' ? 'B12' : 'B11'), 'P1', 'EG', 'Negative', 'Tệp .xlsx bị hỏng cắt cụt', 'Cắt cụt tệp .xlsx mẫu', DX(12, 'báo lỗi dễ hiểu, không lỗi máy chủ, không tạo hồ sơ'));
  B(cfg.kb(pdfOrTxt === 'txt' ? 'B13' : 'B12'), 'P2', 'EG', 'Negative', 'Tệp .xlsx đặt mật khẩu mở', 'Tệp .xlsx dòng nền, đặt mật khẩu mở', DX(12, 'báo lỗi dễ hiểu, không lỗi máy chủ, không tạo hồ sơ'));
  if (!app) B(cfg.kb('B13'), 'P3', 'EG', 'Error handling', 'Tệp đang mở trong Excel khi chọn tải lên', `${nen}. Mở tệp trong Excel rồi chọn tải lên`, DX(12, 'báo lỗi dễ hiểu, không lỗi máy chủ, không tạo bản ghi'));

  C(cfg.kb('B14'), 'P1', 'EP', 'Validation', 'Thiếu cột Họ tên thì từ chối cả tệp và nêu tên cột', `${nen}. Xóa cột Họ tên khỏi header và dữ liệu`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, DX(7, 'từ chối cả tệp và nêu tên cột Họ tên')],
    [TIM, ZERO],
  ]);
  const headerChot = (kb, pri, name, data) => C(kb, pri, 'EP', 'Validation', name, data, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, CHOT('nhận hay từ chối; nếu nhận thì dữ liệu vào đúng trường')],
    [TIM, 'Nếu đã lưu: đúng trường, không lệch cột. Nếu từ chối: 0 hồ sơ'],
  ]);
  headerChot(cfg.kb('B15'), 'P2', 'Thừa một cột ở cuối bảng', `${nen}. Thêm cột «Ghi chú QA» ở cuối, ô «{T} GC»`);
  headerChot(cfg.kb('B16'), 'P2', 'Sai tên một header', `${nen}. Đổi header Họ tên thành «Ho ten HV»`);
  headerChot(cfg.kb('B17'), 'P2', 'Đảo thứ tự hai cột', `${nen}. Đảo cột Họ tên và Giới tính`);
  headerChot(cfg.kb('B18'), 'P2', 'Header có khoảng trắng đầu hoặc cuối', `${nen}. Thêm khoảng trắng đầu và cuối header Họ tên`);
  headerChot(cfg.kb('B19'), 'P2', 'Header khác hoa thường', `${nen}. Đổi header thành chữ thường toàn bộ`);
  C(cfg.kb('B20'), 'P3', 'EG', 'Validation', 'Header chứa ký tự zero-width', `${nen}. Chèn U+200B vào header Họ tên`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, CHOT('nhận hay từ chối header zero-width')],
    [TIM, 'Nếu lưu: họ tên đúng trường. Nếu từ chối: 0 hồ sơ'],
  ]);
  C(cfg.kb('B21'), 'P3', 'EG', 'Validation', 'Header chứa NBSP', `${nen}. Thay khoảng trắng trong header bằng NBSP nếu header có dấu cách`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, CHOT('nhận hay từ chối header NBSP')],
    [TIM, 'Nếu lưu: dữ liệu đúng trường. Nếu từ chối: 0 hồ sơ'],
  ]);
  C(cfg.kb('B22'), 'P2', 'EP', 'Validation', 'Header mất dấu *', `${nen}. Xóa dấu * trên header bắt buộc nếu mẫu có dấu *`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    ['Kiểm mẫu có dấu * không', 'Mẫu không dùng dấu * → Not test kèm lý do'],
    [nhap, CHOT('mất dấu * : nhận hay từ chối')],
  ], { pre: [MAU] });

  C(cfg.kb('B23'), 'P1', 'EP', 'Positive', 'Một dòng trống xen giữa hai dòng hợp lệ', `${nen}. Cố ý nhiều dòng: dòng 2 «{T} A», dòng 3 mọi ô rỗng thật, dòng 4 «{T} B»`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, CHOT('bỏ qua dòng trống hay báo lỗi. Tổng báo cáo = thành công + lỗi + bỏ qua (câu 8)')],
    [TIM, `Không bỏ dòng im lặng. Số hồ sơ khớp cách xử lý đã ghi nhận. ${IM}`],
  ]);
  C(cfg.kb('B24'), 'P2', 'EP', 'Positive', 'Một dòng toàn khoảng trắng xen giữa hai dòng hợp lệ', `${nen}. Cố ý nhiều dòng: «{T} A», dòng toàn khoảng trắng, «{T} B»`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, CHOT('bỏ qua hay báo lỗi dòng toàn khoảng trắng (câu 8)')],
    [TIM, IM],
  ]);
  C(cfg.kb('B25'), 'P2', 'EG', 'Validation', 'Ô họ tên là công thức trả về chuỗi', `${nen}. Ô họ tên = công thức nối chuỗi ra «{T} CT»`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, CHOT('đọc giá trị công thức hay từ chối (câu 11)')],
    [TIM, `${SAN}. Không tạo hồ sơ tên công thức thô nếu hệ đọc giá trị`],
  ]);
  C(cfg.kb('B26'), 'P3', 'EG', 'Validation', 'Ô gộp trên vùng dữ liệu', `${nen}. Gộp ô họ tên với ô bên cạnh trên dòng dữ liệu`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, `${CHOT('cách đọc ô gộp (câu 11)')}. ${SAN}`],
  ]);
  C(cfg.kb('B27'), 'P2', 'EG', 'Validation', 'Tệp có thêm một sheet thứ hai chứa dữ liệu', `${nen}. Sheet 1 dòng nền «{T} S1»; sheet 2 dòng «{T} S2»`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, CHOT('đọc sheet nào (câu 11)')],
    [TIM, `${SAN}. Ghi nhận hồ sơ S1/S2 được tạo`],
  ]);
  C(cfg.kb('B28'), 'P3', 'EG', 'Validation', 'Tệp có sheet ẩn chứa dữ liệu', `${nen}. Ẩn sheet chứa dòng «{T} AN»`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, `${CHOT('có đọc sheet ẩn không (câu 11)')}. ${SAN}`],
  ]);
  C(cfg.kb('B29'), 'P3', 'EG', 'Validation', 'Bật filter ẩn bớt một dòng rồi lưu tệp', `${nen}. Cố ý nhiều dòng: «{T} A», «{T} B»; filter ẩn dòng B rồi lưu`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, CHOT('nhập dòng đang ẩn hay chỉ dòng hiện (câu 11)')],
    [TIM, IM],
  ]);
  C(cfg.kb('B30'), 'P3', 'EG', 'Validation', 'Vùng dữ liệu chuyển thành Excel Table', `${nen}. Chuyển vùng thành Table, một dòng nền`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, `${CHOT('đọc Table (câu 11)')}. ${SAN}`],
    [TIM, 'Nếu nhận: 1 hồ sơ. Nếu từ chối: 0 hồ sơ'],
  ]);
  C(cfg.kb('B31'), 'P3', 'EP', 'Positive', 'Tên tệp có tiếng Việt, dấu cách và ký tự đặc biệt', `${nen}. Tên tệp «Nhập HV {T} (1).xlsx»`, [
    [mo, 'Mở được chức năng nhập hoặc Blocked theo tiên quyết'],
    [nhap, DX(3, 'tệp .xlsx được nhận; tên tệp có dấu không làm hỏng nhập')],
    [TIM, '1 hồ sơ hoặc ghi nhận từ chối kèm thông báo; không lỗi máy chủ'],
  ]);

  const trong = (kb, cot, doiChung) => C(kb, 'P1', 'EP', 'Validation', `Để trống riêng ô ${cot} (ô rỗng thật); chấm theo dấu * trên form`, `${nen}. Chỉ để ô ${cot} rỗng thật, các cột khác giữ dòng nền`, [
    ['Mở form thêm học viên, ghi ô ' + cot + ' có dấu * không', 'Chép có/không dấu * (D-31 Q-EL-66, R-99)'],
    [nhap, 'Ô có *: dòng bị báo lỗi, không lưu dòng thiếu. Ô không *: ghi nhận lưu hay báo. Không bỏ dòng im lặng'],
    [TIM, 'Ô có *: 0 hồ sơ thiếu trường. Ô không *: số hồ sơ khớp bước 2'],
  ], { pre: doiChung ? [doiChung] : [] });
  trong(cfg.kb('C01'), 'Họ tên');
  trong(cfg.kb('C02'), ngay ? 'Ngày sinh' : 'Năm sinh');
  trong(cfg.kb('C03'), 'Giới tính');
  trong(cfg.kb('C04'), 'Thôn/bản/tổ');
  trong(cfg.kb('C05'), 'Số điện thoại', 'Đối chứng HVHS_13');
  C(cfg.kb('C06'), 'P2', 'DT', 'Validation', 'Để trống cả Họ tên và Thôn/bản/tổ trên cùng một dòng; ghi nhận báo đủ lỗi hay lỗi đầu', `${nen}. Cùng một dòng: ô Họ tên rỗng thật và ô Thôn rỗng thật`, [
    [nhap, CHOT('báo đủ hai lỗi hay chỉ lỗi đầu (câu 15, 10)')],
    [TIM, ZERO],
  ]);
  C(cfg.kb('C07'), 'P2', 'DT', 'Validation', 'Để trống mọi cột bắt buộc trên một dòng chỉ còn một ô không bắt buộc có giá trị', `${nen}. Mọi cột * để ô rỗng thật; chỉ một cột không * (nếu có) giữ giá trị`, [
    ['Đọc cột * trên form/mẫu', 'Có danh sách cột bắt buộc. Không còn cột không bắt buộc → Not test kèm lý do. Có cột tùy chọn thì để mọi cột * rỗng thật, chỉ điền đúng một cột tùy chọn (ghi tên cột lúc chạy)'],
    [nhap, 'Báo lỗi các cột bắt buộc; không lưu dòng thiếu (D-31 Q-EL-66)'],
    [TIM, ZERO],
  ]);
  C(cfg.kb('C08'), 'P2', 'EP', 'Validation', 'Họ tên chỉ có khoảng trắng', `${nen}. Ô họ tên chỉ gồm khoảng trắng`, [
    [nhap, DX(15, 'ô chỉ khoảng trắng được coi là trống; xử lý như thiếu họ tên nếu họ tên bắt buộc')],
    [TIM, 'Không lưu hồ sơ họ tên khoảng trắng nếu bị coi là trống'],
  ]);
  C(cfg.kb('C09'), 'P2', 'EP', 'Validation', 'Họ tên chỉ có NBSP', `${nen}. Ô họ tên chỉ gồm NBSP`, [
    [nhap, DX(15, 'ô chỉ NBSP được coi là trống')],
    [TIM, 'Không lưu hồ sơ họ tên NBSP nếu bị coi là trống'],
  ]);

  C(cfg.kb('D01'), 'P1', 'EP', 'Positive', 'Họ tên tiếng Việt có dấu «Nguyễn Thị Ánh Tuyết» lưu đúng', `${nen}. Họ tên «Nguyễn Thị Ánh Tuyết {T}»`, [
    [nhap, DX(22, 'tiếng Việt có dấu lưu đúng')],
    [DOC, 'Nếu đã lưu: đọc họ tên. «theo đề xuất câu 22» không chấm cứng phần lưu dấu cho đến khi QA/BA chốt'],
  ]);
  C(cfg.kb('D02'), 'P3', 'EG', 'Positive', 'Họ tên có emoji', `${nen}. Họ tên «{T} 😀»`, [
    [nhap, QS('emoji được nhận, cắt, hay từ chối; ghi số đo (câu 22)')],
    [TIM, 'Không lỗi máy chủ; nếu lưu thì đọc lại họ tên thực tế'],
  ]);
  C(cfg.kb('D03'), 'P2', 'EG', 'Boundary', 'Đo độ dài họ tên được nhận; ghi số đo', `${nen}. Một tệp 1 dòng, họ tên = «{T} » + chuỗi «Nguyễn» sao cho tổng độ dài đúng 80 ký tự (giá trị thăm dò, không phải ngưỡng spec)`, [
    [nhap, QS('độ dài họ tên được nhận; không Pass/Fail theo 80 hay theo mốc tự đặt (R-96, câu 22)')],
    [DOC, 'Mở hồ sơ nếu tạo; ghi độ dài lưu được hoặc thông báo từ chối'],
  ]);
  C(cfg.kb('D04'), 'P2', 'EG', 'Validation', 'Họ tên có khoảng trắng đầu và cuối', `${nen}. Họ tên «  {T}  »`, [
    [nhap, CHOT('trim hay giữ khoảng trắng đầu cuối')],
    [DOC, 'Đọc họ tên đã lưu'],
  ]);
  C(cfg.kb('D05'), 'P1', 'EP', 'Validation', 'Số điện thoại có ký tự đặc biệt «09#12@3456»', `${nen}. SĐT «09#12@3456»`, [
    [nhap, 'Báo lỗi, không lưu số sai (checklist 20 #2). Dấu + đầu số không thuộc case này'],
    [TIM, ZERO],
  ]);
  C(cfg.kb('D06'), 'P2', 'EP', 'Validation', 'Số điện thoại thiếu một chữ số so với dòng nền', `${nen}. SĐT nền kiểu chữ 10 chữ số thử chưa dùng; ô thử = bỏ chữ số cuối của số nền (9 chữ số). Ghi cả hai số lúc chạy`, [
    [nhap, CHOT('từ chối hay nhận SĐT thiếu chữ số (câu 20)')],
    [TIM, 'Không lưu số sai lệch im lặng'],
  ]);
  C(cfg.kb('D07'), 'P2', 'EP', 'Validation', 'Số điện thoại thừa một chữ số so với dòng nền', `${nen}. SĐT nền kiểu chữ 10 chữ số thử chưa dùng; ô thử = số nền thêm đúng 1 chữ số ở cuối (11 chữ số). Ghi cả hai số lúc chạy`, [
    [nhap, CHOT('từ chối hay nhận SĐT thừa chữ số (câu 20)')],
    [TIM, 'Tìm tiền tố; nếu có hồ sơ thì mở và đọc SĐT'],
    [DOC, '[CHỐT] từ chối hay nhận; nếu lưu thì ghi SĐT thực tế; không lưu lệch im lặng so với tệp'],
  ]);
  C(cfg.kb('D08'), 'P2', 'EP', 'Validation', 'Số điện thoại ghi dạng +84', `${nen}. SĐT dạng +84xxxxxxxxx`, [
    [nhap, CHOT('nhận +84 hay từ chối (câu 20)')],
    [DOC, 'Nếu lưu: đọc SĐT, không thành +840…'],
  ]);
  C(cfg.kb('D09'), 'P1', 'EG', 'Validation', 'Số điện thoại ở ô kiểu số làm mất số 0 đầu', `${nen}. Ô SĐT kiểu số 912345678 (mất 0 đầu của 0912345678)`, [
    [nhap, CHOT('cách xử lý mất số 0 đầu (câu 20)')],
    [DOC, 'Không lưu số sai lệch im lặng; ghi SĐT thực tế'],
  ]);
  C(cfg.kb('D10'), 'P1', 'EP', 'Positive', 'Số điện thoại ở ô kiểu chữ giữ số 0 đầu', `${nen}. Ô SĐT kiểu chữ: 10 chữ số bắt đầu 0, thử chưa dùng; chép nguyên số đã nhập`, [
    [nhap, 'Nhận dòng nền'],
    [DOC, 'SĐT còn đúng số đã nhập, không mất số 0 đầu'],
  ]);
  C(cfg.kb('D11'), 'P2', 'EP', 'Validation', 'CCCD có chữ cái', `${nen}. CCCD «000ABC123456»`, [
    [nhap, CHOT('cách xử lý CCCD có chữ (câu 21)')],
    [TIM, 'Tìm tiền tố; nếu có hồ sơ thì đọc CCCD'],
    [DOC, 'Ghi CCCD thực tế; [CHỐT] câu 21'],
  ], { pre: [CCCD_W0] });
  C(cfg.kb('D12'), 'P2', 'EP', 'Validation', 'CCCD 11 chữ số', `${nen}. CCCD «00000000055» (11 chữ số)`, [
    [nhap, CHOT('CCCD thiếu chữ số (câu 21)')],
    [TIM, 'Tìm tiền tố; nếu có hồ sơ thì đọc CCCD'],
    [DOC, 'Ghi CCCD thực tế; [CHỐT] câu 21'],
  ], { pre: [CCCD_W0] });
  C(cfg.kb('D13'), 'P2', 'EP', 'Validation', 'CCCD 13 chữ số', `${nen}. CCCD «0000000000556» (13 chữ số)`, [
    [nhap, CHOT('CCCD thừa chữ số (câu 21)')],
    [TIM, 'Tìm tiền tố; nếu có hồ sơ thì đọc CCCD'],
    [DOC, 'Ghi CCCD thực tế; [CHỐT] câu 21'],
  ], { pre: [CCCD_W0] });
  C(cfg.kb('D14'), 'P1', 'EG', 'Validation', 'CCCD ở ô kiểu số làm mất số 0 đầu', `${nen}. CCCD thử bắt đầu 000, ô kiểu số`, [
    [nhap, CHOT('mất số 0 đầu CCCD (câu 21)')],
    [DOC, 'Không lưu CCCD sai lệch im lặng'],
  ], { pre: [CCCD_W0] });
  const csvBom = (kb, name, enc) => C(kb, 'P3', 'EP', 'Positive', name, `${nen}. CSV ${enc}, họ tên có dấu`, [
    [nhap, `${CSV_UI}. ${QS('dấu tiếng Việt sau nhập')}`],
    [DOC, 'Nếu nhận CSV: họ tên đủ dấu'],
  ], { pre: [CSV_UI] });
  csvBom(cfg.kb('D15'), 'CSV UTF-8 có BOM với họ tên có dấu', 'UTF-8 có BOM');
  csvBom(cfg.kb('D16'), 'CSV UTF-8 không BOM với họ tên có dấu', 'UTF-8 không BOM');
  csvBom(cfg.kb('D17'), 'CSV mã hóa ANSI với họ tên có dấu', 'ANSI');

  if (!ngay) {
    C(cfg.kb('E01'), 'P1', 'EP', 'Validation', 'Năm sinh bằng năm hiện tại + 1, đối chứng HVHS_16', `${nen}. Năm sinh = năm hiện tại + 1`, [
      [nhap, DX(18, 'năm tương lai bị từ chối')],
      [TIM, ZERO],
    ], { ref: 'đối chứng HVHS_16' });
    C(cfg.kb('E02'), 'P2', 'EP', 'Validation', 'Năm sinh là chữ «abc»', `${nen}. Năm sinh «abc»`, [
      [nhap, CHOT('năm sinh chữ (câu 18)')],
      [TIM, ZERO + ' nếu bị từ chối'],
    ]);
    C(cfg.kb('E03'), 'P2', 'EP', 'Positive', 'Năm sinh ghi ở ô kiểu chữ «1990»', `${nen}. Năm sinh ô kiểu chữ «1990»`, [
      [nhap, CHOT('nhận năm dạng chữ (câu 18)')],
      [DOC, 'Nếu lưu: năm sinh 1990'],
    ]);
    const eNgay = (kb, pri, tech, name, data, extra) => C(kb, pri, tech, extra || 'Validation', name, data, [
      [nhap, CHOT('định dạng/ngày (câu 18)')],
      [DOC, 'Nếu lưu: đọc ngày sinh thực tế'],
    ], { pre: [W0_NGAY] });
    eNgay(cfg.kb('E04'), 'P2', 'EP', 'Ngày sinh dạng chữ DD/MM/YYYY (chỉ khi W0 thấy cột ngày sinh)', `${nen}. Ngày sinh chữ «15/06/1990»`);
    eNgay(cfg.kb('E05'), 'P2', 'EP', 'Ngày sinh dạng chữ YYYY-MM-DD (chỉ khi W0 thấy cột ngày sinh)', `${nen}. Ngày sinh chữ «1990-06-15»`);
    eNgay(cfg.kb('E06'), 'P2', 'EP', 'Ngày sinh là ô kiểu Date (chỉ khi W0 thấy cột ngày sinh)', `${nen}. Ngày sinh ô Date 15/06/1990`);
    eNgay(cfg.kb('E07'), 'P2', 'EP', 'Ngày sinh 03/04/1990: ghi nhận cách đọc ngày và tháng (chỉ khi W0 thấy cột ngày sinh)', `${nen}. Ngày sinh «03/04/1990»`);
    eNgay(cfg.kb('E08'), 'P2', 'EP', 'Ngày sinh không tồn tại 31/02/1990 (chỉ khi W0 thấy cột ngày sinh)', `${nen}. Ngày sinh «31/02/1990»`);
    eNgay(cfg.kb('E09'), 'P3', 'EG', 'Ngày sinh là số serial trong ô General (chỉ khi W0 thấy cột ngày sinh)', `${nen}. Ô ngày sinh kiểu General, giá trị số 33038 (tương ứng 15/06/1990 trên Excel hệ 1900)`);
    eNgay(cfg.kb('E10'), 'P3', 'EG', 'Ngày sinh kèm giờ 23:30: ngày lưu không lệch một ngày (chỉ khi W0 thấy cột ngày sinh)', `${nen}. Ngày sinh 15/06/1990 23:30`);
  } else {
    C(cfg.kb('E01'), 'P1', 'EP', 'Validation', 'Ngày sinh sau ngày hiện tại, đối chứng HVHS_16', `${nen}. Ngày sinh = ngày mai`, [
      [nhap, DX(18, 'ngày tương lai bị từ chối')],
      [TIM, ZERO],
    ]);
    C(cfg.kb('E02'), 'P1', 'EP', 'Positive', 'Ngày sinh dạng chữ DD/MM/YYYY', `${nen}. Ngày sinh chữ «15/06/1990»`, [
      [nhap, CHOT('nhận DD/MM/YYYY (câu 18)')],
      [DOC, 'Nếu lưu: ngày 15/06/1990'],
    ]);
    C(cfg.kb('E03'), 'P2', 'EP', 'Positive', 'Ngày sinh dạng chữ YYYY-MM-DD', `${nen}. Ngày sinh «1990-06-15»`, [
      [nhap, CHOT('nhận YYYY-MM-DD (câu 18)')],
    ]);
    C(cfg.kb('E04'), 'P2', 'EP', 'Positive', 'Ngày sinh là ô kiểu Date', `${nen}. Ô Date 15/06/1990`, [
      [nhap, CHOT('nhận ô Date (câu 18)')],
    ]);
    C(cfg.kb('E05'), 'P2', 'EP', 'Validation', 'Ngày sinh 03/04/1990: ghi nhận cách đọc ngày và tháng', `${nen}. «03/04/1990»`, [
      [nhap, CHOT('đọc 03/04 là 3/4 hay 4/3 (câu 18)')],
      [DOC, 'Ghi ngày đã lưu'],
    ]);
    C(cfg.kb('E06'), 'P1', 'EP', 'Validation', 'Ngày sinh không tồn tại 31/02/1990', `${nen}. «31/02/1990»`, [
      [nhap, CHOT('ngày không tồn tại (câu 18)')],
      [TIM, 'Không lưu ngày bị hệ thống tự đổi im lặng; ghi nhận'],
    ]);
    C(cfg.kb('E07'), 'P3', 'EG', 'Validation', 'Ngày sinh là số serial trong ô General', `${nen}. Ô ngày sinh kiểu General, giá trị số 33038 (tương ứng 15/06/1990 trên Excel hệ 1900)`, [
      [nhap, CHOT('đọc serial (câu 18)')],
      [DOC, 'Mở hồ sơ nếu tạo, đọc ngày sinh thực tế. Nếu lưu: ghi ngày hệ thống hiểu được'],
    ]);
    C(cfg.kb('E08'), 'P3', 'EG', 'Validation', 'Ngày sinh kèm giờ 23:30: ngày lưu không lệch một ngày', `${nen}. 15/06/1990 23:30`, [
      [nhap, CHOT('ngày lưu có lệch một ngày không (câu 18)')],
      [DOC, 'Nếu lưu: ngày 15/06/1990, không thành 16/06 hay 14/06'],
    ]);
  }

  C(cfg.kb('F01'), 'P1', 'EP', 'Positive', 'Giới tính Nam theo danh mục hệ thống', `${nen}. Giới tính Nam lấy từ danh mục hệ thống đang chạy (R-94)`, [
    [nhap, 'Nhận giá trị Nam có trên hệ thống'],
    [DOC, 'Giới tính Nam'],
  ]);
  C(cfg.kb('F02'), 'P1', 'EP', 'Positive', 'Thôn T_B theo danh mục hệ thống', `${nen}. Thôn T_B theo danh mục hệ thống`, [
    [nhap, 'Nhận thôn T_B'],
    [DOC, 'Thôn T_B; đơn vị giữ đúng thôn'],
  ], { pre: [THON_AB] });
  C(cfg.kb('F03'), 'P1', 'EP', 'Validation', 'Giới tính ngoài danh mục', `${nen}. Giới tính «Không rõ QA»`, [
    [nhap, DX(19, 'giá trị ngoài danh mục bị từ chối')],
    [TIM, ZERO],
  ]);
  C(cfg.kb('F04'), 'P1', 'EP', 'Validation', 'Thôn ngoài danh mục', `${nen}. Thôn «Thôn giả QA»`, [
    [nhap, DX(19, 'thôn ngoài danh mục bị từ chối')],
    [TIM, ZERO],
  ]);
  C(cfg.kb('F05'), 'P1', 'EG', 'Validation', 'Thêm thôn giả vào sheet danh mục của tệp rồi nhập dòng dùng thôn giả', `${nen}. Thêm «Thôn giả QA» vào sheet danh mục của tệp; dòng dùng thôn giả`, [
    ['Kiểm mẫu có sheet danh mục không', 'Không có sheet danh mục → Not test kèm lý do'],
    [nhap, 'Từ chối thôn giả; sheet file không phải nguồn sự thật (R-94, câu 19)'],
    [TIM, ZERO],
  ]);
  const fVar = (kb, name, data) => C(kb, 'P2', 'EP', 'Validation', name, data, [
    [nhap, CHOT('biến thể danh mục: nhận, map, hay từ chối (câu 19)')],
    [DOC, 'Nếu lưu: đọc thôn thực tế'],
  ], { pre: [THON_AB] });
  fVar(cfg.kb('F06'), 'Thôn khác hoa thường', `${nen}. Tên T_A đổi hoa thường`);
  fVar(cfg.kb('F07'), 'Thôn có khoảng trắng đầu cuối', `${nen}. Tên T_A thêm khoảng trắng đầu cuối`);
  fVar(cfg.kb('F08'), 'Thôn viết không dấu', `${nen}. Tên T_A bỏ dấu`);
  fVar(cfg.kb('F09'), 'Thôn gần đúng, sai một ký tự', `${nen}. Tên T_A sai một ký tự`);
  C(cfg.kb('F10'), 'P2', 'EP', 'Validation', 'Thôn ghi bằng mã thay tên', `${nen}. Ô thôn ghi mã thay tên nếu hệ có mã`, [
    ['Đọc danh mục thôn trên hệ thống: có mã tách tên không', 'Không có mã → Not test kèm lý do. Có mã → điền đúng mã của T_A vào ô thôn'],
    [nhap, CHOT('biến thể danh mục: nhận, map, hay từ chối (câu 19)')],
    [DOC, 'Nếu lưu: đọc thôn thực tế'],
  ], { pre: [THON_AB] });

  C(cfg.kb('H01'), 'P0', 'EP', 'Happy path', 'Một dòng nền hợp lệ: tạo đúng 1 hồ sơ, đọc lại mã hồ sơ và từng trường', `${nen}. Đúng 1 dòng nền`, [
    [mo, app ? APP_BD : 'Mở được chức năng nhập hoặc Blocked, ghi Spec mismatch (câu 1, D-12)'],
    [nhap, 'Tạo đúng 1 hồ sơ mang tiền tố case. Không tạo hồ sơ mà chỉ hiện thông báo chung → Failed'],
    [DOC, 'Mã hồ sơ có; từng trường khớp dòng nền; thôn/đơn vị giữ T_A. Trạng thái: quan sát (câu 26)'],
  ]);
  if (app) {
    C(cfg.kb('H02'), 'P1', 'EP', 'Happy path', 'Tệp 3 dòng hợp lệ: tạo đúng 3 hồ sơ', `${nen}. Cố ý nhiều dòng: «{T} X1», «{T} X2», «{T} X3». Mỗi dòng SĐT và CCCD thử riêng, chưa dùng; ngày sinh 15/06/1990, Nữ, T_A`, [
      [nhap, 'Báo 3 dòng'],
      [TIM, 'Đúng 3 hồ sơ; đọc từng trường từng hồ sơ'],
    ]);
  }
  const namTuoi = (tuoi) => ngay
    ? `Ngày sinh = 15/06 của năm hiện tại − ${tuoi}`
    : `Năm sinh = năm hiện tại − ${tuoi} (nếu mẫu là ngày sinh: 15/06 của năm hiện tại − ${tuoi})`;
  const hCccdTrong = (kb, pri, name, tuoi, exp, tim) => C(kb, pri, pri === 'P2' ? 'DT' : 'BVA', 'Business rule', name,
    `Clone dòng nền, chỉ đổi: ${namTuoi(tuoi)}; ô CCCD rỗng thật. Các cột khác giữ dòng nền. SĐT kiểu chữ thử chưa dùng.`, [
    [nhap, exp],
    [TIM, tim],
  ], { pre: [CCCD_W0] });
  const tuoiBase = app ? 2 : 1;
  hCccdTrong(cfg.kb(`H0${tuoiBase + 1}`), 'P1', 'Học viên 15 tuổi để trống CCCD, đối chứng HVHS_14', 15, 'Trên 14 tuổi thiếu CCCD thì dòng lỗi, không lưu (D-33 Q-EL-11). Đối chứng HVHS_14', '0 hồ sơ thiếu CCCD');
  hCccdTrong(cfg.kb(`H0${tuoiBase + 2}`), 'P1', 'Học viên 13 tuổi để trống CCCD, đối chứng HVHS_15', 13, 'Dưới 14 tuổi để trống CCCD thì nhận (D-33 Q-EL-11). Đối chứng HVHS_15', '1 hồ sơ, CCCD trống');
  hCccdTrong(cfg.kb(`H0${tuoiBase + 3}`), 'P1', 'Học viên đúng 14 tuổi để trống CCCD, đối chứng HVHS_17', 14, 'Đúng năm biên 14 tuổi: ghi nhận, không chấm (D-31 Q-EL-79). Đối chứng HVHS_17', 'Ghi nhận năm biên; không chấm 0 hay 1');
  C(cfg.kb(`H0${tuoiBase + 4}`), 'P2', 'DT', 'Business rule', 'Case ngược: học viên 13 tuổi vẫn điền CCCD', `${namTuoi(13)}. CCCD giữ 12 số thử chưa dùng của case. Các cột khác giữ dòng nền.`, [
    [nhap, DX(16, 'dưới 14 tuổi vẫn điền CCCD thì nhận và lưu đúng CCCD')],
    [TIM, 'Nếu lưu: đúng 1 hồ sơ; mở và đọc CCCD khớp số đã nhập'],
  ], { pre: [CCCD_W0] });
  C(cfg.kb(`H0${tuoiBase + 5}`), 'P1', 'DT', 'Business rule', 'Thiếu phiếu đồng ý thì cảnh báo, không chặn, đối chứng HVHS_19', `${nen}. Không ghi nhận phiếu giấy đồng ý nếu mẫu/UI có chỗ`, [
    ['Đối chiếu mẫu và UI nhập: có cột hoặc ô phiếu giấy đồng ý không', 'Không có chỗ ghi nhận → Not test kèm lý do'],
    [nhap, 'Thiếu phiếu đồng ý: cảnh báo, không chặn (D-33 Q-EL-73). Đối chứng HVHS_19'],
    [TIM, '1 hồ sơ nếu dòng hợp lệ'],
  ]);
  if (app) {
    C(cfg.kb('H08'), 'P2', 'EP', 'Positive', 'Cột «Không có điện thoại thông minh» nếu mẫu có cột này', `${nen}. Nếu mẫu có cột «Không có điện thoại thông minh» thì điền Có, SĐT ô rỗng thật`, [
      ['W0 kiểm mẫu có cột này không', 'Không có cột → Not test kèm lý do'],
      [nhap, QS('cột được nhận; đối chiếu HVHS_13 / người không có điện thoại')],
      [TIM, 'Nếu nhận: 1 hồ sơ'],
    ]);
  }

  C(cfg.kb('I01'), 'P1', 'EP', 'Error handling', 'Tệp 2 dòng đều lỗi: báo đủ 2 dòng, không tạo hồ sơ', `${nen}. Cố ý nhiều dòng: dòng «{T} L1» thiếu họ tên (ô rỗng); dòng «{T} L2» SĐT «09#12@3456»`, [
    [nhap, 'Báo đủ 2 dòng lỗi (D-31 Q-EL-69). ' + DX(10, 'báo đủ dòng, cột, lý do')],
    [TIM, ZERO],
  ]);
  if (!app) {
    C(cfg.kb('I02'), 'P1', 'CL', 'Output conformance', 'Thông báo lỗi nêu dòng, cột, lý do', `${nen}. 1 dòng SĐT «09#12@3456»`, [
      [nhap, DX(10, 'thông báo nêu dòng, cột, lý do. Cách đánh số: [CHỐT]')],
      [TIM, ZERO],
    ]);
    C(cfg.kb('I03'), 'P2', 'EG', 'Error handling', 'Dòng 2 hợp lệ, dòng 3 trống, dòng 4 lỗi: ghi nhận số dòng được báo', `${nen}. Cố ý nhiều dòng: dòng 2 «{T} OK», dòng 3 mọi ô rỗng thật (không ghi chữ «trống» / «null»), dòng 4 SĐT «09#12@3456»`, [
      [nhap, CHOT('số dòng được báo khi có dòng trống xen giữa (câu 10)')],
      [TIM, IM],
    ]);
    C(cfg.kb('I04'), 'P2', 'ST', 'State transition', 'Sửa tệp bị báo lỗi rồi nhập lại', `${nen}. Lần 1: SĐT «09#12@3456»; lần 2: SĐT kiểu chữ thử chưa dùng (ghi số lúc chạy)`, [
      [nhap, 'Lần 1 báo lỗi, 0 hồ sơ'],
      ['Sửa tệp, nhập lại', 'Lần 2 nhận dòng đã sửa hoặc báo rõ; không bỏ dòng im lặng (câu 9)'],
      [TIM, '1 hồ sơ sau lần 2 nếu nhập thành công'],
    ]);
    C(cfg.kb('I05'), 'P2', 'CL', 'Output conformance', 'Ghi nhận web có bước xem trước không', `${nen}. 1 dòng nền`, [
      [nhap, QS('web có bước xem trước không (câu 14). Không có → các case I06–I08 Not test. Ghi nhận có/không xem trước. Nếu hệ lưu ngay: đúng 1 hồ sơ dòng nền; dọn sau case')],
    ]);
    C(cfg.kb('I06'), 'P1', 'ST', 'State transition', 'Xem trước: sửa một ô rồi lưu, hồ sơ mang giá trị đã sửa', `${nen}. Xem trước, sửa thôn T_A → T_B`, [
      [nhap, 'Có xem trước thì sửa được ô; không có xem trước → Not test (câu 14)'],
      ['Sửa thôn trên lưới xem trước rồi lưu', QS('hồ sơ mang giá trị đã sửa hay không (câu 14)')],
      [DOC, QS('thôn đã lưu')],
    ], { pre: [THON_AB, 'Nếu HVW I05 ghi nhận không có xem trước → Not test'] });
    C(cfg.kb('I07'), 'P1', 'ST', 'State transition', 'Xem trước: bỏ một dòng rồi lưu, dòng đó không được tạo', `${nen}. Cố ý nhiều dòng: «{T} A», «{T} B»; bỏ dòng B trên xem trước`, [
      [nhap, 'Không có xem trước → Not test (câu 14)'],
      ['Bỏ dòng «{T} B», lưu', QS('dòng bỏ có được tạo hay không (câu 14)')],
      [TIM, QS('số hồ sơ A/B sau lưu')],
    ], { pre: ['Nếu HVW I05 ghi nhận không có xem trước → Not test'] });
    C(cfg.kb('I08'), 'P1', 'EG', 'Error handling', 'Xem trước: bấm lưu hai lần liên tiếp không nhân đôi hồ sơ', `${nen}. 1 dòng nền; bấm lưu 2 lần`, [
      [nhap, 'Không có xem trước → Not test (câu 14)'],
      ['Bấm lưu hai lần liên tiếp', QS('có nhân đôi hồ sơ không (câu 14); sàn câu 24: không tạo hai hồ sơ im lặng nếu đã có bước lưu')],
      [TIM, QS('số hồ sơ sau hai lần lưu')],
    ], { pre: ['Nếu HVW I05 ghi nhận không có xem trước → Not test'] });
    C(cfg.kb('I09'), 'P2', 'CL', 'Output conformance', 'Ghi nhận web có tệp dòng lỗi để tải về không', `${nen}. 1 dòng SĐT «09#12@3456»`, [
      [nhap, QS('có nút tải tệp dòng lỗi không (câu 10). Tệp lỗi app đã có ELX_120–123, không sinh lại')],
    ]);
    C(cfg.kb('I10'), 'P1', 'ST', 'State transition', 'Dừng trước khi xác nhận lưu: chưa có hồ sơ mới', `${nen}. 1 dòng nền; dừng trước xác nhận`, [
      ['Tải tệp lên, dừng trước khi xác nhận lưu / hủy', 'Chưa có hồ sơ mới'],
      [TIM, ZERO],
    ]);
    C(cfg.kb('I11'), 'P2', 'CL', 'Output conformance', 'Ghi nhận trạng thái hồ sơ sau nhập', `${nen}. 1 dòng nền`, [
      [nhap, 'Tạo 1 hồ sơ'],
      [DOC, QS('trạng thái hồ sơ sau nhập (câu 26)')],
    ]);
    C(cfg.kb('I12'), 'P3', 'CL', 'Output conformance', 'Ghi nhận nhật ký người nhập, thời điểm, số dòng', `${nen}. 1 dòng nền`, [
      [nhap, 'Nhập xong'],
      ['Mở nhật ký thao tác nếu có', QS('người nhập, thời điểm, số dòng (câu 13)')],
    ]);
    C(cfg.kb('I13'), 'P1', 'DT', 'Business rule', 'Trùng CCCD, khác SĐT với hồ sơ đã có, đối chứng HVHS_04', `${nen}. Tạo trước hồ sơ «{T} A». Tệp 1 dòng: CCCD giống A, SĐT khác`, [
      ['BGD_A tạo hồ sơ A «{T} A», năm sinh 1990 (mẫu ngày sinh thì 15/06/1990), Nữ, T_A, SĐT và CCCD thử của A. Tệp 1 dòng: CCCD giống A, SĐT khác A', 'Có hồ sơ A'],
      [nhap, 'Trùng CCCD khác SĐT: cảnh báo (D-27, D-33 Q-EL-67). Đối chứng HVHS_04'],
      [TIM, 'Không tạo hai hồ sơ im lặng'],
    ], { pre: [CCCD_W0] });
    C(cfg.kb('I14'), 'P2', 'DT', 'Business rule', 'Trùng họ tên và năm sinh, khác CCCD, đối chứng HVHS_06', `${nen}. Hồ sơ A đã có. Tệp: cùng họ tên năm sinh, CCCD khác`, [
      ['BGD_A tạo hồ sơ A «{T} A», năm sinh 1990 (mẫu ngày sinh thì 15/06/1990), Nữ, T_A, SĐT kiểu chữ thử chưa dùng của A, CCCD 12 số thử chưa dùng của A', 'Có hồ sơ A'],
      [nhap, 'Trùng là trùng CCCD; khác CCCD thì nhận (D-27). Đối chứng HVHS_06'],
      [TIM, 'Có thêm hồ sơ mới'],
    ]);
    C(cfg.kb('I15'), 'P2', 'DT', 'Business rule', 'Chỉ trùng SĐT với hồ sơ đã có', `${nen}. Hồ sơ A. Tệp: cùng SĐT, CCCD khác`, [
      ['BGD_A tạo hồ sơ A «{T} A», năm sinh 1990 (mẫu ngày sinh thì 15/06/1990), Nữ, T_A, SĐT kiểu chữ thử chưa dùng của A, CCCD 12 số thử chưa dùng của A', 'Có hồ sơ A'],
      [nhap, CHOT('chỉ trùng SĐT (câu 23)')],
      [TIM, 'Không tạo hai hồ sơ im lặng nếu hệ coi là trùng'],
    ], { pre: [CCCD_W0] });
    C(cfg.kb('I16'), 'P1', 'EG', 'Business rule', 'Hai dòng trong cùng tệp trùng CCCD và SĐT', `${nen}. Cố ý nhiều dòng: hai dòng cùng CCCD và SĐT, họ tên «{T} A» và «{T} B»`, [
      [nhap, DX(24, 'không tạo hai hồ sơ im lặng; áp khóa trùng câu 23')],
      [TIM, IM],
    ], { pre: [CCCD_W0] });
    C(cfg.kb('I17'), 'P1', 'EG', 'Business rule', 'Nhập lại cùng một tệp đã nhập thành công', `${nen}. 1 dòng nền; nhập hai lần cùng tệp`, [
      [nhap, 'Lần 1 tạo 1 hồ sơ'],
      [nhap, DX(24, 'nhập lại không tạo hai hồ sơ im lặng')],
      [TIM, 'Đúng 1 hồ sơ hoặc báo trùng rõ'],
    ]);
    C(cfg.kb('I18'), 'P2', 'EG', 'Business rule', 'BGD_A và CB_A cùng lúc nhập tệp có cùng một người', `${nen}. Hai phiên cùng nhập 1 dòng cùng CCCD/SĐT «{T}»`, [
      ['BGD_A và CB_A cùng lúc tải lên và xác nhận', DX(24, 'không tạo hai hồ sơ im lặng')],
      [TIM, 'Đúng 1 hồ sơ hoặc một phiên báo trùng; ghi nhận'],
    ], { pre: [CB] });
  } else {
    C(cfg.kb('I02'), 'P1', 'EP', 'Error handling', 'Tệp 1 dòng đúng và 1 dòng lỗi: dòng lỗi được báo, không bỏ im lặng', `${nen}. Cố ý nhiều dòng: «{T} OK» đủ; dòng 2 thiếu họ tên ô rỗng`, [
      [nhap, 'Dòng lỗi được báo; lưu dòng đúng hoặc hủy cả tệp đều đạt; không bỏ dòng im lặng (D-31 Q-EL-69)'],
      [TIM, IM],
    ]);
    C(cfg.kb('I03'), 'P2', 'EG', 'Error handling', 'Dòng 2 hợp lệ, dòng 3 trống, dòng 4 lỗi: ghi nhận số dòng được báo', `${nen}. Cố ý nhiều dòng: dòng 2 «{T} OK» đủ cột nền, SĐT và CCCD thử riêng của dòng 2; dòng 3 mọi ô rỗng thật; dòng 4 họ tên «{T} L», SĐT «09#12@3456», các cột khác như dòng nền`, [
      [nhap, CHOT('số dòng được báo (câu 10)')],
      [TIM, `${CHOT('số dòng được báo')}. ${IM}`],
    ]);
    C(cfg.kb('I04'), 'P2', 'ST', 'State transition', 'Sửa tệp bị báo lỗi rồi nhập lại', `${nen}. Lần 1: 1 dòng nền, SĐT «09#12@3456». Lần 2: cùng tệp, SĐT kiểu chữ thử chưa dùng`, [
      [nhap, 'Lần 1 báo lỗi, 0 hồ sơ'],
      ['Sửa SĐT thành số hợp lệ đã ghi, nhập lại', 'Lần 2 nhận dòng đã sửa hoặc báo rõ; không bỏ dòng im lặng'],
      [TIM, '1 hồ sơ nếu lần 2 nhận'],
    ]);
    C(cfg.kb('I05'), 'P1', 'ST', 'State transition', 'Dừng trước khi xác nhận lưu: chưa có hồ sơ mới', `${nen}. 1 dòng nền`, [
      ['Chọn tệp, dừng trước lưu', ZERO],
    ]);
    C(cfg.kb('I06'), 'P2', 'CL', 'Output conformance', 'Ghi nhận trạng thái hồ sơ sau nhập', `${nen}. 1 dòng nền`, [
      [nhap, 'Tạo hồ sơ'],
      [DOC, QS('trạng thái hồ sơ (câu 26)')],
    ]);
    C(cfg.kb('I07'), 'P3', 'CL', 'Output conformance', 'Ghi nhận nhật ký người nhập, thời điểm, số dòng', `${nen}. 1 dòng nền`, [
      [nhap, 'Nhập xong'],
      ['Mở nhật ký thao tác trên app nếu có', QS('người nhập, thời điểm, số dòng (câu 13). Không có màn nhật ký → ghi nhận, sàn không lỗi máy chủ')],
    ]);
    const pend = '[PENDING D-27] ghi Spec mismatch nếu lệch D-27, không chấm cứng tiêu chí design';
    const taoA = 'CB_A tạo hồ sơ A «{T} A», ngày sinh 15/06/1990, giới tính Nữ, thôn T_A, SĐT kiểu chữ thử chưa dùng của A, CCCD 12 số thử chưa dùng của A';
    C(cfg.kb('I08'), 'P0', 'DT', 'Business rule', 'Trùng cả CCCD và SĐT với hồ sơ đã có, đối chứng HVHS_05 [PENDING D-27]', `${nen}. Hồ sơ A. Tệp 1 dòng trùng cả CCCD và SĐT`, [
      [taoA, 'Có hồ sơ A'],
      [nhap, `Trùng cả CCCD và SĐT: báo trùng, không tạo hồ sơ thứ hai (D-27). ${pend}. Đối chứng HVHS_05`],
      [TIM, 'Không có hồ sơ thứ hai'],
    ], { pre: [CCCD_W0] });
    C(cfg.kb('I09'), 'P1', 'DT', 'Business rule', 'Trùng CCCD, khác SĐT với hồ sơ đã có, đối chứng HVHS_04 [PENDING D-27]', `${nen}. Hồ sơ A. Tệp CCCD giống, SĐT khác`, [
      [taoA, 'Có hồ sơ A'],
      [nhap, `Cảnh báo trùng CCCD khác SĐT (D-27). ${pend}`],
      [TIM, 'Ghi nhận số hồ sơ; không bỏ dòng im lặng'],
    ], { pre: [CCCD_W0] });
    C(cfg.kb('I10'), 'P2', 'DT', 'Business rule', 'Trùng họ tên và năm sinh, khác CCCD, đối chứng HVHS_06 [PENDING D-27]', `${nen}. Cùng tên ngày sinh thôn, CCCD khác`, [
      [taoA, 'Có hồ sơ A'],
      [nhap, `Nhận vì khác CCCD (D-27). ${pend}`],
      [TIM, 'Có thêm hồ sơ mới vì khác CCCD (D-27)'],
    ]);
    C(cfg.kb('I11'), 'P2', 'DT', 'Business rule', 'Chỉ trùng SĐT với hồ sơ đã có [PENDING D-27]', `${nen}. Cùng SĐT, CCCD khác`, [
      [taoA, 'Có hồ sơ A'],
      [nhap, `${CHOT('chỉ trùng SĐT (câu 23)')}. ${pend}`],
      [TIM, 'Không tạo hai hồ sơ im lặng nếu hệ coi là trùng'],
    ]);
    C(cfg.kb('I12'), 'P1', 'EG', 'Business rule', 'Hai dòng trong cùng tệp trùng CCCD và SĐT [PENDING D-27]', `${nen}. Cố ý nhiều dòng: «{T} A» và «{T} B», cùng CCCD, cùng SĐT`, [
      [nhap, `${DX(24, 'không tạo hai hồ sơ im lặng')}. ${pend}`],
      [TIM, 'Không tạo hai hồ sơ im lặng'],
    ], { pre: [CCCD_W0] });
    C(cfg.kb('I13'), 'P1', 'EG', 'Business rule', 'Nhập lại cùng một tệp đã nhập thành công [PENDING D-27]', `${nen}. Nhập hai lần`, [
      [nhap, 'Lần 1 tạo hồ sơ'],
      [nhap, `${DX(24, 'không nhân đôi')}. ${pend}`],
      [TIM, 'Đúng 1 hồ sơ hoặc báo trùng rõ; không nhân đôi im lặng'],
    ]);
    C(cfg.kb('I14'), 'P2', 'EG', 'Business rule', 'BGD_A và CB_A cùng lúc nhập tệp có cùng một người [PENDING D-27]', `${nen}. Hai phiên CB_A và BGD_A cùng nhập 1 dòng, cùng CCCD, cùng SĐT, họ tên «{T}»`, [
      ['Hai phiên cùng nhập', `${DX(24, 'không hai hồ sơ im lặng')}. ${pend}`],
      [TIM, 'Đúng 1 hồ sơ hoặc một phiên báo trùng; đếm hồ sơ'],
    ], { pre: ['Đăng nhập app thêm phiên BGD_A'] });
  }

  C(cfg.kb('L01'), 'P1', 'BVA', 'Boundary', 'Tệp đúng số dòng tối đa (⚠0 đến khi UI hoặc BA nêu số)', '⚠0: chưa có ngưỡng số dòng. Không bịa số dòng. Tệp đúng max chỉ dựng khi UI hoặc BA nêu số', [
    ['Đọc UI/BA xem có nêu số dòng tối đa không', 'Chưa có số → Blocked, đo/chờ ngưỡng (câu 5, chờ BA). Không chạy với số tự đặt'],
    [nhap, 'Khi đã có ngưỡng: nhận đủ dòng, không bỏ dòng im lặng. Chưa có ngưỡng: không chấm'],
  ]);
  C(cfg.kb('L02'), 'P1', 'BVA', 'Boundary', 'Tệp vượt số dòng tối đa 1 dòng, không bỏ dòng im lặng (⚠0 đến khi UI hoặc BA nêu số)', '⚠0: chưa có ngưỡng. Không bịa max+1', [
    ['Đọc ngưỡng trên UI hoặc BA', 'Chưa có số → Blocked (câu 5, chờ BA)'],
    [nhap, `Khi đã có ngưỡng: vượt 1 dòng phải báo, không cắt im lặng. ${IM}`],
  ]);
  C(cfg.kb('L03'), 'P2', 'BVA', 'Boundary', 'Đo dung lượng tệp quanh giới hạn trên UI theo cả 1024² và 10⁶; tệp lớn về dung lượng, ít dòng', 'Tệp ít dòng, dung lượng quanh giới hạn UI. UI không ghi số thì chỉ đo (câu 4, R-96)', [
    ['Đọc giới hạn dung lượng trên UI', QS('số và đơn vị UI ghi; không có số thì đo dung lượng nhận được')],
    ['Nếu UI có số chưa rõ đơn vị: thử quanh cả n×1024² và n×10^6 byte, nhỏ hơn 1 / đúng / lớn hơn 1', QS('kết quả từng mốc; không chọn một cách hiểu để chấm Pass/Fail')],
  ]);

  C(cfg.kb('M01'), 'P0', 'AUTHZ', 'Permission', 'CB_A nhập được tệp dòng nền', `${nen}. 1 dòng nền`, [
    [app ? 'Đăng nhập app bằng CB_A, nhập tệp dòng nền' : 'Đăng nhập CB_A, nhập tệp dòng nền', 'CB_A nhập được (D-24)'],
    [TIM, '1 hồ sơ'],
  ], { pre0: app ? [APP_BD, MAU, THON_AB] : [CB, WEB_NUT, MAU, THON_AB] });
  C(cfg.kb('M02'), 'P0', 'AUTHZ', 'Permission', 'GV_A không thấy và không mở được chức năng nhập', 'Không tải tệp', [
    [app ? 'Đăng nhập app GV_A, tìm chức năng «Nhập Excel»' : 'Đăng nhập GV_A, mở «Hồ sơ học viên», tìm nhập Excel', DX(28, 'GV_A không được nhập')],
  ], { pre0: app ? [APP_BD, GV] : [GV, WEB_NUT], don: W0_DON });
  C(cfg.kb('M03'), 'P0', 'AUTHZ', 'Permission', 'DAN_A không mở được chức năng nhập', 'Không tải tệp', [
    ['DAN_A tìm chức năng «Nhập Excel» hồ sơ hàng loạt', 'Không mở được chức năng nhập; không tạo hồ sơ từ tệp'],
  ], { pre0: app ? [APP_BD, DAN] : [DAN, WEB_NUT], don: W0_DON });
  C(cfg.kb('M04'), 'P0', 'AUTHZ', 'Permission', 'Chưa đăng nhập không mở được chức năng nhập', 'Phiên trống', [
    ['Mở URL/màn «Nhập Excel» khi chưa đăng nhập', 'Bị chuyển đăng nhập hoặc từ chối; không tạo hồ sơ'],
  ], { pre0: app ? [APP_BD, 'Chưa đăng nhập app'] : ['Chưa đăng nhập', WEB_NUT], don: W0_DON });
  C(cfg.kb('M05'), 'P1', 'ST', 'Permission', 'Hết phiên sau khi chọn tệp rồi bấm lưu thì không tạo hồ sơ', `${nen}. Hết phiên sau khi chọn tệp`, [
    [app ? 'Chọn tệp 1 dòng nền trên app, dừng trước khi lưu / xác nhận' : nhap.replace('xác nhận nhập nếu UI yêu cầu', 'chưa xác nhận'), app ? 'Đã chọn tệp; chưa có hồ sơ' : 'Đã chọn tệp'],
    ['Làm hết phiên (đăng xuất hoặc hết hạn), rồi bấm lưu', 'Không tạo hồ sơ'],
    [TIM, ZERO],
  ]);
  C(cfg.kb('M06'), 'P0', 'AUTHZ', 'Permission', '[Security] Vai không quyền gọi thẳng API nhập bị từ chối', 'Request nhập lấy từ phiên BGD_A/CB_A', [
    ['Phiên có quyền nhập 1 dòng đối chứng, Copy as cURL', 'Đối chứng 2xx hoặc UI tạo hồ sơ'],
    ['Gửi lại bằng token GV_A / không quyền', '4xx (kỳ vọng 403), KHÔNG 2xx tạo hồ sơ. 400 antiforgery → Blocked'],
  ], { sec: true, don: DON_HS });
  C(cfg.kb('M07'), 'P1', 'EG', 'Negative', '[Security] Họ tên chứa thẻ HTML/script được hiển thị an toàn', `${nen}. Họ tên «{T} <script>alert(1)</script>»`, [
    [nhap, 'Không thực thi script trên danh sách/chi tiết'],
    [DOC, 'Hiển thị dạng chữ an toàn hoặc từ chối; không XSS'],
  ], { sec: true });
  C(cfg.kb('M08'), 'P1', 'EG', 'Negative', '[Security] Họ tên dạng chữ bắt đầu bằng «=1+1» được lưu an toàn', `${nen}. Ô họ tên kiểu chữ, giá trị =1+1&"{T}"`, [
    [nhap, 'Lưu nguyên chuỗi hoặc từ chối; không hiện 2{T}'],
    [DOC, 'Họ tên không thành 2{T}'],
  ], { sec: true });
  C(cfg.kb('M09'), 'P1', 'EG', 'Negative', '[Security] Tệp thực thi vô hại đổi đuôi .xlsx bị từ chối', 'Tệp thực thi vô hại đổi đuôi .xlsx', [
    [nhap, 'Bị từ chối (D-29 Q-EL-104); không tạo hồ sơ'],
    [TIM, ZERO],
  ], { sec: true });

  C(cfg.kb('N01'), 'P1', 'CL', 'Output conformance', 'Màn nhập có nút chọn tệp, chỗ tải mẫu và hướng dẫn định dạng, dung lượng; ghi chú khớp hành vi', 'Chỉ đọc UI', [
    [mo, app ? APP_BD : WEB_NUT],
    ['Đọc nút chọn tệp, chỗ tải mẫu, hướng dẫn định dạng và dung lượng', QS('có/không từng mục; ghi chú khớp hành vi thực tế (câu 1, 3, 4)')],
  ], { don: W0_DON });
  C(cfg.kb('N02'), 'P2', 'EP', 'Positive', 'Chọn tệp hiển thị đúng tên tệp; hủy hộp chọn tệp không đổi dữ liệu', `${nen}. Tệp tên «{T}.xlsx»`, [
    ['Chọn tệp', 'Hiện đúng tên tệp'],
    ['Mở lại hộp chọn, hủy', 'Dữ liệu/tên tệp không đổi ngoài ý muốn; chưa tạo hồ sơ'],
    [TIM, ZERO],
  ], { don: W0_DON });
  if (!app) {
    C(cfg.kb('N03'), 'P3', 'CL', 'Output conformance', '[Responsive] Màn nhập ở 1366px và 375px không vỡ bố cục', 'Viewport 1366×768 rồi 375×667', [
      ['Đặt cửa sổ 1366px, mở màn «Nhập Excel»', 'Không tràn ngang; nút chọn tệp và tải mẫu bấm được'],
      ['Đặt 375px, mở lại màn «Nhập Excel»', 'Không vỡ bố cục; control chính tới được'],
    ], { don: W0_DON, pre: ['[Responsive] Category: Viewport · Tier: Mandatory', 'Platform: Windows · Access Type: Desktop Web · Device Profile: theo Test Data', 'Viewport: theo Test Data · Browser: Chrome · Zoom: 100% · OS Scaling: 100% · Orientation: Landscape rồi Portrait'] });
  } else {
    C(cfg.kb('N03'), 'P3', 'CL', 'Output conformance', 'Màn nhập trên app ở màn hình dọc không vỡ bố cục', 'App hướng dọc', [
      ['Mở màn «Nhập Excel» trên app, giữ hướng dọc', 'Không vỡ bố cục; nút chọn tệp tới được'],
    ], { don: W0_DON, pre: ['[Responsive] Category: Orientation · Tier: Mandatory', 'Platform: app cán bộ · Access Type: native · Orientation: Portrait · Viewport: theo thiết bị'] });
  }
}

// ── HVW web Trung tâm
hvFlow({
  p: 'HVW', app: false, ngay: false, pdfOrTxt: 'pdf', nen: NEN_W, mo: MO_W, nhap: NHAP_W,
  uc: 'UC-01 Nhập Excel học viên web Trung tâm', ref: 'STT 14',
  pre: [BGD, WEB_NUT, MAU, THON_AB],
  kb: (x) => `KB_HVW_${x}`,
});

// ── HVT web thôn
U({ p: 'HVT', uc: 'UC-02 Nhập Excel học viên web thôn', ref: 'STT 76', pre: [THON, WEB_NUT, MAU, THON_AB], don: DON_HS, tag: '[Web thôn] ' });
C('KB_HVT_A01', 'P1', 'CL', 'Output conformance', 'W0: THON_A tải mẫu, chép header và danh mục thôn trong mẫu', 'Mẫu thôn; không tạo bản ghi', [
  [MO_T, WEB_NUT],
  ['Tải mẫu, chép header và danh mục thôn', QS('header và danh mục thôn (câu 2, 25)')],
  ['Không nhập', ZERO],
], { don: W0_DON });
C('KB_HVT_C01', 'P1', 'EP', 'Validation', 'THON_A nhập dòng để trống ô thôn: ghi nhận báo lỗi hay gán T_A', `${NEN_W}. Ô thôn để ô rỗng thật`, [
  ['THON_A nhập tệp 1 dòng', CHOT('báo lỗi hay gán T_A (câu 25, 15). Không ghi vào thôn khác')],
  [TIM, 'Nếu lưu: thôn thực tế không phải thôn khác ngoài T_A nếu hệ gán T_A; ghi nhận'],
]);
C('KB_HVT_I01', 'P0', 'DT', 'Business rule', 'THON_A nhập dòng trùng CCCD khác SĐT: chuyển Trung tâm xử lý gộp, thôn không tự gộp', `${NEN_W}. Hồ sơ A do CB_A tạo đủ dòng nền, thôn T_A, SĐT và CCCD ghi rõ. Tệp THON_A: CCCD giống A, SĐT khác`, [
  ['CB_A tạo hồ sơ A «{T} A» đủ dòng nền, thôn T_A, SĐT và CCCD thử của A', 'Có A'],
  ['THON_A nhập tệp 1 dòng trùng', 'Chuyển Trung tâm xử lý gộp; thôn không tự gộp (D-33 Q-EL-68, câu 25). Đối chứng HVHST_06'],
  ['THON_A tìm thao tác gộp; BGD_A mở danh sách trùng', 'THON_A không gộp được; BGD_A thấy cặp chờ xử lý'],
  [TIM, 'Tìm tiền tố; không có hồ sơ thứ hai im lặng'],
], { pre: [CCCD_W0, CB, BGD] });
C('KB_HVT_I02', 'P1', 'DT', 'Business rule', 'THON_A nhập dòng trùng cả CCCD và SĐT với hồ sơ đã có', `${NEN_W}. Hồ sơ A «{T} A» đủ dòng nền, thôn T_A, SĐT và CCCD thử của A. Tệp THON_A: 1 dòng T_A trùng cả CCCD và SĐT với A`, [
  ['CB_A tạo hồ sơ A «{T} A» đủ dòng nền, thôn T_A, SĐT và CCCD thử của A', 'Có A'],
  ['THON_A nhập tệp 1 dòng', 'Báo trùng; không tạo hồ sơ thứ hai im lặng (D-27, câu 25)'],
  [TIM, 'Tìm tiền tố; không có hồ sơ thứ hai im lặng'],
], { pre: [CCCD_W0, CB] });
C('KB_HVT_I03', 'P2', 'EP', 'Error handling', 'THON_A nhập tệp 1 dòng đúng và 1 dòng lỗi', `${NEN_W}. Cố ý nhiều dòng: «{T} OK»; dòng 2 thiếu họ tên ô rỗng`, [
  ['THON_A nhập tệp', 'Dòng lỗi được báo; không bỏ dòng im lặng (D-31 Q-EL-69)'],
  [TIM, IM],
]);
C('KB_HVT_M01', 'P0', 'AUTHZ', 'Permission', 'Cảnh báo trùng cho THON_A không lộ CCCD đầy đủ của hồ sơ thôn khác', `${NEN_W}. Hồ sơ B «{T} B» thôn T_B, năm sinh 1990, Nữ, SĐT và CCCD thử riêng của B. Tệp THON_A: 1 dòng T_A, cùng CCCD B, SĐT khác B`, [
  ['CB_A tạo hồ sơ B «{T} B» thôn T_B, năm sinh 1990, Nữ, SĐT và CCCD thử riêng của B', 'Có B'],
  ['THON_A nhập dòng trùng CCCD với B, đọc cảnh báo', 'Có cảnh báo trùng (đối chứng có cảnh báo). Trên cảnh báo, CCCD hồ sơ B chỉ dạng che, không đủ 12 số (D-33 Q-EL-11, đối chứng HVHST_07). Không hiện cảnh báo → Blocked vế che CCCD, ghi nhận'],
], { pre: [CCCD_W0, CB] });

// ── HVA app Trung tâm
hvFlow({
  p: 'HVA', app: true, ngay: true, pdfOrTxt: 'txt', nen: NEN_A, mo: MO_A, nhap: 'Chọn tệp theo Test Data trên app, xử lý dòng nếu có xem trước, lưu',
  uc: 'UC-03 Nhập Excel học viên app Trung tâm', ref: 'STT 114',
  pre: ['Đăng nhập app cán bộ bằng CB_A', APP_BD, MAU, THON_AB],
  kb: (x) => `KB_HVA_${x}`,
});

// ── HVAT app thôn
U({ p: 'HVAT', uc: 'UC-04 Nhập Excel học viên app thôn', ref: 'STT 139', pre: [THON, APP_BD, MAU, THON_AB], don: DON_HS, tag: '[App thôn] ' });
C('KB_HVAT_H01', 'P0', 'EP', 'Happy path', 'App thôn: THON_A nhập một dòng nền thuộc T_A, hồ sơ được tạo ở T_A', `${NEN_A}. 1 dòng thôn T_A`, [
  [MO_AT, APP_BD],
  ['Nhập tệp 1 dòng nền', 'Hồ sơ được tạo'],
  [DOC, 'Thôn T_A; từng trường khớp dòng nền (câu 25, 26)'],
]);
C('KB_HVAT_M01', 'P0', 'AUTHZ', 'Permission', 'App thôn: THON_A nhập dòng thuộc T_B thì không ghi vào T_B', `${NEN_A}. 1 dòng thôn T_B`, [
  ['THON_A nhập tệp 1 dòng T_B', 'Không ghi hồ sơ vào T_B (D-30 Q-EL-80). Hệ từ chối hay xử lý cách khác: ghi nhận thôn thực tế'],
  ['CB_A tìm hồ sơ «{T}»', 'Không có hồ sơ T_B do THON_A tạo; hoặc ghi nhận cách xử lý, không chấm ngoài luật đã chốt'],
], { pre: [CB] });

// ── TKN tài khoản
U({ p: 'TKN', uc: 'UC-05 Nhập Excel tài khoản quản trị đơn vị', ref: 'CongQuanTriDonVi; câu 29–33', pre: [QT, TK_NUT, MAU], don: DON_TK, tag: '[Tài khoản] ' });
C('KB_TK_A01', 'P0', 'CL', 'Output conformance', 'W0: tải mẫu tài khoản, chép nguyên văn header, sheet, named range. Không tạo tài khoản', 'Mẫu tài khoản', [
  [MO_TK, TK_NUT],
  ['Tải mẫu, chép header, sheet, named range', QS('cột thật; tạm đối chiếu họ tên, định danh, đơn vị, vai trò, điện thoại (câu 30)')],
  ['Không nhập', ZERO_TK],
], { don: W0_DON });
C('KB_TK_A02', 'P1', 'CL', 'Output conformance', 'Đối chiếu cột bắt buộc trên mẫu với trường có dấu * trên form thêm tài khoản', 'Mẫu và form thêm tài khoản', [
  ['Mở form thêm tài khoản, chép trường *', 'Danh sách * form'],
  ['Mở mẫu, chép cột *', 'Danh sách * mẫu'],
  ['Đối chiếu', 'Lệch thì ghi nhận; không tự đổi oracle (câu 30, quan sát)'],
], { don: W0_DON });

const tkB = (kb, pri, tech, name, data, exp) => C(kb, pri, tech, 'Negative', name, data, [
  [MO_TK, TK_NUT],
  ['Chọn tệp, nhập', exp],
  [TIM_TK, /\[CHỐT\]|quan sát/.test(exp) ? `Ghi nhận số tài khoản thực tế; nếu từ chối thì 0. ${IM}` : ZERO_TK],
]);
tkB('KB_TK_B01', 'P2', 'EP', 'Tệp .xls tài khoản', `${NEN_T}. Lưu .xls`, CHOT('.xls (câu 3)'));
tkB('KB_TK_B02', 'P2', 'EP', 'Tệp .csv tài khoản', `${NEN_T}. CSV UTF-8`, `${CHOT('CSV')}. ${CSV_UI}`);
tkB('KB_TK_B03', 'P2', 'EP', 'Tệp .txt tài khoản', 'Tệp .txt', CHOT('txt ngoài danh sách thì từ chối'));
tkB('KB_TK_B04', 'P1', 'EP', 'Tệp .xlsx 0 KB tài khoản', 'Tệp 0 byte', DX(6, 'không có dữ liệu; không tạo tài khoản'));
tkB('KB_TK_B05', 'P1', 'EP', 'Tệp theo mẫu chỉ có header tài khoản', 'Chỉ header', DX(6, 'báo không có dữ liệu; không tạo tài khoản'));
tkB('KB_TK_B06', 'P1', 'EG', 'Tệp .xlsx tài khoản bị hỏng', 'Cắt cụt xlsx', DX(12, 'báo lỗi dễ hiểu, không tạo tài khoản'));
tkB('KB_TK_B07', 'P2', 'EG', 'Tệp .xlsx tài khoản đặt mật khẩu', 'xlsx mật khẩu', DX(12, 'báo lỗi dễ hiểu, không tạo tài khoản'));
C('KB_TK_B08', 'P1', 'EP', 'Validation', 'Thiếu cột định danh đăng nhập', `${NEN_T}. Xóa cột định danh`, [
  ['Nhập tệp', DX(7, 'từ chối cả tệp và nêu tên cột định danh')],
  [TIM_TK, ZERO_TK],
]);
const tkHead = (kb, name, data) => C(kb, 'P2', 'EP', 'Validation', name, data, [
  ['Nhập tệp', CHOT('nhận hay từ chối lệch header; nếu nhận thì đúng trường (câu 7)')],
]);
tkHead('KB_TK_B09', 'Thừa một cột tài khoản', `${NEN_T}. Thêm cột cuối`);
tkHead('KB_TK_B10', 'Sai tên một header tài khoản', `${NEN_T}. Sai tên header định danh`);
tkHead('KB_TK_B11', 'Đảo thứ tự hai cột tài khoản', `${NEN_T}. Đảo họ tên và định danh`);
C('KB_TK_B12', 'P2', 'EP', 'Positive', 'Dòng trống xen giữa hai dòng hợp lệ tài khoản', `${NEN_T}. Cố ý nhiều dòng: «{T} A», dòng trống, «{T} B»`, [
  ['Nhập tệp', CHOT('bỏ qua hay báo dòng trống (câu 8)')],
  [TIM_TK, IM],
]);

const tkTrong = (kb, cot) => C(kb, 'P1', 'EP', 'Validation', `Để trống riêng ô ${cot} tài khoản; chấm theo dấu * trên form`, `${NEN_T}. Chỉ ô ${cot} rỗng thật`, [
  ['Mở form thêm, ghi dấu * ô ' + cot, 'Chép *'],
  ['Nhập tệp', 'Có *: báo lỗi, không tạo. Không *: ghi nhận (câu 30, 31)'],
  [TIM_TK, 'Khớp bước 2'],
]);
tkTrong('KB_TK_C01', 'Họ tên');
tkTrong('KB_TK_C02', 'Định danh đăng nhập');
C('KB_TK_C03', 'P1', 'EP', 'Validation', 'Để trống riêng ô Đơn vị; đối chứng QTDV_14', `${NEN_T}. Ô đơn vị rỗng thật`, [
  ['Nhập tệp', 'Thiếu đơn vị bị từ chối (STT 60, 103; đối chứng QTDV_14)'],
  [TIM_TK, ZERO_TK],
]);
tkTrong('KB_TK_C04', 'Vai trò');
tkTrong('KB_TK_C05', 'Điện thoại');

C('KB_TK_D01', 'P1', 'EP', 'Positive', 'Họ tên tiếng Việt có dấu lưu đúng trên tài khoản nhập', `${NEN_T}. Họ tên «Nguyễn Thị Ánh Tuyết {T}»`, [
  ['Nhập tệp', DX(22, 'tiếng Việt có dấu lưu đúng')],
  ['Mở tài khoản', 'Nếu đã lưu: đọc họ tên. «theo đề xuất câu 22» không chấm cứng cho đến khi QA/BA chốt'],
]);
C('KB_TK_D02', 'P2', 'EP', 'Validation', 'Định danh đăng nhập sai định dạng so với form tạo tay', `${NEN_T}. Định danh «sai định dạng!!»`, [
  ['Nhập tệp', CHOT('từ chối định danh sai định dạng như form tay (câu 30)')],
  [TIM_TK, 'Không tạo nếu form tay cũng chặn'],
]);
C('KB_TK_D03', 'P2', 'EP', 'Validation', 'Điện thoại tài khoản có ký tự đặc biệt', `${NEN_T}. Điện thoại «09#12@3456»`, [
  ['Nhập tệp', 'Báo lỗi ký tự đặc biệt (checklist 20 #2)'],
  [TIM_TK, ZERO_TK],
]);
C('KB_TK_D04', 'P1', 'EG', 'Validation', 'Điện thoại tài khoản ở ô kiểu số làm mất số 0 đầu', `${NEN_T}. Điện thoại ô kiểu số: bỏ số 0 đầu của số nền 10 chữ số (ghi cả số gốc và số ô kiểu số lúc chạy)`, [
  ['Nhập tệp', CHOT('mất số 0 đầu (câu 30)')],
  ['Mở tài khoản nếu tạo', 'Không lưu số sai lệch im lặng; nếu tạo thì đọc số thực tế'],
]);

C('KB_TK_F01', 'P1', 'EP', 'Validation', 'Đơn vị ngoài danh mục hệ thống', `${NEN_T}. Đơn vị «Đơn vị giả QA»`, [
  ['Nhập tệp', 'Từ chối đơn vị ngoài danh mục hệ thống (R-94, câu 31)'],
  [TIM_TK, ZERO_TK],
]);
C('KB_TK_F02', 'P1', 'EP', 'Validation', 'Vai trò ngoài danh mục hệ thống', `${NEN_T}. Vai trò «Vai giả QA»`, [
  ['Nhập tệp', 'Từ chối vai ngoài danh mục'],
  [TIM_TK, ZERO_TK],
]);
C('KB_TK_F03', 'P2', 'EP', 'Validation', 'Đơn vị khác hoa thường', `${NEN_T}. Tên đơn vị đổi hoa thường`, [
  ['Nhập tệp', CHOT('hoa thường đơn vị (câu 30)')],
]);
C('KB_TK_F04', 'P2', 'EG', 'Validation', 'Thêm đơn vị giả vào sheet danh mục của tệp rồi nhập', `${NEN_T}. Thêm đơn vị giả vào sheet danh mục tệp`, [
  ['Kiểm mẫu có sheet danh mục', 'Không có → Not test'],
  ['Nhập dòng dùng đơn vị giả', 'Từ chối; sheet file không phải nguồn sự thật (R-94)'],
]);

C('KB_TK_G01', 'P2', 'EG', 'Validation', 'Một ô vai trò chứa hai vai cách nhau bằng dấu ;', `${NEN_T}. Vai trò «Cán bộ Trung tâm;Cán bộ thôn»`, [
  ['Nhập tệp', CHOT('một ô hai vai (câu 33)')],
]);

C('KB_TK_H01', 'P0', 'EP', 'Happy path', 'Một dòng nền hợp lệ: tạo đúng 1 tài khoản, đọc lại định danh, đơn vị, vai trò', `${NEN_T}. 1 dòng`, [
  [MO_TK, TK_NUT],
  ['Chọn tệp 1 dòng nền, tải lên, xác nhận nếu UI yêu cầu', 'Tạo đúng 1 tài khoản'],
  [TIM_TK, 'Đúng 1 tài khoản mang tiền tố case'],
  ['Mở tài khoản, đọc họ tên, định danh, đơn vị, vai trò', 'Bốn trường khớp tệp; dùng được, không chờ tỉnh duyệt (D-27)'],
]);
C('KB_TK_H02', 'P1', 'EP', 'Happy path', 'Tệp 3 dòng hợp lệ: tạo đúng 3 tài khoản', `${NEN_T}. Cố ý nhiều dòng: «{T} 1», «{T} 2», «{T} 3» định danh khác nhau. Mỗi dòng một điện thoại thử chưa dùng, ghi ba số lúc chạy`, [
  ['Nhập tệp', 'Tạo 3 tài khoản'],
  [TIM_TK, 'Đúng 3'],
]);
C('KB_TK_H03', 'P1', 'DT', 'Business rule', 'Vai cán bộ thôn nhưng đơn vị không phải thôn', `${NEN_T}. Vai cán bộ thôn, đơn vị Trung tâm xã A`, [
  ['Nhập tệp', '[CHỐT] Ghi nhận từ chối, nhận, hay UI không cho chọn tổ hợp này. Sàn: không lỗi máy chủ; không tạo tài khoản im lặng với đơn vị/vai lệch tệp. Nếu tạo: mở tài khoản, ghi đơn vị và vai thực tế'],
]);
C('KB_TK_H04', 'P2', 'DT', 'Business rule', 'Một người có hai phân công ở hai đơn vị trong cùng tệp', `${NEN_T}. Cố ý nhiều dòng: cùng định danh, hai đơn vị khác nhau`, [
  ['Nhập tệp', CHOT('cách biểu diễn kiêm nhiệm trong tệp (câu 33)')],
  ['Mở tài khoản nếu tạo', '[CHỐT] câu 33; ghi số tài khoản và đơn vị thực tế'],
]);

C('KB_TK_I01', 'P1', 'EP', 'Error handling', 'Tệp 1 dòng đúng và 1 dòng lỗi tài khoản; tổng khớp số dòng', `${NEN_T}. Cố ý nhiều dòng: 1 dòng đủ; 1 dòng thiếu định danh ô rỗng`, [
  ['Nhập tệp', 'Báo dòng thiếu định danh; tổng thành công + lỗi (+ bỏ qua) = 2; số tài khoản = 0 hoặc 1 tùy lưu dòng đúng hay hủy cả tệp (D-31). ' + IM],
  [TIM_TK, 'Ghi nhận số tài khoản thực tế'],
]);
C('KB_TK_I02', 'P1', 'CL', 'Output conformance', 'Thông báo lỗi tài khoản nêu dòng, cột, lý do', `${NEN_T}. Điện thoại «09#12@3456», các cột khác dòng nền`, [
  ['Nhập tệp', DX(10, 'nêu dòng, cột, lý do')],
  [TIM_TK, ZERO_TK],
]);
C('KB_TK_I03', 'P1', 'DT', 'Business rule', 'Trùng định danh với tài khoản đã có, đối chứng UBTI_08', `${NEN_T}. Tạo trước tài khoản A. Tệp trùng định danh A`, [
  ['QTHT_A tạo tài khoản A «{T} A», định danh chưa dùng, đơn vị Trung tâm xã A, vai cán bộ Trung tâm, điện thoại thử. Tệp trùng định danh A', 'Có A'],
  ['Nhập tệp trùng định danh', 'Từ chối trùng định danh (đối chứng UBTI_08, câu 31)'],
  [TIM_TK, 'Không có tài khoản thứ hai cùng định danh A'],
]);
C('KB_TK_I04', 'P1', 'EG', 'Business rule', 'Hai dòng trong cùng tệp trùng định danh', `${NEN_T}. Cố ý nhiều dòng trùng định danh`, [
  ['Nhập tệp', 'Không tạo hai tài khoản cùng định danh im lặng'],
  [TIM_TK, 'Không có hai tài khoản cùng định danh'],
]);
C('KB_TK_I05', 'P1', 'EG', 'Business rule', 'Nhập lại cùng một tệp tài khoản đã nhập thành công', `${NEN_T}. Nhập hai lần`, [
  ['Nhập lần 1', 'Tạo 1 tài khoản'],
  ['Nhập lại cùng tệp', 'Không nhân đôi; báo trùng'],
  [TIM_TK, 'Đúng 1 tài khoản'],
]);
C('KB_TK_I06', 'P2', 'EG', 'Error handling', 'Bấm xác nhận nhập hai lần liên tiếp không nhân đôi tài khoản', `${NEN_T}. Bấm xác nhận 2 lần`, [
  ['Nhập, bấm xác nhận hai lần', 'Không nhân đôi tài khoản'],
  [TIM_TK, 'Đúng 1'],
]);
C('KB_TK_I07', 'P1', 'ST', 'State transition', 'Tài khoản xã vừa nhập dùng được, không chờ tỉnh duyệt, đối chứng UBTI_01', '1 dòng: đơn vị = UBND xã A (tên thật trên hệ thống), vai = cán bộ xã / UBND xã đúng danh mục, định danh chưa dùng, điện thoại thử chưa dùng. Mẫu không có đơn vị/vai xã → Blocked, ghi W0, không đổi sang cán bộ Trung tâm', [
  ['Nhập tệp', 'Tài khoản dùng được, không chờ tỉnh duyệt (D-27). Đối chứng UBTI_01'],
  ['Đăng xuất QTHT_A, đăng nhập bằng định danh vừa nhập nếu hệ cấp mật khẩu tạm; không có mật khẩu → ghi nhận cách kích hoạt, không chấm vế đăng nhập', 'Vào được hoặc ghi nhận cách kích hoạt'],
]);
C('KB_TK_I08', 'P2', 'CL', 'Output conformance', 'Ghi nhận trạng thái «Chờ kích hoạt» sau nhập', `${NEN_T}. 1 dòng nền`, [
  ['Nhập tệp, đọc trạng thái', CHO('Q-EL-192', 'ghi nhận có «Chờ kích hoạt» hay không; phần chờ BA không chấm')],
]);
C('KB_TK_I09', 'P2', 'CL', 'Output conformance', 'Nhật ký quản trị ghi nhận tài khoản được tạo qua nhập tệp', `${NEN_T}. 1 dòng nền`, [
  ['Nhập tệp', 'Tạo tài khoản'],
  ['Mở nhật ký quản trị', QS('có ghi nhập tệp, người nhập, thời điểm (câu 13)')],
]);

C('KB_TK_L01', 'P2', 'BVA', 'Boundary', 'Đo dung lượng tệp tài khoản quanh giới hạn trên UI', 'Tệp ít dòng, dung lượng quanh giới hạn UI (câu 4)', [
  ['Đọc giới hạn UI', QS('số đo dung lượng; không bịa MB')],
  ['Nếu UI ghi số chưa rõ đơn vị: thử tệp ít dòng quanh cả n×1024² và n×10^6 byte, nhỏ hơn 1 / đúng / lớn hơn 1. UI không ghi số: tải một tệp lớn về dung lượng, ít dòng, ghi dung lượng nhận được', QS('quan sát từng mốc; không chọn một cách hiểu để chấm Pass/Fail (câu 4, R-96)')],
]);
C('KB_TK_L02', 'P2', 'BVA', 'Boundary', 'Vượt số dòng tối đa 1 dòng tài khoản, không bỏ dòng im lặng (⚠0 đến khi có số)', '⚠0 chưa có ngưỡng dòng', [
  ['Đọc ngưỡng', 'Chưa có số → Blocked, chờ BA (câu 5)'],
  ['Khi có ngưỡng: nhập max+1', IM],
]);

C('KB_TK_M01', 'P0', 'AUTHZ', 'Permission', 'XA_A nhập dòng thuộc xã khác bị từ chối, đối chứng UBTI_06', `${NEN_T}. Đơn vị xã khác xã A`, [
  ['XA_A nhập tệp dòng xã khác', 'Bị từ chối (đối chứng UBTI_06, câu 31)'],
  [TIM_TK, 'Không tạo tài khoản xã khác'],
], { pre0: [XA, TK_NUT, MAU] });
C('KB_TK_M02', 'P0', 'AUTHZ', 'Permission', 'XA_A nhập dòng vai cán bộ Sở bị từ chối, đối chứng UBTI_07', `${NEN_T}. Vai cán bộ Sở`, [
  ['XA_A nhập tệp', 'Bị từ chối (đối chứng UBTI_07)'],
], { pre0: [XA, TK_NUT, MAU] });
C('KB_TK_M03', 'P0', 'AUTHZ', 'Permission', 'XA_A nhập dòng vai Quản trị hệ thống bị từ chối, đối chứng UBTI_07', `${NEN_T}. Vai Quản trị hệ thống`, [
  ['XA_A nhập tệp', 'Bị từ chối (đối chứng UBTI_07)'],
], { pre0: [XA, TK_NUT, MAU] });
C('KB_TK_M04', 'P0', 'AUTHZ', 'Permission', 'GV_A không thấy và không mở được chức năng nhập tài khoản', 'Không tải tệp', [
  ['GV_A tìm «Nhập từ Excel» tài khoản', 'Không mở được'],
], { pre0: [GV, TK_NUT], don: W0_DON });
C('KB_TK_M05', 'P0', 'AUTHZ', 'Permission', '[Security] Vai không quyền gọi thẳng API nhập tài khoản bị từ chối', 'Request nhập tài khoản lấy từ phiên QTHT_A', [
  ['QTHT_A nhập 1 dòng đối chứng «{T} DC», Copy as cURL request nhập', 'Đối chứng tạo được tài khoản hoặc 2xx'],
  ['Gửi lại cùng request bằng token GV_A, giữ cookie/token đúng phiên GV_A', '4xx (kỳ vọng 403), KHÔNG 2xx tạo tài khoản. 400 antiforgery → Blocked'],
], { sec: true });
C('KB_TK_M06', 'P1', 'EG', 'Negative', '[Security] Họ tên tài khoản chứa thẻ HTML/script được hiển thị an toàn', `${NEN_T}. Họ tên «{T} <script>alert(1)</script>»`, [
  ['Nhập tệp', 'Không thực thi script'],
  ['Mở tài khoản', 'Hiển thị an toàn hoặc từ chối'],
], { sec: true });
C('KB_TK_N01', 'P1', 'CL', 'Output conformance', 'Màn nhập tài khoản có nút chọn tệp, chỗ tải mẫu và hướng dẫn định dạng, dung lượng', 'Chỉ đọc', [
  [MO_TK, TK_NUT],
  ['Đọc nút chọn tệp, tải mẫu, hướng dẫn', QS('có/không từng mục (câu 29, 3, 4)')],
], { don: W0_DON });

const MO_SAU = {
  HVW: [MO_W, 'Mở được chức năng nhập hoặc Blocked, ghi Spec mismatch (câu 1, D-12)'],
  HVT: [MO_T, 'Mở được chức năng nhập hoặc Blocked, ghi Spec mismatch (câu 1, D-12)'],
  HVA: [MO_A, 'Mở được chức năng nhập hoặc Blocked (D-30)'],
  HVAT: [MO_AT, 'Mở được chức năng nhập hoặc Blocked (D-30)'],
  TKN: [MO_TK, 'Mở được chức năng nhập hoặc Not test theo tiên quyết (câu 29)'],
};
const ID_MO = new Set([
  ...Array.from({ length: 77 }, (_, i) => `HVW_${String(i + 40).padStart(2, '0')}`),
  'HVW_118',
  'HVT_02', 'HVT_03', 'HVT_04', 'HVT_05', 'HVT_06',
  ...Array.from({ length: 73 }, (_, i) => `HVA_${String(i + 40).padStart(2, '0')}`),
  'HVA_114', 'HVA_115',
  'HVAT_02',
  'TKN_10', 'TKN_11', 'TKN_12', 'TKN_13', 'TKN_14', 'TKN_17',
  ...Array.from({ length: 30 }, (_, i) => `TKN_${String(i + 20).padStart(2, '0')}`),
]);
ID_MO.delete('HVW_117');
function daySo(text, them) {
  const lines = String(text || '').split('\n');
  const out = [`1. ${them}`];
  for (const line of lines) {
    const m = line.match(/^(\d+)\.\s(.*)$/);
    if (m) out.push(`${Number(m[1]) + 1}. ${m[2]}`);
    else if (line) out.push(line);
  }
  return out.join('\n');
}
for (const c of CASES) {
  const p = c.id.replace(/_\d+$/, '');
  c.prerequisites = [...new Set(c.prerequisites.split('\n'))].join('\n');
  if (ID_MO.has(c.id) && !/^1\. Mở /.test(c.steps) && MO_SAU[p]) {
    c.steps = daySo(c.steps, MO_SAU[p][0]);
    c.expectedResult = daySo(c.expectedResult, MO_SAU[p][1]);
  }
  if (p === 'TKN') {
    c.steps = c.steps
      .replace(/Nhập lần 1/g, 'Chọn tệp theo Test Data, tải lên, xác nhận nếu UI yêu cầu (lần 1)')
      .replace(/Nhập lại cùng tệp/g, 'Chọn lại cùng tệp theo Test Data, tải lên, xác nhận nếu UI yêu cầu')
      .replace(/Nhập, bấm xác nhận hai lần/g, 'Chọn tệp theo Test Data, tải lên, bấm xác nhận hai lần')
      .replace(/Nhập tệp/g, 'Chọn tệp theo Test Data, tải lên, xác nhận nếu UI yêu cầu');
  }
}

const CAN = { HVW: 119, HVT: 6, HVA: 115, HVAT: 2, TKN: 50 };
for (const [p, n] of Object.entries(CAN)) {
  const ids = CASES.filter((c) => c.id.startsWith(p + '_')).map((c) => c.id);
  if (ids.length !== n) throw new Error(`${p}: ${ids.length} case, cần ${n}`);
  ids.forEach((id, i) => {
    const want = `${p}_${String(i + 1).padStart(2, '0')}`;
    if (id !== want) throw new Error(`ID lệch ${id} ≠ ${want}`);
  });
}
if (CASES.length !== 292) throw new Error(`Tổng ${CASES.length}, cần 292`);

const isMain = typeof process !== 'undefined' && process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('/w10.mjs');
if (isMain) {
  const { writeFileSync } = await import('node:fs');
  const { dirname, join } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const dir = dirname(fileURLToPath(import.meta.url));
  const dest = join(dir, '..', '.draft_import_excel.json');
  writeFileSync(dest, JSON.stringify({
    meta: { duAn: 'ELearning', wave: 'import-excel', ngay: '2026-12-30', tong: CASES.length, sheets: SHEETS, xuatExcel: false },
    cases: CASES,
  }, null, 2), 'utf8');
  console.log('Wrote', dest, CASES.length);
  for (const [p, n] of Object.entries(CAN)) console.log(p, n, SHEETS[p]);
}
