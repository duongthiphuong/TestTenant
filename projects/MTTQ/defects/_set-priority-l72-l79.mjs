/**
 * Priority: tính năng = 2, UI/UX/localization = 3
 * L-72..L-79 → ADO #9074..#9081
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const envTxt = fs.readFileSync(path.join(repo, '.env'), 'utf8');
let pat = '';
let org = 'bpn25106';
for (const line of envTxt.split(/\r?\n/)) {
  const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (m) pat = m[1].trim().replace(/^['"]|['"]$/g, '');
  const o = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_ORG\s*=\s*(.*)$/);
  if (o) org = o[1].trim().replace(/^['"]|['"]$/g, '');
}
if (!pat) throw new Error('Missing AZURE_DEVOPS_PAT');
const auth = `Basic ${Buffer.from(':' + pat).toString('base64')}`;

// 2 = tính năng / hành vi nghiệp vụ; 3 = UI · UX · localization · cosmetic
const items = [
  { id: 9074, l: 'L-72', priority: 3, why: 'UI droplist option rỗng' },
  { id: 9075, l: 'L-73', priority: 3, why: 'UI thiếu * / message nhãn' },
  { id: 9076, l: 'L-74', priority: 2, why: 'tính năng: lưu trùng báo sai' },
  { id: 9077, l: 'L-75', priority: 2, why: 'tính năng: điều hướng danh sách đã xóa' },
  { id: 9078, l: 'L-76', priority: 3, why: 'UX confirm rời form' },
  { id: 9079, l: 'L-77', priority: 3, why: 'UI nút thừa/trùng' },
  { id: 9080, l: 'L-78', priority: 3, why: 'localization chuỗi rỗng' },
  { id: 9081, l: 'L-79', priority: 2, why: 'tính năng: Xóa bộ lọc không reset droplist' },
];

const results = [];
for (const it of items) {
  // đọc field hiện tại
  const getUrl = `https://dev.azure.com/${org}/Portal/_apis/wit/workitems/${it.id}?api-version=7.1&$expand=none`;
  const curRes = await fetch(getUrl, { headers: { Authorization: auth } });
  const curTxt = await curRes.text();
  if (!curRes.ok) throw new Error(`GET #${it.id}: ${curRes.status} ${curTxt}`);
  const cur = JSON.parse(curTxt);
  const before = cur.fields?.['Microsoft.VSTS.Common.Priority'];

  const patchUrl = `https://dev.azure.com/${org}/Portal/_apis/wit/workitems/${it.id}?api-version=7.1`;
  const res = await fetch(patchUrl, {
    method: 'PATCH',
    headers: { Authorization: auth, 'Content-Type': 'application/json-patch+json' },
    body: JSON.stringify([
      { op: 'add', path: '/fields/Microsoft.VSTS.Common.Priority', value: it.priority },
    ]),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`PATCH #${it.id}: ${res.status} ${text}`);
  const j = JSON.parse(text);
  const after = j.fields?.['Microsoft.VSTS.Common.Priority'];
  results.push({ ...it, before, after });
  console.log(`${it.l} #${it.id}: Priority ${before ?? '∅'} → ${after} (${it.why})`);
}

fs.writeFileSync(
  path.join(repo, 'projects/MTTQ/defects/evidence/L-72-ui-bat-buoc/set-priority.json'),
  JSON.stringify({ at: new Date().toISOString(), results }, null, 2),
  'utf8',
);
