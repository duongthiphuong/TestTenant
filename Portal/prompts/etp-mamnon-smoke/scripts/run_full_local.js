// Local orchestrator for PROMPT-etp-mamnon-smoke.md when MCP Playwright is unavailable.
// Usage:
//   set ETP_ADMIN_PASSWORD=...
//   node --use-system-ca run_full_local.js crawl_results_mn17_meta.json
//
// Crawl (03/04/05) via crawl_public.js; login/admin (01/01b/02/06) via
// mamnon_admin_batch.js. Step 07 compiled here. Step 08 etest SKIPPED trên MN.

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const SCRIPT_DIR = __dirname;
const CRAWL_SCRIPT = path.join(SCRIPT_DIR, 'crawl_public.js');
const RESULT_DIR = path.join(SCRIPT_DIR, '..', '..', '..', 'results', 'mn');
const THEME_MAP = { MN: 'mamnon' };
const MN_FORBIDDEN_MENU = ['Tạo thời khóa biểu', 'Ngân hàng câu hỏi', 'Ngân hàng đề thi', 'Ngân hàng đề thi & câu hỏi'];
const CRAWL_MAX_LINKS = 25;

const stepNames = {
  '01_login': 'Login SSO',
  '01b_admin_menu': 'Admin menu (đối chiếu baseline quantri)',
  '02_admin_tintuc_create': 'Admin TinTuc Create',
  '03_crawl_public_menu': 'Crawl menu công khai',
  '04_footer': 'Chân trang',
  '05_theme_check': 'Xác định theme',
  '06_crawl_admin_menu': 'Crawl menu Admin',
  '07_theme_specific_check': 'Check phủ định theo theme (MN: không có Tạo thời khóa biểu, không có Ngân hàng câu hỏi)',
  '08_etest_exams': 'Etest exams (SKIPPED trên MN)'
};

function tsSlug(d) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}
function hostOf(u) { try { return new URL(u).host; } catch (e) { return u; } }
function normUrl(u) {
  let url = String(u || '').trim();
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url.replace(/^\/+/, '');
  if (!url.endsWith('/')) url += '/';
  return url;
}

function loadPasswordFromAccount() {
  if (process.env.ETP_ADMIN_PASSWORD) return true;
  const accountPath = path.join(SCRIPT_DIR, '..', '..', '..', 'account.md');
  if (!fs.existsSync(accountPath)) return false;
  const text = fs.readFileSync(accountPath, 'utf8');
  const m = text.match(/Password:\s*<?([^>\r\n]+)>?/i);
  const pwd = m ? m[1].trim() : '';
  if (!pwd) return false;
  process.env.ETP_ADMIN_PASSWORD = pwd;
  return true;
}

function loadPlaywright() {
  const candidates = [
    path.join(SCRIPT_DIR, '..', '..', '..', '..', 'MTTQ', 'qa', 'playwright-pub', 'node_modules', 'playwright'),
    path.join(SCRIPT_DIR, '..', '..', '..', '..', 'Lumina', 'qa', 'ocr-testdata', 'node_modules', 'playwright-core')
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return require(p);
  }
  throw new Error('Playwright not found');
}

async function launchBrowser(chromium) {
  const errors = [];
  for (const opts of [
    { headless: true, channel: 'msedge' },
    { headless: true, channel: 'chrome' },
    { headless: true }
  ]) {
    try { return await chromium.launch(opts); } catch (e) { errors.push((opts.channel || 'chromium') + ': ' + e.message); }
  }
  throw new Error('Cannot launch browser: ' + errors.join(' | '));
}

function writeBatchReport({ startedAt, startedSlug, tenants, skipHosts, outputs, crawlByHost, adminByBase }) {
  if (!fs.existsSync(RESULT_DIR)) fs.mkdirSync(RESULT_DIR, { recursive: true });
  const now = new Date();
  const doneHosts = [...outputs.keys()];
  const passList = [];
  const failList = [];
  for (const t of tenants) {
    const host = hostOf(t.url);
    if (skipHosts.has(host)) continue;
    const out = outputs.get(host);
    if (!out) continue;
    if (out.status === 'PASS') passList.push(host);
    else failList.push({ host, out });
  }
  let md = `# Batch report — Smoke test ETP Mầm non\n\n`;
  md += `- Bắt đầu: ${startedAt}\n`;
  md += `- Cập nhật lần cuối: ${now.toISOString()}\n`;
  md += `- Tổng số tenant trong batch: ${tenants.length}\n`;
  md += `- Đã chạy xong: ${doneHosts.length}/${tenants.length - skipHosts.size}\n`;
  md += `- PASS toàn bộ 8/8 step: ${passList.length}/${doneHosts.length || 0}\n`;
  md += `- FAIL (≥1 step lỗi): ${failList.length}/${doneHosts.length || 0}\n\n`;
  md += `## Chi tiết tenant FAIL\n\n`;
  if (!failList.length) md += '(chưa có)\n\n';
  for (const { host, out } of failList) {
    md += `### ${host}\n`;
    for (const s of out.failedSteps || []) {
      const stepResult = (out.steps && out.steps[s]) || {};
      md += `- Step FAIL: \`${s}\` — ${stepNames[s] || s}\n`;
      md += `  - Actual: ${stepResult.message || JSON.stringify(stepResult).slice(0, 300)}\n`;
    }
    md += `- Result file: \`results/mn/${out._fname || ''}\`\n\n`;
  }
  md += `## Tenant PASS toàn bộ (chỉ liệt kê gọn, không chi tiết)\n\n`;
  md += `${passList.join(', ') || '(chưa có)'}\n\n`;
  md += `## Tenant SKIPPED (không có site riêng / đã sáp nhập)\n\n`;
  md += `${[...skipHosts].join(', ') || '(không có)'}\n`;
  const outPath = path.join(RESULT_DIR, `BATCH-REPORT-${startedSlug}.md`);
  fs.writeFileSync(outPath, md, 'utf8');
  return outPath;
}

function compileOne(t, admin, crawl, startedAt) {
  const baseUrl = t.url;
  const host = hostOf(baseUrl);
  const adminSteps = (admin && admin.steps) || {};
  const failedSteps = [];
  for (const key of ['01_login', '01b_admin_menu', '02_admin_tintuc_create', '06_crawl_admin_menu']) {
    if (adminSteps[key] && adminSteps[key].status === 'FAIL') failedSteps.push(key);
  }
  const s03 = (crawl && crawl.step03_crawl_public_menu) || {};
  const s03Fail = (s03.checked || []).some(c => c.status === 'FAIL') || (s03.externalInvalid || []).length > 0;
  if (crawl && s03Fail) failedSteps.push('03_crawl_public_menu');
  const s04 = (crawl && crawl.step04_footer) || {};
  const s04Fail = (s04.checked || []).some(c => c.status === 'FAIL');
  if (crawl && s04Fail) failedSteps.push('04_footer');
  const detectedTheme = (crawl && crawl.detectedTheme) || null;
  const themeSubstr = THEME_MAP[t.capHoc];
  const themeMatch = themeSubstr ? (detectedTheme ? detectedTheme.includes(themeSubstr) : false) : null;
  if (themeMatch === false) failedSteps.push('05_theme_check');
  const adminMenuItems = (adminSteps['06_crawl_admin_menu'] && adminSteps['06_crawl_admin_menu'].adminMenuItems) || [];
  let theme07Status = 'SKIPPED';
  let theme07Message = '';
  if (t.capHoc === 'MN' && adminMenuItems.length) {
    const forbiddenHit = MN_FORBIDDEN_MENU.filter(f => adminMenuItems.includes(f));
    theme07Status = forbiddenHit.length ? 'FAIL' : 'PASS';
    if (forbiddenHit.length) {
      theme07Message = 'menu không được có trên MN: ' + forbiddenHit.join(', ');
      failedSteps.push('07_theme_specific_check');
    }
  }
  const hn = baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const dotIdx = hn.indexOf('.');
  const etestUrl = dotIdx === -1 ? null : `https://${hn.slice(0, dotIdx)}-etest${hn.slice(dotIdx)}/admin/exams`;
  const step08 = t.capHoc === 'MN'
    ? { status: 'SKIPPED', message: 'Theme MN không hiển thị etest (Ngân hàng câu hỏi) trên menu — không goto ETEST_URL' }
    : adminSteps['08_etest_exams'];
  if (t.capHoc !== 'MN' && step08 && step08.status === 'FAIL') failedSteps.push('08_etest_exams');
  const overallStatus = failedSteps.length > 0 ? 'FAIL' : 'PASS';
  return {
    baseUrl, etestUrl, username: 'quantri',
    expectedTheme: t.capHoc, detectedTheme, themeMatch,
    startedAt, finishedAt: new Date().toISOString(), status: overallStatus, failedSteps,
    adminMenuItems,
    steps: {
      '01_login': adminSteps['01_login'],
      '01b_admin_menu': adminSteps['01b_admin_menu'],
      '02_admin_tintuc_create': adminSteps['02_admin_tintuc_create'],
      '03_crawl_public_menu': crawl ? { status: s03Fail ? 'FAIL' : 'PASS', ...s03 } : { status: 'SKIPPED', message: 'crawl chưa xong' },
      '04_footer': crawl ? { status: s04Fail ? 'FAIL' : 'PASS', ...s04 } : { status: 'SKIPPED', message: 'crawl chưa xong' },
      '05_theme_check': { status: themeMatch === false ? 'FAIL' : (themeMatch === true ? 'PASS' : 'SKIPPED'), detectedTheme, expectedTheme: t.capHoc, themeMatch },
      '06_crawl_admin_menu': adminSteps['06_crawl_admin_menu'],
      '07_theme_specific_check': { status: theme07Status, message: theme07Message || undefined },
      '08_etest_exams': step08
    }
  };
}

async function main() {
  const args = process.argv.slice(2);
  const adminOnly = args.includes('--admin-only');
  const crawlOnly = args.includes('--crawl-only');
  const metaPath = args.find(a => !a.startsWith('--')) || path.join(SCRIPT_DIR, 'crawl_results_mn17_meta.json');
  const raw = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const seen = new Set();
  const skipHosts = new Set();
  const tenants = [];
  for (const row of raw) {
    const url = normUrl(row.url);
    if (!url) continue;
    const host = hostOf(url);
    if (seen.has(host)) { continue; }
    seen.add(host);
    tenants.push({ url, capHoc: (row.capHoc || 'MN').trim() || 'MN' });
  }

  const startedAt = process.env.BATCH_STARTED_AT ? new Date(process.env.BATCH_STARTED_AT) : new Date();
  const startedSlug = process.env.BATCH_SLUG || tsSlug(startedAt);
  const urlsPath = path.join(SCRIPT_DIR, 'crawl_results_mn17_urls.json');
  const crawlOutPath = path.join(SCRIPT_DIR, 'crawl_results_mn17.json');
  const adminOutPath = path.join(SCRIPT_DIR, 'admin_results_mn17.json');
  fs.writeFileSync(urlsPath, JSON.stringify(tenants.map(t => t.url), null, 2), 'utf8');

  if (!fs.existsSync(RESULT_DIR)) fs.mkdirSync(RESULT_DIR, { recursive: true });
  console.log('BATCH-REPORT: ' + path.join(RESULT_DIR, `BATCH-REPORT-${startedSlug}.md`));
  console.log('tenants=' + tenants.length);

  if (!adminOnly) {
    console.log('--- crawl_public (steps 03/04/05) ---');
    if (fs.existsSync(crawlOutPath) && !crawlOnly) {
      console.log('reuse existing ' + crawlOutPath);
    } else if (!fs.existsSync(crawlOutPath) || crawlOnly) {
      if (fs.existsSync(crawlOutPath) && crawlOnly) {
        // recrawl only if caller asked --crawl-only and wants a fresh file: keep file if present to avoid accidental wipe
      }
      if (!fs.existsSync(crawlOutPath)) {
        const crawlRun = spawnSync(process.execPath, ['--use-system-ca', CRAWL_SCRIPT, urlsPath, crawlOutPath], {
          cwd: SCRIPT_DIR, stdio: 'inherit'
        });
        if (crawlRun.status !== 0) {
          console.error('crawl_public exit ' + crawlRun.status);
        }
      } else {
        console.log('reuse existing ' + crawlOutPath);
      }
    }
  }
  const crawlByHost = fs.existsSync(crawlOutPath) ? JSON.parse(fs.readFileSync(crawlOutPath, 'utf8')) : {};
  if (crawlOnly) {
    console.log('crawl hosts=' + Object.keys(crawlByHost).length);
    process.exit(0);
  }

  if (!loadPasswordFromAccount()) {
    console.error('BLOCKED: thiếu mật khẩu — điền Password trong Portal/account.md hoặc ETP_ADMIN_PASSWORD.');
    process.exit(2);
  }

  const tpl = fs.readFileSync(path.join(SCRIPT_DIR, 'mamnon_admin_batch.js'), 'utf8');
  const { chromium } = loadPlaywright();
  let adminByBase = fs.existsSync(adminOutPath) ? JSON.parse(fs.readFileSync(adminOutPath, 'utf8')) : {};
  const outputs = new Map();

  for (const t of tenants) {
    if (!adminByBase[t.url]) continue;
    outputs.set(hostOf(t.url), compileOne(t, adminByBase[t.url], crawlByHost[hostOf(t.url)], startedAt.toISOString()));
  }

  const pendingAll = tenants.filter(t => !adminByBase[t.url]);
  const limit = Number(process.env.MN_LIMIT || 0);
  const pending = limit > 0 ? pendingAll.slice(0, limit) : pendingAll;
  const workers = Math.max(1, Number(process.env.MN_WORKERS || 10));
  console.log('--- playwright admin workers=' + workers + ' pending=' + pending.length + '/' + tenants.length + ' ---');
  writeBatchReport({
    startedAt: startedAt.toISOString(), startedSlug, tenants, skipHosts,
    outputs, crawlByHost, adminByBase
  });

  let nextIdx = 0;
  function takeJob() {
    if (nextIdx >= pending.length) return null;
    const i = nextIdx++;
    return { t: pending[i], i };
  }
  let writeChain = Promise.resolve();
  function serialize(fn) {
    const p = writeChain.then(fn, fn);
    writeChain = p.catch(() => {});
    return p;
  }

  async function runOne(browser, t, i) {
    const host = hostOf(t.url);
    const baseForTpl = t.url.replace(/\/+$/, '');
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true, locale: 'vi-VN' });
    const page = await ctx.newPage();
    page.setDefaultTimeout(5000);
    try {
      await page.goto(baseForTpl + '/', { timeout: 30000, waitUntil: 'domcontentloaded' }).catch(() => {});
      const src = tpl
        .replace('const BASES = __BASES__;', 'const BASES = ' + JSON.stringify([baseForTpl]) + ';')
        .replace('const PASSWORD = "${ETP_ADMIN_PASSWORD}";', 'const PASSWORD = process.env.ETP_ADMIN_PASSWORD;');
      const fn = eval('(' + src + ')');
      const rawOut = await fn(page);
      adminByBase[t.url] = rawOut[baseForTpl] || rawOut[t.url] || rawOut;
    } catch (e) {
      adminByBase[t.url] = { fatalError: e.message, steps: { '01_login': { status: 'FAIL', message: 'exception: ' + e.message } } };
    } finally {
      try { await ctx.close(); } catch (e) {}
    }

    await serialize(() => {
      fs.writeFileSync(adminOutPath, JSON.stringify(adminByBase, null, 2), 'utf8');
      const crawl = crawlByHost[host];
      if (!crawl) {
        console.log('[' + (i + 1) + '/' + pending.length + '] ' + host + ' admin-saved crawl-pending');
        return;
      }
      const compiled = compileOne(t, adminByBase[t.url], crawl, startedAt.toISOString());
      if (compiled.status === 'FAIL') {
        const fname = `${host}-${tsSlug(new Date())}.json`;
        compiled._fname = fname;
        fs.writeFileSync(path.join(RESULT_DIR, fname), JSON.stringify(compiled, null, 2), 'utf8');
      }
      outputs.set(host, compiled);
      writeBatchReport({
        startedAt: startedAt.toISOString(), startedSlug, tenants, skipHosts,
        outputs, crawlByHost, adminByBase
      });
      const login = (((adminByBase[t.url] || {}).steps || {})['01_login'] || {}).status;
      console.log('[' + (i + 1) + '/' + pending.length + '] ' + host + ' ' + compiled.status + ' login=' + login);
    });
  }

  async function worker() {
    const browser = await launchBrowser(chromium);
    try {
      while (true) {
        const job = takeJob();
        if (!job) break;
        await runOne(browser, job.t, job.i);
      }
    } finally {
      try { await browser.close(); } catch (e) {}
    }
  }

  await Promise.all(Array.from({ length: Math.min(workers, pending.length || 1) }, () => worker()));

  // compile any tenants that were resume-skipped
  for (const t of tenants) {
    const host = hostOf(t.url);
    if (outputs.has(host)) continue;
    if (!adminByBase[t.url]) continue;
    const compiled = compileOne(t, adminByBase[t.url], crawlByHost[host], startedAt.toISOString());
    if (compiled.status === 'FAIL' && !compiled._fname) {
      const fname = `${host}-${tsSlug(new Date())}.json`;
      compiled._fname = fname;
      fs.writeFileSync(path.join(RESULT_DIR, fname), JSON.stringify(compiled, null, 2), 'utf8');
    }
    outputs.set(host, compiled);
  }
  const report = writeBatchReport({
    startedAt: startedAt.toISOString(), startedSlug, tenants, skipHosts,
    outputs, crawlByHost, adminByBase
  });
  const passN = [...outputs.values()].filter(o => o.status === 'PASS').length;
  const failN = [...outputs.values()].filter(o => o.status === 'FAIL').length;
  console.log(`DONE ${outputs.size}/${tenants.length} — PASS ${passN}, FAIL ${failN}`);
  console.log(report);
}

main().catch(e => { console.error(e); process.exit(1); });
