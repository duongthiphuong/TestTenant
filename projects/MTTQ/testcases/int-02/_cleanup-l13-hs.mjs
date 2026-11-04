import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const id = '3a24aca8-a81e-1d5f-fefb-e8d0f59c001d';
const admin = new Client('admin');
await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS);
const soft = await admin.json('POST', `/api/app/petition/${id}/soft-delete`, { reason: 'QA-AUTOTEST dọn L-13 recheck 2026-11-02' });
const again = await admin.json('GET', `/api/app/petition/${id}`);
console.log(JSON.stringify({ soft: soft.status, isDeleted: again.data?.isDeleted, code: again.data?.petitionId }, null, 2));
