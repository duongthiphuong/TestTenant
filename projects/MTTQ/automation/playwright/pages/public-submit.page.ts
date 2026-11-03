import { type Page, expect } from '@playwright/test';
import { ENV } from '../fixtures/env';
import { queueCleanup } from '../fixtures/cleanup';

export class PublicSubmitPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto(ENV.routes.submit, { waitUntil: 'domcontentloaded' });
  }

  async expectFormVisible() {
    const noiDung = this.page
      .getByLabel(/Nội dung phản ánh|Nội dung/i)
      .or(this.page.locator('textarea').first())
      .first();
    await expect(noiDung).toBeVisible({ timeout: 30_000 });
  }

  async hasCaptcha(): Promise<boolean> {
    const img = this.page.locator('img[src*="aptcha"], img[alt*="xác minh" i], img[alt*="aptcha" i]');
    const input = this.page.getByLabel(/Mã xác minh|CAPTCHA|captcha/i);
    return (await img.count()) > 0 || (await input.count()) > 0;
  }

  /**
   * Gửi form công khai. Caller phải tự skip khi CAPTCHA + mode=skip.
   * Trả về mã TC nếu có.
   */
  async submitQaAutotest(markSuffix: string): Promise<{ maTraCuu?: string; pageText: string }> {
    const stamp = Date.now().toString(36).toUpperCase();
    const contentMark = `${ENV.MARK}-${markSuffix}-${stamp}`;
    const noiDung = this.page.getByLabel(/Nội dung phản ánh|Nội dung/i).or(this.page.locator('textarea').first()).first();
    const hoTen = this.page.getByLabel(/Họ và tên|Họ tên/i).first();
    await noiDung.fill(`${contentMark} — gửi công khai W1, không phải kiến nghị thật.`);
    if (await hoTen.count()) {
      await hoTen.fill(`${ENV.MARK} Cong Dan ${stamp}`);
    }
    // Cấp / lĩnh vực nếu là select thường
    for (const label of [/Cấp giải quyết/i, /Lĩnh vực/i]) {
      const sel = this.page.getByLabel(label).first();
      if ((await sel.count()) && (await sel.evaluate((el) => el.tagName === 'SELECT').catch(() => false))) {
        const opts = await sel.locator('option').allTextContents();
        const hit = opts.findIndex((t, i) => i > 0 && t.trim());
        if (hit >= 0) await sel.selectOption({ index: hit });
      }
    }
    await this.page.getByRole('button', { name: /Gửi phản ánh|Gửi kiến nghị|Gửi/i }).first().click();
    await this.page.waitForTimeout(2000);
    const pageText = await this.page.locator('body').innerText();
    const maTraCuu = pageText.match(ENV.regex.maTraCuu)?.[0];
    if (maTraCuu) {
      queueCleanup({ maHoSo: undefined, contentMark, createdBy: 'PublicSubmitPage', petitionId: undefined });
    }
    return { maTraCuu, pageText };
  }
}
