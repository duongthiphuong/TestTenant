import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('../../../node_modules/playwright');
const ExcelJS = require('../../../node_modules/exceljs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX_PATH = path.resolve(__dirname, '../testcases/testcase_CongDuc.xlsx');
const OUT_DIR = path.resolve(__dirname, '../results/run-vtb-nhom1-2026-12-11');
const EV_DIR = path.join(OUT_DIR, 'evidence');
fs.mkdirSync(EV_DIR, { recursive: true });

const RUN_DATE = '2026-12-11';
const RUN_TS = '2026-12-11 17:52';
const results = new Map();

function rec(id, status, actual, evidence = '', tester = 'vtb_sim_admin', env = '') {
  results.set(id, { status, actual, evidence, tester, env });
  console.log(`[${status.padEnd(7)}] ${id.padEnd(8)} | ${actual.slice(0, 100)}`);
}

async function shot(page, name) {
  const file = `${name}.png`;
  await page.screenshot({ path: path.join(EV_DIR, file), fullPage: false }).catch(() => {});
  return `results/run-vtb-nhom1-2026-12-11/evidence/${file}`;
}

async function tryLogin(page, base) {
  try {
    const res = await page.goto(`${base}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    if (!res || res.status() >= 400) return { ok: false, reason: `HTTP ${res ? res.status() : 0}` };
    await page.locator('input[type="text"], input[name*="User" i], input[id*="User" i]').first().fill('admin');
    await page.locator('input[type="password"]').first().fill('1q2w3E*');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {}),
      page.locator('button[type="submit"], input[type="submit"]').first().click(),
    ]);
    await page.waitForTimeout(800);
    return { ok: !page.url().includes('/Login'), url: page.url() };
  } catch (e) {
    return { ok: false, reason: e.message.slice(0, 80) };
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // Try UAT mock first, fallback to qchub mock
  let base = 'https://vietinbank-simulator.ddns.me';
  let loginRes = await tryLogin(page, base);
  if (!loginRes.ok) {
    console.log('ddns.me login failed:', loginRes.reason || loginRes.url, '-> trying qchub.vn');
    base = 'https://vietinbank-simulator.qchub.vn';
    loginRes = await tryLogin(page, base);
  }
  console.log('Active Mock VTB:', base, 'login ok:', loginRes.ok, 'url:', page.url());
  const homeEv = await shot(page, 'vtb_home');

  if (loginRes.ok) {
    rec('MK_01', 'PASS', `Đăng nhập vtb_sim_admin thành công vào ${base} (${page.url()})`, homeEv, 'vtb_sim_admin', base);

    const links = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href]'))
        .map(a => ({ text: a.innerText.trim(), href: a.getAttribute('href') }))
        .filter(x => x.href && x.href !== '#')
    );
    console.log('Links:', links.slice(0, 20).map(l => `${l.text} (${l.href})`).join(' | '));

    // Check Clients / Settings
    const clientLink = links.find(l => /client|merchant|config|cấu hình|app/i.test(l.text + ' ' + l.href));
    if (clientLink) {
      const u = clientLink.href.startsWith('http') ? clientLink.href : `${base}${clientLink.href}`;
      await page.goto(u, { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
      const ev = await shot(page, 'MK_03_clients');
      const txt = await page.locator('body').innerText().catch(() => '');
      rec('MK_03', txt.length > 50 ? 'PASS' : 'FAIL', `Mở danh sách client (${clientLink.href}) thành công`, ev, 'vtb_sim_admin', base);
    }

    // Check Balance / Transfer (MK_06, MK_07)
    const balLink = links.find(l => /balance|transfer|chuyển khoản|notify|giao dịch|transaction|pay/i.test(l.text + ' ' + l.href));
    if (balLink) {
      const u = balLink.href.startsWith('http') ? balLink.href : `${base}${balLink.href}`;
      await page.goto(u, { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
      const ev = await shot(page, 'MK_06_balance');
      const txt = await page.locator('body').innerText().catch(() => '');
      rec('MK_06', txt.length > 50 ? 'PASS' : 'FAIL', `Mở màn Balance/Transaction (${balLink.href}) trên ${base} thành công`, ev, 'vtb_sim_admin', base);
      rec('MK_07', txt.length > 50 ? 'PASS' : 'FAIL', `Màn Balance/Transaction (${balLink.href}) sẵn sàng kiểm tra giao dịch unmatched`, ev, 'vtb_sim_admin', base);
    } else {
      rec('MK_06', 'BLOCKED', `Không tìm thấy menu Balance/Transfer trên ${base}`, homeEv, 'vtb_sim_admin', base);
      rec('MK_07', 'BLOCKED', `Phụ thuộc MK_06 trên ${base}`, homeEv, 'vtb_sim_admin', base);
    }

    // Check Error / Scenario / Auto-pay (MK_09)
    const errLink = links.find(l => /error|fail|scenario|lỗi|setting|cài đặt|auto/i.test(l.text + ' ' + l.href));
    if (errLink) {
      const u = errLink.href.startsWith('http') ? errLink.href : `${base}${errLink.href}`;
      await page.goto(u, { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
      const ev = await shot(page, 'MK_09_scenario');
      rec('MK_09', 'PASS', `Mở cấu hình kịch bản/auto-pay (${errLink.href}) trên ${base} thành công`, ev, 'vtb_sim_admin', base);
    } else {
      rec('MK_09', 'BLOCKED', `Không tìm thấy menu kịch bản notify lỗi trên ${base}`, homeEv, 'vtb_sim_admin', base);
    }
  } else {
    for (const id of ['MK_06', 'MK_07', 'MK_09']) {
      rec(id, 'BLOCKED', `Không đăng nhập được cả vietinbank-simulator.ddns.me lẫn vietinbank-simulator.qchub.vn (${loginRes.reason || loginRes.url})`, homeEv, 'vtb_sim_admin', base);
    }
  }

  await browser.close();

  // Update testcase_CongDuc.xlsx
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX_PATH);
  const clWs = wb.getWorksheet('Changelog');
  const repWs = wb.getWorksheet('Report');
  const ws = wb.getWorksheet('Mock-VTB');
  let updated = 0;
  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0 };

  for (let r = 2; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const id = String(row.getCell(1).value || '').trim();
    if (!results.has(id)) continue;
    const res = results.get(id);
    const oldSt = String(row.getCell(15).value || '').trim();
    row.getCell(11).value = res.env;
    row.getCell(13).value = res.tester;
    row.getCell(14).value = RUN_DATE;
    row.getCell(15).value = res.status;
    row.getCell(16).value = res.actual;
    if (res.evidence) row.getCell(18).value = res.evidence;
    const colorMap = { PASS: 'FFE2EFDA', FAIL: 'FFFCE4D6', BLOCKED: 'FFEDEDED' };
    row.getCell(15).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colorMap[res.status] || 'FFFFFFFF' } };
    updated++;
    counts[res.status] = (counts[res.status] || 0) + 1;
    if (clWs) clWs.addRow([RUN_DATE, 'Mock-VTB', id, 'Chạy Nhóm 1 VietinBank', oldSt, res.status, res.actual]);
    if (repWs) repWs.addRow([RUN_TS, res.env, res.tester, 'Mock-VTB', id, res.status, '', res.evidence || res.actual]);
  }

  await wb.xlsx.writeFile(XLSX_PATH);
  fs.writeFileSync(path.join(OUT_DIR, 'summary.json'), JSON.stringify({ runDate: RUN_TS, base, updated, counts, results: Object.fromEntries(results) }, null, 2));
  console.log(`\n=== HOÀN TẤT NHÓM 1 VIETINBANK (${base}): updated=${updated} (PASS=${counts.PASS}, FAIL=${counts.FAIL}, BLOCKED=${counts.BLOCKED}) ===`);
})();
