const L = require('./w3-lib');
(async () => {
  const b = await L.chromium.launch({ headless: true, channel: 'msedge' }).catch(() => L.chromium.launch({ headless: true }));
  const ctx = await b.newContext({ locale: 'vi-VN' });
  const page = await ctx.newPage();
  const apis = [];
  page.on('response', async (r) => {
    const u = r.url();
    if (/\/(api|odata)\//i.test(u) && r.status() < 500) apis.push({ status: r.status(), url: u.slice(0, 160) });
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
  await page.waitForURL((u) => /\/admin/.test(u.pathname), { timeout: 60000 });
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(4000);
  console.log('unique api hosts', [...new Set(apis.map((x) => new URL(x.url).origin))]);
  console.log(apis.slice(0, 15));
  const probe = await page.evaluate(async () => {
    let token = null;
    for (const storage of [localStorage, sessionStorage]) {
      for (const key of Object.keys(storage)) {
        try {
          const v = JSON.parse(storage.getItem(key));
          if (v && v.access_token) token = v.access_token;
        } catch {}
      }
    }
    const hosts = ['https://imeeting.ddns.net', 'https://hopkhonggiay.ddns.net'];
    const paths = ['/api/abp/application-configuration', '/odata/Meetings?$top=1&$select=Id,Title'];
    const out = [];
    for (const host of hosts) {
      for (const p of paths) {
        const r = await fetch(host + p, { headers: { Authorization: 'Bearer ' + token } });
        const t = await r.text();
        out.push({ host, p, status: r.status, kind: t.trim().startsWith('<') ? 'html' : (t[0] === '{' || t[0] === '[' ? 'json' : 'other'), head: t.slice(0, 80) });
      }
    }
    return out;
  });
  console.log(JSON.stringify(probe, null, 2));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
