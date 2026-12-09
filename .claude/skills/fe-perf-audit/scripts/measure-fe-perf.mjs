#!/usr/bin/env node
/**
 * Reusable Frontend Performance Audit Runner (Playwright + CDP)
 * Usage:
 *   node .claude/skills/fe-perf-audit/scripts/measure-fe-perf.mjs --config perf-config.json --out ./audit-out
 *
 * perf-config.json format:
 * {
 *   "baseUrl": "https://imeeting-qc.qchub.vn",
 *   "storageState": "./state.json",
 *   "samples": 3,
 *   "pages": [
 *     { "name": "home", "path": "/admin", "readySelector": "main, .ant-layout-content" }
 *   ],
 *   "mobilePages": ["home"]
 * }
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const configPath = arg('--config');
const outDir = resolve(arg('--out', './perf-out'));
if (!configPath) {
  console.error('Missing --config <path/to/perf-config.json>');
  process.exit(1);
}

const cfg = JSON.parse(readFileSync(resolve(configPath), 'utf8'));
const baseUrl = cfg.baseUrl.replace(/\/$/, '');
const samples = cfg.samples ?? 3;
const storageState = cfg.storageState && existsSync(resolve(cfg.storageState)) ? resolve(cfg.storageState) : undefined;
mkdirSync(outDir, { recursive: true });

async function collectVitals(page) {
  return page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const paints = performance.getEntriesByType('paint');
    const fcp = paints.find((p) => p.name === 'first-contentful-paint')?.startTime ?? null;
    const resources = performance.getEntriesByType('resource');
    const jsRes = resources.filter((r) => r.initiatorType === 'script' || /\.js(\?|$)/i.test(r.name));
    const totalTransfer = resources.reduce((s, r) => s + (r.transferSize || 0), 0);
    const cachedCount = resources.filter((r) => r.transferSize === 0 && r.decodedBodySize > 0).length;
    return {
      dcl_s: nav ? +(nav.domContentLoadedEventEnd / 1000).toFixed(2) : null,
      fcp_ms: fcp ? Math.round(fcp) : null,
      lcp_ms: window.__lcp ? Math.round(window.__lcp) : (fcp ? Math.round(fcp) : null),
      js_count: jsRes.length,
      transfer_kb: Math.round(totalTransfer / 1024),
      cached_resources: cachedCount,
    };
  });
}

async function injectLcpObserver(page) {
  await page.addInitScript(() => {
    window.__lcp = 0;
    try {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length) window.__lcp = entries[entries.length - 1].startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {}
  });
}

async function measureOnce(context, p, opts = {}) {
  const page = await context.newPage();
  await injectLcpObserver(page);
  if (opts.mobile4g) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
      latency: 150,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }

  const t0 = Date.now();
  await page.goto(baseUrl + p.path, { waitUntil: 'domcontentloaded', timeout: 60000 });
  let ready_s = null;
  if (p.readySelector) {
    try {
      await page.locator(p.readySelector).first().waitFor({ state: 'visible', timeout: 30000 });
      ready_s = +((Date.now() - t0) / 1000).toFixed(2);
    } catch {}
  }
  let idle_s = null;
  try {
    await page.waitForLoadState('networkidle', { timeout: 20000 });
    idle_s = +((Date.now() - t0) / 1000).toFixed(2);
  } catch {}

  const vitals = await collectVitals(page);
  await page.close();
  return { ready_s, idle_s, ...vitals };
}

const browser = await chromium.launch({ headless: true });
const cold = [];
const warm = [];
const mobile = [];

try {
  // 1. Cold load (fresh context per sample)
  for (const p of cfg.pages) {
    const runs = [];
    for (let i = 0; i < samples; i++) {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, storageState });
      runs.push(await measureOnce(ctx, p));
      await ctx.close();
    }
    cold.push({ name: p.name, path: p.path, samples: runs });
  }

  // 2. Warm load (single shared context, 2 runs/page)
  const warmCtx = await browser.newContext({ viewport: { width: 1366, height: 768 }, storageState });
  for (const p of cfg.pages) {
    const runs = [];
    for (let i = 0; i < 2; i++) runs.push(await measureOnce(warmCtx, p));
    warm.push({ name: p.name, path: p.path, samples: runs });
  }
  await warmCtx.close();

  // 3. Mobile 4G slow + CPU 4x
  const mobileSet = new Set(cfg.mobilePages ?? cfg.pages.slice(0, 3).map((p) => p.name));
  for (const p of cfg.pages.filter((x) => mobileSet.has(x.name))) {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      storageState,
    });
    mobile.push({ name: p.name, path: p.path, ...(await measureOnce(ctx, p, { mobile4g: true })) });
    await ctx.close();
  }
} finally {
  await browser.close();
}

writeFileSync(resolve(outDir, 'perf_cold.json'), JSON.stringify(cold, null, 2));
writeFileSync(resolve(outDir, 'perf_warm.json'), JSON.stringify(warm, null, 2));
writeFileSync(resolve(outDir, 'perf_mobile.json'), JSON.stringify(mobile, null, 2));
console.log(`Saved perf_cold.json, perf_warm.json, perf_mobile.json to ${outDir}`);
