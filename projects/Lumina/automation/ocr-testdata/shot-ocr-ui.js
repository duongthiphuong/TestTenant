'use strict';
/**
 * Chụp evidence trên UI Lumina thật (không dùng file:// HTML compare).
 * Luồng: login → Bộ dữ liệu → mở KEEP → mở tài liệu → chụp màn nội dung/bóc tách.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const ROOT = __dirname;
const ACCOUNT_MD = path.join(ROOT, '..', '..', 'account.md');
const BASE = process.env.LUMINA_BASE_URL || 'https://ai.quanglam.gov.vn';
const OUT = path.resolve(ROOT, '..', '..', 'reports', 'full-suite', 'evidence-ocr-ui');
const KEEP = [
  { slug: 'bang', name: 'QA-AUTOTEST-OCR-KEEP-bang', files: ['TBL-02.pdf', 'TBL-03.pdf', 'TBL-04.pdf', 'TBL-05.pdf'] },
];

function parseAccount(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  let section = null;
  const acc = { user: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^user\s*:?\s*$/i.test(line)) {
      section = 'user';
      continue;
    }
    if (/^admin\s*:?\s*$/i.test(line)) {
      section = 'admin';
      continue;
    }
    const m = line.match(/^(email|passw+ord|password)\s*[:=]\s*(.+)$/i);
    if (!m) continue;
    if (!section) section = 'user';
    const rawVal = m[2].trim().replace(/^<|>$/g, '');
    if (m[1].toLowerCase() === 'email' && section === 'user') acc.user.email = rawVal;
    else if (section === 'user') acc.user.password = rawVal;
  }
  if (!acc.user.email || !acc.user.password) throw new Error('account.md thiếu User');
  return acc;
}

async function shot(page, name) {
  fs.mkdirSync(OUT, { recursive: true });
  const p = path.join(OUT, name);
  await page.screenshot({ path: p, fullPage: true });
  console.log('SHOT', p);
  return p;
}

async function dumpVisible(page, label) {
  const info = await page.evaluate(() => {
    const texts = [...document.querySelectorAll('button, a, [role="tab"], [role="menuitem"], h1, h2, h3')]
      .map((el) => (el.innerText || el.textContent || '').trim())
      .filter((t) => t && t.length < 80)
      .slice(0, 60);
    return { url: location.href, texts };
  });
  console.log('\n===', label, '===');
  console.log('URL', info.url);
  console.log(info.texts.join(' | '));
  return info;
}

(async () => {
  const acc = parseAccount(ACCOUNT_MD);
  const browser = await chromium.launch({ channel: 'chrome', headless: false });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  try {
    await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
    const pass = page.locator('input[type="password"]').first();
    await pass.waitFor({ state: 'visible', timeout: 15000 });
    await page.locator('input[type="email"], input[type="text"], input:not([type])').first().fill(acc.user.email);
    await pass.fill(acc.user.password);
    const submit = page.getByRole('button', { name: /đăng nhập|login/i });
    if ((await submit.count()) > 0) await submit.first().click();
    else await page.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(2000);

    await page.goto(`${BASE}/portal/thu-muc`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await shot(page, '00-danh-sach-bo-du-lieu.png');
    await dumpVisible(page, 'danh sách bộ dữ liệu');

    for (const g of KEEP) {
      await page.goto(`${BASE}/portal/thu-muc`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1200);
      const card = page.locator('div.cursor-pointer', { hasText: g.name }).first();
      if ((await card.count()) === 0) {
        console.log('MISSING dataset', g.name);
        continue;
      }
      await card.click();
      await page.waitForTimeout(2000);
      await shot(page, `${g.slug}__01-chi-tiet-bo.png`);
      await dumpVisible(page, g.name + ' chi tiết bộ');

      for (const fileName of g.files) {
        const row = page.getByText(fileName, { exact: false }).first();
        if ((await row.count()) === 0) {
          console.log('MISSING file', fileName);
          continue;
        }
        await row.click();
        await page.waitForTimeout(2000);
        await shot(page, `${g.slug}__${fileName.replace(/\W+/g, '_')}__02-sau-click-file.png`);
        await dumpVisible(page, fileName);

        const candidates = [
          /chunk|nội dung|bóc tách|xem chi tiết|preview|trích xuất|phân tích|testing|công cụ/i,
        ];
        for (const re of candidates) {
          const btn = page.getByRole('button', { name: re });
          const tab = page.getByRole('tab', { name: re });
          const link = page.getByRole('link', { name: re });
          const any = (await btn.count()) ? btn.first() : (await tab.count()) ? tab.first() : (await link.count()) ? link.first() : null;
          if (any) {
            console.log('CLICK control', await any.innerText().catch(() => re.toString()));
            await any.click();
            await page.waitForTimeout(1500);
            await shot(page, `${g.slug}__${fileName.replace(/\W+/g, '_')}__03-noi-dung.png`);
            await dumpVisible(page, fileName + ' after content click');
          }
        }

        const table = page.locator('table').first();
        if ((await table.count()) > 0) {
          await table.scrollIntoViewIfNeeded().catch(() => {});
          await shot(page, `${g.slug}__${fileName.replace(/\W+/g, '_')}__04-bang-ui.png`);
        }

        const back = page.getByRole('button', { name: /quay lại thư mục|quay lại danh sách/i });
        if ((await back.count()) > 0) {
          await back.first().click();
          await page.waitForTimeout(1500);
        } else {
          await page.goto(`${BASE}/portal/thu-muc`, { waitUntil: 'domcontentloaded' });
          await page.waitForTimeout(1000);
          await page.locator('div.cursor-pointer', { hasText: g.name }).first().click();
          await page.waitForTimeout(1500);
        }
      }
    }
  } catch (e) {
    console.error(e);
    await shot(page, 'fatal.png').catch(() => {});
  } finally {
    await browser.close();
  }
})();
