'use strict';
/**
 * Bước 0 discover — AI Studio Tạo nhạc (User)
 * Mặc định KHÔNG Gửi gen (tránh trừ quota giây).
 * Set AIS_MUS_PROBE_SEND=1 nếu QA cho phép 1 lần probe.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const OUT = path.join(
  ROOT,
  'results',
  `_discover-tao-nhac-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`
);
fs.mkdirSync(OUT, { recursive: true });
const PROBE_SEND = /^(1|true)$/i.test(process.env.AIS_MUS_PROBE_SEND || '');

function loadUser() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = {};
  for (const line of raw.split('\n')) {
    const l = line.trim();
    if (!l || l.startsWith('#')) continue;
    if (/^[A-Za-zÀ-ỹ].*:$/.test(l) || /^(admin|user)\s*:/i.test(l)) {
      if (/^admin:/i.test(l)) {
        section = 'admin';
        acc[section] = {};
      } else if (/^user:/i.test(l)) {
        section = 'user';
        acc[section] = {};
      } else section = null;
      continue;
    }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i);
    if (!m || !section) continue;
    const key = m[1].toLowerCase();
    if (acc[section][key]) continue;
    acc[section][key] = m[2].replace(/^<|>$/g, '').trim();
  }
  if (!acc.user?.email) throw new Error('Thiếu User trong account.md');
  console.log('Using User:', acc.user.email);
  return acc.user;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function dismiss(page) {
  for (let i = 0; i < 4; i++) {
    await page
      .getByRole('button', { name: /^(Đóng|Bỏ qua|Skip|OK|Đã hiểu)$/i })
      .first()
      .click({ timeout: 500 })
      .catch(() => {});
    await sleep(80);
  }
}

async function setPrompt(page, val) {
  const ok = await page.evaluate((v) => {
    const ta = document.querySelector('textarea');
    if (!ta) return false;
    const desc = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
    if (desc?.set) desc.set.call(ta, v);
    else ta.value = v;
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }, val);
  if (!ok) throw new Error('No textarea');
  await sleep(250);
}

(async () => {
  const user = loadUser();
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
    locale: 'vi-VN',
  });
  const page = await context.newPage();
  const apis = [];
  page.on('request', (req) => {
    const u = req.url();
    if (/\/api\//i.test(u) || /ai-studio|music|quota|locale/i.test(u)) {
      apis.push({ type: 'req', method: req.method(), url: u.slice(0, 500) });
    }
  });
  page.on('response', async (res) => {
    const u = res.url();
    if (/\/api\/v1\/ai-studio/i.test(u) || /locale-vi|ai-studio-service/i.test(u)) {
      let body = '';
      try {
        const ct = res.headers()['content-type'] || '';
        if (/json/i.test(ct)) body = (await res.text()).slice(0, 3000);
      } catch (_) {}
      apis.push({ type: 'res', status: res.status(), url: u.slice(0, 500), body });
    }
  });

  await context.clearCookies();
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (_) {}
  });
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
  await page.getByTestId('auth-email').fill(user.email);
  await page.getByTestId('auth-password').fill(user.password);
  await page.getByTestId('auth-submit').click();
  await sleep(4000);
  await page.waitForURL(/trang-chu|cong-cu|ai-studio/i, { timeout: 25000 }).catch(() => {});
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('Login fail');
  const auth = token.startsWith('Bearer') ? token : `Bearer ${token}`;
  fs.writeFileSync(path.join(OUT, 'login-ok.txt'), `alias=user_A\nhasToken=1\n`, 'utf8');

  async function apiGet(p) {
    const res = await page.request.get(`${BASE}${p}`, { headers: { Authorization: auth } });
    const json = await res.json().catch(() => ({}));
    return { status: res.status(), json };
  }

  // Hub
  await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
  await sleep(1500);
  await dismiss(page);
  await page.screenshot({ path: path.join(OUT, '01-hub.png'), fullPage: true });
  const hub = await page.evaluate(() => {
    const t = document.body.innerText || '';
    return {
      hasMusicCard: /Tạo nhạc/i.test(t),
      hasRecent: /Đã tạo gần đây/i.test(t),
      xemTatCa: /Xem tất cả/i.test(t),
      slidePending: /PENDING|sắp ra mắt|coming soon|đang phát triển/i.test(t),
      sample: t.slice(0, 3000),
    };
  });
  fs.writeFileSync(path.join(OUT, 'hub.json'), JSON.stringify(hub, null, 2));

  // Page tao-nhac
  await page.goto(`${BASE}/ai-studio/tao-nhac`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(2500);
  await dismiss(page);
  await page.screenshot({ path: path.join(OUT, '02-tao-nhac.png'), fullPage: true });

  const dump = await page.evaluate(() => {
    const text = document.body?.innerText || '';
    const buttons = [...document.querySelectorAll('button')].map((b) => ({
      text: (b.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 120),
      disabled: b.disabled,
      aria: b.getAttribute('aria-label'),
      title: b.getAttribute('title'),
      pressed: b.getAttribute('aria-pressed') || b.getAttribute('aria-selected'),
      role: b.getAttribute('role'),
    }));
    const radios = [...document.querySelectorAll('[role=radio], input[type=radio]')].map((el) => ({
      tag: el.tagName,
      type: el.type || null,
      text: (el.innerText || el.getAttribute('aria-label') || el.value || '').trim().slice(0, 80),
      checked: el.checked || el.getAttribute('aria-checked'),
      pressed: el.getAttribute('aria-pressed'),
      name: el.name || null,
      aria: el.getAttribute('aria-label'),
    }));
    const inputs = [...document.querySelectorAll('input, textarea, select')].map((el) => ({
      tag: el.tagName,
      type: el.type || null,
      accept: el.getAttribute('accept'),
      maxLength: el.maxLength,
      placeholder: (el.placeholder || '').slice(0, 200),
      value: String(el.value || '').slice(0, 120),
      disabled: el.disabled,
      aria: el.getAttribute('aria-label'),
      name: el.name || null,
      id: el.id || null,
      multiple: el.multiple || false,
    }));
    const testIds = [...document.querySelectorAll('[data-testid]')]
      .map((e) => e.getAttribute('data-testid'))
      .filter(Boolean)
      .slice(0, 80);
    const quotaLines = text
      .split(/\n/)
      .map((s) => s.trim())
      .filter((s) => /Còn lại|hôm nay|tháng|giây|quota|lượt|suất/i.test(s))
      .slice(0, 30);
    return {
      url: location.href,
      title: document.title,
      textSample: text.slice(0, 7000),
      buttons: buttons.filter((b) => b.text || b.aria).slice(0, 120),
      radios,
      inputs,
      testIds,
      quotaLines,
      hasOptimize: /Tối ưu câu lệnh|Làm đẹp/i.test(text),
      hasMic: /giọng nói|Mic/i.test(text),
      hasAttach: /Đính kèm|tham chiếu|ghim/i.test(text),
      hasLibrary: /Thư viện|câu lệnh mẫu|mẫu/i.test(text),
      hasLyricsField: /Lời bài hát/i.test(text),
      hasGenre: /Thể loại/i.test(text),
      hasMood: /Tâm trạng/i.test(text),
      hasLength: /Độ dài|Ngắn|Chuẩn/i.test(text),
      hasVocals: /Lời hát|Có lời|Không lời/i.test(text),
    };
  });
  fs.writeFileSync(path.join(OUT, 'dump.json'), JSON.stringify(dump, null, 2));

  // Collect option-like controls
  const optionHits = await page.evaluate(() => {
    const hits = [];
    for (const b of document.querySelectorAll('button, [role=tab], [role=radio], [role=option]')) {
      const tx = (b.innerText || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
      if (
        tx &&
        tx.length < 80 &&
        /lời|ngắn|chuẩn|thể loại|tâm trạng|pop|ballad|edm|lofi|rock|jazz|hip|v-pop|vui|êm|sôi|buồn|lãng|hùng|tự động|có lời|không lời|ambient|folk|acoustic|thiếu nhi|truyền|nhạc phim|cinematic/i.test(
          tx
        )
      ) {
        hits.push({
          text: tx,
          aria: b.getAttribute('aria-label'),
          role: b.getAttribute('role'),
          pressed: b.getAttribute('aria-pressed') || b.getAttribute('aria-selected') || b.getAttribute('aria-checked'),
          disabled: b.disabled,
        });
      }
    }
    return hits.slice(0, 120);
  });
  fs.writeFileSync(path.join(OUT, 'options.json'), JSON.stringify(optionHits, null, 2));

  async function openNear(labelRe) {
    const clicked = await page.evaluate((src) => {
      const re = new RegExp(src, 'i');
      const nodes = [...document.querySelectorAll('*')].filter((e) => {
        const t = (e.childNodes?.[0]?.textContent || e.textContent || '').trim();
        return re.test(t) && t.length < 50;
      });
      for (const lab of nodes.slice(0, 12)) {
        let root = lab.parentElement;
        for (let i = 0; i < 6 && root; i++) {
          const btn = [...root.querySelectorAll('button')].find((b) => (b.innerText || '').trim().length < 60);
          if (btn) {
            btn.click();
            return (btn.innerText || '').trim().slice(0, 100);
          }
          root = root.parentElement;
        }
      }
      return null;
    }, labelRe.source);
    await sleep(700);
    const opts = await page.evaluate(() =>
      [...document.querySelectorAll('[role=option], [role=menuitem], li, button')]
        .map((e) => (e.innerText || '').trim().replace(/\s+/g, ' '))
        .filter((t) => t && t.length < 60)
        .slice(0, 100)
    );
    await page.keyboard.press('Escape').catch(() => {});
    await sleep(300);
    return { clicked, opts };
  }

  const dropdowns = {};
  for (const [key, re] of [
    ['length', /Độ dài/],
    ['genre', /Thể loại/],
    ['mood', /Tâm trạng/],
    ['vocals', /Lời hát/],
  ]) {
    try {
      dropdowns[key] = await openNear(re);
      await page.screenshot({ path: path.join(OUT, `03-${key}.png`), fullPage: false }).catch(() => {});
    } catch (e) {
      dropdowns[key] = { error: String(e) };
    }
  }
  fs.writeFileSync(path.join(OUT, 'dropdowns.json'), JSON.stringify(dropdowns, null, 2));

  // Toggle vocals / length if radio buttons
  const toggleProbe = {};
  for (const name of ['Không lời', 'Có lời', 'Ngắn', 'Chuẩn']) {
    const btn = page.getByRole('radio', { name: new RegExp(`^${name}$`, 'i') }).first();
    const n = await btn.count();
    toggleProbe[name] = { exists: n > 0 };
    if (n) {
      await btn.click({ timeout: 2000 }).catch(() => {});
      await sleep(400);
      toggleProbe[name].pressedAfterClick = await btn.getAttribute('aria-pressed').catch(() => null);
      toggleProbe[name].checked = await btn.getAttribute('aria-checked').catch(() => null);
      const lyricsVisible = await page.evaluate(() => /Lời bài hát/i.test(document.body.innerText || ''));
      toggleProbe[name].lyricsFieldVisible = lyricsVisible;
    }
  }
  // restore default Không lời + Chuẩn if possible
  await page
    .getByRole('radio', { name: /^Không lời$/i })
    .first()
    .click({ timeout: 1500 })
    .catch(() => {});
  await page
    .getByRole('radio', { name: /^Chuẩn$/i })
    .first()
    .click({ timeout: 1500 })
    .catch(() => {});
  await sleep(300);
  fs.writeFileSync(path.join(OUT, 'toggle-probe.json'), JSON.stringify(toggleProbe, null, 2));
  await page.screenshot({ path: path.join(OUT, '04-after-toggle.png'), fullPage: true }).catch(() => {});

  // Lyrics textarea when Có lời
  await page
    .getByRole('radio', { name: /^Có lời$/i })
    .first()
    .click({ timeout: 2000 })
    .catch(() => {});
  await sleep(500);
  const lyricsMeta = await page.evaluate(() => {
    const texts = [...document.querySelectorAll('textarea')].map((t) => ({
      placeholder: (t.placeholder || '').slice(0, 200),
      maxLength: t.maxLength,
      aria: t.getAttribute('aria-label'),
      valueLen: (t.value || '').length,
    }));
    const hints = (document.body.innerText || '')
      .split(/\n/)
      .map((s) => s.trim())
      .filter((s) => /lời|4\.000|4000|10\.000|10000|Gemini|ngắn|chuẩn|tham chiếu|15 MB|mp3/i.test(s))
      .slice(0, 40);
    return { textareas: texts, hints };
  });
  fs.writeFileSync(path.join(OUT, 'lyrics-meta.json'), JSON.stringify(lyricsMeta, null, 2));
  await page.screenshot({ path: path.join(OUT, '05-co-loi.png'), fullPage: true }).catch(() => {});
  await page
    .getByRole('radio', { name: /^Không lời$/i })
    .first()
    .click({ timeout: 1500 })
    .catch(() => {});

  // Validation prompt (main description)
  const send = () =>
    page.getByRole('button', { name: /^Gửi$/i }).or(page.locator('button[aria-label="Gửi"]')).first();
  const validation = {};
  try {
    await setPrompt(page, '');
    validation.emptyDisabled = await send().isDisabled().catch(() => null);
    await setPrompt(page, '   ');
    validation.wsDisabled = await send().isDisabled().catch(() => null);
    await setPrompt(page, 'a');
    validation.oneCharDisabled = await send().isDisabled().catch(() => null);
    await setPrompt(page, 'x'.repeat(10000));
    validation.len10k = await page.evaluate(() => (document.querySelector('textarea') || {}).value?.length ?? -1);
    validation.len10kDisabled = await send().isDisabled().catch(() => null);
    // try exceed via setter
    await page.evaluate(() => {
      const ta = document.querySelector('textarea');
      if (!ta) return;
      const desc = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
      const v = 'y'.repeat(12000);
      if (desc?.set) desc.set.call(ta, v);
      else ta.value = v;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await sleep(200);
    validation.len12k = await page.evaluate(() => (document.querySelector('textarea') || {}).value?.length ?? -1);
    validation.len12kDisabled = await send().isDisabled().catch(() => null);
    validation.taMeta = await page.evaluate(() => {
      const t = document.querySelector('textarea');
      if (!t) return null;
      return {
        maxLength: t.maxLength,
        placeholder: (t.placeholder || '').slice(0, 200),
        disabled: t.disabled,
        readOnly: t.readOnly,
      };
    });
    await setPrompt(page, 'QA-AUTOTEST probe ngắn không gửi');
  } catch (e) {
    validation.error = String(e);
  }
  fs.writeFileSync(path.join(OUT, 'validation.json'), JSON.stringify(validation, null, 2));

  // File accept
  const fileInputs = await page.evaluate(() =>
    [...document.querySelectorAll('input[type=file]')].map((el) => ({
      accept: el.accept,
      multiple: el.multiple,
      capture: el.capture,
      aria: el.getAttribute('aria-label'),
    }))
  );
  fs.writeFileSync(path.join(OUT, 'file-inputs.json'), JSON.stringify(fileInputs, null, 2));

  // Composer near tools
  const composer = await page.evaluate(() => {
    const ta = document.querySelector('textarea');
    const root = ta && (ta.closest('form') || ta.parentElement?.parentElement?.parentElement);
    const near = root
      ? [...root.querySelectorAll('button, input[type=file]')].map((el) => ({
          text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || '')
            .trim()
            .slice(0, 100),
          aria: el.getAttribute('aria-label'),
          title: el.getAttribute('title'),
          disabled: el.disabled,
          accept: el.getAttribute('accept'),
        }))
      : [];
    return { near };
  });
  fs.writeFileSync(path.join(OUT, 'composer.json'), JSON.stringify(composer, null, 2));

  // Library samples click (open panel if present)
  let library = null;
  try {
    const libBtn = page.getByText(/Thư viện|câu lệnh mẫu|Mẫu/i).first();
    if (await libBtn.count()) {
      await libBtn.click({ timeout: 2000 }).catch(() => {});
      await sleep(1000);
      await page.screenshot({ path: path.join(OUT, '06-library.png'), fullPage: false }).catch(() => {});
      library = await page.evaluate(() => {
        const t = document.body.innerText || '';
        const cards = [...document.querySelectorAll('button, a, [role=button], li')]
          .map((e) => (e.innerText || '').trim().replace(/\s+/g, ' '))
          .filter((x) => x && x.length > 8 && x.length < 120)
          .slice(0, 40);
        return { hasLibraryText: /Thư viện|mẫu/i.test(t), cards };
      });
    }
  } catch (e) {
    library = { error: String(e) };
  }
  fs.writeFileSync(path.join(OUT, 'library.json'), JSON.stringify(library, null, 2));

  // APIs — try music / audio media types
  const quotaCandidates = {};
  for (const mt of ['music', 'audio', 'song', 'sound']) {
    quotaCandidates[mt] = await apiGet(`/api/v1/ai-studio/quota?media_type=${mt}`);
  }
  const quotaVideo = await apiGet('/api/v1/ai-studio/quota?media_type=video');
  const quotaImage = await apiGet('/api/v1/ai-studio/quota?media_type=image');

  const listCandidates = {};
  for (const p of [
    '/api/v1/ai-studio/music?page_size=10',
    '/api/v1/ai-studio/musics?page_size=10',
    '/api/v1/ai-studio/audio?page_size=10',
    '/api/v1/ai-studio/audios?page_size=10',
    '/api/v1/ai-studio/songs?page_size=10',
    '/api/v1/ai-studio/tracks?page_size=10',
    '/api/v1/ai-studio/music-samples',
    '/api/v1/ai-studio/music-samples?all=1',
    '/api/v1/ai-studio/assets?page=1&page_size=10&media_type=music',
    '/api/v1/ai-studio/assets?page=1&page_size=10&media_type=audio',
    '/api/v1/ai-studio/sessions?page=1&page_size=20&kind=music',
    '/api/v1/ai-studio/sessions?page=1&page_size=20&kind=audio',
    '/api/v1/ai-studio/styles?media_type=music',
    '/api/v1/ai-studio/templates?media_type=music',
  ]) {
    listCandidates[p] = await apiGet(p);
  }

  fs.writeFileSync(
    path.join(OUT, 'api-detail.json'),
    JSON.stringify(
      {
        quotaCandidates,
        quotaVideo,
        quotaImage,
        listCandidates: Object.fromEntries(
          Object.entries(listCandidates).map(([k, v]) => [
            k,
            { status: v.status, sample: JSON.stringify(v.json).slice(0, 2500) },
          ])
        ),
      },
      null,
      2
    )
  );

  // Try download fresher service/locale from network after page load
  const jsUrls = [...new Set(apis.map((a) => a.url).filter((u) => /ai-studio-service|locale-vi/i.test(u || '')))];
  for (const u of jsUrls.slice(0, 4)) {
    try {
      const res = await page.request.get(u);
      const txt = await res.text();
      const name = /locale/i.test(u) ? 'locale-vi.js' : 'ai-studio-service.js';
      fs.writeFileSync(path.join(OUT, name), txt);
    } catch (_) {}
  }

  fs.writeFileSync(path.join(OUT, 'apis.json'), JSON.stringify({ count: apis.length, apis: apis.slice(-120) }, null, 2));

  let probe = null;
  if (PROBE_SEND) {
    await setPrompt(page, 'QA-AUTOTEST DISCOVER nhạc không lời nhẹ nhàng 10 giây');
    const q0 = quotaCandidates.music || quotaCandidates.audio;
    await send().click().catch(() => {});
    await sleep(5000);
    await page.screenshot({ path: path.join(OUT, '07-after-send.png'), fullPage: true }).catch(() => {});
    const body = await page.evaluate(() => (document.body?.innerText || '').slice(-2500));
    const q1 = await apiGet('/api/v1/ai-studio/quota?media_type=music');
    probe = { bodyTail: body, q0: q0?.json, q1: q1.json };
    fs.writeFileSync(path.join(OUT, 'probe-send.json'), JSON.stringify(probe, null, 2));
  }

  // Slide pending check
  await page.goto(`${BASE}/ai-studio/tao-slide`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await sleep(1500);
  const slideRoute = {
    url: page.url(),
    bodyHead: await page.evaluate(() => (document.body?.innerText || '').slice(0, 800)),
  };
  await page.screenshot({ path: path.join(OUT, '08-slide-route.png'), fullPage: false }).catch(() => {});

  const summary = {
    env: BASE,
    alias: 'user_A',
    route: '/ai-studio/tao-nhac',
    loginOk: true,
    dumpQuotaLines: dump.quotaLines,
    flags: {
      hasOptimize: dump.hasOptimize,
      hasMic: dump.hasMic,
      hasAttach: dump.hasAttach,
      hasLibrary: dump.hasLibrary,
      hasLyricsField: dump.hasLyricsField,
      hasGenre: dump.hasGenre,
      hasMood: dump.hasMood,
      hasLength: dump.hasLength,
      hasVocals: dump.hasVocals,
    },
    validation,
    fileInputs,
    toggleProbe,
    dropdowns,
    lyricsMeta,
    quotaMusic: quotaCandidates.music,
    quotaAudio: quotaCandidates.audio,
    listStatuses: Object.fromEntries(Object.entries(listCandidates).map(([k, v]) => [k, v.status])),
    slideRoute,
    probeSend: PROBE_SEND,
    out: OUT,
  };
  fs.writeFileSync(path.join(OUT, 'discover.json'), JSON.stringify(summary, null, 2));
  console.log('[discover-music] DONE', OUT);
  console.log(
    JSON.stringify(
      {
        quotaLines: dump.quotaLines,
        validation,
        fileInputs,
        flags: summary.flags,
        listStatuses: summary.listStatuses,
        quotaMusic: quotaCandidates.music?.json,
        quotaAudio: quotaCandidates.audio?.json,
      },
      null,
      2
    )
  );

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
