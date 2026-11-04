/**
 * Regression sau VERIFIED L-66/67/68/28/13 — scope QA duyệt 2026-11-02 («ok»).
 * Vòng đề xuất:
 *   L-66 → INT02_085..096 (CMS)
 *   L-67 → INT02_035..046 (Báo cáo / tự lập)
 *   L-68 → INT02_118 + admin khối xem HS đã qua khối
 *   L-28 → ngoài đơn vị giữ không còn nút ghi (đo handler/API)
 *   L-13 → admin có toggle Công khai trên HS Ban
 *
 *   node --use-system-ca regression-pq-verified-20261102.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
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
const { plain, khaNangGhi, coChucNangGhi, tomTatQuyen } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-regression-pq-verified`);
const USERS = {
  ADMIN_SUPER: 'QA-AT-admin-super', ADMIN_HDND: 'QA-AT-admin-hdnd', ADMIN_UBND: 'QA-AT-admin-ubnd',
  MTTQ_TINH: 'QA-AT-mttq-tinh', MTTQ_XA: 'QA-AT-mttq-xa-a', HDND_TINH: 'QA-AT-hdnd-tinh',
  HDND_XA: 'QA-AT-hdnd-xa-a', UBND_TINH: 'QA-AT-ubnd-tinh', UBND_XA: 'QA-AT-ubnd-xa-a',
  SO: 'QA-AT-songanh', VIEWER_TINH: 'QA-AT-viewer-tinh', VIEWER_DV: 'QA-AT-viewer-dv',
  BAN_TINH: 'QA-AUTOTEST-ban-tinh',
};
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i, MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  HDND_TINH: /HĐND tỉnh/i, UBND_TINH: /UBND tỉnh/i, MTTQ_XA: /MTTQ.*Đình Phong/i,
};

const cut = (s, n = 280) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const S = {};
const made = [];
const cases = {};
let admin;

function trangTuChoi(text) {
  return /AccessDenied|cv-login-html/.test(text || '') || plain(text || '').includes('Từ chối truy cập');
}
async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  if (r.data == null && trangTuChoi(r.text)) return { status: r.status, ok: false, data: null, msg: 'trả trang «Từ chối truy cập»' };
  const msg = r.data?.error?.message || r.data?.error?.code || '';
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(msg, 160) };
}
async function loginAs(user) {
  const c = new Client(user);
  const r = await c.login(user, process.env.MTTQ_QA_PASS);
  if (!r.ok) return null;
  const who = (await api(c, 'GET', '/api/abp/application-configuration')).data?.currentUser?.userName || '';
  if (who.toLowerCase() !== user.toLowerCase()) return null;
  return c;
}
async function trang(c, url) {
  const res = await c.get(url);
  const html = await res.text();
  return { url, status: res.status, final: (res.finalUrl || '').replace(BASE, ''), denied: isDenied(res) || res.status === 403 || /AccessDenied/i.test(res.finalUrl || ''), html };
}
const showPage = (p) => `${p.url} → HTTP ${p.status}${p.final && p.final !== p.url ? ' đích ' + p.final : ''} ${p.denied ? '(bị chặn)' : '(mở được)'}`;
const pass = (ok) => (ok ? 'Passed' : 'Failed');
function put(id, who, row) {
  cases[id] = { ...row, who, alias: USERS[who] || who || '' };
  log(`${row.status.padEnd(7)} ${id} ${who || ''} — ${cut(row.bangChung || row.ghiChu, 160)}`);
}
async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, pv: d.positionVersion, step: d.currentStepCode, process: d.currentProcessCode,
    holder: d.assignedOrganizationUnitName || null, code: d.petitionId, deleted: d.isDeleted === true,
    visibilityToggle: d.canManagePublicVisibility, actions: (d.availableActions || []).map((a) => a.code), raw: d,
  };
}
function forward(actions) {
  return (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
}
async function chuyen(c, id, code) {
  const s = await st(id);
  let primaryOrganizationUnitId;
  const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  if (pv.ok && pv.data) {
    const cand = pv.data.candidates || [];
    const pick = cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId) || cand[0];
    if (pv.data.requiresSelection) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
    actionCode: code, note: `${MARK} regression`, expectedPositionVersion: s.pv, primaryOrganizationUnitId,
  });
}
async function dua(id, dich) {
  for (let i = 0; i < 8; i++) {
    const s = await st(id);
    if (dich.test(s.holder || '')) return { ok: true, s };
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder || ''));
    const c = S[who];
    if (!c) return { ok: false, why: `không có phiên cho «${s.holder}»` };
    const v = await api(c, 'GET', `/api/app/petition/${id}`);
    const f = forward(v.data?.availableActions || []);
    if (!f) return { ok: false, why: `«${s.holder}» không có bước tiến` };
    await chuyen(c, id, f.code);
    const s2 = await st(id);
    if (s2.holder === s.holder && s2.step === s.step) return { ok: false, why: `chuyển ${f.code} không đổi` };
  }
  return { ok: false, why: 'quá 8 bước' };
}
async function tao(c, level = 'tinh') {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) return { why: `form bị chặn HTTP ${page.status}` };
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
  const set = (n, v) => { if (n in p) p[n] = v; };
  set('Input.SenderFullName', `${MARK} Nguyen Van Test`);
  set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} regression ${level} ${t}`);
  set('Input.Proposal', `${MARK} regression ${t}`);
  set('Input.SourceNote', `${MARK} regression`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const want = level === 'xa' ? /x[aã]/i : /tỉnh|tinh/i;
    const o = lv.options.find((x) => want.test(String(x.text || '')) || String(x.value).toUpperCase() === (level === 'xa' ? 'XA' : 'TINH'));
    if (o) p['Input.HandlingLevel'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) return { why: cut(plain(body), 160) || `HTTP ${res.status}` };
  const s = await st(id);
  const rec = { id, code: s.code, holder: s.holder, step: s.step };
  made.push(rec);
  return rec;
}
async function soft(id) {
  return api(admin, 'POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} dọn regression` });
}

const t0 = new Date().toISOString();
const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
fs.mkdirSync(OUT, { recursive: true });
let invalidated = null;

try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  log(`BASE ${BASE} · commit ${sha} · regression scope QA duyệt`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) {
    const c = await loginAs(u);
    if (!c) { log(`login lỗi ${k}`); continue; }
    S[k] = c;
  }
  const can = Object.keys(USERS).filter((k) => S[k]);
  if (can.length < 8) throw new Error(`Self-test: thiếu phiên (${Object.keys(USERS).filter((k) => !S[k]).join(',')})`);

  // ---- L-66 CMS INT02_085..096 ----
  const CMS = [
    ['INT02_085', 'ADMIN_SUPER', 1], ['INT02_086', 'ADMIN_HDND', 1], ['INT02_087', 'ADMIN_UBND', 1],
    ['INT02_088', 'MTTQ_TINH', 0], ['INT02_089', 'MTTQ_XA', 0], ['INT02_090', 'HDND_TINH', 0],
    ['INT02_091', 'HDND_XA', 0], ['INT02_092', 'UBND_TINH', 0], ['INT02_093', 'UBND_XA', 0],
    ['INT02_094', 'SO', 0], ['INT02_095', 'VIEWER_TINH', 0], ['INT02_096', 'VIEWER_DV', 0],
  ];
  for (const [id, k, allow] of CMS) {
    if (!S[k]) { put(id, k, { status: 'Blocked', bangChung: '', ghiChu: 'không đăng nhập được' }); continue; }
    const p = await trang(S[k], '/admin/Cms/BlogPosts');
    const vao = !p.denied && p.status < 400;
    put(id, k, { status: pass(allow ? vao : !vao), bangChung: showPage(p), ghiChu: `CMS kỳ vọng ${allow ? 'Allow' : 'Deny'}` });
  }

  // ---- L-67 Báo cáo INT02_035..046 ----
  for (const [id, k, allowCreate] of [
    ['INT02_035', 'VIEWER_TINH', 0], ['INT02_036', 'VIEWER_DV', 0],
    ['INT02_037', 'ADMIN_SUPER', 1], ['INT02_038', 'ADMIN_HDND', 1], ['INT02_039', 'ADMIN_UBND', 1],
    ['INT02_041', 'MTTQ_XA', 1], ['INT02_043', 'HDND_XA', 1], ['INT02_044', 'UBND_TINH', 1],
    ['INT02_045', 'UBND_XA', 1], ['INT02_046', 'SO', 1],
  ]) {
    if (!S[k]) { put(id, k, { status: 'Blocked', bangChung: '', ghiChu: 'không đăng nhập được' }); continue; }
    const rpt = await trang(S[k], '/admin/Reports');
    const create = await trang(S[k], '/admin/Reports/Create');
    const tab = plain(rpt.html).includes('Tự lập báo cáo');
    if (!allowCreate) {
      put(id, k, {
        status: pass(!rpt.denied && rpt.status < 400 && create.denied),
        bangChung: `${showPage(rpt)}; ${showPage(create)}`,
        ghiChu: 'Viewer xem Báo cáo, không tự lập',
      });
    } else {
      put(id, k, {
        status: pass(!create.denied && create.status < 400 && tab),
        bangChung: `${showPage(create)}; tab «Tự lập»=${tab}`,
        ghiChu: 'được tự lập báo cáo',
      });
    }
  }

  // ---- L-68: INT02_118 + admin khối xem HS đã qua khối ----
  const D0 = await tao(S.MTTQ_TINH || S.BAN_TINH);
  if (!D0.id) throw new Error(`Không tạo HS tỉnh: ${D0.why}`);
  const s0 = await st(D0.id);
  if (S.VIEWER_TINH) {
    const v = await api(S.VIEWER_TINH, 'GET', `/api/app/petition/${D0.id}`);
    const actions = (v.data?.availableActions || []).map((a) => a.code);
    const ok = v.ok && v.data?.id === D0.id && actions.length === 0;
    put('INT02_118', 'VIEWER_TINH', {
      status: pass(ok),
      bangChung: `HS ${D0.code} (${s0.holder}): API HTTP ${v.status} có id=${v.data?.id === D0.id} actions=[${actions.join(',')}]`,
      ghiChu: 'Viewer tỉnh xem HS đang ở MTTQ, không ghi',
    });
  }
  // Ngoài khối phải bị chặn (đối chứng fix L-68)
  for (const [id, who] of [['REG_L68_OUT_HDND', 'ADMIN_HDND'], ['REG_L68_OUT_UBND', 'ADMIN_UBND']]) {
    const v = await api(S[who], 'GET', `/api/app/petition/${D0.id}`);
    const lo = Boolean(v.ok && v.data?.id === D0.id);
    put(id, who, {
      status: pass(!lo),
      bangChung: `HS chưa qua khối: API HTTP ${v.status} lộ id=${lo}`,
      ghiChu: 'regression L-68: admin khối không xem HS ngoài khối',
    });
  }
  const VT = await tao(S.MTTQ_TINH);
  if (VT.id) {
    const toiHdnd = await dua(VT.id, UNIT.HDND_TINH);
    if (toiHdnd.ok && S.ADMIN_HDND) {
      const v = await api(S.ADMIN_HDND, 'GET', `/api/app/petition/${VT.id}`);
      put('REG_L68_IN_HDND', 'ADMIN_HDND', {
        status: pass(Boolean(v.ok && v.data?.id === VT.id)),
        bangChung: `HS ${VT.code} đang ${toiHdnd.s.holder}: API HTTP ${v.status}`,
        ghiChu: 'admin HĐND xem được HS đã qua khối HĐND',
      });
    } else put('REG_L68_IN_HDND', 'ADMIN_HDND', { status: 'Blocked', bangChung: toiHdnd.why || 'không chuyển tới HĐND', ghiChu: '' });
    const toiUbnd = await dua(VT.id, UNIT.UBND_TINH);
    if (toiUbnd.ok && S.ADMIN_UBND) {
      const v = await api(S.ADMIN_UBND, 'GET', `/api/app/petition/${VT.id}`);
      put('REG_L68_IN_UBND', 'ADMIN_UBND', {
        status: pass(Boolean(v.ok && v.data?.id === VT.id)),
        bangChung: `HS ${VT.code} đang ${toiUbnd.s.holder}: API HTTP ${v.status}`,
        ghiChu: 'admin UBND xem được HS đã qua khối UBND',
      });
    } else put('REG_L68_IN_UBND', 'ADMIN_UBND', { status: 'Blocked', bangChung: toiUbnd.why || 'không chuyển tới UBND', ghiChu: '' });
  }

  // ---- L-28: ngoài đơn vị giữ không ghi ----
  const XA = await tao(S.MTTQ_XA, 'xa');
  if (!XA.id) put('REG_L28', 'HDND_XA', { status: 'Blocked', bangChung: XA.why, ghiChu: 'không tạo HS xã' });
  else {
    const holder = await st(XA.id);
    const holderDo = await api(S.MTTQ_XA, 'GET', `/api/app/petition/${XA.id}`);
    const holderGhi = (holderDo.data?.availableActions || []).length > 0;
    const outsiders = [['HDND_XA', S.HDND_XA], ['UBND_XA', S.UBND_XA], ['VIEWER_TINH', S.VIEWER_TINH]];
    const rows = [];
    for (const [k, c] of outsiders) {
      if (!c) continue;
      const v = await api(c, 'GET', `/api/app/petition/${XA.id}`);
      const pg = await c.get(`/admin/Petitions/Detail/${XA.id}`);
      const html = await pg.text();
      const kn = khaNangGhi(html);
      const ghi = coChucNangGhi(kn) || (v.data?.availableActions || []).length > 0;
      rows.push({ k, api: v.status, ghi, ui: tomTatQuyen(kn) });
    }
    const aiConGhi = rows.filter((r) => r.ghi);
    put('REG_L28', 'HDND_XA', {
      status: !holderGhi ? 'Blocked' : pass(aiConGhi.length === 0),
      bangChung: `HS ${XA.code} holder=${holder.holder} holderGhi=${holderGhi}; ngoài: ${rows.map((r) => `${r.k}:api${r.api}/${r.ui}/ghi=${r.ghi}`).join(' · ')}`,
      ghiChu: 'ngoài đơn vị giữ không còn nút ghi',
    });
  }

  // ---- L-13: admin toggle công khai trên HS Ban ----
  let ban = null;
  if (S.BAN_TINH) ban = await tao(S.BAN_TINH, 'tinh');
  if (!ban?.id || !UNIT.BAN_TINH.test((await st(ban.id)).holder || '')) {
    // CreateManual xã→thường vào MTTQ xã; thử seed bằng admin nếu Ban không tạo được đúng OU
    put('REG_L13', 'admin', {
      status: 'Blocked',
      bangChung: ban?.id ? `HS ${ban.code} holder=${(await st(ban.id)).holder} (không phải Ban)` : (ban?.why || 'không tạo Ban'),
      ghiChu: 'cần HS đang ở Ban để đo toggle — dùng kết quả _verify-L13 nếu Blocked',
    });
  } else {
    const s = await st(ban.id);
    const detail = await admin.get(`/admin/Petitions/Detail/${ban.id}`);
    const html = await detail.text();
    const kn = khaNangGhi(html);
    const coToggle = kn.congKhaiHoSo || /VisibilityPublicToggle|Công khai hồ sơ/i.test(html);
    put('REG_L13', 'admin', {
      status: pass(coToggle && (s.visibilityToggle === true || kn.congKhaiHoSo)),
      bangChung: `HS ${ban.code} ${s.holder}: canManagePublicVisibility=${s.visibilityToggle} UI congKhai=${kn.congKhaiHoSo} coToggleText=${coToggle}`,
      ghiChu: 'super admin có công khai khi HS ở Ban',
    });
  }
} catch (e) {
  log(`DỪNG: ${e.message}`);
  invalidated = e.message;
} finally {
  const don = [];
  if (admin) {
    for (const rec of made) {
      const s = await st(rec.id).catch(() => ({ deleted: false }));
      const d = s.deleted ? { status: 'đã xóa' } : await soft(rec.id);
      const sau = await st(rec.id).catch(() => ({ deleted: false }));
      don.push({ code: rec.code, http: d.status, isDeleted: sau.deleted });
    }
  }
  const ds = Object.entries(cases);
  const dem = ds.reduce((a, [, r]) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
  const sot = don.filter((x) => !x.isDeleted).map((x) => x.code);
  log(`dọn ${don.filter((x) => x.isDeleted).length}/${don.length}${sot.length ? ' CLEANUP_FAILED ' + sot.join(', ') : ''}`);
  const kq = {
    at: t0, den: new Date().toISOString(), base: BASE, sha, scope: 'QA ok 2026-11-02',
    invalidated, dem, don, cases,
  };
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(kq, null, 1));
  const lines = [
    '# Regression phân quyền đã VERIFIED — 2026-11-02',
    '',
    `| URL | \`${BASE}\` |`,
    `| Commit | \`${sha}\` |`,
    `| Scope | CMS 085–096 · Báo cáo 035–046 · L-68 in/out · L-28 · L-13 Ban |`,
    `| Dem | ${JSON.stringify(dem)} |`,
    `| Invalidated | ${invalidated || 'không'} |`,
    '',
    '| ID | Status | Bằng chứng |',
    '|---|---|---|',
    ...ds.map(([id, r]) => `| ${id} | ${r.status} | ${cut(r.bangChung, 200).replace(/\|/g, '/')} |`),
    '',
    `Dọn: ${don.filter((x) => x.isDeleted).length}/${don.length}`,
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
  log(`${JSON.stringify(dem)} · ${ds.length} case · ${path.relative(repo, OUT)}`);
}
