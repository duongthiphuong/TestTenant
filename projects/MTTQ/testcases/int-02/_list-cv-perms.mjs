import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const { plain } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));
const html = fs.readFileSync(path.join(repo, 'projects/MTTQ/results/phanquyen/_tmp-admin-super-perms.html'), 'utf8');
const labs = [...html.matchAll(/name="(Groups\[1\]\.Permissions\[\d+\]\.IsGranted)"([^>]*)>[\s\S]*?<label[^>]*>([\s\S]*?)<\/label>/gi)]
  .map((m) => ({ name: m[1], checked: /\bchecked\b/i.test(m[2]), label: plain(m[3]).trim() }));
console.log('CV perms', labs.length);
for (const x of labs) console.log(`${x.checked ? '[x]' : '[ ]'} ${x.label}`);
