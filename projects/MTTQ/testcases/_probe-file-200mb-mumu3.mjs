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
  if (!n) return;
  console.log('tap', n.text || n.desc, n.x, n.y);
  adb(['shell', 'input', 'tap', String(n.x), String(n.y)]);
}
function blob(xml) {
  return nodes(xml).map((n) => `${n.text || n.desc}`).filter(Boolean).join(' | ');
}

adb(['shell', 'input', 'tap', '1320', '150']);
await sleep(800);
adb(['shell', 'input', 'tap', '80', '150']);
await sleep(900);
let xml = dump('80-drawer');
console.log('DRAWER', blob(xml).slice(0, 1200));
tap(find(xml, /Download/i));
await sleep(1200);
xml = dump('81-dl');
console.log('DL', blob(xml).slice(0, 1200));
const file = find(xml, /201MB|\.pdf/);
console.log('file', file);
if (file) {
  tap(file);
  await sleep(3500);
  xml = dump('82-after');
  const t = blob(xml);
  fs.writeFileSync(path.join(OUT, 'after.txt'), t);
  console.log('AFTER', t.replace(/\s+/g, ' ').slice(0, 700));
}
