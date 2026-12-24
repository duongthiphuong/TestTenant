/**
 * Đọc lại lịch sử 21/12 và 02/06 sau khi thiết bị đã đếm 1 lượt.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '91828678';
const RUN_ID = `recheck-hth-hist-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2] };
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(400);
  if (/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}
async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return cur;
  await top.click();
  await page.waitForTimeout(300);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
}

async function query(page, from, to, code) {
  await page.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await pickSchool(page);
  await page.waitForTimeout(800);
  const start = page.locator('input[placeholder="Ngày bắt đầu"]').first();
  const end = page.locator('input[placeholder="Ngày kết thúc"]').first();
  await start.click({ force: true });
  await start.fill(from);
  await start.press('Enter').catch(() => {});
  await end.click({ force: true });
  await end.fill(to);
  await end.press('Enter').catch(() => {});
  await page.keyboard.press('Escape').catch(() => {});
  const search = page.locator('input[placeholder*="Mã"]').first();
  if (code && await search.isVisible().catch(() => false)) await search.fill(code);
  else if (await search.isVisible().catch(() => false)) await search.fill('');
  await page.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click();
  await page.waitForTimeout(1800);
  const rows = await page.evaluate(() =>
    [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()),
  );
  return {
    from, to, code: code || '',
    startVal: await start.inputValue().catch(() => ''),
    endVal: await end.inputValue().catch(() => ''),
    rows,
    slice: (await pageText(page)).slice(0, 450),
  };
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const out = { runId: RUN_ID };
try {
  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);
  out.a = await query(web, '21/12/2026', '21/12/2026', '');
  await web.screenshot({ path: path.join(OUT, 'hist-2112.png') });
  out.b = await query(web, '21/12/2026', '21/12/2026', 'hthvietteltest-00-70');
  await web.screenshot({ path: path.join(OUT, 'hist-2112-hs.png') });
  out.c = await query(web, '02/06/2025', '02/06/2025', '');
  await web.screenshot({ path: path.join(OUT, 'hist-2025.png') });
  out.d = await query(web, '01/06/2025', '24/12/2026', '');
  await web.screenshot({ path: path.join(OUT, 'hist-wide.png') });

  await web.goto(`${BASE}/bao-cao/hoat-dong-thiet-bi`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1200);
  await web.evaluate(() => {
    const t = document.querySelector('.ant-table-content, .ant-table-body, .ant-table');
    if (t) t.scrollLeft = 9999;
  });
  await web.waitForTimeout(400);
  out.hd = (await pageText(web)).slice(0, 900);
  await web.screenshot({ path: path.join(OUT, 'hd-scroll.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    a: { n: out.a?.rows?.length, rows: out.a?.rows, start: out.a?.startVal },
    b: { n: out.b?.rows?.length, rows: out.b?.rows },
    c: { n: out.c?.rows?.length, rows: out.c?.rows },
    d: { n: out.d?.rows?.length, rows: (out.d?.rows || []).slice(0, 8) },
    hd: out.hd,
    error: out.error || null,
    out: OUT,
  }, null, 2));
}
