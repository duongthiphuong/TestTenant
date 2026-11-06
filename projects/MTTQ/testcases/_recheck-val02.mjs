import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ADB = 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe';
const S = '127.0.0.1:16384';
const PKG = 'caobang.mttq.langnghedannoi';
const EV = 'projects/MTTQ/results/mobile/2026-11-05-validate-mumu-1793852059028/evidence';

const adb = (a) =>
  spawnSync(ADB, ['-s', S, ...a], { encoding: 'utf8', timeout: 45000, maxBuffer: 12 * 1024 * 1024 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function dump(name) {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/v.xml']);
  const xml = String(adb(['shell', 'cat', '/sdcard/v.xml']).stdout || '');
  fs.writeFileSync(path.join(EV, `${name}.xml`), xml);
  adb(['shell', 'screencap', '-p', '/sdcard/v.png']);
  adb(['pull', '/sdcard/v.png', path.join(EV, `${name}.png`)]);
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
    out.push({ text, desc, x: ((b[0] + b[2]) / 2) | 0, y: ((b[1] + b[3]) / 2) | 0 });
  }
  return out;
}
function find(xml, re) {
  return nodes(xml).find((n) => re.test(n.text) || re.test(n.desc));
}
function findAll(xml, re) {
  return nodes(xml).filter((n) => re.test(n.text) || re.test(n.desc));
}
function tap(n) {
  if (!n) return;
  adb(['shell', 'input', 'tap', String(n.x), String(n.y)]);
}
function blob(xml) {
  return nodes(xml)
    .map((n) => n.text || n.desc)
    .join('\n');
}

adb(['shell', 'am', 'force-stop', PKG]);
adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
await sleep(5000);
let xml = dump('val02fix_home');
tap(find(xml, /Tab 3 trong tổng số 4/) || { x: 900, y: 2975 });
await sleep(2000);
xml = dump('val02fix_gui');
const xoa = findAll(xml, /^Xóa$/).pop();
if (xoa) {
  tap(xoa);
  await sleep(800);
  xml = dump('val02fix_cleared');
}
console.log('Chọn đối tượng=', /Chọn đối tượng/.test(blob(xml)), 'Nông dân=', /Nông dân/.test(blob(xml)));
const next = find(xml, /^Tiếp tục$/);
console.log('next', next);
if (next) tap(next);
await sleep(1500);
xml = dump('val02fix_after');
const t = blob(xml);
console.log('msg=', (t.match(/Vui lòng[^\n]*/)|| [])[0] || '(no)');
console.log('stillStep1=', /Chọn đối tượng/.test(t) && /Tiếp tục/.test(t));
console.log(t.replace(/\s+/g, ' ').slice(0, 400));
