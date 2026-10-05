/**
 * Happy path từng control trên Gửi kiến nghị, Tra cứu hồ sơ, Tin tức, Hướng dẫn.
 * Kỳ vọng lấy từ control đang hiện trên cổng, không gửi hồ sơ thật.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.TEMP + '/qc-xlsx/node_modules/playwright-core');
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');

const BASE = 'https://ubmattran-caobang.ddns.net';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(HERE, '..', 'testcase_MTTQ.xlsx');
const OUT = path.resolve(HERE, '..', '..', 'results', 'dashboard-cong-khai', '2026-10-04-happy');
const CODE = 'KN-20260924-FECB7016';
const PRE = 'Chưa đăng nhập.';
const ONLY = (process.env.ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);

function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join('\n');
}
function exp(map) {
  return Object.keys(map).map((k) => `${k}. ${map[k]}`).join('\n');
}
function tc(id, sheet, ten, uuTien, testData, buoc, mongDoi) {
  return {
    id, sheet, ref: 'PUB-HAPPY', ten, uuTien,
    tienQuyet: id === 'GK_08' ? 'Đã đăng nhập tài khoản QA.' : PRE, testData, buoc, mongDoi,
    kyThuat: 'CL', coverage: 'Happy path',
  };
}

const CASES = [
  tc('GK_06', 'Gửi kiến nghị', 'Checkbox gửi ẩn danh bật được', 'P0', 'Nhãn «Tôi muốn gửi ẩn danh».',
    lines(['Mở /gui-phan-anh', 'Bấm «Tôi muốn gửi ẩn danh»']),
    exp({ 2: 'Ô ẩn danh chuyển sang đã chọn.' })),
  tc('GK_07', 'Gửi kiến nghị', 'Ô họ và tên nhận đúng chữ đã gõ', 'P0', 'QA-AUTOTEST Nguyen Van A',
    lines(['Mở /gui-phan-anh', 'Gõ QA-AUTOTEST Nguyen Van A vào Họ và tên']),
    exp({ 2: 'Ô Họ và tên giữ đúng chuỗi đã gõ.' })),
  tc('GK_08', 'Gửi kiến nghị', 'Ô số điện thoại hiện số của tài khoản đang đăng nhập', 'P0', 'Tài khoản QA. Ô khóa, số lấy từ hồ sơ tài khoản, không gõ tay.',
    lines(['Đăng nhập tài khoản QA', 'Mở /gui-phan-anh', 'Đọc ô Số điện thoại']),
    exp({ 3: 'Ô vẫn khóa. Ô hiện đúng số điện thoại 10 chữ số của tài khoản.' })),
  tc('GK_09', 'Gửi kiến nghị', 'Ô email nhận đúng địa chỉ đã gõ', 'P0', 'qa-autotest@example.com',
    lines(['Mở /gui-phan-anh', 'Gõ qa-autotest@example.com vào Email']),
    exp({ 2: 'Ô Email giữ đúng qa-autotest@example.com.' })),
  tc('GK_10', 'Gửi kiến nghị', 'Ô địa chỉ nhận đúng chữ đã gõ', 'P0', 'QA-AUTOTEST tổ 1',
    lines(['Mở /gui-phan-anh', 'Gõ QA-AUTOTEST tổ 1 vào Địa chỉ chi tiết']),
    exp({ 2: 'Ô Địa chỉ chi tiết giữ đúng chuỗi đã gõ.' })),
  tc('GK_11', 'Gửi kiến nghị', 'Chọn được đối tượng Nông dân', 'P0', 'Mục Nông dân trong «Bạn thuộc đối tượng».',
    lines(['Mở /gui-phan-anh', 'Mở danh sách đối tượng', 'Chọn Nông dân']),
    exp({ 3: 'Nông dân nằm trong ô đã chọn.' })),
  tc('GK_12', 'Gửi kiến nghị', 'Cấp tỉnh đang chọn thì danh sách xã ẩn', 'P0', 'Radio Cấp tỉnh, id cvLevel_TINH.',
    lines(['Mở /gui-phan-anh', 'Xem radio cấp và khối chọn xã']),
    exp({ 2: 'Cấp tỉnh đang được chọn. Khối chọn xã/phường không hiện.' })),
  tc('GK_13', 'Gửi kiến nghị', 'Cấp xã hiện danh sách và chọn được một xã', 'P0', 'Phường Thục Phán.',
    lines(['Mở /gui-phan-anh', 'Bấm Cấp xã/phường', 'Mở danh sách xã', 'Chọn Phường Thục Phán']),
    exp({ 4: 'Danh sách xã hiện ra. Ô xã hiện «Phường Thục Phán».' })),
  tc('GK_14', 'Gửi kiến nghị', 'Ô nội dung nhận đúng chữ đã gõ', 'P0', 'QA-AUTOTEST noi dung kien nghi',
    lines(['Mở /gui-phan-anh', 'Gõ QA-AUTOTEST noi dung kien nghi vào Nội dung']),
    exp({ 2: 'Ô Nội dung giữ đúng chuỗi đã gõ.' })),
  tc('GK_15', 'Gửi kiến nghị', 'Chọn tệp ảnh thì hiện tên tệp', 'P0', 'Tệp qa-autotest.png, 70 byte.',
    lines(['Mở /gui-phan-anh', 'Chọn tệp qa-autotest.png']),
    exp({ 2: 'Khu vực tệp hiện tên qa-autotest.png. Không gửi hồ sơ.' })),
  tc('GK_16', 'Gửi kiến nghị', 'Nút đổi mã xác minh đổi sang mã mới', 'P0', 'Nút #cvRefreshCaptcha.',
    lines(['Mở /gui-phan-anh', 'Đọc mã xác minh hiện tại', 'Bấm Đổi mã xác minh']),
    exp({ 3: 'Mã xác minh sau khi bấm khác mã trước đó. Ảnh mã cũng đổi.' })),
  tc('GK_17', 'Gửi kiến nghị', 'Ô mã xác minh nhận đúng chữ đã gõ', 'P0', 'QA1',
    lines(['Mở /gui-phan-anh', 'Gõ QA1 vào Mã xác minh']),
    exp({ 2: 'Ô Mã xác minh giữ đúng QA1. Không bấm Gửi.' })),
  tc('GK_18', 'Gửi kiến nghị', 'Huỷ bỏ đưa về trang chủ', 'P1', 'Liên kết Huỷ bỏ.',
    lines(['Mở /gui-phan-anh', 'Bấm Huỷ bỏ']),
    exp({ 2: 'Về trang chủ, URL là /.' })),
  tc('GK_19', 'Gửi kiến nghị', 'Gửi khi chưa đăng nhập mở hộp cần tài khoản', 'P0', 'Nội dung: QA-AUTOTEST. Không điền mã xác minh đúng. Không tạo hồ sơ.',
    lines(['Mở /gui-phan-anh', 'Gõ nội dung QA-AUTOTEST', 'Bấm Gửi phản ánh, kiến nghị']),
    exp({ 3: 'Hộp «Cần tài khoản để gửi kiến nghị» hiện, có Đăng ký và Đăng nhập. Hộp gửi thành công không hiện. Vẫn ở /gui-phan-anh.' })),

  tc('TC_05', 'Tra cứu hồ sơ', 'Ô mã hồ sơ giữ đúng mã đã gõ', 'P0', CODE,
    lines(['Mở /tra-cuu', `Gõ ${CODE} vào ô mã`]),
    exp({ 2: `Ô mã giữ đúng ${CODE}.` })),
  tc('TC_06', 'Tra cứu hồ sơ', 'Tra cứu mã đang có hiện đủ khối kết quả', 'P0', CODE,
    lines(['Mở /tra-cuu', `Nhập ${CODE}`, 'Bấm Tra cứu']),
    exp({ 3: `URL có mã ${CODE}. Thấy mã hồ sơ, lĩnh vực, cấp giải quyết, ngày tiếp nhận, trạng thái đã công khai kết quả, tiêu đề, nội dung và kết quả trả lời.` })),
  tc('TC_07', 'Tra cứu hồ sơ', 'Khối tệp đính kèm hiện tên tệp của hồ sơ', 'P0', CODE,
    lines(['Mở /tra-cuu', `Tra cứu ${CODE}`, 'Đọc khối tệp đính kèm']),
    exp({ 3: 'Thấy tên a18.png, a17.png và a16.png.' })),
  tc('TC_08', 'Tra cứu hồ sơ', 'Xem trang chi tiết hồ sơ vừa tra', 'P0', CODE,
    lines(['Mở /tra-cuu', `Tra cứu ${CODE}`, 'Bấm Xem trang chi tiết']),
    exp({ 3: `Sang /ho-so/${CODE} và trang vẫn hiện đúng mã.` })),

  tc('TT_06', 'Tin tức', 'Ô tìm tin giữ đúng từ khóa đã gõ', 'P0', 'Nam Quang',
    lines(['Mở /tin-tuc', 'Gõ Nam Quang vào ô tìm']),
    exp({ 2: 'Ô tìm giữ đúng Nam Quang.' })),
  tc('TT_07', 'Tin tức', 'Tìm cụm Nam Quang còn bài chứa cụm đó', 'P0', 'Nam Quang',
    lines(['Mở /tin-tuc', 'Gõ Nam Quang', 'Bấm Tìm kiếm']),
    exp({ 3: 'URL có từ khóa. Còn ít nhất một bài chứa «Nam Quang». Bài hiện trên kết quả đều chứa cụm này.' })),
  tc('TT_08', 'Tin tức', 'Mở bài thì tiêu đề chi tiết trùng tiêu đề đã bấm', 'P0', 'Bài đầu trên /tin-tuc.',
    lines(['Mở /tin-tuc', 'Bấm tiêu đề bài đầu']),
    exp({ 2: 'URL chứa /tin-tuc/tin-tuc/. Tiêu đề trang chi tiết trùng tiêu đề đã bấm.' })),
  tc('TT_09', 'Tin tức', 'Trang sau mở trang 2 của danh sách', 'P1', 'Liên kết Trang sau.',
    lines(['Mở /tin-tuc', 'Ghi bài đầu trang 1', 'Bấm Trang sau']),
    exp({ 3: 'URL có CurrentPage=2. Vẫn có bài. Bài đầu khác bài đầu trang 1.' })),
  tc('TT_10', 'Tin tức', 'Nút chia sẻ bài viết gọi chia sẻ đúng bài', 'P1', 'Bài /tin-tuc/tin-tuc/mttq-20.',
    lines(['Mở bài mttq-20', 'Bấm Chia sẻ bài viết']),
    exp({ 2: 'Trình duyệt nhận lệnh chia sẻ hoặc bản sao địa chỉ của đúng bài đang xem.' })),
  tc('TT_11', 'Tin tức', 'Tin liên quan mở một bài khác', 'P0', 'Khối TIN LIÊN QUAN của bài mttq-20.',
    lines(['Mở bài mttq-20', 'Bấm tin đầu trong TIN LIÊN QUAN']),
    exp({ 2: 'Sang đúng bài liên quan, URL khác mttq-20, có tiêu đề bài.' })),

  tc('HD_03', 'Hướng dẫn sử dụng', 'Mục lục Cách gửi ý kiến nhảy tới đúng mục', 'P1', '#gui-kien-nghi',
    lines(['Mở /huong-dan', 'Bấm «Cách gửi ý kiến, kiến nghị»']),
    exp({ 2: 'URL có #gui-kien-nghi và mục đó nằm trong khung nhìn.' })),
  tc('HD_04', 'Hướng dẫn sử dụng', 'Mục lục Gửi ẩn danh nhảy tới đúng mục', 'P1', '#an-danh',
    lines(['Mở /huong-dan', 'Bấm «Gửi ẩn danh»']),
    exp({ 2: 'URL có #an-danh và mục đó nằm trong khung nhìn.' })),
  tc('HD_05', 'Hướng dẫn sử dụng', 'Mục lục Lưu mã và tra cứu nhảy tới đúng mục', 'P1', '#tra-cuu',
    lines(['Mở /huong-dan', 'Bấm «Lưu mã và tra cứu kết quả»']),
    exp({ 2: 'URL có #tra-cuu và mục đó nằm trong khung nhìn.' })),
  tc('HD_06', 'Hướng dẫn sử dụng', 'Mục lục trạng thái hồ sơ nhảy tới đúng mục', 'P1', '#tien-trinh',
    lines(['Mở /huong-dan', 'Bấm «Các trạng thái hồ sơ nghĩa là gì?»']),
    exp({ 2: 'URL có #tien-trinh và mục đó nằm trong khung nhìn.' })),
  tc('HD_07', 'Hướng dẫn sử dụng', 'Mục lục đính kèm nhảy tới đúng mục', 'P1', '#tep-dinh-kem',
    lines(['Mở /huong-dan', 'Bấm «Đính kèm ảnh, video, tài liệu»']),
    exp({ 2: 'URL có #tep-dinh-kem và mục đó nằm trong khung nhìn.' })),
  tc('HD_08', 'Hướng dẫn sử dụng', 'Mục lục Lưu ý nhảy tới đúng mục', 'P1', '#luu-y',
    lines(['Mở /huong-dan', 'Bấm «Lưu ý quan trọng»']),
    exp({ 2: 'URL có #luu-y và mục đó nằm trong khung nhìn.' })),
  tc('HD_09', 'Hướng dẫn sử dụng', 'Mục lục câu hỏi thường gặp nhảy tới đúng mục', 'P1', '#cau-hoi',
    lines(['Mở /huong-dan', 'Bấm «Câu hỏi thường gặp»']),
    exp({ 2: 'URL có #cau-hoi và mục đó nằm trong khung nhìn.' })),
  tc('HD_10', 'Hướng dẫn sử dụng', 'Mục lục Liên hệ nhảy tới đúng mục', 'P1', '#lien-he',
    lines(['Mở /huong-dan', 'Bấm «Liên hệ hỗ trợ»']),
    exp({ 2: 'URL có #lien-he và mục đó nằm trong khung nhìn.' })),
  tc('HD_11', 'Hướng dẫn sử dụng', 'Nút Gửi kiến nghị ngay mở form gửi', 'P0', 'Liên kết «Gửi kiến nghị ngay».',
    lines(['Mở /huong-dan', 'Bấm Gửi kiến nghị ngay']),
    exp({ 2: 'Sang /gui-phan-anh.' })),
  tc('HD_12', 'Hướng dẫn sử dụng', 'Nút Tra cứu ngay mở màn tra cứu', 'P0', 'Liên kết «Tra cứu ngay».',
    lines(['Mở /huong-dan', 'Bấm Tra cứu ngay']),
    exp({ 2: 'Sang /tra-cuu.' })),
  tc('HD_13', 'Hướng dẫn sử dụng', 'Số điện thoại hỗ trợ là liên kết gọi', 'P1', 'tel:02063852247',
    lines(['Mở /huong-dan', 'Đọc liên kết điện thoại ở mục liên hệ']),
    exp({ 2: 'Có liên kết tel:02063852247.' })),
  tc('HD_14', 'Hướng dẫn sử dụng', 'Email hỗ trợ là liên kết thư', 'P1', 'mailto:mattrantoquoc@caobang.gov.vn',
    lines(['Mở /huong-dan', 'Đọc liên kết thư ở mục liên hệ']),
    exp({ 2: 'Có liên kết mailto:mattrantoquoc@caobang.gov.vn.' })),
];

function selfTest() {
  const ids = CASES.map((c) => c.id);
  if (new Set(ids).size !== ids.length) throw new Error('Trùng ID');
  for (const name of ['Gửi kiến nghị', 'Tra cứu hồ sơ', 'Tin tức', 'Hướng dẫn sử dụng']) {
    if (!CASES.some((c) => c.sheet === name)) throw new Error('Thiếu sheet ' + name);
  }
}

function pass(ok, evidence) {
  return { status: ok ? 'Passed' : 'Failed', evidence };
}

async function ghiExcel(results) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const bySheet = {};
  for (const c of CASES) (bySheet[c.sheet] ||= []).push(c);
  for (const [name, list] of Object.entries(bySheet)) {
    const ws = wb.getWorksheet(name);
    if (!ws) throw new Error('Không có sheet ' + name);
    const have = new Set();
    ws.eachRow((row, i) => {
      if (i === 1) return;
      const id = String(row.getCell(1).value || '').trim();
      if (id) have.add(id);
    });
    for (const c of list) {
      if (have.has(c.id)) {
        ws.eachRow((row) => {
          if (String(row.getCell(1).value || '').trim() !== c.id) return;
          row.getCell(3).value = c.ten;
          row.getCell(5).value = c.tienQuyet;
          row.getCell(6).value = c.testData;
          row.getCell(7).value = c.buoc;
          row.getCell(8).value = c.mongDoi;
        });
        continue;
      }
      ws.addRow([c.id, c.ref, c.ten, c.uuTien, c.tienQuyet, c.testData, c.buoc, c.mongDoi, c.kyThuat, c.coverage, '', '']);
    }
    for (const r of results) {
      ws.eachRow((row) => {
        if (String(row.getCell(1).value || '').trim() === r.id) row.getCell(11).value = r.status;
      });
    }
  }
  await wb.xlsx.writeFile(XLSX);
}

async function daySheet() {
  const bySheet = {};
  for (const c of CASES) (bySheet[c.sheet] ||= []).push(c);
  for (const [chucNang, list] of Object.entries(bySheet)) {
    const rows = list.map((c) => ({
      id: c.id, ref: c.ref, ten: c.ten, uuTien: c.uuTien, tienQuyet: c.tienQuyet,
      testData: c.testData, buoc: c.buoc, mongDoi: c.mongDoi, kyThuat: c.kyThuat, coverage: c.coverage,
    }));
    const res = await ghiSheet('taoSheetChucNang', { chucNang, rows });
    console.log(chucNang, JSON.stringify(res));
    if (res.boQuaViTrung) {
      await ghiSheet('suaNoiDung', { chucNang, rows });
    }
  }
}

async function main() {
  selfTest();
  fs.mkdirSync(OUT, { recursive: true });
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const pngPath = path.join(OUT, 'qa-autotest.png');
  fs.writeFileSync(pngPath, png);

  const home = await fetch(BASE + '/');
  if (home.status !== 200) throw new Error('Trang chủ HTTP ' + home.status);

  await ghiExcel([]);
  try {
    await daySheet();
  } catch (e) {
    console.log('GOOGLE-TAO', e.message);
  }

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1400, height: 1000 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  await context.addInitScript(() => {
    window.__shareCalls = [];
    const goc = navigator.share ? navigator.share.bind(navigator) : null;
    navigator.share = async (data) => {
      window.__shareCalls.push({ url: data && data.url, title: data && data.title });
      if (!goc) return;
      try { await goc(data); } catch (e) { window.__shareErr = String(e); }
    };
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);

  async function mo(url) {
    await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(700);
  }
  async function hien(sel) {
    return page.evaluate((s) => {
      const el = document.querySelector(s);
      if (!el) return false;
      return el.offsetParent !== null;
    }, sel);
  }

  const results = [];
  function add(id, ket) {
    results.push({ id, ...ket });
    console.log(id, ket.status);
  }
  async function chay(id, fn) {
    if (ONLY.length && !ONLY.includes(id)) return;
    try {
      add(id, await fn());
    } catch (e) {
      add(id, { status: 'Failed', evidence: String(e.message || e).split('\n')[0].slice(0, 240) });
    }
  }

  async function dangNhap() {
    const rieng = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
    const tab = await rieng.newPage();
    tab.setDefaultTimeout(15000);
    await tab.goto(BASE + '/admin/Account/Login?returnUrl=%2Fgui-phan-anh', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await tab.fill('#LoginInput_UserNameOrEmailAddress', process.env.MTTQ_QA_USER);
    await tab.fill('#password-input', process.env.MTTQ_QA_PASS);
    await Promise.all([
      tab.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 30000 }).catch(() => {}),
      tab.locator('button[type="submit"]').click(),
    ]);
    return { rieng, tab };
  }

  await chay('GK_06', async () => {
    await mo('/gui-phan-anh');
    await page.getByText('Tôi muốn gửi ẩn danh').click();
    const anDanh = await page.locator('#cvAnonymous').isChecked();
    return pass(anDanh, `checked=${anDanh}`);
  });

  await chay('GK_07', async () => {
    await mo('/gui-phan-anh');
    await page.locator('#cvFullName').fill('QA-AUTOTEST Nguyen Van A');
    const giaTri = await page.locator('#cvFullName').inputValue();
    return pass(giaTri === 'QA-AUTOTEST Nguyen Van A', giaTri);
  });

  await chay('GK_08', async () => {
    const { rieng, tab } = await dangNhap();
    try {
      await tab.goto(BASE + '/gui-phan-anh', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await tab.waitForTimeout(800);
      const phone = await tab.evaluate(() => {
        const el = document.getElementById('cvPhone');
        const pre = window.cvPublicSubmit && window.cvPublicSubmit.prefill;
        const so = el ? el.value : '';
        return { khoa: !!(el && el.readOnly), dungDoDai: /^\d{10}$/.test(so), trungHoSo: !!(pre && pre.phone && pre.phone === so) };
      });
      return pass(phone.khoa && phone.dungDoDai && phone.trungHoSo, `khoa=${phone.khoa} 10so=${phone.dungDoDai} trungHoSo=${phone.trungHoSo}`);
    } finally {
      await rieng.close();
    }
  });

  await chay('GK_09', async () => {
    await mo('/gui-phan-anh');
    await page.locator('#cvEmail').fill('qa-autotest@example.com');
    const giaTri = await page.locator('#cvEmail').inputValue();
    return pass(giaTri === 'qa-autotest@example.com', giaTri);
  });

  await chay('GK_10', async () => {
    await mo('/gui-phan-anh');
    await page.locator('#cvAddress').fill('QA-AUTOTEST tổ 1');
    const giaTri = await page.locator('#cvAddress').inputValue();
    return pass(giaTri === 'QA-AUTOTEST tổ 1', giaTri);
  });

  await chay('GK_11', async () => {
    await mo('/gui-phan-anh');
    await page.locator('#cvAudiences-ts-control').click();
    await page.locator('.ts-dropdown .option', { hasText: 'Nông dân' }).first().click();
    const chip = await page.locator('.ts-control .item').allInnerTexts();
    return pass(chip.some((t) => t.includes('Nông dân')), chip.join('|'));
  });

  await chay('GK_12', async () => {
    await mo('/gui-phan-anh');
    const tinh = await page.locator('#cvLevel_TINH').isChecked();
    const xaAn = !(await hien('#cvWardFilters'));
    return pass(tinh && xaAn, `tinh=${tinh} xaAn=${xaAn}`);
  });

  await chay('GK_13', async () => {
    await mo('/gui-phan-anh');
    await page.locator('label[for="cvLevel_XA"]').click();
    await page.waitForTimeout(400);
    const xaHien = await hien('#cvWardFilters');
    let chonXa = '';
    if (xaHien) {
      await page.locator('#cvWardFilters .e-ddl').click();
      await page.waitForTimeout(400);
      const muc = page.locator('.e-list-item', { hasText: 'Phường Thục Phán' }).first();
      if (await muc.count()) await muc.click();
      await page.waitForTimeout(300);
      chonXa = await page.evaluate(() => {
        const native = document.getElementById('cvWard');
        const opt = native && [...native.options].find((o) => o.value === native.value);
        const input = document.querySelector('#cvWardFilters input.e-input');
        return ((opt && opt.textContent) || (input && input.value) || '').replace(/\s+/g, ' ').trim();
      });
    }
    return pass(xaHien && chonXa.includes('Phường Thục Phán'), `hien=${xaHien} chon=${chonXa.slice(0, 80)}`);
  });

  await chay('GK_14', async () => {
    await mo('/gui-phan-anh');
    await page.locator('#cvContent').fill('QA-AUTOTEST noi dung kien nghi');
    const giaTri = await page.locator('#cvContent').inputValue();
    return pass(giaTri === 'QA-AUTOTEST noi dung kien nghi', 'giu chu');
  });

  await chay('GK_15', async () => {
    await mo('/gui-phan-anh');
    await page.locator('#cvFiles').setInputFiles(pngPath);
    await page.waitForTimeout(300);
    const tep = await page.locator('body').innerText();
    return pass(tep.includes('qa-autotest.png'), tep.includes('qa-autotest.png') ? 'co ten tep' : 'khong thay ten');
  });

  await chay('GK_16', async () => {
    await mo('/gui-phan-anh');
    const ma1 = await page.locator('#cvCaptchaId').inputValue();
    const anh1 = await page.locator('#cvCaptchaImg').getAttribute('src');
    await page.locator('#cvRefreshCaptcha').click();
    await page.waitForTimeout(800);
    const ma2 = await page.locator('#cvCaptchaId').inputValue();
    const anh2 = await page.locator('#cvCaptchaImg').getAttribute('src');
    return pass(ma1 !== ma2 && anh1 !== anh2, `doiMa=${ma1 !== ma2} doiAnh=${anh1 !== anh2}`);
  });

  await chay('GK_17', async () => {
    await mo('/gui-phan-anh');
    await page.locator('#cvCaptcha').fill('QA1');
    const giaTri = await page.locator('#cvCaptcha').inputValue();
    return pass(giaTri === 'QA1', 'giu QA1');
  });

  await chay('GK_18', async () => {
    await mo('/gui-phan-anh');
    await page.getByRole('link', { name: 'Huỷ bỏ' }).click();
    await page.waitForTimeout(600);
    return pass(new URL(page.url()).pathname === '/', new URL(page.url()).pathname);
  });

  await chay('GK_19', async () => {
    await mo('/gui-phan-anh');
    await page.locator('#cvContent').fill('QA-AUTOTEST');
    await page.locator('#cvSubmitBtn').click();
    await page.waitForTimeout(800);
    const hop = await page.evaluate(() => {
      const auth = document.getElementById('cvAuthRequiredModal');
      const ok = document.getElementById('cvSubmitSuccessModal');
      const text = auth ? auth.innerText.replace(/\s+/g, ' ') : '';
      return {
        auth: auth && auth.hidden === false,
        successAn: ok && ok.hidden === true,
        text: text.includes('Cần tài khoản để gửi kiến nghị'),
        dangKy: !!auth && !!auth.querySelector('a[href*="Register"]'),
        dangNhap: !!auth && !!auth.querySelector('a[href*="Login"]'),
        url: location.pathname,
      };
    });
    return pass(hop.auth && hop.successAn && hop.text && hop.dangKy && hop.dangNhap && hop.url === '/gui-phan-anh', JSON.stringify(hop));
  });

  await chay('TC_05', async () => {
    await mo('/tra-cuu');
    await page.locator('#cvLookupCode').fill(CODE);
    const giaTri = await page.locator('#cvLookupCode').inputValue();
    return pass(giaTri === CODE, 'giu ma');
  });

  async function traCuu() {
    await mo('/tra-cuu');
    await page.locator('#cvLookupCode').fill(CODE);
    await page.locator('#cvLookupBtn').click();
    await page.waitForTimeout(1200);
  }
  await chay('TC_06', async () => {
    await traCuu();
    const ketQua = await page.locator('body').innerText();
    const duKetQua = new URL(page.url()).search.includes(CODE)
      && ketQua.includes(CODE)
      && /Lĩnh vực/.test(ketQua)
      && /Cấp giải quyết/.test(ketQua)
      && /24\/09\/2026/.test(ketQua)
      && /Đã công khai kết quả/.test(ketQua)
      && /Tiêu đề/.test(ketQua)
      && /Nội dung/.test(ketQua)
      && /Kết quả trả lời/.test(ketQua);
    return pass(duKetQua, `url=${page.url()} du=${duKetQua}`);
  });

  await chay('TC_07', async () => {
    await traCuu();
    const tepHoSo = await page.locator('body').innerText();
    const duTep = ['a18.png', 'a17.png', 'a16.png'].every((ten) => tepHoSo.includes(ten));
    return pass(duTep, `duTep=${duTep}`);
  });

  await chay('TC_08', async () => {
    await traCuu();
    await page.getByRole('link', { name: 'Xem trang chi tiết' }).click();
    await page.waitForTimeout(800);
    const chiTiet = await page.locator('body').innerText();
    const urlHoSo = new URL(page.url()).pathname;
    return pass(urlHoSo === '/ho-so/' + CODE && chiTiet.includes(CODE), `url=${urlHoSo}`);
  });

  await chay('TT_06', async () => {
    await mo('/tin-tuc');
    await page.locator('#NewsSearch').fill('Nam Quang');
    const giaTri = await page.locator('#NewsSearch').inputValue();
    return pass(giaTri === 'Nam Quang', 'giu tu');
  });

  await chay('TT_07', async () => {
    await mo('/tin-tuc');
    await page.locator('#NewsSearch').fill('Nam Quang');
    await page.getByRole('button', { name: 'Tìm kiếm' }).click();
    await page.waitForTimeout(1000);
    const tieuDe = (await page.locator('a[href*="/tin-tuc/tin-tuc/"]').allInnerTexts())
      .map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const locDung = tieuDe.length > 0 && tieuDe.every((t) => t.includes('Nam Quang'));
    return pass(page.url().includes('Search=') && locDung, `url=${page.url()} so=${tieuDe.length} le=${tieuDe.filter((t) => !t.includes('Nam Quang')).length}`);
  });

  await chay('TT_08', async () => {
    await mo('/tin-tuc');
    const baiDau = page.locator('a[href*="/tin-tuc/tin-tuc/"]').filter({ hasText: /.+/ }).first();
    const tieuDeBai = (await baiDau.innerText()).replace(/\s+/g, ' ').trim();
    await baiDau.click();
    await page.waitForTimeout(800);
    const heading = (await page.locator('h1').first().innerText()).replace(/\s+/g, ' ').trim();
    const giong = heading === tieuDeBai || heading.startsWith(tieuDeBai.slice(0, 40));
    return pass(page.url().includes('/tin-tuc/tin-tuc/') && giong, `heading=${heading.slice(0, 70)}`);
  });

  await chay('TT_09', async () => {
    await mo('/tin-tuc');
    const href1 = await page.locator('a[href*="/tin-tuc/tin-tuc/"]').first().getAttribute('href');
    await page.getByRole('link', { name: 'Trang sau' }).click();
    await page.waitForTimeout(800);
    const href2 = await page.locator('a[href*="/tin-tuc/tin-tuc/"]').first().getAttribute('href');
    const soTrang2 = await page.locator('a[href*="/tin-tuc/tin-tuc/"]').count();
    return pass(page.url().includes('CurrentPage=2') && soTrang2 > 0 && href2 !== href1, `url=${page.url()} href1=${href1} href2=${href2}`);
  });

  await chay('TT_10', async () => {
    await mo('/tin-tuc/tin-tuc/mttq-20');
    await page.getByRole('button', { name: /Chia sẻ/ }).click();
    await page.waitForTimeout(500);
    const share = await page.evaluate(async () => {
      let clip = '';
      try { clip = await navigator.clipboard.readText(); } catch (e) { clip = ''; }
      return { calls: window.__shareCalls || [], clip };
    });
    const shareDung = share.calls.some((c) => String(c.url || '').includes('mttq-20')) || share.clip.includes('mttq-20');
    return pass(shareDung, JSON.stringify(share));
  });

  await chay('TT_11', async () => {
    await mo('/tin-tuc/tin-tuc/mttq-20');
    const hrefLienQuan = await page.evaluate(() => {
      const h = [...document.querySelectorAll('h1,h2,h3')].find((el) => /TIN LIÊN QUAN/.test(el.innerText));
      let n = h;
      while (n) {
        n = n.nextElementSibling;
        if (!n) break;
        const a = n.matches('a') ? n : n.querySelector('a[href*="/tin-tuc/tin-tuc/"]');
        if (a && a.getAttribute('href') && !a.getAttribute('href').includes('mttq-20')) return a.getAttribute('href');
      }
      return '';
    });
    if (hrefLienQuan) await page.locator(`a[href="${hrefLienQuan}"]`).first().click();
    await page.waitForTimeout(800);
    const coTieuDe = (await page.locator('h1').count()) > 0 && (await page.locator('h1').first().innerText()).trim().length > 10;
    return pass(!!hrefLienQuan && page.url().includes(hrefLienQuan) && coTieuDe, `href=${hrefLienQuan} url=${page.url()}`);
  });

  const muc = [
    ['HD_03', 'Cách gửi ý kiến, kiến nghị', '#gui-kien-nghi'],
    ['HD_04', 'Gửi ẩn danh', '#an-danh'],
    ['HD_05', 'Lưu mã và tra cứu kết quả', '#tra-cuu'],
    ['HD_06', 'Các trạng thái hồ sơ nghĩa là gì?', '#tien-trinh'],
    ['HD_07', 'Đính kèm ảnh, video, tài liệu', '#tep-dinh-kem'],
    ['HD_08', 'Lưu ý quan trọng', '#luu-y'],
    ['HD_09', 'Câu hỏi thường gặp', '#cau-hoi'],
    ['HD_10', 'Liên hệ hỗ trợ', '#lien-he'],
  ];
  for (const [id, ten, hash] of muc) {
    await chay(id, async () => {
      await mo('/huong-dan');
      await page.locator(`a[href="${hash}"]`).first().click();
      await page.waitForTimeout(300);
      const neo = await page.evaluate((h) => {
        const el = document.querySelector(h);
        if (!el) return { hash: location.hash, inView: false };
        const r = el.getBoundingClientRect();
        return { hash: location.hash, inView: r.top >= -40 && r.top < window.innerHeight * 0.6 };
      }, hash);
      return pass(neo.hash === hash && neo.inView, `${ten} ${JSON.stringify(neo)}`);
    });
  }

  await chay('HD_11', async () => {
    await mo('/huong-dan');
    await page.getByRole('link', { name: 'Gửi kiến nghị ngay' }).click();
    await page.waitForTimeout(600);
    return pass(new URL(page.url()).pathname === '/gui-phan-anh', new URL(page.url()).pathname);
  });

  await chay('HD_12', async () => {
    await mo('/huong-dan');
    await page.getByRole('link', { name: /Tra cứu ngay/ }).click();
    await page.waitForTimeout(600);
    return pass(new URL(page.url()).pathname === '/tra-cuu', new URL(page.url()).pathname);
  });

  await chay('HD_13', async () => {
    await mo('/huong-dan');
    const tel = await page.locator('a[href^="tel:"]').first().getAttribute('href');
    return pass(tel === 'tel:02063852247', tel || '');
  });

  await chay('HD_14', async () => {
    await mo('/huong-dan');
    const mail = await page.locator('a[href^="mailto:"]').first().getAttribute('href');
    return pass(mail === 'mailto:mattrantoquoc@caobang.gov.vn', mail || '');
  });

  await browser.close();
  await ghiExcel(results);

  let ghi = 0;
  for (const r of results) {
    const c = CASES.find((x) => x.id === r.id);
    try {
      await ghiSheet('ghiKetQua', {
        chucNang: c.sheet,
        id: r.id,
        trangThai: r.status,
        moiTruong: BASE,
        taiKhoan: 'khong-dang-nhap',
        bangChung: r.evidence.slice(0, 500),
        ghiChu: r.status === 'Failed' ? r.evidence.slice(0, 300) : '',
      });
      ghi += 1;
    } catch (e) {
      console.log('GOOGLE', r.id, e.message);
    }
  }

  const dem = {};
  for (const r of results) dem[r.status] = (dem[r.status] || 0) + 1;
  const md = [
    '# Happy path từng control cổng công khai',
    '',
    `- URL: ${BASE}`,
    `- Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0} · Blocked ${dem.Blocked || 0}`,
    `- Đã ghi Google Sheet: ${ghi}/${results.length}`,
    '',
    ...results.map((r) => `- ${r.id} ${r.status}: ${r.evidence}`),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  console.log(JSON.stringify({ dem, ghi, tong: results.length }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
