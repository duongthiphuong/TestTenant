import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const requireCjs = createRequire(import.meta.url);
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const admin = new Client('a');
await admin.login('admin', ADMIN_PASS);

const roles = (await admin.json('GET', '/api/identity/roles?MaxResultCount=200')).data?.items || [];
console.log('roles count', roles.length);
console.log(roles.map((r) => r.name).sort().join('\n'));

const asg = await admin.json('GET', '/api/identity/users/assignable-roles');
console.log('\nassignable', (asg.data?.items || asg.data || []).map((r) => r.name || r).sort());

const ous = (await admin.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
console.log('\nBan OUs', ous.filter((o) => /ban dân chủ/i.test(o.displayName || '')).map((o) => o.displayName));

// ban-tinh status
const bt = ((await admin.json('GET', '/api/identity/users?Filter=QA-AUTOTEST-ban-tinh&MaxResultCount=10')).data?.items || [])
  .find((x) => x.userName === 'QA-AUTOTEST-ban-tinh');
if (bt) {
  const rs = ((await admin.json('GET', `/api/identity/users/${bt.id}/roles`)).data?.items || []).map((r) => r.name);
  const ou = ((await admin.json('GET', `/api/identity/users/${bt.id}/organization-units`)).data || []).map((o) => o.displayName);
  console.log('\nban-tinh', { active: bt.isActive, roles: rs, ou });
}

console.log('BASE', BASE);
