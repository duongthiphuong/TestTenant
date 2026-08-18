import { Page, Locator, expect } from '@playwright/test';

// Nguồn: qa/ocr-testdata/account.md. SĐT đã được liên kết thủ công vào tài khoản User
// (+84348609376, dạng nội địa 0348609376) để phục vụ AUTH-002/038 — xem hội thoại brainstorm gốc.
export const ACCOUNTS = {
  user: {
    email: 'user_A@example.test',
    phoneLocal: '0348609376',
    phoneIntl: '+84348609376',
    password: '123456',
    displayName: 'Phuong_QC',
  },
  admin: {
    email: 'admin_A@example.test',
    password: '${LUMINA_ADMIN_PASSWORD}',
  },
};

// Endpoint xác nhận thật bằng cách bắt network lúc chạy tay (browser_network_requests):
// POST /api/v1/auth/login — dùng để đếm số request thật sự bắn lên server (case AUTH-003/004/005/008/009/010/011/013/031/039).
export const LOGIN_API_PATH = '/api/v1/auth/login';

export const sel = {
  email: (page: Page) => page.getByTestId('auth-email'),
  password: (page: Page) => page.getByTestId('auth-password'),
  submit: (page: Page) => page.getByTestId('auth-submit'),
  // Không có data-testid/aria-label riêng — dò bằng icon lucide (ổn định hơn class Tailwind sinh tự động).
  passwordToggle: (page: Page) => page.locator('button:has(svg.lucide-eye), button:has(svg.lucide-eye-off)'),
  // PHÁT HIỆN: label "Ghi nhớ tôi" có for=":r...:-form-item" nhưng phần tử mang ID đó chỉ là <div> bọc
  // ngoài — checkbox thật (button[role="checkbox"] + input ẩn) không có id khớp, nên getByLabel() không
  // resolve được (lỗi gắn label thật của app, đáng báo riêng ở case liên quan accessibility). Chọn thẳng
  // vào button[role="checkbox"] — trang login chỉ có đúng 1 checkbox này nên không sợ trùng.
  rememberMeCheckbox: (page: Page) => page.locator('button[role="checkbox"]'),
  userMenuTrigger: (page: Page) => page.getByRole('button', { name: new RegExp(ACCOUNTS.user.displayName) }),
  logoutMenuItem: (page: Page) => page.getByRole('menuitem', { name: 'Đăng xuất' }),
  fieldError: (page: Page, testid: string) =>
    page.locator(`[data-testid="${testid}"]`).locator('xpath=ancestor::div[1]').locator('p, [role="alert"]'),
};

/** Đếm số request POST tới LOGIN_API_PATH bắn ra trong lúc thực hiện `action`. */
export async function countLoginRequests(page: Page, action: () => Promise<void>): Promise<number> {
  let count = 0;
  const handler = (req: import('@playwright/test').Request) => {
    if (req.method() === 'POST' && req.url().includes(LOGIN_API_PATH)) count++;
  };
  page.on('request', handler);
  try {
    await action();
    await page.waitForTimeout(600); // chờ request async (nếu có) kịp bắn ra trước khi đếm
  } finally {
    page.off('request', handler);
  }
  return count;
}

export async function gotoLogin(page: Page) {
  await page.goto('/login-next');
  await expect(sel.email(page)).toBeVisible();
}

export async function fillLoginForm(page: Page, identifier: string, password: string) {
  await sel.email(page).fill(identifier);
  await sel.password(page).fill(password);
}

/** Login thành công bằng tài khoản User thật, trả về sau khi đã ở /portal. */
export async function loginAsUser(page: Page, opts: { remember?: boolean; byPhone?: boolean } = {}) {
  await gotoLogin(page);
  await fillLoginForm(page, opts.byPhone ? ACCOUNTS.user.phoneLocal : ACCOUNTS.user.email, ACCOUNTS.user.password);
  if (opts.remember) await sel.rememberMeCheckbox(page).check();
  await sel.submit(page).click();
  await page.waitForURL('**/portal', { timeout: 8000 });
}

export async function logout(page: Page) {
  await sel.userMenuTrigger(page).click();
  await sel.logoutMenuItem(page).click();
  await page.waitForURL('**/login-next', { timeout: 8000 });
}

export function readAuthStorage(page: Page) {
  return page.evaluate(() => ({
    localStorage: { ...localStorage },
    sessionStorage: { ...sessionStorage },
    cookies: document.cookie,
  }));
}

// ---------------------------------------------------------------------------
// DS — Quản lý bộ dữ liệu (dò DOM thật qua MCP Playwright, không data-testid, dùng role/placeholder)
// ---------------------------------------------------------------------------

export const CREATE_DATASET_API_PATH = '/api/v1/datasets'; // xác nhận qua browser_network_requests lúc dò tay (DS-002)
export const dsSel = {
  gotoList: async (page: Page) => {
    await page.goto('/portal/thu-muc');
    await expect(page.getByRole('button', { name: 'Tạo bộ dữ liệu' })).toBeVisible();
  },
  createButton: (page: Page) => page.getByRole('button', { name: 'Tạo bộ dữ liệu' }),
  nameInput: (page: Page) => page.getByPlaceholder('Ví dụ: Tài liệu nhân sự'),
  descInput: (page: Page) => page.getByPlaceholder('Mô tả ngắn gọn về bộ dữ liệu này...'),
  saveCreateButton: (page: Page) => page.getByRole('button', { name: 'Tạo', exact: true }),
  saveConfigButton: (page: Page) => page.getByRole('button', { name: 'Lưu', exact: true }),
  cancelButton: (page: Page) => page.getByRole('button', { name: 'Hủy', exact: true }),
  closeDialogButton: (page: Page) => page.getByRole('button', { name: 'Đóng' }),
  datasetCard: (page: Page, name: string) =>
    page.locator('div.cursor-pointer', { hasText: name }).filter({ hasText: name }).first(),
  // "..." trên card không có tên/aria-label riêng — mỗi card có đúng 1 button ẩn danh, dùng locator tương đối.
  cardMenuButton: (page: Page, name: string) =>
    page.locator('div.cursor-pointer', { has: page.getByText(name, { exact: true }) }).locator('button').first(),
  menuConfig: (page: Page) => page.getByRole('menuitem', { name: 'Cấu hình' }),
  menuShare: (page: Page) => page.getByRole('menuitem', { name: 'Chia sẻ' }),
  menuDelete: (page: Page) => page.getByRole('menuitem', { name: 'Xóa' }),
  // Trang chi tiết bộ dữ liệu
  dropzone: (page: Page) => page.locator('input[type="file"]'),
  backButton: (page: Page) => page.getByRole('button', { name: 'Quay lại danh sách' }),
  emptyDocsHeading: (page: Page) => page.getByRole('heading', { name: 'Chưa có tài liệu' }),
};

export async function createDataset(page: Page, name: string, opts: { description?: string } = {}) {
  await dsSel.gotoList(page);
  await dsSel.createButton(page).click();
  await dsSel.nameInput(page).fill(name);
  if (opts.description) await dsSel.descInput(page).fill(opts.description);
  await dsSel.saveCreateButton(page).click();
}

/** Mở trang chi tiết 1 bộ dữ liệu theo tên (đang đứng ở /portal/thu-muc). */
export async function openDataset(page: Page, name: string) {
  await dsSel.datasetCard(page, name).click();
  await page.waitForURL('**/portal/thu-muc/**', { timeout: 8000 });
}

/** Xóa 1 bộ dữ liệu qua menu "...", tự động accept native confirm(). accept=false để test hủy (DS-014). */
export async function deleteDataset(page: Page, name: string, accept: boolean) {
  page.once('dialog', d => d[accept ? 'accept' : 'dismiss']());
  await dsSel.cardMenuButton(page, name).click();
  await dsSel.menuDelete(page).click();
  await page.waitForTimeout(500);
}

