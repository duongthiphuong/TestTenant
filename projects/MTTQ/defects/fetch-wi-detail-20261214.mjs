import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
let pat = '';
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (m) pat = m[1].trim().replace(/^['"]|['"]$/g, '');
}
const header = `Basic ${Buffer.from(':' + pat).toString('base64')}`;
const ids = process.argv.slice(2).map(Number).filter(Boolean);
for (const id of ids) {
  const r = await fetch(`https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/${id}?api-version=7.1`, {
    headers: { Authorization: header },
  });
  const wi = await r.json();
  const f = wi.fields || {};
  const desc = String(f['Microsoft.VSTS.TCM.ReproSteps'] || f['System.Description'] || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  console.log(`==== #${id} [${f['System.State']}] ====`);
  console.log(f['System.Title']);
  console.log(desc.slice(0, 1500));
  console.log('');
}
