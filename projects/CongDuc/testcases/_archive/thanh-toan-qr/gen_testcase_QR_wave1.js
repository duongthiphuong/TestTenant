'use strict';
/**
 * Gen workbook CongDuc — Wave 1 Thanh toán QR (manual · blueprint 2026-12-01 · QA ok + A–E)
 * node projects/CongDuc/testcases/thanh-toan-qr/gen_testcase_QR_wave1.js
 */
const path = require('path');
const fs = require('fs');
const XLSX = require(path.resolve(__dirname, '../../../../node_modules/xlsx'));

const OUT_XLSX = path.resolve(__dirname, '../testcase_CongDuc.xlsx');
const OUT_DRAFT = path.join(__dirname, '.draft_QR-wave1.json');
const OUT_MD = path.join(__dirname, 'tc_QR-wave1_20261201.md');

const HEADERS = [
  'ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên',
  'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi',
  'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế',
];
const WIDTHS = [14, 16, 48, 8, 36, 32, 52, 52, 10, 16, 12, 40];

const UAT = 'https://congduclangson.ddns.net/denkycung';
const MOCK = 'https://vietinbank-simulator.ddns.me/';
const PRE_BASE =
  '- Môi trường UAT Lạng Sơn + mock VietinBank (D-14)\n' +
  '- Tenant `denkycung`\n' +
  '- Credential chỉ dùng alias trong account.md — không ghi mật khẩu vào evidence';

const PRE_SEED =
  PRE_BASE +
  '\n- **Tiền đề cứng:** Dev đã seed STK/Penny → `hasUnit:true` trên form công đức (nếu vẫn false → Blocked, không Failed)';

const PRE_NEW =
  '- Tạo mới trong case, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn';

function tc(o) {
  return {
    group: o.group,
    id: o.id,
    ref: o.ref,
    caseName: o.caseName,
    priority: o.priority,
    prerequisites: o.prerequisites,
    testData: o.testData,
    steps: o.steps,
    expectedResult: o.expectedResult,
    technique: o.technique,
    coverage: o.coverage,
    resultDev: '',
    actualResult: '',
  };
}

/** @type {Record<string, ReturnType<typeof tc>[]>} */
const SHEETS = {
  'Cong-duc-QR': [],
  'Mua-ve-QR': [],
  'Mock-VTB': [],
  'Admin-smoke': [],
};

// ─── UC-01 Công đức ───────────────────────────────────────────
{
  const S = SHEETS['Cong-duc-QR'];
  const g = (tag, name) => `UC-01 Công đức online › [${tag}] ${name}`;

  S.push(tc({
    group: g('EP', 'Mở form / hasUnit'),
    id: 'CD_01', ref: 'UC-01 · inventory §1', caseName: 'Mở #dt-cong-duc thấy khối Công đức trực tuyến (form hoặc thông báo chưa cấu hình)',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_BASE + `\n- Trình duyệt sạch / ẩn danh`,
    testData: `URL ${UAT}/#dt-cong-duc`,
    steps: `1. Mở ${UAT}/\n2. Cuộn / nhảy tới neo #dt-cong-duc\n3. Quan sát khối «Công đức trực tuyến»`,
    expectedResult: `2–3. Thấy một trong hai:\n- Form công đức (amount, họ tên, …) hoặc\n- Thông báo chưa cấu hình / «sớm được cập nhật» / unavailableMessage\nGhi đúng chuỗi UI vào evidence.`,
  }));
  S.push(tc({
    group: g('EP', 'Mở form / hasUnit'),
    id: 'CD_02', ref: 'UC-01 · hasUnit=false', caseName: 'Khi hasUnit=false — không tạo được QR và hiện đúng unavailableMessage',
    priority: 'P0', technique: 'EP', coverage: 'Negative',
    prerequisites: PRE_BASE + '\n- Quan sát JSON widget: hasUnit=false (trạng thái UAT 2026-12-01)\n- Nếu đã seed hasUnit=true → Not test / bỏ qua case này',
    testData: 'hasUnit=false · không cần điền đủ form nếu UI chặn sớm',
    steps: '1. Mở #dt-cong-duc\n2. Thử bắt đầu / xác nhận tạo mã QR (nếu UI cho phép)\n3. Chép nguyên văn thông báo',
    expectedResult: '2–3. Không sinh QR thanh toán.\nHiện message dạng «Di tích chưa cấu hình tài khoản tiếp nhận công đức trực tuyến…» hoặc UI «Thông tin tài khoản công đức sẽ sớm được cập nhật.» — ghi đúng chuỗi.',
  }));
  S.push(tc({
    group: g('EP', 'Mở form / hasUnit'),
    id: 'CD_03', ref: 'UC-01 · hasUnit=true', caseName: 'Khi hasUnit=true — form cho phép nhập và tới bước tạo QR',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED,
    testData: PRE_NEW + '\n- amount=50000 (preset)',
    steps: '1. Mở #dt-cong-duc\n2. Xác nhận form nhập hiện (không chỉ unavailable)\n3. Chọn preset 50.000 đ\n4. Quan sát nút «Tiếp tục» / «Xác nhận & tạo mã QR» enable theo UI',
    expectedResult: '2. Form field amount/name/… hiện.\n4. Có thể đi tiếp tới bước tạo QR (không bị chặn hasUnit).',
  }));

  S.push(tc({
    group: g('EP', 'Số tiền + preset'),
    id: 'CD_04', ref: 'UC-01 · amountPresets', caseName: 'Chọn preset 50.000 đ — ô Số tiền nhận đúng 50000',
    priority: 'P1', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED,
    testData: 'preset=50000',
    steps: '1. Mở form công đức\n2. Bấm preset 50.000 đ\n3. Đọc giá trị ô Số tiền',
    expectedResult: '3. Ô Số tiền = 50.000 đ (hoặc 50000 theo format UI).',
  }));
  S.push(tc({
    group: g('EP', 'Số tiền + preset'),
    id: 'CD_27', ref: 'UC-01 · amountPresets · Jordan#2', caseName: 'Chọn preset 100.000 đ — ô Số tiền nhận đúng 100000',
    priority: 'P2', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED,
    testData: 'preset=100000',
    steps: '1. Mở form\n2. Bấm preset 100.000 đ\n3. Đọc ô Số tiền',
    expectedResult: '3. Ô Số tiền = 100.000 đ.',
  }));
  S.push(tc({
    group: g('EP', 'Số tiền + preset'),
    id: 'CD_28', ref: 'UC-01 · amountPresets · Jordan#2', caseName: 'Chọn preset 200.000 đ — ô Số tiền nhận đúng 200000',
    priority: 'P2', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED,
    testData: 'preset=200000',
    steps: '1. Mở form\n2. Bấm preset 200.000 đ\n3. Đọc ô Số tiền',
    expectedResult: '3. Ô Số tiền = 200.000 đ.',
  }));
  S.push(tc({
    group: g('EP', 'Số tiền + preset'),
    id: 'CD_29', ref: 'UC-01 · amountPresets · Jordan#2', caseName: 'Chọn preset 500.000 đ — ô Số tiền nhận đúng 500000',
    priority: 'P2', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED,
    testData: 'preset=500000',
    steps: '1. Mở form\n2. Bấm preset 500.000 đ\n3. Đọc ô Số tiền',
    expectedResult: '3. Ô Số tiền = 500.000 đ.',
  }));
  S.push(tc({
    group: g('EP', 'Số tiền + preset'),
    id: 'CD_30', ref: 'UC-01 · amountPresets · Jordan#2', caseName: 'Chọn preset 1.000.000 đ — ô Số tiền nhận đúng 1000000',
    priority: 'P1', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED,
    testData: 'preset=1000000',
    steps: '1. Mở form\n2. Bấm preset 1.000.000 đ\n3. Đọc ô Số tiền',
    expectedResult: '3. Ô Số tiền = 1.000.000 đ.',
  }));
  S.push(tc({
    group: g('EP', 'Số tiền + preset'),
    id: 'CD_05', ref: 'UC-01 · minAmount', caseName: 'Nhập tay số tiền đúng min 10.000 đ — được chấp nhận ở bước số tiền',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED,
    testData: 'amount=10000',
    steps: '1. Mở form\n2. Xóa preset nếu có\n3. Nhập 10000 vào Số tiền\n4. Bấm Tiếp tục / sang bước sau (nếu UI tách bước)',
    expectedResult: '4. Không báo lỗi min amount; cho đi tiếp (các field khác điền tạm hợp lệ nếu UI bắt buộc cùng lúc).',
  }));
  S.push(tc({
    group: g('EP', 'Số tiền + preset'),
    id: 'CD_06', ref: 'UC-01 · amount', caseName: 'Nhập tay 25.000 đ (không nằm preset) — được chấp nhận',
    priority: 'P1', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED,
    testData: 'amount=25000',
    steps: '1. Mở form\n2. Nhập 25000\n3. Sang bước tiếp / validate',
    expectedResult: '3. Chấp nhận 25.000 đ; không ép phải chọn preset.',
  }));
  S.push(tc({
    group: g('EP', 'Số tiền + preset'),
    id: 'CD_07', ref: 'UC-01 · amount required', caseName: 'Để trống Số tiền — không tạo được QR',
    priority: 'P0', technique: 'EP', coverage: 'Negative',
    prerequisites: PRE_SEED,
    testData: 'amount=rỗng · các field khác điền hợp lệ nếu cần',
    steps: '1. Mở form\n2. Để trống Số tiền\n3. Bấm Xác nhận & tạo mã QR (hoặc Tiếp tục)',
    expectedResult: '3. Không tạo QR.\nCó báo lỗi / chặn trên ô số tiền — ghi đúng chuỗi UI `[PENDING Q2 nếu khác field bắt buộc kèm theo]`.',
  }));
  S.push(tc({
    group: g('EP', 'Số tiền + preset'),
    id: 'CD_08', ref: 'UC-01 · amount invalid · Jordan#1', caseName: 'Nhập chữ «abc» vào Số tiền — từ chối, không tạo QR',
    priority: 'P1', technique: 'EP', coverage: 'Negative',
    prerequisites: PRE_SEED,
    testData: 'amount=abc (một giá trị không hợp lệ duy nhất)',
    steps: '1. Mở form\n2. Nhập abc vào Số tiền\n3. Thử tiếp tục / tạo QR',
    expectedResult: '2–3. Không nhận chữ hoặc báo nhập số hợp lệ; không tạo QR.',
  }));
  S.push(tc({
    group: g('EP', 'Số tiền + preset'),
    id: 'CD_31', ref: 'UC-01 · amount invalid · Jordan#1', caseName: 'Nhập số âm «-1000» vào Số tiền — từ chối, không tạo QR',
    priority: 'P1', technique: 'EP', coverage: 'Negative',
    prerequisites: PRE_SEED,
    testData: 'amount=-1000 (một giá trị không hợp lệ duy nhất)',
    steps: '1. Mở form\n2. Nhập -1000 vào Số tiền\n3. Thử tiếp tục / tạo QR',
    expectedResult: '2–3. Từ chối số âm (không nhận hoặc báo lỗi); không tạo QR.',
  }));

  S.push(tc({
    group: g('BVA', 'amount min=10000'),
    id: 'CD_09', ref: 'UC-01 · BVA min-1', caseName: 'Số tiền 9.999 đ (min−1) — bị từ chối',
    priority: 'P0', technique: 'BVA', coverage: 'Boundary',
    prerequisites: PRE_SEED,
    testData: 'amount=9999 (minAmount−1)',
    steps: '1. Nhập 9999\n2. Thử tiếp tục / tạo QR',
    expectedResult: '2. Từ chối; không tạo QR. Thông báo liên quan mức tối thiểu — ghi đúng UI.',
  }));
  S.push(tc({
    group: g('BVA', 'amount min=10000'),
    id: 'CD_10', ref: 'UC-01 · BVA min', caseName: 'Số tiền đúng 10.000 đ (min) — hợp lệ',
    priority: 'P0', technique: 'BVA', coverage: 'Boundary',
    prerequisites: PRE_SEED,
    testData: 'amount=10000',
    steps: '1. Nhập 10000\n2. Điền field còn lại hợp lệ (QA-AUTOTEST)\n3. Tạo QR',
    expectedResult: '3. Tạo QR thành công (khi hasUnit=true) hoặc sang bước QR.',
  }));
  S.push(tc({
    group: g('BVA', 'amount min=10000'),
    id: 'CD_11', ref: 'UC-01 · BVA min+1', caseName: 'Số tiền 10.001 đ (min+1) — hợp lệ',
    priority: 'P1', technique: 'BVA', coverage: 'Boundary',
    prerequisites: PRE_SEED,
    testData: 'amount=10001',
    steps: '1. Nhập 10001\n2. Điền field hợp lệ QA-AUTOTEST\n3. Tạo QR',
    expectedResult: '3. Tạo QR / sang bước QR thành công.',
  }));

  S.push(tc({
    group: g('EP', 'Họ tên / địa chỉ / mục đích / lời nguyện'),
    id: 'CD_12', ref: 'UC-01 happy', caseName: 'Happy path công đức — đủ field + mục đích TamBao + tạo QR',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED + '\n- Mock auto-pay ~3s (D-05)\n' + PRE_NEW,
    testData: 'amount=50000 · name=QA-AUTOTEST Cong duc · place=Lang Son · purpose=TamBao · note=QA-AUTOTEST wave1',
    steps: `1. Mở ${UAT}/#dt-cong-duc\n2. Nhập Test Data\n3. Bấm Xác nhận & tạo mã QR\n4. Chụp QR / mã hóa đơn nếu có\n5. Chờ ≥5s (auto-pay)\n6. Mở mock Home/Transactions xác nhận có giao dịch\n7. Chép nguyên văn mọi nhãn trạng thái UI app vào evidence`,
    expectedResult: '3. Tạo được QR / hóa đơn.\n5–6. Mock ghi nhận thanh toán (notify/auto-pay).\n7. App cập nhật status/phiếu — `[PENDING Q-CONGDUC-13]` **chép nguyên văn UI khi chạy**, không bịa nhãn.',
  }));
  S.push(tc({
    group: g('EP', 'Họ tên / địa chỉ / mục đích / lời nguyện'),
    id: 'CD_13', ref: 'UC-01 · purposes (gộp A–E/B)', caseName: 'Mỗi mã mục đích (TuBo…LeHoi) tạo được QR với amount hợp lệ',
    priority: 'P2', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED + '\n' + PRE_NEW,
    testData: 'Lần lượt purpose: TuBo, HuongDang, CauAn, TuThien, LeHoi · amount=50000 · name=QA-AUTOTEST-{mã}',
    steps: '1. Với mỗi mã mục đích còn lại (không gồm TamBao đã CD_12):\n2. Điền amount=50000 + name QA-AUTOTEST-{mã}\n3. Chọn đúng purpose\n4. Tạo QR\n5. Ghi PASS/FAIL từng mã vào evidence',
    expectedResult: '4. Mỗi mã tạo QR thành công (hoặc Blocked nếu hasUnit=false).\nKhông FAIL cả case vì 1 mã — ghi rõ mã lỗi.',
  }));
  S.push(tc({
    group: g('EP', 'Họ tên / địa chỉ / mục đích / lời nguyện'),
    id: 'CD_32', ref: 'UC-01 · purpose default · Jordan#5', caseName: 'Mở form — quan sát giá trị mặc định của Mục đích (có/không chọn sẵn)',
    priority: 'P2', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED,
    testData: 'Không chọn purpose trước — chỉ mở form',
    steps: '1. Mở form công đức (làm mới trang)\n2. Quan sát droplist/control Mục đích trước khi chọn\n3. Ghi: trống / đã chọn sẵn mã nào',
    expectedResult: '3. Ghi đúng trạng thái mặc định UI.\nNếu không có default (phải chọn) → ghi «không default» và coi control = `–` cột Mặc định; không Failed.',
  }));
  S.push(tc({
    group: g('EP', 'Họ tên / địa chỉ / mục đích / lời nguyện'),
    id: 'CD_14', ref: 'UC-01 · Q2', caseName: 'Họ tên để trống — hệ xử lý theo rule bắt buộc (PENDING Q2)',
    priority: 'P0', technique: 'EP', coverage: 'Negative',
    prerequisites: PRE_SEED + '\n- Chưa chốt Q2 → expected theo quan sát, ghi PENDING',
    testData: 'name=rỗng · amount=50000 · purpose=TamBao',
    steps: '1. Để trống Họ tên\n2. Điền amount + purpose\n3. Thử tạo QR\n4. Chép thông báo UI',
    expectedResult: '3–4. `[PENDING Q2]` Nếu bắt buộc: không tạo QR + có thông báo. Nếu không bắt buộc: vẫn tạo được — ghi hành vi thật, không bịa.',
  }));
  S.push(tc({
    group: g('EP', 'Họ tên / địa chỉ / mục đích / lời nguyện'),
    id: 'CD_15', ref: 'UC-01 · note optional', caseName: 'Lời nguyện để trống — vẫn tạo được QR (label tùy chọn)',
    priority: 'P1', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED + '\n' + PRE_NEW,
    testData: 'note=rỗng · amount=50000 · name=QA-AUTOTEST · purpose=TamBao',
    steps: '1. Để trống Lời nguyện\n2. Điền các field còn lại hợp lệ\n3. Tạo QR',
    expectedResult: '3. Tạo QR thành công khi hasUnit=true.',
  }));
  S.push(tc({
    group: g('EP', 'Họ tên / địa chỉ / mục đích / lời nguyện'),
    id: 'CD_16', ref: 'UC-01 · place', caseName: 'Nhập Địa chỉ hợp lệ «Lạng Sơn» — lưu/đi kèm giao dịch',
    priority: 'P2', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE_SEED + '\n' + PRE_NEW,
    testData: 'place=Lạng Sơn · amount=50000 · name=QA-AUTOTEST',
    steps: '1. Nhập Địa chỉ Lạng Sơn\n2. Điền field bắt buộc khác\n3. Tạo QR\n4. Đối chiếu phiếu/status nếu có field địa chỉ',
    expectedResult: '3. Tạo QR OK.\n4. Địa chỉ hiển thị lại đúng nếu UI phiếu có — không thì ghi N/A quan sát.',
  }));
  S.push(tc({
    group: g('EP', 'Họ tên / địa chỉ / mục đích / lời nguyện'),
    id: 'CD_17', ref: 'UC-01 · XSS thăm dò', caseName: 'Họ tên chứa `<script>alert(1)</script>` — lưu/hiện text, không thực thi',
    priority: 'P1', technique: 'EP', coverage: 'Security',
    prerequisites: PRE_SEED + '\n' + PRE_NEW,
    testData: 'name=`<script>alert(1)</script>` · amount=50000 · purpose=TamBao',
    steps: '1. Dán payload vào Họ tên\n2. Tạo QR (nếu field cho phép)\n3. Xem lại UI / phiếu / bảng vàng (nếu hiện tên)',
    expectedResult: '2–3. Không chạy script/alert.\nChuỗi hiển thị dạng text đã mã hóa hoặc bị sanitize — ghi hành vi thật.',
  }));

  S.push(tc({
    group: g('DT', 'Ẩn danh × bảng vàng'),
    id: 'CD_18', ref: 'UC-01 · DT', caseName: 'anonymous=off · board=on — tên đủ điều kiện hiện bảng vàng theo UI',
    priority: 'P1', technique: 'DT', coverage: 'Decision',
    prerequisites: PRE_SEED + '\n' + PRE_NEW,
    testData: 'anonymous unchecked · board checked · name=QA-AUTOTEST Board',
    steps: '1. Bỏ Ẩn danh\n2. Bật Hiển thị tên trên bảng vàng\n3. Tạo QR và thanh toán (auto-pay)\n4. Xem bảng vàng public nếu có',
    expectedResult: '4. `[ASSUMPTION — theo label UI]` Tên có thể xuất hiện trên bảng vàng sau khi ghi nhận — đối chiếu UI; lệch thì ghi actual.',
  }));
  S.push(tc({
    group: g('DT', 'Ẩn danh × bảng vàng'),
    id: 'CD_19', ref: 'UC-01 · DT', caseName: 'anonymous=on · board=off — công đức ẩn danh, không bật bảng vàng',
    priority: 'P1', technique: 'DT', coverage: 'Decision',
    prerequisites: PRE_SEED + '\n' + PRE_NEW,
    testData: 'anonymous checked · board unchecked · name=QA-AUTOTEST Anon',
    steps: '1. Bật Ẩn danh\n2. Tắt bảng vàng\n3. Tạo QR + thanh toán\n4. Kiểm bảng vàng / phiếu không lộ tên thật trái rule UI',
    expectedResult: '4. Hành vi ẩn danh theo UI (tên ẩn hoặc nhãn Ẩn danh) — ghi đúng quan sát, không bịa.',
  }));
  S.push(tc({
    group: g('DT', 'Ẩn danh × bảng vàng'),
    id: 'CD_20', ref: 'UC-01 · Q3', caseName: 'anonymous=on · board=on cùng lúc — hành vi bảng vàng (PENDING Q3)',
    priority: 'P2', technique: 'DT', coverage: 'Decision',
    prerequisites: PRE_SEED + '\n- Q3 chưa chốt',
    testData: 'cả hai checkbox bật · name=QA-AUTOTEST Both',
    steps: '1. Bật cả Ẩn danh và Bảng vàng\n2. Tạo QR + thanh toán\n3. Quan sát bảng vàng / phiếu',
    expectedResult: '`[PENDING Q3]` Ghi hành vi thật (board bị bỏ qua / vẫn hiện / báo lỗi). Không khẳng định trước.',
  }));

  S.push(tc({
    group: g('ST', 'Luồng QR công đức'),
    id: 'CD_21', ref: 'UC-01 · ST tạo QR', caseName: 'Sau tạo QR — hiện mã QR và trạng thái chờ thanh toán',
    priority: 'P0', technique: 'ST', coverage: 'State transition',
    prerequisites: PRE_SEED + '\n- Tắt hoặc chưa kịp auto-pay để quan sát trạng thái chờ (hoặc quan sát ngay sau create)\n' + PRE_NEW,
    testData: 'amount=50000 · name=QA-AUTOTEST QR',
    steps: '1. Tạo QR thành công\n2. Chụp màn hình QR + text trạng thái\n3. Ghi URL/status id nếu UI có',
    expectedResult: '2. Có ảnh QR (hoặc mã CK).\nCó trạng thái chờ — chuỗi UI ghi evidence (`[PENDING Q-13]` tên chính thức).',
  }));
  S.push(tc({
    group: g('ST', 'Luồng QR công đức'),
    id: 'CD_22', ref: 'UC-01 · ST auto-pay', caseName: 'Auto-pay mock ~3s sau tạo QR — giao dịch công đức chuyển sang đã thanh toán / có phiếu',
    priority: 'P0', technique: 'ST', coverage: 'State transition',
    prerequisites: PRE_SEED + '\n- Mock Settings: tự động thanh toán khi tạo QR = ON (~3s)\n' + PRE_NEW,
    testData: 'amount=50000 · name=QA-AUTOTEST Autopay',
    steps: '1. Tạo QR trên app\n2. Chờ ≥5 giây\n3. Quan sát UI app (status/phiếu) — chép nguyên văn nhãn\n4. Đối chiếu mock Transactions (notify thành công nếu có)',
    expectedResult: '3. App không còn chỉ «chờ» — có dấu hiệu đã nhận tiền / phiếu. `[PENDING Q-13]` **chép nguyên văn UI khi chạy**.\n4. Mock có bản ghi thanh toán tương ứng.',
  }));
  S.push(tc({
    group: g('ST', 'Luồng QR công đức'),
    id: 'CD_23', ref: 'UC-01 · Q4 timeout 300s', caseName: 'Hết uiTimeoutSeconds=300 chưa thanh toán — UI xử lý (PENDING Q4)',
    priority: 'P2', technique: 'ST', coverage: 'State transition',
    prerequisites: PRE_SEED + '\n- Tắt auto-pay trên mock\n- Không Pay tay trong 300s (timebox có thể rút nếu Dev xác nhận hành vi sớm hơn — ghi ASSUMPTION)',
    testData: 'amount=50000 · không thanh toán',
    steps: '1. Tắt auto-pay mock\n2. Tạo QR\n3. Chờ theo timeout UI (hoặc Dev chỉ hành vi)\n4. Ghi UI cuối',
    expectedResult: '`[PENDING Q4]` Ghi hành vi hết hạn / vẫn chờ / cho tạo lại. Không Failed vì đoán.',
  }));
  S.push(tc({
    group: g('ST', 'Luồng QR công đức'),
    id: 'CD_24', ref: 'UC-01 · Pay tay', caseName: 'Tắt auto-pay — Pay thủ công trên mock theo hóa đơn → app cập nhật',
    priority: 'P1', technique: 'ST', coverage: 'State transition',
    prerequisites: PRE_SEED + '\n- Login mock `vtb_sim_admin`\n- Tắt auto-pay trước case; trả lại ON sau case\n' + PRE_NEW,
    testData: 'amount=50000 · name=QA-AUTOTEST ManualPay',
    steps: '1. Tắt auto-pay trên mock Settings\n2. Tạo QR trên app — ghi mã HĐ/custCode\n3. Trên mock dùng Pay theo hóa đơn\n4. Quay lại app xem status\n5. Bật lại auto-pay ON',
    expectedResult: '4. App nhận thanh toán tương tự auto-pay `[PENDING Q-13]`.\n5. Settings mock đã về mặc định đợt.',
  }));

  S.push(tc({
    group: g('EG', 'Đoán lỗi'),
    id: 'CD_25', ref: 'UC-01 · EG double submit', caseName: 'Double-click nút tạo QR — không sinh hai hóa đơn thanh toán',
    priority: 'P1', technique: 'EG', coverage: 'Error guessing',
    prerequisites: PRE_SEED + '\n' + PRE_NEW,
    testData: 'amount=50000 · name=QA-AUTOTEST Dbl',
    steps: '1. Điền form hợp lệ\n2. Double-click nhanh «Xác nhận & tạo mã QR»\n3. Đối chiếu số HĐ trên mock/app',
    expectedResult: '3. Chỉ một giao dịch/QR chính `[ASSUMPTION — error guessing]` — nếu tạo 2: Failed + evidence.',
  }));
  S.push(tc({
    group: g('EG', 'Đoán lỗi'),
    id: 'CD_26', ref: 'UC-01 · EG lỗi mạng', caseName: 'Create API lỗi / mất mạng lúc tạo QR — báo tiếng Việt, không treo UI',
    priority: 'P1', technique: 'EG', coverage: 'Error guessing',
    prerequisites: PRE_SEED + '\n- DevTools Offline hoặc block request create',
    testData: 'amount=50000 · name=QA-AUTOTEST Net',
    steps: '1. Bật Offline (DevTools) hoặc block POST create\n2. Bấm tạo QR\n3. Quan sát UI\n4. Tắt Offline',
    expectedResult: '3. Có thông báo lỗi tiếng Việt / không treo; không hiện stack trace.\nGhi đúng chuỗi UI.',
  }));
}

// ─── UC-02 Mua vé ─────────────────────────────────────────────
{
  const S = SHEETS['Mua-ve-QR'];
  const g = (tag, name) => `UC-02 Mua vé online QR › [${tag}] ${name}`;
  const PRE = PRE_BASE + `\n- URL ${UAT}/mua-ve`;

  S.push(tc({
    group: g('EP', 'Hiển thị loại vé'),
    id: 'MV_01', ref: 'UC-02 · ticketTypes', caseName: 'Trang mua vé hiện 2 loại: Người lớn 30.000 đ và Trẻ em 15.000 đ',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE,
    testData: 'Giá từ bv-config: 30000 / 15000',
    steps: `1. Mở ${UAT}/mua-ve\n2. Đọc danh sách loại vé và giá`,
    expectedResult: '2. Có «Vé tham quan · Người lớn» giá 30.000 đ và «Vé tham quan · Trẻ em» giá 15.000 đ.',
  }));
  S.push(tc({
    group: g('EP', 'Hiển thị loại vé'),
    id: 'MV_02', ref: 'UC-02 · meta', caseName: 'Mỗi loại vé hiện meta «Trong ngày» và «1 lượt»',
    priority: 'P2', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE,
    testData: 'validity=Trong ngày · uses=1 lượt',
    steps: '1. Mở /mua-ve\n2. Đọc dòng meta dưới tên loại vé',
    expectedResult: '2. Cả hai loại có «Trong ngày» và «1 lượt» (hoặc tương đương UI).',
  }));
  S.push(tc({
    group: g('EP', 'Hiển thị loại vé'),
    id: 'MV_03', ref: 'UC-02 · button disabled', caseName: 'Tổng 0 vé — nút «Thanh toán bằng QR» disabled',
    priority: 'P0', technique: 'EP', coverage: 'Negative',
    prerequisites: PRE,
    testData: 'qty NL=0 · TE=0',
    steps: '1. Mở /mua-ve (qty mặc định 0)\n2. Kiểm tra nút #bv-buy',
    expectedResult: '2. Nút «Thanh toán bằng QR» ở trạng thái disabled / không bấm được.',
  }));

  S.push(tc({
    group: g('EP', 'Số lượng / maxTickets=10'),
    id: 'MV_04', ref: 'UC-02 · EP qty', caseName: 'Chọn 1 vé Người lớn — tổng 30.000 đ và enable nút thanh toán',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE,
    testData: 'NL=1 · TE=0 · expected total=30000',
    steps: '1. Bấm + ở Người lớn một lần\n2. Đọc Tổng cộng và trạng thái nút',
    expectedResult: '2. Count=1 · tổng 30.000 đ · nút Thanh toán enable.',
  }));
  S.push(tc({
    group: g('EP', 'Số lượng / maxTickets=10'),
    id: 'MV_05', ref: 'UC-02 · EP qty', caseName: 'Chọn 1 vé Trẻ em — tổng 15.000 đ',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE,
    testData: 'NL=0 · TE=1 · total=15000',
    steps: '1. Reset về 0 nếu cần\n2. Bấm + Trẻ em một lần\n3. Đọc tổng',
    expectedResult: '3. Count=1 · tổng 15.000 đ · nút enable.',
  }));
  S.push(tc({
    group: g('EP', 'Số lượng / maxTickets=10'),
    id: 'MV_06', ref: 'UC-02 · EP mix', caseName: '1 Người lớn + 1 Trẻ em — tổng 45.000 đ · count 2',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE,
    testData: 'NL=1 · TE=1 · total=45000',
    steps: '1. Đặt NL=1 và TE=1\n2. Đọc count và tổng',
    expectedResult: '2. Count=2 · tổng 45.000 đ.',
  }));

  S.push(tc({
    group: g('BVA', 'maxTickets=10'),
    id: 'MV_07', ref: 'UC-02 · BVA max', caseName: 'Tổng đúng 10 vé — nút thanh toán vẫn enable',
    priority: 'P0', technique: 'BVA', coverage: 'Boundary',
    prerequisites: PRE,
    testData: 'Tổng qty=10 (vd NL=10 hoặc mix) · maxTickets=10',
    steps: '1. Tăng + đến tổng = 10\n2. Kiểm nút Thanh toán',
    expectedResult: '2. Count=10 · nút vẫn enable (disabled chỉ khi 0 hoặc >10 theo JS).',
  }));
  S.push(tc({
    group: g('BVA', 'maxTickets=10'),
    id: 'MV_08', ref: 'UC-02 · BVA max+1', caseName: 'Cố tăng vượt 10 vé — UI không cho qty tổng > 10',
    priority: 'P0', technique: 'BVA', coverage: 'Boundary',
    prerequisites: PRE,
    testData: 'Đang ở tổng=10 · bấm + thêm',
    steps: '1. Đặt tổng=10\n2. Bấm + thêm một lần\n3. Đọc count',
    expectedResult: '3. Count vẫn ≤10 (cap Math.min maxTickets).',
  }));
  S.push(tc({
    group: g('BVA', 'maxTickets=10'),
    id: 'MV_09', ref: 'UC-02 · BVA 0', caseName: 'Giảm − về 0 — nút thanh toán disabled lại',
    priority: 'P1', technique: 'BVA', coverage: 'Boundary',
    prerequisites: PRE,
    testData: 'Từ qty>0 về 0',
    steps: '1. Chọn ≥1 vé\n2. Bấm − về 0 cả hai loại\n3. Kiểm nút',
    expectedResult: '3. Count=0 · tổng 0 đ · nút disabled.',
  }));
  S.push(tc({
    group: g('CL', 'Ô qty readonly'),
    id: 'MV_10', ref: 'UC-02 · qty readonly · Jordan#3', caseName: 'Ô số lượng là readonly — không gõ tay được số',
    priority: 'P2', technique: 'CL', coverage: 'UI',
    prerequisites: PRE,
    testData: 'Thử gõ vào input qty',
    steps: '1. Click vào ô số giữa − và +\n2. Thử gõ phím số 5',
    expectedResult: '2. Không đổi giá trị bằng gõ phím (readonly); chỉ đổi qua −/+.',
  }));
  S.push(tc({
    group: g('BVA', 'maxTickets=10'),
    id: 'MV_11', ref: 'UC-02 · cap tổng', caseName: 'Giới hạn là tổng mọi loại = 10 — không phải max riêng từng loại',
    priority: 'P2', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE,
    testData: 'NL=6 · TE=4 · tổng=10',
    steps: '1. Đặt NL=6\n2. Đặt TE=4\n3. Thử + thêm TE hoặc NL',
    expectedResult: '2. Tổng=10 chấp nhận.\n3. Không tăng quá 10 tổng.',
  }));

  S.push(tc({
    group: g('ST', 'Tạo QR → poll → kết quả'),
    id: 'MV_12', ref: 'UC-02 · ST create', caseName: 'Happy tạo QR mua vé — hiện ảnh QR + số tiền + nội dung CK',
    priority: 'P0', technique: 'ST', coverage: 'State transition',
    prerequisites: PRE + '\n' + PRE_NEW,
    testData: 'NL=1 · tạo intent mới',
    steps: '1. Chọn 1 Người lớn\n2. Bấm Thanh toán bằng QR\n3. Quan sát #bv-pay-area',
    expectedResult: '3. Hiện QR (img base64), amountText, có thể có bankName và transferContent.\nStatus chờ: «Quét QR… Trang tự cập nhật…» (hoặc tương đương).',
  }));
  S.push(tc({
    group: g('ST', 'Tạo QR → poll → kết quả'),
    id: 'MV_13', ref: 'UC-02 · ST paid', caseName: 'Auto-pay mock ~3s — poll paid và redirect /mua-ve/ket-qua/{intentId}',
    priority: 'P0', technique: 'ST', coverage: 'State transition',
    prerequisites: PRE + '\n- Mock auto-pay ON\n' + PRE_NEW,
    testData: 'NL=1',
    steps: '1. Tạo QR (như MV_12)\n2. Chờ ≥5s (poll 3s)\n3. Quan sát URL và trang — chép nguyên văn mọi nhãn trạng thái trước/sau redirect',
    expectedResult: '3. Redirect tới `/denkycung/mua-ve/ket-qua/{intentId}`.\nTrang kết quả load được. `[PENDING Q-13]` nhãn trung gian: **chép nguyên văn UI**.',
  }));
  S.push(tc({
    group: g('ST', 'Tạo QR → poll → kết quả'),
    id: 'MV_14', ref: 'UC-02 · ST kết quả', caseName: 'Trang kết quả sau thanh toán — hiện vé điện tử / QR vé',
    priority: 'P0', technique: 'ST', coverage: 'State transition',
    prerequisites: PRE + '\n- Hoàn tất MV_13 hoặc tạo giao dịch paid mới\n' + PRE_NEW,
    testData: 'intent đã paid',
    steps: '1. Ở trang ket-qua/{id}\n2. Chụp toàn trang\n3. Chép nguyên văn mọi nhãn / field thấy được (mã vé, QR vé, số lượng…)',
    expectedResult: '2–3. Có bằng chứng vé điện tử / QR vé theo UI.\n`[PENDING Q-13]` — **chép nguyên văn UI khi chạy**, không bịa tên field.',
  }));
  S.push(tc({
    group: g('ST', 'Tạo QR → poll → kết quả'),
    id: 'MV_15', ref: 'UC-02 · Pay tay', caseName: 'Tắt auto-pay — Pay tay trên mock → vẫn chuyển paid / ket-qua',
    priority: 'P1', technique: 'ST', coverage: 'State transition',
    prerequisites: PRE + '\n- vtb_sim_admin · tắt auto-pay; trả ON sau case\n' + PRE_NEW,
    testData: 'NL=1',
    steps: '1. Tắt auto-pay\n2. Tạo QR mua vé — ghi transferContent/HĐ\n3. Pay tay trên mock\n4. Chờ poll\n5. Bật lại auto-pay',
    expectedResult: '4. App vào ket-qua hoặc status paid.\n5. Mock về mặc định.',
  }));
  S.push(tc({
    group: g('ST', 'Tạo QR → poll → kết quả'),
    id: 'MV_16', ref: 'UC-02 · chưa trả', caseName: 'Không thanh toán — status chờ, không redirect ket-qua',
    priority: 'P1', technique: 'ST', coverage: 'Negative',
    prerequisites: PRE + '\n- Tắt auto-pay · không Pay tay',
    testData: 'NL=1 · chờ ~15s',
    steps: '1. Tắt auto-pay\n2. Tạo QR\n3. Chờ ~15 giây\n4. Kiểm URL vẫn trang mua vé / chưa ket-qua',
    expectedResult: '4. Vẫn trạng thái chờ; không redirect ket-qua.\n5. Nhớ bật lại auto-pay sau case.',
  }));

  S.push(tc({
    group: g('EG', 'Lỗi create'),
    id: 'MV_17', ref: 'UC-02 · EG lỗi API', caseName: 'Create trả lỗi — hiện bv-status--err với message từ server hoặc «Không tạo được QR.»',
    priority: 'P1', technique: 'EG', coverage: 'Error guessing',
    prerequisites: PRE + '\n- Block/mock POST /mua-ve/create trả 4xx+JSON error (DevTools)',
    testData: 'NL=1 · simulate error',
    steps: '1. Chặn/sửa response create lỗi\n2. Bấm Thanh toán\n3. Đọc #bv-pay-area',
    expectedResult: '3. Có vùng lỗi (bv-status--err); message từ `data.error` hoặc «Không tạo được QR.»',
  }));
  S.push(tc({
    group: g('EG', 'Lỗi create'),
    id: 'MV_18', ref: 'UC-02 · EG double', caseName: 'Double-click Thanh toán bằng QR — chỉ một intent thanh toán',
    priority: 'P1', technique: 'EG', coverage: 'Error guessing',
    prerequisites: PRE + '\n' + PRE_NEW,
    testData: 'NL=1',
    steps: '1. Chọn 1 vé\n2. Double-click nút Thanh toán\n3. Đối chiếu số QR/intent trên mock hoặc network',
    expectedResult: '3. Một intent chính `[ASSUMPTION — error guessing]`; nếu 2 HĐ cùng lúc → Failed.',
  }));
  S.push(tc({
    group: g('EG', 'Lỗi create'),
    id: 'MV_19', ref: 'UC-02 · EG offline', caseName: 'Mất mạng lúc bấm Thanh toán — hiện «Lỗi kết nối…»',
    priority: 'P2', technique: 'EG', coverage: 'Error guessing',
    prerequisites: PRE,
    testData: 'NL=1 · DevTools Offline',
    steps: '1. Chọn vé\n2. Bật Offline\n3. Bấm Thanh toán\n4. Đọc pay-area',
    expectedResult: '4. Message chứa «Lỗi kết nối» (theo code UI); không treo.',
  }));
}

// ─── UC-03 Mock ───────────────────────────────────────────────
{
  const S = SHEETS['Mock-VTB'];
  const g = (tag, name) => `UC-03 Mock VietinBank › [${tag}] ${name}`;
  const PRE = `- URL ${MOCK}\n- Alias vtb_sim_admin (account.md)\n` + PRE_BASE;
  const PRE_MOCK_ERR =
    PRE +
    '\n- **Jordan#6:** Trước batch MK_08–12, probe Settings một lần: control nào không có trên UI → case đó Not test (không Failed). Có control mới chạy.\n- Sau mỗi case: trả Settings về auto-pay ON ~3s';

  S.push(tc({
    group: g('EP', 'Login / Home'),
    id: 'MK_01', ref: 'UC-03 · login', caseName: 'Đăng nhập mock thành công với vtb_sim_admin',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE,
    testData: 'alias vtb_sim_admin',
    steps: `1. Mở ${MOCK}Account/Login\n2. Nhập Username/Password theo account.md\n3. Đăng nhập`,
    expectedResult: '3. Vào được Home/dashboard simulator (không kẹt login).',
  }));
  S.push(tc({
    group: g('EP', 'Login / Home'),
    id: 'MK_02', ref: 'UC-03 · login sai', caseName: 'Đăng nhập mock thất bại khi mật khẩu sai',
    priority: 'P1', technique: 'EP', coverage: 'Negative',
    prerequisites: PRE,
    testData: 'password sai cố ý',
    steps: '1. Mở Login\n2. Nhập user đúng + password sai\n3. Đăng nhập',
    expectedResult: '3. Không vào Home; có báo lỗi — ghi chuỗi UI.',
  }));
  S.push(tc({
    group: g('EP', 'Login / Home'),
    id: 'MK_03', ref: 'UC-03 · log QR', caseName: 'Sau khi app tạo QR — Home mock có yêu cầu tạo QR gần đây',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE + '\n- Vừa tạo 1 QR từ /mua-ve hoặc công đức (hasUnit=true)\n' + PRE_NEW,
    testData: '1 QR mới từ UAT',
    steps: '1. Tạo QR trên app\n2. Mở mock Home\n3. Tìm log yêu cầu tạo QR',
    expectedResult: '3. Có dòng/log tương ứng giao dịch vừa tạo (số tiền / mã định danh nếu UI hiện).',
  }));

  S.push(tc({
    group: g('ST', 'Auto-pay / Pay tay'),
    id: 'MK_04', ref: 'D-05', caseName: 'Settings mặc định đợt: tự động thanh toán khi tạo QR ~3s đang BẬT',
    priority: 'P0', technique: 'ST', coverage: 'Positive',
    prerequisites: PRE + '\n- Login mock OK',
    testData: 'Đọc Settings',
    steps: '1. Vào Settings\n2. Đọc cấu hình auto-pay / thời gian',
    expectedResult: '2. Auto-pay đang ON và ~3 giây (hoặc ghi đúng giá trị UI nếu lệch — báo Dev).',
  }));
  S.push(tc({
    group: g('ST', 'Auto-pay / Pay tay'),
    id: 'MK_05', ref: 'D-05', caseName: 'Tắt auto-pay — QR mới không tự paid trong ~10s',
    priority: 'P0', technique: 'ST', coverage: 'Negative',
    prerequisites: PRE,
    testData: 'auto-pay OFF · tạo QR mua vé',
    steps: '1. Tắt auto-pay\n2. Tạo QR trên /mua-ve\n3. Chờ ~10s trên app\n4. Xác nhận chưa paid',
    expectedResult: '4. App vẫn chờ; chưa redirect ket-qua.',
  }));
  S.push(tc({
    group: g('ST', 'Auto-pay / Pay tay'),
    id: 'MK_06', ref: 'UC-03 · Pay', caseName: 'Pay thủ công theo hóa đơn — notify thành công trên Transactions',
    priority: 'P0', technique: 'ST', coverage: 'Positive',
    prerequisites: PRE + '\n- Có HĐ/QR chưa paid (từ MK_05)\n' + PRE_NEW,
    testData: 'Pay theo đúng hóa đơn vừa tạo',
    steps: '1. Mở Pay trên mock\n2. Thanh toán đúng HĐ\n3. Xem Transactions\n4. Xem lại app',
    expectedResult: '3. Có giao dịch / notify thành công (vd «00 Thanh cong» nếu UI hiện).\n4. App cập nhật paid.',
  }));
  S.push(tc({
    group: g('ST', 'Auto-pay / Pay tay'),
    id: 'MK_07', ref: 'README §7 cleanup', caseName: 'Sau case đổi Settings — trả auto-pay về ON ~3s trước khi kết thúc',
    priority: 'P0', technique: 'ST', coverage: 'Positive',
    prerequisites: PRE + '\n- Vừa chạy case tắt auto-pay hoặc đổi kịch bản',
    testData: 'Settings → ON ~3s',
    steps: '1. Mở Settings\n2. Bật lại auto-pay ~3s\n3. Xác nhận lưu',
    expectedResult: '3. Mặc định đợt test đã khôi phục (D-05).',
  }));

  S.push(tc({
    group: g('EG', 'Kịch bản lỗi Settings'),
    id: 'MK_08', ref: 'README §4.1 · Jordan#6', caseName: 'Kịch bản không gửi notify — app không nhận paid tức thì',
    priority: 'P2', technique: 'EG', coverage: 'Negative',
    prerequisites: PRE_MOCK_ERR + '\n- Control «không gửi notify» — không có → Not test',
    testData: '1 QR mới + kịch bản không notify',
    steps: '1. Probe Settings: có control không notify?\n2. Không có → ghi Not test và dừng\n3. Có → bật kịch bản, tạo QR app, quan sát app + mock\n4. Trả Settings mặc định',
    expectedResult: '2. Not test nếu thiếu control.\n3. Không paid tức thì qua notify.\n4. Settings đã cleanup.',
  }));
  S.push(tc({
    group: g('EG', 'Kịch bản lỗi Settings'),
    id: 'MK_09', ref: 'README §4.1 · Jordan#6', caseName: 'Notify chữ ký sai — Penny/app không chấp nhận thanh toán hợp lệ',
    priority: 'P2', technique: 'EG', coverage: 'Negative',
    prerequisites: PRE_MOCK_ERR + '\n- Control chữ ký sai — không có → Not test',
    testData: 'kịch bản chữ ký sai',
    steps: '1. Probe Settings: có control chữ ký sai?\n2. Không có → Not test\n3. Có → bật → tạo QR / để mock gửi → quan sát\n4. Cleanup Settings',
    expectedResult: '2. Not test nếu thiếu control.\n3. Không ghi nhận thành công như happy path — ghi UI/mock thật.',
  }));
  S.push(tc({
    group: g('EG', 'Kịch bản lỗi Settings'),
    id: 'MK_10', ref: 'README §4.1 · Jordan#6', caseName: 'Chênh lệch số tiền so với hóa đơn — không khớp happy path',
    priority: 'P2', technique: 'EG', coverage: 'Negative',
    prerequisites: PRE_MOCK_ERR,
    testData: 'Pay/simulate lệch số tiền',
    steps: '1. Probe cách tạo lệch tiền trên Settings/Pay — không có → Not test\n2. Tạo QR amount biết trước\n3. Thanh toán/simulate lệch tiền\n4. Quan sát app/mock\n5. Cleanup',
    expectedResult: '1. Not test nếu không làm được lệch tiền có kiểm soát.\n4. Không coi là thanh toán đúng HĐ — ghi Unmatched/từ chối theo UI.',
  }));
  S.push(tc({
    group: g('EG', 'Kịch bản lỗi Settings'),
    id: 'MK_11', ref: 'README §4.1 · Jordan#6', caseName: 'Trùng transId khác nội dung — hệ xử lý theo mock (không crash)',
    priority: 'P2', technique: 'EG', coverage: 'Negative',
    prerequisites: PRE_MOCK_ERR + '\n- Cách phát transId trùng — không có → Not test',
    testData: 'transId trùng · nội dung khác',
    steps: '1. Probe Settings/Dev: có cách trùng transId?\n2. Không có → Not test\n3. Có → phát trùng → quan sát mock + app\n4. Cleanup',
    expectedResult: '2. Not test nếu thiếu control.\n3. Không 500/treo không kiểm soát; hành vi ghi evidence.',
  }));
  S.push(tc({
    group: g('EG', 'Kịch bản lỗi Settings'),
    id: 'MK_12', ref: 'README §4.1 · Jordan#6', caseName: 'HTTP 500 / timeout phía notify — nếu có control Settings',
    priority: 'P2', technique: 'EG', coverage: 'Negative',
    prerequisites: PRE_MOCK_ERR + '\n- Không thấy control → Not test (không Failed)',
    testData: 'kịch bản 500/timeout nếu có',
    steps: '1. Tìm control 500/timeout trên Settings\n2. Nếu không có: Not test và dừng\n3. Nếu có: bật → tạo QR → quan sát → cleanup',
    expectedResult: '2. Not test nếu thiếu control.\n3. App/mock xử lý lỗi rõ ràng; Settings cleanup.',
  }));

  S.push(tc({
    group: g('EP', 'Balance CK trực tiếp'),
    id: 'MK_13', ref: 'UC-03 · Q-14', caseName: 'Balance — gửi biến động đúng STK map → DirectTransfer (PENDING Q-14)',
    priority: 'P1', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE + '\n- Đã có STK/VAC map từ Dev (Q-14); chưa có → Blocked',
    testData: 'STK=[PENDING Q-14] · số tiền >0 · có/không custCode theo Dev',
    steps: '1. Mở Balance\n2. Nhập STK nhận + số tiền theo Dev\n3. Gửi\n4. Xem kết quả DirectTransfer / app',
    expectedResult: '`[PENDING Q-14]` Khi có STK: DirectTransfer thành công theo UI mock. Chưa có STK → Blocked.',
  }));
  S.push(tc({
    group: g('EP', 'Balance CK trực tiếp'),
    id: 'MK_14', ref: 'UC-03 · Q-14', caseName: 'Balance — STK/số tiền không khớp hóa đơn → Unmatched',
    priority: 'P1', technique: 'EP', coverage: 'Negative',
    prerequisites: PRE + '\n- Q-14 có STK hợp lệ để cố ý lệch',
    testData: 'STK sai hoặc không gắn HĐ',
    steps: '1. Gửi Balance với STK/tiền không khớp\n2. Đọc trạng thái mock',
    expectedResult: '2. Unmatched / chờ khớp thủ công — ghi đúng nhãn UI.',
  }));
  S.push(tc({
    group: g('EP', 'Balance CK trực tiếp'),
    id: 'MK_15', ref: 'K-01 · Q-14', caseName: 'Không bịa STK — case Balance BLOCKED đến khi Q-14 có số',
    priority: 'P1', technique: 'EP', coverage: 'Negative',
    prerequisites: PRE + '\n- Q-14 chưa trả lời',
    testData: 'không dùng STK đoán',
    steps: '1. Xác nhận Q-14 chưa có STK trong account.md / Dev\n2. Ghi Blocked cho nhánh Balance phụ thuộc STK',
    expectedResult: '2. Case này và MK_13 (khi thiếu STK) = Blocked. Không chạy với số bịa.',
  }));
}

// ─── UC-04 Admin ──────────────────────────────────────────────
{
  const S = SHEETS['Admin-smoke'];
  const g = (tag, name) => `UC-04 Admin smoke › [${tag}] ${name}`;
  const PRE = PRE_BASE + `\n- URL ${UAT}/Admin\n- Alias host_admin`;

  S.push(tc({
    group: g('EP', 'Login / menu'),
    id: 'AD_01', ref: 'UC-04', caseName: 'Đăng nhập Admin đền thành công với host_admin',
    priority: 'P0', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE,
    testData: 'alias host_admin',
    steps: `1. Mở ${UAT}/Admin\n2. Đăng nhập theo account.md\n3. Quan sát trang sau login`,
    expectedResult: '3. Vào được khu Admin (menu/dashboard), không kẹt login.',
  }));
  S.push(tc({
    group: g('EP', 'Login / menu'),
    id: 'AD_02', ref: 'UC-04 · CÔNG ĐỨC', caseName: 'Menu CÔNG ĐỨC mở được (Dashboard/danh sách)',
    priority: 'P1', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE + '\n- Đã login AD_01',
    testData: 'menu CÔNG ĐỨC',
    steps: '1. Tìm menu CÔNG ĐỨC\n2. Mở mục Dashboard hoặc tương đương\n3. Chụp URL + tiêu đề',
    expectedResult: '2–3. Trang admin công đức load (vd path chứa Merit/CongDuc) — không 404/500.',
  }));
  S.push(tc({
    group: g('EP', 'Login / menu'),
    id: 'AD_03', ref: 'UC-04 · BÁN VÉ', caseName: 'Menu BÁN VÉ mở được',
    priority: 'P1', technique: 'EP', coverage: 'Positive',
    prerequisites: PRE + '\n- Đã login',
    testData: 'menu BÁN VÉ',
    steps: '1. Mở menu BÁN VÉ\n2. Chụp trang',
    expectedResult: '2. Trang admin bán vé load (path chứa Merit/BanVe hoặc tương đương).',
  }));
  S.push(tc({
    group: g('EG', 'Login sai'),
    id: 'AD_04', ref: 'UC-04', caseName: 'Đăng nhập Admin thất bại khi mật khẩu sai',
    priority: 'P2', technique: 'EG', coverage: 'Negative',
    prerequisites: PRE,
    testData: 'password sai',
    steps: '1. Mở /Admin\n2. User đúng + password sai\n3. Đăng nhập',
    expectedResult: '3. Không vào Admin; có thông báo — ghi chuỗi UI.',
  }));
}

// ─── Build workbook ───────────────────────────────────────────
function rowsForSheet(list) {
  const rows = [];
  let lastGroup = null;
  for (const c of list) {
    if (c.group !== lastGroup) {
      rows.push({ __group: c.group });
      lastGroup = c.group;
    }
    rows.push(c);
  }
  return rows;
}

function sheetFromCases(list) {
  const aoa = [HEADERS];
  for (const r of rowsForSheet(list)) {
    if (r.__group) {
      aoa.push([r.__group, '', '', '', '', '', '', '', '', '', '', '']);
      continue;
    }
    aoa.push([
      r.id, r.ref, r.caseName, r.priority, r.prerequisites, r.testData,
      r.steps, r.expectedResult, r.technique, r.coverage, '', '',
    ]);
  }
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = WIDTHS.map((wch) => ({ wch }));
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };
  return ws;
}

const MAX_ROW = 2000;
const overviewAoa = [
  ['Tổng quan test CongDuc — Wave 1 Thanh toán QR (UAT + mock) · 2026-12-01'],
  [],
  ['Chức năng (tên sheet)', 'Số case', 'Passed', 'Failed', 'Blocked', 'Chưa chạy', 'Tỉ lệ Passed', 'Lần chạy cuối'],
];
let overviewRowNum = 4;
for (const name of Object.keys(SHEETS)) {
  const q = `'${name}'`;
  const r = overviewRowNum;
  overviewAoa.push([
    name,
    { t: 'n', v: 0, f: `COUNTIF(${q}!A2:A${MAX_ROW},"*_*")` },
    { t: 'n', v: 0, f: `COUNTIF(${q}!K2:K${MAX_ROW},"Passed")` },
    { t: 'n', v: 0, f: `COUNTIF(${q}!K2:K${MAX_ROW},"Failed")` },
    { t: 'n', v: 0, f: `COUNTIF(${q}!K2:K${MAX_ROW},"Blocked")` },
    { t: 'n', v: 0, f: `B${r}-C${r}-D${r}-E${r}` },
    { t: 'n', v: 0, f: `IF(B${r}=0,0,C${r}/B${r})` },
    '',
  ]);
  overviewRowNum += 1;
}
overviewAoa.push([]);
overviewAoa.push(['Env gen/run: https://congduclangson.ddns.net/ + mock vietinbank-simulator (D-14). CCU: congduc-qc.qchub.vn — ngoài workbook này.']);
overviewAoa.push(['Blueprint: testcases/thanh-toan-qr/blueprint_QR-wave1_20261201.md · Spec: Docs/inventory-qr-wave1.md']);

const wsOverview = XLSX.utils.aoa_to_sheet(overviewAoa);
wsOverview['!cols'] = [22, 10, 10, 10, 10, 12, 12, 18].map((wch) => ({ wch }));

const REPORT_HEADERS = ['Thời điểm chạy', 'Môi trường (URL)', 'Tài khoản (alias)', 'Chức năng (tên sheet)', 'ID case', 'Trạng thái', 'Mã bug / Link Azure', 'Ghi chú'];
const EXTRA_HEADERS = ['Ngày thêm', 'Người thêm', 'Nguồn', ...HEADERS];
const BUG_HEADERS = [
  'Mã bug', 'Ngày phát hiện', 'Người phát hiện', 'Cách phát hiện', 'Màn hình / chức năng',
  'Môi trường (URL)', 'Tóm tắt', 'Bước tái hiện', 'Thực tế', 'Mong đợi',
  'Bằng chứng (link ảnh/video)', 'Mức độ (QA chọn)', 'QA xác nhận', 'Mã ADO',
  'Link Azure', 'Trạng thái', 'Ghi chú',
];

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, wsOverview, 'Tổng quan');
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([REPORT_HEADERS]), 'Report');
for (const [name, list] of Object.entries(SHEETS)) {
  XLSX.utils.book_append_sheet(wb, sheetFromCases(list), name);
}
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([EXTRA_HEADERS]), 'Case bổ sung');
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([BUG_HEADERS]), 'Bug tự phát hiện');
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.aoa_to_sheet([
    ['Hướng dẫn'],
    [],
    ['Gen', 'Wave 1 QR · QA duyệt blueprint ok 2026-12-01 (+ đề xuất A–E)'],
    ['Chạy case', 'Ghi Passed/Failed/Blocked/Not test cột K. Cột L chỉ khi Failed/Blocked.'],
    ['Credential', 'Chỉ alias account.md'],
    ['Cleanup', 'QA-AUTOTEST* · trả mock auto-pay ~3s'],
  ]),
  'Hướng dẫn',
);

XLSX.writeFile(wb, OUT_XLSX);

const all = [];
for (const [sheet, list] of Object.entries(SHEETS)) {
  for (const c of list) all.push({ sheet, ...c });
}
fs.writeFileSync(OUT_DRAFT, JSON.stringify({ generatedAt: new Date().toISOString(), count: all.length, cases: all }, null, 2), 'utf8');

let md = `# Test cases QR Wave 1 — CongDuc\n\nSinh: 2026-12-01 · ${all.length} TC · workbook \`testcase_CongDuc.xlsx\`\n\n`;
for (const [sheet, list] of Object.entries(SHEETS)) {
  md += `\n## Sheet \`${sheet}\` (${list.length})\n\n`;
  let lg = '';
  for (const c of list) {
    if (c.group !== lg) {
      md += `\n### ${c.group}\n\n`;
      lg = c.group;
    }
    md += `- **${c.id}** · ${c.priority} · [${c.technique}] · ${c.caseName}\n`;
  }
}
fs.writeFileSync(OUT_MD, md, 'utf8');

console.log(JSON.stringify({
  xlsx: OUT_XLSX,
  draft: OUT_DRAFT,
  md: OUT_MD,
  counts: Object.fromEntries(Object.entries(SHEETS).map(([k, v]) => [k, v.length])),
  total: all.length,
}, null, 2));
