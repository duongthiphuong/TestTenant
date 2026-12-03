'use strict';
const fs = require('fs');
const path = require('path');
const p = path.join(__dirname, 'record-ho-so-kien-nghi.js');
const snip = fs.readFileSync(path.join(__dirname, '_scenes-v5-snip.js'), 'utf8');
let s = fs.readFileSync(p, 'utf8');
const start = s.indexOf("timings.push(await sync('01'");
const end = s.indexOf('  } catch (e) {');
if (start < 0 || end < 0) throw new Error('markers missing ' + start + ' ' + end);
s = s.slice(0, start) + snip.trimEnd() + '\n' + s.slice(end);
s = s.replace('timings.length >= 25', 'timings.length >= 24');
s = s.replace(
  "notes: 'v3: data thật, tìm mã, đính kèm, hover/click đủ, phân loại trước CK, CK+mail, pause 2s cuối; ReceivedAt=hôm nay'",
  "notes: 'v5: ≤5 phút · 28 cảnh · scroll giữa · chuột tới trước · ReceivedAt=hôm nay'",
);
fs.writeFileSync(p, s);
console.log('patched', p, 'len', s.length);
