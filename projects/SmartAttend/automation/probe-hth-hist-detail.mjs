/**
 * Đọc chi tiết hàng lịch sử + điểm danh theo buổi — phân biệt Vào/Ra.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '91828678';
const RUN_ID = `probe-hth-detail-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const out = { runId: RUN_ID };

try {
  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);

  await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(800);
  for (const [ph, v] of [['Ngày bắt đầu', '05/01/2027'], ['Ngày kết thúc', '05/01/2027']]) {
    const inp = web.locator(`input[placeholder="${ph}"]`).first();
    await inp.click({ force: true });
    await inp.fill('');
    await inp.fill(v);
    await inp.press('Enter').catch(() => {});
  }
  await web.keyboard.press('Escape').catch(() => {});
  await web.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click();
  await web.waitForTimeout(1800);
  out.histHeads = await web.locator('.ant-table-thead th').allInnerTexts().catch(() => []);
  out.histRow = (await web.locator('.ant-table-tbody .ant-table-row').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const eye = web.locator('.ant-table-tbody .ant-table-row button, .ant-table-tbody .ant-table-row a').last();
  if (await eye.isVisible().catch(() => false)) {
    await eye.click({ force: true });
    await web.waitForTimeout(800);
  } else {
    await web.locator('.ant-table-tbody .ant-table-row').first().click();
    await web.waitForTimeout(800);
  }
  out.afterClick = (await pageText(web)).slice(0, 1200);
  out.modal = await web.locator('.ant-modal:visible, .ant-drawer:visible').innerText().catch(() => '');
  await web.screenshot({ path: path.join(OUT, 'hist-click.png') });

  await web.goto(`${BASE}/bao-cao/diem-danh-theo-buoi`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await web.waitForTimeout(1000);
  await pickSchool(web);
  out.theoBuoiUrl = web.url();
  out.theoBuoi = (await pageText(web)).slice(0, 900);
  await web.screenshot({ path: path.join(OUT, 'theo-buoi.png') });

  await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1500);
  out.nvHeads = await web.locator('.ant-table-thead th').allInnerTexts().catch(() => []);
  out.nvPager = await web.locator('.ant-pagination').innerText().catch(() => '');
  out.nvRows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => t.replace(/\s+/g, ' ').trim()).slice(0, 8)
    .map((t) => t.replace(/[A-ZÀ-Ỵ][a-zà-ỹ]+(?:\s+[A-ZÀ-Ỵ][a-zà-ỹ]+){1,4}/g, 'NV'));
  await web.screenshot({ path: path.join(OUT, 'nhan-vien.png') });

  await web.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.getByText('Lịch học trong tuần').first().click().catch(() => {});
  await web.waitForTimeout(1000);
  out.lichTuan = (await pageText(web)).slice(0, 900);
  await web.screenshot({ path: path.join(OUT, 'lich-tuan.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    histHeads: out.histHeads,
    histRow: (out.histRow || '').replace(/Bùi Hữu Hải/g, 'HS-00-70'),
    modal: (out.modal || '').replace(/Bùi Hữu Hải/g, 'HS-00-70').slice(0, 500),
    afterClick: (out.afterClick || '').replace(/Bùi Hữu Hải/g, 'HS-00-70').slice(0, 400),
    theoBuoiUrl: out.theoBuoiUrl,
    theoBuoi: (out.theoBuoi || '').replace(/Bùi Hữu Hải/g, 'HS-00-70').slice(0, 400),
    nvHeads: out.nvHeads,
    nvPager: out.nvPager,
    nvN: (out.nvRows || []).length,
    nvRows: out.nvRows,
    lichTuan: (out.lichTuan || '').slice(0, 400),
    error: out.error || null,
  }, null, 2));
}
