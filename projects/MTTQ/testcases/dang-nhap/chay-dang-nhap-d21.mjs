/**
 * Đăng nhập — chạy lại theo D-27 (2026-10-07): DN_21/23/25 có nút con mắt, Q11 tài khoản trang,
 * Q13 SĐT đúng 10 số bắt đầu 0, Q14 sai định dạng phải báo «không đúng định dạng», Q16 không bắt token,
 * DN_95 so với đăng nhập thường của cùng tài khoản, DN_75 thu bằng chứng để log bug.
 * Không gửi mật khẩu sai vào tài khoản thật (trang có lockoutEnabled). Không in mật khẩu, email, SĐT.
 *   node chay-dang-nhap-d21.mjs [--day-sheet]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const { chromium } = require(path.join(repo, 'node_modules/playwright'));
const { Client } = require('../../automation/lib/client.js');
const OUT = path.join(repo, 'projects/MTTQ/results/dang-nhap/2026-10-07-d21');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const BASE = 'https://ubmattran-caobang.ddns.net';
const LOGIN = BASE + '/admin/Account/Login';
const U = '#LoginInput_UserNameOrEmailAddress';
const P = '#password-input';
const EYE = '#cv-login-password-toggle';
const REM = '#LoginInput_RememberMe';
const md = fs.readFileSync(path.join(repo, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const AP = (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QAP = (md.match(/Mật khẩu chung cho toàn bộ \d+ tài khoản `QA-AT-\*`:\s*`([^`]+)`/) || [])[1];
const T = md.match(/\|\s*`trang`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|/);
if (!AP || !QAP || !T) throw new Error('BLOCKED: account.md thiếu admin / QA-AT / trang');
const [, TP, TE, TS] = T;
const GEN = 'Tên đăng nhập hoặc mật khẩu không đúng!';
const FMT = /định dạng|không hợp lệ/i;
const LEAK = /stack trace|SqlException|System\.\w+Exception|Server Error|Invalid column|\bat [A-Za-z0-9_.]+\(|[A-Z]:\\|\/var\/www|\/app\/src/;
const che = (s) => String(s).replaceAll(AP, '***').replaceAll(QAP, '***').replaceAll(TP, '***')
  .replaceAll(TE.toUpperCase(), '<EMAIL_trang viết hoa>').replaceAll(TE, '<EMAIL_trang>').replaceAll(TS.replace(/^0/, '+84'), '<SDT_trang +84>').replaceAll(TS, '<SDT_trang>');

function selfTest() {
  if (!FMT.test('Số điện thoại không đúng định dạng') || FMT.test(GEN)) throw new Error('self-test FMT');
  if (!LEAK.test('System.InvalidOperationException') || LEAK.test(GEN)) throw new Error('self-test LEAK');
  if (che(`x ${TE} ${TS} ${TP}`).match(/@|\d{10}/) && !TE.includes('<')) throw new Error('self-test che');
}
selfTest();
const cong = await fetch(LOGIN);
if (cong.status !== 200) throw new Error('Cổng môi trường: HTTP ' + cong.status);
let commit = '?'; try { commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim(); } catch { /* bỏ qua */ }

// Tiền điều kiện: giá trị sai/không tồn tại không được trùng tài khoản nào
const admin = new Client('admin');
if (!(await admin.login('admin', AP)).ok) throw new Error('Cổng môi trường: admin không đăng nhập được');
async function coTaiKhoan(v) {
  const r = await admin.json('GET', '/api/identity/users?Filter=' + encodeURIComponent(v) + '&MaxResultCount=20');
  const t = v.trim().toLowerCase();
  return (r.data?.items || []).some((u) => [u.userName, u.email, u.phoneNumber].some((x) => String(x || '').toLowerCase() === t));
}

const kq = [];
const put = (id, trangThai, bangChung) => {
  const b = che(bangChung);
  kq.push({ id, trangThai, bangChung: b });
  console.log(id, trangThai, b.slice(0, 200));
};

const browser = await chromium.launch({ headless: true });
let context; let page; let s500 = [];
async function moCtx() {
  if (context) await context.close();
  context = await browser.newContext({ ignoreHTTPSErrors: true, locale: 'vi-VN', viewport: { width: 1280, height: 900 } });
  page = await context.newPage();
  page.setDefaultTimeout(30000);
  s500 = [];
  page.on('response', (r) => { if (r.status() >= 500) s500.push(r.status() + ' ' + r.url().replace(BASE, '')); });
}
const oLogin = (u) => /\/Account\/Login/i.test(u);
async function mo(url = LOGIN) { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); }
async function bao() {
  return page.evaluate(() => [...document.querySelectorAll('.alert, .text-danger, .validation-summary-errors, .field-validation-error, [role="alert"]')]
    .filter((e) => e.offsetParent).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t, i, a) => t && a.indexOf(t) === i).join(' | '));
}
async function shot(name) {
  const f = path.join(EV, `${name}.png`);
  await page.screenshot({ path: f, fullPage: true, mask: [page.locator(U), page.locator(P)] }).catch(() => {});
  return `evidence/${name}.png`;
}
async function nguoiDung() {
  return page.evaluate(async () => {
    const r = await fetch('/api/abp/application-configuration', { credentials: 'include' });
    const j = await r.json();
    return { userName: j.currentUser?.userName, roles: (j.currentUser?.roles || []).slice().sort() };
  }).catch(() => ({}));
}
async function menu() {
  return page.evaluate(() => [...document.querySelectorAll('nav a, .sidebar a, aside a, .menu a')]
    .map((a) => a.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
}
async function xuat() { await mo(BASE + '/admin/Account/Logout').catch(() => {}); await context.clearCookies(); }
async function thu(id, user, pass, { giuPhien = false } = {}) {
  await moCtx();
  await mo();
  await page.fill(U, user); await page.fill(P, pass);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !oLogin(u.href), { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(600);
  const vao = !oLogin(page.url());
  const msg = vao ? '' : await bao();
  const html = await page.content();
  const r = { vao, url: page.url().replace(BASE, ''), msg, leak: LEAK.test(html), n5xx: s500.length };
  if (vao) { r.nd = await nguoiDung(); r.menu = await menu(); }
  r.anh = await shot(id);
  if (vao && !giuPhien) await xuat();
  return r;
}
const tom = (r) => `vào=${r.vao} url=${r.url} thôngBáo=«${r.msg || '(không có)'}» lộKỹThuật=${r.leak} 5xx=${r.n5xx}${r.nd ? ` tàiKhoản=${r.nd.userName}` : ''} · ảnh ${r.anh}`;
async function focusDesc() {
  return page.evaluate(() => {
    const e = document.activeElement;
    if (!e || e === document.body) return 'body';
    const f = document.querySelector('#LoginInput_UserNameOrEmailAddress').form;
    const trong = f.contains(e) ? '' : '(ngoài form)';
    const nhan = e.id ? '#' + e.id : `${e.tagName.toLowerCase()}${e.type ? '[' + e.type + ']' : ''}«${(e.innerText || e.value || e.getAttribute('aria-label') || '').trim().slice(0, 30)}»`;
    return nhan + trong + (e.offsetParent ? '' : '(ẩn)');
  });
}

// DN_21 — che ký tự + nút con mắt hiện/ẩn
{
  await moCtx(); await mo();
  await page.fill(P, 'Abc@12345');
  const t0 = await page.locator(P).getAttribute('type');
  const coMat = await page.locator(EYE).isVisible().catch(() => false);
  await page.locator(EYE).click(); const t1 = await page.locator(P).getAttribute('type');
  await page.screenshot({ path: path.join(EV, 'DN_21_hien.png') });
  await page.locator(EYE).click(); const t2 = await page.locator(P).getAttribute('type');
  const anh = await shot('DN_21_che');
  const ok = t0 === 'password' && coMat && t1 === 'text' && t2 === 'password';
  put('DN_21', ok ? 'Passed' : 'Failed', `type ban đầu=${t0} · có nút con mắt=${coMat} · bấm lần 1 → type=${t1} · bấm lần 2 → type=${t2} · ảnh evidence/DN_21_hien.png (mật khẩu thử, không phải mật khẩu thật), ${anh}`);
}

// DN_23 — Tab theo thứ tự hiển thị
const MONG23 = ['#LoginInput_UserNameOrEmailAddress', '#password-input', '#cv-login-password-toggle', '#LoginInput_RememberMe', 'QUEN', 'SUBMIT'];
const khop = (d, m) => (m === 'QUEN' ? /^a.*quên mật khẩu/i.test(d) : m === 'SUBMIT' ? /^button\[submit\]/.test(d) : d.startsWith(m)) && !/\(ẩn\)/.test(d);
{
  await moCtx(); await mo();
  await page.locator(U).click();
  const seq = [await focusDesc()];
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Tab'); seq.push(await focusDesc()); }
  const viTri = await page.evaluate((sels) => sels.map((s) => { const e = s === 'QUEN' ? [...document.querySelectorAll('a')].find((a) => /quên mật khẩu/i.test(a.innerText)) : s === 'SUBMIT' ? document.querySelector('button[type=submit]') : document.querySelector(s); const r = e?.getBoundingClientRect(); return r ? Math.round(r.top) : null; }), MONG23);
  const anh = await shot('DN_23');
  const ok = MONG23.every((m, i) => khop(seq[i], m)) && !/\(ẩn\)/.test(seq[6]);
  put('DN_23', ok ? 'Passed' : 'Failed', `thứ tự Tab: ${seq.slice(0, 6).join(' → ')} · Tab thêm → ${seq[6]} · toạ độ dọc các control theo thứ tự mong đợi: ${viTri.join(', ')} · ${anh}`);
}

// DN_25 — Shift+Tab ngược
{
  await moCtx(); await mo();
  await page.locator(P).click();
  let n = 0;
  while (!/^button\[submit\]/.test(await focusDesc()) && n < 8) { await page.keyboard.press('Tab'); n++; }
  const dau = await focusDesc();
  const seq = [];
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Shift+Tab'); seq.push(await focusDesc()); }
  const anh = await shot('DN_25');
  const mong = ['QUEN', '#LoginInput_RememberMe', '#cv-login-password-toggle', '#password-input', '#LoginInput_UserNameOrEmailAddress'];
  const roi = !/\(ẩn\)/.test(seq[5]) && !mong.some((m) => khop(seq[5], m)) && !/^button\[submit\]/.test(seq[5]);
  const ok = /^button\[submit\]/.test(dau) && mong.every((m, i) => khop(seq[i], m)) && roi;
  put('DN_25', ok ? 'Passed' : 'Failed', `từ ô mật khẩu Tab ${n} lần tới «${dau}» · Shift+Tab ×5: ${seq.slice(0, 5).join(' → ')} · lần 6 → ${seq[5]} (rời các control của form=${roi}) · ${anh}`);
}

// DN_39, 53 — đăng nhập bằng email, SĐT của trang
const r39 = await thu('DN_39', TE, TP);
put('DN_39', r39.vao && !r39.msg && r39.nd?.userName === 'trang' ? 'Passed' : 'Failed', `email <EMAIL_trang>: ${tom(r39)}`);
const r53 = await thu('DN_53', TS, TP);
put('DN_53', r53.vao && !r53.msg && r53.nd?.userName === 'trang' ? 'Passed' : 'Failed', `SĐT <SDT_trang> (10 số, đầu 0): ${tom(r53)}`);

// DN_40–46, 49 — email sai định dạng: báo «không đúng định dạng» (Q14)
async function saiDinhDang(id, v, ghiChu = '') {
  if (await coTaiKhoan(v)) { put(id, 'Blocked', `giá trị «${v}» đang gán cho một tài khoản — tiền điều kiện không đạt`); return; }
  const r = await thu(id, v, AP);
  const dung = !r.vao && FMT.test(r.msg) && !r.msg.includes(GEN);
  put(id, r.leak || r.n5xx || r.vao ? 'Failed' : dung ? 'Passed' : 'Failed', `«${v}»${ghiChu}: ${tom(r)} · thông báo nói sai định dạng (Q14)=${FMT.test(r.msg)}, dùng câu chung=${r.msg.includes(GEN)}`);
}
for (const [id, v] of [['DN_40', 'trang.gmail.com'], ['DN_41', 'a@@b.com'], ['DN_42', '@gmail.com'], ['DN_43', 'trang@gmail'], ['DN_44', 'trang@gmail.'], ['DN_45', 'tr ang@gmail.com'], ['DN_46', '$trang@gmail.com'], ['DN_49', 'trầng@gmail.com']]) await saiDinhDang(id, v);

// DN_47, 48, 50 — còn chờ Q12: chỉ ghi nhận
for (const [id, v] of [['DN_47', '.a@x.com'], ['DN_48', 'a..b@x.com']]) {
  const r = await thu(id, v, AP);
  put(id, 'Blocked', `[PENDING Q12] «${v}»: ${tom(r)}`);
}
{
  const r = await thu('DN_50', TE.toUpperCase(), TP);
  put('DN_50', 'Blocked', `[PENDING Q12] email viết hoa toàn bộ: ${tom(r)}`);
}

// DN_51, 55 — đúng định dạng nhưng chưa có tài khoản: giống DN_02
for (const [id, v] of [['DN_51', 'qa.khong.ton.tai@example.com'], ['DN_55', '0123456789']]) {
  if (await coTaiKhoan(v)) { put(id, 'Blocked', `giá trị «${v}» đang gán cho một tài khoản — tiền điều kiện không đạt`); continue; }
  const r = await thu(id, v, AP);
  put(id, !r.vao && r.msg === GEN && !r.leak && !r.n5xx ? 'Passed' : 'Failed', `«${v}»: ${tom(r)} · giống câu DN_02 «${GEN}»=${r.msg === GEN}`);
}

// DN_52, 64 — dấu cách đầu/cuối: ghi nhận, chỉ chấm phần cứng
for (const [id, v, nhan] of [['DN_52', ` ${TE} `, 'email'], ['DN_64', ` ${TS} `, 'SĐT']]) {
  const r = await thu(id, v, TP);
  put(id, !r.leak && !r.n5xx ? 'Passed' : 'Failed', `[ghi nhận, không chấm Failed] ${nhan} có dấu cách đầu/cuối: ${tom(r)}`);
}

// DN_54 — +84: không chấp nhận (Q13), báo sai định dạng (Q14)
{
  const r = await thu('DN_54', TS.replace(/^0/, '+84'), TP);
  const ok = !r.vao && FMT.test(r.msg) && !r.msg.includes(GEN) && !r.leak && !r.n5xx;
  put('DN_54', ok ? 'Passed' : 'Failed', `SĐT dạng +84 của trang: ${tom(r)} · không vào được (Q13)=${!r.vao} · báo sai định dạng (Q14)=${FMT.test(r.msg)}`);
}

// DN_56–63 — SĐT sai định dạng
for (const [id, v] of [['DN_56', '-0123456789'], ['DN_57', '09123abc78'], ['DN_58', '2,5'], ['DN_59', '0123 456789'], ['DN_60', '09+12345678'], ['DN_61', '0912345678+'], ['DN_62', '++84123456789'], ['DN_63', '0123#456789']]) await saiDinhDang(id, v);

// DN_65 — username, email, SĐT vào cùng một tài khoản
{
  const r1 = await thu('DN_65_username', 'trang', TP);
  const so = [['username', r1], ['email', r39], ['SĐT', r53]];
  const cung = so.every(([, r]) => r.vao && r.nd?.userName === 'trang') && so.every(([, r]) => JSON.stringify(r.menu) === JSON.stringify(r1.menu));
  put('DN_65', cung ? 'Passed' : 'Failed', so.map(([n, r]) => `${n}: vào=${r.vao} tàiKhoản=${r.nd?.userName} vaiTrò=${(r.nd?.roles || []).join('/')} sốMenu=${(r.menu || []).length}`).join(' ; ') + ` · cùng tài khoản và cùng menu=${cung} · ảnh ${r1.anh}, evidence/DN_39.png, evidence/DN_53.png`);
}

// DN_75 — đang còn phiên mở lại trang đăng nhập
{
  const r = await thu('DN_75_vao', 'admin', AP, { giuPhien: true });
  await mo(LOGIN);
  await page.waitForTimeout(1200);
  const url = page.url().replace(BASE, '');
  const coForm = await page.locator(U).isVisible().catch(() => false);
  const anh = await shot('DN_75');
  await mo(BASE + '/admin/Home');
  const vanPhien = !oLogin(page.url());
  await xuat();
  put('DN_75', !oLogin(url) && !coForm ? 'Passed' : 'Failed', `đăng nhập admin vào=${r.vao} · mở lại /admin/Account/Login → url=${url}, form đăng nhập hiện=${coForm} · sau đó mở /admin/Home vẫn trong phiên=${vanPhien} · ${anh}`);
}

// DN_83 — Q16: không bắt token; chỉ chấm không lỗi
{
  await moCtx(); await mo();
  const an = await page.evaluate((uSel) => [...document.querySelector(uSel).form.querySelectorAll('input[type=hidden]')].map((i) => i.name), U);
  async function gui(cach) {
    await moCtx(); await mo();
    await page.fill(U, 'admin'); await page.fill(P, AP);
    const r = await page.evaluate(async (arg) => {
      const f = document.querySelector(arg.uSel).form;
      const fd = new FormData(f);
      const tn = [...f.querySelectorAll('input[type=hidden]')].map((i) => i.name).find((n) => /token|forgery/i.test(n));
      if (arg.cach === 'bo' && tn) fd.delete(tn);
      if (arg.cach === 'sai' && tn) fd.set(tn, 'sai-token-qa');
      const res = await fetch(f.action || location.href, { method: 'POST', body: fd, credentials: 'include', redirect: 'manual' });
      return { s: res.type === 'opaqueredirect' ? 302 : res.status, body: res.type === 'opaqueredirect' ? '' : await res.text() };
    }, { uSel: U, cach });
    await context.clearCookies();
    return { s: r.s, leak: LEAK.test(r.body) };
  }
  const bo = await gui('bo'); const sai = await gui('sai'); const dung = await gui('dung');
  const ok = [bo, sai, dung].every((x) => x.s < 500 && !x.leak);
  put('DN_83', ok ? 'Passed' : 'Failed', `trường ẩn: ${an.join(', ')} · POST thiếu token → HTTP ${bo.s}; token sai → ${sai.s}; token đúng → ${dung.s} · lộ kỹ thuật=${[bo, sai, dung].some((x) => x.leak)} · Q16: form không bắt buộc token`);
}

// DN_95 — thêm trường ẩn so với đăng nhập thường của cùng tài khoản
{
  const goc = await thu('DN_95_thuong', 'QA-AT-mttq-xa-a', QAP);
  await moCtx(); await mo();
  await page.evaluate((uSel) => {
    const f = document.querySelector(uSel).form;
    for (const [k, v] of [['role', 'admin'], ['IsAdmin', 'true']]) { const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; f.appendChild(i); }
  }, U);
  await page.fill(U, 'QA-AT-mttq-xa-a'); await page.fill(P, QAP);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !oLogin(u.href), { timeout: 20000 }).catch(() => {});
  const vao = !oLogin(page.url());
  const nd = vao ? await nguoiDung() : {};
  const mn = vao ? await menu() : [];
  const anh = await shot('DN_95');
  if (vao) await xuat();
  const them = mn.filter((m) => !goc.menu.includes(m));
  const giong = vao && goc.vao && JSON.stringify(nd.roles) === JSON.stringify(goc.nd.roles) && them.length === 0 && mn.length === goc.menu.length;
  put('DN_95', giong ? 'Passed' : 'Failed', `thường: vaiTrò=${goc.nd?.roles?.join('/')} sốMenu=${goc.menu?.length} · thêm role=admin, IsAdmin=true: vào=${vao} vaiTrò=${(nd.roles || []).join('/')} sốMenu=${mn.length} menuThêm=${them.join(', ') || 'không'} · ảnh ${goc.anh}, ${anh}`);
}

await browser.close();

const loiVeSinh = [];
for (let i = 1; i < kq.length; i++) if (kq[i].bangChung === kq[i - 1].bangChung) loiVeSinh.push(kq[i].id + ' trùng bằng chứng với ' + kq[i - 1].id);
for (const r of kq) {
  if (!r.bangChung || r.bangChung.length < 30) loiVeSinh.push(r.id + ' bằng chứng rỗng/ngắn');
  if ([AP, QAP, TP, TE, TS].some((x) => r.bangChung.includes(x))) loiVeSinh.push(r.id + ' lộ dữ liệu nhạy cảm');
  if (/Đang tải|Loading/i.test(r.bangChung)) loiVeSinh.push(r.id + ' đọc trúng trạng thái chờ');
}
const dem = kq.reduce((a, r) => ((a[r.trangThai] = (a[r.trangThai] || 0) + 1), a), {});
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ dem, kq }, null, 2));
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), [
  '# Báo cáo kiểm thử — MTTQ Đăng nhập (chạy lại theo D-27)',
  '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${LOGIN} (HTTP ${cong.status})`,
  `- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: ${commit}`,
  `- Thời điểm: ${new Date().toISOString()}`,
  '- Tài khoản (alias): admin, trang (Q11), QA-AT-mttq-xa-a. Mật khẩu, email, SĐT đọc từ account.md, đã che trong file này và trong ảnh (ô tên + ô mật khẩu bị che)',
  '- Trình duyệt: Chromium headless · Lane: ui + security (DN_83, DN_95 theo D-14) · Không gửi mật khẩu sai vào tài khoản thật',
  '',
  '## Cổng',
  `- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: ${loiVeSinh.length ? 'KHÔNG SẠCH — ' + loiVeSinh.join('; ') : 'SẠCH'}`,
  '- Không tạo dữ liệu nghiệp vụ, không có QA-AUTOTEST cần dọn. Mỗi lần đăng nhập đúng đều đăng xuất.',
  '',
  '## Số liệu',
  `- ${kq.length} case · Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0} · Blocked ${dem.Blocked || 0}`,
  '',
  '## Chi tiết',
  ...kq.map((r) => `- ${r.id} **${r.trangThai}**: ${r.bangChung}`),
  '',
].join('\n'));
console.log(JSON.stringify(dem), loiVeSinh.length ? 'VE SINH: ' + loiVeSinh.join('; ') : 've sinh sach');

if (process.argv.includes('--day-sheet')) {
  if (loiVeSinh.length) throw new Error('Không đẩy sheet khi vệ sinh dữ liệu không sạch');
  for (const r of kq) {
    await ghiSheet('ghiKetQua', {
      chucNang: 'Đăng nhập', id: r.id, trangThai: r.trangThai, moiTruong: BASE,
      taiKhoan: /DN_(39|5[0-4]|64|65)$/.test(r.id) ? 'trang' : r.id === 'DN_95' ? 'QA-AT-mttq-xa-a' : 'admin',
      bangChung: r.bangChung, thucTe: r.trangThai === 'Passed' ? '' : r.bangChung, ghiChu: 'Chạy lại theo D-27, 2026-10-07',
    });
  }
  console.log('sheet', JSON.stringify((await ghiSheet('xemSheet', { chucNang: 'Đăng nhập' })).dem));
}
