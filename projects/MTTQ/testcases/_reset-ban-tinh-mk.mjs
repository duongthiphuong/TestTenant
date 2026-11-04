/**
 * Reset MK QA-AUTOTEST-ban-tinh về MTTQ_QA_PASS / QaAtTest@2026 rồi verify login.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const requireCjs = createRequire(import.meta.url);
const { Client } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = process.env.MTTQ_QA_PASS || (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const USER = 'QA-AUTOTEST-ban-tinh';

const admin = new Client('reset-ban');
const login = await admin.login('admin', ADMIN_PASS);
if (!login.ok) throw new Error(`admin login fail: ${login.reason}`);

const list = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(USER)}&MaxResultCount=10`);
const u = (list.data?.items || []).find((x) => x.userName === USER);
if (!u) {
  console.error('USER_NOT_FOUND', list.status, list.data);
  process.exit(2);
}
console.log('found', { id: u.id, userName: u.userName, isActive: u.isActive });

const put = await admin.json('PUT', `/api/identity/users/${u.id}/change-password`, { newPassword: QA_PASS });
console.log('change-password', put.status, put.data || put.error || '');

// ensure active
if (u.isActive === false) {
  const cur = await admin.json('GET', `/api/identity/users/${u.id}`);
  const body = { ...(cur.data || u), isActive: true, password: undefined };
  const act = await admin.json('PUT', `/api/identity/users/${u.id}`, body);
  console.log('reactivate', act.status);
}

const ban = new Client('verify-ban');
const v = await ban.login(USER, QA_PASS);
console.log('verifyLogin', v);
if (!v.ok) process.exit(1);
console.log('OK —', USER, 'login được với QA_PASS');
