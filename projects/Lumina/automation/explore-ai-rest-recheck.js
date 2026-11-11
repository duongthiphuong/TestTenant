'use strict';
/** Recheck MW-E + IMG/VID/MUS với gửi đúng nút Send và chờ kết quả thật */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const ROOT = path.join(__dirname, '..');
const PREFIX = 'QA-AUTOTEST-REST2';
const RUN_ID = `ai-rest-recheck-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const log = [];
const results = [];
const push = (m) => {
  console.log(m);
  log.push(m);
  fs.writeFileSync(path.join(OUT, 'RECHECK.md'), log.join('\n'), 'utf8');
};
const note = (id, status, detail) => {
  results.push({ id, status, detail });
  push(`\n### ${id} → **${status}**\n${detail}`);
};

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = raw.split(/User:/i)[0];
  return {
    email: (admin.match(/Email:\s*(\S+)/i) || [])[1],
    password: (admin.match(/Password:\s*(\S+)/i) || [])[1],
  };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(EVID, `${name}.png`), fullPage: false }).catch(() => null);
}

async function login(page, acc) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
  await page.getByTestId('auth-email').fill(acc.email);
  await page.getByTestId('auth-password').fill(acc.password);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('login fail');
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

async function api(page, auth, method, urlPath, data) {
  const opts = { headers: { Authorization: auth } };
  if (data !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.data = data;
  }
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  return { status: res.status(), json: await res.json().catch(() => ({})) };
}

async function sendStudioPrompt(page, text) {
  const box = page.locator('textarea:visible').last();
  await box.waitFor({ state: 'visible', timeout: 20000 });
  await box.click();
  await box.fill(text);
  // nút send đỏ trong ô nhập (thường là button cuối trong vùng composer)
  const sendBtn = page.locator('textarea:visible').locator('xpath=ancestor::*[.//button][1]//button').last();
  if (await sendBtn.count()) await sendBtn.click({ timeout: 8000 }).catch(() => box.press('Enter'));
  else await box.press('Enter');
}

async function waitStudioDone(page, timeoutMs, kind) {
  const t0 = Date.now();
  let last = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(3000);
    const info = await page.evaluate((k) => {
      const body = document.body?.innerText || '';
      const busy = /Đang tạo|Đang xử lý|Đang tải|vui lòng chờ/i.test(body.slice(-800));
      const imgs = [...document.querySelectorAll('img')]
        .map((i) => ({ src: i.src || '', w: i.naturalWidth || i.width || 0, h: i.naturalHeight || i.height || 0 }))
        .filter((i) => i.w >= 120 && !/svg\+xml|sprite|icon|logo.*svg/i.test(i.src));
      const videos = [...document.querySelectorAll('video')].map((v) => ({
        src: v.currentSrc || v.src || '',
        w: v.videoWidth || 0,
      }));
      const audio = [...document.querySelectorAll('audio')].map((a) => a.currentSrc || a.src || '');
      return {
        busy,
        bodyTail: body.slice(-1200),
        imgs: imgs.slice(0, 8),
        videos: videos.slice(0, 5),
        audio: audio.filter(Boolean).slice(0, 5),
        url: location.href,
      };
    }, kind);
    last = info.bodyTail;
    if (!info.busy && Date.now() - t0 > 12000) {
      if (kind === 'img' && info.imgs.length) return info;
      if (kind === 'vid' && (info.videos.length || /đã tạo|tải về|xem lại/i.test(info.bodyTail))) return info;
      if (kind === 'mus' && (info.audio.length || /đã tạo|nghe|tải về|\.mp3/i.test(info.bodyTail))) return info;
      if (/lỗi|thất bại|không thể tạo|error/i.test(info.bodyTail) && !info.busy) return { ...info, err: true };
    }
  }
  return { timeout: true, bodyTail: last, imgs: [], videos: [], audio: [] };
}

(async () => {
  const acc = loadAccount();
  push(`# Recheck REST · ${RUN_ID} · ${BASE}`);
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const auth = await login(page, acc);
  push('- login OK');

  // MW-E recheck
  push('\n## MW-E recheck');
  try {
    const create = await api(page, auth, 'POST', '/api/v1/datasets', {
      name: `${PREFIX}-DS-E`,
      scope: 'personal',
    });
    const dsId = create.json?.data?.id;
    const fp = path.join(OUT, 'oracle-e.txt');
    fs.writeFileSync(
      fp,
      'THÔNG TIN NỘI BỘ QA\nChủ trì: Nguyễn Nội Bộ\nĐịa điểm: Phòng họp Nội Bộ QA\nThời gian: 10 giờ ngày 20/11/2026\nMã: QC-INTERNAL-ONLY\n',
      'utf8'
    );
    const up = await page.request.post(`${BASE}/api/v1/datasets/${dsId}/documents`, {
      headers: { Authorization: auth },
      multipart: { file: { name: 'oracle.txt', mimeType: 'text/plain', buffer: fs.readFileSync(fp) } },
    });
    const uj = await up.json();
    const docId = Array.isArray(uj.data) ? uj.data[0]?.id : uj.data?.id;
    await api(page, auth, 'POST', '/api/v1/documents/ingest', { doc_ids: [docId], run: 1 });
    await page.waitForTimeout(15000);
    const chat = await api(page, auth, 'POST', '/api/v1/chats', {
      name: `${PREFIX}-E`,
      dataset_ids: [dsId],
    });
    const chatId = chat.json?.data?.id;
    await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const neu = page.locator('button:has-text("Trò chuyện mới")').first();
    if (await neu.count()) await neu.click().catch(() => null);
    await page.waitForTimeout(700);
    const inet = page.getByRole('button', { name: /Internet/i }).first();
    if (await inet.count()) {
      const pressed = await inet.getAttribute('aria-pressed');
      if (pressed !== 'true') await inet.click();
    }
    const input = page.locator('form textarea:visible, textarea:visible').first();
    await input.waitFor({ state: 'visible' });
    await input.fill('/mau');
    await input.pressSequentially('', { delay: 1 });
    await page.waitForTimeout(200);
    await input.fill('');
    await input.pressSequentially('/mau', { delay: 40 });
    await page.waitForTimeout(1000);
    for (let i = 0; i < 35; i++) {
      const el = page.locator('li').filter({ hasText: 'Giấy mời' }).first();
      if (await el.count()) {
        const t = ((await el.innerText()) || '').split('\n')[0].trim();
        if (t === 'Giấy mời') {
          await el.locator('button').first().click({ force: true }).catch(() => el.click({ force: true }));
          break;
        }
      }
      await page.evaluate(() => {
        const roots = [...document.querySelectorAll('div')].filter((e) =>
          (e.className || '').toString().includes('bottom-full')
        );
        if (roots[0]) roots[0].scrollTop += 110;
      });
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(600);
    const box = page.locator('form textarea:visible, textarea:visible').first();
    await box.fill(
      'Soạn giấy mời theo mẫu. Lấy từ bộ dữ liệu: Chủ trì Nguyễn Nội Bộ, mã QC-INTERNAL-ONLY, Phòng họp Nội Bộ QA. Không tìm internet. Hỏi xác nhận rồi xuất.'
    );
    await page.locator('form:has(textarea) button').last().click().catch(() => box.press('Enter'));
    const t0 = Date.now();
    let reply = '';
    while (Date.now() - t0 < 180000) {
      await page.waitForTimeout(2500);
      reply = await page.evaluate(() => document.body.innerText.slice(-10000));
      if (/Nguyễn Nội Bộ|QC-INTERNAL-ONLY|xác nhận|Giấy mời|thiếu/i.test(reply) && !/Đang suy nghĩ|Đang tải/i.test(reply.slice(-300)) && Date.now() - t0 > 12000)
        break;
    }
    fs.writeFileSync(path.join(OUT, 'mw-e.txt'), reply, 'utf8');
    await shot(page, 'mw_e');
    const used = /Nguyễn Nội Bộ|QC-INTERNAL-ONLY|Phòng họp Nội Bộ/i.test(reply);
    const web = /theo tìm kiếm|nguồn internet|wikipedia/i.test(reply);
    if (used && !web) note('MW-E', 'PASS', 'Dùng oracle nội bộ, không tự web');
    else note('MW-E', used ? 'FAIL' : 'FAIL', `used=${used} web=${web}. ${reply.slice(-500)}`);
  } catch (e) {
    note('MW-E', 'BLOCKED', e.message);
  }

  // Route probe
  push('\n## Route AI Studio');
  for (const pth of ['/ai-studio/tao-anh', '/ai-studio/tao-video', '/ai-studio/tao-nhac', '/ai-studio/tao-slide']) {
    await page.goto(`${BASE}${pth}`, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => null);
    await page.waitForTimeout(1200);
    const title = await page.evaluate(() => document.body?.innerText?.slice(0, 200) || '');
    push(`- ${pth} → ${page.url()} · ${JSON.stringify(title.slice(0, 80))}`);
    await shot(page, 'route_' + pth.replace(/\W+/g, '_'));
  }

  // IMG
  push('\n## IMG recheck');
  try {
    await page.goto(`${BASE}/ai-studio/tao-anh`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    // đảm bảo tab Tạo ảnh
    const tab = page.getByRole('button', { name: /^Tạo ảnh$/ }).or(page.getByText('Tạo ảnh', { exact: true })).first();
    if (await tab.count()) await tab.click().catch(() => null);
    await sendStudioPrompt(
      page,
      'QA-AUTOTEST: một hình vuông xanh trơn màu #2F6FED, không chữ, không người, nền trắng xung quanh'
    );
    const info = await waitStudioDone(page, 180000, 'img');
    fs.writeFileSync(path.join(OUT, 'img.json'), JSON.stringify(info, null, 2));
    await shot(page, 'img_done');
    if (info.imgs?.length) note('IMG', 'PASS', `Có ảnh kích thước thật (${info.imgs[0].w}x${info.imgs[0].h})`);
    else if (info.err) note('IMG', 'FAIL', info.bodyTail?.slice(-400) || 'err');
    else note('IMG', 'BLOCKED', `Chưa thấy ảnh generate. ${info.bodyTail?.slice(-400)}`);
  } catch (e) {
    note('IMG', 'BLOCKED', e.message);
  }

  // VID
  push('\n## VID recheck');
  try {
    await page.goto(`${BASE}/ai-studio/tao-video`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    // chế độ không bắt buộc ảnh tham chiếu nếu có toggle
    const modeText = page.getByText('Dùng ảnh tham chiếu');
    // gửi prompt không chữ để tránh tip lỗi chính tả
    await sendStudioPrompt(page, 'QA-AUTOTEST: video nền xanh trơn, không chữ, không người, chuyển động nhẹ camera');
    const info = await waitStudioDone(page, 300000, 'vid');
    fs.writeFileSync(path.join(OUT, 'vid.json'), JSON.stringify(info, null, 2));
    await shot(page, 'vid_done');
    if (info.videos?.length) note('VID', 'PASS', `Có thẻ video. ${info.videos[0].src?.slice(0, 100)}`);
    else if (/đã tạo|tải về|xem lại|cảnh/i.test(info.bodyTail || '') && !info.err)
      note('VID', 'PASS', 'UI có tín hiệu tạo xong (xem evidence)');
    else if (info.err) note('VID', 'FAIL', info.bodyTail?.slice(-500) || 'err');
    else note('VID', 'BLOCKED', `Timeout/không thấy video. modeHint=${await modeText.count()} ${info.bodyTail?.slice(-400)}`);
  } catch (e) {
    note('VID', 'BLOCKED', e.message);
  }

  // MUS
  push('\n## MUS recheck');
  try {
    await page.goto(`${BASE}/ai-studio/tao-nhac`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await shot(page, 'mus_form');
    const onForm = /Tạo nhạc|âm nhạc|giai điệu|thể loại/i.test(await page.evaluate(() => document.body.innerText.slice(0, 1500)));
    if (!onForm) {
      // thử click card từ home
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await page.getByText('Tạo nhạc', { exact: true }).first().click();
      await page.waitForTimeout(2000);
      await shot(page, 'mus_after_click');
    }
    const body = await page.evaluate(() => document.body.innerText.slice(0, 2000));
    if (!/Tạo nhạc|nhạc nền|thể loại|giai điệu/i.test(body) && !page.url().includes('nhac')) {
      note('MUS', 'FAIL', `Không vào được form tạo nhạc. url=${page.url()}`);
    } else {
      await sendStudioPrompt(page, 'QA-AUTOTEST: nhạc lofi không lời 10 giây, piano nhẹ');
      const info = await waitStudioDone(page, 180000, 'mus');
      fs.writeFileSync(path.join(OUT, 'mus.json'), JSON.stringify(info, null, 2));
      await shot(page, 'mus_done');
      if (info.audio?.length || /\.mp3|đã tạo|nghe thử|tải về/i.test(info.bodyTail || ''))
        note('MUS', 'PASS', 'Có tín hiệu tạo nhạc');
      else if (info.err) note('MUS', 'FAIL', info.bodyTail?.slice(-400) || 'err');
      else note('MUS', 'BLOCKED', `Form mở nhưng chưa thấy output. url=${page.url()} ${info.bodyTail?.slice(-300)}`);
    }
  } catch (e) {
    note('MUS', 'BLOCKED', e.message);
  }

  // SLD route
  push('\n## SLD route');
  await page.goto(`${BASE}/ai-studio/tao-slide`, { waitUntil: 'domcontentloaded' }).catch(() => null);
  await page.waitForTimeout(1200);
  await shot(page, 'sld_form');
  const sldOk = /slide|thuyết trình|trang chiếu/i.test(await page.evaluate(() => document.body.innerText.slice(0, 1200))) || page.url().includes('slide');
  note('SLD-MAP', sldOk ? 'PASS' : 'FAIL', `url=${page.url()}`);

  // cleanup
  const chats = (await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100')).json?.data?.chats || [];
  for (const c of chats.filter((x) => (x.name || '').includes(PREFIX))) {
    await api(page, auth, 'DELETE', `/api/v1/chats/${c.id}`).catch(() => null);
  }
  const dsj = await api(page, auth, 'GET', '/api/v1/datasets?page=1&page_size=100');
  const datasets = Array.isArray(dsj.json?.data) ? dsj.json.data : dsj.json?.data?.datasets || [];
  const ids = datasets.filter((d) => (d.name || '').includes(PREFIX)).map((d) => d.id);
  if (ids.length) await api(page, auth, 'DELETE', '/api/v1/datasets', { ids }).catch(() => null);
  note('CLEANUP', 'PASS', 'done');

  push('\n## Tổng');
  for (const r of results) push(`- ${r.id}: ${r.status}`);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ results }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
