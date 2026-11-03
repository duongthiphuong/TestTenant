import { type Page, expect } from '@playwright/test';

export class PublicStaticPage {
  constructor(readonly page: Page) {}

  async openAndAssert(path: string, titleHint?: RegExp) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(this.page.locator('body')).toBeVisible();
    const text = await this.page.locator('body').innerText();
    expect(text).not.toMatch(/SqlException|stack trace|NullReference|Server Error/i);
    if (titleHint) expect(text).toMatch(titleHint);
  }
}
