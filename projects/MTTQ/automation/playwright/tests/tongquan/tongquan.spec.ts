import { test, expect } from '../../fixtures/mttq.fixture';

test.describe('W2 · Dashboard tổng quan', () => {
  test('A_TQ_01 Mở /admin/Home — trang tải, không lỗi kỹ thuật', async ({
    loginAs,
    layoutPage,
    page,
  }) => {
    await loginAs('admin');
    await layoutPage.gotoHome();
    await layoutPage.expectAdminShell();
    await expect(page).toHaveURL(/\/admin\/Home/i);
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/SqlException|stack trace|NullReference|Server Error/i);
  });
});
