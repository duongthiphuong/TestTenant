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

const pWards = await admin.json('GET', '/api/app/ward?MaxResultCount=5');
console.log('GET /api/app/ward:', pWards.status, pWards.data?.items?.[0]);

const pUnit = await admin.json('GET', '/api/app/organization-unit?MaxResultCount=5');
console.log('GET /api/app/organization-unit:', pUnit.status);

const pCat = await admin.get('/admin/Catalog/Wards');
console.log('GET /admin/Catalog/Wards:', pCat.status);
