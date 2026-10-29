'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const ACCOUNT_MD = path.join(ROOT, 'account.md');
const BASE = 'https://lumina.qctechnology.vn';
const OUT_DIR = path.join(ROOT, 'results', 'probe-cnh-mauword');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

function parseAccount(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  let section = null;
  const acc = { user: {}, admin: {} };
  for (const line of text.split('\n')) {
    const l = line.trim();
    if (!l || l.startsWith('#')) continue;
    if (l.toLowerCase().startsWith('admin:')) { section = 'admin'; continue; }
    if (l.toLowerCase().startsWith('user:')) { section = 'user'; continue; }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i);
    if (!m || !section) continue;
    const val = m[2].replace(/^<|>$/g, '').trim();
    if (m[1].toLowerCase() === 'email') acc[section].email = val;
    else acc[section].password = val;
  }
  return acc;
}

async function login(page, email, password) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.getByTestId('auth-email').waitFor({ state: 'visible', timeout: 30000 });
  await page.getByTestId('auth-email').fill(email);
  await page.getByTestId('auth-password').fill(password);
  await page.getByTestId('auth-submit').click();
  const han = Date.now() + 45000;
  while (Date.now() < han) {
    await page.waitForTimeout(500);
    const tok = await page
      .evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'))
      .catch(() => null);
    if (tok && !/login/i.test(page.url())) return tok;
  }
  throw new Error(`Đăng nhập thất bại — URL: ${page.url()}`);
}

(async () => {
  const account = parseAccount(ACCOUNT_MD);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('Logging in with user_A (or admin if user_A fails)...');
  let token = null;
  try {
    token = await login(page, account.user.email, account.user.password);
    console.log('Logged in as User');
  } catch (e) {
    console.log('User login failed, trying Admin:', e.message);
    token = await login(page, account.admin.email, account.admin.password);
    console.log('Logged in as Admin');
  }

  // 1. Dò trang https://lumina.qctechnology.vn/danh-muc/mau-word
  console.log('Probing /danh-muc/mau-word...');
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT_DIR, '01-danh-muc-mau-word.png'), fullPage: true });

  const wordPageText = await page.locator('body').innerText().catch(() => '');
  console.log('Word Page Title/Text preview:', wordPageText.slice(0, 300).replace(/\n+/g, ' '));

  // Lấy các buttons / inputs trên trang mẫu word
  const buttonsOnWordPage = await page.$$eval('button, a, input', els => els.map(e => ({
    tag: e.tagName,
    text: (e.innerText || e.placeholder || e.value || '').trim(),
    href: e.href || null,
    testId: e.getAttribute('data-testid') || null,
    ariaLabel: e.getAttribute('aria-label') || null
  })).filter(x => x.text || x.ariaLabel || x.testId));
  console.log('Controls on Word Page:', JSON.stringify(buttonsOnWordPage.slice(0, 15), null, 2));

  // 2. Tìm tất cả các link/menu trên thanh điều hướng hoặc toàn trang
  const allLinks = await page.$$eval('a[href]', els => els.map(e => ({
    text: (e.innerText || '').trim().replace(/\n+/g, ' '),
    href: e.href
  })));
  console.log('All links found:', JSON.stringify(allLinks, null, 2));

  // 3. Dò tìm màn hình thông tin cá nhân / hồ sơ / cài đặt / trợ lý
  // Thử tìm các selector liên quan đến profile, avatar, menu người dùng
  const avatarElements = await page.$$eval('[class*="avatar"], [class*="user"], [class*="profile"], [data-testid*="user"], [data-testid*="profile"], [data-testid*="avatar"]', els => els.map(e => ({
    tag: e.tagName,
    className: e.className,
    testId: e.getAttribute('data-testid'),
    text: (e.innerText || '').trim()
  })));
  console.log('Avatar/User elements found:', JSON.stringify(avatarElements.slice(0, 10), null, 2));

  // 4. Click thử vào menu user ở góc trên bên phải nếu có
  console.log('Clicking user menu / profile dropdown...');
  const userMenuBtn = page.locator('header [class*="avatar"], header button, [class*="header"] [class*="user"]').last();
  if (await userMenuBtn.count() > 0) {
    await userMenuBtn.click().catch(() => {});
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT_DIR, '02-after-user-click.png'), fullPage: true });
    const dropdownText = await page.locator('body').innerText().catch(() => '');
    console.log('Dropdown / Body text after user click preview:', dropdownText.slice(0, 400).replace(/\n+/g, ' '));
  }

  // 5. Thử các route có thể có về profile/cài đặt/cá nhân hóa/trợ lý
  const candidateRoutes = [
    '/thong-tin-ca-nhan',
    '/ho-so',
    '/cai-dat',
    '/tai-khoan',
    '/profile',
    '/user/profile',
    '/settings',
    '/ca-nhan-hoa',
    '/tro-ly',
    '/danh-muc',
    '/quan-tri',
    '/quan-ly-nguoi-dung'
  ];

  for (const route of candidateRoutes) {
    try {
      const resp = await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle', timeout: 15000 });
      const currentUrl = page.url();
      const status = resp ? resp.status() : 'no-resp';
      const bodyText = (await page.locator('body').innerText().catch(() => '')).replace(/\n+/g, ' ').slice(0, 200);
      console.log(`Route [${route}] -> URL: ${currentUrl} (Status: ${status}) | Text: ${bodyText}`);
      if (!currentUrl.includes('/404') && !bodyText.includes('404') && !bodyText.includes('Không tìm thấy')) {
        const cleanName = route.replace(/[^a-zA-Z0-9]/g, '_');
        await page.screenshot({ path: path.join(OUT_DIR, `route${cleanName}.png`), fullPage: true });
      }
    } catch (e) {
      console.log(`Route [${route}] error:`, e.message);
    }
  }

  // 6. Kiểm tra các API GET /api/v1/users/me và các API profile khác
  console.log('Probing API /api/v1/users/me...');
  const meRes = await page.request.get(`${BASE}/api/v1/users/me`, {
    headers: { Authorization: token.startsWith('Bearer') ? token : `Bearer ${token}` }
  });
  const meData = await meRes.json().catch(() => ({}));
  console.log('API /api/v1/users/me response keys:', Object.keys(meData?.data || {}));
  console.log('API /api/v1/users/me data:', JSON.stringify(meData?.data || {}, null, 2));

  // Kiểm tra xem có API trợ lý / cài đặt nào khác không
  const assistantRes = await page.request.get(`${BASE}/api/v1/chats?page=1&page_size=10`, {
    headers: { Authorization: token.startsWith('Bearer') ? token : `Bearer ${token}` }
  });
  const chatsData = await assistantRes.json().catch(() => ({}));
  console.log('Chats/Assistants list API sample:', JSON.stringify(chatsData?.data?.[0] || {}, null, 2));

  await browser.close();
  console.log('Done probing!');
})().catch(e => {
  console.error('Fatal probe error:', e);
  process.exit(1);
});
