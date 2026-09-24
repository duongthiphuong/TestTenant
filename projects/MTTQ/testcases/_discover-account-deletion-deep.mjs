/**
 * Deep dive: /xoa-tai-khoan (dân) + modal Xem admin + API statuses.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/account-deletion/2026-09-24-discover');
const EV = path.join(OUT, 'evidence');

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const deep = { at: new Date().toISOString(), base: BASE };

const browser = await chromium.launch({ headless: true });

// Citizen form
{
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(EV, '10-citizen-xoa-tk.png'), fullPage: true });
  const text = await page.locator('body').innerText();
  fs.writeFileSync(path.join(EV, '10-citizen-xoa-tk.txt'), text);
  deep.citizen = {
    url: page.url(),
    text: text.slice(0, 4000),
    inputs: await page.locator('input, select, textarea, button').evaluateAll((els) =>
      els.map((e) => ({
        tag: e.tagName,
        type: e.type || '',
        name: e.name || '',
        id: e.id || '',
        placeholder: e.placeholder || '',
        text: (e.innerText || e.value || '').trim().slice(0, 80),
        required: e.required,
        maxLength: e.maxLength > 0 ? e.maxLength : null,
      })),
    ),
    steps: [...text.matchAll(/\d+\s*\n([^\n]+)/g)].map((m) => m[1]).slice(0, 10),
  };

  // Try empty submit to see validation
  const submit = page.locator('button, input[type=submit]').filter({ hasText: /Gửi|Xác nhận|Yêu cầu/i }).first();
  if (await submit.count()) {
    await submit.click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(EV, '11-citizen-empty-submit.png'), fullPage: true });
    deep.citizen.afterEmptySubmit = (await page.locator('body').innerText()).slice(0, 2000);
  }
  await ctx.close();
}

// Admin API full + modal
{
  const admin = new Client('deep-admin');
  await admin.login('admin', ADMIN_PASS);
  const list = await admin.json('GET', '/api/app/account-deletion-request?MaxResultCount=20');
  deep.apiList = list.data;
  if (list.data?.items?.[0]?.id) {
    const id = list.data.items[0].id;
    const one = await admin.json('GET', `/api/app/account-deletion-request/${id}`);
    deep.apiOne = { status: one.status, data: one.data };
  }

  const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', ADMIN_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const xem = page.locator('button, a').filter({ hasText: /^Xem$/i }).first();
  if (await xem.count()) {
    await xem.click();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(EV, '12-admin-modal-xem.png'), fullPage: true });
    deep.modal = {
      text: (await page.locator('body').innerText()).slice(0, 3500),
      buttons: await page.locator('.modal button, .e-dialog button, [role=dialog] button, .modal-footer button').evaluateAll((els) =>
        els.map((e) => e.innerText.trim()).filter(Boolean),
      ).catch(() => []),
    };
    fs.writeFileSync(path.join(EV, '12-admin-modal-xem.txt'), deep.modal.text);
  }

  // Filter each status
  deep.filters = {};
  for (const st of ['Chờ xử lý', 'Đã khóa', 'Từ chối', 'Đã hủy', 'Đã xóa']) {
    await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    // open dropdown and select - try select or Syncfusion
    const sel = page.locator('select').filter({ hasText: /Tất cả|Chờ xử lý/i }).first();
    if (await sel.count()) {
      await sel.selectOption({ label: st }).catch(() => {});
    } else {
      await page.locator('.e-input-group, .e-ddl').filter({ hasText: /Tất cả|Trạng thái/i }).first().click().catch(() => {});
      await page.waitForTimeout(300);
      await page.locator('.e-list-item, li, option').filter({ hasText: new RegExp(`^${st}$`) }).first().click().catch(() => {});
    }
    await page.locator('button').filter({ hasText: /^Tìm$/i }).click().catch(() => {});
    await page.waitForTimeout(800);
    const body = await page.locator('body').innerText();
    const rows = await page.locator('table tbody tr').count();
    deep.filters[st] = { rows, hasStatusInTable: body.includes(st), snippet: body.match(/NGƯỜI DÙNG[\s\S]{0,400}/)?.[0]?.slice(0, 300) };
  }
  await ctx.close();
}

// Citizen logged-in path? Try register / login citizen - look for link from home when logged
{
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  // Try login as trang if we know password - we don't. Skip.
  // Check footer/nav links for xoa-tai-khoan
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  const links = await page.locator('a').evaluateAll((els) =>
    els.map((a) => ({ href: a.getAttribute('href'), text: a.innerText.trim() })).filter((x) => /xóa|xoá|delete|tài khoản/i.test(x.text + x.href)),
  );
  deep.homeLinks = links;
  await ctx.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'DEEP.json'), JSON.stringify(deep, null, 2));
console.log('citizen inputs', deep.citizen?.inputs?.filter((i) => i.tag !== 'BUTTON' || i.text));
console.log('api items', JSON.stringify(deep.apiList, null, 2)?.slice(0, 1500));
console.log('modal buttons', deep.modal?.buttons);
console.log('filters', deep.filters);
console.log('homeLinks', deep.homeLinks);
