/**
 * Dò lượt 3 (run-tc --discover, KHÔNG chấm): form người dân (INT07_05), «Giao xuống MTTQ xã» (33),
 * đường tới «Đã xử lý» (36), màn Tổng quan (63). Chỉ tạo hồ sơ QA-AUTOTEST và dọn ngay.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))('playwright');
const { Client } = createRequire(import.meta.url)(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const BASE = 'https://ubmattran-caobang.ddns.net';
const RUN_ID = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '').slice(0, 12);
const OUT = path.join(REPO, 'projects/MTTQ/results/huy-ho-so', RUN_ID + '-discover3');
fs.mkdirSync(OUT, { recursive: true });
const log = [];
const note = (k, v) => { log.push({ k, v }); console.log(k, typeof v === 'string' ? v : JSON.stringify(v)); fs.writeFileSync(path.join(OUT, 'discover.json'), JSON.stringify(log, null, 2)); };
const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const rows = md.split('\n').map((l) => l.split('|').map((c) => c.trim().replace(/`/g, '')));
const ADMIN_PASS = rows.find((c) => c[2] === 'admin')?.[3];
const CIT = rows.find((c) => c[1] === 'citizen_A');
const QA_PASS = (md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/) || [])[1];

const browser = await chromium.launch({ headless: true });
async function session(user, pass, loginPath = '/admin/Account/Login') {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1366, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE + loginPath, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.locator('input[name="LoginInput.UserNameOrEmailAddress"]').fill(user);
  await p.locator('input[name="LoginInput.Password"]').fill(pass);
  await Promise.all([p.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 25000 }).catch(() => {}), p.locator('button[type=submit]').first().click()]);
  note('LOGIN_' + user, { ok: !/Login/i.test(p.url()), url: p.url().replace(BASE, '') });
  return p;
}
const dumpModal = (p, sel) => p.evaluate((sel) => {
  const m = document.querySelector(sel); if (!m) return null;
  return { title: m.querySelector('.modal-title')?.innerText.trim(), action: (m.querySelector('form')?.getAttribute('action') || '').replace(/[0-9a-f]{8}-[0-9a-f-]{27}/i, '{id}'),
    fields: [...m.querySelectorAll('input:not([type=hidden]), textarea, select')].map((i) => ({ tag: i.tagName, type: i.type, name: i.name, id: i.id, required: i.required, opts: i.tagName === 'SELECT' ? [...i.options].map((o) => o.textContent.trim()).slice(0, 12) : undefined })),
    labels: [...m.querySelectorAll('label')].map((l) => l.innerText.trim()), buttons: [...m.querySelectorAll('button')].map((b) => b.innerText.trim()).filter(Boolean) };
}, sel);
const btns = (p) => p.evaluate(() => [...document.querySelectorAll('button, a.btn')].filter((b) => b.offsetParent !== null).map((b) => `${(b.innerText || '').trim().slice(0, 40)}${b.getAttribute('data-bs-target') ? ' ' + b.getAttribute('data-bs-target') : ''}`).filter((x) => x.trim()));

const admin = new Client('admin'); await admin.login('admin', ADMIN_PASS);
const item = async (id) => (await admin.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: 'false', filter: RUN_ID, maxResultCount: '50', skipCount: '0' }))).data?.items?.find((x) => x.id === id);
const created = [];
async function create(p, tag, level = 'tinh') {
  await p.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1200);
  const text = `QA-AUTOTEST INT07_DISCOVER3 ${tag} ${RUN_ID}`;
  await p.locator('#SenderFullName').fill('QA-AUTOTEST Nguyễn Thị Hoà ' + tag); await p.locator('#Content').fill(text);
  await p.locator('#SenderPhone').fill('0900000000'); await p.locator('#SenderEmail').fill(`qa-autotest-d3-${tag}-${RUN_ID}@example.com`.toLowerCase()); await p.locator('#SenderAddress').fill('QA-AUTOTEST địa chỉ kiểm thử');
  await p.evaluate((level) => { const pick = (id, re) => { const el = document.getElementById(id); const o = [...el.options].filter((x) => x.value).find((x) => new RegExp(re, 'i').test(x.textContent)) || [...el.options].find((x) => x.value); const i = el.ej2_instances?.[0]; if (i) { i.value = i.getModuleName && /multi/i.test(i.getModuleName()) ? [o.value] : o.value; i.dataBind(); } }; pick('HandlingLevel', level === 'tinh' ? 'tỉnh' : 'xã'); }, level);
  await p.waitForTimeout(700);
  await p.evaluate((level) => { const pick = (id, re) => { const el = document.getElementById(id); const o = [...el.options].filter((x) => x.value).find((x) => new RegExp(re, 'i').test(x.textContent)) || [...el.options].find((x) => x.value); const i = el.ej2_instances?.[0]; if (i) { i.value = i.getModuleName && /multi/i.test(i.getModuleName()) ? [o.value] : o.value; i.dataBind(); } }; pick('AreaWardId', level === 'tinh' ? 'thục phán' : 'đình phong'); pick('CategoryId', 'LV00'); pick('SituationStatus', 'mới'); pick('CitizenAudienceIds', 'nông dân'); pick('ReceptionSource', 'tiếp xúc'); const h = document.getElementById('cvReceivedAt'); const i = h?.ej2_instances?.[0]; if (i) { i.value = new Date(2026, 9, 1, 8, 0); i.dataBind?.(); } }, level);
  await p.locator('#CreateManualSubmitBtn').click(); await p.waitForTimeout(3500);
  if (await p.locator('#PetitionDuplicateForceCreateBtn').isVisible().catch(() => false)) { await p.locator('#PetitionDuplicateForceCreateBtn').click(); await p.waitForTimeout(3000); }
  const q = await admin.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: 'false', filter: text, maxResultCount: '5', skipCount: '0' }));
  const id = q.data?.items?.find((x) => (x.contentPreview || '').includes(text))?.id; if (id) created.push(id); return id;
}
async function transition(p, id, re, prefer) {
  await p.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
  const b = p.locator('button[data-bs-target="#modalExecuteTransition"], button[data-bs-target="#modalCrossHandoff"]').filter({ hasText: re }).first();
  if (!(await b.isVisible().catch(() => false))) return { ok: false, btns: await btns(p) };
  const target = await b.getAttribute('data-bs-target'); await b.click(); await p.waitForTimeout(1200);
  const dump = await dumpModal(p, target);
  await p.evaluate(({ target, prefer }) => { document.querySelector(target).querySelectorAll('select').forEach((s) => { const opts = [...s.options].filter((x) => x.value); const o = (prefer && opts.find((x) => new RegExp(prefer, 'i').test(x.textContent))) || (!s.value && opts[0]); if (o) { s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); const i = s.ej2_instances?.[0]; if (i) { i.value = o.value; i.dataBind(); } } }); }, { target, prefer });
  const ta = p.locator(`${target} textarea`); for (let i = 0; i < await ta.count(); i++) if (await ta.nth(i).isVisible().catch(() => false)) await ta.nth(i).fill('QA-AUTOTEST chuyển bước discover3');
  await p.locator(`${target} button[type=submit]`).first().click(); await p.waitForTimeout(3500);
  return { ok: true, dump };
}
const tn = async (p, id) => { await p.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1200); const b = p.locator('button[formaction*="StartAssignment"]').first(); if (await b.isVisible().catch(() => false)) { await b.click(); await p.waitForTimeout(2500); } };

try {
  // 05 — người dân
  if (!CIT) note('CITIZEN', 'không có citizen_A trong account.md');
  else {
    const c = await session(CIT[2], CIT[3], '/Account/Login');
    await c.goto(BASE + '/gui-phan-anh', { waitUntil: 'domcontentloaded' }); await c.waitForTimeout(2500);
    note('CIT_FORM_URL', c.url().replace(BASE, ''));
    note('CIT_FORM', await c.evaluate(() => { const f = [...document.querySelectorAll('form')].find((x) => x.querySelector('textarea')) || document.querySelector('form'); if (!f) return null; return { action: f.getAttribute('action'), fields: [...f.querySelectorAll('input:not([type=hidden]), textarea, select')].map((i) => ({ tag: i.tagName, type: i.type, name: i.name, id: i.id, req: i.required, ro: i.readOnly, opts: i.tagName === 'SELECT' ? [...i.options].map((o) => o.textContent.trim()).slice(0, 6) : undefined })), labels: [...f.querySelectorAll('label')].map((l) => l.innerText.trim()).slice(0, 30), submit: [...f.querySelectorAll('button')].map((b) => b.innerText.trim()) }; }));
    await c.screenshot({ path: path.join(OUT, '05-form-dan.png'), fullPage: true });
  }
  const ban = await session('QA-AUTOTEST-ban-tinh', QA_PASS);
  const mt = await session('QA-AT-mttq-tinh', QA_PASS);
  // 33 — Giao xuống MTTQ xã
  const id33 = await create(mt, 'D33');
  await tn(ban, id33);
  const g = await transition(ban, id33, /Giao xuống MTTQ xã/, 'Đình Phong');
  note('33_MODAL', g.dump || g.btns);
  const s33 = await item(id33); note('33_AFTER', s33 ? { stage: s33.workflowStage, label: s33.workflowStageLabel, unit: s33.assignedOrganizationUnitName, status: s33.statusLabel, level: s33.handlingLevelName } : null);
  // 36 — đường tới «Đã xử lý»
  const id36 = await create(mt, 'D36');
  await tn(ban, id36);
  await transition(ban, id36, /Gửi MTTQ phân loại/);
  await tn(mt, id36);
  const t = await transition(mt, id36, /Trả kết quả/);
  note('36_TRA_KQ_MODAL', t.dump || t.btns);
  const s36 = await item(id36); note('36_AFTER_TRA', s36 ? { stage: s36.workflowStage, label: s36.workflowStageLabel, unit: s36.assignedOrganizationUnitName, status: s36.statusLabel } : null);
  await tn(mt, id36);
  note('36_BTNS_HOLDER', await btns(mt));
  const kq = mt.locator('button:has-text("Nhập kết quả"), a:has-text("Nhập kết quả")').first();
  if (await kq.isVisible().catch(() => false)) { const tg = await kq.getAttribute('data-bs-target'); await kq.click(); await mt.waitForTimeout(1500); note('36_NHAP_KQ', { target: tg, url: mt.url().replace(BASE, '').replace(id36, '{id}'), modal: tg ? await dumpModal(mt, tg) : await mt.evaluate(() => [...document.querySelectorAll('form')].map((f) => ({ action: f.getAttribute('action'), fields: [...f.querySelectorAll('input:not([type=hidden]), textarea, select')].map((i) => `${i.tagName}:${i.name || i.id}:${i.type}${i.required ? '*' : ''}`) })).filter((f) => /Result/i.test(f.action || ''))) }); await mt.screenshot({ path: path.join(OUT, '36-nhap-ket-qua.png') }); }
  // 63 — Tổng quan
  await ban.goto(BASE + '/admin/Home', { waitUntil: 'domcontentloaded' }); await ban.waitForTimeout(4000);
  note('63_HOME', await ban.evaluate(() => ({ url: location.pathname, cards: [...document.querySelectorAll('.card, [class*=stat], [class*=kpi]')].map((c) => c.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 120).slice(0, 25) })));
  await ban.screenshot({ path: path.join(OUT, '63-home.png') });
} catch (e) { note('ERROR', String(e.message || e).slice(0, 300)); }
finally {
  for (const id of created) { const d = await admin.json('DELETE', `/api/app/petition/${id}`); note('CLEANUP', { del: d.status, con: !!(await item(id)) }); }
  await browser.close();
}
