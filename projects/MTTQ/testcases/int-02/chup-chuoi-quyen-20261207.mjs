/**
 * Tạo HS cấp tỉnh (Primary trống → Ban) → chuyển MTTQ→HĐND→UBND→Sở.
 * Mỗi bước: login từng role, mở chi tiết, chụp ảnh + ghi nút/actions.
 *
 *   node chup-chuoi-quyen-20261207.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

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
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-chup-chuoi-quyen`);
const PASS = process.env.MTTQ_QA_PASS;
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS;
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const cut = (s, n = 200) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const USERS = {
  ADMIN: { user: process.env.MTTQ_ADMIN_USER || 'admin', pass: ADMIN_PASS },
  BAN_TINH: { user: 'QA-AUTOTEST-ban-tinh', pass: PASS },
  MTTQ_TINH: { user: 'QA-AT-mttq-tinh', pass: PASS },
  HDND_TINH: { user: 'QA-AT-hdnd-tinh', pass: PASS },
  UBND_TINH: { user: 'QA-AT-ubnd-tinh', pass: PASS },
  SO: { user: 'QA-AT-songanh', pass: PASS },
};

fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const S = {};
const report = { url: BASE, stamp, hs: null, steps: [], cleanup: null };

function deniedHtml(text) {
  return /AccessDenied|Từ chối truy cập|cv-login-html/i.test(text || '');
}
async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  if (r.data == null && deniedHtml(r.text)) return { status: r.status, ok: false, data: null, msg: 'Từ chối truy cập' };
  return {
    status: r.status,
    ok: r.status >= 200 && r.status < 300,
    data: r.data,
    msg: cut(r.data?.error?.message || r.data?.error?.code || ''),
  };
}
async function st(id) {
  const r = await api(S.ADMIN, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status,
    pv: d.positionVersion,
    step: d.currentStepCode,
    holder: d.assignedOrganizationUnitName || null,
    code: d.petitionId,
    id: d.id,
    deleted: d.isDeleted === true,
  };
}
async function view(c, id) {
  const r = await api(c, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status,
    ok: r.ok && Boolean(d.id),
    actions: (d.availableActions || []).map((a) => `${a.code}:${a.label || ''}`),
    holder: d.assignedOrganizationUnitName || null,
    step: d.currentStepCode,
  };
}
async function listHas(c, id, mode) {
  const r = await api(c, 'GET', '/api/app/petition?' + new URLSearchParams({
    accessMode: mode, filter: '', MaxResultCount: '100', includeDeleted: 'false',
    sorting: 'CreationTime DESC', skipCount: '0',
  }));
  if (!r.ok) return { ok: false, inList: false, http: r.status };
  let hit = (r.data.items || []).some((p) => p.id === id);
  if (!hit) {
    const code = (await st(id)).code;
    const f = await api(c, 'GET', `/api/app/petition?Filter=${encodeURIComponent(code)}&accessMode=${mode}&MaxResultCount=20&includeDeleted=false`);
    hit = (f.data?.items || []).some((p) => p.id === id);
  }
  return { ok: true, inList: hit, http: r.status };
}

async function taoTinh(c) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) throw new Error('CreateManual denied');
  const html = await page.text();
  const f = parseForm(html);
  const p = {};
  const skipAuto = /PrimaryOrganizationUnitId|AssignedOrganizationUnitId/i;
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    if (x.type === 'select' && !p[n] && !skipAuto.test(n)) {
      const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  for (const k of Object.keys(p)) if (skipAuto.test(k)) p[k] = '';
  const t = Date.now();
  const set = (n, v) => { if (n in p) p[n] = v; };
  set('Input.SenderFullName', `${MARK} Nguyen Van Chup`);
  set('Input.SenderPhone', '0900123456');
  set('Input.SenderEmail', `qa-chup-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} chup-chuoi-quyen ${stamp}`);
  set('Input.Proposal', `${MARK} chup`);
  set('Input.SourceNote', `${MARK} chup-chuoi-quyen`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const o = lv.options.find((x) => String(x.value).toUpperCase() === 'TINH');
    if (o) p['Input.HandlingLevel'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error('không tạo được HS: ' + cut(await res.text()));
  return st(id);
}

async function chuyen(c, id, code, primaryHint) {
  const s = await st(id);
  let primaryOrganizationUnitId;
  const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  if (pv.ok && pv.data) {
    const cand = pv.data.candidates || [];
    const pick = (primaryHint && cand.find((x) => primaryHint.test(x.displayName)))
      || cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId)
      || cand[0];
    if (pv.data.requiresSelection || primaryHint) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
    actionCode: code,
    note: `${MARK} chup ${stamp}`,
    expectedPositionVersion: s.pv,
    primaryOrganizationUnitId,
  });
}

async function loginHttpAll() {
  for (const [who, cred] of Object.entries(USERS)) {
    const c = new Client(who);
    const r = await c.login(cred.user, cred.pass);
    if (!r.ok) throw new Error(`login HTTP ${who} fail: ${r.reason}`);
    S[who] = c;
    log(`HTTP login ${who} OK`);
  }
}

async function shotRole(browser, who, id, label, seq) {
  const cred = USERS[who];
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const row = { seq, label, who, user: cred.user, holder: null, step: null, detailOk: false, detailHttp: null, processing: null, following: null, actions: [], uiButtons: [], shot: null, note: '' };

  try {
    await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', cred.user);
    await page.fill('input[name="LoginInput.Password"]', cred.pass);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
      page.click('button[type="submit"], input[type="submit"]'),
    ]);
    if (/\/Account\/Login/i.test(page.url())) {
      row.note = 'UI login fail';
      const p = path.join(OUT, 'shots', `${seq}-${who}-LOGIN-FAIL.png`);
      await page.screenshot({ path: p, fullPage: true });
      row.shot = p;
      await context.close();
      return row;
    }

    const v = await view(S[who], id);
    const pMode = await listHas(S[who], id, 'Processing');
    const fMode = await listHas(S[who], id, 'Following');
    row.detailOk = v.ok;
    row.detailHttp = v.http;
    row.actions = v.actions;
    row.holder = v.holder;
    row.step = v.step;
    row.processing = pMode.inList;
    row.following = fMode.inList;

    const detailUrl = `${BASE}/admin/Petitions/Detail/${id}`;
    const res = await page.goto(detailUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);
    const finalUrl = page.url();
    const status = res?.status();
    if (/AccessDenied/i.test(finalUrl) || status === 403) {
      row.note = 'UI AccessDenied';
    } else if (/\/Account\/Login/i.test(finalUrl)) {
      row.note = 'UI về Login';
    } else if (!v.ok) {
      row.note = `API detail HTTP ${v.http}`;
    } else {
      row.note = 'Mở được chi tiết';
      const btns = await page.locator('button:visible, a.btn:visible, input[type="submit"]:visible').allTextContents();
      row.uiButtons = btns.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 25);
    }
    const shotPath = path.join(OUT, 'shots', `${seq}-${who}.png`);
    await page.screenshot({ path: shotPath, fullPage: true });
    row.shot = shotPath;
  } catch (e) {
    row.note = String(e.message || e).slice(0, 180);
    try {
      const shotPath = path.join(OUT, 'shots', `${seq}-${who}-ERR.png`);
      await page.screenshot({ path: shotPath, fullPage: true });
      row.shot = shotPath;
    } catch { /* ignore */ }
  }
  await context.close();
  log(`${seq} ${who}: detailOk=${row.detailOk} P=${row.processing} F=${row.following} actions=${row.actions.length} · ${row.note}`);
  return row;
}

async function snapStep(browser, id, stepLabel, roles, seqBase) {
  const state = await st(id);
  const block = { stepLabel, holder: state.holder, step: state.step, code: state.code, views: [] };
  let i = 0;
  for (const who of roles) {
    const seq = String(seqBase + i).padStart(2, '0');
    block.views.push(await shotRole(browser, who, id, stepLabel, seq));
    i += 1;
  }
  report.steps.push(block);
  return block;
}

await loginHttpAll();
log('Tạo HS cấp tỉnh (Primary trống)…');
const hs = await taoTinh(S.MTTQ_TINH);
report.hs = hs;
log(`HS ${hs.code} holder=${hs.holder} step=${hs.step}`);

const browser = await chromium.launch({ headless: true });
const ALL = ['BAN_TINH', 'MTTQ_TINH', 'HDND_TINH', 'UBND_TINH', 'SO'];

try {
  // 1) Sau tạo — đang ở Ban
  await snapStep(browser, hs.id, '1-Sau tạo (B1 Ban)', ALL, 10);

  // 2) Ban → MTTQ phân loại
  {
    const v = await view(S.BAN_TINH, hs.id);
    const act = (v.actions.find((a) => /B1_B2|Gửi MTTQ/i.test(a)) || '').split(':')[0];
    if (!act) throw new Error('Ban không có nút Gửi MTTQ: ' + v.actions.join('; '));
    const r = await chuyen(S.BAN_TINH, hs.id, act);
    if (!r.ok) throw new Error('Chuyển Ban→MTTQ fail: ' + r.msg);
    log(`Chuyển ${act} → holder=${(await st(hs.id)).holder}`);
  }
  await snapStep(browser, hs.id, '2-Sau Ban→MTTQ (B2)', ALL, 20);

  // 3) MTTQ → HĐND
  {
    const v = await view(S.MTTQ_TINH, hs.id);
    const act = (v.actions.find((a) => /B2_B3|Chuyển HĐND/i.test(a)) || '').split(':')[0];
    if (!act) throw new Error('MTTQ không có nút Chuyển HĐND: ' + v.actions.join('; '));
    const r = await chuyen(S.MTTQ_TINH, hs.id, act, /HĐND tỉnh/i);
    if (!r.ok) throw new Error('Chuyển MTTQ→HĐND fail: ' + r.msg);
    log(`Chuyển ${act} → holder=${(await st(hs.id)).holder}`);
  }
  await snapStep(browser, hs.id, '3-Sau MTTQ→HĐND (B3)', ALL, 30);

  // 4) HĐND → UBND
  {
    const v = await view(S.HDND_TINH, hs.id);
    const act = (v.actions.find((a) => /B3_B4|Chuyển UBND/i.test(a)) || '').split(':')[0];
    if (!act) throw new Error('HĐND không có nút Chuyển UBND: ' + v.actions.join('; '));
    const r = await chuyen(S.HDND_TINH, hs.id, act, /UBND tỉnh/i);
    if (!r.ok) throw new Error('Chuyển HĐND→UBND fail: ' + r.msg);
    log(`Chuyển ${act} → holder=${(await st(hs.id)).holder}`);
  }
  await snapStep(browser, hs.id, '4-Sau HĐND→UBND (B4)', ALL, 40);

  // 5) UBND → Sở
  {
    const v = await view(S.UBND_TINH, hs.id);
    const act = (v.actions.find((a) => /B4_B5|Giao sở/i.test(a)) || '').split(':')[0];
    if (!act) throw new Error('UBND không có nút Giao sở: ' + v.actions.join('; '));
    const r = await chuyen(S.UBND_TINH, hs.id, act, /Sở Nông nghiệp/i);
    if (!r.ok) throw new Error('Chuyển UBND→Sở fail: ' + r.msg);
    log(`Chuyển ${act} → holder=${(await st(hs.id)).holder}`);
  }
  await snapStep(browser, hs.id, '5-Sau UBND→Sở (B5)', ALL, 50);
} finally {
  await browser.close();
  const del = await api(S.ADMIN, 'POST', `/api/app/petition/${hs.id}/soft-delete`, {
    reason: `${MARK} chup-chuoi-quyen dọn ${stamp}`,
  });
  const again = await st(hs.id);
  report.cleanup = { code: hs.code, deleted: again.deleted, http: del.status };
  log(`cleanup ${hs.code} deleted=${again.deleted}`);
}

const md = [
  `# Chụp chuỗi quyền chi tiết — ${stamp.slice(0, 12)}`,
  '',
  `- URL: ${BASE}`,
  `- HS: **${report.hs.code}** (đã soft-delete=${report.cleanup?.deleted})`,
  `- Tạo bởi: MTTQ tỉnh · Primary trống → kỳ vọng vào Ban`,
  '',
];
for (const step of report.steps) {
  md.push(`## ${step.stepLabel}`);
  md.push('');
  md.push(`Holder: **${step.holder}** · step \`${step.step}\``);
  md.push('');
  md.push('| Role | User | Detail | P | F | API actions | UI note | Ảnh |');
  md.push('|---|---|---|---|---|---|---|---|');
  for (const v of step.views) {
    const shotRel = v.shot ? path.relative(OUT, v.shot).replace(/\\/g, '/') : '—';
    md.push(`| ${v.who} | ${v.user} | ${v.detailOk} (${v.detailHttp}) | ${v.processing} | ${v.following} | ${cut(v.actions.join('; ') || '—', 90)} | ${cut(v.note, 40)} | ${shotRel} |`);
  }
  md.push('');
  for (const v of step.views) {
    if (!v.shot) continue;
    md.push(`### ${v.who} — ${v.user}`);
    md.push(`- Detail OK: ${v.detailOk} · Processing=${v.processing} · Following=${v.following}`);
    md.push(`- Actions: ${v.actions.join(' · ') || '—'}`);
    if (v.uiButtons?.length) md.push(`- Nút UI: ${v.uiButtons.slice(0, 12).join(' · ')}`);
    md.push('');
    md.push(`![${v.who}](${path.relative(OUT, v.shot).replace(/\\/g, '/')})`);
    md.push('');
  }
}
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md.join('\n'), 'utf8');
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(report, null, 2), 'utf8');
log(`REPORT → ${OUT}`);
console.log('\n' + md.filter((l) => l.startsWith('|') || l.startsWith('##') || l.startsWith('- HS') || l.startsWith('Holder')).join('\n'));
