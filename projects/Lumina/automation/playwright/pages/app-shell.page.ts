import { type Page, expect } from '@playwright/test';

/** Shell sau đăng nhập — canary /tro-chuyen hoặc /trang-chu. */
export class AppShellPage {
  constructor(readonly page: Page) {}

  async gotoChatList() {
    await this.page.goto('/tro-chuyen', { waitUntil: 'domcontentloaded', timeout: 60_000 });
  }

  async gotoHome() {
    await this.page.goto('/trang-chu', { waitUntil: 'domcontentloaded', timeout: 60_000 });
  }

  async expectLoggedInShell() {
    await expect(this.page).not.toHaveURL(/login/i);
    // Nav / sidebar / main — không khóa một selector (E-01).
    const shell = this.page
      .locator('nav, aside, [class*="sidebar"], [class*="layout"], main, header')
      .first();
    await expect(shell).toBeVisible({ timeout: 30_000 });
  }
}
