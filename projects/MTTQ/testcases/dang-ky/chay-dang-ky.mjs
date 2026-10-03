/**
 * Testcase màn Đăng ký MTTQ + chạy trên UAT + ghi Google Sheet.
 * Không ghi mật khẩu. Tài khoản tạo ra mang tiền tố QA-AUTOTEST-DK và được xóa cuối batch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const requirePw = createRequire('C:/Users/Windows/AppData/Local/Temp/qc-pw/node_modules/playwright/package.json');
const { chromium } = requirePw('playwright');
const requireLocal = createRequire(import.meta.url);
const { Client } = requireLocal('../../automation/lib/client.js');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

const BASE = process.env.MTTQ_BASE_URL.trim().replace(/\/+$/, '');
const URL = `${BASE}/admin/Account/Register`;
const SHEET = 'Đăng ký tài khoản';
const runDir = path.join(repo, 'projects/MTTQ/results/dang-ky/20261003');
const shotDir = path.join(runDir, 'evidence');
fs.mkdirSync(shotDir, { recursive: true });

const USER = 'QA-AUTOTEST-DK-0310';
const USER_VI = 'QA-AUTOTEST-DK-VI';
const USER_PLUS = 'QA-AUTOTEST-DK-PLUS';
const PASS = `Qa-Dk-${Date.now().toString(36)}-x9`;
const AUDIENCE = [
  'Nông dân', 'Công nhân', 'Cán bộ công chức viên chức', 'Thanh niên', 'Phụ nữ',
  'Người cao tuổi', 'Cựu chiến binh', 'Doanh nghiệp/HTX', 'Cử tri',
];

function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join('\n');
}

const cases = [];
function tc(row) {
  cases.push(row);
}

tc({
  nhom: 'UC-01 Đăng ký tài khoản người dân › [CL] Giao diện form',
});
tc({
  id: 'DK_01', ref: '316-1138', uuTien: 'P0', kyThuat: 'CL', coverage: 'UI',
  ten: 'Màn đăng ký mở được và hiện các ô của form',
  tienQuyet: 'Chưa đăng nhập. Môi trường UAT Cao Bằng.',
  testData: URL,
  buoc: lines(['Mở trang đăng ký', 'Đọc tiêu đề và các ô trên form']),
  mongDoi: 'Trang mở được, tiêu đề Đăng ký. Form có ô nhập, nút Đăng ký và đường về đăng nhập.',
});
tc({
  id: 'DK_02', ref: '316-1138', uuTien: 'P0', kyThuat: 'CL', coverage: 'UI',
  ten: 'Dấu bắt buộc đúng Họ tên và Số điện thoại',
  tienQuyet: 'Đang ở màn đăng ký.',
  testData: 'Design 316-1138: Họ tên và Số điện thoại có dấu *.',
  buoc: lines(['Đọc mọi nhãn trên form', 'Ghi nhãn nào có dấu *']),
  mongDoi: 'Họ tên và Số điện thoại có dấu bắt buộc. Không được chỉ gắn dấu * cho một trường không có trong design.',
});
tc({
  id: 'DK_03', ref: 'D-06', uuTien: 'P1', kyThuat: 'CL', coverage: 'UI',
  ten: 'Form không hỏi CCCD, eKYC hay độ tuổi',
  tienQuyet: 'Đang ở màn đăng ký.',
  testData: 'D-06: đăng ký chưa bắt CCCD, eKYC, độ tuổi.',
  buoc: lines(['Tìm ô CCCD, eKYC, ngày sinh dùng để chặn độ tuổi']),
  mongDoi: 'Không có ô CCCD, eKYC hay chặn theo độ tuổi.',
});
tc({
  id: 'DK_04', ref: '316-1138', uuTien: 'P0', kyThuat: 'CL', coverage: 'UI',
  ten: 'Form có ô Họ tên bắt buộc',
  tienQuyet: 'Đang ở màn đăng ký.',
  testData: 'Design: *Họ tên.',
  buoc: lines(['Tìm ô Họ tên']),
  mongDoi: 'Có ô Họ tên, có dấu bắt buộc.',
});
tc({
  id: 'DK_05', ref: '316-1138', uuTien: 'P1', kyThuat: 'CL', coverage: 'UI',
  ten: 'Form có ô Ngày sinh và không bắt buộc',
  tienQuyet: 'Đang ở màn đăng ký.',
  testData: 'Design: Ngày sinh không có dấu *.',
  buoc: lines(['Tìm ô Ngày sinh', 'Xem nhãn có dấu * không']),
  mongDoi: 'Có ô Ngày sinh và nhãn không có dấu bắt buộc.',
});
tc({
  id: 'DK_06', ref: '316-1138', uuTien: 'P1', kyThuat: 'CL', coverage: 'UI',
  ten: 'Địa chỉ tách Chi tiết, Xã/Phường và Tỉnh',
  tienQuyet: 'Đang ở màn đăng ký.',
  testData: 'Design: Địa chỉ gồm Chi tiết, Xã/Phường, Tỉnh.',
  buoc: lines(['Đếm ô địa chỉ và nhãn Xã/Phường, Tỉnh']),
  mongDoi: 'Có đủ ba phần địa chỉ: chi tiết, xã/phường, tỉnh.',
});
tc({
  id: 'DK_07', ref: '316-1138', uuTien: 'P2', kyThuat: 'CL', coverage: 'UI',
  ten: 'Form có ảnh đại diện',
  tienQuyet: 'Đang ở màn đăng ký.',
  testData: 'Design có ảnh đại diện.',
  buoc: lines(['Tìm khung hoặc nút chọn ảnh đại diện']),
  mongDoi: 'Có chỗ chọn ảnh đại diện.',
});
tc({
  id: 'DK_08', ref: 'D-06', uuTien: 'P1', kyThuat: 'CL', coverage: 'Navigation',
  ten: 'Link Đã có tài khoản mở trang đăng nhập',
  tienQuyet: 'Đang ở màn đăng ký.',
  testData: 'Link chữ Đăng nhập.',
  buoc: lines(['Bấm Đăng nhập cạnh câu Đã có tài khoản']),
  mongDoi: 'Mở trang đăng nhập của hệ thống.',
});

tc({ nhom: 'UC-01 Đăng ký tài khoản người dân › [EP] Tên đăng nhập' });
tc({
  id: 'DK_09', ref: 'Form UAT', uuTien: 'P0', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Để trống tên đăng nhập thì không tạo tài khoản',
  tienQuyet: 'Form đăng ký trống.',
  testData: 'Tên đăng nhập để trống.',
  buoc: lines(['Không nhập tên đăng nhập', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo tài khoản. Có thông báo tiếng Việt cho ô tên đăng nhập.',
});
tc({
  id: 'DK_10', ref: 'Form UAT', uuTien: 'P1', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Tên đăng nhập chỉ toàn khoảng trắng bị coi là trống',
  tienQuyet: 'Form đăng ký.',
  testData: 'Ba dấu cách.',
  buoc: lines(['Nhập toàn khoảng trắng vào tên đăng nhập', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo tài khoản. Báo như trường hợp để trống tên đăng nhập.',
});
tc({
  id: 'DK_11', ref: 'maxlength ô', uuTien: 'P1', kyThuat: 'BVA', coverage: 'Boundary',
  ten: 'Ô tên đăng nhập nhận đúng 256 ký tự và không nhận ký tự thứ 257 khi gõ',
  tienQuyet: 'Form đăng ký.',
  testData: 'Chuỗi A lặp 256 và 257. maxlength đo trên ô là 256.',
  buoc: lines(['Gõ 257 ký tự A vào tên đăng nhập', 'Đọc số ký tự còn trong ô']),
  mongDoi: 'Ô chỉ giữ tối đa 256 ký tự.',
});
tc({
  id: 'DK_12', ref: 'Form UAT', uuTien: 'P2', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Tên đăng nhập tiếng Việt có dấu nhập và gửi không lỗi hệ thống',
  tienQuyet: 'Các ô bắt buộc khác hợp lệ.',
  testData: `Tên ${USER_VI}, email qa-autotest-dk-vi@example.com, SĐT 0900000311, một đối tượng Nông dân. Mật khẩu không ghi ra báo cáo.`,
  buoc: lines(['Nhập tên có dấu', 'Điền email, số điện thoại, mật khẩu, chọn Nông dân', 'Bấm Đăng ký']),
  mongDoi: 'Không lỗi 500, không trang kỹ thuật. Hệ thống nhận hoặc từ chối bằng thông báo tiếng Việt.',
});

tc({ nhom: 'UC-01 Đăng ký tài khoản người dân › [EP] Email' });
tc({
  id: 'DK_13', ref: '316-1138', uuTien: 'P1', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Email để trống vẫn không bị bắt buộc',
  tienQuyet: 'Tên đăng nhập, mật khẩu và một đối tượng đã có. Số điện thoại hợp lệ.',
  testData: `${USER}-mailtrong, SĐT 0900000312, không nhập email.`,
  buoc: lines(['Điền tên, số điện thoại, mật khẩu, chọn Nông dân', 'Để trống email', 'Bấm Đăng ký']),
  mongDoi: 'Không có thông báo lỗi email. Design không gắn dấu bắt buộc cho email.',
});
tc({
  id: 'DK_14', ref: 'Checklist 2.3', uuTien: 'P1', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Email thiếu dấu @ bị từ chối',
  tienQuyet: 'Form đăng ký.',
  testData: 'khong-phai-email',
  buoc: lines(['Nhập email không có @', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo tài khoản. Thông báo tiếng Việt nói email không hợp lệ.',
});
tc({
  id: 'DK_15', ref: 'Checklist 2.3', uuTien: 'P1', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Email có khoảng trắng ở giữa bị từ chối',
  tienQuyet: 'Form đăng ký.',
  testData: 'tr ang@gmail.com',
  buoc: lines(['Nhập email có dấu cách giữa', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo tài khoản. Thông báo email không hợp lệ bằng tiếng Việt.',
});
tc({
  id: 'DK_16', ref: 'Checklist 2.3', uuTien: 'P2', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Email có chữ cái tiếng Việt bị từ chối',
  tienQuyet: 'Form đăng ký.',
  testData: 'trang.á@gmail.com',
  buoc: lines(['Nhập email có chữ có dấu', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo tài khoản. Thông báo email không hợp lệ bằng tiếng Việt.',
});

tc({ nhom: 'UC-01 Đăng ký tài khoản người dân › [EP] Số điện thoại' });
tc({
  id: 'DK_17', ref: '316-1138', uuTien: 'P0', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Số điện thoại để trống thì không đăng ký được',
  tienQuyet: 'Tên đăng nhập, mật khẩu và một đối tượng đã có.',
  testData: 'Ô số điện thoại trống. Design gắn * cho số điện thoại.',
  buoc: lines(['Điền tên, mật khẩu, chọn Nông dân', 'Để trống số điện thoại', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo tài khoản. Thông báo tiếng Việt nói thiếu số điện thoại.',
});
tc({
  id: 'DK_18', ref: 'Checklist 2.4', uuTien: 'P1', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Số điện thoại chứa chữ bị từ chối',
  tienQuyet: 'Form đăng ký.',
  testData: 'abc',
  buoc: lines(['Nhập abc vào số điện thoại', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo tài khoản. Thông báo tiếng Việt nói số điện thoại không hợp lệ.',
});
tc({
  id: 'DK_19', ref: 'Checklist 2.4', uuTien: 'P1', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Số điện thoại 10 số bắt đầu bằng 0 không bị báo sai định dạng',
  tienQuyet: 'Tên, mật khẩu, một đối tượng đã có.',
  testData: '0900000313',
  buoc: lines(['Nhập 0900000313', 'Điền các ô bắt buộc còn lại', 'Bấm Đăng ký', 'Đọc thông báo của ô số điện thoại']),
  mongDoi: 'Không có thông báo sai định dạng số điện thoại.',
});
tc({
  id: 'DK_20', ref: 'Checklist 2.4 mục 20', uuTien: 'P1', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Số điện thoại có dấu + ở đầu được chấp nhận',
  tienQuyet: 'Các ô khác hợp lệ.',
  testData: `Tên ${USER_PLUS}, số +84900000314.`,
  buoc: lines(['Nhập số bắt đầu bằng +84', 'Điền tên, email, mật khẩu, chọn Nông dân', 'Bấm Đăng ký']),
  mongDoi: 'Không báo lỗi vì dấu + đứng đầu. Không lỗi hệ thống.',
});
tc({
  id: 'DK_21', ref: 'Checklist 2.4', uuTien: 'P1', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Dấu + nằm giữa số điện thoại bị từ chối',
  tienQuyet: 'Form đăng ký.',
  testData: '09+12345678',
  buoc: lines(['Nhập 09+12345678', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo tài khoản. Thông báo số điện thoại không hợp lệ.',
});
tc({
  id: 'DK_22', ref: 'maxlength ô', uuTien: 'P2', kyThuat: 'BVA', coverage: 'Boundary',
  ten: 'Ô số điện thoại không nhận quá 16 ký tự',
  tienQuyet: 'Form đăng ký.',
  testData: '17 chữ số. maxlength đo trên ô là 16.',
  buoc: lines(['Gõ 17 chữ số vào số điện thoại', 'Đọc số ký tự còn trong ô']),
  mongDoi: 'Ô chỉ giữ tối đa 16 ký tự.',
});

tc({ nhom: 'UC-01 Đăng ký tài khoản người dân › [EP] Mật khẩu' });
tc({
  id: 'DK_23', ref: 'Form UAT', uuTien: 'P0', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Để trống mật khẩu thì không tạo tài khoản',
  tienQuyet: 'Form đăng ký.',
  testData: 'Mật khẩu trống.',
  buoc: lines(['Không nhập mật khẩu', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo tài khoản. Có thông báo tiếng Việt cho ô mật khẩu.',
});
tc({
  id: 'DK_24', ref: 'Checklist 2.11', uuTien: 'P1', kyThuat: 'CL', coverage: 'UI',
  ten: 'Nút hiện mật khẩu đổi được giữa che và hiện',
  tienQuyet: 'Đã nhập mật khẩu.',
  testData: 'Một chuỗi mật khẩu thử, không ghi vào báo cáo.',
  buoc: lines(['Nhập mật khẩu', 'Bấm nút con mắt', 'Bấm lần nữa']),
  mongDoi: 'Lần một hiện rõ mật khẩu. Lần hai che lại.',
});
tc({
  id: 'DK_25', ref: 'Form UAT', uuTien: 'P1', kyThuat: 'BVA', coverage: 'Boundary',
  ten: 'Mật khẩu một ký tự có bị chặn lúc đăng ký hay không',
  tienQuyet: 'Tên, số điện thoại và một đối tượng hợp lệ.',
  testData: 'Mật khẩu một ký tự. Spec không ghi độ dài tối thiểu.',
  buoc: lines(['Nhập mật khẩu 1 ký tự', 'Điền các ô còn lại hợp lệ', 'Bấm Đăng ký', 'Đọc thông báo và nhãn độ mạnh']),
  mongDoi: 'Spec chưa ghi ngưỡng mật khẩu. Ghi nhận hệ thống chặn hay chỉ cảnh báo độ mạnh, không tự chấm đạt hay không đạt.',
});

tc({ nhom: 'UC-01 Đăng ký tài khoản người dân › [EP] Đối tượng' });
tc({
  id: 'DK_26', ref: 'Form UAT', uuTien: 'P0', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Không chọn đối tượng thì không đăng ký được',
  tienQuyet: 'Tên, số điện thoại và mật khẩu đã có.',
  testData: 'Không chọn đối tượng. Nhãn trên form có dấu *.',
  buoc: lines(['Điền tên, số điện thoại, mật khẩu', 'Không chọn đối tượng', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo tài khoản. Thông báo tiếng Việt yêu cầu chọn đối tượng.',
});
tc({
  id: 'DK_27', ref: 'Form UAT', uuTien: 'P1', kyThuat: 'EP', coverage: 'UI',
  ten: 'Danh sách đối tượng đủ chín giá trị và không trùng',
  tienQuyet: 'Đang ở màn đăng ký.',
  testData: AUDIENCE.join(', '),
  buoc: lines(['Mở danh sách Bạn thuộc đối tượng', 'Đọc toàn bộ giá trị']),
  mongDoi: 'Đúng chín đối tượng, mỗi tên một lần, không có giá trị trống.',
});
tc({
  id: 'DK_28', ref: 'Form UAT', uuTien: 'P1', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Chọn một đối tượng thì hết lỗi bắt buộc của ô này',
  tienQuyet: 'Form đã bấm Đăng ký khi chưa chọn đối tượng.',
  testData: 'Nông dân.',
  buoc: lines(['Bấm Đăng ký khi chưa chọn', 'Chọn Nông dân', 'Đọc lại thông báo của ô đối tượng']),
  mongDoi: 'Sau khi chọn một đối tượng, thông báo thiếu đối tượng không còn.',
});
tc({
  id: 'DK_29', ref: 'Form UAT', uuTien: 'P1', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Chọn hai đối tượng được giữ cùng lúc',
  tienQuyet: 'Form đăng ký.',
  testData: 'Nông dân và Cử tri.',
  buoc: lines(['Chọn Nông dân', 'Chọn thêm Cử tri', 'Đọc giá trị đang chọn']),
  mongDoi: 'Cả hai đối tượng cùng được chọn. Ghi chú trên form cho phép chọn một hoặc nhiều.',
});

tc({ nhom: 'UC-01 Đăng ký tài khoản người dân › [ST] Đăng ký thành công và OTP' });
tc({
  id: 'DK_30', ref: '316-1138 / D-06', uuTien: 'P0', kyThuat: 'ST', coverage: 'Workflow',
  ten: 'Đăng ký dữ liệu hợp lệ tạo tài khoản mới',
  tienQuyet: 'Chưa có tài khoản QA-AUTOTEST-DK-0310.',
  testData: `Tạo mới trong case, tiền tố QA-AUTOTEST. Tên ${USER}, email qa-autotest-dk-0310@example.com, SĐT 0900000310, địa chỉ thử, đối tượng Nông dân.`,
  buoc: lines(['Điền đủ tên, email, số điện thoại, mật khẩu, địa chỉ', 'Chọn Nông dân', 'Bấm Đăng ký', 'Đọc trang sau khi gửi']),
  mongDoi: 'Hệ thống nhận hồ sơ đăng ký. Không lỗi 500.',
});
tc({
  id: 'DK_31', ref: 'D-06', uuTien: 'P0', kyThuat: 'ST', coverage: 'Workflow',
  ten: 'Đăng ký xác minh một lần bằng SMS OTP',
  tienQuyet: 'Vừa gửi form đăng ký hợp lệ ở DK_30.',
  testData: 'D-06: xác minh tài khoản một lần bằng SMS OTP.',
  buoc: lines(['Sau khi bấm Đăng ký với dữ liệu hợp lệ', 'Tìm bước nhập mã OTP']),
  mongDoi: 'Có bước nhập OTP SMS trước khi tài khoản dùng được. Không tạo xong ngay mà không hỏi OTP.',
});
tc({
  id: 'DK_32', ref: 'Form UAT', uuTien: 'P0', kyThuat: 'ST', coverage: 'Workflow',
  ten: 'Chưa nhập OTP thì chưa đăng nhập được',
  tienQuyet: 'DK_30 đã gửi form và đang chờ OTP.',
  testData: `Tên ${USER}. Mật khẩu không ghi ra báo cáo.`,
  buoc: lines(['Mở trang đăng nhập', 'Đăng nhập bằng tên vừa đăng ký, chưa nhập OTP']),
  mongDoi: 'Chưa vào được hệ thống khi chưa xác minh OTP.',
});
tc({
  id: 'DK_33', ref: 'Checklist 2.2', uuTien: 'P0', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Đăng ký trùng tên đăng nhập bị từ chối',
  tienQuyet: 'Đã có tài khoản QA-AUTOTEST-DK-0310.',
  testData: `Cùng tên ${USER}, số điện thoại khác 0900000399.`,
  buoc: lines(['Mở lại form đăng ký', 'Nhập đúng tên đã tạo', 'Điền phần còn lại hợp lệ', 'Bấm Đăng ký']),
  mongDoi: 'Không tạo thêm tài khoản. Thông báo tiếng Việt nói tên đã tồn tại.',
});
tc({
  id: 'DK_34', ref: '316-1138', uuTien: 'P2', kyThuat: 'EP', coverage: 'Validation',
  ten: 'Địa chỉ để trống không bị bắt buộc',
  tienQuyet: 'Các ô còn lại của DK_30 hợp lệ, trừ địa chỉ.',
  testData: 'Ô địa chỉ trống. Design không gắn * cho địa chỉ.',
  buoc: lines(['Điền form hợp lệ', 'Xóa địa chỉ', 'Bấm Đăng ký', 'Đọc thông báo riêng của địa chỉ']),
  mongDoi: 'Không có thông báo lỗi địa chỉ.',
});

const results = {};
function put(id, status, bangChung, thucTe = '') {
  results[id] = { status, bangChung: String(bangChung).slice(0, 500), thucTe: String(thucTe).slice(0, 500) };
}

if (process.argv.includes('--day-lai')) {
  const rows = cases.map((c) => (c.nhom ? { nhom: c.nhom } : {
    id: c.id, ref: c.ref, ten: c.ten, uuTien: c.uuTien, tienQuyet: c.tienQuyet,
    testData: c.testData, buoc: c.buoc, mongDoi: c.mongDoi, kyThuat: c.kyThuat, coverage: c.coverage,
  }));
  let added = 0;
  for (let i = 0; i < rows.length; i += 12) {
    const res = await ghiSheet('taoSheetChucNang', { chucNang: SHEET, rows: rows.slice(i, i + 12) });
    added += res.daThem || 0;
    console.log('sheet', JSON.stringify(res));
  }
  console.log('daThem', added);
  process.exit(0);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 1400 } });

async function mo() {
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('#register').waitFor({ timeout: 20000 });
}
async function bao() {
  const alerts = await page.locator('.field-validation-error, .validation-summary-errors, .text-danger, .alert-danger').allInnerTexts();
  return [...new Set(alerts.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean))];
}
async function shot(id) {
  const file = path.join(shotDir, `${id}.png`);
  await page.screenshot({ path: file, fullPage: true });
  return file;
}
async function chon(labels) {
  await page.evaluate((labels) => {
    const sel = document.querySelector('#Input_CitizenAudienceIds');
    const wanted = [...sel.options].filter((o) => labels.includes(o.textContent.trim())).map((o) => o.value);
    if (sel.tomselect) sel.tomselect.setValue(wanted);
    else {
      for (const o of sel.options) o.selected = wanted.includes(o.value);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, labels);
}
async function dien(partial) {
  if (partial.user !== undefined) await page.fill('#Input_UserName', partial.user);
  if (partial.email !== undefined) await page.fill('#Input_EmailAddress', partial.email);
  if (partial.phone !== undefined) await page.fill('#Input_PhoneNumber', partial.phone);
  if (partial.pass !== undefined) await page.fill('#password-input', partial.pass);
  if (partial.address !== undefined) await page.fill('#Input_Address', partial.address);
  if (partial.audience) await chon(partial.audience);
}
async function gui() {
  await page.locator('#register').click();
  await page.waitForTimeout(900);
}

await mo();
const text = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const fields = await page.evaluate(() => [...document.querySelectorAll('input, select, button')].map((el) => ({
  id: el.id, type: el.getAttribute('type'), ph: el.getAttribute('placeholder'), name: el.getAttribute('name'),
})));
const co = (re) => fields.some((f) => re.test(`${f.id} ${f.ph} ${f.name}`));
await shot('DK_01');
put('DK_01', text.includes('Đăng ký') && co(/UserName/) && co(/Email/) && co(/Phone/) && co(/password/i) && co(/Address/) && co(/CitizenAudience/)
  ? 'Passed' : 'Failed',
  `Tiêu đề trang có Đăng ký. Ô: ${fields.filter((f) => f.ph || f.id === 'register').map((f) => f.ph || f.id).join(', ')}`,
  'Thiếu ô hoặc tiêu đề.');

const labels = await page.locator('label').allInnerTexts();
const sao = labels.map((t) => t.replace(/\s+/g, ' ').trim()).filter((t) => t.includes('*'));
await shot('DK_02');
const duSao = sao.some((t) => /họ tên/i.test(t)) && sao.some((t) => /điện thoại|sđt/i.test(t));
put('DK_02', duSao ? 'Passed' : 'Failed', `Nhãn có dấu *: ${sao.join(' | ') || '(không có)'}`,
  duSao ? '' : `Chỉ thấy dấu * ở: ${sao.join(', ') || 'không có'}. Design yêu cầu Họ tên và Số điện thoại.`);

const khongCccd = !/cccd|ekyc|căn cước|căn cước/i.test(text);
put('DK_03', khongCccd ? 'Passed' : 'Failed', khongCccd ? 'Không thấy CCCD, eKYC hay chặn độ tuổi trên form.' : text.slice(0, 300),
  khongCccd ? '' : 'Form đang hỏi giấy tờ hoặc độ tuổi.');

const coHoTen = co(/họ tên|hoten|full.?name/i) || /họ tên/i.test(text);
put('DK_04', coHoTen ? 'Passed' : 'Failed', `Ô nhìn thấy: ${fields.map((f) => f.ph).filter(Boolean).join(', ')}`,
  coHoTen ? '' : 'Không có ô Họ tên. Form dùng Tên đăng nhập.');

const coNgay = co(/ngày sinh|ngaysinh|birth/i) || /ngày sinh/i.test(text);
put('DK_05', coNgay ? 'Passed' : 'Failed', coNgay ? 'Có ô Ngày sinh.' : 'Không có ô Ngày sinh trên form.',
  coNgay ? '' : 'Design có Ngày sinh, form không có ô này.');

const coXa = /xã|phường|tỉnh/i.test(text);
const soDiaChi = fields.filter((f) => /address|địa chỉ/i.test(`${f.ph} ${f.name}`)).length;
put('DK_06', coXa && soDiaChi >= 3 ? 'Passed' : 'Failed', `Số ô địa chỉ: ${soDiaChi}. Chữ xã/phường/tỉnh: ${coXa}`,
  'Chỉ có một ô Địa chỉ, không tách chi tiết, xã/phường, tỉnh.');

const coAnh = co(/avatar|ảnh|image|file/i) || /ảnh đại diện/i.test(text);
put('DK_07', coAnh ? 'Passed' : 'Failed', coAnh ? 'Có chỗ chọn ảnh.' : 'Không có ảnh đại diện.',
  coAnh ? '' : 'Design có ảnh đại diện, form không có.');

await page.getByRole('link', { name: 'Đăng nhập' }).click();
await page.waitForTimeout(800);
await shot('DK_08');
put('DK_08', /Account\/Login/i.test(page.url()) ? 'Passed' : 'Failed', `Sau khi bấm link, URL là ${page.url()}`,
  /Account\/Login/i.test(page.url()) ? '' : `Không mở trang đăng nhập. URL: ${page.url()}`);

async function loiSauGui(id, fill, duDoan) {
  await mo();
  await dien(fill);
  await gui();
  const ds = await bao();
  await shot(id);
  const khop = duDoan(ds, page.url());
  put(id, khop.ok ? 'Passed' : 'Failed', khop.chung, khop.ok ? '' : khop.lech);
  return ds;
}

await loiSauGui('DK_09', {}, (ds) => {
  const ok = ds.some((t) => /tên đăng nhập/i.test(t));
  return { ok, chung: ds.join(' | '), lech: `Thông báo: ${ds.join(' | ') || 'không có'}` };
});
await loiSauGui('DK_10', { user: '   ' }, (ds) => {
  const ok = ds.some((t) => /tên đăng nhập/i.test(t));
  return { ok, chung: ds.join(' | '), lech: `Thông báo: ${ds.join(' | ') || 'không có'}` };
});

await mo();
await page.locator('#Input_UserName').click();
await page.keyboard.type('A'.repeat(257));
const doDaiTen = await page.locator('#Input_UserName').inputValue();
await shot('DK_11');
put('DK_11', doDaiTen.length === 256 ? 'Passed' : 'Failed', `Gõ 257 ký tự, ô giữ ${doDaiTen.length}.`,
  doDaiTen.length === 256 ? '' : `Ô giữ ${doDaiTen.length} ký tự, maxlength công bố là 256.`);

await mo();
await dien({
  user: USER_VI, email: 'qa-autotest-dk-vi@example.com', phone: '0900000311', pass: PASS, address: 'QA-AUTOTEST', audience: ['Nông dân'],
});
await gui();
await page.waitForTimeout(500);
const manVi = await bao();
const urlVi = page.url();
await shot('DK_12');
const loiHeThong = /500|stack trace|exception/i.test(await page.locator('body').innerText());
put('DK_12', loiHeThong ? 'Failed' : 'Passed', `URL ${urlVi}. Thông báo: ${manVi.join(' | ') || 'không có lỗi hiện trên form'}`,
  loiHeThong ? 'Trang lỗi hệ thống.' : '');

await loiSauGui('DK_13', {
  user: `${USER}-mailtrong`, email: '', phone: '0900000312', pass: PASS, audience: ['Nông dân'],
}, (ds) => {
  const coEmail = ds.some((t) => /email/i.test(t));
  return { ok: !coEmail, chung: ds.join(' | ') || 'Không có thông báo email.', lech: ds.filter((t) => /email/i.test(t)).join(' | ') };
});
await loiSauGui('DK_14', { email: 'khong-phai-email' }, (ds) => {
  const ok = ds.some((t) => /email/i.test(t) && /không|hop le|hợp lệ/i.test(t));
  return { ok, chung: ds.join(' | '), lech: `Thông báo: ${ds.join(' | ') || 'không có'}` };
});
await loiSauGui('DK_15', { email: 'tr ang@gmail.com' }, (ds) => {
  const ok = ds.some((t) => /email/i.test(t));
  return { ok, chung: ds.join(' | '), lech: `Thông báo: ${ds.join(' | ') || 'không có'}` };
});
await loiSauGui('DK_16', { email: 'trang.á@gmail.com' }, (ds) => {
  const ok = ds.some((t) => /email/i.test(t));
  return { ok, chung: ds.join(' | '), lech: `Thông báo: ${ds.join(' | ') || 'không có'}` };
});

await loiSauGui('DK_17', { user: `${USER}-sdt`, pass: PASS, audience: ['Nông dân'], phone: '' }, (ds) => {
  const ok = ds.some((t) => /điện thoại/i.test(t) && /thiếu|vui lòng nhập|bắt buộc/i.test(t));
  return {
    ok,
    chung: ds.join(' | '),
    lech: `Thông báo số điện thoại: ${ds.filter((t) => /điện thoại/i.test(t)).join(' | ') || 'không có'}. Kỳ vọng nói thiếu số, không nói lỗi định dạng khi ô đang trống.`,
  };
});
await loiSauGui('DK_18', { phone: 'abc' }, (ds) => {
  const ok = ds.some((t) => /điện thoại/i.test(t));
  return { ok, chung: ds.join(' | '), lech: `Thông báo: ${ds.join(' | ') || 'không có'}` };
});
await loiSauGui('DK_19', { user: `${USER}-sdtok`, phone: '0900000313', pass: PASS, audience: ['Nông dân'] }, (ds) => {
  const loiSdt = ds.filter((t) => /điện thoại/i.test(t));
  return { ok: loiSdt.length === 0, chung: ds.join(' | ') || 'Không có thông báo số điện thoại.', lech: loiSdt.join(' | ') };
});

await mo();
await dien({ user: USER_PLUS, email: 'qa-autotest-dk-plus@example.com', phone: '+84900000314', pass: PASS, audience: ['Nông dân'] });
await gui();
const dsPlus = await bao();
await shot('DK_20');
const loiCong = dsPlus.some((t) => /điện thoại/i.test(t));
const loi500 = /500|exception/i.test(await page.locator('body').innerText());
put('DK_20', !loiCong && !loi500 ? 'Passed' : 'Failed', `URL ${page.url()}. Thông báo: ${dsPlus.join(' | ') || 'không báo lỗi số điện thoại'}`,
  loiCong || loi500 ? dsPlus.join(' | ') || 'Lỗi hệ thống' : '');

await loiSauGui('DK_21', { phone: '09+12345678' }, (ds) => {
  const ok = ds.some((t) => /điện thoại/i.test(t));
  return { ok, chung: ds.join(' | '), lech: `Thông báo: ${ds.join(' | ') || 'không có'}` };
});

await mo();
await page.locator('#Input_PhoneNumber').click();
await page.keyboard.type('12345678901234567');
const doDaiSdt = await page.locator('#Input_PhoneNumber').inputValue();
await shot('DK_22');
put('DK_22', doDaiSdt.length === 16 ? 'Passed' : 'Failed', `Gõ 17 số, ô giữ ${doDaiSdt.length}.`,
  doDaiSdt.length === 16 ? '' : `Ô giữ ${doDaiSdt.length} ký tự.`);

await loiSauGui('DK_23', {}, (ds) => {
  const ok = ds.some((t) => /mật khẩu/i.test(t));
  return { ok, chung: ds.join(' | '), lech: `Thông báo: ${ds.join(' | ') || 'không có'}` };
});

await mo();
await page.fill('#password-input', 'MatKhauThu');
const truoc = await page.locator('#password-input').getAttribute('type');
await page.locator('#cv-login-password-toggle').click();
const giua = await page.locator('#password-input').getAttribute('type');
await page.locator('#cv-login-password-toggle').click();
const sau = await page.locator('#password-input').getAttribute('type');
await shot('DK_24');
put('DK_24', truoc === 'password' && giua === 'text' && sau === 'password' ? 'Passed' : 'Failed',
  `Loại ô: trước ${truoc}, sau lần một ${giua}, sau lần hai ${sau}.`,
  'Nút con mắt không đổi trạng thái che/hiện.');

await mo();
await dien({ user: `${USER}-yeu`, phone: '0900000315', pass: '1', audience: ['Nông dân'] });
await gui();
const manYeu = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const dsYeu = await bao();
await shot('DK_25');
const chanYeu = dsYeu.some((t) => /mật khẩu/i.test(t)) || /độ mạnh/i.test(manYeu);
put('DK_25', 'Blocked', `Thông báo: ${dsYeu.join(' | ') || 'không có'}. Trên form có chữ độ mạnh: ${/độ mạnh/i.test(manYeu)}. Vẫn ở trang đăng ký: ${page.url().includes('Register')}.`,
  'Spec không ghi độ dài tối thiểu hay quy tắc độ mạnh. Chưa chấm đạt hay không đạt.');

await loiSauGui('DK_26', { user: `${USER}-dt`, phone: '0900000316', pass: PASS }, (ds) => {
  const ok = ds.some((t) => /đối tượng/i.test(t));
  return { ok, chung: ds.join(' | '), lech: `Thông báo: ${ds.join(' | ') || 'không có'}` };
});

await mo();
const options = await page.locator('#Input_CitizenAudienceIds option').evaluateAll((os) => os.map((o) => o.textContent.trim()).filter(Boolean));
const trung = options.filter((t, i) => options.indexOf(t) !== i);
await shot('DK_27');
const duOpt = AUDIENCE.every((t) => options.includes(t)) && options.length === AUDIENCE.length && trung.length === 0;
put('DK_27', duOpt ? 'Passed' : 'Failed', `Danh sách: ${options.join(', ')}`,
  duOpt ? '' : `Lệch danh sách. Trùng: ${trung.join(', ') || 'không'}.`);

await mo();
await chon(['Nông dân']);
await gui();
const sauChon = await bao();
await shot('DK_28');
const conLoiDt = sauChon.some((t) => /đối tượng/i.test(t));
put('DK_28', conLoiDt ? 'Failed' : 'Passed', `Sau khi chọn Nông dân, thông báo còn: ${sauChon.join(' | ') || 'không còn lỗi đối tượng'}`,
  conLoiDt ? 'Vẫn báo thiếu đối tượng sau khi đã chọn.' : '');

await mo();
await chon(['Nông dân', 'Cử tri']);
const dangChon = await page.evaluate(() => {
  const sel = document.querySelector('#Input_CitizenAudienceIds');
  const ids = sel.tomselect ? sel.tomselect.getValue() : [...sel.selectedOptions].map((o) => o.value);
  const set = new Set(Array.isArray(ids) ? ids : [ids]);
  return [...sel.options].filter((o) => set.has(o.value)).map((o) => o.textContent.trim());
});
await shot('DK_29');
const duHai = dangChon.includes('Nông dân') && dangChon.includes('Cử tri');
put('DK_29', duHai ? 'Passed' : 'Failed', `Đang chọn: ${dangChon.join(', ') || '(trống)'}`,
  duHai ? '' : 'Không giữ được hai đối tượng cùng lúc.');

await mo();
await dien({
  user: USER, email: 'qa-autotest-dk-0310@example.com', phone: '0900000310', pass: PASS,
  address: 'QA-AUTOTEST dia chi', audience: ['Nông dân'],
});
await gui();
await page.waitForTimeout(1200);
const sauDk = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 500);
const urlDk = page.url();
const dsDk = await bao();
await shot('DK_30');
const coOtp = /otp|mã xác/i.test(sauDk);
const loiDk = /500|exception/i.test(sauDk);
const sangOtp = /VerifyActionOtp/i.test(urlDk);
put('DK_30', !loiDk && sangOtp ? 'Passed' : 'Failed',
  `URL ${urlDk}. OTP trên trang: ${coOtp}. Thông báo: ${dsDk.join(' | ') || 'không có'}. Đoạn trang: ${sauDk.slice(0, 220)}`,
  oLai || loiDk ? `Vẫn ở form hoặc lỗi. ${dsDk.join(' | ')} ${sauDk.slice(0, 180)}` : '');

put('DK_31', coOtp ? 'Passed' : 'Failed', `Sau đăng ký, trang có OTP: ${coOtp}. URL ${urlDk}.`,
  coOtp ? '' : 'Không thấy bước nhập OTP SMS. D-06 yêu cầu xác minh một lần bằng SMS OTP.');

const client = new Client('dk');
const login = await client.login(USER, PASS);
put('DK_32', login.ok ? 'Failed' : 'Passed', login.ok ? 'Đăng nhập được khi chưa nhập OTP.' : `Chưa nhập OTP nên chưa vào được. ${login.reason}`,
  login.ok ? 'Tài khoản dùng được trước khi xác minh OTP.' : '');

await mo();
await dien({
  user: USER, email: 'qa-autotest-dk-0310b@example.com', phone: '0900000399', pass: PASS, audience: ['Cử tri'],
});
await gui();
await page.waitForTimeout(800);
const dsTrung = await bao();
const trangTrung = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300);
await shot('DK_33');
const baoTrung = [...dsTrung, trangTrung].some((t) => /tồn tại|đã có|trùng|already/i.test(t));
put('DK_33', baoTrung && /Register/i.test(page.url()) ? 'Passed' : 'Failed',
  `URL ${page.url()}. Thông báo: ${dsTrung.join(' | ') || trangTrung.slice(0, 180)}`,
  baoTrung ? '' : 'Không thấy thông báo tên đăng nhập đã tồn tại.');

await mo();
await dien({
  user: `${USER}-dc`, email: 'qa-autotest-dk-dc@example.com', phone: '0900000317', pass: PASS, address: '', audience: ['Nông dân'],
});
await gui();
const dsDc = await bao();
await shot('DK_34');
const loiDc = dsDc.some((t) => /địa chỉ/i.test(t));
put('DK_34', loiDc ? 'Failed' : 'Passed', dsDc.join(' | ') || 'Không có thông báo địa chỉ.',
  loiDc ? dsDc.filter((t) => /địa chỉ/i.test(t)).join(' | ') : '');

await browser.close();

let daXoa = 0;
let sot = [];
try {
  const admin = new Client('admin');
  const vao = await admin.login(process.env.MTTQ_ADMIN_USER.trim(), process.env.MTTQ_ADMIN_PASS.trim());
  if (!vao.ok) throw new Error('admin không đăng nhập được');
  const list = await admin.json('GET', '/api/identity/users?Filter=QA-AUTOTEST-DK&MaxResultCount=50');
  const items = list.data?.items || [];
  for (const u of items) {
    const del = await admin.json('DELETE', `/api/identity/users/${u.id}`);
    if (del.status >= 200 && del.status < 300) daXoa += 1;
    else sot.push(u.userName);
  }
} catch (e) {
  sot.push(e.message);
}

const rows = cases.map((c) => (c.nhom ? { nhom: c.nhom } : {
  id: c.id, ref: c.ref, ten: c.ten, uuTien: c.uuTien, tienQuyet: c.tienQuyet,
  testData: c.testData, buoc: c.buoc, mongDoi: c.mongDoi, kyThuat: c.kyThuat, coverage: c.coverage,
}));

let added = 0;
for (let i = 0; i < rows.length; i += 12) {
  const res = await ghiSheet('taoSheetChucNang', { chucNang: SHEET, rows: rows.slice(i, i + 12) });
  added += res.daThem || 0;
  console.log('sheet', JSON.stringify(res));
}
for (const c of cases) {
  if (!c.id) continue;
  const r = results[c.id];
  if (!r) continue;
  const res = await ghiSheet('ghiKetQua', {
    chucNang: SHEET,
    id: c.id,
    trangThai: r.status,
    moiTruong: BASE,
    taiKhoan: 'khách chưa đăng nhập',
    bangChung: r.bangChung,
    thucTe: r.status === 'Passed' ? '' : r.thucTe || r.bangChung,
    ghiChu: 'Màn đăng ký 2026-10-03',
  });
  console.log(c.id, r.status, JSON.stringify(res));
}

const tong = { Passed: 0, Failed: 0, Blocked: 0 };
for (const r of Object.values(results)) tong[r.status] += 1;
const report = `# Báo cáo kiểm thử — MTTQ đăng ký

## Dấu vân tay môi trường
- URL đã bắn vào: ${URL}
- Thời điểm: ${new Date().toISOString()}
- Tài khoản tạo: tiền tố QA-AUTOTEST-DK, đã xóa ${daXoa}, còn sót ${sot.length ? sot.join(', ') : '0'}

- PASS ${tong.Passed} · FAIL ${tong.Failed} · BLOCKED ${tong.Blocked}
- Sheet: ${SHEET}

## Kết quả
${cases.filter((c) => c.id).map((c) => `- ${c.id} ${results[c.id]?.status || '?'} — ${results[c.id]?.bangChung || ''}`).join('\n')}
`;
fs.writeFileSync(path.join(runDir, 'BATCH-REPORT.md'), report);
fs.writeFileSync(path.join(runDir, 'results.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify({ tong, daXoa, sot, added }));
