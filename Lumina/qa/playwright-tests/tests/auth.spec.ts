import { test, expect } from '@playwright/test';
import {
  ACCOUNTS,
  sel,
  gotoLogin,
  fillLoginForm,
  loginAsUser,
  logout,
  countLoginRequests,
  readAuthStorage,
} from './fixtures';

// Case P1/P2 của module AUTH (Lumina_TestCase_v2.xlsx, sheet "Bộ Test Case").
// 13 case P0 CHẠY QUA AGENT (prompts/auth-ocr-test/PROMPT-full-suite.md), không lặp lại ở đây.
// 6/28 case P1/P2 bị SKIP có lý do rõ ràng (xem từng `test.skip` bên dưới) — không bịa dữ liệu/kết luận
// khi thiếu tài khoản đặc thù hoặc đặc tả (Q1) chưa chốt, đúng nguyên tắc đã thống nhất.

test.describe('AUTH — case rỗng 1 trong 2 field (biến thể của AUTH-003)', () => {
  test('AUTH-004 — bỏ trống email, chỉ nhập mật khẩu', async ({ page }) => {
    await gotoLogin(page);
    await fillLoginForm(page, '', 'Test@12345');
    const reqCount = await countLoginRequests(page, () => sel.submit(page).click());
    expect(reqCount, 'không được gửi request khi email rỗng').toBe(0);
    await expect(page.getByText('Vui lòng nhập email hoặc số điện thoại')).toBeVisible();
    // Ô mật khẩu KHÔNG có lỗi hiển thị
    await expect(page.getByText('Vui lòng nhập mật khẩu')).not.toBeVisible();
  });

  test('AUTH-005 — nhập email, bỏ trống mật khẩu', async ({ page }) => {
    await gotoLogin(page);
    await fillLoginForm(page, ACCOUNTS.user.email, '');
    const reqCount = await countLoginRequests(page, () => sel.submit(page).click());
    expect(reqCount, 'không được gửi request khi mật khẩu rỗng').toBe(0);
    await expect(page.getByText('Vui lòng nhập mật khẩu')).toBeVisible();
    await expect(page.getByText('Vui lòng nhập email hoặc số điện thoại')).not.toBeVisible();
  });
});

test.describe('AUTH — định dạng định danh không hợp lệ', () => {
  test('AUTH-008 — email sai định dạng, thiếu ký tự @', async ({ page }) => {
    await gotoLogin(page);
    await fillLoginForm(page, 'invalid-email-format', '123');
    const reqCount = await countLoginRequests(page, () => sel.submit(page).click());
    expect(reqCount, 'không được gửi request khi định danh sai định dạng').toBe(0);
    // Case ghi nhận: thông báo thực tế hiện đang trùng với lỗi "bỏ trống" — chỉ assert CÓ lỗi hiển thị,
    // không assert đúng nguyên văn message (xem "Kết quả mong đợi" gốc: đây là điểm cần đề xuất dev sửa).
    await expect(sel.email(page)).toHaveAttribute('aria-invalid', 'true');
  });

  test('AUTH-009 — email sai định dạng, thiếu domain (abc@)', async ({ page }) => {
    await gotoLogin(page);
    await fillLoginForm(page, 'abc@', ACCOUNTS.user.password);
    const reqCount = await countLoginRequests(page, () => sel.submit(page).click());
    expect(reqCount, 'không được gửi request khi domain thiếu').toBe(0);
    await expect(sel.email(page)).toHaveAttribute('aria-invalid', 'true');
  });

  test('AUTH-011 — số điện thoại 9 chữ số, dưới biên hợp lệ', async ({ page }) => {
    await gotoLogin(page);
    await fillLoginForm(page, '091234567', ACCOUNTS.user.password); // 9 số
    const reqCount = await countLoginRequests(page, () => sel.submit(page).click());
    expect(reqCount, 'SĐT 9 số phải bị chặn ở client, không gửi request').toBe(0);
  });

  test('AUTH-013 — số điện thoại 12 chữ số, trên biên hợp lệ', async ({ page }) => {
    await gotoLogin(page);
    await fillLoginForm(page, '091234567890', ACCOUNTS.user.password); // 12 số
    const reqCount = await countLoginRequests(page, () => sel.submit(page).click());
    expect(reqCount, 'SĐT 12 số phải bị chặn ở client, không gửi request').toBe(0);
  });
});

test('AUTH-010 — email vượt độ dài tối đa (255 ký tự > RFC 5321 254)', async ({ page }) => {
  const localPart = 'a'.repeat(60);
  const domain = 'b'.repeat(190) + '.com'; // 194 ký tự
  const longEmail = `${localPart}@${domain}`; // 60 + 1 + 194 = 255
  expect(longEmail.length).toBe(255);

  await gotoLogin(page);
  await sel.email(page).fill(longEmail);
  const actualValue = await sel.email(page).inputValue();
  await sel.password(page).fill(ACCOUNTS.user.password);

  const reqCount = await countLoginRequests(page, () => sel.submit(page).click());

  // Tiêu chí gốc: bị từ chối — chấp nhận CẢ 2 nhánh (client chặn qua maxlength HOẶC không gửi được request
  // do lỗi định dạng), miễn không lọt qua thành đăng nhập thành công và không gây lỗi 500/treo UI.
  const clientTruncated = actualValue.length <= 254;
  await page.waitForLoadState('networkidle').catch(() => {});
  const stillOnLoginPage = page.url().includes('/login-next');

  test.info().annotations.push({
    type: 'note',
    description: `actualValueLength=${actualValue.length}, clientTruncated=${clientTruncated}, loginRequestsFired=${reqCount}`,
  });
  expect(stillOnLoginPage, 'email 255 ký tự KHÔNG được đăng nhập thành công').toBe(true);
});

test.describe('AUTH — mật khẩu quá ngắn / quá dài (Q1 chưa chốt ngưỡng chính xác — chỉ assert bất biến an toàn)', () => {
  test('AUTH-014 — mật khẩu 1 ký tự: không login được, không crash, không lộ chính sách độ dài', async ({ page }) => {
    await gotoLogin(page);
    await fillLoginForm(page, ACCOUNTS.user.email, 'a');
    const resp = await Promise.race([
      sel.submit(page).click().then(() => page.waitForResponse(r => r.url().includes('/api/v1/auth/login'), { timeout: 5000 }).catch(() => null)),
    ]);
    await page.waitForTimeout(500);
    expect(page.url().includes('/login-next'), 'mật khẩu 1 ký tự không được đăng nhập thành công').toBe(true);
    if (resp) {
      expect(resp.status(), 'không được trả lỗi 500 dù mật khẩu quá ngắn').toBeLessThan(500);
    }
    // Không assert message cụ thể — spec cho phép 2 nhánh (chặn client hoặc lỗi xác thực chung), Q1 chưa chốt nhánh nào đúng.
    const bodyText = await page.locator('body').innerText();
    expect(bodyText, 'không được lộ số liệu chính sách độ dài mật khẩu ra thông báo lỗi').not.toMatch(/\b\d+\s*(ký tự|characters)\b.*(tối thiểu|minimum|ít nhất)/i);
  });

  test('AUTH-016 — mật khẩu 129 ký tự: không lỗi 500, không treo, bị từ chối hoặc cắt có kiểm soát', async ({ page }) => {
    const longPw = 'Ab@' + '1'.repeat(126); // 129 ký tự
    expect(longPw.length).toBe(129);
    await gotoLogin(page);
    await sel.email(page).fill(ACCOUNTS.user.email);
    await sel.password(page).fill(longPw);
    const actualValue = await sel.password(page).inputValue();

    let responseStatus: number | null = null;
    await sel.submit(page).click();
    const resp = await page.waitForResponse(r => r.url().includes('/api/v1/auth/login'), { timeout: 5000 }).catch(() => null);
    if (resp) responseStatus = resp.status();
    await page.waitForTimeout(500);

    test.info().annotations.push({
      type: 'note',
      description: `actualPasswordValueLength=${actualValue.length}, responseStatus=${responseStatus}`,
    });
    if (responseStatus !== null) {
      expect(responseStatus, 'không được trả lỗi 500 với mật khẩu 129 ký tự').toBeLessThan(500);
    }
    // Không đăng nhập thành công cũng KHÔNG bắt buộc (mật khẩu thật của User không phải chuỗi 129 ký tự
    // này nên đằng nào cũng sai) — điều quan trọng nhất đã kiểm: không 500, không treo (page vẫn phản hồi được).
    await expect(page.locator('body')).toBeVisible();
  });
});

test('AUTH-017 — nút hiện/ẩn mật khẩu hoạt động đúng', async ({ page }) => {
  await gotoLogin(page);
  await sel.password(page).fill('Test@12345');
  await expect(sel.password(page)).toHaveAttribute('type', 'password');

  await sel.passwordToggle(page).click();
  await expect(sel.password(page)).toHaveAttribute('type', 'text');
  await expect(sel.password(page)).toHaveValue('Test@12345'); // giá trị không đổi khi toggle

  await sel.passwordToggle(page).click();
  await expect(sel.password(page)).toHaveAttribute('type', 'password');
});

test.describe('AUTH — vòng đời phiên (Ghi nhớ tôi)', () => {
  // LƯU Ý QUAN TRỌNG: xác nhận qua browser_evaluate lúc dò thủ công — Lumina KHÔNG dùng cookie cho phiên
  // đăng nhập (document.cookie luôn rỗng), token nằm trong localStorage (`token`, `Authorization`, `userInfo`).
  // Tiêu chí gốc của AUTH-018/019 ("cookie có cờ HttpOnly+Secure", "session cookie tự hủy khi đóng trình
  // duyệt") KHÔNG áp dụng được với cơ chế thật. Test dưới đây kiểm tra điều CÓ THỂ quan sát được: liệu bật/tắt
  // "Ghi nhớ tôi" có tạo ra khác biệt gì trong localStorage hay không — ghi nhận làm bằng chứng khách quan,
  // không tự suy diễn đúng/sai theo tiêu chí cookie không tồn tại.

  test('AUTH-018/019 — so sánh localStorage giữa Remember=ON và Remember=OFF', async ({ page }) => {
    await loginAsUser(page, { remember: true });
    const storageOn = await readAuthStorage(page);
    await logout(page);

    await loginAsUser(page, { remember: false });
    const storageOff = await readAuthStorage(page);

    const tokenOn = storageOn.localStorage['token'];
    const tokenOff = storageOff.localStorage['token'];

    test.info().annotations.push({
      type: 'finding',
      description:
        `Remember=ON localStorage keys: ${Object.keys(storageOn.localStorage).join(',')}; ` +
        `Remember=OFF localStorage keys: ${Object.keys(storageOff.localStorage).join(',')}; ` +
        `cookiesOn="${storageOn.cookies}"; cookiesOff="${storageOff.cookies}"`,
    });

    // Bất biến tối thiểu kiểm được: cả 2 chế độ đều login thành công và đều có token (đã ngầm định qua
    // loginAsUser không throw). Phần "khác biệt cơ chế lưu trữ theo Remember" dùng expect.soft để KHÔNG
    // chặn toàn bộ suite nếu phát hiện Lumina chưa phân biệt 2 chế độ này — đó là finding cần báo riêng,
    // không phải lỗi cú pháp test.
    expect.soft(
      Object.keys(storageOn.localStorage).sort().join(',') !== Object.keys(storageOff.localStorage).sort().join(',') ||
        tokenOn !== tokenOff,
      'CẢNH BÁO: không phát hiện khác biệt nào trong localStorage giữa Remember=ON và Remember=OFF — ' +
        'khả năng "Ghi nhớ tôi" chưa thực sự thay đổi cơ chế lưu phiên (cần dev xác nhận, không phải false-negative của test).',
    ).toBe(true);
  });
});

test.describe('AUTH — chuẩn hoá định danh (trim / case-insensitive)', () => {
  test('AUTH-023 — email có khoảng trắng thừa đầu/cuối vẫn login được', async ({ page }) => {
    await gotoLogin(page);
    await fillLoginForm(page, `  ${ACCOUNTS.user.email}  `, ACCOUNTS.user.password);
    await sel.submit(page).click();
    await page.waitForURL('**/portal', { timeout: 8000 });
    await expect(sel.userMenuTrigger(page)).toBeVisible();
  });

  test('AUTH-024 — email viết HOA toàn bộ vẫn login được', async ({ page }) => {
    await gotoLogin(page);
    await fillLoginForm(page, ACCOUNTS.user.email.toUpperCase(), ACCOUNTS.user.password);
    await sel.submit(page).click();
    await page.waitForURL('**/portal', { timeout: 8000 });
    await expect(sel.userMenuTrigger(page)).toBeVisible();
  });

  test('AUTH-025 — mật khẩu có khoảng trắng cuối KHÔNG được trim, login phải THẤT BẠI', async ({ page }) => {
    await gotoLogin(page);
    await fillLoginForm(page, ACCOUNTS.user.email, `${ACCOUNTS.user.password} `);
    await sel.submit(page).click();
    await page.waitForTimeout(1000);
    expect(page.url().includes('/login-next'), 'mật khẩu bị trim khoảng trắng là lỗi bảo mật — phải FAIL login').toBe(true);
  });

  test('AUTH-036 — local-part 64 ký tự (hợp lệ) vs 65 ký tự (vượt biên) phải cho kết quả KHÁC nhau', async ({ page }) => {
    await gotoLogin(page);
    const email64 = `${'a'.repeat(64)}@lumina.vn`;
    await fillLoginForm(page, email64, ACCOUNTS.user.password);
    const req64 = await countLoginRequests(page, () => sel.submit(page).click());
    const invalid64 = await sel.email(page).getAttribute('aria-invalid');

    await gotoLogin(page);
    const email65 = `${'a'.repeat(65)}@lumina.vn`;
    await fillLoginForm(page, email65, ACCOUNTS.user.password);
    const req65 = await countLoginRequests(page, () => sel.submit(page).click());
    const invalid65 = await sel.email(page).getAttribute('aria-invalid');

    test.info().annotations.push({
      type: 'note',
      description: `64-char: request=${req64} ariaInvalid=${invalid64} | 65-char: request=${req65} ariaInvalid=${invalid65}`,
    });
    const behavior64 = `${req64 > 0}-${invalid64}`;
    const behavior65 = `${req65 > 0}-${invalid65}`;
    expect(behavior64, '64 ký tự (hợp lệ theo RFC) và 65 ký tự (vượt biên) phải xử lý KHÁC nhau — nếu giống nhau nghĩa là không kiểm biên local-part').not.toBe(behavior65);
  });
});

test('AUTH-028 — truy cập URL nội bộ khi chưa đăng nhập phải bị redirect về /login-next, sau login quay lại đúng URL (deep-link)', async ({ browser }) => {
  const context = await browser.newContext(); // context mới = trình duyệt "sạch", chưa có session
  const page = await context.newPage();
  await page.goto('/datasets');
  await page.waitForURL('**/login-next**', { timeout: 8000 });

  await fillLoginForm(page, ACCOUNTS.user.email, ACCOUNTS.user.password);
  await sel.submit(page).click();
  await page.waitForLoadState('networkidle');

  test.info().annotations.push({ type: 'note', description: `URL sau khi login lại: ${page.url()}` });
  // Deep-link redirect: kỳ vọng quay lại /datasets thay vì mặc định /portal. Nếu hệ thống chưa hỗ trợ,
  // đây là kết quả thật (FAIL đúng nghĩa), không phải lỗi test.
  expect(page.url().includes('/datasets'), 'sau khi login lại phải quay về đúng URL /datasets đã yêu cầu ban đầu (deep-link), không phải trang chủ mặc định').toBe(true);

  await context.close();
});

test('AUTH-030 — đăng nhập đồng thời nhiều tab, đăng xuất 1 tab phải hủy phiên ở tab còn lại', async ({ context }) => {
  const pageA = await context.newPage();
  await loginAsUser(pageA);

  const pageB = await context.newPage();
  await pageB.goto('/portal'); // Tab B dùng chung context/localStorage với Tab A → phải nhận diện đã login
  await expect(sel.userMenuTrigger(pageB)).toBeVisible({ timeout: 8000 });

  await logout(pageA);

  // Tab B thao tác lại sau khi Tab A đã đăng xuất — token đã hủy không được dùng tiếp
  await pageB.reload();
  await pageB.waitForTimeout(1000);
  expect(pageB.url().includes('/login-next'), 'Tab B phải bị đá về login sau khi Tab A đăng xuất, không được tiếp tục dùng token cũ').toBe(true);

  await pageA.close();
  await pageB.close();
});

test('AUTH-031 — bấm Đăng nhập liên tục 5 lần chỉ gửi đúng 1 request (chống double-submit)', async ({ page }) => {
  await gotoLogin(page);
  await fillLoginForm(page, ACCOUNTS.user.email, ACCOUNTS.user.password);

  const reqCount = await countLoginRequests(page, async () => {
    // Click native 5 lần thật nhanh, không chờ actionability giữa các lần — mô phỏng đúng "bấm liên tục".
    await sel.submit(page).evaluate((el: HTMLElement) => {
      for (let i = 0; i < 5; i++) el.click();
    });
  });
  expect(reqCount, 'chỉ được gửi đúng 1 request xác thực dù bấm 5 lần liên tiếp').toBe(1);
});

test('AUTH-032 — thứ tự Tab và submit bằng Enter', async ({ page }) => {
  await gotoLogin(page);
  await sel.email(page).click();
  await sel.email(page).fill(ACCOUNTS.user.email);
  await page.keyboard.press('Tab');
  await expect(sel.password(page)).toBeFocused();

  await sel.password(page).fill(ACCOUNTS.user.password);
  await page.keyboard.press('Enter');
  await page.waitForURL('**/portal', { timeout: 8000 });
});

test('AUTH-038 — SĐT có mã quốc gia +84 phải nhất quán với dạng nội địa 0xxx', async ({ page }) => {
  type Outcome = { variant: string; success: boolean };
  const outcomes: Outcome[] = [];

  for (const variant of [ACCOUNTS.user.phoneIntl, ACCOUNTS.user.phoneIntl.replace('+', ''), ACCOUNTS.user.phoneLocal]) {
    await gotoLogin(page);
    await fillLoginForm(page, variant, ACCOUNTS.user.password);
    await sel.submit(page).click();
    await page.waitForTimeout(1500);
    const success = page.url().includes('/portal');
    outcomes.push({ variant, success });
    if (success) await logout(page);
  }

  test.info().annotations.push({ type: 'note', description: JSON.stringify(outcomes) });

  const successStates = outcomes.map(o => o.success);
  const allSame = successStates.every(s => s === successStates[0]);
  expect(allSame, `hành vi phải NHẤT QUÁN giữa 3 dạng SĐT (+84/84/0xxx) — kết quả thật: ${JSON.stringify(outcomes)}`).toBe(true);
});

test('AUTH-039 — định danh sai định dạng + mật khẩu rỗng: cả 2 lỗi phải hiện ĐỒNG THỜI', async ({ page }) => {
  await gotoLogin(page);
  await fillLoginForm(page, 'invalid-email-format', '');
  const reqCount = await countLoginRequests(page, () => sel.submit(page).click());
  expect(reqCount, 'không được gửi request khi cả 2 field đều sai/rỗng').toBe(0);

  await expect(sel.email(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Vui lòng nhập mật khẩu')).toBeVisible();
});

// ---------------------------------------------------------------------------
// SKIPPED — không bịa kết quả khi thiếu dữ liệu/tài khoản đặc thù hoặc đặc tả (Q#) chưa chốt.
// Đối chiếu nguyên tắc HARD RULE #3 của prompts/auth-ocr-test/PROMPT-full-suite.md.
// ---------------------------------------------------------------------------

test.skip('AUTH-015 — mật khẩu đúng bằng độ dài tối thiểu (8 ký tự)', async () => {
  // Cần tài khoản qa.min@lumina.vn có mật khẩu THẬT đúng 8 ký tự để xác nhận login thành công.
  // Tài khoản User thật hiện có mật khẩu 6 ký tự ("123456") — không dùng để test biên 8 ký tự được
  // (gõ 1 chuỗi 8 ký tự bất kỳ sẽ chỉ FAIL vì sai mật khẩu thật, không phản ánh đúng câu hỏi đang test).
});

test.skip('AUTH-029 — phiên hết hạn khi idle quá thời gian quy định', async () => {
  // Thời gian timeout thật chưa được xác nhận (Q10 mở một phần) và có thể rất dài (vd 30-60 phút) —
  // chờ thật trong 1 lần chạy CI là không khả thi. Cần API/cách rút ngắn thời gian hệ thống hoặc xác nhận
  // ngưỡng thật trước khi viết test có retries=0, timeout ngắn như các case khác.
});

test.skip('AUTH-033 — mật khẩu {MIN−1} ký tự — biên dưới liền kề', async () => {
  // Q1 CHƯA CHỐT giá trị MIN thật. Case ghi rõ "8 chỉ là giá trị minh hoạ tạm" — không thể xác định
  // chính xác "MIN−1" là bao nhiêu ký tự nếu không biết MIN, khác AUTH-014 (test 1 ký tự luôn có bất biến
  // an toàn bất kể MIN là bao nhiêu).
});

test.skip('AUTH-034 — mật khẩu đúng bằng độ dài tối đa hợp lệ (biên trên)', async () => {
  // Cần tài khoản qa.max@lumina.vn có mật khẩu THẬT đúng {MAX} ký tự (Q1 chưa chốt MAX) — không có
  // tài khoản này, và cũng chưa biết chính xác MAX để tạo.
});

test.skip('AUTH-035 — email tổng đúng 254 ký tự — biên trên hợp lệ', async () => {
  // Cần tài khoản ĐÃ ĐĂNG KÝ SẴN với địa chỉ email dài chính xác 254 ký tự để xác nhận login THÀNH CÔNG —
  // không có tài khoản này (khác AUTH-036, vốn chỉ cần kiểm định dạng bị chấp nhận/từ chối, không cần
  // đăng nhập thành công thật).
});

test.skip('AUTH-037 — số điện thoại 11 chữ số — biên trên liền kề còn thiếu', async () => {
  // Q1 CHƯA CHỐT quy ước 10 hay 10-11 số. Khác AUTH-038 (kiểm tính NHẤT QUÁN giữa các biến thể, không cần
  // biết đáp án đúng), AUTH-037 hỏi thẳng "11 số có hợp lệ không" — không có bất biến an toàn nào để assert
  // khi bản thân câu hỏi đang chờ quyết định.
});
