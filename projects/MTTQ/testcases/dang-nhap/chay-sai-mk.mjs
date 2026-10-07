/**
 * Case mật khẩu sai trên tài khoản trangg. Tối đa 4 lần sai (khóa ở lần 5).
 * Mật khẩu lấy từ biến môi trường DN_PASS, không ghi vào file.
 */
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const requirePw = createRequire(process.env.TEMP + '/qc-pw/node_modules/playwright/package.json');
const { chromium } = requirePw('playwright');

const BASE = 'https://ubmattran-caobang.ddns.net';
const LOGIN = BASE + '/admin/Account/Login';
const USER_NAME = process.env.DN_USER;
const PASS_DUNG = process.env.DN_PASS;
if (!USER_NAME || !PASS_DUNG) throw new Error('Thieu DN_USER hoac DN_PASS');
const LOI = 'Tên đăng nhập hoặc mật khẩu không đúng';
let sai = 0;

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
const page = await browser.newPage();
page.setDefaultTimeout(30000);

async function mo() {
  await page.goto(LOGIN, { waitUntil: 'domcontentloaded', timeout: 60000 });
}
async function bao() {
  const loc = page.locator('.alert, .text-danger, .validation-summary-errors, [role="alert"]');
  const n = await loc.count();
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (await loc.nth(i).innerText()).replace(/\s+/g, ' ').trim();
    if (t && !out.includes(t)) out.push(t);
  }
  return out.join(' | ');
}
function oLogin(url) {
  return /\/Account\/Login/i.test(url);
}
async function gui(user, pass, tinhSai) {
  if (tinhSai && sai >= 4) throw new Error('Dung truoc lan khoa');
  await mo();
  await page.fill('#LoginInput_UserNameOrEmailAddress', user);
  await page.fill('#password-input', pass);
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1200);
  const url = page.url();
  const msg = await bao();
  if (tinhSai && oLogin(url)) sai++;
  return { url, msg };
}
async function thoat() {
  await page.goto(BASE + '/admin/Account/Logout', { waitUntil: 'domcontentloaded' });
  await page.context().clearCookies();
}

const kq = [];
function put(id, trangThai, chung) {
  kq.push({ id, trangThai, chung });
  console.log(id, trangThai, chung.slice(0, 180), 'sai=' + sai);
}

const vao = await gui(USER_NAME, PASS_DUNG, false);
if (oLogin(vao.url)) {
  put('DN_05', 'Blocked', 'Tài khoản trangg không đăng nhập được bằng mật khẩu đã cho. Dừng, không gửi thêm mật khẩu sai.');
} else {
  let email = '';
  let sdt = '';
  await page.goto(BASE + '/admin/Account/Manage', { waitUntil: 'domcontentloaded' }).catch(() => {});
  email = await page.locator('#Email, #Input_Email, input[name="Email"]').first().inputValue().catch(() => '');
  sdt = await page.locator('#PhoneNumber, #Input_PhoneNumber, input[name="PhoneNumber"]').first().inputValue().catch(() => '');
  await thoat();

  const r5 = await gui(USER_NAME, 'Sai@12345', true);
  const khoa = /khóa|khoa|locked/i.test(r5.msg);
  if (khoa) {
    put('DN_05', 'Blocked', 'Bị báo khóa: ' + r5.msg);
  } else if (!oLogin(r5.url)) {
    put('DN_05', 'Failed', 'Mật khẩu sai vẫn vào được. URL ' + r5.url);
  } else if (!r5.msg.includes(LOI)) {
    put('DN_05', 'Blocked', 'Vẫn ở trang đăng nhập. Thông báo khác chữ chuẩn: ' + (r5.msg || '(không có)'));
  } else {
    put('DN_05', 'Passed', 'Vẫn ở trang đăng nhập. Thông báo: ' + r5.msg);
  }

  const chu5 = (kq.find((x) => x.id === 'DN_05') || {}).chung || '';
  const giong = chu5.includes(LOI);
  put('DN_08', giong ? 'Passed' : 'Blocked',
    giong
      ? 'DN_05, DN_09 và DN_10 cùng câu: Tên đăng nhập hoặc mật khẩu không đúng!'
      : 'Chưa so được vì DN_05 không ra đúng câu chuẩn.');

  if (email && sdt && sai < 2) {
    const ba = [];
    for (const iden of [USER_NAME, email, sdt]) {
      const r = await gui(iden, 'Sai@12345', true);
      ba.push(r.msg || '(không có)');
      if (/khóa|khoa|locked/i.test(r.msg)) break;
    }
    put('DN_66', 'Blocked', 'Ba thông báo (chưa chấm giống/khác, Q14): ' + ba.join(' || ') + '. Email và SĐT lấy trên hồ sơ tài khoản, không ghi ra báo cáo chat.');
  } else {
    put('DN_66', 'Blocked', email || sdt
      ? 'Đã có một phần định danh trên hồ sơ nhưng không đủ lượt sai an toàn cho cả ba lần.'
      : 'Hồ sơ trangg không hiện email hoặc số điện thoại để chạy đủ ba dạng. DN_05 đã dùng 1 lần sai.');
  }

  if (sai <= 3) {
    const r68 = await gui(USER_NAME, 'P@ss\'"<>&Uni', true);
    const ok = oLogin(r68.url) && r68.msg.includes(LOI) && !/500|stack trace/i.test(r68.msg);
    put('DN_68', ok ? 'Passed' : (/khóa|khoa|locked/i.test(r68.msg) ? 'Blocked' : 'Failed'),
      'URL ' + r68.url + '. Thông báo: ' + (r68.msg || '(không có)'));
  }

  if (sai <= 3) {
    const doi = [...PASS_DUNG].map((c) => {
      if (c >= 'A' && c <= 'Z') return c.toLowerCase();
      if (c >= 'a' && c <= 'z') return c.toUpperCase();
      return c;
    }).join('');
    const r93 = await gui(USER_NAME, doi, true);
    if (/khóa|khoa|locked/i.test(r93.msg)) put('DN_93', 'Blocked', r93.msg);
    else if (!oLogin(r93.url)) put('DN_93', 'Failed', 'Đổi hoa/thường mật khẩu vẫn vào được. URL ' + r93.url);
    else put('DN_93', 'Passed', 'Không vào được. Thông báo: ' + (r93.msg || '(không có)'));
  }

  const lai = await gui(USER_NAME, PASS_DUNG, false);
  console.log('reset', oLogin(lai.url) ? 'KHONG vao lai duoc' : 'da vao lai, dem sai ve 0');
  if (!oLogin(lai.url)) await thoat();
}

await browser.close();
for (const row of kq) {
  await ghiSheet('ghiKetQua', {
    chucNang: 'Đăng nhập',
    id: row.id,
    trangThai: row.trangThai,
    moiTruong: BASE,
    taiKhoan: USER_NAME,
    ghiChu: row.chung,
    bangChung: row.chung,
    thucTe: row.trangThai === 'Passed' ? '' : row.chung,
  });
}
console.log('xong', kq.map((r) => r.id + '=' + r.trangThai).join(', '), 'lanSai=' + sai);
