// Đợt 6 (phần a) — Web Trung tâm, STT 1-11, 17, 18, 20-22, 24, 25, 30, 42-47. Blueprint: ../blueprint_w6_20261223.md
// Alias tài khoản (Q-EL-01, chưa đủ): BGD_A, PGD_A, CB_A, GV_A, THON_A, XA_A, LDXA_A, SO_A. DAN_* tự đăng ký trong case.
// Trong chuỗi: {T} = QA-AUTOTEST <ID> <RUN_ID> (hậu tố viết ngay sau {T}).

export const SHEETS = {
  TTHS: 'TT - Tổng quan và hồ sơ',
  TTKH: 'TT - Chương trình, kế hoạch',
  TTKQ: 'TT - Học viên và kết quả',
  TTMC: 'TT - Minh chứng, báo cáo',
  TTTI: 'TT - Tự học và tiện ích',
};
export const CASES = [];

const NHANH = { EP: 'Lớp tương đương', ST: 'Chuyển trạng thái', DT: 'Điều kiện và quyền', EG: 'Tình huống lỗi', BVA: 'Giá trị biên', AUTHZ: 'Phân quyền', 'CROSS-A': 'Liên phân hệ', CL: 'Đối chiếu đầu ra' };
const dem = {};
let sheet = '';
let stt = 0;
let tenStt = '';
const S = (p) => { sheet = p; };
const U = (n, t) => { stt = n; tenStt = t; };

function T(pri, tech, cov, ref, name, pre, data, steps, exp, don) {
  dem[sheet] = (dem[sheet] || 0) + 1;
  const id = `${sheet}_${String(dem[sheet]).padStart(2, '0')}`;
  const f = (s) => s.replaceAll('{T}', `QA-AUTOTEST ${id} <RUN_ID>`);
  const all = don
    ? [...steps, `Sau case (chạy dù đạt hay không): ${don}; tìm lại theo «{T}» → không còn bản ghi; không dọn được thì ghi CLEANUP_FAILED kèm tên bản ghi`]
    : steps;
  for (const k of Object.keys(exp)) if (Number(k) > steps.length) throw new Error(`${id}: expected ${k} vượt số bước`);
  CASES.push({
    group: `STT ${stt} ${tenStt} › [${tech}] ${NHANH[tech]}`,
    id,
    ref: `STT ${stt}${ref ? '; ' + ref : ''}${don?.includes('D-31') && !ref.includes('D-31') ? '; D-31' : ''}`,
    caseName: f(name),
    priority: pri,
    technique: tech,
    coverage: cov,
    prerequisites: pre.map((p) => `- ${f(p)}`).join('\n'),
    testData: f([data, don ? 'Tạo mới trong case, tiền tố {T}' : ''].filter(Boolean).join('\n') || 'Không tạo dữ liệu'),
    steps: all.map((s, i) => `${i + 1}. ${f(s)}`).join('\n'),
    expectedResult: Object.entries(exp).map(([n, t]) => `${n}. ${f(t)}`).join('\n'),
  });
}

const BGD = 'Đăng nhập BGD_A trên domain Trung tâm';
const CB = 'Đăng nhập CB_A trên domain Trung tâm';
const LOP = 'BGD_A tạo chương trình → khóa học → lớp «{T}» (D-16; giáo viên GV_A, hình thức Trực tiếp, điểm học «Điểm học tập trung tâm», địa điểm «{T} ĐĐ», D-15), buổi B1 hôm nay: bắt đầu = hiện tại + 10 phút, dài 60 phút (bị chặn trùng lịch D-26 → dời sang khung trống)';
const LOP2 = 'BGD_A tạo chương trình → khóa học → lớp «{T}» (D-16; giáo viên GV_A, điểm học «Điểm học tập trung tâm»), 2 buổi hôm nay không trùng giờ: B1 = hiện tại + 5 đến + 20 phút, B2 = hiện tại + 25 đến + 40 phút';
const PHAN = 'BGD_A phân công CB_A vào lớp «{T}» (không phân công được → Blocked)';
const THON_TRONG = 'Có thôn chưa có điểm học (D-09: 1 thôn = 1 điểm; không còn thôn trống hoặc màn chỉ cho sửa điểm có sẵn → Blocked, không sửa điểm của người khác)';
const DAN = (a, tuoi = 30) => `Tự đăng ký tài khoản ${a} trên portal Trung tâm bằng số điện thoại thử chưa dùng (bypass OTP, D-11), tự tích ô đồng ý xử lý dữ liệu cá nhân (D-33 (Q-EL-73)), họ tên «{T} ${a}», năm sinh cho tuổi ${tuoi}, thôn thuộc xã của Trung tâm`;
const GD = (a) => `BGD_A ghi danh ${a} vào lớp «{T}»`;
const DON_LOP = 'xóa theo thứ tự ảnh/điểm danh/ghi danh → lớp → tài khoản/hồ sơ → khóa học → chương trình do case tạo (lớp đã khóa, tài khoản dân không xóa được thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED — D-31)';

// ══════════ TỔNG QUAN VÀ HỒ SƠ ══════════
S('TTHS');
U(1, 'Tổng quan Trung tâm');
T('P1', 'EP', 'Happy path', '', 'Giám đốc xem tổng quan đủ 4 khối số liệu của Trung tâm', [BGD], '',
  ['Mở «Tổng quan hoạt động»', 'Đối chiếu các khối trên màn'],
  { 1: 'Màn tải được, đúng đơn vị của BGD_A (không có quyền xem thì Blocked, Q-EL-37)', 2: 'Có số lớp đang mở, số lượt người học, kết quả chỉ số Trung tâm học tập số, tiến độ từng thôn/bản/tổ dân phố; khối thiếu số liệu hiện «-» (D-21)' });
T('P1', 'EP', 'Happy path', 'Nhóm người dùng: Ban giám đốc', 'Phó Giám đốc xem được tổng quan Trung tâm', ['Đăng nhập PGD_A trên domain Trung tâm', 'Đã chép tên các khối số liệu ở tổng quan của BGD_A'], '',
  ['Mở «Tổng quan hoạt động»', 'So tên các khối với bản chép'],
  { 1: 'Màn tải được, đúng đơn vị (không có quyền xem thì Blocked, Q-EL-37)', 2: 'Đủ các khối như bản chép của Giám đốc' });
T('P0', 'CROSS-A', 'Cross-module', 'D-02; D-17; D-32 (Q-EL-04)', 'Tổng quan tăng đúng 1 lượt sau khi học viên có mặt', [BGD, 'Không có người khác thao tác trên đơn vị trong lúc chạy (nếu có biến động ngoài case → Blocked)', DAN('DAN_A')], 'Chênh lệch kỳ vọng: lượt +1; số lớp đang mở +1',
  ['Mở tổng quan, chép số lớp đang mở N và số lượt L', LOP + '; công bố lớp; ghi danh DAN_A', 'Tải lại tổng quan', 'Chờ qua giờ bắt đầu B1; GV_A điểm danh DAN_A «Có mặt»', 'BGD_A tải lại tổng quan'],
  { 3: 'Lượt = L (chưa điểm danh); số lớp đang mở = N + 1 (lớp Đã công bố được tính)', 5: 'Lượt = L + 1, không cần khóa lớp (D-17); số lớp đang mở = N + 1 (Đã công bố + Đang học)' }, DON_LOP);
T('P1', 'DT', 'Business rule', 'D-21; D-35 (Q-EL-81)', 'Tổng quan hiện «-» cho chỉ số thiếu dân số, không hiện 0% hay đạt', [BGD, 'Đơn vị chưa nhập dân số 15–60 của năm kết thúc năm học đang xem (năm học 2026–2027 dùng dân số năm 2027); đã nhập rồi thì Blocked, không xóa số liệu có sẵn'], '',
  ['Mở tổng quan, xem ô chỉ số 3'],
  { 1: 'Ô chỉ số 3 hiện «-»; không hiện 0%, không hiện «Đạt» (hiện «Chưa được cấp quyền xem» hoặc không tải được → Blocked, Q-EL-37, không tính Pass)' });
T('P1', 'AUTHZ', 'Permission', 'Đối tượng STT 1; D-33 (Q-EL-45)', 'Cán bộ Trung tâm mở tổng quan bằng menu và URL của Giám đốc', [CB, 'Đã chép URL màn tổng quan từ phiên BGD_A'], '',
  ['CB_A xem menu trái', 'Dán URL tổng quan'],
  { 1: 'Không có mục «Tổng quan hoạt động» (STT 1 chỉ Ban giám đốc)', 2: 'Bị chặn, không hiện số liệu tổng quan, không trắng trang' });

U(2, 'Hồ sơ Trung tâm');
const HS_CU = 'Chép nguyên giá trị hiện tại của hồ sơ Trung tâm trước khi sửa (để trả lại)';
const DON_HS = 'trả lại đúng giá trị đã chép, xóa tệp do case tải lên, mở lại hồ sơ đối chiếu khớp bản chép';
T('P0', 'EP', 'Happy path', 'TT 42 chỉ số 1, 2', 'Lưu thông tin phần mềm và người quản trị của Trung tâm', [BGD, HS_CU], 'Tên phần mềm «{T} PM»; đường dẫn https://qa-autotest.example/pm; người quản trị «{T} QT», chức vụ «Phó Giám đốc», SĐT thử 10 số',
  ['Mở «Hồ sơ Trung tâm»', 'Nhập tên phần mềm, đường dẫn, họ tên, chức vụ, số điện thoại người quản trị theo Test Data', 'Lưu rồi tải lại trang'],
  { 3: 'Cả 5 trường giữ đúng giá trị đã nhập, đủ dấu' }, DON_HS);
T('P1', 'EP', 'Positive', 'TT 42 chỉ số 1', 'Tải quyết định thành lập, quy chế, văn bản chỉ đạo lên hồ sơ và mở lại được', [BGD, HS_CU], '3 tệp PDF thử: «{T} QD.pdf», «{T} QC.pdf», «{T} VB.pdf»',
  ['Đính kèm tệp quyết định thành lập', 'Đính kèm tệp quy chế hoạt động', 'Đính kèm văn bản chỉ đạo, lưu', 'Tải lại trang, mở/tải từng tệp'],
  { 3: 'Lưu được, 3 tệp nằm đúng mục', 4: 'Mỗi tệp tải về đúng tên, nội dung đúng tệp đã đưa lên' }, DON_HS);
T('P1', 'EP', 'Positive', 'TT 42 chỉ số 2', 'Thêm người vào danh sách Ban giám đốc, cán bộ quản lý, giáo viên trong hồ sơ', [BGD, HS_CU], 'Họ tên «{T} BGD» (chức vụ «Phó Giám đốc»), «{T} CBQL», «{T} GV»',
  ['Chép 3 danh sách hiện có', 'Thêm một người vào danh sách Ban giám đốc', 'Thêm một người vào danh sách cán bộ quản lý', 'Thêm một người vào danh sách giáo viên, lưu', 'Tải lại trang, so với bản chép'],
  { 5: 'Mỗi danh sách có đúng thêm 1 người vừa nhập; các dòng cũ còn nguyên (không có danh sách nào thì vế đó Blocked, Spec mismatch)' }, DON_HS);
T('P2', 'EG', 'Validation', '', 'Nhập đường dẫn phần mềm sai định dạng «khong-phai-url»', [BGD, HS_CU], 'Đường dẫn: khong-phai-url; đối chứng: https://qa-autotest.example/pm',
  ['Nhập đường dẫn sai, lưu', 'Tải lại trang', 'Nhập đường dẫn đối chứng, lưu'],
  { 1: '[ASSUMPTION — quy tắc web chung] Không lưu, báo lỗi tại trường đường dẫn (nếu lưu được: ghi nhận, không chấm Failed)', 3: 'Lưu được đường dẫn hợp lệ' }, DON_HS);
T('P2', 'EG', 'Validation', '', 'Số điện thoại người quản trị chứa chữ cái «09abc»', [BGD, HS_CU], 'SĐT: 09abc; đối chứng: SĐT thử 10 số',
  ['Nhập SĐT sai, lưu', 'Tải lại trang', 'Nhập SĐT đối chứng, lưu'],
  { 1: '[ASSUMPTION — quy tắc web chung] Không lưu, báo lỗi tại trường SĐT (nếu lưu được: ghi nhận, không chấm Failed)', 2: '[ASSUMPTION] SĐT là giá trị đã chép trước khi sửa', 3: 'Lưu được' }, DON_HS);
T('P1', 'CROSS-A', 'Cross-module', 'STT 2, 56', 'Người quản trị và đường dẫn phần mềm trong hồ sơ Trung tâm đi vào hồ sơ minh chứng chỉ số 1, 2', [BGD, HS_CU, 'Có XA_A'], 'Người quản trị «{T} QT»; đường dẫn https://qa-autotest.example/pm',
  ['BGD_A cập nhật người quản trị và đường dẫn phần mềm, lưu', 'XA_A lập hồ sơ minh chứng chỉ số 1, 2 của năm hiện tại (STT 56; không lập được → Blocked)', 'XA_A xuất Excel, mở tệp'],
  { 3: 'Tệp có đường dẫn https://qa-autotest.example/pm và người quản trị «{T} QT» (STT 2: dữ liệu hồ sơ làm minh chứng chỉ số 1, 2); không còn giá trị cũ' }, DON_HS + '; XA_A xóa hồ sơ minh chứng nháp do case lập');

U(3, 'Cán bộ, giáo viên, cộng tác viên');
const DON_GV = 'xóa theo thứ tự buổi → lớp → người trong danh sách cán bộ/GV do case tạo';
T('P0', 'EP', 'Happy path', '', 'Thêm giáo viên với lĩnh vực, đơn vị công tác, liên hệ', [BGD], 'Họ tên «{T} GV», lĩnh vực «Kỹ năng số», đơn vị công tác «{T} đơn vị», SĐT thử',
  ['Mở danh sách cán bộ, giáo viên, cộng tác viên (không có màn → Blocked, Spec mismatch)', 'Thêm giáo viên theo Test Data, lưu', 'Tải lại, mở bản ghi'],
  { 3: 'Đúng họ tên, lĩnh vực, đơn vị công tác, liên hệ' }, 'xóa giáo viên do case tạo');
T('P2', 'EP', 'Positive', '', 'Sửa lĩnh vực và đơn vị công tác của cộng tác viên, cán bộ Trung tâm', [BGD, 'Tạo cộng tác viên «{T} CTV» và cán bộ «{T} CB», lĩnh vực «Pháp luật»'], 'Lĩnh vực: Pháp luật → Sức khỏe; đơn vị công tác: «{T} đơn vị mới»',
  ['Mở «{T} CTV», đổi lĩnh vực và đơn vị công tác, lưu', 'Mở «{T} CB», đổi tương tự, lưu', 'Tải lại, mở từng người'],
  { 3: 'Cả hai hiện giá trị mới; mỗi người vẫn đúng 1 dòng (không có loại cán bộ → vế đó Blocked)' }, 'xóa 2 người do case tạo');
T('P1', 'CROSS-A', 'Cross-module', 'STT 3, 13; D-31', 'Lịch dạy và số buổi đã dạy của giáo viên khớp lớp được phân công', [BGD, 'Tạo giáo viên «{T} GV», chương trình và khóa học «{T}»', 'CB_A tạo hồ sơ học viên «{T} HV»'], 'B1 hôm nay (bắt đầu = hiện tại + 10 phút, dài 30 phút), B2 D+7',
  ['BGD_A tạo lớp «{T}» (điểm học «Điểm học tập trung tâm») gán giáo viên «{T} GV», phân công CB_A, thêm B1 và B2', 'BGD_A ghi danh «{T} HV»', 'Mở bản ghi «{T} GV», xem lịch dạy', 'Chờ B1 kết thúc; BGD_A mở lại bản ghi, ghi số buổi đã dạy (chưa điểm danh)', 'CB_A điểm danh «{T} HV» ở B1', 'BGD_A mở lại bản ghi, xem số buổi đã dạy'],
  { 3: 'Lịch dạy có đúng 2 buổi B1, B2', 4: 'Ghi số hiển thị, không chấm', 6: 'Số buổi đã dạy không tính B2 chưa diễn ra (≤ 1); ghi thời điểm số tăng (sau khi B1 kết thúc hay sau điểm danh), không chấm' }, 'xóa điểm danh/ghi danh → lớp → hồ sơ → giáo viên → khóa học → chương trình do case tạo');
T('P2', 'EG', 'Validation', '', 'Không lưu người mới khi bỏ trống họ tên', [BGD], 'Họ tên: trống; đối chứng: «{T} GV»; các trường khác hợp lệ',
  ['Chép tổng số người trong danh sách; mở thêm giáo viên, đọc dấu * của họ tên; bỏ trống họ tên, điền hợp lệ các trường khác, lưu', 'Nhập họ tên đối chứng, lưu'],
  { 1: 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường họ tên, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; tổng số người không đổi; không có * → giữ [ASSUMPTION] Không lưu, báo lỗi tại trường họ tên; tổng số người không đổi', 2: 'Lưu được, tổng tăng đúng 1' }, 'xóa giáo viên do case tạo');

U(4, 'Đơn vị phối hợp');
const DON_DVPH = 'xóa đề xuất → đơn vị phối hợp do case tạo';
T('P1', 'EP', 'Happy path', '', 'Thêm đơn vị phối hợp và thấy trong danh sách', [BGD], 'Tên «{T} Hội khuyến học»',
  ['Mở «Đơn vị phối hợp»', 'Thêm đơn vị theo Test Data, lưu', 'Tải lại, tìm theo tên'],
  { 3: 'Đúng 1 dòng, thông tin đúng như nhập' }, DON_DVPH);
T('P1', 'ST', 'State transition', 'D-32 (Q-EL-119)', 'Tiếp nhận và theo dõi đề xuất mở lớp của đơn vị phối hợp', [BGD, 'Tạo đơn vị «{T} ĐV»'], 'Đề xuất «{T} đề xuất lớp kỹ năng số», tháng sau',
  ['Ban giám đốc nhập hộ đề xuất mở lớp của đơn vị theo Test Data (đơn vị không có tài khoản)', 'Mở danh sách đề xuất, xem trạng thái', 'Chọn tiếp nhận đề xuất, tải lại', 'Mở lớp «{T}» từ đề xuất, mở lại đề xuất'],
  { 2: 'Đề xuất gắn đúng đơn vị «{T} ĐV», trạng thái «Mới»', 3: 'Trạng thái «Tiếp nhận»', 4: 'Trạng thái «Đã mở lớp»' }, 'xóa lớp → khóa học → chương trình do case tạo → ' + DON_DVPH);
T('P2', 'EP', 'Positive', '', 'Sửa thông tin đơn vị phối hợp', [BGD, 'Tạo đơn vị «{T} ĐV»'], 'Đổi tên thành «{T} ĐV sửa»',
  ['Mở đơn vị, sửa tên, lưu', 'Tìm theo tên mới và tên cũ đầy đủ'],
  { 2: 'Chỉ còn 1 dòng mang tên mới' }, DON_DVPH);
T('P2', 'EG', 'Validation', '', 'Không lưu đơn vị phối hợp khi bỏ trống tên', [BGD], 'Tên: trống; đối chứng «{T} ĐV»; các trường khác hợp lệ',
  ['Thêm đơn vị, đọc dấu * của tên; bỏ trống tên, điền hợp lệ các trường khác, lưu', 'Nhập tên đối chứng, lưu'],
  { 1: 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường tên, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION] Không lưu, báo lỗi tại trường tên', 2: 'Lưu được' }, DON_DVPH);

U(5, 'Điểm học tập');
const DON_DH = 'xóa buổi → lớp → điểm học → khóa học → chương trình do case tạo (điểm đã có lịch sử không xóa được thì lưu trữ/ngừng hoạt động)';
T('P0', 'EP', 'Happy path', 'D-09; D-15', 'Thêm điểm học thôn đủ địa chỉ, sức chứa, thiết bị, người phụ trách', [BGD, THON_TRONG], 'Tên «{T} ĐH»; địa chỉ «Nhà văn hóa thôn (thử)»; sức chứa 30; tivi, loa, đường truyền; người phụ trách «{T} PT»',
  ['Mở «Điểm học tập»', 'Thêm điểm cho thôn trống theo Test Data, lưu', 'Tải lại, mở điểm vừa tạo'],
  { 3: 'Đúng tên, địa chỉ, sức chứa 30, 3 thiết bị, người phụ trách' }, DON_DH);
T('P1', 'CROSS-A', 'Cross-module', 'D-09', 'Lịch sử sử dụng điểm học có buổi của lớp vừa xếp', [BGD, 'Chọn một điểm học thôn đang dùng, còn trống D+1 08:00–10:00 (chỉ đọc, không sửa điểm; chưa có điểm nào thì tạo cho thôn trống và xóa sau)', 'Tạo chương trình, khóa học «{T}»'], 'Buổi D+1 08:00–10:00',
  ['Tạo lớp «{T}» tại điểm đã chọn, thêm buổi D+1', 'Mở điểm học, xem lịch sử sử dụng'],
  { 2: 'Có đúng lớp «{T}» với ngày giờ D+1 08:00–10:00' }, 'xóa buổi → lớp → khóa học → chương trình (và điểm học nếu do case tạo)');
T('P1', 'DT', 'Business rule', 'D-33 (Q-EL-120)', 'Thống kê điểm đủ điều kiện lớp kết hợp đổi theo thiết bị', [BGD, THON_TRONG, 'Không có người khác sửa điểm học trong lúc chạy'], 'Điểm «{T} ĐH»: ban đầu không thiết bị; sau đó tivi + loa (thiếu đường truyền); sau đó đủ tivi, loa, đường truyền',
  ['Chép số điểm đủ điều kiện kết hợp N (không có số thống kê → Blocked, Spec mismatch)', 'Thêm «{T} ĐH» không có thiết bị, xem lại số', 'Cập nhật tivi và loa, chưa có đường truyền, xem lại số', 'Bổ sung đường truyền, xem lại số'],
  { 2: 'Số vẫn là N', 3: 'Số vẫn là N', 4: 'Số = N + 1' }, DON_DH);
T('P1', 'ST', 'State transition', 'MVP-14; D-09', 'Điểm ngừng hoạt động không còn chọn được khi tạo lớp mới', [BGD, THON_TRONG, 'Tạo điểm «{T} A» cho thôn trống; tạo lớp «{T} cũ» (chương trình, khóa học «{T}») tại điểm A', 'Đối chứng: «Điểm học tập trung tâm» đang dùng'], '',
  ['Chuyển điểm A sang ngừng hoạt động/lưu trữ', 'Mở tạo lớp, mở danh sách điểm học', 'Mở lớp «{T} cũ»'],
  { 2: 'Có «Điểm học tập trung tâm», không có «{T} A»', 3: 'Lớp cũ vẫn hiện điểm «{T} A»' }, DON_DH);
T('P2', 'EG', 'Validation', '', 'Sức chứa âm -1', [BGD, THON_TRONG], 'Sức chứa: -1; đối chứng 1; ghi nhận thêm 0',
  ['Thêm điểm «{T} ĐH» với sức chứa -1, lưu', 'Đổi sức chứa 0, lưu', 'Đổi sức chứa 1, lưu'],
  { 1: '[ASSUMPTION — quy tắc web chung] Không lưu, báo lỗi tại sức chứa', 2: 'Ghi nhận lưu được hay không (spec không nói), không chấm', 3: 'Lưu được' }, DON_DH);

U(6, 'Kinh phí hoạt động');
const DON_KP = 'xóa khoản thu/chi, nguồn kinh phí và chứng từ → lớp → khóa học → chương trình do case tạo';
T('P1', 'EP', 'Happy path', '', 'Ghi nguồn kinh phí và khoản chi của lớp kèm chứng từ', [BGD, 'Tạo lớp «{T}»'], 'Nguồn ngân sách 1000000; chi 300000 cho lớp «{T}»; chứng từ «{T}.pdf»',
  ['Mở «Kinh phí hoạt động»', 'Thêm nguồn ngân sách 1000000 ghi chú «{T}»', 'Thêm khoản chi 300000 cho lớp «{T}», đính kèm chứng từ, lưu', 'Tải lại, mở khoản chi và tải chứng từ'],
  { 4: 'Đủ 2 bản ghi đúng số tiền, đúng lớp; chứng từ tải về đúng tệp' }, DON_KP);
T('P0', 'DT', 'Business rule', '', 'Tổng thu, chi theo kỳ tăng đúng sau 3 nguồn và 2 khoản chi', [BGD, 'Tạo lớp «{T}»', 'Không có người khác nhập kinh phí trong lúc chạy'], 'Thu: ngân sách 1000000, xã hội hóa 500000, tài trợ 200000; chi: 300000, 150000; ngày D',
  ['Mở tổng hợp kỳ chứa ngày D, ghi tổng thu T0 và chi C0', 'Nhập 3 nguồn thu và 2 khoản chi theo Test Data', 'Mở lại tổng hợp cùng kỳ'],
  { 3: 'Tổng thu = T0 + 1700000; tổng chi = C0 + 450000' }, DON_KP);
T('P2', 'EP', 'Positive', '', 'Khoản chi ngoài kỳ đang xem không cộng vào tổng kỳ', [BGD, 'Tạo lớp «{T}»'], 'Khoản chi 100000 đề ngày thuộc quý trước; đối chứng 100000 ngày D',
  ['Ghi tổng chi quý hiện tại C0', 'Nhập khoản chi đề ngày quý trước (không cho lùi ngày → Blocked)', 'Nhập khoản chi ngày D', 'Xem tổng quý hiện tại và quý trước'],
  { 4: 'Quý hiện tại = C0 + 100000; khoản đề ngày cũ nằm ở quý trước' }, DON_KP);
T('P2', 'EG', 'Validation', '', 'Số tiền chi âm -1', [BGD, 'Tạo lớp «{T}»'], 'Số tiền: -1; đối chứng 1',
  ['Thêm khoản chi -1, lưu', 'Đổi thành 1, lưu'],
  { 1: '[ASSUMPTION — quy tắc web chung] Không lưu, báo lỗi tại số tiền', 2: 'Lưu được' }, DON_KP);

// ══════════ CHƯƠNG TRÌNH VÀ KẾ HOẠCH ══════════
S('TTKH');
U(7, 'Chương trình, chủ đề');
T('P0', 'EP', 'Happy path', 'D-16', 'Tạo chương trình, chủ đề theo lĩnh vực và chọn được khi tạo lớp', [BGD], 'Chương trình «{T} CT», chủ đề «{T} CĐ», lĩnh vực «Kỹ năng số», khóa học «{T} KH»',
  ['Mở «Chương trình, chủ đề»', 'Thêm chương trình và chủ đề theo Test Data, lưu', 'Tạo khóa học «{T} KH» thuộc chương trình, rồi tạo lớp «{T}» chọn chương trình, chủ đề, khóa học này', 'Mở lại lớp'],
  { 2: 'Xuất hiện trong danh mục đúng lĩnh vực', 4: 'Lớp giữ đúng chương trình, chủ đề, khóa học' }, 'xóa lớp → khóa học → chủ đề → chương trình do case tạo');
T('P0', 'CROSS-A', 'Cross-module', 'D-02; D-17', 'Thống kê lượt theo chương trình tăng khi có mặt, không cần cờ «Tính vào chỉ số»', [BGD, DAN('DAN_A')], 'Chương trình mới, không bật bất kỳ cờ tính chỉ số nào',
  [LOP + '; chương trình của lớp không bật «Tính vào chỉ số» nếu có ô này', 'Ghi danh DAN_A', 'Chờ qua giờ bắt đầu; GV_A điểm danh DAN_A «Có mặt»', 'BGD_A mở thống kê lượt theo chương trình'],
  { 4: 'Chương trình «{T}» có đúng 1 lượt (D-17: không phân loại chương trình; nếu 0 → Failed)' }, DON_LOP);
T('P2', 'ST', 'State transition', '', 'Chương trình đã lưu trữ không còn chọn được cho lớp mới', [BGD, 'Tạo chương trình «{T} A» (đã gắn lớp «{T} cũ») và «{T} B»'], '',
  ['Lưu trữ chương trình A', 'Mở tạo lớp, mở danh sách chương trình', 'Mở lớp «{T} cũ»'],
  { 2: '[ASSUMPTION] Có B, không có A', 3: 'Lớp cũ vẫn hiện chương trình A' }, 'xóa lớp → chương trình do case tạo');
T('P2', 'EG', 'Validation', '', 'Không lưu chương trình khi bỏ trống tên', [BGD], 'Tên: trống; đối chứng «{T}»; các trường khác hợp lệ',
  ['Thêm chương trình, đọc dấu * của tên; bỏ trống tên, điền hợp lệ các trường khác, lưu', 'Nhập tên đối chứng, lưu'],
  { 1: 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường tên, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION] Không lưu, báo lỗi tại tên', 2: 'Lưu được' }, 'xóa chương trình do case tạo');

U(8, 'Chương trình, kế hoạch mẫu của tỉnh');
const MAU = 'SO_A (domain Sở) ban hành chuyên đề «{T} CĐ», kế hoạch mở lớp mẫu «{T} KHM», mẫu lớp «{T} ML» (không ban hành được → Blocked)';
const DON_MAU = 'xóa lớp, kế hoạch do case tạo (BGD_A) → thu hồi/xóa mẫu (SO_A)';
T('P1', 'CROSS-A', 'Happy path', 'STT 71', 'Lập kế hoạch từ kế hoạch mẫu Sở ban hành', [MAU, BGD], 'Kế hoạch mẫu «{T} KHM» có chuyên đề «{T} CĐ»',
  ['Mở lập kế hoạch, chọn dùng kế hoạch mẫu', 'Chọn «{T} KHM», lưu nháp', 'Mở lại kế hoạch'],
  { 3: 'Kế hoạch có đúng chuyên đề «{T} CĐ» của mẫu' }, DON_MAU);
T('P1', 'CROSS-A', 'Cross-module', 'STT 71', 'Mở lớp từ mẫu lớp học của Sở', [MAU, BGD, 'Đã chép từng trường của mẫu lớp «{T} ML»'], '',
  ['Mở tạo lớp, chọn mẫu «{T} ML»', 'Bổ sung khóa học, giáo viên, điểm học, thời gian còn trống, lưu lớp «{T}»', 'Mở lại lớp, so với bản chép'],
  { 3: 'Các trường mẫu có sẵn khớp bản chép; phần bổ sung đúng như nhập' }, DON_MAU);
T('P2', 'DT', 'Business rule', 'STT 8, 71', 'Sửa lớp tạo từ mẫu không làm đổi mẫu của Sở', [MAU, 'Đã chép nội dung mẫu lớp «{T} ML»', BGD, 'Đã tạo lớp «{T}» từ mẫu «{T} ML»'], '',
  ['BGD_A đổi tên/nội dung của lớp «{T}», lưu', 'SO_A mở lại mẫu «{T} ML», so với bản chép'],
  { 2: '[ASSUMPTION] Mẫu giữ nguyên nội dung ban đầu' }, DON_MAU);

U(9, 'Kế hoạch năm, quý');
const KH = 'Kế hoạch «{T} KH» quý sau gồm 1 dòng: chuyên đề, thời gian, điểm học «Điểm học tập trung tâm», giáo viên «{T} GV», đơn vị phối hợp «{T} ĐV», kinh phí 500000';
const KH_DUNG = 'BGD_A tạo giáo viên «{T} GV» và đơn vị phối hợp «{T} ĐV»';
const DUYET = 'lãnh đạo UBND xã (LDXA_A)';
const DON_KH = 'xóa/hủy kế hoạch và dữ liệu phụ do case tạo (kế hoạch đã trình/duyệt không xóa được → CLEANUP_FAILED)';
T('P0', 'EP', 'Happy path', 'STT 9, 49; D-33 (Q-EL-121)', 'Lập kế hoạch quý đủ thông tin và trình duyệt', [BGD, KH_DUNG], KH,
  ['Mở «Kế hoạch hoạt động», tạo kế hoạch quý theo Test Data, lưu', 'Trình duyệt', 'Đăng nhập ' + DUYET + ', mở danh sách kế hoạch chờ duyệt'],
  { 1: 'Lưu được, đúng 6 thông tin của dòng kế hoạch', 2: 'Trạng thái «Chờ duyệt»', 3: 'Thấy «{T} KH» với đúng nội dung' }, DON_KH);
T('P1', 'EP', 'Positive', '', 'Lập kế hoạch năm và mở lại được', [BGD], 'Kế hoạch năm sau «{T} KH năm», 2 dòng chuyên đề ở 2 quý khác nhau',
  ['Tạo kế hoạch năm theo Test Data, lưu', 'Tải lại, mở kế hoạch'],
  { 2: 'Đủ 2 dòng đúng quý, loại kế hoạch là năm' }, DON_KH);
T('P0', 'ST', 'State transition', 'STT 49; D-33 (Q-EL-121)', 'Kế hoạch bị yêu cầu điều chỉnh: sửa, trình lại, được duyệt', [BGD, KH_DUNG, 'Đã lập và trình ' + KH], 'Ý kiến: «{T} giảm kinh phí»; kinh phí mới 400000',
  [DUYET + ' chọn yêu cầu điều chỉnh kèm ý kiến', 'BGD_A mở kế hoạch', 'BGD_A sửa kinh phí 400000, trình lại', 'LDXA_A duyệt', 'BGD_A tải lại kế hoạch'],
  { 2: 'Thấy đúng ý kiến điều chỉnh, sửa được', 5: 'Trạng thái đã duyệt; kinh phí 400000' }, DON_KH);
T('P1', 'DT', 'Business rule', 'D-33 (Q-EL-121)', 'Sửa kế hoạch đã được duyệt thì về «Chờ duyệt» và trình lại', [BGD, KH_DUNG, 'Đã lập và trình ' + KH, 'Đã được duyệt bởi ' + DUYET], 'Kinh phí mới 400000',
  ['BGD_A mở kế hoạch đã duyệt, sửa kinh phí 400000, lưu (cần trình lại bằng nút riêng thì trình)', 'Tải lại, xem trạng thái', 'LDXA_A mở danh sách kế hoạch chờ duyệt'],
  { 1: 'Sửa và lưu được', 2: 'Trạng thái «Chờ duyệt», không còn là đã duyệt', 3: 'Thấy «{T} KH» với kinh phí 400000' }, DON_KH);
T('P1', 'CROSS-A', 'Cross-module', 'STT 9; D-33 (Q-EL-136)', 'Theo dõi kết quả thực hiện ghi nhận lớp đã mở theo kế hoạch', [BGD, KH_DUNG, 'Đã lập và trình ' + KH + '; đã được duyệt bởi ' + DUYET, DAN('DAN_A')], '',
  ['Mở theo dõi thực hiện kế hoạch, chép số lớp đã tổ chức và số lượt của dòng', LOP + '; khi tạo lớp chọn đúng dòng kế hoạch; ghi danh DAN_A', 'Chờ qua giờ bắt đầu; GV_A điểm danh DAN_A «Có mặt»', 'Mở lại theo dõi thực hiện'],
  { 1: 'Dòng chưa có lớp thực hiện, 0 lượt', 2: 'Có ô gắn lớp vào dòng kế hoạch, lưu được (không có → Failed)', 4: 'Dòng có 1 lớp đã tổ chức, 1 lượt; tỉ lệ (nếu hiển thị) = thực hiện / kế hoạch' }, DON_LOP + '; ' + DON_KH);
T('P1', 'AUTHZ', 'Permission', 'STT 9, 49; D-33 (Q-EL-121)', 'Giám đốc Trung tâm không tự duyệt được kế hoạch của mình', [BGD, KH_DUNG, 'Đã lập và trình ' + KH], '',
  ['BGD_A mở kế hoạch đã trình, tìm thao tác duyệt', 'Đăng nhập ' + DUYET + ', mở cùng kế hoạch'],
  { 1: 'Không có thao tác duyệt', 2: 'Có thao tác duyệt / yêu cầu điều chỉnh (đối chứng)' }, DON_KH);

U(10, 'Chỉ tiêu lượt theo thôn');
const CT = 'Chọn thôn UBND xã chưa giao chỉ tiêu và chưa có chỉ tiêu trong năm học hiện tại (thôn đã có chỉ tiêu do Trung tâm giao: chép giá trị cũ); không còn thôn như vậy thì Blocked';
const DON_CT = 'xóa chỉ tiêu case tạo hoặc trả lại đúng giá trị đã chép; xóa dữ liệu lớp do case tạo';
T('P0', 'EP', 'Happy path', 'D-18', 'Giao chỉ tiêu lượt cho một thôn trong năm học', [BGD, CT], 'Thôn thử X; chỉ tiêu 20',
  ['Mở «Chỉ tiêu theo thôn», chọn năm học hiện tại', 'Nhập chỉ tiêu 20 cho thôn X, lưu', 'Tải lại trang'],
  { 1: 'Danh sách thôn kèm dân số trong độ tuổi (thiếu thì «-»); không xem được → Blocked, Q-EL-37', 3: 'Thôn X: chỉ tiêu 20' }, DON_CT);
T('P1', 'CROSS-A', 'Cross-module', 'D-02; D-18', 'Kết quả thôn tăng 1 lượt khi học viên của thôn có mặt', [BGD, CT, DAN('DAN_A') + ', chọn thôn X', 'Không có người khác điểm danh trên đơn vị trong lúc chạy'], '',
  ['Chép chỉ tiêu, số đã đạt K của thôn X (chưa có chỉ tiêu thì giao 20) và số đã đạt của một thôn Y', LOP + '; ghi danh DAN_A', 'Chờ qua giờ bắt đầu; GV_A điểm danh DAN_A «Có mặt»', 'BGD_A tải lại chỉ tiêu theo thôn'],
  { 4: 'Thôn X đã đạt = K + 1; thôn Y không đổi' }, DON_CT + '; ' + DON_LOP);
T('P2', 'EG', 'Validation', '', 'Chỉ tiêu âm -1', [BGD, CT], '-1; đối chứng 20; ghi nhận thêm 0',
  ['Nhập -1, lưu', 'Nhập 20, lưu', 'Nhập 0, lưu'],
  { 1: '[ASSUMPTION — quy tắc web chung] Không lưu, báo lỗi tại chỉ tiêu', 2: 'Lưu được', 3: 'Ghi nhận lưu được hay không, không chấm' }, DON_CT);
T('P0', 'DT', 'Business rule', 'STT 10, 50; D-32 (Q-EL-122)', 'Chỉ tiêu UBND xã giao là bản hiệu lực, Trung tâm không ghi đè', [BGD, CT, 'BGD_A đã giao thôn X chỉ tiêu 20'], 'XA_A giao 30; BGD_A thử đổi 25',
  ['XA_A giao thôn X = 30 cùng năm học', 'BGD_A tải lại chỉ tiêu theo thôn', 'BGD_A thử sửa chỉ tiêu thôn X thành 25, lưu', 'Tải lại'],
  { 2: 'Thôn X: chỉ tiêu hiệu lực 30', 3: 'Không có thao tác sửa hoặc bị chặn', 4: 'Chỉ tiêu thôn X vẫn 30' }, DON_CT + ' (trả cả bản do XA_A giao)');

U(11, 'Mời giảng viên cấp tỉnh');
const GVT = 'SO_A tạo giảng viên dùng chung «{T} GVT» lĩnh vực «Kỹ năng số», có 1 lịch giảng D+10 08:00–10:00';
const DON_GVT = 'hủy đề nghị mời giảng → xóa lớp → xóa giảng viên dùng chung do case tạo (SO_A)';
T('P1', 'EP', 'Happy path', 'STT 72', 'Xem danh sách và lịch giảng của giảng viên cấp tỉnh theo lĩnh vực', [GVT, BGD], 'Lọc lĩnh vực Kỹ năng số; đối chứng lĩnh vực khác',
  ['Mở mời giảng viên cấp tỉnh (không có màn → Blocked, Spec mismatch)', 'Lọc «Kỹ năng số», mở «{T} GVT»', 'Lọc lĩnh vực khác'],
  { 2: 'Thấy «{T} GVT» và lịch D+10 08:00–10:00', 3: 'Không thấy «{T} GVT»' }, DON_GVT);
T('P1', 'CROSS-A', 'Cross-module', 'STT 72', 'Gửi đề nghị mời giảng cho lớp, Sở nhận được', [GVT, BGD, 'Lớp «{T}» có buổi D+15'], '',
  ['Chọn «{T} GVT», gửi đề nghị mời giảng cho lớp «{T}»', 'Mở danh sách đề nghị đã gửi', 'SO_A mở đề nghị mời giảng tiếp nhận'],
  { 2: 'Có đề nghị đúng giảng viên, đúng lớp', 3: 'Sở thấy đề nghị của đúng Trung tâm, lớp «{T}»' }, DON_GVT);
T('P1', 'EG', 'Business rule', 'D-26; D-33 (Q-EL-123)', 'Giảng viên trùng lịch: cảnh báo lúc gửi, chặn lúc Sở chấp nhận', [GVT, BGD, 'Lớp «{T}» có buổi D+10 08:00–10:00 (trùng lịch giảng của «{T} GVT»)'], '',
  ['Gửi đề nghị mời giảng cho buổi trùng giờ', 'SO_A mở đề nghị, chọn chấp nhận', 'BGD_A mở lại đề nghị'],
  { 1: 'Có cảnh báo trùng lịch, vẫn gửi được', 2: 'Bị chặn, không chấp nhận được', 3: 'Đề nghị không ở trạng thái được chấp nhận' }, DON_GVT);

U(10, 'Chỉ tiêu lượt theo thôn');
T('P2', 'EG', 'Validation', '', 'Chỉ tiêu số lẻ 1,5', [BGD, CT], '1,5; đối chứng 2',
  ['Nhập 1,5, lưu', 'Tải lại trang', 'Nhập 2, lưu'],
  { 1: '[ASSUMPTION — lượt là số nguyên] Không lưu, báo lỗi tại chỉ tiêu (nếu lưu được: chép giá trị hiển thị, không chấm Failed)', 3: 'Lưu được' }, DON_CT);

// ══════════ HỌC VIÊN VÀ KẾT QUẢ ══════════
S('TTKQ');
U(17, 'Khảo sát nhu cầu học tập');
const KS = 'BGD_A tạo và mở đợt khảo sát «{T} KS», câu hỏi chọn lĩnh vực';
const DON_KS = 'xóa câu trả lời → đợt khảo sát → tài khoản, hồ sơ nhập hộ do case tạo (tài khoản dân không xóa được thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED — D-31)';
T('P0', 'EP', 'Happy path', 'STT 17', 'Tạo đợt khảo sát và mở cho người dân', [BGD], '«{T} KS», thời gian D đến D+7, lĩnh vực Kỹ năng số / Pháp luật',
  ['Mở «Khảo sát nhu cầu», tạo đợt theo Test Data', 'Mở/phát hành đợt', 'Đăng nhập tài khoản dân tự đăng ký «{T} DAN», mở khảo sát'],
  { 2: 'Đợt ở trạng thái đang thu (chép nhãn)', 3: 'Thấy «{T} KS» và trả lời được' }, DON_KS);
T('P0', 'CROSS-A', 'Cross-module', 'STT 79, 92', 'Tổng hợp theo thôn, lĩnh vực gồm cả dân tự trả lời và thôn nhập hộ', [KS, DAN('DAN_A') + ', thôn của THON_A', 'THON_A phụ trách cùng thôn'], 'DAN_A chọn Kỹ năng số; THON_A nhập hộ «{T} người B» chọn Pháp luật',
  ['DAN_A trả lời khảo sát trên điện thoại/trình duyệt', 'THON_A nhập hộ ý kiến cho người B', 'BGD_A mở tổng hợp đợt, xem theo thôn', 'Xem theo lĩnh vực'],
  { 3: 'Thôn đó có 2 ý kiến', 4: 'Kỹ năng số 1, Pháp luật 1' }, DON_KS);
T('P2', 'EG', 'Negative', 'D-31', 'Một người trả lời hai lần cùng đợt', [KS, DAN('DAN_A')], '',
  ['DAN_A gửi trả lời lần 1', 'DAN_A mở lại, gửi lần 2 với lĩnh vực khác (bị chặn thì chép thông báo)', 'BGD_A xem tổng hợp', 'Mở danh sách phiếu hệ thống đang lưu của đợt, đếm và đối chiếu với tổng hợp'],
  { 3: 'Ghi nhận số ý kiến của DAN_A (1 hay 2) và lĩnh vực được tính, không chấm; không lỗi máy chủ', 4: 'Số liệu tổng hợp khớp số phiếu hệ thống đang lưu' }, DON_KS);
T('P1', 'EG', 'Validation', '', 'Không tạo đợt khảo sát khi ngày kết thúc trước ngày bắt đầu', [BGD], 'Bắt đầu D+5, kết thúc D+4; đối chứng kết thúc D+6',
  ['Tạo đợt «{T}» với ngày kết thúc trước ngày bắt đầu, lưu', 'Sửa kết thúc D+6, lưu'],
  { 1: '[ASSUMPTION — quy tắc web chung] Không lưu, báo lỗi tại ngày (không có trường ngày → Blocked)', 2: 'Lưu được' }, DON_KS);

U(18, 'Dữ liệu cá nhân học viên');
const DON_DL = 'đóng yêu cầu; xóa hồ sơ/tài khoản do case tạo (không xóa được thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED — D-31)';
T('P0', 'CROSS-A', 'Happy path', 'STT 89', 'Tiếp nhận và xử lý yêu cầu chỉnh sửa thông tin của học viên', [BGD, DAN('DAN_A')], 'DAN_A yêu cầu đổi họ tên thành «{T} DAN_A sửa»',
  ['DAN_A gửi yêu cầu chỉnh sửa', 'BGD_A mở «Dữ liệu cá nhân», mở yêu cầu', 'BGD_A xử lý: chấp nhận, cập nhật họ tên', 'DAN_A xem kết quả yêu cầu và hồ sơ'],
  { 2: 'Yêu cầu đúng người, đúng loại, đúng nội dung', 4: 'Yêu cầu đã xử lý; họ tên là «{T} DAN_A sửa»' }, DON_DL);
T('P1', 'EP', 'Positive', 'STT 89', 'Xử lý yêu cầu xem thông tin cá nhân', [BGD, DAN('DAN_A'), DAN('DAN_B') + ' (dữ liệu khác để đối chứng không lẫn)'], '',
  ['DAN_A gửi yêu cầu xem thông tin', 'BGD_A xử lý và trả kết quả', 'DAN_A xem kết quả'],
  { 3: 'Đúng họ tên, SĐT, năm sinh của DAN_A; không có thông tin nào của DAN_B' }, DON_DL);
T('P0', 'ST', 'State transition', 'STT 18; D-33 (Q-EL-74)', 'Xử lý yêu cầu xóa thông tin của học viên đã có lượt học', [BGD, DAN('DAN_A'), LOP + '; ghi danh DAN_A; GV_A điểm danh «Có mặt» sau giờ bắt đầu'], '',
  ['Chép số lượt của chương trình «{T}»', 'DAN_A gửi yêu cầu xóa', 'BGD_A duyệt và thực hiện xóa', 'BGD_A tìm DAN_A trong hồ sơ học viên theo họ tên, số điện thoại', 'Xem lại số lượt của chương trình và phiếu điểm danh lớp «{T}»', 'DAN_A đăng nhập lại'],
  { 1: 'Số lượt = 1', 4: 'Không tìm thấy theo họ tên, số điện thoại (đã khử nhận dạng)', 5: 'Số lượt vẫn = 1; phiếu vẫn còn dòng Có mặt ở dạng ẩn danh', 6: 'Không đăng nhập được (tài khoản bị khóa)' }, DON_LOP);
T('P1', 'EP', 'Positive', 'STT 18; D-33 (Q-EL-73)', 'Tra cứu được ghi nhận đồng ý xử lý dữ liệu của học viên', [BGD, DAN('DAN_A') + ', ghi giờ đăng ký'], '',
  ['BGD_A mở «Dữ liệu cá nhân», tra cứu đồng ý theo tên DAN_A'],
  { 1: 'Có bản ghi đồng ý của đúng DAN_A kèm thời điểm khớp giờ đăng ký' }, DON_DL);
T('P1', 'EG', 'Negative', 'STT 18', 'Từ chối yêu cầu chỉnh sửa thì hồ sơ giữ nguyên', [BGD, DAN('DAN_A'), 'DAN_A đã gửi yêu cầu đổi họ tên'], 'Lý do: «{T} thiếu căn cứ»',
  ['BGD_A từ chối yêu cầu, nhập lý do (không có thao tác từ chối → Blocked)', 'DAN_A xem kết quả', 'BGD_A mở hồ sơ DAN_A'],
  { 2: 'Yêu cầu bị từ chối (lý do: ghi nhận có hiện không)', 3: 'Họ tên không đổi' }, DON_DL);

U(20, 'Hình ảnh minh chứng buổi học');
const DON_ANH = 'xóa ảnh do case tải → ' + DON_LOP;
T('P0', 'EP', 'Happy path', 'STT 20', 'Cán bộ tải ảnh lớp học và bản chụp danh sách ký tên, gắn đúng buổi', [LOP, PHAN, CB], '2 ảnh JPG thử không có người thật: lớp học, danh sách ký',
  ['Chờ qua giờ bắt đầu; mở buổi B1', 'Tải ảnh lớp học và ảnh danh sách ký, ghi giờ tải', 'Tải lại trang'],
  { 3: 'Đủ 2 ảnh thuộc đúng buổi B1 của lớp «{T}», có thời gian khớp giờ tải' }, DON_ANH);
T('P1', 'EP', 'Positive', 'STT 20', 'Ảnh chụp từ camera trình duyệt có gắn vị trí', [LOP, PHAN, CB, 'Thiết bị có camera, cho phép quyền vị trí'], '',
  ['Chờ qua giờ bắt đầu; mở buổi B1, chụp ảnh bằng camera (không có nút chụp → Blocked)', 'Mở chi tiết ảnh'],
  { 2: 'Ảnh có thời gian, vị trí và đúng buổi B1' }, DON_ANH);
T('P2', 'EG', 'Error handling', 'STT 20; D-31', 'Tải ảnh khi trình duyệt từ chối quyền vị trí', [LOP, PHAN, CB, 'Chặn quyền vị trí của trang'], 'Ảnh JPG không có toạ độ EXIF',
  ['Chờ qua giờ bắt đầu; tải ảnh lên buổi B1', 'Tải lại trang'],
  { 1: 'Không trắng trang, không lỗi máy chủ; cho tải hay chặn: ghi nhận, chép thông báo, không chấm', 2: '[ASSUMPTION] Nếu cho tải: ảnh hiện với vị trí trống, không điền vị trí giả' }, DON_ANH);
T('P2', 'EG', 'Validation', 'STT 20', 'Chọn tệp văn bản .txt làm ảnh minh chứng', [LOP, PHAN, CB], '«{T}.txt»; đối chứng ảnh JPG',
  ['Chờ qua giờ bắt đầu; chọn tệp .txt tải lên buổi B1', 'Chọn ảnh JPG tải lên'],
  { 1: '[ASSUMPTION] Bị từ chối, không có tệp trong minh chứng', 2: 'Tải được' }, DON_ANH);
T('P1', 'CROSS-A', 'Cross-module', 'STT 23', 'Giám đốc thấy ảnh minh chứng khi rà soát khóa lớp', [LOP, PHAN, 'Sau giờ bắt đầu B1, CB_A tải 2 ảnh vào buổi B1'], '',
  ['GV_A kết thúc lớp', 'BGD_A mở rà soát khóa số liệu lớp «{T}»'],
  { 2: 'Thấy đúng 2 ảnh của buổi B1' }, DON_ANH);

U(21, 'Kiểm tra cuối khóa, kết quả học tập');
const KT = 'Điều kiện hoàn thành do case đặt: dự ≥ 2/2 buổi và đạt bài kiểm tra 2 câu (đúng cả 2)';
const DON_KT = 'xóa kết quả, bài kiểm tra → ' + DON_LOP;
T('P0', 'EP', 'Happy path', 'STT 21', 'Giám đốc tạo bài kiểm tra, đặt điều kiện hoàn thành', [BGD, LOP2], KT,
  ['Mở lớp «{T}», tạo bài kiểm tra 2 câu có đáp án', 'Đặt điều kiện theo Test Data, lưu', 'Mở lại lớp'],
  { 3: 'Bài kiểm tra 2 câu và điều kiện giữ đúng' }, DON_KT);
T('P0', 'EP', 'Happy path', 'STT 21', 'Cán bộ Trung tâm tạo bài kiểm tra và ghi nhận kết quả đầu ra', [LOP2, PHAN, DAN('DAN_A'), GD('DAN_A'), CB], KT,
  ['CB_A tạo bài kiểm tra và đặt điều kiện', 'GV_A điểm danh DAN_A «Có mặt» cả 2 buổi sau giờ bắt đầu từng buổi', 'DAN_A làm bài, trả lời đúng 2 câu (hoặc CB_A nhập kết quả)', 'CB_A mở kết quả đầu ra'],
  { 4: 'DAN_A: hoàn thành; tổng hợp lớp 1/1' }, DON_KT);
T('P0', 'DT', 'Combination', 'STT 21; D-33 (Q-EL-114)', 'Bảng điều kiện: đủ buổi/thiếu buổi × đạt/không đạt kiểm tra', [BGD, LOP2, DAN('DAN_A'), DAN('DAN_B'), DAN('DAN_C'), DAN('DAN_D'), 'Ghi danh cả 4; đã tạo bài kiểm tra và đặt điều kiện theo Test Data'], KT + '\nA: 2 buổi, đúng 2; B: 1 buổi, đúng 2; C: 2 buổi, đúng 0; D: 1 buổi, đúng 0',
  ['Điểm danh theo Test Data sau giờ bắt đầu từng buổi', 'Sau giờ bắt đầu B2 (bài mở từ buổi cuối), A, B, C, D làm bài theo Test Data', 'BGD_A mở kết quả lớp'],
  { 3: 'Kiểm tra: A, B «Đạt»; C, D «Chưa đạt». A hoàn thành; B, C, D không; tổng hợp lớp 1/4' }, DON_KT);
T('P1', 'DT', 'Business rule', 'D-19; D-32 (Q-EL-126)', 'Buổi «Đi muộn» và «Về sớm» trong điều kiện số buổi tham dự', [BGD, LOP2, DAN('DAN_A'), GD('DAN_A'), 'Điều kiện: chỉ yêu cầu dự ≥ 2 buổi (bắt buộc có bài kiểm tra thì tạo bài và cho DAN_A làm đạt)'], 'B1 Đi muộn; B2 Về sớm',
  ['Điểm danh theo Test Data sau giờ bắt đầu từng buổi', 'Xem kết quả DAN_A', 'Xem số lượt của chương trình «{T}»'],
  { 2: 'DAN_A hoàn thành (đi muộn, về sớm đều tính là buổi tham dự)', 3: 'Số lượt = 1 (D-19: muộn, sớm vẫn tính lượt)' }, DON_KT);
T('P1', 'CROSS-A', 'Cross-module', 'STT 99', 'Người dân thấy đúng kết quả hoàn thành của mình', [LOP2, DAN('DAN_A'), GD('DAN_A'), 'BGD_A tạo bài kiểm tra 2 câu, đặt điều kiện dự 2/2 buổi và đúng cả 2', 'GV_A điểm danh DAN_A «Có mặt» 2 buổi; DAN_A làm đúng 2 câu'], '',
  ['DAN_A mở kết quả học tập'],
  { 1: 'Lớp «{T}» ghi hoàn thành' }, DON_KT);

U(22, 'Giấy chứng nhận điện tử');
const DU_DK = 'Ghi danh DAN_A, DAN_B, DAN_C; lớp đặt điều kiện dự ≥1 buổi; sau giờ bắt đầu GV_A điểm danh DAN_A, DAN_B «Có mặt», DAN_C «Vắng»; GV_A kết thúc lớp (màn cấp giấy đòi lớp đã khóa thì BGD_A khóa)';
const BA_DAN = [LOP, DAN('DAN_A'), DAN('DAN_B'), DAN('DAN_C'), DU_DK];
const DON_GCN = 'thu hồi/xóa giấy chứng nhận → ' + DON_LOP;
T('P0', 'EP', 'Happy path', 'STT 22', 'Cấp giấy chứng nhận cho học viên đủ điều kiện', [BGD, ...BA_DAN], '',
  ['Mở «Giấy chứng nhận», chọn lớp «{T}»', 'Cấp cho DAN_A', 'Mở giấy vừa cấp'],
  { 3: 'Đúng họ tên DAN_A, tên lớp «{T}», có mã QR' }, DON_GCN);
T('P0', 'DT', 'Negative', 'STT 22', 'Không cấp được cho học viên không đủ điều kiện', [BGD, ...BA_DAN], '',
  ['Mở cấp giấy chứng nhận lớp «{T}»', 'Chọn tất cả, cấp', 'Xem danh sách đã cấp'],
  { 3: 'Có DAN_A, DAN_B (đối chứng); không có DAN_C' }, DON_GCN);
T('P1', 'CL', 'Output conformance', 'STT 22', 'In hàng loạt giấy chứng nhận của cả lớp', [BGD, ...BA_DAN, 'Đã cấp cho DAN_A, DAN_B'], '',
  ['Chọn 2 giấy, in hàng loạt / xuất PDF', 'Mở tệp'],
  { 2: 'Đúng 2 giấy, mỗi người 1, họ tên đủ dấu, mỗi giấy một mã QR khác nhau' }, DON_GCN);
T('P0', 'CROSS-A', 'Cross-module', 'STT 22', 'Quét mã QR tra cứu, xác thực đúng giấy chứng nhận', [BGD, ...BA_DAN, 'Đã cấp cho DAN_A'], '',
  ['Quét mã QR trên giấy bằng điện thoại chưa đăng nhập', 'Đối chiếu trang tra cứu'],
  { 2: 'Trang xác thực hiện đúng họ tên, lớp «{T}» của DAN_A' }, DON_GCN);
T('P1', 'DT', 'Business rule', 'D-20; D-33 (Q-EL-125)', 'Sửa điểm danh sau khi đã cấp làm học viên không còn đủ điều kiện', [BGD, ...BA_DAN, 'Đã cấp cho DAN_A'], 'DAN_A: Có mặt → Vắng; lý do «{T} điểm danh nhầm»',
  ['GV_A đổi điểm danh DAN_A thành «Vắng» (lớp chưa khóa; đã khóa thì ghi lý do)', 'BGD_A mở danh sách giấy; giấy của DAN_A còn hiệu lực thì thu hồi bằng thao tác trên màn, ghi lý do theo Test Data', 'Quét QR trên giấy của DAN_A'],
  { 2: 'Giấy của DAN_A ở trạng thái «Đã thu hồi», vẫn còn trong danh sách (không bị xóa), có lý do (không thu hồi được → Failed)', 3: 'Trang tra cứu hiện «Đã thu hồi»' }, DON_GCN);

U(24, 'Đánh giá của học viên');
const DG = 'Ghi danh các DAN của case; sau giờ bắt đầu GV_A điểm danh «Có mặt»; GV_A kết thúc lớp';
const DON_DG = 'xóa đánh giá → ' + DON_LOP;
T('P1', 'CROSS-A', 'Happy path', 'STT 101', 'Xem tổng hợp đánh giá của lớp với 2 phiếu', [BGD, LOP, DAN('DAN_A'), DAN('DAN_B'), DG], 'A: mức hài lòng và mức áp dụng cao nhất; B: thấp nhất',
  ['DAN_A, DAN_B đánh giá khóa học theo Test Data', 'BGD_A mở tổng hợp đánh giá, chọn lớp «{T}»'],
  { 2: 'Số phiếu 2; mức hài lòng cao nhất 1, thấp nhất 1; phần khả năng áp dụng khớp 2 phiếu' }, DON_DG);
T('P1', 'EP', 'Positive', 'STT 24', 'Lọc tổng hợp theo giáo viên và theo chuyên đề', [BGD, LOP + ', gắn chuyên đề «{T}» (không gắn được → vế chuyên đề Blocked)', DAN('DAN_A'), DG, 'DAN_A đã gửi 1 đánh giá'], '',
  ['Lọc theo giáo viên GV_A và chuyên đề «{T}»', 'Lọc theo giáo viên khác không dạy lớp'],
  { 1: 'Có phiếu của lớp «{T}»', 2: 'Không tính phiếu của lớp «{T}»' }, DON_DG);
T('P1', 'DT', 'Business rule', 'STT 24; D-33 (Q-EL-127)', 'Tổng hợp đánh giá hiển thị ẩn danh', [BGD, LOP, DAN('DAN_A'), DG, 'DAN_A đã gửi đánh giá (phiếu có ô ý kiến thì nhập «{T} ý kiến»; nội dung ý kiến không chứa tên)'], '',
  ['BGD_A mở chi tiết tổng hợp lớp «{T}»'],
  { 1: 'Số phiếu 1; không hiện họ tên, số điện thoại hay thông tin định danh của DAN_A gắn với phiếu' }, DON_DG);

U(25, 'Sổ lớp và sổ điểm danh');
const SO = [LOP, DAN('DAN_A'), DAN('DAN_B'), 'Ghi danh cả hai; sau giờ bắt đầu GV_A điểm danh DAN_A «Có mặt», DAN_B «Vắng»'];
T('P0', 'CL', 'Happy path', 'STT 25', 'Giám đốc lập và in sổ điểm danh khớp dữ liệu lớp', [BGD, ...SO], '',
  ['Mở «Sổ lớp và điểm danh», chọn lớp «{T}»', 'Lập sổ điểm danh, in/xuất PDF', 'Mở tệp'],
  { 3: 'Có tên lớp, buổi B1, DAN_A có mặt, DAN_B vắng; đủ dấu, không cắt cột' }, DON_LOP);
T('P1', 'CL', 'Happy path', 'STT 25; D-31', 'Cán bộ Trung tâm in sổ theo dõi lớp học', [...SO, PHAN, CB], '',
  ['Chọn lớp «{T}», lập sổ theo dõi lớp học', 'In/xuất'],
  { 2: `Sổ có đúng tên lớp, giáo viên GV_A, danh sách 2 học viên; mẫu và bố cục cột: ghi nhận theo mẫu hệ thống, không chấm` }, DON_LOP);
T('P1', 'CL', 'Output conformance', 'STT 25; D-31', 'Lập biên bản tổ chức lớp từ dữ liệu có sẵn', [BGD, ...SO], '',
  ['Chọn lớp «{T}», lập biên bản tổ chức lớp', 'In/xuất'],
  { 2: `Tên lớp, thời gian, địa điểm khớp dữ liệu lớp; nếu biên bản có mục số học viên / có mặt thì là 2 / 1; mẫu, bố cục cột: ghi nhận theo mẫu hệ thống, không chấm` }, DON_LOP);
T('P1', 'CROSS-A', 'Cross-module', 'D-19', 'Sổ in lại phản ánh điểm danh vừa sửa', [BGD, ...SO], 'DAN_B: Vắng → Đi muộn',
  ['In sổ lần 1', 'GV_A sửa DAN_B thành «Đi muộn»', 'BGD_A in lại sổ'],
  { 1: 'DAN_B vắng', 3: 'DAN_B đi muộn; DAN_A không đổi' }, DON_LOP);
T('P2', 'EG', 'Error handling', 'STT 25', 'In sổ lớp chưa có buổi và học viên', [BGD, 'Tạo lớp «{T}» không buổi, không học viên'], '',
  ['Lập và xuất sổ điểm danh lớp «{T}»'],
  { 1: '[ASSUMPTION] Xuất sổ rỗng có tiêu đề hoặc báo chưa có dữ liệu; không lỗi máy chủ, không lẫn dữ liệu lớp khác' }, 'xóa lớp do case tạo');

// ══════════ MINH CHỨNG, BÁO CÁO ══════════
S('TTMC');
U(42, 'Lập, xuất hồ sơ minh chứng 4-5-6');
const HSMC = 'Lập hồ sơ chỉ số 4, 5, 6 của năm hiện tại, tiêu đề/ghi chú «{T}» nếu có ô';
const DON_MC = 'xóa/thu hồi hồ sơ minh chứng do case lập; hồ sơ đã gửi/xác nhận không xóa được → CLEANUP_FAILED';
T('P0', 'CL', 'Happy path', 'TT 42; STT 42', 'Lập và xuất Excel hồ sơ minh chứng chỉ số 4, 5, 6', [BGD, 'Hồ sơ Trung tâm đã có đường dẫn phần mềm (trống → vế đường dẫn Blocked)'], HSMC,
  ['Mở «Hồ sơ minh chứng», lập hồ sơ theo Test Data', 'Xuất Excel', 'Mở tệp', 'Bấm đường dẫn phần mềm, trang thông tin, tài liệu số trong tệp'],
  { 1: 'Nút xuất Excel bật, bấm được', 2: 'Tải về tệp .xlsx; chép tên tệp, không chấm tên tệp (D-31)', 3: 'Có phần chỉ số 4, 5, 6 đúng năm; không có phần chỉ số 1–3; chỉ số thiếu số liệu ghi «-»', 4: 'Mỗi đường dẫn mở đúng đích (không có tài liệu số thì ghi Blocked riêng vế này)' }, DON_MC);
T('P1', 'CL', 'Output conformance', 'STT 42', 'Xuất PDF hồ sơ minh chứng khớp tệp Excel', [BGD], HSMC,
  ['Lập hồ sơ, xuất PDF và Excel', 'Đối chiếu hai tệp'],
  { 2: 'PDF đủ dấu, không cắt nội dung; số liệu từng chỉ số trùng Excel' }, DON_MC);
T('P0', 'CROSS-A', 'Cross-module', 'STT 57; D-21', 'Gửi hồ sơ, lãnh đạo xã nhận và xác nhận, thông tin xác nhận hiện trên bản xuất', [BGD, 'Đã ' + HSMC], '',
  ['BGD_A gửi lãnh đạo UBND xã xác nhận', 'LDXA_A mở hồ sơ, xác nhận, ghi giờ', 'BGD_A mở lại hồ sơ, xuất PDF'],
  { 2: 'LDXA_A thấy đúng hồ sơ 4, 5, 6 vừa gửi', 3: 'Trạng thái đã xác nhận; bản xuất có người xác nhận LDXA_A và thời gian' }, DON_MC);
T('P0', 'ST', 'State transition', 'STT 57', 'Lãnh đạo xã trả lại kèm ý kiến, Trung tâm gửi lại', [BGD, 'Đã lập và gửi hồ sơ «{T}»'], 'Ý kiến «{T} bổ sung tài liệu»',
  ['LDXA_A trả lại kèm ý kiến', 'BGD_A mở hồ sơ', 'BGD_A cập nhật, gửi lại', 'LDXA_A mở danh sách chờ'],
  { 2: 'Trạng thái bị trả lại, thấy đúng ý kiến', 4: 'Hồ sơ «{T}» chờ xác nhận lại' }, DON_MC);
T('P1', 'DT', 'Business rule', 'STT 42; D-32 (Q-EL-130); D-34 (Q-EL-89)', 'Số liệu nguồn đổi sau khi hồ sơ đã được xác nhận', [BGD, 'Hồ sơ «{T}» đã được LDXA_A xác nhận, chỉ số 6 dưới 100%'], 'Thêm 1 lớp «{T}» hình thức Trực tuyến đã khai giảng',
  ['Ghi số chỉ số 6 trên hồ sơ đã xác nhận', 'BGD_A tạo, công bố lớp trực tuyến «{T}», buổi đầu bắt đầu = hiện tại + 10 phút; chờ qua giờ bắt đầu', 'Mở lại hồ sơ đã xác nhận, xuất', 'Lập bản hồ sơ mới'],
  { 3: 'Số chỉ số 6 bằng số ở bước 1, vẫn đã xác nhận; có cảnh báo nguồn số liệu đã đổi', 4: 'Bản mới có số chỉ số 6 cập nhật, chưa xác nhận (phải xác nhận lại); bản cũ giữ nguyên' }, 'xóa lớp; ' + DON_MC);
T('P0', 'AUTHZ', 'Permission', 'STT 42, 43', 'Trung tâm không tự xác nhận được hồ sơ 4-5-6 do mình gửi', [BGD, 'Hồ sơ «{T}» đã gửi lãnh đạo xã'], '',
  ['BGD_A mở hồ sơ đã gửi, tìm nút xác nhận', 'LDXA_A mở cùng hồ sơ'],
  { 1: 'Không có thao tác xác nhận', 2: 'Có thao tác xác nhận (đối chứng)' }, DON_MC);

U(43, 'Xác nhận hồ sơ chỉ số 2, 3');
const HS23 = 'XA_A lập hồ sơ chỉ số 2, 3 «{T}» và gửi Giám đốc Trung tâm (chưa gửi được → Blocked)';
T('P0', 'ST', 'Happy path', 'STT 43, 56; D-32 (Q-EL-131)', 'Giám đốc xem và xác nhận hồ sơ chỉ số 2, 3 do UBND xã gửi', [HS23, BGD], '',
  ['Mở «Hồ sơ minh chứng», mục UBND xã gửi, mở «{T}»', 'Xác nhận, ghi giờ (không có thao tác xác nhận → Failed)', 'Xuất hồ sơ'],
  { 1: 'Xem được nội dung chỉ số 2, 3', 2: 'Trạng thái đã xác nhận', 3: 'Tệp có người xác nhận BGD_A và thời gian khớp' }, DON_MC);
T('P0', 'ST', 'State transition', 'STT 43', 'Giám đốc trả lại hồ sơ kèm ý kiến, UBND xã nhận được', [HS23, BGD], 'Ý kiến «{T} kiểm lại số lượt»',
  ['Mở «{T}», trả lại kèm ý kiến', 'XA_A mở hồ sơ'],
  { 2: 'Trạng thái bị trả lại, đúng ý kiến; chưa có thông tin xác nhận' }, DON_MC);
T('P2', 'EG', 'Validation', 'STT 43; D-31', 'Trả lại hồ sơ khi bỏ trống ý kiến', [HS23, BGD], 'Ý kiến: trống; nếu bị chặn thì đối chứng «{T} lý do»',
  ['Đọc dấu * của ý kiến; chọn trả lại, để trống ý kiến, điền hợp lệ các trường khác, gửi', 'Nếu bị chặn: nhập ý kiến đối chứng, gửi'],
  { 1: 'Có dấu * → chấm lỗi tại trường ý kiến, giữ form, không gửi. Không hiện lỗi hoặc vẫn gửi → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ ghi nhận theo D-31 (ý kiến có bắt buộc hay không, không chấm); không lỗi máy chủ', 2: 'Trả lại được' }, DON_MC);
T('P0', 'AUTHZ', 'Permission', 'STT 43; D-32 (Q-EL-131)', 'Phó Giám đốc xác nhận hồ sơ chỉ số 2, 3', [HS23, 'Đăng nhập PGD_A; PGD_A không được ủy quyền xác nhận (hệ chưa có chức năng ủy quyền)'], '',
  ['PGD_A mở hồ sơ «{T}», tìm thao tác xác nhận (chưa bấm)', 'BGD_A mở cùng hồ sơ'],
  { 1: 'Không có thao tác xác nhận hoặc bị chặn', 2: 'BGD_A thấy thao tác xác nhận (đối chứng, STT 43)' }, DON_MC);

U(44, 'Thống kê, báo cáo hoạt động');
const BC = [BGD, LOP, DAN('DAN_A') + ', giới tính Nữ, thôn X', DAN('DAN_B') + ', giới tính Nam, thôn X', 'Ghi danh cả hai; sau giờ bắt đầu GV_A điểm danh DAN_A «Có mặt», DAN_B «Vắng»'];
T('P0', 'EP', 'Happy path', 'D-02; D-17', 'Báo cáo lọc theo chương trình đếm đúng 1 lớp, 1 lượt', BC, 'Lọc chương trình «{T}»',
  ['Mở «Báo cáo hoạt động», lọc chương trình «{T}»', 'Xem số lớp, số lượt'],
  { 2: 'Số lớp 1; số lượt 1 (DAN_B vắng không tính)' }, DON_LOP);
T('P1', 'DT', 'Combination', 'STT 44', 'Lọc kết hợp giới tính, thôn, hình thức học', BC, 'Chương trình «{T}» + (Nữ, thôn X, Trực tiếp); (Nam); (Trực tuyến)',
  ['Lọc Nữ + thôn X + Trực tiếp', 'Đổi giới tính Nam', 'Bỏ lọc giới tính, chọn Trực tuyến'],
  { 1: '1 lượt', 2: '0 lượt', 3: '0 lớp, 0 lượt' }, DON_LOP);
T('P1', 'EP', 'Positive', 'STT 44', 'Lọc theo tháng, quý, năm, năm học chứa buổi học', BC, 'Kỳ hiện tại chứa ngày D; kỳ đối chứng: tháng trước',
  ['Lọc chương trình «{T}» lần lượt theo tháng, quý, năm, năm học hiện tại', 'Lọc tháng trước'],
  { 1: 'Mỗi kỳ đều 1 lượt', 2: '0 lượt' }, DON_LOP);
T('P0', 'CL', 'Output conformance', '', 'Xuất Excel và PDF đúng theo bộ lọc đang chọn', [...BC, 'Đối chứng: BGD_A tạo chương trình → khóa học → lớp «{T} DC», công bố, buổi nối tiếp ngay sau buổi của lớp «{T}»; tạo hồ sơ «{T} H2», ghi danh vào «{T} DC»; sau giờ bắt đầu điểm danh H2 «Có mặt»'], 'Lọc chương trình «{T}»',
  ['Mở «Báo cáo hoạt động», để tất cả chương trình, xem báo cáo', 'Lọc theo Test Data', 'Xuất Excel', 'Xuất PDF', 'Mở hai tệp'],
  { 1: 'Thấy cả lớp «{T}» và «{T} DC» (đối chứng); không thấy «{T} DC» → Blocked', 5: 'Cả hai chỉ có dữ liệu của «{T}»: 1 lớp, 1 lượt, đúng như màn hình; không có lớp đối chứng «{T} DC»; tiếng Việt đủ dấu' }, DON_LOP);
T('P2', 'DT', 'Business rule', 'D-18; D-30; STT 44', 'Báo cáo hoạt động tính cả người ngoài độ tuổi 15–60', [BGD, LOP, DAN('DAN_A', 65), GD('DAN_A'), 'Sau giờ bắt đầu GV_A điểm danh «Có mặt»'], '',
  ['Lọc báo cáo chương trình «{T}», xem tổng và nhóm tuổi'],
  { 1: 'Số lượt = 1 (người 65 tuổi vẫn được tính, D-18 chỉ loại khỏi chỉ số); nhóm tuổi hiển thị: ghi nhận, không chấm' }, DON_LOP);
T('P2', 'EG', 'Error handling', 'STT 44', 'Lọc ra rỗng rồi xuất', [BGD, 'Tạo chương trình «{T}» chưa có lớp'], 'Lọc chương trình «{T}»',
  ['Lọc theo Test Data', 'Xuất Excel'],
  { 1: 'Số lớp 0, số lượt 0', 2: 'Báo không có dữ liệu, hoặc tải tệp chỉ có tiêu đề và các chỉ tiêu tổng hợp bằng 0. Không có dòng lớp. Không lỗi máy chủ. Ghi nhận hành vi thực tế (D-31)' }, 'xóa chương trình do case tạo');

U(45, 'Giải trình hậu kiểm');
const HK = [LOP, DAN('DAN_A'), GD('DAN_A'), 'Sau giờ bắt đầu GV_A điểm danh DAN_A «Có mặt», kết thúc lớp; BGD_A khóa', 'SO_A chỉ định lớp «{T}» và gửi yêu cầu giải trình «{T} yêu cầu»'];
const DON_HK = 'đóng yêu cầu hậu kiểm (SO_A); ' + DON_LOP;
T('P0', 'ST', 'Happy path', 'STT 45, 66; D-32 (Q-EL-146)', 'Trung tâm nhận yêu cầu, gửi giải trình kèm tài liệu', [...HK, BGD], 'Nội dung «{T} giải trình», tệp «{T}.pdf»',
  ['Mở «Giải trình hậu kiểm», mở yêu cầu lớp «{T}»', 'Nhập nội dung, đính kèm tệp, gửi', 'SO_A mở hồ sơ hậu kiểm', 'XA_A mở hồ sơ hậu kiểm của Trung tâm'],
  { 1: 'Đúng lớp, đúng nội dung yêu cầu', 2: 'Trạng thái đã gửi giải trình', 3: 'Sở thấy đúng nội dung và tải được tệp', 4: 'UBND xã xem được nội dung giải trình, không có thao tác phản hồi thay Trung tâm' }, DON_HK);
T('P1', 'CROSS-A', 'Cross-module', 'STT 66', 'Xem được kết quả kiểm tra Sở ghi nhận', [...HK, 'BGD_A đã gửi giải trình'], 'Kết quả «{T} đạt»',
  ['SO_A ghi nhận kết quả kiểm tra', 'BGD_A mở yêu cầu'],
  { 2: 'Thấy đúng kết quả Sở ghi, gắn đúng lớp «{T}»' }, DON_HK);
T('P2', 'EG', 'Validation', 'STT 45', 'Gửi giải trình khi nội dung trống', [...HK, BGD], 'Nội dung trống; đối chứng «{T} giải trình»; các trường khác hợp lệ',
  ['Đọc dấu * của nội dung; điền hợp lệ các trường khác, để trống nội dung, gửi', 'Nhập nội dung đối chứng, gửi'],
  { 1: 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường nội dung, giữ form, không gửi. Không hiện lỗi hoặc vẫn gửi → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION] Không gửi được', 2: 'Gửi được' }, DON_HK);
T('P1', 'ST', 'State transition', 'STT 45; D-33 (Q-EL-133)', 'Đã gửi giải trình thì không sửa, xóa được, chỉ gửi bổ sung trước khi Sở kết luận', [...HK, 'BGD_A đã gửi giải trình'], 'Bổ sung «{T} bổ sung»',
  ['BGD_A mở yêu cầu đã gửi, tìm thao tác sửa, xóa bản đã gửi', 'BGD_A gửi bổ sung theo Test Data (Sở chưa kết luận)', 'SO_A mở hồ sơ hậu kiểm'],
  { 1: 'Không sửa, không xóa được bản đã gửi', 2: 'Gửi bổ sung được', 3: 'Sở thấy cả bản đã gửi (nguyên nội dung) và bản bổ sung' }, DON_HK);

U(44, 'Thống kê, báo cáo hoạt động');
T('P1', 'EP', 'Positive', 'STT 44; D-17', 'Lọc báo cáo theo chủ đề', [BGD, 'Tạo chủ đề «{T} CĐ» có lớp và chủ đề «{T} CĐ2» không có lớp', LOP + ' thuộc chủ đề «{T} CĐ»', DAN('DAN_A'), GD('DAN_A'), 'Sau giờ bắt đầu GV_A điểm danh «Có mặt»'], '',
  ['Lọc chủ đề «{T} CĐ»', 'Lọc chủ đề «{T} CĐ2»'],
  { 1: '1 lớp, 1 lượt', 2: '0 lớp, 0 lượt' }, DON_LOP + '; xóa 2 chủ đề');
T('P1', 'CL', 'Output conformance', 'D-31', 'Lập báo cáo định kỳ gửi cơ quan quản lý giáo dục', [BGD, LOP, DAN('DAN_A'), GD('DAN_A'), 'Sau giờ bắt đầu GV_A điểm danh «Có mặt»'], 'Kỳ: quý hiện tại',
  ['Mở «Báo cáo hoạt động», chép số lớp, số lượt quý hiện tại', 'Lập báo cáo định kỳ quý này (không có chức năng → Blocked, Spec mismatch)', 'Xuất báo cáo (chỉ gửi khi nơi nhận là tài khoản thử)', 'Mở tệp đã xuất'],
  { 2: `Số lớp, số lượt trên báo cáo bằng số đã chép ở bước 1`, 3: 'Xuất được tệp, không lỗi máy chủ', 4: 'Số lớp, số lượt trong tệp bằng số ở bước 1; mẫu, kỳ, nơi nhận và trạng thái sau gửi: ghi nhận, không chấm' }, DON_LOP + '; xóa báo cáo nháp (đã gửi không xóa được → CLEANUP_FAILED)');

// ══════════ TỰ HỌC VÀ TIỆN ÍCH ══════════
S('TTTI');
U(30, 'Khóa tự học');
const BAI = 'Khóa «{T}» gồm 4 bài: video ngắn MP4, bài đọc, tệp âm thanh MP3, câu hỏi ôn tập';
const DON_TH = 'xóa khóa tự học và tệp do case tải → tài khoản dân do case tạo (không xóa được thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED — D-31)';
T('P0', 'EP', 'Happy path', 'STT 30', 'Giám đốc soạn khóa tự học đủ 4 loại bài', [BGD], BAI,
  ['Mở «Khóa tự học», tạo khóa «{T}»', 'Thêm lần lượt 4 bài theo Test Data', 'Lưu, mở lại từng bài'],
  { 3: 'Đủ 4 bài đúng thứ tự thêm; video và âm thanh phát được, bài đọc đủ dấu' }, DON_TH);
T('P1', 'EP', 'Happy path', 'STT 30', 'Cán bộ Trung tâm soạn khóa tự học', [CB], 'Khóa «{T}» 1 bài đọc và 1 câu hỏi ôn tập',
  ['Tạo khóa và thêm 2 bài', 'Lưu, mở lại'],
  { 2: 'Khóa có đúng 2 bài' }, DON_TH);
T('P1', 'CROSS-A', 'Cross-module', 'STT 30, 97; D-33 (Q-EL-129)', 'Đổi thứ tự bài, người học thấy đúng thứ tự mới', [BGD, 'Đã có ' + BAI, DAN('DAN_A')], 'Đưa bài 3 lên đầu',
  ['BGD_A đổi thứ tự, lưu, công bố khóa', 'DAN_A đăng nhập, tự đăng ký khóa «{T}», mở khóa'],
  { 2: 'Đăng ký và vào học được ngay; thứ tự bài: 3, 1, 2, 4' }, DON_TH);
T('P0', 'ST', 'State transition', 'STT 30, 97; D-33 (Q-EL-113, Q-EL-129)', 'Tiến độ của từng học viên tăng theo bài đã học', [BGD, 'Đã có ' + BAI + ' và BGD_A đã công bố khóa', DAN('DAN_A'), DAN('DAN_B'), 'DAN_A, DAN_B đã tự đăng ký khóa; DAN_B chưa học bài nào'], '',
  ['DAN_A học xong bài 1 và 2 (xem hết)', 'BGD_A mở tiến độ khóa', 'DAN_A học xong bài 3 và 4 (nghe hết, làm xong câu hỏi)', 'BGD_A tải lại tiến độ'],
  { 2: 'DAN_A 2/4 (hoặc 50%); DAN_B 0', 4: 'DAN_A 4/4 (100%); DAN_B 0' }, DON_TH);
T('P2', 'EG', 'Validation', 'STT 30', 'Không lưu khóa tự học khi bỏ trống tên', [BGD], 'Tên trống; đối chứng «{T}»; các trường khác hợp lệ',
  ['Tạo khóa, đọc dấu * của tên; bỏ trống tên, điền hợp lệ các trường khác, lưu', 'Nhập tên đối chứng, lưu'],
  { 1: 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường tên, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION] Không lưu, báo lỗi tại tên', 2: 'Lưu được' }, DON_TH);

U(46, 'Tìm kiếm');
const TK = 'BGD_A tạo lớp «{T} lớp» (chương trình, khóa học «{T}»; giáo viên «{T} GV»), hồ sơ học viên «{T} HV», tài liệu «{T} TL», tin «{T} tin» đã đăng';
const DON_TK = 'gỡ/xóa tin, xóa tài liệu, lớp, hồ sơ, giáo viên, khóa học, chương trình do case tạo';
T('P0', 'EP', 'Happy path', 'STT 46', 'Giám đốc tìm ra đủ lớp, học viên, giáo viên, tài liệu, tin theo từ khóa', [BGD, TK], 'Từ khóa: «{T}»',
  ['Mở «Tìm kiếm», nhập từ khóa', 'Xem từng loại kết quả'],
  { 2: 'Có đủ 5 bản ghi đã tạo, đúng loại (tin không đăng được → riêng vế tin Blocked)' }, DON_TK);
T('P0', 'EP', 'Happy path', 'STT 46; Nhóm người dùng', 'Cán bộ Trung tâm tìm ra lớp được phân công', [TK + ', phân công CB_A vào lớp', CB], 'Từ khóa: «{T} lớp»',
  ['CB_A tìm theo từ khóa', 'Mở kết quả'],
  { 2: 'Mở đúng chi tiết lớp «{T} lớp»' }, DON_TK);
T('P0', 'AUTHZ', 'Permission', 'STT 46; Nhóm người dùng', 'Kết quả của cán bộ không chứa lớp không được phân công', ['BGD_A tạo lớp «{T} A» phân công CB_A và lớp «{T} B» không phân công CB_A', CB], 'Từ khóa «{T}»',
  ['CB_A tìm theo từ khóa', 'BGD_A tìm cùng từ khóa'],
  { 1: 'Có «{T} A», không có «{T} B»', 2: 'BGD_A thấy cả A và B (đối chứng)' }, 'xóa 2 lớp do case tạo');
T('P1', 'DT', 'Combination', 'STT 46', 'Từ khóa kết hợp tiêu chí lọc loại kết quả', [BGD, TK], 'Từ khóa «{T}» + lọc «Lớp học»; + lọc «Tài liệu»',
  ['Tìm, lọc Lớp học', 'Đổi lọc Tài liệu'],
  { 1: 'Chỉ có «{T} lớp»', 2: 'Chỉ có «{T} TL»' }, DON_TK);
T('P2', 'EG', 'Negative', 'STT 46', 'Từ khóa không khớp bản ghi nào', [BGD, TK], 'Từ khóa «zzkhongtontai<RUN_ID>»; đối chứng «{T}»',
  ['Tìm từ khóa không khớp', 'Tìm đối chứng'],
  { 1: 'Không có kết quả, có trạng thái rỗng, không lỗi', 2: 'Có kết quả' }, DON_TK);

U(47, 'Hướng dẫn sử dụng');
T('P2', 'EP', 'Happy path', 'STT 47', 'Giám đốc xem video hướng dẫn theo vai trò', [BGD], '',
  ['Mở «Hướng dẫn và hỗ trợ»', 'Phát một video dành cho Ban giám đốc'],
  { 1: 'Có danh sách video (chưa có nội dung → Blocked)', 2: 'Video phát được, có hình và tiếng' });
T('P2', 'EP', 'Happy path', 'STT 47', 'Cán bộ Trung tâm xem video hướng dẫn theo vai trò', [CB], '',
  ['Mở «Hướng dẫn và hỗ trợ»', 'Phát một video dành cho cán bộ'],
  { 2: 'Video phát được' });
T('P3', 'DT', 'Permission', 'STT 47; D-31', 'Giám đốc và cán bộ mỗi vai thấy video hướng dẫn của vai mình', ['Có BGD_A, CB_A'], '',
  ['BGD_A chép danh sách video', 'CB_A chép danh sách video', 'Đối chiếu tiêu đề video trong danh sách của từng vai'],
  { 3: 'BGD_A có video dành cho Ban giám đốc, CB_A có video dành cho cán bộ (chưa có video → Blocked); việc thấy thêm video vai khác: ghi nhận, không chấm' });

// ══════════ BỔ SUNG THEO D-32…D-35 ══════════
S('TTHS');
U(4, 'Đơn vị phối hợp');
T('P2', 'ST', 'State transition', 'D-32 (Q-EL-119)', 'Từ chối đề xuất mở lớp của đơn vị phối hợp', [BGD, 'Tạo đơn vị «{T} ĐV»; Ban giám đốc đã nhập hộ đề xuất «{T} đề xuất» (trạng thái «Mới»)'], '',
  ['Chọn từ chối đề xuất', 'Tải lại, mở đề xuất'],
  { 2: 'Trạng thái «Từ chối»; không chuyển được sang «Đã mở lớp»' }, DON_DVPH);

S('TTKH');
U(11, 'Mời giảng viên cấp tỉnh');
T('P1', 'ST', 'State transition', 'STT 72; D-33 (Q-EL-123)', 'Sở từ chối đề nghị mời giảng kèm lý do, Trung tâm thấy được', [GVT, BGD, 'Lớp «{T}» có buổi D+15; đã gửi đề nghị mời «{T} GVT»'], 'Lý do «{T} bận công tác»',
  ['SO_A từ chối đề nghị kèm lý do', 'BGD_A mở đề nghị'],
  { 2: 'Trạng thái bị từ chối, đúng lý do' }, DON_GVT);
T('P1', 'ST', 'State transition', 'STT 11, 72; D-33 (Q-EL-123)', 'Trung tâm chỉ hủy được đề nghị mời giảng khi chưa được chấp nhận', [GVT, BGD, 'Lớp «{T} 1» có buổi D+15, lớp «{T} 2» có buổi D+16'], '',
  ['Gửi đề nghị cho lớp «{T} 1», rồi hủy', 'Gửi đề nghị cho lớp «{T} 2»; SO_A chấp nhận', 'BGD_A mở đề nghị của lớp «{T} 2», tìm thao tác hủy'],
  { 1: 'Hủy được', 3: 'Không có thao tác hủy hoặc bị chặn; đề nghị vẫn ở trạng thái được chấp nhận' }, DON_GVT + ' (đề nghị đã chấp nhận không hủy được → CLEANUP_FAILED)');

S('TTKQ');
U(21, 'Kiểm tra cuối khóa, kết quả học tập');
T('P1', 'ST', 'State transition', 'STT 21, 99; D-33 (Q-EL-114)', 'Bài cuối khóa mở từ buổi cuối, làm lại giữ kết quả cao nhất', [BGD, LOP2, DAN('DAN_A'), GD('DAN_A'), 'Đã tạo bài kiểm tra và đặt điều kiện theo Test Data; sau giờ bắt đầu B1, GV_A điểm danh DAN_A «Có mặt»'], KT,
  ['Trước giờ bắt đầu B2: DAN_A thử mở bài kiểm tra', 'Sau giờ bắt đầu B2: GV_A điểm danh DAN_A «Có mặt»; DAN_A làm bài, sai cả 2 câu', 'DAN_A làm lại, đúng cả 2 câu', 'DAN_A làm lại lần nữa, sai cả 2 câu; BGD_A xem kết quả'],
  { 1: 'Chưa làm được bài', 2: 'Làm được; kết quả «Chưa đạt»', 3: 'Kết quả «Đạt»', 4: 'Kết quả vẫn «Đạt» (giữ kết quả cao nhất)' }, DON_KT);

S('TTMC');
U(42, 'Lập, xuất hồ sơ minh chứng 4-5-6');
T('P1', 'DT', 'Business rule', 'STT 42; D-21; D-33 (Q-EL-141)', 'Hồ sơ thiếu số liệu vẫn gửi được kèm cảnh báo', [BGD, 'Có ít nhất 1 chỉ số trong 4, 5, 6 đang thiếu số liệu (không có → Blocked, không xóa dữ liệu có sẵn)'], HSMC,
  ['Lập hồ sơ theo Test Data', 'Gửi lãnh đạo UBND xã xác nhận', 'LDXA_A mở hồ sơ'],
  { 1: 'Chỉ tiêu thiếu hiện «-» kèm cảnh báo', 2: 'Gửi được', 3: 'Thấy chỉ tiêu thiếu là «-»; có thao tác trả lại' }, DON_MC);
U(44, 'Thống kê, báo cáo hoạt động');
T('P2', 'BVA', 'Boundary', 'STT 44; D-33 (Q-EL-44)', 'Lớp vắt hai năm học ghi lượt vào năm học chứa ngày kết thúc lớp', [BGD, 'Tạo chương trình, khóa học, lớp «{T}» (giáo viên GV_A): B1 hôm nay (bắt đầu = hiện tại + 10 phút), B2 ngày 02/09 gần nhất sau hôm nay (sang năm học kế tiếp)', DAN('DAN_A'), GD('DAN_A'), 'Sau giờ bắt đầu B1, GV_A điểm danh DAN_A «Có mặt»'], 'Năm học 01/09–31/08',
  ['Lọc báo cáo chương trình «{T}» theo năm học chứa B2', 'Lọc theo năm học hiện tại (chứa B1)'],
  { 1: '1 lượt', 2: '0 lượt (lượt ghi vào năm học chứa ngày kết thúc lớp)' }, DON_LOP);

S('TTTI');
U(30, 'Khóa tự học');
T('P1', 'ST', 'State transition', 'STT 30, 97; D-33 (Q-EL-113, Q-EL-129)', 'Chỉ khóa đã công bố mới đăng ký được, bài chỉ tính khi xem hết', [BGD, 'Đã có ' + BAI + ', chưa công bố', DAN('DAN_A')], '',
  ['DAN_A tìm khóa «{T}»', 'BGD_A công bố khóa', 'DAN_A tự đăng ký khóa', 'DAN_A xem một phần video bài 1 rồi thoát; xem tiến độ', 'DAN_A xem hết video bài 1; xem tiến độ'],
  { 1: 'Không thấy hoặc không đăng ký được', 3: 'Vào học được ngay, không cần duyệt', 4: 'Bài 1 chưa tính đã học', 5: 'Bài 1 tính đã học' }, DON_TH);
