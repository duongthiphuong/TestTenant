// Sửa theo review Jordan vòng 1 (JORDAN-REVIEW_wave1_20261006.md) — QA chọn «tất cả» (#1–#42) ngày 2026-10-06.
// #1 (câu dọn), #18 (TAO_PHIEN), #19 (FX_PRE) sửa ở _chung.js / lph.js / ph.js; file này áp phần còn lại theo từng case.
// Case thêm mới nối cuối (K-06, không đánh số lại), nhóm mang hậu tố «(bổ sung review)» để không mở lại nhóm cũ.
const { DN_ADMIN, DN, TD_MOI, TEN, LANE_SEC, PENDING, SAN, sauCase, c, s, FX_PRE, PHONG, TAO_PHONG } = require('./_chung');

// ───────── tiện ích sửa ─────────
const parseExp = (str) => {
  const m = new Map();
  let key = null;
  for (const line of String(str).split('\n')) {
    const mm = line.match(/^(\d+(?:–\d+)?)\. (.*)$/);
    if (mm) { key = mm[1]; m.set(key, mm[2]); } else if (key) m.set(key, m.get(key) + '\n' + line);
  }
  return m;
};
const writeExp = (m) => [...m].map(([k, v]) => k + '. ' + v).join('\n');
const parseSteps = (str) => String(str).split('\n').map((l) => l.replace(/^\d+\. /, ''));

function remap(tc, map) {
  if (!/^\d+\. /.test(tc.expectedResult)) return;
  const m = parseExp(tc.expectedResult);
  const out = new Map();
  for (const [k, v] of m) out.set(map[k] !== undefined ? String(map[k]) : k, v);
  tc.expectedResult = writeExp(new Map([...out].sort((a, b) => parseInt(a[0], 10) - parseInt(b[0], 10))));
}
function addStep(tc, text) {
  const st = parseSteps(tc.steps);
  st.push(text);
  tc.steps = s(st);
  return st.length;
}
function setExp(tc, n, text) {
  const m = parseExp(tc.expectedResult);
  m.set(String(n), text);
  tc.expectedResult = writeExp(new Map([...m].sort((a, b) => parseInt(a[0], 10) - parseInt(b[0], 10))));
}
const appendExp = (tc, text) => { tc.expectedResult = tc.expectedResult + text; };
const addPre = (tc, line) => { tc.prerequisites = tc.prerequisites + '\n' + line; };

const MO_LPH = '- Mở menu «Quản lý phiên họp › Loại phiên họp» (`/admin/meetings/types`)';
const MO_PH = '- Mở menu «Quản lý phiên họp › Phòng họp» (`/admin/meetings/rooms`)';
const MO_KM = '- Mở menu «Quản lý phiên họp › Khách mời» (`/admin/meetings/guests`)';
const SC_LPH = sauCase('xóa các loại phiên họp «QA-AUTOTEST <MÃ> <RUN_ID>…» vừa tạo');
const SC_PH = sauCase('xóa các phòng họp «QA-AUTOTEST <MÃ>…» vừa tạo');
const SC_KM = sauCase('xóa các khách mời «QA-AUTOTEST <MÃ>…» vừa tạo');
const CHU_LPH = ' Phần chữ thông báo/popup: theo spec UI cũ, lệch thì làm như HKG_LPH_55 (chép nguyên văn, Blocked phần chữ, Q-HKG-51); phần hành vi vẫn chấm (R-32).';
const CHU_PH = ' Phần chữ thông báo/popup: theo spec UI cũ, lệch thì làm như HKG_PH_45 (chép nguyên văn, Blocked phần chữ, Q-HKG-51); phần hành vi vẫn chấm (R-32).';
const KHONG_DON = (ma) => '; nếu vẫn còn dòng «QA-AUTOTEST ' + ma + ' <RUN_ID>» (hệ lỡ tạo / xóa không thành) → Failed + Sau case: xóa dòng đó → tìm lại 0 dòng';

module.exports = function apply(sheets) {
  const { lph, ph, km } = sheets;
  const idx = (arr) => new Map(arr.map((x) => [x.id, x]));
  const L = idx(lph), P = idx(ph), K = idx(km);
  const put = (arr, map, tc) => { arr[arr.findIndex((x) => x.id === tc.id)] = tc; map.set(tc.id, tc); };
  const pick = (id) => L.get(id) || P.get(id) || K.get(id);

  // ── #9, #10, #30 · phân trang khoanh bằng tiền tố, cỡ trang N đọc từ LPH_10 ──
  const PRE_N = '- N = cỡ trang đọc được ở HKG_LPH_10 (Observed 10). HKG_LPH_10 Blocked → case này Blocked';
  const g11 = L.get('HKG_LPH_11').group;
  put(lph, L, c(g11, 'HKG_LPH_11', 'Đúng N bản ghi khớp bộ lọc → chỉ một trang, không có trang 2 (biên N)', 'P2', [DN_ADMIN, MO_LPH, PRE_N], TD_MOI + ' · N loại `QA-AUTOTEST LPH_11 <RUN_ID>-01` … `-N`',
    ['Tạo N loại theo Test Data', 'Gõ `QA-AUTOTEST LPH_11 <RUN_ID>` vào ô tìm → Enter', 'Đọc nhãn phân trang và nút trang sau'],
    { 3: 'Nhãn «1-N / N»; không có trang 2; nút › disable; ' + SC_LPH }, 'BVA', 'Boundary', 'checklist 15.1'));
  put(lph, L, c(g11, 'HKG_LPH_12', 'N+1 bản ghi khớp bộ lọc → trang 1 có N, trang 2 có 1 (biên N+1)', 'P2', [DN_ADMIN, MO_LPH, PRE_N], TD_MOI + ' · N+1 loại `QA-AUTOTEST LPH_12 <RUN_ID>-01` … `-(N+1)`',
    ['Tạo N+1 loại theo Test Data', 'Gõ `QA-AUTOTEST LPH_12 <RUN_ID>` → Enter', 'Đọc trang 1', 'Bấm trang «2»'],
    { 3: 'Trang 1 có N dòng, nhãn «1-N / N+1»', 4: 'Trang 2 có 1 dòng, nhãn «(N+1)-(N+1) / N+1»; ' + SC_LPH }, 'BVA', 'Boundary', 'checklist 15.1'));
  const l13 = L.get('HKG_LPH_13');
  l13.prerequisites = [DN_ADMIN, MO_LPH, '- Tự tạo 11 loại `QA-AUTOTEST LPH_13 <RUN_ID>-01…11` và lọc theo tiền tố đó (không dùng lại dữ liệu LPH_12 — R-34)'].join('\n');
  l13.testData = TD_MOI + ' · 11 loại `QA-AUTOTEST LPH_13 <RUN_ID>-01…11`';
  l13.steps = s(['Tạo 11 loại, gõ `QA-AUTOTEST LPH_13 <RUN_ID>` → Enter', 'Ở trang 1, quan sát nút ‹', 'Sang trang cuối, quan sát nút ›']);
  l13.expectedResult = '2. Nút ‹ disable\n3. Nút › disable; ' + SC_LPH;
  put(lph, L, c(L.get('HKG_LPH_16').group, 'HKG_LPH_16', 'Xóa bản ghi duy nhất của trang cuối → lưới tự lùi về trang trước, không hiện trang rỗng', 'P3', [DN_ADMIN, MO_LPH, PRE_N], TD_MOI + ' · N+1 loại `QA-AUTOTEST LPH_16 <RUN_ID>-01…`',
    ['Tạo N+1 loại theo Test Data', 'Gõ `QA-AUTOTEST LPH_16 <RUN_ID>` → Enter', 'Sang trang 2, bấm Xóa dòng duy nhất → Xác nhận'],
    { 3: 'Lưới về trang 1 với N dòng, nhãn «1-N / N», không hiện trang 2 rỗng; ' + SC_LPH }, 'BVA', 'Boundary', 'checklist 15.1'));
  put(ph, P, c(P.get('HKG_PH_08').group, 'HKG_PH_08', 'Có N+1 phòng khớp bộ lọc → trang 1 có N, trang 2 có 1 (biên N+1)', 'P2', [DN_ADMIN, MO_PH, PRE_N], TD_MOI + ' · 11 phòng `QA-AUTOTEST PH_08 <RUN_ID>-01…11`',
    ['Tạo 11 phòng theo Test Data', 'Gõ `QA-AUTOTEST PH_08 <RUN_ID>` → Enter', 'Đọc trang 1', 'Bấm trang 2'],
    { 3: 'Trang 1 có N dòng. ' + PENDING('Q-HKG-72', 'cỡ trang mặc định (Observed 10)'), 4: 'Trang 2 có 11 − N dòng; nhãn «(N+1)-11 / 11»; ' + SC_PH }, 'BVA', 'Boundary', 'CHPH_7 · Q-HKG-72'));
  const p10 = P.get('HKG_PH_10');
  p10.prerequisites = [DN_ADMIN, MO_PH, '- Tự tạo 11 phòng `QA-AUTOTEST PH_10 <RUN_ID>-01…11` và lọc theo tiền tố đó'].join('\n');
  p10.testData = TD_MOI + ' · 11 phòng `QA-AUTOTEST PH_10 <RUN_ID>-01…11`';
  p10.steps = s(['Tạo 11 phòng, gõ `QA-AUTOTEST PH_10 <RUN_ID>` → Enter', 'Ở trang 1 quan sát nút ‹', 'Sang trang cuối, quan sát nút ›']);
  p10.expectedResult = '2. ‹ disable\n3. › disable; ' + SC_PH;
  put(ph, P, c(P.get('HKG_PH_13').group, 'HKG_PH_13', 'Xóa phòng duy nhất của trang cuối → lưới lùi về trang trước', 'P3', [DN_ADMIN, MO_PH, PRE_N], TD_MOI + ' · N+1 phòng `QA-AUTOTEST PH_13 <RUN_ID>-01…`',
    ['Tạo N+1 phòng theo Test Data', 'Gõ `QA-AUTOTEST PH_13 <RUN_ID>` → Enter', 'Sang trang 2, Xóa phòng duy nhất → Xác nhận'],
    { 3: 'Lưới về trang 1 với N dòng, không hiện trang rỗng; ' + SC_PH }, 'BVA', 'Boundary', 'checklist 15.1'));
  [['HKG_LPH_05', 'HKG_LPH_04'], ['HKG_PH_04', 'HKG_PH_03'], ['HKG_KM_04', 'HKG_KM_03'], ['HKG_LPH_60', 'HKG_LPH_59'], ['HKG_LPH_123', 'HKG_LPH_59'], ['HKG_PH_53', 'HKG_PH_52'], ['HKG_KM_50', 'HKG_KM_49']].forEach(([id, dep]) =>
    addPre(pick(id), '- Nếu ' + dep + ' Failed/Blocked → case này Blocked (R-22)'));

  // ── #11 · tọa độ ngoài khoảng: Tên hợp lệ + Lưu + tìm lại (một giá trị sai mỗi case) ──
  const toaDo = (id, nhan, v, kep, ref) => {
    const tc = P.get(id);
    tc.testData = TD_MOI + ' · Tên ' + TEN(id.replace('HKG_', '')) + ' · ' + nhan + ' = `' + v + '`';
    tc.steps = s(['Bấm «Thêm mới»', 'Nhập Tên `QA-AUTOTEST ' + id.replace('HKG_', '') + ' <RUN_ID>`, ' + nhan + ' = `' + v + '`, bấm ra ngoài ô', 'Đọc giá trị trong ô và chữ dưới ô', 'Bấm Lưu', 'Gõ `QA-AUTOTEST ' + id.replace('HKG_', '') + ' <RUN_ID>` vào ô tìm → Enter']);
    tc.expectedResult = '3. Spec ' + ref + ': báo lỗi, không lưu — ' + PENDING('Q-HKG-58', 'Observed ô tự kẹp về ' + kep) + '\n5. Không có dòng nào, hoặc có dòng với ' + nhan + ' = ' + kep + ' (ghi lại); ' + nhan + ' lưu = ' + v + ' → Failed; ' + SC_PH;
  };
  toaDo('HKG_PH_73', 'Kinh độ', '180.0000001', '180', 'CHPH_64');
  toaDo('HKG_PH_74', 'Kinh độ', '-180.0000001', '-180', 'CHPH_64');
  toaDo('HKG_PH_75', 'Kinh độ', '200', '180', 'CHPH_64 «Vui lòng nhập kinh độ từ -180 đến 180 độ!»');
  toaDo('HKG_PH_82', 'Vĩ độ', '90.0000001', '90', 'CHPH_73');
  toaDo('HKG_PH_83', 'Vĩ độ', '-91', '-90', 'CHPH_73 «Vui lòng nhập vĩ độ từ -90 đến 90 độ!»');

  // ── #14 · người đã chọn không còn trong dropdown (LPH_62/65/71) ──
  const l102 = L.get('HKG_LPH_102');
  l102.expectedResult = '3. 2 thẻ `QA-AUTOTEST Thư ký`, `QA-AUTOTEST Hỗ trợ`; mở danh sách ô Thư ký: 2 người này **không còn** trong danh sách (LPH_62)';
  const l103 = L.get('HKG_LPH_103');
  const n103 = addStep(l103, 'Mở lại danh sách ô Người tham gia');
  setExp(l103, n103, '`QA-AUTOTEST Thành viên` và `Sở Tài chính` không còn trong danh sách (LPH_65)');
  const l105 = L.get('HKG_LPH_105');
  const n105 = addStep(l105, 'Mở lại danh sách ô Người hỗ trợ');
  setExp(l105, n105, '2 người đã chọn không còn trong danh sách (LPH_71)');

  // ── #15, #16, #17, #18 · CROSS và dữ liệu phòng tự tạo ──
  const SC_CROSS = sauCase('xóa theo thứ tự: phiên «QA-AUTOTEST <MÃ> <RUN_ID> PHIEN» → loại «QA-AUTOTEST <MÃ> <RUN_ID>…» → phòng «QA-AUTOTEST <MÃ> <RUN_ID> PH-…» → khách «QA-AUTOTEST <MÃ> <RUN_ID> KM»');
  put(lph, L, c(L.get('HKG_LPH_56').group, 'HKG_LPH_56', L.get('HKG_LPH_56').caseName, 'P0', [DN_ADMIN, MO_LPH], TD_MOI + ' · Tên ' + TEN('LPH_56') + ' · Mô tả `Họp giao ban QA` · Địa điểm ' + PHONG('LPH_56') + ' · Chủ trì `QA-AUTOTEST Chủ trì` · Thư ký `QA-AUTOTEST Thư ký` · Người tham gia `QA-AUTOTEST Thành viên` · Khách mời `QA-AUTOTEST LPH_56 <RUN_ID> KM` · Người hỗ trợ `QA-AUTOTEST Hỗ trợ`',
    [TAO_PHONG('LPH_56'), 'Ở «Khách mời» thêm khách `QA-AUTOTEST LPH_56 <RUN_ID> KM` (chỉ Họ và tên)', 'Quay lại Loại phiên họp → «Thêm mới»', 'Nhập Tên, Mô tả, chọn Địa điểm theo Test Data', 'Ở vùng thành phần chọn đúng 5 người/khách theo Test Data', 'Bấm «Lưu»', 'Tìm `QA-AUTOTEST LPH_56 <RUN_ID>` → bấm Sửa'],
    { 6: 'Toast «Thêm mới loại phiên họp thành công».' + CHU_LPH, 7: 'Modal Sửa hiển thị đúng Tên, Mô tả, Địa điểm, Trạng thái Hoạt động và đúng thẻ ở từng ô thành phần; ' + sauCase('xóa loại «QA-AUTOTEST LPH_56…» → phòng «QA-AUTOTEST LPH_56 PH-A…» → khách «QA-AUTOTEST LPH_56 KM…»') },
    'EP', 'Happy path', 'LPH_76'));
  const l118 = L.get('HKG_LPH_118');
  l118.testData = TD_MOI + ' · Tên ' + TEN('LPH_118') + ' · Mô tả `Mô tả 118` · Trạng thái Không hoạt động · Địa điểm ' + PHONG('LPH_118');
  l118.steps = s([TAO_PHONG('LPH_118'), 'Bấm «Thêm mới» → Tên = `QA-AUTOTEST LPH_118 <RUN_ID>`, Mô tả `Mô tả 118`, Địa điểm ' + PHONG('LPH_118') + ', Trạng thái Không hoạt động → Lưu', 'Tìm loại đó, bấm Sửa']);
  l118.expectedResult = '3. Tiêu đề «Sửa loại phiên họp»; mọi ô đúng giá trị đã lưu; ' + sauCase('xóa loại «QA-AUTOTEST LPH_118…» rồi phòng «QA-AUTOTEST LPH_118 PH-A…»');
  put(lph, L, c(L.get('HKG_LPH_120').group, 'HKG_LPH_120', 'Sửa đủ mọi trường (tên, mô tả, trạng thái, địa điểm, 5 thành phần) → mở lại đúng giá trị mới', 'P1', [DN_ADMIN, MO_LPH], TD_MOI + ' · Tên ' + TEN('LPH_120') + ' · phòng ' + PHONG('LPH_120', 'B') + ' · khách `QA-AUTOTEST LPH_120 <RUN_ID> KM`',
    [TAO_PHONG('LPH_120', 'B') + '; ở «Khách mời» thêm khách `QA-AUTOTEST LPH_120 <RUN_ID> KM`', 'Bấm «Thêm mới» → Tên = `QA-AUTOTEST LPH_120 <RUN_ID>` → Lưu', 'Sửa: Tên thêm ` Đã sửa`, Mô tả `Mô tả mới 120`, Trạng thái Không hoạt động, Địa điểm ' + PHONG('LPH_120', 'B') + ', Chủ trì `QA-AUTOTEST Chủ trì`, Thư ký `QA-AUTOTEST Thư ký`, Người tham gia `QA-AUTOTEST Thành viên`, Khách mời `QA-AUTOTEST LPH_120 <RUN_ID> KM`, Người hỗ trợ `QA-AUTOTEST Hỗ trợ` → Lưu', 'Mở Sửa lần nữa'],
    { 3: 'Toast chỉnh sửa thành công (LPH_81).' + CHU_LPH, 4: 'Mọi ô đúng giá trị mới; ' + sauCase('xóa loại «QA-AUTOTEST LPH_120…» → phòng «…PH-B…» → khách «QA-AUTOTEST LPH_120 KM…»') }, 'EP', 'Positive', 'LPH_81'));
  put(lph, L, c(L.get('HKG_LPH_126').group, 'HKG_LPH_126', L.get('HKG_LPH_126').caseName, 'P1', [DN_ADMIN, MO_LPH], TD_MOI + ' · phòng ' + PHONG('LPH_126', 'A') + ', ' + PHONG('LPH_126', 'B') + ' · loại có Địa điểm PH-A, Chủ trì `QA-AUTOTEST Chủ trì` · phiên dùng loại',
    [TAO_PHONG('LPH_126', 'A') + '; thêm tiếp phòng ' + PHONG('LPH_126', 'B'), 'Bấm «Thêm mới» → Tên = `QA-AUTOTEST LPH_126 <RUN_ID>`, Địa điểm ' + PHONG('LPH_126', 'A') + ', Chủ trì `QA-AUTOTEST Chủ trì` → Lưu', 'Mở «Phiên họp» → «Thêm mới» → Loại = LPH_126, Tiêu đề `QA-AUTOTEST LPH_126 <RUN_ID> PHIEN`, ngày giờ trong tuần chạy → Lưu; ghi Địa điểm/Chủ trì của phiên', 'Sửa loại: Mô tả `Đã sửa`, Địa điểm ' + PHONG('LPH_126', 'B') + ', Chủ trì `QA-AUTOTEST Thư ký` → Lưu', 'Mở Sửa phiên vừa tạo'],
    { 4: 'Toast chỉnh sửa thành công (LPH_82).' + CHU_LPH, 5: 'Địa điểm và Chủ trì của phiên giữ như bước 3, không đổi theo loại; ' + SC_CROSS }, 'DT', 'Cross-module', 'LPH_82'));
  put(lph, L, c(L.get('HKG_LPH_139').group, 'HKG_LPH_139', 'Thêm phiên chọn loại có đủ thông tin mặc định → tự điền Địa điểm + 5 vai thành phần', 'P1', [DN_ADMIN, MO_LPH], TD_MOI + ' · phòng ' + PHONG('LPH_139') + ' · khách `QA-AUTOTEST LPH_139 <RUN_ID> KM` · loại có Địa điểm PH-A, Chủ trì `QA-AUTOTEST Chủ trì`, Thư ký `QA-AUTOTEST Thư ký`, Người tham gia `QA-AUTOTEST Thành viên`, Khách mời = khách trên, Người hỗ trợ `QA-AUTOTEST Hỗ trợ`',
    [TAO_PHONG('LPH_139') + '; ở «Khách mời» thêm khách `QA-AUTOTEST LPH_139 <RUN_ID> KM`', 'Bấm «Thêm mới» loại → Tên = `QA-AUTOTEST LPH_139 <RUN_ID>`, Địa điểm và 5 vai theo Test Data → Lưu', 'Mở «Phiên họp» → «Thêm mới», chọn Loại = LPH_139', 'Đọc ô Địa điểm và thành phần tham dự', 'Nhập Tiêu đề `QA-AUTOTEST LPH_139 <RUN_ID> PHIEN`, ngày giờ hợp lệ → Lưu', 'Mở Sửa phiên'],
    { 4: 'Địa điểm = phòng PH-A; thành phần đủ 5 vai đúng người: Chủ trì, Thư ký, Người tham gia, Khách mời, Người hỗ trợ (LPH_102)', 6: 'Phiên lưu đúng các giá trị đó; ' + SC_CROSS }, 'CROSS-B', 'Cross-module', 'LPH_102'));
  put(lph, L, c(L.get('HKG_LPH_140').group, 'HKG_LPH_140', 'Phiên Bản nháp đổi sang loại khác có mặc định → theo loại mới, giữ thành phần loại mới không có', 'P1', [DN_ADMIN, MO_LPH], TD_MOI + ' · phòng PH-A, PH-B · loại A = PH-A, Chủ trì `QA-AUTOTEST Chủ trì`, Người tham gia `QA-AUTOTEST Thành viên` · loại B = PH-B, Chủ trì `QA-AUTOTEST Thư ký`, **Người tham gia để trống** · phiên dùng A',
    [TAO_PHONG('LPH_140', 'A') + '; thêm tiếp phòng ' + PHONG('LPH_140', 'B'), 'Thêm loại `QA-AUTOTEST LPH_140 <RUN_ID> A` theo Test Data → Lưu', 'Thêm loại `QA-AUTOTEST LPH_140 <RUN_ID> B` theo Test Data → Lưu', '«Phiên họp» → «Thêm mới», Loại = A, Tiêu đề `QA-AUTOTEST LPH_140 <RUN_ID> PHIEN`, ngày giờ trong tuần chạy → Lưu', 'Sửa phiên, đổi Loại = B', 'Lưu, mở lại'],
    { 5: 'Địa điểm = phòng PH-B; Chủ trì = `QA-AUTOTEST Thư ký`; Người tham gia vẫn `QA-AUTOTEST Thành viên` (LPH_105 «giữ nguyên … nếu loại mới không có»)', 6: 'Phiên lưu theo loại B, giữ Người tham gia; ' + SC_CROSS }, 'CROSS-B', 'Cross-module', 'LPH_103, LPH_105'));
  const l141 = L.get('HKG_LPH_141');
  l141.testData = TD_MOI + ' · phòng ' + PHONG('LPH_141', 'A') + ', ' + PHONG('LPH_141', 'B') + ' · loại A (Địa điểm PH-A), loại B (Địa điểm PH-B)';
  l141.steps = s([TAO_PHONG('LPH_141', 'A') + '; thêm tiếp phòng ' + PHONG('LPH_141', 'B'), 'Thêm loại `QA-AUTOTEST LPH_141 <RUN_ID> A`, Địa điểm PH-A → Lưu', 'Thêm loại `QA-AUTOTEST LPH_141 <RUN_ID> B`, Địa điểm PH-B → Lưu', '«Phiên họp» → «Thêm mới», chọn Loại A, rồi đổi sang B', 'Nhập Tiêu đề `QA-AUTOTEST LPH_141 <RUN_ID> PHIEN` → Lưu, mở lại']);
  l141.expectedResult = '4. Địa điểm = phòng PH-B (LPH_104)\n5. Phiên lưu theo loại B; ' + SC_CROSS;

  // ── #19 · tiên quyết sinh fixture + WEBP/GIF chưa có ──
  [...lph, ...ph, ...km].forEach((tc) => { if (/shared\/upload-fixtures/.test(tc.testData)) addPre(tc, FX_PRE); });
  const p89 = P.get('HKG_PH_89');
  p89.testData = '`valid_webp` — chưa có trong `shared/upload-fixtures`; bổ sung vào `gen-upload-testdata.js` (D-03, dùng chung). Chưa có file → Blocked';
  const k113 = K.get('HKG_KM_113');
  k113.testData = '`valid_webp`, `valid_gif` — chưa có trong `shared/upload-fixtures`; bổ sung vào `gen-upload-testdata.js` (D-03). Chưa có file → Blocked';

  // ── #20 · SĐT sai: Họ và tên có giá trị, chữ lỗi trỏ KM_68 ──
  [['65', '09+12345678'], ['66', '0912345678+'], ['67', '++84912345678'], ['69', '-0912345678'], ['70', '2,5'], ['71', '0912 345 678']].forEach(([n, v]) => {
    const tc = K.get('HKG_KM_' + n);
    tc.steps = s(['Bấm «Thêm mới»', 'Nhập Họ và tên `QA-AUTOTEST KM_' + n + ' <RUN_ID>`, SĐT `' + v + '` → Lưu']);
    tc.expectedResult = '2. Chữ đỏ dưới ô SĐT (chữ: xem HKG_KM_68); không lưu; nếu lại lưu được → Failed + ' + sauCase('xóa khách «QA-AUTOTEST KM_' + n + '…»');
  });

  // ── #21 · tên đầy đủ cho LPH_83…88 ──
  ['83', '84', '85', '86', '88'].forEach((n) => {
    const tc = L.get('HKG_LPH_' + n);
    tc.steps = tc.steps.replace('Nhập Tên ' + 'LPH_' + n + ',', 'Nhập Tên `QA-AUTOTEST LPH_' + n + ' <RUN_ID>`,').replace('Nhập Tên LPH_' + n, 'Nhập Tên `QA-AUTOTEST LPH_' + n + ' <RUN_ID>`');
    tc.testData = tc.testData + ' · Tên ' + TEN('LPH_' + n);
  });

  // ── #22 · bản ghi không có tiền tố QA-AUTOTEST ──
  [['HKG_LPH_63', '063'], ['HKG_PH_56', '056'], ['HKG_KM_55', '055']].forEach(([id, suf]) => {
    const tc = pick(id);
    tc.expectedResult = tc.expectedResult.replace(/Sau case:[^]*$/, 'Sau case: gõ `<RUN_ID>' + suf + '` vào ô tìm → Xóa dòng đó → tìm lại 0 dòng; không xóa được → CLEANUP_FAILED');
  });
  const l80 = L.get('HKG_LPH_80');
  l80.steps = s(['Ghi tổng M', 'Bấm «Thêm mới»', 'Dán 3 ký tự U+00A0 vào Tên → Lưu', 'Xóa, dán 3 ký tự U+200B → Lưu', 'Đọc tổng sau']);
  l80.expectedResult = PENDING('Q-HKG-78', 'khoảng trắng đặc biệt có bị coi là trống') + '; ' + SAN + '; nếu tổng sau > M → bản ghi mới tạo: mở trang có bản ghi mới nhất (thứ tự ở HKG_LPH_09), Xóa → tổng về M; không xóa được → CLEANUP_FAILED';

  // ── #23 · PENDING đúng mã (câu hỏi mở rộng ghi ở pending/) ──
  const p105 = P.get('HKG_PH_105');
  p105.expectedResult = '3. Không có dòng nào. Form sau F5: ' + PENDING('Q-HKG-55', 'CHPH_43 giữ màn vs LPH_79 đóng popup');

  // ── #24 · emoji / xuống dòng → câu hỏi mới Q-HKG-85 ──
  const Q85 = PENDING('Q-HKG-85', 'tên có emoji (ký tự 4 byte) hoặc xuống dòng/tab được lưu hay báo lỗi') + '; sàn chấm được: không 5xx; nếu lưu thì ký tự hiển thị nguyên, không thành `?` hay ô vuông; nếu báo lỗi thì chữ lỗi hiện dưới ô';
  [['HKG_LPH_65', SC_LPH], ['HKG_PH_58', SC_PH], ['HKG_KM_56', SC_KM], ['HKG_LPH_72', SC_LPH]].forEach(([id, sc]) => { pick(id).expectedResult = Q85 + '; ' + sc; });

  // ── #25 · KM_89 chuỗi biên cụ thể, kỹ thuật EG ──
  const k89 = K.get('HKG_KM_89');
  k89.testData = TD_MOI + ' · A: `a+tag.km89.<RUN_ID>@example.com` · B: `a` lặp 64 lần + `@example.com` (kiểm DevTools `$0.value.split(\'@\')[0].length` = 64) · C: `a` lặp 65 lần + `@example.com` · D: email giống A';
  k89.technique = 'EG';

  // ── #26 · bấm biểu tượng tìm kiếm thay vì Enter ──
  [['HKG_LPH_37', 'LPH_37', 'LPH_8–12'], ['HKG_PH_31', 'PH_31', 'CHPH_8'], ['HKG_KM_28', 'KM_28', 'Observed']].forEach(([id, ma, ref]) => {
    const tc = pick(id);
    tc.caseName = 'Bấm biểu tượng tìm kiếm (không nhấn Enter) → ra đúng bản ghi';
    const st = parseSteps(tc.steps);
    tc.steps = s([st[0], 'Gõ `QA-AUTOTEST ' + ma + ' <RUN_ID>` vào ô tìm, **không** nhấn Enter, bấm biểu tượng kính lúp ở cuối ô']);
    tc.expectedResult = '2. Lọc còn đúng dòng ' + ma + '; UI không có biểu tượng → ghi nhận, Blocked phần này; ' + (ma.startsWith('LPH') ? SC_LPH : ma.startsWith('PH') ? SC_PH : SC_KM);
    tc.ref = ref;
  });

  // ── #28 · probe không ngưỡng → EG ──
  ['HKG_LPH_41', 'HKG_PH_36', 'HKG_KM_33', 'HKG_LPH_88', 'HKG_KM_96', 'HKG_KM_115'].forEach((id) => { pick(id).technique = 'EG'; });
  appendExp(K.get('HKG_KM_115'), '; 5MB+1B chỉ là mẫu ảnh lớn có sẵn, không phải ngưỡng iMeeting');

  // ── #31 · XSS có RUN_ID ──
  [['HKG_LPH_146', 'LPH_146'], ['HKG_PH_126', 'PH_126'], ['HKG_KM_130', 'KM_130']].forEach(([id, ma]) => {
    const tc = pick(id);
    tc.testData = tc.testData.replace('QA-AUTOTEST ' + ma + ' <img', 'QA-AUTOTEST ' + ma + ' <RUN_ID> <img');
  });

  // ── #32 · API trái quyền ──
  const API_PRE = ['- Có phiên `thanh_vien` ở trình duyệt thứ hai', '- Mở DevTools › Network, tick Preserve log trước bước 1 (R-17)'];
  [['HKG_LPH_145', false], ['HKG_PH_125', false], ['HKG_KM_129', true]].forEach(([id, pii]) => {
    const tc = pick(id);
    tc.prerequisites = [DN_ADMIN, LANE_SEC, ...API_PRE].join('\n');
    tc.steps = tc.steps.replace(/Thay token bằng (token )?của `thanh_vien`/, 'Lấy header Authorization (hoặc cookie phiên) từ một request bất kỳ của trình duyệt `thanh_vien`, thay vào cURL');
    tc.expectedResult = tc.expectedResult.replace(/HTTP 401\/403(, không trả dữ liệu SĐT\/email)?/g, 'Mã 4xx (kỳ vọng 403), ghi mã thực tế; KHÔNG được 2xx' + (pii ? '; thân phản hồi không chứa SĐT/email' : ''));
  });

  // ── #34 · thông báo xóa phòng ──
  setExp(P.get('HKG_PH_120'), 5, 'Thông báo «Xóa các phòng họp vừa chọn thành công» (CHPH_163; chữ: xem HKG_PH_45)');
  setExp(P.get('HKG_PH_116'), 3, 'Thông báo xóa thành công — chữ: ' + PENDING('Q-HKG-69', 'chữ thông báo xóa (mở rộng sang Phòng họp)'));

  // ── #35, #36 ──
  setExp(L.get('HKG_LPH_28'), 2, 'Số yêu cầu tải danh sách N ≤ 5 (không nhân bản quá số lần bấm); không yêu cầu nào 4xx/5xx; ghi N vào evidence');
  setExp(L.get('HKG_LPH_54'), 3, 'Loại được lưu (toast, modal đóng) theo checklist 1; Enter không lưu → Failed kèm ảnh; ' + SC_LPH);

  // ── #37 · chữ chưa quan sát ──
  const k35 = K.get('HKG_KM_35');
  const n35 = addStep(k35, 'Mở droplist Trạng thái');
  setExp(k35, n35, 'Hoạt động · Không hoạt động; không trùng');
  ['HKG_KM_35', 'HKG_KM_43', 'HKG_KM_90', 'HKG_KM_122'].forEach((id) => appendExp(pick(id), ' (chữ chưa quan sát: chép nguyên văn nếu khác, không chấm Failed phần chữ)'));

  // ── #38 ──
  const l106 = L.get('HKG_LPH_106');
  l106.steps = s(['Bấm «Thêm mới»', 'Ô Thư ký chọn `QA-AUTOTEST Thư ký`, `QA-AUTOTEST Hỗ trợ`, `QA-AUTOTEST Thành viên`', 'Bấm x trên thẻ `QA-AUTOTEST Hỗ trợ`', 'Mở danh sách ô Thư ký']);
  const l110 = L.get('HKG_LPH_110');
  l110.steps = s(['Bấm «Thêm mới»', 'Ô Người tham gia chọn 7 người `QA-AUTOTEST <vai trò>` (D-22) và 3 đơn vị «Sở Thông tin và Truyền thông», «Sở Tài nguyên và Môi trường», «Phòng Hành chính - Tổ chức»']);
  l110.testData = 'Fixture D-22: 7 user `QA-AUTOTEST <vai trò>` + 3 đơn vị đang có';

  // ── #39 · chấm theo spec, lệch thì PENDING ──
  pick('HKG_LPH_42').expectedResult = '3. Chấm theo spec LPH_17 (ô tìm trống, lưới đủ danh sách); lệch → chép nguyên văn, Blocked, gắn Q-HKG-55; ' + SC_LPH;
  pick('HKG_PH_32').expectedResult = '3. Chấm theo spec CHPH_17 (giữ nguyên từ khóa và kết quả); lệch → chép nguyên văn, Blocked, gắn Q-HKG-55; ' + SC_PH;
  pick('HKG_KM_24').expectedResult = '2. Chấm theo spec LPH_9 (tìm không dấu ra có dấu, cùng khung); lệch → chép nguyên văn, Blocked, gắn Q-HKG-76; ' + SC_KM;

  // ── #40, #41 ──
  const p119 = P.get('HKG_PH_119');
  p119.ref = p119.ref + ' · thuộc UC-06 An toàn, giữ ID theo blueprint';
  const p118 = P.get('HKG_PH_118');
  p118.ref = 'CHPH_164 (spec chỉ có cho xóa nhiều)';
  setExp(p118, 3, 'Thông báo chặn xóa — chép nguyên văn; spec CHPH_164 «Phòng họp này đang được sử dụng cho, không thể xóa!» có lỗi câu, không chấm Failed phần chữ (R-20)');

  // ── #8 · giá trị bị rơi ──
  const k98 = K.get('HKG_KM_98');
  k98.caseName = 'Chọn ngày sinh 20/10/1990 → Lưu → mở Sửa thấy đúng ngày';
  k98.priority = 'P2';
  k98.testData = TD_MOI + ' · khách ' + TEN('KM_98') + ' · 20/10/1990';
  k98.steps = s(['Bấm «Thêm mới»', 'Nhập Họ và tên `QA-AUTOTEST KM_98 <RUN_ID>`, chọn Ngày sinh 20/10/1990 trên lịch → Lưu', 'Mở Sửa']);
  k98.expectedResult = '3. Ô Ngày sinh hiện đúng 20/10/1990; ' + SC_KM;
  k98.coverage = 'Positive';
  const k95 = K.get('HKG_KM_95');
  const n95 = addStep(k95, 'Xóa ô, gõ `2009/04/12`, bấm ra ngoài ô');
  setExp(k95, n95, 'Ô Ngày sinh xóa trống sau khi rời ô; không bắt buộc thông báo lỗi. QA duyệt mục #49 ngày 19/10/2026.');
  const l66 = L.get('HKG_LPH_66');
  l66.caseName = 'Tên là chuỗi dễ hiểu nhầm `null` / `undefined` / `O\'Brien` / `Anh-Tuấn` → lưu đúng như nhập';
  l66.testData = l66.testData.replace('3 loại:', '4 loại:').replace('`QA-AUTOTEST LPH_66 O\'Brien`', '`QA-AUTOTEST LPH_66 undefined`, `QA-AUTOTEST LPH_66 O\'Brien`');
  l66.steps = l66.steps.replace('Thêm lần lượt 3 loại', 'Thêm lần lượt 4 loại');
  l66.expectedResult = l66.expectedResult.replace('Đủ 3 dòng', 'Đủ 4 dòng');

  // ── #12 · khớp số kỳ vọng với số bước ──
  const R12 = {
    HKG_LPH_61: { 2: 3 }, HKG_LPH_69: { 2: 3, 3: 4 }, HKG_LPH_92: { 1: 2, 2: 3 }, HKG_LPH_97: { 1: 2, 2: 3 }, HKG_LPH_99: { 2: 3, 4: 5 },
    HKG_LPH_105: { 2: 3 }, HKG_LPH_106: { 2: 3, 3: 4 },
    HKG_PH_49: { 2: 3, 4: 5 }, HKG_PH_62: { 2: 3, 3: 4 }, HKG_PH_68: { 2: 3 }, HKG_PH_76: { 1: 2, 2: 3, 3: 4 }, HKG_PH_84: { 1: 2, 2: 3, 3: 4 },
    HKG_PH_86: { 1: 2, 2: 3 }, HKG_PH_87: { 1: 2, 3: 4 }, HKG_PH_88: { 2: 3 }, HKG_PH_89: { 2: 3 }, HKG_PH_90: { 2: 3 }, HKG_PH_99: { 2: 3, 3: 4, 4: 5 },
    HKG_KM_74: { 2: 3 }, HKG_KM_90: { 1: 2, 2: 3 }, HKG_KM_97: { 2: 3, 3: 4 }, HKG_KM_101: { 1: 2, 2: 3, 3: 4 }, HKG_KM_102: { 1: 2, 2: 3 },
    HKG_KM_103: { 2: '2–3' }, HKG_KM_107: { 1: 2, 2: 3 }, HKG_KM_109: { 2: 3, 3: 4 }, HKG_KM_111: { 1: 2, 3: 4 }, HKG_KM_112: { 2: 3 }, HKG_KM_119: { 3: 4 },
  };
  // LPH_106 đã viết lại bước ở #38 (4 bước) → kỳ vọng 3 (2 thẻ), 4 (về danh sách)
  for (const [id, map] of Object.entries(R12)) remap(pick(id), map);
  // LPH_71: thêm bước mở lại; LPH_89: tách thanh cuộn / kéo giãn
  const l71 = L.get('HKG_LPH_71');
  remap(l71, { 2: 3 });
  const n71 = addStep(l71, 'Mở Sửa, đếm độ dài ô Tên');
  const m71 = parseExp(l71.expectedResult);
  const v3 = m71.get('3') || '';
  m71.set('3', 'Lưu thành công');
  m71.set(String(n71), 'Độ dài = 256, ' + v3.replace(/^Lưu thành công, mở lại /, ''));
  l71.expectedResult = writeExp(m71);
  const l89 = L.get('HKG_LPH_89');
  l89.expectedResult = '2. Có thanh cuộn dọc\n3. Ô kéo giãn được nếu thiết kế cho phép (Observed có tay kéo)';

  // ── #29 · bỏ hành động khỏi cột Kết quả, thêm bước «Hủy» ──
  const R29 = ['HKG_LPH_70', 'HKG_LPH_89', 'HKG_LPH_138', 'HKG_PH_48', 'HKG_PH_63', 'HKG_PH_92', 'HKG_PH_93', 'HKG_PH_95', 'HKG_PH_98', 'HKG_KM_60', 'HKG_KM_74', 'HKG_KM_107', 'HKG_KM_113', 'HKG_KM_114', 'HKG_KM_115', 'HKG_KM_125', 'HKG_KM_126'];
  R29.forEach((id) => {
    const tc = pick(id);
    tc.expectedResult = tc.expectedResult
      .replace(/[;,]?\s*đóng (form )?bằng (nút )?Hủy;?/g, ';')
      .replace(/[;,]?\s*không lưu phiên \(Hủy\);?/g, ';')
      .replace(/;\s*;/g, ';')
      .replace(/;\s*$/, '')
      .replace(/\(\s*;\s*/g, '(');
    addStep(tc, 'Bấm «Hủy»');
  });

  // ── #33 · nhánh dọn khi hệ lỡ tạo / xóa không thành ──
  ['HKG_LPH_112', 'HKG_LPH_113', 'HKG_LPH_114', 'HKG_LPH_115', 'HKG_PH_103', 'HKG_PH_104', 'HKG_PH_105', 'HKG_KM_119', 'HKG_KM_120', 'HKG_LPH_130', 'HKG_LPH_133', 'HKG_LPH_137', 'HKG_PH_116', 'HKG_PH_120'].forEach((id) =>
    appendExp(pick(id), KHONG_DON(id.replace('HKG_', ''))));

  // ── #13 · chữ toast/popup: case gốc LPH_55, PH_45 ──
  appendExp(L.get('HKG_LPH_55'), '. **Case gốc chữ thông báo Loại phiên họp:** chữ lấy theo spec UI cũ (LPH_75); khác thì chép nguyên văn vào evidence, phần chữ Blocked, gắn Q-HKG-51 (mở rộng sang chữ toast/popup/trùng tên); hành vi (modal đóng, dòng mới) vẫn chấm');
  appendExp(P.get('HKG_PH_45'), '. **Case gốc chữ thông báo Phòng họp:** chữ lấy theo spec UI cũ (CHPH_91); khác thì chép nguyên văn, phần chữ Blocked, gắn Q-HKG-51; hành vi vẫn chấm');
  ['HKG_LPH_57', 'HKG_LPH_73', 'HKG_LPH_75', 'HKG_LPH_119', 'HKG_LPH_122', 'HKG_LPH_124', 'HKG_LPH_130', 'HKG_LPH_133', 'HKG_LPH_135'].forEach((id) => appendExp(pick(id), '.' + CHU_LPH));
  ['HKG_PH_46', 'HKG_PH_64', 'HKG_PH_66', 'HKG_PH_108', 'HKG_PH_111', 'HKG_PH_114'].forEach((id) => appendExp(pick(id), '.' + CHU_PH));

  // ───────── Case bổ sung (nối cuối) ─────────
  const GPH = (uc) => uc + ' (bổ sung review)';
  const tPH = (ma) => 'Bấm «Thêm mới» → Tên phòng = `QA-AUTOTEST ' + ma + ' <RUN_ID>` → Lưu';
  const tKM = (ma, x = '') => 'Bấm «Thêm mới» → Họ và tên = `QA-AUTOTEST ' + ma + ' <RUN_ID>`' + x + ' → Lưu';
  const timPH = (ma) => 'Gõ `QA-AUTOTEST ' + ma + ' <RUN_ID>` vào ô «Tìm theo tên, mã phòng» → Enter';
  const timKM = (ma) => 'Gõ `QA-AUTOTEST ' + ma + ' <RUN_ID>` vào ô «Tìm theo tên, số điện thoại, email» → Enter';
  const PP = [DN_ADMIN, MO_PH];
  const PK = [DN_ADMIN, MO_KM];

  // #4 — Phòng họp PH_127…138
  const g4a = GPH('UC-01 Danh sách › [CL] Làm mới & droplist');
  const g4b = GPH('UC-03 Thêm mới · UC-04 Sửa › [CL/EG] Form, popup & xung đột');
  ph.push(
    c(g4a, 'HKG_PH_127', 'Phòng bị sửa ở tab khác → bấm Làm mới hiện dữ liệu mới nhất', 'P2', PP, TD_MOI + ' · phòng ' + TEN('PH_127'),
      [tPH('PH_127'), 'Mở tab 2 cùng màn, sửa Kinh độ phòng đó = `106` → Lưu', 'Quay lại tab 1, bấm «Làm mới»'], { 3: 'Dòng ở tab 1 hiện Kinh độ 106; ' + SC_PH }, 'CL', 'Positive', 'checklist 13.3 · ← LPH_26'),
    c(g4a, 'HKG_PH_128', 'Đang check dòng rồi bấm Làm mới — giữ hay bỏ check (ghi nhận)', 'P3', PP, '—',
      ['Chọn dòng 1 và 2', 'Bấm «Làm mới»'], PENDING('Q-HKG-74', 'giữ/bỏ check sau Làm mới') + '; ' + SAN, 'CL', 'Business rule', 'checklist 13.3 · ← LPH_27'),
    c(g4a, 'HKG_PH_129', 'Bấm Làm mới liên tục 5 lần → không lỗi, không gửi yêu cầu chồng', 'P3', [...PP, '- Mở DevTools › Network, tick Preserve log trước khi bấm (R-17)'], '—',
      ['Bấm «Làm mới» 5 lần thật nhanh', 'Đếm yêu cầu tải danh sách trong Network'], { 1: 'Không toast lỗi', 2: 'Số yêu cầu N ≤ 5, không yêu cầu nào 4xx/5xx; ghi N' }, 'EG', 'Error handling', 'checklist 13.3 · ← LPH_28'),
    c(g4a, 'HKG_PH_130', 'Droplist lọc Trạng thái: mở/đóng bằng click ngoài, Esc, đổi sang giá trị khác', 'P3', PP, '—',
      ['Mở droplist, bấm ra vùng trống', 'Mở droplist, nhấn Esc', 'Chọn Hoạt động, rồi mở lại chọn Không hoạt động'], { 1: 'Danh sách đóng, giá trị không đổi', 2: 'Như bước 1', 3: 'Droplist hiện «Không hoạt động», lưới lọc theo giá trị mới' }, 'CL', 'Positive', 'checklist 3 · ← LPH_49'),
    c(g4b, 'HKG_PH_131', 'Nhấn F5 khi đang sửa phòng → giữ giá trị cũ', 'P3', PP, TD_MOI + ' · phòng ' + TEN('PH_131'),
      [tPH('PH_131'), 'Sửa, Kinh độ = `50`', 'Nhấn F5', 'Mở Sửa'], { 4: 'Kinh độ trống như lúc tạo; ' + SC_PH }, 'CL', 'Negative', 'CHPH_108 · ← LPH_128'),
    c(g4b, 'HKG_PH_132', 'Esc / bấm ra ngoài modal khi đang nhập dở — ghi nhận', 'P3', PP, 'Tên ' + TEN('PH_132'),
      ['Bấm «Thêm mới», nhập Tên', 'Nhấn Esc', 'Mở lại, nhập Tên, bấm vùng tối ngoài modal', timPH('PH_132')], PENDING('Q-HKG-68', 'đóng mất dữ liệu hay hỏi') + '; không được tạo bản ghi' + KHONG_DON('PH_132'), 'CL', 'Business rule', 'checklist 14 · ← LPH_114'),
    c(g4b, 'HKG_PH_133', 'Bấm Back trình duyệt sau khi Lưu → không tạo phòng trùng', 'P2', PP, TD_MOI + ' · phòng ' + TEN('PH_133'),
      [tPH('PH_133'), 'Bấm Back của trình duyệt', 'Bấm Forward, quay lại màn Phòng họp', timPH('PH_133')], { 4: 'Đúng 1 dòng; ' + SC_PH }, 'EG', 'Error handling', 'checklist 1 · ← LPH_117'),
    c(g4b, 'HKG_PH_134', 'Đóng popup xóa phòng bằng X / Esc / bấm ra ngoài — ghi nhận', 'P3', PP, TD_MOI + ' · phòng ' + TEN('PH_134'),
      [tPH('PH_134'), 'Bấm Xóa → bấm X của popup (nếu có)', 'Bấm Xóa → Esc', 'Bấm Xóa → bấm vùng tối'], PENDING('Q-HKG-68', 'X/Esc/click ngoài popup có như Hủy') + '; phòng phải còn nguyên; ' + SC_PH, 'ST', 'Business rule', 'checklist 14 · ← LPH_132'),
    c(g4b, 'HKG_PH_135', 'Xóa thật hay xóa mềm — tạo lại phòng cùng tên ngay sau khi xóa (ghi nhận)', 'P2', PP, TD_MOI + ' · phòng ' + TEN('PH_135'),
      [tPH('PH_135'), 'Xóa phòng đó → Xác nhận', tPH('PH_135')], PENDING('Q-HKG-73', 'xóa thật/mềm') + '; ' + SAN + '; ' + SC_PH, 'ST', 'Business rule', 'checklist 18 · ← LPH_134'),
    c(g4b, 'HKG_PH_136', 'Hai tab cùng xóa một phòng → tab thứ hai báo không còn tồn tại, không lỗi 500', 'P2', PP, TD_MOI + ' · phòng ' + TEN('PH_136'),
      [tPH('PH_136'), 'Tab 1 và tab 2 cùng tìm phòng đó', 'Tab 1: Xóa → Xác nhận', 'Tab 2: Xóa → Xác nhận'], { 4: 'Tab 2 báo không còn tồn tại (ghi nguyên văn), không 5xx; Làm mới không còn dòng' + KHONG_DON('PH_136') }, 'EG', 'Error handling', 'checklist 18 · ← LPH_137'),
    c(g4b, 'HKG_PH_137', 'Hai tab cùng sửa một phòng — ghi nhận ghi đè hay báo xung đột', 'P3', PP, TD_MOI + ' · phòng ' + TEN('PH_137'),
      [tPH('PH_137'), 'Tab 1 và tab 2 cùng mở Sửa phòng đó', 'Tab 1: Kinh độ `10` → Lưu', 'Tab 2: Kinh độ `20` → Lưu', 'Làm mới ở tab 1, mở Sửa'], PENDING('Q-HKG-81', 'ghi đè hay báo xung đột') + '; ' + SAN + '; ' + SC_PH, 'EG', 'Business rule', 'checklist 18 · ← LPH_129'),
    c(g4b, 'HKG_PH_138', 'Sửa xóa trống Tên phòng → báo lỗi bắt buộc, không lưu', 'P1', [...PP, '- Nếu HKG_PH_52 Failed/Blocked → case này Blocked (R-22)'], TD_MOI + ' · phòng ' + TEN('PH_138'),
      [tPH('PH_138'), 'Sửa, xóa hết Tên → Lưu'], { 2: 'Cùng lỗi như HKG_PH_52; phòng giữ tên cũ; ' + SC_PH }, 'CL', 'Validation', 'CHPH_111 · ← LPH_123'),
  );
  // #6 — G1 cho Phòng họp
  const g6 = (sheet) => GPH('UC-07 Hỏi QA chung › [EG] Yêu cầu phi chức năng (' + sheet + ')');
  const g1 = (arr, pfx, from, route, pre, sheet) => {
    const base = ['HKG_LPH_151', 'HKG_LPH_152', 'HKG_LPH_153'].map((id) => L.get(id));
    base.forEach((b, i) => arr.push({ ...b, group: g6(sheet), id: pfx + (from + i), prerequisites: pre.join('\n'), steps: b.steps.replace(/HKG_LPH_01, HKG_LPH_55/, pfx + '01, ' + pfx + (pfx.includes('PH') ? '45' : '46')), caseName: b.caseName + ' — ' + sheet, ref: b.ref + ' · ' + route }));
  };
  g1(ph, 'HKG_PH_', 139, '/admin/meetings/rooms', PP, 'Phòng họp');

  // #3, #5, #6, #7, #8 — Khách mời KM_131…149
  const g3 = GPH('UC-05 Xóa › [ST] Xóa hàng loạt khách mời');
  const g5 = GPH('UC-01…05 › [CL/EG] Làm mới, form, popup & sửa');
  const SC_KM_PHIEN = sauCase('xóa theo thứ tự: phiên «QA-AUTOTEST KM_148 PHIEN…» → loại «QA-AUTOTEST KM_148 LPH…» → phòng «QA-AUTOTEST KM_148 PH-A…» → khách «QA-AUTOTEST KM_148…»');
  km.push(
    c(g3, 'HKG_KM_131', 'Xóa đã chọn 2 khách → popup nêu đúng số lượng → xóa cả hai', 'P0', PK, TD_MOI + ' · `QA-AUTOTEST KM_131 <RUN_ID> A` / `… B`',
      [tKM('KM_131', ' A'), tKM('KM_131', ' B'), timKM('KM_131'), 'Chọn 2 dòng → «Xóa đã chọn»', 'Xác nhận', 'Làm mới, tìm lại'],
      { 4: 'Popup nêu đúng số 2 khách — chép nguyên văn (✅ #11)', 5: 'Thông báo xóa — ' + PENDING('Q-HKG-69', 'chữ thông báo'), 6: 'Không còn dòng nào' + KHONG_DON('KM_131') }, 'ST', 'Happy path', 'KM-BR05 · Note demo'),
    c(g3, 'HKG_KM_132', '«Xóa đã chọn» rồi bấm Hủy → cả hai khách còn nguyên', 'P1', PK, TD_MOI + ' · `QA-AUTOTEST KM_132 <RUN_ID> A` / `… B`',
      [tKM('KM_132', ' A'), tKM('KM_132', ' B'), timKM('KM_132'), 'Chọn 2 dòng → «Xóa đã chọn» → Hủy', 'Làm mới, tìm lại'], { 5: 'Còn đủ 2 dòng; ' + SC_KM }, 'ST', 'Negative', 'KM-BR05 · checklist 14'),
    c(g5, 'HKG_KM_133', 'Bấm Hủy ở popup xóa khách → khách còn nguyên', 'P1', PK, TD_MOI + ' · khách ' + TEN('KM_133'),
      [tKM('KM_133'), 'Xóa → Hủy', 'Làm mới, tìm lại'], { 3: 'Dòng còn; ' + SC_KM }, 'ST', 'Negative', 'checklist 14 · ← LPH_131'),
    c(g5, 'HKG_KM_134', 'Đóng popup xóa khách bằng X / Esc / bấm ra ngoài — ghi nhận', 'P3', PK, TD_MOI + ' · khách ' + TEN('KM_134'),
      [tKM('KM_134'), 'Xóa → X của popup (nếu có)', 'Xóa → Esc', 'Xóa → bấm vùng tối'], PENDING('Q-HKG-68', 'X/Esc/click ngoài popup có như Hủy') + '; khách phải còn; ' + SC_KM, 'ST', 'Business rule', 'checklist 14 · ← LPH_132'),
    c(g5, 'HKG_KM_135', 'Hai tab cùng xóa một khách → tab thứ hai báo không còn tồn tại, không 500', 'P2', PK, TD_MOI + ' · khách ' + TEN('KM_135'),
      [tKM('KM_135'), 'Tab 1 và 2 cùng tìm khách', 'Tab 1: Xóa → Xác nhận', 'Tab 2: Xóa → Xác nhận'], { 4: 'Tab 2 báo không còn tồn tại (ghi nguyên văn), không 5xx' + KHONG_DON('KM_135') }, 'EG', 'Error handling', 'checklist 18 · ← LPH_137'),
    c(g5, 'HKG_KM_136', 'Xóa thật hay xóa mềm — tạo lại khách cùng tên sau khi xóa (ghi nhận)', 'P2', PK, TD_MOI + ' · khách ' + TEN('KM_136'),
      [tKM('KM_136'), 'Xóa khách → Xác nhận', tKM('KM_136')], PENDING('Q-HKG-73', 'xóa thật/mềm') + '; ' + SAN + '; ' + SC_KM, 'ST', 'Business rule', 'checklist 18 · ← LPH_134'),
    c(g5, 'HKG_KM_137', 'Nhấn F5 khi đang nhập form Thêm khách → không tạo khách', 'P3', PK, 'Họ và tên ' + TEN('KM_137'),
      ['Bấm «Thêm mới», nhập Họ và tên', 'Nhấn F5', timKM('KM_137')], { 3: 'Không có dòng' + KHONG_DON('KM_137') }, 'CL', 'Negative', 'checklist 1 · ← LPH_115'),
    c(g5, 'HKG_KM_138', 'Nhấn F5 khi đang sửa khách → giữ giá trị cũ', 'P3', PK, TD_MOI + ' · khách ' + TEN('KM_138'),
      [tKM('KM_138'), 'Sửa, Chức vụ = `Không lưu`', 'Nhấn F5', 'Mở Sửa'], { 4: 'Chức vụ trống như lúc tạo; ' + SC_KM }, 'CL', 'Negative', '← LPH_128'),
    c(g5, 'HKG_KM_139', 'Bấm Hủy hoặc X khi đang sửa khách → giữ giá trị cũ', 'P2', PK, TD_MOI + ' · khách ' + TEN('KM_139'),
      [tKM('KM_139'), 'Sửa Chức vụ `A` → Hủy', 'Sửa Chức vụ `B` → X', 'Mở Sửa'], { 4: 'Chức vụ trống; ' + SC_KM }, 'CL', 'Negative', '← LPH_127'),
    c(g5, 'HKG_KM_140', 'Bấm Back trình duyệt sau khi Lưu → không tạo khách trùng', 'P2', PK, TD_MOI + ' · khách ' + TEN('KM_140'),
      [tKM('KM_140'), 'Back', 'Forward, quay lại màn Khách mời', timKM('KM_140')], { 4: 'Đúng 1 dòng; ' + SC_KM }, 'EG', 'Error handling', '← LPH_117'),
    c(g5, 'HKG_KM_141', 'Bấm Làm mới liên tục 5 lần → không lỗi, không gửi yêu cầu chồng', 'P3', [...PK, '- Mở DevTools › Network, tick Preserve log trước khi bấm (R-17)'], '—',
      ['Bấm «Làm mới» 5 lần nhanh', 'Đếm yêu cầu tải danh sách'], { 1: 'Không toast lỗi', 2: 'N ≤ 5, không 4xx/5xx; ghi N' }, 'EG', 'Error handling', '← LPH_28'),
    c(g5, 'HKG_KM_142', 'Đang check dòng rồi bấm Làm mới — giữ hay bỏ check (ghi nhận)', 'P3', PK, '—',
      ['Chọn dòng 1 và 2', 'Bấm «Làm mới»'], PENDING('Q-HKG-74', 'giữ/bỏ check') + '; ' + SAN, 'CL', 'Business rule', '← LPH_27'),
    c(g5, 'HKG_KM_143', 'Sửa xóa trống Họ và tên → «Họ và tên không được để trống», khách giữ tên cũ', 'P1', [...PK, '- Nếu HKG_KM_49 Failed/Blocked → case này Blocked (R-22)'], TD_MOI + ' · khách ' + TEN('KM_143'),
      [tKM('KM_143'), 'Sửa, xóa hết Họ và tên → Lưu', 'Hủy, tìm lại'], { 2: 'Chữ đỏ «Họ và tên không được để trống»; modal không đóng', 3: 'Khách giữ tên cũ; ' + SC_KM }, 'CL', 'Validation', 'Observed · ← LPH_123'),
    c(g5, 'HKG_KM_144', 'Sửa SĐT thành `abc123` → «Chỉ được nhập số», SĐT cũ giữ nguyên', 'P1', PK, TD_MOI + ' · khách ' + TEN('KM_144') + ' · SĐT `0900001440`',
      [tKM('KM_144', ', SĐT `0900001440`'), 'Sửa, SĐT = `abc123` → Lưu', 'Hủy, mở Sửa'], { 2: 'Chữ đỏ «Chỉ được nhập số»; không lưu', 3: 'SĐT vẫn `0900001440`; ' + SC_KM }, 'CL', 'Validation', 'Observed'),
  );
  g1(km, 'HKG_KM_', 145, '/admin/meetings/guests', PK, 'Khách mời');
  km.push(
    c(GPH('UC-05 Xóa › [DT] Khách đang có trong phiên'), 'HKG_KM_148', 'Xóa khách đang có trong phiên họp — ghi nhận chặn hay cho xóa', 'P1', PK, TD_MOI + ' · khách ' + TEN('KM_148') + ' · phòng ' + PHONG('KM_148') + ' · loại `QA-AUTOTEST KM_148 <RUN_ID> LPH` · phiên Bản nháp có khách đó',
      [tKM('KM_148'), TAO_PHONG('KM_148') + '; ở «Loại phiên họp» thêm loại `QA-AUTOTEST KM_148 <RUN_ID> LPH`', '«Phiên họp» → «Thêm mới», Loại = loại trên, Địa điểm = phòng trên, Tiêu đề `QA-AUTOTEST KM_148 <RUN_ID> PHIEN`, ô Khách mời = khách KM_148, ngày giờ trong tuần chạy → Lưu (Bản nháp)', 'Quay lại Khách mời, Xóa khách KM_148 → Xác nhận', 'Mở Sửa phiên'],
      PENDING('Q-HKG-63', 'chặn hay cho xóa') + '; ' + SAN + '; phiên không mất thành phần im lặng; ' + SC_KM_PHIEN, 'DT', 'Business rule', 'Q-HKG-63 · blueprint §7'),
    c(GPH('UC-03 Thêm mới › [EP] Email'), 'HKG_KM_149', 'Email hai dấu chấm liên tiếp `a..b@example.com` → báo «Email không hợp lệ», không lưu', 'P2', PK, 'Dữ liệu thăm dò `a..b@example.com`',
      ['Bấm «Thêm mới»', 'Nhập Họ và tên `QA-AUTOTEST KM_149 <RUN_ID>`, Email = `a..b@example.com`', 'Bấm Lưu'],
      { 3: 'Chữ đỏ dưới ô Email «Email không hợp lệ» (chữ: xem HKG_KM_80); không lưu; nếu lưu được → Failed + ' + sauCase('xóa khách «QA-AUTOTEST KM_149…»') }, 'EP', 'Validation', 'checklist 2.3'),
  );

  // ── #27 · tag dòng nhóm khớp cột Kỹ thuật (nhãn gộp như HKG Full REG) ──
  for (const arr of [lph, ph, km]) {
    const tech = new Map();
    arr.forEach((tc) => { const k = tc.group; if (!tech.has(k)) tech.set(k, []); if (!tech.get(k).includes(tc.technique)) tech.get(k).push(tc.technique); });
    arr.forEach((tc) => { tc.group = tc.group.replace(/\[[^\]]+\]/, '[' + tech.get(tc.group).join('/') + ']'); });
  }
  return sheets;
};
