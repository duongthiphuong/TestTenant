/**
 * Đặt lại mk QA-AT-* + QA-AUTOTEST-ban-* về MTTQ_QA_PASS (chuẩn QaAt…).
 *   node projects/MTTQ/testcases/luong-moi/dat-lai-mk-qa-20261216.mjs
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

const TARGET = process.env.MTTQ_QA_PASS;
if (!TARGET) {
  console.error('Thiếu MTTQ_QA_PASS trong .env');
  process.exit(1);
}
const OUT = path.join(repo, 'projects/MTTQ/results/luong-moi/20261216-dat-lai-mk');
fs.mkdirSync(OUT, { recursive: true });

const admin = new Client('admin');
if (!(await admin.login('admin', process.env.MTTQ_ADMIN_PASS)).ok) {
  console.error('ADMIN_LOGIN_FAIL');
  process.exit(1);
}

const filters = ['QA-AT-', 'QA-AUTOTEST-ban'];
const seen = new Map();
for (const f of filters) {
  const items =
    (await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(f)}&MaxResultCount=200`))
      .data?.items || [];
  for (const u of items) {
    if (!/^(QA-AT-|QA-AUTOTEST-ban)/i.test(u.userName)) continue;
    seen.set(u.userName, u);
  }
}

const sx = (a) => [...a].sort().join(',');
const ketQua = [];
for (const u of [...seen.values()].sort((a, b) => a.userName.localeCompare(b.userName))) {
  const cur = (await admin.json('GET', `/api/identity/users/${u.id}`)).data;
  const roles = ((await admin.json('GET', `/api/identity/users/${u.id}/roles`)).data?.items || []).map(
    (r) => r.name,
  );
  const ous = (
    (await admin.json('GET', `/api/identity/users/${u.id}/organization-units`)).data || []
  ).map((o) => o.id);
  const put = await admin.json('PUT', `/api/identity/users/${u.id}/change-password`, {
    newPassword: TARGET,
  });
  const sau = (await admin.json('GET', `/api/identity/users/${u.id}`)).data;
  const roles2 = ((await admin.json('GET', `/api/identity/users/${u.id}/roles`)).data?.items || []).map(
    (r) => r.name,
  );
  const ous2 = (
    (await admin.json('GET', `/api/identity/users/${u.id}/organization-units`)).data || []
  ).map((o) => o.id);
  const t = new Client('thu');
  const dangNhap = (await t.login(u.userName, TARGET)).ok;
  const row = {
    user: u.userName,
    http: put.status,
    putOk: put.status < 300 && sau.lastPasswordChangeTime !== cur.lastPasswordChangeTime,
    giuVaiTro: sx(roles2) === sx(roles),
    giuDonVi: sx(ous2) === sx(ous),
    dangNhap,
    soDonVi: ous2.length,
    roles: roles2,
  };
  ketQua.push(row);
  console.log(
    `${row.user} → put=${row.putOk} login=${row.dangNhap} ou=${row.soDonVi} roles=${row.roles.join(',')}`,
  );
}

// Đồng bộ .env MTTQ_QA_PASS
const envPath = path.join(repo, '.env');
let envText = fs.readFileSync(envPath, 'utf8');
if (/^MTTQ_QA_PASS=/m.test(envText)) {
  envText = envText.replace(/^MTTQ_QA_PASS=.*$/m, `MTTQ_QA_PASS=${TARGET}`);
} else {
  envText += `\nMTTQ_QA_PASS=${TARGET}\n`;
}
fs.writeFileSync(envPath, envText);

const hong = ketQua.filter((r) => !(r.putOk && r.giuVaiTro && r.giuDonVi && r.dangNhap));
fs.writeFileSync(
  path.join(OUT, 'REPORT.json'),
  JSON.stringify(
    {
      at: new Date().toISOString(),
      targetHint: 'MTTQ_QA_PASS',
      envUpdated: true,
      total: ketQua.length,
      fail: hong.map((r) => r.user),
      ketQua: ketQua.map(({ user, http, putOk, giuVaiTro, giuDonVi, dangNhap, soDonVi, roles }) => ({
        user,
        http,
        putOk,
        giuVaiTro,
        giuDonVi,
        dangNhap,
        soDonVi,
        roles,
      })),
    },
    null,
    2,
  ),
);
console.log(`Xong ${ketQua.length} TK · lỗi ${hong.length}: ${hong.map((r) => r.user).join(', ') || 'không'}`);
console.log('Đã cập nhật .env MTTQ_QA_PASS');
if (hong.length) process.exitCode = 2;
