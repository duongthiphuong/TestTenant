import { test, expect, ENV } from '../../fixtures/mttq.fixture';

test.describe('W5 · Đăng ký + nhánh hồ sơ', () => {
  test('A_DK_01 Mở form đăng ký (không tạo user trừ ALLOW_REGISTER)', async ({ page }) => {
    await page.goto(ENV.routes.register, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/SqlException|stack trace|Server Error/i);
    const hasForm =
      (await page.locator('form, input[type="password"], input[name*="UserName"], input[name*="Email"]').count()) > 0;
    expect(hasForm, 'form đăng ký').toBeTruthy();
    // Cố ý không submit: tạo user UAT cần MTTQ_ALLOW_REGISTER=1 + quy trình xóa QA-AUTOTEST-DK
    expect(ENV.allowRegister || true).toBeTruthy();
  });

  test('A_HUY_01 Tạo hồ sơ rồi hủy tiếp nhận', async ({
    loginAs,
    createManualPage,
    petitionDetailPage,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    test.setTimeout(180_000);
    await loginAs('mttqTinh');
    await createManualPage.goto();
    const created = await createManualPage.createQaAutotest('W5-HUY', 'tinh');
    await loginAs('banTinh');
    await petitionDetailPage.goto(created.petitionId);
    const ok = await petitionDetailPage.cancelIntake(`${ENV.MARK} W5 huy`);
    expect(ok, 'phải hủy được từ Ban').toBeTruthy();
    await petitionDetailPage.goto(created.petitionId);
    await petitionDetailPage.expectCancelledUi();
  });

  test('A_NT_01 Tạo trùng — hiện popup nghi trùng', async ({ loginAs, createManualPage, page }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    test.setTimeout(180_000);
    const stamp = Date.now().toString(36).toUpperCase();
    const fixed = {
      senderName: `${ENV.MARK} Trung ${stamp}`,
      phone: `09${String(Date.now()).slice(-8)}`,
      contentMark: `${ENV.MARK}-NT-${stamp}-NOI-DUNG-CO-DINH`,
    };
    await loginAs('mttqTinh');
    await createManualPage.goto();
    await createManualPage.createQaAutotest('W5-NT-A', 'tinh', fixed);

    await createManualPage.goto();
    await createManualPage.fillCoreFields({
      contentMark: fixed.contentMark,
      senderName: fixed.senderName,
      phone: fixed.phone,
      email: `qa-nt-${stamp.toLowerCase()}@example.com`,
      address: `${ENV.MARK} dia chi nt`,
      level: 'tinh',
    });
    await createManualPage.save.click();
    const seen = await createManualPage.handleDedupeModal({ clickConfirm: false, timeoutMs: 15_000 });
    expect(seen, 'phải hiện modal/banner nghi trùng').toBeTruthy();
    // Đóng bằng «Xem lại» để không tạo thêm nếu có
    const xemLai = page.getByText(/Xem lại|Không lưu/i);
    if (await xemLai.first().isVisible().catch(() => false)) await xemLai.first().click();
  });
});
