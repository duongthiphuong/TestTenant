/**
 * Xác minh: máy 123 chưa bị vô hiệu; mở màn Người dùng / Nhật ký vận hành.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN_ID = `fn-verify-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

async function shot(page, name) {
  const fp = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}

async function login(page, cred) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(800);
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return;
  const cur = await top.innerText().catch(() => '');
  if (/00000000/.test(cur)) return;
  await top.click({ force: true });
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /00000000/ }).first().click({ force: true });
  await page.waitForTimeout(900);
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'verify TB 123 + admin screens' });
const out = { vt, checks: {} };

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

try {
  await login(page, cred);
  await pickSchool(page);

  await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 20000 });
  await pickSchool(page);
  await page.waitForTimeout(1200);
  const tTb = await page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' '));
  out.checks.TB = {
    has123: tTb.includes('123'),
    hasSerial2: tTb.includes('6283620684'),
    sample: tTb.slice(0, 360),
    shot: await shot(page, 'TB-list'),
  };

  // mở menu QUẢN TRỊ rồi Người dùng
  const qt = page.getByText('QUẢN TRỊ', { exact: true }).first();
  if (await qt.isVisible().catch(() => false)) await qt.click();
  await page.waitForTimeout(500);
  const nd = page.getByText('Người dùng', { exact: true }).first();
  if (await nd.isVisible().catch(() => false)) await nd.click();
  await page.waitForTimeout(2500);
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 15000 }).catch(() => {});
  let t = await page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim()).catch(() => '');
  out.checks.ND = { url: page.url(), len: t.length, sample: t.slice(0, 400), shot: await shot(page, 'ND') };

  const nkvh = page.getByText('Nhật ký vận hành', { exact: true }).first();
  if (await nkvh.isVisible().catch(() => false)) await nkvh.click();
  await page.waitForTimeout(2500);
  t = await page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim()).catch(() => '');
  out.checks.NKVH = { url: page.url(), len: t.length, sample: t.slice(0, 400), shot: await shot(page, 'NKVH') };

  // giám sát trạng thái + khu vực
  await page.goto(`${BASE}/thiet-lap/giam-sat-thiet-bi`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.goto(`${BASE}/giam-sat/thiet-bi`, { waitUntil: 'domcontentloaded' }).catch(() => {});
} catch (e) {
  out.error = String(e.stack || e);
  await shot(page, 'err').catch(() => {});
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'VERIFY.json'), JSON.stringify(out, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT, 'VERIFY.md'), `# Verify TB + admin\n\n${khoiMarkdown(vt)}\n\n\`\`\`json\n${JSON.stringify(out, null, 2)}\n\`\`\`\n`, 'utf8');
console.log(JSON.stringify({ out: OUT, checks: out.checks, error: out.error || null }, null, 2));
