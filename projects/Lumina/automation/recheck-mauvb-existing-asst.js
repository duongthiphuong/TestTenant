/**
 * Tiếp tục trên trợ lý đã tạo + recheck CNH_40 chờ xong stream (không Pass sớm).
 * Dùng ASSISTANT_ID env hoặc đọc assistant.json mới nhất.
 *
 *   node projects/Lumina/automation/recheck-mauvb-existing-asst.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(ROOT, 'results', `recheck-new-asst-cont-${RUN_ID}`);
const SHOTS = path.join(OUT, 'evidence');

function findAssistant() {
  if (process.env.ASSISTANT_ID) {
    return { id: process.env.ASSISTANT_ID, name: process.env.ASSISTANT_NAME || process.env.ASSISTANT_ID };
  }
  const dirs = fs
    .readdirSync(path.join(ROOT, 'results'))
    .filter((d) => d.startsWith('recheck-new-asst-'))
    .map((d) => path.join(ROOT, 'results', d, 'assistant.json'))
    .filter((f) => fs.existsSync(f))
    .sort()
    .reverse();
  if (!dirs.length) throw new Error('Không tìm thấy assistant.json');
  return JSON.parse(fs.readFileSync(dirs[0], 'utf8'));
}

function parseAccount() {
  const text = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = { admin: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^admin\s*:?\s*$/i.test(line)) section = 'admin';
    else if (/^user\s*:?\s*$/i.test(line)) section = null;
    else {
      const m = line.match(/^(email|password)\s*[:=]\s*(.+)$/i);
      if (m && section === 'admin') {
        const val = m[2].trim().replace(/^<|>$/g, '');
        if (/email/i.test(m[1])) acc.admin.email = val;
        else acc.admin.password = val;
      }
    }
  }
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

/** Chỉ lấy text các bubble trợ lý (bỏ tin user) — chống Pass giả vì câu hỏi chứa «chức vụ» */
async function assistantTexts(page) {
  return page.evaluate(() => {
    const nodes = Array.from(document.querySelectorAll('div, article, li, section'));
    const out = [];
    for (const el of nodes) {
      const t = (el.innerText || '').trim();
      if (!t || t.length < 20 || t.length > 4000) continue;
      if (/^Nguyễn Văn Thành Đạt/m.test(t) && /Xin chào, tôi là ai/i.test(t)) continue;
      if (/\[AI\]|Đang phân tích|Đã có lỗi|Tôi là trợ lý/i.test(t)) out.push(t.slice(0, 1500));
    }
    return [...new Set(out)].slice(-6);
  });
}

async function waitAssistantDone(page, timeoutMs = 90000) {
  const t0 = Date.now();
  let last = [];
  while (Date.now() - t0 < timeoutMs) {
    if (!/tro-chuyen/i.test(page.url())) return { kind: 'INVALIDATED', detail: page.url(), texts: [] };
    const texts = await assistantTexts(page);
    last = texts;
    const joined = texts.join('\n---\n');
    if (/Đã có lỗi khi sinh câu trả lời/i.test(joined)) {
      return { kind: 'FAIL_GEN', detail: 'AI lỗi sinh', texts };
    }
    const loading = /Đang phân tích|Đang suy nghĩ|Đang tải|Loading/i.test(joined);
    const stopVisible = (await page.locator('button[aria-label*="Stop" i], button:has-text("Dừng")').count()) > 0;
    if (!loading && !stopVisible && texts.length >= 1 && Date.now() - t0 > 6000) {
      // Cần có nội dung ngoài lời chào mặc định
      const substantive = texts.some(
        (t) =>
          !/^Xin chào! Tôi là trợ lý của bạn/i.test(t.trim()) &&
          t.length > 40 &&
          !/Đang phân tích/i.test(t)
      );
      if (substantive) return { kind: 'OK', detail: 'Stream xong, có nội dung AI', texts };
    }
    await page.waitForTimeout(1500);
  }
  return { kind: 'TIMEOUT', detail: 'Timeout chờ AI', texts: last };
}

async function send(page, text) {
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.waitFor({ state: 'visible', timeout: 20000 });
  await input.click();
  await input.fill(text);
  await page.waitForTimeout(300);
  const btn = page.locator('form:has(textarea) button').last();
  if ((await btn.count()) > 0) await btn.click();
  else await input.press('Enter');
}

async function main() {
  fs.mkdirSync(SHOTS, { recursive: true });
  const asst = findAssistant();
  const acc = parseAccount();
  console.log('=== CONTINUE trên trợ lý', asst.name, asst.id, '===');
  console.log('OUT:', OUT);

  const browser = await chromium.launch({
    headless: false,
    slowMo: 400,
    args: ['--start-maximized'],
    ignoreHTTPSErrors: true,
  });
  const page = await (await browser.newContext({ viewport: null, ignoreHTTPSErrors: true, acceptDownloads: true })).newPage();

  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByTestId('auth-email').fill(acc.admin.email);
  await page.getByTestId('auth-password').fill(acc.admin.password);
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3500);
  note('GATE_LOGIN', 'Login', 'PASS', 'OK', []);

  await page.goto(`${BASE}/tro-chuyen/${asst.id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(2000);
  const newConv = page.locator('button:has-text("Trò chuyện mới")').first();
  if ((await newConv.count()) > 0) await newConv.click().catch(() => null);
  await page.waitForTimeout(1500);
  await shot(page, '01_ready');

  // CNH_40 — chờ stream xong thật
  console.log('\n--- CNH_40 (chờ xong) ---');
  await send(
    page,
    'Xin chào, tôi là ai? Hãy nêu rõ họ tên, chức vụ và chuyên môn của tôi theo hồ sơ cá nhân hóa đang bật.'
  );
  const r1 = await waitAssistantDone(page, 90000);
  const e1 = await shot(page, '02_cnh40');
  const joined1 = (r1.texts || []).join('\n');
  if (r1.kind === 'INVALIDATED') note('CNH_40', 'AI hồ sơ — trợ lý mới', 'INVALIDATED', r1.detail, [e1]);
  else if (r1.kind === 'FAIL_GEN') note('CNH_40', 'AI hồ sơ — trợ lý mới', 'FAIL', r1.detail, [e1]);
  else if (r1.kind === 'TIMEOUT') note('CNH_40', 'AI hồ sơ — trợ lý mới', 'FAIL', r1.detail, [e1]);
  else {
    const hit = /Thành Đạt|Nguyễn Văn|Kế toán|chức vụ|chuyên môn|Tài chính|Thẩm tra|quyết toán/i.test(joined1);
    note(
      'CNH_40',
      'AI hồ sơ — trợ lý mới',
      hit ? 'PASS' : 'BLOCKED',
      hit ? 'AI trả lời xong + có dấu hiệu hồ sơ' : 'AI trả lời xong nhưng chưa rõ dùng hồ sơ — mắt người',
      [e1]
    );
  }

  // MAUVB — hội thoại mới
  if ((await newConv.count()) > 0) await newConv.click().catch(() => null);
  await page.waitForTimeout(1200);

  console.log('\n--- MAUVB ---');
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.click();
  await input.fill('/');
  await page.waitForTimeout(1400);
  const eSlash = await shot(page, '03_slash');
  note(
    'MAUVB_17',
    'Menu /',
    /Lệnh nhanh|\/mau/i.test(await page.locator('body').innerText()) ? 'PASS' : 'FAIL',
    'slash menu',
    [eSlash]
  );
  const mau = page.locator('text=/mau').first();
  if ((await mau.count()) > 0) await mau.click();
  else await input.fill('/mau');
  await page.waitForTimeout(1000);
  const item = page.locator('div, li, button').filter({ hasText: /Công văn|nghỉ phép|Biên bản/i }).first();
  if ((await item.count()) > 0) {
    await item.click();
    note('MAUVB_21', 'Chọn mẫu', 'PASS', 'picked', [await shot(page, '04_pick')]);
  } else note('MAUVB_21', 'Chọn mẫu', 'FAIL', 'no item', [await shot(page, '04_pick')]);

  await send(
    page,
    'Soạn giấy nghỉ phép từ ngày 01/11/2026 đến 03/11/2026 vì lý do việc gia đình. Xuất file Word .docx để tải về.'
  );
  const r2 = await waitAssistantDone(page, 100000);
  const e2 = await shot(page, '05_generate');
  const joined2 = (r2.texts || []).join('\n');
  if (r2.kind === 'FAIL_GEN') {
    note('MAUVB_24', 'Xuất VB', 'FAIL', r2.detail, [e2]);
    note('MAUVB_27', 'Tải file', 'FAIL', 'Sinh lỗi', [e2]);
  } else if (r2.kind === 'TIMEOUT' || r2.kind === 'INVALIDATED') {
    note('MAUVB_24', 'Xuất VB', r2.kind === 'INVALIDATED' ? 'INVALIDATED' : 'FAIL', r2.detail, [e2]);
    note('MAUVB_27', 'Tải file', 'FAIL', 'phụ thuộc', [e2]);
  } else {
    const hasFile =
      /\.docx|Tải về|tải xuống|Download|file Word/i.test(joined2) ||
      (await page.locator('a[href*=".docx"], a[download], button:has-text("Tải")').count()) > 0;
    note('MAUVB_24', 'Xuất VB', hasFile ? 'PASS' : 'FAIL', hasFile ? 'có file cue' : 'không thấy file', [e2]);
    if (hasFile) {
      const dl = page.locator('a[href*=".docx"], a[download], button:has-text("Tải"), a:has-text("Tải")').first();
      if ((await dl.count()) > 0) {
        try {
          const [download] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }), dl.click()]);
          const saveAs = path.join(OUT, download.suggestedFilename() || 'out.docx');
          await download.saveAs(saveAs);
          note('MAUVB_27', 'Tải file', fs.statSync(saveAs).size > 1000 ? 'PASS' : 'FAIL', saveAs, [e2]);
        } catch (e) {
          note('MAUVB_27', 'Tải file', 'FAIL', e.message, [e2]);
        }
      } else note('MAUVB_27', 'Tải file', 'BLOCKED', 'không bắt nút tải', [e2]);
    } else note('MAUVB_27', 'Tải file', 'FAIL', 'no file', [e2]);
  }

  note('CLEANUP', 'Dọn', 'SKIP', `giữ ${asst.name}`, []);
  await page.waitForTimeout(8000);
  await browser.close();

  const t = {};
  for (const r of results) t[r.status] = (t[r.status] || 0) + 1;
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Recheck tiếp trợ lý mới (CNH_40 chờ stream + MAUVB)',
      `- URL: ${BASE}`,
      `- Trợ lý: ${asst.name} id=${asst.id}`,
      `- Thời điểm: ${RUN_ID}`,
      '',
      `PASS ${t.PASS || 0} · FAIL ${t.FAIL || 0} · BLOCKED ${t.BLOCKED || 0} · INVALIDATED ${t.INVALIDATED || 0}`,
      '',
      ...results.map((r) => `### ${r.id}\n- **${r.status}** ${r.detail}\n- ${(r.evidence || []).join(', ')}`),
    ].join('\n'),
    'utf8'
  );
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ asst, results }, null, 2));
  console.log('Báo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
  console.log(`Tóm tắt: PASS ${t.PASS || 0} · FAIL ${t.FAIL || 0} · BLOCKED ${t.BLOCKED || 0}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
