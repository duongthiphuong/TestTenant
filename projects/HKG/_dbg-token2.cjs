const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');
(async () => {
  const b = await L.chromium.launch({ headless: true, channel: 'msedge' }).catch(() => L.chromium.launch({ headless: true }));
  const ctx = await b.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  let bearer = null;
  page.on('request', (r) => {
    const h = r.headers().authorization;
    if (h && /^Bearer\s+\S+$/i.test(h) && r.url().startsWith(L.BASE)) bearer = h;
  });
  const a = L.loadAlias('admin_A');
  await page.goto(L.BASE + '/auth/login', { waitUntil: 'domcontentloaded' });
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
  await page.waitForURL((u) => u.origin === L.BASE && /^\/admin/.test(u.pathname), { timeout: 60000 });
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  const dump = await page.evaluate(() => {
    const out = { url: location.href, ls: {}, ss: {} };
    for (const [k, v] of Object.entries(localStorage)) out.ls[k] = String(v).slice(0, 120);
    for (const [k, v] of Object.entries(sessionStorage)) out.ss[k] = String(v).slice(0, 120);
    return out;
  });
  fs.mkdirSync(path.join(__dirname, 'results', '_dbg-token2'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'results', '_dbg-token2', 'storage.json'), JSON.stringify({ bearer: !!bearer, dump }, null, 2));
  console.log('bearer', !!bearer, 'url', dump.url, 'lsKeys', Object.keys(dump.ls), 'ssKeys', Object.keys(dump.ss));
  // try fetch abp
  const conf = await page.evaluate(async (expected) => {
    let authorization = null;
    for (const storage of [localStorage, sessionStorage]) {
      for (const key of Object.keys(storage)) {
        try {
          const value = JSON.parse(storage.getItem(key));
          const token = value && (value.access_token || value.accessToken);
          if (token) authorization = 'Bearer ' + token;
        } catch {}
      }
    }
    const r = await fetch(expected + '/api/abp/application-configuration', { headers: authorization ? { Authorization: authorization } : {} });
    const json = await r.json().catch(() => null);
    return { status: r.status, hasAuth: !!authorization, user: json && json.currentUser, tenant: json && json.currentTenant };
  }, L.BASE);
  console.log(JSON.stringify(conf, null, 2));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
