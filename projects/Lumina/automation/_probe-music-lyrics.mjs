import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const OUT = path.join(ROOT, 'results', '_discover-tao-nhac-2026-12-09T10-26-14');

function loadUser() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = {};
  for (const line of raw.split('\n')) {
    const l = line.trim();
    if (!l || l.startsWith('#')) continue;
    if (/^admin:/i.test(l)) {
      section = 'admin';
      acc[section] = {};
      continue;
    }
    if (/^user:/i.test(l)) {
      section = 'user';
      acc[section] = {};
      continue;
    }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i);
    if (!m || !section) continue;
    const key = m[1].toLowerCase();
    if (!acc[section][key]) acc[section][key] = m[2].replace(/^<|>$/g, '').trim();
  }
  return acc.user;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const service = fs.readFileSync(
  path.join(ROOT, 'results', '_discover-tao-anh-2026-12-08T08-31-59', 'ai-studio-service.js'),
  'utf8'
);
const idx = service.indexOf('${i}/music');
const createSlice = service.slice(Math.max(0, idx - 800), idx + 120);
fs.writeFileSync(path.join(OUT, 'post-music-slice.txt'), createSlice);

const user = loadUser();
const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
const context = await browser.newContext({
  ignoreHTTPSErrors: true,
  viewport: { width: 1440, height: 900 },
  locale: 'vi-VN',
});
const page = await context.newPage();
await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.evaluate(() => {
  localStorage.clear();
  sessionStorage.clear();
});
await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
await page.getByTestId('auth-email').fill(user.email);
await page.getByTestId('auth-password').fill(user.password);
await page.getByTestId('auth-submit').click();
await sleep(4000);
const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
const auth = token.startsWith('Bearer') ? token : `Bearer ${token}`;

await page.goto(`${BASE}/ai-studio/tao-nhac`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await sleep(2500);

// Defaults snapshot
const defaults = await page.evaluate(() => {
  const radios = [...document.querySelectorAll('[role=radio]')].map((el) => ({
    text: (el.innerText || '').trim(),
    checked: el.getAttribute('aria-checked'),
  }));
  return { radios, textareas: document.querySelectorAll('textarea').length };
});

await page.getByRole('radio', { name: /^Có lời$/i }).click();
await sleep(800);

// Scroll right panel
await page.evaluate(() => {
  const panel =
    [...document.querySelectorAll('aside, [class*=panel], [class*=sidebar]')].find((e) =>
      /Lời hát|Thể loại/i.test(e.innerText || '')
    ) || document.body;
  panel.scrollTop = panel.scrollHeight;
});
await sleep(400);

const after = await page.evaluate(() => {
  const text = document.body.innerText || '';
  return {
    hasLyricsLabel: /Lời bài hát/i.test(text),
    hasLyricsHint: /Lời được hát đúng|Để trống nếu muốn AI/i.test(text),
    textareas: [...document.querySelectorAll('textarea')].map((t) => ({
      placeholder: (t.placeholder || '').slice(0, 200),
      maxLength: t.maxLength,
    })),
    inputs: [...document.querySelectorAll('input,textarea')].map((el) => ({
      tag: el.tagName,
      type: el.type,
      placeholder: (el.placeholder || '').slice(0, 120),
      maxLength: el.maxLength,
    })),
    radios: [...document.querySelectorAll('[role=radio]')].map((el) => ({
      text: (el.innerText || '').trim(),
      checked: el.getAttribute('aria-checked'),
    })),
  };
});
await page.screenshot({ path: path.join(OUT, '09-co-loi-scrolled.png'), fullPage: true });

// Click a lyrics sample (Ballad nỗi nhớ) and see prompt fill
await page.getByRole('button', { name: /Ballad nỗi nhớ/i }).first().click().catch(() => {});
await sleep(1000);
const afterSample = await page.evaluate(() => ({
  prompt: (document.querySelector('textarea')?.value || '').slice(0, 400),
  radios: [...document.querySelectorAll('[role=radio]')].map((el) => ({
    text: (el.innerText || '').trim(),
    checked: el.getAttribute('aria-checked'),
  })),
  textHasLyrics: /Lời bài hát/i.test(document.body.innerText || ''),
}));
await page.screenshot({ path: path.join(OUT, '10-after-sample.png'), fullPage: true });

// Network: which quota endpoint does page call?
const quotaHits = [];
page.on('request', (req) => {
  if (/quota/i.test(req.url())) quotaHits.push(req.url());
});
await page.reload({ waitUntil: 'domcontentloaded' });
await sleep(2500);

// Direct API with page request context (same cookies)
const api = async (p) => {
  const res = await page.request.get(`${BASE}${p}`, { headers: { Authorization: auth } });
  return { status: res.status(), json: await res.json().catch(() => ({})) };
};
const more = {
  musicList: await api('/api/v1/ai-studio/music?page=1&page_size=10'),
  activity: await api('/api/v1/ai-studio/activity/summary'),
  activityList: await api('/api/v1/ai-studio/activity?page=1&page_size=10'),
  sessionsMusic: await api('/api/v1/ai-studio/sessions?kind=music'),
  sessionsAudio: await api('/api/v1/ai-studio/sessions?kind=audio'),
  assetsMusic: await api('/api/v1/ai-studio/assets?media_type=music'),
  assetsAudio: await api('/api/v1/ai-studio/assets?media_type=audio'),
  quotaAll: await api('/api/v1/ai-studio/quota'),
};

fs.writeFileSync(
  path.join(OUT, 'probe-lyrics.json'),
  JSON.stringify({ defaults, after, afterSample, quotaHits, more }, null, 2)
);
console.log(JSON.stringify({ defaults, after, afterSample, quotaHits, moreStatuses: Object.fromEntries(Object.entries(more).map(([k,v])=>[k, {status:v.status, code:v.json?.code, msg:v.json?.message, dataKeys: v.json?.data && typeof v.json.data==='object'?Object.keys(v.json.data):null }])) }, null, 2));
await browser.close();
