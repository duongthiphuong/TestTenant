/**
 * Đo: dân Hủy YC → còn hiện trên list admin / API không?
 * Theo chốt: hủy thì KHÔNG hiển thị trong list nữa.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/account-deletion/2026-09-24-cancel-hide');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const citizenMetaPath = path.join(OUT, 'CITIZEN.json');
const citizenMeta = fs.existsSync(citizenMetaPath)
  ? JSON.parse(fs.readFileSync(citizenMetaPath, 'utf8'))
  : {};
const USER = process.env.MTTQ_CITIZEN_USER || citizenMeta.userName || 'trang';
const PASS = process.env.MTTQ_CITIZEN_PASS || '';
if (!PASS) {
  console.error('Thiếu MTTQ_CITIZEN_PASS');
  process.exit(1);
}
const MARK = `QA-AUTOTEST-ADR-CANCEL-${Date.now()}`;
const r = {
  at: new Date().toISOString(),
  mark: MARK,
  user: USER,
  citizenSource: { user: USER, id: citizenMeta.id || null },
};

async function shot(page, name) {
  await page.screenshot({ path: path.join(EV, `${name}.png`), fullPage: true });
  const text = await page.locator('body').innerText();
  fs.writeFileSync(path.join(EV, `${name}.txt`), text.slice(0, 8000));
  return text;
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(700);
}

const admin = new Client('c');
await admin.login('admin', ADMIN_PASS);

// Dọn Pending cũ của trang
{
  const list = await admin.json('GET', '/api/app/account-deletion-request?MaxResultCount=40&Sorting=creationTime desc');
  for (const it of list.data?.items || []) {
    if (it.userName === USER && (it.status === 0 || it.statusName === 'Pending')) {
      await admin.json('PUT', `/api/app/account-deletion-request/${it.id}`, {
        status: 2,
        adminNotes: `${MARK} cleanup trước đo`,
      });
    }
  }
}

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage();
await login(page, USER, PASS);

await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
let t0 = await shot(page, '00-citizen-start');
r.startPage = t0.slice(0, 800);

// Nếu đang Pending → hủy trước
if (/Hủy yêu cầu/i.test(t0)) {
  page.once('dialog', async (d) => {
    await d.accept();
  });
  await page.locator('button, a').filter({ hasText: /Hủy yêu cầu/i }).first().click();
  await page.waitForTimeout(800);
  for (const name of [/^Đồng ý$/i, /^Xác nhận$/i]) {
    const b = page.locator('button').filter({ hasText: name });
    if (await b.count()) await b.last().click().catch(() => {});
  }
  await page.waitForTimeout(1500);
  await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  t0 = await shot(page, '00b-after-pre-cancel');
  r.afterPreCancel = t0.slice(0, 500);
}

const tiep = page.locator('button, a').filter({ hasText: /^Tiếp tục$/i }).first();
if (!(await tiep.count())) {
  r.error = 'Không có Tiếp tục sau khi list API trống';
  r.pageNow = t0.slice(0, 1000);
  fs.writeFileSync(path.join(OUT, 'MEASURE.json'), JSON.stringify(r, null, 2));
  console.error(r.error, r.pageNow);
  await browser.close();
  process.exit(1);
}
await tiep.click();
await page.waitForTimeout(800);
const reason = page.locator('textarea').first();
if (await reason.count()) await reason.fill(`${MARK} đo hủy ẩn list`);
const cb = page.locator('input[type=checkbox]').first();
if (await cb.count()) await cb.check({ force: true });
else await page.locator('label').filter({ hasText: /Tôi đã đọc và hiểu/i }).click();
await page.locator('button').filter({ hasText: /Gửi yêu cầu xóa tài khoản/i }).first().click();
await page.waitForTimeout(2000);
await shot(page, '01-created');

const beforeList = await admin.json(
  'GET',
  '/api/app/account-deletion-request?MaxResultCount=30&Sorting=creationTime desc',
);
const hit = (beforeList.data?.items || []).find((i) => (i.reason || '').includes(MARK));
r.before = {
  foundInApiDefault: !!hit,
  id: hit?.id,
  status: hit?.statusName,
  total: beforeList.data?.totalCount,
};
console.log('before', r.before);

// Admin UI trước hủy
const ap = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage();
await login(ap, 'admin', ADMIN_PASS);
await ap.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
await ap.waitForTimeout(800);
const search = ap.locator('input[placeholder*="Email" i], input').first();
if (await search.count()) {
  await search.fill(USER);
  await ap.locator('button').filter({ hasText: /^Tìm$/i }).click();
  await ap.waitForTimeout(1000);
}
let t = await shot(ap, '02-admin-before-cancel');
r.before.adminListSeesMark = t.includes(MARK) || (hit && t.includes(USER));

// Dân hủy — thử nhiều cách confirm
await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
t = await shot(page, '03-citizen-before-cancel');
const huy = page.locator('button, a').filter({ hasText: /Hủy yêu cầu/i }).first();
r.hasCancel = (await huy.count()) > 0;
if (r.hasCancel) {
  page.once('dialog', async (d) => {
    r.nativeDialog = d.message();
    await d.accept();
  });
  await huy.click();
  await page.waitForTimeout(800);
  // modal app
  for (const name of [/^Đồng ý$/i, /^Xác nhận$/i, /^Hủy yêu cầu$/i, /^OK$/i]) {
    const b = page.locator('button').filter({ hasText: name });
    if ((await b.count()) && (await b.last().isVisible().catch(() => false))) {
      await b.last().click().catch(() => {});
      await page.waitForTimeout(500);
    }
  }
  await page.waitForTimeout(2000);
}
t = await shot(page, '04-citizen-after-cancel');
r.citizenAfter = {
  url: page.url(),
  stillShowsPending: /Chờ xử lý|đang được xử lý/i.test(t),
  showsTiepTuc: /Tiếp tục/i.test(t),
  head: t.slice(0, 600),
};

// API sau hủy — default list + All statuses nếu có
const afterDefault = await admin.json(
  'GET',
  '/api/app/account-deletion-request?MaxResultCount=50&Sorting=creationTime desc',
);
const stillDefault = (afterDefault.data?.items || []).find((i) => i.id === hit?.id || (i.reason || '').includes(MARK));
r.afterApiDefault = {
  found: !!stillDefault,
  item: stillDefault
    ? { id: stillDefault.id, status: stillDefault.statusName, statusCode: stillDefault.status, reason: stillDefault.reason }
    : null,
  total: afterDefault.data?.totalCount,
};

// thử filter cancelled
for (const st of [0, 1, 2, 3, 4, 5]) {
  const q = await admin.json(
    'GET',
    `/api/app/account-deletion-request?Status=${st}&MaxResultCount=50`,
  );
  const f = (q.data?.items || []).find((i) => i.id === hit?.id || (i.reason || '').includes(MARK));
  if (f) r[`apiStatus_${st}`] = { statusName: f.statusName, status: f.status };
}

// GET by id
if (hit?.id) {
  const one = await admin.json('GET', `/api/app/account-deletion-request/${hit.id}`);
  r.afterById = { http: one.status, statusName: one.data?.statusName, status: one.data?.status, raw: one.data };
}

// Admin UI sau hủy
await ap.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
await ap.waitForTimeout(800);
if (await search.count()) {
  await search.fill(MARK.slice(0, 20));
  await ap.locator('button').filter({ hasText: /^Tìm$/i }).click();
  await ap.waitForTimeout(1000);
}
t = await shot(ap, '05-admin-after-cancel-search-mark');
r.afterAdminSearchMark = t.includes(MARK);

await search.fill(USER);
await ap.locator('button').filter({ hasText: /^Tìm$/i }).click();
await ap.waitForTimeout(1000);
// Làm mới + Tất cả
await ap.locator('button').filter({ hasText: /Làm mới/i }).click().catch(() => {});
await ap.waitForTimeout(800);
t = await shot(ap, '06-admin-after-cancel-user');
r.afterAdminSeesUserRowWithMark = t.includes(MARK);

// Kết luận theo chốt nghiệp vụ
const hiddenFromList = !r.afterApiDefault.found && !r.afterAdminSearchMark;
const cancelWorked = hiddenFromList || (r.afterById?.statusName && !/Pending/i.test(r.afterById.statusName));
r.verdict = {
  expected: 'User hủy → không hiển thị trong list nữa',
  hiddenFromDefaultList: hiddenFromList,
  stillPendingById: /Pending/i.test(r.afterById?.statusName || ''),
  status: hiddenFromList ? 'PASS' : r.afterApiDefault.found ? 'FAIL' : 'BLOCKED',
  note: hiddenFromList
    ? 'Đúng chốt: không còn trong list mặc định'
    : r.afterApiDefault.found
      ? `Vẫn còn trong list API mặc định · status=${r.afterApiDefault.item?.statusName}`
      : 'Không rõ',
};

// Cleanup nếu còn
if (hit?.id && r.afterById?.statusName === 'Pending') {
  await admin.json('PUT', `/api/app/account-deletion-request/${hit.id}`, {
    status: 2,
    adminNotes: `${MARK} cleanup`,
  });
  r.cleanup = 'Rejected vì vẫn Pending';
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'MEASURE.json'), JSON.stringify(r, null, 2));
fs.writeFileSync(
  path.join(OUT, 'MEASURE.md'),
  [
    `# Đo: Hủy YC → ẩn khỏi list?`,
    '',
    `| Kỳ vọng (chốt) | User hủy → **không** hiện trong list |`,
    `| Kết quả | **${r.verdict.status}** — ${r.verdict.note} |`,
    `| API default còn? | ${r.afterApiDefault.found} |`,
    `| GET by id | ${r.afterById?.statusName || r.afterById?.http} |`,
    `| Admin search mark | ${r.afterAdminSearchMark} |`,
    '',
    '```json',
    JSON.stringify(r, null, 2),
    '```',
  ].join('\n'),
  'utf8',
);
console.log(JSON.stringify(r.verdict, null, 2));
console.log('afterApiDefault', r.afterApiDefault);
console.log('afterById', r.afterById);
