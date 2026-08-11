'use strict';
/**
 * Dọn sạch QA test data — dùng đúng API:
 *   DELETE /api/v1/datasets  body: { ids: [...] }
 *   DELETE /api/v1/chats/{id} cho Trợ lý AI QA-*
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctech.ddns.net';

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
    if (m[1].toLowerCase() === 'email') acc[section].email = m[2].trim();
    else acc[section].password = m[2].trim();
  }
  return acc;
}

function isQa(name) {
  const n = String(name || '');
  // KHÔNG đụng bộ OCR giữ lại để check manual
  if (/^QA-AUTOTEST-OCR-KEEP-/i.test(n)) return false;
  if (/^QA-AUTOTEST-OCR-auto-/i.test(n)) return false;
  if (/^Trợ lý AI QA-AUTOTEST-OCR-auto-/i.test(n)) return false;
  if (/^Trợ lý AI QA-AUTOTEST-OCR-KEEP-/i.test(n)) return false;
  return /^(QA-AUTOTEST|QA-SCRIPT|QA-Test\b|Trợ lý AI QA-AUTOTEST)/i.test(n);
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

(async () => {
  const acc = parseAccount(path.join(__dirname, 'account.md'));
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
  await page.locator('input[type="email"], input[type="text"], input:not([type])').first().fill(acc.user.email);
  await page.locator('input[type="password"]').first().fill(acc.user.password);
  const btn = page.getByRole('button', { name: /đăng nhập|login/i });
  if ((await btn.count()) > 0) await btn.first().click();
  else await page.locator('button[type="submit"]').first().click();
  await page.waitForTimeout(2000);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  const headers = authHeaders(token);
  const req = ctx.request;

  const before = await listDatasets(req, headers);
  const qa = before.filter((d) => isQa(d.name));
  console.log(`BEFORE total=${before.length} QA=${qa.length}`);
  await hardDeleteDatasets(
    req,
    headers,
    qa.map((d) => d.id)
  );

  // chats / assistants
  const chatsRes = await req.get(`${BASE}/api/v1/chats?page=1&page_size=100`, { headers });
  const chatsBody = await chatsRes.json().catch(() => ({}));
  const chats = Array.isArray(chatsBody?.data) ? chatsBody.data : [];
  const qaChats = chats.filter((c) => isQa(c.name));
  console.log(`Chats QA=${qaChats.length}`);
  for (const c of qaChats) {
    const r = await req.delete(`${BASE}/api/v1/chats/${c.id}`, { headers });
    console.log('DEL chat', r.status(), c.name);
  }
  // more pages if needed
  for (let pageNo = 2; pageNo <= 10; pageNo++) {
    const r = await req.get(`${BASE}/api/v1/chats?page=${pageNo}&page_size=100`, { headers });
    const b = await r.json().catch(() => ({}));
    const list = Array.isArray(b?.data) ? b.data : [];
    if (!list.length) break;
    for (const c of list.filter((x) => isQa(x.name))) {
      const d = await req.delete(`${BASE}/api/v1/chats/${c.id}`, { headers });
      console.log('DEL chat', d.status(), c.name);
    }
    if (list.length < 100) break;
  }

  const after = await listDatasets(req, headers);
  const left = after.filter((d) => isQa(d.name));
  console.log(`AFTER total=${after.length} QA left=${left.length}`);
  left.forEach((d) => console.log(' LEFT', d.name));

  const out = {
    deletedDatasetCount: qa.length,
    leftover: left.map((d) => ({ id: d.id, name: d.name })),
  };
  const outPath = path.resolve(__dirname, '..', '..', 'results', 'full-suite', '_adhoc-fixtures', `cleanup-hard-${Date.now()}.json`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log('wrote', outPath);
  await browser.close();
  process.exit(left.length ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
