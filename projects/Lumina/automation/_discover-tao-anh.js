'use strict';
/**
 * Bước 0 discover — AI Studio Tạo ảnh (User account)
 * Không Gửi gen (tránh trừ quota) trừ khi cần bắt endpoint (SKIP bằng mặc định).
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const OUT = path.join(ROOT, 'results', `_discover-tao-anh-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

function loadUser() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = {};
  for (const line of raw.split('\n')) {
    const l = line.trim();
    if (!l || l.startsWith('#')) continue;
    // Header mới (Admin/User/Video HD/…) — đóng section trước
    if (/^[A-Za-zÀ-ỹ].*:$/.test(l) || /^(admin|user)\s*:/i.test(l)) {
      if (/^admin:/i.test(l)) {
        section = 'admin';
        acc[section] = {};
      } else if (/^user:/i.test(l)) {
        section = 'user';
        acc[section] = {};
      } else {
        section = null; // Video HD / khác — không ghi đè user
      }
      continue;
    }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i);
    if (!m || !section) continue;
    // Chỉ lấy giá trị đầu tiên trong section (tránh ghi đè)
    const key = m[1].toLowerCase();
    if (acc[section][key]) continue;
    acc[section][key] = m[2].replace(/^<|>$/g, '').trim();
  }
  if (!acc.user?.email) throw new Error('Thiếu User trong account.md');
  console.log('Using User email:', acc.user.email);
  return acc.user;
}

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function dismiss(page) {
  for (let i = 0; i < 4; i++) {
    await page
      .getByRole('button', { name: /^(Đóng|Bỏ qua|Skip|OK|Đã hiểu)$/i })
      .first()
      .click({ timeout: 600 })
      .catch(() => {});
    await sleep(100);
  }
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
    if (/\/api\//i.test(u) || /ai-studio|image|quota|generation|portal/i.test(u)) {
      apis.push({ type: 'req', method: req.method(), url: u.slice(0, 300) });
    }
  });
  page.on('response', async (res) => {
    const u = res.url();
    if (/\/api\//i.test(u) || /ai-studio|image|quota|generation/i.test(u)) {
      let body = '';
      try {
        const ct = res.headers()['content-type'] || '';
        if (/json/i.test(ct)) body = (await res.text()).slice(0, 1500);
      } catch (_) {}
      apis.push({ type: 'res', status: res.status(), url: u.slice(0, 300), body });
    }
  });

  // Login User — context sạch, xác minh email trên UI
  await context.clearCookies();
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (_) {}
  });
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByTestId('auth-email').fill('');
  await page.getByTestId('auth-email').fill(user.email);
  await page.getByTestId('auth-password').fill(user.password);
  await page.getByTestId('auth-submit').click();
  await sleep(4000);
  await page.waitForURL(/trang-chu|cong-cu|ai-studio/i, { timeout: 25000 }).catch(() => {});
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  const who = await page.locator('body').innerText();
  fs.writeFileSync(
    path.join(OUT, 'login-who.txt'),
    `want=${user.email}\nbodyHasWant=${who.includes(user.email)}\nsnippet=\n${who.slice(0, 800)}`
  );
  if (!token) throw new Error('Login User fail — no token');
  if (!who.includes(user.email) && !/lyhuyentrang/i.test(who)) {
    console.warn('WARN: UI không hiện email User — kiểm login-who.txt');
  }

  // Hub
  await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
  await sleep(1500);
  await dismiss(page);
  await page.screenshot({ path: path.join(OUT, '01-hub.png'), fullPage: true });
  const hubText = await page.locator('body').innerText();

  // Tao anh
  await page.goto(`${BASE}/ai-studio/tao-anh`, { waitUntil: 'domcontentloaded' });
  await sleep(2500);
  await dismiss(page);
  await page.screenshot({ path: path.join(OUT, '02-tao-anh.png'), fullPage: true });
  const gate = {
    url: page.url(),
    title: await page.title(),
    bodyHead: (await page.locator('body').innerText().catch(() => '')).slice(0, 2000),
    textareaCount: await page.locator('textarea').count(),
  };
  fs.writeFileSync(path.join(OUT, 'gate.json'), JSON.stringify(gate, null, 2));
  console.log('GATE', JSON.stringify(gate, null, 2));
  if (gate.textareaCount < 1) {
    // try hub card
    await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
    await sleep(1500);
    await dismiss(page);
    await page.screenshot({ path: path.join(OUT, '01b-hub-retry.png'), fullPage: true });
    const card = page.getByText(/^Tạo ảnh$/i).first();
    if (await card.count()) {
      await card.click();
      await sleep(2500);
      await dismiss(page);
    }
    await page.screenshot({ path: path.join(OUT, '02b-tao-anh-via-card.png'), fullPage: true });
    gate.url2 = page.url();
    gate.bodyHead2 = (await page.locator('body').innerText().catch(() => '')).slice(0, 2000);
    gate.textareaCount2 = await page.locator('textarea').count();
    fs.writeFileSync(path.join(OUT, 'gate.json'), JSON.stringify(gate, null, 2));
    console.log('GATE2', JSON.stringify(gate, null, 2));
  }
  if ((await page.locator('textarea').count()) < 1) {
    throw new Error('Không vào được form Tạo ảnh (không có textarea). Xem gate.json + screenshot.');
  }

  const dump = await page.evaluate(() => {
    const text = document.body.innerText || '';
    const testIds = [...document.querySelectorAll('[data-testid]')].map((el) => ({
      testid: el.getAttribute('data-testid'),
      tag: el.tagName,
      text: (el.innerText || '').trim().slice(0, 80),
    }));
    const buttons = [...document.querySelectorAll('button')].map((b) => ({
      text: (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 80),
      disabled: b.disabled,
      aria: b.getAttribute('aria-label'),
      type: b.getAttribute('type'),
    }));
    const inputs = [...document.querySelectorAll('input,textarea,[contenteditable=true]')].map((el) => ({
      tag: el.tagName,
      type: el.getAttribute('type'),
      accept: el.getAttribute('accept'),
      multiple: el.multiple || el.hasAttribute('multiple'),
      placeholder: el.getAttribute('placeholder'),
      maxLength: el.getAttribute('maxlength'),
      name: el.getAttribute('name'),
      id: el.id,
      disabled: el.disabled,
      valueLen: (el.value || el.innerText || '').length,
    }));
    const selects = [...document.querySelectorAll('select,[role=combobox], [role=listbox]')].map((el) => ({
      tag: el.tagName,
      role: el.getAttribute('role'),
      text: (el.innerText || '').trim().slice(0, 120),
    }));
    const links = [...document.querySelectorAll('a[href]')].map((a) => ({
      href: a.getAttribute('href'),
      text: (a.innerText || '').trim().slice(0, 60),
    }));
    const quotaLines = text
      .split(/\n/)
      .map((s) => s.trim())
      .filter((s) => /Còn lại|hôm nay|tháng này|hạn mức|lượt|giây/i.test(s));
    return { textSample: text.slice(0, 4000), testIds, buttons, inputs, selects, links: links.slice(0, 80), quotaLines };
  });
  fs.writeFileSync(path.join(OUT, 'dump-early.json'), JSON.stringify(dump, null, 2), 'utf8');

  async function ensureForm() {
    let n = await page.evaluate(() => document.querySelectorAll('textarea').length);
    if (n >= 1) return;
    await page.goto(`${BASE}/ai-studio/tao-anh`, { waitUntil: 'domcontentloaded' });
    await sleep(2500);
    await dismiss(page);
    n = await page.evaluate(() => document.querySelectorAll('textarea').length);
    if (n < 1) throw new Error('ensureForm: vẫn không có textarea');
  }

  async function openDropdownByLabel(labelRe) {
    // Click nút hiển thị «Tự động» nằm gần label — tránh click nhầm nút đóng panel
    const clicked = await page.evaluate((reSrc) => {
      const re = new RegExp(reSrc, 'i');
      const labels = [...document.querySelectorAll('*')].filter((e) => {
        const t = (e.childNodes?.[0]?.textContent || e.textContent || '').trim();
        return re.test(t) && t.length < 40;
      });
      for (const lab of labels.slice(0, 8)) {
        let root = lab.parentElement;
        for (let i = 0; i < 6 && root; i++) {
          const btn = [...root.querySelectorAll('button')].find((b) =>
            /Tự động|\d+:\d+|Sống động|Anime|Phác họa/i.test((b.innerText || '').trim())
          );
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
    const opts = await page.evaluate(() => {
      const nodes = [
        ...document.querySelectorAll(
          '[role=listbox] *, [role=menu] *, .ant-select-dropdown *, [class*=dropdown] *, [class*=popover] *, [class*=Popup] *'
        ),
        ...document.querySelectorAll('[role=option], [role=menuitem], li'),
      ];
      const texts = [...new Set(nodes.map((e) => (e.innerText || '').trim()).filter(Boolean))];
      const pop = texts.join('\n').slice(0, 3000);
      return { texts: texts.slice(0, 120), pop };
    });
    await page.keyboard.press('Escape').catch(() => {});
    await sleep(300);
    return { clicked, ...opts };
  }

  let ratioOptions = [];
  let styleOptions = { opts: [], pop: '', clicked: null };
  try {
    await ensureForm();
    const ratio = await openDropdownByLabel(/Tỉ lệ khung hình/);
    ratioOptions = (ratio.texts || []).filter((t) => /^Tự động$|^\d+:\d+$/i.test(t));
    if (!ratioOptions.length) ratioOptions = (ratio.texts || []).slice(0, 40);
    await page.screenshot({ path: path.join(OUT, '03-ratio-open.png'), fullPage: true }).catch(() => {});
    fs.writeFileSync(path.join(OUT, 'ratio-raw.json'), JSON.stringify(ratio, null, 2), 'utf8');
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'ratio-err.txt'), String(e), 'utf8');
  }

  try {
    await ensureForm();
    styleOptions = await openDropdownByLabel(/^Phong cách$/);
    await page.screenshot({ path: path.join(OUT, '04-style-open.png'), fullPage: true }).catch(() => {});
    fs.writeFileSync(path.join(OUT, 'style-raw.json'), JSON.stringify(styleOptions, null, 2), 'utf8');
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'style-err.txt'), String(e), 'utf8');
  }

  // Tabs — chỉ quan sát, không click (tránh rời form)
  const tabs = {};
  for (const name of ['Tạo ảnh', 'Tạo biểu đồ', 'Tạo infographic']) {
    const btn = page.getByRole('button', { name: new RegExp(`^${name}`, 'i') }).first();
    tabs[name] = {
      exists: (await btn.count()) > 0,
      disabled: (await btn.count()) ? await btn.isDisabled().catch(() => null) : null,
      text: (await btn.count()) ? (await btn.innerText().catch(() => '')).slice(0, 60) : null,
    };
  }

  // Validation
  let emptyDisabled = null;
  let wsDisabled = null;
  let oneCharDisabled = null;
  let hugeLen = null;
  let hugeDisabled = null;
  let taMeta = [];
  try {
    await ensureForm();
    taMeta = await page.evaluate(() =>
      [...document.querySelectorAll('textarea')].map((t, i) => ({
        i,
        id: t.id,
        className: String(t.className || '').slice(0, 120),
        disabled: t.disabled,
        readOnly: t.readOnly,
        maxLength: t.maxLength,
        placeholder: (t.placeholder || '').slice(0, 120),
        valueLen: (t.value || '').length,
        visible: !!(t.offsetWidth || t.offsetHeight),
        testId: t.getAttribute('data-testid'),
        aria: t.getAttribute('aria-label'),
      }))
    );
    fs.writeFileSync(path.join(OUT, 'textarea-meta.json'), JSON.stringify(taMeta, null, 2), 'utf8');

    async function setPrompt(val) {
      const ok = await page.evaluate((v) => {
        const ta = document.querySelector('textarea');
        if (!ta) return false;
        const desc = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
        if (desc && desc.set) desc.set.call(ta, v);
        else ta.value = v;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }, val);
      if (!ok) throw new Error('No textarea for setPrompt');
      await sleep(250);
    }

    const send = page
      .getByRole('button', { name: /^Gửi$/i })
      .or(page.locator('button[aria-label*=Gửi]'))
      .first();

    await setPrompt('');
    emptyDisabled = await send.isDisabled().catch(() => null);
    await setPrompt('   ');
    wsDisabled = await send.isDisabled().catch(() => null);
    await setPrompt('a');
    oneCharDisabled = await send.isDisabled().catch(() => null);
    await setPrompt('x'.repeat(5000));
    hugeLen = await page.evaluate(() => (document.querySelector('textarea') || {}).value?.length ?? -1);
    hugeDisabled = await send.isDisabled().catch(() => null);
    await setPrompt('probe ngắn QA');
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'validation-err.txt'), String(e), 'utf8');
  }

  // Library + yellow
  let library = [];
  let libraryClick = null;
  let yellowInfo = null;
  try {
    await ensureForm();
    library = await page.evaluate(() => {
      const heading = [...document.querySelectorAll('*')].find((e) =>
        /^Thư viện câu lệnh mẫu$/i.test((e.textContent || '').trim())
      );
      let root = heading && heading.parentElement;
      for (let i = 0; i < 8 && root; i++) {
        const btns = [...root.querySelectorAll('button')].filter((b) => b.querySelector('img'));
        if (btns.length >= 2) {
          return btns.map((b) => (b.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 80));
        }
        root = root.parentElement;
      }
      return [];
    });
    if (library.length) {
      libraryClick = await page.evaluate(() => {
        const heading = [...document.querySelectorAll('*')].find((e) =>
          /^Thư viện câu lệnh mẫu$/i.test((e.textContent || '').trim())
        );
        let root = heading && heading.parentElement;
        for (let i = 0; i < 8 && root; i++) {
          const btns = [...root.querySelectorAll('button')].filter((b) => b.querySelector('img'));
          if (btns.length >= 2) {
            const hit = btns.find((b) => /Sự kiện/i.test(b.innerText || '')) || btns[0];
            hit.click();
            return (hit.innerText || '').trim().slice(0, 80);
          }
          root = root.parentElement;
        }
        return null;
      });
      await sleep(900);
      yellowInfo = await page.evaluate(() => {
        const ta = document.querySelector('textarea');
        const marks = [...document.querySelectorAll('mark, span')].filter((e) => {
          const bg = getComputedStyle(e).backgroundColor;
          return /255,\s*255,\s*0|yellow|mark/i.test(bg + e.tagName + (e.className || ''));
        });
        return {
          promptLen: ta ? (ta.value || '').length : 0,
          promptSample: ta ? (ta.value || '').slice(0, 400) : '',
          markCount: marks.length,
          html: ta ? ta.outerHTML.slice(0, 500) : '',
        };
      });
      await page.screenshot({ path: path.join(OUT, '05-library.png'), fullPage: true }).catch(() => {});
    }
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'library-err.txt'), String(e), 'utf8');
  }

  // Composer tools
  let composerTools = { near: [], files: [] };
  try {
    await ensureForm();
    composerTools = await page.evaluate(() => {
      const ta = document.querySelector('textarea');
      const root = ta && (ta.closest('form') || ta.parentElement?.parentElement?.parentElement);
      const near = root
        ? [...root.querySelectorAll('button, input[type=file], [role=button]')].map((el) => ({
            tag: el.tagName,
            text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || '')
              .trim()
              .slice(0, 60),
            accept: el.getAttribute('accept'),
            aria: el.getAttribute('aria-label'),
            title: el.getAttribute('title'),
            testid: el.getAttribute('data-testid'),
          }))
        : [];
      const files = [...document.querySelectorAll('input[type=file]')].map((el) => ({
        accept: el.accept,
        multiple: el.multiple,
        testid: el.getAttribute('data-testid'),
      }));
      // Tooltip probe: aria-label / title trên nút gần composer
      return { near, files };
    });
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'composer-err.txt'), String(e), 'utf8');
  }

  // Hover tooltips (Làm đẹp / mic / attach)
  let tooltips = [];
  try {
    await ensureForm();
    const candidates = page.locator('button[aria-label], button[title]');
    const n = Math.min(await candidates.count(), 20);
    for (let i = 0; i < n; i++) {
      const b = candidates.nth(i);
      const aria = (await b.getAttribute('aria-label').catch(() => '')) || '';
      const title = (await b.getAttribute('title').catch(() => '')) || '';
      if (!/Làm đẹp|prompt|micro|Mic|Đính kèm|Tải|Gửi|file|ảnh/i.test(aria + title)) continue;
      await b.hover({ timeout: 2000 }).catch(() => {});
      await sleep(400);
      const tip = await page.evaluate(() => {
        const tips = [...document.querySelectorAll('[role=tooltip], .ant-tooltip-inner, [class*=tooltip]')]
          .map((e) => (e.innerText || '').trim())
          .filter(Boolean);
        return tips[0] || null;
      });
      tooltips.push({ aria, title, tip });
    }
  } catch (_) {}

  // History sidebar
  const history = await page.evaluate(() => {
    const t = document.body.innerText || '';
    const lines = t.split(/\n/).map((s) => s.trim()).filter(Boolean);
    const phiens = lines.filter((s) => /Phiên gần đây|Hôm nay|Yesterday|phút trước|\/2026/i.test(s)).slice(0, 40);
    return {
      hasPhien: /Phiên gần đây/i.test(t),
      sample: phiens,
      xemTatCa: /Xem tất cả/i.test(t),
      daTaoGanDay: /Đã tạo gần đây/i.test(t),
    };
  });

  // Hub: Đã tạo gần đây + Slide pending
  await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
  await sleep(1500);
  await dismiss(page);
  await page.screenshot({ path: path.join(OUT, '06-hub-again.png'), fullPage: true }).catch(() => {});
  const hubAgain = await page.evaluate(() => {
    const t = document.body.innerText || '';
    return {
      daTaoGanDay: /Đã tạo gần đây/i.test(t),
      xemTatCa: /Xem tất cả/i.test(t),
      cards: ['Tạo ảnh', 'Tạo video', 'Tạo nhạc', 'Tạo slide']
        .map((n) => ({ name: n, visible: new RegExp(n, 'i').test(t) })),
      sample: t.slice(0, 2000),
    };
  });

  const slide = {
    cardVisible: hubAgain.cards.find((c) => c.name === 'Tạo slide')?.visible || false,
  };
  await page.goto(`${BASE}/ai-studio/tao-slide`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await sleep(1500);
  slide.directUrl = page.url();
  slide.body = (await page.locator('body').innerText().catch(() => '')).slice(0, 600);
  slide.is404 = /404|Không tìm thấy trang/i.test(slide.body);
  slide.pendingHint = /sắp ra mắt|đang phát triển|coming soon|PENDING|chờ|chưa khả dụng/i.test(slide.body);
  await page.screenshot({ path: path.join(OUT, '07-slide.png'), fullPage: true }).catch(() => {});

  const apiPaths = [...new Set(apis.map((a) => a.url.split('?')[0]))].slice(0, 120);

  const report = {
    env: BASE,
    alias: 'user',
    email: user.email,
    loginOk: !!token,
    hubTextSample: hubText.slice(0, 1500),
    dump,
    ratioOptions: [...new Set(ratioOptions)],
    styleOptions,
    tabs,
    validation: { emptyDisabled, wsDisabled, oneCharDisabled, hugeLen, hugeDisabled, taMeta },
    library,
    libraryClick,
    yellowInfo,
    composerTools,
    tooltips,
    history,
    hubAgain,
    slide,
    apiPaths,
    apis: apis.slice(-60),
  };
  fs.writeFileSync(path.join(OUT, 'discover.json'), JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(path.join(OUT, 'apis.json'), JSON.stringify(apis, null, 2), 'utf8');
  console.log('OUT', OUT);
  console.log(
    JSON.stringify(
      {
        ratioOptions: report.ratioOptions,
        styleOpts: (styleOptions.opts || styleOptions.texts || []).slice(0, 40),
        stylePop: (styleOptions.pop || '').slice(0, 800),
        tabs,
        validation: report.validation,
        quotaLines: dump.quotaLines,
        libraryCount: library.length,
        librarySample: library.slice(0, 12),
        yellowSample: yellowInfo?.promptSample?.slice(0, 200),
        files: composerTools.files,
        nearButtons: composerTools.near,
        tooltips,
        testIds: dump.testIds.slice(0, 40),
        apiPaths: apiPaths.slice(0, 40),
        slide,
        history,
        hubAgain: { daTaoGanDay: hubAgain.daTaoGanDay, cards: hubAgain.cards },
      },
      null,
      2
    )
  );
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
