/** Lấy access_token qua SPA → Account/Login → localStorage oidc.user:* → .env.local */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(dir, '.env.local');
const accountPath = path.resolve(dir, '..', '..', 'account.md');
const accountText = fs.readFileSync(accountPath, 'utf8');

function cred(alias) {
  const re = new RegExp(
    alias + '(?:\\s*\\([^)]*\\))?\\s*:\\s*\\n\\s*Email:\\s*([^\\n]+)\\s*\\n\\s*Password:\\s*([^\\n]+)',
  );
  const m = accountText.match(re);
  if (!m) throw new Error('missing ' + alias + ' in account.md');
  return { email: m[1].trim(), password: m[2].trim() };
}

async function readOidcToken(page) {
  return page.evaluate(() => {
    for (let j = 0; j < localStorage.length; j++) {
      const k = localStorage.key(j);
      if (k && k.startsWith('oidc.user:')) {
        try {
          const o = JSON.parse(localStorage.getItem(k));
          if (o && o.access_token) return o.access_token;
        } catch {
          /* */
        }
      }
    }
    return null;
  });
}

async function loginGetToken(email, password) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  page.setDefaultTimeout(90000);

  await page.goto('https://mymeeting.vn/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /dùng thử ngay|bắt đầu/i }).first().click();
  await page.waitForURL(/Account\/Login|connect\/authorize/i, { timeout: 60000 });

  await page.fill('#LoginInput_UserNameOrEmailAddress', email);
  await page.fill('#LoginInput_Password', password);
  await page.locator('button[type=submit]').click();

  // OAuth callback → dashboard
  await page.waitForURL(/mymeeting\.vn(\/|$|\/dashboard|\/auth\/callback)/i, { timeout: 90000 });

  for (let i = 0; i < 45; i++) {
    // đảm bảo đang ở origin SPA
    if (!page.url().includes('mymeeting.vn') || page.url().includes(':8443')) {
      await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded' }).catch(() => {});
    }
    const tok = await readOidcToken(page);
    if (tok) {
      await browser.close();
      return tok;
    }
    await page.waitForTimeout(1000);
  }

  const url = page.url();
  const keys = await page.evaluate(() =>
    Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)),
  );
  await page.screenshot({ path: path.join(dir, 'login-debug-fail.png'), fullPage: true });
  await browser.close();
  throw new Error('no token. url=' + url + ' keys=' + JSON.stringify(keys));
}

function decodeMeta(accessToken) {
  const payload = JSON.parse(Buffer.from(accessToken.split('.')[1], 'base64url').toString());
  return {
    email: payload.email,
    exp: new Date(payload.exp * 1000).toISOString(),
    left: payload.exp - Math.floor(Date.now() / 1000),
  };
}

const users = {
  ACCESS_TOKEN: cred('user_QC'),
  ACCESS_TOKEN_DEV: cred('user_DEV'),
};

const existing = Object.fromEntries(
  fs
    .readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i), l.slice(i + 1)];
    }),
);

for (const [envKey, u] of Object.entries(users)) {
  process.stdout.write('Login ' + u.email + ' ... ');
  const tok = await loginGetToken(u.email, u.password);
  existing[envKey] = tok;
  const meta = decodeMeta(tok);
  console.log('OK email=' + meta.email + ' exp=' + meta.exp + ' leftSec=' + meta.left);
}

const lines = [
  '# Token — lấy ' + new Date().toISOString() + ' qua Playwright SPA → oidc.user localStorage',
  'ACCESS_TOKEN_DEV=' + existing.ACCESS_TOKEN_DEV,
  'BASE_URL=' + (existing.BASE_URL || 'https://mymeeting.vn'),
  'ACCESS_TOKEN=' + existing.ACCESS_TOKEN,
];
fs.writeFileSync(envPath, lines.join('\n') + '\n', 'utf8');
console.log('Wrote .env.local');
