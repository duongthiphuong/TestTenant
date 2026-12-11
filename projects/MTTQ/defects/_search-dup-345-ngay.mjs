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
const header = { Authorization: `Basic ${Buffer.from(':' + pat).toString('base64')}`, 'Content-Type': 'application/json' };

async function query(text) {
  const wiql = {
    query: `SELECT [System.Id],[System.Title],[System.State]
            FROM WorkItems
            WHERE [System.TeamProject] = 'Portal'
              AND ([System.Title] CONTAINS '${text}' OR [System.Description] CONTAINS '${text}')
            ORDER BY [System.ChangedDate] DESC`,
  };
  const res = await fetch('https://dev.azure.com/bpn25106/Portal/_apis/wit/wiql?api-version=7.1', {
    method: 'POST',
    headers: header,
    body: JSON.stringify(wiql),
  });
  const body = await res.json();
  const ids = (body.workItems || []).slice(0, 20).map((w) => w.id);
  if (!ids.length) return { text, status: res.status, matches: [] };
  const details = await fetch(`https://dev.azure.com/bpn25106/_apis/wit/workitems?ids=${ids.join(',')}&fields=System.Id,System.Title,System.State&api-version=7.1`, { headers: header });
  const data = await details.json();
  return {
    text,
    status: res.status,
    matches: (data.value || []).map((wi) => ({ id: wi.id, title: wi.fields['System.Title'], state: wi.fields['System.State'] })),
  };
}

const out = [];
for (const text of ['ngày nộp kết quả', 'TC_IMP_345', 'sớm hơn ngày tiếp nhận', 'Ngày nộp nhỏ hơn']) {
  out.push(await query(text));
}
console.log(JSON.stringify(out, null, 2));
