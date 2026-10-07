/**
 * Negative Gửi kiến nghị khi đã đăng nhập trangg.
 * Không gửi hồ sơ mới.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ghiSheet, loadEnv } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.TEMP + '/qc-xlsx/node_modules/playwright-core');
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');

const BASE = 'https://ubmattran-caobang.ddns.net';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(HERE, '..', 'testcase_MTTQ.xlsx');
const OUT = path.resolve(HERE, '..', '..', 'results', 'dashboard-cong-khai', '2026-10-04-gui-negative');
loadEnv();
const USER = process.env.MTTQ_CONGDAN_USER || 'trangg';
const PASS = process.env.MTTQ_CONGDAN_PASS;
if (!PASS) throw new Error('Thiếu MTTQ_CONGDAN_PASS trong .env');
const SHEET = 'Gửi kiến nghị';
const ONLY = (process.env.ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);

function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join('\n');
}
function exp(map) {
  return Object.keys(map).map((k) => `${k}. ${map[k]}`).join('\n');
}
function tc(id, ten, uuTien, testData, buoc, mongDoi, kyThuat) {
  return {
    id, sheet: SHEET, ref: 'PUB-LOGIN-NEG', ten, uuTien,
    tienQuyet: 'Đã đăng nhập tài khoản trangg.',
    testData, buoc, mongDoi, kyThuat, coverage: 'Negative',
  };
}

const CASES = [
  tc('GK_29', 'Gửi khi để trống nội dung', 'P0', 'Nội dung trống. Không tạo hồ sơ.',
    lines(['Mở /gui-phan-anh', 'Không gõ nội dung', 'Bấm Gửi phản ánh, kiến nghị']),
    exp({ 3: 'Báo «Vui lòng nhập nội dung kiến nghị.» Hộp gửi thành công không hiện.' }), 'CL'),
  tc('GK_30', 'Gửi khi xóa họ tên và không chọn ẩn danh', 'P0', 'Nội dung: QA-AUTOTEST. Họ tên để trống. Không chọn ẩn danh.',
    lines(['Mở /gui-phan-anh', 'Gõ QA-AUTOTEST vào Nội dung', 'Xóa Họ và tên', 'Bấm Gửi']),
    exp({ 4: 'Báo «Vui lòng nhập họ và tên (hoặc chọn gửi ẩn danh).» Hộp gửi thành công không hiện.' }), 'CL'),
  tc('GK_31', 'Gửi khi chưa chọn đối tượng', 'P0', 'Nội dung: QA-AUTOTEST. Không chọn đối tượng.',
    lines(['Mở /gui-phan-anh', 'Gõ QA-AUTOTEST vào Nội dung', 'Không chọn đối tượng', 'Bấm Gửi']),
    exp({ 4: 'Báo «Vui lòng chọn đối tượng.» Hộp gửi thành công không hiện.' }), 'CL'),
  tc('GK_32', 'Gửi cấp xã khi chưa chọn xã', 'P0', 'Cấp xã/phường. Chưa chọn xã. Nội dung: QA-AUTOTEST. Đối tượng: Nông dân.',
    lines(['Mở /gui-phan-anh', 'Bấm Cấp xã/phường', 'Gõ nội dung và chọn Nông dân', 'Không chọn xã', 'Bấm Gửi']),
    exp({ 5: 'Báo «Vui lòng chọn xã/phường giải quyết.» Hộp gửi thành công không hiện.' }), 'CL'),
  tc('GK_33', 'Gửi khi chưa nhập mã xác minh', 'P0', 'Nội dung: QA-AUTOTEST. Đối tượng: Nông dân. Mã xác minh trống.',
    lines(['Mở /gui-phan-anh', 'Gõ nội dung và chọn Nông dân', 'Không gõ mã xác minh', 'Bấm Gửi']),
    exp({ 4: 'Báo «Vui lòng nhập mã xác minh.» Hộp gửi thành công không hiện.' }), 'CL'),
  tc('GK_34', 'Gửi khi nhập sai mã xác minh', 'P0', 'Nội dung: QA-AUTOTEST. Đối tượng: Nông dân. Mã: SAI99.',
    lines(['Mở /gui-phan-anh', 'Gõ nội dung và chọn Nông dân', 'Gõ SAI99 vào mã xác minh', 'Bấm Gửi']),
    exp({ 4: 'Báo «Mã xác minh không hợp lệ hoặc đã hết hạn». Hộp gửi thành công không hiện. Không có mã hồ sơ mới.' }), 'CL'),
  tc('GK_35', 'Chuỗi script ở nội dung không chạy', 'P0', '<script>alert(1)</script>',
    lines(['Mở /gui-phan-anh', 'Gõ chuỗi script vào Nội dung', 'Bấm ra ngoài ô']),
    exp({ 3: 'Không hiện hộp alert. Hộp gửi thành công không hiện.' }), 'EG'),
  tc('GK_36', 'Tệp exe bị từ chối', 'P0', 'Tệp qa-autotest.exe.',
    lines(['Mở /gui-phan-anh', 'Chọn tệp qa-autotest.exe']),
    exp({ 2: 'Báo «Định dạng không hỗ trợ: qa-autotest.exe. Chỉ nhận pdf, ảnh, doc, xls.» Hộp gửi thành công không hiện.' }), 'EG'),
];

function pass(ok, evidence) {
  return { status: ok ? 'Passed' : 'Failed', evidence };
}
function an(err) {
  return String(err && err.message ? err.message : err).replaceAll(PASS, '***').split('\n')[0].slice(0, 240);
}

async function ghiExcel(results) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet(SHEET);
  if (!ws) throw new Error('Không có sheet ' + SHEET);
  const have = new Set();
  ws.eachRow((row, i) => {
    if (i > 1 && row.getCell(1).value) have.add(String(row.getCell(1).value).trim());
  });
  for (const c of CASES) {
    if (!have.has(c.id)) {
      ws.addRow([c.id, c.ref, c.ten, c.uuTien, c.tienQuyet, c.testData, c.buoc, c.mongDoi, c.kyThuat, c.coverage, '', '']);
    }
  }
  for (const r of results) {
    ws.eachRow((row) => {
      if (String(row.getCell(1).value || '').trim() === r.id) row.getCell(11).value = r.status;
    });
  }
  await wb.xlsx.writeFile(XLSX);
}

async function daySheet() {
  const rows = CASES.map((c) => ({
    id: c.id, ref: c.ref, ten: c.ten, uuTien: c.uuTien, tienQuyet: c.tienQuyet,
    testData: c.testData, buoc: c.buoc, mongDoi: c.mongDoi, kyThuat: c.kyThuat, coverage: c.coverage,
  }));
  const res = await ghiSheet('taoSheetChucNang', { chucNang: SHEET, rows });
  console.log(SHEET, JSON.stringify(res));
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const exe = path.join(OUT, 'qa-autotest.exe');
  fs.writeFileSync(exe, 'qa');
  await ghiExcel([]);
  try {
    await daySheet();
  } catch (e) {
    console.log('GOOGLE-TAO', an(e));
  }

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1400, height: 1000 } })).newPage();
  page.setDefaultTimeout(15000);
  let alerted = false;
  page.on('dialog', async (d) => { alerted = true; await d.dismiss(); });
  const results = [];

  function add(id, ket) {
    results.push({ id, ...ket });
    console.log(id, ket.status, ket.evidence);
  }
  async function chay(id, fn) {
    if (ONLY.length && !ONLY.includes(id)) return;
    try {
      add(id, await fn());
    } catch (e) {
      add(id, { status: 'Failed', evidence: an(e) });
    }
  }
  async function mo() {
    alerted = false;
    await page.goto(BASE + '/gui-phan-anh', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(700);
  }
  async function chonNongDan() {
    await page.locator('#cvAudiences-ts-control').click();
    await page.locator('.ts-dropdown .option', { hasText: 'Nông dân' }).first().click();
  }
  async function bamGui() {
    await page.locator('#cvSubmitBtn').click();
    await page.waitForFunction(() => {
      const ok = document.getElementById('cvSubmitSuccessModal');
      const err = document.getElementById('cvSubmitError');
      return (ok && ok.hidden === false) || !!(err && err.innerText.trim());
    }, { timeout: 8000 }).catch(() => {});
    return page.evaluate(() => {
      const ok = document.getElementById('cvSubmitSuccessModal');
      const err = document.getElementById('cvSubmitError');
      return {
        thanhCong: !!(ok && ok.hidden === false),
        loi: err ? err.innerText.replace(/\s+/g, ' ').trim() : '',
        ma: ((document.getElementById('cvPetitionCode') || {}).textContent || '').trim(),
      };
    });
  }
  function khongGui(hop, cau) {
    return pass(!hop.thanhCong && !hop.ma && hop.loi.includes(cau), hop.loi || 'khong co loi');
  }

  await page.goto(BASE + '/admin/Account/Login?returnUrl=%2Fgui-phan-anh', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', USER);
  await page.fill('#password-input', PASS);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 30000 }).catch(() => {}),
    page.locator('button[type="submit"]').click(),
  ]);
  if (page.url().includes('/Account/Login')) throw new Error('Không đăng nhập được');

  await chay('GK_29', async () => {
    await mo();
    return khongGui(await bamGui(), 'Vui lòng nhập nội dung kiến nghị.');
  });

  await chay('GK_30', async () => {
    await mo();
    await page.locator('#cvContent').fill('QA-AUTOTEST');
    await page.locator('#cvFullName').fill('');
    return khongGui(await bamGui(), 'Vui lòng nhập họ và tên (hoặc chọn gửi ẩn danh).');
  });

  await chay('GK_31', async () => {
    await mo();
    await page.locator('#cvContent').fill('QA-AUTOTEST');
    return khongGui(await bamGui(), 'Vui lòng chọn đối tượng.');
  });

  await chay('GK_32', async () => {
    await mo();
    await page.locator('label[for="cvLevel_XA"]').click();
    await page.waitForTimeout(300);
    await page.locator('#cvContent').fill('QA-AUTOTEST');
    await chonNongDan();
    return khongGui(await bamGui(), 'Vui lòng chọn xã/phường giải quyết.');
  });

  await chay('GK_33', async () => {
    await mo();
    await page.locator('#cvContent').fill('QA-AUTOTEST');
    await chonNongDan();
    return khongGui(await bamGui(), 'Vui lòng nhập mã xác minh.');
  });

  await chay('GK_34', async () => {
    await mo();
    await page.locator('#cvContent').fill('QA-AUTOTEST');
    await chonNongDan();
    await page.locator('#cvCaptcha').fill('SAI99');
    return khongGui(await bamGui(), 'Mã xác minh không hợp lệ hoặc đã hết hạn');
  });

  await chay('GK_35', async () => {
    await mo();
    await page.locator('#cvContent').fill('<script>alert(1)</script>');
    await page.locator('#cvFullName').click();
    await page.waitForTimeout(300);
    const hop = await page.evaluate(() => {
      const ok = document.getElementById('cvSubmitSuccessModal');
      return { thanhCong: !!(ok && ok.hidden === false) };
    });
    return pass(!alerted && !hop.thanhCong, `alert=${alerted}`);
  });

  await chay('GK_36', async () => {
    await mo();
    await page.locator('#cvFiles').setInputFiles(exe);
    await page.waitForTimeout(400);
    const hop = await page.evaluate(() => {
      const ok = document.getElementById('cvSubmitSuccessModal');
      const err = document.getElementById('cvSubmitError');
      return {
        thanhCong: !!(ok && ok.hidden === false),
        loi: err ? err.innerText.replace(/\s+/g, ' ').trim() : '',
      };
    });
    return khongGui(hop, 'Định dạng không hỗ trợ: qa-autotest.exe. Chỉ nhận pdf, ảnh, doc, xls.');
  });

  await browser.close();
  await ghiExcel(results);

  let ghi = 0;
  for (const r of results) {
    try {
      await ghiSheet('ghiKetQua', {
        chucNang: SHEET,
        id: r.id,
        trangThai: r.status,
        moiTruong: BASE,
        taiKhoan: USER,
        bangChung: r.evidence.slice(0, 500),
        ghiChu: r.status === 'Failed' ? r.evidence.slice(0, 300) : '',
      });
      ghi += 1;
    } catch (e) {
      console.log('GOOGLE', r.id, an(e));
    }
  }

  const dem = {};
  for (const r of results) dem[r.status] = (dem[r.status] || 0) + 1;
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), [
    '# Negative gửi kiến nghị đã đăng nhập',
    '',
    `- Tài khoản: ${USER}`,
    `- Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0}`,
    `- Đã ghi Google Sheet: ${ghi}/${results.length}`,
    '- Không tạo hồ sơ mới',
    '',
    ...results.map((r) => `- ${r.id} ${r.status}: ${r.evidence}`),
    '',
  ].join('\n'));
  console.log(JSON.stringify({ dem, ghi, tong: results.length }));
}

main().catch((e) => {
  console.error(an(e));
  process.exit(1);
});
