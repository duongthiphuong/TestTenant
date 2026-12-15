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
await page.waitForTimeout(2000);

// scroll to comment area
await page.evaluate(() => {
  const el = [...document.querySelectorAll('h2,h3,h4,section,div')].find((n) => /bình luận/i.test(n.innerText || ''));
  el?.scrollIntoView({ block: 'center' });
});
await page.waitForTimeout(500);

const formInfo = await page.evaluate(() => ({
  href: location.href,
  title: document.title,
  textareas: [...document.querySelectorAll('textarea')].map((el) => ({ name: el.name, id: el.id, ph: el.placeholder, vis: !!el.offsetParent })),
  inputs: [...document.querySelectorAll('input')].filter((el) => el.type !== 'hidden').map((el) => ({ name: el.name, id: el.id, type: el.type, ph: el.placeholder, vis: !!el.offsetParent })),
  buttons: [...document.querySelectorAll('button, input[type="submit"]')].map((el) => ({ text: (el.innerText || el.value || '').trim(), vis: !!el.offsetParent, type: el.type })).filter((b) => b.text),
  hasBinhLuan: /bình luận/i.test(document.body.innerText),
}));

console.log('form', JSON.stringify(formInfo, null, 2));

if (!formInfo.textareas.length) {
  await page.screenshot({ path: path.join(dir, '_shot_comment_no_form_20261214.png'), fullPage: true });
  fs.writeFileSync(path.join(dir, '_probe-comment-msg-color-20261214.json'), JSON.stringify({ formInfo, status: 'NO_FORM' }, null, 2));
  await browser.close();
  process.exit(0);
}

await page.locator('textarea[name="Body"], textarea').first().fill('QA test comment màu lỗi 20261214');
await page.locator('input[name="Email"]').fill('');
await page.locator('input[name="CaptchaAnswer"]').fill('');

const sendBtn = page.getByRole('button', { name: /gửi/i }).first();
if (await sendBtn.count()) await sendBtn.click({ force: true });
else await page.locator('button[type="submit"]').last().click({ force: true });
await page.waitForTimeout(1500);

const after = await page.evaluate(() => {
  const rgb = (c) => {
    const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
  };
  const looksBlack = (c) => {
    const a = rgb(c);
    if (!a) return false;
    return a[0] < 90 && a[1] < 90 && a[2] < 90;
  };
  const looksRed = (c) => {
    const a = rgb(c);
    if (!a) return false;
    return a[0] > 150 && a[1] < 130 && a[2] < 130;
  };
  const msgs = [];
  for (const el of document.querySelectorAll('span, small, div, label, p, li, .field-validation-error, .text-danger, .invalid-feedback')) {
    const t = (el.innerText || '').trim();
    if (!t || t.length > 120) continue;
    if (!/email|e-mail|captcha|mã|bắt buộc|required|vui lòng|điền|nhập|xác nhận|fill|Please/i.test(t)) continue;
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    msgs.push({ text: t, cls: String(el.className).slice(0, 100), color: s.color, black: looksBlack(s.color), red: looksRed(s.color) });
  }
  const uniq = [];
  const seen = new Set();
  for (const m of msgs) {
    if (seen.has(m.text)) continue;
    seen.add(m.text);
    uniq.push(m);
  }
  return { msgs: uniq, please: /Please fill/i.test(document.body.innerText) };
});

await page.screenshot({ path: path.join(dir, '_shot_comment_msg_color_20261214.png'), fullPage: false });
const formShot = page.locator('form:has(textarea)').first();
if (await formShot.count()) await formShot.screenshot({ path: path.join(dir, '_shot_comment_form_msg_20261214.png') }).catch(() => {});

const out = { formInfo, after, status: after.msgs.some((m) => m.black && !m.red) ? 'FAIL_BLACK' : after.msgs.some((m) => m.red) ? 'PASS_RED' : 'CHECK' };
fs.writeFileSync(path.join(dir, '_probe-comment-msg-color-20261214.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
