/**
 * Probe 2: danh sách HS trường hthvietteltest + máy giả lập serial 8465561899
 * node --use-system-ca projects/SmartAttend/automation/probe-hthviettel-hs.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '91828678';
const SERIAL = '8465561899';
const RUN_ID = `probe-hth-hs-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}
function maskName(s) {
  const t = String(s || '').trim();
  if (!t || t === '—') return t;
  return t.slice(0, 1) + '***';
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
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
async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return '';
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL) || cur.toLowerCase().includes('hthvietteltest')) return cur;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(900);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}
async function waitGrid(page, ms = 25000) {
  await page.waitForTimeout(800);
  const start = Date.now();
  while (Date.now() - start < ms) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    const n = await page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
    if (!spin && n > 0) return n;
    const empty = await page.getByText(/Không có dữ liệu|Không tìm thấy|Chưa có/i).first().isVisible().catch(() => false);
    if (!spin && empty) return 0;
    await page.waitForTimeout(400);
  }
  return page.locator('.ant-table-tbody .ant-table-row').count().catch(() => 0);
}
async function allPages(page) {
  const heads = await page.evaluate(() =>
    [...document.querySelectorAll('.ant-table-thead th')].map((th) => (th.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean),
  );
  const rows = [];
  for (let p = 0; p < 20; p++) {
    const chunk = await page.evaluate(() =>
      [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) =>
        [...tr.querySelectorAll('td')].map((td) => (td.innerText || '').replace(/\s+/g, ' ').trim()),
      ),
    );
    rows.push(...chunk);
    const next = page.locator('.ant-pagination-next:not(.ant-pagination-disabled) button, li.ant-pagination-next:not(.ant-pagination-disabled)');
    const can = await next.first().isVisible().catch(() => false);
    const dis = await page.locator('.ant-pagination-next').getAttribute('aria-disabled').catch(() => 'true');
    if (!can || dis === 'true') break;
    await page.locator('.ant-pagination-next').click();
    await waitGrid(page, 12000);
  }
  const pager = await page.locator('.ant-pagination').innerText().catch(() => '');
  return { heads, rows, pager: pager.replace(/\s+/g, ' ').trim() };
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = { runId: RUN_ID };

try {
  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);

  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await pickSchool(web);
  const n = await waitGrid(web);
  await web.screenshot({ path: path.join(OUT, 'hs.png') });
  const hs = await allPages(web);
  const mapped = hs.rows.map((r) => ({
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
    cols: r.length,
  }));
  const withPin = mapped.filter((x) => x.pin && x.pin !== '—' && /\d/.test(x.pin));
  const withFace = mapped.filter((x) => /có|đã|1/i.test(x.face) && !/chưa|không|0/i.test(x.face));
  out.students = {
    url: web.url(),
    firstWait: n,
    heads: hs.heads,
    pager: hs.pager,
    count: mapped.length,
    withPin: withPin.length,
    withFaceGuess: withFace.length,
    pinSample: withPin.slice(0, 8).map((x) => ({ code: x.code, pin: x.pin, face: x.face, klass: x.klass, status: x.status })),
    faceSample: mapped.filter((x) => x.face && x.face !== '—').slice(0, 8),
    statusCount: mapped.reduce((a, x) => { a[x.status || '(trống)'] = (a[x.status || '(trống)'] || 0) + 1; return a; }, {}),
    faceCount: mapped.reduce((a, x) => { a[x.face || '(trống)'] = (a[x.face || '(trống)'] || 0) + 1; return a; }, {}),
    klassCount: mapped.reduce((a, x) => { a[x.klass || '(trống)'] = (a[x.klass || '(trống)'] || 0) + 1; return a; }, {}),
    all: mapped,
  };

  await web.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await waitGrid(web, 12000);
  await web.screenshot({ path: path.join(OUT, 'lich-hoc.png') });
  out.calendar = (await pageText(web)).slice(0, 1200);

  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await term.waitForTimeout(800);
  const search = term.locator('input[placeholder*="Tìm"], input[type="search"]').first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill(SERIAL);
    await term.waitForTimeout(800);
  }
  await term.screenshot({ path: path.join(OUT, 'term-search.png') });
  const termRows = await term.evaluate(() =>
    [...document.querySelectorAll('table tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()),
  );
  out.terminals = {
    foundSerial: termRows.some((r) => r.includes(SERIAL)),
    rows: termRows,
    pageSlice: (await pageText(term)).slice(0, 1500),
  };

  if (out.terminals.foundSerial) {
    const link = term.locator('a, button').filter({ hasText: SERIAL }).first();
    if (await link.isVisible().catch(() => false)) {
      await link.click();
      await term.waitForTimeout(1000);
    } else {
      const row = term.locator('tr').filter({ hasText: SERIAL }).first();
      await row.locator('a').first().click().catch(() => {});
      await term.waitForTimeout(1000);
    }
    await term.screenshot({ path: path.join(OUT, 'term-machine.png') });
    out.machine = { url: term.url(), slice: (await pageText(term)).slice(0, 1500) };
    const usersTab = term.locator('a, button, .nav-link').filter({ hasText: /Người dùng|Users/i }).first();
    if (await usersTab.isVisible().catch(() => false)) {
      await usersTab.click();
      await term.waitForTimeout(800);
      await term.screenshot({ path: path.join(OUT, 'term-users.png') });
      const urows = await term.evaluate(() =>
        [...document.querySelectorAll('table tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()),
      );
      out.machineUsers = { count: urows.length, sample: urows.slice(0, 15) };
    }
  }
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    students: out.students?.count,
    withPin: out.students?.withPin,
    heads: out.students?.heads,
    faceCount: out.students?.faceCount,
    klassCount: out.students?.klassCount,
    pinSample: out.students?.pinSample,
    serialFound: out.terminals?.foundSerial,
    machineUsers: out.machineUsers?.count,
    error: out.error || null,
    out: OUT,
  }, null, 2));
}
