const fs = require('fs');
const path = require('path');

const xml = fs.readFileSync(path.join(__dirname, '_extract_fb', 'word', 'document.xml'), 'utf8');

function decode(t) {
  return t
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

const paras = xml.split(/<\/w:p>/);
const lines = [];
for (let i = 0; i < paras.length; i++) {
  const p = paras[i];
  const texts = [...p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]);
  const text = decode(texts.join('')).trim();
  if (!text) continue;
  const highlight = [...p.matchAll(/<w:highlight\s+w:val="([^"]+)"/g)].map((m) => m[1]);
  const color = [...p.matchAll(/<w:color\s+w:val="([^"]+)"/g)].map((m) => m[1]);
  const bold = /<w:b\/>|<w:b\s/.test(p);
  const drawings = (p.match(/<w:drawing>/g) || []).length;
  lines.push({ i, text, highlight, color, bold, drawings });
}

fs.writeFileSync(path.join(__dirname, '_feedback-paras.json'), JSON.stringify(lines, null, 2));

console.log('=== ALL PARAS ===\n');
lines.forEach((l) => {
  const marks = [];
  if (l.highlight.length) marks.push('HL:' + l.highlight.join(','));
  if (l.color.length) marks.push('C:' + [...new Set(l.color)].join(','));
  if (l.drawings) marks.push('IMG:' + l.drawings);
  console.log('p' + l.i + (marks.length ? ' [' + marks.join(' ') + ']' : '') + ': ' + l.text);
});
