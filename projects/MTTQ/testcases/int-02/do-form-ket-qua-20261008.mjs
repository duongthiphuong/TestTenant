/**
 * Dò chỉ đọc form «Nhập kết quả» (?handler=UpsertPetitionResult) để viết nhóm case ô upload
 * của blueprint_INT02-bo-sung_20261008.md. Không gửi form kết quả.
 *
 * Tạo 1 hồ sơ QA-AUTOTEST tỉnh bằng MTTQ tỉnh → đưa tới Sở NN (B5) → Sở mở chi tiết, đọc form.
 * finally: admin xóa mềm, đọc lại isDeleted.
 *
 *   node do-form-ket-qua-20261008.mjs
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
const { plain } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp}-do-form-ket-qua`);
const SO_HO_SO = path.join(repo, 'projects/MTTQ/automation/phanquyen/results/created-petitions.json');
const USERS = { MTTQ_TINH: 'QA-AT-mttq-tinh', BAN_TINH: 'QA-AUTOTEST-ban-tinh', HDND_TINH: 'QA-AT-hdnd-tinh', UBND_TINH: 'QA-AT-ubnd-tinh', SO: 'QA-AT-songanh' };
const UNIT = { BAN_TINH: /Ban dân chủ MTTQ tỉnh/i, MTTQ_TINH: /MTTQ Việt Nam tỉnh/i, HDND_TINH: /HĐND tỉnh/i, UBND_TINH: /UBND tỉnh/i, SO: /Sở Nông nghiệp/i };
const cut = (s, n = 400) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const S = {};
let admin;
let rec = null;

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(r.data?.error?.message || '', 160) };
}
async function st(id) {
  const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data || {};
  return { pv: d.positionVersion, step: d.currentStepCode, holder: d.assignedOrganizationUnitName || '', deleted: d.isDeleted === true, code: d.petitionId };
}
async function tao(c) {
  const html = await (await c.get('/admin/Petitions/CreateManual')).text();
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
  const set = (n, v) => { if (n in p) p[n] = v; };
  set('Input.SenderFullName', `${MARK} Nguyễn Văn Dò`); set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-${t}@example.com`); set('Input.SenderAddress', `${MARK} địa chỉ`);
  set('Input.Content', `${MARK} do form ket qua ${stamp} ${t}`); set('Input.Proposal', `${MARK} ${t}`); set('Input.SourceNote', `${MARK} do-form-ket-qua`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) { const o = lv.options.find((x) => String(x.value).toUpperCase() === 'TINH'); if (o) p['Input.HandlingLevel'] = o.value; }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error(`Không tạo được hồ sơ: HTTP ${res.status} ${cut(plain(await res.text()), 160)}`);
  const s = await st(id);
  rec = { id, code: s.code, level: 'tinh', by: 'MTTQ_TINH', at: new Date().toISOString(), script: 'do-form-ket-qua-20261008' };
  const ds = fs.existsSync(SO_HO_SO) ? JSON.parse(fs.readFileSync(SO_HO_SO, 'utf8')) : [];
  ds.push(rec); fs.writeFileSync(SO_HO_SO, JSON.stringify(ds, null, 2));
  log(`tạo ${rec.code} — đang ở ${s.holder}`);
}
function forward(actions) {
  return (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
}
async function dua(id, dich) {
  for (let i = 0; i < 8; i++) {
    const s = await st(id);
    if (dich.test(s.holder)) return s;
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder));
    const c = S[who];
    if (!c) throw new Error(`không có phiên cho «${s.holder}»`);
    const v = (await api(c, 'GET', `/api/app/petition/${id}`)).data || {};
    const f = forward(v.availableActions);
    if (!f) throw new Error(`«${s.holder}» không có bước tiến`);
    let primaryOrganizationUnitId;
    const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(f.code)}`);
    if (pv.ok && pv.data) {
      const cand = pv.data.candidates || [];
      const pick = (who === 'UBND_TINH' && cand.find((x) => UNIT.SO.test(x.displayName))) || cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId);
      if (pv.data.requiresSelection || who === 'UBND_TINH') primaryOrganizationUnitId = pick?.organizationUnitId;
    }
    const r = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, { actionCode: f.code, note: `${MARK} chuyen buoc`, expectedPositionVersion: s.pv, primaryOrganizationUnitId });
    const s2 = await st(id);
    if (s2.holder === s.holder && s2.step === s.step) throw new Error(`chuyển ${f.code} không đổi (HTTP ${r.status} ${r.msg})`);
  }
  throw new Error('quá 8 bước');
}
function tag(html, re) { return [...html.matchAll(re)].map((m) => m[0]); }
function attrs(t) { return Object.fromEntries([...t.matchAll(/([\w:-]+)(?:\s*=\s*"([^"]*)")?/g)].slice(1).map((m) => [m[1], m[2] ?? true])); }

const ketQua = { base: BASE, at: new Date().toISOString(), hoSo: null, form: null, cleanup: null };
try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) {
    const c = new Client(u);
    if ((await c.login(u, process.env.MTTQ_QA_PASS)).ok) S[k] = c; else log(`login lỗi ${k}`);
  }
  await tao(S.MTTQ_TINH);
  const s = await dua(rec.id, UNIT.SO);
  ketQua.hoSo = { code: rec.code, step: s.step, holder: s.holder };
  const res = await S.SO.get(`/admin/Petitions/Detail/${rec.id}`);
  const html = await res.text();
  if (isDenied(res)) throw new Error(`Sở không mở được chi tiết HTTP ${res.status}`);
  const forms = tag(html, /<form\b[\s\S]*?<\/form>/gi).filter((f) => /UpsertPetitionResult/i.test(f));
  ketQua.form = forms.map((f) => ({
    action: (f.match(/action="([^"]*)"/i) || [])[1],
    enctype: (f.match(/enctype="([^"]*)"/i) || [])[1],
    inputs: tag(f, /<(input|textarea|select)\b[^>]*>/gi).map(attrs).filter((a) => a.type !== 'hidden').map((a) => ({ name: a.name, type: a.type || 'textarea/select', accept: a.accept, multiple: a.multiple, required: a.required, maxlength: a.maxlength, id: a.id })),
    hidden: tag(f, /<input\b[^>]*type="hidden"[^>]*>/gi).map(attrs).map((a) => a.name),
    text: cut(plain(f), 1500),
  }));
  ketQua.dataAttrs = cut((html.match(/data-(max|allowed|accept)[\w-]*="[^"]*"/gi) || []).join(' | '), 800);
  ketQua.scriptHints = cut((html.match(/(maxFileSize|MaxFileSize|allowedExtensions|AllowedExtensions|maxSize)[^;\n]{0,120}/g) || []).join(' | '), 800);
  log(`form kết quả: ${forms.length} — ${JSON.stringify(ketQua.form?.[0]?.inputs)}`);
} catch (e) {
  ketQua.loi = String(e.message || e);
  log(`LỖI: ${ketQua.loi}`);
} finally {
  if (rec) {
    const d = await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} do form ket qua` });
    const s = await st(rec.id);
    ketQua.cleanup = { code: rec.code, http: d.status, isDeleted: s.deleted };
    log(`dọn ${rec.code}: HTTP ${d.status}, isDeleted=${s.deleted}${s.deleted ? '' : ' — CLEANUP_FAILED'}`);
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(ketQua, null, 2));
  log(`ghi ${path.relative(repo, OUT)}`);
}
