import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const SCHOOL = '82883322';
const DATA = path.join(__dirname, 'testdata-20261222');
const OUT = path.join(__dirname, '../../results/import-satimp-20261222');
const EVID = path.join(OUT, 'evidence');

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
  await page.waitForTimeout(800);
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
  if (await opt.count()) { await opt.click(); await page.waitForTimeout(900); }
  else await page.keyboard.press('Escape');
}

async function rows(page) {
  await page.waitForTimeout(1200);
  return page.evaluate(() => [...document.querySelectorAll('.ant-table-tbody tr')]
    .map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim())
    .filter((t) => t && t !== 'Không tìm thấy'));
}

async function uploadViaChooser(page, file) {
  await page.locator('button:visible').filter({ hasText: /Nhập Excel/i }).first().click();
  await page.waitForTimeout(600);
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser', { timeout: 10000 }),
    page.locator('.ant-modal button:visible').filter({ hasText: /Chọn file/i }).first().click(),
  ]);
  await chooser.setFiles(file);
  const start = Date.now();
  let text = '';
  while (Date.now() - start < 12000) {
    text = await page.evaluate(() => {
      const dlg = [...document.querySelectorAll('.ant-modal')].find((d) => d.offsetParent);
      return dlg ? dlg.innerText || '' : '';
    });
    if (/Tổng số dòng|Lỗi/i.test(text)) break;
    await page.waitForTimeout(400);
  }
  return text;
}

async function tryDelete(page, kw) {
  const row = page.locator('.ant-table-tbody tr').filter({ hasText: kw }).first();
  if (!(await row.count())) return false;
  await row.locator('button[aria-label*="Xóa"]').first().click();
  await page.waitForTimeout(500);
  const ok = page.locator('.ant-modal:visible button, .ant-popconfirm button, .ant-popover button')
    .filter({ hasText: /Xóa|Đồng ý|Xác nhận/i }).last();
  if (await ok.count()) await ok.click();
  await page.waitForTimeout(1200);
  return true;
}

async function main() {
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } })).newPage();
  await login(page, user, pass);
  const rec = {};

  await page.goto(BASE + '/khai-bao/danh-muc', { waitUntil: 'domcontentloaded' });
  await selectSchool(page);
  await page.getByRole('tab', { name: 'Khối' }).click();
  await page.waitForTimeout(800);
  rec.khoiBefore = await rows(page);

  rec.khoiFk = await uploadViaChooser(page, path.join(DATA, 'khoi-fk-year.xlsx'));
  await page.screenshot({ path: path.join(EVID, 'SATIMP_26-recheck2.png'), fullPage: true });
  await page.locator('.ant-modal button:visible').filter({ hasText: /^Hủy$/ }).click().catch(() => {});
  await page.waitForTimeout(400);

  rec.khoiNeg = await uploadViaChooser(page, path.join(DATA, 'khoi-order-neg.xlsx'));
  await page.screenshot({ path: path.join(EVID, 'SATIMP_27-recheck2.png'), fullPage: true });
  await page.locator('.ant-modal button:visible').filter({ hasText: /^Hủy$/ }).click().catch(() => {});

  rec.delKhoi99 = await tryDelete(page, 'Khối 99');
  rec.khoiAfter = await rows(page);
  await page.screenshot({ path: path.join(EVID, 'khoi-after-cleanup.png'), fullPage: true });

  await page.goto(BASE + '/khai-bao/khuon-mat', { waitUntil: 'domcontentloaded' });
  await selectSchool(page);
  rec.hs = await rows(page);
  await page.screenshot({ path: path.join(EVID, 'hs-after-cleanup.png'), fullPage: true });

  await page.goto(BASE + '/khai-bao/nhan-vien', { waitUntil: 'domcontentloaded' });
  await selectSchool(page);
  rec.nv = await rows(page);
  await page.screenshot({ path: path.join(EVID, 'nv-after-cleanup.png'), fullPage: true });

  // leftover NV/HS cleanup
  for (const kw of ['QA-AUTOTEST']) {
    await page.goto(BASE + '/khai-bao/nhan-vien', { waitUntil: 'domcontentloaded' });
    await selectSchool(page);
    rec.delNv = await tryDelete(page, kw);
    await page.goto(BASE + '/khai-bao/khuon-mat', { waitUntil: 'domcontentloaded' });
    await selectSchool(page);
    rec.delHs = await tryDelete(page, kw);
  }
  rec.nvAfter = await (async () => {
    await page.goto(BASE + '/khai-bao/nhan-vien', { waitUntil: 'domcontentloaded' });
    await selectSchool(page);
    return rows(page);
  })();
  rec.hsAfter = await (async () => {
    await page.goto(BASE + '/khai-bao/khuon-mat', { waitUntil: 'domcontentloaded' });
    await selectSchool(page);
    return rows(page);
  })();

  fs.writeFileSync(path.join(OUT, 'recheck2.json'), JSON.stringify(rec, null, 2));
  await browser.close();
  console.log(JSON.stringify(rec, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
