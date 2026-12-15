import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../');
// fix: evidence/20261215 -> evidence -> defects -> CongDuc -> projects -> need QC
const ROOT = 'C:/Users/qctec/Downloads/QC';
const env = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
let pat = '';
for (const d of env.split(/\r?\n/)) {
  const m = d.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (!m) continue;
  pat = m[1].trim().replace(/^["']|["']$/g, '');
}
const auth = 'Basic ' + Buffer.from(':' + pat).toString('base64');

async function get(ids) {
  const fields = [
    'System.Id',
    'System.Title',
    'System.State',
    'Microsoft.VSTS.Common.Priority',
    'Microsoft.VSTS.Common.Severity',
    'System.WorkItemType',
    'System.AreaPath',
  ].join(',');
  const url = `https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems?ids=${ids.join(',')}&fields=${encodeURIComponent(fields)}&api-version=7.1`;
  const res = await fetch(url, { headers: { Authorization: auth } });
  const json = await res.json();
  return json.value || [];
}

async function wiqlSample() {
  const body = {
    query: `SELECT [System.Id] FROM WorkItems
      WHERE [System.TeamProject] = 'Portal'
        AND [System.AreaPath] UNDER 'Portal\\Portal Merit'
        AND [Microsoft.VSTS.Common.Priority] <> ''
      ORDER BY [System.ChangedDate] DESC`,
  };
  const res = await fetch(
    'https://dev.azure.com/bpn25106/Portal/_apis/wit/wiql?api-version=7.1&$top=40',
    {
      method: 'POST',
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  );
  const json = await res.json();
  return (json.workItems || []).map((w) => w.id);
}

const sampleIds = await wiqlSample();
console.log('sample with Priority set:', sampleIds.length);
const sample = await get(sampleIds.slice(0, 25));
const dist = {};
for (const it of sample) {
  const p = it.fields['Microsoft.VSTS.Common.Priority'];
  const s = it.fields['Microsoft.VSTS.Common.Severity'] || '-';
  const key = `P${p}|${s}`;
  dist[key] = (dist[key] || 0) + 1;
  console.log(
    '#' + it.id,
    'P=' + p,
    'S=' + s,
    '|',
    (it.fields['System.Title'] || '').slice(0, 65)
  );
}
console.log('dist', dist);

const ours = await get([9221, 9237, 9260, 9261, 9262]);
console.log('--- OURS ---');
for (const it of ours) {
  console.log(
    '#' + it.id,
    'P=' + (it.fields['Microsoft.VSTS.Common.Priority'] ?? '-'),
    'S=' + (it.fields['Microsoft.VSTS.Common.Severity'] ?? '-'),
    '|',
    (it.fields['System.Title'] || '').slice(0, 65)
  );
}
