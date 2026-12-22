/**
 * Bấm ô Có mặt / Vắng trên Giám sát sĩ số — xem có danh sách học sinh có mặt không.
 * node projects/SmartAttend/automation/probe-gs-comat-click.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '00000000';
const RUN_ID = `probe-gs-comat-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2] };
}

async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(500);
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

async function overlayText(page) {
  return page.evaluate(() => {
    const root = document.querySelector('.ant-drawer-open .ant-drawer-content, .ant-modal-content');
    return ((root && root.innerText) || '').replace(/\s+/g, ' ').trim().slice(0, 900);
  });
}

async function closeOverlay(page) {
  await page.locator('.ant-drawer-close, .ant-drawer button[aria-label="Đóng"], .ant-modal-close').first().click({ force: true }).catch(() => {});
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(400);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  await loginWeb(page, cred.user, cred.pass);
  await page.goto(`${BASE}/giam-sat/truc-tiep`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1600);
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
  await page.screenshot({ path: path.join(OUT, '01-list.png') });
  const list = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 700);

  const row = page.locator('.ant-table-tbody .ant-table-row').first();
  const cells = row.locator('td');
  const n = await cells.count();
  const clicks = [];
  const targets = [
    { name: 'si-so', idx: 1 },
    { name: 'co-mat', idx: 2 },
    { name: 'vang', idx: 3 },
    { name: 'co-phep', idx: 4 },
    { name: 'ngoai-kv', idx: 5 },
  ];
  for (const t of targets) {
    if (t.idx >= n) continue;
    await closeOverlay(page);
    await cells.nth(t.idx).click({ force: true }).catch(() => {});
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT, `click-${t.name}.png`) });
    clicks.push({ target: t.name, overlay: await overlayText(page), url: page.url() });
  }

  const eye = row.locator('button[aria-label="Học sinh vắng"]').first();
  await closeOverlay(page);
  if (await eye.isVisible().catch(() => false)) {
    await eye.click({ force: true });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT, 'click-eye.png') });
    clicks.push({ target: 'eye', overlay: await overlayText(page) });
  }

  const leftover = await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' }).then(async () => {
    await page.waitForTimeout(1000);
    const f = page.locator('input[placeholder*="Tìm"], input[placeholder*="Mã"]').first();
    if (await f.isVisible().catch(() => false)) {
      await f.fill('QA-AUTOTEST-CK');
      await page.locator('button').filter({ hasText: /Tìm/i }).first().click().catch(() => {});
      await page.waitForTimeout(1000);
    }
    return page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: 'QA-AUTOTEST-CK' }).count();
  });

  const out = { list, clicks, leftoverHs: leftover };
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
