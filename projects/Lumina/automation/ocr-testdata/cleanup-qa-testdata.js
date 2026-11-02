'use strict';
/**
 * Dọn sạch QA test data — dùng đúng API:
 *   DELETE /api/v1/datasets  body: { ids: [...] }
 *   DELETE /api/v1/chats/{id} cho Trợ lý AI QA-*
 */
const fs = require('fs');
const path = require('path');

const BASE = require('./base-url').layBaseUrl();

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
    const rawVal = m[2].trim().replace(/^<|>$/g, '');
    if (m[1].toLowerCase() === 'email') acc[section].email = rawVal;
    else acc[section].password = rawVal;
  }
  return acc;
}

const INCLUDE_OCR = process.argv.includes('--ocr');
const INCLUDE_AB = process.argv.includes('--ab');

function isOcr(name) {
  return /QA-AUTOTEST-OCR/i.test(String(name || ''));
}

// Bộ A/B (run-ab-consistency.js) cũng được GIỮ LẠI sau khi chạy để QA mở trợ lý xem tay và đưa
// dev cùng xem — cùng lý do với OCR-KEEP. Dọn có chủ đích bằng `--ab`.
function isAb(name) {
  return /QA-AUTOTEST-AB-/i.test(String(name || ''));
}

/** API/UI đôi khi gắn prefix `[Dữ liệu]` / `[AI]` trước tên — bỏ trước khi khớp. */
function bareName(name) {
  return String(name || '')
    .replace(/^\[(Dữ liệu|AI)\]\s*/i, '')
    .trim();
}

function isQa(name) {
  const n = String(name || '');
  const bare = bareName(n);
  if (INCLUDE_OCR) return isOcr(n) || isOcr(bare);
  if (INCLUDE_AB) return isAb(n) || isAb(bare);
  // KHÔNG đụng bộ OCR giữ lại để check manual — trừ khi --ocr
  if (/QA-AUTOTEST-OCR-KEEP-/i.test(n) || /QA-AUTOTEST-OCR-KEEP-/i.test(bare)) return false;
  if (/QA-AUTOTEST-OCR-auto-/i.test(n) || /QA-AUTOTEST-OCR-auto-/i.test(bare)) return false;
  // KHÔNG đụng bộ A/B giữ lại — trừ khi --ab
  if (isAb(n) || isAb(bare)) return false;
  // Không neo ^ — tên có thể còn prefix UI hoặc "Trợ lý AI …"
  return /(QA-AUTOTEST|QA-SCRIPT|QA-Test\b|Trợ lý AI QA-AUTOTEST)/i.test(n)
    || /(QA-AUTOTEST|QA-SCRIPT|QA-Test\b)/i.test(bare);
}

function authHeaders(token) {
  if (!token) return {};
  if (token.length > 40) return { Authorization: token };
  return { Authorization: `Bearer ${token}` };
}

async function listDatasets(req, headers) {
  const all = [];
  for (let page = 1; page <= 50; page++) {
    const res = await req.get(`${BASE}/api/v1/datasets?page=${page}&page_size=100`, { headers });
    const body = await res.json().catch(() => ({}));
    const chunk = Array.isArray(body?.data) ? body.data : [];
    all.push(...chunk);
    if (chunk.length < 100) break;
  }
  return all;
}

async function hardDeleteDatasets(req, headers, ids) {
  if (!ids.length) return { code: 0, data: { success_count: 0 } };
  // batch to avoid huge payload
  let success = 0;
  for (let i = 0; i < ids.length; i += 20) {
    const batch = ids.slice(i, i + 20);
    const res = await req.delete(`${BASE}/api/v1/datasets`, {
      headers: { ...headers, 'Content-Type': 'application/json' },
      data: { ids: batch },
    });
    const body = await res.json().catch(() => ({}));
    console.log('DELETE /datasets ids=', batch.length, 'HTTP', res.status(), JSON.stringify(body).slice(0, 200));
    success += Number(body?.data?.success_count || 0);
  }
  return { success };
}

function loadAccount() {
  const file = path.join(__dirname, '..', '..', 'account.md');
  if (fs.existsSync(file)) return parseAccount(file);
  // fallback: fixtures Playwright (không commit secret mới)
  return {
    user: {
      email: process.env.LUMINA_USER_EMAIL || 'user_A@example.test',
      password: process.env.LUMINA_USER_PASSWORD || '123456',
    },
    admin: {},
  };
}

async function loadPw() {
  try {
    return require('playwright-core');
  } catch { /* */ }
  try {
    return require(path.join(__dirname, '..', 'playwright-tests', 'node_modules', 'playwright-core'));
  } catch { /* */ }
  return require(path.join(__dirname, '..', '..', '..', 'MTTQ', 'qa', 'playwright-pub', 'node_modules', 'playwright'));
}

(async () => {
  const acc = loadAccount();
  const candidates = [
    acc.user?.email && acc.user?.password ? acc.user : null,
    acc.admin?.email && acc.admin?.password ? acc.admin : null,
  ].filter(Boolean);
  if (!candidates.length) {
    console.error('Thiếu tài khoản Lumina (account.md hoặc LUMINA_USER_PASSWORD)');
    process.exit(1);
  }
  const { chromium: cr } = await loadPw();
  const browser = await cr.launch({
    channel: 'chrome',
    headless: process.env.LUMINA_HEADED === '1' ? false : true,
  }).catch(() => cr.launch({
    executablePath: process.env.PLAYWRIGHT_CHROME || undefined,
    headless: true,
  }));
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  // Ưu tiên API login (ổn định hơn form) — thử user rồi admin
  let token = null;
  let loginEmail = null;
  for (const who of candidates) {
    const apiLogin = await ctx.request.post(`${BASE}/api/v1/auth/login`, {
      data: { email: who.email, password: who.password },
    });
    const apiBody = await apiLogin.json().catch(() => ({}));
    console.log('API login', who.email.slice(0, 3) + '***', 'HTTP', apiLogin.status(), 'code=', apiBody?.code, 'msg=', (apiBody?.message || apiBody?.msg || '').slice(0, 80));
    token =
      apiLogin.headers()['authorization']
      || apiBody?.data?.access_token
      || apiBody?.data?.token
      || apiBody?.access_token
      || apiBody?.token
      || null;
    if (token) {
      loginEmail = who.email;
      break;
    }
  }

  const formWho = candidates[0];
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
  const emailBox = page.getByTestId('auth-email').or(page.locator('input[type="email"], input[type="text"]').first());
  const passBox = page.getByTestId('auth-password').or(page.locator('input[type="password"]').first());
  await passBox.waitFor({ state: 'visible', timeout: 15000 });
  await emailBox.fill(formWho.email);
  await passBox.fill(formWho.password);
  const btn = page.getByTestId('auth-submit').or(page.getByRole('button', { name: /đăng nhập|login/i }));
  if ((await btn.count()) > 0) await btn.first().click();
  else await page.locator('button[type="submit"]').first().click();
  await page.waitForTimeout(3000);
  if (!token) {
    token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
    if (token) loginEmail = formWho.email;
  } else {
    await page.evaluate((t) => {
      localStorage.setItem('Authorization', t);
    }, token);
  }
  const headers = authHeaders(token);
  const req = ctx.request;

  if (!token) {
    console.error('Login fail — không lấy được Authorization. URL=', page.url());
    await browser.close();
    process.exit(2);
  }
  console.log('Login OK', loginEmail ? loginEmail.slice(0, 3) + '***' : '?');

  async function listChatsAll() {
    const all = [];
    for (let pageNo = 1; pageNo <= 20; pageNo++) {
      const r = await req.get(`${BASE}/api/v1/chats?page=${pageNo}&page_size=100`, { headers });
      const b = await r.json().catch(() => ({}));
      const list = Array.isArray(b?.data)
        ? b.data
        : Array.isArray(b?.data?.chats)
          ? b.data.chats
          : [];
      all.push(...list);
      if (list.length < 100) break;
    }
    return all;
  }

  const before = await listDatasets(req, headers);
  const qa = before.filter((d) => isQa(d.name));
  const chatsBefore = await listChatsAll();
  const qaChats = chatsBefore.filter((c) => isQa(c.name));
  const mode = INCLUDE_OCR ? 'OCR-only' : INCLUDE_AB ? 'AB-only' : 'QA trừ OCR-KEEP và AB';
  console.log(`BEFORE datasets=${before.length} match=${qa.length} · chats=${chatsBefore.length} match=${qaChats.length} · mode=${mode}`);
  qa.forEach((d) => console.log('  DS', d.name, d.id));
  qaChats.forEach((c) => console.log('  CHAT', c.name, c.id));

  for (const c of qaChats) {
    const r = await req.delete(`${BASE}/api/v1/chats/${c.id}`, { headers });
    const body = await r.json().catch(() => ({}));
    console.log('DEL chat', r.status(), c.name, JSON.stringify(body).slice(0, 120));
  }
  await hardDeleteDatasets(
    req,
    headers,
    qa.map((d) => d.id)
  );

  const after = await listDatasets(req, headers);
  const left = after.filter((d) => isQa(d.name));
  const chatsAfter = await listChatsAll();
  const leftChats = chatsAfter.filter((c) => isQa(c.name));
  console.log(`AFTER datasets=${after.length} left=${left.length} · chats left=${leftChats.length}`);
  left.forEach((d) => console.log(' LEFT DS', d.name));
  leftChats.forEach((c) => console.log(' LEFT CHAT', c.name));

  const out = {
    deletedDatasetCount: qa.length,
    deletedChatCount: qaChats.length,
    leftover: left.map((d) => ({ id: d.id, name: d.name })),
    leftoverChats: leftChats.map((c) => ({ id: c.id, name: c.name })),
  };
  const outPath = path.resolve(__dirname, '..', '..', 'reports', 'full-suite', '_adhoc-fixtures', `cleanup-hard-${Date.now()}.json`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log('wrote', outPath);
  await browser.close();
  process.exit(left.length || leftChats.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
