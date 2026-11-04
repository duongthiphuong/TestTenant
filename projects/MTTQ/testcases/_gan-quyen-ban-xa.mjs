/**
 * Khôi phục fixture QA-AUTOTEST-ban-xa:
 * - Role BAN_DAN_CHU_XA_PHUONG đã mất (ObsoleteRoleNames / seed) → tạo lại, clone quyền từ BAN_DAN_CHU_TINH
 * - OU «Ban dân chủ MTTQ Xã Đình Phong» đã mất → tạo lại (cùng parent với Ban tỉnh nếu có)
 * - Gán role + OU cho user, verify vào /admin
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const requireCjs = createRequire(import.meta.url);
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

if (!String(BASE).includes('ubmattran-caobang.ddns.net')) {
  console.error('E-02 SAI HE', BASE);
  process.exit(2);
}

const USER = 'QA-AUTOTEST-ban-xa';
const ROLE = 'BAN_DAN_CHU_XA_PHUONG';
const CLONE_FROM = 'BAN_DAN_CHU_TINH';
const OU_NAME = 'Ban dân chủ MTTQ Xã Đình Phong';
const BAN_TINH_OU = 'Ban dân chủ MTTQ tỉnh Cao Bằng';
const MTTQ_XA_OU = 'Ủy ban MTTQ Việt Nam Xã Đình Phong';

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const admin = new Client('admin');
if (!(await admin.login('admin', ADMIN_PASS)).ok) throw new Error('admin login fail');

const notes = [];

async function loadRoles() {
  return (await admin.json('GET', '/api/identity/roles?MaxResultCount=200')).data?.items || [];
}
async function loadOus() {
  return (await admin.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
}

// ── 1) Role ──
let roles = await loadRoles();
let role = roles.find((r) => r.name === ROLE);
if (!role) {
  notes.push(`Tạo lại role ${ROLE} (clone quyền từ ${CLONE_FROM})`);
  const created = await admin.json('POST', '/api/identity/roles', {
    name: ROLE,
    isDefault: false,
    isPublic: false,
  });
  notes.push({ createRoleStatus: created.status, createRoleBody: created.data?.error || created.msg || created.data?.id || null });
  roles = await loadRoles();
  role = roles.find((r) => r.name === ROLE);
  if (!role) throw new Error(`Tạo role ${ROLE} thất bại`);

  const src = await admin.json(
    'GET',
    `/api/permission-management/permissions?providerName=R&providerKey=${encodeURIComponent(CLONE_FROM)}`,
  );
  const granted = (src.data?.groups || [])
    .flatMap((g) => g.permissions || [])
    .filter((p) => p.isGranted)
    .map((p) => ({ name: p.name, isGranted: true }));
  const putPerm = await admin.json(
    'PUT',
    `/api/permission-management/permissions?providerName=R&providerKey=${encodeURIComponent(ROLE)}`,
    { permissions: granted },
  );
  notes.push({ clonePermStatus: putPerm.status, grantedCount: granted.length });
} else {
  notes.push(`Role ${ROLE} đã có`);
}

// ── 2) OU ──
let ous = await loadOus();
let ou = ous.find((o) => o.displayName === OU_NAME);
if (!ou) {
  const banTinh = ous.find((o) => o.displayName === BAN_TINH_OU);
  const mttqXa = ous.find((o) => o.displayName === MTTQ_XA_OU);
  const parentId = banTinh?.parentId || mttqXa?.parentId || null;
  notes.push({ taoOu: OU_NAME, parentId, banTinhParent: banTinh?.parentId, mttqXaParent: mttqXa?.parentId });
  const createdOu = await admin.json('POST', '/api/identity/organization-units', {
    displayName: OU_NAME,
    parentId: parentId || undefined,
  });
  notes.push({ createOuStatus: createdOu.status, createOuId: createdOu.data?.id, createOuErr: createdOu.data?.error || createdOu.msg || null });
  ous = await loadOus();
  ou = ous.find((o) => o.displayName === OU_NAME);
}
if (!ou) throw new Error(`Không có OU «${OU_NAME}» sau khi tạo`);

// ── 3) Gán user ──
const list = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(USER)}&MaxResultCount=20`);
const u = (list.data?.items || []).find((x) => x.userName === USER);
if (!u?.id) throw new Error(`Không tìm thấy ${USER}`);

const before = {
  roles: ((await admin.json('GET', `/api/identity/users/${u.id}/roles`)).data?.items || []).map((r) => r.name),
  ous: ((await admin.json('GET', `/api/identity/users/${u.id}/organization-units`)).data || []).map((o) => o.displayName),
};

const cur = (await admin.json('GET', `/api/identity/users/${u.id}`)).data;
const put = await admin.json('PUT', `/api/identity/users/${u.id}`, {
  ...cur,
  password: undefined,
  roleNames: [ROLE],
  organizationUnitIds: [ou.id],
  extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
});

const afterRoles = ((await admin.json('GET', `/api/identity/users/${u.id}/roles`)).data?.items || []).map((r) => r.name);
const afterOus = ((await admin.json('GET', `/api/identity/users/${u.id}/organization-units`)).data || []).map((o) => ({
  id: o.id,
  displayName: o.displayName,
}));

// ── 4) Verify login ──
const ban = new Client('ban-verify');
const banLogin = await ban.login(USER, QA_PASS);
const cfg = await ban.json('GET', '/api/abp/application-configuration');
const grantedPolicies = Object.entries(cfg.data?.auth?.grantedPolicies || {})
  .filter(([, v]) => v)
  .map(([k]) => k);
const home = await ban.get('/admin/Home');
const petitions = await ban.get('/admin/Petitions');
const denied = (url) => /AccessDenied|\/Account\/Login/i.test(url || '');

const out = {
  at: new Date().toISOString(),
  base: BASE,
  user: USER,
  notes,
  assigned: { role: ROLE, ou: ou.displayName, ouId: ou.id },
  putStatus: put.status,
  before,
  after: { roles: afterRoles, ous: afterOus },
  okRole: afterRoles.includes(ROLE),
  okOu: afterOus.some((o) => o.id === ou.id),
  verifyLogin: {
    ok: banLogin.ok,
    rolesOnToken: cfg.data?.currentUser?.roles || [],
    grantedPolicyCount: grantedPolicies.length,
    hasCitizenVoice: grantedPolicies.some((p) => /CitizenVoice/i.test(p)),
    homeUrl: (home.finalUrl || '').replace(BASE, ''),
    petitionsUrl: (petitions.finalUrl || '').replace(BASE, ''),
    intoAdminHome: !denied(home.finalUrl) && /\/admin/i.test(home.finalUrl || ''),
    intoPetitions: !denied(petitions.finalUrl) && /\/admin\/Petitions/i.test(petitions.finalUrl || ''),
  },
};

const dir = path.join(REPO, 'projects/MTTQ/results/phanquyen/202611031342-gan-ban-xa');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'ket-qua.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));

if (!out.okRole || !out.okOu || !out.verifyLogin.intoAdminHome) process.exitCode = 1;
