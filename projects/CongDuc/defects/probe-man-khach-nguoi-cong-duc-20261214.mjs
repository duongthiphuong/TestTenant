/**
 * Probe màn khách QR: có dòng «Người công đức» không?
 * Cần CTV tạo phiếu CK để màn khách hiện QR — thử mở man-hinh + scrape DOM/prototype fields.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });

// Page 1: idle customer screen
const guest = await context.newPage();
await guest.goto(`${BASE}/tiep-nhan-cong-duc/man-hinh`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await guest.waitForTimeout(1500);
const idle = await guest.evaluate(() => ({
  href: location.href,
  title: document.title,
  text: (document.body?.innerText || '').slice(0, 1500),
  hasNguoiCongDuc: /Người công đức/i.test(document.body?.innerText || ''),
  labels: [...document.querySelectorAll('dt, th, label, .label, [class*="label"], h1, h2, h3, strong')]
    .map((el) => (el.innerText || '').trim())
    .filter(Boolean)
    .slice(0, 40),
}));
await guest.screenshot({ path: path.join(dir, '_shot_man_khach_idle_fields_20261214.png'), fullPage: true });

// Try CTV login → open point → create transfer QR if possible, then re-check guest
const ctv = await context.newPage();
await ctv.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await ctv.fill('#LoginForm_UserName', 'qa_role_ctv');
await ctv.fill('#LoginForm_Password', '1q2w3E*');
await ctv.locator('#LoginForm_RememberMe').check({ force: true }).catch(() => {});
await ctv.locator('button[type="submit"], input[type="submit"]').first().click();
await ctv.waitForTimeout(2500);

const ctvFlow = { afterLogin: ctv.url() };
try {
  await ctv.goto(`${BASE}/tiep-nhan-cong-duc`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await ctv.waitForTimeout(1500);
  ctvFlow.entry = ctv.url();
  ctvFlow.entryText = (await ctv.locator('body').innerText()).slice(0, 400);

  // pick first open point if listed
  const point = ctv.locator('a, button, .card, .point').filter({ hasText: /mở|chọn|điểm|Đang/i }).first();
  if (await point.count()) {
    await point.click({ force: true }).catch(() => {});
    await ctv.waitForTimeout(1200);
  }
  // also try direct links
  const pointLink = ctv.locator('a[href*="tiep-nhan"], a[href*="point"]').first();
  if (await pointLink.count()) {
    await pointLink.click({ force: true }).catch(() => {});
    await ctv.waitForTimeout(1200);
  }

  ctvFlow.formUrl = ctv.url();
  ctvFlow.formHasTransfer = await ctv.locator('text=Chuyển khoản, text=Tạo mã QR, button:has-text("QR")').count();
  ctvFlow.fields = await ctv.evaluate(() =>
    [...document.querySelectorAll('input, textarea, select')]
      .filter((el) => el.type !== 'hidden')
      .map((el) => ({ name: el.name || el.id, type: el.type, placeholder: el.placeholder }))
      .slice(0, 30),
  );

  // open customer screen from CTV if button exists
  const openGuest = ctv.locator('a:has-text("màn hình khách"), a:has-text("Mở màn"), button:has-text("màn hình khách")').first();
  if (await openGuest.count()) {
    const href = await openGuest.getAttribute('href');
    ctvFlow.openGuestHref = href;
    if (href) {
      await guest.goto(new URL(href, BASE).href, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await guest.waitForTimeout(1500);
    }
  }
} catch (e) {
  ctvFlow.error = String(e.message || e).slice(0, 300);
}

const after = await guest.evaluate(() => {
  const text = document.body?.innerText || '';
  return {
    href: location.href,
    title: document.title,
    text: text.slice(0, 2000),
    hasQuetMa: /Quét mã để hoàn tất công đức/i.test(text),
    hasNguoiCongDuc: /Người công đức/i.test(text),
    hasSoTien: /Số tiền|VNĐ|đ/i.test(text),
    hasNoiDung: /Nội dung|Lời nguyện/i.test(text),
    hasTaiKhoan: /Tài khoản nhận|Ngân hàng/i.test(text),
    rows: [...document.querySelectorAll('tr, .row, dl, [class*="info"], [class*="meta"], [class*="detail"]')]
      .map((el) => (el.innerText || '').trim().replace(/\s+/g, ' '))
      .filter((t) => t.length > 2 && t.length < 120)
      .slice(0, 40),
  };
});
await guest.screenshot({ path: path.join(dir, '_shot_man_khach_qr_fields_20261214.png'), fullPage: true });

// Also read prototype expected fields from local file if present
let prototypeHint = null;
try {
  const proto = fs.readFileSync(path.join(dir, '../Docs/ui-prototype/frame-7.html'), 'utf8');
  const m = proto.match(/Người công đức[\s\S]{0,80}/);
  const fields = [...proto.matchAll(/\['([^']+)',\s*'([^']+)'/g)].map((x) => [x[1], x[2]]).slice(0, 20);
  prototypeHint = { hasNguoiCongDuc: /Người công đức/.test(proto), snippet: m?.[0]?.slice(0, 80), fields };
} catch {}

const summary = { idle, ctvFlow, after, prototypeHint };
fs.writeFileSync(path.join(dir, '_probe-man-khach-nguoi-cong-duc-20261214.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ idleHas: idle.hasNguoiCongDuc, afterHasQuet: after.hasQuetMa, afterHasNguoi: after.hasNguoiCongDuc, afterLabels: after.rows?.slice(0, 20), proto: prototypeHint }, null, 2));
await browser.close();
