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
await page.locator('#LoginForm_RememberMe').check({ force: true }).catch(() => {});
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2500);

await page.goto(`${BASE}/Admin/Merit/CongDuc/Quy/DoiSoatKet`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);

// Prefer exact CTA
const cta = page.locator('text=Lập biên bản đối soát').first();
if (await cta.count()) {
  await cta.click({ force: true }).catch(() => {});
  await page.waitForTimeout(1000);
}

const info = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll('aside, .alert, .card, .hint, .help, .callout, .info, [class*="guide"], [class*="hint"], [class*="help"], [class*="tip"], .col-md-4, .col-lg-4, .col-md-5, .col-lg-5')]
    .map((el) => {
      const t = (el.innerText || '').trim();
      if (!t) return null;
      if (!/hướng dẫn|Nếu lệch|đếm|biên bản|Tạo điều chỉnh|sổ|két/i.test(t)) return null;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        tag: el.tagName,
        cls: String(el.className).slice(0, 160),
        text: t.slice(0, 700),
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        lineHeight: s.lineHeight,
        fontSize: s.fontSize,
        overflow: `${s.overflow}/${s.overflowX}/${s.overflowY}`,
        whiteSpace: s.whiteSpace,
        truncated: el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2,
        client: { w: el.clientWidth, h: el.clientHeight },
        scroll: { w: el.scrollWidth, h: el.scrollHeight },
      };
    })
    .filter(Boolean);

  // also find text containing truncated-looking guide
  const allTextBlocks = [...document.querySelectorAll('p, li, div, small, span')]
    .filter((el) => /Nếu lệch|Hướng dẫn|Tạo điều chỉnh/i.test(el.innerText || ''))
    .slice(0, 15)
    .map((el) => ({
      cls: String(el.className).slice(0, 100),
      text: (el.innerText || '').trim().slice(0, 300),
      truncated: el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2,
      rect: (() => {
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
      })(),
    }));

  return {
    href: location.href,
    title: document.title,
    nodes,
    allTextBlocks,
    bodyHasHuongDan: /Hướng dẫn/i.test(document.body.innerText),
  };
});

await page.screenshot({ path: path.join(dir, '_shot_doisoatket_full_20261214.png'), fullPage: true });
await page.screenshot({ path: path.join(dir, '_shot_doisoatket_viewport_20261214.png'), fullPage: false });

// crop right-side guide if found
const guide = info.nodes[0] || info.allTextBlocks.find((b) => /Hướng dẫn|Nếu lệch/i.test(b.text));
if (guide?.rect) {
  const r = guide.rect;
  await page.screenshot({
    path: path.join(dir, '_shot_doisoatket_guide_crop_20261214.png'),
    clip: {
      x: Math.max(0, r.x - 12),
      y: Math.max(0, r.y - 12),
      width: Math.min(700, r.w + 40),
      height: Math.min(500, Math.max(120, r.h + 40)),
    },
  }).catch(() => {});
}

fs.writeFileSync(path.join(dir, '_probe-doisoatket-guide-deep-20261214.json'), JSON.stringify(info, null, 2));
console.log(JSON.stringify({ href: info.href, nodes: info.nodes.length, blocks: info.allTextBlocks, nodeSummaries: info.nodes.map((n) => ({ cls: n.cls, truncated: n.truncated, rect: n.rect, text: n.text.slice(0, 180) })) }, null, 2));
await browser.close();
