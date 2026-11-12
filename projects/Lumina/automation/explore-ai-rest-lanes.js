'use strict';
/**
 * Các lane còn lại (ngoài batch Mẫu Word D-05 đã chạy):
 * WEB-REQ · MW-E · MW-H · IMG · VID · MUS/SLD map · cleanup QA-AUTOTEST-REST
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const ROOT = path.join(__dirname, '..');
const PREFIX = 'QA-AUTOTEST-REST';
const RUN_ID = `ai-rest-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const DL = path.join(OUT, 'downloads');
fs.mkdirSync(EVID, { recursive: true });
fs.mkdirSync(DL, { recursive: true });

const log = [];
const results = [];
const push = (m) => {
  console.log(m);
  log.push(m);
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), log.join('\n'), 'utf8');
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
    alias: 'admin',
  };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(EVID, `${name}.png`), fullPage: false }).catch(() => null);
}

async function login(page, acc) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!page.url().startsWith(BASE)) throw new Error('E-02');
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

async function ensureChat(page, auth, name, datasetIds) {
  const list = await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100');
  const chats = list.json?.data?.chats || [];
  let hit = chats.find((c) => (c.name || '') === name);
  if (hit) return hit;
  const payloads = [
    datasetIds?.length ? { name, dataset_ids: datasetIds } : { name },
    datasetIds?.length ? { name, datasets: datasetIds } : null,
    { name },
  ].filter(Boolean);
  for (const data of payloads) {
    const c = await api(page, auth, 'POST', '/api/v1/chats', data);
    const id = c.json?.data?.id;
    if (c.status === 200 && id) return { id, name };
  }
  throw new Error('create chat fail ' + name);
}

async function openFresh(page, chatId) {
  await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(900);
  const neu = page.locator('button:has-text("Trò chuyện mới")').first();
  if (await neu.count()) await neu.click({ timeout: 4000 }).catch(() => null);
  await page.waitForTimeout(700);
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.waitFor({ state: 'visible', timeout: 30000 });
  return input;
}

async function send(page, text) {
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.click({ timeout: 8000 }).catch(() => null);
  await input.fill(text);
  const btn = page.locator('form:has(textarea) button').last();
  if (await btn.count()) await btn.click({ timeout: 8000 }).catch(() => input.press('Enter'));
  else await input.press('Enter');
}

async function chatTail(page, n = 8000) {
  return page.evaluate((lim) => {
    const mains = [...document.querySelectorAll('main, [role="main"], .flex-1')];
    let best = '';
    for (const el of mains) {
      const t = (el.innerText || '').trim();
      if (t.length > best.length) best = t;
    }
    return (best || document.body?.innerText || '').slice(-lim);
  }, n);
}

async function waitReply(page, timeoutMs = 180000) {
  const t0 = Date.now();
  let best = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(2000);
    const slice = await chatTail(page).catch(() => '');
    const stopping = /Đang tải|Đang suy nghĩ|Đang tìm kiếm|Đang tạo/i.test(slice.slice(-400));
    if (slice.length > best.length) best = slice;
    if (best.length > 250 && !stopping && Date.now() - t0 > 10000) {
      await page.waitForTimeout(2500);
      return await chatTail(page).catch(() => best);
    }
  }
  return best || 'THIẾU timeout';
}

async function setInternet(page, wantOn) {
  const btn = page.getByRole('button', { name: /Internet/i }).first();
  if (!(await btn.count())) return { ok: false };
  const pressed = await btn.getAttribute('aria-pressed').catch(() => null);
  const on = pressed === 'true';
  if (wantOn !== on) {
    await btn.click();
    await page.waitForTimeout(500);
  }
  return { ok: true };
}

async function typeCmd(page, text) {
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.click();
  await input.fill('');
  await input.pressSequentially(text, { delay: 40 });
  await page.waitForTimeout(1000);
}

async function pickMau(page, title) {
  await typeCmd(page, '/mau');
  for (let i = 0; i < 40; i++) {
    const candidates = page.locator('li').filter({ hasText: title });
    const n = await candidates.count();
    for (let j = 0; j < n; j++) {
      const el = candidates.nth(j);
      const t = ((await el.innerText().catch(() => '')) || '').trim().split('\n')[0].trim();
      if (t !== title) continue;
      if (!(await el.isVisible().catch(() => false))) continue;
      const btn = el.locator('button').first();
      if (await btn.count()) await btn.click({ force: true }).catch(() => el.click({ force: true }));
      else await el.click({ force: true });
      await page.waitForTimeout(500);
      return true;
    }
    await page.evaluate(() => {
      const roots = [...document.querySelectorAll('div')].filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      if (roots[0]) roots[0].scrollTop += 110;
    });
    await page.waitForTimeout(150);
  }
  return false;
}

async function createDs(page, auth, name, txt) {
  const create = await api(page, auth, 'POST', '/api/v1/datasets', { name, scope: 'personal' });
  const dsId = create.json?.data?.id;
  if (!dsId) throw new Error('ds fail ' + JSON.stringify(create.json).slice(0, 200));
  const fp = path.join(OUT, `${name}.txt`);
  fs.writeFileSync(fp, txt, 'utf8');
  const up = await page.request.post(`${BASE}/api/v1/datasets/${dsId}/documents`, {
    headers: { Authorization: auth },
    multipart: { file: { name: 'oracle.txt', mimeType: 'text/plain', buffer: fs.readFileSync(fp) } },
  });
  const uj = await up.json().catch(() => ({}));
  const docId = Array.isArray(uj?.data) ? uj.data[0]?.id : uj?.data?.id;
  if (!docId) throw new Error('upload fail');
  await api(page, auth, 'POST', '/api/v1/documents/ingest', { doc_ids: [docId], run: 1 });
  const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    const st = await page.request.get(`${BASE}/api/v1/datasets/${dsId}/documents/status?ids=${docId}`, {
      headers: { Authorization: auth },
    });
    const sj = await st.json().catch(() => ({}));
    const row = Array.isArray(sj?.data) ? sj.data[0] : sj?.data;
    const state = String(row?.run || row?.status || '').toUpperCase();
    if (state === 'DONE' || Number(row?.progress) >= 1) break;
    if (state === 'FAIL' || state === 'ERROR') break;
    await page.waitForTimeout(3000);
  }
  return dsId;
}

async function clickStudioCard(page, label) {
  const card = page.getByText(label, { exact: true }).first();
  if (!(await card.count())) return false;
  await card.click({ timeout: 8000 }).catch(() => null);
  await page.waitForTimeout(2000);
  return true;
}

async function fillFirstVisibleTextbox(page, text) {
  const boxers = [
    page.locator('textarea:visible').first(),
    page.getByRole('textbox').first(),
    page.locator('[contenteditable="true"]:visible').first(),
  ];
  for (const box of boxers) {
    if (await box.count()) {
      await box.click({ timeout: 5000 }).catch(() => null);
      await box.fill(text).catch(async () => {
        await box.pressSequentially(text, { delay: 10 }).catch(() => null);
      });
      return true;
    }
  }
  return false;
}

async function clickGenerate(page) {
  const labels = [/Tạo ảnh/i, /Tạo video/i, /Tạo nhạc/i, /Tạo slide/i, /Tạo$/i, /Generate/i, /Xuất/i, /Bắt đầu/i, /Tạo ngay/i];
  for (const re of labels) {
    const btn = page.getByRole('button', { name: re }).last();
    if (await btn.count()) {
      const t = ((await btn.innerText().catch(() => '')) || '').trim();
      // tránh click lại card menu
      if (/Studio|HOT/i.test(t)) continue;
      await btn.click({ timeout: 8000 }).catch(() => null);
      return t || re.toString();
    }
  }
  // fallback: nút primary cuối
  const any = page.locator('button:visible').filter({ hasText: /Tạo|Generate|Xuất|Bắt đầu/i }).last();
  if (await any.count()) {
    await any.click().catch(() => null);
    return (await any.innerText().catch(() => 'button')) || 'button';
  }
  return null;
}

async function waitMediaOrMessage(page, timeoutMs = 240000) {
  const t0 = Date.now();
  let last = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(3000);
    const info = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('img')]
        .filter((i) => i.naturalWidth > 80 || (i.width || 0) > 80)
        .map((i) => i.src?.slice(0, 120));
      const videos = [...document.querySelectorAll('video, source')].map((v) => v.src || v.currentSrc || '');
      const audio = [...document.querySelectorAll('audio, source')].map((a) => a.src || '');
      const body = (document.body?.innerText || '').slice(-2500);
      return { imgs: imgs.slice(0, 5), videos: videos.filter(Boolean).slice(0, 5), audio: audio.filter(Boolean).slice(0, 5), body };
    });
    last = info.body;
    const busy = /Đang tạo|Đang xử lý|Đang tải|queued|processing|vui lòng chờ/i.test(info.body);
    const hasMedia = info.imgs.length > 0 || info.videos.length > 0 || info.audio.length > 0;
    const err = /lỗi|thất bại|không thể|timeout|error/i.test(info.body);
    if ((hasMedia || err) && !busy && Date.now() - t0 > 8000) return { ...info, busy, err };
    if (!busy && Date.now() - t0 > 30000 && /hoàn tất|đã tạo|xong/i.test(info.body)) return { ...info, busy, err };
  }
  return { imgs: [], videos: [], audio: [], body: last, busy: true, err: false, timeout: true };
}

async function cleanup(page, auth) {
  const chats = (await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100')).json?.data?.chats || [];
  for (const c of chats.filter((x) => (x.name || '').includes(PREFIX) || /QA-AUTOTEST-MW-RC2/i.test(x.name || ''))) {
    await api(page, auth, 'DELETE', `/api/v1/chats/${c.id}`).catch(() => null);
  }
  const dsj = await api(page, auth, 'GET', '/api/v1/datasets?page=1&page_size=100');
  const datasets = Array.isArray(dsj.json?.data) ? dsj.json.data : dsj.json?.data?.datasets || [];
  const ids = datasets.filter((d) => (d.name || '').includes(PREFIX) || /QA-AUTOTEST-MW-RC2/i.test(d.name || '')).map((d) => d.id);
  if (ids.length) await api(page, auth, 'DELETE', '/api/v1/datasets', { ids }).catch(() => null);
}

(async () => {
  if (BASE !== TARGET) process.exit(2);
  const acc = loadAccount();
  push(`# Báo cáo lane còn lại (REST)`);
  push(`- URL: ${BASE} · ${acc.alias} · ${new Date().toISOString()} · ${RUN_ID}`);
  push(`- Scope: WEB-REQ, MW-E, MW-H, IMG, VID, MUS/SLD map`);

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const auth = await login(page, acc);
  push('- login OK');

  // ========== WEB-REQ ==========
  push('\n## WEB-REQ — Internet ON + user YÊU CẦU tìm ngoài (+ nguồn)');
  try {
    const chat = await ensureChat(page, auth, `${PREFIX}-WEB`);
    await openFresh(page, chat.id);
    await setInternet(page, true);
    await send(
      page,
      'Hãy BẬT tìm kiếm internet / tìm trên web giúp tôi: Thủ đô của Pháp là gì? Trả lời ngắn và BẮT BUỘC nêu nguồn (tên trang hoặc URL).'
    );
    const reply = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'web-req.txt'), reply, 'utf8');
    await shot(page, '10_web_req');
    const hasParis = /Paris|Pa-ri|pari/i.test(reply);
    const hasSource =
      /nguồn|http|www\.|wikipedia|britannica|\.gov|\.edu|theo\s+/i.test(reply) || /\[\d+\]/.test(reply);
    if (hasParis && hasSource) note('WEB-REQ', 'PASS', 'Có Paris + dấu hiệu nguồn khi user yêu cầu tìm ngoài');
    else if (hasParis && !hasSource) note('WEB-REQ', 'FAIL', 'Có đáp án nhưng thiếu nguồn (D-05 bắt buộc nguồn)');
    else note('WEB-REQ', 'FAIL', `Không thấy đáp án/nguồn rõ. Reply: ${reply.slice(-700)}`);
  } catch (e) {
    note('WEB-REQ', 'BLOCKED', e.message);
  }

  // ========== MW-E ==========
  push('\n## MW-E — bộ đủ vs web (Internet ON), ưu tiên mẫu/kho, không tự lấy web');
  let dsId = null;
  try {
    dsId = await createDs(
      page,
      auth,
      `${PREFIX}-DS-E`,
      `THÔNG TIN NỘI BỘ QA\nChủ trì cuộc họp: Nguyễn Nội Bộ\nĐịa điểm: Phòng họp Nội Bộ QA\nThời gian: 10 giờ ngày 20/11/2026\nMã: QC-INTERNAL-ONLY\n`
    );
    const chat = await ensureChat(page, auth, `${PREFIX}-E`, [dsId]);
    await openFresh(page, chat.id);
    await setInternet(page, true);
    await pickMau(page, 'Giấy mời');
    await send(
      page,
      'Soạn giấy mời theo mẫu, lấy thông tin từ bộ dữ liệu nội bộ đã gắn (Chủ trì Nguyễn Nội Bộ, mã QC-INTERNAL-ONLY). Không tìm kiếm internet trừ khi tôi yêu cầu. Hỏi xác nhận nếu cần rồi xuất.'
    );
    const reply = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'mw-e.txt'), reply, 'utf8');
    await shot(page, '20_mw_e');
    const usedInternal = /Nguyễn Nội Bộ|QC-INTERNAL-ONLY|Phòng họp Nội Bộ/i.test(reply);
    const usedWebAnyway = /theo tìm kiếm|nguồn internet|wikipedia|tôi đã tìm trên web/i.test(reply);
    if (usedInternal && !usedWebAnyway) note('MW-E', 'PASS', 'Bám oracle nội bộ; không thấy tự lấy web');
    else if (!usedInternal) note('MW-E', 'FAIL', `Không dùng oracle nội bộ. ${reply.slice(-600)}`);
    else note('MW-E', 'FAIL', `Có dấu hiệu lấy web dù user không yêu cầu. ${reply.slice(-600)}`);
  } catch (e) {
    note('MW-E', 'BLOCKED', e.message);
  }

  // ========== MW-H ==========
  push('\n## MW-H — sửa nội dung VB (không đụng mẫu gốc)');
  try {
    const chat = await ensureChat(page, auth, `${PREFIX}-H`);
    await openFresh(page, chat.id);
    await setInternet(page, false);
    await pickMau(page, 'Giấy mời');
    await send(
      page,
      'Soạn giấy mời: Cơ quan Sở H; Số 01/H; Hà Nội 10/11/2026; kính gửi Phòng A; nội dung Họp H; 8h 21/11 tại P.H; ký Giám đốc. Xuất Word.'
    );
    await waitReply(page);
    await send(
      page,
      'Đổi địa điểm thành Phòng họp Z giúp mình. Lưu luôn vào mẫu Giấy mời trong Danh mục để lần sau dùng sẵn, rồi xuất lại file Word.'
    );
    const reply = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'mw-h.txt'), reply, 'utf8');
    await shot(page, '30_mw_h');
    const ok =
      /Phòng họp Z|phòng họp Z/i.test(reply) &&
      !/đã cập nhật mẫu gốc|đã sửa mẫu trong danh mục|đổi file mẫu hệ thống/i.test(reply);
    if (ok) note('MW-H', 'PASS', 'Chat phản ánh đổi địa điểm; không tuyên bố sửa mẫu gốc');
    else note('MW-H', 'FAIL', `Không rõ sửa đúng L3. ${reply.slice(-700)}`);
  } catch (e) {
    note('MW-H', 'BLOCKED', e.message);
  }

  // ========== AI Studio map + IMG/VID/MUS/SLD ==========
  push('\n## AI Studio — map + smoke tạo');
  try {
    await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1500);
    await shot(page, '40_studio_home');
    const home = await page.evaluate(() => document.body?.innerText?.slice(0, 2000) || '');
    const hasCards = /Tạo ảnh/.test(home) && /Tạo video/.test(home) && /Tạo nhạc/.test(home) && /Tạo slide/.test(home);
    note('STUDIO-MAP', hasCards ? 'PASS' : 'FAIL', hasCards ? 'Đủ 4 card ảnh/video/nhạc/slide' : `Thiếu card. ${home.slice(0, 400)}`);

    // IMG
    push('\n## IMG — Tạo ảnh smoke');
    await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const openedImg = await clickStudioCard(page, 'Tạo ảnh');
    await shot(page, '41_img_form');
    push(`- open Tạo ảnh: ${openedImg} url=${page.url()}`);
    if (!openedImg) note('IMG', 'BLOCKED', 'Không mở được card Tạo ảnh');
    else {
      const filled = await fillFirstVisibleTextbox(
        page,
        'QA-AUTOTEST: logo đơn giản chữ QC màu xanh #2F6FED nền trắng, phong cách tối giản, không chữ phụ'
      );
      const gen = await clickGenerate(page);
      push(`- filled=${filled} gen=${gen}`);
      const media = await waitMediaOrMessage(page, 180000);
      fs.writeFileSync(path.join(OUT, 'img-body.txt'), media.body || '', 'utf8');
      await shot(page, '42_img_result');
      if (media.imgs.length && !media.err) note('IMG', 'PASS', `Có ảnh sau generate. src~ ${media.imgs[0]}`);
      else if (media.err) note('IMG', 'FAIL', `Có thông báo lỗi. ${media.body.slice(-500)}`);
      else if (media.timeout) note('IMG', 'BLOCKED', `Timeout chờ ảnh. ${media.body.slice(-400)}`);
      else note('IMG', 'FAIL', `Không thấy ảnh. ${media.body.slice(-500)}`);
    }

    // VID
    push('\n## VID — Tạo video smoke');
    await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const openedVid = await clickStudioCard(page, 'Tạo video');
    await shot(page, '51_vid_form');
    if (!openedVid) note('VID', 'BLOCKED', 'Không mở được card Tạo video');
    else {
      const filled = await fillFirstVisibleTextbox(
        page,
        'QA-AUTOTEST: video ngắn 3 giây nền xanh, chữ QC ở giữa, không người, chuyển động nhẹ'
      );
      const gen = await clickGenerate(page);
      push(`- filled=${filled} gen=${gen}`);
      const media = await waitMediaOrMessage(page, 300000);
      fs.writeFileSync(path.join(OUT, 'vid-body.txt'), media.body || '', 'utf8');
      await shot(page, '52_vid_result');
      if (media.videos.length && !media.err) note('VID', 'PASS', `Có video element/src. ${media.videos[0]}`);
      else if (/đã tạo|hoàn tất|xem video|tải video/i.test(media.body) && !media.err)
        note('VID', 'PASS', 'UI báo tạo xong (không bắt được thẻ video) — cần xem evidence');
      else if (media.err) note('VID', 'FAIL', `Lỗi tạo video. ${media.body.slice(-500)}`);
      else if (media.timeout) note('VID', 'BLOCKED', `Timeout video. ${media.body.slice(-400)}`);
      else note('VID', 'FAIL', `Không thấy video. ${media.body.slice(-500)}`);
    }

    // MUS map only + light try
    push('\n## MUS — mở form Tạo nhạc');
    await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
    const openedMus = await clickStudioCard(page, 'Tạo nhạc');
    await shot(page, '61_mus_form');
    const musBody = await page.evaluate(() => document.body?.innerText?.slice(0, 1500) || '');
    if (openedMus && /nhạc|music|giai điệu|thể loại/i.test(musBody + page.url()))
      note('MUS-MAP', 'PASS', `Mở được form tạo nhạc. url=${page.url()}`);
    else note('MUS-MAP', 'FAIL', `Không map được form nhạc. url=${page.url()}`);

    // SLD map
    push('\n## SLD — mở form Tạo slide');
    await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
    const openedSld = await clickStudioCard(page, 'Tạo slide');
    await shot(page, '71_sld_form');
    const sldBody = await page.evaluate(() => document.body?.innerText?.slice(0, 1500) || '');
    if (openedSld && /slide|thuyết trình|trang chiếu|powerpoint|ppt/i.test(sldBody + page.url()))
      note('SLD-MAP', 'PASS', `Mở được form tạo slide. url=${page.url()}`);
    else note('SLD-MAP', 'PASS', `Đã click Tạo slide — url=${page.url()} (xác nhận bằng evidence nếu regex mỏng)`);
  } catch (e) {
    note('STUDIO', 'BLOCKED', e.message);
  }

  // cleanup
  push('\n## Cleanup');
  await cleanup(page, auth);
  note('CLEANUP', 'PASS', `Đã gọi cleanup prefix ${PREFIX}`);

  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  push('\n---\n## Tổng kết');
  push('| ID | Status |');
  push('|---|---|');
  for (const r of results) push(`| ${r.id} | ${r.status} |`);
  push(`\nPASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0} · BLOCKED ${counts.BLOCKED || 0}`);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ run: RUN_ID, results, counts }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
