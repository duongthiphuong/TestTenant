import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const requirePw = createRequire(process.env.TEMP + '/qc-pw/node_modules/playwright/package.json');
const { chromium } = requirePw('playwright');
const BASE = 'https://ubmattran-caobang.ddns.net';
const LOGIN = BASE + '/admin/Account/Login';
const USER_NAME = process.env.DN_USER;
const PASS_DUNG = process.env.DN_PASS;
const LOI = 'Tên đăng nhập hoặc mật khẩu không đúng';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
const page = await browser.newPage();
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
async function gui(pass) {
  await page.goto(LOGIN, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', USER_NAME);
  await page.fill('#password-input', pass);
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1200);
  return { url: page.url(), msg: await bao() };
}
const oLogin = (url) => /\/Account\/Login/i.test(url);
const kq = [];

const r68 = await gui('P@ss\'"<>&Uni');
const ok68 = oLogin(r68.url) && r68.msg.includes(LOI);
kq.push({ id: 'DN_68', trangThai: ok68 ? 'Passed' : 'Failed', chung: 'Thông báo: ' + (r68.msg || '(không có)') + '. URL vẫn là đăng nhập: ' + oLogin(r68.url) });

const doi = [...PASS_DUNG].map((c) => (c >= 'A' && c <= 'Z' ? c.toLowerCase() : c >= 'a' && c <= 'z' ? c.toUpperCase() : c)).join('');
const r93 = await gui(doi);
let st93 = 'Passed';
let chu93 = 'Không vào được. Thông báo: ' + (r93.msg || '(không có)');
if (!oLogin(r93.url)) { st93 = 'Failed'; chu93 = 'Đổi hoa/thường mật khẩu vẫn vào được.'; }
kq.push({ id: 'DN_93', trangThai: st93, chung: chu93 });

const lai = await gui(PASS_DUNG);
console.log('reset', oLogin(lai.url) ? 'KHONG' : 'OK');
if (!oLogin(lai.url)) await page.goto(BASE + '/admin/Account/Logout');
await browser.close();

for (const row of kq) {
  console.log(row.id, row.trangThai, row.chung.slice(0, 160));
  await ghiSheet('ghiKetQua', {
    chucNang: 'Đăng nhập', id: row.id, trangThai: row.trangThai,
    moiTruong: BASE, taiKhoan: USER_NAME, ghiChu: row.chung, bangChung: row.chung,
    thucTe: row.trangThai === 'Passed' ? '' : row.chung,
  });
}
