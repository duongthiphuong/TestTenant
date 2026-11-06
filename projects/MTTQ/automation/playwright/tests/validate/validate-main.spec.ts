/**
 * Kiểm validate UI — chép nguyên văn message, không bịa ngưỡng max.
 * Form chính: CreateManual · Login · /gui-phan-anh (nếu mở được).
 */
import fs from 'node:fs';
import path from 'node:path';
import { test, expect, ENV } from '../../fixtures/mttq.fixture';

const OUT = path.join('..', '..', 'results', 'playwright-suite', 'validate-latest');
const MSG_LOGIN_SAI = /Tên đăng nhập hoặc mật khẩu không đúng/i;

function ensureOut() {
  fs.mkdirSync(OUT, { recursive: true });
}

async function collectValidation(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const msgs: { kind: string; text: string; near?: string }[] = [];
    const push = (kind: string, text: string, near?: string) => {
      const t = text.replace(/\s+/g, ' ').trim();
      if (!t) return;
      if (msgs.some((m) => m.text === t && m.kind === kind)) return;
      msgs.push({ kind, text: t, near });
    };
    for (const el of document.querySelectorAll(
      '.field-validation-error, .text-danger, .invalid-feedback, .validation-summary-errors li, .alert-danger, [role="alert"]',
    )) {
      if ((el as HTMLElement).offsetParent === null && !/summary/i.test(el.className)) continue;
      push('ui', (el.textContent || '').trim());
    }
    for (const el of document.querySelectorAll('input, textarea, select')) {
      const inp = el as HTMLInputElement;
      if (inp.validationMessage) push('html5', inp.validationMessage, inp.id || inp.name || undefined);
    }
    // Syncfusion / ej lỗi gần label
    for (const el of document.querySelectorAll('.e-error, .e-dblclick-error, span.e-error')) {
      push('ej', (el.textContent || '').trim());
    }
    const requiredStars = [...document.querySelectorAll('label, .form-label, th, span')]
      .filter((e) => /\*/.test(e.textContent || '') || e.querySelector?.('.text-danger, .required'))
      .map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length < 80 && t.length > 1)
      .slice(0, 40);
    return { msgs, requiredStars, url: location.href };
  });
}

async function shot(page: import('@playwright/test').Page, name: string) {
  ensureOut();
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true });
}

test.describe('Validate · CreateManual', () => {
  test('V_HS_EMPTY Lưu trống — HTML5 rồi server (noValidate)', async ({
    loginAs,
    createManualPage,
    page,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    ensureOut();
    await loginAs('mttqTinh');
    await createManualPage.goto();

    // Lớp 1: HTML5 native
    await createManualPage.save.click();
    await page.waitForTimeout(600);
    const html5 = await collectValidation(page);
    await shot(page, 'V_HS_EMPTY_html5');

    // Lớp 2: gỡ required + noValidate để lộ message server (tiếng Việt)
    await page.evaluate(() => {
      document.querySelectorAll('[required]').forEach((el) => el.removeAttribute('required'));
      document.querySelectorAll('form').forEach((f) => ((f as HTMLFormElement).noValidate = true));
    });
    await createManualPage.save.click();
    await page.waitForTimeout(2000);
    expect(page.url()).not.toMatch(ENV.regex.petitionId);
    const server = await collectValidation(page);
    fs.writeFileSync(
      path.join(OUT, 'V_HS_EMPTY.json'),
      JSON.stringify({ html5, server }, null, 2),
      'utf8',
    );
    expect(html5.msgs.length + server.msgs.length).toBeGreaterThan(0);
    const joined = [...html5.msgs, ...server.msgs].map((m) => m.text).join(' | ');
    expect(joined).toMatch(/fill out|họ tên|đối tượng|nội dung|bắt buộc|vui lòng/i);
    await shot(page, 'V_HS_EMPTY');
  });

  test('V_HS_EMAIL Email sai định dạng — quan sát validate hoặc bỏ qua', async ({
    loginAs,
    createManualPage,
    page,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    ensureOut();
    await loginAs('mttqTinh');
    await createManualPage.goto();
    await createManualPage.senderName.fill(`${ENV.MARK} Validate Email`);
    await createManualPage.senderEmail.fill('khong-phai-email');
    await createManualPage.content.fill(`${ENV.MARK} nội dung để kích validate email`);
    await createManualPage.save.click();
    await page.waitForTimeout(1500);
    const data = await collectValidation(page);
    const body = await page.locator('body').innerText();
    fs.writeFileSync(
      path.join(OUT, 'V_HS_EMAIL.json'),
      JSON.stringify(
        {
          ...data,
          created: !!page.url().match(ENV.regex.petitionId),
          emailHint: /email|định dạng|không hợp lệ/i.test(JSON.stringify(data) + body),
        },
        null,
        2,
      ),
      'utf8',
    );
    // Không crash; ghi nhận có/không validate email (không bịa kỳ vọng bắt buộc nếu UI không chặn)
    expect(body).not.toMatch(/SqlException|stack trace|NullReference|Server Error/i);
    if (page.url().match(ENV.regex.petitionId)) {
      const { queueCleanup } = await import('../../fixtures/cleanup');
      queueCleanup({
        petitionId: page.url().match(ENV.regex.petitionId)![1],
        contentMark: `${ENV.MARK} Validate Email`,
        createdBy: 'V_HS_EMAIL',
      });
    }
    await shot(page, 'V_HS_EMAIL');
  });

  test('V_HS_PHONE SĐT chữ — quan sát validate', async ({ loginAs, createManualPage, page }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    ensureOut();
    await loginAs('mttqTinh');
    await createManualPage.goto();
    await createManualPage.senderName.fill(`${ENV.MARK} Validate Phone`);
    if (await createManualPage.senderPhone.count()) await createManualPage.senderPhone.fill('abcdefghij');
    await createManualPage.content.fill(`${ENV.MARK} nội dung phone probe`);
    await createManualPage.save.click();
    await page.waitForTimeout(1500);
    const data = await collectValidation(page);
    fs.writeFileSync(
      path.join(OUT, 'V_HS_PHONE.json'),
      JSON.stringify({ ...data, created: !!page.url().match(ENV.regex.petitionId) }, null, 2),
      'utf8',
    );
    expect(await page.locator('body').innerText()).not.toMatch(/SqlException|stack trace|Server Error/i);
    if (page.url().match(ENV.regex.petitionId)) {
      const { queueCleanup } = await import('../../fixtures/cleanup');
      queueCleanup({
        petitionId: page.url().match(ENV.regex.petitionId)![1],
        contentMark: `${ENV.MARK} Validate Phone`,
        createdBy: 'V_HS_PHONE',
      });
    }
    await shot(page, 'V_HS_PHONE');
  });

  test('V_HS_ONLY_NAME Chỉ họ tên — vẫn thiếu field khác', async ({ loginAs, createManualPage, page }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    ensureOut();
    await loginAs('mttqTinh');
    await createManualPage.goto();
    await createManualPage.senderName.fill(`${ENV.MARK} Chi ho ten`);
    // HTML5 sẽ chặn field tiếp (Content) — ghi nhận; sau đó gỡ required để lấy server msg
    await createManualPage.save.click();
    await page.waitForTimeout(600);
    const html5 = await collectValidation(page);
    await page.evaluate(() => {
      document.querySelectorAll('[required]').forEach((el) => el.removeAttribute('required'));
      document.querySelectorAll('form').forEach((f) => ((f as HTMLFormElement).noValidate = true));
    });
    await createManualPage.save.click();
    await page.waitForTimeout(2000);
    expect(page.url()).not.toMatch(ENV.regex.petitionId);
    const server = await collectValidation(page);
    fs.writeFileSync(path.join(OUT, 'V_HS_ONLY_NAME.json'), JSON.stringify({ html5, server }, null, 2), 'utf8');
    const joined = [...html5.msgs, ...server.msgs].map((m) => m.text).join(' | ');
    expect(joined.length, `Cần message thiếu field. Got: ${joined}`).toBeGreaterThan(0);
    expect(joined).toMatch(/fill out|Content|đối tượng|nội dung|vui lòng|bắt buộc/i);
    expect(joined).not.toMatch(/Vui lòng nhập họ tên người nêu ý kiến/i);
    await shot(page, 'V_HS_ONLY_NAME');
  });
});

test.describe('Validate · Đăng nhập', () => {
  test('V_DN_EMPTY Trống cả hai — vẫn Login', async ({ loginPage, page }) => {
    ensureOut();
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.submit.click();
    await page.waitForTimeout(800);
    expect(page.url()).toMatch(/Login/i);
    const data = await collectValidation(page);
    const htmlUser = await loginPage.userInput.evaluate((el) => (el as HTMLInputElement).validationMessage);
    const htmlPass = await loginPage.passwordInput.evaluate((el) => (el as HTMLInputElement).validationMessage);
    fs.writeFileSync(
      path.join(OUT, 'V_DN_EMPTY.json'),
      JSON.stringify({ ...data, htmlUser, htmlPass }, null, 2),
      'utf8',
    );
    expect(data.msgs.length > 0 || htmlUser || htmlPass).toBeTruthy();
    await shot(page, 'V_DN_EMPTY');
  });

  test('V_DN_BAD Toast sai credential', async ({ loginPage, page }) => {
    ensureOut();
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.login('khong.ton.tai.qa', 'x');
    await page.waitForTimeout(1200);
    const data = await collectValidation(page);
    fs.writeFileSync(path.join(OUT, 'V_DN_BAD.json'), JSON.stringify(data, null, 2), 'utf8');
    expect(data.msgs.map((m) => m.text).join(' ')).toMatch(MSG_LOGIN_SAI);
    await shot(page, 'V_DN_BAD');
  });
});

test.describe('Validate · Gửi kiến nghị công dân', () => {
  test('V_GUI_EMPTY Gửi trống — validation / chặn', async ({ loginAs, publicSubmitPage, page }) => {
    ensureOut();
    await loginAs('citizen');
    await publicSubmitPage.goto();
    await publicSubmitPage.expectFormVisible();
    // Xóa prefill nếu có
    const noiDung = page.getByLabel(/Nội dung phản ánh|Nội dung/i).or(page.locator('textarea').first()).first();
    const hoTen = page.getByLabel(/Họ và tên|Họ tên/i).first();
    if (await noiDung.count()) await noiDung.fill('');
    if (await hoTen.count()) {
      const ro = await hoTen.evaluate((el) => (el as HTMLInputElement).readOnly || (el as HTMLInputElement).disabled);
      if (!ro) await hoTen.fill('');
    }
    await page.getByRole('button', { name: /Gửi phản ánh|Gửi kiến nghị|Gửi/i }).first().click();
    await page.waitForTimeout(1500);
    const data = await collectValidation(page);
    const body = await page.locator('body').innerText();
    const hasMa = ENV.regex.maTraCuu.test(body);
    fs.writeFileSync(
      path.join(OUT, 'V_GUI_EMPTY.json'),
      JSON.stringify({ ...data, hasMa, captcha: await publicSubmitPage.hasCaptcha() }, null, 2),
      'utf8',
    );
    expect(hasMa, 'Không được sinh mã TC khi form trống').toBe(false);
    expect(data.msgs.length > 0 || /bắt buộc|vui lòng|required|captcha|xác minh/i.test(body)).toBeTruthy();
    await shot(page, 'V_GUI_EMPTY');
  });
});
