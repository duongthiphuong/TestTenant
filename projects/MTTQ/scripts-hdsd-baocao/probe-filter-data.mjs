/**
 * Đăng nhập admin → Báo cáo đến → đọc dòng thật để chọn lọc có kết quả.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const BASE = process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net';
const USER = process.env.MTTQ_RECORD_USER || 'admin';
const PASS = USER === 'admin' ? process.env.MTTQ_ADMIN_PASS : process.env.MTTQ_QA_PASS;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(45_000);

await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.fill('#LoginInput_UserNameOrEmailAddress', USER);
await page.fill('#password-input', PASS);
await page.click('button[type=submit]');
await page.waitForURL((u) => !/\/Account\/Login/i.test(u.pathname), { timeout: 45_000 });
await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);

const info = await page.evaluate(() => {
  const headers = [...document.querySelectorAll('table thead th, table thead td')].map((th) =>
    (th.innerText || '').replace(/\s+/g, ' ').trim(),
  );
  const rows = [...document.querySelectorAll('table tbody tr')]
    .slice(0, 8)
    .map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => (td.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80)),
    );
  const empty = document.body.innerText.match(/không có|no data|chưa có dữ liệu/i)?.[0] || null;
  return { headers, rows, empty, url: location.href };
});

console.log(JSON.stringify(info, null, 2));
await browser.close();
