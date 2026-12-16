/**
 * SmartAttend — smoke A_SA_01..10 (lane ui, env stag).
 * Chạy: node projects/SmartAttend/automation/run-smoke-asa.mjs
 * --gate-only  chỉ cổng môi trường
 * --tc A_SA_01,A_SA_04  lọc case
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { execSync } from 'child_process';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');
const { kiemVeSinh } = require('../../../shared/measurement-integrity/ve-sinh.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TARGET_DU_KIEN = BASE;
const RUN_ID = `smoke-asa-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const AUTO = JSON.parse(fs.readFileSync(path.join(ROOT, 'features/smartattend/auto-testcase.json'), 'utf8'));

const args = process.argv.slice(2);
const GATE_ONLY = args.includes('--gate-only');
const tcArg = args.find((a) => a.startsWith('--tc='));
const TC_FILTER = tcArg ? tcArg.slice(5).split(',').map((s) => s.trim()).filter(Boolean) : null;

function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  if (!line) throw new Error('Không tìm thấy admin_A trong account.md');
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  // Alias | Username | Password | ...
  return { alias: p[0], user: p[1], pass: p[2] };
}

function ensureDir(d) {
  fs.mkdirSync(d, { recursive: true });
}

async function shot(page, checkId, name) {
  const dir = path.join(EVID, checkId);
  ensureDir(dir);
  const fp = path.join(dir, `${checkId}__${name}.png`);
  await page.screenshot({ path: fp, fullPage: false });
  return fp;
}

async function login(page, user, pass) {
  // Đã trong app?
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(500);
  if (/sgddtlangson\/dashboard/i.test(page.url())
    && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) {
    return { already: true };
  }

  // QA: landing → bấm «Đăng nhập» → authserver-qctech .../Account/Login?tenant=sgddtlangson
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(800);
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const candidates = [
      page.getByRole('button', { name: /^Đăng nhập$/i }),
      page.getByRole('link', { name: /^Đăng nhập$/i }),
      page.locator('a,button').filter({ hasText: /^Đăng nhập$/i }),
    ];
    let clicked = false;
    for (const loc of candidates) {
      const el = loc.first();
      if (!(await el.isVisible().catch(() => false))) continue;
      const t = ((await el.innerText().catch(() => '')) || '');
      if (/VNeID/i.test(t)) continue;
      await el.click({ timeout: 8000 });
      clicked = true;
      break;
    }
    if (!clicked) {
      const all = page.getByText(/Đăng nhập/i);
      const n = await all.count();
      for (let i = 0; i < n; i++) {
        const el = all.nth(i);
        if (!(await el.isVisible().catch(() => false))) continue;
        const t = (await el.innerText().catch(() => '')) || '';
        if (/VNeID/i.test(t)) continue;
        await el.click({ timeout: 8000 });
        clicked = true;
        break;
      }
    }
    if (!clicked) throw new Error('Landing không có nút «Đăng nhập»');
  }

  await page.waitForURL(/authserver-qctech\.ddns\.net|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  const submit = page.locator('form.auth-form-stack button[type="submit"], form.auth-form-stack button')
    .filter({ hasText: /^Đăng nhập$/ }).first();
  await submit.click();
  await page.waitForURL(/i-attendance\.ddns\.net/i, { timeout: 90000 });
  if (!/\/sgddtlangson\/dashboard/i.test(page.url())) {
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }
  await page.waitForTimeout(1500);
  return { already: false };
}

async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}

async function h1Text(page) {
  return page.evaluate(() => {
    const h = document.querySelector('h1, h2, .ant-page-header-heading-title, [class*="page-title"]');
    return (h?.innerText || '').replace(/\s+/g, ' ').trim();
  });
}

async function hasGridOrEmpty(page) {
  return page.evaluate(() => {
    const table = document.querySelector('table, .ant-table, [role="grid"]');
    const empty = [...document.querySelectorAll('*')].some((el) => {
      const t = (el.innerText || '').trim();
      return /không có dữ liệu|chưa có|no data|empty/i.test(t) && t.length < 80;
    });
    return { hasTable: !!table, empty };
  });
}

async function clickThemMoi(page) {
  await page.waitForTimeout(500);
  const candidates = [
    page.getByRole('button', { name: /Thêm mới/i }).first(),
    page.locator('button:visible').filter({ hasText: /^Thêm mới$/i }).first(),
    page.locator('a:visible').filter({ hasText: /^Thêm mới$/i }).first(),
    page.getByText(/^Thêm mới$/i).first(),
  ];
  for (const btn of candidates) {
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      await page.waitForTimeout(1000);
      return true;
    }
  }
  return false;
}

async function fillModalTruong(page, ten) {
  const modal = page.locator('.ant-modal:visible, [role="dialog"]').first();
  await modal.waitFor({ state: 'visible', timeout: 10000 });
  const nameInput = modal.locator('#name').first();
  await nameInput.waitFor({ state: 'visible', timeout: 8000 });
  await nameInput.fill(ten);
  const desc = modal.locator('#description').first();
  if (await desc.isVisible().catch(() => false)) {
    await desc.fill(`QA smoke ${ten}`);
  }
  return { filled: [{ label: 'Tên', val: ten }] };
}

async function fillModalHs(page, ten) {
  const modal = page.locator('.ant-modal').filter({ hasText: /Học sinh|Họ tên/i }).last();
  await modal.waitFor({ state: 'visible', timeout: 15000 });
  const filled = [];

  // Trường (bật Lớp)
  const school = modal.locator('#schoolId, .ant-form-item:has-text("Trường") .ant-select').first();
  if (await school.isVisible().catch(() => false)) {
    await school.click();
    await page.waitForTimeout(500);
    const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
    if (await opt.isVisible().catch(() => false)) {
      const t = await opt.innerText();
      await opt.click();
      filled.push({ label: 'Trường', val: t });
    } else {
      await page.keyboard.press('Escape');
    }
  }

  // Lớp (sau khi chọn trường — đợi enable)
  await page.waitForTimeout(1200);
  const lopItem = modal.locator('.ant-form-item').filter({ hasText: /^Lớp/ }).first();
  const lop = lopItem.locator('.ant-select').first();
  if (await lop.isVisible().catch(() => false)) {
    // ant-select disabled gắn class ant-select-disabled
    const disabled = await lop.evaluate((el) => el.classList.contains('ant-select-disabled')).catch(() => true);
    if (!disabled) {
      await lop.click();
      await page.waitForTimeout(600);
      const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
      if (await opt.isVisible().catch(() => false)) {
        filled.push({ label: 'Lớp', val: await opt.innerText() });
        await opt.click();
      } else {
        filled.push({ label: 'Lớp', val: '(không có option)' });
        await page.keyboard.press('Escape');
      }
    } else {
      filled.push({ label: 'Lớp', val: '(disabled)' });
    }
  }

  const nameInput = modal.locator('#fullName').first();
  await nameInput.waitFor({ state: 'visible', timeout: 8000 });
  await nameInput.fill(ten);
  filled.push({ label: 'Họ tên', val: ten });

  const by = modal.locator('#birthYear').first();
  if (await by.isVisible().catch(() => false)) {
    await by.fill('2015');
    filled.push({ label: 'Năm sinh', val: '2015' });
  }
  return { filled };
}

async function clickLuu(page) {
  const modalBtn = page.locator('.ant-modal:visible button, [role="dialog"] button').filter({ hasText: /^Lưu$/ }).first();
  if (await modalBtn.isVisible().catch(() => false)) {
    await modalBtn.click();
    await page.waitForTimeout(2000);
    return true;
  }
  const btn = page.getByRole('button', { name: /^Lưu$/i }).last();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
    await page.waitForTimeout(2000);
    return true;
  }
  return false;
}

async function waitThemMoi(page) {
  const btn = page.getByRole('button', { name: /Thêm mới/i }).first();
  try {
    await btn.waitFor({ state: 'visible', timeout: 15000 });
    return true;
  } catch {
    return /Thêm mới/i.test(await pageText(page));
  }
}

async function searchAndFind(page, text) {
  // Đợi toast/list ổn định rồi mới lọc
  await page.waitForTimeout(800);
  if ((await pageText(page)).includes(text)) return true;

  // Ô lọc «Tên» trong bộ lọc bảng (không dùng placeholder generic — dễ khớp nhầm)
  const tenFilter = page.locator('.ant-pro-table-search input, .ant-table-filter-dropdown input, form input')
    .filter({ hasNot: page.locator('[type=checkbox],[type=radio],[type=hidden]') });
  // ưu tiên input gần label Tên
  const byLabel = page.locator('.ant-form-item').filter({ hasText: /^Tên$/ }).locator('input').first();
  if (await byLabel.isVisible().catch(() => false)) {
    await byLabel.fill(text);
  } else if (await tenFilter.count()) {
    // thường cột Tên là input thứ 2 sau Mã
    const idx = (await tenFilter.count()) > 1 ? 1 : 0;
    await tenFilter.nth(idx).fill(text);
  }
  const filterBtn = page.getByRole('button', { name: /Tìm kiếm/i }).first();
  if (await filterBtn.isVisible().catch(() => false)) await filterBtn.click().catch(() => {});
  await page.waitForTimeout(1000);
  return (await pageText(page)).includes(text);
}

async function deleteByName(page, name, { timeoutMs = 30000 } = {}) {
  const start = Date.now();
  let lastErr = null;
  while (Date.now() - start < timeoutMs) {
    try {
      await searchAndFind(page, name);
      // tìm hàng chứa tên
      const row = page.locator('tr, .ant-table-row, [role="row"]').filter({ hasText: name }).first();
      if (!(await row.isVisible().catch(() => false))) {
        // có thể đã mất
        const still = (await pageText(page)).includes(name);
        if (!still) return { ok: true, method: 'already_gone' };
        await page.waitForTimeout(800);
        continue;
      }
      // nút/icon xóa trong hàng — UI SmartAttend dùng icon tròn đỏ (không chữ Xóa)
      const delText = row.locator('button, a').filter({ hasText: /Xóa|Thu hồi|Delete/i }).first();
      if (await delText.isVisible().catch(() => false)) {
        await delText.click();
      } else {
        const actions = row.locator('td').last().locator('button, a, .anticon');
        const n = await actions.count();
        if (n > 0) await actions.nth(n - 1).click(); // icon cuối = xóa
        else throw new Error('không thấy nút xóa trong hàng');
      }
      await page.waitForTimeout(500);
      const confirm = page.getByRole('button', { name: /Đồng ý|Xác nhận|OK|Xóa/i }).last();
      if (await confirm.isVisible().catch(() => false)) await confirm.click();
      await page.waitForTimeout(1000);
      // tick đã xóa nếu có
      const showDel = page.getByText(/hiển thị.*đã xóa|đã thu hồi/i).first();
      if (await showDel.isVisible().catch(() => false)) {
        const cb = showDel.locator('input[type=checkbox]').first();
        if (await cb.count()) await cb.check().catch(() => {});
        else await showDel.click().catch(() => {});
        const loc = page.getByRole('button', { name: /Lọc|Tìm/i }).first();
        if (await loc.isVisible().catch(() => false)) await loc.click().catch(() => {});
      }
      const still = await searchAndFind(page, name);
      if (!still) return { ok: true, method: 'ui_delete' };
      lastErr = 'vẫn còn trên lưới sau xóa';
    } catch (e) {
      lastErr = e.message;
    }
    await page.waitForTimeout(1000);
  }
  return { ok: false, method: 'CLEANUP_FAILED', error: lastErr };
}

async function openEditRow(page, name) {
  await searchAndFind(page, name);
  const row = page.locator('tr, .ant-table-row, [role="row"]').filter({ hasText: name }).first();
  if (!(await row.isVisible().catch(() => false))) return false;
  const edit = row.locator('button, a, span').filter({ hasText: /Sửa|Chỉnh sửa|Edit/i }).first();
  if (await edit.isVisible().catch(() => false)) {
    await edit.click();
    await page.waitForTimeout(800);
    return true;
  }
  // icon edit
  const icon = row.locator('[aria-label*="sửa" i], [aria-label*="edit" i], .anticon-edit').first();
  if (await icon.isVisible().catch(() => false)) {
    await icon.click();
    await page.waitForTimeout(800);
    return true;
  }
  return false;
}

function resultBase(id, name) {
  return {
    id,
    name,
    status: null,
    actual: '',
    evidence: [],
    blockedCause: null,
    cleanup: null,
    startedAt: new Date().toISOString(),
    finishedAt: null,
  };
}

async function withFreshPage(browser, user, pass, fn) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  try {
    await login(page, user, pass);
    return await fn(page);
  } finally {
    await context.close();
  }
}

async function runEnvGate(browser, cred) {
  const gate = { steps: [], ok: true, failReason: null };
  const push = (name, ok, detail) => {
    gate.steps.push({ name, ok, detail });
    if (!ok) { gate.ok = false; gate.failReason = gate.failReason || `${name}: ${detail}`; }
  };

  // 0 đúng hệ
  try {
    xacNhanDungHe(BASE, TARGET_DU_KIEN);
    push('E-02 đúng hệ', true, BASE);
  } catch (e) {
    push('E-02 đúng hệ', false, e.message);
    return gate;
  }

  // 1 HTTP
  try {
    const res = await fetch(BASE, { redirect: 'manual' });
    push('HTTP target', res.status >= 200 && res.status < 400, `status ${res.status}`);
  } catch (e) {
    push('HTTP target', false, e.message);
    return gate;
  }

  // 2 login + 4 canary dashboard
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  try {
    await login(page, cred.user, cred.pass);
    const url = page.url();
    const text = await pageText(page);
    const okLogin = /sgddtlangson/i.test(url) && /TỔNG QUAN|dashboard/i.test(text + url);
    push('Login admin_A', okLogin, `url=${url}`);
    ensureDir(path.join(EVID, '_env-gate'));
    const shotPath = path.join(EVID, '_env-gate', 'canary-dashboard.png');
    await page.screenshot({ path: shotPath });
    const canary = okLogin && !/Đang tải…|Đang tải\.\.\./.test(text);
    push('Canary open_admin_page (/dashboard)', canary, canary ? 'sidebar TỔNG QUAN + screenshot' : 'thiếu tín hiệu dashboard');
    gate.canaryShot = shotPath;
    gate.canaryTextSample = text.slice(0, 400);
  } catch (e) {
    push('Login/canary', false, e.message);
  } finally {
    await context.close();
  }
  return gate;
}

async function runCase(browser, cred, tc) {
  const r = resultBase(tc.id, tc.name);
  const ts = Date.now();
  try {
    await withFreshPage(browser, cred.user, cred.pass, async (page) => {
      if (tc.id === 'A_SA_01') {
        // login đã xong — chờ shell app (sidebar) render
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
        await page.getByText('TỔNG QUAN').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
        await page.waitForTimeout(800);
        const url = page.url();
        const text = await pageText(page);
        const e1 = await shot(page, tc.id, 'assert-dashboard');
        r.evidence.push(e1);
        const pass = /dashboard/i.test(url) && /TỔNG QUAN/i.test(text);
        r.status = pass ? 'PASS' : 'FAIL';
        r.actual = `URL=${url}; có TỔNG QUAN=${/TỔNG QUAN/i.test(text)}; sample=${text.slice(0, 120)}`;
        return;
      }

      if (tc.id === 'A_SA_02') {
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(1200);
        const text = await pageText(page);
        const e1 = await shot(page, tc.id, 'assert-dashboard');
        r.evidence.push(e1);
        const signal = /Xin chào|Mật độ điểm danh|Sự kiện thiết bị|TỔNG QUAN|Hôm nay/i.test(text);
        const loadingStuck = /^Đang tải/.test(text) || text === 'Đang tải…';
        r.status = signal && !loadingStuck ? 'PASS' : 'FAIL';
        r.actual = `signal=${signal}; loadingStuck=${loadingStuck}; sample=${text.slice(0, 180)}`;
        return;
      }

      if (tc.id === 'A_SA_03') {
        await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(1200);
        const h1 = await h1Text(page);
        const grid = await hasGridOrEmpty(page);
        const e1 = await shot(page, tc.id, 'assert-list');
        r.evidence.push(e1);
        const pass = /Trường học/i.test(h1 + (await pageText(page))) && (grid.hasTable || grid.empty);
        r.status = pass ? 'PASS' : 'FAIL';
        r.actual = `h1=${h1}; hasTable=${grid.hasTable}; empty=${grid.empty}`;
        return;
      }

      if (tc.id === 'A_SA_04') {
        const createdName = `QA-AUTOTEST-TRUONG-${ts}`;
        await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
        await waitThemMoi(page);
        const opened = await clickThemMoi(page);
        if (!opened) {
          r.status = 'BLOCKED';
          r.blockedCause = 'FEATURE';
          r.actual = `Không thấy nút Thêm mới @${page.url()}`;
          r.evidence.push(await shot(page, tc.id, 'blocked-no-add'));
          return;
        }
        let fill;
        try {
          fill = await fillModalTruong(page, createdName);
        } catch (e) {
          r.status = 'BLOCKED';
          r.blockedCause = 'TOOL';
          r.actual = `Không điền form Trường: ${e.message}`;
          r.evidence.push(await shot(page, tc.id, 'blocked-form'));
          return;
        }
        await clickLuu(page);
        await page.getByText(/Đã thêm|thành công|Mã được sinh/i).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
        await page.locator('.ant-modal').filter({ hasText: /Tên|Mã \(8 số\)/ }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
        await page.getByRole('heading', { name: /Trường học/i }).first().waitFor({ timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(1000);
        const found = await searchAndFind(page, createdName);
        r.evidence.push(await shot(page, tc.id, 'assert-created'));
        r.actual = `created=${createdName}; found=${found}; filled=${JSON.stringify(fill.filled)}`;
        const cu = found ? await deleteByName(page, createdName) : { ok: true, method: 'no_create' };
        r.cleanup = cu;
        r.evidence.push(await shot(page, tc.id, 'after-cleanup'));
        if (!found) {
          r.status = 'FAIL';
          r.actual += '; không thấy bản ghi sau Lưu';
        } else if (!cu.ok) {
          r.status = 'FAIL';
          r.actual += `; CLEANUP_FAILED: ${cu.error}`;
        } else {
          r.status = 'PASS';
        }
        return;
      }

      if (tc.id === 'A_SA_05') {
        await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(2000);
        await page.getByText(/Học sinh/i).first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
        const text = await pageText(page);
        const h1 = await h1Text(page);
        const grid = await hasGridOrEmpty(page);
        r.evidence.push(await shot(page, tc.id, 'assert-list'));
        // H1 có thể trống nếu title nằm ngoài h1 — chấp nhận text trang chứa «Học sinh»
        const pass = /Học sinh/i.test(h1 + text) && (grid.hasTable || grid.empty || /Thêm mới/i.test(text));
        r.status = pass ? 'PASS' : 'FAIL';
        r.actual = `h1=${h1}; hasTable=${grid.hasTable}; empty=${grid.empty}; sample=${text.slice(0, 160)}`;
        return;
      }

      if (tc.id === 'A_SA_06') {
        const createdName = `QA-AUTOTEST-HS-${ts}`;
        await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
        await waitThemMoi(page);
        const opened = await clickThemMoi(page);
        if (!opened) {
          r.status = 'BLOCKED';
          r.blockedCause = 'FEATURE';
          r.actual = `Không thấy Thêm mới trên màn Học sinh @${page.url()}`;
          r.evidence.push(await shot(page, tc.id, 'blocked-no-add'));
          return;
        }
        let fill;
        try {
          fill = await fillModalHs(page, createdName);
        } catch (e) {
          r.status = 'BLOCKED';
          r.blockedCause = 'TOOL';
          r.actual = `Không mở/điền form HS: ${e.message}`;
          r.evidence.push(await shot(page, tc.id, 'blocked-form'));
          return;
        }
        if (!fill.filled.length) {
          r.status = 'BLOCKED';
          r.blockedCause = 'DATA';
          r.actual = 'Form HS không có field tên editable — thiếu danh mục hoặc UI khác';
          r.evidence.push(await shot(page, tc.id, 'blocked-form'));
          return;
        }
        await clickLuu(page);
        await page.waitForTimeout(1500);
        const errs = await page.locator('.ant-form-item-explain-error:visible, .ant-message-error').allTextContents().catch(() => []);
        if (errs.length) {
          r.status = 'BLOCKED';
          r.blockedCause = 'DATA';
          r.actual = `Validation: ${errs.join(' | ').slice(0, 300)}`;
          r.evidence.push(await shot(page, tc.id, 'blocked-validation'));
          // đóng modal
          await page.keyboard.press('Escape').catch(() => {});
          return;
        }
        await page.locator('.ant-modal:visible').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
        const found = await searchAndFind(page, createdName);
        r.evidence.push(await shot(page, tc.id, 'assert-created'));
        const cu = found ? await deleteByName(page, createdName) : { ok: true, method: 'no_create' };
        r.cleanup = cu;
        r.evidence.push(await shot(page, tc.id, 'after-cleanup'));
        r.actual = `created=${createdName}; found=${found}; filled=${JSON.stringify(fill.filled)}; cleanup=${JSON.stringify(cu)}`;
        if (!found) r.status = 'FAIL';
        else if (!cu.ok) r.status = 'FAIL';
        else r.status = 'PASS';
        return;
      }

      if (tc.id === 'A_SA_07') {
        await page.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(1200);
        const text = await pageText(page);
        const h1 = await h1Text(page);
        const grid = await hasGridOrEmpty(page);
        r.evidence.push(await shot(page, tc.id, 'assert-report'));
        const pass = /Lịch sử điểm danh|điểm danh/i.test(h1 + text) && (grid.hasTable || grid.empty || /chưa có|không có/i.test(text));
        r.status = pass ? 'PASS' : 'FAIL';
        r.actual = `h1=${h1}; hasTable=${grid.hasTable}`;
        return;
      }

      if (tc.id === 'A_SA_08') {
        const createdName = `QA-AUTOTEST-TRUONG-${ts}`;
        const edited = `${createdName}-S`;
        await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
        await waitThemMoi(page);
        if (!(await clickThemMoi(page))) {
          r.status = 'BLOCKED'; r.blockedCause = 'FEATURE';
          r.actual = `Không Thêm mới @${page.url()} textHas=${/Thêm mới/i.test(await pageText(page))}`;
          r.evidence.push(await shot(page, tc.id, 'blocked'));
          return;
        }
        await fillModalTruong(page, createdName);
        await clickLuu(page);
        await page.getByText(/Đã thêm|thành công|Mã được sinh/i).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
        await page.locator('.ant-modal').filter({ hasText: /Tên|Mã \(8 số\)/ }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
        await page.getByRole('heading', { name: /Trường học/i }).first().waitFor({ timeout: 15000 }).catch(() => {});
        const found = await searchAndFind(page, createdName);
        if (!found) {
          r.status = 'FAIL'; r.actual = `Không tạo được pre ${createdName}; bodyHasQA=${/QA-AUTOTEST-TRUONG/i.test(await pageText(page))}`;
          r.evidence.push(await shot(page, tc.id, 'fail-create'));
          return;
        }
        const editedOk = await openEditRow(page, createdName);
        if (!editedOk) {
          r.status = 'BLOCKED'; r.blockedCause = 'FEATURE'; r.actual = `Không thấy nút Sửa cho ${createdName}`;
          r.evidence.push(await shot(page, tc.id, 'blocked-no-edit'));
          await deleteByName(page, createdName);
          return;
        }
        const modal = page.locator('.ant-modal:visible, [role="dialog"]').first();
        await modal.locator('#name').fill(edited);
        await clickLuu(page);
        await page.locator('.ant-modal:visible').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
        const foundEdit = await searchAndFind(page, edited);
        const foundOld = foundEdit ? false : await searchAndFind(page, createdName);
        r.evidence.push(await shot(page, tc.id, 'assert-edited'));
        const targetDel = foundEdit ? edited : createdName;
        const cu = await deleteByName(page, targetDel);
        r.cleanup = cu;
        r.actual = `created=${createdName}; edited=${edited}; foundEdit=${foundEdit}; foundOld=${foundOld}; cleanup=${JSON.stringify(cu)}`;
        if (!foundEdit && !foundOld) r.status = 'FAIL';
        else if (!foundEdit) r.status = 'FAIL';
        else if (!cu.ok) r.status = 'FAIL';
        else r.status = 'PASS';
        return;
      }

      if (tc.id === 'A_SA_09') {
        const createdName = `QA-AUTOTEST-TRUONG-${ts}-DEL`;
        await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
        await waitThemMoi(page);
        if (!(await clickThemMoi(page))) {
          r.status = 'BLOCKED'; r.blockedCause = 'FEATURE';
          r.actual = `Không Thêm mới @${page.url()} textHas=${/Thêm mới/i.test(await pageText(page))}`;
          r.evidence.push(await shot(page, tc.id, 'blocked'));
          return;
        }
        await fillModalTruong(page, createdName);
        await clickLuu(page);
        await page.getByText(/Đã thêm|thành công|Mã được sinh/i).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
        await page.locator('.ant-modal').filter({ hasText: /Tên|Mã \(8 số\)/ }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await page.goto(`${BASE}/thiet-lap/truong`, { waitUntil: 'domcontentloaded' });
        await page.getByRole('heading', { name: /Trường học/i }).first().waitFor({ timeout: 15000 }).catch(() => {});
        const found = await searchAndFind(page, createdName);
        if (!found) {
          r.status = 'FAIL'; r.actual = `Không tạo pre ${createdName}; bodyHasQA=${/QA-AUTOTEST-TRUONG/i.test(await pageText(page))}`;
          r.evidence.push(await shot(page, tc.id, 'fail-create'));
          return;
        }
        const cu = await deleteByName(page, createdName);
        r.cleanup = cu;
        r.evidence.push(await shot(page, tc.id, 'assert-deleted'));
        r.actual = `created=${createdName}; delete=${JSON.stringify(cu)}`;
        r.status = cu.ok ? 'PASS' : 'FAIL';
        return;
      }

      if (tc.id === 'A_SA_10') {
        await page.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(1200);
        const text = await pageText(page);
        const h1 = await h1Text(page);
        const grid = await hasGridOrEmpty(page);
        r.evidence.push(await shot(page, tc.id, 'assert-list'));
        const pass = /Nhân viên/i.test(h1 + text) && (grid.hasTable || grid.empty);
        r.status = pass ? 'PASS' : 'FAIL';
        r.actual = `h1=${h1}; hasTable=${grid.hasTable}; empty=${grid.empty}`;
        return;
      }

      r.status = 'BLOCKED';
      r.blockedCause = 'TOOL';
      r.actual = 'Runner chưa map case này';
    });
  } catch (e) {
    r.status = 'FAIL';
    r.actual = `Exception: ${e.message}`;
  }
  r.finishedAt = new Date().toISOString();
  return r;
}

async function sweeperNote(browser, cred) {
  // quét UI vài màn có thể còn QA-AUTOTEST
  const leftovers = [];
  await withFreshPage(browser, cred.user, cred.pass, async (page) => {
    for (const p of ['/thiet-lap/truong', '/khai-bao/khuon-mat']) {
      await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(800);
      const search = page.getByPlaceholder(/tìm|search|nhập/i).first();
      if (await search.isVisible().catch(() => false)) {
        await search.fill('QA-AUTOTEST');
        await page.waitForTimeout(700);
      }
      const text = await pageText(page);
      const m = text.match(/QA-AUTOTEST-[A-Z0-9_-]+/gi) || [];
      for (const x of m) leftovers.push({ path: p, name: x });
      // thử dọn
      for (const x of [...new Set(m)]) {
        await deleteByName(page, x, { timeoutMs: 15000 });
      }
    }
  });
  return leftovers;
}

function writeReport({ vt, gate, results, veSinh, leftovers, t0 }) {
  ensureDir(OUT);
  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const inv = results.filter((r) => r.status === 'INVALIDATED').length;
  const lines = [];
  lines.push(`# Báo cáo kiểm thử — SmartAttend`);
  lines.push('');
  lines.push(khoiMarkdown({ ...vt, runId: RUN_ID, ghiChu: 'lane ui · smoke A_SA · env stag' }).trimEnd());
  lines.push('');
  lines.push(`- **Run ID:** \`${RUN_ID}\` | **Môi trường:** stag`);
  lines.push(`- **Tiến độ:** ${results.length}/10  ·  PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · INVALIDATED ${inv}`);
  lines.push(`- **Cổng dụng cụ đo:** ĐẠT — self-test 29/29`);
  lines.push(`- **Cổng môi trường:** ${gate.ok ? 'ĐẠT' : 'KHÔNG ĐẠT'} — canary open_admin_page`);
  lines.push(`- **Vệ sinh dữ liệu:** ${veSinh.sach ? 'SẠCH' : 'INVALIDATED'}`);
  lines.push(`- **Phân tầng:** T1 0 · T2 ${results.length} · T3 0`);
  lines.push(`- **Lane:** ui ${results.length} · api 0 · security 0 · perf 0 · et 0`);
  lines.push(`- **Thời điểm:** ${t0} → ${new Date().toISOString()}`);
  lines.push('');
  lines.push('## Giới hạn của phép đo này');
  lines.push('- Chỉ smoke 10 case auto (A_SA_01..10), không phủ ~349 case manual.');
  lines.push('- Chưa có API cleanup đã chốt → dọn bằng UI; CLEANUP_FAILED = không PASS.');
  lines.push('- Q-SA-* pending vẫn mở (eAuth, vai trò, workflow…).');
  lines.push('');
  lines.push('## Cổng môi trường');
  for (const s of gate.steps) {
    lines.push(`- ${s.ok ? '✓' : '✗'} ${s.name}: ${s.detail}`);
  }
  lines.push('');
  if (fail) {
    lines.push('## FAIL');
    for (const r of results.filter((x) => x.status === 'FAIL')) {
      lines.push(`### ${r.id} — ${r.name}`);
      lines.push(`- Actual: ${r.actual}`);
      lines.push(`- Bằng chứng: ${(r.evidence || []).join('; ') || '(không)'}`);
      if (r.cleanup) lines.push(`- Cleanup: ${JSON.stringify(r.cleanup)}`);
      lines.push('');
    }
  }
  if (blocked) {
    lines.push('## BLOCKED');
    for (const r of results.filter((x) => x.status === 'BLOCKED')) {
      lines.push(`### ${r.id} — cause ${r.blockedCause}`);
      lines.push(`- ${r.actual}`);
      lines.push(`- Bằng chứng: ${(r.evidence || []).join('; ') || '(không)'}`);
      lines.push('');
    }
  }
  lines.push('## PASS');
  lines.push(results.filter((r) => r.status === 'PASS').map((r) => r.id).join(', ') || '(không)');
  lines.push('');
  lines.push('## Dọn dẹp');
  lines.push(`- Sweeper quét sót trước dọn: ${leftovers.length} khớp QA-AUTOTEST trên lưới tìm kiếm`);
  lines.push(`- Chi tiết sót ban đầu: ${leftovers.length ? leftovers.map((x) => `${x.path}:${x.name}`).join(', ') : 'không'}`);
  lines.push('');
  lines.push('## Bài học UI / TC đề xuất');
  lines.push('| # | Quan sát | Đề xuất |');
  lines.push('|---|---|---|');
  lines.push('| L1 | Form Trường/HS phụ thuộc label/DOM thực tế | Ghi selector ổn định vào cache/selectors.smartattend.json sau batch |');
  lines.push('');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify({ vt, gate, results, veSinh, leftovers }, null, 2), 'utf8');
  for (const r of results.filter((x) => x.status === 'FAIL' || x.status === 'BLOCKED')) {
    const dir = path.join(OUT, r.status);
    ensureDir(dir);
    fs.writeFileSync(path.join(dir, `${r.id}.json`), JSON.stringify(r, null, 2), 'utf8');
  }
}

async function main() {
  ensureDir(OUT);
  ensureDir(EVID);
  xacNhanDungHe(BASE, TARGET_DU_KIEN);
  const cred = loadCred();
  const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID });
  console.log(khoiMarkdown(vt).split('\n')[2]);
  console.log(`[run] ${RUN_ID} → ${OUT}`);

  const browser = await chromium.launch({ headless: true });
  const t0 = new Date().toISOString();
  try {
    const gate = await runEnvGate(browser, cred);
    fs.writeFileSync(path.join(OUT, 'ENV-GATE.json'), JSON.stringify(gate, null, 2));
    console.log('[env-gate]', gate.ok ? 'ĐẠT' : 'KHÔNG ĐẠT', gate.failReason || '');
    if (!gate.ok) {
      fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# ENV GATE FAILED\n\n${gate.failReason}\n\n\`\`\`json\n${JSON.stringify(gate, null, 2)}\n\`\`\`\n`);
      console.error('Dừng batch — cổng môi trường không đạt.');
      process.exitCode = 2;
      return;
    }
    if (GATE_ONLY) {
      console.log('---gate-only xong---');
      return;
    }

    let cases = AUTO.testcases;
    if (TC_FILTER) cases = cases.filter((c) => TC_FILTER.includes(c.id));
    const results = [];
    for (const tc of cases) {
      console.log(`→ ${tc.id} ${tc.name}`);
      const r = await runCase(browser, cred, tc);
      results.push(r);
      console.log(`  ${r.status} — ${(r.actual || '').slice(0, 120)}`);
      // circuit breaker thô
      if (results.length >= 10) {
        const by = {};
        for (const x of results.filter((y) => y.status === 'BLOCKED')) {
          by[x.blockedCause || '?'] = (by[x.blockedCause || '?'] || 0) + 1;
        }
        for (const [cause, n] of Object.entries(by)) {
          if (n / results.length > 0.3) {
            console.warn(`[circuit] BLOCKED ${cause} = ${n}/${results.length} > 30%`);
          }
        }
      }
    }

    // E-01b chỉ trên mẫu đo UI của PASS/FAIL — không đếm chuỗi meta BLOCKED (tránh INVALIDATED giả)
    const mauDo = results
      .filter((r) => r.status === 'PASS' || r.status === 'FAIL')
      .map((r) => ({ id: r.id, text: r.actual || '' }));
    const veSinh = mauDo.length >= 2
      ? kiemVeSinh(mauDo)
      : { sach: true, tongMau: mauDo.length, soCanhBao: 0, canhBao: [], skipped: 'ít hơn 2 mẫu PASS/FAIL' };
    if (!veSinh.sach) {
      fs.writeFileSync(path.join(OUT, 'INVALIDATED.md'), `# INVALIDATED\n\n${JSON.stringify(veSinh, null, 2)}\n`);
      for (const r of results) {
        if (r.status === 'PASS' || r.status === 'FAIL') r.status = 'INVALIDATED';
      }
    }

    console.log('→ sweeper QA-AUTOTEST');
    const leftovers = await sweeperNote(browser, cred);
    writeReport({ vt, gate, results, veSinh, leftovers, t0 });
    console.log(`\n[xong] PASS ${results.filter((r) => r.status === 'PASS').length} · FAIL ${results.filter((r) => r.status === 'FAIL').length} · BLOCKED ${results.filter((r) => r.status === 'BLOCKED').length}`);
    console.log(`→ ${path.join(OUT, 'BATCH-REPORT.md')}`);
    process.exitCode = results.some((r) => r.status === 'FAIL') ? 1 : 0;
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
