/**
 * Cleanup ĐVPH QA-AUTOTEST trên KN-20260822-DEAD5437 — click Xóa gần Sở Công Thương.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const HS = `${BASE}/Petitions/Detail/3a23399a-84d3-a104-846f-6aa5d8c42d51`;
const EVID = path.join(REPO, 'projects/MTTQ/results/phoi-hop-gia-han-qua-han/2026-09-23/evidence');
const OUT = path.join(REPO, 'projects/MTTQ/results/phoi-hop-gia-han-qua-han/2026-09-23');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', ADMIN_PASS);
await Promise.all([
  page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
  page.click('button[type="submit"]'),
]);
await page.goto(HS, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1000);
await page.keyboard.press('Escape');
await page.locator('button').filter({ hasText: /^Hủy$/i }).first().click({ force: true }).catch(() => {});
await page.waitForTimeout(400);

const dump = await page.evaluate(() =>
  [...document.querySelectorAll('button, a, span, [role="button"]')]
    .filter((el) => /xóa/i.test(el.innerText || ''))
    .map((el) => ({
      tag: el.tagName,
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
      cls: el.className?.toString?.()?.slice(0, 60),
    }))
    .slice(0, 20),
);
console.log('xoa-like', dump);

const clicked = await page.evaluate(() => {
  const candidates = [...document.querySelectorAll('button, a, span, [role="button"]')].filter((el) => {
    const t = (el.innerText || '').replace(/\s+/g, ' ').trim();
    return /^Xóa$/i.test(t) || t === 'Xóa';
  });
  for (const el of candidates) {
    let node = el;
    for (let d = 0; d < 8 && node; d++) {
      if (/Sở Công Thương|QA-AUTOTEST gia-han/i.test(node.innerText || '')) {
        el.click();
        return true;
      }
      node = node.parentElement;
    }
  }
  // fallback: bất kỳ Xóa trong khối phối hợp
  const block = [...document.querySelectorAll('div, section, aside')].find((el) =>
    /Đơn vị phối hợp trong bước này/i.test(el.innerText || '') && /Sở Công Thương/i.test(el.innerText || ''),
  );
  if (block) {
    const btn = [...block.querySelectorAll('button, a, span')].find((el) => /^Xóa$/i.test((el.innerText || '').trim()));
    if (btn) {
      btn.click();
      return true;
    }
  }
  return false;
});
console.log('clicked', clicked);
if (clicked) {
  await page.waitForTimeout(700);
  const conf = page.getByRole('button', { name: /Đồng ý|Xác nhận|^Xóa$|Vâng|OK/i });
  if (await conf.count()) await conf.last().click({ force: true });
  await page.waitForTimeout(1500);
}

await page.screenshot({ path: path.join(EVID, '46-cleanup2.png'), fullPage: true });
const t = await page.locator('body').innerText();
const idx = t.indexOf('Đơn vị phối hợp trong bước này');
const seg = idx < 0 ? '' : t.slice(idx, idx + 400).replace(/\s+/g, ' ');
const still = /QA-AUTOTEST gia-han|Sở Công Thương/i.test(seg);
console.log({ still, seg });
fs.writeFileSync(path.join(OUT, 'CLEANUP.json'), JSON.stringify({ still, seg, time: new Date().toISOString() }, null, 2));

// Cập nhật REPORT cleanup dòng
const reportPath = path.join(OUT, 'REPORT.md');
if (fs.existsSync(reportPath)) {
  let md = fs.readFileSync(reportPath, 'utf8');
  md = md.replace(/Cleanup \| tried=.*$/, `Cleanup | **${still ? 'FAILED còn dữ liệu' : 'OK đã gỡ'}** |`);
  if (!/## Cleanup cuối/.test(md)) {
    md += `\n## Cleanup cuối\n\nstill=\`${still}\` · \`${new Date().toISOString()}\`\n\n\`${seg.slice(0, 200)}\`\n`;
  }
  fs.writeFileSync(reportPath, md);
}

await browser.close();
process.exit(still ? 1 : 0);
