/** Khảo sát nút chuyển, danh sách phối hợp theo bước, và vai trò đang gắn với từng loại đơn vị. Tạo hồ sơ QA-AUTOTEST rồi xóa mềm. */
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
const { Client, BASE, extractToken, parseForm } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const PASS_QA = process.env.MTTQ_QA_PASS;
const PASS_ADMIN = process.env.MTTQ_ADMIN_PASS;
const MARK = 'QA-AUTOTEST';
const OUT = path.join(repo, 'projects/MTTQ/testcases/int-02/khao-sat-chuyen-va-vai-tro-20261210.json');

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: r.data?.error?.message || '' };
}

const made = [];
let admin;

async function login(user, pass) {
  const c = new Client(user);
  const r = await c.login(user, pass);
  return { c, ok: r.ok, reason: r.reason || '' };
}

async function create(c, level) {
  const page = await c.get('/admin/Petitions/CreateManual');
  const html = await page.text();
  const f = parseForm(html);
  const p = {};
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    if (x.type === 'select' && !p[n]) {
      const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  const t = Date.now();
  Object.assign(p, {
    'Input.SenderFullName': `${MARK} Nguyen Van Test`,
    'Input.SenderPhone': '0900000000',
    'Input.SenderEmail': `qa-autotest-${t}@example.com`,
    'Input.SenderAddress': `${MARK} dia chi`,
    'Input.Content': `${MARK} khao sat chuyen phoi hop ${t}`,
    'Input.Proposal': `${MARK} khao sat ${t}`,
    'Input.SourceNote': `${MARK} khao-sat-chuyen-phoi-hop`,
    'Input.PrimaryOrganizationUnitId': '',
    __RequestVerificationToken: extractToken(html),
  });
  const lv = f['Input.HandlingLevel']?.options?.find((x) => String(x.value).toUpperCase() === level);
  if (lv) p['Input.HandlingLevel'] = lv.value;
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error('create fail ' + level + ' ' + (res.finalUrl || ''));
  made.push(id);
  return id;
}

function unitKind(name) {
  const n = String(name || '');
  if (/^Ban dân chủ MTTQ tỉnh/.test(n)) return 'BAN_TINH';
  if (/^Ban dân chủ MTTQ/.test(n)) return 'BAN_XA';
  if (/^Ủy ban MTTQ Việt Nam tỉnh/.test(n)) return 'MTTQ_TINH';
  if (/^Ủy ban MTTQ Việt Nam Phường/.test(n)) return 'MTTQ_PHUONG';
  if (/^Ủy ban MTTQ Việt Nam Xã/.test(n)) return 'MTTQ_XA';
  if (/^HĐND tỉnh/.test(n)) return 'HDND_TINH';
  if (/^HĐND Phường/.test(n)) return 'HDND_PHUONG';
  if (/^HĐND Xã/.test(n)) return 'HDND_XA';
  if (/^UBND tỉnh/.test(n)) return 'UBND_TINH';
  if (/^UBND Phường/.test(n)) return 'UBND_PHUONG';
  if (/^UBND Xã/.test(n)) return 'UBND_XA';
  if (/^Sở /.test(n)) return 'SO';
  return 'KHAC:' + n;
}

async function snapshot(viewer, id) {
  const d = (await api(viewer, 'GET', `/api/app/petition/${id}`)).data || {};
  const candidates = d.coordinatorCandidateUnits || [];
  return {
    code: d.petitionId,
    holder: d.assignedOrganizationUnitName,
    step: d.currentStepCode,
    status: d.status || d.petitionStatus || d.currentStatus,
    positionVersion: d.positionVersion,
    canAssign: Array.isArray(d.coordinatorCandidateUnits),
    candidateCount: candidates.length,
    actions: (d.availableActions || []).map((a) => ({ code: a.code, label: a.label || '' })),
    keys: Object.keys(d).filter((k) => /coord|assign|action|move|transfer|primary/i.test(k)),
  };
}

(async () => {
  const adminLogin = await login('admin', PASS_ADMIN);
  if (!adminLogin.ok) throw new Error('admin login ' + adminLogin.reason);
  admin = adminLogin.c;

  const roles = (await api(admin, 'GET', '/api/identity/roles?MaxResultCount=200')).data?.items || [];
  const users = [];
  for (let skip = 0; skip < 2000; skip += 100) {
    const page = (await api(admin, 'GET', `/api/identity/users?MaxResultCount=100&SkipCount=${skip}`)).data;
    const items = page?.items || [];
    users.push(...items);
    if (items.length < 100) break;
  }

  const ous = (await api(admin, 'GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  const ouById = new Map(ous.map((o) => [o.id, o.displayName]));

  const roleByKind = {};
  const sampleUsers = [];
  for (const u of users) {
    const detail = (await api(admin, 'GET', `/api/identity/users/${u.id}`)).data || u;
    const ouIds = detail.organizationUnitIds || detail.extraProperties?.OrganizationUnitIds || [];
    const roleNames = detail.roleNames || (u.roleNames || []);
    let ouNames = [];
    if (Array.isArray(ouIds) && ouIds.length) ouNames = ouIds.map((id) => ouById.get(id) || id);
    if (!ouNames.length) {
      const linked = (await api(admin, 'GET', `/api/identity/users/${u.id}/organization-units`)).data;
      const items = Array.isArray(linked) ? linked : (linked?.items || []);
      ouNames = items.map((x) => x.displayName || ouById.get(x.id) || x.id);
    }
    const kind = unitKind(ouNames[0] || '');
    if (!roleByKind[kind]) roleByKind[kind] = {};
    for (const r of roleNames) roleByKind[kind][r] = (roleByKind[kind][r] || 0) + 1;
    if (sampleUsers.length < 5 || /QA-AT|QA-AUTOTEST|admin/.test(u.userName || '')) {
      sampleUsers.push({ user: u.userName, roles: roleNames, units: ouNames, kind });
    }
  }

  const logins = {};
  const sessions = {};
  for (const user of [
    'QA-AUTOTEST-ban-tinh', 'QA-AT-mttq-tinh', 'QA-AT-hdnd-tinh', 'QA-AT-ubnd-tinh',
    'QA-AUTOTEST-ban-xa', 'QA-AT-mttq-xa-a', 'QA-AT-hdnd-xa-a', 'QA-AT-ubnd-xa-a',
    'QA-AT-so-xaydung', 'QA-AT-so-vanhoa',
  ]) {
    const lg = await login(user, PASS_QA);
    logins[user] = lg.ok ? 'ok' : lg.reason;
    if (lg.ok) sessions[user] = lg.c;
  }

  const province = [];
  if (sessions['QA-AUTOTEST-ban-tinh']) {
    const id = await create(sessions['QA-AUTOTEST-ban-tinh'], 'TINH');
    const hops = [
      ['QA-AUTOTEST-ban-tinh', /Ban dân chủ MTTQ tỉnh/i],
      ['QA-AT-mttq-tinh', /MTTQ Việt Nam tỉnh/i],
      ['QA-AT-hdnd-tinh', /HĐND tỉnh/i],
      ['QA-AT-ubnd-tinh', /UBND tỉnh/i],
    ];
    for (let i = 0; i < 8; i++) {
      const holderNow = (await api(admin, 'GET', `/api/app/petition/${id}`)).data?.assignedOrganizationUnitName || '';
      const hop = hops.find(([, re]) => re.test(holderNow));
      const viewer = hop && sessions[hop[0]] ? sessions[hop[0]] : (sessions['QA-AT-so-xaydung'] || admin);
      const snap = await snapshot(viewer, id);
      snap.viewer = hop ? hop[0] : (sessions['QA-AT-so-xaydung'] ? 'QA-AT-so-xaydung' : 'admin');
      province.push(snap);
      if (/^Sở /i.test(snap.holder || '') && snap.actions.length) break;
      if (!hop || !sessions[hop[0]]) break;
      const c = sessions[hop[0]];
      const act = snap.actions.find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
      if (!act) break;
      let primaryOrganizationUnitId;
      if (hop[0] === 'QA-AT-ubnd-tinh') {
        const pv = (await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(act.code)}`)).data;
        primaryOrganizationUnitId = (pv?.candidates || []).find((x) => /^Sở Xây dựng$/i.test(x.displayName))?.organizationUnitId;
        snap.primaryCandidateCount = (pv?.candidates || []).length;
      }
      const tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
        actionCode: act.code, note: `${MARK} chuyen khao sat`, expectedPositionVersion: snap.positionVersion, primaryOrganizationUnitId,
      });
      if (!tr.ok) {
        province.push({ chuyenLoi: `${act.code} HTTP ${tr.status} ${tr.msg}` });
        break;
      }
    }
    if (sessions['QA-AT-so-xaydung']) {
      const last = await snapshot(sessions['QA-AT-so-xaydung'], id);
      last.viewer = 'QA-AT-so-xaydung';
      if (!province.some((x) => x.holder === last.holder && x.step === last.step && (x.actions || []).length)) province.push(last);
      else {
        const idx = province.findIndex((x) => x.holder === last.holder && x.step === last.step);
        if (idx >= 0) province[idx] = last;
      }
    }
  }

  const commune = [];
  const communeCreator = sessions['QA-AUTOTEST-ban-xa'] || sessions['QA-AT-mttq-xa-a'] || sessions['QA-AT-ubnd-xa-a'];
  if (communeCreator) {
    try {
      const id = await create(communeCreator, 'XA');
      const hops = [
        ['QA-AUTOTEST-ban-xa', /Ban dân chủ/i],
        ['QA-AT-mttq-xa-a', /MTTQ/i],
        ['QA-AT-hdnd-xa-a', /HĐND/i],
        ['QA-AT-ubnd-xa-a', /UBND/i],
      ];
      for (let i = 0; i < 8; i++) {
        const holderNow = (await api(admin, 'GET', `/api/app/petition/${id}`)).data?.assignedOrganizationUnitName || '';
        const hop = hops.find(([user, re]) => sessions[user] && re.test(holderNow));
        const viewer = hop ? sessions[hop[0]] : admin;
        const snap = await snapshot(viewer, id);
        snap.viewer = hop ? hop[0] : 'admin';
        commune.push(snap);
        if (!hop) break;
        const act = snap.actions.find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN|MOVE/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại|Chuyển lên|Chuyển xuống|Chuyển quy trình/i.test(a.label || ''));
        if (!act) break;
        const tr = await api(sessions[hop[0]], 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
          actionCode: act.code, note: `${MARK} chuyen khao sat xa`, expectedPositionVersion: snap.positionVersion,
        });
        if (!tr.ok) {
          commune.push({ chuyenLoi: `${act.code} HTTP ${tr.status} ${tr.msg}` });
          break;
        }
        const after = (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
        if (after?.assignedOrganizationUnitName === holderNow && after?.currentStepCode === snap.step) break;
      }
    } catch (e) {
      commune.push({ loi: String(e.message || e) });
    }
  } else {
    commune.push({ loi: 'không đăng nhập được tài khoản xã để tạo hồ sơ' });
  }

  const report = {
    base: BASE,
    at: new Date().toISOString(),
    roles: roles.map((r) => r.name).sort(),
    userCount: users.length,
    roleByKind,
    sampleUsers,
    logins,
    province,
    commune,
    made,
  };
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    userCount: users.length,
    roleByKind,
    logins,
    province: province.map((x) => ({ holder: x.holder, step: x.step, candidateCount: x.candidateCount, actions: x.actions, chuyenLoi: x.chuyenLoi, viewer: x.viewer })),
    commune: commune.map((x) => ({ holder: x.holder, step: x.step, candidateCount: x.candidateCount, actions: x.actions, chuyenLoi: x.chuyenLoi, loi: x.loi, viewer: x.viewer })),
  }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
}).finally(async () => {
  if (!admin) return;
  for (const pid of made) {
    const before = (await api(admin, 'GET', `/api/app/petition/${pid}`)).data;
    const del = await api(admin, 'DELETE', `/api/app/petition/${pid}`);
    const after = (await api(admin, 'GET', `/api/app/petition/${pid}`)).data;
    console.log('cleanup', before?.petitionId, 'http', del.status, 'deleted', after?.isDeleted === true || del.ok);
  }
});
