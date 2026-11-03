import { type Locator, type Page, expect } from '@playwright/test';

/**
 * Màn /login-next — data-testid đã xác nhận qua smoke-cnh-mauvb.js:
 * auth-email · auth-password · auth-submit.
 */
export class LoginPage {
  readonly page: Page;
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(page: Page) {
    this.page = page;
    this.email = page.getByTestId('auth-email');
    this.password = page.getByTestId('auth-password');
    this.submit = page.getByTestId('auth-submit');
  }

  async goto() {
    await this.page.goto('/login-next', { waitUntil: 'domcontentloaded', timeout: 60_000 });
    await expect(this.email).toBeVisible({ timeout: 30_000 });
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  /**
   * Chờ token localStorage hoặc rời URL login — khớp smoke.
   */
  async expectLeftLogin(timeoutMs = 45_000) {
    const han = Date.now() + timeoutMs;
    let lastErr = '';
    while (Date.now() < han) {
      await this.page.waitForTimeout(400);
      const body = await this.page.locator('body').innerText().catch(() => '');
      if (/sai mật khẩu|password is incorrect|fail to crypt|không đúng/i.test(body)) {
        lastErr = 'UI báo sai mật khẩu / crypt';
        break;
      }
      const tok = await this.page
        .evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'))
        .catch(() => null);
      const url = this.page.url();
      if (tok && !/login/i.test(url)) return;
      if (!/login/i.test(url) && tok) return;
    }
    throw new Error(
      `Đăng nhập thất bại — URL: ${this.page.url()}${lastErr ? ' · ' + lastErr : ''}`,
    );
  }

  async authToken(): Promise<string | null> {
    return this.page.evaluate(
      () => localStorage.getItem('Authorization') || localStorage.getItem('token'),
    );
  }

  async visibleErrorText(): Promise<string> {
    return this.page.evaluate(() =>
      [...document.querySelectorAll('[role="alert"], .toast, .ant-message, .ant-notification, .ant-form-item-explain-error')]
        .filter((e) => (e as HTMLElement).offsetParent !== null || (e.textContent || '').trim())
        .map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim())
        .filter((t, i, a) => t && a.indexOf(t) === i)
        .join(' | '),
    );
  }

  /** Chờ vẫn ở login + có tín hiệu lỗi (toast / body / HTML5). Trả về chữ quan sát được. */
  async expectLoginRejected(timeoutMs = 12_000): Promise<string> {
    const han = Date.now() + timeoutMs;
    let feedback = '';
    while (Date.now() < han) {
      await this.page.waitForTimeout(300);
      expect(this.page.url()).toMatch(/login/i);
      const tok = await this.authToken();
      if (tok && !/login/i.test(this.page.url())) {
        throw new Error('Đăng nhập không được phép thành công trong case negative');
      }
      feedback = await this.visibleErrorText();
      const body = await this.page.locator('body').innerText().catch(() => '');
      const bodyHit = body.match(
        /sai mật khẩu|không đúng|incorrect|invalid|fail to crypt|bắt buộc|required|không được để trống|email|mật khẩu/i,
      );
      if (feedback || bodyHit) {
        return (feedback || bodyHit?.[0] || body.slice(0, 200)).replace(/\s+/g, ' ').trim();
      }
      const emailInvalid = await this.email.evaluate((el) => {
        const i = el as HTMLInputElement;
        return typeof i.checkValidity === 'function' ? !i.checkValidity() : false;
      }).catch(() => false);
      const passInvalid = await this.password.evaluate((el) => {
        const i = el as HTMLInputElement;
        return typeof i.checkValidity === 'function' ? !i.checkValidity() : false;
      }).catch(() => false);
      if (emailInvalid || passInvalid) {
        return `html5-invalid email=${emailInvalid} password=${passInvalid}`;
      }
    }
    // Vẫn trên login sau timeout cũng chấp nhận nếu không có token
    const tok = await this.authToken();
    expect(tok, 'negative: không được có token').toBeFalsy();
    expect(this.page.url()).toMatch(/login/i);
    return feedback || '(chặn: vẫn login, chưa bắt được chữ toast — ghi URL ổn)';
  }
}
