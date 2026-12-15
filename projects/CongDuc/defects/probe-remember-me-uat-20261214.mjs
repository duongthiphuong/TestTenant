/**
 * Phase 1.5 — kiểm tra checkbox «Ghi nhớ đăng nhập» bị required trên UAT login.
 * Không in password ra console.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const PASS = 'AdminLS@1212';
const USER = 'admin';

const targets = [
  { name: 'tenant_Admin', url: 'https://congduclangson.ddns.net/denkycung/Login' },
  { name: 'tenant_Admin_slash', url: 'https://congduclangson.ddns.net/denkycung/Admin/Login' },
  { name: 'host_Admin', url: 'https://congduclangson.ddns.net/admin/Login' },
];

const browser = await chromium.launch({ headless: true });
const out = [];

for (const t of targets) {
  const page = await browser.newPage();
  const item = { name: t.name, url: t.url };
  try {
    await page.goto(t.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);
    item.finalUrl = page.url();
    item.remember = await page.evaluate(() => {
      const el = document.querySelector('#LoginForm_RememberMe, input[name*="RememberMe" i]');
      if (!el) return null;
      return {
        id: el.id,
        name: el.name,
        type: el.type,
        required: !!el.required,
        ariaRequired: el.getAttribute('aria-required'),
        checked: el.checked,
        className: el.className,
        outer: el.outerHTML.slice(0, 400),
      };
    });
    item.labels = await page.locator('label').allTextContents().then((xs) => xs.map((s) => s.trim()).filter(Boolean).slice(0, 20));

    const userSel = '#UserName, input[name="UserName"], input[name="userName"]';
    const passSel = '#Password, input[name="Password"], input[type="password"]';
    if (await page.locator(userSel).count()) await page.fill(userSel, USER);
    if (await page.locator(passSel).count()) await page.fill(passSel, PASS);

    const rem = page.locator('#LoginForm_RememberMe, input[name*="RememberMe" i]').first();
    if (await rem.count()) {
      if (await rem.isChecked()) await rem.uncheck({ force: true });
    }

    const submit = page.locator('button[type="submit"], input[type="submit"], button:has-text("Đăng nhập"), button:has-text("Log in")').first();
    await submit.click({ timeout: 10000 });
    await page.waitForTimeout(2000);

    item.after = await page.evaluate(() => {
      const rem = document.querySelector('#LoginForm_RememberMe, input[name*="RememberMe" i]');
      const msgs = [...document.querySelectorAll('.field-validation-error, .validation-summary-errors, .text-danger, .invalid-feedback, [class*="validation"]')]
        .map((e) => e.innerText.trim())
        .filter(Boolean);
      return {
        url: location.href,
        title: document.title,
        msgs,
        validity: rem
          ? {
              required: !!rem.required,
              valid: rem.checkValidity(),
              validationMessage: rem.validationMessage,
              checked: rem.checked,
            }
          : null,
      };
    });

    const shot = path.join(dir, `_shot_remember_${t.name}.png`);
    await page.screenshot({ path: shot, fullPage: true });
    item.shot = path.basename(shot);
    item.status =
      item.after?.validity?.required ||
      (item.after?.validity?.validationMessage && !item.after?.validity?.valid) ||
      (item.after?.msgs || []).some((m) => /bắt buộc|required|fill/i.test(m))
        ? 'FAIL'
        : item.after?.url && !/Login/i.test(item.after.url)
          ? 'PASS_LOGGED_IN'
          : 'CHECK';
  } catch (e) {
    item.error = String(e.message || e).slice(0, 500);
    item.status = 'ERROR';
  }
  out.push(item);
  await page.close();
}

await browser.close();
const outPath = path.join(dir, '_probe-remember-me-uat-20261214.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
