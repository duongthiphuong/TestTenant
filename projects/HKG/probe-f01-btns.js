/** Probe nút trên modal chỉnh sửa fixture F01-life */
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
const OUT = path.join(__dirname, 'results', `probe-f01-btns-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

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
  const rowText = await row.innerText();
  await row.locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(OUT, 'modal.png'), fullPage: true });

  const modal = page.locator('.modal-dialog').last();
  const buttons = await modal.locator('button, a.btn, [role="button"]').evaluateAll((els) =>
    els.map((e) => ({
      tag: e.tagName,
      text: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      title: e.getAttribute('title') || '',
      disabled: e.disabled || e.getAttribute('disabled') != null,
      cls: (e.className || '').toString().slice(0, 60),
      visible: !!(e.offsetWidth || e.offsetHeight),
    }))
  );
  const footer = await page.locator('.modal-footer, .e-footer-content, [class*="footer"]').allInnerTexts().catch(() => []);
  const bodySlice = (await modal.innerText()).replace(/\s+/g, ' ').slice(0, 2000);

  const info = { rowText: rowText.replace(/\s+/g, ' ').slice(0, 200), buttons, footer, bodySlice, url: page.url() };
  fs.writeFileSync(path.join(OUT, 'buttons.json'), JSON.stringify(info, null, 2), 'utf8');
  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
