/**
 * Discover / đo màn AccountDeletionRequests + luồng dân yêu cầu xóa (nếu có).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/account-deletion/2026-09-24-discover');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium, devices } = requirePw('playwright');
const { Client, BASE, isDenied } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const { plain } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const report = { fingerprint: { at: new Date().toISOString(), base: BASE }, pages: {}, roles: {} };

async function loginPw(page, user, pass) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(600);
}

async function capture(page, name) {
  await page.screenshot({ path: path.join(EV, `${name}.png`), fullPage: true });
  const html = await page.content();
  const text = await page.locator('body').innerText().catch(() => '');
  fs.writeFileSync(path.join(EV, `${name}.txt`), text.slice(0, 12000));
  const buttons = await page.locator('button, a.btn, input[type=submit]').evaluateAll((els) =>
    els.map((e) => (e.innerText || e.value || e.getAttribute('aria-label') || '').trim()).filter(Boolean).slice(0, 40),
  );
  const inputs = await page.locator('input, select, textarea').evaluateAll((els) =>
    els.map((e) => ({
      tag: e.tagName,
      type: e.type || '',
      name: e.name || '',
      id: e.id || '',
      placeholder: e.placeholder || '',
      label: e.labels?.[0]?.innerText || '',
    })).slice(0, 50),
  );
  const tables = await page.locator('table').count();
  const headers = await page.locator('table thead th, table tr:first-child th, .e-headercell').evaluateAll((els) =>
    els.map((e) => e.innerText.trim()).filter(Boolean).slice(0, 30),
  ).catch(() => []);
  return {
    url: page.url(),
    title: await page.title(),
    textHead: text.slice(0, 2500),
    buttons: [...new Set(buttons)],
    inputs,
    tables,
    headers,
    hasCrash: /500|StackTrace|Internal Server Error/i.test(text + html),
  };
}

const browser = await chromium.launch({ headless: true });

try {
  // 1) Anonymous
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(1000);
    report.pages.anonAdminList = await capture(page, '01-anon-AccountDeletionRequests');
    // citizen paths
    for (const p of [
      '/Account/Delete',
      '/Account/DeleteRequest',
      '/AccountDeletion',
      '/yeu-cau-xoa-tai-khoan',
      '/xoa-tai-khoan',
      '/Account/Manage',
      '/Account/Manage/PersonalData',
    ]) {
      await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(400);
      const t = await page.locator('body').innerText().catch(() => '');
      report.pages[`anon:${p}`] = {
        url: page.url(),
        statusHint: /404|not found|không tìm thấy/i.test(t) ? 'maybe-404' : 'ok',
        head: t.slice(0, 400),
        crash: /500|StackTrace/i.test(t),
      };
    }
    await ctx.close();
  }

  // 2) admin
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPw(page, 'admin', ADMIN_PASS);
    await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(1200);
    report.roles.admin = await capture(page, '02-admin-list');

    // menu presence
    const menu = await page.locator('body').innerText();
    report.roles.admin.menuHas = /Yêu cầu xóa tài khoản|AccountDeletion/i.test(menu);

    // try filter / tabs / row actions if any
    const rowCount = await page.locator('table tbody tr, .e-row').count();
    report.roles.admin.rowCount = rowCount;

    // click first action if present
    const detailLink = page.locator('a, button').filter({ hasText: /Chi tiết|Xem|Duyệt|Từ chối|Xử lý/i }).first();
    if (await detailLink.count()) {
      await detailLink.click().catch(() => {});
      await page.waitForTimeout(1200);
      report.roles.adminDetail = await capture(page, '03-admin-detail-or-action');
    }

    // Search common API
    const adminHttp = new Client('disc-admin');
    await adminHttp.login('admin', ADMIN_PASS);
    for (const api of [
      '/api/app/account-deletion-request',
      '/api/app/accountDeletionRequest',
      '/api/app/account-deletion-requests',
      '/AccountDeletionRequests?handler=Data',
    ]) {
      const r = await adminHttp.json('GET', api).catch((e) => ({ status: 0, error: String(e) }));
      report.pages[`api:${api}`] = { status: r.status, sample: JSON.stringify(r.data || r.error || '').slice(0, 500) };
    }
    await ctx.close();
  }

  // 3) QA-AT-admin-super + non-admin roles
  for (const user of ['QA-AT-admin-super', 'QA-AT-mttq-xa-a', 'QA-AT-ubnd-xa-a']) {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    const pass = user === 'admin' ? ADMIN_PASS : QA_PASS;
    await loginPw(page, user, pass);
    await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(1000);
    const cap = await capture(page, `04-${user}`);
    const denied =
      /403|không có quyền|Access Denied|denied|Bạn không được phép/i.test(cap.textHead) ||
      cap.url.includes('Error') ||
      cap.url.includes('Login');
    report.roles[user] = { ...cap, deniedLikely: denied };
    await ctx.close();
  }

  // 4) Citizen: look for delete account on public / profile after login as a citizen if any
  // Probe login page footer / manage
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const home = await page.locator('body').innerText();
    report.pages.publicHomeHasDelete = /xóa tài khoản|xoá tài khoản|delete account/i.test(home);
    await page.screenshot({ path: path.join(EV, '05-public-home.png'), fullPage: true });
    await ctx.close();
  }
} finally {
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'DISCOVER.json'), JSON.stringify(report, null, 2));

// Markdown summary
const md = [
  '# Discover — Yêu cầu xóa tài khoản',
  '',
  `| URL | \`${BASE}/AccountDeletionRequests\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  '',
  '## Theo vai trò',
  '',
];
for (const [k, v] of Object.entries(report.roles)) {
  md.push(`### ${k}`);
  md.push(`- URL: ${v.url}`);
  md.push(`- Crash: ${v.hasCrash} · deniedLikely: ${v.deniedLikely}`);
  md.push(`- Buttons: ${(v.buttons || []).slice(0, 15).join(' · ')}`);
  md.push(`- Headers: ${(v.headers || []).join(' · ')}`);
  md.push(`- Rows: ${v.rowCount ?? '—'}`);
  md.push(`- Text head: ${(v.textHead || '').slice(0, 600).replace(/\n/g, ' / ')}`);
  md.push('');
}
md.push('## Paths anon / API');
md.push('```json');
md.push(JSON.stringify({ pages: Object.fromEntries(Object.entries(report.pages).map(([k, v]) => [k, { url: v.url, status: v.status, head: (v.head || v.textHead || v.sample || '').toString().slice(0, 200) }])) }, null, 2));
md.push('```');
fs.writeFileSync(path.join(OUT, 'DISCOVER.md'), md.join('\n'), 'utf8');
console.log('Wrote', path.join(OUT, 'DISCOVER.md'));
console.log('admin buttons', report.roles.admin?.buttons);
console.log('admin headers', report.roles.admin?.headers);
console.log('mttq denied', report.roles['QA-AT-mttq-xa-a']?.deniedLikely, report.roles['QA-AT-mttq-xa-a']?.url);
