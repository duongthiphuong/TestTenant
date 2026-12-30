// Đợt 4 — STT 26, 27, 28, 29, 73, 82, 83, 96 (trực tuyến, kết hợp, liên xã). Blueprint: ../blueprint_w4_20261223.md
// Alias: BGD_A, CB_A, GV_A, THON_A, SO_A; GVT = giảng viên cấp tỉnh (chưa có alias cấp sẵn); DAN_* tự đăng ký trong case (D-11).
// Chưa đủ tài khoản thì Blocked (Q-EL-01).

export const CASES = [];
export const SHEETS = {
  ONTT: 'Lớp trực tuyến',
  ONKH: 'Lớp kết hợp (TT)',
  ONGH: 'Ghi hình bài giảng',
  ONLX: 'Trực tuyến liên xã',
  ONKN: 'Kết nối điểm vào lớp',
  ONTG: 'Người dân học trực tuyến',
};

let group = '';
const G = (g) => { group = g; };

const ten = (id, x = '') => `«QA-AUTOTEST ${id} <RUN_ID>${x ? ' ' + x : ''}»`;
const GIO = 'S = giờ hiện tại + 10 phút, K = S + 60 phút';
const DIEM = 'điểm học có sẵn của thôn THON_A (chỉ chọn; không tạo, sửa, xóa — D-09)';
const LOP = (id, ht = 'Trực tuyến', gv = 'GV_A') => `BGD_A tạo mới chương trình, khóa học và lớp ${ten(id)}: hình thức ${ht}, giáo viên ${gv}, ${DIEM}, 1 buổi hôm nay S–K (${GIO}); công bố lớp (D-24)`;
const DAN = (id, a = 'DAN_A') => `Tự đăng ký tài khoản ${a} trên portal Trung tâm bằng số điện thoại thử chưa đăng ký (bypass OTP, D-11), tự tick đồng ý xử lý dữ liệu (D-33 Q-EL-73), họ tên ${ten(id, a)}`;
const GD = (a = 'DAN_A') => `BGD_A ghi danh ${a} vào lớp`;
const PHANCONG = 'BGD_A phân công CB_A vào lớp — D-33 (Q-EL-12, Q-EL-96)';
const PHONG = 'BGD_A đã phân công CB_A vào lớp (D-33 Q-EL-12); CB_A đã tạo phòng học trực tuyến từ buổi học';
const HAIMAY = 'Hai máy hoặc hai trình duyệt riêng, mỗi bên có camera và micro';
const LX = (id, gv = 'GVT (tài khoản giảng viên cấp tỉnh — Q-EL-01)') => `SO_A (domain Sở) tạo mới lớp trực tuyến liên xã ${ten(id)}, 1 buổi hôm nay S–K (${GIO}), chọn giảng viên ${gv} và 2 xã; SO_A tạo phòng cho buổi và lấy mã lớp; Trung tâm, điểm thôn kết nối bằng mã lớp; đơn vị ghi danh học viên địa bàn mình hoặc người dân tự đăng ký — D-33 (Q-EL-99)`;
const XEM = 'Mở số lượt của lớp / thống kê (không xem được thì Blocked — Q-EL-37)';
const TUAN_TU = 'Chạy tuần tự; không còn buổi của case khác trùng khung S–K cùng giáo viên / điểm học / học viên (D-26). Bị chặn trùng lịch do dữ liệu sót thì Blocked';
const DON = (id) => `Sau case (chạy dù đạt hay không): rời và đóng phòng; chỉ xóa bản ghi do case tạo, theo thứ tự bản ghi hình → điểm danh/ghi danh → phòng, buổi → lớp → tài khoản người dân → khóa học → chương trình mang tên ${ten(id)}; không xóa, sửa điểm học của thôn và tài khoản cấp sẵn; tìm lại đúng chuỗi → 0 dòng; không xóa được (D-31) thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED kèm tên bản ghi`;

function T(id, ref, name, pri, tech, cov, pre, data, steps, exp) {
  CASES.push({
    group, id, ref, caseName: name, priority: pri, technique: tech, coverage: cov,
    prerequisites: [TUAN_TU, ...pre].map((p) => `- ${p}`).join('\n'),
    testData: `${data ? data + '\n' : ''}Bản ghi tạo trong case mang tiền tố ${ten(id)}; không sửa, xóa bản ghi có sẵn`,
    steps: [...steps, DON(id)].map((s, i) => `${i + 1}. ${s}`).join('\n'),
    expectedResult: exp.map(([n, t]) => `${n}. ${t}`).join('\n'),
  });
}

// ═════════ STT 26 — LỚP TRỰC TUYẾN (Trung tâm) ═════════
G('UC-ON1 Tổ chức lớp trực tuyến › [EP] Happy path');
for (const [id, who, ai] of [['ONTT_01', 'BGD_A', 'Ban giám đốc'], ['ONTT_02', 'CB_A', 'Cán bộ Trung tâm']]) {
  T(id, 'STT 26; D-28', `${ai} tạo phòng từ lịch học và học viên vào được bằng đường dẫn`, 'P0', 'EP', 'Happy path',
    [LOP(id), ...(who === 'CB_A' ? [PHANCONG] : []), DAN(id), GD(), HAIMAY], `Người tạo phòng: ${who}`,
    [`${who} mở buổi học trên lịch, chọn tạo phòng học trực tuyến`, `Chờ qua giờ S; ${who} vào phòng, lấy đường dẫn phòng`, 'DAN_A đăng nhập, mở đường dẫn trên trình duyệt', `${who} mở danh sách người tham gia`],
    [[1, 'Buổi học có phòng và thao tác vào phòng'], [2, 'Vào được phòng, có đường dẫn để gửi'], [3, 'DAN_A vào phòng ngay trên trình duyệt, không bị yêu cầu cài phần mềm'], [4, `Danh sách có ${who} và DAN_A`]]);
}

G('UC-ON1 Tổ chức lớp trực tuyến › [CL] Công cụ giảng dạy');
const TRONGLOP = (id) => [LOP(id), PHONG, DAN(id), GD(), HAIMAY, 'Chờ qua giờ S; GV_A và DAN_A đã ở trong phòng'];
T('ONTT_03', 'STT 26; D-28', 'Giáo viên chia sẻ màn hình và dừng chia sẻ', 'P0', 'CL', 'Positive',
  TRONGLOP('ONTT_03'), 'Tệp trình chiếu có dòng chữ «QA-AUTOTEST slide 1»',
  ['GV_A mở tệp trình chiếu, chọn chia sẻ màn hình', 'DAN_A xem phòng', 'GV_A dừng chia sẻ', 'DAN_A xem lại'],
  [[2, 'DAN_A đọc được dòng «QA-AUTOTEST slide 1»'], [4, 'Màn hình chia sẻ không còn']]);
T('ONTT_04', 'STT 26; D-12; D-30', 'Giáo viên viết trên bảng trắng và học viên nhìn thấy', 'P1', 'CL', 'Positive',
  TRONGLOP('ONTT_04'), 'Nội dung viết: chữ «A1»',
  ['GV_A mở bảng trắng', 'GV_A viết «A1»', 'DAN_A xem phòng'],
  [[1, 'Bảng trắng mở. Không có chức năng bảng trắng trên bản giao: ghi Spec mismatch (STT 26)'], [3, 'DAN_A thấy chữ «A1»']]);
T('ONTT_05', 'D-28', 'Giáo viên tắt rồi bật lại micro và camera', 'P1', 'CL', 'Positive',
  TRONGLOP('ONTT_05'), '',
  ['GV_A tắt micro và nói; DAN_A nghe', 'GV_A bật micro và nói; DAN_A nghe', 'GV_A tắt camera; DAN_A xem', 'GV_A bật camera; DAN_A xem'],
  [[1, 'DAN_A không nghe thấy tiếng GV_A'], [2, 'DAN_A nghe thấy tiếng GV_A'], [3, 'Không còn hình camera của GV_A'], [4, 'Có lại hình camera của GV_A']]);

G('UC-ON1 Tổ chức lớp trực tuyến › [ST] Chế độ đường truyền yếu');
T('ONTT_06', 'STT 26; D-30; D-31', 'Bật chế độ đường truyền yếu chỉ còn âm thanh và hình trình chiếu', 'P1', 'ST', 'State transition',
  [...TRONGLOP('ONTT_06'), 'GV_A đang bật camera, micro và chia sẻ màn hình (đối chứng: DAN_A đang thấy cả hai hình)'], 'Bật bằng nút trên giao diện; không chỉnh mạng',
  ['Trên máy DAN_A bật chế độ đường truyền yếu (nếu chỉ giáo viên có nút thì GV_A bật)', 'DAN_A xem phòng, GV_A nói một câu', 'Xem phòng trên máy còn lại, ghi phạm vi áp dụng của chế độ'],
  [[1, 'Có nút bật và trạng thái đang bật. Không có nút trên bản giao: ghi Spec mismatch'], [2, 'Trên máy được áp dụng: không còn hình camera; vẫn nghe tiếng và thấy hình trình chiếu'], [3, 'Ghi lại máy còn lại có bị áp theo không (không chấm)']]);
T('ONTT_07', 'STT 26; D-30', 'Tắt chế độ đường truyền yếu thì có lại hình camera', 'P2', 'ST', 'State transition',
  [...TRONGLOP('ONTT_07'), 'GV_A đang bật camera và chia sẻ màn hình; DAN_A đang thấy cả hai hình'], 'Bật, tắt bằng nút trên giao diện; không chỉnh mạng',
  ['Bật chế độ đường truyền yếu', 'DAN_A xem phòng', 'Tắt chế độ đường truyền yếu', 'DAN_A xem lại'],
  [[2, 'Không còn hình camera. Không có nút thì ghi Spec mismatch; camera vẫn còn thì Blocked (xem ONTT_06), không chấm tiếp'], [3, 'Trạng thái chuyển về tắt'], [4, 'Thấy lại hình camera GV_A và hình trình chiếu']]);

G('UC-ON1 Tổ chức lớp trực tuyến › [ST] Thời gian tham dự');
T('ONTT_08', 'STT 26; D-19; D-33 (Q-EL-94)', 'Vào phòng được ghi thời gian tham dự nhưng không tự tick Có mặt', 'P0', 'ST', 'Cross-module',
  [LOP('ONTT_08'), PHONG, DAN('ONTT_08'), GD(), 'Chờ qua giờ S; GV_A đã ở trong phòng'], 'DAN_A ở trong phòng 5 phút; không tự tick điểm danh',
  ['DAN_A vào phòng, ghi lại giờ vào T1', 'Sau 5 phút DAN_A rời phòng, ghi giờ ra T2', 'CB_A mở dữ liệu tham dự của buổi (không tìm thấy màn nào thì Blocked)', 'CB_A mở phiếu điểm danh của buổi'],
  [[3, 'Có bản ghi tham dự của DAN_A với giờ vào khớp T1 đến phút; nếu hiện thời lượng / giờ ra thì khớp 5 phút / T2 ([ASSUMPTION] dung sai ±1 phút)'], [4, 'DAN_A không được tự tick «Có mặt»']]);
G('UC-ON1 Tổ chức lớp trực tuyến › [EG] Ra vào lại');
T('ONTT_09', 'STT 26; D-33 (Q-EL-94)', 'Ra vào phòng nhiều lần thì thời gian tham dự cộng dồn, không sinh học viên trùng', 'P2', 'EG', 'Error handling',
  [LOP('ONTT_09'), PHONG, DAN('ONTT_09'), GD(), 'Chờ qua giờ S; GV_A đã ở trong phòng'], 'DAN_A vào 2 phút, rời 3 phút, vào lại 2 phút; không tự tick điểm danh',
  ['DAN_A vào phòng, rời, rồi vào lại theo Test Data', 'Khi DAN_A còn trong phòng, CB_A mở danh sách người tham gia', 'DAN_A rời phòng; CB_A mở dữ liệu tham dự và phiếu điểm danh của buổi (không tìm thấy màn tham dự thì Blocked)'],
  [[1, 'Vào lại được'], [2, '[ASSUMPTION — error guessing] DAN_A đúng 1 dòng trong danh sách người tham gia'], [3, 'Tổng thời gian tham dự của DAN_A khoảng 4 phút (cộng hai lần, không tính 3 phút rời; [ASSUMPTION] dung sai ±1 phút; hiện mấy dòng: ghi nhận). DAN_A không được tự tick «Có mặt»']]);
G('UC-ON1 Tổ chức lớp trực tuyến › [DT] Quyền tạo phòng');
T('ONTT_11', 'STT 26; D-33 (Q-EL-96, Q-EL-12)', 'Cán bộ Trung tâm không được phân công không mở được phòng của lớp', 'P1', 'DT', 'Permission',
  [LOP('ONTT_11'), 'CB_A không được phân công vào lớp', 'Chờ qua giờ S'], '',
  ['GV_A mở buổi học, mở phòng trực tuyến (đối chứng)', 'CB_A mở lịch / buổi học đó, tìm thao tác mở phòng'],
  [[1, 'GV_A mở được phòng'], [2, 'CB_A không có thao tác mở phòng hoặc bấm bị chặn']]);
T('ONTT_10', 'STT 26; D-23', 'Cán bộ thôn và người dân không tạo được phòng học trực tuyến', 'P1', 'DT', 'Permission',
  [LOP('ONTT_10'), 'Chưa tạo phòng cho buổi', DAN('ONTT_10'), GD()], '',
  ['CB_A mở buổi học (đối chứng), chưa bấm tạo phòng', 'THON_A mở lịch và buổi học đó', 'DAN_A đăng nhập, mở buổi học đó'],
  [[1, 'CB_A có thao tác tạo phòng'], [2, '[ASSUMPTION — STT 26 chỉ giao Ban giám đốc, Cán bộ Trung tâm] THON_A không có thao tác tạo phòng (không thấy buổi thì ghi nhận)'], [3, '[ASSUMPTION — STT 26] DAN_A không có thao tác tạo phòng']]);

// ═════════ STT 27 — LỚP KẾT HỢP (Trung tâm) ═════════
const LOPKH = (id) => LOP(id, 'Kết hợp', 'CB_A');
const GHINHAN = 'Lớp có điểm của THON_A; hình thức vẫn là Kết hợp';
G('UC-ON2 Lớp kết hợp tại điểm học tập › [EP] Happy path');
T('ONKH_01', 'STT 27', 'Cán bộ Trung tâm giảng đồng thời cho điểm thôn kết nối bằng mã lớp', 'P0', 'EP', 'Happy path',
  [LOPKH('ONKH_01'), HAIMAY], '',
  ['Chờ qua giờ S; CB_A mở buổi học, lấy mã lớp và bắt đầu buổi giảng', 'THON_A kết nối điểm thôn bằng mã lớp', 'CB_A nói và chia sẻ màn hình', 'CB_A mở chi tiết lớp và danh sách điểm kết nối'],
  [[1, 'Có mã lớp'], [2, 'Điểm thôn vào được lớp'], [3, 'Tại điểm thôn nghe tiếng và thấy màn hình chia sẻ'], [4, GHINHAN]]);
G('UC-ON2 Lớp kết hợp tại điểm học tập › [CL] Nhiều điểm kết nối');
T('ONKH_02', 'STT 27', 'Hai điểm thôn cùng nhận bài giảng trong một buổi', 'P1', 'CL', 'Combination',
  [LOPKH('ONKH_02'), 'Có tài khoản cán bộ của hai thôn khác nhau (thôn thứ hai chưa được cấp — Q-EL-01)', 'Ba máy: Trung tâm và hai điểm'], '',
  ['Chờ qua giờ S; CB_A lấy mã lớp, bắt đầu buổi giảng', 'Hai điểm thôn lần lượt kết nối bằng cùng mã lớp', 'CB_A chia sẻ màn hình', 'CB_A xem danh sách điểm kết nối'],
  [[2, 'Cả hai điểm vào được'], [3, 'Cả hai điểm cùng thấy màn hình chia sẻ'], [4, 'Có đủ hai điểm, không trùng dòng']]);
G('UC-ON2 Lớp kết hợp tại điểm học tập › [EG] Ngắt, kết nối lại');
T('ONKH_03', 'STT 27', 'Điểm thôn bị ngắt rồi kết nối lại bằng cùng mã lớp', 'P2', 'EG', 'Error handling',
  [LOPKH('ONKH_03'), HAIMAY], '',
  ['Chờ qua giờ S; CB_A bắt đầu buổi giảng; THON_A kết nối bằng mã lớp', 'THON_A đóng tab rồi mở lại, kết nối bằng cùng mã', 'CB_A xem danh sách điểm kết nối'],
  [[2, 'Kết nối lại được, thấy bài giảng'], [3, '[ASSUMPTION — error guessing] Điểm của THON_A đúng 1 dòng']]);
G('UC-ON2 Lớp kết hợp tại điểm học tập › [DT] Đếm lượt lớp kết hợp');
T('ONKH_04', 'STT 27; D-17; D-18; D-19', 'Học viên được điểm danh tại điểm và cũng vào phòng trực tuyến chỉ tính 1 lượt', 'P0', 'DT', 'Business rule',
  [LOPKH('ONKH_04'), PHONG, DAN('ONKH_04') + ', trong độ tuổi 15–60, thuộc thôn của THON_A', GD(), HAIMAY], '',
  [`${XEM}; ghi số lượt ban đầu L0`, 'Chờ qua giờ S; CB_A bắt đầu buổi giảng; THON_A kết nối và điểm danh DAN_A Có mặt', 'DAN_A vào phòng trực tuyến bằng tài khoản của mình (có nút tự điểm danh thì tick)', `${XEM}`],
  [[1, 'Đọc được L0 (lớp mới: 0)'], [2, 'Phiếu có DAN_A Có mặt'], [3, 'DAN_A vào được phòng'], [4, 'Số lượt của lớp = L0 + 1']]);

// ═════════ STT 28 — GHI HÌNH ═════════
const GHI = (id, ht = 'Trực tuyến') => [LOP(id, ht), PHONG, DAN(id), GD(), HAIMAY, 'Chờ qua giờ S; GV_A đã ở trong phòng'];
const GHIXONG = (id) => [...GHI(id), 'CB_A đã vào phòng, ghi hình khoảng 1 phút trong lúc GV_A chia sẻ dòng chữ «QA-AUTOTEST slide 1», dừng ghi; chờ bản ghi xử lý xong'];
G('UC-ON3 Ghi hình và lưu trữ bài giảng › [EP] Happy path');
for (const [id, who, ai] of [['ONGH_01', 'CB_A', 'Cán bộ Trung tâm'], ['ONGH_02', 'BGD_A', 'Ban giám đốc']]) {
  T(id, 'STT 28; D-28', `${ai} ghi hình buổi trực tuyến và bản ghi nằm trong kho tài liệu của lớp`, 'P0', 'EP', 'Happy path',
    GHI(id), `Người ghi: ${who}; ghi khoảng 1 phút`,
    [`${who} vào phòng, bấm ghi hình (hệ tự ghi thì ghi nhận)`, 'GV_A chia sẻ dòng «QA-AUTOTEST slide 1» và nói', `Sau 1 phút ${who} dừng ghi`, 'Chờ xử lý xong; mở kho tài liệu của lớp, phát bản ghi'],
    [[1, 'Có dấu hiệu đang ghi hình'], [3, 'Dấu hiệu đang ghi tắt'], [4, 'Có 1 bản ghi của buổi; phát được, có tiếng và có dòng «QA-AUTOTEST slide 1»']]);
}
T('ONGH_03', 'STT 28', 'Ghi hình buổi của lớp kết hợp', 'P1', 'EP', 'Positive',
  [...GHI('ONGH_03', 'Kết hợp'), 'CB_A đã vào phòng; THON_A đã kết nối điểm bằng mã lớp'], 'Ghi khoảng 1 phút; dòng chia sẻ «QA-AUTOTEST slide 1»',
  ['CB_A bắt đầu ghi hình', 'GV_A chia sẻ dòng «QA-AUTOTEST slide 1» và nói', 'Sau 1 phút CB_A dừng ghi', 'Chờ xử lý xong; mở kho tài liệu của lớp, phát bản ghi'],
  [[1, 'Có dấu hiệu đang ghi hình'], [4, 'Có 1 bản ghi của buổi; phát được, có dòng «QA-AUTOTEST slide 1»']]);
G('UC-ON3 Ghi hình và lưu trữ bài giảng › [DT] Ai xem được bản ghi');
T('ONGH_04', 'STT 28, 97', 'Học viên đã ghi danh xem lại được bản ghi', 'P0', 'DT', 'Happy path',
  GHIXONG('ONGH_04'), '',
  ['DAN_A đăng nhập, mở lớp của mình', 'Mở bản ghi và phát'],
  [[1, 'Thấy bản ghi của buổi'], [2, 'Phát được, có dòng «QA-AUTOTEST slide 1»']]);
T('ONGH_05', 'STT 28; D-29; D-33 (Q-EL-101)', 'Người chưa ghi danh và người chưa đăng nhập không xem được bản ghi', 'P1', 'DT', 'Permission',
  [...GHIXONG('ONGH_05'), DAN('ONGH_05', 'DAN_B') + ', không ghi danh lớp'], '',
  ['DAN_A mở bản ghi, chép đường dẫn (đối chứng)', 'DAN_B đăng nhập, tìm lớp và kho tài liệu của lớp', 'DAN_B mở đường dẫn đã chép', 'Mở đường dẫn đã chép trên cửa sổ ẩn danh (chưa đăng nhập)'],
  [[1, 'DAN_A phát được'], [2, 'DAN_B không thấy bản ghi của lớp'], [3, 'Không phát được bản ghi; bị chặn; không trắng trang / lỗi máy chủ'], [4, 'Không phát được bản ghi; bị chặn hoặc đòi đăng nhập; không trắng trang / lỗi máy chủ']]);
G('UC-ON3 Ghi hình và lưu trữ bài giảng › [ST] Ghi nhiều đoạn');
T('ONGH_06', 'STT 28', 'Dừng rồi ghi lại trong cùng buổi không mất đoạn đã ghi', 'P1', 'ST', 'State transition',
  [...GHI('ONGH_06'), 'CB_A đã vào phòng'], 'Đoạn 1 chia sẻ «DOAN-1»; đoạn 2 chia sẻ «DOAN-2»; mỗi đoạn khoảng 30 giây',
  ['CB_A bắt đầu ghi hình', 'GV_A chia sẻ «DOAN-1» khoảng 30 giây', 'CB_A dừng ghi', 'CB_A bắt đầu ghi hình lại', 'GV_A chia sẻ «DOAN-2» khoảng 30 giây', 'CB_A dừng ghi', 'Chờ xử lý xong; mở kho tài liệu của lớp, phát hết các bản ghi'],
  [[7, 'Xem được cả «DOAN-1» và «DOAN-2» (một hay hai tệp: ghi nhận)']]);
G('UC-ON3 Ghi hình và lưu trữ bài giảng › [EG] Rời phòng khi đang ghi');
T('ONGH_07', 'STT 28', 'Đóng phòng khi đang ghi hình vẫn còn bản ghi', 'P2', 'EG', 'Error handling',
  [...GHI('ONGH_07'), 'CB_A và DAN_A đã vào phòng'], 'Ghi khoảng 1 phút rồi kết thúc / rời phòng, không bấm dừng ghi',
  ['CB_A bắt đầu ghi hình', 'Sau 1 phút CB_A, GV_A, DAN_A đều kết thúc hoặc rời phòng', 'Chờ xử lý xong; mở kho tài liệu của lớp'],
  [[3, '[ASSUMPTION — error guessing] Có bản ghi phần đã ghi và phát được; không có thì chép lại hiện tượng, Blocked']]);
G('UC-ON3 Ghi hình và lưu trữ bài giảng › [DT] Quyền ghi hình');
T('ONGH_08', 'STT 28; D-33 (Q-EL-96)', 'Người dân trong phòng không có thao tác ghi hình', 'P1', 'DT', 'Permission',
  [...GHI('ONGH_08'), 'CB_A và DAN_A đã vào phòng'], '',
  ['CB_A mở thanh công cụ của phòng (đối chứng)', 'DAN_A mở thanh công cụ và các menu trong phòng'],
  [[1, 'CB_A có thao tác ghi hình'], [2, 'DAN_A không có thao tác ghi hình']]);
G('UC-ON3 Ghi hình và lưu trữ bài giảng › [DT] Quyền ghi hình');
T('ONGH_09', 'STT 28; D-33 (Q-EL-96)', 'Giáo viên được phân công ghi hình được buổi học', 'P1', 'DT', 'Permission',
  GHI('ONGH_09'), 'Người ghi: GV_A; ghi khoảng 1 phút',
  ['GV_A bấm ghi hình', 'GV_A chia sẻ dòng «QA-AUTOTEST slide 1» và nói', 'Sau 1 phút GV_A dừng ghi', 'Chờ xử lý xong; mở kho tài liệu của lớp, phát bản ghi'],
  [[1, 'Có dấu hiệu đang ghi hình'], [4, 'Có 1 bản ghi của buổi; phát được, có dòng «QA-AUTOTEST slide 1»']]);
G('UC-ON3 Ghi hình và lưu trữ bài giảng › [DT] Ai xem được bản ghi');
T('ONGH_10', 'STT 28; D-33 (Q-EL-101)', 'Giáo viên được phân công và Ban giám đốc xem được bản ghi, cán bộ thôn không xem được', 'P1', 'DT', 'Permission',
  [...GHIXONG('ONGH_10'), 'THON_A không ghi danh, không được phân công vào lớp'], '',
  ['GV_A mở kho tài liệu của lớp, phát bản ghi, chép đường dẫn', 'BGD_A mở kho tài liệu của lớp, phát bản ghi', 'THON_A tìm lớp và kho tài liệu của lớp', 'THON_A mở đường dẫn đã chép'],
  [[1, 'GV_A phát được'], [2, 'BGD_A phát được'], [3, 'Không thấy bản ghi'], [4, 'Không phát được; không trắng trang / lỗi máy chủ']]);

// ═════════ STT 29 — LIÊN XÃ (Trung tâm) ═════════
G('UC-ON4 Lớp liên xã của Trung tâm (STT 29) › [EP] Happy path');
for (const [id, who, ai] of [['ONLX_01', 'BGD_A', 'Ban giám đốc'], ['ONLX_02', 'CB_A', 'Cán bộ Trung tâm được phân công giảng']]) {
  T(id, 'STT 29; Q-EL-37; D-33 (Q-EL-12, Q-EL-99)', `${ai} tham gia lớp trực tuyến liên xã`, 'P0', 'EP', 'Happy path',
    [LX(id, who), 'Không mở được màn liên xã bằng tài khoản Trung tâm thì Blocked (Q-EL-37)', HAIMAY], `Tài khoản: ${who}`,
    [`${who} (domain Trung tâm) mở danh sách lớp liên xã`, 'Chờ qua giờ S; kết nối vào lớp bằng mã lớp', `${who} nói và chia sẻ màn hình; SO_A quan sát trong phòng`],
    [[1, 'Có lớp đúng tên'], [2, 'Vào được phòng'], [3, 'SO_A nghe tiếng và thấy màn hình chia sẻ']]);
}
G('UC-ON4 Lớp liên xã của Trung tâm (STT 29) › [DT] Phân công giảng');
T('ONLX_03', 'STT 29; D-33 (Q-EL-12)', 'Cán bộ Trung tâm không được phân công không giảng được lớp liên xã', 'P1', 'DT', 'Permission',
  [LX('ONLX_03', 'BGD_A'), 'CB_A không được phân công', HAIMAY], '',
  ['Chờ qua giờ S; BGD_A vào lớp bằng quyền giảng và chia sẻ màn hình (đối chứng)', 'CB_A mở danh sách lớp liên xã và thử vào lớp', 'Nếu CB_A vào được: thử chia sẻ màn hình'],
  [[1, 'BGD_A vào và chia sẻ màn hình được'], [2, 'CB_A không có quyền giảng lớp này (không thấy lớp, hoặc bị chặn, hoặc chỉ xem)'], [3, 'CB_A không chia sẻ màn hình được']]);

// ═════════ STT 73 — LIÊN XÃ (Sở) ═════════
G('UC-ON5 Lớp liên xã của Sở (STT 73) › [EP] Happy path');
T('ONLX_04', 'STT 73; D-33 (Q-EL-99)', 'Cán bộ Sở tổ chức buổi liên xã có điểm thôn của hai xã cùng nghe', 'P0', 'EP', 'Happy path',
  [LX('ONLX_04'), 'Cán bộ thôn của hai xã (xã thứ hai chưa có tài khoản — Q-EL-01)', 'Ba máy: giảng viên và hai điểm thôn'], '',
  ['SO_A mở lớp, kiểm giảng viên và các xã đã chọn', 'Chờ qua giờ S; GVT vào phòng, nói và chia sẻ màn hình', 'Hai điểm thôn kết nối vào lớp bằng mã lớp', 'SO_A xem danh sách điểm tham gia'],
  [[1, 'Lớp có đúng giảng viên và 2 xã đã chọn'], [3, 'Cả hai điểm nghe tiếng và thấy màn hình chia sẻ'], [4, 'Có điểm của cả hai xã']]);
G('UC-ON5 Lớp liên xã của Sở (STT 73) › [ST] Phát một chiều');
T('ONLX_05', 'STT 73; D-31; D-33 (Q-EL-96, Q-EL-99)', 'Phát một chiều: điểm tham gia vẫn nghe và xem được giảng viên', 'P1', 'ST', 'State transition',
  [LX('ONLX_05'), 'Cán bộ thôn THON_A; hai máy: giảng viên và điểm thôn'], 'Bật bằng nút trên giao diện; chỉ tự bật theo số điểm thì Blocked. Số điểm lúc thử: ghi nhận, không chấm ngưỡng',
  ['Chờ qua giờ S; GVT vào phòng, THON_A kết nối điểm bằng mã lớp; GVT cho điểm thôn phát biểu; người tại điểm nói (đối chứng hai chiều)', 'Ghi số điểm đang tham gia, bật chế độ phát một chiều', 'GVT nói và chia sẻ màn hình', 'Người tại điểm thôn thử bật micro và nói', 'Người tại điểm thôn thử gửi chat và giơ tay'],
  [[1, 'GVT nghe được tiếng từ điểm thôn'], [2, 'Có trạng thái đang phát một chiều; không có nút thì Blocked'], [3, 'Điểm thôn nghe tiếng và thấy màn hình chia sẻ'], [4, '[ASSUMPTION — nghĩa của «phát một chiều»] GVT không nghe tiếng từ điểm thôn'], [5, 'Ghi lại chat, giơ tay còn dùng được không (không chấm)']]);
G('UC-ON5 Lớp liên xã của Sở (STT 73) › [DT] Lượt và quyền tổ chức');
T('ONLX_06', 'STT 73, 29, 83; D-18', 'Lượt lớp liên xã ghi về đúng xã và thôn của từng học viên', 'P0', 'DT', 'Business rule',
  [LX('ONLX_06'), DAN('ONLX_06', 'DAN_A') + ', thuộc thôn T1 xã X1', DAN('ONLX_06', 'DAN_B') + ', thuộc thôn T2 xã X2 (portal không chọn được xã khác thì Blocked)', 'Cả hai đã được đưa vào lớp; có cán bộ thôn T1 và T2 (Q-EL-01)'], 'DAN_A và DAN_B trong độ tuổi 15–60',
  ['Mở thống kê lượt theo xã, thôn; ghi số của X1/T1 và X2/T2 (không xem được thì Blocked — Q-EL-37)', 'Chờ qua giờ S; GVT vào phòng; hai điểm thôn kết nối bằng mã lớp; cán bộ T1 điểm danh DAN_A, cán bộ T2 điểm danh DAN_B Có mặt', 'Mở lại thống kê lượt theo xã, thôn'],
  [[1, 'Đọc được số ban đầu'], [2, 'Hai phiếu lưu được'], [3, 'X1/T1 tăng đúng 1; X2/T2 tăng đúng 1']]);
T('ONLX_07', 'STT 73; D-13; D-33 (Q-EL-99)', 'Tài khoản Trung tâm không tạo được lớp liên xã cấp tỉnh', 'P1', 'DT', 'Permission',
  [LX('ONLX_07') + ' (đối chứng: SO_A tạo được)', 'Có BGD_A'], 'Lớp thử thứ hai: ' + ten('ONLX_07', 'TT'),
  ['BGD_A trên domain Trung tâm mở các menu lớp liên xã', 'Tìm thao tác tạo lớp do giảng viên cấp tỉnh giảng cho nhiều xã; nếu mở được form thì nhập tên lớp thử và lưu', 'BGD_A (domain Trung tâm) và SO_A (domain Sở) cùng tìm tên lớp thử'],
  [[2, 'Không có nút tạo hoặc bị chặn (lớp liên xã cấp tỉnh do Sở tạo)'], [3, '0 dòng ở cả hai phía; lỡ tạo được thì ghi Failed và xóa lớp thử ở bước Sau case']]);

// ═════════ STT 83 — THÔN KẾT NỐI LỚP LIÊN XÃ ═════════
G('UC-ON6 Điểm thôn vào lớp liên xã (STT 83) › [EP] Happy path');
T('ONLX_08', 'STT 83', 'Cán bộ thôn kết nối điểm vào lớp liên xã và điểm danh tại chỗ', 'P0', 'EP', 'Happy path',
  [LX('ONLX_08'), DAN('ONLX_08') + ', thuộc thôn của THON_A, đã ở trong lớp', 'Một máy của giảng viên, một máy tại điểm thôn'], '',
  ['Chờ qua giờ S; GVT bắt đầu giảng', 'THON_A (domain Trung tâm) kết nối điểm thôn vào lớp bằng mã lớp', 'THON_A điểm danh DAN_A Có mặt, lưu', 'Tải lại phiếu điểm danh'],
  [[2, 'Tại điểm thôn nghe tiếng và thấy hình giảng'], [4, 'DAN_A Có mặt, có người điểm danh và thời gian']]);
G('UC-ON6 Điểm thôn vào lớp liên xã (STT 83) › [DT] Không cộng trùng lượt');
T('ONLX_09', 'STT 83; D-18; D-19; D-31', 'Điểm danh tại thôn và tự vào phòng trực tuyến chỉ tính 1 lượt liên xã', 'P0', 'DT', 'Business rule',
  [LX('ONLX_09'), DAN('ONLX_09') + ', trong độ tuổi 15–60, thuộc thôn của THON_A, đã ở trong lớp', 'Hai máy: điểm thôn và máy của DAN_A'], '',
  [`${XEM}; ghi số lượt của thôn L0`, 'Chờ qua giờ S; GVT vào phòng; THON_A kết nối điểm bằng mã lớp và điểm danh DAN_A Có mặt', 'DAN_A vào phòng bằng tài khoản của mình (có nút tự điểm danh thì tick)', XEM],
  [[1, 'Đọc được L0'], [2, 'Phiếu có DAN_A Có mặt'], [3, 'DAN_A vào được phòng'], [4, 'Lượt của thôn = L0 + 1']]);

G('UC-ON6 Điểm thôn vào lớp liên xã (STT 83) › [DT] Ghi danh lớp liên xã');
T('ONLX_10', 'STT 73, 83; D-22; D-33 (Q-EL-99)', 'Người dân tự đăng ký và cán bộ thôn ghi danh người địa bàn mình vào lớp liên xã', 'P1', 'DT', 'Happy path',
  [LX('ONLX_10'), DAN('ONLX_10', 'DAN_A') + ', thuộc thôn của THON_A, chưa đăng ký lớp', DAN('ONLX_10', 'DAN_B') + ', thuộc thôn của THON_A, chưa đăng ký lớp'], '',
  ['DAN_A đăng nhập, mở lớp liên xã và đăng ký', 'THON_A ghi danh (đăng ký hộ) DAN_B vào lớp', 'SO_A mở danh sách học viên của lớp'],
  [[1, 'Đăng ký được'], [2, 'Ghi danh được'], [3, 'Có DAN_A và DAN_B, mỗi người đúng 1 dòng']]);

// ═════════ STT 82 — KẾT NỐI ĐIỂM VÀO LỚP KẾT HỢP ═════════
const KH = (id) => [LOPKH(id), 'Chờ qua giờ S; CB_A lấy mã lớp và bắt đầu buổi giảng'];
G('UC-ON7 Kết nối điểm vào lớp kết hợp (STT 82) › [EP] Happy path');
T('ONKN_01', 'STT 82', 'Cán bộ thôn nhập mã lớp và trình chiếu bài giảng lên tivi', 'P0', 'EP', 'Happy path',
  [...KH('ONKN_01'), 'Điện thoại hoặc máy tính tại điểm nối với tivi'], 'Mã lớp đúng của lớp vừa tạo',
  ['THON_A mở chức năng kết nối điểm, nhập mã lớp', 'CB_A chia sẻ màn hình và nói', 'Quan sát tivi tại điểm', 'CB_A mở chi tiết lớp và danh sách điểm kết nối'],
  [[1, 'Vào đúng lớp, có tên lớp'], [3, 'Tivi có hình chia sẻ và nghe được tiếng'], [4, GHINHAN]]);
T('ONKN_02', 'STT 82; D-19', 'Cán bộ thôn điểm danh học viên tại điểm trong buổi kết hợp', 'P0', 'EP', 'Happy path',
  [...KH('ONKN_02'), DAN('ONKN_02') + ', thuộc thôn của THON_A', GD()], '',
  ['THON_A kết nối điểm bằng mã lớp', 'THON_A điểm danh DAN_A Có mặt, lưu', 'CB_A mở phiếu điểm danh của buổi'],
  [[2, 'Lưu được'], [3, 'DAN_A Có mặt, người điểm danh là THON_A, có thời gian']]);
G('UC-ON7 Kết nối điểm vào lớp kết hợp (STT 82) › [EG] Mã lớp sai');
T('ONKN_03', 'STT 82', 'Không kết nối được bằng mã lớp sai', 'P1', 'EG', 'Negative',
  KH('ONKN_03'), 'Mã sai: mã đúng đổi 1 ký tự cuối',
  ['THON_A nhập mã sai, kết nối', 'THON_A nhập mã đúng, kết nối (đối chứng)'],
  [[1, '[ASSUMPTION — quy tắc chung] Không vào lớp nào, có thông báo'], [2, 'Vào đúng lớp']]);
T('ONKN_04', 'STT 82', 'Không kết nối được khi bỏ trống mã lớp', 'P2', 'EG', 'Validation',
  KH('ONKN_04'), 'Mã lớp: để trống; các trường khác hợp lệ',
  ['THON_A đọc dấu * của mã lớp; điền hợp lệ các trường khác, để trống mã lớp, bấm kết nối', 'THON_A nhập mã đúng, kết nối (đối chứng)'],
  [[1, 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường mã lớp, giữ form, không kết nối. Không hiện lỗi hoặc vẫn kết nối → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION — quy tắc chung] Không kết nối, có thông báo hoặc nút không bấm được'], [2, 'Vào đúng lớp']]);
G('UC-ON7 Kết nối điểm vào lớp kết hợp (STT 82) › [DT] Phạm vi điểm danh và hình thức');
T('ONKN_05', 'STT 82; D-23; D-33 (Q-EL-100)', 'Cán bộ thôn điểm danh được học viên thôn khác đang học tại điểm mình, không sửa được hồ sơ', 'P1', 'DT', 'Permission',
  [...KH('ONKN_05'), DAN('ONKN_05', 'DAN_A') + ', thuộc thôn của THON_A', DAN('ONKN_05', 'DAN_B') + ', thuộc thôn khác', 'BGD_A ghi danh cả hai', 'DAN_B học tại điểm của THON_A'], 'DAN_A, DAN_B trong độ tuổi 15–60',
  [`${XEM}; ghi số lượt theo thôn của DAN_B (L0) và của THON_A (M0)`, 'THON_A kết nối điểm bằng mã lớp, mở điểm danh', 'Điểm danh DAN_A (đối chứng)', 'Điểm danh DAN_B Có mặt, lưu', 'THON_A mở hồ sơ DAN_B, thử sửa', `${XEM}`],
  [[3, 'DAN_A Có mặt'], [4, 'Lưu được, DAN_B Có mặt'], [5, 'Không sửa được hồ sơ của DAN_B'], [6, 'Lượt về thôn của DAN_B = L0 + 1; thôn của THON_A = M0 + 1 (chỉ tính DAN_A)']]);
T('ONKN_06', 'STT 82, 27; D-33 (Q-EL-103)', 'Lớp Trực tiếp không có mã kết nối; đổi sang Kết hợp thì điểm thôn kết nối được', 'P1', 'DT', 'Business rule',
  [LOP('ONKN_06', 'Trực tiếp', 'CB_A')], '',
  ['CB_A mở lớp và buổi học, tìm mã kết nối', 'BGD_A sửa hình thức lớp thành Kết hợp, lưu', 'Chờ qua giờ S; CB_A lấy mã lớp và bắt đầu buổi giảng', 'THON_A kết nối điểm bằng mã lớp'],
  [[1, 'Không có mã kết nối'], [2, 'Hình thức là Kết hợp'], [3, 'Có mã lớp'], [4, 'Điểm thôn vào đúng lớp']]);

// ═════════ STT 96 — NGƯỜI DÂN THAM GIA ═════════
const HV = (id) => [LOP(id), PHONG, DAN(id), GD()];
const TRONG = (id) => [...HV(id), HAIMAY, 'Chờ qua giờ S; GV_A và DAN_A đã ở trong phòng'];
G('UC-ON8 Người dân tham gia lớp trực tuyến › [EP] Happy path');
T('ONTG_01', 'STT 96; D-28', 'Người dân vào lớp bằng một thao tác từ lịch học', 'P0', 'EP', 'Happy path',
  [...HV('ONTG_01'), HAIMAY, 'Chờ qua giờ S; GV_A đã ở trong phòng'], '',
  ['DAN_A đăng nhập, mở lịch học', 'Bấm vào lớp trực tuyến trên buổi học', 'GV_A nói và chia sẻ màn hình'],
  [[1, 'Có buổi học đúng tên, giờ S–K và nút vào lớp'], [2, 'Một lần bấm vào tới phòng (hộp hỏi quyền micro/camera của trình duyệt không tính)'], [3, 'DAN_A nghe tiếng và thấy màn hình chia sẻ']]);
T('ONTG_02', 'STT 96', 'Người dân vào lớp bằng đường dẫn được gửi khi chưa đăng nhập', 'P0', 'EP', 'Happy path',
  [...HV('ONTG_02'), 'Chờ qua giờ S; GV_A đã ở trong phòng, chép đường dẫn', 'Trình duyệt ẩn danh trên điện thoại'], '',
  ['Mở đường dẫn trên trình duyệt ẩn danh', 'Đăng nhập DAN_A khi được yêu cầu', 'GV_A nói'],
  [[1, '[ASSUMPTION — D-08 kiểm quyền trước khi vào] Được yêu cầu đăng nhập, chưa vào phòng'], [2, 'Vào đúng phòng của buổi, không phải cài phần mềm'], [3, 'DAN_A nghe được tiếng']]);
G('UC-ON8 Người dân tham gia lớp trực tuyến › [CL] Tương tác trong phòng');
T('ONTG_03', 'STT 96; D-28', 'Người dân đặt câu hỏi bằng khung chat và nhận trả lời', 'P0', 'CL', 'Positive',
  TRONG('ONTG_03'), 'Câu hỏi: «Buổi sau học lúc mấy giờ ạ?» ; trả lời: «Học lúc 19 giờ.»',
  ['DAN_A gửi câu hỏi trong khung chat', 'GV_A đọc và gửi câu trả lời', 'DAN_A đọc khung chat'],
  [[1, 'Tin nằm trong khung chat, đủ dấu, có tên DAN_A'], [2, 'GV_A thấy đúng câu hỏi'], [3, 'DAN_A thấy câu trả lời']]);
T('ONTG_04', 'D-28; D-33 (Q-EL-96)', 'Người dân giơ tay, được phát biểu rồi hạ tay', 'P1', 'CL', 'State transition',
  TRONG('ONTG_04'), '',
  ['DAN_A bấm giơ tay', 'GV_A xem danh sách người tham gia', 'GV_A cho phát biểu, DAN_A bật micro nói', 'DAN_A hạ tay'],
  [[2, 'Có dấu giơ tay ở đúng DAN_A'], [3, 'GV_A nghe được DAN_A'], [4, '[ASSUMPTION — D-28 không nêu thao tác hạ tay] Dấu giơ tay mất ở phía GV_A']]);
T('ONTG_05', 'D-28; D-33 (Q-EL-96)', 'Người dân được cho phép thì bật, tắt được camera và micro', 'P1', 'CL', 'Positive',
  TRONG('ONTG_05'), '',
  ['GV_A cho phép DAN_A bật micro và camera', 'DAN_A bật camera và micro, nói', 'DAN_A tắt micro, nói', 'DAN_A tắt camera'],
  [[2, 'GV_A thấy hình và nghe tiếng DAN_A'], [3, 'GV_A không nghe tiếng DAN_A'], [4, 'GV_A không còn thấy hình DAN_A']]);
T('ONTG_09', 'STT 96; D-33 (Q-EL-96)', 'Người dân vào phòng với micro, camera tắt và chỉ bật được khi được cho phép', 'P0', 'CL', 'Permission',
  [...HV('ONTG_09'), HAIMAY, 'Chờ qua giờ S; GV_A đã ở trong phòng'], '',
  ['DAN_A vào phòng, xem trạng thái micro và camera', 'Chưa được cho phép, DAN_A thử bật micro và camera rồi nói', 'GV_A cho phép DAN_A phát biểu; DAN_A bật micro, nói'],
  [[1, 'Micro và camera đang tắt'], [2, 'Không bật được; GV_A không nghe tiếng, không thấy hình DAN_A'], [3, 'GV_A nghe được DAN_A']]);
G('UC-ON8 Người dân tham gia lớp trực tuyến › [DT] Điều kiện vào phòng');
T('ONTG_06', 'STT 96; D-08', 'Người chưa ghi danh mở đường dẫn không vào được phòng', 'P0', 'DT', 'Permission',
  [...HV('ONTG_06'), DAN('ONTG_06', 'DAN_B') + ', không ghi danh lớp', 'Chờ qua giờ S; GV_A ở trong phòng, chép đường dẫn'], '',
  ['DAN_A mở đường dẫn (đối chứng)', 'DAN_B đăng nhập, mở cùng đường dẫn', 'GV_A xem danh sách người tham gia'],
  [[1, 'DAN_A vào được'], [2, 'DAN_B không vào được phòng (D-08); có thông báo thì chép nguyên văn'], [3, 'Có DAN_A, không có DAN_B']]);
T('ONTG_07', 'STT 96; D-08; D-31', 'Ghi nhận việc vào phòng của buổi diễn ra ngày kia', 'P1', 'DT', 'Business rule',
  [...HV('ONTG_07'), 'Lớp có thêm buổi ngày D+2 08:00–10:00 đã tạo phòng', 'Chờ qua giờ S của buổi hôm nay; GV_A ở trong phòng hôm nay'], '',
  ['DAN_A vào buổi hôm nay rồi rời (đối chứng)', 'DAN_A mở buổi D+2 và thử vào phòng'],
  [[1, 'Vào được'], [2, 'Ghi lại mốc thử và vào được hay bị chặn (không chấm); không trắng trang / lỗi máy chủ']]);
G('UC-ON8 Người dân tham gia lớp trực tuyến › [EG] Trước giờ, sau giờ');
T('ONTG_08', 'D-08; D-31', 'Ghi nhận việc vào phòng trước giờ học và sau giờ kết thúc', 'P2', 'EG', 'Business rule',
  [`BGD_A tạo mới chương trình, khóa học và lớp ${ten('ONTG_08')} (Trực tuyến, giáo viên GV_A, ${DIEM}), 1 buổi: S = hiện tại + 15 phút, K = S + 15 phút; công bố lớp`, PHONG, DAN('ONTG_08'), GD()], 'Thử lúc S − 5 phút, trong giờ, K + 5 phút (các mốc để ghi nhận, không phải ngưỡng)',
  ['Lúc S − 5 phút DAN_A thử vào phòng, rồi rời nếu vào được', 'Sau giờ S, GV_A vào phòng; DAN_A vào (đối chứng) rồi rời', 'Lúc K + 5 phút DAN_A thử vào lại'],
  [[1, 'Ghi lại mốc thử và vào được hay bị chặn (không chấm)'], [2, 'DAN_A vào được trong giờ'], [3, 'Ghi lại mốc thử và vào được hay bị chặn (không chấm); không trắng trang / lỗi máy chủ']]);
