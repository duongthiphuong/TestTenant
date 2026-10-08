/**
 * Dò UI trước khi viết kỳ vọng Q-MTTQ-162 (QA chốt 07/10: «Trả kết quả» ở tỉnh = giải quyết ngay).
 * Đơn vị đang giữ bấm «Trả kết quả» (MTTQ tỉnh B2) / «Xử lý ngay» (MTTQ xã B2) trên UI thật:
 * chụp hộp thoại, ghi các ô nhập, bấm xác nhận, rồi xem hồ sơ đi đâu và đơn vị đó còn nhập được kết quả không.
 * Chỉ quan sát, không chấm. finally xoá mềm + đọc lại.
 *   node do-giai-quyet-ngay-20261007.mjs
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
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-do-giai-quyet-ngay`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });
const USERS = {
  BAN_TINH: 'QA-AUTOTEST-ban-tinh', MTTQ_TINH: 'QA-AT-mttq-tinh', MTTQ_XA: 'QA-AT-mttq-xa-a',
  HDND_TINH: 'QA-AT-hdnd-tinh', HDND_XA: 'QA-AT-hdnd-xa-a', UBND_TINH: 'QA-AT-ubnd-tinh', UBND_XA: 'QA-AT-ubnd-xa-a',
};
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i, MTTQ_XA: /MTTQ.*Đình Phong/i, MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  HDND_XA: /HĐND Xã Đình Phong/i, HDND_TINH: /HĐND tỉnh/i, UBND_XA: /UBND Xã Đình Phong/i, UBND_TINH: /UBND tỉnh/i,
};
const cut = (s, n = 300) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const S = {};
let admin;
let browser;
const made = [];
const obs = [];

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(r.data?.error?.message || '', 160) };
}
async function st(id) {
  const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data || {};
  return { pv: d.positionVersion, step: d.currentStepCode, stage: d.currentStageName, status: d.statusName || d.status, holder: d.assignedOrganizationUnitName || null, result: d.petitionResultContent || '', code: d.petitionId };
}
async function chuyen(c, id, code) {
  const s = await st(id);
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, { actionCode: code, note: `${MARK} chuyen buoc`, expectedPositionVersion: s.pv });
}
function forward(actions) {
  return (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
}
async function dua(id, dich) {
  for (let i = 0; i < 6; i++) {
    const s = await st(id);
    if (dich.test(s.holder || '')) return true;
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder || ''));
    if (!S[who]) throw new Error(`không có phiên cho ${s.holder}`);
    const f = forward((await api(S[who], 'GET', `/api/app/petition/${id}`)).data?.availableActions);
    if (!f) throw new Error(`${s.holder} không có bước tiến`);
    await chuyen(S[who], id, f.code);
  }
  return false;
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
    if (x.type === 'select' && !p[n]) { const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim())); if (o) p[n] = o.value; }
  }
  const t = Date.now();
  const set = (n, v) => { if (n in p) p[n] = v; };
  set('Input.SenderFullName', `${MARK} Nguyen Van Test`); set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-${t}@example.com`); set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} do giai quyet ngay ${level} ${t}`); set('Input.Proposal', `${MARK} ${t}`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) { const o = lv.options.find((x) => String(x.value).toUpperCase() === (level === 'tinh' ? 'TINH' : 'XA')); if (o) p['Input.HandlingLevel'] = o.value; }
  if (ward) { const o = f['Input.AreaWardId']?.options?.find((x) => x.value && String(x.text || '').includes(ward)); if (o) p['Input.AreaWardId'] = o.value; }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error(cut(plain(await res.text()), 160));
  const rec = { id, code: (await st(id)).code, level };
  made.push(rec);
  log(`tạo ${rec.code} (${level})`);
  return rec;
}
async function uiPage(who) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 1000 }, ignoreHTTPSErrors: true });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', USERS[who]);
  await p.fill('input[name="LoginInput.Password"]', process.env.MTTQ_QA_PASS);
  await Promise.all([p.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}), p.click('button[type="submit"]')]);
  if (/Login/i.test(p.url())) throw new Error(`UI không đăng nhập được ${who}`);
  return p;
}
const nutTrenTrang = (p) => p.evaluate(() => [...document.querySelectorAll('button, a.btn, [role="button"]')]
  .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
  .map((el) => (el.innerText || '').trim()).filter((t) => t && t.length < 40));

async function thu(who, rec, nut, nhan) {
  const p = await uiPage(who);
  await p.goto(`${BASE}/admin/Petitions/Detail/${rec.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2500);
  const truoc = await st(rec.id);
  const btn = p.getByRole('button', { name: nut, exact: true }).first();
  if (!(await btn.count())) { obs.push({ who, nhan, loi: `không thấy nút «${nut}»`, nut: await nutTrenTrang(p) }); return; }
  await btn.click();
  await p.waitForTimeout(1500);
  await p.screenshot({ path: path.join(EV, `${nhan}-1-hop-thoai.png`) });
  const hop = await p.evaluate(() => {
    const m = [...document.querySelectorAll('.modal.show, [role="dialog"]')].find((el) => el.getBoundingClientRect().height > 0);
    if (!m) return null;
    const truong = [...m.querySelectorAll('input, textarea, select')].filter((el) => el.type !== 'hidden').map((el) => {
      const lab = el.id ? m.querySelector(`label[for="${el.id}"]`) : null;
      return { tag: el.tagName.toLowerCase(), name: el.name || el.id || '', nhan: (lab?.innerText || el.placeholder || '').trim(), batBuoc: el.required };
    });
    return { tieuDe: (m.querySelector('.modal-title, h5, h4')?.innerText || '').trim(), chu: m.innerText.slice(0, 600), truong, nut: [...m.querySelectorAll('button')].map((b) => b.innerText.trim()).filter(Boolean) };
  });
  const o = { who, nhan, nut, truoc, hop };
  if (hop) {
    const m = p.locator('.modal.show, [role="dialog"]').filter({ hasText: hop.tieuDe || '' }).first();
    for (const t of hop.truong.filter((x) => x.tag === 'textarea' || (x.tag === 'input' && !/date|file|checkbox|radio/.test(x.name)))) {
      const el = t.name ? m.locator(`[name="${t.name}"], #${t.name.replace(/[^\w-]/g, '')}`).first() : null;
      if (el && (await el.count())) await el.fill(`${MARK} ${nhan} ${Date.now()}`).catch(() => {});
    }
    await p.screenshot({ path: path.join(EV, `${nhan}-2-da-dien.png`) });
    const xn = hop.nut.find((t) => /xác nhận|đồng ý|lưu|gửi|trả kết quả|xử lý ngay|thực hiện/i.test(t) && !/hủy|đóng/i.test(t));
    if (xn) {
      await m.getByRole('button', { name: xn, exact: true }).first().click();
      await p.waitForTimeout(3000);
      o.daBam = xn;
    }
  }
  const sau = await st(rec.id);
  const dto = (await api(S[who], 'GET', `/api/app/petition/${rec.id}`));
  await p.goto(`${BASE}/admin/Petitions/Detail/${rec.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(2500);
  await p.screenshot({ path: path.join(EV, `${nhan}-3-sau.png`) });
  Object.assign(o, { sau, dtoHttp: dto.status, canWrite: dto.data?.canWritePetitionResult, actionsSau: (dto.data?.availableActions || []).map((a) => `${a.code}:${a.label}`), nutSau: await nutTrenTrang(p) });
  if (o.canWrite) {
    const a = `${MARK} KQ ${nhan} ${Date.now()}`;
    const r = await api(S[who], 'POST', `/api/app/petition/${rec.id}/upsert-petition-result`, { content: a, isPublic: false, markAsDone: false });
    o.thuNhap = { http: r.status, msg: r.msg, khop: (await st(rec.id)).result === a };
  }
  obs.push(o);
  log(`${nhan}: ${who} bấm «${nut}» → hộp thoại «${hop?.tieuDe || 'không có'}» [${(hop?.truong || []).map((t) => t.nhan || t.name).join(', ')}] · bấm «${o.daBam || '-'}» · ${truoc.step}/${truoc.holder} → ${sau.step}/${sau.holder} · canWrite=${o.canWrite} · nhập=${o.thuNhap ? o.thuNhap.http : '-'}`);
  await p.context().close();
}

const t0 = new Date().toISOString();
try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) { const c = new Client(u); if ((await c.login(u, process.env.MTTQ_QA_PASS)).ok) S[k] = c; }
  browser = await chromium.launch({ headless: true });
  const T = await tao(S.MTTQ_TINH, 'tinh', '');
  await dua(T.id, UNIT.MTTQ_TINH);
  await thu('MTTQ_TINH', T, 'Trả kết quả', 'tinh-MTTQ_TINH-tra-ket-qua');
  const X = await tao(S.MTTQ_XA, 'xa', 'Đình Phong');
  await dua(X.id, UNIT.MTTQ_XA);
  await thu('MTTQ_XA', X, 'Xử lý ngay', 'xa-MTTQ_XA-xu-ly-ngay');
} catch (e) {
  log(`DỪNG: ${e.message}`);
  obs.push({ loi: e.message });
} finally {
  if (browser) await browser.close().catch(() => {});
  const don = [];
  for (const rec of made) {
    const d = await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} dọn sau dò giải quyết ngay` });
    const g = await api(admin, 'GET', `/api/app/petition/${rec.id}`);
    don.push({ code: rec.code, http: d.status, isDeleted: g.data?.isDeleted === true });
  }
  log(`dọn ${don.filter((x) => x.isDeleted).length}/${don.length}`);
  const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ base: BASE, sha, t0, t1: new Date().toISOString(), obs, don }, null, 1));
  log(`→ ${path.relative(process.cwd(), OUT)}`);
}
