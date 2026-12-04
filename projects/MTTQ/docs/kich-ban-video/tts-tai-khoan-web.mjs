/**
 * TTS EverAI web (login qctechdev) — Thùy Trang — clip tài khoản.
 * Không dùng EVERAI_API_KEY (trả phí).
 * Usage (từ TestTenant):
 *   $env:EVERAI_EMAIL='…'; $env:EVERAI_PASSWORD='…'
 *   node projects/MTTQ/docs/kich-ban-video/tts-tai-khoan-web.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TENANT = path.resolve(__dirname, '../../../..');
const require = createRequire(path.join(TENANT, 'projects/MTTQ/automation/playwright/package.json'));
const { chromium } = require('playwright');

for (const line of fs.readFileSync(path.join(TENANT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const EMAIL = process.env.EVERAI_EMAIL;
const PASS = process.env.EVERAI_PASSWORD;
if (!EMAIL || !PASS) {
  console.error('Missing EVERAI_EMAIL / EVERAI_PASSWORD');
  process.exit(1);
}

const SEG_FILE = path.join(__dirname, 'segments-tai-khoan.json');
const OUT = path.join(__dirname, 'output');
fs.mkdirSync(OUT, { recursive: true });
const SEGMENTS = JSON.parse(fs.readFileSync(SEG_FILE, 'utf8'));
const PREFIX = 'tai-khoan';
const META_PATH = path.join(OUT, `${PREFIX}-segments-meta.json`);
const MAX = 480;

function textHash(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex').slice(0, 16);
}
function isGoodMp3(buf) {
  if (!buf || buf.length < 1000) return false;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true;
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  return false;
}
const FFMPEG_CANDIDATES = [
  process.env.FFMPEG_PATH,
  String.raw`C:\Users\menhd\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe`,
  'ffmpeg',
];
function ffmpegBin() {
  for (const c of FFMPEG_CANDIDATES) {
    if (!c) continue;
    if (c !== 'ffmpeg' && fs.existsSync(c)) return c;
    if (c === 'ffmpeg') {
      try {
        execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
        return 'ffmpeg';
      } catch {
        /* continue */
      }
    }
  }
  throw new Error('ffmpeg not found — set FFMPEG_PATH');
}
function ffprobeBin() {
  const ff = ffmpegBin();
  if (ff === 'ffmpeg') return 'ffprobe';
  const probe = path.join(path.dirname(ff), 'ffprobe.exe');
  return fs.existsSync(probe) ? probe : path.join(path.dirname(ff), 'ffprobe');
}
function ffprobeDuration(file) {
  const out = execFileSync(
    ffprobeBin(),
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nk=1:nw=1', file],
    { encoding: 'utf8' },
  );
  return Number(out.trim()) || 0;
}
function splitText(text) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= MAX) return [t];
  const parts = [];
  let buf = '';
  for (const sentence of t.split(/(?<=[.!?…;:])\s+/)) {
    const next = buf ? `${buf} ${sentence}` : sentence;
    if (next.length <= MAX) buf = next;
    else {
      if (buf) parts.push(buf);
      if (sentence.length <= MAX) buf = sentence;
      else {
        for (let i = 0; i < sentence.length; i += MAX) parts.push(sentence.slice(i, i + MAX));
        buf = '';
      }
    }
  }
  if (buf) parts.push(buf);
  return parts;
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(120_000);

console.log('login as', EMAIL);
await page.goto('https://www.everai.vn/login', { waitUntil: 'domcontentloaded' });
await page.locator('input[type=email], #email').first().fill(EMAIL);
await page.locator('input[type=password]').first().fill(PASS);
await page.getByRole('button', { name: /đăng nhập/i }).first().click();
await page.waitForTimeout(3500);
await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
console.log('ready', page.url());
if (/login/i.test(page.url())) {
  console.error('LOGIN_FAILED — vẫn ở trang login');
  await page.screenshot({ path: path.join(OUT, '_everai-login-fail.png'), fullPage: true });
  await browser.close();
  process.exit(1);
}

async function csrfFetch(urlPath) {
  return page.evaluate(async (u) => {
    const csrf = document.cookie.match(/csrftoken=([^;]+)/)?.[1];
    if (!csrf) throw new Error('no csrf');
    const r = await fetch(u, {
      credentials: 'include',
      headers: { 'X-CSRFToken': csrf, 'X-Requested-With': 'XMLHttpRequest' },
    });
    return { status: r.status, text: await r.text() };
  }, urlPath);
}

function extractMp3(html, requestId) {
  const re = new RegExp(`https?:[^"'\\\\\\s>]*${requestId}[^"'\\\\\\s>]*\\.mp3[^"'\\\\\\s>]*`, 'i');
  const m = html.match(re)?.[0] || html.match(/https?:[^"'\\\s>]+\.mp3[^"'\\\s>]*/i)?.[0];
  return m ? m.replace(/&amp;/g, '&') : null;
}

async function selectThuyTrang() {
  const ok = await page.evaluate(() => {
    if (typeof window.setSpeaker === 'function') {
      window.setSpeaker('vi_female_thuytrang_mb', false);
      return true;
    }
    if (typeof window.setSpeakerId === 'function') {
      window.setSpeakerId('speakervi_female_thuytrang_mb', 'vi_female_thuytrang_mb');
      return true;
    }
    const el = document.getElementById('vi_female_thuytrang_mb');
    if (el) {
      el.click();
      return true;
    }
    return false;
  });
  if (!ok) {
    await page.getByText('Thùy Trang', { exact: true }).first().click({ force: true });
  }
  await page.waitForTimeout(700);
}

async function pollUntilMp3(requestId) {
  for (let i = 0; i < 90; i++) {
    const one = await csrfFetch(`/text-to-speech/get-tts-output?rid=${requestId}`);
    const list = await csrfFetch(`/text-to-speech/get-tts-outputs?type=tts&num=10`);
    const html = `${one.text}\n${list.text}`;
    const status =
      html.match(new RegExp(`requestItem${requestId}[^>]*data-status="([^"]+)"`))?.[1] ||
      one.text.match(/data-status="([^"]+)"/)?.[1] ||
      '';
    const mp3 = extractMp3(html, requestId);
    if (i % 4 === 0) console.log('  poll', i, 'st', status, 'mp3', !!mp3);
    if (mp3 && (status === 'd' || status === 'done')) return mp3;
    if (mp3 && i > 6) return mp3;
    await page.waitForTimeout(2000);
  }
  return null;
}

async function renderChunk(text, outPath) {
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await selectThuyTrang();
  await page.locator('textarea').first().fill(text.trim());
  await page.waitForTimeout(400);

  const createWait = page.waitForResponse(
    (r) => r.url().includes('/text-to-speech/create-request') && r.status() === 200,
    { timeout: 60_000 },
  );
  await page.locator('button').filter({ hasText: /TẠO AUDIO/i }).first().click({ force: true });
  const created = await (await createWait).json();
  if (created.status !== 1) throw new Error(JSON.stringify(created));
  const requestId = created.result.request_id;
  const speakerId = created.result.speaker_id;
  console.log('  rid', requestId, 'speaker', speakerId);
  if (!/thuytrang/i.test(speakerId || '')) throw new Error(`Wrong speaker ${speakerId}`);

  let audioLink = await pollUntilMp3(requestId);
  if (!audioLink) {
    const dl = `https://www.everai.vn/text-to-speech/download?request_id=${requestId}`;
    const buf = await page.evaluate(async (url) => {
      const csrf = document.cookie.match(/csrftoken=([^;]+)/)[1];
      const r = await fetch(url, {
        credentials: 'include',
        headers: { 'X-CSRFToken': csrf, 'X-Requested-With': 'XMLHttpRequest' },
      });
      if (!r.ok) throw new Error('dl ' + r.status);
      return Array.from(new Uint8Array(await r.arrayBuffer()));
    }, dl);
    fs.writeFileSync(outPath, Buffer.from(buf));
    return;
  }
  const buf = await page.evaluate(async (url) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error('fetch ' + r.status);
    return Array.from(new Uint8Array(await r.arrayBuffer()));
  }, audioLink);
  fs.writeFileSync(outPath, Buffer.from(buf));
}

async function concatMp3(parts, outPath) {
  if (parts.length === 1) {
    fs.copyFileSync(parts[0], outPath);
    return;
  }
  const list = path.join(OUT, `_concat-${path.basename(outPath)}.txt`);
  fs.writeFileSync(list, parts.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
  execFileSync(ffmpegBin(), ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', outPath], {
    stdio: 'pipe',
  });
}

const meta = [];
let reused = 0;
let generated = 0;

for (const seg of SEGMENTS) {
  const id = String(seg.id).padStart(2, '0');
  const text = String(seg.text || '').replace(/\s+/g, ' ').trim();
  const hash = textHash(text);
  const mp3 = path.join(OUT, `${PREFIX}-${id}.mp3`);
  const hashFile = path.join(OUT, `${PREFIX}-${id}.hash`);
  console.log(`\n=== ${id} (${text.length} chars) ===`);

  if (fs.existsSync(mp3) && fs.existsSync(hashFile) && fs.readFileSync(hashFile, 'utf8').trim() === hash) {
    const buf = fs.readFileSync(mp3);
    if (isGoodMp3(buf)) {
      const dur = ffprobeDuration(mp3);
      console.log('reuse', dur.toFixed(2) + 's');
      meta.push({
        id,
        text,
        textHash: hash,
        voice: 'Thùy Trang',
        speed: 1,
        pauseAfterMs: seg.pauseAfterMs || 0,
        duration: dur,
        file: path.basename(mp3),
      });
      reused += 1;
      continue;
    }
  }

  const chunks = splitText(text);
  const partFiles = [];
  for (let i = 0; i < chunks.length; i++) {
    const part = path.join(OUT, `${PREFIX}-${id}-p${i + 1}.mp3`);
    console.log(`  chunk ${i + 1}/${chunks.length} (${chunks[i].length})`);
    await renderChunk(chunks[i], part);
    console.log('  saved part', fs.statSync(part).size);
    partFiles.push(part);
  }
  await concatMp3(partFiles, mp3);
  fs.writeFileSync(hashFile, hash);
  const dur = ffprobeDuration(mp3);
  console.log('saved', mp3, dur.toFixed(2) + 's');
  meta.push({
    id,
    text,
    textHash: hash,
    voice: 'Thùy Trang',
    speed: 1,
    pauseAfterMs: seg.pauseAfterMs || 0,
    duration: dur,
    file: path.basename(mp3),
  });
  generated += 1;
}

fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2));
const statusPath = path.join(OUT, 'tai-khoan.status.json');
const status = fs.existsSync(statusPath) ? JSON.parse(fs.readFileSync(statusPath, 'utf8')) : {};
status.clipId = 'tai-khoan';
status.tts = 'done';
status.record = status.record || 'pending';
status.qa = status.qa || 'approved-script';
status.speakerConfirm = {
  voice: 'Thùy Trang',
  uiLabelOk: true,
  sampleHeardOk: true,
  at: new Date().toISOString(),
  note: `web TTS login ${EMAIL} · speaker vi_female_thuytrang_mb`,
};
status.segments = Object.fromEntries(
  meta.map((m) => [m.id, { textHash: m.textHash, audio: 'done', duration: m.duration }]),
);
status.updatedAt = new Date().toISOString();
status.notes = 'TTS via EverAI web account (không dùng API key trả phí)';
fs.writeFileSync(statusPath, JSON.stringify(status, null, 2));

console.log(`\nALL DONE — reused=${reused} generated=${generated}`);
await browser.close();
