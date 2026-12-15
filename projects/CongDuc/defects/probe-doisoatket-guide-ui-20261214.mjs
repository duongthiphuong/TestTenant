/** Probe UI khối hướng dẫn khi lập biên bản đối soát két */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginForm_UserName', 'admin');
await page.fill('#LoginForm_Password', 'AdminLS@1212');
const rem = page.locator('#LoginForm_RememberMe');
if (await rem.count()) await rem.check({ force: true }).catch(() => {});
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2500);

const urls = [
  '/Admin/Merit/CongDuc/Quy/DoiSoatKet',
  '/Admin/Merit/CongDuc/DoiSoatKet',
];

const out = [];
for (const u of urls) {
  const item = { url: `${BASE}${u}` };
  try {
    const resp = await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);
    item.finalUrl = page.url();
    item.http = resp?.status();
    item.title = await page.title();

    // open create modal / form
    const openBtns = [
      'button:has-text("Lập biên bản")',
      'a:has-text("Lập biên bản")',
      'button:has-text("đối soát")',
      'a:has-text("đối soát")',
      'button:has-text("Tạo")',
      '.btn:has-text("biên bản")',
    ];
    for (const sel of openBtns) {
      const loc = page.locator(sel).first();
      if (await loc.count()) {
        await loc.click({ force: true }).catch(() => {});
        await page.waitForTimeout(800);
        item.opened = sel;
        break;
      }
    }

    item.ui = await page.evaluate(() => {
      const text = document.body?.innerText || '';
      const guides = [...document.querySelectorAll('.alert, .callout, .hint, .guide, .help, .info, .card, .modal .alert, [class*="guide"], [class*="hint"], [class*="help"]')]
        .filter((el) => {
          const t = (el.innerText || '').trim();
          return t.length > 20 && /hướng dẫn|đối soát|biên bản|số tiền|két|lưu ý|ghi chú/i.test(t);
        })
        .slice(0, 10)
        .map((el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return {
            cls: String(el.className).slice(0, 120),
            text: el.innerText.trim().slice(0, 400),
            rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
            overflow: s.overflow,
            overflowX: s.overflowX,
            color: s.color,
            bg: s.backgroundColor,
            fontSize: s.fontSize,
            truncated: el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2,
          };
        });
      return {
        hasModal: !!document.querySelector('.modal.show, .modal[style*="display: block"]'),
        modalText: document.querySelector('.modal.show, .modal[style*="display: block"]')?.innerText?.slice(0, 800) || null,
        guides,
        sample: text.slice(0, 600),
      };
    });

    await page.screenshot({ path: path.join(dir, `_shot_doisoatket_${u.split('/').pop()}.png`), fullPage: false });
    if (item.ui.hasModal) {
      const modal = page.locator('.modal.show, .modal[style*="display: block"]').first();
      if (await modal.count()) {
        await modal.screenshot({ path: path.join(dir, `_shot_doisoatket_modal_${u.split('/').pop()}.png`) }).catch(() => {});
      }
    }
    item.status = item.http === 200 ? 'OK' : 'BAD_HTTP';
  } catch (e) {
    item.status = 'ERROR';
    item.error = String(e.message || e).slice(0, 400);
  }
  out.push(item);
  console.log(JSON.stringify({ url: item.url, http: item.http, opened: item.opened, guides: item.ui?.guides?.length, hasModal: item.ui?.hasModal, err: item.error }, null, 2));
}

await browser.close();
fs.writeFileSync(path.join(dir, '_probe-doisoatket-guide-ui-20261214.json'), JSON.stringify(out, null, 2));
