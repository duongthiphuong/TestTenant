// Khung dựng case cho bộ UI theo design MB-TT. Blueprint: ../blueprint_mbtt_20261223.md
export const CASES = [];
export const SHEETS = {};

const COV = { HP: 'Happy path', PO: 'Positive', NG: 'Negative', VA: 'Validation', BD: 'Boundary', BR: 'Business rule', CB: 'Combination', PM: 'Permission', ST: 'State transition', EH: 'Error handling', CM: 'Cross-module', OC: 'Output conformance' };

let cur = { prefix: '', group: '', title: '', ref: '', pre: [] };
const seq = {};

export function S(prefix, sheet) {
  SHEETS[prefix] = sheet;
  seq[prefix] = seq[prefix] || 0;
  cur.prefix = prefix;
}
export function M(title, ref, ...pre) {
  cur.title = title;
  cur.ref = ref;
  cur.pre = pre;
  cur.group = title;
}
export function G(tag, branch) {
  cur.group = `${cur.title} › [${tag}] ${branch}`;
}

// steps: mỗi phần tử «bước => kết quả mong đợi». {T} = tên dữ liệu test của case.
// o.d = true: case tạo/sửa dữ liệu (thêm bước «Sau case»). o.pre: tiên quyết thêm. o.sec: lane security.
export function c(name, pri, tech, cov, data, steps, o = {}) {
  const id = `${cur.prefix}_${String(++seq[cur.prefix]).padStart(2, '0')}`;
  const tok = `«QA-AUTOTEST ${id} <RUN_ID>»`;
  const fill = (s) => s.replaceAll('{T}', tok);
  const all = [...steps];
  if (o.d) all.push(`Sau case (chạy dù đạt hay không): xóa hoặc hoàn nguyên mọi bản ghi, tệp do case tạo, tìm theo đúng chuỗi {T} => Tìm lại → 0 dòng; không xóa được thì giữ tiền tố và ghi CLEANUP_FAILED kèm tên bản ghi`);
  const parts = all.map((x) => {
    const i = x.indexOf(' => ');
    if (i < 0) throw new Error(`${id}: bước thiếu kết quả: ${x}`);
    return [fill(x.slice(0, i)), fill(x.slice(i + 4))];
  });
  const pre = [...cur.pre, ...(o.pre || [])];
  if (o.d) pre.push('Dữ liệu dùng trong case do tester tạo mới trong lượt này, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn');
  if (o.sec) pre.push('Chỉ chạy khi người dùng gọi tên lane security trong chính lượt chạy; chưa gọi → Not test');
  CASES.push({
    group: cur.group,
    id,
    ref: cur.ref,
    caseName: name,
    priority: pri,
    technique: tech,
    coverage: COV[cov],
    prerequisites: pre.map((p) => `- ${fill(p)}`).join('\n'),
    testData: fill(data || (o.d ? 'Tạo mới trong case, tiền tố {T}' : 'Dữ liệu đang hiển thị, chỉ đọc; ghi lại số trước khi thao tác')),
    steps: parts.map((p, i) => `${i + 1}. ${p[0]}`).join('\n'),
    expectedResult: parts.map((p, i) => `${i + 1}. ${p[1]}`).join('\n'),
  });
}
