/**
 * Dò form gán PIN chưa ánh xạ + xóa máy giả lập QA còn sót.
 * Có mutate: thử mở modal gán (không Lưu nếu chưa chắc), xóa máy QA canary.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const admin = txt.split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean);
const key = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|')).split('|').map((s) => s.trim()).filter(Boolean)[2];
const OUT = path.join(ROOT, 'results', `probe-satck-map-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const web = await ctx.newPage();
const term = await ctx.newPage();
const report = {};

await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
await web.waitForTimeout(600);
if (!(/dashboard/i.test(web.url()) && await web.getByText('TỔNG QUAN').first().isVisible().catch(() => false))) {
  await web.goto(BASE, { waitUntil: 'domcontentloaded' });
  if (!/authserver-qctech|Account\/Login/i.test(web.url())) {
    const btn = web.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
    await btn.waitFor({ state: 'visible', timeout: 25000 });
    await btn.click();
  }
  await web.waitForURL(/authserver-qctech|Account\/Login/i, { timeout: 60000 });
  await web.locator('#LoginInput_UserNameOrEmailAddress').fill(admin[1]);
  await web.locator('#AuthLoginPassword').fill(admin[2]);
  await web.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await web.waitForURL(/i-attendance/i, { timeout: 90000 });
  await web.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await web.getByText('TỔNG QUAN').first().waitFor({ timeout: 25000 });
}
const top = web.locator('.ant-layout-header .ant-select, header .ant-select').first();
await top.click();
await web.waitForTimeout(300);
await web.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: '00000000' }).first().click({ force: true });
await web.waitForTimeout(800);

await web.goto(`${BASE}/khai-bao/chua-anh-xa`, { waitUntil: 'domcontentloaded' });
await web.waitForTimeout(1500);
report.unmapRows = await web.evaluate(() => [...document.querySelectorAll('.ant-table-tbody .ant-table-row')].map((tr) => ({
  text: tr.innerText.replace(/\s+/g, ' ').trim(),
  buttons: [...tr.querySelectorAll('button, a')].map((el) => ({
    aria: el.getAttribute('aria-label'), title: el.getAttribute('title'), text: (el.innerText || '').trim(), cls: el.className,
  })),
})));
await web.screenshot({ path: path.join(OUT, 'unmap.png'), fullPage: true });

const row = web.locator('.ant-table-tbody .ant-table-row').first();
if (await row.isVisible().catch(() => false)) {
  const assignBtn = row.locator('button').first();
  await assignBtn.click();
  await web.waitForTimeout(1000);
  const modal = web.locator('.ant-modal:visible, [role=dialog]').last();
  report.mapModal = await modal.innerText().catch(() => '');
  report.mapFields = await modal.evaluate((root) => [...root.querySelectorAll('input, select, textarea, .ant-select')].map((el) => ({
    tag: el.tagName, id: el.id, name: el.getAttribute('name'), type: el.getAttribute('type'),
    placeholder: el.getAttribute('placeholder'), text: (el.innerText || '').slice(0, 80),
  }))).catch(() => []);
  await web.screenshot({ path: path.join(OUT, 'map-modal.png') });
  await web.keyboard.press('Escape');
}

await term.goto(TERM, { waitUntil: 'domcontentloaded' });
if (/Account\/Login/i.test(term.url())) {
  await term.locator('#Key').fill(key);
  await term.locator('button[type="submit"]').click();
  await term.waitForURL(/Terminals/i, { timeout: 30000 });
}
await term.waitForTimeout(1500);
report.termRows = await term.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((tr) => tr.innerText.replace(/\s+/g, ' ').trim().slice(0, 140)));
const qaLink = term.locator('a').filter({ hasText: /QA-AUTOTEST-CK/ }).first();
if (await qaLink.isVisible().catch(() => false)) {
  await qaLink.click();
  await term.waitForTimeout(1200);
  await term.screenshot({ path: path.join(OUT, 'machine-detail.png') });
  const more = term.locator('button').filter({ hasText: /^$/ }).last();
  // nút ... cạnh Đẩy log ngay
  const ellipsis = term.locator('button.dropdown-toggle, button[aria-expanded], .btn-group button').last();
  await term.locator('button').nth(-1);
  const headerBtns = term.locator('button');
  report.detailButtons = await term.evaluate(() => [...document.querySelectorAll('button, a')].slice(0, 40).map((el) => ({
    text: (el.innerText || '').replace(/\s+/g, ' ').trim(), title: el.getAttribute('title'), aria: el.getAttribute('aria-label'), cls: el.className,
  })));
  const dd = term.locator('button').filter({ has: term.locator('i, span') }).last();
  // click nút ... (thường là button cuối trong cụm Đẩy log ngay)
  const group = term.locator('button').filter({ hasText: /Đẩy log ngay/ }).locator('xpath=following-sibling::button[1]');
  if (await group.isVisible().catch(() => false)) await group.click();
  else await term.locator('.btn-group button, button.dropdown-toggle').last().click().catch(() => {});
  await term.waitForTimeout(500);
  report.menuText = await term.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 1500));
  await term.screenshot({ path: path.join(OUT, 'machine-menu.png') });
  const del = term.locator('a, button, .dropdown-item').filter({ hasText: /Xóa máy/i }).first();
  report.deleteVisible = await del.isVisible().catch(() => false);
  if (report.deleteVisible) {
    await del.click();
    await term.waitForTimeout(500);
    await term.screenshot({ path: path.join(OUT, 'machine-del-confirm.png') });
    const conf = term.locator('.modal.show button, button').filter({ hasText: /Xóa|Đồng ý|OK|Xác nhận/i }).last();
    if (await conf.isVisible().catch(() => false)) await conf.click();
    await term.waitForTimeout(1500);
  }
  await term.goto(TERM, { waitUntil: 'domcontentloaded' });
  await term.waitForTimeout(1000);
  report.termAfter = await term.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((tr) => tr.innerText.replace(/\s+/g, ' ').trim().slice(0, 100)));
}

fs.writeFileSync(path.join(OUT, 'DUMP.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ out: OUT, report }, null, 2));
await browser.close();
