// Hằng số + hàm dựng case dùng chung — bộ TC HKG hệ iMeeting (gen-testcase manual, 2026-10-06)
// Blueprint: ../blueprint_wave1_LPH-PH-KM_20261006.md

const BASE = 'https://hopkhonggiay.ddns.net';

const DN_ADMIN = '- Đăng nhập `admin_A` tại ' + BASE + '/auth/login';
const DN = (alias) => '- Đăng nhập `' + alias + '` tại ' + BASE + '/auth/login';

const TD_MOI = 'Tạo mới trong case, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn (R-38)';
const TD_HIENCO = 'Dữ liệu đang hiển thị trên lưới (case chỉ soi giao diện)';
const TEN = (id) => '`QA-AUTOTEST ' + id + ' <RUN_ID>` (RUN_ID = yyyyMMddHHmm lúc chạy)';

const LANE_SEC = '- Chỉ chạy khi người dùng gọi tên lane `security` trong chính lượt chạy; chưa gọi → Not test (R-43)';
const PENDING = (q, viec) => '[PENDING Q&A ' + q + '] ' + viec + ' — chép nguyên văn hành vi quan sát được vào evidence, không chấm Pass/Fail cho tới khi ' + q + ' được trả lời';
const SAN = 'sàn chấm được: không 5xx, không trắng trang, không stack trace (R-28)';

// Đánh số bước / kỳ vọng
const s = (arr) => arr.map((x, i) => i + 1 + '. ' + x).join('\n');
const e = (obj) => Object.entries(obj).map(([k, v]) => k + '. ' + v).join('\n');

// Jordan #1: tìm theo «QA-AUTOTEST <MÃ> <RUN_ID>» (MÃ = TC-ID bỏ «HKG_»), không theo TC-ID — tránh «sạch» giả và khớp nhầm LPH_11↔LPH_110
function sauCase(moTa) {
  return 'Sau case: ' + moTa + ' → Làm mới → gõ vào ô tìm đúng chuỗi «QA-AUTOTEST <MÃ> <RUN_ID>» (<MÃ> = TC-ID bỏ tiền tố HKG_, vd LPH_07; <RUN_ID> của chính lượt chạy) → Enter → lưới 0 dòng (D-01/D-02). Còn dòng → xóa lại, vẫn còn → CLEANUP_FAILED + cảnh báo môi trường';
}

// Jordan #19: bộ file upload dùng chung không commit `data/` — phải sinh trước
const FX_PRE = '- Đã chạy `node shared/upload-fixtures/gen-upload-testdata.js --nhe` và `node shared/upload-fixtures/verify-upload-testdata.js` PASS (`data/` không commit)';

// Jordan #18: phòng / loại phiên dựng trong case thay cho phòng demo
const PHONG = (ma, k = 'A') => '`QA-AUTOTEST ' + ma + ' <RUN_ID> PH-' + k + '`';
const TAO_PHONG = (ma, k = 'A', tt = '') => 'Ở «Quản lý phiên họp › Phòng họp» thêm phòng ' + PHONG(ma, k) + tt + ' → Lưu';

// c(nhóm, id, tên, ưu tiên, tiên quyết, test data, bước[], kỳ vọng{}, kỹ thuật, coverage, ref)
function c(group, id, caseName, priority, prerequisites, testData, steps, expected, technique, coverage, ref) {
  return {
    group,
    id,
    ref,
    caseName,
    priority,
    prerequisites: Array.isArray(prerequisites) ? prerequisites.join('\n') : prerequisites,
    testData,
    steps: Array.isArray(steps) ? s(steps) : steps,
    expectedResult: typeof expected === 'string' ? expected : e(expected),
    technique,
    coverage,
  };
}

module.exports = { BASE, DN_ADMIN, DN, TD_MOI, TD_HIENCO, TEN, LANE_SEC, PENDING, SAN, s, e, sauCase, c, FX_PRE, PHONG, TAO_PHONG };
