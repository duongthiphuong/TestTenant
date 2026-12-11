/** Khảo sát danh sách ứng viên theo bước và bước đến sau từng nút chuyển. Tạo hồ sơ QA-AUTOTEST rồi xóa mềm. */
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
const OUT = path.join(repo, 'projects/MTTQ/testcases/int-02/khao-sat-dich-chuyen-20261210.json');

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: r.data?.error?.message || '' };
}

const made = [];
let admin;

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
    'Input.Content': `${MARK} khao sat dich chuyen ${t}`,
    'Input.Proposal': `${MARK} khao sat ${t}`,
    'Input.SourceNote': `${MARK} khao-sat-dich-chuyen`,
    'Input.PrimaryOrganizationUnitId': '',
    __RequestVerificationToken: extractToken(html),
  });
  const lv = f['Input.HandlingLevel']?.options?.find((x) => String(x.value).toUpperCase() === level);
  if (lv) p['Input.HandlingLevel'] = lv.value;
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error('create fail ' + level);
  made.push(id);
  return id;
}

const forward = (actions) => (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));

function namesOf(d) {
  return (d.coordinatorCandidateUnits || []).map((x) => x.displayName || x.name || x.organizationUnitName).sort((a, b) => String(a).localeCompare(String(b), 'vi'));
}

(async () => {
  admin = await login('admin', PASS_ADMIN);
  const sessions = {
    BAN: await login('QA-AUTOTEST-ban-tinh', PASS_QA),
    MTTQ: await login('QA-AT-mttq-tinh', PASS_QA),
    HDND: await login('QA-AT-hdnd-tinh', PASS_QA),
    UBND: await login('QA-AT-ubnd-tinh', PASS_QA),
    SO: await login('QA-AT-so-xaydung', PASS_QA),
  };
  const UNIT = [
    [/Ban dân chủ MTTQ tỉnh/i, 'BAN'],
    [/MTTQ Việt Nam tỉnh/i, 'MTTQ'],
    [/HĐND tỉnh/i, 'HDND'],
    [/UBND tỉnh/i, 'UBND'],
    [/^Sở /i, 'SO'],
  ];
  const whoOf = (holder) => UNIT.find(([re]) => re.test(holder || ''))?.[1];

  async function advanceTo(id, stopHolder) {
    for (let i = 0; i < 8; i++) {
      const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
      if (stopHolder.test(d.assignedOrganizationUnitName || '')) return d;
      const who = whoOf(d.assignedOrganizationUnitName);
      if (!who || who === 'SO') return d;
      const c = sessions[who];
      const v = (await api(c, 'GET', `/api/app/petition/${id}`)).data;
      const act = forward(v.availableActions);
      if (!act) return d;
      let primaryOrganizationUnitId;
      if (who === 'UBND') {
        const pv = (await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(act.code)}`)).data;
        primaryOrganizationUnitId = (pv?.candidates || []).find((x) => /^Sở Xây dựng$/i.test(x.displayName))?.organizationUnitId;
      }
      let tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
        actionCode: act.code, note: `${MARK} chuyen khao sat`, expectedPositionVersion: d.positionVersion, primaryOrganizationUnitId,
      });
      if (!tr.ok && tr.status === 409) {
        const fresh = (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
        tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
          actionCode: act.code, note: `${MARK} chuyen khao sat`, expectedPositionVersion: fresh.positionVersion, primaryOrganizationUnitId,
        });
      }
      if (!tr.ok) return { loi: `${act.code} HTTP ${tr.status} ${tr.msg}` };
    }
    return (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
  }

  const stepStops = [
    ['B1', /Ban dân chủ MTTQ tỉnh/i],
    ['B2', /MTTQ Việt Nam tỉnh/i],
    ['B3', /HĐND tỉnh/i],
    ['B4', /UBND tỉnh/i],
    ['B5', /^Sở Xây dựng$/i],
  ];

  const byStep = {};
  for (const [step, re] of stepStops) {
    const id = await create(sessions.BAN, 'TINH');
    await advanceTo(id, re);
    const d0 = (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
    const who = whoOf(d0.assignedOrganizationUnitName);
    const view = who ? (await api(sessions[who], 'GET', `/api/app/petition/${id}`)).data : d0;
    byStep[step] = {
      holder: view.assignedOrganizationUnitName,
      step: view.currentStepCode,
      status: view.status || view.petitionStatus,
      candidates: namesOf(view),
      actions: (view.availableActions || []).map((a) => ({ code: a.code, label: a.label || '' })),
    };
  }

  const destinations = [];
  for (const [step, re] of stepStops) {
    const actions = byStep[step].actions;
    for (const act of actions) {
      const id = await create(sessions.BAN, 'TINH');
      await advanceTo(id, re);
      const d0 = (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
      const who = whoOf(d0.assignedOrganizationUnitName);
      const c = sessions[who];
      const view = (await api(c, 'GET', `/api/app/petition/${id}`)).data;
      let primaryOrganizationUnitId;
      let primaryCandidates = [];
      if (act.code === 'B4_B5') {
        const pv = (await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(act.code)}`)).data;
        primaryCandidates = (pv?.candidates || []).map((x) => x.displayName);
        primaryOrganizationUnitId = (pv?.candidates || []).find((x) => /^Sở Xây dựng$/i.test(x.displayName))?.organizationUnitId;
      }
      const body = {
        actionCode: act.code,
        note: `${MARK} chuyen khao sat dich`,
        reason: `${MARK} ly do khao sat`,
        expectedPositionVersion: view.positionVersion,
        primaryOrganizationUnitId,
      };
      let tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, body);
      if (!tr.ok && tr.status === 409) {
        const fresh = (await api(c, 'GET', `/api/app/petition/${id}`)).data;
        body.expectedPositionVersion = fresh.positionVersion;
        tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, body);
      }
      const afterAdmin = (await api(admin, 'GET', `/api/app/petition/${id}`)).data || {};
      const whoAfter = whoOf(afterAdmin.assignedOrganizationUnitName);
      let afterView = afterAdmin;
      if (whoAfter && sessions[whoAfter]) {
        afterView = (await api(sessions[whoAfter], 'GET', `/api/app/petition/${id}`)).data || afterAdmin;
      }
      destinations.push({
        fromStep: step,
        fromHolder: view.assignedOrganizationUnitName,
        action: act,
        ok: tr.ok,
        status: tr.status,
        msg: tr.msg,
        toHolder: afterAdmin.assignedOrganizationUnitName || null,
        toStep: afterAdmin.currentStepCode || null,
        toStatus: afterAdmin.status || afterAdmin.petitionStatus || null,
        candidateCount: (afterView.coordinatorCandidateUnits || []).length,
        candidates: namesOf(afterView),
        actionsAfter: (afterView.availableActions || []).map((a) => ({ code: a.code, label: a.label || '' })),
        primaryCandidates,
      });
      console.log(step, act.code, tr.status, afterAdmin.assignedOrganizationUnitName, afterAdmin.currentStepCode, 'cand', (afterView.coordinatorCandidateUnits || []).length);
    }
  }

  const cfg = {};
  for (const code of ['QT_TINH', 'QT_XA']) {
    const draft = await api(admin, 'GET', `/api/app/process-definition/draft?code=${code}`);
    const data = draft.data || {};
    cfg[code] = {
      status: draft.status,
      keys: Object.keys(data),
      steps: (data.steps || data.Steps || []).map((s) => ({
        code: s.code || s.stepCode,
        name: s.name || s.displayName,
        keys: Object.keys(s),
        actions: (s.actions || s.transitions || s.availableActions || []).map((a) => ({
          code: a.code || a.actionCode,
          label: a.label || a.name || a.displayName,
          keys: Object.keys(a),
        })),
      })),
    };
  }

  const report = { base: BASE, at: new Date().toISOString(), byStep, destinations, cfg, made };
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    steps: Object.fromEntries(Object.entries(byStep).map(([k, v]) => [k, { holder: v.holder, candidates: v.candidates.length, actions: v.actions }])),
    destinations: destinations.map((d) => ({ from: d.fromStep, action: d.action.code, ok: d.ok, status: d.status, toHolder: d.toHolder, toStep: d.toStep, candidateCount: d.candidateCount, msg: d.msg, primary: d.primaryCandidates.length })),
    cfgSteps: Object.fromEntries(Object.entries(cfg).map(([k, v]) => [k, { status: v.status, keys: v.keys, steps: v.steps.map((s) => ({ code: s.code, name: s.name, actions: s.actions })) }])),
  }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
}).finally(async () => {
  if (!admin) return;
  for (const pid of made) {
    await api(admin, 'POST', `/api/app/petition/${pid}/soft-delete`, { reason: `${MARK} cleanup khao sat dich chuyen` });
    const sau = (await api(admin, 'GET', `/api/app/petition/${pid}`)).data;
    console.log('cleanup', sau?.petitionId, 'deleted=' + (sau?.isDeleted === true));
  }
});
