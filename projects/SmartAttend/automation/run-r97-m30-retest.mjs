/**
 * Retest R97_M30 Người dùng — danh sách nằm trong iframe authserver.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, dongLog, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(ROOT, 'results', 'r97-filter-reset-v3-2026-12-24T08-46-53');
const EVID = path.join(OUT, 'evidence', 'R97_M30');
const KEYWORD = 'R97KHONGCO';

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

async function shot(page, name) {
  fs.mkdirSync(EVID, { recursive: true });
  const fp = path.join(EVID, `R97_M30__${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return `results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/R97_M30/R97_M30__${name}.png`;
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(600);
  if (/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 45000 });
  if (!/authserver/i.test(page.url())) await page.getByText(/^Đăng nhập$/i).first().click({ timeout: 8000 }).catch(() => {});
  await page.waitForURL(/authserver/i, { timeout: 30000 }).catch(() => {});
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 20000 });
}

const GROUPS = ['TỔNG QUAN', 'DANH MỤC NHÀ TRƯỜNG', 'HỌC SINH', 'GIÁO VIÊN/ NHÂN VIÊN', 'THIẾT BỊ', 'GIÁM SÁT', 'BÁO CÁO', 'KẾT NỐI VÀ ĐỒNG BỘ', 'QUẢN TRỊ'];

async function clickHref(page, screenPath, group) {
  const href = `/sgddtlangson${screenPath}`;
  const link = page.locator(`aside.stitch-sider a[href="${href}"]`).first();
  if (!(await link.isVisible().catch(() => false))) {
    const tryGroups = group ? [group, ...GROUPS.filter((g) => g !== group)] : GROUPS;
    for (const g of tryGroups) {
      const btn = page.locator('aside.stitch-sider button').filter({ hasText: g }).first();
      if (!(await btn.isVisible().catch(() => false))) continue;
      await btn.click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(280);
      if (await link.isVisible().catch(() => false)) break;
    }
  }
  await link.click({ timeout: 8000 });
  await page.waitForTimeout(700);
}

async function usersFrame(page) {
  await page.locator('iframe[src*="iframe/users"]').first().waitFor({ timeout: 15000 });
  const frame = page.frames().find((f) => /iframe\/users/.test(f.url()));
  if (!frame) throw new Error('Không thấy iframe Người dùng');
  await frame.locator('input').first().waitFor({ timeout: 15000 });
  await frame.locator('table tbody tr').first().waitFor({ timeout: 15000 }).catch(() => {});
  return frame;
}

async function snap(page) {
  const frame = await usersFrame(page);
  const dump = await frame.evaluate(() => {
    const inputs = [...document.querySelectorAll('input, textarea')].map((el) => ({
      ph: el.getAttribute('placeholder'),
      type: el.type,
      value: el.value,
      visible: !!(el.offsetWidth || el.offsetHeight),
    }));
    const search = inputs.find((i) => i.visible && i.ph && /tìm|email|tên đăng nhập/i.test(i.ph))
      || inputs.find((i) => i.visible && i.type !== 'hidden' && i.type !== 'checkbox');
    return {
      url: location.href,
      inputs,
      search: search ? search.value : '',
      searchPh: search ? search.ph : '',
      rows: document.querySelectorAll('table tbody tr').length,
      text: document.body.innerText.slice(0, 240),
    };
  });
  return dump;
}

const cred = loadCred();
xacNhanDungHe(BASE, BASE);
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: 'r97-m30-retest', ghiChu: 'R-97 M30 retest iframe' });
console.log(dongLog(vt));

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();
await login(page, cred.user, cred.pass);

await clickHref(page, '/quan-tri/tai-khoan', 'QUẢN TRỊ');
const def = await snap(page);
const ev = [];
ev.push(await shot(page, 'retest-1-mac-dinh'));

const frame = await usersFrame(page);
const box = frame.locator('input').filter({ hasNot: frame.locator('[type="hidden"]') }).first();
const searchBox = frame.getByPlaceholder(/Tìm kiếm|email|tên đăng nhập/i).first();
const target = (await searchBox.count()) ? searchBox : box;
await target.click();
await target.fill(KEYWORD);
await target.press('Enter');
await page.waitForTimeout(900);
const filtered = await snap(page);
ev.push(await shot(page, 'retest-2-sau-loc'));

await clickHref(page, '/dashboard', 'TỔNG QUAN');
await page.waitForTimeout(900);
ev.push(await shot(page, 'retest-3-man-B'));

await clickHref(page, '/quan-tri/tai-khoan', 'QUẢN TRỊ');
const back = await snap(page);
ev.push(await shot(page, 'retest-4-ve-A'));

let status = 'BLOCKED';
let actual = '';
if (!filtered.search.includes(KEYWORD)) {
  status = 'BLOCKED';
  actual = `Chưa áp được lọc trên Người dùng (iframe). search sau lọc=«${filtered.search}»; ph=«${filtered.searchPh}»; inputs=${JSON.stringify(filtered.inputs)}`;
} else if (back.search.includes(KEYWORD)) {
  status = 'FAIL';
  actual = `Về Người dùng vẫn còn từ khóa lọc. search về=«${back.search}»; rows mặc định=${def.rows}, về=${back.rows}`;
} else if (!back.search && back.rows === def.rows) {
  status = 'PASS';
  actual = `Về Người dùng: ô tìm iframe trống, rows ${back.rows} (mặc định ${def.rows})`;
} else {
  status = 'FAIL';
  actual = `Về Người dùng ô tìm=«${back.search}», rows ${def.rows}→${back.rows}`;
}

const rec = {
  id: 'R97_M30',
  screen: 'Người dùng',
  status,
  actual,
  def,
  filtered,
  back,
  evidence: ev,
  nav: 'menu A → Thống kê → menu A',
  note: 'Danh sách Người dùng nằm trong iframe authserver; vòng 3 đo parent DOM nên báo NOT_TEST sai.',
};
fs.writeFileSync(path.join(OUT, 'M30-RETEST.json'), JSON.stringify(rec, null, 2));
console.log(JSON.stringify(rec, null, 2));
await browser.close();
