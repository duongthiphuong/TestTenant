import { type Page, expect } from '@playwright/test';
import { ENV } from '../fixtures/env';

export class PublicHomePage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto(ENV.routes.home, { waitUntil: 'domcontentloaded' });
  }

  async expectDashboardReady() {
    const table = this.page.locator('table').first();
    await expect(table).toBeVisible({ timeout: 30_000 });
    const body = await this.page.locator('body').innerText();
    expect(body).not.toMatch(/SqlException|stack trace|NullReference|Server Error/i);
  }
}
