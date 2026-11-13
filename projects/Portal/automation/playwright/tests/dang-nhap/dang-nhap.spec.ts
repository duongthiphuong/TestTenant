import { test, expect, ENV } from '../../fixtures/portal.fixture';
import { LoginPage } from '../../pages/login.page';

/**
 * W0 — nền tảng: đúng hệ + đăng nhập quantri (session đã lưu ở setup;
 * case này kiểm lại form login trên context sạch).
 */

test.describe('W0 · Đăng nhập SSO', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeAll(() => {
    // eslint-disable-next-line no-console
    console.log(`[E-02] W0 · BASE=${ENV.BASE_URL} · ${new Date().toISOString()}`);
  });

  test('PORTAL-W0-01 Đăng nhập quantri thành công — vào được /Admin', async ({ page }) => {
    const login = new LoginPage(page);
    await login.gotoHome(ENV.BASE_URL);
    await login.openSignIn(ENV.BASE_URL);
    await login.login(ENV.accounts.quantri.username(), ENV.accounts.quantri.password());
    await login.expectLoggedInShell();
    await page.goto(ENV.BASE_URL + '/Admin', { waitUntil: 'domcontentloaded' });
    await expect(page).not.toHaveURL(/SignIn/i);
    await expect(page.locator('#left-nav, aside, nav').first()).toBeVisible();
  });
});
