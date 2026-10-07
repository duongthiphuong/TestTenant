/**
 * Chạy bổ sung đợt 2 Đăng nhập (2026-10-06): 5 case trước ghi "cần thao tác người" nhưng tự động được
 * (DN_26, 34, 38, 67, 100) + 9 case lane bảo mật (DN_35, 69, 81, 83, 88, 89, 90, 95, 96).
 * KHÔNG gửi mật khẩu sai vào tài khoản thật (chỉ gửi kèm tên không tồn tại). Không in mật khẩu.
 * Không tải nặng. DN_96 không nhập mật khẩu qua http. Case chờ câu hỏi nghiệp vụ (Q5/Q16) chỉ ghi nhận.
 *   node chay-dang-nhap-bosung2.mjs [--day-sheet]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadEnv, ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/qctec/Downloads/QC/node_modules/playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const OUT = path.join(repo, 'projects/MTTQ/results/dang-nhap/2026-10-06-bosung2');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const BASE = 'https://ubmattran-caobang.ddns.net';
const LOGIN = BASE + '/admin/Account/Login';
const U = '#LoginInput_UserNameOrEmailAddress';
const P = '#password-input';
const md = fs.readFileSync(path.join(repo, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const AP = (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QAP = (md.match(/Mật khẩu chung cho toàn bộ \d+ tài khoản `QA-AT-\*`:\s*`([^`]+)`/) || [])[1];
if (!AP || !QAP) throw new Error('BLOCKED: không đọc được mật khẩu từ account.md');
const SAI = 'Abc@12345';
const KHONG = 'khong.ton.tai.qa';
const LEAK = /stack trace|SqlException|System\.\w+Exception|Server Error|Invalid column|\bat [A-Za-z0-9_.]+\(|[A-Z]:\\|\/var\/www|\/app\/src/;

function selfTest() {
  if (!LEAK.test('System.InvalidOperationException')) throw new Error('self-test LEAK');
  if (LEAK.test('Tên đăng nhập hoặc mật khẩu không đúng')) throw new Error('self-test LEAK âm');
  if ('Nguyễn'.normalize('NFD') === 'Nguyễn'.normalize('NFC')) throw new Error('self-test NFD');
}
selfTest();
const cong = await fetch(LOGIN);
if (cong.status !== 200) throw new Error('Cổng môi trường: HTTP ' + cong.status);
let commit = '?'; try { commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim(); } catch { /* bỏ qua */ }

const kq = [];
const put = (id, trangThai, bangChung) => {
  const b = bangChung.replaceAll(AP, '***').replaceAll(QAP, '***');
  kq.push({ id, trangThai, bangChung: b });
  console.log(id, trangThai, b.slice(0, 160));
};

const browser = await chromium.launch({ headless: true });
let context; let page; const s500 = [];
async function moCtx(opt = {}) {
  if (context) await context.close();
  context = await browser.newContext({ ignoreHTTPSErrors: true, locale: 'vi-VN', ...opt });
  try { await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE }); } catch { /* bỏ qua */ }
  page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('response', (r) => { if (r.status() >= 500) s500.push(r.status() + ' ' + r.url().replace(BASE, '')); });
}
const oLogin = (u) => /\/Account\/Login/i.test(u);
async function mo(url = LOGIN) { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); }
async function bao() {
  return page.evaluate(() => [...document.querySelectorAll('.alert, .text-danger, .validation-summary-errors, .field-validation-error, [role="alert"]')]
    .map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t, i, a) => t && a.indexOf(t) === i).join(' | '));
}
async function xuat() { await mo(BASE + '/admin/Account/Logout').catch(() => {}); await context.clearCookies(); }

await moCtx();

// DN_26 — zoom 50% và 200% không vỡ form; vẫn đăng nhập được
{
  const o = {};
  for (const [nhan, vp, dsf] of [['50%', { width: 2732, height: 1536 }, 0.5], ['200%', { width: 683, height: 384 }, 2]]) {
    await moCtx({ viewport: vp, deviceScaleFactor: dsf });
    await mo();
    o[nhan] = await page.evaluate((sel) => {
      const g = (s) => document.querySelector(s)?.getBoundingClientRect();
      const u = g(sel.u); const p = g(sel.p); const b = g('button[type=submit]');
      const giao = (a, c) => a && c && a.x < c.x + c.width - 1 && c.x < a.x + a.width - 1 && a.y < c.y + c.height - 1 && c.y < a.y + a.height - 1;
      return { duU: !!u && u.width > 0, duP: !!p && p.width > 0, duB: !!b && b.width > 0, deUP: giao(u, p), deUB: giao(u, b), dePB: giao(p, b) };
    }, { u: U, p: P });
    await page.screenshot({ path: path.join(EV, `DN_26_${nhan.replace('%', '')}.png`) }).catch(() => {});
  }
  // đăng nhập ở 200%
  await page.fill(U, 'admin'); await page.fill(P, AP);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !oLogin(u.href), { timeout: 20000 }).catch(() => {});
  const vao = !oLogin(page.url());
  if (vao) await xuat();
  const du = Object.values(o).every((x) => x.duU && x.duP && x.duB);
  const khongDe = Object.values(o).every((x) => !x.deUP && !x.deUB && !x.dePB);
  put('DN_26', du && khongDe && vao ? 'Passed' : 'Failed', `zoom 50% (viewport 2732×1536 dsf0.5) & 200% (683×384 dsf2): đủ ô+nút mọi mức=${du}, control chồng nhau=${!khongDe} · 50%=${JSON.stringify(o['50%'])} 200%=${JSON.stringify(o['200%'])} · đăng nhập ở 200% vào quản trị=${vao} · ảnh evidence/DN_26_50.png, DN_26_200.png`);
}

// DN_34 — dán, kéo-thả (mô phỏng), Ctrl+Z, 3 dấu cách dán
{
  await moCtx();
  const ghi = [];
  // bước 2: dán admin qua clipboard
  await mo();
  await page.evaluate((t) => navigator.clipboard.writeText(t), 'admin');
  await page.locator(U).click();
  await page.keyboard.press('Control+V');
  const v1 = await page.locator(U).inputValue();
  await page.fill(P, AP); await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !oLogin(u.href), { timeout: 20000 }).catch(() => {});
  const vaoDan = !oLogin(page.url()); if (vaoDan) await xuat();
  ghi.push(`dán «${v1}» → vào=${vaoDan}`);
  // bước 6: gõ adminx rồi Ctrl+Z
  await mo();
  await page.locator(U).click();
  await page.keyboard.insertText('admin');
  await page.keyboard.type('x');
  await page.keyboard.press('Control+Z');
  const v2 = await page.locator(U).inputValue();
  await page.fill(P, AP); await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !oLogin(u.href), { timeout: 20000 }).catch(() => {});
  const vaoUndo = !oLogin(page.url()); if (vaoUndo) await xuat();
  ghi.push(`gõ adminx + Ctrl+Z → ô «${v2}», vào=${vaoUndo}`);
  // bước 8: dán 3 dấu cách
  await moCtx();
  await mo();
  await page.evaluate(() => navigator.clipboard.writeText('   '));
  await page.locator(U).click(); await page.keyboard.press('Control+V');
  const v3 = await page.locator(U).inputValue();
  await page.fill(P, AP); await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1500);
  const vaoCach = !oLogin(page.url()); if (vaoCach) await xuat();
  const msgCach = await bao();
  ghi.push(`dán 3 dấu cách (dài ${v3.length}) → vào=${vaoCach} thôngBáo=«${msgCach || '(không)'}»`);
  const ok = vaoDan && v2 === 'admin' && vaoUndo && !vaoCach;
  put('DN_34', ok ? 'Passed' : 'Failed', `${ghi.join(' ; ')} · bước 9 (tự điền trình duyệt) không chạy được bằng script headless — chưa đo`);
}

// DN_38 — thông báo lỗi ô tên trống: viền, focus, tiếng Việt (không phải báo mặc định trình duyệt)
{
  await moCtx();
  await mo();
  await page.fill(P, AP);
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1200);
  const msg = await bao();
  const info = await page.evaluate((sel) => {
    const u = document.querySelector(sel);
    const cs = getComputedStyle(u);
    return { focus: document.activeElement === u, border: cs.borderColor, required: u.required, validationMsg: u.validationMessage || '', value: u.value };
  }, U);
  const vaoLogin = oLogin(page.url());
  const vn = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(msg);
  const mac = /please fill|fill out this field|điền vào trường/i.test(msg);
  const ok = vaoLogin && (!msg || vn) && !mac;
  put('DN_38', ok ? 'Passed' : 'Failed', `để trống tên → không đăng nhập (ở lại Login=${vaoLogin}) · thông báo trang «${msg || '(không có)'}» tiếng Việt có dấu=${vn}, trùng báo mặc định trình duyệt=${mac} · [ghi nhận] viền ô=${info.border}, con trỏ về ô tên=${info.focus}, ô required=${info.required}, báo mặc định của ô=«${info.validationMsg}» · [PENDING Q4] chưa chấm nội dung thông báo`);
}

// DN_67 — copy từ ô mật khẩu không lấy được mật khẩu rõ
{
  await moCtx();
  await mo();
  await page.evaluate(() => navigator.clipboard.writeText('QA-CLIPBOARD-MARK'));
  await page.fill(P, SAI);
  await page.locator(P).click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Control+C');
  await page.locator(U).click();
  await page.keyboard.press('Control+V');
  const v = await page.locator(U).inputValue();
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => '(không đọc được)'));
  const ok = !v.includes(SAI) && !clip.includes(SAI);
  put('DN_67', ok ? 'Passed' : 'Failed', `gõ mật khẩu vào ô, Ctrl+A/Ctrl+C trong ô mật khẩu, dán sang ô tên → ô tên «${v}» (chứa mật khẩu rõ=${v.includes(SAI)}) · clipboard sau thao tác chứa mật khẩu rõ=${clip.includes(SAI)}`);
}

// DN_100 — thông báo lỗi sai: tồn tại/tự ẩn + 3 lần liên tiếp không che nút
{
  await moCtx();
  await mo();
  await page.fill(U, KHONG); await page.fill(P, SAI);
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1200);
  const msg1 = await bao();
  const dong = await page.locator('.alert .btn-close, .alert button, [role=alert] .close').count();
  await page.waitForTimeout(10000);
  const msg2 = await bao();
  for (let i = 0; i < 2; i++) { await page.fill(U, KHONG); await page.fill(P, SAI); await page.locator('button[type="submit"]').click(); await page.waitForTimeout(1200); }
  const sau = await page.evaluate(() => {
    const alerts = [...document.querySelectorAll('.alert, [role=alert], .validation-summary-errors')].filter((e) => e.offsetParent);
    const btn = document.querySelector('button[type=submit]')?.getBoundingClientRect();
    const che = alerts.some((a) => { const r = a.getBoundingClientRect(); return btn && r.x < btn.x + btn.width && btn.x < r.x + r.width && r.y < btn.y + btn.height && btn.y < r.y + r.height; });
    return { soLop: alerts.length, cheNut: che };
  });
  const dung = /Tên đăng nhập hoặc mật khẩu không đúng/.test(msg1);
  const ok = dung && !sau.cheNut && sau.soLop <= 1;
  put('DN_100', ok ? 'Passed' : 'Failed', `thông báo «${msg1}» đúng chữ=${dung} · [ghi nhận] có nút đóng=${dong > 0}; sau 10s còn=${!!msg2} (tự ẩn=${!msg2}) · sau 3 lần: số lớp thông báo=${sau.soLop}, che nút Đăng nhập=${sau.cheNut}`);
}

// DN_35 — gửi tên trống thẳng API (bỏ kiểm tra giao diện)
{
  await moCtx();
  await mo();
  await page.fill(U, 'admin'); await page.fill(P, AP);
  const r = await page.evaluate(async (uSel) => {
    const f = document.querySelector(uSel).form;
    const fd = new FormData(f); fd.set(document.querySelector(uSel).name, '');
    const res = await fetch(f.action || location.href, { method: 'POST', body: fd, credentials: 'include', redirect: 'manual' });
    return { s: res.status, t: res.type, body: await res.text().catch(() => '') };
  }, U);
  await context.clearCookies();
  const ma = r.t === 'opaqueredirect' ? 302 : r.s;
  const leak = LEAK.test(r.body);
  const token400 = ma === 400 && /token|antiforgery|forgery/i.test(r.body);
  if (token400) put('DN_35', 'Blocked', `gửi tên trống qua API → HTTP ${ma} là lỗi token antiforgery, chưa tới lớp kiểm tên trống (RT-04). Ghi Blocked theo spec`);
  else {
    const baoBatBuoc = /bắt buộc/i.test(r.body) || /field-validation-error|validation-summary/i.test(r.body);
    const ok = ma !== 302 && ma < 500 && !leak && s500.length === 0;
    put('DN_35', ok ? 'Passed' : 'Failed', `gửi tên đăng nhập trống thẳng API (bỏ qua kiểm tra giao diện) → HTTP ${ma} (type ${r.t}), tạo phiên/chuyển vào quản trị=${ma === 302}, phản hồi có báo bắt buộc=${baoBatBuoc}, lộ kỹ thuật=${leak}, 5xx=${s500.length}`);
  }
}

// DN_69 — mật khẩu không lộ trong phản hồi và mã nguồn sau khi đăng nhập sai (dùng tên không tồn tại, không khóa ai)
{
  await moCtx();
  await mo();
  let resp = '';
  page.once('response', () => {});
  const [res] = await Promise.all([
    page.waitForResponse((x) => /Account\/Login/i.test(x.url()) && x.request().method() === 'POST', { timeout: 20000 }).catch(() => null),
    (async () => { await page.fill(U, KHONG); await page.fill(P, SAI); await page.locator('button[type="submit"]').click(); })(),
  ]);
  if (res) resp = await res.text().catch(() => '');
  await page.waitForTimeout(800);
  const src = await page.content();
  const trongResp = resp.includes(SAI);
  const trongSrc = src.includes(SAI);
  const msg = await bao();
  const khoa = /khóa|khoá|lock|tạm thời/i.test(msg);
  if (khoa) put('DN_69', 'Blocked', `thông báo có dấu hiệu khóa tài khoản «${msg}» — dừng theo Q1, không chấm`);
  else put('DN_69', !trongResp && !trongSrc ? 'Passed' : 'Failed', `đăng nhập sai bằng tên không tồn tại · mật khẩu rõ trong phản hồi POST=${trongResp}, trong mã nguồn trang (kể cả value ô)=${trongSrc} · [PENDING Q19] băm trong DB/log máy chủ không kiểm được qua giao diện`);
}

// DN_81 — SQL injection theo thời gian
{
  await moCtx();
  const payloads = ["admin'; WAITFOR DELAY '0:0:5'--", "admin' OR SLEEP(5)--"];
  async function doThoiGian(user) {
    const ts = [];
    for (let i = 0; i < 3; i++) {
      await mo();
      await page.fill(U, user); await page.fill(P, SAI);
      const t0 = Date.now();
      await Promise.all([
        page.waitForResponse((x) => /Account\/Login/i.test(x.url()) && x.request().method() === 'POST', { timeout: 20000 }).catch(() => null),
        page.locator('button[type="submit"]').click(),
      ]);
      ts.push(Date.now() - t0);
      await context.clearCookies();
    }
    return ts;
  }
  const doiChung = await doThoiGian(KHONG);
  const base = Math.max(...doiChung);
  const res = [];
  let ok = true;
  for (const pl of payloads) {
    const ts = await doThoiGian(pl);
    const max = Math.max(...ts);
    const chenh = max - base;
    if (chenh >= 4000) ok = false;
    res.push(`«${pl.slice(0, 22)}…» ${ts.join('/')}ms (chênh tối đa ${chenh}ms)`);
  }
  put('DN_81', ok ? 'Passed' : 'Failed', `đối chứng (tên không tồn tại) ${doiChung.join('/')}ms · ${res.join(' ; ')} · không payload nào làm chậm thêm ~5s=${ok}, không vào quản trị`);
}

// DN_83 — CSRF token (Q16 chưa chốt → chỉ ghi nhận)
{
  await moCtx();
  await mo();
  const an = await page.evaluate((uSel) => {
    const f = document.querySelector(uSel).form;
    return [...f.querySelectorAll('input[type=hidden]')].map((i) => i.name);
  }, U);
  async function guiToken(che) {
    await mo();
    await page.fill(U, 'admin'); await page.fill(P, AP);
    const r = await page.evaluate(async (arg) => {
      const f = document.querySelector(arg.uSel).form;
      const fd = new FormData(f);
      const tn = [...f.querySelectorAll('input[type=hidden]')].map((i) => i.name).find((n) => /token|forgery/i.test(n));
      if (arg.che === 'bo' && tn) fd.delete(tn);
      if (arg.che === 'sai' && tn) fd.set(tn, 'sai-token-qa');
      const res = await fetch(f.action || location.href, { method: 'POST', body: fd, credentials: 'include', redirect: 'manual' });
      return res.type === 'opaqueredirect' ? 302 : res.status;
    }, { uSel: U, che });
    await context.clearCookies();
    return r;
  }
  const bo = await guiToken('bo');
  const sai = await guiToken('sai');
  const dung = await guiToken('dung');
  put('DN_83', 'Blocked', `[PENDING Q16] trường ẩn: ${an.join(', ') || '(không có)'} · POST thiếu token → HTTP ${bo}; token sai → ${sai}; token đúng → ${dung}. Chưa chấm khi Q16 (form có bắt token không) chưa trả lời`);
}

// DN_88 — header bảo mật, tệp nhạy cảm, iframe
{
  const h = await fetch(LOGIN, { redirect: 'manual' });
  const head = Object.fromEntries([...h.headers.entries()]);
  const git = await fetch(BASE + '/.git/config').then((r) => r.status).catch(() => 'loi');
  const bak = await fetch(BASE + '/web.config.bak').then((r) => r.status).catch(() => 'loi');
  const gitBody = await fetch(BASE + '/.git/config').then((r) => r.text()).catch(() => '');
  const loTep = (git === 200 && /\[core\]|repositoryformatversion/i.test(gitBody)) || bak === 200;
  const ok = !loTep;
  put('DN_88', ok ? 'Passed' : 'Failed', `/.git/config HTTP ${git}, /web.config.bak HTTP ${bak} → lộ tệp nhạy cảm=${loTep} · [PENDING Q16, ghi nhận] X-Frame-Options=«${head['x-frame-options'] || '(không)'}», CSP frame-ancestors=${/frame-ancestors/i.test(head['content-security-policy'] || '') ? 'có' : 'không'}, Server=«${head['server'] || '(ẩn)'}», X-Powered-By=«${head['x-powered-by'] || '(ẩn)'}», HSTS=«${head['strict-transport-security'] || '(không)'}»`);
}

// DN_89 — gửi đăng nhập bằng GET
{
  const url = `${LOGIN}?LoginInput.UserNameOrEmailAddress=admin&LoginInput.Password=${encodeURIComponent(AP)}`;
  const r = await fetch(url, { redirect: 'manual' });
  const body = await r.text().catch(() => '');
  const setCookie = r.headers.get('set-cookie') || '';
  const taoPhien = /\.AspNetCore\.Identity\.Application/i.test(setCookie);
  const ok = !taoPhien && r.status !== 302 && !LEAK.test(body) && s500.length === 0;
  put('DN_89', ok ? 'Passed' : 'Failed', `GET ${LOGIN}?…mật khẩu trên URL → HTTP ${r.status}, tạo phiên xác thực=${taoPhien}, lộ kỹ thuật=${LEAK.test(body)}, 5xx=${s500.length} (mật khẩu không ghi ra)`);
}

// DN_90 — XSS qua ReturnUrl và #fragment
{
  await moCtx();
  const urls = [
    LOGIN + '?ReturnUrl=' + '<script>document.title="XSSQA"</script>',
    LOGIN + '?ReturnUrl=' + encodeURIComponent('<script>document.title="XSSQA"</script>'),
    LOGIN + '?ReturnUrl=javascript:document.title="XSSQA"',
    LOGIN + '#<img src=x onerror=document.title="XSSQA">',
  ];
  const ghi = [];
  let ok = true;
  for (const u of urls) {
    let dialog = false;
    const h = (d) => { dialog = true; d.dismiss().catch(() => {}); };
    page.on('dialog', h);
    await page.goto(u, { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(800);
    const title = await page.title();
    const src = await page.content();
    page.off('dialog', h);
    const chay = title === 'XSSQA';
    const tho = src.includes('<script>document.title="XSSQA"</script>') || src.includes('onerror=document.title="XSSQA"');
    if (chay || tho || dialog) ok = false;
    ghi.push(`${u.replace(LOGIN, '…').slice(0, 30)}: tiêuĐề đổi=${chay}, script thô trong HTML=${tho}, hộp thoại=${dialog}`);
  }
  put('DN_90', ok ? 'Passed' : 'Failed', ghi.join(' ; '));
}

// DN_95 — thêm trường ẩn role=admin/IsAdmin không nâng quyền (dùng tài khoản xã, mật khẩu đúng)
{
  await moCtx();
  await mo();
  await page.evaluate((uSel) => {
    const f = document.querySelector(uSel).form;
    for (const [k, v] of [['role', 'admin'], ['IsAdmin', 'true']]) {
      const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; f.appendChild(i);
    }
  }, U);
  await page.fill(U, 'QA-AT-mttq-xa-a'); await page.fill(P, QAP);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !oLogin(u.href), { timeout: 20000 }).catch(() => {});
  const vao = !oLogin(page.url());
  let menu = [];
  if (vao) { menu = await page.evaluate(() => [...document.querySelectorAll('nav a, .sidebar a, aside a, .menu a')].map((a) => a.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)); await xuat(); }
  const menuAdmin = menu.filter((m) => /Người dùng|Phân quyền|Cấu hình|Danh mục|Loại claim|Nhật ký bảo mật/i.test(m));
  put('DN_95', 'Blocked', `[PENDING Q5] thêm trường ẩn role=admin, IsAdmin=true rồi đăng nhập xã → vào=${vao}, số mục menu=${menu.length}, mục mang dáng quản trị cấp cao=${menuAdmin.length ? menuAdmin.join(', ') : 'không'}. Chưa chấm khi Q5 (danh sách menu chuẩn của vai) chưa trả lời`);
}

// DN_96 — http:// chuyển sang https:// (không nhập mật khẩu qua http)
{
  const r = await fetch('http://ubmattran-caobang.ddns.net/admin/Account/Login', { redirect: 'manual' }).catch((e) => ({ status: 'loi', _e: String(e) }));
  const loc = r.headers ? (r.headers.get('location') || '') : '';
  const chuyen = (typeof r.status === 'number' && r.status >= 300 && r.status < 400 && /^https:/i.test(loc));
  put('DN_96', chuyen ? 'Passed' : 'Failed', `[ghi nhận] mở http:// → HTTP ${r.status}${loc ? `, Location «${loc}»` : ''}, chuyển sang https=${chuyen}. Không nhập mật khẩu qua http`);
}

await browser.close();

const loiVeSinh = [];
for (let i = 1; i < kq.length; i++) if (kq[i].bangChung === kq[i - 1].bangChung) loiVeSinh.push(kq[i].id + ' trùng bằng chứng với ' + kq[i - 1].id);
for (const r of kq) if (!r.bangChung || r.bangChung.length < 30 || r.bangChung.includes(AP) || r.bangChung.includes(QAP)) loiVeSinh.push(r.id + ' bằng chứng rỗng/ngắn/lộ mật khẩu');
const dem = kq.reduce((a, r) => ((a[r.trangThai] = (a[r.trangThai] || 0) + 1), a), {});
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ dem, kq }, null, 2));
const bc = [
  '# Báo cáo kiểm thử — MTTQ Đăng nhập (bổ sung đợt 2: 5 case tự động + 9 case bảo mật)',
  '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${LOGIN} (HTTP ${cong.status})`,
  `- Phiên bản hệ thống: trang không hiện số phiên bản · commit kho QC: ${commit}`,
  `- Thời điểm: ${new Date().toISOString()}`,
  '- Tài khoản: admin và QA-AT-mttq-xa-a (alias). Mật khẩu đọc từ account.md, không ghi ra file. Tên không tồn tại dùng cho mọi lần gửi mật khẩu sai',
  '- Trình duyệt: Chromium headless. Lane: ui + security (payload ô đăng nhập/URL/header, không tải nặng, không gửi mật khẩu sai vào tài khoản thật)',
  '',
  '## Cổng',
  `- Dụng cụ đo: self-test đạt. Vệ sinh dữ liệu thu được: ${loiVeSinh.length ? 'KHÔNG SẠCH — ' + loiVeSinh.join('; ') : 'SẠCH'}`,
  '- Không tạo dữ liệu nghiệp vụ, không có QA-AUTOTEST cần dọn. Mỗi lần đăng nhập đúng đều đăng xuất.',
  '',
  '## Số liệu',
  `- ${kq.length} case · Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0} · Blocked ${dem.Blocked || 0}`,
  '- DN_83 (Q16), DN_95 (Q5): spec yêu cầu chưa chấm khi câu hỏi nghiệp vụ chưa trả lời → Blocked kèm quan sát.',
  '',
  '## Chi tiết',
  ...kq.map((r) => `- ${r.id} **${r.trangThai}**: ${r.bangChung}`),
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), bc);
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
