import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const servicePath = path.join(
  root,
  'results',
  '_discover-tao-anh-2026-12-08T08-31-59',
  'ai-studio-service.js'
);
const outDir = path.join(root, 'results', '_discover-tao-nhac-bundle-extract');
fs.mkdirSync(outDir, { recursive: true });
const s = fs.readFileSync(servicePath, 'utf8');

const paths = new Set();
for (const m of s.matchAll(/\$\{i\}\/([A-Za-z0-9_\-/${}]+)/g)) {
  paths.add('/api/v1/ai-studio/' + m[1]);
}
for (const m of s.matchAll(/`\$\{i\}\/([^`]+)`/g)) {
  paths.add('/api/v1/ai-studio/' + m[1]);
}

fs.writeFileSync(path.join(outDir, 'endpoints-from-i.txt'), [...paths].sort().join('\n'));

// Pretty-print function bodies that mention music
const musicFns = [];
const reFn = /function ([A-Za-z0-9_]+)\(([^)]*)\)\{([\s\S]*?)\n(?=function |class |export |const |var |let |$)/g;
// fallback: slice around music
let idx = 0;
while ((idx = s.indexOf('music', idx)) >= 0) {
  musicFns.push(s.slice(Math.max(0, idx - 120), Math.min(s.length, idx + 220)).replace(/\s+/g, ' '));
  idx += 5;
}
fs.writeFileSync(path.join(outDir, 'music-context.txt'), musicFns.join('\n---\n'));

// Also dump whole service pretty-ish by splitting on function
fs.writeFileSync(path.join(outDir, 'service-raw.js'), s);
console.log([...paths].sort().join('\n'));
console.log('music hits', musicFns.length);
