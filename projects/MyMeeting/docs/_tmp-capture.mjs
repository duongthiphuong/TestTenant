import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const accountText = fs.readFileSync(
  'C:/Users/qctec/Downloads/QC/projects/MyMeeting/account.md',
  'utf8',
);
const m = accountText.match(
  /user_QC:\s*\n\s*Email:\s*([^\n]+)\s*\n\s*Password:\s*([^\n]+)/,
);
if (!m) throw new Error('no user_QC');
const email = m[1].trim();
const password = m[2].trim();

const outDir = 'C:/Users/qctec/Downloads/QC/projects/MyMeeting/docs/_shots';
fs.mkdirSync(outDir, { recursive: true });
const log = [];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1600, height: 1000 },
  deviceScaleFactor: 1,
});
const page = await context.newPage();
page.setDefaultTimeout(45000);

async function shot(name) {
  await page.waitForTimeout(700);
  const file = path.join(outDir, name + '.png');
  await page.screenshot({ path: file });
  const heading = await page
    .locator('h1,h2')
    .first()
    .innerText()
    .catch(() => '');
  log.push({ name, url: page.url(), heading: heading.replace(/\s+/g, ' ').slice(0, 120) });
  console.log('SHOT', name, page.url());
}

await page.goto('https://mymeeting.vn/', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(
  () => !document.documentElement.classList.contains('stt-branding-pending'),
  { timeout: 45000 },
);
await page.getByRole('button', { name: /Dùng thử ngay/i }).waitFor({ timeout: 20000 });
await shot('01-landing');
await page.getByRole('button', { name: /Dùng thử ngay/i }).click();
await page.waitForURL(/8443|Account\/Login|auth\/login/i, { timeout: 60000 });
await page.waitForTimeout(1000);
await shot('02-login');

const tenantBtn = page.locator('text=/đổi|tenant|tổ chức|switch/i').first();
if (await tenantBtn.count()) {
  await tenantBtn.click().catch(() => {});
  await page.waitForTimeout(500);
  await shot('02b-tenant');
  await page.keyboard.press('Escape').catch(() => {});
}

await page.fill('#LoginInput_UserNameOrEmailAddress', email);
await page.fill('#LoginInput_Password', password);
await page.locator('button[type=submit]').click();
await page.waitForURL(/mymeeting\.vn\/(dashboard|auth\/callback|main)?/i, { timeout: 90000 });
for (let i = 0; i < 40; i++) {
  if (page.url().includes(':8443')) {
    await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded' }).catch(() => {});
  }
  const ok = await page.evaluate(() =>
    [...Array(localStorage.length)].some((_, j) =>
      (localStorage.key(j) || '').startsWith('oidc.user:'),
    ),
  );
  if (ok && page.url().includes('mymeeting.vn') && !page.url().includes(':8443')) break;
  await page.waitForTimeout(1000);
}
await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
await shot('04-dashboard');

const menu = await page.evaluate(() =>
  [...document.querySelectorAll('a,button,[role=menuitem]')]
    .map((el) => ({
      tag: el.tagName,
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      href: el.getAttribute('href') || '',
    }))
    .filter((x) => x.text || x.href),
);
fs.writeFileSync(path.join(outDir, 'menu.json'), JSON.stringify(menu, null, 2), 'utf8');

const routes = [
  ['06-tasks', '/tasks'],
  ['05-task-board', '/task-board'],
  ['22-sessions', '/sessions'],
  ['19-notifications', '/notifications'],
  ['20-guide', '/guide'],
  ['21-main', '/main'],
  ['13-settings', '/settings'],
];
for (const [name, route] of routes) {
  await page.goto('https://mymeeting.vn' + route, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1800);
  await shot(name);
}

if (page.url().includes('/settings')) {
  const tabs = await page.locator('[role=tab], .ant-segmented-item, .ant-menu-item').allInnerTexts();
  fs.writeFileSync(
    path.join(outDir, 'settings-tabs.txt'),
    tabs.map((t) => t.replace(/\s+/g, ' ').trim()).join('\n'),
    'utf8',
  );
  console.log('TABS', tabs.map((t) => t.replace(/\s+/g, ' ').trim()).join(' | '));
}

const ids = await page.evaluate(async () => {
  const key = [...Array(localStorage.length)]
    .map((_, i) => localStorage.key(i))
    .find((k) => k && k.startsWith('oidc.user:'));
  const token = JSON.parse(localStorage.getItem(key)).access_token;
  const headers = { Authorization: 'Bearer ' + token };
  const tasksRes = await fetch('/api/v2/processing/tasks?maxResultCount=5', { headers });
  const sessionsRes = await fetch('/api/v2/sessions?maxResultCount=5', { headers });
  const tasksText = await tasksRes.text();
  const sessionsText = await sessionsRes.text();
  return {
    tasksStatus: tasksRes.status,
    sessionsStatus: sessionsRes.status,
    tasksText: tasksText.slice(0, 1500),
    sessionsText: sessionsText.slice(0, 1500),
  };
});
fs.writeFileSync(path.join(outDir, 'ids.json'), JSON.stringify(ids, null, 2), 'utf8');
console.log('tasks', ids.tasksStatus, 'sessions', ids.sessionsStatus);

fs.writeFileSync(path.join(outDir, 'log.json'), JSON.stringify(log, null, 2), 'utf8');
await browser.close();
console.log('DONE');
