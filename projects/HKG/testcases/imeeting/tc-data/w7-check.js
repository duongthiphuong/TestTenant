// Kiểm bộ TC wave 7 so với w7-plan (R-53): đủ ID, không thừa, không trùng, trường bắt buộc có nội dung, kỳ vọng trỏ đúng số bước.
//   node projects/HKG/testcases/imeeting/tc-data/w7-check.js [--cho-tam] [dn|tch|lh|nth|pq ...]
//   --cho-tam: cho phép mã câu hỏi tạm Q-NEW-<MÃ>-n (lúc agent con đang viết, trước bước finalize-questions renumber)
const path = require('path');
const { MAP } = require('./_w7');

const FILES = { dn: 'HKG_DN_', tch: 'HKG_TCH_', lh: 'HKG_LH_', nth: 'HKG_NTH_', pq: 'HKG_PQ_' };
const CHO_TAM = process.argv.includes('--cho-tam');
const args = process.argv.slice(2).filter((a) => a !== '--cho-tam');
const want = args.length ? args : Object.keys(FILES);
let bad = 0;
const err = (f, m) => { bad++; console.error('✗', f, m); };

for (const f of want) {
  const prefix = FILES[f];
  let data;
  try { data = require(path.join(__dirname, f + '.js')); } catch (e) { err(f, 'không nạp được: ' + e.message.split('\n')[0]); continue; }
  const ids = Object.keys(MAP).filter((id) => id.startsWith(prefix));
  const seen = new Set();
  for (const tc of data) {
    if (seen.has(tc.id)) err(f, 'trùng ' + tc.id);
    seen.add(tc.id);
    if (!MAP[tc.id]) err(f, 'thừa ' + tc.id);
    for (const key of ['caseName', 'prerequisites', 'testData', 'steps', 'expectedResult', 'coverage']) {
      if (!String(tc[key] || '').trim()) err(f, tc.id + ' thiếu ' + key);
    }
    const nSteps = String(tc.steps).split('\n').filter((l) => /^\d+\. /.test(l)).length;
    for (const m of String(tc.expectedResult).matchAll(/^(\d+)\. /gm)) {
      if (Number(m[1]) > nSteps || Number(m[1]) < 1) err(f, tc.id + ' kỳ vọng bước ' + m[1] + ' nhưng chỉ có ' + nSteps + ' bước');
    }
    if (!/Sau case|CLEANUP|dọn|Dọn|không tạo dữ liệu|Không tạo dữ liệu/.test(tc.steps + tc.expectedResult + tc.prerequisites + tc.testData)) err(f, tc.id + ' không có bước dọn / ghi chú không tạo dữ liệu');
    if ((CHO_TAM ? /undefined|\[object Object\]/ : /undefined|\[object Object\]|Q-NEW-/).test(JSON.stringify(tc))) err(f, tc.id + ' có «undefined» / object / mã câu hỏi tạm lọt vào chữ');
    if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/.test(JSON.stringify(tc))) err(f, tc.id + ' có địa chỉ email (D-04)');
  }
  const missing = ids.filter((id) => !seen.has(id));
  if (missing.length) err(f, 'thiếu ' + missing.length + ': ' + missing.join(', '));
  const order = data.map((x) => x.id).filter((id) => MAP[id]);
  if (order.join() !== ids.filter((id) => seen.has(id)).join()) err(f, 'thứ tự khác plan');
  console.log((missing.length ? '…' : '✓'), f, data.length + '/' + ids.length);
}
process.exit(bad ? 1 : 0);
