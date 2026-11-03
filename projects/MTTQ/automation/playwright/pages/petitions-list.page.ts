import { type Page, expect } from '@playwright/test';

/** /admin/Petitions — selector #cvPetitionListBody đã xác nhận chay-int03-ui.mjs */
export class PetitionsListPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto('/admin/Petitions', { waitUntil: 'domcontentloaded' });
    await expect(this.page).not.toHaveURL(/\/Account\/Login/i);
    await this.page.locator('#cvPetitionListBody').waitFor({ state: 'attached', timeout: 30_000 });
    await this.page.waitForFunction(() => {
      const body = document.getElementById('cvPetitionListBody');
      return Boolean(
        body && (body.querySelector('tr') || document.body.innerText.includes('Không có hồ sơ')),
      );
    }, null, { timeout: 30_000 });
  }

  async expectReady() {
    await expect(this.page.locator('#cvPetitionListBody')).toBeAttached();
    await expect(this.page).toHaveURL(/\/admin\/Petitions/i);
  }
}
