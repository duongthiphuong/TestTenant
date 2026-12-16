import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const reportPath = path.join(repo, 'projects/MTTQ/results/luong-moi/202612161136-flow26-p0/REPORT.json');
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));

const admin = new Client('admin');
const lr = await admin.login('admin', process.env.MTTQ_ADMIN_PASS);
if (!lr.ok) throw new Error(lr.reason);

const out = [];
for (const id of report.made) {
  const r = await admin.json('POST', `/api/app/petition/${id}/soft-delete`, {
    reason: 'QA-AUTOTEST dọn FLOW26 P0 20261216',
  });
  const g = await admin.json('GET', `/api/app/petition/${id}`);
  out.push({ id, del: r.status, deleted: g.data?.isDeleted, code: g.data?.petitionId });
  console.log(id, 'del', r.status, 'deleted', g.data?.isDeleted, g.data?.petitionId);
}
fs.writeFileSync(
  path.join(repo, 'projects/MTTQ/results/luong-moi/202612161136-flow26-p0/CLEANUP-RETRY.json'),
  JSON.stringify(out, null, 2),
);
const remain = out.filter((x) => x.deleted !== true);
console.log('CLEANUP remain=', remain.length);
if (remain.length) process.exit(2);
