/**
 * Dò DOM trước khi chạy INT02_311–390: bảng file trong form kết quả, nút «Xóa» (request ngay hay chờ lưu),
 * liên kết tải trong khối «Kết quả giải quyết», ô «Ngày văn bản». Một hồ sơ QA-AUTOTEST, finally xóa mềm + đọc lại.
 *   node do-ui-xoa-file-20261008.mjs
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
const { chromium } = createRequire(path.join(repo, 'package.json'))('playwright');

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, 'projects/MTTQ/results/phanquyen', `${stamp}-do-ui-xoa-file`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const USERS = { BAN_TINH: 'QA-AUTOTEST-ban-tinh', MTTQ_TINH: 'QA-AT-mttq-tinh', HDND_TINH: 'QA-AT-hdnd-tinh', UBND_TINH: 'QA-AT-ubnd-tinh', SO: 'QA-AT-songanh' };
const UNIT = { BAN_TINH: /Ban dân chủ MTTQ tỉnh/i, MTTQ_TINH: /MTTQ Việt Nam tỉnh/i, HDND_TINH: /HĐND tỉnh/i, UBND_TINH: /UBND tỉnh/i, SO: /Sở Nông nghiệp/i };
const cut = (s, n = 300) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const S = {};
let admin;
const made = [];
const net = [];
const kq = {};

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(r.data?.error?.message || '', 160) };
}
async function st(id) {
  const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data || {};
  return { pv: d.positionVersion, step: d.currentStepCode, holder: d.assignedOrganizationUnitName || '', result: d.petitionResultContent || '', code: d.petitionId, raw: d };
}
const forward = (actions) => (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
async function chuyen(c, id, code, hint) {
  const s = await st(id);
  let primaryOrganizationUnitId;
  const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  if (pv.ok && pv.data) {
    const cand = pv.data.candidates || [];
    const pick = (hint && cand.find((x) => hint.test(x.displayName))) || cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId);
    if (pv.data.requiresSelection || hint) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, { actionCode: code, note: `${MARK} do ui xoa file`, expectedPositionVersion: s.pv, primaryOrganizationUnitId });
}
async function tao(c) {
  const page = await c.get('/admin/Petitions/CreateManual');
  const html = await page.text();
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
  set('Input.Content', `${MARK} do ui xoa file ${t}`); set('Input.Proposal', `${MARK} ${t}`); set('Input.SourceNote', `${MARK} do-ui-xoa-file`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) { const o = lv.options.find((x) => String(x.value).toUpperCase() === 'TINH'); if (o) p['Input.HandlingLevel'] = o.value; }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error('không tạo được hồ sơ: ' + cut(plain(await res.text()), 160));
  const rec = { id, code: (await st(id)).code };
  made.push(rec);
  return rec;
}
async function toiSo(rec) {
  for (let i = 0; i < 10; i++) {
    const s = await st(rec.id);
    if (UNIT.SO.test(s.holder)) return;
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder));
    const f = forward((await api(S[who], 'GET', `/api/app/petition/${rec.id}`)).data?.availableActions);
    if (!f) throw new Error(`«${s.holder}» không có bước tiến`);
    await chuyen(S[who], rec.id, f.code, /Sở Nông nghiệp/i);
  }
  throw new Error('quá 10 bước');
}
function pdf(file, tag) {
  fs.writeFileSync(file, `%PDF-1.4\n% ${tag}\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n`);
  return file;
}
const sach = (h) => String(h || '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\s+/g, ' ').slice(0, 6000);

let browser;
try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) { const c = new Client(u); if ((await c.login(u, process.env.MTTQ_QA_PASS)).ok) S[k] = c; else throw new Error(`login lỗi ${k}`); }
  const H = await tao(S.MTTQ_TINH);
  await toiSo(H);
  log(`hồ sơ ${H.code} ở «${(await st(H.id)).holder}»`);

  browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 1000 }, ignoreHTTPSErrors: true, acceptDownloads: true });
  const p = await ctx.newPage();
  p.on('dialog', (d) => { kq.dialog = (kq.dialog || []).concat(`${d.type()}: ${d.message()}`); d.accept(); });
  p.on('response', async (r) => {
    const q = r.request();
    if (q.method() === 'GET' || !r.url().startsWith(BASE) || /signalr/.test(r.url())) return;
    let body = ''; try { body = cut(await r.text(), 400); } catch {}
    net.push({ t: Date.now(), method: q.method(), url: r.url().replace(BASE, ''), status: r.status(), body });
  });
  await p.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', USERS.SO);
  await p.fill('input[name="LoginInput.Password"]', process.env.MTTQ_QA_PASS);
  await Promise.all([p.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}), p.click('button[type="submit"]')]);
  await p.goto(`${BASE}/admin/Petitions/Detail/${H.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2500);
  const tn = p.locator('button:visible, a:visible').filter({ hasText: /^\s*Tiếp nhận\s*$/ }).first();
  if (await tn.count()) {
    await tn.click(); await p.waitForTimeout(1200);
    kq.modalTiepNhan = cut(await p.locator('.modal.show').first().innerText().catch(() => ''), 300);
    const xn = p.locator('.modal.show button:visible').filter({ hasText: /Xác nhận|Đồng ý|Tiếp nhận/ }).last();
    if (await xn.count()) await xn.click();
    await p.waitForLoadState('domcontentloaded'); await p.waitForTimeout(2500);
  }
  await p.locator('button:visible, a:visible').filter({ hasText: /^\s*Nhập kết quả\s*$/ }).first().click();
  await p.waitForTimeout(1500);
  await p.fill('#PetitionResultContent', `${MARK} ket qua do ui xoa ${Date.now()}`);
  await p.locator('button:visible').filter({ hasText: /Thêm file đính kèm/ }).first().click();
  await p.waitForTimeout(1200);
  kq.ngay = await p.evaluate(() => { const el = document.querySelector('#modalAddPetitionResultFiles [name=DocumentDate]'); return el && { type: el.type, cls: el.className, placeholder: el.placeholder, readOnly: el.readOnly, attrs: [...el.attributes].map((a) => `${a.name}=${a.value}`).join(' ') }; });
  const files = ['a', 'b', 'c'].map((x) => pdf(path.join(OUT, `${MARK}-do-xoa-${x}.pdf`), `ban-${x}`));
  await p.locator('#modalAddPetitionResultFiles input[type=file]').setInputFiles(files);
  await p.waitForTimeout(800);
  kq.hopSauChon = sach(await p.locator('#modalAddPetitionResultFiles').innerHTML());
  await p.locator('#modalAddPetitionResultFiles button:visible').filter({ hasText: /^\s*Tải lên\s*$/ }).click();
  await p.waitForTimeout(3500);
  const formSel = 'form[action*="UpsertPetitionResult"]';
  kq.formSauTai = sach(await p.locator(formSel).first().innerHTML());
  await p.screenshot({ path: path.join(OUT, 'evidence/01-form-3-file.png') });
  // Xóa file đầu trên form nhập (chưa lưu)
  const n0 = net.length;
  const xoa = p.locator(`${formSel} button:visible, ${formSel} a:visible`).filter({ hasText: /^\s*Xóa\s*$/ });
  kq.soNutXoa = await xoa.count();
  if (kq.soNutXoa) {
    await xoa.first().click(); await p.waitForTimeout(1500);
    kq.modalXoa = cut(await p.locator('.modal.show, .swal2-popup').last().innerText().catch(() => ''), 300);
    kq.nutModalXoa = await p.locator('.modal.show button:visible, .swal2-popup button:visible').allInnerTexts().catch(() => []);
    const ok = p.locator('.modal.show button:visible, .swal2-popup button:visible').filter({ hasText: /Xác nhận|Đồng ý|Xóa|OK|Có/ }).last();
    if (await ok.count()) { await ok.click(); await p.waitForTimeout(2500); }
    kq.netXoa = net.slice(n0);
    kq.formSauXoa = sach(await p.locator(formSel).first().innerHTML());
  }
  const n1 = net.length;
  await p.locator(`${formSel} button:visible`).filter({ hasText: /^\s*Lưu nháp\s*$/ }).click();
  await p.waitForLoadState('domcontentloaded'); await p.waitForTimeout(3000);
  kq.netLuu = net.slice(n1);
  kq.khoiKetQua = await p.evaluate(() => {
    const h = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,.card-title,.card-header,strong')].find((e) => /^\s*Kết quả giải quyết\s*$/.test(e.innerText || ''));
    const card = h?.closest('.card, section, .border') || h?.parentElement?.parentElement;
    return card ? { html: card.outerHTML.replace(/\s+/g, ' ').slice(0, 6000), links: [...card.querySelectorAll('a')].map((a) => ({ t: a.innerText.trim(), href: a.getAttribute('href'), dl: a.getAttribute('download'), target: a.target })) } : null;
  });
  await p.screenshot({ path: path.join(OUT, 'evidence/02-sau-luu.png') });
  // Mở form sửa để xem bảng file
  await p.locator('button:visible, a:visible').filter({ hasText: /Sửa kết quả giải quyết/ }).first().click();
  await p.waitForTimeout(1500);
  kq.formSua = sach(await p.locator(formSel).first().innerHTML());
  const link = kq.khoiKetQua?.links?.find((l) => /\.pdf/i.test(l.t) || /download|document|file/i.test(l.href || ''));
  if (link?.href) {
    const r = await ctx.request.get(new URL(link.href, BASE).toString());
    kq.taiFile = { href: link.href, status: r.status(), headers: Object.fromEntries(Object.entries(r.headers()).filter(([k]) => /content-|x-content|cache/i.test(k))), size: (await r.body()).length };
  }
  kq.api = Object.keys((await st(H.id)).raw).filter((k) => /file|attach|document|result/i.test(k));
} catch (e) {
  kq.loi = e.message; log('DỪNG: ' + e.message);
} finally {
  if (browser) await browser.close();
  kq.don = [];
  for (const rec of made) {
    const d = await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} dọn sau dò UI xóa file` });
    kq.don.push({ code: rec.code, http: d.status, isDeleted: (await st(rec.id)).raw.isDeleted === true });
  }
  kq.net = net;
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(kq, null, 1));
  log(`ghi ${path.relative(repo, OUT)} · dọn ${JSON.stringify(kq.don)}`);
}
