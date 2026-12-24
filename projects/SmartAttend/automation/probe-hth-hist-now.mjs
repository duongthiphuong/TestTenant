/**
 * Đọc lại lịch sử điểm danh hthvietteltest — mặc định trang + hôm nay + dải rộng.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '91828678';
const RUN_ID = `probe-hth-hist-now-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2] };
}
function mask(s) {
  return String(s || '').replace(/Bùi Hữu Hải/g, 'HS-00-70').replace(/admin@gmail\.com/gi, 'adm***');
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
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}
async function readHist(page) {
  await page.waitForTimeout(1500);
  const from = await page.locator('input[placeholder="Ngày bắt đầu"]').first().inputValue().catch(() => '');
  const to = await page.locator('input[placeholder="Ngày kết thúc"]').first().inputValue().catch(() => '');
  const body = await pageText(page);
  const rows = await page.evaluate(() =>
    [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()),
  );
  return {
    from, to,
    kpi: {
      tong: (body.match(/Tổng học sinh\s+(\d+)/i) || [])[1] || null,
      da: (body.match(/Đã điểm danh\s+(\d+)/i) || [])[1] || null,
    },
    n: rows.length,
    rows: rows.slice(0, 8).map(mask),
    pager: (body.match(/Hiển thị[^/]+\/\s*tổng\s+\d+/) || [''])[0],
  };
}
async function setRange(page, from, to) {
  for (const [ph, v] of [['Ngày bắt đầu', from], ['Ngày kết thúc', to]]) {
    const inp = page.locator(`input[placeholder="${ph}"]`).first();
    await inp.click({ force: true });
    await inp.fill('');
    await inp.fill(v);
    await inp.press('Enter').catch(() => {});
  }
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click();
  await page.waitForTimeout(1800);
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const out = { runId: RUN_ID, url: `${BASE}/bao-cao/diem-danh` };

try {
  await loginWeb(web, cred.user, cred.pass);
  out.schoolPicked = await pickSchool(web);
  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  out.defaultOpen = await readHist(web);
  await web.screenshot({ path: path.join(OUT, 'hist-default.png') });

  await setRange(web, '24/12/2026', '24/12/2026');
  out.today = await readHist(web);
  await web.screenshot({ path: path.join(OUT, 'hist-today.png') });

  await setRange(web, '01/01/2027', '31/03/2027');
  out.future = await readHist(web);
  await web.screenshot({ path: path.join(OUT, 'hist-future.png') });

  await setRange(web, '01/06/2025', '31/03/2027');
  out.wide = await readHist(web);
  await web.screenshot({ path: path.join(OUT, 'hist-wide.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify(out, null, 2));
}
