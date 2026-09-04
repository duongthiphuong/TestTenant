/** Cleanup sau monkey UI — kiểm users + xoá cuộc họp QA-AUTOTEST-MONKEY. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const accountText = fs.readFileSync(path.resolve(dir, '..', '..', 'account.md'), 'utf8');
function cred(alias) {
  const re = new RegExp(
    alias + '(?:\\s*\\([^)]*\\))?\\s*:\\s*\\n\\s*Username:\\s*([^\\n]+)\\s*\\n\\s*Password:\\s*([^\\n]+)',
  );
  const m = accountText.match(re);
  if (!m) throw new Error('missing ' + alias);
  return { user: m[1].trim(), pass: m[2].trim() };
}

const admin = cred('hkg_admin');
const evidence = path.resolve(dir, '..', '..', 'results', 'mymeeting-monkey', '20260827', 'evidence');
fs.mkdirSync(evidence, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage();
await page.goto('https://integration-sandbox.ddns.net/login', { waitUntil: 'networkidle' });
await page.locator('input:visible').nth(0).fill(admin.user);
await page.fill('input[type=password]', admin.pass);
await page.locator('button[type=submit]').click();
await page.waitForTimeout(1500);

await page.goto('https://integration-sandbox.ddns.net/admin/users', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const usersText = await page.locator('body').innerText();
console.log('=== USERS ===\n' + usersText.slice(0, 2000));
await page.screenshot({ path: path.join(evidence, '10-users-after.png'), fullPage: true });

await page.goto('https://integration-sandbox.ddns.net/meetings', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
let meetText = await page.locator('body').innerText();
console.log('=== MEETINGS BEFORE CLEAN ===\n' + meetText.slice(0, 2000));

for (let i = 0; i < 20; i++) {
  const link = page.locator('a, li, button').filter({ hasText: /QA-AUTOTEST-MONKEY/i }).first();
  if (!(await link.count()) || !(await link.isVisible().catch(() => false))) break;
  const label = (await link.innerText()).slice(0, 80);
  console.log('open', label);
  await link.click();
  await page.waitForTimeout(800);
  const del = page.getByRole('button', { name: /xoá cuộc họp|xóa cuộc họp|xoá|xóa|delete/i });
  if (await del.count()) {
    await del.first().click();
    await page.waitForTimeout(400);
    const conf = page.getByRole('button', { name: /đồng ý|xác nhận|ok|yes|xoá|xóa/i });
    if (await conf.count()) await conf.last().click();
    console.log('deleted', label);
    await page.waitForTimeout(800);
  } else {
    console.log('no delete btn for', label);
    break;
  }
  await page.goto('https://integration-sandbox.ddns.net/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
}

meetText = await page.locator('body').innerText();
console.log('=== MEETINGS AFTER CLEAN ===\n' + meetText.slice(0, 1500));
console.log('still has MONKEY?', /QA-AUTOTEST-MONKEY/i.test(meetText));
await page.screenshot({ path: path.join(evidence, '09-cleanup-meetings.png'), fullPage: true });
await browser.close();
