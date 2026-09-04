/** Cleanup ảnh QA-AUTOTEST-sodo trên PH-BTV-101 sau dig */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const BASE = 'https://hopkhonggiay.ddns.net';
const CHROME =
  'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe';
function loadAlias(alias) {
  const cells = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes('`' + alias + '`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return { user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}
(async () => {
  const acc = loadAlias('admin_A');
  const browser = await chromium.launch({ headless: true, executablePath: CHROME });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2FmeetingRooms', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);
  await page.goto(BASE + '/meetingRooms', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const row = [...document.querySelectorAll('.e-gridcontent .e-row')].find((r) => /PH-BTV-101/i.test(r.innerText || ''));
    row?.querySelector('button[title="Chỉnh sửa"]')?.click();
  });
  await page.waitForTimeout(2500);
  // Xóa mọi card gắn DocumentId dig hoặc src chứa QA / canvas dig imageId 117d27c7
  const result = await page.evaluate(() => {
    const modal = [...document.querySelectorAll('.modal-dialog')].find((m) => /phòng họp/i.test(m.innerText || ''));
    if (!modal) return { deleted: 0 };
    let deleted = 0;
    const targets = [...modal.querySelectorAll('img')].filter((img) =>
      /117d27c7|QA-AUTOTEST/i.test(img.getAttribute('src') || '')
    );
    for (const img of targets) {
      const wrap = img.closest('[class*=card], [class*=item], .position-relative, div') || img.parentElement;
      const btn =
        wrap?.querySelector('button, .bi-x, .fa-times, [title*="Xóa"], [title*="xóa"]') ||
        wrap?.parentElement?.querySelector('button');
      // click X overlay near img
      const xs = [...(wrap || modal).querySelectorAll('button, a, span, i')].filter((e) => {
        const t = (e.innerText || '') + (e.className || '');
        return /×|✕|xóa|trash|bi-x|fa-times/i.test(t) || (e.innerText || '').trim() === '×';
      });
      if (xs[0]) {
        xs[0].click();
        deleted++;
      } else if (btn) {
        btn.click();
        deleted++;
      }
    }
    return { deleted, targetCount: targets.length };
  });
  await page.waitForTimeout(800);
  // confirm dialogs
  await page.evaluate(() => {
    const yes = [...document.querySelectorAll('button')].find((b) =>
      /^\s*(Đồng ý|Xóa|OK|Yes|Lưu)\s*$/i.test((b.innerText || '').trim())
    );
    yes?.click();
  });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const modal = [...document.querySelectorAll('.modal-dialog')].find((m) => /phòng họp/i.test(m.innerText || ''));
    const save = [...(modal || document).querySelectorAll('button')].find((b) => /^\s*Lưu\s*$/i.test((b.innerText || '').trim()));
    save?.click();
  });
  await page.waitForTimeout(2500);
  console.log(JSON.stringify(result));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
