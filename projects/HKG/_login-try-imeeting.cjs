const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const loadAlias = (a) => {
  const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  const line = ACC.find((l) => cellsOf(l)[0] === a);
  const c = cellsOf(line);
  return { user: c[1], pass: c[2] };
};
(async () => {
  const OUT = path.join(__dirname, 'results', '_login-try-imeeting');
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  const page = await (await browser.newContext({ locale: 'vi-VN' })).newPage();
  page.on('console', (m) => fs.appendFileSync(path.join(OUT, 'console.txt'), m.type() + ' ' + m.text() + '\n'));
  const a = loadAlias('admin_A');
  await page.goto('https://imeeting.ddns.net/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, '01-before.png'), fullPage: true });
  const user = page.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
  await user.waitFor({ state: 'visible', timeout: 45000 });
  // dump tenant UI
  const tenantInfo = await page.evaluate(() => ({
    body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 1500),
    tenantLink: !!document.querySelector('#AbpTenantSwitchLink'),
    tenantText: (document.querySelector('#AbpTenantSwitchLink') || {}).innerText || null,
    selects: [...document.querySelectorAll('select')].map((s) => ({ id: s.id, options: [...s.options].map((o) => o.text) })),
  }));
  fs.writeFileSync(path.join(OUT, 'tenant.json'), JSON.stringify(tenantInfo, null, 2));
  const switchTenant = page.locator('#AbpTenantSwitchLink');
  if (await switchTenant.count()) {
    await switchTenant.click();
    await page.waitForTimeout(500);
    await page.locator('#Input_Name').fill('imeeting');
    await page.locator('.modal').filter({ has: page.locator('#Input_Name') }).getByRole('button', { name: 'Lưu' }).click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, '02-tenant.png'), fullPage: true });
  }
  await user.click({ force: true });
  await user.evaluate((el) => el.removeAttribute('readonly'));
  await user.fill(a.user);
  const pass = page.locator('input[type=password]');
  await pass.click({ force: true });
  await pass.evaluate((el) => el.removeAttribute('readonly'));
  await pass.fill(a.pass);
  await page.screenshot({ path: path.join(OUT, '03-filled.png'), fullPage: true });
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(8000);
  await page.screenshot({ path: path.join(OUT, '04-after.png'), fullPage: true });
  const after = await page.evaluate(() => ({
    url: location.href,
    title: document.title,
    body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 2500),
    errors: [...document.querySelectorAll('.validation-summary-errors, .text-danger, .alert, .field-validation-error, .ant-alert')]
      .map((e) => e.innerText.trim()).filter(Boolean),
  }));
  fs.writeFileSync(path.join(OUT, 'after.json'), JSON.stringify(after, null, 2));
  console.log(JSON.stringify({ url: after.url, title: after.title, errors: after.errors, body: after.body.slice(0, 400) }, null, 2));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
