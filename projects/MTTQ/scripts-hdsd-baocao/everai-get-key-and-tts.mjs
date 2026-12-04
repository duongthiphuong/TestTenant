import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const AUDIO = path.join(ROOT, 'audio');
const THOAI = path.join(ROOT, 'thoai');
fs.mkdirSync(AUDIO, { recursive: true });

for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const EMAIL = process.env.EVERAI_EMAIL;
const PASS = process.env.EVERAI_PASSWORD;

function reqJson(method, urlPath, body, apiKey) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = https.request(
      {
        hostname: 'www.everai.vn',
        path: urlPath,
        method,
        headers: {
          Authorization: `Bearer ${apiKey}`,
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
    https
      .get(url, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return download(res.headers.location, outPath).then(resolve, reject);
        }
        if (res.statusCode !== 200) return reject(new Error(`dl ${res.statusCode}`));
        const ws = fs.createWriteStream(outPath);
        res.pipe(ws);
        ws.on('finish', () => resolve(outPath));
        ws.on('error', reject);
      })
      .on('error', reject);
  });
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
page.setDefaultTimeout(60_000);

await page.goto('https://www.everai.vn/login', { waitUntil: 'domcontentloaded' });
await page.locator('input[type=email], input[name*=email i], #email').first().fill(EMAIL);
await page.locator('input[type=password]').first().fill(PASS);
await page.getByRole('button', { name: /đăng nhập/i }).first().click();
await page.waitForTimeout(3500);
console.log('login →', page.url());

// API page
await page.goto('https://www.everai.vn/api', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(ROOT, 'everai-api-page.png'), fullPage: true });
const apiText = await page.locator('body').innerText();
fs.writeFileSync(path.join(ROOT, 'everai-api-page.txt'), apiText, 'utf8');
console.log('API_PAGE_HEAD', apiText.replace(/\s+/g, ' ').slice(0, 600));

// Find create key / existing key inputs
const inputs = await page.evaluate(() =>
  [...document.querySelectorAll('input, textarea, code, pre')].map((e) => ({
    tag: e.tagName,
    type: e.getAttribute('type'),
    name: e.getAttribute('name'),
    id: e.id,
    value: (e.value || e.textContent || '').slice(0, 80),
    cls: (e.className || '').toString().slice(0, 40),
  })),
);
console.log('inputs', JSON.stringify(inputs.slice(0, 40), null, 2));

const buttons = await page.locator('button, a.btn, a').allTextContents();
console.log(
  'btns',
  buttons
    .map((t) => t.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .filter((t) => /api|key|tạo|create|sao chép|copy|xóa|revoke/i.test(t))
    .slice(0, 30),
);

// Try create API key
const createBtn = page.getByRole('button', { name: /tạo.*api|create.*api|generate|tạo key|tạo mới/i }).first();
if (await createBtn.count()) {
  await createBtn.click({ force: true });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(ROOT, 'everai-api-after-create.png'), fullPage: true });
}

// Extract possible keys from page
const keys = await page.evaluate(() => {
  const text = document.body.innerText;
  const found = [];
  const re = /\b([A-Za-z0-9_-]{24,64})\b/g;
  let m;
  while ((m = re.exec(text))) {
    if (!/^[0-9.]+$/.test(m[1]) && !/month|week|ago|free|credit/i.test(m[1])) found.push(m[1]);
  }
  // also input values
  for (const i of document.querySelectorAll('input')) {
    if ((i.value || '').length >= 20) found.push(i.value);
  }
  return [...new Set(found)].slice(0, 20);
});
console.log('candidate keys', keys);

let apiKey = keys.find((k) => k.length >= 28) || '';

// Dashboard TTS page structure
await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(ROOT, 'everai-tts-loggedin.png'), fullPage: true });
const ttsText = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 800);
console.log('TTS_UI', ttsText);

// If we have API key, save and render all
async function renderApi(key, id, text) {
  const out = path.join(AUDIO, `${id}.mp3`);
  if (fs.existsSync(out) && fs.statSync(out).size > 2000) {
    console.log('skip', id);
    return;
  }
  console.log('API TTS', id, text.length);
  const created = await reqJson(
    'POST',
    '/api/v1/tts',
    {
      response_type: 'indirect',
      callback_url: 'https://example.com/cb',
      input_text: text.trim(),
      voice_code: 'vi_female_thuytrang_mb',
      model_id: 'everai-v1.6',
      audio_type: 'mp3',
      bitrate: 128,
      speed_rate: 1.0,
      pitch_rate: 1.0,
      volume: 100,
    },
    key,
  );
  if (created.json?.status !== 1) throw new Error(`create ${id}: ${created.raw?.slice(0, 300)}`);
  const requestId = created.json.result.request_id;
  let link = null;
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 2500));
    const g = await reqJson('GET', `/api/v1/tts/${requestId}`, null, key);
    const st = g.json?.result?.status;
    process.stdout.write(`\r  ${id} ${st} ${g.json?.result?.progress ?? ''}`);
    if ((st === 'done' || st === 'SUCCESS' || st === 'success') && g.json?.result?.audio_link) {
      link = g.json.result.audio_link;
      process.stdout.write('\n');
      break;
    }
    if (st === 'failed' || st === 'FAILED') throw new Error(`failed ${id}: ${g.raw?.slice(0, 200)}`);
  }
  if (!link) throw new Error(`timeout ${id}`);
  await download(link, out);
  console.log('saved', out, fs.statSync(out).size);
}

if (apiKey) {
  // persist
  const envPath = path.resolve('.env');
  let lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/).filter((l) => !/^EVERAI_API_KEY=/.test(l));
  lines.push(`EVERAI_API_KEY=${apiKey}`);
  fs.writeFileSync(envPath, lines.join('\n') + '\n');
  console.log('saved EVERAI_API_KEY len', apiKey.length);

  // test + render first
  const files = fs
    .readdirSync(THOAI)
    .filter((f) => f.endsWith('.txt'))
    .sort();
  for (const f of files) {
    const id = f.replace(/\.txt$/, '');
    const text = fs.readFileSync(path.join(THOAI, f), 'utf8');
    await renderApi(apiKey, id, text);
  }
  console.log('ALL_OK');
} else {
  console.log('NO_API_KEY_FOUND — inspect everai-api-page.png / .txt');
  process.exitCode = 2;
}

await browser.close();
