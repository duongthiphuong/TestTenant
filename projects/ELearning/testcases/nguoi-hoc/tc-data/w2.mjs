// Đợt 2 — STT 14, 15, 76–80, 87–89, 93–95 + «quét thẻ học viên» của STT 19 (hoãn từ đợt 1). Blueprint: ../blueprint_w2_20261223.md
// Alias (Q-EL-01): BGD_A, CB_A, GV_A, THON_A, DAN_A/B (tự đăng ký trong case). T_A = thôn của THON_A, T_B = thôn khác cùng Trung tâm; GV_B = giáo viên thứ hai (D-26 chặn trùng giáo viên).

export const CASES = [];
export const SHEETS = {
  HVHS: 'Hồ sơ học viên',
  HVHST: 'Thôn - Hồ sơ học viên',
  HVTHE: 'Thẻ QR học viên',
  HVDDT: 'Điểm danh quét thẻ',
  HVDKH: 'Thôn - Đăng ký hộ',
  HVKS: 'Thôn - Nhập khảo sát',
  HVDDTH: 'Thôn - Điểm danh',
  HVTK: 'Dân - Tài khoản',
  HVCL: 'Dân - Chữ lớn',
  HVDL: 'Dân - Dữ liệu cá nhân',
  HVDK: 'Dân - Đăng ký lớp',
  HVLH: 'Dân - Lịch học',
  HVQR: 'Dân - Điểm danh QR',
};

let sheet = '';
let group = '';
const seq = {};
const G = (prefix, g) => { sheet = prefix; group = g; };

// {ID} được thay bằng mã case
const ten = (x = '') => `«QA-AUTOTEST {ID} <RUN_ID>${x ? ' ' + x : ''}»`;
const SDT = 'số điện thoại giả do QA cấp cho đợt test (không phải số của người thật), chưa dùng';
const CCCD = 'CCCD giả 12 chữ số bắt đầu 000, chưa dùng';
const GIO = 'S = giờ hiện tại + 10 phút; K = S + 60 phút';
const BGD = 'Đăng nhập BGD_A trên domain Trung tâm';
const CB = 'Đăng nhập CB_A trên domain Trung tâm';
const THON = 'Đăng nhập THON_A trên domain Trung tâm (thôn phụ trách: T_A)';
const HOSO = (x = 'HV', thon = 'T_A') => `CB_A tạo hồ sơ học viên mới ${ten(x)}, năm sinh 1990, giới tính Nữ, thôn ${thon}, ${SDT}, ${CCCD}`;
const DAN = (a) => `Tự đăng ký tài khoản ${a} trên portal Trung tâm bằng ${SDT} (bypass OTP, D-11), tự tích ô đồng ý xử lý dữ liệu cá nhân (D-33 (Q-EL-73)), họ tên ${ten(a)}`;
const LOP = (x = '') => `BGD_A tạo lớp ${ten(x)}: hình thức Trực tiếp, giáo viên GV_A, 1 buổi hôm nay S–K (${GIO})`;
const CONGBO = (x = '') => `BGD_A tạo và công bố lớp ${ten(x)} còn chỗ, buổi ngày D+1 08:00–10:00 (D = ngày chạy), ghi lại điểm học đã chọn`;
const LOPTHON = (x = '', ht = 'Trực tiếp') => `BGD_A tạo lớp ${ten(x)} tại điểm học của T_A: hình thức ${ht}, giáo viên GV_A, 1 buổi hôm nay S–K (${GIO})`;
const DON = `Sau case (chạy dù đạt hay không): xóa theo thứ tự điểm danh / ghi danh → thẻ → lớp → hồ sơ, tài khoản → điểm học, chương trình, khóa học do case tạo; tìm lại theo đúng chuỗi ${ten()} → 0 dòng; không xóa được (D-31) thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED kèm tên bản ghi`;

function T(ref, name, pri, tech, cov, pre, data, steps, exp, { clean = true } = {}) {
  seq[sheet] = (seq[sheet] || 0) + 1;
  const id = `${sheet}_${String(seq[sheet]).padStart(2, '0')}`;
  const f = (s) => s.replaceAll('{ID}', id);
  const allSteps = clean === false ? steps : [...steps, clean === true ? DON : clean];
  const dataLines = [data, clean === true || String(clean).includes('{ID}') ? `Tạo mới trong case, tiền tố ${ten()}, không dùng bản ghi có sẵn` : ''].filter(Boolean);
  CASES.push({
    group, id, ref, caseName: f(name), priority: pri, technique: tech, coverage: cov,
    prerequisites: f(pre.map((p) => `- ${p}`).join('\n')),
    testData: f(dataLines.join('\n') || 'Không cần dữ liệu riêng'),
    steps: f(allSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')),
    expectedResult: f(exp.map(([n, t]) => `${n}. ${t}`).join('\n')),
  });
}

// ═════════ HỒ SƠ HỌC VIÊN — STT 14 ═════════
G('HVHS', 'UC-01 Hồ sơ học viên › [EP] Happy path');
for (const [ai, dn, ref] of [['Ban giám đốc', BGD, 'STT 14'], ['Cán bộ Trung tâm', CB, 'STT 14; D-24']]) {
  T(ref, `${ai} tạo hồ sơ học viên đủ thông tin`, 'P0', 'EP', 'Happy path',
    [dn], `Họ tên ${ten()}; năm sinh 1990; giới tính Nữ; thôn T_A; ${SDT}; ${CCCD}`,
    ['Mở quản lý hồ sơ học viên, chọn thêm mới', 'Nhập đủ theo Test Data, lưu', 'Tải lại trang, tìm theo họ tên, mở hồ sơ'],
    [[2, 'Lưu được, hồ sơ có trong danh sách'], [3, 'Đúng 1 dòng; họ tên đủ dấu, năm sinh 1990, giới tính Nữ, thôn T_A, số điện thoại đúng như đã nhập']]);
}
T('STT 14; D-24', 'Cán bộ Trung tâm sửa thôn và số điện thoại của hồ sơ', 'P1', 'EP', 'Positive',
  [CB, HOSO()], 'Thôn T_A → T_B; số điện thoại đổi sang số thử khác',
  ['Mở hồ sơ, chọn sửa', 'Đổi thôn và số điện thoại, lưu', 'Tải lại trang, mở lại hồ sơ'],
  [[3, 'Hiển thị thôn T_B và số mới; không còn giá trị cũ; vẫn đúng 1 hồ sơ']]);

G('HVHS', 'UC-01 Hồ sơ học viên › [DT] Phát hiện trùng');
T('STT 14; D-27; Q-EL-11', 'Trùng CCCD, khác số điện thoại thì cảnh báo', 'P0', 'DT', 'Business rule',
  [BGD, HOSO('A')], `Hồ sơ B ${ten('B')}: CCCD giống hồ sơ A, số điện thoại khác`,
  ['Tạo hồ sơ B theo Test Data, bấm lưu', 'Đóng cảnh báo / quay lại, không xác nhận tiếp', 'Tìm theo tiền tố của case', 'Tạo lại hồ sơ B, lưu, lần này xác nhận tiếp', 'Tìm theo tiền tố của case'],
  [[1, 'Hiện cảnh báo trùng, nhận ra được hồ sơ A'], [3, 'Chỉ có hồ sơ A (nếu hệ đã lưu B ngay khi cảnh báo: chép nguyên văn, ghi nhận, bỏ bước 4–5)'], [5, 'Có 2 hồ sơ A và B: cảnh báo không chặn lưu (Q-EL-11)']]);
T('STT 14; D-27; Q-EL-11', 'Trùng cả CCCD và số điện thoại thì chặn lưu', 'P0', 'DT', 'Negative',
  [BGD, HOSO('A')], `Hồ sơ B ${ten('B')}: CCCD và số điện thoại giống hồ sơ A`,
  ['Tạo hồ sơ B theo Test Data, lưu', 'Tìm theo tiền tố của case'],
  [[1, 'Bị chặn, thông báo nêu trùng'], [2, 'Chỉ có hồ sơ A']]);
T('STT 14; D-27', 'Trùng họ tên, năm sinh nhưng khác CCCD thì không chặn', 'P2', 'DT', 'Business rule',
  [BGD, HOSO('TRÙNGTÊN')], `Hồ sơ thứ hai cùng họ tên ${ten('TRÙNGTÊN')}, cùng năm sinh và thôn; CCCD và số điện thoại khác`,
  ['Tạo hồ sơ thứ hai theo Test Data, lưu', 'Tìm theo họ tên'],
  [[1, 'Lưu được (D-27: trùng là trùng CCCD)'], [2, '2 hồ sơ']]);

G('HVHS', 'UC-01 Hồ sơ học viên › [ST] Gộp hồ sơ trùng');
T('STT 14; D-27; D-33 (Q-EL-68)', 'Ban giám đốc gộp hai hồ sơ trùng CCCD thành một', 'P0', 'ST', 'State transition',
  [BGD, HOSO('A'), `CB_A tạo hồ sơ B ${ten('B')} cùng CCCD với A, khác số điện thoại, xác nhận tiếp tại cảnh báo (không lưu được thì case Blocked)`], 'Giữ hồ sơ A',
  ['Mở danh sách hồ sơ trùng', 'Chọn A và B, gộp, giữ A, xác nhận', 'Tìm theo tiền tố của case'],
  [[1, 'Cặp A – B được hệ thống tự nêu là trùng'], [3, 'Chỉ còn 1 hồ sơ đang dùng mang CCCD đó']]);
T('STT 14; D-02; D-33 (Q-EL-68)', 'Gộp hồ sơ thì ghi danh, điểm danh, lượt chuyển về hồ sơ giữ lại và có ghi nhật ký', 'P1', 'ST', 'Cross-module',
  [BGD, HOSO('A'), `CB_A tạo hồ sơ B ${ten('B')} cùng CCCD, khác số điện thoại`, LOP('L'), 'Ghi danh B vào lớp L; sau giờ S, GV_A điểm danh B Có mặt'], 'Gộp B vào A',
  ['Mở số lượt của lớp L, ghi số trước khi gộp (không xem được thì riêng vế số lượt Blocked, Q-EL-37)', 'Gộp hồ sơ, giữ A', 'Mở danh sách học viên, phiếu điểm danh và số lượt của lớp L', 'Mở nhật ký thao tác (không có màn xem thì riêng vế này Blocked)'],
  [[1, 'Số lượt = 1'], [3, 'Lớp L có hồ sơ A (không còn B), A Có mặt đúng buổi đã điểm danh cho B; số lượt = 1'], [4, 'Có ghi nhận thao tác gộp B vào A']]);

G('HVHS', 'UC-01 Hồ sơ học viên › [EP] Nhập từ tệp Excel');
T('STT 14', 'Nhập danh sách 3 học viên hợp lệ từ tệp Excel', 'P1', 'EP', 'Happy path',
  [BGD, 'Tải mẫu tệp nhập từ màn hình (dùng đúng mẫu này, D-31; không có mẫu thì Blocked)', 'Khi chạy không có nút nhập Excel → Blocked, ghi Spec mismatch (câu 1, D-12)', 'W0 không thấy cột CCCD trên mẫu → riêng vế đối chiếu CCCD Blocked (câu 17, Q-EL-159); các cột còn lại vẫn chấm'], `Tệp .xlsx theo mẫu, 3 dòng: ${ten('X1')}, ${ten('X2')}, ${ten('X3')}; đủ cột, CCCD và số điện thoại giả khác nhau; thôn lấy đúng danh mục của hệ thống`,
  ['Chọn nhập từ tệp, tải tệp lên', 'Xác nhận nhập', 'Tìm theo tiền tố của case', 'Mở từng hồ sơ X1, X2, X3'],
  [[2, 'Báo nhập được 3 dòng'], [3, 'Đúng 3 hồ sơ'], [4, 'Mỗi hồ sơ có mã hồ sơ; họ tên đủ dấu, năm sinh, giới tính, thôn, số điện thoại, CCCD khớp từng dòng tệp; đơn vị giữ đúng thôn đã nhập. Trạng thái hồ sơ: quan sát, không chấm. W0 không thấy cột CCCD trên mẫu → riêng vế đối chiếu CCCD Blocked (câu 17, Q-EL-159); các cột còn lại vẫn chấm']]);
T('STT 14; D-27; D-31', 'Nhập tệp có dòng trùng CCCD và số điện thoại với hồ sơ đã có', 'P1', 'EG', 'Business rule',
  [BGD, HOSO('A'), 'Có mẫu tệp nhập', 'Khi chạy không có nút nhập Excel → Blocked, ghi Spec mismatch (câu 1, D-12)'], `Tệp 1 (đúng 1 dòng, R-93): ${ten('B')} có CCCD và số điện thoại giống A. Tệp 2 đối chứng (đúng 1 dòng): ${ten('DC')} có CCCD và số điện thoại mới`,
  ['Nhập tệp 1', 'Tìm hồ sơ B theo tiền tố', 'Nhập tệp 2 đối chứng', 'Tìm hồ sơ DC'],
  [[1, 'Dòng B được báo trùng'], [2, 'Không có hồ sơ B'], [3, 'Tệp đối chứng nhập được'], [4, 'Có đúng 1 hồ sơ DC']]);
T('STT 14; D-31', 'Nhập tệp có 1 dòng đúng và 1 dòng thiếu họ tên thì dòng lỗi được báo, không bỏ im lặng', 'P2', 'EG', 'Error handling',
  [BGD, 'Có mẫu tệp nhập tải từ hệ thống', 'Khi chạy không có nút nhập Excel → Blocked, ghi Spec mismatch (câu 1, D-12)'], `Tệp 2 dòng theo mẫu (cố ý nhiều dòng): ${ten('OK')} đủ cột; dòng 2 ô Họ tên rỗng thật, thôn T_A, CCCD giả ghi lại để tra`,
  ['Mở form thêm hồ sơ, kiểm ô Họ tên có dấu bắt buộc', 'Nhập tệp', 'Đọc tổng trên thông báo kết quả', 'Tìm hồ sơ theo tiền tố và theo CCCD của dòng 2'],
  [[1, 'Họ tên có dấu bắt buộc (không có thì ghi nhận, case Blocked)'], [2, 'Có thông báo chỉ rõ dòng 2 lỗi; không bỏ dòng im lặng'], [3, 'Tổng thành công + lỗi (+ bỏ qua nếu UI tách) bằng tổng dòng tệp (2)'], [4, 'Không có hồ sơ thiếu họ tên. Lưu dòng đúng (1 hồ sơ) hoặc hủy cả tệp (0 hồ sơ) đều đạt, ghi lại cách xử lý; dòng đúng không được lưu thì phải có thông báo cả tệp chưa được nhập']]);
T('STT 14', 'Không nhận tệp không phải Excel', 'P2', 'EG', 'Validation',
  [BGD], `Tệp .txt chứa 1 dòng ${ten()}`,
  ['Chọn nhập từ tệp, chọn tệp .txt', 'Tìm theo tiền tố của case', `Đối chứng: nhập tệp .xlsx theo mẫu 1 dòng ${ten('DC')} (không có mẫu thì riêng vế này Blocked)`],
  [[1, '[ASSUMPTION — quy tắc chung] Bị từ chối, có thông báo định dạng'], [2, '0 hồ sơ'], [3, 'Nhập được 1 hồ sơ']]);

G('HVHS', 'UC-01 Hồ sơ học viên › [EG] Trường bắt buộc và quyền');
T('STT 14; Q-EL-11; D-31', 'Lưu hồ sơ không có số điện thoại xử lý đúng theo dấu bắt buộc trên form', 'P2', 'EG', 'Validation',
  [BGD], `Họ tên ${ten()}; số điện thoại để trống; các trường khác hợp lệ`,
  ['Mở form thêm hồ sơ, ghi lại ô Số điện thoại có dấu bắt buộc không', 'Nhập theo Test Data, lưu', 'Tìm theo họ tên'],
  [[2, 'Ô có dấu bắt buộc: báo lỗi tại ô, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ là [PENDING Q-EL-197]. Ô không có dấu: lưu được. Không lỗi máy chủ'], [3, 'Ô có dấu bắt buộc: 0 hồ sơ. Ô không có dấu: 1 hồ sơ']]);
T('D-33 (Q-EL-11)', 'Bắt buộc CCCD với học viên 15 tuổi', 'P1', 'BVA', 'Boundary',
  [BGD], `Họ tên ${ten()}; năm sinh = năm hiện tại − 15; CCCD để trống`,
  ['Mở form thêm hồ sơ với năm sinh 15 tuổi, kiểm nhãn CCCD có dấu *', 'Tạo hồ sơ theo Test Data, lưu', 'Tìm theo họ tên', `Đối chứng: nhập thêm ${CCCD}, giữ nguyên các trường khác, lưu`, 'Tìm theo họ tên'],
  [[1, 'Nhãn CCCD có dấu * khi học viên từ 14 tuổi; thiếu * → Failed'], [2, 'Báo lỗi tại trường CCCD, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'], [3, '0 hồ sơ'], [4, 'Lưu được'], [5, '1 hồ sơ']]);
T('D-33 (Q-EL-11)', 'Không bắt buộc CCCD với học viên 13 tuổi', 'P1', 'BVA', 'Boundary',
  [BGD], `Họ tên ${ten()}; năm sinh = năm hiện tại − 13; CCCD để trống`,
  ['Mở form thêm hồ sơ với năm sinh 13 tuổi, kiểm nhãn CCCD không có dấu *', 'Tạo hồ sơ theo Test Data, lưu', 'Tìm theo họ tên'],
  [[1, 'Ở trạng thái không bắt buộc, nhãn CCCD không có dấu *; có * → Failed'], [2, 'Lưu được, không đòi CCCD'], [3, '1 hồ sơ']]);
T('STT 14', 'Không lưu hồ sơ có năm sinh sau năm hiện tại', 'P2', 'EG', 'Validation',
  [BGD], `Họ tên ${ten()}; năm sinh = năm hiện tại + 1`,
  ['Tạo hồ sơ theo Test Data, lưu', 'Tìm theo họ tên', 'Đối chứng: đổi năm sinh thành 1990, thêm CCCD giả chưa dùng, lưu'],
  [[1, '[ASSUMPTION — quy tắc chung] Bị chặn, có thông báo'], [2, '0 hồ sơ'], [3, 'Lưu được (đối chứng)']]);
T('Q-EL-11; D-31', 'Ghi nhận việc đòi CCCD với học viên đúng 14 tuổi tính theo năm sinh', 'P1', 'BVA', 'Boundary',
  [BGD], `Họ tên ${ten()}; năm sinh = năm hiện tại − 14; CCCD để trống`,
  ['Tạo hồ sơ theo Test Data, lưu', 'Tìm theo họ tên'],
  [[1, 'Ghi lại bị chặn hay lưu được kèm ngày chạy (năm biên 14 tuổi: không chấm, D-31)'], [2, 'Số hồ sơ khớp bước 1 (bị chặn: 0; lưu được: 1); không lỗi máy chủ']]);

// ═════════ THÔN - HỒ SƠ — STT 76 ═════════
G('HVHST', 'UC-02 Thôn quản lý hồ sơ › [EP] Happy path');
T('STT 76', 'Cán bộ thôn tạo hồ sơ người dân thuộc thôn mình', 'P0', 'EP', 'Happy path',
  [THON], `Họ tên ${ten()}; năm sinh 1975; giới tính Nam; ${SDT}; ${CCCD}`,
  ['Mở hồ sơ học viên, thêm mới', 'Nhập theo Test Data, lưu', 'CB_A tìm hồ sơ trên cổng Trung tâm'],
  [[2, 'Lưu được; thôn của hồ sơ là T_A'], [3, 'Thấy đúng 1 hồ sơ, thôn T_A']]);
T('STT 76', 'Cán bộ thôn nhập 2 hồ sơ từ tệp Excel', 'P1', 'EP', 'Positive',
  [THON, 'Tải mẫu tệp nhập từ màn hình (không có thì Blocked)', 'Thiếu THON_A → Blocked (Q-EL-01)', 'Khi chạy không có nút nhập Excel → Blocked, ghi Spec mismatch (câu 1, D-12)', 'W0 không thấy cột CCCD trên mẫu → riêng vế đối chiếu CCCD Blocked (câu 17, Q-EL-159); các cột còn lại vẫn chấm'], `Tệp 2 dòng thôn T_A: ${ten('X1')}, ${ten('X2')}; năm sinh 1980; CCCD và số điện thoại giả khác nhau`,
  ['Nhập tệp, xác nhận', 'Đọc thông báo kết quả', 'Tìm theo tiền tố của case', 'Mở từng hồ sơ X1, X2'],
  [[2, 'Có thông báo kết quả nhập; số thành công khớp 2 dòng hoặc nêu rõ dòng lỗi'], [3, 'Đúng 2 hồ sơ thôn T_A'], [4, 'Mỗi hồ sơ có mã; họ tên, năm sinh, giới tính, thôn T_A, số điện thoại, CCCD khớp từng dòng tệp. W0 không thấy cột CCCD trên mẫu → riêng vế đối chiếu CCCD Blocked (câu 17, Q-EL-159); các cột còn lại vẫn chấm']]);

G('HVHST', 'UC-02 Thôn quản lý hồ sơ › [DT] Phạm vi thôn và hồ sơ trùng');
T('D-23', 'Cán bộ thôn xem được hồ sơ học viên của thôn khác', 'P1', 'DT', 'Permission',
  [THON, HOSO('A', 'T_A'), HOSO('B', 'T_B')], '',
  ['THON_A mở danh sách hồ sơ, tìm theo tiền tố của case'],
  [[1, 'Thấy cả hồ sơ A (T_A) và B (T_B)']]);
T('STT 76, 103', 'Cán bộ thôn không sửa được hồ sơ của thôn khác', 'P0', 'DT', 'Permission',
  [THON, HOSO('A', 'T_A'), HOSO('B', 'T_B')], 'Đối chứng: sửa A; thử sửa B',
  ['Mở hồ sơ A, đổi số điện thoại, lưu', 'Mở hồ sơ B, tìm thao tác sửa; nếu có thì đổi số điện thoại, lưu', 'CB_A mở hồ sơ B'],
  [[1, 'Lưu được'], [2, 'Không có nút sửa hoặc lưu bị chặn'], [3, 'Số điện thoại của B không đổi']]);
T('STT 76, 103; D-30', 'Thôn nhập tệp có dòng thuộc thôn khác', 'P1', 'EG', 'Negative',
  [THON, 'Có mẫu tệp nhập (mẫu không có cột thôn thì Blocked)'], `Tệp 1: đúng 1 dòng ${ten()} thôn T_B. Tệp 2 (đối chứng): 1 dòng ${ten('DC')} thôn T_A. Mỗi dòng năm sinh 1980, CCCD và số điện thoại giả riêng`,
  ['THON_A nhập tệp 1', 'CB_A tìm theo họ tên', 'THON_A nhập tệp 2', 'CB_A tìm theo họ tên đối chứng'],
  [[2, 'Không có hồ sơ thôn T_B do THON_A tạo. Hệ từ chối dòng hay xử lý cách khác (vd ghi vào T_A): ghi nhận thôn thực tế, không chấm'], [4, 'Dòng đối chứng được tạo, thôn T_A (không được thì vế chặn ở bước 2 là Blocked)']]);
T('STT 76; D-27; D-33 (Q-EL-68)', 'Hồ sơ trùng do thôn tạo được chuyển Trung tâm xử lý gộp', 'P0', 'ST', 'Cross-module',
  [HOSO('A'), THON], `Hồ sơ B ${ten('B')}: cùng CCCD với A, số điện thoại khác`,
  ['THON_A tạo hồ sơ B, xác nhận tiếp tại cảnh báo (nếu có)', 'THON_A tìm thao tác gộp hồ sơ', 'BGD_A mở danh sách hồ sơ trùng, chọn cặp A – B'],
  [[1, 'Có cảnh báo trùng'], [2, 'THON_A không gộp được'], [3, 'Cặp A – B nằm trong danh sách chờ Trung tâm xử lý; BGD_A có thao tác gộp (đối chứng)']]);

// ═════════ THẺ QR — STT 15, 77 ═════════
const QUET = 'Có thiết bị quét; «quét kiểm mã» = dùng quét thẻ ở đăng ký học / đăng ký hộ, đọc tên tự điền rồi hủy, không gửi (không có chỗ quét thì riêng vế quét Blocked)';
G('HVTHE', 'UC-03 Cấp thẻ QR › [EP] Happy path (Ban giám đốc)');
T('STT 15', 'Ban giám đốc cấp và in thẻ QR cho một học viên', 'P0', 'EP', 'Happy path',
  [BGD, HOSO(), QUET], '',
  ['Mở hồ sơ, chọn cấp thẻ', 'Mở bản in / xem trước', 'In ra giấy hoặc PDF, quét kiểm mã'],
  [[1, 'Thẻ được cấp, có mã QR'], [2, 'Thẻ mang đúng họ tên đủ dấu của học viên (trường khác trên thẻ: ghi nhận)'], [3, 'Mã quét được và trả về đúng học viên này']]);
T('STT 15', 'In thẻ cho 2 học viên, mỗi thẻ một mã riêng', 'P1', 'EP', 'Output conformance',
  [BGD, HOSO('A'), HOSO('B'), 'Màn hình có chọn nhiều hồ sơ (không có thì in lần lượt)', QUET], '',
  ['Cấp và in thẻ cho A, B', 'Quét kiểm mã lần lượt hai thẻ'],
  [[1, 'Mỗi học viên một thẻ, tên không lẫn, mã QR không bị cắt'], [2, 'Thẻ A trả về A, thẻ B trả về B']]);
T('STT 15', 'Quét thẻ để đăng ký học thay cho nhập tay', 'P0', 'EP', 'Cross-module',
  [BGD, HOSO(), CONGBO('L'), 'Đã cấp thẻ cho học viên; có thiết bị quét'], '',
  ['Mở đăng ký học của lớp L, chọn quét thẻ, quét', 'Xác nhận đăng ký', 'Mở danh sách đăng ký'],
  [[1, 'Tự điền đúng học viên của thẻ, không phải gõ'], [3, 'Đúng 1 yêu cầu của học viên']]);

G('HVTHE', 'UC-03 Cấp thẻ QR › [EP] Happy path và phạm vi (thôn)');
T('STT 77', 'Cán bộ thôn cấp, in thẻ cho học viên thôn mình', 'P0', 'EP', 'Happy path',
  [THON, HOSO('HV', 'T_A'), QUET], '',
  ['Mở hồ sơ, cấp thẻ', 'In thẻ, quét kiểm mã'],
  [[1, 'Cấp được'], [2, 'Thẻ đúng họ tên; quét ra đúng học viên']]);
T('STT 77', 'Cán bộ thôn không cấp được thẻ cho học viên thôn khác', 'P0', 'DT', 'Permission',
  [THON, HOSO('A', 'T_A'), HOSO('B', 'T_B')], 'Đối chứng: A thuộc T_A',
  ['Mở hồ sơ A, kiểm có nút cấp thẻ', 'Mở hồ sơ B, tìm nút cấp thẻ; kiểm cả chức năng cấp thẻ hàng loạt nếu có', 'BGD_A mở hồ sơ B'],
  [[1, 'Có nút cấp thẻ'], [2, 'Không có nút, không chọn được B hoặc bị chặn'], [3, 'B chưa có thẻ']]);

G('HVTHE', 'UC-03 Cấp thẻ QR › [EG] Cấp lại và quyền cán bộ');
T('STT 15; D-29', 'Cấp lại thẻ thì mã QR cũ hết hiệu lực', 'P1', 'ST', 'State transition',
  [BGD, HOSO(), 'Đã cấp thẻ và in bản 1', QUET], '',
  ['Chọn cấp lại thẻ, in bản 2', 'Quét kiểm mã bản 2', 'Quét kiểm mã bản 1'],
  [[2, 'Trả về đúng học viên'], [3, 'Mã cũ bị từ chối, không tự điền học viên nào']]);
T('STT 15; D-33 (Q-EL-45)', 'Cán bộ Trung tâm không cấp được thẻ cho học viên', 'P1', 'DT', 'Permission',
  [CB, HOSO()], 'Đối chứng: BGD_A mở cùng hồ sơ',
  ['CB_A mở hồ sơ học viên, tìm thao tác cấp / in thẻ (kể cả cấp hàng loạt nếu có)', 'BGD_A mở cùng hồ sơ'],
  [[1, 'Không có thao tác cấp thẻ hoặc bị chặn (STT 15 chỉ Ban giám đốc)'], [2, 'Có thao tác cấp thẻ; học viên chưa có thẻ nào']]);

// ═════════ ĐIỂM DANH QUÉT THẺ — STT 19 (hoãn từ đợt 1) ═════════
G('HVDDT', 'UC-04 Điểm danh quét thẻ › [EP] Happy path');
const THE_LOP = [CB, LOP('L'), 'BGD_A phân công CB_A vào lớp L (không phân công được → Blocked)', HOSO(), 'BGD_A ghi danh học viên vào lớp L và cấp thẻ', 'Thiết bị quét / camera'];
T('STT 19, 15', 'Cán bộ Trung tâm quét thẻ để điểm danh học viên', 'P0', 'EP', 'Happy path',
  THE_LOP, '',
  ['Chờ qua giờ S; mở phiếu điểm danh, chọn quét thẻ, quét thẻ học viên', 'Tải lại phiếu'],
  [[1, 'Báo đúng tên học viên đã điểm danh'], [2, 'Học viên Có mặt; có thời gian và người thực hiện là CB_A']]);
T('STT 19', 'Quét cùng một thẻ hai lần không tạo dòng điểm danh thứ hai', 'P1', 'EG', 'Error handling',
  [...THE_LOP, 'Lớp mới, số lượt L0 = 0'], '',
  ['Chờ qua giờ S; quét thẻ, ghi giờ T1', 'Sau 1 phút quét lại', 'Mở phiếu và số lượt của lớp (không xem được số lượt thì riêng vế đó Blocked, Q-EL-37)'],
  [[3, 'Đúng 1 dòng; giờ là T1 [ASSUMPTION]; số lượt = 1']]);
T('STT 19; D-33 (Q-EL-45)', 'Thẻ của học viên chưa ghi danh không điểm danh được', 'P0', 'EG', 'Negative',
  [CB, LOP('L'), 'BGD_A phân công CB_A vào lớp L (không phân công được → Blocked)', HOSO('A'), HOSO('B'), 'Chỉ A ghi danh lớp L; BGD_A cấp thẻ cho cả A và B'], '',
  ['Chờ qua giờ S; quét thẻ A (đối chứng)', 'Quét thẻ B', 'Tải lại phiếu'],
  [[1, 'A được điểm danh'], [2, 'Báo không điểm danh được'], [3, 'Có A Có mặt; không có B']]);
T('STT 19', 'Quét mã QR không phải thẻ học viên không điểm danh ai', 'P2', 'EG', 'Negative',
  THE_LOP, 'Mã QR chứa chuỗi «QA-AUTOTEST {ID} KHONGPHAITHE»',
  ['Chờ qua giờ S; mở quét thẻ, quét mã lạ', 'Quét thẻ thật (đối chứng)', 'Tải lại phiếu'],
  [[1, '[ASSUMPTION — quy tắc chung] Báo mã không hợp lệ, không lỗi máy chủ'], [3, 'Chỉ học viên có thẻ thật được Có mặt, đúng 1 dòng']]);

// ═════════ THÔN ĐĂNG KÝ HỘ — STT 78 ═════════
G('HVDKH', 'UC-05 Đăng ký hộ › [EP] Happy path (phần khác GD_02)');
T('STT 78, 77', 'Cán bộ thôn quét thẻ để đăng ký học hộ', 'P0', 'EP', 'Happy path',
  [THON, HOSO('HV', 'T_A'), 'Đã cấp thẻ cho học viên; có thiết bị quét', CONGBO('L')], '',
  ['Mở đăng ký học hộ, quét thẻ', 'Chọn lớp L, gửi', 'BGD_A mở danh sách đăng ký'],
  [[1, 'Tự điền đúng học viên'], [3, 'Đúng 1 yêu cầu của học viên, thôn T_A']]);

G('HVDKH', 'UC-05 Đăng ký hộ › [ST] Theo dõi kết quả');
T('STT 78', 'Cán bộ thôn theo dõi được kết quả duyệt, xếp lớp', 'P1', 'ST', 'State transition',
  [THON, HOSO('HV', 'T_A'), CONGBO('L')], '',
  ['THON_A đăng ký hộ, ghi trạng thái ban đầu', 'BGD_A duyệt / xếp lớp', 'THON_A tải lại danh sách đăng ký hộ'],
  [[1, 'Có trạng thái đăng ký (chép nguyên văn); nếu hệ xếp lớp ngay thì ghi nhận'], [3, 'THON_A thấy học viên đã được xếp vào lớp L']]);
T('STT 78; D-25; D-32 (Q-EL-61)', 'Cán bộ thôn thấy trạng thái danh sách chờ khi lớp đủ chỗ', 'P1', 'BVA', 'Boundary',
  [THON, HOSO('A', 'T_A'), HOSO('B', 'T_A'), `BGD_A tạo, công bố lớp ${ten('L')} «Số lượng học viên dự kiến» = 1 (là sĩ số tối đa)`], 'N = 1; đăng ký A rồi B',
  ['THON_A đăng ký hộ A (duyệt nếu có bước duyệt)', 'THON_A đăng ký hộ B', 'Mở danh sách đăng ký hộ'],
  [[2, 'B được đưa vào danh sách chờ ngay lúc đăng ký'], [3, 'A trong lớp; B hiển thị ở danh sách chờ']]);

G('HVDKH', 'UC-05 Đăng ký hộ › [DT] Phạm vi thôn');
T('STT 78', 'Cán bộ thôn không đăng ký hộ được người thôn khác', 'P0', 'DT', 'Permission',
  [THON, HOSO('A', 'T_A'), HOSO('B', 'T_B'), CONGBO('L')], 'Đối chứng: A',
  ['Đăng ký hộ A vào lớp L', 'Tìm / chọn B (và quét thẻ B nếu có) để đăng ký vào lớp L', 'BGD_A mở danh sách đăng ký'],
  [[1, 'Gửi được'], [2, 'Không chọn được B hoặc bị chặn'], [3, 'Chỉ có A']]);

// ═════════ THÔN NHẬP KHẢO SÁT — STT 79 ═════════
const DOT = `BGD_A tạo đợt khảo sát nhu cầu học tập ${ten('KS')} đang mở (STT 17; màn chưa có thì Blocked)`;
const DON_KS = `Sau case: xóa phiếu trả lời của case → đợt khảo sát ${ten('KS')} → hồ sơ; tìm lại theo chuỗi ${ten()} → 0 dòng; không xóa được thì ghi CLEANUP_FAILED`;
G('HVKS', 'UC-06 Nhập hộ khảo sát › [EP] Happy path');
T('STT 79', 'Cán bộ thôn nhập hộ ý kiến khảo sát cho người dân thôn mình', 'P0', 'EP', 'Happy path',
  [THON, HOSO('HV', 'T_A'), DOT], 'Một lựa chọn lĩnh vực có sẵn trong phiếu; ghi lại tên lĩnh vực',
  ['Mở đợt khảo sát, chọn nhập hộ, chọn học viên', 'Trả lời, gửi', 'Mở danh sách phiếu đã nhập'],
  [[2, 'Gửi được'], [3, 'Có đúng 1 phiếu của học viên với lĩnh vực đã chọn']], { clean: DON_KS });
T('STT 79', 'Kết quả tổng hợp của thôn tăng đúng sau khi nhập hộ', 'P1', 'EP', 'Business rule',
  [THON, HOSO('A', 'T_A'), HOSO('B', 'T_A'), DOT], 'A và B cùng chọn một lĩnh vực',
  ['Mở kết quả tổng hợp thôn T_A của đợt mới, ghi số', 'Nhập hộ cho A và B', 'Mở lại kết quả tổng hợp'],
  [[1, '0 ý kiến'], [3, 'Lĩnh vực đã chọn = 2 ý kiến']], { clean: DON_KS });
T('STT 79', 'Cán bộ thôn chỉ nhập hộ được người thuộc thôn mình', 'P1', 'DT', 'Permission',
  [THON, HOSO('A', 'T_A'), HOSO('B', 'T_B'), DOT], 'Đối chứng: A',
  ['Mở nhập hộ, tìm A', 'Tìm B'],
  [[1, 'Chọn được A'], [2, 'Không chọn được B']], { clean: DON_KS });
T('STT 79', 'Trung tâm thấy ý kiến nhập hộ trong tổng hợp theo thôn', 'P2', 'EP', 'Cross-module',
  [THON, HOSO('HV', 'T_A'), DOT], '',
  ['THON_A nhập hộ 1 phiếu', 'BGD_A mở kết quả đợt khảo sát theo thôn'],
  [[2, 'Thôn T_A có 1 ý kiến đúng lĩnh vực']], { clean: DON_KS });
T('STT 79; D-31', 'Nhập hộ lần thứ hai cho cùng người: không lỗi và tổng hợp khớp số phiếu đang lưu', 'P2', 'EG', 'Negative',
  [THON, HOSO('HV', 'T_A'), DOT], 'Lần 2 chọn lĩnh vực khác; đợt mới, chỉ có phiếu của case',
  ['Nhập hộ lần 1', 'Nhập hộ lần 2 cùng người, cùng đợt', 'Mở danh sách phiếu đã nhập, đếm phiếu của học viên và lĩnh vực từng phiếu', 'Mở tổng hợp'],
  [[2, 'Không lỗi máy chủ; ghi lại chặn, ghi đè hay thêm phiếu (không chấm)'], [4, 'Số ý kiến theo từng lĩnh vực khớp các phiếu hệ thống đang lưu ở bước 3']], { clean: DON_KS });

// ═════════ THÔN ĐIỂM DANH — STT 80 ═════════
const TH_LOP = [THON, LOPTHON('L'), HOSO('HV', 'T_A'), 'BGD_A ghi danh học viên vào lớp L'];
G('HVDDTH', 'UC-07 Thôn điểm danh › [EP] Happy path ba cách');
T('STT 80; D-19', 'Cán bộ thôn đánh dấu điểm danh trên danh sách', 'P0', 'EP', 'Happy path',
  TH_LOP, 'Trạng thái: Có mặt',
  ['Chờ qua giờ S; mở phiếu buổi, tick Có mặt, lưu', 'Tải lại phiếu'],
  [[2, 'Có mặt; ghi người thực hiện là THON_A và thời gian']]);
T('STT 80, 95', 'Cán bộ thôn hiển thị mã QR buổi để học viên tự quét', 'P0', 'EP', 'Happy path',
  [THON, LOPTHON('L'), DAN('DAN_A') + ', chọn thôn T_A nếu có ô thôn (không có thì ghi nhận)', 'BGD_A ghi danh DAN_A', 'Điện thoại có camera'], '',
  ['Chờ qua giờ S; THON_A mở và hiển thị mã QR buổi', 'DAN_A quét mã', 'THON_A tải lại phiếu'],
  [[1, 'Mã QR hiển thị'], [3, 'DAN_A Có mặt, có thời gian']]);
T('STT 80, 15', 'Cán bộ thôn quét thẻ học viên để điểm danh', 'P0', 'EP', 'Happy path',
  [...TH_LOP, 'Đã cấp thẻ; có thiết bị quét'], '',
  ['Chờ qua giờ S; chọn quét thẻ, quét', 'Tải lại phiếu'],
  [[2, 'Học viên Có mặt; người thực hiện THON_A']]);

G('HVDDTH', 'UC-07 Thôn điểm danh › [DT] Phạm vi điểm học');
T('STT 80, 103', 'Cán bộ thôn không điểm danh được lớp tại điểm học thôn khác', 'P0', 'DT', 'Permission',
  [THON, LOPTHON('A'), `BGD_A tạo lớp ${ten('B')} tại điểm học của T_B, giáo viên GV_B, không có học viên T_A, buổi hôm nay S–K`, HOSO('HVB', 'T_B'), 'BGD_A ghi danh HVB vào lớp B'], 'Đối chứng: lớp A',
  ['Chờ qua giờ S; THON_A mở phiếu lớp A', 'Tìm lớp B trong danh sách điểm danh và thử mở', 'GV_B mở phiếu lớp B'],
  [[1, 'Mở được'], [2, 'Không thấy hoặc không điểm danh được'], [3, 'HVB chưa được điểm danh']]);
T('D-17', 'Điểm danh do thôn thực hiện được tính lượt ở Trung tâm', 'P1', 'DT', 'Cross-module',
  [...TH_LOP, 'Lớp mới, số lượt L0 = 0'], '',
  ['Chờ qua giờ S; THON_A tick Có mặt, lưu', 'GV_A mở phiếu; BGD_A xem số lượt lớp (không xem được thì riêng vế đó Blocked, Q-EL-37)'],
  [[2, 'GV_A thấy Có mặt; số lượt của lớp = 1']]);
T('D-20', 'Cán bộ thôn không sửa được điểm danh sau khi lớp đã khóa mà bỏ trống lý do', 'P1', 'ST', 'State transition',
  [...TH_LOP, 'Sau giờ S: THON_A tick Có mặt; GV_A kết thúc lớp; BGD_A khóa lớp'], 'Đổi Có mặt → Vắng, lý do trống',
  ['THON_A mở phiếu, kiểm nhãn lý do có dấu *', 'THON_A thử đổi và lưu với lý do trống', 'GV_A tải lại phiếu'],
  [[1, 'Nhãn lý do có dấu *; thiếu * → Failed. Nếu THON_A không có nút sửa: ghi «chặn theo quyền», vế bắt buộc lý do (D-20) coi là Blocked'], [2, 'Báo lỗi tại trường lý do, giữ nguyên form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]. Nếu THON_A không có nút sửa: ghi «chặn theo quyền», vế bắt buộc lý do (D-20) coi là Blocked, không tính Passed cho vế này'], [3, 'Vẫn Có mặt']]);

// ═════════ DÂN - TÀI KHOẢN — STT 87 ═════════
const DON_TK = `Sau case: xóa tài khoản ${ten()}; không xóa được (D-31) thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED kèm số điện thoại thử`;
G('HVTK', 'UC-08 Tài khoản người dân › [EP] Happy path');
T('STT 87; D-11; D-22; D-33 (Q-EL-73)', 'Đăng ký, đăng xuất rồi đăng nhập lại bằng số điện thoại', 'P0', 'EP', 'Happy path',
  ['Portal Trung tâm, chưa đăng nhập', 'Môi trường test bypass OTP (D-11)'], `${SDT}; họ tên ${ten()}; không nhập email`,
  ['Đăng ký tài khoản, tự tích ô đồng ý xử lý dữ liệu cá nhân, hoàn tất bước mã xác thực theo bypass', 'Đăng xuất', 'Đăng nhập lại bằng cùng số điện thoại'],
  [[1, 'Đăng ký được mà không đòi thư điện tử; dùng được ngay'], [2, 'Về trạng thái chưa đăng nhập'], [3, 'Vào đúng tài khoản, hiển thị đúng họ tên']], { clean: DON_TK });
T('STT 87; D-33 (Q-EL-73)', 'Đăng ký trên trình duyệt điện thoại không cần cài ứng dụng', 'P1', 'EP', 'Positive',
  ['Điện thoại thật, trình duyệt mặc định'], `${SDT}; họ tên ${ten()}`,
  ['Mở portal Trung tâm', 'Đăng ký tài khoản theo Test Data, tự tích ô đồng ý'],
  [[2, 'Hoàn tất trên web, không bị yêu cầu cài ứng dụng; không có nút / ô bị che khuất khiến không thao tác được']], { clean: DON_TK });

G('HVTK', 'UC-08 Tài khoản người dân › [EG] Số điện thoại không hợp lệ');
T('STT 87', 'Không đăng ký được tài khoản thứ hai bằng số đã đăng ký', 'P0', 'EG', 'Negative',
  [DAN('DAN_A'), 'Đã đăng xuất'], `Đăng ký lại đúng số của DAN_A, họ tên ${ten('B')}`,
  ['Đăng ký theo Test Data, tự tích ô đồng ý', 'Đăng nhập bằng số đó'],
  [[1, '[ASSUMPTION] Bị chặn, báo số đã đăng ký'], [2, 'Vẫn là tài khoản DAN_A, họ tên không đổi']], { clean: DON_TK });
T('STT 87', 'Không đăng ký được khi bỏ trống số điện thoại', 'P2', 'EG', 'Validation',
  ['Portal Trung tâm, chưa đăng nhập'], 'Số điện thoại: trống; họ tên «QA-AUTOTEST {ID} <RUN_ID>»; các trường khác hợp lệ',
  ['Mở đăng ký, đọc dấu * của Số điện thoại; điền hợp lệ các trường khác, để trống Số điện thoại, tích đồng ý, gửi', `Đối chứng: nhập ${SDT}, gửi và hoàn tất bước mã xác thực`],
  [[1, 'Đọc dấu * lúc chạy: có * → bỏ [ASSUMPTION], báo lỗi tại trường Số điện thoại, giữ form, không lưu. Không hiện lỗi hoặc vẫn lưu → Failed. Chỉ câu chữ là [PENDING Q-EL-197]; không có * → giữ [ASSUMPTION — quy tắc chung] Không gửi được, có thông báo tại ô số điện thoại'], [2, 'Đăng ký được']], { clean: DON_TK });
T('STT 87', 'Không đăng ký được với số điện thoại chứa chữ', 'P2', 'EG', 'Validation',
  ['Portal Trung tâm, chưa đăng nhập'], 'Số điện thoại: «09ab123456»; họ tên «QA-AUTOTEST {ID} <RUN_ID>»',
  ['Mở đăng ký, nhập số theo Test Data, tích đồng ý, gửi', `Đối chứng: giữ họ tên, đổi thành ${SDT}, gửi và hoàn tất bước mã xác thực`],
  [[1, '[ASSUMPTION — quy tắc chung] Không gửi được hoặc ô không nhận chữ; không qua bước mã xác thực'], [2, 'Đăng ký được']], { clean: DON_TK });
T('STT 87', 'Đăng nhập bằng số chưa đăng ký không vào được', 'P1', 'EG', 'Negative',
  ['Portal Trung tâm, chưa đăng nhập'], SDT,
  ['Đăng nhập bằng số chưa đăng ký, qua bước mã xác thực nếu có'],
  [[1, 'Không vào được tài khoản của ai; có thông báo hoặc được dẫn sang đăng ký']], { clean: 'Sau case: nếu hệ tự tạo tài khoản cho số này thì ghi nhận và xóa; không xóa được ghi CLEANUP_FAILED' });
T('STT 87; D-13', 'Tài khoản người dân không vào được trang quản trị Trung tâm', 'P0', 'DT', 'Permission',
  [DAN('DAN_A'), 'Biết URL trang quản trị của Trung tâm'], '',
  ['Đăng nhập DAN_A', 'Mở URL trang quản trị', 'BGD_A mở cùng URL (đối chứng)'],
  [[2, 'Bị chặn; không thấy menu, dữ liệu cán bộ'], [3, 'Mở được trang quản trị']], { clean: DON_TK });

T('STT 87, 14; D-33 (Q-EL-67)', 'Tài khoản trùng CCCD và số điện thoại đã xác thực tự nối với hồ sơ có sẵn', 'P1', 'DT', 'Cross-module',
  [HOSO('A'), `BGD_A tạo và công bố lớp ${ten('L')} buổi D+1 08:00–10:00; ghi danh hồ sơ A`], `Tài khoản mới dùng đúng số điện thoại và CCCD của hồ sơ A, họ tên ${ten('A')}`,
  ['Đăng ký tài khoản theo Test Data, tự tích đồng ý, xác thực mã (bypass, D-11); nhập CCCD khi đăng ký hoặc ở hồ sơ cá nhân (không có chỗ nhập CCCD → Blocked)', 'Mở lịch học của tài khoản', 'CB_A tìm hồ sơ theo CCCD'],
  [[2, 'Thấy buổi của lớp L (đã tự nối, không cần cán bộ xác nhận)'], [3, 'Chỉ có 1 hồ sơ (A) mang CCCD đó']]);

// ═════════ DÂN - CHỮ LỚN — STT 88 ═════════
const DON_CL = `Sau case: tắt chế độ chữ lớn; xóa đăng ký, tài khoản, lớp mang tên ${ten()}; không xóa được ghi CLEANUP_FAILED`;
G('HVCL', 'UC-09 Chữ lớn › [EP] Happy path');
T('STT 88', 'Bật chế độ chữ lớn rồi đăng ký được một lớp', 'P1', 'EP', 'Happy path',
  [DAN('DAN_A'), CONGBO('L')], '',
  ['Đăng nhập DAN_A trên trình duyệt điện thoại, chụp màn hình danh sách lớp', 'Bật chế độ chữ lớn', 'Tìm lớp L, đăng ký'],
  [[2, 'Chữ và nút lớn hơn so với ảnh bước 1'], [3, 'Đăng ký được; chữ, nút không chồng nhau hay mất khỏi màn hình']], { clean: DON_CL });
T('STT 88', 'Tắt chế độ chữ lớn trở về giao diện thường', 'P2', 'ST', 'State transition',
  ['Portal Trung tâm'], '',
  ['Bật chế độ chữ lớn', 'Tắt chế độ chữ lớn'],
  [[2, 'Cỡ chữ, bố cục trở về như trước khi bật']], { clean: false });
T('STT 88', 'Chế độ chữ lớn giữ nguyên khi chuyển trang và tải lại', 'P2', 'ST', 'State transition',
  ['Portal Trung tâm'], '',
  ['Bật chế độ chữ lớn', 'Chuyển sang trang khác rồi tải lại'],
  [[2, '[ASSUMPTION] Vẫn ở chế độ chữ lớn']], { clean: 'Sau case: tắt chế độ chữ lớn' });
T('STT 88', 'Chữ lớn trên màn hẹp 360 px không phải cuộn ngang để thao tác', 'P2', 'EG', 'Boundary',
  ['Trình duyệt đặt khung 360 × 640 hoặc điện thoại tương đương'], '',
  ['Bật chế độ chữ lớn', 'Mở lần lượt: đăng ký tài khoản, danh sách lớp, chi tiết lớp'],
  [[2, '[ASSUMPTION — quy tắc chung] Các ô, nút chính nhìn thấy và bấm được, không cần cuộn ngang']], { clean: 'Sau case: tắt chế độ chữ lớn' });

// ═════════ DÂN - DỮ LIỆU CÁ NHÂN — STT 89 ═════════
const DON_DL = `Sau case: xóa yêu cầu và tài khoản mang tên ${ten()}; không xóa được ghi CLEANUP_FAILED`;
G('HVDL', 'UC-10 Dữ liệu cá nhân › [EP] Happy path');
T('STT 89; D-33 (Q-EL-73)', 'Đồng ý xử lý dữ liệu cá nhân khi đăng ký tài khoản', 'P0', 'EP', 'Happy path',
  ['Portal Trung tâm, chưa đăng nhập'], `${SDT}; họ tên ${ten()}`,
  ['Mở đăng ký, đọc nội dung đồng ý, xem trạng thái ô đồng ý', 'Tự tích đồng ý, hoàn tất đăng ký'],
  [[1, 'Có nội dung và ô xác nhận đồng ý; ô không được tích sẵn'], [2, 'Đăng ký được']], { clean: DON_DL });
T('STT 89', 'Gửi yêu cầu chỉnh sửa thông tin và theo dõi được', 'P1', 'ST', 'Happy path',
  [DAN('DAN_A')], 'Yêu cầu chỉnh sửa: «QA-AUTOTEST {ID} <RUN_ID> sửa họ tên»',
  ['DAN_A mở yêu cầu dữ liệu cá nhân, chọn chỉnh sửa, gửi', 'Mở danh sách yêu cầu của mình'],
  [[2, 'Có đúng 1 yêu cầu, đúng loại, có trạng thái xử lý (chép nguyên văn)']], { clean: DON_DL });
for (const loai of ['xem', 'xóa']) {
  T('STT 89; D-33 (Q-EL-74)', `Gửi yêu cầu ${loai} thông tin cá nhân`, 'P1', 'EP', 'Positive',
    [DAN('DAN_A')], `Loại yêu cầu: ${loai}`,
    [`DAN_A gửi yêu cầu ${loai} thông tin`, 'Mở danh sách yêu cầu', 'Đăng xuất, đăng nhập lại'],
    [[2, 'Có đúng 1 yêu cầu loại đã chọn, có trạng thái'], [3, loai === 'xóa' ? 'Vẫn đăng nhập được khi yêu cầu chưa được Ban giám đốc duyệt, thực hiện; yêu cầu vẫn còn' : 'Yêu cầu vẫn còn']], { clean: DON_DL });
}
T('STT 89, 18', 'Người dân thấy kết quả sau khi Trung tâm xử lý yêu cầu', 'P1', 'ST', 'Cross-module',
  [DAN('DAN_A'), 'Có màn xử lý yêu cầu của BGD_A (STT 18); không có thì Blocked'], '',
  ['DAN_A gửi yêu cầu chỉnh sửa, ghi trạng thái ban đầu', 'BGD_A xử lý yêu cầu, nhập phản hồi', 'DAN_A mở lại danh sách yêu cầu'],
  [[1, 'Yêu cầu có trạng thái (chép nguyên văn)'], [3, 'Trạng thái khác trạng thái ghi ở bước 1, thấy phản hồi của Trung tâm']], { clean: DON_DL });
T('STT 89; D-33 (Q-EL-73)', 'Không đồng ý xử lý dữ liệu thì không tạo được tài khoản', 'P1', 'EG', 'Negative',
  ['Portal Trung tâm, chưa đăng nhập'], `${SDT}; không tích đồng ý`,
  ['Mở form đăng ký, kiểm ô đồng ý xử lý dữ liệu có dấu *', 'Đăng ký, nhập đủ, không tích đồng ý, gửi', 'Đăng nhập bằng số vừa dùng', 'Đối chứng: đăng ký lại cùng số, tự tích đồng ý, gửi'],
  [[1, 'Ô đồng ý có dấu * (D-33 Q-EL-73); thiếu * → Failed'], [2, 'Báo lỗi tại ô đồng ý, giữ nguyên form, không lưu; không tạo tài khoản. Không hiện lỗi hoặc vẫn tạo → Failed. Chỉ câu chữ thông báo là [PENDING Q-EL-197]'], [3, 'Không vào được tài khoản nào'], [4, 'Đăng ký được']], { clean: DON_DL });
T('STT 89', 'Người dân không thấy yêu cầu dữ liệu của người khác', 'P0', 'DT', 'Permission',
  [DAN('DAN_A'), DAN('DAN_B')], 'Nội dung yêu cầu mang tên case',
  ['DAN_A gửi yêu cầu chỉnh sửa, kiểm thấy trong danh sách của mình', 'DAN_B mở danh sách yêu cầu'],
  [[1, 'DAN_A thấy'], [2, 'DAN_B không thấy yêu cầu của DAN_A']], { clean: DON_DL });
T('STT 89', 'Người dân không mở được yêu cầu của người khác bằng địa chỉ trực tiếp', 'P0', 'EG', 'Permission',
  ['Chỉ chạy khi gọi tên lane security', DAN('DAN_A'), DAN('DAN_B'), 'Màn chi tiết yêu cầu có địa chỉ riêng'], '',
  ['DAN_A gửi yêu cầu, mở chi tiết, chép URL, dán lại trong phiên của mình', 'DAN_B đăng nhập, dán URL'],
  [[1, 'DAN_A mở được (đối chứng URL đúng)'], [2, 'Bị chặn hoặc không tìm thấy; không lộ họ tên, số điện thoại của DAN_A']], { clean: DON_DL });

// ═════════ DÂN - ĐĂNG KÝ LỚP — STT 93 (phần chưa phủ ở GD_01, 07, 10, 12) ═════════
G('HVDK', 'UC-11 Dân đăng ký lớp › [EP] Happy path qua mã QR');
const QRNVH = 'Có mã QR đăng ký lớp dán / in cho nhà văn hóa T_A (ghi lại cách tạo, in; không tạo được thì Blocked)';
T('STT 93; D-31', 'Người dân quét mã QR tại nhà văn hóa để đăng ký lớp', 'P0', 'EP', 'Happy path',
  [DAN('DAN_A') + ', đang đăng nhập trên điện thoại', CONGBO('L'), QRNVH], '',
  ['DAN_A quét mã QR bằng điện thoại, ghi lại màn mà mã mở ra', 'Trên màn đó, chọn lớp L, đăng ký', 'BGD_A mở danh sách đăng ký'],
  [[1, 'Mở được một màn của đúng Trung tâm dùng để đăng ký lớp; không trắng trang / lỗi'], [3, 'Đúng 1 yêu cầu của DAN_A']]);
T('STT 93; D-31', 'Quét mã QR khi chưa đăng nhập thì đăng nhập xong mới đăng ký được', 'P1', 'ST', 'State transition',
  [DAN('DAN_A') + ', sau đó đăng xuất', CONGBO('L'), QRNVH], '',
  ['Quét mã QR khi chưa đăng nhập, ghi lại màn mở ra, thử đăng ký lớp L', 'BGD_A mở danh sách đăng ký của lớp L', 'Trên điện thoại, đăng nhập DAN_A', 'Đăng ký lớp L', 'BGD_A tải lại danh sách đăng ký'],
  [[1, 'Được yêu cầu đăng nhập / đăng ký tài khoản'], [2, 'Chưa có yêu cầu nào'], [5, 'Đúng 1 yêu cầu của DAN_A']]);

G('HVDK', 'UC-11 Dân đăng ký lớp › [ST] Theo dõi và hủy');
T('STT 93; D-25; D-32 (Q-EL-61)', 'Người dân thấy trạng thái danh sách chờ khi lớp đủ chỗ', 'P1', 'BVA', 'Boundary',
  [`BGD_A tạo, công bố lớp ${ten('L')} «Số lượng học viên dự kiến» = 1 (là sĩ số tối đa)`, DAN('DAN_A'), DAN('DAN_B')], 'N = 1',
  ['DAN_A đăng ký (duyệt nếu có bước duyệt)', 'DAN_B đăng ký', 'DAN_B mở trạng thái đăng ký'],
  [[2, 'DAN_B được đưa vào danh sách chờ ngay lúc đăng ký'], [3, 'DAN_B thấy mình ở danh sách chờ']]);
T('STT 93; D-32 (Q-EL-61)', 'Người trong danh sách chờ hủy đăng ký', 'P2', 'ST', 'State transition',
  [`BGD_A tạo, công bố lớp ${ten('L')} buổi D+1 08:00–10:00, «Số lượng học viên dự kiến» = 1`, DAN('DAN_A'), DAN('DAN_B'), 'DAN_A đã vào lớp, DAN_B ở danh sách chờ'], '',
  ['DAN_B hủy đăng ký', 'BGD_A mở danh sách lớp và danh sách chờ'],
  [[2, 'DAN_B không còn ở danh sách chờ; DAN_A vẫn trong lớp']]);
T('STT 93; D-33 (Q-EL-77)', 'Không hủy đăng ký được sau giờ bắt đầu buổi đầu tiên', 'P1', 'ST', 'State transition',
  [DAN('DAN_A'), DAN('DAN_B'), LOP('L'), 'BGD_A ghi danh DAN_A, DAN_B'], '',
  ['Trước giờ S: DAN_B hủy đăng ký lớp L (đối chứng)', 'Chờ qua giờ S; GV_A điểm danh DAN_A Có mặt', 'DAN_A mở đăng ký lớp L, tìm thao tác hủy; nếu có thì bấm hủy', 'BGD_A mở danh sách lớp, phiếu điểm danh và số lượt'],
  [[1, 'Hủy được, DAN_B không còn trong lớp'], [3, 'Không có thao tác hủy hoặc bị chặn'], [4, 'DAN_A vẫn trong lớp, Có mặt; số lượt = 1 (không xem được thì riêng vế đó Blocked, Q-EL-37)']]);
T('D-24', 'Người dân không đăng ký được lớp chưa công bố', 'P1', 'EG', 'Negative',
  [DAN('DAN_A'), CONGBO('A'), LOP('B') + ', không công bố'], 'Đối chứng: lớp A',
  ['DAN_A tìm lớp theo tiền tố của case', 'Đăng ký lớp A'],
  [[1, 'Thấy lớp A; không thấy lớp B'], [2, 'Gửi đăng ký được']]);

// ═════════ DÂN - LỊCH HỌC — STT 94 (đổi giờ đã phủ ở LIC_02) ═════════
G('HVLH', 'UC-12 Dân xem lịch › [EP] Happy path');
T('STT 94', 'Người dân xem lịch các lớp đã đăng ký', 'P0', 'EP', 'Happy path',
  [DAN('DAN_A'), CONGBO('A'), `BGD_A tạo, công bố lớp ${ten('B')} buổi D+2 14:00–16:00`, 'DAN_A đăng ký cả hai lớp; BGD_A duyệt / xếp lớp nếu có bước duyệt'], '',
  ['DAN_A mở lịch học', 'Mở buổi của lớp A'],
  [[1, 'Có buổi A (D+1 08:00–10:00) và B (D+2 14:00–16:00)'], [2, 'Đúng tên lớp A, ngày D+1, 08:00–10:00, điểm học đã ghi khi tạo lớp']]);
T('STT 94', 'Lịch không hiện lớp của người khác hoặc lớp chưa đăng ký', 'P0', 'DT', 'Permission',
  [DAN('DAN_A'), DAN('DAN_B'), CONGBO('A'), CONGBO('B').replace('08:00–10:00', '14:00–16:00'), 'DAN_A vào lớp A; DAN_B vào lớp B'], '',
  ['DAN_A mở lịch', 'DAN_B mở lịch'],
  [[1, 'Có A, không có B'], [2, 'Có B, không có A']]);
T('STT 94; D-33 (Q-EL-77)', 'Lịch bỏ lớp sau khi người dân hủy đăng ký', 'P1', 'ST', 'State transition',
  [DAN('DAN_A'), CONGBO('A'), 'DAN_A đã vào lớp A và thấy buổi trên lịch'], '',
  ['Trước giờ bắt đầu buổi đầu tiên, DAN_A hủy đăng ký', 'Mở lại lịch'],
  [[1, 'Có thao tác hủy và hủy được (không có thao tác hủy → Failed)'], [2, 'Không còn buổi của lớp A']]);
T('STT 94; D-31; D-32 (Q-EL-61)', 'Ghi nhận giờ nhận thông báo nhắc trước buổi học', 'P1', 'EP', 'Happy path',
  [DAN('DAN_A'), DAN('DAN_B'), `BGD_A tạo, công bố lớp ${ten('A')} buổi D+1 08:00–10:00, «Số lượng học viên dự kiến» = 1; DAN_A đã vào lớp, DAN_B ở danh sách chờ`], 'Thời điểm nhắc: số đo, không chấm',
  ['DAN_A mở thông báo ngay sau khi vào lớp, ghi số thông báo đang có', 'DAN_A mở lại thông báo lúc 17:00 ngày D, 07:00 và 08:00 ngày D+1, ghi giờ nhận của thông báo nhắc', 'DAN_B mở thông báo cùng các mốc'],
  [[2, 'Có thông báo nhắc thì đúng lớp, giờ học; ghi giờ nhận (không chấm thời điểm). Chưa thấy thì ghi các mốc đã kiểm, không chấm Failed'], [3, 'Ghi lại người trong danh sách chờ có nhận nhắc hay không (không chấm)']]);
T('STT 94', 'Người chưa đăng ký lớp nào thấy lịch trống', 'P3', 'EG', 'Positive',
  [DAN('DAN_A')], '',
  ['DAN_A mở lịch học'],
  [[1, 'Không có buổi nào; không trắng trang / báo lỗi']]);

// ═════════ DÂN - ĐIỂM DANH QR — STT 95 (phần chưa phủ ở DD_03, 15, 16) ═════════
G('HVQR', 'UC-13 Dân điểm danh QR › [EP] Happy path lớp kết hợp');
T('STT 95', 'Người dân quét QR điểm danh lớp kết hợp tại nhà văn hóa', 'P0', 'EP', 'Happy path',
  [DAN('DAN_A') + ', thuộc T_A', LOPTHON('L', 'Kết hợp'), 'BGD_A ghi danh DAN_A', 'Điện thoại có camera'], '',
  ['Chờ qua giờ S; THON_A hiển thị mã QR buổi tại nhà văn hóa', 'DAN_A quét mã', 'GV_A mở phiếu'],
  [[2, 'Báo đã điểm danh đúng lớp, buổi'], [3, 'DAN_A Có mặt, có thời gian']]);

G('HVQR', 'UC-13 Dân điểm danh QR › [ST] Sai đối tượng và thời điểm');
T('STT 95', 'Quét QR khi chưa đăng nhập thì chưa ghi điểm danh', 'P1', 'ST', 'Negative',
  [DAN('DAN_A') + ', sau đó đăng xuất', LOP('L'), 'BGD_A ghi danh DAN_A'], '',
  ['Chờ qua giờ S; GV_A hiển thị QR; DAN_A quét khi chưa đăng nhập', 'GV_A tải lại phiếu', 'DAN_A đăng nhập, quét lại (đối chứng)'],
  [[1, 'Được yêu cầu đăng nhập'], [2, 'DAN_A chưa được điểm danh'], [3, 'Điểm danh được']]);
T('STT 95; D-25; D-32 (Q-EL-61)', 'Người trong danh sách chờ quét QR không được điểm danh', 'P1', 'DT', 'Negative',
  [DAN('DAN_A'), DAN('DAN_B'), LOP('L') + ', «Số lượng học viên dự kiến» = 1', 'DAN_A trong lớp, DAN_B ở danh sách chờ'], '',
  ['Chờ qua giờ S; GV_A hiển thị QR; DAN_A quét (đối chứng)', 'DAN_B quét', 'GV_A mở phiếu'],
  [[1, 'DAN_A điểm danh được'], [2, 'Báo không điểm danh được'], [3, 'Không có DAN_B Có mặt']]);
T('STT 95', 'Quét QR chỉ ghi điểm danh đúng buổi của mã', 'P1', 'DT', 'Business rule',
  [DAN('DAN_A'), `BGD_A tạo lớp ${ten('L')} 2 buổi hôm nay không trùng giờ: B1 = hiện tại + 5 đến + 20 phút, B2 = + 25 đến + 40 phút; giáo viên GV_A`, 'BGD_A ghi danh DAN_A'], '',
  ['Sau giờ bắt đầu B1: GV_A hiển thị QR của B1; DAN_A quét', 'GV_A mở phiếu B1 và B2'],
  [[2, 'B1: Có mặt; B2: chưa điểm danh']]);
T('STT 95, 23; D-31', 'Quét mã QR ngoài giờ học không được ghi điểm danh mà thiếu dấu «Cần kiểm tra»', 'P1', 'ST', 'Boundary',
  [DAN('DAN_A'), DAN('DAN_B'), `BGD_A tạo lớp ${ten('L')} 1 buổi: bắt đầu = hiện tại + 5 phút, kết thúc = + 15 phút; giáo viên GV_A`, 'BGD_A ghi danh DAN_A, DAN_B'], 'Ảnh chụp mã QR khi buổi đang diễn ra',
  ['Sau giờ bắt đầu: GV_A hiển thị QR, chụp lại ảnh mã; DAN_B quét (trong giờ)', 'Chờ qua giờ kết thúc; DAN_A quét ảnh mã, ghi giờ quét', 'GV_A mở phiếu'],
  [[1, 'DAN_B điểm danh được'], [3, 'DAN_B Có mặt, không có dấu «Cần kiểm tra». DAN_A: không được ghi điểm danh, hoặc được ghi kèm dấu «Cần kiểm tra»; được ghi mà không có dấu là Failed. Thời hạn mã: ghi nhận']]);

// ═════════ BỔ SUNG THEO D-32…D-35 ═════════
G('HVHS', 'UC-01 Hồ sơ học viên › [EG] Trường bắt buộc và quyền');
T('STT 14; D-33 (Q-EL-11)', 'Hồ sơ đã có nhưng thiếu CCCD, từ 14 tuổi chỉ cảnh báo bổ sung', 'P2', 'DT', 'Business rule',
  [BGD, `BGD_A tạo hồ sơ ${ten()} năm sinh = năm hiện tại − 13, CCCD để trống (chưa bắt buộc)`], 'Đổi năm sinh thành 1990, CCCD vẫn trống',
  ['Mở hồ sơ, đổi năm sinh theo Test Data, lưu', 'Tải lại, mở hồ sơ'],
  [[1, 'Có cảnh báo bổ sung CCCD, không chặn lưu'], [2, 'Năm sinh 1990, CCCD vẫn trống']]);
T('STT 14; D-33 (Q-EL-73)', 'Cán bộ tạo hồ sơ hộ thiếu phiếu đồng ý thì cảnh báo, không chặn', 'P1', 'DT', 'Business rule',
  [CB], `Họ tên ${ten()}; năm sinh 1990; giới tính Nữ; thôn T_A; ${SDT}; ${CCCD}; không ghi nhận phiếu giấy đồng ý`,
  ['Mở form thêm hồ sơ, kiểm chỗ ghi nhận phiếu giấy đồng ý không có dấu *', 'Thêm hồ sơ theo Test Data, không đánh dấu phiếu giấy đồng ý, lưu', 'Tìm theo họ tên'],
  [[1, 'Ở trạng thái không bắt buộc, phiếu đồng ý không có dấu *; có * → Failed'], [2, 'Có chỗ ghi nhận phiếu đồng ý; khi thiếu có cảnh báo nhưng không chặn lưu'], [3, '1 hồ sơ']]);
G('HVHS', 'UC-01 Hồ sơ học viên › [ST] Gộp hồ sơ trùng');
T('STT 14; D-02; D-29; D-33 (Q-EL-68)', 'Gộp hai hồ sơ cùng học một lớp chỉ còn 1 lượt, thẻ hồ sơ bỏ hết hiệu lực', 'P0', 'ST', 'Business rule',
  [BGD, HOSO('A'), `CB_A tạo hồ sơ B ${ten('B')} cùng CCCD, khác số điện thoại`, LOP('L'), 'Ghi danh cả A và B vào lớp L (bị chặn → Blocked); BGD_A cấp thẻ cho B; sau giờ S, GV_A điểm danh A, B Có mặt', QUET], 'Gộp B vào A',
  ['Ghi số lượt của lớp L', 'Gộp hồ sơ, giữ A', 'Mở danh sách lớp, phiếu điểm danh, số lượt của lớp L', 'Quét kiểm mã thẻ của B'],
  [[1, 'Ghi nhận số trước khi gộp (không xem được thì vế số lượt Blocked, Q-EL-37)'], [3, 'Lớp chỉ còn 1 dòng học viên A, Có mặt; số lượt = 1'], [4, 'Thẻ của B bị từ chối, không tự điền học viên nào']]);

G('HVHST', 'UC-02 Thôn quản lý hồ sơ › [DT] Phạm vi thôn và hồ sơ trùng');
T('STT 14, 76; D-23; D-33 (Q-EL-11)', 'CCCD đầy đủ chỉ Ban giám đốc và cán bộ quản lý hồ sơ xem, người khác thấy dạng che', 'P0', 'DT', 'Permission',
  [HOSO('B', 'T_B'), THON], 'Hồ sơ B thuộc thôn T_B (THON_A không quản lý)',
  ['THON_A mở hồ sơ B, xem CCCD (cả danh sách và chi tiết)', 'BGD_A mở hồ sơ B', 'CB_A mở hồ sơ B'],
  [[1, 'CCCD chỉ hiện dạng che, không thấy đủ 12 chữ số'], [2, 'Thấy đủ 12 chữ số đúng như đã nhập'], [3, 'Thấy đủ 12 chữ số (CB_A được giao quản lý hồ sơ; TK chưa được giao thì vế này Blocked)']]);

G('HVDDT', 'UC-04 Điểm danh quét thẻ › [DT] Phân công');
T('STT 19; D-33 (Q-EL-12, Q-EL-45)', 'Cán bộ không được phân công thì không điểm danh được lớp', 'P1', 'DT', 'Permission',
  [CB, LOP('L') + ', không phân công CB_A', HOSO(), 'BGD_A ghi danh học viên vào lớp L'], 'Đối chứng: GV_A',
  ['Chờ qua giờ S; CB_A tìm lớp L trong điểm danh, thử điểm danh học viên', 'GV_A mở phiếu', 'GV_A điểm danh học viên Có mặt (đối chứng)'],
  [[1, 'Không thấy lớp hoặc không điểm danh được'], [2, 'Học viên chưa được điểm danh'], [3, 'Điểm danh được']]);

G('HVDDTH', 'UC-07 Thôn điểm danh › [DT] Phạm vi điểm học');
T('STT 80; D-18; D-23; D-33 (Q-EL-100)', 'Cán bộ thôn điểm danh học viên thôn khác đang học tại điểm mình, lượt về thôn học viên', 'P1', 'DT', 'Cross-module',
  [THON, LOPTHON('L'), HOSO('B', 'T_B'), 'BGD_A ghi danh B vào lớp L', 'Không có người khác điểm danh trên đơn vị trong lúc chạy'], '',
  ['BGD_A ghi số lượt đã đạt của thôn T_A và T_B', 'Chờ qua giờ S; THON_A tick B Có mặt, lưu', 'THON_A mở hồ sơ B, tìm thao tác sửa', 'BGD_A xem lại số lượt theo thôn'],
  [[2, 'Điểm danh được'], [3, 'Không sửa được hồ sơ B'], [4, 'Thôn T_B tăng 1; thôn T_A không đổi (không xem được số theo thôn thì Blocked, Q-EL-37)']]);

G('HVTK', 'UC-08 Tài khoản người dân › [EG] Số điện thoại không hợp lệ');
T('STT 87, 14; D-33 (Q-EL-67)', 'Trùng CCCD nhưng khác số điện thoại thì chờ cán bộ Trung tâm xác nhận mới nối', 'P0', 'DT', 'Permission',
  [HOSO('A'), `BGD_A tạo và công bố lớp ${ten('L')} buổi D+1 08:00–10:00; ghi danh hồ sơ A`], `Tài khoản mới: CCCD của hồ sơ A, số điện thoại giả khác, họ tên ${ten('A')}`,
  ['Đăng ký tài khoản theo Test Data, tự tích đồng ý, nhập CCCD khi đăng ký hoặc ở hồ sơ cá nhân (không có chỗ nhập CCCD → Blocked)', 'Mở lịch học của tài khoản', 'CB_A mở yêu cầu chờ xác nhận, xác nhận nối', 'Tài khoản mở lại lịch học', 'CB_A tìm hồ sơ theo CCCD'],
  [[2, 'Chưa thấy lớp của hồ sơ A'], [3, 'Có yêu cầu chờ xác nhận, xác nhận được'], [4, 'Thấy buổi của lớp L'], [5, 'Chỉ có 1 hồ sơ mang CCCD đó']]);

G('HVDK', 'UC-11 Dân đăng ký lớp › [ST] Theo dõi và hủy');
T('STT 93, 16; D-32 (Q-EL-61); D-33 (Q-EL-77); D-35 (Q-EL-65)', 'Có người hủy đăng ký thì người đầu danh sách chờ được đẩy vào lớp và được báo', 'P0', 'ST', 'State transition',
  [`BGD_A tạo, công bố lớp ${ten('L')} buổi D+1 08:00–10:00, «Số lượng học viên dự kiến» = 1`, DAN('DAN_A'), DAN('DAN_B'), DAN('DAN_C'), 'Đăng ký lần lượt DAN_A, DAN_B, DAN_C: A vào lớp, B và C vào danh sách chờ'], '',
  ['DAN_A hủy đăng ký', 'BGD_A mở danh sách lớp và danh sách chờ', 'DAN_B mở thông báo và trạng thái đăng ký'],
  [[2, 'DAN_B trong lớp; DAN_C vẫn ở danh sách chờ; DAN_A không còn trong lớp'], [3, 'DAN_B được thông báo đã vào lớp L; trạng thái đã vào lớp']]);
T('STT 93, 36; D-24; D-35 (Q-EL-108)', 'Danh sách lớp để đăng ký không còn lớp đã kết thúc', 'P1', 'ST', 'State transition',
  [DAN('DAN_A'), CONGBO('A'), LOP('B') + ', công bố'], 'Đối chứng: lớp A',
  ['DAN_A xem danh sách lớp để đăng ký, thấy lớp A và B', 'Chờ qua giờ S; GV_A kết thúc lớp B', 'DAN_A tải lại danh sách lớp để đăng ký', 'Mở danh sách khóa học đã triển khai trong năm trên trang công khai (không có màn thì riêng vế này Blocked)'],
  [[1, 'Thấy cả A và B'], [3, 'Có lớp A, không có lớp B'], [4, 'Khóa học của lớp B vẫn hiện']]);
