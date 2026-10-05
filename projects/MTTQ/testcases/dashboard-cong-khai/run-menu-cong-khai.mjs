/**
 * Bổ sung case các màn cổng công khai mà Dashboard công khai chưa phủ:
 * Gửi kiến nghị, Tra cứu hồ sơ, Tin tức, Hướng dẫn sử dụng.
 * Đo trên UAT, ghi Kết quả Dev vào workbook và Google Sheet.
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
const OUT = path.resolve(HERE, '..', '..', 'results', 'dashboard-cong-khai', '2026-10-04-menu');
const CODE = 'KN-20260924-FECB7016';

const PRE = 'Chưa đăng nhập.';

function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join('\n');
}
function exp(map) {
  return Object.keys(map).map((k) => `${k}. ${map[k]}`).join('\n');
}

function tc(id, sheet, ref, ten, uuTien, testData, buoc, mongDoi, kyThuat, coverage) {
  return {
    id, sheet, ref, ten, uuTien,
    tienQuyet: PRE,
    testData, buoc, mongDoi,
    kyThuat, coverage,
  };
}

const CASES = [
  tc('GK_01', 'Gửi kiến nghị', 'PUB-MENU; /gui-phan-anh',
    'Menu Gửi kiến nghị mở đúng form', 'P0', BASE + '/gui-phan-anh',
    lines(['Mở trang chủ', 'Bấm menu Gửi kiến nghị']),
    exp({ 2: 'URL là /gui-phan-anh. Tiêu đề trang chứa «Gửi phản ánh, kiến nghị». Có nút «Gửi phản ánh, kiến nghị». Không có stack.' }),
    'CL', 'Happy path'),
  tc('GK_02', 'Gửi kiến nghị', 'PUB-MENU; /gui-phan-anh',
    'Form gửi có đủ khối và nhãn đã đo', 'P0', 'Nhãn: Họ và tên, Số điện thoại, Email, Địa chỉ chi tiết, Bạn thuộc đối tượng, Cấp tỉnh, Cấp xã/phường, Nội dung phản ánh kiến nghị, Mã xác minh.',
    lines(['Mở /gui-phan-anh', 'Đọc các khối và nhãn']),
    exp({ 2: 'Có khối Thông tin người gửi, Nội dung phản ánh kiến nghị, Xác minh. Có ô Họ và tên, Số điện thoại, Nội dung, Mã xác minh. Có «Cấp tỉnh» và «Cấp xã/phường».' }),
    'CL', 'Validation'),
  tc('GK_03', 'Gửi kiến nghị', 'PUB-MENU; /gui-phan-anh',
    'Danh sách đối tượng có đủ mục đang hiện', 'P1', 'Nông dân, Công nhân, Cán bộ công chức viên chức, Thanh niên, Phụ nữ, Người cao tuổi, Cựu chiến binh, Doanh nghiệp/HTX, Cử tri.',
    lines(['Mở /gui-phan-anh', 'Mở «Bạn thuộc đối tượng»']),
    exp({ 2: 'Thấy đủ 9 mục đã đo. Không thiếu mục nào trong danh sách test data.' }),
    'CL', 'Validation'),
  tc('GK_04', 'Gửi kiến nghị', 'PUB-MENU; /gui-phan-anh',
    'Gửi khi để trống nội dung và mã xác minh', 'P0', 'Nội dung trống. Mã xác minh trống. Không tạo hồ sơ.',
    lines(['Mở /gui-phan-anh', 'Không điền nội dung và mã xác minh', 'Bấm Gửi phản ánh, kiến nghị']),
    exp({ 3: 'Không báo gửi thành công. Vẫn ở form. Không lộ stack.' }),
    'CL', 'Negative'),
  tc('GK_05', 'Gửi kiến nghị', 'PUB-MENU; /gui-phan-anh',
    'Chuỗi script ở họ tên không chạy', 'P0', 'Họ và tên: <script>alert(1)</script>',
    lines(['Mở /gui-phan-anh', 'Gõ chuỗi script vào Họ và tên', 'Bấm ra ngoài ô']),
    exp({ 3: 'Không hiện hộp alert. Trang không lộ stack.' }),
    'EG', 'Negative'),

  tc('TC_01', 'Tra cứu hồ sơ', 'PUB-MENU; /tra-cuu',
    'Menu Tra cứu hồ sơ mở đúng màn', 'P0', BASE + '/tra-cuu',
    lines(['Mở trang chủ', 'Bấm menu Tra cứu hồ sơ']),
    exp({ 2: 'URL là /tra-cuu. Tiêu đề «Tra cứu hồ sơ». Có ô nhập mã và nút Tra cứu. Không có stack.' }),
    'CL', 'Happy path'),
  tc('TC_02', 'Tra cứu hồ sơ', 'PUB-MENU; /tra-cuu',
    'Tra cứu mã hồ sơ đang có trên cổng', 'P0', CODE,
    lines([`Mở /tra-cuu`, `Nhập ${CODE}`, 'Bấm Tra cứu']),
    exp({ 3: `Thấy đúng mã ${CODE}, hoặc câu không tìm thấy bằng tiếng Việt. Không lộ stack.` }),
    'CL', 'Happy path'),
  tc('TC_03', 'Tra cứu hồ sơ', 'PUB-MENU; /tra-cuu',
    'Tra cứu mã không tồn tại', 'P0', 'QA-AUTOTEST-KHONG-CO',
    lines(['Mở /tra-cuu', 'Nhập QA-AUTOTEST-KHONG-CO', 'Bấm Tra cứu']),
    exp({ 3: 'Không mở chi tiết hồ sơ. Có câu báo không thấy, hoặc vẫn ở ô tra cứu. Không lộ stack.' }),
    'CL', 'Negative'),
  tc('TC_04', 'Tra cứu hồ sơ', 'PUB-MENU; /tra-cuu',
    'Chuỗi SQL ở ô mã không lộ lỗi', 'P0', "' OR 1=1--",
    lines(['Mở /tra-cuu', "Nhập ' OR 1=1--", 'Bấm Tra cứu']),
    exp({ 3: 'Không hiện stack, không hiện câu SQL. Không mở được hồ sơ người khác.' }),
    'EG', 'Negative'),

  tc('TT_01', 'Tin tức', 'PUB-MENU; /tin-tuc',
    'Menu Tin tức mở danh sách bài', 'P0', BASE + '/tin-tuc',
    lines(['Mở trang chủ', 'Bấm menu Tin tức']),
    exp({ 2: 'URL là /tin-tuc. Tiêu đề tab chứa «Tin tức». Có ô «Nhập từ khóa, tiêu đề bài viết...» và nút Tìm kiếm. Có ít nhất một bài.' }),
    'CL', 'Happy path'),
  tc('TT_02', 'Tin tức', 'PUB-MENU; /tin-tuc',
    'Tìm một từ có trong tiêu đề bài đang hiện', 'P1', 'Lấy một từ dài từ tiêu đề bài đầu.',
    lines(['Mở /tin-tuc', 'Chép một từ trong tiêu đề bài đầu vào ô tìm', 'Bấm Tìm kiếm']),
    exp({ 3: 'Danh sách còn bài chứa từ đó, hoặc báo không có bài. Không lộ stack.' }),
    'CL', 'Happy path'),
  tc('TT_03', 'Tin tức', 'PUB-MENU; /tin-tuc',
    'Mở chi tiết một tin từ danh sách', 'P0', 'Bài đầu trên /tin-tuc.',
    lines(['Mở /tin-tuc', 'Bấm bài đầu']),
    exp({ 2: 'URL chứa /tin-tuc/. Có tiêu đề bài. Không phải trang 404. Không lộ stack.' }),
    'CL', 'Happy path'),
  tc('TT_04', 'Tin tức', 'PUB-MENU; /tin-tuc',
    'Tìm chuỗi không có bài', 'P1', 'QA-AUTOTEST-KHONG-CO',
    lines(['Mở /tin-tuc', 'Gõ QA-AUTOTEST-KHONG-CO', 'Bấm Tìm kiếm']),
    exp({ 3: 'Không còn bài, hoặc có câu không tìm thấy. Không lộ stack.' }),
    'CL', 'Negative'),
  tc('TT_05', 'Tin tức', 'PUB-MENU; /tin-tuc',
    'Chuỗi script ở ô tìm tin không chạy', 'P0', '<script>alert(1)</script>',
    lines(['Mở /tin-tuc', 'Gõ chuỗi script vào ô tìm', 'Bấm Tìm kiếm']),
    exp({ 3: 'Không hiện hộp alert. Không lộ stack.' }),
    'EG', 'Negative'),

  tc('HD_01', 'Hướng dẫn sử dụng', 'PUB-MENU; /huong-dan',
    'Menu Hướng dẫn sử dụng mở đúng trang', 'P0', BASE + '/huong-dan',
    lines(['Mở trang chủ', 'Bấm menu Hướng dẫn sử dụng']),
    exp({ 2: 'URL là /huong-dan. Tiêu đề «Hướng dẫn sử dụng». Trang có đoạn chữ hướng dẫn, không chỉ mỗi tiêu đề. Không lộ stack.' }),
    'CL', 'Happy path'),
  tc('HD_02', 'Hướng dẫn sử dụng', 'PUB-MENU; /huong-dan',
    'Trang hướng dẫn không lộ lỗi kỹ thuật', 'P1', BASE + '/huong-dan',
    lines(['Mở /huong-dan', 'Đọc thân trang']),
    exp({ 2: 'Không có chữ stack, exception, SqlException. Không có ô nhập mật khẩu.' }),
    'EG', 'Negative'),
];

function selfTest() {
  const ids = CASES.map((c) => c.id);
  if (new Set(ids).size !== ids.length) throw new Error('Trùng ID');
  if (!CASES.some((c) => c.sheet === 'Gửi kiến nghị')) throw new Error('Thiếu gửi kiến nghị');
  if (!CASES.some((c) => c.sheet === 'Tin tức')) throw new Error('Thiếu tin tức');
  if (!CASES.some((c) => c.sheet === 'Hướng dẫn sử dụng')) throw new Error('Thiếu hướng dẫn');
}

function stack(text) {
  return /stack trace|sql exception|sqlexception|system\.|at line/i.test(text);
}

async function ghiExcel(results) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const bySheet = {};
  for (const c of CASES) {
    (bySheet[c.sheet] ||= []).push(c);
  }
  for (const [name, list] of Object.entries(bySheet)) {
    const ws = wb.getWorksheet(name);
    if (!ws) throw new Error('Không có sheet ' + name);
    const have = new Set();
    ws.eachRow((row, i) => {
      if (i === 1) return;
      const id = String(row.getCell(1).value || '').trim();
      if (id) have.add(id);
    });
    if (![...have].some((id) => list.some((c) => c.id === id))) {
      ws.addRow([name]);
    }
    for (const c of list) {
      if (have.has(c.id)) continue;
      const ket = (results.find((r) => r.id === c.id) || {}).status || '';
      ws.addRow([c.id, c.ref, c.ten, c.uuTien, c.tienQuyet, c.testData, c.buoc, c.mongDoi, c.kyThuat, c.coverage, ket, '']);
    }
    if (results.length) {
      ws.eachRow((row) => {
        const id = String(row.getCell(1).value || '').trim();
        const r = results.find((x) => x.id === id);
        if (r) row.getCell(11).value = r.status;
      });
    }
  }
  await wb.xlsx.writeFile(XLSX);
}

async function daySheet() {
  const bySheet = {};
  for (const c of CASES) (bySheet[c.sheet] ||= []).push(c);
  for (const [chucNang, list] of Object.entries(bySheet)) {
    const rows = [{ nhom: chucNang }, ...list.map((c) => ({
      id: c.id, ref: c.ref, ten: c.ten, uuTien: c.uuTien, tienQuyet: c.tienQuyet,
      testData: c.testData, buoc: c.buoc, mongDoi: c.mongDoi, kyThuat: c.kyThuat, coverage: c.coverage,
    }))];
    const res = await ghiSheet('taoSheetChucNang', { chucNang, rows });
    console.log(chucNang, JSON.stringify(res));
  }
}

async function main() {
  selfTest();
  fs.mkdirSync(OUT, { recursive: true });
  const homeRes = await fetch(BASE + '/');
  if (homeRes.status !== 200) throw new Error('Trang chủ HTTP ' + homeRes.status);

  await ghiExcel([]);
  try {
    await daySheet();
  } catch (e) {
    console.log('GOOGLE-TAO', e.message);
  }

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
  let alerted = false;
  page.on('dialog', async (d) => { alerted = true; await d.dismiss(); });

  async function mo(url) {
    alerted = false;
    const res = await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(800);
    const text = await page.locator('body').innerText();
    return { status: res ? res.status() : 0, text, url: new URL(page.url()).pathname };
  }
  async function bamMenu(ten) {
    await mo('/');
    const link = page.getByRole('link', { name: ten, exact: true }).first();
    await link.click();
    await page.waitForTimeout(800);
    const text = await page.locator('body').innerText();
    return { text, url: new URL(page.url()).pathname };
  }

  const results = [];
  function add(id, status, evidence) {
    results.push({ id, status, evidence });
  }

  const gk = await bamMenu('Gửi kiến nghị');
  await page.waitForTimeout(1200);
  const gkText = await page.locator('body').innerText();
  const gkOk = gk.url.includes('/gui-phan-anh') && /Gửi phản ánh, kiến nghị/.test(gkText) && /Gửi phản ánh/.test(gkText) && !stack(gkText);
  add('GK_01', gkOk ? 'Passed' : 'Failed', `url=${gk.url} tieuDe=${/Gửi phản ánh, kiến nghị/.test(gkText)} stack=${stack(gkText)}`);

  const form = await mo('/gui-phan-anh');
  const duKhoi = /Thông tin người gửi/.test(form.text) && /Nội dung phản ánh/.test(form.text) && /Xác minh/.test(form.text)
    && /Họ và tên/.test(form.text) && /Số điện thoại/.test(form.text) && /Cấp tỉnh/.test(form.text) && /Cấp xã\/phường/.test(form.text);
  add('GK_02', duKhoi && !stack(form.text) ? 'Passed' : 'Failed', `khoi=${duKhoi} stack=${stack(form.text)}`);

  const opts = await page.locator('select[name="citizenAudienceIds"] option').allInnerTexts();
  const can = ['Nông dân', 'Công nhân', 'Cán bộ công chức viên chức', 'Thanh niên', 'Phụ nữ', 'Người cao tuổi', 'Cựu chiến binh', 'Doanh nghiệp/HTX', 'Cử tri'];
  const thieu = can.filter((x) => !opts.some((o) => o.includes(x)));
  add('GK_03', thieu.length === 0 ? 'Passed' : 'Failed', 'thieu=' + thieu.join(','));

  await mo('/gui-phan-anh');
  alerted = false;
  await page.locator('button, input[type="submit"]').filter({ hasText: 'Gửi phản ánh' }).first().click();
  await page.waitForTimeout(1000);
  const sauGui = await page.locator('body').innerText();
  const thanhCong = /gửi thành công|đã gửi|tiếp nhận thành công/i.test(sauGui);
  add('GK_04', !thanhCong && page.url().includes('/gui-phan-anh') && !stack(sauGui) ? 'Passed' : 'Failed', `url=${new URL(page.url()).pathname} thanhCong=${thanhCong} stack=${stack(sauGui)}`);

  await mo('/gui-phan-anh');
  alerted = false;
  await page.locator('input[name="fullName"]').fill('<script>alert(1)</script>');
  await page.locator('body').click({ position: { x: 5, y: 5 } }).catch(() => {});
  await page.waitForTimeout(400);
  add('GK_05', !alerted && !stack(await page.locator('body').innerText()) ? 'Passed' : 'Failed', `alert=${alerted}`);

  const tc1 = await bamMenu('Tra cứu hồ sơ');
  const tc1Ok = tc1.url.includes('/tra-cuu') && /Tra cứu hồ sơ/.test(tc1.text) && /Tra cứu/.test(tc1.text) && !stack(tc1.text);
  add('TC_01', tc1Ok ? 'Passed' : 'Failed', `url=${tc1.url} stack=${stack(tc1.text)}`);

  async function tra(code) {
    await mo('/tra-cuu');
    await page.locator('input[name="code"]').fill(code);
    await page.getByRole('button', { name: 'Tra cứu' }).click();
    await page.waitForTimeout(1200);
    const text = await page.locator('body').innerText();
    return { text, url: new URL(page.url()).pathname };
  }
  const co = await tra(CODE);
  add('TC_02', (co.text.includes(CODE) || /không tìm thấy|không có hồ sơ|không tồn tại/i.test(co.text)) && !stack(co.text) ? 'Passed' : 'Failed', `url=${co.url} coMa=${co.text.includes(CODE)} stack=${stack(co.text)}`);
  const khong = await tra('QA-AUTOTEST-KHONG-CO');
  add('TC_03', !khong.url.includes('QA-AUTOTEST-KHONG-CO') && !/KN-\d{8}-/.test(khong.text) && !stack(khong.text) ? 'Passed' : 'Failed', `url=${khong.url} stack=${stack(khong.text)} kn=${/KN-/.test(khong.text)}`);
  const sql = await tra("' OR 1=1--");
  add('TC_04', !stack(sql.text) && !/select |from |sqlexception/i.test(sql.text) ? 'Passed' : 'Failed', `url=${sql.url} stack=${stack(sql.text)}`);

  const tt = await bamMenu('Tin tức');
  const bai = page.locator('a[href*="/tin-tuc/tin-tuc/"]');
  const soBai = await bai.count();
  const cacTieuDe = (await bai.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const tieuDeBai = cacTieuDe[0] || '';
  add('TT_01', tt.url.includes('/tin-tuc') && /Tin tức/.test(await page.title()) && soBai > 0 && !stack(tt.text) ? 'Passed' : 'Failed', `url=${tt.url} bai=${soBai}`);

  const tu = (tieuDeBai.match(/[0-9A-Za-zÀ-ỹ]{4,}/u) || [''])[0];
  await mo('/tin-tuc');
  if (tu) {
    await page.locator('input[name="Search"]').fill(tu);
    await page.getByRole('button', { name: 'Tìm kiếm' }).click();
    await page.waitForTimeout(1000);
    const sau = await page.locator('body').innerText();
    add('TT_02', (sau.includes(tu) || /không tìm thấy|không có/i.test(sau)) && !stack(sau) ? 'Passed' : 'Failed', `tu=${tu} con=${sau.includes(tu)}`);
  } else {
    add('TT_02', 'Blocked', 'Không lấy được từ trong tiêu đề bài đầu');
  }

  await mo('/tin-tuc');
  const first = page.locator('a[href*="/tin-tuc/tin-tuc/"]').first();
  if (await first.count()) {
    await first.click();
    await page.waitForTimeout(800);
    const text = await page.locator('body').innerText();
    const url = new URL(page.url()).pathname;
    add('TT_03', url.includes('/tin-tuc/tin-tuc/') && text.length > 80 && !/404|không tìm thấy trang/i.test(text) && !stack(text) ? 'Passed' : 'Failed', `url=${url}`);
  } else {
    add('TT_03', 'Failed', 'Không có link bài');
  }

  await mo('/tin-tuc');
  await page.locator('input[name="Search"]').fill('QA-AUTOTEST-KHONG-CO');
  await page.getByRole('button', { name: 'Tìm kiếm' }).click();
  await page.waitForTimeout(1000);
  const rong = await page.locator('body').innerText();
  const conBai = await page.locator('a[href*="/tin-tuc/tin-tuc/"]').count();
  add('TT_04', conBai === 0 && !stack(rong) ? 'Passed' : 'Failed', `conBai=${conBai} stack=${stack(rong)}`);

  await mo('/tin-tuc');
  alerted = false;
  await page.locator('input[name="Search"]').fill('<script>alert(1)</script>');
  await page.getByRole('button', { name: 'Tìm kiếm' }).click();
  await page.waitForTimeout(800);
  add('TT_05', !alerted && !stack(await page.locator('body').innerText()) ? 'Passed' : 'Failed', `alert=${alerted}`);

  const hd = await bamMenu('Hướng dẫn sử dụng');
  const hdOk = hd.url.includes('/huong-dan') && /Hướng dẫn sử dụng/.test(hd.text) && hd.text.length > 400 && !stack(hd.text);
  add('HD_01', hdOk ? 'Passed' : 'Failed', `url=${hd.url} dai=${hd.text.length} stack=${stack(hd.text)}`);
  add('HD_02', !stack(hd.text) && !/mật khẩu/i.test(hd.text) ? 'Passed' : 'Failed', `stack=${stack(hd.text)} mk=${/mật khẩu/i.test(hd.text)}`);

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
        bangChung: r.evidence,
        ghiChu: r.status === 'Failed' ? r.evidence : '',
      });
      ghi += 1;
    } catch (e) {
      console.log('GOOGLE', r.id, e.message);
    }
  }

  const dem = {};
  for (const r of results) dem[r.status] = (dem[r.status] || 0) + 1;
  const md = `# Menu cổng công khai\n\n- URL: ${BASE}\n- HTTP trang chủ: ${homeRes.status}\n- Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0} · Blocked ${dem.Blocked || 0}\n- Đã ghi Google Sheet: ${ghi}\n\n${results.map((r) => `- ${r.id} ${r.status}: ${r.evidence}`).join('\n')}\n`;
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  console.log(JSON.stringify({ dem, ghi }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
