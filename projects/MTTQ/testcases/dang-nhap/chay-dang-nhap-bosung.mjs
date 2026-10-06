/**
 * Chạy bổ sung 21 case Đăng nhập chưa chạy (lượt 2026-10-06). Không in mật khẩu.
 * Mọi chuỗi lạ gửi kèm tên không tồn tại hoặc đúng mật khẩu admin — không gửi mật khẩu sai vào
 * tài khoản thật (Q1 chưa chốt ngưỡng khóa).
 *   node chay-dang-nhap-bosung.mjs [--day-sheet]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadEnv, ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/qctec/Downloads/QC/node_modules/playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const OUT = path.join(repo, 'projects/MTTQ/results/dang-nhap/2026-10-06-bosung');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const BASE = 'https://ubmattran-caobang.ddns.net';
const LOGIN = BASE + '/admin/Account/Login';
const U = '#LoginInput_UserNameOrEmailAddress';
const P = '#password-input';
const md = fs.readFileSync(path.join(repo, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const AP = (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
if (!AP) throw new Error('BLOCKED: không đọc được mật khẩu admin từ account.md');
const SAI = 'Abc@12345';
const LEAK = /stack trace|SqlException|System\.\w+Exception|Server Error|Invalid column|[A-Z]:\\|\/var\/|\/app\//i;

function selfTest() {
  if (!LEAK.test('System.InvalidOperationException')) throw new Error('self-test LEAK');
  if (LEAK.test('Tên đăng nhập hoặc mật khẩu không đúng')) throw new Error('self-test LEAK âm');
  if ('Nguyễn'.normalize('NFD') === 'Nguyễn'.normalize('NFC')) throw new Error('self-test NFD');
}
selfTest();

const home = await fetch(LOGIN);
if (home.status !== 200) throw new Error('Cổng môi trường: HTTP ' + home.status);

const kq = [];
const put = (id, trangThai, bangChung) => { kq.push({ id, trangThai, bangChung: bangChung.replaceAll(AP, '***') }); console.log(id, trangThai, bangChung.replaceAll(AP, '***').slice(0, 170)); };

const browser = await chromium.launch({ headless: true });
let context = await browser.newContext({ ignoreHTTPSErrors: true, locale: 'vi-VN' });
let page = await context.newPage();
page.setDefaultTimeout(30000);
const s500 = [];
const nghe = (pg) => pg.on('response', (r) => { if (r.status() >= 500) s500.push(r.status() + ' ' + r.url().replace(BASE, '')); });
nghe(page);

const oLogin = (u) => /\/Account\/Login/i.test(u);
async function mo(url = LOGIN) { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); }
async function bao() {
  return page.evaluate(() => [...document.querySelectorAll('.alert, .text-danger, .validation-summary-errors, .field-validation-error, [role="alert"]')]
    .map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t, i, a) => t && a.indexOf(t) === i).join(' | '));
}
async function xuat() { await mo(BASE + '/admin/Account/Logout').catch(() => {}); await context.clearCookies(); }
async function gui(user, pass, cach = 'nut') {
  await context.clearCookies();
  await mo();
  await page.fill(U, user);
  await page.fill(P, pass);
  s500.length = 0;
  if (cach === 'enter') await page.locator(P).press('Enter');
  else await page.locator('button[type="submit"]').click();
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForTimeout(1200);
  const body = await page.locator('body').innerText().catch(() => '');
  return { url: page.url(), vao: !oLogin(page.url()), msg: await bao(), leak: LEAK.test(body), trang: body.trim().length < 20, loi5: [...s500], body };
}
const tom = (r) => `vào=${r.vao} url=${r.url.replace(BASE, '')} thôngBáo=«${r.msg || '(không có)'}» lộKỹThuật=${r.leak} 5xx=${r.loi5.length}`;
const khongVao = (r) => !r.vao && !r.leak && !r.trang && r.loi5.length === 0;

async function nhieu(id, users, pass, them = () => true) {
  const ghi = [];
  let ok = true;
  for (const u of users) {
    const r = await gui(u, pass);
    if (r.vao) await xuat();
    ok = ok && khongVao(r) && !!r.msg && them(r);
    ghi.push(`${JSON.stringify(u)}: ${tom(r)}`);
  }
  put(id, ok ? 'Passed' : 'Failed', ghi.join(' ; '));
}

async function ghiNhan(id, user) {
  const r = await gui(user, AP);
  if (r.vao) await xuat();
  put(id, !r.leak && r.loi5.length === 0 ? 'Passed' : 'Failed', `[ghi nhận, spec không chấm] tên=${JSON.stringify(user)}: ${tom(r)}`);
}

await ghiNhan('DN_11', ' admin ');
await ghiNhan('DN_12', 'ADMIN');

await nhieu('DN_15', ['nguyenvan😀'], SAI);

{
  await context.clearCookies();
  await mo();
  await page.fill(U, 'admin');
  await page.fill(P, AP);
  const posts = [];
  const nghePost = (r) => { if (/Account\/Login/i.test(r.url()) && r.request().method() === 'POST') posts.push(r.status()); };
  page.on('response', nghePost);
  const btn = page.locator('button[type="submit"]');
  await btn.click({ noWaitAfter: true });
  const khoa = await btn.evaluate((b) => b.disabled || b.getAttribute('aria-busy') === 'true' || !!b.querySelector('.spinner-border, .fa-spin')).catch(() => 'đã rời trang');
  await btn.click({ noWaitAfter: true, timeout: 1500 }).catch(() => {});
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForTimeout(2500);
  page.off('response', nghePost);
  const vao = !oLogin(page.url());
  await mo(BASE + '/admin/Petitions');
  const vaoTiep = !oLogin(page.url()) && !/AccessDenied/i.test(page.url());
  const ok = vao && vaoTiep && !posts.some((s) => s >= 500);
  put('DN_20', ok ? 'Passed' : 'Failed', `POST đăng nhập ${posts.length} lần, mã [${posts.join(',')}] · vào quản trị=${vao} · mở thêm /admin/Petitions vẫn trong phiên=${vaoTiep} · [ghi nhận] nút bị khóa/spinner sau lần bấm đầu=${khoa}`);
  await xuat();
}

{
  const r = await gui('admin', AP, 'enter');
  put('DN_22', r.vao && !r.leak ? 'Passed' : 'Failed', `Enter ở ô mật khẩu: ${tom(r)}`);
  if (r.vao) await xuat();
}

const moTa = () => page.evaluate(() => {
  const e = document.activeElement;
  if (!e || e === document.body) return 'body';
  return (e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.type ? '[' + e.type + ']' : '')) + (e.closest('form') ? '' : '(ngoài form)') + (e.offsetParent === null && e.tagName !== 'BODY' ? '(ẩn)' : '');
});
{
  await context.clearCookies();
  await mo();
  await page.locator(U).click();
  const seq = [await moTa()];
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); seq.push(await moTa()); }
  const iSubmit = seq.findIndex((s) => /button\[submit\]/.test(s));
  const khac = seq.slice(1, iSubmit < 0 ? seq.length : iSubmit).filter((s) => s !== '#password-input');
  const ok = seq[0] === '#LoginInput_UserNameOrEmailAddress' && seq[1] === '#password-input' && iSubmit === 2;
  const PL = ' · Đề xuất phân loại: Testcase Issue — form hiện có nút hiện mật khẩu, ô Ghi nhớ, link Quên mật khẩu mà case chưa tính (cùng gốc DN_21); thứ tự control chính vẫn đúng. Chờ QA xác nhận';
  put('DN_23', ok ? 'Passed' : 'Failed', `thứ tự Tab: ${seq.join(' → ')}${khac.length ? ` · dừng thêm ở: ${khac.join(', ')}${PL}` : ''}`);

  await mo();
  await page.locator(P).click();
  const b = [await moTa()];
  for (let i = 0; i < 4 && !/button\[submit\]/.test(b[b.length - 1]); i++) { await page.keyboard.press('Tab'); b.push(await moTa()); }
  const toiNut = /button\[submit\]/.test(b[b.length - 1]);
  const lui = [];
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Shift+Tab'); lui.push(await moTa()); }
  const ok2 = b.length === 2 && toiNut && lui[0] === '#password-input' && lui[1] === '#LoginInput_UserNameOrEmailAddress' && !/\(ẩn\)/.test(lui[2]) && !/^#(password-input|LoginInput)/.test(lui[2]);
  put('DN_25', ok2 ? 'Passed' : 'Failed', `từ ô mật khẩu Tab: ${b.join(' → ')} · Shift+Tab ×3: ${lui.join(' → ')}${ok2 ? '' : PL}`);
}

await nhieu('DN_29', ['ad#min$%^', 'ad*min~/\\', 'ad,min|;:(){}[]', 'ad=min?!_-', 'ad--', 'ad/*min', '{{7*7}}', '${7*7}', 'ad%00min'], AP, (r) => !/\b49\b/.test(r.body));

{
  const v1 = await gui('\u00A0admin\u00A0', AP); if (v1.vao) await xuat();
  const v2 = await gui('adm\u200Bin', AP); if (v2.vao) await xuat();
  const v3 = await gui('\u3000\u3000\u3000', AP); if (v3.vao) await xuat();
  const ok = !v1.leak && !v2.leak && v1.loi5.length + v2.loi5.length === 0 && khongVao(v3);
  put('DN_31', ok ? 'Passed' : 'Failed', `NBSP+admin+NBSP [ghi nhận]: ${tom(v1)} ; adm‹ZWSP›in [ghi nhận]: ${tom(v2)} ; 3×U+3000: ${tom(v3)}`);
}

await nhieu('DN_32', ['null', 'undefined', 'NaN', '0'], AP);
await nhieu('DN_33', ["O'Brien", 'Anh-Tuấn'], AP);

{
  const a = await gui('Nguyễn'.normalize('NFC'), AP); if (a.vao) await xuat();
  const b = await gui('Nguyễn'.normalize('NFD'), AP); if (b.vao) await xuat();
  const ok = khongVao(a) && khongVao(b) && a.msg === b.msg && !!a.msg;
  put('DN_36', ok ? 'Passed' : 'Failed', `NFC: ${tom(a)} ; NFD: ${tom(b)} ; cùngThôngBáo=${a.msg === b.msg}`);
}

{
  const ghi = [];
  let ok = true;
  for (const v of ['adm\tin', 'admin\nx']) {
    await context.clearCookies();
    await mo();
    await page.locator(U).fill(v).catch(async () => { await page.locator(U).click(); await page.keyboard.insertText(v); });
    const trongO = await page.locator(U).inputValue();
    const cao = await page.locator(U).evaluate((e) => e.getBoundingClientRect().height);
    await page.fill(P, AP);
    s500.length = 0;
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1500);
    const body = await page.locator('body').innerText();
    const r = { url: page.url(), vao: !oLogin(page.url()), msg: await bao(), leak: LEAK.test(body), trang: body.trim().length < 20, loi5: [...s500] };
    if (r.vao) await xuat();
    ok = ok && !r.leak && !r.trang && r.loi5.length === 0;
    ghi.push(`${JSON.stringify(v)} → ô còn ${JSON.stringify(trongO)} cao=${Math.round(cao)}px; ${tom(r)}`);
  }
  put('DN_37', ok ? 'Passed' : 'Failed', `[ghi nhận phần giá trị] ${ghi.join(' ; ')}`);
}

{
  await context.close();
  context = await browser.newContext({ ignoreHTTPSErrors: true, locale: 'vi-VN' });
  page = await context.newPage();
  page.setDefaultTimeout(30000);
  nghe(page);
  await mo();
  await page.fill(U, 'admin');
  await page.fill(P, AP);
  await context.setOffline(true);
  await page.locator('button[type="submit"]').click({ noWaitAfter: true }).catch(() => {});
  await page.waitForTimeout(2500);
  const urlOff = page.url();
  const ai = urlOff.startsWith('chrome-error') ? 'trình duyệt (trang lỗi mạng)' : (await bao().catch(() => '')) ? 'ứng dụng (thông báo trên form)' : 'không thấy báo lỗi';
  await page.screenshot({ path: path.join(EV, 'DN_72_offline.png') }).catch(() => {});
  await context.setOffline(false);
  if (!oLogin(page.url())) await page.goBack().catch(() => {});
  await page.waitForTimeout(1000);
  const urlBack = page.url();
  const conTen = oLogin(urlBack) ? ((await page.locator(U).inputValue().catch(() => '')) ? 'còn' : 'mất') : `mất (Back về ${urlBack.slice(0, 30)}, form không còn)`;
  if (!oLogin(page.url())) await mo();
  if (!(await page.locator(U).inputValue().catch(() => ''))) await page.fill(U, 'admin');
  if (!(await page.locator(P).inputValue().catch(() => ''))) await page.fill(P, AP);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !oLogin(u.href), { timeout: 15000 }).catch(() => {});
  const vao = !oLogin(page.url());
  const tb = vao ? '' : ` thôngBáo=«${await bao().catch(() => '')}»`;
  put('DN_72', vao ? 'Passed' : 'Failed', `[ghi nhận] khi offline ai báo lỗi: ${ai} (url=${urlOff.slice(0, 40)}, ảnh evidence/DN_72_offline.png) · [ghi nhận] ô tên sau khi online lại và Back: ${conTen} · bấm lại Đăng nhập → vào quản trị=${vao} url=${page.url().replace(BASE, '')}${tb}`);
  if (vao) await xuat();
}

{
  await context.clearCookies();
  await mo();
  await page.fill(U, 'admin');
  await page.fill(P, AP);
  const r = await page.evaluate(async (uSel) => {
    const f = document.querySelector(uSel).form;
    const one = () => fetch(f.action || location.href, { method: 'POST', body: new FormData(f), credentials: 'include', redirect: 'manual' })
      .then(async (x) => ({ s: x.status, t: x.type, leak: /stack trace|Exception/i.test(await x.text().catch(() => '')) })).catch((e) => ({ s: 'loi', t: String(e) }));
    return Promise.all([one(), one()]);
  }, U);
  await context.clearCookies();
  const lai = await gui('admin', AP);
  if (lai.vao) await xuat();
  const ma = r.map((x) => (x.t === 'opaqueredirect' ? '302' : x.s));
  const caHai400 = ma.every((x) => String(x) === '400');
  const ok = !caHai400 && !ma.some((x) => Number(x) >= 500) && !r.some((x) => x.leak) && lai.vao;
  put('DN_73', caHai400 ? 'Blocked' : ok ? 'Passed' : 'Failed', `hai POST song song cùng token: mã [${ma.join(', ')}] lộKỹThuật=${r.some((x) => x.leak)} · đăng nhập lại sau đó vào được=${lai.vao}`);
}

{
  await context.clearCookies();
  await mo();
  await page.fill(U, 'admin');
  await page.fill(P, AP);
  await page.locator(U).click();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  const a = !oLogin(page.url());
  if (a) await xuat();
  await mo();
  await page.fill(U, 'admin');
  await page.fill(P, AP);
  await page.locator(P).focus();
  const duong = [];
  for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); const d = await moTa(); duong.push(d); if (/button\[submit\]/.test(d)) break; }
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  const b = !oLogin(page.url());
  if (b) await xuat();
  put('DN_74', a && b ? 'Passed' : 'Failed', `Enter ở ô tên → vào quản trị=${a} · Tab tới nút (${duong.join(' → ')}) rồi Enter → vào quản trị=${b}`);
}

{
  await context.clearCookies();
  const r = await gui('admin', AP);
  const A = page;
  const B = await context.newPage();
  await A.goto(BASE + '/admin/Home', { waitUntil: 'domcontentloaded' });
  await B.goto(BASE + '/admin/Home', { waitUntil: 'domcontentloaded' });
  await B.goto(BASE + '/admin/Account/Logout', { waitUntil: 'domcontentloaded' });
  await B.waitForTimeout(1000);
  const menu = A.locator('a[href="/admin/Petitions"], a[href*="/admin/Petitions"]').first();
  const coMenu = await menu.count();
  if (coMenu) await menu.click().catch(() => {}); else await A.goto(BASE + '/admin/Petitions');
  await A.waitForLoadState('domcontentloaded').catch(() => {});
  await A.waitForTimeout(1500);
  const sauBam = A.url();
  const body = await A.locator('body').innerText();
  const coDuLieu = !oLogin(sauBam) && /KN-\d{8}/.test(body);
  await A.reload({ waitUntil: 'domcontentloaded' });
  const sauF5 = A.url();
  await B.close();
  const ok = r.vao && !coDuLieu && !LEAK.test(body) && oLogin(sauF5);
  put('DN_76', ok ? 'Passed' : 'Failed', `tab B đăng xuất · tab A bấm menu Hồ sơ → url=${sauBam.replace(BASE, '')} hiệnDữLiệuHồSơ=${coDuLieu} lộKỹThuật=${LEAK.test(body)} · tab A F5 → url=${sauF5.replace(BASE, '')}`);
  await context.clearCookies();
}

{
  const ghi = [];
  let ok = true;
  for (const v of [`" onmouseover="document.title='XSS'`, `' autofocus onfocus='document.title="XSS"`]) {
    await gui(v, SAI);
    const attr = await page.locator(U).evaluate((e) => ({ v: e.value, on: [...e.attributes].map((a) => a.name).filter((n) => /^on/.test(n)) })).catch(() => ({ v: '?', on: [] }));
    await page.locator(U).hover().catch(() => {});
    await page.locator(U).focus().catch(() => {});
    await page.waitForTimeout(300);
    const title = await page.title();
    ok = ok && attr.on.length === 0 && title !== 'XSS';
    ghi.push(`${JSON.stringify(v)} → ô còn giá trị=${attr.v ? 'có' : 'trống'} thuộcTínhOn=[${attr.on.join(',')}] tiêuĐề=«${title}»`);
  }
  put('DN_78', ok ? 'Passed' : 'Failed', ghi.join(' ; '));
}

{
  await context.clearCookies();
  await mo();
  const truoc = await context.cookies();
  const r = await gui('admin', AP).catch(() => null);
  await context.clearCookies();
  await mo();
  const truoc2 = await context.cookies();
  await page.fill(U, 'admin');
  await page.fill(P, AP);
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(2000);
  const sau = await context.cookies();
  const auth = sau.filter((c) => /Identity\.Application|\.AspNetCore\.Cookies|idsrv|auth/i.test(c.name));
  const giaTriTruoc = new Set(truoc2.map((c) => c.value));
  const khac = auth.length > 0 && auth.every((c) => !giaTriTruoc.has(c.value));
  const truocCoPhien = truoc2.some((c) => /Identity\.Application|\.AspNetCore\.Cookies|idsrv|auth/i.test(c.name));
  put('DN_86', khac && !oLogin(page.url()) ? 'Passed' : 'Failed', `trước đăng nhập: ${truoc2.map((c) => c.name).join(', ') || '(không cookie)'} (có cookie phiên=${truocCoPhien}) · sau: cookie xác thực ${auth.map((c) => c.name).join(', ') || '(không thấy)'} · giá trị khác mọi giá trị trước=${khac}`);
  void truoc; void r;
  await xuat();
}

await nhieu('DN_98', ['true', '-1', 'ad\u0001min', 'ad\u001Fmin'], AP);

{
  await context.clearCookies();
  const res = await page.goto(BASE + '/admin/Account/Login/khong-ton-tai-qa', { waitUntil: 'domcontentloaded' });
  const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  const leak = LEAK.test(body) || /\.cs\b|line \d+|dbo\.|AbpUsers/i.test(body);
  const vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(body);
  const veLai = await page.locator('a[href="/"], a[href*="/admin"], a[href*="Login"]').count();
  await page.screenshot({ path: path.join(EV, 'DN_99_404.png') }).catch(() => {});
  put('DN_99', !leak ? 'Passed' : 'Failed', `http=${res.status()} lộKỹThuật=${leak} · [ghi nhận] tiếng Việt có dấu=${vi} linkQuayVề=${veLai} · ảnh evidence/DN_99_404.png · đầu trang «${body.slice(0, 80)}»`);
}

await browser.close();

const loiVeSinh = [];
for (let i = 1; i < kq.length; i++) if (kq[i].bangChung === kq[i - 1].bangChung) loiVeSinh.push(kq[i].id + ' trùng bằng chứng với ' + kq[i - 1].id);
for (const r of kq) if (!r.bangChung || /Đang tải|Loading/.test(r.bangChung) || r.bangChung.includes(AP)) loiVeSinh.push(r.id + ' bằng chứng rỗng/mẫu/lộ mật khẩu');
const dem = kq.reduce((a, r) => ((a[r.trangThai] = (a[r.trangThai] || 0) + 1), a), {});
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ dem, kq }, null, 2));
const md2 = [
  '# Báo cáo kiểm thử — MTTQ Đăng nhập (bổ sung 21 case chưa chạy)',
  '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${LOGIN} (HTTP ${home.status})`,
  '- Phiên bản hệ thống: trang không hiện số phiên bản',
  `- Thời điểm: ${new Date().toISOString()}`,
  '- Tài khoản: admin (alias quản trị UAT) và tên không tồn tại. Mật khẩu đọc từ account.md, không ghi ra file',
  '- Trình duyệt: Chromium headless. Lane: ui. Không gửi mật khẩu sai vào tài khoản thật (Q1 chưa chốt)',
  '',
  '## Cổng',
  `- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: ${loiVeSinh.length ? 'KHÔNG SẠCH — ' + loiVeSinh.join('; ') : 'SẠCH'}`,
  '- Không tạo dữ liệu, không có QA-AUTOTEST cần dọn. Mỗi lần đăng nhập đúng đều đăng xuất.',
  '',
  '## Số liệu',
  `- ${kq.length} case · Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0} · Blocked ${dem.Blocked || 0}`,
  '- Case có phần «[ghi nhận]»: spec không chấm phần đó, chỉ chấm phần cứng (không lỗi 500, không lộ kỹ thuật).',
  '',
  '## Chi tiết',
  ...kq.map((r) => `- ${r.id} **${r.trangThai}**: ${r.bangChung}`),
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md2);
console.log(JSON.stringify(dem), loiVeSinh.length ? 'VE SINH: ' + loiVeSinh.join('; ') : 've sinh sach');

if (process.argv.includes('--day-sheet')) {
  if (loiVeSinh.length) throw new Error('Không đẩy sheet khi vệ sinh dữ liệu không sạch');
  loadEnv();
  const goi = async (a, b) => { for (let i = 1; ; i++) { try { return await ghiSheet(a, b); } catch (e) { if (i >= 5 || !/HTTP 404|HTTP 5\d\d|fetch failed|Không tìm thấy hàm/.test(e.message)) throw e; await new Promise((r) => setTimeout(r, 15000 * i)); } } };
  const xem = await goi('xemSheet', { chucNang: 'Đăng nhập' });
  if (!xem.ok || xem.meta.statusCol !== 11) throw new Error('Cấu trúc tab khác dự kiến');
  for (const r of kq) await goi('ghiKetQua', { chucNang: 'Đăng nhập', id: r.id, trangThai: r.trangThai, moiTruong: BASE, taiKhoan: 'admin', bangChung: r.bangChung });
  console.log('sheet', JSON.stringify((await goi('xemSheet', { chucNang: 'Đăng nhập' })).dem));
}
