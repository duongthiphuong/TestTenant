/**
 * Probe UAT: trường hthvietteltest — học sinh / máy / ca / giả lập.
 * Không mutate. Không ghi credential.
 * node --use-system-ca projects/SmartAttend/automation/probe-hthviettel-diemdanh.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL_NAME = 'hthvietteltest';
const RUN_ID = `probe-hth-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  if (!admin || !term) throw new Error('Thiếu admin_A hoặc terminal_sim_A');
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}
function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); }
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function shot(page, name) {
  const fp = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}
async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(500);
  if (/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}
async function loginTerm(page, key) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(page.url())) {
    await page.locator('#Key').fill(key);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await page.waitForTimeout(800);
}
async function waitGrid(page, ms = 18000) {
  await page.waitForTimeout(600);
  const start = Date.now();
  while (Date.now() - start < ms) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) {
      const n = await page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
      if (n > 0) return n;
      const empty = await page.getByText(/Không có dữ liệu|Không tìm thấy|Chưa có/i).first().isVisible().catch(() => false);
      if (empty) return 0;
    }
    await page.waitForTimeout(350);
  }
  return page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
}
async function gridRows(page) {
  return page.evaluate(() => {
    const heads = [...document.querySelectorAll('.ant-table-thead th')].map((th) => (th.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const rows = [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => (td.innerText || '').replace(/\s+/g, ' ').trim()),
    );
    const pager = (document.querySelector('.ant-pagination')?.innerText || '').replace(/\s+/g, ' ').trim();
    return { heads, rows, pager };
  });
}
async function allPages(page) {
  const all = [];
  let guard = 0;
  while (guard++ < 30) {
    const g = await gridRows(page);
    all.push(...g.rows);
    const next = page.locator('.ant-pagination-next:not(.ant-pagination-disabled)');
    if (!(await next.isVisible().catch(() => false))) break;
    const disabled = await next.getAttribute('aria-disabled').catch(() => 'true');
    if (disabled === 'true') break;
    await next.click();
    await waitGrid(page, 10000);
  }
  const g = await gridRows(page);
  return { heads: g.heads, pager: g.pager, rows: all };
}
function maskName(s) {
  const t = String(s || '').trim();
  if (!t || t === '—') return t;
  return t.slice(0, 1) + '***';
}

xacNhanDungHe(BASE, 'https://i-attendance.ddns.net/sgddtlangson');
ensureDir(OUT);
const cred = loadCred();
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.user });
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = { runId: RUN_ID, vt, schoolWanted: SCHOOL_NAME, steps: {} };

try {
  await loginWeb(web, cred.user, cred.pass);
  const dash = await pageText(web);
  out.steps.login = {
    url: web.url(),
    version: (dash.match(/v[\d.]+/) || [])[0] || '',
    hasOverview: /TỔNG QUAN/.test(dash),
    dashSlice: dash.slice(0, 400),
  };
  await shot(web, '01-dashboard');

  const top = web.locator('.ant-layout-header .ant-select, header .ant-select').first();
  await top.click();
  await web.waitForTimeout(400);
  const schools = await web.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts();
  out.steps.schools = schools.map((s) => s.replace(/\s+/g, ' ').trim());
  const hit = out.steps.schools.find((s) => s.toLowerCase().includes(SCHOOL_NAME.toLowerCase()));
  if (!hit) {
    out.steps.pick = { ok: false, reason: 'không thấy trường trên dropdown' };
    await shot(web, '02-schools');
  } else {
    await web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL_NAME }).first().click({ force: true });
    await web.waitForTimeout(1000);
    const picked = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
    out.steps.pick = { ok: picked.toLowerCase().includes(SCHOOL_NAME.toLowerCase()), picked, option: hit };
    await shot(web, '02-picked');
  }

  await web.goto(`${BASE}/khai-bao/hoc-sinh`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitGrid(web);
  const hs = await allPages(web);
  out.steps.students = {
    heads: hs.heads,
    pager: hs.pager,
    count: hs.rows.length,
    rows: hs.rows.map((r) => ({
      code: r[0] || '',
      nameMasked: maskName(r[1]),
      pin: r[2] || '',
      nameOnDevice: maskName(r[3]),
      card: r[4] || '',
      year: r[5] || '',
      klass: r[6] || '',
      face: r[7] || '',
      status: r[8] || '',
      synced: r[9] || '',
      rawLen: r.length,
      rawHead: r.slice(0, 10).map((c, i) => (i === 1 || i === 3 ? maskName(c) : c)),
    })),
  };
  await shot(web, '03-hoc-sinh');

  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitGrid(web);
  const tb = await allPages(web);
  out.steps.devices = { heads: tb.heads, pager: tb.pager, count: tb.rows.length, rows: tb.rows };
  await shot(web, '04-thiet-bi');

  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitGrid(web);
  const ca = await allPages(web);
  out.steps.shifts = { heads: ca.heads, pager: ca.pager, count: ca.rows.length, rows: ca.rows };
  await shot(web, '05-ca');

  await web.goto(`${BASE}/khai-bao/danh-muc`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitGrid(web);
  const dm = await allPages(web);
  out.steps.catalog = { heads: dm.heads, pager: dm.pager, count: dm.rows.length, rows: dm.rows.slice(0, 40) };
  await shot(web, '06-danh-muc');

  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitGrid(web);
  const ls = await gridRows(web);
  out.steps.history = {
    heads: ls.heads,
    pager: ls.pager,
    count: ls.rows.length,
    sample: ls.rows.slice(0, 8).map((r) => r.map((c, i) => (i === 1 ? maskName(c) : c))),
  };
  await shot(web, '07-lich-su');

  await loginTerm(term, cred.termKey);
  const termTxt = await pageText(term);
  out.steps.terminals = {
    url: term.url(),
    loggedIn: /Máy|Terminal|SenseFace|Tạo máy/i.test(termTxt),
    slice: termTxt.slice(0, 800),
  };
  await shot(term, '08-terminals');
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
  try { await shot(web, '99-error-web'); } catch {}
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  const md = [
    khoiMarkdown(vt),
    `# Probe trường ${SCHOOL_NAME}`,
    `- Run: ${RUN_ID}`,
    `- Pick: ${JSON.stringify(out.steps.pick || {})}`,
    `- HS: ${out.steps.students?.count ?? '?'}`,
    `- TB: ${out.steps.devices?.count ?? '?'}`,
    `- Ca: ${out.steps.shifts?.count ?? '?'}`,
    `- Lỗi: ${out.error || '(không)'}`,
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'PROBE.md'), md);
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    out: OUT,
    login: out.steps.login?.hasOverview,
    version: out.steps.login?.version,
    pick: out.steps.pick,
    students: out.steps.students?.count,
    devices: out.steps.devices?.count,
    shifts: out.steps.shifts?.count,
    history: out.steps.history?.count,
    terminals: out.steps.terminals?.loggedIn,
    error: out.error || null,
  }, null, 2));
}
