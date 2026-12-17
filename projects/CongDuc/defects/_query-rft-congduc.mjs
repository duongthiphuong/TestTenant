import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
let pat = '';
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (m) pat = m[1].trim().replace(/^['"]|['"]$/g, '');
}
const auth = `Basic ${Buffer.from(':' + pat).toString('base64')}`;

const wiql = {
  query: `SELECT [System.Id],[System.Title],[System.State],[System.AssignedTo],[System.ChangedDate]
FROM WorkItems
WHERE [System.TeamProject] = 'Portal'
  AND [System.AreaPath] UNDER 'Portal\\Portal Merit'
  AND [System.State] = 'Ready For Test'
ORDER BY [System.ChangedDate] DESC`,
};

const wiqlRes = await fetch(
  'https://dev.azure.com/bpn25106/Portal/_apis/wit/wiql?api-version=7.1',
  {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: JSON.stringify(wiql),
  },
);
const wiqlJson = await wiqlRes.json();
if (!wiqlRes.ok) {
  console.error(wiqlJson);
  process.exit(1);
}
const ids = (wiqlJson.workItems || []).map((w) => w.id);
console.log('RFT count', ids.length);
if (!ids.length) process.exit(0);

const batch = ids.slice(0, 40).join(',');
const det = await fetch(
  `https://dev.azure.com/bpn25106/_apis/wit/workitems?ids=${batch}&fields=System.Id,System.Title,System.State,System.AssignedTo,System.ChangedDate,System.Tags&api-version=7.1`,
  { headers: { Authorization: auth } },
);
const detJson = await det.json();
for (const wi of detJson.value || []) {
  const f = wi.fields || {};
  console.log(
    `#${wi.id}\t${f['System.State']}\t${f['System.AssignedTo']?.displayName || '—'}\t${f['System.Title']}`,
  );
}
fs.writeFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '_rft-congduc-20261216.json'),
  JSON.stringify(
    (detJson.value || []).map((wi) => ({
      id: wi.id,
      title: wi.fields?.['System.Title'],
      state: wi.fields?.['System.State'],
      assignedTo: wi.fields?.['System.AssignedTo']?.displayName,
      changed: wi.fields?.['System.ChangedDate'],
    })),
    null,
    2,
  ),
);
