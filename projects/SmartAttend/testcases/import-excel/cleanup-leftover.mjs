import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '82883322';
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

async function deleteRow(page, kw) {
  const row = page.locator('.ant-table-tbody tr').filter({ hasText: kw }).first();
  if (!(await row.count())) return { found: false };
  await row.locator('button[aria-label*="Xóa"]').click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(EVID, `del-${kw}.png`), fullPage: true });
  const dialogText = await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.ant-modal, .ant-popconfirm, .ant-popover')].find((d) => d.offsetParent || getComputedStyle(d).display !== 'none');
    return dlg ? (dlg.innerText || '').slice(0, 500) : document.body.innerText.slice(-400);
  });
  const candidates = [
    page.getByRole('button', { name: /^Xóa$/ }),
    page.getByRole('button', { name: /Đồng ý|Xác nhận|OK/ }),
    page.locator('.ant-modal-confirm-btns button.ant-btn-primary, .ant-popconfirm-buttons button.ant-btn-primary'),
  ];
  let clicked = false;
  for (const c of candidates) {
    if (await c.count()) {
      await c.last().click();
      clicked = true;
      break;
    }
  }
  await page.waitForTimeout(1500);
  return { found: true, dialogText, clicked };
}

async function list(page) {
  await page.waitForTimeout(1200);
  return page.evaluate(() => [...document.querySelectorAll('.ant-table-tbody tr')]
    .map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim()));
}

async function main() {
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await login(page, user, pass);

  await page.goto(BASE + '/khai-bao/khuon-mat', { waitUntil: 'networkidle', timeout: 60000 });
  await selectSchool(page);
  const delHs = await deleteRow(page, 'QA-AUTOTEST-HS-MIN');
  const hs = await list(page);

  await page.goto(BASE + '/khai-bao/nhan-vien', { waitUntil: 'networkidle', timeout: 60000 });
  await selectSchool(page);
  const delNv = { found: false, skipped: true };
  const nv = await list(page);

  await page.screenshot({ path: path.join(EVID, 'after-leftover-cleanup.png'), fullPage: true });
  console.log(JSON.stringify({ delHs, hs, delNv, nv }, null, 2));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
