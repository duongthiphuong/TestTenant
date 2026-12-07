/**
 * Đọc giá trị mặc định form CreateManual theo từng role (không POST tạo HS).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE, parseForm, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const PASS = process.env.MTTQ_QA_PASS;
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS;
const actors = [
  { who: 'ADMIN', user: process.env.MTTQ_ADMIN_USER || 'admin', pass: ADMIN_PASS },
  { who: 'ADMIN_SUPER', user: 'QA-AT-admin-super', pass: PASS },
  { who: 'ADMIN_HDND', user: 'QA-AT-admin-hdnd', pass: PASS },
  { who: 'ADMIN_UBND', user: 'QA-AT-admin-ubnd', pass: PASS },
  { who: 'MTTQ_TINH', user: 'QA-AT-mttq-tinh', pass: PASS },
  { who: 'BAN_TINH', user: 'QA-AUTOTEST-ban-tinh', pass: PASS },
  { who: 'MTTQ_XA', user: 'QA-AT-mttq-xa-a', pass: PASS },
];

const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-do-form-default-createmanual`);
fs.mkdirSync(OUT, { recursive: true });

const interesting = /HandlingLevel|PrimaryOrganization|AssignedOrganization|AreaWard|Status|Source/i;
const rows = [];

for (const actor of actors) {
  const c = new Client(actor.who);
  const login = await c.login(actor.user, actor.pass);
  if (!login.ok) {
    rows.push({ who: actor.who, user: actor.user, login: false, reason: login.reason });
    continue;
  }
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page) || /AccessDenied/i.test(page.finalUrl || '')) {
    rows.push({ who: actor.who, user: actor.user, login: true, denied: true, url: page.finalUrl });
    continue;
  }
  const html = await page.text();
  const f = parseForm(html);
  const fields = {};
  for (const [n, x] of Object.entries(f)) {
    if (!interesting.test(n)) continue;
    let selectedText = null;
    if (x.type === 'select') {
      const sel = (x.options || []).find((o) => o.value === x.value) || (x.options || []).find((o) => o.selected);
      selectedText = sel ? (sel.text || sel.value) : null;
    }
    fields[n] = {
      type: x.type,
      value: x.value ?? '',
      selectedText,
      optionCount: x.options?.length || 0,
      firstNonEmpty: (x.options || []).find((o) => o.value)?.text || null,
    };
  }
  rows.push({ who: actor.who, user: actor.user, login: true, denied: false, fields });
  console.log(`\n=== ${actor.who} (${actor.user}) ===`);
  for (const [n, info] of Object.entries(fields)) {
    console.log(`  ${n}: value=${JSON.stringify(info.value)} text=${JSON.stringify(info.selectedText)} first=${JSON.stringify(info.firstNonEmpty)}`);
  }
}

fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ url: BASE, stamp, rows }, null, 2), 'utf8');
console.log('\nOUT', OUT);
