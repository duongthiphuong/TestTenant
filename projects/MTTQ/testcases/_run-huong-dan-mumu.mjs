/**
 * Đo app MuMu theo rule trang /huong-dan.
 *   node projects/MTTQ/testcases/_run-huong-dan-mumu.mjs
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now();
const RUN = `2026-09-28-mumu-${STAMP}`;
const OUT = path.join(REPO, `projects/MTTQ/results/huong-dan-su-dung/${RUN}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const ADB = process.env.MTTQ_ADB || 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe';
const SERIAL = process.env.MTTQ_MUMU_SERIAL || '127.0.0.1:16384';
const PKG = 'caobang.langnghedannoi';

const requireCjs = createRequire(import.meta.url);
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
if (!ADMIN_PASS || !QA_PASS) process.exit(1);

const USER = `QA-AUTOTEST-hd-mumu-${STAMP}`;
const PHONE = `09${String(STAMP).slice(-8)}`;
const cases = {};
function set(id, status, note, evidence = []) {
  cases[id] = { status, note: String(note).slice(0, 500), evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${String(note).slice(0, 200)}`);
}

function adb(args, timeout = 30000) {
  return spawnSync(ADB, ['-s', SERIAL, ...args], { encoding: 'utf8', timeout, maxBuffer: 12 * 1024 * 1024 });
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
function dump(name) {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/hd.xml']);
  const xml = String(adb(['shell', 'cat', '/sdcard/hd.xml']).stdout || '');
  fs.writeFileSync(path.join(EV, `${name}.xml`), xml);
  const remote = `/sdcard/hd-${name}.png`;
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
  for (let i = 0; i < 40; i++) adb(['shell', 'input', 'keyevent', '67']);
}
async function swipeUp() {
  adb(['shell', 'input', 'swipe', '720', '1800', '720', '700', '400']);
  await sleep(800);
}

const st = spawnSync(process.execPath, [path.join(REPO, 'shared/measurement-integrity/selftest.js')], {
  encoding: 'utf8',
  cwd: REPO,
});
fs.writeFileSync(path.join(OUT, 'selftest.txt'), (st.stdout || '') + (st.stderr || ''));
if (st.status !== 0) {
  console.error('E-01a FAIL');
  process.exit(1);
}

const admin = new Client('hd-mumu');
if (!(await admin.login('admin', ADMIN_PASS)).ok) process.exit(1);
const created = await admin.json('POST', '/api/identity/users', {
  userName: USER,
  name: 'QA',
  surname: 'HDMuMu',
  email: `${USER}@qa.local`,
  password: QA_PASS,
  isActive: true,
  lockoutEnabled: false,
  phoneNumber: PHONE,
  extraProperties: { MustChangePassword: false },
  roleNames: [],
});
const uid = created.data?.id || null;
console.log('fixture', uid ? 'ok' : created.status, 'BASE', BASE);

adb(['connect', SERIAL]);
const state = String(adb(['get-state']).stdout || '').trim();
console.log('ADB', ADB, 'state', state);
if (state !== 'device') {
  for (const id of ['APP_01', 'APP_02', 'APP_03', 'APP_04', 'APP_05']) set(id, 'BLOCKED', `MuMu không sẵn sàng: ${state}`);
} else {
  const dumpsys = String(adb(['shell', 'dumpsys', 'package', PKG]).stdout || '');
  const ver = (dumpsys.match(/versionName=([^\s]+)/) || [])[1] || '?';
  const vc = (dumpsys.match(/versionCode=(\d+)/) || [])[1] || '?';
  fs.writeFileSync(path.join(OUT, 'app-version.json'), JSON.stringify({ ver, vc }, null, 2));

  adb(['shell', 'am', 'force-stop', PKG]);
  adb(['shell', 'pm', 'clear', PKG], 20000);
  await sleep(800);
  adb(['shell', 'pm', 'grant', PKG, 'android.permission.POST_NOTIFICATIONS']);
  adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
  await sleep(4500);
  let xml = dump('01-home');
  const home = blob(xml);
  const hasGuide = /Hướng dẫn/i.test(home);
  const hasTraCuu = /Tra cứu/i.test(home);
  const hasGui = /Gửi kiến nghị/i.test(home);
  set(
    'APP_01',
    hasTraCuu && hasGui ? 'PASS' : 'FAIL',
    `v=${ver}/${vc} hướngDẫn=${hasGuide} traCứu=${hasTraCuu} gửi=${hasGui}`,
    ['evidence/01-home.png'],
  );

  const tabGui = find(xml, /Tab 3 trong tổng số 4/) || find(xml, /Gửi kiến nghị\nTab/);
  if (tabGui) tap(tabGui);
  else tap({ x: 900, y: 2975 });
  await sleep(1800);
  xml = dump('02-gui-guest');
  const guestGui = blob(xml);
  const loginToSend = /Đăng nhập để gửi|cần tài khoản|Bạn chưa đăng nhập/i.test(guestGui);
  const formOpen = /ẩn danh|Nội dung phản ánh|Cấp tỉnh/i.test(guestGui);
  set(
    'APP_02',
    loginToSend && !formOpen ? 'PASS' : formOpen ? 'FAIL' : 'BLOCKED',
    `guestGửi loginGate=${loginToSend} form=${formOpen} · ${guestGui.replace(/\s+/g, ' ').slice(0, 180)}`,
    ['evidence/02-gui-guest.png'],
  );

  const tabHome = find(xml, /Tab 1 trong tổng số 4/);
  if (tabHome) tap(tabHome);
  else tap({ x: 180, y: 2975 });
  await sleep(1200);
  xml = dump('03-home');
  const tra = findAll(xml, /^Tra cứu$/).sort((a, b) => a.y - b.y)[0] || find(xml, /Tra cứu/);
  if (tra) tap(tra);
  await sleep(1500);
  xml = dump('04-tracuu');
  let traText = blob(xml);
  if (!/Tra cứu hồ sơ|Nhập mã/i.test(traText)) {
    const homeTra = find(xml, /Tra cứu/);
    if (homeTra) tap(homeTra);
    await sleep(1500);
    xml = dump('04b-tracuu');
    traText = blob(xml);
  }
  const lookupOpen = /Tra cứu mã hồ sơ|Tra cứu hồ sơ|Nhập mã/i.test(traText);
  const edit = findAll(xml, /EditText/).find((n) => !n.password);
  if (edit) {
    tap(edit);
    await sleep(200);
    clearField();
    inputText('QA-AUTOTEST-KHONG-TON-TAI');
    await sleep(400);
    xml = dump('04c-filled');
    const btn = findAll(xml, /^Tra cứu$/).find((n) => n.x > 1000) || { x: 1293, y: 1174 };
    tap(btn);
    await sleep(2500);
    xml = dump('05-tracuu-result');
    traText = blob(xml);
  }
  const notFound = /không tìm thấy|không tồn tại|không có hồ sơ|không có kết quả/i.test(traText);
  const stillDash = /Tổng kiến nghị/i.test(traText);
  const crash = /FATAL|stack trace/i.test(traText);
  set(
    'APP_03',
    notFound && !crash ? 'PASS' : 'FAIL',
    `lookupOpen=${lookupOpen} notFound=${notFound} cònDashboard=${stillDash}`,
    ['evidence/05-tracuu-result.png', 'evidence/04-tracuu.png'],
  );

  const tabHome2 = find(xml, /Tab 1 trong tổng số 4/) || find(uiaFresh(), /Tab 1 trong tổng số 4/);
  if (tabHome2) tap(tabHome2);
  await sleep(800);
  xml = uiaFresh();
  const tabGuiLogin = find(xml, /Tab 3 trong tổng số 4/);
  if (tabGuiLogin) tap(tabGuiLogin);
  else tap({ x: 900, y: 2975 });
  await sleep(1500);
  xml = dump('06-gui-login-cta');
  const cta = findAll(xml, /^Đăng nhập$/).filter((n) => !/Tab/i.test(n.desc)).sort((a, b) => b.y - a.y)[0];
  if (cta) tap(cta);
  await sleep(1800);
  xml = dump('07-login-form');
  const edits = findAll(xml, /EditText/);
  const userField = edits.find((e) => !e.password);
  const passField = edits.find((e) => e.password);
  if (!userField || !passField) {
    set('APP_04', 'BLOCKED', 'Không mở được form ĐN App', ['evidence/07-login-form.png']);
    set('APP_05', 'BLOCKED', 'Phụ thuộc APP_04');
  } else {
    tap(userField);
    await sleep(200);
    clearField();
    inputText(USER);
    tap(passField);
    await sleep(200);
    clearField();
    inputText(QA_PASS);
    await sleep(300);
    xml = dump('07b-filled');
    const btns = findAll(xml, /^Đăng nhập$/).filter((n) => n.y > passField.y);
    const btn = btns.sort((a, b) => b.y - a.y)[0];
    if (btn) tap(btn);
    else tap({ x: 720, y: passField.y + 280 });
    await sleep(5000);
    xml = dump('08-after-login');
    const tabGui2 = find(xml, /Tab 3 trong tổng số 4/);
    if (tabGui2) tap(tabGui2);
    else tap({ x: 900, y: 2975 });
    await sleep(1800);
    xml = dump('09-gui-login');
    const pick = find(xml, /Chọn đối tượng/);
    if (pick) {
      tap(pick);
      await sleep(1000);
      xml = dump('09c-doi-tuong');
      const opt = find(xml, /^Nông dân$/) || findAll(xml, /Nông dân/)[0];
      if (opt) tap(opt);
      await sleep(800);
    }
    xml = uiaFresh();
    const next = find(xml, /^Tiếp tục$/);
    if (next) tap(next);
    await sleep(1500);
    xml = dump('10-step2');
    await swipeUp();
    const xml2 = dump('10b-step2-scroll');
    const next2 = find(xml2, /^Tiếp tục$/);
    if (next2) {
      tap(next2);
      await sleep(1500);
    }
    const xml3 = dump('11-step3');
    const form = [blob(xml), blob(xml2), blob(xml3)].join('\n');
    const logged = /ẩn danh|Cấp tỉnh|Nội dung phản ánh|QA HD/i.test(form);
    const anon = /ẩn danh/i.test(form);
    const cap = /Cấp tỉnh|Cấp xã/i.test(form);
    const captcha = /mã xác minh|captcha/i.test(form);
    const lim5 = /5\s*tệp|tối đa\s*5/i.test(form);
    const lim200 = /200\s*MB/i.test(form);
    const fileHint = /tệp|đính kèm|minh chứng|ảnh|video|PDF/i.test(form);
    set(
      'APP_04',
      logged && anon && cap ? 'PASS' : logged ? 'FAIL' : 'BLOCKED',
      `anon=${anon} cap=${cap} captcha=${captcha} fileHint=${fileHint}`,
      ['evidence/09-gui-login.png', 'evidence/10-step2.png', 'evidence/11-step3.png'],
    );
    set(
      'APP_05',
      lim5 && lim200 ? 'PASS' : 'FAIL',
      `form ghi 5 tệp=${lim5} 200MB=${lim200} cóNhắcTệp=${fileHint}`,
      ['evidence/10-step2.png', 'evidence/10b-step2-scroll.png', 'evidence/11-step3.png'],
    );
  }
}

function uiaFresh() {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/hd.xml']);
  return String(adb(['shell', 'cat', '/sdcard/hd.xml']).stdout || '');
}

if (uid) {
  const d = await admin.json('DELETE', `/api/identity/users/${uid}`);
  const again = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(USER)}&MaxResultCount=5`);
  const still = (again.data?.items || []).some((u) => u.userName === USER);
  fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify({ user: USER, status: d.status, still }, null, 2));
  console.log('cleanup', d.status, 'still', still);
}

const summary = {};
for (const c of Object.values(cases)) summary[c.status] = (summary[c.status] || 0) + 1;
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ at: new Date().toISOString(), base: BASE, user: USER, summary, cases }, null, 2));
const md = [
  '# REPORT — Hướng dẫn sử dụng trên app MuMu',
  '',
  `| URL hệ | \`${BASE}\` |`,
  `| App | \`caobang.langnghedannoi\` |`,
  `| Thời điểm | ${new Date().toISOString()} |`,
  `| Tài khoản | \`${USER}\` |`,
  `| Tóm tắt | ${Object.entries(summary).map(([k, v]) => `${k} ${v}`).join(' · ')} |`,
  '',
  '| ID | Status | Ghi chú |',
  '|---|---|---|',
  ...Object.entries(cases).map(([id, c]) => `| ${id} | **${c.status}** | ${c.note.replace(/\|/g, '/').replace(/\n/g, ' ')} |`),
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
console.log('Wrote', path.join(OUT, 'REPORT.md'), summary);
