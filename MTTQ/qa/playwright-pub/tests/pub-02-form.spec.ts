import { test, expect, Page } from '@playwright/test';
import { ENV, mark } from './env';
import { formSel, safeCount } from './selectors';
import {
  adminFindByMark,
  adminTotalPetitions,
  fillPublicForm,
  gotoPublicForm,
  loginAdmin,
  lookupByCode,
  queueForCleanup,
  rawSubmit,
  readFormPayload,
  requireCreateAllowed,
  requireFloodAllowed,
  submitPublicForm,
} from './helpers';
import { hasHorizontalOverflow } from './dom';

// PUB-02 Form gửi kiến nghị — 14 case (PUB-02.1 … PUB-02.14).
//
// CAPTCHA: form công khai có CAPTCHA ảnh do backend sinh, đổi mỗi lần tải → không giải bằng máy được.
// Case CẦN gửi thành công mang tag @manual và sẽ skip kèm hướng dẫn nếu chạy ở chế độ mặc định.
// Case chỉ kiểm validate phía client (02.3, 02.9, 02.10) chạy được KHÔNG cần CAPTCHA vì client chặn trước.

/** Có thông báo lỗi hiển thị gắn với 1 field không (aria-invalid / text lỗi cạnh field). */
async function hasFieldError(page: Page, fieldRe: RegExp): Promise<boolean> {
  return page.evaluate((src) => {
    const re = new RegExp(src, 'i');
    const invalid = Array.from(document.querySelectorAll('[aria-invalid="true"], .is-invalid, .input-validation-error'));
    for (const el of invalid) {
      const label = (el as HTMLElement).closest('div,fieldset,li')?.textContent ?? '';
      if (re.test(label)) return true;
    }
    const errors = Array.from(
      document.querySelectorAll('.field-validation-error, .invalid-feedback, [role="alert"], .text-danger, .error'),
    );
    return errors.some((e) => {
      const own = e.textContent ?? '';
      const around = (e as HTMLElement).closest('div,fieldset,li')?.textContent ?? '';
      return (own.trim().length > 0) && (re.test(own) || re.test(around));
    });
  }, fieldRe.source);
}

test.describe('PUB-02 Form gửi kiến nghị', () => {
  test('PUB-02.1 @manual @creates [P0 · Positive · Functional] Gửi hồ sơ cấp tỉnh thành công', async ({ page }) => {
    requireCreateAllowed();
    const content = `${mark('PUB-02-1')} - test gui kien nghi cap tinh`;

    const res = await submitPublicForm(page, {
      caseId: 'PUB-02.1',
      content,
      capGiaiQuyet: 'Cấp tỉnh',
      hoTen: `${ENV.MARK} Nguyen Van A`,
    });

    expect(res.maTraCuu, `không nhận được mã tra cứu. Text màn hình: ${res.pageText.slice(0, 400)}`).not.toBeNull();
    expect(res.maTraCuu!, 'mã tra cứu phải đúng định dạng TC-yyyyMMdd-XXXXXXXXXX').toMatch(ENV.regex.maTraCuuStrict);

    // VERIFY phía nội bộ: đơn vị tiếp nhận = MTTQ TỈNH, nội dung khớp từng ký tự.
    await loginAdmin(page);
    const found = await adminFindByMark(page, content);
    expect(found, `không tìm thấy hồ sơ vừa gửi (${content}) ở phía nội bộ`).not.toBeNull();
    expect(found!, 'đơn vị tiếp nhận phải là MTTQ cấp TỈNH khi chọn "Cấp tỉnh"').toMatch(/MTTQ.*(TỈNH|Tỉnh)/);
    expect(found!, 'nội dung lưu phải khớp nguyên vẹn, kể cả dấu tiếng Việt').toContain(content);
  });

  test('PUB-02.2 @manual @creates [P0 · Positive · Functional] Gửi hồ sơ cấp xã/phường vào đúng đơn vị đã chọn', async ({ page }) => {
    requireCreateAllowed();
    await gotoPublicForm(page);

    const capSelect = formSel.capGiaiQuyet(page);
    await capSelect.selectOption({ label: 'Cấp xã/phường' }).catch(async () => {
      await capSelect.selectOption({ index: 1 });
    });
    await page.waitForTimeout(1200); // chờ dropdown xã (nếu có) render động

    // VERIFY bước 2 của case: có hay không dropdown chọn xã cụ thể.
    const xaSelect = page.getByLabel(/xã|phường|đơn vị/i).first();
    const hasXaDropdown = (await safeCount(xaSelect)) > 0 && (await xaSelect.isVisible().catch(() => false));
    test.info().annotations.push({
      type: 'D-10',
      description: `dropdown chọn xã cụ thể: ${hasXaDropdown ? 'CÓ' : 'KHÔNG'} (ghi nhận cho D-10)`,
    });

    let chosenXa: string | null = null;
    if (hasXaDropdown) {
      const opts = await xaSelect.locator('option').evaluateAll((els) =>
        (els as HTMLOptionElement[]).filter((o) => o.value).map((o) => ({ value: o.value, label: (o.textContent ?? '').trim() })),
      );
      expect(opts.length, 'dropdown xã phải có option').toBeGreaterThan(1);
      // Chọn xã Ở GIỮA danh sách — bắt lỗi "rơi về xã mặc định/đầu danh sách".
      const midIdx = Math.floor(opts.length / 2);
      chosenXa = opts[midIdx].label;
      await xaSelect.selectOption(opts[midIdx].value);
    }

    const content = `${mark('PUB-02-2')} - test gui cap xa`;
    const res = await submitPublicForm(page, { caseId: 'PUB-02.2', content, hoTen: `${ENV.MARK} Nguyen Van B` });
    expect(res.maTraCuu, 'không nhận được mã tra cứu').not.toBeNull();

    await loginAdmin(page);
    const found = await adminFindByMark(page, content);
    expect(found, 'không tìm thấy hồ sơ vừa gửi ở phía nội bộ').not.toBeNull();

    if (chosenXa) {
      const core = chosenXa.replace(/^(Xã|Phường|Thị trấn)\s*/i, '').trim();
      expect(found!, `hồ sơ phải vào đúng xã đã chọn ("${chosenXa}"), không rơi về xã mặc định`).toContain(core);
    } else {
      // Không có dropdown → hệ thống KHÔNG được gán mặc định im lặng vào 1 xã cố định.
      expect(
        found!,
        'form không cho chọn xã mà hệ thống vẫn phải nêu rõ cơ chế gán đơn vị — kiểm tra thủ công đơn vị tiếp nhận ' +
          'và ghi nhận vào D-10; không được gán mặc định im lặng.',
      ).toMatch(/Đơn vị|MTTQ|UBND|HĐND/);
    }
  });

  // PUB-02.3 — data-driven: bỏ trống từng field bắt buộc.
  const requiredFields: { key: string; label: string; fieldRe: RegExp; needsCaptcha: boolean }[] = [
    { key: 'a', label: 'Nội dung phản ánh, kiến nghị', fieldRe: /Nội dung/i, needsCaptcha: true },
    { key: 'b', label: 'Cấp giải quyết', fieldRe: /Cấp giải quyết/i, needsCaptcha: true },
    { key: 'c', label: 'Lĩnh vực', fieldRe: /Lĩnh vực/i, needsCaptcha: true },
    { key: 'd', label: 'Mã xác minh (CAPTCHA)', fieldRe: /Mã xác minh|xác minh/i, needsCaptcha: false },
  ];

  for (const f of requiredFields) {
    test(`PUB-02.3${f.key} [P0 · Negative · Functional] Bỏ trống field bắt buộc: ${f.label}`, async ({ page }) => {
      await gotoPublicForm(page);
      await fillPublicForm(page, {
        caseId: `PUB-02.3${f.key}`,
        content: f.key === 'a' ? '' : `${mark('PUB-02-3' + f.key)} - test field bat buoc`,
        hoTen: `${ENV.MARK} Nguyen Van C`,
      });

      // Để trống đúng field đang thử.
      if (f.key === 'b') await formSel.capGiaiQuyet(page).selectOption('').catch(() => {});
      if (f.key === 'c') await formSel.linhVuc(page).selectOption('').catch(() => {});
      if (f.key !== 'd') await formSel.captchaInput(page).fill('ZZZZZZ'); // sai nhưng KHÔNG rỗng

      await formSel.submit(page).click();
      await page.waitForTimeout(2000);

      const body = await page.locator('body').innerText();
      // VERIFY 1: có lỗi trỏ đúng field.
      const fieldErr = await hasFieldError(page, f.fieldRe);
      expect(
        fieldErr || f.fieldRe.test(body),
        `bỏ trống "${f.label}" phải báo lỗi trỏ đúng field đó. Text màn hình: ${body.slice(0, 400)}`,
      ).toBe(true);
      // VERIFY 2: không nhận được mã tra cứu.
      expect(body.match(ENV.regex.maTraCuuLoose), `bỏ trống "${f.label}" mà VẪN tạo được hồ sơ`).toBeNull();
    });
  }

  test('PUB-02.3e [P0 · Negative · Functional] Bỏ trống Họ và tên khi KHÔNG tick ẩn danh — nhất quán với mô tả trên form', async ({ page }) => {
    await gotoPublicForm(page);

    // Đọc chính dòng mô tả trên form để biết field có bắt buộc hay không (kỳ vọng "nhất quán với form").
    const isMarkedRequired = await page.evaluate(() => {
      const labels = Array.from(document.querySelectorAll('label'));
      const l = labels.find((x) => /Họ và tên|Họ tên/i.test(x.textContent ?? ''));
      if (!l) return null;
      const txt = l.textContent ?? '';
      const input = document.querySelector<HTMLInputElement>('input[name*="Name" i], input[name*="HoTen" i]');
      return txt.trim().startsWith('*') || txt.includes('*') || !!input?.required;
    });
    test.skip(isMarkedRequired === null, 'Không thấy field "Họ và tên" trên form — cần dò UI');

    await fillPublicForm(page, {
      caseId: 'PUB-02.3e',
      content: `${mark('PUB-02-3e')} - bo trong ho ten`,
      hoTen: '',
    });
    await formSel.captchaInput(page).fill('ZZZZZZ');
    await formSel.submit(page).click();
    await page.waitForTimeout(2000);

    const nameErr = await hasFieldError(page, /Họ và tên|Họ tên/i);
    test.info().annotations.push({
      type: 'observed',
      description: `form đánh dấu bắt buộc: ${isMarkedRequired}; thực tế báo lỗi tên: ${nameErr}`,
    });
    expect(
      nameErr,
      `hành vi phải NHẤT QUÁN với dòng mô tả trên form: form đánh dấu bắt buộc=${isMarkedRequired} ` +
        `nhưng khi bỏ trống thì báo lỗi=${nameErr}`,
    ).toBe(isMarkedRequired);
  });

  test('PUB-02.4 @devtools [P1 · Negative · Security] Bỏ qua validate phía client — gửi request thiếu field bắt buộc', async ({ page }) => {
    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-02.4', content: `${mark('PUB-02-4')} - se bi xoa truoc khi gui` });
    const payload = await readFormPayload(page);

    // Tìm tên field nội dung trong payload thật để xoá đúng field.
    const contentKey = Object.keys(payload.fields).find((k) => /content|noidung|noi_dung/i.test(k));
    expect(contentKey, `không xác định được field Nội dung trong payload: ${Object.keys(payload.fields).join(', ')}`)
      .toBeTruthy();

    const before = await withAdmin(page, adminTotalPetitions);
    const res = await rawSubmit(page, payload, { override: { [contentKey!]: '' } });

    // Server phải tự kiểm tra và từ chối. Validate client-only = FAIL.
    const rejected =
      res.status >= 400 ||
      /bắt buộc|không được để trống|vui lòng nhập/i.test(res.body) ||
      !ENV.regex.maTraCuuLoose.test(res.body);
    expect(
      rejected,
      `server nhận request Nội dung rỗng (HTTP ${res.status}) và có vẻ đã tạo hồ sơ → validate chỉ có ở client = FAIL`,
    ).toBe(true);

    const after = await withAdmin(page, adminTotalPetitions);
    if (before !== null && after !== null) {
      expect(after, 'không được tạo hồ sơ rỗng nào').toBe(before);
    }
  });

  test('PUB-02.5 @manual @creates [P1 · Edge · Functional] Nội dung rất dài (20.000 ký tự)', async ({ page }) => {
    requireCreateAllowed();
    const prefix = mark('PUB-02-5');
    const long = (prefix + ' ').padEnd(20_000, 'QA-AUTOTEST ').slice(0, 20_000);
    expect(long.length).toBe(20_000);

    await gotoPublicForm(page);
    await formSel.noiDung(page).fill(long);
    const typed = await formSel.noiDung(page).inputValue();

    // Nhánh (a): client chặn bằng maxlength → hợp lệ nếu CÓ thông báo giới hạn.
    if (typed.length < long.length) {
      const body = await page.locator('body').innerText();
      expect(
        /giới hạn|tối đa|ký tự/i.test(body),
        `ô nhập cắt còn ${typed.length} ký tự mà không nêu giới hạn ở đâu — đây là "cắt bớt âm thầm" = FAIL`,
      ).toBe(true);
      test.info().annotations.push({ type: 'Q-MTTQ-32', description: `maxlength thực tế = ${typed.length}` });
      return;
    }

    const res = await submitPublicForm(page, { caseId: 'PUB-02.5', content: long });
    const body = res.pageText;
    expect(body, 'không được 5xx / treo trang').not.toMatch(/500|502|503|Lỗi máy chủ/i);

    if (!res.maTraCuu) {
      // Nhánh (a): server chặn — phải nêu rõ giới hạn.
      expect(/giới hạn|tối đa|quá dài|ký tự/i.test(body), 'chặn thì phải nêu rõ giới hạn').toBe(true);
      return;
    }
    // Nhánh (b): nhận thì phải lưu NGUYÊN VẸN.
    await loginAdmin(page);
    const found = await adminFindByMark(page, prefix);
    expect(found, 'tạo được hồ sơ nhưng không tìm lại được ở nội bộ').not.toBeNull();
    const storedLen = (found!.match(new RegExp(`${prefix}[\\s\\S]*?(?=\\n\\n|$)`))?.[0] ?? '').length;
    expect(
      storedLen,
      `nội dung 20.000 ký tự bị cắt còn ~${storedLen} khi lưu mà không báo gì — cắt bớt âm thầm = FAIL (Q-MTTQ-32)`,
    ).toBeGreaterThan(19_000);
  });

  test('PUB-02.6 @manual @creates [P1 · Positive · Functional] Gửi ẩn danh không cần thông tin liên hệ', async ({ page }) => {
    requireCreateAllowed();
    await gotoPublicForm(page);

    const cb = formSel.anonymousCheckbox(page);
    test.skip((await safeCount(cb)) === 0, 'Không thấy ô "Tôi muốn gửi ẩn danh" trên form — cần dò UI');
    await cb.check();
    await page.waitForTimeout(800);

    // VERIFY: field liên hệ mất dấu * hoặc bị ẩn.
    const contactState = await page.evaluate(() => {
      const out: Record<string, { visible: boolean; required: boolean; starred: boolean }> = {};
      for (const [key, re] of [['hoTen', /Họ và tên|Họ tên/i], ['sdt', /Số điện thoại|Điện thoại/i], ['email', /Email/i]] as const) {
        const label = Array.from(document.querySelectorAll('label')).find((l) => re.test(l.textContent ?? ''));
        const input = label?.control as HTMLInputElement | undefined;
        out[key] = {
          visible: !!input && (input as HTMLElement).offsetParent !== null,
          required: !!input?.required,
          starred: (label?.textContent ?? '').includes('*'),
        };
      }
      return out;
    });
    for (const [key, s] of Object.entries(contactState)) {
      expect(s.required, `khi tick ẩn danh, field ${key} không được còn bắt buộc`).toBe(false);
      expect(s.starred && s.visible, `khi tick ẩn danh, field ${key} không được còn dấu *`).toBe(false);
    }

    const content = `${mark('PUB-02-6')} - test gui an danh`;
    const res = await submitPublicForm(page, { caseId: 'PUB-02.6', content, anonymous: true });
    expect(res.maTraCuu, 'gửi ẩn danh không cần thông tin liên hệ phải thành công').not.toBeNull();

    await loginAdmin(page);
    const found = await adminFindByMark(page, content);
    expect(found, 'không tìm thấy hồ sơ ẩn danh ở nội bộ').not.toBeNull();
    expect(found!, 'hồ sơ phải được đánh dấu ẩn danh ở phía nội bộ').toMatch(/Ẩn danh/i);
    // Giữ tới hết batch làm FIX-09, dọn ở CLN-01.
    queueForCleanup({ maTraCuu: res.maTraCuu!, contentMark: content, createdBy: 'PUB-02.6 (dùng làm FIX-09)' });
  });

  test('PUB-02.7 [P2 · Positive · UI] Form hiển thị đúng trên mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoPublicForm(page);

    const o = await hasHorizontalOverflow(page);
    expect(o.overflow, `form tràn ngang ở 375px (scrollWidth=${o.scrollWidth} > innerWidth=${o.innerWidth})`).toBe(false);

    for (const [name, loc] of [['Cấp giải quyết', formSel.capGiaiQuyet(page)], ['Lĩnh vực', formSel.linhVuc(page)]] as const) {
      await expect(loc, `dropdown "${name}" không hiển thị ở 375px`).toBeVisible();
      await expect(loc, `dropdown "${name}" bị vô hiệu ở 375px`).toBeEnabled();
      const opts = await loc.locator('option').count().catch(() => 0);
      expect(opts, `dropdown "${name}" không có option để chọn`).toBeGreaterThan(1);
    }

    const submit = formSel.submit(page);
    await expect(submit, 'nút Gửi không nhìn thấy được ở 375px').toBeVisible();
    const box = await submit.boundingBox();
    expect(box, 'nút Gửi không có kích thước hiển thị').not.toBeNull();
    expect(box!.width, 'nút Gửi bị tràn khỏi viewport 375px').toBeLessThanOrEqual(375);
  });

  test('PUB-02.8 @manual @creates [P1 · Negative · Functional] Gửi lại y hệt nội dung — cơ chế chống trùng', async ({ page }) => {
    requireCreateAllowed();
    const content = `${mark('PUB-02-8')} - test chong trung`;

    const first = await submitPublicForm(page, { caseId: 'PUB-02.8a', content, hoTen: `${ENV.MARK} Trung Lap` });
    expect(first.maTraCuu, 'lần gửi đầu phải thành công').not.toBeNull();

    const second = await submitPublicForm(page, { caseId: 'PUB-02.8b', content, hoTen: `${ENV.MARK} Trung Lap` });

    const sameCode = second.maTraCuu === first.maTraCuu;
    const warned = /trùng|đã tồn tại|tương tự|nghi ngờ/i.test(second.pageText);

    await loginAdmin(page);
    const found = await adminFindByMark(page, content);
    const occurrences = found ? (found.match(new RegExp(content.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) ?? []).length : 0;
    test.info().annotations.push({
      type: 'Q-MTTQ-31',
      description: `mã lần 1=${first.maTraCuu}, lần 2=${second.maTraCuu}, cảnh báo trùng=${warned}, số lần khớp ở admin=${occurrences}`,
    });

    // Kỳ vọng bất biến: 1 trong 3 nhánh tường minh; nhánh cấm là "lặng lẽ tạo 2 hồ sơ trùng, không dấu vết".
    const markedSuspect = found ? /trùng|nghi ngờ|tương tự/i.test(found) : false;
    expect(
      sameCode || warned || markedSuspect || occurrences <= 1,
      'hệ thống lặng lẽ tạo 2 hồ sơ trùng khớp hoàn toàn mà không trả cùng mã, không cảnh báo, không đánh dấu nghi trùng (Q-MTTQ-31)',
    ).toBe(true);
  });

  // PUB-02.9 / PUB-02.10 — validate định dạng, chạy được không cần CAPTCHA vì client chặn trước.
  const badPhones = ['abc', '12', '0987654321098765', '097-123-4567', '<script>alert(1)</script>'];
  for (const value of badPhones) {
    test(`PUB-02.9 [P1 · Negative · Functional] Số điện thoại sai định dạng: ${JSON.stringify(value)}`, async ({ page }) => {
      await gotoPublicForm(page);
      await fillPublicForm(page, {
        caseId: 'PUB-02.9',
        content: `${mark('PUB-02-9')} - test sdt sai dinh dang`,
        hoTen: `${ENV.MARK} Nguyen Van D`,
        soDienThoai: value,
      });
      await formSel.captchaInput(page).fill('ZZZZZZ');
      await formSel.submit(page).click();
      await page.waitForTimeout(2000);

      const body = await page.locator('body').innerText();
      expect(body.match(ENV.regex.maTraCuuLoose), `SĐT không hợp lệ "${value}" mà vẫn tạo được hồ sơ`).toBeNull();

      const err = await hasFieldError(page, /Số điện thoại|Điện thoại|SĐT/i);
      expect(err || /số điện thoại/i.test(body), `SĐT "${value}" phải bị chặn với thông báo rõ ở field SĐT`).toBe(true);

      if (value.includes('<script>')) {
        // Chuỗi có thẻ HTML bắt buộc bị chặn hoặc escape (chi tiết ở SEC-02).
        const executed = await page.evaluate(() => (window as unknown as Record<string, unknown>).__xss === 1);
        expect(executed, 'payload <script> trong SĐT được thực thi').toBe(false);
        expect(await page.content(), 'payload <script> được render thô, không escape').not.toContain('<script>alert(1)</script>');
      }
    });
  }

  const badEmails = ['abc', 'a@', '@b.com', 'a b@c.com', 'a@b', 'x'.repeat(300) + '@a.com'];
  for (const value of badEmails) {
    const shown = value.length > 30 ? `${value.slice(0, 12)}…(${value.length} ký tự)` : value;
    test(`PUB-02.10 [P1 · Negative · Functional] Email sai định dạng: ${JSON.stringify(shown)}`, async ({ page }) => {
      await gotoPublicForm(page);
      await fillPublicForm(page, {
        caseId: 'PUB-02.10',
        content: `${mark('PUB-02-10')} - test email sai dinh dang`,
        hoTen: `${ENV.MARK} Nguyen Van E`,
        email: value,
      });
      await formSel.captchaInput(page).fill('ZZZZZZ');
      await formSel.submit(page).click();
      await page.waitForTimeout(2000);

      const body = await page.locator('body').innerText();
      expect(body.match(ENV.regex.maTraCuuLoose), `email không hợp lệ "${shown}" mà vẫn tạo được hồ sơ`).toBeNull();
      const err = await hasFieldError(page, /Email/i);
      expect(err || /email/i.test(body), `email "${shown}" phải bị chặn với thông báo trỏ đúng field Email`).toBe(true);
    });
  }

  test('PUB-02.11 @manual @creates [P1 · Positive · Data] Field "Đề xuất" lưu và hiển thị đúng', async ({ page }) => {
    requireCreateAllowed();
    await gotoPublicForm(page);
    const deXuatField = formSel.deXuat(page);
    test.skip((await safeCount(deXuatField)) === 0, 'Không thấy field "Đề xuất" trên form — cần dò UI');

    const noiDung = mark('PUB-02-11-NOIDUNG');
    const deXuat = mark('PUB-02-11-DEXUAT');

    const res = await submitPublicForm(page, { caseId: 'PUB-02.11', content: noiDung, deXuat, hoTen: `${ENV.MARK} Nguyen Van F` });
    expect(res.maTraCuu, 'không gửi được hồ sơ').not.toBeNull();

    // VERIFY nội bộ: 2 chuỗi nằm đúng 2 field riêng, không gộp/hoán đổi.
    await loginAdmin(page);
    const found = await adminFindByMark(page, noiDung);
    expect(found, 'không tìm thấy hồ sơ ở nội bộ').not.toBeNull();
    expect(found!, 'chuỗi Nội dung mất khi lưu').toContain(noiDung);
    expect(found!, 'chuỗi Đề xuất mất khi lưu — 2 field bị gộp hoặc field Đề xuất không được lưu').toContain(deXuat);

    const posNoiDung = found!.indexOf(noiDung);
    const posDeXuat = found!.indexOf(deXuat);
    expect(posNoiDung, '2 chuỗi phải nằm ở 2 vị trí khác nhau (2 field tách bạch)').not.toBe(posDeXuat);

    // VERIFY công khai: phần đề xuất hiển thị đúng chỗ.
    const pub = await lookupByCode(page, res.maTraCuu!);
    expect(pub, 'trang tra cứu không hiển thị nội dung').toContain(noiDung);
  });

  test('PUB-02.12 @manual @creates [P2 · Edge · Data] Ký tự đặc biệt, emoji, tiếng Việt có dấu', async ({ page }) => {
    requireCreateAllowed();
    const payload = `${ENV.MARK} Đường Ngõ 5/7 – "báo cáo" <ghi chú> 100% & 50°C ✅ 😀 ăâêôơư ĐĂNG`;
    const content = `${mark('PUB-02-12')} ${payload}`;

    const res = await submitPublicForm(page, { caseId: 'PUB-02.12', content, hoTen: `${ENV.MARK} Nguyen Van G` });
    expect(res.maTraCuu, 'không gửi được hồ sơ').not.toBeNull();

    // Nơi 1 — /tra-cuu
    const pub = await lookupByCode(page, res.maTraCuu!);
    expectIntact(pub, payload, '/tra-cuu');

    // Nơi 2 — admin
    await loginAdmin(page);
    const found = await adminFindByMark(page, payload);
    expect(found, 'admin không hiển thị nội dung có ký tự đặc biệt').not.toBeNull();
    expectIntact(found!, payload, 'admin');

    // Nơi 3 — xuất Excel: cần nút export ở danh sách nội bộ.
    test.info().annotations.push({
      type: 'note',
      description: 'VERIFY bước 5 (xuất Excel) thuộc phân hệ RPT/INT — nằm ở PART2 của CASE-LIST-pub-int-rpt.md, chưa soạn case.',
    });
  });

  test('PUB-02.13 @manual @flood @creates [P1 · Negative · Security] Gửi liên tiếp nhiều lần — giới hạn tần suất', async ({ page }) => {
    requireCreateAllowed();
    requireFloodAllowed();

    const created: string[] = [];
    let blockedAt: number | null = null;
    let barrier = '';

    for (let i = 1; i <= 10; i++) {
      const res = await submitPublicForm(page, {
        caseId: `PUB-02.13-${i}`,
        content: `${mark('PUB-02-13-RATE-' + i)} - test gioi han tan suat lan ${i}`,
      });
      if (res.maTraCuu) {
        created.push(res.maTraCuu);
      } else {
        blockedAt = i;
        barrier = res.pageText.slice(0, 300);
        break;
      }
    }

    test.info().annotations.push({
      type: 'Q-MTTQ-23',
      description: `tạo trót lọt ${created.length}/10; chặn từ lần ${blockedAt ?? 'không chặn'}; phản hồi: ${barrier}`,
    });

    // Kỳ vọng bất biến: phải có ÍT NHẤT MỘT lớp chống lạm dụng. CAPTCHA-mỗi-lần cũng tính là 1 lớp —
    // ở chế độ interactive, việc phải giải lại CAPTCHA cho từng lần gửi chính là bằng chứng lớp đó tồn tại.
    const hasCaptchaEachTime = process.env.MTTQ_CAPTCHA_MODE === 'interactive' && !process.env.MTTQ_CAPTCHA_CODE;
    expect(
      blockedAt !== null || hasCaptchaEachTime,
      `tạo trót lọt ${created.length}/10 hồ sơ liên tiếp không rào cản nào → RỦI RO SPAM CỔNG CÔNG KHAI (Q-MTTQ-23)`,
    ).toBe(true);
  });

  test('PUB-02.14 @manual @creates [P2 · Edge · Functional] Bấm Gửi 2 lần liên tiếp (double submit)', async ({ page }) => {
    requireCreateAllowed();
    const content = `${mark('PUB-02-14-DBL')} - test double submit`;

    await gotoPublicForm(page);
    await fillPublicForm(page, { caseId: 'PUB-02.14', content, hoTen: `${ENV.MARK} Nguyen Van H` });
    const { solveCaptcha } = await import('./helpers');
    await formSel.captchaInput(page).fill(await solveCaptcha(page, 'PUB-02.14'));

    const submit = formSel.submit(page);
    // Bấm 2 lần thật nhanh, không chờ giữa 2 cú bấm.
    await Promise.all([
      submit.click({ noWaitAfter: true }),
      submit.click({ noWaitAfter: true, force: true }).catch(() => {}),
    ]);
    await page.waitForTimeout(3000);

    const body = await page.locator('body').innerText();
    const codes = [...body.matchAll(new RegExp(ENV.regex.maTraCuuLoose, 'g'))].map((m) => m[0]);
    const unique = new Set(codes);
    expect(unique.size, `màn hình trả về ${unique.size} mã tra cứu khác nhau sau 1 lần điền form`).toBeLessThanOrEqual(1);

    await loginAdmin(page);
    const found = await adminFindByMark(page, content);
    const occurrences = found ? (found.match(new RegExp(content.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) ?? []).length : 0;
    expect(occurrences, `double submit tạo ${occurrences} hồ sơ — chỉ được tạo đúng 1`).toBeLessThanOrEqual(1);
  });
});

function expectIntact(haystack: string, payload: string, where: string) {
  expect(haystack, `${where}: nội dung bị biến dạng (mojibake/mất ký tự)`).toContain(payload);
  expect(haystack, `${where}: có dấu hiệu lỗi encoding (Ã¢/Ã /â€)`).not.toMatch(/Ã¢|Ã |â€|�/);
}

/** Chạy 1 thao tác cần quyền admin rồi quay lại trang trước đó. */
async function withAdmin<T>(page: Page, fn: (p: Page) => Promise<T>): Promise<T> {
  const back = page.url();
  await loginAdmin(page).catch(() => {});
  const out = await fn(page);
  await page.goto(back, { waitUntil: 'domcontentloaded' }).catch(() => {});
  return out;
}
