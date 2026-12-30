// Đợt 1 — STT 12, 13, 16, 19, 23. Blueprint: ../blueprint_w1_20261223.md · Review: ../review_w1_20261223.md
// Alias tài khoản (Q-EL-01, chưa đủ): BGD_A (giám đốc), PGD_A, CB_A (cán bộ TT), GV_A, THON_A. DAN_* tự đăng ký trong case.

export const CASES = [];
export const SHEETS = { LH: 'Lớp học', LIC: 'Lịch học', GD: 'Ghi danh', DD: 'Điểm danh', KSL: 'Khóa số liệu' };
let group = '';
const G = (g) => { group = g; };

const ten = (id, x = '') => `«QA-AUTOTEST ${id} <RUN_ID>${x ? ' ' + x : ''}»`;
const DUNG = (id) => `BGD_A tạo mới chương trình, khóa học, điểm học mang tên ${ten(id)}; giáo viên của lớp: GV_A (không dùng lớp có sẵn)`;
const DAN = (id, a) => `Tự đăng ký tài khoản ${a} trên portal Trung tâm bằng số điện thoại thử chưa đăng ký (bypass OTP, D-11), tự tick đồng ý xử lý dữ liệu (D-33 Q-EL-73), họ tên ${ten(id, a)}`;
const CCCD = 'từ 14 tuổi nhập CCCD tổng hợp không trùng — D-33 (Q-EL-11)';
const HOSO = (id, a) => `CB_A tạo hồ sơ học viên mới ${a}, họ tên ${ten(id, a)} (${CCCD})`;
const GIO = 'S = giờ hiện tại + 10 phút; K = S + 60 phút';
const LOP = (id, x = '') => `BGD_A tạo lớp ${ten(id, x)}: hình thức Trực tiếp, giáo viên GV_A, 1 buổi hôm nay S–K (${GIO})`;
const LOPCB = (id) => `${LOP(id)}; BGD_A công bố lớp (D-32, D-33)`;
const PHANCONG = (id) => `BGD_A phân công CB_A vào lớp ${ten(id)} — D-33 (Q-EL-12, Q-EL-45)`;
const HAIBUOI = (id) => `BGD_A tạo lớp ${ten(id)} (giáo viên GV_A) với 2 buổi hôm nay không trùng giờ: B1 = hiện tại + 5 đến + 20 phút, B2 = hiện tại + 25 đến + 40 phút; công bố lớp`;
const DON = (id, doiTuong) => `Sau case (chạy dù đạt hay không): xóa theo thứ tự ${doiTuong} mang tên ${ten(id)}, tìm lại theo đúng chuỗi → 0 dòng; không xóa được (lớp đã khóa, tài khoản — D-31) thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED kèm tên bản ghi`;
const DON_LOP = 'điểm danh/ghi danh → lớp → hồ sơ, tài khoản → điểm học → khóa học → chương trình';

function T(id, ref, name, pri, tech, cov, pre, data, steps, exp) {
  CASES.push({
    group, id, ref, caseName: name, priority: pri, technique: tech, coverage: cov,
    prerequisites: pre.map((p) => `- ${p}`).join('\n'),
    testData: `${data ? data + '\n' : ''}Tạo mới trong case, tiền tố ${ten(id)}, không dùng bản ghi có sẵn`,
    steps: [...steps, DON(id, DON_LOP)].map((s, i) => `${i + 1}. ${s}`).join('\n'),
    expectedResult: exp.map(([n, t]) => `${n}. ${t}`).join('\n'),
  });
}

const BGD = 'Đăng nhập BGD_A trên domain Trung tâm';

// ───────── LỚP HỌC ─────────
G('UC-01 Lớp học › [EP] Happy path');
for (const [id, hinhThuc] of [['LH_01', 'Trực tiếp'], ['LH_02', 'Trực tuyến'], ['LH_03', 'Kết hợp']]) {
  T(id, 'STT 12; D-16', `Tạo lớp hình thức ${hinhThuc} với đủ thông tin`, 'P0', 'EP', 'Happy path',
    [BGD, DUNG(id)], `Hình thức: ${hinhThuc}; số lượng học viên dự kiến: 20; thời gian: ngày mai 08:00–10:00`,
    ['Mở màn quản lý lớp học, chọn tạo lớp', `Nhập tên lớp, chọn chương trình, khóa học, giáo viên, điểm học vừa dựng, thời gian, số lượng 20, hình thức ${hinhThuc}`, 'Lưu', 'Tải lại trang, mở lại lớp vừa tạo'],
    [[3, 'Lớp xuất hiện trong danh sách với đúng tên'], [4, `Hình thức là ${hinhThuc}; chương trình, khóa học, giáo viên, điểm học, thời gian, số lượng 20 đúng như đã nhập`]]);
}
T('LH_04', 'STT 12', 'Sửa giáo viên và số lượng dự kiến của lớp', 'P1', 'EP', 'Positive',
  [BGD, DUNG('LH_04'), 'Có 2 giáo viên GV1, GV2 để đổi', `Lớp ${ten('LH_04')} đã tạo với giáo viên GV1, số lượng 20, chưa công bố`], 'GV1 → GV2; số lượng 20 → 25',
  ['Mở lớp, chọn sửa', 'Đổi giáo viên sang GV2, đổi số lượng thành 25', 'Lưu rồi tải lại trang'],
  [[3, 'Hiển thị GV2 và số lượng 25; không còn GV1']]);
T('LH_05', 'STT 12; D-20; D-32 (Q-EL-04)', 'Giáo viên kết thúc lớp', 'P0', 'ST', 'State transition',
  [DUNG('LH_05'), LOPCB('LH_05')], '',
  ['Chờ qua giờ S; đăng nhập GV_A, mở lớp', 'Chọn kết thúc lớp và xác nhận', 'Tải lại trang', 'Đăng nhập BGD_A, mở lớp'],
  [[3, 'Lớp ở trạng thái «Đã kết thúc», chưa phải «Đã khóa»'], [4, 'BGD_A có lựa chọn khóa lớp']]);
T('LH_17', 'D-33 (Q-EL-45, Q-EL-12)', 'Cán bộ Trung tâm được giao kết thúc được lớp', 'P1', 'DT', 'Permission',
  [DUNG('LH_17'), LOPCB('LH_17'), PHANCONG('LH_17')], '',
  ['Chờ qua giờ S; đăng nhập CB_A, mở lớp', 'Chọn kết thúc lớp và xác nhận', 'Tải lại trang'],
  [[3, 'Lớp ở trạng thái «Đã kết thúc»']]);
T('LH_18', 'D-33 (Q-EL-45); D-24', 'Cán bộ Trung tâm được giao không công bố được lớp', 'P0', 'DT', 'Permission',
  [DUNG('LH_18'), LOP('LH_18'), PHANCONG('LH_18'), 'Lớp chưa công bố'], '',
  ['Đăng nhập CB_A, mở lớp, tìm thao tác công bố', 'Mở portal Trung tâm, tìm tên lớp', 'Đăng nhập BGD_A, công bố lớp (đối chứng)', 'Tải lại portal, tìm tên lớp'],
  [[1, 'Không có nút công bố, hoặc bấm bị chặn'], [2, 'Không thấy lớp'], [4, 'Thấy lớp đúng tên']]);
T('LH_19', 'D-32 (Q-EL-04)', 'Trạng thái lớp đi đúng vòng đời từ Nháp đến Đã khóa', 'P0', 'ST', 'State transition',
  [BGD, DUNG('LH_19'), LOP('LH_19') + ', chưa công bố', HOSO('LH_19', 'DAN_A')], '',
  ['Mở lớp vừa tạo, đọc trạng thái', 'Công bố lớp, ghi danh DAN_A, đọc trạng thái', 'Chờ qua giờ S; GV_A điểm danh DAN_A Có mặt; tải lại lớp, đọc trạng thái', 'GV_A kết thúc lớp; đọc trạng thái', 'BGD_A khóa lớp; đọc trạng thái'],
  [[1, '«Nháp»'], [2, '«Đã công bố»'], [3, '«Đang học»'], [4, '«Đã kết thúc»'], [5, '«Đã khóa»']]);

G('UC-01 Lớp học › [EG] Bỏ trống và địa điểm');
T('LH_06', 'STT 12', 'Không cho lưu lớp khi bỏ trống Hình thức', 'P1', 'EG', 'Validation',
  [BGD, DUNG('LH_06')], 'Hình thức: để trống; các trường khác hợp lệ',
  ['Mở tạo lớp, kiểm nhãn Hình thức có dấu *', 'Nhập đủ trừ Hình thức', 'Lưu', 'Tìm lớp theo tên'],
  [[1, 'Nhãn Hình thức có dấu *; thiếu * → Failed'], [3, 'Báo lỗi tại trường Hình thức, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'], [4, '0 dòng']]);
let n = 7;
for (const f of ['Chương trình', 'Khóa học', 'Giáo viên', 'Điểm học']) {
  const id = `LH_${String(n++).padStart(2, '0')}`;
  T(id, 'STT 12; D-31', `Tạo lớp bỏ trống ${f} xử lý đúng theo dấu bắt buộc trên form`, 'P2', 'EG', 'Validation',
    [BGD, DUNG(id)], `${f}: để trống; các trường khác hợp lệ`,
    [`Mở tạo lớp, ghi lại ô ${f} có dấu bắt buộc không`, `Nhập đủ trừ ${f}, lưu`, 'Tìm lớp theo tên'],
    [[2, 'Ô có dấu bắt buộc: báo lỗi tại ô, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ là [PENDING Q-EL-197]. Ô không có dấu: lưu được. Không trắng trang / lỗi máy chủ'], [3, 'Ô có dấu bắt buộc: 0 dòng. Ô không có dấu: 1 dòng']]);
}
T('LH_11', 'D-15', 'Chọn Điểm học tập trung tâm và điền địa điểm tự do', 'P1', 'EG', 'Positive',
  [BGD, DUNG('LH_11')], 'Địa điểm: «Hội trường tầng 2 – Trung tâm học tập cộng đồng»',
  ['Tạo lớp, chọn điểm học «Điểm học tập trung tâm»', 'Điền địa điểm theo Test Data, lưu', 'Mở lại lớp'],
  [[2, 'Ô địa điểm cho nhập'], [3, 'Địa điểm hiển thị đúng nguyên chuỗi đã nhập, đủ dấu']]);

G('UC-01 Lớp học › [DT] Quyền tạo lớp');
T('LH_12', 'STT 12; D-33 (Q-EL-45)', 'Cán bộ Trung tâm được giao tạo được lớp', 'P1', 'DT', 'Permission',
  [DUNG('LH_12'), 'BGD_A giao CB_A việc tổ chức lớp (D-33)', 'Đăng nhập CB_A'], 'Thời gian: ngày mai 08:00–10:00',
  ['Mở quản lý lớp học', 'Tạo lớp đủ thông tin, lưu'],
  [[2, 'Lớp xuất hiện trong danh sách']]);
T('LH_13', 'D-23', 'Cán bộ thôn không tạo được lớp', 'P0', 'DT', 'Permission',
  [DUNG('LH_13'), 'Có THON_A'], '',
  ['Đăng nhập BGD_A, mở màn tạo lớp, chép URL rồi đăng xuất', 'Đăng nhập THON_A, mở mọi menu liên quan lớp học / lịch học', 'Dán URL đã chép; nếu form mở ra thì nhập tên lớp, đủ thông tin và bấm Lưu', 'Đăng nhập BGD_A, tìm lớp theo tên'],
  [[2, 'Không có nút tạo lớp'], [3, 'Bị chặn: form không mở hoặc không lưu được'], [4, '0 dòng']]);

G('UC-01 Lớp học › [ST] Công bố và hiển thị portal');
T('LH_14', 'D-24', 'Lớp được Trung tâm công bố thì hiện trên portal', 'P1', 'ST', 'Cross-module',
  [BGD, DUNG('LH_14'), LOP('LH_14'), 'Cửa sổ ẩn danh mở portal Trung tâm'], '',
  ['Trên portal, tìm tên lớp', 'BGD_A công bố lớp', 'Tải lại portal, tìm tên lớp'],
  [[1, 'Không thấy lớp'], [3, 'Thấy lớp đúng tên']]);
T('LH_15', 'D-24; D-35 (Q-EL-108)', 'Lớp đã kết thúc không còn trong danh sách lớp trên portal', 'P1', 'ST', 'State transition',
  [BGD, DUNG('LH_15'), LOP('LH_15')], 'Kiểm ở danh sách lớp (không phải danh sách khóa học)',
  ['BGD_A công bố lớp; mở portal, tìm tên lớp', 'Chờ qua giờ S; GV_A kết thúc lớp, kiểm nhãn đã kết thúc', 'Tải lại portal, tìm tên lớp'],
  [[1, 'Thấy lớp'], [3, 'Không thấy lớp']]);
T('LH_16', 'D-24; D-35 (Q-EL-108)', 'Lớp đã khóa không còn trong danh sách lớp trên portal', 'P1', 'ST', 'State transition',
  [BGD, DUNG('LH_16'), LOP('LH_16')], 'Kiểm ở danh sách lớp',
  ['BGD_A công bố lớp; mở portal, tìm tên lớp', 'Chờ qua giờ S; GV_A kết thúc lớp; BGD_A khóa lớp', 'Tải lại portal, tìm tên lớp'],
  [[1, 'Thấy lớp'], [3, 'Không thấy lớp']]);

T('LH_20', 'STT 36; D-35 (Q-EL-108)', 'Khóa đã triển khai trong năm vẫn hiện sau khi lớp đã khóa', 'P1', 'ST', 'Business rule',
  [BGD, DUNG('LH_20'), LOPCB('LH_20')], 'Kiểm hai nơi trên portal: danh sách lớp để đăng ký và danh sách khóa đã triển khai trong năm',
  ['Chờ qua giờ S; GV_A kết thúc lớp; BGD_A khóa lớp', 'Trên portal, tìm tên lớp ở danh sách lớp để đăng ký', 'Trên portal, tìm tên khóa học ở danh sách khóa đã triển khai trong năm'],
  [[2, 'Không thấy lớp'], [3, 'Thấy khóa học đúng tên']]);

// ───────── LỊCH HỌC ─────────
G('UC-02 Lịch học › [EP] Happy path');
T('LIC_01', 'STT 13', 'Tạo buổi học và thấy trên lịch ngày, tuần, tháng', 'P0', 'EP', 'Happy path',
  [BGD, DUNG('LIC_01'), `Lớp ${ten('LIC_01')} đã tạo, chưa có buổi ngày D+1`], 'D = hôm nay; buổi: D+1, 08:00–10:00',
  ['Thêm buổi học cho lớp theo Test Data, lưu', 'Mở lịch chế độ ngày (D+1)', 'Chuyển chế độ tuần', 'Chuyển chế độ tháng'],
  [[2, 'Có buổi đúng tên lớp, 08:00–10:00 (thông tin khác trên ô lịch: ghi nhận)'], [3, 'Buổi nằm đúng thứ'], [4, 'Buổi nằm đúng ngày']]);
T('LIC_02', 'STT 13', 'Đổi giờ buổi học, học viên nhận lịch mới', 'P1', 'EP', 'Positive',
  [BGD, DUNG('LIC_02'), `Lớp ${ten('LIC_02')} có buổi D+2, 08:00–10:00, đã công bố`, DAN('LIC_02', 'DAN_A'), 'BGD_A ghi danh DAN_A vào lớp'], 'D+2: 08:00–10:00 → 14:00–16:00',
  ['BGD_A sửa giờ buổi D+2, lưu', 'Mở lịch D+2', 'Đăng nhập DAN_A, xem lịch và thông báo'],
  [[2, 'Giờ mới 14:00–16:00, không còn giờ cũ'], [3, 'Lịch của DAN_A hiện 14:00–16:00 và có thông báo đổi lịch']]);
T('LIC_11', 'STT 13; D-33 (Q-EL-45)', 'Cán bộ Trung tâm tạo và đổi giờ buổi học', 'P1', 'EP', 'Happy path',
  [DUNG('LIC_11'), `Lớp ${ten('LIC_11')} đã tạo`, PHANCONG('LIC_11'), 'Đăng nhập CB_A'], 'D+10: thêm 08:00–10:00, đổi sang 14:00–16:00',
  ['Thêm buổi D+10 08:00–10:00, lưu', 'Sửa giờ thành 14:00–16:00, lưu', 'Mở lịch D+10'],
  [[1, 'Buổi được tạo'], [3, 'Chỉ có buổi 14:00–16:00']]);

G('UC-02 Lịch học › [DT] Trùng lịch');
const TRUNG = [
  ['LIC_03', 'cùng một lớp', 3, 'Thêm buổi thứ hai cho lớp A, giờ 09:00–11:00', 'Cùng lớp'],
  ['LIC_04', 'cùng điểm học', 4, 'Tạo lớp B (giáo viên khác GV_A), cùng điểm học, buổi 09:00–11:00', 'Cùng điểm, khác giáo viên'],
  ['LIC_05', 'cùng giáo viên', 5, 'Tạo lớp B cùng giáo viên GV_A, điểm học khác, buổi 09:00–11:00', 'Cùng giáo viên, khác điểm'],
];
for (const [id, t, d, act, moTa] of TRUNG) {
  T(id, 'STT 13; D-26', `Chặn trùng lịch ${t}`, 'P0', 'DT', 'Business rule',
    [BGD, DUNG(id), `Lớp ${ten(id, 'A')} có buổi D+${d}, 08:00–10:00`, 'Giáo viên và điểm học chưa có lịch khác ngày đó'], `${moTa}; ngày D+${d}; giao nhau 09:00–10:00`,
    [act, 'Lưu', `Mở lịch ngày D+${d}`],
    [[2, 'Bị chặn, thông báo nêu trùng lịch'], [3, 'Chỉ có buổi 08:00–10:00 của lớp A']]);
}
T('LIC_06', 'STT 13; D-26', 'Chặn trùng lịch cùng học viên', 'P0', 'DT', 'Business rule',
  [BGD, DUNG('LIC_06'), `Lớp ${ten('LIC_06', 'A')} có buổi D+6, 08:00–10:00`, HOSO('LIC_06', 'DAN_A'), 'DAN_A đã ghi danh lớp A', 'Có điểm học thứ hai và giáo viên khác GV_A'], 'D+6; lớp B 09:00–11:00, khác điểm và giáo viên',
  [`Tạo lớp ${ten('LIC_06', 'B')} theo Test Data, lưu`, 'Ghi danh DAN_A vào lớp B', 'Mở danh sách học viên lớp B và lịch của DAN_A ngày D+6'],
  [[1, 'Lưu được (không trùng điểm, giáo viên)'], [2, 'Bị chặn, thông báo nêu trùng lịch'], [3, 'DAN_A không có trong lớp B; lịch chỉ có 08:00–10:00']]);
T('LIC_07', 'D-26; D-29', 'Hai buổi liền kề cùng điểm học không bị tính là trùng lịch', 'P2', 'EG', 'Boundary',
  [BGD, DUNG('LIC_07'), `Lớp ${ten('LIC_07', 'A')} có buổi D+7, 08:00–10:00`], 'Lớp B: D+7, 10:00–12:00, cùng điểm, khác giáo viên, chưa có học viên',
  ['Tạo lớp B theo Test Data', 'Lưu', 'Mở lịch ngày D+7'],
  [[2, 'Lưu được, không báo trùng lịch (giờ kết thúc không bao gồm)'], [3, 'Có cả buổi 08:00–10:00 của lớp A và buổi 10:00–12:00 của lớp B']]);
T('LIC_08', 'STT 13', 'Không lưu buổi có giờ kết thúc sớm hơn giờ bắt đầu', 'P2', 'EG', 'Validation',
  [BGD, DUNG('LIC_08'), `Lớp ${ten('LIC_08')} đã tạo`], 'D+8: 10:00 → 08:00',
  ['Thêm buổi theo Test Data', 'Lưu', 'Mở lịch ngày D+8'],
  [[2, '[ASSUMPTION — quy tắc chung] Bị chặn, có thông báo'], [3, 'Không có buổi mới']]);
T('LIC_12', 'STT 13', 'Không lưu buổi có giờ kết thúc bằng giờ bắt đầu', 'P2', 'EG', 'Boundary',
  [BGD, DUNG('LIC_12'), `Lớp ${ten('LIC_12')} đã tạo`], 'D+12: 10:00 → 10:00',
  ['Thêm buổi theo Test Data', 'Lưu', 'Mở lịch ngày D+12'],
  [[2, '[ASSUMPTION — quy tắc chung] Bị chặn, có thông báo'], [3, 'Không có buổi mới']]);

G('UC-02 Lịch học › [ST] Thôn sửa lịch, Trung tâm duyệt');
T('LIC_09', 'D-23', 'Lịch thôn sửa được áp dụng sau khi Trung tâm duyệt', 'P1', 'ST', 'State transition',
  [DUNG('LIC_09') + '; điểm học thuộc thôn của THON_A', `Lớp ${ten('LIC_09')} có buổi D+9, 08:00–10:00`], 'D+9: 08:00–10:00 → 14:00–16:00',
  ['Đăng nhập THON_A, sửa giờ buổi và gửi', 'BGD_A mở lịch trước khi duyệt', 'BGD_A duyệt', 'Mở lại lịch'],
  [[1, 'Có thông báo / trạng thái chờ Trung tâm duyệt'], [2, 'Giờ vẫn 08:00–10:00'], [4, 'Giờ là 14:00–16:00']]);
T('LIC_10', 'D-23', 'Lịch giữ nguyên khi Trung tâm không duyệt đề xuất của thôn', 'P2', 'ST', 'State transition',
  [DUNG('LIC_10') + '; điểm học thuộc thôn của THON_A', `Lớp ${ten('LIC_10')} có buổi D+11, 08:00–10:00`], 'D+11: đề xuất 14:00–16:00',
  ['THON_A sửa giờ và gửi', 'BGD_A từ chối', 'Mở lịch ở cả hai tài khoản'],
  [[2, '[ASSUMPTION] Có thao tác từ chối; không có thì ghi nhận, Blocked'], [3, 'Giờ vẫn 08:00–10:00']]);

T('LIC_13', 'D-32 (Q-EL-147); D-23', 'Buổi học thôn lập mới phải được Trung tâm duyệt', 'P1', 'ST', 'State transition',
  [DUNG('LIC_13') + '; điểm học thuộc thôn của THON_A', `Lớp ${ten('LIC_13')} đã công bố, chưa có buổi ngày D+13`], 'D+13: 08:00–10:00',
  ['Đăng nhập THON_A, thêm buổi học theo Test Data và gửi', 'BGD_A mở lịch D+13 trước khi duyệt', 'BGD_A duyệt', 'Mở lại lịch D+13'],
  [[1, 'Buổi ở trạng thái chờ Trung tâm duyệt'], [2, 'Buổi chưa có trên lịch chính thức (nếu hiện thì phải ghi rõ đang chờ duyệt)'], [4, 'Có buổi 08:00–10:00']]);

// ───────── GHI DANH ─────────
const CONGBO = (id) => `BGD_A tạo và công bố lớp ${ten(id)} còn chỗ, buổi ngày D+1 08:00–10:00`;
G('UC-03 Ghi danh › [EP] Happy path');
T('GD_01', 'STT 16, 93; D-22; D-33 (Q-EL-73)', 'Người dân mới tự tạo tài khoản và đăng ký lớp ngay', 'P0', 'EP', 'Happy path',
  [DUNG('GD_01'), CONGBO('GD_01'), 'Môi trường test bypass OTP (D-11)'], 'Số điện thoại thử chưa đăng ký',
  ['Trên portal Trung tâm, đăng ký tài khoản bằng số điện thoại, tự tick ô đồng ý xử lý dữ liệu', 'Đăng nhập, mở lớp, bấm đăng ký', 'BGD_A mở danh sách đăng ký học của lớp', 'BGD_A duyệt nếu có bước duyệt'],
  [[1, 'Dùng được ngay, không chờ Trung tâm phê duyệt tài khoản'], [2, 'Có trạng thái đăng ký của lớp'], [3, 'Có đúng 1 yêu cầu của tài khoản này'], [4, 'Học viên nằm trong danh sách lớp']]);
T('GD_02', 'STT 78; D-22', 'Cán bộ thôn đăng ký hộ người dân', 'P1', 'EP', 'Happy path',
  [DUNG('GD_02'), CONGBO('GD_02'), 'Đăng nhập THON_A'], 'Người dân mới thuộc thôn của THON_A',
  ['Mở đăng ký học hộ', 'Nhập thông tin người dân, chọn lớp, gửi', 'THON_A mở lại danh sách đăng ký hộ', 'BGD_A mở danh sách đăng ký'],
  [[2, 'Gửi được'], [3, 'THON_A thấy yêu cầu và trạng thái'], [4, 'Có đúng 1 yêu cầu, đúng họ tên và thôn']]);
T('GD_03', 'STT 16', 'Cán bộ Trung tâm xếp học viên vào lớp', 'P1', 'EP', 'Happy path',
  [DUNG('GD_03'), LOPCB('GD_03'), PHANCONG('GD_03'), 'Đăng nhập CB_A', HOSO('GD_03', 'DAN_A')], '',
  ['Thêm DAN_A vào lớp', 'Mở danh sách học viên lớp'],
  [[2, 'DAN_A có trong danh sách đúng 1 dòng']]);
T('GD_13', 'STT 16', 'Người đăng ký nhận được kết quả sau khi được duyệt', 'P1', 'EP', 'Happy path',
  [DUNG('GD_13'), CONGBO('GD_13'), DAN('GD_13', 'DAN_A')], '',
  ['DAN_A đăng ký lớp', 'BGD_A duyệt nếu có bước duyệt', 'DAN_A xem trạng thái đăng ký và thông báo'],
  [[3, 'DAN_A thấy kết quả được nhận vào lớp và có thông báo']]);
T('GD_12', 'STT 93; D-33 (Q-EL-77)', 'Người dân hủy đăng ký lớp trước buổi đầu tiên', 'P1', 'ST', 'State transition',
  [DUNG('GD_12'), CONGBO('GD_12'), DAN('GD_12', 'DAN_A')], 'STT 93 nêu trên ứng dụng; chạy trên web portal nếu có nút hủy, không có thì Blocked',
  ['DAN_A đăng ký lớp', 'DAN_A hủy đăng ký', 'BGD_A mở danh sách đăng ký và danh sách lớp', 'DAN_A đăng ký lại lớp'],
  [[2, 'Hủy được (chưa đến giờ bắt đầu buổi đầu tiên)'], [3, 'DAN_A không còn trong danh sách lớp'], [4, '[ASSUMPTION] Đăng ký lại được']]);
T('GD_15', 'STT 93; D-33 (Q-EL-77)', 'Không hủy được đăng ký sau giờ bắt đầu buổi đầu tiên', 'P1', 'BVA', 'Boundary',
  [DUNG('GD_15'), LOPCB('GD_15'), DAN('GD_15', 'DAN_A'), 'BGD_A ghi danh DAN_A trước giờ S'], 'Web không có nút hủy ở cả bước đối chứng thì Blocked',
  ['Trước giờ S, DAN_A mở lớp, xem thao tác hủy đăng ký (đối chứng, không bấm)', 'Chờ qua giờ S; DAN_A tải lại, thử hủy đăng ký', 'BGD_A mở danh sách học viên lớp'],
  [[1, 'Có thao tác hủy'], [2, 'Không còn nút hủy, hoặc bấm bị chặn'], [3, 'DAN_A vẫn trong danh sách lớp']]);

G('UC-03 Ghi danh › [BVA] Sĩ số và danh sách chờ');
const CHO = [
  ['GD_04', 'người thứ 1 (N-1) được xếp lớp', 1, 'Người đăng ký nằm trong danh sách lớp, không ở danh sách chờ'],
  ['GD_05', 'người thứ 2 (đúng N) được xếp lớp', 2, 'Cả 2 nằm trong danh sách lớp; danh sách chờ trống'],
  ['GD_06', 'người thứ 3 (N+1) tự vào danh sách chờ', 3, 'Người thứ 3 nằm trong danh sách chờ; danh sách lớp đúng 2 người'],
];
const SISO = 'Số lượng học viên dự kiến là sĩ số tối đa';
for (const [id, t, soNguoi, kq] of CHO) {
  T(id, 'STT 16; D-25; D-32 (Q-EL-61)', `Lớp sĩ số 2: ${t}`, id === 'GD_06' ? 'P0' : 'P1', 'BVA', 'Boundary',
    [BGD, DUNG(id), `Lớp ${ten(id)} đã công bố, số lượng học viên dự kiến 2 (${SISO} — D-32), buổi ngày D+1 08:00–10:00`, `CB_A tạo ${soNguoi} hồ sơ học viên mới, tên ${ten(id, 'HV<n>')} (${CCCD})`], `N = 2; đăng ký ${soNguoi} người mới`,
    [`Lần lượt đăng ký ${soNguoi} người vào lớp, duyệt nếu có bước duyệt`, 'Mở danh sách lớp và danh sách chờ'],
    [[2, kq]]);
}

G('UC-03 Ghi danh › [EG] Đăng ký trùng và đồng thời');
T('GD_07', 'D-25', 'Chặn người dân đăng ký lại lớp đã đăng ký', 'P0', 'EG', 'Negative',
  [DUNG('GD_07'), CONGBO('GD_07'), DAN('GD_07', 'DAN_A'), 'DAN_A chưa đăng ký lớp'], '',
  ['DAN_A đăng ký lớp', 'DAN_A đăng ký lại cùng lớp', 'BGD_A mở danh sách đăng ký'],
  [[2, 'Bị chặn, thông báo đã đăng ký'], [3, 'Chỉ 1 yêu cầu của DAN_A']]);
T('GD_08', 'D-25', 'Chặn cán bộ thôn đăng ký hộ người đã đăng ký', 'P1', 'EG', 'Negative',
  [DUNG('GD_08'), CONGBO('GD_08'), DAN('GD_08', 'DAN_A') + ', thuộc thôn của THON_A'], '',
  ['DAN_A tự đăng ký lớp', 'THON_A đăng ký hộ DAN_A vào cùng lớp', 'BGD_A mở danh sách đăng ký'],
  [[2, 'Bị chặn'], [3, 'Chỉ 1 yêu cầu của DAN_A']]);
T('GD_09', 'D-25', 'Chặn cán bộ Trung tâm thêm học viên đã có trong lớp', 'P1', 'EG', 'Negative',
  [DUNG('GD_09'), LOPCB('GD_09'), PHANCONG('GD_09'), 'Đăng nhập CB_A', HOSO('GD_09', 'DAN_A'), 'DAN_A đã được thêm vào lớp'], '',
  ['Thêm lại DAN_A vào lớp', 'Mở danh sách học viên'],
  [[1, 'Bị chặn hoặc DAN_A không chọn được'], [2, 'DAN_A đúng 1 dòng']]);
T('GD_10', 'D-25', 'Bấm đăng ký hai lần liên tiếp chỉ tạo một yêu cầu', 'P2', 'EG', 'Error handling',
  [DUNG('GD_10'), CONGBO('GD_10'), DAN('GD_10', 'DAN_A')], '',
  ['DAN_A mở lớp, bấm đăng ký 2 lần thật nhanh', 'BGD_A mở danh sách đăng ký'],
  [[2, 'Đúng 1 yêu cầu của DAN_A']]);
T('GD_11', 'D-25; D-32 (Q-EL-61)', 'Hai người đăng ký cùng lúc vào chỗ cuối', 'P1', 'EG', 'Combination',
  [DUNG('GD_11'), `BGD_A tạo, công bố lớp ${ten('GD_11')} số lượng học viên dự kiến 2 (sĩ số tối đa — D-32)`, DAN('GD_11', 'DAN_A'), DAN('GD_11', 'DAN_B'), DAN('GD_11', 'DAN_C'), 'DAN_A đã vào lớp', 'DAN_B, DAN_C mở sẵn trang lớp ở hai trình duyệt'], '',
  ['DAN_B và DAN_C bấm đăng ký gần như cùng lúc, duyệt nếu có', 'Mở danh sách lớp và danh sách chờ'],
  [[2, 'Lớp đúng 2 người; người còn lại ở danh sách chờ; không ai mất yêu cầu']]);
T('GD_14', 'STT 16, 93; D-35 (Q-EL-65)', 'Có người hủy đăng ký thì người đầu danh sách chờ tự vào lớp và được báo', 'P0', 'ST', 'State transition',
  [DUNG('GD_14'), `BGD_A tạo, công bố lớp ${ten('GD_14')} số lượng học viên dự kiến 2, buổi ngày D+1 08:00–10:00`, DAN('GD_14', 'DAN_A'), HOSO('GD_14', 'HV_B'), DAN('GD_14', 'DAN_C'), DAN('GD_14', 'DAN_D'), 'Theo đúng thứ tự: DAN_A đăng ký, BGD_A thêm HV_B (lớp đủ 2), rồi DAN_C đăng ký, sau đó DAN_D đăng ký'], '',
  ['BGD_A mở danh sách lớp và danh sách chờ', 'DAN_A hủy đăng ký', 'BGD_A tải lại danh sách lớp và danh sách chờ (không thao tác xếp lớp)', 'DAN_C xem trạng thái đăng ký và thông báo'],
  [[1, 'Lớp có DAN_A, HV_B; danh sách chờ có DAN_C trước DAN_D'], [3, 'Lớp có HV_B, DAN_C; danh sách chờ chỉ còn DAN_D'], [4, 'DAN_C thấy đã được vào lớp và có thông báo']]);

// ───────── ĐIỂM DANH ─────────
const XEM = 'Mở số lượt trên trang chi tiết lớp / thống kê Trung tâm (không xem được thì Blocked — Q-EL-37)';
G('UC-04 Điểm danh › [EP] Happy path');
T('DD_01', 'D-19', 'Học viên tự điểm danh và giáo viên thấy', 'P0', 'EP', 'Happy path',
  [DUNG('DD_01'), LOPCB('DD_01'), DAN('DD_01', 'DAN_A'), 'BGD_A ghi danh DAN_A'], '',
  ['Chờ qua giờ S; DAN_A mở buổi học, tự điểm danh', 'GV_A mở phiếu điểm danh buổi'],
  [[1, 'Báo đã điểm danh'], [2, 'Dòng DAN_A được tick Có mặt, có thời gian điểm danh']]);
T('DD_02', 'STT 19; D-19', 'Giáo viên tick điểm danh hộ học viên', 'P0', 'EP', 'Happy path',
  [DUNG('DD_02'), LOPCB('DD_02'), HOSO('DD_02', 'DAN_A'), 'DAN_A đã ghi danh'], '',
  ['Chờ qua giờ S; GV_A mở phiếu điểm danh, tick DAN_A Có mặt, lưu', 'Tải lại trang'],
  [[2, 'DAN_A vẫn Có mặt; ghi người điểm danh GV_A và thời gian']]);
T('DD_03', 'STT 19, 95', 'Học viên điểm danh bằng quét mã QR của buổi', 'P0', 'EP', 'Happy path',
  [DUNG('DD_03'), LOPCB('DD_03'), DAN('DD_03', 'DAN_A'), 'BGD_A ghi danh DAN_A', 'Điện thoại có camera'], '',
  ['Chờ qua giờ S; GV_A mở và hiển thị mã QR của buổi', 'DAN_A đăng nhập, quét mã', 'GV_A tải lại phiếu'],
  [[2, 'Báo đã điểm danh'], [3, 'DAN_A Có mặt, có thời gian quét']]);

G('UC-04 Điểm danh › [EP] Bốn trạng thái và lượt');
const TT = [['DD_04', 'Có mặt', 1], ['DD_06', 'Đi muộn', 1], ['DD_07', 'Về sớm', 1]];
const trangThai = (id, tt) => T(id, 'D-17; D-19', `Trạng thái ${tt}: được tính 1 lượt`, 'P0', 'EP', 'Business rule',
  [BGD, DUNG(id), LOPCB(id), HOSO(id, 'DAN_A'), 'DAN_A đã ghi danh; lớp mới nên số lượt của lớp L0 = 0'], `Trạng thái: ${tt}`,
  [`Chờ qua giờ S; điểm danh DAN_A là ${tt}, lưu`, `${XEM}; không khóa lớp`],
  [[1, `Phiếu hiện ${tt}`], [2, 'Số lượt của lớp = 1']]);
trangThai(...TT[0]);
T('DD_05', 'D-17; D-19', 'Trạng thái Vắng: không tính lượt', 'P0', 'EP', 'Business rule',
  [BGD, DUNG('DD_05'), LOPCB('DD_05'), HOSO('DD_05', 'DAN_A'), HOSO('DD_05', 'DAN_B'), 'Cả hai đã ghi danh; L0 = 0'], 'DAN_A Vắng; DAN_B Có mặt (đối chứng)',
  ['Chờ qua giờ S; điểm danh theo Test Data, lưu', XEM],
  [[1, 'Phiếu hiện đúng hai trạng thái'], [2, 'Số lượt của lớp = 1 (chỉ DAN_B)']]);
trangThai(...TT[1]);
trangThai(...TT[2]);

G('UC-04 Điểm danh › [ST] Sửa điểm danh');
T('DD_08', 'D-19', 'Giáo viên bỏ tick điểm danh học viên tự tick', 'P1', 'ST', 'State transition',
  [DUNG('DD_08'), LOPCB('DD_08'), DAN('DD_08', 'DAN_A'), 'BGD_A ghi danh DAN_A'], '',
  ['Chờ qua giờ S; DAN_A tự điểm danh', 'GV_A bỏ tick DAN_A, lưu', 'DAN_A mở lại buổi học'],
  [[2, 'DAN_A không còn Có mặt'], [3, 'Không còn hiện đã điểm danh']]);
T('DD_09', 'D-17; D-30', 'Bỏ tick buổi có mặt duy nhất thì số lượt bị trừ', 'P1', 'ST', 'State transition',
  [BGD, DUNG('DD_09'), LOPCB('DD_09'), HOSO('DD_09', 'DAN_A'), 'DAN_A đã ghi danh; lớp mới nên số lượt của lớp L0 = 0'], '',
  ['Chờ qua giờ S; tick DAN_A Có mặt, lưu, ghi số lượt của lớp L1', 'Bỏ tick DAN_A, lưu', XEM],
  [[1, 'L1 = 1'], [3, 'Số lượt của lớp = L1 − 1 = 0']]);

G('UC-04 Điểm danh › [DT] Cách đếm lượt');
T('DD_10', 'D-17', 'Lượt được tính ngay khi lớp mới mở, chưa kết thúc, chưa khóa', 'P0', 'DT', 'Business rule',
  [BGD, DUNG('DD_10'), `Lớp ${ten('DD_10')} đã công bố, 3 buổi: hôm nay S–K, D+1, D+2 (${GIO})`, HOSO('DD_10', 'DAN_A'), 'DAN_A đã ghi danh; L0 = 0'], '',
  ['Chờ qua giờ S; điểm danh DAN_A Có mặt buổi 1', `${XEM}; không kết thúc, không khóa lớp`],
  [[2, 'Số lượt của lớp = 1']]);
T('DD_11', 'D-17', 'Có mặt nhiều buổi cùng lớp vẫn chỉ 1 lượt', 'P0', 'DT', 'Business rule',
  [BGD, DUNG('DD_11'), HAIBUOI('DD_11'), HOSO('DD_11', 'DAN_A'), 'DAN_A đã ghi danh; L0 = 0'], '',
  ['Sau giờ bắt đầu B1: điểm danh DAN_A Có mặt', 'Sau giờ bắt đầu B2: điểm danh DAN_A Có mặt', XEM],
  [[2, 'Phiếu B2 lưu được'], [3, 'Số lượt của lớp = 1']]);
T('DD_12', 'D-18', 'Cùng học viên có mặt ở 2 lớp được tính 2 lượt', 'P0', 'DT', 'Business rule',
  [BGD, DUNG('DD_12'), `Lớp ${ten('DD_12', 'A')} buổi hiện tại + 5 đến + 20 phút; lớp ${ten('DD_12', 'B')} buổi + 25 đến + 40 phút; công bố cả hai lớp`, HOSO('DD_12', 'DAN_A'), 'DAN_A ghi danh cả 2 lớp'], '',
  ['Sau giờ bắt đầu buổi lớp A: điểm danh DAN_A Có mặt', 'Sau giờ bắt đầu buổi lớp B: điểm danh DAN_A Có mặt', XEM],
  [[3, 'Lớp A = 1 lượt, lớp B = 1 lượt; tổng của DAN_A là 2']]);
T('DD_13', 'D-17', 'Lượt không phụ thuộc cờ tính vào chỉ số của chương trình', 'P1', 'DT', 'Business rule',
  [BGD, DUNG('DD_13') + '; chương trình KHÔNG chọn «Tính vào chỉ số» nếu màn hình còn cờ này', LOPCB('DD_13'), HOSO('DD_13', 'DAN_A'), 'DAN_A đã ghi danh; L0 = 0'], '',
  ['Chờ qua giờ S; điểm danh DAN_A Có mặt', XEM],
  [[2, 'Số lượt của lớp = 1']]);
T('DD_14', 'D-18', 'Lượt tính về xã của học viên, không phải xã của Trung tâm', 'P1', 'DT', 'Business rule',
  [BGD, DUNG('DD_14'), LOPCB('DD_14'), HOSO('DD_14', 'DAN_B') + ', sinh năm 1996 (dữ liệu tổng hợp, trong độ tuổi 15–60), thuộc thôn của xã khác', 'DAN_B đã ghi danh', 'Ghi số lượt của hai xã, không ai khác đang điểm danh'], '',
  ['Chờ qua giờ S; điểm danh DAN_B Có mặt', 'Mở thống kê lượt theo xã (không xem được thì Blocked — Q-EL-37)'],
  [[2, 'Xã của DAN_B tăng 1; xã của Trung tâm không tăng']]);

G('UC-04 Điểm danh › [EG] Mã QR sai đối tượng');
T('DD_15', 'STT 19', 'Người chưa ghi danh quét mã QR không được điểm danh', 'P0', 'EG', 'Negative',
  [DUNG('DD_15'), LOPCB('DD_15'), DAN('DD_15', 'DAN_A'), DAN('DD_15', 'DAN_B'), 'Chỉ ghi danh DAN_A'], '',
  ['Chờ qua giờ S; GV_A hiển thị mã QR của buổi', 'DAN_A quét mã (đối chứng)', 'DAN_B quét cùng mã', 'GV_A mở phiếu điểm danh'],
  [[2, 'DAN_A điểm danh thành công'], [3, 'Báo không điểm danh được'], [4, 'Có DAN_A Có mặt; không có DAN_B']]);
T('DD_16', 'STT 19', 'Quét lại mã QR không tạo lần điểm danh thứ hai', 'P2', 'EG', 'Error handling',
  [DUNG('DD_16'), LOPCB('DD_16'), DAN('DD_16', 'DAN_A'), 'BGD_A ghi danh DAN_A; L0 = 0'], '',
  ['Chờ qua giờ S; GV_A hiển thị QR; DAN_A quét, ghi lại giờ quét T1', 'Sau 1 phút DAN_A quét lại', `GV_A mở phiếu; ${XEM}`],
  [[3, 'DAN_A đúng 1 dòng; thời gian là T1 [ASSUMPTION]; số lượt của lớp = 1']]);

G('UC-04 Điểm danh › [ST] Thu hồi phân công');
T('DD_17', 'D-33 (Q-EL-12, Q-EL-45)', 'Cán bộ bị thu hồi phân công không còn điểm danh được lớp đó', 'P1', 'ST', 'Permission',
  [DUNG('DD_17'), LOPCB('DD_17'), PHANCONG('DD_17'), HOSO('DD_17', 'DAN_A'), 'DAN_A đã ghi danh'], '',
  ['Chờ qua giờ S; CB_A điểm danh DAN_A Có mặt, lưu (đối chứng)', 'BGD_A thu hồi phân công của CB_A ở lớp', 'CB_A tải lại, thử đổi DAN_A sang Vắng và lưu', 'BGD_A mở phiếu điểm danh'],
  [[1, 'Lưu được'], [3, 'Không mở được phiếu hoặc không lưu được'], [4, 'DAN_A vẫn Có mặt']]);

// ───────── KHÓA SỐ LIỆU ─────────
const DADD = (id) => [
  DUNG(id), LOPCB(id), HOSO(id, 'DAN_A'), 'DAN_A đã ghi danh',
  'Chờ qua giờ S; GV_A điểm danh DAN_A Có mặt rồi kết thúc lớp; kiểm trạng thái «Đã kết thúc»',
];
G('UC-05 Khóa số liệu › [DT] Quyền khóa');
for (const [id, who, ok, pri] of [['KSL_01', 'BGD_A (Giám đốc)', true, 'P0'], ['KSL_02', 'PGD_A (Phó Giám đốc)', true, 'P0'], ['KSL_03', 'CB_A (cán bộ Trung tâm)', false, 'P0'], ['KSL_04', 'GV_A (giáo viên của lớp)', false, 'P1'], ['KSL_05', 'THON_A (cán bộ thôn)', false, 'P1']]) {
  T(id, 'STT 23; D-20', `${who} ${ok ? 'khóa được' : 'không khóa được'} lớp`, pri, 'DT', ok ? 'Happy path' : 'Permission',
    DADD(id), `Tài khoản: ${who}; lớp thường (không phải liên xã)`,
    [`Đăng nhập ${who}, mở chi tiết lớp`, ok ? 'Chọn khóa và xác nhận' : 'Tìm thao tác khóa trên danh sách và chi tiết lớp', 'BGD_A tải lại lớp'],
    ok ? [[3, 'Lớp ở trạng thái «Đã khóa»']] : [[2, 'Không có nút Khóa, hoặc bấm bị chặn'], [3, 'Lớp vẫn «Đã kết thúc», chưa khóa']]);
}

G('UC-05 Khóa số liệu › [ST] Điều kiện khóa');
T('KSL_06', 'D-20', 'Khóa được khi còn buổi chưa điểm danh', 'P0', 'ST', 'State transition',
  [BGD, DUNG('KSL_06'), HAIBUOI('KSL_06'), HOSO('KSL_06', 'DAN_A'), 'DAN_A đã ghi danh', 'Sau giờ bắt đầu B2: GV_A chỉ điểm danh B1, kết thúc lớp'], '',
  ['BGD_A khóa lớp và xác nhận', 'Tải lại lớp'],
  [[2, 'Lớp ở trạng thái «Đã khóa»; có thể có cảnh báo buổi thiếu nhưng không chặn']]);
T('KSL_07', 'STT 23; D-20', 'Khóa lớp còn dấu Cần kiểm tra kèm lý do', 'P1', 'ST', 'State transition',
  [BGD, DUNG('KSL_07'), `Lớp ${ten('KSL_07')} 1 buổi: bắt đầu = hiện tại + 5 phút, kết thúc = + 15 phút; công bố lớp`, HOSO('KSL_07', 'DAN_A'), 'DAN_A đã ghi danh'], 'Lý do: «QA-AUTOTEST đã rà soát, vẫn chốt»',
  ['Chờ qua giờ kết thúc buổi; GV_A điểm danh DAN_A Có mặt, kết thúc lớp', 'BGD_A mở lớp, xem dấu «Cần kiểm tra»', 'Chọn khóa, nhập lý do, xác nhận', 'Mở lại lớp và nhật ký'],
  [[2, 'Hệ thống tự đánh dấu «Cần kiểm tra» (điểm danh ngoài giờ); không có dấu thì Blocked, ghi nhận'], [3, 'Có cảnh báo còn dấu Cần kiểm tra'], [4, 'Lớp ở trạng thái «Đã khóa»; lưu lý do']]);

G('UC-05 Khóa số liệu › [ST] Sửa sau khóa');
T('KSL_08', 'STT 23; D-20', 'Sửa điểm danh sau khóa có lý do và được lưu vết', 'P0', 'ST', 'State transition',
  [BGD, ...DADD('KSL_08'), 'BGD_A đã khóa lớp'], 'Lý do: «QA-AUTOTEST sửa nhầm điểm danh»; đổi Có mặt → Đi muộn',
  ['Sửa điểm danh DAN_A theo Test Data, nhập lý do, lưu', 'Mở lại phiếu', 'Mở lịch sử / nhật ký thay đổi'],
  [[2, 'DAN_A là Đi muộn'], [3, 'Có lưu vết và lý do (người sửa, thời gian, giá trị trước/sau: ghi nhận)']]);
T('KSL_09', 'STT 23; D-20', 'Không lưu được sửa đổi sau khóa khi bỏ trống lý do', 'P0', 'ST', 'Validation',
  [BGD, ...DADD('KSL_09'), 'BGD_A đã khóa lớp'], 'Lý do: để trống; đổi Có mặt → Vắng',
  ['Mở phiếu sửa điểm danh, kiểm nhãn lý do có dấu *', 'Sửa điểm danh DAN_A, để trống lý do, lưu', 'Tải lại phiếu'],
  [[1, 'Nhãn lý do có dấu *; thiếu * → Failed'], [2, 'Báo lỗi tại trường lý do, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'], [3, 'DAN_A vẫn Có mặt']]);
T('KSL_10', 'STT 23', 'Khóa lặp lại từ hai tab không đổi số lượt', 'P1', 'EG', 'Error handling',
  [BGD, ...DADD('KSL_10'), 'Ghi số lượt của lớp L1', 'BGD_A mở lớp ở 2 tab'], '',
  ['Tab 1 khóa lớp', 'Tab 2 (chưa tải lại) bấm khóa', XEM],
  [[2, 'Báo lớp đã khóa hoặc không làm gì; không lỗi máy chủ'], [3, 'Số lượt = L1']]);

G('UC-05 Khóa số liệu › [ST] Quyền phân công sau khóa');
T('KSL_11', 'D-33 (Q-EL-12); D-20', 'Giáo viên của lớp không sửa được điểm danh sau khi lớp khóa', 'P1', 'ST', 'Permission',
  [BGD, ...DADD('KSL_11'), 'BGD_A đã khóa lớp'], 'Đổi Có mặt → Vắng',
  ['Đăng nhập GV_A, mở phiếu điểm danh của lớp, thử đổi theo Test Data và lưu', 'BGD_A mở phiếu điểm danh'],
  [[1, 'Không mở được hoặc không lưu được (quyền trong lớp hết khi lớp khóa)'], [2, 'DAN_A vẫn Có mặt']]);
