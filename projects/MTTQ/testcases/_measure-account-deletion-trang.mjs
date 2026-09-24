/**
 * Đo luồng dân trang → gửi YC xóa TK; admin xem (không xóa/khóa vĩnh viễn trang).
 * Credential chỉ từ env / argv — KHÔNG ghi mật khẩu ra file kết quả.
 *
 * Usage:
 *   MTTQ_CITIZEN_USER=trang MTTQ_CITIZEN_PASS=... node _measure-account-deletion-trang.mjs
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/account-deletion/2026-09-24-trang-flow');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];

const CITIZEN_USER = process.env.MTTQ_CITIZEN_USER || 'trang';
const CITIZEN_PASS = process.env.MTTQ_CITIZEN_PASS || '';
if (!CITIZEN_PASS) {
  console.error('Thiếu MTTQ_CITIZEN_PASS');
  process.exit(1);
}

const MARK = `QA-AUTOTEST-ADR-${Date.now()}`;
const report = {
  fingerprint: { at: new Date().toISOString(), base: BASE, citizen: CITIZEN_USER, mark: MARK },
  steps: [],
  findings: [],
};

function find(sev, title, detail) {
  report.findings.push({ sev, title, detail });
  console.log(`[${sev}] ${title} — ${detail.slice(0, 180)}`);
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(EV, `${name}.png`), fullPage: true });
  const text = await page.locator('body').innerText().catch(() => '');
  fs.writeFileSync(path.join(EV, `${name}.txt`), text.slice(0, 10000));
  return text;
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
const page = await ctx.newPage();

try {
  // —— 1. Mở /xoa-tai-khoan chưa login ——
  await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(800);
  let t = await shot(page, '01-anon-step1');
  report.steps.push({ id: 'anon-step1', hasLoginCta: /Đăng nhập để tiếp tục/i.test(t) });

  // —— 2. Click đăng nhập ——
  const loginCta = page.locator('a, button').filter({ hasText: /Đăng nhập để tiếp tục/i }).first();
  if (await loginCta.count()) {
    await loginCta.click();
    await page.waitForTimeout(1500);
  } else {
    await page.goto(`${BASE}/Account/Login?ReturnUrl=%2Fxoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
  }
  t = await shot(page, '02-login-page');
  report.steps.push({ id: 'login-redirect', url: page.url() });

  // Login citizen — thử form công khai hoặc admin login
  const userSel = '#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"], input[name="username"], input[type="email"], input[placeholder*="tài khoản" i], input[placeholder*="Email" i]';
  const passSel = '#LoginInput_Password, input[name="LoginInput.Password"], input[name="password"], input[type="password"]';
  await page.waitForTimeout(500);
  if (!(await page.locator(passSel).count())) {
    // có thể là trang dân khác
    await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
  }
  await page.locator(userSel).first().fill(CITIZEN_USER);
  await page.locator(passSel).first().fill(CITIZEN_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.locator('button[type="submit"], button').filter({ hasText: /Đăng nhập/i }).first().click(),
  ]);
  await page.waitForTimeout(1500);
  t = await shot(page, '03-after-login');
  const loginOk = !/Đăng nhập\s*$/i.test(page.url()) && !/sai|không đúng|invalid/i.test(t.slice(0, 800));
  report.steps.push({ id: 'login', ok: loginOk, url: page.url() });
  if (!loginOk) {
    find('BLOCKED', 'Login trang thất bại', page.url() + ' · ' + t.slice(0, 300));
    throw new Error('login fail');
  }

  // —— 3. Vào lại /xoa-tai-khoan đã login ——
  await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  t = await shot(page, '04-logged-step1');
  report.steps.push({
    id: 'logged-step1',
    stillAskLogin: /Đăng nhập để tiếp tục/i.test(t),
    hasContinue: /Tiếp tục|Xác nhận|Bước 2|Gửi yêu cầu/i.test(t),
  });

  // Tiến tới bước 2
  const next = page.locator('a, button').filter({ hasText: /Tiếp tục|Xác nhận|Tiếp theo|Gửi yêu cầu/i }).first();
  if (await next.count()) {
    await next.click();
    await page.waitForTimeout(1200);
  } else {
    // thử step indicator click
    await page.locator('text=Xác nhận').first().click().catch(() => {});
    await page.waitForTimeout(800);
  }
  t = await shot(page, '05-step2');
  const reasonInput = page.locator('textarea, input[name*="reason" i], input[placeholder*="lý do" i]').first();
  const hasReason = (await reasonInput.count()) > 0;
  report.steps.push({
    id: 'step2',
    url: page.url(),
    hasReason,
    textHead: t.slice(0, 1200),
  });

  if (hasReason) {
    await reasonInput.fill(`${MARK} lý do test xóa TK — không xóa thật`);
    await page.waitForTimeout(300);
    const send = page.locator('button, a').filter({ hasText: /Gửi yêu cầu|Xác nhận gửi|Gửi/i }).first();
    if (await send.count()) {
      await send.click();
      await page.waitForTimeout(2000);
      t = await shot(page, '06-after-submit');
      report.steps.push({
        id: 'submit',
        url: page.url(),
        seeminglyDone: /Hoàn tất|đã được gửi|thành công|đã gửi/i.test(t),
        textHead: t.slice(0, 1500),
      });
    } else {
      find('FAIL?', 'Không thấy nút gửi ở bước 2', t.slice(0, 400));
    }
  } else if (/Đăng nhập để tiếp tục/i.test(t)) {
    find('FAIL', 'Đã login nhưng /xoa-tai-khoan vẫn đòi Đăng nhập để tiếp tục', page.url());
  } else {
    find('BLOCKED', 'Không thấy field lý do sau login', t.slice(0, 500));
  }

  // —— 4. Admin: tìm YC mới ——
  const admin = new Client('adr-admin');
  await admin.login('admin', ADMIN_PASS);
  const list = await admin.json(
    'GET',
    `/api/app/account-deletion-request?Filter=${encodeURIComponent(MARK)}&MaxResultCount=20`,
  );
  let items = list.data?.items || [];
  if (!items.length) {
    const all = await admin.json('GET', '/api/app/account-deletion-request?MaxResultCount=20&Sorting=creationTime desc');
    items = (all.data?.items || []).filter(
      (i) => i.userName === CITIZEN_USER || (i.reason || '').includes('QA-AUTOTEST-ADR') || (i.reason || '').includes(MARK),
    );
    report.apiAllLatest = (all.data?.items || []).slice(0, 5).map((i) => ({
      id: i.id,
      user: i.userName,
      status: i.statusName,
      reason: i.reason,
      created: i.creationTime,
    }));
  }
  report.apiFound = items.map((i) => ({
    id: i.id,
    user: i.userName,
    status: i.statusName,
    statusCode: i.status,
    reason: i.reason,
  }));
  console.log('API found', report.apiFound);

  // Admin UI list
  const adminCtx = await browser.newContext({ ignoreHTTPSErrors: true });
  const ap = await adminCtx.newPage();
  await ap.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await ap.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
  await ap.fill('#LoginInput_Password, input[name="LoginInput.Password"]', ADMIN_PASS);
  await Promise.all([
    ap.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    ap.click('button[type="submit"]'),
  ]);
  await ap.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
  await ap.waitForTimeout(1000);
  // search
  const search = ap.locator('input[placeholder*="Email" i], input[type=search], input').first();
  if (await search.count()) {
    await search.fill(CITIZEN_USER);
    await ap.locator('button').filter({ hasText: /^Tìm$/i }).click();
    await ap.waitForTimeout(1000);
  }
  t = await shot(ap, '07-admin-list');
  report.steps.push({
    id: 'admin-list',
    seesUser: new RegExp(CITIZEN_USER, 'i').test(t),
    seesMark: t.includes(MARK) || t.includes('QA-AUTOTEST-ADR'),
  });

  const xem = ap.locator('button, a').filter({ hasText: /^Xem$/i }).first();
  if (await xem.count()) {
    await xem.click();
    await ap.waitForTimeout(1000);
    t = await shot(ap, '08-admin-modal');
    report.steps.push({
      id: 'admin-modal',
      hasLock: /Khóa tài khoản/i.test(t),
      hasUnlock: /Mở khóa/i.test(t),
      hasSave: /Lưu/i.test(t),
      hasReject: /Từ chối/i.test(t),
      textHead: t.slice(0, 2000),
    });

    // An toàn: nếu YC đang Pending — Từ chối + ghi chú (không xóa TK trang)
    const pending =
      report.apiFound.some((i) => /Pending|Chờ/i.test(i.status || '')) ||
      /Chờ xử lý/i.test(t);
    if (pending || report.apiFound.length) {
      const notes = ap.locator('textarea').first();
      if (await notes.count()) {
        await notes.fill(`${MARK} QA từ chối — giữ TK trang`);
      }
      // chọn Từ chối trên dropdown nếu có
      const statusDd = ap.locator('select, .e-ddl').filter({ hasText: /Chờ|Khóa|Từ chối|Trạng thái/i }).first();
      await statusDd.click().catch(() => {});
      await ap.waitForTimeout(300);
      await ap.locator('.e-list-item, option, li').filter({ hasText: /^Từ chối$/i }).first().click().catch(() => {});
      const save = ap.locator('button').filter({ hasText: /^Lưu$/i }).first();
      if (await save.count()) {
        await save.click();
        await ap.waitForTimeout(1500);
        t = await shot(ap, '09-after-reject-save');
        report.steps.push({ id: 'safe-reject', textHead: t.slice(0, 800) });
      }
    }
  }

  await adminCtx.close();

  // Verify trang vẫn login được
  const c2 = await browser.newContext({ ignoreHTTPSErrors: true });
  const p2 = await c2.newPage();
  await p2.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await p2.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', CITIZEN_USER);
  await p2.fill('#LoginInput_Password, input[name="LoginInput.Password"]', CITIZEN_PASS);
  await Promise.all([
    p2.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    p2.click('button[type="submit"]'),
  ]);
  await p2.waitForTimeout(1000);
  t = await shot(p2, '10-trang-still-login');
  const stillOk = !/sai mật khẩu|invalid|không đúng/i.test(t.slice(0, 500)) && !p2.url().includes('Login');
  report.steps.push({ id: 'trang-still-alive', ok: stillOk, url: p2.url() });
  if (!stillOk) find('FAIL', 'Sau xử lý YC, trang không login được', p2.url());
  await c2.close();
} catch (e) {
  report.error = String(e?.stack || e);
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser.close();
}

// Không ghi mật khẩu
fs.writeFileSync(path.join(OUT, 'FLOW.json'), JSON.stringify(report, null, 2));
const md = [
  `# Flow YC xóa TK — citizen \`${CITIZEN_USER}\``,
  '',
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  `| Mark | \`${MARK}\` |`,
  '',
  '## Steps',
  '',
  '```json',
  JSON.stringify(report.steps, null, 2),
  '```',
  '',
  '## API found',
  '',
  '```json',
  JSON.stringify(report.apiFound || [], null, 2),
  '```',
  '',
  '## Findings',
  '',
  ...(report.findings.length
    ? report.findings.map((f) => `- **${f.sev}** · ${f.title}: ${f.detail}`)
    : ['- (chưa gắn nhãn FAIL — xem steps/evidence)']),
  '',
  '> Mật khẩu citizen không ghi vào báo cáo (D-04).',
];
fs.writeFileSync(path.join(OUT, 'FLOW.md'), md.join('\n'), 'utf8');
console.log('\nWrote', path.join(OUT, 'FLOW.md'));
console.log('findings', report.findings);
