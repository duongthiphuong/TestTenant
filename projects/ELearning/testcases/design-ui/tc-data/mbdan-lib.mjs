// Khung dựng case app người dân. Blueprint: ../blueprint_mbdan_20261223.md (QA duyệt, mức GỌN)
// Mỗi bước viết «hành động => kỳ vọng»; bước không có «=>» thì không chấm.
export const CASES = [];
export const SHEETS = {
  UIDVA: 'UID - Vào app, chọn đơn vị',
  UIDDN: 'UID - Đăng nhập, mã OTP',
  UIDDK: 'UID - Tạo tài khoản',
  UIDTC: 'UID - Trang chủ, Tin tức',
  UIDLI: 'UID - Lịch học',
  UIDLP: 'UID - Lớp học, đăng ký',
  UIDCN: 'UID - Cá nhân, tài khoản',
  UIDHT: 'UID - Lớp của tôi, bài học',
  UIDKQ: 'UID - Kết quả, chứng nhận',
  UIDKS: 'UID - Khảo sát',
  UIDKC: 'UID - Khung chung, bù phủ',
  UIM: 'UIM - Chung app',
};

const COV = {
  HP: 'Happy path', POS: 'Positive', NEG: 'Negative', VAL: 'Validation', BOU: 'Boundary', BR: 'Business rule',
  COM: 'Combination', PER: 'Permission', STA: 'State transition', ERR: 'Error handling', CRO: 'Cross-module', OUT: 'Output conformance',
};
const count = {};
let cur = {};

/** Đặt ngữ cảnh: prefix sheet, nhóm, file design, tiên quyết chung */
export function S(prefix, group, file, pre = []) {
  cur = { prefix, group, ref: file ? `${file}.dc.html` : '', pre };
}

/** meta = 'P1 ST STA' ; opt: { pre, data, ref, file } */
export function T(name, meta, steps, opt = {}) {
  const [priority, technique, cov] = meta.split(' ');
  const n = (count[cur.prefix] = (count[cur.prefix] || 0) + 1);
  const id = `${cur.prefix}_${String(n).padStart(2, '0')}`;
  const fill = (s) => s.replaceAll('{id}', id);
  const pre = [...cur.pre, ...(opt.pre || [])].map(fill);
  const parts = steps.map((s) => fill(s).split(' => '));
  const makes = /QA-AUTOTEST/.test([...pre, ...steps.map(fill), opt.data || ''].join(' '));
  if (makes) parts.push([`Sau case (chạy dù đạt hay không): xóa/hủy dữ liệu case vừa tạo, tìm lại theo «QA-AUTOTEST ${id} <RUN_ID>» → 0 dòng; không xóa được thì ghi CLEANUP_FAILED kèm tên bản ghi`]);
  const data = [opt.data && fill(opt.data), makes && `Tạo mới trong case, tiền tố «QA-AUTOTEST ${id} <RUN_ID>», không dùng bản ghi có sẵn`].filter(Boolean).join('\n');
  const file = opt.file ? `${opt.file}.dc.html` : cur.ref;
  CASES.push({
    group: cur.group,
    id,
    ref: opt.ref ? `${file}; ${opt.ref}` : file,
    caseName: name,
    priority,
    technique,
    coverage: COV[cov],
    prerequisites: pre.map((p) => `- ${p}`).join('\n'),
    testData: data || 'Không cần dữ liệu tạo mới',
    steps: parts.map((p, i) => `${i + 1}. ${p[0]}`).join('\n'),
    expectedResult: parts.map((p, i) => (p[1] ? `${i + 1}. ${p[1]}` : null)).filter(Boolean).join('\n'),
  });
}

/** Câu chấm treo do design lệch quyết định / chờ trả lời */
export const PD = (q, a, b) => (q.startsWith('D-') && q !== 'D-31'
  ? `[PENDING ${q}] ghi Spec mismatch, không chấm: design ${a}; ${b}`
  : `[PENDING ${q}] ghi nhận, không chấm. Design: ${a}. Đối chiếu: ${b}`);
export const PQ = (q, t) => `[PENDING ${q}] ghi nhận, không chấm: ${t}`;

// Tiên quyết dùng lại
export const APP = 'App người dân đã cài trên điện thoại thật; ghi model, hệ điều hành, bản build';
export const DON = 'Đã chọn đơn vị TTHTCĐ của tenant đang test';
export const OTP = 'Môi trường test bypass OTP (D-11); không có bypass và không có SMS → Blocked';
export const TK = 'DAN_A: tự đăng ký trên môi trường test (bypass OTP, D-11), họ tên «QA-AUTOTEST {id} <RUN_ID> DAN_A»';
export const DN = 'Đăng nhập app bằng DAN_A';
export const LOP = 'BGD_A tạo và công bố lớp «QA-AUTOTEST {id} <RUN_ID>» hình thức Trực tiếp, sĩ số 20, khai giảng ngày mai';
export const GD = 'DAN_A đã ghi danh lớp đó';
