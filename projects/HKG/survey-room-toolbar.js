/**
 * Khảo sát thanh công cụ icon trong phòng họp (QA-AUTOTEST-FIX-QC2 đang diễn ra) — chỉ mở panel, không gửi.
 * node projects/HKG/survey-room-toolbar.js
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const BASE = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `survey-room-toolbar-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const acc = (a) => { const c = ACC.find((x) => x.includes('`' + a + '`')).split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };

(async () => {
  const browser = await chromium.launch({ headless: true });
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), meeting: 'QA-AUTOTEST-FIX-QC2' }, roles: [] };
  for (const alias of ['chu_tri', 'thanh_vien', 'ho_tro']) {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const a = acc(alias);
    await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle' });
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
    await page.fill('input[type=password]', a.pass);
    await page.locator('button[type=submit]').click();
    await page.waitForTimeout(7000);
    await page.getByText('QA-AUTOTEST-FIX-QC2', { exact: true }).first().click().catch(() => null);
    await page.waitForTimeout(3500);
    await page.locator('button').filter({ hasText: /Tham gia phiên họp/ }).first().click().catch(() => null);
    await page.waitForTimeout(5000);
    // Nút icon-only ở thanh đáy: lấy theo vị trí (y > 820)
    const n = await page.evaluate(() => {
      const bs = [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.top > 820 && r.width > 0 && !(b.innerText || '').trim(); });
      bs.forEach((b, i) => b.setAttribute('data-qa-tool', String(i)));
      return bs.length;
    });
    const row = { alias, icons: [] };
    for (let i = 0; i < n; i++) {
      const btn = page.locator(`[data-qa-tool="${i}"]`);
      const meta = await btn.evaluate((b) => ({ aria: b.getAttribute('aria-label'), title: b.title, icon: (b.querySelector('[aria-label]') || {}).getAttribute ? b.querySelector('[aria-label]').getAttribute('aria-label') : null }));
      await btn.hover().catch(() => null);
      await page.waitForTimeout(700);
      const tip = await page.evaluate(() => [...document.querySelectorAll('.ant-tooltip:not(.ant-tooltip-hidden) .ant-tooltip-inner')].map((t) => t.innerText.trim()).join(' | '));
      if (/logout|export|poweroff/i.test(meta.icon || '') || /Rời|Thoát/i.test(tip)) { row.icons.push({ i, ...meta, tooltip: tip, skipped: 'rời phòng' }); continue; }
      await btn.click().catch(() => null);
      await page.waitForTimeout(2200);
      const panel = await page.evaluate(() => {
        const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
        const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,.ant-drawer-title,.ant-modal-title,.ant-card-head-title')].filter(vis).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
        const bt = [...new Set([...document.querySelectorAll('button')].filter(vis).map((b) => (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 50))];
        return { headings: hs.slice(0, 8), buttons: bt.slice(0, 40) };
      });
      const shot = path.join(OUT, `${alias}-icon-${i}.png`);
      await page.screenshot({ path: shot });
      row.icons.push({ i, ...meta, tooltip: tip, panel, shot: path.relative(__dirname, shot).replace(/\\/g, '/') });
      await page.keyboard.press('Escape').catch(() => null);
      await page.waitForTimeout(500);
    }
    report.roles.push(row);
    await ctx.close();
  }
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(OUT);
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 300)); process.exit(1); });
