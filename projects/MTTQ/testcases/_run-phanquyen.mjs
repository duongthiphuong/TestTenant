import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const admin = (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const qa = (md.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
if (!admin || !qa) {
  console.error('missing pass from account.md');
  process.exit(1);
}
const cwd = path.join(REPO, 'projects/MTTQ/automation/phanquyen');
const child = spawn(process.execPath, ['run-cases.js'], {
  cwd,
  env: { ...process.env, MTTQ_ADMIN_PASS: admin, MTTQ_QA_PASS: qa },
  stdio: 'inherit',
});
child.on('exit', (c) => process.exit(c || 0));
