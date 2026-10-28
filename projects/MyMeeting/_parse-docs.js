const fs = require('fs');
const path = require('path');

const base = __dirname;

function decode(t) {
  return t
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractParas(xmlPath) {
  const xml = fs.readFileSync(xmlPath, 'utf8');
  const paras = xml.split(/<\/w:p>/);
  const results = [];
  for (let i = 0; i < paras.length; i++) {
    const p = paras[i];
    const texts = [...p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]);
    const text = decode(texts.join(''));
    if (!text.trim()) continue;
    const hasYellowHL = /<w:highlight\s+w:val="yellow"/.test(p);
    const hasYellowShd = /w:fill="FFFF00"/i.test(p) || /w:fill="FFFF99"/i.test(p);
    const hlMatch = [...p.matchAll(/<w:highlight\s+w:val="([^"]+)"/g)].map((m) => m[1]);
    const drawingCount = (p.match(/<w:drawing>/g) || []).length;
    const blips = [...p.matchAll(/r:embed="(rId\d+)"/g)].map((m) => m[1]);
    results.push({
      i,
      text,
      hasYellowHL,
      hasYellowShd,
      hlMatch,
      drawingCount,
      blips,
    });
  }
  return results;
}

function loadRels(relsPath) {
  if (!fs.existsSync(relsPath)) return {};
  const xml = fs.readFileSync(relsPath, 'utf8');
  const map = {};
  for (const m of xml.matchAll(/Id="(rId\d+)"[^>]*Target="([^"]+)"/g)) {
    map[m[1]] = m[2];
  }
  return map;
}

const gp = extractParas(path.join(base, '_extract_gp', 'word', 'document.xml'));
const ds = extractParas(path.join(base, '_extract_ds', 'word', 'document.xml'));
const gpRels = loadRels(path.join(base, '_extract_gp', 'word', '_rels', 'document.xml.rels'));
const dsRels = loadRels(path.join(base, '_extract_ds', 'word', '_rels', 'document.xml.rels'));

const yellow = gp.filter((r) => r.hasYellowHL || r.hasYellowShd);
console.log('=== YELLOW PARAS in GP:', yellow.length, '===\n');
yellow.forEach((r) => {
  console.log('---p' + r.i + (r.drawingCount ? ' drawings=' + r.drawingCount : '') + '---');
  console.log(r.text.slice(0, 800));
  console.log('');
});

console.log('\n=== ALL HIGHLIGHT VALUES IN GP ===');
const allHL = new Set();
gp.forEach((r) => r.hlMatch.forEach((v) => allHL.add(v)));
console.log([...allHL]);

console.log('\n=== HINH / FIGURE mentions with Chen anh ===\n');
const chen = gp.filter((r) => /Chèn ảnh|chen anh|ảnh chụp màn hình|Hình\s*\d+/i.test(r.text));
chen.forEach((r) => {
  const mark = r.hasYellowHL || r.hasYellowShd ? ' [YELLOW]' : '';
  console.log('p' + r.i + mark + ': ' + r.text.slice(0, 400));
});

console.log('\n=== HINH 18 CONTEXT ===\n');
gp.forEach((r, idx) => {
  if (/Hình\s*18\b|Hinh\s*18\b/i.test(r.text)) {
    for (let j = Math.max(0, idx - 2); j <= Math.min(gp.length - 1, idx + 20); j++) {
      const x = gp[j];
      const mark = x.hasYellowHL || x.hasYellowShd ? ' [Y]' : '';
      const d = x.drawingCount ? ' [img]' : '';
      console.log((j === idx ? '>>>' : '   ') + 'p' + x.i + mark + d + ': ' + x.text.slice(0, 350));
    }
    console.log('');
  }
});

console.log('\n=== DS DOC STRUCTURE (all paras) ===\n');
ds.forEach((r) => {
  const imgs = r.blips.map((id) => dsRels[id] || id).join(',');
  const d = r.drawingCount ? ' [imgs:' + imgs + ']' : '';
  console.log('p' + r.i + d + ': ' + r.text.slice(0, 250));
});

fs.writeFileSync(
  path.join(base, '_parse-out.json'),
  JSON.stringify(
    {
      yellowCount: yellow.length,
      yellow: yellow.map((r) => ({ i: r.i, text: r.text, hl: r.hlMatch })),
      chenAnh: chen.map((r) => ({
        i: r.i,
        yellow: r.hasYellowHL || r.hasYellowShd,
        text: r.text,
      })),
      dsOutline: ds.map((r) => ({
        i: r.i,
        text: r.text,
        imgs: r.blips.map((id) => dsRels[id]),
      })),
    },
    null,
    2
  )
);
console.log('\nWrote _parse-out.json');
