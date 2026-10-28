const fs = require('fs');
const path = require('path');
const base = path.join(__dirname, '_extract_updated', 'word');
const xml = fs.readFileSync(path.join(base, 'document.xml'), 'utf8');
const rels = fs.readFileSync(path.join(base, '_rels', 'document.xml.rels'), 'utf8');
const map = {};
for (const m of rels.matchAll(/Id="(rId\d+)"[^>]*Target="media\/([^"]+)"/g)) map[m[1]] = m[2];
const parts = xml.split(/<w:p[ >]/);
let n = 0;
for (const p of parts) {
  const t = [...p.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((x) => x[1]).join('');
  const b = [...p.matchAll(/r:embed="(rId\d+)"/g)].map((x) => map[x[1]]);
  if (/^\d+\.\s*11\./.test(t)) {
    n = parseInt(t, 10);
    console.log('ITEM', n, t.slice(0, 90));
  }
  if (b.length) console.log('  img', b.join(','), 'near', t.slice(0, 60) || '(image para)');
}
