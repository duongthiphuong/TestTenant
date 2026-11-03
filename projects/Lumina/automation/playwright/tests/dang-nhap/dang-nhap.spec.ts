import { test, expect, ENV } from '../../fixtures/lumina.fixture';
import { DatasetsPage } from '../../pages/datasets.page';
import { AssistantsPage } from '../../pages/assistants.page';

/**
 * W0 — đăng nhập: happy + negative/toast + e2e.
 */

test.describe('W0 · Đăng nhập', () => {
  test.beforeAll(() => {
    // eslint-disable-next-line no-console
    console.log(
      `[E-02] run W0 · BASE=${ENV.BASE_URL} · TARGET=${ENV.TARGET_DU_KIEN} · ${new Date().toISOString()}`,
    );
  });

  test('A_DN_01 Đăng nhập thành công bằng tài khoản Admin', async ({
    loginPage,
    appShell,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(ENV.accounts.admin.email(), ENV.accounts.admin.pass());
    await loginPage.expectLeftLogin();
    expect(await loginPage.authToken()).toBeTruthy();
    expect(page.url()).not.toMatch(/login/i);
    await appShell.gotoChatList();
    await appShell.expectLoggedInShell();
  });

  test('A_DN_02 Đăng nhập thành công bằng tài khoản User', async ({
    loginPage,
    appShell,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(ENV.accounts.user.email(), ENV.accounts.user.pass());
    await loginPage.expectLeftLogin();
    expect(await loginPage.authToken()).toBeTruthy();
    await appShell.gotoChatList();
    await appShell.expectLoggedInShell();
    expect(page.url()).toMatch(/tro-chuyen/i);
  });

  test('A_DN_03 Email không tồn tại — toast lỗi, không vào app', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login('qa.khong.ton.tai.lumina@example.test', 'Abc@12345Lum');
    const fb = await loginPage.expectLoginRejected();
    test.info().annotations.push({ type: 'note', description: `feedback=${fb}` });
    expect(page.url()).toMatch(/login/i);
    expect(fb.length, 'phải có tín hiệu lỗi hoặc chặn').toBeGreaterThan(0);
  });

  test('A_DN_04 Email User + mật khẩu sai — toast lỗi', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login(ENV.accounts.user.email(), 'SaiMatKhau@Lum99');
    const fb = await loginPage.expectLoginRejected();
    test.info().annotations.push({ type: 'note', description: `feedback=${fb}` });
    expect(page.url()).toMatch(/login/i);
    if (/khóa|locked|disabled/i.test(fb)) {
      test.info().annotations.push({ type: 'blocked', description: 'UI báo khóa TK — dừng theo Q' });
    }
    expect(fb.length).toBeGreaterThan(0);
  });

  test('A_DN_05 Để trống email — bị chặn', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.password.fill('Anything1');
    await loginPage.email.fill('');
    await loginPage.submit.click();
    const fb = await loginPage.expectLoginRejected(8_000);
    test.info().annotations.push({ type: 'note', description: `feedback=${fb}` });
    expect(fb.length).toBeGreaterThan(0);
  });

  test('A_DN_06 Để trống mật khẩu — bị chặn', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.email.fill(ENV.accounts.user.email());
    await loginPage.password.fill('');
    await loginPage.submit.click();
    const fb = await loginPage.expectLoginRejected(8_000);
    test.info().annotations.push({ type: 'note', description: `feedback=${fb}` });
    expect(fb.length).toBeGreaterThan(0);
  });

  test('A_DN_07 Để trống cả email và mật khẩu — bị chặn', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.email.fill('');
    await loginPage.password.fill('');
    await loginPage.submit.click();
    const fb = await loginPage.expectLoginRejected(8_000);
    test.info().annotations.push({ type: 'note', description: `feedback=${fb}` });
    expect(fb.length).toBeGreaterThan(0);
  });

  test('A_DN_08 Email chỉ khoảng trắng — không đăng nhập được', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.email.fill('   ');
    await loginPage.password.fill('Anything1');
    await loginPage.submit.click();
    const fb = await loginPage.expectLoginRejected(8_000);
    test.info().annotations.push({ type: 'note', description: `feedback=${fb}` });
    expect(fb.length).toBeGreaterThan(0);
  });

  test('A_DN_E2E_01 login User → trang-chu → thu-muc → tro-chuyen', async ({
    loginPage,
    appShell,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(ENV.accounts.user.email(), ENV.accounts.user.pass());
    await loginPage.expectLeftLogin();

    await appShell.gotoHome();
    await appShell.expectLoggedInShell();
    expect(page.url()).not.toMatch(/login/i);

    const ds = new DatasetsPage(page);
    await ds.gotoList();
    await ds.expectListShell();

    const asst = new AssistantsPage(page);
    await asst.gotoList();
    await asst.expectListShell();
  });

  test('A_DN_E2E_02 sai MK (toast) rồi sửa đúng — vào app', async ({
    loginPage,
    appShell,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(ENV.accounts.user.email(), 'SaiMatKhau@Lum99');
    const fb = await loginPage.expectLoginRejected();
    test.info().annotations.push({ type: 'note', description: `failFeedback=${fb}` });

    await loginPage.password.fill(ENV.accounts.user.pass());
    await loginPage.submit.click();
    await loginPage.expectLeftLogin();
    expect(await loginPage.authToken()).toBeTruthy();
    await appShell.gotoChatList();
    await appShell.expectLoggedInShell();
    expect(page.url()).toMatch(/tro-chuyen/i);
  });
});
