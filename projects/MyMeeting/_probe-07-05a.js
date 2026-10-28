/** Probe DOM cấu trúc panel phải + cột Hoàn thành */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const BASE = __dirname;
const TASK = 'https://mymeeting.vn/tasks/e845a402-1b2a-8658-1d24-3a246afbabcb';

function readAccount() {
  const t = fs.readFileSync(path.join(BASE, 'account.md'), 'utf8');
  return {
    email: (t.match(/`user_QC`\s*\|\s*`([^`]+)`/) || [])[1],
    pass: (t.match(/\*\*Mật khẩu:\*\*\s*`([^`]+)`/) || t.match(/Mật khẩu:\s*`([^`]+)`/) || [])[1],
  };
}

async function settle(page, ms = 900) {
  await page.waitForTimeout(ms);
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
}

(async () => {
  const cred = readAccount();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    locale: 'vi-VN',
  });
  await context.addCookies([
    { name: '.AspNetCore.Culture', value: 'c=vi|uic=vi', domain: 'mymeeting.vn', path: '/' },
  ]);
  const page = await context.newPage();

  await page.goto('https://mymeeting.vn/', { waitUntil: 'domcontentloaded' });
  await settle(page, 600);
  await page.getByRole('button', { name: /Dùng thử ngay/i }).click();
  await page.waitForURL(/Account\/Login/i, { timeout: 30000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', cred.email);
  await page.fill('#LoginInput_Password', cred.pass);
  await page.getByRole('button', { name: /Đăng nhập/i }).click();
  await page.waitForURL(/mymeeting\.vn(?!:8443)/, { timeout: 90000 });
  await settle(page, 2000);

  await page.goto(TASK, { waitUntil: 'domcontentloaded' });
  await settle(page, 2500);
  for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');

  const probe07 = await page.evaluate(() => {
    const hit = [...document.querySelectorAll('*')].find((el) => {
      const t = (el.textContent || '').trim();
      return el.children.length === 0 && /^ĐOẠN\s*1$/i.test(t);
    });
    if (!hit) return { found: false };
    const chain = [];
    let el = hit;
    for (let i = 0; i < 12 && el; i++) {
      const r = el.getBoundingClientRect();
      chain.push({
        tag: el.tagName,
        cls: (el.className || '').toString().slice(0, 120),
        left: Math.round(r.left),
        top: Math.round(r.top),
        w: Math.round(r.width),
        h: Math.round(r.height),
        textSample: (el.innerText || '').slice(0, 80).replace(/\n/g, ' | '),
      });
      el = el.parentElement;
    }
    // nodes to the right half containing speech-like text
    const rightLeaves = [...document.querySelectorAll('body *')]
      .filter((n) => {
        if (n.children?.length) return false;
        const r = n.getBoundingClientRect();
        const t = (n.textContent || '').trim();
        return r.left > 1200 && t.length > 2 && t.length < 180;
      })
      .slice(0, 25)
      .map((n) => {
        const r = n.getBoundingClientRect();
        return { t: (n.textContent || '').trim().slice(0, 60), left: Math.round(r.left), cls: (n.className || '').toString().slice(0, 60) };
      });
    return { found: true, chain, rightLeaves };
  });
  fs.writeFileSync(path.join(BASE, '_shots', 'probe-07.json'), JSON.stringify(probe07, null, 2));
  console.log('07', probe07.found, 'chain', probe07.chain?.length, 'rightLeaves', probe07.rightLeaves?.length);

  await page.goto('https://mymeeting.vn/task-board', { waitUntil: 'domcontentloaded' });
  await settle(page, 2500);

  const probe05 = await page.evaluate(() => {
    const headers = [...document.querySelectorAll('*')]
      .filter((el) => /^Hoàn thành$/i.test((el.textContent || '').trim()) && el.children.length === 0)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { cls: (el.className || '').toString().slice(0, 80), left: Math.round(r.left), parentCls: (el.parentElement?.className || '').toString().slice(0, 100) };
      });
    // find file name leaves
    const files = [...document.querySelectorAll('*')]
      .filter((el) => {
        if (el.children?.length) return false;
        return /\.(m4a|mp3|wav)/i.test((el.textContent || '').trim());
      })
      .slice(0, 8)
      .map((el) => {
        const r = el.getBoundingClientRect();
        const chain = [];
        let p = el;
        for (let i = 0; i < 8 && p; i++) {
          chain.push((p.className || '').toString().slice(0, 80) || p.tagName);
          p = p.parentElement;
        }
        return { t: (el.textContent || '').trim().slice(0, 50), left: Math.round(r.left), chain };
      });
    return { headers, files, bodySample: (document.body.innerText || '').slice(0, 400) };
  });
  fs.writeFileSync(path.join(BASE, '_shots', 'probe-05a.json'), JSON.stringify(probe05, null, 2));
  console.log('05a headers', probe05.headers.length, 'files', probe05.files.length);

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
