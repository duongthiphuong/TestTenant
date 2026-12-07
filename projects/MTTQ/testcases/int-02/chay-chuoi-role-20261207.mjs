/**
 * Chạy INT02_391–412 (lõi đo được) — ghi results/, không ghi sheet trừ --ghi-sheet.
 * Kỳ vọng cứng theo R-01/R-08/R-09; Q-119/165/182: ghi nhận + Blocked/Pending khi cần.
 *
 *   node chay-chuoi-role-20261207.mjs
 *   node chay-chuoi-role-20261207.mjs --chi 401,402,412
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import CASES from './tc-data/chuoi-role-20261207.mjs';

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
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-chuoi-role`);
const PASS = process.env.MTTQ_QA_PASS;
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS;
const USERS = {
  ADMIN: process.env.MTTQ_ADMIN_USER || 'admin',
  BAN_TINH: 'QA-AUTOTEST-ban-tinh', BAN_XA: 'QA-AUTOTEST-ban-xa',
  MTTQ_TINH: 'QA-AT-mttq-tinh', MTTQ_XA: 'QA-AT-mttq-xa-a', MTTQ_XA_B: 'QA-AT-mttq-xa-b',
  HDND_TINH: 'QA-AT-hdnd-tinh', HDND_XA: 'QA-AT-hdnd-xa-a',
  UBND_TINH: 'QA-AT-ubnd-tinh', UBND_XA: 'QA-AT-ubnd-xa-a', SO: 'QA-AT-songanh',
};
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i, MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  MTTQ_XA: /MTTQ.*(Đình Phong|Thục Phán)/i, HDND_TINH: /HĐND tỉnh/i,
  HDND_XA: /HĐND.*(Đình Phong|Thục Phán)/i, UBND_TINH: /UBND tỉnh/i,
  UBND_XA: /UBND.*(Đình Phong|Thục Phán)/i, SO: /Sở Nông nghiệp/i,
};

const chiArg = process.argv.includes('--chi') ? process.argv[process.argv.indexOf('--chi') + 1] : '';
const CHI = new Set((chiArg || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => (s.startsWith('INT02_') ? s : `INT02_${s}`)));

const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const cut = (s, n = 300) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const S = {};
const made = [];
const cases = {};
const finger = { url: BASE, startedAt: new Date().toISOString(), stamp, accounts: Object.keys(USERS) };

function tuChoi(t) { return /AccessDenied|cv-login-html|Từ chối truy cập/i.test(t || ''); }
async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  if (r.data == null && tuChoi(r.text)) return { status: r.status, ok: false, data: null, msg: 'Từ chối truy cập' };
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(r.data?.error?.message || '') };
}
async function st(id) {
  const r = await api(S.ADMIN, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return { http: r.status, pv: d.positionVersion, step: d.currentStepCode, holder: d.assignedOrganizationUnitName || null, deleted: d.isDeleted === true, code: d.petitionId };
}
async function view(c, id) {
  const r = await api(c, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return { http: r.status, ok: r.ok && Boolean(d.id), actions: (d.availableActions || []).map((a) => `${a.code}:${a.label || ''}`), holder: d.assignedOrganizationUnitName, msg: r.msg };
}
async function listHas(c, id, mode) {
  const code = (await st(id)).code;
  const r = await api(c, 'GET', `/api/app/petition?Filter=${encodeURIComponent(code)}&accessMode=${mode}&MaxResultCount=20&includeDeleted=false`);
  if (!r.ok || r.data?.totalCount === undefined) return { blocked: true, inList: false, http: r.status };
  return { blocked: false, inList: (r.data.items || []).some((p) => p.id === id), http: r.status, total: r.data.totalCount };
}
function forward(actions) {
  return (actions || []).find((a) => {
    const [code, label = ''] = String(a).split(':');
    return !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(label);
  });
}
async function chuyen(c, id, code, hint) {
  const s = await st(id);
  let primaryOrganizationUnitId;
  const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  if (pv.ok && pv.data) {
    const cand = pv.data.candidates || [];
    const pick = (hint && cand.find((x) => hint.test(x.displayName))) || cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId);
    if (pv.data.requiresSelection || hint) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, { actionCode: code, note: `${MARK} chuoi-role ${stamp}`, expectedPositionVersion: s.pv, primaryOrganizationUnitId });
}
async function tao(c, level, ward, tag) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) throw new Error('form tạo bị chặn');
  const html = await page.text();
  const f = parseForm(html);
  const p = {};
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    // Không tự chọn PrimaryOrganizationUnitId — để trống như UI (tránh holder giả L-71).
    if (x.type === 'select' && !p[n] && !/PrimaryOrganizationUnitId|AssignedOrganizationUnitId/i.test(n)) {
      const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  const t = Date.now();
  const set = (n, v) => { if (n in p) p[n] = v; };
  set('Input.SenderFullName', `${MARK} Nguyen Van Chay`);
  set('Input.SenderPhone', '0900111222');
  set('Input.SenderEmail', `qa-chay-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dc`);
  set('Input.Content', `${MARK} INT02 ${tag} ${stamp}`);
  set('Input.Proposal', `${MARK} ${tag}`);
  set('Input.SourceNote', `${MARK} chay-chuoi-role`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const o = lv.options.find((x) => String(x.value).toUpperCase() === (level === 'tinh' ? 'TINH' : 'XA'));
    if (o) p['Input.HandlingLevel'] = o.value;
  }
  if (ward) {
    const o = f['Input.AreaWardId']?.options?.find((x) => x.value && String(x.text || '').includes(ward));
    if (!o) throw new Error(`thiếu địa bàn ${ward}`);
    p['Input.AreaWardId'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error(`không tạo HS: ${cut(await res.text())}`);
  const rec = { id, code: (await st(id)).code, tag };
  made.push(rec);
  return rec;
}
async function hopTo(id, dichRe, hint) {
  const buoc = [];
  for (let i = 0; i < 8; i++) {
    const s = await st(id);
    if (dichRe.test(s.holder || '')) return { ok: true, buoc, holder: s.holder };
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder || ''));
    if (!who || !S[who]) return { ok: false, buoc, why: `không phiên cho «${s.holder}»` };
    const v = await view(S[who], id);
    const act = forward(v.actions);
    if (!act) return { ok: false, buoc, why: `${who} không nút chuyển`, actions: v.actions };
    const code = act.split(':')[0];
    const r = await chuyen(S[who], id, code, who === 'UBND_TINH' ? (hint || UNIT.SO) : null);
    buoc.push(`${who}:${act}`);
    const s2 = await st(id);
    if (s2.holder === s.holder && s2.step === s.step) return { ok: false, buoc, why: `chuyển không đổi (${r.status} ${r.msg})` };
  }
  return { ok: false, buoc, why: 'quá bước' };
}
function put(id, alias, status, bangChung, ghiChu = '') {
  cases[id] = { status, alias, bangChung: cut(bangChung, 900), ghiChu };
  log(`${id} ${status}`);
}
function pass(ok) { return ok ? 'Passed' : 'Failed'; }

async function login() {
  const a = new Client('ADMIN');
  if (!(await a.login(USERS.ADMIN, ADMIN_PASS)).ok) throw new Error('admin login fail');
  S.ADMIN = a;
  for (const [k, u] of Object.entries(USERS)) {
    if (k === 'ADMIN') continue;
    const c = new Client(k);
    const r = await c.login(u, PASS);
    if (r.ok) S[k] = c;
    else log(`login skip ${k}: ${r.reason}`);
  }
}

async function run() {
  fs.mkdirSync(OUT, { recursive: true });
  await login();
  const need = (id) => !CHI.size || CHI.has(id);

  // 391–392
  if (need('INT02_391') || need('INT02_392')) {
    const rec = await tao(S.MTTQ_TINH, 'tinh', '', '391');
    const s = await st(rec.id);
    const p = await listHas(S.MTTQ_TINH, rec.id, 'Processing');
    const f = await listHas(S.MTTQ_TINH, rec.id, 'Following');
    const v = await view(S.MTTQ_TINH, rec.id);
    if (need('INT02_391')) {
      put('INT02_391', USERS.MTTQ_TINH, pass(p.inList && !f.inList),
        `HS ${rec.code} holder «${s.holder}» step ${s.step}. Processing=${p.inList} Following=${f.inList}`,
        /Ban dân chủ/i.test(s.holder || '') ? '' : 'Holder không mang chữ Ban dân chủ — ghi nhận (README từng ghi Ban).');
    }
    if (need('INT02_392')) {
      put('INT02_392', USERS.MTTQ_TINH, pass(v.ok && v.http === 200),
        `detail HTTP ${v.http} ok=${v.ok} actions=${(v.actions || []).join('; ')}`);
    }
  }

  // 395 early + 394 Ban
  if (need('INT02_394') || need('INT02_395') || need('INT02_396')) {
    const rec = await tao(S.MTTQ_TINH, 'tinh', '', '394');
    if (need('INT02_395') && S.HDND_TINH) {
      const p = await listHas(S.HDND_TINH, rec.id, 'Processing');
      const f = await listHas(S.HDND_TINH, rec.id, 'Following');
      const v = await view(S.HDND_TINH, rec.id);
      put('INT02_395', USERS.HDND_TINH, pass(!p.inList && !f.inList && !v.ok),
        `P=${p.inList} F=${f.inList} detailOk=${v.ok} http=${v.http} ${v.msg || ''}`);
    }
    if (need('INT02_394')) {
      if (!S.BAN_TINH) put('INT02_394', USERS.BAN_TINH, 'Blocked', 'Không login Ban tỉnh', 'ACCOUNT');
      else {
        const p = await listHas(S.BAN_TINH, rec.id, 'Processing');
        const v = await view(S.BAN_TINH, rec.id);
        const sanOk = !p.blocked && v.http && v.http < 500;
        put('INT02_394', USERS.BAN_TINH, 'Blocked',
          `Sàn OK=${sanOk} (Jordan #1): P=${p.inList} detailOk=${v.ok} http=${v.http} actions=${(v.actions || []).slice(0, 3).join('; ')}. Vế phạm vi pháp lý chờ BA.`,
          'PENDING Q-MTTQ-165 — không Passed đến khi chốt');
      }
    }
    if (need('INT02_396')) {
      if (!S.BAN_TINH) put('INT02_396', USERS.BAN_TINH, 'Blocked', 'Không login Ban tỉnh', 'ACCOUNT');
      else {
        try {
          const b = await tao(S.BAN_TINH, 'tinh', '', '396');
          const s = await st(b.id);
          put('INT02_396', USERS.BAN_TINH, pass(Boolean(b.code)),
            `Tạo ${b.code} holder «${s.holder}» step ${s.step}`, 'Q-165 phần bước/holder chỉ ghi nhận');
        } catch (e) {
          put('INT02_396', USERS.BAN_TINH, 'Failed', cut(e.message));
        }
      }
    }
  }

  // 398 Ban xã login
  if (need('INT02_398') || need('INT02_399') || need('INT02_400')) {
    if (!S.BAN_XA) {
      put('INT02_398', USERS.BAN_XA, 'Blocked', 'Login fail — ở lại /Account/Login', 'ACCOUNT / Q-MTTQ-182');
      if (need('INT02_399')) put('INT02_399', USERS.BAN_XA, 'Blocked', 'Phụ thuộc 398', 'ACCOUNT');
      if (need('INT02_400')) put('INT02_400', USERS.BAN_XA, 'Blocked', 'Phụ thuộc 398', 'ACCOUNT');
    } else {
      put('INT02_398', USERS.BAN_XA, 'Passed', 'Login Ban xã OK');
    }
  }

  // 401 chuỗi + 402/403/412/397/393/409
  if (need('INT02_401') || need('INT02_402') || need('INT02_403') || need('INT02_412') || need('INT02_397') || need('INT02_393') || need('INT02_409')) {
    const rec = await tao(S.MTTQ_TINH, 'tinh', '', '401');
    // 402: còn ở MTTQ trước khi sang HĐND — sau B1_B2 nếu cần
    let s0 = await st(rec.id);
    if (need('INT02_402')) {
      // đảm bảo chưa ở HĐND
      if (/HĐND/i.test(s0.holder || '')) {
        put('INT02_402', USERS.HDND_TINH, 'Blocked', 'HS đã ở HĐND ngay sau tạo — không đo được nhánh chưa tới', 'DATA');
      } else {
        // chuyển nội bộ B1→B2 nếu cùng MTTQ
        const who = Object.keys(UNIT).find((k) => UNIT[k].test(s0.holder || ''));
        if (who && S[who] && !/HĐND/i.test(s0.holder || '')) {
          const v = await view(S[who], rec.id);
          const act = forward(v.actions);
          if (act && /B1_B2|phân loại/i.test(act)) await chuyen(S[who], rec.id, act.split(':')[0], null);
        }
        const v = await view(S.HDND_TINH, rec.id);
        const p = await listHas(S.HDND_TINH, rec.id, 'Processing');
        put('INT02_402', USERS.HDND_TINH, pass(!v.ok && !p.inList),
          `holder=${(await st(rec.id)).holder} detailOk=${v.ok} P=${p.inList}`);
      }
    }

    // 412 + 393 + 397 + 409: chuyển tới HĐND
    const toHdnd = await hopTo(rec.id, UNIT.HDND_TINH);
    if (need('INT02_412')) {
      put('INT02_412', USERS.HDND_TINH, pass(toHdnd.ok),
        `buoc=${(toHdnd.buoc || []).join(' > ')} holder=${toHdnd.holder || toHdnd.why}`);
    }
    if (toHdnd.ok) {
      const pM = await listHas(S.MTTQ_TINH, rec.id, 'Processing');
      const fM = await listHas(S.MTTQ_TINH, rec.id, 'Following');
      const vM = await view(S.MTTQ_TINH, rec.id);
      const pH = await listHas(S.HDND_TINH, rec.id, 'Processing');
      const vH = await view(S.HDND_TINH, rec.id);
      if (need('INT02_393')) {
        put('INT02_393', USERS.MTTQ_TINH, pass(!pM.inList && fM.inList && vM.ok && pH.inList && vH.ok && (vH.actions || []).length > 0),
          `MTTQ P=${pM.inList} F=${fM.inList} detail=${vM.ok}; HĐND P=${pH.inList} actions=${(vH.actions || []).slice(0, 2).join(';')}`);
      }
      if (need('INT02_409')) {
        put('INT02_409', USERS.MTTQ_TINH, pass(!pM.inList && fM.inList), `P=${pM.inList} F=${fM.inList}`);
      }
      if (need('INT02_397') && S.BAN_TINH) {
        const pB = await listHas(S.BAN_TINH, rec.id, 'Processing');
        const fB = await listHas(S.BAN_TINH, rec.id, 'Following');
        const vB = await view(S.BAN_TINH, rec.id);
        const noFwd = !(vB.actions || []).some((a) => forward([a]));
        put('INT02_397', USERS.BAN_TINH, pass(!pB.inList && fB.inList && vB.ok && noFwd),
          `Ban P=${pB.inList} F=${fB.inList} detail=${vB.ok} noForward=${noFwd} actions=${(vB.actions || []).join(';')}`);
      }
    } else if (need('INT02_393')) put('INT02_393', USERS.MTTQ_TINH, 'Blocked', toHdnd.why || 'không tới HĐND', 'DATA');

    // 403: dừng ở UBND trước khi giao sở
    if (need('INT02_403')) {
      const toUbnd = await hopTo(rec.id, UNIT.UBND_TINH);
      if (!toUbnd.ok) put('INT02_403', USERS.SO, 'Blocked', toUbnd.why || 'không tới UBND', 'DATA');
      else {
        const v = await view(S.SO, rec.id);
        put('INT02_403', USERS.SO, pass(!v.ok), `holder=${toUbnd.holder} Sở detailOk=${v.ok} http=${v.http}`);
      }
    }

    // 401 full tới Sở
    if (need('INT02_401')) {
      const toSo = await hopTo(rec.id, UNIT.SO);
      const snaps = [];
      for (const w of ['MTTQ_TINH', 'HDND_TINH', 'UBND_TINH', 'SO']) {
        if (!S[w]) continue;
        const p = await listHas(S[w], rec.id, 'Processing');
        const f = await listHas(S[w], rec.id, 'Following');
        const v = await view(S[w], rec.id);
        snaps.push(`${w}:P=${p.inList}/F=${f.inList}/d=${v.ok}`);
      }
      const soOk = toSo.ok && (await listHas(S.SO, rec.id, 'Processing')).inList;
      put('INT02_401', 'multi', pass(soOk),
        `tới Sở ok=${toSo.ok} ${(toSo.buoc || []).join(' > ')} | ${snaps.join(' · ')} ${toSo.why || ''}`);
    }
  }

  // 404 ngoài luồng (Jordan #3: ưu tiên xa-b, fallback xa-a ngoài luồng tỉnh)
  if (need('INT02_404')) {
    const rec = await tao(S.MTTQ_TINH, 'tinh', '', '404');
    const toSo = await hopTo(rec.id, UNIT.SO);
    if (!toSo.ok) put('INT02_404', USERS.MTTQ_XA_B, 'Blocked', toSo.why || 'không tới Sở', 'DATA');
    else if (S.MTTQ_XA_B) {
      const v = await view(S.MTTQ_XA_B, rec.id);
      put('INT02_404', USERS.MTTQ_XA_B, pass(!v.ok), `alias=mttq-xa-b detailOk=${v.ok} http=${v.http}`);
    } else if (S.MTTQ_XA) {
      const v = await view(S.MTTQ_XA, rec.id);
      put('INT02_404', USERS.MTTQ_XA, pass(!v.ok),
        `alias=mttq-xa-a (fallback; xa-b login fail) vs HS tỉnh @ Sở: detailOk=${v.ok} http=${v.http}`,
        'ACCOUNT xa-b; fallback ngoài luồng tỉnh = mttq-xa-a');
    } else put('INT02_404', USERS.MTTQ_XA_B, 'Blocked', 'không login xa-b và xa-a', 'ACCOUNT');
  }

  // 406–407 xã
  if (need('INT02_406') || need('INT02_407')) {
    if (!S.MTTQ_XA) put('INT02_406', USERS.MTTQ_XA, 'Blocked', 'không login mttq-xa-a', 'ACCOUNT');
    else {
      const rec = await tao(S.MTTQ_XA, 'xa', 'Đình Phong', '406');
      const vH0 = S.HDND_XA ? await view(S.HDND_XA, rec.id) : { ok: null };
      const vU0 = S.UBND_XA ? await view(S.UBND_XA, rec.id) : { ok: null };
      const vM = await view(S.MTTQ_XA, rec.id);
      const act = forward(vM.actions);
      if (act) await chuyen(S.MTTQ_XA, rec.id, act.split(':')[0], null);
      const s1 = await st(rec.id);
      const vH1 = S.HDND_XA ? await view(S.HDND_XA, rec.id) : { ok: null };
      if (need('INT02_406')) {
        put('INT02_406', USERS.MTTQ_XA, pass(vM.ok && vH0.ok === false && vU0.ok === false),
          `sau tạo MTTQ detail=${vM.ok}; HĐND sớm=${vH0.ok}; UBND sớm=${vU0.ok}; sau B1→B2 holder=«${s1.holder}» step=${s1.step} HĐND=${vH1.ok}`);
      }
      if (need('INT02_407')) {
        const toH = await hopTo(rec.id, UNIT.HDND_XA);
        if (!toH.ok) put('INT02_407', USERS.HDND_XA, 'Blocked', toH.why || 'không tới HĐND xã', 'DATA');
        else {
          const pH = await listHas(S.HDND_XA, rec.id, 'Processing');
          const fM = await listHas(S.MTTQ_XA, rec.id, 'Following');
          put('INT02_407', USERS.HDND_XA, pass(pH.inList && fM.inList),
            `HĐND P=${pH.inList}; MTTQ F=${fM.inList}; buoc=${(toH.buoc || []).join('>')}`);
        }
      }
    }
  }

  if (need('INT02_408')) {
    if (!S.MTTQ_XA_B) put('INT02_408', USERS.MTTQ_XA_B, 'Blocked', 'Login mttq-xa-b fail', 'ACCOUNT');
    else {
      const rec = await tao(S.MTTQ_XA, 'xa', 'Đình Phong', '408');
      const v = await view(S.MTTQ_XA_B, rec.id);
      put('INT02_408', USERS.MTTQ_XA_B, pass(!v.ok), `detailOk=${v.ok}`);
    }
  }

  if (need('INT02_410')) {
    const page = await S.MTTQ_TINH.get('/admin/Petitions');
    const url = page.finalUrl || '';
    const html = await page.text();
    const has = /AccessMode=Processing|Đang xử lý/i.test(url + html);
    put('INT02_410', USERS.MTTQ_TINH, pass(has), `finalUrl=${cut(url, 120)} hasProcessingHint=${has}`);
  }

  if (need('INT02_411')) {
    put('INT02_411', USERS.MTTQ_TINH, 'Not test',
      'Jordan #4: chỉ API khi gọi lane security (R-43). UI không nút chuyển đã phủ INT02_397 — không lặp.',
      'R-43 / Skipped API');
  }

  // 405 cleanup verify
  if (need('INT02_405') || true) {
    let allDel = true;
    const notes = [];
    for (const rec of made) {
      await api(S.ADMIN, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} chuoi-role dọn ${stamp}` });
      const s = await st(rec.id);
      notes.push(`${rec.code}:${s.deleted}`);
      if (!s.deleted) allDel = false;
    }
    if (need('INT02_405')) put('INT02_405', USERS.ADMIN, pass(allDel && made.length > 0), `dọn ${notes.join(', ')}`);
  }

  // fill missing as Not test if filtered
  for (const c of CASES) {
    if (CHI.size && !CHI.has(c.id)) continue;
    if (!cases[c.id]) put(c.id, '', 'Blocked', 'Runner chưa phủ nhánh này trong lượt', 'AUTOMATION');
  }

  const summary = { Passed: 0, Failed: 0, Blocked: 0, 'Not test': 0 };
  for (const r of Object.values(cases)) summary[r.status] = (summary[r.status] || 0) + 1;
  const out = { finger, summary, cases, made: made.map((m) => m.code) };
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(out, null, 2));
  const md = [
    `# Chạy chuỗi role INT02_391–412 — ${stamp}`,
    '',
    `- URL: ${BASE}`,
    `- Bắt đầu: ${finger.startedAt}`,
    `- Tóm tắt: ${JSON.stringify(summary)}`,
    '',
    '| ID | Kết quả | Alias | Bằng chứng |',
    '|---|---|---|---|',
    ...Object.entries(cases).map(([id, r]) => `| ${id} | ${r.status} | ${r.alias || ''} | ${cut(r.bangChung, 160)} |`),
    '',
    'HS tạo: ' + made.map((m) => m.code).join(', '),
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
  log(`Xong ${OUT} ${JSON.stringify(summary)}`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
