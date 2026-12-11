/** Khảo sát danh sách đơn vị được giao phối hợp và các bước chuyển. Chỉ đọc danh mục + tạo hồ sơ QA-AUTOTEST rồi soft-delete. */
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
const OUT = path.join(repo, 'projects/MTTQ/testcases/int-02/khao-sat-don-vi-phoi-hop-20261210.json');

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
  const t = Date.now();
  Object.assign(p, {
    'Input.SenderFullName': `${MARK} Nguyen Van Test`,
    'Input.SenderPhone': '0900000000',
    'Input.SenderEmail': `qa-autotest-${t}@example.com`,
    'Input.SenderAddress': `${MARK} dia chi`,
    'Input.Content': `${MARK} khao sat don vi phoi hop ${t}`,
    'Input.Proposal': `${MARK} khao sat ${t}`,
    'Input.SourceNote': `${MARK} khao-sat-don-vi-phoi-hop`,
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

(async () => {
  admin = await login('admin', PASS_ADMIN);
  const ous = (await api(admin, 'GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  const ban = await login('QA-AUTOTEST-ban-tinh', PASS_QA);
  const sessions = {
    BAN: ban,
    MTTQ: await login('QA-AT-mttq-tinh', PASS_QA),
    HDND: await login('QA-AT-hdnd-tinh', PASS_QA),
    UBND: await login('QA-AT-ubnd-tinh', PASS_QA),
  };
  const UNIT = [
    [/Ban dân chủ MTTQ tỉnh/i, 'BAN'],
    [/MTTQ Việt Nam tỉnh/i, 'MTTQ'],
    [/HĐND tỉnh/i, 'HDND'],
    [/UBND tỉnh/i, 'UBND'],
  ];

  const id = await create(ban, 'TINH');
  const trail = [];
  for (let i = 0; i < 8; i++) {
    const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
    trail.push({
      holder: d.assignedOrganizationUnitName,
      step: d.currentStepCode,
      status: d.status || d.petitionStatus || d.currentStatus,
      actions: null,
    });
    if (/^Sở Xây dựng$/i.test(d.assignedOrganizationUnitName || '')) break;
    const who = UNIT.find(([re]) => re.test(d.assignedOrganizationUnitName || ''))?.[1];
    if (!who) break;
    const c = sessions[who];
    const v = (await api(c, 'GET', `/api/app/petition/${id}`)).data;
    trail[trail.length - 1].actions = (v.availableActions || []).map((a) => `${a.code}:${a.label || ''}`);
    const act = forward(v.availableActions);
    if (!act) break;
    let primaryOrganizationUnitId;
    if (who === 'UBND') {
      const pv = (await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(act.code)}`)).data;
      primaryOrganizationUnitId = (pv?.candidates || []).find((x) => /^Sở Xây dựng$/i.test(x.displayName))?.organizationUnitId;
    }
    const tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
      actionCode: act.code, note: `${MARK} chuyen khao sat`, expectedPositionVersion: d.positionVersion, primaryOrganizationUnitId,
    });
    if (!tr.ok) {
      trail.push({ chuyenLoi: `${act.code} HTTP ${tr.status} ${tr.msg}` });
      break;
    }
  }

  const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
  // Đơn vị sở có thể cần tài khoản sở. Đọc bằng admin trước.
  const adminView = (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
  const candidates = adminView.coordinatorCandidateUnits || [];

  const report = {
    base: BASE,
    at: new Date().toISOString(),
    ouCount: ous.length,
    ouNames: ous.map((o) => o.displayName).sort((a, b) => a.localeCompare(b, 'vi')),
    petition: { id, code: d.petitionId, holder: d.assignedOrganizationUnitName, step: d.currentStepCode },
    trail,
    candidateCount: candidates.length,
    candidates: candidates.map((x) => x.displayName || x.name || x.organizationUnitName).sort((a, b) => String(a).localeCompare(String(b), 'vi')),
    candidateKeys: candidates[0] ? Object.keys(candidates[0]) : [],
    assignmentKeys: (adminView.assignments || [])[0] ? Object.keys(adminView.assignments[0]) : [],
  };
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    ouCount: report.ouCount,
    holder: report.petition.holder,
    candidateCount: report.candidateCount,
    trail: report.trail,
    sampleCandidates: report.candidates.slice(0, 30),
  }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
}).finally(async () => {
  if (!admin) return;
  for (const pid of made) {
    await api(admin, 'POST', `/api/app/petition/${pid}/soft-delete`, { reason: `${MARK} cleanup khao sat phoi hop` });
    const sau = (await api(admin, 'GET', `/api/app/petition/${pid}`)).data;
    console.log('cleanup', sau?.petitionId, 'deleted=' + (sau?.isDeleted === true));
  }
});
