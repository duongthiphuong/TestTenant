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
const { Client, BASE, extractToken, parseForm } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const c = new Client('ban-tinh');
const r = await c.login('QA-AUTOTEST-ban-tinh', process.env.MTTQ_QA_PASS);
console.log('Login:', r.ok);
const page = await c.get('/admin/Petitions/CreateManual');
console.log('Status:', page.status, 'URL:', page.finalUrl);
const html = await page.text();
const cIdx = html.indexOf('class="lpx-content"');
console.log('lpx-content snippet:');
console.log(html.slice(cIdx, cIdx + 3000));



