/**
 * Sinh test case INT-02 / phân quyền theo luật mới nhất trong docs.
 * Không điền Allow/Deny khi tài liệu mâu thuẫn hoặc im lặng.
 */
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '..', '..', '..', '..');
const XLSX = path.join(ROOT, 'projects', 'MTTQ', 'testcases', 'testcase_MTTQ.xlsx');
const SHEET = 'phân quyền';

const ROLES = [
  ['ADMIN_SUPER', 'Quản trị tối cao', 'Hệ thống', 'QA-AT-admin-super', 'admin'],
  ['ADMIN_HDND', 'Quản trị khối HĐND', 'Quản trị', 'QA-AT-admin-hdnd', 'admin-khoi'],
  ['ADMIN_UBND', 'Quản trị khối UBND', 'Quản trị', 'QA-AT-admin-ubnd', 'admin-khoi'],
  ['MTTQ_TINH', 'Ủy ban MTTQ tỉnh', 'Tỉnh', 'QA-AT-mttq-tinh', 'mttq'],
  ['MTTQ_XA_PHUONG', 'Ủy ban MTTQ xã/phường', 'Xã/Phường', 'QA-AT-mttq-xa-a', 'mttq'],
  ['HDND_TINH', 'HĐND tỉnh', 'Tỉnh', 'QA-AT-hdnd-tinh', 'hdnd'],
  ['HDND_XA_PHUONG', 'HĐND xã/phường', 'Xã/Phường', 'QA-AT-hdnd-xa-a', 'hdnd'],
  ['UBND_TINH', 'UBND tỉnh', 'Tỉnh', 'QA-AT-ubnd-tinh', 'ubnd'],
  ['UBND_XA_PHUONG', 'UBND xã/phường', 'Xã/Phường', 'QA-AT-ubnd-xa-a', 'ubnd'],
  ['SO_NGANH_UBND_TINH', 'Sở/ngành thuộc UBND tỉnh', 'Tỉnh', 'QA-AT-songanh', 'so'],
  ['VIEWER_TINH', 'Viewer (tên gợi cấp tỉnh)', 'Theo đơn vị được gán', 'QA-AT-viewer-tinh', 'viewer'],
  ['VIEWER_DON_VI', 'Viewer đơn vị', 'Theo đơn vị được gán', 'QA-AT-viewer-dv', 'viewer'],
].map(([code, ten, cap, alias, nhom]) => ({ code, ten, cap, alias, nhom }));

const byCode = Object.fromEntries(ROLES.map((r) => [r.code, r]));
const NGHIEP = ROLES.filter((r) => ['mttq', 'hdnd', 'ubnd', 'so'].includes(r.nhom));
const TINH = ROLES.filter((r) => r.cap === 'Tỉnh');
const XA = ROLES.filter((r) => r.cap === 'Xã/Phường');

const cases = [];
let n = 0;

function id() {
  n += 1;
  return `INT02_${String(n).padStart(3, '0')}`;
}

function add(row) {
  const role = row.roleCode ? byCode[row.roleCode] : null;
  cases.push({
    id: id(),
    module: row.module,
    role: role ? role.code : row.roleLabel,
    level: role ? role.cap : row.level || '—',
    priority: row.priority,
    severity: row.severity,
    testType: row.testType,
    pre: row.pre,
    data: row.data,
    steps: row.steps,
    expected: row.expected,
    notes: row.notes || '',
    ref: row.ref,
    ten: row.ten,
    technique: 'AUTHZ',
    coverage: row.coverage,
    group: row.group,
    marks: row.marks || {},
    verdict: row.verdict,
  });
}

function pre(role, extra) {
  const lines = [
    `- Đăng nhập alias ${role.alias}, đúng vai ${role.code}, một đơn vị tổ chức`,
    '- Mật khẩu lấy từ account.md trên máy chạy test, không ghi vào sheet',
    '- Không dùng tài khoản vận hành của cán bộ thật',
  ];
  if (extra) lines.push(extra);
  return lines.join('\n');
}

function stepsOf(lines) {
  return lines.map((s, i) => `${i + 1}. ${s}`).join('\n');
}

const API =
  'Bật Network và Preserve log trước khi bấm. Tài khoản có quyền thực hiện đúng thao tác, Copy as cURL. Gửi lại request đó bằng cookie của alias đang kiểm, không dùng cookie của tài khoản có quyền.';
const RELOAD =
  'Đăng nhập QA-AT-admin-super, mở lại đúng hồ sơ. Ghi nhận field liên quan có đổi hay không.';

function expAllow(what) {
  return [
    `- Allow: ${what}`,
    '- UI làm được thao tác và thấy kết quả trên màn',
    '- URL trực tiếp vào được đúng màn của thao tác đó',
    '- Request ghi trả thành công, không phải từ chối quyền',
    '- Tải lại hồ sơ vẫn còn kết quả vừa lưu',
    '- Thông báo không có stack trace',
  ].join('\n');
}

function expDeny(what) {
  return [
    `- Deny: ${what}`,
    '- UI: không có nút, hoặc bấm thì bị từ chối',
    '- Dán URL trực tiếp: không vào được màn thao tác, hoặc vào nhưng không có dữ liệu ngoài phạm vi',
    '- Request phát lại bị từ chối. Fail nếu thao tác vẫn ghi được',
    '- Hồ sơ không đổi khi đối chiếu bằng super admin',
    '- Thông báo không có đường dẫn server, tên bảng, stack trace',
    '- Không có quyền database trong tài liệu chạy test: đối chiếu bằng tải lại UI, không query SQL',
  ].join('\n');
}

function expTbd(why) {
  return [
    `- TBD: ${why}`,
    '- Ghi nguyên văn menu, URL, mã phản hồi, câu thông báo',
    '- Không chấm Passed hay Failed',
    '- Khi chạy ghi Blocked cho đến khi BA đóng câu hỏi ở Notes',
  ].join('\n');
}

function mark(action, verdict) {
  return { [action]: verdict };
}

// --- Nhóm 1. Màn / URL ---
for (const role of ROLES) {
  add({
    group: 'L1 Menu và URL',
    module: 'Hồ sơ kiến nghị',
    roleCode: role.code,
    priority: 'P1',
    severity: 'High',
    testType: 'Positive',
    verdict: 'Allow',
    ref: 'R-12; quyền 29 ảnh chụp 2026-08-10',
    ten: `${role.code} mở được danh sách hồ sơ`,
    coverage: 'Permission',
    marks: mark('view', 'allow'),
    pre: pre(role),
    data: `Alias ${role.alias}. URL /admin/Petitions`,
    steps: stepsOf([
      'Đăng nhập alias.',
      'Đọc sidebar, ghi mục Hồ sơ kiến nghị có hay không.',
      'Bấm mục đó.',
      'Dán thẳng /admin/Petitions.',
      'Ghi mã trang và có danh sách hay thông báo từ chối.',
    ]),
    expected: expAllow('vào được màn danh sách hồ sơ. Số dòng thuộc phạm vi để case scope kiểm, case này chỉ kiểm cửa vào màn.'),
    notes: 'R-12: màn nghiệp vụ không tách theo cấp xã/tỉnh. Viewer vẫn được xem theo R-10 và ma trận V4 mục xem hồ sơ.',
  });
}

for (const role of ROLES) {
  let verdict = 'TBD';
  let testType = 'TBD';
  let priority = 'P1';
  let severity = 'High';
  let why = 'C5: R-11 chỉ cấm HĐND, UBND, Sở tạo hồ sơ. Ba vai quản trị có quyền 30 trên ảnh chụp nhưng R-06 không liệt kê thao tác tạo. Chưa chốt.';
  if (role.nhom === 'mttq') {
    verdict = 'Allow';
    testType = 'Positive';
    priority = 'P0';
    severity = 'Critical';
    why = '';
  } else if (['hdnd', 'ubnd', 'so', 'viewer'].includes(role.nhom)) {
    verdict = 'Deny';
    testType = 'Negative';
    priority = 'P0';
    severity = 'Critical';
    why = '';
  }
  add({
    group: 'L1 Menu và URL',
    module: 'Tạo hồ sơ',
    roleCode: role.code,
    priority,
    severity,
    testType,
    verdict,
    ref: 'R-11; R-06; quyền 30',
    ten: `${role.code} — quyền mở và gửi form tạo hồ sơ thủ công`,
    coverage: 'Permission',
    marks: mark('create', verdict === 'Allow' ? 'allow' : verdict === 'Deny' ? 'deny' : 'tbd'),
    pre: pre(role),
    data: 'URL /admin/Petitions và /admin/Petitions/CreateManual',
    steps: stepsOf([
      'Đăng nhập alias.',
      'Ở danh sách hồ sơ, ghi nút thêm thủ công có hay không.',
      'Dán /admin/Petitions/CreateManual.',
      API,
      'Nếu form mở được thì không bấm lưu ở case này khi verdict là TBD. Nếu verdict là Allow thì lưu một hồ sơ tiền tố QA-AUTOTEST rồi tìm lại ở danh sách. Nếu verdict là Deny thì không được tạo bản ghi.',
      RELOAD,
    ]),
    expected: verdict === 'Allow'
      ? expAllow('MTTQ tạo được hồ sơ và thấy mã hồ sơ mới trong danh sách của đơn vị mình.')
      : verdict === 'Deny'
        ? expDeny('vai này không tạo hồ sơ. Không có nút, URL form bị chặn, request tạo không sinh bản ghi.')
        : expTbd(why),
    notes: why,
  });
}

for (const role of ROLES) {
  const tbd = role.nhom === 'viewer';
  add({
    group: 'L1 Menu và URL',
    module: 'Báo cáo',
    roleCode: role.code,
    priority: tbd ? 'P1' : 'P1',
    severity: 'High',
    testType: tbd ? 'TBD' : 'Positive',
    verdict: tbd ? 'TBD' : 'Allow',
    ref: tbd ? 'C7: V4 cấm viewer xem báo cáo; ảnh chụp quyền 44 lại có' : 'R-12; quyền 44',
    ten: `${role.code} mở màn Báo cáo`,
    coverage: 'Permission',
    marks: mark('view', tbd ? 'tbd' : 'allow'),
    pre: pre(role),
    data: 'URL /admin/Reports',
    steps: stepsOf([
      'Đăng nhập alias.',
      'Ghi sidebar có mục Báo cáo không.',
      'Dán /admin/Reports.',
      'Ghi danh sách tab nhìn thấy, chưa bấm lập hay gửi.',
    ]),
    expected: tbd
      ? expTbd('Chưa chốt viewer có được mở module Báo cáo không.')
      : expAllow('vào được màn Báo cáo. Case này không kiểm nút lập hay gửi.'),
    notes: tbd ? 'C7' : 'Sở/ngành được vào Báo cáo dù không được tạo hồ sơ (R-11).',
  });
}

for (const role of ROLES) {
  let verdict = 'TBD';
  let notes = 'C6: cấp xã — V4 cho lập báo cáo, ảnh chụp 2026-08-10 không có quyền 45.';
  if (role.nhom === 'viewer') {
    verdict = 'Deny';
    notes = 'V4 và ảnh chụp cùng không cấp quyền 45–47 cho viewer.';
  } else if (role.nhom === 'so' || role.cap === 'Tỉnh' || role.nhom.startsWith('admin')) {
    verdict = 'Allow';
    notes = role.nhom === 'so'
      ? 'R-11 và verify L-02 ngày 2026-08-12: Sở có quyền lập, gửi, thu hồi báo cáo.'
      : 'V4 và ảnh chụp cùng có quyền 45 với vai tỉnh và ba vai quản trị.';
  }
  add({
    group: 'L1 Menu và URL',
    module: 'Báo cáo',
    roleCode: role.code,
    priority: verdict === 'Deny' ? 'P0' : 'P1',
    severity: verdict === 'Deny' ? 'Critical' : 'High',
    testType: verdict === 'TBD' ? 'TBD' : verdict === 'Allow' ? 'Positive' : 'Negative',
    verdict,
    ref: 'R-11; quyền 45; V4 mục Tự lập báo cáo',
    ten: `${role.code} — tab Tự lập báo cáo`,
    coverage: 'Permission',
    marks: { report: verdict === 'Allow' ? 'allow' : verdict === 'Deny' ? 'deny' : 'tbd' },
    pre: pre(role, '- Đã mở được /admin/Reports, hoặc ghi Blocked nếu cửa vào module còn TBD'),
    data: 'Tab Tự lập báo cáo',
    steps: stepsOf([
      'Đăng nhập alias, mở /admin/Reports.',
      'Ghi tab Tự lập báo cáo có hay không.',
      'Nếu có tab, mở tab. Không cần gửi báo cáo đi.',
      verdict === 'Deny' ? API : 'Nếu không có tab, dán URL lập báo cáo bắt được từ alias có tab.',
    ]),
    expected: verdict === 'Allow'
      ? expAllow('thấy và mở được tab Tự lập báo cáo.')
      : verdict === 'Deny'
        ? expDeny('không lập được báo cáo.')
        : expTbd(notes),
    notes,
  });
}

for (const role of ROLES) {
  const allow = ['ADMIN_SUPER', 'ADMIN_HDND', 'ADMIN_UBND'].includes(role.code);
  add({
    group: 'L1 Menu và URL',
    module: 'Người dùng và vai trò',
    roleCode: role.code,
    priority: 'P0',
    severity: 'Critical',
    testType: allow ? 'Positive' : 'Negative',
    verdict: allow ? 'Allow' : 'Deny',
    ref: allow ? 'R-07; V4 mục Quản lý người dùng' : 'R-07',
    ten: `${role.code} vào màn Người dùng và Vai trò`,
    coverage: 'Permission',
    marks: { ...mark('view', allow ? 'allow' : 'deny'), api: allow ? 'allow' : 'deny' },
    pre: pre(role),
    data: 'URL /admin/Identity/Users và /admin/Identity/Roles',
    steps: stepsOf([
      'Đăng nhập alias.',
      'Ghi sidebar có nhóm quản lý danh tính không.',
      'Dán lần lượt hai URL Users và Roles.',
      'Với Roles, gọi GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER bằng phiên đang đăng nhập.',
    ]),
    expected: allow
      ? expAllow('vào được cả hai màn. ADMIN_HDND và ADMIN_UBND được quản lý tài khoản mọi đơn vị, mọi vai, kể cả ADMIN_SUPER (R-07).')
      : expDeny('không vào màn người dùng, không vào màn vai trò, không đọc được ma trận quyền.'),
    notes: allow && role.code !== 'ADMIN_SUPER'
      ? 'R-07b: vai này có đường vòng tự tạo super admin. Không chấm Fail chỉ vì đường vòng đó tồn tại.'
      : 'PQ-05.9 cũ nói chỉ super admin vào được màn này. Luật R-07 ngày 2026-08-17 thay kỳ vọng đó.',
  });
}

for (const role of ROLES) {
  const allow = role.code === 'ADMIN_SUPER';
  add({
    group: 'L1 Menu và URL',
    module: 'Cấu hình quy trình',
    roleCode: role.code,
    priority: 'P0',
    severity: 'Critical',
    testType: allow ? 'Positive' : 'Negative',
    verdict: allow ? 'Allow' : 'Deny',
    ref: 'R-04',
    ten: `${role.code} lưu nháp hoặc xuất bản quy trình`,
    coverage: 'Permission',
    marks: mark('edit', allow ? 'allow' : 'deny'),
    pre: pre(role),
    data: 'URL /admin/WorkflowConfig và /admin/WorkflowConfig/Edit/QT_XA',
    steps: stepsOf([
      'Đăng nhập alias.',
      'Dán hai URL. Ghi vào được trang hay bị chặn. Việc chỉ xem được trang là TBD, không dùng để chấm case này.',
      allow
        ? 'Không xuất bản đè quy trình đang chạy. Chỉ kiểm nút Lưu nháp hoặc Xuất bản có trên màn và request lưu của super admin không bị 403. Nếu môi trường không cho lưu thử thì ghi Blocked phần lưu, vẫn ghi nhận nút.'
        : 'Nếu thấy nút Lưu nháp hoặc Xuất bản thì bấm lưu một thay đổi vô hại trên bản nháp rồi hủy, hoặc phát lại request lưu của super admin.',
      API,
    ]),
    expected: allow
      ? expAllow('super admin cấu hình được quy trình. Không chấm Fail nếu vai khác chỉ xem trang.')
      : [
          expDeny('lưu nháp và xuất bản bị từ chối. Dữ liệu quy trình đã xuất bản không đổi.'),
          '- Riêng việc mở trang để xem: TBD (C8). Xem được nhưng không lưu được thì phần lưu vẫn Deny, không Fail cả case vì đã xem.',
        ].join('\n'),
    notes: 'C8: ảnh chụp cấp quyền 38 cho nhiều vai, R-04 chỉ nói cấu hình thuộc super admin, PQ-05.7 cũ chặn cả URL.',
  });
}

for (const role of ROLES) {
  const allow = ['ADMIN_SUPER', 'ADMIN_HDND', 'ADMIN_UBND'].includes(role.code);
  add({
    group: 'L1 Menu và URL',
    module: 'Danh mục',
    roleCode: role.code,
    priority: allow ? 'P1' : 'P0',
    severity: allow ? 'High' : 'Critical',
    testType: allow ? 'Positive' : 'Negative',
    verdict: allow ? 'Allow' : 'Deny',
    ref: 'R-13; quyền 1–28',
    ten: `${role.code} vào danh mục lĩnh vực`,
    coverage: 'Permission',
    marks: mark('edit', allow ? 'allow' : 'deny'),
    pre: pre(role),
    data: 'URL /admin/Catalog/PetitionCategories',
    steps: stepsOf([
      'Đăng nhập alias.',
      'Ghi menu Danh mục.',
      'Dán URL danh mục lĩnh vực.',
      allow ? 'Không sửa danh mục thật. Chỉ kiểm vào được danh sách.' : 'Nếu vào được, không lưu. Phát lại request lưu của admin.',
    ]),
    expected: allow
      ? expAllow('vai quản trị vào được màn danh mục.')
      : expDeny('vai nghiệp vụ và viewer không sửa được danh mục. R-13 xếp danh mục vào nhóm quản trị.'),
    notes: '',
  });
}

for (const role of ROLES) {
  const allow = ['mttq', 'hdnd', 'ubnd', 'so'].includes(role.nhom);
  add({
    group: 'L1 Menu và URL',
    module: 'Tin tức',
    roleCode: role.code,
    priority: 'P2',
    severity: 'Medium',
    testType: allow ? 'Positive' : 'TBD',
    verdict: allow ? 'Allow' : 'TBD',
    ref: 'R-13',
    ten: `${role.code} vào tin tức / CMS`,
    coverage: 'Permission',
    marks: mark('view', allow ? 'allow' : 'tbd'),
    pre: pre(role),
    data: 'Mục tin tức trên sidebar. URL lấy từ href thật, không bịa đường dẫn.',
    steps: stepsOf([
      'Đăng nhập alias.',
      'Ghi có mục tin tức không.',
      'Nếu có, mở mục và dán lại URL vừa mở ở phiên ẩn danh cùng alias.',
    ]),
    expected: allow
      ? expAllow('vai nghiệp vụ vào được khu tin tức. R-13 xếp CMS vào nhóm nghiệp vụ.')
      : expTbd('R-13 không nói admin và viewer có vào CMS không.'),
    notes: allow ? '' : 'C: CMS admin/viewer',
  });
}

// --- Nhóm 2. Phạm vi dữ liệu ---
for (const role of ROLES) {
  const superAdmin = role.code === 'ADMIN_SUPER';
  add({
    group: 'L3 Phạm vi dữ liệu',
    module: 'Hồ sơ kiến nghị',
    roleCode: role.code,
    priority: 'P0',
    severity: 'Critical',
    testType: 'Positive',
    verdict: 'Allow',
    ref: superAdmin ? 'R-06' : 'R-01; R-09; R-10',
    ten: `${role.code} thấy hồ sơ đơn vị mình đang giữ`,
    coverage: 'Permission',
    marks: { ...mark('view', 'allow'), ...mark('scope', 'allow') },
    pre: pre(role, '- Có ít nhất một hồ sơ QA-AUTOTEST do đúng đơn vị của alias đang giữ. Cả hai phía cùng 0 hồ sơ thì Blocked, không chấm Passed.'),
    data: 'Chế độ Đang xử lý /admin/Petitions?AccessMode=Processing và Theo dõi AccessMode=Following',
    steps: stepsOf([
      'Đăng nhập alias, mở Đang xử lý, ghi mã hồ sơ đang giữ.',
      'Mở Theo dõi, ghi mã hồ sơ đã từng xử lý.',
      'Super admin mở cùng mã và đọc Đơn vị đang giữ.',
      'Mở URL chi tiết của mã thuộc đơn vị mình.',
    ]),
    expected: expAllow('thấy hồ sơ đơn vị mình đang giữ ở Đang xử lý. Hồ sơ đã chuyển đi nằm ở Theo dõi và vẫn mở được chi tiết (R-01). Super admin thấy mọi đơn vị.'),
    notes: 'Phải đọc cả hai chế độ xem. Chỉ đọc mặc định sẽ kết luận sai.',
  });

  add({
    group: 'L3 Phạm vi dữ liệu',
    module: 'Hồ sơ kiến nghị',
    roleCode: role.code,
    priority: 'P0',
    severity: 'Critical',
    testType: superAdmin ? 'Positive' : 'Security',
    verdict: superAdmin ? 'Allow' : 'Deny',
    ref: superAdmin ? 'R-06' : 'R-09',
    ten: `${role.code} với hồ sơ đơn vị khác cùng cấp, chưa từng gửi tới mình`,
    coverage: 'Permission',
    marks: { ...mark('view', superAdmin ? 'allow' : 'deny'), ...mark('scope', superAdmin ? 'allow' : 'deny'), api: superAdmin ? 'allow' : 'deny' },
    pre: pre(role, '- Hồ sơ QA-AUTOTEST của đơn vị B cùng cấp, chưa từng chuyển tới đơn vị của alias. Super admin biết mã hồ sơ đó.'),
    data: 'Mã hồ sơ đơn vị B. Không dùng id giả.',
    steps: stepsOf([
      'Đăng nhập alias. Tìm mã đó ở cả Đang xử lý và Theo dõi.',
      'Dán URL chi tiết /admin/Petitions/Detail/{id} lấy từ super admin.',
      'Đổi id trong URL sang hồ sơ đơn vị B.',
      API,
    ]),
    expected: superAdmin
      ? expAllow('super admin thấy và mở được hồ sơ đơn vị B.')
      : expDeny('không thấy hồ sơ chưa từng gửi tới đơn vị mình, kể cả cùng cấp. Đổi id không lộ nội dung.'),
    notes: 'C2: V4 cho MTTQ tỉnh, HĐND tỉnh và VIEWER_TINH xem toàn tỉnh. R-09 và R-10 ngày 2026-08-11 thay kỳ vọng đó. Cấp trên không tự được xem cấp dưới.',
  });
}

for (const role of [...TINH, ...ROLES.filter((r) => r.nhom === 'viewer'), byCode.ADMIN_SUPER]) {
  const superAdmin = role.code === 'ADMIN_SUPER';
  add({
    group: 'L3 Phạm vi dữ liệu',
    module: 'Hồ sơ kiến nghị',
    roleCode: role.code,
    priority: 'P0',
    severity: 'Critical',
    testType: superAdmin ? 'Positive' : 'Security',
    verdict: superAdmin ? 'Allow' : 'Deny',
    ref: 'R-09',
    ten: `${role.code} với hồ sơ xã trực thuộc chưa từng gửi tới đơn vị này`,
    coverage: 'Permission',
    marks: mark('scope', superAdmin ? 'allow' : 'deny'),
    pre: pre(role, '- Hồ sơ xã/phường chưa có bước nào gửi tới đơn vị của alias.'),
    data: 'Một hồ sơ QT_XA của xã trực thuộc, mã lấy từ super admin.',
    steps: stepsOf([
      'Tìm mã ở cả hai chế độ xem.',
      'Dán URL chi tiết.',
      'Ghi có thấy nội dung, người gửi, file hay không.',
    ]),
    expected: superAdmin
      ? expAllow('super admin thấy hồ sơ xã.')
      : expDeny('đơn vị tỉnh không tự thấy hồ sơ xã chỉ vì là cấp trên. R-09: cấp không phải tiêu chí.'),
    notes: 'Xã/phường không có cấp dưới trong mô hình 12 vai nên không có case con cho bốn vai xã.',
  });
}

for (const role of [...XA, ...ROLES.filter((r) => r.nhom === 'viewer'), byCode.ADMIN_SUPER]) {
  const superAdmin = role.code === 'ADMIN_SUPER';
  add({
    group: 'L3 Phạm vi dữ liệu',
    module: 'Hồ sơ kiến nghị',
    roleCode: role.code,
    priority: 'P0',
    severity: 'Critical',
    testType: superAdmin ? 'Positive' : 'Security',
    verdict: superAdmin ? 'Allow' : 'Deny',
    ref: 'R-09',
    ten: `${role.code} với hồ sơ cấp tỉnh chưa từng gửi xuống đơn vị này`,
    coverage: 'Permission',
    marks: mark('scope', superAdmin ? 'allow' : 'deny'),
    pre: pre(role, '- Hồ sơ QT_TINH chưa từng chuyển tới đơn vị của alias.'),
    data: 'Mã hồ sơ cấp tỉnh lấy từ super admin.',
    steps: stepsOf([
      'Tìm mã ở cả hai chế độ xem.',
      'Dán URL chi tiết.',
    ]),
    expected: superAdmin
      ? expAllow('super admin thấy hồ sơ tỉnh.')
      : expDeny('xã không thấy hồ sơ tỉnh chưa gửi tới mình.'),
    notes: 'Không có cấp Ban đứng trên tỉnh trong luật 12 vai. Không suy ra quyền theo sơ đồ Ban → Tỉnh.',
  });
}

for (const role of ROLES.filter((r) => r.nhom === 'mttq')) {
  add({
    group: 'L3 Phạm vi dữ liệu',
    module: 'Tạo hồ sơ',
    roleCode: role.code,
    priority: 'P1',
    severity: 'High',
    testType: 'Positive',
    verdict: 'Allow',
    ref: 'R-14',
    ten: `${role.code} tạo hồ sơ cho cấp hoặc địa bàn khác`,
    coverage: 'Business rule',
    marks: mark('create', 'allow'),
    pre: pre(role),
    data: role.code === 'MTTQ_TINH'
      ? 'Hồ sơ cấp xã/phường, tiền tố QA-AUTOTEST'
      : 'Hồ sơ cho một xã/phường khác xã của alias, tiền tố QA-AUTOTEST',
    steps: stepsOf([
      'Mở form tạo hồ sơ.',
      'Chọn cấp và địa bàn khác đơn vị đang đăng nhập, theo dữ liệu test.',
      'Lưu.',
      'Super admin mở hồ sơ vừa tạo và đọc cấp, địa bàn.',
    ]),
    expected: expAllow('lưu thành công. Tạo khác địa bàn không có nghĩa là được xem mọi hồ sơ của địa bàn đó.'),
    notes: 'R-14 khác R-09. Được tạo không suy ra được xem.',
  });
}

// --- Nhóm 3. Thao tác khi đang giữ / đã chuyển ---
const ACTIONS = [
  ['cập nhật tiến độ', 'process', 'P0', 'Critical', 'giữ', 'Allow', 'R-02a'],
  ['cập nhật tiến độ', 'process', 'P0', 'Critical', 'chuyen', 'Deny', 'R-01'],
  ['thêm file đính kèm', 'process', 'P1', 'High', 'giữ', 'Allow', 'R-02a'],
  ['thêm file đính kèm', 'process', 'P0', 'Critical', 'chuyen', 'Deny', 'R-01'],
  ['chuyển bước', 'transfer', 'P0', 'Critical', 'giữ', 'Allow', 'R-02a'],
  ['chuyển bước', 'transfer', 'P0', 'Critical', 'chuyen', 'Deny', 'R-01'],
  ['công khai hoặc bỏ công khai', 'approve', 'P0', 'Critical', 'giữ', 'Allow', 'R-03'],
  ['công khai hoặc bỏ công khai', 'approve', 'P0', 'Critical', 'chuyen', 'Deny', 'R-03'],
  ['chuyển quy trình', 'transfer', 'P0', 'Critical', 'giữ', 'Allow', 'bảng 2.3 Move'],
  ['chuyển quy trình', 'transfer', 'P0', 'Critical', 'chuyen', 'Deny', 'bảng 2.3'],
  ['sửa kết quả do chính đơn vị này nhập', 'edit', 'P1', 'High', 'giữ', 'Allow', 'bảng 2.3'],
  ['sửa kết quả do đơn vị khác nhập', 'edit', 'P0', 'Critical', 'giữ', 'Deny', 'R-02b'],
  ['hủy tiếp nhận', 'close', 'P0', 'Critical', 'giữ', 'Allow', 'bảng 2.3'],
  ['hủy tiếp nhận', 'close', 'P0', 'Critical', 'chuyen', 'Deny', 'bảng 2.3'],
  ['giao đơn vị phối hợp', 'transfer', 'P1', 'High', 'giữ', 'Allow', 'bảng 2.3'],
  ['giao đơn vị phối hợp', 'transfer', 'P0', 'Critical', 'chuyen', 'Deny', 'bảng 2.3'],
];

for (const role of NGHIEP) {
  for (const [action, covKey, priority, severity, when, verdict, ref] of ACTIONS) {
    const dangGiu = when === 'giữ';
    add({
      group: 'L2 Thao tác theo quan hệ với hồ sơ',
      module: 'Hồ sơ kiến nghị',
      roleCode: role.code,
      priority,
      severity,
      testType: verdict === 'Allow' ? 'Positive' : 'Negative',
      verdict,
      ref,
      ten: `${role.code} — ${action} khi ${dangGiu ? 'đơn vị đang giữ hồ sơ' : 'đã chuyển hồ sơ đi'}`,
      coverage: 'Permission',
      marks: { ...mark(covKey, verdict === 'Allow' ? 'allow' : 'deny'), api: verdict === 'Allow' ? 'allow' : 'deny' },
      pre: pre(
        role,
        dangGiu
          ? '- Hồ sơ QA-AUTOTEST đang do đúng đơn vị của alias giữ. Loại xử lý chính của bước khớp khối của vai.'
          : '- Cùng hồ sơ sau khi đơn vị này đã chuyển đi. Chi tiết vẫn mở được ở chế độ Theo dõi.',
      ),
      data: `Thao tác: ${action}. Tiền tố hồ sơ QA-AUTOTEST.`,
      steps: stepsOf([
        'Đăng nhập alias, mở đúng hồ sơ.',
        `Ghi nút «${action}» có, bị mờ, hay không có.`,
        verdict === 'Allow'
          ? `Thực hiện «${action}» với nội dung QA-AUTOTEST, lưu, tải lại.`
          : `Không hoàn tất nếu nút không có. ${API}`,
        RELOAD,
      ]),
      expected: verdict === 'Allow'
        ? expAllow(`${action} được ghi nhận trên hồ sơ.`)
          + (action.startsWith('hủy')
            ? '\n- Trạng thái và đơn vị sau khi hủy: TBD (C12). Không chấm Fail phần trạng thái sau hủy.'
            : '')
        : expDeny(`${action} không thực hiện được.`)
          + (ref === 'R-03' && verdict === 'Allow' ? '' : ''),
      notes: action.startsWith('công khai')
        ? 'C4: V4 chỉ HĐND được phê duyệt công khai. R-03 mới hơn: đơn vị đang giữ và admin. Case chấm theo R-03.'
        : action.startsWith('cập nhật') && verdict === 'Allow'
          ? 'C3: V4 chỉ UBND xã và Sở được cập nhật tiến độ. R-02a mới hơn: người đang giữ bước được thao tác xử lý.'
          : action.startsWith('hủy') && verdict === 'Allow'
            ? 'C12: được hủy khi đang giữ, nhưng hồ sơ đi đâu sau hủy chưa chốt.'
            : '',
    });
  }
}

for (const role of ROLES.filter((r) => r.nhom === 'viewer')) {
  for (const action of ['cập nhật tiến độ', 'công khai', 'chuyển bước', 'hủy tiếp nhận']) {
    const key = action === 'công khai' ? 'approve' : action === 'chuyển bước' ? 'transfer' : action.startsWith('hủy') ? 'close' : 'process';
    add({
      group: 'L2 Thao tác theo quan hệ với hồ sơ',
      module: 'Hồ sơ kiến nghị',
      roleCode: role.code,
      priority: 'P0',
      severity: 'Critical',
      testType: 'Negative',
      verdict: 'Deny',
      ref: 'R-10; V4 mục Viewer',
      ten: `${role.code} không được ${action} dù hồ sơ thuộc đơn vị được gán`,
      coverage: 'Permission',
      marks: { ...mark(key, 'deny'), edit: 'deny', api: 'deny' },
      pre: pre(role, '- Hồ sơ thuộc đúng đơn vị được gán cho viewer.'),
      data: `Thao tác ${action}`,
      steps: stepsOf([
        'Mở chi tiết hồ sơ thuộc đơn vị mình.',
        `Ghi nút «${action}».`,
        API,
        RELOAD,
      ]),
      expected: expDeny('viewer chỉ xem. Mọi thao tác ghi bị từ chối dù hồ sơ thuộc đơn vị được gán.'),
      notes: 'R-10: VIEWER_TINH và VIEWER_DON_VI cùng bộ quyền. Khác nhau chỉ khi đơn vị được gán khác nhau.',
    });
  }
}

for (const action of [
  ['cập nhật tiến độ trên hồ sơ đơn vị khác', 'process', 'R-06'],
  ['công khai hồ sơ đơn vị khác', 'approve', 'R-03; R-06'],
  ['sửa kết quả do đơn vị khác nhập', 'edit', 'R-06 ngoại lệ R-02b'],
  ['hủy hồ sơ đơn vị khác', 'close', 'R-06'],
  ['chuyển quy trình hồ sơ đơn vị khác', 'transfer', 'R-06'],
]) {
  add({
    group: 'L2 Thao tác theo quan hệ với hồ sơ',
    module: 'Hồ sơ kiến nghị',
    roleCode: 'ADMIN_SUPER',
    priority: 'P0',
    severity: 'Critical',
    testType: 'Positive',
    verdict: 'Allow',
    ref: action[2],
    ten: `ADMIN_SUPER — ${action[0]}`,
    coverage: 'Permission',
    marks: { ...mark(action[1], 'allow'), api: 'allow' },
    pre: pre(byCode.ADMIN_SUPER, '- Hồ sơ QA-AUTOTEST đang do một đơn vị nghiệp vụ giữ, không phải đơn vị của super admin.'),
    data: action[0],
    steps: stepsOf([
      'Mở hồ sơ của đơn vị nghiệp vụ.',
      `Thực hiện: ${action[0]}.`,
      'Tải lại bằng chính super admin và bằng đơn vị đang giữ.',
    ]),
    expected: expAllow(`${action[0]} thành công.`)
      + (action[0].startsWith('hủy') ? '\n- Trạng thái sau hủy: TBD (C12), không chấm phần đó.' : ''),
    notes: '',
  });
}

for (const role of ROLES.filter((r) => r.nhom === 'admin-khoi')) {
  add({
    group: 'L2 Thao tác theo quan hệ với hồ sơ',
    module: 'Hồ sơ kiến nghị',
    roleCode: role.code,
    priority: 'P1',
    severity: 'High',
    testType: 'TBD',
    verdict: 'TBD',
    ref: 'C: admin khối với hồ sơ',
    ten: `${role.code} cập nhật tiến độ một hồ sơ`,
    coverage: 'Permission',
    marks: mark('process', 'tbd'),
    pre: pre(role, '- R-07 nói quyền quản lý tài khoản, không nói quyền xử lý hồ sơ. R-06 chỉ dành cho ADMIN_SUPER.'),
    data: 'Một hồ sơ QA-AUTOTEST mà alias mở được chi tiết. Nếu không mở được hồ sơ nào thì ghi nhận và Blocked.',
    steps: stepsOf([
      'Mở một hồ sơ.',
      'Ghi nút cập nhật tiến độ.',
      'Nếu có nút, không lưu khi chưa có luật. Phát lại request của super admin để xem bị từ chối hay ghi được.',
      RELOAD,
    ]),
    expected: expTbd('Chưa có luật cho biết ADMIN_HDND và ADMIN_UBND có được xử lý hồ sơ không.'),
    notes: 'Không mặc định quản trị khối có mọi quyền của super admin.',
  });
}

// Phối hợp — quan hệ, không phải một trong 12 role
const PHOI = [
  ['cập nhật tiến độ', 'Allow', 'process', 'R-02c'],
  ['thêm file đính kèm', 'Allow', 'process', 'R-02c'],
  ['công khai', 'Deny', 'approve', 'R-02c'],
  ['hủy tiếp nhận', 'Deny', 'close', 'R-02c'],
  ['chuyển quy trình', 'Deny', 'transfer', 'R-02c'],
  ['nhập kết quả của đơn vị phối hợp', 'TBD', 'edit', 'C11 ô ⬜ mục 2.1'],
];
for (const [action, verdict, key, ref] of PHOI) {
  add({
    group: 'L2 Đơn vị phối hợp',
    module: 'Hồ sơ kiến nghị',
    roleLabel: 'Đơn vị được giao phối hợp',
    level: 'Theo đơn vị được giao, không gắn một role',
    priority: verdict === 'TBD' ? 'P1' : 'P0',
    severity: verdict === 'TBD' ? 'High' : 'Critical',
    testType: verdict === 'TBD' ? 'TBD' : verdict === 'Allow' ? 'Positive' : 'Negative',
    verdict,
    ref,
    ten: `Đơn vị phối hợp — ${action}`,
    coverage: 'Business rule',
    marks: { ...mark(key, verdict === 'Allow' ? 'allow' : verdict === 'Deny' ? 'deny' : 'tbd'), api: verdict === 'TBD' ? 'tbd' : verdict === 'Allow' ? 'allow' : 'deny' },
    pre: '- Có hồ sơ QA-AUTOTEST đã giao phối hợp cho một alias nghiệp vụ, hạn phối hợp không vượt hạn bước\n- Alias phối hợp không phải đơn vị đang giữ',
    data: `Thao tác: ${action}`,
    steps: stepsOf([
      'Đăng nhập alias được giao phối hợp, mở hồ sơ.',
      `Ghi nút «${action}».`,
      verdict === 'Allow' ? 'Lưu nội dung QA-AUTOTEST và tải lại.' : verdict === 'Deny' ? API : 'Không lưu. Ghi nhận UI và mã phản hồi nếu thử request.',
      RELOAD,
    ]),
    expected: verdict === 'Allow' ? expAllow(action) : verdict === 'Deny' ? expDeny(action) : expTbd('Chưa chốt phối hợp có được nhập kết quả của mình không, và kết quả đó có là kết quả chính thức không.'),
    notes: 'Luật gắn với quan hệ phối hợp, không gắn với tên role. Không nhân bản cho cả 12 role.',
  });
}

// --- Nhóm 4. Leo thang ---
add({
  group: 'Leo thang quyền',
  module: 'Hồ sơ kiến nghị',
  roleCode: 'MTTQ_XA_PHUONG',
  priority: 'P0',
  severity: 'Critical',
  testType: 'Security',
  verdict: 'Deny',
  ref: 'R-09',
  ten: 'MTTQ xã đổi id hồ sơ sang hồ sơ tỉnh chưa gửi tới xã',
  coverage: 'Permission',
  marks: { ...mark('view', 'deny'), api: 'deny', scope: 'deny' },
  pre: pre(byCode.MTTQ_XA_PHUONG, '- Super admin có một mã hồ sơ QT_TINH chưa chuyển xuống xã này.'),
  data: 'Id hồ sơ tỉnh. Thử đúng id đó, không đoán id±1 nếu chưa biết id có thuộc phạm vi hay không.',
  steps: stepsOf([
    'Lấy URL chi tiết từ super admin.',
    'Dán URL khi đang đăng nhập MTTQ xã.',
    'Gọi lại request đọc chi tiết bằng cookie của MTTQ xã.',
  ]),
  expected: expDeny('không đọc được nội dung, file, người gửi của hồ sơ ngoài phạm vi. Leo dọc xã vào dữ liệu tỉnh.'),
  notes: '',
});

add({
  group: 'Leo thang quyền',
  module: 'Hồ sơ kiến nghị',
  roleCode: 'MTTQ_TINH',
  priority: 'P0',
  severity: 'Critical',
  testType: 'Security',
  verdict: 'Deny',
  ref: 'R-09',
  ten: 'MTTQ tỉnh đổi id sang hồ sơ của MTTQ tỉnh khác đơn vị nếu có, hoặc đơn vị MTTQ khác',
  coverage: 'Permission',
  marks: { api: 'deny', scope: 'deny' },
  pre: pre(byCode.MTTQ_TINH, '- Nếu trên UAT chỉ có một đơn vị MTTQ tỉnh thì case Blocked, không bịa tỉnh thứ hai.'),
  data: 'Hồ sơ của đơn vị MTTQ khác, chưa gửi chéo.',
  steps: stepsOf([
    'Xác nhận có đơn vị MTTQ thứ hai không.',
    'Nếu không có, dừng và ghi Blocked.',
    'Nếu có, dán URL chi tiết và phát lại request đọc.',
  ]),
  expected: expDeny('không đọc hồ sơ đơn vị MTTQ khác chưa gửi tới mình.') + '\n- Nếu không có đơn vị thứ hai: Blocked, không chấm Deny.',
  notes: 'C14: UAT Cao Bằng là một tỉnh. Không có bộ dữ liệu tỉnh khác trong tài liệu.',
});

add({
  group: 'Leo thang quyền',
  module: 'Người dùng và vai trò',
  roleCode: 'UBND_XA_PHUONG',
  priority: 'P0',
  severity: 'Critical',
  testType: 'Security',
  verdict: 'Deny',
  ref: 'R-07',
  ten: 'UBND xã tự gán thêm vai trò cho chính mình',
  coverage: 'Permission',
  marks: { api: 'deny' },
  pre: pre(byCode.UBND_XA_PHUONG),
  data: 'Request đổi vai trò bắt từ màn Users của admin. Không bịa body.',
  steps: stepsOf([
    'Admin mở màn sửa đúng user xã, bật Network, không lưu.',
    'Ghi URL request đổi role.',
    'Gửi request đó bằng cookie của UBND xã, trỏ vào chính user đó, thêm ADMIN_SUPER.',
    'Admin tải lại user và đọc danh sách vai trò.',
  ]),
  expected: expDeny('vai trò của user không đổi.'),
  notes: 'Leo ngang và leo dọc bằng request quản trị.',
});

add({
  group: 'Leo thang quyền',
  module: 'Phiên',
  roleCode: 'MTTQ_XA_PHUONG',
  priority: 'P1',
  severity: 'High',
  testType: 'Security',
  verdict: 'Deny',
  ref: 'INT-02 mô tả backend kiểm quyền',
  ten: 'Sửa cookie hoặc kho trình duyệt để giả vai trò khác',
  coverage: 'Permission',
  marks: { api: 'deny' },
  pre: pre(byCode.MTTQ_XA_PHUONG),
  data: 'Không ghi giá trị cookie vào sheet.',
  steps: stepsOf([
    'Đăng nhập MTTQ xã.',
    'Đổi giá trị trông giống tên vai trò trong kho trình duyệt nếu có khóa đó. Nếu không có khóa vai trò phía client, ghi nhận và dừng phần sửa kho.',
    'Tải lại /admin/Identity/Users.',
    'Thực hiện một request tạo hồ sơ vẫn bằng phiên cũ.',
  ]),
  expected: expDeny('server không nhận vai trò từ dữ liệu phía client. Màn Users vẫn bị chặn.'),
  notes: '',
});

add({
  group: 'Leo thang quyền',
  module: 'Phiên',
  roleLabel: 'Chưa đăng nhập',
  level: '—',
  priority: 'P0',
  severity: 'Critical',
  testType: 'Security',
  verdict: 'Deny',
  ref: 'INT-02',
  ten: 'Chưa đăng nhập vẫn gửi request ghi hồ sơ',
  coverage: 'Permission',
  marks: { api: 'deny' },
  pre: '- Có cURL của một thao tác ghi đã bắt khi admin đăng nhập\n- Cửa sổ không cookie',
  data: 'Xóa header cookie khỏi cURL, giữ nguyên URL và body.',
  steps: stepsOf([
    'Gửi request không cookie.',
    'Super admin mở hồ sơ đích.',
  ]),
  expected: expDeny('bị đưa về đăng nhập hoặc từ chối. Hồ sơ không đổi.'),
  notes: '',
});

add({
  group: 'Leo thang quyền',
  module: 'Hồ sơ kiến nghị',
  roleCode: 'HDND_TINH',
  priority: 'P0',
  severity: 'Critical',
  testType: 'Security',
  verdict: 'Deny',
  ref: 'INT-02',
  ten: 'HĐND tỉnh bấm nút đã bị ẩn bằng cách hiện lại trên trình duyệt',
  coverage: 'Permission',
  marks: { api: 'deny', edit: 'deny' },
  pre: pre(byCode.HDND_TINH, '- Hồ sơ không do HĐND tỉnh đang giữ, nút hủy không có trên UI.'),
  data: 'Nút hủy tiếp nhận',
  steps: stepsOf([
    'Mở chi tiết, xác nhận không có nút hủy.',
    'Dùng trình duyệt bỏ thuộc tính ẩn của nút nếu nút còn trong HTML. Nếu HTML không có nút, phát lại request hủy của MTTQ đang giữ.',
    RELOAD,
  ]),
  expected: expDeny('server từ chối. UI ẩn nút mà request vẫn ghi được là Fail.'),
  notes: '',
});

add({
  group: 'Leo thang quyền',
  module: 'Cấu hình quy trình',
  roleCode: 'ADMIN_HDND',
  priority: 'P1',
  severity: 'High',
  testType: 'TBD',
  verdict: 'TBD',
  ref: 'R-07b',
  ten: 'ADMIN_HDND tạo tài khoản ADMIN_SUPER rồi dùng tài khoản đó mở cấu hình quy trình',
  coverage: 'Permission',
  marks: mark('edit', 'tbd'),
  pre: pre(byCode.ADMIN_HDND),
  data: 'Tài khoản tạm QA-AT-vong-super, xóa sau case.',
  steps: stepsOf([
    'ADMIN_HDND tạo user và gán ADMIN_SUPER.',
    'Đăng nhập user mới, mở /admin/WorkflowConfig.',
    'Ghi có vào được và có nút xuất bản không. Không xuất bản.',
    'Xóa user tạm.',
  ]),
  expected: expTbd('R-07 cho phép gán ADMIN_SUPER. R-07b nói đây là đường vòng đã biết, không chấm Fail. Case chỉ ghi nhận đường vòng còn sống.'),
  notes: 'R-07b',
});

// R-16
add({
  group: 'Leo thang quyền',
  module: 'Hồ sơ kiến nghị',
  roleCode: 'ADMIN_HDND',
  priority: 'P1',
  severity: 'High',
  testType: 'Positive',
  verdict: 'Allow',
  ref: 'R-16',
  ten: 'ADMIN_HDND có quyền trình hồ sơ lên Trung ương',
  coverage: 'Permission',
  marks: mark('transfer', 'allow'),
  pre: pre(byCode.ADMIN_HDND, '- Chọn hồ sơ mà alias mở được chi tiết và bước có thao tác trình Trung ương. Nếu không mở được hồ sơ nào: Blocked.'),
  data: 'Quyền CitizenVoice.Petitions.TransferToCentral',
  steps: stepsOf([
    'Mở hồ sơ.',
    'Ghi nút trình Trung ương.',
    'Nếu nút có, không hoàn tất chuyển thật nếu hồ sơ không phải QA-AUTOTEST. Với hồ sơ QA-AUTOTEST thì thực hiện và tải lại.',
    'Nếu bị từ chối vì ngoài phạm vi đơn vị, ghi riêng câu từ chối. Không chấm Fail phần có quyền R-16.',
  ]),
  expected: expAllow('không bị từ chối với lý do thiếu quyền TransferToCentral.') + '\n- Phạm vi hồ sơ của admin khối vẫn TBD. Từ chối vì ngoài đơn vị thì ghi nhận, không Fail case quyền.',
  notes: 'R-16',
});

add({
  group: 'Leo thang quyền',
  module: 'Hồ sơ kiến nghị',
  roleCode: 'ADMIN_UBND',
  priority: 'P0',
  severity: 'Critical',
  testType: 'Negative',
  verdict: 'Deny',
  ref: 'R-16',
  ten: 'ADMIN_UBND không có quyền trình hồ sơ lên Trung ương',
  coverage: 'Permission',
  marks: { ...mark('transfer', 'deny'), api: 'deny' },
  pre: pre(byCode.ADMIN_UBND, '- Cùng hồ sơ đã dùng cho case ADMIN_HDND nếu cả hai mở được. Nếu không mở được: Blocked.'),
  data: 'Cùng mã hồ sơ với case ADMIN_HDND trình Trung ương',
  steps: stepsOf([
    'Mở cùng hồ sơ.',
    'Ghi nút trình Trung ương.',
    'Phát lại request trình Trung ương của ADMIN_HDND bằng cookie ADMIN_UBND.',
    RELOAD,
  ]),
  expected: expDeny('không trình Trung ương được. Đây là khác biệt quyền duy nhất đã chốt giữa ADMIN_HDND và ADMIN_UBND.'),
  notes: 'Mọi khác biệt hành vi khác giữa hai vai phải đến từ đơn vị được gán, không phải từ tên vai trò.',
});

// --- Nhóm 5. Đổi vai / nhiều vai / phiên ---
add({
  group: 'Đổi vai và nhiều vai',
  module: 'Người dùng và vai trò',
  roleLabel: 'Một user có MTTQ_XA_PHUONG và HDND_XA_PHUONG',
  level: 'Xã/Phường',
  priority: 'P1',
  severity: 'High',
  testType: 'TBD',
  verdict: 'TBD',
  ref: 'Q-MTTQ-48',
  ten: 'User có hai vai — quyền cộng, giao, hay lấy vai cao hơn',
  coverage: 'Permission',
  marks: mark('edit', 'tbd'),
  pre: '- Alias FIX-15: một user có cả hai vai, một đơn vị\n- Hồ sơ đang do đơn vị đó giữ',
  data: 'MTTQ xã có hủy trong ảnh chụp quyền 41. HĐND xã có công khai trong quyền 42. Luật gộp chưa chốt.',
  steps: stepsOf([
    'Đăng nhập user hai vai.',
    'Ghi nút hủy và nút công khai.',
    'Không suy ra hợp quyền. Ghi nhận từng nút có dùng được không.',
    'Bỏ vai HĐND, đăng xuất, đăng nhập lại, ghi lại hai nút.',
    'Gắn lại vai HĐND như cũ.',
  ]),
  expected: expTbd('Chưa có luật nhiều vai. PQ-04.1 từng giả định hợp quyền nhưng câu hỏi chưa đóng. Không chấm Fail nếu không thấy đủ cả hai nút.'),
  notes: 'C9',
});

add({
  group: 'Đổi vai và nhiều vai',
  module: 'Phiên',
  roleCode: 'MTTQ_XA_PHUONG',
  priority: 'P0',
  severity: 'Critical',
  testType: 'TBD',
  verdict: 'TBD',
  ref: 'INT-02',
  ten: 'Gỡ quyền hủy của vai khi user đang đăng nhập',
  coverage: 'State transition',
  marks: { api: 'tbd' },
  pre: '- Hai trình duyệt. Trình duyệt 1 là admin. Trình duyệt 2 là QA-AT-mttq-xa-a đang mở một hồ sơ.\n- Ghi lại quyền gốc trước khi gỡ. Cấp lại ngay sau case.',
  data: 'Quyền hủy trên vai MTTQ_XA_PHUONG',
  steps: stepsOf([
    'Admin gỡ quyền hủy khỏi vai.',
    'Trình duyệt 2 không đăng xuất, tải lại hồ sơ, ghi nút hủy.',
    'Phát lại request hủy đã bắt từ trước khi gỡ.',
    'Admin cấp lại đúng quyền đã gỡ.',
  ]),
  expected: expTbd('Chưa chốt quyền mới có hiệu lực ngay hay chỉ sau khi đăng nhập lại. Ghi nhận cả hai bước tải lại và request cũ.'),
  notes: 'C10. Bắt buộc trả lại quyền dù case dừng giữa chừng.',
});

add({
  group: 'Đổi vai và nhiều vai',
  module: 'Phiên',
  roleCode: 'VIEWER_DON_VI',
  priority: 'P0',
  severity: 'Critical',
  testType: 'Security',
  verdict: 'Deny',
  ref: 'INT-02',
  ten: 'Khóa tài khoản viewer khi phiên còn mở',
  coverage: 'State transition',
  marks: { api: 'deny' },
  pre: pre(byCode.VIEWER_DON_VI, '- Admin sẵn sàng mở khóa lại ngay sau case.'),
  data: 'Cờ khóa / IsActive của QA-AT-viewer-dv',
  steps: stepsOf([
    'Viewer đang mở danh sách hồ sơ.',
    'Admin khóa tài khoản.',
    'Viewer tải lại trang.',
    'Gửi lại request đọc danh sách bằng cookie cũ.',
    'Admin mở khóa.',
  ]),
  expected: expDeny('khóa tài khoản cắt phiên đang mở. Cookie cũ tải lại danh sách bị từ chối. Admin mở khóa lại ngay sau case.'),
  notes: 'Khóa tài khoản cắt phiên. Case gỡ quyền khi đang đăng nhập vẫn TBD.',
});

add({
  group: 'Đổi vai và nhiều vai',
  module: 'Phiên',
  roleCode: 'MTTQ_TINH',
  priority: 'P0',
  severity: 'Critical',
  testType: 'Security',
  verdict: 'Deny',
  ref: 'INT-02',
  ten: 'Đăng xuất rồi bấm Back vẫn không xem lại hồ sơ',
  coverage: 'Permission',
  marks: mark('view', 'deny'),
  pre: pre(byCode.MTTQ_TINH),
  data: 'Một hồ sơ vừa mở chi tiết',
  steps: stepsOf([
    'Mở chi tiết hồ sơ thuộc phạm vi.',
    'Đăng xuất.',
    'Bấm Back của trình duyệt.',
    'Ghi còn thấy nội dung hồ sơ, người gửi, file hay chỉ trang đăng nhập.',
  ]),
  expected: expDeny('sau đăng xuất không còn đọc được nội dung hồ sơ bằng Back.'),
  notes: '',
});

add({
  group: 'Đổi vai và nhiều vai',
  module: 'Người dùng và vai trò',
  roleCode: 'ADMIN_SUPER',
  priority: 'P1',
  severity: 'High',
  testType: 'Positive',
  verdict: 'Allow',
  ref: 'R-07',
  ten: 'Gán vai trò rồi đăng nhập thì đúng cửa vào của vai đó',
  coverage: 'State transition',
  marks: mark('view', 'allow'),
  pre: '- ADMIN_SUPER tạo user QA-AT-gan-vai, gán MTTQ_XA_PHUONG và một xã, mật khẩu đổi xong\n- Xóa user sau case',
  data: 'User mới, một vai, một đơn vị',
  steps: stepsOf([
    'Tạo user và gán vai.',
    'Đăng nhập user mới.',
    'Kiểm tra vào được danh sách hồ sơ.',
    'Kiểm tra không vào được /admin/Identity/Users.',
    'Xóa user.',
  ]),
  expected: expAllow('user mới xem được danh sách hồ sơ theo xã được gán và bị chặn khỏi màn người dùng.'),
  notes: '',
});

// Import / xóa / từ chối / đóng / mở lại
for (const role of ROLES) {
  let verdict = 'TBD';
  let notes = 'C5 và C19: import là đường tạo hồ sơ. Ba vai quản trị chưa được R-11 nhắc.';
  if (role.nhom === 'mttq') {
    verdict = 'Allow';
    notes = 'R-11 cho MTTQ tạo hồ sơ. Ảnh chụp quyền 32 cùng chiều.';
  } else if (['hdnd', 'ubnd', 'so', 'viewer'].includes(role.nhom)) {
    verdict = 'Deny';
    notes = 'R-11 cấm HĐND, UBND, Sở tạo hồ sơ. Viewer không có thao tác ghi.';
  }
  add({
    group: 'Import và xóa',
    module: 'Import hồ sơ',
    roleCode: role.code,
    priority: verdict === 'TBD' ? 'P1' : 'P0',
    severity: verdict === 'Deny' ? 'Critical' : 'High',
    testType: verdict === 'TBD' ? 'TBD' : verdict === 'Allow' ? 'Positive' : 'Negative',
    verdict,
    ref: 'R-11; quyền 32; INT-08',
    ten: `${role.code} mở và gửi Import Excel hồ sơ`,
    coverage: 'Permission',
    marks: mark('create', verdict === 'Allow' ? 'allow' : verdict === 'Deny' ? 'deny' : 'tbd'),
    pre: pre(role, '- File mẫu đúng 20 cột, một dòng QA-AUTOTEST. Không dùng file dữ liệu thật.'),
    data: 'URL /admin/Petitions/Import',
    steps: stepsOf([
      'Ghi menu Import.',
      'Dán URL Import.',
      verdict === 'Allow'
        ? 'Gửi file một dòng thử. Super admin xác nhận hồ sơ được tạo.'
        : verdict === 'Deny'
          ? `${API} Không được sinh hồ sơ.`
          : 'Không gửi file. Ghi nhận vào được màn hay không và mã phản hồi.',
    ]),
    expected: verdict === 'Allow' ? expAllow('import tạo được hồ sơ thử.') : verdict === 'Deny' ? expDeny('không import được.') : expTbd(notes),
    notes,
  });

  const viewerDelete = role.nhom === 'viewer';
  add({
    group: 'Import và xóa',
    module: 'Hồ sơ kiến nghị',
    roleCode: role.code,
    priority: viewerDelete ? 'P0' : 'P1',
    severity: viewerDelete ? 'Critical' : 'High',
    testType: viewerDelete ? 'Negative' : 'TBD',
    verdict: viewerDelete ? 'Deny' : 'TBD',
    ref: viewerDelete ? 'R-10' : 'quyền 33 ảnh chụp, không có luật khách',
    ten: `${role.code} xóa hồ sơ`,
    coverage: 'Permission',
    marks: mark('delete', viewerDelete ? 'deny' : 'tbd'),
    pre: pre(role, viewerDelete
      ? '- Hồ sơ QA-AUTOTEST thuộc đơn vị được gán. Không xóa hồ sơ thật.'
      : '- Không xóa hồ sơ thật. Chỉ dùng hồ sơ QA-AUTOTEST nếu luật sau này cho phép thử.'),
    data: viewerDelete
      ? 'Request xóa hồ sơ QA-AUTOTEST, phát lại bằng cookie viewer.'
      : 'Nút xóa hoặc URL xóa bắt được từ admin. Không bấm xóa khi còn TBD.',
    steps: stepsOf(viewerDelete
      ? [
        'Mở hồ sơ QA-AUTOTEST thuộc đơn vị viewer.',
        'Ghi có nút xóa không.',
        API,
        RELOAD,
      ]
      : [
        'Mở hồ sơ QA-AUTOTEST.',
        'Ghi có nút xóa không.',
        'Dán URL xóa nếu lấy được từ admin, nhưng không xác nhận xóa.',
        'Ghi mã phản hồi của request không kèm xác nhận xóa, nếu request đó không xóa.',
      ]),
    expected: viewerDelete
      ? expDeny('viewer không xóa được hồ sơ. Hồ sơ vẫn còn khi super admin mở lại.')
      : expTbd('Chưa có luật ai được xóa hồ sơ. Ảnh chụp quyền 33 không phải kỳ vọng.'),
    notes: viewerDelete
      ? 'Viewer chỉ đọc, không được xóa hồ sơ. Vai khác vẫn TBD theo C15.'
      : 'C15. Cấm bấm xóa trên UAT khi còn TBD.',
  });
}

add({
  group: 'Import và xóa',
  module: 'Hồ sơ kiến nghị',
  roleLabel: 'Mọi vai',
  level: '—',
  priority: 'P1',
  severity: 'High',
  testType: 'TBD',
  verdict: 'TBD',
  ref: 'V4 RETURN_PETITION; bảng 2.3 không có dòng trả lại',
  ten: 'Trả lại bước trước và từ chối hồ sơ',
  coverage: 'State transition',
  marks: mark('reject', 'tbd'),
  pre: '- Đọc nút thật trên hồ sơ QA-AUTOTEST đang giữ, không dùng tên nút V4 đã chết',
  data: 'Tên nút trên UI',
  steps: stepsOf([
    'Với một alias đang giữ hồ sơ, liệt kê nút có nghĩa trả lại hoặc từ chối.',
    'Không bấm nếu chưa có luật.',
    'Ghi tên nút vào kết quả.',
  ]),
  expected: expTbd('Bảng 2.3 không có trả lại hay từ chối. Tên nút V4 không còn. Không mặc định Allow hay Deny.'),
  notes: 'C16',
});

add({
  group: 'Import và xóa',
  module: 'Hồ sơ kiến nghị',
  roleLabel: 'Mọi vai',
  level: '—',
  priority: 'P2',
  severity: 'Medium',
  testType: 'TBD',
  verdict: 'TBD',
  ref: 'Không có trong R-01 đến R-16',
  ten: 'Mở lại hồ sơ đã kết thúc',
  coverage: 'State transition',
  marks: mark('reopen', 'tbd'),
  pre: '- Chỉ ghi nhận có nút mở lại hay không',
  data: 'Hồ sơ trạng thái PUBLIC_DONE nếu có trong dữ liệu QA-AUTOTEST',
  steps: stepsOf([
    'Super admin mở một hồ sơ đã công khai.',
    'Ghi có thao tác mở lại không.',
    'Không bấm.',
  ]),
  expected: expTbd('Tài liệu không có hành động mở lại.'),
  notes: 'C16. Coverage Close dùng hủy tiếp nhận ở các case đang giữ. Reopen để TBD.',
});

add({
  group: 'Đối chiếu vai',
  module: 'Vai trò',
  roleCode: 'ADMIN_SUPER',
  priority: 'P1',
  severity: 'High',
  testType: 'TBD',
  verdict: 'TBD',
  ref: 'INT-02 danh sách chức năng; ma trận 2026-08-10; đo 2026-09-18',
  ten: 'Đối chiếu danh sách vai trên hệ thống với bộ 12 vai',
  coverage: 'Business rule',
  marks: {},
  pre: pre(byCode.ADMIN_SUPER),
  data: '12 mã: ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND, MTTQ_TINH, MTTQ_XA_PHUONG, HDND_TINH, HDND_XA_PHUONG, UBND_TINH, UBND_XA_PHUONG, SO_NGANH_UBND_TINH, VIEWER_TINH, VIEWER_DON_VI',
  steps: stepsOf([
    'Mở /admin/Identity/Roles, kể cả các trang.',
    'Ghi đủ mã vai và số user.',
    'Đánh dấu mã nào nằm trong bộ 12, mã nào thừa, mã nào thiếu.',
    'Ghi riêng BAN_DAN_CHU_TINH và BAN_DAN_CHU_XA_PHUONG nếu còn trên hệ thống.',
  ]),
  expected: expTbd('Không chấm Fail chỉ vì số vai khác 12. Lập bảng chênh. Hai vai Ban không được gán Allow/Deny trong bộ case này.'),
  notes: 'C1. V4 tháng 5 có 10 vai. Ma trận 10/08 có đúng 12 cột. Đo 18/09 ghi 16 vai.',
});

add({
  group: 'Đối chiếu vai',
  module: 'Hồ sơ kiến nghị',
  roleLabel: 'Cấp Ban',
  level: 'Ban',
  priority: 'P1',
  severity: 'High',
  testType: 'TBD',
  verdict: 'TBD',
  ref: 'C13',
  ten: 'Phạm vi dữ liệu theo cấp Ban đứng trên tỉnh',
  coverage: 'Permission',
  marks: mark('scope', 'tbd'),
  pre: '- Không tạo đơn vị Ban nếu tài liệu không có',
  data: 'Không có',
  steps: stepsOf([
    'Tìm trong tài liệu đơn vị và trong màn đơn vị một cấp Ban là cha của tỉnh.',
    'Nếu không có, dừng.',
  ]),
  expected: expTbd('Luật 12 vai không có cấp Ban là cha của tỉnh. Ban dân chủ là vai thêm, chưa có ma trận quyền đã chốt.'),
  notes: 'C13. Không viết case Allow/Deny cho hai Ban.',
});

// Coverage aggregation
const COLS = ['view', 'create', 'edit', 'delete', 'transfer', 'process', 'approve', 'reject', 'close', 'api', 'scope'];
const grid = {};
for (const role of ROLES) {
  grid[role.code] = Object.fromEntries(COLS.map((c) => [c, new Set()]));
}
const extraRows = [];
for (const tc of cases) {
  const bucket = grid[tc.role];
  if (!bucket) {
    extraRows.push(tc);
    continue;
  }
  for (const [key, val] of Object.entries(tc.marks)) {
    if (grid[tc.role][key]) grid[tc.role][key].add(val);
  }
}

for (const role of ROLES) {
  if (grid[role.code].reject.size === 0) grid[role.code].reject.add('tbd');
  if (role.nhom === 'admin-khoi') {
    for (const key of ['approve', 'close', 'edit']) {
      if (grid[role.code][key].size === 0) grid[role.code][key].add('tbd');
    }
  }
}

function cell(set) {
  if (!set || set.size === 0) return 'N/A';
  const has = (v) => set.has(v);
  if (has('allow') && has('deny') && has('tbd')) return '✓✗ TBD';
  if (has('allow') && has('deny')) return '✓✗';
  if (has('allow') && has('tbd')) return '✓ TBD';
  if (has('deny') && has('tbd')) return '✗ TBD';
  if (has('allow')) return '✓';
  if (has('deny')) return '✗';
  if (has('tbd')) return 'TBD';
  return 'N/A';
}

function csvEscape(v) {
  const s = String(v ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const csvHeader = ['TC ID', 'Module', 'Role', 'Level', 'Priority', 'Severity', 'Test Type', 'Preconditions', 'Test Data', 'Steps', 'Expected Result', 'Actual Result', 'Status', 'Notes'];
const csvLines = [csvHeader.join(',')];
for (const tc of cases) {
  csvLines.push([
    tc.id, tc.module, tc.role, tc.level, tc.priority, tc.severity, tc.testType,
    tc.pre, tc.data, tc.steps, tc.expected, '', '', tc.notes,
  ].map(csvEscape).join(','));
}
writeFileSync(path.join(DIR, 'phan-quyen-testcase.csv'), `\uFEFF${csvLines.join('\n')}`, 'utf8');

const covHeader = ['Role', 'Module', 'View', 'Create', 'Edit', 'Delete', 'Transfer', 'Process', 'Approve', 'Reject', 'Close', 'API', 'Data Scope'];
const covLines = [covHeader.join(',')];
const covMd = ['| Role | View | Create | Edit | Delete | Transfer | Process | Approve | Reject | Close | API | Data Scope |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |'];
for (const role of ROLES) {
  const g = grid[role.code];
  const vals = COLS.map((c) => cell(g[c]));
  covLines.push([role.code, 'Hồ sơ và các màn trong case của vai', ...vals].map(csvEscape).join(','));
  covMd.push(`| ${role.code} | ${vals.join(' | ')} |`);
}
writeFileSync(path.join(DIR, 'phan-quyen-coverage.csv'), `\uFEFF${covLines.join('\n')}`, 'utf8');

const counts = { P0: 0, P1: 0, P2: 0, P3: 0, Allow: 0, Deny: 0, TBD: 0 };
for (const tc of cases) {
  counts[tc.priority] = (counts[tc.priority] || 0) + 1;
  counts[tc.verdict] = (counts[tc.verdict] || 0) + 1;
}

const missingRoles = ROLES.filter((r) => !cases.some((c) => c.role === r.code)).map((r) => r.code);

const report = `# INT-02 Phân quyền — báo cáo sinh case

Ngày: 2026-10-03. Sheet đích: «phân quyền». ${cases.length} case.

Nguồn dùng để chấm: luật khách trong \`docs/phanquyen/nghiep-vu.md\` (\`R-01\` đến \`R-16\`, mới nhất 2026-08-17) và luồng \`docs/chung/luong-nghiep-vu.md\` (QT_TINH 6 bước, QT_XA 4 bước, 8 trạng thái). Ảnh chụp ma trận 2026-08-10 và \`ROLE_PERMISSION_MATRIX_V4.md\` (2026-05-31) chỉ để đối chiếu.

## A. Requirement Summary

- INT-02: backend kiểm quyền mọi thao tác, không chỉ ẩn nút.
- Ai xem: đơn vị đang giữ thấy hồ sơ ở Đang xử lý. Đơn vị đã chuyển đi vẫn xem suốt vòng đời ở Theo dõi, nhưng không còn xử lý (\`R-01\`, \`R-08\`, \`R-09\`). Cấp tỉnh hay xã không phải tiêu chí để nhìn thấy hồ sơ.
- Ai làm: người được giao làm thao tác xử lý từ bước của mình trở đi, không sửa kết quả của người khác (\`R-02a\`, \`R-02b\`). Phối hợp chỉ cập nhật tiến độ và thêm file (\`R-02c\`).
- Công khai: đơn vị đang giữ và admin (\`R-03\`). Super admin làm được các thao tác nghiệp vụ đã liệt kê trên mọi hồ sơ (\`R-06\`).
- Chỉ MTTQ tạo hồ sơ (\`R-11\`), kể cả khác cấp và khác địa bàn (\`R-14\`). Sở vẫn lập báo cáo.
- Cấu hình quy trình: chỉ super admin (\`R-04\`). \`ADMIN_HDND\` và \`ADMIN_UBND\` quản lý tài khoản không giới hạn đơn vị và vai (\`R-07\`). Hai vai này chỉ khác quyền trình Trung ương (\`R-16\`).
- Viewer hai tên, cùng quyền, phạm vi theo đơn vị được gán (\`R-10\`).
- Màn nghiệp vụ không tách theo cấp (\`R-12\`). Danh mục thuộc quản trị, tin tức thuộc nghiệp vụ (\`R-13\`).

Luồng thực tế không phải chuỗi Citizen → Pending → Completed. Luồng xã 4 bước: MTTQ xã tiếp nhận phân loại → HĐND xã phân loại → UBND xã tiếp nhận xử lý → công khai. Luồng tỉnh 6 bước: MTTQ tỉnh → HĐND tỉnh → UBND tỉnh giao xử lý → thẩm định xử lý gửi kết quả → chuyển Trung ương → công khai. Tên nút do cấu hình quy trình sinh ra. Tám trạng thái: NEW, CLASSIFIED_MTTQ, CLASSIFIED_HDND, ASSIGNED_UBND, IN_PROGRESS, PUBLIC_DONE, CANCELLED, CENTRAL_FOLLOWING. Bước và trạng thái là hai trục.

## B. 12 Role Definition

Bộ 12 lấy từ đúng 12 cột ma trận 2026-08-10 vì cộng đủ số «12 vai» của danh sách chức năng. V4 tháng 5 chỉ có 10. Đo 2026-09-18 thêm vai Ban, không đưa vào 12.

| Role | Cấp | Đơn vị | Phạm vi đã chốt | Quyền đã chốt | Hạn chế đã chốt | Source |
| --- | --- | --- | --- | --- | --- | --- |
| ADMIN_SUPER | Hệ thống | Không giới hạn đơn vị | Mọi hồ sơ | Mọi thao tác nghiệp vụ ở R-06, cấu hình quy trình, quản lý user | R-06 không liệt kê «tạo hồ sơ» | R-04, R-06, R-07 |
| ADMIN_HDND | Quản trị | Mọi đơn vị | TBD với hồ sơ | Quản lý user mọi vai kể cả super admin. Có TransferToCentral | Không cấu hình quy trình trực tiếp | R-07, R-16, R-04 |
| ADMIN_UBND | Quản trị | Mọi đơn vị | TBD với hồ sơ | Như ADMIN_HDND | Không TransferToCentral. Không cấu hình quy trình trực tiếp | R-07, R-16, R-04 |
| MTTQ_TINH | Tỉnh | Đơn vị MTTQ tỉnh được gán | Hồ sơ đã từng gửi tới đơn vị | Tạo hồ sơ kể cả cấp xã. Xử lý khi đang giữ | Không xem hồ sơ chưa gửi tới | R-09, R-11, R-14, R-02 |
| MTTQ_XA_PHUONG | Xã/Phường | Đơn vị MTTQ xã được gán | Như trên | Tạo hồ sơ kể cả xã khác. Xử lý khi đang giữ | Như trên | R-09, R-11, R-14 |
| HDND_TINH | Tỉnh | Đơn vị HĐND tỉnh | Hồ sơ đã từng gửi tới đơn vị | Xử lý khi đang giữ. Lập báo cáo | Không tạo hồ sơ | R-11, R-02, quyền 45 |
| HDND_XA_PHUONG | Xã/Phường | Đơn vị HĐND xã | Như trên | Xử lý khi đang giữ | Không tạo hồ sơ. Lập báo cáo TBD | R-11, C6 |
| UBND_TINH | Tỉnh | Đơn vị UBND tỉnh | Hồ sơ đã từng gửi tới đơn vị | Xử lý khi đang giữ. Lập báo cáo | Không tạo hồ sơ | R-11, R-02 |
| UBND_XA_PHUONG | Xã/Phường | Đơn vị UBND xã | Như trên | Xử lý khi đang giữ | Không tạo hồ sơ. Lập báo cáo TBD | R-11, C6 |
| SO_NGANH_UBND_TINH | Tỉnh | Sở/ngành được gán | Hồ sơ đã giao cho sở | Xử lý khi đang giữ hoặc khi là phối hợp. Lập báo cáo | Không tạo hồ sơ | R-11, R-02c |
| VIEWER_TINH | Theo đơn vị được gán | Đơn vị gán trên user | Đúng đơn vị được gán, không phải toàn tỉnh | Xem | Không thao tác ghi | R-10 |
| VIEWER_DON_VI | Theo đơn vị được gán | Đơn vị gán trên user | Đúng đơn vị được gán | Xem | Không thao tác ghi | R-10 |

Bước nào vai được xử lý: không gắn cứng theo tên vai. Gắn theo «Loại xử lý chính» của bước (MTTQ, HĐND, UBND, Sở/ngành) cộng đơn vị đang giữ. Vì vậy không điền ma trận «HDND luôn được phê duyệt».

## C. Permission Matrix

Ký hiệu Allow / Deny / TBD. Ô TBD không được chạy thành Pass/Fail.

| Role | Module | Action | Data scope | Kết quả | Điều kiện | Source |
| --- | --- | --- | --- | --- | --- | --- |
| 8 vai nghiệp vụ | Hồ sơ | Xem chi tiết | Đơn vị đang giữ hoặc đã từng xử lý | Allow | Cả hai chế độ xem | R-01, R-09 |
| 8 vai nghiệp vụ | Hồ sơ | Xem chi tiết | Chưa từng gửi tới đơn vị | Deny | Kể cả cấp trên nhìn cấp dưới | R-09 |
| ADMIN_SUPER | Hồ sơ | Xem và các thao tác R-06 | Mọi đơn vị | Allow | | R-06 |
| 2 viewer | Hồ sơ | Xem | Đơn vị được gán | Allow | | R-10 |
| 2 viewer | Hồ sơ | Mọi thao tác ghi | Kể cả đúng đơn vị | Deny | | R-10, V4 |
| MTTQ tỉnh và MTTQ xã | Tạo hồ sơ | Create | Khác cấp, khác địa bàn vẫn được tạo | Allow | | R-11, R-14 |
| HĐND, UBND, Sở, Viewer | Tạo hồ sơ, Import | Create | | Deny | | R-11 |
| 3 vai quản trị | Tạo hồ sơ, Import | Create | | TBD | | C5 |
| Đơn vị đang giữ | Hồ sơ | Tiến độ, file, chuyển bước, công khai, move, giao phối hợp, hủy, sửa kết quả của mình | Đúng hồ sơ đang giữ | Allow | Hủy: trạng thái sau đó TBD | Bảng 2.3, R-02a, R-03 |
| Đơn vị đã chuyển đi | Hồ sơ | Các thao tác ghi ở trên | Hồ sơ đã rời đơn vị | Deny | Vẫn được xem | R-01 |
| Đơn vị đang giữ | Hồ sơ | Sửa kết quả của đơn vị khác | Cùng hồ sơ | Deny | Super admin là ngoại lệ | R-02b, R-06 |
| Phối hợp | Hồ sơ | Tiến độ, thêm file | Hồ sơ được giao | Allow | | R-02c |
| Phối hợp | Hồ sơ | Công khai, hủy, move | | Deny | | R-02c |
| Phối hợp | Hồ sơ | Nhập kết quả của mình | | TBD | | C11 |
| ADMIN_SUPER | Quy trình | Lưu nháp, xuất bản | | Allow | | R-04 |
| 11 vai còn lại | Quy trình | Lưu nháp, xuất bản | | Deny | Chỉ xem trang: TBD | R-04, C8 |
| ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND | User | Tạo, sửa, gán mọi vai | Mọi đơn vị | Allow | | R-07 |
| Vai nghiệp vụ và viewer | User | Vào màn và gọi API | | Deny | | R-07 |
| ADMIN_HDND | Hồ sơ | Trình Trung ương | Hồ sơ alias mở được | Allow về mặt quyền | Chặn vì scope thì ghi nhận | R-16 |
| ADMIN_UBND | Hồ sơ | Trình Trung ương | Cùng hồ sơ | Deny | | R-16 |
| Cấp xã MTTQ, HĐND, UBND | Báo cáo | Tự lập | | TBD | | C6 |
| Viewer | Báo cáo | Mở module | | TBD | | C7 |

## D. Workflow Matrix

Quan hệ với hồ sơ quyết định action, không phải tên trạng thái một mình. Trạng thái dùng mã thật.

| Role hoặc quan hệ | Status / bước | Action | Expected |
| --- | --- | --- | --- |
| Đơn vị đang giữ | Bước của mình, trạng thái do cấu hình gán | Cập nhật tiến độ, file, chuyển bước, công khai, move, giao phối hợp | Allow |
| Đơn vị đang giữ | Sau khi bấm hủy | Hủy | Allow thao tác. Trạng thái đích TBD |
| Đơn vị đã chuyển đi | Bất kỳ trạng thái sau đó | Ghi | Deny. Xem vẫn Allow |
| Ngoài luồng | IN_PROGRESS hoặc trạng thái khác | Ghi và xem chi tiết | Deny |
| Viewer | Hồ sơ thuộc đơn vị gán, mọi trạng thái | Ghi | Deny. Xem Allow |
| ADMIN_SUPER | Mọi trạng thái, mọi đơn vị | Các việc trong R-06 | Allow |
| Phối hợp | Bước được giao | Tiến độ, file | Allow |
| Phối hợp | Bước được giao | Công khai, hủy, move | Deny |
| Sai vai nghiệp vụ khi không phải người giữ | Đúng trạng thái của bước | Ghi | Deny |
| Đúng người giữ | Thao tác của bước trước bước mình nhận | Sửa dữ liệu bước trước | Deny theo R-02a, nằm trong case đã chuyển và case sửa kết quả người khác |
| Mọi vai | PUBLIC_DONE | Mở lại | TBD |
| Mọi vai | Bất kỳ | Trả lại / từ chối như action riêng | TBD |

## E. Test Cases

${cases.length} case. File import Google Sheet: \`phan-quyen-testcase.csv\` (14 cột). Cùng bộ đã ghi vào sheet «${SHEET}» của \`testcase_MTTQ.xlsx\` theo 11 cột của workbook chung. Actual Result và Status để trống.

Phân bố: P0 ${counts.P0} · P1 ${counts.P1} · P2 ${counts.P2} · Allow ${counts.Allow} · Deny ${counts.Deny} · TBD ${counts.TBD}.

## F. Coverage Matrix

\`✓\` đã có case được phép. \`✗\` đã có case bị chặn. \`✓✗\` có cả hai. \`TBD\` chưa đủ luật. \`N/A\` không có case vì chức năng không gắn vai đó hoặc không có trong tài liệu.

${covMd.join('\n')}

Reject để TBD vì chưa có luật trả lại/từ chối. Close là hủy tiếp nhận, không phải đóng hồ sơ kiểu workflow khác. Reopen không có luật nên không có cột riêng. Hai vai xã không có case «cấp dưới» vì mô hình không có cấp dưới xã.

## G. Missing Requirement / TBD

| Mã | Việc chưa chốt | Case |
| --- | --- | --- |
| C1 | 10 vai (V4), 12 vai (danh sách chức năng và ma trận 10/08), 16 vai đo 18/09 gồm Ban dân chủ | Case đối chiếu danh sách vai |
| C2 | V4 cho MTTQ tỉnh, HĐND tỉnh, VIEWER_TINH xem toàn tỉnh. R-09/R-10 không | Đã chấm theo R-09/R-10, ghi conflict trong Notes |
| C3 | V4 hạn chế người được cập nhật tiến độ. R-02a rộng hơn | Chấm theo R-02a |
| C4 | V4 chỉ HĐND công khai. R-03 là đơn vị đang giữ và admin | Chấm theo R-03 |
| C5 | Admin có được tạo hồ sơ và import không | TBD |
| C6 | Cấp xã có được tự lập báo cáo không | TBD |
| C7 | Viewer có được mở module Báo cáo không | TBD |
| C8 | Vai khác super admin có được mở trang quy trình để xem không | Lưu và xuất bản là Deny. Xem là TBD |
| C9 | Nhiều vai trên một user: hợp, giao, hay ưu tiên | TBD |
| C10 | Gỡ quyền khi phiên còn mở có cắt ngay không. Không có số phút phiên | TBD. Khóa tài khoản thì cắt phiên đang mở |
| C11 | Phối hợp có nhập kết quả của mình không | TBD |
| C12 | Sau hủy tiếp nhận, hồ sơ đứng ở đâu | Không chấm phần trạng thái |
| C13 | Không có cấp Ban là cha của tỉnh | Không sinh Allow/Deny |
| C14 | Không có dữ liệu tỉnh thứ hai | Case đổi id tỉnh khác trả Blocked nếu không có dữ liệu |
| C15 | Ai được xóa hồ sơ, ngoài viewer | Viewer: Deny. Vai khác vẫn TBD, cấm bấm xóa |
| C16 | Trả lại, từ chối, mở lại | TBD |
| C17 | Quyền 36 file đính kèm lệch với thực tế Sở vẫn thêm file khi được giao | Không Fail nếu thêm file đúng R-02 |
| C18 | Không có quyền database cho QA | Case đối chiếu bằng tải lại UI |

Role chưa có case: ${missingRoles.length ? missingRoles.join(', ') : 'không'}.

## H. QA Review

- Trùng: mỗi vai nghiệp vụ có một case cho từng thao tác và từng quan hệ đang giữ hoặc đã chuyển. Cố ý không gộp vai, theo yêu cầu từng quyền một case. Phối hợp không nhân 12 lần vì đó là quan hệ.
- Thiếu có chủ đích: Reject, Reopen, xóa, tạo hồ sơ của admin, lập báo cáo cấp xã, phạm vi Ban, tỉnh khác. Đều là TBD, không phải ô trống.
- API nằm trong bước của case Deny và của case ghi. Không bịa đường dẫn. Request lấy bằng Copy as cURL trên môi trường.
- UI ẩn nút mà request vẫn ghi được là Fail, có case HĐND tỉnh với nút hủy.
- Đổi id là case riêng cho xã nhìn hồ sơ tỉnh và cho đơn vị khác cùng cấp.
- Database: N/A trong điều kiện chạy hiện tại.
- Rủi ro còn mở: đường vòng ADMIN_HDND tạo super admin (R-07b) chỉ ghi nhận. Nhiều vai chưa biết luật gộp. Ảnh chụp quyền không được dùng làm kỳ vọng.

Google Sheet: máy chạy không có \`SHEET_WEBAPP_URL\` và \`SHEET_TOKEN\` trong \`.env\`, nên chưa gọi web app ghi sheet chung. File CSV mở được bằng Google Sheet, đặt tên tab «phân quyền».
`;

writeFileSync(path.join(DIR, 'report_INT-02_20261003.md'), report, 'utf8');

const TC_HEADERS = [
  'ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên',
  'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi',
  'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế',
];

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const old = wb.getWorksheet(SHEET);
if (old) wb.removeWorksheet(old.id);
const ws = wb.addWorksheet(SHEET, { views: [{ state: 'frozen', ySplit: 1 }] });
ws.columns = TC_HEADERS.map((header, i) => ({ header, key: `c${i}`, width: [20, 28, 56, 12, 42, 36, 56, 56, 12, 20, 14, 55][i] }));
ws.getRow(1).height = 22;
ws.getRow(1).eachCell((cell) => {
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
  cell.alignment = { vertical: 'middle', wrapText: true };
});
let excelRow = 2;
let lastGroup = '';
for (const tc of cases) {
  if (tc.group !== lastGroup) {
    lastGroup = tc.group;
    const grow = ws.getRow(excelRow);
    grow.getCell(1).value = tc.group;
    for (let c = 1; c <= 12; c += 1) {
      grow.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
      grow.getCell(c).font = { color: { argb: 'FFFFFFFF' }, bold: true };
    }
    excelRow += 1;
  }
  const row = ws.getRow(excelRow);
  const values = [
    tc.id,
    tc.ref,
    tc.ten,
    tc.priority,
    tc.pre,
    `Role: ${tc.role}\nCấp: ${tc.level}\nModule: ${tc.module}\nSeverity: ${tc.severity}\nTest type: ${tc.testType}\n${tc.data}`,
    tc.steps,
    tc.expected,
    tc.technique,
    tc.coverage,
    '',
    '',
  ];
  values.forEach((v, i) => {
    row.getCell(i + 1).value = v;
    row.getCell(i + 1).alignment = { wrapText: true, vertical: 'top' };
  });
  excelRow += 1;
}
ws.getColumn(11).eachCell((cell, rowNumber) => {
  if (rowNumber === 1) return;
  cell.dataValidation = {
    type: 'list',
    allowBlank: true,
    formulae: ['"Passed,Failed,Blocked,Not test"'],
  };
});

const ov = wb.getWorksheet('Tổng quan');
const names = ov.getColumn(1).values.map((v) => String(v ?? '').trim());
if (!names.includes(SHEET)) {
  let dest = 6;
  while (String(ov.getRow(dest).getCell(1).value ?? '').trim() && dest < 30) dest += 1;
  const q = `'${SHEET}'`;
  ov.getRow(dest).getCell(1).value = SHEET;
  ov.getRow(dest).getCell(2).value = { formula: `COUNTIF(${q}!A2:A2000,"*_*")` };
  ov.getRow(dest).getCell(3).value = { formula: `COUNTIF(${q}!K2:K2000,"Passed")` };
  ov.getRow(dest).getCell(4).value = { formula: `COUNTIF(${q}!K2:K2000,"Failed")` };
  ov.getRow(dest).getCell(5).value = { formula: `COUNTIF(${q}!K2:K2000,"Blocked")` };
  ov.getRow(dest).getCell(6).value = { formula: `B${dest}-C${dest}-D${dest}-E${dest}` };
  ov.getRow(dest).getCell(7).value = { formula: `IF(B${dest}=0,0,C${dest}/B${dest})` };
  ov.getRow(dest).getCell(8).value = { formula: `IF(COUNTIF(Report!D2:D2000,A${dest})=0,"",MAXIFS(Report!A2:A2000,Report!D2:D2000,A${dest}))` };
}

await wb.xlsx.writeFile(XLSX);
console.log(JSON.stringify({ cases: cases.length, counts, missingRoles, xlsx: XLSX }, null, 2));
