/**
 * Quan sát UI cho Q-MTTQ-163 (QA yêu cầu 07/10 10:52): đơn vị nào thấy nút/khối nhập kết quả giải quyết, ở bước nào,
 * và đơn vị giải quyết thứ hai có sửa được kết quả do đơn vị giải quyết trước nhập không.
 *
 * Dựng hồ sơ + chuyển bước bằng API của chính đơn vị đang giữ (đúng request UI gửi). Quan sát bằng UI thật:
 * mỗi tài khoản một context trình duyệt, mở /admin/Petitions/Detail/{id}, chụp, ghi các nút/khối có chữ «kết quả»
 * và cờ canWritePetitionResult của DTO đọc bằng phiên đó. Hồ sơ QA-AUTOTEST do lượt này tạo; finally xoá mềm + đọc lại.
 *
 *   node quan-sat-nut-ket-qua-20261007.mjs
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
const { chromium } = createRequire(path.join(repo, 'package.json'))('playwright');

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, 'projects/MTTQ/results/phanquyen', `${stamp}-quan-sat-ket-qua`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });
const USERS = {
  BAN_TINH: 'QA-AUTOTEST-ban-tinh', MTTQ_TINH: 'QA-AT-mttq-tinh', MTTQ_XA: 'QA-AT-mttq-xa-a',
  HDND_TINH: 'QA-AT-hdnd-tinh', HDND_XA: 'QA-AT-hdnd-xa-a', UBND_TINH: 'QA-AT-ubnd-tinh', UBND_XA: 'QA-AT-ubnd-xa-a',
  SO: 'QA-AT-songanh', SO_CT: 'QA-AT-so-congthuong',
};
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i, MTTQ_XA: /MTTQ.*Đình Phong/i, MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  HDND_XA: /HĐND Xã Đình Phong/i, HDND_TINH: /HĐND tỉnh/i, UBND_XA: /UBND Xã Đình Phong/i, UBND_TINH: /UBND tỉnh/i,
  SO: /Sở Nông nghiệp/i, SO_CT: /Sở Công Thương/i,
};
const cut = (s, n = 300) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const S = {};
let admin;
const made = [];
const obs = [];
const steps = [];
const ghiChu = [];

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(r.data?.error?.message || '', 160) };
}
async function st(id) {
  const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data || {};
  return { pv: d.positionVersion, step: d.currentStepCode, stage: d.workflowStageLabel, holder: d.assignedOrganizationUnitName || '', result: d.petitionResultContent || '', code: d.petitionId };
}
function forward(actions) {
  return (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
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
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, { actionCode: code, note: `${MARK} quan sat ket qua`, expectedPositionVersion: s.pv, primaryOrganizationUnitId });
}
async function tao(c, level, ward) {
  const page = await c.get('/admin/Petitions/CreateManual');
  const html = await page.text();
  if (isDenied(page)) throw new Error('form tạo bị chặn');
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
  set('Input.SenderFullName', `${MARK} Nguyen Van Test`); set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-${t}@example.com`); set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} quan sat ket qua ${level} ${t}`); set('Input.Proposal', `${MARK} ${t}`); set('Input.SourceNote', `${MARK} quan-sat-ket-qua`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) { const o = lv.options.find((x) => String(x.value).toUpperCase() === (level === 'tinh' ? 'TINH' : 'XA')); if (o) p['Input.HandlingLevel'] = o.value; }
  if (ward) {
    const o = f['Input.AreaWardId']?.options?.find((x) => x.value && String(x.text || '').includes(ward));
    if (!o) throw new Error('form không có địa bàn ' + ward);
    p['Input.AreaWardId'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error('không tạo được hồ sơ: ' + cut(plain(body), 160));
  const rec = { id, code: (await st(id)).code, level };
  made.push(rec);
  log(`tạo ${rec.code} (${level})`);
  return rec;
}

// ---------- UI ----------
let browser;
const CTX = {};
async function uiPage(who) {
  if (CTX[who]) return CTX[who];
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 1000 }, ignoreHTTPSErrors: true });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', who === 'ADMIN' ? (process.env.MTTQ_ADMIN_USER || 'admin') : USERS[who]);
  await p.fill('input[name="LoginInput.Password"]', who === 'ADMIN' ? process.env.MTTQ_ADMIN_PASS : process.env.MTTQ_QA_PASS);
  await Promise.all([p.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}), p.click('button[type="submit"]')]);
  if (/Login/i.test(p.url())) throw new Error(`UI không đăng nhập được ${who}`);
  CTX[who] = p;
  return p;
}
async function nhin(who, rec, nhan) {
  const p = await uiPage(who);
  await p.goto(`${BASE}/admin/Petitions/Detail/${rec.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2500);
  const ui = await p.evaluate(() => {
    const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const nut = [...document.querySelectorAll('button, a.btn, input[type=submit], [role=button]')].filter(vis).map((b) => (b.innerText || b.value || b.getAttribute('title') || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const nutKq = nut.filter((t) => /^(Nhập|Sửa) kết quả/i.test(t));
    const nutTra = nut.filter((t) => /^Trả kết quả/i.test(t));
    const oKq = [...document.querySelectorAll('textarea, input[type=text]')].filter(vis).filter((el) => {
      const box = el.closest('form, .card, section, .modal') || el.parentElement;
      return /kết quả/i.test(box?.innerText || '') || /result/i.test(el.name || el.id || '');
    }).map((el) => ({ name: el.name || el.id, readonly: el.readOnly || el.disabled, value: (el.value || '').slice(0, 80) }));
    const khoi = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,.card-header,.card-title,legend,label')].filter(vis).map((h) => h.innerText.replace(/\s+/g, ' ').trim()).filter((t) => /kết quả/i.test(t));
    const body = document.body.innerText;
    return { nut: [...new Set(nut)].slice(0, 40), nutKq: [...new Set(nutKq)], nutTra: [...new Set(nutTra)], oKq, khoi: [...new Set(khoi)], url: location.pathname, chan: /AccessDenied/i.test(location.pathname) || /Đường dẫn không tồn tại|không có quyền/i.test(body.slice(0, 600)) };
  });
  const dto = (await api(S[who] || admin, 'GET', `/api/app/petition/${rec.id}`)).data || {};
  const s = await st(rec.id);
  const ten = `${rec.level}-${String(obs.length + 1).padStart(2, '0')}-${who}-${nhan}`.replace(/[^\w-]/g, '_');
  await p.screenshot({ path: path.join(EV, ten + '.png') });
  let anhKq = '';
  const the = p.getByText('Kết quả giải quyết', { exact: true }).first();
  if (!ui.chan && (await the.count())) {
    await the.evaluate((el) => el.scrollIntoView({ block: 'start' })).catch(() => {});
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(EV, ten + '__khoi-ket-qua.png') });
    anhKq = `evidence/${ten}__khoi-ket-qua.png`;
  }
  const o = { hoSo: rec.code, buoc: s.step, giaiDoan: s.stage, dangGiu: s.holder, nguoiXem: who, nhan, canWrite: dto.canWritePetitionResult, nutKetQua: ui.nutKq, nutTraKetQua: ui.nutTra, oKetQua: ui.oKq, khoiKetQua: ui.khoi, ketQuaHienCo: cut(s.result, 80), chan: ui.chan, cacNut: ui.nut, anh: `evidence/${ten}.png`, anhKq };
  obs.push(o);
  log(`${rec.code} ${s.step} giữ «${s.holder}» · ${who}: ${ui.chan ? 'BỊ CHẶN (404) · ' : ''}canWrite=${o.canWrite} nút=[${ui.nutKq}] trả=[${ui.nutTra}] khối=[${ui.khoi}]`);
  return o;
}
async function buocToi(rec, dich, nguoiXemThem = [], primaryHint) {
  for (let i = 0; i < 10; i++) {
    const s = await st(rec.id);
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder));
    if (who) await nhin(who, rec, 'dang-giu');
    for (const w of nguoiXemThem) if (w !== who) await nhin(w, rec, 'khong-giu');
    if (dich.test(s.holder)) return { ok: true, who };
    if (!S[who]) return { ok: false, why: `không có phiên cho «${s.holder}»` };
    const v = (await api(S[who], 'GET', `/api/app/petition/${rec.id}`)).data || {};
    const f = forward(v.availableActions);
    if (!f) return { ok: false, why: `«${s.holder}» không có bước tiến` };
    const r = await chuyen(S[who], rec.id, f.code, primaryHint);
    const s2 = await st(rec.id);
    steps.push(`${rec.code}: ${s.step} «${s.holder}» —${f.code} (HTTP ${r.status})→ ${s2.step} «${s2.holder}»`);
    if (s2.step === s.step && s2.holder === s.holder) return { ok: false, why: `chuyển ${f.code} không đổi (HTTP ${r.status} ${r.msg})` };
  }
  return { ok: false, why: 'quá 10 bước' };
}
async function ghiKq(who, rec, noiDung) {
  const truoc = await st(rec.id);
  const r = await api(S[who], 'POST', `/api/app/petition/${rec.id}/upsert-petition-result`, { content: noiDung, isPublic: false, markAsDone: false });
  const sau = await st(rec.id);
  const kq = `${who} ghi kết quả «${cut(noiDung, 60)}»: HTTP ${r.status}${r.msg ? ' «' + r.msg + '»' : ''}; trước «${cut(truoc.result, 60)}» → sau «${cut(sau.result, 60)}»`;
  ghiChu.push(`${rec.code} ${sau.step}: ${kq}`);
  log(kq);
  return { r, truoc, sau };
}

// ---------- Main ----------
const t0 = new Date().toISOString();
const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
let loi = null;
try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) {
    const c = new Client(u);
    if ((await c.login(u, process.env.MTTQ_QA_PASS)).ok) S[k] = c; else log(`login lỗi ${k}`);
  }
  log(`API đăng nhập ${Object.keys(S).length}/${Object.keys(USERS).length} vai`);
  browser = await chromium.launch({ headless: true });

  // ---- Đường tỉnh: đi tới Sở Nông nghiệp, Sở NN nhập kết quả, trả về UBND tỉnh, chuyển sang Sở Công Thương ----
  const T = await tao(S.MTTQ_TINH, 'tinh', '');
  const toiSo = await buocToi(T, UNIT.SO, ['ADMIN'], /Sở Nông nghiệp/i);
  if (!toiSo.ok) throw new Error(`T không tới Sở NN: ${toiSo.why}`);
  for (const w of ['UBND_TINH', 'SO_CT', 'MTTQ_TINH']) await nhin(w, T, 'khong-giu');
  await ghiKq('SO', T, `${MARK} KQ cua So Nong nghiep ${Date.now()}`);
  await nhin('SO', T, 'sau-ghi-kq');
  const v = (await api(S.SO, 'GET', `/api/app/petition/${T.id}`)).data || {};
  const back = (v.availableActions || []).find((a) => /BACK/.test(a.code));
  if (!back) throw new Error(`Sở NN không có nút trả lại; actions=${(v.availableActions || []).map((a) => a.code)}`);
  const rb = await chuyen(S.SO, T.id, back.code);
  steps.push(`${T.code}: Sở NN —${back.code} (HTTP ${rb.status})→ «${(await st(T.id)).holder}»`);
  await nhin('UBND_TINH', T, 'sau-tra-lai');
  await nhin('SO', T, 'sau-tra-lai');
  const vu = (await api(S.UBND_TINH, 'GET', `/api/app/petition/${T.id}`)).data || {};
  const toSo = (vu.availableActions || []).find((a) => /B4_B5/.test(a.code)) || forward(vu.availableActions);
  const rs = await chuyen(S.UBND_TINH, T.id, toSo.code, /Sở Công Thương/i);
  const sCt = await st(T.id);
  steps.push(`${T.code}: UBND tỉnh —${toSo.code} chọn Sở Công Thương (HTTP ${rs.status} ${rs.msg})→ «${sCt.holder}»`);
  if (UNIT.SO_CT.test(sCt.holder)) {
    await nhin('SO_CT', T, 'dang-giu-lan-2');
    await nhin('SO', T, 'khong-giu-lan-2');
    await ghiKq('SO_CT', T, `${MARK} KQ So Cong Thuong sua ${Date.now()}`);
    await nhin('SO_CT', T, 'sau-sua-kq');
  } else ghiChu.push(`${T.code}: không chuyển được sang Sở Công Thương (đang giữ «${sCt.holder}») — không dựng được tình huống hai Sở`);

  // ---- Đường xã: đi tới UBND xã ----
  const X = await tao(S.MTTQ_XA, 'xa', 'Đình Phong');
  const toiUbnd = await buocToi(X, UNIT.UBND_XA, []);
  if (!toiUbnd.ok) throw new Error(`X không tới UBND xã: ${toiUbnd.why}`);
  for (const w of ['MTTQ_XA', 'HDND_XA', 'ADMIN']) await nhin(w, X, 'khong-giu');
  await ghiKq('UBND_XA', X, `${MARK} KQ cua UBND xa ${Date.now()}`);
  await nhin('UBND_XA', X, 'sau-ghi-kq');
} catch (e) {
  loi = e.message;
  log('DỪNG: ' + loi);
} finally {
  if (browser) await browser.close();
  const don = [];
  for (const rec of made) {
    const d = await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} dọn sau quan sát kết quả` });
    const g = await api(admin, 'GET', `/api/app/petition/${rec.id}`);
    const con = await api(admin, 'GET', `/api/app/petition?accessMode=All&includeDeleted=false&filter=${encodeURIComponent(rec.code)}&maxResultCount=5`);
    don.push({ code: rec.code, http: d.status, isDeleted: g.data?.isDeleted === true, conTrongDanhSach: (con.data?.items || []).filter((x) => x.id === rec.id).length });
  }
  const trung = obs.filter((o, i) => i > 0 && o.anh !== obs[i - 1].anh && JSON.stringify(o.cacNut) === JSON.stringify(obs[i - 1].cacNut) && o.nguoiXem === obs[i - 1].nguoiXem && o.buoc === obs[i - 1].buoc && o.nhan === obs[i - 1].nhan);
  const rong = obs.filter((o) => !o.chan && !o.cacNut.length);
  const veSinh = trung.length || rong.length ? `INVALIDATED — trùng ${trung.length}, trang không có nút nào ${rong.length} (${rong.map((o) => o.nguoiXem + '@' + o.buoc).join(', ')})` : 'SẠCH';
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ t0, sha, base: BASE, loi, veSinh, steps, ghiChu, obs, don }, null, 1));
  const md = [
    `# Quan sát UI — ai thấy nút nhập kết quả giải quyết (Q-MTTQ-163)`,
    '',
    veSinh !== 'SẠCH' ? `> ⚠ ${veSinh}. Không trích số từ lượt này.\n` : '',
    loi ? `> Dừng giữa chừng: ${loi}\n` : '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${BASE} · commit kho ${sha} (runner mới, chưa commit) · ${t0} → ${new Date().toISOString()}`,
    `- Tài khoản (alias): ${Object.values(USERS).join(', ')}, admin_A · Chromium headless, mỗi tài khoản một context`,
    '',
    '## Đường đi hồ sơ',
    ...steps.map((x) => `- ${x}`),
    '',
    '## Ghi kết quả',
    ...ghiChu.map((x) => `- ${x}`),
    '',
    '## Quan sát từng màn',
    '| Hồ sơ | Bước | Đơn vị đang giữ | Người xem | Lúc | Mở được hồ sơ | canWritePetitionResult | Nút nhập/sửa kết quả | Nút chuyển «Trả kết quả» | Kết quả đang có | Ảnh |',
    '|---|---|---|---|---|---|---|---|---|---|---|',
    ...obs.map((o) => `| ${o.hoSo} | ${o.buoc} | ${o.dangGiu} | ${o.nguoiXem} | ${o.nhan} | ${o.chan ? 'không (404)' : 'có'} | ${o.canWrite ?? '—'} | ${o.nutKetQua.join(' / ') || '—'} | ${o.nutTraKetQua.join(' / ') || '—'} | ${o.ketQuaHienCo || '—'} | ${o.anh}${o.anhKq ? ' · ' + o.anhKq : ''} |`),
    '',
    `## Cổng`,
    `- Vệ sinh dữ liệu thu được: ${veSinh}`,
    '',
    '## Dọn dẹp',
    ...don.map((x) => `- ${x.code}: soft-delete HTTP ${x.http} · isDeleted=${x.isDeleted} · còn trong danh sách admin (không gồm đã xoá) ${x.conTrongDanhSach} → ${x.isDeleted && !x.conTrongDanhSach ? 'sạch' : 'CLEANUP_FAILED'}`),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  log(`xong · ${veSinh} · ${path.relative(process.cwd(), OUT)}`);
}
