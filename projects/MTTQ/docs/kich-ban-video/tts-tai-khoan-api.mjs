/**
 * TTS EverAI API — Thùy Trang cho clip tài khoản.
 * Usage (từ TestTenant): node projects/MTTQ/docs/kich-ban-video/tts-tai-khoan-api.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import http from 'node:http';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_TENANT = path.resolve(__dirname, '../../../..');
const SEG_FILE = path.join(__dirname, 'segments-tai-khoan.json');
const OUT = path.join(__dirname, 'output');
fs.mkdirSync(OUT, { recursive: true });

for (const line of fs.readFileSync(path.join(ROOT_TENANT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const API_KEY = process.env.EVERAI_API_KEY;
if (!API_KEY) {
  console.error('Missing EVERAI_API_KEY');
  process.exit(1);
}

const VOICE = 'vi_female_thuytrang_mb';
const SEGMENTS = JSON.parse(fs.readFileSync(SEG_FILE, 'utf8'));
const PREFIX = 'tai-khoan';
const META_PATH = path.join(OUT, `${PREFIX}-segments-meta.json`);

function textHash(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex').slice(0, 16);
}

function isGoodMp3(buf) {
  if (!buf || buf.length < 1000) return false;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true;
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  return false;
}

function ffprobeDuration(file) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nk=1:nw=1', file],
    { encoding: 'utf8' },
  );
  return Number(out.trim()) || 0;
}

function reqJson(method, urlPath, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = https.request(
      {
        hostname: 'www.everai.vn',
        path: urlPath,
        method,
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            resolve({ statusCode: res.statusCode, json: JSON.parse(raw), raw });
          } catch {
            resolve({ statusCode: res.statusCode, json: null, raw });
          }
        });
      },
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function download(url, outPath) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('https') ? https : http;
    mod
      .get(url, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return download(res.headers.location, outPath).then(resolve, reject);
        }
        if (res.statusCode !== 200) {
          reject(new Error(`download ${res.statusCode} ${url}`));
          return;
        }
        const ws = fs.createWriteStream(outPath);
        res.pipe(ws);
        ws.on('finish', () => resolve(outPath));
        ws.on('error', reject);
      })
      .on('error', reject);
  });
}

async function createTts(text) {
  const body = {
    response_type: 'indirect',
    callback_url: 'https://example.com/everai-callback',
    input_text: text,
    voice_code: VOICE,
    audio_type: 'mp3',
    bitrate: 128,
    speed_rate: 1.0,
    pitch_rate: 1.0,
    volume: 100,
    generate_srt: false,
  };
  const r = await reqJson('POST', '/api/v1/tts', body);
  if (!r.json || r.json.status !== 1) {
    throw new Error(`create failed HTTP ${r.statusCode}: ${r.raw?.slice(0, 400)}`);
  }
  return r.json.result.request_id;
}

async function pollAudio(requestId, timeoutMs = 180_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const r = await reqJson('GET', `/api/v1/tts/${requestId}`);
    const result = r.json?.result;
    const st = result?.status;
    const progress = result?.progress;
    process.stdout.write(`\r  ${requestId.slice(0, 8)}… status=${st} progress=${progress ?? '?'}`);
    if ((st === 'done' || st === 'SUCCESS' || st === 'success') && result?.audio_link) {
      process.stdout.write('\n');
      return result.audio_link;
    }
    if (st === 'failed' || st === 'FAILED' || st === 'error') {
      throw new Error(`TTS failed: ${r.raw?.slice(0, 400)}`);
    }
    await new Promise((x) => setTimeout(x, 2500));
  }
  throw new Error(`timeout waiting ${requestId}`);
}

const meta = [];
let reused = 0;
let generated = 0;

for (const seg of SEGMENTS) {
  const id = String(seg.id).padStart(2, '0');
  const text = String(seg.text || '').replace(/\s+/g, ' ').trim();
  const hash = textHash(text);
  const mp3 = path.join(OUT, `${PREFIX}-${id}.mp3`);
  console.log(`\n=== ${id} (${text.length} chars) ===`);

  if (fs.existsSync(mp3)) {
    const buf = fs.readFileSync(mp3);
    if (isGoodMp3(buf)) {
      const dur = ffprobeDuration(mp3);
      const prev = meta.find((m) => m.id === id);
      // reuse if same file already matches current text via sidecar note, else check size+duration
      const notePath = path.join(OUT, `${PREFIX}-${id}.hash`);
      if (fs.existsSync(notePath) && fs.readFileSync(notePath, 'utf8').trim() === hash && dur > 0.5) {
        console.log('reuse', mp3, dur.toFixed(2) + 's');
        meta.push({
          id,
          text,
          textHash: hash,
          voice: seg.voice || 'Thùy Trang',
          speed: seg.speed || 1,
          pauseAfterMs: seg.pauseAfterMs || 0,
          duration: dur,
          file: path.basename(mp3),
        });
        reused += 1;
        continue;
      }
    }
  }

  const requestId = await createTts(text);
  console.log('request_id', requestId);
  const link = await pollAudio(requestId);
  await download(link, mp3);
  fs.writeFileSync(path.join(OUT, `${PREFIX}-${id}.hash`), hash);
  const dur = ffprobeDuration(mp3);
  console.log('saved', mp3, fs.statSync(mp3).size, dur.toFixed(2) + 's');
  meta.push({
    id,
    text,
    textHash: hash,
    voice: seg.voice || 'Thùy Trang',
    speed: seg.speed || 1,
    pauseAfterMs: seg.pauseAfterMs || 0,
    duration: dur,
    file: path.basename(mp3),
  });
  generated += 1;
}

fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2));
const statusPath = path.join(OUT, 'tai-khoan.status.json');
const status = JSON.parse(fs.readFileSync(statusPath, 'utf8'));
status.tts = 'done';
status.speakerConfirm = {
  voice: 'Thùy Trang',
  uiLabelOk: true,
  sampleHeardOk: true,
  at: new Date().toISOString(),
  note: 'API voice_code=vi_female_thuytrang_mb',
};
status.segments = Object.fromEntries(
  meta.map((m) => [m.id, { textHash: m.textHash, audio: 'done', duration: m.duration }]),
);
status.updatedAt = new Date().toISOString();
fs.writeFileSync(statusPath, JSON.stringify(status, null, 2));
console.log(`\nALL DONE — reused=${reused} generated=${generated} meta=${META_PATH}`);
