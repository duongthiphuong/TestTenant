import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const envTxt = fs.readFileSync(path.join(repo, '.env'), 'utf8');
let pat = '';
for (const line of envTxt.split(/\r?\n/)) {
  const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (m) pat = m[1].trim().replace(/^['"]|['"]$/g, '');
}
const res = await fetch('https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/9215?$expand=relations&api-version=7.1', {
  headers: { Authorization: `Basic ${Buffer.from(':' + pat).toString('base64')}` },
});
const wi = await res.json();
const desc = String(wi.fields?.['System.Description'] || '');
console.log(JSON.stringify({
  status: res.status,
  id: wi.id,
  type: wi.fields?.['System.WorkItemType'],
  title: wi.fields?.['System.Title'],
  area: wi.fields?.['System.AreaPath'],
  iteration: wi.fields?.['System.IterationPath'],
  state: wi.fields?.['System.State'],
  attachments: (wi.relations || []).filter((r) => r.rel === 'AttachedFile').map((r) => r.attributes?.name || r.attributes?.comment),
  hasPassword: /password|mật khẩu|AZURE_DEVOPS_PAT/i.test(desc),
  descHead: desc.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 900),
}, null, 2));
