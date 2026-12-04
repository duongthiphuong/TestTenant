/**
 * Render từng câu (mỗi dòng) → audio/clips/<scene>/<nn>.wav riêng — không cắt giữa từ.
 * Usage: node everai-sentence-tts.mjs 03b 04a
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { ffmpegBin, probeMs } from './ffmpeg-path.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const THOAI = path.join(__dirname, 'thoai');
const AUDIO = path.join(__dirname, 'audio');
const CLIPS = path.join(AUDIO, 'clips');
const MANIFEST = path.join(__dirname, 'clips-manifest.json');

for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const SCENE_FILE = {
  '0': '00-intro.txt',
  '1': '01-mo-hop-thu.txt',
  '2': '02-bon-tab.txt',
  '3a': '03a-bo-loc.txt',
  '3b': '03b-bo-loc.txt',
  '4a': '04a-sinh.txt',
  '4b': '04b-sinh.txt',
  '5': '05-upload.txt',
  '6': '06-gui.txt',
  '8': '08-outro.txt',
};

function noteFor(scene, lineIdx) {
  if (scene === '3a') return `3.${lineIdx + 1}`;
  if (scene === '3b') return `3.${lineIdx + 7}`;
  if (scene === '4a') return `4.${lineIdx + 1}`;
  if (scene === '4b') return `4.${lineIdx + 7}`;
  return `${scene}.${lineIdx + 1}`;
}

const want = process.argv.slice(2);
const scenes = want.length ? want : Object.keys(SCENE_FILE);

const EMAIL = process.env.EVERAI_EMAIL;
const PASS = process.env.EVERAI_PASSWORD;
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.setDefaultTimeout(120_000);

await page.goto('https://www.everai.vn/login', { waitUntil: 'domcontentloaded' });
await page.locator('input[type=email], #email').first().fill(EMAIL);
await page.locator('input[type=password]').first().fill(PASS);
await page.getByRole('button', { name: /đăng nhập/i }).first().click();
await page.waitForTimeout(3000);

async function csrfFetch(urlPath) {
  return page.evaluate(async (u) => {
    const csrf = document.cookie.match(/csrftoken=([^;]+)/)[1];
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
    const el = document.getElementById('vi_female_thuytrang_mb');
    if (el) {
      el.click();
      return true;
    }
    return false;
  });
  if (!ok) throw new Error('Cannot select Thùy Trang');
  await page.waitForTimeout(600);
}

async function pollUntilMp3(requestId) {
  for (let i = 0; i < 80; i++) {
    const one = await csrfFetch(`/text-to-speech/get-tts-output?rid=${requestId}`);
    const html = one.text || '';
    const status =
      html.match(new RegExp(`requestItem${requestId}[^>]*data-status="([^"]+)"`))?.[1] ||
      html.match(/data-status="([^"]+)"/)?.[1] ||
      '';
    const mp3 = extractMp3(html, requestId);
    if (i % 5 === 0) console.log('  poll', i, 'st', status, 'mp3', !!mp3);
    // chỉ lấy khi xong (d/done) — tránh file mp3 request trước
    if (mp3 && (status === 'd' || status === 'done')) return mp3;
    await page.waitForTimeout(1500);
  }
  // fallback download endpoint
  return null;
}

async function ttsToWav(text, wavPath) {
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await selectThuyTrang();
  await page.locator('textarea').first().fill(text.trim());
  const createWait = page.waitForResponse(
    (r) => r.url().includes('/text-to-speech/create-request') && r.status() === 200,
    { timeout: 60_000 },
  );
  await page.locator('button').filter({ hasText: /TẠO AUDIO/i }).first().click({ force: true });
  const created = await (await createWait).json();
  if (created.status !== 1) throw new Error(JSON.stringify(created));
  const requestId = created.result.request_id;
  if (!/thuytrang/i.test(created.result.speaker_id || '')) {
    throw new Error(`Wrong speaker ${created.result.speaker_id}`);
  }
  let audioLink = await pollUntilMp3(requestId);
  const tmpMp3 = wavPath.replace(/\.wav$/i, '.mp3');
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
    fs.writeFileSync(tmpMp3, Buffer.from(buf));
  } else {
    const buf = await page.evaluate(async (url) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error('fetch ' + r.status);
      return Array.from(new Uint8Array(await r.arrayBuffer()));
    }, audioLink);
    fs.writeFileSync(tmpMp3, Buffer.from(buf));
  }
  execFileSync(ffmpegBin(), ['-y', '-i', tmpMp3, '-ar', '44100', '-ac', '1', wavPath], { stdio: 'pipe' });
  fs.unlinkSync(tmpMp3);
  return probeMs(wavPath);
}

const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};

for (const scene of scenes) {
  const file = SCENE_FILE[scene];
  if (!file) continue;
  const lines = fs
    .readFileSync(path.join(THOAI, file), 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const dir = path.join(CLIPS, scene);
  fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < lines.length; i++) {
    const note = noteFor(scene, i);
    const wav = path.join(dir, `${String(i + 1).padStart(2, '0')}.wav`);
    console.log(`\n=== ${note} ===`);
    const ms = await ttsToWav(lines[i], wav);
    manifest[note] = {
      file: path.relative(AUDIO, wav).replace(/\\/g, '/'),
      ms,
      scene,
      text: lines[i],
    };
    console.log('ok', ms, 'ms');
  }
}

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log('SENTENCE_TTS_OK');
await browser.close();
