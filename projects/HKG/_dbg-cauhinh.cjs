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
    .locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]//input').fill('QA-AUTOTEST CFG ' + L.RUN_ID).catch(() => null);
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
  await page.waitForTimeout(1800);
  await page.getByRole('button', { name: /Cấu hình/ }).first().click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, 'cfg.png'), fullPage: true });
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  fs.writeFileSync(path.join(OUT, 'cfg.txt'), t);
  console.log('sync', /Đồng bộ/.test(t), 'duyet', /Người duyệt/.test(t), 'truycap', /truy cập/i.test(t), 'chuanbi', /chuẩn bị/i.test(t));
  console.log(t.slice(0, 1200));
  // đóng form
  await page.getByRole('button', { name: 'Đóng', exact: true }).last().click().catch(() => null);
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: /Quay lại/ }).first().click().catch(() => null);
  await page.waitForTimeout(1000);
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const them = await page.locator('button').filter({ hasText: /Thêm mới/ }).first().isVisible();
  console.log('Thêm mới visible after close', them);
  await s.ctx.close();
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
