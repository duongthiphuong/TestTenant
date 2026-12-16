/**
 * Đọc OU gắn user qua admin API — đối chứng FLOW26.
 *   node projects/MTTQ/testcases/luong-moi/probe-ou-admin-20261216.mjs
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
const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const OUT = path.join(repo, 'projects/MTTQ/results/luong-moi/20261216-probe-ou');
fs.mkdirSync(OUT, { recursive: true });

const EXPECT = [
  { alias: 'QA-AT-mttq-phuong-thuc-phan', expectOu: /Thục Phán/i, expectRole: /MTTQ/i },
  { alias: 'QA-AT-hdnd-phuong-thuc-phan', expectOu: /Thục Phán/i, expectRole: /HDND/i },
  { alias: 'QA-AT-ubnd-phuong-thuc-phan', expectOu: /Thục Phán/i, expectRole: /UBND/i },
  { alias: 'QA-AT-mttq-xa-a', expectOu: /Đình Phong|Thục Phán|xã|phường/i, expectRole: /MTTQ/i },
  { alias: 'QA-AT-hdnd-xa-a', expectOu: /Đình Phong|Thục Phán|xã|phường/i, expectRole: /HDND/i },
  { alias: 'QA-AT-ubnd-xa-a', expectOu: /Đình Phong|Thục Phán|xã|phường/i, expectRole: /UBND/i },
  { alias: 'QA-AT-mttq-tinh', expectOu: /tỉnh|MTTQ/i, expectRole: /MTTQ/i },
  { alias: 'QA-AT-hdnd-tinh', expectOu: /tỉnh|HĐND|HDND/i, expectRole: /HDND/i },
  { alias: 'QA-AT-ubnd-tinh', expectOu: /tỉnh|UBND/i, expectRole: /UBND/i },
  { alias: 'QA-AUTOTEST-ban-tinh', expectOu: /Ban|dân chủ/i, expectRole: /BAN|Ban|DC/i },
  { alias: 'QA-AT-so-xaydung', expectOu: /Sở|xây/i, expectRole: /SO|Sở|SONGANH/i },
  { alias: 'QA-AT-songanh', expectOu: /Sở|ngành/i, expectRole: /.+/i },
];

const admin = new Client('admin');
const lr = await admin.login('admin', process.env.MTTQ_ADMIN_PASS);
if (!lr.ok) {
  console.error('ADMIN_LOGIN_FAIL', lr);
  process.exit(1);
}

const rows = [];
for (const e of EXPECT) {
  const list = await admin.json(
    'GET',
    `/api/identity/users?Filter=${encodeURIComponent(e.alias)}&MaxResultCount=50`,
  );
  const items = list.data?.items || [];
  const u =
    items.find((x) => String(x.userName).toLowerCase() === e.alias.toLowerCase()) || null;
  if (!u) {
    const row = { alias: e.alias, found: false, verdict: 'USER_NOT_FOUND', note: 'không thấy user' };
    rows.push(row);
    console.log(`${e.alias} → USER_NOT_FOUND`);
    continue;
  }
  const ouR = await admin.json('GET', `/api/identity/users/${u.id}/organization-units`);
  const raw = ouR.data;
  const arr = Array.isArray(raw) ? raw : raw?.items || [];
  const ous = arr.map((o) => ({
    id: o.id,
    displayName: o.displayName || o.name || '',
    code: o.code || '',
  }));
  const rolesR = await admin.json('GET', `/api/identity/users/${u.id}/roles`);
  const rolesRaw = rolesR.data?.items || rolesR.data || [];
  const roles = (Array.isArray(rolesRaw) ? rolesRaw : []).map((r) => r.name || r);
  const ouNames = ous.map((o) => o.displayName).filter(Boolean);
  const ouOk = ouNames.some((n) => e.expectOu.test(n));
  const roleOk = roles.some((n) => e.expectRole.test(String(n)));
  let verdict = 'UNKNOWN';
  let note = `OU=${ouNames.join(' | ') || '(none)'} · roles=${roles.join(',')}`;
  if (!ouNames.length) verdict = 'OU_EMPTY';
  else if (ouOk && roleOk) verdict = 'OK';
  else if (ouOk && !roleOk) verdict = 'OU_OK_ROLE_LECH';
  else if (!ouOk && roleOk) verdict = 'OU_LECH';
  else verdict = 'OU_ROLE_LECH';

  const row = {
    alias: e.alias,
    found: true,
    userId: u.id,
    userName: u.userName,
    isActive: u.isActive,
    ous,
    roles,
    ouHttp: ouR.status,
    verdict,
    note,
  };
  rows.push(row);
  console.log(`${e.alias} → ${verdict} · ${note}`);
}

fs.writeFileSync(path.join(OUT, 'admin-ou.json'), JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
const md = [
  '# Admin probe OU — 2026-12-16',
  '',
  `| Alias | Verdict | OU / Role |`,
  `|---|---|---|`,
  ...rows.map((r) => `| ${r.alias} | **${r.verdict}** | ${(r.note || '').replace(/\|/g, '/')} |`),
  '',
];
fs.writeFileSync(path.join(OUT, 'ADMIN-OU.md'), md.join('\n'));
console.log('Wrote', OUT);
