const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
function loadAdmin(file) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  const line = lines.find((l) => cellsOf(l)[0] === 'admin_A');
  const c = cellsOf(line);
  return { user: c[1], pass: c[2] };
}
(async () => {
  const a = loadAdmin(path.join(__dirname, 'docs', 'account.md'));
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  const page = await (await browser.newContext({ locale: 'vi-VN' })).newPage();
  await page.goto('https://imeeting.ddns.net/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  const user = page.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
  await user.waitFor({ state: 'visible', timeout: 45000 });
  await user.click({ force: true });
  await user.evaluate((el) => el.removeAttribute('readonly'));
  await user.fill(a.user);
  const pass = page.locator('input[type=password]');
  await pass.click({ force: true });
  await pass.evaluate((el) => el.removeAttribute('readonly'));
  await pass.fill(a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(8000);
  const info = await page.evaluate(() => ({
    url: location.href,
    body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 300),
    bad: /không đúng/i.test(document.body.innerText),
  }));
  console.log(JSON.stringify({ source: 'docs/account.md', alias: 'admin_A', ok: /\/admin/.test(info.url), bad: info.bad, path: new URL(info.url).pathname }));
  await browser.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
