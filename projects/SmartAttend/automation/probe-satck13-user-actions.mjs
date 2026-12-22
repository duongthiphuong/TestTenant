/**
 * Dò nút đăng ký vân tay / đẩy PIN sau khi tạo người dùng trên máy giả lập QA.
 * Không đụng máy seed. node projects/SmartAttend/automation/probe-satck13-user-actions.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '00000000';
const STAMP = String(Date.now()).slice(-8);
const SERIAL = `CK13P${STAMP}`;
const NAME = `QA-AUTOTEST-CK-TB-13P-${STAMP}`;
const PIN = `7${STAMP}11`;
const OUT = path.join(ROOT, 'results', `probe-satck13-user-actions-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const term = await ctx.newPage();
const web = await ctx.newPage();
const report = { serial: SERIAL, pin: PIN };

async function loginTerm() {
  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
}
async function loginWeb() {
  await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  if (/dashboard/i.test(web.url()) && await web.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await web.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(web.url())) {
    await web.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  }
  await web.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await web.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await web.locator('#AuthLoginPassword').fill(cred.pass);
  await web.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await web.waitForURL(/i-attendance/i, { timeout: 90000 });
}

try {
  await loginTerm();
  await term.locator('#btnCreate').click();
  await term.waitForTimeout(500);
  await term.locator('#Input_Name').fill(NAME);
  await term.locator('#Input_Serial').fill(SERIAL);
  await term.locator('a, button, .nav-link').filter({ hasText: /^Cloud Server$/ }).first().click();
  await term.waitForTimeout(300);
  await term.locator('#Input_CloudAddress').fill('attendance-zk.ddns.net');
  await term.locator('#Input_CloudPort').fill('443');
  const https = term.locator('#Input_CloudHttps');
  if (!(await https.isChecked().catch(() => false))) await https.check().catch(() => {});
  await term.getByRole('button', { name: /Lưu/ }).last().click();
  await term.waitForTimeout(2500);
  for (let i = 0; i < 12; i++) {
    await term.goto(TERM, { waitUntil: 'domcontentloaded' });
    await term.waitForTimeout(1500);
    const rowTxt = await term.locator('tr').filter({ hasText: SERIAL }).first().innerText().catch(() => '');
    if (/Online/i.test(rowTxt)) break;
    await term.waitForTimeout(2500);
  }
  await term.locator('a').filter({ hasText: NAME }).first().click();
  await term.waitForTimeout(800);
  await term.locator('button, a, .nav-link').filter({ hasText: /^Người dùng$/ }).first().click();
  await term.waitForTimeout(600);
  await term.locator('#btnAddUser').click();
  const modal = term.locator('.modal.show, [role=dialog]').filter({ hasText: 'Thêm người dùng trên máy' }).last();
  await modal.waitFor({ timeout: 8000 });
  await modal.locator('#Input_Pin').fill(PIN);
  await modal.locator('#Input_Name').fill(`QA-AUTOTEST-CK-U13P-${STAMP}`.slice(0, 24));
  await term.locator('.modal.show button, [role="dialog"] button').filter({ hasText: /Lưu/ }).last().click({ force: true });
  await term.waitForTimeout(1500);
  await term.locator('input[placeholder*="PIN"]').first().fill(PIN).catch(() => {});
  await term.waitForTimeout(400);
  await term.screenshot({ path: path.join(OUT, 'users.png'), fullPage: true });
  report.rowHtml = await term.locator('table tbody tr').filter({ hasText: PIN }).first().evaluate((tr) => tr.outerHTML).catch(() => '');
  report.actions = await term.locator('table tbody tr').filter({ hasText: PIN }).first().evaluate((tr) =>
    [...tr.querySelectorAll('a,button')].map((el) => ({
      tag: el.tagName,
      id: el.id || '',
      cls: el.className || '',
      title: el.getAttribute('title') || '',
      aria: el.getAttribute('aria-label') || '',
      href: el.getAttribute('href') || '',
      text: (el.innerText || '').replace(/\s+/g, ' ').trim(),
    })),
  ).catch(() => []);

  const row = term.locator('table tbody tr').filter({ hasText: PIN }).first();
  const btns = row.locator('a, button');
  const n = await btns.count();
  report.clicked = [];
  for (let i = 0; i < n; i++) {
    await term.locator('button, a, .nav-link').filter({ hasText: /^Người dùng$/ }).first().click().catch(() => {});
    await term.waitForTimeout(400);
    const b = term.locator('table tbody tr').filter({ hasText: PIN }).first().locator('a, button').nth(i);
    const meta = report.actions[i] || {};
    await b.click({ force: true }).catch((e) => report.clicked.push({ i, err: String(e.message || e) }));
    await term.waitForTimeout(800);
    const modalTxt = await term.locator('.modal.show, [role=dialog]').last().innerText().catch(() => '');
    await term.screenshot({ path: path.join(OUT, `action-${i}.png`), fullPage: true });
    report.clicked.push({
      i, meta,
      modal: modalTxt.replace(/\s+/g, ' ').trim().slice(0, 500),
      body: (await term.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').trim().slice(0, 400),
    });
    await term.keyboard.press('Escape').catch(() => {});
    const huy = term.locator('.modal.show button, [role=dialog] button').filter({ hasText: /Hủy|Đóng|Hủy bỏ/i }).first();
    if (await huy.isVisible().catch(() => false)) await huy.click().catch(() => {});
    await term.waitForTimeout(400);
  }

  await loginWeb();
  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await web.waitForTimeout(1200);
  const top = web.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (await top.isVisible().catch(() => false)) {
    const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
    if (!cur.includes(SCHOOL)) {
      await top.click();
      await web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
      await web.waitForTimeout(800);
    }
  }
  await web.screenshot({ path: path.join(OUT, 'unmap.png') });
  const addPin = web.locator('button').filter({ hasText: /Thêm PIN/i }).first();
  report.themPinVisible = await addPin.isVisible().catch(() => false);
  if (report.themPinVisible) {
    await addPin.click();
    await web.waitForTimeout(800);
    await web.screenshot({ path: path.join(OUT, 'them-pin.png') });
    report.themPinModal = (await web.locator('.ant-modal:visible').innerText().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, 800);
    await web.keyboard.press('Escape').catch(() => {});
  }
} finally {
  await term.goto(TERM, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await term.waitForTimeout(800);
  const link = term.locator('a').filter({ hasText: NAME }).first();
  if (await link.isVisible().catch(() => false)) {
    await link.click();
    await term.waitForTimeout(600);
    const toggle = term.locator('button.dropdown-toggle:visible').last();
    if (await toggle.isVisible().catch(() => false)) await toggle.click({ force: true });
    await term.locator('.dropdown-item, a, button').filter({ hasText: /^Xóa máy$/ }).first().click({ force: true }).catch(() => {});
    await term.waitForTimeout(400);
    const conf = term.locator('.modal.show button, button').filter({ hasText: /Xóa|Đồng ý|OK|Xác nhận/i }).last();
    if (await conf.isVisible().catch(() => false)) await conf.click();
    await term.waitForTimeout(1000);
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' }).catch(() => {});
  report.machineRemain = (await term.evaluate(() => document.body.innerText).catch(() => '')).includes(NAME);
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ out: OUT, actions: report.actions, clicked: report.clicked, themPinVisible: report.themPinVisible, themPinModal: report.themPinModal, machineRemain: report.machineRemain }, null, 2));
  await browser.close();
}
