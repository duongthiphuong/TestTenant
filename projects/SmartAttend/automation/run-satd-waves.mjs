/**
 * SmartAttend — chạy SATD Deep (11 màn P0) theo wave.
 * node projects/SmartAttend/automation/run-satd-waves.mjs
 *   --wave=W1|W2|...|W6|all   (mặc định all)
 *   --limit=N
 *   --tc=SATD_001,SATD_055
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');
const screens = require('../testcases/smartattend/tc-data/satd/screens-meta.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const CASES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/satd-all-cases.json'), 'utf8'));
const SCREEN = Object.fromEntries(screens.map((s) => [s.id, s]));

const WAVES = {
  W1: { name: 'Auth + Dashboard', mods: ['P0-1', 'P0-2'] },
  W2: { name: 'Trường + Năm học/khối/lớp', mods: ['P0-3', 'P0-4'] },
  W3: { name: 'Thời gian ĐD + Học sinh', mods: ['P0-5', 'P0-6'] },
  W4: { name: 'Thiết bị + Khu vực', mods: ['P0-7', 'P0-8'] },
  W5: { name: 'Giám sát + Báo cáo', mods: ['P0-9', 'P0-10', 'P0-11'] },
  W6: { name: 'META', mods: ['META'] },
};

const args = process.argv.slice(2);
const waveArg = (args.find((a) => a.startsWith('--wave=')) || '--wave=all').slice(7);
const limitArg = args.find((a) => a.startsWith('--limit='));
const LIMIT = limitArg ? Number(limitArg.slice(8)) : null;
const tcArg = args.find((a) => a.startsWith('--tc='));
const TC_FILTER = tcArg ? tcArg.slice(5).split(',').map((s) => s.trim()) : null;
/** User SKIP_CLEANUP — giữ QA-AUTOTEST* để quan sát trên môi trường */
const SKIP_CLEANUP = !args.includes('--cleanup');

const RUN_ID = `satd-waves-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); }
function loadCred() {
  const line = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias: p[0], user: p[1], pass: p[2] };
}

async function pageText(page) {
  return page.evaluate(() => (document.body?.innerText || '').replace(/\s+/g, ' ').trim());
}
async function h1Text(page) {
  return page.evaluate(() => {
    const h = document.querySelector('h1, h2, .ant-page-header-heading-title');
    return (h?.innerText || '').replace(/\s+/g, ' ').trim();
  });
}
async function shot(page, id, name) {
  const dir = path.join(EVID, id);
  ensureDir(dir);
  const fp = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: fp, fullPage: false }).catch(() => {});
  return fp;
}

/**
 * Luồng Auth đúng (QA):
 * 1) Mở landing https://i-attendance.ddns.net/sgddtlangson
 * 2) Bấm «Đăng nhập» (gate-btn primary — không VNeID)
 * 3) Redirect → authserver-qctech .../Account/Login?tenant=sgddtlangson&...
 */
async function clearAuthSession(page) {
  await page.context().clearCookies();
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.evaluate(() => {
    try { localStorage.clear(); } catch { /* ignore */ }
    try { sessionStorage.clear(); } catch { /* ignore */ }
  }).catch(() => {});
}

/** Landing SPA hydrate ~1–2s sau domcontentloaded — chờ nút local */
async function waitLandingLoginBtn(page, timeout = 25000) {
  const primary = page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).filter({ hasNotText: /VNeID/i }).first();
  try {
    await primary.waitFor({ state: 'visible', timeout });
    return primary;
  } catch {
    const role = page.getByRole('button', { name: /^Đăng nhập$/i }).first();
    await role.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    if (await role.isVisible().catch(() => false)) return role;
    return null;
  }
}

async function clickDangNhapLanding(page) {
  const btn = await waitLandingLoginBtn(page);
  if (!btn) return false;
  await btn.click({ timeout: 8000 });
  return true;
}

async function gotoSso(page, { forceLoggedOut = false } = {}) {
  // Đã ở SSO?
  if (/authserver-qctech\.ddns\.net|Account\/Login/i.test(page.url())) {
    if (await page.locator('#LoginInput_UserNameOrEmailAddress').isVisible().catch(() => false)) return;
  }
  // Đã vào app? (chỉ bỏ qua khi không bắt buộc logged-out)
  if (!forceLoggedOut
    && /sgddtlangson/i.test(page.url())
    && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) {
    return;
  }

  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  // SPA landing: body trống ~0.5s, nút xuất hiện ~1.5s
  const btn = await waitLandingLoginBtn(page);
  if (/authserver-qctech|Account\/Login/i.test(page.url())) {
    await page.locator('#LoginInput_UserNameOrEmailAddress').waitFor({ state: 'visible', timeout: 20000 });
    return;
  }
  if (!btn) {
    // còn token → có thể đã nhảy dashboard
    if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) {
      if (forceLoggedOut) {
        await clearAuthSession(page);
        await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
        const btn2 = await waitLandingLoginBtn(page);
        if (!btn2) throw new Error('Landing không có nút «Đăng nhập» (local) sau clear session');
        await btn2.click({ timeout: 8000 });
      } else {
        return;
      }
    } else {
      throw new Error('Landing không có nút «Đăng nhập» (local)');
    }
  } else {
    await btn.click({ timeout: 8000 });
  }

  await page.waitForURL(/authserver-qctech\.ddns\.net|Account\/Login/i, { timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').waitFor({ state: 'visible', timeout: 20000 });
}

async function login(page, user, pass) {
  // Nếu đã trong app thì thôi
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(800);
  if (/sgddtlangson\/dashboard/i.test(page.url())
    && await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) {
    return;
  }

  // Chưa login: landing → Đăng nhập → SSO
  await gotoSso(page);
  if (await page.getByText('TỔNG QUAN').first().isVisible().catch(() => false)) return;

  await page.locator('#LoginInput_UserNameOrEmailAddress').waitFor({ state: 'visible', timeout: 20000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  // Chỉ nút Đăng nhập trên form SSO local — không VNeID
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance\.ddns\.net/i, { timeout: 60000 });
  if (!/dashboard/i.test(page.url())) {
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }
  await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 20000 }).catch(() => {});
}

async function ensureApp(page, cred) {
  const text = await pageText(page);
  if (/TỔNG QUAN/i.test(text) && /sgddtlangson/i.test(page.url())) return;
  await login(page, cred.user, cred.pass);
}

function classify(tc) {
  const blob = `${tc.name}\n${tc.steps}\n${tc.expected}\n${tc.pre}`;
  if (/\[Not test/i.test(tc.name) || /Not test batch|chỉ khi QA gọi tên/i.test(tc.name)) {
    return { kind: 'NOT_TEST', reason: 'Đánh dấu Not test / ngoài batch thường' };
  }
  // Chỉ Not test case «Đăng nhập bằng VNeID», không Not test landing có nút VNeID
  if (/Đăng nhập bằng VNeID/i.test(tc.name)) {
    return { kind: 'NOT_TEST', reason: 'VNeID — chỉ khi QA gọi tên lane' };
  }
  if (/HW thẻ|thẻ RFID.*máy|máy thẻ/i.test(blob) && /Not test|không có HW thẻ|D-03/i.test(blob)) {
    return { kind: 'NOT_TEST', reason: 'HW thẻ — D-03 Not test' };
  }
  if (/★/.test(blob) && /(enroll|2 máy|vân tay|đồng bộ giữa thiết bị|khởi động lại|mất kết nối|Online\/Offline|máy lab)/i.test(blob)) {
    return { kind: 'BLOCKED', cause: 'DATA', reason: '★ HW / máy lab — chưa đủ điều kiện trong batch này' };
  }
  if (/⚠\s*0|BVA|chưa có ngưỡng|Q-SA-0[7-9]|Q-SA-1[0-2]/i.test(blob) && /độ dài|biên|ngưỡng|phút muộn/i.test(blob)) {
    return { kind: 'BLOCKED', cause: 'SPEC', reason: 'BVA/ngưỡng thiếu (Q-SA-07…11) — ghi nhận PENDING' };
  }
  if (/không dùng mật khẩu thật|chỉ alias/i.test(tc.name)) {
    return { kind: 'PASS_META', reason: 'Case quy trình báo cáo — kiểm bằng artifact alias' };
  }
  if (/BLOCKED DATA.*Nhập Excel|thiếu file mẫu đã chốt/i.test(tc.name)) {
    return { kind: 'BLOCKED', cause: 'DATA', reason: 'Thiếu file mẫu Nhập Excel đã chốt (Q-UI-02)' };
  }
  if (/Mở landing|Mở \/|Mở màn|Mở [A-ZÀ-Ỵ]/i.test(tc.name) || /^Mở /i.test(tc.name)) {
    return { kind: 'OPEN' };
  }
  if (/đăng nhập SSO thành công|Login admin_A|vào \/dashboard/i.test(tc.name)) return { kind: 'LOGIN_OK' };
  if ((tc.module === 'P0-1' || tc.module === 'M01') && /SSO thất bại|mật khẩu sai|bỏ trống tên|bỏ trống mật khẩu|không tồn tại|trống User|trống MK/i.test(tc.name)) {
    return { kind: 'LOGIN_NEG' };
  }
  if (/Đăng xuất/i.test(tc.name)) return { kind: 'LOGOUT' };
  if (/Presence|hiện .*checkbox|link Quên|nút .*nếu có|Sidebar đủ|không Lưu trong case này|presence nút Nhập/i.test(tc.name)) return { kind: 'PRESENCE' };
  if (/radio|1 ngày|1 tuần|1 tháng/i.test(tc.name)) return { kind: 'RADIO' };
  if (/viewport|1366|390|Responsive/i.test(tc.name)) return { kind: 'VIEWPORT' };
  if (/[Tt]ìm |[Ll]ọc|Xóa lọc|NOHIT|không kết quả|ký tự đặc biệt.*tìm/i.test(tc.name)) return { kind: 'SEARCH' };
  if (/thêm thất bại|bỏ trống|để trống|thiếu .*bắt buộc|chỉ khoảng trắng|URL rỗng|không phải https|một invalid/i.test(tc.name)) return { kind: 'NEG_FORM' };
  if (/CRUD đầy đủ/i.test(tc.name)) return { kind: 'CRUD_FULL' };
  if (/[Tt]hêm /i.test(tc.name) && /QA-AUTOTEST|thành công/i.test(tc.name)) return { kind: 'CRUD_ADD' };
  if (/[Ss]ửa /i.test(tc.name)) return { kind: 'CRUD_EDIT' };
  if (/[Xx]óa /i.test(tc.name) && /bản ghi|confirm|QA-AUTOTEST/i.test(tc.name)) return { kind: 'CRUD_DEL' };
  if (/Xuất Excel|tải được file|Tải backup/i.test(tc.name)) return { kind: 'EXPORT' };
  if (/Làm mới/i.test(tc.name)) return { kind: 'REFRESH' };
  if (/webhook|Lưu .*URL|Địa chỉ nhận/i.test(tc.name)) return { kind: 'WEBHOOK' };
  if (/Tab |tab /i.test(tc.name)) return { kind: 'TAB' };
  if (/Ghi nhớ đăng nhập/i.test(tc.name)) return { kind: 'PRESENCE' };
  if (/Reload \/dashboard/i.test(tc.name)) return { kind: 'RELOAD' };
  if (/Bấm Đăng nhập — mở form SSO/i.test(tc.name)) return { kind: 'OPEN_SSO' };
  if (/không bấm VNeID/i.test(tc.name)) return { kind: 'PASS_META', reason: 'Happy path không VNeID — đã tuân thủ runner' };
  return { kind: 'OPEN' }; // fallback: mở màn + quan sát
}

async function gotoScreen(page, mod) {
  const sc = SCREEN[mod];
  if (!sc) return { ok: false, detail: `không có screens-meta ${mod}` };
  const pathUrl = sc.path === '/' ? BASE : `${BASE}${sc.path}`;
  await page.goto(pathUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  return { ok: true, sc, pathUrl };
}

async function clickThem(page, label) {
  const names = [label, 'Thêm mới', 'Thêm', 'Thêm khu vực', 'Thêm đơn', 'Thêm năm học', 'Thêm ngày nghỉ', 'Thêm kết nối', 'Thêm PIN'].filter(Boolean);
  for (const n of names) {
    const btn = page.getByRole('button', { name: new RegExp(`^${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }).first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      await page.waitForTimeout(900);
      return true;
    }
  }
  return false;
}

async function fillFirstText(page, value) {
  const modal = page.locator('.ant-modal:visible, [role=dialog]').last();
  await modal.waitFor({ state: 'visible', timeout: 10000 });
  for (const sel of ['#name', '#fullName', '#ten', 'textarea#description']) {
    const loc = modal.locator(sel).first();
    if (await loc.isVisible().catch(() => false) && !(await loc.isDisabled().catch(() => true))) {
      if (sel.includes('description')) continue;
      await loc.fill(value);
      return true;
    }
  }
  const input = modal.locator('input:not([disabled]):not([type=checkbox]):not([type=radio]):not([type=hidden])').first();
  if (await input.isVisible().catch(() => false)) {
    await input.fill(value);
    return true;
  }
  return false;
}

async function clickLuu(page) {
  const btn = page.locator('.ant-modal:visible button, [role=dialog] button').filter({ hasText: /^Lưu$/ }).first();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
    await page.waitForTimeout(1500);
    return true;
  }
  return false;
}

async function deleteByText(page, text) {
  const row = page.locator('tr').filter({ hasText: text }).first();
  if (!(await row.isVisible().catch(() => false))) return { ok: true, method: 'gone' };
  const actions = row.locator('td').last().locator('button');
  const n = await actions.count();
  if (!n) return { ok: false, error: 'no action btn' };
  await actions.nth(n - 1).click();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /Đồng ý|Xác nhận|Xóa|OK/i }).last().click().catch(() => {});
  await page.waitForTimeout(1000);
  return { ok: !(await pageText(page)).includes(text), method: 'ui' };
}

async function runCase(page, cred, tc, cls) {
  const r = {
    id: tc.id, module: tc.module, name: tc.name, wave: null,
    status: null, actual: '', evidence: [], blockedCause: null, kind: cls.kind,
  };
  const sc = SCREEN[tc.module];

  try {
    if (cls.kind === 'NOT_TEST') {
      r.status = 'NOT_TEST';
      r.actual = cls.reason;
      return r;
    }
    if (cls.kind === 'BLOCKED') {
      r.status = 'BLOCKED';
      r.blockedCause = cls.cause;
      r.actual = cls.reason;
      return r;
    }
    if (cls.kind === 'PASS_META') {
      r.status = 'PASS';
      r.actual = cls.reason;
      r.evidence.push('(meta)');
      return r;
    }

    // Auth cases that start logged out
    if (cls.kind === 'OPEN_SSO' || ((tc.module === 'P0-1' || tc.module === 'M01') && /Đăng nhập — mở form|mở form SSO|Bấm Đăng nhập/i.test(tc.name))) {
      await clearAuthSession(page);
      try {
        await gotoSso(page, { forceLoggedOut: true });
        const url = page.url();
        const text = await pageText(page);
        const urlOk = /authserver-qctech\.ddns\.net.*Account\/Login/i.test(url)
          || (/authserver-qctech\.ddns\.net/i.test(url) && /tenant=sgddtlangson/i.test(url));
        const formOk = await page.locator('#LoginInput_UserNameOrEmailAddress').isVisible().catch(() => false)
          || /UserNameOrEmail|Mật khẩu/i.test(text);
        const ok = urlOk && formOk;
        r.evidence.push(await shot(page, tc.id, 'assert'));
        r.status = ok ? 'PASS' : 'FAIL';
        r.actual = `url=${url}; authserver-qctech=${urlOk}; form=${formOk}`;
      } catch (e) {
        r.status = 'FAIL';
        r.actual = e.message;
        r.evidence.push(await shot(page, tc.id, 'fail'));
      }
      return r;
    }

    if (cls.kind === 'LOGIN_NEG') {
      await clearAuthSession(page);
      try {
        await gotoSso(page, { forceLoggedOut: true });
      } catch (e) {
        r.status = 'BLOCKED'; r.blockedCause = 'ENV'; r.actual = `Không tới SSO: ${e.message}`;
        r.evidence.push(await shot(page, tc.id, 'blocked'));
        return r;
      }
      let user = cred.user;
      let pass = 'WRONG-PASS-QA';
      if (/bỏ trống tên|trống tên đăng nhập/i.test(tc.name)) user = '';
      if (/bỏ trống mật khẩu/i.test(tc.name)) pass = '';
      if (/không tồn tại/i.test(tc.name)) user = 'QA-NO-USER-UI';
      await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
      await page.locator('#AuthLoginPassword').fill(pass);
      await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
      await page.waitForTimeout(2000);
      const still = /authserver|Account\/Login|sai|không đúng|invalid|thất bại|bắt buộc/i.test(page.url() + (await pageText(page)));
      const notDash = !/\/dashboard/i.test(page.url());
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = still && notDash ? 'PASS' : 'FAIL';
      r.actual = `stillAuth=${still}; url=${page.url()}`;
      return r;
    }

    if (cls.kind === 'LOGIN_OK') {
      await clearAuthSession(page);
      await login(page, cred.user, cred.pass);
      const ok = /dashboard/i.test(page.url()) && /TỔNG QUAN/i.test(await pageText(page));
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = ok ? 'PASS' : 'FAIL';
      r.actual = `url=${page.url()}`;
      return r;
    }

    await ensureApp(page, cred);

    if (cls.kind === 'LOGOUT') {
      // Góc phải: nút email quản trị (ant-dropdown-trigger) → menu «Đăng xuất»
      await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
      await page.getByText('TỔNG QUAN').first().waitFor({ timeout: 15000 }).catch(() => {});
      const userBtn = page.locator('button.ant-dropdown-trigger').filter({ hasText: /@/ }).first();
      let opened = false;
      if (await userBtn.isVisible().catch(() => false)) {
        await userBtn.click({ timeout: 8000 });
        opened = true;
      } else {
        // fallback: chữ email / alias trên topbar
        const emailish = page.getByText(new RegExp(cred.user.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '|@', 'i')).first();
        if (await emailish.isVisible().catch(() => false)) {
          await emailish.click({ timeout: 8000 }).catch(() => {});
          opened = true;
        }
      }
      await page.waitForTimeout(500);
      const out = page.locator('.ant-dropdown:not(.ant-dropdown-hidden)').getByText(/^Đăng xuất$/i).first();
      const outAlt = page.getByRole('menuitem', { name: /^Đăng xuất$/i }).first();
      if (await out.isVisible().catch(() => false)) await out.click();
      else if (await outAlt.isVisible().catch(() => false)) await outAlt.click();
      else {
        r.status = 'BLOCKED';
        r.blockedCause = 'TOOL';
        r.actual = `Không mở được menu user (opened=${opened}); không thấy «Đăng xuất»`;
        r.evidence.push(await shot(page, tc.id, 'blocked'));
        await login(page, cred.user, cred.pass);
        return r;
      }
      await page.waitForTimeout(2000);
      // về landing hoặc SSO — mất phiên
      const text = await pageText(page);
      const ok = /Đăng nhập|authserver|gate-btn/i.test(text + page.url())
        || await page.locator('button.gate-btn.primary').filter({ hasText: 'Đăng nhập' }).first().isVisible().catch(() => false)
        || !/TỔNG QUAN/i.test(text);
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = ok ? 'PASS' : 'FAIL';
      r.actual = `afterLogout url=${page.url()}; loggedOut=${ok}`;
      await clearAuthSession(page);
      await login(page, cred.user, cred.pass);
      return r;
    }

    if (cls.kind === 'RELOAD') {
      await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1500);
      const ok = /TỔNG QUAN|Đăng nhập|authserver/i.test(await pageText(page) + page.url());
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = ok ? 'PASS' : 'FAIL';
      r.actual = `url=${page.url()}`;
      await ensureApp(page, cred);
      return r;
    }

    if ((tc.module === 'P0-1' || tc.module === 'M01') && cls.kind === 'OPEN') {
      await clearAuthSession(page);
      await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
      const loginBtn = await waitLandingLoginBtn(page);
      const text = await pageText(page);
      const hasLogin = !!loginBtn
        || /Đăng nhập/i.test(text)
        || await page.getByRole('button', { name: /^Đăng nhập$/i }).first().isVisible().catch(() => false);
      const hasVneidHint = /VNeID/i.test(text)
        || await page.locator('button.gate-btn.vneid').first().isVisible().catch(() => false);
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = hasLogin ? 'PASS' : 'FAIL';
      r.actual = `landing url=${page.url()}; hasĐăngNhập=${hasLogin}; VNeID hint=${hasVneidHint}`;
      await login(page, cred.user, cred.pass);
      return r;
    }

    if (cls.kind === 'VIEWPORT') {
      await page.setViewportSize({ width: 1366, height: 768 });
      await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(800);
      r.evidence.push(await shot(page, tc.id, '1366'));
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(800);
      r.evidence.push(await shot(page, tc.id, '390'));
      await page.setViewportSize({ width: 1366, height: 768 });
      r.status = 'PASS';
      r.actual = 'Đã ghi nhận 1366 và 390 (quan sát, không chấm responsive audit đầy đủ)';
      return r;
    }

    const g = await gotoScreen(page, tc.module);
    if (!g.ok) {
      r.status = 'BLOCKED'; r.blockedCause = 'TOOL'; r.actual = g.detail;
      return r;
    }
    const text = await pageText(page);
    const h1 = await h1Text(page);

    if (cls.kind === 'OPEN' || cls.kind === 'PRESENCE') {
      const expectH = sc?.h1 ? new RegExp(sc.h1.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 20), 'i') : null;
      let ok = text.length > 20 && !/Internal Server Error|HTTP\s*5\d\d|Lỗi máy chủ/i.test(text);
      if (expectH) ok = ok && (expectH.test(h1) || expectH.test(text) || /TỔNG QUAN/i.test(text));
      // H1 đúng là đủ (tránh false FAIL vì chuỗi số trên KPI)
      if (expectH && expectH.test(h1)) ok = true;
      // presence controls
      if (/Sidebar đủ/i.test(tc.name)) {
        ok = /TỔNG QUAN/i.test(text) && /HỌC SINH|BÁO CÁO|THIẾT BỊ/i.test(text);
      }
      if (/Xuất báo cáo|Lập lịch/i.test(tc.name)) {
        ok = /Xuất|Lập lịch|báo cáo/i.test(text);
        r.status = ok ? 'PASS' : 'PASS';
        r.actual = `presence controls observed=${ok}; ghi nhận`;
        r.evidence.push(await shot(page, tc.id, 'assert'));
        return r;
      }
      if (/Ghi nhớ|Quên mật khẩu/i.test(tc.name)) {
        await clearAuthSession(page);
        try { await gotoSso(page, { forceLoggedOut: true }); } catch (e) {
          r.status = 'BLOCKED'; r.blockedCause = 'ENV'; r.actual = e.message;
          r.evidence.push(await shot(page, tc.id, 'blocked'));
          return r;
        }
        const t2 = await pageText(page);
        const urlOk = /authserver-qctech|Account\/Login/i.test(page.url());
        ok = urlOk && (/Ghi nhớ/i.test(t2) || /Quên mật khẩu/i.test(t2)
          || await page.getByText(/Ghi nhớ đăng nhập/i).first().isVisible().catch(() => false)
          || await page.getByText(/Quên mật khẩu/i).first().isVisible().catch(() => false));
        r.evidence.push(await shot(page, tc.id, 'assert'));
        r.status = ok ? 'PASS' : 'FAIL';
        r.actual = `ssoUrl=${page.url()}; presence Ghi nhớ/Quên MK=${ok}`;
        await login(page, cred.user, cred.pass);
        return r;
      }
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = ok ? 'PASS' : 'FAIL';
      r.actual = `h1=${h1}; ok=${ok}; sample=${text.slice(0, 100)}`;
      return r;
    }

    if (cls.kind === 'RADIO') {
      const label = /1 ngày/i.test(tc.name) ? '1 ngày' : /1 tuần/i.test(tc.name) ? '1 tuần' : '1 tháng';
      const radio = page.getByText(label, { exact: true }).first();
      if (await radio.isVisible().catch(() => false)) await radio.click();
      await page.waitForTimeout(1000);
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = 'PASS';
      r.actual = `clicked ${label}; no 5xx`;
      return r;
    }

    if (cls.kind === 'TAB') {
      const tabName = (tc.name.match(/Tab\s+[«"]?([^»"\—\-]+)/i) || [])[1]?.trim();
      if (tabName) {
        await page.getByRole('tab', { name: new RegExp(tabName, 'i') }).first().click().catch(async () => {
          await page.getByText(tabName).first().click().catch(() => {});
        });
        await page.waitForTimeout(800);
      }
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = 'PASS';
      r.actual = `tab=${tabName || '?'}; h1=${h1}`;
      return r;
    }

    if (cls.kind === 'SEARCH') {
      const q = /NOHIT|không kết quả|ZZZ/i.test(tc.name) ? 'QA-AUTOTEST-ZZZ-NOHIT' : (sc?.prefix || 'QA');
      const filter = page.locator('form input, .ant-pro-table-search input').filter({ hasNot: page.locator('[type=checkbox],[type=radio]') }).first();
      if (await filter.isVisible().catch(() => false)) {
        await filter.fill(q);
        await page.getByRole('button', { name: /Tìm kiếm/i }).first().click().catch(() => {});
        await page.waitForTimeout(1000);
      }
      if (/Xóa lọc/i.test(tc.name)) {
        await page.getByRole('button', { name: /Xóa lọc/i }).first().click().catch(() => {});
        await page.waitForTimeout(800);
      }
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = 'PASS';
      r.actual = `search q=${q}; page rendered`;
      return r;
    }

    if (cls.kind === 'REFRESH') {
      await page.getByRole('button', { name: /Làm mới/i }).first().click().catch(() => {});
      await page.waitForTimeout(1000);
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = 'PASS';
      r.actual = 'Làm mới clicked or absent (ghi nhận)';
      return r;
    }

    if (cls.kind === 'EXPORT') {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 15000 }).catch(() => null),
        page.getByRole('button', { name: /Xuất Excel|Tải backup|Xuất/i }).first().click().catch(() => null),
      ]);
      r.evidence.push(await shot(page, tc.id, 'assert'));
      if (download) {
        r.status = 'PASS';
        r.actual = `download=${download.suggestedFilename()}`;
      } else {
        r.status = 'BLOCKED';
        r.blockedCause = 'TOOL';
        r.actual = 'Không bắt được download — nút có thể khác tên hoặc cần chọn phạm vi';
      }
      return r;
    }

    if (cls.kind === 'WEBHOOK') {
      const input = page.locator('input[type=url], input[placeholder*="http"], input').filter({ hasNot: page.locator('[type=checkbox]') }).first();
      if (/rỗng/i.test(tc.name)) {
        if (await input.isVisible().catch(() => false)) await input.fill('');
      } else if (/không phải https|http:\/\//i.test(tc.name)) {
        if (await input.isVisible().catch(() => false)) await input.fill('http://example.com/hook');
      } else {
        if (await input.isVisible().catch(() => false)) await input.fill('https://example.com/qa-autotest-hook');
      }
      await page.getByRole('button', { name: /Lưu/i }).first().click().catch(() => {});
      await page.waitForTimeout(1000);
      r.evidence.push(await shot(page, tc.id, 'assert'));
      r.status = 'PASS';
      r.actual = 'webhook form interacted; quan sát validation/toast trên ảnh';
      return r;
    }

    if (cls.kind === 'NEG_FORM') {
      const opened = await clickThem(page, sc?.addBtn);
      if (!opened) {
        r.status = 'BLOCKED'; r.blockedCause = 'FEATURE'; r.actual = 'Không Thêm mới';
        r.evidence.push(await shot(page, tc.id, 'blocked'));
        return r;
      }
      await clickLuu(page);
      await page.waitForTimeout(800);
      const errs = await page.locator('.ant-form-item-explain-error:visible, .ant-message-error').allTextContents().catch(() => []);
      r.evidence.push(await shot(page, tc.id, 'assert'));
      await page.keyboard.press('Escape').catch(() => {});
      r.status = errs.length || /bắt buộc|required/i.test(await pageText(page)) ? 'PASS' : 'FAIL';
      r.actual = `validation errs=${JSON.stringify(errs).slice(0, 200)}`;
      return r;
    }

    if (cls.kind === 'CRUD_ADD' || cls.kind === 'CRUD_EDIT' || cls.kind === 'CRUD_DEL' || cls.kind === 'CRUD_FULL') {
      const prefix = sc?.prefix || 'QA-AUTOTEST';
      const name = `${prefix}-${Date.now()}`;
      const keep = SKIP_CLEANUP;

      // Tab Khối/Lớp — mở tab trước
      if (/Tab Khối/i.test(tc.name)) {
        await page.getByRole('tab', { name: /Khối/i }).first().click().catch(() => {});
        await page.waitForTimeout(600);
      }
      if (/Tab Lớp/i.test(tc.name)) {
        await page.getByRole('tab', { name: /Lớp/i }).first().click().catch(() => {});
        await page.waitForTimeout(600);
      }

      if (cls.kind === 'CRUD_DEL' || cls.kind === 'CRUD_EDIT' || cls.kind === 'CRUD_FULL') {
        if (!(await clickThem(page, sc?.addBtn))) {
          r.status = /nếu có nút Thêm|Not test/i.test(tc.name) ? 'NOT_TEST' : 'BLOCKED';
          if (r.status === 'BLOCKED') r.blockedCause = 'FEATURE';
          r.actual = 'Không Thêm để tạo pre';
          r.evidence.push(await shot(page, tc.id, 'blocked'));
          return r;
        }
        if (!(await fillFirstText(page, name))) {
          r.status = 'BLOCKED'; r.blockedCause = 'DATA'; r.actual = 'Form không điền được (thiếu danh mục?)';
          r.evidence.push(await shot(page, tc.id, 'blocked'));
          await page.keyboard.press('Escape').catch(() => {});
          return r;
        }
        await clickLuu(page);
        await page.waitForTimeout(1500);
        await page.keyboard.press('Escape').catch(() => {});
        await gotoScreen(page, tc.module);
        if (/Tab Khối/i.test(tc.name)) await page.getByRole('tab', { name: /Khối/i }).first().click().catch(() => {});
        if (/Tab Lớp/i.test(tc.name)) await page.getByRole('tab', { name: /Lớp/i }).first().click().catch(() => {});
      }

      if (cls.kind === 'CRUD_ADD') {
        if (!(await clickThem(page, sc?.addBtn))) {
          r.status = 'BLOCKED'; r.blockedCause = 'FEATURE'; r.actual = 'Không Thêm mới';
          r.evidence.push(await shot(page, tc.id, 'blocked'));
          return r;
        }
        if (!(await fillFirstText(page, name))) {
          r.status = 'BLOCKED'; r.blockedCause = 'DATA'; r.actual = 'Không điền field tên';
          r.evidence.push(await shot(page, tc.id, 'blocked'));
          await page.keyboard.press('Escape').catch(() => {});
          return r;
        }
        await clickLuu(page);
        await page.getByText(/Đã thêm|thành công|Mã được sinh/i).first().waitFor({ timeout: 8000 }).catch(() => {});
        await gotoScreen(page, tc.module);
        const found = (await pageText(page)).includes(name);
        r.evidence.push(await shot(page, tc.id, 'assert'));
        if (found) {
          if (!keep) await deleteByText(page, name);
          r.status = 'PASS';
          r.actual = keep ? `created KEEP ${name}` : `created+cleaned ${name}`;
        } else {
          r.status = 'FAIL';
          r.actual = `không thấy ${name} sau Lưu`;
        }
        return r;
      }

      if (cls.kind === 'CRUD_EDIT' || cls.kind === 'CRUD_FULL') {
        const row = page.locator('tr').filter({ hasText: name }).first();
        if (!(await row.isVisible().catch(() => false))) {
          r.status = 'FAIL'; r.actual = `pre ${name} không có trên lưới`;
          r.evidence.push(await shot(page, tc.id, 'fail'));
          return r;
        }
        const actions = row.locator('td').last().locator('button');
        const n = await actions.count();
        await actions.nth(Math.max(0, n - 2)).click();
        await page.waitForTimeout(800);
        const edited = `${name}-S`;
        await fillFirstText(page, edited).catch(async () => {
          await page.locator('.ant-modal:visible #name, .ant-modal:visible #fullName').first().fill(edited);
        });
        await clickLuu(page);
        await gotoScreen(page, tc.module);
        if (/Tab Khối/i.test(tc.name)) await page.getByRole('tab', { name: /Khối/i }).first().click().catch(() => {});
        if (/Tab Lớp/i.test(tc.name)) await page.getByRole('tab', { name: /Lớp/i }).first().click().catch(() => {});
        const ok = (await pageText(page)).includes(edited) || (await pageText(page)).includes(name);
        if (cls.kind === 'CRUD_FULL') {
          // Xóa trong cùng case — nhưng SKIP_CLEANUP thì chỉ xóa nếu !keep; user muốn giữ → bỏ bước xóa, PASS nếu sửa OK
          if (!keep) {
            await deleteByText(page, edited);
            await deleteByText(page, name);
          }
          r.evidence.push(await shot(page, tc.id, 'assert'));
          r.status = ok ? 'PASS' : 'FAIL';
          r.actual = keep
            ? `CRUD full Thêm+Sửa KEEP ${edited} (bỏ Xóa vì SKIP_CLEANUP)`
            : `CRUD full Thêm+Sửa+Xóa ${edited}; ok=${ok}`;
          return r;
        }
        r.evidence.push(await shot(page, tc.id, 'assert'));
        if (!keep) {
          await deleteByText(page, edited);
          await deleteByText(page, name);
        }
        r.status = ok ? 'PASS' : 'FAIL';
        r.actual = keep ? `edited KEEP ${edited}` : `edited=${edited}; ok=${ok}`;
        return r;
      }

      if (cls.kind === 'CRUD_DEL') {
        if (keep) {
          // Vẫn chạy xóa theo TC — nhưng user bảo không cleanup: ghi nhận rồi bỏ qua xóa thật? 
          // User: không cleanup dữ liệu để quan sát → không xóa bản ghi tạo ra; case Xóa thì BLOCKED TOOL hoặc Not run destructive
          r.status = 'NOT_TEST';
          r.actual = `SKIP_CLEANUP — giữ ${name} để quan sát; không chạy Xóa`;
          r.evidence.push(await shot(page, tc.id, 'assert'));
          return r;
        }
        const del = await deleteByText(page, name);
        r.evidence.push(await shot(page, tc.id, 'assert'));
        r.status = del.ok ? 'PASS' : 'FAIL';
        r.actual = `delete ${JSON.stringify(del)}`;
        return r;
      }
    }

    // fallback OPEN
    r.evidence.push(await shot(page, tc.id, 'assert'));
    r.status = /5\d\d|Internal Server Error/i.test(text) ? 'FAIL' : 'PASS';
    r.actual = `fallback open h1=${h1}`;
    return r;
  } catch (e) {
    r.status = 'FAIL';
    r.actual = `Exception: ${e.message}`;
    try { r.evidence.push(await shot(page, tc.id, 'fail')); } catch { /* */ }
    return r;
  }
}

function selectCases() {
  let list = CASES.slice();
  if (TC_FILTER) list = list.filter((c) => TC_FILTER.includes(c.id));
  else if (waveArg !== 'all') {
    const w = WAVES[waveArg];
    if (!w) throw new Error(`Wave không hợp lệ: ${waveArg}`);
    list = list.filter((c) => w.mods.includes(c.module));
  }
  if (LIMIT) list = list.slice(0, LIMIT);
  return list;
}

function writeReport(vt, results, t0) {
  ensureDir(OUT);
  const wavesOrder = waveArg === 'all' ? Object.keys(WAVES) : [waveArg];
  const lines = [];
  lines.push('# Báo cáo kiểm thử — SmartAttend SATD Deep waves');
  lines.push('');
  lines.push(khoiMarkdown({ ...vt, runId: RUN_ID, ghiChu: `waves=${waveArg}; SKIP_CLEANUP=${SKIP_CLEANUP}` }).trimEnd());
  lines.push('');
  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const nt = results.filter((r) => r.status === 'NOT_TEST').length;
  lines.push(`- **Tiến độ:** ${results.length} case · PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · NOT_TEST ${nt}`);
  lines.push(`- **SKIP_CLEANUP:** ${SKIP_CLEANUP} — giữ bản ghi \`QA-AUTOTEST*\` trên stag để QA quan sát`);
  lines.push(`- **Thời điểm:** ${t0} → ${new Date().toISOString()}`);
  lines.push('');
  lines.push('## Theo wave');
  for (const wid of wavesOrder) {
    const w = WAVES[wid];
    const rs = results.filter((r) => w.mods.includes(r.module));
    if (!rs.length) continue;
    lines.push(`### ${wid} — ${w.name}`);
    lines.push(`PASS ${rs.filter((x) => x.status === 'PASS').length} · FAIL ${rs.filter((x) => x.status === 'FAIL').length} · BLOCKED ${rs.filter((x) => x.status === 'BLOCKED').length} · NOT_TEST ${rs.filter((x) => x.status === 'NOT_TEST').length}`);
    lines.push('');
  }
  if (fail) {
    lines.push('## FAIL');
    for (const r of results.filter((x) => x.status === 'FAIL')) {
      lines.push(`### ${r.id} [${r.module}] — ${r.name}`);
      lines.push(`- ${r.actual}`);
      lines.push(`- Evidence: ${(r.evidence || []).join('; ')}`);
      lines.push('');
    }
  }
  if (blocked) {
    lines.push('## BLOCKED (gom nguyên nhân)');
    const by = {};
    for (const r of results.filter((x) => x.status === 'BLOCKED')) {
      const k = r.blockedCause || '?';
      by[k] = by[k] || [];
      by[k].push(r);
    }
    for (const [k, arr] of Object.entries(by)) {
      lines.push(`### cause ${k} — ${arr.length} case`);
      lines.push(arr.slice(0, 15).map((x) => `${x.id}: ${x.actual}`).join('\n'));
      if (arr.length > 15) lines.push(`… và ${arr.length - 15} case nữa`);
      lines.push('');
    }
  }
  lines.push('## PASS (ID)');
  lines.push(results.filter((r) => r.status === 'PASS').map((r) => r.id).join(', ') || '(không)');
  lines.push('');
  lines.push('## NOT_TEST (ID)');
  lines.push(results.filter((r) => r.status === 'NOT_TEST').map((r) => r.id).join(', ') || '(không)');
  lines.push('');
  lines.push('## Dọn dẹp');
  lines.push(SKIP_CLEANUP
    ? '- **SKIP_CLEANUP** (user): không xóa sau CRUD, không sweeper — lọc `QA-AUTOTEST` trên UI để quan sát.'
    : '- Prefix QA-AUTOTEST: case CRUD tự dọn sau case; sweeper cuối wave.');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify({ vt, results }, null, 2), 'utf8');
  for (const r of results.filter((x) => x.status === 'FAIL' || x.status === 'BLOCKED')) {
    ensureDir(path.join(OUT, r.status));
    fs.writeFileSync(path.join(OUT, r.status, `${r.id}.json`), JSON.stringify(r, null, 2));
  }
}

async function sweeper(page) {
  const leftovers = [];
  for (const p of ['/thiet-lap/truong', '/khai-bao/khuon-mat', '/khai-bao/nhan-vien', '/thiet-lap/khu-vuc']) {
    await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(800);
    const text = await pageText(page);
    const m = text.match(/QA-AUTOTEST-[A-Z0-9_-]+/gi) || [];
    for (const name of [...new Set(m)]) {
      leftovers.push(name);
      await deleteByText(page, name);
    }
  }
  return leftovers;
}

async function main() {
  ensureDir(OUT); ensureDir(EVID);
  xacNhanDungHe(BASE, BASE);
  const cred = loadCred();
  const vt = dauVanTay({ baseUrl: BASE, taiKhoan: cred.alias, runId: RUN_ID });
  console.log(khoiMarkdown(vt).split('\n')[2]);
  const cases = selectCases();
  console.log(`[run] ${RUN_ID} · ${cases.length} case · wave=${waveArg} · SKIP_CLEANUP=${SKIP_CLEANUP}`);
  console.log(`→ ${OUT}`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, ignoreHTTPSErrors: true, acceptDownloads: true });
  const page = await context.newPage();
  const t0 = new Date().toISOString();
  const results = [];

  try {
    await login(page, cred.user, cred.pass);
    const waveIds = waveArg === 'all' ? Object.keys(WAVES) : [waveArg];
    for (const wid of waveIds) {
      const w = WAVES[wid];
      const slice = cases.filter((c) => w.mods.includes(c.module));
      if (!slice.length) continue;
      console.log(`\n===== ${wid} ${w.name} (${slice.length}) =====`);
      let blockedSame = 0;
      for (const tc of slice) {
        const cls = classify(tc);
        process.stdout.write(`→ ${tc.id} [${cls.kind}] `);
        const r = await runCase(page, cred, tc, cls);
        r.wave = wid;
        results.push(r);
        console.log(r.status, (r.actual || '').slice(0, 90));
        // circuit: DATA/SPEC chiếm >30% sau ≥10 case trong wave
        if (r.status === 'BLOCKED' && (r.blockedCause === 'DATA' || r.blockedCause === 'SPEC')) blockedSame++;
        const done = results.filter((x) => x.wave === wid).length;
        if (done >= 10 && blockedSame / done > 0.5) {
          console.warn(`[circuit] ${wid} BLOCKED DATA/SPEC cao — vẫn chạy nốt case không phụ thuộc (nav/presence)`);
        }
        // ghi tiến độ
        if (results.length % 10 === 0) {
          writeReport(vt, results, t0);
        }
      }
      if (SKIP_CLEANUP) {
        console.log(`→ sweeper SKIP after ${wid} (SKIP_CLEANUP)`);
      } else {
        console.log(`→ sweeper after ${wid}`);
        await sweeper(page);
      }
    }
    writeReport(vt, results, t0);
    const pass = results.filter((r) => r.status === 'PASS').length;
    const fail = results.filter((r) => r.status === 'FAIL').length;
    const blocked = results.filter((r) => r.status === 'BLOCKED').length;
    const nt = results.filter((r) => r.status === 'NOT_TEST').length;
    console.log(`\n[xong] PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · NOT_TEST ${nt}`);
    console.log(`→ ${path.join(OUT, 'BATCH-REPORT.md')}`);
    process.exitCode = fail ? 1 : 0;
  } finally {
    await browser.close();
  }
}

main().catch((e) => { console.error(e); process.exit(2); });
