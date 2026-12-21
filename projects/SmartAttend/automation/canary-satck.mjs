/**
 * Canary SATCK: tạo máy giả lập + TB web cùng serial → chấm PIN lạ → xem chưa ánh xạ → dọn.
 * node projects/SmartAttend/automation/canary-satck.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '00000000';
const TS = Date.now();
const SERIAL = `CK${String(TS).slice(-10)}`;
const TB_NAME = `QA-AUTOTEST-CK-TB-${TS}`;
const PIN = `9${String(TS).slice(-8)}`; // giả lập: PIN chỉ gồm chữ số, tối đa 24
const OUT = path.join(ROOT, 'results', `canary-satck-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });
const log = [];
const note = (m) => { console.log(m); log.push(m); };

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}

async function loginWeb(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click({ timeout: 20000 });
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
  await top.click();
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(1000);
}

async function loginTerm(page, key) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(page.url())) {
    await page.locator('#Key').fill(key);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/Terminals/i, { timeout: 30000 });
  }
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const web = await ctx.newPage();
const term = await ctx.newPage();
const result = { serial: SERIAL, tbName: TB_NAME, pin: PIN, steps: {} };

try {
  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);
  note('web login + school OK');

  await loginTerm(term, cred.termKey);
  note('term login OK');

  // Tạo máy giả lập
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  await term.locator('#btnCreate').click();
  await term.waitForTimeout(600);
  await term.locator('#Input_Name').fill(TB_NAME);
  await term.locator('#Input_Serial').fill(SERIAL);
  await term.locator('a, button, .nav-link').filter({ hasText: /^Cloud Server$/ }).first().click();
  await term.waitForTimeout(400);
  await term.locator('#Input_CloudAddress').fill('attendance-zk.ddns.net');
  await term.locator('#Input_CloudPort').fill('443');
  const https = term.locator('#Input_CloudHttps');
  if (!(await https.isChecked().catch(() => false))) await https.check().catch(() => {});
  await term.screenshot({ path: path.join(OUT, '01-create-machine.png') });
  await term.getByRole('button', { name: /Lưu/ }).last().click();
  await term.waitForTimeout(2500);
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(1500);
  const created = (await term.evaluate(() => document.body.innerText)).includes(SERIAL);
  result.steps.machineCreated = created;
  note(`machine created=${created} serial=${SERIAL}`);
  await term.screenshot({ path: path.join(OUT, '02-machine-list.png') });
  if (!created) throw new Error('Không thấy máy mới trên danh sách giả lập');

  // Tạo TB web
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1500);
  await pickSchool(web);
  await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const modal = web.locator('.ant-modal:visible');
  await modal.waitFor({ timeout: 10000 });
  await modal.locator('#serialNumber').fill(SERIAL);
  await modal.locator('#name').fill(TB_NAME);
  await modal.locator('#secret').fill(`qa-ck-${TS}`);
  await web.screenshot({ path: path.join(OUT, '03-form-tb.png') });
  await modal.locator('button').filter({ hasText: /^Lưu$/ }).click();
  await web.waitForTimeout(2500);
  const tbErr = await web.locator('.ant-form-item-explain-error:visible').allTextContents().catch(() => []);
  const tbToast = (await web.locator('.ant-message').allTextContents().catch(() => [])).join(' | ');
  result.steps.tbErr = tbErr;
  result.steps.tbToast = tbToast;
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1500);
  await pickSchool(web);
  const tbFound = (await web.evaluate(() => document.body.innerText)).includes(SERIAL);
  result.steps.tbFound = tbFound;
  note(`tb found=${tbFound} err=${tbErr.join(';')} toast=${tbToast}`);
  await web.screenshot({ path: path.join(OUT, '04-tb-list.png') });

  // Chờ máy online / kết nối — tối đa 90s
  let online = false;
  for (let i = 0; i < 18; i++) {
    await term.goto(TERM, { waitUntil: 'domcontentloaded' });
    await term.waitForTimeout(2000);
    const txt = await term.evaluate(() => document.body.innerText);
    if (txt.includes(SERIAL) && /Online/i.test(txt)) {
      // kiểm hàng máy
      const row = term.locator('tr').filter({ hasText: SERIAL }).first();
      const rowTxt = await row.innerText().catch(() => '');
      note(`wait ${i}: ${rowTxt.replace(/\s+/g, ' ').slice(0, 180)}`);
      if (/Online/i.test(rowTxt)) { online = true; break; }
    }
    await term.waitForTimeout(3000);
  }
  result.steps.online = online;
  await term.screenshot({ path: path.join(OUT, '05-machine-online.png') });

  // Mở chi tiết máy mới
  const link = term.locator('a').filter({ hasText: TB_NAME }).first();
  if (await link.isVisible().catch(() => false)) await link.click();
  else await term.locator('tr').filter({ hasText: SERIAL }).locator('a').first().click();
  await term.waitForTimeout(1500);
  await term.locator('button, a').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(800);
  await term.locator('input[name="pin"][list="pinList"]').fill(PIN);
  await term.locator('select[name="verifyMode"]').selectOption({ label: 'Vân tay' });
  await term.locator('select[name="state"]').selectOption({ label: 'Vào' });
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  await term.locator('input[name="at"]').fill(`${yyyy}-${mm}-${dd}T08:05`);
  const unk = term.locator('#pfUnknown');
  if (!(await unk.isChecked().catch(() => false))) await unk.check();
  await term.screenshot({ path: path.join(OUT, '06-punch-form.png') });
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(2000);
  const punchToast = (await term.locator('.toast, .alert, .invalid-feedback, .text-danger, body').allTextContents().catch(() => []))
    .join(' | ').replace(/\s+/g, ' ').slice(0, 800);
  result.steps.punchUi = punchToast;
  const punchRejected = /PIN chỉ gồm chữ số|không có trên máy|từ chối/i.test(punchToast);
  result.steps.punchRejected = punchRejected;
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(2500);
  const afterPunch = (await term.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  result.steps.logOnMachine = (afterPunch.match(/TỔNG LOG TRÊN MÁY\s+(\d+)/i) || [])[1] || '';
  result.steps.pendingPush = (afterPunch.match(/LOG CHỜ ĐẨY\s+(\d+)/i) || [])[1] || '';
  await term.screenshot({ path: path.join(OUT, '07-after-punch.png') });
  note(`punched rejected=${punchRejected} log=${result.steps.logOnMachine} pending=${result.steps.pendingPush}`);
  if (punchRejected) throw new Error('Punch bị giả lập từ chối: ' + punchToast.slice(0, 200));

  // Chưa ánh xạ — chờ ≤60s (TC) + thêm 1 vòng vì chế độ đẩy Gom 1 phút
  let unmapped = false;
  for (let i = 0; i < 16; i++) {
    await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(2000);
    await pickSchool(web);
    const txt = await web.evaluate(() => document.body.innerText);
    if (txt.includes(PIN)) { unmapped = true; break; }
    await web.waitForTimeout(4000);
  }
  result.steps.unmapped = unmapped;
  await web.screenshot({ path: path.join(OUT, '08-unmap.png') });
  note(`unmapped=${unmapped}`);

  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(2500);
  await pickSchool(web);
  result.steps.historyHasPin = (await web.evaluate(() => document.body.innerText)).includes(PIN);
  await web.screenshot({ path: path.join(OUT, '09-history.png') });
} catch (e) {
  result.error = String(e.stack || e);
  note(result.error);
  await web.screenshot({ path: path.join(OUT, 'err-web.png') }).catch(() => {});
  await term.screenshot({ path: path.join(OUT, 'err-term.png') }).catch(() => {});
}

// Dọn canary: xóa TB web + máy giả lập
try {
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  const search = web.locator('input[placeholder*="Serial"], input[placeholder*="Tên"]').first();
  if (await search.isVisible().catch(() => false)) {
    await web.locator('input').filter({ hasNot: web.locator('[type=checkbox]') }).nth(0);
  }
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: SERIAL }).first();
  if (await row.isVisible().catch(() => false)) {
    await row.locator('button').last().click({ force: true });
    await web.waitForTimeout(500);
    await web.locator('.ant-popconfirm button, .ant-popover button, .ant-modal button').filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click({ force: true }).catch(() => {});
    await web.waitForTimeout(1500);
  }
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1000);
  result.cleanupTbGone = !(await web.evaluate(() => document.body.innerText)).includes(SERIAL);

  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(1000);
  const trow = term.locator('table tbody tr').filter({ hasText: SERIAL }).first();
  if (await trow.isVisible().catch(() => false)) {
    const cb = trow.locator('input[type="checkbox"]').first();
    if (await cb.isVisible().catch(() => false)) await cb.check().catch(() => {});
    await trow.locator('button').last().click().catch(() => {});
    await term.waitForTimeout(400);
    const item = term.locator('.dropdown-menu.show .dropdown-item, .dropdown-menu.show button, button, a').filter({ hasText: /^Xóa$/ }).last();
    if (await item.isVisible().catch(() => false)) await item.click();
    await term.waitForTimeout(400);
    const confirm = term.locator('.modal.show button, button').filter({ hasText: /Xóa|Đồng ý|OK|Yes|Xác nhận/i }).last();
    if (await confirm.isVisible().catch(() => false)) await confirm.click();
    await term.waitForTimeout(1500);
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(1000);
  result.cleanupMachineGone = !(await term.evaluate(() => document.body.innerText)).includes(SERIAL);
} catch (e) {
  result.cleanupError = String(e.stack || e);
}

fs.writeFileSync(path.join(OUT, 'CANARY.json'), JSON.stringify({ result, log }, null, 2));
console.log(JSON.stringify({ out: OUT, result }, null, 2));
await browser.close();
