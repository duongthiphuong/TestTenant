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
const { Client, parseForm } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const admin = new Client('admin');
await admin.login('admin', process.env.MTTQ_ADMIN_PASS);

const list = await admin.json('GET', '/api/identity/users?Filter=QA-AUTOTEST-ban-tinh&MaxResultCount=10');
const u = list.data?.items?.find((x) => x.userName === 'QA-AUTOTEST-ban-tinh');
console.log('User id:', u.id);

const cur = (await admin.json('GET', `/api/identity/users/${u.id}`)).data;
const curRoles = (await admin.json('GET', `/api/identity/users/${u.id}/roles`)).data?.items?.map((r) => r.name) || [];

const OU_BAN = '3a23b67a-45e7-0776-4ff9-f267571e7971';
const OU_MTTQ = '3a2311f2-75c4-428c-99be-c692b7b5d432';

console.log('Gán thêm OU MTTQ tỉnh cho QA-AUTOTEST-ban-tinh...');
const putRes = await admin.json('PUT', `/api/identity/users/${u.id}`, {
  ...cur,
  password: undefined,
  roleNames: curRoles,
  organizationUnitIds: [OU_BAN, OU_MTTQ],
  extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
});
console.log('PUT status:', putRes.status);

// Verify OUs
const verifiedOus = (await admin.json('GET', `/api/identity/users/${u.id}/organization-units`)).data;
console.log('Verified OUs:', verifiedOus?.map((o) => o.displayName));

// Test login as ban-tinh and check CreateManual page
const c = new Client('ban-tinh');
await c.login('QA-AUTOTEST-ban-tinh', process.env.MTTQ_QA_PASS);
const p = await c.get('/admin/Petitions/CreateManual');
const html = await p.text();
console.log('CreateManual page status:', p.status, 'HTML length:', html.length);
console.log('Alert in page:', html.includes('Không có đơn vị nào có địa bàn'));
const f = parseForm(html);
console.log('Form parsed fields count:', Object.keys(f).length);
if (Object.keys(f).length > 0) {
  console.log('HandlingLevel:', f['Input.HandlingLevel']?.options);
  console.log('THÀNH CÔNG: Màn hình tạo thủ công đã mở được đầy đủ form!');
}
