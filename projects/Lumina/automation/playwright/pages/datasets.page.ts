import { type Locator, type Page, expect } from '@playwright/test';

/**
 * Danh sách / chi tiết bộ dữ liệu — route hiện tại trên lumina.qctechnology.vn: /thu-muc
 * (không còn /portal/thu-muc — 404). Locator từ DOM thật 2026-11-03: #ds-name, #ds-desc.
 */
export class DatasetsPage {
  readonly page: Page;
  readonly createButton: Locator;
  readonly nameInput: Locator;
  readonly descInput: Locator;
  readonly saveCreate: Locator;
  readonly cancel: Locator;
  readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.createButton = page.getByRole('button', { name: 'Tạo bộ dữ liệu' });
    this.nameInput = page.locator('#ds-name').or(page.getByPlaceholder('Ví dụ: Tài liệu nhân sự'));
    this.descInput = page
      .locator('#ds-desc')
      .or(page.getByPlaceholder('Mô tả ngắn gọn về bộ dữ liệu này...'));
    this.saveCreate = page.getByRole('button', { name: 'Tạo', exact: true });
    this.cancel = page.getByRole('button', { name: 'Hủy', exact: true });
    this.searchInput = page.getByPlaceholder('Tìm kiếm bộ dữ liệu');
  }

  async gotoList() {
    await this.page.goto('/thu-muc', { waitUntil: 'domcontentloaded', timeout: 60_000 });
    await expect(this.createButton).toBeVisible({ timeout: 30_000 });
  }

  async expectListShell() {
    await expect(this.page).toHaveURL(/thu-muc/i);
    await expect(this.createButton).toBeVisible();
  }

  /** UI/API hay gắn tiền tố «[Dữ liệu] » trước tên người dùng nhập. */
  static nameMatchers(name: string): RegExp {
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(\\[Dữ liệu\\]\\s*)?${esc}`, 'i');
  }

  cardByName(name: string): Locator {
    return this.page.locator('div.cursor-pointer').filter({ hasText: DatasetsPage.nameMatchers(name) }).first();
  }

  cardMenuButton(name: string): Locator {
    return this.cardByName(name).locator('button').first();
  }

  async openCreateDialog() {
    for (let attempt = 1; attempt <= 3; attempt++) {
      await this.createButton.first().click({ force: attempt > 1 });
      const visible = await this.page
        .getByRole('dialog')
        .waitFor({ state: 'visible', timeout: 8_000 })
        .then(() => true)
        .catch(() => false);
      if (visible) {
        await expect(this.nameInput).toBeVisible({ timeout: 10_000 });
        return;
      }
      await this.page.waitForTimeout(500);
      await this.gotoList();
    }
    await expect(this.page.getByRole('dialog')).toBeVisible({ timeout: 5_000 });
  }

  async createViaUi(name: string, description?: string) {
    await this.openCreateDialog();
    await this.nameInput.fill(name);
    if (description) await this.descInput.fill(description);
    await Promise.all([
      this.page.waitForURL(/\/thu-muc\/[a-f0-9-]+/i, { timeout: 25_000 }),
      this.saveCreate.click(),
    ]);
    // Sau tạo: app điều hướng chi tiết /thu-muc/{id} — tiêu đề chứa tên (có thể kèm [Dữ liệu]).
    await expect(this.page.getByText(DatasetsPage.nameMatchers(name)).first()).toBeVisible({
      timeout: 15_000,
    });
  }

  /**
   * Thử tạo với tên có thể invalid — không expect điều hướng thành công.
   * Trả về { navigated, dialogOpen, feedback }.
   */
  async tryCreate(name: string): Promise<{ navigated: boolean; dialogOpen: boolean; feedback: string }> {
    await this.openCreateDialog();
    await this.nameInput.fill(name);
    await this.saveCreate.click();
    await this.page.waitForTimeout(1200);
    const navigated = /\/thu-muc\/[a-f0-9-]+/i.test(this.page.url());
    const dialogOpen = await this.page.getByRole('dialog').isVisible().catch(() => false);
    const feedback = await this.page.evaluate(() =>
      [...document.querySelectorAll('[role="alert"], .toast, .ant-message, .ant-notification, .ant-form-item-explain-error')]
        .map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .join(' | '),
    );
    return { navigated, dialogOpen, feedback };
  }

  async openByName(name: string) {
    if (/\/thu-muc\/[a-f0-9]/i.test(this.page.url())) {
      const onDetail = await this.page.getByText(DatasetsPage.nameMatchers(name)).count();
      if (onDetail > 0) return;
    }
    await this.gotoList();
    await this.cardByName(name).click();
    await this.page.waitForURL(/\/thu-muc\/[a-f0-9]/i, { timeout: 15_000 });
  }

  async uploadFile(filePath: string) {
    const input = this.page.locator('input[type="file"]').first();
    if (await input.count()) {
      await input.setInputFiles(filePath);
      return;
    }
    const chooserPromise = this.page.waitForEvent('filechooser', { timeout: 15_000 });
    const drop = this.page
      .getByRole('heading', { name: /Chưa có tài liệu/i })
      .or(this.page.getByText(/Kéo thả tài liệu|Tải lên/i))
      .first();
    await drop.click();
    const chooser = await chooserPromise;
    await chooser.setFiles(filePath);
  }

  /** Chờ trạng thái tài liệu xuất hiện — không assert ngưỡng thời gian OCR. */
  async waitDocStatusHint(timeoutMs = 60_000): Promise<string> {
    const status = this.page.getByText(/Sẵn sàng|Đang phân tích|Đang xử lý|Lỗi|DONE|FAIL|PENDING/i).first();
    await expect(status).toBeVisible({ timeout: timeoutMs });
    return ((await status.textContent()) || '').trim();
  }

  async deleteViaUi(name: string, accept = true) {
    this.page.once('dialog', (d) => (accept ? d.accept() : d.dismiss()));
    await this.cardMenuButton(name).click();
    await this.page.getByRole('menuitem', { name: 'Xóa' }).click();
    await this.page.waitForTimeout(800);
  }
}
