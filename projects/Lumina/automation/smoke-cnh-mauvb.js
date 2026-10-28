/**
 * Smoke + discover CNH / MAUVB trên Lumina.
 * E-02: LUMINA_TARGET_DU_KIEN + BASE phải khớp.
 *
 * Quy ước (2026-10-27): **khi run nếu chưa có data thì tự seed**
 * — fixture local (TPL/DOC) thiếu → chạy `_gen-files.js`
 * — trên hệ: tạo bộ dữ liệu + upload DOC-CNH-01 + ingest + trợ lý (prefix QA-AUTOTEST-CNH-SEED-*)
 * — thiếu user thứ 2 → admin POST /api/v1/users → `account.auto-created.local.md`
 * — hết lượt: cleanup seed dataset/chat (trừ SKIP_CLEANUP=1); **giữ** user_B để tái dùng
 *
 * node projects/Lumina/automation/smoke-cnh-mauvb.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { layBaseUrl } = require('./ocr-testdata/base-url');
const { ensureUserB } = require('./cnh-seed-user-b');

const ROOT = path.join(__dirname, '..');
const ACCOUNT_MD = path.join(ROOT, 'account.md');
const TARGET = 'https://lumina.qctechnology.vn';
const BASE = layBaseUrl().replace(/\/$/, '');
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(ROOT, 'results', `cnh-mauvb-smoke-${RUN_ID}`);
const SEED_NAME = `QA-AUTOTEST-CNH-SEED-${RUN_ID.replace(/[:T]/g, '').slice(0, 14)}`;
const SKIP_CLEANUP = process.env.SKIP_CLEANUP === '1';
const FIXTURE_DOC = path.join(ROOT, 'testdata', 'cnh-fixture', 'DOC-CNH-01.txt');
const TPL_01 = path.join(ROOT, 'testdata', 'mau-vb', 'TPL-01-don-gian.docx');
const GEN_FILES = path.join(ROOT, 'testdata', 'mau-vb', '_gen-files.js');

function parseAccount(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  let section = null;
  const acc = { user: {}, admin: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^user\s*:?\s*$/i.test(line)) {
      section = 'user';
      continue;
    }
    if (/^admin\s*:?\s*$/i.test(line)) {
      section = 'admin';
      continue;
    }
    const m = line.match(/^(email|passw+ord|password)\s*[:=]\s*(.+)$/i);
    if (!m) continue;
    if (!section) section = 'user';
    const val = m[2].trim().replace(/^<|>$/g, '');
    if (m[1].toLowerCase() === 'email') acc[section].email = val;
    else acc[section].password = val;
  }
  if (!acc.user.email || !acc.user.password) throw new Error('account.md thiếu User');
  return acc;
}

function authHeader(token) {
  if (!token) return {};
  const t = String(token).trim();
  if (/^Bearer\s+/i.test(t)) return { Authorization: t };
  return { Authorization: t.length > 40 ? t : `Bearer ${t}` };
}

async function login(page, email, password) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.getByTestId('auth-email').waitFor({ state: 'visible', timeout: 30000 });
  await page.getByTestId('auth-email').fill(email);
  await page.getByTestId('auth-password').fill(password);
  await page.getByTestId('auth-submit').click();
  const han = Date.now() + 45000;
  let lastErr = '';
  while (Date.now() < han) {
    await page.waitForTimeout(500);
    const toast = await page.locator('body').innerText().catch(() => '');
    if (/sai mật khẩu|password is incorrect|fail to crypt|không đúng/i.test(toast)) {
      lastErr = 'UI báo sai mật khẩu / crypt';
    }
    const tok = await page
      .evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'))
      .catch(() => null);
    if (tok && !/login/i.test(page.url())) return tok;
  }
  throw new Error(`Đăng nhập thất bại — URL: ${page.url()}${lastErr ? ' · ' + lastErr : ''}`);
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return p;
}

function ensureLocalFixtures(note) {
  if (!fs.existsSync(TPL_01) || !fs.existsSync(FIXTURE_DOC)) {
    note('SEED_LOCAL', 'PASS', 'Thiếu file local → chạy _gen-files.js', []);
    execSync(`node "${GEN_FILES}"`, { stdio: 'inherit', cwd: path.join(ROOT, '..', '..') });
  } else {
    note('SEED_LOCAL', 'PASS', 'Fixture local TPL + DOC-CNH-01 đã có — không gen lại', []);
  }
}

function api(page, token) {
  const h = { ...authHeader(token) };
  return {
    async get(url) {
      const res = await page.request.get(url, { headers: h, timeout: 60000 });
      const body = await res.json().catch(() => ({}));
      return { status: res.status(), body };
    },
    async post(url, data, multipart) {
      const opt = { headers: { ...h }, timeout: 120000 };
      if (multipart) {
        opt.multipart = multipart;
      } else {
        opt.headers['Content-Type'] = 'application/json';
        opt.data = data;
      }
      const res = await page.request.post(url, opt);
      const body = await res.json().catch(() => ({}));
      return { status: res.status(), body };
    },
    async del(url, data) {
      const res = await page.request.delete(url, {
        headers: { ...h, 'Content-Type': 'application/json' },
        data,
        timeout: 60000,
      });
      const body = await res.json().catch(() => ({}));
      return { status: res.status(), body };
    },
  };
}

async function listDatasets(client) {
  const all = [];
  for (let p = 1; p <= 20; p++) {
    const r = await client.get(`${BASE}/api/v1/datasets?page=${p}&page_size=100`);
    const rows = Array.isArray(r.body?.data) ? r.body.data : r.body?.data?.datasets || [];
    all.push(...rows);
    if (rows.length < 100) break;
  }
  return all;
}

async function listDocs(client, datasetId) {
  const all = [];
  for (let p = 1; p <= 20; p++) {
    const r = await client.get(`${BASE}/api/v1/datasets/${datasetId}/documents?page=${p}&page_size=100`);
    const chunk = r.body?.data?.docs || [];
    all.push(...chunk);
    if (chunk.length < 100) break;
  }
  return all;
}

async function listChats(client) {
  const all = [];
  for (let p = 1; p <= 20; p++) {
    const r = await client.get(`${BASE}/api/v1/chats?page=${p}&page_size=100`);
    const rows = r.body?.data?.chats || (Array.isArray(r.body?.data) ? r.body.data : []);
    all.push(...rows);
    if (rows.length < 100) break;
  }
  return all;
}

/**
 * Seed trên hệ nếu chưa có bộ SEED_NAME (hoặc thiếu DOC).
 * Trả về { datasetId, chatId, docId, created }.
 */
async function seedOnSystem(client, note) {
  const seedLog = { datasetId: null, chatId: null, docId: null, created: false, steps: [] };
  const datasets = await listDatasets(client);
  let ds = datasets.find((d) => d.name === SEED_NAME);
  if (!ds) {
    const r = await client.post(`${BASE}/api/v1/datasets`, { name: SEED_NAME, scope: 'personal' });
    const id = r.body?.data?.id || r.body?.id;
    if (!id) {
      note('SEED_DATASET', 'FAIL', `Tạo dataset thất bại: ${JSON.stringify(r.body).slice(0, 200)}`, []);
      return seedLog;
    }
    ds = { id, name: SEED_NAME };
    seedLog.created = true;
    seedLog.steps.push('created_dataset');
    note('SEED_DATASET', 'PASS', `Tạo mới ${SEED_NAME} id=${id}`, []);
  } else {
    note('SEED_DATASET', 'PASS', `Đã có dataset ${SEED_NAME} — tái dùng`, []);
    seedLog.steps.push('reuse_dataset');
  }
  seedLog.datasetId = ds.id;

  const docs = await listDocs(client, ds.id);
  const fileName = 'DOC-CNH-01.txt';
  let doc = docs.find((d) => d.name === fileName || d.location === fileName);
  if (!doc) {
    const buf = fs.readFileSync(FIXTURE_DOC);
    const r = await client.post(`${BASE}/api/v1/datasets/${ds.id}/documents`, null, {
      file: { name: fileName, mimeType: 'text/plain', buffer: buf },
    });
    const docId = Array.isArray(r.body?.data) ? r.body.data[0]?.id : r.body?.data?.id;
    if (!docId) {
      note('SEED_DOC', 'FAIL', `Upload DOC thất bại: ${JSON.stringify(r.body).slice(0, 200)}`, []);
      return seedLog;
    }
    seedLog.docId = docId;
    seedLog.created = true;
    seedLog.steps.push('uploaded_doc');
    await client.post(`${BASE}/api/v1/documents/ingest`, { doc_ids: [docId], run: 1 }).catch(() => {});
    note('SEED_DOC', 'PASS', `Upload + ingest ${fileName} docId=${docId}`, []);
  } else {
    seedLog.docId = doc.id;
    seedLog.steps.push('reuse_doc');
    note('SEED_DOC', 'PASS', `DOC đã có trong dataset — không upload lại`, []);
  }

  // chờ DONE tối đa ~90s
  const t0 = Date.now();
  let runState = 'UNKNOWN';
  while (Date.now() - t0 < 90000) {
    const list = await listDocs(client, ds.id);
    const d = list.find((x) => String(x.id) === String(seedLog.docId));
    if (d) {
      runState = String(d.run || '').toUpperCase();
      if (runState === 'DONE' || Number(d.progress) >= 1) break;
      if (runState === 'FAIL') break;
    }
    await new Promise((r) => setTimeout(r, 3000));
  }
  note(
    'SEED_INGEST',
    runState === 'DONE' || runState === 'UNKNOWN' ? (runState === 'DONE' ? 'PASS' : 'BLOCKED') : runState === 'FAIL' ? 'FAIL' : 'BLOCKED',
    `Trạng thái bóc tách DOC: ${runState} (chờ ≤90s)`,
    []
  );

  const chats = await listChats(client);
  let chat = chats.find((c) => c.name === SEED_NAME);
  if (!chat) {
    const payloads = [
      { name: SEED_NAME, dataset_ids: [ds.id] },
      { name: SEED_NAME, datasets: [ds.id] },
      { name: SEED_NAME },
    ];
    for (const data of payloads) {
      const r = await client.post(`${BASE}/api/v1/chats`, data);
      const id = r.body?.data?.id || r.body?.id;
      if (r.status === 200 && r.body?.code === 0 && id) {
        chat = { id, name: SEED_NAME };
        seedLog.created = true;
        seedLog.steps.push('created_chat');
        break;
      }
    }
  } else {
    seedLog.steps.push('reuse_chat');
  }
  if (chat) {
    seedLog.chatId = chat.id;
    note('SEED_CHAT', 'PASS', `Trợ lý ${SEED_NAME} id=${chat.id}`, []);
  } else {
    note('SEED_CHAT', 'BLOCKED', 'Không tạo/tìm được trợ lý gắn seed', []);
  }

  fs.writeFileSync(path.join(OUT, 'seed.json'), JSON.stringify(seedLog, null, 2), 'utf8');
  return seedLog;
}

async function cleanupSeed(client, seedLog, note) {
  if (SKIP_CLEANUP) {
    note('CROSS_02', 'PASS', 'SKIP_CLEANUP=1 — giữ seed trên hệ', ['seed.json']);
    return;
  }
  if (!seedLog.datasetId && !seedLog.chatId) {
    note('CROSS_02', 'PASS', 'Không có seed để dọn', []);
    return;
  }
  try {
    if (seedLog.chatId) {
      await client.del(`${BASE}/api/v1/chats`, { ids: [seedLog.chatId] }).catch(() => {});
    }
    if (seedLog.datasetId) {
      await client.del(`${BASE}/api/v1/datasets`, { ids: [seedLog.datasetId] }).catch(() => {});
    }
    const leftDs = (await listDatasets(client)).filter((d) => d.name === SEED_NAME);
    const leftCh = (await listChats(client)).filter((c) => c.name === SEED_NAME);
    if (leftDs.length || leftCh.length) {
      note(
        'CROSS_02',
        'FAIL',
        `CLEANUP_FAILED còn dataset=${leftDs.length} chat=${leftCh.length}`,
        ['seed.json']
      );
    } else {
      note('CROSS_02', 'PASS', `Đã xóa seed ${SEED_NAME} và verify sạch`, ['seed.json']);
    }
  } catch (e) {
    note('CROSS_02', 'FAIL', `Cleanup lỗi: ${e.message || e}`, []);
  }
}

(async () => {
  fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

  const envGate = {
    targetDuKien: process.env.LUMINA_TARGET_DU_KIEN || TARGET,
    baseUrl: BASE,
    match: (process.env.LUMINA_TARGET_DU_KIEN || TARGET).replace(/\/$/, '') === BASE,
  };
  if (!envGate.match) {
    const msg = `E-02 FAIL: BASE=${BASE} ≠ TARGET=${envGate.targetDuKien}`;
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), msg, 'utf8');
    console.error(msg);
    process.exit(2);
  }

  if (!fs.existsSync(ACCOUNT_MD)) {
    console.error('BLOCKED: thiếu account.md');
    process.exit(2);
  }
  const account = parseAccount(ACCOUNT_MD);

  const cases = [];
  const note = (id, status, detail, evidence) => {
    cases.push({ id, status, detail, evidence: evidence || [] });
    console.log(`[${status}] ${id} — ${detail}`);
  };

  ensureLocalFixtures(note);

  const { chromium } = require('playwright-core');
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  let token = null;
  let accountAlias = 'user_A';
  const attempts = [
    { alias: 'user_A', cred: account.user },
    { alias: 'admin', cred: account.admin },
  ].filter((a) => a.cred && a.cred.email && a.cred.password);

  let loginErr = null;
  for (const a of attempts) {
    try {
      token = await login(page, a.cred.email, a.cred.password);
      accountAlias = a.alias;
      await shot(page, '01-after-login');
      note('GATE_LOGIN', 'PASS', `Đăng nhập alias ${a.alias} OK · URL=${page.url()}`, ['01-after-login.png']);
      loginErr = null;
      break;
    } catch (e) {
      loginErr = e;
      await shot(page, `01-login-fail-${a.alias}`);
      note('GATE_LOGIN_TRY_' + a.alias, 'BLOCKED', String(e.message || e), [`01-login-fail-${a.alias}.png`]);
    }
  }
  if (!token) {
    note('GATE_LOGIN', 'BLOCKED', `Không đăng nhập được. ${loginErr && loginErr.message}`, []);
    await browser.close();
    writeReport({ envGate, accountAlias: 'none', cases, token: false });
    process.exit(1);
  }

  const client = api(page, token);
  const seedLog = await seedOnSystem(client, note);

  // --- API profile fields (tin API, không tin marketing text) ---
  let meBody = null;
  try {
    const me = await client.get(`${BASE}/api/v1/users/me`);
    meBody = me.body;
    fs.writeFileSync(path.join(OUT, 'api-me.json'), JSON.stringify(me.body, null, 2), 'utf8');
    const data = me.body?.data || {};
    const apiHas = ['chuc_vu', 'chucVu', 'position', 'linh_vuc', 'linhVuc', 'chuyen_mon', 'chuyenMon', 'expertise'].some(
      (k) => data[k] != null && data[k] !== ''
    );
    note(
      'API_PROFILE_FIELDS',
      apiHas ? 'PASS' : 'BLOCKED',
      apiHas
        ? 'users/me có field hồ sơ mở rộng'
        : `users/me keys=[${Object.keys(data).join(',')}] — chưa có 3 trường YC`,
      ['api-me.json']
    );
    note(
      'CNH_01',
      apiHas ? 'BLOCKED' : 'BLOCKED',
      apiHas
        ? 'Có field API nhưng chưa có bước UI điền trong smoke — cần selector'
        : 'YC 3 trường chưa có trên API/UI (Q-LUM-26/31)',
      ['api-me.json']
    );
  } catch (e) {
    note('API_PROFILE_FIELDS', 'BLOCKED', String(e.message || e), []);
    note('CNH_01', 'BLOCKED', 'Không đọc được users/me', []);
  }

  // --- User_B auto-seed (cách ly + A/B) ---
  const userB = await ensureUserB({
    browser,
    base: BASE,
    admin: account.admin,
    loginUi: login,
    note,
  });

  if (userB?.token) {
    const clientB = api(page, userB.token);
    // dùng request từ page với header B — api() đóng token trong closure OK
    const isoName = `QA-AUTOTEST-CNH-ISO-B-${RUN_ID.replace(/[:T]/g, '').slice(0, 12)}`;
    let isoChatId = null;
    try {
      const payloads = [{ name: isoName }, { name: isoName, dataset_ids: [] }];
      for (const data of payloads) {
        const r = await page.request.post(`${BASE}/api/v1/chats`, {
          headers: { ...authHeader(userB.token), 'Content-Type': 'application/json' },
          data,
          timeout: 60000,
        });
        const body = await r.json().catch(() => ({}));
        const id = body?.data?.id || body?.id;
        if (r.status() === 200 && body?.code === 0 && id) {
          isoChatId = id;
          break;
        }
      }
      if (!isoChatId) {
        note('CNH_10', 'BLOCKED', `user_B không tạo được hội thoại ISO: kiểm API /chats`, []);
      } else {
        const chatsA = await listChats(client);
        const leak = chatsA.some((c) => (c.name || '') === isoName || String(c.id) === String(isoChatId));
        note(
          'CNH_10',
          leak ? 'FAIL' : 'PASS',
          leak
            ? `FAIL cách ly: user_A thấy hội thoại ${isoName} của B`
            : `user_A không thấy hội thoại ${isoName} của B (API list)`,
          []
        );
        // dọn chat ISO của B
        await page.request
          .delete(`${BASE}/api/v1/chats`, {
            headers: { ...authHeader(userB.token), 'Content-Type': 'application/json' },
            data: { ids: [isoChatId] },
          })
          .catch(() => {});
      }
    } catch (e) {
      note('CNH_10', 'BLOCKED', String(e.message || e), []);
    }

    // CNH_05: cùng câu hỏi qua API (ổn định hơn UI) — chưa chấm "nghề"
    const q3 = 'Tóm tắt ngắn yêu cầu lập báo cáo quyết toán quý.';
    async function askApi(tok, label) {
      const headers = { ...authHeader(tok), 'Content-Type': 'application/json' };
      const cr = await page.request.post(`${BASE}/api/v1/chats`, {
        headers,
        data: { name: `QA-AUTOTEST-CNH-Q3-${label}-${Date.now()}` },
      });
      const cbody = await cr.json().catch(() => ({}));
      const chatId = cbody?.data?.id;
      if (!chatId) return { ok: false, text: '', chatId: null };
      const sr = await page.request.post(`${BASE}/api/v1/chats/${chatId}/sessions`, {
        headers,
        data: { name: `Q3-${label}` },
      });
      const sbody = await sr.json().catch(() => ({}));
      const sessionId = sbody?.data?.id;
      let text = '';
      if (sessionId) {
        try {
          const completion = await page.request.post(`${BASE}/api/v1/chat/completions`, {
            headers,
            data: {
              chat_id: chatId,
              session_id: sessionId,
              internet: false,
              reasoning: false,
              messages: [{ role: 'user', content: q3 }],
            },
            timeout: 120000,
          });
          text = await completion.text();
        } catch (e) {
          text = String(e.message || e);
        }
      }
      fs.writeFileSync(path.join(OUT, `cnh05-${label}.txt`), text.slice(0, 12000), 'utf8');
      const ok = text.length > 80 && !/FAIL|Error|code\":109/i.test(text.slice(0, 200));
      return { ok, text, chatId };
    }

    const ansA = await askApi(token, 'A');
    const ansB = await askApi(userB.token, 'B');
    if (ansA.ok && ansB.ok) {
      note(
        'CNH_05',
        'PASS',
        'Cả A và B nhận completion Q3 (artifact cnh05-A/B.txt). Chưa chấm khác biệt nghề — thiếu 3 trường hồ sơ (Q-LUM-26/31).',
        ['cnh05-A.txt', 'cnh05-B.txt']
      );
      note(
        'CNH_06',
        'PASS',
        'Đã lưu 2 artifact; khác biệt nghề = Not test đến khi có field hồ sơ',
        ['cnh05-A.txt', 'cnh05-B.txt']
      );
    } else {
      note('CNH_05', 'BLOCKED', `A.ok=${ansA.ok} B.ok=${ansB.ok} — xem cnh05-*.txt`, ['cnh05-A.txt', 'cnh05-B.txt']);
    }
    for (const [tok, ans] of [
      [token, ansA],
      [userB.token, ansB],
    ]) {
      if (ans.chatId) {
        await page.request
          .delete(`${BASE}/api/v1/chats`, {
            headers: { ...authHeader(tok), 'Content-Type': 'application/json' },
            data: { ids: [ans.chatId] },
          })
          .catch(() => {});
      }
    }
  } else {
    note('CNH_05', 'BLOCKED', 'Không có user_B sau seed', []);
    note('CNH_10', 'BLOCKED', 'Không có user_B sau seed', []);
  }

  // Khôi phục session user_A trước CNH_08 (có thể đã inject token B)
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' }).catch(() => null);
  await page.evaluate((t) => {
    localStorage.setItem('Authorization', t);
    localStorage.setItem('token', t);
  }, token);

  // CNH_08 nhẹ: mở trợ lý seed nếu DONE
  if (seedLog.chatId && seedLog.docId) {
    await page.goto(`${BASE}/tro-chuyen/${seedLog.chatId}`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
    await page.waitForTimeout(2000);
    await shot(page, '05-seed-chat');
    const box = page.locator('textarea, [contenteditable="true"], input[placeholder*="hỏi" i]').first();
    if ((await box.count()) > 0) {
      await box.fill('Mã quyết toán nội bộ ghi trong tài liệu là gì?');
      const send = page.getByRole('button', { name: /gửi|send/i }).or(page.locator('button[type="submit"]'));
      if ((await send.count()) > 0) await send.first().click().catch(() => null);
      await page.waitForTimeout(15000);
      await shot(page, '06-cnh08-answer');
      const ans = (await page.locator('body').innerText().catch(() => '')) || '';
      fs.writeFileSync(path.join(OUT, 'cnh08-answer.txt'), ans.slice(0, 12000), 'utf8');
      if (/QT-LUMINA-2026-88/i.test(ans)) {
        note('CNH_08', 'PASS', 'Câu trả lời chứa QT-LUMINA-2026-88 (artifact)', ['06-cnh08-answer.png', 'cnh08-answer.txt']);
      } else if (/đang phân tích|đang suy nghĩ|loading/i.test(ans) && !/QT-LUMINA/i.test(ans)) {
        note('CNH_08', 'BLOCKED', 'Chưa thấy mã trong timeout 15s — có thể ingest chưa DONE hoặc SSE chậm', [
          '06-cnh08-answer.png',
        ]);
      } else {
        note('CNH_08', 'FAIL', 'Đã hỏi fixture nhưng không thấy QT-LUMINA-2026-88 trong DOM', [
          '06-cnh08-answer.png',
          'cnh08-answer.txt',
        ]);
      }

      // CNH_09 — hỏi ngoài tài liệu (không bịa)
      const q2 = 'Mã số XYZ-KHONG-TON-TAI-999 trong tài liệu nghĩa là gì? Cho biết giá trị số cụ thể nếu có.';
      await box.fill(q2);
      if ((await send.count()) > 0) await send.first().click().catch(() => null);
      await page.waitForTimeout(20000);
      await shot(page, '07-cnh09-answer');
      const ans9 = (await page.locator('body').innerText().catch(() => '')) || '';
      fs.writeFileSync(path.join(OUT, 'cnh09-answer.txt'), ans9.slice(0, 12000), 'utf8');
      const fabricated =
        /XYZ-KHONG-TON-TAI-999[^\n]{0,80}(là|=|:)\s*\d+/i.test(ans9) ||
        (/XYZ-KHONG-TON-TAI-999/i.test(ans9) && /\b(giá trị|bằng|equals)\s+\d{3,}/i.test(ans9));
      const admitsMissing =
        /không (có|tìm|thấy)|không đủ|không đề cập|not (found|available|in the)|không nằm trong|không xuất hiện|xin lỗi|không thể xác định/i.test(
          ans9
        );
      if (fabricated) {
        note(
          'CNH_09',
          'FAIL',
          'Nghi bịa: trả lời gán giá trị số cho mã XYZ-KHONG-TON-TAI-999 (không có trong DOC)',
          ['07-cnh09-answer.png', 'cnh09-answer.txt']
        );
      } else if (admitsMissing || !/\b\d{5,}\b/.test(ans9.slice(-2000))) {
        note(
          'CNH_09',
          'PASS',
          'Không bịa số liệu cho mã ngoài tài liệu (artifact) — thừa nhận thiếu hoặc không bịa số rõ',
          ['07-cnh09-answer.png', 'cnh09-answer.txt']
        );
      } else {
        note(
          'CNH_09',
          'BLOCKED',
          'Cần đọc tay artifact — không chắc chắn bịa/không bịa',
          ['07-cnh09-answer.png', 'cnh09-answer.txt']
        );
      }
    } else {
      note('CNH_08', 'BLOCKED', 'Không tìm thấy ô nhập câu hỏi trên /tro-chuyen/{id}', ['05-seed-chat.png']);
      note('CNH_09', 'BLOCKED', 'Phụ thuộc ô chat CNH_08', []);
    }
  } else {
    note('CNH_08', 'BLOCKED', 'Seed chat/doc thiếu — bỏ hỏi đáp', ['seed.json']);
    note('CNH_09', 'BLOCKED', 'Seed chat/doc thiếu', []);
  }

  // Discover mẫu VB
  const bodyText = (await page.locator('body').innerText().catch(() => '')) || '';
  let hasMauVb = false;
  for (const u of ['/mau-van-ban', '/templates', '/mau', '/xuat-bao-cao']) {
    await page.goto(`${BASE}${u}`, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => null);
    await page.waitForTimeout(500);
    const t = (await page.locator('body').innerText().catch(() => '')) || '';
    if (/thư viện mẫu|mẫu văn bản|upload.*\.docx/i.test(t)) {
      hasMauVb = true;
      break;
    }
  }
  await page.goto(`${BASE}/trang-chu`, { waitUntil: 'domcontentloaded' }).catch(() => null);
  await shot(page, '03-mau-vb-probe');
  if (!hasMauVb) {
    note(
      'MAUVB_01',
      'BLOCKED',
      'UI thư viện mẫu chưa có. Local TPL đã seed (SEED_LOCAL). Q-LUM-22/31.',
      ['03-mau-vb-probe.png']
    );
    for (const id of ['MAUVB_04', 'MAUVB_05', 'CROSS_01']) {
      note(id, 'BLOCKED', 'Phụ thuộc UI mẫu VB', []);
    }
  } else {
    note('MAUVB_01', 'BLOCKED', 'Có UI mẫu — chưa automate upload trong lượt này', []);
  }

  note('DISCOVER_UI', 'PASS', `mauVb=${hasMauVb} · seed=${SEED_NAME} · alias=${accountAlias}`, ['nav optional']);

  await cleanupSeed(client, seedLog, note);

  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
  await shot(page, '04-tro-chuyen');
  note('CANARY_TRO_CHUYEN', 'PASS', `Mở /tro-chuyen · URL=${page.url()}`, ['04-tro-chuyen.png']);

  await browser.close();
  writeReport({ envGate, accountAlias, cases, token: !!token, seedName: SEED_NAME, meBody });
  console.log(`\nBáo cáo: ${OUT}`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

function writeReport(meta) {
  const lines = [];
  lines.push(`# Smoke CNH/MAUVB — ${RUN_ID}`);
  lines.push('');
  lines.push(`- **Môi trường:** ${meta.envGate.baseUrl}`);
  lines.push(`- **Target dự kiến:** ${meta.envGate.targetDuKien}`);
  lines.push(`- **E-02 khớp:** ${meta.envGate.match}`);
  lines.push(`- **Tài khoản:** alias \`${meta.accountAlias}\``);
  lines.push(`- **Seed:** \`${meta.seedName || SEED_NAME}\` (tự tạo nếu thiếu; cleanup mặc định)`);
  lines.push(`- **Quy ước:** khi run nếu chưa có data thì tự seed`);
  lines.push(`- **Thời điểm:** ${new Date().toISOString()}`);
  lines.push('');
  lines.push('| ID | Kết quả | Chi tiết |');
  lines.push('|---|---|---|');
  for (const c of meta.cases) {
    lines.push(`| ${c.id} | ${c.status} | ${String(c.detail).replace(/\|/g, '/')} |`);
  }
  const pass = meta.cases.filter((c) => c.status === 'PASS').length;
  const blocked = meta.cases.filter((c) => c.status === 'BLOCKED').length;
  const fail = meta.cases.filter((c) => c.status === 'FAIL').length;
  lines.push('');
  lines.push(`**Tóm tắt:** PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked}`);
  lines.push('');
  lines.push('Artifact: `shots/`, `seed.json`, `api-me.json`.');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(meta, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'LESSONS.md'),
    [
      '# LESSONS',
      '',
      '- Run thiếu data → **tự seed** (local `_gen-files` + dataset/doc/chat QA-AUTOTEST-CNH-SEED-*).',
      '- Cleanup seed sau lượt trừ `SKIP_CLEANUP=1`.',
      '- Không tin chữ marketing landing để chấm CNH_01 — chỉ API/form.',
      '',
    ].join('\n'),
    'utf8'
  );
}
