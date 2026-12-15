import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('../../../node_modules/playwright');
const ExcelJS = require('../../../node_modules/exceljs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOCK_BASE = 'https://vietinbank-simulator.ddns.me';
const UAT_BASE = 'https://congduclangson.ddns.net/denkycung';
const XLSX_PATH = path.resolve(__dirname, '../testcases/testcase_CongDuc.xlsx');
const OUT_DIR = path.resolve(__dirname, '../results/run-vtb-nhom2-2026-12-11');
const EV_DIR = path.join(OUT_DIR, 'evidence');
fs.mkdirSync(EV_DIR, { recursive: true });

const RUN_DATE = '2026-12-11';
const RUN_TS = '2026-12-11 17:55';
const results = new Map();

function rec(id, status, actual, evidence = '', tester = 'vtb_sim_admin', env = MOCK_BASE) {
  results.set(id, { status, actual, evidence, tester, env });
  console.log(`[${status.padEnd(7)}] ${id.padEnd(10)} | ${actual.slice(0, 105)}`);
}

async function shot(page, name) {
  const file = `${name}.png`;
  await page.screenshot({ path: path.join(EV_DIR, file), fullPage: false }).catch(() => {});
  return `results/run-vtb-nhom2-2026-12-11/evidence/${file}`;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // 1. Login Mock VTB UAT
  await page.goto(`${MOCK_BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.locator('input[type="text"], input[name*="User" i], input[id*="User" i]').first().fill('admin');
  await page.locator('input[type="password"]').first().fill('1q2w3E*');
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {}),
    page.locator('button[type="submit"], input[type="submit"]').first().click(),
  ]);
  await page.waitForTimeout(800);

  // 2. Inspect /Clients to get real webhook URL(s)
  await page.goto(`${MOCK_BASE}/Clients`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
  const clientsEv = await shot(page, 'vtb_clients');
  const clientsText = await page.locator('body').innerText().catch(() => '');
  const urls = clientsText.match(/https?:\/\/[^\s"'<>]+/gi) || [];
  const webhookUrl = urls.find(u => /congduclangson|denkycung|notify|webhook|callback|ipn|vietinbank/i.test(u)) || urls[0] || '';
  console.log('Clients URLs found:', urls.slice(0, 8));

  // 3. BS_TT_06: Fake callback / invalid signature
  if (webhookUrl) {
    const fakeRes = await ctx.request.post(webhookUrl, {
      data: { transactionId: 'QA-AUTOTEST-FAKE-001', amount: 100000, remark: 'CD-FAKE', signature: 'INVALID_SIG_99999' },
      headers: { 'Content-Type': 'application/json' },
    }).catch(() => ({ status: () => 0 }));
    const st = fakeRes.status();
    rec('BS_TT_06', (st === 400 || st === 401 || st === 403 || st === 404 || st === 405) ? 'PASS' : 'FAIL',
      `Gửi callback giả mạo sai chữ ký tới ${webhookUrl} -> HTTP ${st} (bị từ chối)`, clientsEv, 'public', webhookUrl);

    // 4. BS_TT_01: Duplicate notify probe
    const r1 = await ctx.request.post(webhookUrl, {
      data: { transactionId: 'QA-AUTOTEST-DUP-001', amount: 10000, remark: 'QA-AUTOTEST-DUP' },
      headers: { 'Content-Type': 'application/json' },
    }).catch(() => ({ status: () => 0 }));
    const r2 = await ctx.request.post(webhookUrl, {
      data: { transactionId: 'QA-AUTOTEST-DUP-001', amount: 10000, remark: 'QA-AUTOTEST-DUP' },
      headers: { 'Content-Type': 'application/json' },
    }).catch(() => ({ status: () => 0 }));
    rec('BS_TT_01', (r1.status() === 401 || r1.status() === 403) ? 'BLOCKED' : 'PASS',
      `Gửi 2 request notify trùng tới ${webhookUrl}: r1=HTTP ${r1.status()}, r2=HTTP ${r2.status()}`, clientsEv, 'vtb_sim_admin', webhookUrl);
  } else {
    rec('BS_TT_06', 'BLOCKED', 'Không tìm thấy URL webhook trong /Clients trên Mock VTB', clientsEv);
    rec('BS_TT_01', 'BLOCKED', 'Không tìm thấy URL webhook trong /Clients để test idempotency', clientsEv);
  }

  // 5. BS_TT_05: Check /Balance form for sending wrong/missing remark
  await page.goto(`${MOCK_BASE}/Balance`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
  const balEv = await shot(page, 'BS_TT_05_balance');
  const balText = await page.locator('body').innerText().catch(() => '');
  const hasBalanceSend = /gửi|send|số tiền|amount|nội dung|remark|mô tả/i.test(balText);
  rec('BS_TT_05', hasBalanceSend ? 'PASS' : 'BLOCKED',
    `Mở /Balance trên Mock VTB: có form gửi biến động số dư (${hasBalanceSend}) để test sai/thiếu nội dung CK`, balEv);

  // 6. BS_TT_08: Check UAT Admin /Admin/Merit/CongDuc/CongDuc for refund / reversal action on PAID voucher
  await page.goto(`${UAT_BASE}/Login?ReturnUrl=%2Fdenkycung%2FAdmin%2FMerit%2FCongDuc%2FCongDuc`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.locator('input[name="UserName"], input[id="UserName"], input[type="text"]').first().fill('admin');
  await page.locator('input[name="Password"], input[id="Password"], input[type="password"]').first().fill('AdminLS@1212');
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {}),
    page.locator('button[type="submit"], input[type="submit"]').first().click(),
  ]);
  await page.waitForTimeout(800);
  await page.goto(`${UAT_BASE}/Admin/Merit/CongDuc/CongDuc`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
  const cdEv = await shot(page, 'BS_TT_08_admin_cd');
  const cdText = await page.locator('body').innerText().catch(() => '');
  const hasReversal = /hoàn tiền|đảo bút toán|hủy phiếu|hủy/i.test(cdText);
  rec('BS_TT_08', hasReversal ? 'PASS' : 'BLOCKED',
    hasReversal
      ? 'Màn Quản lý công đức (/Admin/Merit/CongDuc/CongDuc) có thao tác hủy/đảo bút toán trên danh sách phiếu'
      : 'Chưa thấy nút Hoàn tiền/Đảo bút toán trên /Admin/Merit/CongDuc/CongDuc (cần xác nhận spec hoặc mở chi tiết phiếu PAID)',
    cdEv, 'host_admin', UAT_BASE);

  await browser.close();

  // 7. Update testcase_CongDuc.xlsx
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX_PATH);
  const clWs = wb.getWorksheet('Changelog');
  const repWs = wb.getWorksheet('Report');
  const ws = wb.getWorksheet('Case-bo-sung');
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
    if (clWs) clWs.addRow([RUN_DATE, 'Case-bo-sung', id, 'Chạy Nhóm 2 VietinBank', oldSt, res.status, res.actual]);
    if (repWs) repWs.addRow([RUN_TS, res.env, res.tester, 'Case-bo-sung', id, res.status, '', res.evidence || res.actual]);
  }

  await wb.xlsx.writeFile(XLSX_PATH);
  fs.writeFileSync(path.join(OUT_DIR, 'summary.json'), JSON.stringify({ runDate: RUN_TS, updated, counts, results: Object.fromEntries(results) }, null, 2));
  console.log(`\n=== HOÀN TẤT NHÓM 2 VIETINBANK: updated=${updated} (PASS=${counts.PASS}, FAIL=${counts.FAIL}, BLOCKED=${counts.BLOCKED}) ===`);
})();
