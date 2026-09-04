/** Focused: mở fixture → click Gửi Duyệt bằng evaluate → đọc badge */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const FIXTURE = 'QA-AUTOTEST-REG-F01-life-20260828';
const OUT = path.join(__dirname, 'results', `probe-guiduyet-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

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
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe',
  });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  page.setDefaultTimeout(20000);

  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);

  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.locator('#txt-search').fill(FIXTURE);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);

  const row = page.locator('.e-gridcontent .e-row').filter({ hasText: FIXTURE }).first();
  console.log('ROW', (await row.innerText()).replace(/\s+/g, ' ').slice(0, 180));
  await row.locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForSelector('text=Cập nhật phiên họp', { timeout: 15000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, '01-opened.png'), fullPage: true });

  // list all buttons matching gửi
  const found = await page.evaluate(() => {
    const all = [...document.querySelectorAll('button, a.btn, input[type=button], input[type=submit]')];
    return all
      .map((e, i) => ({
        i,
        text: (e.innerText || e.value || '').replace(/\s+/g, ' ').trim(),
        display: getComputedStyle(e).display,
        visibility: getComputedStyle(e).visibility,
        disabled: e.disabled,
      }))
      .filter((x) => /gửi|duyệt|lưu|đóng|công bố/i.test(x.text));
  });
  console.log('BUTTONS', JSON.stringify(found, null, 2));
  fs.writeFileSync(path.join(OUT, 'btns.json'), JSON.stringify(found, null, 2));

  const clicked = await page.evaluate(() => {
    const all = [...document.querySelectorAll('button')];
    const b = all.find((e) => /^\s*Gửi\s*Duyệt\s*$/i.test((e.innerText || '').replace(/\s+/g, ' ').trim()));
    if (!b) return { ok: false, reason: 'not found' };
    b.scrollIntoView({ block: 'center' });
    b.click();
    return { ok: true, text: b.innerText };
  });
  console.log('CLICK1', clicked);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, '02-after-guiduyet.png'), fullPage: true });

  // confirm dialog?
  const confirm = await page.evaluate(() => {
    const all = [...document.querySelectorAll('button')];
    const b = all.find((e) => /^\s*(Đồng ý|Xác nhận)\s*$/i.test((e.innerText || '').trim()));
    if (!b) return { ok: false };
    b.click();
    return { ok: true, text: b.innerText };
  });
  console.log('CONFIRM', confirm);
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(OUT, '03-after-confirm.png'), fullPage: true });

  // close
  await page.evaluate(() => {
    const all = [...document.querySelectorAll('button')];
    const b = [...all].reverse().find((e) => /^\s*Đóng\s*$/i.test((e.innerText || '').trim()));
    if (b) b.click();
  });
  await page.waitForTimeout(1500);

  await page.locator('#txt-search').fill(FIXTURE);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  const row2 = page.locator('.e-gridcontent .e-row').filter({ hasText: FIXTURE }).first();
  const after = (await row2.innerText()).replace(/\s+/g, ' ');
  console.log('AFTER', after.slice(0, 200));
  await page.screenshot({ path: path.join(OUT, '04-list.png'), fullPage: true });
  fs.writeFileSync(path.join(OUT, 'result.txt'), after);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
