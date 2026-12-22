import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';

function loadCred() {
  const line = fs
    .readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/)
    .find((l) => l.includes('admin_A') && l.includes('|'));
  const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: parts[1], pass: parts[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });
  await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
  await page.waitForTimeout(1000);
  await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').fill(user);
  await page.locator('#AuthLoginPassword, input[name="LoginInput.Password"]').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/, { timeout: 60000 });
  await page.waitForTimeout(1500);
}

const { user, pass } = loadCred();
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
await login(page, user, pass);

// click menu text
const menuHit = page.getByText(/Năm học|khối|lớp/i).first();
if (await menuHit.count()) {
  await menuHit.click().catch(() => {});
  await page.waitForTimeout(1500);
  console.log('after menu click', page.url());
}

for (const p of ['/khai-bao/danh-muc', '/khai-bao/nam-hoc', '/thiet-lap/danh-muc', '/khai-bao/khoi']) {
  await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2000);
  const info = await page.evaluate(() => ({
    url: location.href,
    h1: [...document.querySelectorAll('h1,h2,.ant-page-header-heading-title')].map((e) => e.innerText.trim()).slice(0, 5),
    body: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 500),
    tabs: [...document.querySelectorAll('[role=tab],.ant-tabs-tab')].map((e) => e.innerText.trim()),
    links: [...document.querySelectorAll('a')]
      .map((a) => ({ t: (a.innerText || '').trim(), h: a.getAttribute('href') || '' }))
      .filter((x) => /năm|khối|lớp|danh-muc|nam-hoc/i.test(x.t + x.h))
      .slice(0, 20),
  }));
  console.log(JSON.stringify(info));
}
await browser.close();
