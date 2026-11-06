/**
 * Negative / toast main — nguồn features/{feature}/auto-testcase.json (tag negative, toast).
 * Expected toast đăng nhập theo D-20: câu chung sai tên hoặc mật khẩu.
 */
import path from 'node:path';
import { test, expect, ENV } from '../../fixtures/mttq.fixture';

const MSG_LOGIN_SAI = /Tên đăng nhập hoặc mật khẩu không đúng/i;

async function uiSignals(page: import('@playwright/test').Page): Promise<string> {
  return page.evaluate(() => {
    const sels = [
      '.alert',
      '.alert-danger',
      '.text-danger',
      '.validation-summary-errors',
      '.field-validation-error',
      '.invalid-feedback',
      '.toast',
      '.abp-toast',
      '#toast-container',
      '.swal2-popup',
      '[role="alert"]',
    ];
    const parts: string[] = [];
    for (const s of sels) {
      for (const el of document.querySelectorAll(s)) {
        const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (t && (el as HTMLElement).offsetParent !== null) parts.push(t);
      }
    }
    const html5 = [...document.querySelectorAll('input:invalid, textarea:invalid, select:invalid')]
      .map((el) => (el as HTMLInputElement).validationMessage || 'invalid')
      .filter(Boolean);
    return [...new Set([...parts, ...html5])].join(' | ').slice(0, 500);
  });
}

test.describe('Negative · Đăng nhập (W0)', () => {
  test('A_DN_02 Tên không tồn tại — thông báo sai', async ({ loginPage, page }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.login('khong.ton.tai.qa', 'Abc@12345');
    await page.waitForTimeout(1500);
    expect(page.url()).toMatch(/\/Account\/Login/i);
    const sig = await uiSignals(page);
    expect(sig, `không thấy toast. signals: ${sig}`).toMatch(MSG_LOGIN_SAI);
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_DN_02.png'),
      fullPage: true,
    });
  });

  test('A_DN_09 Tên sai + mật khẩu admin — cùng họ thông báo', async ({ loginPage, page }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.login('khong.ton.tai.qa', ENV.accounts.admin.pass());
    await page.waitForTimeout(1500);
    expect(page.url()).toMatch(/\/Account\/Login/i);
    const sig = await uiSignals(page);
    expect(sig).toMatch(MSG_LOGIN_SAI);
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_DN_09.png'),
      fullPage: true,
    });
  });

  test('A_DN_03 Trống tên — bị chặn', async ({ loginPage, page }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.passwordInput.fill(ENV.accounts.admin.pass());
    await loginPage.submit.click();
    await page.waitForTimeout(800);
    expect(page.url()).toMatch(/\/Account\/Login/i);
    const sig = await uiSignals(page);
    expect(sig.length + (await loginPage.userInput.evaluate((el) => (el as HTMLInputElement).validationMessage || '')).length).toBeGreaterThan(0);
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_DN_03.png'),
      fullPage: true,
    });
  });

  test('A_DN_06 Trống mật khẩu — bị chặn', async ({ loginPage, page }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.userInput.fill(ENV.accounts.admin.user);
    await loginPage.submit.click();
    await page.waitForTimeout(800);
    expect(page.url()).toMatch(/\/Account\/Login/i);
    const sig = await uiSignals(page);
    const htmlMsg = await loginPage.passwordInput.evaluate((el) => (el as HTMLInputElement).validationMessage || '');
    expect(sig || htmlMsg, `signals=${sig} html=${htmlMsg}`).toBeTruthy();
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_DN_06.png'),
      fullPage: true,
    });
  });

  test('A_DN_NEG_BOTH_EMPTY Trống cả hai — bị chặn', async ({ loginPage, page }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.submit.click();
    await page.waitForTimeout(800);
    expect(page.url()).toMatch(/\/Account\/Login/i);
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_DN_NEG_BOTH_EMPTY.png'),
      fullPage: true,
    });
  });

  test('A_DN_04 Tên chỉ khoảng trắng — không vào admin', async ({ loginPage, page }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.login('   ', ENV.accounts.admin.pass());
    await page.waitForTimeout(1500);
    expect(page.url()).toMatch(/\/Account\/Login/i);
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_DN_04.png'),
      fullPage: true,
    });
  });

  test('A_DN_05 Sai MK trên TK test (không dùng admin)', async ({ loginPage, page }) => {
    // account.md không có alias TK_test_sai_mk → dùng citizen (trang) + MK sai (cùng họ DN_02 / D-20)
    test.skip(!ENV.accounts.citizen.user, 'BLOCKED ACCOUNT: thiếu citizen / TK_test_sai_mk');
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.login(ENV.accounts.citizen.user, 'Sai@12345');
    await page.waitForTimeout(1500);
    expect(page.url()).toMatch(/\/Account\/Login/i);
    const sig = await uiSignals(page);
    expect(sig).toMatch(MSG_LOGIN_SAI);
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_DN_05.png'),
      fullPage: true,
    });
  });

  test('A_DN_NEG_AFTER_FAIL Sai rồi sửa đúng — vào được', async ({ loginPage, page, layoutPage }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.login('khong.ton.tai.qa', 'Abc@12345');
    await page.waitForTimeout(1200);
    expect(page.url()).toMatch(/\/Account\/Login/i);
    expect(await uiSignals(page)).toMatch(MSG_LOGIN_SAI);

    await loginPage.userInput.fill(ENV.accounts.admin.user);
    await loginPage.passwordInput.fill(ENV.accounts.admin.pass());
    await loginPage.submit.click();
    await loginPage.expectLeftLogin(30_000);
    await layoutPage.gotoHome();
    await layoutPage.expectAdminShell();
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_DN_NEG_AFTER_FAIL.png'),
      fullPage: true,
    });
  });
});

test.describe('Negative · Hồ sơ / tra cứu', () => {
  test('A_HS_03 CreateManual trống bắt buộc — không tạo HS', async ({
    loginAs,
    createManualPage,
    page,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    await loginAs('mttqTinh');
    await createManualPage.goto();
    const before = page.url();
    await createManualPage.save.click();
    await page.waitForTimeout(1500);
    const after = page.url();
    expect(after).not.toMatch(ENV.regex.petitionId);
    expect(after).toMatch(/CreateManual|Petitions/i);
    const sig = await uiSignals(page);
    const htmlInvalid = await page.locator('input:invalid, textarea:invalid, select:invalid').count();
    expect(sig.length > 0 || htmlInvalid > 0 || after.includes('CreateManual'), `sig=${sig} url=${after}`).toBeTruthy();
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_HS_03.png'),
      fullPage: true,
    });
    void before;
  });

  test('A_HS_04 Chỉ nội dung, thiếu người gửi — bị chặn', async ({ loginAs, createManualPage, page }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    await loginAs('mttqTinh');
    await createManualPage.goto();
    await createManualPage.content.fill(
      `${ENV.MARK}-HS04 — chỉ nội dung, thiếu người gửi — không phải KN thật.`,
    );
    await createManualPage.save.click();
    await page.waitForTimeout(1500);
    expect(page.url()).not.toMatch(ENV.regex.petitionId);
    const sig = await uiSignals(page);
    const htmlInvalid = await page.locator('input:invalid, textarea:invalid, select:invalid').count();
    expect(sig.length > 0 || htmlInvalid > 0 || /CreateManual/i.test(page.url())).toBeTruthy();
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_HS_04.png'),
      fullPage: true,
    });
  });

  test('A_HS_06 Lọc list chuỗi không khớp — không crash', async ({ loginAs, petitionsListPage, page }) => {
    await loginAs('mttqTinh');
    await petitionsListPage.goto();
    const box = page
      .getByRole('textbox', { name: /tìm|lọc|search|mã|nội dung/i })
      .or(page.locator('input[type="search"], input[placeholder*="Tìm"], input[placeholder*="tìm"]').first())
      .first();
    if (!(await box.count()) || !(await box.isVisible().catch(() => false))) {
      test.skip(true, 'BLOCKED TOOL: không thấy ô tìm trên list Petitions');
    }
    await box.fill('QA-AUTOTEST-NOMATCH-ZZZ999');
    const btn = page.getByRole('button', { name: /Tìm|Lọc|Search|Áp dụng/i }).first();
    if (await btn.isVisible().catch(() => false)) await btn.click();
    else await box.press('Enter');
    await page.waitForTimeout(1500);
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/SqlException|stack trace|NullReference|Server Error|lỗi nội bộ/i);
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_HS_06.png'),
      fullPage: true,
    });
  });

  test('A_GUI_NEG_LOOKUP Mã tra cứu không tồn tại', async ({ publicLookupPage, page }) => {
    await page.context().clearCookies();
    await publicLookupPage.goto();
    const text = await publicLookupPage.lookup('TC-20990101-NOPE');
    expect(text).not.toMatch(/SqlException|stack trace|NullReference|Server Error/i);
    // Kỳ vọng empty / không có kết quả — không bắt buộc toast cụ thể nếu UI chỉ hiện rỗng
    await page.screenshot({
      path: path.join('..', '..', 'results', 'playwright-suite', 'negative-latest', 'A_GUI_NEG_LOOKUP.png'),
      fullPage: true,
    });
  });
});
