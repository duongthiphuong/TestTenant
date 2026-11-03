import { test, expect, ENV } from '../../fixtures/mttq.fixture';

async function expectPetitionsOk(
  loginAs: (a: keyof typeof ENV.accounts) => Promise<void>,
  alias: keyof typeof ENV.accounts,
  petitionsListPage: { goto: () => Promise<void>; expectReady: () => Promise<void> },
) {
  await loginAs(alias);
  await petitionsListPage.goto();
  await petitionsListPage.expectReady();
}

test.describe('W4 · Phân quyền cổng (main-path)', () => {
  test('A_PQ_01 Ban tỉnh — vào được Hồ sơ kiến nghị', async ({ loginAs, petitionsListPage }) => {
    await expectPetitionsOk(loginAs, 'banTinh', petitionsListPage);
  });

  test('A_PQ_02 MTTQ tỉnh — Hồ sơ + CreateManual', async ({
    loginAs,
    petitionsListPage,
    createManualPage,
  }) => {
    await expectPetitionsOk(loginAs, 'mttqTinh', petitionsListPage);
    await createManualPage.goto();
    await expect(createManualPage.senderName).toBeVisible({ timeout: 20_000 });
  });

  test('A_PQ_03 HĐND tỉnh — vào được Hồ sơ kiến nghị', async ({ loginAs, petitionsListPage }) => {
    await expectPetitionsOk(loginAs, 'hdndTinh', petitionsListPage);
  });

  test('A_PQ_04 UBND tỉnh — vào được Hồ sơ kiến nghị', async ({ loginAs, petitionsListPage }) => {
    await expectPetitionsOk(loginAs, 'ubndTinh', petitionsListPage);
  });

  test('A_PQ_05 Viewer tỉnh — Hồ sơ OK; Edit QT bị chặn', async ({
    loginAs,
    petitionsListPage,
    page,
  }) => {
    await expectPetitionsOk(loginAs, 'viewerTinh', petitionsListPage);
    await page.goto(ENV.routes.workflowEdit('QT_TINH'), { waitUntil: 'domcontentloaded' });
    const url = page.url();
    const denied =
      /AccessDenied|Account\/Login|httpStatusCode=40[13]/i.test(url) ||
      /AccessDenied|không có quyền|forbidden/i.test(await page.locator('body').innerText());
    // Viewer có thể bị đẩy về Home thay vì AccessDenied — không được ở màn Edit có nút Lưu nháp
    const hasSaveDraft = await page.getByRole('button', { name: /Lưu nháp|Xuất bản|Lưu/i }).count();
    expect(
      denied || hasSaveDraft === 0 || !/WorkflowConfig\/Edit/i.test(url),
      `Viewer không được edit QT_TINH. url=${url} saveBtns=${hasSaveDraft}`,
    ).toBeTruthy();
  });
});
