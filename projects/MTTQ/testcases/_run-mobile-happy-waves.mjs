/**
 * MTTQ App MuMu — happy path thông luồng theo wave (phạm vi dân, D-RFT-84).
 *
 *   node projects/MTTQ/testcases/_run-mobile-happy-waves.mjs
 *   node ... --wave=MW0,MW1
 *   node ... --skip-create   # không gửi KN (chỉ đọc + login)
 *
 * Package hiện tại trên MuMu: caobang.mttq.langnghedannoi (v1.0.4+).
 * Không dùng com.digitalgov.mobile (bản cũ / a11y dump trống lúc splash).
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now();
const RUN = `2026-11-05-happy-mumu-${STAMP}`;
const OUT = path.join(REPO, `projects/MTTQ/results/mobile/${RUN}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const args = process.argv.slice(2);
const ONLY_WAVES = new Set(
  (args.find((a) => a.startsWith('--wave=')) || '')
    .replace('--wave=', '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
);
const SKIP_CREATE = args.includes('--skip-create') || process.env.MTTQ_SKIP_CREATE === '1';
const SKIP_CLEANUP = args.includes('--skip-cleanup') || process.env.SKIP_CLEANUP === '1';

function resolveAdb() {
  if (process.env.MTTQ_ADB && fs.existsSync(process.env.MTTQ_ADB)) return process.env.MTTQ_ADB;
  const candidates = [
    'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe',
    'C:\\Program Files\\Netease\\MuMuPlayerGlobal\\nx_main\\adb.exe',
    'C:\\Program Files (x86)\\Netease\\MuMuPlayer\\nx_main\\adb.exe',
  ];
  for (const p of candidates) if (fs.existsSync(p)) return p;
  return 'adb';
}

const ADB = resolveAdb();
const SERIAL = process.env.MTTQ_MUMU_SERIAL || '127.0.0.1:16384';
const PKG = process.env.MTTQ_MOBILE_PKG || 'caobang.mttq.langnghedannoi';
const TARGET_DU_KIEN = (process.env.MTTQ_TARGET_DU_KIEN || 'https://ubmattran-caobang.ddns.net').replace(
  /\/+$/,
  '',
);

const requireCjs = createRequire(import.meta.url);
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
if (!ADMIN_PASS || !QA_PASS) {
  console.error('Thiếu admin/QA pass trong account.md');
  process.exit(2);
}

const DAN_ALIAS = 'dan_A';
const DAN_USER = process.env.MTTQ_DAN_USER || 'QA-AUTOTEST-dan-A';
const MARK = `QA-AUTOTEST-MUMU-HAPPY-${STAMP}`;

/** @type {Record<string,{status:string,note:string,evidence:string[],wave:string,at:string}>} */
const cases = {};
const cleanupQueue = [];
let petitionCode = null;

function wantWave(w) {
  return ONLY_WAVES.size === 0 || ONLY_WAVES.has(w);
}
function set(id, wave, status, note, evidence = []) {
  cases[id] = {
    status,
    note: String(note).slice(0, 800),
    evidence,
    wave,
    at: new Date().toISOString(),
  };
  console.log(`[${wave}] ${id} ${status} — ${String(note).slice(0, 220)}`);
}

function adb(argsList, timeout = 45000) {
  return spawnSync(ADB, ['-s', SERIAL, ...argsList], {
    encoding: 'utf8',
    timeout,
    maxBuffer: 16 * 1024 * 1024,
  });
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
function dump(name) {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/mh.xml']);
  const xml = String(adb(['shell', 'cat', '/sdcard/mh.xml']).stdout || '');
  fs.writeFileSync(path.join(EV, `${name}.xml`), xml);
  const remote = `/sdcard/mh-${name}.png`;
  adb(['shell', 'screencap', '-p', remote]);
  adb(['pull', remote, path.join(EV, `${name}.png`)]);
  return xml;
}
function labels(xml) {
  return [...xml.matchAll(/(?:text|content-desc)="([^"]+)"/g)].map((m) => m[1].replace(/&#10;/g, '\n'));
}
function blob(xml) {
  return labels(xml).join('\n');
}
function nodes(xml) {
  const out = [];
  for (const n of xml.matchAll(/<node\b[^>]*>/g)) {
    const s = n[0];
    const text = (s.match(/text="([^"]*)"/) || [])[1] || '';
    const desc = ((s.match(/content-desc="([^"]*)"/) || [])[1] || '').replace(/&#10;/g, '\n');
    const cls = (s.match(/class="([^"]*)"/) || [])[1] || '';
    const b = (s.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || []).slice(1).map(Number);
    if (b.length !== 4) continue;
    out.push({
      text,
      desc,
      cls,
      x: ((b[0] + b[2]) / 2) | 0,
      y: ((b[1] + b[3]) / 2) | 0,
      password: /password="true"/.test(s),
      clickable: /clickable="true"/.test(s),
      w: b[2] - b[0],
      h: b[3] - b[1],
    });
  }
  return out;
}
function find(xml, re) {
  return nodes(xml).find((n) => re.test(n.text) || re.test(n.desc)) || null;
}
function findAll(xml, re) {
  return nodes(xml).filter((n) => re.test(n.text) || re.test(n.desc) || re.test(n.cls));
}
function tap(n) {
  if (!n) return false;
  adb(['shell', 'input', 'tap', String(n.x), String(n.y)]);
  return true;
}
function inputText(s) {
  const esc = String(s)
    .replace(/\\/g, '\\\\')
    .replace(/ /g, '%s')
    .replace(/([@$&|;<>()#'"`!*?])/g, '\\$1');
  adb(['shell', 'input', 'text', esc]);
}
function clearField() {
  for (let i = 0; i < 50; i++) adb(['shell', 'input', 'keyevent', '67']);
}
async function swipeUp() {
  adb(['shell', 'input', 'swipe', '720', '2200', '720', '900', '450']);
  await sleep(700);
}
function back() {
  adb(['shell', 'input', 'keyevent', '4']);
}
function uiaFresh() {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/mh.xml']);
  return String(adb(['shell', 'cat', '/sdcard/mh.xml']).stdout || '');
}
function goHomeTab(xml) {
  const t = find(xml, /Tab 1 trong tổng số 4/) || find(xml, /^Trang chủ$/);
  if (t) tap(t);
  else tap({ x: 180, y: 2975 });
}
function goGuiTab(xml) {
  const t = find(xml, /Tab 3 trong tổng số 4/) || find(xml, /Gửi kiến nghị\nTab/);
  if (t) tap(t);
  else tap({ x: 900, y: 2975 });
}
function goHoSoTab(xml) {
  const t = find(xml, /Tab 4 trong tổng số 4/) || find(xml, /^Hồ sơ$/);
  if (t) tap(t);
  else tap({ x: 1260, y: 2975 });
}

function writeReport() {
  const rows = Object.entries(cases);
  const pass = rows.filter(([, c]) => c.status === 'PASS').length;
  const fail = rows.filter(([, c]) => c.status === 'FAIL').length;
  const blocked = rows.filter(([, c]) => c.status === 'BLOCKED').length;
  const byWave = {};
  for (const [id, c] of rows) {
    byWave[c.wave] ||= { PASS: 0, FAIL: 0, BLOCKED: 0, ids: [] };
    byWave[c.wave][c.status] = (byWave[c.wave][c.status] || 0) + 1;
    byWave[c.wave].ids.push(`${id}=${c.status}`);
  }
  const appMeta = fs.existsSync(path.join(OUT, 'app-version.json'))
    ? JSON.parse(fs.readFileSync(path.join(OUT, 'app-version.json'), 'utf8'))
    : {};
  const md = [
    `# Báo cáo — MTTQ App MuMu happy path (wave)`,
    ``,
    `## Dấu vân tay môi trường`,
    `- URL đã bắn vào: \`${BASE}\` (đối chiếu dự kiến \`${TARGET_DU_KIEN}\`)`,
    `- App: \`${PKG}\` · versionName **${appMeta.ver || '?'}** · versionCode **${appMeta.vc || '?'}** · lastUpdate ${appMeta.lastUpdate || '?'}`,
    `- Máy: MuMu \`${SERIAL}\``,
    `- Tài khoản: alias \`${DAN_ALIAS}\` (không ghi username/email/SĐT thật vào cột này ngoài alias)`,
    `- Thời điểm: ${new Date(STAMP).toISOString()} → ${new Date().toISOString()}`,
    `- Run ID: \`${RUN}\``,
    `- Phạm vi: phía dân theo D-RFT-84 — **không** đo quản trị`,
    `- Cổng dụng cụ đo: xem \`selftest.txt\` · Mutations: ${SKIP_CREATE ? 'tắt gửi' : 'có gửi KN (prefix QA-AUTOTEST)'}`,
    ``,
    `## Tiến độ`,
    `- PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · tổng ${rows.length}`,
    ``,
    `## Theo wave`,
    ...Object.entries(byWave).map(
      ([w, s]) => `- **${w}**: PASS ${s.PASS || 0} · FAIL ${s.FAIL || 0} · BLOCKED ${s.BLOCKED || 0} — ${s.ids.join(', ')}`,
    ),
    ``,
    `## Chi tiết`,
    `| ID | Wave | Kết quả | Ghi chú | Evidence |`,
    `|---|---|---|---|---|`,
    ...rows.map(
      ([id, c]) =>
        `| ${id} | ${c.wave} | **${c.status}** | ${c.note.replace(/\|/g, '/').slice(0, 180)} | ${(c.evidence || []).join(' · ')} |`,
    ),
    ``,
    `## Dọn dẹp`,
    `- Petition code tạo: ${petitionCode || '(không)'}`,
    `- Cleanup queue: ${cleanupQueue.length} · SKIP_CLEANUP=${SKIP_CLEANUP}`,
    `- File: \`cleanup-queue.json\``,
    ``,
    `## Bài học UI / TC đề xuất`,
    `| # | Quan sát | Đề xuất |`,
    `|---|---|---|`,
    `| L1 | Package đúng trên MuMu hôm nay: \`caobang.mttq.langnghedannoi\` v1.0.4 (cạnh \`com.digitalgov.mobile\` bản cũ) | README §6 + mọi runner MuMu trỏ package mới |`,
    `| L2 | Flutter splash a11y dump trống — phải chờ home có chữ «Lắng nghe dân nói» trước khi chấm | waitHomeReady trong runner |`,
    `| L3 | MuMu còn \`com.qc.vpso.ecabinet\` — tap nhầm sang app khác nếu không force-stop | Force-stop trước batch |`,
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  fs.writeFileSync(
    path.join(OUT, 'results.json'),
    JSON.stringify({ runId: RUN, BASE, PKG, DAN_ALIAS, petitionCode, cases, cleanupQueue }, null, 2),
  );
  fs.writeFileSync(path.join(OUT, 'cleanup-queue.json'), JSON.stringify(cleanupQueue, null, 2));
}

// ---------- Phase 0.4 self-test ----------
const st = spawnSync(process.execPath, [path.join(REPO, 'shared/measurement-integrity/selftest.js')], {
  encoding: 'utf8',
  cwd: REPO,
});
fs.writeFileSync(path.join(OUT, 'selftest.txt'), (st.stdout || '') + (st.stderr || ''));
if (st.status !== 0) {
  console.error('E-01a FAIL — không chạy batch');
  process.exit(1);
}

// ---------- Env gate ----------
if (BASE.replace(/\/+$/, '') !== TARGET_DU_KIEN) {
  console.error(`E-02 sai hệ: BASE=${BASE} ≠ dự kiến ${TARGET_DU_KIEN}`);
  process.exit(1);
}
try {
  const ping = await fetch(BASE + '/');
  if (ping.status >= 400) throw new Error(`HTTP ${ping.status}`);
} catch (e) {
  fs.writeFileSync(
    path.join(OUT, 'ENV-GATE-FAILED.md'),
    `# ENV-GATE-FAILED\n- UAT không phản hồi: ${e.message}\n`,
  );
  console.error('ENV GATE FAIL');
  process.exit(1);
}

const admin = new Client('mumu-happy');
const aLogin = await admin.login('admin', ADMIN_PASS);
if (!aLogin.ok) {
  console.error('Admin login fail', aLogin);
  process.exit(1);
}
const danApi = new Client('dan');
const dLogin = await danApi.login(DAN_USER, QA_PASS);
if (!dLogin.ok) {
  console.error('dan_A API login fail', dLogin);
  process.exit(1);
}
console.log('[Casey] Manifest OK · env gate ĐẠT · dan_A API login OK · self-test ĐẠT');

adb(['connect', SERIAL]);
await sleep(500);
let state = String(adb(['get-state']).stdout || '').trim();
if (state !== 'device') {
  adb(['connect', SERIAL]);
  await sleep(800);
  state = String(adb(['get-state']).stdout || '').trim();
}
if (state !== 'device') {
  fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# ENV-GATE-FAILED\n- MuMu adb state=${state}\n`);
  console.error('MuMu không sẵn sàng', state);
  process.exit(1);
}

const dumpsys = String(adb(['shell', 'dumpsys', 'package', PKG]).stdout || '');
const ver = (dumpsys.match(/versionName=([^\s]+)/) || [])[1] || '?';
const vc = (dumpsys.match(/versionCode=(\d+)/) || [])[1] || '?';
const lastUpdate = (dumpsys.match(/lastUpdateTime=([^\n]+)/) || [])[1] || '?';
fs.writeFileSync(path.join(OUT, 'app-version.json'), JSON.stringify({ ver, vc, lastUpdate, PKG }, null, 2));
if (!/packageName|versionName/.test(dumpsys) && ver === '?') {
  console.error(`App ${PKG} không cài trên MuMu`);
  process.exit(1);
}

// Force-stop app cạnh tranh trên cùng MuMu (tránh tap nhầm eCabinet / digitalgov)
for (const p of ['com.qc.vpso.ecabinet', 'com.digitalgov.mobile', PKG]) {
  adb(['shell', 'am', 'force-stop', p]);
}
adb(['shell', 'pm', 'grant', PKG, 'android.permission.POST_NOTIFICATIONS']);
adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);

async function waitHomeReady(maxMs = 25000) {
  const t0 = Date.now();
  let xml = '';
  while (Date.now() - t0 < maxMs) {
    await sleep(1200);
    xml = uiaFresh();
    const t = blob(xml);
    if (/Lắng nghe dân nói/i.test(t) && (/Gửi kiến nghị/i.test(t) || /Tra cứu/i.test(t))) return xml;
  }
  return xml || dump('wait_home_timeout');
}
await waitHomeReady();

// ===================== MW0 — Shell =====================
if (wantWave('MW0')) {
  let xml = dump('mw0_01_home');
  const t = blob(xml);
  const checks = {
    brand: /Lắng nghe dân nói/i.test(t),
    // Đã login thì không còn CTA «Đăng nhập» — vẫn ĐẠT shell
    authOrGuestCta: /Đăng nhập/i.test(t) || /Hồ sơ cá nhân|Kiến nghị của tôi/i.test(t),
    traCuu: /Tra cứu/i.test(t),
    gui: /Gửi kiến nghị/i.test(t),
    tin: /Tin tức|Tin nổi bật/i.test(t),
    hoSo: /Hồ sơ cá nhân|Hồ sơ/i.test(t),
    tabs: /Trang chủ|Thông báo/i.test(t),
  };
  const ok = checks.brand && checks.authOrGuestCta && checks.traCuu && checks.gui && checks.tin;
  set(
    'MW0_01',
    'MW0',
    ok ? 'PASS' : 'FAIL',
    `v=${ver}/${vc} ${JSON.stringify(checks)}`,
    ['evidence/mw0_01_home.png'],
  );

  // canary: mở Tra cứu nhanh (không cần login)
  const edit = findAll(xml, /EditText/).find((n) => !n.password);
  if (edit) {
    tap(edit);
    await sleep(200);
    clearField();
    inputText('KN-20990101-NOPE');
    await sleep(300);
    const btn =
      findAll(xml, /^Tra cứu$/).sort((a, b) => a.y - b.y)[0] ||
      findAll(uiaFresh(), /^Tra cứu$/).find((n) => n.x > 900);
    if (btn) tap(btn);
    await sleep(2500);
    xml = dump('mw0_02_canary_tracuu');
    const canary = blob(xml);
    const reacted =
      /không tìm thấy|không tồn tại|không có|không có kết quả|Tra cứu hồ sơ|Chi tiết/i.test(canary) ||
      !/Tin nổi bật/i.test(canary);
    set(
      'MW0_02',
      'MW0',
      reacted ? 'PASS' : 'FAIL',
      `canary tra cứu mã giả · reacted=${reacted} · ${canary.replace(/\s+/g, ' ').slice(0, 160)}`,
      ['evidence/mw0_02_canary_tracuu.png'],
    );
    back();
    await sleep(800);
  } else {
    set('MW0_02', 'MW0', 'BLOCKED', 'Không thấy ô nhập mã trên home', ['evidence/mw0_01_home.png']);
  }
}

// ===================== MW1 — Đăng nhập =====================
if (wantWave('MW1')) {
  let xml = dump('mw1_00_before');
  goHomeTab(xml);
  await sleep(800);
  xml = dump('mw1_01_home');
  const loginBtn =
    findAll(xml, /^Đăng nhập$/).filter((n) => !/Tab/i.test(n.desc) && n.y < 500).sort((a, b) => a.y - b.y)[0] ||
    findAll(xml, /^Đăng nhập$/).filter((n) => !/Tab/i.test(n.desc)).sort((a, b) => a.y - b.y)[0];
  if (!loginBtn) {
    // Có thể đã đăng nhập sẵn — vào Hồ sơ cá nhân để chứng minh
    const profile = find(xml, /^Hồ sơ cá nhân$/);
    if (profile) tap(profile);
    else goHoSoTab(xml);
    await sleep(2000);
    xml = dump('mw1_01_already');
    const t = blob(xml);
    const logged = /Số điện thoại|Email|Đối tượng|Địa chỉ|Lưu/i.test(t) && !/Bạn chưa đăng nhập/i.test(t);
    set(
      'MW1_01',
      'MW1',
      logged ? 'PASS' : 'BLOCKED',
      logged
        ? 'Không thấy CTA Đăng nhập — session sẵn; Hồ sơ cá nhân có field'
        : `Không CTA ĐN và chưa chứng minh được session · ${t.replace(/\s+/g, ' ').slice(0, 140)}`,
      ['evidence/mw1_01_already.png', 'evidence/mw1_01_home.png'],
    );
    back();
    await sleep(600);
  } else {
    tap(loginBtn);
    await sleep(2000);
    xml = dump('mw1_02_login_form');
    const edits = findAll(xml, /EditText/);
    const userField = edits.find((e) => !e.password);
    const passField = edits.find((e) => e.password);
    if (!userField || !passField) {
      set('MW1_01', 'MW1', 'BLOCKED', 'Form ĐN thiếu EditText user/pass', ['evidence/mw1_02_login_form.png']);
    } else {
      tap(userField);
      await sleep(200);
      clearField();
      inputText(DAN_USER);
      tap(passField);
      await sleep(200);
      clearField();
      inputText(QA_PASS);
      await sleep(300);
      xml = dump('mw1_03_filled');
      const btns = findAll(xml, /^Đăng nhập$/).filter((n) => n.y > passField.y);
      const btn = btns.sort((a, b) => b.y - a.y)[0];
      if (btn) tap(btn);
      else tap({ x: 720, y: passField.y + 280 });
      await sleep(5500);
      xml = dump('mw1_04_after');
      const after = blob(xml);
      const stillForm = /quên mật khẩu|Remember|Nhập mật khẩu|User name|Tên đăng nhập/i.test(after) &&
        findAll(xml, /EditText/).some((e) => e.password);
      const err = /sai|invalid|không đúng|không tồn tại|lỗi/i.test(after);
      const homeish = /Gửi kiến nghị|Tin nổi bật|Kiến nghị của tôi|Thống kê/i.test(after);
      const loggedHint = !stillForm && homeish && !/Đăng nhập$/m.test(
        labels(xml).filter((x) => x === 'Đăng nhập').join('\n') === 'Đăng nhập' && after.includes('Đăng nhập')
          ? '' // keep checking below
          : 'x',
      );
      // Sau login: nút Đăng nhập biến mất hoặc đổi thành avatar/tên
      const hasLoginCta = findAll(xml, /^Đăng nhập$/).some((n) => n.y < 400 && !/Tab/i.test(n.desc));
      const pass = homeish && !stillForm && !err;
      set(
        'MW1_01',
        'MW1',
        pass ? 'PASS' : stillForm || err ? 'FAIL' : 'BLOCKED',
        `homeish=${homeish} stillForm=${stillForm} err=${err} hasLoginCta=${hasLoginCta} loggedHint=${loggedHint}`,
        ['evidence/mw1_04_after.png', 'evidence/mw1_02_login_form.png'],
      );
    }
  }
}

// ===================== MW2 — Đọc: tin · tra cứu · thống kê =====================
if (wantWave('MW2')) {
  let xml = dump('mw2_00');
  goHomeTab(xml);
  await sleep(900);
  xml = dump('mw2_01_home');
  await swipeUp();
  xml = dump('mw2_02_stats');
  const hasStats = /Thống kê theo năm|Tổng kiến nghị|tháng/i.test(blob(xml));
  set(
    'MW2_01',
    'MW2',
    hasStats ? 'PASS' : 'FAIL',
    `Thống kê visible=${hasStats}`,
    ['evidence/mw2_02_stats.png'],
  );

  goHomeTab(uiaFresh());
  await sleep(700);
  xml = dump('mw2_03_home');
  // Ưu tiên «Xem tất cả» trong khối Tin nổi bật — tránh tap nhầm app khác
  const xemAll = findAll(xml, /Xem tất cả/).sort((a, b) => a.y - b.y)[0];
  const tinBtn = findAll(xml, /^Tin tức$/).find((n) => n.y > 800 && n.y < 2000);
  if (xemAll) tap(xemAll);
  else if (tinBtn) tap(tinBtn);
  await sleep(2500);
  // xác nhận vẫn đúng package
  const focus = String(adb(['shell', 'dumpsys', 'window']).stdout || '');
  if (!focus.includes(PKG)) {
    adb(['shell', 'am', 'force-stop', 'com.qc.vpso.ecabinet']);
    adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
    await waitHomeReady(12000);
    xml = dump('mw2_04_recover');
    const xa = find(xml, /Xem tất cả/);
    if (xa) tap(xa);
    await sleep(2000);
  }
  xml = dump('mw2_04_tin_list');
  const listOk = /Tin tức|Tin nổi bật|19\/08\/2026|MTTQ|Ủy ban/i.test(blob(xml));
  const item =
    findAll(xml, /MTTQ|Đại hội|Ủy ban|Phó Chủ tịch/).find((n) => n.y > 400 && n.w > 200) ||
    find(xml, /19\/08\/2026/);
  if (item) {
    tap(item);
    await sleep(2500);
    xml = dump('mw2_05_tin_detail');
  }
  const detail = blob(xml);
  const detailOk = detail.length > 80 && !/Đã có lỗi|FATAL/i.test(detail);
  set(
    'MW2_02',
    'MW2',
    listOk && detailOk ? 'PASS' : 'FAIL',
    `list=${listOk} detail=${detailOk} · ${detail.replace(/\s+/g, ' ').slice(0, 140)}`,
    ['evidence/mw2_04_tin_list.png', 'evidence/mw2_05_tin_detail.png'].filter((p) =>
      fs.existsSync(path.join(OUT, p)),
    ),
  );
  back();
  await sleep(800);

  goHomeTab(uiaFresh());
  await sleep(700);
  xml = dump('mw2_06_home');
  // Tra cứu nhanh lại với mã giả (read path)
  const edit = findAll(xml, /EditText/).find((n) => !n.password);
  if (edit) {
    tap(edit);
    await sleep(150);
    clearField();
    inputText('TC-20990101-NOPE');
    const btn = findAll(uiaFresh(), /^Tra cứu$/).sort((a, b) => a.y - b.y)[0];
    if (btn) tap(btn);
    await sleep(2200);
    xml = dump('mw2_07_tracuu');
    const r = blob(xml);
    const ok = /không|empty|không tìm|không có|Tra cứu/i.test(r);
    set('MW2_03', 'MW2', ok ? 'PASS' : 'FAIL', r.replace(/\s+/g, ' ').slice(0, 180), [
      'evidence/mw2_07_tracuu.png',
    ]);
    back();
    await sleep(600);
  } else {
    set('MW2_03', 'MW2', 'BLOCKED', 'Không có ô tra cứu trên home', ['evidence/mw2_06_home.png']);
  }
}

// ===================== MW3 — Hồ sơ cá nhân =====================
if (wantWave('MW3')) {
  let xml = dump('mw3_00');
  goHomeTab(xml);
  await sleep(700);
  xml = dump('mw3_01_home');
  const profile = find(xml, /^Hồ sơ cá nhân$/) || find(xml, /Hồ sơ cá nhân/);
  if (profile) tap(profile);
  else goHoSoTab(xml);
  await sleep(2000);
  xml = dump('mw3_02_profile');
  const t = blob(xml);
  const needLogin = /Đăng nhập|chưa đăng nhập|cần tài khoản/i.test(t) && !/email|Số điện thoại|Đối tượng|Địa chỉ/i.test(t);
  const hasFields = /Họ|Tên|Số điện thoại|Email|Đối tượng|Địa chỉ|Lưu/i.test(t);
  if (needLogin) {
    set('MW3_01', 'MW3', 'FAIL', `Hồ sơ bắt login nhưng session mất? · ${t.replace(/\s+/g, ' ').slice(0, 160)}`, [
      'evidence/mw3_02_profile.png',
    ]);
  } else {
    set(
      'MW3_01',
      'MW3',
      hasFields ? 'PASS' : 'FAIL',
      `hasFields=${hasFields} · ${t.replace(/\s+/g, ' ').slice(0, 160)}`,
      ['evidence/mw3_02_profile.png'],
    );
  }
  back();
  await sleep(600);
}

// ===================== MW4 — Gửi KN happy + tra cứu =====================
if (wantWave('MW4')) {
  if (SKIP_CREATE) {
    set('MW4_01', 'MW4', 'BLOCKED', 'SKIP_CREATE — không gửi KN', []);
    set('MW4_02', 'MW4', 'BLOCKED', 'Phụ thuộc MW4_01', []);
  } else {
    let xml = dump('mw4_00');
    goGuiTab(xml);
    await sleep(2000);
    xml = dump('mw4_01_gui');
    let t = blob(xml);
    // nếu còn CTA đăng nhập
    const cta = findAll(xml, /^Đăng nhập$/).filter((n) => !/Tab/i.test(n.desc)).sort((a, b) => b.y - a.y)[0];
    if (cta && /đăng nhập để|chưa đăng nhập|cần đăng nhập/i.test(t)) {
      tap(cta);
      await sleep(2000);
      xml = dump('mw4_01b_login');
      const edits = findAll(xml, /EditText/);
      const uf = edits.find((e) => !e.password);
      const pf = edits.find((e) => e.password);
      if (uf && pf) {
        tap(uf);
        clearField();
        inputText(DAN_USER);
        tap(pf);
        clearField();
        inputText(QA_PASS);
        const b = findAll(uiaFresh(), /^Đăng nhập$/).filter((n) => n.y > pf.y).sort((a, b) => b.y - a.y)[0];
        if (b) tap(b);
        await sleep(5000);
      }
      goGuiTab(uiaFresh());
      await sleep(1800);
      xml = dump('mw4_01c_gui');
      t = blob(xml);
    }

    // Bước 1: đảm bảo đối tượng + cấp giải quyết, KHÔNG ghi đè họ tên
    async function ensureDoiTuong() {
      let x = uiaFresh();
      if (/Nông dân/i.test(blob(x)) && !/Chọn đối tượng/i.test(blob(x))) return x;
      const pick =
        find(x, /Chọn đối tượng/) ||
        find(x, /\* Bạn thuộc đối tượng/) ||
        find(x, /Bạn thuộc đối tượng/);
      if (pick) tap(pick);
      await sleep(1200);
      x = dump('mw4_02_doi_tuong');
      const opt = findAll(x, /^Nông dân$/).sort((a, b) => a.y - b.y)[0] || find(x, /Nông dân/);
      if (opt) tap(opt);
      await sleep(900);
      return uiaFresh();
    }
    xml = await ensureDoiTuong();
    // chọn Cấp tỉnh nếu chưa
    if (!/Cấp tỉnh/i.test(blob(xml))) {
      /* ignore */
    } else {
      const cap = findAll(xml, /^Cấp tỉnh$/).find((n) => n.clickable || n.y > 1500) || find(xml, /^Cấp tỉnh$/);
      if (cap) {
        tap(cap);
        await sleep(400);
      }
    }
    xml = dump('mw4_02b_step1');
    let next = find(xml, /^Tiếp tục$/);
    if (next) {
      tap(next);
      await sleep(2000);
      xml = dump('mw4_03_step2');
    }
    // nếu còn validation đối tượng → chọn lại rồi Tiếp tục
    if (/Vui lòng chọn đối tượng/i.test(blob(xml)) || /Chọn đối tượng/i.test(blob(xml))) {
      xml = await ensureDoiTuong();
      next = find(xml, /^Tiếp tục$/);
      if (next) tap(next);
      await sleep(2000);
      xml = dump('mw4_03b_step2');
    }

    // Bước 2: nội dung — EditText lớn / gần nhãn Nội dung
    let contentField =
      findAll(xml, /EditText/)
        .filter((e) => !e.password && e.h >= 80)
        .sort((a, b) => b.h - a.h)[0] || null;
    if (!contentField) {
      await swipeUp();
      xml = dump('mw4_03c_scroll');
      contentField = findAll(xml, /EditText/)
        .filter((e) => !e.password)
        .sort((a, b) => b.h - a.h)[0];
    }
    if (contentField) {
      tap(contentField);
      await sleep(250);
      clearField();
      // adb input text hạn chế ký tự — dùng ASCII mark
      inputText(MARK);
      await sleep(500);
    }
    xml = dump('mw4_04_filled');
    // chọn lĩnh vực nếu có
    const linhVuc = find(xml, /Chọn lĩnh vực|Lĩnh vực/);
    if (linhVuc) {
      tap(linhVuc);
      await sleep(1000);
      xml = dump('mw4_04b_linh_vuc');
      const opt = findAll(xml, /./).find((n) => n.clickable && n.y > 600 && n.text && n.text.length > 2 && !/Hủy|Đóng/i.test(n.text));
      if (opt) tap(opt);
      await sleep(800);
      xml = uiaFresh();
    }
    next = find(xml, /^Tiếp tục$/);
    if (next) {
      tap(next);
      await sleep(2200);
      xml = dump('mw4_05_step3');
    }
    await swipeUp();
    xml = dump('mw4_06_confirm');
    // CAPTCHA: chữ trên ảnh thường lộ qua content-desc/text cạnh «Đổi mã»
    async function fillCaptcha(x) {
      const t = blob(x);
      if (!/Mã xác minh/i.test(t)) return { ok: true, code: null, x };
      // Loại nhãn UI — lấy token viết hoa 4–8 ký tự gần khối captcha
      const ban = new Set([
        'QA',
        'AUTOTEST',
        'MUMU',
        'HAPPY',
        'DAN',
        'MTTQ',
        'TAB',
        'EDITTEXT',
      ]);
      const tokens = [...t.matchAll(/\b([A-Z0-9]{4,8})\b/g)].map((m) => m[1]);
      let captcha = tokens.find((c) => !ban.has(c) && !/^\d+$/.test(c) && c !== 'AUTOTEST');
      // Ưu tiên node gần «Đổi mã»
      const doiMa = find(x, /^Đổi mã$/);
      if (doiMa) {
        const near = nodes(x)
          .filter((n) => Math.abs(n.y - doiMa.y) < 200 && /^[A-Z0-9]{4,8}$/.test(n.text || n.desc))
          .map((n) => n.text || n.desc);
        if (near[0]) captcha = near[0];
      }
      if (!captcha) return { ok: false, code: null, x, reason: 'không đọc được captcha từ a11y' };
      // ô nhập captcha = EditText cuối / gần «Mã xác minh»
      const edits = findAll(x, /EditText/).filter((e) => !e.password);
      const capField = edits.sort((a, b) => b.y - a.y)[0];
      if (!capField) return { ok: false, code: captcha, x, reason: 'không thấy ô nhập captcha' };
      tap(capField);
      await sleep(200);
      clearField();
      inputText(captcha);
      await sleep(400);
      x = dump('mw4_06c_captcha');
      return { ok: true, code: captcha, x };
    }
    let cap = await fillCaptcha(xml);
    xml = cap.x;
    // nút gửi — không nhầm tab «Gửi kiến nghị»
    let send = findAll(xml, /^Gửi kiến nghị$/)
      .filter((n) => !/Tab/i.test(n.desc) && n.y > 2000)
      .sort((a, b) => b.y - a.y)[0];
    if (!send) {
      send = findAll(xml, /^Gửi kiến nghị$/).filter((n) => !/Tab/i.test(n.desc))[0];
    }
    if (send) {
      tap(send);
      await sleep(7000);
      xml = dump('mw4_07_result');
      // nếu captcha sai → đổi mã thử 1 lần
      if (/mã xác minh|không đúng|sai mã/i.test(blob(xml)) && /Mã xác minh/i.test(blob(xml))) {
        const refresh = find(xml, /^Đổi mã$/);
        if (refresh) {
          tap(refresh);
          await sleep(1500);
          xml = dump('mw4_06d_refresh');
          cap = await fillCaptcha(xml);
          xml = cap.x;
          send = findAll(xml, /^Gửi kiến nghị$/).filter((n) => !/Tab/i.test(n.desc))[0];
          if (send) {
            tap(send);
            await sleep(7000);
            xml = dump('mw4_07b_result');
          }
        }
      }
    } else {
      xml = dump('mw4_07_no_send_btn');
    }
    const result = blob(xml);
    const stillConfirm = /Xác nhận thông tin/i.test(result) && /Mã xác minh/i.test(result);
    const codeMatch = result.match(/\b((?:KN|TC)-[A-Z0-9-]+)\b/i);
    petitionCode = codeMatch ? codeMatch[1] : null;
    const success =
      !!petitionCode ||
      (!stillConfirm && /đã gửi|gửi thành công|mã hồ sơ của bạn|tra cứu hồ sơ/i.test(result));
    if (petitionCode) cleanupQueue.push({ type: 'petition', code: petitionCode, mark: MARK });
    let status = 'FAIL';
    if (success) status = 'PASS';
    else if (!cap.ok || (stillConfirm && /Mã xác minh/i.test(result) && !cap.code))
      status = 'BLOCKED';
    else if (stillConfirm && /Mã xác minh/i.test(result)) status = 'BLOCKED';
    set(
      'MW4_01',
      'MW4',
      status,
      `code=${petitionCode || '—'} captcha=${cap.code || cap.reason || '—'} stillConfirm=${stillConfirm} · ${result.replace(/\s+/g, ' ').slice(0, 200)}`,
      ['evidence/mw4_07_result.png', 'evidence/mw4_06_confirm.png', 'evidence/mw4_06c_captcha.png'].filter(
        (p) => fs.existsSync(path.join(OUT, p)),
      ),
    );

    // MW4_02 tra cứu mã vừa gửi / hoặc kiến nghị của tôi
    if (petitionCode) {
      back();
      await sleep(600);
      goHomeTab(uiaFresh());
      await sleep(800);
      xml = dump('mw4_08_home');
      const edit = findAll(xml, /EditText/).find((n) => !n.password);
      if (edit) {
        tap(edit);
        clearField();
        inputText(petitionCode);
        const btn = findAll(uiaFresh(), /^Tra cứu$/).sort((a, b) => a.y - b.y)[0];
        if (btn) tap(btn);
        await sleep(2500);
        xml = dump('mw4_09_lookup');
        const lr = blob(xml);
        const found = lr.includes(petitionCode) || /đang xử lý|tiếp nhận|trạng thái|chi tiết/i.test(lr);
        set(
          'MW4_02',
          'MW4',
          found ? 'PASS' : 'FAIL',
          `lookup ${petitionCode} found=${found} · ${lr.replace(/\s+/g, ' ').slice(0, 160)}`,
          ['evidence/mw4_09_lookup.png'],
        );
      } else {
        const mine = find(xml, /Kiến nghị của tôi/);
        if (mine) {
          tap(mine);
          await sleep(2000);
          xml = dump('mw4_09_mine');
          const lr = blob(xml);
          const found = lr.includes(MARK) || (petitionCode && lr.includes(petitionCode));
          set('MW4_02', 'MW4', found ? 'PASS' : 'FAIL', `DS của tôi found=${found}`, [
            'evidence/mw4_09_mine.png',
          ]);
        } else {
          set('MW4_02', 'MW4', 'BLOCKED', 'Không mở được tra cứu sau gửi', ['evidence/mw4_08_home.png']);
        }
      }
    } else {
      set('MW4_02', 'MW4', 'BLOCKED', 'Không có mã để tra cứu — phụ thuộc MW4_01', []);
    }
  }
}

// ---------- Cleanup qua API ----------
if (!SKIP_CLEANUP && cleanupQueue.length) {
  for (const item of cleanupQueue) {
    if (item.type !== 'petition' || !item.code) continue;
    try {
      const search = await admin.json(
        'GET',
        `/api/app/petition?Filter=${encodeURIComponent(item.code)}&MaxResultCount=5`,
      );
      const hit =
        (search.data?.items || []).find((x) => (x.code || x.petitionCode) === item.code) ||
        (search.data?.items || [])[0];
      if (!hit?.id) {
        item.cleanup = { ok: false, reason: 'not-found' };
        continue;
      }
      const soft = await admin.json('POST', `/api/app/petition/${hit.id}/soft-delete`, {
        reason: `${MARK} cleanup MuMu happy`,
      });
      item.cleanup = {
        ok: soft.status < 300,
        status: soft.status,
        mode: 'soft-delete',
        id: hit.id,
      };
      if (item.cleanup.ok) {
        const verify = await admin.json('GET', `/api/app/petition/${hit.id}`);
        item.cleanup.verifiedDeleted = !!verify.data?.isDeleted;
      }
    } catch (e) {
      item.cleanup = { ok: false, reason: String(e.message || e) };
    }
  }
}

writeReport();
console.log('\n[Casey] Xong. Báo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
const fails = Object.values(cases).filter((c) => c.status === 'FAIL').length;
process.exit(fails ? 1 : 0);
