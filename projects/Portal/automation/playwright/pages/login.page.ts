import { type Page, expect } from '@playwright/test';

/** SSO / form đăng nhập Portal ETP (quantri). */
export class LoginPage {
  constructor(readonly page: Page) {}

  async gotoHome(baseUrl: string) {
    await this.page.goto(baseUrl.replace(/\/+$/, '') + '/', { waitUntil: 'domcontentloaded' });
  }

  async openSignIn(baseUrl: string) {
    const norm = baseUrl.replace(/\/+$/, '');
    const candidates = [
      "a.btn-login-icon[href*='SignIn']",
      'a.thcs-topbar__signin',
      'a.etp-topbar__login',
      "a[href*='SignIn']",
      "a[href*='sso']",
    ];
    let href = '/Portal/Sso/SignIn';
    for (const sel of candidates) {
      const el = this.page.locator(sel).first();
      if (await el.count()) {
        const h = await el.getAttribute('href');
        if (h) {
          href = h;
          break;
        }
      }
    }
    const url = href.startsWith('http') ? href : norm + href;
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  get user() {
    return this.page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').first();
  }

  get password() {
    return this.page.locator('#AuthLoginPassword, input[type="password"]').first();
  }

  get submit() {
    return this.page.locator("button.auth-btn-primary[type='submit'], button[type='submit']").first();
  }

  async login(username: string, password: string) {
    await this.user.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }

  async expectLoggedInShell() {
    const trigger = this.page.locator(
      'button.etp-topbar__user-trigger, a[href="/Admin"], a[href*="/Admin"]',
    ).first();
    await expect(trigger).toBeVisible({ timeout: 20_000 });
  }
}
