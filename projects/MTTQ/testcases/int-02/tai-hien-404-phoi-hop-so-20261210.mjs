/**
 * Tái hiện: Ban → MTTQ → HĐND → UBND → Sở Xây dựng (xử lý chính)
 * → giao phối hợp Sở Văn hoá → Sở Văn hoá Cập nhật tiến độ / Hoàn thành → bắt 404.
 *
 *   $env:MTTQ_ADMIN_PASS='...'
 *   $env:MTTQ_QA_PASS='...'
 *   node --use-system-ca tai-hien-404-phoi-hop-so-20261210.mjs
 *
 * Prefix dữ liệu: QA-AUTOTEST. Soft-delete + xoá user tạm khi xong.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE, extractToken, parseForm, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/hoso/${stamp.slice(0, 12)}-404-phoi-hop-so`);
fs.mkdirSync(OUT, { recursive: true });

const PASS_QA = process.env.MTTQ_QA_PASS;
const PASS_ADMIN = process.env.MTTQ_ADMIN_PASS;
if (!PASS_QA || !PASS_ADMIN) {
  console.error('Thiếu MTTQ_QA_PASS hoặc MTTQ_ADMIN_PASS');
  process.exit(1);
}

const USERS = {
  BAN: 'QA-AUTOTEST-ban-tinh',
  MTTQ: 'QA-AT-mttq-tinh',
  HDND: 'QA-AT-hdnd-tinh',
  UBND: 'QA-AT-ubnd-tinh',
  SO_XD: 'QA-AT-so-xaydung',
  SO_VH: 'QA-AT-so-vanhoa',
};
const UNIT = {
  BAN: /Ban dân chủ MTTQ tỉnh/i,
  MTTQ: /MTTQ Việt Nam tỉnh/i,
  HDND: /HĐND tỉnh/i,
  UBND: /UBND tỉnh/i,
  SO_XD: /^Sở Xây dựng$/i,
  SO_VH: /Sở Văn hoá/i,
};

const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const cut = (s, n = 400) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const S = {};
let admin;
const made = [];
const tempUsers = [];
const evidence = { base: BASE, at: new Date().toISOString(), steps: [] };

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  const msg = r.data?.error?.message || r.data?.error?.code || '';
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(msg, 200), text: cut(r.text, 200) };
}
async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, pv: d.positionVersion, step: d.currentStepCode, process: d.currentProcessCode,
    holder: d.assignedOrganizationUnitName || null, code: d.petitionId, deleted: d.isDeleted === true, raw: d,
  };
}
async function view(c, id) {
  const r = await api(c, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, ok: r.ok && Boolean(d.id), d,
    actions: (d.availableActions || []).map((a) => `${a.code}:${a.label || ''}`),
    assignments: (d.assignments || []).map((a) => ({
      id: a.id, name: a.organizationUnitName, primary: a.isPrimary, status: a.status,
      canStart: a.canStart, canUpdateProgress: a.canUpdateProgress, canComplete: a.canComplete, canReopen: a.canReopen,
    })),
  };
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
    const pick = (primaryHint && cand.find((x) => primaryHint.test(x.displayName)))
      || cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId)
      || cand[0];
    if (pv.data.requiresSelection || primaryHint) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
    actionCode: code, note: `${MARK} chuyen buoc 404-phoi`, expectedPositionVersion: s.pv, primaryOrganizationUnitId,
  });
}
async function tao(c) {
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
  set('Input.SenderEmail', `qa-autotest-404-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} tai hien 404 phoi hop so van hoa ${t}`);
  set('Input.Proposal', `${MARK} kien nghi 404 ${t}`);
  set('Input.SourceNote', `${MARK} tai-hien-404-phoi-hop-so-20261210`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const o = lv.options.find((x) => String(x.value).toUpperCase() === 'TINH');
    if (o) p['Input.HandlingLevel'] = o.value;
  }
  // Để trống đơn vị xử lý chính — hệ gán theo cấp
  if ('Input.PrimaryOrganizationUnitId' in p) p['Input.PrimaryOrganizationUnitId'] = '';
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) return { why: cut(body.replace(/<[^>]+>/g, ' '), 180) || `HTTP ${res.status}` };
  const s = await st(id);
  const rec = { id, code: s.code, at: new Date().toISOString() };
  made.push(rec);
  log(`tạo ${rec.code} — đang ở ${s.holder} / ${s.step}`);
  return rec;
}
async function dua(id, dich, primaryWhenUbnd) {
  for (let i = 0; i < 10; i++) {
    const s = await st(id);
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder || ''));
    const c = who ? S[who] : null;
    evidence.steps.push({ i, holder: s.holder, step: s.step, who: who || null });
    if (dich.test(s.holder || '')) return { ok: true, s };
    if (!c) return { ok: false, why: `không có phiên cho «${s.holder}»` };
    const v = await view(c, id);
    const f = forward(v.d.availableActions);
    if (!f) return { ok: false, why: `«${s.holder}» không có bước tiến; actions=${v.actions.join('|')}` };
    const hint = who === 'UBND' ? (primaryWhenUbnd || UNIT.SO_XD) : null;
    const r = await chuyen(c, id, f.code, hint);
    const s2 = await st(id);
    log(`  ${s.holder} → ${f.code} → ${s2.holder}/${s2.step} (HTTP ${r.status}${r.msg ? ' «' + r.msg + '»' : ''})`);
    if (s2.holder === s.holder && s2.step === s.step) return { ok: false, why: `chuyển ${f.code} không đổi (HTTP ${r.status} ${r.msg})` };
  }
  return { ok: false, why: 'quá 10 bước' };
}

async function ensureSoUser(userName, unitName) {
  const ous = (await api(admin, 'GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  const ou = ous.find((o) => o.displayName === unitName) || ous.find((o) => UNIT.SO_VH.test(o.displayName) && unitName.includes('Văn'));
  if (!ou) throw new Error(`Không tìm thấy OU «${unitName}»`);
  const found = (await api(admin, 'GET', `/api/identity/users?Filter=${encodeURIComponent(userName)}&MaxResultCount=20`)).data?.items?.find((u) => u.userName === userName);
  let id = found?.id;
  let created = false;
  if (!id) {
    const r = await api(admin, 'POST', '/api/identity/users', {
      userName, name: 'QA', surname: 'Autotest', email: `${userName.toLowerCase()}@example.com`,
      password: PASS_QA, isActive: true, lockoutEnabled: false,
      roleNames: ['SO_NGANH_UBND_TINH'],
      extraProperties: { MustChangePassword: false },
    });
    if (!r.data?.id) throw new Error(`Tạo ${userName} thất bại: HTTP ${r.status} ${r.msg}`);
    id = r.data.id;
    created = true;
    tempUsers.push({ id, userName, created: true });
  } else {
    tempUsers.push({ id, userName, created: false });
  }
  const cur = (await api(admin, 'GET', `/api/identity/users/${id}`)).data;
  await api(admin, 'PUT', `/api/identity/users/${id}`, {
    ...cur, password: undefined, roleNames: ['SO_NGANH_UBND_TINH'],
    organizationUnitIds: [ou.id],
    extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
  });
  await api(admin, 'PUT', `/api/identity/users/${id}/change-password`, { newPassword: PASS_QA });
  const c = new Client(userName);
  const lg = await c.login(userName, PASS_QA);
  if (!lg.ok) throw new Error(`Đăng nhập ${userName} thất bại: ${lg.reason || ''}`);
  log(`user ${userName} → ${ou.displayName} (created=${created}, login ok)`);
  return { client: c, ou, id, created };
}

async function shotUi(userName, password, petitionId, code, tag) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const net = [];
  page.on('response', async (res) => {
    const u = res.url();
    if (!/\/admin\/|\/api\/app\/petition/i.test(u)) return;
    let body = '';
    try { body = cut(await res.text(), 220); } catch { /* */ }
    net.push({ status: res.status(), url: u.replace(BASE, ''), method: res.request().method(), body });
  });

  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"], #LoginInput_UserNameOrEmailAddress', userName);
  await page.fill('input[name="LoginInput.Password"], #LoginInput_Password', password);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type=submit], button:has-text("Đăng nhập")'),
  ]);
  await page.waitForTimeout(800);
  const afterLogin = page.url();
  await page.screenshot({ path: path.join(OUT, `${tag}-00-sau-login.png`), fullPage: true });

  const urlsTry = [
    `${BASE}/admin/Petitions/Detail/${petitionId}`,
    `${BASE}/admin/Petitions/Workspace/${petitionId}`,
  ];
  let landed = null;
  for (const u of urlsTry) {
    const res = await page.goto(u, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    const text = await page.locator('body').innerText().catch(() => '');
    const hasPetition = new RegExp(code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(text)
      || /Chi tiết hồ sơ|Cập nhật tiến độ|Tiếp nhận|Giao đơn vị phối hợp/i.test(text);
    const is404 = /Đường dẫn không tồn tại hoặc đã bị di chuyển/i.test(text)
      || (/^\s*404\s*$/m.test(text) && !hasPetition);
    landed = { tried: u.replace(BASE, ''), finalUrl: page.url().replace(BASE, ''), http: res?.status(), is404, hasPetition, title: cut(text, 180) };
    await page.screenshot({ path: path.join(OUT, `${tag}-01-mo-ho-so.png`), fullPage: true });
    if (!is404 && hasPetition) break;
  }

  const buttons = await page.evaluate(() => {
    const els = [...document.querySelectorAll('button, a.btn, input[type=button], input[type=submit], a[href]')];
    return els
      .filter((e) => e.offsetParent !== null)
      .map((e) => (e.innerText || e.value || e.getAttribute('title') || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 80);
  });
  const actionish = buttons.filter((b) => /tiếp nhận|tiến độ|hoàn thành|phối hợp|cập nhật|giao|lưu|xử lý/i.test(b));
  log(`UI ${tag} (${userName}) login→${afterLogin.replace(BASE, '')}; mở HS ${JSON.stringify(landed)}; nút liên quan: ${actionish.join(' | ') || '(không)'}`);

  let updateResult = { clicked: false };
  let completeResult = { clicked: false };

  // Đóng overlay/modal che nút (Lịch sử xử lý chi tiết tự mở)
  async function closeModals() {
    for (let i = 0; i < 3; i++) {
      const open = page.locator('.modal.show');
      if (!(await open.count())) break;
      await page.keyboard.press('Escape').catch(() => {});
      const closeBtn = open.locator('button.btn-close, button:has-text("Đóng"), button:has-text("Hủy")').first();
      if (await closeBtn.isVisible().catch(() => false)) await closeBtn.click({ force: true }).catch(() => {});
      await page.waitForTimeout(400);
    }
    await page.evaluate(() => {
      document.querySelectorAll('.modal.show').forEach((m) => m.classList.remove('show'));
      document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
      document.body.classList.remove('modal-open');
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('padding-right');
    }).catch(() => {});
  }
  await closeModals();
  await page.screenshot({ path: path.join(OUT, `${tag}-01b-sau-dong-modal.png`), fullPage: true });

  // Sở Xây dựng: chỉ chụp thao tác. Sở Văn hoá: bấm tiếp nhận → cập nhật → hoàn thành.
  const interact = tag === 'so-vh';
  if (!landed?.is404 && interact) {
    try {
      page.setDefaultTimeout(12000);
      const btnStart = page.getByRole('button', { name: /Tiếp nhận/i }).first();
      if (await btnStart.isVisible().catch(() => false)) {
        await btnStart.click({ force: true });
        await page.waitForTimeout(1500);
        await closeModals();
        await page.screenshot({ path: path.join(OUT, `${tag}-02-sau-tiep-nhan.png`), fullPage: true });
      }

      const btnProg = page.locator('button.cv-step-updates__action, button').filter({ hasText: /Cập nhật tiến độ/i }).first();
      if (await btnProg.isVisible().catch(() => false)) {
        await btnProg.click({ force: true });
        await page.waitForTimeout(1000);
        let modal = page.locator('.modal.show').filter({ hasText: /Cập nhật tiến độ/i }).last();
        if (!(await modal.count())) modal = page.locator('.modal.show').last();
        // Chọn 50% nếu có nút
        const pctBtn = modal.locator('button, .btn').filter({ hasText: /^50%?$/ }).first();
        if (await pctBtn.isVisible().catch(() => false)) await pctBtn.click({ force: true });
        const ta = modal.locator('textarea').last();
        if (await ta.count()) await ta.fill(`${MARK} cap nhat tien do ${tag} ${Date.now()}`);
        await page.screenshot({ path: path.join(OUT, `${tag}-03-modal-mo.png`), fullPage: true });

        // Lưu (chỉ cập nhật tiến độ)
        const beforeSave = net.length;
        const save = modal.locator('button').filter({ hasText: /^Lưu$/i }).first();
        if (await save.isVisible().catch(() => false)) {
          await Promise.all([
            page.waitForResponse((r) => /Petitions\/Detail|petition-assignment/i.test(r.url()), { timeout: 15000 }).catch(() => null),
            save.click({ force: true }),
          ]);
          await page.waitForTimeout(2000);
        }
        updateResult = { clicked: true, action: 'Lưu', related: net.slice(beforeSave) };
        await page.screenshot({ path: path.join(OUT, `${tag}-03-sau-luu.png`), fullPage: true });
        log(`UI ${tag} Lưu tiến độ: ${updateResult.related.map((r) => `${r.method} ${r.status} ${r.url}`).join(' ; ') || '(không bắt response)'}`);
        await closeModals();

        // Mở lại modal → Hoàn thành
        if (await btnProg.isVisible().catch(() => false)) {
          await btnProg.click({ force: true });
          await page.waitForTimeout(1000);
          modal = page.locator('.modal.show').filter({ hasText: /Cập nhật tiến độ/i }).last();
          if (!(await modal.count())) modal = page.locator('.modal.show').last();
          const ta2 = modal.locator('textarea').last();
          if (await ta2.count()) await ta2.fill(`${MARK} hoan thanh ${tag} ${Date.now()}`);
          const beforeDone = net.length;
          const done = modal.locator('button').filter({ hasText: /^Hoàn thành$/i }).first();
          if (await done.isVisible().catch(() => false)) {
            await Promise.all([
              page.waitForResponse((r) => /Petitions\/Detail|petition-assignment/i.test(r.url()), { timeout: 15000 }).catch(() => null),
              done.click({ force: true }),
            ]);
            await page.waitForTimeout(800);
            const confirm = page.locator('.modal.show, .swal2-popup').getByRole('button', { name: /Đồng ý|Xác nhận|Hoàn thành|OK/i }).last();
            if (await confirm.isVisible().catch(() => false)) await confirm.click({ force: true });
            await page.waitForTimeout(2500);
            completeResult = { clicked: true, action: 'Hoàn thành', related: net.slice(beforeDone) };
            await page.screenshot({ path: path.join(OUT, `${tag}-04-sau-hoan-thanh.png`), fullPage: true });
            log(`UI ${tag} Hoàn thành: ${completeResult.related.map((r) => `${r.method} ${r.status} ${r.url}`).join(' ; ') || '(không bắt response)'}`);
          } else {
            log(`UI ${tag}: không thấy nút Hoàn thành trong modal`);
            await page.screenshot({ path: path.join(OUT, `${tag}-04-khong-thay-hoan-thanh.png`), fullPage: true });
          }
        }
      }
    } catch (e) {
      log(`UI ${tag} thao tác lỗi: ${e.message}`);
      await page.screenshot({ path: path.join(OUT, `${tag}-ERR.png`), fullPage: true }).catch(() => {});
    }
  }

  const toast = cut(await page.locator('.toast, .alert, .swal2-html-container, .modal.show, h1, .display-1').allTextContents().then((a) => a.join(' | ')).catch(() => ''), 400);
  const pack = {
    userName, afterLogin: afterLogin.replace(BASE, ''), landed, buttons, actionish, toast,
    updateResult, completeResult,
    net404: net.filter((n) => n.status === 404),
    net: net.filter((n) => n.status >= 400 || /assignment|Petitions\//i.test(n.url)).slice(-40),
    code,
  };
  await browser.close();
  return pack;
}

async function probeCompleteApis(c, aid, pv) {
  const tries = [
    ['POST', `/api/app/petition-assignment/complete/${aid}`, { expectedPositionVersion: pv }],
    ['POST', `/api/app/petition-assignment/complete/${aid}`, { resultContent: `${MARK} complete`, expectedPositionVersion: pv }],
    ['PUT', `/api/app/petition-assignment/complete/${aid}`, { expectedPositionVersion: pv }],
    ['POST', `/api/app/petition-assignment/${aid}/complete`, { expectedPositionVersion: pv }],
  ];
  const out = [];
  for (const [method, url, body] of tries) {
    const r = await api(c, method, url, body);
    out.push({ method, url, status: r.status, msg: r.msg, ok: r.ok });
    if (r.ok) break;
  }
  return out;
}

try {
  admin = new Client('admin');
  if (!(await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', PASS_ADMIN)).ok) throw new Error('login admin fail');

  for (const [k, u] of Object.entries(USERS)) {
    if (k === 'SO_XD' || k === 'SO_VH') continue;
    const c = new Client(u);
    const lg = await c.login(u, PASS_QA);
    if (!lg.ok) throw new Error(`login ${u} fail`);
    S[k] = c;
    log(`login ${u} ok`);
  }

  const soXd = await ensureSoUser(USERS.SO_XD, 'Sở Xây dựng');
  S.SO_XD = soXd.client;
  const soVhName = (await api(admin, 'GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items
    ?.find((o) => /Sở Văn hoá/i.test(o.displayName))?.displayName || 'Sở Văn hoá, Thể thao và Du lịch';
  const soVh = await ensureSoUser(USERS.SO_VH, soVhName);
  S.SO_VH = soVh.client;
  evidence.units = { soXd: soXd.ou.displayName, soVh: soVh.ou.displayName };

  // 1) Tạo hồ sơ bằng Ban
  const rec = await tao(S.BAN);
  if (!rec.id) throw new Error(`Không tạo hồ sơ: ${rec.why}`);
  evidence.petition = rec;

  // 2) Đẩy tới Sở Xây dựng
  const push = await dua(rec.id, UNIT.SO_XD, UNIT.SO_XD);
  if (!push.ok) throw new Error(`Không đẩy tới Sở Xây dựng: ${push.why}`);
  log(`đã tới Sở Xây dựng: ${push.s.holder} / ${push.s.step}`);

  // 3) Sở Xây dựng tiếp nhận (nếu cần) rồi giao phối hợp Sở Văn hoá
  let s = await st(rec.id);
  let vXd = await view(S.SO_XD, rec.id);
  const primaryAsg = (vXd.d.assignments || []).find((a) => a.isPrimary && UNIT.SO_XD.test(a.organizationUnitName || ''));
  if (primaryAsg?.canStart) {
    const rs = await api(S.SO_XD, 'POST', `/api/app/petition-assignment/start/${primaryAsg.id}`, { expectedPositionVersion: s.pv });
    log(`Sở XD tiếp nhận HTTP ${rs.status} ${rs.msg || ''}`);
    s = await st(rec.id);
    vXd = await view(S.SO_XD, rec.id);
  }
  const ouVh = (vXd.d.coordinatorCandidateUnits || []).find((x) => /Sở Văn hoá/i.test(x.displayName));
  if (!ouVh) throw new Error('Không có Sở Văn hoá trong coordinatorCandidateUnits');
  const g = await api(S.SO_XD, 'POST', `/api/app/petition-assignment/coordinators/${rec.id}`, {
    items: [{
      organizationUnitId: ouVh.organizationUnitId,
      dueAt: new Date(Date.now() + 3 * 864e5).toISOString(),
      workContent: `${MARK} phoi hop so van hoa — tai hien 404`,
    }],
    expectedPositionVersion: s.pv,
  });
  s = await st(rec.id);
  const phoi = (s.raw.assignments || []).find((a) => /Sở Văn hoá/i.test(a.organizationUnitName || '') && !a.isPrimary);
  evidence.giaoPhoiHop = { http: g.status, msg: g.msg, aid: phoi?.id, ou: ouVh.displayName };
  if (!g.ok || !phoi) throw new Error(`Giao phối hợp thất bại HTTP ${g.status} ${g.msg}`);
  log(`giao phối hợp OK → ${ouVh.displayName} aid=${phoi.id}`);

  // 4) API đọc trước — chưa start/complete (để UI còn nút)
  const v0 = await view(S.SO_VH, rec.id);
  evidence.soVhViewBefore = { http: v0.http, actions: v0.actions, assignments: v0.assignments };
  const vXdUi = await view(S.SO_XD, rec.id);
  evidence.soXdView = { http: vXdUi.http, actions: vXdUi.actions, assignments: vXdUi.assignments };

  // 5) UI Sở Xây dựng (đối chứng — xử lý chính) rồi Sở Văn hoá (phối hợp)
  const uiXd = await shotUi(USERS.SO_XD, PASS_QA, rec.id, rec.code, 'so-xd');
  evidence.uiXd = uiXd;
  const uiVh = await shotUi(USERS.SO_VH, PASS_QA, rec.id, rec.code, 'so-vh');
  evidence.uiVh = uiVh;
  evidence.uiButtons = uiVh.actionish || uiVh.buttons;
  evidence.updateResult = uiVh.updateResult;
  evidence.completeResult = uiVh.completeResult;

  // 6) API Sở Văn hoá (nếu UI chưa start) — đo progress/complete
  s = await st(rec.id);
  let rs = { status: '-', msg: 'skip' };
  let rp = { status: '-', msg: 'skip' };
  let completeProbe = [];
  const phoiNow = (s.raw.assignments || []).find((a) => a.id === phoi.id) || phoi;
  if (phoiNow.status === 'TODO' || phoiNow.canStart) {
    rs = await api(S.SO_VH, 'POST', `/api/app/petition-assignment/start/${phoi.id}`, { expectedPositionVersion: s.pv });
    s = await st(rec.id);
  }
  if (!uiVh.updateResult?.clicked) {
    const nd = `${MARK} tien do so van hoa ${Date.now()}`;
    rp = await api(S.SO_VH, 'PUT', `/api/app/petition-assignment/progress/${phoi.id}`, {
      resultContent: nd, progressPercent: 50, resultIsPublic: false, expectedPositionVersion: s.pv,
    });
    s = await st(rec.id);
  }
  if (!uiVh.completeResult?.clicked) {
    completeProbe = await probeCompleteApis(S.SO_VH, phoi.id, s.pv);
  }
  evidence.api = { start: { status: rs.status, msg: rs.msg }, progress: { status: rp.status, msg: rp.msg }, completeProbe };
  log(`API VH: start ${rs.status}, progress ${rp.status}, completeProbe ${JSON.stringify(completeProbe)}`);

  const has404 = [
    ...(uiVh.net404 || []),
    ...(uiXd.net404 || []),
    ...(uiVh.landed?.is404 ? [{ status: 404, url: uiVh.landed.finalUrl, method: 'GET', note: 'trang chi tiết' }] : []),
    ...completeProbe.filter((x) => x.status === 404),
  ].filter((x) => x.status === 404);
  evidence.has404 = has404;
  evidence.verdict = has404.length
    ? `REPRODUCED — có 404 (${has404.map((x) => `${x.method || 'GET'} ${x.url}${x.note ? ' (' + x.note + ')' : ''}`).join('; ')})`
    : `CHƯA BẮT ĐƯỢC 404 — UI VH landed=${JSON.stringify(uiVh.landed)}; progress HTTP ${rp.status}; complete=${completeProbe.map((x) => x.status).join(',') || 'ui'}`;

  log(evidence.verdict);
} catch (e) {
  evidence.error = e.message;
  log(`DỪNG: ${e.message}`);
} finally {
  const don = [];
  for (const rec of made) {
    const s = await st(rec.id).catch(() => ({ deleted: false }));
    if (!s.deleted) await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} cleanup 404-phoi` });
    const sau = await st(rec.id).catch(() => ({ deleted: false }));
    don.push({ code: rec.code, deleted: sau.deleted === true });
  }
  // Chỉ xoá user tạm tạo mới trong lượt này
  const donUser = [];
  for (const u of tempUsers.filter((x) => x.created)) {
    const d = await api(admin, 'DELETE', `/api/identity/users/${u.id}`);
    const g = await api(admin, 'GET', `/api/identity/users/${u.id}`);
    donUser.push({ u: u.userName, deleted: !g.ok, http: d.status });
  }
  evidence.cleanup = { don, donUser };
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(evidence, null, 2));
  const md = [
    `# Tái hiện 404 — phối hợp Sở Văn hoá cập nhật/hoàn thành tiến độ`,
    ``,
    `- **URL:** ${BASE}`,
    `- **Thời điểm:** ${evidence.at}`,
    `- **Hồ sơ:** ${evidence.petition?.code || '(chưa tạo)'}`,
    `- **Luồng:** Ban → MTTQ → HĐND → UBND → Sở Xây dựng → phối hợp Sở Văn hoá`,
    `- **Verdict:** ${evidence.verdict || evidence.error || '—'}`,
    ``,
    `## Thao tác nhìn thấy (Sở Văn hoá)`,
    ...(evidence.uiButtons || []).map((b) => `- ${b}`),
    ``,
    `## API`,
    '```json',
    JSON.stringify(evidence.api || {}, null, 2),
    '```',
    ``,
    `## Cleanup`,
    '```json',
    JSON.stringify(evidence.cleanup || {}, null, 2),
    '```',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
  log(`báo cáo: ${path.relative(process.cwd(), OUT)}`);
  if ((evidence.cleanup?.don || []).some((x) => !x.deleted)) log('CLEANUP_FAILED hồ sơ');
}
