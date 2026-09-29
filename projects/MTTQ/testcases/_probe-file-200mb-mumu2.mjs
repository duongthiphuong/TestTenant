import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../results/huong-dan-su-dung/2026-09-28-file200-mumu');
const ADB = 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe';
const SERIAL = '127.0.0.1:16384';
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
    out.push({ text, desc, x: ((b[0] + b[2]) / 2) | 0, y: ((b[1] + b[3]) / 2) | 0 });
  }
  return out;
}
function find(xml, re) {
  return nodes(xml).find((n) => re.test(n.text) || re.test(n.desc));
}
function tap(n) {
  if (!n) return false;
  adb(['shell', 'input', 'tap', String(n.x), String(n.y)]);
  return true;
}
function blob(xml) {
  return nodes(xml).map((n) => n.desc || n.text).filter(Boolean).join(' | ');
}

let xml = dump('10-now');
console.log('NOW', blob(xml).slice(0, 240));
tap(find(xml, /^Tiếp tục$/));
await sleep(1500);
xml = dump('11-step2');
console.log('STEP2', blob(xml).slice(0, 400));
const choose = find(xml, /Chọn tệp|minh chứng/);
console.log('choose', choose);
tap(choose);
await sleep(2000);
xml = dump('12-picker');
console.log('PICK', blob(xml).slice(0, 500));
for (const re of [/Download/i, /Tải xuống/i, /QA-AUTOTEST-201MB/]) {
  const n = find(xml, re);
  if (!n) continue;
  console.log('tap', n.desc || n.text);
  tap(n);
  await sleep(1500);
  xml = dump('13-' + (n.desc || n.text).slice(0, 12).replace(/\W/g, ''));
  console.log('NEXT', blob(xml).slice(0, 400));
}
const file = find(xml, /QA-AUTOTEST-201MB/);
if (file) {
  tap(file);
  await sleep(2500);
  xml = dump('14-after');
  const t = blob(xml);
  fs.writeFileSync(path.join(OUT, 'after.txt'), t);
  console.log('AFTER', t.replace(/\s+/g, ' ').slice(0, 500));
}
