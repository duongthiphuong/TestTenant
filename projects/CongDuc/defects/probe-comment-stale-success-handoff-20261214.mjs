/**
 * Handoff OCR: ghi captcha PNG → chờ file _captcha_answer.txt → submit success → submit thiếu field.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const ARTICLE = `${BASE}/tin-tuc/chi-tiet/4hct2w747km39vs2ym96xybrwn`;
const captchaPath = path.join(dir, '_captcha_comment_live_20261214.png');
const answerPath = path.join(dir, '_captcha_answer.txt');
const readyPath = path.join(dir, '_captcha_ready.flag');

for (const f of [answerPath, readyPath]) {
  try {
    fs.unlinkSync(f);
  } catch {}
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 1100 } });
await page.goto(ARTICLE, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1200);

const captchaImg = page.locator('.portal-comments__captcha img').first();
await captchaImg.screenshot({ path: captchaPath });
fs.writeFileSync(readyPath, captchaPath);

const deadline = Date.now() + 120000;
let answer = '';
while (Date.now() < deadline) {
  if (fs.existsSync(answerPath)) {
    answer = fs.readFileSync(answerPath, 'utf8').trim();
    if (answer) break;
  }
  await page.waitForTimeout(500);
}
if (!answer) {
  console.log(JSON.stringify({ error: 'timeout waiting captcha answer' }));
  await browser.close();
  process.exit(1);
}

await page.locator('textarea[name="Body"]').fill('QA stale-success first OK ' + Date.now());
await page.locator('input[name="Email"]').fill('qa.stale.success@example.com');
await page.locator('input[name="CaptchaAnswer"]').fill(answer);
await page.getByRole('button', { name: /gửi bình luận/i }).click();
await page.waitForTimeout(2500);

const afterSuccess = await page.evaluate(() => {
  const text = document.body.innerText;
  const successEls = [...document.querySelectorAll('div, p, span, .alert')]
    .filter((el) => /thành công|đã gửi/i.test(el.innerText || ''))
    .map((el) => ({ cls: String(el.className).slice(0, 100), text: el.innerText.trim().slice(0, 200) }));
  return { hasSuccess: /thành công/i.test(text), successEls: successEls.slice(0, 10), href: location.href };
});
await page.screenshot({ path: path.join(dir, '_shot_comment_after_success_20261214.png'), fullPage: false });
await page.locator('form:has(textarea[name="Body"])').screenshot({ path: path.join(dir, '_shot_comment_form_after_success_20261214.png') }).catch(() => {});

// Second submit: missing email (1 of 3 required)
await page.locator('textarea[name="Body"]').fill('QA stale-success missing email ' + Date.now());
await page.locator('input[name="Email"]').fill('');
// captcha may need refresh — leave empty intentionally
await page.locator('input[name="CaptchaAnswer"]').fill('');
await page.getByRole('button', { name: /gửi bình luận/i }).click();
await page.waitForTimeout(2000);

const afterFail = await page.evaluate(() => {
  const msgs = [];
  for (const el of document.querySelectorAll('div, p, span, li, .alert, .field-validation-error')) {
    const t = (el.innerText || '').trim();
    if (!t || t.length > 260) continue;
    if (!/thành công|Vui lòng nhập|email|mã/i.test(t)) continue;
    msgs.push({ cls: String(el.className).slice(0, 120), text: t.slice(0, 220) });
  }
  const uniq = [];
  const seen = new Set();
  for (const m of msgs) {
    const k = m.text.slice(0, 70);
    if (seen.has(k)) continue;
    seen.add(k);
    uniq.push(m);
  }
  return {
    successStillVisible: uniq.some((m) => /thành công/i.test(m.text)),
    validationVisible: uniq.some((m) => /Vui lòng nhập/i.test(m.text)),
    msgs: uniq.slice(0, 12),
    href: location.href,
  };
});

await page.screenshot({ path: path.join(dir, '_shot_comment_stale_success_after_fail_20261214.png'), fullPage: false });
await page.locator('form:has(textarea[name="Body"])').screenshot({ path: path.join(dir, '_shot_comment_stale_success_form_final_20261214.png') }).catch(() => {});

const out = {
  status: afterSuccess.hasSuccess && afterFail.successStillVisible ? 'FAIL_STALE_SUCCESS' : 'CHECK',
  afterSuccess,
  afterFail,
  answerUsed: answer,
};
fs.writeFileSync(path.join(dir, '_probe-comment-stale-success-20261214.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
