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

const candidates = [
  '/api/app/unit-level',
  '/api/app/administrative-unit',
  '/api/app/organization-unit-level',
  '/api/app/organization-unit-ward',
  '/api/app/organization-unit-mapping',
  '/api/app/unit-mapping',
  '/api/app/area',
  '/api/app/province',
  '/api/app/petition-category',
  '/api/app/petition-category-group',
  '/api/app/status-config',
  '/api/app/citizen-voice-organization-unit',
  '/api/app/petition/create-manual-init',
  '/api/app/petition/form-options'
];

for (const c of candidates) {
  const r = await admin.json('GET', c);
  if (r.status !== 404) {
    console.log(`Endpoint ${c} -> ${r.status}`);
  }
}
