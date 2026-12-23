/**
 * Thư viện chạy CHỈ ĐỌC trên prod. Mật khẩu lấy từ env PROD_USER / PROD_PASS.
 * Mọi request POST/PUT/PATCH/DELETE bị chặn tại trình duyệt, trừ luồng đăng nhập.
 */
import { chromium } from 'playwright';

export const BASE = 'https://diemdanhqc.langson.edu.vn';

const AUTH_ALLOW = [/\/connect\/token/i, /\/Account\/Login/i, /\/connect\/authorize/i, /\/hubs\/[^/]+\/negotiate/i];

export async function openSession() {
  const user = process.env.PROD_USER;
  const pass = process.env.PROD_PASS;
  if (!user || !pass) throw new Error('Thiếu PROD_USER / PROD_PASS');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
  const blocked = [];
  await context.route('**/*', (route) => {
    const req = route.request();
    const m = req.method();
    if (['GET', 'HEAD', 'OPTIONS'].includes(m) || AUTH_ALLOW.some((re) => re.test(req.url()))) {
      return route.continue();
    }
    blocked.push(`${m} ${req.url().split('?')[0]}`);
    return route.abort();
  });
  const page = await context.newPage();
  return { browser, context, page, blocked, user, pass };
}

export async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2500);
  const userBox = page.locator('#LoginInput_UserNameOrEmailAddress, input[name="username"], input[autocomplete="username"], input[type="text"]').first();
  if (!(await userBox.isVisible().catch(() => false))) {
    await page.getByText(/^\s*Đăng nhập\s*$/).first().click({ timeout: 10000 });
    await userBox.waitFor({ state: 'visible', timeout: 30000 });
  }
  await userBox.fill(user);
  await page.locator('input[type="password"]').first().fill(pass);
  await page.locator('input[type="password"]').first().press('Enter');
  await page.waitForTimeout(6000);
}

export const text = (page) =>
  page.evaluate(() => (document.body?.innerText || '').replace(/[ \t]+/g, ' ').trim());

/** Che dữ liệu cá nhân trước khi chụp (D-04). */
export async function maskedShot(page, path) {
  await page.addStyleTag({
    content: 'tbody td, .ant-table-cell:not(th), header .ant-dropdown-trigger, [class*="user-name"], [class*="timeline"], [class*="event"] li { filter: blur(6px) !important; }',
  }).catch(() => {});
  await page.screenshot({ path });
}
