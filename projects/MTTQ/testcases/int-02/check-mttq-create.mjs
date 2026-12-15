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
const { Client, parseForm } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const c = new Client('mttq-tinh');
await c.login('QA-AT-mttq-tinh', process.env.MTTQ_QA_PASS);
const p = await c.get('/admin/Petitions/CreateManual');
const html = await p.text();
const probeDir = path.join(repo, 'projects/MTTQ/results/_probe');
fs.mkdirSync(probeDir, { recursive: true });
fs.writeFileSync(path.join(probeDir, 'temp_mttq_createmanual.html'), html, 'utf8');
console.log('Status:', p.status, 'HTML length:', html.length);
console.log('Alert in MTTQ page:', html.includes('Không có đơn vị nào'));
const f = parseForm(html);
console.log('Form fields for MTTQ:', Object.keys(f));
console.log('HandlingLevel:', f['Input.HandlingLevel']?.options);
