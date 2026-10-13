/** Cổng môi trường HKG (E-02 / Phase 0.5): đúng hệ · login 6 vai trò · canary mở /admin/meetings/types. Không ghi mật khẩu. */
const path = require('path'), fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const EXPECT = 'https://hopkhonggiay.ddns.net';
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const acc = (a) => { const l = ACC.find((x) => x.includes('| `' + a + '`')); const c = l.split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `env-gate-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await chromium.launch({ headless: true });
  const rows = [];
  for (const alias of ['admin_A', 'chu_tri', 'ho_tro', 'thu_ky', 'thanh_vien', 'quan_ly']) {
    const t0 = Date.now(); const a = acc(alias);
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: false });
    const page = await ctx.newPage(); let r = { alias };
    try {
      await page.goto(EXPECT + '/auth/login', { waitUntil: 'networkidle' });
      r.loginUrl = new URL(page.url()).origin;
      await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
      await page.fill('input[type=password]', a.pass);
      await page.locator('button[type=submit]').click();
      await page.waitForTimeout(6000);
      r.afterLogin = new URL(page.url()).pathname;
      r.loggedIn = !/login/.test(r.afterLogin);
      await page.goto(EXPECT + '/admin/meetings/types', { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
      r.canaryPath = new URL(page.url()).pathname;
      r.canaryRows = await page.locator('.ant-table-tbody tr.ant-table-row').count();
      await page.screenshot({ path: path.join(OUT, `${alias}.png`) });
    } catch (e) { r.error = String(e.message).split('\n')[0]; }
    r.ms = Date.now() - t0; rows.push(r); await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify({ url: EXPECT, time: new Date().toISOString(), rows }, null, 2));
  console.log(OUT); console.table(rows);
})();
