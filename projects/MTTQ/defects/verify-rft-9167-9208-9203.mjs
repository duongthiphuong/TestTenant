/**
 * Probe Syncfusion dropdown for #9167 + finish #9208/#9203.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))('playwright');
const { Client, BASE: CLIENT_BASE } = createRequire(path.join(REPO, 'package.json'))(
  path.join(REPO, 'projects/MTTQ/automation/lib/client.js'),
);

const BASE = 'https://ubmattran-caobang.ddns.net';
const OUT = path.join(REPO, 'projects/MTTQ/results/verify-rft-trang-ly-20261214');
const REPORT_PATH = path.join(OUT, 'VERIFY-REPORT.json');

function adminPass() {
  const lines = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const cells = line.split('|').map((s) => s.trim());
    if (cells[1] === '`admin`' && cells[3] === '`ADMIN_SUPER`') return cells[2].replace(/`/g, '');
  }
  return '';
}
function qaPass() {
  return 'QaAtTest@2026';
}
async function login(page, user, pass) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  return !/Login/i.test(new URL(page.url()).pathname);
}

const report = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8'));
delete report.error;
const pass = adminPass();
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 1000 }, ignoreHTTPSErrors: true });
const page = await ctx.newPage();
const api = new Client('admin');
const extra = [];

try {
  if (!String(CLIENT_BASE).includes('ubmattran-caobang.ddns.net')) throw new Error('sai BASE');
  await login(page, 'admin', pass);
  await api.login('admin', pass);

  // #9167
  {
    let verdict = 'BLOCKED';
    let note = '';
    await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(800);
    const links = page.locator('a[href*="Petitions/Detail"]');
    const n = Math.min(await links.count(), 12);
    let probed = false;
    for (let i = 0; i < n; i++) {
      let href;
      try {
        href = await links.nth(i).getAttribute('href');
      } catch {
        continue;
      }
      if (!href) continue;
      try {
      await page.goto(href.startsWith('http') ? href : BASE + href, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(700);
      const openBtn = page.locator('button, a').filter({ hasText: /Giao đơn vị phối hợp/i }).first();
      if (!(await openBtn.count()) || !(await openBtn.isVisible().catch(() => false))) continue;
      await openBtn.click({ timeout: 10000 });
      await page.waitForTimeout(1200);

      // Scope to visible modal / offcanvas / dialog
      const modal = page.locator('.modal.show, .offcanvas.show, [role="dialog"]:visible, .swal2-popup').first();
      const scope = (await modal.count()) ? modal : page;
      const ddl = scope.locator('span.e-ddl:visible, .e-control-wrapper.e-ddl:visible').first();
      if (!(await ddl.count())) {
        // Fallback: placeholder text from prior run
        const byPh = page.getByPlaceholder(/Chọn bất kỳ đơn vị/i).first();
        if (await byPh.count()) {
          await byPh.click({ force: true, timeout: 10000 });
        } else {
          note = 'Có nút Giao ĐVPH nhưng không thấy dropdown đơn vị visible';
          probed = true;
          await page.screenshot({ path: path.join(OUT, 'ADO-9167-search.png'), fullPage: true });
          break;
        }
      } else {
        await ddl.click({ timeout: 10000 });
      }
      await page.waitForTimeout(600);
      const filter = page.locator('.e-popup-open .e-input-filter, .e-ddl.e-popup .e-input-filter, .e-popup-open input.e-input:not([readonly])').first();
      if (await filter.count()) {
        await filter.fill('zzzz_khong_ton_tai_xyz');
      } else {
        await page.keyboard.type('zzzz_khong_ton_tai_xyz', { delay: 20 });
      }
      await page.waitForTimeout(1200);
      const popup = page.locator('.e-popup-open, .e-ddl.e-popup').first();
      const popupText = (await popup.innerText().catch(() => '')) || '';
      const itemCount = await page.locator('.e-popup-open .e-list-item:visible, .e-ddl.e-popup .e-list-item:visible').count();
      const noData = /no records|không có|NoRecords|Không tìm|No Records/i.test(popupText) || itemCount === 0;
      const hasUnits = itemCount > 0 && /(Ủy ban|Sở |Ban |MTTQ)/i.test(popupText);
      await page.screenshot({ path: path.join(OUT, 'ADO-9167-search.png'), fullPage: true });
      if (noData && !hasUnits) {
        verdict = 'FIXED';
        note = `Keyword không tồn tại → empty (items=${itemCount})`;
      } else if (hasUnits) {
        verdict = 'STILL_FAIL';
        note = `Keyword không tồn tại vẫn hiện ${itemCount} đơn vị`;
      } else {
        verdict = 'PARTIAL';
        note = `items=${itemCount}; text=${popupText.replace(/\s+/g, ' ').slice(0, 180)}`;
      }
      probed = true;
      break;
      } catch (err) {
        note = `Probe lỗi: ${String(err.message || err).slice(0, 180)}`;
        continue;
      }
    }
    if (!probed) {
      verdict = 'BLOCKED';
      note = note || 'Không thấy hồ sơ có nút Giao đơn vị phối hợp';
      await page.screenshot({ path: path.join(OUT, 'ADO-9167-search.png'), fullPage: true });
    }
    extra.push({ ado: 9167, caseId: 'UI-COORD-SEARCH', verdict, note, shot: 'ADO-9167-search.png' });
    console.log('#9167', verdict, note);
  }

  // #9208
  {
    let verdict = 'BLOCKED';
    let note = '';
    const list = await api.json(
      'GET',
      '/api/app/petition?' + new URLSearchParams({ MaxResultCount: '30', Sorting: 'CreationTime DESC', IncludeDeleted: 'false' }),
    );
    const items = list.data?.items || [];
    let target = null;
    for (const p of items) {
      await page.goto(`${BASE}/admin/Petitions/Detail/${p.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(500);
      if (await page.getByRole('button', { name: /Chuyển xử lý chính/i }).count()) {
        target = p;
        break;
      }
    }
    if (!target) {
      note = 'Không thấy HS có nút Chuyển xử lý chính trong 30 HS mới nhất';
    } else {
      await api.json('POST', `/api/app/petition/${target.id}/soft-delete`, { reason: 'QA-AUTOTEST VERIFY-9208' });
      await page.waitForTimeout(300);
      await page.getByRole('button', { name: /Chuyển xử lý chính/i }).first().click({ timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(800);
      const ddl = page.locator('span.e-ddl, .e-control-wrapper.e-ddl').first();
      if (await ddl.count()) {
        await ddl.click().catch(() => {});
        await page.waitForTimeout(400);
        const item = page.locator('.e-popup-open .e-list-item').first();
        if (await item.count()) await item.click().catch(() => {});
      }
      const confirm = page.locator('.swal2-confirm, button:has-text("Đồng ý"), button:has-text("Xác nhận"), button:has-text("Chuyển")').first();
      if (await confirm.count()) await confirm.click({ timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const text = await page.locator('body').innerText();
      const tech = /Petition|thực thể|Entity|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}/i.test(text);
      const biz = /đã bị xóa|không tồn tại|không tìm thấy hồ sơ/i.test(text) && !/Petition/i.test(text);
      if (biz) {
        verdict = 'FIXED';
        note = 'Thông báo nghiệp vụ hồ sơ đã xóa';
      } else if (tech) {
        verdict = 'STILL_FAIL';
        note = 'Vẫn lộ Petition/GUID';
      } else {
        verdict = 'PARTIAL';
        note = text.replace(/\s+/g, ' ').slice(0, 240);
      }
    }
    await page.screenshot({ path: path.join(OUT, 'ADO-9208-transfer-deleted.png'), fullPage: true });
    extra.push({ ado: 9208, caseId: 'TRANSFER-DELETED', verdict, note, shot: 'ADO-9208-transfer-deleted.png' });
    console.log('#9208', verdict, note);
  }

  // #9203
  {
    const ok = await login(page, 'QA-AUTOTEST-ban-tinh', qaPass());
    const verdict = 'BLOCKED';
    const note = ok
      ? 'Login Ban dân chủ tỉnh OK. Cần runner int-02 INT04_0000035 (tạo HS + giao + hoàn thành 25%) để kết luận FIXED/STILL_FAIL.'
      : 'Không login được QA-AUTOTEST-ban-tinh — cần runner int-02.';
    await page.screenshot({ path: path.join(OUT, 'ADO-9203-ban-tinh.png'), fullPage: true });
    extra.push({ ado: 9203, caseId: 'INT04_0000035', verdict, note, shot: 'ADO-9203-ban-tinh.png' });
    console.log('#9203', verdict, note);
  }
} catch (e) {
  report.error = String(e.stack || e);
  console.error(report.error);
} finally {
  await browser.close();
}

for (const e of extra) {
  const idx = report.results.findIndex((r) => r.ado === e.ado);
  if (idx >= 0) report.results[idx] = e;
  else report.results.push(e);
}
report.finished = new Date().toISOString();
fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));
const summary = report.results.reduce((a, r) => {
  a[r.verdict] = (a[r.verdict] || 0) + 1;
  return a;
}, {});
const lines = [
  '# Verify RFT — bugs assign Trang Ly',
  '',
  `- Query: ${report.query}`,
  `- UAT: ${BASE}`,
  `- Thời điểm: ${report.started} → ${report.finished}`,
  '',
  '| ADO | Case | Verdict | Ghi chú |',
  '|---|---|---|---|',
];
for (const r of report.results.sort((a, b) => a.ado - b.ado)) {
  lines.push(`| #${r.ado} | ${r.caseId || ''} | **${r.verdict}** | ${(r.note || '').replace(/\|/g, '/')} |`);
}
lines.push('', '## Tổng', '', '```json', JSON.stringify(summary, null, 2), '```');
if (report.error) lines.push('', `Lỗi: ${report.error}`);
fs.writeFileSync(path.join(OUT, 'VERIFY-REPORT.md'), lines.join('\n'));
console.log('SUMMARY', summary);
