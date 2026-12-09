import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const s = fs.readFileSync(
  path.join(root, 'results', '_discover-tao-anh-2026-12-08T08-31-59', 'ai-studio-service.js'),
  'utf8'
);
const marker = ['post(', '`', '${i}/music', '`'].join('');
let from = 0;
const hits = [];
while (true) {
  const i = s.indexOf(marker, from);
  if (i < 0) break;
  hits.push(s.slice(Math.max(0, i - 1000), i + 200));
  from = i + marker.length;
}
const out = path.join(root, 'results', '_discover-tao-nhac-2026-12-09T10-26-14', 'post-music-create.txt');
fs.writeFileSync(out, hits.join('\n\n====\n\n'));
console.log('hits', hits.length);
console.log(hits[0]?.slice(0, 1200));
