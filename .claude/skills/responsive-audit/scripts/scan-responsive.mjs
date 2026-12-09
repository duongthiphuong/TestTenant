#!/usr/bin/env node
/**
 * Reusable 7-Viewport Responsive & DOM Metrics Scanner (Playwright)
 * Usage:
 *   node .claude/skills/responsive-audit/scripts/scan-responsive.mjs --config responsive-config.json --out ./audit-out
 *
 * responsive-config.json format:
 * {
 *   "baseUrl": "https://imeeting-qc.qchub.vn",
 *   "storageState": "./state.json",
 *   "pages": [
 *     { "name": "meetings", "path": "/admin/meetings", "readySelector": "main", "pii": false }
 *   ],
 *   "modals": [
 *     { "name": "rooms-add", "path": "/admin/meetings/rooms", "triggerSelector": "button:has-text('Thêm mới')", "modalSelector": ".ant-modal, .ant-drawer" }
 *   ]
 * }
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const VIEWPORTS = [
  { id: 'laptop1366', label: 'Laptop 1366×768', width: 1366, height: 768, hasTouch: false, isMobile: false },
  { id: 'desktop1920', label: 'Desktop 1920×1080', width: 1920, height: 1080, hasTouch: false, isMobile: false },
  { id: 'ipadL1024', label: 'iPad ngang 1024', width: 1024, height: 768, hasTouch: true, isMobile: false },
  { id: 'ipadP768', label: 'iPad dọc 768', width: 768, height: 1024, hasTouch: true, isMobile: false },
  { id: 'tablet800', label: 'Tablet 800', width: 800, height: 1280, hasTouch: true, isMobile: false },
  { id: 'iphone390', label: 'iPhone 390', width: 390, height: 844, hasTouch: true, isMobile: true },
  { id: 'android360', label: 'Android 360', width: 360, height: 740, hasTouch: true, isMobile: true },
];

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const configPath = arg('--config');
const outDir = resolve(arg('--out', './responsive-out'));
if (!configPath) {
  console.error('Missing --config <path/to/responsive-config.json>');
  process.exit(1);
}

const cfg = JSON.parse(readFileSync(resolve(configPath), 'utf8'));
const baseUrl = cfg.baseUrl.replace(/\/$/, '');
const storageState = cfg.storageState && existsSync(resolve(cfg.storageState)) ? resolve(cfg.storageState) : undefined;
const shotDir = resolve(outDir, 'shots/D/responsive');
mkdirSync(shotDir, { recursive: true });

async function collectDomMetrics(page, isTouch) {
  return page.evaluate((touch) => {
    const overflowX = document.documentElement.scrollWidth > window.innerWidth + 2;
    let smallTap = 0;
    if (touch) {
      for (const el of document.querySelectorAll('button, a, input[type=checkbox], [role=tab]')) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.width < 32 || r.height < 32)) smallTap++;
      }
    }
    let tinyFont = 0;
    for (const el of document.querySelectorAll('p, span, a, button, td, th, label')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || !el.textContent?.trim()) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize || '14');
      if (fs > 0 && fs < 12) tinyFont++;
    }
    return { overflowX, smallTap, tinyFont };
  }, isTouch);
}

const browser = await chromium.launch({ headless: true });
const pagesMatrix = [];
const modalsMatrix = [];

try {
  for (const p of cfg.pages ?? []) {
    const row = { name: p.name, path: p.path, pii: !!p.pii, cells: {} };
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.hasTouch,
        isMobile: vp.isMobile,
        storageState,
      });
      const page = await ctx.newPage();
      const t0 = Date.now();
      let status = 'pass';
      let note = '';
      try {
        const resp = await page.goto(baseUrl + p.path, { waitUntil: 'domcontentloaded', timeout: 45000 });
        if (p.readySelector) {
          await page.locator(p.readySelector).first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => {});
        }
        await page.waitForTimeout(800);
        const m = await collectDomMetrics(page, vp.hasTouch);
        const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
        const is404 = (resp && resp.status() === 404) || /không tìm thấy trang/i.test(await page.textContent('body').catch(() => ''));
        if (is404) {
          status = 'fail';
          note = '404 Không tìm thấy trang';
        } else if (m.overflowX) {
          status = 'fail';
          note = 'tràn ngang';
        } else if (m.smallTap > 4 || m.tinyFont > 10) {
          status = 'warn';
          note = `smallTap=${m.smallTap}, tinyFont=${m.tinyFont}`;
        } else {
          note = `không tràn ngang; nội dung sau ${elapsed}s`;
        }
        const shotRel = `shots/D/responsive/${p.name}__${vp.id}.jpg`;
        if (!p.pii) {
          await page.screenshot({ path: resolve(outDir, shotRel), type: 'jpeg', quality: 75 });
        }
        row.cells[vp.id] = { status, note, shot: p.pii ? null : shotRel, metrics: m };
      } catch (e) {
        row.cells[vp.id] = { status: 'not_tested', note: String(e.message || e).slice(0, 120), shot: null };
      }
      await ctx.close();
    }
    pagesMatrix.push(row);
  }

  for (const m of cfg.modals ?? []) {
    const row = { name: m.name, cells: {} };
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.hasTouch,
        isMobile: vp.isMobile,
        storageState,
      });
      const page = await ctx.newPage();
      try {
        await page.goto(baseUrl + m.path, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await page.locator(m.triggerSelector).first().click({ timeout: 8000 });
        const box = await page.locator(m.modalSelector).first().boundingBox({ timeout: 5000 });
        const cutB = box ? box.y + box.height > vp.height + 2 : false;
        row.cells[vp.id] = { status: cutB ? 'warn' : 'pass', note: cutB ? 'modal bị cắt đáy (cutB)' : '' };
      } catch (e) {
        row.cells[vp.id] = { status: 'not_tested', note: String(e.message || e).slice(0, 120) };
      }
      await ctx.close();
    }
    modalsMatrix.push(row);
  }
} finally {
  await browser.close();
}

writeFileSync(
  resolve(outDir, 'responsive-matrix.json'),
  JSON.stringify({ viewports: VIEWPORTS, pages: pagesMatrix, modals: modalsMatrix }, null, 2),
);
console.log(`Saved responsive-matrix.json to ${outDir}`);
