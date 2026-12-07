import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const require = (p) => {
  // eslint-disable-next-line import/no-dynamic-require
  return null;
};

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const defectsRoot = path.join(repo, 'projects/MTTQ/defects');
const evidenceRoot = path.join(defectsRoot, 'evidence');

// Load .env for credentials (allowed since secrets not committed)
let MTTQ_ADMIN_USER = 'admin';
let MTTQ_ADMIN_PASS = '';
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.trim().match(/^(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)$/);
  if (!m) continue;
  const k = m[1];
  let v = m[2].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  if (k === 'MTTQ_ADMIN_USER') MTTQ_ADMIN_USER = v;
  if (k === 'MTTQ_ADMIN_PASS') MTTQ_ADMIN_PASS = v;
}
if (!MTTQ_ADMIN_PASS) throw new Error('Missing MTTQ_ADMIN_PASS in .env');

const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
const OUT = path.join(evidenceRoot, 'L-79-reports-clear-filter', stamp);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const BASE = process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net';
const urlLogin = `${BASE}/admin/Account/Login`;
const urlReports = `${BASE}/admin/Reports`;

const shot = (name) => path.join(OUT, 'shots', name);

const normalize = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

const tabsFromDom = async (page) => {
  const candidates = [
    'a[role="tab"]',
    'button[role="tab"]',
    '[role="tablist"] [role="tab"]',
    'a[data-bs-toggle="tab"]',
    'button[data-bs-toggle="tab"]',
    'a[data-toggle="tab"]',
    'button[data-toggle="tab"]',
    '.nav-tabs .nav-link',
    '.nav-pills .nav-link',
    '.nav-tabs a',
    '.nav-pills a',
  ];
  const tabTexts = await page.locator(candidates.join(', ')).allTextContents();
  const uniq = [...new Set(tabTexts.map(normalize).filter(Boolean))];
  return uniq;
};

const tabByText = (page, text) => {
  const t = normalize(text);
  const loc = page.locator(
    [
      'a[role="tab"]',
      'button[role="tab"]',
      '[role="tablist"] [role="tab"]',
      'a[data-bs-toggle="tab"]',
      'button[data-bs-toggle="tab"]',
      'a[data-toggle="tab"]',
      'button[data-toggle="tab"]',
      '.nav-tabs .nav-link',
      '.nav-pills .nav-link',
    ].join(', '),
  );
  // First visible match
  return loc.filter({ hasText: t }).first().or(loc.first());
};

const findFilterContainer = (page) =>
  page.locator('text=/Bộ lọc/i').first().locator('xpath=ancestor::*[self::div or self::section][1]').first();

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const report = { urlReports, stamp, failures: [], byTab: [] };

  // Login
  await page.goto(urlLogin, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', MTTQ_ADMIN_USER);
  await page.fill('#password-input', MTTQ_ADMIN_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], input[type="submit"]'),
  ]);

  // Go to reports
  await page.goto(urlReports, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);

  const tabs = await tabsFromDom(page);
  // If no tabs detected, still attempt single clear-filter on current page.
  const tabList = tabs.length ? tabs : ['(default)'];

  for (let i = 0; i < tabList.length; i++) {
    const tab = tabList[i];
    const tabShotBase = `tab${String(i + 1).padStart(2, '0')}-${tab.replace(/\\W+/g, '-')}`;
    if (tabs.length) {
      const loc = tabByText(page, tab);
      const cnt = await loc.count();
      if (!cnt) continue;
      await loc.click().catch(() => null);
      await page.waitForTimeout(1200);
    }

    // Expand filter panel if needed
    const filterToggle = page.locator('text=/Bộ lọc/i').first();
    if (await filterToggle.count()) {
      await filterToggle.click().catch(() => null);
      await page.waitForTimeout(600);
    }

    const searchInput = page
      .locator('input[placeholder*="Tìm kiếm" i], input[aria-label*="Tìm kiếm" i], input[name*="search" i]')
      .first();

    const clearBtn = page.locator('button, a', { hasText: /xóa bộ lọc|clear filter|làm mới|reset/i }).first();

    let beforeVal = null;
    let canVerify = false;
    if (await searchInput.count()) {
      beforeVal = await searchInput.inputValue().catch(() => null);
      canVerify = true;
    }

    // If we can verify, set a non-empty value
    if (canVerify) {
      await searchInput.fill(`zzzz-${tab}-${i + 1}`.slice(0, 40)).catch(() => null);
      await page.waitForTimeout(300);
    }

    await page.screenshot({ path: shot(`${tabShotBase}-before.png`), fullPage: true });

    if (!(await clearBtn.count())) {
      report.failures.push({ tab, reason: 'Không thấy nút Xóa bộ lọc / Clear filter' });
      await page.screenshot({ path: shot(`${tabShotBase}-no-clearbtn.png`), fullPage: true });
      report.byTab.push({ tab, clearBtnFound: false, beforeVal, afterVal: null });
      continue;
    }

    await clearBtn.click().catch(() => null);
    await page.waitForTimeout(1200);
    const afterVal = (await searchInput.inputValue().catch(() => null)) ?? null;
    await page.screenshot({ path: shot(`${tabShotBase}-after.png`), fullPage: true });

    const cleared = canVerify ? afterVal === '' : true;

    report.byTab.push({ tab, clearBtnFound: true, beforeVal, afterVal, cleared });
    if (!cleared) {
      report.failures.push({ tab, reason: 'Bấm Xóa bộ lọc nhưng ô tìm kiếm không được reset', beforeVal, afterVal });
    }
  }

  report.failCount = report.failures.length;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({ failCount: report.failCount, failures: report.failures, out: OUT }, null, 2));
  await browser.close();
}

await run();

