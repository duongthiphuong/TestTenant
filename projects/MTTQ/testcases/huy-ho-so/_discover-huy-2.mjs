/**
 * Dò lượt 2 (run-tc --discover, KHÔNG chấm): hủy tiếp nhận nằm ở bước nào, ai có nút.
 * Ban DC tỉnh tiếp nhận → mở popup Hủy (không gửi) → «Gửi MTTQ phân loại» → MTTQ tỉnh xem nút → dọn bằng admin.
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
const OUT = path.join(REPO, 'projects/MTTQ/results/huy-ho-so', RUN_ID + '-discover2');
fs.mkdirSync(OUT, { recursive: true });
const log = [];
const note = (k, v) => { log.push({ k, v }); console.log(k, typeof v === 'string' ? v : JSON.stringify(v)); fs.writeFileSync(path.join(OUT, 'discover.json'), JSON.stringify(log, null, 2)); };

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const adminRow = md.split('\n').map((l) => l.split('|').map((c) => c.trim().replace(/`/g, ''))).find((c) => c[2] === 'admin');
const QA_PASS = process.env.MTTQ_QA_PASS || (md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/) || [])[1];
const ADMIN_PASS = adminRow ? adminRow[3] : '';
const MARK = `QA-AUTOTEST INT07_DISCOVER2 ${RUN_ID}`;

const browser = await chromium.launch({ headless: true });
async function session(user, pass) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1366, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await p.locator('input[name="LoginInput.Password"]').fill(pass);
  await Promise.all([p.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 20000 }).catch(() => {}), p.locator('button[type=submit]').first().click()]);
  note('LOGIN_' + user, !/Login/i.test(p.url()));
  return { ctx, p };
}
async function pick(page, id, re) {
  return page.evaluate(({ id, re }) => {
    const el = document.getElementById(id); if (!el || !el.options) return false;
    const opts = [...el.options].filter((o) => o.value);
    const hit = opts.find((o) => new RegExp(re, 'i').test(o.textContent || '')) || opts[0]; if (!hit) return false;
    const inst = el.ej2_instances && el.ej2_instances[0];
    if (inst) { inst.value = inst.getModuleName && /multi/i.test(inst.getModuleName()) ? [hit.value] : hit.value; inst.dataBind(); } else { hit.selected = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
    return true;
  }, { id, re });
}
async function view(p, id, tag) {
  const r = await p.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.waitForTimeout(2000);
  const t = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
  const g = (l, s) => (t.match(new RegExp(l + '\\s+(.{1,70}?)\\s+(' + s + ')')) || [])[1] || null;
  const btns = await p.evaluate(() => [...document.querySelectorAll('button, a.btn')].filter((b) => b.offsetParent !== null)
    .map((b) => ({ t: (b.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40), tg: b.getAttribute('data-bs-target') || '', f: (b.getAttribute('formaction') || '').replace(/.*handler=/, 'handler=') })).filter((b) => b.t));
  note('VIEW_' + tag, { http: r?.status(), url: p.url().replace(BASE, '').replace(id, '{id}'), trangThai: g('Trạng thái', 'Hạn|Lĩnh|Giai'), giaiDoan: g('Giai đoạn', 'Trạng|Hạn|Đơn'), huy: btns.some((b) => b.tg === '#modalCancel'), btns: btns.map((b) => b.t + (b.tg ? ' ' + b.tg : '') + (b.f ? ' ' + b.f : '')) });
  await p.screenshot({ path: path.join(OUT, `${tag}.png`), fullPage: true });
}
async function modalDump(p, sel) {
  return p.evaluate((sel) => {
    const m = document.querySelector(sel); if (!m) return null;
    return {
      shown: m.classList.contains('show'),
      title: (m.querySelector('.modal-title')?.innerText || '').trim(),
      text: m.innerText.replace(/\s+/g, ' ').slice(0, 500),
      action: m.querySelector('form')?.getAttribute('action')?.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/i, '{id}') || '',
      inputs: [...m.querySelectorAll('input, textarea, select')].filter((i) => i.type !== 'hidden' || /Reason|reason|Note/i.test(i.name)).map((i) => ({ tag: i.tagName, type: i.type, name: i.name, id: i.id, required: i.required, maxlength: i.getAttribute('maxlength'), minlength: i.getAttribute('minlength'), placeholder: i.placeholder })),
      hidden: [...m.querySelectorAll('input[type=hidden]')].map((i) => i.name),
      buttons: [...m.querySelectorAll('button, input[type=submit]')].map((b) => ({ t: (b.innerText || b.value || '').trim(), type: b.type, dismiss: b.getAttribute('data-bs-dismiss') || '' })),
      labelStar: [...m.querySelectorAll('label')].map((l) => l.innerText.trim()),
    };
  }, sel);
}

const admin = new Client('admin_A');
let id = null;
try {
  // Tạo hồ sơ cấp tỉnh bằng MTTQ tỉnh (giống bộ case)
  const mt = await session('QA-AT-mttq-tinh', QA_PASS);
  await mt.p.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded' }); await mt.p.waitForTimeout(1500);
  await mt.p.locator('#SenderFullName').fill('QA-AUTOTEST Nguyễn Thị Hoà INT07_DISCOVER2');
  await mt.p.locator('#Content').fill(MARK);
  await mt.p.locator('#SenderPhone').fill('0900000000');
  await mt.p.locator('#SenderEmail').fill(`qa-autotest-int07-discover2-${RUN_ID}@example.com`);
  await mt.p.locator('#SenderAddress').fill('QA-AUTOTEST địa chỉ kiểm thử');
  await pick(mt.p, 'HandlingLevel', 'tỉnh'); await mt.p.waitForTimeout(800);
  for (const [k, re] of [['AreaWardId', 'thục phán'], ['CategoryId', 'LV00'], ['SituationStatus', 'mới tiếp nhận'], ['CitizenAudienceIds', 'nông dân'], ['ReceptionSource', 'tiếp xúc cử tri']]) await pick(mt.p, k, re);
  await mt.p.evaluate(() => { const h = document.getElementById('cvReceivedAt'); const i = h?.ej2_instances?.[0]; if (i) { i.value = new Date(2026, 9, 1, 8, 0); i.dataBind?.(); } });
  await mt.p.locator('#CreateManualSubmitBtn').click(); await mt.p.waitForTimeout(4000);
  if (await mt.p.locator('#PetitionDuplicateForceCreateBtn').isVisible().catch(() => false)) { note('DUP', 'có popup'); await mt.p.locator('#PetitionDuplicateForceCreateBtn').click(); await mt.p.waitForTimeout(3000); }
  await admin.login('admin', ADMIN_PASS);
  const q = await admin.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: 'false', filter: RUN_ID, maxResultCount: '10', skipCount: '0' }));
  id = (q.data?.items || []).find((x) => (x.contentPreview || '').includes('INT07_DISCOVER2'))?.id;
  note('CREATED', { id: !!id });
  if (!id) throw new Error('không tạo được');

  // Ban DC tỉnh
  const ban = await session('QA-AUTOTEST-ban-tinh', QA_PASS);
  await view(ban.p, id, '01-ban-tinh-truoc-tiep-nhan');
  const tn = ban.p.locator('button[formaction*="handler=StartAssignment"]').first();
  if (await tn.isVisible().catch(() => false)) { await tn.click(); await ban.p.waitForTimeout(3000); note('BAN_TIEP_NHAN', 'đã bấm'); }
  await view(ban.p, id, '02-ban-tinh-sau-tiep-nhan');
  const huyBtn = ban.p.locator('[data-bs-target="#modalCancel"]').first();
  if (await huyBtn.isVisible().catch(() => false)) {
    note('HUY_LABEL', (await huyBtn.innerText()).trim());
    await huyBtn.click(); await ban.p.waitForTimeout(1200);
    note('MODAL_CANCEL', await modalDump(ban.p, '#modalCancel'));
    note('FOCUS', await ban.p.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName}#${a.id}[${a.name || ''}]` : ''; }));
    await ban.p.screenshot({ path: path.join(OUT, '03-popup-huy.png') });
    await ban.p.keyboard.press('Escape'); await ban.p.waitForTimeout(800);
    note('ESC_CLOSES', !(await ban.p.locator('#modalCancel.show').isVisible().catch(() => false)));
  }
  // Gửi MTTQ phân loại
  const gui = ban.p.locator('button:has-text("Gửi MTTQ phân loại")').first();
  if (await gui.isVisible().catch(() => false)) {
    await gui.click(); await ban.p.waitForTimeout(1200);
    note('MODAL_TRANSITION', await modalDump(ban.p, '#modalExecuteTransition'));
    const ta = ban.p.locator('#modalExecuteTransition textarea').first();
    if (await ta.isVisible().catch(() => false)) await ta.fill('QA-AUTOTEST chuyển MTTQ phân loại');
    const sub = ban.p.locator('#modalExecuteTransition button[type=submit], #modalExecuteTransition .btn-primary').first();
    await sub.click(); await ban.p.waitForTimeout(3500);
    note('AFTER_TRANSITION_URL', ban.p.url().replace(BASE, '').replace(id, '{id}'));
  } else note('GUI_MTTQ', 'không thấy nút');
  await view(ban.p, id, '04-ban-tinh-sau-chuyen');

  // MTTQ tỉnh ở bước kế
  await view(mt.p, id, '05-mttq-tinh-buoc-ke');
  const tn2 = mt.p.locator('button[formaction*="handler=StartAssignment"]').first();
  if (await tn2.isVisible().catch(() => false)) { await tn2.click(); await mt.p.waitForTimeout(3000); note('MTTQ_TIEP_NHAN', 'đã bấm'); await view(mt.p, id, '06-mttq-tinh-sau-tiep-nhan'); }
  const it = (await admin.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: 'false', filter: RUN_ID, maxResultCount: '10', skipCount: '0' }))).data?.items?.find((x) => x.id === id);
  note('API_STEP', it ? { status: it.status, stage: it.workflowStage, stageLabel: it.workflowStageLabel, unit: it.assignedOrganizationUnitName } : null);
} catch (e) {
  note('ERROR', String(e.message || e).slice(0, 300));
} finally {
  if (id) {
    await admin.login('admin', ADMIN_PASS);
    const d = await admin.json('DELETE', `/api/app/petition/${id}`);
    const a = await admin.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: 'false', filter: RUN_ID, maxResultCount: '10', skipCount: '0' }));
    const b = await admin.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: 'true', filter: RUN_ID, maxResultCount: '10', skipCount: '0' }));
    note('CLEANUP', { del: d.status, conDsThuong: (a.data?.items || []).some((x) => x.id === id), coDaXoa: (b.data?.items || []).some((x) => x.id === id) });
  }
  await browser.close();
}
