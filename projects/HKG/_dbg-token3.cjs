const L = require('./w3-lib');
(async () => {
  const b = await L.chromium.launch({ headless: true, channel: 'msedge' }).catch(() => L.chromium.launch({ headless: true }));
  const ctx = await b.newContext({ locale: 'vi-VN' });
  const page = await ctx.newPage();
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
  await page.waitForTimeout(2000);
  const conf = await page.evaluate(async (expected) => {
    let authorization = null;
    for (const storage of [localStorage, sessionStorage]) {
      for (const key of Object.keys(storage)) {
        try {
          const value = JSON.parse(storage.getItem(key));
          if (value && value.access_token) authorization = 'Bearer ' + value.access_token;
        } catch {}
      }
    }
    const r = await fetch(expected + '/api/abp/application-configuration', { headers: { Authorization: authorization } });
    const text = await r.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return {
      status: r.status,
      keys: json && Object.keys(json),
      currentUser: json && json.currentUser,
      top: json && Object.fromEntries(Object.entries(json).slice(0, 8).map(([k, v]) => [k, v && typeof v === 'object' ? Object.keys(v).slice(0, 10) : typeof v])),
      textHead: text.slice(0, 300),
    };
  }, L.BASE);
  console.log(JSON.stringify(conf, null, 2));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
