/**
 * Khung chạy wave 7 (HKG · iMeeting): ghi kết quả + dấu vân tay môi trường (E-02) + ảnh bằng chứng (E-03).
 * Dùng chung cho run-w7-*.js. Kết quả chỉ ghi alias (D-04), email che thành <email>.
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');

const san = (s) => String(s == null ? '' : s).replace(/[\w.+-]+@[\w.-]+/g, '<email>');
function start(name, accounts) {
  const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const OUT = path.join(__dirname, 'results', `w7-${name}-${STAMP}`);
  fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
  const results = [];
  const created = [];
  const CLEAN = [];
  const FP = { url: L.BASE, runId: L.RUN_ID, started: new Date().toISOString(), accounts, lane: 'ui(+api đọc)', security: 'KHÔNG chạy (chưa gọi tên lane trong lượt)' };
  const save = () => fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN }, null, 2), 'utf8');
  const rec = (id, status, o = {}) => {
    const r = { id, status, ...o, summary: san(o.summary), actual: san(o.actual), time: new Date().toISOString() };
    results.push(r);
    console.log(`[${status}] ${id} — ${r.summary.slice(0, 190)}`);
    save();
    return r;
  };
  const shot = async (page, id, name) => {
    const dir = path.join(OUT, 'evidence', id);
    fs.mkdirSync(dir, { recursive: true });
    const p = path.join(dir, `${id}__${name}.png`);
    await page.screenshot({ path: p, fullPage: false }).catch(() => null);
    return path.relative(OUT, p).replace(/\\/g, '/');
  };
  return { OUT, results, created, CLEAN, FP, save, rec, shot };
}

/** Ngữ cảnh khách (chưa đăng nhập) + ghi lại mọi response /api, /odata. */
async function guest(browser) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const net = [];
  page.on('response', async (r) => {
    const u = r.url();
    if (/\/api\/|\/odata\/|\/Abp\//.test(u)) net.push({ status: r.status(), method: r.request().method(), path: new URL(u).pathname + (new URL(u).search ? '?…' : '') });
  });
  const cons = [];
  page.on('console', (m) => { if (m.type() === 'error') cons.push(m.text().slice(0, 160)); });
  return { ctx, page, net, cons };
}

/** Điền form đăng nhập OIDC; chờ ô hiện rồi fill (stag đôi khi redirect chậm). Ô readonly tới khi focus. */
async function fillLogin(page, user, pass) {
  const uSel = 'input[name="LoginInput.UserNameOrEmailAddress"], input#LoginInput_UserNameOrEmailAddress, input[placeholder*="Tên đăng nhập" i], input[placeholder*="User name" i], input[type=email], input[autocomplete=username]';
  const pSel = 'input[name="LoginInput.Password"], input#LoginInput_Password, #password-input, input[type=password]';
  const u = page.locator(uSel).first();
  await u.waitFor({ state: 'visible', timeout: 60000 });
  await u.click({ force: true }).catch(() => null);
  await u.evaluate((el) => { el.removeAttribute('readonly'); el.removeAttribute('disabled'); }).catch(() => null);
  await u.fill('');
  await u.fill(user, { force: true });
  if (pass != null) {
    const pw = page.locator(pSel).first();
    await pw.waitFor({ state: 'visible', timeout: 15000 });
    await pw.click({ force: true }).catch(() => null);
    await pw.evaluate((el) => { el.removeAttribute('readonly'); el.removeAttribute('disabled'); }).catch(() => null);
    await pw.fill('');
    await pw.fill(pass, { force: true });
  }
}
const submit = async (page) => {
  const primary = page.locator('button.auth-btn-primary[type=submit], form#loginForm button[type=submit]').filter({ hasText: /^(Đăng nhập|Login)$/i }).first();
  if (await primary.count()) return primary.click({ force: true });
  return page.getByRole('button', { name: /^(Đăng nhập|Login)$/i }).last().click({ force: true }).catch(() => page.locator('button[type=submit]').last().click({ force: true }));
};
const logoutBtn = (page) => page.locator('button[aria-label="Đăng xuất"], button[aria-label="Logout"], button[aria-label*="đăng xuất" i], button[aria-label*="log out" i], a[aria-label="Đăng xuất"], a[aria-label="Logout"], .ant-dropdown-menu-item:has-text("Đăng xuất"), .ant-dropdown-menu-item:has-text("Logout"), li[role=menuitem]:has-text("Đăng xuất"), li[role=menuitem]:has-text("Logout")').first();
/** Mở menu tài khoản rồi bấm Đăng xuất (icon-only / culture vi|en). */
async function doLogout(page) {
  let b = logoutBtn(page);
  if (!(await b.count()) || !(await b.isVisible().catch(() => false))) {
    const acct = page.locator('button[aria-label="Thông tin tài khoản"], button[aria-label*="account" i], .ant-layout-header button, .ant-layout-sider button').filter({ hasText: /@|admin|QA-AUTOTEST/ }).first();
    if (await acct.count()) await acct.click({ force: true, timeout: 8000 }).catch(() => null);
    else await page.locator('button[aria-label="Thông tin tài khoản"]').first().click({ force: true, timeout: 8000 }).catch(() => null);
    await page.waitForTimeout(700);
    b = logoutBtn(page);
  }
  if (!(await b.count())) return false;
  await b.click({ force: true, timeout: 10000 }).catch(() => null);
  await page.waitForURL((u) => !/\/admin|\/auth\/logout/.test(u.pathname), { timeout: 20000 }).catch(() => null);
  await page.waitForTimeout(1000);
  return true;
}

/** Chép menu trái: mở mọi nhóm rồi đọc các mục. */
async function sideMenu(page) {
  for (const g of ['Quản lý phiên họp', 'Quản lý phiếu']) {
    const el = page.locator('.ant-menu-submenu-title, [role=menuitem]').filter({ hasText: new RegExp('^\\s*' + g + '\\s*$') }).first();
    if (await el.count()) {
      const open = await el.evaluate((e) => e.closest('.ant-menu-submenu')?.classList.contains('ant-menu-submenu-open')).catch(() => false);
      if (!open) await el.click().catch(() => null);
    }
  }
  await page.waitForTimeout(800);
  return page.evaluate(() => [...document.querySelectorAll('.ant-layout-sider .ant-menu-title-content, .ant-layout-sider .ant-menu-item, aside .ant-menu-title-content')]
    .filter((e) => e.offsetParent !== null).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean)
    .filter((t, i, a) => a.indexOf(t) === i));
}
const userCard = (page) => page.evaluate(() => {
  const s = document.querySelector('.ant-layout-sider');
  return s ? (s.innerText || '').replace(/\s+/g, ' ').trim().slice(-120) : '';
});

/** Phân loại lỗi chạy: lỗi mạng/không tới được máy chủ là ENV (sự cố môi trường), không phải TOOL. */
const causeOf = (e) => (/ERR_CONNECTION|ERR_NAME_NOT|ERR_TIMED_OUT|ERR_INTERNET|ERR_NETWORK|ECONNRESET|ETIMEDOUT|ENOTFOUND|net::/.test(String((e && e.message) || e)) ? 'ENV' : 'TOOL');
/** Cổng môi trường (E-02): site phải trả lời trước khi chạy; không trả lời thì thoát mã 2, không ghi kết quả giả. */
async function envGate() {
  for (let i = 0; i < 3; i++) { try { const r = await fetch(L.BASE + '/auth/login', { signal: AbortSignal.timeout(25000) }); if (r.status < 500) return true; } catch (_) { /* thử lại */ } await new Promise((ok) => setTimeout(ok, 5000)); }
  console.error('CỔNG MÔI TRƯỜNG KHÔNG ĐẠT: ' + L.BASE + ' không trả lời — không chạy batch (E-02).'); process.exit(2);
}
module.exports = { causeOf, envGate, L, san, start, guest, fillLogin, submit, logoutBtn, doLogout, sideMenu, userCard };
