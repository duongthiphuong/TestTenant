/** Đo danh sách ứng viên ở các bước đến còn lại và hồ sơ cấp xã nếu quản trị tạo được. Xóa mềm sau khi đo. */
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
const MARK = 'QA-AUTOTEST';
const made = [];

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: r.data?.error?.message || '' };
}
async function login(user, pass) {
  const c = new Client(user);
  const r = await c.login(user, pass);
  if (!r.ok) throw new Error('login ' + user + ' ' + (r.reason || ''));
  return c;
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
  const t = Date.now() + Math.random();
  Object.assign(p, {
    'Input.SenderFullName': `${MARK} Nguyen Van Test`,
    'Input.SenderPhone': '0900000000',
    'Input.SenderEmail': `qa-autotest-${String(t).replace('.', '')}@example.com`,
    'Input.SenderAddress': `${MARK} dia chi`,
    'Input.Content': `${MARK} khao sat ung vien ${t}`,
    'Input.Proposal': `${MARK} khao sat ${t}`,
    'Input.SourceNote': `${MARK} khao-sat-ung-vien`,
    'Input.PrimaryOrganizationUnitId': '',
    __RequestVerificationToken: extractToken(html),
  });
  const lv = f['Input.HandlingLevel']?.options?.find((x) => String(x.value).toUpperCase() === level);
  if (lv) p['Input.HandlingLevel'] = lv.value;
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) return { loi: 'create fail ' + level, url: res.finalUrl || '', status: res.status };
  made.push(id);
  return { id };
}
function namesOf(d) {
  return (d?.coordinatorCandidateUnits || []).map((x) => x.displayName || x.name).sort((a, b) => String(a).localeCompare(String(b), 'vi'));
}
const forward = (actions) => (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));

const admin = await login('admin', process.env.MTTQ_ADMIN_PASS);
const sessions = {
  BAN: await login('QA-AUTOTEST-ban-tinh', PASS_QA),
  MTTQ: await login('QA-AT-mttq-tinh', PASS_QA),
  HDND: await login('QA-AT-hdnd-tinh', PASS_QA),
  UBND: await login('QA-AT-ubnd-tinh', PASS_QA),
  SO: await login('QA-AT-so-xaydung', PASS_QA),
};
const whoOf = (holder) => {
  if (/Ban dân chủ MTTQ tỉnh/i.test(holder || '')) return 'BAN';
  if (/MTTQ Việt Nam tỉnh/i.test(holder || '')) return 'MTTQ';
  if (/HĐND tỉnh/i.test(holder || '')) return 'HDND';
  if (/UBND tỉnh/i.test(holder || '')) return 'UBND';
  if (/^Sở /i.test(holder || '')) return 'SO';
  return null;
};
async function act(id, code, extra = {}) {
  const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
  const who = whoOf(d.assignedOrganizationUnitName);
  const c = who ? sessions[who] : admin;
  const view = (await api(c, 'GET', `/api/app/petition/${id}`)).data;
  let primaryOrganizationUnitId = extra.primaryOrganizationUnitId;
  if (code === 'B4_B5' && !primaryOrganizationUnitId) {
    const pv = (await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=B4_B5`)).data;
    primaryOrganizationUnitId = (pv?.candidates || []).find((x) => /^Sở Xây dựng$/i.test(x.displayName))?.organizationUnitId;
  }
  const tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
    actionCode: code, note: `${MARK} chuyen khao sat`, expectedPositionVersion: view.positionVersion, primaryOrganizationUnitId,
  });
  return { ok: tr.ok, status: tr.status, msg: tr.msg };
}
async function snap(id) {
  const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
  const who = whoOf(d.assignedOrganizationUnitName);
  const view = who ? (await api(sessions[who], 'GET', `/api/app/petition/${id}`)).data : d;
  return {
    holder: d.assignedOrganizationUnitName,
    step: d.currentStepCode,
    status: d.status,
    candidates: namesOf(view.coordinatorCandidateUnits ? view : d),
    actions: (view.availableActions || d.availableActions || []).map((a) => a.code + ':' + (a.label || '')),
  };
}

const out = { steps: {}, commune: null, handoff: null };
try {
  const id = (await create(sessions.BAN, 'TINH')).id;
  for (const code of ['B1_B2', 'B2_B3', 'B3_B4', 'B4_B5', 'B5_B5E']) {
    const tr = await act(id, code);
    if (!tr.ok) { out.steps['loi-' + code] = tr; break; }
  }
  out.steps.B5E = await snap(id);
  let tr = await act(id, 'B5E_B5S');
  out.steps.B5E_B5S = tr;
  if (tr.ok) out.steps.B5S = await snap(id);

  const id6 = (await create(sessions.BAN, 'TINH')).id;
  for (const code of ['B1_B2', 'B2_B3', 'B3_B6']) {
    const r = await act(id6, code);
    if (!r.ok) { out.steps['loi-' + code] = r; break; }
  }
  out.steps.B6 = await snap(id6);

  const idm = (await create(sessions.BAN, 'XA'));
  out.communeCreate = idm;
  if (idm.id) {
    const d = (await api(admin, 'GET', `/api/app/petition/${idm.id}`)).data;
    out.commune = {
      holder: d.assignedOrganizationUnitName,
      step: d.currentStepCode,
      candidates: namesOf(d),
      actions: (d.availableActions || []).map((a) => a.code + ':' + (a.label || '')),
      keys: Object.keys(d).filter((k) => /coord|action|hand/i.test(k)),
    };
  }

  const idh = (await create(sessions.BAN, 'TINH')).id;
  const before = await snap(idh);
  const ho = await act(idh, 'TINH_B1_TO_XA_B2');
  out.handoff = { before, result: ho, after: ho.ok ? await snap(idh) : null };
} catch (e) {
  out.loi = String(e.message || e);
}

fs.writeFileSync('projects/MTTQ/testcases/int-02/khao-sat-ung-vien-con-lai-20261210.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  steps: Object.fromEntries(Object.entries(out.steps).map(([k, v]) => [k, v?.candidates ? { holder: v.holder, step: v.step, n: v.candidates.length, actions: v.actions, sample: v.candidates.slice(0, 5) } : v])),
  communeCreate: out.communeCreate,
  commune: out.commune && { holder: out.commune.holder, step: out.commune.step, n: out.commune.candidates.length, actions: out.commune.actions, sample: out.commune.candidates.slice(0, 8) },
  handoff: out.handoff && { result: out.handoff.result, after: out.handoff.after && { holder: out.handoff.after.holder, step: out.handoff.after.step, n: out.handoff.after.candidates.length, actions: out.handoff.after.actions } },
  loi: out.loi,
}, null, 2));

for (const pid of made) {
  await api(admin, 'POST', `/api/app/petition/${pid}/soft-delete`, { reason: `${MARK} cleanup khao sat ung vien` });
  const sau = (await api(admin, 'GET', `/api/app/petition/${pid}`)).data;
  console.log('cleanup', sau?.petitionId, 'deleted=' + (sau?.isDeleted === true));
}
