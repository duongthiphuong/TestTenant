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

const swag = await admin.json('GET', '/swagger/v1/swagger.json');
console.log('Status of swagger:', swag.status);
if (swag.status === 200) {
  const paths = Object.keys(swag.data?.paths || {});
  console.log('Total paths in swagger:', paths.length);
  const matched = paths.filter(p => /unit|ward|area|organization|territory|dia-ban/i.test(p));
  console.log('Matched paths:', matched);
}


