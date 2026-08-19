import { test, expect } from '@playwright/test';
import { ENV, mark } from './env';
import { lookupSel, safeCount } from './selectors';
import {
  createManualPetition,
  loginAdmin,
  lookupByCode,
  requireCreateAllowed,
  requireFixture,
  submitPublicForm,
} from './helpers';

// PUB-05 Cấp mã tra cứu — 3 case (PUB-05.1 … PUB-05.3).

test.describe('PUB-05 Cấp mã tra cứu', () => {
  test('PUB-05.1 @manual @creates [P0 · Positive · Functional] Mã tra cứu cấp ngay, đúng định dạng', async ({ page }) => {
    requireCreateAllowed();
    const content = `${mark('PUB-05-1')} - test cap ma tra cuu`;

    const res = await submitPublicForm(page, { caseId: 'PUB-05.1', content, hoTen: `${ENV.MARK} Nguyen Van N` });

    // VERIFY 1: mã hiển thị NGAY trên màn hình kết quả gửi.
    expect(res.maTraCuu, `không thấy mã tra cứu trên màn hình kết quả. Text: ${res.pageText.slice(0, 400)}`).not.toBeNull();
    // VERIFY 2: đúng định dạng TC-yyyyMMdd-XXXXXXXXXX (10 ký tự hoa/số).
    expect(res.maTraCuu!, 'mã tra cứu sai định dạng').toMatch(ENV.regex.maTraCuuStrict);
    // Phần ngày phải là ngày hôm nay (mã "cấp ngay").
    const today = new Date();
    const ymd = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
    expect(res.maTraCuu!.slice(3, 11), `phần ngày của mã phải là hôm nay (${ymd})`).toBe(ymd);

    // VERIFY 3: tra cứu được NGAY LẬP TỨC và ra đúng hồ sơ vừa gửi.
    const text = await lookupByCode(page, res.maTraCuu!);
    expect(text, 'tra cứu ngay sau khi gửi không ra đúng hồ sơ vừa gửi').toContain(content);
  });

  test('PUB-05.2 @creates [P1 · Positive · Data] Chống trùng mã', async ({ page }) => {
    requireCreateAllowed();
    test.setTimeout(10 * 60_000);

    await loginAdmin(page);

    const codes: string[] = [];
    for (let i = 1; i <= 10; i++) {
      const created = await createManualPetition(page, { contentMark: mark(`PUB-05-2-DUP-${i}`) });
      expect(created.maTraCuu, `hồ sơ thứ ${i} không được cấp mã tra cứu`).not.toBeNull();
      codes.push(created.maTraCuu!);
    }

    // VERIFY 1: 10 mã đôi một khác nhau.
    expect(new Set(codes).size, `10 hồ sơ chỉ sinh ${new Set(codes).size} mã duy nhất: ${codes.join(', ')}`).toBe(10);

    // VERIFY 2: phần ngẫu nhiên (10 ký tự cuối) khác nhau ở cả 10 mã.
    const randomParts = codes.map((c) => c.split('-')[2] ?? '');
    expect(new Set(randomParts).size, `phần ngẫu nhiên bị lặp: ${randomParts.join(', ')}`).toBe(10);

    // VERIFY 3: không tăng tuần tự (nếu tuần tự thì mã đoán được — liên quan SEC-05).
    const numeric = randomParts.map((p) => parseInt(p, 36)).filter((n) => Number.isFinite(n));
    if (numeric.length === 10) {
      const diffs = numeric.slice(1).map((n, i) => n - numeric[i]);
      const allSameStep = diffs.every((d) => d === diffs[0]);
      expect(
        allSameStep,
        `phần ngẫu nhiên tăng tuần tự đều (bước ${diffs[0]}) → mã ĐOÁN ĐƯỢC, xem SEC-05: ${randomParts.join(', ')}`,
      ).toBe(false);
    }

    test.info().annotations.push({ type: 'data', description: `10 mã đã sinh: ${codes.join(', ')}` });
  });

  test('PUB-05.3 [P1 · Positive · Functional] Tra cứu bằng mã hồ sơ và mã tra cứu đều ra đúng hồ sơ', async ({ page }) => {
    const fix = requireFixture('FIX-02');
    test.skip(!fix.maTraCuu || !fix.maHoSo, 'FIX-02 thiếu mã tra cứu hoặc mã hồ sơ');

    // 1) Mã tra cứu TC-… BẮT BUỘC hoạt động.
    const byTc = await lookupByCode(page, fix.maTraCuu!);
    expect(byTc, `tra cứu bằng mã TC- (${fix.maTraCuu}) phải ra đúng hồ sơ`).toContain(fix.contentMark!);

    // 2) Mã hồ sơ KN-… — ghi nhận hành vi, rồi đối chiếu với chính hướng dẫn hiển thị trên trang.
    await page.goto(ENV.routes.lookup, { waitUntil: 'domcontentloaded' });
    const hintText = await page.locator('body').innerText();
    const uiSuggestsMaHoSo = /mã hồ sơ|mã kiến nghị|KN-/i.test(hintText);

    const byKn = await lookupByCode(page, fix.maHoSo!);
    const knWorks = byKn.includes(fix.contentMark!);

    test.info().annotations.push({
      type: 'observed',
      description: `UI gợi ý nhập mã hồ sơ: ${uiSuggestsMaHoSo}; tra bằng KN- ra kết quả: ${knWorks}`,
    });

    // Kỳ vọng: hành vi phải NHẤT QUÁN với hướng dẫn hiển thị trên chính trang /tra-cuu.
    if (uiSuggestsMaHoSo) {
      expect(
        knWorks,
        'trang /tra-cuu gợi ý nhập được mã hồ sơ (KN-…) nhưng tra bằng mã hồ sơ lại im lặng trả "không tìm thấy"',
      ).toBe(true);
    }
  });

  test('PUB-05.3b [P2 · Positive · UI] Ghi nhận: tính năng "phục hồi mã tra cứu" (HS-03) có trên UI hay không', async ({ page }) => {
    // Ghi chú dưới PUB-05.3 của case list: chưa xác định có trên UI → D-07.
    await page.goto(ENV.routes.lookup, { waitUntil: 'domcontentloaded' });
    const body = await page.locator('body').innerText();
    const link = page.getByRole('link', { name: /quên mã|phục hồi mã|lấy lại mã/i });
    const has = /quên mã|phục hồi mã|lấy lại mã/i.test(body) || (await safeCount(link)) > 0;

    test.info().annotations.push({
      type: 'D-07',
      description: `Tính năng "phục hồi mã tra cứu" trên /tra-cuu: ${has ? 'CÓ' : 'KHÔNG THẤY'}`,
    });
    // Case DISCOVERY: chỉ ghi nhận, không phán PASS/FAIL khi đặc tả UI chưa chốt.
    expect(await safeCount(lookupSel.codeInput(page)), 'trang /tra-cuu phải có ô nhập mã').toBeGreaterThan(0);
  });
});
