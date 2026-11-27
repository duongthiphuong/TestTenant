/** Thư viện chạy P0 iMeeting (HKG). Phẳng, dùng cho run-p0-*.js. Không ghi mật khẩu. */
const path = require('path'), fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
// 2026-11-19: UI target = imeeting (khớp account.md / testproject.yml); không dùng hopkhonggiay làm UI.
const BASE = 'https://imeeting.ddns.net';
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const ACC_DOCS = fs.existsSync(path.join(__dirname, 'docs', 'account.md'))
  ? fs.readFileSync(path.join(__dirname, 'docs', 'account.md'), 'utf8').split('\n') : [];
const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
const acc = (a) => {
  const files = a === 'admin_A' ? [ACC_DOCS, ACC] : [ACC, ACC_DOCS];
  for (const lines of files) {
    const line = lines.find((l) => cellsOf(l)[0] === a);
    if (line) { const c = cellsOf(line); return { user: c[1], pass: c[2] }; }
  }
  throw new Error('Thiếu alias ' + a + ' trong account.md');
};
const pad = (n) => String(n).padStart(2, '0'); const d = new Date();
const RUN_ID = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}`;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
function startRun(tag) { const OUT = path.join(__dirname, 'results', `${tag}-${STAMP}`); fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true }); return OUT; }
async function login(browser, alias) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage(); const a = acc(alias);
  await page.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').waitFor({ state: 'visible', timeout: 45000 });
  await page.waitForLoadState('networkidle').catch(() => null);
  const switchTenant = page.locator('#AbpTenantSwitchLink');
  if (await switchTenant.count()) {
    await switchTenant.click();
    await page.locator('#Input_Name').fill('imeeting');
    await page.locator('.modal').filter({ has: page.locator('#Input_Name') }).getByRole('button', { name: 'Lưu' }).click();
    await page.locator('#Input_Name').waitFor({ state: 'hidden' });
    await page.waitForLoadState('networkidle').catch(() => null);
    await page.waitForTimeout(600);
  }
  const tenantSelect = page.locator('select#SelectedTenant');
  if (await tenantSelect.count()) await tenantSelect.selectOption({ label: 'Họp thông minh' });
  const userInp = page.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
  await userInp.click({ force: true });
  await userInp.evaluate((el) => el.removeAttribute('readonly'));
  await userInp.fill(a.user);
  const passInp = page.locator('input[type=password]');
  await passInp.click({ force: true });
  await passInp.evaluate((el) => el.removeAttribute('readonly'));
  await passInp.fill(a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForURL((u) => u.origin === BASE && /^\/admin(?:\/|$)/.test(u.pathname), { timeout: 60000 });
  await page.waitForTimeout(1200);
  return { ctx, page };
}
// Chuỗi mẫu "đọc nhầm trạng thái chờ" (E-01b) — tài sản tích luỹ
const BAD_TOASTS = [/^$/, /^\.{2,}$/, /đang tải/i, /loading/i, /đang tìm kiếm/i];
const isBadSample = (s) => BAD_TOASTS.some((r) => r.test((s || '').trim()));
// Self-test dụng cụ đo (E-01a): bộ lọc chuỗi mẫu phải bắt đúng
function selfTest() { const t = [['', true], ['...', true], ['Đang tải…', true], ['Thêm mới loại phiên họp thành công', false]]; return t.map(([s, e]) => isBadSample(s) === e).filter(Boolean).length + '/' + t.length; }
// Bắt toast: gọi trước khi bấm, trả về promise text
const toastWatch = (page) => page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 }).then(async (el) => (await el.innerText()).replace(/\s+/g, ' ').trim()).catch(() => '');
const shot = async (page, OUT, id, name) => { const dir = path.join(OUT, 'evidence', id); fs.mkdirSync(dir, { recursive: true }); const f = path.join(dir, `${id}__${name}.png`); await page.screenshot({ path: f }); return path.relative(OUT, f); };
module.exports = { chromium, BASE, acc, RUN_ID, startRun, login, isBadSample, selfTest, toastWatch, shot };
