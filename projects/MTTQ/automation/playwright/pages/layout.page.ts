import { type Page, expect } from '@playwright/test';

/** Khung admin sau đăng nhập — assert tối thiểu cho W0. */
export class LayoutPage {
  constructor(readonly page: Page) {}

  async gotoHome() {
    await this.page.goto('/admin/Home', { waitUntil: 'domcontentloaded' });
  }

  async expectAdminShell() {
    await expect(this.page).not.toHaveURL(/\/Account\/Login/i);
    // Ứng viên: nav / sidebar / abp header — không bắt buộc một selector duy nhất (E-01).
    const shell = this.page
      .locator('nav, .lpx-sidebar, .lpx-header, aside, #lpx-wrapper, .abp-header')
      .first();
    await expect(shell).toBeVisible({ timeout: 30_000 });
  }

  async currentUserFromApi(): Promise<{ userName?: string; roles?: string[] }> {
    return this.page.evaluate(async () => {
      const r = await fetch('/api/abp/application-configuration', { credentials: 'include' });
      if (!r.ok) return {};
      const j = await r.json();
      return {
        userName: j.currentUser?.userName as string | undefined,
        roles: (j.currentUser?.roles || []) as string[],
      };
    });
  }
}
