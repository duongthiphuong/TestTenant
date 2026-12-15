'use strict';
const uc01 = require('./uc01-uc03');
const uc04 = require('./uc04-uc08');
const uc09 = require('./uc09-uc13');

const TEST_CASES = [...uc01, ...uc04, ...uc09];

function validate(tcs) {
  const reBase = /^SAT_(\d+)$/;
  const reSup = /^SAT_(\d+)_(\d+)$/;
  const bases = [];
  const names = new Set();
  for (const t of tcs) {
    if (names.has(t.caseName)) throw new Error(`Trùng tên: ${t.caseName}`);
    names.add(t.caseName);
    for (const k of ['group', 'id', 'caseName', 'priority', 'prerequisites', 'steps', 'expectedResult', 'technique', 'coverage']) {
      if (t[k] == null || t[k] === '') throw new Error(`${t.id} thiếu ${k}`);
    }
    const mSup = t.id.match(reSup);
    const mBase = t.id.match(reBase);
    if (mSup) {
      bases.push({ id: t.id, n: Number(mSup[1]), sup: true });
    } else if (mBase) {
      bases.push({ id: t.id, n: Number(mBase[1]), sup: false });
    } else {
      throw new Error(`ID sai format: ${t.id}`);
    }
  }
  const onlyBase = bases.filter((b) => !b.sup).map((b) => b.n);
  for (let i = 0; i < onlyBase.length; i++) {
    if (onlyBase[i] !== i + 1) {
      throw new Error(`ID gốc không liên tục tại SAT_${String(onlyBase[i]).padStart(2, '0')} (kỳ vọng ${i + 1})`);
    }
  }
  return {
    count: tcs.length,
    base: onlyBase.length,
    supplements: bases.filter((b) => b.sup).map((b) => b.id),
    groups: new Set(tcs.map((t) => t.group)).size,
  };
}

if (require.main === module) {
  const v = validate(TEST_CASES);
  console.log(JSON.stringify({ ok: true, ...v }, null, 2));
}

module.exports = { TEST_CASES, validate };
