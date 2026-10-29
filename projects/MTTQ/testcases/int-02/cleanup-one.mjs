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
const admin = new Client('admin');
await admin.login('admin', process.env.MTTQ_ADMIN_PASS);
const id = '3a248a05-2d32-841b-c8c3-77c9d043fa80';
const r = await admin.json('POST', `/api/app/petition/${id}/soft-delete`, { reason: 'QA-AUTOTEST cleanup' });
console.log('Soft delete status:', r.status);
const c = await admin.json('GET', `/api/app/petition/${id}`);
console.log('isDeleted:', c.data?.isDeleted);
