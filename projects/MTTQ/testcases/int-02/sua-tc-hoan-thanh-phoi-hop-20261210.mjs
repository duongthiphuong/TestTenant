/** Áp dụng toàn bộ đề xuất review đã được chọn vào bộ case hoàn thành phối hợp. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const survey = JSON.parse(fs.readFileSync(path.join(here, 'khao-sat-don-vi-phoi-hop-20261210.json'), 'utf8'));
const dest = JSON.parse(fs.readFileSync(path.join(here, 'khao-sat-dich-chuyen-20261210.json'), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'khao-sat-cau-hinh-chuyen-20261210.json'), 'utf8'));

const units189 = survey.candidates;
const units188 = dest.byStep.B1.candidates;

function loaiDonVi(name) {
  if (name.startsWith('Sở ')) return 'Sở';
  if (name.startsWith('UBND tỉnh')) return 'UBND tỉnh';
  if (name.startsWith('UBND Xã')) return 'UBND xã';
  if (name.startsWith('UBND Phường')) return 'UBND phường';
  if (name.startsWith('HĐND tỉnh')) return 'HĐND tỉnh';
  if (name.startsWith('HĐND Xã')) return 'HĐND xã';
  if (name.startsWith('HĐND Phường')) return 'HĐND phường';
  if (name.startsWith('Ủy ban MTTQ Việt Nam tỉnh')) return 'MTTQ tỉnh';
  if (name.startsWith('Ủy ban MTTQ Việt Nam Xã')) return 'MTTQ xã';
  if (name.startsWith('Ủy ban MTTQ Việt Nam Phường')) return 'MTTQ phường';
  if (name.startsWith('Ban dân chủ')) return 'Ban dân chủ';
  return name;
}

const daiDienUuTien = {
  'Sở': 'Sở Văn hoá, Thể thao và Du lịch',
  'UBND tỉnh': 'UBND tỉnh Cao Bằng',
  'UBND xã': 'UBND Xã Đình Phong',
  'UBND phường': 'UBND Phường Thục Phán',
  'HĐND tỉnh': 'HĐND tỉnh Cao Bằng',
  'HĐND xã': 'HĐND Xã Đình Phong',
  'HĐND phường': 'HĐND Phường Thục Phán',
  'MTTQ tỉnh': 'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng',
  'MTTQ xã': 'Ủy ban MTTQ Việt Nam Xã Đình Phong',
  'MTTQ phường': 'Ủy ban MTTQ Việt Nam Phường Thục Phán',
  'Ban dân chủ': 'Ban dân chủ MTTQ tỉnh Cao Bằng',
};

function chonDaiDien(list) {
  const groups = new Map();
  for (const name of list) {
    const kind = loaiDonVi(name);
    if (!groups.has(kind)) groups.set(kind, []);
    groups.get(kind).push(name);
  }
  const picked = [];
  for (const [kind, members] of groups) {
    const pref = daiDienUuTien[kind];
    picked.push(pref && members.includes(pref) ? pref : members[0]);
  }
  return picked;
}
const reps = chonDaiDien(units189);
const blockedUnits = new Set(['Công an tỉnh', 'Thi hành án dân sự tỉnh', 'Bộ Chỉ huy Quân sự tỉnh']);

const sharedDir = path.join(here, '../../testdata/phoi-hop');
fs.mkdirSync(sharedDir, { recursive: true });
fs.writeFileSync(path.join(sharedDir, 'QA-AUTOTEST-20mib.bin'), Buffer.alloc(20971520, 65));
fs.writeFileSync(path.join(sharedDir, 'QA-AUTOTEST-20mib-plus-1.bin'), Buffer.alloc(20971521, 65));

let n = 25;
const nextId = () => 'INT04_' + String(++n).padStart(7, '0');
const cases = [];
function add(c) {
  cases.push({
    group: c.group,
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
  });
  return cases[cases.length - 1].id;
}

const PRE = [
  '- Mở F12, chọn Network, tick Preserve log trước bước 1. Quên thì vế Network ghi Blocked, không ghi Passed',
  '- Tài khoản luồng tỉnh: ban_dan_chu_tinh, mttq_tinh, hdnd_tinh, ubnd_tinh, so_xay_dung',
  '- Tài khoản đơn vị phối hợp gắn đúng đơn vị. Chưa có thì tạo QA-AUTOTEST gắn đúng đơn vị, vai trò theo blueprint mục 8. Tạo không được thì Blocked, không chấm Failed',
  '- Môi trường UAT https://ubmattran-caobang.ddns.net',
].join('\n');

const DUNG = [
  '1. Đăng nhập ban_dan_chu_tinh',
  '2. Mở /admin/Petitions/CreateManual',
  '3. Chọn cấp tỉnh',
  '4. Điền họ tên người gửi QA-AUTOTEST Nguyen Van Test',
  '5. Điền điện thoại 0900000000',
  '6. Điền email qa-autotest-<RUN_ID>@example.com',
  '7. Điền địa chỉ QA-AUTOTEST địa chỉ kiểm thử',
  '8. Điền nội dung QA-AUTOTEST <MÃ> <RUN_ID>',
  '9. Điền HandlingLevel, AreaWardId, CategoryId, SituationStatus, CitizenAudienceIds, ReceptionSource',
  '10. Bấm Lưu',
  '11. Bấm Gửi MTTQ phân loại',
  '12. Đăng nhập mttq_tinh',
  '13. Bấm Chuyển HĐND tỉnh',
  '14. Đăng nhập hdnd_tinh',
  '15. Bấm Chuyển UBND tỉnh',
  '16. Đăng nhập ubnd_tinh',
  '17. Bấm Giao sở/ngành',
  '18. Chọn Sở Xây dựng',
  '19. Xác nhận giao',
].join('\n');

const DON = [
  'Sau case, chạy bất kể kết quả:',
  'a. Đăng nhập admin',
  'b. Tìm «QA-AUTOTEST <MÃ> <RUN_ID>»',
  'c. Xóa mềm hồ sơ vừa tạo',
  'd. Tick «Xem hồ sơ đã xóa»',
  'e. Bấm Lọc',
  'f. Bỏ tick «Xem hồ sơ đã xóa»',
  'g. Tìm lại ở Đang xử lý',
  'h. Tìm lại ở Theo dõi',
].join('\n');

const DON_EXP = [
  'd. Có đúng 1 dòng mang mã hồ sơ vừa tạo',
  'g. 0 dòng ở Đang xử lý. Còn thì ghi CLEANUP_FAILED',
  'h. 0 dòng ở Theo dõi. Còn thì ghi CLEANUP_FAILED',
].join('\n');

const DATA = 'Tạo mới trong case, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn';

function completeSteps(unitExpr, progressStep, extraBefore = []) {
  return [
    DUNG,
    `20. Đăng nhập so_xay_dung`,
    `21. Giao đơn vị phối hợp ${unitExpr}`,
    `22. Đăng nhập tài khoản của ${unitExpr}`,
    '23. Mở hồ sơ vừa tạo từ danh sách',
    '24. Bấm Tiếp nhận trên thẻ đơn vị phối hợp',
    '25. Bấm Cập nhật tiến độ',
    progressStep,
    '27. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
    ...extraBefore,
  ].join('\n');
}

const id026 = add({
  group: 'UC-01 Tái hiện triệu chứng đã báo › [ST] Chuyển trạng thái',
  id: 'INT04_0000026',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp mở từ danh sách, Hoàn thành tiến độ 50 rồi Đồng ý',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Đơn vị phối hợp: Sở Văn hoá, Thể thao và Du lịch. Tiến độ: 50`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
    '31. Mở danh sách Theo dõi',
    '32. Tìm mã hồ sơ vừa tạo',
    '33. Đăng nhập so_xay_dung',
    '34. Mở danh sách Đang xử lý',
    '35. Tìm mã hồ sơ vừa tạo',
    '36. Nếu không thấy, mở danh sách Theo dõi của so_xay_dung',
    '37. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Hiện hộp «Bạn chắc chắn?» với Đồng ý và Hủy bỏ',
    '29. CompleteAssignment không trả HTTP 404',
    '    - Trang sau chuyển hướng không phải trang 404',
    '    - Thẻ phối hợp hiện Hoàn thành và tiến độ 50',
    '32. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
    '35. Có mã hồ sơ ở Đang xử lý của Sở Xây dựng, hoặc',
    '37. Có mã hồ sơ ở Theo dõi của Sở Xây dựng. Không có ở cả hai thì Failed',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'Happy path',
});

const id027 = add({
  group: 'UC-01 Tái hiện triệu chứng đã báo › [ST] Chuyển trạng thái',
  id: 'INT04_0000027',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp mở từ danh sách, Hoàn thành tiến độ 100 rồi Đồng ý',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Đơn vị phối hợp: Sở Văn hoá, Thể thao và Du lịch. Tiến độ: 100`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 100'),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
    '31. Mở danh sách Theo dõi',
    '32. Tìm mã hồ sơ vừa tạo',
    '33. Đăng nhập so_xay_dung',
    '34. Mở danh sách Đang xử lý',
    '35. Tìm mã hồ sơ vừa tạo',
    '36. Nếu không thấy, mở danh sách Theo dõi của so_xay_dung',
    '37. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Hiện hộp «Bạn chắc chắn?» với Đồng ý và Hủy bỏ',
    '29. CompleteAssignment không trả HTTP 404',
    '    - Trang sau chuyển hướng không phải trang 404',
    '    - Thẻ phối hợp hiện Hoàn thành và tiến độ 100',
    '32. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
    '35. Có mã hồ sơ ở Đang xử lý của Sở Xây dựng, hoặc',
    '37. Có mã hồ sơ ở Theo dõi của Sở Xây dựng. Không có ở cả hai thì Failed',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'Happy path',
});
n = 27;

add({
  group: 'UC-01 Tái hiện triệu chứng đã báo › [ST] Chuyển trạng thái',
  id: 'INT04_0000028',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp mở đường quản trị kèm địa chỉ quay lại danh sách, Hoàn thành tiến độ 50',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Đường mở: /admin/Petitions/Detail?id=<id hồ sơ vừa tạo>&returnUrl=<URL danh sách Đang xử lý, encode>. Tiến độ: 50`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50').replace(
      '23. Mở hồ sơ vừa tạo từ danh sách',
      '23. Lấy id hồ sơ từ URL khi mở hồ sơ\n23b. Mở /admin/Petitions/Detail?id=<id hồ sơ vừa tạo>&returnUrl=<URL danh sách Đang xử lý, encode>',
    ),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Ghi URL hiện tại trên thanh địa chỉ',
    '31. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
    '32. Mở danh sách Theo dõi',
    '33. Tìm mã hồ sơ vừa tạo',
    '34. Đăng nhập so_xay_dung',
    '35. Mở danh sách Đang xử lý',
    '36. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Hiện hộp «Bạn chắc chắn?» với Đồng ý và Hủy bỏ',
    '29. CompleteAssignment không trả HTTP 404',
    '    - Thẻ phối hợp hiện Hoàn thành và tiến độ 50',
    '30. Trang chi tiết mở được, không phải trang 404',
    '33. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
    '36. Có mã hồ sơ ở Đang xử lý hoặc Theo dõi của Sở Xây dựng. Không có ở cả hai thì Failed',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});

add({
  group: 'UC-01 Tái hiện triệu chứng đã báo › [ST] Chuyển trạng thái',
  id: 'INT04_0000029',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp mở từ danh sách rồi quay lại theo địa chỉ quay lại sau khi Hoàn thành tiến độ 50',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ: 50. Sau hoàn thành quay lại danh sách theo returnUrl`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Ghi URL hiện tại trên thanh địa chỉ',
    '31. Bấm nút quay lại danh sách theo returnUrl',
    '32. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
    '33. Mở danh sách Theo dõi',
    '34. Tìm mã hồ sơ vừa tạo',
    '35. Đăng nhập so_xay_dung',
    '36. Mở danh sách Đang xử lý',
    '37. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '29. CompleteAssignment không trả HTTP 404',
    '    - Thẻ phối hợp hiện Hoàn thành và tiến độ 50',
    '30. URL chi tiết không có tiền tố /admin, không phải trang 404',
    '31. Danh sách mở được, không phải trang 404',
    '34. Có đúng một dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
    '37. Có mã hồ sơ ở Đang xử lý hoặc Theo dõi của Sở Xây dựng. Không có ở cả hai thì Failed',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});
n = 29;

const idUc02 = add({
  group: 'UC-02 Từng đơn vị phối hợp › [EP] Hoàn thành tiến độ 100',
  ref: 'R-02c',
  caseName: 'Đơn vị đại diện từng loại trong bảng DATA_UC02 Hoàn thành tiến độ 100 rồi Đồng ý',
  priority: 'P0',
  prerequisites: PRE + '\n- Chạy một lượt cho mỗi dòng của DATA_UC02\n- Đơn vị Công an tỉnh, Thi hành án dân sự tỉnh, Bộ Chỉ huy Quân sự tỉnh: tạo tài khoản đúng vai trò không được thì Blocked, không chấm Failed',
  testData: `${DATA}. Lấy Đơn vị phối hợp từ từng dòng DATA_UC02. Tiến độ: 100`,
  steps: [
    completeSteps('<Đơn vị phối hợp>', '26. Nhập tiến độ 100'),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Mở danh sách Theo dõi của đơn vị phối hợp',
    '31. Tìm mã hồ sơ vừa tạo',
    '32. Đăng nhập so_xay_dung',
    '33. Mở danh sách Đang xử lý',
    '34. Tìm mã hồ sơ vừa tạo',
    '35. Nếu không thấy, mở Theo dõi của so_xay_dung và tìm lại',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Hiện hộp «Bạn chắc chắn?» với Đồng ý và Hủy bỏ',
    '29. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành và tiến độ 100',
    '31. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
    '34. Có mã hồ sơ ở Đang xử lý hoặc Theo dõi của Sở Xây dựng. Không có ở cả hai thì Failed',
    DON_EXP,
  ].join('\n'),
  technique: 'EP',
  coverage: 'Happy path',
});

add({
  group: 'UC-02 Từng đơn vị phối hợp › [EP] Hoàn thành tiến độ 100',
  ref: 'R-02c',
  caseName: 'Sở Xây dựng là đơn vị phối hợp khi xử lý chính là Sở Văn hoá, Hoàn thành tiến độ 100',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. Xử lý chính: Sở Văn hoá, Thể thao và Du lịch. Đơn vị phối hợp: Sở Xây dựng. Tiến độ: 100`,
  steps: [
    DUNG.replace('18. Chọn Sở Xây dựng', '18. Chọn Sở Văn hoá, Thể thao và Du lịch'),
    '20. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
    '21. Giao đơn vị phối hợp Sở Xây dựng',
    '22. Đăng nhập tài khoản của Sở Xây dựng',
    '23. Mở hồ sơ vừa tạo từ danh sách',
    '24. Bấm Tiếp nhận trên thẻ đơn vị phối hợp',
    '25. Bấm Cập nhật tiến độ',
    '26. Nhập tiến độ 100',
    '27. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Mở danh sách Theo dõi của Sở Xây dựng',
    '31. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '29. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành và tiến độ 100',
    '31. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của Sở Xây dựng',
    DON_EXP,
  ].join('\n'),
  technique: 'EP',
  coverage: 'Positive',
});

add({
  group: 'UC-02 Từng đơn vị phối hợp › [EG] Danh sách giao phối hợp',
  ref: 'R-02c',
  caseName: 'Ban dân chủ MTTQ Xã Đình Phong không có trong danh sách phối hợp khi xử lý chính là Sở Xây dựng',
  priority: 'P2',
  prerequisites: PRE,
  testData: `${DATA}. Đơn vị cần đối chiếu: Ban dân chủ MTTQ Xã Đình Phong`,
  steps: [
    DUNG,
    '20. Đăng nhập so_xay_dung',
    '21. Mở danh sách giao đơn vị phối hợp',
    '22. Ghi việc Ban dân chủ MTTQ Xã Đình Phong có mặt hay không',
    DON,
  ].join('\n'),
  expectedResult: [
    '21. Danh sách giao phối hợp mở được, không có HTTP 404',
    '22. Ghi lại danh sách đang hiện và việc đơn vị này có mặt hay không. Không chấm đạt hay không đạt chỉ vì đơn vị vắng mặt',
    DON_EXP,
  ].join('\n'),
  technique: 'EG',
  coverage: 'Business rule',
});

const idLuu = add({
  group: 'UC-03 Tiến độ › [EP] Lưu từng số nguyên 0 đến 100 trên Sở Văn hoá',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp Lưu tiến độ lấy từ bảng DATA_UC03_LUU',
  priority: 'P1',
  prerequisites: PRE + '\n- Chạy một lượt cho mỗi dòng của DATA_UC03_LUU',
  testData: `${DATA}. Lấy tiến độ từ từng dòng DATA_UC03_LUU`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ <Tiến độ>'),
    '28. Bấm Lưu',
    '29. Mở lại Cập nhật tiến độ',
    '30. Mở danh sách Đang xử lý của đơn vị phối hợp',
    '31. Tìm mã hồ sơ vừa tạo',
    '32. Mở danh sách Theo dõi của đơn vị phối hợp',
    '33. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Modal đóng',
    '    - Thẻ ở cột Đang làm, hiện tiến độ <Tiến độ>',
    '    - Không có HTTP 404',
    '29. Ô tiến độ bằng <Tiến độ>. Ô kết quả giữ nội dung đã nhập',
    '31. Ghi chế độ xem có mã hồ sơ',
    '33. Mất mã hồ sơ ở cả Đang xử lý lẫn Theo dõi thì Failed',
    DON_EXP,
  ].join('\n'),
  technique: 'EP',
  coverage: 'Positive',
});

const idHt = add({
  group: 'UC-03 Tiến độ › [EP] Hoàn thành từng số nguyên 0 đến 100 trên Sở Văn hoá',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp Hoàn thành tiến độ lấy từ bảng DATA_UC03_HT rồi Đồng ý',
  priority: 'P0',
  prerequisites: PRE + '\n- Chạy một lượt cho mỗi dòng của DATA_UC03_HT\n- Dòng tiến độ 100 lấy kết quả theo INT04_0000027 cùng bản dựng',
  testData: `${DATA}. Lấy tiến độ từ từng dòng DATA_UC03_HT`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ <Tiến độ>'),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Mở danh sách Theo dõi của đơn vị phối hợp',
    '31. Tìm mã hồ sơ vừa tạo',
    '32. Đăng nhập so_xay_dung',
    '33. Mở danh sách Đang xử lý',
    '34. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Hiện hộp «Bạn chắc chắn?» với Đồng ý và Hủy bỏ',
    '29. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành và tiến độ <Tiến độ>',
    '31. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
    '34. Có mã hồ sơ ở Đang xử lý hoặc Theo dõi của Sở Xây dựng. Không có ở cả hai thì Failed',
    DON_EXP,
  ].join('\n'),
  technique: 'EP',
  coverage: 'Positive',
});

const idDaiDien = add({
  group: 'UC-03 Tiến độ › [EP] Đơn vị đại diện từng loại và năm mức chọn nhanh',
  ref: 'R-02c',
  caseName: 'Đơn vị đại diện bấm nút chọn nhanh rồi Hoàn thành và Đồng ý, theo bảng DATA_UC03_DAIDIEN',
  priority: 'P1',
  prerequisites: PRE + '\n- Chạy một lượt cho mỗi dòng của DATA_UC03_DAIDIEN\n- Đơn vị Công an tỉnh, Thi hành án dân sự tỉnh, Bộ Chỉ huy Quân sự tỉnh: tạo tài khoản đúng vai trò không được thì Blocked, không chấm Failed',
  testData: `${DATA}. Lấy đơn vị và mức chọn nhanh từ từng dòng DATA_UC03_DAIDIEN`,
  steps: [
    completeSteps('<Đơn vị phối hợp>', '26. Bấm nút chọn nhanh <Tiến độ>%'),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Mở danh sách Theo dõi của đơn vị phối hợp',
    '31. Tìm mã hồ sơ vừa tạo',
    '32. Đăng nhập so_xay_dung',
    '33. Mở danh sách Đang xử lý',
    '34. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '26. Nút <Tiến độ>% ở trạng thái chọn, ô tiến độ bằng <Tiến độ>',
    '29. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành và tiến độ <Tiến độ>',
    '31. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
    '34. Có mã hồ sơ ở Đang xử lý hoặc Theo dõi của Sở Xây dựng. Không có ở cả hai thì Failed',
    DON_EXP,
  ].join('\n'),
  technique: 'EP',
  coverage: 'Positive',
});

for (const p of [0, 25, 50, 75, 100]) {
  add({
    group: 'UC-03 Tiến độ › [EP] Nút chọn nhanh rồi Lưu trên Sở Văn hoá',
    ref: 'R-02c',
    caseName: `Sở Văn hoá phối hợp bấm nút chọn nhanh ${p}% rồi Lưu`,
    priority: 'P1',
    prerequisites: PRE,
    testData: `${DATA}. Nút chọn nhanh: ${p}%`,
    steps: [
      completeSteps('Sở Văn hoá, Thể thao và Du lịch', `26. Bấm nút chọn nhanh ${p}%`),
      '28. Bấm Lưu',
      '29. Mở lại Cập nhật tiến độ',
      '30. Mở danh sách Đang xử lý của đơn vị phối hợp',
      '31. Tìm mã hồ sơ vừa tạo',
      '32. Mở danh sách Theo dõi của đơn vị phối hợp',
      '33. Tìm mã hồ sơ vừa tạo',
      DON,
    ].join('\n'),
    expectedResult: [
      `26. Nút ${p}% ở trạng thái chọn, ô tiến độ bằng ${p}`,
      '28. Modal đóng. Thẻ ở cột Đang làm. Không có HTTP 404',
      `29. Ô tiến độ bằng ${p}`,
      '33. Mất mã hồ sơ ở cả Đang xử lý lẫn Theo dõi thì Failed',
      DON_EXP,
    ].join('\n'),
    technique: 'EP',
    coverage: 'Positive',
  });
}

add({
  group: 'UC-03 Tiến độ › [BVA] Giá trị biên của ô tiến độ',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp để trống tiến độ rồi Hoàn thành',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ: để trống`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Không nhập tiến độ, để ô trống'),
    '28. Bấm Hoàn thành',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Form không gửi',
    '    - Ô tiến độ báo bắt buộc',
    '    - Không có request CompleteAssignment trong Network',
    '    - Không hiện hộp «Bạn chắc chắn?»',
    DON_EXP,
  ].join('\n'),
  technique: 'BVA',
  coverage: 'Boundary',
});

for (const [value, tech, name] of [['-1', 'BVA', 'Nhập tiến độ -1 rồi Hoàn thành'], ['101', 'BVA', 'Nhập tiến độ 101 rồi Hoàn thành'], ['1.5', 'EP', 'Nhập tiến độ 1.5 rồi Hoàn thành']]) {
  add({
    group: tech === 'BVA' ? 'UC-03 Tiến độ › [BVA] Giá trị biên của ô tiến độ' : 'UC-03 Tiến độ › [EP] Giá trị lệch bước của ô tiến độ',
    ref: 'R-02c',
    caseName: `Sở Văn hoá phối hợp ${name}`,
    priority: 'P1',
    prerequisites: PRE,
    testData: `${DATA}. Tiến độ: ${value}`,
    steps: [
      completeSteps('Sở Văn hoá, Thể thao và Du lịch', `26. Nhập tiến độ ${value}`),
      '28. Bấm Hoàn thành',
      DON,
    ].join('\n'),
    expectedResult: [
      '28. Form không gửi',
      '    - Trình duyệt báo lỗi ràng buộc tại ô tiến độ, chép nguyên văn',
      '    - Không có request CompleteAssignment',
      '    - Gửi được thì Failed',
      DON_EXP,
    ].join('\n'),
    technique: tech,
    coverage: tech === 'BVA' ? 'Boundary' : 'Negative',
  });
}

add({
  group: 'UC-03 Tiến độ › [EG] Đoán lỗi ô tiến độ',
  ref: 'R-02c',
  caseName: 'Sở Văn hoá phối hợp nhập tiến độ abc rồi Hoàn thành',
  priority: 'P2',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ: abc`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ abc'),
    '28. Bấm Hoàn thành',
    DON,
  ].join('\n'),
  expectedResult: [
    '26. Ô số không nhận chữ, ô vẫn trống',
    '28. Báo trường bắt buộc. Không có request CompleteAssignment',
    DON_EXP,
  ].join('\n'),
  technique: 'EG',
  coverage: 'Negative',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [ST] Trạng thái thẻ',
  ref: 'R-02c',
  caseName: 'Thẻ phối hợp còn Chưa làm thì ghi các nút đang hiện',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Chưa bấm Tiếp nhận`,
  steps: [
    DUNG,
    '20. Đăng nhập so_xay_dung',
    '21. Giao đơn vị phối hợp Sở Văn hoá, Thể thao và Du lịch',
    '22. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
    '23. Mở hồ sơ vừa tạo',
    '24. Ghi các nút trên thẻ phối hợp khi chưa Tiếp nhận',
    DON,
  ].join('\n'),
  expectedResult: [
    '24. Thẻ phối hợp nằm ở cột «Chưa làm»',
    '    - Có nút Tiếp nhận',
    '    - Không có nút Cập nhật tiến độ',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [CL] Nhánh trên modal',
  ref: 'R-02c',
  caseName: 'Mở Cập nhật tiến độ lần đầu và đọc trạng thái mặc định từng ô',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. Mở modal lần đầu, chưa nhập`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Không nhập gì, đọc trạng thái mặc định'),
    DON,
  ].join('\n'),
  expectedResult: [
    '26. Không nút chọn nhanh nào được chọn',
    '    - Ô tiến độ trống, placeholder 0',
    '    - Ô kết quả trống',
    '    - Chưa có file',
    '    - Dòng gợi ý tối đa 20MB hiện trên modal',
    '    - Có ba nút Hoàn thành, Lưu, Hủy',
    DON_EXP,
  ].join('\n'),
  technique: 'CL',
  coverage: 'Positive',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [CL] Nhánh trên modal',
  ref: 'R-02c',
  caseName: 'Mở Cập nhật tiến độ rồi bấm Hủy',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ: 50`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Bấm Hủy trên modal',
    DON,
  ].join('\n'),
  expectedResult: ['28. Thẻ chưa chuyển Hoàn thành. Không có HTTP 404', DON_EXP].join('\n'),
  technique: 'CL',
  coverage: 'Validation',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [CL] Nhánh trên modal',
  ref: 'R-02c',
  caseName: 'Hoàn thành khi trống kết quả xử lý',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ: 50. Kết quả xử lý để trống`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50').replace('27. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp', '27. Để trống ô Kết quả xử lý, không gõ gì'),
    '28. Bấm Hoàn thành',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Form không gửi',
    '    - Ô Kết quả xử lý báo bắt buộc',
    '    - Không có request CompleteAssignment trong Network',
    '    - Không hiện hộp «Bạn chắc chắn?»',
    DON_EXP,
  ].join('\n'),
  technique: 'CL',
  coverage: 'Validation',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [CL] Nhánh trên modal',
  ref: 'R-02c',
  caseName: 'Hoàn thành khi trống cả tiến độ và kết quả',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ để trống. Kết quả xử lý để trống`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Không nhập tiến độ, để ô trống').replace('27. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp', '27. Để trống ô Kết quả xử lý'),
    '28. Bấm Hoàn thành',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Form không gửi',
    '    - Ô còn trống báo bắt buộc',
    '    - Không có request CompleteAssignment trong Network',
    '    - Không hiện hộp «Bạn chắc chắn?»',
    DON_EXP,
  ].join('\n'),
  technique: 'CL',
  coverage: 'Validation',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [CL] Nhánh trên modal',
  ref: 'R-02c',
  caseName: 'Lưu khi trống tiến độ',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ để trống. Kết quả: QA-AUTOTEST kết quả phối hợp`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Không nhập tiến độ, để ô trống'),
    '28. Bấm Lưu',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Ghi form có chặn hay không',
    '    - Gửi được thì chép giá trị đã lưu và trạng thái thẻ',
    '    - Không có HTTP 404',
    '    - Không có HTTP 5xx',
    DON_EXP,
  ].join('\n'),
  technique: 'CL',
  coverage: 'Validation',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [CL] Nhánh trên modal',
  ref: 'R-02c',
  caseName: 'Lưu khi trống kết quả xử lý',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ: 50. Kết quả xử lý để trống`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50').replace('27. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp', '27. Để trống ô Kết quả xử lý'),
    '28. Bấm Lưu',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Ghi form có chặn hay không',
    '    - Gửi được thì chép giá trị đã lưu và trạng thái thẻ',
    '    - Không có HTTP 404',
    '    - Không có HTTP 5xx',
    DON_EXP,
  ].join('\n'),
  technique: 'CL',
  coverage: 'Validation',
});

for (const [name, action, expected, tech, coverage] of [
  ['Hoàn thành rồi bấm Hủy bỏ trên hộp xác nhận', '28. Bấm Hoàn thành\n29. Bấm Hủy bỏ', '29. Thẻ chưa chuyển Hoàn thành. Không có HTTP 404', 'CL', 'Validation'],
  ['Hoàn thành rồi đóng hộp xác nhận bằng nút đóng nếu nút đó có', '28. Bấm Hoàn thành\n29. Bấm nút đóng hộp xác nhận nếu nút đó có', '29. Ghi hành vi thật. Không có HTTP 404', 'CL', 'Validation'],
  ['Hoàn thành rồi nhấn Esc trên hộp xác nhận', '28. Bấm Hoàn thành\n29. Nhấn Esc', '29. Ghi hành vi thật. Không có HTTP 404', 'CL', 'Validation'],
]) {
  add({
    group: 'UC-04 Các cách bấm Hoàn thành › [CL] Nhánh trên modal',
    ref: 'R-02c',
    caseName: name,
    priority: 'P1',
    prerequisites: PRE,
    testData: `${DATA}. Tiến độ: 50`,
    steps: [completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'), action, DON].join('\n'),
    expectedResult: [expected, DON_EXP].join('\n'),
    technique: tech,
    coverage,
  });
}

const idKhongFile = add({
  group: 'UC-04 Các cách bấm Hoàn thành › [EP] Đính file',
  ref: 'R-02c',
  caseName: 'Hoàn thành tiến độ 50 không đính file',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ: 50. Không đính file`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Mở danh sách Theo dõi của đơn vị phối hợp',
    '31. Tìm mã hồ sơ vừa tạo',
    '32. Đăng nhập so_xay_dung',
    '33. Mở danh sách Đang xử lý',
    '34. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Hiện hộp «Bạn chắc chắn?» với Đồng ý và Hủy bỏ',
    '29. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành và tiến độ 50',
    '31. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
    '34. Có mã hồ sơ ở Đang xử lý hoặc Theo dõi của Sở Xây dựng. Không có ở cả hai thì Failed',
    DON_EXP,
  ].join('\n'),
  technique: 'EP',
  coverage: 'Happy path',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [CL] Nhánh trên modal',
  ref: 'R-02c',
  caseName: 'Hoàn thành tiến độ 50 rồi bấm Đồng ý',
  priority: 'P0',
  prerequisites: PRE + `\n- Đã chạy ${idKhongFile} cùng bản dựng`,
  testData: `${DATA}. Kết quả lấy theo ${idKhongFile}`,
  steps: `1. Đã chạy ${idKhongFile} cùng bản dựng\n2. Lấy kết quả theo ${idKhongFile}`,
  expectedResult: `2. Kết quả lấy theo ${idKhongFile}`,
  technique: 'CL',
  coverage: 'Positive',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [EP] Đính file',
  ref: 'R-02c',
  caseName: 'Hoàn thành tiến độ 50 có đính một file txt',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. File: QA-AUTOTEST-dinh-kem.txt`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Đính QA-AUTOTEST-dinh-kem.txt',
    '29. Bấm Hoàn thành',
    '30. Bấm Đồng ý',
    '31. Mở lại chi tiết hồ sơ',
    DON,
  ].join('\n'),
  expectedResult: [
    '30. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành và tiến độ 50',
    '31. Phần kết quả phối hợp có tên QA-AUTOTEST-dinh-kem.txt',
    '    - Tải về đúng nội dung đã đính',
    DON_EXP,
  ].join('\n'),
  technique: 'EP',
  coverage: 'Positive',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [EP] Đính file',
  ref: 'R-02c',
  caseName: 'Hoàn thành tiến độ 50 có đính hai file txt',
  priority: 'P2',
  prerequisites: PRE,
  testData: `${DATA}. File: QA-AUTOTEST-dinh-kem.txt và QA-AUTOTEST-dinh-kem-2.txt`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Đính QA-AUTOTEST-dinh-kem.txt',
    '29. Đính QA-AUTOTEST-dinh-kem-2.txt',
    '30. Bấm Hoàn thành',
    '31. Bấm Đồng ý',
    '32. Mở lại chi tiết hồ sơ',
    DON,
  ].join('\n'),
  expectedResult: [
    '31. CompleteAssignment không trả HTTP 404',
    '32. Có đủ hai tên file QA-AUTOTEST-dinh-kem.txt và QA-AUTOTEST-dinh-kem-2.txt',
    DON_EXP,
  ].join('\n'),
  technique: 'EP',
  coverage: 'Positive',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [BVA] Dung lượng file',
  ref: 'R-02c',
  caseName: 'Hoàn thành khi tổng dung lượng file đúng 20971520 byte',
  priority: 'P2',
  prerequisites: PRE,
  testData: `${DATA}. File: projects/MTTQ/testdata/phoi-hop/QA-AUTOTEST-20mib.bin, 20971520 byte`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Đính projects/MTTQ/testdata/phoi-hop/QA-AUTOTEST-20mib.bin',
    '29. Bấm Hoàn thành',
    '30. Bấm Đồng ý nếu form cho gửi',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Ghi việc file được nhận hay bị chặn',
    '30. Không có HTTP 404. Không có HTTP 5xx. Ghi số đo, không chấm ngưỡng chính xác',
    DON_EXP,
  ].join('\n'),
  technique: 'BVA',
  coverage: 'Boundary',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [BVA] Dung lượng file',
  ref: 'R-02c',
  caseName: 'Hoàn thành khi tổng dung lượng file là 20971521 byte',
  priority: 'P2',
  prerequisites: PRE,
  testData: `${DATA}. File: projects/MTTQ/testdata/phoi-hop/QA-AUTOTEST-20mib-plus-1.bin, 20971521 byte`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Đính projects/MTTQ/testdata/phoi-hop/QA-AUTOTEST-20mib-plus-1.bin',
    '29. Bấm Hoàn thành',
    '30. Bấm Đồng ý nếu form cho gửi',
    DON,
  ].join('\n'),
  expectedResult: [
    '28. Chặn trước khi gửi, hoặc máy chủ trả HTTP 4xx và chép thông báo',
    '30. Không có HTTP 404. Không có HTTP 5xx. Ghi số đo, không chấm ngưỡng chính xác',
    DON_EXP,
  ].join('\n'),
  technique: 'BVA',
  coverage: 'Boundary',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [EG] Đoán lỗi',
  ref: 'R-02c',
  caseName: 'Hoàn thành khi đính file ngoài danh sách định dạng nhận',
  priority: 'P2',
  prerequisites: PRE,
  testData: `${DATA}. File có đuôi không nằm trong thuộc tính accept của ô file`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Mở F12',
    '29. Đọc thuộc tính accept của ô file',
    '30. Chép lại danh sách định dạng nhận',
    '31. Đính một file có đuôi không có trong danh sách đó',
    '32. Bấm Hoàn thành',
    '33. Bấm Đồng ý nếu form cho gửi',
    DON,
  ].join('\n'),
  expectedResult: [
    '30. Danh sách định dạng nhận được chép lại',
    '31. Ghi việc file bị chặn hay được nhận',
    '33. Không có HTTP 404',
    DON_EXP,
  ].join('\n'),
  technique: 'EG',
  coverage: 'Negative',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [ST] Trạng thái thẻ',
  ref: 'R-02c',
  caseName: 'Lưu tiến độ 50, mở lại, rồi Hoàn thành',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ: 50`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Bấm Lưu',
    '29. Mở lại Cập nhật tiến độ',
    '30. Bấm Hoàn thành',
    '31. Bấm Đồng ý',
    '32. Mở danh sách Theo dõi của đơn vị phối hợp',
    '33. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '31. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành và tiến độ 50',
    '33. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [EG] Đoán lỗi',
  ref: 'R-02c',
  caseName: 'Bấm Đồng ý hai lần liên tiếp sau Hoàn thành tiến độ 50',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ: 50`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Bấm Đồng ý lần nữa nếu nút còn hiện',
    '31. Đếm request CompleteAssignment trong Network',
    DON,
  ].join('\n'),
  expectedResult: [
    '31. Ghi số request hoàn thành và trạng thái cuối của thẻ. Không có HTTP 404',
    DON_EXP,
  ].join('\n'),
  technique: 'EG',
  coverage: 'Error handling',
});

add({
  group: 'UC-04 Các cách bấm Hoàn thành › [ST] Trạng thái thẻ',
  ref: 'R-02c',
  caseName: 'Sau khi thẻ đã Hoàn thành thì ghi nút còn lại',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ: 50`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Ghi các nút còn lại trên thẻ',
    '31. Nếu còn nút mở lại thì bấm nút đó',
    DON,
  ].join('\n'),
  expectedResult: [
    '29. Thẻ phối hợp hiện Hoàn thành và tiến độ 50. Không có HTTP 404',
    '30. Ghi các nút còn lại',
    '31. Nếu mở lại được thì ghi màn hình hiện ra',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});

add({
  group: 'UC-03 Tiến độ › [EP] Hoàn thành từng số nguyên 0 đến 100 trên Sở Văn hoá',
  ref: 'R-02c',
  caseName: 'Hoàn thành tiến độ 50 trên Sở Văn hoá lấy kết quả theo case không đính file',
  priority: 'P0',
  prerequisites: PRE + `\n- Đã chạy ${idKhongFile} cùng bản dựng`,
  testData: `${DATA}. Kết quả lấy theo ${idKhongFile}`,
  steps: `1. Đã chạy ${idKhongFile} cùng bản dựng\n2. Lấy kết quả theo ${idKhongFile}`,
  expectedResult: `2. Kết quả lấy theo ${idKhongFile}`,
  technique: 'EP',
  coverage: 'Positive',
});

const receivers = {
  B1_B2: 'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng',
  B2_B1_BACK: 'Ban dân chủ MTTQ tỉnh Cao Bằng',
  B2_B3: 'HĐND tỉnh Cao Bằng',
  B2_B7M: 'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng',
  B3_B2_BACK: 'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng',
  B3_B4: 'UBND tỉnh Cao Bằng',
  B3_B6: 'HĐND tỉnh Cao Bằng',
  B3_B7H: 'HĐND tỉnh Cao Bằng',
  B4_B3_BACK: 'HĐND tỉnh Cao Bằng',
  B4_B5: 'Sở Xây dựng',
  B4_B7U: 'UBND tỉnh Cao Bằng',
  B5_B4_BACK: 'UBND tỉnh Cao Bằng',
  B5_B5E: 'UBND tỉnh Cao Bằng',
};

function candidatesFor(step) {
  if (step === 'B1') return units188;
  if (dest.byStep[step]?.candidates?.length) return dest.byStep[step].candidates;
  const hit = dest.destinations.find((d) => d.toStep === step && d.candidates?.length);
  return hit ? hit.candidates : units189;
}

const provinceActions = [];
for (const step of ['B1', 'B2', 'B3', 'B4', 'B5']) {
  for (const act of dest.byStep[step].actions) {
    const after = dest.destinations.find((d) => d.fromStep === step && d.action.code === act.code);
    provinceActions.push({
      step,
      code: act.code,
      label: act.label,
      toStep: after?.toStep || '',
      toHolder: after?.toHolder || receivers[act.code] || '',
      before: chonDaiDien(candidatesFor(step)),
      after: chonDaiDien(after?.candidates || []),
      afterOk: act.code !== 'CANCEL' && (after?.candidates || []).length > 0,
    });
  }
}

const idHappyUc05 = add({
  group: 'UC-05 Mỗi lần chuyển hồ sơ › [ST] Happy path',
  ref: 'D-07; R-02c; B5_B5E',
  caseName: 'Sở Văn hoá phối hợp Hoàn thành tiến độ 50, rồi Sở Xây dựng bấm Gửi đánh giá',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Đơn vị phối hợp: Sở Văn hoá, Thể thao và Du lịch. Tiến độ: 50. Nút: Gửi đánh giá`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Mở danh sách Theo dõi của đơn vị phối hợp',
    '31. Tìm mã hồ sơ vừa tạo',
    '32. Đăng nhập so_xay_dung',
    '33. Bấm Gửi đánh giá',
    '34. Đăng nhập ubnd_tinh',
    '35. Mở danh sách Đang xử lý',
    '36. Tìm mã hồ sơ vừa tạo',
    '37. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
    '38. Mở danh sách Đang xử lý',
    '39. Tìm mã hồ sơ vừa tạo',
    '40. Mở danh sách Theo dõi',
    '41. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '29. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành và tiến độ 50',
    '31. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
    '33. Không có trang 404',
    '36. UBND tỉnh Cao Bằng còn tìm thấy mã hồ sơ ở Đang xử lý',
    '39. Đơn vị phối hợp không thấy mã hồ sơ ở Đang xử lý',
    '41. Đơn vị phối hợp không thấy mã hồ sơ ở Theo dõi',
    '    - Nếu bước 31 không thấy mã hồ sơ thì ghi Blocked',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'Happy path',
});

const uc05Templates = [];
for (const act of provinceActions) {
  const beforeId = add({
    group: 'UC-05 Mỗi lần chuyển hồ sơ › [ST] Trước từng nút chuyển tỉnh',
    ref: `D-07; R-02c; ${act.code}`,
    caseName: `Trước «${act.label}» ở bước ${act.step}, đơn vị phối hợp trong bảng dữ liệu Hoàn thành tiến độ rồi chuyển`,
    priority: 'P0',
    prerequisites: PRE + `\n- Chạy một lượt cho mỗi dòng DATA_UC05 có mã case mẫu này\n- Đơn vị Công an tỉnh, Thi hành án dân sự tỉnh, Bộ Chỉ huy Quân sự tỉnh: tạo tài khoản đúng vai trò không được thì Blocked, không chấm Failed`,
    testData: `${DATA}. Mã case mẫu của dòng dữ liệu. Đơn vị phối hợp và tiến độ lấy từ DATA_UC05`,
    steps: [
      DUNG,
      `20. Đưa hồ sơ tới bước ${act.step} nếu bước đó không phải Sở Xây dựng, theo đường chuyển của luồng tỉnh`,
      '21. Đăng nhập đơn vị đang giữ hồ sơ',
      '22. Giao đơn vị phối hợp <Đơn vị phối hợp>',
      '23. Đăng nhập tài khoản của <Đơn vị phối hợp>',
      '24. Mở hồ sơ vừa tạo',
      '25. Bấm Tiếp nhận',
      '26. Bấm Cập nhật tiến độ',
      '27. Nhập tiến độ <Tiến độ>',
      '28. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
      '29. Bấm Hoàn thành',
      '30. Bấm Đồng ý',
      '31. Mở danh sách Theo dõi của đơn vị phối hợp',
      '32. Tìm mã hồ sơ vừa tạo',
      '33. Đăng nhập đơn vị đang giữ hồ sơ',
      `34. Bấm ${act.label}`,
      act.toHolder ? `35. Đăng nhập đơn vị nhận ${act.toHolder}` : '35. Mở lại hồ sơ vừa chuyển',
      '36. Mở danh sách Đang xử lý',
      '37. Tìm mã hồ sơ vừa tạo',
      '38. Đăng nhập tài khoản của <Đơn vị phối hợp>',
      '39. Mở danh sách Đang xử lý',
      '40. Tìm mã hồ sơ vừa tạo',
      '41. Mở danh sách Theo dõi',
      '42. Tìm mã hồ sơ vừa tạo',
      DON,
    ].join('\n'),
    expectedResult: [
      '30. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành và tiến độ <Tiến độ>',
      '32. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
      '34. Không có trang 404',
      act.toHolder
        ? `37. ${act.toHolder} còn tìm thấy mã hồ sơ`
        : `37. Hồ sơ ở trạng thái sau «${act.label}». Ghi đơn vị đang giữ`,
      '40. Đơn vị phối hợp không thấy mã hồ sơ ở Đang xử lý sau khi chuyển bước',
      '42. Đơn vị phối hợp không thấy mã hồ sơ ở Theo dõi sau khi chuyển bước',
      '    - Nếu bước 32 không thấy mã hồ sơ thì ghi Blocked',
      DON_EXP,
    ].join('\n'),
    technique: 'ST',
    coverage: 'State transition',
  });
  uc05Templates.push({ id: beforeId, act, when: 'trước', units: act.before });

  if (act.code === 'CANCEL') {
    add({
      group: 'UC-05 Mỗi lần chuyển hồ sơ › [ST] Sau từng nút chuyển tỉnh',
      ref: `D-07; R-02c; ${act.code}`,
      caseName: `Sau «${act.label}» ở bước ${act.step}, thẻ phối hợp và nút giao phối hợp không còn`,
      priority: 'P1',
      prerequisites: PRE,
      testData: `${DATA}. Nút: ${act.label}`,
      steps: [
        DUNG,
        `20. Đưa hồ sơ tới bước ${act.step}`,
        '21. Đăng nhập đơn vị đang giữ hồ sơ',
        '22. Giao đơn vị phối hợp Sở Văn hoá, Thể thao và Du lịch',
        `23. Bấm ${act.label}`,
        '24. Mở lại hồ sơ',
        '25. Ghi thẻ phối hợp và nút giao phối hợp',
        DON,
      ].join('\n'),
      expectedResult: [
        '25. Ghi nhận thẻ phối hợp và nút giao phối hợp. Không chấm Failed chỉ vì không giao được',
        DON_EXP,
      ].join('\n'),
      technique: 'ST',
      coverage: 'State transition',
    });
  } else if (act.afterOk) {
    const afterId = add({
      group: 'UC-05 Mỗi lần chuyển hồ sơ › [ST] Sau từng nút chuyển tỉnh',
      ref: `D-07; R-02c; ${act.code}`,
      caseName: `Sau «${act.label}» ở bước ${act.step}, đơn vị phối hợp trong bảng dữ liệu Hoàn thành tiến độ`,
      priority: 'P0',
      prerequisites: PRE + '\n- Chạy một lượt cho mỗi dòng DATA_UC05 có mã case mẫu này\n- Nếu bước đến không cho giao phối hợp thì ghi lại và dừng phần hoàn thành',
      testData: `${DATA}. Đơn vị phối hợp và tiến độ lấy từ DATA_UC05`,
      steps: [
        DUNG,
        `20. Đưa hồ sơ tới bước ${act.step}`,
        '21. Đăng nhập đơn vị đang giữ hồ sơ',
        `22. Bấm ${act.label}`,
        '23. Giao đơn vị phối hợp <Đơn vị phối hợp> nếu bước đến còn cho giao',
        '24. Đăng nhập tài khoản của <Đơn vị phối hợp>',
        '25. Mở hồ sơ vừa tạo',
        '26. Bấm Tiếp nhận',
        '27. Bấm Cập nhật tiến độ',
        '28. Nhập tiến độ <Tiến độ>',
        '29. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
        '30. Bấm Hoàn thành',
        '31. Bấm Đồng ý',
        '32. Mở danh sách Theo dõi của đơn vị phối hợp',
        '33. Tìm mã hồ sơ vừa tạo',
        '34. Đăng nhập đơn vị đang giữ hồ sơ',
        '35. Mở danh sách Đang xử lý',
        '36. Tìm mã hồ sơ vừa tạo',
        DON,
      ].join('\n'),
      expectedResult: [
        '23. Nếu bước đến không cho giao phối hợp thì ghi lại và dừng phần hoàn thành',
        '31. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành và tiến độ <Tiến độ>',
        '33. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
        '36. Đơn vị đang giữ còn tìm thấy mã hồ sơ ở Đang xử lý hoặc Theo dõi. Không có ở cả hai thì Failed',
        DON_EXP,
      ].join('\n'),
      technique: 'ST',
      coverage: 'State transition',
    });
    uc05Templates.push({ id: afterId, act, when: 'sau', units: act.after });
  }
}

add({
  group: 'UC-05 Mỗi lần chuyển hồ sơ › [ST] Chuyển xử lý chính',
  ref: 'D-07; R-02c; TRANSFER_PRIMARY',
  caseName: 'Ở bước thẩm định của Sở Xây dựng, ghi nút chuyển xử lý chính và danh sách đơn vị nhận',
  priority: 'P0',
  prerequisites: PRE,
  testData: `${DATA}. Khảo sát nút chuyển xử lý chính trên hồ sơ đang ở Sở Xây dựng`,
  steps: [
    DUNG,
    '20. Đăng nhập so_xay_dung',
    '21. Mở hồ sơ vừa tạo',
    '22. Ghi nút chuyển xử lý chính nếu nút đó hiện',
    '23. Nếu có nút, mở danh sách đơn vị nhận',
    '24. Chép nguyên văn danh sách đơn vị nhận',
    DON,
  ].join('\n'),
  expectedResult: [
    '22. Ghi nút đang hiện. Không có nút thì ghi Blocked cho phần ma trận chuyển xử lý chính',
    '24. Danh sách đơn vị nhận được chép nguyên văn',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});

add({
  group: 'UC-05 Mỗi lần chuyển hồ sơ › [ST] Tiếp nhận lại',
  ref: 'D-07; R-02c',
  caseName: 'Sở Văn hoá lưu tiến độ 50, hồ sơ chuyển đi rồi quay lại, rồi Tiếp nhận lại',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. Tiến độ lưu: 50`,
  steps: [
    completeSteps('Sở Văn hoá, Thể thao và Du lịch', '26. Nhập tiến độ 50'),
    '28. Bấm Lưu',
    '29. Đăng nhập so_xay_dung',
    '30. Bấm Gửi đánh giá',
    '31. Đăng nhập ubnd_tinh',
    '32. Bấm Không đạt',
    '33. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
    '34. Mở hồ sơ vừa tạo',
    '35. Ghi trạng thái thẻ phối hợp',
    '36. Bấm Tiếp nhận',
    '37. Bấm Cập nhật tiến độ',
    '38. Ghi tiến độ đang hiện',
    DON,
  ].join('\n'),
  expectedResult: [
    '35. Thẻ Sở Văn hoá ở Chưa làm, có nút Tiếp nhận',
    '36. Thẻ chuyển sang Đang làm',
    '38. Ghi tiến độ cũ còn hay mất. Phần này chỉ ghi nhận',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});

const communeActions = [];
for (const t of cfg.QT_XA.transitions) {
  communeActions.push({ from: t.from, code: t.code, label: t.label, to: t.to, flow: 'xã/phường' });
}
communeActions.push({ from: 'B1', code: 'CANCEL', label: 'Hủy tiếp nhận', to: '', flow: 'xã/phường' });
communeActions.push({ from: 'B2', code: 'CANCEL', label: 'Hủy tiếp nhận', to: '', flow: 'xã/phường' });
for (const h of cfg.QT_XA.handoffs) {
  communeActions.push({ from: h.from, code: h.code, label: h.label, to: h.to, flow: 'tỉnh hoặc xã/phường' });
}
for (const h of cfg.QT_TINH.handoffs) {
  communeActions.push({ from: h.from, code: h.code, label: h.label, to: h.to, flow: 'tỉnh' });
}

for (const act of communeActions) {
  for (const when of ['trước', 'sau']) {
    if (when === 'sau' && act.code === 'CANCEL') continue;
    const id = add({
      group: `UC-05 Mỗi lần chuyển hồ sơ › [ST] ${when === 'trước' ? 'Trước' : 'Sau'} từng nút chuyển xã/phường và chuyển quy trình`,
      ref: `D-07; R-02c; ${act.code}`,
      caseName: `${when === 'trước' ? 'Trước' : 'Sau'} «${act.label}» ở bước ${act.from} của luồng ${act.flow}, đơn vị phối hợp Hoàn thành tiến độ`,
      priority: 'P1',
      prerequisites: PRE + '\n- Đăng nhập được tài khoản xã. Không đăng nhập được thì Blocked\n- Danh sách đơn vị phối hợp đọc trên hồ sơ của bước đó lúc chạy\n- Từ danh sách đó, chọn một đơn vị đại diện cho mỗi loại: Sở, UBND tỉnh, UBND xã, UBND phường, HĐND tỉnh, HĐND xã, HĐND phường, MTTQ tỉnh, MTTQ xã, MTTQ phường, Ban dân chủ, và mỗi đơn vị đứng riêng một loại\n- Với loại có nhiều đơn vị, chọn Sở Văn hoá, Thể thao và Du lịch; UBND tỉnh Cao Bằng; UBND Xã Đình Phong; UBND Phường Thục Phán; HĐND tỉnh Cao Bằng; HĐND Xã Đình Phong; HĐND Phường Thục Phán; Ủy ban MTTQ Việt Nam tỉnh Cao Bằng; Ủy ban MTTQ Việt Nam Xã Đình Phong; Ủy ban MTTQ Việt Nam Phường Thục Phán; Ban dân chủ MTTQ tỉnh Cao Bằng nếu đơn vị đó có trong danh sách. Không có thì chọn đơn vị đầu tiên của loại đó trong danh sách đang hiện\n- Chạy một lượt cho mỗi đơn vị đại diện đã chọn và mỗi tiến độ từ 0 đến 100',
      testData: `${DATA}. Luồng ${act.flow}, bước ${act.from}, nút ${act.label}. Đơn vị là đại diện từng loại trong danh sách ứng viên đang hiện. Tiến độ từ 0 đến 100`,
      steps: [
        '1. Đăng nhập tài khoản tạo hồ sơ cấp xã/phường',
        '2. Mở /admin/Petitions/CreateManual',
        '3. Chọn cấp xã/phường',
        '4. Điền họ tên người gửi QA-AUTOTEST Nguyen Van Test',
        '5. Điền điện thoại 0900000000',
        '6. Điền email qa-autotest-<RUN_ID>@example.com',
        '7. Điền địa chỉ QA-AUTOTEST địa chỉ kiểm thử',
        '8. Điền nội dung QA-AUTOTEST <MÃ> <RUN_ID>',
        '9. Điền HandlingLevel, AreaWardId, CategoryId, SituationStatus, CitizenAudienceIds, ReceptionSource',
        '10. Bấm Lưu',
        `11. Chuyển hồ sơ tới bước ${act.from} bằng các nút của luồng ${act.flow}`,
        `12. Ghi đơn vị đang giữ và bước đang hiện`,
        when === 'trước' ? '13. Mở danh sách giao đơn vị phối hợp' : `13. Bấm ${act.label}`,
        when === 'trước' ? '14. Ghi từng đơn vị đang có trong danh sách' : '14. Mở danh sách giao đơn vị phối hợp nếu bước đến còn cho giao',
        '15. Giao một đơn vị trong danh sách vừa ghi',
        '16. Đăng nhập tài khoản của đơn vị đó',
        '17. Mở hồ sơ vừa tạo',
        '18. Bấm Tiếp nhận',
        '19. Bấm Cập nhật tiến độ',
        '20. Nhập tiến độ của lượt đang chạy, từ 0 đến 100',
        '21. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
        '22. Bấm Hoàn thành',
        '23. Bấm Đồng ý',
        '24. Mở danh sách Theo dõi của đơn vị phối hợp',
        '25. Tìm mã hồ sơ vừa tạo',
        when === 'trước' ? `26. Đăng nhập đơn vị đang giữ hồ sơ` : '26. Đăng nhập đơn vị đang giữ hồ sơ',
        when === 'trước' ? `27. Bấm ${act.label}` : '27. Mở danh sách Đang xử lý',
        when === 'trước' ? '28. Tìm mã hồ sơ trên danh sách đơn vị nhận' : '28. Tìm mã hồ sơ vừa tạo',
        DON,
      ].join('\n'),
      expectedResult: [
        '12. Ghi đơn vị đang giữ và bước đang hiện. Nếu hồ sơ không vào luồng xã/phường thì ghi lại',
        '23. CompleteAssignment không trả HTTP 404. Thẻ phối hợp hiện Hoàn thành',
        '25. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp',
        '28. Đơn vị đang giữ hoặc đơn vị nhận còn tìm thấy mã hồ sơ, trừ khi bước đó không còn giữ hồ sơ',
        DON_EXP,
      ].join('\n'),
      technique: 'ST',
      coverage: 'State transition',
    });
    uc05Templates.push({ id, act: { ...act, label: act.label }, when, units: [], commune: true });
  }
  if (act.code === 'CANCEL') {
    add({
      group: 'UC-05 Mỗi lần chuyển hồ sơ › [ST] Sau từng nút chuyển xã/phường và chuyển quy trình',
      ref: `D-07; R-02c; ${act.code}`,
      caseName: `Sau «${act.label}» ở bước ${act.from} của luồng xã/phường, thẻ phối hợp và nút giao phối hợp không còn`,
      priority: 'P1',
      prerequisites: PRE + '\n- Đăng nhập được tài khoản xã. Không đăng nhập được thì Blocked',
      testData: `${DATA}. Nút: ${act.label}`,
      steps: [
        '1. Đăng nhập tài khoản tạo hồ sơ cấp xã/phường',
        '2. Mở /admin/Petitions/CreateManual',
        '3. Chọn cấp xã/phường',
        '4. Điền nội dung QA-AUTOTEST <MÃ> <RUN_ID>',
        '5. Bấm Lưu',
        `6. Chuyển hồ sơ tới bước ${act.from}`,
        '7. Giao đơn vị phối hợp đầu tiên trong danh sách đang hiện',
        `8. Bấm ${act.label}`,
        '9. Mở lại hồ sơ',
        '10. Ghi thẻ phối hợp và nút giao phối hợp',
        DON,
      ].join('\n'),
      expectedResult: [
        '10. Ghi nhận thẻ phối hợp và nút giao phối hợp. Không chấm Failed chỉ vì không giao được',
        DON_EXP,
      ].join('\n'),
      technique: 'ST',
      coverage: 'State transition',
    });
  }
}

add({
  group: 'UC-05 Mỗi lần chuyển hồ sơ › [ST] Chuyển xử lý chính',
  ref: 'D-07; R-02c; TRANSFER_PRIMARY',
  caseName: 'Trên hồ sơ xã/phường, ghi nút chuyển xử lý chính và danh sách đơn vị nhận',
  priority: 'P1',
  prerequisites: PRE + '\n- Đăng nhập được tài khoản xã. Không đăng nhập được thì Blocked',
  testData: `${DATA}. Khảo sát nút chuyển xử lý chính trên hồ sơ xã/phường`,
  steps: [
    '1. Đăng nhập tài khoản tạo hồ sơ cấp xã/phường',
    '2. Mở /admin/Petitions/CreateManual',
    '3. Chọn cấp xã/phường',
    '4. Điền nội dung QA-AUTOTEST <MÃ> <RUN_ID>',
    '5. Bấm Lưu',
    '6. Mở hồ sơ vừa tạo',
    '7. Ghi nút chuyển xử lý chính nếu nút đó hiện',
    '8. Nếu có nút, mở danh sách đơn vị nhận',
    '9. Chép nguyên văn danh sách đơn vị nhận',
    DON,
  ].join('\n'),
  expectedResult: [
    '7. Ghi nút đang hiện. Không có nút thì ghi Blocked cho phần ma trận chuyển xử lý chính của xã',
    '9. Danh sách đơn vị nhận được chép nguyên văn',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});

const listCases = [
  ['Sau Hoàn thành, Sở Xây dựng tìm mã ở Đang xử lý', 'so_xay_dung', 'Đang xử lý', '34. Có mã hồ sơ ở Đang xử lý của Sở Xây dựng. Không có thì sang Theo dõi tìm tiếp. Không có ở cả hai thì Failed'],
  ['Sau Hoàn thành, Sở Xây dựng tìm mã ở Theo dõi', 'so_xay_dung', 'Theo dõi', '34. Ghi việc mã hồ sơ có ở Theo dõi của Sở Xây dựng hay không. Vế này chỉ ghi nhận. Vế chấm nằm ở case tìm Đang xử lý của Sở Xây dựng'],
  ['Sau Hoàn thành, đơn vị phối hợp tìm mã ở Theo dõi', 'tài khoản của Sở Văn hoá, Thể thao và Du lịch', 'Theo dõi', '34. Có đúng 1 dòng mang mã hồ sơ vừa tạo ở Theo dõi của đơn vị phối hợp'],
  ['Sau Hoàn thành, mở lại chi tiết từ dòng trên danh sách', 'tài khoản của Sở Văn hoá, Thể thao và Du lịch', 'Theo dõi', '35. Trang chi tiết mở được, không phải trang 404'],
  ['Sau Gửi đánh giá, Sở Xây dựng tìm mã ở Theo dõi', 'so_xay_dung', 'Theo dõi', '36. Mã hồ sơ có trong danh sách Theo dõi của Sở Xây dựng'],
  ['Sau Gửi đánh giá, UBND tỉnh tìm mã ở Đang xử lý', 'ubnd_tinh', 'Đang xử lý', '36. Mã hồ sơ có trong danh sách Đang xử lý của UBND tỉnh Cao Bằng'],
];
for (const [name, who, mode, expected] of listCases) {
  add({
    group: 'UC-06 Hồ sơ còn trên danh sách › [ST] Tìm mã sau Hoàn thành và sau chuyển',
    ref: 'R-02c; D-07',
    caseName: name,
    priority: 'P0',
    prerequisites: PRE,
    testData: `${DATA}. Chế độ xem: ${mode}. Người tìm: ${who}`,
    steps: [
      DUNG,
      '20. Đăng nhập so_xay_dung',
      '21. Giao đơn vị phối hợp Sở Văn hoá, Thể thao và Du lịch',
      '22. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
      '23. Mở hồ sơ vừa tạo',
      '24. Bấm Tiếp nhận',
      '25. Bấm Cập nhật tiến độ',
      '26. Nhập tiến độ 50',
      '27. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
      '28. Bấm Hoàn thành',
      '29. Bấm Đồng ý',
      name.includes('Gửi đánh giá') ? '30. Đăng nhập so_xay_dung' : `30. Đăng nhập ${who}`,
      name.includes('Gửi đánh giá') ? '31. Bấm Gửi đánh giá' : `31. Mở danh sách ${mode}`,
      name.includes('Gửi đánh giá') ? `32. Đăng nhập ${who}` : '32. Tìm mã hồ sơ vừa tạo',
      name.includes('Gửi đánh giá') ? `33. Mở danh sách ${mode}` : '33. Ghi kết quả tìm',
      name.includes('Gửi đánh giá') ? '34. Tìm mã hồ sơ vừa tạo' : '34. Ghi chế độ xem đang chứa mã hồ sơ',
      name.includes('mở lại chi tiết') ? '35. Mở chi tiết từ dòng tìm được' : '35. Ghi mã hồ sơ tìm được',
      DON,
    ].join('\n'),
    expectedResult: [
      '29. CompleteAssignment không trả HTTP 404',
      expected,
      DON_EXP,
    ].join('\n'),
    technique: 'ST',
    coverage: 'State transition',
  });
}

add({
  group: 'UC-07 Nhiều đơn vị phối hợp cùng lúc › [ST] Hai đơn vị',
  ref: 'R-02c',
  caseName: 'Giao Sở Văn hoá và Sở Công Thương, Sở Văn hoá Hoàn thành tiến độ 50, Sở Công Thương vẫn lưu được tiến độ 30',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. Hai đơn vị phối hợp: Sở Văn hoá, Thể thao và Du lịch; Sở Công Thương`,
  steps: [
    DUNG,
    '20. Đăng nhập so_xay_dung',
    '21. Giao phối hợp Sở Văn hoá, Thể thao và Du lịch',
    '22. Giao phối hợp Sở Công Thương',
    '23. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
    '24. Mở hồ sơ vừa tạo',
    '25. Bấm Tiếp nhận',
    '26. Bấm Cập nhật tiến độ',
    '27. Nhập tiến độ 50',
    '28. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
    '29. Bấm Hoàn thành',
    '30. Bấm Đồng ý',
    '31. Đăng nhập tài khoản của Sở Công Thương',
    '32. Mở hồ sơ vừa tạo',
    '33. Bấm Tiếp nhận',
    '34. Bấm Cập nhật tiến độ',
    '35. Nhập tiến độ 30',
    '36. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
    '37. Bấm Lưu',
    '38. Mở lại hồ sơ',
    '39. Mở danh sách Theo dõi của Sở Văn hoá',
    '40. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '30. CompleteAssignment không trả HTTP 404. Thẻ Sở Văn hoá hiện Hoàn thành và tiến độ 50',
    '37. Thẻ Sở Công Thương ở Đang làm và hiện tiến độ 30. Không có HTTP 404',
    '38. Thẻ Sở Văn hoá vẫn hiện Hoàn thành và tiến độ 50',
    '40. Sở Văn hoá tìm thấy mã hồ sơ ở Theo dõi',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});

add({
  group: 'UC-07 Nhiều đơn vị phối hợp cùng lúc › [ST] Hai đơn vị',
  ref: 'R-02c',
  caseName: 'Giao Sở Văn hoá và Sở Công Thương, cả hai Hoàn thành tiến độ 100',
  priority: 'P1',
  prerequisites: PRE,
  testData: `${DATA}. Hai đơn vị phối hợp cùng Hoàn thành tiến độ 100`,
  steps: [
    DUNG,
    '20. Đăng nhập so_xay_dung',
    '21. Giao phối hợp Sở Văn hoá, Thể thao và Du lịch',
    '22. Giao phối hợp Sở Công Thương',
    '23. Đăng nhập tài khoản của Sở Văn hoá, Thể thao và Du lịch',
    '24. Bấm Tiếp nhận',
    '25. Bấm Cập nhật tiến độ',
    '26. Nhập tiến độ 100',
    '27. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
    '28. Bấm Hoàn thành',
    '29. Bấm Đồng ý',
    '30. Đăng nhập tài khoản của Sở Công Thương',
    '31. Bấm Tiếp nhận',
    '32. Bấm Cập nhật tiến độ',
    '33. Nhập tiến độ 100',
    '34. Nhập kết quả xử lý QA-AUTOTEST kết quả phối hợp',
    '35. Bấm Hoàn thành',
    '36. Bấm Đồng ý',
    '37. Mở lại hồ sơ',
    '38. Mở danh sách Theo dõi của Sở Văn hoá',
    '39. Tìm mã hồ sơ vừa tạo',
    '40. Mở danh sách Theo dõi của Sở Công Thương',
    '41. Tìm mã hồ sơ vừa tạo',
    '42. Đăng nhập so_xay_dung',
    '43. Mở danh sách Đang xử lý',
    '44. Tìm mã hồ sơ vừa tạo',
    DON,
  ].join('\n'),
  expectedResult: [
    '29. CompleteAssignment không trả HTTP 404',
    '36. CompleteAssignment không trả HTTP 404',
    '37. Hai thẻ cùng hiện Hoàn thành và tiến độ 100',
    '39. Sở Văn hoá tìm thấy mã hồ sơ ở Theo dõi',
    '41. Sở Công Thương tìm thấy mã hồ sơ ở Theo dõi',
    '44. Sở Xây dựng thấy mã hồ sơ ở Đang xử lý hoặc Theo dõi',
    DON_EXP,
  ].join('\n'),
  technique: 'ST',
  coverage: 'State transition',
});

const outJsonl = path.join(here, '.draft_hoan-thanh-phoi-hop.jsonl');
fs.writeFileSync(outJsonl, cases.map((c) => JSON.stringify(c)).join('\n') + '\n');

function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function writeCsv(name, header, rows) {
  const lines = [header.join(',')];
  for (const row of rows) lines.push(row.map(csvEscape).join(','));
  fs.writeFileSync(path.join(here, name), lines.join('\n') + '\n');
  return rows.length;
}

const dataCounts = {};
dataCounts.DATA_UC02 = writeCsv('DATA_UC02.csv', ['Mã case mẫu', 'Loại đơn vị', 'Đơn vị phối hợp', 'Tiến độ', 'Kết quả', 'Ghi chú'], chonDaiDien(units189).map((u) => [
  idUc02, loaiDonVi(u), u, 100, 'QA-AUTOTEST kết quả phối hợp', blockedUnits.has(u) ? 'Blocked nếu không tạo được tài khoản đúng vai trò' : 'Đại diện loại ' + loaiDonVi(u),
]));
dataCounts.DATA_UC03_LUU = writeCsv('DATA_UC03_LUU.csv', ['Mã case mẫu', 'Đơn vị phối hợp', 'Tiến độ', 'Kết quả', 'Ghi chú'], Array.from({ length: 101 }, (_, p) => [
  idLuu, 'Sở Văn hoá, Thể thao và Du lịch', p, 'QA-AUTOTEST kết quả phối hợp', '',
]));
dataCounts.DATA_UC03_HT = writeCsv('DATA_UC03_HT.csv', ['Mã case mẫu', 'Đơn vị phối hợp', 'Tiến độ', 'Kết quả', 'Ghi chú'], Array.from({ length: 101 }, (_, p) => [
  idHt, 'Sở Văn hoá, Thể thao và Du lịch', p, 'QA-AUTOTEST kết quả phối hợp', p === 100 ? 'Kết quả lấy theo INT04_0000027 cùng bản dựng' : p === 50 ? `Kết quả lấy theo ${idKhongFile} cùng bản dựng` : '',
]));
const daiDienRows = [];
for (const u of reps) for (const p of [0, 25, 50, 75, 100]) {
  daiDienRows.push([idDaiDien, loaiDonVi(u), u, p, 'QA-AUTOTEST kết quả phối hợp', blockedUnits.has(u) ? 'Blocked nếu không tạo được tài khoản đúng vai trò' : 'Đại diện loại ' + loaiDonVi(u)]);
}
dataCounts.DATA_UC03_DAIDIEN = writeCsv('DATA_UC03_DAIDIEN.csv', ['Mã case mẫu', 'Loại đơn vị', 'Đơn vị phối hợp', 'Tiến độ', 'Kết quả', 'Ghi chú'], daiDienRows);

const uc05Rows = [];
for (const t of uc05Templates) {
  if (t.commune) {
    for (let p = 0; p <= 100; p++) {
      uc05Rows.push([t.id, 'đại diện từng loại đơn vị trong danh sách ứng viên của bước đó', p, 'QA-AUTOTEST kết quả phối hợp', `${t.when}; ${t.act.label}; đọc danh sách lúc chạy; mỗi loại một đơn vị`]);
    }
  } else {
    for (const u of t.units) for (let p = 0; p <= 100; p++) {
      uc05Rows.push([t.id, u, p, 'QA-AUTOTEST kết quả phối hợp', `${t.when}; ${t.act.label}; đại diện loại ${loaiDonVi(u)}${blockedUnits.has(u) ? '; Blocked nếu không tạo được tài khoản đúng vai trò' : ''}`]);
    }
  }
}
dataCounts.DATA_UC05 = writeCsv('DATA_UC05.csv', ['Mã case mẫu', 'Đơn vị phối hợp', 'Tiến độ', 'Kết quả', 'Ghi chú'], uc05Rows);
dataCounts.daiDienB5 = chonDaiDien(units189);

const groups = {};
for (const c of cases) groups[c.group] = (groups[c.group] || 0) + 1;
const summary = {
  cases: cases.length,
  lastId: cases[cases.length - 1].id,
  groups,
  dataCounts,
  happyUc05: idHappyUc05,
  id026,
  id027,
  env: 'https://ubmattran-caobang.ddns.net',
};
fs.writeFileSync(path.join(here, 'tom-tat-sinh-hoan-thanh-phoi-hop-20261210.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ cases: cases.length, lastId: summary.lastId, dataCounts, groups }, null, 2));
