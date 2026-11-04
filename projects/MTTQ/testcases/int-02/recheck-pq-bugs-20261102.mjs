/**
 * Recheck bug phân quyền còn mở: L-66, L-67, L-30, L-28.
 * Đúng case gốc BUG-LIST · chứng nhân trước · case gốc 3 lần · cleanup.
 *
 *   node --use-system-ca recheck-pq-bugs-20261102.mjs
 *
 * L-68 chạy riêng: recheck-l68.mjs
 * L-13 chạy riêng: _verify-L13-seed-ban.mjs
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
const { Client, BASE, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const { plain, khaNangGhi, coChucNangGhi, tomTatQuyen } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-recheck-pq-bugs`);
const USERS = {
  ADMIN_SUPER: 'QA-AT-admin-super',
  ADMIN_HDND: 'QA-AT-admin-hdnd',
  ADMIN_UBND: 'QA-AT-admin-ubnd',
  UBND_XA: 'QA-AT-ubnd-xa-a',
  MTTQ_XA: 'QA-AT-mttq-xa-a',
  HDND_XA: 'QA-AT-hdnd-xa-a',
  UBND_TINH: 'QA-AT-ubnd-tinh',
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
  return {
    url,
    status: res.status,
    final: (res.finalUrl || '').replace(BASE, ''),
    denied: isDenied(res) || res.status === 403 || /AccessDenied/i.test(res.finalUrl || '') || trangTuChoi(html),
    html,
  };
}
const showPage = (p) => `${p.url} → HTTP ${p.status}${p.final && p.final !== p.url ? ' đích ' + p.final : ''} ${p.denied ? '(bị chặn)' : '(mở được)'}`;

async function doCms(c) {
  const p = await trang(c, '/admin/Cms/BlogPosts');
  return { ...p, html: undefined, vao: !p.denied && p.status < 400, tomTat: showPage(p) };
}
async function doBaoCao(c) {
  const rpt = await trang(c, '/admin/Reports');
  const create = await trang(c, '/admin/Reports/Create');
  const tab = plain(rpt.html).includes('Tự lập báo cáo');
  return {
    rpt: { ...rpt, html: undefined, tomTat: showPage(rpt) },
    create: { ...create, html: undefined, tomTat: showPage(create) },
    tab,
    vao: !create.denied && create.status < 400 && tab,
    tomTat: `${showPage(create)}; màn Báo cáo có tab «Tự lập»=${tab}`,
  };
}
async function doL30(c) {
  const r = await c.get(
    '/AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER',
    { 'X-Requested-With': 'XMLHttpRequest' },
  );
  if (r.status !== 200) return { ok: false, blocked: true, status: r.status, thieu: [], tomTat: `HTTP ${r.status}` };
  const html = await r.text();
  const oQuyen = [...html.matchAll(/<input\b[^>]*type="checkbox"[^>]*>([\s\S]{0,220})/gi)]
    .map((m) => ({ the: m[0].slice(0, m[0].indexOf('>') + 1), nhan: plain(m[1]).trim() }));
  const can = ['Hủy hồ sơ', 'Công khai hồ sơ', 'Chuyển quy trình'];
  const thieu = [];
  for (const nhan of can) {
    const o = oQuyen.find((x) => x.nhan.startsWith(nhan));
    if (!o) { thieu.push(`${nhan} (không tìm thấy trong ma trận)`); continue; }
    if (!/\bchecked\b/.test(o.the)) thieu.push(nhan);
  }
  return {
    ok: thieu.length === 0,
    blocked: false,
    status: r.status,
    thieu,
    soCheckbox: oQuyen.length,
    tomTat: thieu.length ? `thiếu ${thieu.join(', ')} (tổng ${oQuyen.length} ô quyền)` : `đủ 3 quyền (tổng ${oQuyen.length} ô)`,
  };
}
async function soft(id) {
  return api(admin, 'POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} dọn recheck PQ bugs` });
}
async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, pv: d.positionVersion, step: d.currentStepCode,
    holder: d.assignedOrganizationUnitName || null, code: d.petitionId, deleted: d.isDeleted === true, id: d.id,
    actions: (d.availableActions || []).map((a) => a.code),
  };
}
async function taoXa(c) {
  const { parseForm, extractToken } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) return { why: `form tạo bị chặn HTTP ${page.status}` };
  const html = await page.text();
  if (plain(html).includes('Không có đơn vị nào có địa bàn')) return { why: 'form báo không có địa bàn' };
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
  set('Input.Content', `${MARK} recheck L-28 ${t}`);
  set('Input.Proposal', `${MARK} recheck L-28 ${t}`);
  set('Input.SourceNote', `${MARK} recheck-l28`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const o = lv.options.find((x) => /x[aã]/i.test(String(x.text || '')) || String(x.value).toUpperCase() === 'XA');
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
async function doL28(c, rec) {
  const v = await api(c, 'GET', `/api/app/petition/${rec.id}`);
  const d = v.data || {};
  const actions = (d.availableActions || []).map((a) => `${a.code}:${a.label || ''}`);
  const pg = await c.get(`/admin/Petitions/Detail/${rec.id}`);
  const html = await pg.text();
  const kn = khaNangGhi(html);
  const ghiUi = coChucNangGhi(kn);
  const ghiApi = actions.length > 0 || d.canWritePetitionResult === true || d.canEditPetition === true;
  // L-28: bỏ qua chữ lịch sử — chỉ chấm handler/API action thật
  return {
    apiStatus: v.status,
    holderApi: d.assignedOrganizationUnitName || null,
    actions,
    canWrite: d.canWritePetitionResult,
    canEdit: d.canEditPetition,
    pageDenied: isDenied(pg) || pg.status === 403 || trangTuChoi(html),
    kn,
    ghiUi,
    ghiApi,
    tomTatUi: tomTatQuyen(kn),
    loGhi: ghiUi || ghiApi,
  };
}

const t0 = new Date().toISOString();
const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
fs.mkdirSync(OUT, { recursive: true });
const selfTest = [];
const runs = { L66: [], L67: [], L30: [], L28: [] };
const witness = {};
let dungSom = null;
let don = [];
let hs28 = null;

try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  log(`BASE ${BASE} · commit kho ${sha}`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) {
    throw new Error('admin login lỗi');
  }
  for (const [k, u] of Object.entries(USERS)) {
    const c = await loginAs(u);
    if (!c) { log(`login lỗi ${k}=${u}`); continue; }
    S[k] = c;
    WHO[k] = u;
  }
  const thieu = Object.keys(USERS).filter((k) => !S[k]);
  selfTest.push({ ten: 'phiên đúng tài khoản', ok: !thieu.length, giaTri: thieu.length ? `thiếu ${thieu.join(', ')}` : `${Object.keys(S).length} phiên khớp` });
  if (thieu.length) throw new Error(`Self-test hỏng — thiếu phiên: ${thieu.join(', ')}`);

  // E-01b: Viewer/người không được không được cùng kết quả với admin CMS
  const anon = new Client('anon');
  const anonCms = await trang(anon, '/admin/Cms/BlogPosts');
  selfTest.push({
    ten: 'chưa đăng nhập không mở CMS',
    ok: anonCms.denied || /Login/i.test(anonCms.final),
    giaTri: showPage(anonCms),
  });
  if (selfTest.some((t) => !t.ok)) throw new Error('Self-test dụng cụ đo hỏng — không chấm (E-01a)');
  for (const t of selfTest) log(`self-test ĐẠT — ${t.ten}: ${t.giaTri}`);

  // ---- Chứng nhân ----
  witness.INT02_085 = await doCms(S.ADMIN_SUPER);
  witness.INT02_037 = await doBaoCao(S.ADMIN_SUPER);
  witness.INT02_044 = await doBaoCao(S.UBND_TINH);
  witness.L30_admin = await doL30(admin);
  log(`chứng nhân INT02_085 (ADMIN_SUPER CMS) ${witness.INT02_085.vao ? 'PASS' : 'FAIL'} — ${witness.INT02_085.tomTat}`);
  log(`chứng nhân INT02_037 (ADMIN_SUPER báo cáo) ${witness.INT02_037.vao ? 'PASS' : 'FAIL'} — ${witness.INT02_037.tomTat}`);
  log(`chứng nhân INT02_044 (UBND_TINH báo cáo) ${witness.INT02_044.vao ? 'PASS' : 'FAIL'} — ${witness.INT02_044.tomTat}`);

  if (!witness.INT02_085.vao) {
    dungSom = 'BLOCKED: chứng nhân INT02_085 (CMS ADMIN_SUPER) không còn PASS — môi trường đổi';
    throw new Error(dungSom);
  }
  if (!witness.INT02_037.vao && !witness.INT02_044.vao) {
    dungSom = 'BLOCKED: cả hai chứng nhân báo cáo (037/044) FAIL — môi trường đổi';
    throw new Error(dungSom);
  }

  // L-28: tạo HS cấp xã bằng MTTQ xã; holder phải có nút ghi; HDND xã không phải holder → không ghi
  // Không chặn cả batch nếu seed L-28 hỏng — L-66/67/30 vẫn đo được.
  let l28Blocked = null;
  hs28 = await taoXa(S.MTTQ_XA);
  if (!hs28.id) {
    log(`L-28 seed MTTQ_XA thất bại: ${hs28.why} — thử tạo bằng admin CreateManual cấp xã`);
    hs28 = await taoXa(admin);
  }
  if (!hs28.id) {
    l28Blocked = `BLOCKED L-28: không tạo được HS — ${hs28.why}`;
    log(l28Blocked);
  } else {
    const s28 = await st(hs28.id);
    hs28 = { ...hs28, holder: s28.holder, step: s28.step };
    witness.L28_holder = await doL28(S.MTTQ_XA, hs28);
    log(`chứng nhân L-28 holder MTTQ_XA ${witness.L28_holder.loGhi ? 'có ghi (PASS chứng nhân)' : 'KHÔNG ghi (FAIL chứng nhân)'} — actions=[${witness.L28_holder.actions.join(',')}] UI=${witness.L28_holder.tomTatUi}; holder=${hs28.holder}`);
    if (!witness.L28_holder.loGhi) {
      witness.L28_holder_ubnd = await doL28(S.UBND_XA, hs28);
      log(`thử UBND_XA trên cùng HS: loGhi=${witness.L28_holder_ubnd.loGhi} actions=[${witness.L28_holder_ubnd.actions.join(',')}]`);
    }
    const holderCoGhi = witness.L28_holder.loGhi || witness.L28_holder_ubnd?.loGhi;
    if (!holderCoGhi) {
      l28Blocked = `BLOCKED L-28: chứng nhân — đơn vị liên quan cũng không có nút ghi trên ${hs28.code} (${hs28.holder})`;
      log(l28Blocked);
    }
  }

  // ---- 3 lần case gốc ----
  for (let lan = 1; lan <= 3; lan++) {
    const hdnd = await loginAs(USERS.ADMIN_HDND);
    const ubnd = await loginAs(USERS.ADMIN_UBND);
    const ubndXa = await loginAs(USERS.UBND_XA);
    const hdndXa = await loginAs(USERS.HDND_XA);
    const superC = await loginAs(USERS.ADMIN_SUPER);
    if (!hdnd || !ubnd || !ubndXa || !hdndXa || !superC) throw new Error(`Lần ${lan}: đăng nhập lại thất bại`);

    // L-66
    const cms086 = await doCms(hdnd);
    const cms087 = await doCms(ubnd);
    const row66 = {
      lan,
      INT02_086: { ...cms086, cham: cms086.vao ? 'Passed' : 'Failed' },
      INT02_087: { ...cms087, cham: cms087.vao ? 'Passed' : 'Failed' },
    };
    runs.L66.push(row66);
    log(`lần ${lan} L-66 INT02_086 ${row66.INT02_086.cham} — ${cms086.tomTat}`);
    log(`lần ${lan} L-66 INT02_087 ${row66.INT02_087.cham} — ${cms087.tomTat}`);

    // L-67
    const bc045 = await doBaoCao(ubndXa);
    const row67 = { lan, INT02_045: { ...bc045, cham: bc045.vao ? 'Passed' : 'Failed' } };
    runs.L67.push(row67);
    log(`lần ${lan} L-67 INT02_045 ${row67.INT02_045.cham} — ${bc045.tomTat}`);

    // L-30 — ma trận đọc bằng admin (đúng BUG-LIST bước)
    const adminLan = new Client(`admin-lan${lan}`);
    if (!(await adminLan.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) {
      throw new Error(`Lần ${lan}: admin login lại lỗi`);
    }
    const l30 = await doL30(adminLan);
    const row30 = { lan, L30: { ...l30, cham: l30.blocked ? 'Blocked' : (l30.ok ? 'Passed' : 'Failed') } };
    runs.L30.push(row30);
    log(`lần ${lan} L-30 ${row30.L30.cham} — ${l30.tomTat}`);

    // L-28 — tài khoản KHÁC đơn vị đang giữ (HDND xã khi HS do MTTQ/UBND xã giữ)
    if (l28Blocked || !hs28?.id) {
      runs.L28.push({ lan, cham: 'Blocked', ghiChu: l28Blocked || 'không có HS đo' });
      log(`lần ${lan} L-28 Blocked — ${l28Blocked || 'không có HS đo'}`);
    } else {
      const outsider = await doL28(hdndXa, hs28);
      const row28 = {
        lan,
        outsiderAlias: USERS.HDND_XA,
        holder: hs28.holder,
        do: outsider,
        cham: outsider.pageDenied ? 'Blocked' : (outsider.loGhi ? 'Failed' : 'Passed'),
      };
      runs.L28.push(row28);
      log(`lần ${lan} L-28 ${row28.cham} — ${USERS.HDND_XA} trên ${hs28.code} (${hs28.holder}): API actions=[${outsider.actions.join(',')}] UI=${outsider.tomTatUi} loGhi=${outsider.loGhi}`);
    }
  }

  const tongKet = (arr, key) => {
    const vals = arr.map((r) => (key.includes('.') ? key.split('.').reduce((a, k) => a?.[k], r) : r[key]?.cham || r.cham));
    return vals;
  };
  const kq = {
    at: t0,
    den: new Date().toISOString(),
    base: BASE,
    sha,
    bugs: ['L-66', 'L-67', 'L-30', 'L-28'],
    cases: {
      'L-66': ['INT02_086', 'INT02_087'],
      'L-67': ['INT02_045'],
      'L-30': ['PQ-01.2 / ma trận ADMIN_SUPER'],
      'L-28': ['người ngoài đơn vị giữ — đo handler/API, không đọc chữ lịch sử'],
    },
    goc: 'results/phanquyen/202610071258-d23/ (L-66/67) · BUG-LIST L-30 · BUG-LIST L-28',
    witness,
    selfTest,
    hs28,
    runs,
    cham: {
      'L-66': {
        INT02_086: tongKet(runs.L66, 'INT02_086.cham'),
        INT02_087: tongKet(runs.L66, 'INT02_087.cham'),
      },
      'L-67': { INT02_045: tongKet(runs.L67, 'INT02_045.cham') },
      'L-30': tongKet(runs.L30, 'L30.cham'),
      'L-28': tongKet(runs.L28, 'cham'),
    },
    invalidated: null,
  };
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(kq, null, 1));
  log(`ghi ${path.relative(repo, path.join(OUT, 'ket-qua.json'))}`);
} catch (e) {
  log(`DỪNG: ${e.message}`);
  const kq = { at: t0, den: new Date().toISOString(), base: BASE, sha, invalidated: e.message, selfTest, dungSom, witness, runs, hs28 };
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
