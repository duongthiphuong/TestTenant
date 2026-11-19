/** Thử đăng nhập — chỉ in alias + nguồn file OK/FAIL, không in mật khẩu. */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

function load(file) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  const out = {};
  for (const l of lines) {
    const c = cellsOf(l);
    if (c[0] && c[1] && c[2] && /admin_A|chu_tri|quan_ly|thanh_vien/.test(c[0])) out[c[0]] = { user: c[1], pass: c[2] };
  }
  return out;
}

async function tryLogin(page, user, pass) {
  await page.goto('https://imeeting.ddns.net/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const userLoc = page.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
  await userLoc.waitFor({ state: 'visible', timeout: 45000 });
  await userLoc.click({ force: true });
  await userLoc.evaluate((el) => el.removeAttribute('readonly'));
  await userLoc.fill(user);
  const passLoc = page.locator('input[type=password]');
  await passLoc.click({ force: true });
  await passLoc.evaluate((el) => el.removeAttribute('readonly'));
  await passLoc.fill(pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(6000);
  const url = page.url();
  const body = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 500));
  const ok = /imeeting\.ddns\.net\/admin/.test(url);
  const badPass = /không đúng|invalid|sai/i.test(body);
  return { ok, url, badPass, body: body.slice(0, 200) };
}

(async () => {
  const sources = [
    { name: 'account.md', data: load(path.join(__dirname, 'account.md')) },
    { name: 'docs/account.md', data: load(path.join(__dirname, 'docs', 'account.md')) },
  ];
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  const page = await (await browser.newContext({ locale: 'vi-VN' })).newPage();
  const results = [];
  for (const src of sources) {
    for (const alias of Object.keys(src.data)) {
      const r = await tryLogin(page, src.data[alias].user, src.data[alias].pass);
      results.push({ source: src.name, alias, ok: r.ok, badPass: r.badPass, urlHost: new URL(r.url).host + new URL(r.url).pathname.split('?')[0] });
      console.log(JSON.stringify(results[results.length - 1]));
      if (r.ok) {
        // logout-ish: clear cookies
        await page.context().clearCookies();
        await page.goto('https://imeeting.ddns.net/auth/login', { waitUntil: 'domcontentloaded' }).catch(() => null);
      }
    }
  }
  fs.mkdirSync(path.join(__dirname, 'results', '_login-cred-check'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'results', '_login-cred-check', 'RESULT.json'), JSON.stringify(results, null, 2));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
