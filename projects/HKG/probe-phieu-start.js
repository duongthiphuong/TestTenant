/** Probe: chỗ gắn phiếu lấy ý kiến + màn sau Bắt đầu/Tham gia có video/Zoom không */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');
const OUT = path.join(__dirname, 'results', `_probe-phieu-start-${Date.now()}`);
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = {};

  await seed.login(page, accounts.admin_A);
  await seed.gotoMeetings(page);
  const search = page.locator('#txt-search').first();
  await search.fill('QA_QC2');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  const row = page.locator('.e-row').filter({ hasText: 'QA_QC2' }).first();
  await row.locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, '01-edit.png'), fullPage: true });

  report.editUrl = page.url();
  report.editBody = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 2500);
  report.phieuRelated = await page.evaluate(() =>
    [...document.querySelectorAll('button, a, .nav-link, [role="tab"], li')]
      .map((e) => (e.innerText || e.title || '').replace(/\s+/g, ' ').trim())
      .filter((t) => /phiếu|ý kiến|biểu quyết|Thêm/i.test(t))
      .slice(0, 40)
  );

  // thử click nút/tab phiếu
  const clicked = await page.evaluate(() => {
    const el = [...document.querySelectorAll('button, a, .nav-link, span')]
      .reverse()
      .find((e) => /Thêm phiếu lấy ý kiến|Phiếu lấy ý kiến|Phiếu biểu quyết/i.test((e.innerText || '').trim()));
    if (!el) return null;
    el.click();
    return (el.innerText || '').trim();
  });
  report.clickedPhieu = clicked;
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, '02-phieu.png'), fullPage: true });
  report.afterPhieu = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 1500);

  // chu_tri vào phòng
  await seed.login(page, accounts.chu_tri);
  await page.goto(seed.BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.getByText('QA_QC2', { exact: false }).first().click({ force: true });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(OUT, '03-waiting.png'), fullPage: true });
  const join = page.getByRole('button', { name: /Tham gia phiên họp/i });
  if (await join.isVisible().catch(() => false)) {
    await join.click();
    await page.waitForTimeout(4500);
  }
  await page.screenshot({ path: path.join(OUT, '04-in-room.png'), fullPage: true });
  report.room = await page.evaluate(() => ({
    url: location.href,
    hasVideoEl: !!document.querySelector('video'),
    hasZoomIframe: !!document.querySelector('iframe[src*="zoom"], iframe[src*="webex"], iframe[src*="teams"], iframe[src*="meet.google"], iframe[src*="jitsi"]'),
    btns: [...document.querySelectorAll('button, a.btn, .btn')]
      .map((e) => (e.innerText || e.title || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 60),
    body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 1200),
  }));

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ out: OUT, phieuRelated: report.phieuRelated, clicked: report.clickedPhieu, room: { url: report.room.url, video: report.room.hasVideoEl, zoom: report.room.hasZoomIframe, btns: report.room.btns.slice(0, 20) } }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
