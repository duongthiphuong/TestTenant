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
const list = await admin.json('GET', '/api/identity/users?Filter=QA-AUTOTEST-ban-tinh&MaxResultCount=10');
const u = list.data?.items?.find((x) => x.userName === 'QA-AUTOTEST-ban-tinh');
console.log('User:', u?.id, u?.userName);
const roles = await admin.json('GET', `/api/identity/users/${u.id}/roles`);
console.log('Roles:', roles.data?.items?.map((r) => r.name));
const ous = await admin.json('GET', `/api/identity/users/${u.id}/organization-units`);
console.log('OUs:', ous.data?.map((o) => ({ id: o.id, displayName: o.displayName })));

// Also check what OUs exist in the entire system
const allOus = await admin.json('GET', '/api/identity/organization-units?MaxResultCount=1000');
console.log('All OUs count:', allOus.data?.items?.length);
console.log('All OUs names:', allOus.data?.items?.map((o) => o.displayName));

// Check how MTTQ_TINH is configured
const listMttq = await admin.json('GET', '/api/identity/users?Filter=QA-AT-mttq-tinh&MaxResultCount=10');
const uMttq = listMttq.data?.items?.find((x) => x.userName === 'QA-AT-mttq-tinh');
const ousMttq = await admin.json('GET', `/api/identity/users/${uMttq.id}/organization-units`);
console.log('MTTQ_TINH OUs:', ousMttq.data?.map((o) => ({ id: o.id, displayName: o.displayName })));
