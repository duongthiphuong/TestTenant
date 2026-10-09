// Ghi bản nháp từng sheet wave 5 ra ../.draft_w5_<sheet>.json cho Jordan review (Phase 5). Dùng: node w5-draft.js [mp plq plb plp]
const fs = require('fs');
const path = require('path');
const sheets = process.argv.slice(2).length ? process.argv.slice(2) : ['mp', 'plq', 'plb', 'plp'];
for (const s of sheets) {
  const cases = require('./' + s);
  const out = path.join(__dirname, '..', '.draft_w5_' + s + '.json');
  fs.writeFileSync(out, JSON.stringify(cases, null, 1), 'utf8');
  console.log(s, cases.length, '→', path.relative(process.cwd(), out));
}
