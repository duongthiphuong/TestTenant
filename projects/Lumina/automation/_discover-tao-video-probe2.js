'use strict';
/** Probe bổ sung: contenteditable, mode switch, duration control, file accept, slide GA */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const OUT = path.join(ROOT, 'results', '_discover-tao-video-2026-12-08T11-16-46');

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
  return acc.user;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const user = loadUser();
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
  await page.getByTestId('auth-email').fill(user.email);
  await page.getByTestId('auth-password').fill(user.password);
  await page.getByTestId('auth-submit').click();
  await sleep(3500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  const auth = token.startsWith('Bearer') ? token : `Bearer ${token}`;

  await page.goto(`${BASE}/ai-studio/tao-video`, { waitUntil: 'domcontentloaded' });
  await sleep(2500);

  const editors = await page.evaluate(() => {
    const list = [];
    for (const el of document.querySelectorAll('textarea, [contenteditable=true], [role=textbox]')) {
      list.push({
        tag: el.tagName,
        role: el.getAttribute('role'),
        contentEditable: el.getAttribute('contenteditable'),
        maxLength: el.maxLength,
        placeholder: el.getAttribute('placeholder') || el.getAttribute('data-placeholder') || '',
        aria: el.getAttribute('aria-label'),
        text: (el.innerText || el.value || '').slice(0, 80),
        className: String(el.className || '').slice(0, 120),
        visible: !!(el.offsetWidth || el.offsetHeight),
      });
    }
    return list;
  });

  async function setEditor(val) {
    return page.evaluate((v) => {
      const ta = document.querySelector('textarea');
      if (ta) {
        const desc = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
        if (desc?.set) desc.set.call(ta, v);
        else ta.value = v;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        return { type: 'textarea', len: (ta.value || '').length };
      }
      const ce = document.querySelector('[contenteditable=true], [role=textbox]');
      if (ce) {
        ce.focus();
        ce.innerText = v;
        ce.dispatchEvent(new InputEvent('input', { bubbles: true }));
        return { type: 'contenteditable', len: (ce.innerText || '').length };
      }
      return { type: 'none' };
    }, val);
  }

  const send = () => page.locator('button[aria-label="Gửi"]').first();
  const validation = {};
  validation.editors = editors;
  let r = await setEditor('');
  validation.empty = { ...r, sendDisabled: await send().isDisabled().catch(() => null) };
  r = await setEditor('   ');
  validation.ws = { ...r, sendDisabled: await send().isDisabled().catch(() => null) };
  r = await setEditor('a');
  validation.one = { ...r, sendDisabled: await send().isDisabled().catch(() => null) };
  r = await setEditor('x'.repeat(20000));
  validation.huge20k = { ...r, sendDisabled: await send().isDisabled().catch(() => null) };

  // Mode switch
  const modeBefore = await page.evaluate(() => (document.body.innerText || '').match(/Chế độ[\s\S]{0,200}/)?.[0]);
  await page.getByRole('radio', { name: /Dùng ảnh đầu/i }).click().catch(async () => {
    await page.getByRole('button', { name: /Dùng ảnh đầu/i }).click();
  });
  await sleep(800);
  const modeAfterEnd = await page.evaluate(() => (document.body.innerText || '').match(/Chế độ[\s\S]{0,350}/)?.[0]);
  await page.screenshot({ path: path.join(OUT, '07-mode-end.png'), fullPage: false });
  await page.getByRole('radio', { name: /Dùng ảnh tham chiếu/i }).click().catch(async () => {
    await page.getByRole('button', { name: /Dùng ảnh tham chiếu/i }).click();
  });
  await sleep(600);

  // Duration: find slider-like or click 3s/10s labels
  const durationUi = await page.evaluate(() => {
    const block = [...document.querySelectorAll('*')].find((e) => /^Thời lượng$/i.test((e.textContent || '').trim()) && (e.textContent || '').length < 20);
    let root = block?.parentElement;
    for (let i = 0; i < 8 && root; i++) {
      const html = root.innerHTML.slice(0, 500);
      const ranges = [...root.querySelectorAll('input, [role=slider], button')].map((el) => ({
        tag: el.tagName,
        type: el.type,
        role: el.getAttribute('role'),
        min: el.min || el.getAttribute('aria-valuemin'),
        max: el.max || el.getAttribute('aria-valuemax'),
        val: el.value || el.getAttribute('aria-valuenow'),
        text: (el.innerText || '').trim().slice(0, 40),
      }));
      if (ranges.length) return { ranges, sample: (root.innerText || '').slice(0, 200) };
      root = root.parentElement;
    }
    return { ranges: [], sample: null };
  });

  // Click attach to reveal file input
  await page.getByRole('button', { name: /Đính kèm/i }).click().catch(() => {});
  await sleep(500);
  const files = await page.evaluate(() =>
    [...document.querySelectorAll('input[type=file]')].map((el) => ({
      accept: el.accept,
      multiple: el.multiple,
      id: el.id,
      className: String(el.className || '').slice(0, 80),
    }))
  );
  await page.screenshot({ path: path.join(OUT, '08-attach.png'), fullPage: false });

  // Template library
  const templates = await page.evaluate(() => {
    const t = document.body.innerText || '';
    return {
      hasLibrary: /Thư viện mẫu/i.test(t),
      tip: (t.match(/Nếu chữ hiện[\s\S]{0,120}/) || [])[0] || null,
      chainTip: (t.match(/Tạo cảnh tiếp theo[\s\S]{0,80}/) || [])[0] || null,
    };
  });

  // Jobs API shape via OPTIONS? — GET one job if any from videos
  const videos = await page.request.get(`${BASE}/api/v1/ai-studio/videos?page_size=5`, {
    headers: { Authorization: auth },
  });
  const vj = await videos.json().catch(() => ({}));

  // Active ratio
  const ratios = await page.evaluate(() => {
    const names = ['Tự động', '16:9', '9:16'];
    return names.map((n) => {
      const el = [...document.querySelectorAll('button, [role=radio]')].find(
        (e) => (e.innerText || '').trim() === n
      );
      if (!el) return { n, exists: false };
      const cls = el.className || '';
      const pressed = el.getAttribute('aria-pressed') || el.getAttribute('aria-checked') || el.getAttribute('data-state');
      return { n, exists: true, pressed, clsHint: String(cls).slice(0, 100) };
    });
  });

  // Slide deeper
  await page.goto(`${BASE}/ai-studio/tao-slide`, { waitUntil: 'domcontentloaded' });
  await sleep(2000);
  const slideDump = await page.evaluate(() => {
    const t = document.body.innerText || '';
    return {
      url: location.href,
      is404: /404|Không tìm thấy/i.test(t),
      head: t.slice(0, 1200),
      hasComposer: !!document.querySelector('textarea, [contenteditable=true]'),
      quotaLine: (t.match(/Còn[^\n]+/) || [])[0] || null,
    };
  });
  await page.screenshot({ path: path.join(OUT, '09-slide.png'), fullPage: false });

  const out = {
    validation,
    modeBefore,
    modeAfterEnd,
    durationUi,
    files,
    templates,
    ratios,
    videosApi: vj,
    slideDump,
  };
  fs.writeFileSync(path.join(OUT, 'probe2.json'), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2).slice(0, 4000));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
