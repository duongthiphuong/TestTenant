/**
 * Verify phần còn lại: #9167, #9208, #9203 + chốt lại #9200/#9206 trong report.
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
  const text = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
  const m = text.match(/Mật khẩu chung fixture:\s*`([^`]+)`/) || text.match(/QA-AT-\*`:\s*`([^`]+)`/);
  return m ? m[1] : 'QaAtTest@2026';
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

// Chốt lại PARTIAL theo alerts đã đo
for (const r of report.results) {
  if (r.ado === 9200) {
    const msg = (r.alerts || []).join(' ');
    if (/Thiếu đơn vị xử lý chính/i.test(msg)) {
      r.verdict = 'STILL_FAIL';
      r.note = 'Vẫn Thiếu đơn vị xử lý chính — chưa tạo HS';
    } else if (/Tình trạng không khớp cấp đơn vị/i.test(msg)) {
      r.verdict = 'STILL_FAIL';
      r.note = 'Không còn câu Thiếu ĐVXL chính, nhưng vẫn lỗi 1/không lưu: «Tình trạng không khớp cấp đơn vị thụ lý». Mong muốn tạo HS chưa đạt.';
    }
  }
  if (r.ado === 9206) {
    const msg = (r.alerts || []).join(' ');
    if (/Sở Tài chính Cao Bằng/i.test(msg) && /Không tìm thấy|không khớp/i.test(msg)) {
      r.verdict = 'FIXED';
      r.note = 'Thông báo nêu rõ Sở Tài chính Cao Bằng';
    } else {
      r.verdict = 'STILL_FAIL';
      r.note = `Vẫn từ chối nhưng chưa nêu tên «Sở Tài chính Cao Bằng». Alert: ${msg.slice(0, 220)}`;
    }
  }
}

const pass = adminPass();
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 1000 }, ignoreHTTPSErrors: true });
const page = await ctx.newPage();
const api = new Client('admin');
const extra = [];

try {
  if (!String(CLIENT_BASE).includes('ubmattran-caobang.ddns.net')) throw new Error('sai BASE API');
  await login(page, 'admin', pass);
  await api.login('admin', pass);

  // #9167 — tìm popup Giao ĐVPH có ô search visible
  {
    let verdict = 'BLOCKED';
    let note = '';
    await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1000);
    // Prefer in-progress petitions
    const links = page.locator('a[href*="Petitions/Detail"]');
    const n = Math.min(await links.count(), 8);
    let probed = false;
    for (let i = 0; i < n; i++) {
      const href = await links.nth(i).getAttribute('href');
      if (!href) continue;
      await page.goto(href.startsWith('http') ? href : BASE + href, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(800);
      const openBtn = page.locator('button, a').filter({ hasText: /Giao đơn vị phối hợp/i }).first();
      if (!(await openBtn.count()) || !(await openBtn.isVisible().catch(() => false))) continue;
      await openBtn.click({ timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(1200);
      const search = page.locator('input[type="search"]:visible, input[placeholder*="Tìm"]:visible, .modal.show input[type="text"]:visible, [role="dialog"] input[type="text"]:visible').first();
      if (!(await search.count())) {
        note = 'Mở được Giao ĐVPH nhưng không thấy ô tìm visible';
        probed = true;
        break;
      }
      await search.fill('zzzz_khong_ton_tai_xyz');
      await page.waitForTimeout(1500);
      const box = page.locator('.modal.show, [role="dialog"], .swal2-popup').first();
      const text = (await (await box.count() ? box : page.locator('body')).innerText()).slice(0, 2500);
      const emptyOk = /không có|không tìm|0 kết quả|không có dữ liệu|Không có đơn vị/i.test(text);
      const showsList = /(Ủy ban|Sở |Ban |MTTQ).{0,40}/i.test(text) && !emptyOk;
      if (emptyOk) {
        verdict = 'FIXED';
        note = 'Keyword không tồn tại → empty/không có dữ liệu';
      } else if (showsList) {
        verdict = 'STILL_FAIL';
        note = 'Keyword không tồn tại vẫn hiện danh sách đơn vị';
      } else {
        verdict = 'PARTIAL';
        note = text.replace(/\s+/g, ' ').slice(0, 220);
      }
      probed = true;
      break;
    }
    if (!probed) {
      verdict = 'BLOCKED';
      note = 'Không tìm thấy hồ sơ đang có nút Giao đơn vị phối hợp trong 8 dòng đầu';
    }
    await page.screenshot({ path: path.join(OUT, 'ADO-9167-search.png'), fullPage: true });
    extra.push({ ado: 9167, caseId: 'UI-COORD-SEARCH', verdict, note, shot: 'ADO-9167-search.png' });
    console.log('#9167', verdict, note);
  }

  // #9208 — tạo HS manual tối thiểu nếu API cho phép, hoặc dùng HS có sẵn
  {
    let verdict = 'BLOCKED';
    let note = '';
    // Create via admin CreateManual page is heavy; use existing then soft-delete while detail open
    const list = await api.json(
      'GET',
      '/api/app/petition?' +
        new URLSearchParams({ Filter: 'QA-AUTOTEST', MaxResultCount: '20', Sorting: 'CreationTime DESC' }),
    );
    let item = (list.data?.items || []).find((p) => !p.isDeleted);
    if (!item) {
      note = 'Không còn hồ sơ QA-AUTOTEST để đo';
    } else {
      const detailUrl = `${BASE}/admin/Petitions/Detail/${item.id}`;
      await page.goto(detailUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(1000);
      const hasBtn = await page.getByRole('button', { name: /Chuyển xử lý chính/i }).count();
      if (!hasBtn) {
        // try any petition with the button
        const all = list.data?.items || [];
        for (const p of all) {
          await page.goto(`${BASE}/admin/Petitions/Detail/${p.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
          await page.waitForTimeout(600);
          if (await page.getByRole('button', { name: /Chuyển xử lý chính/i }).count()) {
            item = p;
            break;
          }
        }
      }
      const btn = page.getByRole('button', { name: /Chuyển xử lý chính/i }).first();
      if (!(await btn.count())) {
        note = 'Không thấy nút Chuyển xử lý chính trên các HS QA-AUTOTEST gần đây';
      } else {
        // Soft-delete via API while page still open
        await api.json('POST', `/api/app/petition/${item.id}/soft-delete`, { reason: 'QA-AUTOTEST VERIFY-9208' });
        await page.waitForTimeout(400);
        await btn.click({ timeout: 10000 }).catch(() => {});
        await page.waitForTimeout(800);
        // pick first unit if select exists then confirm
        const select = page.locator('.modal select, [role="dialog"] select, .swal2-popup select').first();
        if (await select.count()) {
          const opts = await select.locator('option').count();
          if (opts > 1) await select.selectOption({ index: 1 }).catch(() => {});
        }
        const confirm = page.locator('.swal2-confirm, .modal button:has-text("Đồng ý"), .modal button:has-text("Xác nhận"), button:has-text("Chuyển")').first();
        if (await confirm.count()) await confirm.click({ timeout: 10000 }).catch(() => {});
        await page.waitForTimeout(1500);
        const text = await page.locator('body').innerText();
        const tech = /Petition|thực thể|Entity|GUID|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}/i.test(text);
        const biz = /đã bị xóa|không tồn tại|không tìm thấy hồ sơ/i.test(text) && !/Petition/i.test(text);
        if (biz && !/Petition/i.test(text)) {
          verdict = 'FIXED';
          note = 'Thông báo nghiệp vụ, không lộ Petition/GUID';
        } else if (tech) {
          verdict = 'STILL_FAIL';
          note = 'Vẫn lộ thông báo kỹ thuật Petition/id';
        } else {
          verdict = 'PARTIAL';
          note = text.replace(/\s+/g, ' ').slice(0, 240);
        }
      }
    }
    await page.screenshot({ path: path.join(OUT, 'ADO-9208-transfer-deleted.png'), fullPage: true });
    extra.push({ ado: 9208, caseId: 'TRANSFER-DELETED', verdict, note, shot: 'ADO-9208-transfer-deleted.png' });
    console.log('#9208', verdict, note);
  }

  // #9203 — smoke: login Ban dân chủ + mở list; full flow cần runner INT
  {
    const user = 'QA-AUTOTEST-ban-tinh';
    const p = qaPass();
    const ok = await login(page, user, p);
    let verdict = 'BLOCKED';
    let note = '';
    if (!ok) {
      note = `Không đăng nhập được ${user} — cần runner int-02 để tạo HS + giao + hoàn thành 25%`;
    } else {
      await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(800);
      note = `Login ${user} OK. Chưa tạo/giao HS mới trong lượt này — cần chạy chay-hoan-thanh-phoi-hop case INT04_0000035:Ban dân chủ:25 để kết luận FIXED/STILL_FAIL.`;
      verdict = 'BLOCKED';
    }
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

// merge extras (replace if exists)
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
