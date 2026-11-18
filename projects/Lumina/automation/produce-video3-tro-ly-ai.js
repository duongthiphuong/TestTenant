'use strict';
/**
 * Video 3 — Hướng dẫn tạo trợ lý AI và hỏi đáp
 * TTS: resume từ CDP synth (LUMINA_VIDEO3_AUDIO_RESUME)
 * Đọc đúng nhãn UI khảo sát 2026-11-12
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_VIDEO_EMAIL || 'admin.video.hd@lumina.local';
const PASSWORD = process.env.LUMINA_VIDEO_PASSWORD || 'VideoHd@2026';
const ASSISTANT_NAME = 'Hỏi đáp tài liệu hướng dẫn';
const DS_NAME = 'Tài liệu hướng dẫn nội bộ';
const DEMO_TEAM = 'Nhóm phối hợp nội bộ';
const QUESTION = 'Mã tài liệu HD-LUMINA-2026 thuộc đơn vị nào?';
const EXPECTED = /Phòng Hành chính|Hành chính|HD-LUMINA-2026/i;
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT =
  process.env.LUMINA_VIDEO3_OUT || path.join(__dirname, '..', 'results', 'video3-final');
const AUDIO_DIR = path.join(OUT, 'audio');
const FRAMES = path.join(OUT, 'frames');
const AUDIO_RESUME = process.env.LUMINA_VIDEO3_AUDIO_RESUME || '';
fs.mkdirSync(AUDIO_DIR, { recursive: true });
fs.mkdirSync(FRAMES, { recursive: true });
fs.mkdirSync(path.join(OUT, 'raw-video'), { recursive: true });

let lastX = 200;
let lastY = 240;

const NARRATION = [
  {
    id: '01',
    text:
      'Xin chào. Video này hướng dẫn tạo trợ lý AI trên hệ thống Lumina, gắn với bộ dữ liệu đã có, rồi đặt câu hỏi để trợ lý trả lời dựa trên tài liệu. Trước khi bắt đầu, hãy chắc chắn tài liệu trong bộ dữ liệu đã ở trạng thái Sẵn sàng.',
  },
  {
    id: '02',
    text:
      'Đây là trang chủ. Trên thanh menu bên trái, chọn mục Trợ lý AI để mở danh sách trợ lý.',
  },
  {
    id: '03',
    text:
      'Trang Trợ lý AI có dòng giới thiệu: Tạo trợ lý AI dựa trên bộ dữ liệu của bạn. Phía trên còn Lọc theo chủ sở hữu và các lựa chọn Tất cả, Cá nhân, Nhóm, Yêu thích.',
  },
  {
    id: '04',
    text: 'Để tạo trợ lý mới, nhấn nút màu đỏ Tạo trợ lý AI ở góc trên bên phải.',
  },
  {
    id: '05',
    text:
      'Cửa sổ Tạo trợ lý AI mới hiện ra. Phía trên là Ảnh đại diện — có thể chọn biểu tượng có sẵn, nhấn Tải lên, hoặc giữ mặc định.',
  },
  {
    id: '06',
    text:
      'Tiếp theo là ô Tên trợ lý, thông tin bắt buộc. Ví dụ nhập: Hỏi đáp tài liệu hướng dẫn. Ô này cũng có gợi ý mẫu sẵn.',
  },
  {
    id: '07',
    text:
      'Phần Phạm vi quyết định ai được dùng trợ lý. Mặc định là Cá nhân — chỉ mình bạn. Khi chọn Nhóm, hệ thống hiện mục Chọn nhóm bắt buộc. Mình mở danh sách nhóm, rồi chọn Nhóm phối hợp nội bộ — thành viên nhóm này sẽ dùng chung trợ lý. Bản demo giữ phạm vi Nhóm với nhóm vừa chọn.',
  },
  {
    id: '08',
    text:
      'Phần quan trọng nhất là Chọn bộ dữ liệu. Dùng ô tìm kiếm để tìm đúng bộ, rồi tích chọn. Có thể chọn một hoặc nhiều bộ; dòng Đã chọn sẽ cập nhật số lượng.',
  },
  {
    id: '09',
    text:
      'Lưu ý: chọn bộ dữ liệu không bắt buộc. Nếu bỏ trống, hệ thống sẽ tự tạo bộ dữ liệu gắn với trợ lý AI. Ở đây mình chủ động chọn bộ đã có tài liệu sẵn sàng.',
  },
  {
    id: '10',
    text: 'Khi đã chọn xong, nhấn nút Tạo màu đỏ để hoàn tất.',
  },
  {
    id: '11',
    text:
      'Sau khi tạo, hệ thống mở màn hình trò chuyện của trợ lý vừa tạo. Phía dưới là ô nhập câu hỏi để bắt đầu hỏi đáp.',
  },
  {
    id: '12',
    text:
      'Nên hỏi cụ thể theo nội dung tài liệu. Ví dụ: Mã tài liệu HD-LUMINA-2026 thuộc đơn vị nào?',
  },
  {
    id: '13',
    text: 'Sau khi gõ xong, nhấn nút gửi bên phải ô nhập, hoặc nhấn phím Enter.',
  },
  {
    id: '14',
    text:
      'Trợ lý sẽ xử lý câu hỏi dựa trên bộ dữ liệu đã gắn. Trong lúc chờ có thể thấy trạng thái Đang phân tích. Hãy đợi câu trả lời hiện ra.',
  },
  {
    id: '15',
    text:
      'Sau khi có câu trả lời, bạn có thể chia sẻ hội thoại. Nhấn Chia sẻ liên kết hội thoại. Cửa sổ Chia sẻ hội thoại có hai lựa chọn: Giữ riêng tư — chỉ bạn truy cập; hoặc Tạo liên kết công khai — ai có liên kết đều xem được. Mình chọn Tạo liên kết công khai.',
  },
  {
    id: '16',
    text:
      'Tiếp theo nhấn Tạo liên kết chia sẻ. Hệ thống báo Đã chia sẻ hội thoại và hiện đường liên kết. Nhấn Sao chép liên kết để lấy link gửi đồng nghiệp. Nếu muốn ngừng chia sẻ, chọn lại Giữ riêng tư.',
  },
  {
    id: '17',
    text:
      'Quay lại danh sách Trợ lý AI, trợ lý mới đã xuất hiện sẵn để mở lại lần sau.',
  },
  {
    id: '18',
    text:
      'Vậy là bạn đã tạo trợ lý theo phạm vi nhóm, hỏi đáp theo bộ dữ liệu, và đi hết luồng chia sẻ liên kết hội thoại trên hệ thống Lumina. Cảm ơn bạn đã xem.',
  },
];

function sh(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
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
  copyResumeAudio();
  const need = NARRATION.filter((s) => {
    const f = path.join(AUDIO_DIR, `${s.id}.mp3`);
    return !(fs.existsSync(f) && fs.statSync(f).size > 800);
  });
  if (need.length) throw new Error('Thiếu audio TTS: ' + need.map((s) => s.id).join(',') + ' — chạy _synth-video3-tts-cdp.js');
  console.log('TTS resume: đủ audio');
  const meta = NARRATION.map((step) => {
    const file = path.join(AUDIO_DIR, `${step.id}.mp3`);
    return { ...step, file, duration: ffprobeDuration(file) };
  });
  fs.writeFileSync(path.join(OUT, 'narration-meta.json'), JSON.stringify(meta, null, 2));
  for (const m of meta) console.log(`  audio ${m.id}: ${m.duration.toFixed(2)}s`);
  return meta;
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
  await page.waitForTimeout(700);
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
  await humanMoveXY(page, box.x + box.width / 2, box.y + box.height / 2, dwell);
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
    await page.waitForTimeout(text[i] === ' ' ? 160 : 95 + Math.floor(Math.random() * 70));
    if (i % 8 === 7) await page.waitForTimeout(140);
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
  return { json, status: res.status() };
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
  await page.waitForTimeout(1200);
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await closeBanner(page);
  await waitAppReady(page);
  const statePath = path.join(OUT, 'auth-state.json');
  await ctx.storageState({ path: statePath });
  await ctx.close();
  return statePath;
}

async function cleanupAssistant(page) {
  const r = await api(page, 'GET', '/api/v1/chats?page=1&page_size=100');
  const chats = r.json?.data?.chats || r.json?.data || [];
  let n = 0;
  for (const c of Array.isArray(chats) ? chats : []) {
    if (String(c.name || '').includes(ASSISTANT_NAME)) {
      await api(page, 'DELETE', `/api/v1/chats/${c.id}`);
      n++;
    }
  }
  return n;
}

async function record(meta) {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const statePath = await loginState(browser);
  {
    const w = await browser.newContext({ storageState: statePath, ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
    const p = await w.newPage();
    await p.goto(`${BASE}/trang-chu`, { waitUntil: 'domcontentloaded' });
    await closeBanner(p);
    await waitAppReady(p);
    await w.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    storageState: statePath,
    recordVideo: { dir: path.join(OUT, 'raw-video'), size: { width: 1440, height: 900 } },
    ignoreHTTPSErrors: true,
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  // Origin thật — tránh toast «Không tạo được liên kết chia sẻ» khi Sao chép
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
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
    await humanMoveXY(page, 240, 280, 700);
    await page.waitForTimeout(900);

    const scopeBtn = (label) => page.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).first();

    let t0 = await mark('01');
    await runBeats(page, meta[0].duration, t0, [
      { at: 0.35, run: async () => humanMoveXY(page, 700, 360, 500) },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '01.png') });
    endMark('01', t0);

    t0 = await mark('02');
    await runBeats(page, meta[1].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const home = page.getByRole('link', { name: /Trang chủ/i }).first();
          if (await home.isVisible().catch(() => false)) await humanMoveTo(page, home, 400);
        },
      },
      {
        at: 0.45,
        run: async () => humanMoveTo(page, page.getByRole('link', { name: /Trợ lý AI/i }).first(), 500),
      },
      {
        at: 0.7,
        run: async () => {
          await humanClick(page, page.getByRole('link', { name: /Trợ lý AI/i }).first(), 1000);
          await page.waitForURL(/tro-chuyen/i, { timeout: 20000 });
          await prepare(page);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '02.png') });
    endMark('02', t0);

    t0 = await mark('03');
    await runBeats(page, meta[2].duration, t0, [
      {
        at: 0.15,
        run: async () => {
          const intro = page.getByText(/Tạo trợ lý AI dựa trên bộ dữ liệu của bạn/i).first();
          if (await intro.isVisible().catch(() => false)) await humanMoveTo(page, intro, 550);
        },
      },
      {
        at: 0.4,
        run: async () => {
          const owner = page.getByText(/Lọc theo chủ sở hữu/i).first();
          if (await owner.isVisible().catch(() => false)) await humanMoveTo(page, owner, 500);
        },
      },
      {
        at: 0.55,
        run: async () => {
          const all = scopeBtn('Tất cả');
          if (await all.isVisible().catch(() => false)) await humanClick(page, all, 500);
        },
      },
      {
        at: 0.7,
        run: async () => {
          const personal = scopeBtn('Cá nhân');
          if (await personal.isVisible().catch(() => false)) await humanClick(page, personal, 500);
        },
      },
      {
        at: 0.85,
        run: async () => {
          const fav = scopeBtn('Yêu thích');
          if (await fav.isVisible().catch(() => false)) await humanMoveTo(page, fav, 400);
          const all = scopeBtn('Tất cả');
          if (await all.isVisible().catch(() => false)) await humanClick(page, all, 400);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '03.png') });
    endMark('03', t0);

    t0 = await mark('04');
    const createBtn = page.getByRole('button', { name: /Tạo trợ lý AI/i }).first();
    await runBeats(page, meta[3].duration, t0, [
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
    await page.screenshot({ path: path.join(FRAMES, '04.png') });
    endMark('04', t0);

    t0 = await mark('05');
    await runBeats(page, meta[4].duration, t0, [
      {
        at: 0.25,
        run: async () => {
          const av = page.getByRole('dialog').getByText(/Ảnh đại diện|Tải lên/i).first();
          if (await av.isVisible().catch(() => false)) await humanMoveTo(page, av, 600);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '05.png') });
    endMark('05', t0);

    t0 = await mark('06');
    await runBeats(page, meta[5].duration, t0, [
      { at: 0.15, run: async () => humanClick(page, page.locator('#chat-name'), 350) },
      { at: 0.35, run: async () => humanType(page, ASSISTANT_NAME) },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '06.png') });
    endMark('06', t0);

    t0 = await mark('07');
    await runBeats(page, meta[6].duration, t0, [
      {
        at: 0.08,
        run: async () => {
          const dlg = page.getByRole('dialog');
          const personal = dlg.getByRole('button', { name: /^Cá nhân$/i }).or(dlg.getByText(/^Cá nhân$/)).first();
          if (await personal.isVisible().catch(() => false)) await humanMoveTo(page, personal, 500);
        },
      },
      {
        at: 0.22,
        run: async () => {
          const dlg = page.getByRole('dialog');
          const group = dlg.getByRole('button', { name: /^Nhóm$/i }).or(dlg.getByText(/^Nhóm$/)).first();
          await humanClick(page, group, 800);
        },
      },
      {
        at: 0.4,
        run: async () => {
          const dlg = page.getByRole('dialog');
          const pick = dlg
            .locator('button')
            .filter({ hasText: /Kingdom|Nhóm hướng dẫn|Nhóm phối hợp|Nhóm của tôi|Chọn nhóm/i })
            .first();
          if (await pick.count()) await humanClick(page, pick, 700);
          else {
            const label = dlg.getByText(/Chọn nhóm/i).first();
            if (await label.isVisible().catch(() => false)) await humanClick(page, label, 600);
          }
          await page.locator('[role=listbox]').waitFor({ state: 'visible', timeout: 5000 }).catch(() => null);
        },
      },
      {
        at: 0.58,
        run: async () => {
          const list = page.locator('[role=listbox]');
          if (await list.isVisible().catch(() => false)) await humanMoveTo(page, list, 600);
        },
      },
      {
        at: 0.72,
        run: async () => {
          const target = page.locator('[role=listbox]').getByText(DEMO_TEAM, { exact: true }).first();
          if (await target.isVisible().catch(() => false)) await humanClick(page, target, 800);
          else {
            const fb = page.getByText(DEMO_TEAM, { exact: true }).last();
            if (await fb.isVisible().catch(() => false)) await humanClick(page, fb, 800);
          }
          await page.waitForTimeout(400);
        },
      },
      {
        at: 0.88,
        run: async () => {
          const selected = page.getByRole('dialog').getByText(DEMO_TEAM).first();
          if (await selected.isVisible().catch(() => false)) await humanMoveTo(page, selected, 550);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '07.png') });
    endMark('07', t0);

    t0 = await mark('08');
    await runBeats(page, meta[7].duration, t0, [
      {
        at: 0.15,
        run: async () => {
          const label = page.getByRole('dialog').getByText(/Chọn bộ dữ liệu/i).first();
          if (await label.isVisible().catch(() => false)) await humanMoveTo(page, label, 450);
        },
      },
      {
        at: 0.35,
        run: async () => {
          const search = page.getByRole('dialog').getByPlaceholder(/Tìm kiếm bộ dữ liệu/i).first();
          if (await search.count()) {
            await humanClick(page, search, 300);
            await humanType(page, 'hướng dẫn nội bộ');
            await page.waitForTimeout(800);
          }
        },
      },
      {
        at: 0.65,
        run: async () => {
          const row = page.getByRole('dialog').getByText(new RegExp(DS_NAME, 'i')).first();
          await humanClick(page, row, 700);
        },
      },
      {
        at: 0.85,
        run: async () => {
          const selected = page.getByRole('dialog').getByText(/Đã chọn\s*1/i).first();
          if (await selected.isVisible().catch(() => false)) await humanMoveTo(page, selected, 500);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '08.png') });
    endMark('08', t0);

    t0 = await mark('09');
    await runBeats(page, meta[8].duration, t0, [
      {
        at: 0.25,
        run: async () => {
          const note = page
            .getByRole('dialog')
            .getByText(/Không bắt buộc\. Nếu bỏ trống, hệ thống sẽ tự tạo bộ dữ liệu/i)
            .first();
          if (await note.isVisible().catch(() => false)) await humanMoveTo(page, note, 700);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '09.png') });
    endMark('09', t0);

    t0 = await mark('10');
    await runBeats(page, meta[9].duration, t0, [
      {
        at: 0.35,
        run: async () => {
          await humanClick(page, page.getByRole('dialog').getByRole('button', { name: /^Tạo$/ }), 1200);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '10.png') });
    endMark('10', t0);

    t0 = await mark('11');
    await runBeats(page, meta[10].duration, t0, [
      {
        at: 0.15,
        run: async () => {
          await page.waitForURL(/\/tro-chuyen\/[a-f0-9-]+/i, { timeout: 30000 }).catch(async () => {
            const card = page.getByText(ASSISTANT_NAME, { exact: false }).first();
            if (await card.count()) await card.click();
            await page.waitForURL(/\/tro-chuyen\/[a-f0-9-]+/i, { timeout: 20000 });
          });
          await prepare(page);
        },
      },
      {
        at: 0.55,
        run: async () => {
          const input = page.locator('textarea').last();
          if (await input.count()) await humanMoveTo(page, input, 650);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '11.png') });
    endMark('11', t0);

    t0 = await mark('12');
    await runBeats(page, meta[11].duration, t0, [
      {
        at: 0.2,
        run: async () => {
          const input = page.locator('textarea').last();
          await humanClick(page, input, 300);
          await humanType(page, QUESTION);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '12.png') });
    endMark('12', t0);

    t0 = await mark('13');
    await runBeats(page, meta[12].duration, t0, [
      {
        at: 0.35,
        run: async () => {
          const send = page.getByRole('button', { name: /Gửi|Send/i }).last();
          if (await send.isVisible().catch(() => false)) await humanClick(page, send, 800);
          else await page.keyboard.press('Enter');
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '13.png') });
    endMark('13', t0);

    t0 = await mark('14');
    await runBeats(
      page,
      meta[13].duration,
      t0,
      [
        {
          at: 0.15,
          run: async () => {
            const analyzing = page.getByText(/Đang phân tích/i).first();
            if (await analyzing.isVisible().catch(() => false)) await humanMoveTo(page, analyzing, 500);
          },
        },
        {
          at: 0.35,
          run: async () => {
            // chờ câu trả lời trong phần còn lại của đoạn + buffer
            const deadline = Date.now() + Math.max(25000, meta[13].duration * 1000);
            while (Date.now() < deadline) {
              const body = await page.locator('body').innerText();
              if (EXPECTED.test(body) || (body.includes(QUESTION) && body.length > QUESTION.length + 80)) break;
              await page.waitForTimeout(1500);
            }
          },
        },
      ],
      1.2,
    );
    await page.screenshot({ path: path.join(FRAMES, '14.png') });
    endMark('14', t0);

    t0 = await mark('15');
    await runBeats(page, meta[14].duration, t0, [
      {
        at: 0.1,
        run: async () => {
          const ans = page.getByText(EXPECTED).first();
          if (await ans.isVisible().catch(() => false)) await humanMoveTo(page, ans, 500);
        },
      },
      {
        at: 0.25,
        run: async () => {
          const share = page
            .getByRole('button', { name: /Chia sẻ liên kết hội thoại|Chia sẻ/i })
            .or(page.locator('[aria-label*="Chia sẻ" i]'))
            .first();
          await humanClick(page, share, 900);
          await page.getByText(/Chia sẻ hội thoại/i).first().waitFor({ state: 'visible', timeout: 8000 });
          await installCursor(page);
        },
      },
      {
        at: 0.45,
        run: async () => {
          const priv = page.getByRole('button', { name: /Giữ riêng tư/i }).first();
          if (await priv.isVisible().catch(() => false)) await humanMoveTo(page, priv, 650);
        },
      },
      {
        at: 0.68,
        run: async () => {
          const pub = page.getByRole('button', { name: /Tạo liên kết công khai/i }).first();
          await humanClick(page, pub, 800);
        },
      },
      {
        at: 0.88,
        run: async () => {
          const pub = page.getByRole('button', { name: /Tạo liên kết công khai/i }).first();
          if (await pub.isVisible().catch(() => false)) await humanMoveTo(page, pub, 500);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '15.png') });
    endMark('15', t0);

    t0 = await mark('16');
    await runBeats(page, meta[15].duration, t0, [
      {
        at: 0.12,
        run: async () => {
          // đảm bảo đang chọn công khai trước khi tạo
          const pub = page.getByRole('button', { name: /Tạo liên kết công khai/i }).first();
          if (await pub.isVisible().catch(() => false)) await humanClick(page, pub, 400);
          const create = page.getByRole('button', { name: /Tạo liên kết chia sẻ/i }).first();
          const shareResp = page
            .waitForResponse(
              (r) =>
                /\/public-share/i.test(r.url()) &&
                ['PUT', 'POST'].includes(r.request().method()) &&
                r.status() === 200,
              { timeout: 15000 },
            )
            .catch(() => null);
          await humanClick(page, create, 600);
          const resp = await shareResp;
          if (resp) {
            const j = await resp.json().catch(() => null);
            if (j && j.code !== 0) throw new Error('Tạo liên kết chia sẻ API lỗi: ' + JSON.stringify(j));
          }
          await page.getByText(/Đã chia sẻ hội thoại/i).first().waitFor({ state: 'visible', timeout: 12000 });
          await page.getByRole('button', { name: /Sao chép liên kết/i }).first().waitFor({ state: 'visible', timeout: 5000 });
          await installCursor(page);
        },
      },
      {
        at: 0.38,
        run: async () => {
          const link = page.getByText(/https?:\/\/\S*chats\/share/i).first();
          if (await link.isVisible().catch(() => false)) await humanMoveTo(page, link, 650);
          else {
            const done = page.getByText(/Đã chia sẻ hội thoại/i).first();
            if (await done.isVisible().catch(() => false)) await humanMoveTo(page, done, 650);
          }
        },
      },
      {
        at: 0.55,
        run: async () => {
          const copy = page.getByRole('button', { name: /Sao chép liên kết/i }).first();
          await humanClick(page, copy, 800);
          await page
            .getByText(/Đã sao chép liên kết/i)
            .first()
            .waitFor({ state: 'visible', timeout: 8000 });
          // chặn toast lỗi clipboard nếu vẫn lọt
          const bad = page.getByText(/Không tạo được liên kết chia sẻ/i);
          if (await bad.isVisible().catch(() => false)) {
            throw new Error('Vẫn hiện lỗi Sao chép liên kết — kiểm tra clipboard permission');
          }
        },
      },
      {
        at: 0.82,
        run: async () => {
          await page.screenshot({ path: path.join(FRAMES, '16-shared.png') });
          const priv = page.getByRole('button', { name: /Giữ riêng tư/i }).first();
          if (await priv.isVisible().catch(() => false)) {
            await humanClick(page, priv, 700);
            await page.waitForTimeout(600);
          }
          const closeShare = page.getByRole('dialog').getByRole('button', { name: /^Đóng$/i }).first();
          if (await closeShare.isVisible().catch(() => false)) await humanClick(page, closeShare, 500);
          else await page.keyboard.press('Escape').catch(() => null);
          await page.waitForTimeout(400);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '16.png') });
    endMark('16', t0);

    t0 = await mark('17');
    await runBeats(page, meta[16].duration, t0, [
      {
        at: 0.25,
        run: async () => {
          await humanClick(page, page.getByRole('link', { name: /Trợ lý AI/i }).first(), 1000);
          await page.waitForURL(/\/tro-chuyen\/?$/i, { timeout: 15000 }).catch(() => null);
          await prepare(page);
        },
      },
      {
        at: 0.65,
        run: async () => {
          const card = page.getByText(ASSISTANT_NAME, { exact: false }).first();
          if (await card.count()) await humanMoveTo(page, card, 600);
        },
      },
    ]);
    await page.screenshot({ path: path.join(FRAMES, '17.png') });
    endMark('17', t0);

    t0 = await mark('18');
    await runBeats(page, meta[17].duration, t0, [
      { at: 0.35, run: async () => humanMoveXY(page, 700, 380, 500) },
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
        fs.copyFileSync(raw, path.join(OUT, 'capture-silent.webm'));
      } catch {}
    }
  }
  if (!fs.existsSync(path.join(OUT, 'capture-silent.webm'))) throw new Error('No video');
  if (!segments.length || segments.some((s) => !Number.isFinite(s.durationSec))) {
    throw new Error('Segments incomplete');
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
  sh('ffmpeg', [
    '-y',
    '-ss',
    Number(trimStartSec).toFixed(3),
    '-i',
    silentVideo,
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-an',
    trimmed,
  ]);

  const finalMp4 = path.join(OUT, 'VIDEO3-Huong-dan-tao-tro-ly-ai.mp4');
  const finalWin = path.join(OUT, 'VIDEO3-Huong-dan-tao-tro-ly-ai-win.mp4');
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
  console.log(`[E-02] Produce Video3 · ${BASE} · ${EMAIL}`);
  console.log('OUT', OUT);
  const meta = await synthesizeAll();
  const { silentVideo, segments, trimStartSec } = await record(meta);
  const { finalWin } = muxSynced(meta, segments, silentVideo, trimStartSec);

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
    console.log('CLEANUP_ASSISTANT', await cleanupAssistant(page));
    await browser.close();
  } catch (e) {
    console.log('CLEANUP_ERR', e.message || e);
  }

  const vdur = ffprobeDuration(finalWin);
  fs.writeFileSync(
    path.join(OUT, 'README.md'),
    [
      `# Video 3 — Tạo trợ lý AI hỏi đáp`,
      `- TK: ${EMAIL}`,
      `- Bộ gắn: ${DS_NAME}`,
      `- Câu hỏi: ${QUESTION}`,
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
