/** Đối chứng lọc lớp: điền tên lớp không tồn tại rồi Tìm kiếm. Không mutate. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const RUN_ID = `fn-b21-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}
async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function gotoSafe(page, url) {
  for (let i = 0; i < 4; i++) {
    try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); return; }
    catch (e) { if (i === 3) throw e; await page.waitForTimeout(800); }
  }
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID, ghiChu: 'đối chứng lọc lớp' });
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } })).newPage();
await gotoSafe(page, `${BASE}/dashboard`).catch(() => {});
if (!(await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await gotoSafe(page, BASE);
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(cred.user);
  await page.locator('#AuthLoginPassword').fill(cred.pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  for (let i = 0; i < 20; i++) {
    const t = await pageText(page);
    if (/Đang hoàn tất đăng nhập/i.test(t) || /auth\/callback/i.test(page.url())) { await page.waitForTimeout(1000); continue; }
    break;
  }
  await gotoSafe(page, `${BASE}/dashboard`);
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 40000 });
}
const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
if (await top.isVisible().catch(() => false)) {
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (!cur.includes('00000000')) {
    await top.click({ force: true });
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: '00000000' }).first().click();
    await page.waitForTimeout(800);
  }
}
await gotoSafe(page, `${BASE}/bao-cao/diem-danh`);
await page.getByText('Lịch sử điểm danh').first().waitFor({ timeout: 25000 });
await page.locator('input[placeholder="Lớp"]').waitFor({ timeout: 15000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(EVID, 'truoc.png') });
const before = await pageText(page);
await page.locator('input[placeholder="Lớp"]').fill('KHONGCO-LOP-QA-FN2');
await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
await page.waitForTimeout(2000);
await page.screenshot({ path: path.join(EVID, 'sau-lop-gia.png') });
const after = await pageText(page);
await page.locator('button').filter({ hasText: /Xóa lọc/i }).first().click().catch(() => {});
await page.waitForTimeout(1500);
await page.locator('input[placeholder="Mã hoặc họ tên"]').fill('HS31195213');
await page.locator('button').filter({ hasText: /Tìm kiếm/i }).first().click();
await page.waitForTimeout(2000);
await page.screenshot({ path: path.join(EVID, 'sau-ma-hs.png') });
const byCode = await pageText(page);
const report = {
  vt,
  beforeHas44: /Đã điểm danh\s*44|44/.test(before),
  afterFake: after.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '***@***').slice(0, 500),
  byCode: byCode.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '***@***').replace(/Lý Huyền Trang/g, '[HS]').slice(0, 500),
  emptyFake: /Không tìm thấy|Không có|0/.test(after),
};
fs.writeFileSync(path.join(OUT, 'B21.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(OUT, 'B21.md'), `# Đối chứng lọc lớp\n\n${khoiMarkdown(vt)}\n\n\`\`\`json\n${JSON.stringify(report, null, 2)}\n\`\`\`\n`);
console.log(JSON.stringify({ out: OUT, emptyFake: report.emptyFake, after: report.afterFake.slice(-220), byCode: report.byCode.slice(-180) }, null, 2));
await browser.close();
