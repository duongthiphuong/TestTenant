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
      .locator('#cvContent')
      .or(this.page.getByLabel(/Nội dung phản ánh|Nội dung/i))
      .or(this.page.locator('textarea').first())
      .first();
    await expect(noiDung).toBeVisible({ timeout: 30_000 });
  }

  async hasCaptcha(): Promise<boolean> {
    const img = this.page.locator('#cvCaptchaImg');
    const input = this.page.locator('input#cvCaptcha');
    return (await img.count()) > 0 || (await input.count()) > 0;
  }

  /**
   * CAPTCHA UAT là SVG base64 trong #cvCaptchaImg — chữ nằm trong XML (cùng cách
   * `testcases/dashboard-cong-khai/run-gui-dang-nhap.mjs` → docMa()).
   */
  async readCaptchaCode(): Promise<string> {
    const src = await this.page.locator('#cvCaptchaImg').getAttribute('src');
    if (!src?.includes('base64,')) return '';
    const xml = Buffer.from(src.split('base64,')[1] || '', 'base64').toString('utf8');
    const hit = [...xml.matchAll(/>([^<]+)</g)]
      .map((m) => m[1].trim())
      .find((t) => /^[A-Za-z0-9]{4,8}$/.test(t));
    return hit || '';
  }

  async fillCaptchaIfPresent(): Promise<string | undefined> {
    if (!(await this.hasCaptcha())) return undefined;
    const ma = await this.readCaptchaCode();
    if (!ma) {
      throw new Error('Form có CAPTCHA nhưng không đọc được chữ từ #cvCaptchaImg (SVG base64)');
    }
    // Không dùng getByLabel: aria-label nút «Đổi mã xác minh» cũng khớp và .or() hay chọn nhầm button.
    const input = this.page.locator('input#cvCaptcha');
    await expect(input).toBeVisible({ timeout: 10_000 });
    await input.fill(ma);
    return ma;
  }

  /**
   * Gửi form công khai (đã login citizen). Tự đọc + điền mã xác minh cạnh ô nhập.
   * Trả về mã TC hoặc KN hiện trên modal thành công.
   */
  async submitQaAutotest(markSuffix: string): Promise<{
    maTraCuu?: string;
    maHoSo?: string;
    pageText: string;
  }> {
    const stamp = Date.now().toString(36).toUpperCase();
    const contentMark = `${ENV.MARK}-${markSuffix}-${stamp}`;

    const noiDung = this.page
      .locator('#cvContent')
      .or(this.page.getByLabel(/Nội dung phản ánh|Nội dung/i))
      .or(this.page.locator('textarea').first())
      .first();
    await noiDung.fill(`${contentMark} — gửi công khai W1, không phải kiến nghị thật.`);

    const diaChi = this.page.locator('#cvAddress').or(this.page.getByLabel(/Địa chỉ/i)).first();
    if (await diaChi.isVisible().catch(() => false)) {
      const cur = await diaChi.inputValue().catch(() => '');
      if (!cur?.trim()) await diaChi.fill(`${ENV.MARK} địa chỉ ${stamp}`);
    }

    // Đối tượng (TomSelect) nếu bắt buộc
    const audCtrl = this.page.locator('#cvAudiences-ts-control');
    if (await audCtrl.isVisible().catch(() => false)) {
      const chips = await this.page.locator('.ts-control .item').count();
      if (chips === 0) {
        await audCtrl.click();
        const opt = this.page.locator('.ts-dropdown .option').first();
        if (await opt.isVisible({ timeout: 3000 }).catch(() => false)) await opt.click();
      }
    }

    for (const label of [/Cấp giải quyết/i, /Lĩnh vực/i]) {
      const sel = this.page.getByLabel(label).first();
      if ((await sel.count()) && (await sel.evaluate((el) => el.tagName === 'SELECT').catch(() => false))) {
        const opts = await sel.locator('option').allTextContents();
        const hit = opts.findIndex((t, i) => i > 0 && t.trim());
        if (hit >= 0) await sel.selectOption({ index: hit });
      }
    }

    await this.fillCaptchaIfPresent();

    const submit = this.page
      .locator('#cvSubmitBtn')
      .or(this.page.getByRole('button', { name: /Gửi phản ánh|Gửi kiến nghị|Gửi/i }))
      .first();
    await submit.click();

    await this.page
      .waitForFunction(() => {
        const ok = document.getElementById('cvSubmitSuccessModal');
        const err = document.getElementById('cvSubmitError');
        const loi = err && (err as HTMLElement).offsetParent !== null && err.innerText.trim();
        return (ok && ok.hidden === false) || !!loi;
      }, { timeout: 20_000 })
      .catch(() => {});

    const hop = await this.page.evaluate(() => {
      const ok = document.getElementById('cvSubmitSuccessModal');
      const err = document.getElementById('cvSubmitError');
      const codeEl = document.getElementById('cvPetitionCode');
      return {
        thanhCong: !!(ok && ok.hidden === false),
        ma: (codeEl?.textContent || '').trim(),
        loi: err ? err.innerText.replace(/\s+/g, ' ').trim().slice(0, 200) : '',
      };
    });

    const pageText = await this.page.locator('body').innerText();
    const fromModal = hop.ma;
    const maTraCuu =
      fromModal.match(ENV.regex.maTraCuu)?.[0] || pageText.match(ENV.regex.maTraCuu)?.[0];
    const maHoSo = fromModal.match(ENV.regex.maHoSo)?.[0] || pageText.match(ENV.regex.maHoSo)?.[0];

    if (!hop.thanhCong && !maTraCuu && !maHoSo) {
      throw new Error(`Gửi thất bại. loi=${hop.loi || '(không có)'} text=${pageText.slice(0, 240)}`);
    }

    queueCleanup({
      maHoSo: maHoSo || maTraCuu,
      contentMark,
      createdBy: 'PublicSubmitPage',
      petitionId: undefined,
    });

    return { maTraCuu: maTraCuu || maHoSo, maHoSo, pageText };
  }
}
