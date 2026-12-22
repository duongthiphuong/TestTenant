/**
 * Sinh TC FLOW26 theo blueprint đã duyệt 2026-12-16 (D-39).
 * Không tự xuất vào testcase_MTTQ.xlsx — chờ Phase 6 QA chọn sửa.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';

const here = path.dirname(fileURLToPath(import.meta.url));
const NDJSON = path.join(here, '.draft_FLOW26.jsonl');
const XLSX = path.join(here, 'testcase_FLOW26_20261216.DRAFT.xlsx');
const SUMMARY = path.join(here, 'tom-tat-FLOW26_20261216.json');

const DATA =
  'Tạo mới trong case, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn. ★ Sau case: xóa mềm HS + verify remain=0 (tick đã xóa/thu hồi nếu UI có).';

const PRE_COMMON = [
  '- UAT https://ubmattran-caobang.ddns.net (fingerprint URL trước khi chạy — E-02)',
  '- Tài khoản alias QA-AT-* / QA-AUTOTEST-* theo vai trong Test Data (mk chỉ trong account.md)',
  '- Tạo hồ sơ mới trong case, tiền tố QA-AUTOTEST — cấm dùng HS có sẵn (R-38)',
  '- ★ Cleanup + verify sau case kể cả PASS/FAIL/BLOCKED (D-01/D-02)',
].join('\n');

const rows = [];
let group = '';

function setGroup(name) {
  group = name;
}

function add(c) {
  rows.push({
    group,
    id: c.id,
    ref: c.ref,
    caseName: c.caseName,
    priority: c.priority,
    prerequisites: c.prerequisites || PRE_COMMON,
    testData: c.testData || DATA,
    steps: c.steps,
    expectedResult: c.expectedResult,
    technique: c.technique,
    coverage: c.coverage,
    resultDev: '',
    actualResult: '',
  });
}

function id(n) {
  return `FLOW26_${String(n).padStart(2, '0')}`;
}

function stepsCreateXa(more) {
  return [
    '1. Đăng nhập tài khoản có quyền CreateManual (alias MTTQ xã hoặc admin theo Test Data).',
    '2. Mở /admin/Petitions/CreateManual; tạo HS mới cấp Xã, nội dung/tiền tố QA-AUTOTEST + mã case.',
    '3. Lưu và ghi mã hồ sơ KN-… / id.',
    `4. ${HOLD_ADMIN}`,
    ...more,
    '★ Xóa mềm HS vừa tạo; mở lại / tìm với cờ đã xóa — remain=0.',
  ].join('\n');
}

function stepsCreateTinh(more) {
  return [
    '1. Đăng nhập tài khoản có quyền CreateManual (alias theo Test Data).',
    '2. Mở /admin/Petitions/CreateManual; tạo HS mới cấp Tỉnh, nội dung/tiền tố QA-AUTOTEST + mã case.',
    '3. Lưu và ghi mã hồ sơ KN-… / id.',
    `4. ${HOLD_ADMIN}`,
    ...more,
    '★ Xóa mềm HS vừa tạo; verify remain=0.',
  ].join('\n');
}

const PENDING185 =
  '⚠ Không Pass phần phụ thuộc Q-MTTQ-185 (chuỗi tuần tự vs phân loại/giải quyết ngay) nếu UAT lệch giả định tuần tự D-39 — ghi BLOCKED SPEC + quan sát.';
const PENDING186 =
  '⚠ Không Pass phần gắn MTTQ_TINH đến khi Q-MTTQ-186 chốt — thiếu role/bước → BLOCKED DATA.';
const PENDING187 =
  '⚠ Không Pass phần Hủy đến khi Q-MTTQ-187 chốt bước gắn nút — không thấy nút đúng bước → BLOCKED SPEC.';
const PENDING188 =
  '⚠ Q-MTTQ-188: QT_XA discover khớp D-39 (B2 MTTQ xã→B3 HĐND→B4 UBND). QT_TINH draft vẫn B1 Ban→B2 MTTQ tỉnh — lệch D-39 tỉnh. Holder/bước thực tế lệch D-39 hoặc lệch discover → BLOCKED ENV/SPEC, không Failed.';
const PENDING189 =
  '⚠ Ban dân chủ = BAN_DAN_CHU_TINH + OU tỉnh (Q-MTTQ-189). Sai OU → BLOCKED DATA.';
const PRE_TINH = `${PRE_COMMON}\n- ${PENDING188}\n- Trước khi chấm UC tỉnh: đối chiếu đơn vị đang giữ HS mới với D-39; lệch cấu hình hiện tại → BLOCKED (không Failed).`;
const HOLD_ADMIN =
  'Đăng nhập admin → chi tiết HS → ghi rõ trường «Đơn vị đang giữ» + tên bước; thu artifact (ảnh/DOM) trước khi kết luận holder.';

// —— UC-01 ——
setGroup('UC-01 Happy path cấp xã › [ST] Chuyển bước hợp lệ');
add({
  id: id(1),
  ref: 'D-39 · UC-01',
  caseName: 'Cấp xã: tạo HS mới → đơn vị đang giữ là MTTQ xã',
  priority: 'P0',
  technique: 'ST',
  coverage: 'Happy path',
  testData: `${DATA}\nCấp xử lý: Xã. Alias tạo: MTTQ_XA hoặc admin.`,
  steps: stepsCreateXa([]),
  expectedResult: [
    '- HS tạo thành công, có mã KN-…',
    '- Artifact admin ghi «Đơn vị đang giữ» thuộc MTTQ xã (Ủy ban MTTQ xã/phường theo địa bàn) — D-39',
    `- ${PENDING188}`,
    '- Không rơi vào Ban dân chủ làm cổng đầu (lệch baseline 03/10)',
  ].join('\n'),
});
add({
  id: id(2),
  ref: 'D-39 · UC-01',
  caseName: 'Cấp xã: MTTQ xã chuyển hồ sơ sang HĐND xã',
  priority: 'P0',
  technique: 'ST',
  coverage: 'State transition',
  testData: `${DATA}\nAlias chuyển: MTTQ_XA_PHUONG đúng đơn vị đang giữ.`,
  steps: stepsCreateXa([
    '5. Đăng nhập alias MTTQ xã đúng đơn vị đang giữ.',
    '6. Mở HS; bấm nút chuyển tới HĐND xã (nhãn theo UI đo được); xác nhận modal nếu có.',
    '7. Ghi lại đơn vị đang giữ và trạng thái/bước sau chuyển.',
  ]),
  expectedResult: [
    '- Sau xác nhận: đơn vị đang giữ = HĐND xã cùng địa bàn',
    '- MTTQ xã không còn nút xử lý chuyển tiếp trên HS này (R-02a)',
    `- ${PENDING188}`,
  ].join('\n'),
});
add({
  id: id(3),
  ref: 'D-39 · UC-01',
  caseName: 'Cấp xã: HĐND xã chuyển hồ sơ sang UBND xã',
  priority: 'P0',
  technique: 'ST',
  coverage: 'State transition',
  testData: `${DATA}\nĐẩy HS tới bước HĐND xã trước khi đo (trong cùng case).`,
  steps: stepsCreateXa([
    '5. Đẩy HS: MTTQ xã → HĐND xã (như FLOW26_02).',
    '6. Đăng nhập alias HĐND_XA đúng đơn vị đang giữ.',
    '7. Chuyển tới UBND xã; xác nhận modal nếu có.',
    '8. Ghi đơn vị đang giữ sau chuyển.',
  ]),
  expectedResult: [
    '- Đơn vị đang giữ = UBND xã cùng địa bàn',
    `- ${PENDING188}`,
  ].join('\n'),
});
add({
  id: id(4),
  ref: 'D-39 · UC-01',
  caseName: 'Cấp xã: UBND xã giải quyết / công khai kết quả theo nút đo được',
  priority: 'P0',
  technique: 'ST',
  coverage: 'Happy path',
  testData: `${DATA}\nĐẩy HS tới UBND xã trong case. Nếu D-35 áp dụng: công khai hồ sơ trước công khai kết quả.`,
  steps: stepsCreateXa([
    '5. Đẩy HS đủ MTTQ xã → HĐND → UBND xã.',
    '6. Đăng nhập alias UBND_XA đang giữ.',
    '7. Nhập kết quả giải quyết theo UI.',
    '8. Công khai hồ sơ trước (D-35); sau đó mới công khai kết quả nếu UI tách hai bước; ghi tên từng nút.',
    '9. Kiểm tra khối kết quả và lịch sử.',
  ]),
  expectedResult: [
    '- UBND xã hoàn tất nhánh xử lý theo nút có trên UI',
    '- Nếu UI tách CK hồ sơ / CK kết quả: đúng thứ tự D-35 (CK hồ sơ trước)',
    '- Kết quả / công khai phản ánh đúng thao tác vừa làm',
    `- ${PENDING185}`,
    `- ${PENDING188}`,
  ].join('\n'),
});
add({
  id: id(5),
  ref: 'D-39 · UC-01',
  caseName: 'E2E cấp xã: một HS mới đi đủ MTTQ xã → HĐND → UBND → kết quả',
  priority: 'P0',
  technique: 'ST',
  coverage: 'End-to-end',
  steps: stepsCreateXa([
    '5. MTTQ xã chuyển → HĐND xã.',
    '6. HĐND xã chuyển → UBND xã.',
    '7. UBND xã giải quyết; công khai hồ sơ trước rồi công khai kết quả nếu UI tách (D-35).',
    '8. Chụp/ghi lịch sử chuyển bước đủ 3 đơn vị.',
  ]),
  expectedResult: [
    '- Lịch sử có lần lượt MTTQ xã, HĐND xã, UBND xã (D-39)',
    '- HS kết thúc nhánh xã với kết quả đã ghi',
    `- ${PENDING188}`,
  ].join('\n'),
});

setGroup('UC-01 Happy path cấp xã › [ST] Đầu vào dân gửi');
add({
  id: id(71),
  ref: 'D-39 · UC-01 · BẢNG HAPPY PATH',
  caseName: 'Cổng dân gửi cấp xã → HS vào MTTQ xã (không CreateManual)',
  priority: 'P0',
  technique: 'ST',
  coverage: 'Happy path',
  prerequisites: `${PRE_COMMON}\n- CAPTCHA / OTP / đăng nhập dân chặn gửi → BLOCKED ENV, không Failed`,
  testData: `${DATA}\nGửi qua form công dân/cổng Lắng nghe (đăng nhập dân test QA-AUTOTEST nếu bắt buộc). Cấp: Xã.`,
  steps: [
    '1. Mở cổng gửi kiến nghị trên UAT (form dân / Lắng nghe).',
    '2. Gửi kiến nghị mới cấp Xã, nội dung tiền tố QA-AUTOTEST + FLOW26_71.',
    '3. Ghi mã tra cứu / mã HS.',
    `4. ${HOLD_ADMIN}`,
    '5. Kết luận holder.',
    '★ Cleanup HS vừa tạo + verify remain=0.',
  ].join('\n'),
  expectedResult: [
    '- HS xuất hiện phía quản trị',
    '- Artifact: đơn vị đang giữ = MTTQ xã (D-39)',
    `- ${PENDING188}`,
    '- CAPTCHA/OTP chặn → BLOCKED ENV',
  ].join('\n'),
});

setGroup('UC-01 Happy path cấp xã › [EG] Đoán lỗi');
add({
  id: id(6),
  ref: 'D-39 · R-02a · UC-01',
  caseName: 'Cấp xã: HĐND xã không chuyển được khi HS còn ở MTTQ xã',
  priority: 'P1',
  technique: 'EG',
  coverage: 'Negative',
  testData: `${DATA}\nAlias âm: HĐND_XA. HS dừng ở MTTQ xã.`,
  steps: stepsCreateXa([
    '5. Xác nhận đơn vị đang giữ = MTTQ xã.',
    '6. Đăng nhập alias HĐND xã cùng địa bàn.',
    '7. Mở HS; quan sát nút chuyển / xử lý.',
  ]),
  expectedResult: [
    '- Không có nút chuyển/xử lý chính của bước MTTQ xã (hoặc bấm bị từ chối rõ)',
    '- Đơn vị đang giữ vẫn là MTTQ xã',
  ].join('\n'),
});
add({
  id: id(7),
  ref: 'D-39 · R-02a · UC-01',
  caseName: 'Cấp xã: UBND xã không chuyển được khi HS còn ở MTTQ xã',
  priority: 'P1',
  technique: 'EG',
  coverage: 'Negative',
  testData: `${DATA}\nAlias âm: UBND_XA.`,
  steps: stepsCreateXa([
    '5. Xác nhận đơn vị đang giữ = MTTQ xã.',
    '6. Đăng nhập alias UBND xã cùng địa bàn.',
    '7. Mở HS; quan sát nút chuyển / xử lý.',
  ]),
  expectedResult: [
    '- Không thao tác chuyển/xử lý được ở bước MTTQ xã',
    '- Đơn vị đang giữ không đổi',
  ].join('\n'),
});

// —— UC-02 ——
setGroup('UC-02 Happy path cấp tỉnh › [ST] Chuyển bước hợp lệ');
add({
  id: id(8),
  ref: 'D-39 · UC-02',
  caseName: 'Cấp tỉnh: tạo HS mới → đơn vị đang giữ là MTTQ xã',
  priority: 'P0',
  technique: 'ST',
  coverage: 'Happy path',
  prerequisites: PRE_TINH,
  testData: `${DATA}\nCấp xử lý: Tỉnh.`,
  steps: stepsCreateTinh([]),
  expectedResult: [
    '- Artifact admin: «Đơn vị đang giữ» = MTTQ xã theo D-39 — không phải Ban DC đầu tiên',
    `- ${PENDING188}`,
    `- ${PENDING186}`,
    '- Nếu holder thực tế = Ban DC (khớp draft QT_TINH cũ) → BLOCKED ENV/SPEC Q-188, không Failed',
  ].join('\n'),
});
add({
  id: id(9),
  ref: 'D-39 · UC-02',
  caseName: 'Cấp tỉnh: MTTQ xã chuyển hồ sơ sang Ban dân chủ',
  priority: 'P0',
  technique: 'ST',
  coverage: 'State transition',
  prerequisites: PRE_TINH,
  testData: `${DATA}\nAlias: MTTQ_XA đang giữ. ${PENDING189}`,
  steps: stepsCreateTinh([
    '5. Nếu bước 4 holder ≠ MTTQ xã → dừng BLOCKED Q-188 (không ép chuyển).',
    '6. Đăng nhập MTTQ xã đang giữ.',
    '7. Chuyển tới Ban dân chủ (nhãn UI); xác nhận modal.',
    '8. Admin đối chứng «Đơn vị đang giữ» sau chuyển.',
  ]),
  expectedResult: [
    '- Đơn vị đang giữ = Ban dân chủ (tỉnh) theo Q-189',
    `- ${PENDING188}`,
    `- ${PENDING189}`,
  ].join('\n'),
});
add({
  id: id(10),
  ref: 'D-39 · UC-02',
  caseName: 'Cấp tỉnh: Ban dân chủ chuyển hồ sơ sang HĐND tỉnh',
  priority: 'P0',
  technique: 'ST',
  coverage: 'State transition',
  prerequisites: PRE_TINH,
  steps: stepsCreateTinh([
    '5. Đẩy HS: MTTQ xã → Ban dân chủ (hoặc BLOCKED nếu cổng đầu lệch Q-188).',
    '6. Đăng nhập Ban dân chủ tỉnh (alias BAN_DAN_CHU_TINH).',
    '7. Chuyển tới HĐND tỉnh; xác nhận.',
  ]),
  expectedResult: [
    '- Đơn vị đang giữ = HĐND tỉnh',
    `- ${PENDING189}`,
    `- ${PENDING188}`,
  ].join('\n'),
});
add({
  id: id(11),
  ref: 'D-39 · UC-02',
  caseName: 'Cấp tỉnh: HĐND tỉnh chuyển hồ sơ sang UBND tỉnh',
  priority: 'P0',
  technique: 'ST',
  coverage: 'State transition',
  prerequisites: PRE_TINH,
  steps: stepsCreateTinh([
    '5. Đẩy HS tới HĐND tỉnh.',
    '6. Đăng nhập HĐND_TINH đang giữ.',
    '7. Chuyển tới UBND tỉnh.',
  ]),
  expectedResult: ['- Đơn vị đang giữ = UBND tỉnh', `- ${PENDING188}`].join('\n'),
});
add({
  id: id(12),
  ref: 'D-39 · UC-02',
  caseName: 'Cấp tỉnh: UBND tỉnh giao sở / ban ngành',
  priority: 'P0',
  technique: 'ST',
  coverage: 'State transition',
  prerequisites: PRE_TINH,
  testData: `${DATA}\nChọn một sở có sẵn trên UAT, ưu tiên sở ít HS đang mở; ghi đúng tên sở vào Kết quả thực tế.`,
  steps: stepsCreateTinh([
    '5. Đẩy HS tới UBND tỉnh.',
    '6. Đăng nhập UBND_TINH.',
    '7. Giao ≥1 sở/ban ngành (ưu tiên sở ít tải); xác nhận.',
    '8. Ghi đơn vị đang giữ / đơn vị được giao (tên sở).',
  ]),
  expectedResult: [
    '- Sở được giao xuất hiện trên HS; bước xử lý sở mở được với alias Sở',
    `- ${PENDING188}`,
  ].join('\n'),
});
add({
  id: id(13),
  ref: 'D-39 · UC-02',
  caseName: 'Cấp tỉnh: Sở xử lý rồi gửi đánh giá / về UBND theo nút đo được',
  priority: 'P0',
  technique: 'ST',
  coverage: 'Happy path',
  prerequisites: PRE_TINH,
  steps: stepsCreateTinh([
    '5. Đẩy HS tới UBND và giao một sở.',
    '6. Đăng nhập alias Sở được giao.',
    '7. Nhập tiến độ/kết quả sở; bấm nút gửi đánh giá / hoàn thành theo UI.',
    '8. Kiểm tra UBND tỉnh nhận được bước đánh giá nếu luồng còn.',
    '9. Nếu tới công khai: CK hồ sơ trước CK kết quả (D-35).',
  ]),
  expectedResult: [
    '- Thao tác sở thành công theo nút UI',
    '- Không công khai kết quả từ vai Sở nếu UI không cho (R-02c / quan sát)',
    '- Công khai (nếu có) tuân D-35',
    `- ${PENDING188}`,
  ].join('\n'),
});
add({
  id: id(14),
  ref: 'D-39 · UC-02',
  caseName: 'E2E cấp tỉnh: một HS mới đi đủ MTTQ xã → Ban DC → HĐND → UBND → Sở',
  priority: 'P0',
  technique: 'ST',
  coverage: 'End-to-end',
  prerequisites: PRE_TINH,
  steps: stepsCreateTinh([
    '5. Chuyển lần lượt theo D-39: MTTQ xã → Ban DC → HĐND → UBND → giao Sở (lệch holder đầu → BLOCKED Q-188).',
    '6. Sở cập nhật kết quả theo UI.',
    '7. Nếu công khai: CK hồ sơ trước CK kết quả (D-35).',
    '8. Ghi lịch sử đủ các đơn vị D-39.',
  ]),
  expectedResult: [
    '- Lịch sử phản ánh chuỗi D-39 cấp tỉnh — hoặc BLOCKED Q-188 nếu cấu hình UAT chưa đổi',
    `- ${PENDING188}`,
    `- ${PENDING189}`,
  ].join('\n'),
});

setGroup('UC-02 Happy path cấp tỉnh › [ST] Đầu vào dân gửi');
add({
  id: id(72),
  ref: 'D-39 · UC-02 · BẢNG HAPPY PATH',
  caseName: 'Cổng dân gửi cấp tỉnh → HS vào MTTQ xã (không CreateManual)',
  priority: 'P0',
  technique: 'ST',
  coverage: 'Happy path',
  prerequisites: `${PRE_TINH}\n- CAPTCHA / OTP / đăng nhập dân chặn gửi → BLOCKED ENV, không Failed`,
  testData: `${DATA}\nGửi form dân cấp Tỉnh. Tiền tố QA-AUTOTEST + FLOW26_72.`,
  steps: [
    '1. Mở cổng gửi kiến nghị trên UAT.',
    '2. Gửi kiến nghị mới cấp Tỉnh, nội dung tiền tố QA-AUTOTEST + FLOW26_72.',
    '3. Ghi mã tra cứu / mã HS.',
    `4. ${HOLD_ADMIN}`,
    '5. Kết luận holder.',
    '★ Cleanup + verify remain=0.',
  ].join('\n'),
  expectedResult: [
    '- Artifact: đơn vị đang giữ = MTTQ xã theo D-39 cấp tỉnh (không phải Ban DC đầu)',
    '- Nếu holder = Ban DC (draft QT_TINH) → BLOCKED Q-188, không Failed',
    `- ${PENDING188}`,
    `- ${PENDING186}`,
    '- CAPTCHA/OTP chặn → BLOCKED ENV',
  ].join('\n'),
});

setGroup('UC-02 Happy path cấp tỉnh › [EG] Đoán lỗi');
add({
  id: id(15),
  ref: 'D-39 · R-02a',
  caseName: 'Cấp tỉnh: Ban DC không xử lý khi HS còn ở MTTQ xã',
  priority: 'P1',
  technique: 'EG',
  coverage: 'Negative',
  prerequisites: PRE_TINH,
  steps: stepsCreateTinh([
    '5. Xác nhận đang giữ = MTTQ xã (lệch → BLOCKED Q-188).',
    '6. Đăng nhập Ban dân chủ tỉnh.',
    '7. Mở HS; quan sát nút xử lý/chuyển.',
  ]),
  expectedResult: ['- Không xử lý/chuyển được; đơn vị giữ không đổi', `- ${PENDING189}`, `- ${PENDING188}`].join('\n'),
});
add({
  id: id(16),
  ref: 'D-39 · R-02a',
  caseName: 'Cấp tỉnh: HĐND tỉnh không xử lý khi HS còn ở MTTQ xã',
  priority: 'P1',
  technique: 'EG',
  coverage: 'Negative',
  prerequisites: PRE_TINH,
  steps: stepsCreateTinh([
    '5. Xác nhận đang giữ = MTTQ xã (lệch → BLOCKED Q-188).',
    '6. Đăng nhập HĐND_TINH.',
    '7. Mở HS; quan sát nút.',
  ]),
  expectedResult: ['- Không xử lý/chuyển được; đơn vị giữ không đổi', `- ${PENDING188}`].join('\n'),
});
add({
  id: id(17),
  ref: 'D-39 · R-02a',
  caseName: 'Cấp tỉnh: Sở không nhận xử lý khi UBND chưa giao',
  priority: 'P1',
  technique: 'EG',
  coverage: 'Negative',
  prerequisites: PRE_TINH,
  steps: stepsCreateTinh([
    '5. Đẩy HS tới UBND tỉnh nhưng KHÔNG giao sở.',
    '6. Đăng nhập một alias Sở bất kỳ trên UAT.',
    '7. Tìm/mở HS; thử tiếp nhận/xử lý sở.',
  ]),
  expectedResult: '- Sở không phải đơn vị được giao → không xử lý chính được (hoặc không thấy HS trong hàng đợi xử lý)',
});
add({
  id: id(18),
  ref: 'D-39 · Q-MTTQ-186',
  caseName: 'Cấp tỉnh: MTTQ tỉnh — cổng đầu vs bước B2 (tách đo) [PENDING Q-186]',
  priority: 'P1',
  technique: 'EG',
  coverage: 'Negative',
  prerequisites: `${PRE_TINH}\n- Cần alias MTTQ_TINH. Thiếu → BLOCKED DATA.\n- ${PENDING186}`,
  steps: stepsCreateTinh([
    '5. (a) Cổng đầu: admin ghi holder HS mới cấp tỉnh; đăng nhập MTTQ_TINH — thử thao tác như cổng đầu.',
    '6. (b) Nếu trên UAT vẫn còn bước «Phân loại tại MTTQ tỉnh» (B2 discover): đẩy/HS sẵn ở B2 (trong case hoặc BLOCKED nếu không đẩy được) — đo nút MTTQ_TINH tại B2 riêng.',
    '7. Không gộp kết luận (a) và (b) thành một Pass/Fail.',
  ]),
  expectedResult: [
    `- ${PENDING186}`,
    '- (a) Theo D-39: cổng đầu ≠ MTTQ tỉnh; MTTQ_TINH không có nút cổng đầu trên HS mới',
    '- (b) Bước B2 MTTQ tỉnh (nếu còn trên cấu hình): ghi riêng có/không nút — không Failed chỉ vì D-39 cổng đầu',
    `- ${PENDING188}`,
  ].join('\n'),
});

// —— UC-03 AUTHZ xã: 3 bước × 6 vai ——
const xaSteps = [
  { key: 'MTTQ xã', holderAlias: 'MTTQ_XA_PHUONG', push: 'tạo mới cấp xã (đang giữ MTTQ xã)' },
  { key: 'HĐND xã', holderAlias: 'HDND_XA_PHUONG', push: 'MTTQ xã → HĐND xã' },
  { key: 'UBND xã', holderAlias: 'UBND_XA_PHUONG', push: 'MTTQ xã → HĐND → UBND xã' },
];
const xaRoles = [
  { role: 'MTTQ_XA_PHUONG', label: 'MTTQ xã' },
  { role: 'HDND_XA_PHUONG', label: 'HĐND xã' },
  { role: 'UBND_XA_PHUONG', label: 'UBND xã' },
  { role: 'BAN_DAN_CHU_TINH', label: 'Ban dân chủ tỉnh' },
  { role: 'MTTQ_TINH', label: 'MTTQ tỉnh' },
  { role: 'VIEWER_DON_VI', label: 'Viewer đơn vị' },
];

setGroup('UC-03 Phân quyền theo bước xã › [DT/AUTHZ] Role × bước');
let n = 19;
for (const st of xaSteps) {
  for (const r of xaRoles) {
    const allowed = r.role === st.holderAlias;
    add({
      id: id(n),
      ref: 'D-39 · R-02a · UC-03',
      caseName: `Xã @${st.key}: vai ${r.label} ${allowed ? 'ĐƯỢC' : 'KHÔNG'} xử lý/chuyển`,
      priority: allowed ? 'P0' : 'P1',
      technique: 'AUTHZ',
      coverage: 'Authorization',
      testData: `${DATA}\nBước giữ: ${st.key}. Alias đo: ${r.role}. Đẩy: ${st.push}.`,
      steps: stepsCreateXa([
        `5. Đẩy HS tới bước «${st.key}» (${st.push}).`,
        `6. Đăng nhập alias ${r.role}.`,
        '7. Mở HS; ghi nhận nút chuyển/xử lý chính có hay không.',
        '8. Nếu có nút: thử bấm một lần (có thể Hủy modal) — ghi hệ có cho phép hoàn tất không.',
      ]),
      expectedResult: allowed
        ? `- Vai đúng chủ bước «${st.key}»: có nút xử lý/chuyển hợp lệ và hoàn tất được (hoặc mở được modal chuyển)`
        : [
            `- Vai ${r.label} không phải chủ bước «${st.key}» → KHÔNG được xử lý.`,
            '- Chấp nhận một trong ba nhánh (ghi nhánh nào xảy ra): (1) không thấy HS trong phạm vi / hàng đợi; (2) mở HS bị 404/«không tồn tại»; (3) mở được nhưng không có nút xử lý/chuyển chính (hoặc bấm bị từ chối).',
            '- Đơn vị đang giữ không đổi nếu đã mở được HS.',
            r.role === 'MTTQ_TINH' ? `- ${PENDING186}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
    });
    n += 1;
  }
}

// —— UC-04 AUTHZ tỉnh: 24 case ——
setGroup('UC-04 Phân quyền theo bước tỉnh › [DT/AUTHZ] Role × bước');
const tinhMatrix = [
  // step, role, allow
  ['MTTQ xã', 'MTTQ_XA_PHUONG', true, 'tạo mới cấp tỉnh'],
  ['MTTQ xã', 'BAN_DAN_CHU_TINH', false, 'tạo mới cấp tỉnh'],
  ['MTTQ xã', 'HDND_TINH', false, 'tạo mới cấp tỉnh'],
  ['MTTQ xã', 'VIEWER_TINH', false, 'tạo mới cấp tỉnh'],
  ['MTTQ xã', 'MTTQ_TINH', false, 'tạo mới cấp tỉnh'], // PENDING 186
  ['Ban dân chủ', 'BAN_DAN_CHU_TINH', true, 'MTTQ xã → Ban DC'],
  ['Ban dân chủ', 'MTTQ_XA_PHUONG', false, 'MTTQ xã → Ban DC'],
  ['Ban dân chủ', 'HDND_TINH', false, 'MTTQ xã → Ban DC'],
  ['Ban dân chủ', 'VIEWER_TINH', false, 'MTTQ xã → Ban DC'],
  ['HĐND tỉnh', 'HDND_TINH', true, '… → HĐND tỉnh'],
  ['HĐND tỉnh', 'BAN_DAN_CHU_TINH', false, '… → HĐND tỉnh'],
  ['HĐND tỉnh', 'UBND_TINH', false, '… → HĐND tỉnh'],
  ['HĐND tỉnh', 'VIEWER_TINH', false, '… → HĐND tỉnh'],
  ['UBND tỉnh', 'UBND_TINH', true, '… → UBND tỉnh'],
  ['UBND tỉnh', 'HDND_TINH', false, '… → UBND tỉnh'],
  ['UBND tỉnh', 'SO_NGANH_UBND_TINH', false, '… → UBND tỉnh (chưa giao)'],
  ['UBND tỉnh', 'VIEWER_TINH', false, '… → UBND tỉnh'],
  ['Sở', 'SO_NGANH_UBND_TINH', true, 'UBND giao đúng sở này'],
  ['Sở', 'UBND_TINH', false, 'UBND giao sở; đo bằng alias UBND sau khi đã giao'],
  ['Sở', 'MTTQ_XA_PHUONG', false, 'UBND giao sở'],
  ['Sở', 'VIEWER_TINH', false, 'UBND giao sở'],
  ['Ban dân chủ', 'UBND_TINH', false, 'MTTQ xã → Ban DC'],
  ['HĐND tỉnh', 'SO_NGANH_UBND_TINH', false, '… → HĐND tỉnh'],
  ['MTTQ xã', 'UBND_TINH', false, 'tạo mới cấp tỉnh'],
];

if (tinhMatrix.length !== 24) throw new Error('UC-04 cần đúng 24 dòng, đang ' + tinhMatrix.length);

for (let i = 0; i < tinhMatrix.length; i++) {
  const [step, role, allow, push] = tinhMatrix[i];
  const num = 37 + i;
  const pre =
    role === 'MTTQ_TINH'
      ? `${PRE_TINH}\n- ${PENDING186}`
      : step === 'Ban dân chủ'
        ? `${PRE_TINH}\n- ${PENDING189}`
        : PRE_TINH;
  add({
    id: id(num),
    ref: 'D-39 · R-02a · UC-04',
    caseName: `Tỉnh @${step}: vai ${role} ${allow ? 'ĐƯỢC' : 'KHÔNG'} xử lý/chuyển`,
    priority: allow ? 'P0' : 'P1',
    technique: 'AUTHZ',
    coverage: 'Authorization',
    testData: `${DATA}\nBước: ${step}. Role: ${role}. Đẩy: ${push}.`,
    prerequisites: pre,
    steps: stepsCreateTinh([
      `5. Đẩy HS tới bước «${step}» (${push}). Holder đầu lệch D-39 → BLOCKED Q-188.`,
      `6. Đăng nhập alias ${role}.`,
      '7. Mở HS; ghi nhận nút chuyển/xử lý chính (hoặc không thấy HS / 404).',
      '8. Thử thao tác nếu có nút — ghi kết quả cho/không.',
    ]),
    expectedResult: allow
      ? `- Đúng chủ «${step}»: có quyền xử lý/chuyển\n- ${PENDING188}`
      : [
          `- Sai chủ «${step}»: KHÔNG được xử lý.`,
          '- Chấp nhận: không thấy HS / 404 / không nút (ghi nhánh).',
          `- ${PENDING188}`,
          role === 'MTTQ_TINH' ? `- ${PENDING186}` : '',
          step === 'Ban dân chủ' ? `- ${PENDING189}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
  });
}

// —— UC-05 ——
setGroup('UC-05 Chuyển không hợp lệ › [ST] ✗ chuyển sai hướng');
add({
  id: id(61),
  ref: 'D-39 · Q-MTTQ-185',
  caseName: '✗ UBND xã không lùi HS về MTTQ xã [PENDING Q-185]',
  priority: 'P2',
  technique: 'ST',
  coverage: 'Negative transition',
  prerequisites: `${PRE_COMMON}\n- ${PENDING185}`,
  steps: stepsCreateXa([
    '5. Đẩy HS tới UBND xã.',
    '6. Đăng nhập UBND_XA; tìm nút quay lại / chuyển về MTTQ xã.',
  ]),
  expectedResult: [
    `- ${PENDING185}`,
    '- Nếu chuỗi tuần tự bắt buộc: không có nút lùi về MTTQ xã (hoặc bị từ chối)',
    '- Nếu UI còn «Trả lại»: ghi quan sát đúng hành vi đo được, không Failed theo giả định tuần tự',
  ].join('\n'),
});
add({
  id: id(62),
  ref: 'D-39 · Q-MTTQ-185',
  caseName: '✗ MTTQ xã (tỉnh) không nhảy thẳng HĐND tỉnh bỏ Ban [PENDING Q-185]',
  priority: 'P1',
  technique: 'ST',
  coverage: 'Negative transition',
  prerequisites: `${PRE_COMMON}\n- ${PENDING185}`,
  steps: stepsCreateTinh([
    '5. Đăng nhập MTTQ xã đang giữ HS cấp tỉnh.',
    '6. Quan sát danh sách đơn vị/nút chuyển: có đích HĐND tỉnh trực tiếp không.',
  ]),
  expectedResult: [
    `- ${PENDING185}`,
    '- Giả định D-39 tuần tự: đích hợp lệ kế tiếp là Ban dân chủ, không phải HĐND tỉnh',
    '- Nếu UI cho nhảy (phân loại): BLOCKED SPEC + ghi Q-185, không Failed',
  ].join('\n'),
});
add({
  id: id(63),
  ref: 'D-39 · Q-MTTQ-185',
  caseName: '✗ Ban DC không nhảy thẳng Sở bỏ HĐND+UBND [PENDING Q-185]',
  priority: 'P1',
  technique: 'ST',
  coverage: 'Negative transition',
  steps: stepsCreateTinh([
    '5. Đẩy HS tới Ban dân chủ.',
    '6. Đăng nhập Ban; quan sát đích chuyển có Sở không.',
  ]),
  expectedResult: [
    `- ${PENDING185}`,
    '- Giả định tuần tự: không chuyển thẳng Sở từ Ban',
  ].join('\n'),
});
add({
  id: id(64),
  ref: 'D-39 · Q-MTTQ-185',
  caseName: '✗ HĐND tỉnh không giao Sở trực tiếp [PENDING Q-185]',
  priority: 'P1',
  technique: 'ST',
  coverage: 'Negative transition',
  steps: stepsCreateTinh([
    '5. Đẩy HS tới HĐND tỉnh.',
    '6. Đăng nhập HĐND; tìm nút giao sở.',
  ]),
  expectedResult: [
    `- ${PENDING185}`,
    '- Giả định D-39: giao sở thuộc UBND tỉnh, không phải HĐND',
  ].join('\n'),
});
add({
  id: id(65),
  ref: 'R-15 · Q-MTTQ-185',
  caseName: 'Trả kết quả / giải quyết ngay từ MTTQ xã còn được không [PENDING Q-185]',
  priority: 'P0',
  technique: 'ST',
  coverage: 'Observation',
  prerequisites: `${PRE_COMMON}\n- ${PENDING185} · R-15 cũ cho phép đi tắt\n- Q-185 chưa trả lời → chạy Not test hoặc BLOCKED SPEC, không Failed`,
  steps: stepsCreateXa([
    '5. Đăng nhập MTTQ xã đang giữ HS cấp xã.',
    '6. Tìm nút «Trả kết quả» / «Xử lý ngay» / tương đương.',
    '7. Nếu có: bấm và ghi bước đến; nếu không: ghi vắng mặt nút.',
  ]),
  expectedResult: [
    '⚠ Không Pass phần nhãn/PENDING Q-185.',
    `- ${PENDING185}`,
    '- Đo được hành vi: còn nút đi tắt (R-15) hay đã gỡ theo chuỗi tuần tự D-39',
    '- Q-185 chưa chốt → Not test / BLOCKED SPEC; không Failed',
  ].join('\n'),
});
add({
  id: id(66),
  ref: 'Q-MTTQ-188',
  caseName: 'Trả lại / quay bước trước nếu còn nút trên UI [PENDING Q-188]',
  priority: 'P2',
  technique: 'ST',
  coverage: 'State transition',
  prerequisites: `${PRE_COMMON}\n- ${PENDING188}`,
  steps: stepsCreateTinh([
    '5. Đẩy HS tới HĐND tỉnh.',
    '6. Đăng nhập HĐND; tìm nút trả lại / quay lại Ban hoặc MTTQ.',
    '7. Nếu có: thực hiện một lần và ghi đơn vị giữ sau trả.',
  ]),
  expectedResult: [
    `- ${PENDING188}`,
    '- Có nút: chuyển đúng đơn vị đích của action; Không nút: ghi Not test phần trả lại',
  ].join('\n'),
});

// —— UC-06 ——
setGroup('UC-06 Hủy tiếp nhận › [ST/AUTHZ]');
add({
  id: id(67),
  ref: 'Q-MTTQ-187 · D-32',
  caseName: 'Có nút Hủy ở bước MTTQ xã đầu (cấp xã) [PENDING Q-187]',
  priority: 'P1',
  technique: 'ST',
  coverage: 'Business rule',
  prerequisites: `${PRE_COMMON}\n- ${PENDING187}`,
  steps: stepsCreateXa([
    '5. Đăng nhập MTTQ xã đang giữ.',
    '6. Quan sát nút «Hủy tiếp nhận».',
  ]),
  expectedResult: [`- ${PENDING187}`, '- Ghi có/không nút; không Failed khi chưa chốt bước gắn Hủy'].join('\n'),
});
add({
  id: id(68),
  ref: 'Q-MTTQ-187',
  caseName: 'Có nút Hủy ở bước Ban DC (cấp tỉnh) [PENDING Q-187]',
  priority: 'P1',
  technique: 'ST',
  coverage: 'Business rule',
  steps: stepsCreateTinh([
    '5. Đẩy HS tới Ban dân chủ.',
    '6. Đăng nhập Ban; quan sát nút Hủy tiếp nhận.',
  ]),
  expectedResult: [`- ${PENDING187}`, `- ${PENDING189}`].join('\n'),
});
add({
  id: id(69),
  ref: 'D-32 · Q-MTTQ-187',
  caseName: 'Sau Hủy = CANCELLED và không tiếp nhận lại (D-32) [PENDING Q-187]',
  priority: 'P0',
  technique: 'ST',
  coverage: 'State transition',
  prerequisites: `${PRE_COMMON}\n- Chỉ chạy khi Q-187 đã biết bước có nút Hủy. Chưa biết → BLOCKED.\n- ${PENDING187}`,
  steps: stepsCreateXa([
    '5. Ở bước có nút Hủy (theo Q-187): bấm Hủy tiếp nhận và xác nhận.',
    '6. Đọc trạng thái HS.',
    '7. Thử tiếp nhận lại bằng đúng vai vừa hủy và bằng admin.',
  ]),
  expectedResult: [
    '- Trạng thái Hủy tiếp nhận / CANCELLED (D-32)',
    '- Không vai nào tiếp nhận lại được (D-32)',
    `- ${PENDING187}`,
  ].join('\n'),
});
add({
  id: id(70),
  ref: 'Q-MTTQ-187 · R-02a',
  caseName: 'Vai không đúng bước không Hủy được [PENDING Q-187]',
  priority: 'P1',
  technique: 'AUTHZ',
  coverage: 'Authorization',
  steps: stepsCreateXa([
    '5. HS đang ở MTTQ xã.',
    '6. Đăng nhập HĐND xã; tìm nút Hủy.',
  ]),
  expectedResult: ['- Không có nút Hủy / bị từ chối', `- ${PENDING187}`].join('\n'),
});

// FLOW26_71/72 chèn đúng nhóm UC ở dưới (sau E2E) — xem khối insert sau id(5)/id(14) trong lần sửa Jordan #10.
// Tại đây: UC-06 xong → thêm #11 rồi validate.

setGroup('UC-02 Happy path cấp tỉnh › [ST] Đo holder thật (Jordan #11)');
add({
  id: id(73),
  ref: 'D-39 · Q-MTTQ-188 · Jordan #11',
  caseName: 'CreateManual cấp tỉnh: đo holder thật đối chiếu draft QT_TINH B1 vs D-39',
  priority: 'P0',
  technique: 'ST',
  coverage: 'Happy path',
  prerequisites: PRE_TINH,
  testData: `${DATA}\nCấp Tỉnh. Mục tiêu đóng Q-188 bằng HS, không chỉ đọc cấu hình.`,
  steps: stepsCreateTinh([
    '5. So sánh holder artifact với: (A) D-39 = MTTQ xã; (B) draft QT_TINH B1 = Ban dân chủ MTTQ tỉnh.',
    '6. Ghi rõ khớp A, khớp B, hay khác cả hai.',
    '7. Không chuyển bước trong case này.',
  ]),
  expectedResult: [
    '- Có artifact admin «Đơn vị đang giữ»',
    '- Kết luận ghi một nhánh: khớp D-39 / khớp draft B1 Ban / khác — dùng để đóng hoặc giữ Q-188',
    '- Không Failed chỉ vì lệch D-39 khi cấu hình chưa đổi',
    `- ${PENDING188}`,
  ].join('\n'),
});

// Validate — 71/72 phải đã được insert trước đó
const ids = rows.map((r) => r.id);
if (ids.length !== 73) throw new Error('Kỳ vọng 73 TC (72 + Jordan #11), đang ' + ids.length);
if (new Set(ids).size !== ids.length) throw new Error('Trùng ID');
const expectedIds = [];
for (let i = 1; i <= 73; i++) expectedIds.push(id(i));
for (const e of expectedIds) {
  if (!ids.includes(e)) throw new Error('Thiếu ' + e + ' — kiểm tra insert 71/72 sau E2E');
}

fs.writeFileSync(NDJSON, rows.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8');

const COLS = [
  { header: 'ID', key: 'id', width: 14 },
  { header: 'Requirement / Rule Ref', key: 'ref', width: 18 },
  { header: 'Tên Test Case', key: 'caseName', width: 52 },
  { header: 'Độ ưu tiên', key: 'priority', width: 10 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 40 },
  { header: 'Test Data', key: 'testData', width: 36 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 55 },
  { header: 'Kỹ thuật', key: 'technique', width: 10 },
  { header: 'Coverage Category', key: 'coverage', width: 16 },
  { header: 'Kết quả Dev', key: 'resultDev', width: 12 },
  { header: 'Kết quả thực tế', key: 'actualResult', width: 40 },
];
const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_FONT = { color: { argb: 'FFFFFFFF' }, bold: true };

const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet('Luong moi 12-2026');
ws.columns = COLS;
const hr = ws.getRow(1);
hr.height = 28;
COLS.forEach((_, i) => {
  const cell = hr.getCell(i + 1);
  cell.fill = HEADER_FILL;
  cell.font = WHITE_FONT;
  cell.alignment = { wrapText: true, vertical: 'middle' };
});

let lastGroup = null;
for (const c of rows) {
  if (c.group !== lastGroup) {
    lastGroup = c.group;
    const gr = ws.addRow([c.group]);
    ws.mergeCells(gr.number, 1, gr.number, COLS.length);
    gr.eachCell((cell) => {
      cell.fill = MODULE_FILL;
      cell.font = WHITE_FONT;
      cell.alignment = { wrapText: true, vertical: 'middle' };
    });
  }
  const r = ws.addRow({
    id: c.id,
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
  r.eachCell((cell) => {
    cell.alignment = { wrapText: true, vertical: 'top' };
  });
  r.height = 70;
}

await wb.xlsx.writeFile(XLSX);

const byGroup = {};
for (const r of rows) byGroup[r.group] = (byGroup[r.group] || 0) + 1;
fs.writeFileSync(
  SUMMARY,
  JSON.stringify(
    {
      at: new Date().toISOString(),
      total: rows.length,
      prefix: 'FLOW26',
      blueprint: 'blueprint_luong-moi-phan-quyen_20261216.md',
      decision: 'D-39',
      pending: ['Q-MTTQ-185', 'Q-MTTQ-186', 'Q-MTTQ-187', 'Q-MTTQ-188', 'Q-MTTQ-189'],
      byGroup,
      draftXlsx: path.basename(XLSX),
      note: 'Sau Jordan QA tất cả #1–#11 — 73 TC (thêm FLOW26_73). Xuất workbook qua xuat-vao-testcase-MTTQ.mjs',
      jordanFixes: '2026-12-16 tất cả #1–#11',
      charters: [
        { id: 'ET-FLOW-XA', goal: 'Soi nút ẩn/overlay trên luồng xã', timebox: '25 phút' },
        { id: 'ET-FLOW-TINH', goal: 'Soi nút/đơn vị giữ trên luồng tỉnh', timebox: '30 phút' },
      ],
    },
    null,
    2,
  ),
  'utf8',
);

console.log('Sinh', rows.length, 'TC →', NDJSON);
console.log('Draft Excel →', XLSX);
