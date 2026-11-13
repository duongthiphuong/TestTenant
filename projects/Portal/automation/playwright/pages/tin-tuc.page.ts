import { type Page, expect } from '@playwright/test';

/** CRUD tin tức admin — prefix QA-AUTOTEST, cleanup bắt buộc (D-01/D-02). */
export class TinTucPage {
  constructor(readonly page: Page) {}

  listPath = '/Admin/EducationTrainingPortal/TinTuc';
  createPath = '/Admin/EducationTrainingPortal/TinTuc/Create';

  async openList(baseUrl: string) {
    const res = await this.page.goto(baseUrl.replace(/\/+$/, '') + this.listPath, {
      waitUntil: 'domcontentloaded',
      timeout: 30_000,
    });
    return res?.status() ?? 0;
  }

  async openCreate(baseUrl: string) {
    const res = await this.page.goto(baseUrl.replace(/\/+$/, '') + this.createPath, {
      waitUntil: 'domcontentloaded',
      timeout: 30_000,
    });
    return res?.status() ?? 0;
  }

  /**
   * Tạo tin tối thiểu rồi submit. Trả về true nếu title xuất hiện trên list.
   */
  async createMinimal(
    baseUrl: string,
    title: string,
    opts?: { pin?: boolean },
  ): Promise<boolean> {
    const status = await this.openCreate(baseUrl);
    expect(status).toBeLessThan(400);
    await this.page.locator('#title').fill(title);

    const toggle = this.page
      .locator('#etp-tintuc-chuyenmuc-dropdown .etp-chuyenmuc__toggle, .etp-chuyenmuc__toggle')
      .first();
    if (await toggle.isVisible().catch(() => false)) {
      await toggle.click();
      await this.page.waitForTimeout(400);
      await this.page.evaluate(() => {
        const el = document.querySelector(
          '#etp-tintuc-chuyenmuc-dropdown input[type="checkbox"], input[type="checkbox"][id*="ChuyenMucTermIds"]',
        ) as HTMLInputElement | null;
        if (el && !el.checked) {
          el.checked = true;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
      await toggle.click().catch(() => undefined);
    }

    // Trumbowyg: chỉ set textarea ẩn — tránh page.fill() treo trên contenteditable
    await this.page.evaluate(() => {
      const body = document.getElementById(
        'EtpTinTucBodyPart_NoiDung_Html',
      ) as HTMLTextAreaElement | null;
      if (body) body.value = '<p>QA-AUTOTEST nội dung.</p>';
      const summary = document.getElementById(
        'EtpArticleBodyPart_Summary_Html',
      ) as HTMLTextAreaElement | null;
      if (summary) summary.value = '<p>QA-AUTOTEST tóm tắt.</p>';
      document.querySelectorAll('.trumbowyg-editor').forEach((ed) => {
        (ed as HTMLElement).innerHTML = '<p>QA-AUTOTEST nội dung kiểm thử</p>';
      });
    });

    if (opts?.pin) {
      for (const sel of ['#tinNoiBat', '#tinTieuDiem']) {
        const el = this.page.locator(sel).first();
        if (await el.isVisible().catch(() => false)) {
          await el.check({ force: true }).catch(() => undefined);
        }
      }
      // Ngày ghim: datepicker hay treo với fill() — set value qua JS
      await this.page.evaluate(() => {
        const el = document.querySelector('#ngayGhimDisplay') as HTMLInputElement | null;
        if (!el) return;
        const now = new Date();
        const pad = (n: number) => String(n).padStart(2, '0');
        el.value = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }

    // Ghim/XB: ưu tiên Xuất bản; không thì Tạo tin
    const publish = this.page.getByRole('button', { name: /^Xuất bản$/i }).first();
    const createBtn = this.page.getByRole('button', { name: /Tạo tin|Lưu/i }).first();
    if (opts?.pin && (await publish.isVisible().catch(() => false))) {
      await publish.click();
    } else {
      await createBtn.click();
    }
    await this.page
      .waitForURL((u) => /TinTuc/i.test(u.href) && !/\/Create/i.test(u.href), {
        timeout: 25_000,
      })
      .catch(() => undefined);
    await this.page.waitForTimeout(1_500);
    if (/\/Create/i.test(this.page.url())) {
      return false;
    }
    await this.openList(baseUrl);
    await this.searchTitle(title);
    const body = await this.page.locator('body').innerText();
    return body.includes(title);
  }

  async searchTitle(keyword: string) {
    const filter = this.page.locator('#filterTen');
    await expect(filter).toBeVisible({ timeout: 15_000 });
    await filter.fill(keyword);
    await this.page.getByRole('button', { name: /^Tìm kiếm$/i }).click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async deleteByTitle(title: string): Promise<boolean> {
    try {
      await this.searchTitle(title);
      const row = this.page.locator('table tbody tr').filter({ hasText: title }).first();
      if (!(await row.count())) return true;

      // Menu thao tác (⋯) rồi Xóa — không có link Delete trực tiếp trên hàng
      const more = row.locator('button.dropdown-toggle, a.dropdown-toggle, button[aria-haspopup]').last();
      if (await more.isVisible().catch(() => false)) {
        await more.click();
        await this.page.waitForTimeout(400);
      }
      const del = this.page
        .locator('.dropdown-menu.show a, .dropdown-menu.show button, .dropdown-menu a, .modal a')
        .filter({ hasText: /^Xóa|Delete|Thu hồi/i })
        .first()
        .or(row.locator('a[href*="Delete"], a[data-url*="Delete"]').first());
      if (!(await del.count()) || !(await del.isVisible().catch(() => false))) {
        // Thử data-url trên mọi nút trong row
        const anyDel = row.locator('[data-url*="Delete"], a[href*="Delete"]').first();
        if (!(await anyDel.count())) return false;
        await anyDel.click({ force: true });
      } else {
        await del.click();
      }
      await this.page.waitForTimeout(600);
      const confirm = this.page
        .locator(
          '.modal.show button.btn-danger, .modal.show button:has-text("Xác nhận"), .modal.show button:has-text("Xóa"), button:has-text("OK")',
        )
        .first();
      if (await confirm.isVisible({ timeout: 5_000 }).catch(() => false)) {
        await confirm.click();
      }
      await this.page.waitForTimeout(2_000);
      await this.searchTitle(title);
      return (await this.page.locator('table tbody tr').filter({ hasText: title }).count()) === 0;
    } catch {
      return false;
    }
  }

  /** Quét dọn mọi tin prefix trên list (tối đa N). */
  async sweepPrefix(baseUrl: string, prefix: string, max = 20): Promise<number> {
    await this.openList(baseUrl);
    await this.searchTitle(prefix);
    let cleaned = 0;
    for (let i = 0; i < max; i++) {
      const row = this.page.locator('table tbody tr').filter({ hasText: prefix }).first();
      if (!(await row.count())) break;
      const text = (await row.innerText()).split('\n')[0]?.trim() || prefix;
      const ok = await this.deleteByTitle(text.includes(prefix) ? text.slice(0, 80) : prefix);
      if (!ok) {
        // fallback: search prefix again và xóa hàng đầu bằng data-url
        await this.searchTitle(prefix);
        const r2 = this.page.locator('table tbody tr').filter({ hasText: prefix }).first();
        const del = r2.locator('[data-url*="Delete"], a[href*="Delete"]').first();
        if (!(await del.count())) break;
        await del.click({ force: true });
        const confirm = this.page.locator('.modal.show button.btn-danger').first();
        if (await confirm.isVisible().catch(() => false)) await confirm.click();
        await this.page.waitForTimeout(1500);
      }
      cleaned++;
      await this.openList(baseUrl);
      await this.searchTitle(prefix);
    }
    return cleaned;
  }
}
