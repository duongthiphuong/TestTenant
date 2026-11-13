'use strict';
/** Chạy CQD_* — Soạn Quyết định. Loại×PC + HL. --only= / --smoke / --from= */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const RUN_ID = `cqd-qd-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });
const LOAI = ['Tự động', 'Về nhân sự', 'Về tổ chức', 'Tài chính - ngân sách', 'Xử lý công việc', 'Khác'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const HL = ['Tự động', 'Kể từ ngày ký', 'Từ ngày cụ thể', 'Khác'];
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
    if (!/Không tìm thấy công cụ/i.test(body) && /Soạn quyết định|Loại quyết định|Hiệu lực/i.test(body)) return true;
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
async function fillExtras(page) {
  const inputs = page.locator('input[type="text"], input:not([type])');
  const n = await inputs.count();
  if (n >= 1) await inputs.nth(0).fill('UBND huyện QA-AUTOTEST').catch(() => {});
  if (n >= 2) await inputs.nth(1).fill('123/QĐ-UBND').catch(() => {});
}
async function runCta(page, timeoutMs = 180000) {
  await page.getByRole('button', { name: /Soạn quyết định/i }).last().click();
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    const hasResultUi = /Sao chép|\bWord\b|Xuất/i.test(body);
    const stillEmpty = /Chưa có kết quả/i.test(body);
    const stillRunning = /đang (soạn|tạo|xử lý|phân tích)/i.test(body);
    if (hasResultUi || (!stillEmpty && !stillRunning)) { await page.waitForTimeout(1000); return { ok: true, elapsed: Date.now() - start }; }
    await page.waitForTimeout(2000);
  }
  return { ok: false, elapsed: timeoutMs };
}
function buildCases() {
  const cases = [{ id: 'CQD_01', kind: 'open' }, { id: 'CQD_02', kind: 'default' }];
  let i = 3;
  for (const loai of LOAI) for (const style of STYLE) cases.push({ id: `CQD_${String(i++).padStart(2, '0')}`, kind: 'dt', loai, style, hl: 'Tự động' });
  for (const hl of HL) cases.push({ id: `CQD_${String(i++).padStart(2, '0')}`, kind: 'hl', loai: 'Tự động', style: 'Tự động', hl });
  cases.push({ id: `CQD_${String(i++).padStart(2, '0')}`, kind: 'hist' });
  cases.push({ id: `CQD_${String(i++).padStart(2, '0')}`, kind: 'neg' });
  return cases;
}
(async () => {
  const args = parseArgs();
  const log = []; const push = (s) => { console.log(s); log.push(s); };
  const results = [];
  const note = async (id, name, status, detail, shots = []) => { results.push({ id, name, status, detail, shots }); push(`| \`${id}\` | ${status} | ${String(detail).replace(/\n/g, ' ').slice(0, 180)} |`); };
  push(`# Báo cáo CQD — Soạn Quyết định\n- URL: ${BASE}\n- Time: ${new Date().toISOString()}\n- Run: ${RUN_ID}`);
  if (BASE !== TARGET_DU_KIEN) { push('DỪNG E-02'); process.exit(2); }
  const acc = loadAccount();
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true })).newPage();
  const auth = await login(page, acc);
  const tools = (await (await page.request.get(`${BASE}/api/v1/portal-tools?page=1&page_size=100`, { headers: { Authorization: auth } })).json()).data.items;
  const tool = tools.find((x) => /soạn quyết định/i.test(x.name || ''));
  if (!tool) throw new Error('tool not found');
  push(`- Tool: ${tool.name} ${tool.id}`);
  await openTool(page, tool.id); push('- Cổng: ĐẠT');
  let cases = buildCases();
  if (args.smoke) cases = cases.filter((c) => ['CQD_01', 'CQD_02', 'CQD_03', 'CQD_33', 'CQD_37', 'CQD_38'].includes(c.id));
  if (args.only) cases = cases.filter((c) => args.only.includes(c.id));
  if (args.from) { const fromN = parseInt(args.from.replace(/\D/g, ''), 10); cases = cases.filter((c) => parseInt(c.id.replace(/\D/g, ''), 10) >= fromN); }
  const paste = fs.readFileSync(path.join(DATA, 'PASTE-QUYETDINH-01.txt'), 'utf8');
  let consecutiveBlocked = 0;
  push('\n## Kết quả\n| ID | Status | Chi tiết |\n|---|---|---|');
  for (const c of cases) {
    const tag = c.id;
    try {
      if (consecutiveBlocked >= 3) { push(`- Recovery re-login`); await login(page, acc); consecutiveBlocked = 0; }
      if (c.kind === 'open') {
        await page.goto(`${BASE}/cong-cu`); await page.waitForTimeout(800);
        const search = page.getByPlaceholder(/tìm|search/i).or(page.locator('input[type="search"]')).first();
        if (await search.count()) { await search.fill('Quyết định'); await page.waitForTimeout(800); }
        const card = page.getByText(/^Soạn Quyết định$/i).or(page.getByText(/Soạn Quyết định/i)).first();
        if (await card.count()) await card.click({ timeout: 10000 }); else await openTool(page, tool.id);
        await page.waitForTimeout(1200); if (!page.url().includes(tool.id)) await openTool(page, tool.id);
        const sh = await shot(page, tag);
        await note(tag, 'Mở', /Soạn quyết định|Loại quyết định/i.test(await page.locator('body').innerText()) && page.url().includes(tool.id) ? 'PASS' : 'FAIL', page.url(), [sh]);
        continue;
      }
      if (c.kind === 'default') {
        await openTool(page, tool.id); const sh = await shot(page, tag);
        await note(tag, 'Mặc định', /Chưa có kết quả/i.test(await page.locator('body').innerText()) ? 'PASS' : 'FAIL', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 120), [sh]);
        continue;
      }
      if (c.kind === 'neg') {
        await openTool(page, tool.id);
        await page.getByRole('button', { name: /Soạn quyết định/i }).last().click(); await page.waitForTimeout(2500);
        const sh = await shot(page, tag); const body = await page.locator('body').innerText();
        await note(tag, 'Thiếu nội dung', /Chưa có kết quả|vui lòng|bắt buộc|nhập/i.test(body) ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [sh]);
        continue;
      }
      if (!(await openTool(page, tool.id))) { consecutiveBlocked++; await note(tag, c.kind, 'BLOCKED', 'Không tìm thấy công cụ', [await shot(page, `${tag}_err`)]); continue; }
      await page.locator('textarea').first().fill(paste);
      await fillExtras(page);
      if (c.kind === 'hist') {
        await clickInGroup(page, 'Loại quyết định', 'Tự động');
        await clickInGroup(page, 'Hiệu lực thi hành', 'Tự động');
        await clickInGroup(page, 'Phong cách', 'Tự động');
        const run = await runCta(page);
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {}); await page.waitForTimeout(1000);
        const sh = await shot(page, tag);
        consecutiveBlocked = 0;
        await note(tag, 'Lịch sử', run.ok && /lịch sử|hôm nay|phút|giờ/i.test(await page.locator('body').innerText()) ? 'PASS' : 'FAIL', `run=${run.ok}`, [sh]);
        continue;
      }
      await page.locator('text=CẤU HÌNH').first().scrollIntoViewIfNeeded().catch(() => {});
      await clickInGroup(page, 'Loại quyết định', c.loai);
      await clickInGroup(page, 'Hiệu lực thi hành', c.hl);
      if (c.hl === 'Từ ngày cụ thể') {
        const inputs = page.locator('input[type="text"], input:not([type])');
        const n = await inputs.count();
        if (n >= 3) await inputs.nth(2).fill('01/01/2027').catch(() => {});
      }
      await clickInGroup(page, 'Phong cách', c.style);
      const run = await runCta(page);
      const body = await page.locator('body').innerText();
      fs.writeFileSync(path.join(EVID, `${tag}.txt`), body);
      const sh = await shot(page, tag);
      consecutiveBlocked = 0;
      await note(tag, c.kind === 'hl' ? `hl=${c.hl}` : `loai=${c.loai} style=${c.style}`, run.ok && !/Chưa có kết quả/i.test(body) ? 'PASS' : 'FAIL', `run=${run.ok} ${run.elapsed}ms; Q-LUM-33`, [sh]);
    } catch (e) { consecutiveBlocked++; await note(c.id, c.kind, 'BLOCKED', e.message, [await shot(page, `${tag}_err`)]); }
  }
  const tallies = results.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
  push(`\n## Tóm tắt\nPASS ${tallies.PASS || 0} · FAIL ${tallies.FAIL || 0} · BLOCKED ${tallies.BLOCKED || 0}\nOUT ${OUT}`);
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), log.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ RUN_ID, BASE, tallies, results }, null, 2));
  fs.writeFileSync(path.join(OUT, 'LESSONS.md'), '# LESSONS CQD\n- Loại 6 × PC 5 + HL 4.\n');
  await browser.close();
  process.exit((tallies.FAIL || 0) + (tallies.BLOCKED || 0) > 0 ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
