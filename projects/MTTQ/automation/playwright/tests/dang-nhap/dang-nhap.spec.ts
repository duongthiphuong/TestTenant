import { test, expect, ENV } from '../../fixtures/mttq.fixture';

/**
 * W0 — luồng dài chính đăng nhập.
 * Nguồn: features/dang-nhap/auto-testcase.json (A_DN_01, A_DN_108).
 * Spec này tự đi form login (không dùng storageState) để đo đúng hành vi đăng nhập.
 */

test.describe('W0 · Đăng nhập main-path', () => {
  test('A_DN_01 Đăng nhập thành công bằng tài khoản quản trị hợp lệ', async ({
    loginPage,
    layoutPage,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(ENV.accounts.admin.user, ENV.accounts.admin.pass());
    await loginPage.expectLeftLogin();

    const err = await loginPage.visibleErrorText();
    expect(err, `không được có thông báo lỗi: ${err}`).toBe('');

    await layoutPage.gotoHome();
    await layoutPage.expectAdminShell();
    const me = await layoutPage.currentUserFromApi();
    expect(me.userName?.toLowerCase()).toBe(ENV.accounts.admin.user.toLowerCase());
    expect(page.url()).not.toMatch(/\/Account\/Login/i);
  });

  test('A_DN_108 Đăng nhập thành công bằng tài khoản nhóm MTTQ cấp tỉnh', async ({
    loginPage,
    layoutPage,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(ENV.accounts.mttqTinh.user, ENV.accounts.mttqTinh.pass());
    await loginPage.expectLeftLogin();

    const err = await loginPage.visibleErrorText();
    expect(err, `không được có thông báo lỗi: ${err}`).toBe('');

    await layoutPage.gotoHome();
    await layoutPage.expectAdminShell();
    const me = await layoutPage.currentUserFromApi();
    expect(me.userName?.toLowerCase()).toBe(ENV.accounts.mttqTinh.user.toLowerCase());
    expect(page.url()).not.toMatch(/\/Account\/Login/i);
  });
});
