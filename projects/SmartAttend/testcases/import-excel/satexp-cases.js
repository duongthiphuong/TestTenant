'use strict';

/**
 * SATEXP — case Xuất Excel 2026-12-22. Blueprint: blueprint_SATEXP_20261222.md (QA duyệt 22/12).
 * Oracle cột: D-05 (file xuất = mọi cột dữ liệu trên lưới, trừ cột thao tác).
 */

const SCHOOL = '82883322';
const YEAR = '2026-2027';
const CLASS = 'Lớp 12D2';
const PRE = `Đăng nhập admin_A. Môi trường https://i-attendance.ddns.net/sgddtlangson. Phạm vi trường ${SCHOOL} - mới.`;

/**
 * Ánh xạ cột lưới → tên cột trong file xuất.
 * value: false = không so giá trị (lưới hiện tên, file hiện mã).
 * time: true = lưới HH:mm:ss, file HH:mm.
 */
const SCREEN_META = {
  M03: {
    name: 'Trường học',
    seed: null,
    key: 'Mã trường',
    map: { 'MÃ': ['Mã trường'], 'TÊN': ['Tên trường'], 'MÔ TẢ': ['Mô tả'], 'CẬP NHẬT': ['Cập nhật'], 'TRẠNG THÁI': ['Trạng thái'] },
    regression: '#9321 cột Trạng thái',
  },
  M05: {
    name: 'Khu vực điểm danh',
    seed: { sheet: 'Khu vực', headers: ['Mã trường', 'Mã khu vực', 'Tên khu vực'], rows: [[SCHOOL, 'QA-AUTOTEST-EXP-KV', 'QA AUTOTEST Khu vực Ánh Dương']] },
    key: 'Mã khu vực',
    map: { 'MÃ': ['Mã khu vực'], 'TÊN': ['Tên khu vực'] },
  },
  M07: {
    name: 'Học sinh',
    seed: {
      sheet: 'Học sinh',
      headers: ['Mã học sinh', 'Họ tên', 'Năm sinh', 'Mã trường', 'Năm học', 'Khối', 'Lớp', 'Mã CSDLN'],
      rows: [['QA-AUTOTEST-EXP-HS', 'Nguyễn Thị Ánh Tuyết QA AUTOTEST', '2012', SCHOOL, YEAR, '', CLASS, '00123']],
    },
    key: 'Mã học sinh',
    map: {
      'MÃ HỌC SINH': ['Mã học sinh'], 'HỌ TÊN': ['Họ tên'], 'PIN TRÊN MÁY': ['PIN trên máy'], 'HỌ TÊN TRÊN MÁY': ['Họ tên trên máy'],
      'THẺ TRÊN MÁY': ['Thẻ trên máy'], 'NĂM SINH': ['Năm sinh'], 'LỚP': ['Lớp'], 'KHUÔN MẶT': ['Khuôn mặt'], 'TRẠNG THÁI': ['Trạng thái'],
      'MÁY ĐỒNG BỘ': ['Máy đồng bộ'], 'MÃ CSDLN': ['Mã CSDLN'], 'CẬP NHẬT': ['Cập nhật'],
    },
    regression: '#9344 không có cột Mã thẻ',
    forbid: ['Mã thẻ'],
  },
  'M22-NH': {
    name: 'Năm học',
    seed: { sheet: 'Năm học', headers: ['Mã trường', 'Năm học', 'Ngày bắt đầu', 'Ngày kết thúc'], rows: [[SCHOOL, 'QA-AUTOTEST-EXP-NH', '01/09/2097', '31/05/2098']] },
    key: 'Năm học',
    map: { 'TÊN': ['Năm học'], 'TỪ': ['Ngày bắt đầu'], 'ĐẾN': ['Ngày kết thúc'] },
  },
  'M22-KH': {
    name: 'Khối',
    seed: { sheet: 'Khối', headers: ['Mã trường', 'Năm học', 'Khối', 'Thứ tự'], rows: [[SCHOOL, YEAR, 'QA-AUTOTEST-EXP-KHOI', '7']] },
    key: 'Khối',
    map: { 'TÊN': ['Khối'], 'THỨ TỰ': ['Thứ tự'] },
  },
  'M22-LOP': {
    name: 'Lớp',
    seed: { sheet: 'Lớp', headers: ['Mã trường', 'Năm học', 'Khối', 'Mã lớp', 'Tên lớp', 'Sĩ số'], rows: [[SCHOOL, YEAR, '', 'QA-AUTOTEST-EXP-LOP', 'QA-AUTOTEST-EXP-LOP', '']] },
    key: 'Tên lớp',
    map: { 'MÃ': ['Mã lớp'], 'TÊN': ['Tên lớp'], 'NĂM HỌC': ['Năm học'], 'KHỐI': ['Khối'], 'SĨ SỐ': ['Sĩ số'] },
    regression: '#9327 cột Sĩ số',
  },
  M23: {
    name: 'Thời gian điểm danh',
    seed: {
      sheet: 'Ca',
      headers: ['Mã trường', 'Tên buổi', 'Loại buổi', 'Áp dụng cho', 'Giờ bắt đầu', 'Muộn từ', 'Trước giờ này là về sớm', 'Giờ kết thúc'],
      rows: [[SCHOOL, 'QA-AUTOTEST-EXP-CA', 'Sáng', 'Học sinh', '07:00', '07:15', '10:30', '11:00']],
    },
    key: 'Tên buổi',
    map: {
      'TRƯỜNG': { cols: ['Mã trường'], value: false }, 'TÊN BUỔI': ['Tên buổi'], 'LOẠI BUỔI': ['Loại buổi'], 'ÁP DỤNG CHO': ['Áp dụng cho'],
      'BẮT ĐẦU': { cols: ['Giờ bắt đầu'], time: true }, 'BẮT ĐẦU TÍNH MUỘN': { cols: ['Muộn từ'], time: true },
      'MỐC VỀ SỚM': { cols: ['Trước giờ này là về sớm'], time: true }, 'KẾT THÚC': { cols: ['Giờ kết thúc'], time: true }, 'TRẠNG THÁI': ['Trạng thái'],
    },
  },
  M24: {
    name: 'Ngày nghỉ',
    seed: {
      sheet: 'Ngày nghỉ',
      headers: ['Phạm vi', 'Mã trường', 'Tên ngày nghỉ', 'Từ ngày', 'Đến ngày', 'Buổi'],
      rows: [['Một trường', SCHOOL, 'QA-AUTOTEST-EXP-NN', '01/01/2099', '02/01/2099', 'Sáng']],
    },
    key: 'Tên ngày nghỉ',
    map: { 'TÊN': ['Tên ngày nghỉ'], 'PHẠM VI': ['Phạm vi'], 'TỪ NGÀY': ['Từ ngày'], 'ĐẾN NGÀY': ['Đến ngày'], 'BUỔI': ['Buổi'] },
    regression: '#9335 toàn sở có mã trường',
  },
  M25: {
    name: 'Giáo viên/ nhân viên',
    seed: {
      sheet: 'Giáo viên nhân viên',
      headers: ['Mã nhân viên', 'Họ tên', 'Năm sinh', 'Mã trường', 'Phòng ban, tổ bộ môn', 'Chức danh', 'Mã thẻ'],
      rows: [['QA-AUTOTEST-EXP-NV', 'Trần Văn Đức QA AUTOTEST', '1990', SCHOOL, '', 'Giáo viên', '']],
    },
    key: 'Mã nhân viên',
    map: {
      'MÃ NHÂN VIÊN': ['Mã nhân viên'], 'HỌ TÊN': ['Họ tên'], 'PIN TRÊN MÁY': ['PIN trên máy'], 'HỌ TÊN TRÊN MÁY': ['Họ tên trên máy'],
      'THẺ TRÊN MÁY': ['Thẻ trên máy'], 'EMAIL': ['Email'], 'ĐIỆN THOẠI': ['Điện thoại', 'Số điện thoại'], 'NĂM SINH': ['Năm sinh'],
      'PHÒNG BAN, TỔ BỘ MÔN': ['Phòng ban, tổ bộ môn'], 'KHUÔN MẶT': ['Khuôn mặt'], 'TRẠNG THÁI': ['Trạng thái'], 'MÁY ĐỒNG BỘ': ['Máy đồng bộ'], 'CẬP NHẬT': ['Cập nhật'],
    },
    forbid: ['Mã thẻ'],
  },
};

const PAGING = {
  M07: { prefix: 'QA-AUTOTEST-EXP-PG-HS', row: (i) => [`QA-AUTOTEST-EXP-PG-HS-${i}`, `QA AUTOTEST PG HS ${i}`, '2012', SCHOOL, YEAR, '', CLASS, ''] },
  M25: { prefix: 'QA-AUTOTEST-EXP-PG-NV', row: (i) => [`QA-AUTOTEST-EXP-PG-NV-${i}`, `QA AUTOTEST PG NV ${i}`, '1990', SCHOOL, '', '', ''] },
};

const ORDER = ['M03', 'M05', 'M07', 'M22-NH', 'M22-KH', 'M22-LOP', 'M23', 'M24', 'M25'];

function tc(partial) {
  return { ref: 'Xuất Excel · D-05', priority: 'P1', prerequisites: PRE, technique: 'EP', coverage: 'Output conformance', ...partial };
}

const CASES = [];
ORDER.forEach((s, i) => {
  const m = SCREEN_META[s];
  const seed = m.seed ? `Seed import 1 dòng ${m.seed.rows[0][m.seed.headers.indexOf(m.key)] || m.seed.rows[0][0]}` : 'Dữ liệu sẵn có (chỉ đọc)';
  CASES.push(tc({
    id: `SATEXP_${String(i + 1).padStart(2, '0')}`,
    group: 'W0 › [CL] Cột + giá trị file xuất khớp lưới',
    caseName: `${m.name} — Xuất Excel có đủ cột dữ liệu như lưới, giá trị từng dòng khớp${m.regression ? ` (regression ${m.regression})` : ''}`,
    priority: 'P0',
    testData: seed,
    steps: '1. Mở màn, đọc header + các dòng trên lưới trang 1\n2. Bấm Xuất Excel, mở file\n3. Đối chiếu cột và giá trị từng dòng',
    expectedResult: `3. File có cột tương ứng với mọi cột dữ liệu trên lưới (${Object.keys(m.map).join(', ')}). Mỗi dòng lưới có dòng tương ứng trong file, giá trị khớp («—» = ô trống).${m.forbid ? ` Không có cột ${m.forbid.join(', ')}.` : ''}`,
    technique: 'CL',
    kind: 'columns',
    screen: s,
  }));
});
ORDER.forEach((s, i) => {
  const m = SCREEN_META[s];
  CASES.push(tc({
    id: `SATEXP_${String(i + 10).padStart(2, '0')}`,
    group: 'W1 › [ST] Xuất rồi nhập lại chính file',
    caseName: `${m.name} — Nhập lại file vừa xuất: xem trước toàn bộ Không đổi, 0 lỗi`,
    priority: 'P0',
    testData: 'File xuất ở case W0 cùng màn',
    steps: '1. Xuất Excel\n2. Nhập Excel → chọn chính file vừa xuất\n3. Đọc kết quả kiểm tra\n4. Hủy (không bấm Nhập)',
    expectedResult: '3. Lỗi 0, Thêm mới 0, Cập nhật 0, Không đổi = số dòng trong file.',
    technique: 'ST',
    coverage: 'Round-trip',
    kind: 'roundtrip',
    screen: s,
  }));
});

CASES.push(
  tc({
    id: 'SATEXP_19', group: 'W2 › [EP] Bộ lọc & phạm vi', kind: 'filter-search', screen: 'M07', keyword: 'QA-AUTOTEST-EXP-HS',
    caseName: 'Học sinh — Tìm theo mã rồi Xuất: file chỉ chứa dòng khớp',
    testData: 'Tìm «QA-AUTOTEST-EXP-HS» (danh sách còn HS81041684 + 11 dòng PG)',
    steps: '1. Nhập từ khóa → Tìm kiếm\n2. Xuất Excel\n3. Đối chiếu dòng file với lưới',
    expectedResult: '3. File chỉ có các dòng đang hiện trên lưới sau khi tìm, không có HS81041684 / dòng PG.',
  }),
  tc({
    id: 'SATEXP_20', group: 'W2 › [EP] Bộ lọc & phạm vi', kind: 'filter-search', screen: 'M25', keyword: 'QA-AUTOTEST-EXP-NV',
    caseName: 'Giáo viên/ nhân viên — Tìm theo mã rồi Xuất: file chỉ chứa dòng khớp',
    testData: 'Tìm «QA-AUTOTEST-EXP-NV» (còn 11 dòng PG)',
    steps: '1. Nhập từ khóa → Tìm kiếm\n2. Xuất Excel\n3. Đối chiếu dòng file với lưới',
    expectedResult: '3. File chỉ có các dòng đang hiện trên lưới sau khi tìm.',
  }),
  tc({
    id: 'SATEXP_21', group: 'W2 › [EP] Bộ lọc & phạm vi', kind: 'filter-status', screen: 'M03', status: 'Vô hiệu',
    caseName: 'Trường học — Lọc Trạng thái = Vô hiệu rồi Xuất: file chỉ chứa trường Vô hiệu',
    testData: 'Danh sách có ít nhất 1 trường Vô hiệu',
    steps: '1. Chọn Trạng thái = Vô hiệu → Tìm kiếm\n2. Xuất Excel\n3. Đối chiếu',
    expectedResult: '3. File chỉ có các dòng Vô hiệu đang hiện trên lưới.',
  }),
  tc({
    id: 'SATEXP_22', group: 'W2 › [EP] Bộ lọc & phạm vi', kind: 'filter-empty', screen: 'M07', keyword: 'QA-AUTOTEST-EXP-KHONGCO',
    caseName: 'Học sinh — Tìm ra 0 dòng rồi Xuất: không lỗi, file chỉ có header hoặc thông báo rõ',
    testData: 'Từ khóa không tồn tại',
    steps: '1. Tìm từ khóa không tồn tại\n2. Xuất Excel',
    expectedResult: '2. Không lỗi hệ thống. Tải file chỉ có dòng header, hoặc hiển thị thông báo không có dữ liệu để xuất.',
    technique: 'BVA',
  }),
  tc({
    id: 'SATEXP_23', group: 'W2 › [EP] Bộ lọc & phạm vi', kind: 'scope', screen: 'ALL',
    caseName: 'Màn theo phạm vi trường — file xuất chỉ chứa dữ liệu trường đang chọn',
    testData: `Phạm vi ${SCHOOL}; file xuất ở W0 của Khu vực, Học sinh, Năm học, Khối, Lớp, Thời gian điểm danh, Ngày nghỉ, Nhân viên`,
    steps: '1. Chọn phạm vi trường\n2. Xuất Excel ở từng màn\n3. Đọc cột Mã trường',
    expectedResult: `3. Mọi dòng có Mã trường = ${SCHOOL} (kể cả ngày nghỉ Toàn Sở — regression #9335).`,
  }),
  tc({
    id: 'SATEXP_24', group: 'W3 › [BVA] Phân trang', kind: 'paging', screen: 'M07', priority: 'P0',
    caseName: 'Học sinh — 11 dòng (10/trang): Xuất Excel đủ 11 dòng, không chỉ trang đang xem',
    testData: '11 HS QA-AUTOTEST-EXP-PG-HS-1..11',
    steps: '1. Tìm «QA-AUTOTEST-EXP-PG-HS» → lưới 2 trang\n2. Xuất Excel\n3. Đếm dòng file',
    expectedResult: '3. File có đủ 11 mã PG.',
    technique: 'BVA',
  }),
  tc({
    id: 'SATEXP_25', group: 'W3 › [BVA] Phân trang', kind: 'paging', screen: 'M25', priority: 'P0',
    caseName: 'Giáo viên/ nhân viên — 11 dòng (10/trang): Xuất Excel đủ 11 dòng',
    testData: '11 NV QA-AUTOTEST-EXP-PG-NV-1..11',
    steps: '1. Tìm «QA-AUTOTEST-EXP-PG-NV» → lưới 2 trang\n2. Xuất Excel\n3. Đếm dòng file',
    expectedResult: '3. File có đủ 11 mã PG.',
    technique: 'BVA',
  }),
  tc({
    id: 'SATEXP_26', group: 'W4 › Định dạng', kind: 'fmt-date', screen: 'ALL',
    caseName: 'Năm học / Ngày nghỉ — cột ngày hiển thị dd/MM/yyyy, khớp lưới',
    steps: '1. Mở file xuất Năm học, Ngày nghỉ\n2. Đọc ô ngày (giá trị hiển thị + kiểu ô)',
    expectedResult: '2. Ô ngày hiển thị dd/MM/yyyy (ô kiểu ngày có định dạng dd/MM/yyyy hoặc text dd/MM/yyyy), không hiện số serial.',
  }),
  tc({
    id: 'SATEXP_27', group: 'W4 › Định dạng', kind: 'fmt-time', screen: 'M23',
    caseName: 'Thời gian điểm danh — cột giờ hiển thị HH:mm, khớp lưới',
    steps: '1. Mở file xuất Thời gian điểm danh\n2. Đọc ô giờ',
    expectedResult: '2. Ô giờ dạng HH:mm, không số thập phân (0.2916…), khớp giờ trên lưới.',
  }),
  tc({
    id: 'SATEXP_28', group: 'W4 › Định dạng', kind: 'fmt-updated', screen: 'ALL',
    caseName: 'Cột Cập nhật — đúng giờ Việt Nam, khớp lưới (regression #9297 lệch 7 tiếng)',
    steps: '1. Đọc cột Cập nhật trên lưới\n2. Đọc cột Cập nhật trong file xuất cùng màn',
    expectedResult: '2. Giá trị bằng nhau tới giây, dạng dd/MM/yyyy HH:mm:ss.',
  }),
  tc({
    id: 'SATEXP_29', group: 'W4 › Định dạng', kind: 'fmt-text', screen: 'ALL',
    caseName: 'Mã trường / Mã CSDLN — giữ dạng chữ, không mất số 0 đầu, không ký hiệu khoa học',
    testData: 'Seed HS Mã CSDLN = 00123',
    steps: '1. Đọc cột Mã trường ở mọi file xuất\n2. Đọc Mã CSDLN của QA-AUTOTEST-EXP-HS',
    expectedResult: '2. Mã trường là ô chữ «82883322»; Mã CSDLN = «00123».',
  }),
  tc({
    id: 'SATEXP_30', group: 'W4 › Định dạng', kind: 'fmt-vn', screen: 'ALL',
    caseName: 'Tiếng Việt có dấu trong ô dữ liệu, tên file, tên sheet',
    testData: 'Seed tên có dấu: «Nguyễn Thị Ánh Tuyết», «Trần Văn Đức», «Ánh Dương»',
    steps: '1. Mở các file xuất\n2. Đọc tên có dấu, tên file, tên sheet',
    expectedResult: '2. Tên có dấu giữ nguyên, không lỗi font. Tên file / tên sheet đọc được.',
  }),
  tc({
    id: 'SATEXP_31', group: 'W5 › Ẩn/hiện cột (ghi nhận Q-SA-14)', kind: 'hide-col', screen: 'M07', column: 'Mã CSDLN', priority: 'P2',
    caseName: 'Học sinh — Ẩn cột Mã CSDLN qua nút Cột rồi Xuất: ghi nhận file có/không có cột',
    steps: '1. Cột → bỏ chọn Mã CSDLN\n2. Xuất Excel\n3. Bật lại cột',
    expectedResult: '2. Ghi nhận hành vi — chưa chấm Failed (Q-SA-14).',
  }),
  tc({
    id: 'SATEXP_32', group: 'W5 › Ẩn/hiện cột (ghi nhận Q-SA-14)', kind: 'hide-col', screen: 'M03', column: 'Mô tả', priority: 'P2',
    caseName: 'Trường học — Ẩn cột Mô tả qua nút Cột rồi Xuất: ghi nhận file có/không có cột',
    steps: '1. Cột → bỏ chọn Mô tả\n2. Xuất Excel\n3. Bật lại cột',
    expectedResult: '2. Ghi nhận hành vi — chưa chấm Failed (Q-SA-14).',
  }),
);

module.exports = { CASES, SCREEN_META, PAGING, ORDER, SCHOOL, YEAR, CLASS };
