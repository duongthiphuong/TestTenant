/**
 * Ma trận: ai tạo CreateManual cấp tỉnh → holder là gì (R-11).
 * Soft-delete hết HS tạo. Không chấm Pass/Fail nghiệp vụ.
 *
 *   node do-holder-createmanual-20261207.mjs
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
const { Client, BASE, extractToken, parseForm, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-do-holder-createmanual`);
const PASS = process.env.MTTQ_QA_PASS;
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS;

/** R-11 được tạo + đối chứng bị chặn */
const ACTORS = [
  { who: 'ADMIN', user: process.env.MTTQ_ADMIN_USER || 'admin', pass: ADMIN_PASS, expectCreate: true },
  { who: 'ADMIN_SUPER', user: 'QA-AT-admin-super', pass: PASS, expectCreate: true },
  { who: 'ADMIN_HDND', user: 'QA-AT-admin-hdnd', pass: PASS, expectCreate: true },
  { who: 'ADMIN_UBND', user: 'QA-AT-admin-ubnd', pass: PASS, expectCreate: true },
  { who: 'MTTQ_TINH', user: 'QA-AT-mttq-tinh', pass: PASS, expectCreate: true },
  { who: 'BAN_TINH', user: 'QA-AUTOTEST-ban-tinh', pass: PASS, expectCreate: true },
  { who: 'MTTQ_XA', user: 'QA-AT-mttq-xa-a', pass: PASS, expectCreate: true, note: 'thử cấp tỉnh nếu form cho' },
  { who: 'BAN_XA', user: 'QA-AUTOTEST-ban-xa', pass: PASS, expectCreate: true },
  { who: 'HDND_TINH', user: 'QA-AT-hdnd-tinh', pass: PASS, expectCreate: false },
  { who: 'UBND_TINH', user: 'QA-AT-ubnd-tinh', pass: PASS, expectCreate: false },
  { who: 'SO', user: 'QA-AT-songanh', pass: PASS, expectCreate: false },
];

const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const cut = (s, n = 220) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const rows = [];
const made = [];
let admin;

function trangTuChoi(text) {
  return /AccessDenied|cv-login-html|Từ chối truy cập/i.test(text || '');
}
async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  if (r.data == null && trangTuChoi(r.text)) return { status: r.status, ok: false, data: null, msg: 'Từ chối truy cập' };
  const msg = r.data?.error?.message || r.data?.error?.code || '';
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(msg, 160) };
}
async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status,
    step: d.currentStepCode,
    process: d.currentProcessCode,
    holder: d.assignedOrganizationUnitName || null,
    deleted: d.isDeleted === true,
    code: d.petitionId,
    id: d.id,
  };
}
async function taoTinh(c, tag) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page) || /AccessDenied/i.test(page.finalUrl || '')) {
    return { created: false, blocked: true, reason: `form bị chặn ${page.status} ${page.finalUrl}` };
  }
  const html = await page.text();
  if (trangTuChoi(html) || /AccessDenied/i.test(html)) {
    return { created: false, blocked: true, reason: 'form AccessDenied' };
  }
  const f = parseForm(html);
  const p = {};
  // Không tự chọn droplist «đơn vị xử lý chính» — để trống để hệ thống gán theo cấp (tránh nhét HĐND/Sở).
  const skipAuto = /PrimaryOrganizationUnitId|AssignedOrganizationUnitId|CurrentOrganizationUnitId/i;
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    if (x.type === 'select' && !p[n] && !skipAuto.test(n)) {
      const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  const t = Date.now();
  const set = (n, v) => { if (n in p) p[n] = v; };
  set('Input.SenderFullName', `${MARK} Nguyen Van Holder`);
  set('Input.SenderPhone', '0900123456');
  set('Input.SenderEmail', `qa-holder-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} holder-createmanual ${tag} ${stamp}`);
  set('Input.Proposal', `${MARK} ${tag}`);
  set('Input.SourceNote', `${MARK} do-holder-createmanual-20261207`);
  // Tình trạng Mới — nếu form có
  const stSel = f['Input.Status'] || f['Input.PetitionStatus'];
  if (stSel?.options) {
    const o = stSel.options.find((x) => /mới|new/i.test(String(x.text || x.value || '')))
      || stSel.options.find((x) => x.value);
    if (o) p[stSel === f['Input.Status'] ? 'Input.Status' : 'Input.PetitionStatus'] = o.value;
  }
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const o = lv.options.find((x) => String(x.value).toUpperCase() === 'TINH');
    if (!o) return { created: false, blocked: true, reason: 'form không có cấp TINH' };
    p['Input.HandlingLevel'] = o.value;
  }
  // Ép trống đơn vị xử lý chính
  for (const k of Object.keys(p)) {
    if (skipAuto.test(k)) p[k] = '';
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) {
    const body = cut(await res.text());
    return { created: false, blocked: /AccessDenied|Không có đơn vị|không có quyền/i.test(body), reason: `không tạo được: ${body}` };
  }
  const rec = await st(id);
  made.push({ id, code: rec.code, tag });
  return { created: true, blocked: false, id, code: rec.code, holder: rec.holder, step: rec.step, process: rec.process };
}

fs.mkdirSync(OUT, { recursive: true });
admin = new Client('ADMIN');
const a = await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', ADMIN_PASS);
if (!a.ok) throw new Error(`admin login fail: ${a.reason}`);
log(`admin OK · BASE=${BASE}`);

for (const actor of ACTORS) {
  const c = new Client(actor.who);
  const login = await c.login(actor.user, actor.pass);
  if (!login.ok) {
    rows.push({ ...actor, login: false, loginReason: login.reason || '', created: false, holder: null, step: null, code: null, note: actor.note || '' });
    log(`${actor.who} login FAIL — ${login.reason || ''}`);
    continue;
  }
  try {
    const r = await taoTinh(c, actor.who);
    rows.push({
      who: actor.who, user: actor.user, expectCreate: actor.expectCreate, login: true,
      created: r.created, blocked: !!r.blocked, holder: r.holder || null, step: r.step || null,
      process: r.process || null, code: r.code || null, reason: r.reason || '', note: actor.note || '',
    });
    log(`${actor.who}: created=${r.created} holder=${r.holder || '-'} step=${r.step || '-'} ${r.reason || ''}`);
  } catch (e) {
    rows.push({ who: actor.who, user: actor.user, expectCreate: actor.expectCreate, login: true, created: false, holder: null, step: null, code: null, reason: String(e.message || e), note: actor.note || '' });
    log(`${actor.who}: ERROR ${e.message || e}`);
  }
}

const cleanup = [];
for (const h of made) {
  const del = await api(admin, 'POST', `/api/app/petition/${h.id}/soft-delete`, {
    reason: `${MARK} do-holder-createmanual dọn ${stamp}`,
  });
  const again = await st(h.id);
  cleanup.push({ code: h.code, deleted: again.deleted, http: del.status, msg: del.msg });
  log(`cleanup ${h.code}: deleted=${again.deleted} http=${del.status} ${del.msg || ''}`);
}

const report = {
  url: BASE,
  stamp,
  startedAt: new Date().toISOString(),
  rule: 'R-11 CreateManual: MTTQ, Ban, ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND',
  rows,
  cleanup,
};
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(report, null, 2), 'utf8');

const md = [
  `# Đo holder sau CreateManual cấp tỉnh — ${stamp.slice(0, 12)}`,
  '',
  `- URL: ${BASE}`,
  `- Luật: R-11 (được tạo: MTTQ · Ban · 3 admin)`,
  '',
  '| Vai | User | Login | Tạo được | Holder sau tạo | Step | Ghi chú |',
  '|---|---|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.who} | ${r.user} | ${r.login} | ${r.created ?? false} | ${r.holder || '—'} | ${r.step || '—'} | ${cut([r.reason, r.note, r.loginReason].filter(Boolean).join(' · '), 120)} |`),
  '',
  '## Cleanup',
  ...cleanup.map((c) => `- ${c.code}: deleted=${c.deleted}`),
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md, 'utf8');
log(`REPORT → ${OUT}`);
console.log(md);
