/**
 * Canary 2: mặt PIN 1000 ngày 23/12/2026 + kiểm log máy / lịch sử / chưa ánh xạ / giây.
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
const DATE = '2026-12-21';
const TIME = '07:06:59';
const RUN_ID = `canary-hth2-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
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
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = { runId: RUN_ID, date: DATE, time: TIME };

try {
  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);

  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(700);
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(500); }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(900);
  await term.locator('a, button, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(500);

  const atMeta = await term.evaluate(() => {
    const el = document.querySelector('input[name="at"]');
    return el ? { type: el.type, step: el.step, value: el.value } : null;
  });
  out.atMeta = atMeta;

  await term.locator('input[name="pin"][list="pinList"]').fill(PIN);
  await term.locator('select[name="verifyMode"]').selectOption({ label: 'Khuôn mặt' });
  await term.locator('select[name="state"]').selectOption({ label: 'Vào' });
  const at = `${DATE}T${TIME}`;
  await term.locator('input[name="at"]').evaluate((el, v) => {
    el.step = '1';
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, at);
  out.filled = await term.locator('input[name="at"]').inputValue();
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(1500);
  out.toastAfterPunch = (await pageText(term)).slice(0, 400);
  await term.screenshot({ path: path.join(OUT, 'punch.png') });
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(2500);
  await term.locator('button').filter({ hasText: /Đẩy log ngay/ }).first().click().catch(() => {});
  await term.waitForTimeout(2500);

  await term.locator('a, button, .nav-link').filter({ hasText: /Lượt điểm danh/ }).first().click();
  await term.waitForTimeout(1000);
  out.machineLogs = await term.evaluate(() =>
    [...document.querySelectorAll('table tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()).slice(0, 12),
  );
  await term.screenshot({ path: path.join(OUT, 'machine-logs.png') });

  async function hist(dmy) {
    await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
    await pickSchool(web);
    await web.waitForTimeout(700);
    for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc']) {
      const inp = web.locator(`input[placeholder="${ph}"]`).first();
      await inp.click({ force: true });
      await inp.fill(dmy);
      await inp.press('Enter').catch(() => {});
    }
    const search = web.locator('input[placeholder*="Mã"]').first();
    if (await search.isVisible().catch(() => false)) await search.fill('hthvietteltest-00-70');
    await web.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click().catch(() => {});
    await web.waitForTimeout(1600);
    const rows = await web.evaluate(() =>
      [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()),
    );
    const empty = await web.getByText(/Không tìm thấy|Chưa có điểm danh/i).first().isVisible().catch(() => false);
    return { dmy, rows, empty, slice: (await pageText(web)).slice(0, 500) };
  }

  out.h2025 = await hist('02/06/2025');
  await web.screenshot({ path: path.join(OUT, 'hist-2025.png') });
  out.h2026 = { rows: [] };
  for (let i = 0; i < 15; i++) {
    out.h2026 = await hist('21/12/2026');
    if (out.h2026.rows.some((r) => /07:06/.test(r))) break;
    await web.waitForTimeout(4000);
  }
  await web.screenshot({ path: path.join(OUT, 'hist-2026.png') });

  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1200);
  out.unmap = (await pageText(web)).slice(0, 600);
  await web.screenshot({ path: path.join(OUT, 'unmap.png') });

  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(700);
  await web.locator('button').filter({ hasText: /Xóa lọc/ }).first().click().catch(() => {});
  await web.waitForTimeout(1200);
  out.histNoFilter = {
    rows: await web.evaluate(() =>
      [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()).slice(0, 8),
    ),
    slice: (await pageText(web)).slice(0, 500),
  };
  await web.screenshot({ path: path.join(OUT, 'hist-nofilter.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'CANARY.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    atMeta: out.atMeta,
    filled: out.filled,
    machineLogs: out.machineLogs,
    h2025: out.h2025,
    h2026: out.h2026,
    unmap: out.unmap,
    histNoFilter: out.histNoFilter,
    error: out.error || null,
    out: OUT,
  }, null, 2));
}
