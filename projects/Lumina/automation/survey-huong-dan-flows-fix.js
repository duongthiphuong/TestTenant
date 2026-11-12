'use strict';
/**
 * Hoàn tất khảo sát luồng tạo thật — selector đúng ID.
 * Scope: /nhom · /thu-muc · /tro-chuyen. Cleanup QA-AUTOTEST-HD*.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_EMAIL || 'quantriqctech@gmail.com';
const PASSWORD = process.env.LUMINA_PASSWORD || '1q2w3E*';
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, '..', 'results', `hd-flows-${RUN_ID}`);
const PREFIX = `QA-AUTOTEST-HD-${Date.now()}`;

fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const log = [];
const push = (k, v) => {
  log.push(`### ${k}\n${typeof v === 'string' ? v : JSON.stringify(v, null, 2)}\n`);
  console.log(`[${k}]`, typeof v === 'string' ? v.slice(0, 180) : JSON.stringify(v).slice(0, 180));
};

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, 'evidence', `${name}.png`), fullPage: true }).catch(() => null);
}

async function bodyHead(page, n = 1800) {
  return (await page.locator('body').innerText()).replace(/\n{3,}/g, '\n\n').slice(0, n);
}

async function login(page) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByTestId('auth-email').fill(EMAIL);
  await page.getByTestId('auth-password').fill(PASSWORD);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 30000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2000);
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  // đóng banner phiên bản nếu có
  const close = page.getByRole('button', { name: /^Đóng$/i }).first();
  if (await close.isVisible().catch(() => false)) await close.click().catch(() => null);
  push('login', { url: page.url(), ok: /tro-chuyen|trang-chu|thu-muc/i.test(page.url()) });
}

async function authHeader(page) {
  const raw = await page.evaluate(() => {
    for (const store of [localStorage, sessionStorage]) {
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        const v = store.getItem(k) || '';
        if (/token|jwt|access/i.test(k) && v.length > 20) return v;
      }
    }
    // cookie fallback via document — token đôi khi chỉ trong cookie, API dùng cookie session
    return '';
  });
  // lấy từ response storage của app: thử cookie token
  const cookies = await page.context().cookies();
  const tokCookie = cookies.find((c) => /token|access|auth/i.test(c.name));
  const v = raw || tokCookie?.value || '';
  if (!v) return '';
  return v.startsWith('Bearer') ? v : `Bearer ${v}`;
}

async function api(page, auth, method, urlPath, data) {
  const opts = { headers: {} };
  if (auth) opts.headers.Authorization = auth;
  if (data !== undefined) {
    opts.data = data;
    opts.headers['Content-Type'] = 'application/json';
  }
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status(), json };
}

async function flowGroup(page, auth) {
  await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  await shot(page, 'g1_list');
  push('group_list', await bodyHead(page, 900));

  await page.getByRole('button', { name: /Tạo nhóm/i }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#new-team-name').fill(`${PREFIX}-NHOM`);
  await shot(page, 'g2_dialog_filled');
  await page.getByRole('dialog').getByRole('button', { name: /^Tạo$/ }).click();
  await page.waitForTimeout(2500);
  await shot(page, 'g3_after_create');
  const after = await bodyHead(page, 1200);
  const appeared = after.includes(`${PREFIX}-NHOM`);
  push('group_create', { appeared, afterHead: after });

  // dọn
  const teams = await api(page, auth, 'GET', '/api/v1/teams?page=1&page_size=100');
  const arr = Array.isArray(teams.json?.data) ? teams.json.data : teams.json?.data?.teams || teams.json?.data?.items || [];
  const mine = arr.filter((t) => (t.name || '').includes(PREFIX));
  push('group_api', { status: teams.status, mine: mine.map((t) => ({ id: t.id, name: t.name })) });
  for (const t of mine) {
    const del = await api(page, auth, 'DELETE', `/api/v1/teams/${t.id}`);
    push('group_cleanup', { id: t.id, status: del.status });
  }
  // nếu API không thấy nhưng UI còn — thử xóa UI (không bắt buộc)
}

async function flowDataset(page, auth) {
  await page.goto(`${BASE}/thu-muc`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  await shot(page, 'd1_list');

  await page.getByRole('button', { name: /Tạo bộ dữ liệu/i }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#ds-name').fill(`${PREFIX}-DS`);
  await page.locator('#ds-desc').fill('Bộ dữ liệu demo hướng dẫn video').catch(() => null);
  // giữ Phạm vi Cá nhân mặc định; giữ Loại thực thể mặc định
  // bỏ tick auto tạo AI để video 3 tách riêng (nếu đang tick)
  const auto = page.getByRole('dialog').getByText(/Tự động tạo Trợ lý AI mặc định/i);
  // không bắt buộc bỏ tick — ghi nhận trạng thái
  await shot(page, 'd2_dialog_filled');
  await page.getByRole('dialog').getByRole('button', { name: /^Tạo$/ }).click();
  await page.waitForURL(/\/thu-muc\/[a-f0-9-]+/i, { timeout: 25000 }).catch(() => null);
  await page.waitForTimeout(2000);
  await shot(page, 'd3_detail');
  const detailUrl = page.url();
  push('dataset_create', { detailUrl, body: await bodyHead(page, 1200) });

  // Nếu chưa vào detail — tìm card
  if (!/\/thu-muc\/[a-f0-9]/i.test(detailUrl)) {
    const card = page.getByText(new RegExp(PREFIX + '-DS')).first();
    if (await card.count()) {
      await card.click();
      await page.waitForTimeout(2000);
      await shot(page, 'd3b_detail_via_card');
    }
  }

  // quan sát vùng upload
  push('dataset_detail_ui', await bodyHead(page, 2000));

  // formats / upload hints
  const formatsVisible = await page
    .locator('body')
    .innerText()
    .then((t) => {
      const hits = t.match(/(pdf|docx?|xlsx?|pptx?|txt|png|jpe?g|csv|md)[^\n]{0,60}/gi) || [];
      return [...new Set(hits)].slice(0, 25);
    });
  push('dataset_format_hints', formatsVisible);

  // upload
  const demo = path.join(OUT, 'demo-hd.txt');
  fs.writeFileSync(
    demo,
    'Tài liệu demo hướng dẫn Lumina\nCông ty: QC Technology\nMã bí mật demo: HD-SECRET-2026\nĐịa chỉ: Hà Nội\n',
    'utf8',
  );
  const fileInput = page.locator('input[type="file"]').first();
  let uploaded = false;
  if (await fileInput.count()) {
    await fileInput.setInputFiles(demo);
    uploaded = true;
  } else {
    const zone = page.getByText(/Kéo thả|Tải lên tài liệu|Chưa có tài liệu|Thêm tài liệu/i).first();
    if (await zone.count()) {
      const [chooser] = await Promise.all([
        page.waitForEvent('filechooser', { timeout: 10000 }).catch(() => null),
        zone.click(),
      ]);
      if (chooser) {
        await chooser.setFiles(demo);
        uploaded = true;
      }
    }
  }
  await page.waitForTimeout(4000);
  await shot(page, 'd4_after_upload');

  let status = '';
  for (let i = 0; i < 45; i++) {
    const t = await page.locator('body').innerText();
    const m = t.match(/Sẵn sàng|Đang phân tích|Đang xử lý|Lỗi|DONE|PENDING|FAIL/i);
    status = m ? m[0] : '';
    if (/Sẵn sàng|DONE/i.test(status) || t.includes('demo-hd') || t.includes('HD-SECRET')) break;
    await page.waitForTimeout(3000);
  }
  await shot(page, 'd5_status');
  push('dataset_upload', { uploaded, status, url: page.url(), body: await bodyHead(page, 1500) });

  // lấy ds id
  let dsId = (page.url().match(/\/thu-muc\/([a-f0-9-]+)/i) || [])[1] || '';
  if (!dsId) {
    const list = await api(page, auth, 'GET', '/api/v1/datasets?page=1&page_size=100');
    const arr = Array.isArray(list.json?.data) ? list.json.data : list.json?.data?.datasets || [];
    const hit = arr.find((d) => (d.name || '').includes(PREFIX));
    dsId = hit?.id || '';
  }
  return { dsId, dsName: `${PREFIX}-DS` };
}

async function flowAssistant(page, auth, ds) {
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  await shot(page, 'a1_list');

  await page.getByRole('button', { name: /Tạo trợ lý AI/i }).first().click();
  await page.waitForTimeout(1000);
  await page.locator('#chat-name').fill(`${PREFIX}-AI`);

  // chọn bộ dữ liệu vừa tạo (hoặc DS-FULL nếu chưa có)
  const searchDs = page.getByRole('dialog').getByPlaceholder(/Tìm kiếm bộ dữ liệu/i);
  if (await searchDs.count()) {
    await searchDs.fill(PREFIX);
    await page.waitForTimeout(800);
  }
  const targetLabel = page.getByRole('dialog').getByText(new RegExp(PREFIX + '-DS')).first();
  let linked = false;
  if (await targetLabel.count()) {
    await targetLabel.click();
    linked = true;
  } else {
    // fallback gắn DS-FULL có sẵn để vẫn khảo sát Q&A
    const fallback = page.getByRole('dialog').getByText(/DS-FULL/i).first();
    if (await fallback.count()) {
      await fallback.click();
      linked = true;
      push('assistant_dataset_fallback', 'Dùng DS-FULL vì bộ demo chưa thấy trong danh sách');
    }
  }
  await shot(page, 'a2_dialog_filled');
  await page.getByRole('dialog').getByRole('button', { name: /^Tạo$/ }).click();
  await page.waitForTimeout(3000);
  await shot(page, 'a3_after_create');
  push('assistant_create', { linked, url: page.url(), body: await bodyHead(page, 1200) });

  // mở chat nếu chưa
  if (!/\/tro-chuyen\/[a-f0-9]/i.test(page.url())) {
    const card = page.getByText(`${PREFIX}-AI`).first();
    if (await card.count()) {
      await card.click();
      await page.waitForTimeout(2500);
    }
  }
  await shot(page, 'a4_chat');
  push('assistant_chat_ui', await bodyHead(page, 1800));

  // hỏi đáp
  const q = linked && (await page.locator('body').innerText()).includes('DS-FULL')
    ? 'Cuộc họp do ai chủ trì?'
    : 'Mã bí mật demo trong tài liệu là gì?';
  const input = page.locator('textarea').last();
  let answer = '';
  if (await input.count()) {
    await input.fill(q);
    await page.keyboard.press('Enter');
    for (let i = 0; i < 50; i++) {
      await page.waitForTimeout(2500);
      const t = await page.locator('body').innerText();
      if (/HD-SECRET-2026|Lê Văn Full|Chủ trì/i.test(t) || (t.includes(q) && t.length > q.length + 100)) {
        const idx = t.indexOf(q);
        answer = t.slice(idx, idx + 900);
        break;
      }
    }
  }
  await shot(page, 'a5_qa');
  push('assistant_qa', { q, answer });
}

async function cleanup(page, auth) {
  try {
    const chats = await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100');
    const list = chats.json?.data?.chats || chats.json?.data || [];
    for (const c of Array.isArray(list) ? list : []) {
      if ((c.name || '').includes(PREFIX)) {
        const r = await api(page, auth, 'DELETE', `/api/v1/chats/${c.id}`);
        push('cleanup_chat', { name: c.name, status: r.status });
      }
    }
  } catch (e) {
    push('cleanup_chat_err', String(e.message || e));
  }
  try {
    const ds = await api(page, auth, 'GET', '/api/v1/datasets?page=1&page_size=100');
    const list = Array.isArray(ds.json?.data) ? ds.json.data : ds.json?.data?.datasets || [];
    const ids = list.filter((d) => (d.name || '').includes(PREFIX)).map((d) => d.id);
    if (ids.length) {
      const r = await api(page, auth, 'DELETE', '/api/v1/datasets', { ids });
      push('cleanup_ds', { ids, status: r.status });
    }
  } catch (e) {
    push('cleanup_ds_err', String(e.message || e));
  }
  try {
    const teams = await api(page, auth, 'GET', '/api/v1/teams?page=1&page_size=100');
    const arr = Array.isArray(teams.json?.data) ? teams.json.data : teams.json?.data?.teams || [];
    for (const t of arr) {
      if ((t.name || '').includes(PREFIX)) {
        const r = await api(page, auth, 'DELETE', `/api/v1/teams/${t.id}`);
        push('cleanup_team', { name: t.name, status: r.status });
      }
    }
  } catch (e) {
    push('cleanup_team_err', String(e.message || e));
  }
}

(async () => {
  push('env', { BASE, PREFIX, RUN_ID, time: new Date().toISOString() });
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await login(page);
    const auth = await authHeader(page);
    push('auth', { hasAuth: !!auth });
    await flowGroup(page, auth);
    const ds = await flowDataset(page, auth);
    await flowAssistant(page, auth, ds);
    await cleanup(page, auth);
  } catch (e) {
    push('FATAL', String(e.stack || e));
    await shot(page, 'fatal');
  } finally {
    fs.writeFileSync(path.join(OUT, 'FLOWS.md'), [`# Flows survey`, ...log].join('\n'), 'utf8');
    console.log('OUT', OUT);
    await browser.close();
  }
})();
