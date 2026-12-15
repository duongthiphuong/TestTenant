'use strict';
const { TEST_CASES, count, lastId } = require('./gen-satui');

function validate(tcs) {
  const re = /^SATUI_(\d{3})$/;
  const names = new Set();
  let prev = 0;
  for (const t of tcs) {
    const m = t.id.match(re);
    if (!m) throw new Error(`ID sai: ${t.id}`);
    const n = Number(m[1]);
    if (n !== prev + 1) throw new Error(`ID không liên tục: ${t.id} sau ${prev}`);
    prev = n;
    if (names.has(t.caseName)) throw new Error(`Trùng tên: ${t.caseName}`);
    names.add(t.caseName);
    for (const k of ['group', 'caseName', 'priority', 'prerequisites', 'steps', 'expectedResult', 'technique', 'coverage']) {
      if (!t[k]) throw new Error(`${t.id} thiếu ${k}`);
    }
  }
  const byScreen = {};
  for (const t of tcs) {
    const mid = (t.group.match(/^(M\d+)/) || [])[1] || '?';
    byScreen[mid] = (byScreen[mid] || 0) + 1;
  }
  return { count: tcs.length, lastId, byScreen };
}

if (require.main === module) {
  console.log(JSON.stringify(validate(TEST_CASES), null, 2));
}

module.exports = { TEST_CASES, validate };
