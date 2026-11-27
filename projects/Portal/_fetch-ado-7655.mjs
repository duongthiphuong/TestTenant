import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let pat = '';
for (const l of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
  const m = l.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (!m) continue;
  pat = m[1].trim().replace(/^["']|["']$/g, '');
}
if (!pat) {
  console.error('Thiếu AZURE_DEVOPS_PAT');
  process.exit(1);
}
const auth = 'Basic ' + Buffer.from(':' + pat).toString('base64');
const id = 7655;

function strip(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

async function adoJson(url) {
  const res = await fetch(url, {
    headers: {
      Authorization: auth,
      Accept: 'application/json',
    },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${url}\n${text.slice(0, 500)}`);
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`Non-JSON ${res.status} ${url}\n${text.slice(0, 500)}`);
  }
}

const w = await adoJson(
  `https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/${id}?$expand=all&api-version=7.1`,
);
const f = w.fields || {};
const a = f['System.AssignedTo'];
const out = {
  id: w.id,
  state: f['System.State'],
  reason: f['System.Reason'],
  type: f['System.WorkItemType'],
  title: f['System.Title'],
  assigned: (a && (a.uniqueName || a.displayName)) || '',
  created: f['System.CreatedDate'],
  changed: f['System.ChangedDate'],
  resolved: f['Microsoft.VSTS.Common.ResolvedDate'] || '',
  closed: f['Microsoft.VSTS.Common.ClosedDate'] || '',
  tags: f['System.Tags'] || '',
  iteration: f['System.IterationPath'] || '',
  area: f['System.AreaPath'] || '',
  repro: strip(f['Microsoft.VSTS.TCM.ReproSteps'] || f['System.Description'] || '').slice(0, 4000),
  acceptance: strip(f['Microsoft.VSTS.Common.AcceptanceCriteria'] || '').slice(0, 2000),
  relations: (w.relations || []).map((r) => ({
    rel: r.rel,
    url: r.url,
    name: r.attributes && r.attributes.name,
  })),
};

const c = await adoJson(
  `https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/${id}/comments?api-version=7.1-preview.4`,
);
out.comments = (c.comments || []).map((x) => ({
  by: x.createdBy && x.createdBy.displayName,
  date: x.createdDate,
  text: strip(x.text).slice(0, 1200),
}));

console.log(JSON.stringify(out, null, 2));
