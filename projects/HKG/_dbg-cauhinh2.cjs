const L = require('./w3-lib');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, 'results', '_dbg-cauhinh');
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await L.chromium.launch({ headless: true, channel: 'msedge' }).catch(() => L.chromium.launch({ headless: true }));
  const s = await L.login(b, 'admin_A');
  const page = s.page;
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.locator('button').filter({ hasText: /Thêm mới/ }).first().click();
  await page.waitForTimeout(2500);
  await page.locator('label, .ant-form-item-label').filter({ hasText: /Tiêu đề/ }).first()
    .locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]//input').fill('QA-AUTOTEST CFG2 ' + L.RUN_ID).catch(() => null);
  for (const lab of ['Loại phiên họp', 'Địa điểm']) {
    const item = page.locator('.ant-form-item').filter({ hasText: new RegExp(lab) }).first();
    const sel = item.locator('.ant-select').first();
    if (await sel.count()) {
      await sel.click();
      await page.waitForTimeout(400);
      await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click().catch(() => null);
    }
  }
  await page.locator('.ant-tabs-tab').filter({ hasText: /^Tài liệu$/ }).first().click();
  await page.waitForTimeout(2000);
  // chọn Tài liệu chung
  await page.locator('text=Tài liệu chung').first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(800);
  const dump = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('button,a,[role=button],span,div')].filter((e) => /Cấu hình/.test(e.innerText || '') && (e.innerText || '').length < 40);
    return nodes.slice(0, 10).map((e) => ({
      tag: e.tagName,
      role: e.getAttribute('role'),
      cls: (e.className || '').toString().slice(0, 80),
      text: (e.innerText || '').replace(/\s+/g, ' ').trim(),
      aria: e.getAttribute('aria-label'),
    }));
  });
  fs.writeFileSync(path.join(OUT, 'nodes.json'), JSON.stringify(dump, null, 2));
  console.log('nodes', dump);
  const cfg = page.locator('button, a, [role=button], span').filter({ hasText: /^\s*Cấu hình\s*$/ }).first();
  console.log('count', await cfg.count());
  if (await cfg.count()) {
    await cfg.click({ force: true });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, 'cfg2.png'), fullPage: true });
    const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    fs.writeFileSync(path.join(OUT, 'cfg2.txt'), t);
    console.log('sync', /Đồng bộ/.test(t), 'duyet', /Người duyệt/.test(t));
    console.log(t.slice(t.indexOf('Cấu hình') >= 0 ? Math.max(0, t.indexOf('Đồng bộ') - 80) : 0, 1500));
  }
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
  await s.ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
