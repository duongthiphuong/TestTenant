'use strict';
const path = require('path');

function playwright() {
  try {
    return require(path.join(__dirname, '..', '..', '..', '..', 'node_modules', 'playwright'));
  } catch (_) {
    return require('playwright');
  }
}

/**
 * Đăng nhập UI, bắt Bearer từ request /api|/odata (host API có thể khác UI).
 * Trả { browser?, ctx, page, bearer, apiOrigin, close }.
 */
async function loginSession(browser, cfg, { user, pass }, { keepOpen = true } = {}) {
  const { chromium } = browser ? { chromium: null } : playwright();
  const owned = !browser;
  const b = browser || (await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true })));
  const ctx = await b.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  let bearer = null;
  let apiOrigin = cfg.apiUrl || null;

  page.on('request', (r) => {
    const h = r.headers().authorization;
    if (!h || !/^Bearer\s+\S+/i.test(h)) return;
    if (!/\/(?:api|odata)\//i.test(r.url())) return;
    bearer = h;
    try {
      apiOrigin = new URL(r.url()).origin;
    } catch (_) {}
  });

  const base = cfg.baseUrl;
  await page.goto(base + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').waitFor({ state: 'visible', timeout: 45000 });
  await page.waitForLoadState('networkidle').catch(() => null);

  const switchTenant = page.locator('#AbpTenantSwitchLink');
  if (cfg.tenant && (await switchTenant.count())) {
    await switchTenant.click();
    await page.locator('#Input_Name').fill(cfg.tenant);
    await page
      .locator('.modal')
      .filter({ has: page.locator('#Input_Name') })
      .getByRole('button', { name: 'Lưu' })
      .click();
    await page.locator('#Input_Name').waitFor({ state: 'hidden' }).catch(() => null);
    await page.waitForLoadState('networkidle').catch(() => null);
    await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').waitFor({ state: 'visible' });
  }

  const tenantSelect = page.locator('select#SelectedTenant');
  if (await tenantSelect.count()) {
    await tenantSelect.selectOption({ index: 0 }).catch(() => null);
  }

  const userInp = page.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
  await userInp.click({ force: true });
  await userInp.evaluate((el) => el.removeAttribute('readonly'));
  await userInp.fill(user);
  const passInp = page.locator('input[type=password]');
  await passInp.click({ force: true });
  await passInp.evaluate((el) => el.removeAttribute('readonly'));
  await passInp.fill(pass);
  await page.locator('button[type=submit]').click();

  await page
    .waitForURL((u) => u.origin === base && /^\/admin(?:\/|$)/.test(u.pathname), { timeout: 60000 })
    .catch(() => null);
  await page.waitForTimeout(1200);

  const landed = (() => {
    try {
      const u = new URL(page.url());
      return u.origin === base && /^\/admin(?:\/|$)/.test(u.pathname);
    } catch (_) {
      return false;
    }
  })();

  if (landed) {
    await page.goto(base + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(2500);
  }

  if (!apiOrigin) apiOrigin = cfg.apiUrl || base;

  const close = async () => {
    await ctx.close().catch(() => null);
    if (owned) await b.close().catch(() => null);
  };

  if (!keepOpen) {
    const token = bearer;
    const origin = apiOrigin;
    await close();
    return { bearer: token, apiOrigin: origin, loginOk: landed && !!token, landed };
  }

  return {
    browser: owned ? b : browser,
    ctx,
    page,
    bearer,
    apiOrigin,
    loginOk: landed && !!bearer,
    landed,
    close,
  };
}

async function loginMany(cfg, accounts, { concurrency = 5 } = {}) {
  const { chromium } = playwright();
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  const out = [];
  for (let i = 0; i < accounts.length; i += concurrency) {
    const chunk = accounts.slice(i, i + concurrency);
    const part = await Promise.all(
      chunk.map(async (acc) => {
        const s = await loginSession(browser, cfg, { user: acc.userName || acc.user, pass: acc.password || acc.pass }, { keepOpen: false });
        return {
          alias: acc.alias,
          userName: acc.userName || acc.user,
          id: acc.id || null,
          bearer: s.bearer,
          apiOrigin: s.apiOrigin,
          loginOk: s.loginOk,
          landed: s.landed,
        };
      })
    );
    out.push(...part);
  }
  await browser.close().catch(() => null);
  return out;
}

module.exports = { playwright, loginSession, loginMany };
