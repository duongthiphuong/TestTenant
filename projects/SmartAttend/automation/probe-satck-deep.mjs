/**
 * Probe sâu SATCK: trường Trang + form TB + lớp + giả lập Tạo máy / chi tiết máy.
 * Không chấm. Không punch. Không sửa máy có sẵn.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const OUT = path.join(ROOT, 'results', `probe-satck-deep-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });
const SCHOOL = '00000000 - Trường học của Trang';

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
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function pickSchool(page, label) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  await top.click();
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: label }).first().click({ force: true });
  await page.waitForTimeout(1200);
}

async function dumpForm(page) {
  return page.evaluate(() => {
    const modal = document.querySelector('.ant-modal-wrap:not([style*="display: none"]) .ant-modal, .modal.show, .modal[style*="display: block"]') || document.querySelector('.ant-modal:visible');
    const root = modal || document.body;
    const items = [...root.querySelectorAll('.ant-form-item, .mb-3, .form-group, label')].slice(0, 40).map((it) => {
      const label = (it.querySelector?.('.ant-form-item-label, label')?.innerText || it.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      const inputs = [...(it.querySelectorAll?.('input,textarea,select') || [])].map((el) => ({
        id: el.id, name: el.name, type: el.type, placeholder: el.placeholder || '', value: (el.value || '').slice(0, 80),
      }));
      return { label, inputs };
    });
    return {
      text: (root.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 2500),
      items,
    };
  });
}

async function waitApp(page) {
  await page.waitForTimeout(4000);
  for (let i = 0; i < 8; i++) {
    const t = await page.evaluate(() => (document.body?.innerText || '').trim());
    if (t.length > 40) return t;
    await page.waitForTimeout(1000);
  }
  return page.evaluate(() => (document.body?.innerText || '').trim());
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const report = {};

try {
  await loginWeb(page, cred.user, cred.pass);
  await pickSchool(page, SCHOOL);
  report.scope = await page.locator('.ant-layout-header .ant-select, header .ant-select').first().innerText();

  const pages = [
    ['truong', '/thiet-lap/truong'],
    ['danh-muc', '/khai-bao/danh-muc'],
    ['ca', '/thiet-lap/ca'],
    ['tb', '/thiet-lap/thiet-bi'],
    ['hs', '/khai-bao/khuon-mat'],
    ['unmap', '/khai-bao/chua-anh-xa'],
    ['ls', '/bao-cao/diem-danh'],
    ['gs', '/giam-sat/truc-tiep'],
  ];
  report.pages = {};
  for (const [k, p] of pages) {
    await page.goto(`${BASE}${p}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(async () => {
      await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    });
    const text = await waitApp(page);
    await page.screenshot({ path: path.join(OUT, `web-${k}.png`), fullPage: true });
    report.pages[k] = { url: page.url(), text: text.replace(/\s+/g, ' ').trim().slice(0, 1800) };
  }

  // Form TB
  await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  await page.waitForTimeout(1000);
  report.formTb = await dumpForm(page);
  await page.screenshot({ path: path.join(OUT, 'form-tb.png') });
  await page.keyboard.press('Escape');

  // Lớp dropdown trên form HS
  await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
  await page.waitForTimeout(800);
  const m = page.locator('.ant-modal:visible');
  report.formHsSchool = await m.locator('.ant-form-item').filter({ hasText: /^Trường/ }).innerText().catch(() => '');
  await m.locator('.ant-form-item').filter({ hasText: /^Lớp/ }).locator('.ant-select').click().catch(() => {});
  await page.waitForTimeout(800);
  report.lopOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
  await page.screenshot({ path: path.join(OUT, 'form-hs-lop.png') });
  await page.keyboard.press('Escape');

  // Danh mục lớp tab
  await page.goto(`${BASE}/khai-bao/danh-muc`, { waitUntil: 'domcontentloaded' });
  await waitApp(page);
  const tabLop = page.locator('.ant-tabs-tab').filter({ hasText: /^Lớp$/ }).first();
  if (await tabLop.isVisible().catch(() => false)) {
    await tabLop.click();
    await page.waitForTimeout(1000);
  }
  report.danhMucLop = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').trim().slice(0, 1800);
  await page.screenshot({ path: path.join(OUT, 'danh-muc-lop.png'), fullPage: true });

  // Terminals
  const t = await ctx.newPage();
  await t.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(t.url())) {
    await t.locator('#Key').fill(cred.termKey);
    await t.locator('button[type="submit"]').click();
    await t.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await t.waitForTimeout(1500);

  await t.locator('#btnCreate').click();
  await t.waitForTimeout(1200);
  report.createMachine = await t.evaluate(() => ({
    url: location.href,
    text: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 2500),
    fields: [...document.querySelectorAll('input,select,textarea,label')].map((el) => ({
      tag: el.tagName, id: el.id, name: el.name, type: el.type || '',
      placeholder: el.placeholder || '', value: (el.value || '').slice(0, 80),
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
    })).slice(0, 80),
  }));
  await t.screenshot({ path: path.join(OUT, 'term-create.png'), fullPage: true });
  await t.keyboard.press('Escape').catch(() => {});
  const cancel = t.locator('button, a').filter({ hasText: /Hủy|Đóng|Cancel|Quay lại/i }).first();
  if (await cancel.isVisible().catch(() => false)) await cancel.click().catch(() => {});
  await t.waitForTimeout(500);

  // Chi tiết máy 1 — chỉ đọc
  await t.goto(TERM, { waitUntil: 'domcontentloaded' });
  await t.waitForTimeout(1000);
  const link1 = t.locator('a').filter({ hasText: /SenseFace\s*1/i }).first();
  if (await link1.isVisible().catch(() => false)) {
    await link1.click();
    await t.waitForTimeout(1500);
    report.machine1 = {
      url: t.url(),
      text: (await t.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').trim().slice(0, 3000),
      controls: await t.evaluate(() => [...document.querySelectorAll('input,select,button,a.btn,textarea')].map((el) => ({
        tag: el.tagName, id: el.id, name: el.name, type: el.type || '',
        text: (el.innerText || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 60),
        placeholder: el.placeholder || '',
      })).slice(0, 100)),
    };
    await t.screenshot({ path: path.join(OUT, 'term-machine1.png'), fullPage: true });
  }

  // Menu Điểm danh tự động
  await t.goto('https://qc-gialap.ddns.net/Terminals', { waitUntil: 'domcontentloaded' });
  await t.waitForTimeout(800);
  const auto = t.locator('a, button, span').filter({ hasText: /^Điểm danh tự động$/ }).first();
  if (await auto.isVisible().catch(() => false)) {
    await auto.click();
    await t.waitForTimeout(1500);
    report.autoPunch = {
      url: t.url(),
      text: (await t.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').trim().slice(0, 2500),
    };
    await t.screenshot({ path: path.join(OUT, 'term-auto.png'), fullPage: true });
  }

  // Kịch bản cả ngày
  const kb = t.locator('a, span').filter({ hasText: /Kịch bản cả ngày/ }).first();
  if (await kb.isVisible().catch(() => false)) {
    await kb.click();
    await t.waitForTimeout(1500);
    report.scenario = {
      url: t.url(),
      text: (await t.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').trim().slice(0, 2000),
    };
    await t.screenshot({ path: path.join(OUT, 'term-scenario.png'), fullPage: true });
  }
} catch (e) {
  report.error = String(e.stack || e);
}

fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  out: OUT,
  scope: report.scope,
  pages: Object.fromEntries(Object.entries(report.pages || {}).map(([k, v]) => [k, v.text.slice(0, 220)])),
  formTb: report.formTb?.text?.slice(0, 500),
  lopOpts: report.lopOpts,
  formHsSchool: report.formHsSchool,
  createMachineText: report.createMachine?.text?.slice(0, 600),
  createFields: (report.createMachine?.fields || []).filter((f) => f.tag !== 'LABEL').slice(0, 30),
  machine1Url: report.machine1?.url,
  machine1Text: report.machine1?.text?.slice(0, 800),
  autoUrl: report.autoPunch?.url,
  autoText: report.autoPunch?.text?.slice(0, 500),
  scenarioText: report.scenario?.text?.slice(0, 400),
  error: report.error || null,
}, null, 2));
await browser.close();
