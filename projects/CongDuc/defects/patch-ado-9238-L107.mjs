import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const { loadRouting } = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));

let noiDung = fs.readFileSync(path.join(repo, '.env'), 'utf8');
let pat = '';
for (const dong of noiDung.split(/\r?\n/)) {
  const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (!m) continue;
  pat = m[1].trim();
  if ((pat.startsWith('"') && pat.endsWith('"')) || (pat.startsWith("'") && pat.endsWith("'"))) pat = pat.slice(1, -1);
}
const org = loadRouting().org;
const header = `Basic ${Buffer.from(':' + pat).toString('base64')}`;

const get = await fetch(`https://dev.azure.com/${org}/Portal/_apis/wit/workitems/9238?api-version=7.1`, {
  headers: { Authorization: header },
});
const wi = await get.json();
if (!get.ok) throw new Error(JSON.stringify(wi).slice(0, 300));
let desc = wi.fields['System.Description'] || '';
desc = desc.replaceAll('MANUAL-L-102', 'MANUAL-L-107');
const res = await fetch(`https://dev.azure.com/${org}/Portal/_apis/wit/workitems/9238?api-version=7.1`, {
  method: 'PATCH',
  headers: { Authorization: header, 'Content-Type': 'application/json-patch+json' },
  body: JSON.stringify([{ op: 'replace', path: '/fields/System.Description', value: desc }]),
});
const j = await res.json();
if (!res.ok) throw new Error(JSON.stringify(j).slice(0, 300));
console.log('patched #9238 → MANUAL-L-107');
