'use strict';
/**
 * Video 1 — Hướng dẫn tạo nhóm
 * - Tài khoản sạch Admin Video
 * - TTS Thùy Trang tốc độ bình thường (1.0)
 * - Chuột / gõ như người thật; thao tác thật bám lời thoại
 * - Cắt sạch loading đầu video (trim + re-encode)
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_VIDEO_EMAIL || process.env.LUMINA_EMAIL || 'admin.video.hd@lumina.local';
const PASSWORD = process.env.LUMINA_VIDEO_PASSWORD || process.env.LUMINA_PASSWORD || 'VideoHd@2026';
const GROUP_NAME = 'Nhóm hướng dẫn Lumina';
const EVERAI_AUTH = path.join(__dirname, '_video-tools', 'everai-auth.json');
const EVERAI_SPEAKER = 'vi_female_thuytrang_mb';
const EVERAI_SPEED = '1.0';
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, '..', 'results', `video1-final-${RUN_ID}`);
const AUDIO_DIR = path.join(OUT, 'audio');
const FRAMES = path.join(OUT, 'frames');
fs.mkdirSync(AUDIO_DIR, { recursive: true });
fs.mkdirSync(FRAMES, { recursive: true });
fs.mkdirSync(path.join(OUT, 'raw-video'), { recursive: true });

let lastX = 200;
let lastY = 240;

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}\n${r.stderr || r.stdout}`);
  return r;
}

function ffprobeDuration(file) {
  const r = sh('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    file,
  ]);
  return Math.max(0.1, parseFloat(String(r.stdout).trim()));
}

function splitText(text, maxLen = 480) {
  const parts = [];
  let rest = String(text).trim();
  while (rest.length) {
    if (rest.length <= maxLen) {
      parts.push(rest);
      break;
    }
    let cut = Math.max(rest.lastIndexOf('. ', maxLen), rest.lastIndexOf(', ', maxLen), rest.lastIndexOf(' ', maxLen));
    if (cut < 40) cut = maxLen;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return parts.filter(Boolean);
}

async function withEverAiPage(fn) {
  if (!fs.existsSync(EVERAI_AUTH)) {
    throw new Error('Thiếu everai-auth.json — chạy wait-everai-real-chrome.js và đăng nhập trước');
  }
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({ storageState: EVERAI_AUTH, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  try {
    await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForTimeout(800);
    return await fn(page);
  } finally {
    await context.close();
    await browser.close();
  }
}

async function everAiCreateAndDownload(page, text, outFile) {
  const create = await page.evaluate(
    async ({ text, speed, speaker }) => {
      const csrf =
        document.querySelector('input[name=csrfmiddlewaretoken]')?.value ||
        (document.cookie.match(/(?:^|; )csrftoken=([^;]+)/) || [])[1] ||
        '';
      const res = await fetch('/text-to-speech/create-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          ...(csrf ? { 'X-CSRFToken': decodeURIComponent(csrf) } : {}),
        },
        body: JSON.stringify({
          input_text: text,
          audio_type: 'mp3',
          speed,
          pitch: '1.0',
          volume: '100',
          bitrate: '128 kbps',
          speaker_id: speaker,
        }),
      });
      return { status: res.status, text: await res.text() };
    },
    { text, speed: EVERAI_SPEED, speaker: EVERAI_SPEAKER },
  );
  let j = null;
  try {
    j = JSON.parse(create.text);
  } catch {}
  if (!j || j.status !== 1 || !j.result?.request_id) {
    throw new Error('EverAI create-request fail: ' + String(create.text).slice(0, 300));
  }
  const requestId = j.result.request_id;
  let link = null;
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(1500);
    const poll = await page.evaluate(async (rid) => {
      const res = await fetch('/text-to-speech/get-request?request_id=' + encodeURIComponent(rid), {
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      return { text: await res.text() };
    }, requestId);
    let pj = null;
    try {
      pj = JSON.parse(poll.text || '');
    } catch {}
    const status = String(pj?.result?.status || '').toLowerCase();
    const progress = Number(pj?.result?.progress || 0);
    link = pj?.result?.url || pj?.result?.audio_link || null;
    if (!link && (status.includes('hoàn thành') || progress >= 100)) {
      link = 'https://www.everai.vn/text-to-speech/download?request_id=' + requestId;
    }
    if (link) break;
    if (/fail|error|lỗi/.test(status)) throw new Error('EverAI TTS failed: ' + String(poll.text).slice(0, 200));
  }
  if (!link) throw new Error('EverAI TTS timeout: ' + text.slice(0, 50));
  let buf = null;
  try {
    buf = Buffer.from(await (await page.request.get(link)).body());
    if (buf.length < 800) buf = null;
  } catch {}
  if (!buf) {
    buf = Buffer.from(
      await (
        await page.request.get('https://www.everai.vn/text-to-speech/download?request_id=' + encodeURIComponent(requestId))
      ).body(),
    );
  }
  if (!buf || buf.length < 800) throw new Error('EverAI audio too small');
  fs.writeFileSync(outFile, buf);
  return outFile;
}

async function ttsEverAiThuyTrang(text, outFile, page) {
  const parts = splitText(text, 480);
  const partFiles = [];
  for (let i = 0; i < parts.length; i++) {
    const pf = outFile.replace(/\.mp3$/i, `.p${i}.mp3`);
    await everAiCreateAndDownload(page, parts[i], pf);
    await page.waitForTimeout(700);
    partFiles.push(pf);
  }
  if (partFiles.length === 1) fs.copyFileSync(partFiles[0], outFile);
  else {
    const list = outFile.replace(/\.mp3$/i, '.txt');
    fs.writeFileSync(list, partFiles.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
    sh('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', outFile]);
  }
  return outFile;
}

// Kịch bản 12 bước — lời thoại tự nhiên, đủ chỗ để thao tác thật
const NARRATION = [
  {
    id: '01',
    text:
      'Xin chào. Trong video này, mình sẽ hướng dẫn bạn tạo một nhóm mới trên hệ thống Lumina. Nhóm dùng để làm việc chung: khi tạo bộ dữ liệu hoặc trợ lý AI, bạn có thể chọn chia sẻ theo nhóm.',
  },
  {
    id: '02',
    text: 'Trên thanh menu bên trái, kéo xuống phần Quản trị. Tại đây, bạn nhấn vào mục Nhóm.',
  },
  {
    id: '03',
    text:
      'Sau khi mở mục Nhóm, bên trái là danh sách nhóm, bên phải là thông tin chi tiết. Nếu cần tìm nhanh, dùng ô Tìm kiếm nhóm ở phía trên.',
  },
  {
    id: '04',
    text:
      'Phía trên danh sách có bộ lọc nhanh: Tất cả, Nhóm cá nhân, và Nhóm tham gia. Nhóm cá nhân là nhóm bạn tạo. Nhóm tham gia là nhóm người khác mời bạn vào.',
  },
  {
    id: '05',
    text: 'Ngoài ra còn Lọc theo chủ sở hữu — giúp bạn xem nhóm theo người tạo, rất tiện khi danh sách dài.',
  },
  {
    id: '06',
    text: 'Bây giờ mình tạo nhóm mới. Nhìn góc trên bên phải, nhấn nút màu đỏ Tạo nhóm.',
  },
  {
    id: '07',
    text: 'Trong cửa sổ, điền Tên nhóm — đây là thông tin bắt buộc. Ví dụ mình nhập: Nhóm hướng dẫn Lumina.',
  },
  {
    id: '08',
    text: 'Khi đã nhập xong, nhấn nút Tạo màu đỏ để hoàn tất. Nếu đổi ý, bạn có thể nhấn Hủy.',
  },
  {
    id: '09',
    text: 'Phía trên hiện thông báo Đã tạo nhóm — đó là dấu hiệu tạo thành công.',
  },
  {
    id: '10',
    text:
      'Nhóm mới nằm bên trái; bên phải là chi tiết. Muốn thêm người, nhấn Mời thành viên. Phần gửi lời mời chi tiết mình chỉ điểm qua.',
  },
  {
    id: '11',
    text:
      'Nếu mời nhiều người cùng lúc: nhấn Tải mẫu để lấy file Excel, điền danh sách, rồi dùng Nhập Excel để đưa vào hệ thống.',
  },
  {
    id: '12',
    text: 'Vậy là bạn đã tạo nhóm, biết cách lọc danh sách và chỗ mời thành viên trên Lumina. Cảm ơn bạn đã xem.',
  },
];

async function synthesizeAll() {
  console.log(`TTS engine=EverAI · speaker=${EVERAI_SPEAKER} · speed=${EVERAI_SPEED}`);
  return withEverAiPage(async (page) => {
    const meta = [];
    for (const step of NARRATION) {
      const dest = path.join(AUDIO_DIR, `${step.id}.mp3`);
      await ttsEverAiThuyTrang(step.text, dest, page);
      const dur = ffprobeDuration(dest);
      meta.push({ ...step, file: dest, duration: dur });
      console.log(`  audio ${step.id}: ${dur.toFixed(2)}s`);
    }
    fs.writeFileSync(path.join(OUT, 'narration-meta.json'), JSON.stringify(meta, null, 2), 'utf8');
    return meta;
  });
}

function buildConcatAudio(meta) {
  const list = path.join(AUDIO_DIR, 'concat.txt');
  fs.writeFileSync(list, meta.map((m) => `file '${m.file.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const out = path.join(OUT, 'narration-raw.mp3');
  sh('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]);
  return out;
}

async function installCursor(page) {
  const svg =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">` +
        `<path d="M4 3 L4 22 L9.5 16.8 L13.2 25.2 L16.2 24 L12.4 15.5 L19 15.5 Z" fill="#ffffff" stroke="#111111" stroke-width="1.4" stroke-linejoin="round"/>` +
        `</svg>`,
    );
  await page.addStyleTag({
    content: `
      *, *::before, *::after { cursor: none !important; }
      #__lumina_guide_cursor {
        position: fixed; left: 0; top: 0; width: 28px; height: 28px;
        margin-left: -2px; margin-top: -2px;
        background: url("${svg}") no-repeat left top / 28px 28px;
        pointer-events: none; z-index: 2147483647; will-change: transform;
      }
    `,
  });
  await page.evaluate(() => {
    if (document.getElementById('__lumina_guide_cursor')) return;
    const c = document.createElement('div');
    c.id = '__lumina_guide_cursor';
    document.documentElement.appendChild(c);
    window.addEventListener(
      'mousemove',
      (e) => {
        c.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      },
      true,
    );
    c.style.transform = 'translate3d(200px, 240px, 0)';
  });
}

async function hideRestrictedLabels(page) {
  await page.evaluate(() => {
    const REPLACEMENTS = [
      [/QC Technology/gi, 'Nhóm cộng tác demo'],
      [/QCTechnology/gi, 'NhomCongTacDemo'],
    ];
    const mask = () => {
      const walk = (node) => {
        if (!node) return;
        if (node.nodeType === 3) {
          let v = node.nodeValue || '';
          let next = v;
          for (const [re, to] of REPLACEMENTS) next = next.replace(re, to);
          if (next !== v) node.nodeValue = next;
          return;
        }
        if (node.nodeType !== 1 || node.id === '__lumina_guide_cursor') return;
        if (/SCRIPT|STYLE|NOSCRIPT/.test(node.tagName)) return;
        for (const child of Array.from(node.childNodes)) walk(child);
      };
      walk(document.body);
    };
    mask();
    if (!window.__luminaHideObs) {
      window.__luminaHideObs = new MutationObserver(() => mask());
      window.__luminaHideObs.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  });
}

async function closeBanner(page) {
  const close = page.getByRole('button', { name: /^Đóng$/i }).first();
  if (await close.isVisible().catch(() => false)) {
    await close.click().catch(() => null);
    await page.waitForTimeout(300);
  }
}

async function waitAppReady(page) {
  await page.waitForLoadState('domcontentloaded');
  await page.getByRole('link', { name: /Trợ lý AI|Bộ dữ liệu|Nhóm/i }).first().waitFor({
    state: 'visible',
    timeout: 45000,
  });
  for (let i = 0; i < 30; i++) {
    const busy = await page.evaluate(() => {
      const t = (document.body?.innerText || '').slice(0, 2500);
      const spin = document.querySelector('[class*="spinner"], [class*="loading"], [aria-busy="true"]');
      const spinVisible = !!spin && spin.offsetParent !== null && getComputedStyle(spin).visibility !== 'hidden';
      return /Đang tải|Loading…|Loading\.\.\.|Vui lòng chờ/i.test(t) || spinVisible;
    });
    if (!busy) break;
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(900);
}

async function prepareGuidePage(page) {
  await closeBanner(page);
  await waitAppReady(page);
  await hideRestrictedLabels(page);
  await installCursor(page);
}

/** Di chuyển chuột như người thật: số bước theo khoảng cách + dừng nhìn. */
async function humanMoveXY(page, x, y, dwellMs = 450) {
  const dist = Math.hypot(x - lastX, y - lastY);
  const steps = Math.max(28, Math.min(70, Math.round(dist / 5)));
  await page.mouse.move(x, y, { steps });
  lastX = x;
  lastY = y;
  if (dwellMs > 0) await page.waitForTimeout(dwellMs);
}

async function humanMoveTo(page, locator, opts = {}) {
  await locator.scrollIntoViewIfNeeded().catch(() => null);
  const box = await locator.boundingBox();
  if (!box) throw new Error('No bounding box');
  const x = box.x + box.width * (opts.fx ?? 0.5);
  const y = box.y + box.height * (opts.fy ?? 0.5);
  await humanMoveXY(page, x, y, opts.dwell ?? 480);
  return { x, y };
}

async function humanClick(page, locator, opts = {}) {
  await humanMoveTo(page, locator, opts);
  await page.waitForTimeout(180 + Math.floor(Math.random() * 120));
  await locator.click({ force: opts.force });
  await page.waitForTimeout(opts.after ?? 500);
}

/** Gõ từng ký tự với nhịp không đều — giống người thật. */
async function humanType(page, text) {
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const delay = ch === ' ' ? 160 + Math.floor(Math.random() * 80) : 95 + Math.floor(Math.random() * 90);
    await page.keyboard.type(ch, { delay: 0 });
    await page.waitForTimeout(delay);
    if (i > 0 && i % 7 === 0) await page.waitForTimeout(180 + Math.floor(Math.random() * 120));
  }
}

async function waitSeg(page, audioSec, startedAt, extraHold = 0.55) {
  const remain = Math.max(300, (audioSec + extraHold) * 1000 - (Date.now() - startedAt));
  await page.waitForTimeout(remain);
}

async function runBeats(page, audioSec, startedAt, beats, extraHold = 0.55) {
  for (const b of [...beats].sort((a, c) => a.at - c.at)) {
    const target = startedAt + Math.max(0, Math.min(0.97, b.at)) * audioSec * 1000;
    const wait = target - Date.now();
    if (wait > 20) await page.waitForTimeout(wait);
    await b.run();
  }
  await waitSeg(page, audioSec, startedAt, extraHold);
}

async function api(page, method, urlPath, data) {
  const opts = { headers: { 'Content-Type': 'application/json' } };
  if (data !== undefined) opts.data = data;
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), json };
}

async function cleanupGroup(page) {
  const teams = await api(page, 'GET', '/api/v1/teams?page=1&page_size=100');
  const arr = Array.isArray(teams.json?.data)
    ? teams.json.data
    : teams.json?.data?.teams || teams.json?.data?.items || [];
  let n = 0;
  for (const t of arr) {
    if ((t.name || '') === GROUP_NAME) {
      await api(page, 'DELETE', `/api/v1/teams/${t.id}`);
      n++;
    }
  }
  return n;
}

async function loginAndSaveState(browser) {
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByTestId('auth-email').fill(EMAIL);
  await page.getByTestId('auth-password').fill(PASSWORD);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 30000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(1800);
  // Warm UI trên /nhom — trang bắt đầu video
  await page.goto(`${BASE}/nhom`, { waitUntil: 'networkidle', timeout: 90000 }).catch(async () => {
    await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  });
  await closeBanner(page);
  await waitAppReady(page);
  const statePath = path.join(OUT, 'auth-state.json');
  await ctx.storageState({ path: statePath });
  await ctx.close();
  return statePath;
}

async function record(meta) {
  const browser = await chromium.launch({
    headless: true,
    ignoreHTTPSErrors: true,
    args: ['--autoplay-policy=no-user-gesture-required'],
  });

  const statePath = await loginAndSaveState(browser);

  // Warm thêm lần nữa (cache / session nóng)
  {
    const warmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      storageState: statePath,
      ignoreHTTPSErrors: true,
    });
    const warm = await warmCtx.newPage();
    await warm.goto(`${BASE}/nhom`, { waitUntil: 'networkidle', timeout: 90000 }).catch(async () => {
      await warm.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    });
    await closeBanner(warm);
    await waitAppReady(warm);
    await warmCtx.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    storageState: statePath,
    recordVideo: { dir: path.join(OUT, 'raw-video'), size: { width: 1440, height: 900 } },
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();
  const segments = [];
  let videoOriginMs = Date.now();
  let trimStartSec = 0;

  const mark = async (id) => {
    const t = Date.now();
    segments.push({ id, startMs: t });
    return t;
  };
  const endMark = (id, startMs) => {
    const seg = segments.find((s) => s.id === id && s.startMs === startMs);
    if (seg) seg.endMs = Date.now();
  };

  try {
    videoOriginMs = Date.now();
    // Bắt đầu từ /nhom đã warm — vẫn chờ sẵn sàng rồi mới mark 01
    await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await prepareGuidePage(page);
    // Giữ khung hình UI ổn định trước khi nói (đoạn này sẽ bị trim)
    await humanMoveXY(page, 420, 360, 700);
    await page.waitForTimeout(1600);

    // ---- 01 intro (đã ở trang Nhóm) ----
    let t0 = await mark('01');
    await runBeats(page, meta[0].duration, t0, [
      { at: 0.08, run: async () => humanMoveXY(page, 150, 300, 500) },
      { at: 0.4, run: async () => humanMoveXY(page, 150, 520, 450) },
      {
        at: 0.7,
        run: async () => {
          const nhom = page.getByRole('link', { name: /^Nhóm$/i }).first();
          await humanMoveTo(page, nhom, { dwell: 550 });
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '01.png') });
    endMark('01', t0);

    // ---- 02 nhấn Nhóm (đã ở /nhom — click lại để người xem thấy thao tác) ----
    t0 = await mark('02');
    const nhom = page.getByRole('link', { name: /^Nhóm$/i }).first();
    await runBeats(page, meta[1].duration, t0, [
      {
        at: 0.15,
        run: async () => {
          await nhom.scrollIntoViewIfNeeded().catch(() => null);
          await humanMoveXY(page, 140, 580, 400);
        },
      },
      { at: 0.4, run: async () => humanMoveTo(page, nhom, { dwell: 500 }) },
      {
        at: 0.62,
        run: async () => {
          await humanClick(page, nhom, { after: 800 });
          await prepareGuidePage(page);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '02.png') });
    endMark('02', t0);

    // ---- 03 danh sách + tìm kiếm ----
    t0 = await mark('03');
    await runBeats(page, meta[2].duration, t0, [
      { at: 0.1, run: async () => humanMoveXY(page, 360, 450, 500) },
      { at: 0.4, run: async () => humanMoveXY(page, 980, 450, 500) },
      {
        at: 0.7,
        run: async () => {
          const search = page.getByPlaceholder(/Tìm kiếm nhóm/i).first();
          if (await search.isVisible().catch(() => false)) {
            await humanClick(page, search, { after: 400 });
            await page.keyboard.type('QA', { delay: 120 });
            await page.waitForTimeout(500);
            await page.keyboard.press('Control+A');
            await page.keyboard.press('Backspace');
          }
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '03.png') });
    endMark('03', t0);

    // ---- 04 lọc Tất cả / cá nhân / tham gia (CLICK thật) ----
    t0 = await mark('04');
    await runBeats(page, meta[3].duration, t0, [
      {
        at: 0.12,
        run: async () => {
          const all = page.getByRole('button', { name: /^Tất cả$/i }).or(page.getByText(/^Tất cả$/i)).first();
          if (await all.isVisible().catch(() => false)) await humanClick(page, all, { after: 600 });
        },
      },
      {
        at: 0.4,
        run: async () => {
          const personal = page.getByRole('button', { name: /Nhóm cá nhân/i }).or(page.getByText(/^Nhóm cá nhân$/i)).first();
          if (await personal.isVisible().catch(() => false)) await humanClick(page, personal, { after: 700 });
        },
      },
      {
        at: 0.7,
        run: async () => {
          const join = page.getByRole('button', { name: /Nhóm tham gia/i }).or(page.getByText(/^Nhóm tham gia$/i)).first();
          if (await join.isVisible().catch(() => false)) await humanClick(page, join, { after: 700 });
          const all = page.getByRole('button', { name: /^Tất cả$/i }).or(page.getByText(/^Tất cả$/i)).first();
          if (await all.isVisible().catch(() => false)) await humanClick(page, all, { after: 500 });
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '04.png') });
    endMark('04', t0);

    // ---- 05 lọc chủ sở hữu ----
    t0 = await mark('05');
    await runBeats(page, meta[4].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const owner = page.getByRole('button', { name: /Lọc theo chủ sở hữu/i }).or(page.getByText(/Lọc theo chủ sở hữu/i)).first();
          if (await owner.isVisible().catch(() => false)) {
            await humanClick(page, owner, { after: 700 });
            await page.keyboard.press('Escape').catch(() => null);
            await page.waitForTimeout(400);
          }
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '05.png') });
    endMark('05', t0);

    // ---- 06 mở Tạo nhóm ----
    t0 = await mark('06');
    const createBtn = page.getByRole('button', { name: /Tạo nhóm/i }).first();
    await runBeats(page, meta[5].duration, t0, [
      { at: 0.2, run: async () => humanMoveTo(page, createBtn, { dwell: 600 }) },
      {
        at: 0.55,
        run: async () => {
          await humanClick(page, createBtn, { after: 900 });
          await page.getByRole('dialog').waitFor({ state: 'visible', timeout: 10000 });
          await installCursor(page);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '06.png') });
    endMark('06', t0);

    // ---- 07 nhập tên tự nhiên ----
    t0 = await mark('07');
    const nameInput = page.locator('#new-team-name');
    await runBeats(page, meta[6].duration, t0, [
      { at: 0.12, run: async () => humanClick(page, nameInput, { after: 350 }) },
      {
        at: 0.35,
        run: async () => {
          await humanType(page, GROUP_NAME);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '07.png') });
    endMark('07', t0);

    // ---- 08 Hủy (chỉ) rồi Tạo ----
    t0 = await mark('08');
    const dialog = page.getByRole('dialog');
    const saveBtn = dialog.getByRole('button', { name: /^Tạo$/ });
    const cancelBtn = dialog.getByRole('button', { name: /^Hủy$/ });
    await runBeats(page, meta[7].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          if (await cancelBtn.isVisible().catch(() => false)) await humanMoveTo(page, cancelBtn, { dwell: 500 });
        },
      },
      { at: 0.45, run: async () => humanMoveTo(page, saveBtn, { dwell: 550 }) },
      {
        at: 0.65,
        run: async () => {
          await humanClick(page, saveBtn, { after: 900 });
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '08.png') });
    endMark('08', t0);

    // ---- 09 toast ----
    t0 = await mark('09');
    await runBeats(page, meta[8].duration, t0, [
      {
        at: 0.15,
        run: async () => {
          const toast = page.getByText(/Đã tạo nhóm/i).first();
          await toast.waitFor({ state: 'visible', timeout: 12000 }).catch(() => null);
          if (await toast.isVisible().catch(() => false)) await humanMoveTo(page, toast, { dwell: 700 });
          else await humanMoveXY(page, 720, 70, 600);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '09.png') });
    endMark('09', t0);

    // ---- 10 mời thành viên (mở rồi đóng) ----
    t0 = await mark('10');
    await runBeats(page, meta[9].duration, t0, [
      {
        at: 0.1,
        run: async () => {
          const card = page.getByText(GROUP_NAME, { exact: false }).first();
          if (await card.count()) await humanClick(page, card, { after: 600 });
        },
      },
      { at: 0.35, run: async () => humanMoveXY(page, 980, 420, 500) },
      {
        at: 0.55,
        run: async () => {
          const invite = page.getByRole('button', { name: /Mời thành viên/i }).first();
          if (await invite.isVisible().catch(() => false)) {
            await humanClick(page, invite, { after: 900 });
            await page.waitForTimeout(700);
            await page.keyboard.press('Escape').catch(() => null);
            const close = page.getByRole('dialog').getByRole('button', { name: /Đóng|Hủy/i }).first();
            if (await close.isVisible().catch(() => false)) await humanClick(page, close, { after: 500 });
            else await page.keyboard.press('Escape').catch(() => null);
          }
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '10.png') });
    endMark('10', t0);

    // ---- 11 Tải mẫu + Nhập Excel ----
    t0 = await mark('11');
    await runBeats(page, meta[10].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const dl = page.getByRole('button', { name: /Tải mẫu/i }).first();
          if (await dl.isVisible().catch(() => false)) await humanMoveTo(page, dl, { dwell: 650 });
        },
      },
      {
        at: 0.55,
        run: async () => {
          const imp = page.getByRole('button', { name: /Nhập Excel/i }).first();
          if (await imp.isVisible().catch(() => false)) await humanMoveTo(page, imp, { dwell: 700 });
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '11.png') });
    endMark('11', t0);

    // ---- 12 kết thúc ----
    t0 = await mark('12');
    await runBeats(page, meta[11].duration, t0, [
      { at: 0.2, run: async () => humanMoveXY(page, 520, 400, 500) },
      { at: 0.55, run: async () => humanMoveXY(page, 920, 400, 500) },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '12.png') });
    endMark('12', t0);

    trimStartSec = Math.max(0, (segments[0].startMs - videoOriginMs) / 1000);
    const base = segments[0].startMs;
    for (const s of segments) {
      s.startSec = (s.startMs - base) / 1000;
      s.endSec = ((s.endMs || Date.now()) - base) / 1000;
      s.durationSec = s.endSec - s.startSec;
    }
    fs.writeFileSync(
      path.join(OUT, 'segments.json'),
      JSON.stringify({ trimStartSec, videoOriginMs, email: EMAIL, segments }, null, 2),
      'utf8',
    );
  } finally {
    const video = page.video();
    await context.close();
    await browser.close();
    if (video) {
      const raw = await video.path();
      const dest = path.join(OUT, 'capture-silent.webm');
      fs.copyFileSync(raw, dest);
      return { silentVideo: dest, segments, trimStartSec };
    }
    throw new Error('No video captured');
  }
}

function muxSynced(meta, segments, silentVideo, trimStartSec = 0) {
  const padded = [];
  for (let i = 0; i < meta.length; i++) {
    const seg = segments[i];
    const need = Math.max(seg.durationSec, meta[i].duration + 0.25);
    const out = path.join(AUDIO_DIR, `${meta[i].id}-pad.mp3`);
    sh('ffmpeg', [
      '-y',
      '-i',
      meta[i].file,
      '-af',
      `apad=pad_dur=${need},atrim=0:${need.toFixed(3)},asetpts=PTS-STARTPTS`,
      '-ar',
      '44100',
      '-ac',
      '1',
      out,
    ]);
    padded.push(out);
    console.log(`  pad ${meta[i].id}: ${need.toFixed(2)}s (narr ${meta[i].duration.toFixed(2)})`);
  }
  const list = path.join(AUDIO_DIR, 'padded-concat.txt');
  fs.writeFileSync(list, padded.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const audioAll = path.join(OUT, 'narration-synced.mp3');
  sh('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', audioAll]);

  const ss = Math.max(0, Number(trimStartSec) || 0);
  console.log(`TRIM_START_SEC ${ss.toFixed(2)}`);
  const trimmed = path.join(OUT, 'capture-trimmed.mp4');
  // Re-encode khi cắt — tránh lệch keyframe của -c copy
  sh('ffmpeg', [
    '-y',
    '-ss',
    ss.toFixed(3),
    '-i',
    silentVideo,
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-an',
    trimmed,
  ]);

  const finalMp4 = path.join(OUT, 'VIDEO1-Huong-dan-tao-nhom.mp4');
  const finalWin = path.join(OUT, 'VIDEO1-Huong-dan-tao-nhom-win.mp4');
  sh('ffmpeg', [
    '-y',
    '-i',
    trimmed,
    '-i',
    audioAll,
    '-c:v',
    'libx264',
    '-profile:v',
    'main',
    '-level',
    '4.0',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '160k',
    '-ac',
    '2',
    '-ar',
    '44100',
    '-shortest',
    '-movflags',
    '+faststart',
    finalMp4,
  ]);
  fs.copyFileSync(finalMp4, finalWin);
  return { finalMp4, finalWin, audioAll };
}

(async () => {
  console.log(`[E-02] Produce Video1 · ${BASE} · account=${EMAIL} · ${new Date().toISOString()}`);
  console.log('OUT', OUT);

  const meta = await synthesizeAll();
  buildConcatAudio(meta);
  const { silentVideo, segments, trimStartSec } = await record(meta);
  const { finalMp4, finalWin } = muxSynced(meta, segments, silentVideo, trimStartSec);

  try {
    const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
    const page = await browser.newPage();
    await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.getByTestId('auth-email').fill(EMAIL);
    await page.getByTestId('auth-password').fill(PASSWORD);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
      page.getByTestId('auth-submit').click(),
    ]);
    await page.waitForTimeout(1200);
    console.log('CLEANUP', await cleanupGroup(page));
    await browser.close();
  } catch (e) {
    console.log('CLEANUP_ERR', e.message || e);
  }

  const vdur = ffprobeDuration(finalMp4);
  fs.writeFileSync(
    path.join(OUT, 'README.md'),
    [
      `# Video 1 — Hướng dẫn tạo nhóm (bản gửi duyệt)`,
      ``,
      `- URL: ${BASE}`,
      `- Tài khoản quay: ${EMAIL} (Admin Video)`,
      `- Thời điểm: ${new Date().toISOString()}`,
      `- Giọng: EverAI Thùy Trang · tốc độ ${EVERAI_SPEED}`,
      `- Chuột: mũi tên trắng, di chuyển theo khoảng cách; gõ tên tự nhiên`,
      `- Đã cắt loading đầu · thao tác thật (lọc / mời / Excel)`,
      `- Thời lượng: ${vdur.toFixed(1)}s`,
      ``,
      `## File bàn giao`,
      `- \`${path.basename(finalWin)}\` ← dùng file này để duyệt`,
      ``,
      `**Chờ phản hồi duyệt Video 1 trước khi quay Video 2.**`,
    ].join('\n'),
    'utf8',
  );

  console.log('FINAL_MP4', finalMp4);
  console.log('FINAL_WIN', finalWin);
  console.log('DURATION_SEC', vdur.toFixed(1));
})().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
