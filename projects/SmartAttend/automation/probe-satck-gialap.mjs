/**
 * Probe tab Giả lập + Cloud Server + dropdown Kết quả. Chỉ đọc, không punch.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const OUT = path.join(ROOT, 'results', `probe-satck-gialap-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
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
const report = {};

const t = await ctx.newPage();
await t.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
if (/Account\/Login/i.test(t.url())) {
  await t.locator('#Key').fill(cred.termKey);
  await t.locator('button[type="submit"]').click();
  await t.waitForURL(/Terminals/i, { timeout: 30000 });
}
await t.locator('a').filter({ hasText: /SenseFace\s*1/i }).first().click();
await t.waitForTimeout(1200);

for (const tab of ['Cloud Server', 'Người dùng', 'Giả lập', 'Lượt điểm danh']) {
  await t.locator('a, button, .nav-link').filter({ hasText: new RegExp(`^${tab}$`) }).first().click();
  await t.waitForTimeout(1000);
  const key = tab.replace(/\s+/g, '-');
  await t.screenshot({ path: path.join(OUT, `m1-${key}.png`), fullPage: true });
  report[key] = {
    text: (await t.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').trim().slice(0, 3500),
    controls: await t.evaluate(() => [...document.querySelectorAll('input,select,button,textarea,a.btn')].map((el) => ({
      tag: el.tagName, id: el.id, name: el.name, type: el.type || '',
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 50),
      placeholder: el.placeholder || '',
      value: String(el.value || '').slice(0, 80),
    })).filter((x) => x.id || x.name || x.text).slice(0, 80)),
  };
}

// Cloud Server tab của form tạo máy
await t.goto(TERM, { waitUntil: 'domcontentloaded' });
await t.waitForTimeout(800);
await t.locator('#btnCreate').click();
await t.waitForTimeout(600);
await t.locator('a, button, .nav-link').filter({ hasText: /^Cloud Server$/ }).first().click();
await t.waitForTimeout(600);
await t.screenshot({ path: path.join(OUT, 'create-cloud.png'), fullPage: true });
report.createCloud = {
  text: (await t.evaluate(() => document.querySelector('.modal.show, .modal')?.innerText || document.body.innerText)).replace(/\s+/g, ' ').trim().slice(0, 2000),
  fields: await t.evaluate(() => [...document.querySelectorAll('.modal.show input, .modal input, .modal select')].map((el) => ({
    id: el.id, name: el.name, type: el.type, value: String(el.value || '').slice(0, 100), placeholder: el.placeholder || '',
  }))),
};
await t.locator('button').filter({ hasText: /Hủy bỏ/i }).first().click().catch(() => {});

// Web: dropdown Kết quả
const page = await ctx.newPage();
await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
await page.waitForURL(/authserver/i, { timeout: 45000 });
await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
await page.locator('#AuthLoginPassword').fill(cred.pass);
await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
await page.waitForURL(/i-attendance/i, { timeout: 60000 });
await page.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);
const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
await top.click();
await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: '00000000' }).first().click({ force: true });
await page.waitForTimeout(1500);
const ketQua = page.locator('.ant-select').filter({ hasText: /Kết quả/ }).first();
if (await ketQua.isVisible().catch(() => false)) {
  await ketQua.click();
  await page.waitForTimeout(400);
  report.ketQuaOpts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
  await page.keyboard.press('Escape');
}
const suKien = page.locator('.ant-select').filter({ hasText: /^Sự kiện|Sự kiện/ }).first();
report.filters = await page.evaluate(() => [...document.querySelectorAll('.ant-select-selection-placeholder, .ant-select-selection-item')].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 20));
await page.screenshot({ path: path.join(OUT, 'ls-filters.png') });

fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  out: OUT,
  cloudText: report['Cloud-Server']?.text?.slice(0, 700),
  usersText: report['Người-dùng']?.text?.slice(0, 500),
  gialapText: report['Giả-lập']?.text?.slice(0, 1200),
  gialapControls: (report['Giả-lập']?.controls || []).slice(0, 40),
  punchLog: report['Lượt-điểm-danh']?.text?.slice(0, 500),
  createCloud: report.createCloud,
  ketQuaOpts: report.ketQuaOpts,
  filters: report.filters,
}, null, 2));
await browser.close();
