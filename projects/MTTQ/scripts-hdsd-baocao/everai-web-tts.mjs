/**
 * EverAI Free web TTS — qctechdev@gmail.com — Thùy Trang.
 * Cần CSRF header khi poll output.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const THOAI = path.join(ROOT, 'thoai');
const AUDIO = path.join(ROOT, 'audio');
fs.mkdirSync(AUDIO, { recursive: true });

for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const EMAIL = process.env.EVERAI_EMAIL;
const PASS = process.env.EVERAI_PASSWORD;
const only = process.argv[2];
const files = fs
  .readdirSync(THOAI)
  .filter((f) => f.endsWith('.txt'))
  .sort()
  .filter((f) => !only || f.startsWith(only));

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(120_000);

await page.goto('https://www.everai.vn/login', { waitUntil: 'domcontentloaded' });
await page.locator('input[type=email], #email').first().fill(EMAIL);
await page.locator('input[type=password]').first().fill(PASS);
await page.getByRole('button', { name: /đăng nhập/i }).first().click();
await page.waitForTimeout(3500);
await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
console.log('ready', page.url());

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
  const re = new RegExp(
    `https?:[^"'\\\\\\s>]*${requestId}[^"'\\\\\\s>]*\\.mp3[^"'\\\\\\s>]*`,
    'i',
  );
  const m = html.match(re)?.[0] || html.match(/https?:[^"'\\\s>]+\.mp3[^"'\\\s>]*/i)?.[0];
  return m ? m.replace(/&amp;/g, '&') : null;
}

async function selectThuyTrang() {
  const card = page.locator('#vi_female_thuytrang_mb');
  await card.scrollIntoViewIfNeeded().catch(() => {});
  await card.click({ force: true });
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
    if (i % 4 === 0) console.log('poll', i, 'one', one.status, 'list', list.status, 'st', status, 'mp3', !!mp3);
    if (mp3 && (status === 'd' || status === 'done' || !/not-done/i.test(html))) return mp3;
    if (mp3 && status === 'd') return mp3;
    // sometimes mp3 appears with status d
    if (mp3 && i > 2) return mp3;
    await page.waitForTimeout(2000);
  }
  return null;
}

async function renderOne(id, text) {
  const out = path.join(AUDIO, `${id}.mp3`);
  if (fs.existsSync(out) && fs.statSync(out).size > 2000) {
    console.log('skip', id);
    return;
  }
  console.log(`\n=== ${id} (${text.length}) ===`);
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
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
  console.log('rid', requestId, 'speaker', speakerId);
  if (!/thuytrang/i.test(speakerId || '')) throw new Error(`Wrong speaker ${speakerId}`);

  const audioLink = await pollUntilMp3(requestId);
  if (!audioLink) {
    // fallback download endpoint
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
    fs.writeFileSync(out, Buffer.from(buf));
    console.log('saved via download endpoint', out, fs.statSync(out).size);
    return;
  }

  console.log('audio', audioLink.slice(0, 120));
  const buf = await page.evaluate(async (url) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error('fetch ' + r.status);
    return Array.from(new Uint8Array(await r.arrayBuffer()));
  }, audioLink);
  fs.writeFileSync(out, Buffer.from(buf));
  console.log('saved', out, fs.statSync(out).size);
}

for (const f of files) {
  await renderOne(f.replace(/\.txt$/, ''), fs.readFileSync(path.join(THOAI, f), 'utf8'));
}
console.log('ALL_OK');
await browser.close();
