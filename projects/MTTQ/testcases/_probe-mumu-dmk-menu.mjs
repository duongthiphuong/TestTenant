/**
 * Probe: pm clear → login dân fixture → tab Hồ sơ → Đổi mật khẩu.
 *   node projects/MTTQ/testcases/_probe-mumu-dmk-menu.mjs
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const ADB = process.env.MTTQ_ADB || 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe';
const SERIAL = process.env.MTTQ_MUMU_SERIAL || '127.0.0.1:16384';
const PKG = 'caobang.langnghedannoi';
const OUT = path.join(__dirname, '../results/doi-mat-khau/mumu-probe-menu');
fs.mkdirSync(OUT, { recursive: true });

const requireCjs = createRequire(import.meta.url);
const { Client } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
if (!ADMIN_PASS || !QA_PASS) {
  console.error('Thiếu admin/QA_PASS trong account.md');
  process.exit(1);
}

const STAMP = Date.now();
const USER = `QA-AUTOTEST-dan-mumu-probe-${STAMP}`;
const PHONE = `09${String(STAMP).slice(-8)}`;

function adb(args, timeout = 30000) {
  return spawnSync(ADB, ['-s', SERIAL, ...args], { encoding: 'utf8', timeout, maxBuffer: 8 * 1024 * 1024 });
}
function sleep(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    /* busy */
  }
}
function dump(name) {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/dmk.xml']);
  const r = adb(['shell', 'cat', '/sdcard/dmk.xml']);
  const xml = String(r.stdout || '');
  fs.writeFileSync(path.join(OUT, `${name}.xml`), xml);
  adb(['shell', 'screencap', '-p', `/sdcard/dmk-${name}.png`]);
  adb(['pull', `/sdcard/dmk-${name}.png`, path.join(OUT, `${name}.png`)]);
  return xml;
}
function labels(xml) {
  return [...new Set([...xml.matchAll(/(?:text|content-desc)="([^"]+)"/g)].map((m) => m[1].replace(/\n/g, ' | ')))];
}
function findAll(xml, re) {
  const out = [];
  for (const n of xml.matchAll(/<node\b[^>]*>/g)) {
    const s = n[0];
    const text = (s.match(/text="([^"]*)"/) || [])[1] || '';
    const desc = (s.match(/content-desc="([^"]*)"/) || [])[1] || '';
    const cls = (s.match(/class="([^"]*)"/) || [])[1] || '';
    const clickable = /clickable="true"/.test(s);
    const password = /password="true"/.test(s);
    if (re.test(text) || re.test(desc) || re.test(cls)) {
      const b = (s.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || []).slice(1).map(Number);
      if (b.length === 4) {
        out.push({
          x: ((b[0] + b[2]) / 2) | 0,
          y: ((b[1] + b[3]) / 2) | 0,
          text,
          desc,
          cls,
          clickable,
          password,
          b,
        });
      }
    }
  }
  return out;
}
function find(xml, re) {
  return findAll(xml, re)[0] || null;
}
function tap(n) {
  if (!n) return;
  adb(['shell', 'input', 'tap', String(n.x), String(n.y)]);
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

const admin = new Client('probe-mumu');
if (!(await admin.login('admin', ADMIN_PASS)).ok) {
  console.error('admin login fail');
  process.exit(1);
}
const created = await admin.json('POST', '/api/identity/users', {
  userName: USER,
  name: 'QA',
  surname: 'MuMu',
  email: `${USER}@qa.local`,
  password: QA_PASS,
  isActive: true,
  lockoutEnabled: false,
  phoneNumber: PHONE,
  extraProperties: { MustChangePassword: false },
  roleNames: [],
});
const uid = created.data?.id;
console.log('fixture', USER, uid ? 'OK' : created.status, uid);

adb(['connect', SERIAL]);
adb(['shell', 'am', 'force-stop', PKG]);
adb(['shell', 'pm', 'clear', PKG], 20000);
sleep(800);
adb(['shell', 'pm', 'grant', PKG, 'android.permission.POST_NOTIFICATIONS']);
adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
sleep(4500);

let xml = dump('01-after-clear');
console.log('01 labels:', labels(xml).slice(0, 25).join(' · '));

// dismiss permission
for (const re of [/ALLOW/i, /Cho phép/i, /While using/i]) {
  const n = find(xml, re);
  if (n) {
    tap(n);
    sleep(800);
    xml = dump('01b-perm');
  }
}

// Mở form ĐN: tab Hồ sơ (Tab 4) hoặc nút Đăng nhập
let tab = find(xml, /Tab 4 trong tổng số 4/) || findAll(xml, /Hồ sơ/).find((n) => /Tab/i.test(n.desc)) || find(xml, /^Đăng nhập$/);
if (tab) {
  tap(tab);
  sleep(1500);
  xml = dump('02-login-or-hoso');
}
console.log('02 labels:', labels(xml).slice(0, 30).join(' · '));

// Guest Hồ sơ: «Đăng nhập để xem… đổi mật khẩu» + CTA Đăng nhập (chưa có EditText)
if (!findAll(xml, /EditText/).length) {
  const loginCtas = findAll(xml, /^Đăng nhập$/).filter((n) => !/Tab/i.test(n.desc));
  const login = loginCtas.find((n) => n.clickable) || loginCtas[0] || find(xml, /^Đăng nhập$/);
  if (login) {
    console.log('tap CTA Đăng nhập', login.x, login.y, login.desc || login.text);
    tap(login);
    sleep(2000);
    xml = dump('02b-login-form');
    console.log('02b labels:', labels(xml).slice(0, 30).join(' · '));
  }
}

const edits = findAll(xml, /EditText/);
console.log('EditTexts', edits.length, edits.map((e) => `${e.password ? 'pw' : 'txt'}@${e.x},${e.y}`).join(' '));
if (!edits.length) {
  console.error('NO EditText — dừng');
  if (uid) await admin.json('DELETE', `/api/identity/users/${uid}`);
  process.exit(2);
}

tap(edits[0]);
sleep(200);
clearField();
inputText(USER);
sleep(300);
const passField = edits.find((e) => e.password) || edits[1] || edits[0];
tap(passField);
sleep(200);
clearField();
inputText(QA_PASS);
sleep(300);
xml = dump('03-filled');

let btnCandidates = findAll(xml, /^Đăng nhập$/).filter((n) => n.clickable || true);
// Tránh tiêu đề form (y nhỏ); nút submit nằm dưới ô MK (~y>1200 trên dump 1440)
let btn =
  btnCandidates.filter((n) => n.y > (passField.y || 1100)).sort((a, b) => b.y - a.y)[0] ||
  btnCandidates.sort((a, b) => b.y - a.y)[0] ||
  findAll(xml, /Đăng nhập/).find((n) => n.clickable && !/EditText/i.test(n.cls) && n.y > 1200);
if (btn) {
  console.log('tap login btn', btn.desc || btn.text, btn.x, btn.y);
  tap(btn);
} else {
  console.log('fallback tap login area below password');
  adb(['shell', 'input', 'tap', '720', String((passField.y || 1114) + 250)]);
}
sleep(5000);
xml = dump('04-after-login');
console.log('04 labels:', labels(xml).slice(0, 35).join(' · '));

// Về tab Hồ sơ (menu tài khoản dân)
tab = find(xml, /Tab 4 trong tổng số 4/) || findAll(xml, /Hồ sơ/).find((n) => /Tab/i.test(n.desc));
if (tab) {
  tap(tab);
  sleep(1500);
  xml = dump('05-hoso-menu');
}
console.log('05 labels:', labels(xml).slice(0, 40).join(' · '));

const dmk = find(xml, /Đổi mật khẩu|Cập nhật mật khẩu đăng nhập/);
console.log('DMK hit=', dmk);
if (dmk) {
  tap(dmk);
  sleep(1500);
  xml = dump('06-doi-mk-form');
  console.log('06 labels:', labels(xml).slice(0, 40).join(' · '));
  console.log('form EditTexts', findAll(xml, /EditText/).length);
}

// cleanup fixture
if (uid) {
  await admin.json('DELETE', `/api/identity/users/${uid}`);
  console.log('cleanup fixture OK');
}
console.log('OUT', OUT);
console.log('RESULT', dmk ? 'FOUND_DMK_MENU' : 'NO_DMK_MENU');
