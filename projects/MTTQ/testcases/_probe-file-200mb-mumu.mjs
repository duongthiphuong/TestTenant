/**
 * App MuMu: chọn PDF 201MB đã push ở /sdcard/Download.
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/huong-dan-su-dung/2026-09-28-file200-mumu');
fs.mkdirSync(OUT, { recursive: true });
const ADB = 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe';
const SERIAL = '127.0.0.1:16384';
const PKG = 'caobang.langnghedannoi';
const STAMP = Date.now();
const USER = `QA-AUTOTEST-f200m-${STAMP}`;

const requireCjs = createRequire(import.meta.url);
const { Client } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

function adb(args, timeout = 30000) {
  return spawnSync(ADB, ['-s', SERIAL, ...args], { encoding: 'utf8', timeout, maxBuffer: 12 * 1024 * 1024 });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function dump(name) {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/hd.xml']);
  const xml = String(adb(['shell', 'cat', '/sdcard/hd.xml']).stdout || '');
  fs.writeFileSync(path.join(OUT, `${name}.xml`), xml);
  adb(['shell', 'screencap', '-p', `/sdcard/hd-${name}.png`]);
  adb(['pull', `/sdcard/hd-${name}.png`, path.join(OUT, `${name}.png`)]);
  return xml;
}
function nodes(xml) {
  const out = [];
  for (const n of xml.matchAll(/<node\b[^>]*>/g)) {
    const s = n[0];
    const text = (s.match(/text="([^"]*)"/) || [])[1] || '';
    const desc = ((s.match(/content-desc="([^"]*)"/) || [])[1] || '').replace(/&#10;/g, '\n');
    const b = (s.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || []).slice(1).map(Number);
    if (b.length !== 4) continue;
    out.push({
      text,
      desc,
      x: ((b[0] + b[2]) / 2) | 0,
      y: ((b[1] + b[3]) / 2) | 0,
      password: /password="true"/.test(s),
      cls: (s.match(/class="([^"]*)"/) || [])[1] || '',
    });
  }
  return out;
}
function find(xml, re) {
  return nodes(xml).find((n) => re.test(n.text) || re.test(n.desc));
}
function findAll(xml, re) {
  return nodes(xml).filter((n) => re.test(n.text) || re.test(n.desc) || re.test(n.cls));
}
function tap(n) {
  if (!n) return;
  adb(['shell', 'input', 'tap', String(n.x), String(n.y)]);
}
function inputText(s) {
  const esc = String(s).replace(/ /g, '%s').replace(/([@$&|;<>()#'"`!*?\\])/g, '\\$1');
  adb(['shell', 'input', 'text', esc]);
}
function blob(xml) {
  return nodes(xml).map((n) => n.desc || n.text).filter(Boolean).join('\n');
}

const admin = new Client('f200m');
await admin.login('admin', ADMIN_PASS);
const created = await admin.json('POST', '/api/identity/users', {
  userName: USER,
  name: 'QA',
  surname: 'F200M',
  email: `${USER}@qa.local`,
  password: QA_PASS,
  isActive: true,
  lockoutEnabled: false,
  extraProperties: { MustChangePassword: false },
  roleNames: [],
});
const uid = created.data?.id;
console.log('fixture', uid ? USER : created.status);

adb(['connect', SERIAL]);
adb(['shell', 'am', 'force-stop', PKG]);
adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
await sleep(4000);
let xml = dump('01');
const tabGui = find(xml, /Tab 3 trong tổng số 4/);
tap(tabGui || { x: 900, y: 2975 });
await sleep(1500);
xml = dump('02-guest');
const cta = findAll(xml, /^Đăng nhập$/).filter((n) => !/Tab/i.test(n.desc)).sort((a, b) => b.y - a.y)[0];
tap(cta);
await sleep(1800);
xml = dump('03-login');
const edits = findAll(xml, /EditText/);
const userField = edits.find((e) => !e.password);
const passField = edits.find((e) => e.password);
if (!userField || !passField) {
  console.log('NO LOGIN FORM');
} else {
  tap(userField);
  await sleep(200);
  for (let i = 0; i < 30; i++) adb(['shell', 'input', 'keyevent', '67']);
  inputText(USER);
  tap(passField);
  await sleep(200);
  for (let i = 0; i < 30; i++) adb(['shell', 'input', 'keyevent', '67']);
  inputText(QA_PASS);
  await sleep(300);
  xml = dump('03b');
  const btn = findAll(xml, /^Đăng nhập$/).filter((n) => n.y > passField.y).sort((a, b) => b.y - a.y)[0];
  tap(btn || { x: 720, y: passField.y + 280 });
  await sleep(5000);
  xml = dump('04-home');
  tap(find(xml, /Tab 3 trong tổng số 4/) || { x: 900, y: 2975 });
  await sleep(1800);
  xml = dump('05-step1');
  const pick = find(xml, /Chọn đối tượng/);
  if (pick) {
    tap(pick);
    await sleep(800);
    xml = dump('05b');
    tap(find(xml, /^Nông dân$/) || find(xml, /Nông dân/));
    await sleep(600);
  }
  xml = dump('05c');
  tap(find(xml, /^Tiếp tục$/));
  await sleep(1500);
  xml = dump('06-step2');
  const choose = find(xml, /Chọn tệp minh chứng|minh chứng/);
  console.log('choose', choose && (choose.desc || choose.text));
  tap(choose);
  await sleep(2000);
  xml = dump('07-picker');
  console.log('PICKER', blob(xml).slice(0, 500));
  const dl = find(xml, /Download|Tải xuống|Downloads/i);
  if (dl) {
    tap(dl);
    await sleep(1200);
    xml = dump('08-downloads');
  }
  const file = find(xml, /QA-AUTOTEST-201MB/);
  console.log('file node', file && (file.text || file.desc));
  if (file) {
    tap(file);
    await sleep(2500);
    xml = dump('09-after-file');
    const text = blob(xml);
    console.log('AFTER', text.replace(/\s+/g, ' ').slice(0, 400));
    fs.writeFileSync(path.join(OUT, 'after.txt'), text);
  }
}
if (uid) {
  const d = await admin.json('DELETE', `/api/identity/users/${uid}`);
  console.log('cleanup', d.status);
}
console.log('OUT', OUT);
