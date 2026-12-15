import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const md = fs.readFileSync(path.resolve(dir, '../../../account.md'), 'utf8');
const rows = [...md.matchAll(/\| `([^`]+)` \| `([^`]+)` \| `([^`]+)` \|/g)].map((m) => ({
  alias: m[1],
  user: m[2],
  pass: m[3],
}));

const tries = [
  {
    base: 'https://congduc-qc.qchub.vn',
    user: 'admin',
    pass: rows.find((r) => r.alias === 'host_admin_qc').pass,
    alias: 'qc',
  },
  {
    base: 'https://congduc-qc.qchub.vn',
    user: 'admin',
    pass: rows.find((r) => r.alias === 'host_admin').pass,
    alias: 'uat-pass-on-qc',
  },
  {
    base: 'https://congduclangson.ddns.net',
    user: 'admin',
    pass: rows.find((r) => r.alias === 'host_admin').pass,
    alias: 'uat-root',
  },
  {
    base: 'https://congduclangson.ddns.net/denkycung',
    user: 'admin',
    pass: rows.find((r) => r.alias === 'host_admin').pass,
    alias: 'uat-denkycung',
  },
];

const browser = await chromium.launch({ headless: true });
for (const t of tries) {
  const page = await browser.newPage();
  let ok = false;
  for (const loginPath of ['/Login', '/admin/Login', '/Admin/Login']) {
    const res = await page
      .goto(t.base.replace(/\/$/, '') + loginPath, {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      })
      .catch(() => null);
    if (!res) continue;
    await page.waitForTimeout(600);
    const u = page
      .locator(
        '#LoginForm_UserName, input[name="LoginForm.UserName"], input[name="UserName"], input[type="text"]'
      )
      .first();
    if (!(await u.count())) continue;
    await u.fill(t.user);
    await page.locator('input[type="password"]').first().fill(t.pass);
    await page
      .locator('button[type="submit"], button:has-text("Đăng nhập")')
      .first()
      .click();
    await page.waitForTimeout(2500);
    ok = !/\/Login/i.test(page.url());
    console.log(t.alias, loginPath, '->', page.url(), ok ? 'OK' : 'FAIL');
    break;
  }
  if (!ok) console.log(t.alias, 'no success');
  await page.close();
}
await browser.close();
