const fs = require('fs');
const path = require('path');
const base = path.join(__dirname, '_extract_final', 'word');
const xml = fs.readFileSync(path.join(base, 'document.xml'), 'utf8');
const rels = fs.readFileSync(path.join(base, '_rels', 'document.xml.rels'), 'utf8');
const map = {};
for (const m of rels.matchAll(/Id="(rId\d+)"[^>]*Target="media\/([^"]+)"/g)) map[m[1]] = m[2];
const parts = xml.split(/<w:p[ >]/);
let n = 0;
const items = {};
for (const p of parts) {
  const t = [...p.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((x) => x[1]).join('');
  const b = [...p.matchAll(/r:embed="(rId\d+)"/g)].map((x) => map[x[1]]);
  const m = t.match(/^(\d+)\.\s*11\./);
  if (m) {
    n = parseInt(m[1], 10);
    items[n] = items[n] || { title: t, imgs: [] };
  }
  if (b.length && n) {
    items[n] = items[n] || { title: '', imgs: [] };
    for (const f of b) if (!items[n].imgs.includes(f)) items[n].imgs.push(f);
  }
}
fs.writeFileSync(path.join(__dirname, '_final-img-map.json'), JSON.stringify(items, null, 2));
console.log(JSON.stringify(items, null, 2));
