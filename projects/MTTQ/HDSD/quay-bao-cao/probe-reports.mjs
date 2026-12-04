import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const BASE = process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net';
const USER = process.env.MTTQ_RECORD_USER || 'admin';
const PASS =
  USER === 'admin' ? process.env.MTTQ_ADMIN_PASS : process.env.MTTQ_QA_PASS;
const OUT = path.resolve('projects/MTTQ/HDSD/quay-bao-cao');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(45_000);

await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.fill('#LoginInput_UserNameOrEmailAddress', USER);
await page.fill('#password-input', PASS);
await page.click('button[type=submit]');
await page.waitForURL((u) => !/\/Account\/Login/i.test(u.pathname), { timeout: 45_000 });
console.log('logged in as', USER, page.url());

await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);
console.log('reports', page.url());
const text = await page.locator('body').innerText();
console.log('BODY_HEAD\n', text.slice(0, 2500));

const tabTexts = await page.evaluate(() =>
  [...document.querySelectorAll('a, button, [role=tab], .nav-link, .nav-item')]
    .map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim())
    .filter((t) => /báo cáo|tự lập|tra cứu|đến|đi|lọc|gửi/i.test(t))
    .filter((t, i, a) => a.indexOf(t) === i)
    .slice(0, 50),
);
console.log('TABISH', tabTexts);

// HTML structure hints
const htmlHints = await page.evaluate(() => {
  const tabs = [...document.querySelectorAll('[role=tab], .nav-tabs a, .nav-pills a, ul.nav a')].map(
    (a) => ({
      text: (a.textContent || '').replace(/\s+/g, ' ').trim(),
      href: a.getAttribute('href'),
      cls: (a.className || '').toString().slice(0, 80),
    }),
  );
  return tabs.slice(0, 30);
});
console.log('NAV', JSON.stringify(htmlHints, null, 2));

await page.screenshot({ path: path.join(OUT, 'probe-reports.png'), fullPage: true });

for (const label of ['Báo cáo đến', 'Báo cáo đi', 'Tra cứu', 'Tự lập']) {
  const loc = page.getByRole('tab', { name: new RegExp(label, 'i') }).or(page.getByText(label, { exact: false })).first();
  if (await loc.count()) {
    await loc.click({ force: true }).catch(() => {});
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: path.join(OUT, `probe-${label.replace(/\s+/g, '-')}.png`),
      fullPage: true,
    });
    console.log('clicked', label);
  } else console.log('missing', label);
}

await browser.close();
console.log('DONE');
