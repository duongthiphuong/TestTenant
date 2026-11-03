import { type Page, expect } from '@playwright/test';
import { ENV } from '../fixtures/env';

/** WorkflowConfig — W3 chỉ đọc, không Lưu/Xuất bản. */
export class WorkflowConfigPage {
  constructor(readonly page: Page) {}

  async gotoList() {
    await this.page.goto(ENV.routes.workflowConfig, { waitUntil: 'domcontentloaded' });
    await expect(this.page).not.toHaveURL(/\/Account\/Login|AccessDenied/i);
  }

  async expectProcessCodesVisible() {
    const body = await this.page.locator('body').innerText();
    expect(body, 'phải thấy QT_TINH hoặc QT_XA').toMatch(/QT_TINH|QT_XA/);
  }

  async openEdit(code = 'QT_TINH') {
    await this.page.goto(ENV.routes.workflowEdit(code), { waitUntil: 'domcontentloaded' });
    await expect(this.page).not.toHaveURL(/\/Account\/Login|AccessDenied/i);
  }

  /** Đếm bước — ứng viên bảng/list bước trên màn Edit. */
  async countSteps(): Promise<number> {
    return this.page.evaluate(() => {
      const rows = document.querySelectorAll(
        'table tbody tr, .cv-workflow-step, [class*="step-row"], [data-step], .list-group-item',
      );
      if (rows.length > 0) return rows.length;
      const text = document.body.innerText;
      const named = text.match(/Bước\s*\d+|Step\s*\d+/gi);
      return named?.length ?? 0;
    });
  }
}
