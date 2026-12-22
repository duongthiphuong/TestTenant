/**
 * Probe UI trước batch SATCK — web + giả lập Terminals. Không chấm Pass/Fail.
 * node projects/SmartAttend/automation/probe-satck-ui.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const OUT = path.join(ROOT, 'results', `probe-satck-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const a = admin.split('|').map((s) => s.trim()).filter(Boolean);
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: a[1], pass: a[2], termKey: t[2] };
}

async function loginWeb(page, user, pass) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(600);
  if (/sgddtlangson\/dashboard/i.test(page.url())
    && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) {
    return;
  }
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!/authserver-qctech|Account\/Login/i.test(page.url())) {
    await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first().click({ timeout: 20000 });
  }
  await page.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/i, { timeout: 90000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}

async function dumpForm(page) {
  return page.evaluate(() => {
    const modal = document.querySelector('.ant-modal:not(.ant-modal-hidden), [role=dialog]');
    const root = modal || document.body;
    const items = [...root.querySelectorAll('.ant-form-item')].map((it) => {
      const label = (it.querySelector('.ant-form-item-label')?.innerText || '').replace(/\s+/g, ' ').trim();
      const req = !!it.querySelector('.ant-form-item-required');
      const inputs = [...it.querySelectorAll('input,textarea,select')].map((el) => ({
        id: el.id, name: el.name, type: el.type, placeholder: el.placeholder || '',
      }));
      return { label, req, inputs };
    });
    const buttons = [...root.querySelectorAll('button')].map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    return { items, buttons: buttons.slice(0, 20), text: (root.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 1500) };
  });
}

async function schoolOptions(page) {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  const sel = (await top.isVisible().catch(() => false)) ? top : page.locator('.ant-select').first();
  await sel.click().catch(() => {});
  await page.waitForTimeout(500);
  const opts = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
  await page.keyboard.press('Escape').catch(() => {});
  return opts.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const report = { base: BASE, terminals: TERM, steps: [] };

try {
  await loginWeb(page, cred.user, cred.pass);
  report.loginWeb = page.url();
  await page.screenshot({ path: path.join(OUT, '01-dashboard.png') });

  report.schools = await schoolOptions(page);
  const schoolHit = report.schools.filter((s) => /Trang|00000000/i.test(s));
  report.schoolHit = schoolHit;

  const routes = [
    ['ca', '/thiet-lap/ca'],
    ['thiet-bi', '/thiet-lap/thiet-bi'],
    ['hoc-sinh', '/khai-bao/khuon-mat'],
    ['chua-anh-xa', '/khai-bao/chua-anh-xa'],
    ['lich-su', '/bao-cao/diem-danh'],
    ['giam-sat', '/giam-sat'],
    ['giam-sat-truc-tiep', '/giam-sat/truc-tiep'],
    ['truong', '/thiet-lap/truong'],
  ];
  report.pages = {};
  for (const [k, p] of routes) {
    await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);
    const h1 = await page.evaluate(() => (document.querySelector('h1,h2,.ant-page-header-heading-title')?.innerText || '').trim());
    const text = await page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 800));
    await page.screenshot({ path: path.join(OUT, `page-${k}.png`) });
    report.pages[k] = { url: page.url(), h1, text };
  }

  // Form thiết bị
  await page.goto(`${BASE}/thiet-lap/thiet-bi`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const addTb = page.locator('button').filter({ hasText: /Thêm mới/i }).first();
  if (await addTb.isVisible().catch(() => false)) {
    await addTb.click();
    await page.waitForTimeout(800);
    report.formTb = await dumpForm(page);
    await page.screenshot({ path: path.join(OUT, 'form-tb.png') });
    await page.keyboard.press('Escape');
  }

  // Form HS
  await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const addHs = page.locator('button').filter({ hasText: /Thêm mới/i }).first();
  if (await addHs.isVisible().catch(() => false)) {
    await addHs.click();
    await page.waitForTimeout(800);
    report.formHs = await dumpForm(page);
    await page.screenshot({ path: path.join(OUT, 'form-hs.png') });
    await page.keyboard.press('Escape');
  }

  // Form ca
  await page.goto(`${BASE}/thiet-lap/ca`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const addCa = page.locator('button').filter({ hasText: /Thêm mới/i }).first();
  if (await addCa.isVisible().catch(() => false)) {
    await addCa.click();
    await page.waitForTimeout(800);
    report.formCa = await dumpForm(page);
    await page.screenshot({ path: path.join(OUT, 'form-ca.png') });
    await page.keyboard.press('Escape');
  }

  // Terminals
  const tpage = await ctx.newPage();
  await tpage.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await tpage.waitForTimeout(800);
  report.termLogin = {
    url: tpage.url(),
    title: await tpage.title(),
    text: await tpage.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 1200)),
    inputs: await tpage.evaluate(() => [...document.querySelectorAll('input,select,button,textarea')].map((el) => ({
      tag: el.tagName, id: el.id, name: el.name, type: el.type, placeholder: el.placeholder || '',
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
    }))),
  };
  await tpage.screenshot({ path: path.join(OUT, 'term-login.png') });

  const keyInput = tpage.locator('input[type="password"], input[name*="key" i], input[id*="key" i], input[type="text"]').first();
  const anyInput = tpage.locator('input:visible').first();
  if (await anyInput.isVisible().catch(() => false)) {
    const inputs = tpage.locator('input:visible');
    const n = await inputs.count();
    // thử điền key vào ô cuối cùng kiểu secret / hoặc ô duy nhất
    if (n === 1) await inputs.first().fill(cred.termKey);
    else {
      const pw = tpage.locator('input[type="password"]').first();
      if (await pw.isVisible().catch(() => false)) await pw.fill(cred.termKey);
      else await inputs.last().fill(cred.termKey);
    }
    const btn = tpage.locator('button, input[type="submit"]').filter({ hasText: /Đăng nhập|Login|Vào|OK/i }).first();
    if (await btn.isVisible().catch(() => false)) await btn.click();
    else await tpage.keyboard.press('Enter');
    await tpage.waitForTimeout(2500);
  }
  report.termAfter = {
    url: tpage.url(),
    text: await tpage.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 2000)),
    controls: await tpage.evaluate(() => [...document.querySelectorAll('input,select,button,textarea,label')].map((el) => ({
      tag: el.tagName, id: el.id, name: el.name, type: el.type || '', placeholder: el.placeholder || '',
      text: (el.innerText || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 60),
    })).slice(0, 80)),
  };
  await tpage.screenshot({ path: path.join(OUT, 'term-after.png'), fullPage: true });
} catch (e) {
  report.error = String(e.stack || e);
  await page.screenshot({ path: path.join(OUT, 'error.png') }).catch(() => {});
}

fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  out: OUT,
  loginWeb: report.loginWeb,
  schoolHit: report.schoolHit,
  schoolsN: (report.schools || []).length,
  pages: Object.fromEntries(Object.entries(report.pages || {}).map(([k, v]) => [k, { h1: v.h1, url: v.url }])),
  formTbLabels: (report.formTb?.items || []).map((i) => i.label),
  formHsLabels: (report.formHs?.items || []).map((i) => i.label),
  formCaLabels: (report.formCa?.items || []).map((i) => i.label),
  termLoginUrl: report.termLogin?.url,
  termAfterUrl: report.termAfter?.url,
  termAfterText: report.termAfter?.text?.slice(0, 400),
  error: report.error || null,
}, null, 2));
await browser.close();
