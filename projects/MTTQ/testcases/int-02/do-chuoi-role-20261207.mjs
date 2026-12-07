/**
 * Đo hành vi hiện tại (không chấm Pass/Fail nghiệp vụ) cho:
 *   Q-MTTQ-119 · Q-MTTQ-165 · Q-MTTQ-182 · chuỗi chuyển đúng vai
 * Tạo HS QA-AUTOTEST mới, chuyển vài chặng, đọc Processing/Following + GET detail từng role.
 * Cuối cùng soft-delete + đọc lại.
 *
 *   node do-chuoi-role-20261207.mjs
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
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-do-chuoi-role`);
const USERS = {
  ADMIN: process.env.MTTQ_ADMIN_USER || 'admin',
  ADMIN_SUPER: 'QA-AT-admin-super',
  BAN_TINH: 'QA-AUTOTEST-ban-tinh',
  BAN_XA: 'QA-AUTOTEST-ban-xa',
  MTTQ_TINH: 'QA-AT-mttq-tinh',
  MTTQ_XA: 'QA-AT-mttq-xa-a',
  MTTQ_XA_B: 'QA-AT-mttq-xa-b',
  HDND_TINH: 'QA-AT-hdnd-tinh',
  HDND_XA: 'QA-AT-hdnd-xa-a',
  UBND_TINH: 'QA-AT-ubnd-tinh',
  UBND_XA: 'QA-AT-ubnd-xa-a',
  SO: 'QA-AT-songanh',
};
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i,
  MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  MTTQ_XA: /MTTQ.*(Đình Phong|Thục Phán)/i,
  HDND_TINH: /HĐND tỉnh/i,
  HDND_XA: /HĐND.*(Đình Phong|Thục Phán)/i,
  UBND_TINH: /UBND tỉnh/i,
  UBND_XA: /UBND.*(Đình Phong|Thục Phán)/i,
  SO: /Sở Nông nghiệp/i,
};
const PASS = process.env.MTTQ_QA_PASS;
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS;

const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const cut = (s, n = 220) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const S = {};
const made = [];
const report = { url: BASE, stamp, startedAt: new Date().toISOString(), login: {}, q119: null, q165: null, q182: null, chuoiTinh: [], chuoiXa: [], cleanup: [], notes: [] };

function trangTuChoi(text) {
  return /AccessDenied|cv-login-html|Từ chối truy cập/i.test(text || '');
}
async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  if (r.data == null && trangTuChoi(r.text)) return { status: r.status, ok: false, data: null, msg: 'trả trang «Từ chối truy cập»', text: cut(r.text) };
  const msg = r.data?.error?.message || r.data?.error?.code || '';
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(msg, 160) };
}
async function st(id) {
  const r = await api(S.ADMIN || S.ADMIN_SUPER, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, pv: d.positionVersion, step: d.currentStepCode, process: d.currentProcessCode,
    holder: d.assignedOrganizationUnitName || null, deleted: d.isDeleted === true, code: d.petitionId, id: d.id,
  };
}
async function view(c, id) {
  const r = await api(c, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, ok: r.ok && Boolean(d.id),
    actions: (d.availableActions || []).map((a) => `${a.code}:${a.label || ''}`),
    holder: d.assignedOrganizationUnitName || null,
    step: d.currentStepCode,
    msg: r.msg,
  };
}
async function listHas(c, id, mode) {
  const r = await api(c, 'GET', '/api/app/petition?' + new URLSearchParams({
    accessMode: mode,
    filter: '', status: '', categoryId: '', handlingLevel: '', assignedOrganizationUnitId: '',
    fromDate: '', toDate: '', overdueOnly: 'false', includeDeleted: 'false',
    sorting: 'CreationTime DESC', skipCount: '0', maxResultCount: '100',
  }));
  if (!r.ok || r.data?.totalCount === undefined) return { ok: false, blocked: true, http: r.status, msg: r.msg || 'không đọc totalCount' };
  const items = r.data.items || [];
  const hit = items.some((p) => p.id === id);
  // Nếu không thấy trong 100 đầu, lọc theo mã
  if (!hit) {
    const code = (await st(id)).code;
    const f = await api(c, 'GET', `/api/app/petition?Filter=${encodeURIComponent(code)}&accessMode=${mode}&MaxResultCount=20&includeDeleted=false`);
    const hit2 = (f.data?.items || []).some((p) => p.id === id);
    return { ok: true, blocked: false, http: r.status, total: r.data.totalCount, inList: hit2, viaFilter: true, code };
  }
  return { ok: true, blocked: false, http: r.status, total: r.data.totalCount, inList: true, viaFilter: false };
}
async function snap(who, id, label) {
  const c = S[who];
  if (!c) return { who, label, login: false };
  const v = await view(c, id);
  const p = await listHas(c, id, 'Processing');
  const f = await listHas(c, id, 'Following');
  return {
    who, user: USERS[who], label,
    detailHttp: v.http, detailOk: v.ok, actions: v.actions, holder: v.holder, step: v.step, detailMsg: v.msg,
    processing: p, following: f,
  };
}
function forward(actions) {
  return (actions || []).find((a) => {
    const [code, label = ''] = String(a).split(':');
    return !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(label);
  });
}
async function chuyen(c, id, code, primaryHint) {
  const s = await st(id);
  let primaryOrganizationUnitId;
  const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  if (pv.ok && pv.data) {
    const cand = pv.data.candidates || [];
    const pick = (primaryHint && cand.find((x) => primaryHint.test(x.displayName))) || cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId);
    if (pv.data.requiresSelection || primaryHint) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
    actionCode: code, note: `${MARK} do-chuoi-role ${stamp}`, expectedPositionVersion: s.pv, primaryOrganizationUnitId,
  });
}
async function tao(c, level, ward, tag) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) throw new Error(`form tạo bị chặn: ${page.status} ${page.finalUrl}`);
  const html = await page.text();
  const f = parseForm(html);
  const p = {};
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    // Không tự chọn PrimaryOrganizationUnitId — UI mặc định để trống; tự chọn = nhét đơn vị đầu dropdown (MTTQ/HĐND) → holder sai (L-71 giả).
    if (x.type === 'select' && !p[n] && !/PrimaryOrganizationUnitId|AssignedOrganizationUnitId/i.test(n)) {
      const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  const t = Date.now();
  const set = (n, v) => { if (n in p) p[n] = v; };
  set('Input.SenderFullName', `${MARK} Nguyen Van Do`);
  set('Input.SenderPhone', '0900123456');
  set('Input.SenderEmail', `qa-do-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} chuoi-role ${tag} ${stamp}`);
  set('Input.Proposal', `${MARK} ${tag}`);
  set('Input.SourceNote', `${MARK} do-chuoi-role-20261207`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const o = lv.options.find((x) => String(x.value).toUpperCase() === (level === 'tinh' ? 'TINH' : 'XA'));
    if (o) p['Input.HandlingLevel'] = o.value;
  }
  if (ward) {
    const o = f['Input.AreaWardId']?.options?.find((x) => x.value && String(x.text || '').includes(ward));
    if (!o) throw new Error(`form không có địa bàn ${ward}`);
    p['Input.AreaWardId'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error(`không tạo được HS: ${cut(await res.text())}`);
  const rec = { id, code: (await st(id)).code, tag };
  made.push(rec);
  return rec;
}
async function loginAll() {
  const admin = new Client('ADMIN');
  const a = await admin.login(USERS.ADMIN, ADMIN_PASS);
  report.login.ADMIN = { user: USERS.ADMIN, ok: !!a.ok, reason: a.reason || null };
  if (!a.ok) throw new Error(`admin login fail: ${a.reason}`);
  S.ADMIN = admin;

  for (const [who, user] of Object.entries(USERS)) {
    if (who === 'ADMIN') continue;
    const c = new Client(who);
    const r = await c.login(user, PASS);
    report.login[who] = { user, ok: !!r.ok, reason: r.reason || null };
    log(`login ${who} (${user}): ${r.ok ? 'OK' : 'FAIL ' + (r.reason || '')}`);
    if (r.ok) S[who] = c;
  }
}
async function hop(who, id, hint) {
  const c = S[who];
  if (!c) return { ok: false, why: `không có phiên ${who}` };
  const v = await view(c, id);
  const act = forward(v.actions);
  if (!act) return { ok: false, why: `«${who}» không có nút chuyển`, actions: v.actions, holder: v.holder };
  const code = act.split(':')[0];
  const r = await chuyen(c, id, code, hint);
  const s2 = await st(id);
  return { ok: r.ok && Boolean(s2.holder), code, label: act, http: r.status, msg: r.msg, holderAfter: s2.holder, stepAfter: s2.step };
}

function mdEscape(s) { return String(s ?? '').replace(/\|/g, '\\|'); }
function writeReport() {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(report, null, 2));
  const lines = [
    `# Đo chuỗi role / Ban / người tạo — ${stamp}`,
    '',
    `- URL: ${BASE}`,
    `- Thời điểm: ${report.startedAt}`,
    `- Mục đích: quan sát hành vi hiện tại để QA quyết đúng/sai (không chấm bug ở đây)`,
    '',
    '## 1. Login',
    '',
    '| Vai | User | OK | Lý do |',
    '|---|---|---|---|',
  ];
  for (const [k, v] of Object.entries(report.login)) {
    lines.push(`| ${k} | ${v.user} | ${v.ok} | ${mdEscape(v.reason || '')} |`);
  }
  const blockSnap = (title, arr) => {
    lines.push('', `## ${title}`, '');
    if (!arr?.length) { lines.push('_Không có dữ liệu_'); return; }
    lines.push('| Vai | Detail OK | HTTP | Processing có HS | Following có HS | Actions | Holder |');
    lines.push('|---|---|---|---|---|---|---|');
    for (const s of arr) {
      lines.push(`| ${s.who} | ${s.detailOk} | ${s.detailHttp} | ${s.processing?.inList} | ${s.following?.inList} | ${mdEscape((s.actions || []).slice(0, 4).join('; '))} | ${mdEscape(s.holder || '')} |`);
    }
  };
  lines.push('', '## 2. Q-MTTQ-119 — người tạo khi HS ở B1 Ban', '');
  if (report.q119) {
    lines.push(`- HS: \`${report.q119.code}\` · holder sau tạo: **${report.q119.holderAfterCreate}** · step: \`${report.q119.stepAfterCreate}\``);
    lines.push(`- Người tạo: \`${report.q119.creator}\``);
    lines.push('');
    lines.push('| Góc đo | Kết quả |');
    lines.push('|---|---|');
    lines.push(`| Processing có HS | ${report.q119.creatorSnap?.processing?.inList} |`);
    lines.push(`| Following có HS | ${report.q119.creatorSnap?.following?.inList} |`);
    lines.push(`| GET detail OK | ${report.q119.creatorSnap?.detailOk} (HTTP ${report.q119.creatorSnap?.detailHttp}) |`);
    lines.push(`| Ban tỉnh Processing | ${report.q119.banSnap?.processing?.inList} |`);
    lines.push(`| Ban tỉnh detail OK | ${report.q119.banSnap?.detailOk} |`);
    lines.push('');
    lines.push(`> **Quan sát (không phải kỳ vọng):** ${report.q119.tomTat}`);
  }
  lines.push('', '## 3. Q-MTTQ-165 — phạm vi Ban tỉnh', '');
  if (report.q165) {
    lines.push(`- Ban tạo HS: ${report.q165.banCreateOk ? 'được' : 'không'} — ${mdEscape(report.q165.banCreateNote || '')}`);
    if (report.q165.banCreated) {
      lines.push(`- HS Ban tạo: \`${report.q165.banCreated.code}\` · holder: **${report.q165.banCreated.holder}** · step: \`${report.q165.banCreated.step}\``);
    }
    lines.push(`- Ban thấy HS người khác vừa tạo (đang ở Ban): Processing=${report.q165.seesForeignAtBan?.processing?.inList} detail=${report.q165.seesForeignAtBan?.detailOk}`);
  }
  lines.push('', '## 4. Q-MTTQ-182 — Ban xã', '');
  if (report.q182) {
    lines.push(`- Login Ban xã: **${report.q182.loginOk}** ${mdEscape(report.q182.loginReason || '')}`);
    if (report.q182.snap) {
      lines.push(`- Với HS tỉnh ở B1: detailOk=${report.q182.snap.detailOk} Processing=${report.q182.snap.processing?.inList} Following=${report.q182.snap.following?.inList}`);
    }
    if (report.q182.xaSnap) {
      lines.push(`- Với HS xã: detailOk=${report.q182.xaSnap.detailOk} Processing=${report.q182.xaSnap.processing?.inList}`);
    }
    lines.push(`> ${report.q182.tomTat}`);
  }
  blockSnap('5. Chuỗi tỉnh — sau mỗi hop', report.chuoiTinh.flatMap((h) => h.snaps || []));
  lines.push('', '### Các hop chuyển', '');
  for (const h of report.chuoiTinh) {
    lines.push(`- ${h.from} → action \`${h.action || '?'}\` → holder **${h.holderAfter || '?'}** · ok=${h.ok} · ${mdEscape(h.why || h.msg || '')}`);
  }
  blockSnap('6. Chuỗi xã — snapshot', report.chuoiXa.flatMap((h) => h.snaps || []));
  lines.push('', '## 7. Cleanup', '');
  for (const c of report.cleanup) lines.push(`- ${c.code}: deleted=${c.deleted} · ${mdEscape(c.note || '')}`);
  if (report.notes.length) {
    lines.push('', '## Ghi chú', '');
    for (const n of report.notes) lines.push(`- ${n}`);
  }
  lines.push('', '---', '', 'QA dùng bảng trên để quyết: chấp nhận hành vi / ghi bug / chốt Q-119·165·182.');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
  log(`Đã ghi ${OUT}`);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  await loginAll();

  // ----- Q-119 + Q-165 nền: MTTQ tỉnh tạo HS -----
  log('Tạo HS tỉnh (người tạo = MTTQ_TINH)');
  const hsTinh = await tao(S.MTTQ_TINH, 'tinh', '', 'Q119');
  const after = await st(hsTinh.id);
  log(`HS ${hsTinh.code} holder=${after.holder} step=${after.step}`);

  const creatorSnap = await snap('MTTQ_TINH', hsTinh.id, 'người tạo ngay sau tạo');
  const banSnap = S.BAN_TINH ? await snap('BAN_TINH', hsTinh.id, 'Ban tỉnh ngay sau tạo') : null;
  const hdndSnapEarly = S.HDND_TINH ? await snap('HDND_TINH', hsTinh.id, 'HĐND tỉnh khi HS chưa tới') : null;

  report.q119 = {
    code: hsTinh.code, id: hsTinh.id, creator: USERS.MTTQ_TINH,
    holderAfterCreate: after.holder, stepAfterCreate: after.step,
    creatorSnap, banSnap, hdndSnapEarly,
    tomTat: [
      `Người tạo Processing=${creatorSnap.processing?.inList}`,
      `Following=${creatorSnap.following?.inList}`,
      `detailOk=${creatorSnap.detailOk}`,
      `Ban Processing=${banSnap?.processing?.inList}`,
      `Ban detail=${banSnap?.detailOk}`,
      `HĐND sớm detail=${hdndSnapEarly?.detailOk}`,
    ].join(' · '),
  };

  report.q165 = {
    seesForeignAtBan: banSnap,
    banCreateOk: false, banCreateNote: '', banCreated: null,
  };
  if (S.BAN_TINH) {
    try {
      const banHs = await tao(S.BAN_TINH, 'tinh', '', 'Q165-ban-tao');
      const b = await st(banHs.id);
      report.q165.banCreateOk = true;
      report.q165.banCreated = { code: banHs.code, id: banHs.id, holder: b.holder, step: b.step };
      log(`Ban tạo được ${banHs.code} → holder=${b.holder}`);
    } catch (e) {
      report.q165.banCreateOk = false;
      report.q165.banCreateNote = cut(e.message);
      log(`Ban tạo fail: ${e.message}`);
    }
  } else {
    report.q165.banCreateNote = 'không login được BAN_TINH';
  }

  // ----- Q-182 Ban xã -----
  report.q182 = {
    loginOk: !!S.BAN_XA,
    loginReason: report.login.BAN_XA?.reason || (S.BAN_XA ? null : 'login fail'),
    snap: null, xaSnap: null, tomTat: '',
  };
  if (S.BAN_XA) {
    report.q182.snap = await snap('BAN_XA', hsTinh.id, 'Ban xã vs HS tỉnh B1');
  }
  let hsXa = null;
  if (S.MTTQ_XA) {
    try {
      hsXa = await tao(S.MTTQ_XA, 'xa', 'Đình Phong', 'Q182-xa');
      const sx = await st(hsXa.id);
      log(`HS xã ${hsXa.code} holder=${sx.holder}`);
      if (S.BAN_XA) report.q182.xaSnap = await snap('BAN_XA', hsXa.id, 'Ban xã vs HS xã');
      if (S.MTTQ_XA_B) {
        const cross = await snap('MTTQ_XA_B', hsXa.id, 'xã B vs HS xã A');
        report.notes.push(`Đối chứng mttq-xa-b: detailOk=${cross.detailOk} Processing=${cross.processing?.inList}`);
      }
    } catch (e) {
      report.notes.push(`Tạo HS xã fail: ${cut(e.message)}`);
    }
  }
  report.q182.tomTat = S.BAN_XA
    ? `Login OK. HS tỉnh: detail=${report.q182.snap?.detailOk} P=${report.q182.snap?.processing?.inList}. HS xã: detail=${report.q182.xaSnap?.detailOk} P=${report.q182.xaSnap?.processing?.inList}`
    : `Login Ban xã FAIL — ${report.q182.loginReason}`;

  // ----- Chuỗi tỉnh: chuyển từng bước bằng đúng vai đang giữ -----
  log('Chuỗi tỉnh: chuyển theo holder');
  let cur = hsTinh.id;
  const chainWho = ['BAN_TINH', 'MTTQ_TINH', 'HDND_TINH', 'UBND_TINH', 'SO'];
  for (let i = 0; i < 5; i++) {
    const s0 = await st(cur);
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s0.holder || '')) || null;
    const snapsBefore = [];
    for (const w of ['BAN_TINH', 'MTTQ_TINH', 'HDND_TINH', 'UBND_TINH', 'SO', 'MTTQ_XA_B']) {
      if (S[w]) snapsBefore.push(await snap(w, cur, `trước hop ${i + 1} · holder=${s0.holder}`));
    }
    if (!who || !S[who]) {
      report.chuoiTinh.push({ from: s0.holder, ok: false, why: `không map được holder → phiên (${s0.holder})`, snaps: snapsBefore });
      report.notes.push(`Dừng chuỗi tỉnh ở chặng ${i + 1}: holder «${s0.holder}»`);
      break;
    }
    const hint = who === 'UBND_TINH' ? UNIT.SO : null;
    const r = await hop(who, cur, hint);
    const snapsAfter = [];
    for (const w of ['BAN_TINH', 'MTTQ_TINH', 'HDND_TINH', 'UBND_TINH', 'SO']) {
      if (S[w]) snapsAfter.push(await snap(w, cur, `sau hop ${i + 1} · ${who} chuyển`));
    }
    report.chuoiTinh.push({
      from: s0.holder, who, action: r.label || r.code, ok: r.ok, msg: r.msg, why: r.why,
      holderAfter: r.holderAfter, stepAfter: r.stepAfter, snaps: snapsAfter,
    });
    log(`hop ${i + 1}: ${who} ${r.label || r.why} → ${r.holderAfter}`);
    if (!r.ok) break;
    // Dừng sớm nếu đã tới Sở (đủ để thấy pattern)
    if (UNIT.SO.test(r.holderAfter || '')) break;
  }

  // ----- Chuỗi xã ngắn -----
  if (hsXa && S.MTTQ_XA) {
    log('Chuỗi xã 1–2 hop');
    const s0 = await st(hsXa.id);
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s0.holder || ''));
    const before = [];
    for (const w of ['MTTQ_XA', 'HDND_XA', 'UBND_XA', 'BAN_XA']) {
      if (S[w]) before.push(await snap(w, hsXa.id, `xã trước chuyển · ${s0.holder}`));
    }
    if (who && S[who]) {
      const r = await hop(who, hsXa.id, null);
      const afterSnaps = [];
      for (const w of ['MTTQ_XA', 'HDND_XA', 'UBND_XA']) {
        if (S[w]) afterSnaps.push(await snap(w, hsXa.id, `xã sau chuyển`));
      }
      report.chuoiXa.push({ from: s0.holder, who, action: r.label, ok: r.ok, holderAfter: r.holderAfter, snaps: [...before, ...afterSnaps] });
    } else {
      report.chuoiXa.push({ from: s0.holder, ok: false, why: 'không map holder xã', snaps: before });
    }
  }

  // ----- Cleanup -----
  for (const rec of made) {
    const d = await api(S.ADMIN, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} do-chuoi-role dọn ${stamp}` });
    const s = await st(rec.id);
    report.cleanup.push({ code: rec.code, deleted: s.deleted, http: d.status, note: d.msg || '' });
    log(`dọn ${rec.code}: deleted=${s.deleted}`);
  }

  report.finishedAt = new Date().toISOString();
  writeReport();
}

main().catch((e) => {
  report.notes.push(`CRASH: ${e.stack || e.message}`);
  try { writeReport(); } catch { /* ignore */ }
  console.error(e);
  process.exit(1);
});
