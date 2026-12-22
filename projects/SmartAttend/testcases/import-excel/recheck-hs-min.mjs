import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '82883322';
const FILE = path.join(__dirname, 'testdata-20261222/hs-min.xlsx');
const EVID = path.join(__dirname, '../../results/import-satimp-20261222/evidence');

function loadCred() {
  const line = fs.readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: parts[1], pass: parts[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').fill(user);
  await page.locator('#AuthLoginPassword, input[name="LoginInput.Password"]').fill(pass);
  const localBtn = page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ });
  if (await localBtn.count()) await localBtn.first().click();
  else await page.locator('button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/, { timeout: 60000 });
}

async function selectSchool(page) {
  const scope = page.locator('.ant-select:visible').first();
  if (!(await scope.count())) return;
  const current = ((await scope.innerText().catch(() => '')) || '');
  if (current.includes(SCHOOL)) return;
  await scope.click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option-content')
    .filter({ hasText: SCHOOL }).first();
  if (await opt.count()) {
    await opt.click();
    await page.waitForTimeout(1000);
  }
}

async function main() {
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } })).newPage();
  await login(page, user, pass);
  await page.goto(BASE + '/khai-bao/khuon-mat', { waitUntil: 'networkidle', timeout: 60000 });
  await selectSchool(page);

  await page.locator('button:visible').filter({ hasText: /Nhập Excel/i }).first().click();
  await page.waitForTimeout(500);
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser', { timeout: 10000 }),
    page.locator('.ant-modal button:visible').filter({ hasText: /Chọn file/i }).first().click(),
  ]);
  await chooser.setFiles(FILE);
  await page.waitForTimeout(2500);
  const preview = await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.ant-modal')].find((d) => d.offsetParent);
    return dlg ? dlg.innerText : '';
  });
  await page.screenshot({ path: path.join(EVID, 'SATIMP_11-recheck-preview.png'), fullPage: true });
  await page.locator('.ant-modal button:visible').filter({ hasText: /Nhập 1 dòng hợp lệ/ }).click();
  await page.waitForTimeout(2000);
  await page.locator('.ant-modal button:visible').filter({ hasText: /^Hủy$|Đóng/ }).click().catch(() => {});
  await page.waitForTimeout(1500);
  const rows = await page.evaluate(() => [...document.querySelectorAll('.ant-table-tbody tr')]
    .map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()));
  await page.screenshot({ path: path.join(EVID, 'SATIMP_11-recheck-list.png'), fullPage: true });

  const row = page.locator('.ant-table-tbody tr').filter({ hasText: 'QA-AUTOTEST-HS-MIN' }).first();
  if (await row.count()) {
    await row.locator('button[aria-label*="Xóa"]').click();
    await page.waitForTimeout(500);
    await page.getByRole('dialog').getByRole('button', { name: 'Xóa học sinh' }).click();
    await page.waitForTimeout(1500);
  }
  const after = await page.evaluate(() => [...document.querySelectorAll('.ant-table-tbody tr')]
    .map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()));
  console.log(JSON.stringify({ preview: preview.slice(0, 600), rows, after }, null, 2));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
