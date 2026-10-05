// Kiểm tra bộ case trước khi xuất: đủ trường, tag khớp kỹ thuật, nhóm liền, happy path đầu nhóm,
// không trùng tên, không còn chuỗi «\n» chưa đổi thành xuống dòng, tham chiếu QTxx trỏ tới ID có thật.
// Chạy: node tc-data/kiem-tra.mjs [--draft]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ds from './index.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const loi = [];
const COT = ['group', 'id', 'ref', 'caseName', 'priority', 'prerequisites', 'testData', 'steps', 'expectedResult', 'technique', 'coverage'];
const ids = new Set(ds.map((x) => x.id));

ds.forEach((x, i) => {
  for (const k of COT) if (!x[k]) loi.push(`${x.id} thiếu ${k}`);
  const tag = (x.group.match(/\[([A-Z-]+)\]/) || [])[1];
  if (tag !== x.technique) loi.push(`${x.id} tag nhóm ${tag} ≠ kỹ thuật ${x.technique}`);
  for (const k of ['prerequisites', 'testData', 'steps', 'expectedResult']) {
    if (x[k].includes('\\n')) loi.push(`${x.id} ${k} còn chuỗi \\n`);
    for (const m of x[k].match(/\bQT\d{2,3}\b/g) || []) if (!ids.has(m)) loi.push(`${x.id} ${k} trỏ tới ${m} không tồn tại`);
  }
  if (x.coverage === 'Happy path' && i > 0 && ds[i - 1].group === x.group && ds[i - 1].coverage !== 'Happy path') loi.push(`${x.id} happy path không đứng đầu nhóm`);
});

const daGap = new Set();
let truoc = null;
for (const x of ds) {
  if (x.group !== truoc) {
    if (daGap.has(x.group)) loi.push(`${x.id} nhóm lặp lại không liền: ${x.group}`);
    daGap.add(x.group);
    truoc = x.group;
  }
}
const ten = new Set();
for (const x of ds) {
  if (ten.has(x.caseName)) loi.push(`${x.id} trùng tên`);
  ten.add(x.caseName);
}

const dem = (k) => ds.reduce((m, x) => ((m[x[k]] = (m[x[k]] || 0) + 1), m), {});
console.log('Số case', ds.length, '· số nhóm', daGap.size);
console.log('Priority', dem('priority'));
console.log('Kỹ thuật', dem('technique'));
console.log('Coverage', dem('coverage'));
console.log('PENDING', ds.filter((x) => /PENDING/.test(x.expectedResult)).length,
  '· cần xuất bản (Q-MTTQ-122)', ds.filter((x) => /Q-MTTQ-122/.test(x.prerequisites)).length,
  '· lane security', ds.filter((x) => /Lane security/.test(x.prerequisites)).length);
// --draft: ghi bản nháp cho agent review đọc (xoá sau khi xuất — gen-tc-manual Phase 7.3)
if (process.argv.includes('--draft')) fs.writeFileSync(path.join(here, '..', '.draft_WFCFG.json'), JSON.stringify(ds, null, 1));
if (loi.length) {
  console.log(`\n${loi.length} lỗi:\n` + loi.join('\n'));
  process.exit(1);
}
console.log('Không có lỗi.');
