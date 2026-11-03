import { type Page, expect } from '@playwright/test';
import { ENV } from '../fixtures/env';

/** Chi tiết hồ sơ — đọc bước/trạng thái từ UI; chuyển bước bằng nút nghiệp vụ. */
export class PetitionDetailPage {
  constructor(readonly page: Page) {}

  async goto(id: string) {
    await this.page.goto(ENV.routes.petitionDetail(id), { waitUntil: 'domcontentloaded' });
    await expect(this.page).not.toHaveURL(/\/Account\/Login|AccessDenied/i);
    await expect(this.page.locator('body')).not.toContainText(/SqlException|stack trace|NullReference/i);
  }

  /** Ứng viên khối mô tả bước/trạng thái — lấy text ngắn để so trước/sau. */
  async snapshotStepUi(): Promise<string> {
    return this.page.evaluate(() => {
      const cands = [
        ...document.querySelectorAll(
          '.cv-petition-status, .petition-status, [class*="status"], [class*="step"], .badge, h1, h2, h3, .lpx-content',
        ),
      ]
        .map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim())
        .filter((t) => t.length > 2 && t.length < 200);
      return cands.slice(0, 12).join(' || ');
    });
  }

  /**
   * Bấm nút chuyển bước theo danh sách ứng viên nhãn (E-01).
   * Trả về nhãn đã dùng hoặc null.
   */
  async clickFirstTransition(labels: RegExp[] = [
    /Gửi MTTQ/i,
    /Phân loại.*MTTQ/i,
    /Chuyển HĐND/i,
    /Chuyển UBND/i,
    /Tiếp nhận/i,
    /Gửi.*phân loại/i,
  ]): Promise<string | null> {
    for (const label of labels) {
      const btn = this.page.getByRole('button', { name: label });
      const n = await btn.count();
      for (let i = 0; i < n; i++) {
        const b = btn.nth(i);
        if (!(await b.isVisible().catch(() => false))) continue;
        if (!(await b.isEnabled().catch(() => false))) continue;
        const text = (await b.innerText()).replace(/\s+/g, ' ').trim();
        await b.click();
        // confirm dialog nếu có
        const confirm = this.page.getByRole('button', { name: /đồng ý|xác nhận|ok|có/i });
        if (await confirm.first().isVisible({ timeout: 2000 }).catch(() => false)) {
          await confirm.first().click();
        }
        await this.page.waitForTimeout(1500);
        return text;
      }
    }
    return null;
  }

  /** Hủy tiếp nhận — selector đã xác nhận run-int07: #modalCancel / #CancelReason */
  async cancelIntake(reason = `${ENV.MARK} huy tiep nhan`): Promise<boolean> {
    let trig = this.page.locator('[data-bs-target="#modalCancel"]').first();
    if (!(await trig.isVisible({ timeout: 2000 }).catch(() => false))) {
      const sheet = this.page.getByRole('button', { name: /Thao tác/i }).first();
      if (await sheet.isVisible().catch(() => false)) {
        await sheet.click();
        await this.page.waitForTimeout(500);
      }
      trig = this.page.locator('[data-bs-target="#modalCancel"]').first();
    }
    if (!(await trig.isVisible({ timeout: 3000 }).catch(() => false))) {
      const byText = this.page.getByRole('button', { name: /Hủy tiếp nhận/i });
      if (!(await byText.first().isVisible().catch(() => false))) return false;
      await byText.first().click();
    } else {
      await trig.click();
    }
    await this.page.locator('#modalCancel.show, #modalCancel').first().waitFor({ state: 'visible', timeout: 8000 });
    const reasonBox = this.page.locator('#CancelReason, #modalCancel textarea').first();
    if (await reasonBox.isVisible().catch(() => false)) await reasonBox.fill(reason);
    await this.page.locator('#modalCancel button[type=submit]').click();
    await this.page.waitForTimeout(2500);
    return true;
  }

  async tryCancel() {
    return this.cancelIntake(`${ENV.MARK} cleanup`);
  }

  async expectCancelledUi() {
    const body = await this.page.locator('body').innerText();
    expect(body).toMatch(/hủy tiếp nhận|CANCELLED/i);
  }
}
