import { type Locator, type Page, expect } from '@playwright/test';

/**
 * Màn /admin/Account/Login.
 * Locator đã xác nhận trên UAT qua testcases/dang-nhap/chay-dang-nhap-d21.mjs (2026-10-07):
 * #LoginInput_UserNameOrEmailAddress, #password-input, button[type=submit].
 * Ứng viên getByRole giữ làm fallback (E-01).
 */
export class LoginPage {
  readonly page: Page;
  readonly userInput: Locator;
  readonly passwordInput: Locator;
  readonly submit: Locator;

  constructor(page: Page) {
    this.page = page;
    this.userInput = page
      .locator('#LoginInput_UserNameOrEmailAddress')
      .or(page.getByRole('textbox', { name: /tên đăng nhập|email|số điện thoại/i }))
      .first();
    this.passwordInput = page
      .locator('#password-input')
      .or(page.getByLabel(/mật khẩu/i))
      .or(page.getByRole('textbox', { name: /mật khẩu/i }))
      .first();
    this.submit = page
      .locator('button[type="submit"]')
      .or(page.getByRole('button', { name: /^đăng nhập$/i }))
      .first();
  }

  async goto() {
    await this.page.goto('/admin/Account/Login', { waitUntil: 'domcontentloaded' });
    await expect(this.userInput).toBeVisible({ timeout: 30_000 });
  }

  async login(username: string, password: string) {
    await this.userInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submit.click();
  }

  async expectLeftLogin(timeoutMs = 20_000) {
    await this.page.waitForURL((u) => !/\/Account\/Login/i.test(u.pathname), { timeout: timeoutMs });
    expect(this.page.url()).not.toMatch(/\/Account\/Login/i);
  }

  async visibleErrorText(): Promise<string> {
    return this.page.evaluate(() =>
      [...document.querySelectorAll('.alert, .text-danger, .validation-summary-errors, .field-validation-error, [role="alert"]')]
        .filter((e) => (e as HTMLElement).offsetParent)
        .map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim())
        .filter((t, i, a) => t && a.indexOf(t) === i)
        .join(' | '),
    );
  }
}
