import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const { loadRouting } = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));
const id = Number(process.argv[2] || 9105);
let noiDung = fs.readFileSync(path.join(repo, '.env'), 'utf8');
let pat = '';
for (const dong of noiDung.split(/\r?\n/)) {
  const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (!m) continue;
  pat = m[1].trim();
  if ((pat.startsWith('"') && pat.endsWith('"')) || (pat.startsWith("'") && pat.endsWith("'"))) pat = pat.slice(1, -1);
}
const org = loadRouting().org;
const h = 'Basic ' + Buffer.from(':' + pat).toString('base64');
const res = await fetch(`https://dev.azure.com/${org}/Portal/_apis/wit/workItems/${id}?api-version=7.1`, {
  headers: { Authorization: h },
});
const wi = await res.json();
console.log(JSON.stringify({ id: wi.id, state: wi.fields?.['System.State'], title: wi.fields?.['System.Title'] }, null, 2));
