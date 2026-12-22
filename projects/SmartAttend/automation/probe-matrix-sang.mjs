/**
 * Probe ma trận chấm công buổi sáng — ngày/giây giả lập, ca trường, xóa lịch sử.
 * Không ghi credential. node projects/SmartAttend/automation/probe-matrix-sang.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SCHOOL = '00000000';
const OUT = path.join(ROOT, 'results', `probe-matrix-sang-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  if (!admin || !term) throw new Error('Thiếu admin_A hoặc terminal_sim_A');
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}

async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}

async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(500);
  if (/dashboard/i.test(page.url()) && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    const btn = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    for (let i = 0; i < 20 && await btn.isDisabled().catch(() => false); i++) await page.waitForTimeout(400);
    await btn.click();
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function loginTerm(page, key) {
  await page.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(page.url())) {
    await page.locator('#Key').fill(key);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  await page.waitForTimeout(800);
}

async function pickSchool(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  if (!(await top.isVisible().catch(() => false))) return '';
  const cur = (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (cur.includes(SCHOOL)) return cur;
  await top.click();
  await page.waitForTimeout(350);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: SCHOOL }).first().click({ force: true });
  await page.waitForTimeout(800);
  return (await top.innerText().catch(() => '')).replace(/\s+/g, ' ');
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const cred = loadCred();
  const http = {};
  for (const [k, u] of [['web', BASE], ['term', TERM]]) {
    try {
      const r = await fetch(u, { redirect: 'manual' });
      http[k] = r.status;
    } catch (e) {
      http[k] = String(e.message || e);
    }
  }

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const web = await ctx.newPage();
  const term = await ctx.newPage();
  const out = { http, url: '', scope: '', ca: [], history: {}, lichHoc: '', nhanVien: '', terminals: {}, leftover: {} };

  try {
    await loginWeb(web, cred.user, cred.pass);
    out.url = web.url();
    out.scope = await pickSchool(web);
    await loginTerm(term, cred.termKey);

    await web.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1400);
    await pickSchool(web);
    await web.waitForTimeout(1200);
    out.ca = (await web.locator('.ant-table-tbody .ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    await web.screenshot({ path: path.join(OUT, 'ca.png') });

    await web.goto(`${BASE}/bao-cao/diem-danh`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1600);
    await pickSchool(web);
    await web.waitForTimeout(1200);
    const dateInputs = await web.locator('input').evaluateAll((els) => els.map((e) => ({
      type: e.getAttribute('type'),
      placeholder: e.getAttribute('placeholder'),
      value: e.value,
      name: e.getAttribute('name'),
      id: e.id,
    })).filter((x) => /ngày|date|from|to/i.test(`${x.placeholder || ''} ${x.name || ''} ${x.id || ''} ${x.type || ''}`) || /^\d{2}\/\d{2}\/\d{4}$/.test(x.value || '')));
    const delBtns = await web.locator('button, a').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').trim()).filter((t) => /xóa|xoá|delete/i.test(t)));
    const histText = await pageText(web);
    out.history = {
      dateInputs,
      delBtns: [...new Set(delBtns)].slice(0, 20),
      snippet: histText.slice(0, 500),
      hasQa: /QA-AUTOTEST/i.test(histText),
    };
    await web.screenshot({ path: path.join(OUT, 'history.png') });

    await web.goto(`${BASE}/thiet-lap/lich-hoc`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1400);
    await pickSchool(web);
    out.lichHoc = (await pageText(web)).slice(0, 800);
    await web.screenshot({ path: path.join(OUT, 'lich-hoc.png') });

    await web.goto(`${BASE}/khai-bao/nhan-vien`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1400);
    await pickSchool(web);
    out.nhanVien = (await pageText(web)).slice(0, 600);
    await web.screenshot({ path: path.join(OUT, 'nhan-vien.png') });

    const termText = await pageText(term);
    const rows = (await term.locator('tr').allInnerTexts().catch(() => [])).map((t) => t.replace(/\s+/g, ' ').trim()).slice(0, 15);
    out.terminals.list = rows;
    out.terminals.snippet = termText.slice(0, 400);

    const firstLink = term.locator('table a').first();
    if (await firstLink.isVisible().catch(() => false)) {
      await firstLink.click();
      await term.waitForTimeout(1000);
      const giaLap = term.locator('button, a, .nav-link').filter({ hasText: /^Giả lập$/ }).first();
      if (await giaLap.isVisible().catch(() => false)) {
        await giaLap.click();
        await term.waitForTimeout(600);
        out.terminals.at = await term.locator('input[name="at"]').evaluate((e) => ({
          type: e.getAttribute('type'),
          step: e.getAttribute('step'),
          value: e.value,
          min: e.getAttribute('min'),
          max: e.getAttribute('max'),
        })).catch((e) => ({ err: String(e.message || e) }));
        out.terminals.stateOpts = await term.locator('select[name="state"] option').allTextContents().catch(() => []);
        if (out.terminals.at && !out.terminals.at.err) {
          await term.locator('input[name="at"]').fill('2026-12-18T06:59:59');
          out.terminals.filledPastSec = await term.locator('input[name="at"]').inputValue();
          await term.locator('input[name="at"]').fill('2026-12-22T07:00:01');
          out.terminals.filledFutureSec = await term.locator('input[name="at"]').inputValue();
        }
        await term.screenshot({ path: path.join(OUT, 'gialap.png') });
      }
    }

    await web.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
    await web.waitForTimeout(1200);
    await pickSchool(web);
    const hsSearch = web.locator('input[placeholder*="Tìm"], input[placeholder*="Mã"]').first();
    if (await hsSearch.isVisible().catch(() => false)) {
      await hsSearch.fill('QA-AUTOTEST');
      await web.locator('button').filter({ hasText: /Tìm kiếm|Tìm/i }).first().click().catch(() => {});
      await web.waitForTimeout(1200);
    }
    out.leftover.hs = (await pageText(web)).includes('QA-AUTOTEST');
    out.leftover.hsSnippet = (await pageText(web)).slice(0, 300);
  } finally {
    await browser.close();
  }

  fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(out, null, 2));
  console.log(JSON.stringify({ outDir: OUT, ...out }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
