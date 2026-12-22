/**
 * Chỉ đọc: GET next-code personKind=1 trên từng trường — xác nhận chỗ nào bật chấm công NV.
 * node projects/SmartAttend/automation/probe-s05-next-code.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN_ID = `probe-s05-nextcode-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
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

async function pickSchool(page, code) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  await top.click();
  await page.waitForTimeout(400);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: code }).first().click({ force: true });
  await page.waitForTimeout(800);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  xacNhanDungHe(BASE, BASE);
  const cred = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const schools = ['00000000', '82883322', '24326016', '12345678', '98601925', '30556564'];
  const rows = [];
  try {
    await loginWeb(page, cred.user, cred.pass);

    for (const code of schools) {
      const picked = await pickSchool(page, code);
      const wait = page.waitForResponse((r) => /next-code/.test(r.url()) && /personKind=1/.test(r.url()), { timeout: 12000 }).catch(() => null);
      await page.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(800);
      await page.locator('button').filter({ hasText: /Thêm mới/i }).first().click();
      const res = await wait;
      let info = { status: null, body: 'không bắt được next-code' };
      if (res) {
        let body = '';
        try { body = (await res.text()).slice(0, 280); } catch { /* ignore */ }
        info = { status: res.status(), body };
      }
      const warn = await page.getByText(/chưa bật chấm công cho nhân viên/i).first().isVisible().catch(() => false);
      const safe = code;
      await page.screenshot({ path: path.join(OUT, `form-${safe}.png`) });
      const huy = page.locator('.ant-modal:visible button').filter({ hasText: /^Hủy$/ }).first();
      if (await huy.isVisible().catch(() => false)) await huy.click();
      else await page.keyboard.press('Escape');
      await page.locator('.ant-modal:visible').first().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
      rows.push({ code, picked, nextCode: info, warnOnForm: warn });
    }
  } finally {
    await browser.close();
  }

  const vt = dauVanTay({
    baseUrl: BASE,
    taiKhoan: 'admin_A',
    runId: RUN_ID,
    ghiChu: 'Probe chỉ đọc next-code nhân viên từng trường',
  });
  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify({ rows }, null, 2));
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), ['# Probe next-code nhân viên', '', khoiMarkdown(vt), '', '```json', JSON.stringify(rows, null, 2), '```'].join('\n'));
  console.log(JSON.stringify({ runId: RUN_ID, rows }, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
