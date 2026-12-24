/**
 * Đóng lượt: xác nhận ca đã trả lại, đếm NV, đối chiếu theo-buổi vài ngày FAIL.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '91828678';
const RUN_ID = `probe-hth-close-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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
  await top.waitFor({ timeout: 20000 });
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return cur;
  await top.click();
  await page.waitForTimeout(300);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
}
async function setDates(page, dmy) {
  for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc', 'Từ ngày', 'Đến ngày']) {
    const inp = page.locator(`input[placeholder="${ph}"]`).first();
    if (!(await inp.isVisible().catch(() => false))) continue;
    await inp.click({ force: true });
    await inp.fill('');
    await inp.fill(dmy);
    await inp.press('Enter').catch(() => {});
  }
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click().catch(() => {});
  await page.waitForTimeout(1600);
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const out = { runId: RUN_ID };

try {
  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);

  await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1200);
  out.ca = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
  await web.screenshot({ path: path.join(OUT, 'ca.png') });

  await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1500);
  const nvRows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim());
  out.nv = {
    n: nvRows.length,
    pager: await web.locator('.ant-pagination').innerText().catch(() => ''),
    withPinGuess: nvRows.filter((r) => /\b\d{3,}\b/.test(r) && !/Chưa có/.test(r)).length,
    empty: /Không tìm thấy|Không có dữ liệu|Chưa có/i.test(await pageText(web)),
    slice: (await pageText(web)).slice(0, 400),
  };
  await web.screenshot({ path: path.join(OUT, 'nv.png') });

  out.theoBuoi = {};
  for (const d of ['01/02/2027', '04/03/2027', '20/01/2027', '23/03/2027']) {
    await web.goto(`${BASE}/bao-cao/theo-buoi`, { waitUntil: 'domcontentloaded' });
    await pickSchool(web);
    await web.waitForTimeout(800);
    await setDates(web, d);
    const search = web.locator('input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
    if (await search.isVisible().catch(() => false)) await search.fill('hthvietteltest-00-70');
    await web.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click().catch(() => {});
    await web.waitForTimeout(1400);
    const rows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
      .map((t) => t.replace(/\s+/g, ' ').trim())
      .map((t) => t.replace(/Bùi Hữu Hải/g, 'HS-00-70'));
    out.theoBuoi[d] = { rows, slice: (await pageText(web)).slice(0, 350) };
    await web.screenshot({ path: path.join(OUT, `theo-${d.replace(/\//g, '')}.png`) });
  }
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    ca: out.ca,
    nv: out.nv,
    theoBuoi: out.theoBuoi,
    error: out.error || null,
  }, null, 2));
}
