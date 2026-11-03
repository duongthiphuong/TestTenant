import { type Page, expect } from '@playwright/test';
import { ENV } from '../fixtures/env';

export class PublicLookupPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto(ENV.routes.lookup, { waitUntil: 'domcontentloaded' });
  }

  async lookup(code: string) {
    const input = this.page.getByRole('textbox').first();
    await expect(input).toBeVisible({ timeout: 20_000 });
    await input.fill(code);
    await this.page.getByRole('button', { name: /Tra cứu|Tìm/i }).first().click();
    await this.page.waitForTimeout(1000);
    const text = await this.page.locator('body').innerText();
    expect(text).not.toMatch(/SqlException|stack trace|NullReference|Server Error/i);
    return text;
  }
}
