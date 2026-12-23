// Dùng chung cho các wave «Check lại» (PLAN-checklai-20261223.md)
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
export const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BASE = 'https://i-attendance.ddns.net/sgddtlangson';

export function loadCred(alias = 'admin_A', file = 'account.md') {
  const line = fs.readFileSync(path.join(ROOT, file), 'utf8')
    .split(/\r?\n/).find((l) => l.includes(alias) && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

export async function login(page, cred) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
    await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
}

export async function open(runPrefix) {
  xacNhanDungHe(BASE, BASE);
  const runId = `${runPrefix}-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
  const out = path.join(ROOT, 'results', runId);
  const evid = path.join(out, 'evidence');
  fs.mkdirSync(evid, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const api = [];
  page.on('response', async (r) => {
    const u = r.url();
    if (!/\/api\//.test(u)) return;
    const req = r.request();
    api.push({ method: req.method(), status: r.status(), url: u, body: (await r.text().catch(() => '')).slice(0, 600) });
  });
  const text = () => page.evaluate(() => (document.body?.innerText || '').replace(/[ \t]+/g, ' ').replace(/\n+/g, '\n').trim());
  const shot = async (name) => {
    const f = path.join(evid, `${name}.png`);
    await page.screenshot({ path: f });
    return f;
  };
  return { runId, out, evid, browser, page, api, text, shot };
}
