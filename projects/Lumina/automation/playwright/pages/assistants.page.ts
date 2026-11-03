import { type Locator, type Page, expect } from '@playwright/test';

/** Danh sách trợ lý — /tro-chuyen */
export class AssistantsPage {
  readonly page: Page;
  readonly createButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.createButton = page
      .getByRole('button', { name: /Tạo trợ lý AI/i })
      .or(page.getByRole('link', { name: /Tạo trợ lý AI/i }))
      .or(page.getByText(/Tạo trợ lý AI/i))
      .first();
  }

  async gotoList() {
    await this.page.goto('/tro-chuyen', { waitUntil: 'domcontentloaded', timeout: 60_000 });
    await expect(this.page.getByText(/Trợ lý AI/i).first()).toBeVisible({ timeout: 30_000 });
  }

  async expectListShell() {
    await expect(this.page).toHaveURL(/tro-chuyen/i);
    await expect(this.createButton).toBeVisible({ timeout: 15_000 });
  }

  cardByName(name: string): Locator {
    return this.page.getByText(name, { exact: false }).first();
  }

  async openByName(name: string) {
    await this.cardByName(name).click();
    await this.page.waitForURL(/\/tro-chuyen\//i, { timeout: 20_000 }).catch(() => undefined);
  }
}
