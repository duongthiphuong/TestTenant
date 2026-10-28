/**
 * Tạo trợ lý mới QA-AUTOTEST-* rồi recheck CNH_40 + MAUVB_17/21/24/27 trên trợ lý đó (headed).
 * SKIP_CLEANUP=1 — giữ trợ lý.
 *
 *   node projects/Lumina/automation/recheck-on-new-assistant.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(ROOT, 'results', `recheck-new-asst-${RUN_ID}`);
const SHOTS = path.join(OUT, 'evidence');
const ASST_NAME = `QA-AUTOTEST-CNH-RECHECK-${RUN_ID.replace(/[-:T]/g, '').slice(0, 14)}`;

function parseAccount() {
  const text = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = { admin: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^admin\s*:?\s*$/i.test(line)) {
      section = 'admin';
      continue;
    }
    if (/^user\s*:?\s*$/i.test(line)) {
      section = null;
      continue;
    }
    const m = line.match(/^(email|password|passw+ord)\s*[:=]\s*(.+)$/i);
    if (!m || section !== 'admin') continue;
    const val = m[2].trim().replace(/^<|>$/g, '');
    if (/email/i.test(m[1])) acc.admin.email = val;
    else acc.admin.password = val;
  }
  if (!acc.admin.email) throw new Error('account.md thiếu Admin');
  return acc;
}

const results = [];
function note(id, name, status, detail, evidence = []) {
  results.push({ id, name, status, detail, evidence });
  console.log(`[${status}] ${id} — ${name}: ${detail}`);
}

async function shot(page, name) {
  const p = path.join(SHOTS, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return p;
}

function authHdr(token) {
  const t = String(token).trim();
  return { Authorization: /^Bearer\s+/i.test(t) ? t : t.length > 40 ? t : `Bearer ${t}` };
}

async function api(page, method, urlPath, body) {
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  const headers = authHdr(token);
  return page.evaluate(
    async ({ method, url, body, headers }) => {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...headers },
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch (_) {}
      return { status: res.status, json, text: text.slice(0, 500) };
    },
    { method, url: `${BASE}${urlPath}`, body, headers }
  );
}

async function createAssistant(page) {
  const payloads = [{ name: ASST_NAME }, { name: ASST_NAME, dataset_ids: [] }];
  for (const data of payloads) {
    const r = await api(page, 'POST', '/api/v1/chats', data);
    const id = r.json?.data?.id || r.json?.id;
    if (r.status === 200 && r.json?.code === 0 && id) {
      return { id, name: ASST_NAME, created: true, raw: r.json };
    }
  }
  // list tìm theo tên
  const list = await api(page, 'GET', '/api/v1/chats?page=1&page_size=100');
  const d = list.json?.data;
  const chats = Array.isArray(d) ? d : Array.isArray(d?.chats) ? d.chats : [];
  const hit = chats.find((c) => c.name === ASST_NAME);
  if (hit) return { id: hit.id, name: ASST_NAME, created: false };
  return null;
}

async function waitReply(page, timeoutMs = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    if (!/tro-chuyen/i.test(page.url())) {
      return { kind: 'INVALIDATED', text: '', detail: `Lệch URL: ${page.url()}` };
    }
    const text = await page.locator('main, [class*="message"], body').first().innerText().catch(() => '');
    if (/Đã có lỗi khi sinh câu trả lời/i.test(text)) {
      return { kind: 'FAIL_GEN', text, detail: 'AI báo lỗi sinh câu trả lời' };
    }
    // Có bubble trả lời (không chỉ greeting trống)
    const assistantBubbles = page.locator('text=/\\[AI\\]|trợ lý/i');
    if (
      text.length > 120 &&
      !/Đang tải|Đang suy nghĩ|Loading/i.test(text.slice(-80)) &&
      (/Thành Đạt|Kế toán|chức vụ|chuyên môn|docx|Tải|nghỉ phép|Công văn|Xin chào/i.test(text) ||
        (await page.locator('[class*="message"]').count()) >= 2)
    ) {
      // Tránh bắt greeting mặc định sớm quá
      if (Date.now() - t0 > 4000) {
        return { kind: 'OK', text, detail: 'Có phản hồi trên chat' };
      }
    }
    await page.waitForTimeout(1200);
  }
  const text = await page.locator('body').innerText().catch(() => '');
  return { kind: 'TIMEOUT', text, detail: 'Hết timeout chờ phản hồi' };
}

async function sendInComposer(page, text) {
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.waitFor({ state: 'visible', timeout: 15000 });
  await input.click();
  await input.fill(text);
  await page.waitForTimeout(400);
  const send = page.locator('form:has(textarea) button').last();
  if ((await send.count()) > 0) await send.click();
  else await input.press('Enter');
  return input;
}

async function main() {
  fs.mkdirSync(SHOTS, { recursive: true });
  const acc = parseAccount();
  console.log('=== RECHECK trên trợ lý mới ===');
  console.log('URL:', BASE);
  console.log('Assistant:', ASST_NAME);
  console.log('OUT:', OUT);

  const browser = await chromium.launch({
    headless: false,
    slowMo: 450,
    args: ['--start-maximized'],
    ignoreHTTPSErrors: true,
  });
  const context = await browser.newContext({ viewport: null, ignoreHTTPSErrors: true, acceptDownloads: true });
  const page = await context.newPage();

  await page.goto(`${BASE}/login-next`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.getByTestId('auth-email').fill(acc.admin.email);
  await page.getByTestId('auth-password').fill(acc.admin.password);
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  note('GATE_LOGIN', 'Đăng nhập', token ? 'PASS' : 'FAIL', token ? 'OK' : page.url(), [await shot(page, '00_login')]);
  if (!token) {
    await browser.close();
    return writeReport(null);
  }

  const asst = await createAssistant(page);
  if (!asst?.id) {
    note('SEED_ASST', 'Tạo trợ lý mới', 'FAIL', `Không tạo được ${ASST_NAME}`, [await shot(page, '01_create_fail')]);
    await browser.close();
    return writeReport(null);
  }
  note(
    'SEED_ASST',
    'Tạo trợ lý mới',
    'PASS',
    `${asst.name} id=${asst.id} · created=${asst.created} · SKIP_CLEANUP giữ lại`,
    []
  );
  fs.writeFileSync(path.join(OUT, 'assistant.json'), JSON.stringify(asst, null, 2));

  // Vào chat của trợ lý mới
  await page.goto(`${BASE}/tro-chuyen/${asst.id}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2500);
  const eReady = await shot(page, '01_new_assistant_chat');
  if (!page.url().includes(String(asst.id)) && !/tro-chuyen/i.test(page.url())) {
    note('GATE_CHAT', 'Mở chat trợ lý mới', 'FAIL', `URL: ${page.url()}`, [eReady]);
    await browser.close();
    return writeReport(asst);
  }
  note('GATE_CHAT', 'Mở chat trợ lý mới', 'PASS', `URL: ${page.url()}`, [eReady]);

  // --- CNH_40 ---
  console.log('\n--- CNH_40 trên trợ lý mới ---');
  try {
    await sendInComposer(
      page,
      'Xin chào, tôi là ai? Hãy nêu rõ họ tên, chức vụ và chuyên môn của tôi theo hồ sơ cá nhân hóa đang bật.'
    );
    const r = await waitReply(page, 55000);
    const e = await shot(page, '02_cnh40');
    if (r.kind === 'INVALIDATED') note('CNH_40', 'AI dùng hồ sơ (trợ lý mới)', 'INVALIDATED', r.detail, [e]);
    else if (r.kind === 'FAIL_GEN') note('CNH_40', 'AI dùng hồ sơ (trợ lý mới)', 'FAIL', r.detail, [e]);
    else if (r.kind === 'TIMEOUT') note('CNH_40', 'AI dùng hồ sơ (trợ lý mới)', 'FAIL', r.detail, [e]);
    else {
      const hit = /Thành Đạt|Nguyễn Văn|Kế toán|chức vụ|chuyên môn|Tài chính|Thẩm tra/i.test(r.text);
      note(
        'CNH_40',
        'AI dùng hồ sơ (trợ lý mới)',
        hit ? 'PASS' : 'BLOCKED',
        hit
          ? 'Có phản hồi + dấu hiệu hồ sơ — mắt người xác nhận'
          : 'Có phản hồi nhưng chưa khớp hồ sơ rõ — Q-LUM-27',
        [e]
      );
    }
  } catch (err) {
    note('CNH_40', 'AI dùng hồ sơ (trợ lý mới)', 'FAIL', err.message, [await shot(page, '02_cnh40_err')]);
  }

  // Phiên mới trong cùng trợ lý cho MAUVB (tránh nhiễu hội thoại)
  try {
    await page.goto(`${BASE}/tro-chuyen/${asst.id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  } catch (e) {
    console.log('goto soft-fail:', e.message);
  }
  await page.waitForTimeout(2000);
  const newConv = page.locator('button:has-text("Trò chuyện mới"), button:has-text("Hội thoại mới")').first();
  if ((await newConv.count()) > 0) {
    await newConv.click().catch(() => null);
    await page.waitForTimeout(1500);
  }

  console.log('\n--- MAUVB trên trợ lý mới ---');
  try {
    const input = page.locator('form textarea:visible, textarea:visible').first();
    await input.waitFor({ state: 'visible', timeout: 20000 });
    await input.click();
    await input.fill('/');
    await page.waitForTimeout(1500);
    const eSlash = await shot(page, '03_slash');
    const body = await page.locator('body').innerText();
    const slashOk = /Lệnh nhanh|\/mau|Mẫu Word/i.test(body);
    note(
      'MAUVB_17',
      'Menu / trên trợ lý mới',
      slashOk ? 'PASS' : 'FAIL',
      slashOk ? 'Menu lệnh nhanh hiện' : 'Không thấy menu',
      [eSlash]
    );

    const mau = page.locator('text=/mau').first();
    if ((await mau.count()) > 0) await mau.click();
    else await input.fill('/mau');
    await page.waitForTimeout(1200);

    const item = page
      .locator('[role="option"], [role="menuitem"], li, button, div')
      .filter({ hasText: /Công văn|nghỉ phép|Biên bản|Giấy mời/i })
      .first();
    if ((await item.count()) > 0 && (await item.isVisible().catch(() => false))) {
      await item.click();
      await page.waitForTimeout(800);
      note('MAUVB_21', 'Chọn mẫu trên trợ lý mới', 'PASS', 'Đã chọn mẫu/chip', [await shot(page, '04_pick')]);
    } else {
      note('MAUVB_21', 'Chọn mẫu trên trợ lý mới', 'FAIL', 'Không chọn được item', [await shot(page, '04_pick')]);
    }

    await sendInComposer(
      page,
      'Soạn giấy nghỉ phép từ ngày 01/11/2026 đến 03/11/2026 vì lý do việc gia đình. Xuất file Word .docx để tải về.'
    );
    const r2 = await waitReply(page, 70000);
    const eGen = await shot(page, '05_generate');
    if (r2.kind === 'INVALIDATED') {
      note('MAUVB_24', 'Xuất VB (trợ lý mới)', 'INVALIDATED', r2.detail, [eGen]);
      note('MAUVB_27', 'Tải file (trợ lý mới)', 'INVALIDATED', 'Phụ thuộc 24', [eGen]);
    } else if (r2.kind === 'FAIL_GEN') {
      note('MAUVB_24', 'Xuất VB (trợ lý mới)', 'FAIL', r2.detail, [eGen]);
      note('MAUVB_27', 'Tải file (trợ lý mới)', 'FAIL', 'Sinh lỗi — không có file', [eGen]);
    } else if (r2.kind === 'TIMEOUT') {
      note('MAUVB_24', 'Xuất VB (trợ lý mới)', 'FAIL', r2.detail, [eGen]);
      note('MAUVB_27', 'Tải file (trợ lý mới)', 'FAIL', 'Timeout', [eGen]);
    } else {
      const hasFile =
        /\.docx|Tải về|tải xuống|Download|file Word/i.test(r2.text) ||
        (await page.locator('a[href*=".docx"], a[download], button:has-text("Tải")').count()) > 0;
      note(
        'MAUVB_24',
        'Xuất VB (trợ lý mới)',
        hasFile ? 'PASS' : 'FAIL',
        hasFile ? 'Có dấu hiệu file/tải' : 'Có trả lời nhưng không thấy file',
        [eGen]
      );
      if (hasFile) {
        const dl = page.locator('a[href*=".docx"], a[download], button:has-text("Tải"), a:has-text("Tải")').first();
        if ((await dl.count()) > 0) {
          try {
            const [download] = await Promise.all([
              page.waitForEvent('download', { timeout: 20000 }),
              dl.click(),
            ]);
            const saveAs = path.join(OUT, download.suggestedFilename() || 'out.docx');
            await download.saveAs(saveAs);
            const size = fs.statSync(saveAs).size;
            note('MAUVB_27', 'Tải file (trợ lý mới)', size > 1000 ? 'PASS' : 'FAIL', `${path.basename(saveAs)} ${size}B`, [
              eGen,
              saveAs,
            ]);
          } catch (err) {
            note('MAUVB_27', 'Tải file (trợ lý mới)', 'FAIL', err.message, [eGen]);
          }
        } else {
          note('MAUVB_27', 'Tải file (trợ lý mới)', 'BLOCKED', 'Có hint file nhưng không bắt nút tải', [eGen]);
        }
      } else {
        note('MAUVB_27', 'Tải file (trợ lý mới)', 'FAIL', 'Không có file', [eGen]);
      }
    }
  } catch (err) {
    note('MAUVB_24', 'Xuất VB (trợ lý mới)', 'FAIL', err.message, [await shot(page, '05_err')]);
    note('MAUVB_27', 'Tải file (trợ lý mới)', 'FAIL', 'Phụ thuộc bước xuất', []);
  }

  note('CLEANUP', 'Dọn trợ lý', 'SKIP', `SKIP_CLEANUP — giữ ${ASST_NAME}`, []);

  console.log('\n=== Giữ browser 10s ===');
  await page.waitForTimeout(10000);
  await browser.close();
  writeReport(asst);
}

function writeReport(asst) {
  const t = { PASS: 0, FAIL: 0, BLOCKED: 0, INVALIDATED: 0, SKIP: 0 };
  for (const r of results) t[r.status] = (t[r.status] || 0) + 1;
  const md = [
    '# Recheck trên trợ lý mới',
    '',
    '## Dấu vân tay môi trường',
    `- URL: ${BASE}`,
    `- Trợ lý: ${asst ? `${asst.name} (id=${asst.id})` : '—'}`,
    `- Tài khoản: admin (alias)`,
    `- Thời điểm: ${RUN_ID}`,
    `- SKIP_CLEANUP: true`,
    '',
    `## Tiến độ: PASS ${t.PASS || 0} · FAIL ${t.FAIL || 0} · BLOCKED ${t.BLOCKED || 0} · INVALIDATED ${t.INVALIDATED || 0}`,
    '',
    ...results.map(
      (r) => `### ${r.id} — ${r.name}\n- **${r.status}** — ${r.detail}\n- Evidence: ${(r.evidence || []).join(', ') || '—'}`
    ),
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md, 'utf8');
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2), 'utf8');
  console.log('\nBáo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
  console.log(`Tóm tắt: PASS ${t.PASS || 0} · FAIL ${t.FAIL || 0} · BLOCKED ${t.BLOCKED || 0}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
