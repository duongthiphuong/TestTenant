/**
 * Canary giờ máy hiện tại vs giờ lùi — PIN 1000, mặt.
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
const RUN_ID = `canary-hth-live-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = { runId: RUN_ID };

async function openGiaLap() {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(600);
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(800);
  await term.getByText('Giả lập', { exact: true }).click();
  await term.waitForTimeout(500);
}
async function punch({ at, state }) {
  await openGiaLap();
  await term.locator('input[name="pin"][list="pinList"]').fill(PIN);
  await term.locator('select[name="verifyMode"]').selectOption({ label: 'Khuôn mặt' });
  await term.locator('select[name="state"]').selectOption({ label: state });
  const inp = term.locator('input[name="at"]');
  if (at) {
    await inp.evaluate((el, v) => {
      el.step = '1';
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, at);
  } else {
    await inp.evaluate((el) => {
      el.value = '';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  const filled = await inp.inputValue();
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(1200);
  const msg = (await pageText(term)).match(/Đã ghi lượt[^.]{0,80}|PIN [^.]{0,60}|chưa đăng ký[^.]{0,40}/);
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(1500);
  await term.getByText('Đẩy log ngay').first().click().catch(() => {});
  await term.waitForTimeout(2000);
  return { at: at || '(giờ máy)', state, filled, msg: msg ? msg[0] : '' };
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
  return web.evaluate(() =>
    [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()),
  );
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

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const tnow = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  out.clock = { today, tnow };

  out.pLiveBlank = await punch({ at: '', state: 'Vào' });
  await term.screenshot({ path: path.join(OUT, 'punch-live.png') });
  await web.waitForTimeout(8000);
  out.hToday1 = await history('24/12/2026', '24/12/2026');
  await web.screenshot({ path: path.join(OUT, 'hist-today-1.png') });

  out.pBack22 = await punch({ at: '2026-12-22T08:00:00', state: 'Vào' });
  await term.screenshot({ path: path.join(OUT, 'punch-2212.png') });
  await web.waitForTimeout(8000);
  out.h22 = await history('22/12/2026', '22/12/2026');
  await web.screenshot({ path: path.join(OUT, 'hist-2212.png') });

  out.hWide = await history('01/06/2025', '24/12/2026');
  await web.screenshot({ path: path.join(OUT, 'hist-wide.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'CANARY.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify(out, null, 2));
}
