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

const p = await admin.get('/admin/Identity/OrganizationUnits');
const html = await p.text();
const probeDir = path.join(repo, 'projects/MTTQ/results/_probe');
fs.mkdirSync(probeDir, { recursive: true });
fs.writeFileSync(path.join(probeDir, 'temp_ou_page.html'), html, 'utf8');
console.log('OU page status:', p.status, 'HTML length:', html.length);
// check if there is any custom modal or script for assigning wards/units
const scripts = html.match(/<script[\s\S]*?<\/script>/gi) || [];
for (const s of scripts) {
  if (/ward|area|dia-ban|organization/i.test(s)) {
    console.log('Script match:', s.slice(0, 300));
  }
}
