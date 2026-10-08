/**
 * Dò UI khối «Văn bản / File đính kèm» của kết quả giải quyết (QA chọn 08/10 13:1x) để sửa bộ INT02_311–359.
 * Hồ sơ QA-AUTOTEST tỉnh → API đưa tới Sở NN (B5) → Sở mở Detail bằng trình duyệt:
 *   mở form kết quả → chụp → «Thêm file đính kèm» → ghi mọi control trong hộp thoại (type/accept/multiple/required)
 *   → gắn 1 PDF nhỏ → lưu trong hộp thoại → «Lưu nháp» kết quả → đọc lại khối file.
 * Ghi mọi request không phải GET (URL, method, content-type, status). finally: admin xóa mềm + đọc lại.
 *   node do-ui-file-ket-qua-20261008.mjs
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
const OUT = path.join(repo, 'projects/MTTQ/results/phanquyen', `${stamp}-do-ui-file-ket-qua`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });
const USERS = { BAN_TINH: 'QA-AUTOTEST-ban-tinh', MTTQ_TINH: 'QA-AT-mttq-tinh', HDND_TINH: 'QA-AT-hdnd-tinh', UBND_TINH: 'QA-AT-ubnd-tinh', SO: 'QA-AT-songanh' };
const UNIT = { BAN_TINH: /Ban dân chủ MTTQ tỉnh/i, MTTQ_TINH: /MTTQ Việt Nam tỉnh/i, HDND_TINH: /HĐND tỉnh/i, UBND_TINH: /UBND tỉnh/i, SO: /Sở Nông nghiệp/i };
const cut = (s, n = 300) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const S = {};
let admin;
const made = [];
const buoc = [];
const net = [];
const anh = [];

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(r.data?.error?.message || '', 160) };
}
async function st(id) {
  const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data || {};
  return { pv: d.positionVersion, step: d.currentStepCode, holder: d.assignedOrganizationUnitName || '', result: d.petitionResultContent || '', code: d.petitionId };
}
const forward = (actions) => (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
async function chuyen(c, id, code, primaryHint) {
  const s = await st(id);
  let primaryOrganizationUnitId;
  const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  if (pv.ok && pv.data) {
    const cand = pv.data.candidates || [];
    const pick = (primaryHint && cand.find((x) => primaryHint.test(x.displayName))) || cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId);
    if (pv.data.requiresSelection || primaryHint) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, { actionCode: code, note: `${MARK} do ui file`, expectedPositionVersion: s.pv, primaryOrganizationUnitId });
}
async function tao(c) {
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
  set('Input.Content', `${MARK} do ui file ket qua ${t}`); set('Input.Proposal', `${MARK} ${t}`); set('Input.SourceNote', `${MARK} do-ui-file`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) { const o = lv.options.find((x) => String(x.value).toUpperCase() === 'TINH'); if (o) p['Input.HandlingLevel'] = o.value; }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error('không tạo được hồ sơ: ' + cut(plain(body), 160));
  const rec = { id, code: (await st(id)).code };
  made.push(rec);
  log(`tạo ${rec.code}`);
  return rec;
}
async function toiSo(rec) {
  for (let i = 0; i < 10; i++) {
    const s = await st(rec.id);
    if (UNIT.SO.test(s.holder)) return;
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder));
    if (!who || !S[who]) throw new Error(`không có phiên cho «${s.holder}»`);
    const f = forward((await api(S[who], 'GET', `/api/app/petition/${rec.id}`)).data?.availableActions);
    if (!f) throw new Error(`«${s.holder}» không có bước tiến`);
    const r = await chuyen(S[who], rec.id, f.code, /Sở Nông nghiệp/i);
    const s2 = await st(rec.id);
    buoc.push(`${s.step} «${s.holder}» —${f.code} «${f.label || ''}» (HTTP ${r.status})→ ${s2.step} «${s2.holder}»`);
    if (s2.holder === s.holder && s2.step === s.step) throw new Error(`chuyển ${f.code} không đổi (HTTP ${r.status} ${r.msg})`);
  }
  throw new Error('quá 10 bước');
}

// ---------- UI ----------
const vis = `(el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; }`;
async function chup(p, ten) { const f = `evidence/${String(anh.length + 1).padStart(2, '0')}-${ten}.png`; await p.screenshot({ path: path.join(OUT, f), fullPage: false }); anh.push(f); return f; }
async function nutHien(p) {
  return p.evaluate((v) => { const vis = eval(v); return [...new Set([...document.querySelectorAll('button, a.btn, input[type=submit], [role=button]')].filter(vis).map((b) => (b.innerText || b.value || b.title || '').replace(/\s+/g, ' ').trim()).filter(Boolean))]; }, vis);
}
async function controlTrong(p, sel) {
  return p.evaluate(([sel, v]) => {
    const vis = eval(v);
    const goc = [...document.querySelectorAll(sel)].filter(vis).pop() || document.body;
    const ctl = [...goc.querySelectorAll('input, textarea, select')].map((el) => {
      const lab = el.id && document.querySelector(`label[for="${el.id}"]`);
      return { tag: el.tagName.toLowerCase(), type: el.type, name: el.name || el.id, label: (lab?.innerText || el.placeholder || el.closest('.form-group, .mb-3, .row')?.querySelector('label')?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80), accept: el.accept || '', multiple: !!el.multiple, required: !!el.required, maxlength: el.maxLength > 0 ? el.maxLength : null, hien: vis(el) };
    });
    const nut = [...goc.querySelectorAll('button, a.btn')].filter(vis).map((b) => (b.innerText || b.title || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    return { text: goc.innerText.replace(/\s+/g, ' ').trim().slice(0, 1500), ctl, nut };
  }, [sel, vis]);
}
async function bam(p, re, phamVi = 'body') {
  const loc = p.locator(`${phamVi} button:visible, ${phamVi} a:visible, ${phamVi} [role=button]:visible`).filter({ hasText: re }).first();
  if (!(await loc.count())) return false;
  await loc.click();
  await p.waitForTimeout(1500);
  return true;
}
function pdf(file) {
  const s = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n';
  fs.writeFileSync(file, s);
  return fs.statSync(file).size;
}

// ---------- Main ----------
const t0 = new Date().toISOString();
const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
const ketQua = {};
let loi = null;
let browser;
try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) {
    const c = new Client(u);
    if ((await c.login(u, process.env.MTTQ_QA_PASS)).ok) S[k] = c; else throw new Error(`login lỗi ${k}`);
  }
  const H = await tao(S.MTTQ_TINH);
  await toiSo(H);
  const s0 = await st(H.id);
  log(`hồ sơ ${H.code} ở ${s0.step} «${s0.holder}»`);

  browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 1000 }, ignoreHTTPSErrors: true });
  const p = await ctx.newPage();
  p.on('response', async (r) => {
    const q = r.request();
    if (q.method() === 'GET' || !r.url().startsWith(BASE)) return;
    let body = '';
    try { body = cut(await r.text(), 300); } catch {}
    net.push({ method: q.method(), url: r.url().replace(BASE, ''), contentType: (q.headers()['content-type'] || '').split(';')[0], status: r.status(), body });
  });
  await p.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', USERS.SO);
  await p.fill('input[name="LoginInput.Password"]', process.env.MTTQ_QA_PASS);
  await Promise.all([p.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}), p.click('button[type="submit"]')]);
  if (/Login/i.test(p.url())) throw new Error('UI không đăng nhập được SO');
  await p.goto(`${BASE}/admin/Petitions/Detail/${H.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(3000);
  ketQua.nutBanDau = await nutHien(p);
  await chup(p, 'detail-ban-dau');
  if (await bam(p, /^\s*Tiếp nhận\s*$/)) { await bam(p, /^\s*Xác nhận\s*$/); ketQua.daTiepNhan = true; await p.waitForTimeout(2000); ketQua.nutSauTiepNhan = await nutHien(p); }

  ketQua.moForm = await bam(p, /(Nhập|Sửa|Cập nhật) kết quả/);
  await chup(p, 'sau-bam-nhap-ket-qua');
  ketQua.formKetQua = await controlTrong(p, 'form[action*="UpsertPetitionResult"], .modal.show');
  ketQua.nutSauMoForm = await nutHien(p);

  ketQua.moThemFile = await bam(p, /Thêm file đính kèm/);
  await chup(p, 'sau-bam-them-file');
  ketQua.hopThemFile = await controlTrong(p, '.modal.show, [role=dialog]');
  const fileInputs = p.locator('#modalAddPetitionResultFiles input[type=file]');
  ketQua.soInputFile = await fileInputs.count();
  if (ketQua.soInputFile) {
    const f = path.join(OUT, `${MARK}-do-ui.pdf`);
    ketQua.dungLuongPdf = pdf(f);
    await fileInputs.first().setInputFiles(f);
    await p.waitForTimeout(1500);
    await chup(p, 'sau-chon-file');
    ketQua.hopSauChonFile = await controlTrong(p, '#modalAddPetitionResultFiles');
    ketQua.netTruocLuuHop = net.length;
    ketQua.luuHop = await bam(p, /^\s*Tải lên\s*$/i, '#modalAddPetitionResultFiles');
    await p.waitForTimeout(3000);
    ketQua.hopConMo = await p.locator('#modalAddPetitionResultFiles.show').count();
    await chup(p, 'sau-tai-len');
    ketQua.khoiFileSauTaiLen = await controlTrong(p, 'form[action*="UpsertPetitionResult"]');
    if (ketQua.hopConMo) { await bam(p, /^\s*Hủy\s*$/, '#modalAddPetitionResultFiles'); await p.waitForTimeout(1000); }
  }
  const nd = p.locator('#PetitionResultContent');
  if (await nd.count()) { await nd.fill(`${MARK} ket qua do ui ${Date.now()}`); }
  ketQua.netTruocLuuNhap = net.length;
  ketQua.luuNhap = await bam(p, /^\s*Lưu nháp\s*$/);
  await p.waitForTimeout(3000);
  await chup(p, 'sau-luu-nhap');
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3000);
  ketQua.nutSauReload = await nutHien(p);
  ketQua.trangSauReload = cut(await p.evaluate(() => document.body.innerText), 2500);
  await chup(p, 'sau-reload');
  const s1 = await st(H.id);
  ketQua.ketQuaApi = cut(s1.result, 120);
  ketQua.fileApi = (await api(admin, 'GET', `/api/app/petition/${H.id}`)).data?.petitionResultFiles ?? '(DTO không có petitionResultFiles)';
} catch (e) {
  loi = e.message;
  log('DỪNG: ' + loi);
} finally {
  if (browser) await browser.close();
  const don = [];
  for (const rec of made) {
    const d = await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} dọn sau dò UI file kết quả` });
    const g = await api(admin, 'GET', `/api/app/petition/${rec.id}`);
    don.push({ code: rec.code, http: d.status, isDeleted: g.data?.isDeleted === true });
    log(`dọn ${rec.code}: HTTP ${d.status}, isDeleted=${g.data?.isDeleted === true}`);
  }
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ moiTruong: { base: BASE, sha, t0, t1: new Date().toISOString(), taiKhoan: Object.values(USERS).concat('admin_A'), trinhDuyet: 'Chromium headless' }, loi, buoc, ketQua, net, anh, don }, null, 1));
  log(`ghi ${path.relative(repo, OUT)}`);
}
