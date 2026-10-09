// Kiểm bộ TC wave 4 so với w4-plan (R-53): đủ ID, không thừa, không trùng, trường bắt buộc có nội dung, kỳ vọng trỏ đúng số bước.
//   node projects/HKG/testcases/imeeting/tc-data/w4-check.js [tlc|tlt|qtp|tlp|gcn ...]
const path = require('path');
const { MAP } = require('./_w4');

const FILES = { tlc: 'HKG_TLC_', tlt: 'HKG_TLT_', qtp: 'HKG_QTP_', tlp: 'HKG_TLP_', gcn: 'HKG_GCN_' };
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(FILES);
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
    if (!/Sau case|CLEANUP|dọn|Dọn/.test(tc.steps + tc.expectedResult + tc.prerequisites)) err(f, tc.id + ' không có bước dọn');
    if (/nguoi choi|khong dau/i.test(tc.caseName)) err(f, tc.id + ' nghi không dấu');
  }
  const missing = ids.filter((id) => !seen.has(id));
  if (missing.length) err(f, 'thiếu ' + missing.length + ': ' + missing.join(', '));
  // giữ đúng thứ tự plan
  const order = data.map((t) => t.id).filter((id) => MAP[id]);
  if (order.join() !== ids.filter((id) => seen.has(id)).join()) err(f, 'thứ tự khác plan');
  console.log((missing.length ? '·' : '✓'), f, data.length + '/' + ids.length);
}
process.exit(bad ? 1 : 0);
