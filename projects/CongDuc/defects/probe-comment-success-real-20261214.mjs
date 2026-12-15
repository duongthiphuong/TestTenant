/** Try real comment success then resubmit missing required field */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const ARTICLE = `${BASE}/tin-tuc/chi-tiet/4hct2w747km39vs2ym96xybrwn`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 1100 } });
await page.goto(ARTICLE, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);

// Save captcha image for reading
const captchaImg = page.locator('.portal-comments__captcha img, form:has(textarea[name="Body"]) img').first();
const captchaPath = path.join(dir, '_captcha_comment_20261214.png');
if (await captchaImg.count()) {
  await captchaImg.screenshot({ path: captchaPath });
}

const captchaHtml = await page.locator('.portal-comments__captcha').innerHTML().catch(() => '');
fs.writeFileSync(path.join(dir, '_captcha_comment_wrap_20261214.html'), captchaHtml);

console.log(JSON.stringify({ captchaSaved: fs.existsSync(captchaPath), captchaHtml: captchaHtml.slice(0, 400) }, null, 2));
await browser.close();
