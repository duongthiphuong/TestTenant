/**
 * Dò màn Hủy tiếp nhận (INT-07) trên UAT — run-tc --discover. KHÔNG chấm case.
 * Tạo 1 hồ sơ QA-AUTOTEST cấp tỉnh bằng QA-AT-mttq-tinh → Tiếp nhận → mở popup hủy → ghi DOM → hủy → đọc lại → dọn bằng admin.
 * Mật khẩu chỉ đọc từ account.md, không ghi ra file kết quả.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const { chromium } = requirePw('playwright');
const { Client } = createRequire(import.meta.url)(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const BASE = 'https://ubmattran-caobang.ddns.net';
const RUN_ID = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '').slice(0, 12);
const OUT = path.join(REPO, 'projects/MTTQ/results/huy-ho-so', RUN_ID + '-discover');
fs.mkdirSync(OUT, { recursive: true });
const log = [];
const note = (k, v) => { log.push({ k, v }); console.log(k, typeof v === 'string' ? v : JSON.stringify(v)); fs.writeFileSync(path.join(OUT, 'discover.json'), JSON.stringify(log, null, 2)); };

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const adminRow = md.split('\n').map((l) => l.split('|').map((c) => c.trim().replace(/`/g, ''))).find((c) => c[2] === 'admin');
const QA_PASS = process.env.MTTQ_QA_PASS || (md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/) || [])[1];
const ADMIN_PASS = adminRow ? adminRow[3] : '';
if (!QA_PASS || !ADMIN_PASS) { console.error('Thiếu mật khẩu trong account.md'); process.exit(2); }

const USER = 'QA-AT-mttq-tinh';
const MARK = `QA-AUTOTEST INT07_DISCOVER ${RUN_ID}`;

async function pick(page, id, re) {
  return page.evaluate(({ id, re }) => {
    const el = document.getElementById(id);
    if (!el || !el.options) return { ok: false, reason: 'no-el' };
    const opts = [...el.options].filter((o) => o.value);
    const hit = opts.find((o) => new RegExp(re, 'i').test(o.textContent || '')) || opts[0];
    if (!hit) return { ok: false, reason: 'no-opt' };
    const inst = el.ej2_instances && el.ej2_instances[0];
    if (inst) { inst.value = inst.getModuleName && /multi/i.test(inst.getModuleName()) ? [hit.value] : hit.value; inst.dataBind(); }
    else { hit.selected = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
    return { ok: true, text: (hit.textContent || '').trim().slice(0, 60), all: opts.map((o) => (o.textContent || '').trim()).slice(0, 12) };
  }, { id, re });
}

async function setTime(page) {
  return page.evaluate(() => {
    const hit = document.getElementById('cvReceivedAt') || document.getElementById('ReceivedAt');
    if (!hit) return { ok: false };
    const dt = new Date(2026, 9, 1, 8, 0, 0);
    const inst = hit.ej2_instances && hit.ej2_instances[0];
    if (inst) { inst.value = dt; inst.dataBind?.(); return { ok: true, id: hit.id }; }
    hit.value = '1/10/2026 8:0'; hit.dispatchEvent(new Event('change', { bubbles: true }));
    return { ok: true, id: hit.id, via: 'native' };
  });
}

async function fieldsOnDetail(page) {
  const t = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  const grab = (label, stop) => (t.match(new RegExp(label + '\\s+(.{1,60}?)\\s+(' + stop + ')')) || [])[1] || null;
  return {
    trangThai: grab('Trạng thái', 'Hạn|Lĩnh|Giai'),
    giaiDoan: grab('Giai đoạn', 'Trạng|Hạn'),
    donVi: grab('Đơn vị đang giữ', 'Giai|Trạng'),
  };
}

async function buttons(page) {
  return page.evaluate(() => [...document.querySelectorAll('button, a.btn, input[type=submit]')]
    .filter((b) => b.offsetParent !== null)
    .map((b) => ({ t: (b.innerText || b.value || '').trim().replace(/\s+/g, ' ').slice(0, 50), f: b.getAttribute('formaction') || b.closest('form')?.getAttribute('action') || '', tg: b.getAttribute('data-bs-target') || b.getAttribute('data-target') || '' }))
    .filter((b) => b.t));
}

// Route chi tiết lấy từ link trên danh sách (route /admin/Petitions/Detail đã 404). Ghi lại URL thật.
let DETAIL_URL = null;
async function openDetail(page, id) {
  if (DETAIL_URL) { await page.goto(DETAIL_URL, { waitUntil: 'domcontentloaded', timeout: 45000 }); await page.waitForTimeout(1500); return page.url(); }
  await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing&Filter=${encodeURIComponent(RUN_ID)}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(3000);
  const a = page.locator(`a[href*="${id}"]`).first();
  if (await a.count()) {
    note('DETAIL_HREF', await a.getAttribute('href'));
    await Promise.all([page.waitForLoadState('domcontentloaded').catch(() => {}), a.click()]);
    await page.waitForTimeout(2000);
  } else {
    note('DETAIL_HREF', 'không thấy link chứa id trên danh sách — thử /Petitions/Detail');
    await page.goto(`${BASE}/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(2000);
  }
  DETAIL_URL = page.url();
  note('DETAIL_URL', DETAIL_URL.replace(BASE, '').replace(id, '{id}'));
  return DETAIL_URL;
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();
const posts = [];
page.on('request', (r) => { if (r.method() === 'POST') posts.push({ url: r.url().replace(BASE, ''), body: (r.postData() || '').replace(/__RequestVerificationToken=[^&]+/, '__RequestVerificationToken=***').slice(0, 600) }); });

let id = null;
const admin = new Client('admin_A');
try {
  const ping = await fetch(BASE, { redirect: 'manual' });
  note('ENV', { url: BASE, http: ping.status });
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(USER);
  await page.locator('input[name="LoginInput.Password"]').fill(QA_PASS);
  await Promise.all([page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 20000 }).catch(() => {}), page.locator('button[type="submit"]').first().click()]);
  note('LOGIN', page.url());

  await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1500);
  const required = await page.evaluate(() => [...document.querySelectorAll('#CreateManualForm [required], #CreateManualForm .required, #CreateManualForm label')]
    .map((e) => (e.innerText || e.getAttribute('name') || '').trim()).filter((s) => s && s.includes('*')).slice(0, 30));
  note('CREATE_LABELS_STAR', required);
  await page.locator('#SenderFullName').fill(`QA-AUTOTEST Nguyễn Thị Hoà INT07_DISCOVER`);
  await page.locator('#Content').fill(MARK);
  await page.locator('#SenderPhone').fill('0900000000');
  await page.locator('#SenderEmail').fill(`qa-autotest-int07-discover-${RUN_ID}@example.com`);
  await page.locator('#SenderAddress').fill('QA-AUTOTEST địa chỉ kiểm thử');
  note('PICK_HandlingLevel', await pick(page, 'HandlingLevel', 'tỉnh'));
  await page.waitForTimeout(800);
  for (const [k, re] of [['AreaWardId', 'đình|phường|xã'], ['CategoryId', 'chưa phân loại|LV00'], ['SituationStatus', 'mới tiếp nhận'], ['CitizenAudienceIds', 'nông dân'], ['ReceptionSource', 'tiếp xúc cử tri']]) note('PICK_' + k, await pick(page, k, re));
  note('TIME', await setTime(page));
  await page.locator('#CreateManualSubmitBtn').click();
  await page.waitForTimeout(4000);
  const force = page.locator('#PetitionDuplicateForceCreateBtn');
  if (await force.isVisible().catch(() => false)) { note('DUP_POPUP', 'có — bấm Vẫn tạo hồ sơ này'); await force.click(); await page.waitForTimeout(3000); }
  id = (page.url().match(/\/Petitions\/(?:Detail|Workspace)\/([0-9a-f-]{36})/i) || [])[1] || null;
  note('CREATED', { url: page.url().replace(BASE, ''), id });
  if (!id) {
    const r = await admin.login('admin', ADMIN_PASS);
    const q = await admin.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: 'false', filter: RUN_ID, maxResultCount: '10', skipCount: '0' }));
    id = (q.data?.items || []).find((p) => (p.contentPreview || '').includes('INT07_DISCOVER'))?.id || null;
    note('FIND_BY_API', { login: r.ok, id });
  }
  if (!id) throw new Error('Không tạo được hồ sơ');

  await openDetail(page, id);
  await page.waitForTimeout(1500);
  note('DETAIL_BEFORE', await fieldsOnDetail(page));
  note('BUTTONS_BEFORE', await buttons(page));
  await page.screenshot({ path: path.join(OUT, '01-detail-truoc-tiep-nhan.png'), fullPage: true });

  const tiepNhan = page.locator('button:has-text("Tiếp nhận"), a:has-text("Tiếp nhận")').first();
  if (await tiepNhan.isVisible().catch(() => false)) {
    await tiepNhan.click(); await page.waitForTimeout(2500);
    const ok = page.locator('.swal2-confirm, button:has-text("Đồng ý"), button:has-text("Xác nhận")').first();
    if (await ok.isVisible().catch(() => false)) { note('TIEP_NHAN_CONFIRM', (await ok.innerText()).trim()); await ok.click(); await page.waitForTimeout(2500); }
    await openDetail(page, id);
  } else note('TIEP_NHAN', 'không thấy nút');
  note('DETAIL_AFTER_TIEPNHAN', await fieldsOnDetail(page));
  note('BUTTONS_AFTER_TIEPNHAN', await buttons(page));

  const huy = page.locator('button:has-text("Hủy"), a:has-text("Hủy")').filter({ hasNotText: 'Hủy bỏ' }).first();
  if (!(await huy.isVisible().catch(() => false))) { note('HUY', 'KHÔNG thấy nút Hủy'); }
  else {
    note('HUY_LABEL', (await huy.innerText()).trim());
    await huy.click(); await page.waitForTimeout(1500);
    const modal = await page.evaluate(() => {
      const m = [...document.querySelectorAll('.modal.show, .swal2-popup, [role="dialog"], .e-dialog')].find((e) => e.offsetParent !== null || getComputedStyle(e).display !== 'none');
      if (!m) return null;
      return {
        text: m.innerText.replace(/\s+/g, ' ').slice(0, 600),
        inputs: [...m.querySelectorAll('input, textarea, select')].map((i) => ({ tag: i.tagName, type: i.type, name: i.name, id: i.id, required: i.required, maxlength: i.getAttribute('maxlength'), placeholder: i.placeholder })),
        buttons: [...m.querySelectorAll('button, input[type=submit]')].map((b) => (b.innerText || b.value || '').trim()).filter(Boolean),
        form: m.querySelector('form')?.getAttribute('action') || '',
        focus: document.activeElement ? (document.activeElement.name || document.activeElement.id || document.activeElement.innerText || '').slice(0, 40) : '',
      };
    });
    note('MODAL', modal);
    await page.screenshot({ path: path.join(OUT, '02-popup-huy.png'), fullPage: false });

    // Thử để trống trước (INT07_18) để biết phản hồi
    const confirm = page.locator('.modal.show button.btn-danger, .modal.show button[type=submit], .swal2-confirm').first();
    if (await confirm.isVisible().catch(() => false)) {
      await confirm.click(); await page.waitForTimeout(1500);
      note('EMPTY_SUBMIT', { url: page.url().replace(BASE, ''), modalStill: await page.locator('.modal.show, .swal2-popup').first().isVisible().catch(() => false), text: (await page.locator('.modal.show, .swal2-popup, .invalid-feedback, .field-validation-error, .toast').allInnerTexts().catch(() => [])).join(' | ').replace(/\s+/g, ' ').slice(0, 400) });
      await page.screenshot({ path: path.join(OUT, '03-de-trong.png') });
      const ta = page.locator('.modal.show textarea, .modal.show input[type=text], .swal2-popup textarea, .swal2-popup input.swal2-input').first();
      if (await ta.isVisible().catch(() => false)) {
        await ta.fill('Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã');
        await confirm.click().catch(() => {}); await page.waitForTimeout(3000);
        note('SUBMIT_URL', page.url().replace(BASE, ''));
        note('TOAST', (await page.locator('.toast, .alert, .swal2-popup, .abp-toast').allInnerTexts().catch(() => [])).join(' | ').slice(0, 300));
      } else note('LY_DO_INPUT', 'không thấy ô lý do sau khi bấm');
    } else note('CONFIRM_BTN', 'không thấy nút xác nhận trong popup');

    await openDetail(page, id);
    note('DETAIL_AFTER_HUY', await fieldsOnDetail(page));
    note('BUTTONS_AFTER_HUY', await buttons(page));
    const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
    const i = body.indexOf('Nhập sai Cấp thụ lý');
    note('LY_DO_TREN_CHI_TIET', i >= 0 ? body.slice(Math.max(0, i - 200), i + 120) : 'không thấy');
    await page.screenshot({ path: path.join(OUT, '04-sau-huy.png'), fullPage: true });
  }
  note('POSTS', posts.filter((p) => /Detail|petition/i.test(p.url)).slice(-8));

  // Danh sách: hồ sơ đã hủy ở đâu
  if (!admin.cookie?.('.AspNetCore.Identity.Application')) await admin.login('admin', ADMIN_PASS);
  for (const [mode, del] of [['Processing', 'false'], ['Following', 'false'], ['All', 'false'], ['All', 'true']]) {
    const q = await admin.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: mode, includeDeleted: del, filter: RUN_ID, maxResultCount: '10', skipCount: '0' }));
    const it = (q.data?.items || []).find((p) => p.id === id);
    note(`API_LIST_admin_${mode}_del${del}`, { status: q.status, found: !!it, pick: it ? { status: it.status, statusLabel: it.statusLabel, workflowStage: it.workflowStage, workflowStageLabel: it.workflowStageLabel, currentStepCode: it.currentStepCode, handlingLevelName: it.handlingLevelName, unit: it.assignedOrganizationUnitName, canProcess: it.canProcess, canDelete: it.canDelete } : null });
  }
  // Góc nhìn của chính QA-AT-mttq-tinh (người tạo)
  const mt = new Client('mttq_tinh');
  note('API_LOGIN_mttq_tinh', (await mt.login(USER, QA_PASS)).ok);
  for (const mode of ['Processing', 'Following', 'All']) {
    const q = await mt.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: mode, includeDeleted: 'false', filter: RUN_ID, maxResultCount: '10', skipCount: '0' }));
    note(`API_LIST_mttq_tinh_${mode}`, { status: q.status, found: (q.data?.items || []).some((p) => p.id === id) });
  }
  const dmt = await mt.get(`/admin/Petitions/Detail/${id}`);
  note('DETAIL_HTTP_mttq_tinh', dmt.status);
  // Góc nhìn admin trên UI chi tiết
  const actx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1366, height: 900 } });
  const ap = await actx.newPage();
  await ap.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
  await ap.locator('#LoginInput_UserNameOrEmailAddress').fill('admin');
  await ap.locator('input[name="LoginInput.Password"]').fill(ADMIN_PASS);
  await Promise.all([ap.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 20000 }).catch(() => {}), ap.locator('button[type=submit]').first().click()]);
  await ap.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded' });
  await ap.waitForTimeout(2000);
  note('DETAIL_admin_URL', ap.url().replace(BASE, '').replace(id, '{id}'));
  note('DETAIL_admin_FIELDS', await fieldsOnDetail(ap));
  note('DETAIL_admin_BUTTONS', await buttons(ap));
  await ap.screenshot({ path: path.join(OUT, '05-admin-detail.png'), fullPage: true });
  await actx.close();
} catch (e) {
  note('ERROR', String(e.message || e).slice(0, 400));
} finally {
  if (id) {
    if (!(await admin.login('admin', ADMIN_PASS)).ok) note('CLEANUP', 'admin login fail');
    const d = await admin.json('DELETE', `/api/app/petition/${id}`);
    const after = await admin.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: 'false', filter: RUN_ID, maxResultCount: '10', skipCount: '0' }));
    const afterDel = await admin.json('GET', '/api/app/petition?' + new URLSearchParams({ accessMode: 'All', includeDeleted: 'true', filter: RUN_ID, maxResultCount: '10', skipCount: '0' }));
    note('CLEANUP', { deleteStatus: d.status, conTrongDsThuong: (after.data?.items || []).some((p) => p.id === id), coTrongDaXoa: (afterDel.data?.items || []).some((p) => p.id === id) });
  }
  await browser.close();
}
