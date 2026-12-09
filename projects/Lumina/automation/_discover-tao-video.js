'use strict';
/**
 * Bước 0 discover — AI Studio Tạo video (User)
 * Mặc định KHÔNG Gửi gen (tránh trừ quota giây).
 * Set AIS_VID_PROBE_SEND=1 nếu QA cho phép 1 lần probe.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const OUT = path.join(
  ROOT,
  'results',
  `_discover-tao-video-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`
);
fs.mkdirSync(OUT, { recursive: true });
const PROBE_SEND = /^(1|true)$/i.test(process.env.AIS_VID_PROBE_SEND || '');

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
    if (/\/api\//i.test(u) || /ai-studio|video|quota/i.test(u)) {
      apis.push({ type: 'req', method: req.method(), url: u.slice(0, 400) });
    }
  });
  page.on('response', async (res) => {
    const u = res.url();
    if (/\/api\/v1\/ai-studio/i.test(u)) {
      let body = '';
      try {
        const ct = res.headers()['content-type'] || '';
        if (/json/i.test(ct)) body = (await res.text()).slice(0, 2500);
      } catch (_) {}
      apis.push({ type: 'res', status: res.status(), url: u.slice(0, 400), body });
    }
  });

  // Login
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
      hasVideoCard: /Tạo video/i.test(t),
      hasRecent: /Đã tạo gần đây/i.test(t),
      xemTatCa: /Xem tất cả/i.test(t),
      sample: t.slice(0, 2500),
    };
  });
  fs.writeFileSync(path.join(OUT, 'hub.json'), JSON.stringify(hub, null, 2));

  // Page tao-video
  await page.goto(`${BASE}/ai-studio/tao-video`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(2500);
  await dismiss(page);
  await page.screenshot({ path: path.join(OUT, '02-tao-video.png'), fullPage: true });

  const dump = await page.evaluate(() => {
    const text = document.body?.innerText || '';
    const buttons = [...document.querySelectorAll('button')].map((b) => ({
      text: (b.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 100),
      disabled: b.disabled,
      aria: b.getAttribute('aria-label'),
      title: b.getAttribute('title'),
    }));
    const inputs = [...document.querySelectorAll('input, textarea, select')].map((el) => ({
      tag: el.tagName,
      type: el.type || null,
      accept: el.getAttribute('accept'),
      maxLength: el.maxLength,
      placeholder: (el.placeholder || '').slice(0, 160),
      value: String(el.value || '').slice(0, 80),
      disabled: el.disabled,
      aria: el.getAttribute('aria-label'),
      name: el.name || null,
      id: el.id || null,
      className: String(el.className || '').slice(0, 100),
    }));
    const labels = [...document.querySelectorAll('label, [class*=label]')]
      .map((e) => (e.innerText || '').trim())
      .filter((t) => t && t.length < 60)
      .slice(0, 40);
    const quotaLines = text
      .split(/\n/)
      .map((s) => s.trim())
      .filter((s) => /Còn lại|hôm nay|tháng|giây|quota|lượt/i.test(s))
      .slice(0, 20);
    return {
      url: location.href,
      title: document.title,
      textSample: text.slice(0, 5000),
      buttons: buttons.filter((b) => b.text || b.aria).slice(0, 80),
      inputs,
      labels,
      quotaLines,
      hasNextScene: /Tạo cảnh tiếp theo/i.test(text),
      hasOptimize: /Tối ưu câu lệnh|Làm đẹp/i.test(text),
      hasMic: /giọng nói|Mic/i.test(text),
      hasAttach: /Đính kèm|Tải ảnh|tham chiếu/i.test(text),
    };
  });
  fs.writeFileSync(path.join(OUT, 'dump.json'), JSON.stringify(dump, null, 2));

  // Mode / duration / ratio controls — click probes
  const modes = {};
  for (const name of [
    'Dùng ảnh tham chiếu',
    'Ảnh bắt đầu & kết thúc',
    'Ảnh bắt đầu và kết thúc',
    'Tạo từ văn bản',
    'Văn bản',
    'Text to video',
    'Image to video',
  ]) {
    const btn = page.getByRole('button', { name: new RegExp(name, 'i') }).first();
    const n = await btn.count();
    modes[name] = { exists: n > 0 };
    if (n) {
      modes[name].text = (await btn.innerText().catch(() => '')).slice(0, 80);
      modes[name].disabled = await btn.isDisabled().catch(() => null);
      const cls = await btn.getAttribute('class').catch(() => '');
      modes[name].classHint = (cls || '').slice(0, 120);
    }
  }
  // Also collect mode-like buttons near "Chế độ" / tools
  const modeLike = await page.evaluate(() => {
    const t = document.body.innerText || '';
    const hits = [];
    for (const b of document.querySelectorAll('button, [role=tab], [role=radio]')) {
      const tx = (b.innerText || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
      if (
        tx &&
        tx.length < 80 &&
        /tham chiếu|bắt đầu|kết thúc|văn bản|chế độ|cảnh|giây|tỉ lệ|16:9|9:16|1:1/i.test(tx)
      ) {
        hits.push({
          text: tx,
          aria: b.getAttribute('aria-label'),
          role: b.getAttribute('role'),
          pressed: b.getAttribute('aria-pressed') || b.getAttribute('aria-selected'),
          disabled: b.disabled,
        });
      }
    }
    return { bodyHasSeconds: /giây/i.test(t), hits: hits.slice(0, 60) };
  });
  fs.writeFileSync(path.join(OUT, 'modes.json'), JSON.stringify({ modes, modeLike }, null, 2));

  // Click duration / ratio dropdowns if present
  async function openNear(labelRe) {
    const clicked = await page.evaluate((src) => {
      const re = new RegExp(src, 'i');
      const nodes = [...document.querySelectorAll('*')].filter((e) => {
        const t = (e.childNodes?.[0]?.textContent || e.textContent || '').trim();
        return re.test(t) && t.length < 50;
      });
      for (const lab of nodes.slice(0, 10)) {
        let root = lab.parentElement;
        for (let i = 0; i < 6 && root; i++) {
          const btn = [...root.querySelectorAll('button')].find((b) => (b.innerText || '').trim().length < 40);
          if (btn) {
            btn.click();
            return (btn.innerText || '').trim().slice(0, 80);
          }
          root = root.parentElement;
        }
      }
      return null;
    }, labelRe.source);
    await sleep(700);
    const opts = await page.evaluate(() =>
      [...document.querySelectorAll('[role=option], [role=menuitem], li, button')]
        .map((e) => (e.innerText || '').trim())
        .filter((t) => t && t.length < 40)
        .slice(0, 80)
    );
    await page.keyboard.press('Escape').catch(() => {});
    await sleep(300);
    return { clicked, opts };
  }

  let durationOpts = null;
  let ratioOpts = null;
  try {
    durationOpts = await openNear(/Thời lượng|Độ dài|Duration|giây/);
    await page.screenshot({ path: path.join(OUT, '03-duration.png'), fullPage: false }).catch(() => {});
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'duration-err.txt'), String(e));
  }
  try {
    ratioOpts = await openNear(/Tỉ lệ|Aspect|khung hình/);
    await page.screenshot({ path: path.join(OUT, '04-ratio.png'), fullPage: false }).catch(() => {});
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'ratio-err.txt'), String(e));
  }
  fs.writeFileSync(path.join(OUT, 'dropdowns.json'), JSON.stringify({ durationOpts, ratioOpts }, null, 2));

  // Slider probe (3–10s)
  const sliders = await page.evaluate(() =>
    [...document.querySelectorAll('input[type=range], [role=slider]')].map((el) => ({
      tag: el.tagName,
      type: el.type || null,
      min: el.min || el.getAttribute('aria-valuemin'),
      max: el.max || el.getAttribute('aria-valuemax'),
      value: el.value || el.getAttribute('aria-valuenow'),
      step: el.step || el.getAttribute('aria-valuetext'),
      aria: el.getAttribute('aria-label'),
    }))
  );
  fs.writeFileSync(path.join(OUT, 'sliders.json'), JSON.stringify(sliders, null, 2));

  // Validation prompt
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
    await setPrompt(page, 'x'.repeat(5000));
    validation.len5k = await page.evaluate(() => (document.querySelector('textarea') || {}).value?.length ?? -1);
    validation.len5kDisabled = await send().isDisabled().catch(() => null);
    const taMeta = await page.evaluate(() => {
      const t = document.querySelector('textarea');
      if (!t) return null;
      return {
        maxLength: t.maxLength,
        placeholder: (t.placeholder || '').slice(0, 200),
        disabled: t.disabled,
        readOnly: t.readOnly,
      };
    });
    validation.taMeta = taMeta;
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
    }))
  );
  fs.writeFileSync(path.join(OUT, 'file-inputs.json'), JSON.stringify(fileInputs, null, 2));

  // Composer tools
  const composer = await page.evaluate(() => {
    const ta = document.querySelector('textarea');
    const root = ta && (ta.closest('form') || ta.parentElement?.parentElement?.parentElement);
    const near = root
      ? [...root.querySelectorAll('button, input[type=file]')].map((el) => ({
          text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || '')
            .trim()
            .slice(0, 80),
          aria: el.getAttribute('aria-label'),
          title: el.getAttribute('title'),
          disabled: el.disabled,
          accept: el.getAttribute('accept'),
        }))
      : [];
    return { near };
  });
  fs.writeFileSync(path.join(OUT, 'composer.json'), JSON.stringify(composer, null, 2));

  // Next scene button visibility (no prior scene)
  const nextScene = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button')].filter((b) =>
      /Tạo cảnh tiếp theo/i.test(b.innerText || b.getAttribute('aria-label') || '')
    );
    return btns.map((b) => ({
      text: (b.innerText || '').trim().slice(0, 80),
      disabled: b.disabled,
      aria: b.getAttribute('aria-label'),
    }));
  });
  fs.writeFileSync(path.join(OUT, 'next-scene.json'), JSON.stringify(nextScene, null, 2));

  // APIs
  const quotaVideo = await apiGet('/api/v1/ai-studio/quota?media_type=video');
  const quotaImage = await apiGet('/api/v1/ai-studio/quota?media_type=image');
  const sessions = await apiGet('/api/v1/ai-studio/sessions?page=1&page_size=20&kind=video');
  const assets = await apiGet('/api/v1/ai-studio/assets?page=1&page_size=10&media_type=video');
  const videosList = await apiGet('/api/v1/ai-studio/videos?page_size=10');
  fs.writeFileSync(
    path.join(OUT, 'api-detail.json'),
    JSON.stringify(
      {
        quotaVideo,
        quotaImage,
        sessions: { status: sessions.status, sample: JSON.stringify(sessions.json).slice(0, 2000) },
        assets: { status: assets.status, sample: JSON.stringify(assets.json).slice(0, 2000) },
        videosList: { status: videosList.status, sample: JSON.stringify(videosList.json).slice(0, 2000) },
      },
      null,
      2
    )
  );

  // Capture service chunk from network if any JS loaded
  const serviceUrls = apis.filter((a) => /ai-studio-service|locale/i.test(a.url || '')).slice(0, 20);
  fs.writeFileSync(path.join(OUT, 'apis.json'), JSON.stringify({ count: apis.length, serviceUrls, apis: apis.slice(-80) }, null, 2));

  // Optional: one send probe
  let probe = null;
  if (PROBE_SEND) {
    await setPrompt(page, 'QA-AUTOTEST DISCOVER probe nền xanh trơn, không chữ, không người');
    const q0 = quotaVideo;
    await send().click().catch(() => {});
    await sleep(5000);
    await page.screenshot({ path: path.join(OUT, '05-after-send.png'), fullPage: true }).catch(() => {});
    const body = await page.evaluate(() => (document.body?.innerText || '').slice(-2000));
    const q1 = await apiGet('/api/v1/ai-studio/quota?media_type=video');
    probe = { bodyTail: body, q0: q0.json, q1: q1.json };
    fs.writeFileSync(path.join(OUT, 'probe-send.json'), JSON.stringify(probe, null, 2));
  }

  // Slide card pending check on hub
  await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
  await sleep(1200);
  const slide = await page.evaluate(() => {
    const t = document.body.innerText || '';
    return {
      hasSlideCard: /Tạo slide/i.test(t),
      pendingHint: /PENDING|sắp ra mắt|coming soon|đang phát triển/i.test(t),
    };
  });
  await page.goto(`${BASE}/ai-studio/tao-slide`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await sleep(1500);
  const slideRoute = {
    url: page.url(),
    bodyHead: await page.evaluate(() => (document.body?.innerText || '').slice(0, 800)),
  };
  await page.screenshot({ path: path.join(OUT, '06-slide-route.png'), fullPage: false }).catch(() => {});

  const summary = {
    env: BASE,
    alias: 'user_A',
    route: '/ai-studio/tao-video',
    loginOk: true,
    dumpQuotaLines: dump.quotaLines,
    validation,
    sliders,
    fileInputs,
    nextScene,
    modes: modeLike,
    durationOpts,
    ratioOpts,
    quotaVideo: quotaVideo.json,
    videosApiStatus: videosList.status,
    slide,
    slideRoute,
    probeSend: PROBE_SEND,
    out: OUT,
  };
  fs.writeFileSync(path.join(OUT, 'discover.json'), JSON.stringify(summary, null, 2));
  console.log('[discover-video] DONE', OUT);
  console.log(JSON.stringify({ quotaLines: dump.quotaLines, validation, sliders, nextScene, fileInputs }, null, 2));

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
