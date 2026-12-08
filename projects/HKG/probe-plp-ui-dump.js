/** Dump UI tab Phiếu sau mở Sửa từ list (không dùng administrationMeetingId). */
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const L = require('./w5-lib');

const OUT = path.join(__dirname, 'results', '_plp-ui-dump');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A');
  const ids = await L.userIds(adm);
  const tpl = await L.findTemplate(adm);
  const m = await L.seedMeeting(adm, ids, tpl, { tag: 'PLP_UI', tomorrow: { hh: 11 }, durMin: 45 });

  // Path A: list + Edit/Sửa
  await adm.page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await adm.page.waitForTimeout(2000);
  const se = adm.page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  await se.fill(m.title);
  await se.press('Enter');
  await adm.page.waitForTimeout(3000);
  const row = adm.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first();
  const editBtns = await row.locator('button').evaluateAll((els) =>
    els.map((b) => ({
      aria: b.getAttribute('aria-label') || '',
      title: b.getAttribute('title') || '',
      text: (b.innerText || '').replace(/\s+/g, ' ').trim(),
    }))
  );
  await adm.page.screenshot({ path: path.join(OUT, '01-list.png'), fullPage: true });
  const edit = row.locator('button[aria-label="Sửa"], button[aria-label="Edit"], button[title="Sửa"], button[title="Edit"]').first();
  const hasEdit = (await edit.count()) > 0;
  if (hasEdit) await edit.click({ timeout: 15000 });
  await adm.page.waitForTimeout(4000);
  await adm.page.screenshot({ path: path.join(OUT, '02-after-edit.png'), fullPage: true });

  const tabs = await adm.page.locator('.ant-tabs-tab').allInnerTexts().catch(() => []);
  const tab = adm.page.locator('.ant-tabs-tab').filter({ hasText: /Phiếu/ }).first();
  if (await tab.count()) {
    await tab.click();
    await adm.page.waitForTimeout(2000);
  }
  await adm.page.screenshot({ path: path.join(OUT, '03-phieu.png'), fullPage: true });

  const info = await adm.page.evaluate(() => {
    const panels = [...document.querySelectorAll('[id*="panel"], [id*="voting"], [id*="Voting"]')]
      .slice(0, 50)
      .map((e) => ({ id: e.id, cls: String(e.className || '').slice(0, 100), tag: e.tagName }));
    const btns = [...document.querySelectorAll('button')]
      .filter((b) => b.offsetParent)
      .map((b) => ({
        text: (b.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        aria: b.getAttribute('aria-label') || '',
        title: b.getAttribute('title') || '',
      }));
    const footer = [...document.querySelectorAll('button')]
      .map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => /Lưu|Hủy|Huỷ|Công bố|Gửi/i.test(t));
    return {
      url: location.href,
      title: document.title,
      body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 1500),
      panels,
      btns,
      footer,
    };
  });

  fs.writeFileSync(
    path.join(OUT, 'DUMP.json'),
    JSON.stringify({ meeting: m, editBtns, hasEdit, tabs, info }, null, 2)
  );
  console.log('editBtns', JSON.stringify(editBtns));
  console.log('hasEdit', hasEdit);
  console.log('tabs', tabs);
  console.log('url', info.url);
  console.log('footer', info.footer);
  console.log('btns', JSON.stringify(info.btns.filter((b) => /phiếu|thêm|\+|tạo|chọn|lưu/i.test(b.text + b.aria + b.title)), null, 2));
  console.log('panel ids', info.panels.map((p) => p.id).filter(Boolean));

  await L.cleanupMeeting(adm, m.id, m.title);
  await browser.close();
  console.log('OUT', OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
