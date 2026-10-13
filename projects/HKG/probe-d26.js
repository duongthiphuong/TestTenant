// Probe D-26: màn QL lịch đơn vị — đọc trạng thái dòng «Phòng Công nghệ thông tin» + ghi lại API. Chỉ đọc.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const BASE = 'https://hopkhonggiay.ddns.net';
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const al = (a) => { const c = ACC.find((l) => l.includes('`' + a + '`')).split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };
(async () => {
  const b = await chromium.launch({ headless: true });
  const ctx = await b.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const reqs = [];
  p.on('request', (r) => { if (/\/api\/|odata/.test(r.url())) reqs.push(r.method() + ' ' + r.url().replace(BASE, '') + ' ' + (r.postData() || '').slice(0, 200)); });
  const a = al('admin_A');
  await p.goto(BASE + '/auth/login', { waitUntil: 'networkidle' });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await p.fill('input[type=password]', a.pass);
  await p.locator('button[type=submit]').click();
  await p.waitForTimeout(6000);
  await p.goto(BASE + '/admin/organization-unit-calendar-managers', { waitUntil: 'networkidle' });
  await p.waitForTimeout(3000);
  for (let i = 0; i < 6; i++) {
    const sw = p.locator('.ant-tree-switcher_close');
    if (!(await sw.count())) break;
    for (const s of await sw.all()) await s.click().catch(() => null);
    await p.waitForTimeout(800);
  }
  console.log('TREE', await p.evaluate(() => [...document.querySelectorAll('.ant-tree-title')].map((e) => e.innerText).join(' | ')));
  const t = p.getByText('Phòng Công nghệ thông tin', { exact: true }).first();
  console.log('hasT', await t.count());
  if (await t.count()) {
    reqs.length = 0;
    await t.click();
    await p.waitForTimeout(3000);
    console.log(await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(-700)));
    console.log('REQ2\n' + [...new Set(reqs)].join('\n'));
  }
  if (process.argv[2]==='add') {
    reqs.length=0;
    await p.getByText('Thêm người quản lý').last().click();await p.waitForTimeout(2500);
    const dump = () => p.evaluate(() => [...document.querySelectorAll('.ant-modal-content,.ant-drawer-content')].map((e) => e.innerText.replace(/\s+/g, ' ')).join(' || ').slice(0, 800));
    console.log('MODAL', await dump());
    const inp = p.locator('.ant-modal input, .ant-drawer input').first();
    if (await inp.count()) { await inp.fill('Quản lý lịch'); await p.waitForTimeout(2500); }
    console.log('MODAL2', await dump());
    console.log('REQ3\n' + [...new Set(reqs)].join('\n'));
  }
  await p.screenshot({ path: path.join(__dirname, 'results', 'probe-d26.png') });
  await b.close();
})();
