/**
 * Probe: list Processing — tìm thẻ Quá hạn / cột hạn / HS có hạn xử lý đã qua.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/phoi-hop-gia-han-qua-han/2026-09-23');
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });

await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(800);
await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', ADMIN_PASS);
await Promise.all([
  page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
  page.click('button[type="submit"]'),
]);
await page.waitForTimeout(1000);

await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing&PageSize=30`, {
  waitUntil: 'domcontentloaded',
  timeout: 60000,
});
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(EVID, '00-list.png'), fullPage: true });

const probe = await page.evaluate(() => {
  const text = document.body.innerText;
  const cardHits = [...text.matchAll(/Quá hạn[^\n]{0,40}/gi)].map((m) => m[0]);
  const clickables = [...document.querySelectorAll('a, button, [role="button"], .card, .stat')]
    .map((el) => ({
      tag: el.tagName,
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      href: el.getAttribute('href'),
      onclick: el.getAttribute('onclick'),
    }))
    .filter((x) => /quá hạn|overdue/i.test(x.text) && x.text.length < 80)
    .slice(0, 25);

  const headers = [...document.querySelectorAll('th, .table-header, [class*=header]')]
    .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, 40);

  const links = [...document.querySelectorAll('a[href*="Detail/"]')].slice(0, 12).map((a) => {
    const row = a.closest('tr, .row, li, .card, div') || a.parentElement;
    return {
      href: a.href,
      code: (a.innerText || '').trim().slice(0, 40),
      rowText: (row?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 280),
    };
  });

  return { cardHits, clickables, headers, links, url: location.href };
});

fs.writeFileSync(path.join(OUT, 'probe-list.json'), JSON.stringify(probe, null, 2));
console.log(JSON.stringify(probe, null, 2));

// Click thẻ Quá hạn nếu có
const overdueClick = page.locator('a, button, .card, [role="button"]').filter({ hasText: /Quá hạn/i }).first();
if (await overdueClick.count()) {
  await overdueClick.click().catch(() => {});
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(EVID, '00b-after-overdue-click.png'), fullPage: true });
  const after = await page.evaluate(() => ({
    url: location.href,
    nLinks: document.querySelectorAll('a[href*="Detail/"]').length,
    sample: [...document.querySelectorAll('a[href*="Detail/"]')].slice(0, 5).map((a) => {
      const row = a.closest('tr, .row, li, .card, div') || a.parentElement;
      return { href: a.href, row: (row?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 250) };
    }),
  }));
  fs.writeFileSync(path.join(OUT, 'probe-after-overdue.json'), JSON.stringify(after, null, 2));
  console.log('after overdue click', JSON.stringify(after, null, 2));
}

await browser.close();
