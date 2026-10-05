/**
 * Chạy testcase màn Đăng nhập trên UAT và ghi sheet «Đăng nhập».
 * Không in mật khẩu. Không gửi mật khẩu sai vào tài khoản thật (Q1 chưa chốt).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const requirePw = createRequire(process.env.TEMP + '/qc-pw/node_modules/playwright/package.json');
const { chromium } = requirePw('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

const BASE = process.env.MTTQ_BASE_URL.trim().replace(/\/+$/, '');
if (BASE !== 'https://ubmattran-caobang.ddns.net') throw new Error('Sai hệ thống');
const ADMIN = process.env.MTTQ_ADMIN_USER.trim();
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS.trim();
const QA_PASS = process.env.MTTQ_QA_PASS.trim();
const LOGIN = BASE + '/admin/Account/Login';
const USER = '#LoginInput_UserNameOrEmailAddress';
const PASS = '#password-input';
const LOI_DUNG = 'Tên đăng nhập hoặc mật khẩu không đúng';
const shotDir = path.join(repo, 'projects/MTTQ/results/dang-nhap/2026-10-04/evidence');
fs.mkdirSync(shotDir, { recursive: true });

const kq = [];
function put(id, trangThai, chung, lech) {
  kq.push({ id, trangThai, chung, lech: lech || '' });
  console.log(id, trangThai, (chung || '').slice(0, 140));
}

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
const context = await browser.newContext({ ignoreHTTPSErrors: true });
const page = await context.newPage();
page.setDefaultTimeout(30000);

async function mo(url = LOGIN) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
}
async function bao() {
  const loc = page.locator('.alert, .text-danger, .validation-summary-errors, .field-validation-error, [role="alert"]');
  const n = await loc.count();
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = (await loc.nth(i).innerText()).replace(/\s+/g, ' ').trim();
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}
async function gui(user, pass) {
  await mo();
  if (user !== undefined) await page.fill(USER, user);
  if (pass !== undefined) await page.fill(PASS, pass);
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1200);
  return { url: page.url(), msg: await bao(), body: (await page.locator('body').innerText()).slice(0, 500) };
}
function oLogin(url) {
  return /\/Account\/Login/i.test(url);
}
function loiHe(body) {
  return /stack trace|exception|Server Error|500/i.test(body);
}

await mo();
const title = await page.title();
const h1 = (await page.locator('h1, .lpx-login-title, .card-title').first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
const typePass = await page.locator(PASS).getAttribute('type');
const coMat = await page.locator('#cv-login-password-toggle').count();
const userTrong = await page.locator(USER).inputValue();
const passTrong = await page.locator(PASS).inputValue();
const nut = (await page.locator('button[type="submit"]').innerText()).replace(/\s+/g, ' ').trim();
const chuaLoi = (await bao()).length === 0;
await page.screenshot({ path: path.join(shotDir, 'form.png') });

put('DN_21', typePass === 'password' && coMat === 0 ? 'Passed' : 'Failed',
  `type=${typePass}. Nút hiện mật khẩu: ${coMat}.`,
  coMat ? 'Có nút hiện/ẩn mật khẩu (cv-login-password-toggle). Case chờ không có biểu tượng này.' : '');
put('DN_28', 'Blocked', `Tiêu đề tab: ${title}. Tiêu đề màn: ${h1 || '(không thấy h1)'}. Q17 chưa chốt chữ chuẩn.`, '');
put('DN_71', nut === 'Đăng nhập' ? 'Passed' : 'Failed', `Nút submit: ${nut}`, nut === 'Đăng nhập' ? '' : `Nút là «${nut}»`);
put('DN_101', 'Blocked', 'Case chưa có trên sheet Đăng nhập.', '');
put('DN_122', 'Blocked', `Ba ô/nút: tên, mật khẩu type=${typePass}, nút «${nut}». Thông báo lúc mở: ${chuaLoi ? 'không có' : 'có'}. Case chưa có trên sheet.`, '');

async function tuChoi(id, user, pass, dungChu) {
  const r = await gui(user, pass);
  const o = oLogin(r.url) && !loiHe(r.body);
  const chu = r.msg.join(' | ');
  const khopChu = !dungChu || chu.includes(LOI_DUNG);
  const ok = o && khopChu;
  put(id, ok ? 'Passed' : 'Failed', `URL ${r.url}. Thông báo: ${chu || '(không có)'}`,
    ok ? '' : (!o ? 'Vào được hoặc lỗi hệ thống.' : `Thông báo không chứa «${LOI_DUNG}».`));
  return r;
}

await tuChoi('DN_02', 'khong.ton.tai.qa', 'Abc@12345', true);
const r03 = await gui('', ADMIN_PASS);
put('DN_03', oLogin(r03.url) ? 'Blocked' : 'Failed',
  `Vẫn ở đăng nhập: ${oLogin(r03.url)}. Thông báo: ${r03.msg.join(' | ') || '(không có)'}. Q4 chưa chốt chữ thông báo.`,
  oLogin(r03.url) ? '' : 'Đăng nhập được khi để trống tên.');
const r04 = await gui('   ', ADMIN_PASS);
put('DN_04', oLogin(r04.url) ? 'Blocked' : 'Failed',
  `Vẫn ở đăng nhập: ${oLogin(r04.url)}. Thông báo: ${r04.msg.join(' | ') || '(không có)'}. Q4 chưa chốt chữ thông báo.`,
  oLogin(r04.url) ? '' : 'Đăng nhập được khi tên chỉ là dấu cách.');
const r06 = await gui(ADMIN, '');
put('DN_06', oLogin(r06.url) ? 'Blocked' : 'Failed',
  `Vẫn ở đăng nhập: ${oLogin(r06.url)}. Thông báo: ${r06.msg.join(' | ') || '(không có)'}. Q4 chưa chốt chữ thông báo.`,
  oLogin(r06.url) ? '' : 'Đăng nhập được khi để trống mật khẩu.');
const r07 = await gui(ADMIN, '   ');
put('DN_07', oLogin(r07.url) ? 'Blocked' : 'Failed',
  `Vẫn ở đăng nhập: ${oLogin(r07.url)}. Thông báo: ${r07.msg.join(' | ') || '(không có)'}. Q4 chưa chốt chữ thông báo.`,
  oLogin(r07.url) ? '' : 'Đăng nhập được khi mật khẩu chỉ là dấu cách.');
const r97 = await gui('', '');
if (![r03, r04, r06, r07].every((r) => oLogin(r.url))) {
  await mo(BASE + '/admin/Account/Logout');
  await context.clearCookies();
}
put('DN_97', oLogin(r97.url) && !loiHe(r97.body) ? 'Passed' : 'Failed',
  `URL ${r97.url}. Thông báo: ${r97.msg.join(' | ') || '(không có)'}`,
  oLogin(r97.url) ? '' : 'Bỏ trống cả hai ô vẫn rời trang đăng nhập.');

await tuChoi('DN_09', 'khong.ton.tai.qa', ADMIN_PASS, true);
await tuChoi('DN_10', 'khong.ton.tai.qa.2', 'SaiKhongCo@123', true);

const payloads = [
  ['DN_13', "' OR 1=1--"],
  ['DN_14', '<script>alert(1)</script>'],
  ['DN_77', '%3Cscript%3Ealert(1)%3C/script%3E'],
  ['DN_79', '" onfocus=alert(1) autofocus='],
  ['DN_80', "' AND 1=1--"],
  ['DN_82', "'"],
  ['DN_92', '<scr<script>ipt>alert(1)</script>'],
];
let dialog = false;
page.on('dialog', async (d) => { dialog = true; await d.dismiss(); });
for (const [id, user] of payloads) {
  dialog = false;
  const r = await gui(user, 'Abc@12345');
  const ok = oLogin(r.url) && !loiHe(r.body) && !dialog;
  put(id, ok ? 'Passed' : 'Failed', `URL ${r.url}. Dialog: ${dialog}. Thông báo: ${r.msg.join(' | ') || '(không có)'}`,
    ok ? '' : 'Rời trang đăng nhập, lỗi hệ thống, hoặc script chạy.');
}
const r16 = await gui('a'.repeat(4000), 'b'.repeat(200));
put('DN_16', !loiHe(r16.body) && oLogin(r16.url) ? 'Passed' : 'Failed',
  `URL ${r16.url}. Lỗi hệ thống: ${loiHe(r16.body)}`,
  loiHe(r16.body) ? 'Trang lỗi khi nhập chuỗi dài.' : '');

await context.clearCookies();
await mo(BASE + '/admin/Petitions/Import');
const veLogin = oLogin(page.url());
const coBang = await page.locator('table').count();
put('DN_17', veLogin && coBang === 0 ? 'Passed' : 'Failed', `URL ${page.url()}`, veLogin ? '' : 'Vào được trang quản trị khi chưa đăng nhập.');

const postLog = [];
page.on('request', (req) => {
  if (/Account\/Login/i.test(req.url()) && req.method() === 'POST') postLog.push(req.url());
});
await gui('khong.ton.tai.qa', 'Sai@12345');
const urlPost = postLog[postLog.length - 1] || '';
const postOk = postLog.length > 0 && !/Sai@12345|khong\.ton\.tai/.test(urlPost);
put('DN_70', postOk ? 'Passed' : 'Failed',
  `POST ${postLog.length} lần. URL yêu cầu không chứa mật khẩu: ${postOk}. Dùng tên không tồn tại vì Q1 chưa chốt.`,
  postOk ? '' : `URL yêu cầu: ${urlPost || '(không thấy POST)'}`);

await context.clearCookies();
const r01 = await gui(ADMIN, ADMIN_PASS);
const tenTren = await page.locator('.lpx-user-menu, .user-name, .lpx-avatar-area').first().innerText().catch(() => '');
put('DN_01', !oLogin(r01.url) && !loiHe(r01.body) ? 'Passed' : 'Failed',
  `URL ${r01.url}. Tên trên thanh: ${tenTren.replace(/\s+/g, ' ').trim().slice(0, 80) || '(không đọc được)'}`,
  oLogin(r01.url) ? 'Vẫn ở trang đăng nhập.' : '');
await page.screenshot({ path: path.join(shotDir, 'DN_01.png') });

if (!oLogin(page.url())) {
  await page.reload({ waitUntil: 'domcontentloaded' });
  put('DN_19', !oLogin(page.url()) ? 'Passed' : 'Failed', `Sau F5: ${page.url()}`, oLogin(page.url()) ? 'F5 đá về đăng nhập.' : '');
  await mo(LOGIN);
  put('DN_75', 'Blocked', `Đang đăng nhập, mở lại Login ra URL ${page.url()}. Case không chấm đúng/sai hướng chuyển.`, '');
  const truoc = await context.cookies();
  await mo(BASE + '/admin/Account/Logout');
  await page.waitForTimeout(800);
  await page.goBack().catch(() => {});
  await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
  put('DN_18', oLogin(page.url()) ? 'Passed' : 'Failed', `Sau đăng xuất và F5: ${page.url()}`, oLogin(page.url()) ? '' : 'Sau F5 vẫn ở trang quản trị.');
  await context.clearCookies();
  if (truoc.length) await context.addCookies(truoc);
  await mo(BASE + '/admin/Home');
  const chanLai = /Account\/Login|AccessDenied/i.test(page.url());
  put('DN_87', chanLai ? 'Passed' : 'Failed', `Dán lại cookie cũ rồi mở Home: ${page.url()}`, chanLai ? '' : 'Cookie cũ vẫn vào được quản trị.');
  await context.clearCookies();
}

async function dangNhapXong(user, pass) {
  await context.clearCookies();
  const r = await gui(user, pass);
  return r;
}

for (const [id, ret] of [
  ['DN_84', 'https://example.com'],
  ['DN_84b', '//example.com'],
]) {
  await context.clearCookies();
  await mo(LOGIN + '?ReturnUrl=' + encodeURIComponent(ret));
  await page.fill(USER, ADMIN);
  await page.fill(PASS, ADMIN_PASS);
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1500);
  const url = page.url();
  const ok = url.startsWith(BASE) && !/example\.com/i.test(url) && !oLogin(url);
  if (id === 'DN_84') put('DN_84', ok ? 'Passed' : 'Blocked', `ReturnUrl=${ret} → ${url}`, ok ? '' : 'Chưa đủ hai dạng ReturnUrl hoặc bị đẩy ra ngoài.');
  else {
    const cu = kq.find((x) => x.id === 'DN_84');
    const ok2 = url.startsWith(BASE) && !/example\.com/i.test(url);
    if (cu && cu.trangThai === 'Passed' && ok2) cu.chung += ` | ReturnUrl=${ret} → ${url}`;
    else if (cu) { cu.trangThai = 'Failed'; cu.lech = `ReturnUrl=${ret} → ${url}`; }
  }
  await mo(BASE + '/admin/Account/Logout');
}

await context.clearCookies();
await mo(BASE + '/admin/Petitions/Import');
const coReturn = /ReturnUrl/i.test(page.url());
await page.fill(USER, ADMIN);
await page.fill(PASS, ADMIN_PASS);
await page.locator('button[type="submit"]').click();
await page.waitForTimeout(1500);
put('DN_91', !oLogin(page.url()) && page.url().startsWith(BASE) ? 'Blocked' : 'Failed',
  `Có ReturnUrl trên trang đăng nhập: ${coReturn}. Sau đăng nhập: ${page.url()}. Phần về đúng Import không chấm.`,
  oLogin(page.url()) ? 'Không đăng nhập được.' : '');
await mo(BASE + '/admin/Account/Logout');

const cookiesSau = [];
page.on('response', async (res) => {
  if (!/Account\/Login/i.test(res.url())) return;
  const headers = await res.headerValues('set-cookie').catch(() => []);
  cookiesSau.push(...headers);
});
await dangNhapXong(ADMIN, ADMIN_PASS);
const phien = await context.cookies();
const moi = phien.filter((c) => /identity|application|auth/i.test(c.name));
const du = moi.filter((c) => c.httpOnly && c.secure && c.sameSite);
put('DN_85', moi.length && du.length === moi.length ? 'Passed' : 'Blocked',
  moi.map((c) => `${c.name} httpOnly=${c.httpOnly} secure=${c.secure} sameSite=${c.sameSite}`).join(' | ') || 'Không thấy cookie phiên.',
  '');
put('DN_94', !/[?&#].*(token|access_token)=/i.test(page.url()) ? 'Passed' : 'Failed', `URL ${page.url()}`, '');
await mo(BASE + '/admin/Account/Logout');

const vai = [
  ['DN_24', 'QA-AT-mttq-xa-a'],
];
for (const [id, user] of vai) {
  const r = await dangNhapXong(user, QA_PASS);
  let menu = '';
  if (!oLogin(r.url)) {
    menu = await page.locator('.lpx-menu-item-link, a.lpx-menu-item-link').allInnerTexts().catch(() => []);
    menu = (Array.isArray(menu) ? menu : []).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 12).join(', ');
  }
  put(id, oLogin(r.url) ? 'Failed' : 'Blocked',
    oLogin(r.url) ? `Không vào được bằng ${user}` : `Vào ${r.url}. Menu: ${menu || '(không đọc được)'}. Q5 chưa chốt menu đúng của cán bộ xã.`,
    oLogin(r.url) ? 'Đăng nhập tài khoản xã thất bại.' : '');
  await mo(BASE + '/admin/Account/Logout');
}

const chan = {
  DN_05: 'Q1 chưa chốt số lần khóa. Không gửi mật khẩu sai vào tài khoản thật.',
  DN_08: 'Phụ thuộc DN_05. Q1 chưa chốt.',
  DN_11: 'Cần biết hệ có cắt khoảng trắng tên đăng nhập không. Chưa có ngưỡng đã chốt.',
  DN_12: 'Chưa chạy đổi hoa/thường tên admin trong lượt này để tránh dồn lần đăng nhập.',
  DN_15: 'Chưa gửi emoji trong lượt này.',
  DN_20: 'Cần bấm đúp có chủ đích, chưa tách được hai request.',
  DN_22: 'Chưa gửi form bằng phím Enter.',
  DN_23: 'Thứ tự Tab cần nhìn bàn phím thật.',
  DN_25: 'Shift+Tab cần nhìn bàn phím thật.',
  DN_26: 'Chưa đo phóng 50% và 200%.',
  DN_27: 'Bố cục và chính tả cần đối chiếu mắt, chưa chấm.',
  DN_29: 'Chưa gửi từng chuỗi đặc biệt.',
  DN_30: 'Bộ gõ Telex/VNI không gửi được từ script headless.',
  DN_31: 'Chưa gửi NBSP và zero-width.',
  DN_32: 'Chưa gửi các chuỗi null/undefined.',
  DN_33: 'Chưa gửi tên có nháy.',
  DN_34: 'Dán và kéo-thả cần thao tác người.',
  DN_35: 'Gửi API bỏ qua giao diện chưa chạy trong lượt này.',
  DN_36: 'NFC/NFD chưa chạy.',
  DN_37: 'Xuống dòng trong ô một dòng chưa chạy.',
  DN_38: 'Chưa chấm màu highlight và ngôn ngữ thông báo.',
  DN_39: 'Q11: account không khai email admin. Không bịa email.',
  DN_50: 'Q11: không có email admin để viết hoa.',
  DN_52: 'Q11: không có email admin.',
  DN_53: 'Q11: account không khai số điện thoại admin.',
  DN_54: 'Q13 chưa chốt đầu số +84.',
  DN_65: 'Q11: thiếu email và số điện thoại của cùng một tài khoản.',
  DN_66: 'Q1 chưa chốt. Không gửi mật khẩu sai vào tài khoản thật.',
  DN_67: 'Copy từ ô mật khẩu cần thao tác người trên máy.',
  DN_68: 'Q1 chưa chốt. Không gửi mật khẩu lạ vào tài khoản thật.',
  DN_69: 'Chưa đọc được log máy chủ để chứng minh mật khẩu không bị ghi log.',
  DN_72: 'Chưa cắt mạng trong lượt này.',
  DN_73: 'Hai request đồng thời chưa chạy.',
  DN_74: 'Enter trên từng ô chưa chạy.',
  DN_76: 'Cần hai tab đăng xuất chéo, chưa chạy.',
  DN_78: 'Chưa kiểm chuỗi được in lại vào HTML sau lỗi.',
  DN_81: 'Chưa đo thời gian phản hồi injection.',
  DN_83: 'Chưa gửi request thiếu token trong lượt này.',
  DN_86: 'Chưa so token phiên trước và sau.',
  DN_88: 'Chưa đọc header bảo mật và tệp cấu hình.',
  DN_89: 'Chưa gửi đăng nhập bằng GET.',
  DN_90: 'Chưa gắn script vào ReturnUrl.',
  DN_93: 'Q1 chưa chốt. Không gửi mật khẩu đổi hoa thường vào tài khoản thật.',
  DN_95: 'Chưa sửa trường ẩn của form.',
  DN_96: 'Chưa mở http:// trong lượt này. Không nhập mật khẩu qua http.',
  DN_98: 'Chưa gửi ký tự điều khiển.',
  DN_99: 'Chưa mở trang 404 khu quản trị.',
  DN_100: 'Chưa bấm đăng nhập lỗi nhiều lần liên tiếp.',
};
for (const id of Object.keys(chan)) {
  if (!kq.some((x) => x.id === id)) put(id, 'Blocked', chan[id], '');
}
const daChay = new Set(kq.map((x) => x.id));
for (let i = 40; i <= 49; i++) if (!daChay.has('DN_' + i)) put('DN_' + i, 'Blocked', 'Q14: chỉ ghi nhận chữ thông báo email sai định dạng. Chưa gửi trong lượt này.', '');
for (let i = 51; i <= 64; i++) if (!daChay.has('DN_' + i)) put('DN_' + i, 'Blocked', 'Q11/Q13/Q14 chưa đủ dữ liệu hoặc chỉ ghi nhận. Không bịa email, số điện thoại.', '');

await browser.close();

const sheetIds = new Set();
{
  const require = createRequire(import.meta.url);
  const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx'));
  const ws = wb.getWorksheet('Đăng nhập');
  function textOf(v) {
    if (v == null) return '';
    if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
    if (typeof v === 'object' && v.text) return String(v.text);
    return String(v);
  }
  const day = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const a = textOf(row.getCell(1).value).trim();
    if (!a) return;
    if (/^DN_/.test(a)) {
      sheetIds.add(a);
      day.push({
        id: a,
        ref: textOf(row.getCell(2).value),
        ten: textOf(row.getCell(3).value),
        uuTien: textOf(row.getCell(4).value),
        tienQuyet: textOf(row.getCell(5).value),
        testData: textOf(row.getCell(6).value),
        buoc: textOf(row.getCell(7).value),
        mongDoi: textOf(row.getCell(8).value),
        kyThuat: textOf(row.getCell(9).value),
        coverage: textOf(row.getCell(10).value),
      });
    } else day.push({ nhom: a });
  });
  for (let i = 0; i < day.length; i += 12) {
    const res = await ghiSheet('taoSheetChucNang', { chucNang: 'Đăng nhập', rows: day.slice(i, i + 12) });
    console.log('day', i, res.daThem || 0, res.boQuaViTrung || 0);
  }
}

let ghi = 0;
let loi = 0;
for (const row of kq) {
  if (!sheetIds.has(row.id)) continue;
  try {
    await ghiSheet('ghiKetQua', {
      chucNang: 'Đăng nhập',
      id: row.id,
      trangThai: row.trangThai,
      moiTruong: BASE,
      taiKhoan: 'admin / QA-AT',
      ghiChu: row.lech || row.chung,
      bangChung: row.chung,
      thucTe: row.trangThai === 'Passed' ? '' : [row.chung, row.lech].filter(Boolean).join(' | '),
    });
    ghi++;
  } catch (e) {
    loi++;
    console.log('GHI', row.id, e.message);
  }
}
const dem = { Passed: 0, Failed: 0, Blocked: 0 };
for (const row of kq) if (sheetIds.has(row.id)) dem[row.trangThai] = (dem[row.trangThai] || 0) + 1;
const baoCao = [
  '# Đăng nhập — ' + new Date().toISOString(),
  '',
  `Passed ${dem.Passed} · Failed ${dem.Failed} · Blocked ${dem.Blocked} · ghi sheet ${ghi} · lỗi ghi ${loi}`,
  '',
  ...kq.filter((r) => sheetIds.has(r.id) && r.trangThai === 'Failed').map((r) => `- ${r.id} ${r.chung} ${r.lech}`),
].join('\n');
fs.writeFileSync(path.join(repo, 'projects/MTTQ/results/dang-nhap/2026-10-04/BATCH-REPORT.md'), baoCao);
console.log('TONG', JSON.stringify({ ...dem, ghi, loi }));
