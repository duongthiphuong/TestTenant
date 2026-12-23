// Bộ dựng case dùng chung cho web-1/2/3.mjs. Mỗi bước viết dạng «hành động => kết quả mong đợi».
export const P = (ma, noiDung) => `[PENDING ${ma}] ${ma.startsWith('D-') && ma !== 'D-31' ? 'ghi Spec mismatch' : 'ghi nhận'}, không chấm — ${noiDung}`;

export function make() {
  const CASES = [];
  let prefix = '', ref = '', pre = '', group = '', n = 0;

  const S = (p, r, preMacDinh) => { prefix = p; ref = r; pre = preMacDinh; n = 0; };
  const R = (r, preMacDinh) => { ref = r; pre = preMacDinh; };
  const G = (g) => { group = g; };

  // o: { pre: [..] thêm tiên quyết, data: test data, don: đối tượng phải dọn, ref }
  function C(priority, technique, coverage, caseName, buoc, o = {}) {
    const id = `${prefix}_${String(++n).padStart(2, '0')}`;
    const ten = `QA-AUTOTEST ${id} <RUN_ID>`;
    const dong = [...buoc];
    if (o.don) dong.push(`Sau case (chạy dù đạt hay không): dọn ${o.don} mang tên «{N}», tìm lại theo đúng chuỗi => 0 dòng; không xóa được thì giữ tiền tố QA-AUTOTEST và ghi CLEANUP_FAILED kèm tên bản ghi`);
    const thay = (s) => s.replaceAll('{N}', ten);
    const cap = dong.map((d) => {
      const i = d.indexOf(' => ');
      if (i < 0) throw new Error(`${id}: bước thiếu kết quả mong đợi: ${d}`);
      return [thay(d.slice(0, i)), thay(d.slice(i + 4))];
    });
    const data = o.data ? thay(o.data) : (o.don ? `Tạo mới trong case, tiền tố «${ten}», không dùng bản ghi có sẵn` : 'Chỉ đọc dữ liệu đang có; không chấm giá trị mẫu (D-14, D-31)');
    CASES.push({
      group, id, ref: o.ref || ref, caseName, priority, technique, coverage,
      prerequisites: [pre, ...(o.pre || [])].filter(Boolean).map((x) => `- ${thay(x)}`).join('\n'),
      testData: data,
      steps: cap.map((c, i) => `${i + 1}. ${c[0]}`).join('\n'),
      expectedResult: cap.map((c, i) => `${i + 1}. ${c[1]}`).join('\n'),
    });
  }
  return { CASES, S, R, G, C };
}
