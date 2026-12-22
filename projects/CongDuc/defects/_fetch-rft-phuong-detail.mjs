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
const ids = [9193, 9195, 9196, 9216, 9217, 9218, 9220, 9222, 9223, 9224, 9227, 9238, 9246, 9250];

const res = await fetch(
  `https://dev.azure.com/bpn25106/_apis/wit/workitems?ids=${ids.join(',')}&$expand=all&api-version=7.1`,
  { headers: { Authorization: auth } },
);
const j = await res.json();
if (!res.ok) {
  console.error(j);
  process.exit(1);
}
const out = [];
for (const wi of j.value || []) {
  const f = wi.fields || {};
  const strip = (html) =>
    String(html || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const row = {
    id: wi.id,
    title: f['System.Title'],
    assigned: f['System.AssignedTo']?.displayName,
    state: f['System.State'],
    description: strip(f['System.Description']).slice(0, 1200),
  };
  out.push(row);
  console.log(`#${row.id} ${row.title}`);
  console.log(row.description.slice(0, 280));
  console.log('---');
}
fs.writeFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '_rft-phuong-detail-20261216.json'),
  JSON.stringify(out, null, 2),
);
