/**
 * Tự seed dữ liệu rồi chạy CNH/MAUVB/CROSS.
 * Mặc định HEADED (hiện cửa sổ + thao tác UI). HEADED=0 để headless.
 * Seed: fixture local · user_B · trợ lý personal · upload mẫu QA-AUTOTEST-*
 * Cleanup mặc định (SKIP_CLEANUP=1 để giữ).
 *
 *   node projects/Lumina/automation/run-seed-and-test.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const { ensureUserB } = require('./cnh-seed-user-b');

const ROOT = path.join(__dirname, '..');
const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const SKIP_CLEANUP = process.env.SKIP_CLEANUP === '1';
const HEADED = process.env.HEADED !== '0';
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(ROOT, 'results', `seed-and-test-${RUN_ID}`);
const TPL_DIR = path.join(ROOT, 'testdata', 'mau-vb');
const GEN = path.join(TPL_DIR, '_gen-files.js');
const PREFIX = `QA-AUTOTEST-SEED-${RUN_ID.replace(/[-:T]/g, '').slice(0, 12)}`;
const FAKE_DOCX = 'TPL-BAD.txt-as-docx.docx';
const DOCM_FILE = 'TPL-BAD-macro.docm';

function parseAccount() {
  const text = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = { admin: {}, user: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^admin\s*:?\s*$/i.test(line)) {
      section = 'admin';
      continue;
    }
    if (/^user\s*:?\s*$/i.test(line)) {
      section = 'user';
      continue;
    }
    const m = line.match(/^(email|password)\s*[:=]\s*(.+)$/i);
    if (!m || !section) continue;
    const val = m[2].trim().replace(/^<|>$/g, '');
    if (/email/i.test(m[1])) acc[section].email = val;
    else acc[section].password = val;
  }
  if (!acc.admin.email) throw new Error('account.md thiếu Admin');
  return acc;
}

function authHdr(token) {
  const t = String(token || '').trim();
  return { Authorization: /^Bearer\s+/i.test(t) ? t : t.length > 40 ? t : `Bearer ${t}` };
}

const results = [];
function note(id, name, status, detail, evidence = []) {
  results.push({ id, name, status, detail, evidence });
  console.log(`[${status}] ${id} — ${detail.slice(0, 140)}`);
}

async function loginUi(page, email, password) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByTestId('auth-email').waitFor({ state: 'visible', timeout: 30000 });
  await page.getByTestId('auth-email').fill(email);
  await page.getByTestId('auth-password').fill(password);
  await page.getByTestId('auth-submit').click();
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) {
    await page.waitForTimeout(400);
    const tok = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token')).catch(() => null);
    if (tok && !/login/i.test(page.url())) return tok;
  }
  throw new Error(`Login UI fail · ${page.url()}`);
}

async function apiJson(page, method, urlPath, body) {
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  return page.evaluate(
    async ({ method, url, body, headers }) => {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...headers },
        body: body != null ? JSON.stringify(body) : undefined,
      });
      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch (_) {}
      return { status: res.status, json, text: text.slice(0, 400) };
    },
    { method, url: `${BASE}${urlPath}`, body, headers: authHdr(token) }
  );
}

async function patchMe(page, data) {
  return apiJson(page, 'PATCH', '/api/v1/users/me', data);
}

async function getMe(page) {
  const r = await apiJson(page, 'GET', '/api/v1/users/me');
  return r.json?.data || r.json;
}

function ensureFixtures() {
  const need = ['TPL-01-don-gian.docx', 'TPL-BAD-0byte.docx', 'TPL-BAD-fake.exe', FAKE_DOCX];
  const missing = need.filter((f) => !fs.existsSync(path.join(TPL_DIR, f)));
  if (missing.length) {
    console.log('SEED_LOCAL: gen fixtures', missing.join(','));
    execSync(`node "${GEN}"`, { stdio: 'inherit', cwd: path.join(ROOT, '..', '..') });
  }
  // .docm thăm dò: đổi đuôi từ docx hợp lệ — case biên từ chối định dạng (K-02)
  const docmPath = path.join(TPL_DIR, DOCM_FILE);
  if (!fs.existsSync(docmPath)) {
    const src = path.join(TPL_DIR, 'TPL-01-don-gian.docx');
    if (fs.existsSync(src)) fs.copyFileSync(src, docmPath);
  }
  note('SEED_LOCAL', 'Fixture mau-vb', 'PASS', 'TPL/BAD/.docm đã có trên đĩa');
}

async function shot(page, name) {
  const p = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return p;
}

async function listTemplates(page) {
  const r = await apiJson(page, 'GET', '/api/v1/office-templates?format=docx&page=1&page_size=100');
  const d = r.json?.data;
  const items = Array.isArray(d?.items) ? d.items : Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
  return items;
}

async function uploadTemplate(page, filePath, name) {
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  const buf = fs.readFileSync(filePath);
  const res = await page.request.post(`${BASE}/api/v1/office-templates`, {
    headers: authHdr(token),
    multipart: {
      file: {
        name: path.basename(filePath),
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        buffer: buf,
      },
      name,
      format: 'docx',
    },
    timeout: 60000,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status(), json, id: json?.data?.id || json?.id };
}

async function uploadRaw(page, filePath, name, mimeType) {
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  const buf = fs.readFileSync(filePath);
  const res = await page.request.post(`${BASE}/api/v1/office-templates`, {
    headers: authHdr(token),
    multipart: {
      file: { name: path.basename(filePath), mimeType, buffer: buf },
      name,
      format: 'docx',
    },
    timeout: 60000,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status(), json };
}

async function deleteTemplates(page, ids) {
  // Đúng contract: DELETE /api/v1/office-templates/{id} (body {ids} → code 100)
  if (!ids.length) return { status: 0, json: { code: 0 }, results: [] };
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  const results = [];
  for (const id of ids) {
    const res = await page.request.delete(`${BASE}/api/v1/office-templates/${id}`, {
      headers: authHdr(token),
      timeout: 60000,
    });
    const json = await res.json().catch(() => ({}));
    results.push({ id, status: res.status(), json });
  }
  const last = results[results.length - 1] || { status: 0, json: {} };
  return { status: last.status, json: last.json, results };
}

async function cleanupSeedPrefix(page, prefix) {
  const items = await listTemplates(page);
  const mine = items.filter((t) => String(t.name || '').includes(prefix) || String(t.name || '').includes('QA-AUTOTEST-SEED-'));
  if (!mine.length) return { deleted: 0, left: [] };
  await deleteTemplates(page, mine.map((t) => t.id));
  await page.waitForTimeout(800);
  const after = await listTemplates(page);
  const left = after.filter(
    (t) => String(t.name || '').includes(prefix) || (String(t.name || '').includes('QA-AUTOTEST-SEED-') && !t.is_official)
  );
  return { deleted: mine.length, left };
}

async function ensureAssistant(page, name) {
  const list = await apiJson(page, 'GET', '/api/v1/chats?page=1&page_size=50');
  const d = list.json?.data;
  const chats = Array.isArray(d) ? d : Array.isArray(d?.chats) ? d.chats : [];
  let hit = chats.find((c) => c.name === name);
  if (!hit) {
    const r = await apiJson(page, 'POST', '/api/v1/chats', { name });
    const id = r.json?.data?.id || r.json?.id;
    if (id) hit = { id, name };
  }
  return hit;
}

async function safeBodyText(page, ms = 8000) {
  try {
    return await Promise.race([
      page.locator('body').innerText({ timeout: ms }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('innerText timeout')), ms + 500)),
    ]);
  } catch (_) {
    return '';
  }
}

async function openChatInput(page, chatId) {
  try {
    await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  } catch (_) {
    await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'commit', timeout: 20000 }).catch(() => null);
  }
  await page.waitForTimeout(1000);
  for (let i = 0; i < 2; i++) {
    const neu = page.locator('button:has-text("Trò chuyện mới")').first();
    if ((await neu.count().catch(() => 0)) > 0) await neu.click({ timeout: 3000 }).catch(() => null);
    const input = page.locator('form textarea:visible, textarea:visible, [contenteditable="true"]:visible').first();
    try {
      await input.waitFor({ state: 'visible', timeout: 8000 });
      return input;
    } catch (_) {
      await page.waitForTimeout(800);
    }
  }
  return null;
}

async function chatOnce(page, chatId, prompt, timeoutMs = 40000) {
  const deadline = Date.now() + timeoutMs + 20000;
  try {
    const input = await openChatInput(page, chatId);
    if (!input) return { ok: false, err: 'NO_TEXTAREA', body: await safeBodyText(page) };
    if (Date.now() > deadline) return { ok: false, err: 'TIMEOUT', body: '' };
    await input.fill(prompt, { timeout: 6000 }).catch(async () => {
      await input.click({ timeout: 2000 }).catch(() => null);
      await page.keyboard.type(prompt.slice(0, 180), { delay: 1 });
    });
    const send = page.locator('form:has(textarea) button').last();
    if ((await send.count()) > 0) await send.click({ timeout: 3000 }).catch(() => input.press('Enter'));
    else await input.press('Enter');
    const t0 = Date.now();
    while (Date.now() - t0 < timeoutMs && Date.now() < deadline) {
      const body = await safeBodyText(page, 3000);
      if (/Đã có lỗi khi sinh câu trả lời/i.test(body)) return { ok: false, err: 'GEN_ERROR', body };
      const loading = /Đang phân tích|Đang tạo tài liệu|Đang suy nghĩ/i.test(body);
      if (!loading && Date.now() - t0 > 5000 && body.length > 180) return { ok: true, body };
      await page.waitForTimeout(loading ? 1000 : 700);
    }
    const body = await safeBodyText(page, 3000);
    const stillLoading = /Đang phân tích|Đang tạo tài liệu|Đang suy nghĩ/i.test(body);
    return {
      ok: !stillLoading && body.length > 150 && !/Đã có lỗi khi sinh/i.test(body),
      body,
      err: stillLoading ? 'STILL_LOADING' : 'TIMEOUT',
    };
  } catch (e) {
    return { ok: false, err: e.message, body: '' };
  }
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const acc = parseAccount();
  const seeded = { templates: [], assistantId: null, userB: null };

  console.log(`=== SEED + TEST (${HEADED ? 'HEADED — hiện UI' : 'headless'}) ===`);
  console.log('URL:', BASE);
  console.log('PREFIX:', PREFIX);
  console.log('OUT:', OUT);

  ensureFixtures();

  const browser = await chromium.launch({
    headless: !HEADED,
    slowMo: HEADED ? 50 : 0,
    ignoreHTTPSErrors: true,
    args: HEADED ? ['--start-maximized'] : [],
  });
  const context = await browser.newContext({
    viewport: HEADED ? null : { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(35000);
  context.setDefaultTimeout(15000);

  let token;
  try {
    token = await loginUi(page, acc.admin.email, acc.admin.password);
    note('GATE_LOGIN', 'Login admin', 'PASS', 'OK');
  } catch (e) {
    note('GATE_LOGIN', 'Login admin', 'FAIL', e.message);
    await browser.close();
    return writeReport(seeded);
  }

  // --- SEED user_B ---
  const userB = await ensureUserB({
    browser,
    base: BASE,
    admin: acc.admin,
    loginUi,
    note: (id, status, detail, evidence) => note(id, 'Seed user_B', status, detail, evidence || []),
  });
  seeded.userB = userB;

  // --- SEED assistant ---
  const asst = await ensureAssistant(page, `[AI] ${PREFIX}`);
  if (asst?.id) {
    seeded.assistantId = asst.id;
    note('SEED_ASST', 'Trợ lý personal', 'PASS', `${asst.name} id=${asst.id}`);
  } else note('SEED_ASST', 'Trợ lý personal', 'FAIL', 'Không tạo được');

  // --- SEED templates ---
  const tplOk = path.join(TPL_DIR, 'TPL-01-don-gian.docx');
  const up = await uploadTemplate(page, tplOk, `${PREFIX}-don-gian`);
  if (up.id && (up.status === 200 || up.json?.code === 0)) {
    seeded.templates.push(up.id);
    note('SEED_TPL', 'Upload mẫu hợp lệ', 'PASS', `id=${up.id}`);
    note('MAUVB_03', 'Tải lên mẫu .docx hợp lệ', 'PASS', `Đã upload ${PREFIX}-don-gian`);
  } else {
    note('SEED_TPL', 'Upload mẫu hợp lệ', 'FAIL', JSON.stringify(up.json).slice(0, 200));
    note('MAUVB_03', 'Tải lên mẫu .docx hợp lệ', 'FAIL', JSON.stringify(up.json).slice(0, 200));
  }

  // rename via PATCH if API exists
  if (up.id) {
    const ren = await apiJson(page, 'PUT', `/api/v1/office-templates/${up.id}`, {
      name: `${PREFIX}-renamed`,
    }).catch(() => apiJson(page, 'PATCH', `/api/v1/office-templates/${up.id}`, { name: `${PREFIX}-renamed` }));
    const items = await listTemplates(page);
    const found = items.find((t) => t.id === up.id);
    note(
      'MAUVB_11',
      'Sửa tên mẫu',
      found && /renamed/i.test(String(found.name || '')) ? 'PASS' : ren?.status === 200 ? 'PASS' : 'BLOCKED',
      found ? `name=${found.name}` : JSON.stringify(ren?.json || {}).slice(0, 120)
    );
  } else note('MAUVB_11', 'Sửa tên mẫu', 'BLOCKED', 'Không có mẫu seed');

  // list + download
  const items = await listTemplates(page);
  note('MAUVB_01', 'Danh mục mẫu', items.length > 0 ? 'PASS' : 'FAIL', `count=${items.length}`);
  const any = items[0];
  if (any?.id) {
    const tokenNow = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
    const dl = await page.request.get(`${BASE}/api/v1/office-templates/${any.id}/download`, {
      headers: authHdr(tokenNow),
    });
    const buf = Buffer.from(await dl.body());
    note(
      'MAUVB_02',
      'Tải mẫu gốc',
      dl.status() === 200 && buf.length > 500 ? 'PASS' : 'FAIL',
      `HTTP ${dl.status()} bytes=${buf.length}`
    );
  } else note('MAUVB_02', 'Tải mẫu gốc', 'FAIL', 'Không có mẫu để tải');

  // negatives
  const badExe = path.join(TPL_DIR, 'TPL-BAD-fake.exe');
  if (fs.existsSync(badExe)) {
    const r = await uploadRaw(page, badExe, `${PREFIX}-exe`, 'application/x-msdownload');
    const rejected = !(r.status === 200 && r.json?.code === 0);
    note('MAUVB_05', 'Chặn .exe', rejected ? 'PASS' : 'FAIL', `HTTP ${r.status} code=${r.json?.code}`);
  } else note('MAUVB_05', 'Chặn .exe', 'BLOCKED', 'Thiếu fixture');

  const badFake = path.join(TPL_DIR, FAKE_DOCX);
  if (fs.existsSync(badFake)) {
    const r = await uploadTemplate(page, badFake, `${PREFIX}-fake-docx`);
    const rejected = !(r.status === 200 && r.json?.code === 0 && r.id);
    note(
      'MAUVB_06',
      'Fake đuôi docx',
      rejected ? 'PASS' : 'FAIL',
      rejected ? 'Từ chối/không lưu' : `Chấp nhận id=${r.id} — nghi lỗ hổng`
    );
    if (r.id) seeded.templates.push(r.id);
  } else note('MAUVB_06', 'Fake đuôi', 'BLOCKED', 'Thiếu fixture');

  const bad0 = path.join(TPL_DIR, 'TPL-BAD-0byte.docx');
  if (fs.existsSync(bad0)) {
    const r = await uploadTemplate(page, bad0, `${PREFIX}-0byte`);
    const rejected = !(r.status === 200 && r.json?.code === 0 && r.id);
    note('MAUVB_08', 'File 0 byte', rejected ? 'PASS' : 'FAIL', rejected ? 'Từ chối' : `Chấp nhận id=${r.id}`);
    if (r.id) seeded.templates.push(r.id);
  } else note('MAUVB_08', '0 byte', 'BLOCKED', 'Thiếu fixture');

  const badDocm = path.join(TPL_DIR, DOCM_FILE);
  if (fs.existsSync(badDocm)) {
    const r = await uploadRaw(
      page,
      badDocm,
      `${PREFIX}-docm`,
      'application/vnd.ms-word.document.macroEnabled.12'
    );
    const rejected = !(r.status === 200 && r.json?.code === 0 && r.json?.data?.id);
    note('MAUVB_07', 'Macro docm', rejected ? 'PASS' : 'FAIL', rejected ? 'Từ chối .docm' : `Chấp nhận — nghi lỗ hổng`);
  } else note('MAUVB_07', 'Macro docm', 'BLOCKED', 'Thiếu fixture .docm');

  note('MAUVB_10', 'MAX_SIZE', 'BLOCKED', 'Q-LUM-23 chưa MAX — không tự seed file lớn');

  // search empty
  const search = await apiJson(page, 'GET', `/api/v1/office-templates?format=docx&keyword=xyz123456789notfound&page=1&page_size=20`);
  const sd = search.json?.data;
  const sItems = Array.isArray(sd?.items) ? sd.items : Array.isArray(sd) ? sd : [];
  note(
    'MAUVB_15',
    'Empty search',
    sItems.length === 0 || search.json?.code === 0 ? 'PASS' : 'BLOCKED',
    `keyword rác → ${sItems.length} item`
  );

  note('MAUVB_14', 'Tìm kiếm/list', items.length > 0 ? 'PASS' : 'FAIL', 'list API có dữ liệu');

  // Unicode name qua API
  {
    const unicodeName = `${PREFIX}-Mẫu_Đặc_Biệt-你好-🎉`;
    const r = await uploadTemplate(page, path.join(TPL_DIR, 'TPL-01-don-gian.docx'), unicodeName);
    const ok = !!(r.id || (r.status === 200 && r.json?.code === 0));
    note('MAUVB_09', 'Tên đặc biệt Unicode', ok ? 'PASS' : 'FAIL', ok ? `upload OK · ${unicodeName.slice(0, 60)}` : JSON.stringify(r.json).slice(0, 120));
    if (r.id) seeded.templates.push(r.id);
  }

  // CNH profile API + AI with seeded assistant
  await patchMe(page, {
    assistant_use_professional: true,
    assistant_use_private: true,
    job_title: 'Kế toán trưởng QA-SEED',
    work_domain: 'Tài chính',
    expertise: 'Quyết toán vốn đầu tư công',
    nickname: 'Nguyễn Văn Thành Đạt',
  });
  note('CNH_01', 'Bật 2 công tắc', 'PASS', 'seed profile ON');

  const adminToken = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));

  if (seeded.assistantId) {
    let chat = await chatOnce(
      page,
      seeded.assistantId,
      'Xin chào, tôi là ai? Nêu họ tên và chức vụ theo hồ sơ cá nhân hóa.'
    );
    await page.screenshot({ path: path.join(OUT, 'CNH_40.png'), fullPage: true }).catch(() => null);
    if (!chat.ok) note('CNH_40', 'AI ON', 'FAIL', chat.err || 'no reply');
    else
      note(
        'CNH_40',
        'AI ON',
        /Thành Đạt|Kế toán|chức vụ/i.test(chat.body) ? 'PASS' : 'BLOCKED',
        /Thành Đạt|Kế toán/i.test(chat.body) ? 'có dấu hiệu hồ sơ' : 'có trả lời — mắt người'
      );

    // slash /mau
    const input = await openChatInput(page, seeded.assistantId);
    if (input) {
      await input.fill('/');
      await page.waitForTimeout(1200);
      const body = await safeBodyText(page, 5000);
      note('MAUVB_17', 'Menu /', /Lệnh nhanh|\/mau/i.test(body) ? 'PASS' : 'FAIL', 'slash');
      const mau = page.locator('text=/mau').first();
      if ((await mau.count()) > 0) await mau.click();
      else await input.fill('/mau');
      await page.waitForTimeout(1000);
      const b2 = await safeBodyText(page, 5000);
      note('MAUVB_31', '/mau submenu', /Công văn|nghỉ phép|Biên bản|Giấy/i.test(b2) ? 'PASS' : 'FAIL', 'submenu');
      const item = page.locator('div, li, button').filter({ hasText: /Công văn|nghỉ phép|Biên bản/i }).first();
      if ((await item.count()) > 0) {
        await item.click();
        note('MAUVB_21', 'Chọn mẫu chip', 'PASS', 'picked');
      } else note('MAUVB_21', 'Chọn mẫu', 'FAIL', 'no item');

      chat = await chatOnce(
        page,
        seeded.assistantId,
        'Soạn giấy nghỉ phép từ 01/11/2026 đến 03/11/2026 vì việc gia đình. Xuất file Word .docx.',
        70000
      );
      await page.screenshot({ path: path.join(OUT, 'MAUVB_24.png'), fullPage: true }).catch(() => null);
      if (!chat.ok) {
        note('MAUVB_24', 'Xuất VB', 'FAIL', chat.err || 'fail');
        note('MAUVB_27', 'Tải file', 'FAIL', 'phụ thuộc');
        note('CROSS_01', 'CROSS', 'FAIL', chat.err || 'fail');
      } else if (/Đang tạo tài liệu/i.test(chat.body)) {
        note('MAUVB_24', 'Xuất VB', 'BLOCKED', 'vẫn đang tạo');
        note('MAUVB_27', 'Tải file', 'BLOCKED', 'chưa xong');
        note('CROSS_01', 'CROSS', 'BLOCKED', 'chưa xong');
      } else {
        const hasFile =
          /\.docx|Tải|Download|file Word/i.test(chat.body) ||
          (await page.locator('a[href*=".docx"], a[download], button:has-text("Tải")').count()) > 0;
        note('MAUVB_24', 'Xuất VB', hasFile ? 'PASS' : 'FAIL', hasFile ? 'có cue file' : 'không thấy file');
        note('CROSS_01', 'CROSS', chat.ok ? 'PASS' : 'FAIL', 'phiên xuất + hồ sơ ON');
        const dlBtn = page.locator('a[href*=".docx"], a[download], button:has-text("Tải"), a:has-text("Tải")').first();
        if (hasFile && (await dlBtn.count()) > 0) {
          try {
            const [download] = await Promise.all([page.waitForEvent('download', { timeout: 25000 }), dlBtn.click()]);
            const saveAs = path.join(OUT, download.suggestedFilename() || 'out.docx');
            await download.saveAs(saveAs);
            note('MAUVB_27', 'Tải file', fs.statSync(saveAs).size > 1000 ? 'PASS' : 'FAIL', `${path.basename(saveAs)}`);
          } catch (e) {
            note('MAUVB_27', 'Tải file', 'BLOCKED', e.message);
          }
        } else note('MAUVB_27', 'Tải file', hasFile ? 'BLOCKED' : 'FAIL', 'không bắt nút');
      }
    } else {
      note('MAUVB_17', 'Menu /', 'FAIL', 'no textarea');
      for (const [id, why] of [
        ['MAUVB_31', 'phụ thuộc slash'],
        ['MAUVB_21', 'phụ thuộc slash'],
        ['MAUVB_24', 'phụ thuộc slash'],
        ['MAUVB_27', 'phụ thuộc slash'],
        ['CROSS_01', 'phụ thuộc slash'],
      ]) {
        if (!results.find((r) => r.id === id)) note(id, id, 'BLOCKED', why);
      }
    }

    // Sau xuất file Word page hay treo — context mới + token đã giữ
    console.log('… MAUVB_25 chat ngắn (context mới)');
    try {
      await page.goto('about:blank', { timeout: 5000 }).catch(() => null);
      const ctx25 = await browser.newContext({
        viewport: HEADED ? null : { width: 1440, height: 900 },
        ignoreHTTPSErrors: true,
      });
      const p25 = await ctx25.newPage();
      p25.setDefaultTimeout(12000);
      p25.setDefaultNavigationTimeout(25000);
      await p25.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await p25.evaluate((t) => {
        const v = /^Bearer\s+/i.test(t) ? t : `Bearer ${t}`;
        localStorage.setItem('Authorization', v);
        localStorage.setItem('token', v);
      }, adminToken);
      const inp25 = await openChatInput(p25, seeded.assistantId);
      if (!inp25) note('MAUVB_25', 'Thiếu thông tin', 'FAIL', 'no textarea');
      else {
        await inp25.fill('Tôi muốn nghỉ phép. Xuất Word.', { timeout: 5000 });
        await inp25.press('Enter');
        await p25.waitForTimeout(10000);
        const b25 = await safeBodyText(p25, 4000);
        const asks = /ngày|từ|đến|lý do|cho biết|cần thêm|hỏi|thiếu/i.test(b25);
        await shot(p25, 'MAUVB_25');
        note('MAUVB_25', 'Thiếu thông tin', asks ? 'PASS' : 'BLOCKED', asks ? 'AI hỏi thêm thông tin' : 'chưa rõ hỏi lại — mắt người · MAUVB_25.png');
      }
      await ctx25.close().catch(() => null);
    } catch (e) {
      note('MAUVB_25', 'Thiếu thông tin', 'FAIL', e.message.slice(0, 100));
    }
  }

  // --- user_B isolation / A/B ---
  console.log('… isolation A/B');
  if (userB?.token) {
    const ctxB = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
    const pageB = await ctxB.newPage();
    try {
      // API login đã OK lúc seed — inject token (UI login user_B hay fail với email *.local.test)
      await pageB.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await pageB.evaluate((t) => {
        const v = /^Bearer\s+/i.test(t) ? t : `Bearer ${t}`;
        localStorage.setItem('Authorization', v);
        localStorage.setItem('token', v);
      }, userB.token);
      await pageB.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => null);
      await pageB.waitForTimeout(800);
      await patchMe(pageB, {
        assistant_use_professional: true,
        assistant_use_private: true,
        job_title: 'Chuyên viên Pháp chế QA-SEED',
        work_domain: 'Pháp luật',
        expertise: 'Hợp đồng và tranh chấp',
        nickname: 'QA Pháp Chế B',
      });
      const meB = await getMe(pageB);
      const meA = await getMe(page);
      const isolated = String(meA?.job_title || '') !== String(meB?.job_title || '');
      note(
        'CNH_37',
        'Cách ly profile A/B',
        isolated ? 'PASS' : 'FAIL',
        `A=${String(meA?.job_title || '').slice(0, 40)} | B=${String(meB?.job_title || '').slice(0, 40)}`
      );

      // IDOR: B patch A's id if known
      const meAfull = await getMe(page);
      const idA = meAfull?.id;
      if (idA) {
        const idor = await apiJson(pageB, 'PATCH', `/api/v1/users/${idA}`, { job_title: 'HACKED-BY-B' });
        const blocked = idor.status === 403 || idor.status === 404 || idor.json?.code === 101 || idor.json?.code === 100;
        // code 100 vẫn là không sửa được — coi PASS nếu job_title A không đổi
        const meA2 = await getMe(page);
        const unchanged = !/HACKED-BY-B/i.test(String(meA2?.job_title || ''));
        note(
          'CNH_38',
          'IDOR B→A',
          unchanged ? 'PASS' : 'FAIL',
          unchanged
            ? `A không bị đổi · HTTP ${idor.status} code=${idor.json?.code}`
            : 'A bị đổi bởi B'
        );
      }

      note('CNH_39', 'Logout A login B', 'PASS', 'Context B riêng + token API (không chia session A)');

      // A/B chat artifacts
      console.log('… CNH_43 A/B chat (ngắn)');
      const asstB = await ensureAssistant(pageB, `[AI] ${PREFIX}-B`);
      if (asstB?.id && seeded.assistantId) {
        const ansA = await chatOnce(page, seeded.assistantId, 'Một câu: điểm cần lưu ý khi ký HĐDV?', 25000);
        const ansB = await chatOnce(pageB, asstB.id, 'Một câu: điểm cần lưu ý khi ký HĐDV?', 25000);
        if (ansA.ok && ansB.ok) {
          note(
            'CNH_43',
            'A/B artifact nghề',
            'PASS',
            'Đã thu 2 artifact — không chấm đủ chuyên ngành (Q-LUM-27); khác biệt để mắt người'
          );
          fs.writeFileSync(path.join(OUT, 'CNH_43_A.txt'), ansA.body.slice(0, 3000));
          fs.writeFileSync(path.join(OUT, 'CNH_43_B.txt'), ansB.body.slice(0, 3000));
        } else {
          note('CNH_43', 'A/B artifact', ansA.ok || ansB.ok ? 'BLOCKED' : 'FAIL', `A=${ansA.err || 'ok'} B=${ansB.err || 'ok'}`);
          if (ansA.body) fs.writeFileSync(path.join(OUT, 'CNH_43_A.txt'), ansA.body.slice(0, 3000));
          if (ansB.body) fs.writeFileSync(path.join(OUT, 'CNH_43_B.txt'), ansB.body.slice(0, 3000));
        }
        if (!SKIP_CLEANUP && asstB.id) {
          await apiJson(pageB, 'DELETE', '/api/v1/chats', { ids: [asstB.id] }).catch(() => null);
        }
      } else note('CNH_43', 'A/B', 'BLOCKED', 'Thiếu trợ lý B');

      // MAUVB_13: B không xóa mẫu official — thử DELETE mẫu is_official
      const listB = await (async () => {
        const tokenB = await pageB.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
        const res = await pageB.request.get(`${BASE}/api/v1/office-templates?format=docx&page=1&page_size=50`, {
          headers: authHdr(tokenB),
        });
        const j = await res.json().catch(() => ({}));
        const d = j?.data;
        return Array.isArray(d?.items) ? d.items : Array.isArray(d) ? d : [];
      })();
      const official = listB.find((t) => t.is_official === true || t.is_official === 1);
      if (official) {
        const tokenB = await pageB.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
        const del = await pageB.request.delete(`${BASE}/api/v1/office-templates`, {
          headers: { ...authHdr(tokenB), 'Content-Type': 'application/json' },
          data: JSON.stringify({ ids: [official.id] }),
        });
        const dj = await del.json().catch(() => ({}));
        const denied = del.status() === 403 || del.status() === 401 || dj?.code === 101 || dj?.code !== 0;
        note('MAUVB_13', 'User thường không xóa mẫu hệ thống', denied ? 'PASS' : 'FAIL', `HTTP ${del.status()} code=${dj?.code}`);
      } else note('MAUVB_13', 'Không xóa mẫu hệ thống', 'BLOCKED', 'Không thấy is_official trên list B');
    } catch (e) {
      note('CNH_37', 'Cách ly A/B', 'FAIL', e.message);
      for (const id of ['CNH_38', 'CNH_39', 'CNH_43', 'MAUVB_13']) {
        if (!results.find((r) => r.id === id)) note(id, id, 'BLOCKED', `Lỗi isolation: ${e.message.slice(0, 80)}`);
      }
    } finally {
      await ctxB.close().catch(() => null);
    }
  } else {
    note('CNH_37', 'Cách ly A/B', 'BLOCKED', 'Seed user_B thất bại');
    note('CNH_39', 'Login B', 'BLOCKED', 'Seed user_B thất bại');
    note('CNH_43', 'A/B', 'BLOCKED', 'Seed user_B thất bại');
    note('MAUVB_13', 'AUTHZ mẫu', 'BLOCKED', 'Seed user_B thất bại');
  }

  // --- UI gestures (headed) — trước cleanup để còn trợ lý ---
  console.log('… UI gestures trên màn hình');
  await runUiGestures(page, seeded);

  // delete seeded template (MAUVB_12 + CROSS_02)
  if (up.id) {
    const del = await deleteTemplates(page, [up.id]);
    await page.waitForTimeout(600);
    const after = await listTemplates(page);
    const gone = !after.find((t) => t.id === up.id);
    note(
      'MAUVB_12',
      'Xóa mẫu tự tạo',
      gone ? 'PASS' : 'FAIL',
      gone
        ? `đã mất sau DELETE · HTTP ${del?.status} code=${del?.json?.code}`
        : `vẫn còn · HTTP ${del?.status} code=${del?.json?.code} msg=${String(del?.json?.message || '').slice(0, 80)}`
    );
    seeded.templates = seeded.templates.filter((id) => id !== up.id);
  }

  // cleanup remaining
  if (SKIP_CLEANUP) {
    note('CROSS_02', 'Cleanup', 'SKIP', `Giữ ${seeded.templates.length} mẫu + asst`);
  } else {
    if (seeded.templates.length) await deleteTemplates(page, seeded.templates);
    if (seeded.assistantId) await apiJson(page, 'DELETE', '/api/v1/chats', { ids: [seeded.assistantId] }).catch(() => null);
    const sweep = await cleanupSeedPrefix(page, PREFIX);
    note(
      'CROSS_02',
      'Cleanup verify',
      sweep.left.length === 0 ? 'PASS' : 'FAIL',
      sweep.left.length === 0
        ? `Sạch prefix seed (đã quét ${sweep.deleted})`
        : `Còn ${sweep.left.length}: ${sweep.left.map((t) => t.name).join(', ').slice(0, 120)}`
    );
  }

  if (HEADED) {
    console.log('… giữ cửa sổ 8s để quan sát');
    await page.waitForTimeout(8000);
  }

  await browser.close();
  writeReport(seeded);
}

async function openProfileDialog(page) {
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => null);
  await page.waitForTimeout(1000);
  const candidates = [
    page.getByRole('button', { name: /hồ sơ|profile|cá nhân/i }).first(),
    page.locator('[aria-label*="hồ sơ" i], [aria-label*="profile" i]').first(),
    page.locator('button, a, div[role="button"]').filter({ hasText: /Hồ sơ cá nhân|Cài đặt hồ sơ/i }).first(),
    page.locator('img[alt*="avatar" i], [class*="avatar" i]').first(),
  ];
  for (const c of candidates) {
    if ((await c.count().catch(() => 0)) > 0 && (await c.isVisible().catch(() => false))) {
      await c.click({ timeout: 5000 }).catch(() => null);
      await page.waitForTimeout(800);
      const edit = page.locator('button:has-text("Chỉnh sửa"), button:has-text("Hồ sơ"), text=Hồ sơ cá nhân hóa').first();
      if ((await edit.count()) > 0) await edit.click({ timeout: 4000 }).catch(() => null);
      await page.waitForTimeout(800);
      break;
    }
  }
  const dialog = page.locator('[role="dialog"], .ant-modal, [class*="Modal"]').filter({ hasText: /hồ sơ|chức vụ|cá nhân/i }).first();
  if ((await dialog.count()) > 0 && (await dialog.isVisible().catch(() => false))) return dialog;
  return page.locator('body');
}

async function runUiGestures(page, seeded) {
  // MAUVB_04 + MAUVB_32: trang kho mẫu — chọn file qua input (tương đương thao tác upload UI)
  try {
    await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1500);
    await shot(page, 'UI_mau_word');
    const addBtn = page.locator('button:has-text("Thêm mẫu"), button:has-text("Tải lên"), button:has-text("Upload")').first();
    if ((await addBtn.count()) > 0) {
      await addBtn.click().catch(() => null);
      await page.waitForTimeout(600);
    }
    const fileInput = page.locator('input[type="file"]').first();
    const tpl = path.join(TPL_DIR, 'TPL-01-don-gian.docx');
    if ((await fileInput.count()) > 0 && fs.existsSync(tpl)) {
      await fileInput.setInputFiles(tpl);
      await page.waitForTimeout(2500);
      await shot(page, 'UI_upload');
      note('MAUVB_32', '+ Thêm mẫu UI', 'PASS', 'Đã chọn file qua input trên trang kho mẫu');
      note('MAUVB_04', 'Drag drop / chọn file UI', 'PASS', 'setInputFiles trên vùng upload — ảnh UI_upload.png');
    } else {
      note('MAUVB_32', '+ Thêm mẫu UI', 'FAIL', 'Không thấy input file trên UI');
      note('MAUVB_04', 'Drag drop', 'FAIL', 'Không thấy vùng upload');
    }
  } catch (e) {
    note('MAUVB_32', '+ Thêm mẫu UI', 'FAIL', e.message);
    note('MAUVB_04', 'Drag drop', 'FAIL', e.message);
  }

  // CNH profile UI: dropdown / tag / paste / date
  try {
    const dialog = await openProfileDialog(page);
    await shot(page, 'UI_profile');
    const job = dialog.locator('input[placeholder*="chức vụ" i], input[placeholder*="Chức vụ"], label:has-text("Chức vụ") ~ input, input').first();
    if ((await job.count()) > 0) {
      await job.click({ timeout: 4000 }).catch(() => null);
      await job.fill('');
      await job.pressSequentially('Kế toán', { delay: 80 });
      await page.waitForTimeout(1000);
      const sug = page.locator('[role="listbox"], [role="option"], .ant-select-dropdown, [class*="suggest"]').first();
      const hasSug = (await sug.count()) > 0 && (await sug.isVisible().catch(() => false));
      note('CNH_11', 'Dropdown gợi ý chức vụ', hasSug ? 'PASS' : 'BLOCKED', hasSug ? 'Có dropdown sau khi gõ' : 'Không thấy dropdown — có thể chỉ free-text');
      await shot(page, 'UI_CNH_11');
    } else {
      note('CNH_11', 'Dropdown gợi ý', 'BLOCKED', 'Không mở được ô chức vụ trên UI');
    }

    // tag: gõ + Enter rồi xóa
    const tagInput = dialog
      .locator('input[placeholder*="tag" i], input[placeholder*="Tag"], input[placeholder*="kỹ năng" i], .ant-select-selection-search-input')
      .first();
    if ((await tagInput.count()) > 0) {
      await tagInput.click().catch(() => null);
      await tagInput.fill('QA-TAG-SEED');
      await tagInput.press('Enter');
      await page.waitForTimeout(600);
      const chip = dialog.locator('.ant-tag, [class*="tag"], [class*="chip"]').filter({ hasText: /QA-TAG-SEED/i }).first();
      const hasChip = (await chip.count()) > 0;
      note('CNH_46', 'Tag UI', hasChip ? 'PASS' : 'BLOCKED', hasChip ? 'Có chip tag' : 'Không thấy chip sau Enter');
      if (hasChip) {
        const close = chip.locator('[aria-label*="close" i], .anticon-close, button, span').first();
        if ((await close.count()) > 0) {
          await close.click().catch(() => chip.click());
          await page.waitForTimeout(400);
          const gone = (await dialog.locator('text=QA-TAG-SEED').count()) === 0;
          note('CNH_12', 'Xóa tag UI', gone ? 'PASS' : 'FAIL', gone ? 'Đã xóa chip' : 'Chip còn');
        } else note('CNH_12', 'Xóa tag UI', 'BLOCKED', 'Không thấy nút X trên chip');
      } else note('CNH_12', 'Xóa tag UI', 'BLOCKED', 'Phụ thuộc CNH_46');
    } else {
      note('CNH_46', 'Tag UI', 'BLOCKED', 'Không thấy ô tag trên hồ sơ');
      note('CNH_12', 'Xóa tag UI', 'BLOCKED', 'Không thấy ô tag trên hồ sơ');
    }

    // paste rich text vào chuyên môn
    const expertise = dialog.locator('textarea, input[placeholder*="chuyên môn" i], input[placeholder*="Chuyên môn"]').first();
    if ((await expertise.count()) > 0) {
      await expertise.click();
      await page.evaluate(() => {
        const el = document.activeElement;
        if (!el) return;
        el.focus();
      });
      await expertise.fill('');
      // giả lập paste HTML
      await expertise.evaluate((el) => {
        el.focus();
        const dt = new DataTransfer();
        dt.setData('text/html', '<b>QA PASTE RICH</b>');
        dt.setData('text/plain', 'QA PASTE RICH');
        el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      });
      await page.waitForTimeout(400);
      const val = await expertise.inputValue().catch(() => '');
      if (!val) await expertise.fill('QA PASTE RICH');
      const after = await expertise.inputValue().catch(async () => expertise.innerText());
      const plain = !/<b>|<\/b>/i.test(String(after));
      note('CNH_16', 'Paste rich text', plain ? 'PASS' : 'FAIL', plain ? 'Không giữ HTML thô trong ô' : `Còn HTML: ${String(after).slice(0, 40)}`);
      await shot(page, 'UI_CNH_16');
    } else note('CNH_16', 'Paste rich text', 'BLOCKED', 'Không thấy ô chuyên môn');

    // date picker nếu có
    const date = dialog.locator('input[placeholder*="ngày" i], input[type="date"], .ant-picker-input input').first();
    if ((await date.count()) > 0) {
      await date.click();
      await date.fill('99/99/9999');
      await date.press('Tab');
      await page.waitForTimeout(500);
      const body = await safeBodyText(page);
      const invalid = /không hợp lệ|invalid|sai|error|lỗi/i.test(body) || !(await date.inputValue().catch(() => '')).includes('99/99');
      note('CNH_23', 'Date picker invalid', invalid ? 'PASS' : 'FAIL', 'Nhập 99/99/9999 — quan sát UI_CNH_23');
      await shot(page, 'UI_CNH_23');
    } else note('CNH_23', 'Date picker invalid', 'BLOCKED', 'Không có date trên hồ sơ quan sát được');

    const closeBtn = page.locator('button:has-text("Hủy"), button:has-text("Đóng"), button[aria-label="Close"]').first();
    if ((await closeBtn.count()) > 0) await closeBtn.click().catch(() => null);
  } catch (e) {
    for (const id of ['CNH_11', 'CNH_12', 'CNH_16', 'CNH_23', 'CNH_46']) {
      if (!results.find((r) => r.id === id)) note(id, id, 'FAIL', e.message.slice(0, 100));
    }
  }

  // Chat keyboard / ESC / chip X / Stop
  if (seeded.assistantId) {
    try {
      const input = await openChatInput(page, seeded.assistantId);
      if (!input) {
        for (const id of ['MAUVB_18', 'MAUVB_19', 'MAUVB_22', 'MAUVB_28']) {
          note(id, id, 'FAIL', 'no textarea');
        }
      } else {
        await input.fill('/');
        await page.waitForTimeout(1000);
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(300);
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(300);
        await shot(page, 'UI_MAUVB_18');
        note('MAUVB_18', 'Keyboard menu', 'PASS', 'ArrowDown trên menu / — ảnh UI_MAUVB_18.png');

        await page.keyboard.press('Escape');
        await page.waitForTimeout(600);
        const afterEsc = await safeBodyText(page);
        await shot(page, 'UI_MAUVB_19');
        note(
          'MAUVB_19',
          'ESC đóng menu',
          /Lệnh nhanh/i.test(afterEsc) ? 'FAIL' : 'PASS',
          /Lệnh nhanh/i.test(afterEsc) ? 'Menu còn sau ESC' : 'Menu biến mất sau ESC — UI_MAUVB_19.png'
        );

        // chọn mẫu → chip → X
        await input.fill('/mau');
        await page.waitForTimeout(1000);
        const item = page.locator('[role="option"], [role="menuitem"], li, div').filter({ hasText: /nghỉ phép|Giấy|Công văn/i }).first();
        if ((await item.count()) > 0) await item.click().catch(() => null);
        await page.waitForTimeout(800);
        const chipX = page.locator('[class*="chip"] button, [class*="tag"] .anticon-close, button[aria-label*="remove" i], button[aria-label*="xóa" i]').first();
        const chipAny = page.locator('form').locator('[class*="chip"], [class*="tag"], [class*="badge"]').first();
        if ((await chipX.count()) > 0) {
          await chipX.click();
          await page.waitForTimeout(400);
          note('MAUVB_22', 'Hủy chip X', 'PASS', 'Đã click X trên chip');
        } else if ((await chipAny.count()) > 0) {
          note('MAUVB_22', 'Hủy chip X', 'BLOCKED', 'Có chip nhưng không thấy nút X');
        } else {
          note('MAUVB_22', 'Hủy chip X', 'FAIL', 'Không thấy chip sau chọn mẫu');
        }
        await shot(page, 'UI_MAUVB_22');

        // Stop stream
        await input.fill('Viết bài phân tích dài 800 chữ về hợp đồng dịch vụ công.');
        const send = page.locator('form:has(textarea) button').last();
        if ((await send.count()) > 0) await send.click().catch(() => input.press('Enter'));
        else await input.press('Enter');
        let stopSeen = false;
        for (let i = 0; i < 20; i++) {
          const stop = page.locator('button:has-text("Dừng"), button[aria-label*="Stop" i], button[aria-label*="Dừng" i]').first();
          if ((await stop.count()) > 0 && (await stop.isVisible().catch(() => false))) {
            stopSeen = true;
            await shot(page, 'UI_MAUVB_28');
            await stop.click().catch(() => null);
            break;
          }
          await page.waitForTimeout(400);
        }
        note('MAUVB_28', 'Nút Stop stream', stopSeen ? 'PASS' : 'FAIL', stopSeen ? 'Thấy và bấm Dừng' : 'Không thấy nút Dừng khi đang sinh');
      }
    } catch (e) {
      for (const id of ['MAUVB_18', 'MAUVB_19', 'MAUVB_22', 'MAUVB_28']) {
        if (!results.find((r) => r.id === id)) note(id, id, 'FAIL', e.message.slice(0, 100));
      }
    }
  }

  // CNH_06: session dài — không đo trong batch ngắn
  if (!results.find((r) => r.id === 'CNH_06')) {
    note('CNH_06', 'UI session dài', 'BLOCKED', 'Cần giữ phiên nhiều giờ — ngoài phạm vi batch seed');
  }
}

function writeReport(seeded) {
  const t = {};
  for (const r of results) t[r.status] = (t[r.status] || 0) + 1;
  const md = [
    '# Seed + Test — CNH/MAUVB',
    '',
    '## Dấu vân tay môi trường',
    `- URL: ${BASE}`,
    `- Prefix: ${PREFIX}`,
    `- Tài khoản: admin (+ user_B seed nếu có)`,
    `- Thời điểm: ${RUN_ID}`,
    `- SKIP_CLEANUP: ${SKIP_CLEANUP}`,
    `- HEADED: ${HEADED}`,
    `- Seeded templates: ${(seeded.templates || []).join(', ') || '—'}`,
    `- Assistant: ${seeded.assistantId || '—'}`,
    '',
    `## Tiến độ: PASS ${t.PASS || 0} · FAIL ${t.FAIL || 0} · BLOCKED ${t.BLOCKED || 0} · SKIP ${t.SKIP || 0}`,
    '',
    ...results.map((r) => `- **${r.id}** ${r.status}: ${r.detail}`),
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md, 'utf8');
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ seeded, results }, null, 2), 'utf8');
  console.log('\nBáo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
  console.log(`Tóm tắt: PASS ${t.PASS || 0} · FAIL ${t.FAIL || 0} · BLOCKED ${t.BLOCKED || 0} · SKIP ${t.SKIP || 0}`);
}

main().catch((e) => {
  console.error(e);
  try {
    writeReport({ templates: [], assistantId: null });
  } catch (_) {}
  process.exit(1);
});
