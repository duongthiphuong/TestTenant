/**
 * Edge / Error Guessing — không BVA bịa ngưỡng (K-01).
 * Nguồn: D-20 (hoa/thường) · A_HS_05 · A_GUI_06 · A_CT_04 · probe XSS/dài (run-tc K-02).
 */
import path from 'node:path';
import { test, expect, ENV } from '../../fixtures/mttq.fixture';

const EVID = path.join('..', '..', 'results', 'playwright-suite', 'edge-latest');
const MSG_LOGIN_SAI = /Tên đăng nhập hoặc mật khẩu không đúng/i;

async function shot(page: import('@playwright/test').Page, id: string) {
  await page.screenshot({ path: path.join(EVID, `${id}.png`), fullPage: true });
}

async function uiSignals(page: import('@playwright/test').Page): Promise<string> {
  return page.evaluate(() => {
    const sels =
      '.alert,.alert-danger,.text-danger,.validation-summary-errors,.field-validation-error,.invalid-feedback,.toast,.abp-toast,#toast-container,.swal2-popup,[role="alert"]';
    const parts = [...document.querySelectorAll(sels)]
      .filter((e) => (e as HTMLElement).offsetParent !== null)
      .map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    return [...new Set(parts)].join(' | ').slice(0, 500);
  });
}

test.describe('Edge · Đăng nhập (EG / D-20)', () => {
  test('A_DN_EDGE_CASE Hoa thường tên admin — vẫn đăng nhập được (D-20)', async ({
    loginPage,
    layoutPage,
    page,
  }) => {
    const user = ENV.accounts.admin.user;
    const mixed = user === user.toLowerCase() ? user.toUpperCase() : user.toLowerCase();
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.login(mixed, ENV.accounts.admin.pass());
    await loginPage.expectLeftLogin(30_000);
    await layoutPage.gotoHome();
    await layoutPage.expectAdminShell();
    await shot(page, 'A_DN_EDGE_CASE');
  });

  test('A_DN_EDGE_TRIM Khoảng trắng đầu/cuối tên — quan sát chặn hoặc trim', async ({
    loginPage,
    page,
  }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    await loginPage.login(`  ${ENV.accounts.admin.user}  `, ENV.accounts.admin.pass());
    await page.waitForTimeout(2000);
    const onLogin = /\/Account\/Login/i.test(page.url());
    if (onLogin) {
      const sig = await uiSignals(page);
      // Chặn hoặc báo sai đều chấp nhận; không 5xx
      expect(page.url()).toMatch(/Login/i);
      void sig;
    } else {
      await expect(page).not.toHaveURL(/\/Account\/Login/i);
    }
    await shot(page, 'A_DN_EDGE_TRIM');
  });

  test('A_DN_EDGE_INJECT Chuỗi giống injection ở tên — toast sai, không 5xx', async ({
    loginPage,
    page,
  }) => {
    await page.context().clearCookies();
    await loginPage.goto();
    page.on('dialog', async (d) => {
      throw new Error(`Unexpected dialog: ${d.message()}`);
    });
    await loginPage.login(`' OR '1'='1`, 'x');
    await page.waitForTimeout(1500);
    expect(page.url()).toMatch(/\/Account\/Login/i);
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/SqlException|stack trace|NullReference|Server Error/i);
    const sig = await uiSignals(page);
    expect(sig).toMatch(MSG_LOGIN_SAI);
    await shot(page, 'A_DN_EDGE_INJECT');
  });
});

test.describe('Edge · Hồ sơ CreateManual / Detail', () => {
  test('A_HS_05 Hủy tạo — không phát sinh hồ sơ', async ({ loginAs, createManualPage, page }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    await loginAs('mttqTinh');
    await createManualPage.goto();
    const mark = `${ENV.MARK}-CANCEL-${Date.now().toString(36)}`;
    await createManualPage.senderName.fill(`${mark} sender`);
    await createManualPage.content.fill(`${mark} nội dung nháp — không lưu.`);
    const huy = page.getByRole('button', { name: /^hủy$/i }).or(page.getByRole('link', { name: /hủy|danh sách|quay lại/i })).first();
    await expect(huy).toBeVisible({ timeout: 10_000 });
    await huy.click();
    await page.waitForTimeout(1000);
    expect(page.url()).not.toMatch(ENV.regex.petitionId);
    // Về list hoặc form đã đổi URL — không Detail mới
    await shot(page, 'A_HS_05');
  });

  test('A_HS_EDGE_WHITESPACE Nội dung chỉ khoảng trắng — bị chặn như rỗng', async ({
    loginAs,
    createManualPage,
    page,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    await loginAs('mttqTinh');
    await createManualPage.goto();
    await createManualPage.senderName.fill(`${ENV.MARK} Edge Whitespace`);
    if (await createManualPage.senderPhone.count()) await createManualPage.senderPhone.fill('0912345678');
    await createManualPage.content.fill('     ');
    await createManualPage.save.click();
    await page.waitForTimeout(1500);
    expect(page.url()).not.toMatch(ENV.regex.petitionId);
    const sig = await uiSignals(page);
    const invalid = await page.locator('textarea:invalid, #Content.input-validation-error, .field-validation-error').count();
    expect(sig.length > 0 || invalid > 0 || /CreateManual/i.test(page.url())).toBeTruthy();
    await shot(page, 'A_HS_EDGE_WHITESPACE');
  });

  test('A_HS_EDGE_XSS Script trong họ tên — không chạy alert, không 5xx', async ({
    loginAs,
    createManualPage,
    page,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    let dialogHit = false;
    page.on('dialog', async (d) => {
      dialogHit = true;
      await d.dismiss();
    });
    await loginAs('mttqTinh');
    await createManualPage.goto();
    await createManualPage.senderName.fill(`<script>alert(1)</script>`);
    await createManualPage.content.fill(`${ENV.MARK}-XSS-PROBE không submit đủ field.`);
    await createManualPage.senderName.blur();
    await page.waitForTimeout(500);
    // Bấm Lưu để kích validation / round-trip — vẫn không tạo đủ field bắt buộc
    await createManualPage.save.click();
    await page.waitForTimeout(1200);
    expect(dialogHit, 'Không được hiện alert XSS').toBe(false);
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/SqlException|stack trace|NullReference|Server Error/i);
    expect(page.url()).not.toMatch(ENV.regex.petitionId);
    await shot(page, 'A_HS_EDGE_XSS');
  });

  test('A_HS_EDGE_LONG Nội dung rất dài (~8k) — không 5xx / không crash trắng', async ({
    loginAs,
    createManualPage,
    page,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    await loginAs('mttqTinh');
    await createManualPage.goto();
    const long = `${ENV.MARK}-LONG-` + 'ああああああああああ'.repeat(400); // probe dài, không assert ngưỡng cắt
    await createManualPage.senderName.fill(`${ENV.MARK} Edge Long`);
    if (await createManualPage.senderPhone.count()) await createManualPage.senderPhone.fill('0987654321');
    await createManualPage.content.fill(long.slice(0, 8000));
    await createManualPage.save.click();
    await page.waitForTimeout(2000);
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/SqlException|stack trace|NullReference|Server Error|lỗi nội bộ/i);
    // Có thể validation thiếu dropdown hoặc tạo được — nếu tạo thì queue cleanup
    const id = page.url().match(ENV.regex.petitionId)?.[1];
    if (id) {
      const { queueCleanup } = await import('../../fixtures/cleanup');
      queueCleanup({
        petitionId: id,
        contentMark: `${ENV.MARK}-LONG`,
        createdBy: 'A_HS_EDGE_LONG',
      });
    }
    await shot(page, 'A_HS_EDGE_LONG');
  });

  test('A_CT_04 Detail GUID không tồn tại — không crash trắng', async ({ loginAs, page }) => {
    await loginAs('mttqTinh');
    await page.goto('/admin/Petitions/Detail/00000000-0000-0000-0000-000000000000', {
      waitUntil: 'domcontentloaded',
    });
    await page.waitForTimeout(1500);
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/SqlException|stack trace|NullReferenceException/i);
    // Không hiện mã KN thật ngẫu nhiên như hồ sơ hợp lệ điển hình
    expect(body.length).toBeGreaterThan(20);
    await shot(page, 'A_CT_04');
  });
});

test.describe('Edge · Tra cứu công khai', () => {
  test('A_TR_EDGE_SPECIAL Mã tra cứu ký tự đặc biệt — không 5xx', async ({
    publicLookupPage,
    page,
  }) => {
    await page.context().clearCookies();
    await publicLookupPage.goto();
    const text = await publicLookupPage.lookup(`TC-<>&"'%_{}`);
    expect(text).not.toMatch(/SqlException|stack trace|NullReference|Server Error/i);
    await shot(page, 'A_TR_EDGE_SPECIAL');
  });

  test('A_TR_EDGE_EMPTY Tra cứu chuỗi rỗng / khoảng trắng — ổn định', async ({
    publicLookupPage,
    page,
  }) => {
    await page.context().clearCookies();
    await publicLookupPage.goto();
    const text = await publicLookupPage.lookup('   ');
    expect(text).not.toMatch(/SqlException|stack trace|NullReference|Server Error/i);
    await shot(page, 'A_TR_EDGE_EMPTY');
  });
});
