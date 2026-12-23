// Đợt 3 — STT 38, 39, 40, 41, 51, 52, 53, 105. Blueprint: ../blueprint_w3_20261223.md · Câu hỏi: ../questions_w3_20261223.md
// Nguồn ngưỡng: docs/legal_refs/TT-42-2026-TT-BGDDT.pdf Điều 5.8 (trang 7–9) · danh mục STT 105.

export const CASES = [];
export const SHEETS = {
  CSSL: 'CS Số liệu gốc',
  CSKQ: 'CS Kết quả 6 chỉ số',
  CSCB: 'CS Cảnh báo chỉ số',
  CSTL: 'CS Lớp trực tuyến, kết hợp',
  CSCH: 'CS Nhóm xã và ngưỡng',
};

let group = '';
const G = (g) => { group = g; };
const seq = {};
const ten = (id, x = '') => `«QA-AUTOTEST ${id} <RUN_ID>${x ? ' ' + x : ''}»`;

// d: { ref, name, pri, tech, cov, pre[], data, steps[], exp[[n, text]], after? }
function T(prefix, d) {
  seq[prefix] = (seq[prefix] || 0) + 1;
  const id = `${prefix}_${String(seq[prefix]).padStart(2, '0')}`;
  const fill = (s) => s.replaceAll('{ID}', id);
  const steps = d.after ? [...d.steps, `Sau case (chạy dù đạt hay không): ${d.after}`] : d.steps;
  CASES.push({
    group,
    id,
    ref: d.ref,
    caseName: d.name,
    priority: d.pri,
    technique: d.tech,
    coverage: d.cov,
    prerequisites: d.pre.map((p) => `- ${fill(p)}`).join('\n'),
    testData: fill(d.data),
    steps: steps.map((s, i) => `${i + 1}. ${fill(s)}`).join('\n'),
    expectedResult: d.exp.map(([n, t]) => `${n}. ${fill(t)}`).join('\n'),
  });
}

const BGD = 'Đăng nhập BGD_A trên domain Trung tâm';
const XA = 'Đăng nhập XA_A (cán bộ UBND xã) trên domain Trung tâm (D-13)';
const LD = 'Đăng nhập LDXA_A (lãnh đạo xã) trên domain Trung tâm (D-13)';
const QT = 'Đăng nhập QTHT_A (quản trị hệ thống)';
const NAM = 't = năm học hiện hành 2026–2027 (01/09/2026–31/08/2027); t−1 = 2025–2026 (01/09/2025–31/08/2026) (D-33)';
const CT = `chương trình ${ten('{ID}')}`;
const DUNG_CT = `BGD_A đã tạo ${CT}`;
const NAMTRONG = `Năm học t−2 kết thúc trước mốc bắt đầu dùng hệ thống của đơn vị (quản trị cấu hình theo đơn vị; D-03, D-33) và chưa được xác nhận; đã xác nhận thì lùi sang năm gần nhất chưa xác nhận, ghi năm đã dùng; không chọn được → Blocked`;
const DON_SL = `LDXA_A hoặc người nhập xóa/trả về giá trị gốc các số liệu case đã nhập, rồi xóa ${CT}; đọc lại không còn dòng của ${ten('{ID}')}; không xóa được (D-31) → giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED kèm năm, giá trị`;
const DON_CS3 = `trả lượt năm t−1 và dân số về đúng giá trị gốc đã chép (gốc trống thì xóa), xóa dòng lượt của ${CT} và chương trình đó; xóa lớp ${ten('{ID}', 'LOP')} và học viên case tạo; trả nhóm xã của XA_A về nhóm gốc nếu đã đổi; đọc lại khớp; không trả được (D-31) → giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED kèm giá trị gốc`;

// Dựng chỉ số 3: D = lượt(t) − lượt(t−1); DS = dân số 15–60 của năm 2027 (năm kết thúc năm học t — D-35)
const PRE_CS3 = (nhom, min) => [
  NAM,
  `Xã của XA_A thuộc nhóm ${nhom} (khác → QTHT_A gán, ghi nhóm gốc để trả lại)`,
  `Năm học t có ít nhất ${min} lượt của xã (L); thiếu → BGD_A tạo lớp ${ten('{ID}', 'LOP')} buổi bắt đầu hiện tại + 10 phút, ghi danh ${min} học viên mới 15–60 tuổi của xã, sau giờ bắt đầu GV_A điểm danh Có mặt; lớp có ngày kết thúc trong năm học t (D-17, D-18, D-33)`,
  'Lượt năm t−1 đã có ở các chương trình khác (T0) không lớn hơn L trừ mức tăng cần dựng; lớn hơn → Blocked',
  'Năm t−1 không có lượt do hệ thống sinh (D-03); dân số năm 2027 và lượt t−1 chưa xác nhận. Không đạt điều kiện → Blocked',
  DUNG_CT,
  'Chạy tuần tự, không chạy song song với case khác đang sửa số liệu cùng xã',
];
const BUOC_CS3 = (d, ds) => [
  'Đăng nhập XA_A, mở màn số liệu gốc và chỉ số 3; chép lượt năm t (L), lượt t−1 (T0), dân số năm 2027, nhóm xã (giá trị gốc)',
  `Nhập lượt năm t−1 cho ${CT} = (L − ${d}) − T0, để tổng lượt t−1 = L − ${d}; lưu`,
  `Nhập dân số 15–60 của năm 2027 (năm kết thúc năm học t, D-35) = ${ds}; đã có giá trị thì sửa dòng đang có, không thêm dòng (D-32); lưu`,
  'Mở lại màn kết quả chỉ số, kiểm L không đổi (đổi → dựng lại), xem chỉ số 3',
];

/* ═════════════ SỐ LIỆU GỐC (STT 38, 51) ═════════════ */
G('UC-01 Số liệu gốc › [EP] Happy path');
T('CSSL', { ref: 'STT 38; D-21', name: 'Ban giám đốc nhập lượt lịch sử theo chương trình kèm minh chứng', pri: 'P0', tech: 'EP', cov: 'Happy path',
  pre: [BGD, DUNG_CT, NAM, NAMTRONG, 'Có file PDF mẫu không chứa dữ liệu cá nhân'],
  data: `Năm học t−2; ${CT}; số lượt 37; minh chứng: 1 file PDF mẫu`,
  steps: ['Mở màn nhập số liệu lượt các năm trước', 'Chọn năm học t−2, chương trình, nhập 37, đính kèm file', 'Lưu', 'Tải lại trang, mở lại dòng vừa nhập'],
  exp: [[3, 'Lưu được, có 1 dòng cho năm t−2 và chương trình đã chọn'], [4, 'Số lượt 37 và file minh chứng còn nguyên, mở được file']], after: DON_SL });
T('CSSL', { ref: 'STT 38; D-21', name: 'Ban giám đốc nhập dân số 15–60 của một năm', pri: 'P0', tech: 'EP', cov: 'Happy path',
  pre: [BGD, 'Chọn một năm trong quá khứ chưa có dân số (năm hiện hành − 4); đã có số → Blocked'],
  data: 'Năm hiện hành − 4; dân số 15–60: 5200',
  steps: ['Mở màn nhập dân số 15–60', 'Chọn năm, nhập 5200, lưu', 'Tải lại trang'],
  exp: [[3, 'Năm đã chọn hiển thị dân số 5200']], after: 'xóa giá trị 5200 của năm đã nhập, đọc lại trống; không xóa được (D-31) → giữ lại, ghi CLEANUP_FAILED' });
T('CSSL', { ref: 'STT 51', name: 'Cán bộ UBND xã nhập lượt lịch sử và dân số', pri: 'P0', tech: 'EP', cov: 'Happy path',
  pre: [XA, DUNG_CT, NAM, NAMTRONG, 'Năm hiện hành − 5 chưa có dân số'],
  data: `Năm học t−2: ${CT} 41 lượt; dân số năm hiện hành − 5: 4800; không đính kèm minh chứng`,
  steps: ['Mở màn số liệu gốc của xã', 'Nhập lượt 41 cho năm t−2 và chương trình, lưu', 'Nhập dân số 4800, lưu', 'Tải lại trang'],
  exp: [[2, 'Lưu được dù không có minh chứng (D-21)'], [4, 'Hiển thị 41 lượt và dân số 4800 đúng năm']], after: DON_SL });
T('CSSL', { ref: 'STT 38; D-21; D-33', name: 'Lãnh đạo xã xác nhận số liệu gốc', pri: 'P0', tech: 'ST', cov: 'Happy path',
  pre: [DUNG_CT, NAM, NAMTRONG, `XA_A đã nhập 23 lượt cho năm t−2, ${CT}`, LD],
  data: 'Năm học t−2; 23 lượt',
  steps: ['Mở màn số liệu gốc, chọn dòng năm t−2 của case', 'Xác nhận', 'Tải lại trang; đăng nhập XA_A mở cùng dòng'],
  exp: [[1, 'Dòng chưa xác nhận hiện «Tạm tính» (D-33)'], [2, 'Có lựa chọn xác nhận và xác nhận được'], [3, 'Dòng ở trạng thái đã xác nhận (chép nguyên văn nhãn), không còn «Tạm tính»; XA_A thấy cùng giá trị 23']], after: DON_SL });

T('CSSL', { ref: 'STT 38, 51; D-21; D-33', name: 'Lãnh đạo xã xác nhận dân số 15–60', pri: 'P0', tech: 'ST', cov: 'State transition',
  pre: [LD, 'Năm hiện hành − 8 chưa có dân số; đã có → Blocked', 'XA_A đã nhập dân số 4700 cho năm đó'],
  data: 'Năm hiện hành − 8; dân số 4700',
  steps: ['Mở màn số liệu gốc, chọn dân số năm đã nhập', 'Xác nhận', 'Tải lại trang'],
  exp: [[2, 'Có lựa chọn xác nhận và xác nhận được'], [3, 'Dân số 4700 ở trạng thái đã xác nhận (chép nguyên văn nhãn), không còn «Tạm tính» (D-33)']], after: 'xóa dân số 4700 đã nhập; không xóa được (D-31) → giữ lại, ghi CLEANUP_FAILED' });

G('UC-01 Số liệu gốc › [DT] Phân quyền nhập, xác nhận, sửa');
T('CSSL', { ref: 'D-21', name: 'Cán bộ UBND xã (không phải lãnh đạo) không xác nhận được', pri: 'P0', tech: 'DT', cov: 'Permission',
  pre: [DUNG_CT, NAM, NAMTRONG, `XA_A đã nhập 11 lượt cho năm t−2, ${CT}`, 'Đối chứng: LDXA_A mở cùng dòng thấy nút xác nhận (chỉ xem, không bấm)'],
  data: 'Năm học t−2; 11 lượt',
  steps: ['LDXA_A mở dòng, ghi nhận có nút xác nhận, đăng xuất', 'Đăng nhập XA_A, mở cùng dòng'],
  exp: [[1, 'Có nút xác nhận'], [2, 'Không có nút xác nhận; dòng vẫn chưa xác nhận, hiện «Tạm tính» (D-33)']], after: DON_SL });
T('CSSL', { ref: 'D-21', name: 'Ban giám đốc Trung tâm không xác nhận được số liệu gốc', pri: 'P0', tech: 'DT', cov: 'Permission',
  pre: [DUNG_CT, NAM, NAMTRONG, `BGD_A đã nhập 12 lượt cho năm t−2, ${CT}`],
  data: 'Năm học t−2; 12 lượt',
  steps: ['LDXA_A mở dòng, ghi nhận có nút xác nhận (không bấm), đăng xuất', 'Đăng nhập BGD_A, mở cùng dòng'],
  exp: [[1, 'Có nút xác nhận'], [2, 'Không có nút xác nhận; dòng vẫn chưa xác nhận, hiện «Tạm tính» (D-33)']], after: DON_SL });
T('CSSL', { ref: 'D-21; D-33', name: 'Người đã xác nhận sửa được số đã xác nhận', pri: 'P0', tech: 'ST', cov: 'State transition',
  pre: [DUNG_CT, NAM, NAMTRONG, `XA_A nhập 15 lượt cho năm t−2, ${CT}; LDXA_A xác nhận`, LD],
  data: '15 → 18',
  steps: ['Mở dòng đã xác nhận, sửa 15 thành 18', 'Lưu', 'Tải lại trang, xem giá trị, trạng thái và lịch sử của dòng', 'LDXA_A xác nhận lại, tải lại trang'],
  exp: [[2, 'Lưu được'], [3, 'Giá trị 18, trạng thái «Tạm tính»; lịch sử còn bản cũ 15 (D-33)'], [4, 'Giá trị 18 ở trạng thái đã xác nhận, không còn «Tạm tính»']], after: DON_SL });
T('CSSL', { ref: 'D-21', name: 'Cán bộ xã không sửa được số đã xác nhận', pri: 'P0', tech: 'ST', cov: 'Permission',
  pre: [DUNG_CT, NAM, NAMTRONG, `XA_A đã nhập 16 lượt cho năm t−2, ${CT} (chưa xác nhận)`, 'Có LDXA_A'],
  data: 'Thử 16 → 99',
  steps: ['Đăng nhập XA_A, mở dòng chưa xác nhận, ghi nhận nút sửa (không bấm lưu)', 'Đăng nhập LDXA_A, xác nhận dòng', 'Đăng nhập XA_A, mở lại dòng, thử sửa thành 99 và lưu (nếu có ô/nút)', 'Tải lại trang'],
  exp: [[1, 'Có nút sửa (đối chứng)'], [3, 'Không có nút sửa hoặc bị từ chối'], [4, 'Vẫn 16']], after: DON_SL });
T('CSSL', { ref: 'D-21', name: 'Ban giám đốc không sửa được số xã đã xác nhận', pri: 'P1', tech: 'ST', cov: 'Permission',
  pre: [DUNG_CT, NAM, NAMTRONG, `BGD_A đã nhập 17 lượt cho năm t−2, ${CT} (chưa xác nhận)`, 'Có LDXA_A'],
  data: 'Thử 17 → 99',
  steps: ['Đăng nhập BGD_A, mở dòng chưa xác nhận, ghi nhận nút sửa (không bấm lưu)', 'Đăng nhập LDXA_A, xác nhận dòng', 'Đăng nhập BGD_A, mở lại dòng, thử sửa thành 99 và lưu (nếu có ô/nút)', 'Tải lại trang'],
  exp: [[1, 'Có nút sửa (đối chứng)'], [3, 'Không có nút sửa hoặc bị từ chối'], [4, 'Vẫn 17']], after: DON_SL });
T('CSSL', { ref: 'D-21', name: 'Lãnh đạo khác (không phải người xác nhận) không sửa được', pri: 'P2', tech: 'DT', cov: 'Permission',
  pre: [DUNG_CT, NAM, NAMTRONG, 'Có LDXA_B là lãnh đạo thứ hai cùng xã (Q-EL-01; chưa có → Blocked)', `XA_A nhập 19 lượt cho năm t−2, ${CT}; LDXA_A xác nhận`],
  data: 'Thử 19 → 99',
  steps: ['Đăng nhập LDXA_A, mở dòng đã xác nhận, ghi nhận nút sửa (không lưu), đăng xuất', 'Đăng nhập LDXA_B, mở cùng dòng', 'Thử sửa thành 99 và lưu (nếu có ô/nút)', 'Tải lại trang'],
  exp: [[1, 'Có nút sửa (đối chứng, D-21)'], [3, 'Không có nút sửa hoặc bị từ chối'], [4, 'Vẫn 19']], after: DON_SL });
T('CSSL', { ref: 'STT 38, 51 (đối tượng sử dụng)', name: 'Cán bộ Trung tâm không nhập được số liệu gốc', pri: 'P1', tech: 'DT', cov: 'Permission',
  pre: ['Có CB_A (không thuộc Ban giám đốc)'],
  data: 'Không nhập dữ liệu',
  steps: ['Đăng nhập BGD_A, mở màn số liệu gốc, chép URL, đăng xuất', 'Đăng nhập CB_A, tìm menu nhập số liệu', 'Dán URL đã chép'],
  exp: [[1, 'BGD_A thấy form nhập (đối chứng)'], [2, 'Không có menu/nút nhập'], [3, 'Không mở được form nhập hoặc không lưu được']] });
T('CSSL', { ref: 'STT 38, 51 (đối tượng sử dụng)', name: 'Cán bộ thôn không nhập được số liệu gốc', pri: 'P1', tech: 'DT', cov: 'Permission',
  pre: ['Có THON_A'],
  data: 'Không nhập dữ liệu',
  steps: ['Đăng nhập XA_A, mở màn số liệu gốc, chép URL, đăng xuất', 'Đăng nhập THON_A, tìm menu nhập số liệu', 'Dán URL đã chép'],
  exp: [[1, 'XA_A thấy form nhập (đối chứng)'], [2, 'Không có menu/nút nhập'], [3, 'Không mở được form nhập hoặc không lưu được']] });
T('CSSL', { ref: 'STT 103; D-18', name: 'Cán bộ xã khác không thấy số liệu của xã này', pri: 'P1', tech: 'DT', cov: 'Permission',
  pre: [DUNG_CT, NAM, NAMTRONG, `XA_A nhập 29 lượt cho năm t−2, ${CT}`, 'Có XA_B thuộc xã khác (Q-EL-01; chưa có → Blocked)'],
  data: 'Năm học t−2; 29 lượt',
  steps: ['XA_A xác nhận thấy dòng vừa nhập, đăng xuất', 'Đăng nhập XA_B, mở màn số liệu gốc, lọc năm t−2'],
  exp: [[1, 'Thấy dòng 29 lượt'], [2, `Không thấy dòng của ${ten('{ID}')}`]], after: DON_SL });

G('UC-01 Số liệu gốc › [DT] Hai vai nhập và chồng nguồn');
T('CSSL', { ref: 'STT 38, 51; D-21', name: 'Số Trung tâm nhập hiển thị đúng phía UBND xã', pri: 'P1', tech: 'DT', cov: 'Cross-module',
  pre: [DUNG_CT, NAM, NAMTRONG, BGD],
  data: 'Năm học t−2; 33 lượt',
  steps: ['BGD_A nhập 33 lượt cho năm t−2 và chương trình, lưu', 'Đăng nhập XA_A, mở số liệu gốc năm t−2'],
  exp: [[2, 'Thấy đúng 33 lượt của chương trình, không nhân đôi']], after: DON_SL });
T('CSSL', { ref: 'D-03', name: 'Chặn nhập tay chồng lên năm học đã thuộc nguồn hệ thống', pri: 'P0', tech: 'DT', cov: 'Business rule',
  pre: [BGD, DUNG_CT, NAM, NAMTRONG, 'Mốc bắt đầu dùng hệ thống của đơn vị (quản trị cấu hình theo đơn vị, D-33) không muộn hơn 01/09/2026 (cả năm t thuộc nguồn hệ thống); muộn hơn hoặc chưa đặt → Blocked', `Năm t đã có lượt do hệ thống sinh: lớp ${ten('{ID}', 'LOP')}, 1 học viên mới, sau giờ bắt đầu GV_A điểm danh Có mặt`],
  data: 'Nhập tay 10 lượt: năm t (bị chặn); năm t−2 (đối chứng)',
  steps: ['BGD_A ghi tổng lượt năm t đang hiển thị', 'Nhập tay 10 lượt cho năm t, lưu', 'Mở lại màn chỉ số 3, xem lượt năm t', 'Nhập tay 10 lượt cho năm t−2, lưu'],
  exp: [[2, 'Bị chặn do chồng nguồn (D-03); chép nguyên văn thông báo'], [3, 'Tổng lượt năm t không đổi so với bước 1'], [4, 'Lưu được (đối chứng)']], after: `${DON_SL}; xóa lớp ${ten('{ID}', 'LOP')} và học viên case tạo, không được (D-31) → giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED` });
T('CSSL', { ref: 'D-03; D-32', name: 'Nhập lần hai cùng năm học và cùng chương trình thì báo trùng, không cộng dồn', pri: 'P1', tech: 'EG', cov: 'Business rule',
  pre: [BGD, DUNG_CT, NAM, NAMTRONG, `Đã nhập 20 lượt cho năm t−2, ${CT}`],
  data: 'Lần hai: 25 lượt',
  steps: ['Nhập thêm một lần cho cùng năm và chương trình: 25', 'Lưu', 'Tải lại, đếm dòng và tổng lượt năm t−2 của chương trình', 'Sửa dòng cũ 20 thành 25, lưu, tải lại'],
  exp: [[2, 'Báo trùng, không tạo dòng mới (chép nguyên văn thông báo) (D-32)'], [3, 'Vẫn 1 dòng, 20 lượt (không thành 45)'], [4, '1 dòng, 25 lượt']], after: DON_SL });

G('UC-01 Số liệu gốc › [EG] Dữ liệu không hợp lệ');
for (const [val, ten_] of [['-1', 'số âm'], ['12,5', 'số lẻ'], ['abc', 'chữ']]) {
  T('CSSL', { ref: 'STT 38; quy tắc web chung', name: `Từ chối số lượt là ${ten_} (${val})`, pri: 'P2', tech: 'EG', cov: 'Validation',
    pre: [BGD, DUNG_CT, NAM, NAMTRONG],
    data: `Số lượt: ${val}; đối chứng: 7`,
    steps: [`Nhập lượt năm t−2 = ${val}`, 'Lưu, tải lại trang', `Nhập 7, lưu`],
    exp: [[2, `[ASSUMPTION] Có báo lỗi tại ô số lượt, không lỗi máy chủ; tải lại không có dòng giá trị ${val}`], [3, 'Lưu được 7 (đối chứng)']], after: DON_SL });
}
for (const [val, ten_, lui] of [['-100', 'số âm', 6], ['4800,5', 'số lẻ', 7]]) {
  T('CSSL', { ref: 'STT 38; quy tắc web chung', name: `Từ chối dân số là ${ten_} (${val})`, pri: 'P2', tech: 'EG', cov: 'Validation',
    pre: [BGD, `Năm hiện hành − ${lui} chưa có dân số; đã có → Blocked`],
    data: `Dân số: ${val}; đối chứng: 4800`,
    steps: [`Nhập dân số năm hiện hành − ${lui} = ${val}`, 'Lưu, tải lại trang', 'Nhập 4800, lưu'],
    exp: [[2, `[ASSUMPTION] Có báo lỗi tại ô dân số; tải lại không có giá trị ${val}`], [3, 'Lưu được 4800 (đối chứng)']], after: 'xóa dân số đã nhập; không xóa được → CLEANUP_FAILED' });
}

G('UC-01 Số liệu gốc › [DT] Mỗi năm một dòng giữa hai vai nhập');
T('CSSL', { ref: 'STT 38, 51; D-32', name: 'Cán bộ xã nhập trùng năm học và chương trình Ban giám đốc đã nhập thì báo trùng', pri: 'P1', tech: 'DT', cov: 'Business rule',
  pre: [DUNG_CT, NAM, NAMTRONG, `BGD_A đã nhập 21 lượt cho năm t−2, ${CT}`, XA],
  data: 'Năm học t−2; BGD_A 21 lượt; XA_A nhập thêm 26 lượt',
  steps: ['Mở màn số liệu gốc, nhập 26 lượt cho cùng năm t−2 và chương trình, lưu', 'Tải lại, đếm dòng và tổng lượt năm t−2 của chương trình'],
  exp: [[1, 'Báo trùng, không tạo dòng mới (chép nguyên văn thông báo)'], [2, '1 dòng, 21 lượt (không thành 47)']], after: DON_SL });
T('CSSL', { ref: 'STT 38, 51; D-32', name: 'Mỗi xã mỗi năm chỉ một giá trị dân số, nhập lần hai thì báo trùng', pri: 'P1', tech: 'DT', cov: 'Business rule',
  pre: ['Năm hiện hành − 9 chưa có dân số; đã có → Blocked', 'BGD_A (Trung tâm của cùng xã với XA_A) đã nhập dân số 4600 cho năm đó', XA],
  data: 'Năm hiện hành − 9; 4600, nhập thêm 4650',
  steps: ['Mở màn số liệu gốc, thêm mới dân số 4650 cho cùng năm, lưu', 'Tải lại, xem dân số năm đó', 'Sửa dòng đang có thành 4650, lưu, tải lại'],
  exp: [[1, 'Báo trùng, không tạo dòng mới (chép nguyên văn thông báo)'], [2, 'Chỉ 1 giá trị 4600'], [3, 'Chỉ 1 giá trị 4650 (không cộng dồn)']], after: 'xóa dân số đã nhập; không xóa được (D-31) → giữ lại, ghi CLEANUP_FAILED' });

/* ═════════════ KẾT QUẢ 6 CHỈ SỐ (STT 39, 52) ═════════════ */
G('UC-02 Kết quả chỉ số › [CL] Happy path');
for (const [who, login, stt] of [['Ban giám đốc', BGD, 'STT 39'], ['Cán bộ UBND xã', XA, 'STT 52']]) {
  T('CSKQ', { ref: `${stt}; TT 42 Đ5.8`, name: `${who} xem đủ 06 chỉ số và kết luận chung`, pri: 'P0', tech: 'CL', cov: 'Happy path',
    pre: [login, 'Xã đã được gán nhóm'],
    data: 'Chỉ đọc, không tạo dữ liệu',
    steps: ['Mở màn kết quả chỉ số Trung tâm học tập số', 'Đọc từng chỉ số 1–6', 'Đọc kết luận chung'],
    exp: [[2, 'Đủ 6 chỉ số; mỗi chỉ số có đạt/chưa đạt, chỉ số thiếu số liệu hiện «-» (D-21); [ASSUMPTION] chỉ số 3, 5, 6 kèm ngưỡng đúng nhóm xã (không hiện ngưỡng → ghi nhận, không chấm vế này)'], [3, 'Kết luận khớp luật: đạt khi ≥4/6 và chỉ số 3 đạt']] });
}
T('CSKQ', { ref: 'STT 39, 105; TT 42 Đ5.8; D-34; D-35', name: 'Kỳ tính đúng: chỉ số 3 theo năm học, chỉ số 4 và 6 theo năm', pri: 'P1', tech: 'CL', cov: 'Output conformance',
  pre: [BGD], data: 'Chỉ đọc',
  steps: ['Mở màn kết quả chỉ số', 'Đọc nhãn kỳ của chỉ số 3, 4, 6'],
  exp: [[2, 'Chỉ số 3 tính theo năm học hiện hành (ngày 23/12/2026 là 2026–2027, từ 01/09 đến 31/08), dân số dùng là năm 2027 (D-35; màn không hiện năm dân số → chấm ở CSKQ_22); chỉ số 4 và 6 theo năm dương lịch hiện hành (2026); chạy ngày khác thì lấy kỳ tại ngày chạy']] });

G('UC-02 Kết quả chỉ số › [BVA] Chỉ số 3 tại ngưỡng từng nhóm xã');
const bien = [
  [1, 5, 1, 20, '5%', true, 'P0'], [1, 5, 1, 21, '≈ 4,76%', false, 'P0'],
  [2, 3, 3, 100, '3%', true, 'P0'], [2, 3, 3, 103, '≈ 2,91%', false, 'P1'],
  [3, 2, 1, 50, '2%', true, 'P0'], [3, 2, 1, 53, '≈ 1,89%', false, 'P1'],
];
for (const [nhom, nguong, d, ds, pct, dat, pri] of bien) {
  T('CSKQ', { ref: 'TT 42 Đ5.8 (trang 7); STT 105; D-31; D-35', name: `Nhóm ${nhom}: chỉ số 3 ${pct} ${dat ? 'đúng ngưỡng thì Đạt' : 'dưới ngưỡng thì Chưa đạt'} (ngưỡng ${nguong}%)`, pri, tech: 'BVA', cov: 'Boundary',
    pre: [...PRE_CS3(nhom, d), `Ngưỡng nhóm ${nhom} đang là mặc định ${nguong}%`],
    data: `L − lượt(t−1) = ${d}; dân số 2027 = ${ds}; kết quả = ${d}/${ds}×100 = ${pct}`,
    steps: BUOC_CS3(d, ds),
    exp: [[4, pct.startsWith('≈') ? `Chỉ số 3 ${pct}, Chưa đạt (TT 42 «ít nhất»). Ghi số hiển thị; số hiển thị do làm tròn trùng ngưỡng ${nguong}% thì chỉ ghi nhận, không chấm đạt/chưa đạt (D-31)` : `Chỉ số 3 = ${pct}, Đạt (TT 42 «ít nhất»; phép chia ra đúng ngưỡng, không phụ thuộc làm tròn). Ghi số hiển thị (D-31)`]], after: DON_CS3 });
}

G('UC-02 Kết quả chỉ số › [EP] Công thức và thiếu số liệu');
T('CSKQ', { ref: 'TT 42 Đ5.8 (chú thích 1)', name: 'Lượt năm nay ít hơn năm trước: tỉ lệ âm, Chưa đạt', pri: 'P1', tech: 'EP', cov: 'Business rule',
  pre: PRE_CS3(2, 1), data: 'L − lượt(t−1) = −2; dân số 100 → −2%',
  steps: BUOC_CS3('(−2), tức L + 2', 100),
  exp: [[4, 'Hiển thị −2% (không thành 0 hay trị tuyệt đối), Chưa đạt']], after: DON_CS3 });
T('CSKQ', { ref: 'TT 42 Đ5.8 (chú thích 1)', name: 'Lượt hai năm bằng nhau: 0%, Chưa đạt', pri: 'P2', tech: 'EP', cov: 'Boundary',
  pre: PRE_CS3(2, 1), data: 'L − lượt(t−1) = 0; dân số 100',
  steps: BUOC_CS3(0, 100),
  exp: [[4, 'Hiển thị 0% (không phải «-»), Chưa đạt']], after: DON_CS3 });
T('CSKQ', { ref: 'D-21; D-35', name: 'Chưa nhập dân số năm 2027 thì chỉ số 3 năm học 2026–2027 hiện «-»', pri: 'P0', tech: 'EG', cov: 'Error handling',
  pre: [BGD, 'Xã chưa có dân số năm 2027 (dân số năm 2026 nếu có vẫn giữ); đã có 2027 và không được xóa → Blocked'], data: 'Chỉ đọc',
  steps: ['Mở màn kết quả chỉ số', 'Đọc chỉ số 3 và kết luận chung'],
  exp: [[2, 'Chỉ số 3 hiện «-» (không lấy dân số năm 2026 thay), không có NaN/Infinity/0% giả; chỉ số 3 không được tính là đạt, xã không hiện «Đạt» tiêu chí']] });
T('CSKQ', { ref: 'D-21', name: 'Chưa có lượt năm trước thì chỉ số 3 hiện «-»', pri: 'P0', tech: 'EG', cov: 'Error handling',
  pre: [BGD, 'Có dân số năm 2027; năm t−1 chưa nhập và không có lượt hệ thống; không đạt → Blocked'], data: 'Chỉ đọc',
  steps: ['Mở màn kết quả chỉ số', 'Đọc chỉ số 3'],
  exp: [[2, 'Hiện «-»; không coi năm trước = 0 để báo Đạt']] });
T('CSKQ', { ref: 'D-21; D-32', name: 'Dân số bằng 0 bị từ chối, không làm vỡ phép tính', pri: 'P1', tech: 'EG', cov: 'Error handling',
  pre: PRE_CS3(2, 1), data: 'Dân số = 0; L − lượt(t−1) = 1',
  steps: BUOC_CS3(1, 0),
  exp: [[3, 'Bị từ chối vì dân số phải lớn hơn 0, có báo lỗi (chép nguyên văn) (D-32)'], [4, 'Dân số năm 2027 vẫn là giá trị gốc; chỉ số 3 tính theo giá trị gốc (gốc trống thì «-»); không NaN/Infinity/lỗi máy chủ']], after: DON_CS3 });
T('CSKQ', { ref: 'D-17; D-18; D-30', name: 'Điểm danh Có mặt làm lượt năm t của chỉ số 3 tăng ngay, bỏ tick buổi có mặt duy nhất thì lượt bị trừ', pri: 'P0', tech: 'ST', cov: 'Cross-module',
  pre: [BGD, `BGD_A đã tạo lớp ${ten('{ID}', 'LOP')} buổi bắt đầu = hiện tại + 10 phút, 1 học viên mới 30 tuổi thuộc xã; chương trình của lớp không tick «Tính vào chỉ số» nếu có cờ (D-17)`],
  data: '1 học viên 30 tuổi',
  steps: ['Ghi lượt năm t ở màn chỉ số 3 (L)', 'Chờ qua giờ bắt đầu, GV_A điểm danh học viên Có mặt', 'Không khóa lớp; BGD_A mở lại màn chỉ số 3', 'GV_A bỏ tick «Có mặt» của học viên (buổi có mặt duy nhất), lưu; BGD_A mở lại màn chỉ số 3'],
  exp: [[3, 'Lượt năm t = L + 1 (chạy khi không có người khác điểm danh cùng lúc)'], [4, 'Lượt năm t trở về L (D-30)']], after: `bỏ điểm danh, xóa lớp và hồ sơ ${ten('{ID}')}; không xóa được (D-31) → giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED` });
T('CSKQ', { ref: 'D-18; D-30', name: 'Học viên ngoài độ tuổi 15–60 không làm tăng lượt của chỉ số 3', pri: 'P1', tech: 'BVA', cov: 'Business rule',
  pre: [BGD, `Lớp ${ten('{ID}', 'LOP')} buổi bắt đầu = hiện tại + 10 phút; 2 học viên mới thuộc xã: HV1 65 tuổi, HV2 30 tuổi (đối chứng)`, 'Không ai khác điểm danh khi case chạy'],
  data: 'HV1 65 tuổi; HV2 30 tuổi',
  steps: ['Ghi lượt năm t ở màn chỉ số 3 (L)', 'Sau giờ bắt đầu GV_A điểm danh chỉ HV1 Có mặt', 'BGD_A mở lại màn chỉ số 3', 'GV_A điểm danh thêm HV2 Có mặt; BGD_A mở lại màn chỉ số 3', 'GV_A bỏ tick «Có mặt» của HV2 (buổi có mặt duy nhất), lưu; BGD_A mở lại màn chỉ số 3'],
  exp: [[3, 'Lượt năm t vẫn = L'], [4, 'Lượt năm t = L + 1'], [5, 'Lượt năm t trở về L (D-30)']], after: `bỏ điểm danh, xóa lớp và 2 hồ sơ ${ten('{ID}')}; không xóa được (D-31) → giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED` });
T('CSKQ', { ref: 'D-21; D-33; MVP chức năng #7', name: 'Số liệu gốc chưa được lãnh đạo xã xác nhận hiện «Tạm tính»', pri: 'P1', tech: 'ST', cov: 'State transition',
  pre: PRE_CS3(2, 1), data: 'L − lượt(t−1) = 3; dân số 100; chưa xác nhận',
  steps: BUOC_CS3(3, 100),
  exp: [[4, 'Chỉ số 3 hiện 3%; số lượt năm t−1 và dân số 2027 vừa nhập hiện «Tạm tính» (D-33); kết quả chỉ số 3 không được thể hiện như số đã xác nhận']], after: DON_CS3 });

G('UC-02 Kết quả chỉ số › [DT] Kết luận 4/6 và chỉ số 3');
const PRE_46 = (cs3, khac) => [
  ...PRE_CS3(2, 3),
  `Trong chỉ số 1, 2, 4, 5, 6 đang có đúng ${khac} chỉ số Đạt (điều chỉnh bằng hồ sơ Trung tâm/dữ liệu QA-AUTOTEST theo điều kiện đạt: chỉ số 1, 2, 4 đủ mục minh chứng (D-32), chỉ số 5 theo số tài liệu (D-33), chỉ số 6 theo lớp đã khai giảng trong năm (D-34); ghi giá trị gốc trước khi sửa; không dựng được → Blocked)`,
];
for (const [cs3, khac, d, ds, kl, ten_, pri] of [
  [false, 4, 1, 100, 'Chưa đạt', '4/6 nhưng chỉ số 3 chưa đạt', 'P0'],
  [true, 3, 3, 100, 'Đạt', '4/6 gồm chỉ số 3', 'P0'],
  [true, 2, 3, 100, 'Chưa đạt', 'chỉ 3/6 dù chỉ số 3 đạt', 'P0'],
]) {
  T('CSKQ', { ref: 'STT 39; TT 42 Đ5.8; D-32; D-35', name: `Kết luận xã khi ${ten_}: ${kl}`, pri, tech: 'DT', cov: 'Combination',
    pre: PRE_46(cs3, khac),
    data: `Chỉ số 3 ${cs3 ? 'Đạt (3%)' : 'Chưa đạt (1%)'}, nhóm 2; số chỉ số khác Đạt: ${khac}`,
    steps: BUOC_CS3(d, ds),
    exp: [[4, `Chỉ số 3 ${cs3 ? 'Đạt' : 'Chưa đạt'}; kết luận chung: ${kl}`]], after: `${DON_CS3}; trả hồ sơ Trung tâm và dữ liệu chỉ số 1, 2, 4, 5, 6 đã điều chỉnh về giá trị gốc, đọc lại khớp` });
}

G('UC-02 Kết quả chỉ số › [DT] Quyền xem');
T('CSKQ', { ref: 'STT 39, 52 (đối tượng); Q-EL-37; D-31', name: 'Người dân không xem được màn kết quả chỉ số của cán bộ', pri: 'P1', tech: 'DT', cov: 'Permission',
  pre: ['Tự đăng ký tài khoản DAN_A bằng số thử (bypass OTP, D-11), họ tên «QA-AUTOTEST {ID} <RUN_ID>»'], data: 'URL màn chỉ số',
  steps: ['Đăng nhập BGD_A, mở màn kết quả chỉ số, chép URL, đăng xuất', 'Đăng nhập DAN_A, dán URL'],
  exp: [[1, 'Thấy chỉ số (đối chứng)'], [2, 'Bị chặn, không thấy số liệu chỉ số']], after: `tài khoản ${ten('{ID}')} không xóa được (D-31) thì giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED` });

G('UC-02 Kết quả chỉ số › [BVA] Năm dân số và ranh giới năm học');
T('CSKQ', { ref: 'D-35; TT 42 Đ5.8', name: 'Chỉ số 3 năm học 2026–2027 chia cho dân số 2027, không phải 2026', pri: 'P0', tech: 'DT', cov: 'Business rule',
  pre: [...PRE_CS3(2, 3), 'Ngưỡng nhóm 2 đang là mặc định 3%', 'Dân số năm 2026 chưa xác nhận; ghi giá trị gốc'],
  data: 'L − lượt(t−1) = 3; dân số 2026 = 100 (nếu dùng sẽ ra 3%, Đạt); dân số 2027 = 103 → 3/103×100 ≈ 2,91%, Chưa đạt',
  steps: [...BUOC_CS3(3, 103).slice(0, 3), 'Nhập (hoặc sửa dòng đang có) dân số 15–60 năm 2026 = 100, lưu', 'Mở lại màn kết quả chỉ số, kiểm L không đổi, xem chỉ số 3'],
  exp: [[5, 'Chỉ số 3 ≈ 2,91%, Chưa đạt (dùng dân số 2027); không phải 3% Đạt']], after: `trả dân số năm 2026 về giá trị gốc (gốc trống thì xóa); ${DON_CS3}` });
T('CSKQ', { ref: 'D-33; D-17', name: 'Lớp kết thúc 31/08 tính vào năm học 2026–2027, kết thúc 01/09 tính sang năm sau', pri: 'P1', tech: 'BVA', cov: 'Boundary',
  pre: [BGD, NAM, `Lớp ${ten('{ID}', 'A')}: buổi 1 hiện tại + 10 phút, buổi cuối 31/08/2027; lớp ${ten('{ID}', 'B')}: buổi 1 hiện tại + 50 phút, buổi cuối 01/09/2027; mỗi lớp 1 học viên mới 30 tuổi của xã`, 'Không ai khác điểm danh khi case chạy'],
  data: 'A kết thúc 31/08/2027; B kết thúc 01/09/2027',
  steps: ['Ghi lượt năm học 2026–2027 ở màn chỉ số 3 (L)', 'Sau giờ bắt đầu buổi 1 lớp A, GV_A điểm danh học viên A Có mặt; mở lại màn chỉ số 3', 'Sau giờ bắt đầu buổi 1 lớp B, GV_A điểm danh học viên B Có mặt; mở lại màn chỉ số 3'],
  exp: [[2, 'Lượt năm học 2026–2027 = L + 1'], [3, 'Lượt năm học 2026–2027 vẫn = L + 1 (lượt lớp B thuộc 2027–2028)']], after: `bỏ điểm danh, xóa 2 lớp và 2 hồ sơ ${ten('{ID}')}; không xóa được (D-31) → giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED` });

G('UC-02 Kết quả chỉ số › [DT] Điều kiện đạt chỉ số 1, 2, 4, 5');
T('CSKQ', { ref: 'D-32; TT 42 Đ5.8 (minh chứng)', name: 'Chỉ số 1, 2, 4 đạt khi đủ mục minh chứng, thiếu một mục thì Chưa đạt', pri: 'P0', tech: 'DT', cov: 'Business rule',
  pre: [BGD, 'Hồ sơ Trung tâm sửa được, đang đủ: quyết định thành lập, danh sách Ban giám đốc/cán bộ/giáo viên, tên phần mềm + đường dẫn, chức năng chính, họ tên – chức vụ – SĐT người quản trị; có ít nhất 1 khóa học trên nền tảng số đã triển khai trong năm; ghi giá trị gốc. Không dựng được → Blocked'],
  data: 'Lần lượt để trống: đường dẫn phần mềm; SĐT người quản trị',
  steps: ['Mở màn kết quả chỉ số, đọc chỉ số 1, 2, 4', 'Trong hồ sơ Trung tâm xóa trống đường dẫn phần mềm, lưu (bị chặn → Blocked); xem chỉ số 1', 'Nhập lại đường dẫn gốc; xóa trống SĐT người quản trị, lưu (bị chặn → Blocked); xem chỉ số 2', 'Nhập lại SĐT gốc; xem chỉ số 1, 2'],
  exp: [[1, 'Chỉ số 1, 2, 4 đều Đạt'], [2, 'Chỉ số 1 Chưa đạt'], [3, 'Chỉ số 2 Chưa đạt'], [4, 'Chỉ số 1, 2 Đạt trở lại']], after: 'trả hồ sơ Trung tâm về giá trị gốc, đọc lại khớp; không khớp → CLEANUP_FAILED' });
T('CSKQ', { ref: 'D-33; TT 42 Đ5.8', name: 'Chỉ số 5 tính theo số tài liệu đã số hóa có tệp và đường dẫn trên tổng tài liệu', pri: 'P1', tech: 'DT', cov: 'Business rule',
  pre: [BGD, 'Được thêm, sửa, xóa tài liệu trong danh mục tài liệu tính chỉ số 5; không ai khác sửa danh mục khi case chạy; không được → Blocked'],
  data: `T = tổng tài liệu, S = số đã số hóa; tài liệu ${ten('{ID}')}`,
  steps: ['Mở màn tỉ lệ số hóa / kết quả chỉ số, ghi T, S, ngưỡng', 'Thêm tài liệu theo Test Data không có tệp, không có đường dẫn, lưu; xem lại', 'Bổ sung tệp và đường dẫn cho tài liệu đó, lưu; xem lại'],
  exp: [[2, 'Tổng = T + 1, đã số hóa vẫn S (chưa có tệp và đường dẫn); tỉ lệ kết luận = S/(T+1)'], [3, 'Đã số hóa = S + 1; tỉ lệ = (S+1)/(T+1); đạt/chưa đạt theo tỉ lệ tài liệu này, không theo tỉ lệ theo lớp (chỉ hiển thị thêm); sát ngưỡng do làm tròn thì ghi nhận (D-31)']], after: `xóa tài liệu ${ten('{ID}')}, đọc lại T, S khớp; không xóa được (D-31) → giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED` });

/* ═════════════ CẢNH BÁO (STT 40, 53) ═════════════ */
G('UC-03 Cảnh báo chỉ số › [EP] Happy path');
for (const [who, login, stt] of [['Ban giám đốc', BGD, 'STT 40'], ['Cán bộ UBND xã', XA, 'STT 53']]) {
  T('CSCB', { ref: `${stt}; TT 42 Đ5.8`, name: `${who} thấy chỉ số 3 có nguy cơ và số lượt còn thiếu`, pri: 'P0', tech: 'EP', cov: 'Happy path',
    pre: PRE_CS3(2, 1), data: 'Nhóm 2 (3%); dân số 200 → cần tăng 6; đang tăng 1 → còn thiếu 5',
    steps: [...BUOC_CS3(1, 200).slice(0, 3), `${who === 'Ban giám đốc' ? 'Đăng nhập BGD_A' : 'XA_A'} mở màn cảnh báo chỉ số`],
    exp: [[4, 'Có chỉ số 3 trong danh sách nguy cơ; còn thiếu 5 lượt đến cuối năm học t']], after: DON_CS3 });
}

G('UC-03 Cảnh báo chỉ số › [BVA] Số lượt còn thiếu');
T('CSCB', { ref: 'STT 40; TT 42 Đ5.8', name: 'Mức cần tăng không nguyên (6,3 lượt) thì số còn thiếu làm tròn lên', pri: 'P1', tech: 'BVA', cov: 'Boundary',
  pre: PRE_CS3(2, 1), data: '3% × 210 = 6,3 → cần tăng ít nhất 7; đang tăng 1 → thiếu 6',
  steps: [...BUOC_CS3(1, 210).slice(0, 3), 'XA_A mở màn cảnh báo chỉ số'],
  exp: [[4, 'Còn thiếu 6 lượt (không phải 5 hay 5,3)']], after: DON_CS3 });
T('CSCB', { ref: 'STT 40; TT 42 Đ5.8; D-31', name: 'Vừa đủ ngưỡng thì chỉ số 3 rời danh sách nguy cơ', pri: 'P1', tech: 'BVA', cov: 'State transition',
  pre: PRE_CS3(2, 6), data: 'Dân số 200; tăng 5 (thiếu 1) rồi tăng 6 (đủ)',
  steps: [...BUOC_CS3(5, 200).slice(0, 3), 'Mở màn cảnh báo, đọc chỉ số 3', `Giảm dòng lượt t−1 của ${CT} đi 1 (tổng = L − 6), lưu`, 'Mở lại màn cảnh báo'],
  exp: [[4, 'Còn thiếu 1 lượt'], [6, 'Không còn báo thiếu lượt cho chỉ số 3; Nếu vẫn cảnh báo theo dự báo thì ghi giá trị, không chấm (D-31)']], after: DON_CS3 });
T('CSCB', { ref: 'STT 40; D-21; D-35', name: 'Thiếu dân số thì không đưa ra số lượt còn thiếu', pri: 'P1', tech: 'EG', cov: 'Error handling',
  pre: [BGD, 'Năm 2027 chưa có dân số (dân số dùng cho năm học t); không đạt → Blocked'], data: 'Chỉ đọc',
  steps: ['Mở màn cảnh báo chỉ số', 'Đọc dòng chỉ số 3'],
  exp: [[2, 'Số còn thiếu hiện «-» hoặc chỉ ra thiếu dân số; không có số bịa, NaN, số âm']] });

G('UC-03 Cảnh báo chỉ số › [EP] Phần còn thiếu của các chỉ số khác');
T('CSCB', { ref: 'STT 40; TT 42 bảng minh chứng; D-32', name: 'Thiếu tên phần mềm thì cảnh báo chỉ ra minh chứng còn thiếu', pri: 'P1', tech: 'EP', cov: 'Cross-module',
  pre: [BGD, 'Hồ sơ Trung tâm sửa được (STT 2); ghi tên phần mềm gốc'], data: `Tên phần mềm: để trống → «QA-AUTOTEST {ID} <RUN_ID>»`,
  steps: ['Trong hồ sơ Trung tâm, xóa trống tên phần mềm, lưu (bị chặn → Blocked)', 'Mở màn cảnh báo chỉ số', 'Nhập tên phần mềm theo Test Data, lưu', 'Mở lại màn cảnh báo'],
  exp: [[2, 'Chỉ số 1 và 2 Chưa đạt, báo thiếu tên phần mềm (D-32); chỉ số 4 ghi nhận'], [4, 'Không còn mục thiếu tên phần mềm']], after: 'trả tên phần mềm gốc, đọc lại khớp; không khớp → CLEANUP_FAILED' });
T('CSCB', { ref: 'STT 40; TT 42 bảng minh chứng; D-32', name: 'Thiếu người quản trị thì cảnh báo chỉ ra minh chứng còn thiếu', pri: 'P2', tech: 'EP', cov: 'Cross-module',
  pre: [BGD, 'Hồ sơ Trung tâm sửa được; ghi thông tin người quản trị gốc'], data: 'Người quản trị: để trống',
  steps: ['Xóa trống họ tên người quản trị trong hồ sơ Trung tâm, lưu (bị chặn → Blocked)', 'Mở màn cảnh báo chỉ số', 'Nhập lại họ tên gốc, lưu', 'Mở lại màn cảnh báo'],
  exp: [[2, 'Chỉ số 2 và 4 Chưa đạt, báo thiếu thông tin người quản trị (D-32)'], [4, 'Không còn mục thiếu người quản trị (đối chứng)']], after: 'trả thông tin gốc, đọc lại khớp; không khớp → CLEANUP_FAILED' });
T('CSCB', { ref: 'STT 40; TT 42 bảng minh chứng; D-32; D-35', name: 'Chưa có khóa học trong năm thì cảnh báo thiếu danh sách khóa học', pri: 'P2', tech: 'EP', cov: 'Cross-module',
  pre: [BGD, 'Trung tâm chưa có khóa học nào triển khai trong năm hiện hành; đã có → Blocked (không xóa dữ liệu có sẵn)', 'Hồ sơ Trung tâm đã đủ tên trang/phần mềm và người quản trị'], data: `Khóa học và lớp ${ten('{ID}')}`,
  steps: ['Mở màn cảnh báo chỉ số, đọc chỉ số 4', 'Tạo khóa học và lớp theo Test Data, công bố, ghi danh 1 học viên mới, buổi hiện tại + 10 phút, sau giờ GV_A điểm danh Có mặt', 'Mở lại màn cảnh báo', 'GV_A kết thúc lớp, BGD_A khóa lớp; mở lại màn cảnh báo và kết quả chỉ số'],
  exp: [[1, 'Chỉ số 4 báo thiếu danh sách khóa học (Chưa đạt)'], [3, 'Không còn mục thiếu danh sách khóa học; chỉ số 4 Đạt (D-32)'], [4, 'Khóa học vẫn nằm trong danh sách đã triển khai trong năm; chỉ số 4 vẫn Đạt (D-35)']], after: `xóa lớp, học viên, khóa học ${ten('{ID}')}; không xóa được (D-31) → giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED` });
T('CSCB', { ref: 'STT 40; TT 42 Đ5.8; D-33', name: 'Chỉ số 5: số tài liệu cần số hóa thêm', pri: 'P2', tech: 'EP', cov: 'Business rule',
  pre: [BGD, 'Chỉ số 5 đang chưa đạt (không → Blocked)'], data: 'Chỉ đọc số tổng tài liệu, số đã số hóa, ngưỡng nhóm',
  steps: ['Mở màn tỉ lệ số hóa / kết quả chỉ số, ghi tổng, số đã số hóa, ngưỡng', 'Mở màn cảnh báo, đọc chỉ số 5'],
  exp: [[2, 'Số tài liệu cần số hóa thêm = (ngưỡng × tổng tài liệu trong danh mục, làm tròn lên) − số đã số hóa (tính theo số tài liệu, không theo tỉ lệ theo lớp — D-33; ví dụ tổng 15, đã số hóa 4, ngưỡng 50% → 4)']] });
T('CSCB', { ref: 'STT 40; TT 42 Đ5.8; D-30; D-34', name: 'Chỉ số 6: số lớp trực tuyến, kết hợp cần tổ chức thêm', pri: 'P1', tech: 'EP', cov: 'Business rule',
  pre: [BGD, 'Chỉ số 6 năm hiện hành đang chưa đạt (không → Blocked)'], data: 'N = lớp đã khai giảng trong năm dương lịch (bỏ nháp, hủy, chưa diễn ra), M = lớp trực tuyến + kết hợp trong N, p = ngưỡng nhóm',
  steps: ['Mở màn tỉ lệ lớp trực tuyến, kết hợp, ghi N, M, p', 'Mở màn cảnh báo, đọc chỉ số 6'],
  exp: [[2, 'Số lớp cần tổ chức thêm = k nhỏ nhất sao cho (M+k)/(N+k) ≥ p, vì lớp tổ chức thêm cũng vào mẫu số (D-30; ví dụ N = 10, M = 1, p = 20% → 2, không phải 1)']] });
T('CSCB', { ref: 'STT 40, 53; D-31', name: 'Danh sách thôn có kết quả thấp', pri: 'P2', tech: 'CL', cov: 'Output conformance',
  pre: [XA, 'Chỉ số 3 đang Chưa đạt; xã có ít nhất 2 thôn, trong đó 1 thôn có lượt năm t và 1 thôn chưa có; không đạt → Blocked'], data: 'Chỉ đọc',
  steps: ['Mở màn cảnh báo, phần chỉ số 3', 'Đọc danh sách thôn'],
  exp: [[2, 'Có danh sách ít nhất 1 thôn, mọi thôn thuộc xã của XA_A; ghi danh sách hệ thống đưa ra, không chấm tiêu chí «thấp» (D-31)']] });
T('CSCB', { ref: 'STT 40, 53; D-31', name: 'Dự báo kết quả đến cuối kỳ tính', pri: 'P2', tech: 'EG', cov: 'Output conformance',
  pre: [XA, 'Có dân số năm 2027 và lượt hai năm học t−1, t'], data: 'Chỉ đọc',
  steps: ['Mở màn cảnh báo chỉ số', 'Đọc phần dự báo'],
  exp: [[2, 'Có phần dự báo cuối kỳ; ghi giá trị và cách hiển thị, không chấm công thức (D-31)']] });

/* ═════════════ LỚP TRỰC TUYẾN, KẾT HỢP — CHỈ SỐ 6 (STT 41) ═════════════ */
const PRE_LOP = [BGD, 'Có chương trình, khóa học, điểm học dựng mới mang tên «QA-AUTOTEST {ID} <RUN_ID>»; giáo viên GV_A; học viên mới của case 15–60 tuổi', 'Không ai khác tạo lớp trong Trung tâm khi case chạy; bắt đầu chạy trước 22:00'];
const DON_LOP = `hủy/xóa các lớp, học viên, danh mục mang tên ${ten('{ID}')}, đọc lại 0 dòng; không xóa được → CLEANUP_FAILED`;
const TAO = (ht, x, p = 10) => `Tạo và công bố lớp ${ten('{ID}', x)} hình thức ${ht}, 1 buổi bắt đầu hiện tại + ${p} phút, dài 30 phút (không trùng giờ, D-26)`;

G('UC-04 Lớp trực tuyến, kết hợp › [EP] Happy path');
T('CSTL', { ref: 'STT 41; TT 42 trang 9', name: 'Danh sách lớp trực tuyến, kết hợp trong năm đủ thông tin', pri: 'P0', tech: 'EP', cov: 'Happy path',
  pre: PRE_LOP, data: '1 lớp Trực tuyến, 1 lớp Kết hợp, mỗi lớp 2 học viên',
  steps: [TAO('Trực tuyến', 'A'), TAO('Kết hợp', 'B', 50), 'Ghi danh 2 học viên vào mỗi lớp; sau giờ bắt đầu từng buổi GV_A điểm danh Có mặt cả 2', 'Mở màn theo dõi tỉ lệ lớp trực tuyến, kết hợp, chọn năm hiện hành'],
  exp: [[4, 'Có lớp A và B; mỗi dòng có tên khóa học, số học viên tham gia = 2, hình thức đúng, cột kết quả đầu ra (chưa có kết quả thì trống/«-»)']], after: DON_LOP });
G('UC-04 Lớp trực tuyến, kết hợp › [DT] Phân loại và tỉ lệ');
for (const [ht, tinh] of [['Trực tuyến', true], ['Kết hợp', true], ['Trực tiếp', false]]) {
  T('CSTL', { ref: 'STT 41; TT 42 Đ5.8; D-31; D-34', name: `Thêm lớp ${ht}: ${tinh ? 'tử số và mẫu số cùng tăng 1' : 'chỉ mẫu số tăng, không vào danh sách'}`, pri: 'P0', tech: 'DT', cov: 'Business rule',
    pre: PRE_LOP, data: `N = số lớp đã khai giảng trong năm dương lịch (bỏ nháp, hủy, chưa diễn ra — D-34), M = lớp trực tuyến + kết hợp trong N; thêm 1 lớp ${ht}`,
    steps: ['Mở màn tỉ lệ, ghi M, N, tỉ lệ', TAO(ht, ''), 'Ghi danh 1 học viên mới; sau giờ bắt đầu GV_A điểm danh Có mặt; BGD_A mở lại màn tỉ lệ'],
    exp: [[3, `${tinh ? 'M+1, N+1, lớp mới có trong danh sách' : 'M giữ nguyên, N+1, lớp mới không có trong danh sách'}; tỉ lệ = ${tinh ? '(M+1)' : 'M'}/(N+1)×100 (ghi số hiển thị, không chấm cách làm tròn — D-31)`]], after: DON_LOP });
}
T('CSTL', { ref: 'STT 41, 105; D-34', name: 'Lớp diễn ra hoàn toàn trong năm sau không tính vào năm hiện hành', pri: 'P1', tech: 'BVA', cov: 'Boundary',
  pre: PRE_LOP, data: 'Lớp Trực tuyến A trong tháng 1 năm sau; lớp Trực tuyến B trong hôm nay (đối chứng)',
  steps: ['Ghi M, N năm hiện hành', `Tạo và công bố lớp Trực tuyến ${ten('{ID}', 'A')} có ngày bắt đầu, kết thúc đều trong tháng 1 năm sau`, 'Xem lại năm hiện hành', `${TAO('Trực tuyến', 'B')}; ghi danh 1 học viên, sau giờ bắt đầu GV_A điểm danh Có mặt; xem lại năm hiện hành`, 'Chọn năm sau (nếu có)'],
  exp: [[3, 'M, N không đổi; không có lớp A'], [4, 'M+1, N+1; có lớp B, không có lớp A (đối chứng)'], [5, 'Lớp A chưa diễn ra nên không được tính vào M, N năm sau (D-34)']], after: DON_LOP });
T('CSTL', { ref: 'STT 41; TT 42 Đ5.8; STT 105; D-32', name: 'Tỉ lệ đúng bằng ngưỡng thì Đạt, ngưỡng cao hơn 1 điểm % thì Chưa đạt', pri: 'P0', tech: 'BVA', cov: 'Boundary',
  pre: [QT, 'Tỉ lệ chỉ số 6 hiện tại R = M/N×100 là số nguyên đúng (không do làm tròn), ≥ mức tối thiểu của nhóm và ≤ 99 (dựng thêm lớp QA-AUTOTEST nếu cần; không được → Blocked)', 'Ghi ngưỡng chỉ số 6 gốc'],
  data: 'Ngưỡng = R, sau đó R + 1 (ngưỡng là cấu hình toàn tỉnh: chạy khi được phép đổi)',
  steps: ['QTHT_A đặt ngưỡng chỉ số 6 nhóm của xã = R, kỳ áp dụng = năm hiện hành (D-32)', 'BGD_A mở màn tỉ lệ', 'QTHT_A đổi ngưỡng = R + 1, cùng kỳ áp dụng', 'BGD_A tải lại màn tỉ lệ'],
  exp: [[2, 'Chỉ số 6 Đạt (TT 42: «ít nhất»)'], [4, 'Chỉ số 6 Chưa đạt']], after: `trả ngưỡng gốc, xóa lớp, học viên ${ten('{ID}')} nếu đã dựng, đọc lại khớp; không khớp → CLEANUP_FAILED` });
T('CSTL', { ref: 'D-21', name: 'Năm không có lớp nào thì tỉ lệ hiện «-»', pri: 'P2', tech: 'EG', cov: 'Error handling',
  pre: [BGD, 'Có một năm chọn được mà Trung tâm không có lớp; không có → Blocked'], data: 'Năm không có lớp',
  steps: ['Mở màn tỉ lệ, chọn năm không có lớp'],
  exp: [[1, 'Danh sách rỗng; tỉ lệ «-», không NaN, không báo Đạt']] });
T('CSTL', { ref: 'STT 41 (đối tượng)', name: 'Cán bộ thôn không mở được màn tỉ lệ lớp của Trung tâm', pri: 'P2', tech: 'DT', cov: 'Permission',
  pre: ['Có THON_A'], data: 'URL màn tỉ lệ',
  steps: ['Đăng nhập BGD_A, mở màn tỉ lệ, chép URL, đăng xuất', 'Đăng nhập THON_A, dán URL'],
  exp: [[1, 'Thấy danh sách (đối chứng)'], [2, 'Bị chặn']] });

G('UC-04 Lớp trực tuyến, kết hợp › [DT] Mẫu số và lớp vắt hai năm');
T('CSTL', { ref: 'STT 41; D-34', name: 'Lớp nháp, đã hủy, chưa diễn ra không vào mẫu số', pri: 'P0', tech: 'DT', cov: 'Business rule',
  pre: PRE_LOP, data: `A lưu nháp; B công bố rồi hủy; C công bố, buổi hiện tại + 2 giờ (cùng ngày, trong năm hiện hành); D đã diễn ra (đối chứng)`,
  steps: ['Ghi M, N năm hiện hành', `Tạo lớp Trực tuyến ${ten('{ID}', 'A')} để nháp`, `Tạo và công bố lớp Trực tuyến ${ten('{ID}', 'B')} rồi hủy (không có chức năng hủy → bỏ lớp B, ghi nhận)`, `Tạo và công bố lớp Trực tuyến ${ten('{ID}', 'C')} có buổi bắt đầu hiện tại + 2 giờ`, 'Trước giờ buổi lớp C, mở lại màn tỉ lệ', `${TAO('Trực tuyến', 'D')}; ghi danh 1 học viên, sau giờ bắt đầu GV_A điểm danh Có mặt; mở lại màn tỉ lệ (vẫn trước giờ lớp C)`],
  exp: [[5, 'M, N không đổi so với bước 1; A, B, C không được tính'], [6, 'M+1, N+1 (chỉ lớp D)']], after: DON_LOP });
T('CSTL', { ref: 'STT 41; D-34', name: 'Lớp vắt hai năm dương lịch tính theo năm kết thúc', pri: 'P1', tech: 'BVA', cov: 'Boundary',
  pre: [...PRE_LOP, 'Y = năm hiện hành'], data: 'Lớp Trực tuyến: buổi 1 hôm nay, buổi cuối 05/01 năm Y+1',
  steps: ['Ghi M, N năm Y và năm Y+1 (không chọn được Y+1 thì chỉ ghi năm Y)', `Tạo và công bố lớp Trực tuyến ${ten('{ID}')}: buổi 1 hiện tại + 10 phút, buổi cuối 05/01 năm Y+1`, 'Ghi danh 1 học viên mới; sau giờ buổi 1 GV_A điểm danh Có mặt', 'Mở lại màn tỉ lệ năm Y, rồi năm Y+1'],
  exp: [[4, 'M, N năm Y không đổi; năm Y+1 (nếu chọn được) M+1, N+1']], after: DON_LOP });

/* ═════════════ NHÓM XÃ, NGƯỠNG, KỲ TÍNH (STT 105) ═════════════ */
const DON_CH = 'trả nhóm xã và ngưỡng về đúng giá trị gốc đã ghi, đọc lại khớp; không khớp → CLEANUP_FAILED';
const PRE_CH = [QT, 'Ghi nhóm xã và toàn bộ ngưỡng gốc trước khi sửa; cấu hình áp dụng toàn tỉnh, chạy tuần tự', 'Thay đổi áp dụng từ kỳ được chọn (D-32): không ghi khác thì chọn kỳ hiện hành (năm học 2026–2027 / năm 2026); trả giá trị gốc cho đúng kỳ đó'];

G('UC-05 Cấu hình › [CL] Happy path');
T('CSCH', { ref: 'STT 105; TT 42 Đ5.8', name: 'Ngưỡng mặc định của ba nhóm đúng Thông tư 42', pri: 'P0', tech: 'CL', cov: 'Happy path',
  pre: [QT, 'Tỉnh chưa nâng ngưỡng. Chỉ được Blocked khi có văn bản/người quản trị xác nhận đã nâng; không có bằng chứng mà giá trị khác bảng expected → Failed'], data: 'Chỉ đọc',
  steps: ['Mở màn cấu hình ngưỡng và kỳ tính', 'Đọc ngưỡng chỉ số 3, 5, 6 của nhóm 1, 2, 3', 'Đọc kỳ tính chỉ số 3, 4, 6'],
  exp: [[2, 'Chỉ số 3: 5% / 3% / 2%; chỉ số 5: 70% / 50% / 30%; chỉ số 6: 30% / 20% / 10% (theo nhóm 1 / 2 / 3)'], [3, 'Chỉ số 3 theo năm học; chỉ số 4, 6 theo năm']] });
T('CSCH', { ref: 'STT 105; D-32', name: 'Gán nhóm cho xã, kết quả chỉ số dùng ngưỡng nhóm mới', pri: 'P0', tech: 'ST', cov: 'Happy path',
  pre: PRE_CH, data: 'Đổi nhóm xã của XA_A: gốc 1 → 2; gốc 2 hoặc 3 → 1. Ngưỡng mặc định nhóm 1: 5/70/30%, nhóm 2: 3/50/20%',
  steps: ['Mở cấu hình nhóm xã, gán xã của XA_A sang nhóm khác, lưu', 'Tải lại trang', 'Đăng nhập XA_A, mở kết quả chỉ số'],
  exp: [[2, 'Xã hiển thị nhóm mới'], [3, 'Áp ngưỡng chỉ số 3, 5, 6 của nhóm mới theo Test Data (tỉnh đã nâng thì theo giá trị cấu hình đã ghi). [ASSUMPTION] màn kết quả có hiện ngưỡng; không hiện → đối chiếu đạt/chưa đạt từng chỉ số với ngưỡng mới']], after: DON_CH });
T('CSCH', { ref: 'STT 105; D-21; D-32; D-35', name: 'Nâng ngưỡng cao hơn Thông tư được áp dụng vào tính chỉ số', pri: 'P0', tech: 'BVA', cov: 'Positive',
  pre: [...PRE_CH, ...PRE_CS3(1, 1), 'Ngưỡng chỉ số 3 nhóm 1 đang là 5%'],
  data: 'L − lượt(t−1) = 1; dân số 2027 = 20 → 5%; ngưỡng nhóm 1: 5 → 6',
  steps: [...BUOC_CS3(1, 20), 'QTHT_A sửa ngưỡng chỉ số 3 nhóm 1 thành 6, kỳ áp dụng = năm học 2026–2027, lưu', 'XA_A tải lại kết quả'],
  exp: [[4, '5%, Đạt'], [6, 'Chỉ số 3 vẫn 5%, so ngưỡng 6% → Chưa đạt']], after: `${DON_CH}; ${DON_CS3}` });

G('UC-05 Cấu hình › [BVA] Không thấp hơn mức Thông tư');
for (const [cs, nhom, min, duoi, pri] of [[3, 1, '5', '4', 'P0'], [3, 2, '3', '2', 'P1'], [3, 3, '2', '1', 'P1'], [5, 1, '70', '69', 'P1'], [5, 2, '50', '49', 'P2'], [5, 3, '30', '29', 'P2'], [6, 1, '30', '29', 'P1'], [6, 2, '20', '19', 'P2'], [6, 3, '10', '9', 'P2']]) {
  T('CSCH', { ref: 'STT 105; TT 42 Đ5.8', name: `Chặn ngưỡng chỉ số ${cs} nhóm ${nhom} = ${duoi}% (dưới mức ${min}%)`, pri, tech: 'BVA', cov: 'Boundary',
    pre: PRE_CH, data: `Nhập ${duoi}; đối chứng đúng mức ${min}`,
    steps: [`Sửa ngưỡng chỉ số ${cs} nhóm ${nhom} thành ${duoi}`, 'Lưu', 'Tải lại trang', `Sửa thành ${min}, lưu`],
    exp: [[2, 'Bị từ chối, có báo lỗi (chép nguyên văn)'], [3, 'Ngưỡng vẫn là giá trị gốc'], [4, `Lưu được ${min} (đúng biên hợp lệ)`]], after: DON_CH });
}
G('UC-05 Cấu hình › [DT] Quyền và kỳ cũ');
for (const [who, login] of [['Ban giám đốc', 'BGD_A'], ['Cán bộ UBND xã', 'XA_A'], ['Cán bộ Sở', 'SO_A']]) {
  T('CSCH', { ref: 'STT 105 (đối tượng: Quản trị hệ thống)', name: `${who} không sửa được nhóm xã và ngưỡng`, pri: 'P1', tech: 'DT', cov: 'Permission',
    pre: [`Có ${login}; ghi ngưỡng gốc`], data: 'URL màn cấu hình',
    steps: ['Đăng nhập QTHT_A, mở màn cấu hình ngưỡng, chép URL, đăng xuất', `Đăng nhập ${login}, tìm menu cấu hình`, 'Dán đường dẫn màn cấu hình trên domain của vai này (D-13); nếu form mở ra thì sửa ngưỡng chỉ số 3 nhóm 1 thành 6, lưu', 'Đăng nhập QTHT_A, xem ngưỡng'],
    exp: [[1, 'QTHT_A thấy form (đối chứng)'], [2, 'Không có menu cấu hình'], [3, 'Bị chặn: không mở được hoặc không lưu được'], [4, 'Ngưỡng giữ giá trị gốc']], after: DON_CH });
}
T('CSCH', { ref: 'STT 105; MVP chức năng #4; D-32', name: 'Đổi ngưỡng từ kỳ hiện hành thì kỳ cũ giữ ngưỡng và kết quả cũ', pri: 'P1', tech: 'ST', cov: 'State transition',
  pre: [...PRE_CH, 'Có năm học t−1 đã hiển thị kết quả chỉ số 3; không có → Blocked'], data: 'Nâng ngưỡng nhóm của xã thêm 1 điểm %',
  steps: ['XA_A ghi ngưỡng và kết quả chỉ số 3 năm t−1', 'QTHT_A nâng ngưỡng, chọn kỳ áp dụng = năm học 2026–2027, lưu', 'XA_A mở lại năm t−1 và năm t'],
  exp: [[3, 'Năm t dùng ngưỡng mới; năm t−1 giữ ngưỡng và kết quả đã ghi ở bước 1 (D-32)']], after: DON_CH });
T('CSCH', { ref: 'STT 105; D-32', name: 'Đổi nhóm xã chọn áp dụng từ kỳ sau thì kỳ hiện hành chưa đổi', pri: 'P1', tech: 'ST', cov: 'State transition',
  pre: [...PRE_CH.slice(0, 2), 'Màn cấu hình chọn được kỳ áp dụng là năm học 2027–2028; không chọn được → Blocked, ghi nhận'], data: 'Đổi nhóm xã của XA_A sang nhóm khác, kỳ áp dụng 2027–2028',
  steps: ['XA_A ghi nhóm, ngưỡng và kết quả chỉ số 3 của năm học 2025–2026 và 2026–2027', 'QTHT_A đổi nhóm xã, chọn kỳ áp dụng năm học 2027–2028, lưu', 'XA_A mở lại hai năm học đó'],
  exp: [[3, 'Cả hai năm học giữ nguyên nhóm, ngưỡng và kết quả như bước 1']], after: 'hủy thay đổi của kỳ 2027–2028 về nhóm gốc, đọc lại khớp; không khớp → CLEANUP_FAILED' });
