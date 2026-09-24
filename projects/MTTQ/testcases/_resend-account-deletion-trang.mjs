/**
 * Xóa YC xóa-TK của trang (admin) → gửi lại từ bước 1 (citizen).
 * Không ghi mật khẩu ra file.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/account-deletion/2026-09-24-trang-resend');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const USER = process.env.MTTQ_CITIZEN_USER || 'trang';
const PASS = process.env.MTTQ_CITIZEN_PASS || '';
if (!PASS) {
  console.error('Thiếu MTTQ_CITIZEN_PASS');
  process.exit(1);
}
const MARK = `QA-AUTOTEST-ADR-${Date.now()}`;
const report = { at: new Date().toISOString(), base: BASE, user: USER, mark: MARK, deleted: [], created: null };

async function shot(page, name) {
  await page.screenshot({ path: path.join(EV, `${name}.png`), fullPage: true });
  const text = await page.locator('body').innerText();
  fs.writeFileSync(path.join(EV, `${name}.txt`), text.slice(0, 8000));
  return text;
}

// —— 1. Admin: xóa mọi YC của trang ——
const admin = new Client('adr-del');
await admin.login('admin', ADMIN_PASS);
const list = await admin.json(
  'GET',
  '/api/app/account-deletion-request?MaxResultCount=50&Sorting=creationTime desc',
);
const ofTrang = (list.data?.items || []).filter((i) => i.userName === USER);
console.log(
  'YC của trang trước xóa:',
  ofTrang.map((i) => ({ id: i.id, status: i.statusName, reason: i.reason })),
);

for (const it of ofTrang) {
  // thử DELETE API
  let del = await admin.json('DELETE', `/api/app/account-deletion-request/${it.id}`);
  if (del.status >= 400) {
    // fallback: UI handler sau
    report.deleted.push({ id: it.id, via: 'api', status: del.status, ok: false });
  } else {
    report.deleted.push({ id: it.id, via: 'api', status: del.status, ok: true });
  }
}

// Nếu API DELETE không được — dùng Playwright nút Xóa YC
const needUiDelete = report.deleted.some((d) => !d.ok) || ofTrang.length === 0;
const browser = await chromium.launch({ headless: true });

if (ofTrang.length && report.deleted.some((d) => !d.ok)) {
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
  // lặp xóa hết dòng trang
  for (let i = 0; i < 10; i++) {
    const row = page.locator('table tbody tr').filter({ hasText: new RegExp(USER, 'i') }).first();
    if (!(await row.count()) || !(await row.isVisible().catch(() => false))) break;
    const delBtn = row.locator('button, a').filter({ hasText: /Xóa YC/i }).first();
    if (!(await delBtn.count())) break;
    await delBtn.click();
    await page.waitForTimeout(600);
    const confirm = page.locator('button').filter({ hasText: /^Đồng ý$|^Xóa$|^Xác nhận$/i }).last();
    if (await confirm.isVisible().catch(() => false)) await confirm.click();
    await page.waitForTimeout(1200);
    report.deleted.push({ via: 'ui', round: i });
  }
  await shot(page, '01-admin-after-delete');
  await ctx.close();
}

const afterDel = await admin.json(
  'GET',
  '/api/app/account-deletion-request?MaxResultCount=50&Sorting=creationTime desc',
);
report.remainingTrang = (afterDel.data?.items || [])
  .filter((i) => i.userName === USER)
  .map((i) => ({ id: i.id, status: i.statusName, reason: i.reason }));
console.log('Còn lại sau xóa:', report.remainingTrang);

// —— 2. Citizen: gửi lại từ bước 1 ——
const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
const page = await ctx.newPage();
await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', USER);
await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', PASS);
await Promise.all([
  page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
  page.click('button[type="submit"]'),
]);
await page.waitForTimeout(800);

await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
let t = await shot(page, '02-citizen-step1');
report.step1 = {
  url: page.url(),
  hasTiepTuc: /Tiếp tục/i.test(t),
  stillPending: /Chờ xử lý|đang được xử lý/i.test(t),
};

if (report.step1.stillPending) {
  // còn YC — thử hủy trên UI dân
  const huy = page.locator('button, a').filter({ hasText: /Hủy yêu cầu/i }).first();
  if (await huy.count()) {
    await huy.click();
    await page.waitForTimeout(500);
    const conf = page.locator('button').filter({ hasText: /^Đồng ý$|^Xác nhận$|^Hủy$/i });
    if (await conf.count()) await conf.last().click().catch(() => {});
    await page.waitForTimeout(1500);
    await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    t = await shot(page, '02b-after-citizen-cancel');
    report.step1.afterCancel = t.slice(0, 500);
  }
}

// Bước 1 → Tiếp tục
const tiep = page.locator('button, a').filter({ hasText: /^Tiếp tục$/i }).first();
if (!(await tiep.count())) {
  report.error = 'Không thấy nút Tiếp tục ở bước 1 — có thể còn YC Pending';
  fs.writeFileSync(path.join(OUT, 'RESEND.json'), JSON.stringify(report, null, 2));
  console.error(report.error);
  await browser.close();
  process.exit(1);
}
await tiep.click();
await page.waitForTimeout(1000);
t = await shot(page, '03-citizen-step2');

// Bước 2: lý do + tick + gửi
const reason = page.locator('textarea').first();
if (await reason.count()) await reason.fill(`${MARK} gửi lại từ bước 1`);
const cb = page.locator('input[type=checkbox]').first();
if (await cb.count()) await cb.check({ force: true });
else await page.locator('label').filter({ hasText: /Tôi đã đọc và hiểu/i }).click();
await page.waitForTimeout(300);
await page.locator('button').filter({ hasText: /Gửi yêu cầu xóa tài khoản/i }).first().click();
await page.waitForTimeout(2500);
t = await shot(page, '04-citizen-step3');
report.step3 = {
  url: page.url(),
  success: /đã được gửi thành công|Chờ xử lý|đang được xử lý/i.test(t),
  head: t.slice(0, 800),
};

const latest = await admin.json(
  'GET',
  '/api/app/account-deletion-request?MaxResultCount=10&Sorting=creationTime desc',
);
report.created = (latest.data?.items || [])
  .filter((i) => i.userName === USER)
  .slice(0, 3)
  .map((i) => ({ id: i.id, status: i.statusName, reason: i.reason, created: i.creationTime }));

await ctx.close();
await browser.close();

fs.writeFileSync(path.join(OUT, 'RESEND.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(
  path.join(OUT, 'RESEND.md'),
  [
    `# Gửi lại YC xóa TK — \`${USER}\` từ bước 1`,
    '',
    `| Mark | \`${MARK}\` |`,
    `| Đã xóa | ${JSON.stringify(report.deleted)} |`,
    `| Còn lại trước gửi | ${JSON.stringify(report.remainingTrang)} |`,
    `| Sau gửi | ${JSON.stringify(report.created)} |`,
    `| Step3 OK | ${report.step3?.success} |`,
    '',
  ].join('\n'),
  'utf8',
);
console.log(JSON.stringify(report, null, 2));
