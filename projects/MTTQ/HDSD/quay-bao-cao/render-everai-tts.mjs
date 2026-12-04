/**
 * Render thoại EverAI (web UI miễn phí ≤500 ký tự/lần) — giọng Thùy Trang.
 * node projects/MTTQ/HDSD/quay-bao-cao/render-everai-tts.mjs [00|all]
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve('projects/MTTQ/HDSD/quay-bao-cao');
const THOAI = path.join(ROOT, 'thoai');
const AUDIO = path.join(ROOT, 'audio');
fs.mkdirSync(AUDIO, { recursive: true });

const MAX = 480; // free UI 500; chừa buffer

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

function splitText(text) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= MAX) return [t];
  const parts = [];
  let buf = '';
  for (const sentence of t.split(/(?<=[.!?…])\s+/)) {
    const next = buf ? `${buf} ${sentence}` : sentence;
    if (next.length <= MAX) buf = next;
    else {
      if (buf) parts.push(buf);
      if (sentence.length <= MAX) buf = sentence;
      else {
        // hard split
        for (let i = 0; i < sentence.length; i += MAX) {
          parts.push(sentence.slice(i, i + MAX));
        }
        buf = '';
      }
    }
  }
  if (buf) parts.push(buf);
  return parts;
}

async function synthesizeChunk(page, text, outPath) {
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  await page.getByText('Thùy Trang', { exact: true }).first().click({ force: true });
  await page.waitForTimeout(600);

  const ta = page.locator('textarea').first();
  await ta.fill(text);
  await page.waitForTimeout(400);

  await page.locator('#playButton').click({ force: true });
  console.log('clicked #playButton (convertAudio), waiting…');

  // Wait for duration > 0 or audio src blob/http
  let audioUrl = null;
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(2000);
    const state = await page.evaluate(() => {
      const a = document.querySelector('audio');
      return {
        src: a?.src || a?.currentSrc || null,
        duration: a?.duration || 0,
        readyState: a?.readyState || 0,
      };
    });
    if (i % 5 === 0) console.log('poll', state);
    if (state.src && state.src !== 'https://www.everai.vn/text-to-speech' && !state.src.endsWith('/text-to-speech')) {
      audioUrl = state.src;
      if (state.duration > 0 || state.readyState >= 2) break;
    }
    // Download enabled?
    const dlEnabled = await page.locator('button[aria-label*="ownload" i], a[download]').first().isEnabled().catch(() => false);
    if (dlEnabled && state.src) {
      audioUrl = state.src;
      break;
    }
  }

  if (!audioUrl) {
    // Try download button click + expect download
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }).catch(() => null),
      page.locator('button').filter({ has: page.locator('svg') }).last().click({ force: true }).catch(() => null),
    ]);
    if (download) {
      await download.saveAs(outPath);
      console.log('saved via download', outPath);
      return;
    }
    await page.screenshot({ path: outPath.replace(/\.mp3$/, '.png'), fullPage: true });
    throw new Error(`No audio for chunk → ${outPath}`);
  }

  const buf = await page.evaluate(async (url) => {
    const r = await fetch(url);
    const ab = await r.arrayBuffer();
    return Array.from(new Uint8Array(ab));
  }, audioUrl);
  fs.writeFileSync(outPath, Buffer.from(buf));
  console.log('saved', outPath, fs.statSync(outPath).size);
}

async function renderSegment(page, id) {
  const text = fs.readFileSync(path.join(THOAI, `${id}.txt`), 'utf8').trim();
  const chunks = splitText(text);
  console.log(`\n=== ${id}: ${text.length} chars → ${chunks.length} chunk(s) ===`);
  const files = [];
  for (let i = 0; i < chunks.length; i++) {
    const out = path.join(AUDIO, chunks.length === 1 ? `${id}.mp3` : `${id}-p${i + 1}.mp3`);
    if (fs.existsSync(out) && fs.statSync(out).size > 1000) {
      console.log('skip existing', out);
      files.push(out);
      continue;
    }
    await synthesizeChunk(page, chunks[i], out);
    files.push(out);
  }
  return files;
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(120_000);
page.on('response', (r) => {
  const u = r.url();
  if (/media\/audio|\.mp3|tts|speech/i.test(u)) console.log('RESP', r.status(), u.slice(0, 140));
});

try {
  for (const id of list) await renderSegment(page, id);
  console.log('\nDONE');
} finally {
  await browser.close();
}
