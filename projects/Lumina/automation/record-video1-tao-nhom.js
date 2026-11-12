'use strict';
/**
 * Quay thử Video 1 — Hướng dẫn tạo nhóm (Lumina).
 * Ghi video webm + ảnh từng bước. Dọn nhóm demo sau khi quay.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_EMAIL || 'quantriqctech@gmail.com';
const PASSWORD = process.env.LUMINA_PASSWORD || '1q2w3E*';
const GROUP_NAME = process.env.HD_GROUP_NAME || 'Nhóm hướng dẫn Lumina';
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, '..', 'results', `video1-tao-nhom-${RUN_ID}`);

fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pause(page, ms, label) {
  console.log(`  … ${label || 'pause'} (${ms}ms)`);
  await sleep(ms);
}

async function shot(page, name) {
  const p = path.join(OUT, 'frames', `${name}.png`);
  await page.screenshot({ path: p, fullPage: false });
  return p;
}

async function closeBanner(page) {
  const close = page.getByRole('button', { name: /^Đóng$/i }).first();
  if (await close.isVisible().catch(() => false)) {
    await close.click().catch(() => null);
    await sleep(400);
  }
}

async function highlight(page, locator, ms = 1200) {
  const handle = await locator.elementHandle().catch(() => null);
  if (!handle) return;
  await page.evaluate((el) => {
    el.__oldOutline = el.style.outline;
    el.__oldShadow = el.style.boxShadow;
    el.style.outline = '3px solid #e11d48';
    el.style.boxShadow = '0 0 0 6px rgba(225,29,72,0.25)';
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, handle);
  await sleep(ms);
  await page.evaluate((el) => {
    el.style.outline = el.__oldOutline || '';
    el.style.boxShadow = el.__oldShadow || '';
  }, handle).catch(() => null);
}

async function api(page, method, urlPath, data) {
  const opts = { headers: { 'Content-Type': 'application/json' } };
  if (data !== undefined) opts.data = data;
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status(), json };
}

async function cleanupGroup(page, name) {
  const teams = await api(page, 'GET', '/api/v1/teams?page=1&page_size=100');
  const arr = Array.isArray(teams.json?.data)
    ? teams.json.data
    : teams.json?.data?.teams || teams.json?.data?.items || [];
  const mine = arr.filter((t) => (t.name || '') === name || (t.name || '').includes(name));
  for (const t of mine) {
    const r = await api(page, 'DELETE', `/api/v1/teams/${t.id}`);
    console.log('cleanup', t.id, t.name, r.status);
  }
  return mine.length;
}

(async () => {
  console.log(`[E-02] Video1 quay thử · ${BASE} · ${new Date().toISOString()}`);
  console.log('OUT', OUT);

  const browser = await chromium.launch({
    headless: true,
    ignoreHTTPSErrors: true,
    slowMo: 80,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: {
      dir: path.join(OUT, 'raw-video'),
      size: { width: 1440, height: 900 },
    },
    ignoreHTTPSErrors: true,
  });

  const page = await context.newPage();
  const log = [];
  const push = (s) => {
    log.push(s);
    console.log(s);
  };

  try {
    // Login (không thuộc lời thoại video — cắt ngắn)
    push('LOGIN');
    await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.getByTestId('auth-email').fill(EMAIL);
    await page.getByTestId('auth-password').fill(PASSWORD);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 30000 }).catch(() => null),
      page.getByTestId('auth-submit').click(),
    ]);
    await page.waitForURL(/tro-chuyen|trang-chu|thu-muc|nhom/i, { timeout: 30000 }).catch(() => null);
    await sleep(1500);
    await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(1500);
    await closeBanner(page);

    // === VIDEO 1 STEPS ===
    // STT 1 — toàn cảnh sau đăng nhập
    push('STT1 toàn cảnh menu');
    await pause(page, 2500, 'xem menu trái');
    await shot(page, '01_toan_canh');

    // STT 2 — nhấn Nhóm
    push('STT2 nhấn Nhóm');
    const nhomMenu = page.getByRole('link', { name: /^Nhóm$/i }).first();
    await highlight(page, nhomMenu, 1500);
    await nhomMenu.click();
    await page.waitForURL(/\/nhom/i, { timeout: 20000 });
    await sleep(1500);
    await closeBanner(page);
    await shot(page, '02_menu_nhom');

    // STT 3 — danh sách nhóm
    push('STT3 danh sách nhóm');
    await pause(page, 3000, 'xem danh sách');
    await shot(page, '03_danh_sach');

    // STT 4–5 — nút Tạo nhóm
    push('STT4-5 nút Tạo nhóm');
    const createBtn = page.getByRole('button', { name: /Tạo nhóm/i }).first();
    await highlight(page, createBtn, 1800);
    await shot(page, '04_nut_tao_nhom');
    await createBtn.click();
    await sleep(1200);
    await shot(page, '05_cua_so_tao');

    // STT 6–7 — nhập tên
    push('STT6-7 nhập tên');
    const nameInput = page.locator('#new-team-name');
    await highlight(page, nameInput, 1400);
    await nameInput.click();
    await nameInput.fill('');
    // gõ chậm cho dễ xem
    for (const ch of GROUP_NAME) {
      await nameInput.type(ch, { delay: 55 });
    }
    await pause(page, 1500, 'xem tên đã nhập');
    await shot(page, '06_nhap_ten');

    // STT 8 — nhấn Tạo
    push('STT8 nhấn Tạo');
    const saveBtn = page.getByRole('dialog').getByRole('button', { name: /^Tạo$/ });
    await highlight(page, saveBtn, 1200);
    await saveBtn.click();

    // STT 9 — chờ thông báo
    push('STT9 chờ thông báo');
    await page.getByText(/Đã tạo nhóm/i).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => null);
    await pause(page, 2000, 'thông báo thành công');
    await shot(page, '07_thong_bao');

    // STT 10 — kết quả danh sách + chi tiết
    push('STT10 kết quả');
    await page.getByText(GROUP_NAME, { exact: false }).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => null);
    await pause(page, 3500, 'xem nhóm mới + chi tiết');
    await shot(page, '08_ket_qua');

    // STT 11 — giữ khung hình kết thúc
    push('STT11 kết thúc');
    await pause(page, 2500, 'kết thúc');
    await shot(page, '09_ket_thuc');

    push('DONE quay');
  } catch (e) {
    push('FATAL ' + (e.stack || e));
    await shot(page, 'fatal').catch(() => null);
  } finally {
    // đóng context để flush video
    const video = page.video();
    await context.close();
    await browser.close();

    let videoPath = null;
    if (video) {
      videoPath = await video.path().catch(() => null);
      if (videoPath && fs.existsSync(videoPath)) {
        const dest = path.join(OUT, 'VIDEO1-Tao-nhom.webm');
        fs.copyFileSync(videoPath, dest);
        // giữ bản raw
        push(`VIDEO ${dest}`);
      }
    }

    // dọn nhóm demo (browser mới, login lại ngắn)
    try {
      const b2 = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
      const p2 = await b2.newPage();
      await p2.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await p2.getByTestId('auth-email').fill(EMAIL);
      await p2.getByTestId('auth-password').fill(PASSWORD);
      await Promise.all([
        p2.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
        p2.getByTestId('auth-submit').click(),
      ]);
      await sleep(1500);
      const n = await cleanupGroup(p2, GROUP_NAME);
      push(`CLEANUP groups=${n}`);
      await b2.close();
    } catch (e) {
      push('CLEANUP_ERR ' + (e.message || e));
    }

    fs.writeFileSync(
      path.join(OUT, 'README.md'),
      [
        `# Video 1 — Quay thử: Tạo nhóm`,
        ``,
        `- URL: ${BASE}`,
        `- Thời điểm: ${new Date().toISOString()}`,
        `- Tên nhóm demo: ${GROUP_NAME}`,
        `- Video: \`VIDEO1-Tao-nhom.webm\``,
        `- Frames: thư mục \`frames/\``,
        ``,
        `## Log`,
        ...log.map((l) => `- ${l}`),
        ``,
        `## Ghi chú`,
        `- Đây là bản quay thử thao tác UI (không có lời thoại audio).`,
        `- Có highlight đỏ ngắn trên nút/ô đang thao tác để dễ theo dõi.`,
        `- Nhóm demo đã được dọn sau khi quay.`,
      ].join('\n'),
      'utf8',
    );
    console.log('REPORT', path.join(OUT, 'README.md'));
  }
})();
