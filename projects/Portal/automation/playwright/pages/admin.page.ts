import { type Page, expect } from '@playwright/test';

/** Khung Admin ETP — menu trái + điều hướng module. */
export class AdminPage {
  constructor(readonly page: Page) {}

  async gotoAdmin(baseUrl: string) {
    await this.page.goto(baseUrl.replace(/\/+$/, '') + '/Admin', { waitUntil: 'domcontentloaded' });
  }

  leftNav() {
    return this.page.locator('#left-nav, aside, .sidebar, nav').first();
  }

  async openMenuByText(label: string | RegExp) {
    const link = this.page.getByRole('link', { name: label }).first();
    if (await link.count()) {
      await link.click();
      return;
    }
    await this.page.locator('#left-nav a, aside a').filter({ hasText: label }).first().click();
  }

  async expectAdminShell() {
    await expect(this.page).not.toHaveURL(/SignIn|login/i);
    const nav = this.leftNav();
    await expect(nav).toBeVisible({ timeout: 15_000 });
  }

  /** Thu thập href chuyên mục / menu theo text chứa chuỗi. */
  async collectNavHrefs(contains?: RegExp): Promise<string[]> {
    const hrefs = await this.page.$$eval('#left-nav a[href], aside a[href]', (els) =>
      els.map((a) => (a as HTMLAnchorElement).href).filter(Boolean),
    );
    if (!contains) return [...new Set(hrefs)];
    return [...new Set(hrefs.filter((h) => contains.test(h)))];
  }
}
