'use strict';
/**
 * Video 2 — Hướng dẫn tạo bộ dữ liệu
 * TK Admin Video · TTS Thùy Trang 1.0 · chuột/gõ tự nhiên · cắt loading
 * Seed trước: node seed-video2-bo-du-lieu.js
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_VIDEO_EMAIL || 'admin.video.hd@lumina.local';
const PASSWORD = process.env.LUMINA_VIDEO_PASSWORD || 'VideoHd@2026';
const DS_NAME = 'Tài liệu hướng dẫn nội bộ';
const SEARCH_KW = 'pháp chế';
const EVERAI_AUTH = path.join(__dirname, '_video-tools', 'everai-auth.json');
const EVERAI_SPEAKER = 'vi_female_thuytrang_mb';
const EVERAI_SPEED = '1.0';
const DEMO_FILE =
  process.env.LUMINA_VIDEO2_DEMO || path.join(__dirname, 'fixtures', 'video2-demo-tai-lieu.txt');
const DEMO_FILE_2 =
  process.env.LUMINA_VIDEO2_DEMO2 || path.join(__dirname, 'fixtures', 'video2-demo-phu-luc.txt');
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT =
  process.env.LUMINA_VIDEO2_OUT ||
  path.join(__dirname, '..', 'results', `video2-final-${RUN_ID}`);
const AUDIO_DIR = path.join(OUT, 'audio');
const FRAMES = path.join(OUT, 'frames');
/** Chỉ resume khi set env — narration đổi thì không lấy audio cũ */
const AUDIO_RESUME = process.env.LUMINA_VIDEO2_AUDIO_RESUME || '';
fs.mkdirSync(AUDIO_DIR, { recursive: true });
fs.mkdirSync(FRAMES, { recursive: true });
fs.mkdirSync(path.join(OUT, 'raw-video'), { recursive: true });

let lastX = 200;
let lastY = 240;

function sh(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}\n${r.stderr || r.stdout}`);
  return r;
}
function ffprobeDuration(file) {
  const r = sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file]);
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
  if (!fs.existsSync(EVERAI_AUTH)) throw new Error('Thiếu everai-auth.json');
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
      return { text: await res.text() };
    },
    { text, speed: EVERAI_SPEED, speaker: EVERAI_SPEAKER },
  );
  let j = null;
  try {
    j = JSON.parse(create.text);
  } catch {}
  if (!j || j.status !== 1 || !j.result?.request_id) throw new Error('EverAI create fail: ' + String(create.text).slice(0, 250));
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
  }
  if (!link) throw new Error('EverAI timeout');
  let buf = Buffer.from(await (await page.request.get(link)).body());
  if (buf.length < 800) {
    buf = Buffer.from(
      await (await page.request.get('https://www.everai.vn/text-to-speech/download?request_id=' + requestId)).body(),
    );
  }
  fs.writeFileSync(outFile, buf);
}

async function tts(text, outFile, page) {
  const parts = splitText(text, 480);
  const files = [];
  for (let i = 0; i < parts.length; i++) {
    const pf = outFile.replace(/\.mp3$/i, `.p${i}.mp3`);
    await everAiCreateAndDownload(page, parts[i], pf);
    await page.waitForTimeout(1800);
    files.push(pf);
  }
  if (files.length === 1) fs.copyFileSync(files[0], outFile);
  else {
    const list = outFile.replace(/\.mp3$/i, '.txt');
    fs.writeFileSync(list, files.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
    sh('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', outFile]);
  }
}

const NARRATION = [
  {
    id: '01',
    text:
      'Xin chào. Video này hướng dẫn bạn tạo bộ dữ liệu trên hệ thống Lumina. Bộ dữ liệu giống như một hộp đựng tài liệu: bạn bỏ file vào đây để sau đó nhờ trợ lý AI đọc và trả lời câu hỏi.',
  },
  {
    id: '02',
    text:
      'Đây là trang chủ. Trên thanh menu bên trái có các chức năng chính. Mình nhấn vào mục Bộ dữ liệu để mở danh sách.',
  },
  {
    id: '03',
    text:
      'Trang Bộ dữ liệu hiện các bộ đã có. Phía trên có lọc nhanh Tất cả, Cá nhân và Nhóm — giúp xem riêng bộ của mình hoặc bộ dùng chung trong nhóm.',
  },
  {
    id: '04',
    text:
      'Bên cạnh còn Lọc theo chủ sở hữu — khi danh sách dài, bạn lọc theo người tạo bộ dữ liệu cho dễ tìm.',
  },
  {
    id: '05',
    text:
      'Ô tìm kiếm phía trên cũng rất tiện. Ví dụ mình gõ pháp chế — danh sách thu hẹp đúng bộ có chữ đó. Xóa từ khóa là hiện lại toàn bộ.',
  },
  {
    id: '06',
    text: 'Để tạo bộ mới, nhìn góc trên bên phải và nhấn nút màu đỏ Tạo bộ dữ liệu.',
  },
  {
    id: '07',
    text: 'Cửa sổ Tạo bộ dữ liệu mới hiện ra. Phía trên là Ảnh đại diện — có thể chọn biểu tượng hoặc giữ mặc định.',
  },
  {
    id: '08',
    text: 'Tiếp theo là ô Tên bộ dữ liệu, thông tin bắt buộc. Ví dụ mình nhập: Tài liệu hướng dẫn nội bộ.',
  },
  {
    id: '09',
    text:
      'Phần Phạm vi quyết định ai được dùng bộ này. Cá nhân thì chỉ mình bạn. Nếu chọn Nhóm, hệ thống hiện mục Chọn nhóm — thành viên nhóm đó sẽ dùng chung bộ dữ liệu. Mình chọn Nhóm để bạn thấy, rồi quay lại Cá nhân cho bản demo này.',
  },
  {
    id: '10',
    text:
      'Ô Mô tả không bắt buộc. Phần Loại thực thể gồm Tổ chức, Người, Địa điểm, Sự kiện, Danh mục — lần đầu có thể giữ mặc định.',
  },
  {
    id: '11',
    text:
      'Cuối cửa sổ có tùy chọn Tự động tạo Trợ lý AI mặc định. Hệ thống thường đã tích sẵn: giữ nguyên thì sau khi tạo bộ sẽ có luôn trợ lý gắn kèm. Video sau mình sẽ tạo trợ lý riêng, nên ở đây mình bỏ chọn ô này.',
  },
  {
    id: '12',
    text: 'Khi đã điền xong, nhấn nút Tạo màu đỏ để hoàn tất.',
  },
  {
    id: '13',
    text:
      'Nếu thành công, phía trên hiện Đã tạo thành công. Hệ thống mở trang chi tiết; tên bộ có chữ Dữ liệu trong ngoặc vuông phía trước.',
  },
  {
    id: '14',
    text:
      'Phần quan trọng là khung tải tài liệu ở giữa. Bạn kéo file thả vào hoặc nhấn để chọn. Có thể tải lên cùng lúc nhiều file. Hệ thống hỗ trợ PDF, Word, Excel, văn bản và ảnh.',
  },
  {
    id: '15',
    text:
      'Bây giờ mình tải lên hai tài liệu mẫu cùng lúc, nội dung rõ ràng để sau này hỏi trợ lý AI đúng theo nội dung đó.',
  },
  {
    id: '16',
    text:
      'Sau khi tải lên, từng tài liệu hiện trong danh sách với trạng thái Đang phân tích. Hãy chờ đến khi chuyển sang Sẵn sàng thì hỏi đáp mới tốt.',
  },
  {
    id: '17',
    text:
      'Bạn có thể mở bộ lọc trạng thái ở phía trên để xem riêng file đang xử lý, đã sẵn sàng, hoặc bị lỗi.',
  },
  {
    id: '18',
    text:
      'Vậy là bạn đã tạo bộ dữ liệu và tải tài liệu lên Lumina. Ở video tiếp theo, mình sẽ dùng bộ này để tạo trợ lý AI và hỏi đáp. Cảm ơn bạn đã xem.',
  },
];

function copyResumeAudio() {
  if (!AUDIO_RESUME || !fs.existsSync(AUDIO_RESUME)) return;
  for (const f of fs.readdirSync(AUDIO_RESUME)) {
    if (!/\.mp3$/i.test(f)) continue;
    const dest = path.join(AUDIO_DIR, f);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 800) continue;
    const src = path.join(AUDIO_RESUME, f);
    if (fs.statSync(src).size > 800) fs.copyFileSync(src, dest);
  }
}

async function synthesizeAll() {
  console.log(`TTS EverAI · ${EVERAI_SPEAKER} · speed=${EVERAI_SPEED}`);
  copyResumeAudio();
  const need = NARRATION.filter((step) => {
    const dest = path.join(AUDIO_DIR, `${step.id}.mp3`);
    return !(fs.existsSync(dest) && fs.statSync(dest).size > 800);
  });
  if (!need.length) {
    console.log('TTS resume: đủ audio sẵn, bỏ qua EverAI');
    const meta = NARRATION.map((step) => {
      const file = path.join(AUDIO_DIR, `${step.id}.mp3`);
      return { ...step, file, duration: ffprobeDuration(file) };
    });
    fs.writeFileSync(path.join(OUT, 'narration-meta.json'), JSON.stringify(meta, null, 2));
    for (const m of meta) console.log(`  audio ${m.id}: ${m.duration.toFixed(2)}s`);
    return meta;
  }
  return withEverAiPage(async (page) => {
    const meta = [];
    for (const step of NARRATION) {
      const dest = path.join(AUDIO_DIR, `${step.id}.mp3`);
      if (!(fs.existsSync(dest) && fs.statSync(dest).size > 800)) {
        await tts(step.text, dest, page);
      } else {
        console.log(`  skip ${step.id} (đã có)`);
      }
      const dur = ffprobeDuration(dest);
      meta.push({ ...step, file: dest, duration: dur });
      console.log(`  audio ${step.id}: ${dur.toFixed(2)}s`);
    }
    fs.writeFileSync(path.join(OUT, 'narration-meta.json'), JSON.stringify(meta, null, 2));
    return meta;
  });
}

async function installCursor(page) {
  const svg =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28"><path d="M4 3 L4 22 L9.5 16.8 L13.2 25.2 L16.2 24 L12.4 15.5 L19 15.5 Z" fill="#ffffff" stroke="#111111" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
    );
  await page.addStyleTag({
    content: `*,*::before,*::after{cursor:none!important}#__lumina_guide_cursor{position:fixed;left:0;top:0;width:28px;height:28px;margin-left:-2px;margin-top:-2px;background:url("${svg}") no-repeat left top/28px 28px;pointer-events:none;z-index:2147483647;will-change:transform}`,
  });
  await page.evaluate(() => {
    if (document.getElementById('__lumina_guide_cursor')) return;
    const c = document.createElement('div');
    c.id = '__lumina_guide_cursor';
    document.documentElement.appendChild(c);
    window.addEventListener('mousemove', (e) => {
      c.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    }, true);
    c.style.transform = 'translate3d(200px, 240px, 0)';
  });
}

async function closeBanner(page) {
  const close = page.getByRole('button', { name: /^Đóng$/i }).first();
  if (await close.isVisible().catch(() => false)) await close.click().catch(() => null);
}

async function waitAppReady(page) {
  await page.getByRole('link', { name: /Trợ lý AI|Bộ dữ liệu|Nhóm/i }).first().waitFor({ state: 'visible', timeout: 45000 });
  for (let i = 0; i < 28; i++) {
    const busy = await page.evaluate(() => {
      const t = (document.body?.innerText || '').slice(0, 2000);
      const spin = document.querySelector('[class*="spinner"], [class*="loading"], [aria-busy="true"]');
      return /Đang tải|Loading/i.test(t) || (!!spin && spin.offsetParent !== null);
    });
    if (!busy) break;
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(800);
}

async function prepare(page) {
  await closeBanner(page);
  await waitAppReady(page);
  await installCursor(page);
}

async function humanMoveXY(page, x, y, dwell = 450) {
  const dist = Math.hypot(x - lastX, y - lastY);
  const steps = Math.max(28, Math.min(70, Math.round(dist / 5)));
  await page.mouse.move(x, y, { steps });
  lastX = x;
  lastY = y;
  if (dwell > 0) await page.waitForTimeout(dwell);
}
async function humanMoveTo(page, locator, dwell = 480) {
  await locator.scrollIntoViewIfNeeded().catch(() => null);
  const box = await locator.boundingBox();
  if (!box) throw new Error('no box');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await humanMoveXY(page, x, y, dwell);
}
async function humanClick(page, locator, after = 500) {
  await humanMoveTo(page, locator, 480);
  await page.waitForTimeout(200);
  await locator.click({ force: true });
  await page.waitForTimeout(after);
}
async function humanType(page, text) {
  for (let i = 0; i < text.length; i++) {
    await page.keyboard.type(text[i], { delay: 0 });
    await page.waitForTimeout(text[i] === ' ' ? 170 : 100 + Math.floor(Math.random() * 80));
    if (i % 8 === 7) await page.waitForTimeout(160);
  }
}
async function waitSeg(page, audioSec, startedAt, extra = 0.55) {
  await page.waitForTimeout(Math.max(300, (audioSec + extra) * 1000 - (Date.now() - startedAt)));
}
async function runBeats(page, audioSec, startedAt, beats, extra = 0.55) {
  for (const b of [...beats].sort((a, c) => a.at - c.at)) {
    const wait = startedAt + b.at * audioSec * 1000 - Date.now();
    if (wait > 20) await page.waitForTimeout(wait);
    await b.run();
  }
  await waitSeg(page, audioSec, startedAt, extra);
}

async function api(page, method, urlPath, data) {
  const opts = { headers: { 'Content-Type': 'application/json' } };
  if (data !== undefined) opts.data = data;
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { json };
}

async function cleanupDataset(page) {
  const list = await api(page, 'GET', '/api/v1/datasets?page=1&page_size=100');
  const arr = Array.isArray(list.json?.data) ? list.json.data : list.json?.data?.datasets || [];
  const ids = arr.filter((d) => String(d.name || '').includes(DS_NAME)).map((d) => d.id);
  if (ids.length) await api(page, 'DELETE', '/api/v1/datasets', { ids });
  return ids.length;
}

async function loginState(browser) {
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByTestId('auth-email').fill(EMAIL);
  await page.getByTestId('auth-password').fill(PASSWORD);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 30000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(1500);
  await page.goto(`${BASE}/thu-muc`, { waitUntil: 'networkidle', timeout: 90000 }).catch(async () => {
    await page.goto(`${BASE}/thu-muc`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  });
  await closeBanner(page);
  await waitAppReady(page);
  const statePath = path.join(OUT, 'auth-state.json');
  await ctx.storageState({ path: statePath });
  await ctx.close();
  return statePath;
}

async function record(meta) {
  if (!fs.existsSync(DEMO_FILE)) throw new Error('Thiếu file demo: ' + DEMO_FILE + ' — chạy seed-video2 trước');
  if (!fs.existsSync(DEMO_FILE_2)) console.log('WARN thiếu demo file 2:', DEMO_FILE_2);
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const statePath = await loginState(browser);
  {
    const w = await browser.newContext({ storageState: statePath, ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
    const p = await w.newPage();
    await p.goto(`${BASE}/thu-muc`, { waitUntil: 'domcontentloaded' });
    await closeBanner(p);
    await waitAppReady(p);
    await w.close();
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
    const s = segments.find((x) => x.id === id && x.startMs === startMs);
    if (s) s.endMs = Date.now();
  };

  try {
    videoOriginMs = Date.now();
    await page.goto(`${BASE}/trang-chu`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await prepare(page);
    await humanMoveXY(page, 220, 280, 700);
    await page.waitForTimeout(1000);

    const scopeBtn = (label) => page.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).first();

    // 01 — intro trên trang chủ
    let t0 = await mark('01');
    await runBeats(page, meta[0].duration, t0, [
      { at: 0.3, run: async () => humanMoveXY(page, 640, 360, 500) },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '01.png') });
    endMark('01', t0);

    // 02 — chỉ sidebar → Bộ dữ liệu
    t0 = await mark('02');
    await runBeats(page, meta[1].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const home = page.getByRole('link', { name: /Trang chủ/i }).first();
          if (await home.isVisible().catch(() => false)) await humanMoveTo(page, home, 450);
        },
      },
      {
        at: 0.45,
        run: async () => {
          const link = page.getByRole('link', { name: /Bộ dữ liệu/i }).first();
          await humanMoveTo(page, link, 500);
        },
      },
      {
        at: 0.7,
        run: async () => {
          await humanClick(page, page.getByRole('link', { name: /Bộ dữ liệu/i }).first(), 1000);
          await page.waitForURL(/thu-muc/i, { timeout: 20000 });
          await prepare(page);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '02.png') });
    endMark('02', t0);

    // 03 — lọc Tất cả / Cá nhân / Nhóm
    t0 = await mark('03');
    await runBeats(page, meta[2].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const all = scopeBtn('Tất cả');
          if (await all.isVisible().catch(() => false)) await humanClick(page, all, 600);
        },
      },
      {
        at: 0.45,
        run: async () => {
          const personal = scopeBtn('Cá nhân');
          if (await personal.isVisible().catch(() => false)) await humanClick(page, personal, 700);
        },
      },
      {
        at: 0.7,
        run: async () => {
          const group = scopeBtn('Nhóm');
          if (await group.isVisible().catch(() => false)) await humanClick(page, group, 700);
        },
      },
      {
        at: 0.9,
        run: async () => {
          const all = scopeBtn('Tất cả');
          if (await all.isVisible().catch(() => false)) await humanClick(page, all, 500);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '03.png') });
    endMark('03', t0);

    // 04 — lọc theo chủ sở hữu
    t0 = await mark('04');
    await runBeats(page, meta[3].duration, t0, [
      {
        at: 0.25,
        run: async () => {
          const owner = page.getByText(/Lọc theo chủ sở hữu/i).first();
          if (await owner.isVisible().catch(() => false)) await humanClick(page, owner, 900);
        },
      },
      {
        at: 0.7,
        run: async () => {
          await page.keyboard.press('Escape').catch(() => null);
          await page.waitForTimeout(300);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '04.png') });
    endMark('04', t0);

    // 05 — tìm kiếm pháp chế (thấy khác biệt)
    t0 = await mark('05');
    await runBeats(page, meta[4].duration, t0, [
      {
        at: 0.15,
        run: async () => {
          const search = page.getByPlaceholder(/Tìm kiếm bộ dữ liệu/i).first();
          await humanClick(page, search, 350);
          await humanType(page, SEARCH_KW);
          await page.waitForTimeout(900);
        },
      },
      {
        at: 0.55,
        run: async () => {
          const hit = page.getByText(/pháp chế/i).first();
          if (await hit.isVisible().catch(() => false)) await humanMoveTo(page, hit, 600);
        },
      },
      {
        at: 0.8,
        run: async () => {
          const search = page.getByPlaceholder(/Tìm kiếm bộ dữ liệu/i).first();
          await humanClick(page, search, 250);
          await page.keyboard.press('Control+A');
          await page.keyboard.press('Backspace');
          await page.waitForTimeout(700);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '05.png') });
    endMark('05', t0);

    // 06 — mở tạo
    t0 = await mark('06');
    const createBtn = page.getByRole('button', { name: /Tạo bộ dữ liệu/i }).first();
    await runBeats(page, meta[5].duration, t0, [
      { at: 0.25, run: async () => humanMoveTo(page, createBtn, 600) },
      {
        at: 0.55,
        run: async () => {
          await humanClick(page, createBtn, 900);
          await page.getByRole('dialog').waitFor({ state: 'visible', timeout: 10000 });
          await installCursor(page);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '06.png') });
    endMark('06', t0);

    // 07 — ảnh đại diện
    t0 = await mark('07');
    await runBeats(page, meta[6].duration, t0, [
      {
        at: 0.25,
        run: async () => {
          const av = page.getByRole('dialog').getByText(/Ảnh đại diện|Tải lên/i).first();
          if (await av.isVisible().catch(() => false)) await humanMoveTo(page, av, 600);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '07.png') });
    endMark('07', t0);

    // 08 — tên
    t0 = await mark('08');
    const nameInput = page.locator('#ds-name');
    await runBeats(page, meta[7].duration, t0, [
      { at: 0.15, run: async () => humanClick(page, nameInput, 350) },
      { at: 0.35, run: async () => humanType(page, DS_NAME) },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '08.png') });
    endMark('08', t0);

    // 09 — phạm vi: click Nhóm → thấy Chọn nhóm → về Cá nhân
    t0 = await mark('09');
    await runBeats(page, meta[8].duration, t0, [
      {
        at: 0.15,
        run: async () => {
          const dlg = page.getByRole('dialog');
          const group = dlg.getByRole('button', { name: /^Nhóm$/i }).or(dlg.getByText(/^Nhóm$/)).first();
          await humanClick(page, group, 800);
        },
      },
      {
        at: 0.4,
        run: async () => {
          const pick = page.getByRole('dialog').getByText(/Chọn nhóm|Nhóm hướng dẫn|Kingdom|Nhóm của tôi/i).first();
          if (await pick.isVisible().catch(() => false)) await humanMoveTo(page, pick, 650);
        },
      },
      {
        at: 0.7,
        run: async () => {
          const dlg = page.getByRole('dialog');
          const personal = dlg.getByRole('button', { name: /^Cá nhân$/i }).or(dlg.getByText(/^Cá nhân$/)).first();
          await humanClick(page, personal, 600);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '09.png') });
    endMark('09', t0);

    // 10 — mô tả + loại thực thể
    t0 = await mark('10');
    await runBeats(page, meta[9].duration, t0, [
      {
        at: 0.12,
        run: async () => {
          const desc = page.locator('#ds-desc');
          if (await desc.isVisible().catch(() => false)) {
            await humanClick(page, desc, 300);
            await humanType(page, 'Bộ tài liệu demo hướng dẫn');
          }
        },
      },
      {
        at: 0.45,
        run: async () => {
          const label = page.getByRole('dialog').getByText(/Loại thực thể/i).first();
          if (await label.isVisible().catch(() => false)) await humanMoveTo(page, label, 450);
        },
      },
      {
        at: 0.6,
        run: async () => {
          const org = page.getByRole('dialog').getByText(/^Tổ chức$/).first();
          if (await org.isVisible().catch(() => false)) await humanMoveTo(page, org, 400);
        },
      },
      {
        at: 0.78,
        run: async () => {
          const person = page.getByRole('dialog').getByText(/^Người$/).first();
          if (await person.isVisible().catch(() => false)) await humanMoveTo(page, person, 400);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '10.png') });
    endMark('10', t0);

    // 11 — checkbox auto (default checked) → bỏ chọn
    t0 = await mark('11');
    await runBeats(page, meta[10].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const auto = page.getByRole('dialog').getByText(/Tự động tạo Trợ lý AI/i).first();
          if (await auto.isVisible().catch(() => false)) await humanMoveTo(page, auto, 600);
        },
      },
      {
        at: 0.6,
        run: async () => {
          const dlg = page.getByRole('dialog');
          const box = dlg.locator('input[type=checkbox]').last();
          if (await box.isChecked().catch(() => false)) {
            await humanClick(page, dlg.getByText(/Tự động tạo Trợ lý AI/i).first(), 500);
          }
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '11.png') });
    endMark('11', t0);

    // 12 — Tạo
    t0 = await mark('12');
    await runBeats(page, meta[11].duration, t0, [
      {
        at: 0.35,
        run: async () => {
          await humanClick(page, page.getByRole('dialog').getByRole('button', { name: /^Tạo$/ }), 1000);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '12.png') });
    endMark('12', t0);

    // 13 — toast + tiêu đề [Dữ liệu]
    t0 = await mark('13');
    await runBeats(page, meta[12].duration, t0, [
      {
        at: 0.12,
        run: async () => {
          await page.waitForURL(/\/thu-muc\/[a-f0-9-]+/i, { timeout: 25000 }).catch(() => null);
          await prepare(page);
          const toast = page.getByText(/Đã tạo thành công/i).first();
          await toast.waitFor({ state: 'visible', timeout: 10000 }).catch(() => null);
          if (await toast.isVisible().catch(() => false)) await humanMoveTo(page, toast, 650);
        },
      },
      {
        at: 0.55,
        run: async () => {
          const title = page.getByText(new RegExp(`\\[Dữ liệu\\].*${DS_NAME}|${DS_NAME}`, 'i')).first();
          if (await title.isVisible().catch(() => false)) await humanMoveTo(page, title, 650);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '13.png') });
    endMark('13', t0);

    // 14 — khung upload + multi-file
    t0 = await mark('14');
    await runBeats(page, meta[13].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const zone = page.getByText(/Kéo thả tài liệu|nhấn để chọn/i).first();
          if (await zone.isVisible().catch(() => false)) await humanMoveTo(page, zone, 700);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '14.png') });
    endMark('14', t0);

    // 15 — upload 2 file
    t0 = await mark('15');
    const uploadFiles = [DEMO_FILE, DEMO_FILE_2].filter((f) => fs.existsSync(f));
    await runBeats(page, meta[14].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const input = page.locator('input[type="file"]').first();
          if (await input.count()) {
            await input.setInputFiles(uploadFiles);
          } else {
            const zone = page.getByText(/Kéo thả|nhấn để chọn/i).first();
            const [chooser] = await Promise.all([
              page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null),
              zone.click().catch(() => null),
            ]);
            if (chooser) await chooser.setFiles(uploadFiles);
          }
          await page.waitForTimeout(2200);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '15.png') });
    endMark('15', t0);

    // 16 — trạng thái đang phân tích
    t0 = await mark('16');
    await runBeats(page, meta[15].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const st = page.getByText(/Đang phân tích|Sẵn sàng|Chờ xử lý/i).first();
          if (await st.isVisible().catch(() => false)) await humanMoveTo(page, st, 700);
          else await humanMoveXY(page, 700, 620, 600);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '16.png') });
    endMark('16', t0);

    // 17 — mở bộ lọc trạng thái (giữ mở để xem)
    t0 = await mark('17');
    await runBeats(page, meta[16].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const filter = page.getByText(/Tất cả trạng thái/i).or(page.getByText(/Trạng thái/i)).first();
          if (await filter.isVisible().catch(() => false)) await humanClick(page, filter, 900);
        },
      },
      {
        at: 0.55,
        run: async () => {
          const ready = page.getByText(/^Sẵn sàng$|Đang phân tích|Chờ xử lý|Lỗi/i).first();
          if (await ready.isVisible().catch(() => false)) await humanMoveTo(page, ready, 600);
        },
      },
      {
        at: 0.85,
        run: async () => {
          await page.keyboard.press('Escape').catch(() => null);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '17.png') });
    endMark('17', t0);

    // 18 — quay lại danh sách + kết
    t0 = await mark('18');
    await runBeats(page, meta[17].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const back = page.getByRole('button', { name: /Quay lại danh sách/i }).or(page.getByText(/Quay lại danh sách/i)).first();
          if (await back.isVisible().catch(() => false)) await humanClick(page, back, 900);
        },
      },
      {
        at: 0.6,
        run: async () => {
          const card = page.getByText(DS_NAME, { exact: false }).first();
          if (await card.count()) await humanMoveTo(page, card, 600);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '18.png') });
    endMark('18', t0);

    trimStartSec = Math.max(0, (segments[0].startMs - videoOriginMs) / 1000);
    const base = segments[0].startMs;
    for (const s of segments) {
      s.startSec = (s.startMs - base) / 1000;
      s.endSec = ((s.endMs || Date.now()) - base) / 1000;
      s.durationSec = Math.max(0.1, s.endSec - s.startSec);
    }
    fs.writeFileSync(path.join(OUT, 'segments.json'), JSON.stringify({ trimStartSec, segments }, null, 2));
  } catch (err) {
    fs.writeFileSync(
      path.join(OUT, 'record-error.json'),
      JSON.stringify({ message: String(err && err.message ? err.message : err), segments }, null, 2),
    );
    throw err;
  } finally {
    const video = page.video();
    await context.close().catch(() => null);
    await browser.close().catch(() => null);
    if (video) {
      try {
        const raw = await video.path();
        const dest = path.join(OUT, 'capture-silent.webm');
        fs.copyFileSync(raw, dest);
      } catch {}
    }
  }
  if (!fs.existsSync(path.join(OUT, 'capture-silent.webm'))) throw new Error('No video');
  if (!segments.length || segments.some((s) => !Number.isFinite(s.durationSec))) {
    throw new Error('Segments incomplete — xem record-error.json');
  }
  return { silentVideo: path.join(OUT, 'capture-silent.webm'), segments, trimStartSec };
}

function muxSynced(meta, segments, silentVideo, trimStartSec) {
  const padded = [];
  for (let i = 0; i < meta.length; i++) {
    const segDur = Number(segments[i]?.durationSec);
    if (!Number.isFinite(segDur)) throw new Error(`Segment ${i + 1} thiếu durationSec`);
    const need = Math.max(segDur, meta[i].duration + 0.25);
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
    console.log(`  pad ${meta[i].id}: ${need.toFixed(2)}s`);
  }
  const list = path.join(AUDIO_DIR, 'padded-concat.txt');
  fs.writeFileSync(list, padded.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
  const audioAll = path.join(OUT, 'narration-synced.mp3');
  sh('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', audioAll]);

  const trimmed = path.join(OUT, 'capture-trimmed.mp4');
  console.log('TRIM_START_SEC', Number(trimStartSec).toFixed(2));
  sh('ffmpeg', ['-y', '-ss', Number(trimStartSec).toFixed(3), '-i', silentVideo, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-an', trimmed]);

  const finalMp4 = path.join(OUT, 'VIDEO2-Huong-dan-tao-bo-du-lieu.mp4');
  const finalWin = path.join(OUT, 'VIDEO2-Huong-dan-tao-bo-du-lieu-win.mp4');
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
  return { finalMp4, finalWin };
}

(async () => {
  console.log(`[E-02] Produce Video2 · ${BASE} · ${EMAIL}`);
  console.log('OUT', OUT);
  const meta = await synthesizeAll();
  const { silentVideo, segments, trimStartSec } = await record(meta);
  const { finalMp4, finalWin } = muxSynced(meta, segments, silentVideo, trimStartSec);

  try {
    const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
    const page = await browser.newPage();
    await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
    await page.getByTestId('auth-email').fill(EMAIL);
    await page.getByTestId('auth-password').fill(PASSWORD);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
      page.getByTestId('auth-submit').click(),
    ]);
    await page.waitForTimeout(1000);
    console.log('CLEANUP', await cleanupDataset(page));
    await browser.close();
  } catch (e) {
    console.log('CLEANUP_ERR', e.message || e);
  }

  const vdur = ffprobeDuration(finalMp4);
  fs.writeFileSync(
    path.join(OUT, 'README.md'),
    [
      `# Video 2 — Tạo bộ dữ liệu`,
      `- TK: ${EMAIL}`,
      `- Giọng Thùy Trang speed ${EVERAI_SPEED}`,
      `- Seed lọc: QA-HD-VIDEO Bộ cá nhân / Bộ nhóm`,
      `- File: ${path.basename(finalWin)}`,
      `- Thời lượng: ${vdur.toFixed(1)}s`,
    ].join('\n'),
  );
  console.log('FINAL_WIN', finalWin);
  console.log('DURATION_SEC', vdur.toFixed(1));
})().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
