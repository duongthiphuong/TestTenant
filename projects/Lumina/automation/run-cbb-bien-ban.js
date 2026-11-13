'use strict';
/** Chạy CBB_* — Viết biên bản họp. ĐF×PC + ĐD slice. --smoke / --only= / --from= */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const RUN_ID = `cbb-bb-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });
const FMT = ['Tự động', 'Văn bản thể thức NĐ30', 'HD 05', 'Bảng tổng hợp', 'Email', 'Văn bản thông thường'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];
function parseArgs() {
  const a = process.argv.slice(2);
  const only = (a.find((x) => x.startsWith('--only=')) || '').replace('--only=', '');
  const from = (a.find((x) => x.startsWith('--from=')) || '').replace('--from=', '');
  return { smoke: a.includes('--smoke'), only: only ? only.split(',').map((s) => s.trim()).filter(Boolean) : null, from: from || null };
}
function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null; const acc = {};
  for (const line of raw.split('\n')) {
    const l = line.trim(); if (!l || l.startsWith('#')) continue;
    if (/^admin:/i.test(l)) { section = 'admin'; acc[section] = {}; continue; }
    if (/^user:/i.test(l)) { section = 'user'; acc[section] = {}; continue; }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i); if (!m || !section) continue;
    acc[section][m[1].toLowerCase()] = m[2].replace(/^<|>$/g, '').trim();
  }
  if (acc.user?.email && acc.user?.password) return { ...acc.user, alias: 'user' };
  throw new Error('no user');
}
async function shot(page, name) { await page.screenshot({ path: path.join(EVID, `${name}.png`), fullPage: true }).catch(() => null); return `${name}.png`; }
async function login(page, acc) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByTestId('auth-email').fill(acc.email);
  await page.getByTestId('auth-password').fill(acc.password);
  await Promise.all([page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null), page.getByTestId('auth-submit').click()]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('login fail');
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}
async function openTool(page, id) {
  for (let i = 0; i < 3; i++) {
    await page.goto(`${BASE}/cong-cu/${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);
    for (const name of ['Đóng', 'Đã hiểu']) await page.getByRole('button', { name }).click({ timeout: 1500 }).catch(() => {});
    const body = await page.locator('body').innerText();
    if (!/Không tìm thấy công cụ/i.test(body) && /biên bản|Nội dung chính|Định dạng/i.test(body)) return true;
    await page.waitForTimeout(2000 * (i + 1));
  }
  return false;
}
async function clickInGroup(page, groupLabel, value) {
  const block = page.locator('div,section').filter({ hasText: groupLabel }).filter({ has: page.getByRole('button', { name: value, exact: true }) }).first();
  try {
    const btn = block.getByRole('button', { name: value, exact: true });
    if (await btn.count()) await btn.last().click({ timeout: 4000 });
    else await page.getByRole('button', { name: value, exact: true }).last().click({ timeout: 4000 });
  } catch { /* soft */ }
  await page.waitForTimeout(150);
}
async function waitFileScan(page, timeoutMs = 180000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (/quét thất bại|không đọc được tệp|tệp không hợp lệ/i.test(body)) return { status: 'failed', elapsed: Date.now() - start };
    if (!/đang quét|đang tải|đang đọc tệp|đang xử lý file/i.test(body)) {
      await page.waitForTimeout(1000);
      if (!/đang quét|đang tải|đang đọc tệp|đang xử lý file/i.test(await page.locator('body').innerText())) return { status: 'ready', elapsed: Date.now() - start };
    }
    await page.waitForTimeout(1000);
  }
  return { status: 'timeout', elapsed: timeoutMs };
}
async function uploadFile(page, filePath) {
  const dz = page.locator('text=/Chưa chọn tệp|Kéo thả|bấm để chọn/i').first();
  await dz.click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);
  let input = page.locator('input[type="file"]');
  if (!(await input.count())) return { status: 'failed', reason: 'no file input' };
  const wait = page.waitForResponse((r) => r.url().includes('/api/v1/documents/upload') && r.status() < 500, { timeout: 120000 }).catch(() => null);
  await input.first().setInputFiles(filePath);
  await wait; await page.waitForTimeout(800);
  return waitFileScan(page);
}
async function runCta(page, timeoutMs = 180000) {
  await page.getByRole('button', { name: /Tạo biên bản/i }).last().click();
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    const hasResultUi = /Sao chép|\bWord\b|Xuất/i.test(body);
    const stillEmpty = /Chưa có kết quả/i.test(body);
    const stillRunning = /đang (tạo|soạn|xử lý|phân tích)/i.test(body);
    if (hasResultUi || (!stillEmpty && !stillRunning)) { await page.waitForTimeout(1000); return { ok: true, elapsed: Date.now() - start }; }
    await page.waitForTimeout(2000);
  }
  return { ok: false, elapsed: timeoutMs };
}
function buildCases() {
  const cases = [{ id: 'CBB_01', kind: 'open' }, { id: 'CBB_02', kind: 'default' }];
  let i = 3;
  for (const fmt of FMT) for (const style of STYLE) cases.push({ id: `CBB_${String(i++).padStart(2, '0')}`, kind: 'dt', fmt, style, len: 'Tự động' });
  for (const len of LEN) cases.push({ id: `CBB_${String(i++).padStart(2, '0')}`, kind: 'dt-len', fmt: 'Tự động', style: 'Tự động', len });
  cases.push({ id: `CBB_${String(i++).padStart(2, '0')}`, kind: 'file' });
  cases.push({ id: `CBB_${String(i++).padStart(2, '0')}`, kind: 'hist' });
  cases.push({ id: `CBB_${String(i++).padStart(2, '0')}`, kind: 'neg' });
  return cases;
}
(async () => {
  const args = parseArgs();
  const log = []; const push = (s) => { console.log(s); log.push(s); };
  const results = [];
  const note = async (id, name, status, detail, shots = []) => { results.push({ id, name, status, detail, shots }); push(`| \`${id}\` | ${status} | ${String(detail).replace(/\n/g, ' ').slice(0, 180)} |`); };
  push(`# Báo cáo CBB — Viết biên bản họp\n- URL: ${BASE}\n- Time: ${new Date().toISOString()}\n- Run: ${RUN_ID}`);
  if (BASE !== TARGET_DU_KIEN) { push('DỪNG E-02'); process.exit(2); }
  const acc = loadAccount();
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true })).newPage();
  const auth = await login(page, acc);
  const tools = (await (await page.request.get(`${BASE}/api/v1/portal-tools?page=1&page_size=100`, { headers: { Authorization: auth } })).json()).data.items;
  const tool = tools.find((x) => /biên bản họp/i.test(x.name || ''));
  if (!tool) throw new Error('tool not found');
  push(`- Tool: ${tool.name} ${tool.id}`);
  await openTool(page, tool.id); push('- Cổng: ĐẠT');
  let cases = buildCases();
  if (args.from) { const idx = cases.findIndex((c) => c.id === args.from); if (idx >= 0) cases = cases.slice(idx); }
  if (args.smoke) cases = cases.filter((c) => ['CBB_01', 'CBB_02', 'CBB_03', cases[cases.length - 2]?.id, cases[cases.length - 1]?.id].includes(c.id));
  if (args.only) cases = cases.filter((c) => args.only.includes(c.id));
  const paste = fs.readFileSync(path.join(DATA, 'PASTE-BIENBAN-01.txt'), 'utf8');
  const sampleFile = path.join(DATA, 'CC-CV-01.docx');
  push('\n## Kết quả\n| ID | Status | Chi tiết |\n|---|---|---|');
  for (const c of cases) {
    const tag = c.id;
    try {
      if (c.kind === 'open') {
        await page.goto(`${BASE}/cong-cu`); await page.waitForTimeout(800);
        const search = page.getByPlaceholder(/tìm|search/i).or(page.locator('input[type="search"]')).first();
        if (await search.count()) { await search.fill('biên bản'); await page.waitForTimeout(800); }
        const card = page.getByText(/Viết biên bản họp/i).first();
        if (await card.count()) await card.click({ timeout: 10000 }); else await openTool(page, tool.id);
        await page.waitForTimeout(1200); if (!page.url().includes(tool.id)) await openTool(page, tool.id);
        const sh = await shot(page, tag);
        await note(tag, 'Mở', /biên bản|Nội dung chính|Định dạng/i.test(await page.locator('body').innerText()) && page.url().includes(tool.id) ? 'PASS' : 'FAIL', page.url(), [sh]);
        continue;
      }
      if (c.kind === 'default') {
        await openTool(page, tool.id); const sh = await shot(page, tag);
        await note(tag, 'Mặc định', /Chưa có kết quả/i.test(await page.locator('body').innerText()) ? 'PASS' : 'FAIL', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 120), [sh]);
        continue;
      }
      if (c.kind === 'neg') {
        await openTool(page, tool.id);
        await page.getByRole('button', { name: /Tạo biên bản/i }).last().click(); await page.waitForTimeout(2500);
        const sh = await shot(page, tag); const body = await page.locator('body').innerText();
        await note(tag, 'Thiếu nội dung', /Chưa có kết quả|vui lòng|bắt buộc|nhập/i.test(body) ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [sh]);
        continue;
      }
      if (!(await openTool(page, tool.id))) { await note(tag, c.kind, 'BLOCKED', 'Không tìm thấy công cụ', [await shot(page, `${tag}_err`)]); continue; }
      if (c.kind === 'file') {
        if (!fs.existsSync(sampleFile)) { await note(tag, 'File', 'BLOCKED', 'Thiếu CC-CV-01.docx', [await shot(page, tag)]); continue; }
        const up = await uploadFile(page, sampleFile);
        await page.locator('textarea').first().fill(paste);
        await clickInGroup(page, 'Định dạng', 'Tự động'); await clickInGroup(page, 'Phong cách', 'Tự động'); await clickInGroup(page, 'Độ dài', 'Tự động');
        const run = await runCta(page);
        const body = await page.locator('body').innerText();
        const sh = await shot(page, tag);
        await note(tag, 'File+paste', up.status === 'ready' && run.ok && !/Chưa có kết quả/i.test(body) ? 'PASS' : (up.status !== 'ready' ? 'BLOCKED' : 'FAIL'), `scan=${up.status}; run=${run.ok}`, [sh]);
        continue;
      }
      if (c.kind === 'hist') {
        await page.locator('textarea').first().fill(paste);
        await clickInGroup(page, 'Định dạng', 'Tự động'); await clickInGroup(page, 'Phong cách', 'Tự động'); await clickInGroup(page, 'Độ dài', 'Tự động');
        const run = await runCta(page);
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {}); await page.waitForTimeout(1000);
        const sh = await shot(page, tag);
        await note(tag, 'Lịch sử', run.ok && /lịch sử|hôm nay|phút|giờ/i.test(await page.locator('body').innerText()) ? 'PASS' : 'FAIL', `run=${run.ok}`, [sh]);
        continue;
      }
      await page.locator('textarea').first().fill(paste);
      await page.locator('text=CẤU HÌNH').first().scrollIntoViewIfNeeded().catch(() => {});
      await clickInGroup(page, 'Định dạng', c.fmt); await clickInGroup(page, 'Phong cách', c.style); await clickInGroup(page, 'Độ dài', c.len);
      const run = await runCta(page);
      const body = await page.locator('body').innerText();
      fs.writeFileSync(path.join(EVID, `${tag}.txt`), body);
      const sh = await shot(page, tag);
      await note(tag, `fmt=${c.fmt} style=${c.style} len=${c.len}`, run.ok && !/Chưa có kết quả/i.test(body) ? 'PASS' : 'FAIL', `run=${run.ok} ${run.elapsed}ms; Q-LUM-33`, [sh]);
    } catch (e) { await note(c.id, c.kind, 'BLOCKED', e.message, [await shot(page, `${tag}_err`)]); }
  }
  const tallies = results.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
  push(`\n## Tóm tắt\nPASS ${tallies.PASS || 0} · FAIL ${tallies.FAIL || 0} · BLOCKED ${tallies.BLOCKED || 0}\nOUT ${OUT}`);
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), log.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ RUN_ID, BASE, tallies, results }, null, 2));
  fs.writeFileSync(path.join(OUT, 'LESSONS.md'), '# LESSONS CBB\n- ĐF×PC + ĐD slice; file ghi chú tuỳ chọn.\n');
  await browser.close();
  process.exit((tallies.FAIL || 0) + (tallies.BLOCKED || 0) > 0 ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
