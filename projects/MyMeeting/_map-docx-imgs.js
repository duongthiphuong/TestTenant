const fs = require('fs');
const path = require('path');
const base = path.join(__dirname, '_extract_updated', 'word');
const xml = fs.readFileSync(path.join(base, 'document.xml'), 'utf8');
const rels = fs.readFileSync(path.join(base, '_rels', 'document.xml.rels'), 'utf8');
const map = {};
for (const m of rels.matchAll(/Id="(rId\d+)"[^>]*Target="media\/([^"]+)"/g)) {
  map[m[1]] = m[2];
}
const parts = xml.split(/<w:p[ >]/);
const hits = [];
for (const p of parts) {
  const texts = [...p.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((x) => x[1]).join('');
  const blips = [...p.matchAll(/r:embed="(rId\d+)"/g)].map((x) => map[x[1]] || x[1]);
  if (!texts.trim() && !blips.length) continue;
  if (/11\.|Hình|Duyệt|dashboard|Trang chủ|tóm tắt|04|Hoàn thành|Trợ lý/i.test(texts) || blips.length) {
    hits.push({ t: texts.slice(0, 140), imgs: blips });
  }
}
console.log(JSON.stringify(hits, null, 2));
