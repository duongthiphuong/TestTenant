/**
 * Chạy PQ-09 (Ban DC) — tự tạo HS QA-AUTOTEST, đo, dọn.
 * Không ghi đè reports/phanquyen/RESULT.md (bộ PQ đọc-only cũ).
 *
 *   MTTQ_ALLOW_CREATE=1 node projects/MTTQ/testcases/_run-pq09-ban.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const { chromium } = requirePw('playwright');
const { Client, parseForm, extractToken, isDenied, BASE } = require(
  path.join(REPO, 'projects/MTTQ/automation/lib/client.js'),
);

const MARK = 'QA-AUTOTEST';
const WARD_XA = 'Xã Đình Phong';
const WARD_OTHER = 'Phường Thục Phán';
const STAMP = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
const OUT = path.join(REPO, 'projects/MTTQ/results/phanquyen/2026-09-18-pq09-ban');
fs.mkdirSync(OUT, { recursive: true });

if (process.env.MTTQ_ALLOW_CREATE !== '1') {
  console.error('Cần MTTQ_ALLOW_CREATE=1 — script tạo HS trên UAT.');
  process.exit(1);
}

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (md.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '') || process.env.MTTQ_QA_PASS;
if (!ADMIN_PASS || !QA_PASS) {
  console.error('Thiếu mật khẩu admin / QA từ account.md');
  process.exit(1);
}

const USERS = {
  banXa: 'QA-AUTOTEST-ban-xa',
  banTinh: 'QA-AUTOTEST-ban-tinh',
  mttqXa: 'QA-AT-mttq-xa-a',
  mttqTinh: 'QA-AT-mttq-tinh',
};

const MENUS = [
  '/admin/Home',
  '/admin/Petitions',
  '/admin/Reports',
  '/admin/Notifications',
  '/admin/WorkflowConfig',
  '/admin/Identity/Users',
  '/admin/Catalog/PetitionCategories',
];

const created = [];
const results = [];

function add(id, status, thucTe, bangChung) {
  results.push({ id, status, thucTe, bangChung, at: new Date().toISOString() });
  const icon = status === 'PASS' ? '✓' : status === 'FAIL' ? '✗' : '·';
  console.log(`${icon} ${id.padEnd(10)} ${status.padEnd(8)} ${thucTe}`);
}

function signal404(url, text, status) {
  const blob = `${url || ''} ${text || ''}`;
  if (status === 404) return 'HTTP404';
  if (/httpStatusCode=404/i.test(blob)) return 'query404';
  if (/không tồn tại/i.test(blob)) return 'khongTonTai';
  return null;
}

async function grantedPerms(admin, role) {
  const r = await admin.json(
    'GET',
    `/api/permission-management/permissions?providerName=R&providerKey=${encodeURIComponent(role)}`,
  );
  const granted = [];
  for (const g of r.data?.groups || []) {
    for (const p of g.permissions || []) if (p.isGranted) granted.push(p.name);
  }
  return granted.sort();
}

function diffSets(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  return {
    onlyA: a.filter((x) => !B.has(x)),
    onlyB: b.filter((x) => !A.has(x)),
  };
}

async function createHs(admin, { level = 'XA', ward = WARD_XA, suffix = 'pq09' } = {}) {
  const pg = await admin.get('/admin/Petitions/CreateManual');
  const html = await pg.text();
  const fields = parseForm(html);
  const token = extractToken(html);
  const payload = {};
  for (const [name, f] of Object.entries(fields)) {
    if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
    payload[name] = f.value ?? '';
  }
  for (const [name, f] of Object.entries(fields)) {
    if (f.type !== 'select' || payload[name]) continue;
    const opt = f.options.find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(o.text.trim()));
    if (opt) payload[name] = opt.value;
  }
  const lv =
    fields['Input.HandlingLevel']?.options?.find((o) => o.value === level) ||
    fields['Input.HandlingLevel']?.options?.find((o) =>
      level === 'TINH' ? /tỉnh/i.test(o.text) : /xã|phường/i.test(o.text),
    );
  if (lv) payload['Input.HandlingLevel'] = lv.value;
  const sit = fields['Input.SituationStatus']?.options?.find((o) => /mới tiếp nhận/i.test(o.text));
  if (sit) payload['Input.SituationStatus'] = sit.value;
  if (level === 'XA' && fields['Input.AreaWardId']) {
    const wd = fields['Input.AreaWardId'].options.find((o) =>
      o.text.toLowerCase().includes(ward.toLowerCase()),
    );
    if (wd) payload['Input.AreaWardId'] = wd.value;
  }
  Object.assign(payload, {
    'Input.SenderFullName': `${MARK} Sender`,
    'Input.SenderPhone': '0900555666',
    'Input.SenderEmail': `pq09-${STAMP}@example.com`,
    'Input.SenderAddress': MARK,
    'Input.Content': `${MARK}-PQ09-${suffix}-${STAMP}`,
    'Input.Proposal': MARK,
    'Input.SourceNote': MARK,
    'Input.InternalNote': MARK,
    __RequestVerificationToken: token,
  });
  const aud = fields['Input.CitizenAudienceIds']?.options?.find((o) => o.value && !/chọn/i.test(o.text));
  const fd = new FormData();
  for (const [k, v] of Object.entries(payload)) {
    if (k === 'Input.CitizenAudienceIds') continue;
    fd.append(k, v ?? '');
  }
  if (aud) fd.append('Input.CitizenAudienceIds', aud.value);
  const res = await admin.request('/admin/Petitions/CreateManual', {
    method: 'POST',
    headers: { Referer: `${BASE}/admin/Petitions/CreateManual` },
    body: fd,
  });
  const body = await res.text();
  const id = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i)?.[1];
  const code = body.replace(/<[^>]+>/g, ' ').match(/KN-\d{8}-[A-Z0-9]+/)?.[0];
  const row = { id, code, suffix, level, ward, status: res.status };
  if (id) created.push(row);
  return row;
}

async function deleteHs(admin, id) {
  if (!id) return false;
  const d = await admin.get(`/admin/Petitions/Detail/${id}`);
  if (isDenied(d) || d.status === 404) return true;
  const text = await d.text();
  if (!text.includes(MARK)) return false;
  const r = await admin.json('DELETE', `/api/app/petition/${id}`);
  return r.status === 204 || r.status === 200;
}

async function loginPage(page, user, pass) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(900);
}

async function openDetail(page, id) {
  await page.goto(`${BASE}/admin/Petitions/Detail/${id}`, {
    waitUntil: 'domcontentloaded',
    timeout: 45000,
  });
  await page.waitForTimeout(1200);
  const url = page.url();
  const text = await page.locator('body').innerText();
  const buttons = await page.evaluate(() =>
    [...document.querySelectorAll('button, a.btn')]
      .map((b) => (b.innerText || '').trim().replace(/\s+/g, ' '))
      .filter(Boolean)
      .slice(0, 60),
  );
  const sig = signal404(url, text, null);
  return {
    url,
    text,
    buttons,
    is404: !!sig,
    signal: sig,
    step: (text.match(/Bước hiện tại\s*\n?\s*([^\n]+)/i) || [])[1]?.trim() || null,
    holding: (text.match(/Đơn vị đang (?:xử lý|giữ)\s*\n?\s*([^\n]+)/i) || [])[1]?.trim() || null,
  };
}

async function clickText(page, s) {
  await page.evaluate((t) => {
    const el = [...document.querySelectorAll('button, a.btn')].find((e) =>
      (e.innerText || '').replace(/\s+/g, ' ').includes(t),
    );
    el?.click();
  }, s);
  await page.waitForTimeout(1100);
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('button:visible').filter({ hasText: /^Đóng$|^Hủy$|Close/i }).first().click({ timeout: 800 }).catch(() => {});
  await page.waitForTimeout(400);
}

async function banGuiMttq(page, hsId) {
  let ban = await openDetail(page, hsId);
  if (ban.buttons.some((b) => /Tiếp nhận/i.test(b) && !/Hủy tiếp nhận/i.test(b))) {
    await clickText(page, 'Tiếp nhận');
    await page.locator('button:visible').filter({ hasText: /^Xác nhận$/ }).first().click({ timeout: 2500 }).catch(() => {});
    await page.waitForTimeout(1200);
    await closeModal(page);
    ban = await openDetail(page, hsId);
  }
  if (!ban.buttons.some((b) => /Gửi MTTQ phân loại/i.test(b))) {
    return { ok: false, reason: 'no-send-btn', ban };
  }
  await clickText(page, 'Gửi MTTQ phân loại');
  await page.locator('button:visible').filter({ hasText: /^Xác nhận$|Xác nhận chuyển/ }).first().click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(2000);
  await closeModal(page);
  ban = await openDetail(page, hsId);
  return { ok: true, ban };
}

async function httpScreens(client, urls) {
  const ok = [];
  for (const u of urls) {
    const r = await client.get(u);
    const denied = isDenied(r) || r.status === 401 || r.status === 403 || r.status === 404;
    if (!denied && r.status < 400) ok.push(u);
  }
  return ok.sort();
}

const admin = new Client('pq09-admin');
if (!(await admin.login('admin', ADMIN_PASS)).ok) {
  console.error('admin login fail');
  process.exit(1);
}
console.log(`Môi trường: ${BASE}`);
console.log(`OUT: ${OUT}\n`);

// ── PQ-09.1 ──
{
  const r = await admin.json('GET', '/api/identity/roles?MaxResultCount=200');
  const names = (r.data?.items || []).map((x) => x.name);
  const hasXa = names.includes('BAN_DAN_CHU_XA_PHUONG');
  const hasTinh = names.includes('BAN_DAN_CHU_TINH');
  const bc = `n=${names.length} banXa=${hasXa} banTinh=${hasTinh}`;
  if (hasXa && hasTinh) add('PQ-09.1', 'PASS', `đủ 2 role Ban · tổng ${names.length}`, bc);
  else add('PQ-09.1', 'FAIL', `thiếu Ban xa=${hasXa} tinh=${hasTinh}`, bc);
}

// ── PQ-09.2 ──
{
  const banXa = await grantedPerms(admin, 'BAN_DAN_CHU_XA_PHUONG');
  const mttqXa = await grantedPerms(admin, 'MTTQ_XA_PHUONG');
  const banTinh = await grantedPerms(admin, 'BAN_DAN_CHU_TINH');
  const mttqTinh = await grantedPerms(admin, 'MTTQ_TINH');
  const dx = diffSets(banXa, mttqXa);
  const dt = diffSets(banTinh, mttqTinh);
  const bc = `xa ${banXa.length}≡${mttqXa.length} onlyBan=${dx.onlyA.length} onlyMttq=${dx.onlyB.length} · tinh ${banTinh.length}≡${mttqTinh.length} onlyBan=${dt.onlyA.length} onlyMttq=${dt.onlyB.length}`;
  if (!dx.onlyA.length && !dx.onlyB.length && !dt.onlyA.length && !dt.onlyB.length) {
    add('PQ-09.2', 'PASS', 'Ban ≡ MTTQ cùng cấp', bc);
  } else {
    add(
      'PQ-09.2',
      'FAIL',
      `lệch ma trận xa[${dx.onlyA.slice(0, 3)};${dx.onlyB.slice(0, 3)}] tinh[${dt.onlyA.slice(0, 3)};${dt.onlyB.slice(0, 3)}]`,
      bc,
    );
  }
}

const browser = await chromium.launch({ headless: true });
const bctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await bctx.newPage();

let hsXa = null;

// ── PQ-09.3 ──
{
  hsXa = await createHs(admin, { level: 'XA', ward: WARD_XA, suffix: 'xa' });
  if (!hsXa.id) {
    add('PQ-09.3', 'BLOCKED', `không tạo được HS xã (status ${hsXa.status})`, JSON.stringify(hsXa));
  } else {
    await bctx.clearCookies();
    await loginPage(page, USERS.banXa, QA_PASS);
    const ban = await openDetail(page, hsXa.id);
    await page.screenshot({ path: path.join(OUT, 'pq09-3-ban.png'), fullPage: true });
    await bctx.clearCookies();
    await loginPage(page, USERS.mttqXa, QA_PASS);
    const mttq = await openDetail(page, hsXa.id);
    await page.screenshot({ path: path.join(OUT, 'pq09-3-mttq.png'), fullPage: true });
    const banOk =
      !ban.is404 &&
      /ban dân chủ/i.test(`${ban.step || ''} ${ban.holding || ''} ${ban.text}`) &&
      /đình phong/i.test(ban.holding || ban.text);
    const mttqBlocked = !!mttq.signal;
    const bc = `banOk=${banOk} step=${ban.step} holding=${ban.holding} · mttqSignal=${mttq.signal || 'NONE'} · ${hsXa.code}`;
    if (!banOk) add('PQ-09.3', 'FAIL', `Ban không mở đúng queue Ban/Đình Phong`, bc);
    else if (!mttqBlocked) add('PQ-09.3', 'FAIL', `MTTQ vẫn mở được khi còn Ban`, bc);
    else add('PQ-09.3', 'PASS', `Ban mở · MTTQ ${mttq.signal}`, bc);
  }
}

// ── PQ-09.5 (dùng HS của 09.3) ──
{
  const r3 = results.find((x) => x.id === 'PQ-09.3');
  if (!hsXa?.id || r3?.status === 'BLOCKED') {
    add('PQ-09.5', 'BLOCKED', 'không có HS từ PQ-09.3', null);
  } else {
    await bctx.clearCookies();
    await loginPage(page, USERS.banXa, QA_PASS);
    const sent = await banGuiMttq(page, hsXa.id);
    if (!sent.ok) {
      add(
        'PQ-09.5',
        'BLOCKED',
        'không thấy nút Gửi MTTQ phân loại',
        `step=${sent.ban.step} btns=${sent.ban.buttons.filter((b) => /tiếp|gửi|mttq|biên/i.test(b)).join('|')}`,
      );
    } else {
      const ban = sent.ban;
      await page.screenshot({ path: path.join(OUT, 'pq09-5-ban-after.png'), fullPage: true });
      const stillSend = ban.buttons.some((b) => /Gửi MTTQ phân loại/i.test(b));
      const stillTiep = ban.buttons.some((b) => /^Tiếp nhận$/i.test(b) || (b === 'Tiếp nhận'));
      const banLost = !stillSend && !stillTiep && !ban.buttons.some((b) => /^Biên soạn/i.test(b));
      await bctx.clearCookies();
      await loginPage(page, USERS.mttqXa, QA_PASS);
      const mttq = await openDetail(page, hsXa.id);
      await page.screenshot({ path: path.join(OUT, 'pq09-5-mttq.png'), fullPage: true });
      const mttqOk =
        !mttq.is404 &&
        /mttq/i.test(`${mttq.step || ''} ${mttq.holding || ''} ${mttq.text}`) &&
        /(tiếp nhận|phân loại)/i.test(`${mttq.step || ''} ${mttq.text}`);
      const bc = `banLostMain=${banLost} stillSend=${stillSend} · mttqOk=${mttqOk} step=${mttq.step} holding=${mttq.holding} · ${hsXa.code}`;
      const loi = [];
      if (!banLost || stillSend) loi.push('Ban vẫn còn nút xử lý chính/gửi');
      if (!mttqOk) loi.push('MTTQ chưa mở đúng bước phân loại');
      if (loi.length) add('PQ-09.5', 'FAIL', loi.join(' | '), bc);
      else add('PQ-09.5', 'PASS', 'Ban mất xử lý · MTTQ mở · gửi ✗', bc);
    }
  }
}

// ── PQ-09.4 ──
{
  const hsT = await createHs(admin, { level: 'TINH', suffix: 'tinh' });
  if (!hsT.id) {
    add('PQ-09.4', 'BLOCKED', `không tạo được HS tỉnh (status ${hsT.status})`, JSON.stringify(hsT));
  } else {
    await bctx.clearCookies();
    await loginPage(page, USERS.banTinh, QA_PASS);
    const ban = await openDetail(page, hsT.id);
    await page.screenshot({ path: path.join(OUT, 'pq09-4-ban.png'), fullPage: true });
    await bctx.clearCookies();
    await loginPage(page, USERS.mttqTinh, QA_PASS);
    const mttq = await openDetail(page, hsT.id);
    await page.screenshot({ path: path.join(OUT, 'pq09-4-mttq.png'), fullPage: true });
    const banOk =
      !ban.is404 && /ban dân chủ/i.test(`${ban.step || ''} ${ban.holding || ''} ${ban.text}`);
    const mttqBlocked = !!mttq.signal;
    const bc = `banOk=${banOk} step=${ban.step} holding=${ban.holding} · mttqSignal=${mttq.signal || 'NONE'} · ${hsT.code}`;
    if (!banOk) add('PQ-09.4', 'FAIL', 'Ban tỉnh không mở đúng', bc);
    else if (!mttqBlocked) add('PQ-09.4', 'FAIL', 'MTTQ tỉnh vẫn mở khi còn Ban', bc);
    else add('PQ-09.4', 'PASS', `Ban tỉnh mở · MTTQ ${mttq.signal}`, bc);
    const del = await deleteHs(admin, hsT.id);
    if (!del) console.log('⚠ cleanup HS tỉnh thất bại', hsT.code);
    else created.splice(created.findIndex((c) => c.id === hsT.id), 1);
  }
}

// ── PQ-09.6 ──
{
  const hsO = await createHs(admin, { level: 'XA', ward: WARD_OTHER, suffix: 'other' });
  if (!hsO.id) {
    add('PQ-09.6', 'BLOCKED', `không tạo HS địa bàn ${WARD_OTHER}`, JSON.stringify(hsO));
  } else {
    await bctx.clearCookies();
    await loginPage(page, 'admin', ADMIN_PASS);
    const adminView = await openDetail(page, hsO.id);
    const holding = adminView.holding || '';
    const holdingOk = /ban dân chủ/i.test(holding) && !/đình phong/i.test(holding);
    await page.screenshot({ path: path.join(OUT, 'pq09-6-admin.png'), fullPage: true });
    if (!holdingOk) {
      add(
        'PQ-09.6',
        'BLOCKED',
        `holding không phải Ban xã khác: ${holding || '(trống)'} · step=${adminView.step}`,
        `code=${hsO.code} ward=${WARD_OTHER}`,
      );
    } else {
      await bctx.clearCookies();
      await loginPage(page, USERS.banXa, QA_PASS);
      await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing`, {
        waitUntil: 'domcontentloaded',
      });
      await page.waitForTimeout(1000);
      const listText = await page.locator('body').innerText();
      const inList = hsO.code && listText.includes(hsO.code);
      const d = await openDetail(page, hsO.id);
      await page.screenshot({ path: path.join(OUT, 'pq09-6-ban-dp.png'), fullPage: true });
      const bc = `holding=${holding} inList=${inList} signal=${d.signal || 'NONE'} · ${hsO.code}`;
      if (inList || !d.signal) add('PQ-09.6', 'FAIL', 'Ban Đình Phong vẫn thấy/mở HS Ban xã khác', bc);
      else add('PQ-09.6', 'PASS', `không thấy · Detail ${d.signal}`, bc);
    }
    const del = await deleteHs(admin, hsO.id);
    if (!del) console.log('⚠ cleanup HS other thất bại', hsO.code);
    else {
      const i = created.findIndex((c) => c.id === hsO.id);
      if (i >= 0) created.splice(i, 1);
    }
  }
}

// ── PQ-09.7 ──
{
  const banC = new Client('pq09-ban');
  const mttqC = new Client('pq09-mttq');
  const okBan = (await banC.login(USERS.banXa, QA_PASS)).ok;
  const okM = (await mttqC.login(USERS.mttqXa, QA_PASS)).ok;
  if (!okBan || !okM) {
    add('PQ-09.7', 'BLOCKED', `login ban=${okBan} mttq=${okM}`, null);
  } else {
    const a = await httpScreens(banC, MENUS);
    const b = await httpScreens(mttqC, MENUS);
    const bc = `ban=[${a.join(',')}] mttq=[${b.join(',')}]`;
    if (JSON.stringify(a) === JSON.stringify(b)) add('PQ-09.7', 'PASS', `cùng ${a.length} màn`, bc);
    else add('PQ-09.7', 'FAIL', 'bộ màn lệch', bc);
  }
}

// ── Cleanup HS xã chuỗi 09.3/09.5 ──
if (hsXa?.id) {
  const del = await deleteHs(admin, hsXa.id);
  console.log(del ? `✓ dọn ${hsXa.code}` : `⚠ dọn thất bại ${hsXa.code}`);
  const i = created.findIndex((c) => c.id === hsXa.id);
  if (i >= 0 && del) created.splice(i, 1);
}

// Sweeper residual
for (const p of [...created]) {
  const del = await deleteHs(admin, p.id);
  console.log(del ? `✓ sweeper ${p.code}` : `⚠ sweeper fail ${p.code}`);
}

await browser.close();

const dem = (s) => results.filter((x) => x.status === s).length;
const report = [
  '# PQ-09 Ban DC — kết quả chạy',
  '',
  `- **URL:** ${BASE}`,
  `- **Thời điểm:** ${new Date().toISOString()}`,
  `- **Tài khoản:** ban-xa / ban-tinh / mttq-xa-a / mttq-tinh (alias)`,
  `- **Tạo data:** MTTQ_ALLOW_CREATE=1 · prefix ${MARK}`,
  '',
  `**PASS ${dem('PASS')} · FAIL ${dem('FAIL')} · BLOCKED ${dem('BLOCKED')}**`,
  '',
  '| ID | Status | Thực tế | Bằng chứng |',
  '|---|---|---|---|',
  ...results.map(
    (r) =>
      `| ${r.id} | **${r.status}** | ${String(r.thucTe).replace(/\|/g, '/')} | \`${String(r.bangChung || '—').replace(/\|/g, '/')}\` |`,
  ),
  '',
  'Ảnh: `pq09-*.png` cùng thư mục.',
  '',
].join('\n');

fs.writeFileSync(path.join(OUT, 'REPORT.md'), report, 'utf8');
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ base: BASE, results, createdLeft: created }, null, 2), 'utf8');
console.log(`\nPASS ${dem('PASS')} · FAIL ${dem('FAIL')} · BLOCKED ${dem('BLOCKED')}`);
console.log(`Báo cáo: ${path.join(OUT, 'REPORT.md')}`);
