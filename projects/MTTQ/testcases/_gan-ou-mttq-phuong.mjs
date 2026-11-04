/**
 * Gán lại OU «Ủy ban MTTQ Việt Nam Phường Thục Phán» cho QA-AT-mttq-phuong-thuc-phan
 * (members API đang thiếu account này — fixture trôi).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const { Client } = createRequire(import.meta.url)(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const USER = 'QA-AT-mttq-phuong-thuc-phan';
const OU_NAME = 'Ủy ban MTTQ Việt Nam Phường Thục Phán';

const admin = new Client('gan');
await admin.login('admin', ADMIN_PASS);

const ous = (await admin.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
const ou = ous.find((o) => (o.displayName || '') === OU_NAME);
if (!ou) throw new Error(`OU not found: ${OU_NAME}`);

const users = (await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(USER)}&MaxResultCount=10`)).data?.items || [];
const u = users.find((x) => x.userName === USER);
if (!u) throw new Error(`user not found: ${USER}`);

const cur = (await admin.json('GET', `/api/identity/users/${u.id}`)).data;
const put = await admin.json('PUT', `/api/identity/users/${u.id}`, {
  ...cur,
  password: undefined,
  organizationUnitIds: [ou.id],
  roleNames: cur.roleNames?.length ? cur.roleNames : ['MTTQ_XA_PHUONG'],
});
console.log('PUT', put.status);

const members = (
  await admin.json('GET', `/api/identity/organization-units/${ou.id}/members?MaxResultCount=50`)
).data?.items || [];
console.log(
  'members now',
  members.map((m) => m.userName),
  'hasUser=',
  members.some((m) => m.userName === USER),
);
if (!members.some((m) => m.userName === USER)) process.exit(1);
