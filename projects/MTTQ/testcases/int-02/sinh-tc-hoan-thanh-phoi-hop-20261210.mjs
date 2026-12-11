/** Sinh bộ case hoàn thành đơn vị phối hợp theo blueprint đã duyệt. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';

const here = path.dirname(fileURLToPath(import.meta.url));
const survey = JSON.parse(fs.readFileSync(path.join(here, 'khao-sat-don-vi-phoi-hop-20261210.json'), 'utf8'));
const dest = JSON.parse(fs.readFileSync(path.join(here, 'khao-sat-dich-chuyen-20261210.json'), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'khao-sat-cau-hinh-chuyen-20261210.json'), 'utf8'));
const later = JSON.parse(fs.readFileSync(path.join(here, 'khao-sat-ung-vien-con-lai-20261210.json'), 'utf8'));

const OUT_DIR = here;
const NDJSON = path.join(OUT_DIR, '.draft_hoan-thanh-phoi-hop.jsonl');
const XLSX = path.join(OUT_DIR, 'testcase_hoan_thanh_phoi_hop_20261210.xlsx');
const SUMMARY = path.join(OUT_DIR, 'tom-tat-sinh-hoan-thanh-phoi-hop-20261210.json');

const units189 = survey.candidates;
const units188 = dest.byStep.B1.candidates;
const primaryNames = dest.destinations.find((d) => d.action.code === 'B4_B5').primaryCandidates;
const reps = [
  'Sở Văn hoá, Thể thao và Du lịch',
  'Sở Dân tộc và Tôn giáo',
  'Công an tỉnh',
  'HĐND tỉnh Cao Bằng',
  'UBND tỉnh Cao Bằng',
  'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng',
  'Ban dân chủ MTTQ tỉnh Cao Bằng',
  'HĐND Xã Đình Phong',
  'UBND Xã Đình Phong',
  'Ủy ban MTTQ Việt Nam Xã Đình Phong',
  'HĐND Phường Thục Phán',
  'UBND Phường Thục Phán',
  'Ủy ban MTTQ Việt Nam Phường Thục Phán',
  'Thanh tra tỉnh',
  'Ban Quản lý Khu kinh tế tỉnh Cao Bằng',
  'Bộ Chỉ huy Quân sự tỉnh',
  'Thi hành án dân sự tỉnh',
  'Văn phòng UBND tỉnh',
];

const DATA = 'Tạo mới trong case, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn';
let n = 25;
const nextId = () => `INT04_${String(++n).padStart(6, '0')}`;

const groups = [];
let currentGroup = '';
function group(name) {
  currentGroup = name;
  groups.push(name);
}

const stream = fs.createWriteStream(NDJSON, { encoding: 'utf8' });
let count = 0;
const byGroup = {};

function writeCase(c) {
  const row = {
    group: currentGroup,
    id: c.id || nextId(),
    ref: c.ref,
    caseName: c.caseName,
    priority: c.priority,
    prerequisites: c.prerequisites,
    testData: c.testData,
    steps: c.steps,
    expectedResult: c.expectedResult,
    technique: c.technique,
    coverage: c.coverage,
    resultDev: '',
    actualResult: '',
  };
  stream.write(JSON.stringify(row) + '\n');
  count += 1;
  byGroup[currentGroup] = (byGroup[currentGroup] || 0) + 1;
  return row;
}

const preBase = [
  '- Đăng nhập được bằng tài khoản của đơn vị đang giữ hồ sơ và của đơn vị phối hợp',
  '- Tạo hồ sơ mới trong case, tiền tố QA-AUTOTEST',
].join('\n');

function setupSteps(holderPath, unit, progress, actionText) {
  return [
    '1. Tạo hồ sơ thủ công cấp tỉnh, nội dung mang tiền tố QA-AUTOTEST và mã case',
    `2. Chuyển hồ sơ tới ${holderPath}`,
    `3. Giao đơn vị phối hợp ${unit}`,
    `4. Đăng nhập bằng tài khoản của ${unit}`,
    '5. Mở hồ sơ vừa tạo từ danh sách',
    '6. Bấm Tiếp nhận trên thẻ đơn vị phối hợp',
    '7. Bấm Cập nhật tiến độ',
    `8. Nhập tiến độ ${progress}`,
    '9. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
    `10. ${actionText}`,
    '11. Xóa mềm hồ sơ vừa tạo',
    '12. Mở lại hồ sơ và kiểm tra đã xóa; tìm mã hồ sơ ở Đang xử lý và Theo dõi',
  ].join('\n');
}

function completeExpected(progress, extra) {
  return [
    '10. Hộp xác nhận hiện ra',
    '    - Bấm Đồng ý',
    '    - Request hoàn thành và trang sau đó không trả HTTP 404',
    '    - Màn hình không phải trang 404',
    `    - Thẻ phối hợp hiện Hoàn thành và tiến độ ${progress}`,
    '    - Đơn vị phối hợp tìm thấy mã hồ sơ ở danh sách Theo dõi',
    extra || '',
    '12. Hồ sơ đã xóa không còn ở Đang xử lý và Theo dõi của danh sách thường',
  ].filter(Boolean).join('\n');
}

group('UC-01 Tái hiện triệu chứng đã báo › [ST] Chuyển trạng thái');
writeCase({
  id: 'INT04_026',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp mở từ danh sách, Hoàn thành tiến độ 50 rồi Đồng ý',
  priority: 'P0',
  prerequisites: preBase,
  testData: `${DATA}. Đơn vị phối hợp: Sở Văn hoá, Thể thao và Du lịch. Tiến độ: 50. Kết quả: QA-AUTOTEST kết quả phối hợp`,
  steps: setupSteps('Sở Xây dựng', 'Sở Văn hoá, Thể thao và Du lịch', '50', 'Bấm Hoàn thành rồi bấm Đồng ý'),
  expectedResult: completeExpected('50', '    - Mở hồ sơ từ danh sách, đường chi tiết không có tiền tố /admin'),
  technique: 'ST',
  coverage: 'State transition',
});
writeCase({
  id: 'INT04_027',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp mở từ danh sách, Hoàn thành tiến độ 100 rồi Đồng ý',
  priority: 'P0',
  prerequisites: preBase,
  testData: `${DATA}. Đơn vị phối hợp: Sở Văn hoá, Thể thao và Du lịch. Tiến độ: 100`,
  steps: setupSteps('Sở Xây dựng', 'Sở Văn hoá, Thể thao và Du lịch', '100', 'Bấm Hoàn thành rồi bấm Đồng ý'),
  expectedResult: completeExpected('100'),
  technique: 'ST',
  coverage: 'State transition',
});
writeCase({
  id: 'INT04_028',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp mở đường /admin/Petitions/Detail kèm returnUrl, Hoàn thành tiến độ 50',
  priority: 'P0',
  prerequisites: preBase,
  testData: `${DATA}. Đường mở: /admin/Petitions/Detail kèm returnUrl danh sách. Tiến độ: 50`,
  steps: setupSteps('Sở Xây dựng', 'Sở Văn hoá, Thể thao và Du lịch', '50', 'Bấm Hoàn thành rồi bấm Đồng ý').replace('5. Mở hồ sơ vừa tạo từ danh sách', '5. Mở hồ sơ bằng /admin/Petitions/Detail kèm returnUrl của danh sách'),
  expectedResult: completeExpected('50'),
  technique: 'ST',
  coverage: 'State transition',
});
writeCase({
  id: 'INT04_029',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp mở từ danh sách rồi quay lại theo returnUrl sau khi Hoàn thành tiến độ 50',
  priority: 'P0',
  prerequisites: preBase,
  testData: `${DATA}. Tiến độ: 50. Sau hoàn thành quay lại danh sách theo returnUrl`,
  steps: setupSteps('Sở Xây dựng', 'Sở Văn hoá, Thể thao và Du lịch', '50', 'Bấm Hoàn thành rồi bấm Đồng ý') + '\n13. Quay lại danh sách theo returnUrl',
  expectedResult: completeExpected('50', '13. Danh sách mở lại được và mã hồ sơ còn tìm thấy ở Theo dõi của đơn vị phối hợp'),
  technique: 'ST',
  coverage: 'State transition',
});

n = 29;
group('UC-02 Từng đơn vị phối hợp › [EP] Hoàn thành tiến độ 100');
for (const unit of units189) {
  writeCase({
    ref: 'R-02c',
    caseName: `${unit} là đơn vị phối hợp, Hoàn thành tiến độ 100 rồi Đồng ý`,
    priority: 'P0',
    prerequisites: preBase,
    testData: `${DATA}. Đơn vị phối hợp: ${unit}. Tiến độ: 100`,
    steps: setupSteps('Sở Xây dựng', unit, '100', 'Bấm Hoàn thành rồi bấm Đồng ý'),
    expectedResult: completeExpected('100'),
    technique: 'EP',
    coverage: 'Happy path',
  });
}
writeCase({
  id: 'INT04_219',
  ref: 'R-02c',
  caseName: 'Sở Xây dựng là đơn vị phối hợp khi xử lý chính là Sở Văn hoá, Hoàn thành tiến độ 100',
  priority: 'P1',
  prerequisites: preBase,
  testData: `${DATA}. Xử lý chính: Sở Văn hoá, Thể thao và Du lịch. Đơn vị phối hợp: Sở Xây dựng. Tiến độ: 100`,
  steps: setupSteps('Sở Văn hoá, Thể thao và Du lịch', 'Sở Xây dựng', '100', 'Bấm Hoàn thành rồi bấm Đồng ý'),
  expectedResult: completeExpected('100'),
  technique: 'EP',
  coverage: 'Positive',
});
writeCase({
  id: 'INT04_220',
  ref: 'R-02c',
  caseName: 'Ban dân chủ MTTQ Xã Đình Phong không có trong danh sách phối hợp khi xử lý chính là Sở Xây dựng',
  priority: 'P2',
  prerequisites: preBase,
  testData: `${DATA}. Đơn vị cần đối chiếu: Ban dân chủ MTTQ Xã Đình Phong`,
  steps: [
    '1. Tạo hồ sơ thủ công cấp tỉnh, nội dung mang tiền tố QA-AUTOTEST',
    '2. Chuyển hồ sơ tới Sở Xây dựng',
    '3. Mở danh sách giao đơn vị phối hợp',
    '4. Ghi lại việc Ban dân chủ MTTQ Xã Đình Phong có mặt hay không',
    '5. Xóa mềm hồ sơ vừa tạo',
    '6. Mở lại hồ sơ và kiểm tra đã xóa',
  ].join('\n'),
  expectedResult: [
    '4. Ghi lại danh sách đang hiện và việc đơn vị này có mặt hay không. Không chấm đạt hay không đạt chỉ vì đơn vị vắng mặt',
    '    - Không có HTTP 404 khi mở danh sách giao phối hợp',
    '6. Hồ sơ đã xóa không còn ở danh sách thường',
  ].join('\n'),
  technique: 'EG',
  coverage: 'Business rule',
});

n = 220;
group('UC-03 Tiến độ › [EP] Lưu từng số nguyên 0 đến 100 trên Sở Văn hoá');
for (let p = 0; p <= 100; p++) {
  writeCase({
    ref: 'R-02c',
    caseName: `Sở Văn hoá phối hợp Lưu tiến độ ${p}`,
    priority: 'P1',
    prerequisites: preBase,
    testData: `${DATA}. Tiến độ lưu: ${p}`,
    steps: setupSteps('Sở Xây dựng', 'Sở Văn hoá, Thể thao và Du lịch', String(p), 'Bấm Lưu'),
    expectedResult: [
      '10. Modal đóng hoặc báo đã lưu',
      '    - Không có HTTP 404',
      `    - Thẻ phối hợp vẫn Đang làm và hiện tiến độ ${p}`,
      '    - Đơn vị phối hợp tìm thấy mã hồ sơ ở Theo dõi',
      '12. Hồ sơ đã xóa không còn ở danh sách thường',
    ].join('\n'),
    technique: 'EP',
    coverage: 'Positive',
  });
}

group('UC-03 Tiến độ › [EP] Hoàn thành từng số nguyên 0 đến 100 trên Sở Văn hoá');
for (let p = 0; p <= 100; p++) {
  writeCase({
    ref: 'R-02c',
    caseName: `Sở Văn hoá phối hợp Hoàn thành tiến độ ${p} rồi Đồng ý`,
    priority: 'P0',
    prerequisites: preBase,
    testData: `${DATA}. Tiến độ hoàn thành: ${p}`,
    steps: setupSteps('Sở Xây dựng', 'Sở Văn hoá, Thể thao và Du lịch', String(p), 'Bấm Hoàn thành rồi bấm Đồng ý'),
    expectedResult: completeExpected(String(p)),
    technique: 'EP',
    coverage: 'Positive',
  });
}

group('UC-03 Tiến độ › [EP] Mười tám đơn vị đại diện × năm mức chọn nhanh');
for (const unit of reps) {
  for (const p of [0, 25, 50, 75, 100]) {
    writeCase({
      ref: 'R-02c',
      caseName: `${unit} phối hợp chọn ${p}% rồi Hoàn thành và Đồng ý`,
      priority: 'P1',
      prerequisites: preBase,
      testData: `${DATA}. Đơn vị phối hợp: ${unit}. Nút chọn nhanh: ${p}%`,
      steps: setupSteps('Sở Xây dựng', unit, `${p}% bằng nút chọn nhanh`, 'Bấm Hoàn thành rồi bấm Đồng ý'),
      expectedResult: completeExpected(String(p)),
      technique: 'EP',
      coverage: 'Positive',
    });
  }
}

group('UC-03 Tiến độ › [EP] Nút chọn nhanh rồi Lưu trên Sở Văn hoá');
for (const p of [0, 25, 50, 75, 100]) {
  writeCase({
    ref: 'R-02c',
    caseName: `Sở Văn hoá phối hợp chọn ${p}% rồi Lưu`,
    priority: 'P1',
    prerequisites: preBase,
    testData: `${DATA}. Nút chọn nhanh: ${p}%`,
    steps: setupSteps('Sở Xây dựng', 'Sở Văn hoá, Thể thao và Du lịch', `${p}% bằng nút chọn nhanh`, 'Bấm Lưu'),
    expectedResult: [
      '10. Không có HTTP 404',
      `    - Thẻ phối hợp vẫn Đang làm và hiện tiến độ ${p}`,
      '    - Đơn vị phối hợp tìm thấy mã hồ sơ ở Theo dõi',
      '12. Hồ sơ đã xóa không còn ở danh sách thường',
    ].join('\n'),
    technique: 'EP',
    coverage: 'Positive',
  });
}

group('UC-03 Tiến độ › [BVA] Giá trị biên và giá trị không hợp lệ của ô tiến độ');
const invalids = [
  ['để trống', 'BVA', 'Để trống tiến độ rồi Hoàn thành thì không gửi được'],
  ['-1', 'BVA', 'Nhập tiến độ -1 rồi Hoàn thành'],
  ['101', 'BVA', 'Nhập tiến độ 101 rồi Hoàn thành'],
  ['1.5', 'BVA', 'Nhập tiến độ 1.5 rồi Hoàn thành'],
  ['abc', 'EG', 'Nhập tiến độ abc rồi Hoàn thành'],
];
for (const [value, tech, name] of invalids) {
  writeCase({
    ref: 'R-02c',
    caseName: `Sở Văn hoá phối hợp ${name}`,
    priority: value === 'để trống' ? 'P0' : 'P1',
    prerequisites: preBase,
    testData: `${DATA}. Tiến độ: ${value}. Mỗi case chỉ một giá trị không hợp lệ`,
    steps: setupSteps('Sở Xây dựng', 'Sở Văn hoá, Thể thao và Du lịch', value, 'Bấm Hoàn thành rồi bấm Đồng ý nếu hộp xác nhận hiện'),
    expectedResult: value === 'để trống'
      ? '10. Form không gửi. Trình duyệt báo trường bắt buộc. Không có request hoàn thành. Không có HTTP 404'
      : '10. Ghi hành vi thật của ô tiến độ và của request nếu có gửi. Không có HTTP 404. Không chấm theo một câu báo lỗi chưa được quan sát',
    technique: tech,
    coverage: tech === 'BVA' ? 'Boundary' : 'Negative',
  });
}

group('UC-04 Các cách bấm Hoàn thành › [CL] Nhánh trên modal');
const modalCases = [
  ['ST', 'P0', 'Thẻ phối hợp còn Chưa làm thì ghi các nút đang hiện', 'Khi thẻ còn Chưa làm', 'Ghi các nút đang hiện', '5. Thẻ ở Chưa làm. Ghi nút đang hiện. Chưa có nút Cập nhật tiến độ nếu màn hình đúng như quan sát trước đó'],
  ['CL', 'P1', 'Mở Cập nhật tiến độ rồi bấm Hủy', '50', 'Bấm Hủy trên modal', '10. Thẻ chưa chuyển Hoàn thành. Không có HTTP 404'],
  ['CL', 'P0', 'Hoàn thành khi trống kết quả xử lý', '50', 'Để trống kết quả xử lý rồi bấm Hoàn thành', '10. Form không gửi. Không có request hoàn thành'],
  ['CL', 'P0', 'Hoàn thành khi trống cả tiến độ và kết quả', 'để trống', 'Để trống kết quả xử lý rồi bấm Hoàn thành', '10. Form không gửi. Không có request hoàn thành'],
  ['CL', 'P0', 'Hoàn thành rồi bấm Hủy bỏ trên hộp xác nhận', '50', 'Bấm Hoàn thành rồi bấm Hủy bỏ', '10. Thẻ chưa chuyển Hoàn thành. Không có HTTP 404'],
  ['CL', 'P1', 'Hoàn thành rồi đóng hộp xác nhận bằng nút đóng nếu nút đó có', '50', 'Bấm Hoàn thành rồi bấm nút đóng hộp xác nhận nếu nút đó có', '10. Ghi hành vi thật. Không có HTTP 404'],
  ['CL', 'P2', 'Hoàn thành rồi nhấn Esc trên hộp xác nhận', '50', 'Bấm Hoàn thành rồi nhấn Esc', '10. Ghi hành vi thật. Không có HTTP 404'],
  ['CL', 'P0', 'Hoàn thành tiến độ 50 rồi bấm Đồng ý', '50', 'Bấm Hoàn thành rồi bấm Đồng ý', completeExpected('50')],
  ['EP', 'P0', 'Hoàn thành tiến độ 50 không đính file', '50', 'Không đính file, bấm Hoàn thành rồi bấm Đồng ý', completeExpected('50')],
  ['EP', 'P1', 'Hoàn thành tiến độ 50 có đính một file txt', '50', 'Đính QA-AUTOTEST-dinh-kem.txt, bấm Hoàn thành rồi bấm Đồng ý', completeExpected('50', '    - File vừa đính còn trên thẻ hoặc trong phần kết quả phối hợp')],
  ['EP', 'P2', 'Hoàn thành tiến độ 50 có đính hai file txt', '50', 'Đính QA-AUTOTEST-dinh-kem.txt và QA-AUTOTEST-dinh-kem-2.txt, bấm Hoàn thành rồi bấm Đồng ý', completeExpected('50')],
  ['BVA', 'P2', 'Hoàn thành khi tổng dung lượng file vượt 20MB ghi trên modal', '50', 'Đính file QA-AUTOTEST tổng dung lượng lớn hơn 20MB, bấm Hoàn thành rồi bấm Đồng ý nếu form cho gửi', '10. Ghi hành vi thật. Không có HTTP 404'],
  ['EG', 'P2', 'Hoàn thành khi đính file ngoài danh sách định dạng nhận', '50', 'Đính QA-AUTOTEST.exe, bấm Hoàn thành rồi bấm Đồng ý nếu form cho gửi', '10. Ghi hành vi thật. Không có HTTP 404'],
  ['ST', 'P0', 'Lưu tiến độ 50, mở lại, rồi Hoàn thành', '50', 'Bấm Lưu, mở lại Cập nhật tiến độ, bấm Hoàn thành rồi bấm Đồng ý', completeExpected('50')],
  ['EG', 'P1', 'Bấm Đồng ý hai lần liên tiếp sau Hoàn thành tiến độ 50', '50', 'Bấm Hoàn thành rồi bấm Đồng ý hai lần liên tiếp', '10. Ghi số request hoàn thành và trạng thái cuối của thẻ. Không có HTTP 404'],
  ['ST', 'P1', 'Sau khi thẻ đã Hoàn thành thì ghi nút còn lại', '50', 'Bấm Hoàn thành rồi bấm Đồng ý, sau đó ghi nút còn lại trên thẻ', completeExpected('50', '    - Ghi các nút còn lại. Nếu còn nút mở lại thì mở và ghi màn hình')],
];
for (const [tech, priority, name, progress, action, expected] of modalCases) {
  writeCase({
    ref: 'R-02c',
    caseName: `Sở Văn hoá phối hợp: ${name}`,
    priority,
    prerequisites: preBase,
    testData: `${DATA}. ${name}`,
    steps: name.startsWith('Thẻ phối hợp còn Chưa làm')
      ? [
        '1. Tạo hồ sơ thủ công cấp tỉnh, nội dung mang tiền tố QA-AUTOTEST',
        '2. Chuyển hồ sơ tới Sở Xây dựng',
        '3. Giao đơn vị phối hợp Sở Văn hoá, Thể thao và Du lịch',
        '4. Đăng nhập bằng tài khoản của Sở Văn hoá, Thể thao và Du lịch',
        '5. Mở hồ sơ vừa tạo và ghi các nút trên thẻ phối hợp khi chưa Tiếp nhận',
        '6. Xóa mềm hồ sơ vừa tạo',
        '7. Mở lại hồ sơ và kiểm tra đã xóa',
      ].join('\n')
      : setupSteps('Sở Xây dựng', 'Sở Văn hoá, Thể thao và Du lịch', progress, action),
    expectedResult: expected,
    technique: tech,
    coverage: tech === 'CL' ? 'Validation' : 'State transition',
  });
}

function candidatesFor(step, fallback) {
  if (step === 'B1') return dest.byStep.B1.candidates;
  if (dest.byStep[step]?.candidates?.length) return dest.byStep[step].candidates;
  const hit = dest.destinations.find((d) => d.toStep === step && d.candidates?.length);
  if (hit) return hit.candidates;
  if (later.steps?.[step]?.candidates?.length) return later.steps[step].candidates;
  return fallback;
}

const provinceActions = [];
for (const step of ['B1', 'B2', 'B3', 'B4', 'B5']) {
  for (const act of dest.byStep[step].actions) {
    const after = dest.destinations.find((d) => d.fromStep === step && d.action.code === act.code);
    provinceActions.push({
      flow: 'tỉnh',
      fromStep: step,
      code: act.code,
      label: act.label,
      toStep: after?.toStep || '',
      toHolder: after?.toHolder || '',
      before: candidatesFor(step, units189),
      after: after?.candidates?.length ? after.candidates : candidatesFor(after?.toStep, units189),
    });
  }
}
const laterActions = [
  ['B5E', 'B5E_B5_BACK', 'Không đạt', 'B5'],
  ['B5E', 'B5E_B5S', 'Đạt', 'B5S'],
  ['B5S', 'B5S_B5_BACK', 'Chỉnh sửa kết quả xử lý', 'B5'],
  ['B6', 'B6_B3_BACK', 'Quay lại phân loại HĐND', 'B3'],
  ['B6', 'B6_B7H', 'Trả kết quả', 'B7H'],
  ['B7M', 'B7M_B2_BACK', 'Quay lại phân loại MTTQ', 'B2'],
  ['B7H', 'B7H_B3_BACK', 'Quay lại phân loại HĐND', 'B3'],
  ['B7U', 'B7U_B4_BACK', 'Quay lại UBND giao việc', 'B4'],
];
for (const [fromStep, code, label, toStep] of laterActions) {
  provinceActions.push({
    flow: 'tỉnh',
    fromStep,
    code,
    label,
    toStep,
    toHolder: '',
    before: candidatesFor(fromStep, units189),
    after: candidatesFor(toStep, units189),
  });
}

function transferCase(kind, action, unit, progress, when) {
  const before = when === 'trước';
  return {
    ref: 'D-07; R-02c',
    caseName: `${when === 'trước' ? 'Trước' : 'Sau'} ${action.label} (${action.code}), ${unit} phối hợp Hoàn thành tiến độ ${progress}`,
    priority: 'P0',
    prerequisites: preBase,
    testData: `${DATA}. Luồng ${action.flow}. Bước ${action.fromStep}. Nút ${action.label}. Đơn vị phối hợp: ${unit}. Tiến độ: ${progress}`,
    steps: [
      '1. Tạo hồ sơ thủ công, nội dung mang tiền tố QA-AUTOTEST và mã case',
      `2. Đưa hồ sơ tới bước ${action.fromStep} của luồng ${action.flow}`,
      before ? `3. Giao đơn vị phối hợp ${unit}` : `3. Bấm ${action.label}`,
      before ? '4. Đăng nhập bằng tài khoản của đơn vị phối hợp' : `4. Giao đơn vị phối hợp ${unit} nếu bước đến còn cho giao`,
      before ? '5. Mở hồ sơ, bấm Tiếp nhận, bấm Cập nhật tiến độ' : '5. Đăng nhập bằng tài khoản của đơn vị phối hợp',
      before ? `6. Nhập tiến độ ${progress}` : '6. Mở hồ sơ, bấm Tiếp nhận, bấm Cập nhật tiến độ',
      before ? '7. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp' : `7. Nhập tiến độ ${progress}`,
      before ? '8. Bấm Hoàn thành rồi bấm Đồng ý' : '8. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
      before ? `9. Đăng nhập đơn vị đang giữ và bấm ${action.label}` : '9. Bấm Hoàn thành rồi bấm Đồng ý',
      '10. Tìm mã hồ sơ trên danh sách của đơn vị đang giữ và của đơn vị phối hợp',
      '11. Xóa mềm hồ sơ vừa tạo',
      '12. Mở lại hồ sơ và kiểm tra đã xóa',
    ].join('\n'),
    expectedResult: before
      ? [
        '8. Không có HTTP 404. Thẻ phối hợp hiện Hoàn thành',
        '    - Đơn vị phối hợp tìm thấy mã hồ sơ ở Theo dõi',
        `9. Sau ${action.label}, không có trang 404`,
        '10. Đơn vị nhận còn tìm thấy mã hồ sơ',
        '    - Đơn vị phối hợp không còn thấy hồ sơ sau khi đã chuyển bước',
        '12. Hồ sơ đã xóa không còn ở danh sách thường',
      ].join('\n')
      : [
        '4. Nếu bước đến không cho giao phối hợp thì ghi lại và dừng phần hoàn thành của case này',
        '9. Không có HTTP 404. Thẻ phối hợp hiện Hoàn thành',
        '    - Đơn vị phối hợp tìm thấy mã hồ sơ ở Theo dõi',
        '10. Đơn vị đang giữ còn tìm thấy mã hồ sơ',
        '12. Hồ sơ đã xóa không còn ở danh sách thường',
      ].join('\n'),
    technique: 'ST',
    coverage: 'State transition',
  };
}

group('UC-05 Mỗi lần chuyển hồ sơ › [ST] Trước từng nút chuyển tỉnh');
for (const action of provinceActions) {
  for (const unit of action.before) {
    for (let p = 0; p <= 100; p++) writeCase(transferCase('trước', action, unit, p, 'trước'));
  }
}

group('UC-05 Mỗi lần chuyển hồ sơ › [ST] Sau từng nút chuyển tỉnh');
for (const action of provinceActions) {
  for (const unit of action.after) {
    for (let p = 0; p <= 100; p++) writeCase(transferCase('sau', action, unit, p, 'sau'));
  }
}

group('UC-05 Mỗi lần chuyển hồ sơ › [ST] Chuyển xử lý chính');
for (const destUnit of primaryNames.filter((x) => x !== 'Sở Xây dựng')) {
  const action = { flow: 'tỉnh', fromStep: 'B5', code: 'TRANSFER_PRIMARY', label: `Chuyển xử lý chính sang ${destUnit}` };
  for (const unit of units189) {
    for (let p = 0; p <= 100; p++) writeCase(transferCase('trước', action, unit, p, 'trước'));
  }
  for (const unit of units189) {
    for (let p = 0; p <= 100; p++) writeCase(transferCase('sau', action, unit, p, 'sau'));
  }
}

const communeActions = [];
for (const t of cfg.QT_XA.transitions) {
  communeActions.push({
    flow: 'xã/phường',
    fromStep: t.from,
    code: t.code,
    label: t.label,
    toStep: t.to,
    before: units189,
    after: units189,
  });
}
for (const step of ['B1', 'B2']) {
  communeActions.push({
    flow: 'xã/phường',
    fromStep: step,
    code: 'CANCEL',
    label: 'Hủy tiếp nhận',
    toStep: '',
    before: units189,
    after: units189,
  });
}
for (const step of ['B2', 'B3', 'B4']) {
  for (const destUnit of primaryNames) {
    communeActions.push({
      flow: 'xã/phường',
      fromStep: step,
      code: 'TRANSFER_PRIMARY',
      label: `Chuyển xử lý chính sang ${destUnit}`,
      toStep: step,
      before: units189,
      after: units189,
    });
  }
}
for (const h of cfg.QT_XA.handoffs) {
  communeActions.push({
    flow: 'chuyển quy trình',
    fromStep: h.from,
    code: h.code,
    label: h.label,
    toStep: h.to,
    before: units189,
    after: units189,
  });
}
for (const h of cfg.QT_TINH.handoffs) {
  communeActions.push({
    flow: 'chuyển quy trình',
    fromStep: h.from,
    code: h.code,
    label: h.label,
    toStep: h.to,
    before: h.from === 'B1' ? units188 : units189,
    after: units189,
  });
}

group('UC-05 Mỗi lần chuyển hồ sơ › [ST] Trước từng nút chuyển xã/phường và chuyển quy trình');
for (const action of communeActions) {
  for (const unit of action.before) {
    for (let p = 0; p <= 100; p++) writeCase(transferCase('trước', action, unit, p, 'trước'));
  }
}
group('UC-05 Mỗi lần chuyển hồ sơ › [ST] Sau từng nút chuyển xã/phường và chuyển quy trình');
for (const action of communeActions) {
  for (const unit of action.after) {
    for (let p = 0; p <= 100; p++) writeCase(transferCase('sau', action, unit, p, 'sau'));
  }
}

group('UC-06 Hồ sơ còn trên danh sách › [ST] Tìm mã sau Hoàn thành và sau chuyển');
const listCases = [
  ['Sau Hoàn thành, đơn vị đang giữ tìm mã ở Đang xử lý', 'Đang xử lý', 'đơn vị đang giữ'],
  ['Sau Hoàn thành, đơn vị đang giữ tìm mã ở Theo dõi', 'Theo dõi', 'đơn vị đang giữ'],
  ['Sau Hoàn thành, đơn vị phối hợp tìm mã ở Theo dõi', 'Theo dõi', 'đơn vị phối hợp'],
  ['Sau Hoàn thành, mở lại chi tiết từ dòng trên danh sách', 'Theo dõi', 'đơn vị phối hợp'],
  ['Sau chuyển bước, đơn vị cũ tìm mã ở Theo dõi', 'Theo dõi', 'đơn vị cũ'],
  ['Sau chuyển bước, đơn vị nhận tìm mã ở Đang xử lý', 'Đang xử lý', 'đơn vị nhận'],
];
for (const [name, mode, who] of listCases) {
  writeCase({
    ref: 'D-07; R-01',
    caseName: name,
    priority: 'P0',
    prerequisites: preBase,
    testData: `${DATA}. Chế độ xem: ${mode}. Người tìm: ${who}`,
    steps: [
      '1. Tạo hồ sơ thủ công cấp tỉnh, nội dung mang tiền tố QA-AUTOTEST',
      '2. Chuyển hồ sơ tới Sở Xây dựng',
      '3. Giao đơn vị phối hợp Sở Văn hoá, Thể thao và Du lịch',
      '4. Sở Văn hoá Tiếp nhận, Hoàn thành tiến độ 50 rồi Đồng ý',
      name.includes('chuyển bước') ? '5. Sở Xây dựng bấm Gửi đánh giá' : `5. Đăng nhập ${who}`,
      `6. Mở danh sách chế độ ${mode} và tìm mã hồ sơ`,
      name.includes('mở lại chi tiết') ? '7. Mở chi tiết từ dòng tìm được' : '7. Ghi kết quả tìm',
      '8. Xóa mềm hồ sơ vừa tạo',
      '9. Mở lại hồ sơ và kiểm tra đã xóa',
    ].join('\n'),
    expectedResult: [
      '4. Không có HTTP 404',
      name.includes('đơn vị phối hợp') || name.includes('mở lại chi tiết')
        ? `6. Mã hồ sơ có trong danh sách ${mode}`
        : name.includes('đơn vị cũ')
          ? '6. Mã hồ sơ có trong danh sách Theo dõi của đơn vị cũ'
          : name.includes('đơn vị nhận')
            ? '6. Mã hồ sơ có trong danh sách Đang xử lý của đơn vị nhận'
            : `6. Ghi việc mã hồ sơ có mặt hay không ở ${mode}`,
      name.includes('mở lại chi tiết') ? '7. Trang chi tiết mở được, không phải trang 404' : '7. Kết quả tìm được ghi lại',
      '9. Hồ sơ đã xóa không còn ở danh sách thường',
    ].join('\n'),
    technique: 'ST',
    coverage: 'State transition',
  });
}

group('UC-07 Nhiều đơn vị phối hợp cùng lúc › [ST] Hai đơn vị');
writeCase({
  ref: 'R-02c',
  caseName: 'Giao Sở Văn hoá và Sở Công Thương, Sở Văn hoá Hoàn thành tiến độ 50, Sở Công Thương vẫn cập nhật được',
  priority: 'P1',
  prerequisites: preBase,
  testData: `${DATA}. Hai đơn vị phối hợp: Sở Văn hoá, Thể thao và Du lịch; Sở Công Thương. Tiến độ: 50`,
  steps: [
    '1. Tạo hồ sơ thủ công cấp tỉnh, nội dung mang tiền tố QA-AUTOTEST',
    '2. Chuyển hồ sơ tới Sở Xây dựng',
    '3. Giao phối hợp Sở Văn hoá, Thể thao và Du lịch và Sở Công Thương',
    '4. Sở Văn hoá Tiếp nhận, Hoàn thành tiến độ 50 rồi Đồng ý',
    '5. Sở Công Thương Tiếp nhận và mở Cập nhật tiến độ',
    '6. Tìm mã hồ sơ ở Theo dõi của Sở Văn hoá',
    '7. Xóa mềm hồ sơ vừa tạo',
    '8. Mở lại hồ sơ và kiểm tra đã xóa',
  ].join('\n'),
  expectedResult: [
    '4. Không có HTTP 404. Thẻ Sở Văn hoá hiện Hoàn thành',
    '5. Sở Công Thương vẫn mở được Cập nhật tiến độ',
    '6. Sở Văn hoá tìm thấy mã hồ sơ ở Theo dõi',
    '8. Hồ sơ đã xóa không còn ở danh sách thường',
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});
writeCase({
  ref: 'R-02c',
  caseName: 'Giao Sở Văn hoá và Sở Công Thương, cả hai Hoàn thành tiến độ 100',
  priority: 'P1',
  prerequisites: preBase,
  testData: `${DATA}. Hai đơn vị phối hợp cùng Hoàn thành tiến độ 100`,
  steps: [
    '1. Tạo hồ sơ thủ công cấp tỉnh, nội dung mang tiền tố QA-AUTOTEST',
    '2. Chuyển hồ sơ tới Sở Xây dựng',
    '3. Giao phối hợp Sở Văn hoá, Thể thao và Du lịch và Sở Công Thương',
    '4. Sở Văn hoá Tiếp nhận, Hoàn thành tiến độ 100 rồi Đồng ý',
    '5. Sở Công Thương Tiếp nhận, Hoàn thành tiến độ 100 rồi Đồng ý',
    '6. Tìm mã hồ sơ ở Theo dõi của từng đơn vị phối hợp',
    '7. Xóa mềm hồ sơ vừa tạo',
    '8. Mở lại hồ sơ và kiểm tra đã xóa',
  ].join('\n'),
  expectedResult: [
    '4. Không có HTTP 404',
    '5. Không có HTTP 404',
    '6. Mỗi đơn vị phối hợp tìm thấy mã hồ sơ ở Theo dõi',
    '8. Hồ sơ đã xóa không còn ở danh sách thường',
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});

await new Promise((resolve, reject) => stream.end((err) => (err ? reject(err) : resolve())));

const wb = new ExcelJS.stream.xlsx.WorkbookWriter({ filename: XLSX, useStyles: false });
const ws = wb.addWorksheet('Hoàn thành phối hợp');
ws.addRow(['ID', 'Requirement / Rule Ref', 'Tên Test Case', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế']).commit();
const rl = fs.readFileSync(NDJSON, 'utf8').split('\n');
let lastGroup = '';
let excelRows = 0;
for (const line of rl) {
  if (!line) continue;
  const c = JSON.parse(line);
  if (c.group !== lastGroup) {
    ws.addRow([c.group]).commit();
    lastGroup = c.group;
    excelRows += 1;
  }
  ws.addRow([c.id, c.ref, c.caseName, c.priority, c.prerequisites, c.testData, c.steps, c.expectedResult, c.technique, c.coverage, '', '']).commit();
  excelRows += 1;
}
await ws.commit();
await wb.commit();

const summary = {
  count,
  groups: byGroup,
  groupCount: groups.length,
  lastId: `INT04_${String(n).padStart(6, '0')}`,
  excelRows,
  provinceActions: provinceActions.map((a) => ({ code: a.code, from: a.fromStep, before: a.before.length, after: a.after.length })),
  communeActions: communeActions.length,
  primaryDestinations: primaryNames.filter((x) => x !== 'Sở Xây dựng'),
  files: { NDJSON, XLSX },
};
fs.writeFileSync(SUMMARY, JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ count, groups: byGroup, lastId: summary.lastId, excelRows, communeActions: communeActions.length }, null, 2));
