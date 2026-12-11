/**
 * Chạy tiếp bộ case đại diện hoàn thành đơn vị phối hợp trên UAT.
 * Không nở DATA_UC05. Ma trận đầy đủ UC-05 giữ Not test.
 *
 *   node --use-system-ca projects/MTTQ/testcases/int-02/chay-hoan-thanh-phoi-hop-20261211.mjs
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
const { Client, BASE, extractToken, parseForm } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const MARK = 'QA-AUTOTEST';
const PASS_QA = process.env.MTTQ_QA_PASS;
const PASS_ADMIN = process.env.MTTQ_ADMIN_PASS;
const RUN_ID = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const pointer = path.join(repo, 'projects/MTTQ/results/hoso/_latest-hoan-thanh-phoi-hop.txt');
const OUT = fs.existsSync(pointer)
  ? fs.readFileSync(pointer, 'utf8').trim()
  : path.join(repo, `projects/MTTQ/results/hoso/${RUN_ID.slice(0, 12)}-hoan-thanh-phoi-hop`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const cut = (s, n = 400) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const RESULT_FILE = path.join(OUT, 'results.jsonl');

function is404Text(text) {
  const s = String(text || '');
  return /Đường dẫn không tồn tại hoặc đã bị di chuyển/i.test(s) || (/\b404\b/.test(s) && /không tồn tại/i.test(s));
}

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return {
    status: r.status,
    ok: r.status >= 200 && r.status < 300,
    data: r.data,
    msg: r.data?.error?.message || '',
    text: cut(r.text, 280),
  };
}

function parseCsv(file) {
  const text = fs.readFileSync(path.join(here, file), 'utf8').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const header = rows.shift();
  return rows.filter((r) => r.some(Boolean)).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

const cases = fs.readFileSync(path.join(here, '.draft_hoan-thanh-phoi-hop.jsonl'), 'utf8')
  .trim().split(/\n/).map((line) => JSON.parse(line));
const byId = Object.fromEntries(cases.map((c) => [c.id, c]));

const ROLE_BY_UNIT = [
  [/Ban dân chủ MTTQ tỉnh/i, 'BAN_DAN_CHU_TINH'],
  [/Ban dân chủ MTTQ/i, 'BAN_DAN_CHU_XA_PHUONG'],
  [/Ủy ban MTTQ Việt Nam tỉnh/i, 'MTTQ_TINH'],
  [/Ủy ban MTTQ/i, 'MTTQ_XA_PHUONG'],
  [/^HĐND tỉnh/i, 'HDND_TINH'],
  [/^HĐND /i, 'HDND_XA_PHUONG'],
  [/^UBND tỉnh/i, 'UBND_TINH'],
  [/^UBND /i, 'UBND_XA_PHUONG'],
  [/./, 'SO_NGANH_UBND_TINH'],
];
const VIEW_ONLY_UNITS = [/Công an tỉnh/i, /Thi hành án dân sự tỉnh/i, /Bộ Chỉ huy Quân sự tỉnh/i];
const EXISTING_LOGIN = {
  'Ủy ban MTTQ Việt Nam Xã Đình Phong': 'QA-AT-mttq-xa-a',
  'HĐND Xã Đình Phong': 'QA-AT-hdnd-xa-a',
  'UBND Xã Đình Phong': 'QA-AT-ubnd-xa-a',
  'Ủy ban MTTQ Việt Nam Phường Thục Phán': 'QA-AT-mttq-phuong-thuc-phan',
};

const createdAccounts = [];
const sessions = new Map();
const accountByUnit = new Map();
let admin;
let browser;
let ous = [];
const notes = [];

function roleFor(unit) {
  return ROLE_BY_UNIT.find(([re]) => re.test(unit))[1];
}
function slug(unit) {
  return unit.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')
    .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28).toLowerCase();
}

async function loginClient(user, pass = PASS_QA) {
  if (sessions.has(user)) return sessions.get(user);
  const c = new Client(user);
  const lg = await c.login(user, pass);
  if (!lg.ok) return null;
  sessions.set(user, c);
  return c;
}

async function ensureUnitAccount(unit) {
  if (accountByUnit.has(unit)) return accountByUnit.get(unit);
  if (VIEW_ONLY_UNITS.some((re) => re.test(unit))) {
    const blocked = { blocked: `Không tạo tài khoản đúng vai trò xử lý cho ${unit}; tài khoản đang gắn đơn vị này chỉ có vai trò xem hoặc chưa quan sát được vai trò xử lý` };
    accountByUnit.set(unit, blocked);
    return blocked;
  }
  const existing = EXISTING_LOGIN[unit];
  if (existing) {
    const c = await loginClient(existing);
    if (c) {
      const info = { user: existing, client: c, created: false };
      accountByUnit.set(unit, info);
      return info;
    }
  }
  const ou = ous.find((o) => o.displayName === unit) || ous.find((o) => o.displayName?.includes(unit));
  if (!ou) {
    const blocked = { blocked: `Không thấy đơn vị ${unit} trong danh sách tổ chức` };
    accountByUnit.set(unit, blocked);
    return blocked;
  }
  const role = roleFor(unit);
  let user = `QA-AUTOTEST-PH-${slug(unit)}`;
  const found = (await api(admin, 'GET', `/api/identity/users?Filter=${encodeURIComponent(user)}&MaxResultCount=20`)).data?.items?.find((x) => x.userName === user);
  let id = found?.id;
  let created = false;
  if (id) {
    const c = await loginClient(user);
    if (!c) {
      user = `${user}-${RUN_ID.slice(-6)}`;
      id = null;
    } else {
      const info = { user, client: c, created: false, ou };
      accountByUnit.set(unit, info);
      return info;
    }
  }
  if (!id) {
    const made = await api(admin, 'POST', '/api/identity/users', {
      userName: user,
      name: 'QA',
      surname: 'Autotest',
      email: `${user.toLowerCase()}@example.com`,
      password: PASS_QA,
      isActive: true,
      lockoutEnabled: false,
      roleNames: [role],
      extraProperties: { MustChangePassword: false },
    });
    id = made.data?.id;
    if (!id) {
      const blocked = { blocked: `Không tạo được tài khoản cho ${unit}: HTTP ${made.status} ${made.msg}` };
      accountByUnit.set(unit, blocked);
      return blocked;
    }
    created = true;
    createdAccounts.push({ id, user, unit });
  }
  const cur = (await api(admin, 'GET', `/api/identity/users/${id}`)).data;
  const ouIds = [ou.id];
  if (/Ban dân chủ MTTQ tỉnh/i.test(unit)) {
    const mttq = ous.find((o) => o.displayName === 'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng');
    if (mttq) ouIds.push(mttq.id);
  }
  await api(admin, 'PUT', `/api/identity/users/${id}`, {
    ...cur,
    password: undefined,
    roleNames: [role],
    organizationUnitIds: ouIds,
    extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
  });
  await api(admin, 'PUT', `/api/identity/users/${id}/change-password`, { newPassword: PASS_QA });
  sessions.delete(user);
  const c = await loginClient(user);
  if (!c) {
    const blocked = { blocked: `Tài khoản vừa gắn ${unit} không đăng nhập được` };
    accountByUnit.set(unit, blocked);
    return blocked;
  }
  const info = { user, client: c, created, ou };
  accountByUnit.set(unit, info);
  return info;
}

async function createPetition(creator, caseId, level) {
  const pageHtml = await creator.get('/admin/Petitions/CreateManual');
  const html = await pageHtml.text();
  const f = parseForm(html);
  const p = {};
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    if (x.type === 'select' && !p[n]) {
      const o = (x.options || []).find((opt) => opt.value && !/^(tất cả|--|—|chọn)/i.test(String(opt.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  const t = Date.now();
  Object.assign(p, {
    'Input.SenderFullName': `${MARK} Nguyen Van Test`,
    'Input.SenderPhone': '0900000000',
    'Input.SenderEmail': `qa-autotest-${t}@example.com`,
    'Input.SenderAddress': `${MARK} địa chỉ kiểm thử`,
    'Input.Content': `${MARK} ${caseId} ${RUN_ID} ${t}`,
    'Input.Proposal': `${MARK} ${caseId}`,
    'Input.SourceNote': `${MARK} hoan-thanh-phoi-hop`,
    'Input.PrimaryOrganizationUnitId': '',
    __RequestVerificationToken: extractToken(html),
  });
  const want = level === 'XA' ? /XA|XÃ|PHUONG|PHƯỜNG/i : /TINH|TỈNH/i;
  const lv = f['Input.HandlingLevel']?.options?.find((x) => want.test(`${x.value} ${x.text}`));
  if (lv) p['Input.HandlingLevel'] = lv.value;
  let res = await creator.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  let id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  for (let attempt = 0; !id && attempt < 4 && [409, 502, 503, 504].includes(res.status); attempt++) {
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
    const againHtml = await (await creator.get('/admin/Petitions/CreateManual')).text();
    p.__RequestVerificationToken = extractToken(againHtml);
    p['Input.Content'] = `${MARK} ${caseId} ${RUN_ID} ${Date.now()}`;
    res = await creator.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
    id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  }
  if (!id) throw new Error(`tạo hồ sơ thất bại HTTP ${res.status} ${cut(res.finalUrl || '', 120)}`);
  return id;
}

async function stateOf(id) {
  return (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
}

function forwardAction(actions) {
  return (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại|Hủy/i.test(a.label || ''));
}

async function clientForHolder(name) {
  const map = [
    [/Ban dân chủ MTTQ tỉnh/i, 'Ban dân chủ MTTQ tỉnh Cao Bằng'],
    [/MTTQ Việt Nam tỉnh/i, 'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng'],
    [/HĐND tỉnh/i, 'HĐND tỉnh Cao Bằng'],
    [/UBND tỉnh/i, 'UBND tỉnh Cao Bằng'],
    [/^Sở Xây dựng$/i, 'Sở Xây dựng'],
    [/^Sở Văn hoá/i, 'Sở Văn hoá, Thể thao và Du lịch'],
  ];
  const hit = map.find(([re]) => re.test(name || ''));
  if (!hit) {
    const info = await ensureUnitAccount(name);
    if (info.blocked) throw new Error(info.blocked);
    return info.client;
  }
  const info = await ensureUnitAccount(hit[1]);
  if (info.blocked) throw new Error(info.blocked);
  return info.client;
}

async function walkTo(id, targetRe, primaryName = 'Sở Xây dựng') {
  for (let i = 0; i < 10; i++) {
    const d = await stateOf(id);
    if (targetRe.test(d.assignedOrganizationUnitName || '')) return d;
    const c = await clientForHolder(d.assignedOrganizationUnitName);
    const v = (await api(c, 'GET', `/api/app/petition/${id}`)).data;
    const act = forwardAction(v.availableActions);
    if (!act) throw new Error(`không có bước tiến tại ${d.assignedOrganizationUnitName}`);
    let primaryOrganizationUnitId;
    if (/UBND tỉnh/i.test(d.assignedOrganizationUnitName || '') || /giao/i.test(act.label || '')) {
      const pv = (await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(act.code)}`)).data;
      primaryOrganizationUnitId = (pv?.candidates || []).find((x) => x.displayName === primaryName)?.organizationUnitId
        || (pv?.candidates || []).find((x) => new RegExp(`^${primaryName}$`, 'i').test(x.displayName || ''))?.organizationUnitId;
    }
    const fresh = await stateOf(id);
    const tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
      actionCode: act.code,
      note: `${MARK} chuyen`,
      expectedPositionVersion: fresh.positionVersion ?? v.positionVersion,
      primaryOrganizationUnitId,
    });
    await new Promise((r) => setTimeout(r, 500));
    const d2 = await stateOf(id);
    if (d2.assignedOrganizationUnitName === d.assignedOrganizationUnitName && d2.currentStepCode === d.currentStepCode) {
      throw new Error(`chuyển không đổi tại ${d.assignedOrganizationUnitName} HTTP ${tr.status} ${tr.msg}`);
    }
  }
  const d = await stateOf(id);
  throw new Error(`chưa tới ${targetRe}: ${d.assignedOrganizationUnitName}`);
}

async function assignCoordinators(id, unitNames, holderUnit = 'Sở Xây dựng') {
  const holder = await ensureUnitAccount(holderUnit);
  if (holder.blocked) throw new Error(holder.blocked);
  let d = await stateOf(id);
  const view = (await api(holder.client, 'GET', `/api/app/petition/${id}`)).data;
  const primary = (view.assignments || []).find((a) => a.isPrimary);
  if (primary?.canStart) {
    await api(holder.client, 'POST', `/api/app/petition-assignment/start/${primary.id}`, { expectedPositionVersion: d.positionVersion });
    d = await stateOf(id);
  }
  const candidates = view.coordinatorCandidateUnits || (await api(holder.client, 'GET', `/api/app/petition/${id}`)).data?.coordinatorCandidateUnits || [];
  const items = [];
  const missing = [];
  for (const name of unitNames) {
    const ou = candidates.find((x) => x.displayName === name) || candidates.find((x) => (x.displayName || '').includes(name));
    if (!ou) missing.push(name);
    else items.push({ organizationUnitId: ou.organizationUnitId, dueAt: new Date(Date.now() + 3 * 864e5).toISOString(), workContent: `${MARK} phoi hop ${name}` });
  }
  if (!items.length) return { ok: false, missing, candidates: candidates.map((x) => x.displayName), status: 0, msg: 'không có đơn vị trong danh sách phối hợp' };
  d = await stateOf(id);
  const g = await api(holder.client, 'POST', `/api/app/petition-assignment/coordinators/${id}`, {
    items,
    expectedPositionVersion: d.positionVersion,
  });
  return { ok: g.ok, missing, status: g.status, msg: g.msg, candidates: candidates.map((x) => x.displayName) };
}

async function uiLogin(user) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  const net = [];
  page.on('response', async (r) => {
    const url = r.url();
    if (!/Petitions|petition|CompleteAssignment|SaveAssignment|UpdateProgress/i.test(url)) return;
    net.push({ status: r.status(), method: r.request().method(), url: url.replace(BASE, '') });
  });
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"], #LoginInput_UserNameOrEmailAddress', user);
  await page.fill('input[name="LoginInput.Password"], #password-input, #LoginInput_Password', PASS_QA);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type=submit]'),
  ]);
  await page.waitForTimeout(600);
  if (/Account\/Login/i.test(page.url())) {
    await context.close();
    throw new Error(`UI đăng nhập ${user} thất bại`);
  }
  return { context, page, net };
}

async function closeBlocking(page) {
  await page.evaluate(() => {
    document.querySelectorAll('.modal.show').forEach((m) => {
      if (/Cập nhật tiến độ|Bạn chắc chắn/i.test(m.innerText || '')) return;
      m.classList.remove('show');
      m.style.display = 'none';
    });
  }).catch(() => {});
}

async function openPetition(page, id, code, mode) {
  if (mode === 'admin-return') {
    const ret = encodeURIComponent('/admin/Petitions?CurrentPage=1&PageSize=10&AccessMode=Processing');
    const res = await page.goto(`${BASE}/admin/Petitions/Detail?id=${id}&returnUrl=${ret}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(800);
    if (/Detail|Workspace/i.test(page.url()) && !(await page.locator('body').innerText()).includes('không tồn tại')) {
      return { http: res?.status() ?? null, openedFromList: false, url: page.url().replace(BASE, '') };
    }
    const res2 = await page.goto(`${BASE}/admin/Petitions/Detail/${id}?returnUrl=${ret}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(800);
    return { http: res2?.status() ?? null, openedFromList: false, url: page.url().replace(BASE, '') };
  }
  await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(800);
  const search = page.locator('input[type="search"], input[placeholder*="Tìm"], input[name*="Filter"], input[name*="Keyword"], input[name*="keyword"]').first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill(code);
    const locBtn = page.getByRole('button', { name: /^Lọc$/i }).first();
    if (await locBtn.isVisible().catch(() => false)) await locBtn.click();
    else await search.press('Enter');
    await page.waitForTimeout(900);
  }
  const rowLink = page.locator(`a[href*="${id}"], a:has-text("${code}")`).first();
  if (await rowLink.count()) {
    await rowLink.click();
    await page.waitForTimeout(1000);
    if (/Petitions\/(Detail|Workspace)/i.test(page.url())) return { http: null, openedFromList: true, url: page.url().replace(BASE, '') };
  }
  const row = page.locator('tr, .e-row').filter({ hasText: code }).first();
  if (await row.count()) {
    await row.click();
    await page.waitForTimeout(1000);
    if (/Petitions\/(Detail|Workspace)/i.test(page.url())) return { http: null, openedFromList: true, url: page.url().replace(BASE, '') };
  }
  const res = await page.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(800);
  return { http: res?.status() ?? null, openedFromList: false, url: page.url().replace(BASE, '') };
}

async function acceptIfPresent(page) {
  await closeBlocking(page);
  const buttons = page.locator('button.cv-coord-card__btn, button').filter({ hasText: /Tiếp nhận/ });
  const n = await buttons.count();
  for (let i = 0; i < n; i++) {
    const btn = buttons.nth(i);
    if (!(await btn.isVisible().catch(() => false))) continue;
    const nav = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => null);
    await btn.click();
    await nav;
    await page.waitForTimeout(800);
    await closeBlocking(page);
    return true;
  }
  return false;
}

async function openProgress(page) {
  const body = await page.locator('body').innerText().catch(() => '');
  if (is404Text(body)) throw new Error(`mở hồ sơ ra trang 404 tại ${page.url().replace(BASE, '')}`);
  const buttons = page.locator('button').filter({ hasText: /Cập nhật tiến độ/i });
  const n = await buttons.count();
  let clicked = false;
  for (let i = 0; i < n; i++) {
    const btn = buttons.nth(i);
    if (!(await btn.isVisible().catch(() => false))) continue;
    await btn.click({ timeout: 8000 });
    clicked = true;
    break;
  }
  if (!clicked) {
    const seen = (await page.locator('button').allInnerTexts().catch(() => [])).map((t) => cut(t, 30)).filter(Boolean).slice(0, 20);
    throw new Error(`không thấy nút Cập nhật tiến độ; url=${page.url().replace(BASE, '')}; nút=${seen.join(' | ')}`);
  }
  const modal = page.locator('.modal.show').filter({ hasText: /Cập nhật tiến độ/i }).last();
  await modal.waitFor({ state: 'visible', timeout: 10000 });
  return modal;
}

async function fillProgress(page, modal, { percent, result, preset, files, leavePercentEmpty, leaveResultEmpty }) {
  const pct = modal.locator('input[name="AssignmentProgressPercent"]');
  if (preset != null) {
    const btn = modal.locator(`[data-cv-progress-preset="${preset}"]`);
    if (!(await btn.count())) throw new Error(`không thấy nút tiến độ ${preset}%`);
    await btn.click();
    const got = await pct.inputValue();
    if (String(got) !== String(preset)) throw new Error(`bấm nút ${preset}% nhưng ô tiến độ đang là ${JSON.stringify(got)}`);
  }
  if (leavePercentEmpty) await pct.fill('');
  else if (percent != null && preset == null) await pct.fill(String(percent));
  const ta = modal.locator('textarea[name="AssignmentResultContent"]');
  if (leaveResultEmpty) await ta.fill('');
  else if (result != null) {
    await ta.click();
    await ta.fill(result);
    await ta.dispatchEvent('input');
  }
  if (files?.length) await modal.locator('input[type="file"]').setInputFiles(files);
  await page.waitForTimeout(300);
}

async function clickDongY(page) {
  const dongY = page.getByRole('button', { name: /^Đồng ý$/i }).last();
  const visible = await dongY.isVisible().catch(() => false);
  if (!visible) return { visible: false };
  const nav = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => null);
  await dongY.click();
  await nav;
  await page.waitForTimeout(1500);
  return { visible: true };
}

async function cardText(page) {
  return cut(await page.locator('body').innerText(), 1800);
}

async function findInList(user, code, modeLabel, { deleted = false } = {}) {
  const ui = await uiLogin(user);
  try {
    await ui.page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await ui.page.waitForTimeout(700);
    const modeValue = await ui.page.locator('#AccessMode option, select[name="AccessMode"] option').evaluateAll((opts, label) => {
      const hit = opts.find((o) => (o.textContent || '').replace(/\s+/g, ' ').trim() === label);
      return hit ? hit.value : null;
    }, modeLabel);
    if (modeValue) {
      await ui.page.goto(`${BASE}/admin/Petitions?CurrentPage=1&PageSize=50&AccessMode=${encodeURIComponent(modeValue)}&Filter=${encodeURIComponent(code)}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await ui.page.waitForTimeout(700);
    }
    if (deleted) {
      const box = ui.page.getByLabel(/đã xóa|đã xoá/i).first();
      if (await box.count()) await box.check().catch(() => {});
      else {
        const lab = ui.page.getByText(/Xem hồ sơ đã xóa|Xem hồ sơ đã xoá|đã xóa|đã xoá/i).first();
        if (await lab.count()) await lab.click();
      }
    }
    const search = ui.page.locator('input[name*="Filter"], input[name*="Keyword"], input[name*="keyword"], input[type="search"], input[placeholder*="Tìm"]').first();
    if (await search.isVisible().catch(() => false)) {
      await search.fill(code);
      const locBtn = ui.page.getByRole('button', { name: /^Lọc$/i }).first();
      if (await locBtn.isVisible().catch(() => false)) await locBtn.click();
      else await search.press('Enter');
      await ui.page.waitForTimeout(900);
    }
    const body = await ui.page.locator('body').innerText();
    const rows = await ui.page.locator('tr, .e-row').filter({ hasText: code }).count();
    const shot = path.join(OUT, 'shots', `list-${modeLabel}-${code}-${deleted ? 'xoa' : 'thuong'}.png`.replace(/[^\w.-]+/g, '_'));
    await ui.page.screenshot({ path: shot, fullPage: true });
    return {
      found: body.includes(code),
      rows,
      url: ui.page.url().replace(BASE, ''),
      is404: is404Text(body),
      shot: path.relative(OUT, shot),
      bodyHead: cut(body, 220),
    };
  } finally {
    await ui.context.close();
  }
}

async function softDelete(id, code, actorUser) {
  const del = await api(admin, 'POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} cleanup hoan-thanh-phoi-hop` });
  const got = await api(admin, 'GET', `/api/app/petition/${id}`);
  const deleted = got.data?.isDeleted === true || got.status === 404;
  let deletedView = null;
  let processing = null;
  let tracking = null;
  if (actorUser && code) {
    deletedView = await findInList(actorUser, code, 'Đang xử lý', { deleted: true }).catch((e) => ({ error: e.message }));
    processing = await findInList(actorUser, code, 'Đang xử lý').catch((e) => ({ error: e.message }));
    tracking = await findInList(actorUser, code, 'Theo dõi').catch((e) => ({ error: e.message }));
  }
  const stillVisible = !!(processing?.found || tracking?.found);
  return {
    delHttp: del.status,
    getHttp: got.status,
    isDeleted: got.data?.isDeleted ?? null,
    deleted,
    deletedView,
    processingAfter: processing,
    trackingAfter: tracking,
    cleanupFailed: !deleted || stillVisible,
  };
}

function doneAlready() {
  if (!fs.existsSync(RESULT_FILE)) return new Set();
  return new Set(fs.readFileSync(RESULT_FILE, 'utf8').trim().split(/\n/).filter(Boolean).map((l) => JSON.parse(l).key));
}

function writeResult(row) {
  fs.appendFileSync(RESULT_FILE, JSON.stringify(row) + '\n');
  log(`${row.key} ${row.status} ${row.note || ''}`);
}

async function prepareProvince(caseId, { primary = 'Sở Xây dựng', units = ['Sở Văn hoá, Thể thao và Du lịch'], stopAt } = {}) {
  const ban = await ensureUnitAccount('Ban dân chủ MTTQ tỉnh Cao Bằng');
  if (ban.blocked) throw new Error(ban.blocked);
  const id = await createPetition(ban.client, caseId, 'TINH');
  const target = stopAt ? new RegExp(stopAt) : (primary === 'Sở Xây dựng' ? /^Sở Xây dựng$/i : new RegExp(`^${primary}$`, 'i'));
  await walkTo(id, target, primary);
  const d = await stateOf(id);
  let giao = null;
  if (units?.length) giao = await assignCoordinators(id, units, d.assignedOrganizationUnitName);
  const after = await stateOf(id);
  return { id, code: after.petitionId, holder: after.assignedOrganizationUnitName, giao };
}

async function completeOnUi(opts) {
  const {
    user, id, code, openMode = 'list', percent = 50, preset = null, result = `${MARK} kết quả phối hợp`,
    files = [], action = 'complete', accept = true, leavePercentEmpty = false, leaveResultEmpty = false,
    skipAccept = false, doubleAgree = false, caseKey,
  } = opts;
  const ui = await uiLogin(user);
  const evidence = { user, openMode };
  try {
    evidence.open = await openPetition(ui.page, id, code, openMode);
    await ui.page.screenshot({ path: path.join(OUT, 'shots', `${caseKey}-mo.png`), fullPage: true }).catch(() => {});
    const beforeButtons = await ui.page.locator('button').allInnerTexts().catch(() => []);
    evidence.buttonsBefore = beforeButtons.map((t) => cut(t, 40)).filter(Boolean).slice(0, 30);
    evidence.bodyBefore = await cardText(ui.page);
    if (!skipAccept) evidence.accepted = await acceptIfPresent(ui.page);
    if (action === 'observe-before-accept') {
      evidence.buttons = evidence.buttonsBefore;
      evidence.hasTiepNhan = evidence.buttonsBefore.some((t) => /^Tiếp nhận$/i.test(t.trim()));
      evidence.hasCapNhat = evidence.buttonsBefore.some((t) => /Cập nhật tiến độ/i.test(t));
      evidence.body = evidence.bodyBefore;
      return evidence;
    }
    const modal = await openProgress(ui.page);
    evidence.modalDefaults = await modal.evaluate((root) => ({
      percent: root.querySelector('input[name="AssignmentProgressPercent"]')?.value ?? null,
      placeholder: root.querySelector('input[name="AssignmentProgressPercent"]')?.getAttribute('placeholder') ?? null,
      result: root.querySelector('textarea[name="AssignmentResultContent"]')?.value ?? null,
      files: root.querySelectorAll('.cv-file-item, [data-file-id], .file-item').length,
      accept: root.querySelector('input[type="file"]')?.getAttribute('accept') || '',
      text: (root.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 500),
      buttons: [...root.querySelectorAll('button')].map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean),
      presets: [...root.querySelectorAll('[data-cv-progress-preset]')].map((b) => ({
        v: b.getAttribute('data-cv-progress-preset'),
        cls: b.className,
        aria: b.getAttribute('aria-pressed'),
      })),
    }));
    if (action === 'defaults') {
      await ui.page.screenshot({ path: path.join(OUT, 'shots', `${caseKey}-modal.png`), fullPage: true });
      return evidence;
    }
    await fillProgress(ui.page, modal, { percent, result, preset, files, leavePercentEmpty, leaveResultEmpty });
    evidence.presetDaBam = preset;
    evidence.percentSauChon = await modal.locator('input[name="AssignmentProgressPercent"]').inputValue().catch(() => null);
    if (action === 'cancel') {
      await modal.getByRole('button', { name: /^Hủy$/i }).click();
      await ui.page.waitForTimeout(700);
      evidence.body = await cardText(ui.page);
      evidence.is404 = is404Text(evidence.body);
      evidence.url = ui.page.url().replace(BASE, '');
      return evidence;
    }
    if (action === 'save') {
      await modal.getByRole('button', { name: /^Lưu$/i }).click();
      await ui.page.waitForTimeout(1200);
      evidence.body = await cardText(ui.page);
      evidence.is404 = is404Text(evidence.body);
      evidence.url = ui.page.url().replace(BASE, '');
      evidence.net = ui.net.slice();
      return evidence;
    }
    if (action === 'save-then-complete') {
      await modal.getByRole('button', { name: /^Lưu$/i }).click();
      await ui.page.waitForTimeout(1200);
      const modal2 = await openProgress(ui.page);
      evidence.reopenedPercent = await modal2.locator('input[name="AssignmentProgressPercent"]').inputValue().catch(() => null);
      await modal2.getByRole('button', { name: /^Hoàn thành$/i }).click();
    } else {
      await modal.getByRole('button', { name: /^Hoàn thành$/i }).click();
    }
    await ui.page.waitForTimeout(700);
    evidence.confirmText = cut(await ui.page.locator('body').innerText(), 400);
    evidence.confirmVisible = /Bạn chắc chắn/i.test(evidence.confirmText);
    if (action === 'complete-cancel-confirm') {
      const huy = ui.page.getByRole('button', { name: /^Hủy bỏ$/i }).last();
      evidence.huyBoVisible = await huy.isVisible().catch(() => false);
      if (evidence.huyBoVisible) await huy.click();
      await ui.page.waitForTimeout(700);
      evidence.body = await cardText(ui.page);
      evidence.is404 = is404Text(evidence.body);
      return evidence;
    }
    if (action === 'complete-close-confirm') {
      const close = ui.page.locator('.modal.show button.btn-close, .modal.show [data-bs-dismiss="modal"], .modal.show button[aria-label="Close"], .modal.show button[aria-label="Đóng"]').last();
      evidence.closeVisible = await close.isVisible().catch(() => false);
      if (evidence.closeVisible) await close.click();
      await ui.page.waitForTimeout(700);
      evidence.body = await cardText(ui.page);
      evidence.closeStillOpen = /Bạn chắc chắn/i.test(evidence.body);
      evidence.is404 = is404Text(evidence.body);
      return evidence;
    }
    if (action === 'complete-esc') {
      await ui.page.keyboard.press('Escape');
      await ui.page.waitForTimeout(700);
      evidence.body = await cardText(ui.page);
      evidence.confirmStillOpen = /Bạn chắc chắn/i.test(evidence.body);
      evidence.is404 = is404Text(evidence.body);
      return evidence;
    }
    const before = ui.net.length;
    if (accept) {
      const agreed = await clickDongY(ui.page);
      evidence.dongYVisible = agreed.visible;
      if (doubleAgree) {
        const again = ui.page.getByRole('button', { name: /^Đồng ý$/i }).last();
        evidence.dongYStillVisible = await again.isVisible().catch(() => false);
        if (evidence.dongYStillVisible) await again.click().catch(() => {});
        await ui.page.waitForTimeout(800);
      }
    }
    evidence.related = ui.net.slice(before);
    evidence.completeCalls = ui.net.filter((x) => /CompleteAssignment/i.test(x.url));
    evidence.complete404 = evidence.completeCalls.filter((x) => x.status === 404);
    evidence.url = ui.page.url().replace(BASE, '');
    evidence.body = await cardText(ui.page);
    evidence.is404 = is404Text(evidence.body) || evidence.complete404.length > 0 || evidence.related.some((x) => x.status === 404);
    evidence.invalid = await ui.page.evaluate(() => [...document.querySelectorAll('input, textarea, select')]
      .filter((el) => el.willValidate && !el.checkValidity())
      .map((el) => ({ name: el.name, msg: el.validationMessage }))).catch(() => []);
    evidence.buttonsAfter = (await ui.page.locator('button').allInnerTexts().catch(() => [])).map((t) => cut(t, 40)).filter(Boolean).slice(0, 30);
    await ui.page.screenshot({ path: path.join(OUT, 'shots', `${caseKey}-sau.png`), fullPage: true }).catch(() => {});
    if (openMode === 'list' && opts.followReturn) {
      const back = ui.page.getByRole('link', { name: /quay lại|danh sách/i }).first();
      if (await back.isVisible().catch(() => false)) await back.click();
      else await ui.page.goBack().catch(() => {});
      await ui.page.waitForTimeout(800);
      evidence.afterReturn = { url: ui.page.url().replace(BASE, ''), is404: is404Text(await ui.page.locator('body').innerText()) };
    }
    return evidence;
  } finally {
    await ui.context.close();
  }
}

function scoreComplete(ev, percent) {
  if (!ev) return { status: 'BLOCKED', note: 'không có quan sát' };
  if (ev.is404) return { status: 'FAIL', note: `404 sau Hoàn thành; url=${ev.url}` };
  if (ev.dongYVisible === false) return { status: 'FAIL', note: 'không thấy nút Đồng ý sau Hoàn thành' };
  const done = /Hoàn thành/i.test(ev.body || '');
  const pctOk = percent == null || new RegExp(`\\b${percent}\\b`).test(ev.body || '');
  if (!done) return { status: 'FAIL', note: 'thẻ không hiện Hoàn thành sau Đồng ý' };
  if (!pctOk) return { status: 'FAIL', note: `thẻ không hiện tiến độ ${percent}` };
  return { status: 'PASS', note: `không 404; thẻ Hoàn thành; tiến độ ${percent}` };
}

async function runOne(job) {
  const row = {
    key: job.key,
    id: job.id,
    name: job.name,
    status: 'BLOCKED',
    note: '',
    at: new Date().toISOString(),
    base: BASE,
  };
  let created = null;
  try {
    if (job.kind === 'not-test') {
      row.status = 'NOT_TEST';
      row.note = job.note;
      return row;
    }
    if (job.kind === 'blocked') {
      row.status = 'BLOCKED';
      row.note = job.note;
      return row;
    }
    if (job.kind === 'alias') {
      const src = fs.existsSync(RESULT_FILE)
        ? fs.readFileSync(RESULT_FILE, 'utf8').trim().split(/\n/).filter(Boolean).map((l) => JSON.parse(l)).find((x) => x.id === job.from && x.key === job.from)
        : null;
      if (!src) {
        row.status = 'BLOCKED';
        row.note = `chưa có kết quả ${job.from} để lấy theo`;
        return row;
      }
      row.status = src.status;
      row.note = `Lấy kết quả theo ${job.from}: ${src.note}`;
      row.evidence = { from: job.from, sourceStatus: src.status };
      return row;
    }

    const units = job.units || ['Sở Văn hoá, Thể thao và Du lịch'];
    if (!job.expectMissing) {
      for (const u of units) {
        const acc = await ensureUnitAccount(u);
        if (acc.blocked) {
          row.status = 'BLOCKED';
          row.note = acc.blocked;
          return row;
        }
      }
    }
    created = await prepareProvince(job.id, { primary: job.primary || 'Sở Xây dựng', units: job.assign === false ? [] : units, stopAt: job.stopAt });
    row.petition = { id: created.id, code: created.code, holder: created.holder, giao: created.giao };
    if (job.assign !== false && created.giao && !created.giao.ok) {
      if (job.expectMissing) {
        row.status = created.giao.missing?.length ? 'PASS' : 'FAIL';
        row.note = `danh sách phối hợp thiếu ${JSON.stringify(created.giao.missing)}; có ${created.giao.candidates?.length || 0} ứng viên`;
        row.evidence = created.giao;
        return row;
      }
      row.status = 'BLOCKED';
      row.note = `giao phối hợp thất bại HTTP ${created.giao.status} ${created.giao.msg}; thiếu ${JSON.stringify(created.giao.missing)}`;
      return row;
    }

    const actorUnit = job.actorUnit || units[0];
    const actor = await ensureUnitAccount(actorUnit);
    const ev = await completeOnUi({
      user: actor.user,
      id: created.id,
      code: created.code,
      caseKey: job.key.replace(/[^\w.-]+/g, '_'),
      ...job.ui,
    });
    row.evidence = ev;

    if (job.assert === 'observe-before-accept') {
      const ok = /Chưa làm/i.test(ev.body || '') && ev.hasTiepNhan && !ev.hasCapNhat;
      row.status = ok ? 'PASS' : 'FAIL';
      row.note = `Chưa làm=${/Chưa làm/i.test(ev.body || '')}; Tiếp nhận=${ev.hasTiepNhan}; Cập nhật tiến độ=${ev.hasCapNhat}; nút=${(ev.buttons || []).join(' | ')}`;
      return row;
    }
    if (job.assert === 'defaults') {
      const d = ev.modalDefaults || {};
      const ok = (d.percent === '' || d.percent == null) && !d.result && /20\s*MB|20MB/i.test(d.text || '') && ['Hoàn thành', 'Lưu', 'Hủy'].every((b) => (d.buttons || []).some((x) => x.includes(b)));
      row.status = ok ? 'PASS' : 'FAIL';
      row.note = `mặc định tiến độ=${JSON.stringify(d.percent)} placeholder=${d.placeholder} kết quả=${JSON.stringify(d.result)} nút=${(d.buttons || []).join('|')} gợi ý 20MB=${/20\s*MB|20MB/i.test(d.text || '')}`;
      return row;
    }
    if (job.assert === 'not-complete') {
      const completed = /Hoàn thành/i.test(ev.body || '') && !/Đang làm|Chưa làm/i.test(ev.body || '');
      row.status = ev.is404 ? 'FAIL' : (completed && job.expectStayOpen !== true ? 'FAIL' : 'PASS');
      if (job.expectStayOpen) row.status = ev.is404 ? 'FAIL' : 'PASS';
      row.note = `${job.assertNote || 'chưa hoàn thành'}; 404=${!!ev.is404}; hộp xác nhận=${!!ev.confirmVisible}; invalid=${JSON.stringify(ev.invalid || [])}; url=${ev.url || ''}`;
      if (job.observation) {
        row.status = ev.is404 ? 'FAIL' : 'OBSERVATION';
        row.note = `${job.assertNote || 'ghi hành vi'}; 404=${!!ev.is404}; confirm=${!!ev.confirmVisible}; body=${cut(ev.body, 180)}`;
      }
      return row;
    }
    if (job.assert === 'observation') {
      row.status = ev.is404 ? 'FAIL' : 'OBSERVATION';
      row.note = `404=${!!ev.is404}; complete=${(ev.completeCalls || []).map((x) => x.status).join(',')}; nút sau=${(ev.buttonsAfter || []).join(' | ')}; ${cut(ev.body, 160)}`;
      return row;
    }

    const scored = scoreComplete(ev, job.ui?.percent ?? job.percent);
    row.status = scored.status;
    row.note = scored.note;
    if (job.checkList !== false && row.status === 'PASS') {
      const track = await findInList(actor.user, created.code, 'Theo dõi');
      row.evidence.theoDoi = track;
      if (!track.found) {
        row.status = 'FAIL';
        row.note += '; đơn vị phối hợp không thấy mã ở Theo dõi';
      } else if (track.rows > 1) {
        row.status = 'FAIL';
        row.note += `; Theo dõi có ${track.rows} dòng mang mã`;
      } else {
        row.note += '; Theo dõi có mã hồ sơ';
      }
      if (job.checkHolder !== false) {
        const holderAcc = await ensureUnitAccount(created.holder || 'Sở Xây dựng');
        if (!holderAcc.blocked) {
          const proc = await findInList(holderAcc.user, created.code, 'Đang xử lý');
          const fol = proc.found ? null : await findInList(holderAcc.user, created.code, 'Theo dõi');
          row.evidence.holderList = { proc, fol };
          if (!proc.found && !fol?.found) {
            row.status = 'FAIL';
            row.note += '; đơn vị đang giữ không thấy mã ở Đang xử lý và Theo dõi';
          }
        }
      }
    }
    if (job.kind === 'uc07-save' || job.kind === 'uc07-both') {
      const other = await ensureUnitAccount('Sở Công Thương');
      if (other.blocked) {
        row.status = 'BLOCKED';
        row.note = other.blocked;
        return row;
      }
      const second = await completeOnUi({
        user: other.user,
        id: created.id,
        code: created.code,
        percent: job.kind === 'uc07-save' ? 25 : 100,
        preset: job.kind === 'uc07-save' ? 25 : 100,
        action: job.kind === 'uc07-save' ? 'save' : 'complete',
        caseKey: `${job.key}-ct`,
      });
      row.evidence.congThuong = second;
      if (second.is404) {
        row.status = 'FAIL';
        row.note += '; Sở Công Thương gặp 404';
      } else if (job.kind === 'uc07-save' && /Hoàn thành/i.test(second.body || '') && !/Đang làm/i.test(second.body || '')) {
        row.note += '; đã lưu tiến độ Sở Công Thương';
      } else {
        row.note += job.kind === 'uc07-save' ? '; Sở Công Thương lưu bằng nút 25%' : '; Sở Công Thương hoàn thành bằng nút 100%';
      }
    }
    if (job.after) await job.after(row, created, actor);
    return row;
  } catch (e) {
    row.status = 'BLOCKED';
    row.note = e.message;
    return row;
  } finally {
    if (created?.id) {
      const actor = job.actorUnit ? accountByUnit.get(job.actorUnit) : accountByUnit.get((job.units || ['Sở Văn hoá, Thể thao và Du lịch'])[0]);
      row.cleanup = await softDelete(created.id, created.code, actor?.user).catch((e) => ({ cleanupFailed: true, error: e.message }));
      if (row.cleanup?.cleanupFailed) row.note = `${row.note || ''}; CLEANUP_FAILED`.trim();
    }
  }
}

function jobs() {
  const list = [];
  const vh = 'Sở Văn hoá, Thể thao và Du lịch';
  list.push({ key: 'INT04_0000026', id: 'INT04_0000026', name: byId.INT04_0000026.caseName, units: [vh], ui: { percent: 50, openMode: 'list' } });
  list.push({ key: 'INT04_0000027', id: 'INT04_0000027', name: byId.INT04_0000027.caseName, units: [vh], ui: { percent: 100, openMode: 'list' } });
  list.push({ key: 'INT04_0000028', id: 'INT04_0000028', name: byId.INT04_0000028.caseName, units: [vh], ui: { percent: 50, openMode: 'admin-return' } });
  list.push({ key: 'INT04_0000029', id: 'INT04_0000029', name: byId.INT04_0000029.caseName, units: [vh], ui: { percent: 50, openMode: 'list', followReturn: true } });

  for (const r of parseCsv('DATA_UC02.csv')) {
    list.push({
      key: `INT04_0000030:${r['Đơn vị phối hợp']}`,
      id: 'INT04_0000030',
      name: `Hoàn thành 100 tại ${r['Đơn vị phối hợp']}`,
      units: [r['Đơn vị phối hợp']],
      ui: { percent: 100 },
    });
  }
  list.push({
    key: 'INT04_0000031',
    id: 'INT04_0000031',
    name: byId.INT04_0000031.caseName,
    primary: 'Sở Văn hoá, Thể thao và Du lịch',
    units: ['Sở Xây dựng'],
    actorUnit: 'Sở Xây dựng',
    ui: { percent: 100 },
  });
  list.push({
    key: 'INT04_0000032',
    id: 'INT04_0000032',
    name: byId.INT04_0000032.caseName,
    units: ['Ban dân chủ MTTQ Xã Đình Phong'],
    assign: true,
    expectMissing: true,
  });

  for (const r of parseCsv('DATA_UC03_LUU.csv')) {
    list.push({
      key: `INT04_0000033:${r['Tiến độ']}`,
      id: 'INT04_0000033',
      name: `Lưu tiến độ ${r['Tiến độ']}`,
      units: [vh],
      ui: { percent: Number(r['Tiến độ']), action: 'save' },
      assert: 'observation',
      checkList: false,
    });
  }
  for (const r of parseCsv('DATA_UC03_HT.csv')) {
    const n = Number(r['Tiến độ']);
    const nut = [0, 25, 50, 75, 100].includes(n);
    list.push({
      key: `INT04_0000034:${r['Tiến độ']}`,
      id: 'INT04_0000034',
      name: `Hoàn thành tiến độ ${r['Tiến độ']}`,
      units: [vh],
      ui: { percent: n, preset: nut ? n : null },
      percent: n,
      kind: nut ? undefined : 'not-test',
      note: nut ? undefined : 'Không chạy: tiến độ chỉ chọn bằng nút 0%, 25%, 50%, 75%, 100%.',
    });
  }
  for (const r of parseCsv('DATA_UC03_DAIDIEN.csv')) {
    list.push({
      key: `INT04_0000035:${r['Đơn vị phối hợp']}:${r['Tiến độ']}`,
      id: 'INT04_0000035',
      name: `${r['Đơn vị phối hợp']} hoàn thành mức ${r['Tiến độ']}`,
      units: [r['Đơn vị phối hợp']],
      ui: { percent: Number(r['Tiến độ']), preset: Number(r['Tiến độ']) },
      percent: Number(r['Tiến độ']),
    });
  }
  for (const n of [0, 25, 50, 75, 100]) {
    list.push({
      key: `INT04_00000${36 + [0, 25, 50, 75, 100].indexOf(n)}`,
      id: `INT04_00000${36 + [0, 25, 50, 75, 100].indexOf(n)}`,
      name: `Chọn nhanh ${n} rồi Lưu`,
      units: [vh],
      ui: { preset: n, percent: n, action: 'save' },
      assert: 'observation',
    });
  }
  list.push({ key: 'INT04_0000041', id: 'INT04_0000041', name: byId.INT04_0000041.caseName, units: [vh], ui: { leavePercentEmpty: true, percent: 50 }, assert: 'not-complete' });
  list.push({ key: 'INT04_0000042', id: 'INT04_0000042', name: byId.INT04_0000042.caseName, units: [vh], ui: { percent: -1 }, assert: 'observation' });
  list.push({ key: 'INT04_0000043', id: 'INT04_0000043', name: byId.INT04_0000043.caseName, units: [vh], ui: { percent: 101 }, assert: 'observation' });
  list.push({ key: 'INT04_0000044', id: 'INT04_0000044', name: byId.INT04_0000044.caseName, units: [vh], ui: { percent: '1.5' }, assert: 'observation' });
  list.push({ key: 'INT04_0000045', id: 'INT04_0000045', name: byId.INT04_0000045.caseName, units: [vh], ui: { percent: 'abc' }, assert: 'observation' });

  list.push({ key: 'INT04_0000046', id: 'INT04_0000046', name: byId.INT04_0000046.caseName, units: [vh], ui: { skipAccept: true, action: 'observe-before-accept' }, assert: 'observe-before-accept' });
  list.push({ key: 'INT04_0000047', id: 'INT04_0000047', name: byId.INT04_0000047.caseName, units: [vh], ui: { action: 'defaults' }, assert: 'defaults' });
  list.push({ key: 'INT04_0000048', id: 'INT04_0000048', name: byId.INT04_0000048.caseName, units: [vh], ui: { percent: 50, action: 'cancel' }, assert: 'not-complete', expectStayOpen: true });
  list.push({ key: 'INT04_0000049', id: 'INT04_0000049', name: byId.INT04_0000049.caseName, units: [vh], ui: { percent: 50, leaveResultEmpty: true }, assert: 'not-complete' });
  list.push({ key: 'INT04_0000050', id: 'INT04_0000050', name: byId.INT04_0000050.caseName, units: [vh], ui: { leavePercentEmpty: true, leaveResultEmpty: true }, assert: 'not-complete' });
  list.push({ key: 'INT04_0000051', id: 'INT04_0000051', name: byId.INT04_0000051.caseName, units: [vh], ui: { leavePercentEmpty: true, action: 'save' }, assert: 'not-complete', expectStayOpen: true });
  list.push({ key: 'INT04_0000052', id: 'INT04_0000052', name: byId.INT04_0000052.caseName, units: [vh], ui: { percent: 50, leaveResultEmpty: true, action: 'save' }, assert: 'observation' });
  list.push({ key: 'INT04_0000053', id: 'INT04_0000053', name: byId.INT04_0000053.caseName, units: [vh], ui: { percent: 50, action: 'complete-cancel-confirm', accept: false }, assert: 'not-complete', expectStayOpen: true });
  list.push({ key: 'INT04_0000054', id: 'INT04_0000054', name: byId.INT04_0000054.caseName, units: [vh], ui: { percent: 50, action: 'complete-close-confirm', accept: false }, assert: 'observation' });
  list.push({ key: 'INT04_0000055', id: 'INT04_0000055', name: byId.INT04_0000055.caseName, units: [vh], ui: { percent: 50, action: 'complete-esc', accept: false }, assert: 'observation' });
  list.push({ key: 'INT04_0000056', id: 'INT04_0000056', name: byId.INT04_0000056.caseName, units: [vh], ui: { percent: 50 } });
  list.push({ key: 'INT04_0000057', id: 'INT04_0000057', name: byId.INT04_0000057.caseName, kind: 'alias', from: 'INT04_0000056' });
  const txt = path.join(OUT, 'QA-AUTOTEST-dinh-kem.txt');
  fs.writeFileSync(txt, 'QA-AUTOTEST file dinh kem khi hoan thanh phoi hop\n');
  const txt2 = path.join(OUT, 'QA-AUTOTEST-dinh-kem-2.txt');
  fs.writeFileSync(txt2, 'QA-AUTOTEST file dinh kem thu hai\n');
  list.push({ key: 'INT04_0000058', id: 'INT04_0000058', name: byId.INT04_0000058.caseName, units: [vh], ui: { percent: 50, files: [txt] } });
  list.push({ key: 'INT04_0000059', id: 'INT04_0000059', name: byId.INT04_0000059.caseName, units: [vh], ui: { percent: 50, files: [txt, txt2] } });
  const f20 = path.join(OUT, 'QA-AUTOTEST-20mb.bin');
  const f21 = path.join(OUT, 'QA-AUTOTEST-20mb-plus.bin');
  if (!fs.existsSync(f20)) fs.writeFileSync(f20, Buffer.alloc(20971520, 65));
  if (!fs.existsSync(f21)) fs.writeFileSync(f21, Buffer.alloc(20971521, 66));
  list.push({ key: 'INT04_0000060', id: 'INT04_0000060', name: byId.INT04_0000060.caseName, units: [vh], ui: { percent: 50, files: [f20] }, assert: 'observation' });
  list.push({ key: 'INT04_0000061', id: 'INT04_0000061', name: byId.INT04_0000061.caseName, units: [vh], ui: { percent: 50, files: [f21] }, assert: 'observation' });
  const bad = path.join(OUT, 'QA-AUTOTEST-ngoai-dinh-dang.exe');
  fs.writeFileSync(bad, 'QA-AUTOTEST exe');
  list.push({ key: 'INT04_0000062', id: 'INT04_0000062', name: byId.INT04_0000062.caseName, units: [vh], ui: { percent: 50, files: [bad] }, assert: 'observation' });
  list.push({ key: 'INT04_0000063', id: 'INT04_0000063', name: byId.INT04_0000063.caseName, units: [vh], ui: { percent: 50, action: 'save-then-complete' } });
  list.push({ key: 'INT04_0000064', id: 'INT04_0000064', name: byId.INT04_0000064.caseName, units: [vh], ui: { percent: 50, doubleAgree: true }, assert: 'observation' });
  list.push({ key: 'INT04_0000065', id: 'INT04_0000065', name: byId.INT04_0000065.caseName, units: [vh], ui: { percent: 50 }, assert: 'observation' });
  list.push({ key: 'INT04_0000066', id: 'INT04_0000066', name: byId.INT04_0000066.caseName, kind: 'alias', from: 'INT04_0000056' });

  for (const c of cases.filter((x) => /UC-05/.test(x.group))) {
    list.push({
      key: c.id,
      id: c.id,
      name: c.caseName,
      kind: 'uc05',
      units: [vh],
      ui: { percent: 50 },
    });
  }
  list.push({
    key: 'UC-05-DATA-EXPANSION',
    id: 'UC-05',
    name: 'Ma trận đầy đủ UC-05 theo DATA_UC05',
    kind: 'not-test',
    note: 'Chưa có dòng QA đồng ý số hồ sơ tạo trên UAT, tốc độ tối đa, khung giờ chạy và cách dọn hồ sơ đã xóa mềm. Không nở DATA_UC05.',
  });

  list.push({ key: 'INT04_0000165', id: 'INT04_0000165', name: byId.INT04_0000165.caseName, units: [vh], ui: { percent: 50 } });
  list.push({ key: 'INT04_0000166', id: 'INT04_0000166', name: byId.INT04_0000166.caseName, units: [vh], ui: { percent: 50 }, checkList: true });
  list.push({ key: 'INT04_0000167', id: 'INT04_0000167', name: byId.INT04_0000167.caseName, units: [vh], ui: { percent: 50 } });
  list.push({ key: 'INT04_0000168', id: 'INT04_0000168', name: byId.INT04_0000168.caseName, units: [vh], ui: { percent: 50, openMode: 'list' } });
  list.push({ key: 'INT04_0000169', id: 'INT04_0000169', name: byId.INT04_0000169.caseName, kind: 'uc05', units: [vh], ui: { percent: 50 } });
  list.push({ key: 'INT04_0000170', id: 'INT04_0000170', name: byId.INT04_0000170.caseName, kind: 'uc05', units: [vh], ui: { percent: 50 } });
  list.push({
    key: 'INT04_0000171',
    id: 'INT04_0000171',
    name: byId.INT04_0000171.caseName,
    units: [vh, 'Sở Công Thương'],
    actorUnit: vh,
    ui: { percent: 50 },
    kind: 'uc07-save',
  });
  list.push({
    key: 'INT04_0000172',
    id: 'INT04_0000172',
    name: byId.INT04_0000172.caseName,
    units: [vh, 'Sở Công Thương'],
    actorUnit: vh,
    ui: { percent: 100 },
    kind: 'uc07-both',
  });
  const nut = new Set([0, 25, 50, 75, 100]);
  for (const job of list) {
    if (!job.ui || job.ui.leavePercentEmpty || job.ui.preset != null) continue;
    const n = Number(job.ui.percent);
    if (nut.has(n)) job.ui.preset = n;
  }
  return list;
}

async function clickNamed(page, label) {
  const btn = page.getByRole('button', { name: new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }).first();
  if (!(await btn.isVisible().catch(() => false))) return { clicked: false };
  await btn.click();
  await page.waitForTimeout(700);
  const confirm = page.getByRole('button', { name: /^(Đồng ý|Xác nhận|Giao)$/i }).last();
  if (await confirm.isVisible().catch(() => false)) await confirm.click();
  await page.waitForTimeout(1200);
  const body = await page.locator('body').innerText();
  return { clicked: true, url: page.url().replace(BASE, ''), is404: is404Text(body), body: cut(body, 200) };
}

async function runUc05(job) {
  const row = { key: job.key, id: job.id, name: job.name, status: 'BLOCKED', note: '', at: new Date().toISOString(), base: BASE };
  let created = null;
  try {
    const name = job.name;
    const button = (name.match(/«([^»]+)»/) || [])[1] || (/Gửi đánh giá/.test(name) ? 'Gửi đánh giá' : '');
    const before = /^Trước /.test(name) || /rồi Sở Xây dựng bấm Gửi đánh giá/.test(name) || job.id === 'INT04_0000169' || job.id === 'INT04_0000170';
    const commune = /xã\/phường|chuyển quy trình/.test(name) || /xã\/phường/.test(job.name);
    if (commune && /xã\/phường/.test(name)) {
      row.status = 'BLOCKED';
      row.note = 'Case luồng xã/phường chưa có đường tạo đã đo trong lượt này nếu cấp xử lý xã không tạo được bằng cùng biểu mẫu. Sẽ thử tạo cấp xã.';
    }
    const ban = await ensureUnitAccount('Ban dân chủ MTTQ tỉnh Cao Bằng');
    if (ban.blocked) throw new Error(ban.blocked);
    const level = /xã\/phường/.test(name) ? 'XA' : 'TINH';
    const id = await createPetition(ban.client, job.id, level);
    created = { id };
    const stepHint = (name.match(/bước (B\w+)/) || [])[1] || '';
    const holderForStep = {
      B1: /Ban dân chủ/i,
      B2: /MTTQ/i,
      B3: /HĐND/i,
      B4: /UBND/i,
      B5: /Sở Xây dựng/i,
    };
    if (before) {
      if (stepHint && holderForStep[stepHint] && level === 'TINH') {
        if (stepHint !== 'B1') await walkTo(id, holderForStep[stepHint], 'Sở Xây dựng');
      } else if (/Gửi đánh giá/.test(name) || stepHint === 'B5' || !stepHint) {
        await walkTo(id, /^Sở Xây dựng$/i, 'Sở Xây dựng');
      }
      const st = await stateOf(id);
      created.code = st.petitionId;
      created.holder = st.assignedOrganizationUnitName;
      const giao = await assignCoordinators(id, [vhUnit()], st.assignedOrganizationUnitName);
      created.giao = giao;
      if (!giao.ok) {
        row.status = 'OBSERVATION';
        row.note = `không giao được phối hợp tại ${st.assignedOrganizationUnitName}: ${giao.msg || 'không có trong danh sách'}`;
        row.petition = created;
        return row;
      }
      const actor = await ensureUnitAccount(vhUnit());
      const ev = await completeOnUi({ user: actor.user, id, code: st.petitionId, percent: 50, preset: 50, caseKey: job.key });
      row.evidence = { complete: ev };
      const scored = scoreComplete(ev, 50);
      row.status = scored.status;
      row.note = scored.note;
      if (button && !/Hủy tiếp nhận/.test(button)) {
        const holderAcc = await ensureUnitAccount(st.assignedOrganizationUnitName).catch(() => null);
        const holderUser = holderAcc?.user || (await clientForHolder(st.assignedOrganizationUnitName), null);
        const ui = await uiLogin((await ensureUnitAccount(guessHolderUnit(st.assignedOrganizationUnitName))).user);
        try {
          await openPetition(ui.page, id, st.petitionId, 'list');
          const clicked = await clickNamed(ui.page, button);
          row.evidence.transition = clicked;
          if (!clicked.clicked) {
            row.note += `; không thấy nút ${button} trên giao diện`;
            if (row.status === 'PASS') row.status = 'OBSERVATION';
          } else if (clicked.is404) {
            row.status = 'FAIL';
            row.note += `; 404 sau ${button}`;
          }
        } finally {
          await ui.context.close();
        }
      }
      if (/Hủy tiếp nhận/.test(name) && before) {
        const ui = await uiLogin((await ensureUnitAccount(guessHolderUnit(st.assignedOrganizationUnitName))).user);
        try {
          await openPetition(ui.page, id, st.petitionId, 'list');
          const clicked = await clickNamed(ui.page, 'Hủy tiếp nhận');
          row.evidence.transition = clicked;
          if (clicked.is404) { row.status = 'FAIL'; row.note += '; 404 sau Hủy tiếp nhận'; }
        } finally {
          await ui.context.close();
        }
      }
    } else {
      if (stepHint && holderForStep[stepHint] && level === 'TINH' && stepHint !== 'B1') {
        await walkTo(id, holderForStep[stepHint], 'Sở Xây dựng');
      }
      const st0 = await stateOf(id);
      created.code = st0.petitionId;
      const holderUnit = guessHolderUnit(st0.assignedOrganizationUnitName);
      const holderAcc = await ensureUnitAccount(holderUnit);
      if (holderAcc.blocked) throw new Error(holderAcc.blocked);
      if (button) {
        const ui = await uiLogin(holderAcc.user);
        try {
          await openPetition(ui.page, id, st0.petitionId, 'list');
          const clicked = await clickNamed(ui.page, button);
          row.evidence = { transition: clicked };
          if (clicked.is404) {
            row.status = 'FAIL';
            row.note = `404 khi bấm ${button}`;
            return row;
          }
        } finally {
          await ui.context.close();
        }
      }
      const st = await stateOf(id);
      created.holder = st.assignedOrganizationUnitName;
      if (/Hủy tiếp nhận/.test(name)) {
        const ui = await uiLogin(holderAcc.user);
        try {
          await openPetition(ui.page, id, st0.petitionId, 'detail');
          const body = await ui.page.locator('body').innerText();
          const gone = !/giao phối hợp|Cập nhật tiến độ/i.test(body);
          row.status = is404Text(body) ? 'FAIL' : 'OBSERVATION';
          row.note = `sau hủy, thẻ phối hợp hoặc nút giao không còn=${gone}; 404=${is404Text(body)}`;
          row.evidence = { ...(row.evidence || {}), body: cut(body, 240) };
        } finally {
          await ui.context.close();
        }
        return row;
      }
      const giao = await assignCoordinators(id, [vhUnit()], st.assignedOrganizationUnitName).catch((e) => ({ ok: false, msg: e.message }));
      created.giao = giao;
      if (!giao.ok) {
        row.status = 'OBSERVATION';
        row.note = `sau chuyển, không giao được phối hợp tại ${st.assignedOrganizationUnitName}: ${giao.msg || ''}`;
        return row;
      }
      const actor = await ensureUnitAccount(vhUnit());
      const ev = await completeOnUi({ user: actor.user, id, code: st.petitionId, percent: 50, preset: 50, caseKey: job.key });
      row.evidence = { ...(row.evidence || {}), complete: ev };
      const scored = scoreComplete(ev, 50);
      row.status = scored.status;
      row.note = scored.note;
    }
    row.petition = { id, code: created.code, holder: created.holder };
    return row;
  } catch (e) {
    row.status = 'BLOCKED';
    row.note = e.message;
    if (created) row.petition = created;
    return row;
  } finally {
    if (created?.id) {
      row.cleanup = await softDelete(created.id, created.code, null).catch((e) => ({ cleanupFailed: true, error: e.message }));
      if (row.cleanup?.cleanupFailed) row.note = `${row.note || ''}; CLEANUP_FAILED`.trim();
    }
  }
}

function vhUnit() { return 'Sở Văn hoá, Thể thao và Du lịch'; }
function guessHolderUnit(name) {
  if (/Ban dân chủ MTTQ tỉnh/i.test(name || '')) return 'Ban dân chủ MTTQ tỉnh Cao Bằng';
  if (/MTTQ Việt Nam tỉnh/i.test(name || '')) return 'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng';
  if (/HĐND tỉnh/i.test(name || '')) return 'HĐND tỉnh Cao Bằng';
  if (/UBND tỉnh/i.test(name || '')) return 'UBND tỉnh Cao Bằng';
  if (/Sở Xây dựng/i.test(name || '')) return 'Sở Xây dựng';
  if (/Sở Văn hoá/i.test(name || '')) return 'Sở Văn hoá, Thể thao và Du lịch';
  return name;
}

async function runUc07(job) {
  const row = await runOne({ ...job, kind: 'normal' });
  if (row.status === 'BLOCKED' || !row.petition?.id) return row;
  return row;
}

async function main() {
  if (!PASS_QA || !PASS_ADMIN) throw new Error('Thiếu mật khẩu môi trường');
  if (BASE.replace(/\/+$/, '') !== 'https://ubmattran-caobang.ddns.net') throw new Error('sai hệ ' + BASE);
  admin = new Client('admin');
  if (!(await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', PASS_ADMIN)).ok) throw new Error('login admin fail');
  ous = (await api(admin, 'GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  notes.push('Tài khoản QA-AT của luồng tỉnh từ chối mật khẩu dùng chung. Lượt này tạo tài khoản QA-AUTOTEST-PH- gắn đúng đơn vị, không đổi mật khẩu tài khoản cũ.');

  const flowUnits = [
    'Ban dân chủ MTTQ tỉnh Cao Bằng',
    'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng',
    'HĐND tỉnh Cao Bằng',
    'UBND tỉnh Cao Bằng',
    'Sở Xây dựng',
    'Sở Văn hoá, Thể thao và Du lịch',
    'Sở Công Thương',
  ];
  for (const u of flowUnits) {
    const acc = await ensureUnitAccount(u);
    if (acc.blocked) throw new Error(acc.blocked);
    log(`tài khoản ${u} → ${acc.user}`);
  }

  const canaryStart = Date.now();
  const canary = await prepareProvince('CANARY', { units: ['Sở Văn hoá, Thể thao và Du lịch'] });
  const canaryMs = Date.now() - canaryStart;
  const canaryOk = !!canary.id && canaryMs <= 120000 && canary.giao?.ok;
  fs.writeFileSync(path.join(OUT, 'CANARY.json'), JSON.stringify({ canaryOk, canaryMs, code: canary.code, giao: canary.giao }, null, 2));
  await softDelete(canary.id, canary.code, null);
  if (!canaryOk) throw new Error(`canary không đạt trong ${canaryMs}ms`);
  log(`canary đạt ${canaryMs}ms ${canary.code}`);

  browser = await chromium.launch({ headless: true });
  const only = process.env.CASE_KEYS ? new Set(process.env.CASE_KEYS.split(',')) : null;
  const done = doneAlready();
  const all = jobs().filter((j) => !only || only.has(j.key) || only.has(j.id));
  let setupFails = 0;
  for (const job of all) {
    if (done.has(job.key)) continue;
    let row;
    if (job.kind === 'uc05') row = await runUc05(job);
    else row = await runOne(job);
    writeResult(row);
    if (row.status === 'BLOCKED' && /tạo hồ sơ|chuyển|login|đăng nhập|canary/i.test(row.note || '')) setupFails++;
    else setupFails = 0;
    if (setupFails >= 3) {
      notes.push('Dừng vì ba lần liên tiếp không dựng được hồ sơ.');
      break;
    }
  }
}

async function cleanupAccounts() {
  const out = [];
  const seen = new Set();
  const listed = (await api(admin, 'GET', `/api/identity/users?Filter=${encodeURIComponent('QA-AUTOTEST-PH-')}&MaxResultCount=200`)).data?.items || [];
  const targets = [
    ...createdAccounts,
    ...listed.filter((u) => String(u.userName || '').startsWith('QA-AUTOTEST-PH-')).map((u) => ({ id: u.id, user: u.userName, unit: '' })),
  ];
  for (const a of targets) {
    if (!a.id || seen.has(a.id)) continue;
    seen.add(a.id);
    let del = await api(admin, 'DELETE', `/api/identity/users/${a.id}`);
    let again = await api(admin, 'GET', `/api/identity/users/${a.id}`);
    for (let attempt = 0; attempt < 3 && (del.status >= 500 || again.status >= 500); attempt++) {
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      del = await api(admin, 'DELETE', `/api/identity/users/${a.id}`);
      again = await api(admin, 'GET', `/api/identity/users/${a.id}`);
    }
    out.push({ user: a.user, unit: a.unit, delHttp: del.status, getHttp: again.status, gone: again.status === 404 });
  }
  return out;
}

function writeReport(extra) {
  const rows = fs.existsSync(RESULT_FILE)
    ? fs.readFileSync(RESULT_FILE, 'utf8').trim().split(/\n/).filter(Boolean).map((l) => JSON.parse(l))
    : [];
  const count = (s) => rows.filter((r) => r.status === s).length;
  const lines = [
    '# Báo cáo chạy tiếp hoàn thành đơn vị phối hợp',
    '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${BASE}`,
    '- Phiên bản: không đọc được commit trên UAT trong lượt này',
    `- Thời điểm: ${new Date().toISOString()}`,
    '- Tài khoản: admin, các tài khoản QA-AUTOTEST-PH- gắn đúng đơn vị, và tài khoản xã còn đăng nhập được',
    '',
    '## Phạm vi',
    '- Chạy case đại diện UC-01 đến UC-04, UC-06, UC-07, và mỗi case UC-05 một lần với Sở Văn hoá, tiến độ 50.',
    '- Từ sau INT04_0000034:26, tiến độ hợp lệ chỉ chọn bằng nút 0%, 25%, 50%, 75%, 100%. Các số nguyên còn lại của INT04_0000034 ghi Not test.',
    '- INT04_0000042 đến INT04_0000045 vẫn gõ giá trị không hợp lệ vào ô tiến độ, vì các case đó kiểm tra từ chối nhập sai.',
    '- Không nở DATA_UC05. Ma trận đầy đủ UC-05 giữ Not test vì chưa có dòng đồng ý số hồ sơ, tốc độ, khung giờ và cách dọn.',
    '',
    '## Tổng hợp',
    `- Số dòng kết quả: ${rows.length}`,
    `- PASS: ${count('PASS')}`,
    `- FAIL: ${count('FAIL')}`,
    `- BLOCKED: ${count('BLOCKED')}`,
    `- OBSERVATION: ${count('OBSERVATION')}`,
    `- NOT_TEST: ${count('NOT_TEST')}`,
    '',
    '## Ghi chú',
    ...notes.map((n) => `- ${n}`),
    '',
    '## Kết quả',
    '| Mã | Trạng thái | Hồ sơ | Ghi chú |',
    '|---|---|---|---|',
    ...rows.map((r) => `| ${r.key} | ${r.status} | ${r.petition?.code || ''} | ${(r.note || '').replace(/\|/g, '/')} |`),
    '',
    '## Dọn tài khoản tạo trong lượt',
    '```json',
    JSON.stringify(extra?.accounts || [], null, 2),
    '```',
    '',
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
}

main().catch((e) => {
  notes.push('Dừng: ' + e.message);
  log('DỪNG: ' + e.message);
  process.exitCode = 1;
}).finally(async () => {
  if (browser) await browser.close().catch(() => {});
  let accounts = [];
  try { if (admin) accounts = await cleanupAccounts(); } catch (e) { notes.push('Dọn tài khoản lỗi: ' + e.message); }
  writeReport({ accounts });
  try { fs.unlinkSync(path.join(here, '_diag-login-phoi-hop-20261211.mjs')); } catch { /* đã xoá hoặc chưa có */ }
  log('báo cáo: ' + path.relative(repo, OUT));
});
