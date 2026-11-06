/**
 * Kiểm tra tài khoản dân còn login được trước batch MuMu.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const requireCjs = createRequire(import.meta.url);
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN = (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA = (md.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const candidates = ['QA-AUTOTEST-dan-A', 'QA-AUTOTEST-dan-mumu-43021193'];

const admin = new Client('admin');
const aOk = await admin.login('admin', ADMIN);
console.log(JSON.stringify({ BASE, adminOk: aOk, qaPassPresent: !!QA }, null, 2));

const list = await admin.json('GET', '/api/identity/users?Filter=QA-AUTOTEST-dan&MaxResultCount=30');
const items = (list.data?.items || []).map((u) => ({
  userName: u.userName,
  isActive: u.isActive,
  phoneNumber: u.phoneNumber ? '***' : null,
  id: u.id,
}));
console.log('danUsers', JSON.stringify(items, null, 2));

for (const u of candidates) {
  const c = new Client('dan');
  const lo = await c.login(u, QA);
  console.log('login', u, lo);
}
