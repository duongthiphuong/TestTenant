/**
 * Dò ai còn nút Giao phối hợp trên HS fixture / list gần đây.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '') || 'QaAtTest@2026';

const ds = JSON.parse(
  fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/phanquyen/results/created-petitions.json'), 'utf8'),
);

async function login(page, user, pass) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1400, height: 900 } });

const users = ['admin', 'QA-AT-ubnd-xa-a', 'QA-AT-mttq-xa-a', 'QA-AT-ubnd-tinh'];
const found = [];

for (const user of users) {
  await login(page, user, user === 'admin' ? ADMIN_PASS : QA_PASS);
  for (const hs of ds.filter((p) => p.level === 'tinh' || p.keep).slice(0, 8)) {
    await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(900);
    const info = await page.evaluate(() => {
      const text = document.body.innerText;
      const btn = [...document.querySelectorAll('button, a, [type=submit]')].map((el) =>
        (el.innerText || el.value || '').replace(/\s+/g, ' ').trim(),
      );
      const has = btn.some((t) => /giao.*phối hợp|phối hợp/i.test(t));
      const form = !!document.querySelector('form[action*="AddCoordinator"], form[action*="handler=AddCoordinator"]');
      const htmlHas = /AddCoordinator|CoordinatorDueAt|CoordinatorOrganizationUnitId/i.test(document.documentElement.innerHTML);
      return {
        title: document.title,
        url: location.href,
        is404: /404/.test(location.href),
        hasBtn: has,
        form,
        htmlHas,
        btns: btn.filter((t) => /phối|giao|tiếp nhận|chuyển/i.test(t)).slice(0, 15),
      };
    });
    if (info.htmlHas || info.hasBtn || info.form) {
      found.push({ user, code: hs.code, ...info });
      console.log('FOUND', user, hs.code, info);
    }
  }
}

// Also open first processing row as admin and check
await login(page, 'admin', ADMIN_PASS);
await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing&PageSize=20`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const first = await page.evaluate(() => {
  const a = [...document.querySelectorAll('a[href*="Detail"]')].find((x) => /Detail\//i.test(x.href));
  return a ? { href: a.href, text: a.innerText.trim().slice(0, 40) } : null;
});
console.log('first list', first);
if (first) {
  await page.goto(first.href, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => {
    const htmlHas = /AddCoordinator|CoordinatorDueAt/i.test(document.documentElement.innerHTML);
    const btns = [...document.querySelectorAll('button, a')]
      .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => /phối|giao|tiếp nhận|chuyển/i.test(t));
    return { url: location.href, htmlHas, btns: btns.slice(0, 20), code: (document.body.innerText.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0] };
  });
  console.log('live detail', info);
  found.push({ user: 'admin-live', ...info });
}

await browser.close();
console.log('TOTAL FOUND', found.length);
fs.writeFileSync(
  path.join(REPO, 'projects/MTTQ/results/phoi-hop-het-han/2026-09-22-probe.json'),
  JSON.stringify(found, null, 2),
);
