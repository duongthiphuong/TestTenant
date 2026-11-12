/**
 * Đo tiêu chí 1.5 — Hiệu năng tải trang UX (CV BKHCN / TT 22/2023 Điều 6 · Phụ lục II)
 * Ngưỡng: FCP~nội dung đầu tiên <3s · LCP~nội dung lâu nhất <4s · Load~tải nội dung <5.8s · request <0.6s
 * Không tạo dữ liệu nghiệp vụ. Credential chỉ từ env.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.PORTAL_BASE_URL || 'https://ctt-langson2.qchub.vn').replace(/\/$/, '');
const USER = process.env.PORTAL_USER || '';
const PASS = process.env.PORTAL_PASS || '';
const RUNS = Math.max(3, Number(process.env.RUNS || 3));
const OUT_DIR = path.join(__dirname, '..', 'results');
const TS = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN_DIR = path.join(OUT_DIR, `PORTAL-UX-1.5-${TS}`);

const THRESH = {
  firstContent: 3.0, // s — nội dung đầu tiên
  largestContent: 4.0, // s — nội dung lâu nhất
  fullContent: 5.8, // s — tải nội dung đầy đủ
  response: 0.6, // s — mỗi request
};

function median(arr) {
  const a = [...arr].sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

function verdict(ok) {
  return ok ? 'ĐẠT' : 'KHÔNG ĐẠT';
}

async function measureOnce(browser, label, url, { authenticated = false, storageState } = {}) {
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
    ...(storageState ? { storageState } : {}),
  });
  const page = await context.newPage();
  const requests = [];

  page.on('response', async (res) => {
    try {
      const req = res.request();
      const timing = res.request().timing();
      // Playwright request timing: responseEnd - startTime ≈ total; TTFB ≈ responseStart - requestStart
      const ttfbMs =
        timing && timing.responseStart >= 0 && timing.requestStart >= 0
          ? timing.responseStart - timing.requestStart
          : null;
      const totalMs =
        timing && timing.responseEnd >= 0 && timing.requestStart >= 0
          ? timing.responseEnd - timing.requestStart
          : null;
      requests.push({
        url: res.url().slice(0, 200),
        status: res.status(),
        resourceType: req.resourceType(),
        ttfbMs,
        totalMs,
      });
    } catch (_) {
      /* ignore */
    }
  });

  // Inject PerformanceObserver early
  await page.addInitScript(() => {
    window.__ux = { fcp: null, lcp: null, load: null, domContentLoaded: null };
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (e.name === 'first-contentful-paint') window.__ux.fcp = e.startTime;
        }
      }).observe({ type: 'paint', buffered: true });
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length) window.__ux.lcp = entries[entries.length - 1].startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch (_) {
      /* older */
    }
  });

  const navStart = Date.now();
  const resp = await page.goto(url, { waitUntil: 'load', timeout: 90000 });
  // Wait a bit for LCP to settle (images/widgets)
  await page.waitForTimeout(2500);
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 });
  } catch (_) {
    /* soft */
  }
  await page.waitForTimeout(1000);

  const metrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const paints = performance.getEntriesByType('paint');
    const fcpPaint = paints.find((p) => p.name === 'first-contentful-paint');
    let lcp = window.__ux && window.__ux.lcp;
    try {
      const lcpEntries = performance.getEntriesByType('largest-contentful-paint');
      if (lcpEntries && lcpEntries.length) lcp = lcpEntries[lcpEntries.length - 1].startTime;
    } catch (_) {}
    return {
      title: document.title,
      readyState: document.readyState,
      fcpMs: (window.__ux && window.__ux.fcp) || (fcpPaint && fcpPaint.startTime) || null,
      lcpMs: lcp || null,
      domContentLoadedMs: nav ? nav.domContentLoadedEventEnd : null,
      loadEventMs: nav ? nav.loadEventEnd : null,
      ttfbDocMs: nav ? nav.responseStart : null,
      transferSize: nav ? nav.transferSize : null,
      url: location.href,
    };
  });

  const shot = path.join(RUN_DIR, `${label}.png`);
  await page.screenshot({ path: shot, fullPage: false });

  const slow = requests
    .filter((r) => r.ttfbMs != null && r.ttfbMs / 1000 >= THRESH.response)
    .sort((a, b) => b.ttfbMs - a.ttfbMs)
    .slice(0, 25);

  const maxTtfb = requests.reduce((m, r) => Math.max(m, r.ttfbMs || 0), 0);

  await context.close();

  return {
    label,
    url: metrics.url,
    httpStatus: resp ? resp.status() : null,
    wallMs: Date.now() - navStart,
    fcpS: metrics.fcpMs != null ? metrics.fcpMs / 1000 : null,
    lcpS: metrics.lcpMs != null ? metrics.lcpMs / 1000 : null,
    loadS: metrics.loadEventMs != null ? metrics.loadEventMs / 1000 : null,
    dclS: metrics.domContentLoadedMs != null ? metrics.domContentLoadedMs / 1000 : null,
    docTtfbS: metrics.ttfbDocMs != null ? metrics.ttfbDocMs / 1000 : null,
    maxRequestTtfbS: maxTtfb / 1000,
    requestCount: requests.length,
    slowRequests: slow.map((r) => ({
      status: r.status,
      type: r.resourceType,
      ttfbS: +(r.ttfbMs / 1000).toFixed(3),
      totalS: r.totalMs != null ? +(r.totalMs / 1000).toFixed(3) : null,
      url: r.url,
    })),
    title: metrics.title,
    screenshot: path.relative(path.join(__dirname, '..', '..'), shot).replace(/\\/g, '/'),
    authenticated,
  };
}

async function loginAndSaveState(browser) {
  if (!USER || !PASS) return null;
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });

  // Heuristic login paths for Portal / DNN / custom
  const candidates = [
    BASE + '/login',
    BASE + '/Login',
    BASE + '/admin',
    BASE + '/Admin',
    BASE + '/dang-nhap',
  ];

  let loggedIn = false;
  for (const loginUrl of candidates) {
    try {
      await page.goto(loginUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    } catch (_) {
      continue;
    }
    const userSel = page.locator(
      'input[name="username"], input[name="Username"], input[name="email"], input[type="email"], input#username, input#Username, input[placeholder*="Tài khoản"], input[placeholder*="tên đăng nhập"], input[placeholder*="Username"]'
    ).first();
    const passSel = page.locator('input[type="password"]').first();
    if ((await userSel.count()) === 0 || (await passSel.count()) === 0) continue;

    await userSel.fill(USER);
    await passSel.fill(PASS);
    const submit = page.locator(
      'button[type="submit"], input[type="submit"], button:has-text("Đăng nhập"), button:has-text("Login"), a:has-text("Đăng nhập")'
    ).first();
    if (await submit.count()) await submit.click();
    else await passSel.press('Enter');

    await page.waitForTimeout(4000);
    const url = page.url();
    const body = await page.locator('body').innerText().catch(() => '');
    if (!/sai mật khẩu|invalid|đăng nhập thất bại|incorrect/i.test(body) && !/\/login/i.test(url)) {
      loggedIn = true;
      break;
    }
    // still on login form with error — try next
  }

  // Also try homepage login widget
  if (!loggedIn) {
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    const userSel = page.locator('input[type="password"]').locator('xpath=preceding::input[1]').first();
    const passSel = page.locator('input[type="password"]').first();
    if ((await passSel.count()) > 0) {
      const nearUser = page.locator(
        'input:not([type="password"]):not([type="hidden"])'
      ).first();
      if (await nearUser.count()) {
        await nearUser.fill(USER);
        await passSel.fill(PASS);
        const submit = page.locator('button:has-text("Đăng nhập"), input[type="submit"]').first();
        if (await submit.count()) await submit.click();
        await page.waitForTimeout(4000);
        loggedIn = !/\/login/i.test(page.url()) || (await page.locator('input[type="password"]').count()) === 0;
      }
    }
  }

  const statePath = path.join(RUN_DIR, 'auth-state.json');
  if (loggedIn) {
    await context.storageState({ path: statePath });
    await page.screenshot({ path: path.join(RUN_DIR, 'after-login.png') });
  } else {
    await page.screenshot({ path: path.join(RUN_DIR, 'login-failed.png'), fullPage: true });
  }
  await context.close();
  return loggedIn ? statePath : null;
}

(async () => {
  fs.mkdirSync(RUN_DIR, { recursive: true });

  // Env fingerprint (E-02) — no secrets
  const gate = {
    target: BASE,
    accountAlias: USER ? 'adminqc' : '(anonymous)',
    time: new Date().toISOString(),
    tool: 'playwright-chromium + PerformanceObserver (FCP/LCP/nav Timing)',
    bandwidthNote: 'Máy đo local — chưa chứng minh ≥100 Mbps theo CV; ghi nhận điều kiện thực tế.',
    thresholds: THRESH,
    source: 'CV BKHCN 2026 mục 1.5 · Điều 6 TT 22/2023/TT-BTTTT Phụ lục II',
  };

  // Reachability
  let status = null;
  try {
    const r = await fetch(BASE + '/', { method: 'GET', redirect: 'follow' });
    status = r.status;
  } catch (e) {
    const report = `# BLOCKED — không tới được target\n\n- URL: ${BASE}\n- Lỗi: ${e.message}\n`;
    fs.writeFileSync(path.join(RUN_DIR, 'REPORT.md'), report, 'utf8');
    console.error('BLOCKED', e.message);
    process.exit(2);
  }
  gate.httpStatusHome = status;

  const browser = await chromium.launch({ headless: true });

  const publicRuns = [];
  for (let i = 1; i <= RUNS; i++) {
    const m = await measureOnce(browser, `public-home-run${i}`, BASE + '/', { authenticated: false });
    publicRuns.push(m);
    console.log(
      JSON.stringify({
        run: i,
        fcpS: m.fcpS,
        lcpS: m.lcpS,
        loadS: m.loadS,
        maxReqTtfbS: m.maxRequestTtfbS,
        status: m.httpStatus,
      })
    );
  }

  let authState = null;
  let adminRuns = [];
  if (USER && PASS) {
    authState = await loginAndSaveState(browser);
    if (authState) {
      for (let i = 1; i <= RUNS; i++) {
        const m = await measureOnce(browser, `authed-home-run${i}`, BASE + '/', {
          authenticated: true,
          storageState: authState,
        });
        adminRuns.push(m);
        console.log(
          JSON.stringify({
            scope: 'authed',
            run: i,
            fcpS: m.fcpS,
            lcpS: m.lcpS,
            loadS: m.loadS,
            maxReqTtfbS: m.maxRequestTtfbS,
          })
        );
      }
    } else {
      console.log(JSON.stringify({ login: 'FAILED', note: 'Đo public vẫn giữ; admin BLOCKED' }));
    }
  }

  await browser.close();

  function summarize(runs) {
    const fcp = runs.map((r) => r.fcpS).filter((x) => x != null);
    const lcp = runs.map((r) => r.lcpS).filter((x) => x != null);
    const load = runs.map((r) => r.loadS).filter((x) => x != null);
    const maxReq = runs.map((r) => r.maxRequestTtfbS);
    const med = {
      fcpS: fcp.length ? +median(fcp).toFixed(3) : null,
      lcpS: lcp.length ? +median(lcp).toFixed(3) : null,
      loadS: load.length ? +median(load).toFixed(3) : null,
      maxRequestTtfbS: +median(maxReq).toFixed(3),
    };
    const checks = {
      firstContent: med.fcpS != null ? med.fcpS < THRESH.firstContent : null,
      largestContent: med.lcpS != null ? med.lcpS < THRESH.largestContent : null,
      fullContent: med.loadS != null ? med.loadS < THRESH.fullContent : null,
      response: med.maxRequestTtfbS < THRESH.response,
    };
    // Aggregate slow requests across runs (unique by url prefix)
    const slowMap = new Map();
    for (const r of runs) {
      for (const s of r.slowRequests) {
        const key = s.url.split('?')[0];
        const prev = slowMap.get(key);
        if (!prev || s.ttfbS > prev.ttfbS) slowMap.set(key, s);
      }
    }
    return { med, checks, slowTop: [...slowMap.values()].sort((a, b) => b.ttfbS - a.ttfbS).slice(0, 20), runs };
  }

  const publicSum = summarize(publicRuns);
  const adminSum = adminRuns.length ? summarize(adminRuns) : null;

  const raw = { gate, public: publicSum, authenticated: adminSum, loginOk: !!authState };
  fs.writeFileSync(path.join(RUN_DIR, 'raw.json'), JSON.stringify(raw, null, 2), 'utf8');

  // Remove auth-state from disk after use (contains cookies — not for commit)
  if (authState && fs.existsSync(authState)) {
    try {
      fs.unlinkSync(authState);
    } catch (_) {}
  }

  function block(title, sum) {
    if (!sum) return `## ${title}\n\nBLOCKED — không đăng nhập được (alias \`adminqc\`).\n`;
    const { med, checks, slowTop } = sum;
    const rows = [
      ['1. Nội dung đầu tiên (≈FCP)', med.fcpS, THRESH.firstContent, checks.firstContent],
      ['2. Nội dung lâu nhất (≈LCP)', med.lcpS, THRESH.largestContent, checks.largestContent],
      ['3. Tải nội dung (≈Load)', med.loadS, THRESH.fullContent, checks.fullContent],
      ['4. Đáp ứng request (max TTFB)', med.maxRequestTtfbS, THRESH.response, checks.response],
    ];
    let md = `## ${title}\n\n| STT yêu cầu | Median đo | Ngưỡng | Kết luận |\n|---|---:|---:|---|\n`;
    for (const [name, val, th, ok] of rows) {
      const v = val == null ? 'KHÔNG ĐO ĐƯỢC' : `${val}s`;
      const c = ok == null ? 'BLOCKED' : verdict(ok);
      md += `| ${name} | ${v} | < ${th}s | **${c}** |\n`;
    }
    if (slowTop.length) {
      md += `\n### Request có TTFB ≥ ${THRESH.response}s (mẫu)\n\n| TTFB (s) | Status | Type | URL |\n|---:|---:|---|---|\n`;
      for (const s of slowTop) {
        md += `| ${s.ttfbS} | ${s.status} | ${s.type} | \`${s.url}\` |\n`;
      }
    } else {
      md += `\nKhông có request nào TTFB ≥ ${THRESH.response}s trong các lần đo.\n`;
    }
    return md;
  }

  const allPublicOk =
    publicSum.checks.firstContent &&
    publicSum.checks.largestContent &&
    publicSum.checks.fullContent &&
    publicSum.checks.response;

  let report = `# Báo cáo đo tiêu chí 1.5 — Hiệu năng tải trang UX

## Dấu vân tay môi trường (E-02)

| Mục | Giá trị |
|---|---|
| URL | \`${gate.target}\` |
| HTTP trang chủ | ${gate.httpStatusHome} |
| Tài khoản (alias) | \`${gate.accountAlias}\` |
| Thời điểm | ${gate.time} |
| Công cụ | ${gate.tool} |
| Số lần đo / scope | ${RUNS} (lấy median) |
| Căn cứ | ${gate.source} |
| Băng thông | ${gate.bandwidthNote} |
| Cleanup | Không tạo bản ghi nghiệp vụ / prefix QA-AUTOTEST — chỉ đo tải trang + đăng nhập phiên. Đã xoá storageState sau đo. |

## Kết luận tổng (trang chủ công khai)

**${allPublicOk ? 'ĐẠT cả 4 yêu cầu (theo median)' : 'CHƯA ĐẠT đủ 4 yêu cầu — xem bảng'}**

> Lưu ý ánh xạ: CV không ghi tên chỉ số Chrome. Phép đo dùng FCP / LCP / \`loadEventEnd\` / TTFB request — khớp mô tả Phụ lục II. Nếu Bộ KHCN dùng công cụ khác, số có thể lệch; đây là bằng chứng nội bộ QA.

${block('Trang chủ công khai (chưa đăng nhập)', publicSum)}

${block('Trang chủ sau đăng nhập (alias adminqc)', adminSum)}

## Ảnh bằng chứng

${publicRuns.map((r) => `- \`${r.screenshot}\``).join('\n')}
${adminRuns.map((r) => `- \`${r.screenshot}\``).join('\n')}

## Raw

- \`projects/Portal/perf/results/PORTAL-UX-1.5-${TS}/raw.json\`
`;

  fs.writeFileSync(path.join(RUN_DIR, 'REPORT.md'), report, 'utf8');
  // Also copy short alias
  fs.writeFileSync(path.join(OUT_DIR, `PORTAL-UX-1.5-${TS}.md`), report, 'utf8');
  console.log('REPORT', path.join(RUN_DIR, 'REPORT.md'));
  console.log(JSON.stringify({ publicMed: publicSum.med, publicChecks: publicSum.checks, loginOk: !!authState }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
