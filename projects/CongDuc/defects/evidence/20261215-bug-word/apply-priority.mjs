/**
 * Set Microsoft.VSTS.Common.Priority theo chuẩn board Portal Merit:
 * 1 = Cao · 2 = Trung bình (mặc định đa số bug CongDuc) · 3 = Thấp hơn · 4 = Rất thấp
 */
import fs from 'fs';

const ROOT = 'C:/Users/qctec/Downloads/QC';
const env = fs.readFileSync(ROOT + '/.env', 'utf8');
let pat = '';
for (const d of env.split(/\r?\n/)) {
  const m = d.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (!m) continue;
  pat = m[1].trim().replace(/^["']|["']$/g, '');
}
const auth = 'Basic ' + Buffer.from(':' + pat).toString('base64');

/** @type {{id:number, priority:number, label:string}[]} */
const plan = [
  { id: 9221, priority: 2, label: 'Trung bình — Việt hóa nhiều màn, ảnh hưởng rộng' },
  { id: 9237, priority: 2, label: 'Trung bình — date picker nhiều form/filter' },
  { id: 9261, priority: 2, label: 'Trung bình — theme EN + dropdown che thao tác' },
  { id: 9260, priority: 3, label: 'Thấp — UX layout form thêm user mobile' },
  { id: 9262, priority: 3, label: 'Thấp — mũi tên dropdown lệch vị trí' },
];

async function setPriority(id, priority) {
  const url = `https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/${id}?api-version=7.1`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: auth,
      'Content-Type': 'application/json-patch+json',
    },
    body: JSON.stringify([
      {
        op: 'add',
        path: '/fields/Microsoft.VSTS.Common.Priority',
        value: priority,
      },
    ]),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`#${id} → ${res.status} ${json.message || JSON.stringify(json)}`);
  return json.fields['Microsoft.VSTS.Common.Priority'];
}

for (const row of plan) {
  const p = await setPriority(row.id, row.priority);
  console.log(`#${row.id} Priority=${p} · ${row.label}`);
}
