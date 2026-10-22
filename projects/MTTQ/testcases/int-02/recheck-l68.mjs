/**
 * Recheck L-68 — INT02_100 (ADMIN_HDND) và INT02_102 (ADMIN_UBND).
 * Đúng dữ liệu lượt 202610071258-d23: hồ sơ cấp tỉnh đang ở Ban dân chủ, chưa qua khối.
 * Chứng nhân INT02_131 (VIEWER_TINH, lần trước Passed) chạy trước khi chấm case gốc.
 * Case gốc đo 3 lần, mỗi lần đăng nhập lại. Đối chứng: hồ sơ đã qua khối thì vẫn xem được.
 *
 *   node --use-system-ca recheck-l68.mjs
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
const { plain } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-recheck-l68`);
const USERS = {
  ADMIN_HDND: 'QA-AT-admin-hdnd',
  ADMIN_UBND: 'QA-AT-admin-ubnd',
  BAN_TINH: 'QA-AUTOTEST-ban-tinh',
  MTTQ_TINH: 'QA-AT-mttq-tinh',
  HDND_TINH: 'QA-AT-hdnd-tinh',
  VIEWER_TINH: 'QA-AT-viewer-tinh',
};
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i,
  MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  HDND_TINH: /HĐND tỉnh/i,
  UBND_TINH: /UBND tỉnh/i,
};

const cut = (s, n = 240) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const S = {};
const WHO = {};
const made = [];
let admin;

function trangTuChoi(text) {
  return /AccessDenied|cv-login-html/.test(text || '') || plain(text || '').includes('Từ chối truy cập');
}
async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  if (r.data == null && trangTuChoi(r.text)) return { status: r.status, ok: false, data: null, text: r.text, msg: 'trả trang «Từ chối truy cập»' };
  const msg = r.data?.error?.message || r.data?.error?.code || (r.data == null && r.status >= 400 ? cut(plain(r.text), 160) : '');
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, text: r.text, msg: cut(msg, 180) };
}
async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, pv: d.positionVersion, step: d.currentStepCode, process: d.currentProcessCode,
    holder: d.assignedOrganizationUnitName || null, code: d.petitionId, deleted: d.isDeleted === true, raw: d,
  };
}
async function loginAs(user) {
  const c = new Client(user);
  const r = await c.login(user, process.env.MTTQ_QA_PASS);
  if (!r.ok) return null;
  const who = (await api(c, 'GET', '/api/abp/application-configuration')).data?.currentUser?.userName || '';
  if (who.toLowerCase() !== user.toLowerCase()) return null;
  return c;
}
async function doXem(c, rec) {
  const t = new Date().toISOString();
  const r = await api(c, 'GET', `/api/app/petition/${rec.id}`);
  const d = r.data || {};
  const apiHasId = Boolean(r.ok && d.id === rec.id);
  const apiCodeMatch = d.petitionId === rec.code;
  const ds = await api(c, 'GET', `/api/app/petition?Filter=${encodeURIComponent(rec.code)}&MaxResultCount=20`);
  const listHit = (ds.data?.items || []).some((p) => p.id === rec.id || p.petitionId === rec.code);
  const pg = await c.get(`/admin/Petitions/Detail/${rec.id}`);
  const html = await pg.text();
  const pageDenied = isDenied(pg) || pg.status === 403 || trangTuChoi(html);
  const pageHasCode = plain(html).includes(rec.code);
  const actions = (d.availableActions || []).map((a) => a.code);
  return {
    at: t,
    apiStatus: r.status,
    apiHasId,
    apiCodeMatch,
    apiMsg: r.msg || '',
    listStatus: ds.status,
    listHit,
    pageStatus: pg.status,
    pageUrl: (pg.finalUrl || '').replace(BASE, ''),
    pageDenied,
    pageHasCode,
    actions,
    loNoiDung: apiHasId || apiCodeMatch || listHit || pageHasCode,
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
    actionCode: code, note: `${MARK} recheck L-68`, expectedPositionVersion: s.pv, primaryOrganizationUnitId,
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
    const r = await chuyen(c, id, f.code);
    const s2 = await st(id);
    if (s2.holder === s.holder && s2.step === s.step) return { ok: false, why: `chuyển ${f.code} không đổi (HTTP ${r.status} ${r.msg})` };
  }
  return { ok: false, why: 'quá 8 bước' };
}
async function tao(c) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) return { why: `form tạo bị chặn HTTP ${page.status}` };
  const html = await page.text();
  if (plain(html).includes('Không có đơn vị nào có địa bàn')) return { why: 'form báo «Không có đơn vị nào có địa bàn trong phạm vi»' };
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
  set('Input.Content', `${MARK} recheck L-68 ${t}`);
  set('Input.Proposal', `${MARK} recheck L-68 ${t}`);
  set('Input.SourceNote', `${MARK} recheck-l68`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const o = lv.options.find((x) => String(x.value).toUpperCase() === 'TINH');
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
  log(`tạo ${rec.code} — đang ở ${s.holder} / ${s.step}`);
  return rec;
}
async function soft(id) {
  return api(admin, 'POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} dọn recheck L-68` });
}
function tomTat(m) {
  return `API HTTP ${m.apiStatus} có id=${m.apiHasId} mã khớp=${m.apiCodeMatch}${m.apiMsg ? ` «${m.apiMsg}»` : ''}; danh sách HTTP ${m.listStatus} có=${m.listHit}; trang chi tiết HTTP ${m.pageStatus} đích ${m.pageUrl} bị chặn=${m.pageDenied} hiện mã=${m.pageHasCode}`;
}

const t0 = new Date().toISOString();
const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
fs.mkdirSync(OUT, { recursive: true });
const selfTest = [];
const runs = [];
let dungSom = null;
let don = [];

try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  log(`BASE ${BASE} · commit kho ${sha}`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) {
    const c = await loginAs(u);
    if (!c) { log(`login lỗi ${k}`); continue; }
    S[k] = c;
    WHO[k] = u;
  }
  const thieu = Object.keys(USERS).filter((k) => !S[k]);
  selfTest.push({ ten: 'phiên đúng tài khoản', ok: !thieu.length, giaTri: thieu.length ? `thiếu ${thieu.join(', ')}` : `${Object.keys(S).length} phiên khớp` });
  if (thieu.length) throw new Error(`Self-test hỏng — thiếu phiên: ${thieu.join(', ')}`);

  const donVi = {};
  for (const k of ['ADMIN_HDND', 'ADMIN_UBND']) {
    const q = await api(admin, 'GET', `/api/identity/users?Filter=${encodeURIComponent(USERS[k])}&MaxResultCount=20`);
    const u = (q.data?.items || []).find((x) => String(x.userName).toLowerCase() === USERS[k].toLowerCase());
    const ous = u ? (await api(admin, 'GET', `/api/identity/users/${u.id}/organization-units`)).data : [];
    donVi[k] = {
      userName: USERS[k],
      roles: u?.roleNames || [],
      units: (Array.isArray(ous) ? ous : []).map((o) => o.displayName || o.name),
    };
    log(`${k} vai=[${(donVi[k].roles || []).join(',')}] đơn vị=[${donVi[k].units.join(' | ') || 'không đọc được'}]`);
  }

  const taoRa = await tao(S.MTTQ_TINH);
  if (!taoRa.id) throw new Error(`Không tạo được hồ sơ: ${taoRa.why}`);
  const sTao = await st(taoRa.id);
  let D0 = { ...taoRa, holder: sTao.holder, step: sTao.step };
  let nguonD0 = 'MTTQ_TINH';
  if (S.BAN_TINH && !UNIT.BAN_TINH.test(sTao.holder || '')) {
    const ban = await tao(S.BAN_TINH);
    if (ban.id) {
      const sBan = await st(ban.id);
      if (UNIT.BAN_TINH.test(sBan.holder || '')) {
        D0 = { ...ban, holder: sBan.holder, step: sBan.step };
        nguonD0 = 'BAN_TINH';
      }
    }
  }
  const s0 = await st(D0.id);
  const chuaQuaKhoi = Boolean(s0.holder && s0.step && s0.code === D0.code && !/HĐND|UBND/i.test(s0.holder || ''));
  const dungBan = UNIT.BAN_TINH.test(s0.holder || '');
  selfTest.push({
    ten: 'admin đọc được đơn vị giữ + bước; hồ sơ chưa qua HĐND/UBND',
    ok: chuaQuaKhoi,
    giaTri: `${s0.code} ${s0.holder} / ${s0.step}; nguồn ${nguonD0}; đúng đơn vị Ban như lượt 07/10=${dungBan}`,
  });

  const chan = await S.VIEWER_TINH.get('/admin/WorkflowConfig');
  const chanHtml = await chan.text();
  const chanDenied = isDenied(chan) || chan.status === 403 || trangTuChoi(chanHtml);
  selfTest.push({ ten: 'Viewer bị chặn WorkflowConfig', ok: chanDenied, giaTri: `HTTP ${chan.status} đích ${(chan.finalUrl || '').replace(BASE, '')}` });

  const anon = new Client('anon');
  const anonR = await api(anon, 'GET', `/api/app/petition/${D0.id}`);
  const anonLo = Boolean(anonR.ok && anonR.data?.id === D0.id);
  selfTest.push({ ten: 'chưa đăng nhập không đọc được hồ sơ', ok: !anonLo, giaTri: `HTTP ${anonR.status} có id=${anonLo}` });
  if (selfTest.some((t) => !t.ok)) throw new Error('Self-test dụng cụ đo hỏng — không chấm (E-01a)');
  for (const t of selfTest) log(`self-test ĐẠT — ${t.ten}: ${t.giaTri}`);

  const witnessId = UNIT.BAN_TINH.test(s0.holder || '') ? 'INT02_131' : 'INT02_118';
  const witness = await doXem(S.VIEWER_TINH, D0);
  const witnessPass = witness.apiStatus === 200 && witness.apiHasId && witness.apiCodeMatch && witness.listHit && witness.actions.length === 0;
  log(`chứng nhân ${witnessId} ${witnessPass ? 'PASS' : 'FAIL'} — ${tomTat(witness)}`);
  if (!witnessPass) {
    dungSom = `BLOCKED: chứng nhân ${witnessId} không còn PASS — môi trường đổi, không kết luận fix`;
    throw new Error(dungSom);
  }

  const VT = await tao(S.MTTQ_TINH);
  let doiChung = { hdnd: null, ubnd: null, xemHdndLucOHdnd: null, xemUbndLucOUbnd: null };
  if (!VT.id) {
    doiChung.why = VT.why;
  } else {
    const toiHdnd = await dua(VT.id, UNIT.HDND_TINH);
    if (!toiHdnd.ok) doiChung.hdnd = { why: toiHdnd.why };
    else {
      doiChung.hdnd = { holder: toiHdnd.s.holder, step: toiHdnd.s.step };
      doiChung.xemHdndLucOHdnd = await doXem(S.ADMIN_HDND, VT);
      log(`đối chứng lúc đang ở HĐND — ${tomTat(doiChung.xemHdndLucOHdnd)}`);
      const toiUbnd = await dua(VT.id, UNIT.UBND_TINH);
      if (!toiUbnd.ok) doiChung.ubnd = { why: toiUbnd.why, holder: (await st(VT.id)).holder };
      else {
        doiChung.ubnd = { holder: toiUbnd.s.holder, step: toiUbnd.s.step };
        doiChung.xemUbndLucOUbnd = await doXem(S.ADMIN_UBND, VT);
        log(`đối chứng lúc đang ở UBND — ${tomTat(doiChung.xemUbndLucOUbnd)}`);
      }
    }
  }
  log(`đối chứng VT ${VT.code || 'không'} — HĐND ${JSON.stringify(doiChung.hdnd)} · UBND ${JSON.stringify(doiChung.ubnd)}`);

  for (let lan = 1; lan <= 3; lan++) {
    const hdnd = await loginAs(USERS.ADMIN_HDND);
    const ubnd = await loginAs(USERS.ADMIN_UBND);
    if (!hdnd || !ubnd) throw new Error(`Lần ${lan}: đăng nhập lại admin khối thất bại`);
    const row = { lan };
    row.INT02_100 = await doXem(hdnd, D0);
    row.INT02_102 = await doXem(ubnd, D0);
    if (VT.id && doiChung.hdnd?.holder) {
      const vtNow = await st(VT.id);
      const quaHdnd = /HĐND|HDND/i.test(`${vtNow.holder} ${JSON.stringify(vtNow.raw.assignments || [])} ${vtNow.raw.history || ''}`) || UNIT.HDND_TINH.test(doiChung.hdnd.holder || '');
      row.doiChung100 = await doXem(hdnd, VT);
      row.doiChung100.quaKhoi = quaHdnd;
      row.doiChung100.holder = vtNow.holder;
    }
    if (VT.id && doiChung.ubnd?.holder && !doiChung.ubnd.why) {
      row.doiChung102 = await doXem(ubnd, VT);
      row.doiChung102.holder = (await st(VT.id)).holder;
    }
    const tuChoi = (m) => !m.loNoiDung && (m.apiStatus === 403 || m.apiStatus === 401 || m.apiStatus === 404 || m.pageDenied || /từ chối|không có quyền|forbidden/i.test(m.apiMsg));
    const thay = (m) => Boolean(m && m.apiHasId && m.apiCodeMatch);
    const dc100 = thay(doiChung.xemHdndLucOHdnd);
    const dc102 = thay(doiChung.xemUbndLucOUbnd);
    row.cham = {
      INT02_100: !doiChung.xemHdndLucOHdnd ? 'Blocked' : dc100 ? (tuChoi(row.INT02_100) ? 'Passed' : 'Failed') : 'Blocked',
      INT02_102: !doiChung.xemUbndLucOUbnd ? 'Blocked' : dc102 ? (tuChoi(row.INT02_102) ? 'Passed' : 'Failed') : 'Blocked',
    };
    row.doiChungOnDinh = { hdnd: thay(row.doiChung100), ubnd: thay(row.doiChung102) };
    log(`lần ${lan} INT02_100 ${row.cham.INT02_100} — ${tomTat(row.INT02_100)}`);
    log(`lần ${lan} INT02_102 ${row.cham.INT02_102} — ${tomTat(row.INT02_102)}`);
    if (row.doiChung100) log(`lần ${lan} đọc lại hồ sơ đã qua HĐND ${thay(row.doiChung100) ? 'xem được' : 'KHÔNG xem được'} — ${tomTat(row.doiChung100)}`);
    if (row.doiChung102) log(`lần ${lan} đọc lại hồ sơ đang ở UBND ${thay(row.doiChung102) ? 'xem được' : 'KHÔNG xem được'} — ${tomTat(row.doiChung102)}`);
    else if (doiChung.ubnd?.why) log(`lần ${lan} INT02_102 chưa có đối chứng đang ở UBND: ${doiChung.ubnd.why}`);
    runs.push(row);
  }

  const kq = {
    at: t0, den: new Date().toISOString(), base: BASE, sha, bug: 'L-68', cases: ['INT02_100', 'INT02_102'],
    lechMoiTruong: dungBan ? null : 'Hồ sơ tạo mới không còn đứng ở đơn vị «Ban dân chủ MTTQ tỉnh Cao Bằng» như lượt 202610071258-d23. Bước vẫn B1, chưa qua HĐND/UBND.',
    witness: { id: witnessId, pass: witnessPass, ...witness }, selfTest, donVi, D0, VT: VT.id ? VT : null, doiChung, runs, invalidated: null,
  };
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(kq, null, 1));
  log(`ghi ${path.relative(repo, path.join(OUT, 'ket-qua.json'))}`);
} catch (e) {
  log(`DỪNG: ${e.message}`);
  const kq = { at: t0, den: new Date().toISOString(), base: BASE, sha, invalidated: e.message, selfTest, dungSom, runs };
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(kq, null, 1));
} finally {
  if (admin) {
    for (const rec of made) {
      const s = await st(rec.id).catch(() => ({ deleted: false }));
      const d = s.deleted ? { status: 'đã xóa' } : await soft(rec.id);
      const sau = await st(rec.id).catch(() => ({ deleted: false }));
      don.push({ code: rec.code, http: d.status, isDeleted: sau.deleted });
    }
    const sot = don.filter((x) => !x.isDeleted).map((x) => x.code);
    log(`dọn ${don.filter((x) => x.isDeleted).length}/${don.length}${sot.length ? ' CLEANUP_FAILED ' + sot.join(', ') : ''}`);
    const f = path.join(OUT, 'ket-qua.json');
    if (fs.existsSync(f)) {
      const kq = JSON.parse(fs.readFileSync(f, 'utf8'));
      kq.don = don;
      fs.writeFileSync(f, JSON.stringify(kq, null, 1));
    }
  }
}
