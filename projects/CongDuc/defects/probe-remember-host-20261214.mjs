import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto('https://congduclangson.ddns.net/Login', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginForm_UserName', 'admin');
await page.fill('#LoginForm_Password', 'AdminLS@1212');
const rem = page.locator('#LoginForm_RememberMe');
if (await rem.isChecked()) await rem.uncheck({ force: true });
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2000);
const after = await page.evaluate(() => {
  const rem = document.querySelector('#LoginForm_RememberMe');
  return {
    url: location.href,
    msgs: [...document.querySelectorAll('.field-validation-error, .validation-summary-errors, .text-danger')]
      .map((e) => e.innerText.trim())
      .filter(Boolean),
    rememberOuter: rem?.outerHTML?.slice(0, 350) || null,
    validity: rem
      ? { required: rem.required, valid: rem.checkValidity(), validationMessage: rem.validationMessage, checked: rem.checked }
      : null,
  };
});
await page.screenshot({ path: path.join(dir, '_shot_remember_host_Login.png'), fullPage: true });
fs.writeFileSync(path.join(dir, '_probe-remember-host.json'), JSON.stringify(after, null, 2));
console.log(JSON.stringify(after, null, 2));
await browser.close();
