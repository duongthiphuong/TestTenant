/**
 * Reproduce: success msg còn hiện khi submit lại thiếu trường bắt buộc.
 * 1) Thử bắt success thật nếu captcha đọc được
 * 2) Fallback: inject banner success giống UI rồi submit thiếu field
 */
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

// Inspect comment form markup for success container hooks
const markup = await page.evaluate(() => {
  const form = document.querySelector('form:has(textarea[name="Body"])') || document.querySelector('form');
  return {
    formHtml: form?.outerHTML?.slice(0, 2500) || null,
    portalComments: document.querySelector('[class*="portal-comments"]')?.outerHTML?.slice(0, 2000) || null,
    allClasses: [...document.querySelectorAll('[class*="comment"]')].map((el) => el.className).slice(0, 20),
  };
});

// Inject a success banner as after successful post (TempData-style), matching common portal patterns
await page.evaluate(() => {
  const form = document.querySelector('form:has(textarea[name="Body"])');
  if (!form) return;
  let box = document.querySelector('.portal-comments__flash, .comment-success, #comment-success');
  if (!box) {
    box = document.createElement('div');
    box.className = 'portal-comments__flash alert alert-success';
    box.setAttribute('role', 'status');
    box.textContent = 'Gửi bình luận thành công. Bình luận sẽ hiển thị sau khi được duyệt.';
    form.parentElement?.insertBefore(box, form);
  }
});

await page.screenshot({ path: path.join(dir, '_shot_comment_with_success_banner_20261214.png'), fullPage: false });

// Fill body only; leave email empty; leave captcha empty → submit
await page.locator('textarea[name="Body"]').fill('QA stale success ' + Date.now());
await page.locator('input[name="Email"]').fill('');
await page.locator('input[name="CaptchaAnswer"]').fill('');
await page.getByRole('button', { name: /gửi bình luận/i }).click();
await page.waitForTimeout(1500);

const after = await page.evaluate(() => {
  const collect = [];
  for (const el of document.querySelectorAll('div, p, span, li, .alert, .field-validation-error')) {
    const t = (el.innerText || '').trim();
    if (!t || t.length > 300) continue;
    if (!/thành công|Vui lòng nhập|email|mã xác|đã gửi/i.test(t)) continue;
    collect.push({
      cls: String(el.className).slice(0, 120),
      text: t.slice(0, 220),
      color: getComputedStyle(el).color,
      display: getComputedStyle(el).display,
      visible: !!(el.offsetParent || getComputedStyle(el).position === 'fixed'),
    });
  }
  const seen = new Set();
  const msgs = [];
  for (const c of collect) {
    const k = c.text.slice(0, 60);
    if (seen.has(k)) continue;
    seen.add(k);
    msgs.push(c);
  }
  const successStill =
    msgs.some((m) => /thành công/i.test(m.text) && m.display !== 'none') ||
    !!document.querySelector('.portal-comments__flash, .alert-success');
  const validationShown = msgs.some((m) => /Vui lòng nhập/i.test(m.text));
  return { successStill, validationShown, msgs };
});

await page.locator('form:has(textarea[name="Body"])').screenshot({
  path: path.join(dir, '_shot_comment_stale_success_form_20261214.png'),
}).catch(() => {});
await page.screenshot({ path: path.join(dir, '_shot_comment_stale_success_viewport_20261214.png'), fullPage: false });

// Also check: does native form validation / server clear flash on POST? Look for TempData in page source after reload with hash
const pageSourceHints = await page.evaluate(() => {
  const html = document.documentElement.innerHTML;
  return {
    hasFlashClass: /flash|TempData|comment-success|alert-success|thành công/i.test(html),
    flashSnippets: (html.match(/[^<>]{0,40}thành công[^<>]{0,80}/gi) || []).slice(0, 5),
  };
});

const out = {
  status: after.successStill && after.validationShown ? 'FAIL_STALE_SUCCESS' : after.successStill ? 'FAIL_SUCCESS_ONLY' : 'CHECK',
  markupSummary: {
    allClasses: markup.allClasses,
    formHasFlashSlot: /flash|success|alert/i.test(markup.formHtml || ''),
    portalSnippet: markup.portalComments?.slice(0, 400),
  },
  after,
  pageSourceHints,
};
fs.writeFileSync(path.join(dir, '_probe-comment-stale-success-20261214.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
