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
const email = m[1].trim();
const password = m[2].trim();
const outDir = 'C:/Users/qctec/Downloads/QC/projects/MyMeeting/docs/_shots';
const taskId = '44457fbd-05fd-ab73-e6bf-3a24792795f2';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1600, height: 1000 },
});
const page = await context.newPage();
page.setDefaultTimeout(40000);

async function shot(name) {
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, name + '.png') });
  console.log('SHOT', name, page.url());
}

async function clickText(text) {
  const loc = page.getByText(text, { exact: true }).first();
  if (await loc.count()) {
    await loc.click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(900);
    return true;
  }
  return false;
}

await page.goto('https://mymeeting.vn/', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(
  () => !document.documentElement.classList.contains('stt-branding-pending'),
  { timeout: 45000 },
);
await page.getByRole('button', { name: /Dùng thử ngay/i }).click();
await page.waitForURL(/Account\/Login/i, { timeout: 60000 });
await page.waitForTimeout(800);
const loginText = await page.locator('body').innerText();
fs.writeFileSync(path.join(outDir, 'login-body.txt'), loginText.slice(0, 3000), 'utf8');
const switcher = page.locator('a,button,span').filter({ hasText: /tenant|tổ chức|đơn vị|switch/i });
console.log('switcher count', await switcher.count());

await page.fill('#LoginInput_UserNameOrEmailAddress', email);
await page.fill('#LoginInput_Password', password);
await page.locator('button[type=submit]').click();
await page.waitForURL(/mymeeting\.vn/i, { timeout: 90000 });
for (let i = 0; i < 30; i++) {
  const ok = await page.evaluate(() =>
    [...Array(localStorage.length)].some((_, j) =>
      (localStorage.key(j) || '').startsWith('oidc.user:'),
    ),
  );
  if (ok && !page.url().includes(':8443')) break;
  if (page.url().includes(':8443')) {
    await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded' }).catch(() => {});
  }
  await page.waitForTimeout(1000);
}

await page.goto('https://mymeeting.vn/settings', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const settingTabs = [
  ['13-speakers', 'Quản lý Người nói'],
  ['15b-branding', 'Nhận diện thương hiệu'],
  ['14-templates', 'Quản lý Mẫu tóm tắt'],
  ['15a-bienban', 'Cấu hình biên bản cuộc họp'],
  ['16-meeting-type', 'Loại cuộc họp'],
  ['26-clients', 'Client tích hợp'],
  ['05b-maintenance', 'Bảo trì'],
];
for (const [name, label] of settingTabs) {
  const ok = await clickText(label);
  console.log('tab', label, ok);
  await shot(name);
}

await page.goto('https://mymeeting.vn/tasks/' + taskId, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3500);
const controls = await page.evaluate(() =>
  [...document.querySelectorAll('button,[role=tab],a')]
    .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
    .filter((t) => t && t.length < 60),
);
fs.writeFileSync(path.join(outDir, 'task-controls.txt'), [...new Set(controls)].join('\n'), 'utf8');
await shot('07-task-top');

const sections = [
  ['08-speakers', 'Người nói'],
  ['09-transcript', 'Bản ghi'],
  ['12-assistant', 'Trợ lý'],
  ['11-minutes', 'Biên bản'],
  ['07-summary', 'Tóm tắt'],
];
for (const [name, label] of sections) {
  const ok = await clickText(label);
  console.log('section', label, ok);
  if (ok) await shot(name);
}

await page.goto('https://mymeeting.vn/tasks/' + taskId + '/meeting', {
  waitUntil: 'domcontentloaded',
});
await page.waitForTimeout(2500);
await shot('24-meeting');

await page.goto('https://mymeeting.vn/tasks/' + taskId + '/meeting/review', {
  waitUntil: 'domcontentloaded',
});
await page.waitForTimeout(2500);
await shot('25-review');

await page.goto('https://mymeeting.vn/tasks/' + taskId + '/knowledge-graph', {
  waitUntil: 'domcontentloaded',
});
await page.waitForTimeout(2500);
await shot('25b-kg');

const sessionPick = await page.evaluate(async () => {
  const key = [...Array(localStorage.length)]
    .map((_, i) => localStorage.key(i))
    .find((k) => k && k.startsWith('oidc.user:'));
  const token = JSON.parse(localStorage.getItem(key)).access_token;
  const res = await fetch('/api/v2/sessions?maxResultCount=20', {
    headers: { Authorization: 'Bearer ' + token },
  });
  const data = await res.json();
  const list = data.sessions || data.items || [];
  const rich = list.find((s) => (s.total_transcriptions || 0) > 0) || list[0];
  return rich ? { id: rich.id, name: rich.name, n: rich.total_transcriptions || 0 } : null;
});
console.log('session', JSON.stringify(sessionPick));
if (sessionPick) {
  await page.goto('https://mymeeting.vn/sessions/' + sessionPick.id, {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForTimeout(3000);
  await shot('23-session');
  fs.writeFileSync(
    path.join(outDir, 'session-controls.txt'),
    (
      await page.evaluate(() =>
        [...document.querySelectorAll('button,[role=tab]')]
          .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
          .filter((t) => t && t.length < 50),
      )
    ).join('\n'),
    'utf8',
  );
}

await page.goto('https://mymeeting.vn/guide', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const article = page.getByText('Đọc bài', { exact: false }).first();
if (await article.count()) {
  await article.click();
  await page.waitForTimeout(1200);
  await shot('20b-guide-article');
}

await page.goto('https://mymeeting.vn/tasks', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const select = page.locator('.ant-select-selector').first();
if (await select.count()) {
  await select.click();
  await page.waitForTimeout(500);
  await shot('06b-status-filter');
}

console.log('DONE');
await browser.close();
