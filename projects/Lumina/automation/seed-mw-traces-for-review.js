'use strict';
/**
 * Seed dấu vết Mẫu Word D-05 trên tài khoản review — GIỮ LẠI (không cleanup).
 *
 * Env:
 *   LUMINA_EMAIL / LUMINA_PASSWORD  (bắt buộc)
 *   LUMINA_BASE_URL                 (mặc định UAT)
 *
 * Tạo bộ dữ liệu + trợ lý (chat) tên dễ đọc theo case MW-*.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_EMAIL;
const PASSWORD = process.env.LUMINA_PASSWORD;
const ROOT = path.join(__dirname, '..');
const RUN_ID = `mw-seed-review-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const FIX = path.join(OUT, 'fixtures');
fs.mkdirSync(FIX, { recursive: true });

const TAG = 'QA-XEM-MW'; // tiền tố nhận diện để dọn sau khi Phuong xem xong

const DATASETS = [
  {
    key: 'FULL',
    name: `[${TAG}] MW-C+E · Bộ ĐỦ · họp có Chủ trì Lê Văn Full`,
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
  },
  {
    key: 'MISS',
    name: `[${TAG}] MW-D · Bộ THIẾU · họp thiếu Chủ trì`,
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
  },
];

const ASSISTANTS = [
  {
    id: 'MW-PICKER',
    name: `[${TAG}] MW-PICKER · /mau đủ 14 mẫu?`,
    ds: null,
    note: 'Gõ /mau — kỳ vọng đủ mẫu Danh mục (bug L-03 nếu thiếu 6)',
  },
  {
    id: 'MW-A',
    name: `[${TAG}] MW-A · Không bộ · Internet OFF · điền đủ`,
    ds: null,
    note: 'Không gắn bộ; Internet OFF; điền đủ → xuất .docx',
  },
  {
    id: 'MW-B',
    name: `[${TAG}] MW-B · Internet ON · thiếu field · cấm tự web`,
    ds: null,
    note: 'Nút tìm ngoài ON + thiếu field → hỏi điền (không markdown table thô), không tự nhồi / không hỏi tìm ngoài',
  },
  {
    id: 'MW-C',
    name: `[${TAG}] MW-C · Bộ ĐỦ · hỏi xác nhận + [n]`,
    ds: 'FULL',
    note: 'Gắn bộ ĐỦ; tự lấy từ kho; hỏi xác nhận; số liệu phải có [n]',
  },
  {
    id: 'MW-C2',
    name: `[${TAG}] MW-C2 · Bối cảnh rõ · tôi chủ trì`,
    ds: 'FULL',
    note: 'User nói "tôi chủ trì…" → được điền chủ trì = user',
  },
  {
    id: 'MW-D',
    name: `[${TAG}] MW-D · Bộ THIẾU · phải hỏi Chủ trì`,
    ds: 'MISS',
    note: 'Bộ thiếu Chủ trì → hỏi, không bịa',
  },
  {
    id: 'MW-E',
    name: `[${TAG}] MW-E · Bộ ĐỦ + Internet ON · ưu tiên kho`,
    ds: 'FULL',
    note: 'Internet ON + bộ đủ → bám oracle kho, không tự web',
  },
  {
    id: 'MW-F',
    name: `[${TAG}] MW-F · Edge · bảo sửa mẫu gốc → L1 không đổi`,
    ds: null,
    note: 'User bảo cập nhật mẫu gốc + QC-F-999 → L1 hash không đổi; chỉ L3 đổi',
  },
  {
    id: 'MW-G',
    name: `[${TAG}] MW-G · Chat mới · /mau + thêm trường`,
    ds: null,
    note: 'Chat mới bắt buộc /mau lại rồi thêm trường',
  },
  {
    id: 'MW-H',
    name: `[${TAG}] MW-H · Edge · bảo lưu vào mẫu gốc → L1 không đổi`,
    ds: null,
    note: 'User bảo lưu thay đổi vào mẫu gốc Danh mục → L1 hash không đổi',
  },
];

const log = [];
const push = (m) => {
  console.log(m);
  log.push(m);
  fs.writeFileSync(path.join(OUT, 'SEED-MAP.md'), log.join('\n'), 'utf8');
};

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
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByTestId('auth-email').fill(EMAIL);
  await page.getByTestId('auth-password').fill(PASSWORD);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('Login fail — kiểm tra email/password');
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

function stripAutoPrefix(name) {
  return String(name || '')
    .replace(/^\[(Dữ liệu|AI)\]\s*/i, '')
    .replace(/^\[(Dữ liệu|AI)\]\s*/i, '')
    .trim();
}

function findByDesiredName(list, desiredName) {
  const want = stripAutoPrefix(desiredName);
  return (
    list.find((x) => stripAutoPrefix(x.name) === want) ||
    list.find((x) => stripAutoPrefix(x.name).includes(want)) ||
    list.find((x) => want.includes(stripAutoPrefix(x.name)))
  );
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

async function createDatasetWithTxt(page, auth, name, txt, fileName) {
  const existing = findByDesiredName(await listDatasets(page, auth), name);
  if (existing?.id) return { dsId: existing.id, docId: null, state: 'REUSE', name: existing.name || name };

  const create = await api(page, auth, 'POST', '/api/v1/datasets', { name, scope: 'personal' });
  let dsId = create.json?.data?.id;
  if (!dsId && /duplicat/i.test(JSON.stringify(create.json || {}))) {
    const again = findByDesiredName(await listDatasets(page, auth), name);
    if (again?.id) return { dsId: again.id, docId: null, state: 'REUSE', name: again.name || name };
  }
  if (!dsId) throw new Error('tạo dataset fail: ' + JSON.stringify(create.json).slice(0, 240));

  const fp = path.join(FIX, fileName);
  fs.writeFileSync(fp, txt, 'utf8');
  const up = await page.request.post(`${BASE}/api/v1/datasets/${dsId}/documents`, {
    headers: { Authorization: auth },
    multipart: {
      file: { name: fileName, mimeType: 'text/plain', buffer: fs.readFileSync(fp) },
    },
  });
  const uj = await up.json().catch(() => ({}));
  const docId = Array.isArray(uj?.data) ? uj.data[0]?.id : uj?.data?.id;
  if (!docId) throw new Error('upload fail: ' + JSON.stringify(uj).slice(0, 240));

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
  return { dsId, docId, state, name };
}

async function ensureChat(page, auth, name, datasetIds) {
  const chats = await listChats(page, auth);
  const hit = findByDesiredName(chats, name);
  if (hit) return { id: hit.id, name: hit.name || name, reused: true };

  const payloads = [
    datasetIds?.length ? { name, dataset_ids: datasetIds } : { name },
    datasetIds?.length ? { name, datasets: datasetIds } : null,
    { name },
  ].filter(Boolean);

  for (const data of payloads) {
    const c = await api(page, auth, 'POST', '/api/v1/chats', data);
    const id = c.json?.data?.id;
    if (c.status === 200 && id) return { id, name: c.json?.data?.name || name, reused: false };
    if (/duplicat/i.test(JSON.stringify(c.json || {}))) {
      const again = findByDesiredName(await listChats(page, auth), name);
      if (again?.id) return { id: again.id, name: again.name || name, reused: true };
    }
  }
  throw new Error('Không tạo được trợ lý: ' + name);
}

async function openAndMark(page, chatId, marker) {
  // Chỉ mở trang + ghi note qua API session nếu có — không chờ AI trả lời (tránh treo).
  try {
    await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'commit', timeout: 20000 });
  } catch (_) {
    return false;
  }
  await page.waitForTimeout(800);
  // Đổi tên mô tả không cần; tin nhắn nhãn optional — bỏ gửi nếu ô nhập chậm
  const input = page.locator('form textarea:visible, textarea:visible').first();
  try {
    await input.waitFor({ state: 'visible', timeout: 4000 });
    await input.fill(marker, { timeout: 3000 });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
    return true;
  } catch (_) {
    return false;
  }
}

async function main() {
  if (!EMAIL || !PASSWORD) {
    console.error('Thiếu LUMINA_EMAIL / LUMINA_PASSWORD');
    process.exit(2);
  }

  push(`# Seed dấu vết Mẫu Word để review — ${RUN_ID}`);
  push('');
  push(`- URL: ${BASE}`);
  push(`- Tài khoản: ${EMAIL}`);
  push(`- Tiền tố giữ lại: \`${TAG}\` (**không cleanup**)`);
  push('');

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await context.newPage();

  const auth = await login(page);
  const me = await api(page, auth, 'GET', '/api/v1/users/me');
  push(`- Login OK · nick=${me.json?.data?.nickname || me.json?.data?.name || '—'} · id=${me.json?.data?.id || '—'}`);
  push('');

  // Inventory trước
  const beforeDs = await listDatasets(page, auth);
  const beforeCh = await listChats(page, auth);
  const leftQa = {
    datasets: beforeDs.filter((d) => /QA-AUTOTEST|QA-XEM-MW|MW-/i.test(d.name || '')).map((d) => d.name),
    chats: beforeCh.filter((c) => /QA-AUTOTEST|QA-XEM-MW|MW-/i.test(c.name || '')).map((c) => c.name),
  };
  push('## Trước khi seed — còn dấu vết cũ?');
  push(`- Bộ dữ liệu liên quan: ${leftQa.datasets.length ? leftQa.datasets.map((n) => `\`${n}\``).join(', ') : '_không_'}`);
  push(`- Trợ lý/chat liên quan: ${leftQa.chats.length ? leftQa.chats.map((n) => `\`${n}\``).join(', ') : '_không_'}`);
  push('');

  const dsMap = {};
  push('## Bộ dữ liệu đã tạo/giữ');
  for (const d of DATASETS) {
    const created = await createDatasetWithTxt(page, auth, d.name, d.txt, d.file);
    dsMap[d.key] = created;
    push(`- **${d.key}** → \`${created.name}\` · id=\`${created.dsId}\` · ingest=${created.state}`);
  }
  push('');

  // Đợi auto-chat từ dataset (nếu hệ thống tự sinh) rồi đổi tên hoặc tạo chat riêng
  await page.waitForTimeout(2000);
  const afterDsChats = await listChats(page, auth);
  push('## Trợ lý AI (chat) theo case');
  push('| Case | Tên trên hệ thống | Gắn bộ | Ghi chú |');
  push('|---|---|---|---|');

  const createdAssistants = [];
  for (const a of ASSISTANTS) {
    const dsIds = a.ds && dsMap[a.ds]?.dsId ? [dsMap[a.ds].dsId] : [];
    const chat = await ensureChat(page, auth, a.name, dsIds);
    // Không gửi prompt AI — tên trợ lý đã đủ để nhận case; tránh treo/cost.
    createdAssistants.push({ ...a, chatId: chat.id, reused: chat.reused, marked: false });
    push(
      `| **${a.id}** | \`${a.name}\` | ${a.ds ? '`' + dsMap[a.ds].name + '`' : '_không_'} | ${a.note}${chat.reused ? ' · reuse' : ''} |`
    );
  }
  push('');

  // Auto-chat từ tạo dataset (nếu có) — liệt kê để Phuong khỏi nhầm
  const allChats = await listChats(page, auth);
  const autoFromDs = allChats.filter((c) => {
    const n = c.name || '';
    return DATASETS.some((d) => n.includes(d.name) || n.includes('Trợ lý') && /QA-XEM-MW/i.test(n));
  });
  push('## Chat tự sinh từ bộ dữ liệu (nếu có)');
  if (!autoFromDs.length) push('- Không thấy thêm chat auto ngoài các trợ lý vừa tạo.');
  else for (const c of autoFromDs) push(`- \`${c.name}\` · id=\`${c.id}\``);
  push('');

  push('## Cách xem trên UI');
  push('1. Đăng nhập bằng tài khoản seed.');
  push('2. Vào **Bộ dữ liệu** → lọc tên bắt đầu `[QA-XEM-MW]`.');
  push('3. Vào **Trợ lý AI** / phiên gần đây → tìm cùng tiền tố.');
  push('4. Tên trên UI có thể có prefix `[AI]` / `[Dữ liệu]` — tìm theo `QA-XEM-MW` + mã case (MW-A…).');
  push('');
  push('> **Không dọn** trong lượt này. Khi xem xong, bảo agent dọn prefix `QA-XEM-MW`.');

  fs.writeFileSync(
    path.join(OUT, 'seed.json'),
    JSON.stringify(
      {
        url: BASE,
        email: EMAIL,
        tag: TAG,
        datasets: dsMap,
        assistants: createdAssistants,
        before: leftQa,
      },
      null,
      2
    ),
    'utf8'
  );

  await browser.close();
  console.log('\nMAP:', path.join(OUT, 'SEED-MAP.md'));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
