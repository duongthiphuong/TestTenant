const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const BASE = 'https://imeeting.ddns.net';
function loadAdmin() {
  const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  const c = cellsOf(fs.readFileSync(path.join(__dirname, 'docs', 'account.md'), 'utf8').split('\n').find((l) => cellsOf(l)[0] === 'admin_A'));
  return { user: c[1], pass: c[2] };
}
(async () => {
  const OUT = path.join(__dirname, 'results', '_probe-meetings-btn');
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1600, height: 1000 } })).newPage();
  const a = loadAdmin();
  await page.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded' });
  const user = page.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
  await user.waitFor({ state: 'visible' });
  await user.click({ force: true });
  await user.evaluate((el) => el.removeAttribute('readonly'));
  await user.fill(a.user);
  const pass = page.locator('input[type=password]');
  await pass.click({ force: true });
  await pass.evaluate((el) => el.removeAttribute('readonly'));
  await pass.fill(a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForURL((u) => /\/admin/.test(u.pathname), { timeout: 60000 });
  await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(OUT, 'meetings.png'), fullPage: true });
  const info = await page.evaluate(() => ({
    url: location.href,
    buttons: [...document.querySelectorAll('button,a.ant-btn')].filter((e) => e.offsetParent).map((b) => ({
      text: (b.innerText || '').replace(/\s+/g, ' ').trim(),
      aria: b.getAttribute('aria-label'),
      id: b.id,
      cls: b.className.slice(0, 80),
    })).filter((b) => b.text || b.aria).slice(0, 40),
    body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 800),
  }));
  fs.writeFileSync(path.join(OUT, 'info.json'), JSON.stringify(info, null, 2));
  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
