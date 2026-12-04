/**
 * Render TTS qua EverAI API — giọng Thùy Trang.
 * Cần EVERAI_API_KEY trong env hoặc TestTenant/.env
 */
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import http from 'node:http';

const ROOT = path.resolve('projects/MTTQ/HDSD/quay-bao-cao');
const THOAI = path.join(ROOT, 'thoai');
const AUDIO = path.join(ROOT, 'audio');
fs.mkdirSync(AUDIO, { recursive: true });

function loadEnv() {
  const p = path.resolve('.env');
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
loadEnv();

const API_KEY = process.env.EVERAI_API_KEY;
if (!API_KEY) {
  console.error('Missing EVERAI_API_KEY');
  process.exit(1);
}

const VOICE = 'vi_female_thuytrang_mb';
const SEGMENTS = [
  '00-intro',
  '01-mo-hop-thu',
  '02-bon-tab',
  '03-bo-loc',
  '04-sinh-he-thong',
  '05-upload',
  '06-gui',
  '07-xem-tep',
  '08-outro',
];

const only = process.argv[2];
const list =
  !only || only === 'all'
    ? SEGMENTS
    : SEGMENTS.filter((s) => s.startsWith(only));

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
    throw new Error(`create failed: ${r.raw?.slice(0, 400)}`);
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

async function renderOne(id) {
  const text = fs.readFileSync(path.join(THOAI, `${id}.txt`), 'utf8').trim();
  const out = path.join(AUDIO, `${id}.mp3`);
  console.log(`\n=== ${id} (${text.length} chars) ===`);
  if (fs.existsSync(out) && fs.statSync(out).size > 2000) {
    console.log('skip existing', out);
    return out;
  }
  const requestId = await createTts(text);
  console.log('request_id', requestId);
  const link = await pollAudio(requestId);
  await download(link, out);
  console.log('saved', out, fs.statSync(out).size);
  return out;
}

for (const id of list) {
  await renderOne(id);
}
console.log('\nALL DONE');
