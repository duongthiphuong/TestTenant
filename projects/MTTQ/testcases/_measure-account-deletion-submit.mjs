/**
 * Gửi YC xóa đúng flow: tick checkbox bắt buộc rồi Gửi — không khóa/xóa TK trang.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/account-deletion/2026-09-24-trang-flow');
const EV = path.join(OUT, 'evidence');

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const USER = process.env.MTTQ_CITIZEN_USER || 'trang';
const PASS = process.env.MTTQ_CITIZEN_PASS || '';
const MARK = `QA-AUTOTEST-ADR-${Date.now()}`;

const result = { at: new Date().toISOString(), mark: MARK, user: USER };

async function shot(page, name) {
  await page.screenshot({ path: path.join(EV, `${name}.png`), fullPage: true });
  const text = await page.locator('body').innerText();
  fs.writeFileSync(path.join(EV, `${name}.txt`), text.slice(0, 8000));
  return text;
}

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage();

try {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', USER);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);

  await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.locator('button, a').filter({ hasText: /^Tiếp tục$/i }).click();
  await page.waitForTimeout(1000);
  await shot(page, '20-step2-before');

  // A) Gửi KHÔNG tick checkbox
  const sendBtn = page.locator('button').filter({ hasText: /Gửi yêu cầu xóa tài khoản/i }).first();
  await sendBtn.click();
  await page.waitForTimeout(1500);
  let t = await shot(page, '21-submit-no-checkbox');
  result.noCheckbox = {
    url: page.url(),
    stayedOnPage: /xoa-tai-khoan/i.test(page.url()),
    wentToGuiPhanAnh: /gui-phan-anh/i.test(page.url()),
    validationHint: /đã đọc|bắt buộc|checkbox|đồng ý/i.test(t),
    head: t.slice(0, 600),
  };
  console.log('noCheckbox', result.noCheckbox);

  // Quay lại step 2 nếu bị lệch
  if (!/xoa-tai-khoan/i.test(page.url())) {
    await page.goto(`${BASE}/xoa-tai-khoan?step=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
  }
  // nếu về step 0
  if (await page.locator('button, a').filter({ hasText: /^Tiếp tục$/i }).count()) {
    await page.locator('button, a').filter({ hasText: /^Tiếp tục$/i }).click();
    await page.waitForTimeout(800);
  }

  // B) Tick + lý do + gửi
  const reason = page.locator('textarea').first();
  if (await reason.count()) await reason.fill(`${MARK} lý do test`);
  const cb = page.locator('input[type=checkbox]').first();
  if (await cb.count()) {
    await cb.check({ force: true });
  } else {
    await page.locator('label').filter({ hasText: /Tôi đã đọc và hiểu/i }).click();
  }
  await page.waitForTimeout(400);
  await shot(page, '22-step2-checked');
  await page.locator('button').filter({ hasText: /Gửi yêu cầu xóa tài khoản/i }).first().click();
  await page.waitForTimeout(2500);
  t = await shot(page, '23-submit-with-checkbox');
  result.withCheckbox = {
    url: page.url(),
    step3: /Hoàn tất|đã được gửi|Yêu cầu đã/i.test(t) && /xoa-tai-khoan/i.test(page.url()),
    wentToGuiPhanAnh: /gui-phan-anh/i.test(page.url()),
    head: t.slice(0, 1000),
  };
  console.log('withCheckbox', result.withCheckbox);

  const admin = new Client('a');
  await admin.login('admin', ADMIN_PASS);
  const all = await admin.json('GET', '/api/app/account-deletion-request?MaxResultCount=20&Sorting=creationTime desc');
  result.apiLatest = (all.data?.items || []).slice(0, 5).map((i) => ({
    user: i.userName,
    status: i.statusName,
    reason: i.reason,
    created: i.creationTime,
    id: i.id,
  }));
  const mine = (all.data?.items || []).filter((i) => (i.reason || '').includes(MARK));
  result.created = mine;
  console.log('created', mine);

  // Nếu tạo được Pending — từ chối qua API nếu có endpoint, else UI later
} finally {
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'SUBMIT.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
