// Đợt 5 — STT 31–37, 69–71, 90, 91, 97–101. Blueprint: ../blueprint_w5_20261223.md · Câu hỏi: ../questions_w5_20261223.md
// Alias (Q-EL-01): BGD_A, CB_A, GV_A, THON_A (domain Trung tâm) · SO_A (domain Sở) · DAN_* tự đăng ký trong case.

export const CASES = [];
export const SHEETS = {
  HLK: 'Kho tài liệu và số hóa',
  HLN: 'Liên kết và học liệu tỉnh',
  HLT: 'Trang tin và thông báo',
  HLS: 'Sở - học liệu và mẫu',
  HLC: 'Dân - xem và tra cứu',
  HLH: 'Dân - học và kết quả',
};

const seq = {};
let group = '';
let prefix = '';
const G = (p, g) => { prefix = p; group = g; };

// b(t) trả về { pre, data, steps, exp, don }. t(hậu tố) = tên dữ liệu của case. don = thứ cần dọn (bỏ trống nếu case không tạo dữ liệu).
function T(ref, caseName, priority, technique, coverage, b) {
  seq[prefix] = (seq[prefix] || 0) + 1;
  const id = `${prefix}_${String(seq[prefix]).padStart(2, '0')}`;
  const t = (x = '') => `«QA-AUTOTEST ${id} <RUN_ID>${x ? ' ' + x : ''}»`;
  const { pre, data = '', steps, exp, don } = b(t);
  const custom = don?.startsWith('!');
  // Tài khoản dân phải đăng ký xong trước khi tạo lớp học hôm nay (chỉ còn 10 phút tới giờ S)
  const at = pre.findIndex((p) => p.includes('buổi hôm nay S–K'));
  const late = at < 0 ? [] : pre.filter((p, i) => i > at && p.startsWith('Tự đăng ký tài khoản'));
  const rest = pre.filter((p) => !late.includes(p));
  const ordered = at < 0 ? pre : [...rest.slice(0, at), ...late, ...rest.slice(at)];
  const graded = exp.map(([n, x]) => [n, x.includes('[PENDING') && !x.includes('lỗi máy chủ') ? `${x}. Sàn chấm: không trang trắng, không lỗi máy chủ` : x]);
  if (don) graded.push([steps.length + 1, custom ? 'Dữ liệu trở lại như trước case; không khôi phục / không dọn được thì ghi CLEANUP_FAILED' : 'Tìm lại → 0 dòng; không dọn được thì ghi CLEANUP_FAILED']);
  const all = don
    ? [...steps, custom ? `Sau case (chạy dù đạt hay không): ${don.slice(1)}` : `Sau case (chạy dù đạt hay không): xóa hoặc thu hồi theo thứ tự ${don} mang tên «QA-AUTOTEST ${id} <RUN_ID>»; tìm lại theo đúng chuỗi → 0 dòng; không xóa được (lớp đã khóa, tài khoản dân — D-31) thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED kèm tên bản ghi. Không đụng dữ liệu không do case tạo`]
    : steps;
  CASES.push({
    group, id, ref, caseName, priority, technique, coverage,
    prerequisites: ordered.map((p) => `- ${p}`).join('\n'),
    testData: [data, don ? `Tạo mới trong case, tiền tố ${t()}, không dùng bản ghi có sẵn` : 'Không tạo dữ liệu'].filter(Boolean).join('\n'),
    steps: all.map((s, i) => `${i + 1}. ${s}`).join('\n'),
    expectedResult: graded.map(([n, s]) => `${n}. ${s}`).join('\n'),
  });
}

const BGD = 'Đăng nhập BGD_A trên domain Trung tâm';
const CB = 'Đăng nhập CB_A trên domain Trung tâm';
const SO = 'Đăng nhập SO_A trên domain Sở';
const DAN = (t, a = 'DAN_A') => `Tự đăng ký tài khoản ${a} trên portal Trung tâm bằng số điện thoại thử chưa đăng ký (bypass OTP, D-11), họ tên ${t(a)}`;
const LOP = (t, x = 'LOP') => `BGD_A dựng chương trình, khóa học, điểm học và lớp ${t(x)}: hình thức Trực tiếp, giáo viên GV_A, 1 buổi ngày D+1 08:00–10:00; công bố lớp. Trùng giờ với lớp khác của GV_A (D-26) thì đổi ngày và ghi lại`;
const LOPNAY = (t) => `BGD_A dựng chương trình, khóa học, điểm học và lớp ${t('LOP')}: hình thức Trực tiếp, giáo viên GV_A, 1 buổi hôm nay S–K (S = hiện tại + 10 phút, K = S + 60 phút); công bố lớp. Ghi danh phải xong trước giờ S, trễ thì dời S`;
const GHIDANH = (a = 'DAN_A') => `${a} đăng nhập portal, đăng ký lớp (portal chưa có nút đăng ký thì BGD_A đăng ký hộ, D-22); BGD_A duyệt và xếp ${a} vào lớp`;
const DONLOP = 'kết quả/điểm danh/ghi danh → lớp → hồ sơ, tài khoản → điểm học → khóa học → chương trình';
const MA = '<MA_ND> = 6 chữ số ngẫu nhiên, khác <RUN_ID>, không xuất hiện trong tên tài liệu và tên file';
const TL = (t, x, scope = 'Công khai') => `CB_A tải lên kho tài liệu một PDF tên ${t(x)}, phạm vi ${scope}, ngôn ngữ Tiếng Việt`;

// ═════════ STT 31 — KHO TÀI LIỆU ═════════
G('HLK', 'STT 31 Kho tài liệu › [EP] Happy path');
for (const [ai, login] of [['Ban giám đốc', BGD], ['Cán bộ Trung tâm', CB]]) {
  T('STT 31', `${ai} tải lên, phân loại và mở lại tài liệu học tập`, 'P0', 'EP', 'Happy path', (t) => ({
    pre: [`BGD_A đã dựng chương trình ${t('CT')}, khóa học, điểm học và lớp ${t('LOP')} để gắn tài liệu`, login],
    data: 'File: PDF 2 trang tiếng Việt có dấu; ngôn ngữ: Tiếng Việt; phạm vi: Công khai',
    steps: ['Mở «Kho tài liệu», chọn tải tài liệu lên', `Chọn file, nhập tên ${t()}, chọn chương trình, lớp vừa tạo, ngôn ngữ, phạm vi; lưu`, 'Tải lại trang, tìm theo tên, mở tài liệu', 'Chép đường dẫn của tài liệu, mở trong tab mới'],
    exp: [[2, 'Tài liệu xuất hiện trong kho'], [3, 'Đúng tên, chương trình, lớp, ngôn ngữ, phạm vi đã chọn; mở xem được đủ 2 trang'], [4, 'Đường dẫn mở đúng tài liệu đó']],
    don: 'tài liệu → lớp → điểm học → khóa học → chương trình',
  }));
}
G('HLK', 'STT 31 Kho tài liệu › [EP] Tìm kiếm');
T('STT 31', 'Tìm tài liệu theo tên, lĩnh vực và ngôn ngữ', 'P1', 'EP', 'Positive', (t) => ({
  pre: [CB, 'Danh mục ngôn ngữ có Tiếng Việt và ít nhất một tiếng dân tộc', `Tải lên 2 tài liệu: ${t('A')} (lĩnh vực L1, Tiếng Việt), ${t('B')} (lĩnh vực L2, tiếng Tày hoặc tiếng dân tộc đang có)`],
  steps: [`Tìm theo tên ${t()}`, 'Giữ từ khóa, lọc lĩnh vực L1', 'Bỏ lọc lĩnh vực, lọc ngôn ngữ tiếng dân tộc của tài liệu B'],
  exp: [[1, 'Thấy cả A và B'], [2, 'Thấy A, không thấy B'], [3, 'Thấy B, không thấy A']],
  don: 'tài liệu A, B',
}));
T('STT 31', 'Tìm tài liệu theo nội dung trong file', 'P1', 'EP', 'Positive', (t) => ({
  pre: [CB, 'PDF có lớp chữ (không phải bản quét) chứa câu «ủ phân vi sinh tại hộ gia đình <MA_ND>»; ' + MA, 'Tải file lên với tên ' + t()],
  steps: ['Chờ tài liệu xử lý xong, tìm theo «vi sinh tại hộ gia đình <MA_ND>»', 'Tìm theo một mã 6 chữ số khác <MA_ND> và <RUN_ID> (không có trong file)'],
  exp: [[1, 'Kết quả có tài liệu của case'], [2, 'Không có tài liệu của case']],
  don: 'tài liệu',
}));
G('HLK', 'STT 31 Kho tài liệu › [ST] Phạm vi và đường dẫn cố định');
T('STT 31', 'Đường dẫn tài liệu không đổi sau khi sửa tên và phân loại', 'P1', 'ST', 'Business rule', (t) => ({
  pre: [CB, TL(t, 'CU')],
  steps: ['Mở tài liệu, chép đường dẫn', `Sửa tên thành ${t('MOI')}, đổi lĩnh vực; lưu`, 'Mở đường dẫn đã chép, đối chiếu đường dẫn hiện tại của tài liệu'],
  exp: [[3, 'Đường dẫn cũ mở đúng tài liệu với tên mới; đường dẫn của tài liệu không đổi']],
  don: 'tài liệu',
}));
T('STT 31', 'Đổi phạm vi Nội bộ sang Công khai thì người chưa đăng nhập mới xem được', 'P0', 'ST', 'State transition', (t) => ({
  pre: [CB, TL(t, 'TL', 'Nội bộ'), 'Có cửa sổ ẩn danh mở portal'],
  steps: ['CB_A mở xem được tài liệu (đối chứng), chép đường dẫn', 'Cửa sổ ẩn danh: mở đường dẫn', 'CB_A đổi phạm vi sang Công khai, lưu', 'Cửa sổ ẩn danh: tải lại đường dẫn'],
  exp: [[2, 'Không xem, không tải được nội dung tài liệu'], [4, 'Xem được đúng tài liệu. [ASSUMPTION] «Công khai» = khách xem được; portal đòi đăng nhập thì đăng nhập tài khoản dân rồi mở lại đường dẫn, phải xem được (ghi nhận)']],
  don: 'tài liệu',
}));
G('HLK', 'STT 31 Kho tài liệu › [EG] Dữ liệu thiếu và xóa');
T('STT 31; D-29', 'Lưu tài liệu không chọn file xử lý đúng theo dấu bắt buộc trên form', 'P2', 'EG', 'Validation', (t) => ({
  pre: [CB],
  data: 'Đủ tên, ngôn ngữ, phạm vi; không chọn file',
  steps: ['Mở tải tài liệu lên, ghi các trường form đánh dấu bắt buộc, nhập theo Test Data, điền hợp lệ các trường khác', 'Bấm lưu', 'Tìm theo tên'],
  exp: [[2, 'Trường file đánh dấu bắt buộc: báo lỗi tại trường file, giữ nguyên form, không lưu; không hiện lỗi → Failed hoặc vẫn lưu → Failed. Không đánh dấu: ghi nhận lưu được hay không (D-29). Cả hai: không trắng trang, không lỗi máy chủ'], [3, 'Trường file bắt buộc: 0 dòng. Không bắt buộc: ghi số dòng, không chấm']],
  don: 'tài liệu (nếu đã lưu)',
}));
T('STT 31; D-29', 'Đường dẫn cố định trả tệp mới khi thay tệp và trả 404/410 khi tài liệu bị xóa', 'P2', 'EG', 'Error handling', (t) => ({
  pre: [CB, TL(t, 'TL')],
  steps: ['Chép đường dẫn tài liệu và mở thử (đối chứng)', 'Thay file của tài liệu bằng PDF thứ hai có nội dung khác, lưu; mở lại đúng đường dẫn đã chép', 'Xóa tài liệu của case', 'Mở lại đường dẫn, xem mã trạng thái HTTP (tab Network)'],
  exp: [[1, 'Mở được tài liệu'], [2, 'Cùng đường dẫn trả tệp mới'], [4, 'Trang không tìm thấy / đã gỡ (404 hoặc 410), không trả nội dung tệp (cả tệp cũ lẫn mới)']],
  don: 'tài liệu (nếu còn)',
}));
G('HLK', 'STT 31 Kho tài liệu › [AUTHZ] Vai trò');
T('STT 31', 'Cán bộ thôn không tải được tài liệu vào kho Trung tâm', 'P1', 'AUTHZ', 'Permission', (t) => ({
  pre: ['Có CB_A và THON_A', 'CB_A mở được màn tải tài liệu (đối chứng), chép URL rồi đăng xuất'],
  steps: ['Đăng nhập THON_A, mở menu kho tài liệu (nếu có)', `Dán URL đã chép; nếu form mở được thì tải một PDF tên ${t()} và lưu`, 'Đăng nhập CB_A, tìm theo tên'],
  exp: [[1, '[ASSUMPTION] Không có nút tải lên'], [2, '[ASSUMPTION] Form không mở hoặc không lưu được (đối tượng dùng STT 31 là BGĐ, cán bộ Trung tâm)'], [3, '[ASSUMPTION] 0 dòng']],
  don: 'tài liệu (nếu đã lưu)',
}));

// ═════════ STT 32 — SỐ HÓA ═════════
G('HLK', 'STT 32 Số hóa › [EP] Happy path và dạng đầu vào');
for (const [ai, login] of [['Ban giám đốc', BGD], ['Cán bộ Trung tâm', CB]]) {
  T('STT 32', `${ai} số hóa bản quét tiếng Việt và tìm được theo nội dung`, 'P0', 'EP', 'Happy path', (t) => ({
    pre: [login],
    data: 'PDF quét 1 trang in rõ, có dòng «Phòng chống dịch tả lợn Châu Phi – đợt <MA_ND>»; ' + MA,
    steps: ['Mở kho tài liệu, tải bản quét lên với tên ' + t(), 'Chờ nhận dạng chữ xong (ghi thời gian chờ)', 'Tìm theo «dịch tả lợn Châu Phi – đợt <MA_ND>»', 'Mở tài liệu từ kết quả'],
    exp: [[3, 'Kết quả có tài liệu của case (đúng dấu tiếng Việt)'], [4, 'Hiển thị đúng trang đã quét']],
    don: 'tài liệu',
  }));
}
T('STT 32', 'Chụp tài liệu bằng camera thiết bị và lưu vào kho', 'P1', 'EP', 'Positive', (t) => ({
  pre: [CB, 'Chạy trên điện thoại hoặc máy có camera, cho phép trình duyệt dùng camera', 'Một trang giấy in chữ to, có dòng «Lịch tiêm phòng gia cầm <MA_ND>»', MA],
  steps: ['Mở tải tài liệu, chọn chụp bằng camera', `Chụp trang giấy, đặt tên ${t()}, lưu`, 'Mở tài liệu', 'Chờ nhận dạng xong, tìm theo «tiêm phòng gia cầm <MA_ND>»'],
  exp: [[1, 'Camera mở được'], [3, 'Ảnh đúng trang vừa chụp'], [4, 'Kết quả có tài liệu của case']],
  don: 'tài liệu',
}));
T('STT 32', 'Ảnh JPG nhiều dấu tiếng Việt tìm được theo cụm ở cuối trang', 'P2', 'EP', 'Positive', (t) => ({
  pre: [CB],
  data: 'JPG quét rõ, dòng cuối: «Giữ gìn tiếng nói, chữ viết – quyển <MA_ND>»; ' + MA,
  steps: ['Tải ảnh lên với tên ' + t() + ', chờ nhận dạng', 'Tìm theo «tiếng nói, chữ viết – quyển <MA_ND>»'],
  exp: [[2, 'Kết quả có tài liệu của case']],
  don: 'tài liệu',
}));
G('HLK', 'STT 32 Số hóa › [EG] File lỗi và ảnh khó đọc');
T('STT 32; D-29', 'Tải tệp: từ chối tệp thực thi và tệp quá dung lượng; file hỏng đổi đuôi .pdf không được báo là đọc được', 'P2', 'EG', 'Negative', (t) => ({
  pre: [CB],
  data: 'File văn bản ngẫu nhiên đổi đuôi thành .pdf; đối chứng: một PDF quét hợp lệ; một tệp .exe vô hại (nội dung là văn bản thử); một PDF lớn hơn dung lượng tối đa form công bố (form không công bố thì dùng PDF lớn nhất đang có, ghi dung lượng)',
  steps: [`Tải file hỏng lên với tên ${t('HONG')}`, `Tải file hợp lệ lên với tên ${t('DUNG')}`, 'Mở lần lượt các tài liệu có trong kho của case', `Ghi loại tệp được phép và dung lượng tối đa form công bố; tải tệp .exe lên với tên ${t('EXE')}`, `Tải PDF lớn lên với tên ${t('LON')}`],
  exp: [[1, 'Ghi nhận có chặn lúc tải hay không (D-29); không trắng trang, không lỗi máy chủ'], [3, 'Tài liệu hợp lệ mở được; file hỏng (nếu lưu) không làm treo màn và không hiện nội dung giả'], [4, 'Tệp .exe bị từ chối, không có trong kho (D-29)'], [5, 'Form công bố dung lượng tối đa: tệp vượt mức bị từ chối. Không công bố: ghi dung lượng đã thử và kết quả, không chấm con số (D-29). Không lỗi máy chủ']],
  don: 'các tài liệu (kể cả bản .exe, PDF lớn nếu đã lưu)',
}));
T('STT 32', 'Ảnh chụp mờ vẫn lưu được và xem lại đúng ảnh', 'P3', 'EG', 'Error handling', (t) => ({
  pre: [CB],
  data: 'JPG chụp mờ, chữ khó đọc',
  steps: ['Tải ảnh lên với tên ' + t(), 'Mở tài liệu', 'Tìm theo tên'],
  exp: [[2, 'Hiển thị đúng ảnh gốc; kết quả nhận dạng chữ chỉ ghi nhận, không chấm'], [3, 'Tìm theo tên vẫn ra']],
  don: 'tài liệu',
}));

// ═════════ STT 33 — CHỈ SỐ 5 ═════════
const GHI = 'Ghi trước: số tài liệu trong danh mục (N), số đã số hóa (M), tỉ lệ theo tài liệu, tỉ lệ theo lớp. Không ai khác thêm tài liệu trong lúc chạy';
G('HLK', 'STT 33 Tỉ lệ số hóa › [EP] Happy path');
T('STT 33; TT 42 chỉ số 05; D-33 (Q-EL-88); D-31', 'Thêm vào danh mục, đánh dấu đã số hóa và tỉ lệ theo tài liệu cập nhật', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [BGD, 'Mở được màn tỉ lệ số hóa (chỉ số 5)', GHI],
  steps: [`Thêm tài liệu ${t()} vào danh mục, chưa đánh dấu số hóa; lưu và xem tỉ lệ`, 'Tải file PDF lên cho tài liệu đó, đánh dấu đã số hóa; lưu', 'Tải lại màn tỉ lệ, mở đường dẫn của tài liệu'],
  exp: [[1, 'Danh mục có N+1 tài liệu, đã số hóa vẫn M'], [3, 'Đã số hóa M+1 trên N+1; tài liệu có tệp và đường dẫn mở được. Tỉ lệ theo tài liệu = (M+1)/(N+1)×100 (đã số hóa / tổng tài liệu trong danh mục — D-33); cách làm tròn: ghi số hiển thị, không chấm (D-31)']],
  don: 'tài liệu',
}));
G('HLK', 'STT 33 Tỉ lệ số hóa › [DT] Cách tính');
T('STT 33', 'Bỏ đánh dấu số hóa thì số đã số hóa giảm lại', 'P1', 'DT', 'State transition', (t) => ({
  pre: [BGD, GHI, `Thêm tài liệu ${t()} vào danh mục, có file, đã đánh dấu số hóa (đang là M+1 trên N+1)`],
  steps: ['Bỏ đánh dấu đã số hóa, lưu', 'Tải lại màn tỉ lệ'],
  exp: [[2, 'Số đã số hóa về M, tổng vẫn N+1; tỉ lệ theo tài liệu giảm so với trước khi bỏ dấu']],
  don: 'tài liệu',
}));
T('STT 33; D-33 (Q-EL-88)', 'Lớp có thêm tài liệu số được tính vào tỉ lệ theo lớp học', 'P1', 'DT', 'Cross-module', (t) => ({
  pre: [BGD, `Đã tạo lớp ${t('LOP')} chưa gắn tài liệu`, 'Ghi số lớp có tài liệu số / tổng số lớp mà màn đang dùng'],
  steps: [`Tải PDF ${t('TL')} lên, gắn lớp vừa tạo, đánh dấu đã số hóa`, 'Mở lại màn tỉ lệ', `Gắn thêm tài liệu số thứ hai ${t('TL2')} vào cùng lớp, mở lại màn`],
  exp: [[2, 'Số lớp có tài liệu số tăng 1. Tỉ lệ theo lớp chỉ hiển thị thêm, không dùng để kết luận chỉ số 5 (D-33): ghi tử số, mẫu số; phạm vi lớp trong mẫu số không chấm'], [3, 'Số lớp có tài liệu số không tăng thêm']],
  don: 'tài liệu TL, TL2 → lớp → điểm học → khóa học → chương trình',
}));
T('STT 33; TT 42 chỉ số 05; D-33 (Q-EL-88); D-31', 'Trạng thái đạt/chưa đạt khớp ngưỡng của nhóm xã', 'P1', 'DT', 'Business rule', () => ({
  pre: [BGD, 'Xã đã được gán nhóm và ngưỡng chỉ số 5 chưa bị tỉnh đặt cao hơn (nhóm 1: 70%, nhóm 2: 50%, nhóm 3: 30%); chưa gán nhóm thì Blocked'],
  steps: ['Mở màn tỉ lệ số hóa, đọc nhóm xã, ngưỡng, hai tỉ lệ, trạng thái', 'Đối chiếu tỉ lệ theo tài liệu với ngưỡng và trạng thái'],
  exp: [[1, 'Hiển thị ngưỡng đúng theo nhóm xã'], [2, 'Kết luận theo tỉ lệ đã số hóa / tổng tài liệu trong danh mục: ≥ ngưỡng → «đạt», < ngưỡng → «chưa đạt»; tỉ lệ theo lớp nằm phía nào cũng không đổi kết luận (D-33). Sát ngưỡng do làm tròn thì ghi số, không chấm (D-31)']],
}));
G('HLK', 'STT 33 Tỉ lệ số hóa › [EG] Thiếu file');
T('STT 33; D-33 (Q-EL-88)', 'Tài liệu chưa có tệp không được tính là đã số hóa', 'P2', 'EG', 'Validation', (t) => ({
  pre: [BGD, GHI, `Thêm tài liệu ${t()} vào danh mục, không có file`],
  steps: ['Đánh dấu đã số hóa, lưu', 'Mở lại màn tỉ lệ'],
  exp: [[1, 'Hệ thống chặn lúc lưu, hoặc lưu nhưng không ghi nhận là đã số hóa (ghi cách xử lý): «đã số hóa» phải có tệp và đường dẫn (D-33). Không lỗi máy chủ'], [2, 'Số đã số hóa vẫn M trên tổng N+1']],
  don: 'tài liệu',
}));
G('HLK', 'STT 33 Tỉ lệ số hóa › [AUTHZ] Vai trò');
T('STT 33; D-33 (Q-EL-45)', 'Cán bộ Trung tâm không thêm, đánh dấu được trên danh mục số hóa', 'P2', 'AUTHZ', 'Permission', (t) => ({
  pre: ['BGD_A mở được màn tỉ lệ số hóa và thấy thao tác thêm (đối chứng), chép URL', 'Có CB_A'],
  steps: ['Đăng nhập CB_A, mở menu và URL màn tỉ lệ số hóa', `Nếu còn cách thêm: thêm tài liệu ${t()} và lưu`, `BGD_A tìm ${t()} trong danh mục`],
  exp: [[1, 'Không có thao tác thêm, đánh dấu số hóa (STT 33 chỉ ghi «Ban giám đốc» — D-33). Xem được hay bị chặn xem: ghi nhận, không chấm'], [2, 'Không mở được form hoặc lưu bị chặn'], [3, '0 dòng']],
  don: 'tài liệu (nếu đã lưu)',
}));

// ═════════ STT 34 — LIÊN KẾT HỌC LIỆU ═════════
G('HLN', 'STT 34 Liên kết nguồn chính thống › [EP] Happy path');
T('STT 34', 'Tạo liên kết tài liệu nguồn chính thống và gắn vào lớp', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [BGD, LOP(t)],
  data: 'URL công khai đang mở được của một nguồn chính thống (Bình dân học vụ số hoặc khuyến nông), ghi URL thật khi chạy',
  steps: [`Tạo liên kết tên ${t('LK')} với URL đã chọn`, 'Gắn liên kết vào lớp, lưu', 'Mở lớp, bấm liên kết'],
  exp: [[2, 'Lớp hiển thị liên kết đúng tên'], [3, 'Mở đúng URL đã nhập']],
  don: 'liên kết → ' + DONLOP,
}));
G('HLN', 'STT 34 Liên kết nguồn chính thống › [EG] Sửa, gỡ và URL sai');
T('STT 34', 'Sửa URL của liên kết thì lớp mở URL mới', 'P2', 'EG', 'Positive', (t) => ({
  pre: [BGD, LOP(t), `Đã tạo liên kết ${t('LK')} (URL1) và gắn vào lớp`],
  data: 'URL1 → URL2: hai trang công khai khác nhau',
  steps: ['Sửa liên kết sang URL2, lưu', 'Mở lớp, bấm liên kết'],
  exp: [[2, 'Mở URL2']],
  don: 'liên kết → ' + DONLOP,
}));
T('STT 34; D-33 (Q-EL-107)', 'Gỡ liên kết khỏi lớp', 'P2', 'EG', 'State transition', (t) => ({
  pre: [BGD, LOP(t), `Đã tạo liên kết ${t('LK')} và gắn vào lớp (đang mở được)`],
  steps: ['Gỡ liên kết khỏi lớp, lưu', 'Tải lại lớp, tìm mục liên kết và thử mở', 'Mở danh sách liên kết của Trung tâm'],
  exp: [[2, 'Lớp không mở được nội dung của liên kết nữa; mục đó hiện «Đã gỡ / đã thu hồi» (D-33; chép nguyên văn nhãn)'], [3, 'Liên kết gốc còn hay không: ghi nhận, không chấm']],
  don: 'liên kết → ' + DONLOP,
}));
T('STT 34', 'Không lưu liên kết có URL sai định dạng', 'P2', 'EG', 'Validation', (t) => ({
  pre: [BGD],
  data: 'URL sai: «khuyen nong chan nuoi»; đối chứng: https://example.com',
  steps: [`Tạo liên kết ${t('SAI')} với URL sai, lưu`, `Tạo liên kết ${t('DUNG')} với URL đối chứng, lưu`],
  exp: [[1, '[ASSUMPTION — error guessing] Không lưu, có báo lỗi tại ô URL'], [2, 'Lưu được']],
  don: 'liên kết',
}));

// ═════════ STT 35 — HỌC LIỆU TỈNH (phía Trung tâm) ═════════
const PH = (t, x = 'HL') => `SO_A tạo và phát hành học liệu ${t(x)} (PDF, lĩnh vực L1, chủ đề C1, Tiếng Việt)`;
G('HLN', 'STT 35 Học liệu dùng chung › [EP] Happy path');
T('STT 35; STT 69', 'Tra cứu học liệu tỉnh và chọn dùng trong lớp của Trung tâm', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [PH(t), LOP(t), BGD],
  steps: ['Mở mục học liệu tỉnh của Trung tâm (chép nguyên văn nhãn menu), tìm theo tên học liệu', 'Mở xem học liệu', 'Chọn dùng cho lớp, lưu', 'Mở lớp'],
  exp: [[1, 'Thấy học liệu Sở vừa phát hành'], [2, 'Xem được nội dung'], [4, 'Lớp có học liệu đó']],
  don: 'gắn lớp → ' + DONLOP + ' → SO_A thu hồi, xóa học liệu',
}));
T('STT 35', 'Lọc học liệu tỉnh theo lĩnh vực, chủ đề và ngôn ngữ', 'P1', 'EP', 'Positive', (t) => ({
  pre: [`SO_A phát hành 2 học liệu: ${t('A')} (lĩnh vực L1, chủ đề C1, Tiếng Việt), ${t('B')} (lĩnh vực L2, chủ đề C2, tiếng dân tộc)`, BGD],
  steps: [`Tìm theo ${t()}`, 'Lọc lĩnh vực L1', 'Đổi sang lọc chủ đề C2', 'Đổi sang lọc ngôn ngữ tiếng dân tộc của B'],
  exp: [[1, 'Thấy A và B'], [2, 'Chỉ A'], [3, 'Chỉ B'], [4, 'Chỉ B']],
  don: 'SO_A thu hồi, xóa A, B',
}));
G('HLN', 'STT 35 Học liệu dùng chung › [ST] Phát hành và thu hồi');
T('STT 35; STT 69', 'Trung tâm không thấy học liệu Sở chưa phát hành', 'P1', 'ST', 'Business rule', (t) => ({
  pre: [`SO_A lưu học liệu ${t('NHAP')} chưa phát hành và phát hành ${t('PH')} (đối chứng)`, BGD],
  steps: [`Mở mục học liệu tỉnh, tìm theo ${t()}`],
  exp: [[1, 'Thấy bản PH, không thấy bản NHAP']],
  don: 'SO_A thu hồi, xóa hai học liệu',
}));
T('STT 35; D-33 (Q-EL-107, Q-EL-110)', 'Sở thu hồi học liệu thì lớp đã gắn không mở được nội dung nữa', 'P2', 'ST', 'Cross-module', (t) => ({
  pre: [PH(t), LOP(t), 'BGD_A gắn học liệu vào lớp và mở được nội dung (đối chứng)'],
  steps: ['SO_A thu hồi học liệu', `BGD_A tìm ${t('HL')} trong mục học liệu tỉnh, thử chọn cho lớp`, 'BGD_A mở lớp, bấm học liệu đã gắn'],
  exp: [[2, 'Không chọn mới được (D-33)'], [3, 'Không mở được nội dung; mục hiện «Đã gỡ / đã thu hồi» (D-33; chép nguyên văn nhãn); không lỗi máy chủ']],
  don: DONLOP + ' → học liệu',
}));
T('STT 35; STT 97', 'Người học trong lớp xem được học liệu tỉnh đã chọn', 'P1', 'ST', 'Cross-module', (t) => ({
  pre: [PH(t), LOP(t), DAN(t), GHIDANH(), 'BGD_A chọn học liệu cho lớp'],
  steps: ['Đăng nhập DAN_A, mở lớp của mình', 'Mở học liệu'],
  exp: [[1, 'Thấy học liệu đúng tên trong lớp'], [2, 'Xem được nội dung']],
  don: DONLOP + ' → SO_A thu hồi, xóa học liệu',
}));

// ═════════ STT 36 — TRANG THÔNG TIN ═════════
const HOANNGUYEN = 'Trước khi sửa, chép nguyên văn nội dung hiện tại vào ghi chú lượt chạy';
G('HLT', 'STT 36 Trang thông tin › [EP] Happy path');
T('STT 36; TT 42 chỉ số 04', 'Cập nhật giới thiệu, người quản trị và liên hệ rồi thấy trên portal', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [BGD, HOANNGUYEN, 'Cửa sổ ẩn danh mở portal Trung tâm'],
  data: `Giới thiệu: thêm đoạn ${t('GT')}; người quản trị: ${t('QTV')}, chức vụ «Cán bộ quản trị», số điện thoại thử; liên hệ: địa chỉ ${t('DC')}`,
  steps: ['Mở quản trị trang thông tin, sửa theo Test Data', 'Lưu (công bố nếu có bước công bố)', 'Portal: mở trang giới thiệu / liên hệ, tải lại'],
  exp: [[3, 'Hiển thị đúng đoạn giới thiệu, họ tên, chức vụ, số điện thoại người quản trị và địa chỉ đã nhập, đủ dấu']],
  don: '!khôi phục nguyên văn giới thiệu, người quản trị, liên hệ đã chép, lưu; portal tải lại đối chiếu khớp bản đã chép',
}));
T('STT 36', 'Cập nhật đội ngũ và hiển thị trên portal', 'P1', 'EP', 'Positive', (t) => ({
  pre: [BGD, 'Cửa sổ ẩn danh mở portal Trung tâm'],
  data: `Thành viên đội ngũ: ${t('GV')}, chức danh «Giáo viên»`,
  steps: ['Thêm thành viên vào mục đội ngũ, lưu', 'Portal: mở mục đội ngũ', 'BGD_A xóa thành viên vừa thêm; portal tải lại'],
  exp: [[2, 'Có thành viên đúng tên, chức danh'], [3, 'Không còn thành viên đó, các thành viên khác giữ nguyên']],
  don: 'thành viên đội ngũ (nếu còn)',
}));
G('HLT', 'STT 36 Trang thông tin › [CROSS-A] Số liệu tự cập nhật');
T('STT 36; D-24; D-35 (Q-EL-108)', 'Danh mục khóa học tự cập nhật theo lĩnh vực và trạng thái', 'P1', 'CROSS-A', 'Cross-module', (t) => ({
  pre: [BGD, 'Cửa sổ ẩn danh mở portal Trung tâm'],
  steps: [`Dựng và công bố lớp ${t('SAP')} (buổi đầu D+3) và lớp ${t('DANG')} (hình thức Trực tuyến, buổi hôm nay, S = hiện tại + 10 phút, dài 60 phút, giáo viên GV_A), hai khóa học khác tên`, 'Chờ qua giờ S; portal mở danh mục khóa học, đặt «Tình trạng» = «Tất cả», lọc đúng lĩnh vực (nhãn trên build: «Chủ đề») của hai lớp', 'GV_A kết thúc lớp DANG; portal tải lại danh mục «Khóa học» (danh sách để đăng ký)', 'Portal: mở danh sách tên khóa học đã triển khai trong năm'],
  exp: [[2, 'SAP ở trạng thái sắp mở/đang mở đăng ký, DANG ở trạng thái đang học (chép nguyên văn nhãn)'], [3, 'SAP không đổi; DANG không còn trong danh sách lớp để đăng ký (D-24, D-35)'], [4, 'Tên khóa học của lớp DANG vẫn có trong danh sách đã triển khai trong năm (D-35; chỉ số 4). Danh sách chỉ là dữ liệu mẫu cố định (D-14) thì vế này Blocked']],
  don: DONLOP,
}));
T('STT 36; TT 42 chỉ số 04; D-35 (Q-EL-108); D-20', 'Tên khóa học đã triển khai trong năm tự vào danh sách và vẫn còn sau khi lớp bị khóa', 'P1', 'CROSS-A', 'Cross-module', (t) => ({
  pre: [BGD, 'Cửa sổ ẩn danh mở portal Trung tâm, mục thống kê khóa học trên nền tảng số trong năm'],
  steps: [`Tạo lớp hình thức Trực tuyến ${t('LOP')}, giáo viên GV_A, buổi hôm nay (S = hiện tại + 10 phút, dài 60 phút), công bố`, 'Qua giờ S, portal tải lại danh sách tên khóa học trong năm', 'GV_A kết thúc lớp, BGD_A khóa lớp', 'Portal: tải lại danh sách đã triển khai trong năm; mở «Khóa học», đặt «Tình trạng» = «Tất cả», tìm lớp'],
  exp: [[2, 'Danh sách có tên khóa học của lớp vừa tạo, không cần nhập tay. Danh sách chỉ là dữ liệu mẫu cố định (D-14) thì ghi Blocked, không Failed'], [4, 'Danh sách đã triển khai trong năm vẫn có tên khóa học; danh sách lớp để đăng ký không còn lớp đã khóa (D-35)']],
  don: DONLOP,
}));
T('STT 36; D-14; D-17; D-18; D-30', 'Ghi nhận số lượt người học trong năm học trên trang sau khi có người đi học', 'P1', 'CROSS-A', 'Business rule', (t) => ({
  pre: [BGD, LOPNAY(t), DAN(t), GHIDANH(), 'DAN_A trong độ tuổi 15–60, thuộc xã của Trung tâm', 'Ghi số lượt năm học L đang hiện trên portal; không ai khác điểm danh trong lúc chạy'],
  steps: ['Chờ qua giờ S; GV_A đánh dấu DAN_A «Có mặt», lưu, tải lại phiếu', 'Portal: tải lại trang thông tin'],
  exp: [[1, 'DAN_A giữ trạng thái «Có mặt»'], [2, 'Số liệu portal trên UAT là dữ liệu mẫu (D-14, D-30): ghi số đo L và số sau, không chấm giá trị. Không trang trắng, không lỗi máy chủ']],
  don: DONLOP,
}));
G('HLT', 'STT 36 Trang thông tin › [AUTHZ] Vai trò');
T('STT 36; D-33 (Q-EL-45)', 'Cán bộ Trung tâm không sửa được trang thông tin', 'P2', 'AUTHZ', 'Permission', () => ({
  pre: ['BGD_A mở được màn quản trị trang và thấy nút lưu (đối chứng), chép URL', 'Có CB_A'],
  steps: ['Đăng nhập CB_A, tìm menu quản trị trang', 'Dán URL đã chép, tìm nút sửa / lưu / công bố; không bấm lưu'],
  exp: [[1, 'Không có thao tác quản trị trang (STT 36 chỉ ghi «Ban giám đốc» — D-33); có menu chỉ xem hay không: ghi nhận'], [2, 'Bị chặn hoặc chỉ xem, không có nút sửa / lưu / công bố']],
}));

// ═════════ STT 37 — TIN TỨC, THÔNG BÁO ═════════
const TIN = (t, x = 'TIN') => `BGD_A soạn và công bố tin ${t(x)}`;
G('HLT', 'STT 37 Tin, thông báo › [EP] Happy path');
T('STT 37', 'Soạn, công bố tin hoạt động và thấy trên portal', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [BGD, 'Cửa sổ ẩn danh mở portal Trung tâm'],
  data: `Tiêu đề ${t()}; nội dung 2 đoạn tiếng Việt có dấu, 1 ảnh`,
  steps: ['Tạo tin theo Test Data, lưu nháp; portal tìm tiêu đề', 'Gửi duyệt rồi công bố bằng BGD_A', 'Portal: mở mục tin tức, mở bài'],
  exp: [[1, 'Portal không có bài'], [3, 'Bài hiện đúng tiêu đề, nội dung, ảnh']],
  don: 'tin',
}));
T('STT 37', 'Gửi thông báo tới một lớp, đúng người trong lớp nhận qua ứng dụng', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [LOP(t), DAN(t, 'DAN_A'), DAN(t, 'DAN_B'), GHIDANH('DAN_A'), 'DAN_B không đăng ký lớp', BGD],
  data: `Tiêu đề thông báo ${t()}; kênh: ứng dụng`,
  steps: ['Soạn thông báo, chọn người nhận là lớp của case, gửi', 'Đăng nhập DAN_A, mở thông báo', 'Đăng nhập DAN_B, mở thông báo'],
  exp: [[2, 'Có thông báo đúng tiêu đề, nội dung'], [3, 'Không có thông báo đó']],
  don: 'thông báo → ' + DONLOP,
}));
T('STT 37; STT 91', 'Gửi thông báo tới một thôn, người thôn khác không nhận', 'P1', 'EP', 'Positive', (t) => ({
  pre: ['Hai thôn thử T1, T2 của xã, không có người nhận ngoài dữ liệu mẫu', DAN(t, 'DAN_A') + ', thôn T1', DAN(t, 'DAN_B') + ', thôn T2', 'Tài khoản không khai được thôn thì Blocked', BGD],
  steps: ['Soạn thông báo ' + t() + ', chọn người nhận là thôn T1, kênh ứng dụng, gửi', 'DAN_A mở thông báo', 'DAN_B mở thông báo'],
  exp: [[2, 'Có thông báo'], [3, 'Không có thông báo']],
  don: 'thông báo → hồ sơ, tài khoản',
}));
G('HLT', 'STT 37 Tin, thông báo › [ST] Duyệt, sửa, gỡ');
T('STT 37; D-33 (Q-EL-06); MVP Q14', 'Sửa bài đã công bố, portal giữ bản cũ khi bản mới chờ duyệt', 'P1', 'ST', 'State transition', (t) => ({
  pre: [BGD, TIN(t)],
  steps: ['Sửa nội dung: thêm câu «Bản cập nhật <RUN_ID>», gửi duyệt, chưa duyệt', 'Portal (ẩn danh): mở bài', 'BGD_A duyệt và công bố; portal tải lại'],
  exp: [[2, 'Vẫn là nội dung cũ, chưa có câu mới'], [3, 'Có câu mới']],
  don: 'tin',
}));
T('STT 37; D-33 (Q-EL-06)', 'Gỡ bài đã công bố thì portal không còn bài, bài «Đã gỡ» và đăng lại được', 'P1', 'ST', 'State transition', (t) => ({
  pre: [BGD, TIN(t)],
  steps: ['Portal (ẩn danh): mở bài, chép URL', 'BGD_A gỡ bài', 'Portal: tìm bài và mở URL đã chép', 'BGD_A tìm bài trong màn quản trị', 'Sửa bài: thêm câu «Đăng lại <RUN_ID>», gửi duyệt, BGD_A công bố; portal tải lại'],
  exp: [[1, 'Xem được'], [3, 'Không còn bài trong danh sách; URL không hiện nội dung'], [4, 'Bài còn trong quản trị, trạng thái «Đã gỡ» (D-33)'], [5, 'Sửa và gửi duyệt lại được; công bố xong portal hiện bài có câu mới']],
  don: 'tin',
}));
G('HLT', 'STT 37 Tin, thông báo › [EG] Bỏ trống, âm thanh, đa kênh, nhắc lịch');
T('STT 37', 'Không công bố được tin trống tiêu đề', 'P2', 'EG', 'Validation', (t) => ({
  pre: [BGD],
  data: `Tiêu đề: trống; nội dung: ${t('ND')}`,
  steps: ['Đọc dấu * của tiêu đề; điền hợp lệ các trường khác, để trống tiêu đề, bấm lưu/gửi duyệt', 'Xem danh sách quản trị và portal, tìm theo chuỗi trong nội dung', `Nhập tiêu đề ${t()}, gửi duyệt và công bố; portal tìm bài (đối chứng)`],
  exp: [[1, 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường tiêu đề, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION] Bị chặn, có báo lỗi tại ô tiêu đề'], [2, 'Portal không có bài trống tiêu đề. Có * → danh sách quản trị không có bản ghi; không có * → giữ [ASSUMPTION] Danh sách quản trị không có bản ghi'], [3, 'Bài có tiêu đề công bố được và hiện trên portal']],
  don: 'tin (kể cả bản trống tiêu đề, nhận theo chuỗi trong nội dung)',
}));
T('STT 37', 'Tạo tệp âm thanh từ thông báo để phát loa truyền thanh', 'P1', 'EG', 'Output conformance', (t) => ({
  pre: [BGD],
  data: `Nội dung: «Trung tâm khai giảng lớp Tin học lúc 19 giờ tại nhà văn hóa thôn.» Tiêu đề ${t()}`,
  steps: ['Soạn thông báo, chọn tạo tệp âm thanh', 'Tải tệp về', 'Mở tệp bằng trình phát nhạc và nghe'],
  exp: [[2, 'Tải được tệp âm thanh dung lượng lớn hơn 0 (ghi định dạng)'], [3, 'Phát được, đọc tiếng Việt đúng nội dung đã soạn']],
  don: 'thông báo, tệp âm thanh',
}));
T('STT 37; Q-EL-109', 'Ghi nhận trạng thái gửi qua SMS, Zalo OA, Tammi OA', 'P2', 'EG', 'Error handling', (t) => ({
  pre: [LOP(t), DAN(t), GHIDANH(), 'Số điện thoại của DAN_A là số thử của QA, không phải số người thật', BGD],
  data: `Thông báo ${t()}; kênh: SMS, Zalo OA, Tammi OA`,
  steps: ['Soạn thông báo cho lớp, chọn ba kênh, gửi', 'Mở lịch sử gửi'],
  exp: [[2, '[PENDING Q-EL-109] Chép trạng thái từng kênh; kênh chưa cấu hình không được báo «đã gửi»  [ASSUMPTION]']],
  don: 'thông báo → ' + DONLOP,
}));
T('STT 37; STT 13; D-31', 'Người học được tự động nhắc lịch trước buổi học', 'P1', 'EG', 'Cross-module', (t) => ({
  pre: [LOP(t), DAN(t), GHIDANH()],
  data: 'Buổi học D+1 08:00; thời điểm nhắc: ghi số đo, không chấm (D-31)',
  steps: ['Không soạn thông báo thủ công', 'Từ lúc ghi danh đến 08:00 ngày D+1, DAN_A mở thông báo'],
  exp: [[2, 'Có thông báo nhắc đúng lớp, ngày, giờ trước khi buổi bắt đầu (ghi thời điểm nhận và khoảng cách tới giờ học; không chấm thời điểm nhắc — D-31)']],
  don: DONLOP,
}));

// ═════════ STT 69 — KHO HỌC LIỆU TỈNH ═════════
G('HLS', 'STT 69 Học liệu toàn tỉnh › [EP] Happy path');
T('STT 69', 'Sở biên soạn, kiểm duyệt và phát hành tài liệu dùng chung', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [SO],
  data: 'PDF 2 trang; lĩnh vực L1; ngôn ngữ Tiếng Việt',
  steps: [`Mở «Học liệu tỉnh», tạo học liệu ${t()} theo Test Data, lưu`, 'Kiểm duyệt rồi phát hành', 'Đăng nhập BGD_A, mở mục học liệu tỉnh, tìm theo tên và mở'],
  exp: [[2, 'Học liệu ở trạng thái đã phát hành (chép nguyên văn nhãn)'], [3, 'Trung tâm thấy đúng tên, ngôn ngữ và xem được nội dung']],
  don: 'SO_A thu hồi, xóa học liệu',
}));
T('STT 69', 'Phát hành được video ngắn và tệp âm thanh', 'P1', 'EP', 'Positive', (t) => ({
  pre: [SO],
  data: 'MP4 khoảng 30 giây; MP3 khoảng 30 giây; ngôn ngữ tiếng dân tộc',
  steps: [`Tạo ${t('VIDEO')} với MP4, phát hành`, `Tạo ${t('AUDIO')} với MP3, phát hành`, 'BGD_A mở hai học liệu, bấm phát'],
  exp: [[3, 'Video và âm thanh phát được trên trình duyệt, đúng ngôn ngữ đã gắn']],
  don: 'SO_A thu hồi, xóa hai học liệu',
}));
G('HLS', 'STT 69 Học liệu toàn tỉnh › [ST] Kiểm duyệt');
T('STT 69; D-33 (Q-EL-110)', 'Từ chối kiểm duyệt thì học liệu về «Nháp» kèm lý do', 'P1', 'ST', 'State transition', (t) => ({
  pre: ['SO_A có quyền kiểm duyệt của Sở (không có → Blocked)', `SO_A phát hành học liệu ${t('DC')} (đối chứng)`, SO, `Tạo học liệu ${t()} và gửi kiểm duyệt`],
  steps: ['Người có quyền kiểm duyệt (đủ quyền thì tự duyệt được) chọn từ chối, ghi lý do «QA-AUTOTEST thiếu nguồn»', 'Mở lại học liệu vừa bị từ chối', `BGD_A tìm theo ${t()}`],
  exp: [[1, 'Từ chối được, có chỗ ghi lý do'], [2, 'Trạng thái «Nháp», hiện đúng lý do đã ghi (D-33)'], [3, 'Thấy bản DC, không thấy học liệu bị từ chối']],
  don: 'SO_A thu hồi, xóa học liệu',
}));
T('STT 69; D-33 (Q-EL-110)', 'Thu hồi học liệu: trạng thái «Đã thu hồi», Trung tâm không chọn mới được', 'P2', 'ST', 'State transition', (t) => ({
  pre: [PH(t), LOP(t)],
  steps: ['BGD_A tìm thấy học liệu và chọn được cho lớp (đối chứng, không lưu)', 'SO_A thu hồi', 'SO_A mở lại học liệu', 'BGD_A tìm lại, thử chọn cho lớp'],
  exp: [[1, 'Thấy, chọn được'], [3, 'Trạng thái «Đã thu hồi» (D-33)'], [4, 'Không chọn mới được: không còn trong danh sách chọn hoặc bị chặn chọn']],
  don: DONLOP + ' → học liệu',
}));
G('HLS', 'STT 69 Học liệu toàn tỉnh › [EG] Thiếu ngôn ngữ');
T('STT 69', 'Không phát hành được học liệu chưa gắn ngôn ngữ', 'P2', 'EG', 'Validation', (t) => ({
  pre: [SO],
  data: 'Đủ tên, file, lĩnh vực; bỏ trống ngôn ngữ',
  steps: [`Đọc dấu * của ngôn ngữ; tạo học liệu ${t()} đủ tên, file, lĩnh vực, bỏ trống ngôn ngữ, lưu và phát hành`, 'Chọn ngôn ngữ Tiếng Việt, lưu và phát hành'],
  exp: [[1, 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường ngôn ngữ, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION] Bị chặn tại trường ngôn ngữ (STT 69: mỗi học liệu được gắn ngôn ngữ)'], [2, 'Phát hành được']],
  don: 'học liệu',
}));
G('HLS', 'STT 69 Học liệu toàn tỉnh › [AUTHZ] Domain Sở');
T('STT 69; D-13', 'Tài khoản Trung tâm không vào được kho biên soạn trên domain Sở', 'P0', 'AUTHZ', 'Permission', () => ({
  pre: ['SO_A đăng nhập domain Sở được (đối chứng), chép URL màn biên soạn rồi đăng xuất', 'Có BGD_A'],
  steps: ['Mở URL đã chép, đăng nhập BGD_A'],
  exp: [[1, 'Không vào được màn biên soạn/phát hành học liệu tỉnh']],
}));

// ═════════ STT 70 — NGÔN NGỮ ═════════
const NN = (t) => `SO_A thêm ngôn ngữ ${t('NN')} vào danh mục`;
G('HLS', 'STT 70 Danh mục ngôn ngữ › [EP] Happy path');
T('STT 70', 'Thêm ngôn ngữ và dùng được khi tạo học liệu', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [SO],
  steps: [`Mở «Ngôn ngữ học liệu», thêm ${t('NN')}, lưu`, 'Tạo học liệu ' + t('HL') + ', chọn ngôn ngữ vừa thêm, phát hành', 'BGD_A lọc mục học liệu tỉnh theo ngôn ngữ đó'],
  exp: [[1, 'Ngôn ngữ có trong danh mục'], [2, 'Chọn được ngôn ngữ'], [3, 'Ra đúng học liệu vừa tạo']],
  don: 'học liệu → ngôn ngữ',
}));
G('HLS', 'STT 70 Danh mục ngôn ngữ › [CROSS-A] Thống kê');
T('STT 70; D-31', 'Số học liệu theo ngôn ngữ tăng, giảm theo học liệu của ngôn ngữ đó', 'P1', 'CROSS-A', 'Business rule', (t) => ({
  pre: [SO, NN(t)],
  steps: ['Đọc thống kê của ngôn ngữ vừa thêm', `Tạo và phát hành 2 học liệu ${t('A')}, ${t('B')} thuộc ngôn ngữ đó; xem thống kê`, 'Thu hồi và xóa A; xem thống kê', `Lưu học liệu nháp ${t('C')} thuộc ngôn ngữ đó, không phát hành; xem thống kê`],
  exp: [[1, '0'], [2, '2'], [3, '1'], [4, 'Ghi số hiển thị (có đếm học liệu nháp không); phạm vi thống kê chỉ ghi nhận, không chấm (D-31)']],
  don: 'học liệu → ngôn ngữ',
}));
G('HLS', 'STT 70 Danh mục ngôn ngữ › [ST] Sửa, xóa, trùng tên');
T('STT 70', 'Đổi tên ngôn ngữ thì học liệu hiện tên mới', 'P2', 'ST', 'Cross-module', (t) => ({
  pre: [SO, NN(t), `Phát hành học liệu ${t('HL')} thuộc ngôn ngữ đó`],
  steps: [`Sửa tên ngôn ngữ thành ${t('NN-MOI')}`, 'Mở học liệu và bộ lọc ngôn ngữ'],
  exp: [[2, 'Hiện tên mới, không còn tên cũ; thống kê vẫn 1']],
  don: 'học liệu → ngôn ngữ',
}));
T('STT 70; D-31', 'Xóa ngôn ngữ chưa có học liệu nào', 'P2', 'ST', 'State transition', (t) => ({
  pre: [SO, NN(t)],
  steps: ['Xóa ngôn ngữ vừa thêm', 'Mở form tạo học liệu, xem danh sách ngôn ngữ'],
  exp: [[2, 'Không còn ngôn ngữ đó; không có nút xóa thì ghi nhận (D-31)']],
  don: 'ngôn ngữ (nếu còn)',
}));
T('STT 70; D-31', 'Xóa ngôn ngữ đang có học liệu không làm hỏng học liệu', 'P1', 'ST', 'Negative', (t) => ({
  pre: [SO, NN(t), `Phát hành học liệu ${t('HL')} thuộc ngôn ngữ đó`],
  steps: ['Xóa ngôn ngữ', 'Mở học liệu', 'Mở form tạo học liệu, xem danh sách ngôn ngữ'],
  exp: [[1, 'Chặn xóa hoặc ẩn ngôn ngữ đều đạt; ghi cách xử lý (D-31). Không lỗi máy chủ'], [2, 'Học liệu vẫn mở và xem được nội dung'], [3, 'Bị chặn ở bước 1: ngôn ngữ vẫn còn. Không bị chặn: ngôn ngữ không còn để chọn cho học liệu mới']],
  don: 'học liệu → ngôn ngữ',
}));
G('HLS', 'STT 70 Danh mục ngôn ngữ › [EG] Trùng tên');
T('STT 70; D-31', 'Không thêm được ngôn ngữ trùng tên', 'P2', 'EG', 'Validation', (t) => ({
  pre: [SO, NN(t)],
  steps: ['Thêm lần nữa đúng tên vừa tạo, lưu', 'Xem danh mục'],
  exp: [[1, 'Bị chặn, chép nguyên văn thông báo (D-31)'], [2, 'Chỉ 1 dòng mang tên đó']],
  don: 'ngôn ngữ (mọi dòng của case)',
}));

// ═════════ STT 71 — MẪU ═════════
G('HLS', 'STT 71 Mẫu của tỉnh › [EP] Happy path ba loại mẫu');
for (const [loai, pri] of [['Kế hoạch mẫu', 'P0'], ['Chuyên đề', 'P1'], ['Mẫu lớp học', 'P1']]) {
  T('STT 71; STT 8', `Ban hành ${loai.toLowerCase()} và Trung tâm thấy được`, pri, 'EP', 'Happy path', (t) => ({
    pre: [SO],
    data: `Loại: ${loai}; tên ${t()}; chuyên đề «Tin học»; trường bắt buộc khác điền giá trị thử, chép lại`,
    steps: ['Mở «Mẫu kế hoạch», chọn «Ban hành mẫu»', 'Chọn loại, nhập tên, chuyên đề theo Test Data, ban hành', 'Đăng nhập BGD_A, mở mẫu của tỉnh, mở mẫu vừa ban hành'],
    exp: [[2, 'Mẫu ở tab «Đang hiệu lực», đúng loại'], [3, 'Thấy đúng tên, loại và nội dung đã nhập']],
    don: 'SO_A thu hồi, xóa mẫu',
  }));
}
G('HLS', 'STT 71 Mẫu của tỉnh › [ST] Thu hồi');
T('STT 71; D-31', 'Thu hồi mẫu: Trung tâm không chọn được nữa, kế hoạch và lớp đã lập từ mẫu vẫn nguyên', 'P1', 'ST', 'State transition', (t) => ({
  pre: [`SO_A ban hành kế hoạch mẫu ${t('KH')} và mẫu lớp học ${t('MLH')}`],
  steps: [`BGD_A thấy hai mẫu trong danh sách chọn (đối chứng); lập kế hoạch ${t('KHTT')} từ mẫu KH và lớp ${t('LOP')} từ mẫu MLH, chép nội dung đã lưu`, 'SO_A thu hồi hai mẫu', 'BGD_A tải lại danh sách', 'BGD_A mở lại kế hoạch và lớp đã lập từ mẫu'],
  exp: [[1, 'Thấy; lập được kế hoạch và lớp'], [2, 'Mẫu chuyển sang tab «Đã thu hồi»'], [3, 'Không còn chọn được'], [4, 'Kế hoạch và lớp vẫn mở được, không mất dữ liệu so với bước 1; hành vi khác chỉ ghi nhận (D-31)']],
  don: 'lớp, kế hoạch lập từ mẫu → mẫu',
}));
G('HLS', 'STT 71 Mẫu của tỉnh › [EG] Bỏ trống');
T('STT 71', 'Không ban hành được mẫu bỏ trống tên', 'P2', 'EG', 'Validation', (t) => ({
  pre: [SO, 'Ghi số ở ô «Mẫu đang hiệu lực»'],
  data: `Tên: trống; chuyên đề (hoặc ô nội dung): ${t('CD')}`,
  steps: ['Đọc dấu * của tên; chọn «Ban hành mẫu», điền hợp lệ chuyên đề, để trống tên, ban hành', 'Tải lại danh sách'],
  exp: [[1, 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường tên, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION] Bị chặn tại ô tên'], [2, 'Số mẫu đang hiệu lực không đổi']],
  don: '!nếu mẫu trống tên đã lưu (nhận theo chuyên đề ở Test Data) thì thu hồi/xóa đúng bản đó',
}));

// ═════════ STT 90 — DÂN XEM TRUNG TÂM, KHÓA HỌC ═════════
G('HLC', 'STT 90 Trung tâm và khóa học › [EP] Happy path');
T('STT 90', 'Người dân đăng nhập xem giới thiệu Trung tâm và chi tiết khóa học', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [LOP(t), DAN(t)],
  steps: ['Đăng nhập DAN_A trên portal, mở trang giới thiệu Trung tâm', `Mở «Khóa học», đặt «Tình trạng» = «Tất cả», tìm theo ${t('LOP')}`, 'Mở chi tiết khóa học'],
  exp: [[1, 'Hiển thị phần giới thiệu Trung tâm'], [2, 'Có khóa học đúng tên'], [3, 'Đúng lĩnh vực (nhãn trên build: «Chủ đề»), thời gian D+1 08:00–10:00, địa điểm, giáo viên GV_A, hình thức Trực tiếp']],
  don: DONLOP,
}));
T('STT 90; MVP 17', 'Khách chưa đăng nhập tìm và xem được khóa học đã công bố', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [LOP(t), 'Cửa sổ ẩn danh mở portal Trung tâm'],
  steps: [`Mở «Khóa học», đặt «Tình trạng» = «Tất cả», tìm theo ${t('LOP')}`, 'Mở chi tiết'],
  exp: [[1, 'Có khóa học'], [2, 'Xem được chi tiết mà không phải đăng nhập']],
  don: DONLOP,
}));
G('HLC', 'STT 90 Trung tâm và khóa học › [EP] Lọc và tìm');
T('STT 90', 'Lọc khóa học theo lĩnh vực, hình thức và điểm học', 'P1', 'EP', 'Combination', (t) => ({
  pre: [`BGD_A dựng và công bố 2 lớp: ${t('A')} (lĩnh vực L1, Trực tiếp, điểm ${t('D1')}, buổi D+1 08:00–10:00) và ${t('B')} (lĩnh vực L2, Kết hợp, điểm ${t('D2')}, buổi D+2 08:00–10:00 — lệch ngày để không trùng giáo viên, D-26)`, 'Lĩnh vực trên portal hiện nhãn «Chủ đề»'],
  steps: [`Portal ẩn danh: mở «Khóa học», đặt «Tình trạng» = «Tất cả», tìm theo ${t()}`, 'Lọc lĩnh vực L1', 'Xóa lọc, giữ từ khóa, lọc hình thức Kết hợp', 'Xóa lọc, giữ từ khóa, lọc điểm học D1', 'Chọn đồng thời lĩnh vực L1 và hình thức Kết hợp'],
  exp: [[1, 'Thấy A và B'], [2, 'Chỉ A'], [3, 'Chỉ B'], [4, 'Chỉ A'], [5, 'Không có lớp nào của case']],
  don: DONLOP,
}));
T('STT 90', 'Từ khóa không khớp cho kết quả rỗng', 'P2', 'EP', 'Negative', () => ({
  pre: ['Portal có ít nhất 1 khóa học đang hiện (đối chứng)'],
  data: 'Từ khóa: «zzkhongco<RUN_ID>»',
  steps: ['Mở «Khóa học», ghi số khóa', 'Tìm theo từ khóa', 'Xóa từ khóa'],
  exp: [[2, '0 khóa học, không lỗi'], [3, 'Danh sách trở lại số ban đầu']],
}));
G('HLC', 'STT 90 Trung tâm và khóa học › [EG] Chưa công bố');
T('STT 90; D-24', 'Lớp chưa công bố không hiện trên portal', 'P1', 'EG', 'Business rule', (t) => ({
  pre: [`BGD_A tạo lớp ${t('NHAP')} chưa công bố và lớp ${t('CB')} đã công bố (đối chứng)`],
  steps: [`Portal ẩn danh: mở «Khóa học», đặt «Tình trạng» = «Tất cả», tìm theo ${t()}`],
  exp: [[1, 'Thấy lớp CB, không thấy lớp NHAP']],
  don: DONLOP,
}));

// ═════════ STT 91 — DÂN XEM TIN ═════════
G('HLC', 'STT 91 Tin và thông báo › [EP] Happy path');
T('STT 91', 'Người dân xem tin hoạt động, thông báo mở lớp và thông báo của lớp mình', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [LOP(t), DAN(t), GHIDANH(), TIN(t, 'HOATDONG'), TIN(t, 'MOLOP') + ' (loại thông báo mở lớp)', `BGD_A gửi thông báo ${t('RIENG')} cho lớp, kênh ứng dụng`],
  steps: ['Đăng nhập DAN_A trên portal, mở mục tin tức', 'Mở hai bài', 'Mở thông báo của tôi'],
  exp: [[1, 'Có tin hoạt động và thông báo mở lớp của case'], [2, 'Nội dung đúng như đã công bố'], [3, 'Có thông báo riêng của lớp']],
  don: 'tin, thông báo → ' + DONLOP,
}));
G('HLC', 'STT 91 Tin và thông báo › [DT] Phạm vi người nhận');
T('STT 91', 'Khách chưa đăng nhập xem tin công khai nhưng không xem được thông báo gửi riêng lớp', 'P0', 'DT', 'Permission', (t) => ({
  pre: [LOP(t), DAN(t), GHIDANH(), TIN(t), `BGD_A gửi thông báo ${t('RIENG')} chỉ cho lớp, kênh ứng dụng`, 'Cửa sổ ẩn danh mở portal'],
  steps: ['DAN_A đăng nhập, mở thông báo của tôi (đối chứng)', `Cửa sổ ẩn danh: mở mục tin tức, thông báo; tìm ${t()}`],
  exp: [[1, 'Có thông báo RIENG'], [2, 'Thấy tin công khai, không thấy thông báo RIENG']],
  don: 'tin, thông báo → ' + DONLOP,
}));
T('STT 91', 'Người được duyệt vào lớp thấy thông báo của lớp, người bị từ chối không thấy', 'P1', 'DT', 'Business rule', (t) => ({
  pre: [LOP(t), DAN(t, 'DAN_A'), DAN(t, 'DAN_B'), 'DAN_A và DAN_B đăng ký lớp; BGD_A duyệt DAN_A, từ chối DAN_B'],
  steps: [`BGD_A gửi thông báo ${t('RIENG')} cho lớp`, 'DAN_A mở thông báo', 'DAN_B mở thông báo'],
  exp: [[2, 'Có'], [3, 'Không có']],
  don: 'thông báo → ' + DONLOP,
}));
T('STT 91; D-33 (Q-EL-06)', 'Bài nháp chưa công bố không hiện cho người dân', 'P1', 'DT', 'State transition', (t) => ({
  pre: [`BGD_A lưu tin ${t('NHAP')} ở nháp và công bố tin ${t('CB')} (đối chứng)`, DAN(t)],
  steps: [`DAN_A tìm ${t()} trong mục tin tức`],
  exp: [[1, 'Chỉ thấy bài CB']],
  don: 'tin → tài khoản',
}));

// ═════════ STT 98 — DÂN TRA CỨU TÀI LIỆU ═════════
G('HLC', 'STT 98 Tra cứu tài liệu › [EP] Happy path');
T('STT 98', 'Người dân tìm, xem và tải tài liệu công khai', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [TL(t, 'TL'), DAN(t)],
  steps: ['Đăng nhập DAN_A trên portal, mở mục tài liệu', `Tìm theo ${t('TL')}`, 'Mở xem', 'Tải về, mở file'],
  exp: [[2, 'Có tài liệu'], [3, 'Xem được nội dung'], [4, 'File mở được, nội dung giống file đã tải lên, tên tiếng Việt không lỗi font']],
  don: 'tài liệu → tài khoản',
}));
G('HLC', 'STT 98 Tra cứu tài liệu › [EP] Lọc');
T('STT 98', 'Lọc tài liệu theo lĩnh vực, khóa học và ngôn ngữ', 'P1', 'EP', 'Positive', (t) => ({
  pre: [`BGD_A đã dựng chương trình và 2 khóa học ${t('K1')}, ${t('K2')}`, `CB_A tải 2 tài liệu công khai: ${t('A')} (lĩnh vực L1, khóa ${t('K1')}, Tiếng Việt), ${t('B')} (lĩnh vực L2, khóa ${t('K2')}, tiếng dân tộc)`, DAN(t)],
  steps: [`DAN_A tìm ${t()}`, 'Lọc lĩnh vực L1', 'Đổi sang lọc khóa K2', 'Đổi sang lọc ngôn ngữ tiếng dân tộc'],
  exp: [[1, 'Thấy A, B'], [2, 'Chỉ A'], [3, 'Chỉ B'], [4, 'Chỉ B']],
  don: 'tài liệu → khóa học → chương trình → tài khoản',
}));
G('HLC', 'STT 98 Tra cứu tài liệu › [AUTHZ] Tài liệu nội bộ');
T('STT 98; STT 31; D-33 (Q-EL-105)', 'Người dân không tìm và không mở được tài liệu nội bộ', 'P0', 'AUTHZ', 'Permission', (t) => ({
  pre: [TL(t, 'CK'), TL(t, 'NB', 'Nội bộ'), 'CB_A mở được bản NB bằng đường dẫn (đối chứng), chép đường dẫn', DAN(t) + ' (không ghi danh lớp nào)'],
  steps: [`DAN_A tìm ${t()} trong mục tài liệu`, 'Dán đường dẫn bản NB'],
  exp: [[1, 'Thấy CK, không thấy NB'], [2, 'Không xem, không tải được: «Nội bộ» chỉ gồm Ban giám đốc, cán bộ, giáo viên Trung tâm và học viên của lớp gắn tài liệu, không hiện trên portal (D-33)']],
  don: 'hai tài liệu → tài khoản',
}));
T('STT 98', 'Khách chưa đăng nhập tra cứu được tài liệu công khai', 'P2', 'AUTHZ', 'Permission', (t) => ({
  pre: [TL(t, 'TL'), 'Cửa sổ ẩn danh mở portal'],
  steps: [`Mở mục tài liệu, tìm ${t('TL')}, mở xem`],
  exp: [[1, '[ASSUMPTION] Tìm và xem được không cần đăng nhập; portal đòi đăng nhập thì đăng nhập tài khoản dân, phải tìm và xem được (ghi nhận việc đòi đăng nhập)']],
  don: 'tài liệu',
}));

// ═════════ STT 97 — HỌC KHÓA TỰ HỌC ═════════
const TUHOC = (t) => `CB_A soạn và công bố khóa tự học ${t('TH')} (STT 30) gồm theo thứ tự: B1 video 30 giây, B2 bài đọc, B3 âm thanh 30 giây`;
G('HLH', 'STT 97 Khóa tự học › [EP] Happy path');
T('STT 97; STT 30; D-33 (Q-EL-113, Q-EL-129)', 'Người dân học lần lượt video, bài đọc, âm thanh và tiến độ được lưu', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [TUHOC(t), DAN(t)],
  steps: ['DAN_A mở khóa tự học, đăng ký', 'Phát hết B1', 'Đọc hết B2, nghe hết B3', 'Đăng xuất, đăng nhập lại, mở khóa'],
  exp: [[1, 'Đăng ký xong học được ngay, không qua duyệt (D-33); thấy 3 bài đúng thứ tự'], [2, 'Video phát được'], [3, 'Bài đọc hiện đủ, âm thanh phát được'], [4, 'Cả 3 bài được ghi đã học (đã xem hết — D-33)']],
  don: 'khóa tự học → tài khoản',
}));
G('HLH', 'STT 97 Khóa tự học › [ST] Tiến độ, ngôn ngữ, xem lại');
T('STT 97', 'Tiến độ học dở dang được giữ và Trung tâm thấy được', 'P1', 'ST', 'State transition', (t) => ({
  pre: [TUHOC(t), DAN(t), DAN(t, 'DAN_B'), 'DAN_A và DAN_B đã đăng ký khóa tự học (đăng ký là học được, không duyệt — D-33)'],
  steps: ['DAN_A học xong B1, đăng xuất', 'DAN_A đăng nhập lại', 'DAN_B mở cùng khóa', 'CB_A mở tiến độ khóa'],
  exp: [[2, 'B1 đã học, B2 và B3 chưa'], [3, 'DAN_B chưa có bài nào đã học'], [4, 'Tiến độ DAN_A khớp bước 2']],
  don: 'khóa tự học → tài khoản',
}));
G('HLH', 'STT 97 Khóa tự học › [DT] Ngôn ngữ');
T('STT 97', 'Chọn học bằng tiếng dân tộc ở bài có bản tiếng dân tộc', 'P1', 'DT', 'Combination', (t) => ({
  pre: [`CB_A soạn và công bố khóa ${t('TH')}: B1 có bản Tiếng Việt và tiếng dân tộc, B2 chỉ có Tiếng Việt`, DAN(t), 'DAN_A đã đăng ký khóa (không duyệt — D-33)'],
  steps: ['DAN_A mở B1, chọn tiếng dân tộc', 'Mở B2'],
  exp: [[1, 'Phát/hiện đúng bản tiếng dân tộc'], [2, 'Học được bản Tiếng Việt; không có lựa chọn tiếng dân tộc rỗng']],
  don: 'khóa tự học → tài khoản',
}));
G('HLH', 'STT 97 Khóa tự học › [ST] Xem lại bản ghi');
T('STT 97; STT 28; D-28', 'Người học xem lại bản ghi buổi học của lớp mình', 'P1', 'ST', 'Cross-module', (t) => ({
  pre: [`BGD_A tạo lớp Trực tuyến ${t('LOP')}, giáo viên GV_A, buổi hôm nay S–K (S = hiện tại + 10 phút, K = S + 60 phút), công bố`, DAN(t), GHIDANH(), 'Qua giờ S, CB_A mở phòng, ghi hình khoảng 1 phút rồi dừng; bản ghi đã vào kho của lớp'],
  steps: ['DAN_A mở lớp, chọn bản ghi', 'Phát bản ghi'],
  exp: [[1, 'Có bản ghi của buổi'], [2, 'Phát được hình và tiếng']],
  don: 'bản ghi → ' + DONLOP,
}));
G('HLH', 'STT 97 Khóa tự học › [EG] Chưa công bố');
T('STT 97; D-33 (Q-EL-113, Q-EL-129)', 'Khóa tự học chưa công bố không hiện cho người dân', 'P2', 'EG', 'Negative', (t) => ({
  pre: [`CB_A soạn khóa ${t('NHAP')} chưa công bố và công bố khóa ${t('CB')} (đối chứng)`, DAN(t)],
  steps: [`DAN_A tìm ${t()} trong khóa tự học`],
  exp: [[1, 'Chỉ thấy khóa CB (người dân tự đăng ký khóa đã công bố — D-33)']],
  don: 'khóa tự học → tài khoản',
}));

// ═════════ STT 99 — KIỂM TRA ═════════
const BAIKT = 'BGD_A tạo bài kiểm tra cuối khóa cho lớp (STT 21): 2 câu trắc nghiệm một đáp án; điều kiện hoàn thành: tham dự ≥1 buổi và đúng 2/2 câu';
const COMAT = (a = 'DAN_A') => `Qua giờ S, GV_A đánh dấu ${a} «Có mặt»`;
G('HLH', 'STT 99 Kiểm tra cuối khóa › [EP] Happy path');
T('STT 99; STT 21; D-33 (Q-EL-114)', 'Làm đúng bài kiểm tra và xem kết quả hoàn thành khóa', 'P0', 'EP', 'Happy path', (t) => ({
  pre: [LOPNAY(t), BAIKT, DAN(t), GHIDANH(), COMAT()],
  data: 'Trả lời đúng 2/2',
  steps: ['DAN_A mở lớp, mở bài kiểm tra (lớp 1 buổi, đây là buổi cuối, đã qua giờ S)', 'Trả lời đúng cả 2 câu, nộp', 'Mở kết quả học tập, tải lại trang', 'BGD_A mở kết quả của lớp'],
  exp: [[1, 'Bài mở được từ buổi cuối, không cần kết thúc lớp (D-33)'], [3, 'Kết quả «Đạt», hiển thị hoàn thành khóa; kết quả còn sau khi tải lại'], [4, 'DAN_A được ghi «Đạt», hoàn thành, khớp bước 3']],
  don: 'bài kiểm tra → ' + DONLOP,
}));
G('HLH', 'STT 99 Kiểm tra cuối khóa › [DT] Điều kiện hoàn thành');
T('STT 99; STT 21', 'Đủ buổi nhưng trả lời sai 1 câu thì chưa hoàn thành', 'P1', 'DT', 'Business rule', (t) => ({
  pre: [LOPNAY(t), BAIKT, DAN(t, 'DAN_A'), DAN(t, 'DAN_B'), GHIDANH('DAN_A'), GHIDANH('DAN_B'), COMAT('DAN_A'), COMAT('DAN_B')],
  data: 'DAN_A đúng 1/2; DAN_B (đối chứng) đúng 2/2',
  steps: ['DAN_A làm bài đúng 1 sai 1, nộp; DAN_B làm đúng 2/2, nộp', 'Xem kết quả hai người'],
  exp: [[2, 'DAN_B «Đạt», hoàn thành; DAN_A «Chưa đạt», chưa hoàn thành (D-33)']],
  don: 'bài kiểm tra → ' + DONLOP,
}));
T('STT 99; STT 21', 'Đúng 2/2 nhưng không tham dự buổi nào thì chưa hoàn thành', 'P1', 'DT', 'Business rule', (t) => ({
  pre: [LOPNAY(t), BAIKT, DAN(t, 'DAN_A'), DAN(t, 'DAN_B'), GHIDANH('DAN_A'), GHIDANH('DAN_B'), 'Qua giờ S, GV_A đánh dấu DAN_A «Vắng», DAN_B «Có mặt» (đối chứng)'],
  steps: ['DAN_A và DAN_B làm bài đúng 2/2 (nếu DAN_A bị chặn làm bài thì ghi thông báo)', 'Xem kết quả hai người'],
  exp: [[2, 'DAN_B hoàn thành; DAN_A chưa hoàn thành']],
  don: 'bài kiểm tra → ' + DONLOP,
}));
T('STT 99', 'Người không ghi danh lớp không làm được bài kiểm tra', 'P1', 'DT', 'Permission', (t) => ({
  pre: [LOPNAY(t), BAIKT, DAN(t, 'DAN_A'), DAN(t, 'DAN_C'), GHIDANH('DAN_A'), COMAT()],
  steps: ['DAN_A mở bài kiểm tra, chép URL (đối chứng), đăng xuất', 'DAN_C tìm bài trong lớp của tôi rồi dán URL'],
  exp: [[1, 'DAN_A mở được bài'], [2, 'DAN_C không thấy và không làm được bài']],
  don: 'bài kiểm tra → ' + DONLOP,
}));
G('HLH', 'STT 99 Kiểm tra cuối khóa › [ST] Làm lại');
T('STT 99; D-33 (Q-EL-114)', 'Được làm lại bài kiểm tra và giữ kết quả cao nhất', 'P2', 'ST', 'State transition', (t) => ({
  pre: [LOPNAY(t), BAIKT, DAN(t), GHIDANH(), COMAT()],
  steps: ['DAN_A làm sai cả 2 câu, nộp, xem kết quả', 'Mở lại bài kiểm tra, trả lời đúng 2/2, nộp, xem kết quả', 'Mở lại bài, làm sai cả 2 câu, nộp, xem kết quả'],
  exp: [[1, 'Kết quả «Chưa đạt»'], [2, 'Cho làm lại; kết quả «Đạt»'], [3, 'Kết quả được giữ vẫn là «Đạt» (cao nhất — D-33). Số lần làm lại tối đa: ghi nhận, không chấm']],
  don: 'bài kiểm tra → ' + DONLOP,
}));

// ═════════ STT 100 — CHỨNG NHẬN, LỊCH SỬ ═════════
const DAT = (t) => [LOPNAY(t), BAIKT, DAN(t), GHIDANH(), COMAT(), 'DAN_A làm đúng 2/2; GV_A kết thúc lớp', 'BGD_A cấp giấy chứng nhận cho DAN_A (STT 22)'];
G('HLH', 'STT 100 Chứng nhận và lịch sử › [EP] Happy path');
T('STT 100; STT 22', 'Người dân xem và tải giấy chứng nhận điện tử', 'P0', 'EP', 'Happy path', (t) => ({
  pre: DAT(t),
  steps: ['DAN_A mở giấy chứng nhận', 'Tải về, mở file', 'Quét mã QR trên giấy'],
  exp: [[1, 'Có giấy của lớp vừa học, đúng họ tên, tên lớp'], [2, 'File mở được, chữ tiếng Việt đúng dấu, có mã QR'], [3, 'Trang tra cứu xác nhận đúng họ tên và khóa học']],
  don: 'chứng nhận → bài kiểm tra → ' + DONLOP,
}));
T('STT 100', 'Danh sách khóa đã tham gia hiện đúng các lớp của mình kèm thời gian', 'P1', 'EP', 'Happy path', (t) => ({
  pre: [DAN(t, 'DAN_A'), DAN(t, 'DAN_B'), `BGD_A dựng và công bố 2 lớp hôm nay, giáo viên GV_A: ${t('A')} (S = hiện tại + 15 phút, dài 30 phút), ${t('B')} (bắt đầu sau khi A kết thúc 5 phút, dài 30 phút — D-26)`, 'Trước giờ S của A: BGD_A xếp DAN_A vào A và B, DAN_B chỉ vào B', 'Đến giờ từng lớp, GV_A đánh dấu «Có mặt»: DAN_A ở A và B, DAN_B ở B'],
  steps: ['DAN_A mở lịch sử học tập', 'DAN_B mở lịch sử học tập'],
  exp: [[1, 'Có A và B, đúng ngày học'], [2, 'Có B, không có A']],
  don: DONLOP,
}));
G('HLH', 'STT 100 Chứng nhận và lịch sử › [DT] Điều kiện và phạm vi');
T('STT 100; STT 22', 'Người chưa hoàn thành không có giấy chứng nhận', 'P1', 'DT', 'Business rule', (t) => ({
  pre: [LOPNAY(t), BAIKT, DAN(t, 'DAN_A'), DAN(t, 'DAN_B'), GHIDANH('DAN_A'), GHIDANH('DAN_B'), 'Qua giờ S, GV_A đánh dấu DAN_A «Có mặt», DAN_B «Vắng»', 'DAN_A làm đúng 2/2; GV_A kết thúc lớp', 'BGD_A cấp giấy chứng nhận cho DAN_A (STT 22); thử cấp cho DAN_B, ghi thông báo nếu bị chặn'],
  steps: ['DAN_A mở giấy chứng nhận (đối chứng)', 'DAN_B mở giấy chứng nhận'],
  exp: [[1, 'Có giấy'], [2, 'Không có giấy của lớp này']],
  don: 'chứng nhận → bài kiểm tra → ' + DONLOP,
}));
G('HLH', 'STT 100 Chứng nhận và lịch sử › [AUTHZ] Lane security');
T('STT 100', 'Đổi URL sang giấy chứng nhận của người khác — chỉ chạy khi gọi tên lane security', 'P1', 'AUTHZ', 'Permission', (t) => ({
  pre: ['Chỉ chạy khi gọi tên lane security', ...DAT(t), DAN(t, 'DAN_C')],
  steps: ['DAN_A mở giấy, chép URL/yêu cầu tải (đối chứng)', 'Đăng nhập DAN_C, gọi đúng URL đó'],
  exp: [[1, 'Tải được'], [2, 'Bị từ chối, không trả file của DAN_A']],
  don: 'chứng nhận → bài kiểm tra → ' + DONLOP,
}));

// ═════════ STT 101 — ĐÁNH GIÁ ═════════
const XONG = (t) => [LOPNAY(t), DAN(t), GHIDANH(), COMAT(), 'GV_A kết thúc lớp'];
G('HLH', 'STT 101 Đánh giá khóa học › [EP] Happy path');
T('STT 101; STT 24; D-31; D-33 (Q-EL-127)', 'Đánh giá khóa học sau khi kết thúc và Trung tâm thấy tổng hợp', 'P0', 'EP', 'Happy path', (t) => ({
  pre: XONG(t),
  data: `Mức hài lòng và khả năng áp dụng: chọn mức cao nhất theo thang trên UI (ghi thang, trường bắt buộc); góp ý (nếu có ô): ${t('YK')}`,
  steps: ['DAN_A mở lớp đã kết thúc, chọn đánh giá', 'Nhập theo Test Data, gửi', 'BGD_A mở tổng hợp đánh giá theo lớp'],
  exp: [[2, 'Ghi nhận đã đánh giá'], [3, 'Lớp có 1 lượt đánh giá, đúng mức đã chọn (và góp ý nếu có); tổng hợp ẩn danh, không hiện họ tên, tài khoản người đánh giá (D-33)']],
  don: 'đánh giá → ' + DONLOP,
}));
G('HLH', 'STT 101 Đánh giá khóa học › [ST] Thời điểm và lặp lại');
T('STT 101', 'Chưa đánh giá được khi khóa học chưa kết thúc', 'P1', 'ST', 'Negative', (t) => ({
  pre: [LOPNAY(t), DAN(t), GHIDANH(), COMAT()],
  steps: ['DAN_A mở lớp đang học, tìm chức năng đánh giá', 'GV_A kết thúc lớp', 'DAN_A tải lại lớp'],
  exp: [[1, 'Không gửi được đánh giá'], [3, 'Có chức năng đánh giá (đối chứng)']],
  don: DONLOP,
}));
T('STT 101; STT 24; D-31', 'Đánh giá lần hai theo đúng UI, đánh giá đã lưu vào tổng hợp', 'P2', 'ST', 'Business rule', (t) => ({
  pre: [...XONG(t), 'DAN_A đã gửi một đánh giá'],
  steps: ['DAN_A mở lại phần đánh giá', 'Nếu gửi được: chọn mức khác, gửi', 'BGD_A xem tổng hợp'],
  exp: [[1, 'Ghi nhận theo UI: chặn, cho sửa hay cho gửi mới (D-31)'], [3, 'Tổng hợp khớp đánh giá hệ thống đang lưu (chặn: mức cũ; sửa: mức mới; gửi mới: ghi số lượt, cách đếm không chấm). Không lỗi máy chủ']],
  don: 'đánh giá → ' + DONLOP,
}));
G('HLH', 'STT 101 Đánh giá khóa học › [EG] Bỏ trống');
T('STT 101; STT 24; D-31', 'Gửi đánh giá để trống xử lý đúng theo dấu bắt buộc trên form', 'P2', 'EG', 'Validation', (t) => ({
  pre: XONG(t),
  data: 'Không chọn mức nào, không nhập góp ý',
  steps: ['DAN_A mở đánh giá, ghi các trường đánh dấu bắt buộc, bấm gửi', 'BGD_A xem tổng hợp của lớp'],
  exp: [[1, 'Có trường bắt buộc (có dấu *): báo lỗi tại trường, giữ nguyên form, không lưu; không hiện lỗi → Failed hoặc vẫn lưu → Failed. Không có: ghi nhận gửi được hay không (D-31). Không lỗi máy chủ'], [2, 'Bị chặn: 0 lượt đánh giá. Gửi được: lượt đó có trong tổng hợp STT 24; cách tính điểm chỉ ghi nhận']],
  don: 'đánh giá → ' + DONLOP,
}));
G('HLH', 'STT 101 Đánh giá khóa học › [AUTHZ] Quyền');
T('STT 101', 'Người không học lớp đó không đánh giá được', 'P1', 'AUTHZ', 'Permission', (t) => ({
  pre: [...XONG(t), DAN(t, 'DAN_C')],
  steps: ['DAN_A mở form đánh giá, chép URL (đối chứng), không gửi, đăng xuất', 'DAN_C dán URL; nếu form mở thì chọn mức và gửi', 'BGD_A xem tổng hợp', 'DAN_A gửi đánh giá; BGD_A tải lại tổng hợp (đối chứng)'],
  exp: [[1, 'DAN_A mở được form'], [2, 'DAN_C không gửi được'], [3, '0 lượt đánh giá'], [4, '1 lượt đánh giá']],
  don: 'đánh giá → ' + DONLOP,
}));

// ═════════ BỔ SUNG THEO D-32, D-33 (đánh số nối tiếp) ═════════
G('HLK', 'STT 31 Kho tài liệu › [AUTHZ] Tài liệu nội bộ');
T('STT 31; D-33 (Q-EL-105)', 'Tài liệu nội bộ: người Trung tâm và học viên lớp gắn xem được, người khác không', 'P0', 'AUTHZ', 'Permission', (t) => ({
  pre: [LOP(t), TL(t, 'NB', 'Nội bộ') + ', gắn vào lớp', DAN(t, 'DAN_A'), DAN(t, 'DAN_B'), GHIDANH('DAN_A'), 'DAN_B không ghi danh lớp nào', 'Có GV_A, THON_A'],
  steps: ['BGD_A và CB_A mở tài liệu, chép đường dẫn cố định', 'GV_A mở tài liệu', 'DAN_A mở tài liệu từ lớp của mình hoặc bằng đường dẫn', 'DAN_B dán đường dẫn', 'THON_A dán đường dẫn', `Cửa sổ ẩn danh: tìm ${t('NB')} trong mục tài liệu của portal`],
  exp: [[1, 'Mở được'], [2, 'Mở được'], [3, 'Mở được (D-33)'], [4, 'Không xem, không tải được'], [5, 'Không xem, không tải được (không thuộc đối tượng «Nội bộ»)'], [6, 'Không hiện']],
  don: 'tài liệu → ' + DONLOP,
}));

G('HLN', 'STT 35 Học liệu dùng chung › [ST] Phát hành và thu hồi');
T('STT 35; D-33 (Q-EL-107)', 'Thu hồi học liệu vẫn giữ lịch sử học và lượt', 'P1', 'ST', 'Business rule', (t) => ({
  pre: [PH(t), LOPNAY(t), DAN(t), GHIDANH(), 'BGD_A chọn học liệu cho lớp', COMAT()],
  steps: ['DAN_A mở học liệu trong lớp và lịch sử học tập (đối chứng); BGD_A ghi số lượt của lớp', 'SO_A thu hồi học liệu', 'DAN_A mở lớp, bấm học liệu', 'DAN_A mở lịch sử học tập; BGD_A xem lại số lượt của lớp'],
  exp: [[1, 'Mở được học liệu; lịch sử có lớp'], [3, 'Không mở được nội dung; hiện «Đã gỡ / đã thu hồi» (D-33)'], [4, 'Lịch sử học của DAN_A còn nguyên; số lượt không đổi (D-33)']],
  don: DONLOP + ' → học liệu',
}));

G('HLT', 'STT 37 Tin, thông báo › [ST] Duyệt, sửa, gỡ');
T('STT 37; D-33 (Q-EL-06)', 'Từ chối tin kèm lý do thì tin không công bố, sửa rồi gửi duyệt lại được', 'P1', 'ST', 'State transition', (t) => ({
  pre: [BGD, 'Cửa sổ ẩn danh mở portal Trung tâm'],
  steps: [`Tạo tin ${t()}, gửi duyệt`, 'BGD_A chọn từ chối, nhập lý do «QA-AUTOTEST bổ sung ảnh», xác nhận', 'Portal: tìm tiêu đề', 'Mở lại bài trong màn quản trị', 'Sửa bài, gửi duyệt lại, công bố; portal tìm tiêu đề'],
  exp: [[2, 'Từ chối được, có chỗ ghi lý do (D-33)'], [3, 'Không có bài'], [4, 'Thấy đúng lý do từ chối'], [5, 'Portal hiện bài (đối chứng)']],
  don: 'tin',
}));

G('HLH', 'STT 97 Khóa tự học › [BVA] Ghi nhận đã học');
T('STT 97; D-33 (Q-EL-113)', 'Xem dở video thì bài chưa được tính đã học', 'P1', 'BVA', 'Boundary', (t) => ({
  pre: [TUHOC(t), DAN(t), 'DAN_A đã đăng ký khóa (không duyệt — D-33)'],
  steps: ['DAN_A phát B1 khoảng 10 giây rồi thoát', 'Mở lại khóa', 'CB_A mở tiến độ khóa', 'DAN_A phát B1 đến hết, tải lại khóa'],
  exp: [[2, 'B1 chưa được ghi đã học'], [3, 'Tiến độ DAN_A: B1 chưa học'], [4, 'B1 được ghi đã học']],
  don: 'khóa tự học → tài khoản',
}));

G('HLH', 'STT 99 Kiểm tra cuối khóa › [ST] Thời điểm mở bài');
T('STT 99; D-33 (Q-EL-114)', 'Bài cuối khóa chưa làm được trước buổi cuối', 'P1', 'ST', 'Business rule', (t) => ({
  pre: [`BGD_A dựng chương trình, khóa học, điểm học và lớp ${t('LOP')}: hình thức Trực tiếp, giáo viên GV_A, 2 buổi: buổi hôm nay S–K (S = hiện tại + 10 phút, K = S + 60 phút) và buổi D+1 08:00–10:00; công bố lớp. Ghi danh phải xong trước giờ S`, BAIKT, DAN(t), GHIDANH(), COMAT()],
  steps: ['Hôm nay, sau giờ S, DAN_A mở lớp, thử mở bài kiểm tra', 'Ngày D+1, từ 08:00, DAN_A mở lại bài kiểm tra'],
  exp: [[1, 'Chưa mở được, không làm được bài (D-33: mở từ buổi cuối)'], [2, 'Mở được bài']],
  don: 'bài kiểm tra → ' + DONLOP,
}));

G('HLH', 'STT 99 Kiểm tra cuối khóa › [DT] Điều kiện hoàn thành');
T('STT 99; STT 21; D-32 (Q-EL-126); D-19', '«Đi muộn», «Về sớm» vẫn tính là buổi tham dự khi xét hoàn thành', 'P1', 'DT', 'Business rule', (t) => ({
  pre: [LOPNAY(t), BAIKT, DAN(t, 'DAN_A'), DAN(t, 'DAN_B'), GHIDANH('DAN_A'), GHIDANH('DAN_B'), 'Qua giờ S, GV_A đánh dấu DAN_A «Đi muộn», DAN_B «Về sớm»'],
  steps: ['DAN_A và DAN_B làm bài đúng 2/2, nộp', 'Xem kết quả hai người'],
  exp: [[2, 'Cả DAN_A và DAN_B hoàn thành (D-32)']],
  don: 'bài kiểm tra → ' + DONLOP,
}));

G('HLH', 'STT 97 Khóa tự học › [AUTHZ] Quyền xem bản ghi');
T('STT 97; STT 28; D-33 (Q-EL-101)', 'Người không ghi danh không xem được bản ghi buổi học', 'P1', 'AUTHZ', 'Permission', (t) => ({
  pre: [`BGD_A tạo lớp Trực tuyến ${t('LOP')}, giáo viên GV_A, buổi hôm nay S–K (S = hiện tại + 10 phút, K = S + 60 phút), công bố`, DAN(t, 'DAN_A'), DAN(t, 'DAN_C'), GHIDANH('DAN_A'), 'Qua giờ S, CB_A mở phòng, ghi hình khoảng 1 phút rồi dừng; bản ghi đã vào kho của lớp'],
  steps: ['DAN_A mở bản ghi, phát, chép URL (đối chứng), đăng xuất', 'DAN_C tìm bản ghi rồi dán URL đã chép'],
  exp: [[1, 'Phát được'], [2, 'Không thấy, không phát, không tải được']],
  don: 'bản ghi → ' + DONLOP,
}));
