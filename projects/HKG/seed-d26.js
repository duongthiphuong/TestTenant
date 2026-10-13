/**
 * Seed D-26: gán `quan_ly` làm QL lịch đơn vị «Phòng Công nghệ thông tin» (bước dựng môi trường một lần, giữ lâu).
 * Idempotent: đã gán thì thoát. Ghi bằng chứng vào results/seed-d26-<stamp>/. Log chỉ alias (D-04).
 *   node --use-system-ca projects/HKG/seed-d26.js
 */
const path = require('path'), fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const BASE = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `seed-d26-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const al = (a) => { const c = ACC.find((l) => l.includes('`' + a + '`')).split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };
(async () => {
  const b = await chromium.launch({ headless: true });
  const ctx = await b.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const log = [];
  p.on('request', (r) => { if (r.method() !== 'GET' && /\/api\//.test(r.url())) log.push(r.method() + ' ' + r.url().replace(BASE, '') + ' ' + (r.postData() || '').slice(0, 300)); });
  const a = al('admin_A');
  await p.goto(BASE + '/auth/login', { waitUntil: 'networkidle' });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await p.fill('input[type=password]', a.pass);
  await p.locator('button[type=submit]').click();
  await p.waitForTimeout(6000);
  await p.goto(BASE + '/admin/organization-unit-calendar-managers', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  for (let i = 0; i < 6; i++) {
    const sw = p.locator('.ant-tree-switcher_close');
    if (!(await sw.count())) break;
    for (const s of await sw.all()) await s.click().catch(() => null);
    await p.waitForTimeout(700);
  }
  await p.getByText('Phòng Công nghệ thông tin', { exact: true }).first().click();
  await p.waitForTimeout(2500);
  const before = await p.locator('.ant-table-tbody').last().innerText().catch(() => '');
  if (/QA-AUTOTEST Quản lý lịch/.test(before)) { console.log('Đã gán từ trước — không làm gì'); await p.screenshot({ path: path.join(OUT, 'da-co.png') }); await b.close(); return; }
  await p.getByText('Thêm người quản lý').last().click();
  await p.waitForTimeout(2000);
  const inp = p.locator('.ant-modal input').first();
  await inp.fill('QA-AUTOTEST');
  await inp.press('Enter');
  await p.locator('.ant-modal .ant-table-row').first().waitFor({ timeout: 20000 }).catch(() => null);
  await p.screenshot({ path: path.join(OUT, '1-tim.png') });
  const row = p.locator('.ant-modal tr, [role=dialog] tr').filter({ hasText: /Quản lý lịch/ }).first();
  console.log('row', await row.count());
  if (!(await row.count())) { console.log('KHÔNG tìm thấy quan_ly trong danh sách availableUsers'); await b.close(); process.exit(2); }
  await row.locator('input[type=checkbox]').first().check();
  await p.getByRole('button', { name: /^Đồng ý$/ }).click();
  await p.waitForTimeout(3000);
  await p.screenshot({ path: path.join(OUT, '2-sau-dong-y.png') });
  const after = await p.locator('.ant-table-tbody').last().innerText().catch(() => '');
  const ok = /QA-AUTOTEST Quản lý lịch/.test(after);
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ url: BASE, time: new Date().toISOString(), ok, api: log, rowsAfter: after.replace(/\s+/g, ' ').slice(0, 200) }, null, 2));
  console.log(ok ? 'ĐÃ GÁN D-26' : 'CHƯA THẤY dòng sau khi gán', log);
  await b.close();
  process.exit(ok ? 0 : 1);
})();
