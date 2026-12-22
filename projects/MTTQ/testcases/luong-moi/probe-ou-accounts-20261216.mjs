/**
 * Đo OU/role gắn tài khoản dùng FLOW26 — không mutate.
 *   node projects/MTTQ/testcases/luong-moi/probe-ou-accounts-20261216.mjs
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
const { Client, BASE } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const PASS_QA = process.env.MTTQ_QA_PASS;
const PASS_ADMIN = process.env.MTTQ_ADMIN_PASS;
const OUT = path.join(repo, 'projects/MTTQ/results/luong-moi/20261216-probe-ou');
fs.mkdirSync(OUT, { recursive: true });

const USERS = [
  { alias: 'QA-AT-mttq-phuong-thuc-phan', expectOu: /Thục Phán/i, expectRole: /MTTQ/i, pass: PASS_QA },
  { alias: 'QA-AT-hdnd-phuong-thuc-phan', expectOu: /Thục Phán/i, expectRole: /HDND/i, pass: PASS_QA },
  { alias: 'QA-AT-ubnd-phuong-thuc-phan', expectOu: /Thục Phán/i, expectRole: /UBND/i, pass: PASS_QA },
  { alias: 'QA-AT-mttq-xa-a', expectOu: /Đình Phong|Thục Phán/i, expectRole: /MTTQ/i, pass: PASS_QA },
  { alias: 'QA-AT-hdnd-xa-a', expectOu: /.+/i, expectRole: /HDND/i, pass: PASS_QA },
  { alias: 'QA-AT-ubnd-xa-a', expectOu: /.+/i, expectRole: /UBND/i, pass: PASS_QA },
  { alias: 'QA-AT-mttq-tinh', expectOu: /tỉnh/i, expectRole: /MTTQ/i, pass: PASS_QA },
  { alias: 'QA-AT-hdnd-tinh', expectOu: /tỉnh/i, expectRole: /HDND/i, pass: PASS_QA },
  { alias: 'QA-AT-ubnd-tinh', expectOu: /tỉnh/i, expectRole: /UBND/i, pass: PASS_QA },
  { alias: 'QA-AUTOTEST-ban-tinh', expectOu: /Ban dân chủ/i, expectRole: /BAN|Ban/i, pass: PASS_QA },
  { alias: 'QA-AT-so-xaydung', expectOu: /Sở/i, expectRole: /SO|Sở/i, pass: PASS_QA },
  { alias: 'QA-AT-songanh', expectOu: /Sở/i, expectRole: /.+/i, pass: PASS_QA },
];

function pickOuNames(cfg) {
  const cu = cfg?.currentUser || {};
  const keys = Object.keys(cu);
  // ABP đôi khi để ou trong extraProperties / organizationUnits
  const raw =
    cu.organizationUnits ||
    cu.ou ||
    cu.extraProperties?.OrganizationUnits ||
    cu.extraProperties?.organizationUnits ||
    null;
  if (Array.isArray(raw)) {
    return raw.map((x) => (typeof x === 'string' ? x : x.displayName || x.name || x.code || JSON.stringify(x)));
  }
  return [];
}

async function probe(user, pass) {
  const c = new Client(user);
  const lr = await c.login(user, pass);
  if (!lr.ok) return { user, login: false, reason: lr.reason };
  const cfgR = await c.json('GET', '/api/abp/application-configuration');
  const cfg = cfgR.data || {};
  const cu = cfg.currentUser || {};
  const roles = cu.roles || [];
  let ouNames = pickOuNames(cfg);

  // Fallback: identity users me / organization-units
  let ouApi = null;
  const me = await c.json('GET', '/api/identity/my-profile');
  const ou1 = await c.json('GET', '/api/identity/users/organization-units');
  const ou2 = await c.json('GET', `/api/identity/users/${cu.id}/organization-units`);
  if (ou1.ok && ou1.data) ouApi = ou1.data;
  else if (ou2.ok && ou2.data) ouApi = ou2.data;

  if ((!ouNames || !ouNames.length) && ouApi) {
    const items = ouApi.items || ouApi || [];
    if (Array.isArray(items)) {
      ouNames = items.map((x) => x.displayName || x.name || x.code || String(x.id || x));
    }
  }

  return {
    user,
    login: true,
    userName: cu.userName,
    roles,
    ouNames,
    ouApiStatus: { ou1: ou1.status, ou2: ou2.status, me: me.status },
    cfgKeys: Object.keys(cu),
  };
}

const rows = [];
for (const u of USERS) {
  const r = await probe(u.alias, u.pass);
  let verdict = 'UNKNOWN';
  let note = '';
  if (!r.login) {
    verdict = 'LOGIN_FAIL';
    note = r.reason || 'login fail';
  } else {
    const ouOk = (r.ouNames || []).some((n) => u.expectOu.test(n));
    const roleOk = (r.roles || []).some((n) => u.expectRole.test(n));
    if (!r.ouNames?.length) {
      verdict = 'OU_EMPTY';
      note = `roles=${(r.roles || []).join(',')} · không đọc được OU từ API`;
    } else if (ouOk && roleOk) {
      verdict = 'OK';
      note = `OU=${r.ouNames.join(' | ')}`;
    } else if (ouOk && !roleOk) {
      verdict = 'OU_OK_ROLE_LECH';
      note = `OU=${r.ouNames.join(' | ')} roles=${r.roles.join(',')}`;
    } else {
      verdict = 'OU_LECH';
      note = `OU=${r.ouNames.join(' | ')} (kỳ vọng ~${u.expectOu}) roles=${r.roles.join(',')}`;
    }
  }
  const row = { ...u, ...r, verdict, note };
  rows.push(row);
  console.log(`${u.alias} → ${verdict} · ${note}`);
}

// Đối chứng: tạo HS XA Thục Phán, xem 3 account Thục Phán có đọc được không
const admin = new Client('admin');
await admin.login('admin', PASS_ADMIN);
const { extractToken, parseForm } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const page = await admin.get('/admin/Petitions/CreateManual');
const html = await page.text();
const f = parseForm(html);
const p = {};
for (const [n, x] of Object.entries(f)) {
  if (['submit', 'button', 'file'].includes(x.type)) continue;
  p[n] = x.value ?? '';
  if (x.type === 'select' && !p[n] && !/PrimaryOrganization/i.test(n)) {
    const o = (x.options || []).find((o) => o.value && !/^(--|—|chọn)/i.test(String(o.text || '')));
    if (o) p[n] = o.value;
  }
}
const t = Date.now();
Object.assign(p, {
  'Input.SenderFullName': 'QA-AUTOTEST probe OU',
  'Input.SenderPhone': '0900555666',
  'Input.SenderEmail': `qa-probe-ou-${t}@example.com`,
  'Input.SenderAddress': 'QA-AUTOTEST',
  'Input.Content': `QA-AUTOTEST probe OU ${t}`,
  'Input.Proposal': 'QA-AUTOTEST',
  'Input.SourceNote': 'QA-AUTOTEST probe-ou-accounts',
  'Input.PrimaryOrganizationUnitId': '',
  __RequestVerificationToken: extractToken(html),
});
const lv = f['Input.HandlingLevel']?.options?.find((x) => String(x.value).toUpperCase() === 'XA');
if (lv) p['Input.HandlingLevel'] = lv.value;
const ward = f['Input.AreaWardId']?.options?.find((o) => /Thục Phán/i.test(o.text || ''));
if (ward) p['Input.AreaWardId'] = ward.value;
const res = await admin.postMultipart('/admin/Petitions/CreateManual', p, {
  Referer: `${BASE}/admin/Petitions/CreateManual`,
});
const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
let holder = null;
const access = [];
if (id) {
  const g = await admin.json('GET', `/api/app/petition/${id}`);
  holder = g.data?.assignedOrganizationUnitName;
  for (const alias of [
    'QA-AT-mttq-phuong-thuc-phan',
    'QA-AT-hdnd-phuong-thuc-phan',
    'QA-AT-ubnd-phuong-thuc-phan',
  ]) {
    const c = new Client(alias);
    const okLogin = (await c.login(alias, PASS_QA)).ok;
    if (!okLogin) {
      access.push({ alias, login: false });
      continue;
    }
    const v = await c.json('GET', `/api/app/petition/${id}`);
    access.push({
      alias,
      login: true,
      http: v.status,
      canSee: v.status >= 200 && v.status < 300,
      msg: v.data?.error?.message || '',
    });
  }
  // chuyển sang HĐND rồi đo lại HĐND
  const mttq = new Client('QA-AT-mttq-phuong-thuc-phan');
  await mttq.login('QA-AT-mttq-phuong-thuc-phan', PASS_QA);
  const view = await mttq.json('GET', `/api/app/petition/${id}`);
  const act = (view.data?.availableActions || []).find(
    (a) => !/BACK|CANCEL|RETURN|Hủy|Trả kết quả|Xử lý ngay/i.test(`${a.code} ${a.label}`),
  );
  let afterHolder = null;
  let afterAccess = [];
  if (act) {
    await mttq.json('POST', `/api/app/petition-workflow/execute-transition/${id}`, {
      actionCode: act.code,
      note: 'QA-AUTOTEST probe OU chuyen',
      expectedPositionVersion: view.data?.positionVersion,
    });
    const g2 = await admin.json('GET', `/api/app/petition/${id}`);
    afterHolder = g2.data?.assignedOrganizationUnitName;
    for (const alias of ['QA-AT-hdnd-phuong-thuc-phan', 'QA-AT-mttq-phuong-thuc-phan']) {
      const c = new Client(alias);
      await c.login(alias, PASS_QA);
      const v = await c.json('GET', `/api/app/petition/${id}`);
      afterAccess.push({ alias, http: v.status, canSee: v.status >= 200 && v.status < 300 });
    }
  }
  await admin.json('POST', `/api/app/petition/${id}/soft-delete`, { reason: 'QA-AUTOTEST dọn probe OU' });
  const verify = await admin.json('GET', `/api/app/petition/${id}`);
  fs.writeFileSync(
    path.join(OUT, 'access-check.json'),
    JSON.stringify(
      {
        id,
        holder,
        accessAtMttq: access,
        transferredWith: act?.code,
        afterHolder,
        afterAccess,
        deleted: verify.data?.isDeleted,
      },
      null,
      2,
    ),
  );
}

const report = { at: new Date().toISOString(), base: BASE, rows, accessFile: 'access-check.json' };
fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
const md = [
  '# Probe OU tài khoản FLOW26 — 2026-12-16',
  '',
  `| Alias | Verdict | Ghi chú |`,
  `|---|---|---|`,
  ...rows.map((r) => `| ${r.alias} | **${r.verdict}** | ${(r.note || '').replace(/\|/g, '/')} |`),
  '',
];
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md.join('\n'));
console.log('Wrote', OUT);
