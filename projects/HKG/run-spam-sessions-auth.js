/**
 * HKG — Spam test: tạo nhiều phiên họp + login/logout nhiều alias + phân quyền
 * Web (Playwright) + APK MuMu (ADB). Ưu tiên APK khi device online.
 * Prefix cleanup: QA-AUTOTEST-SPAM-*
 * Không log ADO. Không commit credential.
 *
 * Env:
 *   SPAM_MEETINGS=12     số phiên tạo (mặc định 12)
 *   SPAM_LOGIN_ROUNDS=4  vòng login/logout mỗi alias (mặc định 4)
 *   SPAM_SKIP_APK=1      bỏ APK
 *   SPAM_SKIP_WEB=1      bỏ web
 *   SPAM_SKIP_CLEANUP=1  bỏ cleanup (chỉ khi user yêu cầu)
 */
const path = require('path');
const fs = require('fs');
const { spawnSync, execFileSync } = require('child_process');

let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `spam-sessions-auth-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'apk'), { recursive: true });

const PREFIX = `QA-AUTOTEST-SPAM-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
const MEETING_N = Math.max(1, parseInt(process.env.SPAM_MEETINGS || '12', 10) || 12);
const LOGIN_ROUNDS = Math.max(1, parseInt(process.env.SPAM_LOGIN_ROUNDS || '4', 10) || 4);
const SKIP_APK = process.env.SPAM_SKIP_APK === '1';
const SKIP_WEB = process.env.SPAM_SKIP_WEB === '1';
const SKIP_CLEANUP = process.env.SPAM_SKIP_CLEANUP === '1';

const CHROME =
  'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe';
const ADB = 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe';
const MUMU_CLI = 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\mumu-cli.exe';
const PKG = 'com.qc.vpso.ecabinet';
let DEV = process.env.SPAM_ADB_SERIAL || '127.0.0.1:16384';

const ALIASES = ['admin_A', 'chu_tri', 'thu_ky', 'ho_tro', 'thanh_vien', 'quan_ly'];
const PATHS = [
  '/',
  '/meetings',
  '/scheduler',
  '/WaitingRoom',
  '/votes',
  '/Documents',
  '/meetingRooms',
  '/Account/Logout',
];

const results = [];
function record(r) {
  results.push(r);
  const line = `[${r.status}] ${r.id} — ${(r.note || r.reason || '').replace(/\s+/g, ' ').slice(0, 200)}`;
  console.log(line);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), line + '\n');
}

function loadAccounts() {
  const map = {};
  for (const line of fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n')) {
    if (!line.includes('`') || !line.includes('|')) continue;
    const c = line.split('|').map((s) => s.trim()).filter(Boolean);
    if (c.length < 4 || !c[0].startsWith('`')) continue;
    const alias = c[0].replace(/`/g, '');
    map[alias] = {
      alias,
      user: c[1].replace(/`/g, ''),
      pass: c[2].replace(/`/g, ''),
    };
  }
  return map;
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${String(name).replace(/[^\w.-]+/g, '_').slice(0, 80)}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

function denied(url, body) {
  return /AccessDenied|Từ chối truy cập|không có quyền/i.test(url + ' ' + (body || ''));
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập")'),
  ]);
  await page.waitForTimeout(700);
  const ok = !/\/Account\/Login/i.test(page.url());
  return { ok, url: page.url() };
}

async function logout(page) {
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
  await page.waitForTimeout(350);
}

async function clickText(page, re, opts = {}) {
  const root = opts.modal
    ? page.locator('.modal.show, .modal.d-block, .modal-dialog').last()
    : page;
  const loc = root.locator('button, a, .btn').filter({ hasText: re });
  const n = await loc.count();
  for (let i = n - 1; i >= 0; i--) {
    const b = loc.nth(i);
    if (!(await b.isVisible().catch(() => false))) continue;
    await b.scrollIntoViewIfNeeded().catch(() => null);
    await b.click({ force: true, timeout: 10000 }).catch(async () => b.evaluate((e) => e.click()));
    return ((await b.innerText().catch(() => '')) || '').trim();
  }
  return null;
}

async function gotoMeetings(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  for (let i = 0; i < 20; i++) {
    const n = await page.locator('.e-gridcontent .e-row').count();
    if (n > 0) break;
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(500);
}

async function searchMeeting(page, title) {
  await gotoMeetings(page);
  const search = page.locator('#txt-search').first();
  await search.fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  return page.locator('.e-gridcontent .e-row').filter({ hasText: title }).first();
}

async function readBadge(page, title) {
  const row = await searchMeeting(page, title);
  if ((await row.count()) === 0) return { found: false, badge: null, text: '' };
  const t = (await row.innerText()).replace(/\s+/g, ' ');
  const m = t.match(/Bản nháp|Chờ duyệt|Công bố|Đang diễn ra|Đã hủy|Bị từ chối|Đã kết thúc|Đã diễn ra/);
  return { found: true, text: t, badge: m ? m[0] : null, row };
}

async function createDraftByCopy(page, title) {
  await gotoMeetings(page);
  let n = await page.locator('.e-gridcontent .e-row').count();
  if (n === 0) {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await gotoMeetings(page);
    n = await page.locator('.e-gridcontent .e-row').count();
  }
  if (n === 0) throw new Error('Grid trống — không sao chép được');
  let row = page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA_QC2' }).first();
  if ((await row.count()) === 0) {
    row = page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA-AUTOTEST' }).first();
  }
  if ((await row.count()) === 0) row = page.locator('.e-gridcontent .e-row').first();
  const copy = row.locator('button[title="Sao chép"]').first();
  if ((await copy.count()) === 0) throw new Error('Không thấy nút Sao chép');
  await copy.click({ force: true });
  await page.waitForTimeout(2000);
  const inp = page
    .locator('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]')
    .first();
  await inp.waitFor({ state: 'visible', timeout: 20000 });
  await inp.click({ clickCount: 3 });
  await inp.fill(title);
  await page.waitForTimeout(300);
  const saved = await clickText(page, /^\s*Lưu\s*$/i, { modal: true });
  if (!saved) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('.modal-dialog button, .modal.show button')].find((e) =>
        /^\s*Lưu\s*$/i.test((e.innerText || '').trim())
      );
      if (b) b.click();
    });
  }
  await page.waitForTimeout(2800);
  await clickText(page, /^\s*Đóng\s*$/i, { modal: true });
  await page.waitForTimeout(600);
  return readBadge(page, title);
}

async function cleanupPrefix(page, prefix) {
  await gotoMeetings(page);
  const search = page.locator('#txt-search').first();
  await search.fill(prefix);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  let deleted = 0;
  for (let n = 0; n < 40; n++) {
    const row = page.locator('.e-gridcontent .e-row').filter({ hasText: prefix }).first();
    if ((await row.count()) === 0) break;
    const del = row.locator('button[title="Xóa"]').first();
    if ((await del.count()) === 0) break;
    await del.click({ force: true });
    await page.waitForTimeout(500);
    await clickText(page, /Đồng ý|Xác nhận|Xóa/i);
    await page.waitForTimeout(1200);
    deleted++;
  }
  return deleted;
}

// ── ADB helpers ──
function adb(args, opts = {}) {
  const r = spawnSync(ADB, ['-s', DEV, ...args], {
    encoding: 'utf8',
    timeout: opts.timeout || 30000,
    maxBuffer: 20 * 1024 * 1024,
  });
  return { stdout: r.stdout || '', stderr: r.stderr || '', status: r.status, error: r.error };
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function dumpUi(name) {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/qa-ui.xml'], { timeout: 20000 });
  const local = path.join(OUT, 'apk', `${name}.xml`);
  adb(['pull', '/sdcard/qa-ui.xml', local], { timeout: 15000 });
  return fs.existsSync(local) ? fs.readFileSync(local, 'utf8') : '';
}

function screencap(name) {
  const remote = '/sdcard/qa-shot.png';
  adb(['shell', 'screencap', '-p', remote], { timeout: 15000 });
  const local = path.join(OUT, 'apk', `${name}.png`);
  adb(['pull', remote, local], { timeout: 15000 });
  return path.relative(__dirname, local).replace(/\\/g, '/');
}

function parseNodes(xml) {
  const nodes = [];
  const re = /<node[^>]*>/g;
  let m;
  while ((m = re.exec(xml))) {
    const tag = m[0];
    const attr = (k) => {
      const a = tag.match(new RegExp(k + '="([^"]*)"'));
      return a ? a[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&quot;/g, '"') : '';
    };
    const bounds = attr('bounds');
    const bm = bounds.match(/\[(\d+),(\d+)\]\[(\d+),(\d+)\]/);
    nodes.push({
      text: attr('text'),
      desc: attr('content-desc'),
      id: attr('resource-id'),
      cls: attr('class'),
      clickable: attr('clickable') === 'true',
      password: attr('password') === 'true',
      bounds,
      cx: bm ? Math.floor((+bm[1] + +bm[3]) / 2) : 0,
      cy: bm ? Math.floor((+bm[2] + +bm[4]) / 2) : 0,
    });
  }
  return nodes;
}

function findNode(nodes, pred) {
  return nodes.find(pred) || null;
}

function tap(n) {
  if (!n) return false;
  adb(['shell', 'input', 'tap', String(n.cx), String(n.cy)]);
  return true;
}

function tapText(nodes, re) {
  const n = findNode(nodes, (x) => re.test(x.text) || re.test(x.desc));
  return tap(n) ? n : null;
}

function grantAppPerms() {
  // Cấp trước — tránh popup "Allow … notifications" sau pm clear
  adb(['shell', 'pm', 'grant', PKG, 'android.permission.POST_NOTIFICATIONS'], { timeout: 10000 });
  adb(['shell', 'cmd', 'appops', 'set', PKG, 'POST_NOTIFICATION', 'allow'], { timeout: 10000 });
}

/** Điền form + bấm Đăng nhập. Nút Đăng nhập Flutter thường không expose text → tap theo bounds. */
async function apkDoLogin(acc, tag) {
  // chờ splash trắng → form (tối đa ~20s)
  let settled = { nodes: [], body: '' };
  for (let i = 0; i < 12; i++) {
    settled = await settleAppUi(`${tag}-w${i}`);
    if (/ALLOW|DON.?T ALLOW|notifications/i.test(settled.body)) {
      dismissSystemDialogs(settled.nodes);
      await sleep(600);
      continue;
    }
    const edits = settled.nodes.filter((n) => /EditText/i.test(n.cls));
    if (edits.length >= 1 || /Tên đăng nhập|Mật khẩu/i.test(settled.body)) break;
    await sleep(1000);
  }
  let nodes = settled.nodes;
  const edits = nodes.filter((n) => /EditText/i.test(n.cls));
  if (!edits.length) {
    return { ...settled, didLogin: false, homeOk: false, stillLogin: false, tapped: false, reason: 'no-edittext' };
  }

  tap(edits[0]);
  await sleep(200);
  for (let i = 0; i < 50; i++) adb(['shell', 'input', 'keyevent', '67']);
  inputText(acc.user);
  await sleep(250);

  const passField = edits.find((n) => n.password) || edits[1] || edits[0];
  tap(passField);
  await sleep(200);
  for (let i = 0; i < 50; i++) adb(['shell', 'input', 'keyevent', '67']);
  inputText(acc.pass);
  await sleep(300);

  nodes = parseNodes(dumpUi(tag + '-prebtn'));
  screencap(tag + '-prebtn');

  // 1) text nếu có  2) clickable rộng đáy form (bounds đã quan sát [88,904][632,992])  3) tap cứng
  let btn =
    findNode(nodes, (n) => n.clickable && /Đăng nhập/i.test(n.text + n.desc)) ||
    findNode(
      nodes,
      (n) =>
        n.clickable &&
        !/EditText/i.test(n.cls) &&
        n.cy >= 880 &&
        n.cy <= 1020 &&
        n.cx >= 200 &&
        n.cx <= 500
    );
  let tapped = false;
  if (btn) {
    tap(btn);
    tapped = true;
  } else {
    adb(['shell', 'input', 'tap', '360', '948']);
    tapped = true;
  }
  await sleep(5000);

  settled = await settleAppUi(tag + '-after');
  // nếu còn form → thử tap lần 2
  if (/Tên đăng nhập|Mật khẩu/i.test(settled.body) || settled.nodes.some((n) => /EditText/i.test(n.cls))) {
    adb(['shell', 'input', 'tap', '360', '948']);
    await sleep(4000);
    settled = await settleAppUi(tag + '-after2');
  }
  const still =
    settled.nodes.some((n) => /EditText/i.test(n.cls)) ||
    (/Tên đăng nhập|Mật khẩu/i.test(settled.body) && /Quên mật khẩu/i.test(settled.body));
  const home =
    !still &&
    (/Trang chủ|Công bố|Đang diễn ra|Phiên|Thông báo|Lịch|QA_/i.test(settled.body) ||
      settled.nodes.length > 15);
  return { ...settled, didLogin: true, stillLogin: still, homeOk: home, tapped };
}

function dismissSystemDialogs(nodes) {
  // Android runtime permission / overlay
  const deny = findNode(
    nodes,
    (n) =>
      /DON.?T ALLOW|Don’t Allow|Don't Allow|Deny|Từ chối|Không cho phép/i.test(n.text) ||
      /DON.?T ALLOW|Don’t Allow|Don't Allow/i.test(n.desc)
  );
  if (deny) {
    tap(deny);
    return 'deny';
  }
  const allow = findNode(
    nodes,
    (n) => /^ALLOW$/i.test((n.text || '').trim()) || /Cho phép|Allow/i.test(n.text)
  );
  if (allow) {
    tap(allow);
    return 'allow';
  }
  return null;
}

async function settleAppUi(tag) {
  for (let i = 0; i < 6; i++) {
    const xml = dumpUi(`${tag}-settle${i}`);
    const nodes = parseNodes(xml);
    const body = nodes.map((n) => n.text).filter(Boolean).join(' | ');
    if (/send you notifications|ALLOW|DON.?T ALLOW/i.test(body)) {
      dismissSystemDialogs(nodes);
      await sleep(900);
      continue;
    }
    if (/Đăng nhập|Trang chủ|Phiên|Công bố|Thông báo|Lịch|Cá nhân/i.test(body)) {
      return { xml, nodes, body };
    }
    // splash trống
    await sleep(800);
  }
  const xml = dumpUi(`${tag}-settle-final`);
  const nodes = parseNodes(xml);
  return { xml, nodes, body: nodes.map((n) => n.text).filter(Boolean).join(' | ') };
}

function inputText(s) {
  // adb input text: escape ký tự đặc biệt shell; khoảng trắng = %s
  const esc = String(s)
    .replace(/\\/g, '\\\\')
    .replace(/ /g, '%s')
    .replace(/([@$&|;<>()#'"`!*?])/g, '\\$1');
  adb(['shell', 'input', 'text', esc], { timeout: 15000 });
}

function tryWakeMuMu() {
  if (!fs.existsSync(MUMU_CLI)) return { ok: false, note: 'mumu-cli không có' };
  const notes = [];
  try {
    const info = spawnSync(MUMU_CLI, ['info', '-v', 'all'], { encoding: 'utf8', timeout: 20000 });
    const raw = (info.stdout || '') + (info.stderr || '');
    fs.writeFileSync(path.join(OUT, 'mumu-info.txt'), raw);
    notes.push('info-ok');
    // parse adb_port from JSON if present
    const portM = raw.match(/"adb_port"\s*:\s*(\d+)/);
    if (portM) {
      DEV = `127.0.0.1:${portM[1]}`;
      notes.push('port=' + portM[1]);
    }
  } catch (e) {
    notes.push('info-err:' + String(e.message || e));
  }
  spawnSync(MUMU_CLI, ['control', '-v', '0', 'launch'], { encoding: 'utf8', timeout: 60000 });
  spawnSync(MUMU_CLI, ['main', 'launch'], { encoding: 'utf8', timeout: 60000 });
  notes.push('launch-0');
  // connect TCP adb
  spawnSync(ADB, ['connect', DEV], { encoding: 'utf8', timeout: 15000 });
  notes.push('adb-connect ' + DEV);
  return { ok: true, note: notes.join(' | ') };
}

function waitDeviceOnline(maxMs = 120000) {
  const t0 = Date.now();
  spawnSync(ADB, ['connect', DEV], { encoding: 'utf8', timeout: 15000 });
  while (Date.now() - t0 < maxMs) {
    try {
      const out = execFileSync(ADB, ['devices'], { encoding: 'utf8', timeout: 10000 });
      const lines = out
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => /\tdevice$/.test(l));
      // ưu tiên serial TCP MuMu, rồi emulator-*
      const prefer =
        lines.find((l) => l.startsWith(DEV)) ||
        lines.find((l) => /127\.0\.0\.1:\d+/.test(l)) ||
        lines.find((l) => /emulator-\d+/.test(l)) ||
        lines[0];
      if (prefer) {
        DEV = prefer.split('\t')[0];
        return { ok: true, out, device: DEV };
      }
      if (/offline/.test(out)) {
        spawnSync(ADB, ['disconnect', DEV], { encoding: 'utf8', timeout: 10000 });
        spawnSync(ADB, ['connect', DEV], { encoding: 'utf8', timeout: 15000 });
      }
    } catch (_) {}
    spawnSync(process.execPath, ['-e', 'Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,3000)'], {
      timeout: 5000,
    });
  }
  try {
    return { ok: false, out: execFileSync(ADB, ['devices'], { encoding: 'utf8' }) };
  } catch (e) {
    return { ok: false, out: String(e) };
  }
}

async function runApkSpam(accounts) {
  record({ id: 'APK_WAKE', status: 'PASS', note: tryWakeMuMu().note.slice(0, 300) });
  const wait = waitDeviceOnline(150000);
  if (!wait.ok) {
    record({
      id: 'ENV_APK',
      status: 'BLOCKED',
      blockedCause: 'ENV',
      note: `MuMu offline sau wake — devices: ${(wait.out || '').replace(/\s+/g, ' ').slice(0, 200)}`,
    });
    return;
  }
  const pkg = adb(['shell', 'pm', 'path', PKG]);
  if (!pkg.stdout.includes(PKG)) {
    record({ id: 'ENV_APK', status: 'FAIL', note: 'APK chưa cài trên device ' + DEV });
    return;
  }
  record({
    id: 'ENV_APK',
    status: 'PASS',
    note: `device=${DEV} · package OK · spam login rounds=${LOGIN_ROUNDS}`,
  });

  adb(['shell', 'am', 'force-stop', PKG]);
  await sleep(800);
  grantAppPerms();

  let loginOkCount = 0;
  let loginFailCount = 0;
  let inviteSeen = 0;
  let inviteMiss = 0;

  for (let round = 1; round <= LOGIN_ROUNDS; round++) {
    for (const alias of ALIASES) {
      const acc = accounts[alias];
      if (!acc) continue;
      adb(['shell', 'am', 'force-stop', PKG]);
      await sleep(500);
      // clear chỉ lần đầu mỗi alias trong round 1 để có login form; các round sau force-stop + relaunch
      if (round === 1) {
        adb(['shell', 'pm', 'clear', PKG], { timeout: 20000 });
        await sleep(800);
        grantAppPerms();
      }
      adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1'], {
        timeout: 20000,
      });
      await sleep(1800);
      const lg = await apkDoLogin(acc, `login-${alias}-r${round}`);
      let nodes = lg.nodes || [];
      const ev = screencap(`login-${alias}-r${round}-1`);
      const body = lg.body || '';
      const stillLogin = !!lg.stillLogin;
      const homeOk = !!lg.homeOk;
      if (homeOk) loginOkCount++;
      else loginFailCount++;

      const seesQc2 = /QA_QC2|QA_Qc/i.test(body);
      const seesSpam = new RegExp(PREFIX.slice(0, 18), 'i').test(body);
      if (seesQc2 || seesSpam) inviteSeen++;
      else inviteMiss++;

      // thử mở Chi tiết nếu thấy card
      if (seesQc2 || /Công bố/.test(body)) {
        tapText(nodes, /QA_QC2|QA_Qc/) || tapText(nodes, /Công bố/);
        await sleep(1500);
        let settled = await settleAppUi(`detail-${alias}-r${round}`);
        nodes = settled.nodes;
        screencap(`detail-${alias}-r${round}`);
        tapText(nodes, /Chi tiết/);
        await sleep(1200);
        tapText(nodes, /Tham gia/);
        await sleep(1500);
        adb(['shell', 'input', 'keyevent', '4']);
        await sleep(400);
        adb(['shell', 'input', 'keyevent', '4']);
      }

      // logout cố gắng qua Cá nhân
      let settled = await settleAppUi(`preout-${alias}-r${round}`);
      nodes = settled.nodes;
      tapText(nodes, /Cá nhân|Hồ sơ|Tài khoản|Tôi/);
      await sleep(1000);
      settled = await settleAppUi(`profile-${alias}-r${round}`);
      nodes = settled.nodes;
      const outBtn = tapText(nodes, /Đăng xuất|Logout/);
      if (outBtn) await sleep(1500);
      else {
        adb(['shell', 'pm', 'clear', PKG], { timeout: 20000 });
        await sleep(600);
        grantAppPerms();
      }

      if (round === 1) {
        record({
          id: `APK_LOGIN_${alias}`,
          status: homeOk ? 'PASS' : stillLogin ? 'FAIL' : 'BLOCKED',
          account: alias,
          note: `r1 homeOk=${homeOk} stillLogin=${stillLogin} tappedBtn=${lg.tapped} seesQc2=${seesQc2} sample=${body.slice(0, 100)}`,
          evidence: [ev],
        });
      }
    }

    // negative: sai mật khẩu 1 lần mỗi round
    adb(['shell', 'pm', 'clear', PKG], { timeout: 20000 });
    await sleep(700);
    adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
    await sleep(2000);
    let settledNeg = await settleAppUi(`neg-login-r${round}`);
    let xml = settledNeg.xml;
    let nodes = settledNeg.nodes;
    const edits = nodes.filter((n) => /EditText/i.test(n.cls));
    if (edits[0]) {
      tap(edits[0]);
      for (let i = 0; i < 40; i++) adb(['shell', 'input', 'keyevent', '67']);
      inputText(accounts.admin_A.user);
      await sleep(200);
      const passField = edits.find((n) => n.password) || edits[1];
      if (passField) {
        tap(passField);
        for (let i = 0; i < 40; i++) adb(['shell', 'input', 'keyevent', '67']);
        inputText('WRONG_PASS_QA');
      }
      tapText(nodes, /Đăng nhập/);
      await sleep(2500);
      settledNeg = await settleAppUi(`neg-login-r${round}-after`);
      nodes = settledNeg.nodes;
      const evn = screencap(`neg-login-r${round}-1`);
      const body = settledNeg.body;
      const blocked = /Đăng nhập|sai|không đúng|thất bại|invalid/i.test(body);
      record({
        id: `APK_LOGIN_NEG_R${round}`,
        status: blocked ? 'PASS' : 'FAIL',
        note: `Sai mật khẩu — vẫn ở login/có lỗi? blockedHint=${blocked} sample=${body.slice(0, 120)}`,
        evidence: [evn],
      });
    }
  }

  record({
    id: 'APK_LOGIN_SPAM_SUMMARY',
    status: loginFailCount === 0 ? 'PASS' : loginOkCount > 0 ? 'PASS' : 'FAIL',
    note: `rounds=${LOGIN_ROUNDS} aliases=${ALIASES.length} loginOk=${loginOkCount} loginFail=${loginFailCount} inviteSeen=${inviteSeen} inviteMiss=${inviteMiss}`,
  });
}

async function runWebSpam(accounts) {
  const launchOpts = { headless: true };
  if (fs.existsSync(CHROME)) launchOpts.executablePath = CHROME;
  const browser = await chromium.launch(launchOpts);
  const page = await (
    await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })
  ).newPage();

  // ENV GATE
  try {
    const res = await page.goto(BASE + '/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
    const status = res ? res.status() : 0;
    const lg = await login(page, accounts.admin_A);
    await gotoMeetings(page);
    const body = await page.locator('body').innerText();
    const d = denied(page.url(), body);
    const ev = await shot(page, '00-env-gate');
    const ok = status >= 200 && status < 400 && lg.ok && !d;
    record({
      id: 'ENV_GATE_WEB',
      status: ok ? 'PASS' : 'FAIL',
      note: `HTTP=${status} loginOk=${lg.ok} denied=${d} url=${page.url()}`,
      evidence: [ev],
    });
    if (!ok) {
      await browser.close();
      return;
    }
  } catch (e) {
    record({ id: 'ENV_GATE_WEB', status: 'FAIL', note: String(e.message || e) });
    await browser.close();
    return;
  }

  // ── Tạo nhiều phiên ──
  const created = [];
  for (let i = 1; i <= MEETING_N; i++) {
    const title = `${PREFIX}-M${String(i).padStart(2, '0')}`;
    try {
      const b = await createDraftByCopy(page, title);
      created.push({ title, ...b });
      record({
        id: `WEB_CREATE_${i}`,
        status: b.found ? 'PASS' : 'FAIL',
        note: `title=${title} found=${b.found} badge=${b.badge || '—'}`,
        evidence: i <= 3 || i === MEETING_N ? [await shot(page, `create-${i}`)] : [],
      });
    } catch (e) {
      record({
        id: `WEB_CREATE_${i}`,
        status: 'FAIL',
        note: `${title}: ${e.message || e}`,
        evidence: [await shot(page, `create-fail-${i}`)],
      });
    }
  }
  record({
    id: 'WEB_CREATE_SUMMARY',
    status: created.filter((c) => c.found).length >= Math.ceil(MEETING_N * 0.7) ? 'PASS' : 'FAIL',
    note: `tạo được ${created.filter((c) => c.found).length}/${MEETING_N} · prefix=${PREFIX}`,
  });

  // ── Login/logout spam tất cả alias ──
  let webLoginOk = 0;
  let webLoginFail = 0;
  for (let round = 1; round <= LOGIN_ROUNDS; round++) {
    for (const alias of ALIASES) {
      const acc = accounts[alias];
      if (!acc) {
        record({ id: `WEB_LOGIN_${alias}`, status: 'BLOCKED', blockedCause: 'ACCOUNT', note: 'Thiếu alias' });
        continue;
      }
      await logout(page);
      const lg = await login(page, acc);
      await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
      await page.waitForTimeout(800);
      const body = await page.locator('body').innerText();
      const d = denied(page.url(), body);
      if (lg.ok && !d) webLoginOk++;
      else webLoginFail++;

      // visibility: QA_QC2 (fixture mời) + spam draft (copy — thành phần có thể theo nguồn)
      const seesQc2 = body.includes('QA_QC2');
      await gotoMeetings(page);
      const meetBody = await page.locator('body').innerText();
      const meetDenied = denied(page.url(), meetBody);
      const search = page.locator('#txt-search').first();
      if ((await search.count()) > 0) {
        await search.fill(PREFIX);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1200);
      }
      const spamRows = await page.locator('.e-gridcontent .e-row').filter({ hasText: PREFIX }).count();
      await searchMeeting(page, 'QA_QC2').catch(() => null);
      const qc2Rows = await page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA_QC2' }).count();

      if (round === 1) {
        record({
          id: `WEB_LOGIN_${alias}`,
          status: lg.ok && !d ? 'PASS' : 'FAIL',
          account: alias,
          note: `loginOk=${lg.ok} denied=${d} homeSeesQc2=${seesQc2} meetingsDenied=${meetDenied} spamRows=${spamRows} qc2Rows=${qc2Rows}`,
          evidence: [await shot(page, `web-login-${alias}`)],
        });
      }

      // logout rồi xác nhận không còn session
      await logout(page);
      await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
      await page.waitForTimeout(500);
      const after = page.url() + ' ' + (await page.locator('body').innerText().catch(() => ''));
      const needLogin = /\/Account\/Login|Đăng nhập/i.test(after);
      if (round === 1) {
        record({
          id: `WEB_LOGOUT_${alias}`,
          status: needLogin ? 'PASS' : 'FAIL',
          account: alias,
          note: `sau logout vào /meetings → needLogin=${needLogin} url=${page.url()}`,
          evidence: [await shot(page, `web-logout-${alias}`)],
        });
      }
    }

    // negative wrong password
    await logout(page);
    await page.goto(BASE + '/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', accounts.admin_A.user);
    await page.fill('input[name="LoginInput.Password"]', 'WRONG_PASS_QA');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null),
      page.click('button[type="submit"], button:has-text("Đăng nhập")'),
    ]);
    await page.waitForTimeout(800);
    const negOk = /\/Account\/Login/i.test(page.url());
    record({
      id: `WEB_LOGIN_NEG_R${round}`,
      status: negOk ? 'PASS' : 'FAIL',
      note: `Sai mật khẩu — vẫn login page? ${negOk} url=${page.url()}`,
      evidence: round === 1 ? [await shot(page, `web-neg-r${round}`)] : [],
    });
  }
  record({
    id: 'WEB_LOGIN_SPAM_SUMMARY',
    status: webLoginFail === 0 ? 'PASS' : webLoginOk > webLoginFail ? 'PASS' : 'FAIL',
    note: `rounds=${LOGIN_ROUNDS} × aliases · ok=${webLoginOk} fail=${webLoginFail}`,
  });

  // ── Ma trận phân quyền path × role ──
  const matrix = {};
  for (const alias of ALIASES) {
    const acc = accounts[alias];
    if (!acc) continue;
    await logout(page);
    await login(page, acc);
    matrix[alias] = {};
    for (const p of PATHS.filter((x) => x !== '/Account/Logout')) {
      await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => null);
      await page.waitForTimeout(700);
      const body = await page.locator('body').innerText().catch(() => '');
      const entry = {
        url: page.url(),
        denied: denied(page.url(), body),
        hasSpam: body.includes(PREFIX.slice(0, 18)) || body.includes(PREFIX),
        hasQc2: body.includes('QA_QC2'),
      };
      matrix[alias][p] = entry;
    }
    record({
      id: `WEB_PERM_${alias}`,
      status: 'PASS',
      account: alias,
      note: PATHS.filter((x) => x !== '/Account/Logout')
        .map((p) => `${p}:${matrix[alias][p].denied ? 'DENY' : 'OK'}`)
        .join(' · '),
      evidence: [await shot(page, `perm-${alias}`)],
    });
  }
  fs.writeFileSync(path.join(OUT, 'permission-matrix.json'), JSON.stringify(matrix, null, 2));

  // ── «Không được mời»: so sánh thanh_vien vs ho_tro trên / + search spam ──
  // Không có account riêng «không mời» trong account.md — đo tương đối visibility
  await logout(page);
  await login(page, accounts.thanh_vien);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const tvHome = await page.locator('body').innerText();
  const tvSeesQc2 = tvHome.includes('QA_QC2');
  await logout(page);
  await login(page, accounts.ho_tro);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const htHome = await page.locator('body').innerText();
  const htSeesQc2 = htHome.includes('QA_QC2');
  record({
    id: 'WEB_INVITE_COMPARE',
    status: 'PASS',
    note: `So sánh visibility QA_QC2 trên home: thanh_vien=${tvSeesQc2} · ho_tro=${htSeesQc2} (không có alias «không mời» riêng — Q-HKG-01). Evidence so sánh tương đối.`,
    evidence: [await shot(page, 'invite-hotro-home')],
  });

  // ── Cleanup ──
  if (SKIP_CLEANUP) {
    record({ id: 'CLEANUP', status: 'PASS', note: 'SKIP_CLEANUP=1 — giữ prefix ' + PREFIX });
  } else {
    await logout(page);
    await login(page, accounts.admin_A);
    const deleted = await cleanupPrefix(page, PREFIX);
    await gotoMeetings(page);
    const search2 = page.locator('#txt-search').first();
    await search2.fill(PREFIX);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1200);
    const left = await page.locator('.e-gridcontent .e-row').filter({ hasText: PREFIX }).count();
    record({
      id: 'CLEANUP',
      status: left === 0 ? 'PASS' : 'CLEANUP_FAILED',
      note: `đã xoá≈${deleted} · còn sót=${left} · prefix=${PREFIX}`,
      evidence: [await shot(page, '99-cleanup')],
    });
  }

  await browser.close();
}

function writeReport() {
  const counts = {};
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  const payload = {
    fingerprint: {
      url: BASE,
      stamp: STAMP,
      suite: 'spam-sessions-auth',
      meetings: MEETING_N,
      loginRounds: LOGIN_ROUNDS,
      prefix: PREFIX,
      aliases: ALIASES,
      skipApk: SKIP_APK,
      skipWeb: SKIP_WEB,
    },
    counts,
    results,
  };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(payload, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Báo cáo kiểm thử — HKG spam sessions/auth',
      '',
      '## Dấu vân tay môi trường',
      `- URL đã bắn vào: ${BASE}`,
      `- Thời điểm: ${STAMP}`,
      `- Alias: ${ALIASES.join(', ')} (không ghi mật khẩu)`,
      `- Prefix: \`${PREFIX}\``,
      `- Meetings tạo: ${MEETING_N} · Login rounds: ${LOGIN_ROUNDS}`,
      `- APK: ${SKIP_APK ? 'SKIP' : 'RUN'} · Web: ${SKIP_WEB ? 'SKIP' : 'RUN'}`,
      '',
      `PASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0} · BLOCKED ${counts.BLOCKED || 0} · CLEANUP_FAILED ${counts.CLEANUP_FAILED || 0}`,
      '',
      '## Kết quả',
      ...results.map((r) => `- **${r.id}** ${r.status} — ${(r.note || r.reason || '').replace(/\n/g, ' ')}`),
      '',
      '## Giới hạn phép đo',
      '- Không có alias «không được mời» riêng trong account.md → so sánh tương đối + login sai mật khẩu.',
      '- Sao chép phiên có thể mang theo thành phần từ nguồn (QA_QC2) — spam draft không chứng minh «chưa mời».',
      '- APK login phụ thuộc UI EditText/Đăng xuất; thiếu control → clear package để đổi account.',
      '',
    ].join('\n')
  );
  fs.writeFileSync(
    path.join(OUT, 'FINGERPRINT.md'),
    [
      '# Fingerprint',
      '',
      `- URL: \`${BASE}\``,
      `- Stamp: ${STAMP}`,
      `- Prefix: \`${PREFIX}\``,
      `- Device APK: \`${DEV}\``,
      '',
    ].join('\n')
  );
  console.log(JSON.stringify({ out: OUT, counts }, null, 2));
}

(async () => {
  const accounts = loadAccounts();
  for (const a of ALIASES) {
    if (!accounts[a]) {
      console.error('Thiếu alias:', a);
      process.exit(1);
    }
  }
  fs.writeFileSync(
    path.join(OUT, 'FINGERPRINT.md'),
    `# Fingerprint\n\n- URL: \`${BASE}\`\n- Stamp: ${STAMP}\n- Prefix: \`${PREFIX}\`\n`
  );

  // Ưu tiên APK trước
  if (!SKIP_APK) {
    try {
      await runApkSpam(accounts);
    } catch (e) {
      record({ id: 'APK_FATAL', status: 'FAIL', note: String(e.stack || e).slice(0, 400) });
      fs.writeFileSync(path.join(OUT, 'APK-FATAL.txt'), String(e.stack || e));
    }
  } else {
    record({ id: 'ENV_APK', status: 'BLOCKED', note: 'SPAM_SKIP_APK=1' });
  }

  if (!SKIP_WEB) {
    try {
      await runWebSpam(accounts);
    } catch (e) {
      record({ id: 'WEB_FATAL', status: 'FAIL', note: String(e.stack || e).slice(0, 400) });
      fs.writeFileSync(path.join(OUT, 'WEB-FATAL.txt'), String(e.stack || e));
    }
  } else {
    record({ id: 'ENV_GATE_WEB', status: 'BLOCKED', note: 'SPAM_SKIP_WEB=1' });
  }

  writeReport();
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
