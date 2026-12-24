/**
 * Canary điểm danh trường hthvietteltest — HS có sẵn PIN 1000, máy 8465561899.
 * node --use-system-ca projects/SmartAttend/automation/canary-hth-diemdanh.mjs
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
const DATE = '2025-06-02';
const TIME = '07:05:00';
const RUN_ID = `canary-hth-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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
async function toastText(page) {
  return (await page.locator('.ant-message, .ant-notification, .toast, .alert, .toast-body').allTextContents().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ');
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
  if (cur.includes(SCHOOL)) return cur;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(900);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}
async function loginTerm(page, key) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(page.url())) {
    await page.locator('#Key').fill(key);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/Terminals/i, { timeout: 30000 });
  }
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = { runId: RUN_ID, date: DATE, time: TIME, pin: PIN, serial: SERIAL };

try {
  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);
  await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1200);
  const search = web.locator('input[placeholder*="Mã"], input[placeholder*="Tìm"], input[placeholder*="PIN"]').first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill(PIN);
    await web.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click().catch(() => {});
    await web.waitForTimeout(1200);
  }
  const hsRows = await web.evaluate(() =>
    [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => (td.innerText || '').replace(/\s+/g, ' ').trim()),
    ),
  );
  const hsHit = hsRows.find((r) => r.includes(PIN));
  out.student = hsHit
    ? { code: hsHit[1] || hsHit[0], pin: PIN, klass: hsHit[7] || hsHit[6], face: hsHit[8] || hsHit[7] }
    : { found: false, rows: hsRows.slice(0, 3).map((r) => r.slice(0, 6)) };
  await web.screenshot({ path: path.join(OUT, 'hs-pin.png') });

  await loginTerm(term, cred.termKey);
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) {
    await q.fill(SERIAL);
    await term.waitForTimeout(600);
  }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(1000);
  await term.locator('a, button, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(700);
  await term.screenshot({ path: path.join(OUT, 'gialap-form.png') });
  const form = await term.evaluate(() => {
    const modes = [...document.querySelectorAll('select[name="verifyMode"] option')].map((o) => o.textContent.trim());
    const states = [...document.querySelectorAll('select[name="state"] option')].map((o) => o.textContent.trim());
    const pin = document.querySelector('input[name="pin"]');
    const at = document.querySelector('input[name="at"]');
    const unk = document.querySelector('#pfUnknown');
    return {
      modes, states,
      pin: !!pin, at: at ? { type: at.type, value: at.value } : null,
      unknown: unk ? { checked: unk.checked, label: unk.parentElement?.innerText || '' } : null,
      text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 900),
    };
  });
  out.form = form;

  async function tryPunch(modeLabel, tickUnknown) {
    await term.locator('a, button, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click().catch(() => {});
    await term.waitForTimeout(400);
    await term.locator('input[name="pin"][list="pinList"]').fill(PIN);
    await term.locator('select[name="verifyMode"]').selectOption({ label: modeLabel }).catch(async () => {
      await term.locator('select[name="verifyMode"]').selectOption({ index: 0 });
    });
    await term.locator('select[name="state"]').selectOption({ label: 'Vào' });
    const at = `${DATE}T${TIME}`;
    const atInp = term.locator('input[name="at"]');
    await atInp.fill(at).catch(async () => {
      await atInp.evaluate((el, v) => {
        el.value = v;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, at);
    });
    const unk = term.locator('#pfUnknown');
    if (await unk.isVisible().catch(() => false)) {
      if (tickUnknown && !(await unk.isChecked().catch(() => false))) await unk.check();
      if (!tickUnknown && (await unk.isChecked().catch(() => false))) await unk.uncheck();
    }
    await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
    await term.waitForTimeout(1800);
    const toast = await toastText(term);
    const body = await pageText(term);
    await term.locator('#btnFlush').click().catch(() => {});
    await term.waitForTimeout(2000);
    await term.screenshot({ path: path.join(OUT, `punch-${modeLabel}-${tickUnknown ? 'unk' : 'strict'}.png`) });
    return { modeLabel, tickUnknown, toast, body: body.slice(0, 500), filled: await atInp.inputValue().catch(() => '') };
  }

  const modes = form.modes.length ? form.modes : ['Vân tay', 'Khuôn mặt'];
  out.punches = [];
  // thử mặt trước vì máy có 1 mặt / 0 vân tay; rồi vân tay
  for (const m of modes) {
    if (/vân tay|khuôn mặt|mặt/i.test(m)) {
      out.punches.push(await tryPunch(m, false));
    }
  }
  if (!out.punches.some((p) => /Đã ghi lượt|Đã đẩy/i.test(`${p.toast} ${p.body}`))) {
    out.punches.push(await tryPunch(modes.find((m) => /vân tay/i.test(m)) || modes[0], true));
  }

  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(800);
  for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc']) {
    const inp = web.locator(`input[placeholder="${ph}"]`).first();
    await inp.click({ force: true });
    await inp.fill('02/06/2025');
    await inp.press('Enter').catch(() => {});
  }
  await web.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click().catch(() => {});
  await web.waitForTimeout(1500);
  let hist = [];
  for (let i = 0; i < 12; i++) {
    hist = await web.evaluate(() =>
      [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()),
    );
    if (hist.some((r) => r.includes(PIN) || /hthvietteltest-00-70/.test(r) || /07:05/.test(r))) break;
    await web.waitForTimeout(4000);
    await web.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click().catch(() => {});
  }
  out.history = hist.slice(0, 10);
  await web.screenshot({ path: path.join(OUT, 'history.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'CANARY.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    student: out.student,
    modes: out.form?.modes,
    punches: (out.punches || []).map((p) => ({ mode: p.modeLabel, unk: p.tickUnknown, toast: p.toast, ok: /Đã ghi lượt|Đã đẩy/i.test(`${p.toast} ${p.body}`) })),
    history: out.history,
    error: out.error || null,
    out: OUT,
  }, null, 2));
}
