/** Dò cách mở Đồng bộ trên tab Tài liệu (D-102). */
const L = require('./w3-lib');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, 'results', '_dbg-sync-cfg');
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await L.chromium.launch({ headless: true, channel: 'msedge' }).catch(() => L.chromium.launch({ headless: true }));
  const s = await L.login(b, 'admin_A');
  const page = s.page;
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.locator('button').filter({ hasText: /Thêm mới/ }).first().click();
  await page.waitForTimeout(2500);
  // title
  await page.locator('label, .ant-form-item-label').filter({ hasText: /Tiêu đề/ }).first()
    .locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]//input').fill('QA-AUTOTEST SYNCDBG ' + L.RUN_ID).catch(() => null);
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
  await page.screenshot({ path: path.join(OUT, '01-tab.png'), fullPage: true });
  const probe = await page.evaluate(() => {
    const text = document.body.innerText.replace(/\s+/g, ' ');
    const near = [...document.querySelectorAll('*')].filter((e) => (e.innerText || '').includes('Tài liệu chung') && e.children.length < 30).slice(0, 5);
    return {
      hasSync: /Đồng bộ/.test(text),
      hasCommon: /Tài liệu chung/.test(text),
      nearHtml: near.map((e) => e.outerHTML.slice(0, 500)),
      buttons: [...document.querySelectorAll('button,[role=button],.anticon')].map((b) => ({
        t: (b.innerText || b.getAttribute('aria-label') || b.className || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        vis: !!(b.offsetParent || b.getClientRects().length),
      })).filter((x) => x.vis && x.t).slice(0, 40),
    };
  });
  fs.writeFileSync(path.join(OUT, 'probe1.json'), JSON.stringify(probe, null, 2));
  // click Tài liệu chung
  await page.getByText('Tài liệu chung').first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, '02-click-label.png'), fullPage: true });
  // thử mọi icon trong vùng nhóm
  const clicks = await page.evaluate(async () => {
    const log = [];
    const root = [...document.querySelectorAll('*')].find((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && /Tài liệu chung/.test(n.textContent || '')));
    const box = root?.closest('li,tr,.ant-list-item,div') || root?.parentElement;
    if (!box) return [{ err: 'no box' }];
    const acts = [...box.querySelectorAll('button,a,[role=button],.anticon,span[class*=icon]')];
    for (const a of acts.slice(0, 8)) {
      log.push({ t: (a.innerText || a.className || '').slice(0, 60) });
      try { a.click(); } catch {}
    }
    return log;
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, '03-after-icons.png'), fullPage: true });
  const t2 = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 2500));
  fs.writeFileSync(path.join(OUT, 'probe2.json'), JSON.stringify({ clicks, hasSync: /Đồng bộ/.test(t2), sample: t2 }, null, 2));
  // bấm +
  await page.locator('div,section').filter({ hasText: /Nhóm tài liệu/ }).locator('button').filter({ hasText: /^\s*\+\s*$|^Thêm/ }).first().click().catch(() => null);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, '04-plus.png'), fullPage: true });
  const t3 = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 2500));
  fs.writeFileSync(path.join(OUT, 'probe3.json'), JSON.stringify({ hasSync: /Đồng bộ/.test(t3), sample: t3 }, null, 2));
  await s.ctx.close();
  await b.close();
  console.log('OUT', OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
