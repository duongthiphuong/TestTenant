/**
 * Đo «Xóa bộ lọc» trên /admin/Reports — cả Từ khóa + droplist (+ khoảng thời gian nếu có).
 * Mỗi tab: điền → chụp filled → bấm Xóa bộ lọc → chụp after → so khớp reset.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const evidenceRoot = path.join(repo, 'projects/MTTQ/defects/evidence');

let MTTQ_ADMIN_USER = 'admin';
let MTTQ_ADMIN_PASS = '';
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.trim().match(/^(?:export\s+)?MTTQ_ADMIN_USER\s*=\s*(.*)$/);
  if (m) MTTQ_ADMIN_USER = m[1].trim().replace(/^['"]|['"]$/g, '');
  const p = line.trim().match(/^(?:export\s+)?MTTQ_ADMIN_PASS\s*=\s*(.*)$/);
  if (p) MTTQ_ADMIN_PASS = p[1].trim().replace(/^['"]|['"]$/g, '');
}
if (!MTTQ_ADMIN_PASS) throw new Error('Missing MTTQ_ADMIN_PASS in .env');

const BASE = process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net';
const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
const OUT = path.join(evidenceRoot, 'L-79-reports-clear-filter-tabs', stamp);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const tabs = ['Báo cáo đến', 'Tự lập báo cáo', 'Báo cáo đi', 'Tra cứu báo cáo'];
const shot = (name) => path.join(OUT, 'shots', name);
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

async function login(page) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', MTTQ_ADMIN_USER);
  await page.fill('#password-input', MTTQ_ADMIN_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], input[type="submit"]').catch(() => null),
  ]);
}

async function clickTab(page, tab) {
  const loc = page.locator('.nav-tabs a, .nav-pills a, a.nav-link, button.nav-link, [role="tab"]').filter({ hasText: tab }).first();
  if ((await loc.count()) === 0) {
    // fallback: text match anywhere clickable near top
    const escaped = tab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const alt = page.locator('a,button').filter({ hasText: new RegExp('^\\s*' + escaped, 'i') }).first();
    if ((await alt.count()) === 0) return false;
    await alt.click();
  } else {
    await loc.click();
  }
  await page.waitForTimeout(1200);
  return true;
}

/** Snapshot filter controls in the card containing «Xóa bộ lọc». */
async function readFilterState(page) {
  return page.evaluate(() => {
    const clear = [...document.querySelectorAll('button, a')].find((b) => /xóa bộ lọc/i.test((b.textContent || '').trim()));
    if (!clear) return { ok: false, reason: 'no-clear-btn' };
    // card / panel chứa nút
    let root = clear.closest('.card, .card-body, .filter, form, .border, .shadow-sm') || clear.parentElement;
    for (let i = 0; i < 6 && root; i++) {
      const hasKeyword = root.querySelector('input');
      const hasSelect = root.querySelector('select, .select2, .e-dropdownbase, .e-multiselect, [role="combobox"]');
      if (hasKeyword || hasSelect) break;
      root = root.parentElement;
    }
    if (!root) return { ok: false, reason: 'no-filter-root' };

    const inputs = [...root.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"])')]
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({
        kind: 'input',
        name: el.name || el.id || el.getAttribute('placeholder') || '',
        placeholder: el.getAttribute('placeholder') || '',
        value: el.value || '',
      }));

    const selects = [...root.querySelectorAll('select')]
      .filter((el) => el.offsetParent !== null)
      .map((el) => {
        const opt = el.options[el.selectedIndex];
        return {
          kind: 'select',
          name: el.name || el.id || '',
          value: el.value || '',
          text: (opt?.textContent || '').replace(/\s+/g, ' ').trim(),
        };
      });

    // Syncfusion / Select2 display text
    const combos = [...root.querySelectorAll('.e-input-group, .select2-selection, .e-multiselect, [role="combobox"]')]
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({
        kind: 'combo',
        name: el.getAttribute('aria-labelledby') || el.id || el.className.slice(0, 40),
        text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      }));

    return { ok: true, inputs, selects, combos };
  });
}

async function fillKeyword(page, value) {
  const input = page.locator('input[placeholder*="Tiêu đề" i], input[placeholder*="ký báo cáo" i], input[placeholder*="báo cáo" i]').first();
  if ((await input.count()) === 0) return { filled: false };
  await input.click({ clickCount: 3 }).catch(() => null);
  await input.fill(value);
  await page.waitForTimeout(200);
  const v = await input.evaluate((el) => el.value).catch(() => '');
  return { filled: v === value, value: v };
}

/** Chọn option không phải «Tất cả» trên từng <select> native trong vùng lọc. */
async function fillNativeSelects(page) {
  const changed = [];
  const n = await page.locator('select:visible').count();
  for (let i = 0; i < n; i++) {
    const sel = page.locator('select:visible').nth(i);
    const info = await sel.evaluate((el) => {
      const opts = [...el.options].map((o, idx) => ({
        idx,
        value: o.value,
        text: (o.textContent || '').replace(/\s+/g, ' ').trim(),
      }));
      const pick = opts.find((o) => o.value && !/^tất cả$/i.test(o.text) && !/^--/.test(o.text) && o.text);
      return { name: el.name || el.id, pick, before: el.value, beforeText: el.options[el.selectedIndex]?.text };
    });
    if (!info.pick) continue;
    await sel.selectOption({ index: info.pick.idx }).catch(() => null);
    await page.waitForTimeout(200);
    const after = await sel.evaluate((el) => ({
      value: el.value,
      text: (el.options[el.selectedIndex]?.textContent || '').replace(/\s+/g, ' ').trim(),
    }));
    changed.push({ name: info.name, before: info.beforeText, after: after.text, value: after.value });
  }
  return changed;
}

/**
 * Droplist Syncfusion / custom: click mở → chọn dòng không phải «Tất cả».
 * Heuristic: label gần các ô Trạng thái / Mẫu báo cáo / Đơn vị.
 */
async function fillCustomDropdowns(page) {
  const changed = [];
  // Tìm các ô droplist hiển thị «Tất cả» gần vùng lọc
  const boxes = page.locator('.e-ddl, .e-multiselect, .select2-container, .e-input-group, [class*="dropdown"]').filter({ hasText: /Tất cả/i });
  const count = Math.min(await boxes.count(), 6);
  for (let i = 0; i < count; i++) {
    const box = boxes.nth(i);
    if (!(await box.isVisible().catch(() => false))) continue;
    const before = norm(await box.innerText().catch(() => ''));
    await box.click({ timeout: 3000 }).catch(() => null);
    await page.waitForTimeout(400);
    // popup list
    const option = page.locator(
      '.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item, .select2-results__option, .dropdown-menu.show .dropdown-item, [role="option"], .e-list-item',
    ).filter({ hasNotText: /^Tất cả$/i }).first();
    if ((await option.count()) === 0) {
      await page.keyboard.press('Escape').catch(() => null);
      continue;
    }
    const optText = norm(await option.innerText().catch(() => ''));
    if (!optText || /^tất cả$/i.test(optText)) {
      await page.keyboard.press('Escape').catch(() => null);
      continue;
    }
    await option.click({ timeout: 3000 }).catch(() => null);
    await page.waitForTimeout(400);
    const after = norm(await box.innerText().catch(() => ''));
    changed.push({ before, after, opted: optText });
  }
  return changed;
}

async function fillDateIfPossible(page) {
  const dateInput = page.locator('input[placeholder*="thời gian" i], input[placeholder*="ngày" i], .e-date-range .e-input, input[name*="Date" i], input[id*="Date" i]').first();
  if ((await dateInput.count()) === 0) return { filled: false };
  if (!(await dateInput.isVisible().catch(() => false))) return { filled: false };
  const before = await dateInput.evaluate((el) => el.value).catch(() => '');
  // thử gõ khoảng ngày đơn giản
  await dateInput.click().catch(() => null);
  await dateInput.fill('01/12/2026 - 07/12/2026').catch(() => null);
  await page.keyboard.press('Enter').catch(() => null);
  await page.waitForTimeout(300);
  const after = await dateInput.evaluate((el) => el.value).catch(() => '');
  return { filled: after !== before && after !== '', before, after };
}

function isDefaultSelectText(t) {
  const s = norm(t);
  return !s || /^tất cả$/i.test(s) || /^--/.test(s) || /^chọn/i.test(s);
}

function analyzeReset(beforeSnap, afterSnap, filledKeyword) {
  const issues = [];
  // keyword
  const kwAfter = (afterSnap.inputs || []).find((i) => /tiêu đề|ký báo cáo|báo cáo/i.test(i.placeholder) || /keyword|search|filter/i.test(i.name));
  const kwVal = kwAfter?.value ?? (afterSnap.inputs || [])[0]?.value;
  if (filledKeyword && kwVal !== '') {
    issues.push({ field: 'Từ khóa', expected: '', actual: kwVal });
  }
  // native selects
  for (const s of afterSnap.selects || []) {
    if (!isDefaultSelectText(s.text) && s.value) {
      issues.push({ field: `select:${s.name || s.text}`, expected: 'Tất cả / trống', actual: s.text });
    }
  }
  // combos still showing non-Tất cả
  for (const c of afterSnap.combos || []) {
    const t = norm(c.text);
    if (t && !/^tất cả$/i.test(t) && !/trạng thái|mẫu báo cáo|đơn vị/i.test(t) && t.length < 60) {
      // nếu text là nhãn field thì bỏ; nếu là giá trị đã chọn thì fail
      if (!/^\s*$/.test(t) && !/^tất cả/i.test(t) && !/(trạng thái|mẫu|đơn vị|khoảng)/i.test(t.split(' ')[0])) {
        // chỉ fail khi combo text không chứa «Tất cả» và khác trạng thái rỗng
        if (!/tất cả/i.test(t)) {
          issues.push({ field: `combo:${c.name}`, expected: 'Tất cả', actual: t });
        }
      }
    }
  }
  // inputs text còn giá trị (trừ date nếu không chắc)
  for (const i of afterSnap.inputs || []) {
    if (/tiêu đề|ký báo cáo/i.test(i.placeholder) && i.value) {
      issues.push({ field: i.placeholder || i.name, expected: '', actual: i.value });
    }
  }
  return issues;
}

async function runForTab(page, tab, seq) {
  const clearBtn = page.locator('button, a').filter({ hasText: /Xóa bộ lọc/i }).first();
  if ((await clearBtn.count()) === 0) {
    await page.screenshot({ path: shot(`${seq}-${tab}-no-clear.png`), fullPage: true });
    return { tab, ok: false, clearBtnFound: false, reason: 'Không thấy nút Xóa bộ lọc' };
  }

  const beforeSnap = await readFilterState(page);
  await page.screenshot({ path: shot(`${seq}-${tab}-before.png`), fullPage: true });

  const kw = await fillKeyword(page, `zzzz-raf-${seq}`);
  const nativeChanged = await fillNativeSelects(page);
  const customChanged = await fillCustomDropdowns(page);
  const dateFilled = await fillDateIfPossible(page);

  const filledSnap = await readFilterState(page);
  await page.screenshot({ path: shot(`${seq}-${tab}-filled.png`), fullPage: true });

  await clearBtn.click();
  await page.waitForTimeout(1200);

  const afterSnap = await readFilterState(page);
  await page.screenshot({ path: shot(`${seq}-${tab}-after.png`), fullPage: true });

  const issues = analyzeReset(beforeSnap, afterSnap, kw.filled);
  // kiểm tra thêm: nếu đã đổi native select thì phải về Tất cả
  for (const ch of nativeChanged) {
    const afterSel = (afterSnap.selects || []).find((s) => s.name === ch.name);
    if (afterSel && !isDefaultSelectText(afterSel.text) && afterSel.value === ch.value) {
      issues.push({ field: `select:${ch.name}`, expected: 'Tất cả', actual: afterSel.text });
    }
  }
  for (const ch of customChanged) {
    if (ch.after && !/tất cả/i.test(ch.after) && ch.after === ch.opted) {
      // after clear vẫn giữ option đã chọn
      const still = (afterSnap.combos || []).some((c) => norm(c.text).includes(ch.opted));
      if (still) issues.push({ field: 'droplist', expected: 'Tất cả', actual: ch.opted });
    }
  }

  // keyword must clear if we filled it
  if (kw.filled) {
    const still = (afterSnap.inputs || []).some((i) => i.value === kw.value);
    if (still) issues.push({ field: 'Từ khóa', expected: '', actual: kw.value });
  }

  const uniqIssues = [];
  const seen = new Set();
  for (const iss of issues) {
    const k = `${iss.field}|${iss.actual}`;
    if (seen.has(k)) continue;
    seen.add(k);
    uniqIssues.push(iss);
  }

  return {
    tab,
    ok: uniqIssues.length === 0 && kw.filled,
    clearBtnFound: true,
    keywordFilled: kw.filled,
    nativeChanged,
    customChanged,
    dateFilled,
    beforeSnap,
    filledSnap,
    afterSnap,
    issues: uniqIssues,
  };
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const report = { urlReports: `${BASE}/admin/Reports`, stamp, results: [], failTabs: [] };

try {
  await login(page);
  await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);

  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i];
    const seq = String(i + 1).padStart(2, '0');
    await clickTab(page, tab);
    const r = await runForTab(page, tab, seq);
    report.results.push(r);
    if (!r.ok) report.failTabs.push({ tab: r.tab, issues: r.issues, reason: r.reason, keywordFilled: r.keywordFilled });
    console.log(`${seq} ${tab}: ok=${r.ok} kw=${r.keywordFilled} native=${r.nativeChanged?.length || 0} custom=${r.customChanged?.length || 0} issues=${r.issues?.length || 0}`);
  }
} finally {
  await browser.close();
}

report.failCount = report.failTabs.length;
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
console.log(JSON.stringify({ failCount: report.failCount, failTabs: report.failTabs, out: OUT }, null, 2));
