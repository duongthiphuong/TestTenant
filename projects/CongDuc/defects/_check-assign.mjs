import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const env = fs.readFileSync(path.join(repo, '.env'), 'utf8');
let pat = '';
for (const dong of env.split(/\r?\n/)) {
  const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (!m) continue;
  pat = m[1].trim().replace(/^["']|["']$/g, '');
}
const auth = Buffer.from(':' + pat).toString('base64');
const ids = [9221, 9237, 9260, 9261, 9262];
const url = `https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems?ids=${ids.join(',')}&fields=System.Id,System.Title,System.AssignedTo,System.State&api-version=7.1`;
const res = await fetch(url, { headers: { Authorization: 'Basic ' + auth } });
const json = await res.json();
for (const it of json.value || []) {
  console.log(
    '#' + it.id,
    it.fields['System.State'],
    '|',
    it.fields['System.AssignedTo']?.displayName || '(none)',
    '|',
    it.fields['System.Title'].slice(0, 70)
  );
}
