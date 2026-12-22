/**
 * Mở Giám sát sĩ số, bấm icon mắt trên dòng lớp — xem có danh sách HS không.
 * node projects/SmartAttend/automation/probe-gs-eye.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '00000000';
const RUN_ID = `probe-gs-eye-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2] };
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  if (!/dashboard/i.test(page.url()) || !(await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
    await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
    if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
      const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
      await btn.waitFor({ state: 'visible', timeout: 25000 });
      for (let i = 0; i < 25 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
      await btn.click();
    }
    await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
    await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
    await page.locator('#AuthLoginPassword').fill(cred.pass);
    await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
    await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  }
  await page.goto(`${BASE}/giam-sat/truc-tiep`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1800);
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (await top.isVisible().catch(() => false)) {
    const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
    if (!cur.includes(SCHOOL)) {
      await top.click();
      await page.waitForTimeout(350);
      await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
      await page.waitForTimeout(800);
    }
  }
  await page.screenshot({ path: path.join(OUT, 'gs-before-eye.png') });
  const before = await page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
  const eye = page.locator('.ant-table-tbody .ant-table-row button, .ant-table-tbody .ant-table-row [aria-label], .ant-table-tbody .ant-table-row .anticon-eye').last();
  const eyeCount = await page.locator('.ant-table-tbody .ant-table-row').count();
  const lastRow = page.locator('.ant-table-tbody .ant-table-row').first();
  const eyeBtn = lastRow.locator('button, a, span[role="img"], .anticon').last();
  if (await eyeBtn.isVisible().catch(() => false)) await eyeBtn.click({ force: true });
  else await lastRow.click();
  await page.waitForTimeout(1800);
  await page.screenshot({ path: path.join(OUT, 'gs-after-eye.png') });
  const after = await page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
  const drawer = await page.locator('.ant-drawer:visible, .ant-modal:visible').innerText().catch(() => '');

  async function setDate(ymd) {
    const [y, m, d] = ymd.split('-');
    const want = `${d}/${m}/${y}`;
    for (const ph of ['Ngày bắt đầu', 'Ngày kết thúc']) {
      const inp = page.locator(`input[placeholder="${ph}"]`).first();
      await inp.click({ force: true });
      await inp.fill('');
      await inp.fill(want);
      await inp.press('Enter').catch(() => {});
      await page.waitForTimeout(250);
    }
    await page.keyboard.press('Escape').catch(() => {});
    const start = await page.locator('input[placeholder="Ngày bắt đầu"]').inputValue();
    const end = await page.locator('input[placeholder="Ngày kết thúc"]').inputValue();
    return { want, start, end, ok: start.includes(want) && end.includes(want) };
  }
  async function searchHist(q, ymd, tag) {
    await page.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    const dates = await setDate(ymd);
    const f = page.locator('input[placeholder*="Tìm"], input[placeholder*="Mã"], input[placeholder="Mã hoặc họ tên"]').first();
    if (q && await f.isVisible().catch(() => false)) await f.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click().catch(() => {});
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, `${tag}.png`) });
    const rows = (await page.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
      .map((t) => t.replace(/\s+/g, ' ').trim());
    return { q, ymd, dates, rows, text: (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 400) };
  }

  const leftover = [];
  leftover.push(await searchHist('MS41385090', '2026-11-27', 'r01-code-day'));
  leftover.push(await searchHist('74138509018', '2026-11-27', 'r01-pin-day'));
  leftover.push(await searchHist('', '2026-11-27', 'r01-all-day'));
  leftover.push(await searchHist('MS42593836', '2026-10-21', 'q06-code-day'));
  leftover.push(await searchHist('74259383695', '2026-10-21', 'q06-pin-day'));

  const out = {
    url: page.url(), eyeCount, before: before.slice(0, 700), after: after.slice(0, 900),
    drawer: String(drawer).slice(0, 700), leftover,
  };
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
