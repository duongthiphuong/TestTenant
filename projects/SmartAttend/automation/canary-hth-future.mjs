/**
 * Canary tiếp: roster theo ngày + punch ngày tương lai + ADMS.
 * node --use-system-ca projects/SmartAttend/automation/canary-hth-future.mjs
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
const PIN = '1000';
const RUN_ID = `canary-hth-future-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}
function maskRow(s) {
  return String(s || '').replace(/Bùi Hữu Hải/g, 'HS-00-70').replace(/Bùi Hữu Thành/g, 'HS-khac');
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(400);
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
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return cur;
  await top.click();
  await page.waitForTimeout(300);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = { runId: RUN_ID, url: BASE, school: SCHOOL };

async function openDevice() {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(600);
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(800);
}
async function punch({ at, state }) {
  await openDevice();
  await term.getByText('Giả lập', { exact: true }).click();
  await term.waitForTimeout(500);
  await term.locator('input[name="pin"][list="pinList"]').fill(PIN);
  await term.locator('select[name="verifyMode"]').selectOption({ label: 'Khuôn mặt' });
  await term.locator('select[name="state"]').selectOption({ label: state });
  const inp = term.locator('input[name="at"]');
  await inp.evaluate((el, v) => {
    el.step = '1';
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, at);
  const filled = await inp.inputValue();
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(1200);
  const toast = (await pageText(term)).match(/Đã ghi lượt[^.]{0,80}/);
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(1500);
  await term.getByText('Đẩy log ngay').first().click().catch(() => {});
  await term.waitForTimeout(2500);
  return { at, state, filled, toast: toast ? toast[0] : '' };
}
async function history(from, to) {
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(700);
  for (const [ph, v] of [['Ngày bắt đầu', from], ['Ngày kết thúc', to]]) {
    const inp = web.locator(`input[placeholder="${ph}"]`).first();
    await inp.click({ force: true });
    await inp.fill(v);
    await inp.press('Enter').catch(() => {});
  }
  await web.keyboard.press('Escape').catch(() => {});
  await web.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click();
  await web.waitForTimeout(1600);
  const body = await pageText(web);
  const kpi = {
    tong: (body.match(/Tổng học sinh\s+(\d+)/i) || [])[1] || null,
    da: (body.match(/Đã điểm danh\s+(\d+)/i) || [])[1] || null,
    chua: (body.match(/Chưa điểm danh\s+(\d+)/i) || [])[1] || null,
  };
  const rows = await web.evaluate(() =>
    [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()),
  );
  return { from, to, kpi, rows: rows.map(maskRow), empty: rows.length === 0 };
}

try {
  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);

  out.roster = {};
  for (const d of ['21/12/2026', '22/12/2026', '23/12/2026', '24/12/2026', '05/01/2027']) {
    out.roster[d] = await history(d, d);
    await web.screenshot({ path: path.join(OUT, `hist-${d.replace(/\//g, '')}.png`) });
  }

  await openDevice();
  await term.locator('a, button, .nav-link').filter({ hasText: /Lượt điểm danh/ }).first().click();
  await term.waitForTimeout(1000);
  out.machineLogs = await term.evaluate(() =>
    [...document.querySelectorAll('table tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()).slice(0, 16),
  );
  await term.screenshot({ path: path.join(OUT, 'machine-logs.png') });

  await term.getByText('Nhật ký ADMS', { exact: true }).click();
  await term.waitForTimeout(1000);
  out.adms = await term.evaluate(() =>
    [...document.querySelectorAll('table tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()).slice(0, 20),
  );
  await term.screenshot({ path: path.join(OUT, 'adms.png') });

  out.pFuture = await punch({ at: '2027-01-05T08:00:00', state: 'Vào' });
  await term.screenshot({ path: path.join(OUT, 'punch-future.png') });
  await web.waitForTimeout(10000);
  out.hFuture = await history('05/01/2027', '05/01/2027');
  await web.screenshot({ path: path.join(OUT, 'hist-future.png') });

  out.h22recheck = await history('22/12/2026', '22/12/2026');
  out.h21recheck = await history('21/12/2026', '21/12/2026');
  out.hWide = await history('01/06/2025', '31/01/2027');
  await web.screenshot({ path: path.join(OUT, 'hist-wide.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'CANARY.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    roster: Object.fromEntries(Object.entries(out.roster || {}).map(([k, v]) => [k, { kpi: v.kpi, n: (v.rows || []).length, rows: v.rows }])),
    machineLogs: out.machineLogs,
    adms: (out.adms || []).slice(0, 8),
    pFuture: out.pFuture,
    hFuture: out.hFuture,
    h22: out.h22recheck,
    h21: out.h21recheck,
    hWide: out.hWide,
    error: out.error || null,
  }, null, 2));
}
