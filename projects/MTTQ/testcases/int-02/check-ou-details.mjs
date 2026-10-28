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

const ouMttq = await admin.json('GET', '/api/identity/organization-units/3a2311f2-75c4-428c-99be-c692b7b5d432');
const ouBan = await admin.json('GET', '/api/identity/organization-units/3a23b67a-45e7-0776-4ff9-f267571e7971');

console.log('OU MTTQ:', JSON.stringify(ouMttq.data, null, 2));
console.log('OU BAN:', JSON.stringify(ouBan.data, null, 2));
