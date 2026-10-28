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

const r1 = await admin.json('GET', '/api/app/petition/create-manual-init');
console.log('create-manual-init error:', JSON.stringify(r1.data, null, 2));

const r2 = await admin.json('GET', '/api/app/petition/form-options');
console.log('form-options error:', JSON.stringify(r2.data, null, 2));

const rUnit = await admin.json('GET', '/api/app/unit-level');
console.log('unit-level data:', JSON.stringify(rUnit.data, null, 2));
