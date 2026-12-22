/**
 * Mở thẳng URL QUẢN TRỊ → Người dùng / Nhật ký; ghi href menu.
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
const RUN_ID = `fn-admin-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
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

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'probe admin direct URL' });
const out = { vt, pages: {}, menuHrefs: [], cons: [] };

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on('pageerror', (e) => out.cons.push(String(e).slice(0, 200)));

await login(page, cred);

async function grab(name, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(4500);
  const t = await page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim()).catch(() => '');
  const shot = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: shot, fullPage: false });
  out.pages[name] = { url: page.url(), len: t.length, sample: t.slice(0, 500), shot };
}

await grab('ND', `${BASE}/quan-tri/nguoi-dung`);
await grab('NKVH', `${BASE}/quan-tri/nhat-ky`);
await grab('NKVH2', `${BASE}/quan-tri/nhat-ky-van-hanh`);

await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 20000 });
await page.getByText('QUẢN TRỊ').first().click({ force: true });
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(EVID, 'MENU.png'), fullPage: false });
out.menuHrefs = await page.locator('a').evaluateAll((as) => as.map((a) => ({
  href: a.getAttribute('href'),
  text: (a.innerText || '').trim(),
})).filter((x) => /nguoi|nhat-ky|quan-tri|user|Người|Nhật/i.test(`${x.href || ''}${x.text || ''}`)));

await browser.close();
fs.writeFileSync(path.join(OUT, 'ADMIN.json'), JSON.stringify(out, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT, 'ADMIN.md'), `# Probe admin direct\n\n${khoiMarkdown(vt)}\n\n\`\`\`json\n${JSON.stringify(out, null, 2)}\n\`\`\`\n`, 'utf8');
console.log(JSON.stringify({
  out: OUT,
  pages: Object.fromEntries(Object.entries(out.pages).map(([k, v]) => [k, { url: v.url, len: v.len, sample: v.sample.slice(0, 200) }])),
  menuHrefs: out.menuHrefs,
  cons: out.cons,
}, null, 2));
