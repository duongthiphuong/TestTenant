/**
 * Map PIN 1001 / HS61840204 + UI giả lập khi chọn Thẻ / Mật khẩu / Vân tay.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '91828678';
const SERIAL = '8465561899';
const RUN_ID = `probe-hth-pin1001-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}
function mask(s) {
  return String(s || '')
    .replace(/Bùi Hữu Hải/g, 'HS-00-70')
    .replace(/Mai Ngọc Hiếu/g, 'PIN-1001')
    .replace(/admin@gmail\.com/gi, 'adm***');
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
async function searchHs(page, q) {
  await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await pickSchool(page);
  await page.waitForTimeout(1200);
  const inp = page.locator('input[placeholder*="Mã"], input[placeholder*="họ tên"], input[placeholder*="PIN"]').first();
  if (await inp.isVisible().catch(() => false)) {
    await inp.fill(q);
    await page.locator('button').filter({ hasText: /Tìm kiếm/ }).first().click().catch(() => {});
    await page.waitForTimeout(1400);
  }
  const rows = (await page.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()));
  return { q, rows, slice: mask((await pageText(page)).slice(0, 400)) };
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const web = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const term = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = { runId: RUN_ID };

try {
  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /SenseFace 6/ }).first().click();
  await term.waitForTimeout(800);
  await term.getByRole('tab', { name: 'Người dùng' }).click();
  await term.waitForTimeout(800);
  out.user1001 = mask(await term.locator('#u-1001, tr').filter({ hasText: '1001' }).first().innerText().catch(() => ''));
  await term.screenshot({ path: path.join(OUT, 'users.png'), fullPage: true });

  await term.getByRole('tab', { name: 'Giả lập' }).click();
  await term.waitForTimeout(500);
  out.modeUi = {};
  for (const mode of ['Khuôn mặt', 'Vân tay', 'Thẻ', 'Mật khẩu']) {
    await term.locator('select[name="verifyMode"]').selectOption({ label: mode });
    await term.waitForTimeout(400);
    const fields = await term.evaluate(() =>
      [...document.querySelectorAll('input, select')].filter((el) => el.offsetParent).map((el) => ({
        name: el.getAttribute('name') || el.id || '',
        type: el.getAttribute('type') || el.tagName,
        ph: el.getAttribute('placeholder') || '',
      })),
    );
    out.modeUi[mode] = { fields, slice: mask((await pageText(term)).slice(0, 280)) };
    await term.screenshot({ path: path.join(OUT, `mode-${mode.replace(/\s+/g, '')}.png`) });
  }

  await loginWeb(web, cred.user, cred.pass);
  await pickSchool(web);
  out.hs1001 = await searchHs(web, '1001');
  await web.screenshot({ path: path.join(OUT, 'hs-1001.png') });
  out.hs618 = await searchHs(web, 'HS61840204');
  await web.screenshot({ path: path.join(OUT, 'hs-618.png') });
  out.hsHieu = await searchHs(web, '1001');

  await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
  await pickSchool(web);
  await web.waitForTimeout(1500);
  out.unmap = mask((await pageText(web)).slice(0, 700));
  out.unmapRows = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts().catch(() => []))
    .map((t) => mask(t.replace(/\s+/g, ' ').trim()));
  await web.screenshot({ path: path.join(OUT, 'unmap.png') });
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify(out, null, 2));
}
