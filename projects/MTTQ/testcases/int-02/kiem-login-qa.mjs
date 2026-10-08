// Kiểm đăng nhập tài khoản QA-AT-* bằng MTTQ_QA_PASS trong .env, từng tài khoản một, dừng ngay ở tài khoản đầu tiên lỗi
// để không đẩy số lần sai lên. Không in mật khẩu.
// node kiem-login-qa.mjs <alias> [<alias> ...]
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

for (const u of process.argv.slice(2)) {
  const r = await new Client(u).login(u, process.env.MTTQ_QA_PASS);
  console.log(JSON.stringify({ alias: u, ok: !!r.ok }));
  if (!r.ok) process.exit(1);
}
