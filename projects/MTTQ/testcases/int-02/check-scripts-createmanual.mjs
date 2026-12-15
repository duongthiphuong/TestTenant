import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const html = fs.readFileSync(
  path.join(repo, 'projects/MTTQ/results/_probe/temp_mttq_createmanual.html'),
  'utf8',
);

const sIdx = html.indexOf('<script');
const scripts = [];
let pos = 0;
while (true) {
  const start = html.indexOf('<script', pos);
  if (start < 0) break;
  const end = html.indexOf('</script>', start);
  if (end < 0) break;
  scripts.push(html.slice(start, end + 9));
  pos = end + 9;
}
console.log('Total scripts in page:', scripts.length);
for (const s of scripts) {
  if (s.includes('AreaWardId') || s.includes('PrimaryOrganizationUnit') || s.includes('HandlingLevel') || s.includes('CreateManual')) {
    console.log('--- SCRIPT ---');
    console.log(s.slice(0, 1000));
  }
}
