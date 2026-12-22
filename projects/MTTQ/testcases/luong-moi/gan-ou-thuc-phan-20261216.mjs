/**
 * Gán OU HĐND/UBND Phường Thục Phán cho 2 TK đang thiếu.
 *   node projects/MTTQ/testcases/luong-moi/gan-ou-thuc-phan-20261216.mjs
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

const PLAN = [
  {
    user: 'QA-AT-hdnd-phuong-thuc-phan',
    role: 'HDND_XA_PHUONG',
    ouMatch: (n) => /HĐND/i.test(n) && /Thục Phán/i.test(n),
  },
  {
    user: 'QA-AT-ubnd-phuong-thuc-phan',
    role: 'UBND_XA_PHUONG',
    ouMatch: (n) => /UBND/i.test(n) && /Thục Phán/i.test(n) && !/MTTQ/i.test(n),
  },
];

const admin = new Client('admin');
if (!(await admin.login('admin', process.env.MTTQ_ADMIN_PASS)).ok) {
  console.error('ADMIN_LOGIN_FAIL');
  process.exit(1);
}

const ous =
  (await admin.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
const thucPhan = ous.filter((o) => /Thục Phán/i.test(o.displayName || ''));
console.log('OU Thục Phán trên hệ:');
for (const o of thucPhan) console.log(`  · ${o.displayName}`);

const rows = [];
for (const p of PLAN) {
  const ou = ous.find((o) => p.ouMatch(o.displayName || ''));
  const list = await admin.json(
    'GET',
    `/api/identity/users?Filter=${encodeURIComponent(p.user)}&MaxResultCount=20`,
  );
  const u = (list.data?.items || []).find((x) => x.userName === p.user);
  if (!ou || !u) {
    const row = { user: p.user, ok: false, note: !ou ? 'không tìm OU' : 'không tìm user' };
    rows.push(row);
    console.log(`${p.user} → FAIL · ${row.note}`);
    continue;
  }
  const cur = (await admin.json('GET', `/api/identity/users/${u.id}`)).data;
  const put = await admin.json('PUT', `/api/identity/users/${u.id}`, {
    ...cur,
    password: undefined,
    roleNames: [p.role],
    organizationUnitIds: [ou.id],
    extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
  });
  const gan = (await admin.json('GET', `/api/identity/users/${u.id}/organization-units`)).data || [];
  const arr = Array.isArray(gan) ? gan : gan.items || [];
  const ok = arr.some((o) => o.id === ou.id);
  const row = {
    user: p.user,
    ok,
    http: put.status,
    ou: ou.displayName,
    ousNow: arr.map((o) => o.displayName),
  };
  rows.push(row);
  console.log(`${p.user} → ${ok ? 'OK' : 'FAIL'} · ${ou.displayName} · http=${put.status}`);
}

// Đối chứng nhanh: tạo HS → chuyển B2_B3 → HĐND đọc được?
const PASS_QA = process.env.MTTQ_QA_PASS;
const { extractToken, parseForm, BASE } = require(path.join(
  repo,
  'projects/MTTQ/automation/lib/client.js',
));
const page = await admin.get('/admin/Petitions/CreateManual');
const html = await page.text();
const f = parseForm(html);
const body = {};
for (const [n, x] of Object.entries(f)) {
  if (['submit', 'button', 'file'].includes(x.type)) continue;
  body[n] = x.value ?? '';
  if (x.type === 'select' && !body[n] && !/PrimaryOrganization/i.test(n)) {
    const o = (x.options || []).find((o) => o.value && !/^(--|—|chọn)/i.test(String(o.text || '')));
    if (o) body[n] = o.value;
  }
}
const t = Date.now();
Object.assign(body, {
  'Input.SenderFullName': 'QA-AUTOTEST gan OU',
  'Input.SenderPhone': '0900555777',
  'Input.SenderEmail': `qa-gan-ou-${t}@example.com`,
  'Input.SenderAddress': 'QA-AUTOTEST',
  'Input.Content': `QA-AUTOTEST gan OU ${t}`,
  'Input.Proposal': 'QA-AUTOTEST',
  'Input.SourceNote': 'QA-AUTOTEST gan-ou-thuc-phan',
  'Input.PrimaryOrganizationUnitId': '',
  __RequestVerificationToken: extractToken(html),
});
const lv = f['Input.HandlingLevel']?.options?.find((x) => String(x.value).toUpperCase() === 'XA');
if (lv) body['Input.HandlingLevel'] = lv.value;
const ward = f['Input.AreaWardId']?.options?.find((o) => /Thục Phán/i.test(o.text || ''));
if (ward) body['Input.AreaWardId'] = ward.value;
const res = await admin.postMultipart('/admin/Petitions/CreateManual', body, {
  Referer: `${BASE}/admin/Petitions/CreateManual`,
});
const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
let access = null;
if (id) {
  const mttq = new Client('mttq');
  await mttq.login('QA-AT-mttq-phuong-thuc-phan', PASS_QA);
  const view = await mttq.json('GET', `/api/app/petition/${id}`);
  const act = (view.data?.availableActions || []).find(
    (a) => !/BACK|CANCEL|RETURN|Hủy|Trả kết quả|Xử lý ngay/i.test(`${a.code} ${a.label}`),
  );
  if (act) {
    await mttq.json('POST', `/api/app/petition-workflow/execute-transition/${id}`, {
      actionCode: act.code,
      note: 'QA-AUTOTEST gan OU verify',
      expectedPositionVersion: view.data?.positionVersion,
    });
  }
  const g2 = await admin.json('GET', `/api/app/petition/${id}`);
  const hdnd = new Client('hdnd');
  await hdnd.login('QA-AT-hdnd-phuong-thuc-phan', PASS_QA);
  const v = await hdnd.json('GET', `/api/app/petition/${id}`);
  access = {
    id,
    holder: g2.data?.assignedOrganizationUnitName,
    act: act?.code,
    hdndHttp: v.status,
    hdndCanSee: v.status >= 200 && v.status < 300,
  };
  await admin.json('POST', `/api/app/petition/${id}/soft-delete`, { reason: 'QA-AUTOTEST dọn gan OU' });
  console.log(
    `Verify: holder=${access.holder} · HDND http=${access.hdndHttp} canSee=${access.hdndCanSee}`,
  );
}

fs.writeFileSync(
  path.join(OUT, 'gan-ou-thuc-phan.json'),
  JSON.stringify({ at: new Date().toISOString(), rows, access }, null, 2),
);
const fail = rows.filter((r) => !r.ok);
console.log(`Gán xong · lỗi ${fail.length}`);
if (fail.length || (access && !access.hdndCanSee)) process.exitCode = 2;
