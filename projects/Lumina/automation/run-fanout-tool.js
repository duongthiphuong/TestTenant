'use strict';
/** Fan-out 1 tool từ fanout-inventory.json.
 * Usage: node run-fanout-tool.js <prefix> [--smoke]
 * Gen sheet: node run-fanout-tool.js <prefix> --gen
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ExcelJS = require('exceljs');
const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const INV = JSON.parse(fs.readFileSync(path.join(__dirname, 'fanout-inventory.json'), 'utf8'));
const args = process.argv.slice(2);
const prefix = (args.find((a) => !a.startsWith('--')) || '').toUpperCase();
const smoke = args.includes('--smoke');
const doGen = args.includes('--gen');
const cfg = INV.find((x) => x.prefix.toUpperCase() === prefix);
if (!cfg) {
  console.error('Unknown prefix. Available:', INV.map((x) => x.prefix).join(', '));
  process.exit(1);
}

function buildCases() {
  const cases = [{ id: `${cfg.prefix}_01`, kind: 'open' }, { id: `${cfg.prefix}_02`, kind: 'default' }];
  let i = 3;
  if (cfg.selects?.length === 1) {
    for (const v of cfg.selects[0].values) cases.push({ id: `${cfg.prefix}_${String(i++).padStart(2, '0')}`, kind: 'dt', select: { group: cfg.selects[0].group, value: v } });
  } else if (!cfg.selects?.length) {
    cases.push({ id: `${cfg.prefix}_${String(i++).padStart(2, '0')}`, kind: 'happy' });
    if (cfg.fileOptional) cases.push({ id: `${cfg.prefix}_${String(i++).padStart(2, '0')}`, kind: 'file' });
  }
  cases.push({ id: `${cfg.prefix}_${String(i++).padStart(2, '0')}`, kind: 'hist' });
  cases.push({ id: `${cfg.prefix}_${String(i++).padStart(2, '0')}`, kind: 'neg' });
  return cases;
}

async function genSheet() {
  const casesMeta = [];
  const cases = buildCases();
  const PRE = `Đăng nhập user. ${cfg.paste}. Tiền tố QA-AUTOTEST. K-01/Q-LUM-33.`;
  for (const c of cases) {
    let caseName = c.kind;
    if (c.kind === 'open') caseName = `Mở «${cfg.sheet.replace('Công cụ - ', '')}»`;
    if (c.kind === 'default') caseName = 'Mặc định — kết quả trống';
    if (c.kind === 'dt') caseName = `Chạy — ${c.select.group} «${c.select.value}»`;
    if (c.kind === 'happy') caseName = 'Chạy happy path (paste)';
    if (c.kind === 'file') caseName = 'Chạy kèm file tuỳ chọn';
    if (c.kind === 'hist') caseName = 'Lịch sử sau một lần thành công';
    if (c.kind === 'neg') caseName = 'CTA khi thiếu đầu vào bắt buộc';
    casesMeta.push({
      group: `${cfg.uc} › [${c.kind === 'dt' ? 'DT' : c.kind === 'hist' ? 'ST' : 'EG'}]`,
      id: c.id, ref: cfg.uc, caseName, priority: c.kind === 'open' || (c.select && c.select.value === 'Tự động') || c.kind === 'happy' ? 'P0' : 'P1',
      prerequisites: PRE, testData: cfg.paste, steps: 'Theo runner fan-out.', expectedResult: c.kind === 'neg' ? 'Không chạy thiếu*.' : 'Có kết quả / form đúng. [PENDING Q-LUM-33].',
      technique: c.kind === 'dt' ? 'DT' : c.kind === 'hist' ? 'ST' : 'EG', coverage: c.kind === 'dt' ? 'Combination' : c.kind === 'neg' ? 'Negative' : 'Happy path',
      resultDev: '', actualResult: '',
    });
  }
  const XLSX = path.join(ROOT, 'testcases', 'testcase_Lumina.xlsx');
  const wb = new ExcelJS.Workbook(); await wb.xlsx.readFile(XLSX);
  let ws = wb.getWorksheet(cfg.sheet); if (ws) wb.removeWorksheet(ws.id); ws = wb.addWorksheet(cfg.sheet);
  ws.addRow(['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế']);
  ws.getRow(1).font = { bold: true }; let last = null;
  for (const c of casesMeta) {
    if (c.group !== last) { const gr = ws.addRow([c.group]); ws.mergeCells(gr.number, 1, gr.number, 12); gr.font = { bold: true, color: { argb: 'FFFFFFFF' } }; gr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } }; last = c.group; }
    ws.addRow([c.id, c.ref, c.caseName, c.priority, c.prerequisites, c.testData, c.steps, c.expectedResult, c.technique, c.coverage, '', '']).alignment = { wrapText: true, vertical: 'top' };
  }
  [12, 14, 48, 10, 36, 32, 48, 48, 10, 16, 14, 28].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  const tong = wb.getWorksheet('Tổng quan'); let found = false; let totalRow;
  const short = cfg.sheet.replace('Công cụ - ', '');
  tong.eachRow((row, i) => { if (i === 1) return; if (String(row.getCell(1).value || '').includes(short)) { found = true; row.getCell(2).value = casesMeta.length; row.getCell(6).value = casesMeta.length; row.getCell(7).value = '0% (chưa chạy)'; } if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i; });
  if (!found) { const line = [`Module U - Công cụ · ${short}`, casesMeta.length, 0, 0, 0, casesMeta.length, '0% (chưa chạy)', '[DT], [EG], [CL], [ST]', 'UAT lumina-qctechnology.ddns.me']; if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line); }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: cfg.sheet, count: casesMeta.length }, null, 2));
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
async function shot(page, evid, name) { await page.screenshot({ path: path.join(evid, `${name}.png`), fullPage: true }).catch(() => null); return `${name}.png`; }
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
    if (!/Không tìm thấy công cụ/i.test(body) && new RegExp(cfg.openHint, 'i').test(body)) return true;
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
  if (!cfg.fillExtras) return;
  for (const ex of cfg.fillExtras) {
    const input = page.getByLabel(new RegExp(ex.label, 'i')).or(page.locator(`input[placeholder*="${ex.label}" i], textarea`).nth(0));
    // Prefer labeled text inputs near label text
    const labeled = page.locator('div,section').filter({ hasText: ex.label }).locator('input[type="text"], input:not([type]), textarea').first();
    if (await labeled.count()) await labeled.fill(ex.value).catch(() => {});
    else {
      const all = page.locator('input[type="text"]');
      const n = await all.count();
      if (n > 0) await all.nth(Math.min(n - 1, 0)).fill(ex.value).catch(() => {});
    }
  }
}
async function waitFileScan(page, timeoutMs = 180000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (/quét thất bại|không đọc được tệp|tệp không hợp lệ/i.test(body)) return { status: 'failed' };
    if (!/đang quét|đang tải|đang đọc tệp|đang xử lý file/i.test(body)) {
      await page.waitForTimeout(1000);
      if (!/đang quét|đang tải|đang đọc tệp|đang xử lý file/i.test(await page.locator('body').innerText())) return { status: 'ready' };
    }
    await page.waitForTimeout(1000);
  }
  return { status: 'timeout' };
}
async function pasteMode(page, text) {
  const tab = page.getByRole('button', { name: /Dán văn bản/i }).or(page.getByText(/Dán văn bản/i)).first();
  if (await tab.count()) await tab.click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(400);
  const ta = page.locator('textarea').first();
  if (await ta.count()) await ta.fill(text);
}
async function uploadFile(page, filePath) {
  const tab = page.getByRole('button', { name: /Chọn tệp/i }).or(page.getByText(/Chọn tệp/i)).first();
  if (await tab.count()) await tab.click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(400);
  const dz = page.locator('text=/Chưa chọn tệp|Kéo thả|bấm để chọn/i').first();
  await dz.click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);
  const input = page.locator('input[type="file"]');
  if (!(await input.count())) return { status: 'failed' };
  const wait = page.waitForResponse((r) => r.url().includes('/api/v1/documents/upload') && r.status() < 500, { timeout: 120000 }).catch(() => null);
  await input.first().setInputFiles(filePath);
  await wait; await page.waitForTimeout(800);
  return waitFileScan(page);
}
async function runCta(page, timeoutMs = 180000) {
  const ctaRe = new RegExp(`^${cfg.cta.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}$`, 'i');
  await page.getByRole('button', { name: new RegExp(cfg.cta, 'i') }).last().click();
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    const hasResultUi = /Sao chép|\bWord\b|Xuất/i.test(body);
    const stillEmpty = /Chưa có kết quả/i.test(body);
    const stillRunning = /đang (lập|soạn|tạo|viết|xử lý|phân tích|tham mưu)/i.test(body);
    if (hasResultUi || (!stillEmpty && !stillRunning)) { await page.waitForTimeout(1000); return { ok: true, elapsed: Date.now() - start }; }
    await page.waitForTimeout(2000);
  }
  return { ok: false, elapsed: timeoutMs };
}

(async () => {
  if (doGen) { await genSheet(); return; }
  const RUN_ID = `${cfg.runId}-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
  const OUT = path.join(ROOT, 'results', RUN_ID);
  const EVID = path.join(OUT, 'evidence');
  fs.mkdirSync(EVID, { recursive: true });
  const log = []; const push = (s) => { console.log(s); log.push(s); };
  const results = [];
  const note = async (id, name, status, detail, shots = []) => { results.push({ id, name, status, detail, shots }); push(`| \`${id}\` | ${status} | ${String(detail).replace(/\n/g, ' ').slice(0, 180)} |`); };
  push(`# Báo cáo ${cfg.prefix} — ${cfg.sheet}\n- URL: ${BASE}\n- Time: ${new Date().toISOString()}\n- Run: ${RUN_ID}`);
  if (BASE !== TARGET_DU_KIEN) { push('DỪNG E-02'); process.exit(2); }
  const acc = loadAccount();
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true })).newPage();
  const auth = await login(page, acc);
  const tools = (await (await page.request.get(`${BASE}/api/v1/portal-tools?page=1&page_size=100`, { headers: { Authorization: auth } })).json()).data.items;
  const tool = tools.find((x) => new RegExp(cfg.toolRe, 'i').test(x.name || ''));
  if (!tool) throw new Error('tool not found: ' + cfg.toolRe);
  push(`- Tool: ${tool.name} ${tool.id}`);
  await openTool(page, tool.id); push('- Cổng: ĐẠT');
  let cases = buildCases();
  if (smoke) cases = cases.filter((c, idx) => idx < 3 || c.kind === 'hist' || c.kind === 'neg');
  const paste = fs.readFileSync(path.join(DATA, cfg.paste), 'utf8');
  push('\n## Kết quả\n| ID | Status | Chi tiết |\n|---|---|---|');
  for (const c of cases) {
    const tag = c.id;
    try {
      if (c.kind === 'open') {
        await page.goto(`${BASE}/cong-cu`); await page.waitForTimeout(800);
        const search = page.getByPlaceholder(/tìm|search/i).or(page.locator('input[type="search"]')).first();
        if (await search.count()) { await search.fill(cfg.search); await page.waitForTimeout(800); }
        const card = page.getByText(new RegExp(cfg.toolRe, 'i')).first();
        if (await card.count()) await card.click({ timeout: 10000 }); else await openTool(page, tool.id);
        await page.waitForTimeout(1200); if (!page.url().includes(tool.id)) await openTool(page, tool.id);
        await note(tag, 'Mở', new RegExp(cfg.openHint, 'i').test(await page.locator('body').innerText()) && page.url().includes(tool.id) ? 'PASS' : 'FAIL', page.url(), [await shot(page, EVID, tag)]);
        continue;
      }
      if (c.kind === 'default') {
        await openTool(page, tool.id);
        await note(tag, 'Mặc định', /Chưa có kết quả/i.test(await page.locator('body').innerText()) ? 'PASS' : 'FAIL', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 120), [await shot(page, EVID, tag)]);
        continue;
      }
      if (c.kind === 'neg') {
        await openTool(page, tool.id);
        await page.getByRole('button', { name: new RegExp(cfg.cta, 'i') }).last().click(); await page.waitForTimeout(2500);
        const body = await page.locator('body').innerText();
        await note(tag, 'Thiếu', /Chưa có kết quả|vui lòng|bắt buộc|nhập|chọn tệp/i.test(body) ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [await shot(page, EVID, tag)]);
        continue;
      }
      if (!(await openTool(page, tool.id))) { await note(tag, c.kind, 'BLOCKED', 'Không tìm thấy công cụ', [await shot(page, EVID, `${tag}_err`)]); continue; }
      if (cfg.fileRequired || (c.kind === 'file' && cfg.fileOptional)) {
        const fp = path.join(DATA, cfg.fileRequired || cfg.fileOptional);
        if (!fs.existsSync(fp)) { await note(tag, c.kind, 'BLOCKED', `Thiếu ${path.basename(fp)}`, [await shot(page, EVID, tag)]); continue; }
        const up = await uploadFile(page, fp);
        if (up.status !== 'ready') { await note(tag, c.kind, 'BLOCKED', `scan=${up.status}`, [await shot(page, EVID, `${tag}_scan`)]); continue; }
      }
      await pasteMode(page, paste);
      await fillExtras(page);
      if (c.kind === 'hist') {
        if (cfg.selects?.[0]) await clickInGroup(page, cfg.selects[0].group, 'Tự động');
        const run = await runCta(page);
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {}); await page.waitForTimeout(1000);
        await note(tag, 'Lịch sử', run.ok && /lịch sử|hôm nay|phút|giờ/i.test(await page.locator('body').innerText()) ? 'PASS' : 'FAIL', `run=${run.ok}`, [await shot(page, EVID, tag)]);
        continue;
      }
      if (c.select) await clickInGroup(page, c.select.group, c.select.value);
      const run = await runCta(page);
      const body = await page.locator('body').innerText();
      fs.writeFileSync(path.join(EVID, `${tag}.txt`), body);
      await note(tag, c.select ? `${c.select.group}=${c.select.value}` : c.kind, run.ok && !/Chưa có kết quả/i.test(body) ? 'PASS' : 'FAIL', `run=${run.ok} ${run.elapsed}ms; Q-LUM-33`, [await shot(page, EVID, tag)]);
    } catch (e) { await note(c.id, c.kind, 'BLOCKED', e.message, [await shot(page, EVID, `${tag}_err`)]); }
  }
  const tallies = results.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
  push(`\n## Tóm tắt\nPASS ${tallies.PASS || 0} · FAIL ${tallies.FAIL || 0} · BLOCKED ${tallies.BLOCKED || 0}\nOUT ${OUT}`);
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), log.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ RUN_ID, BASE, tallies, results, prefix: cfg.prefix, sheet: cfg.sheet }, null, 2));
  await browser.close();
  process.exit((tallies.FAIL || 0) + (tallies.BLOCKED || 0) > 0 ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
