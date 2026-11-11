'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'https://lumina-qctechnology.ddns.me';
const EMAIL = process.env.LUMINA_EMAIL;
const PASSWORD = process.env.LUMINA_PASSWORD;
const OUT = path.join(__dirname, '..', 'results', '_login-debug');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  console.log('email', EMAIL);
  console.log('passLen', (PASSWORD || '').length, 'lastChar', JSON.stringify((PASSWORD || '').slice(-1)));
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('response', async (r) => {
    if (!r.url().includes('/auth/login')) return;
    const body = await r.text().catch(() => '');
    console.log('LOGIN RESP', r.status(), body.slice(0, 500));
    fs.writeFileSync(path.join(OUT, 'login-resp.txt'), `${r.status()}\n${body}`);
  });
  await page.goto(`${BASE}/login-next`, { waitUntil: 'networkidle', timeout: 90000 }).catch(async () => {
    await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  });
  await page.waitForTimeout(2000);

  // Thử nhiều selector — UI có thể đổi testid
  const emailCandidates = [
    page.getByTestId('auth-email'),
    page.locator('input[type="email"]'),
    page.locator('input[name="email"]'),
    page.locator('input[placeholder*="email" i], input[placeholder*="Email" i], input[placeholder*="tài khoản" i]'),
  ];
  const passCandidates = [
    page.getByTestId('auth-password'),
    page.locator('input[type="password"]'),
  ];
  const submitCandidates = [
    page.getByTestId('auth-submit'),
    page.locator('button[type="submit"]'),
    page.getByRole('button', { name: /đăng nhập|login|sign in/i }),
  ];

  let email = null;
  let pass = null;
  let submit = null;
  for (const c of emailCandidates) {
    if ((await c.count()) > 0) {
      email = c.first();
      break;
    }
  }
  for (const c of passCandidates) {
    if ((await c.count()) > 0) {
      pass = c.first();
      break;
    }
  }
  for (const c of submitCandidates) {
    if ((await c.count()) > 0) {
      submit = c.first();
      break;
    }
  }

  await page.screenshot({ path: path.join(OUT, '01-login.png'), fullPage: true });
  console.log('found', { email: !!email, pass: !!pass, submit: !!submit, url: page.url() });
  fs.writeFileSync(path.join(OUT, 'body.txt'), await page.locator('body').innerText().catch(() => ''));

  if (!email || !pass || !submit) {
    console.log('Thiếu control login');
    await browser.close();
    process.exit(3);
  }

  const passwords = [PASSWORD, process.env.LUMINA_PASSWORD_ALT].filter(Boolean);
  for (const pwd of passwords) {
    console.log('try passLen', pwd.length, 'last', JSON.stringify(pwd.slice(-1)));
    await email.fill('');
    await pass.fill('');
    await email.fill(EMAIL);
    await pass.fill(pwd);
    await page.screenshot({ path: path.join(OUT, `02-filled-${pwd.length}.png`) });
    const respP = page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 25000 }).catch(() => null);
    await submit.click();
    const resp = await respP;
    if (resp) {
      const body = await resp.text().catch(() => '');
      console.log('LOGIN RESP', resp.status(), body.slice(0, 300));
      fs.writeFileSync(path.join(OUT, 'login-resp.txt'), `${resp.status()}\n${body}`);
    }
    await page.waitForTimeout(3000);
    const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
    console.log('token?', !!token, 'url', page.url());
    await page.screenshot({ path: path.join(OUT, '03-after.png'), fullPage: true });
    if (token) {
      console.log('LOGIN_OK');
      await browser.close();
      return;
    }
    // nếu fail, quay lại login
    if (!/login/i.test(page.url())) {
      await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(1500);
    }
  }
  console.log('LOGIN_FAIL_ALL');
  console.log((await page.locator('body').innerText()).slice(0, 600));
  await browser.close();
  process.exit(4);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
