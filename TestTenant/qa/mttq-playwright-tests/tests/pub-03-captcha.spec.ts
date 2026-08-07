import { test, expect } from '@playwright/test';
import { ENV, mark } from './env';
import { formSel, safeCount } from './selectors';
import {
  adminTotalPetitions,
  fillPublicForm,
  gotoPublicForm,
  loginAdmin,
  rawSubmit,
  readFormPayload,
  requireCreateAllowed,
  solveCaptcha,
} from './helpers';

// PUB-03 CAPTCHA backend — 4 case (PUB-03.1 … PUB-03.4).
// PUB-03.2 và PUB-03.4 chạy được KHÔNG cần giải CAPTCHA (chúng test nhánh CAPTCHA sai/thiếu).

/** Chữ ký của CAPTCHA hiện tại: ưu tiên bytes ảnh, lùi về src nếu không chụp được. */
async function captchaSignature(page: import('@playwright/test').Page): Promise<string> {
  const img = formSel.captchaImage(page);
  if ((await safeCount(img)) > 0) {
    const buf = await img.screenshot().catch(() => null);
    if (buf) return `sha:${buf.length}:${buf.toString('base64').slice(0, 120)}`;
    const src = await img.getAttribute('src').catch(() => null);
    if (src) return `src:${src}`;
  }
  // Nhiều hệ dùng <img src="/Captcha?t=..."> — bắt mọi img có "captcha" trong src.
  const anySrc = await page
    .locator('img[src*="aptcha" i]')
    .first()
    .getAttribute('src')
    .catch(() => null);
  return anySrc ? `src:${anySrc}` : '';
}

test.describe('PUB-03 CAPTCHA backend', () => {
  test('PUB-03.1 [P1 · Positive · Functional] CAPTCHA đổi mã khi bấm "Đổi mã"', async ({ page }) => {
    await gotoPublicForm(page);

    const reload = formSel.captchaReload(page);
    test.skip((await safeCount(reload)) === 0, 'Không thấy nút/link "Đổi mã" trên form — cần dò UI (D-xx)');

    const seen: string[] = [];
    const first = await captchaSignature(page);
    expect(first, 'không đọc được ảnh CAPTCHA — cần dò selector ảnh (D-xx)').not.toBe('');
    seen.push(first);

    for (let i = 0; i < 3; i++) {
      await reload.click();
      await page.waitForTimeout(1200);
      const sig = await captchaSignature(page);
      expect(sig, `lần bấm "Đổi mã" thứ ${i + 1} không đọc được ảnh CAPTCHA`).not.toBe('');
      expect(seen, `lần bấm "Đổi mã" thứ ${i + 1} trả lại ảnh/mã ĐÃ xuất hiện trước đó`).not.toContain(sig);
      seen.push(sig);
    }
    expect(new Set(seen).size, '4 lần tải phải cho 4 mã khác nhau').toBe(4);
  });

  test('PUB-03.2 [P0 · Negative · Security] Nhập sai CAPTCHA → chặn, không tạo hồ sơ', async ({ page }) => {
    const content = `${mark('PUB-03-2')} - test captcha sai`;

    // Đọc tổng số hồ sơ TRƯỚC (yêu cầu VERIFY bước 5 của case).
    await loginAdmin(page);
    const before = await adminTotalPetitions(page);

    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-03.2', content, hoTen: `${ENV.MARK} Nguyen Van I` });
    await formSel.captchaInput(page).fill('ZZZZZZ'); // sai cố ý
    await formSel.submit(page).click();
    await page.waitForTimeout(2500);

    const body = await page.locator('body').innerText();
    expect(body, 'phải báo lỗi mã xác minh sai').toMatch(/mã xác minh|captcha|xác minh không đúng|sai mã/i);
    expect(body.match(ENV.regex.maTraCuuLoose), 'CAPTCHA sai mà VẪN cấp mã tra cứu → không kiểm CAPTCHA').toBeNull();

    await loginAdmin(page);
    const after = await adminTotalPetitions(page);
    if (before !== null && after !== null) {
      expect(after, 'CAPTCHA sai mà tổng số hồ sơ vẫn tăng → hồ sơ được tạo dù chặn ở UI').toBe(before);
    } else {
      test.info().annotations.push({
        type: 'note',
        description: 'Không đọc được tổng số hồ sơ ở /admin/Home — VERIFY bước 5 chưa kiểm được bằng số.',
      });
    }
  });

  test('PUB-03.3 @manual @creates [P1 · Negative · Security] CAPTCHA dùng một lần', async ({ page }) => {
    requireCreateAllowed();
    const content = `${mark('PUB-03-3')} - test captcha dung mot lan`;

    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-03.3', content, hoTen: `${ENV.MARK} Nguyen Van K` });

    const code = await solveCaptcha(page, 'PUB-03.3');
    await formSel.captchaInput(page).fill(code);
    await formSel.submit(page).click();
    await page.waitForTimeout(2500);

    const firstBody = await page.locator('body').innerText();
    const firstCode = firstBody.match(ENV.regex.maTraCuuLoose)?.[0] ?? null;
    expect(firstCode, `lần gửi đầu phải thành công để có "mã CAPTCHA đã dùng". Text: ${firstBody.slice(0, 300)}`).not.toBeNull();

    // Back trình duyệt (KHÔNG reload) rồi gửi lại với y hệt mã CAPTCHA đã dùng.
    await page.goBack({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    await formSel.captchaInput(page).fill(code).catch(() => {});
    await formSel.submit(page).click().catch(() => {});
    await page.waitForTimeout(2500);

    const secondBody = await page.locator('body').innerText();
    const secondCode = secondBody.match(ENV.regex.maTraCuuLoose)?.[0] ?? null;

    expect(
      secondCode === null || secondCode === firstCode,
      `mã CAPTCHA "${code}" dùng lại được lần 2 và tạo hồ sơ mới (${secondCode}) — trái mô tả "dùng một lần" trong HS-03`,
    ).toBe(true);
  });

  test('PUB-03.4 @devtools [P0 · Negative · Security] Bỏ hẳn tham số CAPTCHA khỏi request', async ({ page }) => {
    await gotoPublicForm(page);
    await fillPublicForm(page, {
      caseId: 'PUB-03.4',
      content: `${mark('PUB-03-4')} - test bo tham so captcha`,
      hoTen: `${ENV.MARK} Nguyen Van L`,
    });
    const payload = await readFormPayload(page);

    const captchaKey = Object.keys(payload.fields).find((k) => /captcha|xacminh|xac_minh|verif/i.test(k));
    expect(
      captchaKey,
      `không tìm được tham số CAPTCHA trong payload form. Các field: ${Object.keys(payload.fields).join(', ')}`,
    ).toBeTruthy();

    await loginAdmin(page);
    const before = await adminTotalPetitions(page);
    await gotoPublicForm(page);

    // 3 biến thể theo case: bỏ hẳn tham số / gửi rỗng / gửi mã của phiên khác.
    const variants: { name: string; override: Record<string, string | null> }[] = [
      { name: 'bỏ hẳn tham số', override: { [captchaKey!]: null } },
      { name: 'gửi mã rỗng', override: { [captchaKey!]: '' } },
      { name: 'gửi mã của phiên khác', override: { [captchaKey!]: 'ABC123' } },
    ];

    for (const v of variants) {
      const res = await rawSubmit(page, payload, { override: v.override });
      const gotCode = ENV.regex.maTraCuuLoose.test(res.body);
      expect(
        res.status >= 400 || !gotCode,
        `Biến thể "${v.name}": server trả HTTP ${res.status} và cấp mã tra cứu → CAPTCHA KHÔNG được kiểm ở backend. ` +
          'Đây là LỖ HỔNG CHẶN SPAM Ở CỔNG CÔNG KHAI, mức nghiêm trọng.',
      ).toBe(true);
    }

    await loginAdmin(page);
    const after = await adminTotalPetitions(page);
    if (before !== null && after !== null) {
      expect(after, 'không hồ sơ nào được tạo qua 3 biến thể bỏ qua CAPTCHA').toBe(before);
    }
  });
});
