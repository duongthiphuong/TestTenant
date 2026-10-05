/**
 * Happy path Gửi kiến nghị khi đã đăng nhập tài khoản trangg.
 * Gửi một hồ sơ, nội dung có tiền tố QA-AUTOTEST.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ghiSheet, loadEnv } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.TEMP + '/qc-xlsx/node_modules/playwright-core');
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');

const BASE = 'https://ubmattran-caobang.ddns.net';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(HERE, '..', 'testcase_MTTQ.xlsx');
const OUT = path.resolve(HERE, '..', '..', 'results', 'dashboard-cong-khai', '2026-10-04-gui-dang-nhap');
loadEnv();
const USER = process.env.MTTQ_CONGDAN_USER || 'trangg';
const PASS = process.env.MTTQ_CONGDAN_PASS;
if (!PASS) throw new Error('Thiếu MTTQ_CONGDAN_PASS trong .env');
const NOI_DUNG = 'QA-AUTOTEST luong dang nhap trangg';
const SHEET = 'Gửi kiến nghị';
const ONLY = (process.env.ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);

function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join('\n');
}
function exp(map) {
  return Object.keys(map).map((k) => `${k}. ${map[k]}`).join('\n');
}
function tc(id, ten, uuTien, testData, buoc, mongDoi) {
  return {
    id, sheet: SHEET, ref: 'PUB-LOGIN', ten, uuTien,
    tienQuyet: 'Đã đăng nhập tài khoản trangg.',
    testData, buoc, mongDoi, kyThuat: 'CL', coverage: 'Happy path',
  };
}

const CASES = [
  tc('GK_20', 'Nút tài khoản mở ra Đăng xuất', 'P0', `${USER} / <MTTQ_CONGDAN_PASS trong .env>`,
    lines(['Đăng nhập trangg', 'Mở /gui-phan-anh', 'Bấm nút trangg']),
    exp({ 3: 'Thấy nút trangg. Bấm nút đó thì hiện Đăng xuất.' })),
  tc('GK_21', 'Họ tên được điền sẵn và vẫn sửa được', 'P0', 'Giá trị sẵn: trangg. Sửa thử rồi trả lại.',
    lines(['Mở /gui-phan-anh sau khi đăng nhập', 'Đọc ô Họ và tên', 'Gõ thêm chữ rồi trả lại trangg']),
    exp({ 3: 'Lúc đầu ô là trangg. Gõ thêm thì ô đổi theo. Trả lại thì ô lại là trangg.' })),
  tc('GK_22', 'Số điện thoại khóa và lấy từ hồ sơ tài khoản', 'P0', 'Số trên form phải trùng số trong hồ sơ trangg. Không gõ tay.',
    lines(['Mở /gui-phan-anh sau khi đăng nhập', 'Đọc ô Số điện thoại']),
    exp({ 2: 'Ô khóa. Giá trị là 10 chữ số và trùng số trong hồ sơ tài khoản.' })),
  tc('GK_23', 'Email được điền sẵn từ hồ sơ tài khoản', 'P0', 'Email trên form phải trùng email trong hồ sơ trangg.',
    lines(['Mở /gui-phan-anh sau khi đăng nhập', 'Đọc ô Email']),
    exp({ 2: 'Ô Email trùng email trong hồ sơ tài khoản và vẫn sửa được.' })),
  tc('GK_24', 'Ô địa chỉ nhận chữ khi đã đăng nhập', 'P0', 'QA-AUTOTEST tổ 1',
    lines(['Mở /gui-phan-anh sau khi đăng nhập', 'Gõ QA-AUTOTEST tổ 1 vào Địa chỉ chi tiết']),
    exp({ 2: 'Ô đang trống lúc đầu. Sau khi gõ thì giữ đúng QA-AUTOTEST tổ 1.' })),
  tc('GK_25', 'Chọn được đối tượng Nông dân khi đã đăng nhập', 'P0', 'Mục Nông dân.',
    lines(['Mở /gui-phan-anh sau khi đăng nhập', 'Mở danh sách đối tượng', 'Chọn Nông dân']),
    exp({ 3: 'Nông dân nằm trong ô đã chọn.' })),
  tc('GK_26', 'Gửi cấp tỉnh khi đã đăng nhập thì nhận mã hồ sơ', 'P0', `Nội dung: ${NOI_DUNG}. Đối tượng: Nông dân. Cấp tỉnh. Mã xác minh đang hiện.`,
    lines(['Điền nội dung QA-AUTOTEST', 'Nhập đúng mã xác minh đang hiện', 'Bấm Gửi phản ánh, kiến nghị']),
    exp({ 3: 'Hộp gửi thành công hiện. Có mã hồ sơ dạng KN-. Hộp cần tài khoản không hiện.' })),
  tc('GK_27', 'Hộp thành công mở tra cứu đúng mã vừa nhận', 'P0', 'Mã vừa nhận ở GK_26.',
    lines(['Ở hộp gửi thành công', 'Bấm Tra cứu hồ sơ']),
    exp({ 2: 'Sang trang tra cứu và thấy đúng mã vừa nhận.' })),
  tc('GK_28', 'Đăng xuất khỏi trang gửi kiến nghị', 'P1', 'Nút trangg rồi Đăng xuất.',
    lines(['Mở /gui-phan-anh khi còn phiên trangg', 'Bấm nút trangg', 'Bấm Đăng xuất']),
    exp({ 3: 'Hết tên trangg. Thấy Đăng nhập.' })),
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
    } else {
      ws.eachRow((row) => {
        if (String(row.getCell(1).value || '').trim() !== c.id) return;
        row.getCell(3).value = c.ten;
        row.getCell(5).value = c.tienQuyet;
        row.getCell(6).value = c.testData;
        row.getCell(7).value = c.buoc;
        row.getCell(8).value = c.mongDoi;
      });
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
  if (res.boQuaViTrung) await ghiSheet('suaNoiDung', { chucNang: SHEET, rows });
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  await ghiExcel([]);
  try {
    await daySheet();
  } catch (e) {
    console.log('GOOGLE-TAO', an(e));
  }

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const results = [];
  let maHoSo = '';

  function add(id, ket) {
    results.push({ id, ...ket });
    console.log(id, ket.status);
  }
  async function chay(id, fn) {
    if (ONLY.length && !ONLY.includes(id)) return;
    try {
      add(id, await fn());
    } catch (e) {
      add(id, { status: 'Failed', evidence: an(e) });
    }
  }
  async function moGui() {
    await page.goto(BASE + '/gui-phan-anh', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(800);
  }
  async function docMa() {
    const src = await page.locator('#cvCaptchaImg').getAttribute('src');
    const xml = Buffer.from(String(src || '').split('base64,')[1] || '', 'base64').toString('utf8');
    const ma = [...xml.matchAll(/>([^<]+)</g)].map((m) => m[1].trim()).find((t) => /^[A-Za-z0-9]{4,8}$/.test(t));
    return ma || '';
  }

  await page.goto(BASE + '/admin/Account/Login?returnUrl=%2Fgui-phan-anh', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', USER);
  await page.fill('#password-input', PASS);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 30000 }).catch(() => {}),
    page.locator('button[type="submit"]').click(),
  ]);
  if (page.url().includes('/Account/Login')) throw new Error('Không đăng nhập được');

  await chay('GK_20', async () => {
    await moGui();
    const nut = page.getByRole('button', { name: USER, exact: true }).first();
    const coNut = await nut.count();
    await nut.click();
    await page.waitForTimeout(300);
    const thoat = page.locator('a[href*="Logout"]');
    const hien = await thoat.evaluate((el) => el.offsetParent !== null);
    return pass(coNut > 0 && hien, `nut=${coNut > 0} dangXuat=${hien}`);
  });

  await chay('GK_21', async () => {
    const dau = await page.locator('#cvFullName').inputValue();
    await page.locator('#cvFullName').fill(dau + ' QA');
    const sua = await page.locator('#cvFullName').inputValue();
    await page.locator('#cvFullName').fill(USER);
    const lai = await page.locator('#cvFullName').inputValue();
    return pass(dau === USER && sua === USER + ' QA' && lai === USER, `dau=${dau} sua=${sua} lai=${lai}`);
  });

  await chay('GK_22', async () => {
    const phone = await page.evaluate(() => {
      const el = document.getElementById('cvPhone');
      const pre = window.cvPublicSubmit && window.cvPublicSubmit.prefill;
      const so = el ? el.value : '';
      return { khoa: !!(el && el.readOnly), dung: /^\d{10}$/.test(so), trung: !!(pre && pre.phone === so) };
    });
    return pass(phone.khoa && phone.dung && phone.trung, `khoa=${phone.khoa} 10so=${phone.dung} trungHoSo=${phone.trung}`);
  });

  await chay('GK_23', async () => {
    const email = await page.evaluate(() => {
      const el = document.getElementById('cvEmail');
      const pre = window.cvPublicSubmit && window.cvPublicSubmit.prefill;
      return { ro: !!(el && el.readOnly), trung: !!(el && pre && pre.email && el.value === pre.email), co: !!(el && el.value.includes('@')) };
    });
    return pass(!email.ro && email.trung && email.co, `suaDuoc=${!email.ro} trungHoSo=${email.trung}`);
  });

  await chay('GK_24', async () => {
    const trong = await page.locator('#cvAddress').inputValue();
    await page.locator('#cvAddress').fill('QA-AUTOTEST tổ 1');
    const sau = await page.locator('#cvAddress').inputValue();
    return pass(trong === '' && sau === 'QA-AUTOTEST tổ 1', `trong=${trong === ''} sau=${sau}`);
  });

  await chay('GK_25', async () => {
    await page.locator('#cvAudiences-ts-control').click();
    await page.locator('.ts-dropdown .option', { hasText: 'Nông dân' }).first().click();
    const chip = await page.locator('.ts-control .item').allInnerTexts();
    return pass(chip.some((t) => t.includes('Nông dân')), 'chon=Nông dân');
  });

  await chay('GK_26', async () => {
    await page.locator('#cvContent').fill(NOI_DUNG);
    const ma = await docMa();
    if (!ma) return pass(false, 'Khong doc duoc ma xac minh');
    await page.locator('#cvCaptcha').fill(ma);
    await page.locator('#cvSubmitBtn').click();
    await page.waitForFunction(() => {
      const ok = document.getElementById('cvSubmitSuccessModal');
      const err = document.getElementById('cvSubmitError');
      const loi = err && err.offsetParent !== null && err.innerText.trim();
      return (ok && ok.hidden === false) || !!loi;
    }, { timeout: 20000 }).catch(() => {});
    const hop = await page.evaluate(() => {
      const ok = document.getElementById('cvSubmitSuccessModal');
      const auth = document.getElementById('cvAuthRequiredModal');
      const err = document.getElementById('cvSubmitError');
      return {
        thanhCong: !!(ok && ok.hidden === false),
        canTaiKhoan: !!(auth && auth.hidden === false),
        ma: (document.getElementById('cvPetitionCode') || {}).textContent || '',
        loi: err ? err.innerText.replace(/\s+/g, ' ').trim().slice(0, 160) : '',
      };
    });
    maHoSo = hop.ma.trim();
    const dungMa = /^KN-\d{8}-[A-Z0-9]+$/.test(maHoSo);
    return pass(hop.thanhCong && !hop.canTaiKhoan && dungMa, `ma=${maHoSo} loi=${hop.loi}`);
  });

  await chay('GK_27', async () => {
    if (!maHoSo) return pass(false, 'Chua co ma ho so');
    await page.locator('#cvSuccessLookupLink').click();
    await page.waitForTimeout(1200);
    const text = await page.locator('body').innerText();
    const url = page.url();
    return pass(url.includes(maHoSo) && text.includes(maHoSo), `url=${url}`);
  });

  await chay('GK_28', async () => {
    await moGui();
    await page.getByRole('button', { name: USER, exact: true }).first().click();
    await page.locator('a[href*="Logout"]').click();
    await page.waitForTimeout(800);
    const text = await page.locator('body').innerText();
    const conTen = await page.getByRole('button', { name: USER, exact: true }).count();
    return pass(conTen === 0 && /Đăng nhập/.test(text), `conNut=${conTen}`);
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
    '# Gửi kiến nghị đã đăng nhập',
    '',
    `- Tài khoản: ${USER}`,
    `- Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0}`,
    `- Đã ghi Google Sheet: ${ghi}/${results.length}`,
    `- Mã hồ sơ: ${maHoSo || '(không tạo)'}`,
    '',
    ...results.map((r) => `- ${r.id} ${r.status}: ${r.evidence}`),
    '',
  ].join('\n'));
  console.log(JSON.stringify({ dem, ghi, tong: results.length, maHoSo }));
}

main().catch((e) => {
  console.error(an(e));
  process.exit(1);
});
