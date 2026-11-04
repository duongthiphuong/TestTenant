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

const md = fs.readFileSync(path.join(repo, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const PW_MD = (md.match(/Mật khẩu chung cho toàn bộ \d+ tài khoản `QA-AT-\*`:\s*`([^`]+)`/) || [])[1];
const PW_ENV = process.env.MTTQ_QA_PASS;
console.log('PW_MD length', PW_MD?.length, 'PW_ENV length', PW_ENV?.length, 'same=', PW_MD === PW_ENV);

const users = ['QA-AT-mttq-tinh', 'QA-AT-mttq-xa-a', 'QA-AUTOTEST-ban-tinh'];
for (const u of users) {
  for (const [label, pw] of [['ENV', PW_ENV], ['MD', PW_MD]]) {
    const c = new Client(u + label);
    const r = await c.login(u, pw);
    console.log(u, label, r.ok ? 'OK' : 'FAIL');
  }
}
