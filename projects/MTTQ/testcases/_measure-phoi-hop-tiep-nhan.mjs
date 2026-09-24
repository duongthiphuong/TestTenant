import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/phoi-hop-het-han/2026-09-22-quyen');
const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const { chromium } = requirePw('playwright');
const { BASE } = createRequire(import.meta.url)(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0].replace(/`/g, '');
const HS = 'https://ubmattran-caobang.ddns.net/Petitions/Detail/3a23da69-b6ac-2b3a-4c86-81887e319d88';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1400, height: 900 } });
await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'QA-AT-so-congthuong');
await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', QA_PASS);
await Promise.all([
  page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
  page.click('button[type=submit]'),
]);
await page.waitForTimeout(900);
await page.goto(HS, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);

const beforeStatus = await page.evaluate(() => (document.body.innerText.match(/Sở Công Thương[\s\S]{0,150}/) || [])[0]);
const btn = page.locator('div, tr, li, section').filter({ hasText: /Sở Công Thương/ }).getByRole('button', { name: /^Tiếp nhận$/ }).first();
const clicked = (await btn.count()) > 0;
if (clicked) {
  await btn.click();
  await page.waitForTimeout(800);
  await page.locator('button').filter({ hasText: /đồng ý|xác nhận/i }).last().click().catch(() => {});
  await page.waitForTimeout(2000);
}
await page.screenshot({ path: path.join(OUT, 'evidence/04-after-tiep-nhan.png'), fullPage: true });
const after = await page.evaluate(() => {
  const t = document.body.innerText;
  const btns = [...new Set(
    [...document.querySelectorAll('button, a.btn')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((x) => /tiến độ|file|đính kèm|lưu|hủy|chuyển|công khai|tiếp nhận|sửa|hoàn thành/i.test(x)),
  )];
  return {
    nearOu: (t.match(/Sở Công Thương[\s\S]{0,180}/) || [])[0],
    writeBtns: btns,
    hasFile: !!document.querySelector('input[type=file]'),
    handlers: [...document.documentElement.innerHTML.matchAll(/handler=([A-Za-z0-9]+)/g)]
      .map((m) => m[1])
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 25),
  };
});
const out = { clicked, beforeStatus, after };
fs.writeFileSync(path.join(OUT, 'tiep-nhan-try.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
