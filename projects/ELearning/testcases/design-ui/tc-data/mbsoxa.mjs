// Test giao diện theo design: mobile Sở / UBND xã / Điểm học tập. Blueprint: ../blueprint_mbsoxa_20261223.md
// Mức GỌN (QA duyệt): chỉ case riêng theo design (165) + audit bù phủ (18). Không có case checklist chung.
// Alias: SO_A (cán bộ Sở), XA_A (cán bộ UBND xã), THON_A (cán bộ thôn), BGD_A, DAN_*, QTHT_A.

export const CASES = [];
export const SHEETS = {
  UISC: 'UIS - Chung',
  UISTQ: 'UIS - Sở tổng quan',
  UISXA: 'UIS - Sở DS và chi tiết xã',
  UISLL: 'UIS - Lớp liên xã',
  UISTAO: 'UIS - Tạo lớp liên xã',
  UISCD: 'UIS - Chọn điểm học tập',
  UISXTQ: 'UIS - Xã tổng quan',
  UISXCS: 'UIS - Xã chỉ số và cảnh báo',
  UISDQL: 'UIS - Điểm học tập quản lý',
  UISAU: 'UIS - Audit bù phủ',
};

let group = '';
let prefix = '';
let file = '';
const count = {};
const S = (p, f) => { prefix = p; file = f; };
const G = (g) => { group = g; };

// o: { pre: [], data: '', clean: 'nội dung dọn', ref: 'STT/D' }
function T(name, pri, tech, cov, o, steps) {
  count[prefix] = (count[prefix] || 0) + 1;
  const id = `${prefix}_${String(count[prefix]).padStart(2, '0')}`;
  const N = `QA-AUTOTEST ${id} <RUN_ID>`;
  const sub = (s) => s.replaceAll('{N}', `«${N}»`);
  const all = [...steps];
  if (o.clean) {
    all.push([
      `Sau case (chạy dù đạt hay không): ${o.clean}; đọc lại theo chuỗi {N}`,
      'Đọc lại không còn dữ liệu của case (dữ liệu sửa thì về giá trị đã ghi lúc đầu); không dọn được → ghi CLEANUP_FAILED kèm tên bản ghi',
    ]);
  }
  const base = o.clean ? `Tạo mới trong case, tiền tố {N}, không dùng bản ghi có sẵn` : 'Chỉ đọc, không tạo hay sửa dữ liệu';
  CASES.push({
    group,
    id,
    ref: o.ref ? `${file}; ${o.ref}` : file,
    caseName: name,
    priority: pri,
    technique: tech,
    coverage: cov,
    prerequisites: (o.pre || []).map((p) => `- ${sub(p)}`).join('\n'),
    testData: sub(o.data ? `${o.data}\n${base}` : base),
    steps: all.map((s, i) => `${i + 1}. ${sub(s[0])}`).join('\n'),
    expectedResult: all.map((s, i) => `${i + 1}. ${sub(s[1])}`).join('\n'),
  });
}

const SO = 'Đăng nhập ứng dụng mobile bằng SO_A (cán bộ Sở)';
const XA = 'Đăng nhập ứng dụng mobile bằng XA_A (cán bộ UBND xã)';
const THON = 'Đăng nhập ứng dụng mobile bằng THON_A (cán bộ thôn)';

const XATHU = 'Đơn vị xã thử {N} do QTHT_A tạo, tài khoản đọc được đơn vị đó; không tạo được đơn vị hoặc số liệu → Blocked';
const DON_XA = 'xóa số liệu đã dựng cho xã thử, khóa đơn vị thử (D-31 Q-EL-83, Q-EL-150)';
const LOP = 'SO_A tạo lớp liên xã tên {N}';
const DON_LOP = 'kết thúc buổi đang phát, xóa lớp do case tạo (D-31: không xóa được thì giữ tiền tố)';
const DON_DIEM = 'xóa điểm danh, ghi danh, lớp và hồ sơ do case tạo tại thôn thử';

// ═════════ CHUNG ═════════
S('UISC', 'MB-So-TongQuan / MB-Xa-TongQuan .dc.html');
G('Điều hướng mobile Sở / Xã › [CL] Thanh điều hướng');
T('Nav Sở: mở đủ 4 tab, tab đang mở được làm nổi bật', 'P1', 'CL', 'Happy path', { pre: [SO] }, [
  ['Mở màn «Tổng quan toàn tỉnh», đọc thanh điều hướng dưới', 'Có đúng 4 mục «Tổng quan», «Xã», «Lớp liên xã», «Cá nhân»; «Tổng quan» được làm nổi bật'],
  ['Bấm «Xã»', 'Mở màn «Danh sách xã»; chỉ mục «Xã» nổi bật'],
  ['Bấm «Lớp liên xã»', 'Mở màn «Lớp liên xã»; chỉ mục «Lớp liên xã» nổi bật'],
  ['Bấm «Tổng quan»', 'Về «Tổng quan toàn tỉnh»; chỉ mục «Tổng quan» nổi bật'],
]);
T('Nav Xã: mở đủ các tab Tổng quan, Chỉ số, Cảnh báo', 'P1', 'CL', 'Happy path', { pre: [XA] }, [
  ['Mở màn tổng quan xã, đọc thanh điều hướng dưới', 'Có đúng 4 mục «Tổng quan», «Chỉ số», «Cảnh báo», «Cá nhân»; «Tổng quan» nổi bật'],
  ['Bấm «Chỉ số»', 'Mở «Theo dõi 06 chỉ số»; chỉ mục «Chỉ số» nổi bật'],
  ['Bấm «Cảnh báo»', 'Mở «Cảnh báo nguy cơ»; chỉ mục «Cảnh báo» nổi bật'],
  ['Bấm «Tổng quan»', 'Về màn tổng quan đúng xã đang đăng nhập'],
]);
T('Badge «Cảnh báo» khớp số chỉ số cần xử lý ở màn Cảnh báo, gồm trường hợp 0', 'P2', 'BVA', 'Boundary', { pre: [XA, XATHU], data: 'Hai trạng thái số liệu: có ít nhất 1 chỉ số nguy cơ; không còn chỉ số nào nguy cơ', clean: DON_XA }, [
  ['Dựng số liệu cho xã thử có ít nhất 1 chỉ số nguy cơ, mở màn Cảnh báo', 'Số trên badge = số ở dòng «… chỉ số cần xử lý» = số khối chỉ số trên màn'],
  ['Sửa số liệu cho không còn chỉ số nguy cơ, tải lại', 'Ghi nhận badge ẩn hay hiện «0», không chấm (design không vẽ); badge không giữ số cũ'],
]);
T('Chuông «Thông báo» trên header: ghi nhận đích mở', 'P2', 'EG', 'Output conformance', { pre: [SO] }, [
  ['Bấm nút «Thông báo» ở «Tổng quan toàn tỉnh»', 'Nút bấm được, không trắng trang; design không có đích nên chỉ ghi nhận màn/khung mở ra'],
  ['Đăng nhập XA_A, bấm «Thông báo» ở tổng quan xã', 'Ghi nhận đích mở; không hiện thông báo của đơn vị khác'],
]);
T('Tab «Cá nhân» trên nav Sở và Xã: ghi nhận đích mở', 'P2', 'EG', 'Output conformance', { pre: [SO, XA] }, [
  ['Với SO_A bấm «Cá nhân»', 'Design để liên kết rỗng: ghi nhận màn mở ra, không chấm bố cục; không trắng trang'],
  ['Với XA_A bấm «Cá nhân»', 'Ghi nhận màn mở ra; thông tin hiển thị (nếu có) là của tài khoản đang đăng nhập'],
]);
T('Pill «Năm học» ở Sở Tổng quan, Xã Tổng quan, Xã Chỉ số có bấm chọn được không', 'P3', 'EG', 'Output conformance', { pre: [SO, XA] }, [
  ['Với SO_A bấm pill «Năm học» ở «Tổng quan toàn tỉnh»', '[PENDING Q-EL-182] ghi nhận, không chấm: design vẽ pill tĩnh; màn Chi tiết xã và Điểm học tập lại có listbox chọn năm học'],
  ['Với XA_A bấm pill «Năm học» ở tổng quan xã', '[PENDING Q-EL-182] ghi nhận có mở danh sách năm không'],
  ['Mở «Theo dõi 06 chỉ số», bấm pill «Năm học … · Nhóm …»', '[PENDING Q-EL-182] ghi nhận; nếu đổi được năm thì số liệu đổi theo năm chọn'],
]);

// ═════════ SỞ TỔNG QUAN ═════════
S('UISTQ', 'MB-So-TongQuan.dc.html');
G('Tổng quan tỉnh › [CL] Bố cục và mặc định');
T('Mở «Tổng quan toàn tỉnh», đối chiếu thứ tự khối và nhãn theo design', 'P1', 'CL', 'Happy path', { pre: [SO] }, [
  ['Mở màn tổng quan Sở', 'Đầu trang có «Sở Giáo dục và Đào tạo», «Tổng quan toàn tỉnh», pill «Năm học», chip khu vực và chip nhóm'],
  ['Cuộn từ trên xuống cuối màn', 'Thứ tự: thẻ «Xã đạt Trung tâm học tập số» → KPI «Lớp học», «Lượt người học» → «Số xã đạt theo từng chỉ số» → «Kết quả theo xã» có nút sắp xếp và 6 chấm chỉ số'],
]);
T('Trạng thái mặc định: «Tất cả khu vực» + «Mọi nhóm» + «Hoàn thành cao → thấp»', 'P2', 'CL', 'Positive', { pre: [SO, 'Mở mới màn, chưa bấm chip nào'] }, [
  ['Đọc hai hàng chip', 'Đang chọn đúng «Tất cả khu vực» và «Mọi nhóm»'],
  ['Đọc dòng phạm vi trên thẻ đạt và nút sắp xếp', 'Phạm vi «Toàn tỉnh»; nút ghi «Hoàn thành cao → thấp»'],
]);
G('Tổng quan tỉnh › [DT] Lọc khu vực và nhóm');
T('Chọn chip khu vực đổi dòng phạm vi theo vùng', 'P1', 'EP', 'Positive', { pre: [SO] }, [
  ['Bấm «Vùng cao»', 'Chip «Vùng cao» được chọn, các chip khu vực khác bỏ chọn; dòng phạm vi «Vùng cao»'],
  ['Bấm «Vùng thấp», rồi «Biên giới»', 'Dòng phạm vi đổi đúng «Vùng thấp», rồi «Biên giới»'],
  ['Bấm «Tất cả khu vực»', 'Dòng phạm vi về «Toàn tỉnh»'],
]);
T('Kết hợp chip khu vực và nhóm cho dòng phạm vi «<vùng> · Nhóm g»', 'P2', 'PW', 'Combination', { pre: [SO] }, [
  ['Bấm «Vùng cao» rồi «Nhóm 3»', 'Dòng phạm vi «Vùng cao · Nhóm 3»; mỗi hàng chip chỉ một chip được chọn'],
  ['Bấm «Tất cả khu vực», giữ «Nhóm 3»', 'Dòng phạm vi «Toàn tỉnh · Nhóm 3»'],
  ['Bấm «Mọi nhóm»', 'Dòng phạm vi «Toàn tỉnh»'],
]);
T('Lọc áp cho cả thẻ đạt và hai KPI «Lớp học», «Lượt người học»', 'P1', 'DT', 'Business rule', { pre: [SO, 'Dữ liệu mẫu có xã ở ít nhất hai khu vực'] }, [
  ['Ghi số Đạt, Chưa đạt, tổng xã, «Lớp học», «Lượt người học» khi «Tất cả khu vực»', 'Ghi đủ 5 số làm mốc'],
  ['Chọn lần lượt «Vùng thấp», «Vùng cao», «Biên giới», ghi 5 số mỗi lần', 'Cả 5 số đổi theo khu vực; không khối nào giữ số toàn tỉnh'],
  ['Cộng tổng xã của 3 khu vực, so với mốc', 'Bằng tổng xã toàn tỉnh; lệch thì ghi rõ xã không thuộc khu vực nào'],
]);
T('Lọc áp cho «Số xã đạt theo từng chỉ số» và «Kết quả theo xã»', 'P1', 'DT', 'Business rule', { pre: [SO, 'Dữ liệu mẫu có xã ở ít nhất hai nhóm'] }, [
  ['Chọn «Nhóm 1»', 'Mọi dòng trong «Kết quả theo xã» ghi «… · Nhóm 1»'],
  ['Đọc 6 dòng «Số xã đạt theo từng chỉ số»', 'Mẫu số mỗi dòng = tổng xã trên thẻ đạt'],
  ['Đếm số xã có chấm chỉ số 3 đạt trong danh sách', 'Bằng tử số dòng chỉ số 3'],
]);
G('Tổng quan tỉnh › [EG] Số liệu và biên');
T('Đạt + Chưa đạt = tổng xã', 'P0', 'CL', 'Business rule', { pre: [SO] }, [
  ['Đọc «… / … xã đạt», «Đạt …», «Chưa đạt …»', 'Đạt + Chưa đạt = tổng; số «Đạt» trùng số lớn đầu thẻ'],
  ['Đổi một chip khu vực và một chip nhóm, đọc lại', 'Đẳng thức vẫn đúng ở phạm vi đã lọc'],
]);
T('Phần trăm và thanh tiến độ khớp số xã đạt / tổng xã', 'P2', 'CL', 'Output conformance', { pre: [SO] }, [
  ['Tính Đạt / tổng × 100 từ số trên thẻ', 'Phần trăm hiển thị khớp phép tính (chênh do làm tròn thì ghi nhận, D-31 Q-EL-86)'],
  ['Nhìn thanh Đạt/Chưa đạt', 'Độ dài phần Đạt tương ứng phần trăm hiển thị'],
  ['Nhìn thanh của từng chỉ số', 'Độ dài thanh tương ứng tỷ số xã đạt ghi bên cạnh'],
]);
T('Tổ hợp lọc không có xã hiện 0/0, không NaN, không lỗi chia 0', 'P2', 'BVA', 'Boundary', { pre: [SO, 'Có tổ hợp khu vực × nhóm không chứa xã nào; không có tổ hợp như vậy → Blocked'] }, [
  ['Chọn tổ hợp khu vực × nhóm rỗng', 'Thẻ ghi 0/0 xã; phần trăm không là «NaN», «Infinity» hay trống lỗi'],
  ['Cuộn xem KPI, 6 chỉ số, danh sách xã', 'KPI bằng 0 hoặc «-»; danh sách rỗng, không vỡ bố cục, không lỗi'],
]);
T('Chấm chỉ số 1–6 thể hiện đúng đạt / chưa đạt của từng xã', 'P1', 'DT', 'Business rule', { pre: [SO] }, [
  ['Chọn một xã, ghi trạng thái 6 chấm và «n/6»', 'Đủ 6 chấm đánh số 1–6; số chấm đạt = n'],
  ['Mở chi tiết xã đó, đọc 6 thẻ chỉ số', 'Đạt / chưa đạt từng chỉ số trùng với chấm ở tổng quan'],
]);
T('Chú giải và tooltip chấm chỉ số «Chỉ số N đạt / chưa đạt»', 'P3', 'CL', 'Output conformance', { pre: [SO] }, [
  ['Đọc chú giải ở «Kết quả theo xã»', 'Có «Chỉ số:», «Đạt», «Chưa đạt» với hai kiểu chấm phân biệt được'],
  ['Nhấn giữ một chấm đạt và một chấm chưa đạt', 'Nếu có tooltip: «Chỉ số N đạt» / «Chỉ số N chưa đạt» đúng số chấm; không có tooltip trên cảm ứng thì ghi nhận'],
]);
T('Nút sắp xếp đảo giữa «cao → thấp» và «thấp → cao»; xã đồng hạng giữ thứ tự ổn định', 'P2', 'ST', 'State transition', { pre: [SO], ref: 'D-31 Q-EL-144' }, [
  ['Đọc thứ tự xã ở «Hoàn thành cao → thấp»', 'Giá trị n/6 không tăng khi đi từ trên xuống'],
  ['Bấm nút sắp xếp', 'Nhãn «Hoàn thành thấp → cao»; n/6 không giảm từ trên xuống'],
  ['Bấm thêm hai lần, so thứ tự các xã cùng n/6 với bước 1', 'Thứ tự xã đồng hạng không đổi ngẫu nhiên; quy tắc phá hòa ghi nhận, không chấm'],
]);
G('Tổng quan tỉnh › [ST] Sang chi tiết xã');
T('Bấm một xã không phải xã đầu danh sách mở đúng chi tiết xã đó', 'P0', 'ST', 'Happy path', { pre: [SO] }, [
  ['Ghi tên, khu vực, nhóm, n/6 của xã thứ 3 trong danh sách', 'Ghi đủ làm mốc'],
  ['Bấm dòng xã thứ 3', 'Mở chi tiết đúng tên xã đó (design tĩnh luôn trỏ Tân Lập, không lấy làm kỳ vọng); khu vực, nhóm, n/6 trùng mốc'],
]);
T('Quay lại từ chi tiết rồi mở xã khác không còn số liệu xã trước', 'P1', 'ST', 'State transition', { pre: [SO] }, [
  ['Mở chi tiết xã A, ghi KPI, rồi bấm quay lại', 'Trở về màn trước; ghi nhận chip lọc có được giữ không'],
  ['Bấm xã B có số liệu khác', 'Tên, kết luận, KPI, 6 thẻ đều của xã B; không thoáng giữ số của xã A sau khi tải xong'],
]);
G('Tổng quan tỉnh › [EG] Thiếu số liệu và ghi chú');
T('Xã thiếu số liệu một chỉ số hiện «-», không bị tính «Chưa đạt» âm thầm', 'P1', 'EG', 'Business rule', { pre: [SO, XATHU], data: 'Xã thử thiếu số liệu chỉ số 5', clean: DON_XA, ref: 'D-21' }, [
  ['Mở tổng quan Sở, tìm xã thử', 'Chấm chỉ số 5 phân biệt được với «Chưa đạt» hoặc có «-»; chỉ có hai trạng thái chấm như design thì ghi Spec mismatch (D-21)'],
  ['Mở chi tiết xã thử, đọc thẻ chỉ số 5', 'Kết quả hiện «-», không hiện 0%'],
]);
T('Ghi chú luật đạt trên thẻ «Xã đạt» đúng nguyên văn', 'P2', 'CL', 'Output conformance', { pre: [SO] }, [
  ['Đọc ghi chú dưới thanh Đạt/Chưa đạt', 'Đúng: «Đạt khi có ít nhất 4/6 chỉ số, trong đó bắt buộc đạt chỉ số 3.»'],
]);

// ═════════ SỞ DANH SÁCH VÀ CHI TIẾT XÃ ═════════
S('UISXA', 'MB-So-Xa.dc.html');
G('Danh sách xã › [CL] Bố cục và mặc định');
T('Mở «Danh sách xã», đối chiếu thẻ xã và nhãn', 'P1', 'CL', 'Happy path', { pre: [SO] }, [
  ['Bấm tab «Xã»', 'Có tiêu đề «Danh sách xã», nhãn «N xã», ô «Tìm theo tên xã», 3 chip trạng thái, chip khu vực, chip nhóm, nút sắp xếp'],
  ['Đọc một thẻ xã', 'Có «Xã <tên>», khu vực · nhóm, nhãn Đạt/Chưa đạt, 6 chấm, n/6, «… lớp», «… lượt học», «Tăng x,y/100 người»'],
]);
T('Mặc định «Tất cả», «Mọi khu vực», «Mọi nhóm», «Cao → thấp»', 'P2', 'CL', 'Positive', { pre: [SO, 'Mở mới màn'] }, [
  ['Đọc các chip và nút sắp xếp', 'Đang chọn «Tất cả (n)», «Mọi khu vực», «Mọi nhóm»; nút «Cao → thấp»; ô tìm trống'],
  ['Đếm thẻ và đọc nhãn «N xã»', 'N = n của chip «Tất cả» = số thẻ (cuộn hết danh sách)'],
]);
G('Danh sách xã › [PW] Đếm, lọc, tìm');
T('Số đếm trên chip trạng thái đổi theo khu vực và nhóm', 'P1', 'DT', 'Business rule', { pre: [SO] }, [
  ['Chọn «Vùng cao», đọc 3 chip trạng thái', '«Đạt (a)» + «Chưa đạt (b)» = «Tất cả (n)» trong phạm vi Vùng cao'],
  ['Chọn thêm «Nhóm 3»', 'Ba số cập nhật theo phạm vi mới, đẳng thức vẫn đúng'],
  ['Bấm chip «Đạt»', 'Số thẻ và nhãn «N xã» = a'],
]);
T('Số đếm trên chip trạng thái đổi theo từ khóa tìm', 'P2', 'EP', 'Positive', { pre: [SO] }, [
  ['Gõ một phần tên xã có thật vào ô tìm', 'Chỉ còn xã có tên chứa từ khóa; ba số trên chip tính theo kết quả tìm'],
  ['Xóa từ khóa', 'Ba số và danh sách về như trước khi tìm'],
]);
T('Kết hợp chip «Đạt» + khu vực + nhóm + tìm tên', 'P1', 'PW', 'Combination', { pre: [SO, 'Chọn trước một xã đạt X làm mốc (khu vực, nhóm của X)'] }, [
  ['Chọn «Đạt», khu vực và nhóm của X', 'Mọi thẻ đều nhãn «Đạt», đúng khu vực, đúng nhóm; có X'],
  ['Gõ tên X', 'Còn thẻ X'],
  ['Bấm «Chưa đạt»', 'X không còn trong danh sách'],
]);
T('Đổi sắp xếp khi đang lọc không làm mất bộ lọc', 'P2', 'PW', 'Combination', { pre: [SO] }, [
  ['Chọn «Chưa đạt» và «Vùng cao», ghi tập xã', 'Ghi mốc'],
  ['Bấm nút sắp xếp', 'Nhãn «Thấp → cao»; tập xã không đổi, thứ tự n/6 không giảm; chip vẫn giữ'],
]);
T('Tìm tên xã không dấu', 'P2', 'EP', 'Boundary', { pre: [SO], data: 'Từ khóa: «tan lap», «Tân Lập», «TÂN LẬP»' }, [
  ['Gõ «Tân Lập»', 'Có thẻ Xã Tân Lập'],
  ['Gõ «TÂN LẬP»', 'Có thẻ Xã Tân Lập (design không phân biệt hoa thường)'],
  ['Gõ «tan lap»', '[PENDING D-31] ghi nhận, không chấm: design không bỏ dấu nên không ra; chưa có quy định phải bỏ dấu'],
]);
T('Tìm không thấy: hiện «Không có xã phù hợp bộ lọc.» và «0 xã»', 'P2', 'EG', 'Negative', { pre: [SO], data: 'Từ khóa «zzzz-khong-co»' }, [
  ['Gõ từ khóa theo Test Data', 'Hiện đúng «Không có xã phù hợp bộ lọc.»; nhãn «0 xã»; ba chip ghi (0)'],
  ['Xóa từ khóa', 'Dòng rỗng biến mất, danh sách hiện lại (đối chứng)'],
]);
T('Mức tăng lượt âm không hiển thị chữ «Tăng»', 'P2', 'BVA', 'Boundary', { pre: [SO, XATHU], data: 'Lượt năm học này ít hơn năm trước', clean: DON_XA }, [
  ['Dựng số liệu cho xã thử, mở «Danh sách xã», tìm xã thử', 'Thẻ không ghi «Tăng -x»; thể hiện là giảm hoặc số âm có nhãn đúng nghĩa; không có «+-»'],
]);
T('Bấm xã mở đúng chi tiết; quay lại xem bộ lọc có được giữ', 'P1', 'ST', 'Happy path', { pre: [SO] }, [
  ['Chọn một khu vực, bấm một xã không phải đầu danh sách', 'Chi tiết đúng tên, khu vực, nhóm của xã đã bấm'],
  ['Bấm «Quay lại»', 'Về «Danh sách xã»; ghi nhận chip, từ khóa, vị trí cuộn có được giữ không (design không quy định)'],
]);

file = 'MB-So-ChiTietXa.dc.html';
G('Chi tiết xã › [CL] Đủ khối');
T('Chi tiết xã có đủ 6 thẻ chỉ số đúng tên và thứ tự', 'P1', 'CL', 'Happy path', { pre: [SO] }, [
  ['Mở chi tiết một xã', 'Có «Xã <tên>», dòng khu vực · nhóm, kết luận «n/6 chỉ số đạt», «Điều kiện công nhận», KPI «Lớp học», «Lượt người học», «Điểm học tập»'],
  ['Cuộn hết «Kết quả 6 chỉ số»', 'Đủ 6 thẻ theo thứ tự: Quản lý Trung tâm bằng phần mềm; Hỗ trợ học trực tiếp và trực tuyến; Mức tăng lượt người học; Công khai thông tin khóa học số; Tỷ lệ tài liệu học tập được số hóa; Tỷ lệ lớp trực tuyến hoặc kết hợp'],
]);
T('Mỗi thẻ có «Tiêu chí», «Kết quả», «Minh chứng» và kết luận khớp điều kiện công nhận', 'P1', 'CL', 'Business rule', { pre: [SO] }, [
  ['Đọc 6 thẻ', 'Thẻ nào cũng có «Tiêu chí», «Kết quả», «Minh chứng:» không trống và nhãn đạt/chưa đạt'],
  ['Đếm thẻ đạt, so với «n/6»', 'Hai số bằng nhau'],
  ['Đọc hai dòng «Điều kiện công nhận»', '«Đạt ít nhất 4/6 chỉ số» ✓ khi n ≥ 4; «Chỉ số 3 … bắt buộc đạt» ✓ khi thẻ 3 đạt; kết luận Đạt chỉ khi cả hai ✓'],
]);
G('Chi tiết xã › [ST] Chọn năm học');
T('Mặc định là năm học hiện hành kèm dòng «Số liệu đến …»', 'P2', 'CL', 'Positive', { pre: [SO] }, [
  ['Mở mới chi tiết xã', 'Nút năm ghi năm học hiện hành; dòng phụ có «Số liệu đến <ngày>», ngày không sau ngày chạy'],
  ['Bấm «Chọn năm học»', 'Mở listbox, năm hiện hành được đánh dấu chọn; ghi nhận danh sách năm (design: 3 năm)'],
]);
T('Đổi năm học: kết luận, điều kiện công nhận và KPI cùng đổi', 'P1', 'ST', 'State transition', { pre: [SO, 'Xã có số liệu khác nhau ở ít nhất 2 năm'] }, [
  ['Ghi kết luận, n/6, hai dấu ✓/✕, 3 KPI của năm hiện hành', 'Ghi mốc'],
  ['Chọn một năm trước', 'Listbox đóng; tất cả giá trị đổi theo năm chọn; dòng phụ ghi «Kết quả chính thức» nếu năm đã chốt'],
  ['Chọn lại năm hiện hành', 'Các giá trị trở về đúng mốc bước 1'],
]);
T('Đổi năm học: 6 thẻ chỉ số và thanh tiến độ cùng đổi', 'P1', 'ST', 'State transition', { pre: [SO, 'Xã có số liệu khác nhau ở ít nhất 2 năm'] }, [
  ['Ghi «Kết quả» 6 thẻ của năm hiện hành', 'Ghi mốc'],
  ['Chọn một năm trước', 'Kết quả, nhãn đạt/chưa đạt, thanh CS3/5/6 và dòng «Thiếu»/«Cần thêm» theo năm chọn, không sót số năm trước'],
]);
T('Listbox năm đóng khi bấm ngoài hoặc Esc, không đổi năm', 'P3', 'EG', 'Negative', { pre: [SO] }, [
  ['Mở «Chọn năm học», bấm vùng ngoài danh sách', '[ASSUMPTION — hành vi listbox chuẩn] danh sách đóng, năm và số liệu không đổi (design không vẽ)'],
  ['Mở lại, nhấn Esc (hoặc nút back của thiết bị)', '[ASSUMPTION] danh sách đóng, vẫn ở màn chi tiết, năm không đổi'],
]);
G('Chi tiết xã › [BVA] Ngưỡng và số còn thiếu');
T('Thanh CS3, CS5, CS6 có vạch N1–N3 đúng ngưỡng', 'P2', 'CL', 'Output conformance', { pre: [SO] }, [
  ['Đọc các vạch trên thanh CS3, CS5, CS6', 'CS3: N1 5, N2 3, N3 2; CS5: 70%, 50%, 30%; CS6: 30%, 20%, 10% (hoặc đúng theo danh mục ngưỡng đang cấu hình, D-21)'],
  ['Nhìn vị trí vạch', 'Thứ tự N3 < N2 < N1 từ trái sang, không chồng chữ ở 390 px'],
]);
T('Vạch của nhóm mà xã thuộc về được làm đậm', 'P2', 'EP', 'Positive', { pre: [SO, 'Chọn được xã ở hai nhóm khác nhau'] }, [
  ['Mở xã nhóm 1', 'Vạch N1 đậm trên cả 3 thanh; «Tiêu chí» dùng ngưỡng nhóm 1'],
  ['Mở xã nhóm 3', 'Vạch N3 đậm; «Tiêu chí» dùng ngưỡng nhóm 3; câu mô tả ghi «xã nhóm 3»'],
]);
T('Kết quả đúng bằng ngưỡng: đạt và không hiện dòng «Thiếu»', 'P0', 'BVA', 'Boundary', { pre: [SO, XATHU], data: 'Xã thử nhóm 2, chỉ số 5 = đúng 50% (vd 75/150 tài liệu)', clean: DON_XA }, [
  ['Dựng số liệu, mở chi tiết xã thử', 'Thẻ CS5 ghi 50%'],
  ['Đọc nhãn và phần dưới thanh', 'Nhãn đạt; không có dòng «Thiếu 0 điểm phần trăm»'],
]);
T('CS6 «Cần thêm K lớp»: công thức design lệch D-30', 'P1', 'BVA', 'Business rule', { pre: [SO, XATHU], data: 'Xã thử nhóm 2 (ngưỡng 20%), 1 lớp trực tuyến/kết hợp trên 22 lớp đã khai giảng', clean: DON_XA, ref: 'D-30 Q-EL-90' }, [
  ['Dựng số liệu, mở chi tiết xã thử, đọc dòng dưới thanh CS6', '[PENDING D-30] ghi Spec mismatch, không chấm: design tính ceil(22×20%)−1 = 4 lớp; D-30 tính k nhỏ nhất để (1+k)/(22+k) ≥ 20% là 5 lớp'],
]);
T('CS6 «Cần thêm K lớp»: tổ chức thêm đúng K lớp có đạt ngưỡng không', 'P1', 'ST', 'Business rule', { pre: [SO, XATHU], data: 'Xã thử nhóm 2: 1/22 lớp trực tuyến/kết hợp; K là số hệ thống hiển thị', clean: DON_XA, ref: 'D-30 Q-EL-90' }, [
  ['Dựng số liệu, ghi K hiển thị', 'Ghi mốc K'],
  ['Khai giảng thêm K lớp trực tuyến/kết hợp cho xã thử, mở lại chi tiết', '[PENDING D-30] ghi Spec mismatch, không chấm (ghi tỷ lệ và nhãn): theo design K=4 → 5/26 = 19,2% chưa đạt; theo D-30 K=5 → 6/27 = 22,2% đạt'],
]);
T('CS3 chưa đạt: dòng «Thiếu X lượt/100 người — chỉ số bắt buộc»', 'P1', 'EP', 'Business rule', { pre: [SO, XATHU], data: 'Xã thử nhóm 2 có mức tăng dưới ngưỡng 3 (vd 2,4)', clean: DON_XA }, [
  ['Dựng số liệu, mở chi tiết, đọc thẻ CS3', 'Có «Kết quả» mức tăng và dòng thiếu kèm chữ «chỉ số bắt buộc»'],
  ['Cộng kết quả với X', 'Bằng đúng ngưỡng nhóm (2,4 + 0,6 = 3); số thập phân dùng dấu phẩy, không có đuôi 0,5999…'],
  ['Đọc đơn vị của kết quả và số thiếu', '[PENDING Q-EL-183] ghi nhận, không chấm: design ghi «lượt/100 người», TT 42 và case đặc tả ghi %'],
]);
T('CS5 chưa đạt: dòng «Thiếu N điểm phần trăm»', 'P2', 'EP', 'Positive', { pre: [SO, XATHU], data: 'Xã thử nhóm 2, chỉ số 5 = 40%', clean: DON_XA }, [
  ['Dựng số liệu, mở chi tiết, đọc thẻ CS5', 'Ghi «Thiếu 10 điểm phần trăm», thanh thể hiện chưa đạt'],
]);
T('CS3 âm hiển thị dấu trừ, không thành «+-»', 'P2', 'BVA', 'Boundary', { pre: [SO, XATHU], data: 'Lượt năm học này ít hơn năm trước', clean: DON_XA }, [
  ['Dựng số liệu, mở chi tiết, đọc thẻ CS3', 'Kết quả là số âm (một dấu trừ), không có «+-»; thanh không âm độ rộng, không tràn'],
  ['Đọc dòng «Thiếu»', 'Số thiếu = ngưỡng − kết quả (dương, lớn hơn ngưỡng)'],
]);
T('Năm chưa có số liệu: hiện «-», không kết luận đạt', 'P1', 'EG', 'Negative', { pre: [SO, XATHU], data: 'Xã thử mới, chưa nhập dân số và lượt', clean: DON_XA, ref: 'D-21' }, [
  ['Mở chi tiết xã thử', 'Chỉ tiêu thiếu hiện «-», không hiện 0 hay NaN'],
  ['Đọc kết luận và điều kiện công nhận', 'Không kết luận «Đạt»; không ✓ cho điều kiện thiếu số liệu'],
]);
T('Số liệu chưa được xác nhận có nhãn «Tạm tính» không', 'P1', 'CL', 'Business rule', { pre: [SO, XATHU], data: 'Số liệu đã nhập, lãnh đạo xã chưa xác nhận', clean: DON_XA, ref: 'D-33 Q-EL-82' }, [
  ['Dựng số liệu chưa xác nhận, mở chi tiết năm hiện hành', '[PENDING D-33] ghi Spec mismatch, không chấm: D-33 yêu cầu hiện «Tạm tính»; design chỉ ghi «Số liệu đến …», không vẽ nhãn «Tạm tính»'],
]);

// ═════════ LỚP LIÊN XÃ ═════════
S('UISLL', 'MB-So-LopLienXa.dc.html');
G('Danh sách lớp liên xã › [ST] Tab theo trạng thái');
T('Lớp đang diễn ra và lớp sắp tới nằm đúng tab', 'P1', 'ST', 'Happy path', { pre: [SO], data: 'Lớp A: bắt đầu = hiện tại + 10 phút; lớp B: ngày D+3', clean: DON_LOP }, [
  [`${LOP} A (hôm nay) và B (D+3)`, 'Tạo được hai lớp'],
  ['Chờ qua giờ bắt đầu lớp A, mở tab «Đang diễn ra»', 'Có lớp A, không có lớp B'],
  ['Mở tab «Sắp tới»', 'Có lớp B, không có lớp A'],
]);
T('Lớp đã kết thúc chuyển sang tab «Đã kết thúc»', 'P1', 'ST', 'Happy path', { pre: [SO], data: 'Lớp bắt đầu = hiện tại + 10 phút', clean: DON_LOP }, [
  [`${LOP}, chờ qua giờ bắt đầu`, 'Lớp ở tab «Đang diễn ra»'],
  ['Mở chi tiết, bấm «Kết thúc buổi học» và xác nhận nếu có', 'Thao tác hoàn tất'],
  ['Về danh sách, mở lần lượt 3 tab', 'Lớp chỉ còn ở «Đã kết thúc»'],
]);
T('Mở màn mặc định ở tab «Đang diễn ra»', 'P3', 'CL', 'Positive', { pre: [SO] }, [
  ['Bấm tab nav «Lớp liên xã»', 'Có tiêu đề «Lớp liên xã», nút «Tạo lớp», ô «Tìm kiếm»; tab «Đang diễn ra» đang chọn trong 3 tab'],
]);
G('Danh sách lớp liên xã › [EP] Tìm kiếm');
T('Tìm theo tên lớp trong tab đang mở', 'P2', 'EP', 'Positive', { pre: [SO], data: 'Hai lớp D+3 tên khác nhau (hậu tố ALPHA, BETA)', clean: DON_LOP }, [
  [`${LOP} ALPHA và BETA, mở tab «Sắp tới»`, 'Có cả hai lớp'],
  ['Gõ «ALPHA»', 'Chỉ còn lớp ALPHA'],
  ['Chuyển sang tab «Đã kết thúc», giữ từ khóa', 'Không hiện lớp ALPHA (tìm trong phạm vi tab)'],
  ['Gõ tên lớp dạng không dấu/ chữ thường, quay lại «Sắp tới»', '[PENDING D-31] ghi nhận kết quả tìm không dấu; chữ thường thì vẫn ra'],
]);
T('Tìm theo tên giảng viên trong tab đang mở', 'P2', 'EP', 'Positive', { pre: [SO], data: 'Lớp D+3 do giảng viên GV_A dạy', clean: DON_LOP }, [
  [`${LOP}, mở tab «Sắp tới»`, 'Thẻ lớp ghi «GV. …» của giảng viên đã chọn'],
  ['Gõ một phần họ tên giảng viên', 'Có lớp của case; mọi thẻ còn lại có tên giảng viên hoặc tên lớp chứa từ khóa'],
]);
T('Tab rỗng hoặc tìm không thấy hiện «Không có lớp phù hợp»', 'P2', 'EG', 'Negative', { pre: [SO], data: 'Từ khóa «zzzz-khong-co»' }, [
  ['Gõ từ khóa ở lần lượt 3 tab', 'Cả 3 tab hiện «Không có lớp phù hợp», không còn thẻ'],
  ['Xóa từ khóa', 'Tab có lớp hiện lại thẻ (đối chứng); tab thật sự rỗng giữ «Không có lớp phù hợp»'],
]);
G('Danh sách lớp liên xã › [CL] Thẻ lớp');
T('Lớp sắp tới hiện «—» ở ô «Học viên»', 'P2', 'BVA', 'Boundary', { pre: [SO], data: 'Lớp D+3', clean: DON_LOP }, [
  [`${LOP} ngày D+3, mở tab «Sắp tới»`, 'Thẻ có nhãn chế độ phát, tên lớp, GV, ngày giờ, số «Xã», «Điểm học tập»; ô «Học viên» là «—», không phải 0 hay số'],
]);
T('Thứ trong tuần trên thẻ khớp ngày của lớp', 'P2', 'EP', 'Output conformance', { pre: [SO], data: 'Lớp ngày thứ Hai kế tiếp và lớp ngày Chủ nhật kế tiếp', clean: DON_LOP }, [
  [`${LOP} vào thứ Hai và Chủ nhật kế tiếp`, 'Tạo được hai lớp'],
  ['Mở tab «Sắp tới», đối chiếu nhãn thứ với lịch thiết bị', 'Thứ khớp ngày (mock design ghi sai «Thứ 7, 21/12», không lấy làm kỳ vọng)'],
]);
T('Bấm thẻ lớp sắp tới mở đúng chi tiết lớp đó', 'P1', 'ST', 'Happy path', { pre: [SO], data: 'Hai lớp D+3 khác tên', clean: DON_LOP }, [
  [`${LOP} ALPHA và BETA`, 'Tạo được'],
  ['Ở tab «Sắp tới» bấm thẻ BETA', 'Chi tiết đúng tên, giảng viên, giờ của BETA (design tĩnh trỏ lớp mẫu, không lấy làm kỳ vọng)'],
]);
T('Bấm thẻ lớp đã kết thúc mở đúng chi tiết, không ở trạng thái «Đang phát»', 'P1', 'ST', 'Happy path', { pre: [SO], data: 'Lớp bắt đầu = hiện tại + 10 phút', clean: DON_LOP }, [
  [`${LOP}, chờ qua giờ bắt đầu rồi kết thúc buổi`, 'Lớp ở «Đã kết thúc»'],
  ['Bấm thẻ lớp ở tab «Đã kết thúc»', 'Chi tiết đúng tên lớp; không có nhãn «Đang phát»'],
]);

file = 'MB-So-LopLienXa-ChiTiet.dc.html';
G('Chi tiết lớp liên xã › [CL] Đủ khối');
T('Đầu trang và 3 KPI của lớp đang phát', 'P1', 'CL', 'Happy path', { pre: [SO], data: 'Lớp 2 xã, bắt đầu = hiện tại + 10 phút', clean: DON_LOP }, [
  [`${LOP} với 2 xã, chờ qua giờ bắt đầu`, 'Lớp ở «Đang diễn ra»'],
  ['Mở chi tiết', '«Chi tiết lớp liên xã», nhãn «Đang phát» và chế độ phát, tên lớp, «GV. … · Hôm nay <giờ>»'],
  ['Đọc 3 KPI', '«Xã» = 2; «Điểm học tập» = số điểm đã xác nhận khi tạo; «Đã điểm danh» = 0 khi chưa ai điểm danh'],
]);
T('Khối «Ghi nhận lượt học theo xã» liệt kê xã, điểm và số lượt', 'P1', 'CL', 'Happy path', { pre: [SO, 'THON_A thuộc một thôn của xã tham gia; DAN_A tự đăng ký (D-11), ghi danh lớp'], data: 'Lớp bắt đầu = hiện tại + 10 phút', clean: `xóa điểm danh, ghi danh; ${DON_LOP}` }, [
  [`${LOP}; THON_A điểm danh DAN_A sau giờ bắt đầu`, 'Điểm danh lưu được'],
  ['SO_A mở chi tiết lớp', 'Có dòng «Lượt học tính về xã và thôn/bản/tổ của từng học viên»; mỗi xã ghi tên, «N điểm», tổng lượt; DAN_A nằm ở đúng thôn trong hồ sơ'],
]);
G('Chi tiết lớp liên xã › [ST] Chế độ phát');
T('Chế độ phát ở chi tiết đúng theo lựa chọn lúc tạo', 'P1', 'EP', 'Positive', { pre: [SO], data: 'Lớp A chọn «Phát một chiều»; lớp B chọn «Tương tác hai chiều»', clean: DON_LOP }, [
  [`${LOP} A và B theo Test Data`, 'Tạo được'],
  ['Mở chi tiết lớp A', 'Radio «Phát một chiều» được chọn, mô tả «Chỉ giảng viên phát, hỏi đáp bằng tin nhắn»'],
  ['Mở chi tiết lớp B', 'Radio «Tương tác hai chiều» được chọn, mô tả «Điểm học tập bật mic, camera»'],
]);
T('Đổi chế độ khi đang phát', 'P1', 'ST', 'State transition', { pre: [SO], data: 'Lớp «Phát một chiều», bắt đầu = hiện tại + 10 phút', clean: DON_LOP }, [
  [`${LOP} một chiều, chờ qua giờ, mở chi tiết`, 'Đang chọn «Phát một chiều»'],
  ['Bấm «Tương tác hai chiều»', 'Chỉ một radio được chọn là «Tương tác hai chiều»; nhãn chế độ đầu trang khớp; [PENDING D-31] ghi nhận có hộp xác nhận không'],
  ['Bấm lại «Phát một chiều»', 'Radio và nhãn đầu trang trở về một chiều'],
]);
T('Chế độ đã đổi được giữ sau khi tải lại', 'P1', 'ST', 'State transition', { pre: [SO], data: 'Lớp «Phát một chiều», bắt đầu = hiện tại + 10 phút', clean: DON_LOP }, [
  [`${LOP}, chờ qua giờ, đổi sang «Tương tác hai chiều»`, 'Đang chọn hai chiều'],
  ['Thoát chi tiết, tải lại danh sách, mở lại lớp', 'Vẫn «Tương tác hai chiều»; thẻ ở danh sách ghi cùng chế độ'],
]);
T('Câu đề xuất một chiều ghi đúng số điểm và trạng thái sau khi chọn hai chiều', 'P2', 'EG', 'Business rule', { pre: [SO], data: 'Lớp có trên 30 điểm học', clean: DON_LOP, ref: 'D-31 Q-EL-35' }, [
  [`${LOP} chọn trên 30 điểm, mở chi tiết`, 'Nếu có câu «Lớp có N điểm tham gia … đề xuất phát một chiều»: N = KPI «Điểm học tập»'],
  ['Chọn «Tương tác hai chiều»', 'Câu đề xuất còn hay ẩn: ghi nhận, không chấm (D-31); design giữ câu và ghi «vượt 30 điểm»'],
]);
G('Chi tiết lớp liên xã › [CL] Ghi nhận lượt theo xã');
T('Mở và thu từng xã', 'P2', 'ST', 'Positive', { pre: [SO], data: 'Lớp 2 xã bắt đầu = hiện tại + 10 phút', clean: DON_LOP }, [
  [`${LOP} 2 xã, mở chi tiết`, 'Có 2 dòng xã; ghi nhận xã nào mở sẵn'],
  ['Bấm xã thứ nhất để thu rồi mở', 'Danh sách thôn ẩn rồi hiện; xã thứ hai không đổi'],
  ['Mở cả hai xã', 'Mỗi xã hiện đúng thôn của mình, không lẫn thôn xã khác'],
]);
T('Tổng lượt các thôn bằng số của xã', 'P0', 'EP', 'Business rule', { pre: [SO, 'THON_A điểm danh được; DAN_A, DAN_B, DAN_C tự đăng ký thuộc ít nhất 2 thôn cùng xã'], data: '3 người điểm danh Có mặt', clean: `xóa điểm danh, ghi danh; ${DON_LOP}` }, [
  [`${LOP}, ghi danh 3 người, điểm danh sau giờ bắt đầu`, 'Điểm danh lưu đủ 3'],
  ['Mở chi tiết, mở xã, cộng số các thôn', 'Tổng các thôn = số của xã = 3; «N điểm» không nhỏ hơn số thôn đang liệt kê'],
]);
T('Tổng lượt các xã bằng KPI «Đã điểm danh»', 'P0', 'EP', 'Business rule', { pre: [SO, 'DAN_A, DAN_B tự đăng ký thuộc 2 xã tham gia; cán bộ thôn điểm danh được ở mỗi xã'], data: '1 người mỗi xã', clean: `xóa điểm danh, ghi danh; ${DON_LOP}` }, [
  [`${LOP} 2 xã, ghi danh và điểm danh DAN_A, DAN_B`, 'Điểm danh lưu đủ 2'],
  ['Mở chi tiết, cộng số của mọi xã', 'Bằng KPI «Đã điểm danh» = 2; mỗi người tính đúng về xã trong hồ sơ (D-18)'],
]);
T('«Xem đủ N xã» mở danh sách đủ các xã tham gia', 'P1', 'ST', 'Happy path', { pre: [SO], data: 'Lớp có từ 4 xã', clean: DON_LOP }, [
  [`${LOP} từ 4 xã, mở chi tiết`, 'Liên kết ghi «Xem đủ N xã» với N = KPI «Xã»'],
  ['Bấm liên kết', 'Hiện đủ N xã, không trùng (design để liên kết rỗng nên bố cục đích chỉ ghi nhận)'],
]);
T('«Mời thêm xã» thêm được xã vào lớp', 'P1', 'ST', 'Happy path', { pre: [SO], data: 'Lớp 2 xã, mời thêm 1 xã', clean: DON_LOP }, [
  [`${LOP} 2 xã, mở chi tiết, bấm «Mời thêm xã»`, 'Mở chức năng chọn xã (design để liên kết rỗng; không có gì xảy ra → Failed, Spec mismatch)'],
  ['Chọn thêm 1 xã, xác nhận, tải lại chi tiết', 'KPI «Xã» = 3; KPI «Điểm học tập» tăng theo điểm được chọn của xã mới; xã cũ giữ nguyên'],
]);
G('Chi tiết lớp liên xã › [ST] Kết thúc buổi');
T('«Kết thúc buổi học» có hỏi xác nhận, Hủy giữ nguyên buổi', 'P1', 'ST', 'Error handling', { pre: [SO], data: 'Lớp bắt đầu = hiện tại + 10 phút', clean: DON_LOP }, [
  [`${LOP}, chờ qua giờ, mở chi tiết`, 'Lớp «Đang phát»'],
  ['Bấm «Kết thúc buổi học»', '[PENDING D-31] ghi nhận có hộp xác nhận không: design không vẽ; [ASSUMPTION — hành động không đảo ngược] nên có xác nhận'],
  ['Nếu có hộp xác nhận, chọn Hủy; không có thì ghi Blocked cho bước này', 'Lớp vẫn «Đang phát», chế độ và số liệu không đổi'],
]);
T('Xác nhận «Kết thúc buổi học» đưa lớp sang đã kết thúc', 'P0', 'ST', 'State transition', { pre: [SO], data: 'Lớp bắt đầu = hiện tại + 10 phút', clean: DON_LOP }, [
  [`${LOP}, chờ qua giờ, mở chi tiết`, 'Lớp «Đang phát»'],
  ['Bấm «Kết thúc buổi học», xác nhận nếu có', 'Nhãn «Đang phát» mất; không có lỗi'],
  ['Tải lại, mở tab «Đã kết thúc»', 'Lớp nằm ở «Đã kết thúc», không còn ở «Đang diễn ra»'],
]);
T('Lớp đã kết thúc không còn đổi chế độ hay kết thúc lần nữa', 'P1', 'ST', 'Negative', { pre: [SO], data: 'Lớp đã kết thúc do case tạo', clean: DON_LOP }, [
  [`${LOP}, chờ qua giờ rồi kết thúc buổi`, 'Lớp ở «Đã kết thúc»'],
  ['Mở chi tiết lớp', 'Không có nút «Kết thúc buổi học» (hoặc bị vô hiệu); radio «Chế độ phát» ẩn hoặc không đổi được'],
  ['Thử bấm radio chế độ còn lại, tải lại', 'Chế độ giữ như lúc kết thúc'],
]);
T('«Đã điểm danh» ở chi tiết và «Học viên» ở danh sách cùng nghĩa', 'P2', 'EP', 'Cross-module', { pre: [SO, 'DAN_A, DAN_B tự đăng ký, ghi danh lớp'], data: '2 ghi danh, chỉ điểm danh 1', clean: `xóa điểm danh, ghi danh; ${DON_LOP}` }, [
  [`${LOP}, ghi danh 2 người, điểm danh 1 người`, 'Lưu được'],
  ['Đọc «Đã điểm danh» ở chi tiết', 'Bằng 1'],
  ['Đọc «Học viên» trên thẻ ở danh sách', 'Ghi nhận 1 hay 2: design dùng cùng số 1.012 cho cả hai nhãn; khác 1 thì ghi rõ định nghĩa hệ thống đang dùng, không chấm'],
]);
T('Vào phòng trực tuyến của lớp liên xã từ mobile Sở', 'P1', 'CL', 'Cross-module', { pre: [SO], data: 'Lớp bắt đầu = hiện tại + 10 phút', clean: DON_LOP, ref: 'D-28; ONLX_01' }, [
  [`${LOP}, chờ qua giờ, mở chi tiết`, 'Lớp «Đang phát»'],
  ['Tìm lối vào phòng, video, chat, chia sẻ màn hình, ghi hình', '[PENDING Q-EL-184] ghi nhận, không chấm: design không có nút vào phòng; D-28 và ONLX_01 yêu cầu Sở tham gia được phòng trực tuyến'],
]);

// ═════════ TẠO LỚP LIÊN XÃ ═════════
S('UISTAO', 'MB-So-TaoLopLienXa.dc.html');
const DU = 'Tên lớp {N}; giảng viên GV_A; ngày D+1; giờ 19:30 – 21:00; 2 xã';
const FORM = 'Đăng nhập SO_A, mở «Lớp liên xã» → «Tạo lớp»';
G('Tạo lớp liên xã › [EP] Happy path');
T('Nhập đủ 5 trường bắt buộc, tạo lớp, lớp hiện ở đúng tab', 'P0', 'EP', 'Happy path', { pre: [FORM], data: DU, clean: DON_LOP }, [
  ['Đọc form, liệt kê mọi trường có dấu * và đối chiếu 5 trường bắt buộc', 'Đối chiếu dấu *: «Tên lớp», «Giảng viên», «Ngày học», «Giờ học», «Xã tham gia» phải có *; thiếu * → Failed. Trường không bắt buộc mà có * → Failed. Còn có khối «Điểm học tập tham gia», «Chế độ phát», nút «Tạo lớp và gửi thông báo cho xã»'],
  ['Nhập đủ theo Test Data, bấm nút tạo', 'Không báo lỗi; chuyển sang chi tiết hoặc danh sách lớp'],
  ['Mở tab «Sắp tới»', 'Có lớp {N} đúng giảng viên, ngày giờ, 2 xã'],
]);
T('Xã tham gia nhận thông báo sau khi Sở tạo lớp', 'P0', 'EP', 'Cross-module', { pre: [FORM, 'XA_A thuộc một trong hai xã mời; tài khoản xã khác không được mời để đối chứng'], data: DU, clean: DON_LOP }, [
  ['Tạo lớp theo Test Data có xã của XA_A', 'Tạo được'],
  ['Đăng nhập XA_A, mở «Thông báo»', 'Có thông báo về lớp {N} đúng ngày giờ'],
  ['Đăng nhập tài khoản của xã không được mời, mở «Thông báo»', 'Không có thông báo lớp {N} (đối chứng)'],
]);
G('Tạo lớp liên xã › [DT] Mặc định');
T('Chế độ phát mặc định là «Phát một chiều» có nhãn «Đề xuất»', 'P2', 'CL', 'Positive', { pre: [FORM] }, [
  ['Mở form mới, đọc khối «Chế độ phát»', 'Đang chọn «Phát một chiều» có nhãn «Đề xuất»; «Tương tác hai chiều» ghi «Phù hợp lớp dưới 30 điểm»'],
  ['Đọc ghi chú dưới hai lựa chọn', '«Học viên điểm danh tại điểm nào thì lượt học được ghi về xã và thôn/bản/tổ trong hồ sơ của học viên.»; thoát form không tạo lớp'],
]);
T('Mặc định chọn tất cả điểm học của các xã được mời', 'P1', 'EP', 'Business rule', { pre: [FORM, 'Biết số điểm học của 2 xã dùng thử'], data: '2 xã, chưa chỉnh điểm' }, [
  ['Chọn 2 xã tham gia', 'Dòng «X điểm tại Y xã» có Y = 2 và X = tổng điểm của 2 xã; có chữ «Mặc định chọn tất cả điểm học tập của xã»'],
  ['Bấm «X điểm tại Y xã»', 'Màn chọn điểm: mọi điểm của 2 xã đang tick; thoát không tạo lớp'],
]);
G('Tạo lớp liên xã › [EG] Trường bắt buộc');
T('Bỏ trống «Tên lớp» hoặc «Giảng viên» thì không tạo được', 'P1', 'EG', 'Validation', { pre: [FORM], data: DU, clean: DON_LOP }, [
  ['Nhập đủ trừ «Tên lớp», bấm tạo', 'Phải có lỗi tại đúng trường «Tên lớp», giữ nguyên form, không tạo lớp. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'],
  ['Nhập tên, xóa «Giảng viên», bấm tạo', 'Phải có lỗi tại đúng trường «Giảng viên», giữ form, không tạo lớp. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'],
  ['Kiểm 3 tab danh sách', 'Không có lớp mới của case'],
]);
T('Bỏ trống «Ngày học» hoặc «Giờ học» thì không tạo được', 'P1', 'EG', 'Validation', { pre: [FORM], data: DU, clean: DON_LOP }, [
  ['Nhập đủ trừ «Ngày học», bấm tạo', 'Phải có lỗi tại đúng trường «Ngày học», giữ form, không tạo lớp. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'],
  ['Nhập ngày, xóa «Giờ học», bấm tạo', 'Phải có lỗi tại đúng trường «Giờ học», giữ form, không tạo lớp. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'],
  ['Kiểm 3 tab danh sách', 'Không có lớp mới của case'],
]);
G('Tạo lớp liên xã › [ST] Chọn xã và điểm');
T('Bỏ chip xã làm giảm «X điểm tại Y xã»', 'P2', 'ST', 'State transition', { pre: [FORM], data: '3 xã đã chọn' }, [
  ['Chọn 3 xã, ghi X và Y', 'Y = 3'],
  ['Bấm × trên một chip', 'Chip mất; Y = 2; X giảm đúng số điểm của xã vừa bỏ; thoát không tạo lớp'],
]);
T('«Thêm xã» làm tăng «X điểm tại Y xã»', 'P2', 'ST', 'State transition', { pre: [FORM], data: '2 xã, thêm 1 xã' }, [
  ['Chọn 2 xã, ghi X và Y', 'Y = 2'],
  ['Bấm «Thêm xã», chọn thêm 1 xã', 'Có chip xã mới (hoặc chip gộp «+N xã»); Y = 3; X tăng đúng số điểm xã mới; thoát không tạo lớp'],
]);
T('Bỏ hết xã: chặn tạo, số điểm về 0', 'P1', 'BVA', 'Boundary', { pre: [FORM], data: DU, clean: DON_LOP }, [
  ['Nhập đủ, bỏ hết chip xã', 'Dòng điểm ghi 0 điểm, 0 xã'],
  ['Bấm «Tạo lớp và gửi thông báo cho xã»', 'Không tạo lớp, không gửi thông báo; «Xã tham gia *» được báo thiếu'],
]);
T('Sang «Chọn điểm» rồi xác nhận quay lại vẫn giữ dữ liệu đã nhập', 'P1', 'ST', 'State transition', { pre: [FORM], data: DU }, [
  ['Nhập đủ, chọn «Tương tác hai chiều», ghi lại', 'Ghi mốc'],
  ['Bấm «X điểm tại Y xã», bỏ 1 điểm, bấm «Xác nhận … điểm»', 'Về form; số điểm giảm 1'],
  ['Đọc lại các trường', 'Tên, giảng viên, ngày, giờ, xã, chế độ phát giữ nguyên mốc; thoát không tạo lớp'],
]);
T('Sang «Chọn điểm» rồi bấm Quay lại vẫn giữ form', 'P2', 'ST', 'State transition', { pre: [FORM], data: DU }, [
  ['Nhập đủ, mở màn chọn điểm', 'Mở màn chọn điểm'],
  ['Bấm «Quay lại»', 'Form còn đủ tên, giảng viên, ngày, giờ, xã, chế độ phát; thoát không tạo lớp'],
]);
G('Tạo lớp liên xã › [BVA] Ngưỡng và giá trị thời gian');
T('Số điểm quanh mốc 30: chế độ mặc định và khả năng chọn hai chiều', 'P2', 'BVA', 'Boundary', { pre: [FORM, 'Đủ điểm học để chọn 29, 30, 31 điểm'], data: '29 / 30 / 31 điểm', ref: 'D-31 Q-EL-35' }, [
  ['Chọn 29 điểm, đọc chế độ đang chọn', 'Ghi nhận, không chấm (D-31)'],
  ['Chọn 30 rồi 31 điểm, đọc chế độ; thử chọn «Tương tác hai chiều»', '[PENDING Q-EL-185] ghi nhận, không chấm: design ghi «Tự áp dụng khi có từ 30 điểm» nhưng radio vẫn chọn được và có nhãn «Đề xuất»; ngưỡng 30 ghi nhận, không chấm (D-31); thoát không tạo lớp'],
]);
T('Ngày quá khứ hoặc giờ kết thúc không sau giờ bắt đầu', 'P1', 'EG', 'Validation', { pre: [FORM], data: 'Lượt 1: ngày D−1; lượt 2: giờ 21:00 – 19:30; lượt 3: 19:30 – 19:30', clean: DON_LOP }, [
  ['Nhập đủ với ngày D−1, bấm tạo', '[PENDING D-31] ghi nhận chặn hay cho tạo; chặn thì chép thông báo'],
  ['Sửa ngày D+1, giờ 21:00 – 19:30, bấm tạo', '[PENDING D-31] ghi nhận; [ASSUMPTION] không lưu lớp có giờ kết thúc trước giờ bắt đầu'],
  ['Sửa giờ 19:30 – 19:30, bấm tạo', 'Ghi nhận; không trắng trang, không lỗi máy chủ'],
]);
T('Bấm «Tạo lớp…» hai lần liên tiếp chỉ tạo một lớp và một thông báo', 'P0', 'EG', 'Error handling', { pre: [FORM, 'XA_A thuộc một xã được mời'], data: DU, clean: DON_LOP }, [
  ['Nhập đủ, bấm nút tạo hai lần thật nhanh', 'Không báo lỗi trắng trang'],
  ['Mở tab «Sắp tới», đếm lớp {N}', 'Đúng 1 lớp'],
  ['Đăng nhập XA_A, mở «Thông báo»', 'Đúng 1 thông báo cho lớp {N}'],
]);

// ═════════ CHỌN ĐIỂM HỌC TẬP ═════════
S('UISCD', 'MB-So-ChonDiemHoc.dc.html');
const CD = 'Đăng nhập SO_A, mở form «Tạo lớp», chọn 2–3 xã, bấm «X điểm tại Y xã» (không bấm tạo lớp)';
G('Chọn điểm tham gia › [EP] Happy path và mặc định');
T('Chọn một số điểm rồi «Xác nhận»: form hiện đúng số điểm, số xã', 'P0', 'EP', 'Happy path', { pre: [CD], data: 'Giữ 2 điểm xã A, 1 điểm xã B' }, [
  ['Bấm «Bỏ chọn», tick 2 điểm xã A và 1 điểm xã B', '«Đã chọn 3/N điểm · 2 xã»; nút «Xác nhận 3 điểm»'],
  ['Bấm «Xác nhận 3 điểm»', 'Về form; khối điểm ghi «3 điểm tại 2 xã»'],
]);
T('Điểm đã xác nhận được đúng vào lớp sau khi tạo', 'P0', 'EP', 'Cross-module', { pre: [CD], data: 'Tên {N}; giữ 1 điểm mỗi xã', clean: DON_LOP }, [
  ['Tick đúng 1 điểm mỗi xã (2 xã), xác nhận', 'Form ghi «2 điểm tại 2 xã»'],
  ['Điền các trường còn lại, tạo lớp, mở chi tiết', 'KPI «Điểm học tập» = 2, «Xã» = 2; không có điểm ngoài danh sách đã tick'],
]);
T('Mặc định mọi điểm của xã đã chọn được tick', 'P1', 'CL', 'Business rule', { pre: [CD, 'Mở lần đầu, chưa bấm gì'] }, [
  ['Đọc «Đã chọn X/N điểm» và checkbox từng xã', '[PENDING Q-EL-186] ghi nhận, không chấm: form ghi «Mặc định chọn tất cả điểm học tập của xã» (X = N) nhưng design mock bỏ sẵn 4 điểm (46/50)'],
]);
G('Chọn điểm tham gia › [DT] Checkbox xã và chọn hàng loạt');
T('Checkbox xã ba trạng thái và nhãn «on/total»', 'P1', 'ST', 'State transition', { pre: [CD, 'Xã A có ít nhất 3 điểm'] }, [
  ['Tick đủ điểm xã A', 'Checkbox xã A ở trạng thái chọn hết; nhãn «n/n»'],
  ['Bỏ 1 điểm', 'Checkbox xã A ở trạng thái một phần; nhãn «(n−1)/n»; tổng «Đã chọn» giảm 1'],
  ['Bỏ hết điểm xã A', 'Checkbox xã A trống; nhãn «0/n»'],
]);
T('Bấm checkbox xã chọn hoặc bỏ toàn bộ điểm của xã', 'P1', 'ST', 'Positive', { pre: [CD] }, [
  ['Đưa xã A về trạng thái một phần, bấm checkbox xã A', 'Mọi điểm xã A được tick'],
  ['Bấm lại checkbox xã A', 'Mọi điểm xã A bỏ tick'],
  ['Kiểm xã B', 'Lựa chọn xã B không đổi'],
]);
T('«Chọn tất cả» tick mọi điểm và cập nhật tổng', 'P2', 'EP', 'Positive', { pre: [CD] }, [
  ['Bỏ vài điểm rồi bấm «Chọn tất cả»', '«Đã chọn N/N điểm»; mọi checkbox xã ở trạng thái chọn hết'],
  ['Đọc nút dưới', '«Xác nhận N điểm»'],
]);
T('«Bỏ chọn» bỏ mọi điểm và cập nhật tổng', 'P2', 'EP', 'Positive', { pre: [CD] }, [
  ['Bấm «Bỏ chọn»', '«Đã chọn 0/N điểm»; mọi checkbox xã và điểm trống'],
  ['Mở/thu một xã', 'Trạng thái bỏ chọn giữ nguyên'],
]);
T('Hai xã cùng có «Nhà văn hóa xã»: bỏ tick một điểm không đổi điểm xã kia', 'P0', 'EG', 'Negative', { pre: [CD, 'Chọn hai xã cùng có điểm tên «Nhà văn hóa xã»'] }, [
  ['Bấm «Chọn tất cả», bỏ tick «Nhà văn hóa xã» của xã A', 'Chỉ điểm của xã A bỏ tick (design lưu theo tên nên bật/tắt cùng nhau: thấy vậy là Failed)'],
  ['Kiểm «Nhà văn hóa xã» của xã B và tổng', 'Xã B vẫn tick; tổng giảm đúng 1'],
]);
T('Hai điểm trùng tên: điểm được giữ đúng vào lớp đã tạo', 'P1', 'EG', 'Cross-module', { pre: [CD, 'Hai xã cùng có «Nhà văn hóa xã»'], data: 'Tên {N}; chỉ tick «Nhà văn hóa xã» của xã B', clean: DON_LOP }, [
  ['«Bỏ chọn», tick «Nhà văn hóa xã» xã B, xác nhận', '«1 điểm tại 1 xã»'],
  ['Điền còn lại, tạo lớp, mở chi tiết', 'Điểm ghi nhận thuộc xã B; không có điểm của xã A'],
]);
G('Chọn điểm tham gia › [EP] Tìm kiếm');
T('Tìm theo tên xã trong màn chọn điểm', 'P2', 'EP', 'Positive', { pre: [CD], data: 'Từ khóa: tên xã A' }, [
  ['Gõ tên xã A vào «Tìm xã, thôn/bản/tổ»', 'Chỉ còn khối xã A (design chưa có xử lý tìm: danh sách không đổi → Failed, Spec mismatch theo placeholder)'],
  ['Xóa từ khóa', 'Đủ các xã hiện lại'],
  ['Gõ tên xã A không dấu', '[PENDING D-31] ghi nhận, không chấm'],
]);
T('Tìm theo thôn và giữ lựa chọn đang bị ẩn', 'P1', 'PW', 'Combination', { pre: [CD], data: 'Từ khóa: tên một thôn của xã A' }, [
  ['Ghi tổng đã chọn X, gõ tên thôn', 'Hiện điểm khớp kèm xã của nó; tổng vẫn X'],
  ['Bỏ tick điểm tìm được, xóa từ khóa', 'Tổng = X−1; lựa chọn các điểm vừa bị ẩn giữ nguyên'],
]);
G('Chọn điểm tham gia › [BVA] Biên và băng báo');
T('0 điểm: nút «Xác nhận 0 điểm» bị chặn', 'P1', 'BVA', 'Boundary', { pre: [CD] }, [
  ['Bấm «Bỏ chọn»', 'Nút «Xác nhận 0 điểm»'],
  ['Bấm nút', '[ASSUMPTION — lớp phải có điểm tham gia] không xác nhận được hoặc form không cho tạo lớp với 0 điểm; ghi nhận cách chặn'],
]);
T('Số xã trên dòng tổng giảm khi bỏ hết điểm của một xã', 'P2', 'BVA', 'Boundary', { pre: [CD, 'Đã chọn 3 xã'] }, [
  ['Tick hết, ghi số xã', '3 xã'],
  ['Bỏ hết điểm của một xã', 'Dòng tổng còn 2 xã (design ghi cứng «18 xã»: số xã không đổi → Failed)'],
]);
T('Băng báo chế độ phát đổi quanh mốc 30 điểm', 'P3', 'BVA', 'Output conformance', { pre: [CD, 'Đủ điểm để chọn 29 và 30'], ref: 'D-31 Q-EL-35' }, [
  ['Chọn 29 điểm, đọc băng báo', 'Ghi nhận, không chấm (D-31) (design: «Dưới 30 điểm, lớp có thể tương tác hai chiều.»)'],
  ['Chọn 30 điểm, đọc băng báo', 'Ghi nhận, không chấm (D-31) (design: «Từ 30 điểm trở lên, lớp sẽ phát một chiều.»)'],
]);
T('Điểm «Chưa khai báo thiết bị» hoặc thiếu tivi có mời được không', 'P2', 'EG', 'Business rule', { pre: [CD, 'Một xã có điểm chưa khai báo thiết bị'], ref: 'D-33 Q-EL-120' }, [
  ['Đọc dòng điểm chưa khai báo', 'Có chữ «Chưa khai báo thiết bị», phân biệt được với điểm đủ thiết bị'],
  ['Tick điểm đó và một điểm chỉ có «Máy chiếu, loa», xác nhận', '[PENDING Q-EL-186] ghi nhận, không chấm: design cho chọn; D-33 đòi tivi, loa, đường truyền cho lớp kết hợp, chưa rõ có áp cho lớp liên xã'],
]);
T('Quay lại không bấm xác nhận: số điểm trên form giữ như cũ', 'P2', 'ST', 'Negative', { pre: [CD] }, [
  ['Ghi «X điểm» trên form, mở màn chọn, bỏ 2 điểm', 'Tổng trên màn chọn = X−2'],
  ['Bấm «Quay lại», không bấm «Xác nhận»', '[ASSUMPTION — quay lại là hủy] form vẫn ghi X; hệ lưu ngay khi tick thì ghi nhận'],
]);

// ═════════ XÃ TỔNG QUAN ═════════
S('UISXTQ', 'MB-Xa-TongQuan.dc.html');
G('Tổng quan xã › [CL] Bố cục và liên kết');
T('Đối chiếu bố cục, nhãn, chú giải tổng quan xã', 'P1', 'CL', 'Happy path', { pre: [XA] }, [
  ['Mở tổng quan xã', 'Có «Trung tâm học tập cộng đồng», «Xã <tên>», «Nhóm g», pill năm học; thẻ «Kết quả 06 chỉ số» với 6 chấm và chú giải «Đạt / dự báo đạt», «Nguy cơ, thiếu minh chứng»'],
  ['Cuộn hết màn', 'Có KPI «Lớp đang mở», «Lượt người học năm học này», «Điểm học tập», «Lượt tăng so với năm trước», khối «Tiến độ theo thôn/bản/tổ»'],
]);
T('«Xem cảnh báo» mở màn Cảnh báo nguy cơ', 'P1', 'ST', 'Happy path', { pre: [XA, 'Xã đang có chỉ số nguy cơ'] }, [
  ['Bấm «Xem cảnh báo» trên thẻ «Nguy cơ không đạt tiêu chí»', 'Mở «Cảnh báo nguy cơ» của đúng xã; nav «Cảnh báo» nổi bật'],
]);
T('«Chi tiết» mở màn Theo dõi 06 chỉ số', 'P1', 'ST', 'Happy path', { pre: [XA] }, [
  ['Bấm «Chi tiết» ở thẻ «Kết quả 06 chỉ số»', 'Mở «Theo dõi 06 chỉ số» của đúng xã, cùng năm học'],
]);
T('«Xem đủ N điểm» hiện đủ thôn/điểm học của xã', 'P1', 'ST', 'Happy path', { pre: [XA, 'Xã có nhiều thôn hơn số hiện sẵn'] }, [
  ['Đọc số N trên liên kết', 'N = KPI «Điểm học tập»'],
  ['Bấm liên kết', 'Hiện đủ N điểm, không trùng, đều thuộc xã đang đăng nhập (design để liên kết rỗng: bố cục đích chỉ ghi nhận)'],
]);
G('Tổng quan xã › [DT] Thẻ nguy cơ và chỉ số');
T('Nội dung thẻ «Nguy cơ» khớp các chỉ số ở màn Cảnh báo', 'P1', 'DT', 'Cross-module', { pre: [XA, 'Xã đang có chỉ số nguy cơ / thiếu minh chứng'] }, [
  ['Ghi các số chỉ số được nêu trên thẻ nguy cơ', 'Ghi mốc'],
  ['Mở Cảnh báo, ghi số chỉ số và nhãn từng khối', 'Mọi chỉ số trên thẻ có khối tương ứng; «dự báo chưa đạt» và «thiếu minh chứng» đúng loại nhãn; chỉ số bắt buộc ghi «(bắt buộc)»'],
]);
T('Bổ sung đủ minh chứng làm thẻ nguy cơ bỏ chỉ số đó', 'P1', 'ST', 'State transition', { pre: [XA, XATHU], data: 'Xã thử có chỉ số 4 thiếu minh chứng', clean: DON_XA }, [
  ['Mở tổng quan xã thử, đọc thẻ nguy cơ', 'Thẻ nêu chỉ số 4 thiếu minh chứng'],
  ['Bổ sung đủ minh chứng chỉ số 4, chờ số liệu cập nhật, tải lại', 'Thẻ không còn nêu chỉ số 4; chấm số 4 đổi sang đạt'],
]);
T('Không còn chỉ số nguy cơ: thẻ cảnh báo ẩn hoặc đổi nội dung', 'P2', 'BVA', 'Boundary', { pre: [XA, XATHU], data: 'Xã thử đạt cả 6 chỉ số', clean: DON_XA }, [
  ['Dựng số liệu đạt 6/6, mở tổng quan', 'Không còn câu nguy cơ cũ, 6 chấm xanh; ghi nhận thẻ ẩn hay đổi nội dung (design không vẽ)'],
]);
T('«n/6 chỉ số dự báo đạt cuối kỳ» khớp số chấm xanh', 'P0', 'CL', 'Business rule', { pre: [XA] }, [
  ['Đọc n và đếm chấm kiểu «Đạt / dự báo đạt»', 'Hai số bằng nhau; 6 chấm đánh số 1–6'],
  ['Mở «Chi tiết», đọc «Dự báo cuối kỳ»', 'Cùng n; chỉ số có chấm xanh có nhãn «Đạt» hoặc «Dự báo đạt»'],
]);
G('Tổng quan xã › [EP] Số liệu theo thôn');
T('Tổng lượt các thôn bằng KPI «Lượt người học năm học này»', 'P0', 'EP', 'Business rule', { pre: [XA] }, [
  ['Bấm «Xem đủ N điểm», cộng lượt của mọi điểm', 'Ghi tổng'],
  ['So với KPI «Lượt người học năm học này»', 'Bằng nhau; lệch thì ghi phần chênh và điểm liên quan (mock design đã đủ 416 chỉ với 6/8 điểm, không lấy làm kỳ vọng)'],
]);
T('Tổng chênh lệch các thôn so với KPI «Lượt tăng so với năm trước»', 'P1', 'EP', 'Business rule', { pre: [XA] }, [
  ['Cộng chênh lệch của mọi điểm, so với KPI «Lượt tăng»', '[PENDING Q-EL-187] ghi nhận hai số, không chấm: design cộng 6 thôn ra +4 còn KPI ghi +87; chưa rõ KPI so cùng kỳ hay không'],
]);
T('Thôn tăng hiển thị dấu «+» và đúng số năm trước', 'P2', 'EP', 'Positive', { pre: [XA, 'Có thôn lượt năm nay cao hơn năm trước'] }, [
  ['Chọn một thôn tăng, đọc lượt, chênh lệch, «Năm học trước: m lượt»', 'Chênh lệch = lượt − m, mang dấu «+»'],
]);
T('Thôn giảm hoặc không đổi hiển thị dấu đúng', 'P2', 'BVA', 'Boundary', { pre: [XA, 'Có thôn giảm và thôn bằng năm trước; thiếu → dựng ở xã thử, không được thì Blocked'] }, [
  ['Đọc thôn giảm', 'Chênh lệch = lượt − m, một dấu «−», phân biệt với thôn tăng'],
  ['Đọc thôn bằng năm trước', 'Hiện 0, không «+-0», «−0»; ghi nhận kiểu hiển thị'],
]);
T('Lượt tăng toàn xã âm không hiện «+-»', 'P2', 'BVA', 'Boundary', { pre: [XA, XATHU], data: 'Xã thử lượt năm nay ít hơn năm trước', clean: DON_XA }, [
  ['Dựng số liệu, mở tổng quan xã thử, đọc KPI «Lượt tăng»', 'Số âm một dấu trừ, không có «+-»'],
]);
T('Số liệu chưa xác nhận có nhãn «Tạm tính» ở tổng quan xã', 'P1', 'CL', 'Business rule', { pre: [XA, XATHU], data: 'Số liệu đã nhập, chưa xác nhận', clean: DON_XA, ref: 'D-33 Q-EL-82' }, [
  ['Dựng số liệu chưa xác nhận, mở tổng quan xã thử', '[PENDING D-33] ghi Spec mismatch, không chấm: D-33 yêu cầu «Tạm tính»; design không vẽ nhãn này'],
]);

// ═════════ XÃ CHỈ SỐ VÀ CẢNH BÁO ═════════
S('UISXCS', 'MB-Xa-ChiSo.dc.html');
G('Theo dõi 06 chỉ số › [CL] Bố cục');
T('6 dòng chỉ số đủ tên và nhãn trạng thái', 'P1', 'CL', 'Happy path', { pre: [XA] }, [
  ['Mở tab «Chỉ số»', 'Có «Theo dõi 06 chỉ số», «Kết quả chung», «Đã đạt đến <ngày>», «Dự báo cuối kỳ theo tiến độ», câu luật 4/6 bắt buộc chỉ số 3 và «Ngưỡng theo nhóm xã g»'],
  ['Cuộn «Từng chỉ số»', 'Đủ 6 dòng đúng thứ tự, mỗi dòng có tên, nhãn trạng thái, dòng kết quả'],
]);
T('Mỗi dòng ghi đúng kỳ tính và có thời điểm cập nhật', 'P2', 'CL', 'Output conformance', { pre: [XA], ref: 'D-34 Q-EL-89' }, [
  ['Đọc «Kỳ tính» 6 dòng', 'Chỉ số 3: «Năm học … · bắt buộc»; chỉ số 1, 2, 4, 5, 6: «Năm <năm dương lịch>»'],
  ['Đọc chân trang', '«Hệ thống tự tính từ số liệu thực tế · Cập nhật <ngày giờ>»; thời điểm không ở tương lai'],
]);
G('Theo dõi 06 chỉ số › [DT] Kết quả chung');
T('Số «Đã đạt» khớp số dòng nhãn «Đạt»', 'P0', 'DT', 'Business rule', { pre: [XA] }, [
  ['Đếm dòng nhãn «Đạt»', 'Bằng tử số «a/6 Đã đạt đến …»'],
  ['Đối chiếu từng dòng «Đạt» với ngưỡng nhóm ghi trên dòng', 'Không dòng «Đạt» nào có kết quả dưới ngưỡng'],
]);
T('Số «Dự báo» khớp nhãn từng dòng và kết luận chung', 'P0', 'DT', 'Business rule', { pre: [XA] }, [
  ['Đếm dòng «Đạt» + «Dự báo đạt»', 'Bằng tử số «b/6 Dự báo cuối kỳ»'],
  ['Đọc «Kết quả chung»', '«Dự báo chưa đạt» khi b < 4 hoặc chỉ số 3 không thuộc nhóm đạt/dự báo đạt; giá trị dự báo chỉ ghi nhận (D-31 Q-EL-92)'],
]);
T('Phân biệt được 4 nhãn «Đạt», «Dự báo đạt», «Nguy cơ», «Thiếu minh chứng»', 'P2', 'EP', 'Positive', { pre: [XA, 'Xã có đủ 4 loại trạng thái; thiếu loại nào thì loại đó Blocked'] }, [
  ['Đọc nhãn 6 dòng', 'Mỗi nhãn có chữ rõ, màu khác nhau, không chỉ dựa vào màu'],
  ['Đối chiếu kết quả từng dòng với nhãn', '«Thiếu minh chứng» đi với số minh chứng còn thiếu; tiêu chí phân biệt «Dự báo đạt»/«Nguy cơ» ghi nhận (D-31)'],
]);
T('Xã đạt cả 6 chỉ số: nhãn và kết luận chung', 'P2', 'BVA', 'Boundary', { pre: [XA, XATHU], data: 'Xã thử đạt 6/6', clean: DON_XA }, [
  ['Dựng số liệu, mở tab «Chỉ số»', '«6/6» ở đã đạt và dự báo; 6 nhãn «Đạt»; kết luận không còn «Dự báo chưa đạt», chép nguyên văn'],
]);
G('Theo dõi 06 chỉ số › [ST] Điều hướng và nhất quán');
T('Bấm dòng chưa đạt mở đúng khối cảnh báo của chỉ số đó', 'P1', 'ST', 'Happy path', { pre: [XA, 'Chỉ số 6 đang «Nguy cơ»'] }, [
  ['Bấm dòng chỉ số 6', 'Mở «Cảnh báo nguy cơ», khối chỉ số 6 nằm trong vùng nhìn hoặc được làm nổi; không chỉ dừng ở đầu trang mà không thấy khối (ghi nhận cách dẫn)'],
]);
T('Bấm dòng đang «Đạt»: ghi nhận đích mở', 'P3', 'EG', 'Negative', { pre: [XA] }, [
  ['Bấm một dòng nhãn «Đạt»', 'Ghi nhận, không chấm: design vẫn sang màn Cảnh báo dù chỉ số không có cảnh báo; không trắng trang'],
]);
T('Thiếu dân số: chỉ số 3 hiện «-», không đưa số dự báo', 'P1', 'EG', 'Negative', { pre: [XA, XATHU], data: 'Xã thử chưa có dân số 15–60', clean: DON_XA, ref: 'D-21; D-35' }, [
  ['Mở tab «Chỉ số» của xã thử', 'Dòng 3 hiện «-», không hiện 0, NaN hay số dự báo; không nhãn «Đạt»'],
  ['Mở màn Cảnh báo', 'Khối chỉ số 3 (nếu có) không đưa số «còn thiếu» bịa; nêu thiếu số liệu hoặc «-»'],
]);
T('Số chỉ số của cùng một xã giống nhau ở vai Xã và vai Sở', 'P0', 'EP', 'Cross-module', { pre: [XA, SO, 'Chọn cùng xã, cùng năm học, chạy liền nhau'] }, [
  ['XA_A ghi kết quả chỉ số 3, 5, 6 và số «đã đạt»', 'Ghi mốc'],
  ['SO_A mở chi tiết đúng xã đó', 'CS3, CS5, CS6 và n/6 trùng mốc (mock design lệch 4,1/62%/5/6 và 2,1/46%/2/6, không lấy làm kỳ vọng)'],
  ['So đơn vị CS3 ở hai vai', '[PENDING Q-EL-183] ghi nhận đơn vị, không chấm'],
]);

file = 'MB-Xa-CanhBao.dc.html';
G('Cảnh báo nguy cơ › [CL] Bố cục');
T('Số ở tiêu đề = số khối cảnh báo = badge nav', 'P1', 'CL', 'Happy path', { pre: [XA, 'Xã có chỉ số cần xử lý'] }, [
  ['Đọc «N chỉ số cần xử lý…» và ngày dự báo', 'Câu có N và «tiến độ thực hiện đến <ngày>»'],
  ['Đếm khối chỉ số và đọc badge', 'Số khối = N = badge'],
]);
T('Thứ tự khối: chỉ số 3 bắt buộc đứng đầu, khối đã đủ minh chứng ở cuối', 'P2', 'CL', 'Output conformance', { pre: [XA, 'Chỉ số 3 đang nguy cơ'] }, [
  ['Cuộn từ đầu đến cuối', 'Khối đầu là chỉ số 3 có «(bắt buộc)»; cuối màn là khối «Chỉ số … đã đủ minh chứng»; thứ tự còn lại ghi nhận (design: 6, 5, 4)'],
]);
G('Cảnh báo nguy cơ › [EP] Số liệu cảnh báo');
T('CS3: «còn thiếu» = lượt cần đạt − lượt hiện có', 'P1', 'EP', 'Business rule', { pre: [XA, 'Chỉ số 3 đang nguy cơ'], ref: 'D-31 Q-EL-92' }, [
  ['Đọc «Còn thiếu X lượt» và «Đang tăng a/b lượt cần đạt»', 'X = b − a'],
  ['Đối chiếu a với tổng tăng ở tổng quan xã', 'Ghi nhận hai số và phần chênh (Q-EL-187)'],
]);
T('CS3: số dự báo cuối năm học được ghi nhận, không chấm công thức', 'P3', 'EP', 'Output conformance', { pre: [XA, 'Chỉ số 3 đang nguy cơ'], ref: 'D-31 Q-EL-92' }, [
  ['Đọc «dự báo cuối năm học c lượt (d/100 người)»', 'Ghi c, d; c < b khi nhãn là «Nguy cơ»; không chấm công thức dự báo'],
  ['So d với «Tăng … lượt/100 người» ở màn Chỉ số', 'Ghi rõ số nào là hiện tại, số nào là dự báo; đơn vị [PENDING Q-EL-183]'],
]);
T('Danh sách thôn/bản/tổ có kết quả thấp', 'P2', 'EP', 'Positive', { pre: [XA, 'Chỉ số 3 đang nguy cơ'], ref: 'D-31 Q-EL-91' }, [
  ['Đọc khối «Thôn/bản/tổ có kết quả thấp»', 'Mỗi dòng có tên thôn của xã, «hiện / năm trước», chênh lệch = hiện − năm trước'],
  ['Đối chiếu với tổng quan xã', 'Số từng thôn trùng; tiêu chí chọn thôn chỉ ghi nhận, không chấm'],
]);
G('Cảnh báo nguy cơ › [ST] Gửi đề nghị mở lớp');
T('«Gửi đề nghị mở lớp cho Trung tâm» có phản hồi và Trung tâm nhận được', 'P1', 'ST', 'Happy path', { pre: [XA, 'Chỉ số 6 đang nguy cơ; BGD_A của Trung tâm xã'], data: 'Đề nghị gửi trong case, ghi giờ gửi để nhận diện', clean: 'thu hồi / xóa đề nghị do case gửi' }, [
  ['Bấm «Gửi đề nghị mở lớp cho Trung tâm»', '[PENDING Q-EL-188] ghi nhận phản hồi: design để liên kết rỗng, STT 53/132 không có nút này; không trắng trang'],
  ['Đăng nhập BGD_A, mở thông báo / đề xuất mở lớp', '[PENDING Q-EL-188] ghi nhận Trung tâm nhận được không, xem ở đâu, nội dung gì'],
]);
T('Trạng thái nút và nơi theo dõi đề nghị sau khi gửi', 'P2', 'ST', 'State transition', { pre: [XA, 'Chỉ số 6 đang nguy cơ'], data: 'Một đề nghị gửi trong case', clean: 'thu hồi / xóa đề nghị do case gửi', ref: 'STT 53, 132' }, [
  ['Bấm gửi, rời màn rồi quay lại', '[PENDING Q-EL-188] ghi nhận nút còn bấm được hay ghi đã gửi'],
  ['Kiểm chỉ số 6 và badge', 'Gửi đề nghị không làm khối chỉ số 6 biến mất hay đổi tỷ lệ khi chưa có lớp mới'],
]);
T('Bấm «Gửi đề nghị» hai lần không tạo hai đề nghị', 'P1', 'EG', 'Error handling', { pre: [XA, 'Chỉ số 6 đang nguy cơ; BGD_A'], data: 'Bấm hai lần liên tiếp', clean: 'thu hồi / xóa đề nghị do case gửi' }, [
  ['Bấm nút hai lần thật nhanh', 'Không lỗi trắng trang'],
  ['BGD_A đếm đề nghị nhận được theo giờ gửi', 'Không quá 1 đề nghị; không nhận được đề nghị nào thì Blocked (Q-EL-188)'],
]);
G('Cảnh báo nguy cơ › [DT] Nhãn và minh chứng');
T('Phân biệt nhãn «Sát ngưỡng» và «Nguy cơ»', 'P2', 'DT', 'Business rule', { pre: [XA, 'Có chỉ số ở cả hai nhãn'] }, [
  ['Ghi tỷ lệ hiện tại, dự báo, ngưỡng của từng khối', '[PENDING D-31] ghi nhận tiêu chí hệ thống dùng, không chấm'],
  ['So nhãn khối CS5 ở màn Cảnh báo với dòng 5 màn Chỉ số', '[PENDING D-31] ghi nhận: design ghi «Sát ngưỡng» ở Cảnh báo và «Dự báo đạt» ở Chỉ số'],
]);
T('CS1 liệt kê đủ minh chứng trước khi ghi «đã đủ»', 'P1', 'CL', 'Business rule', { pre: [XA, XATHU], data: 'Xã thử chỉ khai tên phần mềm và người quản trị, thiếu quyết định thành lập và danh sách BGĐ/cán bộ/giáo viên', clean: DON_XA, ref: 'D-32 Q-EL-87' }, [
  ['Dựng số liệu, mở màn Cảnh báo và Chỉ số', '[PENDING D-32] ghi Spec mismatch, không chấm: design ghi đã đủ chỉ với «phần mềm, người quản trị»; D-32 đòi quyết định thành lập, danh sách BGĐ/cán bộ/giáo viên, tên phần mềm + đường dẫn'],
]);
T('CS1 đủ toàn bộ minh chứng thì nằm ở khối «đã đủ»', 'P1', 'EP', 'Positive', { pre: [XA, XATHU], data: 'Đủ quyết định thành lập, danh sách BGĐ/cán bộ/giáo viên, tên phần mềm + đường dẫn (dữ liệu thử)', clean: DON_XA, ref: 'D-32 Q-EL-87' }, [
  ['Dựng đủ minh chứng CS1, mở màn Cảnh báo', 'CS1 không có khối cảnh báo, nằm trong khối «đã đủ minh chứng»'],
  ['Đọc dòng tóm tắt của khối', '[PENDING D-32] ghi Spec mismatch, không chấm (ghi mục được liệt kê): design chỉ nêu phần mềm và người quản trị; D-32 có 3 nhóm minh chứng'],
]);
T('CS2 đủ minh chứng theo D-32 so với nội dung design', 'P1', 'CL', 'Business rule', { pre: [XA, XATHU], data: 'Khai tên phần mềm, thiếu chức năng chính và chức vụ, SĐT người quản trị', clean: DON_XA, ref: 'D-32 Q-EL-87' }, [
  ['Dựng số liệu, mở màn Cảnh báo', '[PENDING D-32] ghi Spec mismatch, không chấm: design coi CS2 đã đủ với «phần mềm, người quản trị»; D-32 đòi tên phần mềm, chức năng chính, họ tên – chức vụ – SĐT'],
]);
T('CS4: mục minh chứng thiếu so với D-32', 'P2', 'CL', 'Business rule', { pre: [XA, XATHU], data: 'Xã thử thiếu danh sách khóa đã triển khai và thiếu người quản trị trang', clean: DON_XA, ref: 'D-32 Q-EL-87' }, [
  ['Dựng số liệu, mở khối chỉ số 4', 'Ghi «Còn thiếu k minh chứng» với k = số mục liệt kê bên dưới'],
  ['Đọc các mục thiếu', '[PENDING D-32] ghi Spec mismatch, không chấm: design nêu «Đường dẫn trang công khai chưa xác nhận», không nêu người quản trị; D-32 đòi tên trang/phần mềm, người quản trị, danh sách khóa trong năm'],
]);
G('Cảnh báo nguy cơ › [BVA] Hết cảnh báo');
T('Không còn cảnh báo: trạng thái rỗng', 'P2', 'BVA', 'Boundary', { pre: [XA, XATHU], data: 'Xã thử đạt 6/6 đủ minh chứng', clean: DON_XA }, [
  ['Dựng số liệu, mở tab «Cảnh báo»', 'Không còn khối chỉ số cảnh báo, không còn câu «4 chỉ số cần xử lý»; chép nội dung trạng thái rỗng (design không vẽ), không trắng trang'],
]);
T('CS5 đạt đủ ngưỡng thì khối cảnh báo biến mất', 'P1', 'ST', 'State transition', { pre: [XA, XATHU], data: 'Xã thử nhóm 2: tỷ lệ số hóa dưới 50%, sau đó thêm đúng đủ để bằng 50%', clean: DON_XA }, [
  ['Dựng dưới ngưỡng, mở Cảnh báo, ghi N và số còn thiếu', 'Có khối chỉ số 5'],
  ['Số hóa thêm đúng số còn thiếu (tệp và đường dẫn, D-33), chờ cập nhật, tải lại', 'Khối chỉ số 5 mất; N và badge giảm 1; chỉ số 5 nhãn «Đạt»'],
]);
T('CS6 đạt đủ ngưỡng thì khối cảnh báo biến mất', 'P1', 'ST', 'State transition', { pre: [XA, XATHU], data: 'Xã thử nhóm 2: 1/22 lớp trực tuyến/kết hợp', clean: DON_XA, ref: 'D-30 Q-EL-90' }, [
  ['Dựng số liệu, mở Cảnh báo, ghi số lớp còn thiếu', '[PENDING D-30] ghi Spec mismatch, không chấm: design 4; D-30 5'],
  ['Khai giảng thêm 5 lớp trực tuyến/kết hợp (6/27 ≥ 20%), tải lại', 'Khối chỉ số 6 mất; N và badge giảm 1'],
]);

// ═════════ ĐIỂM HỌC TẬP QUẢN LÝ ═════════
S('UISDQL', 'MB-Diem-QuanLy.dc.html');
const THOTHU = 'Thôn thử {N} do QTHT_A tạo, THON_A gắn thôn đó; không tạo được → Blocked';
const DON_THON = `${DON_DIEM}; khóa thôn thử`;
G('Quản lý điểm học tập › [CL] Bố cục và mặc định');
T('Mở màn đúng thôn của cán bộ', 'P0', 'CL', 'Happy path', { pre: [THON], ref: 'STT 137' }, [
  ['Mở «Quản lý điểm học tập»', '[PENDING Q-EL-189] ghi lại đường vào (không màn design nào liên kết tới); tiêu đề đúng, dòng «<Thôn> · <Xã>» là thôn của THON_A'],
  ['Đọc 4 KPI', '«Học viên», «Lượt người học», «Lớp tại điểm», «Chuyên cần TB», mỗi ô có dòng so cùng kỳ; số chỉ của thôn mình'],
]);
T('Đủ các khối theo đúng thứ tự', 'P1', 'CL', 'Happy path', { pre: [THON] }, [
  ['Cuộn từ đầu đến cuối màn', 'Thứ tự: chọn năm học và ghi chú số liệu → 4 KPI → «Tiến độ chỉ tiêu năm học» → «Lượt người học theo tháng» → «Học viên theo lớp» → «Học viên theo độ tuổi» → «Tỷ lệ chuyên cần theo tuần»'],
  ['Tìm danh sách lớp sắp mở và danh sách học viên', '[PENDING Q-EL-189] ghi nhận, không chấm: STT 137 yêu cầu, design không có'],
]);
T('Nút «Đóng» về trang Cá nhân cán bộ', 'P2', 'ST', 'Happy path', { pre: [THON] }, [
  ['Bấm «Đóng»', 'Về trang Cá nhân của cán bộ; không đăng xuất'],
]);
T('Mặc định năm hiện hành và bảng số liệu đang ẩn', 'P2', 'CL', 'Positive', { pre: [THON, 'Mở mới màn'] }, [
  ['Đọc năm học và ghi chú', 'Năm học hiện hành, ghi chú «Số liệu đến <ngày>»'],
  ['Cuộn tới hai biểu đồ', 'Cả hai chỉ có «Xem bảng số liệu», bảng chưa hiện'],
]);
G('Quản lý điểm học tập › [ST] Đổi năm học');
T('Đổi năm: 4 KPI và ghi chú số liệu cùng đổi', 'P1', 'ST', 'State transition', { pre: [THON, 'Thôn có số liệu khác nhau ở 2 năm'] }, [
  ['Ghi 4 KPI năm hiện hành', 'Ghi mốc'],
  ['Mở «Chọn năm học», chọn năm trước', 'Listbox đóng; ghi chú «Kết quả cả năm học»; 4 KPI theo năm chọn'],
  ['Chọn lại năm hiện hành', 'Trở về mốc'],
]);
T('Đổi năm: nhãn so sánh «cùng kỳ» / «năm trước» đúng loại năm', 'P2', 'ST', 'Output conformance', { pre: [THON] }, [
  ['Đọc nhãn KPI và chú giải biểu đồ ở năm hiện hành', 'Nhãn «so với cùng kỳ»; chú giải «Năm học <hiện hành>» và «Năm học trước»'],
  ['Chọn năm trước, đọc lại', 'Nhãn «so với năm trước»; chú giải ghi đúng năm chọn; ghi lại chữ chú giải năm đối chiếu, không được ghi năm sai'],
]);
T('Đổi năm: chỉ tiêu, biểu đồ, lớp, độ tuổi, chuyên cần cùng đổi', 'P1', 'ST', 'State transition', { pre: [THON, 'Thôn có số liệu khác nhau ở 2 năm'] }, [
  ['Ghi số ở các khối bên dưới KPI', 'Ghi mốc'],
  ['Chọn năm trước, cuộn hết màn', 'Chỉ tiêu, cột tháng (T9–T5 cho năm đã kết thúc), danh sách lớp, nhóm tuổi, tuần đều của năm chọn; không khối nào giữ số năm cũ'],
]);
G('Quản lý điểm học tập › [DT] Tiến độ chỉ tiêu');
T('Chưa đạt chỉ tiêu: «Còn thiếu» = chỉ tiêu − đã đạt', 'P1', 'DT', 'Business rule', { pre: [THON, THOTHU], data: 'UBND xã giao chỉ tiêu 3 lượt; dựng 2 lượt', clean: DON_THON }, [
  ['XA_A giao chỉ tiêu 3, dựng 2 lượt tại thôn thử, mở màn', '«Đã đạt 2 lượt», «Chỉ tiêu 3 lượt», «Còn thiếu 1 lượt»'],
  ['Đọc phần trăm', '67% (làm tròn khác thì ghi nhận, D-31 Q-EL-86), thanh chưa đầy'],
]);
T('Đúng bằng chỉ tiêu: 100%, không hiện số còn thiếu dương', 'P1', 'BVA', 'Boundary', { pre: [THON, THOTHU], data: 'Chỉ tiêu 2 lượt; dựng 2 lượt', clean: DON_THON }, [
  ['XA_A giao chỉ tiêu 2, dựng đủ 2 lượt, mở màn', '100%, «Đã đạt 2 lượt»'],
  ['Đọc dòng chênh lệch', 'Không «Còn thiếu» số dương, không «Vượt chỉ tiêu» số dương; chép chữ hiển thị (design không vẽ)'],
]);
T('Vượt chỉ tiêu: nhãn «Vượt chỉ tiêu» và phần trăm trên 100', 'P2', 'BVA', 'Boundary', { pre: [THON, THOTHU], data: 'Chỉ tiêu 2 lượt; dựng 3 lượt', clean: DON_THON }, [
  ['XA_A giao chỉ tiêu 2, dựng 3 lượt, mở màn', '«Vượt chỉ tiêu 1 lượt», phần trăm 150%'],
  ['Nhìn thanh tiến độ', 'Thanh đầy, không tràn ra ngoài thẻ'],
]);
T('Thôn chưa được giao chỉ tiêu hiện «-», không 0%', 'P1', 'EG', 'Negative', { pre: [THON, THOTHU], data: 'Thôn thử có lượt, chưa giao chỉ tiêu', clean: DON_THON, ref: 'D-21' }, [
  ['Dựng 1 lượt, không giao chỉ tiêu, mở màn', '«Đã đạt 1 lượt»; «Chỉ tiêu» là «-»'],
  ['Đọc phần trăm và chênh lệch', 'Không hiện 0%, 100%, NaN hay «Vượt chỉ tiêu»'],
]);
T('Thôn chưa có dữ liệu: KPI và biểu đồ không bịa số', 'P2', 'EG', 'Negative', { pre: [THON, THOTHU], data: 'Thôn thử mới', clean: DON_THON, ref: 'D-21' }, [
  ['Mở màn của thôn thử', 'Chỉ tiêu thiếu hiện «-» (hoặc số đếm bằng 0 cho đối tượng thật sự không có); «Chuyên cần TB» không hiện 0%'],
  ['Cuộn hết màn', 'Biểu đồ và danh sách rỗng không vỡ bố cục, không NaN'],
]);
G('Quản lý điểm học tập › [EP] Biểu đồ lượt theo tháng');
T('«Xem/Ẩn bảng số liệu» và bảng khớp biểu đồ', 'P2', 'ST', 'Positive', { pre: [THON] }, [
  ['Bấm «Xem bảng số liệu» ở biểu đồ tháng', 'Bảng hiện cột «Tháng», «Năm này», «Năm trước», «Chênh lệch»; bảng chuyên cần không tự mở'],
  ['So từng tháng với nhãn/tooltip trên cột', 'Trùng nhau'],
  ['Bấm «Ẩn bảng số liệu»', 'Bảng ẩn, nút trở lại «Xem bảng số liệu»'],
]);
T('Cột «Chênh lệch» = Năm này − Năm trước', 'P2', 'EP', 'Business rule', { pre: [THON] }, [
  ['Mở bảng, tính từng dòng', 'Chênh lệch đúng, số dương có «+», số âm có «−», không «+-»'],
]);
T('Tổng lượt các tháng bằng KPI «Lượt người học»', 'P0', 'EP', 'Business rule', { pre: [THON] }, [
  ['Mở bảng tháng, cộng cột «Năm này»', 'Bằng KPI «Lượt người học» (design: 22+38+45+37 = 142)'],
  ['So KPI với «Đã đạt» ở khối chỉ tiêu', 'Trùng nhau'],
]);
T('Cột lượt vượt trục 50 không bị cắt', 'P2', 'BVA', 'Boundary', { pre: [THON, THOTHU, 'Dựng được trên 50 lượt trong một tháng; không được thì Blocked'], data: '51 lượt trong tháng hiện tại', clean: DON_THON }, [
  ['Dựng số liệu, mở biểu đồ tháng', 'Cột 51 và nhãn số hiển thị trọn, trục tự nới hoặc cột không tràn đè khối khác'],
]);
G('Quản lý điểm học tập › [EP] Lớp và độ tuổi');
T('Lớp vượt chỉ tiêu tuyển hiện trên 100%', 'P2', 'BVA', 'Boundary', { pre: [THON, THOTHU], data: 'Lớp {N} chỉ tiêu 2, có 3 học viên ghi danh hợp lệ; hệ đưa vào danh sách chờ thì ghi nhận (D-33 Q-EL-61)', clean: DON_THON }, [
  ['Dựng lớp và học viên, mở «Học viên theo lớp»', '«a / b chỉ tiêu» và phần trăm = a/b; nếu a = 3 thì 150%, thanh không tràn; nếu hệ chặn ở 2 thì 100% và ghi nhận'],
]);
T('Danh sách lớp đủ so với KPI «Lớp tại điểm» của năm cũ', 'P2', 'EP', 'Output conformance', { pre: [THON, 'Năm cũ có từ 5 lớp tại điểm'] }, [
  ['Chọn năm cũ, đọc KPI «Lớp tại điểm»', 'Ghi L'],
  ['Đếm lớp trong «Học viên theo lớp», mở thêm nếu có', 'Xem được đủ L lớp (design: KPI 7, chỉ liệt kê 4 và không có «Xem thêm» → Failed nếu không xem được đủ)'],
]);
T('Tổng 4 nhóm tuổi so với KPI «Học viên»', 'P2', 'EP', 'Business rule', { pre: [THON], ref: 'D-18' }, [
  ['Cộng 4 nhóm «15–24», «25–34», «35–44», «45–60»', 'Tổng không lớn hơn KPI «Học viên»; bằng KPI khi không ai ngoài 15–60 (design: 86 = 86)'],
  ['Đọc dòng «Trong nhóm 15–60 tuổi tính chỉ số»', 'Nếu tổng nhỏ hơn KPI: phần chênh đúng bằng số người ngoài độ tuổi; ghi nhận'],
]);
G('Quản lý điểm học tập › [EP] Chuyên cần');
T('Bảng chuyên cần khớp đồ thị 8 tuần', 'P2', 'EP', 'Positive', { pre: [THON] }, [
  ['Đọc đồ thị «Tỷ lệ chuyên cần theo tuần», bấm «Xem bảng số liệu»', 'Bảng «Tuần / Chuyên cần» đủ 8 tuần gần nhất (năm cũ: 8 tuần cuối năm học)'],
  ['So từng tuần và nhãn cuối đường', 'Giá trị trùng; nhãn cuối = tuần mới nhất'],
  ['Đọc đường «Mục tiêu 80%»', '[PENDING Q-EL-179] ghi nhận, không chấm'],
]);
T('Chuyên cần dưới trục 60% vẫn hiển thị đúng', 'P2', 'BVA', 'Boundary', { pre: [THON, THOTHU], data: 'Một buổi 2 học viên, 1 có mặt (50%), giờ buổi = hiện tại + 10 phút, điểm danh sau giờ bắt đầu', clean: DON_THON }, [
  ['Dựng buổi và điểm danh, mở đồ thị tuần', 'Điểm 50% không bị cắt mất hay vẽ tràn ra ngoài khung'],
  ['Mở bảng số liệu', 'Tuần đó ghi 50%'],
]);
G('Quản lý điểm học tập › [CL] Nguồn chỉ tiêu');
T('Nhãn nguồn chỉ tiêu thôn: Trung tâm hay UBND xã', 'P1', 'CL', 'Business rule', { pre: [THON, THOTHU], data: 'XA_A giao chỉ tiêu 3 lượt', clean: DON_THON, ref: 'D-32 Q-EL-122' }, [
  ['XA_A giao chỉ tiêu, THON_A mở màn', '«Chỉ tiêu 3 lượt» đúng số UBND xã giao'],
  ['Đọc nhãn dưới «Tiến độ chỉ tiêu năm học»', '[PENDING D-32] ghi Spec mismatch, không chấm chữ: design ghi «Chỉ tiêu Trung tâm giao cho thôn»; D-32 chốt chỉ tiêu do UBND xã giao là bản hiệu lực'],
]);

// ═════════ AUDIT BÙ PHỦ ═════════
S('UISAU', 'MB-So-* / MB-Xa-* / MB-Diem-QuanLy .dc.html');
const SEC = 'Chỉ chạy khi người dùng gọi tên lane security trong chính lượt chạy, chưa gọi → Not test';
const BAT = 'Bật công cụ bắt request (Preserve log) trước khi thao tác; phát lại đúng cơ chế xác thực của ứng dụng, chỉ đổi danh tính hoặc đơn vị';
const HOP_LE = 'Trả 2xx với đúng dữ liệu (đối chứng)';
const CHAN = '4xx (kỳ vọng 403), KHÔNG 2xx kèm dữ liệu, không lộ stack trace; 2xx rỗng → chép thân, Blocked chờ QA';
G('Audit › [AUTHZ] API ngoài UI');
T('API tổng quan toàn tỉnh bị chặn với vai Xã', 'P0', 'AUTHZ', 'Permission', { pre: [SEC, BAT, 'SO_A, XA_A'] }, [
  ['SO_A mở tổng quan tỉnh, lưu request số liệu', HOP_LE],
  ['Phát lại request bằng danh tính XA_A', CHAN],
  ['Phát lại không kèm danh tính', '401 hoặc 403, không có dữ liệu'],
]);
T('API chi tiết xã bị chặn với xã khác', 'P0', 'AUTHZ', 'Permission', { pre: [SEC, BAT, 'XA_A và id của một xã khác'] }, [
  ['XA_A mở số liệu xã mình, lưu request', HOP_LE],
  ['Đổi id xã trong request sang xã khác, phát lại', CHAN],
  ['Phát lại bằng DAN_A tự đăng ký', CHAN],
]);
T('API tạo lớp liên xã bị chặn với vai Xã / Trung tâm', 'P0', 'AUTHZ', 'Permission', { pre: [SEC, BAT, 'SO_A, XA_A, BGD_A'], data: 'Lớp mẫu {N}; lớp phát lại mang hậu tố XA, BGD', clean: `${DON_LOP}, gồm cả lớp server lỡ nhận từ request phát lại` }, [
  ['SO_A tạo lớp, lưu request tạo', HOP_LE],
  ['Phát lại bằng XA_A, đổi tên hậu tố XA', CHAN],
  ['Phát lại bằng BGD_A, đổi tên hậu tố BGD; SO_A xem danh sách', `${CHAN}; không có lớp mới`],
]);
T('API đổi chế độ phát bị chặn với vai không phải Sở', 'P1', 'AUTHZ', 'Permission', { pre: [SEC, BAT, 'SO_A, XA_A'], data: 'Lớp {N} bắt đầu = hiện tại + 10 phút', clean: DON_LOP }, [
  ['SO_A tạo lớp, đổi chế độ, lưu request', HOP_LE],
  ['SO_A đưa chế độ về ban đầu, XA_A phát lại request đổi chế độ', CHAN],
  ['SO_A tải lại chi tiết', 'Chế độ không đổi'],
]);
T('API kết thúc buổi bị chặn với vai không phải Sở', 'P0', 'AUTHZ', 'Permission', { pre: [SEC, BAT, 'SO_A, XA_A'], data: 'Hai lớp {N} A (lấy mẫu) và B (bị kiểm), đang diễn ra', clean: DON_LOP }, [
  ['SO_A kết thúc lớp A, lưu request', HOP_LE],
  ['XA_A phát lại request với id lớp B', CHAN],
  ['SO_A mở lớp B', 'Lớp B vẫn «Đang phát»'],
]);
T('API gửi đề nghị mở lớp bị chặn với xã khác và người dân', 'P1', 'AUTHZ', 'Permission', { pre: [SEC, BAT, 'XA_A, DAN_A; chưa có API gửi đề nghị (Q-EL-188) → Blocked'], data: 'Đề nghị gửi trong case', clean: 'thu hồi / xóa mọi đề nghị do case tạo, kể cả đề nghị server lỡ nhận' }, [
  ['XA_A gửi đề nghị, lưu request', HOP_LE],
  ['Đổi id xã sang xã khác rồi phát lại', CHAN],
  ['Phát lại bằng DAN_A', CHAN],
]);
T('API số liệu điểm học tập bị chặn với thôn khác xã và người dân', 'P0', 'AUTHZ', 'Permission', { pre: [SEC, BAT, 'THON_A, DAN_A; id thôn thuộc xã khác'], ref: 'D-23' }, [
  ['THON_A mở màn quản lý điểm, lưu request số liệu', HOP_LE],
  ['Đổi id thôn sang thôn thuộc xã khác, phát lại', CHAN],
  ['Phát lại request gốc bằng DAN_A', CHAN],
]);
G('Audit › [ST] Vòng đời phiên');
for (const [ten, pre, man] of [['Sở', SO, 'tổng quan tỉnh'], ['Xã', XA, 'tổng quan xã'], ['Điểm học tập', THON, 'quản lý điểm học tập']]) {
  T(`Đăng xuất rồi Back / hết phiên ở màn ${ten} không lộ dữ liệu`, 'P1', 'ST', 'Permission', { pre: [pre] }, [
    [`Mở màn ${man}, sau đó đăng xuất`, 'Về màn đăng nhập'],
    ['Bấm Back của thiết bị', 'Không hiện lại số liệu; yêu cầu đăng nhập'],
    ['Đăng nhập lại, mở màn, để phiên bị thu hồi (đăng xuất phiên ở thiết bị khác hoặc chờ hết hạn) rồi kéo làm mới', 'Chuyển về đăng nhập hoặc báo hết phiên; không trắng trang; thời hạn phiên chỉ ghi nhận'],
  ]);
}
G('Audit › [EG] Heuristic UX');
T('Lỗi 4xx/5xx khi lưu được báo cho người dùng', 'P1', 'EG', 'Error handling', { pre: [SO, 'Mở form tạo lớp; làm phiên hết hiệu lực từ thiết bị khác để tạo lỗi thật'], data: 'Tên {N}', clean: DON_LOP }, [
  ['Nhập đủ form, thu hồi phiên, bấm tạo lớp', 'Có thông báo lỗi hoặc chuyển đăng nhập; không báo thành công; không lộ mã kỹ thuật'],
  ['Đăng nhập lại, kiểm danh sách', 'Không có lớp tạo dở'],
]);
T('Mất mạng khi mở màn và khi thao tác được báo', 'P2', 'EG', 'Error handling', { pre: [SO] }, [
  ['Bật chế độ máy bay, mở «Tổng quan toàn tỉnh»', '[ASSUMPTION — giả lập, chỉ ghi nhận] có báo mất mạng hoặc nút thử lại; không hiện số 0 như dữ liệu thật'],
  ['Tắt chế độ máy bay, thử lại', 'Số liệu tải được, không phải đăng nhập lại'],
]);
T('Không lộ khóa i18n hay biến mẫu chưa thay trên 11 màn', 'P2', 'CL', 'Output conformance', { pre: ['SO_A, XA_A, THON_A'] }, [
  ['Lần lượt mở 7 màn Sở, 3 màn Xã, 1 màn điểm học tập, cuộn hết', 'Không có chuỗi dạng «{{ … }}», «Module.Key», «undefined», «null», «NaN»'],
  ['Mở listbox, tab, trạng thái rỗng', 'Toàn bộ nhãn tiếng Việt có dấu'],
]);
T('Rời form tạo lớp đang nhập dở', 'P1', 'EG', 'Error handling', { pre: [SO], data: 'Tên {N}', clean: DON_LOP }, [
  ['Nhập tên, giảng viên, xã; bấm «Quay lại»', '[ASSUMPTION — chống mất dữ liệu] có hỏi trước khi bỏ; không hỏi thì ghi nhận (design không vẽ)'],
  ['Mở lại «Tạo lớp» và xem 3 tab danh sách', 'Không có lớp nào được tạo hay thông báo nào được gửi; ghi nhận form có giữ bản nháp không'],
]);
G('Audit › [CL] Responsive và hiệu năng');
T('11 màn ở bề rộng 390 và 1366 không tràn ngang, không che nút', 'P1', 'CL', 'Output conformance', { pre: ['SO_A, XA_A, THON_A'], data: 'Viewport 390 và 1366' }, [
  ['Đặt 390 px, mở lần lượt 11 màn, cuộn hết', 'Không cuộn ngang; nav dưới và nút dính đáy không che nội dung cuối; không chữ bị cắt'],
  ['Đặt 1366 px, mở lại 11 màn', 'Bố cục không vỡ, thao tác được mọi nút'],
]);
T('Chữ nhỏ và vùng chạm của 6 chấm chỉ số', 'P2', 'CL', 'Output conformance', { pre: ['SO_A, XA_A'], data: 'Viewport 390' }, [
  ['Đo cỡ chữ nhỏ nhất và kích thước 6 chấm ở tổng quan Sở, danh sách xã, tổng quan xã', 'Ghi px; chữ dưới 12 px hoặc phần tử bấm được dưới 32 px thì ghi phát hiện'],
  ['Chạm vào một chấm', 'Không kích hoạt nhầm xã khác; chấm không phải nút thì chạm mở đúng xã chứa nó'],
]);
T('Đo thời gian tải lạnh các màn chính', 'P2', 'CL', 'Output conformance', { pre: ['SO_A, XA_A, THON_A; xóa cache trước mỗi lần đo'], data: '3 lần mỗi màn' }, [
  ['Đo tổng quan tỉnh, tổng quan xã, quản lý điểm, mỗi màn 3 lần', '[PENDING] ngưỡng chưa có: ghi số đo (thời điểm hiện nội dung), không chấm'],
]);
G('Audit › [AUTHZ] Route khi chưa đăng nhập');
T('Mở URL 11 màn khi chưa đăng nhập bị đưa về đăng nhập', 'P0', 'AUTHZ', 'Permission', { pre: ['Cửa sổ sạch, chưa đăng nhập; đã ghi URL/deep link 11 màn từ phiên khác'] }, [
  ['Mở lần lượt 7 URL màn Sở', 'Mỗi URL về đăng nhập; không thoáng hiện số liệu'],
  ['Mở 3 URL màn Xã và 1 URL màn điểm học tập', 'Như trên'],
]);
