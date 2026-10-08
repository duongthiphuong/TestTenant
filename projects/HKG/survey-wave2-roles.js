/**
 * Khảo sát wave 2 — quyền màn Phiên họp theo 8 tài khoản. CHỈ ĐỌC (mở form Thêm mới / Sửa để đọc nút, đóng bằng Đóng).
 * node projects/HKG/survey-wave2-roles.js
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const BASE = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `survey-wave2-roles-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const acc = (a) => { const c = ACC.find((x) => x.includes('`' + a + '`')).split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };
const ALIASES = ['admin_A', 'quan_ly', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen'];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const R = { fingerprint: { url: BASE, time: new Date().toISOString() }, roles: {} };
  for (const al of ALIASES) {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1600, height: 1000 } });
    const page = await ctx.newPage();
    const r = {};
    try {
      const a = acc(al);
      await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle' });
      await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
      await page.fill('input[type=password]', a.pass);
      await page.locator('button[type=submit]').click();
      await page.waitForTimeout(6000);
      await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
      await page.waitForTimeout(3500);
      Object.assign(r, await page.evaluate(() => {
        const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
        const rows = [...document.querySelectorAll('.ant-table-tbody tr.ant-table-row')].filter(vis);
        return {
          heading: (document.querySelector('h1,h2,h3,h4') || {}).innerText || null,
          bodyLen: document.body.innerText.length,
          toolbar: [...document.querySelectorAll('button')].filter(vis).filter((b) => !b.closest('.ant-table') && !b.closest('aside') && !b.closest('header')).map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim()).filter(Boolean),
          rowCount: rows.length,
          pagination: (document.querySelector('.ant-pagination') || {}).innerText || null,
          rows: rows.slice(0, 12).map((x) => ({ text: x.innerText.replace(/\s+/g, ' ').trim().slice(0, 90), actions: [...x.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.innerText.trim()) })),
        };
      }));
      await page.screenshot({ path: path.join(OUT, `${al}-list.png`), fullPage: true });
      const add = page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ });
      if (await add.count()) {
        await add.first().click();
        await page.waitForTimeout(3000);
        r.addFooter = await page.evaluate(() => { const m = [...document.querySelectorAll('.ant-modal-container')].filter((x) => x.offsetParent !== null).pop(); return m ? [...m.querySelectorAll('.ant-modal-footer button')].map((b) => b.innerText.trim()) : null; });
        await page.locator('.ant-modal-container .ant-modal-footer button').filter({ hasText: /^\s*Đóng\s*$/ }).first().click().catch(() => page.keyboard.press('Escape'));
        await page.waitForTimeout(1000);
      }
      // Form Sửa của phiên Chờ duyệt (DEMO) nếu thấy
      const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: 'Chờ duyệt' }).first();
      if ((await row.count()) && (await row.locator('button[aria-label="Sửa"]').count())) {
        await row.locator('button[aria-label="Sửa"]').first().click();
        await page.waitForTimeout(3000);
        r.editWaitingApprovalFooter = await page.evaluate(() => { const m = [...document.querySelectorAll('.ant-modal-container')].filter((x) => x.offsetParent !== null).pop(); return m ? [...m.querySelectorAll('.ant-modal-footer button')].map((b) => b.innerText.trim()) : null; });
        await page.locator('.ant-modal-container .ant-modal-footer button').filter({ hasText: /^\s*Đóng\s*$/ }).first().click().catch(() => page.keyboard.press('Escape'));
      }
    } catch (e) { r.error = String(e).slice(0, 200); }
    R.roles[al] = r;
    await ctx.close();
  }
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(R, null, 2), 'utf8');
  console.log(OUT);
  await browser.close();
})().catch((e) => { console.error(String(e).slice(0, 500)); process.exit(1); });
