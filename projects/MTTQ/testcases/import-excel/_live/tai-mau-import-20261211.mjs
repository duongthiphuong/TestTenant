/**
 * Tải bản mẫu import mới nhất từ màn «Tải mẫu Excel».
 * Chỉ đọc file mẫu, không import hồ sơ.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))('playwright');

const account = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const uatPass = (account.match(/\|\s*`admin`\s*\|\s*`([^`]+)`\s*\|\s*`ADMIN_SUPER`/) || [])[1];
const prodPass = (account.match(/`admin_prod`\s*\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];

const targets = [
  { name: 'uat', base: 'https://ubmattran-caobang.ddns.net', user: 'admin', pass: uatPass },
  { name: 'prod', base: 'https://langnghedannoi.caobang.gov.vn', user: 'admin', pass: prodPass },
];

async function login(page, base, user, pass) {
  const urls = [`${base}/admin/Account/Login`, `${base}/Account/Login`];
  let last = '';
  for (const url of urls) {
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch((e) => ({ error: e }));
    if (res?.error) {
      last = String(res.error.message || res.error);
      continue;
    }
    const userBox = page.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
    if (!(await userBox.count())) {
      last = `không thấy ô đăng nhập tại ${page.url()}`;
      continue;
    }
    await userBox.fill(user);
    await page.fill('input[name="LoginInput.Password"]', pass);
    await Promise.all([
      page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}),
      page.click('button[type="submit"]'),
    ]);
    if (!/Login/i.test(new URL(page.url()).pathname)) return { ok: true, url: page.url() };
    last = `vẫn ở trang đăng nhập: ${page.url()}`;
  }
  return { ok: false, reason: last };
}

const browser = await chromium.launch({ headless: true });
const report = [];
try {
  for (const t of targets) {
    const item = { env: t.name, base: t.base, ok: false };
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true, acceptDownloads: true });
    const page = await ctx.newPage();
    try {
      if (!t.pass) throw new Error('thiếu mật khẩu trong account.md');
      const logged = await login(page, t.base, t.user, t.pass);
      item.login = logged;
      if (!logged.ok) throw new Error(logged.reason || 'đăng nhập thất bại');
      const importUrl = `${t.base}/admin/Petitions/Import`;
      const nav = await page.goto(importUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
      item.importStatus = nav?.status() ?? null;
      item.importUrl = page.url();
      item.pageText = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 500);
      const btn = page.locator('a, button').filter({ hasText: /Tải mẫu Excel/i }).first();
      if (!(await btn.count())) throw new Error('không thấy nút Tải mẫu Excel');
      item.href = await btn.getAttribute('href');
      const [dl] = await Promise.all([
        page.waitForEvent('download', { timeout: 45000 }),
        btn.click(),
      ]);
      item.suggested = dl.suggestedFilename();
      const dest = path.join(HERE, `mau-import-${t.name}-20261211.xlsx`);
      await dl.saveAs(dest);
      const st = fs.statSync(dest);
      item.saved = dest;
      item.bytes = st.size;
      item.ok = st.size > 0;
    } catch (e) {
      item.error = String(e.message || e).slice(0, 400);
    }
    await ctx.close();
    report.push(item);
    console.log(JSON.stringify(item));
  }
} finally {
  await browser.close();
}
fs.writeFileSync(path.join(HERE, 'tai-mau-import-20261211.json'), JSON.stringify(report, null, 2));
if (!report.some((r) => r.ok)) process.exit(2);
