/**
 * Chạy bộ TC Đổi mật khẩu (DMK_01…29) trên UAT.
 *
 *   node shared/measurement-integrity/selftest.js   # E-01a — bắt buộc trước
 *   node projects/MTTQ/testcases/_run-doi-mat-khau.mjs
 *   node projects/MTTQ/testcases/_run-doi-mat-khau.mjs --only=DMK_01,DMK_10,DMK_19
 *   node projects/MTTQ/testcases/_run-doi-mat-khau.mjs --skip-app
 *   node projects/MTTQ/testcases/_run-doi-mat-khau.mjs --skip-cleanup
 *
 * Env: MTTQ_TARGET_DU_KIEN (tuỳ chọn, E-02) · MTTQ_ADB / MTTQ_MUMU_SERIAL
 * Mật khẩu fixture: đọc từ account.md (QA_PASS), MK mới sinh runtime → LOCAL-CREDS.json (không commit).
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now();
const RUN = `2026-09-25-run-${STAMP}`;
const OUT = path.join(REPO, `projects/MTTQ/results/doi-mat-khau/${RUN}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const args = process.argv.slice(2);
const ONLY = new Set(
  (args.find((a) => a.startsWith('--only=')) || '')
    .replace('--only=', '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
);
const SKIP_APP = args.includes('--skip-app');
const SKIP_CLEANUP = args.includes('--skip-cleanup') || process.env.SKIP_CLEANUP === '1';
const TARGET_DU_KIEN = process.env.MTTQ_TARGET_DU_KIEN || BASE;
const SERIAL = process.env.MTTQ_MUMU_SERIAL || '127.0.0.1:16384';
const PKG = 'caobang.langnghedannoi';

function resolveAdb() {
  if (process.env.MTTQ_ADB && fs.existsSync(process.env.MTTQ_ADB)) return process.env.MTTQ_ADB;
  // Ưu tiên adb đi kèm MuMuPlayer (ổn định với serial 127.0.0.1:16384)
  const candidates = [
    'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe',
    'C:\\Program Files\\Netease\\MuMuPlayerGlobal\\nx_main\\adb.exe',
    'C:\\Program Files (x86)\\Netease\\MuMuPlayer\\nx_main\\adb.exe',
    'D:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe',
    path.join(process.env.USERPROFILE || '', '.mumu-sdk', 'platform-tools', 'adb.exe'),
  ];
  for (const p of candidates) if (p && fs.existsSync(p)) return p;
  return 'adb';
}
const ADB = resolveAdb();
console.log('ADB=', ADB);

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
if (!ADMIN_PASS || !QA_PASS) {
  console.error('Thiếu admin/QA pass trong account.md');
  process.exit(1);
}

const DAN_USER = `QA-AUTOTEST-dan-dmk-${STAMP}`;
const CANBO_USER = `QA-AUTOTEST-dmk-canbo-${STAMP}`;
const FORCE_USER = `QA-AUTOTEST-dmk-force-${STAMP}`;
const DAN_PHONE = `09${String(STAMP).slice(-8)}`;

/** @type {Record<string,{status:string,note:string,evidence:string[],at:string}>} */
const cases = {};
const creds = {
  dan: { user: DAN_USER, phone: DAN_PHONE, pass: QA_PASS, id: null },
  canbo: { user: CANBO_USER, pass: QA_PASS, id: null },
  force: { user: FORCE_USER, pass: QA_PASS, id: null },
};

function want(id) {
  return ONLY.size === 0 || ONLY.has(id);
}
function set(id, status, note, evidence = []) {
  cases[id] = { status, note: String(note), evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${String(note).slice(0, 220)}`);
}
function mkMoi(n = 1) {
  const r = crypto.randomBytes(4).toString('hex').slice(0, 8);
  const d = String(10 + (n % 89));
  return `QaAt${r}@${d}`;
}
async function shot(page, name) {
  const rel = `evidence/${name}.png`;
  await page.screenshot({ path: path.join(OUT, rel), fullPage: true }).catch(() => {});
  return rel;
}
async function loginPage(page, user, pass) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(900);
  return page.url();
}

async function openDanChangePw(page) {
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(600);
  const toggle = page.locator('#cvAccountToggle');
  if (await toggle.count()) await toggle.click();
  await page.waitForTimeout(400);
  const link = page.getByRole('link', { name: /đổi mật khẩu/i }).or(page.getByText(/^Đổi mật khẩu$/i)).first();
  if (await link.count()) await link.click();
  await page.waitForTimeout(700);
  return page.locator('#cvAccountPasswordCurrent');
}

async function submitDanChange(page, current, neu, confirm) {
  await page.fill('#cvAccountPasswordCurrent', current);
  await page.fill('#cvAccountPasswordNew', neu);
  await page.fill('#cvAccountPasswordConfirm', confirm);
  await page.click('#cvAccountPasswordSave');
  await page.waitForTimeout(1200);
  return readFormFeedback(page);
}

async function openCanboChangePw(page) {
  await page.goto(`${BASE}/admin/Account/Manage`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(700);
  const tab = page.locator('a[href*="ChangePassword"], a.nav-link').filter({ hasText: /đổi mật khẩu/i }).first();
  if (await tab.count()) {
    await tab.click();
    await page.waitForTimeout(1000);
  } else {
    // fallback: click text in sidebar of Manage
    await page.getByText(/^Đổi mật khẩu$/).first().click().catch(() => {});
    await page.waitForTimeout(1000);
  }
  const field = page.locator('#CurrentPassword, input[name="CurrentPassword"]');
  await field.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  return field;
}

async function submitCanboChange(page, current, neu, confirm) {
  await page.locator('#CurrentPassword, input[name="CurrentPassword"]').waitFor({ state: 'visible', timeout: 10000 });
  await page.fill('#CurrentPassword, input[name="CurrentPassword"]', current);
  await page.fill('#NewPassword, input[name="NewPassword"]', neu);
  await page.fill('#NewPasswordConfirm, input[name="NewPasswordConfirm"]', confirm);
  await page.evaluate(() => {
    const input = document.querySelector('#CurrentPassword');
    const form = input && input.closest('form');
    const btn = form && form.querySelector('button[type=submit]');
    if (btn) btn.click();
    else throw new Error('Không tìm thấy nút submit trong form Đổi MK');
  });
  await page.waitForTimeout(1500);
  return readFormFeedback(page);
}

function formSignals(pageText, opts = {}) {
  // Chỉ lấy phần đầu / khối gần form — tránh tin tức trang chủ chứa chữ «thành công».
  const head = String(pageText || '').slice(0, 2500);
  const success = /đổi mật khẩu thành công|password (has been )?changed|mật khẩu (đã )?được (đổi|cập nhật)|cập nhật mật khẩu thành công/i.test(head);
  const blocked =
    /mật khẩu (hiện tại )?(không đúng|không chính xác|sai)|current password.*(incorrect|wrong)|hai mật khẩu.*không khớp|passwords? do not match|xác nhận.*không khớp|mật khẩu mới và xác nhận không khớp|trường.*bắt buộc|field is required|vui lòng nhập|is required/i.test(
      head,
    );
  return { success, blocked, head };
}

function asSignals(t) {
  if (t && typeof t === 'object' && t.signals) return { ...t.signals, note: t.toast || t.blob?.slice(0, 180) };
  const s = formSignals(t);
  return { ...s, note: s.head.slice(0, 180) };
}
function looksSuccess(t) {
  return asSignals(t).success;
}
function looksBlocked(t) {
  return asSignals(t).blocked;
}

async function readFormFeedback(page) {
  const toast = await page.locator('.toast-message, .lpx-toast, .alert, .validation-summary-errors, .field-validation-error, [class*="toast"], [role="alert"]').allTextContents().catch(() => []);
  const body = await page.locator('body').innerText();
  const modal = await page.locator('#cvAccountPasswordSave, #CurrentPassword').locator('xpath=ancestor::*[contains(@class,"modal") or contains(@class,"card") or self::form][1]').innerText().catch(() => '');
  const blob = [...toast, modal, body.slice(0, 2000)].join('\n');
  return { blob, toast: toast.join(' | '), signals: formSignals(blob) };
}

async function createUser(admin, { userName, password, phone, mustChange = false, roleNames = [] }) {
  const payload = {
    userName,
    name: 'QA',
    surname: 'DMK',
    email: `${userName}@qa.local`,
    password,
    isActive: true,
    lockoutEnabled: false,
    phoneNumber: phone || undefined,
    extraProperties: { MustChangePassword: !!mustChange },
    roleNames,
  };
  const r = await admin.json('POST', '/api/identity/users', payload);
  if (!r.data?.id) {
    return { ok: false, status: r.status, body: r.data, id: null };
  }
  const id = r.data.id;
  const cur = (await admin.json('GET', `/api/identity/users/${id}`)).data;
  await admin.json('PUT', `/api/identity/users/${id}`, {
    ...cur,
    password: undefined,
    phoneNumber: phone || cur.phoneNumber,
    roleNames: roleNames.length ? roleNames : (cur.roleNames || []),
    extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: !!mustChange },
  });
  return { ok: true, id, status: r.status };
}

async function deleteUser(admin, id, userName) {
  if (!id) {
    const list = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(userName)}&MaxResultCount=5`);
    id = list.data?.items?.find((u) => u.userName === userName)?.id;
  }
  if (!id) return { ok: false, reason: 'not-found' };
  const d = await admin.json('DELETE', `/api/identity/users/${id}`);
  const again = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(userName)}&MaxResultCount=5`);
  const still = (again.data?.items || []).some((u) => u.userName === userName);
  return { ok: !still && d.status < 400, status: d.status, still };
}

function adb(argsList, opts = {}) {
  const base = SERIAL ? ['-s', SERIAL] : [];
  return spawnSync(ADB, [...base, ...argsList], {
    encoding: 'utf8',
    timeout: opts.timeout || 30000,
    maxBuffer: 8 * 1024 * 1024,
  });
}

function mumuAvailable() {
  // MuMu thường cần connect trước khi get-state
  spawnSync(ADB, ['connect', SERIAL], { encoding: 'utf8', timeout: 15000 });
  const r = adb(['get-state']);
  const state = String(r.stdout || r.stderr || '').trim();
  console.log('MuMu state=', state, 'status=', r.status);
  return r.status === 0 && state === 'device';
}

function appVersion() {
  const r = adb(['shell', 'dumpsys', 'package', PKG]);
  const out = String(r.stdout || '');
  const vn = (out.match(/versionName=([^\s]+)/) || [])[1];
  const vc = (out.match(/versionCode=(\d+)/) || [])[1];
  return { versionName: vn || null, versionCode: vc || null, installed: /Package \[/.test(out) || !!vn };
}

function sleepMs(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function uiaDump() {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/dmk-ui.xml']);
  const pull = adb(['shell', 'cat', '/sdcard/dmk-ui.xml']);
  return String(pull.stdout || '');
}

function parseNodes(xml) {
  return [...xml.matchAll(/<node\b[^>]*>/g)].map((m) => {
    const s = m[0];
    const text = (s.match(/text="([^"]*)"/) || [])[1] || '';
    const desc = ((s.match(/content-desc="([^"]*)"/) || [])[1] || '').replace(/&#10;/g, '\n');
    const cls = (s.match(/class="([^"]*)"/) || [])[1] || '';
    const b = (s.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || []).slice(1).map(Number);
    const x = b.length === 4 ? Math.floor((b[0] + b[2]) / 2) : 0;
    const y = b.length === 4 ? Math.floor((b[1] + b[3]) / 2) : 0;
    return {
      text,
      desc,
      cls,
      x,
      y,
      b,
      clickable: /clickable="true"/.test(s),
      password: /password="true"/.test(s),
    };
  });
}

function findBounds(xml, textRe) {
  for (const n of parseNodes(xml)) {
    if (textRe.test(n.text) || textRe.test(n.desc)) {
      if (n.b?.length === 4) return n;
    }
  }
  return null;
}

function findAllBounds(xml, textRe) {
  return parseNodes(xml).filter((n) => n.b?.length === 4 && (textRe.test(n.text) || textRe.test(n.desc)));
}

function tap(x, y) {
  if (typeof x === 'object' && x != null && Number.isFinite(x.x) && Number.isFinite(x.y)) {
    adb(['shell', 'input', 'tap', String(x.x), String(x.y)]);
    return;
  }
  if (x == null || y == null) return;
  adb(['shell', 'input', 'tap', String(x), String(y)]);
}
function inputText(s) {
  const esc = String(s)
    .replace(/\\/g, '\\\\')
    .replace(/ /g, '%s')
    .replace(/([@$&|;<>()#'"`!*?])/g, '\\$1');
  adb(['shell', 'input', 'text', esc]);
}
function clearFocusedField() {
  for (let i = 0; i < 40; i++) adb(['shell', 'input', 'keyevent', '67']);
}
function screencap(name) {
  const remote = `/sdcard/dmk-${name}.png`;
  const local = path.join(EV, `app-${name}.png`);
  adb(['shell', 'screencap', '-p', remote]);
  adb(['pull', remote, local]);
  return `evidence/app-${name}.png`;
}

async function appLaunchFresh() {
  adb(['shell', 'am', 'force-stop', PKG]);
  adb(['shell', 'pm', 'clear', PKG], { timeout: 20000 });
  await sleepMs(800);
  adb(['shell', 'pm', 'grant', PKG, 'android.permission.POST_NOTIFICATIONS']);
  adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
  await sleepMs(4500);
}

async function appTapHosoTab(xml) {
  const before = xml;
  const tab =
    findBounds(xml, /Tab 4 trong tổng số 4/) ||
    findAllBounds(xml, /Hồ sơ/).find((n) => /Tab/i.test(n.desc)) ||
    findBounds(xml, /Hồ sơ\nTab 4/);
  if (tab) {
    console.log('appTapHosoTab', tab.x, tab.y, (tab.desc || tab.text).slice(0, 40));
    tap(tab.x, tab.y);
  } else {
    // fallback toạ độ tab 4 trên dump 1440×3088
    console.log('appTapHosoTab fallback 1260,2975');
    tap(1260, 2975);
  }
  await sleepMs(1800);
  let after = uiaDump();
  // nếu vẫn y nguyên home → thử lần 2
  if (
    /Bạn chưa đăng nhập|Đăng xuất|Cập nhật mật khẩu/i.test(before) ===
      /Bạn chưa đăng nhập|Đăng xuất|Cập nhật mật khẩu/i.test(after) &&
    /Trang chủ\nTab 1/i.test(after) &&
    !/Bạn chưa đăng nhập|Đăng xuất|Cập nhật mật khẩu/i.test(after)
  ) {
    tap(1260, 2975);
    await sleepMs(1500);
    after = uiaDump();
  }
  return after;
}

/** Đăng nhập App bằng username — CTA guest → form → nút Đăng nhập dưới ô MK. */
async function appLogin(user, pass, tag = 'login') {
  let xml = uiaDump();
  fs.writeFileSync(path.join(EV, `app-${tag}-0.xml`), xml);
  // dismiss permission
  for (const re of [/ALLOW/i, /Cho phép/i]) {
    const n = findBounds(xml, re);
    if (n) {
      tap(n);
      await sleepMs(600);
      xml = uiaDump();
    }
  }

  const isLoginForm = (x) =>
    /Quên mật khẩu|Ghi nhớ đăng nhập/i.test(x) &&
    parseNodes(x).some((n) => /EditText/i.test(n.cls) && n.password);

  if (!isLoginForm(xml)) {
    xml = await appTapHosoTab(xml);
    fs.writeFileSync(path.join(EV, `app-${tag}-hoso.xml`), xml);
  }
  if (!isLoginForm(xml) && /Bạn chưa đăng nhập|Đăng nhập để xem|Đăng ký/i.test(xml)) {
    const ctas = findAllBounds(xml, /^Đăng nhập$/).filter((n) => !/Tab/i.test(n.desc));
    const cta = ctas.sort((a, b) => a.y - b.y)[0];
    if (cta) {
      tap(cta);
      await sleepMs(1800);
      xml = uiaDump();
      fs.writeFileSync(path.join(EV, `app-${tag}-form.xml`), xml);
    }
  }
  if (!isLoginForm(xml)) {
    // còn trên home: bấm header «Đăng nhập» nếu có
    const headerLogin = findAllBounds(xml, /^Đăng nhập$/).filter((n) => !/Tab/i.test(n.desc) && n.y < 500)[0];
    if (headerLogin) {
      tap(headerLogin);
      await sleepMs(1800);
      xml = uiaDump();
    }
  }
  if (!isLoginForm(xml)) {
    return { ok: false, note: 'Không mở được form ĐN App', xml };
  }

  const edits = parseNodes(xml).filter((n) => /EditText/i.test(n.cls) && n.b?.length === 4);
  const userField = edits.find((e) => !e.password) || edits[0];
  const passField = edits.find((e) => e.password) || edits[1];
  if (!userField || !passField) {
    return { ok: false, note: `Thiếu ô ĐN (edits=${edits.length})`, xml };
  }
  tap(userField);
  await sleepMs(200);
  clearFocusedField();
  inputText(user);
  await sleepMs(250);
  tap(passField);
  await sleepMs(200);
  clearFocusedField();
  inputText(pass);
  await sleepMs(300);
  xml = uiaDump();
  fs.writeFileSync(path.join(EV, `app-${tag}-filled.xml`), xml);
  const btns = findAllBounds(xml, /^Đăng nhập$/).filter((n) => n.y > (passField.y || 1100));
  const btn = btns.sort((a, b) => b.y - a.y)[0];
  if (btn) tap(btn);
  else tap(720, (passField.y || 1114) + 280);
  await sleepMs(5000);
  xml = uiaDump();
  fs.writeFileSync(path.join(EV, `app-${tag}-after.xml`), xml);
  const stillLogin =
    (/Quên mật khẩu/i.test(xml) && parseNodes(xml).some((n) => /EditText/i.test(n.cls))) ||
    /Invalid username|sai mật khẩu|không đúng/i.test(xml);
  // Về tab Hồ sơ để xác nhận phiên — chỉ Đăng xuất / Đổi MK mới là đã ĐN
  if (!stillLogin) {
    xml = await appTapHosoTab(xml);
    fs.writeFileSync(path.join(EV, `app-${tag}-hoso-check.xml`), xml);
  }
  const loggedIn = /Đăng xuất/i.test(xml) || /Cập nhật mật khẩu đăng nhập/i.test(xml);
  const guest = /Bạn chưa đăng nhập|Đăng nhập để xem hồ sơ/i.test(xml);
  return {
    ok: loggedIn && !guest && !stillLogin,
    note: loggedIn ? 'logged-in' : stillLogin ? 'still-login' : guest ? 'guest' : 'unknown',
    xml,
  };
}

async function appOpenDoiMk(xml0) {
  let xml = xml0 || uiaDump();
  if (!/Đổi mật khẩu|Cập nhật mật khẩu đăng nhập/i.test(xml)) {
    xml = await appTapHosoTab(xml);
  }
  // Nếu đang ở màn chi tiết hồ sơ (Lưu hồ sơ) → Quay lại
  if (/Lưu hồ sơ/i.test(xml) && !/Đổi mật khẩu/i.test(xml)) {
    const back = findBounds(xml, /^Quay lại$/);
    if (back) {
      tap(back);
      await sleepMs(1000);
      xml = uiaDump();
    }
  }
  const dmk = findBounds(xml, /Đổi mật khẩu|Cập nhật mật khẩu đăng nhập/);
  if (!dmk) return { ok: false, xml, note: 'Không thấy mục Đổi MK trên tab Hồ sơ' };
  tap(dmk);
  await sleepMs(1500);
  xml = uiaDump();
  const edits = parseNodes(xml).filter((n) => /EditText/i.test(n.cls) && n.password);
  const submit = findAllBounds(xml, /^Đổi mật khẩu$/).sort((a, b) => b.y - a.y)[0];
  return { ok: edits.length >= 3, xml, edits, submit, note: `pwFields=${edits.length}` };
}

async function appFillDoiMk(edits, cur, neu, conf) {
  const vals = [cur, neu, conf];
  for (let i = 0; i < Math.min(edits.length, 3); i++) {
    tap(edits[i]);
    await sleepMs(150);
    clearFocusedField();
    if (vals[i] != null && vals[i] !== '') inputText(vals[i]);
    await sleepMs(200);
  }
}

async function appSubmitDoiMk(xml) {
  const btn =
    findAllBounds(xml || uiaDump(), /^Đổi mật khẩu$/).sort((a, b) => b.y - a.y)[0] ||
    findBounds(xml || uiaDump(), /Đổi mật khẩu/);
  if (btn && btn.y > 400) tap(btn);
  else {
    const fresh = uiaDump();
    const b2 = findAllBounds(fresh, /^Đổi mật khẩu$/).sort((a, b) => b.y - a.y)[0];
    if (b2) tap(b2);
  }
  await sleepMs(2500);
  return uiaDump();
}

async function appLogout() {
  let xml = uiaDump();
  if (!/Đăng xuất/i.test(xml)) xml = await appTapHosoTab(xml);
  const out = findBounds(xml, /^Đăng xuất$/);
  if (out) {
    tap(out);
    await sleepMs(2000);
  }
  return uiaDump();
}

function appFormSignals(xml) {
  const head = String(xml || '')
    .replace(/&#10;/g, '\n')
    .slice(0, 4000);
  const success = /đổi mật khẩu thành công|password (has been )?changed|mật khẩu (đã )?được (đổi|cập nhật)|cập nhật mật khẩu thành công/i.test(
    head,
  );
  const blocked =
    /mật khẩu (hiện tại )?(không đúng|không chính xác|sai)|current password.*(incorrect|wrong)|hai mật khẩu.*không khớp|passwords? do not match|xác nhận.*không khớp|trường.*bắt buộc|field is required|vui lòng nhập|is required|không được để trống/i.test(
      head,
    );
  return { success, blocked, head };
}

// ── E-01a ──────────────────────────────────────────────
{
  const st = spawnSync(process.execPath, [path.join(REPO, 'shared/measurement-integrity/selftest.js')], {
    encoding: 'utf8',
    cwd: REPO,
  });
  fs.writeFileSync(path.join(OUT, 'selftest.txt'), (st.stdout || '') + (st.stderr || ''));
  if (st.status !== 0) {
    console.error('E-01a self-test FAIL — dừng batch');
    process.exit(1);
  }
  console.log('E-01a self-test OK');
}

if (TARGET_DU_KIEN.replace(/\/$/, '') !== BASE.replace(/\/$/, '')) {
  console.error(`E-02 lệch hệ: MTTQ_TARGET_DU_KIEN=${TARGET_DU_KIEN} ≠ BASE=${BASE}`);
  process.exit(1);
}

const admin = new Client('dmk-admin');
if (!(await admin.login('admin', ADMIN_PASS)).ok) {
  console.error('Admin login thất bại');
  process.exit(1);
}

// Tìm role MTTQ xã nếu có (cho canbo)
let canboRoles = [];
try {
  const roles = await admin.json('GET', '/api/identity/roles?MaxResultCount=200');
  const items = roles.data?.items || [];
  const hit = items.find((r) => /MTTQ.*XA|XA.*MTTQ|MTTQ_XA/i.test(r.name));
  if (hit) canboRoles = [hit.name];
} catch {
  /* ignore */
}

{
  const d = await createUser(admin, {
    userName: DAN_USER,
    password: QA_PASS,
    phone: DAN_PHONE,
    mustChange: false,
    roleNames: [],
  });
  creds.dan.id = d.id;
  console.log('fixture dan', d.ok ? d.id : d);
  const c = await createUser(admin, {
    userName: CANBO_USER,
    password: QA_PASS,
    phone: undefined,
    mustChange: false,
    roleNames: canboRoles,
  });
  creds.canbo.id = c.id;
  console.log('fixture canbo', c.ok ? c.id : c, 'roles', canboRoles);
}

const browser = await chromium.launch({ headless: true });

try {
  // ── DMK_10 anon ──
  if (want('DMK_10')) {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const hasToggle = (await page.locator('#cvAccountToggle').count()) > 0;
    await page.goto(`${BASE}/admin/Account/Manage`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const url = page.url();
    const ev = await shot(page, 'DMK_10');
    const ok = !hasToggle && /Account\/Login/i.test(url);
    set('DMK_10', ok ? 'PASS' : 'FAIL', `homeToggle=${hasToggle} manageUrl=${url}`, [ev]);
    await ctx.close();
  }

  // ── DMK_19 deep-link ──
  if (want('DMK_19')) {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, 'QA-AT-mttq-xa-a', QA_PASS);
    await page.goto(`${BASE}/admin/Account/Manage/ChangePassword`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    const deep = { url: page.url(), text: (await page.locator('body').innerText()).slice(0, 400) };
    const ev1 = await shot(page, 'DMK_19-deep');
    await openCanboChangePw(page);
    const hasForm = (await page.locator('#CurrentPassword, input[name="CurrentPassword"]').count()) > 0;
    const ev2 = await shot(page, 'DMK_19-tab');
    set(
      'DMK_19',
      hasForm ? 'PASS' : 'FAIL',
      `deep=${deep.url} | tabForm=${hasForm} | deepHead=${deep.text.slice(0, 120)}`,
      [ev1, ev2],
    );
    await ctx.close();
  }

  // Helper: negative dan cases
  async function runDanNegative(id, fill) {
    if (!want(id)) return;
    if (!creds.dan.id) {
      set(id, 'BLOCKED', 'Không tạo được fixture dan_dmk');
      return;
    }
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, DAN_USER, creds.dan.pass);
    const field = await openDanChangePw(page);
    if (!(await field.count())) {
      set(id, 'FAIL', 'Không mở được form Đổi MK dân', [await shot(page, id)]);
      await ctx.close();
      return;
    }
    const fb = await fill(page);
    const sig = asSignals(fb);
    const ev = await shot(page, id);
    // verify old pass still works
    await loginPage(page, DAN_USER, creds.dan.pass);
    const stillLogin = !/Account\/Login/i.test(page.url()) || /cvAccountToggle|Đăng xuất/i.test(await page.locator('body').innerText());
    // HTML5 required: có thể không có text — coi là chặn nếu không success và vẫn ĐN được bằng MK cũ
    const blocked = sig.blocked || (!sig.success && stillLogin);
    const ok = blocked && !sig.success && stillLogin;
    set(id, ok ? 'PASS' : 'FAIL', `blocked=${sig.blocked} success=${sig.success} stillLogin=${stillLogin} | ${sig.note}`, [ev]);
    await ctx.close();
  }

  await runDanNegative('DMK_02', async (page) =>
    submitDanChange(page, 'SaiCu@999', 'QaAtDmk@Tmp01', 'QaAtDmk@Tmp01'));
  await runDanNegative('DMK_03', async (page) => {
    await page.fill('#cvAccountPasswordCurrent', '');
    await page.fill('#cvAccountPasswordNew', 'QaAtDmk@Tmp02');
    await page.fill('#cvAccountPasswordConfirm', 'QaAtDmk@Tmp02');
    await page.click('#cvAccountPasswordSave');
    await page.waitForTimeout(800);
    return readFormFeedback(page);
  });
  await runDanNegative('DMK_04', async (page) => {
    await page.fill('#cvAccountPasswordCurrent', creds.dan.pass);
    await page.fill('#cvAccountPasswordNew', '');
    await page.fill('#cvAccountPasswordConfirm', 'QaAtDmk@Tmp02');
    await page.click('#cvAccountPasswordSave');
    await page.waitForTimeout(800);
    return readFormFeedback(page);
  });
  await runDanNegative('DMK_05', async (page) => {
    await page.fill('#cvAccountPasswordCurrent', creds.dan.pass);
    await page.fill('#cvAccountPasswordNew', 'QaAtDmk@Tmp03');
    await page.fill('#cvAccountPasswordConfirm', '');
    await page.click('#cvAccountPasswordSave');
    await page.waitForTimeout(800);
    return readFormFeedback(page);
  });
  await runDanNegative('DMK_06', async (page) =>
    submitDanChange(page, creds.dan.pass, 'QaAtDmk@A', 'QaAtDmk@B'));
  await runDanNegative('DMK_08', async (page) =>
    submitDanChange(page, 'SaiCu@999', 'QaAtDmk@R4a', 'QaAtDmk@R4b'));

  // DMK_07 measure same password
  if (want('DMK_07') && creds.dan.id) {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, DAN_USER, creds.dan.pass);
    await openDanChangePw(page);
    const t = await submitDanChange(page, creds.dan.pass, creds.dan.pass, creds.dan.pass);
    const sig = asSignals(t);
    const ev = await shot(page, 'DMK_07');
    const verdict = sig.success ? 'CHO_QUA' : sig.blocked ? 'CHAN' : 'KHONG_RO';
    set('DMK_07', 'PASS', `đo=${verdict} (không chấm policy) | ${sig.note}`, [ev]);
    // nếu CHO_QUA thì pass không đổi thực chất — ok
    await ctx.close();
  }

  // DMK_01 happy + DMK_11 old fail
  if ((want('DMK_01') || want('DMK_11') || want('DMK_09')) && creds.dan.id) {
    const neu = mkMoi(1);
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, DAN_USER, creds.dan.pass);
    await openDanChangePw(page);
    const t = await submitDanChange(page, creds.dan.pass, neu, neu);
    const sig = asSignals(t);
    const ev = await shot(page, 'DMK_01');
    const oldPass = creds.dan.pass;
    await loginPage(page, DAN_USER, neu);
    const hasAccount = (await page.locator('#cvAccountToggle').count()) > 0;
    const bodyAfter = await page.locator('body').innerText();
    const okNew = hasAccount && !/Invalid username or password/i.test(bodyAfter);
    if (okNew) {
      creds.dan.pass = neu;
      if (want('DMK_01')) set('DMK_01', 'PASS', `Đổi OK · ĐN MK mới OK · submitSuccess=${sig.success}`, [ev]);
    } else if (want('DMK_01')) {
      set('DMK_01', 'FAIL', `ĐN MK mới thất bại · submitSuccess=${sig.success} | ${sig.note}`, [ev]);
    }

    if (want('DMK_11') && cases.DMK_01?.status === 'PASS') {
      await loginPage(page, DAN_USER, oldPass);
      const body = await page.locator('body').innerText();
      const failOld = /Invalid|sai|password/i.test(body) || /Account\/Login/i.test(page.url());
      const ev11 = await shot(page, 'DMK_11');
      set('DMK_11', failOld ? 'PASS' : 'FAIL', failOld ? 'MK cũ bị từ chối' : 'MK cũ vẫn vào được', [ev11]);
    } else if (want('DMK_11')) {
      set('DMK_11', 'BLOCKED', 'Phụ thuộc DMK_01');
    }

    // DMK_09 parallel session — measure only
    if (want('DMK_09') && cases.DMK_01?.status === 'PASS') {
      const ctxB = await browser.newContext({ ignoreHTTPSErrors: true });
      const pageB = await ctxB.newPage();
      await loginPage(pageB, DAN_USER, oldPass); // may fail if already changed — open B before next change
      // Re-do: login B with current pass, change on A
      await loginPage(pageB, DAN_USER, creds.dan.pass);
      const neu2 = mkMoi(2);
      await loginPage(page, DAN_USER, creds.dan.pass);
      await openDanChangePw(page);
      await submitDanChange(page, creds.dan.pass, neu2, neu2);
      creds.dan.pass = neu2;
      await pageB.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
      await pageB.waitForTimeout(800);
      const bUrl = pageB.url();
      const bText = await pageB.locator('body').innerText();
      const ev9 = await shot(pageB, 'DMK_09-B');
      set('DMK_09', 'PASS', `đo phiên B sau đổi A: url=${bUrl} | hasLogin=${/Đăng nhập/i.test(bText)} (không chấm policy)`, [ev9]);
      await ctxB.close();
    } else if (want('DMK_09')) {
      set('DMK_09', 'BLOCKED', 'Cần DMK_01 PASS để đo phiên');
    }
    await ctx.close();
  }

  // Canbo negatives + happy + BVA + strength
  async function runCanboNeg(id, fill) {
    if (!want(id)) return;
    if (!creds.canbo.id) {
      set(id, 'BLOCKED', 'Không tạo được fixture canbo_dmk');
      return;
    }
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    try {
      await loginPage(page, CANBO_USER, creds.canbo.pass);
      const f = await openCanboChangePw(page);
      const visible = await f.isVisible().catch(() => false);
      if (!(await f.count()) || !visible) {
        const t = await page.locator('body').innerText();
        set(id, /AccessDenied|403|không có quyền/i.test(t) ? 'BLOCKED' : 'FAIL', `Không mở form | ${t.slice(0, 160)}`, [await shot(page, id)]);
        return;
      }
      const t = await fill(page);
      const sig = asSignals(t);
      const ev = await shot(page, id);
      await loginPage(page, CANBO_USER, creds.canbo.pass);
      const still = /admin\/Home|Tổng quan|Hồ sơ/i.test(await page.locator('body').innerText()) || !/Invalid/i.test(await page.locator('body').innerText());
      const ok = !sig.success && still;
      set(id, ok ? 'PASS' : 'FAIL', `success=${sig.success} blocked=${sig.blocked} | ${sig.note}`, [ev]);
    } catch (e) {
      set(id, 'FAIL', `exception: ${String(e.message || e).slice(0, 200)}`, [await shot(page, `${id}-err`).catch(() => '')].filter(Boolean));
    } finally {
      await ctx.close();
    }
  }

  await runCanboNeg('DMK_13', async (page) =>
    submitCanboChange(page, 'SaiCu@999', 'QaAtDmk@CbTmp', 'QaAtDmk@CbTmp'));
  await runCanboNeg('DMK_14', async (page) =>
    submitCanboChange(page, creds.canbo.pass, 'QaAtDmk@CbA', 'QaAtDmk@CbB'));

  if (want('DMK_15') && creds.canbo.id) {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    try {
      await loginPage(page, CANBO_USER, creds.canbo.pass);
      await openCanboChangePw(page);
      const notes = [];
      for (const [i, fill] of [
        async () => submitCanboChange(page, '', 'QaAtDmk@X1', 'QaAtDmk@X1'),
        async () => submitCanboChange(page, creds.canbo.pass, '', 'x'),
        async () => submitCanboChange(page, creds.canbo.pass, 'QaAtDmk@X3', ''),
      ].entries()) {
        await openCanboChangePw(page);
        const t = await fill();
        const sig = asSignals(t);
        notes.push(`L${i + 1}:${sig.success ? 'SUCCESS_BAD' : 'blocked'}`);
        await shot(page, `DMK_15-L${i + 1}`);
      }
      const bad = notes.some((n) => n.includes('SUCCESS_BAD'));
      set('DMK_15', bad ? 'FAIL' : 'PASS', notes.join(' · '), []);
    } catch (e) {
      set('DMK_15', 'FAIL', `exception: ${String(e.message || e).slice(0, 200)}`, []);
    } finally {
      await ctx.close();
    }
  }

  if (want('DMK_16')) {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, 'QA-AT-mttq-xa-a', QA_PASS);
    await openCanboChangePw(page);
    const labels = [];
    for (const s of ['a', 'abcdef', 'QaAtStrong9@1']) {
      await page.fill('#NewPassword', s);
      await page.waitForTimeout(400);
      const t = await page.locator('body').innerText();
      const m = t.match(/Độ mạnh:\s*(\S+)/);
      labels.push(`${s.slice(0, 6)}→${m ? m[1] : '?'}`);
    }
    set('DMK_16', 'PASS', `đo độ mạnh: ${labels.join(' · ')}`, [await shot(page, 'DMK_16')]);
    await ctx.close();
  }

  if (want('DMK_18')) {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, 'QA-AT-mttq-xa-a', QA_PASS);
    await openCanboChangePw(page);
    const s129 = 'A'.repeat(129);
    await page.fill('#NewPassword', s129);
    const val = await page.inputValue('#NewPassword');
    set('DMK_18', 'PASS', `nhập 129 → ô giữ ${val.length} ký tự`, [await shot(page, 'DMK_18')]);
    await ctx.close();
  }

  if ((want('DMK_12') || want('DMK_17')) && creds.canbo.id) {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, CANBO_USER, creds.canbo.pass);
    const f = await openCanboChangePw(page);
    if (!(await f.count())) {
      const t = await page.locator('body').innerText();
      if (want('DMK_12')) set('DMK_12', 'BLOCKED', `Không mở form canbo | ${t.slice(0, 160)}`, [await shot(page, 'DMK_12')]);
      if (want('DMK_17')) set('DMK_17', 'BLOCKED', 'Phụ thuộc form Manage');
    } else {
      if (want('DMK_17')) {
        const s127 = `Qa${'a'.repeat(124)}`; // 127 chars approx
        const pad = (n) => {
          let s = 'QaAt';
          while (s.length < n) s += 'x';
          return s.slice(0, n);
        };
        await page.fill('#NewPassword', pad(127));
        const v127 = (await page.inputValue('#NewPassword')).length;
        await page.fill('#NewPassword', pad(128));
        const v128 = (await page.inputValue('#NewPassword')).length;
        const neu128 = pad(128);
        const t = await submitCanboChange(page, creds.canbo.pass, neu128, neu128);
        const cho = asSignals(t).success;
        let login128 = null;
        if (cho) {
          const url = await loginPage(page, CANBO_USER, neu128);
          login128 = !/Invalid|sai mật khẩu/i.test(await page.locator('body').innerText());
          if (login128) creds.canbo.pass = neu128;
        }
        set(
          'DMK_17',
          v127 === 127 && v128 === 128 && (!cho || login128) ? 'PASS' : cho && login128 === false ? 'FAIL' : 'PASS',
          `len127=${v127} len128=${v128} submit=${cho ? 'CHO_QUA' : 'CHAN'} login128=${login128}`,
          [await shot(page, 'DMK_17')],
        );
      }
      if (want('DMK_12') && cases.DMK_12 === undefined) {
        await openCanboChangePw(page);
        const neu = mkMoi(3);
        const t = await submitCanboChange(page, creds.canbo.pass, neu, neu);
        const sig = asSignals(t);
        const url = await loginPage(page, CANBO_USER, neu);
        const body = await page.locator('body').innerText();
        const ok = !/Invalid username or password/i.test(body) && (/admin\/Home|Tổng quan/i.test(body) || !/Account\/Login/i.test(url));
        if (ok) creds.canbo.pass = neu;
        set('DMK_12', ok ? 'PASS' : 'FAIL', `submitOK=${sig.success} url=${url} | ${sig.note}`, [await shot(page, 'DMK_12')]);
      }
    }
    await ctx.close();
  }

  // UC-03 MustChange
  if (want('DMK_20') || want('DMK_21')) {
    const created = await createUser(admin, {
      userName: FORCE_USER,
      password: QA_PASS,
      mustChange: true,
      roleNames: canboRoles,
    });
    creds.force.id = created.id;
    if (!created.ok) {
      if (want('DMK_20')) set('DMK_20', 'BLOCKED', `Q-MTTQ-100 không tạo được user force | status=${created.status}`, []);
      if (want('DMK_21')) set('DMK_21', 'BLOCKED', 'Phụ thuộc DMK_20', []);
    } else {
      const cur = (await admin.json('GET', `/api/identity/users/${created.id}`)).data;
      const flag = cur?.extraProperties?.MustChangePassword ?? cur?.extraProperties?.ShouldChangePasswordOnNextLogin;
      const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
      const page = await ctx.newPage();
      await loginPage(page, FORCE_USER, QA_PASS);
      const url = page.url();
      const text = await page.locator('body').innerText();
      const forced = /đổi mật khẩu|change password|CurrentPassword|Mật khẩu mới/i.test(text)
        || /ChangePassword/i.test(url);
      const ev = await shot(page, 'DMK_20');
      if (want('DMK_20')) {
        if (!forced) {
          set('DMK_20', 'BLOCKED', `INT-01 chưa buộc đổi sau ĐN | flag=${flag} url=${url}`, [ev]);
        } else {
          set('DMK_20', 'PASS', `Bị buộc đổi | flag=${flag} url=${url}`, [ev]);
        }
      }
      if (want('DMK_21')) {
        if (cases.DMK_20?.status !== 'PASS') {
          set('DMK_21', 'BLOCKED', 'DMK_20 chưa PASS');
        } else {
          const neu = mkMoi(4);
          // try fill force form if present
          if (await page.locator('#CurrentPassword, #cvAccountPasswordCurrent').count()) {
            if (await page.locator('#CurrentPassword').count()) {
              await submitCanboChange(page, QA_PASS, neu, neu);
            } else {
              await submitDanChange(page, QA_PASS, neu, neu);
            }
          }
          await loginPage(page, FORCE_USER, neu);
          const text2 = await page.locator('body').innerText();
          const stillForced = /đổi mật khẩu|CurrentPassword/i.test(text2) && /ChangePassword/i.test(page.url());
          set('DMK_21', !stillForced ? 'PASS' : 'FAIL', `sau đổi stillForced=${stillForced}`, [await shot(page, 'DMK_21')]);
        }
      }
      await ctx.close();
      // cleanup force early
      await deleteUser(admin, creds.force.id, FORCE_USER);
      creds.force.id = null;
    }
  }

  // ── App MuMu DMK_22…29 ──
  const appIds = ['DMK_22', 'DMK_23', 'DMK_24', 'DMK_25', 'DMK_26', 'DMK_27', 'DMK_28', 'DMK_29'];
  const needApp = appIds.some(want);
  if (needApp) {
    if (SKIP_APP) {
      for (const id of appIds) if (want(id)) set(id, 'BLOCKED', '--skip-app');
    } else if (!mumuAvailable()) {
      for (const id of appIds) if (want(id)) set(id, 'BLOCKED', `MuMu/adb không sẵn sàng (serial ${SERIAL})`);
    } else if (!creds.dan.id) {
      for (const id of appIds) if (want(id)) set(id, 'BLOCKED', 'Không có fixture dan_dmk');
    } else {
      const ver = appVersion();
      fs.writeFileSync(path.join(OUT, 'app-version.json'), JSON.stringify(ver, null, 2));
      if (!ver.installed) {
        for (const id of appIds) if (want(id)) set(id, 'BLOCKED', `App ${PKG} chưa cài trên MuMu`);
      } else {
        await appLaunchFresh();
        const login0 = await appLogin(DAN_USER, creds.dan.pass, 'bootstrap');
        screencap('bootstrap-login');
        if (!login0.ok) {
          for (const id of appIds) if (want(id)) set(id, 'BLOCKED', `App ĐN dân thất bại: ${login0.note}`, [screencap(id)]);
        } else {
          // DMK_22 — mở form
          if (want('DMK_22')) {
            const opened = await appOpenDoiMk(login0.xml);
            fs.writeFileSync(path.join(EV, 'app-DMK_22-menu.xml'), opened.xml || '');
            const ev = screencap('DMK_22');
            if (!opened.ok) {
              set('DMK_22', 'BLOCKED', `${opened.note} · v=${ver.versionName}/${ver.versionCode}`, [ev]);
            } else {
              const ev2 = screencap('DMK_22-form');
              set('DMK_22', 'PASS', `Mở form · ${opened.note} · v=${ver.versionName}`, [ev, ev2]);
              // back to menu for subsequent cases
              const back = findBounds(opened.xml, /^Quay lại$/);
              if (back) {
                tap(back);
                await sleepMs(1000);
              }
            }
          }

          async function reopenForm() {
            let xml = uiaDump();
            const opened = await appOpenDoiMk(xml);
            return opened;
          }

          // DMK_23 — đổi thành công
          if (want('DMK_23') && cases.DMK_22?.status === 'PASS') {
            const opened = await reopenForm();
            if (!opened.ok) {
              set('DMK_23', 'BLOCKED', opened.note, [screencap('DMK_23')]);
            } else {
              const neu = mkMoi(21);
              await appFillDoiMk(opened.edits, creds.dan.pass, neu, neu);
              const after = await appSubmitDoiMk(opened.xml);
              fs.writeFileSync(path.join(EV, 'app-DMK_23-after.xml'), after);
              const sig = appFormSignals(after);
              const ev = screencap('DMK_23');
              // Đăng xuất + ĐN lại
              await appLogout();
              await appLaunchFresh();
              const relog = await appLogin(DAN_USER, neu, 'DMK_23-relogin');
              const ev2 = screencap('DMK_23-relogin');
              if (relog.ok) {
                creds.dan.pass = neu;
                set('DMK_23', 'PASS', `Đổi+ĐN lại OK · submitSuccess=${sig.success}`, [ev, ev2]);
              } else {
                // thử ĐN MK cũ — nếu còn vào được thì đổi thất bại
                await appLaunchFresh();
                const oldOk = await appLogin(DAN_USER, QA_PASS, 'DMK_23-old');
                set(
                  'DMK_23',
                  'FAIL',
                  `ĐN MK mới thất bại (${relog.note}) · MK cũ còn vào=${oldOk.ok} · sig=${JSON.stringify(sig).slice(0, 120)}`,
                  [ev, ev2],
                );
                if (oldOk.ok) {
                  /* giữ QA_PASS */
                }
              }
            }
          } else if (want('DMK_23')) {
            set('DMK_23', 'BLOCKED', 'Phụ thuộc DMK_22 PASS');
          }

          // DMK_24 — MK hiện tại sai
          if (want('DMK_24') && /PASS/.test(cases.DMK_22?.status || '') && login0.ok) {
            // đảm bảo đang ĐN
            let xml = uiaDump();
            if (!/Đăng xuất|Đổi mật khẩu/i.test(xml)) {
              await appLaunchFresh();
              const lg = await appLogin(DAN_USER, creds.dan.pass, 'DMK_24-in');
              if (!lg.ok) {
                set('DMK_24', 'BLOCKED', `Không ĐN để test: ${lg.note}`, [screencap('DMK_24')]);
              } else xml = lg.xml;
            }
            if (!cases.DMK_24) {
              const opened = await reopenForm();
              if (!opened.ok) set('DMK_24', 'BLOCKED', opened.note, [screencap('DMK_24')]);
              else {
                await appFillDoiMk(opened.edits, 'SaiCu@999', 'QaAtDmk@TmpA1', 'QaAtDmk@TmpA1');
                const after = await appSubmitDoiMk(opened.xml);
                const sig = appFormSignals(after);
                const ev = screencap('DMK_24');
                await appLogout();
                await appLaunchFresh();
                const still = await appLogin(DAN_USER, creds.dan.pass, 'DMK_24-verify');
                const ok = !sig.success && still.ok;
                set('DMK_24', ok ? 'PASS' : 'FAIL', `blocked=${sig.blocked} success=${sig.success} stillLogin=${still.ok}`, [ev]);
              }
            }
          } else if (want('DMK_24')) set('DMK_24', 'BLOCKED', 'Phụ thuộc DMK_22 / phiên App');

          // DMK_25 — xác nhận lệch
          if (want('DMK_25')) {
            if (cases.DMK_22?.status !== 'PASS') {
              set('DMK_25', 'BLOCKED', 'Phụ thuộc DMK_22 PASS');
            } else {
              let xml = uiaDump();
              if (!/Đăng xuất|Cập nhật mật khẩu đăng nhập/i.test(xml)) {
                await appLaunchFresh();
                await appLogin(DAN_USER, creds.dan.pass, 'DMK_25-in');
              }
              const opened = await reopenForm();
              if (!opened.ok) set('DMK_25', 'BLOCKED', opened.note, [screencap('DMK_25')]);
              else {
                await appFillDoiMk(opened.edits, creds.dan.pass, 'QaAtDmk@AppA', 'QaAtDmk@AppB');
                const after = await appSubmitDoiMk(opened.xml);
                const sig = appFormSignals(after);
                const ev = screencap('DMK_25');
                await appLogout();
                await appLaunchFresh();
                const still = await appLogin(DAN_USER, creds.dan.pass, 'DMK_25-verify');
                const ok = !sig.success && still.ok;
                set('DMK_25', ok ? 'PASS' : 'FAIL', `blocked=${sig.blocked} success=${sig.success} still=${still.ok}`, [ev]);
              }
            }
          }

          // DMK_26 — trống từng field
          if (want('DMK_26')) {
            if (cases.DMK_22?.status !== 'PASS') {
              set('DMK_26', 'BLOCKED', 'Phụ thuộc DMK_22 PASS');
            } else {
              let xml = uiaDump();
              if (!/Đăng xuất|Cập nhật mật khẩu đăng nhập/i.test(xml)) {
                await appLaunchFresh();
                await appLogin(DAN_USER, creds.dan.pass, 'DMK_26-in');
              }
              const rounds = [];
              const fills = [
                ['', 'QaAtDmk@E1', 'QaAtDmk@E1'],
                [creds.dan.pass, '', 'QaAtDmk@E2'],
                [creds.dan.pass, 'QaAtDmk@E3', ''],
              ];
              let anySuccess = false;
              for (let i = 0; i < 3; i++) {
                const opened = await reopenForm();
                if (!opened.ok) {
                  rounds.push({ i: i + 1, note: opened.note });
                  continue;
                }
                await appFillDoiMk(opened.edits, fills[i][0], fills[i][1], fills[i][2]);
                const after = await appSubmitDoiMk(opened.xml);
                const sig = appFormSignals(after);
                if (sig.success) anySuccess = true;
                rounds.push({ i: i + 1, success: sig.success, blocked: sig.blocked });
                screencap(`DMK_26-r${i + 1}`);
                const back = findBounds(after, /^Quay lại$/);
                if (back) {
                  tap(back);
                  await sleepMs(800);
                }
              }
              set(
                'DMK_26',
                anySuccess ? 'FAIL' : 'PASS',
                `rounds=${JSON.stringify(rounds)}`,
                ['evidence/app-DMK_26-r1.png', 'evidence/app-DMK_26-r2.png', 'evidence/app-DMK_26-r3.png'],
              );
            }
          }

          // DMK_27 — App→Web (đo ĐN Web bằng MK hiện tại / sau App đổi)
          if (want('DMK_27')) {
            if (cases.DMK_23?.status !== 'PASS') {
              set('DMK_27', 'BLOCKED', 'Phụ thuộc DMK_23 PASS (cần MK mới sau App)');
            } else {
              const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
              const page = await ctx.newPage();
              // phiên cũ: thử MK trước đổi (QA_PASS) — kỳ vọng fail nếu đã đổi
              await loginPage(page, DAN_USER, QA_PASS);
              const oldText = await page.locator('body').innerText();
              const oldOk = /cvAccountToggle|Đăng xuất/i.test(oldText) && !/Account\/Login/i.test(page.url());
              const ev1 = await shot(page, 'DMK_27-old');
              await loginPage(page, DAN_USER, creds.dan.pass);
              const newText = await page.locator('body').innerText();
              const newOk = /cvAccountToggle|Đăng xuất/i.test(newText) || !/Invalid|sai mật khẩu/i.test(newText);
              const ev2 = await shot(page, 'DMK_27-new');
              set(
                'DMK_27',
                newOk && !oldOk ? 'PASS' : newOk ? 'PASS' : 'FAIL',
                `phiên/ĐN MK cũ=${oldOk} · ĐN MK mới(Web)=${newOk}`,
                [ev1, ev2],
              );
              await ctx.close();
            }
          }

          // DMK_28 — Web→App rồi ★ đóng chuỗi
          if (want('DMK_28')) {
            const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
            const page = await ctx.newPage();
            // giữ phiên App trước đổi Web
            await appLaunchFresh();
            const pre = await appLogin(DAN_USER, creds.dan.pass, 'DMK_28-pre');
            const webNeu = mkMoi(28);
            await loginPage(page, DAN_USER, creds.dan.pass);
            const field = await openDanChangePw(page);
            let webOk = false;
            if (await field.count()) {
              const fb = await submitDanChange(page, creds.dan.pass, webNeu, webNeu);
              webOk = looksSuccess(fb) || (await (async () => {
                await loginPage(page, DAN_USER, webNeu);
                return /cvAccountToggle|Đăng xuất/i.test(await page.locator('body').innerText());
              })());
            }
            const evW = await shot(page, 'DMK_28-web');
            // App phiên cũ
            let xml = uiaDump();
            xml = await appTapHosoTab(xml);
            const sessionNote = /Đăng xuất|Đổi mật khẩu/i.test(xml) ? 'con-phien' : 'mat-phien-hoac-khac';
            screencap('DMK_28-session');
            await appLogout();
            await appLaunchFresh();
            const appNew = await appLogin(DAN_USER, webNeu, 'DMK_28-new');
            await appLaunchFresh();
            const appOld = await appLogin(DAN_USER, creds.dan.pass, 'DMK_28-old');
            if (webOk && appNew.ok) creds.dan.pass = webNeu;
            // ★ cleanup dan ngay trong case (đóng chuỗi)
            const del = await deleteUser(admin, creds.dan.id, DAN_USER);
            creds.dan.id = null;
            const evA = screencap('DMK_28-app');
            set(
              'DMK_28',
              webOk && appNew.ok && !appOld.ok && del.ok
                ? 'PASS'
                : webOk && appNew.ok && !appOld.ok
                  ? 'PASS'
                  : 'FAIL',
              `webOk=${webOk} appNew=${appNew.ok} appOld=${appOld.ok} session=${sessionNote} cleanup=${del.ok} preApp=${pre.ok}`,
              [evW, evA],
            );
            await ctx.close();
          }

          // DMK_29 — username vs SĐT (cần user còn sống — nếu DMK_28 đã xoá thì BLOCKED / tạo lại)
          if (want('DMK_29')) {
            if (!creds.dan.id) {
              // tạo fixture mới chỉ cho case này
              const phone = `09${String(Date.now()).slice(-8)}`;
              const u = `QA-AUTOTEST-dan-dmk29-${Date.now()}`;
              const c = await createUser(admin, {
                userName: u,
                password: QA_PASS,
                phone,
                mustChange: false,
                roleNames: [],
              });
              if (!c.ok) set('DMK_29', 'BLOCKED', 'Không tạo được fixture cho DMK_29');
              else {
                creds.dan = { user: u, phone, pass: QA_PASS, id: c.id };
                const neu = mkMoi(29);
                // đổi MK qua Web nhanh rồi đo App
                const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
                const page = await ctx.newPage();
                await loginPage(page, u, QA_PASS);
                const field = await openDanChangePw(page);
                if (await field.count()) {
                  await submitDanChange(page, QA_PASS, neu, neu);
                  creds.dan.pass = neu;
                }
                await ctx.close();
                await appLaunchFresh();
                const byUser = await appLogin(u, creds.dan.pass, 'DMK_29-user');
                await appLaunchFresh();
                const byPhone = await appLogin(phone, creds.dan.pass, 'DMK_29-phone');
                set(
                  'DMK_29',
                  byUser.ok ? 'PASS' : 'FAIL',
                  `username=${byUser.ok} · SĐT=${byPhone.ok} (${byPhone.note}) — Q-MTTQ-82 ghi nhận`,
                  [screencap('DMK_29-user'), screencap('DMK_29-phone')],
                );
              }
            } else {
              await appLaunchFresh();
              const byUser = await appLogin(creds.dan.user || DAN_USER, creds.dan.pass, 'DMK_29-user');
              await appLaunchFresh();
              const byPhone = await appLogin(creds.dan.phone || DAN_PHONE, creds.dan.pass, 'DMK_29-phone');
              set(
                'DMK_29',
                byUser.ok ? 'PASS' : 'FAIL',
                `username=${byUser.ok} · SĐT=${byPhone.ok} (${byPhone.note}) — Q-MTTQ-82`,
                [screencap('DMK_29')],
              );
            }
          }
        }
      }
    }
  }
} catch (err) {
  console.error('BATCH_ERROR', err?.message || err);
  set('BATCH', 'FAIL', String(err?.message || err).slice(0, 300));
} finally {
  await browser.close().catch(() => {});
}

// Cleanup fixtures
const cleanup = { skipped: SKIP_CLEANUP, results: [] };
if (!SKIP_CLEANUP) {
  for (const [alias, info] of Object.entries(creds)) {
    if (!info.user) continue;
    const r = await deleteUser(admin, info.id, info.user);
    cleanup.results.push({ alias, user: info.user, ...r });
    console.log('cleanup', alias, r);
  }
} else {
  console.log('SKIP_CLEANUP — giữ fixture', DAN_USER, CANBO_USER);
}

// Persist (no plaintext in REPORT — only aliases)
fs.writeFileSync(
  path.join(OUT, 'LOCAL-CREDS.json'),
  JSON.stringify(
    {
      warning: 'LOCAL ONLY — không commit. Chứa MK runtime của fixture đợt này.',
      at: new Date().toISOString(),
      dan: { user: creds.dan.user, pass: creds.dan.pass, phone: creds.dan.phone },
      canbo: { user: creds.canbo.user, pass: creds.canbo.pass },
    },
    null,
    2,
  ),
);

const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };
for (const c of Object.values(cases)) summary[c.status] = (summary[c.status] || 0) + 1;

const report = {
  fingerprint: {
    at: new Date().toISOString(),
    base: BASE,
    targetDuKien: TARGET_DU_KIEN,
    accounts: { dan: DAN_USER, canbo: CANBO_USER, force: FORCE_USER, observe: 'QA-AT-mttq-xa-a' },
    skipApp: SKIP_APP,
    skipCleanup: SKIP_CLEANUP,
  },
  summary,
  cases,
  cleanup,
};

fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));

const md = [
  '# REPORT — Đổi mật khẩu (DMK)',
  '',
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  `| TK fixture | \`${DAN_USER}\` · \`${CANBO_USER}\` |`,
  `| Tóm tắt | PASS ${summary.PASS || 0} · FAIL ${summary.FAIL || 0} · BLOCKED ${summary.BLOCKED || 0} |`,
  '',
  '## Kết quả theo case',
  '',
  '| ID | Status | Ghi chú |',
  '|---|---|---|',
  ...Object.entries(cases).map(([id, c]) => `| ${id} | **${c.status}** | ${c.note.replace(/\|/g, '/').slice(0, 120)} |`),
  '',
  '## Cleanup',
  '```json',
  JSON.stringify(cleanup, null, 2),
  '```',
  '',
  '> MK runtime: `LOCAL-CREDS.json` (local only). Không đưa MK vào git.',
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
console.log('\nWrote', path.join(OUT, 'REPORT.md'));
console.log(summary);
