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

const PW = process.env.MTTQ_QA_PASS;
const users = process.argv.slice(2);
if (!users.length) throw new Error('truyền userName');
const admin = new Client('admin');
if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) {
  throw new Error('admin login fail');
}
for (const USER of users) {
  const ds = (await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(USER)}&MaxResultCount=20`)).data?.items || [];
  const u = ds.find((x) => String(x.userName).toLowerCase() === USER.toLowerCase());
  if (!u) { console.log(USER, 'NOT_FOUND'); continue; }
  const cur = (await admin.json('GET', `/api/identity/users/${u.id}`)).data;
  const put = await admin.json('PUT', `/api/identity/users/${u.id}/change-password`, { newPassword: PW });
  const sau = (await admin.json('GET', `/api/identity/users/${u.id}`)).data;
  const t = new Client('thu');
  const login = await t.login(USER, PW);
  console.log(JSON.stringify({
    user: USER,
    http: put.status,
    putOk: put.status < 300 && sau.lastPasswordChangeTime !== cur.lastPasswordChangeTime,
    dangNhap: login.ok,
  }));
}
