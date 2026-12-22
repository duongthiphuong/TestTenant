/**
 * S05 — tạo hồ sơ nhân viên QA mới rồi chấm 07:20.
 * Không dùng nhân viên có sẵn. Expected đề xuất → ghi nhận, không chấm Pass/Fail.
 * node projects/SmartAttend/automation/run-s05-nhan-vien.mjs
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
const SCHOOL = '00000000';
const PREFIX = 'QA-AUTOTEST-MS';
const DATE = '2027-01-21';
const TIME = '07:20:00';
const RUN_ID = `matrix-s05-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence', 'S05');

const ctx = { ts: Date.now(), serial: '', tbName: '' };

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
async function shot(page, name) {
  ensureDir(EVID);
  const fp = path.join(EVID, `S05__${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function toastText(page) {
  return (await page.locator('.ant-message, .ant-notification, .toast, .alert').allTextContents().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ');
}
async function formErrors(page) {
  return (await page.locator('.ant-form-item-explain-error:visible, .invalid-feedback:visible, .text-danger:visible').allTextContents().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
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
}
async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return '';
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return cur;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}
async function clickLuuModal(page) {
  await page.locator('.ant-modal:visible button').filter({ hasText: /^Lưu$/ }).first().click();
  await page.waitForTimeout(1800);
}
async function waitForList(page, ms = 15000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    const spin = await page.locator('.ant-spin-spinning').first().isVisible().catch(() => false);
    if (!spin) return;
    await page.waitForTimeout(300);
  }
}

async function dumpForm(modal) {
  return modal.evaluate((root) => {
    const items = [...root.querySelectorAll('.ant-form-item')].map((it) => ({
      label: (it.querySelector('label')?.innerText || '').replace(/\s+/g, ' ').trim(),
      required: !!it.querySelector('.ant-form-item-required'),
      inputs: [...it.querySelectorAll('input, textarea')].map((e) => ({
        id: e.id, name: e.getAttribute('name'), type: e.getAttribute('type'), placeholder: e.getAttribute('placeholder'),
      })),
      selects: it.querySelectorAll('.ant-select').length,
    }));
    return { title: (root.querySelector('.ant-modal-title')?.innerText || '').trim(), items };
  });
}

async function fillIfVisible(modal, labelRe, value) {
  const item = modal.locator('.ant-form-item').filter({ hasText: labelRe }).first();
  if (!(await item.isVisible().catch(() => false))) return false;
  const inp = item.locator('input:not([type=checkbox]):not([type=radio]), textarea').first();
  if (await inp.isVisible().catch(() => false)) {
    await inp.fill(value);
    return true;
  }
  return false;
}

async function pickFirstSelect(page, modal, labelRe) {
  const item = modal.locator('.ant-form-item').filter({ hasText: labelRe }).first();
  if (!(await item.isVisible().catch(() => false))) return '';
  const sel = item.locator('.ant-select').first();
  if (!(await sel.isVisible().catch(() => false))) return '';
  await sel.click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option:not(.ant-select-item-option-disabled)').first();
  const txt = (await opt.innerText().catch(() => '')).trim();
  if (txt) await opt.click({ force: true });
  await page.waitForTimeout(250);
  return txt;
}

async function createNv(web, code, name) {
  const nets = [];
  const onResp = async (res) => {
    const u = res.url();
    const method = res.request().method();
    if (!/i-attendance|\/api\//i.test(u)) return;
    if (method === 'GET' && res.status() < 400) return;
    let body = '';
    try { body = (await res.text()).slice(0, 400); } catch { /* ignore */ }
    nets.push({
      method,
      status: res.status(),
      url: u.replace(/^https?:\/\/[^/]+/i, ''),
      body: body.replace(/\s+/g, ' ').slice(0, 240),
    });
  };
  web.on('response', onResp);
  try {
    await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
    const modal = web.locator('.ant-modal:visible').last();
    await modal.waitFor({ timeout: 10000 });
    const form = await dumpForm(modal);
    await shot(web, 'form-trong');
    await modal.locator('#code').fill(code);
    await modal.locator('#fullName').fill(name);
    if (await modal.locator('#email').isVisible().catch(() => false)) {
      await modal.locator('#email').fill(`qa.ms.s05.${Date.now()}@example.test`);
    }
    const phone = modal.locator('#phone, #phoneNumber, input[placeholder*="345"]').first();
    if (await phone.isVisible().catch(() => false)) await phone.fill('0900000001').catch(() => {});
    const dept = await pickFirstSelect(web, modal, /Phòng ban|Tổ/);
    const donVi = modal.locator('.ant-form-item').filter({ hasText: /Đơn vị/ }).locator('.ant-select').first();
    let school = (await donVi.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
    if (await donVi.isVisible().catch(() => false) && !/00000000/.test(school)) {
      await donVi.click();
      await web.waitForTimeout(400);
      const opt = web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first();
      if (await opt.isVisible().catch(() => false)) {
        school = (await opt.innerText()).trim();
        await opt.click({ force: true });
      }
    }
    await shot(web, 'form-dien');
    const saveBtn = modal.locator('button').filter({ hasText: /^Lưu$/ }).first();
    const saveWait = web.waitForResponse(
      (res) => /\/api\//.test(res.url()) && ['POST', 'PUT', 'PATCH'].includes(res.request().method()),
      { timeout: 30000 },
    ).catch((e) => ({ _err: String(e.message || e) }));
    await saveBtn.click();
    const saveRes = await saveWait;
    const startSave = Date.now();
    while (Date.now() - startSave < 25000 && await modal.isVisible().catch(() => false)) {
      await web.waitForTimeout(400);
    }
    await web.waitForTimeout(600);
    const toast = await toastText(web);
    const errs = await formErrors(web);
    const stillOpen = await modal.isVisible().catch(() => false);
    if (stillOpen) await shot(web, 'form-loi');
    else await shot(web, 'form-sau-luu');
    const saveNet = saveRes && saveRes._err
      ? { err: saveRes._err }
      : {
        status: saveRes.status?.(),
        method: saveRes.request?.().method?.(),
        url: String(saveRes.url?.() || '').replace(/^https?:\/\/[^/]+/i, ''),
      };
    await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    const search = web.locator('input[placeholder*="Mã"], input[placeholder*="họ tên"], input[placeholder*="Tìm"]').first();
    if (await search.isVisible().catch(() => false)) {
      await search.fill(code);
      await web.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
      await web.waitForTimeout(1200);
    }
    await waitForList(web);
    const found = (await pageText(web)).includes(code) || (await pageText(web)).includes(name);
    await shot(web, 'nv-grid');
    return { found, toast, errs, stillOpen, form, dept, school, saveNet, nets: nets.slice(-12) };
  } finally {
    web.off('response', onResp);
  }
}

async function createMachine(term, name, serial) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(700);
  await term.locator('#btnCreate').click();
  await term.waitForTimeout(500);
  await term.locator('#Input_Name').fill(name);
  await term.locator('#Input_Serial').fill(serial);
  await term.locator('a, button, .nav-link').filter({ hasText: /^Cloud Server$/ }).first().click();
  await term.waitForTimeout(300);
  await term.locator('#Input_CloudAddress').fill('attendance-zk.ddns.net');
  await term.locator('#Input_CloudPort').fill('443');
  const https = term.locator('#Input_CloudHttps');
  if (!(await https.isChecked().catch(() => false))) await https.check().catch(() => {});
  await term.getByRole('button', { name: /Lưu/ }).last().click();
  await term.waitForTimeout(2800);
  for (let i = 0; i < 8; i++) {
    await term.goto(TERM, { waitUntil: 'domcontentloaded' });
    await term.waitForTimeout(1200);
    if ((await pageText(term)).includes(serial) || (await pageText(term)).includes(name)) return true;
  }
  await shot(term, 'machine-fail').catch(() => {});
  return false;
}
async function waitOnline(term, serial) {
  for (let i = 0; i < 18; i++) {
    await term.goto(TERM, { waitUntil: 'domcontentloaded' });
    await term.waitForTimeout(1500);
    const rowTxt = await term.locator('tr').filter({ hasText: serial }).first().innerText().catch(() => '');
    if (/Online/i.test(rowTxt)) return true;
    await term.waitForTimeout(2500);
  }
  return false;
}
async function createTb(web, serial, name) {
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  await web.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  const modal = web.locator('.ant-modal:visible');
  await modal.waitFor({ timeout: 10000 });
  await modal.locator('#serialNumber').fill(serial);
  await modal.locator('#name').fill(name);
  if (await modal.locator('#secret').isVisible().catch(() => false)) await modal.locator('#secret').fill(`qa-ms-${serial}`);
  await clickLuuModal(web);
  for (let i = 0; i < 10; i++) {
    await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    if ((await pageText(web)).includes(serial)) return true;
    await web.waitForTimeout(1200);
  }
  return false;
}
async function punch(term, pin) {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(800);
  const link = term.locator('a').filter({ hasText: ctx.tbName }).first();
  if (await link.isVisible().catch(() => false)) await link.click();
  else await term.locator('tr').filter({ hasText: ctx.serial }).locator('a').first().click();
  await term.waitForTimeout(900);
  await term.locator('button, a, .nav-link').filter({ hasText: /^Giả lập$/ }).first().click();
  await term.waitForTimeout(500);
  await term.locator('input[name="pin"][list="pinList"]').fill(pin);
  await term.locator('select[name="verifyMode"]').selectOption({ label: 'Vân tay' }).catch(() => {});
  await term.locator('select[name="state"]').selectOption({ label: 'Vào' });
  const at = `${DATE}T${TIME}`;
  const atInp = term.locator('input[name="at"]');
  try { await atInp.fill(at); } catch {
    await atInp.evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, at);
  }
  const unk = term.locator('#pfUnknown');
  if (!(await unk.isChecked().catch(() => false))) await unk.check().catch(() => {});
  await term.locator('button').filter({ hasText: /^Điểm danh$/ }).first().click();
  await term.waitForTimeout(1600);
  const toast = await toastText(term);
  const body = await pageText(term);
  await term.locator('#btnFlush').click().catch(() => {});
  await term.waitForTimeout(1800);
  await shot(term, 'punch');
  return { ok: /Đã ghi lượt|Đã đẩy/i.test(`${toast} ${body}`), toast, filled: await atInp.inputValue().catch(() => '') };
}

async function mapPin(web, pin, query) {
  for (let i = 0; i < 12; i++) {
    await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1100);
    await pickSchool(web);
    if ((await pageText(web)).includes(pin)) break;
    await web.waitForTimeout(3000);
    if (i === 11) return { ok: false, detail: `không thấy PIN ${pin}` };
  }
  const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: pin }).first();
  const ganNv = row.locator('button[aria-label*="nhân viên" i], button[aria-label*="Nhân viên"]').first();
  const ganHs = row.locator('button[aria-label="Gán học sinh"]').first();
  const btns = await row.locator('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.innerText));
  await shot(web, 'unmap-row');
  if (await ganNv.isVisible().catch(() => false)) await ganNv.click();
  else if (await ganHs.isVisible().catch(() => false)) await ganHs.click();
  else return { ok: false, detail: `không thấy nút gán; buttons=${JSON.stringify(btns)}` };
  await web.waitForTimeout(800);
  const modal = web.locator('.ant-modal:visible').last();
  await shot(web, 'map-modal');
  const kind = modal.locator('.ant-select, .ant-radio-wrapper, label').filter({ hasText: /Nhân viên|Giáo viên/i }).first();
  if (await kind.isVisible().catch(() => false)) await kind.click().catch(() => {});
  await modal.locator('.ant-select').first().click();
  await web.waitForTimeout(300);
  await modal.locator('input').last().fill(query);
  await web.waitForTimeout(700);
  const opt = web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: query }).first();
  if (!(await opt.isVisible().catch(() => false))) {
    await web.keyboard.press('Escape');
    return { ok: false, detail: `dropdown không có ${query}; buttons=${JSON.stringify(btns)}` };
  }
  await opt.click({ force: true });
  await modal.locator('button').filter({ hasText: /^Gán$/ }).click();
  await web.waitForTimeout(1500);
  const toast = await toastText(web);
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  return { ok: !(await pageText(web)).includes(pin), toast, buttons: btns };
}

async function readHistory(web, q) {
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  await pickSchool(web);
  const want = '21/01/2027';
  for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc']) {
    const inp = web.locator(`input[placeholder="${ph}"]`).first();
    await inp.click({ force: true });
    await inp.fill(want);
    await inp.press('Enter').catch(() => {});
  }
  const search = web.locator('input[placeholder*="Mã"], input[placeholder*="họ tên"]').first();
  if (await search.isVisible().catch(() => false)) await search.fill(q);
  await web.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
  await waitForList(web);
  await web.waitForTimeout(1500);
  const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim());
  await shot(web, 'history');
  return { rows, text: (await pageText(web)).slice(0, 800) };
}

async function cleanup(web, term) {
  const sweep = async (url) => {
    await web.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1000);
    await pickSchool(web);
    let deleted = 0;
    for (let i = 0; i < 20; i++) {
      const search = web.locator('input[placeholder*="Mã"], input[placeholder*="Tìm"], input[placeholder*="họ tên"]').first();
      if (await search.isVisible().catch(() => false)) {
        await search.fill(PREFIX);
        await web.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
        await web.waitForTimeout(900);
      }
      const row = web.locator('.ant-table-tbody .ant-table-row').filter({ hasText: PREFIX }).first();
      if (!(await row.isVisible().catch(() => false))) break;
      const del = row.locator('button[aria-label="Xóa"]').first();
      if (await del.isVisible().catch(() => false)) await del.click({ force: true });
      else await row.locator('button').last().click({ force: true });
      await web.waitForTimeout(300);
      await web.locator('.ant-popconfirm button, .ant-modal button').filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click({ force: true }).catch(() => {});
      await web.waitForTimeout(800);
      deleted++;
    }
    return deleted;
  };
  const nv = await sweep('/khai-bao/nhan-vien');
  const hs = await sweep('/khai-bao/khuon-mat');
  await web.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  let tbDel = 0;
  for (let i = 0; i < 10; i++) {
    const rows = web.locator('.ant-table-tbody .ant-table-row');
    const n = await rows.count();
    let hit = null;
    for (let r = 0; r < n; r++) {
      const txt = (await rows.nth(r).innerText()).replace(/\s+/g, ' ');
      if (/\bMS\d{8,}\b/.test(txt) || /QA-AUTOTEST-MS/.test(txt) || /MS-TB-S05/.test(txt)) { hit = rows.nth(r); break; }
    }
    if (!hit) break;
    await hit.locator('button[aria-label="Xóa"]').first().click({ force: true }).catch(async () => hit.locator('button').last().click({ force: true }));
    await web.waitForTimeout(300);
    await web.locator('.ant-popconfirm button, .ant-modal button').filter({ hasText: /Đồng ý|Xóa|OK/i }).last().click({ force: true }).catch(() => {});
    await web.waitForTimeout(800);
    tbDel++;
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  const mlink = term.locator('a').filter({ hasText: /MS-TB-|QA-AUTOTEST-MS/ }).first();
  let machineGone = true;
  if (await mlink.isVisible().catch(() => false)) {
    await mlink.click();
    await term.waitForTimeout(700);
    await term.locator('button.dropdown-toggle:visible').last().click({ force: true }).catch(() => {});
    await term.locator('.dropdown-item, a, button').filter({ hasText: /^Xóa máy$/ }).first().click({ force: true });
    await term.locator('.modal.show button, button').filter({ hasText: /Xóa|Đồng ý|OK/i }).last().click().catch(() => {});
    await term.waitForTimeout(1000);
    await term.goto(TERM, { waitUntil: 'domcontentloaded' });
    machineGone = !(await pageText(term)).includes('MS-TB-');
  }
  await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  const nvRemain = (await pageText(web)).includes(PREFIX);
  return { nv, hs, tbDel, machineGone, nvRemain };
}

async function main() {
  ensureDir(OUT);
  ensureDir(EVID);
  xacNhanDungHe(BASE, BASE);
  const cred = loadCred();
  const self = require('child_process').execSync('node shared/measurement-integrity/selftest.js', {
    cwd: path.join(ROOT, '..', '..'), encoding: 'utf8',
  }).trim();
  if (!/0 hỏng/.test(self)) throw new Error('Self-test không đạt');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const web = await context.newPage();
  const term = await context.newPage();
  const evidence = [];
  let actual = '';
  let status = 'NOT TEST';
  let cleanupInfo = {};

  try {
    await loginWeb(web, cred.user, cred.pass);
    await pickSchool(web);
    await loginTerm(term, cred.termKey);

    const code = `NV${String(Date.now()).slice(-8)}`;
    const name = `${PREFIX}-NV-S05-${Date.now()}`;
    const pin = `7${String(Date.now()).slice(-8)}${String(Math.floor(Math.random() * 90) + 10)}`;
    const nv = await createNv(web, code, name);
    evidence.push(...['form-trong', 'form-dien', 'form-sau-luu', 'form-loi', 'nv-grid']
      .map((n) => path.join(EVID, `S05__${n}.png`))
      .filter((p) => fs.existsSync(p)));
    fs.writeFileSync(path.join(OUT, 'S05-CREATE.json'), JSON.stringify(nv, null, 2));
    if (!nv.found) {
      status = 'BLOCKED';
      actual = `Không tạo được nhân viên ${code}. toast=${nv.toast}; err=${nv.errs.join(';')}; modalCòn=${nv.stillOpen}; save=${JSON.stringify(nv.saveNet)}; net=${JSON.stringify(nv.nets).slice(0, 800)}`;
    } else {
      ctx.serial = `MS${String(ctx.ts).slice(-10)}`;
      ctx.tbName = `${PREFIX}-TB-S05-${ctx.ts}`;
      if (!(await createMachine(term, ctx.tbName, ctx.serial))) throw new Error('không tạo máy');
      if (!(await waitOnline(term, ctx.serial))) throw new Error('máy không Online');
      if (!(await createTb(web, ctx.serial, ctx.tbName))) throw new Error('TB không lên lưới');
      const punched = await punch(term, pin);
      if (!punched.ok) {
        status = 'BLOCKED';
        actual = `NV ${code} đã tạo nhưng punch lỗi toast=${punched.toast}`;
      } else {
        const mapped = await mapPin(web, pin, name);
        const hist = await readHistory(web, code);
        const histName = await readHistory(web, name);
        status = 'NOT TEST';
        actual = [
          `Đã tạo NV ${code} / ${name}; phòng ban=${nv.dept || '(không chọn)'}; toast tạo=${nv.toast}`,
          `Punch Vào ${DATE} ${TIME} pin=${pin} toast=${punched.toast}`,
          `Map ok=${mapped.ok} ${mapped.detail || mapped.toast || ''} buttons=${JSON.stringify(mapped.buttons || [])}`,
          `Lịch sử theo mã: ${hist.rows.join(' || ') || '(trống)'}`,
          `Lịch sử theo tên: ${histName.rows.join(' || ') || '(trống)'}`,
          'Expected đề xuất «Không áp dụng ca của học sinh» — chưa chấm Pass/Fail.',
        ].join(' · ');
      }
    }
  } catch (e) {
    status = 'BLOCKED';
    actual = `exception: ${String(e.message || e).slice(0, 400)}`;
    await shot(web, 'exception-web').catch(() => {});
  } finally {
    try { cleanupInfo = await cleanup(web, term); } catch (e) { cleanupInfo = { err: String(e.message || e) }; }
    await browser.close();
  }

  const vt = dauVanTay({
    baseUrl: `${BASE} + ${TERM}`,
    taiKhoan: 'admin_A',
    runId: RUN_ID,
    ghiChu: 'S05 tạo nhân viên QA mới · chấm 07:20 ngày 2027-01-21 · alias terminal_sim_A',
  });
  const report = [
    '# Báo cáo S05 — giáo viên/nhân viên chấm 07:20',
    '',
    khoiMarkdown(vt),
    '',
    `- Kết quả: ${status}`,
    `- Thực tế: ${actual}`,
    `- Dọn: ${JSON.stringify(cleanupInfo)}`,
    `- Evidence: ${EVID}`,
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), report);
  fs.writeFileSync(path.join(OUT, 'RESULTS.json'), JSON.stringify({ runId: RUN_ID, status, actual, cleanup: cleanupInfo }, null, 2));
  console.log(JSON.stringify({ runId: RUN_ID, status, actual, cleanup: cleanupInfo }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
