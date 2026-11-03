import fs from 'node:fs';
import path from 'node:path';
import { test, expect, ENV } from '../../fixtures/mttq.fixture';

const lookupBridge = path.resolve(__dirname, '../../.auth/last-lookup-code.json');

test.describe('W1 · Cổng dân main-path', () => {
  test('A_DC_01 Mở dashboard công khai — thấy bảng hồ sơ', async ({ publicHomePage }) => {
    await publicHomePage.goto();
    await publicHomePage.expectDashboardReady();
  });

  test('A_GUI_01 Đã login công dân — mở form gửi kiến nghị', async ({
    loginAs,
    publicSubmitPage,
  }) => {
    await loginAs('citizen');
    await publicSubmitPage.goto();
    await publicSubmitPage.expectFormVisible();
  });

  test('A_GUI_02 Gửi kiến nghị thành công — mã tra cứu', async ({
    loginAs,
    publicSubmitPage,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần MTTQ_ALLOW_CREATE=1');
    test.setTimeout(120_000);
    await loginAs('citizen');
    await publicSubmitPage.goto();
    await publicSubmitPage.expectFormVisible();
    if (await publicSubmitPage.hasCaptcha()) {
      test.skip(
        ENV.captchaMode !== 'interactive',
        'Form có CAPTCHA ảnh — đặt MTTQ_CAPTCHA_MODE=interactive để chạy tay, hoặc bỏ qua A_GUI_02',
      );
    }
    const res = await publicSubmitPage.submitQaAutotest('W1');
    expect(res.maTraCuu, `không có mã TC. Text: ${res.pageText.slice(0, 300)}`).toBeTruthy();
    fs.mkdirSync(path.dirname(lookupBridge), { recursive: true });
    fs.writeFileSync(lookupBridge, JSON.stringify({ maTraCuu: res.maTraCuu }, null, 2));
  });

  test('A_TR_01 Tra cứu hồ sơ theo mã', async ({
    loginAs,
    createManualPage,
    petitionDetailPage,
    publicLookupPage,
    page,
  }) => {
    let code = '';
    if (fs.existsSync(lookupBridge)) {
      code = (JSON.parse(fs.readFileSync(lookupBridge, 'utf8')) as { maTraCuu?: string }).maTraCuu || '';
    }
    if (!code && ENV.allowCreate) {
      test.setTimeout(120_000);
      await loginAs('mttqTinh');
      await createManualPage.goto();
      const created = await createManualPage.createQaAutotest('W1-TR', 'tinh');
      await petitionDetailPage.goto(created.petitionId);
      const body = await page.locator('body').innerText();
      code = body.match(ENV.regex.maTraCuu)?.[0] || '';
      // fallback: tra cứu bằng mã hồ sơ nội bộ nếu chưa có TC
      if (!code && created.maHoSo) code = created.maHoSo;
    }
    test.skip(!code, 'Chưa có mã tra cứu (chạy A_GUI_02 hoặc MTTQ_ALLOW_CREATE=1)');

    await page.context().clearCookies();
    await publicLookupPage.goto();
    const text = await publicLookupPage.lookup(code);
    expect(text.length).toBeGreaterThan(20);
  });

  test('A_TT_01 Mở danh sách tin tức công khai', async ({ publicStaticPage }) => {
    await publicStaticPage.openAndAssert('/tin-tuc', /tin|bài|kiến nghị/i);
  });

  test('A_HD_01 Mở hướng dẫn sử dụng công khai', async ({ publicStaticPage }) => {
    await publicStaticPage.openAndAssert('/huong-dan', /hướng dẫn|sử dụng|hướng/i);
  });
});
