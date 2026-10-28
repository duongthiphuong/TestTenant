const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const DOC = path.join(__dirname, 'Giai phap ky thuat Goi thau 08.docx');
const DIR = path.join(__dirname, '_diagnose_gp');

if (fs.existsSync(DIR)) fs.rmSync(DIR, { recursive: true, force: true });
fs.mkdirSync(DIR);

// expand via powershell
const ps = path.join(__dirname, '_diag-expand.ps1');
fs.writeFileSync(
  ps,
  `
$ErrorActionPreference='Stop'
Copy-Item -LiteralPath ${JSON.stringify(DOC)} -Destination ${JSON.stringify(path.join(__dirname, '_diag.zip'))} -Force
Expand-Archive -LiteralPath ${JSON.stringify(path.join(__dirname, '_diag.zip'))} -DestinationPath ${JSON.stringify(DIR)} -Force
`
);
execFileSync('powershell', ['-NoProfile', '-File', ps], { stdio: 'inherit' });

const names = [];
function walk(d, prefix = '') {
  for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
    const rel = prefix ? prefix + '/' + ent.name : ent.name;
    if (ent.isDirectory()) walk(path.join(d, ent.name), rel);
    else names.push(rel.replace(/\\/g, '/'));
  }
}
walk(DIR);
console.log('entries', names.length);
console.log('has [Content_Types].xml', names.includes('[Content_Types].xml'));
console.log('has word/document.xml', names.includes('word/document.xml'));
console.log('backslash paths', names.filter((n) => n.includes('\\')).length);

const docXml = fs.readFileSync(path.join(DIR, 'word', 'document.xml'), 'utf8');
console.log('xml length', docXml.length);
console.log('starts with', docXml.slice(0, 80));
console.log('ends with', docXml.slice(-80));
console.log('chen left', (docXml.match(/Chèn ảnh/g) || []).length);
console.log('QA-UI', (docXml.match(/QA-UI-/g) || []).length);

// well-formedness: count tags
const openP = (docXml.match(/<w:p[\s>]/g) || []).length;
const closeP = (docXml.match(/<\/w:p>/g) || []).length;
console.log('w:p open/close', openP, closeP);
const openDraw = (docXml.match(/<w:drawing>/g) || []).length;
const closeDraw = (docXml.match(/<\/w:drawing>/g) || []).length;
console.log('drawing open/close', openDraw, closeDraw);

// check rels for dangling qa images
const rels = fs.readFileSync(path.join(DIR, 'word', '_rels', 'document.xml.rels'), 'utf8');
const targets = [...rels.matchAll(/Target="media\/([^"]+)"/g)].map((m) => m[1]);
const missing = targets.filter((t) => !fs.existsSync(path.join(DIR, 'word', 'media', t)));
console.log('media rels', targets.length, 'missing files', missing.slice(0, 10));

// check first QA drawing fragment for required namespaces on root
const root = docXml.match(/<w:document[^>]*>/);
console.log('root', root && root[0].slice(0, 300));
const hasPic = /xmlns:pic=/.test(docXml) || /xmlns:pic=/.test(root?.[0] || '');
console.log('pic ns on root?', /xmlns:pic=/.test(docXml.slice(0, 2000)));
console.log('a ns?', /xmlns:a=/.test(docXml.slice(0, 2000)));
console.log('wp ns?', /xmlns:wp=/.test(docXml.slice(0, 2000)));

// find unescaped & in bad places near QA
const badAmp = [...docXml.matchAll(/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g)];
console.log('bare & count', badAmp.length);
