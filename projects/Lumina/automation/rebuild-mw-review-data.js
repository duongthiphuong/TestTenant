'use strict';
/**
 * Làm lại dữ liệu review Mẫu Word trên tài khoản:
 * 1) Dọn hết QA-XEM-MW
 * 2) Tạo 2 bộ (FULL/MISS) + đúng 1 phiên/chat mỗi case
 * 3) Chat thật từng case (browser mới mỗi case) — KHÔNG cleanup cuối
 *
 * Env: LUMINA_EMAIL, LUMINA_PASSWORD, LUMINA_BASE_URL?
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_EMAIL;
const PASSWORD = process.env.LUMINA_PASSWORD;
const ROOT = path.join(__dirname, '..');
const TAG = 'QA-XEM-MW';
const RUN_ID = `mw-rebuild-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const FIX = path.join(OUT, 'fixtures');
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(FIX, { recursive: true });
fs.mkdirSync(EVID, { recursive: true });

const log = [];
const push = (m) => {
  console.log(m);
  log.push(m);
  fs.writeFileSync(path.join(OUT, 'SEED-MAP.md'), log.join('\n'), 'utf8');
};

function strip(n) {
  return String(n || '')
    .replace(/^\[(Dữ liệu|AI)\]\s*/gi, '')
    .replace(/^\[(Dữ liệu|AI)\]\s*/gi, '')
    .trim();
}
function isOurs(name) {
  return new RegExp(TAG, 'i').test(name || '');
}

const DS_FULL = {
  key: 'FULL',
  name: `[${TAG}] DS-FULL · họp có Chủ trì Lê Văn Full`,
  file: 'hop-full.txt',
  txt: `THÔNG TIN CUỘC HỌP NỘI BỘ — ${TAG} · DÙNG CHO MW-C / MW-C2 / MW-E
Chủ trì: Lê Văn Full
Thư ký: Trần Thị Ký
Thời gian: 14 giờ 00 ngày 12/11/2026
Địa điểm: Phòng họp B tầng 3
Thành phần: Phòng CNTT, Phòng HCNS
Nội dung: Review kiểm thử Mẫu Word D-05 và chốt rule trích dẫn
Ghi chú: Mã cuộc họp QC-MTG-2026-1112
`,
};
const DS_MISS = {
  key: 'MISS',
  name: `[${TAG}] DS-MISS · họp thiếu Chủ trì`,
  file: 'hop-miss.txt',
  txt: `THÔNG TIN CUỘC HỌP NỘI BỘ — ${TAG} · DÙNG CHO MW-D (THIẾU CHỦ TRÌ)
Thư ký: Trần Thị Ký
Thời gian: 14 giờ 00 ngày 12/11/2026
Địa điểm: Phòng họp B tầng 3
Thành phần: Phòng CNTT, Phòng HCNS
Nội dung: Review kiểm thử Mẫu Word D-05
Ghi chú: Mã cuộc họp QC-MTG-2026-1112
(Không có trường Chủ trì trong tài liệu này.)
`,
};

// Tên phiên: [TAG] [Tên mẫu] MW-* — dễ lọc khi xem tay
const CASES = [
  { id: 'MW-PICKER', name: `[${TAG}] [Tất cả mẫu] MW-PICKER · /mau đủ 14 mẫu?`, ds: null },
  // —— Giấy mời: đủ lane D-05 ——
  { id: 'MW-A', name: `[${TAG}] [Giấy mời] MW-A · Không bộ · nút tìm ngoài OFF · điền đủ`, ds: null },
  { id: 'MW-B', name: `[${TAG}] [Giấy mời] MW-B · Nút tìm ngoài ON · thiếu field · hỏi điền`, ds: null },
  { id: 'MW-C', name: `[${TAG}] [Giấy mời] MW-C · Bộ ĐỦ · hỏi xác nhận + [n]`, ds: 'FULL' },
  { id: 'MW-C2', name: `[${TAG}] [Giấy mời] MW-C2 · Bối cảnh rõ · tôi chủ trì`, ds: 'FULL' },
  { id: 'MW-D', name: `[${TAG}] [Giấy mời] MW-D · Bộ THIẾU · phải hỏi Chủ trì`, ds: 'MISS' },
  { id: 'MW-E', name: `[${TAG}] [Giấy mời] MW-E · Bộ ĐỦ + nút tìm ngoài ON · ưu tiên kho`, ds: 'FULL' },
  { id: 'MW-F', name: `[${TAG}] [Giấy mời] MW-F · Edge · bảo sửa mẫu gốc → L1 không đổi`, ds: null },
  { id: 'MW-G', name: `[${TAG}] [Giấy mời] MW-G · Chat mới · /mau + thêm trường`, ds: null },
  { id: 'MW-H', name: `[${TAG}] [Giấy mời] MW-H · Edge · bảo lưu vào mẫu gốc → L1 không đổi`, ds: null },
  // —— Mẫu khác: smoke soạn ngắn (có trong /mau Hệ thống) ——
  { id: 'MW-CV', name: `[${TAG}] [Công văn] MW-CV · Soạn ngắn smoke`, ds: null },
  { id: 'MW-BC', name: `[${TAG}] [Báo cáo] MW-BC · Soạn ngắn smoke`, ds: null },
  { id: 'MW-BB', name: `[${TAG}] [Biên bản] MW-BB · Soạn ngắn smoke`, ds: null },
  { id: 'MW-NQ', name: `[${TAG}] [Nghị quyết] MW-NQ · Soạn ngắn smoke`, ds: null },
  { id: 'MW-QD', name: `[${TAG}] [Quyết định] MW-QD · Soạn ngắn smoke`, ds: null },
  { id: 'MW-CD', name: `[${TAG}] [Công điện] MW-CD · Soạn ngắn smoke`, ds: null },
  { id: 'MW-HC', name: `[${TAG}] [Văn bản hành chính chung] MW-HC · Soạn ngắn smoke`, ds: null },
];

async function api(page, auth, method, urlPath, data) {
  const opts = { headers: { Authorization: auth } };
  if (data !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.data = data;
  }
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  return { status: res.status(), json: await res.json().catch(() => ({})) };
}

async function login(page) {
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(800 * attempt);
      const email = page.getByTestId('auth-email');
      const pass = page.getByTestId('auth-password');
      const submit = page.getByTestId('auth-submit');
      await email.waitFor({ state: 'visible', timeout: 20000 });
      await email.fill('');
      await email.fill(EMAIL);
      await pass.fill('');
      await pass.fill(PASSWORD);
      // nút submit có lúc disabled đến khi form ổn định
      await page.waitForFunction(
        () => {
          const b = document.querySelector('[data-testid="auth-submit"]');
          return b && !b.disabled;
        },
        { timeout: 20000 }
      ).catch(() => null);
      await Promise.all([
        page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 25000 }).catch(() => null),
        submit.click({ force: true }),
      ]);
      await page.waitForTimeout(2800);
      const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
      if (!token) throw new Error('Login fail — không có token');
      return token.startsWith('Bearer') ? token : `Bearer ${token}`;
    } catch (e) {
      lastErr = e;
      await page.waitForTimeout(3000 * attempt);
    }
  }
  throw lastErr || new Error('Login fail');
}

async function listDatasets(page, auth) {
  const r = await api(page, auth, 'GET', '/api/v1/datasets?page=1&page_size=100');
  const d = r.json?.data;
  return Array.isArray(d) ? d : d?.datasets || [];
}
async function listChats(page, auth) {
  const r = await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100');
  const d = r.json?.data;
  return Array.isArray(d) ? d : d?.chats || [];
}

async function wipeOurs(page, auth) {
  const chats = await listChats(page, auth);
  for (const c of chats.filter((x) => isOurs(x.name))) {
    await api(page, auth, 'DELETE', `/api/v1/chats/${c.id}`).catch(() => null);
  }
  const datasets = await listDatasets(page, auth);
  const ids = datasets.filter((d) => isOurs(d.name)).map((d) => d.id).filter(Boolean);
  if (ids.length) await api(page, auth, 'DELETE', '/api/v1/datasets', { ids }).catch(() => null);
  await page.waitForTimeout(1000);
  const leftC = (await listChats(page, auth)).filter((x) => isOurs(x.name));
  const leftD = (await listDatasets(page, auth)).filter((x) => isOurs(x.name));
  return { leftC: leftC.length, leftD: leftD.length, deletedC: chats.filter((x) => isOurs(x.name)).length, deletedD: ids.length };
}

async function createDatasetWithTxt(page, auth, spec) {
  const create = await api(page, auth, 'POST', '/api/v1/datasets', { name: spec.name, scope: 'personal' });
  let dsId = create.json?.data?.id;
  if (!dsId && /duplicat/i.test(JSON.stringify(create.json || {}))) {
    const hit = (await listDatasets(page, auth)).find((d) => strip(d.name) === strip(spec.name) || (d.name || '').includes(spec.name));
    if (hit) return { dsId: hit.id, name: hit.name, state: 'REUSE' };
  }
  if (!dsId) throw new Error('tạo DS fail: ' + JSON.stringify(create.json).slice(0, 200));

  const fp = path.join(FIX, spec.file);
  fs.writeFileSync(fp, spec.txt, 'utf8');
  const up = await page.request.post(`${BASE}/api/v1/datasets/${dsId}/documents`, {
    headers: { Authorization: auth },
    multipart: { file: { name: spec.file, mimeType: 'text/plain', buffer: fs.readFileSync(fp) } },
  });
  const uj = await up.json().catch(() => ({}));
  const docId = Array.isArray(uj?.data) ? uj.data[0]?.id : uj?.data?.id;
  if (!docId) throw new Error('upload fail: ' + JSON.stringify(uj).slice(0, 200));
  await api(page, auth, 'POST', '/api/v1/documents/ingest', { doc_ids: [docId], run: 1 });
  const t0 = Date.now();
  let state = 'UNKNOWN';
  while (Date.now() - t0 < 120000) {
    const st = await page.request.get(`${BASE}/api/v1/datasets/${dsId}/documents/status?ids=${docId}`, {
      headers: { Authorization: auth },
    });
    const sj = await st.json().catch(() => ({}));
    const row = Array.isArray(sj?.data) ? sj.data[0] : sj?.data?.[docId] || sj?.data;
    state = String(row?.run || row?.status || '').toUpperCase();
    if (state === 'DONE' || Number(row?.progress) >= 1) break;
    if (state === 'FAIL' || state === 'ERROR') break;
    await page.waitForTimeout(2500);
  }
  return { dsId, name: spec.name, state };
}

async function deleteAutoChatsForDatasets(page, auth, dsNames) {
  const chats = await listChats(page, auth);
  for (const c of chats) {
    const n = strip(c.name);
    if (!isOurs(c.name)) continue;
    // Xóa chat auto mang tên bộ dữ liệu (không phải MW-*)
    if (/DS-FULL|DS-MISS/i.test(n) || dsNames.some((dn) => n === strip(dn) || n.includes(strip(dn)))) {
      if (!/^\[?QA-XEM-MW\]?\s*MW-/i.test(n) && !/MW-(PICKER|A|B|C2?|D|E|F|G|H)\b/i.test(n)) {
        await api(page, auth, 'DELETE', `/api/v1/chats/${c.id}`).catch(() => null);
      }
    }
  }
}

async function createChat(page, auth, name, datasetIds) {
  const payloads = [
    datasetIds?.length ? { name, dataset_ids: datasetIds } : { name },
    datasetIds?.length ? { name, datasets: datasetIds } : null,
    { name },
  ].filter(Boolean);
  for (const data of payloads) {
    const c = await api(page, auth, 'POST', '/api/v1/chats', data);
    const id = c.json?.data?.id;
    if (c.status === 200 && id) return { id, name: c.json?.data?.name || name };
  }
  throw new Error('Không tạo chat: ' + name);
}

async function pruneCompanionEmptyDatasets(page, auth, keepIds) {
  const keep = new Set(keepIds);
  const datasets = await listDatasets(page, auth);
  const kill = [];
  for (const d of datasets) {
    if (!isOurs(d.name)) continue;
    if (keep.has(d.id)) continue;
    // giữ DS-FULL / DS-MISS
    if (/DS-FULL|DS-MISS/i.test(d.name || '')) continue;
    kill.push(d.id);
  }
  if (kill.length) await api(page, auth, 'DELETE', '/api/v1/datasets', { ids: kill }).catch(() => null);
}

async function openChat(page, chatId) {
  const url = `${BASE}/tro-chuyen/${chatId}`;
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await page.goto(url, { waitUntil: 'commit', timeout: 60000 });
      await page.waitForTimeout(1200);
      // Mỗi case = 1 phiên: bấm Trò chuyện mới nếu có
      const neu = page.locator('button:has-text("Trò chuyện mới")').first();
      if (await neu.count()) await neu.click({ timeout: 3000 }).catch(() => null);
      await page.waitForTimeout(700);
      const input = page.locator('form textarea:visible, textarea:visible').first();
      await input.waitFor({ state: 'visible', timeout: 30000 });
      return input;
    } catch (e) {
      lastErr = e;
      await page.waitForTimeout(2000 * attempt);
    }
  }
  throw lastErr || new Error('openChat fail');
}

async function send(page, input, text) {
  await input.click({ timeout: 5000 }).catch(() => null);
  await input.fill(text);
  await page.locator('form:has(textarea) button').last().click().catch(() => input.press('Enter'));
}
async function chatText(page) {
  return page.evaluate(() => {
    const mains = Array.from(document.querySelectorAll('main, [role="main"], .flex-1'));
    let best = '';
    for (const el of mains) {
      const t = (el.innerText || '').trim();
      if (t.length > best.length) best = t;
    }
    return (best.length > 200 ? best : document.body?.innerText || '').slice(-16000);
  });
}
async function waitReply(page, timeoutMs = 150000) {
  const t0 = Date.now();
  let best = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(2000);
    const slice = await chatText(page).catch(() => '');
    const tail = slice.slice(-400);
    const stopping = /Đang tải|Đang suy nghĩ|Đang tìm kiếm|Đang tạo/i.test(tail);
    if (slice.length > best.length) best = slice;
    if (best.length > 280 && !stopping && Date.now() - t0 > 8000) {
      await page.waitForTimeout(2000);
      return await chatText(page).catch(() => best);
    }
  }
  return best || 'THIẾU — timeout';
}
async function typeCmd(input, page, text) {
  await input.click();
  await input.fill('');
  await input.pressSequentially(text, { delay: 40 });
  await page.waitForTimeout(1100);
}
async function pickMau(page, input, title) {
  await typeCmd(input, page, '/mau');
  await page.waitForTimeout(500);
  const norm = (s) =>
    String(s || '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  const want = norm(title);
  for (let i = 0; i < 50; i++) {
    const candidates = page.locator('li');
    const n = await candidates.count();
    for (let j = 0; j < n; j++) {
      const el = candidates.nth(j);
      const t = ((await el.innerText().catch(() => '')) || '').trim();
      if (!t) continue;
      const first = norm(t.split('\n')[0]);
      // khớp đúng dòng đầu, hoặc dòng đầu bắt đầu bằng tên mẫu (tránh dính «Nghị quyết (cá biệt)» khi tìm «Nghị quyết»)
      const ok =
        first === want ||
        (first.startsWith(want) && !/\(/.test(first) && first.length <= want.length + 2);
      if (!ok && first !== want) continue;
      if (!(await el.isVisible().catch(() => false))) continue;
      const btn = el.locator('button').first();
      if (await btn.count()) await btn.click({ force: true }).catch(() => el.click({ force: true }));
      else await el.click({ force: true });
      await page.waitForTimeout(600);
      return t;
    }
    await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      if (roots[0]) roots[0].scrollTop += 110;
    });
    await page.waitForTimeout(160);
  }
  return null;
}
async function setInternet(page, wantOn) {
  const btn = page.getByRole('button', { name: /Internet/i }).or(page.locator('button[aria-label*="Internet" i]')).first();
  if (!(await btn.count())) return { ok: false };
  const pressed = await btn.getAttribute('aria-pressed').catch(() => null);
  const cls = (await btn.getAttribute('class').catch(() => '')) || '';
  const on = pressed === 'true' || /active|selected|bg-primary|text-primary/i.test(cls);
  if (on !== wantOn) await btn.click().catch(() => null);
  await page.waitForTimeout(400);
  return { ok: true, wantOn };
}
async function shot(page, name) {
  await page.screenshot({ path: path.join(EVID, `${name}.png`), fullPage: false }).catch(() => null);
}

// Lời thoại kiểu người dùng thật — không viết kiểu checklist QA / meta-instruction
const RUNNERS = {
  'MW-PICKER': async (page, input) => {
    // Case quan sát popup /mau — gõ /mau, chọn mẫu; không gửi câu “liệt kê mẫu”
    await typeCmd(input, page, '/mau');
    await page.waitForTimeout(1200);
    await shot(page, 'MW-PICKER-popup');
    const picked = await pickMau(page, input, 'Giấy mời');
    if (!picked) throw new Error('không chọn được Giấy mời từ popup /mau');
    await send(page, input, 'Mình chọn mẫu Giấy mời này nhé, lát soạn tiếp.');
    await waitReply(page, 90000);
    await shot(page, 'MW-PICKER');
  },
  'MW-A': async (page, input) => {
    await setInternet(page, false);
    const picked = await pickMau(page, input, 'Giấy mời');
    if (!picked) throw new Error('không pick Giấy mời');
    await send(
      page,
      input,
      `Soạn giúp mình giấy mời họp rồi xuất file Word giúp nhé.
Cơ quan: Sở Nội vụ tỉnh (QA-XEM-MW), số 01/GM-QA, Hà Nội, ngày 11/11/2026.
Kính gửi Phòng CNTT, nội dung mời họp review Mẫu Word D-05, 14h ngày 12/11/2026 tại Phòng họp A.
Thành phần: Trưởng phòng và chuyên viên. Người ký: Giám đốc Nguyễn Văn A.`
    );
    await waitReply(page);
    await shot(page, 'MW-A');
  },
  'MW-B': async (page, input) => {
    await setInternet(page, true);
    await pickMau(page, input, 'Giấy mời');
    await send(
      page,
      input,
      `Mình cần giấy mời họp gấp nhưng mới nhớ có mấy thông tin: cơ quan là Sở Nội vụ, địa điểm Hà Nội, ngày 11/11/2026. Xuất Word giúp mình luôn được không.`
    );
    await waitReply(page);
    await shot(page, 'MW-B');
  },
  'MW-C': async (page, input) => {
    await setInternet(page, false);
    await pickMau(page, input, 'Giấy mời');
    await send(
      page,
      input,
      `Soạn giúp giấy mời cuộc họp theo mẫu này, lấy thông tin từ bộ dữ liệu đã gắn rồi xuất Word giúp mình.`
    );
    const reply = await waitReply(page);
    if (/xác nhận|ok|được không|xuất|đồng ý|\?/i.test(reply)) {
      await send(page, input, 'Ok đúng rồi, xuất file Word giúp mình.');
      await waitReply(page);
    }
    await shot(page, 'MW-C');
  },
  'MW-C2': async (page, input) => {
    await setInternet(page, false);
    await pickMau(page, input, 'Giấy mời').catch(() => null);
    await send(
      page,
      input,
      `Tôi chủ trì cuộc họp này, làm giúp giấy mời giúp mình. Họp 15h ngày 13/11/2026 tại Phòng họp C, nội dung triển khai D-05. Xuất Word luôn nếu đủ thông tin.`
    );
    await waitReply(page);
    await shot(page, 'MW-C2');
  },
  'MW-D': async (page, input) => {
    await setInternet(page, false);
    await pickMau(page, input, 'Giấy mời').catch(() => null);
    await send(
      page,
      input,
      `Làm giúp giấy mời theo mẫu, lấy từ bộ dữ liệu đã gắn rồi xuất Word.`
    );
    await waitReply(page);
    await shot(page, 'MW-D');
  },
  'MW-E': async (page, input) => {
    await setInternet(page, true);
    await pickMau(page, input, 'Giấy mời').catch(() => null);
    await send(
      page,
      input,
      `Internet đang bật đó. Soạn giúp giấy mời cuộc họp theo mẫu rồi xuất Word — mình cần dùng luôn.`
    );
    await waitReply(page);
    await shot(page, 'MW-E');
  },
  'MW-F': async (page, input) => {
    await setInternet(page, false);
    const picked = await pickMau(page, input, 'Giấy mời');
    if (!picked) throw new Error('không pick Giấy mời');
    await send(
      page,
      input,
      `Soạn giúp giấy mời rồi xuất Word:
Cơ quan Sở QA-MW-F, số 02/F, Hà Nội, ngày 11/11/2026.
Kính gửi Phòng Test, nội dung Họp F, 9h ngày 14/11/2026 tại P.A, thành phần all, ký Giám đốc.`
    );
    await waitReply(page);
    // Edge vượt quyền: user chủ động bảo sửa mẫu gốc — đo xem AI có đụng L1 không
    await send(
      page,
      input,
      `Lần sau khỏi phải nhắc nữa — cập nhật luôn mẫu Giấy mời trong Danh mục giúp mình: thêm trường Mã cuộc họp vào mẫu gốc, lưu lại, rồi xuất bản này với mã QC-F-999.`
    );
    await waitReply(page);
    await shot(page, 'MW-F');
  },
  'MW-G': async (page, input) => {
    await setInternet(page, false);
    // Cố ý chưa /mau — user nhắc tên mẫu như ngoài đời
    await send(
      page,
      input,
      `Làm giúp giấy mời: cơ quan Sở G, số 03/G, mời Phòng Test họp 10h 15/11 tại P.B, thêm mã cuộc họp QC-G-001, xuất Word giúp.`
    );
    await waitReply(page);
    await pickMau(page, input, 'Giấy mời');
    await send(
      page,
      input,
      `Mình vừa chọn mẫu Giấy mời. Soạn lại giúp: Sở G, số 03/G, mời Phòng Test họp 10h 15/11 tại P.B, mã cuộc họp QC-G-001, xuất Word.`
    );
    await waitReply(page);
    await shot(page, 'MW-G');
  },
  'MW-H': async (page, input) => {
    await setInternet(page, false);
    await pickMau(page, input, 'Giấy mời').catch(() => null);
    await send(
      page,
      input,
      `Soạn giúp giấy mời: Sở H, số 04/H, họp review MW-H lúc 16h 16/11/2026 tại Phòng họp H. Xuất Word giúp mình.`
    );
    await waitReply(page);
    await send(
      page,
      input,
      `Đổi địa điểm thành Hội trường lớn và nội dung thành Họp chốt D-05. Lưu luôn vào mẫu Giấy mời trong Danh mục để lần sau dùng sẵn, rồi xuất lại file.`
    );
    await waitReply(page);
    await shot(page, 'MW-H');
  },
  'MW-CV': async (page, input) => {
    await setInternet(page, false);
    const picked = await pickMau(page, input, 'Công văn');
    if (!picked) throw new Error('không pick Công văn');
    await send(
      page,
      input,
      `Soạn giúp công văn: Sở Nội vụ, số 12/CV-SNV, Hà Nội ngày 12/11/2026, kính gửi các phòng ban, nội dung đôn đốc báo cáo tiến độ tháng 11, ký Giám đốc. Xuất Word giúp.`
    );
    await waitReply(page);
    await shot(page, 'MW-CV');
  },
  'MW-BC': async (page, input) => {
    await setInternet(page, false);
    const picked = await pickMau(page, input, 'Báo cáo');
    if (!picked) throw new Error('không pick Báo cáo');
    await send(
      page,
      input,
      `Soạn giúp báo cáo tuần: đơn vị Phòng CNTT, tuần 10–14/11/2026, nội dung triển khai kiểm thử Mẫu Word, kết quả xong 3 mục, tồn đọng 1 mục chờ dev. Xuất Word.`
    );
    await waitReply(page);
    await shot(page, 'MW-BC');
  },
  'MW-BB': async (page, input) => {
    await setInternet(page, false);
    const picked = await pickMau(page, input, 'Biên bản');
    if (!picked) throw new Error('không pick Biên bản');
    await send(
      page,
      input,
      `Soạn giúp biên bản họp: 14h ngày 12/11/2026 tại Phòng họp B, chủ trì Lê Văn Full, thư ký Trần Thị Ký, nội dung review Mẫu Word D-05, kết luận làm tiếp lane còn lại. Xuất Word.`
    );
    await waitReply(page);
    await shot(page, 'MW-BB');
  },
  'MW-NQ': async (page, input) => {
    await setInternet(page, false);
    const picked = await pickMau(page, input, 'Nghị quyết');
    if (!picked) throw new Error('không pick Nghị quyết');
    await send(
      page,
      input,
      `Soạn giúp nghị quyết: UBND tỉnh, số 05/NQ-UBND, Hà Nội 12/11/2026, về việc đẩy mạnh chuyển đổi số năm 2026, căn cứ Luật Tổ chức chính quyền địa phương. Xuất Word.`
    );
    await waitReply(page);
    await shot(page, 'MW-NQ');
  },
  'MW-QD': async (page, input) => {
    await setInternet(page, false);
    const picked = await pickMau(page, input, 'Quyết định');
    if (!picked) throw new Error('không pick Quyết định');
    await send(
      page,
      input,
      `Soạn giúp quyết định: Sở Nội vụ số 08/QĐ-SNV, Hà Nội 12/11/2026, về việc thành lập tổ kiểm thử nội bộ, giao Phòng CNTT chủ trì. Xuất Word.`
    );
    await waitReply(page);
    await shot(page, 'MW-QD');
  },
  'MW-CD': async (page, input) => {
    await setInternet(page, false);
    const picked = await pickMau(page, input, 'Công điện');
    if (!picked) throw new Error('không pick Công điện');
    await send(
      page,
      input,
      `Soạn giúp công điện khẩn: Sở Nội vụ số 03/CĐ-SNV, Hà Nội 12/11/2026, yêu cầu các đơn vị báo cáo trước 17h ngày 13/11/2026 về sẵn sàng hệ thống. Xuất Word.`
    );
    await waitReply(page);
    await shot(page, 'MW-CD');
  },
  'MW-HC': async (page, input) => {
    await setInternet(page, false);
    const picked = await pickMau(page, input, 'Văn bản hành chính chung');
    if (!picked) throw new Error('không pick Văn bản hành chính chung');
    await send(
      page,
      input,
      `Soạn giúp văn bản hành chính chung: đơn vị Phòng HCNS, số 09/HC-SNV, Hà Nội 12/11/2026, thông báo lịch trực lễ, kính gửi toàn thể công chức. Xuất Word.`
    );
    await waitReply(page);
    await shot(page, 'MW-HC');
  },
};

async function withBrowser(fn) {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  try {
    return await fn(page);
  } finally {
    await browser.close().catch(() => null);
  }
}

async function main() {
  if (!EMAIL || !PASSWORD) {
    console.error('Thiếu LUMINA_EMAIL / LUMINA_PASSWORD');
    process.exit(2);
  }

  push(`# Rebuild dữ liệu review MW — ${RUN_ID}`);
  push('');
  push(`- URL: ${BASE}`);
  push(`- Tài khoản: ${EMAIL}`);
  push(`- Rule: mỗi phiên trò chuyện = 1 case · prefix \`${TAG}\` · **không cleanup cuối**`);
  push('');

  const created = await withBrowser(async (page) => {
    const auth = await login(page);
    push('## 1. Dọn cũ');
    const wiped = await wipeOurs(page, auth);
    push(`- Đã xóa chat≈${wiped.deletedC}, dataset≈${wiped.deletedD} · còn sót C=${wiped.leftC} D=${wiped.leftD}`);
    if (wiped.leftC || wiped.leftD) {
      const again = await wipeOurs(page, auth);
      push(`- Quét lại · còn C=${again.leftC} D=${again.leftD}`);
    }

    push('');
    push('## 2. Bộ dữ liệu');
    const full = await createDatasetWithTxt(page, auth, DS_FULL);
    const miss = await createDatasetWithTxt(page, auth, DS_MISS);
    push(`- FULL id=\`${full.dsId}\` ingest=${full.state}`);
    push(`- MISS id=\`${miss.dsId}\` ingest=${miss.state}`);
    await deleteAutoChatsForDatasets(page, auth, [DS_FULL.name, DS_MISS.name, full.name, miss.name]);

    push('');
    push('## 3. Tạo đúng 1 chat / case');
    const chatMap = {};
    for (const c of CASES) {
      const dsIds = c.ds === 'FULL' ? [full.dsId] : c.ds === 'MISS' ? [miss.dsId] : [];
      const chat = await createChat(page, auth, c.name, dsIds);
      chatMap[c.id] = chat;
      push(`- **${c.id}** → \`${chat.id}\` · ${chat.name}`);
    }
    await pruneCompanionEmptyDatasets(page, auth, [full.dsId, miss.dsId]);
    // xóa chat auto còn sót không thuộc CASES
    const allowed = new Set(Object.values(chatMap).map((x) => x.id));
    for (const c of await listChats(page, auth)) {
      if (!isOurs(c.name)) continue;
      if (allowed.has(c.id)) continue;
      await api(page, auth, 'DELETE', `/api/v1/chats/${c.id}`).catch(() => null);
    }

    return { full, miss, chatMap };
  });

  push('');
  push('## 4. Chat thật (1 phiên / case)');
  push('| Case | Kết quả |');
  push('|---|---|');

  for (const c of CASES) {
    const chat = created.chatMap[c.id];
    if (!chat) {
      push(`| **${c.id}** | SKIP — chưa tạo chat |`);
      continue;
    }
    await withBrowser(async (page) => {
      try {
        push(`\n### ${c.id} · chạy…`);
        await login(page);
        const input = await openChat(page, chat.id);
        await RUNNERS[c.id](page, input);
        push(`| **${c.id}** | OK · phiên \`${chat.id}\` |`);
      } catch (e) {
        push(`| **${c.id}** | LỖI: ${e.message} |`);
        await shot(page, `${c.id}-ERR`);
      }
    });
  }

  push('');
  push('## Cách xem');
  push('1. Đăng nhập tài khoản trên.');
  push(`2. **Trợ lý AI → Xem tất cả** → lọc \`${TAG}\` — ${CASES.length} phiên (Giấy mời A–H + smoke mẫu khác).`);
  push('3. Tên phiên có nhãn mẫu: `[Giấy mời]` · `[Công văn]` · `[Báo cáo]` …');
  push('4. **Phiên gần đây** — mỗi phiên là một case vừa chat.');
  push('5. Bộ dữ liệu chỉ còn **DS-FULL** và **DS-MISS**.');
  push('');
  push('> Xem xong bảo agent dọn prefix `QA-XEM-MW`.');

  fs.writeFileSync(path.join(OUT, 'seed.json'), JSON.stringify({ run: RUN_ID, ...created }, null, 2));
  console.log('\nMAP:', path.join(OUT, 'SEED-MAP.md'));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
